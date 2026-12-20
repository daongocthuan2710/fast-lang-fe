import { memo, useEffect, useRef } from "react";

import { Spinner } from "@/components/ui/spinner";

import type { Message } from "./events";
import { Markdown } from "./markdown";
import { STATUS_NOTES } from "./messages";
import type { Reply } from "./use-reply";

export function MessageList({ messages, reply }: { messages: Message[]; reply: Reply | null }) {
  const scroller = useRef<HTMLDivElement>(null);
  const isAtBottom = useRef(true);

  // Follow the answer, unless the user scrolled up to read something.
  useEffect(() => {
    const element = scroller.current;
    if (element && isAtBottom.current) element.scrollTop = element.scrollHeight;
  }, [messages, reply]);

  return (
    <div
      ref={scroller}
      className="flex-1 space-y-5 overflow-y-auto overscroll-contain p-4"
      onScroll={({ currentTarget: element }) => {
        const below = element.scrollHeight - element.scrollTop - element.clientHeight;
        isAtBottom.current = below < 40;
      }}
    >
      {messages.map((message) => (
        <MessageItem key={message.id} message={message} />
      ))}
      {reply?.question && <Question>{reply.question}</Question>}
      {reply &&
        (reply.text ? (
          <Markdown>{reply.text}</Markdown>
        ) : (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Spinner aria-hidden /> Đang trả lời…
          </p>
        ))}
    </div>
  );
}

const MessageItem = memo(function MessageItem({ message }: { message: Message }) {
  if (message.role === "user") return <Question>{message.content}</Question>;
  const note = STATUS_NOTES[message.status];
  return (
    <div className="space-y-2">
      {message.content && <Markdown>{message.content}</Markdown>}
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  );
});

function Question({ children }: { children: string }) {
  return (
    <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-primary px-4 py-2 break-words whitespace-pre-wrap text-primary-foreground">
      {children}
    </p>
  );
}
