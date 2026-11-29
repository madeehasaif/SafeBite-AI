// Dietary preference rules. Pure functions (no dependencies) so they are easy to test.
// Gemini is told to follow the preferences, and this module double-checks its answer.

export const PREFERENCES = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  "dairy-free": "Dairy-free",
  "gluten-free": "Gluten-free",
  "high-protein": "High-protein",
  "low-carb": "Low-carb",
  "egg-free": "Egg-free",
};

// Vegan automatically covers these.
const IMPLIES = { vegan: ["vegetarian", "dairy-free", "egg-free"] };

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

export function cleanPreferences(input) {
  const arr = Array.isArray(input) ? input : [];
  return [...new Set(arr.filter((p) => typeof p === "string" && has(PREFERENCES, p)))];
}

export function effectivePreferences(input) {
  const set = new Set(cleanPreferences(input));
  for (const p of [...set]) (IMPLIES[p] || []).forEach((x) => set.add(x));
  return [...set];
}

export const preferenceLabels = (input) => cleanPreferences(input).map((p) => PREFERENCES[p]);

export function prefsKey(input) {
  return effectivePreferences(input).sort().join(",");
}

/* ---------- ingredient word lists ---------- */

const MEAT_FISH = [
  "chicken", "beef", "pork", "lamb", "mutton", "goat", "veal", "venison", "turkey", "duck", "bacon", "hams?",
  "sausages?", "salami", "pepperoni", "chorizo", "prosciutto", "pancetta", "steaks?", "meats?", "meatballs?",
  "kebabs?", "liver", "hot ?dogs?", "fish", "salmon", "tuna", "cod", "tilapia", "sardines?", "anchov(?:y|ies)",
  "mackerel", "trout", "haddock", "prawns?", "shrimps?", "crabs?", "lobsters?", "squid", "calamari", "octopus",
  "mussels?", "clams?", "oysters?", "scallops?", "gelatin(?:e)?", "lard", "tallow", "suet", "worcestershire",
  "bone broth", "poultry",
];

const DAIRY = [
  "milk", "cheese", "butter", "ghee", "cream", "yogh?urt", "curds?", "paneer", "whey", "casein", "buttermilk",
  "mozzarella", "parmesan", "cheddar", "feta", "ricotta", "mascarpone", "gouda", "brie", "halloumi", "khoya",
  "mawa", "kefir", "custard", "lactose", "half and half", "cr[eè]me fra[iî]che", "dairy",
];

const EGGS = ["eggs?", "mayonnaise", "mayo", "meringue", "aioli", "eggnog", "hollandaise", "custard", "albumen"];

const GLUTEN = [
  "wheat", "flour", "bread", "breadcrumbs?", "bread crumbs?", "panko", "pasta", "spaghetti", "macaroni", "penne",
  "fusilli", "farfalle", "tagliatelle", "linguine", "fettuccine", "lasagn[ae]", "ravioli", "noodles?", "ramen",
  "udon", "soba", "vermicelli", "semiya", "couscous", "semolina", "suji", "sooji", "rava", "bulgur", "barley", "rye",
  "spelt", "farro", "freekeh", "kamut", "triticale", "seitan", "soy sauce", "teriyaki", "beer", "malt", "tortillas?",
  "pita", "naan", "rotis?", "chapatt?is?", "parathas?", "puri", "bhatura", "kulcha", "atta", "maida", "crackers?",
  "biscuits?", "cookies?", "cakes?", "pastry", "croissants?", "buns?", "baguette", "sourdough", "toast", "croutons?",
  "orzo", "gnocchi", "dough", "oats?", "oatmeal", "muesli", "granola", "pizza",
];

const LOW_CARB_BAD = [
  "rice", "pasta", "spaghetti", "macaroni", "penne", "fusilli", "lasagn[ae]", "noodles?", "ramen", "udon", "bread",
  "toast", "buns?", "rotis?", "chapatt?is?", "naan", "parathas?", "puri", "tortillas?", "pita", "potato(?:es)?",
  "fries", "sugar", "honey", "jaggery", "syrup", "molasses", "flour", "oats?", "oatmeal", "granola", "muesli",
  "quinoa", "couscous", "bulgur", "barley", "millet", "cereal", "poha", "semolina", "sooji", "rava",
];

const PROTEIN = [
  "chicken", "beef", "pork", "lamb", "mutton", "turkey", "duck", "bacon", "hams?", "sausages?", "fish", "salmon",
  "tuna", "cod", "tilapia", "sardines?", "prawns?", "shrimps?", "crabs?", "eggs?", "paneer", "cheese", "yogh?urt",
  "curd", "tofu", "tempeh", "seitan", "lentils?", "dal", "dhal", "chickpeas?", "chana", "beans?", "rajma",
  "edamame", "soya chunks?", "soy chunks?", "nutri ?nuggets?", "quinoa", "protein powder", "whey", "moong", "urad",
  "toor", "steaks?", "meats?",
];

const alt = (list) => new RegExp(`\\b(?:${list.join("|")})\\b`, "i");

// Phrases that LOOK like a violation but are actually fine (removed before checking).
const PLANT_MILKS = "(?:coconut|almond|oat|soy|soya|rice|cashew|hemp|pea|nut|macadamia|plant|plant[- ]based|dairy[- ]free|vegan|non[- ]dairy)";

const RULES = {
  vegetarian: {
    bad: alt(MEAT_FISH),
    safe: [
      /\b(?:vegan|vegetarian|plant[- ]?based|veggie|meat[- ]?free|meatless|mock|faux|imitation)\s+\w+(?:\s+(?:sausages?|patty|patties|burgers?|nuggets?|broth|stock|mince|strips|slices))?/g,
      /\bmeat[- ]?free\b/g,
      /\b(?:fish|oyster)[- ]?free\b/g,
    ],
  },
  vegan: {
    bad: alt(["honey", "bee pollen", "royal jelly", "beeswax"]),
    safe: [/\b(?:vegan|plant[- ]?based)\s+honey\b/g],
  },
  "dairy-free": {
    bad: alt(DAIRY),
    safe: [
      new RegExp(`\\b${PLANT_MILKS}\\s+(?:milk|cream|yogh?urt|cheese|butter|ghee|creamer|whipped cream)\\b`, "g"),
      /\bcream of tartar\b/g,
      /\b(?:peanut|almond|cashew|nut|seed|sunflower|cocoa|cacao|shea|apple|soy|coconut)\s+butter\b/g,
      /\bbutter\s+(?:beans?|lettuce|squash)\b/g,
      /\b(?:dairy[- ]?free|non[- ]?dairy|vegan)\s+\w+(?:\s+(?:cheese|butter|milk|cream|yogh?urt))?/g,
    ],
  },
  "egg-free": {
    bad: alt(EGGS),
    safe: [
      /\begg[- ]?free\b/g,
      /\b(?:flax|chia|vegan|plant[- ]?based|aquafaba|tofu|just)\s+eggs?\b/g,
      /\begg\s+(?:replacer|replacement|substitute|alternative)\b/g,
      /\bvegan\s+mayo(?:nnaise)?\b/g,
    ],
  },
  "gluten-free": {
    bad: alt(GLUTEN),
    safe: [
      /\bgluten[- ]?free\s+\w+(?:\s+\w+)?/g,
      /\b(?:rice|almond|coconut|chickpea|gram|besan|corn|tapioca|potato|buckwheat|sorghum|jowar|ragi|bajra|millet|arrowroot|lentil|nut|quinoa|teff|cassava|amaranth|banana|cauliflower|water chestnut|singhara|kuttu|rajgira)\s+flour\b/g,
      /\b(?:corn|rice|glass|bean thread|cellophane|konjac|shirataki|sweet potato|mung bean)\s+(?:noodles?|vermicelli|pasta)\b/g,
      /\b(?:corn|rice|jowar|ragi|bajra|almond|coconut|cassava)\s+(?:tortillas?|wraps?|rotis?|bread|pasta|crackers?|chapatt?is?)\b/g,
      /\btamari\b/g,
    ],
  },
  "low-carb": {
    bad: alt(LOW_CARB_BAD),
    safe: [
      /\b(?:cauliflower|broccoli|konjac|shirataki|cabbage)\s+rice\b/g,
      /\b(?:zucchini|courgette|kelp|shirataki|konjac|cucumber|squash|tofu|palmini|hearts of palm)\s+(?:noodles?|pasta|spaghetti)\b/g,
      /\bzoodles?\b/g,
      /\bspaghetti\s+squash\b/g,
      /\b(?:almond|coconut|flax(?:seed)?|lupin|psyllium|sesame)\s+flour\b/g,
      /\b(?:low[- ]?carb|keto)\s+\w+/g,
      /\bsugar[- ]?free\b/g,
      /\bno[- ]?sugar\b/g,
      /\bsugar\s+(?:snap|substitute)\b/g,
      /\bcloud bread\b/g,
      /\brice\s+(?:vinegar|wine vinegar)\b/g,
      /\blettuce\s+wraps?\b/g,
    ],
  },
};

const norm = (t) => String(t || "").toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ").trim();

function labelFor(pref, selected) {
  if (selected.includes(pref)) return PREFERENCES[pref];
  const parent = selected.find((s) => (IMPLIES[s] || []).includes(pref));
  return PREFERENCES[parent || pref];
}

/** Returns [{pref, label, term}] describing every selected preference that `text` breaks. */
export function findViolations(text, preferences) {
  const selected = cleanPreferences(preferences);
  const effective = effectivePreferences(selected);
  const t = norm(text);
  if (!t) return [];
  const out = [];
  for (const pref of effective) {
    const rule = RULES[pref];
    if (!rule) continue;
    let clean = t;
    for (const re of rule.safe) clean = clean.replace(re, " ");
    const m = clean.match(rule.bad);
    if (m) out.push({ pref, label: labelFor(pref, selected), term: m[0] });
  }
  return out;
}

const PROTEIN_RE = alt(PROTEIN);
export function isProteinSource(text) {
  const t = norm(text).replace(/\begg[- ]?free\b/g, " ").replace(/\b(?:green|french|string|runner) beans?\b/g, " ");
  return PROTEIN_RE.test(t);
}

/** Checks a recipe's name and ingredients. Returns a list of problems (empty = compliant). */
export function recipeViolations(recipe, preferences) {
  const eff = effectivePreferences(preferences);
  const problems = [];
  const parts = [{ text: recipe?.name || "", where: "name" }];
  for (const i of recipe?.ingredients || []) parts.push({ text: i?.item || "", where: "ingredient" });
  for (const p of parts) {
    for (const v of findViolations(p.text, preferences)) problems.push({ ...v, ingredient: p.text, where: p.where });
  }
  if (eff.includes("high-protein")) {
    const hasProtein = (recipe?.ingredients || []).some((i) => isProteinSource(i?.item));
    if (!hasProtein) problems.push({ pref: "high-protein", label: PREFERENCES["high-protein"], term: "", ingredient: "", where: "recipe", missingProtein: true });
  }
  return problems;
}

/** Splits an ingredient list into usable ones and ones that break the preferences. */
export function filterIngredients(list, preferences) {
  const allowed = [];
  const removed = [];
  for (const item of list || []) {
    const v = findViolations(item, preferences);
    if (v.length) removed.push({ item, labels: [...new Set(v.map((x) => x.label))] });
    else allowed.push(item);
  }
  return { allowed, removed };
}

export const describeRemoved = (removed) =>
  removed.map((r) => `${r.item} (not ${r.labels.join(" / ")})`).join(", ");

export function describeProblems(problems) {
  return problems
    .map((p) =>
      p.missingProtein
        ? "the recipe has no substantial protein source (High-protein was requested)"
        : `${p.where === "name" ? "the recipe name" : `ingredient "${p.ingredient}"`} is not ${p.label}`
    )
    .join("; ");
}

/** The rules written for the AI prompt. */
const PROMPT_RULES = {
  vegetarian: "No meat, poultry, fish, seafood, gelatin, lard or animal-based stock/broth.",
  vegan: "No animal products at all: no meat, fish, dairy, eggs, honey or gelatin.",
  "dairy-free": "No milk, cheese, butter, ghee, cream, yogurt, paneer or any other dairy.",
  "gluten-free": "No wheat, barley, rye, regular oats, flour, bread, pasta, noodles, couscous, semolina, regular soy sauce or other gluten-containing ingredients. Use naturally gluten-free alternatives (rice, potatoes, corn, quinoa, tamari, rice flour).",
  "high-protein": "Every recipe must be built around a substantial protein source (for example eggs, legumes, tofu, paneer, fish or meat, as allowed by the other rules).",
  "low-carb": "Avoid rice, pasta, noodles, bread, potatoes, sugar, honey, flour and other starchy or sugary ingredients. Use vegetables, proteins and healthy fats; use low-carb swaps like cauliflower rice or zucchini noodles.",
  "egg-free": "No eggs, mayonnaise or egg-containing products.",
};

export function promptRules(preferences) {
  const eff = effectivePreferences(preferences);
  if (!eff.length) return "";
  return `DIETARY RULES (strict - every ingredient of every recipe must comply):\n${eff.map((p) => `- ${PREFERENCES[p]}: ${PROMPT_RULES[p]}`).join("\n")}`;
}
