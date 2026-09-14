# A serviço do museu — a history

A documentary account of this repository, assembled from its 87 commits between
29 July and 26 August 2026. Every claim below is traceable to a commit hash.

---

## Prologue: what the site was for

The repository opens with `1760bb9`, **29 July 2026, 10:58 BRT** — a bare
`.gitignore` and a one-line README, pushed under the account `amarelodandara`.
Empty scaffolding.

The project actually begins about half a day later with `ad2bcca`, titled
`hello world`, which is not a hello world at all: 22,951 lines, the largest
commit in the repository's life. Its message states the brief in two sentences
that govern everything that follows.

> the public-facing companion to Nicoly and Letícia's TCC (UEMG, orientação de
> Simone Souza), whose two jobs are (1) make the 7000-word academic pre-project
> readable by a layperson and (2) work as a credibility artifact to recruit Belo
> Horizonte museum workers as research contacts.

Two jobs, and they pull in different directions for the next month. Job one
wants a beautiful, complete reading experience. Job two wants a page that a
museum's education coordinator opens on a phone, believes, and answers. Almost
every large decision in this history is job two winning an argument against job
one.

Worth noting the timeline: the structured data added much later (`c5651c0`)
records the defence date as **2 July 2026**. The research was already defended
when this repository started. The site is not a presentation of finished work —
it is recruitment for the field work that comes next, "field work in the second
half of 2026" (`97dc649`).

### The starting stack

- Next.js 16.2.12, App Router, Turbopack, React 19.2.4
- TypeScript, Tailwind v4
- `next-intl` for PT-BR (default) and EN, `localePrefix: "as-needed"`
- MDX pipeline via `@next/mdx`
- Deliberately placeholder design tokens — "no font/color decisions have been
  made yet, by request; this is structure only"

One finding in that first commit sets the repository's investigative tone, and
it is the reason `AGENTS.md` exists:

> Next.js 16 deprecated `middleware.ts` in favor of `proxy.ts`. next-intl's
> `createMiddleware` is wired up from `src/proxy.ts` as `proxy`, **confirmed
> actually running via the dev server's per-request timing breakdown rather than
> assumed from prior knowledge.**

---

## Act I — The bite-sized plan (29–30 July)

Work was organised into numbered "Bites" against a plan in `references/`.

**Bite 0** was the stack above. **Bites 1 and 2** (`e2b44c6`) built the reading
apparatus — `Sidenote`, `GlossaryTerm`, `Outline`, `Figure`, `Stat`, `TodoNote` —
and ported the real digest draft into MDX. The commit records a policy that
holds for the whole project: genuine data gaps (the MG museum count, the
national free-entry percentage) were flagged with **visible `TodoNote`s
"instead of inventing numbers."**

Then, immediately, the project's defining tool arrives.

### The feedback loop: Agentation

`8dcea07` and `b384328` install the Agentation visual-annotation toolbar, mounted
dev-only, wired through an MCP server — "so Nicoly can leave visual annotations
directly on the running site instead of describing UI feedback in prose."

This is the mechanism behind most of what follows. Commit messages from here on
routinely cite "the annotation rounds" (`19c6136`), "two rounds of annotation
feedback on the digest's figures" (`829d2f9`), "six smaller notes from the page"
(`f5849e8`). The project's design direction was not specified up front; it was
pointed at, on the running page, and then argued about in commit messages.

The very next commit, `d0ca2d7`, is the first product of that loop. It also
contains a small confession: the body font was "previously hardcoded to Arial
and never actually applied." It becomes Neuton. Lato joins for anything that
labels rather than says — a distinction the project keeps for a month.

**Bites 3 through 6** land fast:

- `0ee7991` — IBRAM Anexo screenshots extracted from the TCC PDF into a
  depth-stacked `DocumentPile`; Figuras 2–4 rebuilt as coded components on a
  palette "validated for CVD separation"; the `/panorama` Venn route.
- `3f82c94` — the four-stat outreach graphic (223 / 61,5% / 87% / 68,3%) built
  "per the pitch's cold-email artifact spec", per-route OG images, `ShareLink`.
- `c9da321` — manifest/robots/sitemap, a localized 404 whose copy names the path
  you mistyped, a Resend-backed contact form that "degrades to a mailto fallback
  while `RESEND_API_KEY` is unset", and a bibliography shelf.

By `556e158` all six bites are checked off. Then `39d534f`: **"Document the
user-blocked walls in the Implementation Plan."** The build had run to the edge
of what could be decided without the researcher.

---

## Act II — The visual pass (30–31 July)

This is where the site acquires its argument about itself. Three commits over
two days, each one long enough to read as an essay.

### Taking apart superlogical.com — `0abb872`

The commit opens by naming its source and its correction:

> all derived from taking apart superlogical.com's frame effect (which turns out
> to be Canvas 2D and CSS, not WebGL).

Three findings, each with the reasoning kept:

**Shadow tokens.** `--shadow-hairline`, `--shadow-inset-frame`, `--shadow-mat`,
`--shadow-float` replace Tailwind's defaults. The rule extracted: "depth comes
from pairing a 1px hairline with a second, barely-there blurred layer, every
layer under 6% alpha, rather than from one heavy shadow."

**A latent bug found by understanding, not by testing.** Each inset shadow rides
in its own absolutely-positioned overlay, because "an inset shadow paints above
the background but below its element's content, so an image would cover it."
Then: "The bibliography covers had this latent bug too: the shadow showed
through the transparent placeholders but **would have vanished behind real cover
art**." A bug that had not manifested yet, fixed because the mechanism was
understood.

**Film grain.** The SVG turbulence texture is replaced by a 128px raster tile of
per-pixel hash noise, `image-rendering: pixelated`. The size reduction is
argued, not assumed: "white noise has no spatial correlation, so the shorter
repeat period is invisible while the file is 16 KB instead of 40 KB."

And the **museum carousel** — a CSS-only marquee with four identical copies of
the track rather than two, "because one set is narrower than a desktop viewport,
which would open a gap at the right edge."

The commit ends on an ethical line that recurs later:

> credits are deliberately visible placeholders — titles use only text legible
> in each work, since **attributing real design work to a named person from a
> filename would be inventing a record.**

### Two CSS mechanisms, understood the hard way

`744acd0` inverts the page's layout ownership after discovering that
`overflow-x: clip` "clips at the element's own padding box — so it cut the
carousel back to the reading column and defeated the bleed it was meant to
enable." `main` becomes full-width with no padding; each section opts into the
reading column itself.

`aa0886c` moves the page gradient onto a wrapper div rather than `body`, because
"a background propagated from `body` to the canvas is positioned against the
root box, and `html` is `h-full` here, which would pin the stops to the viewport
instead of the document."

### The lamp — `c0a4156`

Dark mode was media-query-only, "so nothing about it could be switched." It
moves to `data-theme` on `<html>`, with a pre-paint inline script ("a deferred
script would run after the flash it exists to prevent"), a `@custom-variant dark`
so every existing `dark:` utility routes through the new rule, and the media
query retained as the no-JS fallback scoped to `:not([data-theme])`.

The toggle itself is a pendant lamp in a wooden frame, where "the moulding is
the button's border" and `overflow-hidden` is what contains the light — the cone
is drawn past the edges and clipped by the frame.

The same commit adds a dev-only palette bench with a subtle correctness note:
it "reads its baselines before replaying stored overrides — otherwise last
session's edits become this session's 'originals'."

### The search that is also a filter — `b27a897`

The digest's closing CTA. The design argument is stated once and never revisited:

> it searches before it asks for anything: the study covers a specific set of
> institutions, so **the search doubles as the filter**. A match gets a form that
> already knows which museum is meant, a miss gets told so plainly instead of
> writing a message that goes nowhere.

Matching is dependency-free (`lib/fuzzy.ts`) on an explicit cost argument — "the
list runs to tens of entries, not thousands, so a scan per keystroke costs
nothing and a search library would ship more bytes than the whole feature" — with
three non-overlapping scoring bands. `"mmm"` and `"minas metal"` both land on
Museu das Minas e do Metal; `"padaria do zé"` lands nowhere.

### The eight-times bug — `cbc2c03`

> The pill button was pasted into eight call sites, which is why none of them had
> press feedback, a hover transition, or a focus ring — fixing it meant fixing it
> eight times.

This is the origin of `ui/button.ts`. The same commit fixes overlays that "could
only animate in — React removed the node on close" by keeping them mounted and
switching on `data-open`, and introduces `DigestUnfold`. That last one has a
consequence the commit chases down honestly: the unfold's transform makes the
reading column a containing block for `position: fixed`, forcing every overlay
through a new `OverlayPortal` — "That surfaced a latent bug: the glossary panel
was `fixed` but positioned with document coordinates, so it hung a full scroll
position away from its term."

### The plane you can touch — `9cd8892`

The site's material metaphor completed:

> The page frames its images the way a museum does — sunk through a paper mat,
> below the surface being read. This adds the other end of that scale: controls
> that sit on top of it, the one plane you can actually touch.

Dark mode "inverts the mechanism rather than the values: cast shadow can't lift
anything off a near-black page, so height reads from the hairline brightening as
the control rises." Shadows crossfade on stacked pseudo-elements rather than
animating `box-shadow`, because "shadow is paint-stage, this is compositing, and
it interrupts cleanly when the pointer leaves mid-lift." **Inputs sink, buttons
rise.**

The hero shader (Paper Shaders' `GrainGradient`, added here) is deliberately
frozen: "a plate that animates unprompted competes with the text for attention
every second it's on screen." That decision gets reversed later, then given a
pause control (`2fa4b30`).

---

## Act III — Consolidation (6–9 August)

The pace changes. Fewer new things, more rebuilding of what exists.

`4866a93` kills the glossary page. The reasoning is a preview of the whole of
late August:

> The glossary page was unreachable — `/glossario` appeared in the sitemap and
> nowhere else in the UI. Rather than give it a link, it goes: eight terms read
> better in place, next to the sentence that raised them, than as a list nobody
> navigates to.

The mobile presentation becomes a Vaul drawer, adopted because its curve
`cubic-bezier(0.32, 0.72, 0, 1)` "is already `--ease-drawer` here, so the motion
needed no tuning."

The same commit performs the first execution. The museum carousel from `0abb872`
— its marquee, its cartelas, its four-copy track, its ethics of attribution —
had been **dead since `aa0886c`**: "built, styled, translated, imported nowhere."
It goes, with 8 MB of images. Roughly one week from careful construction to
deletion.

**7 August** is a cleanup day: seven commits untracking installed agent skills
(`44c6179` — "installed dependencies, not app source — same reasoning as
`node_modules`"), removing ten unused skills, renaming `messages/` to `content/`,
and deleting the `references/` folder that held the implementation plan and
source PDFs (`ea248d0`).

`35e8ff3` replaces "the site's scattered, drifting blue and gray hex tokens"
with two gamut-checked OKLCH scales. This one leaves a landmine: it deletes four
`--fig-*` tokens the planning-levels figure was still reading. Nobody notices
for eighteen days (see `9a39ea6`).

`f8b946b` moves component styling out of `globals.css` into Tailwind utility
strings and renames the shadow tokens into a depth vocabulary —
`--shadow-below` / `--shadow-high` / `--shadow-higher`. `8d7efa1` discovers the
404 page had never returned a real HTTP 404 status.

Then the repository goes quiet for eleven days.

---

## Act IV — Contact with production (20 August)

Three short branches, merged within the same minute at 17:24 (`c66258d`,
`e2b71bf`, `9365e08`). This is where branch-per-change becomes the working
pattern. All three are about the difference between a site that works and a site
that is live.

**`013da08` — English is dropped from routing.** Not deleted, dropped:

> The English digest is still a rough placeholder translation, so routing it
> would put a page we would rather not have read in front of readers.

Every English asset stays on disk; "restoring the locale and the `ContentEn`
import is the whole re-enable." Two knock-on bugs surface immediately from the
single-locale case: the locale switcher would have rendered a switch pointing at
the page you are already on, and its label branched on `=== "en"`, which stops
typechecking once `"en"` leaves the union.

**`2a503e8` — the near-miss.** The best piece of failure analysis in the
repository:

> The shared `onboarding@resend.dev` sender is only permitted to deliver to the
> address the Resend account is registered under; Resend 403s every other
> recipient. The recipient fallback pointed somewhere else, so a missing
> `CONTACT_TO_EMAIL` in production **would not have degraded to "delivered
> somewhere slightly wrong" — it would have failed every single message while the
> API key looked perfectly healthy.**

For a site whose entire purpose is receiving replies from museums, this was the
worst available failure: silent, total, and indistinguishable from nobody
writing in.

**`21e744d`** answers the long-standing `NEXT_PUBLIC_SITE_URL` TODO and replaces
it with the reason it matters: "a crawler or a WhatsApp link preview cannot fetch
an OG image from localhost."

---

## Act V — The great subtraction (24 August)

Fourteen commits, most of them between 16:12 and 16:27. This is the most
dramatic day in the history, and every commit in it deletes something built in
July.

### The form goes — `97dc649`

> The form was a mailbox with extra steps: it asked for a name, an email and a
> message, then sent exactly that to an inbox, and every field between the museum
> and us was one more reason to close the tab. Email, LinkedIn and Instagram are
> where these conversations already happen.

The Resend API route — debugged four days earlier in `2a503e8` — is deleted
along with the form component.

### The list is widened, and the silence explained — `7f635e9`

The sharpest observation about the audience in the whole repository:

> A museum that searches for itself and finds nothing was reading that as a
> verdict.

The list expands from a handful of museums to the Belo Horizonte cut of the
national register plus university and municipal collections, and the CTA now
states its source, its date, its blind spots, and a way to correct it. It also
addresses former museum workers, who "often see plainly what whoever is still
inside cannot say out loud."

### The digest is rewritten for its actual reader — `295ab1a`

> The digest was written the way the dossier is written — definitions first,
> bibliography, Tufte's principles, a section on our own training. **That reads as
> a defence to a board.** It is going to museum staff, who need to recognise their
> Tuesday morning in it and see what taking part costs them.

Same argument, **1208 words down to 524**. Adds "what a museum gets back, which
neither version had, and cuts what only mattered to a committee."

### Internationalisation is deleted — `f1c5f3a`

> English was never going to ship. The digest exists in Portuguese, the research
> is in Belo Horizonte, and the English MDX has been an unrouted machine
> translation on disk for months — so the whole apparatus was carrying a locale
> that has no reader.

Out: `next-intl`, the `[locale]` segment, the catch-all, the routing middleware
(`src/proxy.ts` — the very file the first commit verified so carefully), the
locale switcher, every English file. In: `lib/copy.tsx`, 60-odd lines with "the
same `t("key")` / `t.rich()` shape the call sites already used, so the pages
change by an import." 1,689 lines of churn to remove a dependency.

### And the rest, in twenty minutes

- `70d755b` — one data figure replaces several, and becomes the link preview,
  "because a bar survives a WhatsApp thumbnail and a paragraph does not, and 52%
  is the number that earns the click." Two `next/og` traps recorded: a bare
  number as a JSX child "kills the renderer with an empty reply and no error
  page," and `next/og` has no SVG layout engine.
- `07f50c2` — the collaborate nudge becomes a top banner. "Agora não" is removed:
  "A strip at the edge of the page isn't covering what someone is reading, so the
  way past it is to keep reading."
- `1ac437e` — `/panorama`, `/colaborar`, `/design-lab` and `/shadow-lab` all
  deleted. "URLs with no link into them: reachable only by typing the path." The
  two figures they carried move into the digest. **"the labs have done their job
  — the button tiers they were arguing about are settled in `ui/button.ts`."**
- `7ad7b3e` — `Stat`, `TodoNote`, `TuftePrinciples`, the blockquote mapping.
  "the principles figure was design theory talking to designers, and the todo
  note was an internal gap in the data that has no business on a page we send to
  museums."
- `f6f1d93` — dead API surface: unused button variants, the `lg` size, the whole
  `surface` option, `ShareLink`'s `hash` prop, the theme toggle's `wood` variant
  ("a lamp in gilt moulding that only the design lab ever mounted").
- `bafae7e` — the anti-slop oxlint plugin, fifteen rules at error. **Eight
  findings, "all fixed rather than silenced."** The two assertions that had to
  stay carry `SAFETY` comments explaining why.
- `19c6136` — figures rebuilt, and the PNG export's font bug found: "a serialized
  SVG handed to `new Image()` is an isolated document with no access to the
  page's stylesheets," so every export had been rendering in a system face. Also
  deletes the document pile, the Gantt, the bibliography carousel, the word-count
  bars and the outreach graphic — all of Bites 3–5.

### The first reversal — `b6e347b`

Three minutes after `19c6136`:

> The previous commit moved the audience card's export actions and the panorama
> Venn out of the margin column entirely. **That was more than the problem asked
> for**: the two-column layout is wanted wherever there is room for it, and only
> the single-column case needed attention.

By the end of 24 August the site has one route.

---

## Act VI — The day of things that were never true (25 August)

Twenty-seven commits, the busiest day in the repository. Five land at 14:48
together. The theme running through nearly all of them: features that had been
shipped, reviewed and looked at for weeks, and had never once worked.

**`9936235` — every overlay on the site was a plain crossfade.**

> Seven arbitrary transition lists named `transform`, but the movement is written
> with `scale-*` and `translate-*`, which Tailwind emits as the separate `scale`
> and `translate` CSS properties. A transition naming `transform` covers neither.

Every sliding, scaling, growing overlay the project had designed — the glossary
panel scaling out of its term, the sheet sliding up, the banner sliding down —
had only ever faded.

**`efe1d92` — both PNG export buttons had never produced a file.** "no file, no
dialog, no error, no console message." The cause is a quoting collision:
`next/font` computes to a double-quoted family list, substituted into an
attribute that is itself double-quoted —

```
font-family=""Inter", "Inter Fallback", sans-serif"
```

— which is malformed XML, so the browser refuses to decode it and `image.onerror`
fires. "Nothing was listening for it — only `onload` was wired — so execution
simply stopped." The commit's closing line: **"The silence is what hid this for
so long."**

**`c03c1a9` — `--sidenote-highlight` was referenced in four places and defined
nowhere.** An unresolvable custom property is invalid at computed-value time, so
pressing a sidenote marker "*greyed the note down* rather than picking it out,
which is the opposite of the intent."

**`8956652` — a dismissed share sheet was treated as a broken one.** Cancelling
the native share sheet copied the link to your clipboard anyway and flashed
"Link copiado!" at you, "because a dismissal rejects, and the `catch` treated
every rejection as a failure worth falling back from."

**`9a39ea6` — the digest was unreadable without JavaScript.** Four failures of
the same kind, one severe:

> The digest column's *resting* state was folded 37.5% into its own right margin
> with every sidenote and margin figure invisible, released only once an
> `IntersectionObserver` fired. A reader without script read the whole digest that
> way.

And: "Two of the digest's three definitions of 'museum' were not on the page at
all." This is also the commit that finds the eighteen-day-old landmine from the
OKLCH rebuild — the planning figure "reached for four `--fig-*` tokens the OKLCH
rebuild had deleted, so every fill was transparent... three levels drawn
identically, **which is the one thing the figure exists not to say.**"

**`20752d1` — two dialogues claimed `aria-modal="true"` and implemented none of
it.** No focus trap, no scroll lock, no focus move, no focus return. "A screen-
reader reader was told the rest of the page was inert while they could still tab
straight into it." Also in that commit: a malformed URL escape (`/a%E0%A4`)
turned the 404 page into the framework's crash screen, because
`decodeURIComponent` throws during render in a Client Component with no error
boundary above it.

**`01c9277` — Escape destroyed a found match.** The comment in the code argued
for clearing the search on Escape, and the commit takes the argument apart:
"that reasoning does not survive a successful one: a reader who had found their
museum, opened the card and was reading the terms lost the match, the card and
everything they had typed, with no undo."

### The nudge — nine commits about one small card

The collaborate nudge is the most-revised element in the project, and its
history is a compressed version of the whole repository's method.

| Commit | Change |
| --- | --- |
| `1cc755a` (6 Aug) | Born, as a popover in the hero |
| `07f50c2` (24 Aug) | Becomes a full-width top banner with a mobile marquee — a popover "is the wrong place for something that arrives a minute in" |
| `9a29e0a` | Floated, and stopped from sitting on the lamp |
| `f5849e8` | Arrives after 3 seconds instead of 60; entrance retuned — 320ms in on the drawer curve, 180ms out, because "it appears unasked-for, so it should settle rather than snap, while a dismissal is the reader's own action" |
| `0b53460` | `sessionStorage` seen-flag was burned on the first load of a tab, making the card impossible to develop against |
| `f64b81f` | The flag is deleted entirely: "the card is a small inset thing that covers nothing and closes on an X, so being offered it again costs a reader one press, while the flag cost the researcher every reader who arrived, glanced away and came back" |
| `d1ccc18` | Sized by its content; the marquee goes with it |
| `e7427e5`, `ca85290` | A real one-column layout for phones |
| `774c1a8` (26 Aug) | Two CSS mechanisms diagnosed at once — `left-1/2` + translate measured `fit-content` against half the viewport, and `text-balance` inside a shrunk flex item "sets two short even lines in a box still as wide as the text first asked for" |

The last of these also settles a recurring accessibility rule: one dismissal
control, not two hidden at each other's breakpoints, so "the accessibility tree
carries exactly one of them at every width."

### The second reversal — `5d9c20a`

Two minutes after `e7427e5`:

> Removed in the previous commit on a misread: the note asked for a line to come
> out and the whole paragraph went with it.

Nine lines restored. The commit is kept in the history rather than amended away.

### The digest is rewritten a second time — `ef1d2bf`, and annotated — `1b6a853`

`ef1d2bf` restructures the argument itself — "from the definition of a museum as
a service, to the claim that any service can be measured, to service design as
the thing that answers 'and what do you do when the answer is bad'" — and moves
the figures inside the section they illustrate.

`1b6a853` fixes the typos and finds a silent failure mode in the glossary:
`GlossaryTerm` falls back to rendering its children when an id misses, "so the
term came out as plain unmarked text — no underline, no definition, no error."

It also contains the most honest line in the repository, in bold, in the commit
message:

> **The attribution is a draft and needs checking against the pre-project's
> bibliography** — the reference list could not be read out of
> `public/academic.pdf`, whose text is in subset-encoded fonts, so this names the
> book from the claim rather than from the source.

### Figures become artifacts — `ea106f8`, `3bd1a10`

`ea106f8` makes the two exportable figures turn over with the theme, but forces
the **export** to resolve against a light-context probe regardless of the
reader's theme: "A PNG exported from the dark theme and one exported from the
light would otherwise be two different pictures of the same number, and the
drawing is meant to be a print."

`3bd1a10` gives each figure its own page, because "Compartilhar dado" was passing
on the site rather than the figure, and "a crawler asked for `/#audiencia`
fetches `/`". Each figure is now maintained as **three separate adaptations** —
the on-page SVG, the `next/og` preview card rebuilt in flexbox, and the PNG
export — a cost the commit states plainly rather than hides.

### Provenance — `f2c8464`, `c5651c0`

`f2c8464` adds canonicals, a `ScholarlyArticle` JSON-LD block, and turns the
README from a single line into a front door. `c5651c0` splits the licence along
the seam that matters:

> Two things live in this repository and they do not share a licence. The code is
> MIT... What that file cannot say is what it does *not* cover — the research
> text, the figures, the academic PDF and the portraits of three people are the
> authors' and the sitters', all rights reserved.

It adds the defence date, 2 July 2026, and deliberately adds no `license` field
to the article: "declaring it on the article would be claiming the wrong one
about the work itself."

### The audit — `2fa4b30`, 21:44

The last commit of the day, against the Web Interface Guidelines, framed as a
question of honesty rather than compliance:

> An audit... turned up a set of promises the interface was making and not
> keeping.

The glossary popover stops claiming to be a dialogue rather than growing a focus
trap it does not want. A skip link, `color-scheme`, `touch-action: manipulation`,
`overscroll-behavior: contain`, safe-area insets, live regions on the share and
export buttons, `scroll-margin-top` on anchor targets, `translate="no"` on
product names. The hero wave gets a real pause control — "Stopping it was a hover
interaction, which is no interaction at all from a keyboard or a phone." The nav
mark becomes a link home, "which is both the fix and the thing a reader arriving
on a figure page tries first." And the museum search writes its match to the
address bar, "so 'we're in the study' is a link somebody can send."

---

## Act VII — Shipping (26 August)

`f1cc565` fits the landing page on a phone: three type sizes that scaled down
from desktop now scale up from mobile, and the contributor row that "wrapped onto
two rows and pushed everything below the fold" at 375px.

`a44ffb6` is the one commit written in a completely different voice — a Vercel
bot PR (`#1`) installing Web Analytics, with checkmarks and a "Next Steps"
section. It is the only commit in the repository that reports on itself instead
of arguing.

`d0ac07c` is the third and final reversal, and it draws a careful line:

> Removing the counts was not what was asked for. The calculation was: the
> digest's number came from reading `src/content/index.mdx` off `process.cwd()`
> and counting the words at build time, which put a filesystem read on a render
> path to state a number that had already stopped tracking the prose. **That part
> stays gone.** The numbers themselves are what a reader chooses between the two
> buttons with, so they are back as plain literals — 500 for the digest, 7.000 for
> the academic PDF.

The 500 keeps its accent blue, "which is what says which of the two the page
would rather you read." Job one and job two of the original brief, resolved into
a colour choice on a single number.

The history ends at `c6fde7e`, merging the analytics bot's work into the audit
branch.

---

## What the history is actually about

**Subtraction as the main activity.** The site was largest around 31 July and has
been shrinking since. Deleted after being built with care: the museum carousel
and 8 MB of images, the document pile, the Gantt chart, the bibliography shelf,
the outreach graphic, the word-count bars, the glossary page, the contact form
and its API route, four routes, the entire i18n layer, and about half the MDX
component set. The digest itself went 1,739 words → 839 → 597. Every one of
those deletions cites the same reason in different words: it served the authors,
not the museum worker reading it.

**Deletion criteria, stated repeatedly.** "Reachable only by typing the path"
(`1ac437e`). "Built, styled, translated, imported nowhere" (`4866a93`). "Design
theory talking to designers" (`7ad7b3e`). "A locale that has no reader"
(`f1c5f3a`). "An internal gap in the data that has no business on a page we send
to museums" (`7ad7b3e`).

**Silence is the enemy.** The recurring class of bug is not the crash but the
thing that fails without saying so: an export with no `onerror` handler
(`efe1d92`), an undefined custom property that degrades to plausible-looking
grey (`c03c1a9`), a glossary term that renders as plain text when its id misses
(`1b6a853`), a transition that names the wrong property and just fades
(`9936235`), an email API that 403s while looking healthy (`2a503e8`).

**Reasoning is preserved, not just decisions.** The commit messages carry
mechanism — why `overflow-x: clip` clips at the padding box, why an inset shadow
needs its own overlay, why premultiplied alpha matters when resampling a
dithered mark (`6eef6a9`), why `useSyncExternalStore` beats an effect for reading
the year and the URL (`47d266d`, `2fa4b30`). This is the artifact's second life:
the repository is legible without the sessions that produced it.

**Three explicit reversals, all kept.** `b6e347b` ("more than the problem asked
for"), `5d9c20a` ("removed on a misread"), `d0ac07c` ("not what was asked for").
Each separates the part of the previous change that was right from the part that
overreached, and keeps the right part.

**The brief never moved.** The two jobs stated on day one — make it readable, make
it credible enough to answer — decide every large call in the record.

---

## The numbers

| | |
| --- | --- |
| First commit | `1760bb9`, 29 July 2026, 10:58 BRT (scaffolding) |
| First real commit | `ad2bcca`, 29 July 2026 — 22,951 lines |
| Last commit | `c6fde7e`, 26 August 2026 |
| Span | 29 days |
| Commits | 87, across 10 active days |
| Busiest day | 25 August — 27 commits |
| Tracked files today | 108 (57 under `src/`) |
| Routes today | 3 — `/`, `/figuras/[slug]`, `404` |
| Digest length | 1,739 → 839 → 597 → 635 words |
| Dependency added and removed | `next-intl` (`ad2bcca` → `f1c5f3a`) |
| Model co-authorship | Opus 5 ×53, Sonnet 5 ×18, Fable 5 ×5 |

The site is live at [servico-museu.vercel.app](https://servico-museu.vercel.app),
in Portuguese, as one page, waiting for a museum to search for itself and find
that it is in the study.
