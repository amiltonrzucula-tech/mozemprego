/**
 * localInsights.ts
 * Pure local logic that generates contextual tips for a job posting.
 * No external API calls - all heuristics computed from job data + user profile.
 */

export interface CityProfile {
  province: string;
  costIndex: number;
  distanceKm: number;
  features: string[];
  relocationTipPt: string;
  relocationTipEn: string;
}

export const CITY_PROFILES: Record<string, CityProfile> = {
  Maputo: {
    province: "Maputo",
    costIndex: 100,
    distanceKm: 0,
    features: ["capital", "aeroporto internacional", "porto"],
    relocationTipPt: "Capital do pais. Maior centro de emprego e servicos de Mocambique.",
    relocationTipEn: "The national capital. Largest employment and services hub in Mozambique.",
  },
  Matola: {
    province: "Maputo",
    costIndex: 90,
    distanceKm: 12,
    features: ["industrial", "porto seco"],
    relocationTipPt: "Cidade industrial vizinha de Maputo. Custo de alojamento 10-15% mais baixo.",
    relocationTipEn: "Industrial city next to Maputo. Housing costs 10-15% lower.",
  },
  Beira: {
    province: "Sofala",
    costIndex: 72,
    distanceKm: 1190,
    features: ["porto", "aeroporto", "segunda maior cidade"],
    relocationTipPt: "Segunda maior cidade. Custo de vida cerca de 28% mais baixo que Maputo. Ligacao aerea diaria.",
    relocationTipEn: "Second largest city. Cost of living about 28% lower than Maputo. Daily flights available.",
  },
  Nampula: {
    province: "Nampula",
    costIndex: 65,
    distanceKm: 1800,
    features: ["aeroporto", "centro comercial do norte"],
    relocationTipPt: "Maior cidade do norte. Custo de vida cerca de 35% mais baixo. Mercado em crescimento.",
    relocationTipEn: "Largest city in the north. Cost of living about 35% lower. Growing job market.",
  },
  Tete: {
    province: "Tete",
    costIndex: 68,
    distanceKm: 1370,
    features: ["mineracao", "carvao", "fronteira Zimbabwe"],
    relocationTipPt: "Centro mineiro. Salarios no sector mineiro costumam incluir alojamento e transporte.",
    relocationTipEn: "Mining hub. Mining sector salaries often include accommodation and transport.",
  },
  Inhambane: {
    province: "Inhambane",
    costIndex: 62,
    distanceKm: 470,
    features: ["turismo", "praias", "mergulho"],
    relocationTipPt: "Destino turistico. Vagas em hotelaria frequentemente incluem alojamento.",
    relocationTipEn: "Tourism destination. Hospitality jobs often include accommodation.",
  },
  Chimoio: {
    province: "Manica",
    costIndex: 60,
    distanceKm: 1060,
    features: ["agricultura", "industria"],
    relocationTipPt: "Polo agro-industrial. Custo de vida acessivel, cerca de 40% abaixo de Maputo.",
    relocationTipEn: "Agro-industrial hub. Affordable cost of living, about 40% below Maputo.",
  },
  Nacala: {
    province: "Nampula",
    costIndex: 67,
    distanceKm: 1950,
    features: ["porto de aguas profundas", "logistica", "corredor"],
    relocationTipPt: "Porto em expansao. Sector logistico em forte crescimento. Empresas frequentemente cobrem relocalizacao.",
    relocationTipEn: "Expanding deep-water port. Strong logistics sector growth. Companies often cover relocation.",
  },
  Pemba: {
    province: "Cabo Delgado",
    costIndex: 72,
    distanceKm: 2400,
    features: ["gas natural", "petroleo", "litoral"],
    relocationTipPt: "Centro do sector de gas natural. Pacotes salariais elevados com subsidios de expatriacao.",
    relocationTipEn: "Natural gas sector hub. High salary packages with expatriate allowances common.",
  },
  Quelimane: {
    province: "Zambezia",
    costIndex: 60,
    distanceKm: 1600,
    features: ["agroindustrial", "palmeira"],
    relocationTipPt: "Capital da Zambezia. Sector agroindustrial. Custo de vida cerca de 40% abaixo de Maputo.",
    relocationTipEn: "Zambezia capital. Agro-industrial sector. Cost of living about 40% below Maputo.",
  },
  Xai_Xai: {
    province: "Gaza",
    costIndex: 58,
    distanceKm: 220,
    features: ["agricultura", "praia", "proximo de Maputo"],
    relocationTipPt: "Capital de Gaza. A 2h30 de Maputo. Custo de vida bastante reduzido.",
    relocationTipEn: "Gaza capital. 2.5h from Maputo. Very affordable cost of living.",
  },
};

export function normalizeCityKey(city: string): string {
  return city.trim().replace(/-|\s+/g, "_").replace(/[^A-Za-z_]/g, "");
}

export function getCityProfile(location: string): CityProfile | null {
  const parts = location.split(/[,/]/);
  for (const part of parts) {
    const raw = part.trim();
    if (CITY_PROFILES[raw]) return CITY_PROFILES[raw];
    const key = normalizeCityKey(raw);
    const found = Object.entries(CITY_PROFILES).find(
      ([k]) =>
        k.toLowerCase() === key.toLowerCase() ||
        k.replace("_", "-").toLowerCase() === raw.toLowerCase(),
    );
    if (found) return found[1];
  }
  return null;
}

// --- Response time heuristic ---

const LARGE_COMPANY_KEYWORDS = [
  "vodacom", "movitel", "tmcel", "sasol", "vale", "mozal", "standard bank", "banco bci",
  "millennium bim", "ernst & young", "ey ", "deloitte", "kpmg", "pwc", "pricewaterhouse",
  "shoprite", "game stores", "samsung", "dhl", "wfp", "unicef", "undp", "save the children",
  "british council", "corridor sands", "kenmare", "china road",
  "polana serena", "radisson", "technoserve", "mozfoods", "cervejas de mocambique",
  "agribiz", "hospital central",
];
const SLOW_RESPONDER_KEYWORDS = ["hospital", "escola", "ministerio", "governo", "municipal", "instituto", "ong", "fundacao"];
const FAST_RESPONDER_KEYWORDS = ["startup", "agencia", "criativa", "digital", "tech", "media"];

export interface ResponseTimeEstimate {
  minDays: number;
  maxDays: number;
  labelPt: string;
  labelEn: string;
}

export function estimateResponseTime(company: string, category: string): ResponseTimeEstimate {
  const c = (company + " " + category).toLowerCase();
  if (FAST_RESPONDER_KEYWORDS.some((k) => c.includes(k))) {
    return { minDays: 2, maxDays: 5, labelPt: "2 a 5 dias uteis", labelEn: "2 to 5 business days" };
  }
  if (LARGE_COMPANY_KEYWORDS.some((k) => c.includes(k))) {
    return { minDays: 7, maxDays: 14, labelPt: "7 a 14 dias uteis", labelEn: "7 to 14 business days" };
  }
  if (SLOW_RESPONDER_KEYWORDS.some((k) => c.includes(k))) {
    return { minDays: 14, maxDays: 30, labelPt: "14 a 30 dias (processo publico)", labelEn: "14 to 30 days (public process)" };
  }
  return { minDays: 5, maxDays: 10, labelPt: "5 a 10 dias uteis", labelEn: "5 to 10 business days" };
}

// --- Experience level inference ---

export interface ExperienceLevel {
  labelPt: string;
  labelEn: string;
}

export function inferExperienceLevel(requirements: string[], description: string): ExperienceLevel {
  const text = [...requirements, description].join(" ").toLowerCase();
  const seniorMatch = text.match(/(\d+)\s*\+?\s*anos?\s*(de\s*)?experi/);
  if (seniorMatch) {
    const years = parseInt(seniorMatch[1], 10);
    if (years >= 5) return { labelPt: `${years}+ anos (Senior)`, labelEn: `${years}+ years (Senior)` };
    if (years >= 3) return { labelPt: `${years}+ anos (Medio)`, labelEn: `${years}+ years (Mid-level)` };
    return { labelPt: `${years}+ anos (Junior+)`, labelEn: `${years}+ years (Junior+)` };
  }
  if (text.includes("junior") || text.includes("recem-licenciado") || text.includes("entry")) {
    return { labelPt: "Junior (0 a 2 anos)", labelEn: "Junior (0 to 2 years)" };
  }
  if (text.includes("senior") || text.includes("especialista")) {
    return { labelPt: "Senior", labelEn: "Senior" };
  }
  if (text.includes("licenciatura") || text.includes("licenciado") || text.includes("bachelor")) {
    return { labelPt: "Com licenciatura", labelEn: "Degree required" };
  }
  return { labelPt: "Nao especificado", labelEn: "Not specified" };
}

// --- Application method detection ---

export interface ApplicationMethod {
  labelPt: string;
  labelEn: string;
}

export function detectApplicationMethod(sourceName: string, sourceUrl: string): ApplicationMethod {
  const src = (sourceName + " " + sourceUrl).toLowerCase();
  if (src.includes("linkedin")) {
    return { labelPt: "Pelo aplicativo (LinkedIn Easy Apply)", labelEn: "Via app (LinkedIn Easy Apply)" };
  }
  if (src.includes("facebook") || src.includes("fb.com")) {
    return { labelPt: "Pelo aplicativo (ver publicacao original)", labelEn: "Via app (see original post)" };
  }
  return { labelPt: "Pelo aplicativo MozEmprego", labelEn: "Via MozEmprego app" };
}

// --- Detection recency ---

export function detectionLabel(postedHoursAgo: number, sourceName: string, lang: "pt" | "en"): string {
  const source = sourceName === "MozEmprego"
    ? (lang === "pt" ? "curada pela equipa MozEmprego" : "curated by the MozEmprego team")
    : `via ${sourceName}`;
  if (postedHoursAgo < 2) {
    return lang === "pt"
      ? `Detectada ha menos de 2 horas ${source}`
      : `Detected less than 2 hours ago ${source}`;
  }
  if (postedHoursAgo < 24) {
    return lang === "pt"
      ? `Detectada ha ${postedHoursAgo}h ${source}`
      : `Detected ${postedHoursAgo}h ago ${source}`;
  }
  const days = Math.floor(postedHoursAgo / 24);
  return lang === "pt"
    ? `Publicada ha ${days} dia${days !== 1 ? "s" : ""} ${source}`
    : `Published ${days} day${days !== 1 ? "s" : ""} ago ${source}`;
}

// --- Relocation label ---

export function relocationLabel(jobCity: CityProfile, userCity: string, lang: "pt" | "en"): string | null {
  if (!userCity || jobCity.province === "Maputo") return null;
  const costDiff = Math.round(100 - jobCity.costIndex);
  const tip = lang === "pt" ? jobCity.relocationTipPt : jobCity.relocationTipEn;
  const distStr = jobCity.distanceKm > 0
    ? (lang === "pt"
      ? ` A cerca de ${jobCity.distanceKm} km de Maputo.`
      : ` About ${jobCity.distanceKm} km from Maputo.`)
    : "";
  if (costDiff >= 10) {
    const savingsStr = lang === "pt"
      ? ` Custo de vida cerca de ${costDiff}% abaixo de Maputo.`
      : ` Cost of living about ${costDiff}% below Maputo.`;
    return `${tip}${distStr}${savingsStr}`;
  }
  return `${tip}${distStr}`;
}

// --- Master builder ---

export interface SummaryItem {
  icon: string;
  labelPt: string;
  labelEn: string;
  valuePt: string;
  valueEn: string;
}

export interface TipItem {
  icon: string;
  textPt: string;
  textEn: string;
}

export interface JobInsights {
  quickSummary: SummaryItem[];
  tips: TipItem[];
}

export function buildJobInsights(params: {
  company: string;
  location: string;
  salary: string;
  salaryEstimated: boolean;
  category: string;
  requirements: string[];
  description: string;
  postedHoursAgo: number;
  sourceName: string;
  sourceUrl: string;
  sourceUrls: Array<{ name: string; url: string }>;
  userLocation: string;
}): JobInsights {
  const { company, location, salary, salaryEstimated, category, requirements, description, postedHoursAgo, sourceName, sourceUrl, sourceUrls, userLocation } = params;

  const responseTime = estimateResponseTime(company, category);
  const expLevel = inferExperienceLevel(requirements, description);
  const appMethod = detectApplicationMethod(sourceName, sourceUrl);
  const cityProfile = getCityProfile(location);

  const salaryLabel = salaryEstimated ? `${salary} (estimado)` : salary;

  const quickSummary: SummaryItem[] = [
    { icon: "dollar-sign", labelPt: "Salario",    labelEn: "Salary",      valuePt: salaryLabel,         valueEn: salaryLabel },
    { icon: "map-pin",     labelPt: "Localizacao", labelEn: "Location",    valuePt: location,            valueEn: location },
    { icon: "award",       labelPt: "Experiencia", labelEn: "Experience",  valuePt: expLevel.labelPt,    valueEn: expLevel.labelEn },
    { icon: "send",        labelPt: "Por Aplicativo", labelEn: "Apply Via", valuePt: appMethod.labelPt,   valueEn: appMethod.labelEn },
  ];

  const tips: TipItem[] = [];

  tips.push({
    icon: "activity",
    textPt: detectionLabel(postedHoursAgo, sourceName, "pt"),
    textEn: detectionLabel(postedHoursAgo, sourceName, "en"),
  });

  tips.push({
    icon: "clock",
    textPt: `A empresa costuma responder em ${responseTime.labelPt} apos envio da candidatura.`,
    textEn: `Company typically responds within ${responseTime.labelEn} after submission.`,
  });

  tips.push({
    icon: "award",
    textPt: `Nivel esperado: ${expLevel.labelPt}.`,
    textEn: `Expected level: ${expLevel.labelEn}.`,
  });

  tips.push({
    icon: "smartphone",
    textPt: `Como candidatar: ${appMethod.labelPt}.`,
    textEn: `How to apply: ${appMethod.labelEn}.`,
  });

  if (cityProfile) {
    const relocPt = relocationLabel(cityProfile, userLocation, "pt");
    const relocEn = relocationLabel(cityProfile, userLocation, "en");
    if (relocPt && relocEn) {
      tips.push({ icon: "map", textPt: relocPt, textEn: relocEn });
    }
  }

  if (sourceUrls.length > 1) {
    const names = sourceUrls.map((u) => u.name).join(", ");
    tips.push({
      icon: "link",
      textPt: `Esta vaga foi encontrada em ${sourceUrls.length} fontes: ${names}.`,
      textEn: `This job was found on ${sourceUrls.length} sources: ${names}.`,
    });
  }

  return { quickSummary, tips };
}
