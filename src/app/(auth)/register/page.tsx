import type { Metadata } from "next";

import { AuthPage } from "@/features/auth/auth-page";
import { CredentialsForm } from "@/features/auth/credentials-form";
import { RedirectIfSignedIn } from "@/features/auth/guards";
import { TextLink } from "@/features/auth/text-link";

export const metadata: Metadata = { title: "Đăng ký" };

export default function RegisterPage() {
  return (
    <AuthPage
      title="Tạo tài khoản"
      footer={
        <>
          Đã có tài khoản? <TextLink href="/login">Đăng nhập</TextLink>
        </>
      }
    >
      <RedirectIfSignedIn />
      <CredentialsForm mode="sign-up" />
    </AuthPage>
  );
}
