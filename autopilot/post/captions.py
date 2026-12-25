"""Caption text: how it is built, and what is refused."""
import re
import unicodedata

FRENCH = set("""avec pour dans les des une est sont vous nous votre notre jamais toujours aussi mais donc parce que qui quoi comment
gratuit gratuitement regarde commente abonne lien vidéo vidéos très plus moins sans sous chez cette ces tout tous toutes être avoir faire""".split())


def tags(v):
    """'#a, b' or ['a', '#b'] -> ['#a', '#b'] without doubles."""
    raw = v if isinstance(v, list) else re.split(r"[\s,]+", v or "")
    out = []
    for t in raw:
        t = "#" + re.sub(r"[^\w]", "", t.strip().lstrip("#"))
        if len(t) > 1 and t.lower() not in [x.lower() for x in out]:
            out.append(t)
    return out


def build(caption, subject, fixed):
    f = tags(fixed)
    s = [t for t in tags(subject) if t.lower() not in [x.lower() for x in f]]
    return caption.strip() + ("\n\n" + " ".join(f + s) if f or s else "")


def norm(caption):
    """For comparing captions: no hashtags, no spaces, no case."""
    t = re.sub(r"#\w+", "", unicodedata.normalize("NFKC", caption or ""))
    return re.sub(r"\s+", "", t).lower()


def french_words(text):
    words = re.findall(r"[a-zà-öø-ÿœ']+", re.sub(r"[#@]\w+|https?://\S+", " ", text.lower()))
    return [w for w in words if w in FRENCH or re.search(r"[éèêëàâçùûîïôœ]", w)]


def poll_of(item):
    """{'option_a': ...} or None."""
    p = item.get("poll")
    if not p:
        return None
    opts = [str(x).strip() for x in p]
    while opts and not opts[-1]:
        opts.pop()
    return {f"option_{'abcd'[i]}": o for i, o in enumerate(opts)}


def problems(item, fixed, others=()):
    """Everything wrong with one caption (list of French sentences for the dashboard)."""
    out, cap = [], (item.get("caption") or "").strip()
    subject = [t for t in tags(item.get("hashtags")) if t.lower() not in [x.lower() for x in tags(fixed)]]
    if not cap:
        out.append("légende vide")
    if not tags(fixed):
        out.append("hashtags fixes pas encore réglés dans Réglages")
    if not 2 <= len(subject) <= 4:
        out.append(f"{len(subject)} hashtags de sujet au lieu de 2 à 4")
    if len(build(cap, subject, fixed)) > 2200:
        out.append("légende de plus de 2200 caractères")
    fr = french_words(cap)
    if len(fr) > 1:
        out.append("français dans la légende : " + ", ".join(fr[:5]))
    if cap and norm(cap) in {norm(o) for o in others}:
        out.append("légende déjà utilisée")
    poll = poll_of(item)
    if poll is not None:
        import json
        if not 2 <= len(poll) <= 4:
            out.append("un poll demande 2 à 4 options")
        if any(not 1 <= len(o) <= 25 for o in poll.values()):
            out.append("option de poll vide ou de plus de 25 caractères")
        if len(json.dumps(poll, ensure_ascii=False)) > 200:
            out.append("poll trop long (200 caractères au total)")
    return out
