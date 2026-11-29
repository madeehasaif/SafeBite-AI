import { Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Home from "./pages/Home.jsx";
import Analysis from "./pages/Analysis.jsx";
import Recipes from "./pages/Recipes.jsx";
import RecipeDetail from "./pages/RecipeDetail.jsx";
import Favourites from "./pages/Favourites.jsx";
import ChatWidget from "./components/ChatWidget.jsx";

export default function App() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) { // links like /#cook or /#preferences
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 150);
      return () => clearTimeout(t);
    }
    if (pathname !== "/") window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/analysis" element={<Analysis />} />
        <Route path="/recipes" element={<Recipes />} />
        <Route path="/recipes/:id" element={<RecipeDetail />} />
        <Route path="/favourites" element={<Favourites />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <ChatWidget />
    </>
  );
}
