import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";

import { api } from "@/lib/api/client";
import { ApiError, networkError, unwrap } from "@/lib/api/errors";

import { addMessage, createConversation, refreshConversation, refreshList } from "./conversations";
import { readEvents, type Message } from "./events";

/** An answer on its way. `question` is set only until the API has saved it. */
export type Reply = { conversationId: string | null; question: string | null; text: string };

/** Sends messages and receives the answers, one at a time. */
export function useReply(onCreated: (conversationId: string) => void) {
  const queryClient = useQueryClient();
  const [reply, setReply] = useState<Reply | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const controller = useRef<AbortController | null>(null);

  // Closing the connection is what stops the model, so do it when the chat goes away.
  useEffect(() => () => controller.current?.abort(), []);

  /** Resolves when the answer ends. False means the question was not accepted. */
  async function ask(openId: string | null, question: string): Promise<boolean> {
    const { signal } = (controller.current = new AbortController());
    let conversationId = openId;
    let text = "";
    let accepted = false;
    let ended = false;
    setErrorCode(null);
    setReply({ conversationId, question, text });
    try {
      if (conversationId === null) {
        conversationId = await createConversation(queryClient);
        onCreated(conversationId);
        setReply({ conversationId, question, text });
      }
      const body = await unwrap(
        api.POST("/api/chat/conversations/{conversation_id}/messages", {
          params: { path: { conversation_id: conversationId } },
          body: { content: question },
          parseAs: "stream",
          signal,
        }),
      );
      for await (const event of readEvents(body as ReadableStream<Uint8Array>)) {
        if (event.type === "start") {
          accepted = true;
          addMessage(queryClient, event.message, conversationId);
          void refreshList(queryClient);
          setReply({ conversationId, question: null, text });
        } else if (event.type === "delta") {
          text += event.text;
          setReply({ conversationId, question: null, text });
        } else {
          ended = true;
          if (event.message) addMessage(queryClient, event.message, conversationId);
          if (event.type === "error") setErrorCode(event.code);
        }
      }
      if (!ended) throw networkError();
    } catch (error) {
      if (!signal.aborted) setErrorCode(error instanceof ApiError ? error.code : "network");
      if (accepted && conversationId !== null) {
        // The API saves the same text, under its own id.
        const status = signal.aborted ? "stopped" : "failed";
        addMessage(queryClient, localAnswer(text, status), conversationId);
      } else if (conversationId !== null) {
        // The API may have saved the question without us hearing of it.
        void refreshConversation(queryClient, conversationId);
      }
    } finally {
      setReply(null);
    }
    return accepted;
  }

  return {
    reply,
    errorCode,
    ask,
    stop: () => controller.current?.abort(),
    clearError: () => setErrorCode(null),
  };
}

function localAnswer(content: string, status: Message["status"]): Message {
  return {
    id: crypto.randomUUID(),
    role: "assistant",
    content,
    status,
    created_at: new Date().toISOString(),
  };
}
