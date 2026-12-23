import { Pin } from "lucide-react";
import { formatDate } from "../format";
import { getNoteBackground, getNoteText } from "../notes";
import type { KeepEntry } from "../types";

export const NoteCard = ({ note, onOpen }: { note: KeepEntry; onOpen: () => void }) => (
  <button
    onClick={onOpen}
    style={{ background: getNoteBackground(note) }}
    className="mb-3 block w-full break-inside-avoid rounded-xl p-4 text-left transition-[filter] hover:brightness-110"
  >
    {note.isPinned && <Pin size={16} aria-label="Pinned" className="float-right ml-2" />}
    {note.title && <span className="block font-semibold wrap-anywhere">{note.title}</span>}
    <span className="line-clamp-6 text-[15px] whitespace-pre-line wrap-anywhere">
      {getNoteText(note)}
    </span>
    <span className="mt-2 block text-sm opacity-80">
      {formatDate(note.createdTimestampUsec)}
    </span>
  </button>
);
