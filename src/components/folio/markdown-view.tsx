import type { ReactNode } from "react";
import type { Inline } from "@/lib/notes/markdown";
import { parseMarkdown } from "@/lib/notes/markdown";

function TextRun({ text }: { text: string }) {
  const parts = text.split("\n");
  return parts.map((part, index) => (
    <span key={index}>
      {index > 0 ? <br /> : null}
      {part}
    </span>
  ));
}

function InlineView({ node }: { node: Inline }) {
  switch (node.type) {
    case "text":
      return <TextRun text={node.text} />;
    case "code":
      return <code>{node.text}</code>;
    case "strong":
      return (
        <strong>
          <Inlines nodes={node.children} />
        </strong>
      );
    case "em":
      return (
        <em>
          <Inlines nodes={node.children} />
        </em>
      );
    case "del":
      return (
        <del>
          <Inlines nodes={node.children} />
        </del>
      );
    case "link":
      return (
        <a href={node.href} target="_blank" rel="noreferrer noopener">
          <Inlines nodes={node.children} />
        </a>
      );
    case "image":
      return (
        <img
          src={node.src}
          alt={node.alt}
          crossOrigin="anonymous"
          className="my-4 max-w-full rounded-md"
        />
      );
    default:
      return null;
  }
}

function Inlines({ nodes }: { nodes: Inline[] }) {
  return nodes.map((node, index) => <InlineView key={index} node={node} />);
}

export function MarkdownView({
  source,
  onToggleTask,
}: {
  source: string;
  onToggleTask: (taskIndex: number) => void;
}) {
  const blocks = parseMarkdown(source);
  if (blocks.length === 0) {
    return <p className="text-muted">Nothing to preview yet.</p>;
  }

  return (
    <div className="prose-folio">
      {blocks.map((block, index) => {
        if (block.type === "h") {
          const content = <Inlines nodes={block.inlines} />;
          if (block.level === 1) return <h2 key={index}>{content}</h2>;
          if (block.level === 2) return <h3 key={index}>{content}</h3>;
          return <h4 key={index}>{content}</h4>;
        }
        if (block.type === "p") {
          return (
            <p key={index}>
              <Inlines nodes={block.inlines} />
            </p>
          );
        }
        if (block.type === "quote") {
          return (
            <blockquote key={index}>
              <Inlines nodes={block.inlines} />
            </blockquote>
          );
        }
        if (block.type === "hr") return <hr key={index} />;
        if (block.type === "code") {
          return (
            <pre key={index}>
              <code>{block.text}</code>
            </pre>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inlines nodes={item} />
                </li>
              ))}
            </ol>
          );
        }
        return (
          <ul key={index}>
            {block.items.map((item, itemIndex) => {
              if (item.task === null || item.taskIndex === null) {
                return (
                  <li key={itemIndex}>
                    <Inlines nodes={item.inlines} />
                  </li>
                );
              }
              const taskIndex = item.taskIndex;
              return (
                <li key={itemIndex} className="task">
                  <label>
                    <input
                      type="checkbox"
                      checked={item.task}
                      onChange={() => onToggleTask(taskIndex)}
                    />
                    <span>
                      <Inlines nodes={item.inlines} />
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        );
      })}
    </div>
  );
}

export function Highlight({ text, query }: { text: string; query: string }) {
  const words = query
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .slice(0, 8);
  if (words.length === 0) return text;
  const pattern = new RegExp(`(${words.map(escapeRegExp).join("|")})`, "ig");
  const parts = text.split(pattern);
  const lowered = new Set(words.map((word) => word.toLowerCase()));
  const nodes: ReactNode[] = parts.map((part, index) =>
    lowered.has(part.toLowerCase()) ? (
      <mark key={index}>{part}</mark>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
  return nodes;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
