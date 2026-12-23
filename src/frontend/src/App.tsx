import "@fontsource-variable/geist";
import "./App.css";
import { useEffect, useState } from "react";
import { Image, ImageOff, Moon, Sun } from "lucide-react";

import { DatePicker } from "./components/datePicker";
import { ItemList } from "./components/itemList";
import { NoteBoxes } from "./components/noteBoxes";
import { NoteDialog } from "./components/noteDialog";
import { SearchBar } from "./components/searchBar";
import { SearchHints } from "./components/searchHints";
import { Tabs } from "./components/tabs";
import { Welcome } from "./components/welcome";
import type { KeepEntry } from "./types";
import { useSetting } from "./useSetting";
import { useTakeout } from "./useTakeout";
import { useView } from "./useView";

const GoogleTakeoutViewer = () => {
  const [darkMode, setDarkMode] = useSetting("dark-mode", true);
  // Off at first, since loading a picture tells YouTube which video is on screen
  const [pictures, setPictures] = useSetting("video-pictures", false);
  const [openNote, setOpenNote] = useState<KeepEntry>();
  const [view, change] = useView();
  const { items, summary, failed, loadMore } = useTakeout(view);
  const { tab, search, sort, month, box } = view;

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);

  if (summary && !summary.has_data) return <Welcome />;

  const themeLabel = darkMode ? "Use light mode" : "Use dark mode";
  const pictureLabel = pictures
    ? "Hide video pictures"
    : "Show video pictures (loads them from YouTube)";
  const isNotes = tab === "google_keep";
  const boxes = summary?.sources.google_keep.boxes;

  return (
    <div className="mx-auto max-w-3xl px-5 pb-16">
      <h1 className="sr-only">Google Takeout Viewer</h1>
      <header className="sticky top-0 z-10 bg-bg pt-4">
        <div className="flex items-center">
          <Tabs activeTab={tab} summary={summary} onChange={(tab) => change({ tab })} />
          <button
            onClick={() => setPictures(!pictures)}
            aria-label={pictureLabel}
            title={pictureLabel}
            className="icon-button"
          >
            {pictures ? <Image size={19} /> : <ImageOff size={19} />}
          </button>
          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label={themeLabel}
            title={themeLabel}
            className="icon-button -mr-3"
          >
            {darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>
        <div className="flex items-center gap-3 border-b border-line focus-within:border-accent">
          <SearchBar
            search={search}
            onChange={(search) => change({ search, month: "", box: "notes" })}
          />
          <DatePicker
            // Notes are few, and sorted by when they were edited
            months={isNotes ? undefined : summary?.sources[tab].months}
            month={month}
            sort={sort}
            onChange={change}
          />
        </div>
      </header>

      <main>
        {search && summary && (
          <SearchHints activeTab={tab} activeBox={box} summary={summary} onSelect={change} />
        )}
        {isNotes && boxes && (
          <NoteBoxes counts={boxes} selected={box} onSelect={(box) => change({ box })} />
        )}
        <ItemList
          items={items}
          asCards={isNotes}
          pictures={pictures}
          failed={failed}
          onOpenNote={setOpenNote}
          onLoadMore={loadMore}
        />
      </main>

      {openNote && <NoteDialog note={openNote} onClose={() => setOpenNote(undefined)} />}
    </div>
  );
};

export default GoogleTakeoutViewer;
