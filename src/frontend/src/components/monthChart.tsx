import { useState } from "react";
import { formatMonth, MONTHS } from "../format";
import { Chip } from "./chip";

/** How much there is in each month. Picking a month shows only that month. */
export const MonthChart = ({
  months,
  selected,
  darkMode,
  onSelect,
}: {
  months: Record<string, number>;
  selected: string;
  darkMode: boolean;
  onSelect: (month: string) => void;
}) => {
  const [pickedYear, setPickedYear] = useState("");
  const names = Object.keys(months);
  if (!names.length) return null;

  const years = [...new Set(names.map((name) => name.slice(0, 4)))];
  const year =
    [pickedYear, selected.slice(0, 4)].find((year) => years.includes(year)) ??
    years[years.length - 1];
  // Every year uses the same scale, so their bars can be compared
  const most = Math.max(...Object.values(months));

  return (
    <section
      aria-label="Jump to a month"
      className={`p-4 rounded-xl border ${
        darkMode
          ? "bg-gray-800 border-gray-700 text-gray-300"
          : "bg-white border-gray-200 text-gray-700"
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {years.map((name) => (
          <Chip
            key={name}
            isActive={name === year}
            darkMode={darkMode}
            onClick={() => setPickedYear(name)}
          >
            {name}
          </Chip>
        ))}
        {selected && (
          <span className="ml-auto flex flex-wrap gap-x-3 text-sm">
            {(months[selected] ?? 0).toLocaleString()} in {formatMonth(selected)}
            <button
              onClick={() => onSelect("")}
              className={`font-medium underline cursor-pointer ${
                darkMode ? "text-blue-400" : "text-blue-600"
              }`}
            >
              Show all months
            </button>
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-12 gap-1 sm:gap-2">
        {MONTHS.map((name, index) => {
          const month = `${year}-${String(index + 1).padStart(2, "0")}`;
          const count = months[month] ?? 0;
          const isSelected = month === selected;
          const label = `${name} ${year}: ${count.toLocaleString()}`;
          return (
            <button
              key={month}
              onClick={() => onSelect(isSelected ? "" : month)}
              disabled={!count}
              aria-pressed={isSelected}
              aria-label={label}
              title={label}
              className="group cursor-pointer disabled:cursor-default"
            >
              <span className="flex h-20 items-end">
                <span
                  style={{ height: count ? `max(3px, ${(count / most) * 100}%)` : 0 }}
                  className={`w-full rounded-t ${
                    isSelected
                      ? "bg-blue-600"
                      : darkMode
                        ? "bg-gray-600 group-hover:bg-gray-500"
                        : "bg-gray-300 group-hover:bg-gray-400"
                  }`}
                />
              </span>
              <span
                className={`block pt-1 text-xs border-t ${
                  darkMode ? "border-gray-600" : "border-gray-300"
                } ${isSelected ? "font-bold" : ""}`}
              >
                <span className="sm:hidden">{name[0]}</span>
                <span className="hidden sm:inline">{name.slice(0, 3)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
