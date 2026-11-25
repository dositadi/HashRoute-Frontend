// Runs before first paint (classic script in index.html) so the saved theme never flashes.
try {
  const theme = localStorage.getItem("hr-theme");
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {
  // Storage blocked (private mode, sandbox): fall back to the OS setting.
}
