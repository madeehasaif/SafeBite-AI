import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Flame, Users, ListChecks, ShoppingBasket, Lightbulb, Info, ArrowLeftRight, Home as HomeIcon, Heart } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import RecipeImage from "../components/RecipeImage.jsx";
import FavouriteButton from "../components/FavouriteButton.jsx";
import SubstitutionPanel from "../components/SubstitutionPanel.jsx";
import { prefLabel } from "../dietary.js";
import { useApp } from "../AppContext.jsx";

export default function RecipeDetail() {
  const { id } = useParams();
  const { state } = useLocation();
  const { analysis, recipes, cook, favourites, setChatContext } = useApp();
  const [subRequest, setSubRequest] = useState(null);

  // Look the recipe up in: photo recipes, "What Can I Cook?" recipes, then saved favourites.
  const inAnalysis = recipes.find((r) => r.id === id) || (/^\d+$/.test(id) ? recipes[Number(id)] : null);
  const inCook = cook.recipes.find((r) => r.id === id);
  const inFav = favourites.find((r) => r.id === id);
  const recipe = inAnalysis || inCook || inFav;
  const origin = state?.from || (inAnalysis ? "analysis" : inCook ? "cook" : "favourites");

  // Lets the "Ask SafeBite AI" chat know which recipe is open ("replace butter in this recipe").
  useEffect(() => {
    if (!recipe) return undefined;
    setChatContext({ name: recipe.name, ingredients: recipe.ingredients.map((i) => i.item) });
    return () => setChatContext(null);
  }, [recipe?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!recipe) {
    return (
      <>
        <Navbar />
        <main className="page container empty-state">
          <h1 className="page-title">Recipe not found</h1>
          <p className="muted">This recipe is no longer in memory (generated recipes disappear when the page is refreshed). Recipes you saved with the heart stay in My Favourites.</p>
          <div className="btn-row center">
            <Link to="/" className="btn btn-primary"><HomeIcon size={18} /> Back to Home</Link>
            <Link to="/favourites" className="btn btn-outline"><Heart size={18} /> My Favourites</Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const tips = recipe.tips || [];
  return (
    <>
      <Navbar />
      <main className="page container">
        <div className="back-row">
          {origin === "cook" && <Link to="/#cook" className="back"><ArrowLeft size={18} /> Back to What Can I Cook?</Link>}
          {origin === "favourites" && <Link to="/favourites" className="back"><ArrowLeft size={18} /> Back to My Favourites</Link>}
          {origin === "analysis" && <Link to="/recipes" className="back"><ArrowLeft size={18} /> Back to Recipes</Link>}
          {origin === "analysis" && analysis && <Link to="/analysis" className="back"><ArrowLeft size={18} /> Back to Analysis</Link>}
        </div>

        <div className="detail-hero">
          <div className="detail-img"><RecipeImage src={recipe.imageUrl} alt={recipe.name} /></div>
          <div className="detail-info">
            <h1>{recipe.name}</h1>
            <p className="muted">{recipe.description}</p>
            {recipe.dietary?.length > 0 && <div className="diet-tags">{recipe.dietary.map((d) => <span key={d}>{prefLabel(d)}</span>)}</div>}
            <div className="stat-row">
              <div><Clock size={22} /><b>{recipe.prepTime}</b><span>Preparation</span></div>
              <div><Flame size={22} /><b>{recipe.cookTime}</b><span>Cooking</span></div>
              <div><Users size={22} /><b>{recipe.servings}</b><span>Servings</span></div>
            </div>
            <div className="detail-actions">
              <FavouriteButton recipe={recipe} variant="pill" />
              <a href="#substitutes" className="fav-pill" onClick={(e) => { e.preventDefault(); document.getElementById("substitutes")?.scrollIntoView({ behavior: "smooth", block: "center" }); }}>
                <ArrowLeftRight size={18} /> Find Substitutes
              </a>
            </div>
            <p className="photo-note left"><Info size={15} /> Photo is an illustrative representation of the finished dish.</p>
          </div>
        </div>

        <div className="detail-grid">
          <div className="card">
            <h3 className="card-title"><span className="ci orange"><ShoppingBasket size={18} /></span> Ingredients</h3>
            <ul className="ing-list">
              {recipe.ingredients.map((ing, i) => (
                <li key={i}>
                  <span>{ing.item}{ing.isExtra && <small className="extra-tag">extra</small>}</span>
                  <em>{ing.quantity}</em>
                  <button type="button" className="replace-btn" onClick={() => setSubRequest({ ingredient: ing.item, nonce: Date.now() })}
                    aria-label={`Replace ${ing.item}`} title="Find substitutes"><ArrowLeftRight size={15} /> Replace</button>
                </li>
              ))}
            </ul>
          </div>
          <div className="card">
            <h3 className="card-title"><span className="ci green"><ListChecks size={18} /></span> Instructions</h3>
            <ol className="steps">
              {recipe.steps.map((s, i) => <li key={i}><b>{i + 1}</b><p>{s}</p></li>)}
            </ol>
          </div>
        </div>

        <SubstitutionPanel recipe={recipe} request={subRequest} />

        {tips.length > 0 && (
          <div className="card tips-card">
            <h3 className="card-title"><span className="ci yellow"><Lightbulb size={18} /></span> Cooking Tips</h3>
            <ul className="tip-list">{tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
