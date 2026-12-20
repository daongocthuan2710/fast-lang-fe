import type { Message } from "./events";

const ERRORS: Record<string, string> = {
  network: "Mất kết nối tới máy chủ. Kiểm tra mạng rồi thử lại.",
  not_signed_in: "Phiên đăng nhập đã hết. Hãy đăng nhập lại.",
  daily_limit_reached: "Bạn đã dùng hết lượt chat hôm nay. Lượt mới có lúc 0 giờ.",
  usage_unavailable: "Tạm thời chưa chat được. Hãy thử lại sau ít phút.",
  conversation_not_found: "Cuộc trò chuyện này không còn nữa. Hãy tạo cuộc mới.",
  invalid_input: "Tin nhắn quá dài. Hãy gửi dưới 4000 ký tự.",
  chat_timeout: "Gia sư trả lời quá lâu nên đã dừng. Hãy thử lại.",
  chat_refused: "Gia sư không trả lời được câu này. Hãy hỏi theo cách khác.",
  chat_failed: "Gia sư đang gặp lỗi. Hãy thử lại.",
};

export function chatError(code: string): string {
  return ERRORS[code] ?? "Có lỗi xảy ra. Hãy thử lại.";
}

/** Shown under an answer that is not whole. */
export const STATUS_NOTES: Record<Message["status"], string | null> = {
  complete: null,
  truncated: "Câu trả lời dừng ở đây vì đã đạt độ dài tối đa.",
  stopped: "Bạn đã dừng câu trả lời này.",
  failed: "Câu trả lời bị lỗi giữa chừng.",
};
