import { randomUUID } from 'node:crypto';
import { request as httpRequest } from 'node:http';
import path from 'node:path';

const REQUEST_TIMEOUT_MS = 5000;
const MAX_ATTEMPTS = 2;
const MAX_RESPONSE_BYTES = 1024;

export class ContactRelayConfigurationError extends Error {}

export class ContactRelayDeliveryError extends Error {
  constructor(readonly retryable: boolean) {
    super();
  }
}

type ContactMessage = {
  name: string;
  company: string;
  email: string;
  message: string;
  introCall: boolean;
};

function getSocketPath() {
  const socketPath = process.env.CONTACT_RELAY_SOCKET;
  if (!socketPath || !path.isAbsolute(socketPath) || socketPath.includes('\n')) {
    throw new ContactRelayConfigurationError();
  }
  return socketPath;
}

function sendOnce(
  socketPath: string,
  idempotencyKey: string,
  input: ContactMessage,
) {
  return new Promise<void>((resolve, reject) => {
    const body = Buffer.from(JSON.stringify(input));
    const request = httpRequest(
      {
        socketPath,
        path: '/v1/contact',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': body.byteLength,
          'Idempotency-Key': idempotencyKey,
        },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
      (response) => {
        if (response.statusCode !== 202) {
          const retryable = (response.statusCode ?? 0) >= 500;
          response.resume();
          reject(new ContactRelayDeliveryError(retryable));
          return;
        }

        const chunks: Buffer[] = [];
        let size = 0;
        response.on('data', (chunk: Buffer) => {
          size += chunk.byteLength;
          if (size > MAX_RESPONSE_BYTES) {
            response.destroy();
            reject(new ContactRelayDeliveryError(true));
            return;
          }
          chunks.push(chunk);
        });
        response.on('error', () => reject(new ContactRelayDeliveryError(true)));
        response.on('end', () => {
          try {
            const result = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            if (result.accepted !== true || result.encrypted !== true) {
              reject(new ContactRelayDeliveryError(false));
              return;
            }
            resolve();
          } catch {
            reject(new ContactRelayDeliveryError(true));
          }
        });
      },
    );

    request.on('error', () => reject(new ContactRelayDeliveryError(true)));
    request.end(body);
  });
}

export async function sendContactToRelay(input: ContactMessage) {
  const socketPath = getSocketPath();
  const idempotencyKey = randomUUID();

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      await sendOnce(socketPath, idempotencyKey, input);
      return;
    } catch (error) {
      if (
        !(error instanceof ContactRelayDeliveryError) ||
        !error.retryable ||
        attempt + 1 === MAX_ATTEMPTS
      ) {
        throw new ContactRelayDeliveryError(false);
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  throw new ContactRelayDeliveryError(false);
}

export async function isContactRelayReady() {
  let socketPath: string;
  try {
    socketPath = getSocketPath();
  } catch {
    return false;
  }

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ready: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ready);
    };

    const request = httpRequest(
      {
        socketPath,
        path: '/v1/health',
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
      (response) => {
        if (response.statusCode !== 200) {
          response.resume();
          finish(false);
          return;
        }

        const chunks: Buffer[] = [];
        let size = 0;
        response.on('data', (chunk: Buffer) => {
          size += chunk.byteLength;
          if (size > MAX_RESPONSE_BYTES) {
            response.destroy();
            finish(false);
            return;
          }
          chunks.push(chunk);
        });
        response.on('error', () => finish(false));
        response.on('end', () => {
          try {
            const result = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            finish(result.ready === true && result.encrypted === true);
          } catch {
            finish(false);
          }
        });
      },
    );

    request.on('error', () => finish(false));
    request.end();
  });
}
