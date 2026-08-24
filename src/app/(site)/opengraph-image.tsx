import { ImageResponse } from "next/og";
import { figurePalette } from "@/lib/figure-palette";

export const alt =
  "52% de quem não frequenta museus acha o museu monótono — A serviço do museu";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The link preview is the digest's one data figure, not a title slide: two
 * bars from the Oi Futuro/Consumoteca survey, big enough to read as a
 * WhatsApp thumbnail. Mirrors `components/audience-verdict.tsx` — same
 * numbers, same 8px-per-point scale, redrawn in flexbox because `next/og`
 * has no SVG layout engine. Keep the two in step.
 *
 * Every interpolated value here is a string on purpose: a bare number as a
 * JSX child (`{bar.percent}%`) kills the renderer outright — the request
 * dies with an empty reply and no error page.
 */
const COPY = {
  eyebrow: "Entre quem não frequenta museus com regularidade",
  title: "A serviço do museu",
  source: "Instituto Oi Futuro + Consumoteca, 2019",
} as const;

/** 8px of bar per percentage point, shared by both rows. */
const SCALE = 8;

const BARS = [
  {
    percent: 52,
    label: "acham o museu monótono",
    color: figurePalette.magenta,
  },
  {
    percent: 20,
    label: "acham o museu divertido",
    color: figurePalette.yellow,
  },
];

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: figurePalette.surface,
          color: figurePalette.ink,
          padding: 24,
        }}
      >
        {/* Picture-frame motif around the whole card. */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            border: `10px solid ${figurePalette.ink}`,
            backgroundColor: figurePalette.card,
            padding: "56px 64px",
          }}
        >
          <div style={{ fontSize: 30, opacity: 0.75 }}>{COPY.eyebrow}</div>

          <div
            style={{ display: "flex", flexDirection: "column", marginTop: 40 }}
          >
            {BARS.map((bar) => (
              <div
                key={bar.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    width: 190,
                    marginRight: 16,
                    fontSize: 88,
                    fontWeight: 700,
                    color: bar.color,
                  }}
                >
                  {`${bar.percent}%`}
                </div>
                <div
                  style={{
                    width: bar.percent * SCALE,
                    height: 60,
                    backgroundColor: bar.color,
                  }}
                />
                <div
                  style={{
                    marginLeft: 24,
                    fontSize: 28,
                    whiteSpace: "nowrap",
                  }}
                >
                  {bar.label}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 24,
              fontSize: 22,
            }}
          >
            <div style={{ opacity: 0.75 }}>{COPY.source}</div>
            <div style={{ fontWeight: 700 }}>{COPY.title}</div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
