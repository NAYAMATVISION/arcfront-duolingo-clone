"""Idempotent database seeder — French course."""
import json
from datetime import date, datetime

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
    "key_phrases": [
        {"fr": "Bonjour Madame, je voudrais un thé.", "en": "Hello Madam, I would like a tea.",
         "word_hints": {"Bonjour": "Hello", "Madame": "Madam", "je voudrais": "I would like", "un": "a", "thé": "tea"}},
        {"fr": "Un croissant, s'il vous plaît.", "en": "A croissant, please.",
         "word_hints": {"Un": "A", "croissant": "croissant", "s'il vous plaît": "please"}},
        {"fr": "Oui, je voudrais un café et un croissant.", "en": "Yes, I would like a coffee and a croissant.",
         "word_hints": {"Oui": "Yes", "je voudrais": "I would like", "un café": "a coffee", "et": "and", "un croissant": "a croissant"}},
    ],
    "grammar_tip": {
        "title": "Linking with \"et\" and \"ou\"",
        "explanation": "Use et to mean \"and\" and ou to mean \"or\" when connecting words or phrases.",
        "rows": [
            {"fr": "et", "en": "and"},
            {"fr": "ou", "en": "or"},
        ],
        "examples": [
            {"fr": "Un café et un thé.", "en": "A coffee and a tea."},
            {"fr": "Un croissant ou un éclair ?", "en": "A croissant or an éclair?"},
        ],
    },
})

GUIDEBOOK_UNIT2 = json.dumps({
    "key_phrases": [
        {"fr": "Bonjour ! Comment vous appelez-vous ?", "en": "Hello! What is your name?"},
        {"fr": "Je m'appelle Marie. Enchanté !", "en": "My name is Marie. Nice to meet you!"},
        {"fr": "Comment allez-vous ?", "en": "How are you?"},
    ],
    "grammar_tip": {
        "title": "Formal vs Informal greetings",
        "explanation": "Use vous for formal/plural and tu for informal singular.",
        "rows": [
            {"fr": "vous", "en": "you (formal)"},
            {"fr": "tu", "en": "you (informal)"},
        ],
        "examples": [
            {"fr": "Comment allez-vous ?", "en": "How are you? (formal)"},
            {"fr": "Comment vas-tu ?", "en": "How are you? (informal)"},
        ],
    },
})

GUIDEBOOK_UNIT3 = json.dumps({
    "key_phrases": [
        {"fr": "Le train part à quelle heure ?", "en": "What time does the train leave?"},
        {"fr": "Un billet pour Paris, s'il vous plaît.", "en": "A ticket to Paris, please."},
        {"fr": "Je me lève à sept heures.", "en": "I get up at seven o'clock."},
    ],
    "grammar_tip": {
        "title": "Reflexive verbs for daily routines",
        "explanation": "Reflexive verbs use se/me/te before the verb.",
        "rows": [
            {"fr": "se lever", "en": "to get up"},
            {"fr": "se coucher", "en": "to go to bed"},
        ],
        "examples": [
            {"fr": "Je me lève tôt.", "en": "I get up early."},
            {"fr": "Elle se couche tard.", "en": "She goes to bed late."},
        ],
    },
})


def _seed_cafe_lesson1(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "Which one of these is 'tea'?", "thé", "Duo",
            {"choices": ["café", "thé", "croissant", "eau"],
             "visual": True, "is_new_word": True},
            "thé", "Thé = tea in French."),
        _ex(lesson_id, 2, "word_bank",
            "Write this in English: Bonjour, un café !", "Hello, a coffee!", "Lily",
            {"words": ["Hello", "a", "coffee", "goodbye", "tea", "please"],
             "is_new_word": True},
            ["Hello", "a", "coffee"], "Bonjour = Hello, un café = a coffee."),
        _ex(lesson_id, 3, "multiple_choice",
            "Select the correct meaning", "bonjour", "Lily",
            {"choices": ["café", "bonjour", "thé"], "dialogue_prompt": "hello",
             "character": "Lily"},
            "bonjour", "Bonjour = hello."),
        _ex(lesson_id, 4, "word_bank",
            "Tap what you hear", "un café", "Duo",
            {"words": ["un", "café", "thé", "bonjour", "croissant"],
             "is_listening": True, "audio_text": "un café", "lang": "fr-FR"},
            ["un", "café"], "Listen carefully: un café."),
        _ex(lesson_id, 5, "complete_chat",
            "Complete the chat", "Bonjour !", "Lily",
            {"speaker1": "Lily", "speaker1_text": "Bonjour !",
             "choices": ["S'il vous plaît.", "Bonjour !"]},
            "Bonjour !", "Reply to a greeting with a greeting."),
        _ex(lesson_id, 6, "match_pairs",
            "Tap the matching pairs", None, "Duo",
            {"left": ["café", "thé", "croissant", "bonjour", "et"],
             "right": ["and", "hello", "croissant", "coffee", "tea"]},
            {"café": "coffee", "thé": "tea", "croissant": "croissant",
             "bonjour": "hello", "et": "and"},
            None),
        _ex(lesson_id, 7, "fill_blank",
            "Un café ___ un thé.", "et", "Vikram",
            {"choices": ["et", "ou"], "sentence": "Un café ___ un thé."},
            "et", "Et = and."),
        _ex(lesson_id, 8, "multiple_choice",
            "What does 'un croissant, s'il vous plaît' mean?",
            "A croissant, please.", "Zari",
            {"choices": ["A croissant, please.", "A coffee, please.",
                         "A tea, please.", "Two croissants, please."]},
            "A croissant, please.", "S'il vous plaît = please."),
        _ex(lesson_id, 9, "word_bank",
            "Write this in English: Un croissant, s'il vous plaît.",
            "A croissant, please.", "Duo",
            {"words": ["A", "croissant", "please", "coffee", "tea", "thank"]},
            ["A", "croissant", "please"], "S'il vous plaît = please."),
        _ex(lesson_id, 10, "type_answer",
            "Write in French: A coffee and a croissant, please.",
            "Un café et un croissant, s'il vous plaît.", "Lily",
            None,
            "Un café et un croissant, s'il vous plaît.",
            "Et = and, s'il vous plaît = please."),
    ])


def _seed_cafe_lesson2(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "What does 'je voudrais' mean?", "je voudrais", "Duo",
            {"choices": ["I would like", "I have", "I eat", "I drink"]},
            "I would like", "Je voudrais = I would like (polite)."),
        _ex(lesson_id, 2, "word_bank",
            "Tap what you hear", "je voudrais un thé", "Duo",
            {"words": ["je", "voudrais", "un", "thé", "café", "croissant"],
             "is_listening": True, "audio_text": "je voudrais un thé", "lang": "fr-FR"},
            ["je", "voudrais", "un", "thé"], "Je voudrais un thé = I would like a tea."),
        _ex(lesson_id, 3, "fill_blank",
            "Je voudrais ___ café.", "un", "Lily",
            {"choices": ["un", "une", "le", "la"],
             "sentence": "Je voudrais ___ café."},
            "un", "Un = a (masculine noun)."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Zari",
            {"left": ["je voudrais", "s'il vous plaît", "merci", "bonjour"],
             "right": ["hello", "thank you", "I would like", "please"]},
            {"je voudrais": "I would like", "s'il vous plaît": "please",
             "merci": "thank you", "bonjour": "hello"}, None),
        _ex(lesson_id, 5, "complete_chat",
            "Complete the chat", "Bonjour ! Vous désirez ?", "Vikram",
            {"speaker1": "Waiter", "speaker1_text": "Bonjour ! Vous désirez ?",
             "choices": ["Je voudrais un café, s'il vous plaît.", "Au revoir !"]},
            "Je voudrais un café, s'il vous plaît.",
            "Vous désirez = What would you like?"),
        _ex(lesson_id, 6, "multiple_choice",
            "How do you say 'thank you' in French?", "merci", "Duo",
            {"choices": ["merci", "bonjour", "s'il vous plaît", "au revoir"]},
            "merci", "Merci = thank you."),
        _ex(lesson_id, 7, "word_bank",
            "Write this in English: Merci beaucoup !",
            "Thank you very much!", "Lily",
            {"words": ["Thank", "you", "very", "much", "please", "hello"]},
            ["Thank", "you", "very", "much"], "Merci beaucoup = Thank you very much."),
        _ex(lesson_id, 8, "type_answer",
            "Write in French: I would like a tea, please.",
            "Je voudrais un thé, s'il vous plaît.", "Duo",
            None, "Je voudrais un thé, s'il vous plaît.",
            "Je voudrais = I would like."),
    ])


def _seed_cafe_lesson3(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "word_bank",
            "Tap what you hear", "Bonjour Madame, je voudrais un thé.", "Duo",
            {"words": ["Bonjour", "Madame", "je", "voudrais", "un", "thé", "café", "Monsieur"],
             "is_listening": True,
             "audio_text": "Bonjour Madame, je voudrais un thé.", "lang": "fr-FR"},
            ["Bonjour", "Madame", "je", "voudrais", "un", "thé"],
            "Full sentence listening practice."),
        _ex(lesson_id, 2, "multiple_choice",
            "What does 'eau' mean?", "eau", "Zari",
            {"choices": ["water", "coffee", "tea", "bread"], "visual": True},
            "water", "Eau = water."),
        _ex(lesson_id, 3, "fill_blank",
            "Un croissant ___ un éclair, s'il vous plaît.", "ou", "Lily",
            {"choices": ["ou", "et"], "sentence": "Un croissant ___ un éclair, s'il vous plaît."},
            "ou", "Ou = or."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Duo",
            {"left": ["eau", "pain", "café", "thé", "croissant"],
             "right": ["bread", "tea", "water", "croissant", "coffee"]},
            {"eau": "water", "pain": "bread", "café": "coffee",
             "thé": "tea", "croissant": "croissant"}, None),
        _ex(lesson_id, 5, "complete_chat",
            "Complete the chat", "Vous désirez autre chose ?", "Vikram",
            {"speaker1": "Waiter", "speaker1_text": "Vous désirez autre chose ?",
             "choices": ["Non merci, c'est tout.", "Je voudrais un café."]},
            "Non merci, c'est tout.", "C'est tout = That's all."),
        _ex(lesson_id, 6, "type_answer",
            "Write in French: Hello Madam, I would like a tea.",
            "Bonjour Madame, je voudrais un thé.", "Duo",
            None, "Bonjour Madame, je voudrais un thé.",
            "Madame = Madam, je voudrais = I would like."),
        _ex(lesson_id, 7, "word_bank",
            "Write this in English: Oui, je voudrais un café et un croissant.",
            "Yes, I would like a coffee and a croissant.", "Lily",
            {"words": ["Yes", "I", "would", "like", "a", "coffee", "and",
                       "a", "croissant", "tea", "please"]},
            ["Yes", "I", "would", "like", "a", "coffee", "and", "a", "croissant"],
            "Et = and."),
        _ex(lesson_id, 8, "type_answer",
            "Write in French: A croissant, please.",
            "Un croissant, s'il vous plaît.", "Duo",
            None, "Un croissant, s'il vous plaît.",
            "S'il vous plaît = please."),
    ])


def _seed_please_lesson2(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "How do you say 'You're welcome' in French?", "De rien", "Duo",
            {"choices": ["De rien", "Merci beaucoup", "Pardon", "À bientôt"]},
            "De rien", "De rien = You're welcome."),
        _ex(lesson_id, 2, "word_bank",
            "Write this in English: Merci beaucoup, madame.",
            "Thank you very much, madam.", "Lily",
            {"words": ["Thank", "you", "very", "much", "madam", "please", "sir"]},
            ["Thank", "you", "very", "much", "madam"],
            "Merci beaucoup = Thank you very much."),
        _ex(lesson_id, 3, "fill_blank",
            "Excusez-moi, ___ !", "pardon", "Vikram",
            {"choices": ["pardon", "merci", "bonjour", "salut"],
             "sentence": "Excusez-moi, ___ !"},
            "pardon", "Pardon = excuse me / sorry."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Zari",
            {"left": ["merci", "de rien", "pardon", "au revoir"],
             "right": ["goodbye", "sorry", "thank you", "you're welcome"]},
            {"merci": "thank you", "de rien": "you're welcome",
             "pardon": "sorry", "au revoir": "goodbye"}, None),
        _ex(lesson_id, 5, "type_answer",
            "Write in French: Thank you very much.",
            "Merci beaucoup.", "Duo",
            None, "Merci beaucoup.",
            "Merci = thank you, beaucoup = very much."),
    ])


def _seed_unit1_review(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "What does 'Vous désirez ?' mean?", "Vous désirez ?", "Vikram",
            {"choices": ["What would you like?", "Where is the café?", "How much is it?", "Thank you"]},
            "What would you like?", "Waiters ask 'Vous désirez ?' when taking your order."),
        _ex(lesson_id, 2, "word_bank",
            "Tap what you hear", "Un café et de l'eau, s'il vous plaît.", "Duo",
            {"words": ["Un", "café", "et", "de", "l'eau", "s'il", "vous", "plaît", "thé"],
             "is_listening": True,
             "audio_text": "Un café et de l'eau, s'il vous plaît.", "lang": "fr-FR"},
            ["Un", "café", "et", "de", "l'eau", "s'il", "vous", "plaît"],
            "De l'eau = some water."),
        _ex(lesson_id, 3, "fill_blank",
            "Je voudrais ___ pain, merci.", "du", "Lily",
            {"choices": ["du", "de", "un", "la"],
             "sentence": "Je voudrais ___ pain, merci."},
            "du", "Du pain = some bread."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Bea",
            {"left": ["un café", "un thé", "de rien", "et", "ou"],
             "right": ["or", "and", "you're welcome", "a tea", "a coffee"]},
            {"un café": "a coffee", "un thé": "a tea", "de rien": "you're welcome",
             "et": "and", "ou": "or"}, None),
        _ex(lesson_id, 5, "complete_chat",
            "Complete the chat", "Merci beaucoup, monsieur !", "Zari",
            {"speaker1": "Zari", "speaker1_text": "Merci beaucoup, monsieur !",
             "choices": ["De rien, bonne journée !", "Un croissant, s'il vous plaît."]},
            "De rien, bonne journée !",
            "Respond politely to 'Merci beaucoup' with 'De rien'."),
        _ex(lesson_id, 6, "type_answer",
            "Write in French: Yes, I would like a coffee.",
            "Oui, je voudrais un café.", "Duo",
            None, "Oui, je voudrais un café.",
            "Oui = yes, je voudrais = I would like."),
    ])


def _seed_greetings_exercises(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "How do you say 'Good morning' in French?", "Bonjour", "Duo",
            {"choices": ["Bonjour", "Bonsoir", "Bonne nuit", "Salut"]},
            "Bonjour", "Bonjour = Good morning / Hello."),
        _ex(lesson_id, 2, "word_bank",
            "Write this in English: Bonjour, comment allez-vous ?",
            "Hello, how are you?", "Lily",
            {"words": ["Hello", "how", "are", "you", "goodbye", "please"]},
            ["Hello", "how", "are", "you"], "Comment allez-vous = how are you."),
        _ex(lesson_id, 3, "fill_blank",
            "Bonne ___, madame.", "nuit", "Zari",
            {"choices": ["nuit", "journée", "matin", "après-midi"],
             "sentence": "Bonne ___, madame."},
            "nuit", "Bonne nuit = Good night."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Vikram",
            {"left": ["Bonjour", "Bonsoir", "Bonne nuit", "Salut"],
             "right": ["Hi (informal)", "Good evening", "Good morning", "Good night"]},
            {"Bonjour": "Good morning", "Bonsoir": "Good evening",
             "Bonne nuit": "Good night", "Salut": "Hi (informal)"}, None),
        _ex(lesson_id, 5, "type_answer",
            "Write in French: Hello, my name is Duo.",
            "Bonjour, je m'appelle Duo.", "Duo",
            None, "Bonjour, je m'appelle Duo.",
            "Je m'appelle = my name is."),
    ])


def _seed_greetings_lesson2(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "What does 'Bonne journée !' mean?", "Bonne journée !", "Duo",
            {"choices": ["Have a nice day!", "Good evening!", "See you tomorrow!", "How are you?"]},
            "Have a nice day!", "Bonne journée = Have a nice day."),
        _ex(lesson_id, 2, "word_bank",
            "Write this in English: Salut, ça va bien ?",
            "Hi, are you doing well?", "Junior",
            {"words": ["Hi", "are", "you", "doing", "well", "good", "night"]},
            ["Hi", "are", "you", "doing", "well"],
            "Ça va bien ? = Are you doing well?"),
        _ex(lesson_id, 3, "fill_blank",
            "À ___, mon ami !", "bientôt", "Lin",
            {"choices": ["bientôt", "bonjour", "merci", "salut"],
             "sentence": "À ___, mon ami !"},
            "bientôt", "À bientôt = See you soon."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Bea",
            {"left": ["ça va", "à bientôt", "bonne soirée", "à demain"],
             "right": ["see you tomorrow", "good evening", "see you soon", "I'm fine"]},
            {"ça va": "I'm fine", "à bientôt": "see you soon",
             "bonne soirée": "good evening", "à demain": "see you tomorrow"}, None),
        _ex(lesson_id, 5, "type_answer",
            "Write in French: Good evening, how are you?",
            "Bonsoir, comment allez-vous ?", "Duo",
            None, "Bonsoir, comment allez-vous ?",
            "Bonsoir = good evening, comment allez-vous = how are you."),
    ])


def _seed_introductions_exercises(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "What does 'enchanté' mean?", "enchanté", "Duo",
            {"choices": ["Nice to meet you", "Goodbye", "Thank you", "Please"]},
            "Nice to meet you", "Enchanté = Nice to meet you."),
        _ex(lesson_id, 2, "word_bank",
            "Write this in English: Je m'appelle Marie.",
            "My name is Marie.", "Lily",
            {"words": ["My", "name", "is", "Marie", "I", "am", "called"]},
            ["My", "name", "is", "Marie"], "Je m'appelle = My name is."),
        _ex(lesson_id, 3, "fill_blank",
            "Comment ___ appelez-vous ?", "vous", "Vikram",
            {"choices": ["vous", "tu", "je", "il"],
             "sentence": "Comment ___ appelez-vous ?"},
            "vous", "Comment vous appelez-vous = What is your name?"),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Zari",
            {"left": ["je m'appelle", "enchanté", "et toi ?", "mon ami"],
             "right": ["my friend", "and you?", "nice to meet you", "my name is"]},
            {"je m'appelle": "my name is", "enchanté": "nice to meet you",
             "et toi ?": "and you?", "mon ami": "my friend"}, None),
        _ex(lesson_id, 5, "type_answer",
            "Write in French: Nice to meet you.",
            "Enchanté.", "Duo",
            None, "Enchanté.", "Enchanté = Nice to meet you."),
    ])


def _seed_introductions_lesson2(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "How do you say 'I am French'?", "Je suis français.", "Duo",
            {"choices": ["Je suis français.", "Je m'appelle.", "J'habite à Paris.", "Enchanté."]},
            "Je suis français.", "Je suis = I am."),
        _ex(lesson_id, 2, "word_bank",
            "Write this in English: J'habite à Paris.",
            "I live in Paris.", "Bea",
            {"words": ["I", "live", "in", "Paris", "work", "from", "France"]},
            ["I", "live", "in", "Paris"], "J'habite à = I live in."),
        _ex(lesson_id, 3, "fill_blank",
            "Je ___ étudiant à Lyon.", "suis", "Junior",
            {"choices": ["suis", "es", "est", "ai"],
             "sentence": "Je ___ étudiant à Lyon."},
            "suis", "Je suis = I am."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Lin",
            {"left": ["je suis", "j'habite", "étudiant", "la France"],
             "right": ["France", "student", "I live", "I am"]},
            {"je suis": "I am", "j'habite": "I live",
             "étudiant": "student", "la France": "France"}, None),
        _ex(lesson_id, 5, "type_answer",
            "Write in French: My name is Paul and I live in Paris.",
            "Je m'appelle Paul et j'habite à Paris.", "Duo",
            None, "Je m'appelle Paul et j'habite à Paris.",
            "Et = and, j'habite à = I live in."),
    ])


def _seed_station_exercises(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "How do you say 'a ticket' in French?", "un billet", "Duo",
            {"choices": ["un billet", "un train", "une gare", "un quai"]},
            "un billet", "Un billet = a ticket."),
        _ex(lesson_id, 2, "word_bank",
            "Write this in English: Un billet pour Paris, s'il vous plaît.",
            "A ticket to Paris, please.", "Lily",
            {"words": ["A", "ticket", "to", "Paris", "please", "train", "for"]},
            ["A", "ticket", "to", "Paris", "please"],
            "Un billet pour = a ticket to."),
        _ex(lesson_id, 3, "fill_blank",
            "Le train part ___ quelle heure ?", "à", "Vikram",
            {"choices": ["à", "en", "de", "sur"],
             "sentence": "Le train part ___ quelle heure ?"},
            "à", "À quelle heure = at what time."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Zari",
            {"left": ["le train", "la gare", "le billet", "le quai"],
             "right": ["the platform", "the ticket", "the station", "the train"]},
            {"le train": "the train", "la gare": "the station",
             "le billet": "the ticket", "le quai": "the platform"}, None),
        _ex(lesson_id, 5, "type_answer",
            "Write in French: The train leaves at eight.",
            "Le train part à huit heures.", "Duo",
            None, "Le train part à huit heures.",
            "Part = leaves, heures = o'clock."),
    ])


def _seed_station_lesson2(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "What does 'aller-retour' mean?", "aller-retour", "Duo",
            {"choices": ["Round-trip", "One-way", "Platform", "Delayed"]},
            "Round-trip", "Un billet aller-retour = a round-trip ticket."),
        _ex(lesson_id, 2, "word_bank",
            "Tap what you hear", "Où est le quai numéro quatre ?", "Lin",
            {"words": ["Où", "est", "le", "quai", "numéro", "quatre", "train", "gare"],
             "is_listening": True,
             "audio_text": "Où est le quai numéro quatre ?", "lang": "fr-FR"},
            ["Où", "est", "le", "quai", "numéro", "quatre"],
            "Où est = Where is."),
        _ex(lesson_id, 3, "fill_blank",
            "Je cherche ___ gare du Nord.", "la", "Bea",
            {"choices": ["la", "le", "un", "les"],
             "sentence": "Je cherche ___ gare du Nord."},
            "la", "Gare is feminine: la gare."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Vikram",
            {"left": ["aller-retour", "aller simple", "à droite", "à gauche"],
             "right": ["to the left", "to the right", "one-way", "round-trip"]},
            {"aller-retour": "round-trip", "aller simple": "one-way",
             "à droite": "to the right", "à gauche": "to the left"}, None),
        _ex(lesson_id, 5, "type_answer",
            "Write in French: Where is the station, please?",
            "Où est la gare, s'il vous plaît ?", "Duo",
            None, "Où est la gare, s'il vous plaît ?",
            "Où est = Where is."),
    ])


def _seed_routines_exercises(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "What does 'je me lève' mean?", "je me lève", "Duo",
            {"choices": ["I get up", "I go to bed", "I eat", "I sleep"]},
            "I get up", "Se lever = to get up."),
        _ex(lesson_id, 2, "word_bank",
            "Write this in English: Je me lève à sept heures.",
            "I get up at seven o'clock.", "Lily",
            {"words": ["I", "get", "up", "at", "seven", "o'clock", "go", "to", "bed"]},
            ["I", "get", "up", "at", "seven", "o'clock"],
            "Je me lève = I get up."),
        _ex(lesson_id, 3, "fill_blank",
            "Le matin, je prends ___ petit déjeuner.", "le", "Junior",
            {"choices": ["le", "la", "les", "des"],
             "sentence": "Le matin, je prends ___ petit déjeuner."},
            "le", "Le petit déjeuner = breakfast."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Zari",
            {"left": ["le matin", "le soir", "se lever", "se coucher"],
             "right": ["to go to bed", "to get up", "the evening", "the morning"]},
            {"le matin": "the morning", "le soir": "the evening",
             "se lever": "to get up", "se coucher": "to go to bed"}, None),
        _ex(lesson_id, 5, "type_answer",
            "Write in French: I go to bed at eleven.",
            "Je me couche à onze heures.", "Duo",
            None, "Je me couche à onze heures.",
            "Se coucher = to go to bed."),
    ])


def _seed_routines_lesson2(db: Session, lesson_id: int):
    db.add_all([
        _ex(lesson_id, 1, "multiple_choice",
            "What does 'le soir' mean?", "le soir", "Duo",
            {"choices": ["the evening", "the morning", "noon", "midnight"]},
            "the evening", "Le soir = the evening."),
        _ex(lesson_id, 2, "word_bank",
            "Write this in English: Elle dîne à huit heures.",
            "She has dinner at eight o'clock.", "Bea",
            {"words": ["She", "has", "dinner", "at", "eight", "o'clock", "breakfast", "seven"]},
            ["She", "has", "dinner", "at", "eight", "o'clock"],
            "Dîner = to have dinner."),
        _ex(lesson_id, 3, "fill_blank",
            "Je ___ couche tôt ce soir.", "me", "Lin",
            {"choices": ["me", "te", "se", "nous"],
             "sentence": "Je ___ couche tôt ce soir."},
            "me", "Je me couche = I go to bed."),
        _ex(lesson_id, 4, "match_pairs",
            "Tap the matching pairs", None, "Vikram",
            {"left": ["tôt", "tard", "dîner", "dormir"],
             "right": ["to sleep", "to have dinner", "late", "early"]},
            {"tôt": "early", "tard": "late", "dîner": "to have dinner", "dormir": "to sleep"},
            None),
        _ex(lesson_id, 5, "type_answer",
            "Write in French: I read a book in the evening.",
            "Je lis un livre le soir.", "Duo",
            None, "Je lis un livre le soir.",
            "Je lis = I read, un livre = a book."),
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
    course = Course(title="French", flag_code="fr",
                    description="French for English Speakers")
    db.add(course)
    db.flush()

    # ── Units ─────────────────────────────────────────────────────────────────
    unit1 = Unit(course_id=course.id, order_index=1,
                 title="Unit 1: Order at a café",
                 description="Order at a café",
                 color_hex="#58CC02", guidebook_notes=GUIDEBOOK_UNIT1)
    unit2 = Unit(course_id=course.id, order_index=2,
                 title="Unit 2: Greet new people",
                 description="Greet new people",
                 color_hex="#CE82FF", guidebook_notes=GUIDEBOOK_UNIT2)
    unit3 = Unit(course_id=course.id, order_index=3,
                 title="Unit 3: Talk about travel & daily life",
                 description="Talk about travel & daily life",
                 color_hex="#00CD9C", guidebook_notes=GUIDEBOOK_UNIT3)
    db.add_all([unit1, unit2, unit3])
    db.flush()

    # ── Skills ────────────────────────────────────────────────────────────────
    cafe_skill    = Skill(unit_id=unit1.id, order_index=1,
                          title="Order at a café",
                          icon_name="star", total_lessons=3, xp_reward=15)
    please_skill  = Skill(unit_id=unit1.id, order_index=2,
                          title="Say please & thank you",
                          icon_name="wave", total_lessons=2, xp_reward=15)
    review1_skill = Skill(unit_id=unit1.id, order_index=3,
                          title="Unit 1 Review",
                          icon_name="trophy", total_lessons=1, xp_reward=20)
    greet_skill   = Skill(unit_id=unit2.id, order_index=1,
                          title="Greetings",
                          icon_name="book", total_lessons=2, xp_reward=15)
    intro_skill   = Skill(unit_id=unit2.id, order_index=2,
                          title="Introductions",
                          icon_name="chat", total_lessons=2, xp_reward=15)
    station_skill = Skill(unit_id=unit3.id, order_index=1,
                          title="At the station",
                          icon_name="map", total_lessons=2, xp_reward=20)
    routine_skill = Skill(unit_id=unit3.id, order_index=2,
                          title="Daily routines",
                          icon_name="clock", total_lessons=2, xp_reward=20)
    db.add_all([cafe_skill, please_skill, review1_skill,
                greet_skill, intro_skill, station_skill, routine_skill])
    db.flush()

    # ── Lessons ───────────────────────────────────────────────────────────────
    cafe_l1 = Lesson(skill_id=cafe_skill.id, order_index=1, title="At the café")
    cafe_l2 = Lesson(skill_id=cafe_skill.id, order_index=2, title="Ordering drinks")
    cafe_l3 = Lesson(skill_id=cafe_skill.id, order_index=3, title="Café conversation")
    please_l1 = Lesson(skill_id=please_skill.id, order_index=1, title="Polite phrases")
    please_l2 = Lesson(skill_id=please_skill.id, order_index=2, title="Thank you")
    review_l1 = Lesson(skill_id=review1_skill.id, order_index=1, title="Unit 1 Review")
    greet_l1  = Lesson(skill_id=greet_skill.id, order_index=1, title="Greetings")
    greet_l2  = Lesson(skill_id=greet_skill.id, order_index=2, title="Time of day")
    intro_l1  = Lesson(skill_id=intro_skill.id, order_index=1, title="Introductions")
    intro_l2  = Lesson(skill_id=intro_skill.id, order_index=2, title="Nice to meet you")
    station_l1 = Lesson(skill_id=station_skill.id, order_index=1, title="At the station")
    station_l2 = Lesson(skill_id=station_skill.id, order_index=2, title="Buying tickets")
    routine_l1 = Lesson(skill_id=routine_skill.id, order_index=1, title="Morning routine")
    routine_l2 = Lesson(skill_id=routine_skill.id, order_index=2, title="Evening routine")

    db.add_all([cafe_l1, cafe_l2, cafe_l3, please_l1, please_l2, review_l1,
                greet_l1, greet_l2, intro_l1, intro_l2,
                station_l1, station_l2, routine_l1, routine_l2])
    db.flush()

    # ── Exercises (all 14 lessons seeded) ─────────────────────────────────────
    _seed_cafe_lesson1(db, cafe_l1.id)
    _seed_cafe_lesson2(db, cafe_l2.id)
    _seed_cafe_lesson3(db, cafe_l3.id)
    _seed_greetings_exercises(db, please_l1.id)
    _seed_please_lesson2(db, please_l2.id)
    _seed_unit1_review(db, review_l1.id)
    _seed_greetings_exercises(db, greet_l1.id)
    _seed_greetings_lesson2(db, greet_l2.id)
    _seed_introductions_exercises(db, intro_l1.id)
    _seed_introductions_lesson2(db, intro_l2.id)
    _seed_station_exercises(db, station_l1.id)
    _seed_station_lesson2(db, station_l2.id)
    _seed_routines_exercises(db, routine_l1.id)
    _seed_routines_lesson2(db, routine_l2.id)

    # ── User Skill Progress ───────────────────────────────────────────────────
    # cafe_skill: 0 lessons done → active (first node, no pre-completed)
    progress_data = [
        (cafe_skill,    0, 0, True,  False),
        (please_skill,  0, 0, False, False),
        (review1_skill, 0, 0, False, False),
        (greet_skill,   0, 0, False, False),
        (intro_skill,   0, 0, False, False),
        (station_skill, 0, 0, False, False),
        (routine_skill, 0, 0, False, False),
    ]
    for skill, comp, crowns, unlocked, completed in progress_data:
        db.add(UserSkillProgress(
            user_id=user.id, skill_id=skill.id,
            completed_lessons=comp, crowns=crowns,
            is_unlocked=unlocked, is_completed=completed,
        ))

    # ── Achievements ──────────────────────────────────────────────────────────
    achievements = [
        Achievement(code="wildfire",     title="Wildfire",     category="streak",
                    description="Reach a 7-day streak.",       icon_name="fire",    target_value=7),
        Achievement(code="sage",         title="Sage",         category="xp",
                    description="Earn 500 total XP.",          icon_name="star",    target_value=500),
        Achievement(code="scholar",      title="Scholar",      category="skills",
                    description="Complete 5 skills.",          icon_name="book",    target_value=5),
        Achievement(code="sharpshooter", title="Sharpshooter", category="xp",
                    description="Earn 100 XP in one day.",     icon_name="target",  target_value=100),
        Achievement(code="champion",     title="Champion",     category="streak",
                    description="Reach a 30-day streak.",      icon_name="trophy",  target_value=30),
        Achievement(code="early_bird",   title="Early Bird",   category="skills",
                    description="Complete your first skill.",  icon_name="sunrise", target_value=1),
    ]
    db.add_all(achievements)
    db.flush()

    db.add(UserAchievement(user_id=user.id, achievement_id=achievements[0].id,
                           unlocked_at=datetime.utcnow()))
    db.add(UserAchievement(user_id=user.id, achievement_id=achievements[5].id,
                           unlocked_at=datetime.utcnow()))

    # ── Leaderboard ───────────────────────────────────────────────────────────
    competitors = [
        ("sofia_m",  "Sofia M.",  "#FF4B4B", 420),
        ("carlos_r", "Carlos R.", "#1CB0F6", 390),
        ("nayamat",  "Nayamat",   "#CE82FF", 340),
        ("priya_k",  "Priya K.",  "#FF9600", 310),
        ("lena_w",   "Lena W.",   "#58CC02", 290),
        ("marco_t",  "Marco T.",  "#00CD9C", 265),
        ("aisha_b",  "Aisha B.",  "#FF4B4B", 240),
        ("james_o",  "James O.",  "#1CB0F6", 215),
        ("yuki_s",   "Yuki S.",   "#CE82FF", 190),
        ("felix_n",  "Felix N.",  "#FF9600", 160),
    ]
    for uname, dname, color, xp in competitors:
        db.add(LeaderboardEntry(
            username=uname, display_name=dname, avatar_color=color,
            weekly_xp=xp, league_name="Emerald League",
            is_current_user=(uname == "nayamat"),
        ))

    db.commit()
