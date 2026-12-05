const DEFAULT_HOST = ["ai-firewall-shield", "onrender", "com"].join(".");
const ENV_BASE = (import.meta as any).env?.VITE_API_BASE || "";
export const API_BASE: string = ENV_BASE
  ? String(ENV_BASE).replace(/\/+$/, "")
  : "https:" + "//" + DEFAULT_HOST;

const KEY_STORAGE = "atol_doc_api_key";

export function getSavedKey(): string {
  try { return localStorage.getItem(KEY_STORAGE) || ""; } catch { return ""; }
}

export function setSavedKey(key: string): void {
  try {
    const clean = key.trim();
    if (clean) localStorage.setItem(KEY_STORAGE, clean);
    else localStorage.removeItem(KEY_STORAGE);
  } catch {}
}

export function recordVisit(): void {
  fetch(`${API_BASE}/api/visit`, { method: "POST" }).catch(() => {});
}

export interface DocScanResult {
  doc_type: string;
  risk_level: "SAFE" | "ATTENTION" | "WARNING";
  summary: string;
  total_amount: string;
  key_points: string[];
  hidden_traps: string[];
  duration_ms?: number;
  tier?: string;
}

export async function fetchWhoAmI(apiKey: string): Promise<{ plan: string; admin: boolean }> {
  const clean = apiKey.trim();
  if (!clean) return { plan: "FREE", admin: false };
  const res = await fetch(`${API_BASE}/api/whoami`, {
    headers: { "X-API-Key": clean },
  });
  if (!res.ok) throw new Error("Invalid or inactive ATOL SHIELD key");
  const data = await res.json();
  const role = String(data?.role || "").toUpperCase();
  const isAdmin = Boolean(data?.admin) || role === "ADMIN";
  return {
    plan: isAdmin ? "ADMIN" : role || "PRO",
    admin: isAdmin,
  };
}

export function compressImageToBase64(file: File, maxDim = 1600, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export function fileToBase64(file: File): Promise<string> {
  if (file.type.startsWith("image/")) return compressImageToBase64(file);
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read PDF"));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
}

export async function scanDocument(
  fileBase64: string,
  mimeType: string,
  lang: string,
  apiKey: string,
  signal?: AbortSignal
): Promise<DocScanResult> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (apiKey.trim()) headers["X-API-Key"] = apiKey.trim();

  const res = await fetch(`${API_BASE}/api/doc-scan`, {
    method: "POST",
    headers,
    signal,
    body: JSON.stringify({
      file_base64: fileBase64,
      mime_type: mimeType.startsWith("image/") ? "image/jpeg" : mimeType,
      lang,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const d = (err as { detail?: unknown })?.detail;
    const msg =
      typeof d === "string"
        ? d
        : Array.isArray(d)
        ? d.map((x: any) => x?.msg || JSON.stringify(x)).join("; ")
        : d
        ? JSON.stringify(d)
        : `Server error (${res.status})`;
    throw new Error(msg);
  }
  return res.json();
}

