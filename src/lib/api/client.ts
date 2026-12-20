import createClient from "openapi-fetch";

import { ApiError, unwrap } from "./errors";
import type { paths } from "./schema";

const baseUrl = process.env.NEXT_PUBLIC_API_URL;
if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not set");

export const API_URL = baseUrl;

/** Calls that set or clear the refresh cookie. Wrap them in `withRefreshCookie`. */
export const cookieApi = createClient<paths>({ baseUrl, credentials: "include" });

/** Everything else. Adds the access token, and renews it when it has expired. */
export const api = createClient<paths>({ baseUrl, fetch: fetchWithToken });

// In memory only, so a script injected into the page cannot find it in storage.
let accessToken: string | null = null;
let refreshing: Promise<string | null> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

/**
 * Runs one cookie call at a time, across all tabs. Two refreshes at once would send the same
 * one-time token, and a slow failed refresh could clear the cookie that a sign-in just set.
 */
export function withRefreshCookie<T>(call: () => Promise<T>): Promise<T> {
  return navigator.locks.request("refresh-cookie", call) as Promise<T>;
}

/** Returns null when nobody is signed in. */
function refreshAccessToken(): Promise<string | null> {
  refreshing ??= withRefreshCookie(async () => {
    accessToken = await requestAccessToken();
    return accessToken;
  }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function requestAccessToken(attempt = 1): Promise<string | null> {
  try {
    return (await unwrap(cookieApi.POST("/api/auth/refresh"))).access_token;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 401) return null;
    // The token was used a moment ago, for example by a page that was reloading.
    if (error.code === "refresh_in_progress" && attempt < 4) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return requestAccessToken(attempt + 1);
    }
    throw error;
  }
}

async function fetchWithToken(request: Request): Promise<Response> {
  const token = accessToken ?? (await refreshAccessToken());
  const response = await send(request.clone(), token);
  if (response.status !== 401) return response;
  // Another call may have renewed the token while this one was on its way.
  const isStale = accessToken !== null && accessToken !== token;
  return send(request, isStale ? accessToken : await refreshAccessToken());
}

function send(request: Request, token: string | null): Promise<Response> {
  if (token === null) throw new ApiError(401, "not_signed_in");
  request.headers.set("Authorization", `Bearer ${token}`);
  return fetch(request);
}
