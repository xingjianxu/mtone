import React, { useEffect, useState } from "react";
import { ThemeModeSwitch, type MtoneTheme } from "../../packages/mtone/src";
import "./theme-preference.css";

// The synchronous scripts in index.html and showcase.html read this same key.
const storageKey = "mtone-docs-theme";

function normalize(value: string | null | undefined): MtoneTheme {
  return value === "light" || value === "dark" ? value : "system";
}

export function useThemePreference() {
  const [theme, setTheme] = useState(() => normalize(document.documentElement.dataset.mtTheme));

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== storageKey && event.key !== null) return;
      const next = normalize(event.newValue);
      document.documentElement.dataset.mtTheme = next;
      setTheme(next);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function setPreference(next: MtoneTheme) {
    document.documentElement.dataset.mtTheme = next;
    setTheme(next);
    try {
      if (next === "system") localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, next);
    } catch {
      // Switching still works for this page when storage is unavailable.
    }
  }

  return { theme, setPreference };
}

export type ThemePreference = ReturnType<typeof useThemePreference>;

export function ThemeSelect({ theme, setPreference }: ThemePreference) {
  return <ThemeModeSwitch className="docs-theme-options" value={theme} onValueChange={setPreference} />;
}
