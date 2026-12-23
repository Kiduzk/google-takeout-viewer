import { TABS } from "../tabs";
import type { NoteBox, Summary, Tab } from "../types";

/** Points to matches that the open tab does not show. */
export const SearchHints = ({
  activeTab,
  activeBox,
  summary,
  darkMode,
  onSelect,
}: {
  activeTab: Tab;
  activeBox: NoteBox;
  summary: Summary;
  darkMode: boolean;
  onSelect: (tab: Tab, box: NoteBox) => void;
}) => {
  const places = TABS.flatMap(({ id, label, source }) => {
    const { total, boxes } = summary.sources[source];
    if (!boxes) return [{ tab: id, box: "notes" as NoteBox, label, count: total }];
    return [
      { tab: id, box: "notes" as NoteBox, label, count: boxes.notes },
      { tab: id, box: "archived" as NoteBox, label: "archived notes", count: boxes.archived },
      { tab: id, box: "trash" as NoteBox, label: "trashed notes", count: boxes.trash },
    ];
  }).filter(
    ({ tab, box, count }) =>
      count > 0 && !(tab === activeTab && (tab !== "notes" || box === activeBox)),
  );
  if (!places.length) return null;

  return (
    <div
      className={`mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm ${
        darkMode ? "text-gray-400" : "text-gray-600"
      }`}
    >
      <span>Also found:</span>
      {places.map(({ tab, box, label, count }) => (
        <button
          key={`${tab}-${box}`}
          onClick={() => onSelect(tab, box)}
          className={`font-medium underline cursor-pointer ${
            darkMode ? "text-blue-400" : "text-blue-600"
          }`}
        >
          {count.toLocaleString()} in {label}
        </button>
      ))}
    </div>
  );
};
