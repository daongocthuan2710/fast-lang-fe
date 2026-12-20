import { Trash2Icon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { useConversations, useDeleteConversation } from "./conversations";

export function ConversationList({
  openId,
  onOpen,
  onDeleted,
}: {
  openId: string | null;
  onOpen: (id: string) => void;
  onDeleted: (id: string) => void;
}) {
  const { data: conversations, isError, refetch } = useConversations();
  const remove = useDeleteConversation();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  if (!conversations) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-4">
        {isError ? (
          <>
            <p role="alert">Không tải được danh sách.</p>
            <Button onClick={() => refetch()}>Thử lại</Button>
          </>
        ) : (
          <Spinner aria-label="Đang tải" />
        )}
      </div>
    );
  }
  if (conversations.length === 0) {
    return <p className="flex-1 p-4 text-muted-foreground">Bạn chưa có cuộc trò chuyện nào.</p>;
  }
  return (
    <div className="flex-1 overflow-y-auto overscroll-contain p-2">
      {remove.isError && (
        <p role="alert" className="p-2 text-destructive">
          Không xoá được. Hãy thử lại.
        </p>
      )}
      <ul>
        {conversations.map(({ id, title }) => (
          <li key={id} className="flex min-h-11 items-center gap-1 rounded-lg hover:bg-muted">
            {confirmingId === id ? (
              <>
                <span className="min-w-0 flex-1 truncate px-3">Xoá cuộc này?</span>
                <Button
                  autoFocus
                  variant="destructive"
                  disabled={remove.isPending}
                  onClick={() =>
                    remove.mutate(id, {
                      onSuccess: () => onDeleted(id),
                      onSettled: () => setConfirmingId(null),
                    })
                  }
                >
                  Xoá
                </Button>
                <Button variant="ghost" onClick={() => setConfirmingId(null)}>
                  Không
                </Button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  aria-current={id === openId}
                  className="min-h-11 min-w-0 flex-1 truncate rounded-lg px-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=true]:font-semibold"
                  onClick={() => onOpen(id)}
                >
                  {title}
                </button>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="text-muted-foreground"
                  aria-label={`Xoá ${title}`}
                  onClick={() => setConfirmingId(id)}
                >
                  <Trash2Icon />
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
