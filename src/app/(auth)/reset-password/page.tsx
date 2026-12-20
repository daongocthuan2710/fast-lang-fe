import type { Metadata } from "next";

import { AuthPage } from "@/features/auth/auth-page";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";
import { TextLink } from "@/features/auth/text-link";

export const metadata: Metadata = { title: "Đặt lại mật khẩu" };

export default function ResetPasswordPage() {
  return (
    <AuthPage
      title="Đặt lại mật khẩu"
      description="Sau khi đổi, tài khoản sẽ được đăng xuất trên mọi thiết bị."
      footer={<TextLink href="/forgot-password">Gửi lại link khác</TextLink>}
    >
      <ResetPasswordForm />
    </AuthPage>
  );
}
