import { useEffect, useRef, useState } from "react";
import axios from "axios";
import type { Item, ListResult, Summary } from "./types";
import type { View } from "./useView";

const ITEMS_PER_PAGE = 40;
const TYPING_PAUSE = 200;

const fetchPage = async (view: View, page: number, signal: AbortSignal) => {
  const { tab, search, sort, month, box } = view;
  const { data } = await axios.get(`/${tab}`, {
    params: {
      page,
      per_page: ITEMS_PER_PAGE,
      search,
      sort,
      ...(tab === "google_keep" ? { box } : { month }),
    },
    signal,
  });
  // The mixed list already names each source
  const items = data.data.map((item: Partial<Item>) => ({ source: tab, ...item }));
  return { ...data, data: items } as ListResult;
};

/** Loads the start of the open list, more of it when asked, and the counts for every tab. */
export const useTakeout = (view: View) => {
  const { tab, search, sort, month, box } = view;
  const [loaded, setLoaded] = useState<{ view: View; result: ListResult }>();
  const [summary, setSummary] = useState<Summary>();
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController>(null);
  const loadingMore = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      () =>
        axios
          .get("/summary", { params: { search }, signal: controller.signal })
          .then(({ data }) => setSummary(data))
          .catch(() => !controller.signal.aborted && setFailed(true)),
      search ? TYPING_PAUSE : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const view = { tab, search, sort, month, box };
    request.current = controller;
    loadingMore.current = false;
    const timer = setTimeout(
      () =>
        fetchPage(view, 1, controller.signal)
          .then((result) => {
            setLoaded({ view, result });
            setFailed(false);
          })
          .catch(() => !controller.signal.aborted && setFailed(true)),
      search ? TYPING_PAUSE : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [tab, search, sort, month, box]);

  const loadMore = () => {
    const controller = request.current;
    if (!loaded || !controller || loadingMore.current) return;
    const { page, pages } = loaded.result.pagination;
    // While a new list is on its way, the old one is still showing
    const isCurrent = (Object.keys(loaded.view) as (keyof View)[]).every(
      (key) => loaded.view[key] === view[key],
    );
    if (page >= pages || !isCurrent) return;

    loadingMore.current = true;
    fetchPage(view, page + 1, controller.signal)
      .then((next) => {
        loadingMore.current = false;
        setLoaded({
          view: loaded.view,
          result: { ...next, data: [...loaded.result.data, ...next.data] },
        });
      })
      .catch(() => !controller.signal.aborted && setFailed(true));
  };

  // Never show one tab's items under another
  const items = loaded?.view.tab === tab ? loaded.result.data : undefined;
  return { items, summary, failed, loadMore };
};
