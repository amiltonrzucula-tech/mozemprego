/**
 * geoClassifier.ts
 * Heuristic geographic classification for Mozambican job listings.
 * Maps city mentions and description keywords to the correct province,
 * even when the province is not explicitly stated.
 */

export type Province =
  | "Cidade de Maputo"
  | "Maputo"
  | "Gaza"
  | "Inhambane"
  | "Sofala"
  | "Manica"
  | "Tete"
  | "Zambezia"
  | "Nampula"
  | "Niassa"
  | "Cabo Delgado";

export const ALL_PROVINCES: Province[] = [
  "Cidade de Maputo",
  "Maputo",
  "Gaza",
  "Inhambane",
  "Sofala",
  "Manica",
  "Tete",
  "Zambezia",
  "Nampula",
  "Niassa",
  "Cabo Delgado",
];

// Direct city/district to province mapping
const CITY_TO_PROVINCE: Array<[string, Province]> = [
  ["maputo",            "Cidade de Maputo"],
  ["matola",            "Cidade de Maputo"],
  ["boane",             "Maputo"],
  ["namaacha",          "Maputo"],
  ["manhica",           "Maputo"],
  ["magude",            "Maputo"],
  ["xai-xai",           "Gaza"],
  ["xai xai",           "Gaza"],
  ["chokwe",            "Gaza"],
  ["chokwe",            "Gaza"],
  ["chibuto",           "Gaza"],
  ["massinga",          "Gaza"],
  ["inhambane",         "Inhambane"],
  ["maxixe",            "Inhambane"],
  ["vilankulo",         "Inhambane"],
  ["tofo",              "Inhambane"],
  ["inhassoro",         "Inhambane"],
  ["beira",             "Sofala"],
  ["dondo",             "Sofala"],
  ["gorongosa",         "Sofala"],
  ["buzi",              "Sofala"],
  ["chimoio",           "Manica"],
  ["gondola",           "Manica"],
  ["catandica",         "Manica"],
  ["tete",              "Tete"],
  ["moatize",           "Tete"],
  ["songo",             "Tete"],
  ["cahora bassa",      "Tete"],
  ["fingoé",            "Tete"],
  ["quelimane",         "Zambezia"],
  ["mocuba",            "Zambezia"],
  ["mocuba",            "Zambezia"],
  ["gurue",             "Zambezia"],
  ["alto molocue",      "Zambezia"],
  ["nampula",           "Nampula"],
  ["nacala",            "Nampula"],
  ["angoche",           "Nampula"],
  ["ilha de mocambique","Nampula"],
  ["monapo",            "Nampula"],
  ["lichinga",          "Niassa"],
  ["cuamba",            "Niassa"],
  ["marrupa",           "Niassa"],
  ["pemba",             "Cabo Delgado"],
  ["montepuez",         "Cabo Delgado"],
  ["mocimboa",          "Cabo Delgado"],
  ["mueda",             "Cabo Delgado"],
  ["palma",             "Cabo Delgado"],
];

// Description/title keywords that imply a province even if location is vague
const DESC_PROVINCE_KEYWORDS: Array<{ terms: string[]; province: Province }> = [
  { terms: ["porto da beira", "corredor de beira", "sofala", "beira"], province: "Sofala" },
  { terms: ["distrito de moatize", "moatize", "carvao", "carvão", "mina de carvao"], province: "Tete" },
  { terms: ["corredor de nacala", "porto de nacala", "nacala"], province: "Nampula" },
  { terms: ["gas natural", "gás natural", "lng", "coral sul", "rovuma", "cabo delgado", "palma", "pemba"], province: "Cabo Delgado" },
  { terms: ["lago niassa", "lichinga", "cuamba"], province: "Niassa" },
  { terms: ["quelimane", "zambezia", "zambézia", "gurue"], province: "Zambezia" },
  { terms: ["xai-xai", "chokwe", "gaza", "chibuto"], province: "Gaza" },
  { terms: ["tete", "songo", "cahora bassa", "moatize"], province: "Tete" },
  { terms: ["inhambane", "maxixe", "vilankulo", "tofo"], province: "Inhambane" },
  { terms: ["chimoio", "manica", "gondola"], province: "Manica" },
];

/**
 * Infers the Mozambican province from job location string and description text.
 * Implements the AI classification prompt logic as a deterministic heuristic:
 * reads geographic landmarks, district names, and infrastructure mentions.
 */
export function inferProvince(location: string, description: string): Province {
  const loc = (location + " " + description).toLowerCase();

  // Priority 1: direct city name in location
  for (const [city, province] of CITY_TO_PROVINCE) {
    if (loc.includes(city)) return province;
  }

  // Priority 2: geographic keyword mentions in description
  for (const { terms, province } of DESC_PROVINCE_KEYWORDS) {
    if (terms.some((t) => loc.includes(t))) return province;
  }

  // Default: most listings without a location are in the capital
  return "Cidade de Maputo";
}

export type CompanyType = "Privada" | "Publica" | "ONG" | "Multinacional";

export const ALL_COMPANY_TYPES: CompanyType[] = [
  "Privada",
  "Publica",
  "ONG",
  "Multinacional",
];

const ONG_TERMS = [
  "wfp", "unicef", "undp", "unfpa", "unhcr", "ong", "ngo",
  "save the children", "british council", "technoserve", "care ",
  "fhi", "usaid", "sos ", "world vision", "jhpiego", "mercy corps",
  "pact ", "drc ", "nrc ", "irc ", "msf ", "cruz vermelha", "red cross",
  "fundacao", "fundação", "childfund", "psi ", "engenderhealth",
  "intrahealth", "pathfinder", "partners in health",
];

const MULTINACIONAL_TERMS = [
  "vodacom", "vale ", "sasol", "dhl ", "shoprite", "game stores",
  "samsung", "ernst & young", "ey ", "deloitte", "kpmg", "pwc",
  "pricewaterhouse", "china road", "corridor sands", "kenmare",
  "radisson", "polana serena", "standard bank", "millennium bim",
  "banco bci", "totalenergies", "total energies", "eni ", "anadarko",
  "exxon", "chevron", "bhp", "rio tinto", "unilever", "nestlé", "nestle",
  "heineken", "cervejas de mocambique", "cervejas de moçambique",
  "agribiz", "technoserve", "ifc ", "ifad ",
];

const PUBLICA_TERMS = [
  "hospital central", "ministerio", "ministério", "governo",
  "municipal", "instituto nacional", "escola secundaria",
  "escola secundária", "escola primaria", "inss", "banco de mocambique",
  "banco de moçambique", "tm ", "telecomunicacoes de mocambique",
  "telecomunicações de moçambique", "cfm ", "adm ", "anm ",
  "invutica", "incm ", "funae", "fipag", "dngrh", "instituto superior",
  "universidade eduardo mondlane", "universidade pedagogica",
  "academica", "academia militar",
];

/**
 * Classifies a company as Privada, Publica, ONG, or Multinacional
 * based on the company name.
 */
export function inferCompanyType(company: string): CompanyType {
  const c = company.toLowerCase();
  if (ONG_TERMS.some((k) => c.includes(k))) return "ONG";
  if (MULTINACIONAL_TERMS.some((k) => c.includes(k))) return "Multinacional";
  if (PUBLICA_TERMS.some((k) => c.includes(k))) return "Publica";
  return "Privada";
}
