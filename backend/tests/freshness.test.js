import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAnalysis, UNABLE_MESSAGE } from "../freshness.js";

// Simulated Gemini answers for the situations in the bug report.
const base = { foodName: "Red apples", description: "A few apples.", ingredients: ["Apple"], storageTips: ["Keep cool"], freshIngredients: ["Apple"] };

test("fresh-looking fruit: meaningful AI observations, no spoilage, no 'safe' claim", () => {
  const r = normalizeAnalysis({
    ...base,
    freshnessStatus: "appears_fresh",
    freshnessSummary: "The apples have glossy, evenly red skin with no visible bruises or soft spots. They are safe to eat.",
    freshnessObservations: [
      { observation: "Skin is evenly coloured with a natural gloss", tone: "positive" },
      { observation: "No wrinkles or dents are visible", tone: "positive" },
    ],
    spoilageSigns: [],
    spoilageSuspected: false,
    assessmentConfidence: "high",
    safetyWarning: "This food is safe to eat.",
  });
  assert.equal(r.freshnessStatus, "appears_fresh");
  assert.ok(r.freshnessSummary.includes("glossy"));
  assert.ok(!/safe to eat/i.test(r.freshnessSummary), "safety claim removed from summary");
  assert.equal(r.freshnessObservations.length, 2);
  assert.deepEqual(r.spoilageSigns, []);
  assert.equal(r.spoilageSuspected, false);
  assert.match(r.safetyWarning, /cannot guarantee/i);
});

test("fresh vegetables (model forgot the summary): still shows its observations", () => {
  const r = normalizeAnalysis({
    ...base, foodName: "Spinach", ingredients: ["Spinach"],
    freshnessStatus: "appears_fresh",
    freshnessObservations: [{ observation: "Leaves are deep green and look crisp", tone: "positive" }],
    assessmentConfidence: "medium",
  });
  assert.equal(r.freshnessStatus, "appears_fresh");
  assert.equal(r.freshnessObservations[0].tone, "positive");
});

test("minor concerns: concerns described, spoilage kept separate", () => {
  const r = normalizeAnalysis({
    ...base, foodName: "Bananas",
    freshnessStatus: "minor_concerns",
    freshnessSummary: "The bananas are ripe with several brown speckles.",
    freshnessObservations: [
      { observation: "Brown speckles across the peel", tone: "concern" },
      { observation: "Stems still look intact", tone: "positive" },
    ],
    spoilageSigns: [],
    assessmentConfidence: "high",
  });
  assert.equal(r.freshnessStatus, "minor_concerns");
  assert.equal(r.spoilageSuspected, false);
  assert.deepEqual(r.spoilageSigns, []);
  assert.match(r.safetyWarning, /throw it out/i);
});

test("significant deterioration: warning says do not eat, no green ticks, no cooking advice", () => {
  const r = normalizeAnalysis({
    ...base, foodName: "Strawberries", ingredients: ["Strawberry"], freshIngredients: [],
    freshnessStatus: "significant_deterioration",
    freshnessSummary: "Fuzzy grey mould covers several berries.",
    freshnessObservations: [
      { observation: "Fuzzy grey growth on the surface", tone: "concern" },
      { observation: "Some berries still look red", tone: "positive" },
    ],
    spoilageSigns: ["Fuzzy grey mould", "Mushy dark patches"],
    safetyWarning: "You can still eat it after cooking, it is fine to eat once cooked.",
    assessmentConfidence: "high",
  });
  assert.equal(r.spoilageSuspected, true);
  assert.equal(r.freshnessStatus, "significant_deterioration");
  assert.ok(r.freshnessObservations.every((o) => o.tone !== "positive"));
  assert.match(r.safetyWarning, /do not eat/i);
  assert.match(r.safetyWarning, /cooking does not make spoiled food safe/i);
  assert.ok(!/fine to eat/i.test(r.safetyWarning));
  assert.deepEqual(r.freshIngredients, []);
});

test("unclear / unassessable image: never assumed fresh", () => {
  const r = normalizeAnalysis({
    ...base,
    freshnessStatus: "cannot_assess",
    freshnessSummary: "Looks fresh!",
    freshnessObservations: [{ observation: "Looks fine", tone: "positive" }],
    assessmentConfidence: "low",
  });
  assert.equal(r.freshnessStatus, "cannot_assess");
  assert.equal(r.freshnessSummary, UNABLE_MESSAGE);
  assert.deepEqual(r.freshnessObservations, []);
  assert.deepEqual(r.spoilageSigns, []);
  assert.match(r.safetyWarning, /could not be assessed/i);
});

test("model says fresh but with LOW confidence -> cannot assess", () => {
  const r = normalizeAnalysis({
    ...base, freshnessStatus: "appears_fresh", freshnessSummary: "Seems fine.", assessmentConfidence: "low",
  });
  assert.equal(r.freshnessStatus, "cannot_assess");
});

test("model returns nothing about freshness at all -> cannot assess, not 'No specific observations'", () => {
  const r = normalizeAnalysis({ ...base });
  assert.equal(r.freshnessStatus, "cannot_assess");
  assert.equal(r.freshnessSummary, UNABLE_MESSAGE);
});

test("contradiction: 'appears_fresh' but spoilage signs listed -> escalated, flagged", () => {
  const r = normalizeAnalysis({
    ...base, freshnessStatus: "appears_fresh", freshnessSummary: "Looks great.",
    freshnessObservations: [{ observation: "Glossy skin", tone: "positive" }],
    spoilageSigns: ["Small white mould spot"], assessmentConfidence: "high",
  });
  assert.equal(r.freshnessStatus, "minor_concerns");
  assert.equal(r.spoilageSuspected, true);
  assert.match(r.safetyWarning, /do not eat/i);
});

test("contradiction: 'appears_fresh' but a concern observation -> minor concerns", () => {
  const r = normalizeAnalysis({
    ...base, freshnessStatus: "appears_fresh",
    freshnessObservations: [{ observation: "Slight wilting on outer leaves", tone: "concern" }], assessmentConfidence: "high",
  });
  assert.equal(r.freshnessStatus, "minor_concerns");
});

test("'none' placeholder items in spoilageSigns are dropped", () => {
  const r = normalizeAnalysis({
    ...base, freshnessStatus: "appears_fresh", freshnessSummary: "Clean, bright skin.",
    spoilageSigns: ["None"], assessmentConfidence: "high",
  });
  assert.deepEqual(r.spoilageSigns, []);
  assert.equal(r.spoilageSuspected, false);
});

test("missing status but spoilage reported -> treated cautiously", () => {
  const r = normalizeAnalysis({ ...base, spoilageSigns: ["Slimy film"], spoilageSuspected: true });
  assert.equal(r.freshnessStatus, "significant_deterioration");
  assert.equal(r.spoilageSuspected, true);
});
