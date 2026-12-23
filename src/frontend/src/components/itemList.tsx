import { useEffect, useRef } from "react";
import { formatDay } from "../format";
import type { Item, KeepEntry } from "../types";
import { NoteCard } from "./noteCard";
import { Row, toRow, type RowData } from "./row";

const Message = ({ children }: { children: string }) => (
  <p className="py-16 text-center text-muted">{children}</p>
);

/** Puts rows under their day, and merges the same entry repeated back to back. */
const groupByDay = (items: Item[]) => {
  const days: { day: string; rows: (RowData & { repeats: number })[] }[] = [];
  for (const item of items) {
    const row = toRow(item);
    const day = formatDay(row.time);
    if (days[days.length - 1]?.day !== day) days.push({ day, rows: [] });
    const { rows } = days[days.length - 1];
    const last = rows[rows.length - 1];
    const isRepeat =
      last &&
      !row.note &&
      last.source === row.source &&
      last.title === row.title &&
      last.url === row.url;
    if (isRepeat) last.repeats += 1;
    else rows.push({ ...row, repeats: 1 });
  }
  return days;
};

export const ItemList = ({
  items,
  asCards,
  pictures,
  failed,
  onOpenNote,
  onLoadMore,
}: {
  items?: Item[];
  asCards: boolean;
  pictures: boolean;
  failed: boolean;
  onOpenNote: (note: KeepEntry) => void;
  onLoadMore: () => void;
}) => {
  const end = useRef<HTMLDivElement>(null);

  // Load more shortly before the end of the list comes into view
  useEffect(() => {
    if (!end.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && onLoadMore(),
      { rootMargin: "1000px" },
    );
    observer.observe(end.current);
    return () => observer.disconnect();
  });

  if (failed) {
    return (
      <Message>Couldn't load your data. Check that takeout-viewer is still running.</Message>
    );
  }
  if (!items) return null;
  if (!items.length) return <Message>Nothing found.</Message>;

  return (
    <>
      {asCards ? (
        <div className="gap-3 pt-4 sm:columns-2 md:columns-3">
          {items.map(
            (item, index) =>
              item.source === "google_keep" && (
                <NoteCard key={index} note={item} onOpen={() => onOpenNote(item)} />
              ),
          )}
        </div>
      ) : (
        groupByDay(items).map(({ day, rows }) => (
          <section key={day} className="pt-7">
            <h2 className="pb-1 text-[15px] font-semibold">{day}</h2>
            {rows.map((row, index) => (
              <Row key={index} row={row} pictures={pictures} onOpenNote={onOpenNote} />
            ))}
          </section>
        ))
      )}
      <div ref={end} />
    </>
  );
};
