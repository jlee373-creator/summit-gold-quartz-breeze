import { createFileRoute } from "@tanstack/react-router";
import { NotesApp } from "@/components/folio/notes-app";

export const Route = createFileRoute("/")({ component: NotesApp });
