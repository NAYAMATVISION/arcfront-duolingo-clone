"""Learning path, skills, lessons, and exercise endpoints."""
import json
from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user, get_current_user_id
from app.models import (
    Achievement, Course, Lesson, Skill, Unit, User,
    UserAchievement, UserSkillProgress,
)
from app.schemas import (
    AchievementOut, ExerciseOut, LessonCompleteRequest,
    LessonCompleteResponse, LessonWithExercises, PathOut,
    SkillProgressOut, UnitOut, UserOut,
)

router = APIRouter()


def _progress_map(db: Session, user_id: int) -> dict:
    rows = db.query(UserSkillProgress).filter(UserSkillProgress.user_id == user_id).all()
    return {r.skill_id: r for r in rows}


def _skill_status(prog: UserSkillProgress | None) -> str:
    if prog is None or not prog.is_unlocked:
        return "locked"
    if prog.is_completed:
        return "completed"
    return "active"


@router.get("/path", response_model=PathOut)
def get_path(
    current_user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Return full course → units → skills hierarchy with user progress."""
    course = db.query(Course).first()
    if not course:
        raise HTTPException(status_code=404, detail="No course found")

    prog_map = _progress_map(db, current_user_id)
    if not prog_map and course.units and course.units[0].skills:
        first_skill = course.units[0].skills[0]
        first_prog = UserSkillProgress(
            user_id=current_user_id,
            skill_id=first_skill.id,
            completed_lessons=0,
            crowns=0,
            is_unlocked=True,
            is_completed=False,
        )
        db.add(first_prog)
        db.commit()
        db.refresh(first_prog)
        prog_map[first_skill.id] = first_prog

    units_out = []

    for unit in course.units:
        skills_out = []
        for skill in unit.skills:
            prog = prog_map.get(skill.id)
            skills_out.append(SkillProgressOut(
                skill_id=skill.id,
                title=skill.title,
                icon_name=skill.icon_name,
                total_lessons=skill.total_lessons,
                xp_reward=skill.xp_reward,
                completed_lessons=prog.completed_lessons if prog else 0,
                crowns=prog.crowns if prog else 0,
                is_unlocked=prog.is_unlocked if prog else False,
                is_completed=prog.is_completed if prog else False,
                status=_skill_status(prog),
            ))
        guidebook = json.loads(unit.guidebook_notes) if unit.guidebook_notes else None
        units_out.append(UnitOut(
            id=unit.id, order_index=unit.order_index,
            title=unit.title, description=unit.description,
            color_hex=unit.color_hex, guidebook_notes=guidebook,
            skills=skills_out,
        ))

    return PathOut(
        course_id=course.id, course_title=course.title,
        flag_code=course.flag_code, units=units_out,
    )


@router.get("/skills/{skill_id}/next-lesson", response_model=LessonWithExercises)
def get_next_lesson(
    skill_id: int,
    current_user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
):
    """Return the next incomplete lesson with its exercises."""
    skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")

    prog = (db.query(UserSkillProgress)
            .filter_by(user_id=current_user_id, skill_id=skill_id).first())

    completed = prog.completed_lessons if prog else 0
    # If skill completed, return lesson 1 for review
    next_index = (completed % skill.total_lessons) + 1

    lesson = (db.query(Lesson)
              .filter_by(skill_id=skill_id, order_index=next_index).first())
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    return LessonWithExercises(
        id=lesson.id,
        order_index=lesson.order_index,
        title=lesson.title,
        exercises=[ExerciseOut.from_orm_exercise(ex) for ex in lesson.exercises],
    )


@router.get("/skills/{skill_id}/guidebook")
def get_guidebook(skill_id: int, db: Session = Depends(get_db)):
    """Return guidebook notes for the unit containing this skill."""
    skill = db.query(Skill).filter(Skill.id == skill_id).first()
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")
    unit = db.query(Unit).filter(Unit.id == skill.unit_id).first()
    notes = json.loads(unit.guidebook_notes) if unit and unit.guidebook_notes else {}
    return {"skill_id": skill_id, "unit_title": unit.title if unit else "", "notes": notes}


def _check_achievements(db: Session, user: User) -> list[Achievement]:
    """Check and unlock any newly earned achievements. Returns newly unlocked list."""
    all_achievements = db.query(Achievement).all()
    unlocked_ids = {ua.achievement_id for ua in
                    db.query(UserAchievement).filter_by(user_id=user.id).all()}
    newly_unlocked = []

    completed_skills = (db.query(UserSkillProgress)
                        .filter_by(user_id=user.id, is_completed=True).count())

    for ach in all_achievements:
        if ach.id in unlocked_ids:
            continue
        earned = False
        if ach.category == "xp" and user.total_xp >= ach.target_value:
            earned = True
        elif ach.category == "streak" and user.streak_count >= ach.target_value:
            earned = True
        elif ach.category == "skills" and completed_skills >= ach.target_value:
            earned = True
        if earned:
            db.add(UserAchievement(user_id=user.id, achievement_id=ach.id))
            newly_unlocked.append(ach)

    return newly_unlocked


@router.post("/lessons/{lesson_id}/complete", response_model=LessonCompleteResponse)
def complete_lesson(
    lesson_id: int,
    body: LessonCompleteRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Mark a lesson complete, update XP, streak, progress, and achievements."""
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    skill = db.query(Skill).filter(Skill.id == lesson.skill_id).first()

    # Streak logic
    today = date.today().isoformat()
    if user.last_active_date != today:
        user.streak_count += 1
        user.longest_streak = max(user.longest_streak, user.streak_count)
        user.daily_xp = 0
        user.last_active_date = today

    # XP
    user.total_xp += body.xp_earned
    user.daily_xp += body.xp_earned

    # Leaderboard sync for legacy seeded row
    from app.models import LeaderboardEntry
    lb = (db.query(LeaderboardEntry)
          .filter_by(username=user.username).first())
    if lb:
        lb.weekly_xp += body.xp_earned

    # Skill progress
    prog = (db.query(UserSkillProgress)
            .filter_by(user_id=user.id, skill_id=skill.id).first())
    if not prog:
        prog = UserSkillProgress(user_id=user.id, skill_id=skill.id,
                                 is_unlocked=True)
        db.add(prog)
        db.flush()

    skill_completed = False
    next_skill_unlocked = False

    if prog.completed_lessons < skill.total_lessons:
        prog.completed_lessons += 1

    if prog.completed_lessons >= skill.total_lessons and not prog.is_completed:
        prog.is_completed = True
        prog.crowns = max(prog.crowns, 1)
        skill_completed = True

        # Unlock next skill in same unit
        next_skill = (db.query(Skill)
                      .filter_by(unit_id=skill.unit_id,
                                 order_index=skill.order_index + 1).first())
        if not next_skill:
            # Try first skill of next unit
            current_unit = db.query(Unit).filter(Unit.id == skill.unit_id).first()
            next_unit = (db.query(Unit)
                         .filter_by(course_id=current_unit.course_id,
                                    order_index=current_unit.order_index + 1).first())
            if next_unit:
                next_skill = (db.query(Skill)
                              .filter_by(unit_id=next_unit.id, order_index=1).first())

        if next_skill:
            next_prog = (db.query(UserSkillProgress)
                         .filter_by(user_id=user.id, skill_id=next_skill.id).first())
            if not next_prog:
                next_prog = UserSkillProgress(user_id=user.id,
                                              skill_id=next_skill.id,
                                              is_unlocked=True)
                db.add(next_prog)
            else:
                next_prog.is_unlocked = True
            next_skill_unlocked = True

    newly_unlocked = _check_achievements(db, user)
    db.commit()
    db.refresh(user)

    new_ach_out = [
        AchievementOut(
            id=a.id, code=a.code, title=a.title, description=a.description,
            icon_name=a.icon_name, target_value=a.target_value,
            category=a.category, is_unlocked=True,
        )
        for a in newly_unlocked
    ]

    return LessonCompleteResponse(
        user=UserOut.model_validate(user),
        newly_unlocked_achievements=new_ach_out,
        skill_completed=skill_completed,
        next_skill_unlocked=next_skill_unlocked,
    )
