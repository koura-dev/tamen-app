import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 60_000,
      gcTime: 30 * 24 * 60 * 60 * 1000,
      refetchOnReconnect: true,
      refetchOnWindowFocus: false,
    },
  },
});

export const queryStaleTimes = {
  prayer: 24 * 60 * 60 * 1000,
  hijri: 24 * 60 * 60 * 1000,
  azkar: 365 * 24 * 60 * 60 * 1000,
} as const;
