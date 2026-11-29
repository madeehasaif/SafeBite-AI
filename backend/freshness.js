// Turns Gemini's raw image-analysis JSON into a consistent, safe result.
// The AI does the visual assessment; this module only enforces consistency so that
// the Freshness card, the Spoilage card, the status badge and the safety warning never contradict each other.
import { str, strArr } from "./sanitize.js";

export const UNABLE_MESSAGE = "Unable to assess freshness from this image. Please upload a clearer picture.";
export const NO_SPOILAGE_MESSAGE = "No clear visible signs of spoilage detected.";

export const STATUSES = ["appears_fresh", "minor_concerns", "significant_deterioration", "cannot_assess"];
const TONES = ["positive", "neutral", "concern"];
const CONFIDENCE = ["high", "medium", "low"];

// A visual check can never prove that food is safe, so sentences that claim it are removed.
const SAFETY_CLAIM =
  /\b(?:safe to (?:eat|consume)|safe for consumption|is safe|are safe|100% safe|guaranteed|perfectly safe|fit to eat|good to eat|okay to eat|ok to eat)\b/i;
const NEGATION = /\b(?:not|no|never|cannot|can't|can not|doesn't|does not|unsafe|isn't|aren't)\b/i;

function stripClaims(text) {
  if (!text) return "";
  return text
    .split(/(?<=[.!?])\s+/)
    .filter((s) => !(SAFETY_CLAIM.test(s) && !NEGATION.test(s)))
    .join(" ")
    .trim();
}

// Advice that must never appear next to a spoilage warning.
const RISKY_ADVICE =
  /\b(?:safe after cooking|cooking (?:will |would |can )?(?:kill|destroy|remove|make|makes|fix)|fine to eat|okay to eat|ok to eat|still (?:safe|edible)|can (?:still )?(?:be )?eaten|cut (?:off|away)|trim (?:off|away)|scrape off)\b/i;

const NOT_EAT = /\b(?:do not|don't|should not|shouldn't|must not|never)\s+(?:\w+\s+)?(?:eat|eaten|consume|consumed|use|used)\b|\bdiscard\b|\bthrow (?:it |this )?(?:away|out)\b/i;
const GUARANTEE = /\b(?:cannot|can't|can not|not a|no)\s+(?:\w+\s+)?(?:guarantee|guaranteed)\b|does not guarantee|doesn't guarantee|not guarantee/i;

function parseObservations(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const o of raw) {
    let text;
    let tone;
    if (typeof o === "string") {
      text = o;
      tone = "neutral";
    } else if (o && typeof o === "object") {
      text = o.observation ?? o.text;
      tone = o.tone ?? o.sentiment;
    }
    text = stripClaims(str(text)).slice(0, 260);
    if (!text) continue;
    tone = TONES.includes(tone) ? tone : "neutral";
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ text, tone });
  }
  return out.slice(0, 6);
}

const NONE_LIKE = /^(?:none|nothing|n\/a|no (?:visible )?(?:signs?|spoilage|mou?ld)[^.]*)\.?$/i;

export function normalizeFreshness(data) {
  const aiStatus = STATUSES.includes(data?.freshnessStatus) ? data.freshnessStatus : null;
  let signs = strArr(data?.spoilageSigns).map(stripClaims).filter((s) => s && !NONE_LIKE.test(s));
  let obs = parseObservations(data?.freshnessObservations);
  let summary = stripClaims(str(data?.freshnessSummary));
  const note = str(data?.assessmentNote);
  const confidence = CONFIDENCE.includes(data?.assessmentConfidence) ? data.assessmentConfidence : "medium";
  let suspected = data?.spoilageSuspected === true || signs.length > 0;
  const hasConcern = obs.some((o) => o.tone === "concern");

  // 1. Work out a status if the AI did not give a usable one (never default to "fresh" without evidence).
  let status = aiStatus;
  if (!status) {
    if (suspected) status = "significant_deterioration";
    else if (hasConcern) status = "minor_concerns";
    else if (summary || obs.length) status = "appears_fresh";
    else status = "cannot_assess";
  }

  // 2. If fields disagree, take the more cautious reading.
  if ((suspected || hasConcern) && (status === "appears_fresh" || status === "cannot_assess")) status = "minor_concerns";
  if (status === "significant_deterioration") suspected = true;

  // 3. A low-confidence assessment can't support a "looks fresh" claim.
  if (status === "appears_fresh" && confidence === "low") status = "cannot_assess";

  // 4. Nothing was actually described -> we cannot claim anything.
  if ((status === "appears_fresh" || status === "minor_concerns") && !summary && obs.length === 0 && signs.length === 0)
    status = "cannot_assess";

  if (status === "cannot_assess") {
    return {
      freshnessStatus: status,
      freshnessSummary: UNABLE_MESSAGE,
      freshnessObservations: [],
      spoilageSigns: [],
      spoilageSuspected: false,
      assessmentNote: note,
      assessmentConfidence: confidence,
    };
  }

  // No green ticks on food that shows significant deterioration.
  if (status === "significant_deterioration") obs = obs.map((o) => (o.tone === "positive" ? { ...o, tone: "neutral" } : o));
  if (status === "appears_fresh") signs = [];

  return {
    freshnessStatus: status,
    freshnessSummary: summary,
    freshnessObservations: obs,
    spoilageSigns: signs,
    spoilageSuspected: suspected,
    assessmentNote: note,
    assessmentConfidence: confidence,
  };
}

export function buildSafetyWarning({ status, suspected, modelWarning }) {
  let w = stripClaims(str(modelWarning));

  if (status === "cannot_assess")
    return "Freshness could not be assessed from this image, so please don't rely on this result for food safety. Upload a clearer picture, check use-by dates, smell and texture yourself, and when in doubt, throw it out.";

  if (suspected || status === "significant_deterioration") {
    if (RISKY_ADVICE.test(w)) w = "";
    let t = w && NOT_EAT.test(w) ? w : `Possible spoilage was detected. Do not eat this food - discard it safely.${w ? " " + w : ""}`;
    if (!/cook/i.test(t)) t += " Cooking does not make spoiled food safe.";
    return t;
  }

  let t = w || "";
  if (!GUARANTEE.test(t)) t = `${t} Visual checks cannot guarantee that food is fresh or safe to eat.`.trim();
  if (status === "minor_concerns" && !/in doubt|throw it out/i.test(t))
    t += " Check the smell and texture before using it, and when in doubt, throw it out.";
  return t;
}

export function normalizeAnalysis(data) {
  const f = normalizeFreshness(data);
  const ingredients = strArr(data?.ingredients);
  const result = {
    foodName: str(data?.foodName),
    description: str(data?.description),
    ingredients,
    ...f,
    storageTips: strArr(data?.storageTips),
    freshIngredients: strArr(data?.freshIngredients),
    confidence: str(data?.confidence, "medium"),
  };
  result.safetyWarning = buildSafetyWarning({
    status: result.freshnessStatus,
    suspected: result.spoilageSuspected,
    modelWarning: data?.safetyWarning,
  });
  if (result.spoilageSuspected) {
    const bad = result.foodName.toLowerCase();
    result.freshIngredients = result.freshIngredients.filter(
      (i) => !bad.includes(i.toLowerCase()) && !i.toLowerCase().includes(bad)
    );
  } else if (result.freshIngredients.length === 0) {
    result.freshIngredients = ingredients;
  }
  return result;
}
