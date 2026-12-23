import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import route from '../src/app/api/contact/route.ts';

const { GET, POST } = route;

const payload = {
  name: 'Testperson',
  company: 'Beispiel GmbH',
  email: 'test@example.invalid',
  message: 'Dies ist eine synthetische Testnachricht.',
  introCall: true,
  website: '',
};

function configure(t, socketPath) {
  const previous = process.env.CONTACT_RELAY_SOCKET;
  if (socketPath) process.env.CONTACT_RELAY_SOCKET = socketPath;
  else delete process.env.CONTACT_RELAY_SOCKET;
  t.after(() => {
    if (previous === undefined) delete process.env.CONTACT_RELAY_SOCKET;
    else process.env.CONTACT_RELAY_SOCKET = previous;
  });
}

async function createRelay(t, handler) {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'contact-relay-'));
  const socketPath = path.join(directory, 'relay.sock');
  const server = createServer((request, response) => {
    const chunks = [];
    request.on('data', (chunk) => chunks.push(chunk));
    request.on('end', () => handler(request, response, Buffer.concat(chunks)));
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(socketPath, resolve);
  });
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    rmSync(directory, { recursive: true, force: true });
  });
  return socketPath;
}

function accept(response) {
  response.writeHead(202, { 'Content-Type': 'application/json' });
  response.end('{"accepted":true}');
}

function request(body, ip = randomUUID()) {
  return new Request('https://raum5.tech/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Real-IP': ip,
    },
    body: JSON.stringify(body),
  });
}

test('reports the contact form unavailable when the relay is not configured', async (t) => {
  configure(t);

  const response = await GET();
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { available: false });
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});

test('reports availability only when the relay confirms readiness', async (t) => {
  const socketPath = await createRelay(t, (request, response) => {
    assert.equal(request.method, 'GET');
    assert.equal(request.url, '/v1/health');
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end('{"ready":true}');
  });
  configure(t, socketPath);

  const response = await GET();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { available: true });
});

test('keeps the contact form unavailable unless the relay explicitly reports ready', async (t) => {
  for (const [status, body] of [
    [503, '{"ready":false}'],
    [200, '{"ready":false}'],
    [200, '{"ready":"true"}'],
    [200, '{}'],
    [200, 'null'],
    [200, 'ready'],
  ]) {
    const socketPath = await createRelay(t, (_request, response) => {
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end(body);
    });
    configure(t, socketPath);

    const response = await GET();
    assert.equal(response.status, 503, body);
    assert.deepEqual(await response.json(), { available: false });
  }
});

test('sends a validated contact to the private Unix-socket relay', async (t) => {
  let received;
  const socketPath = await createRelay(t, (request, response, body) => {
    received = {
      method: request.method,
      url: request.url,
      idempotencyKey: request.headers['idempotency-key'],
      body: JSON.parse(body.toString('utf8')),
    };
    accept(response);
  });
  configure(t, socketPath);

  const response = await POST(request(payload));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(received.method, 'POST');
  assert.equal(received.url, '/v1/contact');
  assert.match(received.idempotencyKey, /^[0-9a-f-]{36}$/);
  assert.deepEqual(received.body, {
    name: payload.name,
    company: payload.company,
    email: payload.email,
    message: payload.message,
    introCall: true,
  });
});

test('rejects malformed, oversized, invalid, and honeypot submissions without relay calls', async (t) => {
  let calls = 0;
  const socketPath = await createRelay(t, (_request, response) => {
    calls += 1;
    accept(response);
  });
  configure(t, socketPath);

  assert.equal((await POST(request({ ...payload, email: 'invalid' }))).status, 400);
  assert.equal((await POST(request({ ...payload, website: 'spam' }))).status, 400);
  assert.equal((await POST(request({ ...payload, message: 'x'.repeat(5001) }))).status, 400);
  assert.equal((await POST(request({ ...payload, message: 'x'.repeat(17000) }))).status, 413);
  assert.equal(
    (await POST(new Request('https://raum5.tech/api/contact', {
      method: 'POST',
      headers: { 'X-Real-IP': randomUUID() },
      body: '{',
    }))).status,
    400,
  );
  assert.equal(calls, 0);
});

test('limits each client to five submissions in the rate window', async (t) => {
  const socketPath = await createRelay(t, (_request, response) => accept(response));
  configure(t, socketPath);
  const ip = randomUUID();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    assert.equal((await POST(request(payload, ip))).status, 200);
  }
  const limited = await POST(request(payload, ip));
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get('Retry-After')) > 0);
});

test('reports missing relay configuration without exposing request data', async (t) => {
  configure(t);
  const logs = [];
  t.mock.method(console, 'error', (...args) => logs.push(args.join(' ')));

  const response = await POST(request(payload));
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    error: 'Das Kontaktformular ist vorübergehend nicht verfügbar.',
  });
  assert.ok(!logs.join(' ').includes(payload.email));
  assert.ok(!logs.join(' ').includes(payload.message));
});

test('retries transient relay failures once with the same idempotency key', async (t) => {
  let calls = 0;
  const keys = [];
  const socketPath = await createRelay(t, (request, response) => {
    calls += 1;
    keys.push(request.headers['idempotency-key']);
    if (calls === 1) {
      response.writeHead(503);
      response.end();
    } else {
      accept(response);
    }
  });
  configure(t, socketPath);

  assert.equal((await POST(request(payload))).status, 200);
  assert.equal(calls, 2);
  assert.equal(keys[0], keys[1]);
});

test('bounds relay retries and logs no submitted content or relay response on failure', async (t) => {
  let calls = 0;
  const logs = [];
  const socketPath = await createRelay(t, (_request, response) => {
    calls += 1;
    response.writeHead(503);
    response.end(`synthetic failure ${payload.email}`);
  });
  configure(t, socketPath);
  t.mock.method(console, 'error', (...args) => logs.push(args.join(' ')));

  const response = await POST(request(payload));
  assert.equal(response.status, 502);
  assert.equal(calls, 2);
  const logged = logs.join(' ');
  assert.ok(!logged.includes(payload.email));
  assert.ok(!logged.includes(payload.message));
  assert.ok(!logged.includes('synthetic failure'));
});

test('rejects relay success unless delivery is explicitly accepted', async (t) => {
  for (const body of ['{"accepted":false}', '{"accepted":"true"}', '{}', 'null']) {
    let calls = 0;
    const socketPath = await createRelay(t, (_request, response) => {
      calls += 1;
      response.writeHead(202, { 'Content-Type': 'application/json' });
      response.end(body);
    });
    configure(t, socketPath);
    t.mock.method(console, 'error', () => {});

    assert.equal((await POST(request(payload))).status, 502, body);
    assert.equal(calls, 1, body);
  }
});

test('does not retry when the relay rejects a submission or rate-limits it', async (t) => {
  for (const status of [400, 422, 429]) {
    let calls = 0;
    const socketPath = await createRelay(t, (_request, response) => {
      calls += 1;
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end('{"accepted":false}');
    });
    configure(t, socketPath);
    t.mock.method(console, 'error', () => {});

    assert.equal((await POST(request(payload))).status, 502, String(status));
    assert.equal(calls, 1, String(status));
  }
});
