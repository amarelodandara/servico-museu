import type { MetadataRoute } from "next";

/**
 * Name and short name both said something the site never calls itself —
 * "Uma Pesquisa a Serviço dos Museus" and "TCC: A Serviço do Museu" against
 * a title of "A serviço do museu". They match it now; the short name drops
 * the article so a home screen has a complete phrase to truncate rather
 * than a longer one to cut mid-word.
 *
 * With no icons declared the manifest was not installable in most
 * browsers, and there was no favicon or icon file either — so the tab
 * showed the browser's own placeholder.
 *
 * `theme_color` stays the light page colour because a manifest has no way
 * to ask which theme the reader is in. The pair of `theme-color` meta tags
 * in the layout's `viewport` export does have one, and browsers prefer
 * those — this is the floor for anything that reads only the manifest.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "A serviço do museu",
    short_name: "Serviço do museu",
    description:
      "Uma explicação amigável de uma pesquisa de Design de Serviços e Informação no campo da Museologia.",
    /*
     * Generated from one master by `tools/render-mark.py`, into stable
     * paths — the `icon` route convention serves from a hashed one, which a
     * manifest cannot name.
     *
     * The maskable one carries the mark inside the 80% safe zone and on an
     * opaque ground, because a launcher is free to crop a maskable icon to
     * a circle and would otherwise take the frame's outer rule off.
     */
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    start_url: "/",
    display: "standalone",
    background_color: "#f4f6f8",
    theme_color: "#f4f6f8",
  };
}
