import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loadJSON, saveJSON } from "./storage.js";
import { cleanPrefs, prefsKey as makePrefsKey } from "./dietary.js";

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const PREF_KEY = "safebite.preferences.v1";
const FAV_KEY = "safebite.favourites.v1";

// Only keep well-formed recipes from localStorage.
const validRecipe = (r) =>
  r && typeof r.id === "string" && typeof r.name === "string" && Array.isArray(r.ingredients) && Array.isArray(r.steps);
const loadFavourites = () => {
  const list = loadJSON(FAV_KEY, []);
  return Array.isArray(list) ? list.filter(validRecipe).map((r) => ({ ...r, tips: Array.isArray(r.tips) ? r.tips : [] })) : [];
};

export function AppProvider({ children }) {
  // ---- food photo analysis (existing) ----
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [recipeMessage, setRecipeMessage] = useState("");
  const [recipeNotes, setRecipeNotes] = useState([]);
  const [recipesPrefsKey, setRecipesPrefsKey] = useState("");
  const [recipesDeclined, setRecipesDeclined] = useState(false);

  // ---- What Can I Cook? ----
  const [cookIngredients, setCookIngredients] = useState([]);
  const [cook, setCook] = useState({ recipes: [], notes: [], message: "", prefsKey: "", signature: "" });

  // ---- chat ----
  const [chatOpen, setChatOpen] = useState(false);
  const [chatSeed, setChatSeed] = useState({ text: "", nonce: 0 });
  const [chatContext, setChatContext] = useState(null);

  // ---- dietary preferences (localStorage) ----
  const [preferences, setPreferencesState] = useState(() => cleanPrefs(loadJSON(PREF_KEY, [])));
  const setPreferences = useCallback((next) => {
    const clean = cleanPrefs(next);
    setPreferencesState(clean);
    saveJSON(PREF_KEY, clean);
  }, []);
  const prefsKey = useMemo(() => makePrefsKey(preferences), [preferences]);

  // ---- favourites (localStorage) ----
  const [favourites, setFavourites] = useState(loadFavourites);
  useEffect(() => { saveJSON(FAV_KEY, favourites); }, [favourites]);
  useEffect(() => {
    // keep several open tabs in sync
    const onStorage = (e) => {
      if (e.key === FAV_KEY) setFavourites(loadFavourites());
      if (e.key === PREF_KEY) setPreferencesState(cleanPrefs(loadJSON(PREF_KEY, [])));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const isFavourite = useCallback((id) => favourites.some((f) => f.id === id), [favourites]);
  const toggleFavourite = useCallback((recipe) => {
    if (!validRecipe(recipe)) return;
    setFavourites((prev) =>
      prev.some((f) => f.id === recipe.id)
        ? prev.filter((f) => f.id !== recipe.id)
        : [{ ...recipe, tips: recipe.tips || [], savedAt: Date.now() }, ...prev]
    );
  }, []);
  const clearFavourites = useCallback(() => setFavourites([]), []);

  // Clears everything that depends on the old image.
  const resetResults = useCallback(() => {
    setAnalysis(null);
    setRecipes([]);
    setRecipeMessage("");
    setRecipeNotes([]);
    setRecipesPrefsKey("");
    setRecipesDeclined(false);
  }, []);

  const chooseImage = useCallback((newFile) => {
    setPreviewUrl((old) => { if (old) URL.revokeObjectURL(old); return newFile ? URL.createObjectURL(newFile) : ""; });
    setFile(newFile);
    resetResults(); // new image => fresh workflow
  }, [resetResults]);

  const openChat = useCallback((text = "") => {
    if (text) setChatSeed((s) => ({ text, nonce: s.nonce + 1 }));
    setChatOpen(true);
  }, []);

  const value = useMemo(() => ({
    file, previewUrl, analysis, recipes, recipeMessage, recipeNotes, recipesPrefsKey, recipesDeclined,
    chooseImage, setAnalysis, setRecipes, setRecipeMessage, setRecipeNotes, setRecipesPrefsKey, setRecipesDeclined, resetResults,
    cookIngredients, setCookIngredients, cook, setCook,
    chatOpen, setChatOpen, openChat, chatSeed, chatContext, setChatContext,
    preferences, setPreferences, prefsKey,
    favourites, isFavourite, toggleFavourite, clearFavourites,
  }), [
    file, previewUrl, analysis, recipes, recipeMessage, recipeNotes, recipesPrefsKey, recipesDeclined, chooseImage, resetResults,
    cookIngredients, cook, chatOpen, openChat, chatSeed, chatContext, preferences, setPreferences, prefsKey,
    favourites, isFavourite, toggleFavourite, clearFavourites,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
