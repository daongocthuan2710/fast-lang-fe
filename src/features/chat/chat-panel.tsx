"use client";

import { useQueryClient } from "@tanstack/react-query";
import { HistoryIcon, SquarePenIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { Composer } from "./composer";
import { ConversationList } from "./conversation-list";
import { forgetConversation, useConversation } from "./conversations";
import { MessageList } from "./message-list";
import { chatError } from "./messages";
import { useReply } from "./use-reply";

const SUGGESTIONS = [
  "Writing Task 2 được chấm theo những tiêu chí nào?",
  "Sửa giúp tôi câu này: He go to school everyday.",
  "Cho tôi một câu hỏi Speaking Part 2 để luyện",
];

/** The chat itself. The widget around it keeps this mounted, so an answer survives closing it. */
export function ChatPanel() {
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null); // null: a new conversation
  const [showList, setShowList] = useState(false);
  const { reply, errorCode, ask, stop, clearError } = useReply(setOpenId);
  const { data: conversation, isError, refetch } = useConversation(openId);

  const replyHere = reply?.conversationId === openId ? reply : null;
  const messages = openId === null ? [] : conversation?.messages;

  function open(id: string | null) {
    // Another tab may have added to it since.
    if (id !== null && id !== openId && id !== reply?.conversationId) {
      forgetConversation(queryClient, id);
    }
    clearError();
    setOpenId(id);
    setShowList(false);
  }

  function afterDelete(id: string) {
    if (reply?.conversationId === id) stop();
    if (openId === id) setOpenId(null);
  }

  return (
    <>
      <div className="flex gap-1 border-b px-2 py-1">
        <Button
          variant="ghost"
          className="h-9"
          aria-pressed={showList}
          onClick={() => setShowList(!showList)}
        >
          <HistoryIcon /> Lịch sử
        </Button>
        <Button
          variant="ghost"
          className="h-9"
          // Until the API has given the new conversation an id, there is nowhere to come back to.
          disabled={reply !== null && reply.conversationId === null}
          onClick={() => open(null)}
        >
          <SquarePenIcon /> Cuộc mới
        </Button>
      </div>
      {showList ? (
        <ConversationList openId={openId} onOpen={open} onDeleted={afterDelete} />
      ) : (
        <>
          {messages === undefined ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-4">
              {isError ? (
                <>
                  <p role="alert">Không mở được cuộc trò chuyện này.</p>
                  <Button onClick={() => refetch()}>Thử lại</Button>
                </>
              ) : (
                <Spinner aria-label="Đang tải" />
              )}
            </div>
          ) : messages.length === 0 && !replyHere ? (
            <Welcome disabled={reply !== null} onPick={(question) => void ask(openId, question)} />
          ) : (
            <MessageList key={openId} messages={messages} reply={replyHere} />
          )}
          {errorCode && (
            <p role="alert" className="px-4 pb-2 text-destructive">
              {chatError(errorCode)}
            </p>
          )}
          <Composer
            isAnswering={replyHere !== null}
            disabled={reply !== null || messages === undefined}
            onSend={(text) => ask(openId, text)}
            onStop={stop}
          />
        </>
      )}
    </>
  );
}

function Welcome({ disabled, onPick }: { disabled: boolean; onPick: (text: string) => void }) {
  return (
    <div className="flex flex-1 flex-col justify-end gap-3 overflow-y-auto p-4">
      <p className="text-base font-medium">Bạn muốn hỏi gì về IELTS?</p>
      {SUGGESTIONS.map((text) => (
        <Button
          key={text}
          variant="outline"
          className="h-auto min-h-11 justify-start py-2 text-left whitespace-normal"
          disabled={disabled}
          onClick={() => onPick(text)}
        >
          {text}
        </Button>
      ))}
      <p className="text-xs text-muted-foreground">
        Gia sư AI có thể sai. Điểm ước lượng không phải điểm chính thức.
      </p>
    </div>
  );
}
