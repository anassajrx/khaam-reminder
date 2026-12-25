"""Names and default settings shared by every part of Reel Autopilot. The live values are in Drive (autopilot/state)."""

# ---- status of a reel, in order ----
TO_ANALYSE, REJECTED, TRANSCRIBED, TO_FIX, VOICED, EDITING, QA, QUEUED, PUBLISHED, SHARED, FAILED = (
    "À analyser", "Écarté", "Transcrit", "Script à corriger", "Voix ajoutée", "En montage", "Contrôle qualité",
    "En file", "Publié (trial)", "Partagé à tous", "Échec")
STATUSES = [TO_ANALYSE, REJECTED, TRANSCRIBED, TO_FIX, VOICED, EDITING, QA, QUEUED, PUBLISHED, SHARED, FAILED]

# ---- Notion base "Reels": field -> type ----
FIELDS = {
    "Titre": "title", "ID Instagram": "rich_text", "URL": "url", "Collection": "rich_text", "Date d'enregistrement": "date",
    "Statut": "select", "Moteur script": "select", "Moteur montage": "select", "Réservé par": "rich_text", "Réservé jusqu'à": "date",
    "Prêt depuis": "date", "Moteurs passés": "rich_text", "Hook n°": "rich_text", "Mot-clé CTA": "rich_text",
    "Notes de montage": "rich_text", "Voix": "rich_text", "Vidéo": "rich_text", "Cover": "rich_text", "Légende": "rich_text",
    "Hashtags": "rich_text", "Poll": "checkbox", "Poll A": "rich_text", "Poll B": "rich_text", "Poll C": "rich_text", "Poll D": "rich_text",
    "Créneau": "rich_text", "Media id IG": "rich_text", "Permalink": "url", "Video id FB": "rich_text", "Vues": "number",
    "Partages": "number", "Enregistrements": "number", "Rétention %": "number", "Source": "select", "Erreur": "rich_text",
}
OPTIONS = {"Statut": STATUSES, "Moteur script": ["Duet", "Actions"], "Moteur montage": ["A", "B", "C"], "Source": ["Drive", "Notion", "dashboard"]}

# ---- sections of a Notion page (level 2 headings) ----
S_SOURCE, S_TRANSCRIPT, S_IMAGES, S_HOOKS, S_SCRIPT, S_PROPOSED, S_IDEA = (
    "Source", "Transcription", "Images", "Hooks", "Script", "Script proposé", "Idée de montage")

CONFIG = {  # state/config.json, written by the dashboard only
    "live": False, "paused": False, "tz": "Africa/Casablanca", "slots": ["12:00", "20:00"], "min_gap_minutes": 60, "catchup_hours": 3,
    "trial": "MANUAL", "share_reminder_hours": 48, "collection_name": "Autopilot", "fixed_hashtags": [], "facebook": True,
    "insights_every_hours": 1, "scripts_fallback": True, "scripts_per_run": 7, "ntfy": False,
}
ENGINES = {  # state/engines.json, written by the dashboard only
    "default": "A", "enabled": {"A": True, "B": False, "C": False}, "order": ["A", "B", "C"], "reserve_hours": 2,
    "source_order": ["Notion", "Drive", "dashboard"],
}
