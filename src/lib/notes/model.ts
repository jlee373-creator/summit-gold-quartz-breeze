export type Note = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
};

export type PersistedNotes = {
  notes: Note[];
  selectedId: string | null;
  preview: boolean;
};

export const STORAGE_KEY = "folio.notes.v1";

export function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt);
}

export function displayTitle(title: string): string {
  const trimmed = title.trim();
  return trimmed.length > 0 ? trimmed : "Untitled";
}

export function countWords(title: string, body: string): number {
  const text = `${title}\n${body}`.trim();
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

export function readingLabel(words: number): string | null {
  if (words < 40) return null;
  const minutes = Math.max(1, Math.round(words / 200));
  return minutes === 1 ? "1 min read" : `${minutes} min read`;
}

export function formatEdited(ts: number, now: number): string {
  const delta = Math.max(0, now - ts);
  const minutes = Math.floor(delta / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(ts);
}

export function formatAbsolute(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(ts);
}

export function noteMatches(note: Pick<Note, "title" | "body">, query: string): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = `${note.title}\n${note.body}`.toLowerCase();
  return words.every((word) => haystack.includes(word));
}

export function excerpt(body: string): string {
  const line = body
    .split("\n")
    .map((entry) => entry.trim())
    .find((entry) => entry.length > 0 && !entry.startsWith("```") && entry !== "---");
  if (!line) return "";
  return line
    .replace(/^#{1,6}\s+/, "")
    .replace(/^>\s?/, "")
    .replace(/^[-*+]\s+(\[[ xX]\]\s*)?/, "")
    .replace(/^\d+[.)]\s+/, "")
    .replace(/[*_`~[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isNote(value: unknown): value is Note {
  if (!value || typeof value !== "object") return false;
  const note = value as Partial<Note>;
  return (
    typeof note.id === "string" &&
    note.id.length > 0 &&
    typeof note.title === "string" &&
    typeof note.body === "string" &&
    typeof note.createdAt === "number" &&
    typeof note.updatedAt === "number"
  );
}

export function readPersisted(): PersistedNotes | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    const record = data as { notes?: unknown; selectedId?: unknown; preview?: unknown };
    if (!Array.isArray(record.notes) || !record.notes.every(isNote)) return null;
    const notes = record.notes;
    let selectedId = typeof record.selectedId === "string" ? record.selectedId : null;
    if (selectedId && !notes.some((note) => note.id === selectedId)) selectedId = null;
    if (!selectedId && notes.length > 0) selectedId = sortNotes(notes)[0]?.id ?? null;
    return { notes, selectedId, preview: record.preview === true };
  } catch {
    return null;
  }
}

export function writePersisted(data: PersistedNotes): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function seedNotes(now: number): Note[] {
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  return [
    {
      id: crypto.randomUUID(),
      title: "Welcome to Folio",
      body: [
        "A quiet desk for notes. Everything stays in this browser — nothing is uploaded.",
        "",
        "## Writing",
        "",
        "The large line is the title. The rest is markdown.",
        "",
        "- **Bold**, *italic*, and `code`",
        "- Lists, quotes, and tasks you can check off in preview",
        "",
        "> Leave the good sentence alone.",
        "",
        "## Keys",
        "",
        "- **Ctrl or ⌘ N** — new note",
        "- **Ctrl or ⌘ K** — search",
        "- **Ctrl or ⌘ Shift P** — preview",
        "- **J / K** — next and previous note",
        "- **Alt and the arrow keys** — switch notes while writing",
        "- **?** — shortcut list, when you are not typing",
        "",
        "Search is instant. Deleting asks first.",
      ].join("\n"),
      createdAt: now - hour,
      updatedAt: now - 2 * minute,
    },
    {
      id: crypto.randomUUID(),
      title: "Field notes",
      body: [
        "The window is open just enough that the page moves.",
        "",
        "I keep returning to the same three lines and crossing them out. That is the work, not the failure.",
        "",
        "---",
        "",
        "1. Walk before the light goes",
        "2. Finish the letter",
        "3. Leave the desk clear",
      ].join("\n"),
      createdAt: now - 2 * day,
      updatedAt: now - 26 * hour,
    },
    {
      id: crypto.randomUUID(),
      title: "Errands",
      body: [
        "- [x] Sketch the layout",
        "- [ ] Reply to Mara",
        "- [ ] Pick up the dry cleaning",
        "- [ ] Read the last chapter of *The Living Mountain*",
      ].join("\n"),
      createdAt: now - 4 * day,
      updatedAt: now - 3 * day,
    },
  ];
}
