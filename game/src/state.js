// Game state and rules: the night, the cast, the bite, the fight,
// the ledger and the market. Rendering reads this; input pokes it.

import { HOLES, BAITS, SPECIES, UPGRADES, QUOTA, NIGHT_SECONDS, makeRng } from "./config.js";
import { sfx } from "./audio.js";

export function newGame(seed = 7) {
  return {
    rng: makeRng(seed),
    t: 0,                       // seconds since the night began (anim clock)
    phase: "aim",               // aim|waiting|bite|fight|caught|shop|dawn
    phaseT: 0,
    hole: 1,
    bait: 1,
    depth: 0.55,                // 0 just under ice .. 1 lake bed
    coins: 0,
    caught: [],                 // ledger entries {species, kg, coins}
    dex: new Set(),
    upgrades: { rod: 0, sonar: 0, bait: 0, thermos: 0 },
    nightLeft: NIGHT_SECONDS,
    aurora: 0.6,                // 0 calm .. 1 surging
    cracks: [0, 0, 0],          // ice damage per hole, 0..100
    blocked: [0, 0, 0],         // seconds a broken hole stays unusable
    lure: null,                 // {x,y} while waiting
    visitor: null,              // fish coming to look at the lure
    biteAt: 0,
    biteWindow: 0,
    fight: null,                // {species, kg, tension, progress, surge, surgeT, stamina}
    lastCatch: null,
    message: "",
    messageT: 0,
    particles: [],
    floaters: [],               // rising text {x,y,text,color,t}
    shake: 0,
    flash: 0,
    bestKg: 0,
    lost: 0,
    shopReturn: "aim",
    reeling: false,
    reelClickT: 0,
  };
}

export function say(g, text) { g.message = text; g.messageT = 3.2; }

export function auroraLevel(g) {
  // Slow swell with a surge roughly every 45 seconds.
  const wave = 0.5 + 0.5 * Math.sin(g.t * 0.14 - 1.2);
  return Math.min(1, 0.25 + wave * 0.85);
}

function pickSpecies(g) {
  const hole = HOLES[g.hole];
  const bait = BAITS[g.bait];
  const aurora = auroraLevel(g);
  let total = 0;
  const weights = SPECIES.map((sp) => {
    if (!sp.holes.includes(g.hole)) return 0;
    const depthFit = Math.exp(-Math.pow((sp.depth - g.depth) / 0.34, 2));
    let w = depthFit * [10, 5.5, 2.4, 0.8][sp.rarity];
    w *= 0.55 + aurora * sp.aurora * 0.55;
    if (sp.rarity >= 2) w *= bait.rareMul * (1 + g.upgrades.bait * 0.45);
    if (sp.rarity === 0) w /= bait.sizeMul;
    total += w;
    return w;
  });
  let roll = g.rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

function rollKg(g, sp) {
  const [lo, hi] = sp.kg;
  const skew = Math.pow(g.rng(), 1.6);           // big ones are rare
  return +(lo + (hi - lo) * skew * BAITS[g.bait].sizeMul).toFixed(1);
}

export function dropLine(g) {
  if (g.blocked[g.hole] > 0) { say(g, "That hole is broken ice — pick another!"); sfx.deny(); return; }
  g.phase = "waiting";
  g.phaseT = 0;
  const wait = (1.6 + g.rng() * 2.6) * BAITS[g.bait].waitMul;
  g.biteAt = wait;
  g.visitor = null;
  sfx.drop();
  say(g, "Line down… watch the lure. SPACE the instant it bites!");
}

export function reelInEmpty(g) {
  g.phase = "aim";
  g.phaseT = 0;
  g.visitor = null;
  say(g, "Reeled in empty. Change bait, depth or hole and try again.");
}

function startBite(g) {
  g.phase = "bite";
  g.phaseT = 0;
  g.biteWindow = 0.95 + g.upgrades.rod * 0.18;
  const sp = pickSpecies(g);
  g.visitor = { species: sp, kg: rollKg(g, sp) };
  sfx.bite();
  burst(g, HOLES[g.hole].x, 268 + g.depth * 430, 14, "#bfeaff");
}

export function strike(g) {
  if (g.phase !== "bite") return;
  const { species, kg } = g.visitor;
  g.phase = "fight";
  g.phaseT = 0;
  g.fight = {
    species, kg,
    tension: 34,
    progress: 6,
    surge: 0,                 // >0 while the fish runs
    surgeT: 1.1 + g.rng() * 1.4,
    warnT: 0,                 // telegraph before a surge
    stamina: 1,
    fishX: HOLES[g.hole].x + 190,
    fishY: 268 + g.depth * 430,
  };
  sfx.strike();
  g.shake = Math.max(g.shake, 4);
  say(g, `HOOKED! A ${species.name} — hold SPACE to reel, release on surges!`);
}

function loseFish(g, why) {
  g.lost++;
  g.fight = null;
  g.visitor = null;
  g.phase = "aim";
  g.phaseT = 0;
  say(g, why);
}

function landFish(g) {
  const f = g.fight;
  const sp = f.species;
  const coins = Math.round(sp.coins * (0.7 + (f.kg / sp.kg[1]) * 0.9));
  const isNew = !g.dex.has(sp.id);
  g.dex.add(sp.id);
  g.coins += coins;
  g.bestKg = Math.max(g.bestKg, f.kg);
  const entry = { species: sp, kg: f.kg, coins, isNew };
  g.caught.push(entry);
  g.lastCatch = entry;
  g.fight = null;
  g.visitor = null;
  g.phase = "caught";
  g.phaseT = 0;
  g.cracks[g.hole] = Math.min(100, g.cracks[g.hole] + 14 * HOLES[g.hole].crackRate);
  sfx.splash();
  sfx.catchJingle(sp.rarity);
  setTimeout(() => sfx.coin(), 350);
  burst(g, HOLES[g.hole].x, 250, 46, "#dff4ff");
  burst(g, HOLES[g.hole].x, 250, 22, "#ffd75e");
  g.floaters.push({ x: HOLES[g.hole].x, y: 190, text: `+${coins} coins`, color: "#ffd75e", t: 0 });
  g.shake = Math.max(g.shake, 6);
  g.flash = 0.35;
  if (g.coins >= QUOTA && g.coins - coins < QUOTA) say(g, "DAWN QUOTA REACHED! The ledger glows. Keep fishing for glory!");
}

export function burst(g, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = g.rng() * Math.PI * 2;
    const v = 40 + g.rng() * 190;
    g.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130,
      life: 0.55 + g.rng() * 0.7, t: 0, color, r: 2 + g.rng() * 3.5,
    });
  }
}

export function safeZone(g) {
  const widen = g.upgrades.rod * 7;
  return { lo: 26 - widen * 0.4, hi: 72 + widen };
}

export function update(g, dt) {
  g.t += dt;
  g.phaseT += dt;
  g.aurora = auroraLevel(g);
  if (g.messageT > 0) g.messageT -= dt;
  g.shake = Math.max(0, g.shake - dt * 14);
  g.flash = Math.max(0, g.flash - dt);
  for (let i = 0; i < 3; i++) {
    g.blocked[i] = Math.max(0, g.blocked[i] - dt);
    if (i !== g.hole) g.cracks[i] = Math.max(0, g.cracks[i] - dt * 1.6); // refreezes
  }
  g.particles = g.particles.filter((p) => {
    p.t += dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
    return p.t < p.life;
  });
  g.floaters = g.floaters.filter((f) => { f.t += dt; f.y -= 42 * dt; return f.t < 1.8; });

  if (g.phase !== "dawn" && g.phase !== "shop") {
    g.nightLeft -= dt;
    if (g.nightLeft <= 0) {
      g.nightLeft = 0;
      g.phase = "dawn";
      g.phaseT = 0;
      g.fight = null;
      sfx.dawn();
      return;
    }
  }

  if (g.phase === "waiting") {
    if (g.phaseT >= g.biteAt) startBite(g);
  } else if (g.phase === "bite") {
    if (g.phaseT >= g.biteWindow) {
      g.visitor = null;
      g.phase = "aim";
      g.phaseT = 0;
      g.lost++;
      sfx.escape();
      say(g, "Too slow — it spat the hook! Strike the instant you see the !");
    }
  } else if (g.phase === "fight" && g.fight) {
    updateFight(g, dt);
  }
}

function updateFight(g, dt) {
  const f = g.fight;
  const sp = f.species;
  const zone = safeZone(g);

  // Surge cycle: telegraph, then the fish runs. Reeling through a
  // surge is how lines snap; easing off is how you keep the fish.
  if (f.warnT > 0) {
    f.warnT -= dt;
    if (f.warnT <= 0) { f.surge = 0.85 + g.rng() * 0.5; sfx.surge(); g.shake = Math.max(g.shake, 3); }
  } else if (f.surge > 0) {
    f.surge -= dt;
  } else {
    f.surgeT -= dt * (0.7 + sp.fight * 0.45);
    if (f.surgeT <= 0) {
      f.warnT = 0.55;
      f.surgeT = 1.5 + g.rng() * 1.8;
      say(g, "It is about to RUN — get ready to release!");
    }
  }

  const rodEase = 1 - g.upgrades.rod * 0.14;
  if (g.reeling) {
    f.tension += (f.surge > 0 ? 62 : 30) * sp.fight * rodEase * dt;
    f.progress += (f.surge > 0 ? 2.5 : 11.5) * dt / Math.sqrt(sp.fight);
    g.reelClickT -= dt;
    if (g.reelClickT <= 0) { sfx.reel(); g.reelClickT = 0.07; }
  } else {
    f.tension -= 34 * dt;
    f.progress -= (f.surge > 0 ? 3.2 : 1.1) * dt;
  }
  if (f.surge > 0 && !g.reeling) f.tension += 7 * dt; // it still pulls
  f.tension = Math.max(0, f.tension);
  f.progress = Math.max(0, f.progress);
  f.stamina = Math.max(0.25, 1 - f.progress / 130);

  // The ice complains while you fight over it.
  g.cracks[g.hole] = Math.min(100, g.cracks[g.hole] + dt * 2.1 * HOLES[g.hole].crackRate * sp.fight);
  if (g.cracks[g.hole] >= 78 && g.rng() < dt * 0.7) sfx.crack();

  // Fish swims toward the hole as progress grows, thrashing sideways.
  const holeX = HOLES[g.hole].x;
  const rawX = holeX + (1 - f.progress / 100) * 230 * Math.sign(f.fishX - holeX || 1);
  const targetX = Math.max(330, Math.min(900, rawX));   // keep the fish clear of the HUD panels
  f.fishX += (targetX - f.fishX) * Math.min(1, dt * 2.2);
  const targetY = 268 + g.depth * 430 * (1 - f.progress / 160);
  f.fishY += (targetY - f.fishY) * Math.min(1, dt * 1.6);

  if (f.tension >= 100) {
    sfx.snap();
    burst(g, holeX, 300, 20, "#ffffff");
    loseFish(g, "SNAP! The line broke in the red. Release during surges!");
  } else if (g.cracks[g.hole] >= 100) {
    sfx.crack(); sfx.splash();
    g.blocked[g.hole] = 25;
    g.cracks[g.hole] = 30;
    g.shake = 10;
    loseFish(g, "THE ICE GAVE WAY! That hole is broken for a while — move!");
  } else if (f.progress <= 0 && g.phaseT > 6) {
    sfx.escape();
    loseFish(g, "It shook free in the slack. Keep the needle in the green!");
  } else if (f.progress >= 100) {
    landFish(g);
  } else if (f.tension > zone.hi && g.rng() < dt * 6) {
    burst(g, holeX, 262, 3, "#bfeaff");
  }
}

export function buyUpgrade(g, index) {
  const up = UPGRADES[index];
  const level = g.upgrades[up.id];
  if (level >= 3) { say(g, `${up.name} is already the best on the lake.`); sfx.deny(); return; }
  const price = up.prices[level];
  if (g.coins < price) { say(g, `Need ${price} coins for ${up.name} — back to the ice!`); sfx.deny(); return; }
  g.coins -= price;
  g.upgrades[up.id]++;
  if (up.id === "thermos") g.nightLeft += 25;
  sfx.buy();
  say(g, `${up.name} level ${g.upgrades[up.id]}! ${up.blurb}.`);
}

export function grade(g) {
  if (g.coins >= QUOTA * 1.8) return { letter: "S", title: "LEGEND OF THE LEDGER" };
  if (g.coins >= QUOTA) return { letter: "A", title: "QUOTA MET — DAWN RICH" };
  if (g.coins >= QUOTA * 0.65) return { letter: "B", title: "A FINE NIGHT'S CATCH" };
  if (g.coins >= QUOTA * 0.35) return { letter: "C", title: "THE LAKE WAS STINGY" };
  return { letter: "D", title: "MOSTLY STORIES" };
}
