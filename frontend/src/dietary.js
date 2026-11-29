import { Leaf, Sprout, Milk, Wheat, Dumbbell, Carrot, Egg } from "lucide-react";

export const PREFS = [
  { id: "vegetarian", label: "Vegetarian", hint: "No meat or fish", icon: Leaf },
  { id: "vegan", label: "Vegan", hint: "No animal products", icon: Sprout },
  { id: "dairy-free", label: "Dairy-free", hint: "No milk, cheese or butter", icon: Milk },
  { id: "gluten-free", label: "Gluten-free", hint: "No wheat, barley or rye", icon: Wheat },
  { id: "high-protein", label: "High-protein", hint: "Protein-rich meals", icon: Dumbbell },
  { id: "low-carb", label: "Low-carb", hint: "Fewer starches and sugars", icon: Carrot },
  { id: "egg-free", label: "Egg-free", hint: "No eggs", icon: Egg },
];
export const PREF_IDS = PREFS.map((p) => p.id);
export const prefLabel = (id) => PREFS.find((p) => p.id === id)?.label || id;

// Vegan already covers these.
export const IMPLIED = { vegan: ["vegetarian", "dairy-free", "egg-free"] };

export const cleanPrefs = (list) =>
  Array.isArray(list) ? [...new Set(list.filter((p) => PREF_IDS.includes(p)))] : [];

export function effectivePrefs(list) {
  const set = new Set(cleanPrefs(list));
  [...set].forEach((p) => (IMPLIED[p] || []).forEach((x) => set.add(x)));
  return [...set];
}

// Used to tell whether generated recipes still match the current preferences.
export const prefsKey = (list) => effectivePrefs(list).sort().join(",");
