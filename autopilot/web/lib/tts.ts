// "Copier pour ElevenLabs": same rules as autopilot/scripts/tts.py.
function line(s: string): string {
  const keep: string[] = [], W = "[\\p{L}\\p{N}_]";
  s = s.replace(/\[[^\]]*\]/g, (t) => (/whisper/i.test(t) ? "" : `\u0000${keep.push(t) - 1}\u0000`));
  s = s.replace(new RegExp(`["“”«»„]|(?<!${W})['‘’]|['‘’](?!${W})`, "gu"), "");
  s = s.replace(/(?<=\d)\.(?=\d)/g, "\u0001").replace(new RegExp(`(?<=${W})[-_](?=${W})`, "gu"), " ");
  s = s.replace(/\s*(?:\.{2,}|…|[.:;؛]|[-–—]+)\s*/g, ", ").replace(/\s*([,،])(?:\s*[,،])+/g, "$1").replace(/([?؟!])\s*[,،]/g, "$1");
  s = s.replace(/\s+([,،?؟!])/g, "$1").replaceAll("\u0001", ".").replace(/\u0000(\d+)\u0000\s*[,،]?\s*/g, (_, n) => keep[+n] + " ");
  return s.replace(/[ \t]{2,}/g, " ").trim().replace(/^[,،]+|[,،]+$/g, "").trim();
}
export const clean = (t: string) => t.trim().split("\n").map(line).join("\n");
