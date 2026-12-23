import { Search } from "lucide-react";

export const SearchBar = ({
  search,
  onChange,
}: {
  search: string;
  onChange: (search: string) => void;
}) => (
  <label className="flex min-w-0 flex-1 items-center gap-3">
    <Search size={18} className="shrink-0 text-muted" aria-hidden="true" />
    <input
      type="search"
      value={search}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search"
      aria-label="Search"
      className="min-h-12 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted"
    />
  </label>
);
