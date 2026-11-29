import { Check } from "lucide-react";
import { useApp } from "../AppContext.jsx";
import { PREFS, IMPLIED, prefLabel } from "../dietary.js";

// Chips the user can toggle. The choice is saved in localStorage automatically.
export default function DietaryPreferences() {
  const { preferences, setPreferences } = useApp();
  const toggle = (id) => setPreferences(preferences.includes(id) ? preferences.filter((p) => p !== id) : [...preferences, id]);
  const covered = (id) => preferences.some((p) => (IMPLIED[p] || []).includes(id)) && !preferences.includes(id);

  return (
    <div className="prefs-card">
      <div className="pref-chips" role="group" aria-label="Dietary preferences">
        {PREFS.map(({ id, label, hint, icon: Icon }) => {
          const on = preferences.includes(id);
          const implied = covered(id);
          return (
            <button key={id} type="button" className={`pref-chip ${on ? "on" : ""} ${implied ? "implied" : ""}`}
              aria-pressed={on} onClick={() => toggle(id)} title={implied ? `Already covered by ${prefLabel("vegan")}` : hint}>
              <Icon size={18} />
              <span><b>{label}</b><small>{implied ? "Included in Vegan" : hint}</small></span>
              {on && <Check size={16} className="pref-check" />}
            </button>
          );
        })}
      </div>
      <div className="pref-foot">
        <p className="muted">
          {preferences.length
            ? `Recipes will follow: ${preferences.map(prefLabel).join(", ")}. Saved on this device.`
            : "No preferences selected. Pick any that apply — you can combine them."}
        </p>
        {preferences.length > 0 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPreferences([])}>Clear all</button>}
      </div>
    </div>
  );
}
