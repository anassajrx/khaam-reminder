"use client";
import { useState } from "react";

export default function Login({ ready }: { ready: boolean }) {
  const [pw, setPw] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) }).catch(() => null);
    if (r?.ok) location.reload(); else { setErr(r ? "Mot de passe incorrect" : "Pas de connexion"); setBusy(false); }
  }
  return (
    <main className="login"><form className="card" onSubmit={go}>
      <h1>Reel Autopilot</h1>
      {!ready && <p className="err">Ajoute APP_PASSWORD et APP_SECRET dans Vercel, puis redéploie.</p>}
      <label>Mot de passe<input type="password" autoFocus autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
      <button className="btn main" disabled={busy || !pw}>{busy ? "Connexion…" : "Entrer"}</button>
      {err && <p className="err" role="alert">{err}</p>}
    </form></main>
  );
}
