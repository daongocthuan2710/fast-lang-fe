import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";

import { ChatWidget } from "@/features/chat/chat-widget";

import "./globals.css";
import { Providers } from "./providers";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: { default: "Fast Lang", template: "%s | Fast Lang" },
  description: "Luyện thi ngoại ngữ cùng AI",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Browser extensions add attributes to <html> (e.g. the "mdl-js" class)
    // before React hydrates; ignore those attribute differences here only.
    <html lang="vi" className={`${beVietnam.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <Providers>
          {children}
          <ChatWidget />
        </Providers>
      </body>
    </html>
  );
}
