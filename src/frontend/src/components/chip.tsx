import type { ReactNode } from "react";

/** A small button for picking one of a few options. */
export const Chip = ({
  isActive,
  darkMode,
  onClick,
  children,
}: {
  isActive: boolean;
  darkMode: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    onClick={onClick}
    aria-pressed={isActive}
    className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
      isActive
        ? "tab-button-active"
        : darkMode
          ? "tab-button-inactive-dark"
          : "tab-button-inactive-light"
    }`}
  >
    {children}
  </button>
);
