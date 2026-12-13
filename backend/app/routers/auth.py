"""Authentication endpoints: login or register isolated learner profiles."""
import re

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Course, Skill, Unit, User, UserSkillProgress
from app.schemas import LoginOrRegisterRequest, UserOut

router = APIRouter()

AVATAR_PALETTE = [
    "#58CC02",
    "#1CB0F6",
    "#CE82FF",
    "#FF9600",
    "#FF4B4B",
    "#00CD9C",
]


def _pick_avatar_color(username: str) -> str:
    idx = sum(ord(ch) for ch in username) % len(AVATAR_PALETTE)
    return AVATAR_PALETTE[idx]


@router.post("/auth/login-or-register", response_model=UserOut)
def login_or_register(body: LoginOrRegisterRequest, db: Session = Depends(get_db)):
    """Return existing user profile or create a fresh beginner learner profile."""
    raw_name = body.username.strip()
    if not raw_name:
        raise HTTPException(status_code=400, detail="Username is required")

    normalized_username = re.sub(r"\s+", "_", raw_name.lower())

    existing = (
        db.query(User)
        .filter(func.lower(User.username) == normalized_username)
        .first()
    )
    if existing:
        return UserOut.model_validate(existing)

    display_name = (
        body.display_name.strip()
        if body.display_name and body.display_name.strip()
        else raw_name
    )

    new_user = User(
        username=normalized_username,
        display_name=display_name,
        avatar_color=_pick_avatar_color(normalized_username),
        streak_count=0,
        longest_streak=0,
        total_xp=0,
        daily_xp=0,
        daily_goal_xp=50,
        hearts=5,
        gems=500,
        last_active_date=None,
    )
    db.add(new_user)
    db.flush()

    # Initialize fresh skill progress: only Unit 1, Skill 1 unlocked at 0/3 lessons
    course = db.query(Course).first()
    if course:
        first_unit = (
            db.query(Unit)
            .filter(Unit.course_id == course.id)
            .order_by(Unit.order_index.asc())
            .first()
        )
        if first_unit:
            skills = (
                db.query(Skill)
                .filter(Skill.unit_id == first_unit.id)
                .order_by(Skill.order_index.asc())
                .all()
            )
            for idx, skill in enumerate(skills):
                db.add(
                    UserSkillProgress(
                        user_id=new_user.id,
                        skill_id=skill.id,
                        completed_lessons=0,
                        crowns=0,
                        is_unlocked=(idx == 0),
                        is_completed=False,
                    )
                )

    db.commit()
    db.refresh(new_user)
    return UserOut.model_validate(new_user)
