/**
 * Serves a handler of a function on a local port, with the request and the response that Cloud Functions gives
 * (the Express methods that the routes use), so that the tests call it over HTTP like the scripts and the web.
 */
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Request, Response } from 'firebase-functions/v2/https';

export type Handler = (request: Request, response: Response) => Promise<void>;

export async function serve(
  handler: Handler,
): Promise<{ url: string; close: () => Promise<void> }> {
  const server: Server = createServer((incoming, outgoing) => {
    void handle(handler, incoming, outgoing);
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>(resolve => server.close(() => resolve())),
  };
}

async function handle(
  handler: Handler,
  incoming: IncomingMessage,
  outgoing: ServerResponse,
): Promise<void> {
  const chunks: Buffer[] = [];
  for await (const chunk of incoming) chunks.push(chunk as Buffer);
  const rawBody = Buffer.concat(chunks);
  const isJson = (incoming.headers['content-type'] ?? '').includes('application/json');
  const request = Object.assign(incoming, {
    path: new URL(incoming.url ?? '/', 'http://localhost').pathname,
    rawBody,
    body: isJson && rawBody.length > 0 ? safeParse(rawBody.toString('utf8')) : {},
    header: (name: string) => headerValue(incoming, name),
  });
  const response = Object.assign(outgoing, {
    status(code: number) {
      outgoing.statusCode = code;
      return response;
    },
    type(contentType: string) {
      outgoing.setHeader('Content-Type', contentType);
      return response;
    },
    json(value: unknown) {
      outgoing.setHeader('Content-Type', 'application/json');
      outgoing.end(JSON.stringify(value));
      return response;
    },
    send(body: string) {
      outgoing.end(body);
      return response;
    },
  });
  await handler(request as unknown as Request, response as unknown as Response);
}

function headerValue(incoming: IncomingMessage, name: string): string | undefined {
  const value = incoming.headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value;
}

function safeParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return {};
  }
}
