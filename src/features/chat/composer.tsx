import { ArrowUpIcon, SquareIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

const MAX_LENGTH = 4000; // the API's limit

export function Composer({
  isAnswering,
  disabled,
  onSend,
  onStop,
}: {
  isAnswering: boolean;
  disabled: boolean;
  /** Resolves to false when the message was not accepted. */
  onSend: (text: string) => Promise<boolean>;
  onStop: () => void;
}) {
  const [text, setText] = useState("");
  const canSend = !isAnswering && !disabled && text.trim() !== "";

  async function send() {
    if (!canSend) return;
    setText("");
    // Give the text back, unless the user is already writing something else.
    if (!(await onSend(text.trim()))) setText((current) => current || text);
  }

  return (
    <form
      className="flex items-end gap-2 border-t p-3"
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <textarea
        autoFocus
        aria-label="Tin nhắn"
        placeholder="Hỏi về IELTS…"
        rows={1}
        maxLength={MAX_LENGTH}
        value={text}
        className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none rounded-lg border border-input bg-transparent px-3 py-2.5 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          // While typing Vietnamese, Enter may only confirm a word.
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            void send();
          }
        }}
      />
      {/* The keys keep these two buttons apart. As one element, a click on stop would also submit. */}
      {isAnswering ? (
        <Button key="stop" type="button" variant="outline" className="size-11" onClick={onStop}>
          <SquareIcon className="fill-current" />
          <span className="sr-only">Dừng trả lời</span>
        </Button>
      ) : (
        <Button key="send" type="submit" className="size-11" disabled={!canSend}>
          <ArrowUpIcon />
          <span className="sr-only">Gửi</span>
        </Button>
      )}
    </form>
  );
}
