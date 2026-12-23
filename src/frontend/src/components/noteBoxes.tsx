import { NOTE_BOXES } from "../tabs";
import type { NoteBox } from "../types";
import { Chip } from "./chip";

export const NoteBoxes = ({
  counts,
  selected,
  darkMode,
  onSelect,
}: {
  counts: Record<NoteBox, number>;
  selected: NoteBox;
  darkMode: boolean;
  onSelect: (box: NoteBox) => void;
}) => (
  <div className="flex flex-wrap gap-2">
    {NOTE_BOXES.map(({ id, label }) => (
      <Chip
        key={id}
        isActive={id === selected}
        darkMode={darkMode}
        onClick={() => onSelect(id)}
      >
        {label} {counts[id].toLocaleString()}
      </Chip>
    ))}
  </div>
);
