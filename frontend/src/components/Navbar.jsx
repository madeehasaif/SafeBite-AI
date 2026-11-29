import { Link, useNavigate, useLocation } from "react-router-dom";
import { Leaf, Menu, X, Heart } from "lucide-react";
import { useState } from "react";
import { useApp } from "../AppContext.jsx";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { favourites, openChat } = useApp();

  const go = (id) => {
    setOpen(false);
    const scroll = () => {
      if (!id) return window.scrollTo({ top: 0, behavior: "smooth" });
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    };
    if (pathname !== "/") { navigate("/"); setTimeout(scroll, 100); } else scroll();
  };

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="logo" onClick={() => go(null)}>
          <span className="logo-icon"><Leaf size={20} /></span> SafeBite <b>AI</b>
        </Link>
        <nav className={`nav-links ${open ? "open" : ""}`}>
          <button onClick={() => go(null)}>Home</button>
          <button onClick={() => go("features")}>Features</button>
          <button onClick={() => go("cook")}>What Can I Cook?</button>
          <Link to="/favourites" className="nav-fav" onClick={() => setOpen(false)}>
            <Heart size={16} /> Favourites{favourites.length > 0 && <em>{favourites.length}</em>}
          </Link>
          <button onClick={() => { setOpen(false); openChat(); }}>Ask AI</button>
          <button onClick={() => go("about")}>About</button>
          <button className="btn btn-primary btn-sm" onClick={() => go("scanner")}>Try SafeBite</button>
        </nav>
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
