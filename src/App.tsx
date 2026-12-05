import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle, Camera, Check, CheckCircle2, Copy, CreditCard, FileText,
  HelpCircle, KeyRound, Loader2, RotateCcw, Sparkles, Upload,
} from "lucide-react";
import { DocScanResult, fetchWhoAmI, fileToBase64, getSavedKey, recordVisit, scanDocument, setSavedKey } from "./api";
import { DocCategory, getCopy, LangCode, LANGUAGES } from "./i18n";
let sharedAudioCtx: AudioContext | null = null;

function playClick(_freq = 620) {
  try {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }
    const ctx = sharedAudioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(620, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.035);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.04);
  } catch {}
}




const DEMO_RESULTS: Record<"trap" | "safe", DocScanResult> = {
  trap: {
    doc_type: "Service Contract (Demo)",
    risk_level: "WARNING",
    summary: "14-day trial automatically converts into a $149/month annual subscription unless canceled by registered mail 10 days prior.",
    total_amount: "$1,788.00 / yr",
    key_points: ["Initial trial fee: $1.00 for 14 days", "Auto-renewal locks in a 12-month commitment", "Early termination fee equals 50% of remaining balance"],
    hidden_traps: ["Hidden auto-renewal clause in section 9.4 ($149/mo)", "Cancellation only accepted via physical certified letter"],
    duration_ms: 420,
  },
  safe: {
    doc_type: "Retail Receipt (Demo)",
    risk_level: "SAFE",
    summary: "Standard grocery and household receipt. Line items, tax calculation, and final paid amount match accurately.",
    total_amount: "$42.80",
    key_points: ["3 items verified: sum $39.63 + 8% tax ($3.17) = $42.80", "Paid via contactless card (**** 4821)", "30-day standard return policy applies"],
    hidden_traps: [],
    duration_ms: 380,
  },
};

export default function App() {
  const [lang, setLang] = useState<LangCode>(() => {
    const saved = localStorage.getItem("atol_doc_lang") as LangCode | null;
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase() as LangCode;
    return LANGUAGES.some((l) => l.code === nav) ? nav : "en";
  });

  const t = getCopy(lang);
  const [apiKey, setApiKey] = useState<string>(() => getSavedKey() || localStorage.getItem("atol_shield_key") || "");
  const [keyInput, setKeyInput] = useState<string>(() => getSavedKey() || localStorage.getItem("atol_shield_key") || "");
  const [panel, setPanel] = useState<"none" | "key" | "how" | "plans">("none");
  const [legal, setLegal] = useState<"none" | "terms" | "privacy" | "refund">("none");
  const [category, setCategory] = useState<DocCategory>("auto");
  const [plan, setPlan] = useState<string>("FREE");
  const [keyError, setKeyError] = useState<string>("");

  const [fileName, setFileName] = useState<string>("");
  const [mimeType, setMimeType] = useState<string>("");
  const [fileB64, setFileB64] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<DocScanResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const cameraRef = useRef<HTMLInputElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const scanAbortRef = useRef<AbortController | null>(null);

  useEffect(() => { recordVisit(); }, []);
  useEffect(() => { localStorage.setItem("atol_doc_lang", lang); }, [lang]);

  useEffect(() => {
    let cancelled = false;
    if (!apiKey.trim()) { setPlan("FREE"); setKeyError(""); return; }
    fetchWhoAmI(apiKey)
      .then((info) => { if (!cancelled) { setPlan(info.plan); setKeyError(""); } })
      .catch((err) => { if (!cancelled) { setPlan("FREE"); setKeyError(err.message || "Invalid key"); } });
    return () => { cancelled = true; };
  }, [apiKey]);

  const handleSaveKey = () => {
    playClick(760);
    const trimmed = keyInput.trim();
    setApiKey(trimmed);
    setSavedKey(trimmed);
    if (trimmed) setPanel("none");
  };

  const handleResetKey = () => {
    playClick(460);
    setKeyInput(""); setApiKey(""); setSavedKey(""); setPlan("FREE"); setKeyError("");
    try { localStorage.removeItem("atol_shield_key"); } catch {}
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    playClick(700);
    setError(""); setResult(null);
    const resolvedMime = f.type || (f.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg");
    setFileName(f.name); setMimeType(resolvedMime);
    try {
      const b64 = await fileToBase64(f);
      setFileB64(b64);
      setPreviewUrl(resolvedMime.startsWith("image/") ? b64 : "");
    } catch (err: any) { setError(err?.message || "File read error"); }
  };

  const handleScan = async () => {
    if (!fileB64 || loading) return;
    scanAbortRef.current?.abort();
    const ctrl = new AbortController();
    scanAbortRef.current = ctrl;
    playClick(720);
    setLoading(true); setError("");
    try {
      const res = await scanDocument(fileB64, mimeType, `${lang} (focus: ${category})`, apiKey, ctrl.signal);
      if (ctrl.signal.aborted) return;
      setResult(res);
      playClick(880);
    } catch (err: any) {
      if (ctrl.signal.aborted || err?.name === "AbortError") return;
      setError(err?.message || "Scan failed");
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  };

  const handleClear = () => {
    scanAbortRef.current?.abort();
    scanAbortRef.current = null;
    playClick(500);
    setLoading(false);
    setFileName(""); setMimeType(""); setFileB64(""); setPreviewUrl(""); setResult(null); setError("");
  };


  const handleDemo = (kind: "trap" | "safe") => {
    playClick(kind === "trap" ? 560 : 780);
    setError(""); setResult(DEMO_RESULTS[kind]);
  };

  const handleCopyReport = () => {
    if (!result) return;
    playClick(820);
    const lines = [
      `ATOL DOC SCANNER — ${result.doc_type} [${result.risk_level}]`,
      `${t.totalAmount}: ${result.total_amount}`,
      `${t.summaryTitle}: ${result.summary}`,
      ...(result.hidden_traps.length ? [`${t.trapsTitle}: ${result.hidden_traps.join("; ")}`] : []),
    ];
    navigator.clipboard?.writeText(lines.join("\n")).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }).catch(() => {});
  };

  const riskBadge = (level: DocScanResult["risk_level"]) => {
    if (level === "WARNING") return { text: t.riskWarning, bg: "rgba(239,68,68,0.16)", border: "#ef4444", color: "#fca5a5" };
    if (level === "ATTENTION") return { text: t.riskAttention, bg: "rgba(245,158,11,0.16)", border: "#f59e0b", color: "#fcd34d" };
    return { text: t.riskSafe, bg: "rgba(16,185,129,0.16)", border: "#10b981", color: "#6ee7b7" };
  };

  const isAndroidApp = (() => {
    if (typeof window === "undefined") return false;
    try {
      if (new URLSearchParams(window.location.search).get("twa") === "1") {
        sessionStorage.setItem("atol_twa", "1");
        return true;
      }
      if (sessionStorage.getItem("atol_twa") === "1") return true;
    } catch {}
    return window.matchMedia?.("(display-mode: standalone)").matches && /Android/i.test(navigator.userAgent);
  })();
  const isAdmin = plan === "ADMIN";
  const catsOrder: DocCategory[] = ["contract", "receipt", "medical", "translate", "auto"];
  
  
    

  return (
    <div style={{ minHeight: "100vh", background: "#060b19", color: "#e2e8f0", padding: "14px 12px 32px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <style>{`@keyframes pulseDot { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }`}</style>
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/icon-512.png" alt="ATOL" style={{ width: 42, height: 42, borderRadius: 11, border: "1px solid rgba(45,212,191,0.35)" }} />
            <div>
              <div style={{ fontWeight: 900, fontSize: 17, letterSpacing: "0.03em", color: "#34d399" }}>ATOL DOC SCANNER</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, color: "#34d399", marginTop: 2 }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#10b981", animation: "pulseDot 1.6s infinite" }} />
                <span>{t.activeLabel} · PLAN: {plan}</span>
              </div>
            </div>
          </div>
          <button
            onClick={() => { playClick(680); setPanel((p) => (p === "key" ? "none" : "key")); }}
            style={{
              display: "flex", alignItems: "center", gap: 5, padding: "7px 12px", borderRadius: 999,
              border: isAdmin ? "1px solid #f59e0b" : plan === "FREE" ? "1px solid #334155" : "1px solid #10b981",
              background: isAdmin ? "rgba(245,158,11,0.14)" : plan === "FREE" ? "#0f172a" : "rgba(16,185,129,0.18)",
              color: isAdmin ? "#fbbf24" : plan === "FREE" ? "#cbd5e1" : "#6ee7b7", fontWeight: 800, fontSize: 11, cursor: "pointer",
            }}
          >
            <KeyRound size={13} />
            <span>{plan === "FREE" ? "KEY" : plan}</span>
          </button>
        </div>

        <div style={{ textAlign: "center", padding: "6px 10px", borderRadius: 10, marginBottom: 10, background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.35)", color: "#fbbf24", fontSize: 11, fontWeight: 800, letterSpacing: "0.05em" }}>
          {t.mission}
        </div>

        {panel === "key" && (
          <div style={{ background: "#0b1326", border: "1px solid #1e293b", borderRadius: 12, padding: 10, marginBottom: 10 }}>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                type="password" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} placeholder={t.keyPlaceholder}
                style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid #334155", background: "#060b19", color: "#f8fafc", fontSize: 12 }}
              />
              <button onClick={handleSaveKey} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #10b981", background: "rgba(16,185,129,0.2)", color: "#6ee7b7", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>{t.saveKey}</button>
              {apiKey && <button onClick={handleResetKey} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #ef4444", background: "rgba(239,68,68,0.15)", color: "#fca5a5", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>{t.resetKey}</button>}
            </div>
            {keyError && <div style={{ color: "#fca5a5", fontSize: 11, marginTop: 6 }}>{keyError}</div>}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 5, marginBottom: 10 }}>
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              onClick={() => { playClick(620); setLang(item.code); }}
              style={{
                padding: "6px 0", fontSize: 11, fontWeight: 800, borderRadius: 8,
                border: lang === item.code ? "1px solid #2dd4bf" : "1px solid #1e293b",
                background: lang === item.code ? "rgba(45,212,191,0.18)" : "#0b1326",
                color: lang === item.code ? "#5eead4" : "#94a3b8", cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: isAndroidApp ? "1fr" : "1fr 1fr", gap: 8, marginBottom: 10 }}>
          <button
            onClick={() => { playClick(660); setPanel((p) => (p === "how" ? "none" : "how")); }}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "9px", borderRadius: 10, border: "1px solid #1e293b", background: "#0b1326", color: "#f8fafc", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
          >
            <HelpCircle size={14} style={{ color: "#2dd4bf" }} />
            <span>{t.howTitle}</span>
          </button>
          {!isAndroidApp && (
            <button
              onClick={() => { playClick(700); setPanel((p) => (p === "plans" ? "none" : "plans")); }}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "9px", borderRadius: 10, border: "1px solid rgba(245,158,11,0.45)", background: "rgba(245,158,11,0.12)", color: "#fbbf24", fontSize: 12, fontWeight: 800, cursor: "pointer" }}
            >
              <CreditCard size={14} />
              <span>✦ {t.plansBtn}</span>
            </button>
          )}
        </div>
        

        <div style={{ textAlign: "center", fontSize: 12, color: "#cbd5e1", lineHeight: 1.4, marginBottom: 11, padding: "0 6px" }}>
          {t.leadHint}
        </div>

        {panel === "how" && (
          <div style={{ background: "#0b1326", border: "1px solid #1e293b", borderRadius: 12, padding: 12, marginBottom: 10, fontSize: 12, lineHeight: 1.55, color: "#cbd5e1" }}>
            {t.howSteps.map((s, i) => <div key={i} style={{ marginBottom: i < 3 ? 5 : 0 }}>{s}</div>)}
          </div>
        )}

        {!isAndroidApp && panel === "plans" && (
      
          <div style={{ background: "#0b1326", border: "1px solid rgba(245,158,11,0.35)", borderRadius: 14, padding: 12, marginBottom: 12, fontSize: 12 }}>
            <div style={{ fontWeight: 800, color: "#fbbf24", marginBottom: 8 }}>{t.plansTitle}</div>
            <div style={{ background: "#060b19", border: "1px solid #1e293b", borderRadius: 9, padding: 9, marginBottom: 8, color: "#cbd5e1" }}>{t.planFreeRow}</div>
            <div style={{ background: "#060b19", border: "1px solid #1e293b", borderRadius: 9, padding: 9, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div>
                <div style={{ fontWeight: 800, color: "#f8fafc" }}>{t.planPersTitle}</div>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>{t.planPersDesc}</div>
              </div>
              <a href={"https://" + "app.agentaos.ai/pay/5_dwK13BH-NaDyFGs79Qvw"
              } target="_blank" rel="noopener noreferrer" onClick={() => playClick(760)} style={{ padding: "7px 11px", borderRadius: 8, background: "#10b981", color: "#042f2e", fontWeight: 800, fontSize: 11, textDecoration: "none", whiteSpace: "nowrap" }}>{t.planPayBtn} $2.99</a>
            </div>
            <div style={{ background: "#060b19", border: "1px solid #1e293b", borderRadius: 9, padding: 9, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div>
                <div style={{ fontWeight: 800, color: "#f8fafc" }}>{t.planFamTitle}</div>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>{t.planFamDesc}</div>
              </div>
              <a href={"https://" + "app.agentaos.ai/pay/3SkLkExxngTunCLuDoa6PQ"
              } target="_blank" rel="noopener noreferrer" onClick={() => playClick(760)} style={{ padding: "7px 11px", borderRadius: 8, background: "#f59e0b", color: "#1c1917", fontWeight: 800, fontSize: 11, textDecoration: "none", whiteSpace: "nowrap" }}>{t.planPayBtn} $5.99</a>
            </div>
            <div style={{ fontSize: 11, color: "#5eead4" }}>{t.planKeyNote}</div>
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
          {catsOrder.map((c) => (
            <button
              key={c}
              onClick={() => { playClick(640); setCategory(c); }}
              style={{
                flex: "1 1 30%", padding: "7px 8px", fontSize: 11, fontWeight: 700, borderRadius: 9,
                border: category === c ? "1px solid #2dd4bf" : "1px solid #1e293b",
                background: category === c ? "rgba(45,212,191,0.16)" : "#0b1326",
                color: category === c ? "#5eead4" : "#94a3b8", cursor: "pointer",
              }}
            >
              {t.cats[c]}
            </button>
          ))}
        </div>

        <div style={{ background: "#0b1326", border: "1px solid #1e293b", borderRadius: 16, padding: 14, marginBottom: 12 }}>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={handleFilePick} style={{ display: "none" }} />
          <input ref={fileRef} type="file" accept="image/*,application/pdf" onChange={handleFilePick} style={{ display: "none" }} />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button onClick={() => { playClick(700); cameraRef.current?.click(); }} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "12px 8px", borderRadius: 11, border: "1px solid #2dd4bf", background: "rgba(45,212,191,0.14)", color: "#5eead4", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
              <Camera size={17} /> <span>{t.pickCamera}</span>
            </button>
            <button onClick={() => { playClick(700); fileRef.current?.click(); }} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "12px 8px", borderRadius: 11, border: "1px solid #334155", background: "#0f172a", color: "#e2e8f0", fontWeight: 800, fontSize: 13, cursor: "pointer" }}>
                <Upload size={17} /> <span>{t.pickFile}</span>
            </button>
          </div>

          {fileName && (
            <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: "#060b19", border: "1px solid #1e293b" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#cbd5e1", overflow: "hidden" }}>
                  <FileText size={15} style={{ color: "#2dd4bf", flexShrink: 0 }} />
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{fileName}</span>
                </div>
                <button onClick={handleClear} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 11 }}>
                  <RotateCcw size={13} /> <span>{t.clearBtn}</span>
                </button>
              </div>
              {previewUrl && <img src={previewUrl} alt="Preview" style={{ width: "100%", maxHeight: 170, objectFit: "contain", borderRadius: 8, marginTop: 8 }} />}
            </div>
          )}

          {fileB64 && (
            <button onClick={handleScan} disabled={loading} style={{ width: "100%", marginTop: 10, padding: "13px", borderRadius: 11, border: "none", background: loading ? "#1e293b" : "linear-gradient(135deg, #10b981 0%, #0d9488 100%)", color: loading ? "#94a3b8" : "#042f2e", fontWeight: 900, fontSize: 14, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              {loading ? <Loader2 size={17} /> : <Sparkles size={17} />}
              <span>{loading ? t.scanning : t.scanBtn}</span>
            </button>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
            <button onClick={() => handleDemo("trap")} style={{ padding: "8px", borderRadius: 9, border: "1px solid rgba(239,68,68,0.4)", background: "rgba(239,68,68,0.1)", color: "#fca5a5", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{t.testTrap}</button>
            <button onClick={() => handleDemo("safe")} style={{ padding: "8px", borderRadius: 9, border: "1px solid rgba(16,185,129,0.4)", background: "rgba(16,185,129,0.1)", color: "#6ee7b7", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>{t.testSafe}</button>
          </div>

          <div style={{ marginTop: 9, fontSize: 11, color: "#64748b", textAlign: "center" }}>{t.zeroRetention}</div>
        </div>

        {error && <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid #ef4444", color: "#fca5a5", borderRadius: 12, padding: 11, marginBottom: 12, fontSize: 12 }}>{error}</div>}

        {result && (
          <div style={{ background: "#0b1326", border: "1px solid #1e293b", borderRadius: 16, padding: 14, marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999, background: riskBadge(result.risk_level).bg, border: `1px solid ${riskBadge(result.risk_level).border}`, color: riskBadge(result.risk_level).color }}>
                {riskBadge(result.risk_level).text}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {result.duration_ms && <span style={{ fontSize: 11, color: "#64748b" }}>{(result.duration_ms / 1000).toFixed(2)}s</span>}
                <button onClick={handleCopyReport} style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 9px", borderRadius: 7, border: "1px solid #334155", background: "#0f172a", color: "#cbd5e1", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                  {copied ? <Check size={12} style={{ color: "#10b981" }} /> : <Copy size={12} />}
                  <span>{copied ? t.copiedBtn : t.copyBtn}</span>
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
              <div style={{ background: "#060b19", padding: 9, borderRadius: 9, border: "1px solid #1e293b" }}>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>{t.docType}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#f8fafc", marginTop: 2 }}>{result.doc_type}</div>
              </div>
              <div style={{ background: "#060b19", padding: 9, borderRadius: 9, border: "1px solid #1e293b" }}>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>{t.totalAmount}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#5eead4", marginTop: 2 }}>{result.total_amount}</div>
              </div>
            </div>

            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", marginBottom: 3 }}>{t.summaryTitle}</div>
              <div style={{ fontSize: 13, lineHeight: 1.5, color: "#e2e8f0" }}>{result.summary}</div>
            </div>

            {result.key_points.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", marginBottom: 4 }}>{t.keyPointsTitle}</div>
                <ul style={{ margin: 0, paddingLeft: 18, color: "#cbd5e1", fontSize: 12, lineHeight: 1.5 }}>
                  {result.key_points.map((pt, idx) => <li key={idx} style={{ marginBottom: 3 }}>{pt}</li>)}
                </ul>
              </div>
            )}

            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", marginBottom: 5 }}>{t.trapsTitle}</div>
              {result.hidden_traps.length === 0 ? (
                <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 12, color: "#6ee7b7", background: "rgba(16,185,129,0.1)", padding: 9, borderRadius: 9 }}>
                  <CheckCircle2 size={15} /> <span>{t.noTraps}</span>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {result.hidden_traps.map((trap, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 12, color: "#fca5a5", background: "rgba(239,68,68,0.12)", padding: 9, borderRadius: 9 }}>
                      <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: 2 }} /> <span>{trap}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <footer style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid #1e293b", textAlign: "center", fontSize: 11.5, color: "#94a3b8" }}>
          {!isAndroidApp && (
            <a href={"https://" + "agentaos.ai"} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 14px", border: "1px solid #1e293b", borderRadius: 10, background: "#0f172a", color: "#cbd5e1", fontSize: 12, textDecoration: "none", marginBottom: 12 }}>
              <span>Secure checkout by <b style={{ color: "#f8fafc" }}>AgentaOS</b></span>
              <span style={{ display: "inline-flex", alignItems: "center" }}>
                <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#eb001b", display: "inline-block" }} />
                <span style={{ width: 11, height: 11, borderRadius: "50%", background: "#f79e1b", display: "inline-block", marginLeft: -4 }} />
              </span>
              <span style={{ color: "#38bdf8", fontWeight: 900, fontStyle: "italic", fontSize: 11 }}>VISA</span>
            </a>
          )}
          

          <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
            <button onClick={() => { playClick(620); setLegal(legal === "terms" ? "none" : "terms"); }} style={{ background: "none", border: "none", color: "#cbd5e1", textDecoration: "underline", cursor: "pointer", fontSize: 11.5 }}>Terms of Service</button>
            <span>·</span>
            <button onClick={() => { playClick(620); setLegal(legal === "privacy" ? "none" : "privacy"); }} style={{ background: "none", border: "none", color: "#cbd5e1", textDecoration: "underline", cursor: "pointer", fontSize: 11.5 }}>Privacy Policy</button>
            <span>·</span>
            <button onClick={() => { playClick(620); setLegal(legal === "refund" ? "none" : "refund"); }} style={{ background: "none", border: "none", color: "#cbd5e1", textDecoration: "underline", cursor: "pointer", fontSize: 11.5 }}>Refund Policy</button>
          </div>

          {legal !== "none" && (
            <div style={{ textAlign: "left", background: "#0b1326", border: "1px solid #1e293b", borderRadius: 10, padding: 11, marginBottom: 10, color: "#cbd5e1", lineHeight: 1.5 }}>
            {legal === "terms" && (isAndroidApp
              ? "ATOL DOC SCANNER Terms: Free tier includes 3 document scans/day. Extended usage is unlocked via an existing personal Access Key. Automated scraping or key sharing outside tier limits is prohibited."
              : "ATOL DOC SCANNER Terms: Free tier includes 3 document scans/day. Personal ($2.99/mo, 500 scans, up to 2 devices) and Family ($5.99/mo, 2,000 scans, up to 5 devices) are personal-use subscriptions activated via Access Key. Automated scraping or key sharing outside tier limits is prohibited.")}
            {legal === "privacy" && "Privacy Policy (Zero-Retention): Uploaded photos and PDFs are transmitted over encrypted HTTPS to our backend and processed via Google Gemini API solely for real-time analysis in volatile RAM without saving files to disk, databases, or AI training sets. Personal ID numbers are masked automatically."}
            {legal === "refund" && "ATOL DOC SCANNER Refund Policy: Digital access keys are delivered immediately upon activation. Full refunds are issued within 48 hours if the service is technically unavailable via support@atolshield.online."}
              
            </div>
          )}

          <div>© 2026 Oleh Pohudin (ATOL by ATLAS+OLEG)</div>
        </footer>
      </div>
    </div>
  );
                }
      

                  
