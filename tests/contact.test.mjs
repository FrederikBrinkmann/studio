import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { beforeEach, test } from 'node:test';
import tls from 'node:tls';
import nodemailer from 'nodemailer';
import route from '../src/app/api/contact/route.ts';

const { POST } = route;

function request(body) {
  return new Request('http://localhost/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const payload = {
  name: '<img src=x onerror="alert(1)">',
  company: "Example & 'Co'",
  email: 'test+<tag>@example.invalid',
  message: '<script>bad()</script>\r\nSecond line & more',
};

beforeEach((t) => {
  const config = {
    SMTP_HOST: 'localhost',
    SMTP_PORT: '587',
    SMTP_USER: 'sender@example.invalid',
    SMTP_PASS: 'fake-password',
    RECIPIENT_EMAIL_1: 'recipient@example.invalid',
    RECIPIENT_EMAIL_2: '',
  };
  const previous = Object.fromEntries(Object.keys(config).map((key) => [key, process.env[key]]));
  Object.assign(process.env, config);
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
});

test('escapes every HTML field and requires verified TLS', async (t) => {
  let options;
  let mail;
  t.mock.method(nodemailer, 'createTransport', (transportOptions) => {
    options = transportOptions;
    return {
      sendMail: async (message) => { mail = message; return { rejected: [] }; },
    };
  });

  const response = await POST(request(payload));
  assert.equal(response.status, 200);
  assert.equal(options.requireTLS, true);
  assert.equal(options.tls.rejectUnauthorized, true);
  assert.equal(options.host, 'localhost');
  assert.equal(options.port, 587);
  assert.equal(options.auth.user, 'sender@example.invalid');
  assert.equal(options.auth.pass, 'fake-password');
  assert.equal(mail.to, 'recipient@example.invalid');
  assert.ok(mail.html.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'));
  assert.ok(mail.html.includes('Example &amp; &#39;Co&#39;'));
  assert.ok(mail.html.includes('test+&lt;tag&gt;@example.invalid'));
  assert.ok(mail.html.includes('Intro-Call gewünscht:</strong> Nein'));
  assert.ok(mail.html.includes('&lt;script&gt;bad()&lt;/script&gt;<br>Second line &amp; more'));
  assert.ok(!mail.html.includes('<script>'));
});

test('includes the requested intro call in the email', async (t) => {
  let mail;
  t.mock.method(nodemailer, 'createTransport', () => ({
    sendMail: async (message) => { mail = message; return { rejected: [] }; },
  }));
  const response = await POST(request({ ...payload, introCall: true }));
  assert.equal(response.status, 200);
  assert.ok(mail.html.includes('Intro-Call gewünscht:</strong> Ja'));
});

test('rejects invalid fields without sending', async (t) => {
  const transport = t.mock.method(nodemailer, 'createTransport');
  const response = await POST(request({ ...payload, message: { invalid: true } }));
  assert.equal(response.status, 400);
  const invalidCall = await POST(request({ ...payload, introCall: '<img>' }));
  assert.equal(invalidCall.status, 400);
  assert.equal(transport.mock.callCount(), 0);
});

test('uses implicit TLS for SMTP port 465', async (t) => {
  const previous = process.env.SMTP_PORT;
  t.after(() => {
    if (previous === undefined) delete process.env.SMTP_PORT;
    else process.env.SMTP_PORT = previous;
  });
  process.env.SMTP_PORT = '465';
  let options;
  t.mock.method(nodemailer, 'createTransport', (transportOptions) => {
    options = transportOptions;
    return { sendMail: async () => ({ rejected: [] }) };
  });

  assert.equal((await POST(request(payload))).status, 200);
  assert.equal(options.secure, true);
});

test('validates runtime configuration before creating a transport', async (t) => {
  const transport = t.mock.method(nodemailer, 'createTransport');
  t.mock.method(console, 'error', () => {});
  const invalid = [
    ['SMTP_HOST', ''], ['SMTP_PORT', ''], ['SMTP_PORT', '587junk'],
    ['SMTP_PORT', '0'], ['SMTP_PORT', '65536'], ['SMTP_USER', ''],
    ['SMTP_USER', 'not-an-address'], ['SMTP_PASS', '  '],
    ['RECIPIENT_EMAIL_1', ''], ['RECIPIENT_EMAIL_1', 'invalid'],
    ['RECIPIENT_EMAIL_2', 'invalid'],
  ];
  for (const [key, value] of invalid) {
    const previous = process.env[key];
    process.env[key] = value;
    assert.equal((await POST(request(payload))).status, 500, `${key}=${value}`);
    process.env[key] = previous;
  }
  assert.equal(transport.mock.callCount(), 0);
});

test('uses both configured recipients and reports partial rejection', async (t) => {
  process.env.RECIPIENT_EMAIL_2 = 'second@example.invalid';
  let mail;
  t.mock.method(nodemailer, 'createTransport', () => ({
    sendMail: async (message) => {
      mail = message;
      return { rejected: ['second@example.invalid'] };
    },
  }));
  t.mock.method(console, 'error', () => {});
  assert.equal((await POST(request(payload))).status, 500);
  assert.equal(mail.to, 'recipient@example.invalid, second@example.invalid');
});

test('rejects malformed or non-object JSON', async () => {
  for (const body of ['{', 'null', '[]']) {
    const response = await POST(new Request('http://localhost/api/contact', { method: 'POST', body }));
    assert.equal(response.status, 400);
  }
});

test('reports transport and certificate errors as failures', async (t) => {
  t.mock.method(nodemailer, 'createTransport', () => ({
    sendMail: async () => { throw new Error('certificate verify failed'); },
  }));
  t.mock.method(console, 'error', () => {});

  const response = await POST(request(payload));
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { error: 'Fehler beim Versenden der Email' });
});

test('rejects a self-signed SMTP certificate', { timeout: 10000 }, async (t) => {
  if (spawnSync('openssl', ['version']).error) {
    t.skip('openssl is required to generate a temporary test certificate');
    return;
  }
  const dir = mkdtempSync(path.join(os.tmpdir(), 'contact-tls-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const key = path.join(dir, 'key.pem');
  const cert = path.join(dir, 'cert.pem');
  execFileSync('openssl', [
    'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
    '-keyout', key, '-out', cert, '-days', '1', '-subj', '/CN=localhost',
  ], { stdio: 'ignore' });
  const context = tls.createSecureContext({ key: readFileSync(key), cert: readFileSync(cert) });
  const server = net.createServer((socket) => {
    socket.write('220 localhost ESMTP\r\n');
    socket.on('data', function handleData(data) {
      const command = data.toString();
      if (/^EHLO /i.test(command)) {
        socket.write('250-localhost\r\n250 STARTTLS\r\n');
      } else if (/^STARTTLS/i.test(command)) {
        socket.removeListener('data', handleData);
        socket.write('220 Ready to start TLS\r\n', () => {
          const connection = new tls.TLSSocket(socket, { isServer: true, secureContext: context });
          connection.on('error', () => {});
        });
      }
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const overrides = {
    SMTP_HOST: '127.0.0.1',
    SMTP_PORT: String(server.address().port),
    SMTP_USER: 'test@example.invalid',
    SMTP_PASS: 'test-only',
    RECIPIENT_EMAIL_1: 'recipient@example.invalid',
  };
  const previous = Object.fromEntries(Object.keys(overrides).map((key) => [key, process.env[key]]));
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  Object.assign(process.env, overrides);
  let failure;
  t.mock.method(console, 'error', (_label, error) => { failure = error; });

  const response = await POST(request(payload));
  assert.equal(response.status, 500);
  assert.equal(failure, 'ESOCKET');
});

test('refuses to authenticate when the server does not offer STARTTLS', { timeout: 10000 }, async (t) => {
  let sawAuth = false;
  const server = net.createServer((socket) => {
    socket.write('220 localhost ESMTP\r\n');
    socket.on('data', (data) => {
      if (/^AUTH /i.test(data.toString())) sawAuth = true;
      if (/^EHLO /i.test(data.toString())) socket.write('250-localhost\r\n250 AUTH PLAIN\r\n');
      else if (/^STARTTLS/i.test(data.toString())) socket.write('502 STARTTLS unavailable\r\n');
      else if (/^QUIT/i.test(data.toString())) socket.end('221 Bye\r\n');
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  process.env.SMTP_HOST = '127.0.0.1';
  process.env.SMTP_PORT = String(server.address().port);
  t.mock.method(console, 'error', () => {});

  assert.equal((await POST(request(payload))).status, 500);
  assert.equal(sawAuth, false);
});

test('delivers through trusted SMTP and reports rejected authentication', { timeout: 15000 }, async (t) => {
  if (spawnSync('openssl', ['version']).error) {
    t.skip('openssl is required to generate a temporary test certificate');
    return;
  }
  const dir = mkdtempSync(path.join(os.tmpdir(), 'contact-smtp-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const key = path.join(dir, 'key.pem');
  const cert = path.join(dir, 'cert.pem');
  execFileSync('openssl', [
    'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
    '-keyout', key, '-out', cert, '-days', '1', '-subj', '/CN=localhost',
    '-addext', 'subjectAltName=IP:127.0.0.1',
  ], { stdio: 'ignore' });
  const context = tls.createSecureContext({ key: readFileSync(key), cert: readFileSync(cert) });
  let received = '';
  let rejectAuth = false;
  const server = net.createServer((socket) => {
    socket.write('220 localhost ESMTP\r\n');
    socket.on('data', function plaintext(data) {
      if (/^EHLO /i.test(data.toString())) {
        socket.write('250-localhost\r\n250 STARTTLS\r\n');
      } else if (/^STARTTLS/i.test(data.toString())) {
        socket.removeListener('data', plaintext);
        socket.write('220 Ready to start TLS\r\n', () => {
          const connection = new tls.TLSSocket(socket, { isServer: true, secureContext: context });
          let buffer = '';
          let inData = false;
          connection.on('error', () => {});
          connection.on('data', (chunk) => {
            buffer += chunk.toString();
            if (inData) {
              const end = buffer.indexOf('\r\n.\r\n');
              if (end === -1) return;
              received = buffer.slice(0, end);
              buffer = buffer.slice(end + 5);
              inData = false;
              connection.write('250 Message accepted\r\n');
            }
            let end;
            while ((end = buffer.indexOf('\r\n')) !== -1) {
              const command = buffer.slice(0, end);
              buffer = buffer.slice(end + 2);
              if (/^EHLO /i.test(command)) connection.write('250-localhost\r\n250 AUTH PLAIN\r\n');
              else if (/^AUTH PLAIN /i.test(command)) {
                connection.write(rejectAuth ? '535 Authentication rejected\r\n' : '235 Authentication successful\r\n');
              }
              else if (/^MAIL FROM:|^RCPT TO:/i.test(command)) connection.write('250 OK\r\n');
              else if (/^DATA$/i.test(command)) {
                inData = true;
                connection.write('354 End data with <CRLF>.<CRLF>\r\n');
                break;
              } else if (/^QUIT$/i.test(command)) connection.end('221 Bye\r\n');
            }
          });
        });
      }
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const script = `
    import route from './src/app/api/contact/route.ts';
    const body = ${JSON.stringify({ ...payload, introCall: true })};
    const response = await route.POST(new Request('http://localhost/api/contact', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    }));
    console.log(response.status);
  `;
  const send = () => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--import', 'tsx', '--input-type=module', '-e', script], {
      env: {
        ...process.env,
        NODE_EXTRA_CA_CERTS: cert,
        SMTP_HOST: '127.0.0.1',
        SMTP_PORT: String(server.address().port),
        SMTP_USER: 'test@example.invalid',
        SMTP_PASS: 'test-only',
        RECIPIENT_EMAIL_1: 'recipient@example.invalid',
        RECIPIENT_EMAIL_2: '',
      },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (data) => { stdout += data; });
    child.stderr.on('data', (data) => { stderr += data; });
    child.on('error', reject);
    child.on('close', (code) => resolve({ code, stdout, stderr }));
  });
  const result = await send();
  assert.equal(result.code, 0, result.stderr);
  assert.equal(result.stdout.trim(), '200', result.stderr);
  assert.match(received, /recipient@example\.invalid/);
  assert.match(received, /Intro-Call/);
  assert.match(received.replace(/=\r\n/g, ''), /&lt;script&gt;bad\(\)&lt;\/script&gt;/);
  received = '';
  rejectAuth = true;
  const rejected = await send();
  assert.equal(rejected.code, 0, rejected.stderr);
  assert.equal(rejected.stdout.trim(), '500');
  assert.match(rejected.stderr, /EAUTH/);
  assert.doesNotMatch(rejected.stderr, /test-only/);
  assert.equal(received, '');
});
