export interface User {
  id: number;
  username: string;
  display_name: string;
  avatar_color: string;
  streak_count: number;
  longest_streak: number;
  total_xp: number;
  daily_xp: number;
  daily_goal_xp: number;
  hearts: number;
  gems: number;
  last_active_date: string | null;
}

export interface Exercise {
  id: number;
  order_index: number;
  type: "multiple_choice" | "word_bank" | "match_pairs" | "fill_blank" | "type_answer" | "complete_chat";
  prompt_text: string;
  target_text: string | null;
  character_name: string | null;
  options: unknown;
  correct_answer: unknown;
  explanation: string | null;
}

export interface Lesson {
  id: number;
  order_index: number;
  title: string;
  exercises: Exercise[];
}

export interface Skill {
  skill_id: number;
  title: string;
  icon_name: string;
  total_lessons: number;
  xp_reward: number;
  completed_lessons: number;
  crowns: number;
  is_unlocked: boolean;
  is_completed: boolean;
  status: "completed" | "active" | "locked";
}

export interface GuidebookPhrase {
  fr: string;
  en: string;
  word_hints?: Record<string, string>;
}

export interface GuidebookGrammarTip {
  title: string;
  explanation: string;
  rows: GuidebookPhrase[];
  examples: GuidebookPhrase[];
}

export interface GuidebookNotes {
  key_phrases?: GuidebookPhrase[];
  grammar_tip?: GuidebookGrammarTip;
}

export interface Unit {
  id: number;
  order_index: number;
  title: string;
  description: string | null;
  color_hex: string;
  guidebook_notes: GuidebookNotes | null;
  skills: Skill[];
}

export interface CoursePath {
  course_id: number;
  course_title: string;
  flag_code: string;
  units: Unit[];
}

export interface LeaderboardEntry {
  id: number;
  rank: number;
  username: string;
  display_name: string;
  avatar_color: string;
  weekly_xp: number;
  league_name: string;
  is_current_user: boolean;
}

export interface Achievement {
  id: number;
  code: string;
  title: string;
  description: string | null;
  icon_name: string | null;
  target_value: number;
  category: "xp" | "streak" | "skills";
  is_unlocked: boolean;
  unlocked_at: string | null;
}

export interface LessonCompleteRequest {
  xp_earned: number;
  mistakes_count: number;
}

export interface LessonCompleteResponse {
  user: User;
  newly_unlocked_achievements: Achievement[];
  skill_completed: boolean;
  next_skill_unlocked: boolean;
}
