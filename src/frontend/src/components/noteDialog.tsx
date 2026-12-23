import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { formatDate } from "../format";
import { getChecklist, getNoteBackground } from "../notes";
import type { KeepEntry } from "../types";

export const NoteDialog = ({ note, onClose }: { note: KeepEntry; onClose: () => void }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      element.close();
      document.documentElement.style.overflow = "";
    };
  }, []);

  const list = getChecklist(note);
  return (
    <dialog
      ref={dialog}
      aria-label={note.title || "Note"}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // The content fills the dialog, so a click on the dialog itself is on the backdrop
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ background: getNoteBackground(note) }}
      className="m-auto max-h-[85dvh] w-[min(40rem,calc(100%-2rem))] rounded-2xl text-ink backdrop:bg-black/60"
    >
      <div className="p-6">
        <div className="mb-3 flex items-start justify-between gap-4">
          <h2 className="pt-1.5 text-2xl leading-tight font-semibold tracking-tight wrap-anywhere">
            {note.title || "Untitled note"}
          </h2>
          <button onClick={onClose} aria-label="Close" className="icon-button -mt-1 -mr-2">
            <X size={20} />
          </button>
        </div>
        {note.textContent && (
          <p className="whitespace-pre-wrap wrap-anywhere">{note.textContent}</p>
        )}
        {list.length > 0 && (
          <ul className="space-y-1">
            {list.map((item, index) => (
              <li key={index} className="flex gap-2">
                <span>{item.checked ? "☑" : "☐"}</span>
                <span className="min-w-0 wrap-anywhere">{item.text}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6 text-sm opacity-80">
          Created {formatDate(note.createdTimestampUsec)}
          {note.createdTimestampUsec !== note.userEditedTimestampUsec && (
            <>
              <br />
              Edited {formatDate(note.userEditedTimestampUsec)}
            </>
          )}
        </p>
      </div>
    </dialog>
  );
};
