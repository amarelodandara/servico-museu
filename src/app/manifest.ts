import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Uma Pesquisa a Serviço dos Museus",
    short_name: "TCC: A Serviço do Museu",
    description:
      "Uma explicação amigável de uma pesquisa de Design de Serviços e Informação no campo da Museologia. ",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f6f8",
    theme_color: "#f4f6f8",
  };
}
