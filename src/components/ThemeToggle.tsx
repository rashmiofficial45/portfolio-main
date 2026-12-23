import { Moon, Sun } from "lucide-react";
import { useId } from "react";

type ThemeToggleProps = {
  onToggle: () => void;
  shortcutEnabled: boolean;
};

export default function ThemeToggle({ onToggle, shortcutEnabled }: ThemeToggleProps) {
  // Keep the tooltip association unique when multiple theme controls share a page.
  const tooltipId = useId();

  return (
    <div className="theme-control">
      <button
        className="theme-toggle"
        type="button"
        aria-describedby={tooltipId}
        aria-keyshortcuts={shortcutEnabled ? "D" : undefined}
        onClick={onToggle}
      >
        <span className="theme-when-light">
          <Moon size={18} aria-hidden="true" />
          <span className="sr-only">Switch to dark theme</span>
        </span>
        <span className="theme-when-dark">
          <Sun size={18} aria-hidden="true" />
          <span className="sr-only">Switch to light theme</span>
        </span>
      </button>
      <span className="theme-shortcut" id={tooltipId} role="tooltip">
        {shortcutEnabled ? <>Press <kbd>D</kbd> to switch themes</> : "Theme shortcut is off"}
      </span>
    </div>
  );
}
