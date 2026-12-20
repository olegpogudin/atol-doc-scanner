export type LangCode = "en" | "uk" | "pl" | "ru" | "de" | "fr" | "es" | "it" | "ja" | "zh" | "ko" | "th";
export type DocCategory = "auto" | "contract" | "receipt" | "medical" | "translate";

export const LANGUAGES: { code: LangCode; label: string }[] = [
  { code: "en", label: "EN" }, { code: "uk", label: "UK" }, { code: "pl", label: "PL" },
  { code: "ru", label: "RU" }, { code: "de", label: "DE" }, { code: "fr", label: "FR" },
  { code: "es", label: "ES" }, { code: "it", label: "IT" }, { code: "ja", label: "JA" },
  { code: "zh", label: "ZH" }, { code: "ko", label: "KO" }, { code: "th", label: "TH" },
];


export interface CopyPack {
  mission: string;
  activeLabel: string;
  howTitle: string;
  howSteps: string[];
  leadHint: string;
  plansBtn: string;
  plansTitle: string;
  planFreeRow: string;
  planPersTitle: string;
  planPersDesc: string;
  planFamTitle: string;
  planFamDesc: string;
  planPayBtn: string;
  planKeyNote: string;
  
  
  cats: Record<DocCategory, string>;
  keyPlaceholder: string;
  saveKey: string;
  resetKey: string;
  pickCamera: string;
  pickFile: string;
  scanBtn: string;
  scanning: string;
  testTrap: string;
  testSafe: string;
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
  copyBtn: string;
  copiedBtn: string;
}

const EN: CopyPack = {
  mission: "YOUR DOCUMENT GUARD — our mission",
  activeLabel: "SCANNER ACTIVE",
  howTitle: "How it works",
  howSteps: [
    "1. Snap a photo or upload a PDF (contract, receipt, bill, or medical instruction).",
    "2. AI reads the text in RAM (Zero-Retention), checks math & detects hidden clauses.",
    "3. Get a clear plain-language summary and red-flag alert in your chosen language.",
    "4. Free tier includes 3 scans/day; enter an ATOL SHIELD key for unlimited scans.",
  ],
  leadHint: "Check any contract, receipt, bill, or medical instruction before signing or paying",
  plansBtn: "Plans",
  plansTitle: "ATOL DOC SCANNER · Plans",
  planFreeRow: "• Free ($0/mo): 3 scans/day, photo & PDF analysis + red-flag check.",
  planPersTitle: "Personal ($2.99/mo)",
  planPersDesc: "500 scans/mo, priority speed, up to 2 devices.",
  planFamTitle: "Family ($5.99/mo)",
  planFamDesc: "2,000 scans/mo, up to 5 family devices.",
  planPayBtn: "Pay",
  planKeyNote: "Already have an ATOL SHIELD key? Enter it in the key menu for full unlimited access.",
  
  
  cats: { auto: "Auto Detect", contract: "Contract / Legal", receipt: "Receipt / Bill", medical: "Medical / Manual", translate: "Translate / Plain" },
  keyPlaceholder: "ATOL SHIELD Key (optional for unlimited)",
  saveKey: "Activate", resetKey: "Reset",
  pickCamera: "Take Photo", pickFile: "Upload File / PDF",
  scanBtn: "Analyze Document", scanning: "Scanning in RAM...",
  testTrap: "Test Trap Doc", testSafe: "Test Clean Receipt",
  zeroRetention: "Zero-Retention: Files are processed in memory and never stored.",
  docType: "Document Type", totalAmount: "Total Amount",
  summaryTitle: "Plain-Language Summary", keyPointsTitle: "Key Facts & Conditions",
  trapsTitle: "Hidden Traps & Red Flags", noTraps: "No hidden fees, traps, or arithmetic errors detected.",
  riskSafe: "SAFE & CLEAR", riskAttention: "NEEDS ATTENTION", riskWarning: "HIGH RISK / TRAPS",
  clearBtn: "Clear", copyBtn: "Copy Report", copiedBtn: "Copied!",
};

const UK: CopyPack = {
  mission: "ВАШ ЗАХИСНИК ДОКУМЕНТІВ — наша місія",
  activeLabel: "СКАНЕР АКТИВНИЙ",
  howTitle: "Як це працює",
  howSteps: [
    "1. Зробіть фото або завантажте PDF (договір, чек, платіжку чи інструкцію).",
    "2. ШІ перевіряє текст в оперативній пам'яті (Zero-Retention), звіряє суми та шукає пастки.",
    "3. Отримайте пояснення простою мовою та список ризиків обраною мовою.",
    "4. Безкоштовно доступно 3 скани/день; введіть ключ ATOL SHIELD для безліміту.",
  ],
  leadHint: "Перевірте договір, чек, платіжку чи інструкцію перед підписом або оплатою",
  plansBtn: "Тарифи",
  plansTitle: "ATOL DOC SCANNER · Тарифи",
  planFreeRow: "• Free ($0/міс): 3 скани/день, розбір фото та PDF + пошук прихованих пасток.",
  planPersTitle: "Personal ($2.99/міс)",
  planPersDesc: "500 сканів/міс, пріоритетна швидкість, до 2 пристроїв.",
  planFamTitle: "Family ($5.99/міс)",
  planFamDesc: "2 000 сканів/міс, до 5 сімейних пристроїв.",
  planPayBtn: "Оплатити",
  planKeyNote: "Вже маєте ключ ATOL SHIELD? Введіть його у меню ключа для повного доступу без доплат.",

  
  cats: { auto: "Автовибір", contract: "Договір / Юр.", receipt: "Чек / Рахунок", medical: "Мед. / Інструкція", translate: "Переклад / Суть" },
  keyPlaceholder: "Ключ ATOL SHIELD (для безліміту)",
  saveKey: "Активувати", resetKey: "Скинути",
  pickCamera: "Зробити фото", pickFile: "Файл / PDF",
  scanBtn: "Аналізувати документ", scanning: "Сканування в пам'яті...",
  testTrap: "Тест: Пастка", testSafe: "Тест: Чистий чек",
  zeroRetention: "Zero-Retention: файли обробляються в пам'яті і ніколи не зберігаються.",
  docType: "Тип документа", totalAmount: "Загальна сума",
  summaryTitle: "Суть документа простою мовою", keyPointsTitle: "Ключові факти та умови",
  trapsTitle: "Приховані пастки та ризики", noTraps: "Прихованих комісій, пасток або помилок у розрахунках не виявлено.",
  riskSafe: "БЕЗПЕЧНО", riskAttention: "ПОТРЕБУЄ УВАГИ", riskWarning: "ВИСОКИЙ РИЗИК / ПАСТКИ",
  clearBtn: "Очистити", copyBtn: "Копіювати звіт", copiedBtn: "Скопійовано!",
};

const EXTRA: Partial<Record<LangCode, Partial<CopyPack>>> = {
  pl: { howTitle: "Jak to działa", pickCamera: "Zrób zdjęcie", pickFile: "Plik / PDF", scanBtn: "Analizuj dokument", testTrap: "Test: Pułapka", testSafe: "Test: Paragon", copyBtn: "Kopiuj raport" },
  de: { howTitle: "So funktioniert's", pickCamera: "Foto machen", pickFile: "Datei / PDF", scanBtn: "Dokument prüfen", testTrap: "Test: Falle", testSafe: "Test: Beleg", copyBtn: "Bericht kopieren" },
  fr: { howTitle: "Comment ça marche", pickCamera: "Prendre photo", pickFile: "Fichier / PDF", scanBtn: "Analyser", testTrap: "Test: Piège", testSafe: "Test: Reçu", copyBtn: "Copier le rapport" },
  es: { howTitle: "Cómo funciona", pickCamera: "Tomar foto", pickFile: "Archivo / PDF", scanBtn: "Analizar", testTrap: "Test: Trampa", testSafe: "Test: Recibo", copyBtn: "Copiar informe" },
  it: { howTitle: "Come funziona", pickCamera: "Scatta foto", pickFile: "File / PDF", scanBtn: "Analizza", testTrap: "Test: Trappola", testSafe: "Test: Ricevuta", copyBtn: "Copia report" },
  ja: { howTitle: "使い方", pickCamera: "写真を撮る", pickFile: "ファイル / PDF", scanBtn: "書類を解析", testTrap: "テスト: 罠契約", testSafe: "テスト: レシート", copyBtn: "結果をコピー" },
  zh: { howTitle: "使用说明", pickCamera: "拍照扫描", pickFile: "上传文件 / PDF", scanBtn: "分析文档", testTrap: "测试：陷阱合同", testSafe: "测试：正常小票", copyBtn: "复制报告" },
  ko: { howTitle: "사용 방법", pickCamera: "사진 촬영", pickFile: "파일 / PDF", scanBtn: "문서 분석", testTrap: "테스트: 함정 계약", testSafe: "테스트: 영수증", copyBtn: "보고서 복사" },
  th: { howTitle: "วิธีการทำงาน", pickCamera: "ถ่ายรูป", pickFile: "ไฟล์ / PDF", scanBtn: "วิเคราะห์เอกสาร", testTrap: "ทดสอบ: สัญญาแฝง", testSafe: "ทดสอบ: ใบเสร็จ", copyBtn: "คัดลอกรายงาน" },
  ru: { mission: "ВАШ ЗАЩИТНИК ДОКУМЕНТОВ — наша миссия", activeLabel: "СКАНЕР АКТИВЕН", howTitle: "Как это работает", leadHint: "Проверьте договор, чек, счёт или медицинскую инструкцию перед подписью или оплатой", plansBtn: "Тарифы", cats: { auto: "Автовыбор", contract: "Договор / Юр.", receipt: "Чек / Счёт", medical: "Мед. / Инструкция", translate: "Перевод / Суть" }, keyPlaceholder: "Ключ ATOL SHIELD (для безлимита)", saveKey: "Активировать", resetKey: "Сбросить", pickCamera: "Сделать фото", pickFile: "Файл / PDF", scanBtn: "Проверить документ", scanning: "Сканирование в памяти...", testTrap: "Тест: Ловушка", testSafe: "Тест: Чистый чек", zeroRetention: "Zero-Retention: файлы обрабатываются в памяти и никогда не сохраняются.", docType: "Тип документа", totalAmount: "Общая сумма", summaryTitle: "Суть документа простым языком", keyPointsTitle: "Ключевые факты и условия", trapsTitle: "Скрытые ловушки и риски", noTraps: "Скрытых комиссий, ловушек и ошибок в расчётах не выявлено.", riskSafe: "БЕЗОПАСНО", riskAttention: "ТРЕБУЕТ ВНИМАНИЯ", riskWarning: "ВЫСОКИЙ РИСК / ЛОВУШКИ", clearBtn: "Очистить", copyBtn: "Копировать отчёт", copiedBtn: "Скопировано!" },

};

export function getCopy(lang: LangCode): CopyPack {
  if (lang === "uk") return UK;
  return { ...EN, ...(EXTRA[lang] || {}) };
}
