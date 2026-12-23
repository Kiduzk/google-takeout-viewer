import type { KeepEntry, KeepListContent } from "./types";

// The colors a note can have in Keep. They are blended into the background.
const KEEP_COLORS: Record<string, string> = {
  RED: "#f28b82",
  ORANGE: "#fbbc04",
  YELLOW: "#fff475",
  GREEN: "#a8e05f",
  TEAL: "#3fe0c5",
  BLUE: "#7fd3f7",
  CERULEAN: "#6f9ff5",
  PURPLE: "#b98af5",
  PINK: "#f79ac8",
  BROWN: "#c9a27c",
  GRAY: "#a9b0b6",
};

export const getNoteBackground = ({ color }: KeepEntry) =>
  color in KEEP_COLORS
    ? `color-mix(in oklab, ${KEEP_COLORS[color]} var(--note-blend), var(--bg))`
    : "var(--hover)";

export const getChecklist = ({ listContent }: KeepEntry): KeepListContent[] =>
  listContent ? JSON.parse(listContent) : [];

export const getNoteText = (note: KeepEntry) =>
  note.textContent ||
  getChecklist(note)
    .map((item) => `${item.checked ? "☑" : "☐"} ${item.text}`)
    .join("\n");
