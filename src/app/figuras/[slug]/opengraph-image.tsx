import { ImageResponse } from "next/og";
import { copy } from "@/lib/copy";
import { figureLight } from "@/lib/figure-palette";
import { FIGURE_SLUGS, findFigure } from "@/content/figures";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return FIGURE_SLUGS.map((slug) => ({ slug }));
}

/**
 * One alt for both, rather than a `generateImageMetadata` pair. The precise
 * description of each drawing is already on the page as its `description`,
 * which is what a reader's screen reader and a crawler both get; this is
 * the fallback for the image alone.
 */
export const alt = "Um dado da pesquisa A serviço do museu";

/**
 * The preview a shared figure arrives as: the research's title along the
 * top, the figure below it.
 *
 * Both figures are *rebuilt* here rather than reused, for the reason
 * `(site)/opengraph-image.tsx` already gives — `next/og` lays out flexbox
 * and draws text, and that is all. It has no SVG layout engine, and it
 * cannot be handed a serialised drawing either, because turning a
 * component into markup needs `react-dom/server` and that is not importable
 * from a route. So this is a third adaptation of each design, in the only
 * primitives available: boxes, radii, and type.
 *
 * The Venn survives that better than it sounds. Three translucent discs
 * over one another *is* the figure — the intersection is where they
 * overlap, which flexbox and `border-radius` can state exactly. What is
 * lost is the drawn outline around the middle, so the centre label carries
 * the weight instead.
 *
 * Colours come from `figureLight`: there is no document behind this image
 * for a custom property to resolve against, and a preview should be the
 * print anyway, the same way an exported PNG is.
 *
 * Every interpolated value is a string on purpose: a bare number as a JSX
 * child kills the renderer outright — the request dies with an empty reply
 * and no error page.
 */
export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = copy("Figure");

  /* The banner named the audience card on both previews — a Venn diagram
     went out over WhatsApp calling itself "um dado da pesquisa". Each
     figure carries its own label now, lowercased where it runs on from the
     title, the way the digest's subtitle is. `findFigure` is allowed to
     miss; here it cannot, since the route prerenders from `FIGURE_SLUGS`. */
  const found = findFigure(slug);
  const figure = found ? copy(found.namespace)("figureLabel").toLowerCase() : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "44px 64px 56px",
          background: figureLight.card,
          color: figureLight.foreground,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 30,
            letterSpacing: "0.02em",
            color: "#606771",
          }}
        >
          {t("previewTitle", { figure })}
        </div>

        <div
          style={{
            display: "flex",
            flex: 1,
            minHeight: 0,
            alignItems: "center",
            justifyContent: slug === "panorama" ? "center" : "flex-start",
          }}
        >
          {slug === "panorama" ? <VennPreview /> : <CardPreview />}
        </div>
      </div>
    ),
    size,
  );
}

/** The audience card, at preview proportions. */
function CardPreview() {
  const t = copy("Audience");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", flexDirection: "column", fontSize: 30 }}>
        {t("cardLead")
          .split("\n")
          .map((line) => (
            <div key={line} style={{ display: "flex" }}>
              {line}
            </div>
          ))}
      </div>

      <div
        style={{ display: "flex", fontSize: 190, color: figureLight.accent }}
      >
        {`${52}%`}
      </div>

      <div style={{ display: "flex", flexDirection: "column", fontSize: 42 }}>
        {t("cardStatement")
          .split("\n")
          .map((line) => (
            <div key={line} style={{ display: "flex" }}>
              {line}
            </div>
          ))}
        <div style={{ display: "flex", color: figureLight.accent }}>
          {t("cardStatementAccent")}
        </div>
      </div>
    </div>
  );
}

/** Radius and centre-to-centre separation, in preview pixels. */
const DISC = 178;
const SPREAD = 168;

/** Equilateral, apex down, matching the figure's own arrangement. */
const FIELDS = [
  { key: "museology", angle: 210, tint: figureLight.tint.museology },
  { key: "serviceDesign", angle: 330, tint: figureLight.tint.serviceDesign },
  {
    key: "informationDesign",
    angle: 90,
    tint: figureLight.tint.informationDesign,
  },
] as const;

function VennPreview() {
  const t = copy("Panorama");
  const box = DISC * 2 + SPREAD;
  const radius = SPREAD / Math.sqrt(3);

  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: box,
        height: box,
      }}
    >
      {FIELDS.map((field) => {
        const radians = (field.angle * Math.PI) / 180;
        return (
          <div
            key={field.key}
            style={{
              display: "flex",
              position: "absolute",
              left: box / 2 + Math.cos(radians) * radius - DISC,
              top: box / 2 + Math.sin(radians) * radius - DISC,
              width: DISC * 2,
              height: DISC * 2,
              borderRadius: DISC,
              background: field.tint,
            }}
          />
        );
      })}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "absolute",
          left: 0,
          top: 0,
          width: box,
          height: box,
          alignItems: "center",
          justifyContent: "center",
          fontSize: 34,
          color: figureLight.accent,
        }}
      >
        <div style={{ display: "flex" }}>{t("centerLine1")}</div>
        <div style={{ display: "flex" }}>{t("centerLine2")}</div>
      </div>
    </div>
  );
}
