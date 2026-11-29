import { Link } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { useApp } from "../AppContext.jsx";
import { prefLabel } from "../dietary.js";

// Small "Recipes will follow…" line with a link to change preferences.
export default function PreferenceSummary() {
  const { preferences } = useApp();
  return (
    <p className="pref-summary">
      <SlidersHorizontal size={16} />
      {preferences.length ? <span>Recipes will follow: <b>{preferences.map(prefLabel).join(", ")}</b>.</span> : <span>No dietary preferences set.</span>}
      <Link to="/#preferences">{preferences.length ? "Change" : "Set preferences"}</Link>
    </p>
  );
}
