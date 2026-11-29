// End-to-end tests of ai.js with a FAKE Gemini client (no API key or internet needed).
import test from "node:test";
import assert from "node:assert/strict";
import { analyzeImage, generateRecipes, generateCookRecipes, suggestSubstitutes, askAssistant, _setClientForTests } from "../ai.js";
import { UNABLE_MESSAGE } from "../freshness.js";

globalThis.fetch = async () => ({ ok: false }); // no real photo lookups in tests

// Fake client: each call returns the next scripted reply (object => JSON, string => text).
function fake(...replies) {
  const calls = [];
  _setClientForTests({
    models: {
      generateContent: async (req) => {
        calls.push(req);
        const r = replies.shift();
        if (r instanceof Error) throw r;
        return { text: typeof r === "string" ? r : JSON.stringify(r) };
      },
    },
  });
  return calls;
}
const img = Buffer.from("x");
const ok = { containsFood: true, imageClear: true, reason: "ok", confidence: "high", foodName: "Tomatoes", description: "d", ingredients: ["Tomato"], storageTips: ["a"], freshIngredients: ["Tomato"] };

test("analyze: fresh fruit", async () => {
  fake({ ...ok, freshnessStatus: "appears_fresh", freshnessSummary: "Plump, glossy red skin with no marks.", freshnessObservations: [{ observation: "Even red colour", tone: "positive" }], spoilageSigns: [], spoilageSuspected: false, assessmentConfidence: "high", safetyWarning: "Visual checks cannot guarantee safety." });
  const a = await analyzeImage(img, "image/jpeg");
  assert.equal(a.freshnessStatus, "appears_fresh");
  assert.equal(a.spoilageSuspected, false);
  assert.ok(a.freshnessObservations.length === 1 && a.freshnessSummary);
});
test("analyze: damaged food", async () => {
  fake({ ...ok, freshnessStatus: "significant_deterioration", freshnessSummary: "White mould on several tomatoes.", freshnessObservations: [{ observation: "White fuzzy mould", tone: "concern" }], spoilageSigns: ["White fuzzy mould"], spoilageSuspected: true, assessmentConfidence: "high", safetyWarning: "Do not eat." });
  const a = await analyzeImage(img, "image/jpeg");
  assert.equal(a.spoilageSuspected, true);
  assert.match(a.safetyWarning, /do not eat/i);
});
test("analyze: food visible but freshness not judgeable", async () => {
  fake({ ...ok, freshnessStatus: "cannot_assess", freshnessObservations: [], spoilageSigns: [], assessmentConfidence: "low" });
  const a = await analyzeImage(img, "image/jpeg");
  assert.equal(a.freshnessSummary, UNABLE_MESSAGE);
});
test("analyze: blurry image is rejected with the 'upload a clearer picture' message", async () => {
  fake({ containsFood: true, imageClear: false, reason: "blurry" });
  await assert.rejects(() => analyzeImage(img, "image/jpeg"), (e) => e.code === "UNCLEAR_IMAGE" && e.message === UNABLE_MESSAGE);
});
test("analyze: non-food rejected", async () => {
  fake({ containsFood: false, imageClear: true, reason: "car" });
  await assert.rejects(() => analyzeImage(img, "image/jpeg"), (e) => e.code === "NOT_FOOD");
});

const recipe = (name, items, steps = ["Cook it."]) => ({ name, description: "d", prepTime: "5 mins", cookTime: "10 mins", servings: "2", ingredients: items.map((i) => ({ item: i, quantity: "1" })), steps, tips: [] });

test("recipes: non-compliant recipe is rejected and retried with feedback", async () => {
  const calls = fake(
    { recipes: [recipe("Butter Tomato Pasta", ["tomato", "butter"]), recipe("Tomato Salad", ["tomato", "olive oil"])] },
    { recipes: [recipe("Roasted Tomato Soup", ["tomato", "onion", "olive oil"])] }
  );
  const r = await generateRecipes({ foodName: "Tomatoes", ingredients: ["Tomato"], freshIngredients: ["Tomato"], spoilageSuspected: false }, ["vegan"]);
  assert.equal(r.recipes.length, 2);
  assert.ok(r.recipes.every((x) => !/butter/i.test(JSON.stringify(x.ingredients))));
  assert.equal(calls.length, 2);
  assert.match(calls[1].contents[0].parts[0].text, /BROKE THE RULES/);
});
test("recipes: ingredients that all conflict -> explanation, no recipes, no API call", async () => {
  const calls = fake();
  const r = await generateRecipes({ foodName: "Chicken", ingredients: ["Chicken"], freshIngredients: ["Chicken"], spoilageSuspected: false }, ["vegetarian"]);
  assert.deepEqual(r.recipes, []);
  assert.match(r.message, /Vegetarian/);
  assert.equal(calls.length, 0);
});
test("recipes: spoiled food is never used", async () => {
  const calls = fake();
  const r = await generateRecipes({ foodName: "Mouldy bread", ingredients: ["Bread"], freshIngredients: [], spoilageSuspected: true }, []);
  assert.equal(r.recipes.length, 0);
  assert.match(r.message, /does not make spoiled food safe/);
  assert.equal(calls.length, 0);
});
test("cook: removes conflicting + spoiled ingredients and explains", async () => {
  fake({ recipes: [recipe("Rice Bowl", ["rice", "onion"]), recipe("Fried Onion Rice", ["rice", "onion", "oil"]), recipe("Onion Rice Soup", ["rice", "onion"])], ignoredItems: ["laptop"] });
  const r = await generateCookRecipes(["chicken", "rice", "onion", "moldy tomato", "laptop"], ["vegetarian"]);
  assert.equal(r.recipes.length, 3);
  const notes = r.notes.join(" ");
  assert.match(notes, /left out chicken/);
  assert.match(notes, /moldy tomato/);
  assert.match(notes, /laptop/);
  assert.ok(r.recipes.every((x) => x.id.startsWith("r_")));
});
test("cook: nothing usable -> conflict message", async () => {
  fake();
  const r = await generateCookRecipes(["chicken", "fish"], ["vegan"]);
  assert.deepEqual(r.recipes, []);
  assert.match(r.message, /Vegan/);
});
test("cook: asks for at least one ingredient", async () => {
  await assert.rejects(() => generateCookRecipes([], []), (e) => e.code === "NO_INGREDIENTS");
});
const curry = { name: "Pancakes", ingredients: [{ item: "flour", quantity: "1 cup" }, { item: "butter", quantity: "2 tbsp" }], steps: ["Mix."] };
test("substitute: filters unsuitable options and keeps the safety note", async () => {
  fake({ role: "Adds richness", substitutes: [
    { name: "Ghee", amount: "same", tasteTexture: "Nutty" },
    { name: "Olive oil", amount: "2 tbsp", tasteTexture: "Slightly fruity, softer crumb" },
    { name: "Raw chicken", amount: "1", tasteTexture: "no" },
  ] });
  const r = await suggestSubstitutes({ recipe: curry, ingredient: "butter", preferences: ["dairy-free"] });
  assert.deepEqual(r.substitutes.map((s) => s.name), ["Olive oil"]);
  assert.match(r.safetyNote, /never makes spoiled/);
  assert.equal(r.quantityInRecipe, "2 tbsp");
});
test("substitute: ingredient must be in the recipe", async () => {
  await assert.rejects(() => suggestSubstitutes({ recipe: curry, ingredient: "caviar" }), (e) => e.code === "BAD_REQUEST");
});
test("substitute: no suitable options returns a clear message", async () => {
  fake({ role: "x", substitutes: [{ name: "Butter", amount: "1", tasteTexture: "same" }] });
  const r = await suggestSubstitutes({ recipe: curry, ingredient: "butter", preferences: ["vegan"] });
  assert.equal(r.substitutes.length, 0);
  assert.ok(r.message);
});
test("chat: sends history, recipe context and preferences", async () => {
  const calls = fake("Try olive oil.");
  const r = await askAssistant({ messages: [{ role: "assistant", text: "hi" }, { role: "user", text: "Replace butter?" }], context: { name: "Pancakes", ingredients: [{ item: "butter" }] }, preferences: ["vegan"] });
  assert.equal(r.reply, "Try olive oil.");
  assert.equal(calls[0].contents[0].role, "user"); // leading assistant greeting dropped
  assert.match(calls[0].config.systemInstruction, /Pancakes/);
  assert.match(calls[0].config.systemInstruction, /Vegan/);
});
test("chat: needs a user question", async () => {
  await assert.rejects(() => askAssistant({ messages: [] }), (e) => e.code === "BAD_REQUEST");
});
