/**
 * The museums the search matches against: every institution in Belo
 * Horizonte listed by the national museum registry, captured 2026-08-20,
 * plus a handful added by hand at the foot of the list — university and
 * municipal collections that belong in scope whether or not the registry
 * carries them.
 *
 * Two liberties taken with the registry's strings, both for display only —
 * the search still finds either form:
 *
 * - Trailing acronyms ("… - MAO", "… - MIS") moved into `aliases`. The
 *   registry puts them in the name; a dropdown row reads better without.
 * - "- Belo Horizonte" / "(Belo Horizonte)" disambiguators dropped. They
 *   separate same-named museums in a national list; here every row is in
 *   Belo Horizonte, so they say nothing.
 *
 * `aliases` otherwise exist because people type what they say, not what's
 * on the building: acronyms, short names, the institution people know it
 * by rather than the department that runs it.
 *
 * Being absent from this list is not a verdict about a museum — see the
 * "why isn't my museum here" panel in `institution-cta.tsx`, which is what
 * anyone who fails to find themselves reads next.
 */
export type Institution = {
  name: string;
  aliases?: string[];
};

export const INSTITUTIONS: Institution[] = [
  {
    name: "Centro de Memória da Educação Física, do Esporte e Lazer - UFMG",
    aliases: ["UFMG", "CEMEF", "Educação Física"],
  },
  { name: "Museu do Bordado", aliases: ["Bordado"] },
  { name: "Centro de Estudos Maristas", aliases: ["Maristas"] },
  {
    name: "Museu da Imagem e do Som de Belo Horizonte",
    aliases: ["MIS", "MIS BH", "Imagem e Som"],
  },
  { name: "Memória do Judiciário Mineiro", aliases: ["Judiciário", "TJMG"] },
  {
    name: "Centro de Memória do Minas Tênis Clube",
    aliases: ["Minas Tênis", "Minas Tênis Clube"],
  },
  {
    name: "Museu da Imagem e do Som Cine Santa Tereza",
    aliases: ["Cine Santa Tereza", "MIS Cine Santa Tereza"],
  },
  {
    name: "Museu Antropológico do Vale do São Francisco",
    aliases: ["São Francisco", "Antropológico"],
  },
  {
    name: "Instituto Histórico e Geográfico de Minas Gerais",
    aliases: ["IHGMG", "Histórico e Geográfico"],
  },
  {
    name: "Centro de Memória da Faculdade de Letras - UFMG",
    aliases: ["UFMG", "Letras", "Fale"],
  },
  { name: "Museu dos Militares Mineiros", aliases: ["Militares"] },
  {
    name: "Centro de Memória do Sistema Fiemg",
    aliases: ["Fiemg", "Sistema Fiemg"],
  },
  {
    name: "Museu da Força Expedicionária Brasileira",
    aliases: ["FEB", "Força Expedicionária"],
  },
  {
    name: "Centro de Memória da Justiça do Trabalho de Minas Gerais",
    aliases: ["Justiça do Trabalho", "TRT"],
  },
  { name: "Museu de Artes e Ofícios", aliases: ["MAO", "Artes e Ofícios"] },
  { name: "Museu Casa Kubitschek", aliases: ["Casa Kubitschek", "JK"] },
  {
    name: "Museu Histórico Abílio Barreto",
    aliases: ["MHAB", "Abílio Barreto"],
  },
  {
    name: "Acervo de Escritores Mineiros da UFMG",
    aliases: ["UFMG", "AEM", "Escritores Mineiros"],
  },
  {
    name: "Centro de Memória da Odontologia - UFMG",
    aliases: ["UFMG", "Odontologia"],
  },
  {
    name: "Centro de Memória da Medicina - UFMG",
    aliases: ["UFMG", "Medicina"],
  },
  { name: "Instituto Museu Giramundo", aliases: ["Giramundo", "bonecos"] },
  {
    name: "Acervo Especial LGBT+ “Cintura Fina”",
    aliases: ["Cintura Fina", "LGBT"],
  },
  {
    name: "Espaço Acervo Artístico da UFMG",
    aliases: ["UFMG", "Acervo Artístico"],
  },
  {
    name: "Memorial Minas Gerais - Vale",
    aliases: ["Memorial Vale", "Memorial Minas Gerais"],
  },
  {
    name: "Memorial do Ministério Público de Minas Gerais - Procurador de Justiça Joaquim Cabral Netto",
    aliases: ["MPMG", "Ministério Público", "Cabral Netto"],
  },
  { name: "Centro de Arte Popular", aliases: ["Arte Popular", "CAP"] },
  {
    name: "Centro de Memória Ciências Médicas-MG",
    aliases: ["Ciências Médicas"],
  },
  { name: "Museu Mineiro", aliases: ["Mineiro"] },
  { name: "Museu Inimá de Paula", aliases: ["Inimá", "Inimá de Paula"] },
  {
    name: "MM Gerdau - Museu das Minas e do Metal",
    aliases: ["MM Gerdau", "MMM", "Minas e Metal"],
  },
  { name: "Museu de Arte da Pampulha", aliases: ["MAP", "Pampulha"] },
  {
    name: "Centro de Memória e Documentação Manoel Hygino dos Santos",
    aliases: ["Manoel Hygino"],
  },
  {
    name: "Centro de Memória da Veterinária - Escola de Veterinária da UFMG",
    aliases: ["UFMG", "Veterinária"],
  },
  { name: "Museu Nielsen", aliases: ["Nielsen"] },
  {
    name: "Museu Itinerante Balaio da Capoeira",
    aliases: ["Balaio da Capoeira", "capoeira"],
  },
  {
    name: "Memorial do Bordado Maria Arte e Ofício",
    aliases: ["Memorial do Bordado", "Maria Arte e Ofício"],
  },
  {
    name: "Museu dos Quilombos e Favelas Urbanos",
    aliases: ["Muquifu", "Quilombos e Favelas"],
  },
  {
    name: "Museu Histórico de Ciências da Fundação Ezequiel Dias",
    aliases: ["Funed", "Ezequiel Dias"],
  },
  { name: "Museu dos Brinquedos", aliases: ["Brinquedos"] },
  {
    name: "Centro de Memória da Farmácia - UFMG",
    aliases: ["UFMG", "Farmácia"],
  },
  { name: "Museu Brasileiro do Futebol", aliases: ["Futebol", "Mineirão"] },
  {
    name: "Museu de Ciências Morfológicas da UFMG",
    aliases: ["UFMG", "MCM", "Morfológicas"],
  },
  {
    name: "Centro de Referência da Cultura Popular e Tradicional Lagoa do Nado",
    aliases: ["CRCP Lagoa do Nado", "Lagoa do Nado"],
  },
  { name: "Casa do Baile", aliases: ["Baile", "Pampulha"] },
  { name: "Museu da Moda", aliases: ["MUMO", "Moda"] },
  {
    name: "Museu da História da Inquisição",
    aliases: ["Inquisição"],
  },
  {
    name: "Centro de Memória da Justiça Eleitoral de Minas Gerais",
    aliases: ["Justiça Eleitoral", "TRE"],
  },
  {
    name: "Museu Arquidiocesano de Arte Sacra de Belo Horizonte",
    aliases: ["Arte Sacra", "Arquidiocesano"],
  },
  {
    name: "Museu da Escola Professora Ana Maria Casasanta Peixoto",
    aliases: ["Museu da Escola", "Ana Maria Casasanta"],
  },
  {
    name: "Instituto Cultural Amilcar Martins",
    aliases: ["Amilcar Martins", "ICAM"],
  },
  {
    name: "Fundação Clóvis Salgado",
    aliases: ["Clóvis Salgado", "Palácio das Artes"],
  },
  {
    name: "Centro de Memória da Escola de Enfermagem da UFMG",
    aliases: ["UFMG", "Enfermagem"],
  },
  {
    name: "Museu de Ciências Naturais - PUC Minas",
    aliases: ["PUC Minas", "Ciências Naturais", "PUC"],
  },
  {
    name: "Museu de História Natural e Jardim Botânico da UFMG",
    aliases: ["UFMG", "MHNJB", "História Natural", "Jardim Botânico"],
  },
  {
    name: "Jardim Zoológico de Belo Horizonte",
    aliases: ["Zoológico", "Zoo", "Fundação Zoo-Botânica"],
  },
  {
    name: "Museu Nacional da Poesia",
    aliases: ["MUNAP", "Poesia"],
  },
  {
    name: "Museu Virtual de Brasileiros e Brasileiras no Exterior",
    aliases: ["Brasileiros no Exterior", "museu virtual"],
  },
  {
    name: "Estação Ecológica da UFMG",
    aliases: ["UFMG", "Estação Ecológica"],
  },
  {
    name: "Centro Cultural Banco do Brasil Belo Horizonte",
    aliases: ["CCBB", "CCBB BH", "Banco do Brasil"],
  },
];
