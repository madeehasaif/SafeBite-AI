import { Eye, AlertTriangle, ShieldCheck, CheckCircle2, AlertCircle, Info } from "lucide-react";

// Same wording as the backend (backend/freshness.js).
export const UNABLE_MESSAGE = "Unable to assess freshness from this image. Please upload a clearer picture.";
export const NO_SPOILAGE_MESSAGE = "No clear visible signs of spoilage detected.";

/** One status drives the badge, both cards and every icon, so they can never disagree. */
export function getStatus(a) {
  const valid = ["appears_fresh", "minor_concerns", "significant_deterioration", "cannot_assess"];
  if (valid.includes(a?.freshnessStatus)) return a.freshnessStatus;
  // Defensive fallback for older data: never assume "fresh" without evidence.
  if (a?.spoilageSuspected) return "significant_deterioration";
  if ((a?.freshnessObservations || []).length) return "appears_fresh";
  return "cannot_assess";
}

export function getObservations(a) {
  return (a?.freshnessObservations || [])
    .map((o) => (typeof o === "string" ? { text: o, tone: "neutral" } : { text: o?.text || o?.observation || "", tone: o?.tone || "neutral" }))
    .filter((o) => o.text);
}

const BADGES = {
  appears_fresh: { cls: "good", Icon: CheckCircle2, label: "Looks fresh · no visible spoilage" },
  minor_concerns: { cls: "warn", Icon: AlertTriangle, label: "Some freshness concerns" },
  significant_deterioration: { cls: "bad", Icon: AlertTriangle, label: "Possible spoilage" },
  cannot_assess: { cls: "neutral", Icon: AlertCircle, label: "Freshness not assessed" },
};

export function StatusBadge({ analysis }) {
  const status = getStatus(analysis);
  let b = BADGES[status];
  if (status === "minor_concerns" && analysis.spoilageSuspected) b = { cls: "bad", Icon: AlertTriangle, label: "Possible spoilage signs" };
  return <span className={`status ${b.cls}`} data-status={status}><b.Icon size={16} /> {b.label}</span>;
}

const toneIcon = {
  positive: <CheckCircle2 size={18} className="ic-good" />,
  concern: <AlertTriangle size={18} className="ic-warn" />,
  neutral: <Info size={18} className="ic-info" />,
};

export function FreshnessCard({ analysis }) {
  const status = getStatus(analysis);
  const obs = getObservations(analysis);
  const summary = status === "cannot_assess" ? UNABLE_MESSAGE : (analysis.freshnessSummary || "").trim();
  const SummaryIcon = { appears_fresh: CheckCircle2, minor_concerns: AlertTriangle, significant_deterioration: AlertTriangle, cannot_assess: AlertCircle }[status];

  return (
    <div className="card" data-testid="freshness-card">
      <h3 className="card-title"><span className="ci blue"><Eye size={18} /></span> Freshness Observations</h3>
      {summary && (
        <p className={`fresh-summary ${status}`}>
          <SummaryIcon size={20} />
          <span>{summary}</span>
        </p>
      )}
      {obs.length > 0 && (
        <ul className="obs-list">
          {obs.map((o) => <li key={o.text}>{toneIcon[o.tone] || toneIcon.neutral}<span>{o.text}</span></li>)}
        </ul>
      )}
      {!summary && obs.length === 0 && (
        <p className="muted">Not enough visible detail to describe the freshness of this food. Please upload a clearer, closer picture.</p>
      )}
      {analysis.assessmentNote && status !== "cannot_assess" && <p className="assess-note">{analysis.assessmentNote}</p>}
    </div>
  );
}

export function SpoilageCard({ analysis }) {
  const status = getStatus(analysis);
  const signs = analysis.spoilageSigns || [];
  const suspected = status === "significant_deterioration" || analysis.spoilageSuspected || signs.length > 0;
  const cls = suspected ? "card-warn" : status === "appears_fresh" ? "card-ok" : "";
  const iconCls = suspected ? "orange" : status === "appears_fresh" ? "green" : "teal";

  let body;
  if (status === "cannot_assess") {
    body = <p className="muted">Unable to check for spoilage from this image. Please upload a clearer picture.</p>;
  } else if (signs.length) {
    body = <ul className="warn-list">{signs.map((s) => <li key={s}><AlertTriangle size={18} />{s}</li>)}</ul>;
  } else if (suspected) {
    body = <p className="muted">Possible spoilage was suspected, but no specific sign could be described from this image. Treat the food with caution.</p>;
  } else {
    body = (
      <>
        <p className="muted">{NO_SPOILAGE_MESSAGE}</p>
        {status === "appears_fresh" && <p className="assess-note">This only reflects what is visible. It does not confirm that the food is safe to eat.</p>}
      </>
    );
  }

  return (
    <div className={`card ${cls}`} data-testid="spoilage-card">
      <h3 className="card-title">
        <span className={`ci ${iconCls}`}>
          {suspected ? <AlertTriangle size={18} /> : status === "appears_fresh" ? <ShieldCheck size={18} /> : <AlertCircle size={18} />}
        </span>{" "}
        Possible Signs of Spoilage
      </h3>
      {body}
    </div>
  );
}
