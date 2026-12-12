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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${path} → ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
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

  getLeaderboard: () => request<LeaderboardEntry[]>("/leaderboard"),

  getAchievements: () => request<Achievement[]>("/achievements"),

  advanceDay: () =>
    request<{ message: string; last_active_date: string; daily_xp: number; streak_count: number }>(
      "/debug/advance-day",
      { method: "POST" }
    ),
};
