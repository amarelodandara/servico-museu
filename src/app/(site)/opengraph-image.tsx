import { ImageResponse } from "next/og";
import { copy } from "@/lib/copy";
import { figurePalette } from "@/lib/figure-palette";

export const alt =
  "52% das pessoas que frequentam museus esporadicamente acham museus monótonos — A serviço do museu";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The link preview is the digest's card, reset for landscape:
 * `components/audience-verdict.tsx` is 2:3 and this cannot be, because
 * previews are cropped to roughly 1.91:1. Same flush-left column, same
 * white ground, same rule about colour — the percentage and the clause it
 * lands on carry the accent, the setup around them is ink.
 *
 * Wording comes from `content/copy.json` through the same `copy()` lookup
 * the card uses, so the two cannot drift apart in a copy edit.
 *
 * Two things this file cannot do that the card can. `next/og` has no SVG
 * layout engine, so the column is rebuilt in flexbox — and it needs an
 * explicit `display: flex` on any element with more than one child. And it
 * has no access to the page's `next/font` faces, so this renders in its
 * built-in sans at one weight rather than in Inter: `fontWeight` is
 * ignored. Serving the real face means committing the font file and passing
 * it to `ImageResponse`.
 *
 * Every interpolated value is a string on purpose: a bare number as a JSX
 * child kills the renderer outright — the request dies with an empty reply
 * and no error page.
 */
export default function Image() {
  const t = copy("Audience");
  const leadLines = t("cardLead").split("\n");
  const statementLines = t("cardStatement").split("\n");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          backgroundColor: figurePalette.card,
          color: figurePalette.foreground,
          padding: "56px 72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", fontSize: 26 }}>
          {leadLines.map((line) => (
            <div key={line} style={{ lineHeight: 1.3 }}>
              {line}
            </div>
          ))}
        </div>

        <div
          style={{
            fontSize: 170,
            lineHeight: 1,
            marginTop: 18,
            color: figurePalette.accent,
          }}
        >
          {"52%"}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 40,
            marginTop: 18,
          }}
        >
          {statementLines.map((line) => (
            <div key={line} style={{ lineHeight: 1.3 }}>
              {line}
            </div>
          ))}
          <div style={{ lineHeight: 1.3, color: figurePalette.accent }}>
            {t("cardStatementAccent")}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
