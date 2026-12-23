import { beforeEach, describe, expect, it, vi } from 'vitest';

const getIdTokenClient = vi.fn();
vi.mock('server-only', () => ({}));
vi.mock('google-auth-library', () => ({
  GoogleAuth: class {
    getIdTokenClient = getIdTokenClient;
  },
}));

const { authorizationOf } = await import('./call-site');

describe('authorizationOf (DEC-386)', () => {
  let tokens = 0;

  beforeEach(() => {
    getIdTokenClient.mockReset();
    // As the library does: a client keeps the token that it asked for.
    getIdTokenClient.mockImplementation(async () => {
      const token = `Bearer ${(tokens += 1)}`;
      return { getRequestHeaders: async () => new Headers({ Authorization: token }) };
    });
  });

  it('keeps the same token from a call to the next, so that the key of the cache is the same', async () => {
    const first = await authorizationOf('https://a.example/site');
    expect(await authorizationOf('https://a.example/site')).toEqual(first);
    expect(getIdTokenClient).toHaveBeenCalledTimes(1);
  });

  it('tries again after a failure', async () => {
    getIdTokenClient.mockRejectedValueOnce(new Error('No metadata server.'));
    await expect(authorizationOf('https://b.example/site')).rejects.toThrow('No metadata server.');
    const headers = await authorizationOf('https://b.example/site');
    expect(headers['Authorization']).toMatch(/^Bearer /);
  });

  it('sends no token to a local function', async () => {
    expect(await authorizationOf('http://127.0.0.1:5001/site')).toEqual({});
    expect(getIdTokenClient).not.toHaveBeenCalled();
  });
});
