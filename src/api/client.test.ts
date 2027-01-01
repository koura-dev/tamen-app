import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../config/env', () => ({
  env: {
    apiBaseUrl: 'https://api.example.invalid',
    remotePrayerEnabled: false,
  },
}));

import { HttpError, ParseError, requestJson } from './client';
import { z } from 'zod';

const responseSchema = z.object({ value: z.number() });

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('requestJson', () => {
  it('retries a server error and validates the successful payload', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('{}', { status: 503 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ value: 7 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(Math, 'random').mockReturnValue(0);

    await expect(requestJson('/status', responseSchema)).resolves.toEqual({ value: 7 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not retry a client error', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('{}', { status: 404 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(requestJson('/missing', responseSchema)).rejects.toBeInstanceOf(HttpError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects payloads that fail runtime validation without retrying', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ value: 'not-a-number' }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(requestJson('/invalid', responseSchema)).rejects.toBeInstanceOf(ParseError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
