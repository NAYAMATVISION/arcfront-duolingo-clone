"""Pydantic schemas for request validation and response serialization."""
from __future__ import annotations

import json
from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, field_validator


# ── Exercise ──────────────────────────────────────────────────────────────────

class ExerciseOut(BaseModel):
    id: int
    order_index: int
    type: str
    prompt_text: str
    target_text: Optional[str] = None
    character_name: Optional[str] = None
    options: Optional[Any] = None
    correct_answer: Optional[Any] = None
    explanation: Optional[str] = None

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_exercise(cls, ex) -> "ExerciseOut":
        return cls(
            id=ex.id,
            order_index=ex.order_index,
            type=ex.type,
            prompt_text=ex.prompt_text,
            target_text=ex.target_text,
            character_name=ex.character_name,
            options=json.loads(ex.options_json) if ex.options_json else None,
            correct_answer=json.loads(ex.correct_answer_json) if ex.correct_answer_json else None,
            explanation=ex.explanation,
        )


# ── Lesson ────────────────────────────────────────────────────────────────────

class LessonWithExercises(BaseModel):
    id: int
    order_index: int
    title: str
    exercises: list[ExerciseOut] = []

    model_config = {"from_attributes": True}


# ── Skill Progress ────────────────────────────────────────────────────────────

class SkillProgressOut(BaseModel):
    skill_id: int
    title: str
    icon_name: str
    total_lessons: int
    xp_reward: int
    completed_lessons: int
    crowns: int
    is_unlocked: bool
    is_completed: bool
    status: str  # "completed" | "active" | "locked"


# ── Unit ──────────────────────────────────────────────────────────────────────

class UnitOut(BaseModel):
    id: int
    order_index: int
    title: str
    description: Optional[str] = None
    color_hex: str
    guidebook_notes: Optional[Any] = None
    skills: list[SkillProgressOut] = []


# ── Path ──────────────────────────────────────────────────────────────────────

class PathOut(BaseModel):
    course_id: int
    course_title: str
    flag_code: str
    units: list[UnitOut] = []


# ── User ──────────────────────────────────────────────────────────────────────

class UserOut(BaseModel):
    id: int
    username: str
    display_name: str
    avatar_color: str
    streak_count: int
    longest_streak: int
    total_xp: int
    daily_xp: int
    daily_goal_xp: int
    hearts: int
    gems: int
    last_active_date: Optional[str] = None

    model_config = {"from_attributes": True}


# ── Lesson Complete ───────────────────────────────────────────────────────────

class LessonCompleteRequest(BaseModel):
    xp_earned: int
    mistakes_count: int


class LessonCompleteResponse(BaseModel):
    user: UserOut
    newly_unlocked_achievements: list[AchievementOut] = []
    skill_completed: bool = False
    next_skill_unlocked: bool = False


# ── Hearts ────────────────────────────────────────────────────────────────────

class HeartResponse(BaseModel):
    hearts: int
    gems: int


class RefillHeartsRequest(BaseModel):
    method: str  # "gems" | "practice"


# ── Auth ──────────────────────────────────────────────────────────────────────

class LoginOrRegisterRequest(BaseModel):
    username: str
    display_name: Optional[str] = None
    is_signup: bool = True


# ── Achievement ───────────────────────────────────────────────────────────────

class AchievementOut(BaseModel):
    id: int
    code: str
    title: str
    description: Optional[str] = None
    icon_name: Optional[str] = None
    target_value: int
    category: str
    is_unlocked: bool = False
    unlocked_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# ── Leaderboard ───────────────────────────────────────────────────────────────

class LeaderboardEntryOut(BaseModel):
    id: int
    rank: int
    username: str
    display_name: str
    avatar_color: str
    weekly_xp: int
    league_name: str
    is_current_user: bool

    model_config = {"from_attributes": True}


# Fix forward reference
LessonCompleteResponse.model_rebuild()
