import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  FileText,
  KeyRound,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { DocScanResult, fetchWhoAmI, fileToBase64, scanDocument } from "./api";
import { getCopy, LangCode, LANGUAGES } from "./i18n";

export default function App() {
  const [lang, setLang] = useState<LangCode>(() => {
    const saved = localStorage.getItem("atol_doc_lang") as LangCode | null;
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase() as LangCode;
    return LANGUAGES.some((l) => l.code === nav) ? nav : "en";
  });

  const t = getCopy(lang);
  const [apiKey, setApiKey] = useState<string>(() => localStorage.getItem("atol_shield_key") || "");
  const [keyInput, setKeyInput] = useState<string>(() => localStorage.getItem("atol_shield_key") || "");
  const [plan, setPlan] = useState<string>("FREE");
  const [keyError, setKeyError] = useState<string>("");

  const [fileName, setFileName] = useState<string>("");
  const [mimeType, setMimeType] = useState<string>("");
  const [fileB64, setFileB64] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<DocScanResult | null>(null);

  const cameraRef = useRef<HTMLInputElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    localStorage.setItem("atol_doc_lang", lang);
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    if (!apiKey.trim()) {
      setPlan("FREE");
      setKeyError("");
      return;
    }
    fetchWhoAmI(apiKey)
      .then((info) => {
        if (!cancelled) {
          setPlan(info.plan);
          setKeyError("");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPlan("FREE");
          setKeyError(err.message || "Invalid key");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [apiKey]);

  const handleSaveKey = () => {
    const trimmed = keyInput.trim();
    setApiKey(trimmed);
    if (trimmed) {
      localStorage.setItem("atol_shield_key", trimmed);
    } else {
      localStorage.removeItem("atol_shield_key");
    }
  };

  const handleResetKey = () => {
    setKeyInput("");
    setApiKey("");
    setPlan("FREE");
    setKeyError("");
    localStorage.removeItem("atol_shield_key");
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    setResult(null);
    setFileName(f.name);
    setMimeType(f.type || "image/jpeg");
    try {
      const b64 = await fileToBase64(f);
      setFileB64(b64);
      setPreviewUrl(f.type.startsWith("image/") ? b64 : "");
    } catch (err: any) {
      setError(err?.message || "File read error");
    }
  };
       const handleScan = async () => {
    if (!fileB64 || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await scanDocument(fileB64, mimeType, lang, apiKey);
      setResult(res);
    } catch (err: any) {
      setError(err?.message || "Scan failed");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setFileName("");
    setMimeType("");
    setFileB64("");
    setPreviewUrl("");
    setResult(null);
    setError("");
  };

  const riskBadge = (level: DocScanResult["risk_level"]) => {
    if (level === "WARNING") {
      return { text: t.riskWarning, bg: "rgba(239,68,68,0.16)", border: "#ef4444", color: "#fca5a5" };
    }
    if (level === "ATTENTION") {
      return { text: t.riskAttention, bg: "rgba(245,158,11,0.16)", border: "#f59e0b", color: "#fcd34d" };
    }
    return { text: t.riskSafe, bg: "rgba(16,185,129,0.16)", border: "#10b981", color: "#6ee7b7" };
  };

  return (
    <div style={{ minHeight: "100vh", background: "#060b19", color: "#e2e8f0", padding: "16px 14px 40px" }}>
      <div style={{ maxWidth: 540, margin: "0 auto" }}>
        {/* Header & Language Switcher */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img src="/icon-512.png" alt="ATOL" style={{ width: 40, height: 40, borderRadius: 10 }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: 17, letterSpacing: "0.04em", color: "#f8fafc" }}>
                ATOL DOC SCANNER
              </div>
              <div style={{ fontSize: 12, color: "#94a3b8" }}>{t.subtitle}</div>
            </div>
          </div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: 999,
              background: plan === "FREE" ? "rgba(148,163,184,0.15)" : "rgba(16,185,129,0.2)",
              color: plan === "FREE" ? "#cbd5e1" : "#6ee7b7",
              border: `1px solid ${plan === "FREE" ? "#334155" : "#10b981"}`,
            }}
          >
            {plan === "FREE" ? t.planFree : `PRO · ${plan}`}
          </span>
        </div>

        {/* 12 Languages Bar */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              onClick={() => setLang(item.code)}
              style={{
                padding: "4px 8px",
                fontSize: 11,
                fontWeight: 700,
                borderRadius: 7,
                border: lang === item.code ? "1px solid #2dd4bf" : "1px solid #1e293b",
                background: lang === item.code ? "rgba(45,212,191,0.18)" : "#0f172a",
                color: lang === item.code ? "#5eead4" : "#94a3b8",
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* ATOL SHIELD Key Bar */}
        <div style={{ background: "#0b1326", border: "1px solid #1e293b", borderRadius: 14, padding: 12, marginBottom: 14 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ position: "relative", flex: 1 }}>
              <KeyRound size={15} style={{ position: "absolute", left: 10, top: 11, color: "#2dd4bf" }} />
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder={t.keyPlaceholder}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "8px 10px 8px 32px",
                  borderRadius: 9,
                  border: "1px solid #334155",
                  background: "#060b19",
                  color: "#f8fafc",
                  fontSize: 13,
                }}
              />
            </div>
            <button
              onClick={handleSaveKey}
              style={{
                padding: "8px 14px",
                borderRadius: 9,
                border: "1px solid #10b981",
                background: "rgba(16,185,129,0.2)",
                color: "#6ee7b7",
                fontWeight: 700,
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {t.saveKey}
            </button>
            {apiKey && (
              <button
                onClick={handleResetKey}
                style={{
                  padding: "8px 10px",
                  borderRadius: 9,
                  border: "1px solid #ef4444",
                  background: "rgba(239,68,68,0.15)",
                  color: "#fca5a5",
                  fontWeight: 700,
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                {t.resetKey}
              </button>
            )}
          </div>
          {keyError && <div style={{ color: "#fca5a5", fontSize: 12, marginTop: 6 }}>{keyError}</div>}
        </div>
         {/* Upload & Camera Zone */}
        <div style={{ background: "#0b1326", border: "1px solid #1e293b", borderRadius: 16, padding: 16, marginBottom: 14 }}>
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFilePick}
            style={{ display: "none" }}
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/*,application/pdf"
            onChange={handleFilePick}
            style={{ display: "none" }}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <button
              onClick={() => cameraRef.current?.click()}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "13px 10px",
                borderRadius: 12,
                border: "1px solid #2dd4bf",
                background: "rgba(45,212,191,0.14)",
                color: "#5eead4",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              <Camera size={18} />
              {t.pickCamera}
            </button>

            <button
              onClick={() => fileRef.current?.click()}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "13px 10px",
                borderRadius: 12,
                border: "1px solid #334155",
                background: "#0f172a",
                color: "#e2e8f0",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              <Upload size={18} />
              {t.pickFile}
            </button>
          </div>

          {fileName && (
            <div style={{ marginTop: 12, padding: 10, borderRadius: 10, background: "#060b19", border: "1px solid #1e293b" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#cbd5e1", overflow: "hidden" }}>
                  <FileText size={16} style={{ color: "#2dd4bf", flexShrink: 0 }} />
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{fileName}</span>
                </div>
                <button
                  onClick={handleClear}
                  style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}
                >
                  <RotateCcw size={14} />
                  {t.clearBtn}
                </button>
              </div>
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Preview"
                  style={{ width: "100%", maxHeight: 190, objectFit: "contain", borderRadius: 8, marginTop: 10 }}
                />
              )}
            </div>
          )}

          {fileB64 && (
            <button
              onClick={handleScan}
              disabled={loading}
              style={{
                width: "100%",
                marginTop: 12,
                padding: "14px",
                borderRadius: 12,
                border: "none",
                background: loading ? "#1e293b" : "linear-gradient(135deg, #10b981 0%, #0d9488 100%)",
                color: loading ? "#94a3b8" : "#042f2e",
                fontWeight: 800,
                fontSize: 15,
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {loading ? t.scanning : t.scanBtn}
            </button>
          )}

          <div style={{ marginTop: 10, fontSize: 11, color: "#64748b", textAlign: "center" }}>
            {t.zeroRetention}
          </div>
        </div>

        {error && (
          <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid #ef4444", color: "#fca5a5", borderRadius: 12, padding: 12, marginBottom: 14, fontSize: 13 }}>
            {error}
          </div>
        )}

        {/* Analysis Report */}
        {result && (
          <div style={{ background: "#0b1326", border: "1px solid #1e293b", borderRadius: 16, padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  padding: "5px 10px",
                  borderRadius: 999,
                  background: riskBadge(result.risk_level).bg,
                  border: `1px solid ${riskBadge(result.risk_level).border}`,
                  color: riskBadge(result.risk_level).color,
                }}
              >
                {riskBadge(result.risk_level).text}
              </span>
              {result.duration_ms && (
                <span style={{ fontSize: 11, color: "#64748b" }}>{(result.duration_ms / 1000).toFixed(2)}s</span>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
              <div style={{ background: "#060b19", padding: 10, borderRadius: 10, border: "1px solid #1e293b" }}>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>{t.docType}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#f8fafc", marginTop: 2 }}>{result.doc_type}</div>
              </div>
              <div style={{ background: "#060b19", padding: 10, borderRadius: 10, border: "1px solid #1e293b" }}>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>{t.totalAmount}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#5eead4", marginTop: 2 }}>{result.total_amount}</div>
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 4 }}>{t.summaryTitle}</div>
              <div style={{ fontSize: 14, lineHeight: 1.5, color: "#e2e8f0" }}>{result.summary}</div>
            </div>

            {result.key_points.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 6 }}>{t.keyPointsTitle}</div>
                <ul style={{ margin: 0, paddingLeft: 18, color: "#cbd5e1", fontSize: 13, lineHeight: 1.5 }}>
                  {result.key_points.map((pt, idx) => (
                    <li key={idx} style={{ marginBottom: 4 }}>{pt}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8", marginBottom: 6 }}>{t.trapsTitle}</div>
              {result.hidden_traps.length === 0 ? (
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#6ee7b7", background: "rgba(16,185,129,0.1)", padding: 10, borderRadius: 10 }}>
                  <CheckCircle2 size={16} />
                  {t.noTraps}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {result.hidden_traps.map((trap, idx) => (
                    <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, color: "#fca5a5", background: "rgba(239,68,68,0.12)", padding: 10, borderRadius: 10 }}>
                      <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{trap}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
            }
                             
