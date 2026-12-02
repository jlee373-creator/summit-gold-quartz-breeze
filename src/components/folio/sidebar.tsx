import type { RefObject } from "react";
import { Keyboard, Plus, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  displayTitle,
  excerpt,
  formatAbsolute,
  formatEdited,
  type Note,
} from "@/lib/notes/model";
import { Highlight } from "@/components/folio/markdown-view";

export function Sidebar({
  notes,
  filtered,
  selectedId,
  query,
  now,
  saveError,
  ready,
  onQuery,
  onSelect,
  onCreate,
  onHelp,
  searchRef,
}: {
  notes: Note[];
  filtered: Note[];
  selectedId: string | null;
  query: string;
  now: number;
  saveError: boolean;
  ready: boolean;
  onQuery: (query: string) => void;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onHelp: () => void;
  searchRef: RefObject<HTMLInputElement | null>;
}) {
  const countLabel = !ready
    ? "Loading"
    : query.trim()
      ? `${filtered.length} found`
      : notes.length === 1
        ? "1 note"
        : `${notes.length} notes`;

  return (
    <aside aria-label="Notes" className="flex h-full min-h-0 w-full min-w-0 flex-1 flex-col bg-sidebar md:border-r md:border-line">
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-serif text-2xl font-medium tracking-tight text-ink">Folio</p>
          <button
            type="button"
            className="press grid size-11 place-items-center rounded-sm text-ink hover:bg-paper-raised"
            aria-label="Keyboard shortcuts"
            onClick={onHelp}
          >
            <Keyboard className="size-5" aria-hidden="true" />
          </button>
        </div>
        <label className="mt-3 flex h-11 items-center gap-2 rounded-md bg-paper-raised px-3 ring-1 ring-line focus-within:ring-2 focus-within:ring-ink">
          <Search className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search notes"
            aria-label="Search notes"
            aria-keyshortcuts="Control+K Meta+K"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="writing-field h-full min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-faint"
          />
          {query ? (
            <button
              type="button"
              className="press grid size-8 place-items-center rounded-sm text-muted hover:text-ink"
              aria-label="Clear search"
              onClick={() => {
                onQuery("");
                searchRef.current?.focus();
              }}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </label>
        <button
          type="button"
          onClick={onCreate}
          className="press mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink text-sm font-medium text-paper"
          aria-keyshortcuts="Control+N Meta+N"
        >
          <Plus className="size-4" aria-hidden="true" />
          New note
        </button>
        <p className="mt-3 text-xs font-medium tracking-wide text-muted tabular-nums" aria-live="polite">
          {countLabel}
        </p>
      </div>

      <div className="scroll-pane min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {!ready ? (
          <p className="px-3 py-6 text-sm text-muted">Loading your notes…</p>
        ) : filtered.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm leading-normal text-muted">
            {notes.length === 0
              ? "No notes yet. Start with a blank page."
              : `No notes match “${query.trim()}”.`}
          </p>
        ) : (
          <ul aria-label="Note list" className="flex flex-col gap-1">
            {filtered.map((note) => {
              const active = note.id === selectedId;
              const blurb = excerpt(note.body);
              return (
                <li key={note.id}>
                  <button
                    type="button"
                    id={`note-${note.id}`}
                    aria-current={active ? "true" : undefined}
                    onClick={() => onSelect(note.id)}
                    className={cn(
                      "press w-full rounded-md px-3 py-3 text-left",
                      active ? "note-active" : "hover:bg-paper/80",
                    )}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="truncate font-medium text-ink">
                        <Highlight text={displayTitle(note.title)} query={query} />
                      </span>
                      <time
                        dateTime={new Date(note.updatedAt).toISOString()}
                        title={formatAbsolute(note.updatedAt)}
                        className="shrink-0 text-xs text-muted tabular-nums"
                      >
                        {formatEdited(note.updatedAt, now)}
                      </time>
                    </span>
                    <span className="mt-1 block truncate text-sm text-muted">
                      {blurb ? <Highlight text={blurb} query={query} /> : "Empty note"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <footer className="hidden border-t border-line px-4 py-3 md:block">
        <p className="text-xs leading-normal text-muted">
          {saveError ? "Could not save — storage may be full." : "Saved on this device"}
        </p>
        <p className="mt-1 text-xs leading-normal text-faint">N new · / search · ? keys</p>
      </footer>
    </aside>
  );
}
