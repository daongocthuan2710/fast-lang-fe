import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthPage } from "@/features/auth/auth-page";
import { CredentialsForm } from "@/features/auth/credentials-form";
import { RedirectIfSignedIn } from "@/features/auth/guards";
import { LoginNotice } from "@/features/auth/login-notice";
import { TextLink } from "@/features/auth/text-link";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <AuthPage
      title="Đăng nhập"
      footer={
        <>
          Chưa có tài khoản? <TextLink href="/register">Đăng ký</TextLink>
        </>
      }
    >
      <RedirectIfSignedIn />
      <Suspense>
        <LoginNotice />
      </Suspense>
      <CredentialsForm mode="sign-in" />
    </AuthPage>
  );
}
