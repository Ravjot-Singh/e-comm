import { useCallback, useSyncExternalStore } from "react";

/** Theme preference: "light" | "dark" | "system". Stored in localStorage under "theme". */
const STORAGE_KEY = "theme";
const THEME_NAMES = { light: "commn-light", dark: "commn-dark" };
const DARK_QUERY = "(prefers-color-scheme: dark)";

const listeners = new Set();

function readPreference() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function systemIsDark() {
  return typeof window !== "undefined" && window.matchMedia(DARK_QUERY).matches;
}

function applyPreference(pref) {
  const root = document.documentElement;
  if (pref === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", THEME_NAMES[pref]);
}

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(listener) {
  listeners.add(listener);
  const mql = window.matchMedia(DARK_QUERY);
  mql.addEventListener("change", listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    mql.removeEventListener("change", listener);
    window.removeEventListener("storage", listener);
  };
}

/** Snapshot packs preference + system state into one primitive so React can compare it. */
function getSnapshot() {
  return `${readPreference()}|${systemIsDark() ? "dark" : "light"}`;
}

let transitionTimer;

export function useTheme() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "system|light");
  const [theme, system] = snapshot.split("|");
  const resolvedTheme = theme === "system" ? system : theme;

  const setTheme = useCallback((next) => {
    const root = document.documentElement;
    root.classList.add("theme-transition");
    clearTimeout(transitionTimer);
    transitionTimer = setTimeout(() => root.classList.remove("theme-transition"), 350);

    try {
      if (next === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage unavailable: still apply for this page view */
    }
    applyPreference(next);
    notify();
  }, []);

  return { theme, setTheme, resolvedTheme };
}
