"use client";

import { FieldGroup, FieldSeparator } from "@/components/ui/field";

import { EmailField, FormAlert, PasswordField, SubmitButton } from "./form-parts";
import { GoogleButton } from "./google-button";
import { describeError } from "./messages";
import { useSignIn, useSignUp } from "./session";
import { TextLink } from "./text-link";

/** Signs in or signs up. RedirectIfSignedIn moves the user on once it works. */
export function CredentialsForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const isSignUp = mode === "sign-up";
  const signIn = useSignIn();
  const signUp = useSignUp();
  const { mutate, isPending, error } = isSignUp ? signUp : signIn;
  const { form: formError, fields } = describeError(error);

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    mutate(
      { email: String(data.get("email")), password: String(data.get("password")) },
      // Next.js keeps a page it left in memory, so do not leave the password in it.
      { onSuccess: () => form.reset() },
    );
  }

  return (
    <FieldGroup>
      <GoogleButton />
      <FieldSeparator>hoặc</FieldSeparator>
      <form onSubmit={submit}>
        <FieldGroup>
          <FormAlert>{formError}</FormAlert>
          <EmailField error={fields.email} />
          <PasswordField
            isNew={isSignUp}
            error={fields.password}
            labelAction={
              !isSignUp && (
                <span className="text-sm">
                  <TextLink href="/forgot-password">Quên mật khẩu?</TextLink>
                </span>
              )
            }
          />
          <SubmitButton pending={isPending}>
            {isSignUp ? "Tạo tài khoản" : "Đăng nhập"}
          </SubmitButton>
        </FieldGroup>
      </form>
    </FieldGroup>
  );
}
