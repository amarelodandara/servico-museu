import { figurePalette } from "@/lib/figure-palette";

/**
 * Client-side SVG → PNG download, shared by every viz piece that offers the
 * pitch's "export as image" action.
 *
 * The awkward part is fonts. A serialized SVG handed to `new Image()` is an
 * isolated document: it cannot see the page's stylesheets, so neither the
 * `--font-*` custom properties nor the `@font-face` rules `next/font` emits
 * exist inside it. Left alone it renders in whatever generic the OS
 * supplies — which is fine for a chart and not fine for a card whose whole
 * job is to be typeset and shared. So before serializing we resolve the
 * font variables against the live document and inline every `@font-face`
 * the markup actually asks for, as base64.
 *
 * All of that is best-effort: if a stylesheet is unreadable or a font fetch
 * fails, the export still happens, just in fallback faces.
 */

/** Matches the `var(--font-x)` tokens the figures author their text with. */
const FONT_VAR = /var\((--font-[\w-]+)\)/g;

/** `url("…")`, `url('…')` or bare, out of a `src:` descriptor. */
const SRC_URL = /url\(["']?([^"')]+)["']?\)/;

function unquote(value: string): string {
  return value.trim().replace(/^["']|["']$/g, "");
}

/**
 * Swaps `var(--font-lato)` for its computed value (`"Lato", "Lato
 * Fallback"`). When a variable doesn't resolve, the token is dropped and
 * the leftover leading comma cleaned up, so the generic the caller authored
 * after it (`, serif`) survives as the fallback.
 */
function resolveFontVars(xml: string): string {
  const root = getComputedStyle(document.documentElement);
  return xml
    .replace(FONT_VAR, (token, name: string) => {
      const value = root.getPropertyValue(name).trim();
      return value === "" ? "" : value;
    })
    .replace(/font-family="\s*,\s*/g, 'font-family="');
}

/** Every family named anywhere in the markup, lowercased for comparison. */
function familiesUsed(xml: string): Set<string> {
  const families = new Set<string>();
  for (const match of xml.matchAll(/font-family="([^"]*)"/g)) {
    for (const part of match[1].split(",")) {
      families.add(unquote(part).toLowerCase());
    }
  }
  return families;
}

async function toDataUri(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const buffer = new Uint8Array(await response.arrayBuffer());
    let binary = "";
    for (const byte of buffer) binary += String.fromCharCode(byte);
    return `data:font/woff2;base64,${btoa(binary)}`;
  } catch {
    return null;
  }
}

/**
 * Rebuilds the `@font-face` rules for the families the markup uses, with
 * the font file inlined. `unicode-range` is carried over so the browser
 * still picks the right subset per character, and style/weight so an
 * italic or a bold resolves to its own file rather than being synthesized.
 */
async function inlineFontFaces(xml: string): Promise<string> {
  const wanted = familiesUsed(xml);
  const seen = new Set<string>();
  const pending: Promise<string | null>[] = [];

  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      // Cross-origin stylesheet — unreadable by design, and never ours.
      continue;
    }

    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSFontFaceRule)) continue;

      const family = unquote(rule.style.getPropertyValue("font-family"));
      if (!wanted.has(family.toLowerCase())) continue;

      // `next/font` also emits a fallback face backed by `local(Arial)`;
      // there is no file to fetch and no point inlining one.
      const relative = SRC_URL.exec(rule.style.getPropertyValue("src"))?.[1];
      if (relative === undefined) continue;

      const url = new URL(relative, sheet.href ?? document.baseURI).href;
      if (seen.has(url)) continue;
      seen.add(url);

      const style = rule.style.getPropertyValue("font-style") || "normal";
      const weight = rule.style.getPropertyValue("font-weight") || "400";
      const range = rule.style.getPropertyValue("unicode-range");

      pending.push(
        toDataUri(url).then((encoded) =>
          encoded === null
            ? null
            : `@font-face{font-family:'${family}';font-style:${style};` +
              `font-weight:${weight};src:url(${encoded}) format('woff2');` +
              (range === "" ? "" : `unicode-range:${range};`) +
              `}`,
        ),
      );
    }
  }

  const faces = await Promise.all(pending);
  return faces.filter((face) => face !== null).join("");
}

export async function downloadSvgAsPng(
  svg: SVGSVGElement,
  filename: string,
  width: number,
  height: number,
) {
  /* Explicit width/height on the clone, not just a viewBox: an SVG with no
     intrinsic size is not reliably drawable as an <img> across browsers. */
  const clone = svg.cloneNode(true);
  if (!(clone instanceof SVGSVGElement)) return;
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));

  let xml = resolveFontVars(new XMLSerializer().serializeToString(clone));

  const faces = await inlineFontFaces(xml);
  if (faces !== "") {
    xml = xml.replace(/^(<svg[^>]*>)/, `$1<style>${faces}</style>`);
  }

  const url = URL.createObjectURL(
    new Blob([xml], { type: "image/svg+xml;charset=utf-8" }),
  );
  const image = new Image();
  image.onload = () => {
    const scale = 2;
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.fillStyle = figurePalette.surface;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      URL.revokeObjectURL(link.href);
    }, "image/png");
  };
  image.src = url;
}
