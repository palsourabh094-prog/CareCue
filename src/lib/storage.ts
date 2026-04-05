import type { ExpressionProfile, PublicReceiverProfile, SavedGiverSession } from "./types";

const KEY_ONBOARDED = "carecue_onboarded";
const KEY_LOGGED = "carecue_logged_in";
const KEY_GIVER_SESSIONS = "carecue_giver_sessions";
const KEY_RECEIVER = "carecue_receiver_profile";
const KEY_USERNAME = "carecue_username";

export function getOnboarded(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(KEY_ONBOARDED) === "1";
}

export function setOnboarded(): void {
  localStorage.setItem(KEY_ONBOARDED, "1");
}

export function getLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEY_LOGGED) === "1";
}

export function setLoggedIn(v: boolean): void {
  if (v) localStorage.setItem(KEY_LOGGED, "1");
  else localStorage.removeItem(KEY_LOGGED);
}

export function getGiverSessions(): SavedGiverSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY_GIVER_SESSIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveGiverSession(session: SavedGiverSession): void {
  const all = getGiverSessions();
  all.unshift(session);
  localStorage.setItem(KEY_GIVER_SESSIONS, JSON.stringify(all.slice(0, 50)));
}

export function getReceiverStore(): {
  form: import("./types").ReceiverForm | null;
  profile: ExpressionProfile | null;
} {
  if (typeof window === "undefined") return { form: null, profile: null };
  try {
    const raw = localStorage.getItem(KEY_RECEIVER);
    if (!raw) return { form: null, profile: null };
    return JSON.parse(raw);
  } catch {
    return { form: null, profile: null };
  }
}

export function setReceiverStore(data: {
  form: import("./types").ReceiverForm;
  profile: ExpressionProfile;
}): void {
  localStorage.setItem(KEY_RECEIVER, JSON.stringify(data));
}

export function getUsername(): string {
  if (typeof window === "undefined") return "you";
  return localStorage.getItem(KEY_USERNAME) || "you";
}

export function setUsername(u: string): void {
  localStorage.setItem(KEY_USERNAME, u);
}

const KEY_PUBLIC_PROFILES = "carecue_public_profiles";
const KEY_LAST_PROFILE_SLUG = "carecue_last_profile_slug";

export function getPublicProfiles(): Record<string, PublicReceiverProfile> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(KEY_PUBLIC_PROFILES);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function savePublicProfile(p: PublicReceiverProfile): void {
  const all = getPublicProfiles();
  all[p.username.toLowerCase()] = p;
  localStorage.setItem(KEY_PUBLIC_PROFILES, JSON.stringify(all));
}

export function getPublicProfile(username: string): PublicReceiverProfile | null {
  const all = getPublicProfiles();
  return all[username.toLowerCase()] ?? null;
}

export function setLastProfileSlug(slug: string): void {
  localStorage.setItem(KEY_LAST_PROFILE_SLUG, slug);
}

export function getLastProfileSlug(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(KEY_LAST_PROFILE_SLUG);
}
