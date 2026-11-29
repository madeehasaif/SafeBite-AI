// Small, dependency-free helpers shared by the backend modules.

export const str = (x, d = "") => (typeof x === "string" && x.trim() ? x.trim() : d);
export const strArr = (x) =>
  Array.isArray(x) ? x.filter((s) => typeof s === "string" && s.trim()).map((s) => s.trim()) : [];

// Keeps letters, numbers and a few harmless symbols so user text cannot smuggle odd characters into prompts.
export function cleanText(x, max = 80) {
  if (typeof x !== "string") return "";
  return x.replace(/[^\p{L}\p{N}\s\-'’.,()&/%+]/gu, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

export function cleanList(arr, { maxItems = 25, maxLen = 40 } = {}) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  const out = [];
  for (const a of arr) {
    const t = cleanText(a, maxLen);
    const k = t.toLowerCase();
    if (t && !seen.has(k)) {
      seen.add(k);
      out.push(t);
    }
    if (out.length >= maxItems) break;
  }
  return out;
}

// True when the user describes an ingredient as spoiled / mouldy / expired etc.
const SPOILED_WORDS =
  /\b(spoil(?:ed|t)|mou?ldy|mou?ld|rotten|rotting|rotted|expired|slimy|gone (?:off|bad)|past (?:its |the )?(?:date|expiry)|smelly|putrid)\b/i;
export const looksSpoiled = (text) => SPOILED_WORDS.test(String(text || ""));
