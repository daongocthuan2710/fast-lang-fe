import type { components } from "@/lib/api/schema";

export type Message = components["schemas"]["MessageOut"];

/** What the API sends while it answers. Matches the event models in the API's chat/schemas.py. */
export type ReplyEvent =
  | { type: "start"; message: Message; title: string }
  | { type: "delta"; text: string }
  | { type: "done"; message: Message }
  | { type: "error"; code: string; message: Message | null };

/** Reads server-sent events from a response. EventSource cannot POST or send a token. */
export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ReplyEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";
    for (const block of blocks) {
      const [name, data] = block.split("\n");
      yield { type: name.slice("event: ".length), ...JSON.parse(data.slice("data: ".length)) };
    }
  }
}
