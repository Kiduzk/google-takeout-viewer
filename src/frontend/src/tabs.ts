import { Globe, MessageCircle, Play, Search, StickyNote } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { NoteBox, Tab } from "./types";

interface TabInfo {
  id: Tab;
  label: string;
  icon: LucideIcon;
  /** The API address of the data. The summary uses the same name for its counts. */
  source: string;
  placeholder: string;
}

// To show a new type of data, add it here and to Tab and TabData in types.tsx
export const TABS: TabInfo[] = [
  {
    id: "youtube-watch",
    label: "Watch History",
    icon: Play,
    source: "youtube_history",
    placeholder: "Search through YouTube watch history...",
  },
  {
    id: "youtube-search",
    label: "Search History",
    icon: Search,
    source: "youtube_search",
    placeholder: "Search through YouTube search history...",
  },
  {
    id: "comments",
    label: "Comments",
    icon: MessageCircle,
    source: "youtube_comments",
    placeholder: "Search through YouTube comments...",
  },
  {
    id: "notes",
    label: "Keep Notes",
    icon: StickyNote,
    source: "google_keep",
    placeholder: "Search through Google Keep notes...",
  },
  {
    id: "other",
    label: "Other Activity",
    icon: Globe,
    source: "other_activity",
    placeholder: "Search through other activity...",
  },
];

export const getTab = (id: Tab) => TABS.find((tab) => tab.id === id)!;

export const NOTE_BOXES: { id: NoteBox; label: string }[] = [
  { id: "notes", label: "Notes" },
  { id: "archived", label: "Archived" },
  { id: "trash", label: "Trash" },
];
