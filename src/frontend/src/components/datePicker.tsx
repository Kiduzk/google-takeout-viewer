import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { formatMonth, MONTHS } from "../format";
import type { View } from "../useView";

/** Picks a month and the order. Without months, it only switches the order. */
export const DatePicker = ({
  months,
  month,
  sort,
  onChange,
}: {
  months?: Record<string, number>;
  month: string;
  sort: View["sort"];
  onChange: (changes: Partial<View>) => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [pickedYear, setPickedYear] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  const isOldest = sort === "oldest";
  const otherSort = isOldest ? "newest" : "oldest";
  if (!months) {
    return (
      <button
        onClick={() => onChange({ sort: otherSort })}
        title={`Show the ${otherSort} first`}
        className="min-h-11 shrink-0 font-medium"
      >
        {isOldest ? "Oldest first" : "Newest first"}
      </button>
    );
  }

  const pick = (changes: Partial<View>) => {
    onChange(changes);
    setIsOpen(false);
    button.current?.focus();
  };
  const years = [...new Set(Object.keys(months).map((name) => name.slice(0, 4)))];
  const wanted = [pickedYear, month.slice(0, 4)].find((year) => years.includes(year));
  const yearIndex = wanted ? years.indexOf(wanted) : years.length - 1;
  const year = years[yearIndex];
  // Every year uses the same scale, so their bars can be compared
  const most = Math.max(1, ...Object.values(months));

  return (
    <div ref={box} className="relative shrink-0">
      <button
        ref={button}
        onClick={() => {
          setPickedYear("");
          setIsOpen(!isOpen);
        }}
        aria-expanded={isOpen}
        className="flex min-h-11 items-center gap-1.5 font-medium"
      >
        {month ? formatMonth(month) : "All time"}
        {isOldest && <span className="hidden text-muted sm:inline">oldest first</span>}
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          role="group"
          aria-label="Pick a month"
          className="absolute top-full right-0 z-20 mt-1 w-80 max-w-[calc(100vw-2.5rem)] rounded-xl border border-line bg-bg p-3.5 shadow-2xl"
        >
          {year && (
            <>
              <div className="flex items-center justify-between font-semibold">
                <button
                  onClick={() => setPickedYear(years[yearIndex - 1])}
                  disabled={yearIndex === 0}
                  aria-label="Previous year"
                  className="icon-button disabled:opacity-25"
                >
                  <ChevronLeft size={18} />
                </button>
                <span aria-live="polite">{year}</span>
                <button
                  onClick={() => setPickedYear(years[yearIndex + 1])}
                  disabled={yearIndex === years.length - 1}
                  aria-label="Next year"
                  className="icon-button disabled:opacity-25"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {MONTHS.map((name, index) => {
                  const value = `${year}-${String(index + 1).padStart(2, "0")}`;
                  const count = months[value] ?? 0;
                  const isSelected = value === month;
                  const label = `${name} ${year}: ${count.toLocaleString()}`;
                  return (
                    <button
                      key={value}
                      onClick={() => pick({ month: value })}
                      disabled={!count}
                      aria-pressed={isSelected}
                      aria-label={label}
                      title={label}
                      className={`grid h-14 content-center justify-items-center gap-1.5 rounded-lg text-sm disabled:opacity-35 ${
                        isSelected ? "bg-accent text-bg" : "enabled:hover:bg-hover"
                      }`}
                    >
                      {name.slice(0, 3)}
                      <span
                        style={{ width: count && Math.max(3, (count / most) * 40) }}
                        className={`h-1 rounded-full ${isSelected ? "bg-bg" : "bg-muted"}`}
                      />
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <div className="mt-2 flex justify-between px-1">
            <button onClick={() => pick({ month: "" })} className="link">
              All time
            </button>
            <button onClick={() => pick({ sort: otherSort })} className="link">
              {isOldest ? "Newest first" : "Oldest first"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
