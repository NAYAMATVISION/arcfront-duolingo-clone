"""Gamification endpoints: user stats, hearts, leaderboard, achievements, debug."""
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Achievement, LeaderboardEntry, User, UserAchievement, UserSkillProgress
from app.schemas import (
    AchievementOut, HeartResponse, LeaderboardEntryOut,
    RefillHeartsRequest, UserOut,
)

router = APIRouter()

CURRENT_USER_ID = 1
MAX_HEARTS = 5
HEART_REGEN_MINUTES = 30
HEARTS_REFILL_COST = 350


def _get_user(db: Session) -> User:
    user = db.query(User).filter(User.id == CURRENT_USER_ID).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


def _apply_heart_regen(user: User) -> None:
    """Passively regenerate 1 heart per 30 minutes up to MAX_HEARTS."""
    if user.hearts >= MAX_HEARTS or user.hearts_updated_at is None:
        return
    now = datetime.utcnow()
    elapsed_minutes = (now - user.hearts_updated_at).total_seconds() / 60
    hearts_to_add = int(elapsed_minutes // HEART_REGEN_MINUTES)
    if hearts_to_add > 0:
        user.hearts = min(MAX_HEARTS, user.hearts + hearts_to_add)
        user.hearts_updated_at = user.hearts_updated_at + timedelta(
            minutes=hearts_to_add * HEART_REGEN_MINUTES
        )


@router.get("/user", response_model=UserOut)
def get_user(db: Session = Depends(get_db)):
    """Return current user profile with passive heart regeneration applied."""
    user = _get_user(db)
    _apply_heart_regen(user)
    db.commit()
    db.refresh(user)
    return UserOut.model_validate(user)


@router.post("/user/lose-heart", response_model=HeartResponse)
def lose_heart(db: Session = Depends(get_db)):
    """Decrement hearts by 1 (min 0)."""
    user = _get_user(db)
    if user.hearts > 0:
        user.hearts -= 1
        user.hearts_updated_at = datetime.utcnow()
    db.commit()
    db.refresh(user)
    return HeartResponse(hearts=user.hearts, gems=user.gems)


@router.post("/user/refill-hearts", response_model=HeartResponse)
def refill_hearts(body: RefillHeartsRequest, db: Session = Depends(get_db)):
    """Refill hearts via gems (costs 350) or practice (+1 or full restore)."""
    user = _get_user(db)
    if body.method == "gems":
        if user.gems < HEARTS_REFILL_COST:
            raise HTTPException(status_code=400, detail="Not enough gems")
        user.gems -= HEARTS_REFILL_COST
        user.hearts = MAX_HEARTS
    elif body.method == "practice":
        user.hearts = min(MAX_HEARTS, user.hearts + 1)
    else:
        raise HTTPException(status_code=400, detail="method must be 'gems' or 'practice'")
    user.hearts_updated_at = datetime.utcnow()
    db.commit()
    db.refresh(user)
    return HeartResponse(hearts=user.hearts, gems=user.gems)


@router.get("/leaderboard", response_model=list[LeaderboardEntryOut])
def get_leaderboard(db: Session = Depends(get_db)):
    """Return sorted Emerald League standings."""
    entries = (db.query(LeaderboardEntry)
               .order_by(LeaderboardEntry.weekly_xp.desc()).all())
    result = []
    for rank, entry in enumerate(entries, start=1):
        result.append(LeaderboardEntryOut(
            id=entry.id, rank=rank, username=entry.username,
            display_name=entry.display_name, avatar_color=entry.avatar_color,
            weekly_xp=entry.weekly_xp, league_name=entry.league_name,
            is_current_user=entry.is_current_user,
        ))
    return result


@router.get("/achievements", response_model=list[AchievementOut])
def get_achievements(db: Session = Depends(get_db)):
    """Return all achievements with unlocked status for current user."""
    all_achievements = db.query(Achievement).all()
    unlocked_map = {
        ua.achievement_id: ua.unlocked_at
        for ua in db.query(UserAchievement).filter_by(user_id=CURRENT_USER_ID).all()
    }
    result = []
    for ach in all_achievements:
        unlocked_at = unlocked_map.get(ach.id)
        result.append(AchievementOut(
            id=ach.id, code=ach.code, title=ach.title,
            description=ach.description, icon_name=ach.icon_name,
            target_value=ach.target_value, category=ach.category,
            is_unlocked=ach.id in unlocked_map,
            unlocked_at=unlocked_at,
        ))
    return result


@router.post("/debug/advance-day")
def advance_day(db: Session = Depends(get_db)):
    """Shift last_active_date back 1 day and reset daily_xp so streak can increment."""
    user = _get_user(db)
    from datetime import date, timedelta
    if user.last_active_date:
        last = date.fromisoformat(user.last_active_date)
        user.last_active_date = (last - timedelta(days=1)).isoformat()
    else:
        user.last_active_date = (date.today() - timedelta(days=1)).isoformat()
    user.daily_xp = 0
    db.commit()
    return {
        "message": "Day advanced. Complete a lesson to increment streak.",
        "last_active_date": user.last_active_date,
        "daily_xp": user.daily_xp,
        "streak_count": user.streak_count,
    }
