import { KINDS, TABS } from "../tabs";
import type { Summary, Tab } from "../types";

export const Tabs = ({
  activeTab,
  summary,
  onChange,
}: {
  activeTab: Tab;
  summary?: Summary;
  onChange: (tab: Tab) => void;
}) => (
  <nav
    aria-label="Show"
    className="-ml-1 mr-auto flex min-w-0 gap-1 overflow-x-auto p-1 [scrollbar-width:none]"
  >
    {TABS.filter(
      // Most exports have only YouTube activity
      (tab) =>
        tab !== "other_activity" || summary?.has_other_activity || activeTab === tab,
    ).map((tab) => {
      const kind = tab === "everything" ? undefined : KINDS[tab];
      const isActive = tab === activeTab;
      const color = kind?.color ?? "var(--ink)";
      return (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          aria-current={isActive ? "page" : undefined}
          style={{
            background: isActive
              ? `color-mix(in oklab, ${color} 18%, var(--bg))`
              : undefined,
          }}
          className={`flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 ${
            isActive ? "font-semibold" : "font-medium text-muted hover:text-ink"
          }`}
        >
          {kind && <kind.icon size={16} style={{ color }} aria-hidden="true" />}
          {kind?.label ?? "All"}
        </button>
      );
    })}
  </nav>
);
