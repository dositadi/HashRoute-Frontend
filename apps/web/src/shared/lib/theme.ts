/*
 * The manual theme choice. public/theme-init.js reads the same key before first paint, so a saved
 * choice never flashes. "system" means no choice: the OS setting (prefers-color-scheme) decides.
 */

export type ThemeChoice = "system" | "light" | "dark";

const KEY = "hr-theme";

export function readTheme(): ThemeChoice {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}

/** Applies instantly (no transition, §7) and remembers it when storage is available. */
export function applyTheme(choice: ThemeChoice): void {
  const root = document.documentElement;
  if (choice === "system") delete root.dataset.theme;
  else root.dataset.theme = choice;
  try {
    if (choice === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    // Storage blocked: the choice lasts until reload, which is still better than nothing.
  }
}
