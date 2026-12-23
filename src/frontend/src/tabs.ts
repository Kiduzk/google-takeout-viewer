import { Globe, MessageSquare, Play, Search, StickyNote } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { NoteBox, Source, Tab } from "./types";

interface Kind {
  label: string;
  icon: LucideIcon;
  /** The name of a color in App.css. */
  color: string;
}

// Each type of data, by its API address. To show a new one, add it here and to types.tsx
export const KINDS: Record<Source, Kind> = {
  youtube_history: { label: "Videos", icon: Play, color: "var(--video)" },
  youtube_search: { label: "Searches", icon: Search, color: "var(--search)" },
  youtube_comments: { label: "Comments", icon: MessageSquare, color: "var(--comment)" },
  google_keep: { label: "Notes", icon: StickyNote, color: "var(--note)" },
  other_activity: { label: "Other", icon: Globe, color: "var(--other)" },
};
export const SOURCES = Object.keys(KINDS) as Source[];
export const TABS: Tab[] = ["everything", ...SOURCES];

export const NOTE_BOXES: { id: NoteBox; label: string }[] = [
  { id: "notes", label: "Notes" },
  { id: "archived", label: "Archived" },
  { id: "trash", label: "Trash" },
];
