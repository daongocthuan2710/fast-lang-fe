import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
  // Wide tables scroll on their own, not the whole chat.
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-md border">
      <table>{children}</table>
    </div>
  ),
};

/** Raw HTML stays text. Images are left out, because loading one tells its server about the user. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-3 break-words [&_:is(h1,h2,h3,h4)]:font-semibold [&_:is(ol,ul)]:space-y-1 [&_:is(ol,ul)]:pl-5 [&_:is(td,th)]:border-b [&_:is(td,th)]:px-3 [&_:is(td,th)]:py-2 [&_:is(td,th)]:align-top [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:text-[0.9em] [&_ol]:list-decimal [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-3 [&_table]:w-full [&_table]:text-left [&_th]:bg-muted [&_th]:font-medium [&_tr:last-child_td]:border-b-0 [&_ul]:list-disc">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        disallowedElements={["img"]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
