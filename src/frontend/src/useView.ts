import { useEffect, useState } from "react";
import { NOTE_BOXES, TABS } from "./tabs";
import type { NoteBox, Tab } from "./types";

export interface View {
  tab: Tab;
  search: string;
  sort: "newest" | "oldest";
  /** Such as "2024-10", or empty for all time. */
  month: string;
  box: NoteBox;
}

const readAddress = (): View => {
  const params = new URLSearchParams(window.location.search);
  const month = params.get("month") ?? "";
  return {
    tab: TABS.find((tab) => tab === params.get("tab")) ?? "everything",
    search: params.get("q") ?? "",
    sort: params.get("sort") === "oldest" ? "oldest" : "newest",
    month: /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : "",
    box: NOTE_BOXES.find(({ id }) => id === params.get("box"))?.id ?? "notes",
  };
};

const toAddress = ({ tab, search, sort, month, box }: View) => {
  const params = new URLSearchParams();
  if (tab !== "everything") params.set("tab", tab);
  if (search) params.set("q", search);
  if (sort !== "newest") params.set("sort", sort);
  if (month) params.set("month", month);
  if (box !== "notes") params.set("box", box);
  return `${window.location.pathname}${params.size ? `?${params}` : ""}`;
};

/** What is on screen. It is kept in the page address, so refresh and Back work. */
export const useView = () => {
  const [view, setView] = useState(readAddress);

  useEffect(() => {
    const goBack = () => setView(readAddress());
    window.addEventListener("popstate", goBack);
    return () => window.removeEventListener("popstate", goBack);
  }, []);

  const change = (changes: Partial<View>) => {
    const next = { ...view, ...changes };
    // Typing is not a new step for the Back button, or it would go through every letter
    const isTyping = "search" in changes;
    window.history[isTyping ? "replaceState" : "pushState"](null, "", toAddress(next));
    setView(next);
    window.scrollTo({ top: 0 });
  };

  return [view, change] as const;
};
