"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Help, Settings } from "./settings";
import { Montage, ReelView, upload } from "./reel";
import { nb, slotName, str, when, type Act, type Data, type Fiche } from "./types";

const TABS = ["Accueil", "Pipeline", "Scripts", "Montage", "File", "Stats"];
const STATUSES = ["À analyser", "Transcrit", "Script à corriger", "Voix ajoutée", "En montage", "Contrôle qualité", "En file", "Publié (trial)", "Partagé à tous", "Échec", "Écarté"];

export default function Dashboard() {
  const [d, setD] = useState<Data | null>(null), [tab, setTab] = useState("Accueil"), [open, setOpen] = useState<string | null>(null), [toast, setToast] = useState(""), [err, setErr] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const say = useCallback((t: string) => { setToast(t); clearTimeout(timer.current); timer.current = setTimeout(() => setToast(""), 5000); }, []);
  const load = useCallback(async () => {
    const r = await fetch("/api/state").catch(() => null);
    if (r?.status === 401) return location.reload();
    if (!r?.ok) return setErr("Pas de réponse du serveur. Nouvel essai dans une minute.");
    setErr(""); setD(await r.json());
  }, []);
  useEffect(() => {
    load();
    const t = setInterval(() => { if (!document.hidden) load(); }, 60000), back = () => { if (!document.hidden) load(); };
    document.addEventListener("visibilitychange", back);
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", back); };
  }, [load]);
  const act: Act = useCallback(async (type, body = {}, done = "Enregistré.") => {
    const r = await fetch("/api/action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, ...body }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    if (!r?.ok) { say(j.error || "Ça n'a pas marché. Vérifie ta connexion et réessaie."); return null; }
    if (done || j.note) say(j.note || done);
    await load();
    return j;
  }, [load, say]);
  const go = (t: string) => { setOpen(null); setTab(t); scrollTo(0, 0); };
  const show = (id: string) => { setOpen(id); scrollTo(0, 0); };
  const p = { d: d!, act, show, go, say };
  return (
    <div className="shell">
      <header className="top"><h1>{open ? "Reel" : tab}</h1>
        {open ? <button className="btn" onClick={() => setOpen(null)}>Retour</button> : <button className="btn" onClick={() => go(tab === "Réglages" ? "Accueil" : "Réglages")}>{tab === "Réglages" ? "Fermer" : "Réglages"}</button>}</header>
      {err && <p className="alert error" role="alert">{err}</p>}
      {!d ? !err && <p className="muted">Chargement…</p> : open ? <ReelView key={open} id={open} {...p} />
        : tab === "Accueil" ? <Home {...p} /> : tab === "Pipeline" ? <Pipeline {...p} /> : tab === "Scripts" ? <Scripts {...p} /> : tab === "Montage" ? <Montage {...p} />
          : tab === "File" ? <Queue {...p} /> : tab === "Stats" ? <Stats {...p} /> : <Settings {...p} />}
      <nav aria-label="Sections">{TABS.map((t) => <button key={t} aria-current={tab === t && !open ? "page" : undefined} onClick={() => go(t)}>{t}</button>)}</nav>
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

type P = { d: Data; act: Act; show: (id: string) => void; go: (t: string) => void; say: (t: string) => void };
const by = (d: Data, ...s: string[]) => d.fiches.filter((f) => s.includes(str(f.Statut)));

export function Line({ f, show, extra }: { f: Fiche; show: (id: string) => void; extra?: React.ReactNode }) {
  return <button className="item" onClick={() => show(str(f["ID Instagram"]))}><span className="grow"><span className="cut" style={{ display: "block" }} dir="auto">{str(f.Titre) || str(f["ID Instagram"])}</span>
    {str(f.Erreur) && <span className="err small cut" style={{ display: "block" }}>{str(f.Erreur)}</span>}</span>{extra}</button>;
}

function Home({ d, act, go }: P) {
  const pub = d.log.filter((e) => e.status === "published"), day = (s: string) => s.slice(0, 10), today = day(d.now), week = new Date(Date.parse(d.now) - 7 * 864e5).toISOString();
  const waiting = by(d, "Script à corriger"), next = d.plan.slice(0, 2), title = (id: string | null) => d.queue.find((q) => q.id === id)?.title;
  const cells: [string, number, string][] = [["Publiés aujourd'hui", pub.filter((e) => day(e.at) === today).length, "Stats"], ["Cette semaine", pub.filter((e) => e.at >= week).length, "Stats"], ["Total", pub.length, "Stats"],
    ["En file", d.queue.filter((q) => !q.removed).length, "File"], ["Prêts à monter", by(d, "Voix ajoutée").length, "Montage"], ["En montage", by(d, "En montage", "Contrôle qualité").length, "Montage"],
    ["Sans voix", waiting.filter((f) => !f.Voix).length, "Scripts"], ["Scripts à corriger", waiting.length, "Scripts"], ["À analyser", by(d, "À analyser", "Transcrit").length, "Pipeline"], ["Échecs", by(d, "Échec").length, "Montage"]];
  return (
    <div className="stack">
      {d.missing.length > 0 && <p className="alert warn">Variables manquantes dans Vercel : {d.missing.join(", ")}</p>}
      {d.errors.map((e) => <p key={e} className="alert error">{e}</p>)}
      <div className="two">
        <section className="card"><h2>Publication</h2>
          <label className="switch">Live : les créneaux publient en vrai<input type="checkbox" role="switch" checked={d.config.live} onChange={(e) => {
            if (!e.target.checked || confirm("Allumer Live ? Les reels de la file partiront tout seuls sur Instagram et Facebook.")) act("config", { config: { live: !d.config.live } }, d.config.live ? "Live est éteint." : "Live est allumé."); }} /></label>
          <label className="switch">Pause publication<input type="checkbox" role="switch" checked={d.config.paused} onChange={() => act("config", { config: { paused: !d.config.paused } }, d.config.paused ? "La publication reprend." : "Publication en pause.")} /></label>
        </section>
        <section className="card"><h2>Prochains créneaux</h2><div className="list">{next.map((s) => <div className="item" key={s.slot}><div className="grow"><div className="muted">{slotName(s.slot)}</div>
          <div className="cut" dir="auto">{s.id ? title(s.id) : "Aucun reel prêt"}</div></div>
          {s.id && <><button className="btn" onClick={() => { const later = d.plan.find((x) => x.slot > s.slot && !x.id) ?? d.plan.at(-1); if (later) act("queue", { id: s.id, edit: { at: later.slot } }, `Décalé à ${slotName(later.slot)}.`); }}>Décaler</button>
            <button className="btn bad" onClick={() => act("queue", { id: s.id, edit: { removed: true } }, "Retiré de la file.")}>Retirer</button></>}</div>)}</div></section>
      </div>
      <div className="stats">{cells.map(([n, v, t]) => <button key={n} onClick={() => go(t)}><b>{v}</b><span>{n}</span></button>)}</div>
      <section className="card"><h2>Alertes</h2>
        {!d.alerts.length && <p className="muted">Rien à signaler.</p>}
        {d.alerts.map((a) => <div key={a.file} className={`alert ${a.level}`}><div className="grow"><strong>{a.title}</strong><div dir="auto">{a.text}</div><span className="muted small">{when(a.at)}</span>{a.url && <> · <a href={a.url} target="_blank" rel="noreferrer">Ouvrir le reel</a></>}</div>
          <button className="x" aria-label={`Effacer : ${a.title}`} onClick={() => act("dismiss", { file: a.file }, "")}>×</button></div>)}
        {d.lastExport && <p className="muted small">Dernier export Meta : {d.lastExport.name.slice(5, 16)} ({d.lastExport.result === "ok" ? "lu" : d.lastExport.result}{d.lastExport.new ? `, ${d.lastExport.new} nouveaux` : ""})</p>}
      </section>
      <button className="btn" onClick={() => act("dryrun")}>Essai à blanc du prochain post</button>
    </div>
  );
}

function Pipeline({ d, show }: P) {
  return <div className="board">{STATUSES.map((s) => { const l = by(d, s); return <section key={s}><h2 className="row spread">{s}<span className="pill">{l.length}</span></h2>
    {l.slice(0, 40).map((f) => <button key={f.page} className="mini" onClick={() => show(str(f["ID Instagram"]))}><span dir="auto">{str(f.Titre) || str(f["ID Instagram"])}</span>
      <span className="row"><span className="pill">{str(f["Moteur montage"]) || d.engines.default}</span>{str(f.Source) && <span className="pill">{str(f.Source)}</span>}{str(f["Moteur script"]) && <span className="pill">Script {str(f["Moteur script"])}</span>}</span>
      {str(f["Réservé par"]) && <span className="muted small">Réservé par {str(f["Réservé par"]).slice(0, 1)} jusqu&apos;à {when(str(f["Réservé jusqu'à"]))}</span>}{str(f.Erreur) && <span className="err small">{str(f.Erreur).slice(0, 120)}</span>}</button>)}
    {!l.length && <p className="muted small">Vide</p>}</section>; })}</div>;
}

function Scripts({ d, act, show }: P) {
  const [add, setAdd] = useState(false), [t, setT] = useState(""), [s, setS] = useState(""), l = by(d, "Script à corriger"), tr = by(d, "Transcrit");
  return (
    <div className="stack">
      <section className="card"><h2>À corriger et à enregistrer</h2><div className="list">{l.map((f) => <Line key={f.page} f={f} show={show} extra={<span className={`pill ${f.Voix ? "ok" : ""}`}>{f.Voix ? "Voix prête" : "Sans voix"}</span>} />)}</div>
        {!l.length && <p className="muted">Aucun script en attente. Les prochains arrivent lundi ou jeudi matin.</p>}</section>
      {tr.length > 0 && <section className="card"><h2>Transcrits, script pas encore écrit</h2><div className="list">{tr.map((f) => <Line key={f.page} f={f} show={show} />)}</div><button className="btn" onClick={() => act("run", { workflow: "scripts" })}>Écrire ces scripts maintenant (Actions)</button></section>}
      {add ? <section className="card"><h2>Nouveau reel</h2><label>Titre<input dir="auto" value={t} onChange={(e) => setT(e.target.value)} /></label><label>Script<textarea className="big" dir="auto" value={s} onChange={(e) => setS(e.target.value)} /></label>
        <div className="row"><button className="btn main" disabled={!t.trim() || !s.trim()} onClick={async () => { const r = await act("create", { title: t, script: s }, "Reel créé."); if (r) show(String(r.id)); }}>Créer</button><button className="btn" onClick={() => setAdd(false)}>Annuler</button></div></section>
        : <button className="btn" onClick={() => setAdd(true)}>Ajouter mon propre script</button>}
    </div>
  );
}

function Queue({ d, act, show, say }: P) {
  const slots = d.plan.map((s) => s.slot);
  return (
    <div className="two">
      <section className="card"><h2>Plan des prochains jours</h2><div className="list">{d.plan.slice(0, 14).map((s) => { const q = d.queue.find((x) => x.id === s.id); return <div className="item" key={s.slot}><span className="muted num" style={{ width: 150 }}>{slotName(s.slot)}</span><span className="grow cut" dir="auto">{q?.title ?? <span className="muted">Libre</span>}</span>{q?.at === s.slot && <span className="pill acc">Fixé</span>}</div>; })}</div>
        {!d.config.live && <p className="muted small">Live est éteint : rien ne partira.</p>}{d.config.paused && <p className="muted small">La publication est en pause.</p>}</section>
      <div className="stack">{!d.queue.length && <p className="card muted">La file est vide. Une vidéo y entre quand elle passe le contrôle qualité.</p>}
        {d.queue.map((q) => <QueueItem key={q.id} q={q} slots={slots} act={act} show={show} say={say} trial={d.config.trial} />)}</div>
    </div>
  );
}

function QueueItem({ q, slots, act, show, say, trial }: { say: (t: string) => void; q: Data["queue"][0]; slots: string[]; act: Act; show: (id: string) => void; trial: string }) {
  const [cap, setCap] = useState(q.caption), [tags, setTags] = useState(q.hashtags.join(" ")), [poll, setPoll] = useState(!!q.poll), [o, setO] = useState([0, 1, 2, 3].map((i) => q.poll?.[i] ?? ""));
  const edit = (e: Record<string, unknown>, t?: string) => act("queue", { id: q.id, edit: e }, t);
  return (
    <section className="card">
      <div className="row"><h3 className="grow cut" dir="auto">{q.title}</h3>{q.removed && <span className="pill warn">Retiré</span>}<span className="pill">{Math.round(q.duration ?? 0)} s</span></div>
      <div className="row"><button className="btn" onClick={() => show(q.id)}>Voir la vidéo</button><button className={`btn ${q.removed ? "" : "bad"}`} onClick={() => edit({ removed: !q.removed }, q.removed ? "Remis dans la file." : "Retiré de la file.")}>{q.removed ? "Remettre" : "Retirer"}</button>
        <button className="btn" aria-pressed={q.priority > 0} onClick={() => edit({ priority: q.priority > 0 ? 0 : 1 }, q.priority > 0 ? "Priorité normale." : "Il passera en premier.")}>{q.priority > 0 ? "Priorité : oui" : "Passer en premier"}</button></div>
      <details><summary>Modifier légende, créneau, poll</summary><div className="stack">
        <label>Créneau<select value={q.at ?? ""} onChange={(e) => edit({ at: e.target.value || null })}><option value="">Prochain créneau libre</option>{q.at && !slots.includes(q.at) && <option value={q.at}>{slotName(q.at)}</option>}{slots.map((s) => <option key={s} value={s}>{slotName(s)}</option>)}</select></label>
        <label>Partage après le trial<select value={q.trial ?? ""} onChange={(e) => edit({ trial: e.target.value || null })}><option value="">Comme dans Réglages ({trial === "MANUAL" ? "manuel" : "automatique"})</option><option value="MANUAL">Je partage moi-même</option><option value="SS_PERFORMANCE">Instagram partage s&apos;il performe</option></select></label>
        <label>Légende (sans hashtags)<textarea dir="auto" value={cap} onChange={(e) => setCap(e.target.value)} /></label>
        <label>Hashtags de sujet (2 à 4)<input value={tags} onChange={(e) => setTags(e.target.value)} /></label>
        <label>Cover (JPG 1080×1920){q.cover_id && <img src={`/api/file/${q.cover_id}`} alt="Cover actuelle" loading="lazy" style={{ width: 110, borderRadius: 8 }} />}
          <input type="file" accept="image/jpeg" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const { id } = await upload(q.id, "cover", f, () => {}); await edit({ cover_id: id }, "Cover changée."); } catch (x) { say((x as Error).message); } }} /></label>
        <label className="switch">Poll sous la légende<input type="checkbox" role="switch" checked={poll} onChange={(e) => setPoll(e.target.checked)} /></label>
        {poll && o.map((v, i) => <label key={i}>Option {"ABCD"[i]}{i > 1 ? " (facultative)" : ""}<input dir="auto" maxLength={25} value={v} onChange={(e) => setO(o.map((x, k) => (k === i ? e.target.value : x)))} /></label>)}
        <button className="btn main" disabled={poll && (!o[0].trim() || !o[1].trim() || (!!o[3].trim() && !o[2].trim()))} onClick={() => edit({ caption: cap, hashtags: tags.split(/[\s,]+/).filter(Boolean), poll: poll ? o : null })}>Enregistrer</button></div></details>
    </section>
  );
}

function Stats({ d, act }: P) {
  const pub = d.log.filter((e) => e.status === "published").reverse(), ins = d.insights, m = ins?.median ?? {}, fiche = (id: string) => d.fiches.find((f) => f["ID Instagram"] === id);
  const vs = (v?: number | null, k?: string) => { const x = k ? m[k] : 0; if (!v || !x) return null; const r = v / x; return <span className={`pill ${r >= 1.2 ? "ok" : r < 0.8 ? "bad" : ""}`}>×{r.toFixed(1)}</span>; };
  return (
    <div className="stack">
      {ins && <section className="card"><h2>Médiane des reels de plus de 48 h</h2><p>{nb(m.views)} vues · {nb(m.shares)} partages · {nb(m.saved)} enregistrements · {m.retention ? Math.round(m.retention) + " %" : "–"} de rétention</p>
        {Object.keys(ins.best_hours).length > 0 && <p className="muted">Vues médianes par heure : {Object.entries(ins.best_hours).map(([h, v]) => `${h} → ${nb(v)}`).join(" · ")}</p>}<p className="muted small">Mis à jour {when(ins.at)}</p></section>}
      {!pub.length && <p className="card muted">Aucun reel publié pour le moment.</p>}
      {pub.map((e) => { const x = ins?.reels[e.id], f = fiche(e.id), trial = f?.Statut === "Publié (trial)"; return (
        <section className="card" key={e.id}><div className="row"><h3 className="grow cut" dir="auto">{e.title ?? e.id}</h3><span className={`pill ${trial ? "acc" : "ok"}`}>{trial ? "Trial" : "Partagé"}</span></div>
          <p className="muted small">{when(e.at)}</p>
          {x ? <div className="scroll"><table><thead><tr><th>Mesure</th><th>Valeur</th><th>Médiane</th></tr></thead><tbody>
            {([["Vues", x.views, "views"], ["Partages", x.shares, "shares"], ["Enregistrements", x.saved, "saved"], ["Rétention %", x.retention, "retention"]] as const).map(([n, v, k]) => <tr key={n}><td>{n}</td><td>{nb(v)}</td><td>{x.judged ? vs(v, k) : <span className="muted">après 48 h</span>}</td></tr>)}
            {x.reels_skip_rate !== undefined && <tr><td>Passés tout de suite %</td><td>{nb(x.reels_skip_rate)}</td><td /></tr>}{x.growth_24h_pct !== null && x.growth_24h_pct !== undefined && <tr><td>Croissance 24 h</td><td>{x.growth_24h_pct} %</td><td /></tr>}</tbody></table></div> : <p className="muted">Les chiffres arrivent dans l&apos;heure.</p>}
          {!!x?.poll && <details><summary>Résultats du poll</summary><pre className="small">{JSON.stringify(x.poll, null, 1)}</pre></details>}
          {x?.facebook && Object.keys(x.facebook).length > 0 && <details><summary>Page Facebook</summary>{Object.entries(x.facebook).map(([k, v]) => <p key={k} className="small">{k} : {nb(v)}</p>)}</details>}
          <div className="row">{e.permalink && <a className="btn" href={e.permalink} target="_blank" rel="noreferrer">Instagram</a>}{e.fb?.ok && <a className="btn" href={`https://www.facebook.com/reel/${e.fb.video_id}`} target="_blank" rel="noreferrer">Facebook</a>}
            {e.fb?.ok === false && <button className="btn" onClick={() => act("facebook", { id: e.id }, "Nouvel envoi sur Facebook lancé.")}>Réessayer Facebook</button>}
            {trial && <button className="btn main" onClick={() => act("shared", { id: e.id }, "Noté : partagé à tous.")}>J&apos;ai partagé à tout le monde</button>}</div>
          {Date.parse(d.now) - Date.parse(e.at) < 864e5 && <Help />}</section>); })}
    </div>
  );
}
