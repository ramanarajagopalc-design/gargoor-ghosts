// Client-side app state, persisted in localStorage. Initialised from AppShell after hydration.
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import { DEFAULT_AI_SETTINGS, clearCustomApiKey } from "./ai-config";
import { dayKey, uid } from "./game";
import { DAY, seedSightings, seedStories, seedTraps, seedWa } from "./seed";
import type { AppState, Role, User, WaMsg } from "./types";

const KEY = "gargoor-ghosts-v1";
let state: AppState | null = null;
const listeners = new Set<() => void>();

function fresh(theme: AppState["theme"] = "light"): AppState {
  const now = Date.now();
  return {
    v: 1,
    user: null,
    onboarding: "role",
    theme,
    ai: { ...DEFAULT_AI_SETTINGS },
    points: 0,
    spent: 0,
    bonus: { quarterly: 0, yearly: 0 },
    base: { traps: 0, kg: 0 },
    streak: 1,
    lastActive: dayKey(),
    traps: seedTraps(now),
    sightings: seedSightings(now),
    activity: [],
    quiz: null,
    challengesDone: {},
    eventsJoined: [],
    redemptions: [],
    crew: [],
    sticker: "none",
    settings: { notifications: true, location: true },
    chat: [],
    wa: [],
    stories: seedStories(now),
    adoptions: [],
    sponsorships: [],
    volunteerJoined: [],
    volunteerLogs: [],
    dock: [],
    monthWins: 0,
  };
}

function persist() {
  if (!state) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full (large photos): drop stored photos from older own reports and retry once.
    try {
      const slim = { ...state, traps: state.traps.map((t, i) => (t.photo?.startsWith("data:") && i > 3 ? { ...t, photo: null } : t)) };
      localStorage.setItem(KEY, JSON.stringify(slim));
    } catch {
      /* keep running in memory */
    }
  }
}

function emit() {
  persist();
  listeners.forEach((l) => l());
}

export function initStore() {
  if (state) return;
  let loaded: AppState | null = null;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as AppState;
      if (p && p.v === 1 && Array.isArray(p.traps)) loaded = { ...fresh(), ...p };
    }
  } catch {
    loaded = null;
  }
  state = loaded ?? fresh();
  // Daily streak: +1 if the last visit was yesterday, reset if a day was missed.
  const today = dayKey();
  if (state.user && state.lastActive !== today) {
    const yesterday = dayKey(new Date(Date.now() - DAY));
    state = { ...state, streak: state.lastActive === yesterday ? state.streak + 1 : 1, lastActive: today };
  }
  emit();
}

export const getState = (): AppState => {
  if (!state) throw new Error("Store not ready");
  return state;
};

export function setState(fn: (s: AppState) => AppState) {
  if (!state) return;
  state = fn(state);
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Null until the browser has loaded saved state. */
export const useApp = () => useSyncExternalStore(subscribe, () => state, () => null);

/** For screens rendered inside the signed-in shell, where state always exists. */
export function useStore(): AppState {
  const s = useApp();
  if (!s) throw new Error("useStore used outside the app shell");
  return s;
}

const hhmm = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export function pushWa(msg: Omit<WaMsg, "time">) {
  setState((s) => ({ ...s, wa: [...s.wa, { ...msg, time: hhmm() }] }));
}

/** Mirrors an in-app event to the WhatsApp thread, and says so when a number is linked. */
export function notifyWhatsApp(text: string) {
  const s = getState();
  pushWa({ from: "bot", text, image: null });
  if (s.user?.whatsapp && s.settings.notifications) {
    toast("WhatsApp notification sent", { description: `To ${s.user.whatsapp}` });
  }
}

export function loginDemo() {
  const now = Date.now();
  const iso = (d: number) => new Date(now - d * DAY).toISOString();
  setState((s) => ({
    ...fresh(s.theme),
    user: { name: "Ahmed Al Marri", role: "fisher", email: "ahmed.almarri@gmail.com", phone: "+971 50 412 7788", whatsapp: "+971 50 412 7788", license: "EAD-F-20418", demo: true },
    onboarding: "done",
    points: 1250,
    bonus: { quarterly: 1900, yearly: 8200 },
    base: { traps: 9, kg: 79 },
    streak: 7,
    wa: seedWa(),
    activity: [
      { id: uid(), text: "Trap GG-2087 weighed: 18 kg", pts: 45, date: iso(0.3), kind: "trap" },
      { id: uid(), text: "Daily quiz: 3 of 3 correct", pts: 30, date: iso(1), kind: "quiz" },
      { id: uid(), text: "Beach cleanup at Mirfa", pts: 50, date: iso(2), kind: "challenge" },
      { id: uid(), text: "Logged 3 dugongs near Marawah", pts: 25, date: iso(3), kind: "wildlife" },
      { id: uid(), text: "Trap GG-2071 weighed: 14 kg", pts: 35, date: iso(5), kind: "trap" },
    ],
    volunteerLogs: [{ id: uid(), activityId: "v-beach", title: "Shoreline cleanup crew", hours: 3, date: iso(9), verified: true }],
  }));
}

export function login(u: { name: string; email: string | null; phone: string | null }) {
  setState((s) => ({
    ...fresh(s.theme),
    user: { name: u.name, role: "fisher", email: u.email, phone: u.phone, whatsapp: null, license: "", demo: false },
    onboarding: "role",
  }));
}

export function setRole(role: Role) {
  setState((s) => (s.user ? { ...s, user: { ...s.user, role }, onboarding: "whatsapp" } : s));
}

export function updateUser(patch: Partial<User>) {
  setState((s) => (s.user ? { ...s, user: { ...s.user, ...patch } } : s));
}

export function logout() {
  clearCustomApiKey();
  setState((s) => fresh(s.theme));
}
