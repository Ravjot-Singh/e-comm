import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "../hooks/useTheme.js";

const OPTIONS = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "system", label: "System", Icon: MonitorIcon },
];

export function ThemeMenu() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const TriggerIcon = resolvedTheme === "dark" ? MoonIcon : SunIcon;

  function choose(value) {
    setTheme(value);
    // Close the CSS-focus dropdown after picking.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  return (
    <div className="dropdown dropdown-end">
      <button
        type="button"
        tabIndex={0}
        className="btn btn-ghost btn-square btn-sm md:btn-md"
        aria-label={`Theme: ${theme}`}
        title="Theme"
      >
        <TriggerIcon key={resolvedTheme} className="size-5 animate-pop" aria-hidden />
      </button>

      <ul
        tabIndex={0}
        role="menu"
        className="dropdown-content menu z-60 mt-2 w-40 rounded-box border border-base-300 bg-base-100 p-1.5 shadow-xl"
      >
        <li className="menu-title mono-label px-2 pb-1 pt-1 text-base-content/50">Theme</li>
        {OPTIONS.map(({ value, label, Icon }) => {
          const active = theme === value;
          return (
            <li key={value}>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => choose(value)}
                className={`gap-2.5 ${active ? "text-primary" : ""}`}
              >
                <Icon className="size-4" aria-hidden />
                <span className="flex-1">{label}</span>
                {active ? <CheckIcon className="size-4" aria-hidden /> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
