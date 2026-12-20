import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import { api, cookieApi, setAccessToken, withRefreshCookie } from "@/lib/api/client";
import { ApiError, unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

type User = components["schemas"]["UserOut"];
type SignedIn = components["schemas"]["TokenOut"];
type Credentials = { email: string; password: string };

const SESSION_KEY = ["session"];

/** `data` is the signed-in user, null when signed out, and undefined until we know. */
export function useSession() {
  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: loadUser,
    staleTime: 60_000, // after this, coming back to the tab checks the session again
    retry: 1,
  });
}

async function loadUser(): Promise<User | null> {
  try {
    return await unwrap(api.GET("/api/auth/me"));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

async function setUser(queryClient: QueryClient, user: User | null) {
  await queryClient.cancelQueries({ queryKey: SESSION_KEY });
  // Do not show one account's cached data to the next.
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== SESSION_KEY[0] });
  queryClient.setQueryData(SESSION_KEY, user);
}

function useStartSession(request: (credentials: Credentials) => Promise<SignedIn>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentials: Credentials) =>
      withRefreshCookie(async () => {
        const signedIn = await request(credentials);
        setAccessToken(signedIn.access_token);
        return signedIn.user;
      }),
    onSuccess: (user) => setUser(queryClient, user),
  });
}

export function useSignIn() {
  return useStartSession((body) => unwrap(cookieApi.POST("/api/auth/login", { body })));
}

export function useSignUp() {
  return useStartSession((body) => unwrap(cookieApi.POST("/api/auth/signup", { body })));
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      withRefreshCookie(async () => {
        await unwrap(cookieApi.POST("/api/auth/logout"));
        setAccessToken(null);
      }),
    onSuccess: () => setUser(queryClient, null),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) =>
      unwrap(cookieApi.POST("/api/auth/password/forgot", { body: { email } })),
  });
}

/** Signs the account out everywhere, so the user signs in again afterwards. */
export function useResetPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { token: string; password: string }) =>
      withRefreshCookie(async () => {
        await unwrap(cookieApi.POST("/api/auth/password/reset", { body }));
        setAccessToken(null);
      }),
    onSuccess: () => setUser(queryClient, null),
  });
}
