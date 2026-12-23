import type { ReactNode } from "react";
import { YouTubeCard } from "./cards/youtubeCard";
import { CommentCard } from "./cards/commentCard";
import { KeepNoteCard } from "./cards/keepsNoteCard";
import { formatDay } from "../format";
import type { Results, Tab, YoutubeVideo } from "../types";

/** Puts items under the day they happened. */
const DayList = <T extends { time: string }>({
  items,
  darkMode,
  children,
}: {
  items: T[];
  darkMode: boolean;
  children: (item: T) => ReactNode;
}) =>
  items.map((item, idx) => {
    const day = formatDay(item.time);
    const isNewDay = idx === 0 || day !== formatDay(items[idx - 1].time);
    return (
      <div key={`${idx}-${item.time}`}>
        {isNewDay && (
          <h2
            className={`mb-4 text-lg font-bold ${idx ? "pt-4" : ""} ${
              darkMode ? "text-gray-100" : "text-gray-900"
            }`}
          >
            {day}
          </h2>
        )}
        {children(item)}
      </div>
    );
  });

/** Merges the same entry repeated back to back on one day, and counts the repeats. */
const combineRepeats = (items: YoutubeVideo[]) => {
  const combined: (YoutubeVideo & { repeats: number })[] = [];
  for (const item of items) {
    const last = combined[combined.length - 1];
    if (
      last &&
      last.title === item.title &&
      last.titleUrl === item.titleUrl &&
      formatDay(last.time) === formatDay(item.time)
    ) {
      last.repeats += 1;
    } else {
      combined.push({ ...item, repeats: 1 });
    }
  }
  return combined;
};

export const ContentRenderer = ({
  activeTab,
  results,
  darkMode,
}: {
  activeTab: Tab;
  results: Results;
  darkMode: boolean;
}) => {
  const result = results[activeTab];
  if (!result) return null;
  if (!result.data.length) {
    return (
      <p className={`py-12 text-center ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
        Nothing found here.
      </p>
    );
  }

  if (activeTab === "notes") {
    return (
      <div className="notes-grid">
        {results.notes!.data.map((note, idx) => (
          <KeepNoteCard
            key={`${idx}-${note.id}-${note.createdTimestampUsec}`}
            note={note}
            darkMode={darkMode}
          />
        ))}
      </div>
    );
  }

  if (activeTab === "comments") {
    return (
      <DayList items={results.comments!.data} darkMode={darkMode}>
        {(comment) => <CommentCard comment={comment} darkMode={darkMode} />}
      </DayList>
    );
  }

  return (
    <DayList items={combineRepeats(results[activeTab]!.data)} darkMode={darkMode}>
      {(video) => (
        <YouTubeCard
          video={video}
          repeats={video.repeats}
          kind={activeTab}
          darkMode={darkMode}
        />
      )}
    </DayList>
  );
};
