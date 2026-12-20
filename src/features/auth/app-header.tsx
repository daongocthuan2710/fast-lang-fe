"use client";

import { Button } from "@/components/ui/button";

import { describeError } from "./messages";
import { useSession, useSignOut } from "./session";

export function AppHeader() {
  const { data: user } = useSession();
  const { mutate, isPending, error } = useSignOut();
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-4xl items-center gap-4 px-6 py-3">
        <span className="font-semibold text-primary">Fast Lang</span>
        <span className="ml-auto min-w-0 truncate text-sm text-muted-foreground">
          {user?.email}
        </span>
        <Button variant="outline" disabled={isPending} onClick={() => mutate()}>
          Đăng xuất
        </Button>
      </div>
      {error && (
        <p role="alert" className="px-6 pb-3 text-center text-sm text-destructive">
          {describeError(error).form}
        </p>
      )}
    </header>
  );
}
