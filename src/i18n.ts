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
export interface DemoCopy {
  trapType: string; trapSummary: string; trapPoints: string[]; trapFlags: string[];
  safeType: string; safeSummary: string; safePoints: string[];
}

const DEMO_COPY: Record<LangCode, DemoCopy> = {
  en: { trapType: "Service Contract (Demo)", trapSummary: "14-day trial auto-converts into a $149/mo annual plan unless canceled by certified mail 10 days prior.", trapPoints: ["Initial trial fee: $1.00 for 14 days", "Auto-renewal locks in a 12-month commitment", "Early exit fee equals 50% of remaining balance"], trapFlags: ["Hidden auto-renewal clause in section 9.4 ($149/mo)", "Cancellation accepted only via physical certified letter"], safeType: "Retail Receipt (Demo)", safeSummary: "Standard grocery receipt. Line items, tax math, and final paid amount match accurately.", safePoints: ["3 items verified: $39.63 + 8% tax ($3.17) = $42.80", "Paid via contactless card (**** 4821)", "30-day standard return policy applies"] },
  uk: { trapType: "Договір послуг (Демо)", trapSummary: "14-денний тріал автоматично переходить у річну підписку $149/міс, якщо не скасувати рекомендованим листом за 10 днів.", trapPoints: ["Пробний платіж: $1.00 на 14 днів", "Автопродовження фіксує зобов'язання на 12 місяців", "Штраф за дострокове розірвання — 50% залишку"], trapFlags: ["Приховане автопродовження у п. 9.4 ($149/міс)", "Скасування приймається лише паперовим рекомендованим листом"], safeType: "Роздрібний чек (Демо)", safeSummary: "Стандартний продуктовий чек. Позиції, податок і підсумкова сума збігаються точно.", safePoints: ["3 товари перевірено: $39.63 + податок 8% ($3.17) = $42.80", "Оплата безконтактною карткою (**** 4821)", "Діє стандартне повернення протягом 30 днів"] },
  ru: { trapType: "Договор услуг (Демо)", trapSummary: "14-дневный триал автоматически переходит в годовую подписку $149/мес, если не отменить заказным письмом за 10 дней.", trapPoints: ["Пробный платёж: $1.00 на 14 дней", "Автопродление фиксирует обязательства на 12 месяцев", "Штраф за досрочное расторжение — 50% остатка"], trapFlags: ["Скрытое автопродление в п. 9.4 ($149/мес)", "Отмена принимается только бумажным заказным письмом"], safeType: "Розничный чек (Демо)", safeSummary: "Стандартный продуктовый чек. Позиции, налог и итоговая сумма сходятся точно.", safePoints: ["3 товара проверено: $39.63 + налог 8% ($3.17) = $42.80", "Оплата бесконтактной картой (**** 4821)", "Действует стандартный возврат в течение 30 дней"] },
  pl: { trapType: "Umowa o usługi (Demo)", trapSummary: "14-dniowy okres próbny zmienia się w roczny plan $149/mies., jeśli nie wypowiesz go listem poleconym 10 dni wcześniej.", trapPoints: ["Opłata próbna: $1.00 za 14 dni", "Automatyczne odnowienie wiąże na 12 miesięcy", "Opłata za wcześniejsze zerwanie to 50% salda"], trapFlags: ["Ukryta klauzula odnowienia w pkt 9.4 ($149/mies.)", "Anulowanie wyłącznie listem poleconym"], safeType: "Paragon sklepowy (Demo)", safeSummary: "Standardowy paragon. Pozycje, podatek i kwota końcowa zgadzają się co do centa.", safePoints: ["3 pozycje: $39.63 + 8% podatku ($3.17) = $42.80", "Płatność zbliżeniowa kartą (**** 4821)", "Standardowy 30-dniowy termin zwrotu"] },
  de: { trapType: "Dienstleistungsvertrag (Demo)", trapSummary: "14-tägige Testphase wird automatisch zu einem $149/Monat-Jahresabo, sofern nicht 10 Tage vorher per Einschreiben gekündigt.", trapPoints: ["Startgebühr: $1.00 für 14 Tage", "Automatische Verlängerung bindet für 12 Monate", "Vorfälligkeitsentschädigung beträgt 50% des Restbetrags"], trapFlags: ["Versteckte Verlängerungsklausel in § 9.4 ($149/Monat)", "Kündigung nur per physischem Einschreiben möglich"], safeType: "Kassenbon (Demo)", safeSummary: "Standard-Einkaufsbeleg. Einzelposten, Steuerberechnung und Endbetrag stimmen exakt überein.", safePoints: ["3 Artikel geprüft: $39.63 + 8% Steuer ($3.17) = $42.80", "Kontaktlos per Karte bezahlt (**** 4821)", "30 Tage reguläres Rückgaberecht"] },
  fr: { trapType: "Contrat de service (Démo)", trapSummary: "L'essai de 14 jours devient un abonnement annuel à $149/mois sauf résiliation par courrier recommandé 10 jours avant.", trapPoints: ["Frais d'essai initial : $1.00 pour 14 jours", "Renouvellement automatique engageant sur 12 mois", "Frais de résiliation anticipée de 50% du solde"], trapFlags: ["Clause de renouvellement caché art. 9.4 ($149/mois)", "Résiliation acceptée uniquement par lettre recommandée"], safeType: "Ticket de caisse (Démo)", safeSummary: "Ticket standard. Les articles, le calcul des taxes et le montant final correspondent exactement.", safePoints: ["3 articles vérifiés : $39.63 + 8% taxe ($3.17) = $42.80", "Payé par carte sans contact (**** 4821)", "Politique de retour standard de 30 jours"] },
  es: { trapType: "Contrato de servicio (Demo)", trapSummary: "La prueba de 14 días pasa automáticamente a un plan anual de $149/mes si no se cancela por correo certificado 10 días antes.", trapPoints: ["Cargo inicial de prueba: $1.00 por 14 días", "Renovación automática obliga a 12 meses", "Penalización por cancelación anticipada del 50%"], trapFlags: ["Cláusula oculta de renovación en sec. 9.4 ($149/mes)", "Cancelación solo mediante carta física certificada"], safeType: "Recibo de compra (Demo)", safeSummary: "Recibo estándar. Los artículos, el impuesto y el importe final pagado coinciden con exactitud.", safePoints: ["3 artículos verificados: $39.63 + 8% imp. ($3.17) = $42.80", "Pagado con tarjeta sin contacto (**** 4821)", "Política estándar de devolución de 30 días"] },
  it: { trapType: "Contratto di servizio (Demo)", trapSummary: "La prova di 14 giorni diventa un piano annuale da $149/mese salvo disdetta via raccomandata 10 giorni prima.", trapPoints: ["Costo iniziale prova: $1.00 per 14 giorni", "Rinnovo automatico vincolante per 12 mesi", "Penale di recesso anticipato pari al 50% del saldo"], trapFlags: ["Clausola rinnovo nascosta sez. 9.4 ($149/mese)", "Disdetta accettata solo tramite raccomandata cartacea"], safeType: "Scontrino fiscale (Demo)", safeSummary: "Scontrino standard. Voci, calcolo IVA e importo finale pagato corrispondono perfettamente.", safePoints: ["3 articoli verificati: $39.63 + 8% imposta ($3.17) = $42.80", "Pagato con carta contactless (**** 4821)", "Reso standard entro 30 giorni applicabile"] },
  ja: { trapType: "サービス利用契約（デモ）", trapSummary: "14日間の無料体験後、10日前までに書留郵便で解約しない限り月額$149の年間契約へ自動移行します。", trapPoints: ["初回トライアル料金：14日間 $1.00", "自動更新により12ヶ月間の契約拘束が発生", "中途解約違約金は残債の50%"], trapFlags: ["第9.4条に隠れた自動更新条項（月額$149）", "解約手続きは書留郵便での書面送付のみ受付"], safeType: "小売レシート（デモ）", safeSummary: "標準的なスーパーのレシートです。明細、税額計算、最終支払額はすべて正確に一致しています。", safePoints: ["3点確認済：小計 $39.63 + 税8% ($3.17) = $42.80", "タッチ決済カードにて支払い済（**** 4821）", "30日間の標準返品ポリシーが適用されます"] },
  zh: { trapType: "服务合同（演示）", trapSummary: "14天试用期满后将自动转为$149/月的年度订阅，除非提前10天通过挂号信书面取消。", trapPoints: ["初始试用费用：14天仅需 $1.00", "自动续费将锁定12个月合约期", "提前解约违约金高达剩余金额的50%"], trapFlags: ["第9.4条隐藏自动续费条款（$149/月）", "仅接受实体挂号信件办理取消手续"], safeType: "零售购物小票（演示）", safeSummary: "标准商超小票。商品明细、税费计算及最终实付金额完全一致。", safePoints: ["已核验3件商品：$39.63 + 8%税费 ($3.17) = $42.80", "非接触式银行卡支付（**** 4821）", "适用30天标准退换货政策"] },
  ko: { trapType: "서비스 이용 계약서 (데모)", trapSummary: "14일 체험 후 10일 전까지 등기우편으로 해지하지 않으면 월 $149 연간 요금제로 자동 전환됩니다.", trapPoints: ["초기 체험 요금: 14일간 $1.00", "자동 갱신 시 12개월 약정 의무 발생", "중도 해지 위약금은 잔여 금액의 50%"], trapFlags: ["제9.4조 숨겨진 자동 갱신 조항 (월 $149)", "해지 신청은 실물 등기우편으로만 접수 가능"], safeType: "소매점 영수증 (데모)", safeSummary: "일반 마트 영수증입니다. 품목별 금액, 세금 계산 및 최종 결제 금액이 정확히 일치합니다.", safePoints: ["3개 품목 확인: $39.63 + 세금 8% ($3.17) = $42.80", "비접촉 카드로 결제 완료 (**** 4821)", "30일 표준 반품 정책이 적용됩니다"] },
  th: { trapType: "สัญญาบริการ (ตัวอย่าง)", trapSummary: "ทดลองใช้ 14 วันจะเปลี่ยนเป็นแพ็กเกจรายปี $149/เดือน อัตโนมัติ หากไม่ยกเลิกทางจดหมายลงทะเบียนล่วงหน้า 10 วัน", trapPoints: ["ค่าทดลองใช้เริ่มต้น: $1.00 สำหรับ 14 วัน", "การต่ออายุอัตโนมัติผูกมัดสัญญา 12 เดือน", "ค่ายกเลิกก่อนกำหนดเท่ากับ 50% ของยอดคงเหลือ"], trapFlags: ["ข้อกำหนดต่ออายุอัตโนมัติแฝงในข้อ 9.4 ($149/เดือน)", "รับแจ้งยกเลิกผ่านจดหมายลงทะเบียนตัวจริงเท่านั้น"], safeType: "ใบเสร็จรับเงิน (ตัวอย่าง)", safeSummary: "ใบเสร็จร้านค้าทั่วไป รายการสินค้า การคำนวณภาษี และยอดชำระสุทธิตรงกันอย่างถูกต้อง", safePoints: ["ตรวจสอบ 3 รายการ: $39.63 + ภาษี 8% ($3.17) = $42.80", "ชำระด้วยบัตรไร้สัมผัส (**** 4821)", "อยู่ภายใต้นโยบายคืนสินค้ามาตรฐาน 30 วัน"] },
};

export function getDemoCopy(lang: LangCode): DemoCopy {
  return DEMO_COPY[lang] || DEMO_COPY.en;
}
