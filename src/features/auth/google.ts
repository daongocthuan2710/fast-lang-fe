import { useMutation } from "@tanstack/react-query";

import { API_URL } from "@/lib/api/client";
import { ApiError, networkError } from "@/lib/api/errors";

const GOOGLE_LOGIN_URL = `${API_URL}/api/auth/google/login`;

/**
 * Leaves for Google. Checks first that the API would redirect, because otherwise the browser
 * would show the API's raw JSON error, for example when Google sign-in is not configured.
 */
export function useGoogleSignIn() {
  return useMutation({
    mutationFn: async () => {
      const response = await fetch(GOOGLE_LOGIN_URL, { redirect: "manual" }).catch(() => {
        throw networkError();
      });
      if (response.type !== "opaqueredirect") {
        const body = await response.json().catch(() => ({}));
        throw new ApiError(response.status, body.code ?? "unknown");
      }
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- it is the API
      window.location.assign(GOOGLE_LOGIN_URL);
    },
  });
}
