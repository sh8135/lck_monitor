"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "lck-monitor:hide-results";
const EVENT = "lck-monitor:result-visibility";

/** One spoiler preference for dashboard and schedule, persisted on this device. */
export function useResultVisibility() {
  const [hidden, setHidden] = useState(true); // Avoid briefly revealing spoilers before the saved setting is read.
  useEffect(() => {
    const read = () => {
      try { setHidden(localStorage.getItem(STORAGE_KEY) === "true"); } catch { setHidden(false); }
    };
    const sync = (event: Event) => setHidden((event as CustomEvent<boolean>).detail);
    read();
    window.addEventListener("storage", read);
    window.addEventListener(EVENT, sync);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener(EVENT, sync);
    };
  }, []);
  const update = (value: boolean) => {
    setHidden(value);
    try { localStorage.setItem(STORAGE_KEY, String(value)); } catch { /* preference remains in memory */ }
    window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
  };
  return [hidden, update] as const;
}
