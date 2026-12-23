import { useEffect, useState } from "react";
import { NOTE_BOXES, TABS } from "./tabs";
import type { NoteBox, Tab } from "./types";

interface TabView {
  page: number;
  /** Such as "2024-10", or empty for all time. */
  month: string;
  box: NoteBox;
}

interface View {
  tab: Tab;
  search: string;
  sort: "newest" | "oldest";
  /** Each tab keeps its own place. */
  places: Record<Tab, TabView>;
}

const START: TabView = { page: 1, month: "", box: "notes" };
const allTabs = (place: TabView) =>
  Object.fromEntries(TABS.map(({ id }) => [id, place])) as Record<Tab, TabView>;

const readAddress = (places = allTabs(START)): View => {
  const params = new URLSearchParams(window.location.search);
  const tab = TABS.find(({ id }) => id === params.get("tab"))?.id ?? "youtube-watch";
  const month = params.get("month") ?? "";
  const place: TabView = {
    page: Math.max(1, Math.floor(Number(params.get("page"))) || 1),
    month: /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : "",
    box: NOTE_BOXES.find(({ id }) => id === params.get("box"))?.id ?? "notes",
  };
  return {
    tab,
    search: params.get("q") ?? "",
    sort: params.get("sort") === "oldest" ? "oldest" : "newest",
    places: { ...places, [tab]: place },
  };
};

const toAddress = ({ tab, search, sort, places }: View) => {
  const { page, month, box } = places[tab];
  const params = new URLSearchParams();
  if (tab !== "youtube-watch") params.set("tab", tab);
  if (search) params.set("q", search);
  if (sort !== "newest") params.set("sort", sort);
  if (month) params.set("month", month);
  if (box !== "notes") params.set("box", box);
  if (page > 1) params.set("page", String(page));
  return `${window.location.pathname}${params.size ? `?${params}` : ""}`;
};

/** What is on screen. It is kept in the page address, so refresh and Back work. */
export const useView = () => {
  const [view, setView] = useState(() => readAddress());

  useEffect(() => {
    const goBack = () => setView((old) => readAddress(old.places));
    window.addEventListener("popstate", goBack);
    return () => window.removeEventListener("popstate", goBack);
  }, []);

  const show = (next: View) => {
    window.history.pushState(null, "", toAddress(next));
    setView(next);
  };

  return {
    ...view,
    ...view.places[view.tab],
    setTab: (tab: Tab) => show({ ...view, tab }),
    setPlace: (changes: Partial<TabView>, tab = view.tab) =>
      show({
        ...view,
        tab,
        places: { ...view.places, [tab]: { ...view.places[tab], page: 1, ...changes } },
      }),
    setSort: (sort: string) => {
      const places = { ...view.places };
      for (const { id } of TABS) places[id] = { ...places[id], page: 1 };
      show({ ...view, sort: sort === "oldest" ? "oldest" : "newest", places });
    },
    setSearch: (search: string) => {
      const next = { ...view, search, places: allTabs(START) };
      // Not a new step for the Back button, or it would go through every letter
      window.history.replaceState(null, "", toAddress(next));
      setView(next);
    },
  };
};
