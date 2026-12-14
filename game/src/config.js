// Static data for The Aurora Ledger: holes, baits, species, upgrades.
// Every number the balance depends on lives here so the other modules
// stay about behaviour, not tuning.

export const W = 1280;
export const H = 800;
export const ICE_Y = 232;          // top surface of the ice
export const WATER_Y = 268;        // underside of the ice / waterline
export const FLOOR_Y = 748;        // lake bed
export const QUOTA = 300;          // dawn quota, in coins
export const NIGHT_SECONDS = 180;  // one night of fishing

// Three drilled holes. Each is a different spot: depth profile, which
// species haunt it, and how fast the ice around it cracks.
export const HOLES = [
  { name: "SHALLOW REEDS", x: 330, maxDepth: 0.55, crackRate: 0.55,
    blurb: "small fish, fast bites", tag: "EASY" },
  { name: "THE CRACK", x: 640, maxDepth: 0.82, crackRate: 1.35,
    blurb: "rich water, thin ice", tag: "RISKY" },
  { name: "DEEP LEDGE", x: 950, maxDepth: 1.0, crackRate: 0.8,
    blurb: "slow bites, huge fish", tag: "DEEP" },
];

// Baits bias which species strike and how patient you must be.
export const BAITS = [
  { name: "KRILL", key: "1", waitMul: 0.75, sizeMul: 0.9, rareMul: 0.7,
    blurb: "fast bites, small fish" },
  { name: "GLOWWORM", key: "2", waitMul: 1.0, sizeMul: 1.1, rareMul: 1.5,
    blurb: "draws the strange ones" },
  { name: "SILVER SPOON", key: "3", waitMul: 1.25, sizeMul: 1.35, rareMul: 1.0,
    blurb: "slow, but heavy fish" },
];

// Twelve species. depth = preferred depth band (0 surface, 1 lake bed),
// holes = which spots they visit, rarity 0 common .. 3 legendary,
// aurora = extra weight while the aurora is surging.
export const SPECIES = [
  { id: "perch",    name: "Frost Perch",     kg: [0.3, 1.2],  coins: 8,   rarity: 0, depth: 0.25, holes: [0, 1],    aurora: 0.4, body: "#e8a13c", belly: "#f7d774", fin: "#c96a1e", pattern: "stripes", fight: 0.7 },
  { id: "minnow",   name: "Glass Minnow",    kg: [0.1, 0.5],  coins: 5,   rarity: 0, depth: 0.15, holes: [0],       aurora: 0.3, body: "#bfe6f2", belly: "#ffffff", fin: "#7fc4dd", pattern: "plain",   fight: 0.45 },
  { id: "pike",     name: "Reed Pike",       kg: [1.0, 4.5],  coins: 22,  rarity: 1, depth: 0.4,  holes: [0, 1],    aurora: 0.6, body: "#5d8a4a", belly: "#d8e6a8", fin: "#3c5c2e", pattern: "spots",   fight: 1.15 },
  { id: "burbot",   name: "Lantern Burbot",  kg: [0.8, 3.2],  coins: 26,  rarity: 1, depth: 0.7,  holes: [1, 2],    aurora: 1.2, body: "#7a5c3e", belly: "#e8c98a", fin: "#54402a", pattern: "glow",    fight: 1.0 },
  { id: "char",     name: "Ember Char",      kg: [0.6, 2.4],  coins: 30,  rarity: 1, depth: 0.55, holes: [1, 2],    aurora: 1.0, body: "#c44b32", belly: "#f2a65a", fin: "#8c2f1e", pattern: "spots",   fight: 1.05 },
  { id: "whitefish",name: "Moon Whitefish",  kg: [0.5, 2.0],  coins: 24,  rarity: 1, depth: 0.35, holes: [0, 2],    aurora: 1.4, body: "#dfe9f5", belly: "#ffffff", fin: "#a9c2dd", pattern: "plain",   fight: 0.9 },
  { id: "catfish",  name: "Silt Catfish",    kg: [2.0, 7.0],  coins: 42,  rarity: 2, depth: 0.9,  holes: [1, 2],    aurora: 0.8, body: "#4a4a68", belly: "#9a9ab8", fin: "#32324a", pattern: "whiskers",fight: 1.35 },
  { id: "trout",    name: "Aurora Trout",    kg: [0.8, 3.0],  coins: 55,  rarity: 2, depth: 0.45, holes: [1, 2],    aurora: 2.6, body: "#2e9e8f", belly: "#b8f2d8", fin: "#e86aa8", pattern: "rainbow", fight: 1.2 },
  { id: "eel",      name: "Violet Eel",      kg: [1.2, 4.0],  coins: 60,  rarity: 2, depth: 0.8,  holes: [2],       aurora: 2.0, body: "#7b4fd0", belly: "#c9a8ff", fin: "#55309c", pattern: "glow",    fight: 1.3 },
  { id: "sturgeon", name: "Aurora Sturgeon", kg: [6.0, 14.0], coins: 120, rarity: 3, depth: 0.75, holes: [2],       aurora: 3.2, body: "#3e6e8e", belly: "#cfe8f5", fin: "#274a63", pattern: "plates",  fight: 1.7 },
  { id: "koi",      name: "Dawn Koi",        kg: [1.5, 4.5],  coins: 95,  rarity: 3, depth: 0.3,  holes: [0, 1, 2], aurora: 3.6, body: "#f5f0e6", belly: "#ffffff", fin: "#e86a3c", pattern: "koi",     fight: 1.25 },
  { id: "leviathan",name: "The Ledger Leviathan", kg: [12.0, 22.0], coins: 220, rarity: 3, depth: 0.95, holes: [2], aurora: 4.5, body: "#1e3a5c", belly: "#7fd8c9", fin: "#12263e", pattern: "glow", fight: 2.1 },
];

export const RARITY_NAMES = ["COMMON", "UNCOMMON", "RARE", "LEGENDARY"];
export const RARITY_COLORS = ["#cfe3f5", "#7fe0a8", "#6ec3ff", "#ffd75e"];

// Dawn-market upgrades. level caps at 3; price grows per level.
export const UPGRADES = [
  { id: "rod",    name: "BENDY ROD",    prices: [40, 80, 140], blurb: "wider SAFE zone, slower tension" },
  { id: "sonar",  name: "SONAR LANTERN",prices: [35, 70, 120], blurb: "see species + depth before you drop" },
  { id: "bait",   name: "RICH BAIT TIN",prices: [30, 65, 110], blurb: "rarer, heavier fish strike" },
  { id: "thermos",name: "HOT THERMOS",  prices: [25, 50, 90],  blurb: "+25s of night, steadier hands" },
];

// Deterministic RNG so screenshots and tests replay exactly.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
