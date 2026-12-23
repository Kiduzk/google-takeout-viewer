import { useEffect, useState } from "react";

/** An on or off choice that this browser remembers. */
export const useSetting = (name: string, initial: boolean) => {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(name);
    return saved === null ? initial : saved === "on";
  });
  useEffect(() => localStorage.setItem(name, value ? "on" : "off"), [name, value]);
  return [value, setValue] as const;
};
