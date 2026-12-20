"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export function FormAlert({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <Alert variant="destructive">
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: string }) {
  return (
    <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={pending}>
      {pending && <Spinner aria-hidden />}
      {children}
    </Button>
  );
}

export function EmailField({ error }: { error?: string }) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        className="h-11"
        aria-invalid={!!error}
        aria-describedby={error ? "email-error" : undefined}
      />
      <FieldError id="email-error">{error}</FieldError>
    </Field>
  );
}

export function PasswordField({
  label = "Mật khẩu",
  isNew = false,
  error,
  labelAction,
}: {
  label?: string;
  isNew?: boolean;
  error?: string;
  labelAction?: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const note = error ? "password-error" : isNew ? "password-hint" : undefined;
  return (
    <Field data-invalid={!!error}>
      <div className="flex items-center justify-between">
        <FieldLabel htmlFor="password">{label}</FieldLabel>
        {labelAction}
      </div>
      <div className="relative">
        <Input
          id="password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          required
          minLength={isNew ? 8 : undefined}
          maxLength={128}
          className="h-11 pr-12"
          aria-invalid={!!error}
          aria-describedby={note}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute top-1/2 right-1 size-9 -translate-y-1/2 text-muted-foreground"
          aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </Button>
      </div>
      {isNew && !error && (
        <FieldDescription id="password-hint">Từ 8 ký tự trở lên.</FieldDescription>
      )}
      <FieldError id="password-error">{error}</FieldError>
    </Field>
  );
}
