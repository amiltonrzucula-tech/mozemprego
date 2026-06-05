export type Language = "pt" | "en";

export type Translations = typeof pt;

export const pt = {
  // ─── Common ───
  common: {
    cancel: "Cancelar",
    ok: "OK",
    confirm: "Confirmar",
  },

  // ─── Tab bar ───
  tabs: {
    home: "Início",
    explore: "Explorar",
    applications: "Candidaturas",
    profile: "Perfil",
  },

  // ─── Home screen ───
  home: {
    greeting: (name: string) => {
      const h = new Date().getHours();
      const g = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
      return `${g}, ${name}`;
    },
    matchCount: (n: number) => `${n} vagas para si`,
    premium: "Premium",
    trialLeft: (n: number) => `${n}d grátis`,
    trialBanner: (n: number) =>
      `Período de avaliação: ${n} dias grátis. Activa Premium para candidaturas ilimitadas.`,
    topMatches: "Melhor compatibilidade",
    seeAll: "Ver tudo",
    highChance: "Alta chance de contratação",
    exploreByArea: "Explorar por área",
    recommended: "Vagas recomendadas",
    jobCount: (n: number) => `${n} vagas`,
    noJobs: "Nenhuma vaga encontrada",
    noJobsHint: "Tente outra categoria ou actualiza o seu perfil",
    estimated: "est.",
    allSources: "Todas as fontes",
    allProvinces: "Todas as provincias",
    sourceLinkedIn: "LinkedIn",
    sourceFacebook: "Facebook",
    sourceJornal: "Jornais",
    sourceWeb: "Web",
    sourceMoz: "MozEmprego",
    sourceFilterLabel: "Fonte",
    provinceFilterLabel: "Provincia",
    facebookTip: "Vaga do Facebook: use linguagem directa e mencione que viu o anuncio no Facebook.",
    linkedinTip: "Vaga do LinkedIn: perfil actualizado aumenta as hipoteses.",
    jornalTip: "Vaga de jornal: siga exactamente as instrucoes de candidatura publicadas.",
  },

  // ─── Explore screen ───
  explore: {
    title: "Explorar vagas",
    searchPlaceholder: "Cargo, empresa, cidade...",
    sortMatch: "Compatibilidade",
    sortRecent: "Mais recente",
    sortSalary: "Salário",
    noResults: "Sem resultados",
    noResultsHint: "Tente palavras-chave diferentes",
    filters: "Filtros",
    filtersTitle: "Filtrar vagas",
    filtersClear: "Limpar tudo",
    filtersApply: "Ver resultados",
    filterProvince: "Provincia",
    filterProvinceAll: "Todas as provincias",
    filterCompanyType: "Tipo de empresa",
    filterCompanyAll: "Todos os tipos",
    filterNewspaper: "Vagas de Jornal",
    filterNewspaperDesc: "Vagas publicadas em jornais moçambicanos (digitalizadas)",
    companyTypes: {
      Privada: "Privada",
      Publica: "Publica",
      ONG: "ONG",
      Multinacional: "Multinacional",
    } as Record<string, string>,
    activeFilters: (n: number) => `${n} filtro${n !== 1 ? "s" : ""} activo${n !== 1 ? "s" : ""}`,
  },

  // ─── Applications screen ───
  applications: {
    title: "As minhas candidaturas",
    subtitle: (n: number) =>
      `${n} candidatura${n !== 1 ? "s" : ""} enviada${n !== 1 ? "s" : ""}`,
    noApplications: "Nenhuma candidatura",
    noApplicationsHint: "Candidate-se a vagas e acompanhe o estado aqui",
    filterAll: "Todos",
    statuses: {
      Enviado: "Enviado",
      "Em análise": "Em análise",
      Rejeitado: "Rejeitado",
      Aceite: "Aceite",
    } as Record<string, string>,
  },

  // ─── Profile screen ───
  profile: {
    activatePremium: "Activar Premium",
    premiumActive: (plan: string) => `Premium · ${plan}`,
    sectionProfessional: "Perfil profissional",
    cv: "O meu CV",
    cvLoaded: "Carregado",
    cvNotLoaded: "Não carregado",
    location: "Localização",
    area: "Área profissional",
    experience: "Anos de experiência",
    experienceValue: (n: number) => `${n}+ anos`,
    statsApplications: "Candidaturas",
    statsInReview: "Em análise",
    statsAccepted: "Aceites",
    sectionPreferences: "Preferências",
    language: "Idioma",
    languagePt: "Português",
    languageEn: "English",
    theme: "Modo escuro",
    themeLight: "Claro",
    themeDark: "Escuro",
    resetProfile: "Refazer perfil",
    shareApp: "Partilhar aplicação",
    howItWorks: "Como funciona",
    sectionMore: "Mais",
    signOut: "Terminar sessão",
    signOutConfirm: "Tens a certeza que queres terminar a sessão?",
    footerVersion: "MozEmprego v1.0.0",
    footerTagline: "Feito com dedicação para Moçambique",
  },

  // ─── Job detail screen ───
  jobDetail: {
    title: "Detalhe da vaga",
    notFound: "Vaga não encontrada",
    back: "Voltar",
    compatibility: "Compatibilidade",
    salary: "Salário",
    highChance: "Alta chance de contratação",
    estimated: "estimado",
    applicantsToday: (n: number) => `${n} pessoas candidataram-se hoje`,
    descriptionTitle: "Descrição da função",
    requirementsTitle: "Requisitos",
    aboutCompany: "Sobre a empresa",
    verified: "Verificada",
    confirmed: "Confirmada",
    newJob: "Nova vaga",
    urgent: "Urgente",
    closingSoon: "A fechar em breve",
    apply: "Candidatar agora",
    applied: "Candidatado",
    postedHours: (h: number) => `há ${h}h`,
    postedDays: (d: number) => `há ${d}d`,
    share: "Partilhar",
    shareMessage: (title: string, company: string, location: string, salary: string, score: number, url: string) =>
      `Encontrei esta vaga no MozEmprego e achei que podias ter interesse:\n\n${title}\n${company} · ${location}\n\nSalário: ${salary}\nCompatibilidade: ${score}%\n\n${url}\n\nDescarrega a app MozEmprego e candidata-te!`,
  },

  // ─── Job card ───
  jobCard: {
    verified: "Verificada",
    newJob: "Nova",
    urgent: "Urgente",
    fastApply: "Rapida",
    estimated: "estimado",
    compatible: "compativel",
    highDemand: "Alta procura",
    fewSpots: "Poucas vagas",
    applicantsCount: (n: number) => `+${n} candidatos`,
    postedAgo: (h: number) => {
      if (h < 1) return "Agora";
      if (h < 24) return `Ha ${h}h`;
      if (h < 48) return "Ontem";
      return `Ha ${Math.floor(h / 24)}d`;
    },
    closingSoon: "A fechar em breve",
    apply: "Candidatar agora",
    applied: "Candidatado",
  },

  // Category labels (display only - internal value stays in PT)
  categories: {
    Todos: "Todos",
    Tecnologia: "Tecnologia",
    "Design Gráfico": "Design Gráfico",
    "Redes Sociais": "Redes Sociais",
    Marketing: "Marketing",
    Vendas: "Vendas",
    "Finanças": "Finanças",
    Contabilidade: "Contabilidade",
    "Recursos Humanos": "Recursos Humanos",
    Direito: "Direito",
    "Mineração": "Mineração",
    Turismo: "Turismo",
    "Saúde": "Saúde",
    "Educação": "Educação",
    "Construção": "Construção",
    "Logística": "Logística",
    Agricultura: "Agricultura",
    Engenharia: "Engenharia",
    "Telecomunicações": "Telecomunicações",
    Energia: "Energia",
    Banco: "Banco",
    ONG: "ONG",
    Pesca: "Pesca",
    Administrativo: "Administrativo",
  } as Record<string, string>,

  // ─── Onboarding ───
  onboarding: {
    brand: "MozEmprego",
    stepOf: (step: number, total: number) => `${step} / ${total}`,
    step0Title: "Bem-vindo ao MozEmprego",
    step0Subtitle:
      "O assistente inteligente de emprego em Moçambique. Começa por nos contar um pouco sobre ti.",
    step1Title: "Área de atuação",
    step1Subtitle:
      "Escolhe a tua área principal para receberes vagas personalizadas.",
    step2Title: "Localização e experiência",
    step2Subtitle:
      "Encontramos vagas mais próximas de ti e adequadas ao teu nível.",
    namePlaceholder: "Ex: João Silva",
    nameLabel: "Nome completo",
    professionLabel: "Profissão",
    professionPlaceholder: "Ex: Engenheiro de Software",
    cvLabel: "Curriculum Vitae (CV)",
    cvHint: "Opcional - o teu CV sera enviado automaticamente ao candidatares",
    cvUpload: "Carregar CV",
    cvChange: "Alterar CV",
    cvRemove: "Remover",
    cityLabel: "Cidade",
    cityPlaceholder: "Ex: Maputo",
    experienceLabel: "Anos de experiência",
    continueBtn: "Continuar",
    finishBtn: "Começar a encontrar emprego",
    backBtn: "Voltar",
  },

  // ─── Premium modal ───
  premium: {
    badge: "MozEmprego Premium",
    title: "Encontra emprego\nmais rápido",
    subtitle:
      "Subscreve e acede a todas as funcionalidades sem limites",
    features: [
      "Vagas ilimitadas por dia",
      "Score de compatibilidade detalhado",
      "Candidatura em 1 clique sem limites",
      "Alertas personalizados em tempo real",
      "Análise automática de CV",
      "Suporte prioritário",
    ],
    choosePlan: "Escolhe o teu plano",
    paymentMethod: "Método de pagamento",
    mostPopular: "MAIS POPULAR",
    continueBtn: (price: string) => `Continuar · ${price}`,
    securePayment: (method: string) => `Pagamento seguro via ${method}`,
    confirmTitle: "Confirmar pagamento",
    summaryPlan: "Plano",
    summaryMethod: "Método",
    summaryTotal: "Total",
    phoneLabel: (method: string) => `Número de telefone ${method}`,
    phonePlaceholder: "84 XXX XXXX",
    phoneInfo: (method: string) =>
      `Receberás um pedido de pagamento ${method} no teu telemóvel. Aceita para activar o Premium.`,
    payBtn: (price: string, method: string) => `Pagar ${price} via ${method}`,
    waitingTitle: "Aguarda a confirmação",
    waitingText: (phone: string) =>
      `Um pedido de pagamento foi enviado para ${phone}.\nConfirma no teu telefone para activar o Premium.`,
    successTitle: "Premium activado!",
    successText: (plan: string) =>
      `O teu plano ${plan} está activo. Aproveita o acesso ilimitado!`,
    errorTitle: "Pagamento falhado",
    defaultError: "Ocorreu um erro. Tenta novamente.",
    retryBtn: "Tentar novamente",
    cancelBtn: "Cancelar",
    continueAfterSuccess: "Continuar",
    plans: {
      daily: { name: "Diário", description: "Acesso completo por 1 dia", period: "/dia" },
      weekly: { name: "Semanal", description: "Acesso completo por 7 dias", period: "/semana" },
      monthly: { name: "Mensal", description: "Acesso completo por 30 dias", period: "/mês" },
    } as Record<string, { name: string; description: string; period: string }>,
  },
};

export const en: Translations = {
  common: {
    cancel: "Cancel",
    ok: "OK",
    confirm: "Confirm",
  },

  tabs: {
    home: "Home",
    explore: "Explore",
    applications: "Applications",
    profile: "Profile",
  },

  home: {
    greeting: (name: string) => {
      const h = new Date().getHours();
      const g = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
      return `${g}, ${name}`;
    },
    matchCount: (n: number) => `${n} jobs for you`,
    premium: "Premium",
    trialLeft: (n: number) => `${n}d free`,
    trialBanner: (n: number) =>
      `Free trial: ${n} days remaining. Activate Premium for unlimited applications.`,
    topMatches: "Best matches",
    seeAll: "See all",
    highChance: "High chance of hire",
    exploreByArea: "Explore by area",
    recommended: "Recommended jobs",
    jobCount: (n: number) => `${n} jobs`,
    noJobs: "No jobs found",
    noJobsHint: "Try a different category or update your profile",
    estimated: "est.",
    allSources: "All sources",
    allProvinces: "All provinces",
    sourceLinkedIn: "LinkedIn",
    sourceFacebook: "Facebook",
    sourceJornal: "Newspapers",
    sourceWeb: "Web",
    sourceMoz: "MozEmprego",
    sourceFilterLabel: "Source",
    provinceFilterLabel: "Province",
    facebookTip: "Facebook job: use direct language and mention you saw the post on Facebook.",
    linkedinTip: "LinkedIn job: an updated profile increases your chances.",
    jornalTip: "Newspaper job: follow the application instructions exactly as published.",
  },

  explore: {
    title: "Explore jobs",
    searchPlaceholder: "Role, company, city...",
    sortMatch: "Match",
    sortRecent: "Most recent",
    sortSalary: "Salary",
    noResults: "No results",
    noResultsHint: "Try different keywords",
    filters: "Filters",
    filtersTitle: "Filter jobs",
    filtersClear: "Clear all",
    filtersApply: "See results",
    filterProvince: "Province",
    filterProvinceAll: "All provinces",
    filterCompanyType: "Company type",
    filterCompanyAll: "All types",
    filterNewspaper: "Newspaper Jobs",
    filterNewspaperDesc: "Jobs published in Mozambican newspapers (digitised)",
    companyTypes: {
      Privada: "Private",
      Publica: "Public",
      ONG: "NGO",
      Multinacional: "Multinational",
    } as Record<string, string>,
    activeFilters: (n: number) => `${n} active filter${n !== 1 ? "s" : ""}`,
  },

  applications: {
    title: "My applications",
    subtitle: (n: number) =>
      `${n} application${n !== 1 ? "s" : ""} submitted`,
    noApplications: "No applications yet",
    noApplicationsHint: "Apply to jobs and track your status here",
    filterAll: "All",
    statuses: {
      Enviado: "Submitted",
      "Em análise": "Under review",
      Rejeitado: "Rejected",
      Aceite: "Accepted",
    },
  },

  profile: {
    activatePremium: "Activate Premium",
    premiumActive: (plan: string) => `Premium · ${plan}`,
    sectionProfessional: "Professional profile",
    cv: "My CV",
    cvLoaded: "Uploaded",
    cvNotLoaded: "Not uploaded",
    location: "Location",
    area: "Professional area",
    experience: "Years of experience",
    experienceValue: (n: number) => `${n}+ years`,
    statsApplications: "Applications",
    statsInReview: "Under review",
    statsAccepted: "Accepted",
    sectionPreferences: "Preferences",
    language: "Language",
    languagePt: "Português",
    languageEn: "English",
    theme: "Dark mode",
    themeLight: "Light",
    themeDark: "Dark",
    resetProfile: "Redo profile",
    shareApp: "Share app",
    howItWorks: "How it works",
    sectionMore: "More",
    signOut: "Sign out",
    signOutConfirm: "Are you sure you want to sign out?",
    footerVersion: "MozEmprego v1.0.0",
    footerTagline: "Built with dedication for Mozambique",
  },

  jobDetail: {
    title: "Job details",
    notFound: "Job not found",
    back: "Go back",
    compatibility: "Compatibility",
    salary: "Salary",
    highChance: "High chance of hire",
    estimated: "estimated",
    applicantsToday: (n: number) => `${n} people applied today`,
    descriptionTitle: "Job description",
    requirementsTitle: "Requirements",
    aboutCompany: "About the company",
    verified: "Verified",
    confirmed: "Confirmed",
    newJob: "New job",
    urgent: "Urgent",
    closingSoon: "Closing soon",
    apply: "Apply now",
    applied: "Applied",
    postedHours: (h: number) => `${h}h ago`,
    postedDays: (d: number) => `${d}d ago`,
    share: "Share",
    shareMessage: (title: string, company: string, location: string, salary: string, score: number, url: string) =>
      `I found this job on MozEmprego and thought you might be interested:\n\n${title}\n${company} · ${location}\n\nSalary: ${salary}\nCompatibility: ${score}%\n\n${url}\n\nDownload MozEmprego and apply!`,
  },

  jobCard: {
    verified: "Verified",
    newJob: "New",
    urgent: "Urgent",
    fastApply: "Fast",
    estimated: "estimated",
    compatible: "match",
    highDemand: "High demand",
    fewSpots: "Few spots",
    applicantsCount: (n: number) => `+${n} applicants`,
    postedAgo: (h: number) => {
      if (h < 1) return "Just now";
      if (h < 24) return `${h}h ago`;
      if (h < 48) return "Yesterday";
      return `${Math.floor(h / 24)}d ago`;
    },
    closingSoon: "Closing soon",
    apply: "Apply now",
    applied: "Applied",
  },

  categories: {
    Todos: "All",
    Tecnologia: "Technology",
    "Design Gráfico": "Graphic Design",
    "Redes Sociais": "Social Media",
    Marketing: "Marketing",
    Vendas: "Sales",
    "Finanças": "Finance",
    Contabilidade: "Accounting",
    "Recursos Humanos": "Human Resources",
    Direito: "Law",
    "Mineração": "Mining",
    Turismo: "Tourism",
    "Saúde": "Health",
    "Educação": "Education",
    "Construção": "Construction",
    "Logística": "Logistics",
    Agricultura: "Agriculture",
    Engenharia: "Engineering",
    "Telecomunicações": "Telecommunications",
    Energia: "Energy",
    Banco: "Banking",
    ONG: "NGO",
    Pesca: "Fisheries",
    Administrativo: "Administration",
  },

  onboarding: {
    brand: "MozEmprego",
    stepOf: (step: number, total: number) => `${step} / ${total}`,
    step0Title: "Welcome to MozEmprego",
    step0Subtitle:
      "Your smart job-finding assistant for Mozambique. Let's start by learning a bit about you.",
    step1Title: "Your field",
    step1Subtitle:
      "Choose your main area to receive personalised job recommendations.",
    step2Title: "Location & experience",
    step2Subtitle:
      "We'll find jobs closer to you and matched to your level.",
    cvLabel: "Curriculum Vitae (CV)",
    cvHint: "Optional - your CV will be sent automatically when you apply",
    cvUpload: "Upload CV",
    cvChange: "Change CV",
    cvRemove: "Remove",
    namePlaceholder: "e.g. João Silva",
    nameLabel: "Full name",
    professionLabel: "Profession",
    professionPlaceholder: "e.g. Software Engineer",
    cityLabel: "City",
    cityPlaceholder: "e.g. Maputo",
    experienceLabel: "Years of experience",
    continueBtn: "Continue",
    finishBtn: "Start finding jobs",
    backBtn: "Back",
  },

  premium: {
    badge: "MozEmprego Premium",
    title: "Find your job\nfaster",
    subtitle:
      "Subscribe and access all features without limits",
    features: [
      "Unlimited jobs per day",
      "Detailed compatibility score",
      "One-click applications without limits",
      "Real-time personalised alerts",
      "Automatic CV analysis",
      "Priority support",
    ],
    choosePlan: "Choose your plan",
    paymentMethod: "Payment method",
    mostPopular: "MOST POPULAR",
    continueBtn: (price: string) => `Continue · ${price}`,
    securePayment: (method: string) => `Secure payment via ${method}`,
    confirmTitle: "Confirm payment",
    summaryPlan: "Plan",
    summaryMethod: "Method",
    summaryTotal: "Total",
    phoneLabel: (method: string) => `${method} phone number`,
    phonePlaceholder: "84 XXX XXXX",
    phoneInfo: (method: string) =>
      `You'll receive a ${method} payment request on your phone. Accept it to activate Premium.`,
    payBtn: (price: string, method: string) => `Pay ${price} via ${method}`,
    waitingTitle: "Waiting for confirmation",
    waitingText: (phone: string) =>
      `A payment request was sent to ${phone}.\nConfirm on your phone to activate Premium.`,
    successTitle: "Premium activated!",
    successText: (plan: string) =>
      `Your ${plan} plan is now active. Enjoy unlimited access!`,
    errorTitle: "Payment failed",
    defaultError: "Something went wrong. Please try again.",
    retryBtn: "Try again",
    cancelBtn: "Cancel",
    continueAfterSuccess: "Continue",
    plans: {
      daily: { name: "Daily", description: "Full access for 1 day", period: "/day" },
      weekly: { name: "Weekly", description: "Full access for 7 days", period: "/week" },
      monthly: { name: "Monthly", description: "Full access for 30 days", period: "/month" },
    },
  },
};

const translations: Record<Language, Translations> = { pt, en };

export default translations;
