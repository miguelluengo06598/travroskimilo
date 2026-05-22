export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  duration: number;
  createdAt: string;
  tags: string[];
}

export interface UserPreferences {
  sidebarOpen: boolean;
  theme: "light" | "dark" | "system";
  recentVideos: string[];
}

export interface AppState {
  videos: Video[];
  preferences: UserPreferences;
}

// ─── Character Types (Supabase-ready) ───────────────────────────────

export interface Character {
  id: string;
  createdAt: string;
  updatedAt: string;

  // ── Identidad ──
  nombre: string;
  apodo: string;
  edad: number | null;
  genero: string;
  ocupacion: string;
  nacionalidad: string;

  // ── Apariencia ──
  altura: string;
  peso: string;
  colorOjos: string;
  colorCabello: string;
  rasgosDistintivos: string;
  estiloVestimenta: string;

  // ── Personalidad ──
  arquetipo: string;
  fortalezas: string;
  debilidades: string;
  miedos: string;
  motivaciones: string;
  metas: string;

  // ── Voz y comunicación ──
  tonoVoz: string;
  estiloHabla: string;
  frasesTipicas: string;
  lenguajeCorporal: string;

  // ── Background ──
  historiaBreve: string;
  familia: string;
  educacion: string;
  conflictosInternos: string;
  conflictosExternos: string;
  relacionesClave: string;
  mundoEntorno: string;

  // ── Configuración IA ──
  instruccionesSistema: string;
  temperatura: number;
  modeloPreferido: string;
  tags: string[];

  // ── Assets ──
  avatarUrl: string;
}

export type CharacterFormData = Omit<
  Character,
  "id" | "createdAt" | "updatedAt"
>;

export const DEFAULT_CHARACTER: CharacterFormData = {
  nombre: "",
  apodo: "",
  edad: null,
  genero: "",
  ocupacion: "",
  nacionalidad: "",
  altura: "",
  peso: "",
  colorOjos: "",
  colorCabello: "",
  rasgosDistintivos: "",
  estiloVestimenta: "",
  arquetipo: "",
  fortalezas: "",
  debilidades: "",
  miedos: "",
  motivaciones: "",
  metas: "",
  tonoVoz: "",
  estiloHabla: "",
  frasesTipicas: "",
  lenguajeCorporal: "",
  historiaBreve: "",
  familia: "",
  educacion: "",
  conflictosInternos: "",
  conflictosExternos: "",
  relacionesClave: "",
  mundoEntorno: "",
  instruccionesSistema: "",
  temperatura: 0.7,
  modeloPreferido: "gpt-4o",
  tags: [],
  avatarUrl: "",
};

// ─── Script Types ───────────────────────────────────────────────────

export type ScriptStatus = "draft" | "ready" | "recorded";
export type Platform = "tiktok" | "instagram" | "youtube" | "facebook";

export interface ScriptVersion {
  id: string;
  createdAt: string;
  content: string;
  title: string;
}

export interface Script {
  id: string;
  title: string;
  content: string;
  characterId: string | null;
  backgroundId: string;
  platform: Platform;
  categoryTags: string[];
  duration: string;
  music: string;
  status: ScriptStatus;
  versions: ScriptVersion[];
  createdAt: string;
  updatedAt: string;
}

export interface ScriptFormData {
  title: string;
  content: string;
  characterId: string | null;
  backgroundId: string;
  platform: Platform;
  categoryTags: string[];
  duration: string;
  music: string;
  status: ScriptStatus;
}

export const DEFAULT_SCRIPT_FORM: ScriptFormData = {
  title: "",
  content: "",
  characterId: null,
  backgroundId: "gradient-1",
  platform: "tiktok",
  categoryTags: [],
  duration: "",
  music: "",
  status: "draft",
};

export const PLATFORMS: { id: Platform; label: string; ratio: string }[] = [
  { id: "tiktok", label: "TikTok", ratio: "9/16" },
  { id: "instagram", label: "Instagram Reels", ratio: "9/16" },
  { id: "youtube", label: "YouTube Shorts", ratio: "9/16" },
  { id: "facebook", label: "Facebook", ratio: "4/5" },
];

export const BACKGROUNDS: {
  id: string;
  name: string;
  style: string;
  textColor: string;
}[] = [
  {
    id: "gradient-1",
    name: "Amanecer",
    style: "linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)",
    textColor: "#1f2937",
  },
  {
    id: "gradient-2",
    name: "Océano",
    style: "linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)",
    textColor: "#1e3a5f",
  },
  {
    id: "gradient-3",
    name: "Atardecer",
    style: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
    textColor: "#7c2d12",
  },
  {
    id: "gradient-4",
    name: "Bosque",
    style: "linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)",
    textColor: "#14532d",
  },
  {
    id: "gradient-5",
    name: "Neón",
    style: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    textColor: "#ffffff",
  },
  {
    id: "gradient-6",
    name: "Minimal",
    style: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
    textColor: "#374151",
  },
];

// ─── Subscription Types ─────────────────────────────────────────────

export type SubscriptionCycle = "monthly" | "quarterly" | "annual";
export type SubscriptionStatus = "active" | "paused" | "inactive";

export interface Subscription {
  id: string;
  name: string;
  cost: number;
  cycle: SubscriptionCycle;
  status: SubscriptionStatus;
  email: string;
  password: string;
  url: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionFormData {
  name: string;
  cost: number;
  cycle: SubscriptionCycle;
  status: SubscriptionStatus;
  email: string;
  password: string;
  url: string;
  notes: string;
}

export interface StatusHistoryEntry {
  id: string;
  subscriptionId: string;
  from: SubscriptionStatus;
  to: SubscriptionStatus;
  changedAt: string;
}

export const DEFAULT_SUBSCRIPTION_FORM: SubscriptionFormData = {
  name: "",
  cost: 0,
  cycle: "monthly",
  status: "active",
  email: "",
  password: "",
  url: "",
  notes: "",
};

export const CYCLE_LABELS: Record<SubscriptionCycle, string> = {
  monthly: "Mensual",
  quarterly: "Trimestral",
  annual: "Anual",
};

export const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  active: "Activa",
  paused: "Pausada",
  inactive: "Inactiva",
};

// ─── Idea Types ─────────────────────────────────────────────────────

export type IdeaCategory =
  | "humor"
  | "tutorial"
  | "vlog"
  | "reaccion"
  | "experiencia"
  | "motivacion"
  | "critica"
  | "otro";

export interface Idea {
  id: string;
  concept: string;
  category: IdeaCategory;
  characters: string;
  hook: string;
  reference: string;
  createdAt: string;
  updatedAt: string;
}

export interface IdeaFormData {
  concept: string;
  category: IdeaCategory;
  characters: string;
  hook: string;
  reference: string;
}

export const DEFAULT_IDEA_FORM: IdeaFormData = {
  concept: "",
  category: "humor",
  characters: "",
  hook: "",
  reference: "",
};

export const IDEA_CATEGORIES: { id: IdeaCategory; label: string }[] = [
  { id: "humor", label: "Humor" },
  { id: "tutorial", label: "Tutorial" },
  { id: "vlog", label: "Vlog" },
  { id: "reaccion", label: "Reacción" },
  { id: "experiencia", label: "Experiencia" },
  { id: "motivacion", label: "Motivación" },
  { id: "critica", label: "Crítica" },
  { id: "otro", label: "Otro" },
];

export const CATEGORY_COLORS: Record<
  IdeaCategory,
  { bg: string; text: string; border: string; dot: string }
> = {
  humor: {
    bg: "bg-purple-50",
    text: "text-purple-700",
    border: "border-purple-200",
    dot: "bg-purple-500",
  },
  tutorial: {
    bg: "bg-blue-50",
    text: "text-blue-700",
    border: "border-blue-200",
    dot: "bg-blue-500",
  },
  vlog: {
    bg: "bg-pink-50",
    text: "text-pink-700",
    border: "border-pink-200",
    dot: "bg-pink-500",
  },
  reaccion: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    border: "border-amber-200",
    dot: "bg-amber-500",
  },
  experiencia: {
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-200",
    dot: "bg-green-500",
  },
  motivacion: {
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
  },
  critica: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-200",
    dot: "bg-red-500",
  },
  otro: {
    bg: "bg-gray-100",
    text: "text-gray-700",
    border: "border-gray-200",
    dot: "bg-gray-500",
  },
};

// ─── Analytics Types ────────────────────────────────────────────────

export type AnalyticsPlatform = "TikTok" | "Instagram" | "YouTube" | "Facebook";

export interface VideoMetrics {
  id: string;
  platform: AnalyticsPlatform;
  title: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  followers: number;
  date: string;
  notes?: string;
  engagementRate?: number;
  createdAt: string;
}

export interface VideoMetricsFormData {
  platform: AnalyticsPlatform;
  title: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  followers: number;
  date: string;
  notes: string;
}

export interface PlatformMetrics {
  platform: AnalyticsPlatform;
  totalVideos: number;
  totalViews: number;
  totalLikes: number;
  avgEngagement: number;
  currentFollowers: number;
  topVideo: VideoMetrics | null;
}

export interface GlobalMetrics {
  totalViews: number;
  totalFollowers: number;
  avgEngagementRate: number;
  mostViewedVideo: VideoMetrics | null;
  topPlatform: AnalyticsPlatform | "";
  totalVideos: number;
}

export const ANALYTICS_PLATFORMS: { id: AnalyticsPlatform; label: string; color: string; gradient: string }[] = [
  { id: "TikTok", label: "TikTok", color: "#000000", gradient: "from-gray-900 to-black" },
  { id: "Instagram", label: "Instagram", color: "#ec4899", gradient: "from-pink-500 to-violet-500" },
  { id: "YouTube", label: "YouTube", color: "#ef4444", gradient: "from-red-500 to-red-600" },
  { id: "Facebook", label: "Facebook", color: "#3b82f6", gradient: "from-blue-500 to-blue-600" },
];

export const DEFAULT_ANALYTICS_FORM: VideoMetricsFormData = {
  platform: "TikTok",
  title: "",
  views: 0,
  likes: 0,
  comments: 0,
  shares: 0,
  followers: 0,
  date: new Date().toISOString().split("T")[0],
  notes: "",
};
