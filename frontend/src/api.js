async function request(url, options) {
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    throw new Error("Cannot reach the SafeBite backend. Make sure the backend is running (npm.cmd start in the backend folder).");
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
