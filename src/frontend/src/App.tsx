import "./App.css";
import { useEffect, useState } from "react";

import { Header } from "./components/header";
import { SearchBar } from "./components/searchBar";
import { SearchHints } from "./components/searchHints";
import { TabsSection } from "./components/tabsSection";
import { MonthChart } from "./components/monthChart";
import { NoteBoxes } from "./components/noteBoxes";
import { SortAndScrollControls } from "./components/sortAndScrollControls";
import { ContentRenderer } from "./components/contentRenderer";
import { Pagination } from "./components/pagination";
import { ScrollToTop } from "./components/scrollToTop";
import { Welcome } from "./components/welcome";
import { getTab } from "./tabs";
import { useTakeout } from "./useTakeout";
import { useView } from "./useView";

const GoogleTakeoutViewer = () => {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") !== "light");
  const view = useView();
  const { tab, search, page, month, box } = view;
  const { results, summary, statusMessage } = useTakeout(view);

  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const current = summary?.sources[getTab(tab).source];

  return (
    <div className={darkMode ? "app-bg-dark" : "app-bg-light"}>
      <Header darkMode={darkMode} setDarkMode={setDarkMode} statusMessage={statusMessage} />

      {summary && !summary.has_data ? (
        <Welcome darkMode={darkMode} />
      ) : (
        <div className="content-container">
          <TabsSection
            activeTab={tab}
            summary={summary}
            darkMode={darkMode}
            onTabChange={view.setTab}
          />

          <div className="search-container">
            <SearchBar
              searchQuery={search}
              setSearchQuery={view.setSearch}
              placeholder={getTab(tab).placeholder}
              darkMode={darkMode}
            />
            {search && summary && (
              <SearchHints
                activeTab={tab}
                activeBox={box}
                summary={summary}
                darkMode={darkMode}
                onSelect={(tab, box) => view.setPlace({ month: "", box }, tab)}
              />
            )}
          </div>

          <div className="content-section">
            {current?.months && (
              <MonthChart
                key={tab}
                months={current.months}
                selected={month}
                darkMode={darkMode}
                onSelect={(month) => view.setPlace({ month })}
              />
            )}
            {current?.boxes && (
              <NoteBoxes
                counts={current.boxes}
                selected={box}
                darkMode={darkMode}
                onSelect={(box) => view.setPlace({ box })}
              />
            )}

            <SortAndScrollControls
              sortBy={view.sort}
              darkMode={darkMode}
              onSortChange={view.setSort}
            />

            <ContentRenderer activeTab={tab} results={results} darkMode={darkMode} />

            <Pagination
              currentPage={page}
              totalPages={results[tab]?.pagination.pages ?? 1}
              darkMode={darkMode}
              onPreviousClick={() => view.setPlace({ page: page - 1 })}
              onNextClick={() => view.setPlace({ page: page + 1 })}
            />

            <ScrollToTop darkMode={darkMode} />
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleTakeoutViewer;
