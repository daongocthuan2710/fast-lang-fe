import type { Metadata } from "next";

import { AuthPage } from "@/features/auth/auth-page";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";
import { TextLink } from "@/features/auth/text-link";

export const metadata: Metadata = { title: "Quên mật khẩu" };

export default function ForgotPasswordPage() {
  return (
    <AuthPage
      title="Quên mật khẩu"
      description="Nhập email của bạn để nhận link đặt lại mật khẩu."
      footer={<TextLink href="/login">Quay lại đăng nhập</TextLink>}
    >
      <ForgotPasswordForm />
    </AuthPage>
  );
}
