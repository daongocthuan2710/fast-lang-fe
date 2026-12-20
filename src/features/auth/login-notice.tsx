"use client";

import { useSearchParams } from "next/navigation";

import { Alert, AlertDescription } from "@/components/ui/alert";

import { FormAlert } from "./form-parts";
import { messageForCode } from "./messages";

/** Explains why the user landed on /login: a Google error, or a password just changed. */
export function LoginNotice() {
  const params = useSearchParams();
  const error = params.get("error");
  if (error) return <FormAlert>{messageForCode(error)}</FormAlert>;
  if (!params.has("password_changed")) return null;
  return (
    <Alert role="status">
      <AlertDescription>Đã đổi mật khẩu. Hãy đăng nhập bằng mật khẩu mới.</AlertDescription>
    </Alert>
  );
}
