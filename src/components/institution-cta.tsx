"use client";

import { copy } from "@/lib/copy";
import {
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ContactChannels, CONTACT_EMAIL } from "@/components/contact-channels";
import { ResearchTimeline } from "@/components/research-timeline";
import { INSTITUTIONS, type Institution } from "@/content/institutions";
import { FIELD_CLASS, FIELD_MATCHED_CLASS } from "@/components/ui/field";
import { fuzzySearch, normalize } from "@/lib/fuzzy";

/**
 * The closing ask, sitting between the digest and the footer. The digest
 * ends by telling museum workers that the way to help is to take part —
 * this is where that becomes an action.
 *
 * Search first, contact second, and on purpose: the study covers a
 * specific set of institutions, so the search doubles as the filter.
 * Someone whose museum is in scope is told so before they write; someone
 * whose isn't is told that just as plainly, and still gets the same ways
 * to reach out — the answer changes, the door doesn't.
 *
 * The institution list is `content/institutions.ts` — the national
 * registry's Belo Horizonte entries as captured on a stated date, plus a
 * handful added by hand. Nothing here reads anything but names and aliases,
 * so re-capturing the registry is the whole migration.
 */

/** The query parameter a found museum is written to. See `SLUG_OF`. */
const SELECTED_PARAM = "museu";

/**
 * A museum's name in a form that survives a URL: the same normalisation the
 * search matches on — lowercased, unaccented, punctuation reduced — with
 * the spaces hyphenated.
 *
 * Derived rather than authored, so the list stays a list of names and
 * aliases and nothing has to remember to keep a second identifier in step.
 */
function slugOf(name: string): string {
  return normalize(name).replaceAll(" ", "-");
}

/**
 * The museum named in the address bar, if it names one.
 *
 * Read through `useSyncExternalStore` — the same shape as `CurrentYear` and
 * `OverlayPortal` — rather than in an effect that sets state on mount. The
 * server has no URL to read and renders as though there were no parameter;
 * React swaps in the client's answer itself, so the two agree by
 * construction instead of by a second render that corrects the first.
 *
 * There is nothing to subscribe to: the parameter is where the reader
 * arrived, and everything after arrival is driven by the search below.
 */
const noSubscription = () => () => {};
const readParam = () =>
  new URLSearchParams(window.location.search).get(SELECTED_PARAM);
const noParam = () => null;

export function InstitutionCta() {
  const t = copy("Cta");

  const arrivedWith = useSyncExternalStore(noSubscription, readParam, noParam);
  const arrivedAt = useMemo(
    () =>
      INSTITUTIONS.find(
        (institution) => slugOf(institution.name) === arrivedWith,
      ) ?? null,
    [arrivedWith],
  );

  /*
   * `null` and `undefined` both mean "the reader hasn't touched this yet",
   * which is what lets the parameter seed the field without being a second
   * source of truth the search has to keep fighting: until something is
   * typed or chosen, both fall through to whatever the URL arrived with.
   * The first keystroke takes over and the URL stops being consulted.
   */
  const [typed, setTyped] = useState<string | null>(null);
  const [chosen, setChosen] = useState<Institution | null | undefined>(
    undefined,
  );

  const query = typed ?? arrivedAt?.name ?? "";
  const selected = chosen === undefined ? arrivedAt : chosen;

  const [activeIndex, setActiveIndex] = useState(0);
  /* Not auto-opened on a failed search: someone who mistyped wants to try
     again, not read about where the list came from. Opening it for them
     would answer a question they haven't asked yet. */
  const [showWhy, setShowWhy] = useState(false);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(
    () =>
      fuzzySearch(query, INSTITUTIONS, (institution) => [
        institution.name,
        ...(institution.aliases ?? []),
      ]),
    [query],
  );

  /* Only treat a query as "no match" once it's substantial enough to mean
     something — one or two characters matching nothing is just typing. */
  const searched = normalize(query).length >= 3;
  const showNoMatch = searched && matches.length === 0 && !selected;
  const showList = !selected && matches.length > 0;

  /*
   * The found museum, in the address bar.
   *
   * A match is the one piece of state in this section worth carrying: it
   * is what someone forwards to a colleague — "we're in the study, look" —
   * and before this the link they sent opened an empty search field. So
   * the match is written to the URL and read back on arrival.
   *
   * `replaceState`, not `pushState`: the search is one control being
   * refined, not a sequence of pages, and pushing an entry per selection
   * would turn the browser's Back button into an undo for typing — a
   * reader trying to leave the site would have to press it once for every
   * museum they looked at.
   */
  const writeParam = (institution: Institution | null) => {
    const url = new URL(window.location.href);
    if (institution)
      url.searchParams.set(SELECTED_PARAM, slugOf(institution.name));
    else url.searchParams.delete(SELECTED_PARAM);
    history.replaceState(null, "", url);
  };

  const choose = (institution: Institution) => {
    setChosen(institution);
    setTyped(institution.name);
    writeParam(institution);
  };

  const reset = () => {
    setChosen(null);
    setTyped("");
    setActiveIndex(0);
    writeParam(null);
    inputRef.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      /* Escape means "start over" while the search is still failing —
         someone who mistyped wants to try again, which is the case the
         reset was written for. It does not mean that once a museum has been
         found: a reader with the card open and the terms half-read would
         lose the match, the card and everything they typed, with no undo.
         Clearing something that took effort to produce is not what a
         cancel key is for. */
      if (!selected) reset();
      return;
    }
    if (!showList) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % matches.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + matches.length) % matches.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const match = matches[Math.min(activeIndex, matches.length - 1)];
      if (match) choose(match.item);
    }
  };

  return (
    /* `id` is the landing invitation's destination; `tabIndex` is what lets
       the scroll land focus here, so a keyboard reader who follows it
       carries on from the search rather than from the top of the page. */
    <section
      id="colaborar"
      tabIndex={-1}
      aria-labelledby={`${listId}-title`}
      /* Wider than the digest's own column below `lg`. Once the two
         columns stack there is nothing in the margin to protect, and at
         10/12 plus the `px-6` gutter the measure was noticeably narrower
         than the reading column above it. */
      /* The section takes focus when the nudge's invitation lands the
         scroll here, so the suppressed outline needs a replacement — see
         the same pair on the digest column in `(site)/page.tsx`, including
         why this is the `outline` shorthand rather than Tailwind's scale. */
      className={
        "mx-auto w-11/12 scroll-mt-24 px-6 py-24 [outline:none] lg:w-10/12 " +
        "focus-visible:[outline:2px_solid_var(--accent)] focus-visible:[outline-offset:4px]"
      }
    >
      {/*
        Two columns from `lg` up: the terms of taking part on the left, the
        ask itself on the right. Stacked below that — and stacked in source
        order, so the ask comes second either way, after the reader knows
        what they'd be agreeing to.

        `items-start`: the right column changes height once a match opens
        the contact card, and centring the row would shift the aside up and
        down with it — pinning both to the top keeps that column still.
      */}
      <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-2 lg:gap-16">
        <aside className="flex flex-col gap-8 text-left text-sm">
          <div className="flex flex-col gap-8">
            {/* `text-balance` only where there is a second column to
                balance against. Stacked it evens out line lengths the
                reader never asked for, leaving short ragged lines with
                empty measure to their right. */}
            <p className="text-2xl leading-tight lg:text-balance">
              {t("readyTitle")}
              <br />
              <span className="text-[var(--accent)]">
                {t("readyHighlight")}
              </span>
            </p>
            {/* Hidden rather than reflowed below `lg`: the track is a
                fixed twelve-month scale with three overlapping bars on it,
                and there is no honest way to draw a year in a phone's
                width. The section reads without it. */}
            <div className="hidden lg:block">
              <ResearchTimeline />
            </div>
          </div>

          <div className="flex flex-col gap-4 text-lg text-balance">
            {/* Three quarters of the measure only where there *is* a
                second column to leave room for. Stacked, the narrowing is
                an indent with nothing beside it. */}
            <p className="w-full lg:w-3/4">{t("meetingIntro")}</p>

            {/* Sits with the terms rather than by the search, because it
                answers a question the search can't: the field asks which
                museum you work at, and someone who left one has no answer
                to give. Said here, before they get there. */}
            <p className="font-lato w-full text-sm text-neutral-600 lg:w-3/4 dark:text-neutral-400">
              {t("formerWorkers")}
            </p>
          </div>
        </aside>

        {/* Flush left at every width. It used to centre below `lg` and go
            left from there, which put the section's heading, its
            introduction and its search field on three different axes as
            soon as the two columns stacked. */}
        <div className="grid gap-6 text-left">
          <h2
            id={`${listId}-title`}
            className="text-3xl tracking-tight text-balance"
          >
            {t("title")}
          </h2>
          <p className="max-w-xl text-balance text-neutral-600 dark:text-neutral-400">
            {t("intro")}
          </p>

          <div className="w-full max-w-md text-left">
            <label
              id={`${listId}-input-label`}
              htmlFor={`${listId}-input`}
              className="font-lato text-sm"
            >
              {t("searchLabel")}
            </label>

            <div className="relative mt-1">
              <input
                id={`${listId}-input`}
                ref={inputRef}
                /* `search`, not `text`: it is one, and saying so is what
                   gets the reader a clear control in the field and a
                   "search" key instead of a "go" key on a phone. */
                type="search"
                enterKeyHint="search"
                /* A form control with no `name` is a control the browser
                   cannot describe to itself — nothing to restore on a
                   back-forward, nothing to label an autofill entry. It is
                   not submitted anywhere; that is not the only thing a
                   name is for. */
                name="museu"
                role="combobox"
                aria-expanded={showList}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={
                  showList ? `${listId}-option-${activeIndex}` : undefined
                }
                autoComplete="off"
                /* Museum names are proper nouns and half of them are not
                   in any dictionary — spellcheck underlines the whole
                   field in red and corrects nothing. */
                spellCheck={false}
                value={query}
                placeholder={t("searchPlaceholder")}
                onChange={(event) => {
                  setTyped(event.target.value);
                  setChosen(null);
                  setActiveIndex(0);
                  /* Typing over a match un-finds it, so the address bar
                     must not go on naming the museum the reader just
                     backspaced out of. */
                  if (selected) writeParam(null);
                }}
                onKeyDown={onKeyDown}
                className={selected ? FIELD_MATCHED_CLASS : FIELD_CLASS}
              />

              {/* The options are the listbox's own children. They used to
                  be buttons wrapped in list items, which puts a
                  non-option element between a listbox and its options —
                  some screen readers then report neither correctly. A
                  `div` rather than a `ul` for the same reason: the roles
                  are doing the work, and a list whose items are not `li`
                  is a list in name only. */}
              {showList && (
                <div
                  id={listId}
                  role="listbox"
                  aria-labelledby={`${listId}-input-label`}
                  className={
                    "absolute z-10 mt-1 w-full overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-higher)] dark:bg-neutral-900 " +
                    "transition-[opacity,translate] duration-150 ease-out " +
                    "starting:opacity-0 starting:-translate-y-1 motion-reduce:starting:translate-y-0"
                  }
                >
                  {matches.map((match, index) => (
                    <div
                      key={match.item.name}
                      id={`${listId}-option-${index}`}
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => choose(match.item)}
                      className={`font-lato block w-full cursor-pointer px-5 py-2 text-left text-sm transition-colors duration-100 ease-out ${
                        index === activeIndex
                          ? "bg-neutral-100 dark:bg-neutral-800"
                          : ""
                      }`}
                    >
                      {match.item.name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* The count of what the search turned up. `aria-live` on the
                message paragraph below only ever announced the failure and
                the match — a reader working through the list by keyboard
                was never told how long it was. */}
            <p className="sr-only" aria-live="polite">
              {showList
                ? t(
                    matches.length === 1 ? "resultCountOne" : "resultCountMany",
                    { count: matches.length },
                  )
                : ""}
            </p>

            <p aria-live="polite" className="mt-2 text-sm">
              {showNoMatch && (
                <span className="text-neutral-600 dark:text-neutral-400">
                  {t("noMatch")}{" "}
                  {/* Part of the sentence, not a control beside it. Someone
                      who fails to find their museum has exactly one question,
                      and it belongs at the end of the line that just told
                      them no — a button under the field would read as a
                      second, unrelated offer. Accent colour and an underline
                      carry it; the button element stays because it toggles
                      panel state rather than going anywhere. */}
                  <button
                    type="button"
                    onClick={() => setShowWhy((open) => !open)}
                    aria-expanded={showWhy}
                    aria-controls={`${listId}-why`}
                    className={
                      "text-[var(--accent)] underline decoration-[var(--accent)]/40 underline-offset-4 " +
                      "transition-[text-decoration-color] duration-150 ease-out hover:decoration-[var(--accent)] " +
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    }
                  >
                    {t("whyLink")}
                  </button>
                </span>
              )}
              {selected && (
                <span className="font-medium text-[var(--accent)]">
                  {t("matchTitle", { institution: selected.name })}
                </span>
              )}
            </p>

            {/* Outside the paragraph above because a panel isn't phrasing
                content — and gated on the no-match state as well as on its
                own toggle, so a stale open panel can't survive a search that
                afterwards succeeds. */}
            {showNoMatch && showWhy && (
              <div
                id={`${listId}-why`}
                className={
                  "font-lato mt-3 flex flex-col gap-2 rounded-lg bg-[var(--background-end)] px-4 py-3 text-sm text-neutral-600 dark:text-neutral-400 " +
                  "transition-[opacity,translate] duration-150 ease-out " +
                  "starting:opacity-0 starting:-translate-y-1 motion-reduce:starting:translate-y-0"
                }
              >
                <p>{t("whySource")}</p>
                <p>{t("whyScope")}</p>
                <p>{t("whyWrong", { email: CONTACT_EMAIL })}</p>
              </div>
            )}
          </div>

          {/* The card opens inside this column rather than under the whole
              section: it belongs to the search that produced it, and letting
              it span both columns would leave the terms on the left orphaned
              beside a full-width card.

              A match and only a match opens it. Out of scope is a real
              answer, and following it immediately with the terms of taking
              part would walk back the no it just gave — that reader gets the
              explanation instead, one line up. The match feedback above
              already covers the "found it" moment, so the card doesn't
              repeat it. */}
          {selected && (
            <div className="w-full max-w-md text-left">
              <div
                className={
                  "rounded-sm border border-neutral-200 bg-white px-8 py-8 text-left dark:border-neutral-800 dark:bg-neutral-900 " +
                  "transition-[opacity,scale] duration-[220ms] ease-out " +
                  "starting:opacity-0 starting:scale-[0.97] motion-reduce:starting:scale-100"
                }
                style={{ boxShadow: "var(--shadow-high)" }}
              >
                <p className="font-lato mt-1 mb-6 text-sm text-neutral-600 dark:text-neutral-400">
                  {t("matchIntro")}
                </p>

                <ContactChannels />
              </div>
            </div>
          )}

          {/* The card above is produced by a client-side search, so without
              script it can never open — and with it goes every way of
              reaching anyone, which is the one thing this section exists to
              do. The channels are shown unconditionally where nothing can
              search, and hidden again the moment something can, so the
              search keeps doubling as the scope filter for everyone else. */}
          <div className="contact-fallback w-full max-w-md text-left">
            <ContactChannels />
          </div>
        </div>
      </div>
    </section>
  );
}
