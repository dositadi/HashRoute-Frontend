import { useState } from "react";
import { applyTheme, readTheme, type ThemeChoice } from "@/shared/lib/theme";
import { Segmented } from "../primitives/Segmented";

const OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const satisfies readonly { value: ThemeChoice; label: string }[];

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<ThemeChoice>(readTheme);
  return (
    <Segmented
      label="Theme"
      options={OPTIONS}
      value={theme}
      onChange={(next) => {
        applyTheme(next);
        setTheme(next);
      }}
      {...(className ? { className } : {})}
    />
  );
}
