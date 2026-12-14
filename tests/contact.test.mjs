import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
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

test('escapes every HTML field and requires verified TLS', async (t) => {
  let options;
  let mail;
  t.mock.method(nodemailer, 'createTransport', (transportOptions) => {
    options = transportOptions;
    return {
      sendMail: async (message) => { mail = message; },
    };
  });

  const response = await POST(request(payload));
  assert.equal(response.status, 200);
  assert.equal(options.requireTLS, true);
  assert.notEqual(options.tls?.rejectUnauthorized, false);
  assert.ok(mail.html.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'));
  assert.ok(mail.html.includes('Example &amp; &#39;Co&#39;'));
  assert.ok(mail.html.includes('test+&lt;tag&gt;@example.invalid'));
  assert.ok(mail.html.includes('&lt;script&gt;bad()&lt;/script&gt;<br>Second line &amp; more'));
  assert.ok(!mail.html.includes('<script>'));
});

test('rejects invalid fields without sending', async (t) => {
  const transport = t.mock.method(nodemailer, 'createTransport');
  const response = await POST(request({ ...payload, message: { invalid: true } }));
  assert.equal(response.status, 400);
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
    return { sendMail: async () => {} };
  });

  assert.equal((await POST(request(payload))).status, 200);
  assert.equal(options.secure, true);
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
  assert.equal(failure?.code, 'ESOCKET');
  assert.match(failure?.message ?? '', /self.signed certificate/i);
});
