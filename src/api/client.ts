import { z } from 'zod';
import { env } from '../config/env';
import { API_POLICY } from './policy';

type RequestOptions = {
  signal?: AbortSignal;
  headers?: HeadersInit;
  baseUrl?: string;
};

export class NetworkError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TimeoutError';
  }
}

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export class ParseError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'ParseError';
  }
}

function wait(duration: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, duration);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new NetworkError('The request was cancelled.'));
      },
      { once: true },
    );
  });
}

function isRetryable(error: unknown): boolean {
  return (
    error instanceof NetworkError ||
    error instanceof TimeoutError ||
    (error instanceof HttpError && error.status >= 500)
  );
}

function retryDelay(attempt: number): number {
  const exponential = Math.min(
    API_POLICY.retryMaxMs,
    API_POLICY.retryBaseMs * 2 ** attempt,
  );
  return exponential + Math.floor(Math.random() * API_POLICY.retryBaseMs);
}

function logRequest(url: string, status?: number, error?: unknown): void {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    if (error) {
      console.warn(`[API] ${url}`, error);
    } else {
      console.info(`[API] ${url} ${status ?? ''}`);
    }
  }
}

export async function requestJson<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestOptions = {},
): Promise<T> {
  const baseUrl = options.baseUrl ?? env.apiBaseUrl;
  if (!baseUrl) {
    throw new NetworkError('No API base URL is configured.');
  }

  const url = new URL(path, `${baseUrl.replace(/\/+$/, '')}/`).toString();
  let attempt = 0;

  while (true) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), API_POLICY.timeoutMs);
    const abortExternal = () => controller.abort();
    options.signal?.addEventListener('abort', abortExternal, { once: true });

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: options.headers,
        signal: controller.signal,
      });
      logRequest(url, response.status);

      if (!response.ok) {
        throw new HttpError(response.status, `Request failed with status ${response.status}.`);
      }

      let payload: unknown;
      try {
        payload = await response.json();
      } catch (error: unknown) {
        throw new ParseError('The server response was not valid JSON.', { cause: error });
      }

      const parsed = schema.safeParse(payload);
      if (!parsed.success) {
        throw new ParseError('The server response did not match the expected schema.', {
          cause: parsed.error,
        });
      }
      return parsed.data;
    } catch (error: unknown) {
      let normalized: unknown = error;
      if (controller.signal.aborted) {
        normalized = options.signal?.aborted
          ? new NetworkError('The request was cancelled.')
          : new TimeoutError(`The request timed out after ${API_POLICY.timeoutMs} ms.`);
      } else if (!(error instanceof HttpError || error instanceof ParseError)) {
        normalized = new NetworkError('Unable to reach the remote service.', {
          cause: error,
        });
      }

      logRequest(url, undefined, normalized);
      if (attempt < API_POLICY.maxRetries && isRetryable(normalized)) {
        await wait(retryDelay(attempt), options.signal);
        attempt += 1;
        continue;
      }
      throw normalized;
    } finally {
      clearTimeout(timeout);
      options.signal?.removeEventListener('abort', abortExternal);
    }
  }
}
