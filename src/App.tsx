import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle, Camera, Check, CheckCircle2, Copy, CreditCard, Download, FileText,
  HelpCircle, KeyRound, Loader2, RotateCcw, Share2, Sparkles, Upload,
} from "lucide-react";


import { DocScanResult, fetchWhoAmI, fileToBase64, getSavedKey, recordVisit, scanDocument, setSavedKey } from "./api";
import { DocCategory, getCopy, getDemoCopy, LangCode, LANGUAGES } from "./i18n";

import { AtolHumanGate } from "./components/AtolHumanGate";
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
    try {
      const saved = localStorage.getItem("atol_doc_lang") as LangCode | null;
      if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
    } catch {}
    const nav = (navigator.language || "en").slice(0, 2).toLowerCase() as LangCode;
    return LANGUAGES.some((l) => l.code === nav) ? nav : "en";
  });

  const t = getCopy(lang);
  const [apiKey, setApiKey] = useState<string>(() => {
    try { return getSavedKey() || localStorage.getItem("atol_shield_key") || ""; } catch { return getSavedKey(); }
  });
  const [keyInput, setKeyInput] = useState<string>(() => {
    try { return getSavedKey() || localStorage.getItem("atol_shield_key") || ""; } catch { return getSavedKey(); }
  });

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
  useEffect(() => { try { localStorage.setItem("atol_doc_lang", lang); } catch {} }, [lang]);


  useEffect(() => {
    let cancelled = false;
    if (!apiKey.trim()) { setPlan("FREE"); setKeyError(""); return; }
    const lowInit = apiKey.trim().toLowerCase();
    if (lowInit.startsWith("sg_") || lowInit.startsWith("cf_") || lowInit.startsWith("atol_lite_")) {
      setPlan("FREE");
      setKeyError("This key is for another ATOL app. Use a Doc Scanner or Ecosystem Bundle key.");
      return;
    }
    fetchWhoAmI(apiKey)
      .then((info) => { if (!cancelled) { setPlan(info.plan); setKeyError(""); } })
      .catch((err) => { if (!cancelled) { setPlan("FREE"); setKeyError(err.message || "Invalid key"); } });
    return () => { cancelled = true; };
  }, [apiKey]);

  const handleSaveKey = () => {
    playClick(760);
    const trimmed = keyInput.trim();
    const low = trimmed.toLowerCase();
    if (low.startsWith("sg_") || low.startsWith("cf_") || low.startsWith("atol_lite_")) {
      setKeyError("This key is for another ATOL app. Use a Doc Scanner or Ecosystem Bundle key.");
      return;
    }
    setKeyError("");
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
    if (f.size > 5 * 1024 * 1024) {
      setError("File too large (max 5 MB).");
      return;
    }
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
    setError("");
    const d = getDemoCopy(lang);
    setResult(kind === "trap"
      ? { doc_type: d.trapType, risk_level: "WARNING", summary: d.trapSummary, total_amount: "$1,788.00 / yr", key_points: d.trapPoints, hidden_traps: d.trapFlags, duration_ms: 420 }
      : { doc_type: d.safeType, risk_level: "SAFE", summary: d.safeSummary, total_amount: "$42.80", key_points: d.safePoints, hidden_traps: [], duration_ms: 380 }
    );
  };


  const buildReportText = () => {
    if (!result) return "";
    const lines = [
      `ATOL DOC SCANNER — ${result.doc_type} [${result.risk_level}]`,
      `${t.totalAmount}: ${result.total_amount}`,
      `${t.summaryTitle}: ${result.summary}`,
      ...(result.key_points.length ? [`${t.keyPointsTitle}:\n- ${result.key_points.join("\n- ")}`] : []),
      ...(result.hidden_traps.length ? [`${t.trapsTitle}:\n- ${result.hidden_traps.join("\n- ")}`] : []),
    ];
    return lines.join("\n\n");
  };

  const handleCopyReport = () => {
    const report = buildReportText();
    if (!report) return;
    playClick(820);
    navigator.clipboard?.writeText(report).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  const handleDownloadReport = () => {
    const report = buildReportText();
    if (!report) return;
    playClick(820);
    const safeName = (fileName ? fileName.replace(/\.[^.]+$/, "") : "atol_doc") + "_report.txt";
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    
  };

  const handleShareReport = async () => {
    const report = buildReportText();
    if (!report) return;
    playClick(820);
    const safeName = (fileName ? fileName.replace(/\.[^.]+$/, "") : "atol_doc") + "_report.txt";
    try {
      const file = new File([report], safeName, { type: "text/plain" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: safeName });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: safeName, text: report });
        return;
      }
      handleDownloadReport();
    } catch {}
  };


  const riskBadge = (level: DocScanResult["risk_level"]) => {
    if (level === "WARNING") return { text: t.riskWarning, bg: "rgba(239,68,68,0.16)", border: "#ef4444", color: "#fca5a5" };
    if (level === "ATTENTION") return { text: t.riskAttention, bg: "rgba(245,158,11,0.16)", border: "#f59e0b", color: "#fcd34d" };
    return { text: t.riskSafe, bg: "rgba(16,185,129,0.16)", border: "#10b981", color: "#6ee7b7" };
  };
  const [isAndroidApp] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      if (new URLSearchParams(window.location.search).get("twa") === "1") {
        sessionStorage.setItem("atol_twa", "1");
        return true;
      }
      if (sessionStorage.getItem("atol_twa") === "1") return true;
    } catch {}
    return Boolean(window.matchMedia?.("(display-mode: standalone)").matches && /Android/i.test(navigator.userAgent));
  });
  
  const isAdmin = plan === "ADMIN";
  const catsOrder: DocCategory[] = ["contract", "receipt", "medical", "translate", "auto"];
  
  
    

  
    return (
    <AtolHumanGate isTwa={typeof window !== 'undefined' && (document.referrer.startsWith('android-app://') || new URLSearchParams(window.location.search).get('twa') === '1')} productName="ATOL DOC SCANNER">
    <div style={{ minHeight: "100vh", background: "#060b19", color: "#e2e8f0", padding: "14px 12px 76px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
        
      
      <style>{`@keyframes pulseDot { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }`}</style>
        <div style={{ maxWidth: 860, margin: "0 auto" }}>
          
        <div style={{ marginBottom: 10 }}>
          <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid rgba(52, 211, 153, 0.35)", boxShadow: "0 10px 28px rgba(0, 0, 0, 0.55), 0 0 22px rgba(16, 185, 129, 0.16)", marginBottom: 8 }}>
            <img src="/banner-doc-scanner.jpg" alt="ATOL DOC SCANNER" style={{ width: "100%", height: "auto", display: "block" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "6px 10px", borderRadius: 14, border: "1px solid rgba(52, 211, 153, 0.28)", background: "rgba(6, 17, 36, 0.88)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#34d399", display: "inline-block", animation: "pulseDot 1.6s infinite", flexShrink: 0 }} />
              <span style={{ fontSize: 13, fontWeight: 900, color: "#34d399", letterSpacing: "0.05em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.activeLabel}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              {!isAndroidApp && (<span style={{ fontSize: 10.5, fontWeight: 800, color: "#fbbf24", padding: "4px 9px", borderRadius: 999, border: "1px solid rgba(251, 191, 36, 0.45)", background: "rgba(120, 53, 15, 0.32)", letterSpacing: "0.04em" }}>PLAN: {plan}</span>)}
              
              
              
              <button
                onClick={() => { playClick(680); setPanel((p) => (p === "key" ? "none" : "key")); }}
                style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 11px", borderRadius: 999, border: `1px solid ${isAdmin ? "rgba(251, 191, 36, 0.7)" : plan === "FREE" ? "rgba(56, 189, 248, 0.65)" : "rgba(52, 211, 153, 0.7)"}`, background: isAdmin ? "linear-gradient(180deg, rgba(180, 83, 9, 0.9) 0%, rgba(120, 53, 15, 0.95) 100%)" : plan === "FREE" ? "linear-gradient(180deg, rgba(30, 58, 138, 0.85) 0%, rgba(15, 23, 42, 0.96) 100%)" : "linear-gradient(180deg, rgba(6, 95, 70, 0.9) 0%, rgba(6, 78, 59, 0.95) 100%)", boxShadow: isAdmin ? "0 3px 10px rgba(245, 158, 11, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.25)" : plan === "FREE" ? "0 3px 10px rgba(56, 189, 248, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.22)" : "0 3px 10px rgba(16, 185, 129, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.25)", color: isAdmin ? "#fef08a" : plan === "FREE" ? "#e0f2fe" : "#a7f3d0", fontSize: 11, fontWeight: 800, cursor: "pointer" }}

              >
                <KeyRound size={12} />
                <span>{plan}</span>
                
              </button>
            </div>
          </div>
        </div>

      {(() => {
        const qsMap: Record<string, { title: string; steps: string }> = {
          en: { title: "⚡ Quick Start (3 Steps)", steps: "1. Choose document category below → 2. Take photo or upload PDF/image → 3. Tap Scan Document for instant AI check." },
          uk: { title: "⚡ Швидкий старт (3 кроки)", steps: "1. Оберіть категорію документа нижче → 2. Зробіть фото або завантажте PDF/файл → 3. Натисніть «Сканувати» для миттєвої ШІ-перевірки." },
          pl: { title: "⚡ Szybki start (3 kroki)", steps: "1. Wybierz kategorię dokumentu poniżej → 2. Zrób zdjęcie lub wgraj PDF/plik → 3. Kliknij Skanuj dokument, aby uzyskać wynik AI." },
          ru: { title: "⚡ Быстрый старт (3 шага)", steps: "1. Выберите категорию документа ниже → 2. Сделайте фото или загрузите PDF/файл → 3. Нажмите «Сканировать» для мгновенной ИИ-проверки." },
          de: { title: "⚡ Schnellstart (3 Schritte)", steps: "1. Dokumentkategorie unten wählen → 2. Foto aufnehmen oder PDF/Datei hochladen → 3. Auf Scannen tippen für sofortige KI-Prüfung." },
          fr: { title: "⚡ Démarrage rapide (3 étapes)", steps: "1. Choisissez la catégorie ci-dessous → 2. Prenez une photo ou importez un PDF/fichier → 3. Appuyez sur Scanner pour l'analyse IA." },
          es: { title: "⚡ Inicio rápido (3 pasos)", steps: "1. Elige la categoría abajo → 2. Toma una foto o sube un PDF/archivo → 3. Pulsa Escanear para el análisis IA al instante." },
          it: { title: "⚡ Avvio rapido (3 passaggi)", steps: "1. Scegli la categoria qui sotto → 2. Scatta una foto o carica un PDF/file → 3. Tocca Scansiona per la verifica AI immediata." },
          ja: { title: "⚡ クイックスタート（3ステップ）", steps: "1. 下の書類カテゴリを選択 → 2. 写真を撮影またはPDF/ファイルをアップロード → 3. スキャンを押してAI即時診断。" },
          zh: { title: "⚡ 快速开始（3步）", steps: "1. 在下方选择文档类别 → 2. 拍照或上传PDF/文件 → 3. 点击扫描即可获得AI即时核查。" },
          ko: { title: "⚡ 빠른 시작 (3단계)", steps: "1. 아래에서 문서 유형 선택 → 2. 사진 촬영 또는 PDF/파일 업로드 → 3. 스캔을 눌러 즉시 AI 분석 확인." },
          th: { title: "⚡ เริ่มต้นใช้งานด่วน (3 ขั้นตอน)", steps: "1. เลือกประเภทเอกสารด้านล่าง → 2. ถ่ายภาพหรืออัปโหลดไฟล์ PDF/รูปภาพ → 3. แตะสแกนเพื่อรับผลตรวจสอบจาก AI ทันที" }
        };
        const q = qsMap[lang] || qsMap.en;
        return (
          <div style={{ marginBottom: 10, padding: "10px 12px", borderRadius: 12, border: "1px solid rgba(52, 211, 153, 0.35)", background: "rgba(6, 78, 59, 0.28)", textAlign: "left" }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#34d399", marginBottom: 4 }}>{q.title}</div>
            <div style={{ fontSize: 12, lineHeight: 1.45, color: "#e2e8f0" }}>{q.steps}</div>
          </div>
        );
      })()}


        <div style={{ textAlign: "center", padding: "6px 10px", borderRadius: 10, marginBottom: 10, background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.35)", color: "#fbbf24", fontSize: 11, fontWeight: 800, letterSpacing: "0.05em" }}>
          {t.mission}
        </div>
        {(() => {
          const anonMap: Record<string, { title: string; body: string }> = {
            en: {
              title: "YOUR ANONYMITY IN ECOSYSTEM ATOL IS GUARANTEED",
              body: "We do not require personal data, accounts, or passwords to access our services. Your email is used solely once to deliver your access key and is never stored. Please keep your key secure — we cannot recover lost keys without compromising your privacy.",
            },
            uk: {
              title: "ВАША АНОНІМНІСТЬ В ECOSYSTEM ATOL ГАРАНТОВАНА",
              body: "Нам не потрібні ваші персональні дані, акаунти чи паролі для входу. Ваш email використовується одноразово виключно для доставки ключа доступу. Будь ласка, надійно зберігайте ключ — ми не зберігаємо дублікати заради вашої приватності.",
            },
            ru: {
              title: "ВАША АНОНИМНОСТЬ В ECOSYSTEM ATOL ГАРАНТИРОВАНА",
              body: "Нам не нужны ваши персональные данные, аккаунты или пароли для входа. Ваш email используется однократно исключительно для доставки ключа доступа. Пожалуйста, надёжно берегите ключ от утери — ради вашей приватности мы не храним персональные профили.",
            },
            pl: {
              title: "TWOJA ANONIMOWOŚĆ W ECOSYSTEM ATOL JEST GWARANTOWANA",
              body: "Nie wymagamy danych osobowych, kont ani haseł do korzystania z usług. Twój e-mail służy jednorazowo wyłącznie do dostarczenia klucza dostępu. Prosimy chronić klucz przed utratą — nie przechowujemy kopii w trosce o Twoją prywatność.",
            },
            de: {
              title: "IHRE ANONYMITÄT IM ECOSYSTEM ATOL IST GARANTIERT",
              body: "Wir benötigen keine persönlichen Daten, Konten oder Passwörter für den Zugang. Ihre E-Mail wird nur einmalig zur Zustellung Ihres Zugangsschlüssels verwendet. Bitte bewahren Sie Ihren Schlüssel sicher auf — wir speichern keine Kopien.",
            },
            fr: {
              title: "VOTRE ANONYMAT DANS ECOSYSTEM ATOL EST GARANTI",
              body: "Nous n’exigeons aucune donnée personnelle, compte ou mot de passe. Votre e-mail est utilisé une seule fois uniquement pour livrer votre clé d’accès. Veuillez conserver votre clé en lieu sûr — nous ne conservons aucun double.",
            },
            es: {
              title: "SU ANONIMATO EN ECOSYSTEM ATOL ESTÁ GARANTIZADO",
              body: "No requerimos datos personales, cuentas ni contraseñas para acceder. Su correo electrónico se utiliza una sola vez únicamente para entregar su clave de acceso. Guarde su clave de forma segura — no almacenamos copias por su privacidad.",
            },
            it: {
              title: "IL TUO ANONIMATO IN ECOSYSTEM ATOL È GARANTITO",
              body: "Non richiediamo dati personali, account o password per l’accesso. La tua email viene utilizzata una sola volta esclusivamente per inviare la chiave di accesso. Conserva con cura la tua chiave — non conserviamo copie per la tua privacy.",
            },
            ja: {
              title: "ECOSYSTEM ATOL における匿名性は完全に保証されます",
              body: "サービスの利用に個人情報、アカウント、パスワードは一切不要です。メールアドレスはアクセスキーの送付に一度だけ使用され、保存されません。プライバシー保護のため再発行はできませんので、キーは大切に保管してください。",
            },
            zh: {
              title: "ECOSYSTEM ATOL 全面保障您的匿名性",
              body: "使用我们的服务无需任何个人资料、账号或密码。您的电子邮箱仅用于一次性发送访问密钥，绝不留存。为保护您的隐私，我们不保存密钥备份，请妥善保管您的密钥以防丢失。",
            },
            ko: {
              title: "ECOSYSTEM ATOL에서 귀하의 익명성은 철저히 보장됩니다",
              body: "서비스 이용을 위해 개인정보, 계정 또는 비밀번호가 필요하지 않습니다. 이메일은 액세스 키 전달을 위해 단 한 번만 사용되며 저장되지 않습니다. 개인정보 보호를 위해 키 사본을 보관하지 않으니 분실에 유의해 주세요.",
            },
            th: {
              title: "รับประกันความเป็นนิรนามของคุณใน ECOSYSTEM ATOL",
              body: "เราไม่ต้องการข้อมูลส่วนบุคคล บัญชี หรือรหัสผ่านในการเข้าใช้งาน อีเมลของคุณจะถูกใช้เพียงครั้งเดียวเพื่อส่งคีย์การเข้าถึงเท่านั้น โปรดเก็บรักษาคีย์ของคุณไว้อย่างปลอดภัย เราไม่เก็บสำเนาเพื่อความเป็นส่วนตัวของคุณ",
            },
            hi: {
              title: "ECOSYSTEM ATOL में आपकी गोपनीयता की पूरी गारंटी है",
              body: "हमारी सेवाओं के उपयोग के लिए व्यक्तिगत डेटा, खाते या पासवर्ड की आवश्यकता नहीं है। आपका ईमेल केवल एक बार एक्सेस कुंजी भेजने के लिए उपयोग किया जाता है और सहेजा नहीं जाता। कृपया अपनी कुंजी सुरक्षित रखें — हम आपकी गोपनीयता के लिए इसकी प्रतियां नहीं रखते।",
            },
          };
          const b = anonMap[lang] || anonMap.en;
          return (
            <div
              style={{
                marginBottom: 10,
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid rgba(45, 212, 191, 0.35)",
                background: "rgba(13, 28, 36, 0.72)",
                textAlign: "left",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 6, fontSize: 11, fontWeight: 800, letterSpacing: "0.04em", color: "#5eead4", marginBottom: 5 }}>
                <span style={{ flexShrink: 0 }}>🛡️</span>
                <span>{b.title}</span>
              </div>
              <div style={{ fontSize: 11.5, lineHeight: 1.45, color: "#fde68a" }}>
                {b.body}
              </div>
            </div>
          );
        })()}
        
        {panel === "key" && (
          <div style={{ background: "#0b1326", border: "1px solid #1e293b", borderRadius: 12, padding: 10, marginBottom: 10 }}>
            <div style={{ display: "flex", gap: 6 }}>
              <input
                type="password" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} placeholder={t.keyPlaceholder}
                style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid #334155", background: "#060b19", color: "#f8fafc", fontSize: 12 }}
              />
              <button onClick={handleSaveKey} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #10b981", background: "rgba(16,185,129,0.2)", color: "#6ee7b7", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>{t.saveKey}</button>
              {(apiKey || keyInput.trim()) && <button onClick={handleResetKey} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #ef4444", background: "rgba(239,68,68,0.15)", color: "#fca5a5", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>{t.resetKey}</button>}
              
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

        <div style={{ display: "grid", gridTemplateColumns: isAndroidApp ? "1fr" : "1fr 1fr", gap: 8, marginBottom: 12 }}>
          <button
            onClick={() => { playClick(660); setPanel((p) => (p === "how" ? "none" : "how")); }}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 10px",
              borderRadius: 12,
              border: "1px solid rgba(56, 189, 248, 0.5)",
              background: "linear-gradient(180deg, rgba(12, 74, 110, 0.95) 0%, rgba(8, 47, 73, 0.98) 100%)",
              boxShadow: "inset 0 1px 0 rgba(186, 230, 253, 0.25), 0 4px 0 #082f49, 0 6px 14px rgba(14, 165, 233, 0.28)",
              color: "#e0f2fe", fontSize: 12.5, fontWeight: 800, cursor: "pointer"
            }}
          >
            <HelpCircle size={14} />
            <span>{t.howTitle}</span>
          </button>
          {!isAndroidApp && (
            <button
              onClick={() => { playClick(700); setPanel((p) => (p === "plans" ? "none" : "plans")); }}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 10px",
                borderRadius: 12,
                border: "1px solid rgba(251, 191, 36, 0.55)",
                background: "linear-gradient(180deg, rgba(120, 53, 15, 0.95) 0%, rgba(69, 26, 3, 0.98) 100%)",
                boxShadow: "inset 0 1px 0 rgba(254, 240, 138, 0.28), 0 4px 0 #451a03, 0 6px 14px rgba(245, 158, 11, 0.3)",
                color: "#fef08a", fontSize: 12.5, fontWeight: 800, cursor: "pointer"
              }}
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
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={handleFilePick} style={{ display: "none" }} />
          

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button
              onClick={() => { playClick(700); cameraRef.current?.click(); }}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "12px 8px",
                borderRadius: 12,
                border: "1px solid rgba(52, 211, 153, 0.58)",
                background: "linear-gradient(180deg, rgba(6, 95, 70, 0.96) 0%, rgba(2, 44, 34, 0.99) 100%)",
                boxShadow: "inset 0 1px 0 rgba(167, 243, 208, 0.28), 0 4px 0 #022c22, 0 6px 14px rgba(16, 185, 129, 0.3)",
                color: "#a7f3d0", fontWeight: 800, fontSize: 13, cursor: "pointer"
              }}
            >
              <Camera size={17} /> <span>{t.pickCamera}</span>
            </button>
            <button
              onClick={() => { playClick(700); fileRef.current?.click(); }}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7, padding: "12px 8px",
                borderRadius: 12,
                border: "1px solid rgba(56, 189, 248, 0.55)",
                background: "linear-gradient(180deg, rgba(12, 74, 110, 0.96) 0%, rgba(8, 47, 73, 0.99) 100%)",
                boxShadow: "inset 0 1px 0 rgba(186, 230, 253, 0.25), 0 4px 0 #082f49, 0 6px 14px rgba(14, 165, 233, 0.28)",
                color: "#e0f2fe", fontWeight: 800, fontSize: 13, cursor: "pointer"
              }}
            >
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
            <button
              onClick={handleScan}
              disabled={loading}
              style={{
                width: "100%", marginTop: 12, padding: "13px", borderRadius: 12,
                border: loading ? "1px solid rgba(56, 189, 248, 0.45)" : "1px solid rgba(110, 231, 183, 0.7)",
                background: loading
                  ? "linear-gradient(180deg, rgba(12, 74, 110, 0.85) 0%, rgba(8, 47, 73, 0.95) 100%)"
                  : "linear-gradient(180deg, rgba(16, 185, 129, 0.98) 0%, rgba(5, 150, 105, 0.99) 100%)",
                boxShadow: loading
                  ? "inset 0 1px 0 rgba(186, 230, 253, 0.22), 0 4px 0 #082f49"
                  : "inset 0 1px 0 rgba(209, 250, 229, 0.4), 0 4px 0 #064e3b, 0 6px 18px rgba(16, 185, 129, 0.38)",
                color: loading ? "#7dd3fc" : "#ffffff", fontWeight: 900, fontSize: 14,
                cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8
              }}
            >
              {loading ? <Loader2 size={17} /> : <Sparkles size={17} />}
              <span>{loading ? t.scanning : t.scanBtn}</span>
            </button>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
            <button
              onClick={() => handleDemo("trap")}
              style={{
                padding: "10px 8px", borderRadius: 12,
                border: "1px solid rgba(251, 113, 133, 0.55)",
                background: "linear-gradient(180deg, rgba(136, 19, 55, 0.95) 0%, rgba(76, 5, 25, 0.98) 100%)",
                boxShadow: "inset 0 1px 0 rgba(254, 205, 211, 0.28), 0 4px 0 #4c0519, 0 6px 14px rgba(244, 63, 94, 0.28)",
                color: "#fecdd3", fontSize: 12, fontWeight: 800, cursor: "pointer"
              }}
            >
              {t.testTrap}
            </button>
            <button
              onClick={() => handleDemo("safe")}
              style={{
                padding: "10px 8px", borderRadius: 12,
                border: "1px solid rgba(52, 211, 153, 0.55)",
                background: "linear-gradient(180deg, rgba(6, 95, 70, 0.95) 0%, rgba(2, 44, 34, 0.98) 100%)",
                boxShadow: "inset 0 1px 0 rgba(167, 243, 208, 0.28), 0 4px 0 #022c22, 0 6px 14px rgba(16, 185, 129, 0.28)",
                color: "#a7f3d0", fontSize: 12, fontWeight: 800, cursor: "pointer"
              }}
            >
              {t.testSafe}
            </button>
          </div>


          <div style={{ marginTop: 9, fontSize: 11, color: "#64748b", textAlign: "center" }}>{t.zeroRetention}</div>
        </div>

        {error && <div style={{ background: "rgba(239,68,68,0.15)", border: "1px solid #ef4444", color: "#fca5a5", borderRadius: 12, padding: 11, marginBottom: 12, fontSize: 12 }}>{error}</div>}

        {result && (
          <div style={{ background: "#0b1326", border: "1px solid #1e293b", borderRadius: 16, padding: 14, marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 800, padding: "4px 10px", borderRadius: 999, background: riskBadge(result.risk_level).bg, border: `1px solid ${riskBadge(result.risk_level).border}`, color: riskBadge(result.risk_level).color }}>
              {riskBadge(result.risk_level).text}
            </span>
                        {result.duration_ms && <span style={{ fontSize: 11, color: "#64748b" }}>{(result.duration_ms / 1000).toFixed(2)}s</span>}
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

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
              <button
                onClick={handleCopyReport}
                style={{ padding: "9px 8px", borderRadius: 10, border: "1px solid #334155", background: "#070b14", color: "#e2e8f0", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
              >
                {copied ? `✓ ${t.copiedBtn}` : t.copyBtn}
              </button>
              <button
                onClick={handleDownloadReport}
                style={{ padding: "9px 8px", borderRadius: 10, border: "1px solid #0284c766", background: "#0c4a6e66", color: "#bae6fd", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
              >
                Download
              </button>
              <button
                onClick={handleShareReport}
                style={{ padding: "9px 8px", borderRadius: 10, border: "1px solid #10b98166", background: "#065f4666", color: "#a7f3d0", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
              >
                Share
              </button>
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
      <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 40, background: "rgba(6, 11, 25, 0.94)", backdropFilter: "blur(10px)", borderTop: "1px solid #1e293b", padding: "9px 14px" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            
          <div style={{ fontSize: 12, color: "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {plan === "FREE" ? "Free Tier (3/day)" : `Plan: ${plan}`} • <span style={{ color: "#cbd5e1", fontWeight: 600 }}>ATOL Network</span>
          </div>
          <button
            onClick={() => {
              playClick(680);
              setPanel((p) => (p === "key" ? "none" : "key"));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            style={{ padding: "8px 14px", borderRadius: 10, border: "1px solid rgba(52, 211, 153, 0.55)", background: "linear-gradient(180deg, #10b981 0%, #059669 100%)", color: "#022c22", fontWeight: 800, fontSize: 12.5, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0 }}
          >
            {apiKey ? `Key: ${plan}` : "Access Key"}
          </button>
        </div>
      </div>
    </div>
    </AtolHumanGate>

  );
}

      

                  
