import { Heart } from "lucide-react";
import { useApp } from "../AppContext.jsx";

// Heart button: saves / removes a recipe from the favourites kept in localStorage.
export default function FavouriteButton({ recipe, variant = "icon" }) {
  const { isFavourite, toggleFavourite } = useApp();
  const saved = isFavourite(recipe.id);
  const label = saved ? "Remove from favourites" : "Save to favourites";
  const click = (e) => { e.preventDefault(); e.stopPropagation(); toggleFavourite(recipe); };

  if (variant === "pill") {
    return (
      <button type="button" className={`fav-pill ${saved ? "saved" : ""}`} onClick={click} aria-pressed={saved} title={label}>
        <Heart size={18} fill={saved ? "currentColor" : "none"} /> {saved ? "Saved to favourites" : "Save to favourites"}
      </button>
    );
  }
  return (
    <button type="button" className={`fav-btn ${saved ? "saved" : ""}`} onClick={click} aria-pressed={saved} aria-label={label} title={label}>
      <Heart size={20} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
