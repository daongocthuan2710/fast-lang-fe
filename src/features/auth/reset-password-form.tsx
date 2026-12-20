"use client";

import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";

import { FieldGroup } from "@/components/ui/field";

import { FormAlert, PasswordField, SubmitButton } from "./form-parts";
import { describeError, messageForCode } from "./messages";
import { useResetPassword } from "./session";

// The token comes after "#", which browsers never send to a server.
function readToken(): string {
  return new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
}

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function ResetPasswordForm() {
  const router = useRouter();
  // null while rendering on the server, where the token cannot be seen.
  const token = useSyncExternalStore<string | null>(subscribeToHash, readToken, () => null);
  const { mutate, isPending, error } = useResetPassword();
  const { form: formError, fields } = describeError(error);

  if (token === "") return <FormAlert>{messageForCode("invalid_reset_token")}</FormAlert>;

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = String(new FormData(form).get("password"));
    mutate(
      { token: token ?? "", password },
      {
        onSuccess: () => {
          form.reset();
          router.replace("/login?password_changed");
        },
      },
    );
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup>
        <FormAlert>{formError}</FormAlert>
        <PasswordField label="Mật khẩu mới" isNew error={fields.password} />
        <SubmitButton pending={isPending}>Đổi mật khẩu</SubmitButton>
      </FieldGroup>
    </form>
  );
}
