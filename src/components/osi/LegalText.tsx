import { Fragment } from "react";
import { parseInline, parseLegalBody } from "@/lib/legal";
import { cn } from "@/lib/utils";

// A legal document's body, rendered from its plain-text format
// (src/lib/legal.ts). Built as elements, never as HTML: whatever staff paste
// into the editor is shown as text.

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((run, index) =>
        run.bold ? (
          <strong key={index} className="font-semibold text-foreground">
            {run.text}
          </strong>
        ) : (
          <Fragment key={index}>{run.text}</Fragment>
        ),
      )}
    </>
  );
}

export function LegalBody({ body, className }: { body: string; className?: string }) {
  return (
    <div className={cn("space-y-4 text-sm leading-relaxed text-muted-foreground", className)}>
      {parseLegalBody(body).map((block, index) => {
        if (block.kind === "heading") {
          const Tag = block.level === 1 ? "h2" : block.level === 2 ? "h3" : "h4";
          return (
            <Tag
              key={index}
              className={cn(
                "font-display font-semibold text-foreground",
                block.level === 1
                  ? "pt-3 text-xl"
                  : block.level === 2
                    ? "pt-2 text-lg"
                    : "text-base",
              )}
            >
              <Inline text={block.text} />
            </Tag>
          );
        }
        if (block.kind === "list") {
          const Tag = block.ordered ? "ol" : "ul";
          return (
            <Tag
              key={index}
              className={cn("space-y-1.5 pl-5", block.ordered ? "list-decimal" : "list-disc")}
            >
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inline text={item} />
                </li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={index}>
            {block.lines.map((line, lineIndex) => (
              <Fragment key={lineIndex}>
                {lineIndex > 0 && <br />}
                <Inline text={line} />
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
