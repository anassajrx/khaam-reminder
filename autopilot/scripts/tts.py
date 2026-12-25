"""Script text for ElevenLabs: it reads colons, dashes, quotes and dots aloud, so they become commas or spaces. No [whispers]."""
import re


def clean_line(line):
    keep = []

    def tag(m):
        t = m[0].lower()
        if "whisper" in t:
            return ""
        keep.append(m[0])
        return f"\x00{len(keep) - 1}\x00"
    s = re.sub(r"\[[^\]]*\]", tag, line)
    s = re.sub(r"[\"“”«»„]|(?<!\w)['‘’]|['‘’](?!\w)", "", s)
    s = re.sub(r"(?<=\d)\.(?=\d)", "\x01", s)               # 3.5 stays a number
    s = re.sub(r"(?<=\w)[-_](?=\w)", " ", s)
    s = re.sub(r"\s*(?:\.{2,}|…|[.:;؛]|[-–—]+)\s*", ", ", s)
    s = re.sub(r"\s*([,،])(?:\s*[,،])+", r"\1", s)
    s = re.sub(r"([?؟!])\s*[,،]", r"\1", s)
    s = re.sub(r"\s+([,،?؟!])", r"\1", s).replace("\x01", ".")
    s = re.sub(r"\x00(\d+)\x00\s*[,،]?\s*", lambda m: keep[int(m[1])] + " ", s)
    return re.sub(r"[ \t]{2,}", " ", s).strip().strip(",،").strip()


def clean(text):
    return "\n".join(clean_line(x) for x in text.strip().splitlines())


def first_tag_ok(text):
    return bool(re.match(r"\s*\[(energetic|playful|excited)\]", text, re.I))
