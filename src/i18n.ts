export type LangCode = "en" | "uk" | "es" | "de" | "fr" | "it" | "pt" | "pl" | "tr" | "hi" | "ja" | "ko";

export interface LangOption {
  code: LangCode;
  label: string;
}

export const LANGUAGES: LangOption[] = [
  { code: "en", label: "EN" },
  { code: "uk", label: "UK" },
  { code: "es", label: "ES" },
  { code: "de", label: "DE" },
  { code: "fr", label: "FR" },
  { code: "it", label: "IT" },
  { code: "pt", label: "PT" },
  { code: "pl", label: "PL" },
  { code: "tr", label: "TR" },
  { code: "hi", label: "HI" },
  { code: "ja", label: "JA" },
  { code: "ko", label: "KO" },
];

export interface CopyPack {
  subtitle: string;
  keyPlaceholder: string;
  saveKey: string;
  resetKey: string;
  planFree: string;
  planPro: string;
  pickCamera: string;
  pickFile: string;
  scanBtn: string;
  scanning: string;
  zeroRetention: string;
  docType: string;
  totalAmount: string;
  summaryTitle: string;
  keyPointsTitle: string;
  trapsTitle: string;
  noTraps: string;
  riskSafe: string;
  riskAttention: string;
  riskWarning: string;
  clearBtn: string;
}

const EN: CopyPack = {
  subtitle: "AI Document, Contract & Receipt Analyzer",
  keyPlaceholder: "ATOL SHIELD Key (optional for unlimited)",
  saveKey: "Activate",
  resetKey: "Reset",
  planFree: "FREE (3/day)",
  planPro: "PRO UNLIMITED",
  pickCamera: "Take Photo",
  pickFile: "Upload File / PDF",
  scanBtn: "Analyze Document",
  scanning: "Scanning in RAM...",
  zeroRetention: "Zero-Retention: Files are processed in memory and never stored.",
  docType: "Document Type",
  totalAmount: "Total Amount",
  summaryTitle: "Plain-Language Summary",
  keyPointsTitle: "Key Facts & Conditions",
  trapsTitle: "Hidden Traps & Red Flags",
  noTraps: "No hidden fees, traps, or arithmetic errors detected.",
  riskSafe: "SAFE & CLEAR",
  riskAttention: "NEEDS ATTENTION",
  riskWarning: "HIGH RISK / TRAPS",
  clearBtn: "New Scan",
};

const UK: CopyPack = {
  subtitle: "ШІ-аналізатор документів, договорів та чеків",
  keyPlaceholder: "Ключ ATOL SHIELD (для безліміту)",
  saveKey: "Активувати",
  resetKey: "Скинути",
  planFree: "FREE (3/день)",
  planPro: "PRO БЕЗЛІМІТ",
  pickCamera: "Зробити фото",
  pickFile: "Завантажити файл / PDF",
  scanBtn: "Аналізувати документ",
  scanning: "Сканування в пам'яті...",
  zeroRetention: "Zero-Retention: файли обробляються в оперативній пам'яті і ніколи не зберігаються.",
  docType: "Тип документа",
  totalAmount: "Загальна сума",
  summaryTitle: "Суть документа простою мовою",
  keyPointsTitle: "Ключові факти та умови",
  trapsTitle: "Приховані пастки та ризики",
  noTraps: "Прихованих комісій, пасток або помилок у розрахунках не виявлено.",
  riskSafe: "БЕЗПЕЧНО",
  riskAttention: "ПОТРЕБУЄ УВАГИ",
  riskWarning: "ВИСОКИЙ РИЗИК / ПАСТКИ",
  clearBtn: "Новий скан",
};

const EXTRA: Partial<Record<LangCode, Partial<CopyPack>>> = {
  es: { subtitle: "Analizador IA de documentos y recibos", scanBtn: "Analizar documento", clearBtn: "Nuevo escaneo" },
  de: { subtitle: "KI-Dokumenten- & Beleg-Scanner", scanBtn: "Dokument prüfen", clearBtn: "Neuer Scan" },
  fr: { subtitle: "Analyseur IA de documents et reçus", scanBtn: "Analyser le document", clearBtn: "Nouveau scan" },
  it: { subtitle: "Analizzatore IA di documenti e ricevute", scanBtn: "Analizza documento", clearBtn: "Nuova scansione" },
  pt: { subtitle: "Analisador IA de documentos e recibos", scanBtn: "Analisar documento", clearBtn: "Novo scan" },
  pl: { subtitle: "Analizator AI dokumentów i paragonów", scanBtn: "Analizuj dokument", clearBtn: "Nowy skan" },
  tr: { subtitle: "Yapay Zeka Belge ve Fiş Analizörü", scanBtn: "Belgeyi Analiz Et", clearBtn: "Yeni Tarama" },
  hi: { subtitle: "AI दस्तावेज़ और रसीद विश्लेषक", scanBtn: "दस्तावेज़ जांचें", clearBtn: "नया स्कैन" },
  ja: { subtitle: "AI書類・レシート解析スキャナー", scanBtn: "書類を解析する", clearBtn: "新規スキャン" },
  ko: { subtitle: "AI 문서 및 영수증 분석 스캐너", scanBtn: "문서 분석하기", clearBtn: "새 스캔" },
};

export function getCopy(lang: LangCode): CopyPack {
  if (lang === "uk") return UK;
  return { ...EN, ...(EXTRA[lang] || {}) };
}
