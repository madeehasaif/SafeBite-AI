import { useRef, useState } from "react";
import { Plus, X, Search, RefreshCw, AlertCircle, ShieldAlert, Info } from "lucide-react";
import Loader from "./Loader.jsx";
import RecipeCard from "./RecipeCard.jsx";
import PreferenceSummary from "./PreferenceSummary.jsx";
import { useApp } from "../AppContext.jsx";
import { fetchCookRecipes } from "../api.js";

const QUICK = ["Onion", "Tomato", "Potato", "Rice", "Eggs", "Garlic", "Spinach", "Chickpeas"];
const MAX = 20;

// "What Can I Cook?" - type the ingredients you have, get recipes.
export default function CookSection() {
  const { cookIngredients: items, setCookIngredients: setItems, cook, setCook, preferences, prefsKey } = useApp();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const resultsRef = useRef(null);

  const signature = items.map((i) => i.toLowerCase()).sort().join("|") + "#" + prefsKey;
  const fresh = cook.prefsKey === prefsKey; // results still match the current preferences
  const shown = fresh ? cook : { recipes: [], notes: [], message: "" };
  const stale = !fresh && (cook.recipes.length > 0 || cook.message);

  const add = (raw) => {
    const parts = raw.split(/[,;\n]/).map((s) => s.trim().replace(/\s+/g, " ")).filter(Boolean);
    if (!parts.length) return;
    const next = [...items];
    for (const p of parts) {
      if (next.length >= MAX) { setError(`You can add up to ${MAX} ingredients.`); break; }
      if (p.length > 40) { setError("Ingredient names should be 40 characters or fewer."); continue; }
      if (!next.some((n) => n.toLowerCase() === p.toLowerCase())) next.push(p);
    }
    setItems(next);
    setText("");
  };
  const onKey = (e) => {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); setError(""); add(text); }
    else if (e.key === "Backspace" && !text && items.length) setItems(items.slice(0, -1));
  };
  const remove = (name) => setItems(items.filter((i) => i !== name));

  const find = async (force = false) => {
    const pending = text.trim();
    let list = items;
    if (pending) { // include whatever is still typed in the box
      list = [...items];
      pending.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean).forEach((p) => {
        if (!list.some((n) => n.toLowerCase() === p.toLowerCase()) && list.length < MAX) list.push(p);
      });
      setItems(list); setText("");
    }
    if (!list.length) { setError("Add at least one ingredient first."); inputRef.current?.focus(); return; }
    const sig = list.map((i) => i.toLowerCase()).sort().join("|") + "#" + prefsKey;
    if (!force && cook.signature === sig && fresh && (cook.recipes.length || cook.message)) {
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); // nothing changed: no new API call
      return;
    }
    setError(""); setLoading(true);
    try {
      const data = await fetchCookRecipes(list, preferences);
      setCook({ recipes: data.recipes || [], notes: data.notes || [], message: data.message || "", prefsKey, signature: sig });
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) {
      setError(e.message);
    } finally { setLoading(false); }
  };

  const clearAll = () => { setItems([]); setText(""); setError(""); setCook({ recipes: [], notes: [], message: "", prefsKey: "", signature: "" }); };

  return (
    <>
      {loading && <Loader title="Finding recipes…" subtitle="Matching recipes to your ingredients and dietary preferences." />}
      <div className="cook-card">
        <label htmlFor="cook-input" className="cook-label">Which ingredients do you have at home?</label>
        <div className="cook-input-row" onClick={() => inputRef.current?.focus()}>
          {items.map((i) => (
            <span className="ing-chip" key={i}>{i}<button type="button" onClick={() => remove(i)} aria-label={`Remove ${i}`}><X size={14} /></button></span>
          ))}
          <input id="cook-input" ref={inputRef} value={text} maxLength={40} placeholder={items.length ? "Add another…" : "Type an ingredient, e.g. potatoes"}
            onChange={(e) => { setText(e.target.value); if (error) setError(""); }} onKeyDown={onKey} />
          <button type="button" className="btn btn-outline btn-sm add-btn" onClick={() => { setError(""); add(text); }} disabled={!text.trim()}><Plus size={16} /> Add</button>
        </div>
        <p className="hint">Press Enter or comma to add. You can paste a list like <i>onion, tomato, rice</i>.</p>
        <div className="quick-row" aria-label="Quick add">
          {QUICK.filter((q) => !items.some((i) => i.toLowerCase() === q.toLowerCase())).map((q) => (
            <button type="button" key={q} className="quick-chip" onClick={() => add(q)}><Plus size={13} /> {q}</button>
          ))}
        </div>
        <PreferenceSummary />
        {error && <div className="alert alert-error"><AlertCircle size={20} /><span>{error}</span></div>}
        <div className="btn-row center cook-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={() => find(false)} disabled={loading}><Search size={18} /> Find Recipes</button>
          {(items.length > 0 || shown.recipes.length > 0) && <button type="button" className="btn btn-ghost" onClick={clearAll}>Clear all</button>}
        </div>
      </div>

      <div ref={resultsRef} className="cook-results">
        {stale && <div className="alert alert-warn"><Info size={20} /><span>Your dietary preferences changed, so the earlier recipes were hidden. Press <b>Find Recipes</b> to get new ones.</span></div>}
        {shown.notes.length > 0 && (
          <div className="alert alert-warn"><Info size={20} /><div className="note-list">{shown.notes.map((n) => <p key={n}>{n}</p>)}</div></div>
        )}
        {shown.message && !shown.recipes.length && <div className="alert alert-warn"><ShieldAlert size={20} /><span>{shown.message}</span></div>}
        {shown.recipes.length > 0 && (
          <>
            <div className="results-head">
              <h3>Recipe ideas for you</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => find(true)} disabled={loading}><RefreshCw size={15} /> New ideas</button>
            </div>
            <div className="recipe-grid three">
              {shown.recipes.map((r) => <RecipeCard key={r.id} recipe={{ ...r, source: "cook" }} from="cook" />)}
            </div>
            <p className="photo-note"><Info size={15} /> Photos are illustrative. Always check ingredients by sight and smell before cooking.</p>
          </>
        )}
      </div>
    </>
  );
}
