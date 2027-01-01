export const API_POLICY = {
  timeoutMs: 10_000,
  maxRetries: 2,
  retryBaseMs: 250,
  retryMaxMs: 2_000,
} as const;
