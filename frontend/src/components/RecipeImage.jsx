import { useState } from "react";

// Pick a friendly emoji + colours from the dish name, so the fallback still looks appetising.
const EMOJI = [
  [/soup|stew|broth|dal|dhal/i, "🍲"], [/salad|slaw/i, "🥗"], [/pasta|spaghetti|noodle/i, "🍝"], [/curry|masala/i, "🍛"],
  [/rice|biryani|pulao|risotto/i, "🍚"], [/egg|omelet|omelette|frittata/i, "🍳"], [/sandwich|toast|wrap/i, "🥪"],
  [/pizza/i, "🍕"], [/taco|burrito/i, "🌮"], [/potato|fries|roast/i, "🥔"], [/tomato/i, "🍅"], [/pancake|waffle/i, "🥞"],
  [/fish|salmon|tuna/i, "🐟"], [/chicken/i, "🍗"], [/bowl|stir[- ]?fry|veg/i, "🥘"], [/cake|dessert|sweet/i, "🍰"],
];
const GRADIENTS = [
  ["#bfe0c9", "#ffd9b3"], ["#ffe1c4", "#f7b58a"], ["#d7ecc7", "#9fcf9a"], ["#ffe9b8", "#f3b56b"], ["#cfe8e3", "#a6d2c5"],
];
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// Shows the dish photo; falls back to a pretty placeholder if there is no photo or it fails to load.
export default function RecipeImage({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    const emoji = EMOJI.find(([re]) => re.test(alt))?.[1] || "🍽️";
    const [a, b] = GRADIENTS[hash(alt) % GRADIENTS.length];
    return (
      <div className={`img-fallback ${className}`} aria-label={alt} role="img" style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
        <span className="fallback-emoji" aria-hidden="true">{emoji}</span>
        <span>{alt}</span>
      </div>
    );
  }
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
}
