"use strict";
// The lake's eight residents. Deeper casts and better bait shift the odds
// toward the rare end of this table; every catch is weighed and priced.
const SPECIES = [
  { name: "Dawn Minnow", rarity: "Common", minKg: 0.08, maxKg: 0.35, pricePerKg: 18, body: "#b8c9c4", fin: "#7fa39b", depth: 0.0 },
  { name: "Amber Perch", rarity: "Common", minKg: 0.25, maxKg: 1.1, pricePerKg: 26, body: "#e0a458", fin: "#b96f2e", depth: 0.1 },
  { name: "Reed Pike", rarity: "Uncommon", minKg: 0.7, maxKg: 2.6, pricePerKg: 34, body: "#7d9b62", fin: "#4d6b3a", depth: 0.3 },
  { name: "Mirror Carp", rarity: "Uncommon", minKg: 0.9, maxKg: 3.4, pricePerKg: 38, body: "#c9b18a", fin: "#93764a", depth: 0.35 },
  { name: "Lantern Trout", rarity: "Rare", minKg: 0.6, maxKg: 2.2, pricePerKg: 72, body: "#d97757", fin: "#8e3b2f", depth: 0.55 },
  { name: "Moon Catfish", rarity: "Rare", minKg: 1.8, maxKg: 5.5, pricePerKg: 84, body: "#5d6f8e", fin: "#33415c", depth: 0.65 },
  { name: "Gilded Sturgeon", rarity: "Epic", minKg: 3.0, maxKg: 8.5, pricePerKg: 150, body: "#c8a24a", fin: "#7d5f1e", depth: 0.85 },
  { name: "The Ledger Koi", rarity: "Legendary", minKg: 2.4, maxKg: 4.8, pricePerKg: 320, body: "#f2e3c6", fin: "#c8102e", depth: 1.0 },
];
const BAITS = [
  { name: "Crumb Bait", cost: 0, luck: 0 },
  { name: "Honey Worms", cost: 45, luck: 0.14 },
  { name: "Starlight Lure", cost: 120, luck: 0.3 },
];
const RODS = [
  { name: "Willow Rod", cost: 0, strength: 1 },
  { name: "Cedar Rod", cost: 60, strength: 1.35 },
  { name: "Ledger Rod", cost: 150, strength: 1.8 },
];
function rollCatch(random, castDepth, baitLuck) {
  const luck = clamp(castDepth * 0.75 + baitLuck, 0, 1.15);
  let best = SPECIES[0];
  let bestScore = -Infinity;
  for (const species of SPECIES) {
    const distance = Math.abs(species.depth - luck);
    const score = random() * 0.9 - distance * 1.15 + (species.depth > 0.8 ? luck * 0.25 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = species;
    }
  }
  const weightKg = best.minKg + Math.pow(random(), 1.6) * (best.maxKg - best.minKg);
  const price = Math.max(2, Math.round(weightKg * best.pricePerKg));
  const fight = 0.55 + (weightKg / best.maxKg) * 0.8 + best.depth * 0.55;
  return { species: best, weightKg, price, fight };
}
