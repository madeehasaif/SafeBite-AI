import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, AlertCircle, ShieldAlert, Info } from "lucide-react";
import { fetchSubstitutes } from "../api.js";
import { useApp } from "../AppContext.jsx";

const REASONS = [
  { v: "", t: "Not specified" },
  { v: "unavailable", t: "I don't have it" },
  { v: "diet", t: "Dietary need" },
  { v: "allergy", t: "Allergy or intolerance" },
];

// "Find Substitutes": pick an ingredient of the recipe and ask Gemini for suitable replacements.
export default function SubstitutionPanel({ recipe, request }) {
  const { preferences, prefsKey } = useApp();
  const [ingredient, setIngredient] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const cache = useRef(new Map());
  const panelRef = useRef(null);
  const items = [...new Set(recipe.ingredients.map((i) => i.item))];

  const run = async (name, why) => {
    if (!name) { setError("Choose an ingredient to replace first."); return; }
    setError("");
    const key = `${recipe.id}|${name}|${why}|${prefsKey}`;
    if (cache.current.has(key)) { setResult(cache.current.get(key)); return; } // no repeat API call
    setLoading(true); setResult(null);
    try {
      const data = await fetchSubstitutes(recipe, name, why, preferences);
      cache.current.set(key, data);
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally { setLoading(false); }
  };

  // A "Replace" button next to an ingredient asks this panel to open and search.
  useEffect(() => {
    if (!request) return;
    setIngredient(request.ingredient);
    panelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    run(request.ingredient, reason);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.nonce]);

  return (
    <div className="card sub-card" id="substitutes" ref={panelRef}>
      <h3 className="card-title"><span className="ci teal"><ArrowLeftRight size={18} /></span> Ingredient Substitution</h3>
      <p className="muted">Missing something, or need a different ingredient? Pick one and SafeBite AI will suggest alternatives that suit this recipe.</p>
      <div className="sub-form">
        <label>
          <span>Ingredient to replace</span>
          <select value={ingredient} onChange={(e) => { setIngredient(e.target.value); setResult(null); setError(""); }}>
            <option value="">Select an ingredient…</option>
            {items.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
        </label>
        <label>
          <span>Why? (optional)</span>
          <select value={reason} onChange={(e) => { setReason(e.target.value); setResult(null); }}>
            {REASONS.map((r) => <option key={r.v} value={r.v}>{r.t}</option>)}
          </select>
        </label>
        <button type="button" className="btn btn-primary" onClick={() => run(ingredient, reason)} disabled={loading}>
          <ArrowLeftRight size={18} /> {loading ? "Finding…" : "Find Substitutes"}
        </button>
      </div>

      {loading && <div className="sub-loading" role="status"><div className="dots"><span /><span /><span /></div><p>Looking for good substitutes…</p></div>}
      {error && <div className="alert alert-error"><AlertCircle size={20} /><span>{error}</span></div>}

      {result && !loading && (
        <div className="sub-results" aria-live="polite">
          <h4>Instead of {result.ingredient}{result.quantityInRecipe ? ` (${result.quantityInRecipe})` : ""}</h4>
          {result.role && <p className="muted role">In this recipe it: {result.role}</p>}
          {result.substitutes.length === 0 && <div className="alert alert-warn"><Info size={20} /><span>{result.message}</span></div>}
          <div className="sub-list">
            {result.substitutes.map((s) => (
              <div className="sub-item" key={s.name}>
                <h5>{s.name}</h5>
                <p><b>How much:</b> {s.amount}</p>
                <p><b>Taste &amp; texture:</b> {s.tasteTexture}</p>
                {s.adjustments && <p><b>Tip:</b> {s.adjustments}</p>}
                {s.bestFor && <p className="muted">{s.bestFor}</p>}
              </div>
            ))}
          </div>
          <p className="sub-safety"><ShieldAlert size={16} /> {result.safetyNote}</p>
        </div>
      )}
    </div>
  );
}
