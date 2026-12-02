import { i as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Plus, i as Search, o as Keyboard, r as Trash2, s as ArrowLeft, t as X } from "../_libs/lucide-react.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-C0VrHGuv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var FOCUSABLE = "button:not(:disabled), [href], input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex=\"-1\"])";
function Dialog({ open, title, description, children, onClose, initialFocus = "first" }) {
	const titleId = (0, import_react.useId)();
	const descriptionId = (0, import_react.useId)();
	const panelRef = (0, import_react.useRef)(null);
	const previouslyFocused = (0, import_react.useRef)(null);
	const onCloseRef = (0, import_react.useRef)(onClose);
	onCloseRef.current = onClose;
	(0, import_react.useEffect)(() => {
		if (!open) return;
		previouslyFocused.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		const panel = panelRef.current;
		if (!panel) return;
		const items = () => [...panel.querySelectorAll(FOCUSABLE)];
		const list = items();
		(initialFocus === "last" ? list[list.length - 1] : list[0])?.focus();
		const onKey = (event) => {
			if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				onCloseRef.current();
				return;
			}
			if (event.key !== "Tab") return;
			const focusable = items();
			if (focusable.length === 0) return;
			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (!first || !last) return;
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		};
		panel.addEventListener("keydown", onKey);
		return () => {
			panel.removeEventListener("keydown", onKey);
			previouslyFocused.current?.focus();
		};
	}, [open, initialFocus]);
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overlay-backdrop fixed inset-0 z-40 flex items-end justify-center p-4 sm:items-center",
		"data-open": "true",
		onMouseDown: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: panelRef,
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": titleId,
			"aria-describedby": description ? descriptionId : void 0,
			"data-open": "true",
			className: "overlay-panel w-full max-w-md rounded-xl bg-paper-raised p-3",
			onMouseDown: (event) => event.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: titleId,
					className: "text-lg font-semibold tracking-tight text-ink",
					children: title
				}),
				description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					id: descriptionId,
					className: "mt-2 text-sm leading-normal text-muted",
					children: description
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn(description ? "mt-5" : "mt-4"),
					children
				})
			]
		})
	});
}
var TASK_LINE = /^(\s{0,3}[-*+]\s+)\[([ xX])\]\s*(.*)$/;
var UL_LINE = /^\s{0,3}[-*+]\s+(.*)$/;
var OL_LINE = /^\s{0,3}\d+[.)]\s+(.*)$/;
var HR_LINE = /^(-{3,}|\*{3,}|_{3,})\s*$/;
function safeUrl(raw) {
	const href = raw.trim();
	if (/^https?:\/\//i.test(href)) return href;
	if (/^mailto:[^\s]+$/i.test(href)) return href;
	return null;
}
function boundaryBefore(src, index) {
	if (index === 0) return true;
	return !/[\p{L}\p{N}]/u.test(src[index - 1] ?? "");
}
function findCloser(src, from, marker) {
	for (let index = from; index < src.length; index += 1) {
		if (src[index] !== marker) continue;
		if (src[index + 1] === marker) continue;
		if (index === from) continue;
		if (marker === "_" && index + 1 < src.length && /[\p{L}\p{N}]/u.test(src[index + 1] ?? "")) continue;
		return index;
	}
	return -1;
}
function parseInline(src) {
	const out = [];
	let text = "";
	let index = 0;
	const flush = () => {
		if (!text) return;
		out.push({
			type: "text",
			text
		});
		text = "";
	};
	while (index < src.length) {
		if (src[index] === "`") {
			const end = src.indexOf("`", index + 1);
			if (end !== -1) {
				flush();
				out.push({
					type: "code",
					text: src.slice(index + 1, end)
				});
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
						out.push({
							type: "image",
							alt: src.slice(index + 2, close),
							src: href
						});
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
							children: parseInline(src.slice(index + 1, close))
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
				out.push({
					type: "strong",
					children: parseInline(src.slice(index + 2, end))
				});
				index = end + 2;
				continue;
			}
		}
		if (src.startsWith("~~", index)) {
			const end = src.indexOf("~~", index + 2);
			if (end !== -1) {
				flush();
				out.push({
					type: "del",
					children: parseInline(src.slice(index + 2, end))
				});
				index = end + 2;
				continue;
			}
		}
		if ((src[index] === "*" || src[index] === "_") && src[index + 1] !== src[index]) {
			const marker = src[index] ?? "*";
			if (marker === "*" || boundaryBefore(src, index)) {
				const end = findCloser(src, index + 1, marker);
				if (end !== -1) {
					flush();
					out.push({
						type: "em",
						children: parseInline(src.slice(index + 1, end))
					});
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
function joinParagraph(lines) {
	return lines.map((line, index) => {
		if (index === lines.length - 1) return line.trimEnd();
		if (line.endsWith("  ")) return `${line.trimEnd()}\n`;
		return `${line.trimEnd()} `;
	}).join("").trim();
}
function parseMarkdown(src) {
	const lines = src.replace(/\r\n/g, "\n").split("\n");
	const blocks = [];
	let index = 0;
	let taskCounter = 0;
	while (index < lines.length) {
		const line = lines[index] ?? "";
		if (line.trim() === "") {
			index += 1;
			continue;
		}
		if (line.startsWith("```")) {
			const fence = [];
			index += 1;
			while (index < lines.length && !(lines[index] ?? "").startsWith("```")) {
				fence.push(lines[index] ?? "");
				index += 1;
			}
			if (index < lines.length) index += 1;
			blocks.push({
				type: "code",
				text: fence.join("\n")
			});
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
				level: level === 2 ? 2 : level >= 3 ? 3 : 1,
				inlines: parseInline((heading[2] ?? "").trim())
			});
			index += 1;
			continue;
		}
		if (line.startsWith(">")) {
			const quoted = [];
			while (index < lines.length && (lines[index] ?? "").startsWith(">")) {
				quoted.push((lines[index] ?? "").replace(/^>\s?/, ""));
				index += 1;
			}
			blocks.push({
				type: "quote",
				inlines: parseInline(quoted.join("\n"))
			});
			continue;
		}
		if (/^\s{0,3}[-*+]\s+/.test(line)) {
			const items = [];
			while (index < lines.length && /^\s{0,3}[-*+]\s+/.test(lines[index] ?? "")) {
				const current = lines[index] ?? "";
				const task = TASK_LINE.exec(current);
				if (task) {
					items.push({
						task: (task[2] ?? "").toLowerCase() === "x",
						taskIndex: taskCounter,
						inlines: parseInline(task[3] ?? "")
					});
					taskCounter += 1;
				} else {
					const plain = UL_LINE.exec(current);
					items.push({
						task: null,
						taskIndex: null,
						inlines: parseInline(plain?.[1] ?? "")
					});
				}
				index += 1;
			}
			blocks.push({
				type: "ul",
				items
			});
			continue;
		}
		if (/^\s{0,3}\d+[.)]\s+/.test(line)) {
			const items = [];
			while (index < lines.length && /^\s{0,3}\d+[.)]\s+/.test(lines[index] ?? "")) {
				const match = OL_LINE.exec(lines[index] ?? "");
				items.push(parseInline(match?.[1] ?? ""));
				index += 1;
			}
			blocks.push({
				type: "ol",
				items
			});
			continue;
		}
		const paragraph = [];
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
		if (paragraph.length > 0) blocks.push({
			type: "p",
			inlines: parseInline(joinParagraph(paragraph))
		});
	}
	return blocks;
}
function toggleTask(body, taskIndex) {
	let seen = 0;
	return body.split("\n").map((line) => {
		const match = TASK_LINE.exec(line);
		if (!match) return line;
		const current = seen;
		seen += 1;
		if (current !== taskIndex) return line;
		const mark = (match[2] ?? "").toLowerCase() === "x" ? " " : "x";
		const text = match[3] ?? "";
		return `${match[1]}[${mark}] ${text}`;
	}).join("\n");
}
function TextRun({ text }) {
	return text.split("\n").map((part, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [index > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}) : null, part] }, index));
}
function InlineView({ node }) {
	switch (node.type) {
		case "text": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextRun, { text: node.text });
		case "code": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: node.text });
		case "strong": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: node.children }) });
		case "em": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("em", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: node.children }) });
		case "del": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("del", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: node.children }) });
		case "link": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: node.href,
			target: "_blank",
			rel: "noreferrer noopener",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: node.children })
		});
		case "image": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: node.src,
			alt: node.alt,
			crossOrigin: "anonymous",
			className: "my-4 max-w-full rounded-md"
		});
		default: return null;
	}
}
function Inlines({ nodes }) {
	return nodes.map((node, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InlineView, { node }, index));
}
function MarkdownView({ source, onToggleTask }) {
	const blocks = parseMarkdown(source);
	if (blocks.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-muted",
		children: "Nothing to preview yet."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "prose-folio",
		children: blocks.map((block, index) => {
			if (block.type === "h") {
				const content = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: block.inlines });
				if (block.level === 1) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: content }, index);
				if (block.level === 2) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: content }, index);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: content }, index);
			}
			if (block.type === "p") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: block.inlines }) }, index);
			if (block.type === "quote") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("blockquote", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: block.inlines }) }, index);
			if (block.type === "hr") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", {}, index);
			if (block.type === "code") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: block.text }) }, index);
			if (block.type === "ol") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: block.items.map((item, itemIndex) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: item }) }, itemIndex)) }, index);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: block.items.map((item, itemIndex) => {
				if (item.task === null || item.taskIndex === null) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: item.inlines }) }, itemIndex);
				const taskIndex = item.taskIndex;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "task",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: item.task,
						onChange: () => onToggleTask(taskIndex)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inlines, { nodes: item.inlines }) })] })
				}, itemIndex);
			}) }, index);
		})
	});
}
function Highlight({ text, query }) {
	const words = query.trim().split(/\s+/).filter((word) => word.length > 0).slice(0, 8);
	if (words.length === 0) return text;
	const pattern = new RegExp(`(${words.map(escapeRegExp).join("|")})`, "ig");
	const parts = text.split(pattern);
	const lowered = new Set(words.map((word) => word.toLowerCase()));
	return parts.map((part, index) => lowered.has(part.toLowerCase()) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", { children: part }, index) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: part }, index));
}
function escapeRegExp(value) {
	return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
var STORAGE_KEY = "folio.notes.v1";
function sortNotes(notes) {
	return [...notes].sort((a, b) => b.updatedAt - a.updatedAt || b.createdAt - a.createdAt);
}
function displayTitle(title) {
	const trimmed = title.trim();
	return trimmed.length > 0 ? trimmed : "Untitled";
}
function countWords(title, body) {
	const text = `${title}\n${body}`.trim();
	if (!text) return 0;
	return text.split(/\s+/).filter(Boolean).length;
}
function readingLabel(words) {
	if (words < 40) return null;
	const minutes = Math.max(1, Math.round(words / 200));
	return minutes === 1 ? "1 min read" : `${minutes} min read`;
}
function formatEdited(ts, now) {
	const delta = Math.max(0, now - ts);
	const minutes = Math.floor(delta / 6e4);
	if (minutes < 1) return "Just now";
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	const days = Math.floor(hours / 24);
	if (days === 1) return "Yesterday";
	if (days < 7) return `${days}d ago`;
	return new Intl.DateTimeFormat(void 0, {
		month: "short",
		day: "numeric"
	}).format(ts);
}
function formatAbsolute(ts) {
	return new Intl.DateTimeFormat(void 0, {
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit"
	}).format(ts);
}
function noteMatches(note, query) {
	const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
	if (words.length === 0) return true;
	const haystack = `${note.title}\n${note.body}`.toLowerCase();
	return words.every((word) => haystack.includes(word));
}
function excerpt(body) {
	const line = body.split("\n").map((entry) => entry.trim()).find((entry) => entry.length > 0 && !entry.startsWith("```") && entry !== "---");
	if (!line) return "";
	return line.replace(/^#{1,6}\s+/, "").replace(/^>\s?/, "").replace(/^[-*+]\s+(\[[ xX]\]\s*)?/, "").replace(/^\d+[.)]\s+/, "").replace(/[*_`~[\]]/g, "").replace(/\s+/g, " ").trim();
}
function isNote(value) {
	if (!value || typeof value !== "object") return false;
	const note = value;
	return typeof note.id === "string" && note.id.length > 0 && typeof note.title === "string" && typeof note.body === "string" && typeof note.createdAt === "number" && typeof note.updatedAt === "number";
}
function readPersisted() {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const data = JSON.parse(raw);
		if (!data || typeof data !== "object") return null;
		const record = data;
		if (!Array.isArray(record.notes) || !record.notes.every(isNote)) return null;
		const notes = record.notes;
		let selectedId = typeof record.selectedId === "string" ? record.selectedId : null;
		if (selectedId && !notes.some((note) => note.id === selectedId)) selectedId = null;
		if (!selectedId && notes.length > 0) selectedId = sortNotes(notes)[0]?.id ?? null;
		return {
			notes,
			selectedId,
			preview: record.preview === true
		};
	} catch {
		return null;
	}
}
function writePersisted(data) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
function seedNotes(now) {
	const minute = 6e4;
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
				"Search is instant. Deleting asks first."
			].join("\n"),
			createdAt: now - hour,
			updatedAt: now - 2 * minute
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
				"3. Leave the desk clear"
			].join("\n"),
			createdAt: now - 2 * day,
			updatedAt: now - 26 * hour
		},
		{
			id: crypto.randomUUID(),
			title: "Errands",
			body: [
				"- [x] Sketch the layout",
				"- [ ] Reply to Mara",
				"- [ ] Pick up the dry cleaning",
				"- [ ] Read the last chapter of *The Living Mountain*"
			].join("\n"),
			createdAt: now - 4 * day,
			updatedAt: now - 3 * day
		}
	];
}
function Editor({ note, preview, now, titleRef, bodyRef, onChange, onPreview, onDelete, onBack, onToggleTask }) {
	const words = countWords(note.title, note.body);
	const read = readingLabel(words);
	const wordLabel = words === 1 ? "1 word" : `${words} words`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full min-h-0 w-full flex-1 flex-col",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center gap-2 border-b border-line px-3 py-2 md:px-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "press grid size-11 shrink-0 place-items-center rounded-md text-ink hover:bg-sidebar md:hidden",
						"aria-label": "Back to notes",
						onClick: onBack,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "size-5",
							strokeWidth: 1.75,
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "group",
						"aria-label": "Editor mode",
						className: "flex h-11 shrink-0 rounded-md bg-sidebar p-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": !preview,
							onClick: () => onPreview(false),
							className: modeClass(!preview),
							children: "Write"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": preview,
							onClick: () => onPreview(true),
							className: modeClass(preview),
							children: "Preview"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "press grid size-11 shrink-0 place-items-center rounded-md text-ink hover:bg-sidebar",
						"aria-label": "Delete note",
						title: "Delete note",
						onClick: onDelete,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
							className: "size-4",
							strokeWidth: 1.75,
							"aria-hidden": "true"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "scroll-pane min-h-0 flex-1 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto flex min-h-full w-full max-w-xl flex-col px-5 py-8 md:px-8 md:py-12",
					children: preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-3xl font-medium tracking-tight text-balance text-ink md:text-4xl",
						children: displayTitle(note.title)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 flex-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownView, {
							source: note.body,
							onToggleTask
						})
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: titleRef,
						value: note.title,
						onChange: (event) => onChange({ title: event.target.value }),
						onKeyDown: (event) => {
							if (event.key === "Enter") {
								event.preventDefault();
								bodyRef.current?.focus();
							}
						},
						placeholder: "Title",
						"aria-label": "Title",
						autoCapitalize: "sentences",
						autoComplete: "off",
						spellCheck: true,
						className: "sheet-input writing-field w-full"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						ref: bodyRef,
						value: note.body,
						onChange: (event) => onChange({ body: event.target.value }),
						placeholder: "Write in markdown…",
						"aria-label": "Note",
						autoCapitalize: "sentences",
						spellCheck: true,
						className: "sheet-body writing-field mt-5 min-h-80 w-full flex-1"
					})] })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-line px-5 py-3 md:px-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mx-auto flex w-full max-w-xl items-center justify-between gap-3 text-xs text-muted tabular-nums",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
						dateTime: new Date(note.updatedAt).toISOString(),
						title: formatAbsolute(note.updatedAt),
						children: editedPhrase(note.updatedAt, now)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "truncate",
						children: [wordLabel, read ? ` · ${read}` : ""]
					})]
				})
			})
		]
	});
}
function modeClass(active) {
	return cn("press h-full rounded-sm px-3 text-sm font-medium whitespace-nowrap", active ? "bg-paper-raised text-ink" : "text-muted hover:text-ink");
}
function editedPhrase(ts, now) {
	const label = formatEdited(ts, now);
	if (label === "Just now") return "Edited just now";
	if (label === "Yesterday") return "Edited yesterday";
	return `Edited ${label}`;
}
function Sidebar({ notes, filtered, selectedId, query, now, saveError, ready, onQuery, onSelect, onCreate, onHelp, searchRef }) {
	const countLabel = !ready ? "Loading" : query.trim() ? `${filtered.length} found` : notes.length === 1 ? "1 note" : `${notes.length} notes`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		"aria-label": "Notes",
		className: "flex h-full min-h-0 w-full min-w-0 flex-1 flex-col bg-sidebar md:border-r md:border-line",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 pt-5 pb-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-serif text-2xl font-medium tracking-tight text-ink",
							children: "Folio"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "press grid size-11 place-items-center rounded-sm text-ink hover:bg-paper-raised",
							"aria-label": "Keyboard shortcuts",
							onClick: onHelp,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Keyboard, {
								className: "size-5",
								"aria-hidden": "true"
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-3 flex h-11 items-center gap-2 rounded-md bg-paper-raised px-3 ring-1 ring-line focus-within:ring-2 focus-within:ring-ink",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "size-4 shrink-0 text-muted",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: searchRef,
								value: query,
								onChange: (event) => onQuery(event.target.value),
								placeholder: "Search notes",
								"aria-label": "Search notes",
								"aria-keyshortcuts": "Control+K Meta+K",
								autoCapitalize: "off",
								autoCorrect: "off",
								spellCheck: false,
								className: "writing-field h-full min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-faint"
							}),
							query ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "press grid size-8 place-items-center rounded-sm text-muted hover:text-ink",
								"aria-label": "Clear search",
								onClick: () => {
									onQuery("");
									searchRef.current?.focus();
								},
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "size-4",
									"aria-hidden": "true"
								})
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onCreate,
						className: "press mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-md bg-ink text-sm font-medium text-paper",
						"aria-keyshortcuts": "Control+N Meta+N",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
							className: "size-4",
							"aria-hidden": "true"
						}), "New note"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-xs font-medium tracking-wide text-muted tabular-nums",
						"aria-live": "polite",
						children: countLabel
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "scroll-pane min-h-0 flex-1 overflow-y-auto px-2 pb-3",
				children: !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "px-3 py-6 text-sm text-muted",
					children: "Loading your notes…"
				}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "px-3 py-8 text-center text-sm leading-normal text-muted",
					children: notes.length === 0 ? "No notes yet. Start with a blank page." : `No notes match “${query.trim()}”.`
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					"aria-label": "Note list",
					className: "flex flex-col gap-1",
					children: filtered.map((note) => {
						const active = note.id === selectedId;
						const blurb = excerpt(note.body);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							id: `note-${note.id}`,
							"aria-current": active ? "true" : void 0,
							onClick: () => onSelect(note.id),
							className: cn("press w-full rounded-md px-3 py-3 text-left", active ? "note-active" : "hover:bg-paper/80"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-baseline justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate font-medium text-ink",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlight, {
										text: displayTitle(note.title),
										query
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
									dateTime: new Date(note.updatedAt).toISOString(),
									title: formatAbsolute(note.updatedAt),
									className: "shrink-0 text-xs text-muted tabular-nums",
									children: formatEdited(note.updatedAt, now)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block truncate text-sm text-muted",
								children: blurb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlight, {
									text: blurb,
									query
								}) : "Empty note"
							})]
						}) }, note.id);
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "hidden border-t border-line px-4 py-3 md:block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs leading-normal text-muted",
					children: saveError ? "Could not save — storage may be full." : "Saved on this device"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs leading-normal text-faint",
					children: "N new · / search · ? keys"
				})]
			})
		]
	});
}
var SHORTCUTS = [
	{
		keys: "Ctrl N or ⌘ N",
		label: "New note"
	},
	{
		keys: "N",
		label: "New note, when not typing"
	},
	{
		keys: "Ctrl K or ⌘ K",
		label: "Search"
	},
	{
		keys: "/",
		label: "Search, when not typing"
	},
	{
		keys: "Ctrl Shift P or ⌘ Shift P",
		label: "Preview"
	},
	{
		keys: "J / K",
		label: "Next and previous note"
	},
	{
		keys: "Alt and arrow keys",
		label: "Switch notes while writing"
	},
	{
		keys: "?",
		label: "Shortcut list"
	},
	{
		keys: "Esc",
		label: "Close, clear search, or leave preview"
	}
];
function isTypingTarget(target) {
	if (!(target instanceof HTMLElement)) return false;
	if (target.isContentEditable) return true;
	if (target.tagName === "TEXTAREA") return true;
	if (target instanceof HTMLInputElement) return target.type !== "checkbox" && target.type !== "button" && target.type !== "radio";
	return false;
}
function NotesApp() {
	const [notes, setNotes] = (0, import_react.useState)([]);
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const [preview, setPreview] = (0, import_react.useState)(false);
	const [query, setQuery] = (0, import_react.useState)("");
	const [ready, setReady] = (0, import_react.useState)(false);
	const [saveError, setSaveError] = (0, import_react.useState)(false);
	const [now, setNow] = (0, import_react.useState)(() => Date.now());
	const [pane, setPane] = (0, import_react.useState)("list");
	const [help, setHelp] = (0, import_react.useState)(false);
	const [confirmId, setConfirmId] = (0, import_react.useState)(null);
	const [focusTitle, setFocusTitle] = (0, import_react.useState)(false);
	const searchRef = (0, import_react.useRef)(null);
	const titleRef = (0, import_react.useRef)(null);
	const bodyRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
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
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		try {
			writePersisted({
				notes,
				selectedId,
				preview
			});
			setSaveError((value) => value ? false : value);
		} catch {
			setSaveError(true);
		}
	}, [
		ready,
		notes,
		selectedId,
		preview
	]);
	(0, import_react.useEffect)(() => {
		const onStorage = (event) => {
			if (event.key !== "folio.notes.v1" || event.storageArea !== localStorage) return;
			const data = readPersisted();
			if (!data) return;
			setNotes(data.notes);
			setSelectedId(data.selectedId);
			setPreview(data.preview);
		};
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => setNow(Date.now()), 3e4);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useLayoutEffect)(() => {
		if (!focusTitle) return;
		titleRef.current?.focus();
		setFocusTitle(false);
	}, [focusTitle, selectedId]);
	(0, import_react.useEffect)(() => {
		if (!selectedId) return;
		document.getElementById(`note-${selectedId}`)?.scrollIntoView({ block: "nearest" });
	}, [selectedId]);
	const sorted = (0, import_react.useMemo)(() => sortNotes(notes), [notes]);
	const filtered = (0, import_react.useMemo)(() => sorted.filter((note) => noteMatches(note, query)), [sorted, query]);
	const selected = sorted.find((note) => note.id === selectedId) ?? null;
	const pendingDelete = notes.find((note) => note.id === confirmId) ?? null;
	const visibleNotes = (0, import_react.useCallback)(() => {
		return sortNotes(notes).filter((note) => noteMatches(note, query));
	}, [notes, query]);
	const move = (0, import_react.useCallback)((delta) => {
		const list = visibleNotes();
		if (list.length === 0) return;
		const index = list.findIndex((note) => note.id === selectedId);
		const next = list[index === -1 ? delta > 0 ? 0 : list.length - 1 : (index + delta + list.length) % list.length];
		if (!next) return;
		setSelectedId(next.id);
		const active = document.activeElement;
		if (active instanceof HTMLElement && active.id.startsWith("note-")) window.requestAnimationFrame(() => {
			document.getElementById(`note-${next.id}`)?.focus({ preventScroll: true });
		});
	}, [selectedId, visibleNotes]);
	const createNote = (0, import_react.useCallback)(() => {
		const timestamp = Date.now();
		const note = {
			id: crypto.randomUUID(),
			title: "",
			body: "",
			createdAt: timestamp,
			updatedAt: timestamp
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
	const openFiltered = (0, import_react.useCallback)(() => {
		const list = visibleNotes();
		const id = list.some((note) => note.id === selectedId) ? selectedId : list[0]?.id ?? null;
		if (!id) return;
		setSelectedId(id);
		setPane("editor");
		searchRef.current?.blur();
	}, [selectedId, visibleNotes]);
	const updateNote = (0, import_react.useCallback)((id, patch) => {
		const timestamp = Date.now();
		setNow(timestamp);
		setNotes((prev) => prev.map((note) => note.id === id ? {
			...note,
			...patch,
			updatedAt: timestamp
		} : note));
	}, []);
	const toggleNoteTask = (0, import_react.useCallback)((id, taskIndex) => {
		const timestamp = Date.now();
		setNow(timestamp);
		setNotes((prev) => prev.map((note) => note.id === id ? {
			...note,
			body: toggleTask(note.body, taskIndex),
			updatedAt: timestamp
		} : note));
	}, []);
	const removeNote = (0, import_react.useCallback)((id) => {
		const index = sorted.findIndex((note) => note.id === id);
		const next = sorted[index + 1] ?? sorted[index - 1] ?? null;
		setNotes((prev) => prev.filter((note) => note.id !== id));
		setSelectedId(next?.id ?? null);
		if (!next) setPane("list");
		setConfirmId(null);
	}, [sorted]);
	(0, import_react.useEffect)(() => {
		const onKey = (event) => {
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
			if (event.altKey && (key === "ArrowDown" || key === "ArrowUp" || key === "ArrowLeft" || key === "ArrowRight")) {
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
	}, [
		help,
		confirmId,
		query,
		preview,
		createNote,
		move,
		openFiltered
	]);
	(0, import_react.useEffect)(() => {
		if (!selected) return;
		document.title = `${displayTitle(selected.title)} · Folio`;
		return () => {
			document.title = "Folio";
		};
	}, [selected]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "app-shell relative flex h-dvh overflow-hidden bg-paper text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#note-editor",
				className: "skip-link",
				children: "Skip to note"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("flex h-full min-h-0 w-full md:w-80 md:shrink-0", pane === "editor" ? "hidden md:flex" : "flex"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sidebar, {
					notes,
					filtered,
					selectedId,
					query,
					now,
					saveError,
					ready,
					onQuery: setQuery,
					onSelect: (id) => {
						setSelectedId(id);
						setPane("editor");
					},
					onCreate: createNote,
					onHelp: () => setHelp(true),
					searchRef
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				id: "note-editor",
				tabIndex: -1,
				className: cn("h-full min-h-0 min-w-0 flex-1 flex-col bg-paper outline-none", pane === "list" ? "hidden md:flex" : "flex"),
				children: !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex min-h-0 flex-1 items-center justify-center px-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Opening your notes…"
					})
				}) : selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Editor, {
					note: selected,
					preview,
					now,
					titleRef,
					bodyRef,
					onChange: (patch) => updateNote(selected.id, patch),
					onPreview: setPreview,
					onDelete: () => setConfirmId(selected.id),
					onBack: () => setPane("list"),
					onToggleTask: (taskIndex) => toggleNoteTask(selected.id, taskIndex)
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyDesk, { onCreate: createNote })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
				open: help,
				title: "Keyboard",
				description: "Search and preview also work while you are writing. Single-letter keys do not.",
				onClose: () => setHelp(false),
				initialFocus: "last",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-col gap-3",
					children: SHORTCUTS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-baseline justify-between gap-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-ink",
							children: item.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0 text-right text-xs text-muted",
							children: item.keys
						})]
					}, item.label))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "press mt-5 h-11 w-full rounded-md bg-ink text-sm font-medium text-paper",
					onClick: () => setHelp(false),
					children: "Close"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: pendingDelete !== null,
				title: "Delete this note?",
				description: pendingDelete ? `“${displayTitle(pendingDelete.title)}” will be removed from this device.` : void 0,
				onClose: () => setConfirmId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "press h-11 flex-1 rounded-md text-sm font-medium text-ink ring-1 ring-line hover:bg-sidebar",
						onClick: () => setConfirmId(null),
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "press h-11 flex-1 rounded-md bg-ink text-sm font-medium text-paper",
						onClick: () => {
							if (pendingDelete) removeNote(pendingDelete.id);
						},
						children: "Delete"
					})]
				})
			})
		]
	});
}
function EmptyDesk({ onCreate }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full min-h-0 flex-1 flex-col items-center justify-center px-6 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-serif text-3xl font-medium tracking-tight text-balance text-ink",
				children: "A blank page"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-xs text-sm leading-normal text-pretty text-muted",
				children: "Notes stay in this browser. Start one and it will be here when you come back."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onCreate,
				className: "press mt-6 flex h-11 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-paper",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
					className: "size-4",
					"aria-hidden": "true"
				}), "New note"]
			})
		]
	});
}
var SplitComponent = NotesApp;
//#endregion
export { SplitComponent as component };
