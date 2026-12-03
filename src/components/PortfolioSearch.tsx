"use client";

import {
  ArrowUpRight, ChevronRight, Download, Github, Keyboard, Linkedin, Moon, Search, X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { resume } from "@/data/profile";

type CommandLabel = {
  label: string;
  icon: ReactNode;
  keywords?: string;
};

export type SectionSearchLink = CommandLabel & { href: string };

type LinkCommand = SectionSearchLink & { download?: string; external?: boolean };
type Command = LinkCommand | (CommandLabel & { run: () => void; shortcut?: string; pressed?: boolean });

const links: LinkCommand[] = [
  { label: "Download resume", href: resume.href, download: resume.filename, icon: <Download size={17} aria-hidden="true" />, keywords: "cv pdf" },
  { label: "GitHub profile", href: "https://github.com/rashmiofficial45", external: true, icon: <Github size={17} aria-hidden="true" /> },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/rashmi-ranjan-parija/", external: true, icon: <Linkedin size={17} aria-hidden="true" /> },
];

function normalizeSearch(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function searchRank(command: CommandLabel, query: string, terms: string[]) {
  const label = normalizeSearch(command.label);
  if (label === query) return 5;
  if (label.startsWith(query)) return 4;

  const labelWords = label.split(/\s+/);
  const keywords = normalizeSearch(command.keywords ?? "").split(/\s+/);
  return Math.min(...terms.map(term => {
    if (labelWords.some(word => word.startsWith(term))) return 3;
    if (term.length >= 3 && label.includes(term)) return 2;
    if (keywords.some(word => word.startsWith(term))) return 1;
    if (term.length >= 3 && keywords.some(word => word.includes(term))) return 0.5;
    return 0;
  }));
}

type PortfolioSearchProps = {
  sectionLinks: SectionSearchLink[];
  onToggleTheme: () => void;
  shortcutEnabled: boolean;
  onToggleShortcut: () => void;
};

export default function PortfolioSearch({ sectionLinks, onToggleTheme, shortcutEnabled, onToggleShortcut }: PortfolioSearchProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const searchText = normalizeSearch(query).replace(/\s+/g, " ");
  const groups: { title: string; commands: Command[] }[] = [
    { title: "Jump to", commands: sectionLinks },
    { title: "Links", commands: links },
    {
      title: "Preferences",
      commands: [
        { label: "Switch theme", icon: <Moon size={17} aria-hidden="true" />, keywords: "appearance dark light mode", run: onToggleTheme, shortcut: shortcutEnabled ? "D" : undefined },
        { label: "Single-key theme shortcut", icon: <Keyboard size={17} aria-hidden="true" />, keywords: "enable disable keyboard hotkeys", run: onToggleShortcut, pressed: shortcutEnabled },
      ],
    },
  ];
  const terms = searchText.split(" ");
  const matches = searchText ? groups
    .flatMap(({ commands }) => commands)
    .map(command => ({ command, rank: searchRank(command, searchText, terms) }))
    .filter(({ rank }) => rank > 0)
    .sort((first, second) => second.rank - first.rank)
    .map(({ command }) => command) : [];
  const results = searchText ? (matches.length ? [{ title: "Search results", commands: matches }] : []) : groups;

  const toggleSearch = useCallback(() => {
    const panel = dialog.current;
    if (!panel) return;

    if (panel.open) {
      panel.close();
      return;
    }

    panel.showModal();
    panel.querySelector(".search-results")?.scrollTo(0, 0);
    input.current?.focus();
  }, []);

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey &&
        !event.isComposing && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!event.repeat) toggleSearch();
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, [toggleSearch]);

  function handleNavigation(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Escape") {
      event.preventDefault();
      event.currentTarget.close();
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    const choices = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(".search-result"));
    if (!choices.length) return;

    event.preventDefault();
    const index = choices.findIndex(choice => choice === document.activeElement);
    const next = event.key === "ArrowDown" ? (index + 1) % choices.length : index < 0 ? choices.length - 1 : index - 1;
    (choices[next] ?? input.current)?.focus();
  }

  return (
    <>
      <button
        className="search-trigger"
        type="button"
        aria-haspopup="dialog"
        aria-label="Search portfolio"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={toggleSearch}
      >
        <Search size={16} aria-hidden="true" />
        <span>Search</span>
        <kbd>⌘ K</kbd>
      </button>

      <dialog
        ref={dialog}
        className="search-dialog"
        aria-label="Search portfolio"
        onClose={() => setQuery("")}
        onKeyDown={handleNavigation}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <form
          className="search-form"
          onSubmit={(event) => {
            event.preventDefault();
            dialog.current?.querySelector<HTMLElement>(".search-result")?.click();
          }}
        >
          <div className="search-field">
            <Search size={18} aria-hidden="true" />
            <input
              ref={input}
              type="search"
              aria-label="Find a section or command"
              placeholder="Find a section or command…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                dialog.current?.querySelector(".search-results")?.scrollTo(0, 0);
              }}
            />
          </div>
          <button type="button" className="search-close" aria-label="Close search" onClick={() => dialog.current?.close()}>
            <X size={17} aria-hidden="true" />
          </button>
        </form>

        <div className="search-results">
          {results.map(({ title, commands }) => (
            <div key={title} className="command-group">
              <h2>{title}</h2>
              <ul aria-label={title}>
                {commands.map((command) => {
                  const label = <>{command.icon}<span>{command.label}</span></>;

                  return (
                    <li key={"href" in command ? command.href : command.label}>
                      {"href" in command ? (
                        <a
                          className="search-result"
                          href={command.href}
                          download={command.download}
                          target={command.external ? "_blank" : undefined}
                          rel={command.external ? "noopener" : undefined}
                          onClick={() => dialog.current?.close()}
                        >
                          {label}
                          {command.download ? <Download size={14} aria-hidden="true" /> :
                            command.external ? <ArrowUpRight size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
                        </a>
                      ) : (
                        <button
                          className="search-result"
                          type="button"
                          aria-pressed={command.pressed}
                          onClick={() => {
                            if (command.pressed === undefined) dialog.current?.close();
                            command.run();
                          }}
                        >
                          {label}
                          {command.shortcut && <kbd>{command.shortcut}</kbd>}
                          {command.pressed !== undefined && (
                            <span className="command-state" aria-hidden="true">{command.pressed ? "On" : "Off"}</span>
                          )}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {!results.length && <p className="search-empty" role="status">No matching commands.</p>}
        </div>

        <div className="command-footer" aria-hidden="true">
          <span><kbd>↑</kbd> <kbd>↓</kbd> Move</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>Esc</kbd> <kbd>⌘ K</kbd> Close</span>
        </div>
      </dialog>
    </>
  );
}
