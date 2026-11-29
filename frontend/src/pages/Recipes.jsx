import { Link, Navigate } from "react-router-dom";
import { ArrowLeft, Info } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import RecipeCard from "../components/RecipeCard.jsx";
import PreferenceSummary from "../components/PreferenceSummary.jsx";
import { useApp } from "../AppContext.jsx";

export default function Recipes() {
  const { analysis, recipes, recipeNotes, recipesPrefsKey, prefsKey } = useApp();
  if (!analysis) return <Navigate to="/" replace />;
  // Recipes made for different dietary preferences are not shown: go back and regenerate.
  if (!recipes.length || recipesPrefsKey !== prefsKey) return <Navigate to="/analysis" replace />;

  return (
    <>
      <Navbar />
      <main className="page container">
        <Link to="/analysis" className="back"><ArrowLeft size={18} /> Back to Analysis</Link>
        <h1 className="page-title">Recipes for You</h1>
        <p className="muted lead">Two ideas based on {analysis.spoilageSuspected ? "your fresh ingredients" : analysis.foodName.toLowerCase()}.</p>
        <PreferenceSummary />
        {recipeNotes.length > 0 && <div className="alert alert-warn"><Info size={20} /><div className="note-list">{recipeNotes.map((n) => <p key={n}>{n}</p>)}</div></div>}

        <div className="recipe-grid">
          {recipes.map((r) => <RecipeCard key={r.id} recipe={{ ...r, source: "analysis" }} from="analysis" />)}
        </div>
        <p className="photo-note"><Info size={15} /> Photos are illustrative representations of the finished dishes.</p>
      </main>
      <Footer />
    </>
  );
}
