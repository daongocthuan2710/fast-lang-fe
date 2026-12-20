"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { FieldGroup } from "@/components/ui/field";

import { EmailField, FormAlert, SubmitButton } from "./form-parts";
import { describeError } from "./messages";
import { useForgotPassword } from "./session";

export function ForgotPasswordForm() {
  const { mutate, isPending, isSuccess, error } = useForgotPassword();
  const { form: formError, fields } = describeError(error);

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    mutate(String(new FormData(event.currentTarget).get("email")));
  }

  return (
    <form onSubmit={submit}>
      <FieldGroup>
        {isSuccess && (
          <Alert role="status">
            <AlertDescription>
              Nếu email này có tài khoản, link đặt lại mật khẩu đang được gửi tới. Không thấy thì
              hãy xem cả mục thư rác.
            </AlertDescription>
          </Alert>
        )}
        <FormAlert>{formError}</FormAlert>
        <EmailField error={fields.email} />
        <SubmitButton pending={isPending}>Gửi link</SubmitButton>
      </FieldGroup>
    </form>
  );
}
