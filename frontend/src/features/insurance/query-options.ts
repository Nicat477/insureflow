// Session-local cache only. AccountGate clears QueryClient on identity changes.
export const workspaceQueryOptions = {
  retry: false,
  staleTime: 60_000,
  gcTime: 10 * 60_000,
} as const
