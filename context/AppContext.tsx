import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

// ─── Match score computation (client-side, personalized) ───────────────────
// Computes a 0-100 compatibility score between a job and a user profile.
function computeMatchScore(
  jobCategory: string,
  jobTitle: string,
  jobLocation: string,
  profile: { category: string; location: string; profession: string; experienceYears: number },
): number {
  let score = 50; // base

  // Category match (most important signal)
  if (jobCategory === profile.category) score += 30;

  // Title keyword overlap with user profession
  const profWords = profile.profession.toLowerCase().split(/\s+/);
  const titleLower = jobTitle.toLowerCase();
  const titleMatches = profWords.filter((w) => w.length > 3 && titleLower.includes(w)).length;
  score += Math.min(titleMatches * 8, 16);

  // Location match
  const userCity = profile.location.toLowerCase().trim();
  const jobCity = jobLocation.toLowerCase().trim();
  if (userCity && jobCity && jobCity.includes(userCity.split(/[,\s]/)[0])) score += 4;

  // Clamp to [40, 99]
  return Math.max(40, Math.min(99, score));
}

export type JobCategory =
  | "Tecnologia"
  | "Finanças"
  | "Mineração"
  | "Turismo"
  | "Saúde"
  | "Educação"
  | "Construção"
  | "Logística"
  | "Design Gráfico"
  | "Redes Sociais"
  | "Marketing"
  | "Vendas"
  | "Direito"
  | "Recursos Humanos"
  | "Contabilidade"
  | "Agricultura"
  | "Engenharia"
  | "Telecomunicações"
  | "Energia"
  | "Banco"
  | "ONG"
  | "Pesca"
  | "Administrativo";

export type ApplicationStatus =
  | "Enviado"
  | "Em análise"
  | "Rejeitado"
  | "Aceite";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  category: JobCategory;
  salary: string;
  salaryEstimated: boolean;
  matchScore: number;
  isVerified: boolean;
  isFraudRisk: boolean;
  isNew: boolean;
  isUrgent: boolean;
  isFastApply: boolean;
  applicantsToday: number;
  postedHoursAgo: number;
  description: string;
  requirements: string[];
  companyLogo?: string;
  closingSoon: boolean;
  // Geographic & company classification
  province?: string;
  companyType?: string;
  isNewspaper?: boolean;
  // Source tracking (populated by scraper; optional for mock jobs)
  sourceUrl?: string;
  sourceName?: string;
  sourceUrls?: Array<{ name: string; url: string }>;
}

export interface Application {
  id: string;
  job: Job;
  appliedAt: string;
  status: ApplicationStatus;
}

export interface UserProfile {
  name: string;
  profession: string;
  location: string;
  category: JobCategory;
  experienceYears: number;
  cvUploaded: boolean;
  cvFileName: string | null;
  cvFileSize: number | null;
  cvUri: string | null;
  isPremium: boolean;
  premiumPlan: "daily" | "weekly" | "monthly" | null;
  premiumExpiresAt: string | null;
  freeTrialDaysLeft: number;
  language: "pt" | "en";
  theme: "light" | "dark";
  onboardingCompleted: boolean;
}

interface AppContextType {
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
  jobs: Job[];
  jobsLoading: boolean;
  applications: Application[];
  applyToJob: (job: Job, userEmail?: string) => void;
  hasApplied: (jobId: string) => boolean;
  activatePremium: (plan: "daily" | "weekly" | "monthly") => void;
  savedJobs: string[];
  toggleSavedJob: (jobId: string) => void;
  refreshJobs: () => void;
}

export const AppContext = createContext<AppContextType | null>(null);

const MOCK_JOBS: Job[] = [
  {
    id: "1",
    title: "Engenheiro de Software",
    company: "Vodacom Moçambique",
    location: "Maputo",
    category: "Tecnologia",
    salary: "45.000 - 65.000 MT",
    salaryEstimated: false,
    matchScore: 92,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: true,
    applicantsToday: 8,
    postedHoursAgo: 2,
    description:
      "Procuramos um Engenheiro de Software experiente para integrar a nossa equipa de desenvolvimento de produtos digitais.",
    requirements: [
      "3+ anos de experiência em desenvolvimento",
      "React Native ou Flutter",
      "Node.js / Python",
    ],
    closingSoon: false,
  },
  {
    id: "2",
    title: "Analista Financeiro",
    company: "Banco BCI",
    location: "Maputo",
    category: "Finanças",
    salary: "35.000 - 50.000 MT",
    salaryEstimated: false,
    matchScore: 85,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: true,
    isFastApply: false,
    applicantsToday: 23,
    postedHoursAgo: 5,
    description:
      "O Banco BCI procura um Analista Financeiro para o departamento de risco e compliance.",
    requirements: [
      "Licenciatura em Finanças ou Economia",
      "Experiência em análise de risco",
      "Excel avançado",
    ],
    closingSoon: true,
  },
  {
    id: "3",
    title: "Gestor de Projetos - Mineração",
    company: "Kenmare Moma Mining",
    location: "Nampula",
    category: "Mineração",
    salary: "80.000 - 120.000 MT",
    salaryEstimated: false,
    matchScore: 78,
    isVerified: true,
    isFraudRisk: false,
    isNew: false,
    isUrgent: false,
    isFastApply: false,
    applicantsToday: 12,
    postedHoursAgo: 24,
    description:
      "Responsável pela gestão de operações de mineração de ilmenite no complexo de Moma.",
    requirements: [
      "5+ anos em gestão de projetos de mineração",
      "PMP certificação preferencial",
      "Inglês fluente",
    ],
    closingSoon: false,
  },
  {
    id: "4",
    title: "Guia Turístico",
    company: "&Beyond Benguerra Island",
    location: "Inhambane",
    category: "Turismo",
    salary: "15.000 - 25.000 MT",
    salaryEstimated: true,
    matchScore: 71,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: true,
    applicantsToday: 34,
    postedHoursAgo: 3,
    description:
      "Guia turístico para resort de luxo na ilha de Benguerra. Inglês obrigatório.",
    requirements: ["Inglês e Português fluente", "Experiência em turismo", "Natação"],
    closingSoon: false,
  },
  {
    id: "5",
    title: "Especialista de TI",
    company: "Mozambique Communications Institute",
    location: "Maputo",
    category: "Tecnologia",
    salary: "28.000 - 40.000 MT",
    salaryEstimated: true,
    matchScore: 88,
    isVerified: true,
    isFraudRisk: false,
    isNew: false,
    isUrgent: true,
    isFastApply: true,
    applicantsToday: 6,
    postedHoursAgo: 1,
    description:
      "Gestão de infraestrutura de TI e suporte técnico para organização governamental.",
    requirements: ["Licenciatura em TI", "Redes e segurança", "Suporte técnico"],
    closingSoon: true,
  },
  {
    id: "6",
    title: "Médico Geral",
    company: "Hospital Central de Maputo",
    location: "Maputo",
    category: "Saúde",
    salary: "55.000 - 75.000 MT",
    salaryEstimated: false,
    matchScore: 65,
    isVerified: true,
    isFraudRisk: false,
    isNew: false,
    isUrgent: false,
    isFastApply: false,
    applicantsToday: 4,
    postedHoursAgo: 48,
    description: "Médico geral para atendimento em unidade de saúde pública.",
    requirements: [
      "Licenciatura em Medicina",
      "Internato completo",
      "Registo no CRMM",
    ],
    closingSoon: false,
  },
  {
    id: "7",
    title: "Gerente de Vendas",
    company: "Shoprite Mozambique",
    location: "Beira",
    category: "Logística",
    salary: "30.000 - 45.000 MT",
    salaryEstimated: false,
    matchScore: 74,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: false,
    applicantsToday: 17,
    postedHoursAgo: 6,
    description: "Gestão de equipas de vendas e operações de loja na cidade da Beira.",
    requirements: ["Experiência em retalho", "Liderança de equipa", "Excel básico"],
    closingSoon: false,
  },
  {
    id: "8",
    title: "Professor de Inglês",
    company: "British Council Mozambique",
    location: "Maputo",
    category: "Educação",
    salary: "20.000 - 35.000 MT",
    salaryEstimated: true,
    matchScore: 60,
    isVerified: true,
    isFraudRisk: false,
    isNew: false,
    isUrgent: false,
    isFastApply: true,
    applicantsToday: 11,
    postedHoursAgo: 72,
    description: "Ensino de inglês para adultos em contexto empresarial.",
    requirements: ["CELTA ou equivalente", "Inglês nativo ou C2", "Experiência docente"],
    closingSoon: false,
  },
  {
    id: "9",
    title: "Designer Gráfico",
    company: "Agência Criativa Maputo",
    location: "Maputo",
    category: "Design Gráfico",
    salary: "22.000 - 38.000 MT",
    salaryEstimated: false,
    matchScore: 86,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: true,
    applicantsToday: 9,
    postedHoursAgo: 3,
    description: "Criação de materiais visuais para marcas moçambicanas: identidade visual, packaging, publicidade digital e impressa.",
    requirements: ["Adobe Illustrator e Photoshop", "Portfólio comprovado", "Criatividade e atenção ao detalhe"],
    closingSoon: false,
  },
  {
    id: "10",
    title: "Designer UI/UX",
    company: "Technoserve Mozambique",
    location: "Maputo",
    category: "Design Gráfico",
    salary: "35.000 - 55.000 MT",
    salaryEstimated: false,
    matchScore: 79,
    isVerified: true,
    isFraudRisk: false,
    isNew: false,
    isUrgent: true,
    isFastApply: false,
    applicantsToday: 14,
    postedHoursAgo: 18,
    description: "Desenho de interfaces e experiências digitais para plataformas de impacto social em Moçambique.",
    requirements: ["Figma avançado", "Experiência em pesquisa de utilizadores", "Portfólio de apps ou web"],
    closingSoon: true,
  },
  {
    id: "11",
    title: "Gestor de Redes Sociais",
    company: "Cerveja de Moçambique",
    location: "Maputo",
    category: "Redes Sociais",
    salary: "18.000 - 30.000 MT",
    salaryEstimated: false,
    matchScore: 82,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: true,
    applicantsToday: 27,
    postedHoursAgo: 4,
    description: "Gestão das redes sociais da marca: Facebook, Instagram e TikTok. Criação de conteúdo, campanhas e relatórios de desempenho.",
    requirements: ["Experiência em social media marketing", "Produção de conteúdo criativo", "Análise de métricas (Meta Insights, etc.)"],
    closingSoon: false,
  },
  {
    id: "12",
    title: "Content Creator / Influencer Manager",
    company: "MediaMoz Digital",
    location: "Maputo",
    category: "Redes Sociais",
    salary: "15.000 - 25.000 MT",
    salaryEstimated: true,
    matchScore: 74,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: true,
    applicantsToday: 19,
    postedHoursAgo: 6,
    description: "Criação de conteúdo para redes sociais e gestão de parcerias com criadores de conteúdo locais.",
    requirements: ["Presença activa em redes sociais", "Edição de vídeo (CapCut ou Premiere)", "Escrita criativa em PT"],
    closingSoon: false,
  },
  {
    id: "13",
    title: "Especialista em Marketing Digital",
    company: "Standard Bank Mozambique",
    location: "Maputo",
    category: "Marketing",
    salary: "40.000 - 60.000 MT",
    salaryEstimated: false,
    matchScore: 88,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: false,
    applicantsToday: 16,
    postedHoursAgo: 8,
    description: "Planeamento e execução de campanhas de marketing digital, SEO, SEM e email marketing para o sector bancário.",
    requirements: ["Google Ads e Meta Ads", "Google Analytics", "3+ anos em marketing digital"],
    closingSoon: false,
  },
  {
    id: "14",
    title: "Coordenador de Marketing e Comunicação",
    company: "Mozal Aluminium",
    location: "Maputo",
    category: "Marketing",
    salary: "55.000 - 80.000 MT",
    salaryEstimated: false,
    matchScore: 76,
    isVerified: true,
    isFraudRisk: false,
    isNew: false,
    isUrgent: false,
    isFastApply: false,
    applicantsToday: 7,
    postedHoursAgo: 36,
    description: "Coordenação de iniciativas de marketing corporativo, relações públicas e comunicação interna e externa.",
    requirements: ["Licenciatura em Marketing ou Comunicação", "Experiência em B2B", "Inglês fluente"],
    closingSoon: false,
  },
  {
    id: "15",
    title: "Representante Comercial",
    company: "Samsung Mozambique",
    location: "Beira",
    category: "Vendas",
    salary: "20.000 - 35.000 MT",
    salaryEstimated: true,
    matchScore: 80,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: true,
    isFastApply: true,
    applicantsToday: 31,
    postedHoursAgo: 2,
    description: "Vendas de produtos electrónicos Samsung a clientes empresariais e retalho na região de Sofala.",
    requirements: ["Experiência em vendas B2C/B2B", "Carta de condução", "Comunicação e persuasão"],
    closingSoon: false,
  },
  {
    id: "16",
    title: "Gestor de Contas - Telecomunicações",
    company: "Movitel",
    location: "Nampula",
    category: "Vendas",
    salary: "30.000 - 45.000 MT",
    salaryEstimated: false,
    matchScore: 72,
    isVerified: true,
    isFraudRisk: false,
    isNew: false,
    isUrgent: false,
    isFastApply: false,
    applicantsToday: 10,
    postedHoursAgo: 48,
    description: "Gestão de carteira de clientes empresariais de telecomunicações, renovação de contratos e venda de serviços B2B.",
    requirements: ["Experiência em account management", "Telecomunicações ou TI preferencial", "Negociação e CRM"],
    closingSoon: false,
  },
  {
    id: "17",
    title: "Advogado Corporativo",
    company: "Couto, Graça & Associados",
    location: "Maputo",
    category: "Direito",
    salary: "60.000 - 100.000 MT",
    salaryEstimated: false,
    matchScore: 68,
    isVerified: true,
    isFraudRisk: false,
    isNew: false,
    isUrgent: false,
    isFastApply: false,
    applicantsToday: 5,
    postedHoursAgo: 72,
    description: "Assessoria jurídica em direito corporativo, fusões e aquisições, contratos comerciais e direito laboral.",
    requirements: ["Licenciatura em Direito", "Inscrição na OAM", "Inglês e Português fluentes"],
    closingSoon: false,
  },
  {
    id: "18",
    title: "Técnico de Recursos Humanos",
    company: "Corridor Sands Mozambique",
    location: "Maputo",
    category: "Recursos Humanos",
    salary: "25.000 - 40.000 MT",
    salaryEstimated: false,
    matchScore: 83,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: true,
    applicantsToday: 13,
    postedHoursAgo: 5,
    description: "Recrutamento, onboarding, gestão de folha de salários e relações laborais numa empresa de mineração de grande dimensão.",
    requirements: ["Licenciatura em Gestão de RH ou similar", "Conhecimento da lei laboral moçambicana", "Excel avançado"],
    closingSoon: false,
  },
  {
    id: "19",
    title: "Contabilista Sénior",
    company: "Deloitte Moçambique",
    location: "Maputo",
    category: "Contabilidade",
    salary: "45.000 - 70.000 MT",
    salaryEstimated: false,
    matchScore: 90,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: false,
    applicantsToday: 8,
    postedHoursAgo: 10,
    description: "Auditoria financeira, preparação de demonstrações financeiras e conformidade fiscal para clientes multinacionais.",
    requirements: ["Licenciatura em Contabilidade ou Finanças", "ACCA ou equivalente preferencial", "SISCAF e INAS"],
    closingSoon: false,
  },
  {
    id: "20",
    title: "Engenheiro Agrónomo",
    company: "Mozfoods S.A.",
    location: "Chimoio",
    category: "Agricultura",
    salary: "30.000 - 50.000 MT",
    salaryEstimated: false,
    matchScore: 70,
    isVerified: true,
    isFraudRisk: false,
    isNew: false,
    isUrgent: false,
    isFastApply: false,
    applicantsToday: 6,
    postedHoursAgo: 24,
    description: "Supervisão de operações agrícolas de grande escala na província de Manica, incluindo culturas de soja e milho.",
    requirements: ["Licenciatura em Agronomia", "Experiência em agricultura comercial", "Disponibilidade para trabalho de campo"],
    closingSoon: false,
  },
  {
    id: "21",
    title: "Técnico Agrícola de Campo",
    company: "AgriBiz Mozambique",
    location: "Tete",
    category: "Agricultura",
    salary: "18.000 - 28.000 MT",
    salaryEstimated: true,
    matchScore: 65,
    isVerified: true,
    isFraudRisk: false,
    isNew: true,
    isUrgent: false,
    isFastApply: true,
    applicantsToday: 4,
    postedHoursAgo: 12,
    description: "Acompanhamento e assistência técnica a pequenos agricultores nas melhores práticas de cultivo e uso de insumos.",
    requirements: ["Formação técnica em agricultura", "Residência na região de Tete", "Capacidade de comunicação rural"],
    closingSoon: false,
  },
];

const DEFAULT_PROFILE: UserProfile = {
  name: "Utilizador",
  profession: "Profissional",
  location: "Maputo",
  category: "Tecnologia",
  experienceYears: 3,
  cvUploaded: false,
  cvFileName: null,
  cvFileSize: null,
  cvUri: null,
  isPremium: false,
  premiumPlan: null,
  premiumExpiresAt: null,
  freeTrialDaysLeft: 2,
  language: "pt",
  theme: "light",
  onboardingCompleted: false,
};

const STORAGE_KEY = "mozemprego_data";

function deterministicOutcome(appId: string, matchScore: number): ApplicationStatus {
  const hash = appId.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const threshold = matchScore >= 80 ? 0.75 : matchScore >= 60 ? 0.55 : 0.35;
  return (hash % 100) / 100 < threshold ? "Aceite" : "Rejeitado";
}

const STATUS_DELAYS = {
  toReview: 25_000,
  toFinal: 70_000,
};

function applyScores(rawJobs: Omit<Job, "matchScore">[], profile: UserProfile): Job[] {
  return rawJobs.map((j) => ({
    ...j,
    matchScore: computeMatchScore(j.category, j.title, j.location, profile),
  }));
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [applications, setApplications] = useState<Application[]>([]);
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS);
  const [jobsLoading, setJobsLoading] = useState(false);

  const profileRef = useRef(profile);
  const savedJobsRef = useRef(savedJobs);
  useEffect(() => { profileRef.current = profile; }, [profile]);
  useEffect(() => { savedJobsRef.current = savedJobs; }, [savedJobs]);

  const fetchJobs = useCallback(async (currentProfile: UserProfile) => {
    setJobsLoading(true);
    try {
      const domain = process.env.EXPO_PUBLIC_DOMAIN;
      if (!domain) throw new Error("no domain");
      const res = await fetch(`https://${domain}/api/jobs`, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) throw new Error("api error");
      const data: { ok: boolean; jobs: Omit<Job, "matchScore">[] } = await res.json();
      if (data.ok && Array.isArray(data.jobs)) {
        setJobs(applyScores(data.jobs, currentProfile));
        setJobsLoading(false);
        return;
      }
    } catch {
      // fall through to mock
    }
    setJobs(applyScores(MOCK_JOBS, currentProfile));
    setJobsLoading(false);
  }, []);

  const refreshJobs = useCallback(() => { fetchJobs(profileRef.current); }, [fetchJobs]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((data) => {
      let loadedProfile: UserProfile = DEFAULT_PROFILE;
      if (data) {
        try {
          const parsed = JSON.parse(data);
          if (parsed.profile) { loadedProfile = parsed.profile; setProfile(parsed.profile); }
          if (parsed.applications) setApplications(parsed.applications);
          if (parsed.savedJobs) setSavedJobs(parsed.savedJobs);
        } catch {
          // ignore
        }
      }
      fetchJobs(loadedProfile);
    });
  }, [fetchJobs]);

  const save = useCallback(
    (
      p: UserProfile,
      apps: Application[],
      saved: string[],
    ) => {
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ profile: p, applications: apps, savedJobs: saved }),
      );
    },
    [],
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setApplications((prev) => {
        let changed = false;
        const now = Date.now();
        const next = prev.map((app) => {
          const ageMs = now - new Date(app.appliedAt).getTime();
          if (app.status === "Enviado" && ageMs >= STATUS_DELAYS.toReview) {
            changed = true;
            return { ...app, status: "Em análise" as ApplicationStatus };
          }
          if (app.status === "Em análise" && ageMs >= STATUS_DELAYS.toFinal) {
            changed = true;
            return {
              ...app,
              status: deterministicOutcome(app.id, app.job.matchScore),
            };
          }
          return app;
        });
        if (changed) {
          save(profileRef.current, next, savedJobsRef.current);
          return next;
        }
        return prev;
      });
    }, 5_000);
    return () => clearInterval(interval);
  }, [save]);

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setProfile((prev) => {
        const next = { ...prev, ...updates };
        save(next, applications, savedJobs);
        return next;
      });
    },
    [applications, savedJobs, save],
  );

  const applyToJob = useCallback(
    (job: Job, userEmail?: string) => {
      setApplications((prev) => {
        if (prev.find((a) => a.job.id === job.id)) return prev;
        const next: Application[] = [
          ...prev,
          {
            id: `app_${Date.now()}`,
            job,
            appliedAt: new Date().toISOString(),
            status: "Enviado",
          },
        ];
        save(profileRef.current, next, savedJobsRef.current);

        if (userEmail) {
          const domain = process.env.EXPO_PUBLIC_DOMAIN;
          const apiBase = domain ? `https://${domain}` : "";
          if (apiBase) {
            fetch(`${apiBase}/api/email/apply-confirmation`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userEmail,
                userName: profileRef.current.name,
                jobTitle: job.title,
                company: job.company,
                location: job.location,
                cvFileName: profileRef.current.cvUploaded ? profileRef.current.cvFileName : null,
              }),
            }).catch(() => {});
          }
        }

        return next;
      });
    },
    [save],
  );

  const hasApplied = useCallback(
    (jobId: string) => applications.some((a) => a.job.id === jobId),
    [applications],
  );

  const activatePremium = useCallback(
    (plan: "daily" | "weekly" | "monthly") => {
      const durations = { daily: 1, weekly: 7, monthly: 30 };
      const expiresAt = new Date(
        Date.now() + durations[plan] * 24 * 60 * 60 * 1000,
      ).toISOString();
      setProfile((prev) => {
        const next = {
          ...prev,
          isPremium: true,
          premiumPlan: plan,
          premiumExpiresAt: expiresAt,
        };
        save(next, applications, savedJobs);
        return next;
      });
    },
    [applications, savedJobs, save],
  );

  const toggleSavedJob = useCallback(
    (jobId: string) => {
      setSavedJobs((prev) => {
        const next = prev.includes(jobId)
          ? prev.filter((id) => id !== jobId)
          : [...prev, jobId];
        save(profile, applications, next);
        return next;
      });
    },
    [profile, applications, save],
  );

  return (
    <AppContext.Provider
      value={{
        profile,
        updateProfile,
        jobs,
        jobsLoading,
        applications,
        applyToJob,
        hasApplied,
        activatePremium,
        savedJobs,
        toggleSavedJob,
        refreshJobs,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
