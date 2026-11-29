import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { Upload, Camera, X, Sparkles, ScanSearch, HeartPulse, ShieldAlert, ChefHat, Snowflake, Recycle, AlertCircle, ArrowRight, Info, Heart, MessageCircle, ArrowLeftRight } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import Loader from "../components/Loader.jsx";
import { prepareImage } from "../image.js";
import CookSection from "../components/CookSection.jsx";
import DietaryPreferences from "../components/DietaryPreferences.jsx";
import { useApp } from "../AppContext.jsx";
import { analyzeFood } from "../api.js";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const HERO_IMGS = [
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=600&q=80",
];

const TOOL_IMGS = {
  cook: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=700&q=75",
  swap: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=700&q=75",
  fav: "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=700&q=75",
  ask: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=75",
};

const FEATURES = [
  { icon: ScanSearch, title: "AI Food Recognition", text: "Identify dishes, fruits and vegetables from a single photo or screenshot." },
  { icon: HeartPulse, title: "Freshness Insights", text: "Get clear observations about visible colour, texture and ripeness." },
  { icon: ShieldAlert, title: "Food Safety Warnings", text: "Spot possible signs of spoilage such as mold or slimy patches." },
  { icon: ChefHat, title: "Smart Recipe Suggestions", text: "Turn the ingredients you have into two delicious recipes." },
  { icon: Snowflake, title: "Food Storage Tips", text: "Learn how to keep each food fresh for longer." },
  { icon: Recycle, title: "Reduce Food Waste", text: "Use ingredients wisely and waste less every week." },
];

function HeroPhoto({ src, className }) {
  const [bad, setBad] = useState(false);
  return bad ? <div className={`hero-photo-fallback ${className}`} /> : <img src={src} alt="Fresh food" className={className} onError={() => setBad(true)} />;
}

function ToolPhoto({ src }) {
  const [bad, setBad] = useState(false);
  return bad ? <div className="tool-photo tool-photo-fallback" /> : <img className="tool-photo" src={src} alt="" loading="lazy" onError={() => setBad(true)} />;
}

export default function Home() {
  const { file, previewUrl, chooseImage, openChat, favourites } = useApp();
  const navigate = useNavigate();
  const { setAnalysis } = useApp();
  const uploadRef = useRef(null);
  const cameraRef = useRef(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [preparing, setPreparing] = useState(false);

  const onPick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!ALLOWED.includes(f.type)) {
      const heic = /hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);
      return setError(heic
        ? "This photo is in HEIC format, which the browser can't read. Take or choose a JPG/PNG photo instead (on iPhone: Settings > Camera > Formats > Most Compatible)."
        : "Invalid image format. Please upload a JPG, JPEG, PNG or WEBP image.");
    }
    if (f.size > 40 * 1024 * 1024) return setError("The image is too large (over 40 MB). Please choose a smaller image.");
    setError("");
    setPreparing(true);
    const ready = await prepareImage(f); // big phone photos are shrunk automatically
    setPreparing(false);
    if (ready.size > 10 * 1024 * 1024) return setError("The image is still larger than 10 MB. Please choose a smaller image.");
    chooseImage(ready); // clears any previous analysis & recipes
  };

  const remove = () => { chooseImage(null); setError(""); };

  const analyze = async () => {
    if (!file) return;
    setError("");
    setLoading(true);
    try {
      const { analysis } = await analyzeFood(file);
      setAnalysis(analysis);
      navigate("/analysis");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <Navbar />
      {loading && <Loader title="Analysing your food…" subtitle="Checking the image and looking for ingredients, freshness and safety signs." />}

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <span className="pill"><Sparkles size={14} /> AI-powered food safety</span>
            <h1>Don't Guess. <span>Know Your Food.</span></h1>
            <p>SafeBite AI looks at a photo of your food, identifies ingredients, checks visible freshness and spoilage signs, shares storage tips and even suggests recipes — so you eat smarter and waste less.</p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={() => scrollTo("scanner")}>Explore Your Food <ArrowRight size={18} /></button>
              <button className="btn btn-ghost" onClick={() => scrollTo("features")}>Discover Features</button>
            </div>
            <div className="hero-quick">
              <button type="button" onClick={() => scrollTo("cook")}><ChefHat size={16} /> What Can I Cook?</button>
              <button type="button" onClick={() => openChat()}><MessageCircle size={16} /> Ask SafeBite AI</button>
            </div>
          </div>
          <div className="hero-collage">
            <HeroPhoto src={HERO_IMGS[0]} className="hp hp-main" />
            <HeroPhoto src={HERO_IMGS[1]} className="hp hp-a" />
            <HeroPhoto src={HERO_IMGS[2]} className="hp hp-b" />
            <div className="float-badge"><ShieldAlert size={18} /> Spoilage check</div>
          </div>
        </div>
      </section>

      <section id="scanner" className="section">
        <div className="container">
          <div className="section-head">
            <h2>Scan Your Food</h2>
            <p>Upload a photo or screenshot, or take a picture with your camera.</p>
          </div>
          <div className="scanner-card">
            {!previewUrl ? (
              <div className="dropzone">
                <div className="drop-icon"><Upload size={34} /></div>
                <h3>Add a picture of your food</h3>
                <p>{preparing ? "Preparing your photo…" : "JPG, PNG or WEBP · large phone photos are resized automatically"}</p>
                <div className="btn-row">
                  <button className="btn btn-primary" onClick={() => uploadRef.current.click()} disabled={preparing}><Upload size={18} /> Upload Image</button>
                  <button className="btn btn-outline" onClick={() => cameraRef.current.click()} disabled={preparing}><Camera size={18} /> Take a Photo</button>
                </div>
              </div>
            ) : (
              <div className="preview">
                <div className="preview-img">
                  <img src={previewUrl} alt="Selected food" />
                  <button className="remove" onClick={remove} aria-label="Remove image"><X size={18} /></button>
                </div>
                <div className="btn-row">
                  <button className="btn btn-primary btn-lg" onClick={analyze} disabled={loading}><Sparkles size={18} /> Analyze My Food</button>
                  <button className="btn btn-outline" onClick={remove}><X size={18} /> Remove Image</button>
                </div>
              </div>
            )}
            {error && <div className="alert alert-error"><AlertCircle size={20} /> <span>{error}</span></div>}
            <input ref={uploadRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={onPick} />
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={onPick} />
          </div>
        </div>
      </section>

      <section id="preferences" className="section section-alt">
        <div className="container">
          <div className="section-head">
            <h2>Your Dietary Preferences</h2>
            <p>Choose what suits you. Every recipe we create will follow it — and we'll explain if something can't.</p>
          </div>
          <DietaryPreferences />
        </div>
      </section>

      <section id="cook" className="section">
        <div className="container">
          <div className="section-head">
            <span className="pill"><ChefHat size={14} /> New</span>
            <h2>What Can I Cook?</h2>
            <p>Tell us what's in your kitchen and get recipe ideas in seconds.</p>
          </div>
          <CookSection />
        </div>
      </section>

      <section id="features" className="section section-alt">
        <div className="container">
          <div className="section-head"><h2>Everything You Need to Eat Smarter</h2><p>A simple food companion for checking, cooking and storing.</p></div>
          <div className="feature-grid">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div className="feature" key={title}>
                <div className="feature-icon"><Icon size={26} /></div>
                <h3>{title}</h3><p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="tools" className="section">
        <div className="container">
          <div className="section-head"><h2>Cook Smarter, Waste Less</h2><p>More ways SafeBite AI helps in your kitchen.</p></div>
          <div className="tool-grid">
            <button type="button" className="tool-card" onClick={() => scrollTo("cook")}>
              <ToolPhoto src={TOOL_IMGS.cook} />
              <div className="tool-body"><span className="tool-icon"><ChefHat size={20} /></span><h3>What Can I Cook?</h3><p>Enter the ingredients you have and get recipes that use them.</p><span className="tool-cta">Try it <ArrowRight size={16} /></span></div>
            </button>
            <button type="button" className="tool-card" onClick={() => scrollTo("cook")}>
              <ToolPhoto src={TOOL_IMGS.swap} />
              <div className="tool-body"><span className="tool-icon"><ArrowLeftRight size={20} /></span><h3>Ingredient Substitution</h3><p>Open any recipe and tap “Replace” to get suitable alternatives with amounts.</p><span className="tool-cta">Find a recipe <ArrowRight size={16} /></span></div>
            </button>
            <Link to="/favourites" className="tool-card">
              <ToolPhoto src={TOOL_IMGS.fav} />
              <div className="tool-body"><span className="tool-icon"><Heart size={20} /></span><h3>My Favourite Recipes</h3><p>Save recipes with a heart — they stay on your device, no sign-up.</p><span className="tool-cta">{favourites.length ? `View ${favourites.length} saved` : "Open favourites"} <ArrowRight size={16} /></span></div>
            </Link>
            <button type="button" className="tool-card" onClick={() => openChat()}>
              <ToolPhoto src={TOOL_IMGS.ask} />
              <div className="tool-body"><span className="tool-icon"><MessageCircle size={20} /></span><h3>Ask SafeBite AI</h3><p>Questions about cooking, storage, swaps or food waste? Just ask.</p><span className="tool-cta">Start chatting <ArrowRight size={16} /></span></div>
            </button>
          </div>
        </div>
      </section>

      <section id="about" className="section section-alt">
        <div className="container about">
          <div>
            <h2>About SafeBite AI</h2>
            <p>Every year, huge amounts of good food are thrown away because we aren't sure whether it's still fine — and sometimes food that should be thrown away gets eaten. SafeBite AI uses Google Gemini image understanding to give you quick, easy-to-read guidance about what you see on your plate or in your fridge.</p>
            <p>It's a helpful second opinion: it highlights visible freshness indicators, flags possible spoilage, offers storage advice and turns safe ingredients into recipes that respect your dietary preferences.</p>
          </div>
          <div className="stats">
            <div><b>11</b><span>Smart features</span></div>
            <div><b>2–3</b><span>Recipes on request</span></div>
            <div><b>0</b><span>Sign-ups needed</span></div>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="disclaimer">
          <Info size={24} />
          <div>
            <h4>Food Safety Disclaimer</h4>
            <p>SafeBite AI only analyses what is visible in a picture. It cannot detect bacteria, toxins or allergens, and its results are not a guarantee of safety. Always follow official food-safety guidance, check expiry dates and smell, and when in doubt, throw it out. Recipe photos are illustrative representations of finished dishes.</p>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
