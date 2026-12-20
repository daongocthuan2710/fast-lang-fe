import type { Metadata } from "next";

import { Redirect, RequireUser } from "@/features/auth/guards";

export const metadata: Metadata = { title: "Đang đăng nhập" };

/** Where the API sends the browser after Google, with the refresh cookie already set. */
export default function GoogleCallbackPage() {
  return (
    <RequireUser signInPath="/login?error=google_failed">
      <Redirect to="/" />
    </RequireUser>
  );
}
