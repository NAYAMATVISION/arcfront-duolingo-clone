import type {
  Achievement,
  CoursePath,
  Lesson,
  LessonCompleteRequest,
  LessonCompleteResponse,
  LeaderboardEntry,
  User,
} from "@/types/duolingo";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001/api";
export const ACTIVE_USER_STORAGE_KEY = "activeUserId";

export function getActiveUserId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const val = localStorage.getItem(ACTIVE_USER_STORAGE_KEY);
    return val && val.trim() ? val.trim() : null;
  } catch {
    return null;
  }
}

export function setActiveUserId(id: number | string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACTIVE_USER_STORAGE_KEY, String(id));
  } catch {
    // ignore storage errors
  }
}

export function clearActiveUserId(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ACTIVE_USER_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function request<T>(
  path: string,
  init?: RequestInit,
  options?: { skipUserParam?: boolean }
): Promise<T> {
  const uid = getActiveUserId();
  const separator = path.includes("?") ? "&" : "?";
  const url =
    options?.skipUserParam || !uid
      ? `${BASE}${path}`
      : `${BASE}${path}${separator}user_id=${encodeURIComponent(uid)}`;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (uid && !options?.skipUserParam) {
    headers["X-User-Id"] = uid;
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${path} → ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  loginOrRegister: (body: {
    username: string;
    display_name?: string | null;
    is_signup: boolean;
  }) =>
    request<User>(
      "/auth/login-or-register",
      {
        method: "POST",
        body: JSON.stringify(body),
      },
      { skipUserParam: true }
    ),

  getUser: () => request<User>("/user"),

  getPath: () => request<CoursePath>("/path"),

  getNextLesson: (skillId: number) =>
    request<Lesson>(`/skills/${skillId}/next-lesson`),

  getGuidebook: (skillId: number) =>
    request<{ skill_id: number; unit_title: string; notes: unknown }>(
      `/skills/${skillId}/guidebook`
    ),

  completeLesson: (lessonId: number, body: LessonCompleteRequest) =>
    request<LessonCompleteResponse>(`/lessons/${lessonId}/complete`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  loseHeart: () =>
    request<{ hearts: number; gems: number }>("/user/lose-heart", {
      method: "POST",
    }),

  refillHearts: (method: "gems" | "practice") =>
    request<{ hearts: number; gems: number }>("/user/refill-hearts", {
      method: "POST",
      body: JSON.stringify({ method }),
    }),

  claimQuestGems: () =>
    request<{ hearts: number; gems: number }>("/user/claim-quest-gems", {
      method: "POST",
    }),

  getLeaderboard: () => request<LeaderboardEntry[]>("/leaderboard"),

  getAchievements: () => request<Achievement[]>("/achievements"),

  advanceDay: () =>
    request<{
      message: string;
      last_active_date: string;
      daily_xp: number;
      streak_count: number;
    }>("/debug/advance-day", { method: "POST" }),
};
