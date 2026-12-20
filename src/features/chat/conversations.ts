import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api/client";
import { unwrap } from "@/lib/api/errors";
import type { components } from "@/lib/api/schema";

import type { Message } from "./events";

type Conversation = components["schemas"]["ConversationDetailOut"];

const LIST_KEY = ["chat", "conversations"];
const conversationKey = (id: string | null) => ["chat", "conversation", id];

export function useConversations() {
  return useQuery({
    queryKey: LIST_KEY,
    queryFn: () => unwrap(api.GET("/api/chat/conversations")),
  });
}

export function useConversation(id: string | null) {
  return useQuery({
    queryKey: conversationKey(id),
    queryFn: () =>
      unwrap(
        api.GET("/api/chat/conversations/{conversation_id}", {
          params: { path: { conversation_id: id! } },
        }),
      ),
    enabled: id !== null,
    // useReply adds new messages itself. A refetch at the wrong moment would lose them.
    staleTime: Infinity,
  });
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(
        api.DELETE("/api/chat/conversations/{conversation_id}", {
          params: { path: { conversation_id: id } },
        }),
      ),
    onSettled: () => refreshList(queryClient),
  });
}

export async function createConversation(queryClient: QueryClient): Promise<string> {
  const created = await unwrap(api.POST("/api/chat/conversations"));
  queryClient.setQueryData<Conversation>(conversationKey(created.id), { ...created, messages: [] });
  return created.id;
}

export function addMessage(queryClient: QueryClient, message: Message, conversationId: string) {
  queryClient.setQueryData<Conversation>(
    conversationKey(conversationId),
    (old) => old && { ...old, messages: [...old.messages, message] },
  );
}

export function refreshConversation(queryClient: QueryClient, id: string) {
  return queryClient.invalidateQueries({ queryKey: conversationKey(id) });
}

/** Loads the conversation again the next time it is shown. */
export function forgetConversation(queryClient: QueryClient, id: string) {
  queryClient.removeQueries({ queryKey: conversationKey(id) });
}

export function refreshList(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: LIST_KEY });
}
