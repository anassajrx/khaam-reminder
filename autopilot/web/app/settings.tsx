"use client";
import { useState } from "react";
import { ENGINES, when, type Act, type Data } from "./types";

const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

export function Settings({ d, act, say }: { d: Data; act: Act; say: (t: string) => void }) {
  const [c, setC] = useState({ slots: d.config.slots.join(", "), tags: d.config.fixed_hashtags.join(" "), collection: d.config.collection_name, gap: d.config.min_gap_minutes, share: d.config.share_reminder_hours, trial: d.config.trial, hours: d.config.insights_every_hours });
  const [keys, setKeys] = useState<{ pub: string; priv: string } | null>(null), e = d.engines;
  const cfg = (config: Record<string, unknown>) => act("config", { config }), eng = (engines: Record<string, unknown>) => act("engines", { engines });
  const move = (l: string[], i: number) => l.map((x, k) => (k === i - 1 ? l[i] : k === i ? l[i - 1] : x));
  async function subscribe() {
    if (!("PushManager" in window)) return say("Sur iPhone : Partager, puis « Sur l'écran d'accueil », et ouvre l'app depuis là.");
    if ((await Notification.requestPermission()) !== "granted") return say("Notifications refusées. Autorise-les dans les réglages du téléphone.");
    try {
      const reg = await navigator.serviceWorker.ready, s = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(d.vapid!) }));
      const r = await fetch("/api/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
      say(r.ok ? "Notifications activées sur cet appareil." : "L'inscription n'a pas été enregistrée.");
    } catch { say("Inscription refusée. Vérifie VAPID_PUBLIC_KEY dans Vercel."); }
  }
  async function makeKeys() {
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
    setKeys({ pub: b64(await crypto.subtle.exportKey("raw", k.publicKey)), priv: (await crypto.subtle.exportKey("jwk", k.privateKey)).d! });
  }
  const order = (title: string, l: string[], key: string, name = (x: string) => x) => <div><h3>{title}</h3><div className="list">{l.map((x, i) => <div className="item" key={x}><span className="grow">{i + 1}. {name(x)}</span>{i > 0 && <button className="btn" onClick={() => eng({ [key]: move(l, i) })}>Monter</button>}</div>)}</div></div>;
  return (
    <div className="two">
      <section className="card"><h2>Publication</h2>
        <label>Hashtags fixes, sur chaque reel<input value={c.tags} placeholder="#AI #darija" onChange={(x) => setC({ ...c, tags: x.target.value })} /></label>
        <p className="muted small">Légende finale : le hook, 1 à 2 lignes, l&apos;appel au mot-clé, puis tes hashtags fixes et 2 à 4 hashtags du sujet.</p>
        <label>Créneaux, heure de Casablanca<input value={c.slots} onChange={(x) => setC({ ...c, slots: x.target.value })} /></label>
        <label>Écart minimum entre deux posts (minutes, 60 au moins)<input type="number" min={60} value={c.gap} onChange={(x) => setC({ ...c, gap: +x.target.value })} /></label>
        <label>Après le trial<select value={c.trial} onChange={(x) => setC({ ...c, trial: x.target.value })}><option value="MANUAL">Je partage moi-même dans l&apos;app</option><option value="SS_PERFORMANCE">Instagram partage s&apos;il performe</option></select></label>
        <label>Rappel de partage après (heures)<input type="number" min={24} value={c.share} onChange={(x) => setC({ ...c, share: +x.target.value })} /></label>
        <label>Collection Instagram à collecter<input value={c.collection} onChange={(x) => setC({ ...c, collection: x.target.value })} /></label>
        <label>Statistiques toutes les (heures)<input type="number" min={1} max={24} value={c.hours} onChange={(x) => setC({ ...c, hours: +x.target.value })} /></label>
        <button className="btn main" onClick={() => cfg({ slots: c.slots.split(/[\s,]+/).filter(Boolean), fixed_hashtags: c.tags.split(/[\s,]+/).filter(Boolean).map((t) => "#" + t.replace(/^#+/, "")), min_gap_minutes: c.gap || 60, trial: c.trial, share_reminder_hours: c.share || 48, collection_name: c.collection.trim() || "Autopilot", insights_every_hours: c.hours || 1 })}>Enregistrer</button>
        <label className="switch">Publier aussi sur la Page Facebook<input type="checkbox" role="switch" checked={d.config.facebook} onChange={() => cfg({ facebook: !d.config.facebook })} /></label></section>
      <section className="card"><h2>Moteurs de montage</h2>
        <label>Moteur par défaut<select value={e.default} onChange={(x) => eng({ default: x.target.value })}>{Object.entries(ENGINES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
        {Object.entries(ENGINES).map(([k, n]) => <label className="switch" key={k}>{n}<input type="checkbox" role="switch" checked={e.enabled[k]} onChange={() => eng({ enabled: { [k]: !e.enabled[k] } })} /></label>)}
        <label>Durée de réservation<select value={e.reserve_hours} onChange={(x) => eng({ reserve_hours: +x.target.value })}>{[1, 2, 3, 4, 6].map((h) => <option key={h} value={h}>{h} h</option>)}</select></label>
        {order("Ordre de relais", e.order, "order", (x) => ENGINES[x])}{order("Où chercher les reels prêts", e.source_order, "source_order")}
        <label className="switch">Scripts de secours par Actions, à 7:00<input type="checkbox" role="switch" checked={d.config.scripts_fallback} onChange={() => cfg({ scripts_fallback: !d.config.scripts_fallback })} /></label></section>
      <section className="card"><h2>Configuration</h2><button className="btn main" onClick={() => act("run", { workflow: "selftest" })}>Tester la configuration</button>
        {d.selftest && <><p className="muted small">Dernier test {when(d.selftest.at)}</p><div className="list">{d.selftest.tests.map((t) => <div className="item" key={t.name}><div className="grow"><strong>{t.name}</strong><div className={t.ok ? "muted small" : "err"}>{t.text}</div></div><span className={`pill ${t.ok ? "ok" : "bad"}`}>{t.ok ? "OK" : "À régler"}</span></div>)}</div></>}
        <details><summary>Lancer une étape maintenant</summary><div className="row">{([["collect", "Collecte"], ["transcribe", "Transcription"], ["scripts", "Scripts"], ["edit", "Montage C"], ["qa", "Contrôle qualité"], ["insights", "Stats"], ["lessons", "Leçons"], ["cron-sync", "cron-job.org"]] as const).map(([w, n]) => <button key={w} className="btn" onClick={() => act("run", { workflow: w })}>{n}</button>)}</div>
          <div className="list">{Object.entries(d.runs).map(([k, r]) => r && <a key={k} className="item" href={r.html_url} target="_blank" rel="noreferrer"><span className="grow">{k}</span><span className="muted small">{when(r.created_at)}</span><span className={`pill ${r.conclusion === "success" ? "ok" : r.conclusion === "failure" ? "bad" : ""}`}>{r.conclusion ?? "en cours"}</span></a>)}</div></details></section>
      <section className="card"><h2>Notifications</h2>{d.vapid ? <button className="btn" onClick={subscribe}>Activer sur cet appareil</button> : <p className="muted">Crée les clés ci-dessous, puis ajoute-les à GitHub et Vercel.</p>}
        <label className="switch">Envoyer aussi par ntfy<input type="checkbox" role="switch" checked={d.config.ntfy} onChange={() => cfg({ ntfy: !d.config.ntfy })} /></label>
        <details open={!d.vapid}><summary>Créer les clés de notification</summary><div className="stack"><p className="muted small">Elles sont créées dans ton navigateur et ne sont enregistrées nulle part. Refaire des clés oblige à réactiver les notifications.</p><button className="btn" onClick={makeKeys}>Créer deux clés</button>
          {keys && <><label>VAPID_PUBLIC_KEY (Vercel)<input readOnly value={keys.pub} onFocus={(x) => x.target.select()} /></label><label>VAPID_PRIVATE_KEY (secret GitHub)<input readOnly value={keys.priv} onFocus={(x) => x.target.select()} /></label></>}</div></details></section>
      <section className="card"><h2>Leçons</h2>{d.lessons ? <details><summary>Leçons des dernières semaines</summary><pre dir="auto">{d.lessons}</pre></details> : <p className="muted">Les premières leçons arrivent après quelques reels publiés.</p>}
        {d.proposal && <><h3>À ajouter à LESSONS.md, si tu es d&apos;accord</h3><pre dir="auto">{d.proposal}</pre><button className="btn" onClick={() => navigator.clipboard.writeText(d.proposal!).then(() => say("Copié. Colle-le dans Create Shorts."), () => say("Copie refusée."))}>Copier pour Create Shorts</button></>}</section>
      <section className="card"><h2>Aide</h2><Help open /><button className="btn" onClick={async () => { await fetch("/api/logout", { method: "POST" }); location.reload(); }}>Se déconnecter</button></section>
    </div>
  );
}

export function Help({ open }: { open?: boolean }) {
  return <details open={open}><summary>À faire dans l&apos;app Instagram</summary><ul style={{ margin: 0, paddingLeft: 20 }}><li>Cacher le nombre de likes.</li><li>Partager un trial à tout le monde.</li><li>Ajouter une musique de la bibliothèque Instagram.</li><li>Changer la cover après publication : ce n&apos;est pas possible par ici.</li><li>Inviter un collaborateur.</li></ul>
    <p className="muted small">Meta ne permet pas de le faire depuis ce dashboard.</p></details>;
}
