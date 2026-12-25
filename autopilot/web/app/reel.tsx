"use client";
import { useCallback, useEffect, useState } from "react";
import { clean } from "@/lib/tts";
import { ENGINES, str, when, type Act, type Data, type Reel } from "./types";

type P = { d: Data; act: Act; show: (id: string) => void; say: (t: string) => void };
const file = (id: string) => `/api/file/${id}`;

/** Sends a file from the browser straight to Drive. -> Drive id */
export function upload(id: string, kind: string, f: File, progress: (n: number) => void): Promise<{ id: string; name: string }> {
  return fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, kind, name: f.name, mime: f.type, size: f.size }) }).then(async (r) => {
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    return new Promise<{ id: string; name: string }>((ok, no) => {
      const x = new XMLHttpRequest();
      x.open("PUT", j.url);
      x.upload.onprogress = (e) => progress(Math.round((e.loaded / e.total) * 100));
      x.onload = () => (x.status < 300 ? ok({ id: JSON.parse(x.responseText).id, name: j.name }) : no(new Error("Drive a refusé le fichier.")));
      x.onerror = () => no(new Error("L'envoi a été coupé. Réessaie."));
      x.send(f);
    });
  });
}

export function ReelView({ id, d, act, say }: P & { id: string }) {
  const [r, setR] = useState<Reel | null>(null), [err, setErr] = useState(""), [script, setScript] = useState(""), [idea, setIdea] = useState(""), [v, setV] = useState<Record<string, string>>({}), [pc, setPc] = useState<number | null>(null), [busy, setBusy] = useState(false);
  const [left, setLeft] = useState(""), [right, setRight] = useState("");
  const load = useCallback(async (fill: boolean) => {
    const q = await fetch(`/api/reel/${id}`).catch(() => null), j = await q?.json().catch(() => null);
    if (!q?.ok) return setErr(j?.error || "Impossible d'ouvrir ce reel.");
    setR(j); const vids = (j as Reel).renders.filter((f) => f.name.endsWith(".mp4")); setLeft(vids[0]?.id ?? ""); setRight(vids[1]?.id ?? "");
    if (fill) { setScript(j.sections["Script"] || ""); setIdea(j.sections["Idée de montage"] || ""); setV(Object.fromEntries(["Notes de montage", "Mot-clé CTA", "Légende", "Hashtags", "Moteur montage"].map((k) => [k, str(j.fiche[k])]))); }
  }, [id]);
  useEffect(() => { load(true); }, [load]);
  if (err) return <p className="alert error">{err}</p>;
  if (!r) return <p className="muted">Chargement…</p>;
  const f = r.fiche, st = str(f.Statut), body = { id, script, idea, fields: v }, vids = r.renders.filter((x) => x.name.endsWith(".mp4")), story = r.renders.find((x) => x.name.endsWith("-storyboard.jpg"));
  const canSend = ["Script à corriger", "Échec", "Voix ajoutée"].includes(st), set = (k: string) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  const run = async (fn: () => Promise<unknown>) => { setBusy(true); try { await fn(); await load(false); } catch (e) { say((e as Error).message); } finally { setBusy(false); setPc(null); } };
  const sendVoice = (x?: File) => x && run(async () => { setPc(0); const { id: file } = await upload(id, "voice", x, setPc); await act("voice", { id, file }, "Voix ajoutée."); });
  const sendVideo = (x?: File) => x && confirm("As-tu regardé cette vidéo en entier ? Elle entre dans la file si le contrôle qualité l'accepte.") && run(async () => { setPc(0); const { name } = await upload(id, "video", x, setPc); await act("video", { id, name }, "Vidéo envoyée au contrôle qualité."); });
  const hooks = (r.sections["Hooks"] || "").split(/\n+/).filter(Boolean);
  const player = (cur: string, on: (s: string) => void, name: string) => <div className="stack"><label>{name}<select value={cur} onChange={(e) => on(e.target.value)}><option value="">Aucune</option>{vids.map((x) => <option key={x.id} value={x.id}>{x.name[0] === "M" ? "Ajoutée à la main" : `Moteur ${x.name[0]}`} · {when(x.createdTime)}</option>)}</select></label>{cur && <video key={cur} controls playsInline preload="metadata" src={file(cur)} />}</div>;
  return (
    <div className="stack">
      <section className="card"><div className="row"><h2 className="grow" dir="auto">{str(f.Titre)}</h2><span className={`pill ${st === "Échec" ? "bad" : "acc"}`}>{st}</span></div>
        {str(f.Erreur) && <p className="err">{str(f.Erreur)}</p>}{str(f.URL) && <a href={str(f.URL)} target="_blank" rel="noreferrer">Voir le reel source</a>}</section>
      <div className="two">
        <div className="stack">
          <section className="card"><h2>Script</h2>
            {hooks.length > 0 && <details open><summary>Les 3 hooks</summary><div className="stack">{hooks.map((h, i) => <div className="row" key={i}><span className="grow" dir="rtl">{h}</span><button className="btn" onClick={() => { const rest = script.split("\n").slice(1), tag = script.match(/^\s*\[[^\]]+\]/)?.[0] ?? "[energetic]", line = h.replace(/^\s*#?\d+[.):]?\s*/, ""); setScript([/^\[/.test(line) ? line : `${tag} ${line}`, ...rest].join("\n")); }}>Utiliser</button></div>)}</div></details>}
            <textarea className="big" dir="rtl" aria-label="Script" value={script} onChange={(e) => setScript(e.target.value)} />
            <div className="row"><button className="btn" disabled={!script} onClick={() => navigator.clipboard.writeText(clean(script)).then(() => say("Copié, prêt à coller dans ElevenLabs."), () => say("Copie refusée par le navigateur."))}>Copier pour ElevenLabs</button><span className="muted small">{script.replace(/\[[^\]]*\]/g, "").split(/\s+/).filter(Boolean).length} mots, environ {Math.round(script.replace(/\[[^\]]*\]/g, "").split(/\s+/).filter(Boolean).length / 2.5)} s</span></div></section>
          <section className="card"><h2>Voix</h2>{str(f.Voix) ? <audio controls preload="none" src={file(str(f.Voix).match(/[\w-]{20,}/)?.[0] ?? "")} style={{ width: "100%" }} /> : <p className="muted">Pas encore de voix.</p>}
            <label>{f.Voix ? "Remplacer la voix" : "Ajouter la voix ElevenLabs"} (mp3, wav, m4a)<input type="file" accept=".mp3,.wav,.m4a,audio/*" disabled={busy} onChange={(e) => sendVoice(e.target.files?.[0])} /></label>{pc !== null && <p role="status">Envoi : {pc} %</p>}</section>
        </div>
        <div className="stack">
          <section className="card"><h2>Montage</h2><label>Mes notes de montage<textarea dir="auto" value={v["Notes de montage"] || ""} onChange={set("Notes de montage")} /></label><label>Idée de montage<textarea dir="auto" value={idea} onChange={(e) => setIdea(e.target.value)} /></label>
            <label>Moteur<select value={v["Moteur montage"] || ""} onChange={set("Moteur montage")}><option value="">Par défaut ({ENGINES[d.engines.default]})</option>{Object.entries(ENGINES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            <details><summary>J&apos;ai déjà la vidéo finale</summary><label>MP4 1080×1920, monté à la main dans Create Shorts<input type="file" accept="video/mp4,.mp4" disabled={busy} onChange={(e) => sendVideo(e.target.files?.[0])} /></label></details></section>
          <section className="card"><h2>Publication</h2><label>Mot-clé à commenter<input dir="auto" value={v["Mot-clé CTA"] || ""} onChange={set("Mot-clé CTA")} /></label><label>Légende (sans hashtags)<textarea dir="auto" value={v["Légende"] || ""} onChange={set("Légende")} /></label><label>Hashtags de sujet (2 à 4)<input value={v["Hashtags"] || ""} onChange={set("Hashtags")} /></label></section>
        </div>
      </div>
      <div className="row"><button className="btn" disabled={busy} onClick={() => run(() => act("save", body))}>Enregistrer</button>
        {canSend && <button className="btn main" disabled={busy || !f.Voix || !script.trim()} onClick={() => run(() => act("send", body, "Envoyé au montage."))}>{st === "Script à corriger" ? "Envoyer au montage" : "Renvoyer au montage"}</button>}
        {["À analyser", "Transcrit", "Script à corriger", "Échec"].includes(st) && <button className="btn bad" disabled={busy} onClick={() => { if (confirm("Écarter ce reel ?")) run(() => act("reject", { id }, "Écarté.")); }}>Écarter</button>}</div>
      {canSend && !f.Voix && <p className="muted small">Ajoute la voix pour pouvoir l&apos;envoyer au montage.</p>}
      {(vids.length > 0 || r.qa) && <section className="card"><h2>Rendu</h2>
        {r.qa && <div className={`alert ${r.qa.ok ? "ok" : "error"}`}><div className="grow"><strong>Contrôle qualité {r.qa.ok ? "réussi" : "refusé"}</strong>{r.qa.problems.map((p) => <div key={p}>{p}</div>)}<div className="small">{r.qa.measures.duration} s · {r.qa.measures.fps} i/s · {r.qa.measures.lufs} LUFS · {r.qa.measures.mbps} Mbps · Meta : {r.qa.meta}{r.qa.minutes ? ` · monté en ${r.qa.minutes} min par le moteur ${r.qa.engine}` : ""}</div></div></div>}
        <div className={vids.length > 1 ? "two" : "stack"}>{player(left, setLeft, "Version")}{vids.length > 1 && player(right, setRight, "À comparer avec")}</div>
        {story && <details><summary>Storyboard</summary><img className="sheet" loading="lazy" src={file(story.id)} alt="Storyboard du reel" /></details>}
        {["En file", "Échec"].includes(st) && <div className="row"><button className="btn" disabled={busy} onClick={() => run(() => act("redo", { id, notes: v["Notes de montage"], engine: v["Moteur montage"] || undefined }, "Reparti au montage avec tes notes."))}>Refaire avec ces notes</button><span className="muted small">Avec les notes et le moteur choisis plus haut.</span></div>}</section>}
      {(r.sections["Transcription"] || r.images.length > 0) && <section className="card"><h2>Reel source</h2>{r.images.length > 0 && <div className="imgs">{[...r.images].sort((a, b) => a.name.localeCompare(b.name)).map((x) => <img key={x.id} loading="lazy" src={file(x.id)} alt={x.name} />)}</div>}
        {["Source", "Transcription"].map((k) => r.sections[k] && <details key={k}><summary>{k === "Source" ? "Légende d'origine" : k}</summary><pre dir="auto">{r.sections[k]}</pre></details>)}</section>}
    </div>
  );
}

export function Montage({ d, act, show, say }: P) {
  const list = d.fiches.filter((f) => ["Voix ajoutée", "En montage", "Contrôle qualité", "Échec"].includes(str(f.Statut))), ready = list.filter((f) => f.Statut === "Voix ajoutée");
  const [prompt, setPrompt] = useState("");
  return (
    <div className="stack">
      <section className="card"><h2>Reels au montage</h2><div className="list">{list.map((f) => <button className="item" key={f.page} onClick={() => show(str(f["ID Instagram"]))}><span className="grow"><span className="cut" style={{ display: "block" }} dir="auto">{str(f.Titre)}</span>
        {str(f["Réservé par"]) && <span className="muted small">Moteur {str(f["Réservé par"])[0]}, réservé jusqu&apos;à {when(str(f["Réservé jusqu'à"]))}</span>}{str(f.Erreur) && <span className="err small" style={{ display: "block" }}>{str(f.Erreur).slice(0, 160)}</span>}</span><span className={`pill ${f.Statut === "Échec" ? "bad" : f.Statut === "En montage" ? "acc" : ""}`}>{str(f.Statut)}</span></button>)}</div>{!list.length && <p className="muted">Rien au montage.</p>}</section>
      <section className="card"><h2>Moteurs</h2><div className="list">{Object.entries(ENGINES).map(([k, n]) => { const s = d.engineStatus[k]; return <div className="item" key={k}><div className="grow"><strong>{n}</strong>{d.engines.default === k && <span className="pill acc" style={{ marginLeft: 8 }}>Par défaut</span>}
        <div className="muted small">{s ? `Dernier réveil ${when(s.at)} : ${s.result}${s.reset ? `, limite Claude, reprise vers ${s.reset}` : ""}` : "Jamais réveillé"}</div></div><span className={`pill ${d.engines.enabled[k] ? "ok" : ""}`}>{d.engines.enabled[k] ? "Activé" : "Éteint"}</span></div>; })}</div>
        <p className="muted small">A et B se réveillent toutes les heures de 9:00 à 23:00 quand leur tâche programmée existe. S&apos;ils ne donnent plus signe de vie pendant deux heures en journée, ouvre leur session.</p></section>
      <section className="card"><h2>À la main dans Create Shorts</h2><p className="muted">Un seul texte avec tous les reels prêts. Colle-le dans Create Shorts et joins les voix.</p>
        <button className="btn" disabled={!ready.length} onClick={async () => { const r = await act("prompt", { ids: ready.map((f) => f["ID Instagram"]) }, ""); if (r) setPrompt(String(r.prompt)); }}>Générer le prompt Create Shorts{ready.length ? ` (${ready.length})` : ""}</button>
        {prompt && <><textarea className="big" dir="auto" readOnly aria-label="Prompt Create Shorts" value={prompt} /><button className="btn main" onClick={() => navigator.clipboard.writeText(prompt).then(() => say("Prompt copié."), () => say("Copie refusée par le navigateur."))}>Copier</button></>}</section>
    </div>
  );
}
