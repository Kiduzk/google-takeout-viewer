import { formatTime } from "../format";
import { getNoteText } from "../notes";
import { KINDS } from "../tabs";
import type { Item, KeepEntry, Source } from "../types";

export interface RowData {
  source: Source;
  title: string;
  /** A second, quieter line, such as the channel or the search engine. */
  detail: string | null;
  time: string;
  url: string | null;
  note?: KeepEntry;
}

// The symbol already says what these are
const PREFIXES: Partial<Record<Source, string>> = {
  youtube_history: "Watched ",
  youtube_search: "Searched for ",
};

export const toRow = (item: Item): RowData => {
  const { source } = item;
  if (source === "google_keep") {
    const text = getNoteText(item).split("\n").join("  ");
    return {
      source,
      title: item.title || text,
      detail: item.title ? text : null,
      time: item.createdTimestampUsec,
      url: null,
      note: item,
    };
  }
  if (source === "youtube_comments") {
    return {
      source,
      title: item.text,
      detail: null,
      time: item.time,
      url: `https://www.youtube.com/watch?v=${item.videoId}&lc=${item.commentId}`,
    };
  }
  const prefix = PREFIXES[source];
  // Removed videos have no link, only a sentence that needs its first word
  const hasPrefix = prefix && item.titleUrl && item.title.startsWith(prefix);
  return {
    source,
    title: hasPrefix ? item.title.slice(prefix.length) : item.title,
    detail: item.engine ?? item.channel,
    time: item.time,
    url: item.titleUrl,
  };
};

const Symbol = ({ source }: { source: Source }) => {
  const { icon: Icon, color, label } = KINDS[source];
  return (
    <span
      role="img"
      aria-label={label}
      style={{ color, background: `color-mix(in oklab, ${color} 24%, var(--bg))` }}
      className="grid size-9.5 shrink-0 place-items-center rounded-[10px]"
    >
      <Icon size={18} aria-hidden="true" />
    </span>
  );
};

/** A video, search, comment, note or other activity. Clicking it opens it. */
export const Row = ({
  row,
  onOpenNote,
}: {
  row: RowData & { repeats: number };
  onOpenNote: (note: KeepEntry) => void;
}) => {
  const { source, title, detail, time, url, note, repeats } = row;
  const content = (
    <>
      <Symbol source={source} />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 font-medium wrap-anywhere">{title}</span>
        {detail && <span className="line-clamp-1 text-sm text-muted">{detail}</span>}
      </span>
      {repeats > 1 && (
        <span className="shrink-0 rounded-full bg-line px-2.5 text-sm text-muted">
          {repeats} times
        </span>
      )}
      <span className="shrink-0 text-sm text-muted tabular-nums">{formatTime(time)}</span>
    </>
  );

  if (note) {
    return (
      <button
        onClick={() => onOpenNote(note)}
        className="row w-[calc(100%+1.5rem)] hover:bg-hover"
      >
        {content}
      </button>
    );
  }
  if (!url) return <div className="row">{content}</div>;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="row hover:bg-hover">
      {content}
    </a>
  );
};
