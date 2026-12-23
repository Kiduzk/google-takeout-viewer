import { useEffect, useState } from "react";
import axios from "axios";
import { getTab } from "./tabs";
import type { NoteBox, Results, Summary, Tab } from "./types";

const ITEMS_PER_PAGE = 20;
const TYPING_PAUSE = 200;

/** Loads the list for the open tab, and the counts for every tab. */
export const useTakeout = ({
  tab,
  search,
  sort,
  page,
  month,
  box,
}: {
  tab: Tab;
  search: string;
  sort: string;
  page: number;
  month: string;
  box: NoteBox;
}) => {
  const [results, setResults] = useState<Results>({});
  const [summary, setSummary] = useState<Summary>();
  const [statusMessage, setStatusMessage] = useState("Loading");

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      () =>
        axios
          .get("/summary", { params: { search }, signal: controller.signal })
          .then(({ data }) => setSummary(data))
          .catch((error) => {
            if (!axios.isCancel(error)) setStatusMessage("Error loading data.");
          }),
      search ? TYPING_PAUSE : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const { label, source } = getTab(tab);
    const timer = setTimeout(
      () => {
        setStatusMessage(`Loading ${label}`);
        axios
          .get(`/${source}`, {
            params: {
              page,
              per_page: ITEMS_PER_PAGE,
              search,
              sort,
              ...(tab === "notes" ? { box } : { month }),
            },
            signal: controller.signal,
          })
          .then(({ data }) => {
            setResults((old) => ({ ...old, [tab]: data }));
            setStatusMessage("Data loaded");
          })
          .catch((error) => {
            if (!axios.isCancel(error)) setStatusMessage(`Error loading ${label}.`);
          });
      },
      search ? TYPING_PAUSE : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [tab, search, sort, page, month, box]);

  return { results, summary, statusMessage };
};
