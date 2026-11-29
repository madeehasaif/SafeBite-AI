import test from "node:test";
import assert from "node:assert/strict";
import { findViolations, filterIngredients, recipeViolations, effectivePreferences, cleanPreferences } from "../dietary.js";

const v = (t, p) => findViolations(t, p).map((x) => x.pref);

test("cleanPreferences ignores unknown / hostile values", () => {
  assert.deepEqual(cleanPreferences(["vegan", "constructor", "vegan", 5, "nope"]), ["vegan"]);
});
test("vegan covers vegetarian, dairy-free, egg-free", () => {
  assert.deepEqual(effectivePreferences(["vegan"]).sort(), ["dairy-free", "egg-free", "vegan", "vegetarian"]);
});
test("meat, dairy, egg and honey are caught for vegan", () => {
  for (const t of ["chicken stock", "butter", "free-range eggs", "honey", "paneer", "Greek yogurt"])
    assert.ok(v(t, ["vegan"]).length > 0, t);
});
test("plant-based look-alikes are allowed", () => {
  for (const t of ["eggplant", "coconut milk", "peanut butter", "butternut squash", "vegan cheese", "almond milk", "cream of tartar", "flax egg", "mushroom stock"])
    assert.deepEqual(v(t, ["vegan"]), [], t);
});
test("gluten-free catches wheat, flour, pasta; allows rice flour and gluten-free pasta", () => {
  for (const t of ["all-purpose flour", "spaghetti", "soy sauce", "oats", "roti"]) assert.ok(v(t, ["gluten-free"]).length, t);
  for (const t of ["rice flour", "gluten-free pasta", "tamari", "chickpea flour", "rice noodles"]) assert.deepEqual(v(t, ["gluten-free"]), [], t);
});
test("low-carb catches starches and sugar; allows cauliflower rice, almond flour", () => {
  for (const t of ["white rice", "potatoes", "sugar", "bread"]) assert.ok(v(t, ["low-carb"]).length, t);
  for (const t of ["cauliflower rice", "almond flour", "zucchini noodles", "sugar snap peas"]) assert.deepEqual(v(t, ["low-carb"]), [], t);
});
test("egg-free", () => {
  assert.ok(v("mayonnaise", ["egg-free"]).length);
  assert.deepEqual(v("egg-free noodles", ["egg-free"]), []);
});
test("filterIngredients explains which preference blocked an item", () => {
  const r = filterIngredients(["chicken", "rice", "onion"], ["vegetarian"]);
  assert.deepEqual(r.allowed, ["rice", "onion"]);
  assert.equal(r.removed[0].item, "chicken");
  assert.deepEqual(r.removed[0].labels, ["Vegetarian"]);
});
test("recipeViolations checks name + ingredients, and protein for high-protein", () => {
  const r = { name: "Veg curry", ingredients: [{ item: "potato" }, { item: "ghee" }] };
  assert.ok(recipeViolations(r, ["dairy-free"]).length);
  assert.ok(recipeViolations({ name: "Salad", ingredients: [{ item: "lettuce" }] }, ["high-protein"])[0].missingProtein);
  assert.deepEqual(recipeViolations({ name: "Lentil soup", ingredients: [{ item: "red lentils" }, { item: "onion" }] }, ["vegan", "high-protein"]), []);
});
