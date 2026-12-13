export type Role = "fisher" | "student" | "company" | "public";
export type CustomAiProvider = "openai" | "anthropic" | "gemini" | "openrouter";
export type AiProvider = "builtin" | CustomAiProvider;
export interface AiSettings {
  provider: AiProvider;
  model: string;
}
export type AiRequestConfig =
  | { provider: "builtin" }
  | { provider: CustomAiProvider; model: string; apiKey: string };
export type TrapStatus = "Detected" | "Hauled" | "Weighed" | "Recycled";
export type Period = "monthly" | "quarterly" | "yearly";
export type Species = "dugong" | "turtle" | "dolphin" | "other";

export interface User {
  name: string;
  role: Role;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  license: string;
  demo: boolean;
}

export interface Trap {
  id: string;
  lat: number;
  lng: number;
  zone: string;
  finder: string;
  date: string;
  status: TrapStatus;
  weightKg: number | null;
  photo: string | null;
  method: "fishfinder" | "hauled" | "manual";
  notes: string;
  mine: boolean;
  queued: boolean;
  aiNote: string | null;
}

export interface Sighting {
  id: string;
  species: Species;
  count: number;
  lat: number;
  lng: number;
  date: string;
  photo: string | null;
  by: string;
}

export interface Activity {
  id: string;
  text: string;
  pts: number;
  date: string;
  kind: "trap" | "quiz" | "challenge" | "wildlife" | "volunteer" | "redeem" | "info";
}

export interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  actions: string[];
}

export interface WaMsg {
  from: "me" | "bot";
  text: string;
  time: string;
  image: string | null;
}

export interface Story {
  id: string;
  author: string;
  caption: string;
  before: string | null;
  after: string | null;
  likes: number;
  liked: boolean;
  date: string;
}

export interface CrewMember {
  id: string;
  contact: string;
  share: number;
}

export interface VolunteerLog {
  id: string;
  activityId: string;
  title: string;
  hours: number;
  date: string;
  verified: boolean;
}

export interface AppState {
  v: number;
  user: User | null;
  onboarding: "role" | "whatsapp" | "done";
  theme: "light" | "dark";
  ai: AiSettings;
  points: number;
  spent: number;
  bonus: { quarterly: number; yearly: number };
  base: { traps: number; kg: number };
  streak: number;
  lastActive: string;
  traps: Trap[];
  sightings: Sighting[];
  activity: Activity[];
  quiz: { date: string; answers: number[]; score: number } | null;
  challengesDone: Record<string, string>;
  eventsJoined: string[];
  redemptions: { id: string; reward: string; cost: number; code: string; date: string }[];
  crew: CrewMember[];
  sticker: "none" | "requested" | "earned";
  settings: { notifications: boolean; location: boolean };
  chat: ChatMsg[];
  wa: WaMsg[];
  stories: Story[];
  adoptions: { id: string; trapId: string; company: string; tier: number; date: string }[];
  sponsorships: { id: string; fisher: string; amount: number; date: string }[];
  volunteerJoined: string[];
  volunteerLogs: VolunteerLog[];
  dock: { id: string; trapId: string; dock: string; slot: string; done: boolean }[];
  monthWins: number;
}
