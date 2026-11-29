import { Link } from "react-router-dom";
import { ArrowLeft, Heart, ChefHat, Trash2, Info } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import RecipeCard from "../components/RecipeCard.jsx";
import { useApp } from "../AppContext.jsx";

export default function Favourites() {
  const { favourites, clearFavourites } = useApp();
  const clear = () => { if (window.confirm("Remove all saved recipes from My Favourite Recipes?")) clearFavourites(); };

  return (
    <>
      <Navbar />
      <main className="page container">
        <Link to="/" className="back"><ArrowLeft size={18} /> Back to Home</Link>
        <div className="fav-head">
          <h1 className="page-title">My Favourite Recipes</h1>
          {favourites.length > 0 && <button type="button" className="btn btn-ghost btn-sm" onClick={clear}><Trash2 size={15} /> Clear all</button>}
        </div>

        {favourites.length === 0 ? (
          <div className="empty-state card">
            <div className="rp-icon"><Heart size={32} /></div>
            <h2>No favourites yet</h2>
            <p className="muted">Tap the heart on any recipe to save it here. Your favourites stay on this device, even after you close or refresh the website.</p>
            <div className="btn-row center">
              <Link to="/#cook" className="btn btn-primary"><ChefHat size={18} /> Find recipes to cook</Link>
            </div>
          </div>
        ) : (
          <>
            <p className="muted lead">{favourites.length} saved recipe{favourites.length > 1 ? "s" : ""} · stored on this device only.</p>
            <div className="recipe-grid">
              {favourites.map((r) => <RecipeCard key={r.id} recipe={r} from="favourites" showRemove />)}
            </div>
            <p className="photo-note"><Info size={15} /> Photos are illustrative. Check ingredients by sight and smell before cooking.</p>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
