import { Link } from "react-router-dom";
import { Clock, Flame, Users, ArrowRight, Trash2 } from "lucide-react";
import RecipeImage from "./RecipeImage.jsx";
import FavouriteButton from "./FavouriteButton.jsx";
import { prefLabel } from "../dietary.js";
import { useApp } from "../AppContext.jsx";

// One recipe card, used on the Recipes page, in "What Can I Cook?" and on the Favourites page.
export default function RecipeCard({ recipe, from, showRemove = false }) {
  const { toggleFavourite } = useApp();
  return (
    <article className="recipe-card">
      <div className="recipe-img-wrap">
        <RecipeImage src={recipe.imageUrl} alt={recipe.name} />
        <FavouriteButton recipe={recipe} />
      </div>
      <div className="recipe-body">
        <h2>{recipe.name}</h2>
        <p className="muted">{recipe.description}</p>
        {recipe.dietary?.length > 0 && (
          <div className="diet-tags">{recipe.dietary.map((d) => <span key={d}>{prefLabel(d)}</span>)}</div>
        )}
        <div className="meta">
          <span><Clock size={16} /> Prep {recipe.prepTime}</span>
          <span><Flame size={16} /> Cook {recipe.cookTime}</span>
          <span><Users size={16} /> {recipe.servings}</span>
        </div>
        <div className="card-actions">
          <Link to={`/recipes/${recipe.id}`} state={{ from }} className="btn btn-primary">View Recipe <ArrowRight size={18} /></Link>
          {showRemove && (
            <button type="button" className="btn btn-outline" onClick={() => toggleFavourite(recipe)}><Trash2 size={17} /> Remove</button>
          )}
        </div>
      </div>
    </article>
  );
}
