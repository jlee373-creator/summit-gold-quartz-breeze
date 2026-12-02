import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { Dialog } from "@/components/folio/dialog";
import { Editor } from "@/components/folio/editor";
import { Sidebar } from "@/components/folio/sidebar";
import { cn } from "@/lib/cn";
import { toggleTask } from "@/lib/notes/markdown";
import {
  displayTitle,
  noteMatches,
  readPersisted,
  seedNotes,
  sortNotes,
  STORAGE_KEY,
  writePersisted,
  type Note,
} from "@/lib/notes/model";

const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: "Ctrl N or ⌘ N", label: "New note" },
  { keys: "N", label: "New note, when not typing" },
  { keys: "Ctrl K or ⌘ K", label: "Search" },
  { keys: "/", label: "Search, when not typing" },
  { keys: "Ctrl Shift P or ⌘ Shift P", label: "Preview" },
  { keys: "J / K", label: "Next and previous note" },
  { keys: "Alt and arrow keys", label: "Switch notes while writing" },
  { keys: "?", label: "Shortcut list" },
  { keys: "Esc", label: "Close, clear search, or leave preview" },
];

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.tagName === "TEXTAREA") return true;
  if (target instanceof HTMLInputElement) {
    return target.type !== "checkbox" && target.type !== "button" && target.type !== "radio";
  }
  return false;
}

export function NotesApp() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [pane, setPane] = useState<"list" | "editor">("list");
  const [help, setHelp] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [focusTitle, setFocusTitle] = useState(false);

  const searchRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const timestamp = Date.now();
    const persisted = readPersisted();
    if (persisted) {
      setNotes(persisted.notes);
      setSelectedId(persisted.selectedId);
      setPreview(persisted.preview);
    } else {
      const seeded = seedNotes(timestamp);
      setNotes(seeded);
      setSelectedId(seeded[0]?.id ?? null);
    }
    setNow(timestamp);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      writePersisted({ notes, selectedId, preview });
      setSaveError((value) => (value ? false : value));
    } catch {
      setSaveError(true);
    }
  }, [ready, notes, selectedId, preview]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || event.storageArea !== localStorage) return;
      const data = readPersisted();
      if (!data) return;
      setNotes(data.notes);
      setSelectedId(data.selectedId);
      setPreview(data.preview);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useLayoutEffect(() => {
    if (!focusTitle) return;
    titleRef.current?.focus();
    setFocusTitle(false);
  }, [focusTitle, selectedId]);

  useEffect(() => {
    if (!selectedId) return;
    document.getElementById(`note-${selectedId}`)?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  const sorted = useMemo(() => sortNotes(notes), [notes]);
  const filtered = useMemo(
    () => sorted.filter((note) => noteMatches(note, query)),
    [sorted, query],
  );
  const selected = sorted.find((note) => note.id === selectedId) ?? null;
  const pendingDelete = notes.find((note) => note.id === confirmId) ?? null;

  const visibleNotes = useCallback(() => {
    return sortNotes(notes).filter((note) => noteMatches(note, query));
  }, [notes, query]);

  const move = useCallback(
    (delta: number) => {
      const list = visibleNotes();
      if (list.length === 0) return;
      const index = list.findIndex((note) => note.id === selectedId);
      const nextIndex =
        index === -1 ? (delta > 0 ? 0 : list.length - 1) : (index + delta + list.length) % list.length;
      const next = list[nextIndex];
      if (!next) return;
      setSelectedId(next.id);
      const active = document.activeElement;
      const inList = active instanceof HTMLElement && active.id.startsWith("note-");
      if (inList) {
        window.requestAnimationFrame(() => {
          document.getElementById(`note-${next.id}`)?.focus({ preventScroll: true });
        });
      }
    },
    [selectedId, visibleNotes],
  );

  const createNote = useCallback(() => {
    const timestamp = Date.now();
    const note: Note = {
      id: crypto.randomUUID(),
      title: "",
      body: "",
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    setNotes((prev) => [note, ...prev]);
    setSelectedId(note.id);
    setQuery("");
    setPreview(false);
    setPane("editor");
    setNow(timestamp);
    setFocusTitle(true);
    setHelp(false);
    setConfirmId(null);
  }, []);

  const openFiltered = useCallback(() => {
    const list = visibleNotes();
    const id = list.some((note) => note.id === selectedId) ? selectedId : (list[0]?.id ?? null);
    if (!id) return;
    setSelectedId(id);
    setPane("editor");
    searchRef.current?.blur();
  }, [selectedId, visibleNotes]);

  const updateNote = useCallback((id: string, patch: Partial<Pick<Note, "title" | "body">>) => {
    const timestamp = Date.now();
    setNow(timestamp);
    setNotes((prev) =>
      prev.map((note) => (note.id === id ? { ...note, ...patch, updatedAt: timestamp } : note)),
    );
  }, []);

  const toggleNoteTask = useCallback((id: string, taskIndex: number) => {
    const timestamp = Date.now();
    setNow(timestamp);
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id ? { ...note, body: toggleTask(note.body, taskIndex), updatedAt: timestamp } : note,
      ),
    );
  }, []);

  const removeNote = useCallback(
    (id: string) => {
      const index = sorted.findIndex((note) => note.id === id);
      const next = sorted[index + 1] ?? sorted[index - 1] ?? null;
      setNotes((prev) => prev.filter((note) => note.id !== id));
      setSelectedId(next?.id ?? null);
      if (!next) setPane("list");
      setConfirmId(null);
    },
    [sorted],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing) return;
      if (help || confirmId) return;

      const meta = event.metaKey || event.ctrlKey;
      const typing = isTypingTarget(event.target);
      const key = event.key;

      if (key === "Escape") {
        event.preventDefault();
        if (event.target === searchRef.current) {
          if (query) setQuery("");
          else searchRef.current?.blur();
          return;
        }
        if (typing && event.target instanceof HTMLElement) {
          event.target.blur();
          return;
        }
        if (preview) {
          setPreview(false);
          return;
        }
        setPane("list");
        return;
      }

      if (meta && key.toLowerCase() === "k") {
        event.preventDefault();
        setPane("list");
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }

      if (meta && event.shiftKey && key.toLowerCase() === "p") {
        event.preventDefault();
        if (!event.repeat) setPreview((value) => !value);
        return;
      }

      if (meta && key.toLowerCase() === "n") {
        event.preventDefault();
        if (!event.repeat) createNote();
        return;
      }

      if (
        event.altKey &&
        (key === "ArrowDown" || key === "ArrowUp" || key === "ArrowLeft" || key === "ArrowRight")
      ) {
        event.preventDefault();
        move(key === "ArrowDown" || key === "ArrowRight" ? 1 : -1);
        return;
      }

      if (event.target === searchRef.current && (key === "ArrowDown" || key === "ArrowUp")) {
        event.preventDefault();
        move(key === "ArrowDown" ? 1 : -1);
        return;
      }

      if (key === "Enter" && event.target === searchRef.current) {
        event.preventDefault();
        openFiltered();
        return;
      }

      if (typing || meta || event.altKey) return;

      if (key === "/") {
        event.preventDefault();
        setPane("list");
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }

      if (key === "?") {
        event.preventDefault();
        if (!event.repeat) setHelp(true);
        return;
      }

      if (key.toLowerCase() === "n") {
        event.preventDefault();
        if (!event.repeat) createNote();
        return;
      }

      if (key === "j" || key === "ArrowDown") {
        event.preventDefault();
        move(1);
        return;
      }

      if (key === "k" || key === "ArrowUp") {
        event.preventDefault();
        move(-1);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [help, confirmId, query, preview, createNote, move, openFiltered]);

  useEffect(() => {
    if (!selected) return;
    document.title = `${displayTitle(selected.title)} · Folio`;
    return () => {
      document.title = "Folio";
    };
  }, [selected]);

  return (
    <div className="app-shell relative flex h-dvh overflow-hidden bg-paper text-ink">
      <a href="#note-editor" className="skip-link">
        Skip to note
      </a>
      <div
        className={cn(
          "flex h-full min-h-0 w-full md:w-80 md:shrink-0",
          pane === "editor" ? "hidden md:flex" : "flex",
        )}
      >
        <Sidebar
          notes={notes}
          filtered={filtered}
          selectedId={selectedId}
          query={query}
          now={now}
          saveError={saveError}
          ready={ready}
          onQuery={setQuery}
          onSelect={(id) => {
            setSelectedId(id);
            setPane("editor");
          }}
          onCreate={createNote}
          onHelp={() => setHelp(true)}
          searchRef={searchRef}
        />
      </div>
      <main
        id="note-editor"
        tabIndex={-1}
        className={cn(
          "h-full min-h-0 min-w-0 flex-1 flex-col bg-paper outline-none",
          pane === "list" ? "hidden md:flex" : "flex",
        )}
      >
        {!ready ? (
          <div className="flex min-h-0 flex-1 items-center justify-center px-6">
            <p className="text-sm text-muted">Opening your notes…</p>
          </div>
        ) : selected ? (
          <Editor
            note={selected}
            preview={preview}
            now={now}
            titleRef={titleRef}
            bodyRef={bodyRef}
            onChange={(patch) => updateNote(selected.id, patch)}
            onPreview={setPreview}
            onDelete={() => setConfirmId(selected.id)}
            onBack={() => setPane("list")}
            onToggleTask={(taskIndex) => toggleNoteTask(selected.id, taskIndex)}
          />
        ) : (
          <EmptyDesk onCreate={createNote} />
        )}
      </main>

      <Dialog
        open={help}
        title="Keyboard"
        description="Search and preview also work while you are writing. Single-letter keys do not."
        onClose={() => setHelp(false)}
        initialFocus="last"
      >
        <ul className="flex flex-col gap-3">
          {SHORTCUTS.map((item) => (
            <li key={item.label} className="flex items-baseline justify-between gap-4 text-sm">
              <span className="text-ink">{item.label}</span>
              <span className="shrink-0 text-right text-xs text-muted">{item.keys}</span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="press mt-5 h-11 w-full rounded-md bg-ink text-sm font-medium text-paper"
          onClick={() => setHelp(false)}
        >
          Close
        </button>
      </Dialog>

      <Dialog
        open={pendingDelete !== null}
        title="Delete this note?"
        description={
          pendingDelete
            ? `“${displayTitle(pendingDelete.title)}” will be removed from this device.`
            : undefined
        }
        onClose={() => setConfirmId(null)}
      >
        <div className="flex gap-2">
          <button
            type="button"
            className="press h-11 flex-1 rounded-md text-sm font-medium text-ink ring-1 ring-line hover:bg-sidebar"
            onClick={() => setConfirmId(null)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="press h-11 flex-1 rounded-md bg-ink text-sm font-medium text-paper"
            onClick={() => {
              if (pendingDelete) removeNote(pendingDelete.id);
            }}
          >
            Delete
          </button>
        </div>
      </Dialog>
    </div>
  );
}

function EmptyDesk({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex h-full min-h-0 flex-1 flex-col items-center justify-center px-6 text-center">
      <p className="font-serif text-3xl font-medium tracking-tight text-balance text-ink">A blank page</p>
      <p className="mt-3 max-w-xs text-sm leading-normal text-pretty text-muted">
        Notes stay in this browser. Start one and it will be here when you come back.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="press mt-6 flex h-11 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-paper"
      >
        <Plus className="size-4" aria-hidden="true" />
        New note
      </button>
    </div>
  );
}
