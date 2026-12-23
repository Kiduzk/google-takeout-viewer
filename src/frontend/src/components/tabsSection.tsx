import { TABS } from "../tabs";
import { TabButton } from "./tabButton";
import type { Summary, Tab } from "../types";

export const TabsSection = ({
  activeTab,
  summary,
  darkMode,
  onTabChange,
}: {
  activeTab: Tab;
  summary?: Summary;
  darkMode: boolean;
  onTabChange: (tab: Tab) => void;
}) => (
  <div className="tabs-container">
    {TABS.filter(
      // Most exports have only YouTube activity
      ({ id }) => id !== "other" || summary?.has_other_activity || activeTab === "other",
    ).map(({ id, label, icon, source }) => (
      <TabButton
        key={id}
        label={label}
        icon={icon}
        count={summary?.sources[source].total ?? 0}
        isActive={id === activeTab}
        darkMode={darkMode}
        onClick={() => onTabChange(id)}
      />
    ))}
  </div>
);
