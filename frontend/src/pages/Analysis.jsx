import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, UtensilsCrossed, Tag, ShieldAlert, Snowflake, ChefHat, ThumbsUp, ThumbsDown, Upload, Info } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import Loader from "../components/Loader.jsx";
import { useApp } from "../AppContext.jsx";
import PreferenceSummary from "../components/PreferenceSummary.jsx";
import { FreshnessCard, SpoilageCard, StatusBadge, getStatus } from "../components/FreshnessCards.jsx";
import { fetchRecipes } from "../api.js";

export default function Analysis() {
  const { analysis, previewUrl, recipes, recipeMessage, recipeNotes, recipesPrefsKey, recipesDeclined,
    setRecipes, setRecipeMessage, setRecipeNotes, setRecipesPrefsKey, setRecipesDeclined, preferences, prefsKey } = useApp();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!analysis) return <Navigate to="/" replace />;
  const spoiled = analysis.spoilageSuspected;
  const status = getStatus(analysis);

  const yes = async () => {
    setError(""); setRecipesDeclined(false);
    // already generated for the same dietary preferences: reuse (no new API call)
    if (recipes.length && recipesPrefsKey === prefsKey) return navigate("/recipes");
    setLoading(true);
    try {
      const data = await fetchRecipes(analysis, preferences);
      setRecipes(data.recipes || []);
      setRecipeMessage(data.message || "");
      setRecipeNotes(data.notes || []);
      setRecipesPrefsKey(prefsKey);
      if (data.recipes?.length) navigate("/recipes");
    } catch (e) {
      setError(e.message);
    } finally { setLoading(false); }
  };

  const no = () => setRecipesDeclined(true); // no API call

  return (
    <>
      <Navbar />
      {loading && <Loader title="Cooking up recipes…" subtitle="Creating two recipes and finding matching food photos." />}
      <main className="page container">
        <Link to="/" className="back"><ArrowLeft size={18} /> Back to Home</Link>
        <h1 className="page-title">Your Food Analysis</h1>

        <div className="analysis-grid">
          <div className="card image-card">
            <img src={previewUrl} alt={analysis.foodName} />
            <StatusBadge analysis={analysis} />
          </div>

          <div className="stack">
            <div className="card">
              <h3 className="card-title"><span className="ci green"><UtensilsCrossed size={18} /></span> Food Identification</h3>
              <h2 className="food-name">{analysis.foodName}</h2>
              <p className="muted">{analysis.description}</p>
            </div>
            <div className="card">
              <h3 className="card-title"><span className="ci green"><Tag size={18} /></span> Visible Ingredients</h3>
              <div className="tags">{analysis.ingredients.map((i) => <span className="tag" key={i}>{i}</span>)}</div>
            </div>
          </div>
        </div>

        <div className="two-col">
          <FreshnessCard analysis={analysis} />
          <SpoilageCard analysis={analysis} />
        </div>

        <div className={`warning-banner ${spoiled ? "danger" : ""}`}>
          <ShieldAlert size={34} />
          <div>
            <h3>Important Food Safety Warning</h3>
            <p>{analysis.safetyWarning}</p>
            {status === "cannot_assess" && <Link to="/#scanner" className="btn btn-ghost btn-sm banner-btn"><Upload size={16} /> Upload a clearer picture</Link>}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title"><span className="ci teal"><Snowflake size={18} /></span> Food Storage Tips</h3>
          <div className="tips-grid">
            {analysis.storageTips.map((t, i) => <div className="tip" key={t}><b>{i + 1}</b><p>{t}</p></div>)}
          </div>
        </div>

        <div className="recipe-prompt">
          <div className="rp-icon"><ChefHat size={34} /></div>
          <h2>Would you like a recipe?</h2>
          <PreferenceSummary />
          {status === "cannot_assess" && <p className="muted"><Info size={15} style={{ verticalAlign: "-2px" }} /> Because freshness couldn't be confirmed, please check these ingredients yourself (sight and smell) before cooking.</p>}
          {spoiled && <p className="muted">The spoiled item will not be used. Recipes can only use separately identified fresh ingredients{analysis.freshIngredients.length ? ` (${analysis.freshIngredients.join(", ")})` : ""}.</p>}
          <div className="btn-row center">
            <button className="btn btn-primary btn-lg" onClick={yes}><ThumbsUp size={18} /> Yes, show me recipes</button>
            <button className="btn btn-outline btn-lg" onClick={no}><ThumbsDown size={18} /> No, thanks</button>
          </div>
          {error && <div className="alert alert-error"><span>{error}</span></div>}
          {recipeNotes.length > 0 && !recipes.length && <div className="alert alert-warn"><Info size={20} /><div className="note-list">{recipeNotes.map((n) => <p key={n}>{n}</p>)}</div></div>}
          {recipeMessage && !recipes.length && <div className="alert alert-warn"><ShieldAlert size={20} /><span>{recipeMessage}</span></div>}
          {recipesDeclined && (
            <div className="alert alert-ok">
              <span>No problem! 🌿 Enjoy your food safely. You can scan another food any time.</span>
              <div className="btn-row center" style={{ marginTop: 12 }}>
                <Link to="/" className="btn btn-outline btn-sm">Scan another food</Link>
                <button className="btn btn-ghost btn-sm" onClick={() => setRecipesDeclined(false)}>Back to analysis</button>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
