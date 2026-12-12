"""Idempotent database seeder. Runs on startup if DB is empty."""
import json
from datetime import date

from sqlalchemy.orm import Session

from app.models import (
    Achievement, Course, Exercise, Lesson, LeaderboardEntry,
    Skill, Unit, User, UserAchievement, UserSkillProgress,
)


def _ex(lesson_id, order, type_, prompt, target, character, options, correct, explanation):
    return Exercise(
        lesson_id=lesson_id, order_index=order, type=type_,
        prompt_text=prompt, target_text=target, character_name=character,
        options_json=json.dumps(options), correct_answer_json=json.dumps(correct),
        explanation=explanation,
    )


GUIDEBOOK_UNIT1 = json.dumps({
    "grammar": [
        "Spanish nouns have gender: el (masculine), la (feminine).",
        "Subject pronouns: yo (I), tú (you), él/ella (he/she), nosotros (we), ellos (they).",
        "Present tense -ar verbs: hablo, hablas, habla, hablamos, hablan.",
    ],
    "vocabulary": [
        {"es": "hola", "en": "hello"}, {"es": "adiós", "en": "goodbye"},
        {"es": "gracias", "en": "thank you"}, {"es": "por favor", "en": "please"},
        {"es": "el hombre", "en": "the man"}, {"es": "la mujer", "en": "the woman"},
        {"es": "el niño", "en": "the boy"}, {"es": "beber", "en": "to drink"},
        {"es": "comer", "en": "to eat"}, {"es": "agua", "en": "water"},
    ],
})

GUIDEBOOK_UNIT2 = json.dumps({
    "grammar": [
        "Use 'quisiera' or 'quiero' to order food politely.",
        "Numbers 1-10: uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve, diez.",
        "Directions: a la derecha (right), a la izquierda (left), recto (straight).",
    ],
    "vocabulary": [
        {"es": "el café", "en": "coffee"}, {"es": "la leche", "en": "milk"},
        {"es": "el pan", "en": "bread"}, {"es": "la cuenta", "en": "the bill"},
        {"es": "la calle", "en": "the street"}, {"es": "el mapa", "en": "the map"},
    ],
})

GUIDEBOOK_UNIT3 = json.dumps({
    "grammar": [
        "Possessives: mi (my), tu (your), su (his/her), nuestro (our).",
        "Reflexive verbs for routines: levantarse, ducharse, acostarse.",
    ],
    "vocabulary": [
        {"es": "la familia", "en": "the family"}, {"es": "el padre", "en": "the father"},
        {"es": "la madre", "en": "the mother"}, {"es": "el hermano", "en": "the brother"},
        {"es": "despertarse", "en": "to wake up"}, {"es": "trabajar", "en": "to work"},
    ],
})


def _seed_basics1_exercises(db: Session, lessons: list):
    """5-6 varied exercises per lesson for Basics 1."""
    # Lesson 1
    l = lessons[0]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "What does 'el hombre' mean?", "el hombre", "Duo",
            ["the man", "the woman", "the boy", "the dog"],
            "the man", "El = the (masculine), hombre = man."),
        _ex(l.id, 2, "word_bank", "Translate: 'The woman drinks water.'", "La mujer bebe agua.", "Lily",
            ["La", "mujer", "bebe", "agua", "el", "hombre", "come"],
            ["La", "mujer", "bebe", "agua"], "bebe = drinks, agua = water."),
        _ex(l.id, 3, "match_pairs", "Match the words.", None, "Duo",
            {"left": ["hombre", "mujer", "niño", "agua"], "right": ["water", "boy", "man", "woman"]},
            {"hombre": "man", "mujer": "woman", "niño": "boy", "agua": "water"}, None),
        _ex(l.id, 4, "fill_blank", "Yo ___ agua. (drink)", "Yo bebo agua.", "Vikram",
            ["bebo", "comes", "bebe", "como"],
            "bebo", "Yo bebo = I drink."),
        _ex(l.id, 5, "type_answer", "Type in Spanish: 'The man eats bread.'", "El hombre come pan.", "Duo",
            None, "El hombre come pan.", "comer = to eat, pan = bread."),
    ])
    # Lesson 2
    l = lessons[1]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "What does 'beber' mean?", "beber", "Zari",
            ["to eat", "to drink", "to run", "to sleep"],
            "to drink", "Beber = to drink."),
        _ex(l.id, 2, "word_bank", "Translate: 'The boy eats.'", "El niño come.", "Duo",
            ["El", "niño", "come", "La", "mujer", "bebe"],
            ["El", "niño", "come"], "niño = boy, come = eats."),
        _ex(l.id, 3, "fill_blank", "El hombre ___ pan. (eats)", "El hombre come pan.", "Lily",
            ["come", "bebe", "corre", "duerme"],
            "come", "comer = to eat."),
        _ex(l.id, 4, "match_pairs", "Match verbs to meanings.", None, "Vikram",
            {"left": ["beber", "comer", "correr", "dormir"], "right": ["to sleep", "to run", "to drink", "to eat"]},
            {"beber": "to drink", "comer": "to eat", "correr": "to run", "dormir": "to sleep"}, None),
        _ex(l.id, 5, "type_answer", "Type in Spanish: 'I drink water.'", "Yo bebo agua.", "Duo",
            None, "Yo bebo agua.", "Yo = I, bebo = drink, agua = water."),
        _ex(l.id, 6, "multiple_choice", "Which is correct for 'The woman eats'?", "La mujer come.", "Zari",
            ["La mujer come.", "El mujer come.", "La mujer bebe.", "Yo mujer come."],
            "La mujer come.", "La = the (feminine)."),
    ])
    # Lesson 3
    l = lessons[2]
    db.add_all([
        _ex(l.id, 1, "word_bank", "Translate: 'I eat bread.'", "Yo como pan.", "Duo",
            ["Yo", "como", "pan", "bebo", "agua", "El"],
            ["Yo", "como", "pan"], "como = I eat."),
        _ex(l.id, 2, "multiple_choice", "What is 'agua' in English?", "agua", "Lily",
            ["bread", "milk", "water", "food"],
            "water", "Agua = water."),
        _ex(l.id, 3, "fill_blank", "___ mujer bebe leche. (The)", "La mujer bebe leche.", "Vikram",
            ["La", "El", "Un", "Una"],
            "La", "La = the (feminine noun)."),
        _ex(l.id, 4, "type_answer", "Type in Spanish: 'The woman drinks milk.'", "La mujer bebe leche.", "Duo",
            None, "La mujer bebe leche.", "leche = milk."),
        _ex(l.id, 5, "match_pairs", "Match the phrases.", None, "Zari",
            {"left": ["Yo bebo agua", "El hombre come pan", "La mujer bebe leche", "El niño come"],
             "right": ["The boy eats", "I drink water", "The man eats bread", "The woman drinks milk"]},
            {"Yo bebo agua": "I drink water", "El hombre come pan": "The man eats bread",
             "La mujer bebe leche": "The woman drinks milk", "El niño come": "The boy eats"}, None),
    ])


def _seed_greetings_exercises(db: Session, lessons: list):
    """Exercises for Greetings skill."""
    # Lesson 1
    l = lessons[0]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "How do you say 'Good morning' in Spanish?", "Buenos días", "Duo",
            ["Buenos días", "Buenas noches", "Buenas tardes", "Hola"],
            "Buenos días", "Buenos días = Good morning."),
        _ex(l.id, 2, "word_bank", "Translate: 'Good morning, how are you?'", "Buenos días, ¿cómo estás?", "Lily",
            ["Buenos", "días", "¿cómo", "estás?", "noches", "tardes"],
            ["Buenos", "días", "¿cómo", "estás?"], "cómo estás = how are you."),
        _ex(l.id, 3, "fill_blank", "Buenas ___, me llamo Ana. (evening)", "Buenas noches, me llamo Ana.", "Zari",
            ["noches", "días", "tardes", "horas"],
            "noches", "Buenas noches = Good evening/night."),
        _ex(l.id, 4, "match_pairs", "Match greetings.", None, "Vikram",
            {"left": ["Buenos días", "Buenas tardes", "Buenas noches", "Hola"],
             "right": ["Good evening", "Hello", "Good morning", "Good afternoon"]},
            {"Buenos días": "Good morning", "Buenas tardes": "Good afternoon",
             "Buenas noches": "Good evening", "Hola": "Hello"}, None),
        _ex(l.id, 5, "type_answer", "Type in Spanish: 'Hello, my name is Duo.'", "Hola, me llamo Duo.", "Duo",
            None, "Hola, me llamo Duo.", "me llamo = my name is."),
    ])
    # Lesson 2
    l = lessons[1]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "What does '¿Cómo estás?' mean?", "¿Cómo estás?", "Duo",
            ["What is your name?", "How are you?", "Where are you from?", "How old are you?"],
            "How are you?", "¿Cómo estás? = How are you?"),
        _ex(l.id, 2, "word_bank", "Translate: 'I am fine, thank you.'", "Estoy bien, gracias.", "Lily",
            ["Estoy", "bien", "gracias", "mal", "así", "así"],
            ["Estoy", "bien", "gracias"], "Estoy bien = I am fine."),
        _ex(l.id, 3, "fill_blank", "Estoy ___, gracias. (fine)", "Estoy bien, gracias.", "Zari",
            ["bien", "mal", "así", "regular"],
            "bien", "bien = fine/well."),
        _ex(l.id, 4, "type_answer", "Type: 'Nice to meet you.'", "Mucho gusto.", "Vikram",
            None, "Mucho gusto.", "Mucho gusto = Nice to meet you."),
        _ex(l.id, 5, "match_pairs", "Match responses.", None, "Duo",
            {"left": ["¿Cómo estás?", "¿Cómo te llamas?", "Mucho gusto.", "Adiós"],
             "right": ["Goodbye", "Nice to meet you.", "How are you?", "What is your name?"]},
            {"¿Cómo estás?": "How are you?", "¿Cómo te llamas?": "What is your name?",
             "Mucho gusto.": "Nice to meet you.", "Adiós": "Goodbye"}, None),
    ])
    # Lesson 3
    l = lessons[2]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "How do you say 'Goodbye' in Spanish?", "Adiós", "Duo",
            ["Hola", "Adiós", "Gracias", "Por favor"],
            "Adiós", "Adiós = Goodbye."),
        _ex(l.id, 2, "word_bank", "Translate: 'See you later!'", "¡Hasta luego!", "Lily",
            ["¡Hasta", "luego!", "pronto!", "mañana!", "Adiós"],
            ["¡Hasta", "luego!"], "Hasta luego = See you later."),
        _ex(l.id, 3, "fill_blank", "¡Hasta ___! (tomorrow)", "¡Hasta mañana!", "Zari",
            ["mañana", "luego", "pronto", "siempre"],
            "mañana", "mañana = tomorrow."),
        _ex(l.id, 4, "type_answer", "Type: 'Thank you very much.'", "Muchas gracias.", "Vikram",
            None, "Muchas gracias.", "Muchas gracias = Thank you very much."),
        _ex(l.id, 5, "match_pairs", "Match farewells.", None, "Duo",
            {"left": ["Adiós", "Hasta luego", "Hasta mañana", "Hasta pronto"],
             "right": ["See you soon", "Goodbye", "See you tomorrow", "See you later"]},
            {"Adiós": "Goodbye", "Hasta luego": "See you later",
             "Hasta mañana": "See you tomorrow", "Hasta pronto": "See you soon"}, None),
    ])


def _seed_common_phrases_exercises(db: Session, lessons: list):
    """Exercises for Common Phrases — first lesson only (skill locked)."""
    l = lessons[0]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "How do you say 'please' in Spanish?", "por favor", "Duo",
            ["gracias", "por favor", "de nada", "perdón"],
            "por favor", "Por favor = please."),
        _ex(l.id, 2, "word_bank", "Translate: 'Excuse me, where is the bathroom?'",
            "Perdón, ¿dónde está el baño?", "Lily",
            ["Perdón", "¿dónde", "está", "el", "baño?", "la", "calle"],
            ["Perdón", "¿dónde", "está", "el", "baño?"], "dónde = where, baño = bathroom."),
        _ex(l.id, 3, "fill_blank", "De ___. (You're welcome)", "De nada.", "Zari",
            ["nada", "acuerdo", "verdad", "hecho"],
            "nada", "De nada = You're welcome."),
        _ex(l.id, 4, "match_pairs", "Match common phrases.", None, "Vikram",
            {"left": ["Por favor", "Gracias", "De nada", "Perdón"],
             "right": ["Excuse me", "You're welcome", "Please", "Thank you"]},
            {"Por favor": "Please", "Gracias": "Thank you",
             "De nada": "You're welcome", "Perdón": "Excuse me"}, None),
        _ex(l.id, 5, "type_answer", "Type: 'I don't understand.'", "No entiendo.", "Duo",
            None, "No entiendo.", "No entiendo = I don't understand."),
    ])


def _seed_cafe_food_exercises(db: Session, lessons: list):
    l = lessons[0]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "How do you order 'A coffee with milk, please'?",
            "Un café con leche, por favor.", "Duo",
            ["Un café con leche, por favor.", "Una leche con café, gracias.",
             "El café con leche.", "Quiero leche."],
            "Un café con leche, por favor.", "Un café con leche = a coffee with milk."),
        _ex(l.id, 2, "word_bank", "Translate: 'I would like a table for two.'",
            "Quisiera una mesa para dos.", "Lily",
            ["Quisiera", "una", "mesa", "para", "dos", "tres", "el"],
            ["Quisiera", "una", "mesa", "para", "dos"], "quisiera = I would like."),
        _ex(l.id, 3, "fill_blank", "La ___ por favor. (the bill)", "La cuenta por favor.", "Zari",
            ["cuenta", "mesa", "carta", "agua"],
            "cuenta", "la cuenta = the bill."),
        _ex(l.id, 4, "match_pairs", "Match food vocabulary.", None, "Vikram",
            {"left": ["el café", "la leche", "el pan", "la cuenta"],
             "right": ["the bill", "bread", "coffee", "milk"]},
            {"el café": "coffee", "la leche": "milk", "el pan": "bread", "la cuenta": "the bill"}, None),
        _ex(l.id, 5, "type_answer", "Type: 'The bread is delicious.'", "El pan está delicioso.", "Duo",
            None, "El pan está delicioso.", "delicioso = delicious."),
    ])


def _seed_directions_exercises(db: Session, lessons: list):
    l = lessons[0]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "How do you say 'Turn right'?", "Gira a la derecha.", "Duo",
            ["Gira a la derecha.", "Gira a la izquierda.", "Sigue recto.", "Para aquí."],
            "Gira a la derecha.", "derecha = right."),
        _ex(l.id, 2, "word_bank", "Translate: 'Go straight and then turn left.'",
            "Sigue recto y luego gira a la izquierda.", "Lily",
            ["Sigue", "recto", "y", "luego", "gira", "a", "la", "izquierda.", "derecha."],
            ["Sigue", "recto", "y", "luego", "gira", "a", "la", "izquierda."],
            "sigue recto = go straight."),
        _ex(l.id, 3, "fill_blank", "El hotel está a la ___. (left)", "El hotel está a la izquierda.", "Zari",
            ["izquierda", "derecha", "recto", "arriba"],
            "izquierda", "izquierda = left."),
        _ex(l.id, 4, "match_pairs", "Match direction words.", None, "Vikram",
            {"left": ["derecha", "izquierda", "recto", "cerca"],
             "right": ["near", "straight", "left", "right"]},
            {"derecha": "right", "izquierda": "left", "recto": "straight", "cerca": "near"}, None),
        _ex(l.id, 5, "type_answer", "Type: 'Where is the train station?'",
            "¿Dónde está la estación de tren?", "Duo",
            None, "¿Dónde está la estación de tren?", "estación de tren = train station."),
    ])


def _seed_family_exercises(db: Session, lessons: list):
    l = lessons[0]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "What does 'mi madre' mean?", "mi madre", "Duo",
            ["my father", "my mother", "my brother", "my sister"],
            "my mother", "madre = mother."),
        _ex(l.id, 2, "word_bank", "Translate: 'My family is very big.'", "Mi familia es muy grande.", "Lily",
            ["Mi", "familia", "es", "muy", "grande", "pequeña", "tu"],
            ["Mi", "familia", "es", "muy", "grande"], "grande = big."),
        _ex(l.id, 3, "fill_blank", "Mi ___ se llama Carlos. (brother)", "Mi hermano se llama Carlos.", "Zari",
            ["hermano", "padre", "madre", "hijo"],
            "hermano", "hermano = brother."),
        _ex(l.id, 4, "match_pairs", "Match family members.", None, "Vikram",
            {"left": ["padre", "madre", "hermano", "hermana"],
             "right": ["sister", "father", "mother", "brother"]},
            {"padre": "father", "madre": "mother", "hermano": "brother", "hermana": "sister"}, None),
        _ex(l.id, 5, "type_answer", "Type: 'I have two brothers.'", "Tengo dos hermanos.", "Duo",
            None, "Tengo dos hermanos.", "tengo = I have."),
    ])


def _seed_routines_exercises(db: Session, lessons: list):
    l = lessons[0]
    db.add_all([
        _ex(l.id, 1, "multiple_choice", "What does 'me despierto' mean?", "me despierto", "Duo",
            ["I go to sleep", "I wake up", "I get dressed", "I eat breakfast"],
            "I wake up", "despertarse = to wake up."),
        _ex(l.id, 2, "word_bank", "Translate: 'I wake up at seven in the morning.'",
            "Me despierto a las siete de la mañana.", "Lily",
            ["Me", "despierto", "a", "las", "siete", "de", "la", "mañana.", "noche."],
            ["Me", "despierto", "a", "las", "siete", "de", "la", "mañana."],
            "a las siete = at seven."),
        _ex(l.id, 3, "fill_blank", "Me ___ a las ocho. (I shower)", "Me ducho a las ocho.", "Zari",
            ["ducho", "despierto", "acuesto", "visto"],
            "ducho", "ducharse = to shower."),
        _ex(l.id, 4, "match_pairs", "Match daily routine verbs.", None, "Vikram",
            {"left": ["despertarse", "ducharse", "desayunar", "acostarse"],
             "right": ["to go to bed", "to wake up", "to have breakfast", "to shower"]},
            {"despertarse": "to wake up", "ducharse": "to shower",
             "desayunar": "to have breakfast", "acostarse": "to go to bed"}, None),
        _ex(l.id, 5, "type_answer", "Type: 'I go to bed at eleven.'", "Me acuesto a las once.", "Duo",
            None, "Me acuesto a las once.", "acostarse = to go to bed."),
    ])


def seed_database(db: Session) -> None:
    """Seed all data idempotently. No-op if users table already has rows."""
    if db.query(User).first():
        return

    today = date.today().isoformat()

    # ── User ──────────────────────────────────────────────────────────────────
    user = User(
        username="nayamat", display_name="Nayamat", avatar_color="#CE82FF",
        streak_count=4, longest_streak=7, total_xp=340, daily_xp=30,
        daily_goal_xp=50, hearts=5, gems=450, last_active_date=today,
    )
    db.add(user)
    db.flush()

    # ── Course ────────────────────────────────────────────────────────────────
    course = Course(title="Spanish", flag_code="es",
                    description="Spanish for English Speakers")
    db.add(course)
    db.flush()

    # ── Units ─────────────────────────────────────────────────────────────────
    unit1 = Unit(course_id=course.id, order_index=1,
                 title="Unit 1: Use basic phrases & greet people",
                 description="Learn essential vocabulary and greetings.",
                 color_hex="#58CC02", guidebook_notes=GUIDEBOOK_UNIT1)
    unit2 = Unit(course_id=course.id, order_index=2,
                 title="Unit 2: Order food & navigate a city",
                 description="Survive at a café and find your way around.",
                 color_hex="#CE82FF", guidebook_notes=GUIDEBOOK_UNIT2)
    unit3 = Unit(course_id=course.id, order_index=3,
                 title="Unit 3: Talk about family & daily life",
                 description="Describe your family and daily routines.",
                 color_hex="#00CD9C", guidebook_notes=GUIDEBOOK_UNIT3)
    db.add_all([unit1, unit2, unit3])
    db.flush()

    # ── Skills ────────────────────────────────────────────────────────────────
    basics1   = Skill(unit_id=unit1.id, order_index=1, title="Basics 1",
                      icon_name="book", total_lessons=3, xp_reward=15)
    greetings = Skill(unit_id=unit1.id, order_index=2, title="Greetings",
                      icon_name="wave", total_lessons=3, xp_reward=15)
    phrases   = Skill(unit_id=unit1.id, order_index=3, title="Common Phrases",
                      icon_name="chat", total_lessons=3, xp_reward=15)
    cafe      = Skill(unit_id=unit2.id, order_index=1, title="Cafe & Food",
                      icon_name="coffee", total_lessons=3, xp_reward=20)
    directions= Skill(unit_id=unit2.id, order_index=2, title="Directions",
                      icon_name="map", total_lessons=3, xp_reward=20)
    family    = Skill(unit_id=unit3.id, order_index=1, title="Family",
                      icon_name="heart", total_lessons=3, xp_reward=20)
    routines  = Skill(unit_id=unit3.id, order_index=2, title="Routines",
                      icon_name="clock", total_lessons=3, xp_reward=20)
    db.add_all([basics1, greetings, phrases, cafe, directions, family, routines])
    db.flush()

    # ── Lessons ───────────────────────────────────────────────────────────────
    def make_lessons(skill, titles):
        return [Lesson(skill_id=skill.id, order_index=i+1, title=t)
                for i, t in enumerate(titles)]

    b1_lessons = make_lessons(basics1,   ["Nouns & Articles", "Verbs: eat & drink", "Sentences"])
    gr_lessons = make_lessons(greetings, ["Time of Day Greetings", "How Are You?", "Farewells"])
    ph_lessons = make_lessons(phrases,   ["Polite Phrases", "Asking for Help", "Responses"])
    ca_lessons = make_lessons(cafe,      ["Ordering Drinks", "At the Restaurant", "Paying"])
    di_lessons = make_lessons(directions,["Left & Right", "Giving Directions", "Landmarks"])
    fa_lessons = make_lessons(family,    ["Immediate Family", "Extended Family", "Describing Family"])
    ro_lessons = make_lessons(routines,  ["Morning Routine", "Work & School", "Evening Routine"])

    for group in [b1_lessons, gr_lessons, ph_lessons, ca_lessons,
                  di_lessons, fa_lessons, ro_lessons]:
        db.add_all(group)
    db.flush()

    # ── Exercises ─────────────────────────────────────────────────────────────
    _seed_basics1_exercises(db, b1_lessons)
    _seed_greetings_exercises(db, gr_lessons)
    _seed_common_phrases_exercises(db, ph_lessons)
    _seed_cafe_food_exercises(db, ca_lessons)
    _seed_directions_exercises(db, di_lessons)
    _seed_family_exercises(db, fa_lessons)
    _seed_routines_exercises(db, ro_lessons)

    # ── User Skill Progress ───────────────────────────────────────────────────
    progress_data = [
        # (skill, completed_lessons, crowns, is_unlocked, is_completed)
        (basics1,    3, 1, True,  True),
        (greetings,  1, 0, True,  False),
        (phrases,    0, 0, False, False),
        (cafe,       0, 0, False, False),
        (directions, 0, 0, False, False),
        (family,     0, 0, False, False),
        (routines,   0, 0, False, False),
    ]
    for skill, comp, crowns, unlocked, completed in progress_data:
        db.add(UserSkillProgress(
            user_id=user.id, skill_id=skill.id,
            completed_lessons=comp, crowns=crowns,
            is_unlocked=unlocked, is_completed=completed,
        ))

    # ── Achievements ──────────────────────────────────────────────────────────
    achievements = [
        Achievement(code="wildfire",    title="Wildfire",     category="streak",
                    description="Reach a 7-day streak.",      icon_name="fire",    target_value=7),
        Achievement(code="sage",        title="Sage",         category="xp",
                    description="Earn 500 total XP.",         icon_name="star",    target_value=500),
        Achievement(code="scholar",     title="Scholar",      category="skills",
                    description="Complete 5 skills.",         icon_name="book",    target_value=5),
        Achievement(code="sharpshooter",title="Sharpshooter", category="xp",
                    description="Earn 100 XP in one day.",    icon_name="target",  target_value=100),
        Achievement(code="champion",    title="Champion",     category="streak",
                    description="Reach a 30-day streak.",     icon_name="trophy",  target_value=30),
        Achievement(code="early_bird",  title="Early Bird",   category="skills",
                    description="Complete your first skill.", icon_name="sunrise", target_value=1),
    ]
    db.add_all(achievements)
    db.flush()

    # Unlock "early_bird" and "wildfire" (longest_streak=7 qualifies)
    from datetime import datetime
    db.add(UserAchievement(user_id=user.id, achievement_id=achievements[0].id,
                           unlocked_at=datetime.utcnow()))  # wildfire
    db.add(UserAchievement(user_id=user.id, achievement_id=achievements[5].id,
                           unlocked_at=datetime.utcnow()))  # early_bird

    # ── Leaderboard ───────────────────────────────────────────────────────────
    competitors = [
        ("sofia_m",   "Sofia M.",   "#FF4B4B", 420),
        ("carlos_r",  "Carlos R.",  "#1CB0F6", 390),
        ("nayamat",   "Nayamat",    "#CE82FF", 340),
        ("priya_k",   "Priya K.",   "#FF9600", 310),
        ("lena_w",    "Lena W.",    "#58CC02", 290),
        ("marco_t",   "Marco T.",   "#00CD9C", 265),
        ("aisha_b",   "Aisha B.",   "#FF4B4B", 240),
        ("james_o",   "James O.",   "#1CB0F6", 215),
        ("yuki_s",    "Yuki S.",    "#CE82FF", 190),
        ("felix_n",   "Felix N.",   "#FF9600", 160),
    ]
    for uname, dname, color, xp in competitors:
        db.add(LeaderboardEntry(
            username=uname, display_name=dname, avatar_color=color,
            weekly_xp=xp, league_name="Emerald League",
            is_current_user=(uname == "nayamat"),
        ))

    db.commit()
