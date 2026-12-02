import type { RefObject } from "react";
import { ArrowLeft, Trash2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { MarkdownView } from "@/components/folio/markdown-view";
import {
  countWords,
  displayTitle,
  formatAbsolute,
  formatEdited,
  readingLabel,
  type Note,
} from "@/lib/notes/model";

export function Editor({
  note,
  preview,
  now,
  titleRef,
  bodyRef,
  onChange,
  onPreview,
  onDelete,
  onBack,
  onToggleTask,
}: {
  note: Note;
  preview: boolean;
  now: number;
  titleRef: RefObject<HTMLInputElement | null>;
  bodyRef: RefObject<HTMLTextAreaElement | null>;
  onChange: (patch: Partial<Pick<Note, "title" | "body">>) => void;
  onPreview: (preview: boolean) => void;
  onDelete: () => void;
  onBack: () => void;
  onToggleTask: (taskIndex: number) => void;
}) {
  const words = countWords(note.title, note.body);
  const read = readingLabel(words);
  const wordLabel = words === 1 ? "1 word" : `${words} words`;

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <header className="flex items-center gap-2 border-b border-line px-3 py-2 md:px-4">
        <button
          type="button"
          className="press grid size-11 shrink-0 place-items-center rounded-md text-ink hover:bg-sidebar md:hidden"
          aria-label="Back to notes"
          onClick={onBack}
        >
          <ArrowLeft className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <div className="flex-1" />
        <div role="group" aria-label="Editor mode" className="flex h-11 shrink-0 rounded-md bg-sidebar p-1">
          <button
            type="button"
            aria-pressed={!preview}
            onClick={() => onPreview(false)}
            className={modeClass(!preview)}
          >
            Write
          </button>
          <button
            type="button"
            aria-pressed={preview}
            onClick={() => onPreview(true)}
            className={modeClass(preview)}
          >
            Preview
          </button>
        </div>
        <button
          type="button"
          className="press grid size-11 shrink-0 place-items-center rounded-md text-ink hover:bg-sidebar"
          aria-label="Delete note"
          title="Delete note"
          onClick={onDelete}
        >
          <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </header>

      <div className="scroll-pane min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-xl flex-col px-5 py-8 md:px-8 md:py-12">
          {preview ? (
            <>
              <h1 className="font-serif text-3xl font-medium tracking-tight text-balance text-ink md:text-4xl">
                {displayTitle(note.title)}
              </h1>
              <div className="mt-6 flex-1">
                <MarkdownView source={note.body} onToggleTask={onToggleTask} />
              </div>
            </>
          ) : (
            <>
              <input
                ref={titleRef}
                value={note.title}
                onChange={(event) => onChange({ title: event.target.value })}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    bodyRef.current?.focus();
                  }
                }}
                placeholder="Title"
                aria-label="Title"
                autoCapitalize="sentences"
                autoComplete="off"
                spellCheck
                className="sheet-input writing-field w-full"
              />
              <textarea
                ref={bodyRef}
                value={note.body}
                onChange={(event) => onChange({ body: event.target.value })}
                placeholder="Write in markdown…"
                aria-label="Note"
                autoCapitalize="sentences"
                spellCheck
                className="sheet-body writing-field mt-5 min-h-80 w-full flex-1"
              />
            </>
          )}
        </div>
      </div>

      <footer className="border-t border-line px-5 py-3 md:px-8">
        <p className="mx-auto flex w-full max-w-xl items-center justify-between gap-3 text-xs text-muted tabular-nums">
          <time dateTime={new Date(note.updatedAt).toISOString()} title={formatAbsolute(note.updatedAt)}>
            {editedPhrase(note.updatedAt, now)}
          </time>
          <span className="truncate">
            {wordLabel}
            {read ? ` · ${read}` : ""}
          </span>
        </p>
      </footer>
    </div>
  );
}

function modeClass(active: boolean) {
  return cn(
    "press h-full rounded-sm px-3 text-sm font-medium whitespace-nowrap",
    active ? "bg-paper-raised text-ink" : "text-muted hover:text-ink",
  );
}

function editedPhrase(ts: number, now: number): string {
  const label = formatEdited(ts, now);
  if (label === "Just now") return "Edited just now";
  if (label === "Yesterday") return "Edited yesterday";
  return `Edited ${label}`;
}
