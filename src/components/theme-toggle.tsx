"use client";

import { copy } from "@/lib/copy";
import { useEffect, useState } from "react";

const THEME_STORAGE_KEY = "theme";

/**
 * The lamp, with the picture-frame conceit dropped entirely — square, no
 * frame, no fill, nothing but the light. It was a lamp in gilt moulding
 * first, then a white hairline, which read as a stray box on the light
 * page; that is what sent it the rest of the way to nothing.
 */
export function ThemeToggle() {
  const t = copy("Theme");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");

    /* Deferred a frame: the pre-paint script in the layout owns the initial
       attribute, so read it rather than racing it. */
    const frame = requestAnimationFrame(() => {
      const current = document.documentElement.dataset.theme;
      setTheme(current === "dark" ? "dark" : "light");
    });

    const follow = () => {
      if (window.localStorage.getItem(THEME_STORAGE_KEY)) return;
      const next = mql.matches ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      setTheme(next);
    };
    mql.addEventListener("change", follow);

    return () => {
      cancelAnimationFrame(frame);
      mql.removeEventListener("change", follow);
    };
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);

    /* Guarded, and last. A browser set to block site data throws here, and
       with the redraw behind it the page turned over while the lamp stayed
       drawn in the old theme — so the next press was computed from a stale
       reading and re-applied the theme the reader was already in. Losing
       the preference across reloads is the cost of blocking storage;
       losing the toggle is not. The pre-paint script in the layout guards
       its own read for the same reason. */
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Site data blocked — the theme still applies for this visit.
    }
  };

  const lit = theme === "light";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={lit ? t("switchToDark") : t("switchToLight")}
      title={lit ? t("switchToDark") : t("switchToLight")}
      className={`group rounded-[2px] transition-[border-color,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]`}
    >
      {/* `overflow-hidden` keeps the light inside the box however far the
          cone is drawn. The box is square and the 36x24 viewBox letterboxes
          itself: SVG's default `xMidYMid meet` fits the drawing to the width
          and centres it, so the lamp keeps its proportions instead of
          stretching. */}
      <span className="block h-7 w-7 overflow-hidden rounded-[1px]">
        <svg
          viewBox="0 0 36 24"
          className="h-full w-full"
          role="presentation"
          focusable="false"
        >
          <defs>
            <linearGradient id="lamp-ray" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffcc00" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#ffcc00" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ffcc00" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* No canvas fill — the page shows through, so the only colour in
              the frame is the light itself. */}
          {/* The cone only. A radial glow around the bulb sat here too and
              read as a second, competing light source rather than as spill
              from this one. */}
          <g className="opacity-100 transition-opacity duration-300 ease-out dark:opacity-0">
            <polygon points="14,11 22,11 33,24 3,24" fill="url(#lamp-ray)" />
          </g>

          <line
            x1="18"
            y1="0"
            x2="18"
            y2="5"
            strokeWidth="1"
            className="stroke-neutral-700 transition-colors duration-300 ease-out dark:stroke-neutral-500"
          />
          <path
            d="M13 10.5 L15.5 5 L20.5 5 L23 10.5 Z"
            className="fill-neutral-800 transition-colors duration-300 ease-out dark:fill-neutral-600"
          />
          <circle
            cx="18"
            cy="11.6"
            r="1.5"
            className="fill-[#ffcc00] transition-colors duration-300 ease-out dark:fill-neutral-700"
          />
        </svg>
      </span>
    </button>
  );
}
