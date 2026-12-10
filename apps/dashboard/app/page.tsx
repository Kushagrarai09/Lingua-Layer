"use client";

import { useState } from "react";

const languages = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "zh-CN", name: "Chinese (Simplified)" }
];

export default function Home() {
  const [text, setText] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [result, setResult] = useState("");
  const [detected, setDetected] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function translate() {
    setLoading(true); setError(""); setResult("");
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1/translations`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, targetLanguage, sourceLanguage: "auto" })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message ?? data.error ?? "Translation failed");
      setResult(data.translatedText); setDetected(data.detectedSourceLanguage);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to translate");
    } finally { setLoading(false); }
  }

  return (
    <main style={{ maxWidth: 980, margin: "0 auto", padding: "56px 24px" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: 13, background: "#5146e5", color: "white", display: "grid", placeItems: "center", fontWeight: 800 }}>L</div>
        <div><div style={{ fontWeight: 800, fontSize: 22 }}>LinguaLayer</div><div style={{ color: "#667085", fontSize: 13 }}>Your language. Every conversation.</div></div>
      </header>
      <section style={{ marginTop: 64 }}>
        <div style={{ color: "#5146e5", fontWeight: 700, fontSize: 13, letterSpacing: 1 }}>PHASE 1 · TRANSLATION WORKSPACE</div>
        <h1 style={{ fontSize: 42, letterSpacing: -1.5, margin: "12px 0" }}>Understand everyone.<br />Write in your language.</h1>
        <p style={{ color: "#667085", lineHeight: 1.6, maxWidth: 600 }}>Test the core translation engine that will power LinguaLayer across supported desktop applications.</p>
      </section>
      <section style={{ marginTop: 32, background: "white", border: "1px solid #e5e7eb", borderRadius: 20, padding: 24, boxShadow: "0 12px 40px #1720330a" }}>
        <label style={{ display: "block", fontWeight: 700, marginBottom: 10 }}>Message to translate</label>
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Type in Hindi, English, Chinese or another supported language..." rows={5} style={{ boxSizing: "border-box", width: "100%", border: "1px solid #d9deea", borderRadius: 12, padding: 16, resize: "vertical", font: "inherit", lineHeight: 1.5 }} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginTop: 16 }}>
          <div><label htmlFor="target" style={{ fontSize: 13, color: "#667085", display: "block", marginBottom: 6 }}>Translate into</label>
            <select id="target" value={targetLanguage} onChange={e => setTargetLanguage(e.target.value)} style={{ padding: "10px 12px", borderRadius: 9, border: "1px solid #d9deea", background: "white" }}>
              {languages.map(language => <option key={language.code} value={language.code}>{language.name}</option>)}
            </select>
          </div>
          <button onClick={translate} disabled={!text.trim() || loading} style={{ border: 0, borderRadius: 10, padding: "13px 20px", background: "#5146e5", color: "white", fontWeight: 700, cursor: "pointer", opacity: !text.trim() || loading ? .6 : 1 }}>{loading ? "Translating..." : "Translate message →"}</button>
        </div>
        {error && <p role="alert" style={{ color: "#b42318", marginTop: 18 }}>{error}</p>}
        {result && <div style={{ marginTop: 24, padding: 18, borderRadius: 12, background: "#f0efff" }}>
          <div style={{ fontSize: 12, color: "#5146e5", fontWeight: 800, letterSpacing: .6 }}>TRANSLATION · DETECTED: {detected}</div>
          <p style={{ fontSize: 19, lineHeight: 1.6, marginBottom: 0 }}>{result}</p>
        </div>}
      </section>
      <p style={{ color: "#98a2b3", fontSize: 12, marginTop: 22 }}>Phase 1 prototype. Messages are sent to your configured translation provider. Do not submit sensitive or confidential text during development.</p>
    </main>
  );
}
