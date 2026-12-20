"use client";

import { MessageCircleIcon, XIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/features/auth/session";
import { TextLink } from "@/features/auth/text-link";

const Loading = () => <Spinner className="m-auto" aria-label="Đang tải" />;

// Markdown is heavy, and most visits never open the chat.
const ChatPanel = dynamic(() => import("./chat-panel").then((module) => module.ChatPanel), {
  ssr: false,
  loading: Loading,
});

/** The floating chat, on every page. */
export function ChatWidget() {
  const { data: user } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [wasOpened, setWasOpened] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);

  function close() {
    setIsOpen(false);
    launcher.current?.focus();
  }

  return (
    <>
      <Button
        ref={launcher}
        className="fixed right-4 bottom-4 z-40 size-14 rounded-full shadow-lg sm:right-6 sm:bottom-6"
        aria-label="Hỏi gia sư IELTS"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen(true);
          setWasOpened(true);
        }}
      >
        <MessageCircleIcon className="size-6" />
      </Button>
      {wasOpened && (
        <section
          role="dialog"
          aria-label="Gia sư IELTS"
          // Hidden, not removed: an answer keeps arriving while the chat is closed.
          hidden={!isOpen}
          className="fixed inset-0 z-50 flex flex-col bg-background text-sm sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(42rem,calc(100dvh-3rem))] sm:w-[26rem] sm:rounded-xl sm:border sm:shadow-xl [&[hidden]]:hidden"
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >
          <header className="flex items-center border-b py-2 pr-2 pl-4">
            <h2 className="text-base font-semibold">Gia sư IELTS</h2>
            <Button
              variant="ghost"
              size="icon-lg"
              className="ml-auto"
              aria-label="Đóng"
              onClick={close}
            >
              <XIcon />
            </Button>
          </header>
          {user ? (
            <ChatPanel key={user.id} />
          ) : user === null ? (
            <p className="m-auto max-w-64 p-4 text-center text-base">
              <TextLink href="/login" onClick={() => setIsOpen(false)}>
                Đăng nhập
              </TextLink>{" "}
              để hỏi gia sư và lưu lại cuộc trò chuyện.
            </p>
          ) : (
            <Loading />
          )}
        </section>
      )}
    </>
  );
}
