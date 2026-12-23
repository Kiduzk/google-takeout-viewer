import { KINDS, SOURCES } from "../tabs";
import type { NoteBox, Source, Summary, Tab } from "../types";

/** Points to matches that the open tab does not show. */
export const SearchHints = ({
  activeTab,
  activeBox,
  summary,
  onSelect,
}: {
  activeTab: Tab;
  activeBox: NoteBox;
  summary: Summary;
  onSelect: (place: { tab: Source; box: NoteBox; month: string }) => void;
}) => {
  const { boxes } = summary.sources.google_keep;
  const places = [
    ...SOURCES.map((tab) => ({
      tab,
      box: "notes" as NoteBox,
      label: KINDS[tab].label,
      count: summary.sources[tab].total,
    })),
    {
      tab: "google_keep" as Source,
      box: "archived" as NoteBox,
      label: "Archived notes",
      count: boxes?.archived ?? 0,
    },
    {
      tab: "google_keep" as Source,
      box: "trash" as NoteBox,
      label: "Trash",
      count: boxes?.trash ?? 0,
    },
  ].filter(({ tab, box, count }) => {
    const isShown =
      activeTab === "everything"
        ? box === "notes"
        : tab === activeTab && (tab !== "google_keep" || box === activeBox);
    return count > 0 && !isShown;
  });
  if (!places.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-5 pt-2 text-[15px] text-muted">
      Also in
      {places.map(({ tab, box, label, count }) => {
        const { icon: Icon, color } = KINDS[tab];
        return (
          <button
            key={`${tab}-${box}`}
            onClick={() => onSelect({ tab, box, month: "" })}
            className="link"
          >
            <Icon size={15} style={{ color }} aria-hidden="true" />
            {label} ({count.toLocaleString()})
          </button>
        );
      })}
    </div>
  );
};
