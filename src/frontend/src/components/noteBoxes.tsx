import { NOTE_BOXES } from "../tabs";
import type { NoteBox } from "../types";

export const NoteBoxes = ({
  counts,
  selected,
  onSelect,
}: {
  counts: Record<NoteBox, number>;
  selected: NoteBox;
  onSelect: (box: NoteBox) => void;
}) => {
  // With only ordinary notes there is nothing to choose
  if (selected === "notes" && !counts.archived && !counts.trash) return null;
  return (
    <div className="flex flex-wrap gap-x-5 pt-3">
      {NOTE_BOXES.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => onSelect(id)}
          aria-pressed={id === selected}
          className={`min-h-11 ${
            id === selected ? "font-semibold" : "font-medium text-muted hover:text-ink"
          }`}
        >
          {label} <span className="font-normal text-muted">{counts[id].toLocaleString()}</span>
        </button>
      ))}
    </div>
  );
};
