export type Inline =
  | { type: "text"; text: string }
  | { type: "code"; text: string }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "del"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] }
  | { type: "image"; alt: string; src: string };

export type ListItem = {
  task: boolean | null;
  taskIndex: number | null;
  inlines: Inline[];
};

export type Block =
  | { type: "h"; level: 1 | 2 | 3; inlines: Inline[] }
  | { type: "p"; inlines: Inline[] }
  | { type: "quote"; inlines: Inline[] }
  | { type: "ul"; items: ListItem[] }
  | { type: "ol"; items: Inline[][] }
  | { type: "code"; text: string }
  | { type: "hr" };

const TASK_LINE = /^(\s{0,3}[-*+]\s+)\[([ xX])\]\s*(.*)$/;
const UL_LINE = /^\s{0,3}[-*+]\s+(.*)$/;
const OL_LINE = /^\s{0,3}\d+[.)]\s+(.*)$/;
const HR_LINE = /^(-{3,}|\*{3,}|_{3,})\s*$/;

export function safeUrl(raw: string): string | null {
  const href = raw.trim();
  if (/^https?:\/\//i.test(href)) return href;
  if (/^mailto:[^\s]+$/i.test(href)) return href;
  return null;
}

function boundaryBefore(src: string, index: number): boolean {
  if (index === 0) return true;
  return !/[\p{L}\p{N}]/u.test(src[index - 1] ?? "");
}

function findCloser(src: string, from: number, marker: string): number {
  for (let index = from; index < src.length; index += 1) {
    if (src[index] !== marker) continue;
    if (src[index + 1] === marker) continue;
    if (index === from) continue;
    if (marker === "_" && index + 1 < src.length && /[\p{L}\p{N}]/u.test(src[index + 1] ?? "")) {
      continue;
    }
    return index;
  }
  return -1;
}

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let text = "";
  let index = 0;

  const flush = () => {
    if (!text) return;
    out.push({ type: "text", text });
    text = "";
  };

  while (index < src.length) {
    if (src[index] === "`") {
      const end = src.indexOf("`", index + 1);
      if (end !== -1) {
        flush();
        out.push({ type: "code", text: src.slice(index + 1, end) });
        index = end + 1;
        continue;
      }
    }

    if (src.startsWith("![", index)) {
      const close = src.indexOf("]", index + 2);
      if (close !== -1 && src[close + 1] === "(") {
        const end = src.indexOf(")", close + 2);
        if (end !== -1) {
          const href = safeUrl(src.slice(close + 2, end));
          if (href) {
            flush();
            out.push({ type: "image", alt: src.slice(index + 2, close), src: href });
            index = end + 1;
            continue;
          }
        }
      }
    }

    if (src[index] === "[") {
      const close = src.indexOf("]", index + 1);
      if (close !== -1 && src[close + 1] === "(") {
        const end = src.indexOf(")", close + 2);
        if (end !== -1) {
          const href = safeUrl(src.slice(close + 2, end));
          if (href) {
            flush();
            out.push({
              type: "link",
              href,
              children: parseInline(src.slice(index + 1, close)),
            });
            index = end + 1;
            continue;
          }
        }
      }
    }

    if (src.startsWith("**", index) || src.startsWith("__", index)) {
      const marker = src.slice(index, index + 2);
      const end = src.indexOf(marker, index + 2);
      if (end !== -1) {
        flush();
        out.push({ type: "strong", children: parseInline(src.slice(index + 2, end)) });
        index = end + 2;
        continue;
      }
    }

    if (src.startsWith("~~", index)) {
      const end = src.indexOf("~~", index + 2);
      if (end !== -1) {
        flush();
        out.push({ type: "del", children: parseInline(src.slice(index + 2, end)) });
        index = end + 2;
        continue;
      }
    }

    if ((src[index] === "*" || src[index] === "_") && src[index + 1] !== src[index]) {
      const marker = src[index] ?? "*";
      const canOpen = marker === "*" || boundaryBefore(src, index);
      if (canOpen) {
        const end = findCloser(src, index + 1, marker);
        if (end !== -1) {
          flush();
          out.push({ type: "em", children: parseInline(src.slice(index + 1, end)) });
          index = end + 1;
          continue;
        }
      }
    }

    text += src[index];
    index += 1;
  }

  flush();
  return out;
}

function joinParagraph(lines: string[]): string {
  return lines
    .map((line, index) => {
      if (index === lines.length - 1) return line.trimEnd();
      if (line.endsWith("  ")) return `${line.trimEnd()}\n`;
      return `${line.trimEnd()} `;
    })
    .join("")
    .trim();
}

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let index = 0;
  let taskCounter = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (line.trim() === "") {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const fence: string[] = [];
      index += 1;
      while (index < lines.length && !(lines[index] ?? "").startsWith("```")) {
        fence.push(lines[index] ?? "");
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push({ type: "code", text: fence.join("\n") });
      continue;
    }

    if (HR_LINE.test(line.trim())) {
      blocks.push({ type: "hr" });
      index += 1;
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1]?.length ?? 1;
      blocks.push({
        type: "h",
        level: (level === 2 ? 2 : level >= 3 ? 3 : 1) as 1 | 2 | 3,
        inlines: parseInline((heading[2] ?? "").trim()),
      });
      index += 1;
      continue;
    }

    if (line.startsWith(">")) {
      const quoted: string[] = [];
      while (index < lines.length && (lines[index] ?? "").startsWith(">")) {
        quoted.push((lines[index] ?? "").replace(/^>\s?/, ""));
        index += 1;
      }
      blocks.push({ type: "quote", inlines: parseInline(quoted.join("\n")) });
      continue;
    }

    if (/^\s{0,3}[-*+]\s+/.test(line)) {
      const items: ListItem[] = [];
      while (index < lines.length && /^\s{0,3}[-*+]\s+/.test(lines[index] ?? "")) {
        const current = lines[index] ?? "";
        const task = TASK_LINE.exec(current);
        if (task) {
          items.push({
            task: (task[2] ?? "").toLowerCase() === "x",
            taskIndex: taskCounter,
            inlines: parseInline(task[3] ?? ""),
          });
          taskCounter += 1;
        } else {
          const plain = UL_LINE.exec(current);
          items.push({
            task: null,
            taskIndex: null,
            inlines: parseInline(plain?.[1] ?? ""),
          });
        }
        index += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\s{0,3}\d+[.)]\s+/.test(line)) {
      const items: Inline[][] = [];
      while (index < lines.length && /^\s{0,3}\d+[.)]\s+/.test(lines[index] ?? "")) {
        const match = OL_LINE.exec(lines[index] ?? "");
        items.push(parseInline(match?.[1] ?? ""));
        index += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length) {
      const current = lines[index] ?? "";
      if (current.trim() === "") break;
      if (current.startsWith("```") || current.startsWith(">")) break;
      if (/^(#{1,3})\s+/.test(current)) break;
      if (/^\s{0,3}[-*+]\s+/.test(current)) break;
      if (/^\s{0,3}\d+[.)]\s+/.test(current)) break;
      if (HR_LINE.test(current.trim())) break;
      paragraph.push(current);
      index += 1;
    }
    if (paragraph.length > 0) {
      blocks.push({ type: "p", inlines: parseInline(joinParagraph(paragraph)) });
    }
  }

  return blocks;
}

export function toggleTask(body: string, taskIndex: number): string {
  let seen = 0;
  return body
    .split("\n")
    .map((line) => {
      const match = TASK_LINE.exec(line);
      if (!match) return line;
      const current = seen;
      seen += 1;
      if (current !== taskIndex) return line;
      const mark = (match[2] ?? "").toLowerCase() === "x" ? " " : "x";
      const text = match[3] ?? "";
      return `${match[1]}[${mark}] ${text}`;
    })
    .join("\n");
}
