"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { describeError } from "./messages";
import { useSession } from "./session";

export function Redirect({ to }: { to: string }) {
  const router = useRouter();
  useEffect(() => router.replace(to), [router, to]);
  return null;
}

/** For the sign-in and sign-up pages. The form shows at once, without waiting for the check. */
export function RedirectIfSignedIn() {
  const { data: user } = useSession();
  return user ? <Redirect to="/" /> : null;
}

/**
 * Shows its children only to a signed-in user. This is for convenience, not security: the API
 * checks every request itself.
 */
export function RequireUser({
  signInPath = "/login",
  children,
}: {
  signInPath?: string;
  children: React.ReactNode;
}) {
  const { data: user, error, isFetching, refetch } = useSession();
  if (user) return children;
  if (user === null) return <Redirect to={signInPath} />;
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      {error && !isFetching ? (
        <>
          <p role="alert">{describeError(error).form}</p>
          <Button onClick={() => refetch()}>Thử lại</Button>
        </>
      ) : (
        <Spinner className="size-6 text-muted-foreground" aria-label="Đang tải" />
      )}
    </main>
  );
}
