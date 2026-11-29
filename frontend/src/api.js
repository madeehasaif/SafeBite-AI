// Empty while developing (Vite forwards /api to your local backend). When deployed, set VITE_API_URL to the backend's address.
const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function request(url, options) {
  let res;
  try {
    res = await fetch(API_BASE + url, options);
  } catch {
    throw new Error("Cannot reach the SafeBite backend. The server may be waking up (this can take about a minute on free hosting) - please try again shortly.");
  }
  let data = null;
  try { data = await res.json(); } catch { /* ignore */ }
  if (!res.ok) {
    const err = new Error(data?.error || "Something went wrong. Please try again.");
    err.code = data?.code;
    throw err;
  }
  return data;
}

const postJSON = (url, body) =>
  request(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export function analyzeFood(file) {
  const form = new FormData();
  form.append("image", file);
  return request("/api/analyze", { method: "POST", body: form });
}

export const fetchRecipes = (analysis, preferences = []) => postJSON("/api/recipes", { analysis, preferences });
export const fetchCookRecipes = (ingredients, preferences = []) => postJSON("/api/cook", { ingredients, preferences });
export const fetchSubstitutes = (recipe, ingredient, reason, preferences = []) =>
  postJSON("/api/substitute", {
    recipe: { name: recipe.name, ingredients: recipe.ingredients, steps: recipe.steps },
    ingredient, reason, preferences,
  });
export const sendChat = (messages, context, preferences = []) => postJSON("/api/chat", { messages, context, preferences });
