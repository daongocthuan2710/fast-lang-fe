import { ApiError } from "@/lib/api/errors";

// Codes from the API, including those Google sign-in puts in /login?error=.
const MESSAGES: Record<string, string> = {
  network: "Không kết nối được tới máy chủ. Kiểm tra mạng rồi thử lại.",
  invalid_credentials: "Email hoặc mật khẩu không đúng.",
  email_taken: "Email này đã có tài khoản. Hãy đăng nhập.",
  too_many_attempts: "Bạn đã nhập sai quá nhiều lần. Hãy thử lại sau, hoặc đặt lại mật khẩu.",
  unavailable: "Tạm thời chưa đăng nhập được. Hãy thử lại sau ít phút.",
  invalid_reset_token: "Link đặt lại mật khẩu không đúng hoặc đã hết hạn. Hãy yêu cầu link mới.",
  google_disabled: "Đăng nhập bằng Google chưa được bật. Hãy dùng email và mật khẩu.",
  google_cancelled: "Bạn đã huỷ đăng nhập bằng Google.",
  google_expired: "Phiên đăng nhập Google đã hết hạn. Hãy thử lại.",
  google_failed: "Đăng nhập bằng Google không thành công. Hãy thử lại.",
  google_email_unverified: "Email Google này chưa được xác minh. Hãy xác minh rồi thử lại.",
  use_password: "Email này đã có tài khoản. Hãy đăng nhập bằng mật khẩu.",
};

const FIELD_MESSAGES: Record<string, string> = {
  email: "Email không hợp lệ.",
  password: "Mật khẩu cần từ 8 đến 128 ký tự.",
};

export function messageForCode(code: string): string {
  return MESSAGES[code] ?? "Có lỗi xảy ra. Hãy thử lại.";
}

/** Splits an error into what belongs under a field and what belongs above the form. */
export function describeError(error: Error | null): {
  form?: string;
  fields: Record<string, string>;
} {
  if (error === null) return { fields: {} };
  if (!(error instanceof ApiError)) return { form: messageForCode("unknown"), fields: {} };
  const fields = Object.fromEntries(
    error.fields
      .filter((field) => field in FIELD_MESSAGES)
      .map((field) => [field, FIELD_MESSAGES[field]]),
  );
  return Object.keys(fields).length > 0 ? { fields } : { form: messageForCode(error.code), fields };
}
