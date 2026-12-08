"use client";

import { useSyncExternalStore } from "react";

const preferences = ["system", "light", "dark"] as const;
type Theme = (typeof preferences)[number];
const eventName = "mnh-theme-change";
const storageKey = "mnh-theme";

function subscribe(notify: () => void) {
  window.addEventListener(eventName, notify);
  function onStorage(event: StorageEvent) {
    if (event.key !== storageKey && event.key !== null) return;
    applyTheme(
      event.newValue === "dark" || event.newValue === "light"
        ? event.newValue
        : "system",
    );
    notify();
  }
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(eventName, notify);
    window.removeEventListener("storage", onStorage);
  };
}

function applyTheme(preference: Theme) {
  if (preference === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = preference;
}

function getTheme(): Theme {
  const theme = document.documentElement.dataset.theme;
  return theme === "light" || theme === "dark" ? theme : "system";
}

export function ThemeSwitcher() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "system");
  return (
    <label className="theme-select">
      <span className="sr-only">Color theme</span>
      <select
        value={theme}
        onChange={(event) => {
          const preference = event.target.value as Theme;
          applyTheme(preference);
          try {
            localStorage.setItem(storageKey, preference);
          } catch {}
          window.dispatchEvent(new Event(eventName));
        }}
      >
        {preferences.map((option) => (
          <option key={option} value={option}>
            {option[0].toUpperCase() + option.slice(1)}
          </option>
        ))}
      </select>
    </label>
  );
}
