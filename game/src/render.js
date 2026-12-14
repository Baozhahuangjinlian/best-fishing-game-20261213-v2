// All drawing. One canvas, one cross-section: aurora sky above the
// ice, the whole underwater world below it, HUD panels at the edges
// so the middle of the frame is always the fishing.

import { W, H, ICE_Y, WATER_Y, FLOOR_Y, HOLES, BAITS, SPECIES, UPGRADES, QUOTA, RARITY_NAMES, RARITY_COLORS } from "./config.js";
import { safeZone } from "./state.js";

export const LAYOUT = {
  baitRects: BAITS.map((_, i) => ({ x: 28, y: 150 + i * 58, w: 186, h: 50 })),
  shopRects: UPGRADES.map((_, i) => ({ x: 240 + (i % 2) * 400, y: 190 + Math.floor(i / 2) * 118, w: 380, h: 104 })),
};

const FONT = "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";
const STARS = Array.from({ length: 170 }, (_, i) => ({
  x: (i * 173.3) % W, y: (i * 97.7) % 210, r: 0.7 + ((i * 37) % 10) / 6, tw: i * 0.7,
}));
const BUBBLES = Array.from({ length: 46 }, (_, i) => ({
  x: 250 + ((i * 211.7) % 800), off: (i * 61.3) % 460, r: 1.5 + ((i * 29) % 10) / 3, sp: 12 + (i % 5) * 5,
}));
const AMBIENT = [
  { sp: 0, y: 360, sp2: 26, ph: 0.0, s: 0.55 },
  { sp: 5, y: 430, sp2: -19, ph: 2.1, s: 0.7 },
  { sp: 2, y: 520, sp2: 15, ph: 4.0, s: 0.9 },
  { sp: 3, y: 620, sp2: -12, ph: 1.2, s: 0.85 },
  { sp: 6, y: 690, sp2: 9, ph: 5.3, s: 1.05 },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function panel(ctx, x, y, w, h, fill = "rgba(8,22,38,0.82)") {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = "rgba(140,210,255,0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
function text(ctx, s, x, y, size, color = "#eaf6ff", align = "left", weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}
function shadowText(ctx, s, x, y, size, color, align = "center") {
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = "rgba(4,16,30,0.85)";
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function drawFish(ctx, sp, x, y, len, dir = 1, t = 0, mouthOpen = 0, alpha = 1) {
  const hgt = len * 0.34;
  const wig = Math.sin(t * 7 + x * 0.01) * len * 0.045;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.66, -hgt * 0.85 + wig, -len * 0.7, -hgt * 0.95 + wig);
  ctx.quadraticCurveTo(-len * 0.58, 0, -len * 0.7, hgt * 0.95 + wig);
  ctx.quadraticCurveTo(-len * 0.66, hgt * 0.85 + wig, -len * 0.42, 0);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.62, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.48, 0);
  ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.3, -hgt * 0.4);
  ctx.quadraticCurveTo(len * 0.52, -hgt * 0.12, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, hgt * 0.16, len * 0.3, hgt * 0.42);
  ctx.quadraticCurveTo(-len * 0.1, hgt * 0.62, -len * 0.48, 0);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -hgt * 0.44);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.95, len * 0.2, -hgt * 0.4);
  ctx.quadraticCurveTo(0, -hgt * 0.3, -len * 0.18, -hgt * 0.44);
  ctx.fill();
  // pectoral fin
  ctx.save();
  ctx.translate(len * 0.16, hgt * 0.18);
  ctx.rotate(0.7 + Math.sin(t * 9) * 0.25);
  ctx.beginPath();
  ctx.ellipse(0, hgt * 0.22, len * 0.07, hgt * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // patterns, clipped to the body
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, len * 0.5, hgt * 0.55, 0, 0, Math.PI * 2);
  ctx.clip();
  if (sp.pattern === "stripes") {
    ctx.fillStyle = "rgba(60,35,10,0.55)";
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.34 + i * len * 0.16, -hgt / 2, len * 0.055, hgt);
  } else if (sp.pattern === "spots" || sp.pattern === "koi") {
    ctx.fillStyle = sp.pattern === "koi" ? "rgba(232,106,60,0.85)" : "rgba(255,240,190,0.75)";
    for (let i = 0; i < 9; i++) {
      const px = -len * 0.38 + ((i * 53) % 80) / 100 * len;
      const py = -hgt * 0.32 + ((i * 37) % 60) / 100 * hgt;
      ctx.beginPath(); ctx.arc(px, py, len * (sp.pattern === "koi" ? 0.075 : 0.035), 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === "rainbow") {
    const cols = ["#ff6b9d", "#ffb35e", "#7fe0a8", "#6ec3ff"];
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.globalAlpha = alpha * 0.75; ctx.fillRect(-len / 2, -hgt / 2 + i * hgt / 4, len, hgt / 5); });
    ctx.globalAlpha = alpha;
  } else if (sp.pattern === "plates") {
    ctx.strokeStyle = "rgba(230,245,255,0.45)";
    ctx.lineWidth = Math.max(2, len * 0.02);
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.36 + i * len * 0.15, -hgt * 0.42);
      ctx.lineTo(-len * 0.3 + i * len * 0.15, hgt * 0.42);
      ctx.stroke();
    }
  } else if (sp.pattern === "glow") {
    ctx.fillStyle = "#a8ffe9";
    ctx.shadowColor = "#5effd8";
    ctx.shadowBlur = 14;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.36 + i * len * 0.12, Math.sin(i * 1.7) * hgt * 0.14, Math.max(2.5, len * 0.028), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
  if (sp.pattern === "whiskers") {
    ctx.strokeStyle = sp.belly;
    ctx.lineWidth = Math.max(2, len * 0.016);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.48, s * hgt * 0.12);
      ctx.quadraticCurveTo(len * 0.66, s * hgt * 0.3, len * 0.72, s * hgt * 0.55);
      ctx.stroke();
    }
  }
  // gill + eye + mouth
  ctx.strokeStyle = "rgba(10,25,40,0.45)";
  ctx.lineWidth = Math.max(2, len * 0.018);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, hgt * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(len * 0.38, -hgt * 0.14, Math.min(9, Math.max(3, len * 0.045)), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#10222f";
  ctx.beginPath(); ctx.arc(len * 0.395, -hgt * 0.14, Math.min(5, Math.max(1.8, len * 0.026)), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(10,25,40,0.7)";
  ctx.lineWidth = Math.max(2, len * 0.02);
  ctx.beginPath();
  if (mouthOpen > 0.05) {
    ctx.fillStyle = "#7a2436";
    ctx.ellipse(len * 0.5, hgt * 0.05, Math.min(11, len * 0.04), hgt * 0.16 * mouthOpen + 2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.arc(len * 0.47, hgt * 0.08, len * 0.05, 0.4, 2.2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSky(ctx, g) {
  const grad = ctx.createLinearGradient(0, 0, 0, ICE_Y);
  grad.addColorStop(0, "#06122e");
  grad.addColorStop(0.55, "#0d2a52");
  grad.addColorStop(1, "#1d4a6e");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, ICE_Y + 4);
  for (const s of STARS) {
    ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(g.t * 0.8 + s.tw));
    ctx.fillStyle = "#eaf6ff";
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon
  ctx.fillStyle = "#f7efc9";
  ctx.shadowColor = "#f7efc9"; ctx.shadowBlur = 34;
  ctx.beginPath(); ctx.arc(1172, 58, 27, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(190,175,130,0.5)";
  ctx.beginPath(); ctx.arc(1162, 50, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1182, 68, 4.5, 0, Math.PI * 2); ctx.fill();
  // aurora ribbons — the drama of the cover
  const bands = [
    { y: 42, amp: 30, col: "rgba(80,255,170,", w: 46, sp: 0.5 },
    { y: 78, amp: 38, col: "rgba(70,220,255,", w: 60, sp: 0.36 },
    { y: 118, amp: 30, col: "rgba(190,110,255,", w: 42, sp: 0.28 },
  ];
  for (const b of bands) {
    for (let pass = 0; pass < 3; pass++) {
      ctx.beginPath();
      for (let x = -40; x <= W + 40; x += 16) {
        const y = b.y + Math.sin(x * 0.004 + g.t * b.sp) * b.amp
          + Math.sin(x * 0.011 - g.t * b.sp * 1.7) * b.amp * 0.4 + pass * 13;
        if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = b.col + (g.aurora * (0.34 - pass * 0.09)).toFixed(3) + ")";
      ctx.lineWidth = b.w - pass * 13;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    // falling curtains
    ctx.lineWidth = 3;
    for (let x = 30; x < W; x += 34) {
      const y = b.y + Math.sin(x * 0.004 + g.t * b.sp) * b.amp + Math.sin(x * 0.011 - g.t * b.sp * 1.7) * b.amp * 0.4;
      const len = 44 + 30 * Math.sin(x * 0.02 + g.t * 0.9);
      ctx.strokeStyle = b.col + (g.aurora * 0.16).toFixed(3) + ")";
      ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + 6, y + 8 + len); ctx.stroke();
    }
  }
  // distant pines + hills
  ctx.fillStyle = "#0a2238";
  ctx.beginPath();
  ctx.moveTo(0, ICE_Y);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, ICE_Y - 16 - 22 * Math.abs(Math.sin(x * 0.006 + 2)));
  ctx.lineTo(W, ICE_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#071a2c";
  for (let i = 0; i < 26; i++) {
    const x = (i * 97) % W, h = 34 + ((i * 41) % 30);
    if (x > 220 && x < 1060) continue;
    ctx.beginPath();
    ctx.moveTo(x - 13, ICE_Y); ctx.lineTo(x, ICE_Y - h); ctx.lineTo(x + 13, ICE_Y);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, g) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, "#175d7d");
  grad.addColorStop(0.35, "#0f4468");
  grad.addColorStop(0.75, "#082c4c");
  grad.addColorStop(1, "#051e38");
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // light shafts from the holes
  for (const hole of HOLES) {
    const shaft = ctx.createLinearGradient(0, WATER_Y, 0, FLOOR_Y);
    shaft.addColorStop(0, "rgba(170,230,255,0.20)");
    shaft.addColorStop(1, "rgba(170,230,255,0)");
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(hole.x - 42, WATER_Y);
    ctx.lineTo(hole.x + 42, WATER_Y);
    ctx.lineTo(hole.x + 120, FLOOR_Y);
    ctx.lineTo(hole.x - 120, FLOOR_Y);
    ctx.closePath(); ctx.fill();
  }
  // depth zone labels
  text(ctx, "SHALLOWS", 238, 356, 13, "rgba(190,230,255,0.55)", "left", 800);
  text(ctx, "MID-WATER", 238, 516, 13, "rgba(190,230,255,0.45)", "left", 800);
  text(ctx, "THE DEEP", 238, 676, 13, "rgba(190,230,255,0.4)", "left", 800);
  // ambient fish
  for (const a of AMBIENT) {
    const span = 860;
    let x = 230 + (((g.t * a.sp2 + a.ph * 200) % span) + span) % span;
    const dir = a.sp2 > 0 ? 1 : -1;
    if (dir < 0) x = 1090 - (x - 230);
    drawFish(ctx, SPECIES[a.sp], x, a.y + Math.sin(g.t * 0.9 + a.ph) * 9, 92 * a.s, dir, g.t + a.ph, 0, 0.5);
  }
  // bubbles
  ctx.strokeStyle = "rgba(200,240,255,0.55)";
  ctx.lineWidth = 1.4;
  for (const b of BUBBLES) {
    const y = FLOOR_Y - ((g.t * b.sp + b.off) % 470);
    ctx.beginPath(); ctx.arc(b.x + Math.sin(g.t * 2 + b.off) * 4, y, b.r, 0, Math.PI * 2); ctx.stroke();
  }
  // lake bed: rocks + kelp
  ctx.fillStyle = "#0a2c42";
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 64) ctx.lineTo(x, FLOOR_Y + 14 * Math.sin(x * 0.01 + 1) + ((x * 7) % 13));
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 15; i++) {
    const x = 260 + i * 56 + ((i * 31) % 23);
    const h = 52 + ((i * 47) % 58);
    ctx.strokeStyle = i % 3 ? "#1d7a5c" : "#2a9d74";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y + 16);
    ctx.quadraticCurveTo(x + Math.sin(g.t * 1.1 + i) * 14, FLOOR_Y + 16 - h * 0.6, x + Math.sin(g.t * 1.3 + i * 2) * 20, FLOOR_Y + 16 - h);
    ctx.stroke();
  }
  ctx.fillStyle = "#123c56";
  for (let i = 0; i < 10; i++) {
    const x = 250 + i * 88 + ((i * 53) % 31);
    ctx.beginPath();
    ctx.ellipse(x, FLOOR_Y + 26, 34 + (i % 3) * 13, 15 + (i % 4) * 4, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

function drawIce(ctx, g) {
  const grad = ctx.createLinearGradient(0, ICE_Y, 0, WATER_Y);
  grad.addColorStop(0, "#eaf7ff");
  grad.addColorStop(0.5, "#bfe2f5");
  grad.addColorStop(1, "#7fb8d9");
  ctx.fillStyle = grad;
  ctx.fillRect(0, ICE_Y, W, WATER_Y - ICE_Y);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(0, ICE_Y, W, 5);
  // sparkle
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 40; i++) {
    const x = (i * 167.3) % W;
    if (Math.sin(g.t * 2.4 + i * 1.9) > 0.72) ctx.fillRect(x, ICE_Y + 8 + ((i * 29) % 22), 3, 3);
  }
  HOLES.forEach((hole, i) => {
    const selected = i === g.hole;
    // cracks radiating with damage
    const dmg = g.cracks[i];
    if (dmg > 6) {
      ctx.strokeStyle = `rgba(30,80,120,${0.35 + dmg / 160})`;
      ctx.lineWidth = 2;
      const n = 3 + Math.floor(dmg / 16);
      for (let c = 0; c < n; c++) {
        const a = c * 2.4 + i;
        const len = 34 + dmg * 0.9;
        ctx.beginPath();
        ctx.moveTo(hole.x + Math.cos(a) * 30, ICE_Y + 16 + Math.sin(a) * 5);
        ctx.lineTo(hole.x + Math.cos(a) * len, ICE_Y + 16 + Math.sin(a) * len * 0.22);
        ctx.lineTo(hole.x + Math.cos(a + 0.5) * (len + 22), ICE_Y + 16 + Math.sin(a + 0.5) * len * 0.3);
        ctx.stroke();
      }
    }
    // the hole itself
    ctx.fillStyle = g.blocked[i] > 0 ? "#9fc6dd" : "#0a3a5c";
    ctx.beginPath(); ctx.ellipse(hole.x, ICE_Y + 17, 46, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = selected ? "#ffd75e" : "rgba(255,255,255,0.75)";
    ctx.lineWidth = selected ? 4 : 2;
    ctx.beginPath(); ctx.ellipse(hole.x, ICE_Y + 17, 48, 14, 0, 0, Math.PI * 2); ctx.stroke();
    if (g.blocked[i] > 0) {
      shadowText(ctx, "BROKEN!", hole.x, ICE_Y - 26, 19, "#ff8a7a");
    } else {
      // spot label + crack meter
      const label = `${hole.name} · ${hole.tag}`;
      ctx.font = `800 15px ${FONT}`;
      const wdt = ctx.measureText(label).width + 22;
      panel(ctx, hole.x - wdt / 2, ICE_Y - 52, wdt, 27, selected ? "rgba(90,64,8,0.88)" : "rgba(8,22,38,0.72)");
      text(ctx, label, hole.x, ICE_Y - 38, 15, selected ? "#ffd75e" : "#cfe9ff", "center", 800);
      if (dmg > 25) {
        rr(ctx, hole.x - 40, ICE_Y + 36, 80, 8, 4);
        ctx.fillStyle = "rgba(8,22,38,0.7)"; ctx.fill();
        rr(ctx, hole.x - 40, ICE_Y + 36, 80 * dmg / 100, 8, 4);
        ctx.fillStyle = dmg > 72 ? "#ff5a4a" : "#ffb35e"; ctx.fill();
        text(ctx, "ICE CRACKING", hole.x, ICE_Y + 54, 11, dmg > 72 ? "#ff8a7a" : "#ffcf9a", "center", 800);
      }
    }
  });
}

function drawFisher(ctx, g) {
  const hole = HOLES[g.hole];
  const fx = hole.x - 92;
  const fy = ICE_Y + 4;               // boots on the ice
  const fighting = g.phase === "fight";
  const lean = fighting ? 0.16 + Math.sin(g.t * 6) * 0.03 : Math.sin(g.t * 1.4) * 0.02;
  const celebrate = g.phase === "caught";
  // sled + lantern + crate beside him
  ctx.fillStyle = "#8a5a33";
  rr(ctx, fx - 118, fy - 16, 86, 12, 5); ctx.fill();
  ctx.fillStyle = "#6e4525";
  rr(ctx, fx - 108, fy - 46, 62, 32, 4); ctx.fill();
  ctx.strokeStyle = "#54341a"; ctx.lineWidth = 3;
  ctx.strokeRect(fx - 108, fy - 46, 62, 32);
  ctx.fillStyle = "#ffd75e";
  ctx.shadowColor = "#ffb35e"; ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.arc(fx - 128, fy - 34, 10, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#3a2c1c"; ctx.lineWidth = 3;
  ctx.strokeRect(fx - 137, fy - 48, 18, 27);

  ctx.save();
  ctx.translate(fx, fy);
  ctx.scale(0.84, 0.84);   // big, but his hat stays below the HUD
  ctx.rotate(lean);
  // legs + boots
  ctx.fillStyle = "#2c3e5c";
  rr(ctx, -21, -64, 17, 58, 7); ctx.fill();
  rr(ctx, 5, -64, 17, 58, 7); ctx.fill();
  ctx.fillStyle = "#1c2434";
  rr(ctx, -26, -12, 27, 12, 5); ctx.fill();
  rr(ctx, 2, -12, 27, 12, 5); ctx.fill();
  // big parka body
  const parka = ctx.createLinearGradient(0, -150, 0, -55);
  parka.addColorStop(0, "#e85d3c");
  parka.addColorStop(1, "#c23f24");
  ctx.fillStyle = parka;
  ctx.beginPath();
  ctx.moveTo(-30, -58);
  ctx.quadraticCurveTo(-38, -118, -20, -142);
  ctx.quadraticCurveTo(0, -154, 22, -142);
  ctx.quadraticCurveTo(38, -116, 30, -58);
  ctx.quadraticCurveTo(0, -48, -30, -58);
  ctx.fill();
  ctx.fillStyle = "#f7e8d0";                       // fur trim
  rr(ctx, -31, -66, 62, 11, 5); ctx.fill();
  ctx.fillStyle = "#ffd75e";                       // belt + buckle
  rr(ctx, -29, -92, 58, 9, 4); ctx.fill();
  // head with fur hood
  ctx.fillStyle = "#f7e8d0";
  ctx.beginPath(); ctx.arc(4, -162, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f2b98a";
  ctx.beginPath(); ctx.arc(7, -160, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#274a63";                       // hat
  ctx.beginPath(); ctx.arc(5, -170, 20, Math.PI, Math.PI * 2); ctx.fill();
  rr(ctx, -16, -174, 42, 9, 4); ctx.fill();
  ctx.fillStyle = "#ffd75e";
  ctx.beginPath(); ctx.arc(5, -192, 7, 0, Math.PI * 2); ctx.fill();
  // face: determined eyes, grin or strain
  ctx.fillStyle = "#22303f";
  ctx.beginPath(); ctx.arc(13, -161, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(23, -161, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#22303f"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
  ctx.beginPath();
  if (fighting) { ctx.moveTo(12, -148); ctx.lineTo(25, -150); }
  else ctx.arc(18, -152, 7, 0.25, Math.PI - 0.6);
  ctx.stroke();
  ctx.fillStyle = "rgba(240,120,110,0.55)";        // cold cheeks
  ctx.beginPath(); ctx.arc(6, -151, 5, 0, Math.PI * 2); ctx.fill();
  // scarf flying
  ctx.strokeStyle = "#2e9e8f"; ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-12, -140);
  ctx.quadraticCurveTo(-44, -134 + Math.sin(g.t * 3.2) * 6, -62, -118 + Math.sin(g.t * 3.2 + 1) * 9);
  ctx.stroke();
  // arms: both on the rod, or one raised in triumph
  ctx.strokeStyle = "#c23f24"; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(16, -128); ctx.lineTo(52, -104); ctx.stroke();
  if (celebrate) {
    ctx.beginPath(); ctx.moveTo(-16, -128); ctx.lineTo(-46, -178 + Math.sin(g.t * 8) * 6); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-14, -126); ctx.lineTo(38, -92); ctx.stroke();
  }
  ctx.fillStyle = "#f7e8d0";                       // mittens
  ctx.beginPath(); ctx.arc(52, -104, 10, 0, Math.PI * 2); ctx.fill();
  if (!celebrate) { ctx.beginPath(); ctx.arc(38, -92, 10, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();

  // rod: bends hard under tension
  const handX = fx + 44, handY = fy - 88;
  const bend = fighting ? Math.min(1, g.fight.tension / 100) : g.phase === "bite" ? 0.45 : 0.12;
  const tipX = hole.x - 6 - bend * 26;
  const tipY = fy - 168 + bend * 44;
  ctx.strokeStyle = "#5c3d22";
  ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 16);
  ctx.quadraticCurveTo(handX + 44, handY - 44 - bend * 6, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = "#8a5a33"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(handX + 10, handY - 22);
  ctx.quadraticCurveTo(handX + 50, handY - 52, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = "#ffd75e";
  ctx.beginPath(); ctx.arc(handX + 4, handY + 2, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a1e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(handX + 4, handY + 2, 10, 0, Math.PI * 2); ctx.stroke();
  return { tipX, tipY };
}

function lurePos(g) {
  const hole = HOLES[g.hole];
  return { x: hole.x + Math.sin(g.t * 1.7) * 7, y: WATER_Y + 26 + g.depth * (FLOOR_Y - WATER_Y - 70) };
}

function drawLineAndFish(ctx, g, tip) {
  const hole = HOLES[g.hole];
  if (g.phase === "waiting" || g.phase === "bite") {
    const lure = lurePos(g);
    ctx.strokeStyle = "rgba(240,250,255,0.9)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    ctx.quadraticCurveTo(hole.x, (tip.tipY + lure.y) / 2, lure.x, lure.y);
    ctx.stroke();
    // glowing lure
    ctx.fillStyle = "#ffd75e";
    ctx.shadowColor = "#ffd75e"; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(lure.x, lure.y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(255,215,94,0.5)";
    ctx.beginPath(); ctx.arc(lure.x, lure.y, 13 + Math.sin(g.t * 4) * 3, 0, Math.PI * 2); ctx.stroke();
    if (g.phase === "waiting") {
      // a shadow circles, deciding
      const approach = Math.min(1, g.phaseT / Math.max(0.1, g.biteAt));
      const vx = lure.x + (1 - approach) * 300 * (g.hole === 2 ? -1 : 1);
      const vy = lure.y + Math.sin(g.t * 2.2) * 16;
      drawFish(ctx, SPECIES[4], vx, vy, 120, vx < lure.x ? 1 : -1, g.t, 0, 0.35 + approach * 0.3);
      text(ctx, "something is circling…", lure.x, lure.y - 44, 17, "rgba(210,240,255,0.9)", "center", 700);
    } else {
      // BITE: fish lunging at the lure, huge !
      const sp = g.visitor.species;
      const fx = lure.x + (g.hole === 2 ? -128 : 128);
      drawFish(ctx, sp, fx, lure.y, 210, fx < lure.x ? 1 : -1, g.t * 1.6, 1);
      const pulse = 1 + Math.sin(g.t * 18) * 0.14;
      ctx.save();
      ctx.translate(hole.x + 104, ICE_Y - 78);
      ctx.scale(pulse, pulse);
      shadowText(ctx, "!", 0, 0, 92, "#ffd75e");
      ctx.restore();
      // shrinking strike ring
      const frac = 1 - g.phaseT / g.biteWindow;
      ctx.strokeStyle = frac > 0.35 ? "#7fe0a8" : "#ff5a4a";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(lure.x, lure.y, 34, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.stroke();
      if (g.upgrades.sonar > 0) {
        shadowText(ctx, `${sp.name} · ${g.visitor.kg} kg`, lure.x, lure.y + 58, 22, "#a8ffe9");
      }
    }
  } else if (g.phase === "fight" && g.fight) {
    const f = g.fight;
    const sp = f.species;
    const len = 150 + Math.min(190, f.kg * 17);
    const dir = f.fishX < hole.x ? 1 : -1;
    const mouthX = f.fishX + dir * len * 0.5;
    const mouthY = f.fishY;
    // taut line, colour tells the tension story
    ctx.strokeStyle = f.tension > 82 ? "#ff5a4a" : f.tension > 60 ? "#ffb35e" : "#f0faff";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(tip.tipX, tip.tipY);
    const sag = Math.max(0, 26 - f.tension * 0.3);
    ctx.quadraticCurveTo(hole.x, (tip.tipY + mouthY) / 2 + sag, mouthX, mouthY);
    ctx.stroke();
    // the fish, thrashing
    ctx.save();
    ctx.translate(f.fishX, f.fishY);
    ctx.rotate(Math.sin(g.t * 9) * 0.09 * (f.surge > 0 ? 1.8 : 1));
    ctx.translate(-f.fishX, -f.fishY);
    drawFish(ctx, sp, f.fishX, f.fishY, len, dir, g.t * 1.8, 0.75);
    ctx.restore();
    // hook sparkle at the mouth
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(mouthX, mouthY, 4.5, 0, Math.PI * 2); ctx.fill();
    // name plate over the fish
    const plate = `${sp.name.toUpperCase()} · ${f.kg} kg`;
    ctx.font = `900 21px ${FONT}`;
    const wdt = ctx.measureText(plate).width + 30;
    panel(ctx, f.fishX - wdt / 2, f.fishY - len * 0.34 - 46, wdt, 36, "rgba(8,22,38,0.85)");
    text(ctx, plate, f.fishX, f.fishY - len * 0.34 - 27, 21, RARITY_COLORS[sp.rarity], "center", 900);
    if (f.warnT > 0) shadowText(ctx, "IT'S ABOUT TO RUN!", 640, 330, 40, "#ffb35e");
    if (f.surge > 0) shadowText(ctx, "SURGE! RELEASE!", 640, 330, 46, "#ff5a4a");
  } else if (g.phase === "aim") {
    // depth marker: where the lure will sit
    const lure = lurePos(g);
    ctx.strokeStyle = "rgba(255,215,94,0.55)";
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.moveTo(hole.x - 150, lure.y); ctx.lineTo(hole.x + 150, lure.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,215,94,0.9)";
    ctx.beginPath(); ctx.arc(lure.x, lure.y, 6, 0, Math.PI * 2); ctx.fill();
    text(ctx, `lure depth ${Math.round(g.depth * 100)}%`, hole.x + 162, lure.y, 16, "#ffd75e", "left", 800);
  }
}

function drawHud(ctx, g) {
  panel(ctx, 14, 12, W - 28, 58, "rgba(6,18,34,0.88)");
  text(ctx, "THE AURORA LEDGER", 30, 41, 25, "#a8ffe9", "left", 900);
  // quota progress — the goal, always on screen
  const qx = 352, qw = 470;
  text(ctx, `DAWN QUOTA  ${Math.min(g.coins, QUOTA)} / ${QUOTA} coins`, qx + qw / 2, 30, 18,
    g.coins >= QUOTA ? "#7fe0a8" : "#ffd75e", "center", 900);
  rr(ctx, qx, 44, qw, 15, 7);
  ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fill();
  const frac = Math.min(1, g.coins / QUOTA);
  if (frac > 0) {
    const grad = ctx.createLinearGradient(qx, 0, qx + qw, 0);
    grad.addColorStop(0, "#ffb35e"); grad.addColorStop(1, "#ffd75e");
    rr(ctx, qx, 44, Math.max(15, qw * frac), 15, 7);
    ctx.fillStyle = grad; ctx.fill();
  }
  if (g.coins >= QUOTA) text(ctx, "✓ MET!", qx + qw / 2 + 168, 30, 18, "#7fe0a8", "left", 900);
  // coins / caught / night clock
  text(ctx, `● ${g.coins} coins`, 1064, 30, 20, "#ffd75e", "right", 900);
  text(ctx, `caught ${g.caught.length}   dex ${g.dex.size}/12`, 1064, 54, 16, "#cfe9ff", "right", 700);
  const mins = Math.floor(g.nightLeft / 60), secs = Math.floor(g.nightLeft % 60);
  const clockCol = g.nightLeft < 30 ? "#ff8a7a" : "#cfe9ff";
  text(ctx, `☾ ${mins}:${String(secs).padStart(2, "0")} to dawn`, 1248, 41, 20, clockCol, "right", 900);
  // aurora meter
  text(ctx, g.aurora > 0.78 ? "AURORA SURGE — rare fish rising!" : "aurora", 30, 86, 15,
    g.aurora > 0.78 ? "#7fe0a8" : "rgba(190,230,255,0.75)", "left", 800);
  rr(ctx, 30, 98, 150, 9, 4);
  ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fill();
  rr(ctx, 30, 98, 150 * g.aurora, 9, 4);
  ctx.fillStyle = "#50ffaa"; ctx.fill();
}

function drawLeftPanel(ctx, g) {
  panel(ctx, 14, 118, 214, 330);
  text(ctx, "BAIT  (keys 1-3)", 28, 136, 16, "#a8ffe9", "left", 900);
  BAITS.forEach((bait, i) => {
    const r = LAYOUT.baitRects[i];
    const sel = i === g.bait;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = sel ? "rgba(255,183,94,0.92)" : "rgba(255,255,255,0.08)";
    ctx.fill();
    if (sel) { ctx.strokeStyle = "#ffd75e"; ctx.lineWidth = 2.5; ctx.stroke(); }
    text(ctx, `${bait.key}  ${bait.name}`, r.x + 12, r.y + 16, 17, sel ? "#3a2405" : "#eaf6ff", "left", 900);
    text(ctx, bait.blurb, r.x + 12, r.y + 36, 13.5, sel ? "#5c3d10" : "rgba(207,233,255,0.8)", "left", 600);
  });
  // depth gauge
  text(ctx, "DEPTH  (↑ ↓)", 28, 344, 16, "#a8ffe9", "left", 900);
  const gx = 44, gy = 360, gh = 66;
  const grad = ctx.createLinearGradient(0, gy, 0, gy + gh);
  grad.addColorStop(0, "#2a7fae"); grad.addColorStop(1, "#082c4c");
  rr(ctx, gx, gy, 26, gh, 8); ctx.fillStyle = grad; ctx.fill();
  ctx.fillStyle = "#ffd75e";
  ctx.beginPath(); ctx.arc(gx + 13, gy + g.depth * gh, 8, 0, Math.PI * 2); ctx.fill();
  text(ctx, "shallow: perch, minnow", 84, gy + 12, 13.5, "rgba(207,233,255,0.85)", "left", 600);
  text(ctx, "mid: trout, char, pike", 84, gy + 33, 13.5, "rgba(207,233,255,0.85)", "left", 600);
  text(ctx, "deep: catfish, sturgeon!", 84, gy + 54, 13.5, "rgba(207,233,255,0.85)", "left", 600);
  text(ctx, "← → choose hole", 28, 432, 14, "rgba(207,233,255,0.75)", "left", 700);
}

function drawLedger(ctx, g) {
  const x = 1052, y = 118, w = 214;
  panel(ctx, x, y, w, 330);
  text(ctx, "FISHING LEDGER", x + 14, y + 20, 17, "#a8ffe9", "left", 900);
  const recent = g.caught.slice(-6).reverse();
  if (!recent.length) {
    text(ctx, "No catches yet.", x + 14, y + 52, 15, "rgba(207,233,255,0.8)", "left", 600);
    text(ctx, "The dawn market pays", x + 14, y + 74, 15, "rgba(207,233,255,0.8)", "left", 600);
    text(ctx, "for every fish logged.", x + 14, y + 96, 15, "rgba(207,233,255,0.8)", "left", 600);
  }
  recent.forEach((c, i) => {
    const ry = y + 48 + i * 40;
    drawFish(ctx, c.species, x + 42, ry, 52, 1, g.t, 0);
    text(ctx, c.species.name, x + 78, ry - 8, 14.5, RARITY_COLORS[c.species.rarity], "left", 800);
    text(ctx, `${c.kg} kg · +${c.coins}c`, x + 78, ry + 11, 13.5, "rgba(234,246,255,0.9)", "left", 600);
  });
  const total = g.caught.reduce((s, c) => s + c.coins, 0);
  ctx.strokeStyle = "rgba(140,210,255,0.35)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x + 14, y + 292); ctx.lineTo(x + w - 14, y + 292); ctx.stroke();
  text(ctx, `day's worth: ${total} coins`, x + 14, y + 310, 16, "#ffd75e", "left", 900);
}

function drawTension(ctx, g) {
  if (g.phase !== "fight" || !g.fight) return;
  const f = g.fight;
  const zone = safeZone(g);
  const x = 360, y = 688, w = 560, h = 34;
  panel(ctx, x - 16, y - 54, w + 32, 110, "rgba(6,18,34,0.9)");
  text(ctx, "LINE TENSION — keep the needle in the green!", x + w / 2, y - 34, 18, "#eaf6ff", "center", 900);
  // zones
  const zx = (v) => x + (v / 100) * w;
  rr(ctx, x, y, w, h, 9); ctx.fillStyle = "#31435c"; ctx.fill();
  ctx.fillStyle = "#ffb35e";
  ctx.fillRect(zx(zone.lo) - w * 0.0, y, zx(zone.hi) - zx(zone.lo), h); // will overpaint below
  ctx.fillStyle = "#2fbf71";
  ctx.fillRect(zx(zone.lo), y, zx(zone.hi) - zx(zone.lo), h);
  ctx.fillStyle = "#e8452c";
  ctx.fillRect(zx(zone.hi), y, zx(100) - zx(zone.hi), h);
  ctx.fillStyle = "#5b7a9e";
  ctx.fillRect(x, y, zx(zone.lo) - x, h);
  text(ctx, "SLACK", (x + zx(zone.lo)) / 2, y + h / 2, 14, "#eaf6ff", "center", 900);
  text(ctx, "SAFE — REEL!", (zx(zone.lo) + zx(zone.hi)) / 2, y + h / 2, 17, "#06281a", "center", 900);
  text(ctx, "DANGER!", (zx(zone.hi) + zx(100)) / 2, y + h / 2, 15, "#ffffff", "center", 900);
  // needle
  const nx = zx(Math.min(100, f.tension));
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#10222f"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(nx, y - 7); ctx.lineTo(nx - 9, y - 20); ctx.lineTo(nx + 9, y - 20);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(nx - 2.5, y - 4, 5, h + 8);
  // progress: fish to hole
  text(ctx, "FISH → ICE HOLE", x, y + h + 22, 14, "rgba(207,233,255,0.9)", "left", 800);
  rr(ctx, x + 140, y + h + 13, w - 140, 15, 7);
  ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fill();
  rr(ctx, x + 140, y + h + 13, Math.max(14, (w - 140) * f.progress / 100), 15, 7);
  ctx.fillStyle = "#6ec3ff"; ctx.fill();
  drawFish(ctx, f.species, x + 140 + (w - 140) * f.progress / 100, y + h + 20, 44, 1, g.t, 0.4);
}

function promptFor(g) {
  switch (g.phase) {
    case "aim": return "← → HOLE    1-3 BAIT    ↑ ↓ DEPTH    SPACE / CLICK: DROP LINE    M: MARKET";
    case "waiting": return "WAIT FOR THE BITE…  (SPACE reels in empty)";
    case "bite": return "!!!  SPACE / CLICK: STRIKE NOW!  !!!";
    case "fight": return g.reeling ? "REELING… ease off before the red!" : "HOLD SPACE / MOUSE to reel — release on surges!";
    case "caught": return "SPACE: keep fishing      M: dawn market & species dex";
    case "shop": return "1-4 / CLICK: buy      M / SPACE: back to the ice";
    case "dawn": return "R: fish another night";
    default: return "";
  }
}

function drawPrompt(ctx, g) {
  panel(ctx, 190, 752, 900, 40, g.phase === "bite" ? "rgba(120,70,4,0.94)" : "rgba(6,18,34,0.9)");
  text(ctx, promptFor(g), 640, 773, 20, g.phase === "bite" ? "#ffd75e" : "#eaf6ff", "center", 900);
  // Message banner sits above the prompt bar, clear of the fisher's
  // head; during a fight the tension panel owns that space instead.
  if (g.messageT > 0 && g.message && g.phase !== "fight" && g.phase !== "shop" && g.phase !== "dawn") {
    ctx.font = `800 19px ${FONT}`;
    const wdt = ctx.measureText(g.message).width + 36;
    panel(ctx, 640 - wdt / 2, 702, wdt, 38, "rgba(6,18,34,0.9)");
    text(ctx, g.message, 640, 722, 19, "#ffe9a8", "center", 800);
  }
}

function drawCaught(ctx, g) {
  if (g.phase !== "caught" || !g.lastCatch) return;
  const c = g.lastCatch;
  const sp = c.species;
  const pop = Math.min(1, g.phaseT * 3.2);
  const scale = 0.7 + 0.3 * pop;
  ctx.save();
  ctx.translate(640, 430);
  ctx.scale(scale, scale);
  panel(ctx, -330, -215, 660, 430, "rgba(7,24,42,0.94)");
  shadowText(ctx, c.isNew ? "NEW SPECIES!" : "CAUGHT!", 0, -168, 46, c.isNew ? "#7fe0a8" : "#ffd75e");
  const len = 240 + Math.min(200, c.kg * 16);
  ctx.save();
  ctx.translate(0, -52);
  ctx.rotate(Math.sin(g.t * 5) * 0.05);
  drawFish(ctx, sp, 0, 0, len, 1, g.t * 1.7, 0.85);
  ctx.restore();
  shadowText(ctx, sp.name.toUpperCase(), 0, 58, 40, RARITY_COLORS[sp.rarity]);
  text(ctx, `${RARITY_NAMES[sp.rarity]}   ·   ${c.kg} kg   ·   +${c.coins} coins`, 0, 100, 24, "#eaf6ff", "center", 800);
  text(ctx, `Ledger: ${g.caught.length} fish · ${g.coins} coins · quota ${QUOTA}`, 0, 138, 20, "#ffd75e", "center", 800);
  // quota bar inside the card
  rr(ctx, -220, 160, 440, 16, 8);
  ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fill();
  rr(ctx, -220, 160, Math.max(16, 440 * Math.min(1, g.coins / QUOTA)), 16, 8);
  ctx.fillStyle = "#ffd75e"; ctx.fill();
  ctx.restore();
}

function drawShop(ctx, g) {
  if (g.phase !== "shop") return;
  ctx.fillStyle = "rgba(3,12,24,0.72)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 200, 84, 880, 620, "rgba(7,24,42,0.97)");
  shadowText(ctx, "DAWN MARKET", 640, 128, 44, "#ffd75e");
  text(ctx, `You have ${g.coins} coins · quota ${QUOTA} · caught ${g.caught.length} fish`, 640, 162, 20, "#cfe9ff", "center", 800);
  UPGRADES.forEach((up, i) => {
    const r = LAYOUT.shopRects[i];
    const level = g.upgrades[up.id];
    const price = level < 3 ? up.prices[level] : null;
    const afford = price !== null && g.coins >= price;
    rr(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fillStyle = afford ? "rgba(46,158,143,0.32)" : "rgba(255,255,255,0.07)";
    ctx.fill();
    ctx.strokeStyle = afford ? "#2e9e8f" : "rgba(140,210,255,0.3)";
    ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `${i + 1}  ${up.name}`, r.x + 18, r.y + 26, 22, "#eaf6ff", "left", 900);
    text(ctx, up.blurb, r.x + 18, r.y + 56, 16, "rgba(207,233,255,0.9)", "left", 600);
    // level pips
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < level ? "#ffd75e" : "rgba(255,255,255,0.22)";
      ctx.beginPath(); ctx.arc(r.x + 26 + p * 26, r.y + 84, 8, 0, Math.PI * 2); ctx.fill();
    }
    text(ctx, price === null ? "MAXED" : `${price} coins`,
      r.x + r.w - 18, r.y + 80, 21, price === null ? "#7fe0a8" : afford ? "#ffd75e" : "#ff8a7a", "right", 900);
  });
  // species dex
  text(ctx, `SPECIES DEX — ${g.dex.size} of 12 found`, 640, 462, 22, "#a8ffe9", "center", 900);
  SPECIES.forEach((sp, i) => {
    const cx = 292 + (i % 6) * 140;
    const cy = 520 + Math.floor(i / 6) * 96;
    const found = g.dex.has(sp.id);
    panel(ctx, cx - 64, cy - 42, 128, 84, found ? "rgba(20,50,76,0.9)" : "rgba(10,20,34,0.9)");
    if (found) drawFish(ctx, sp, cx, cy - 8, 92, 1, g.t, 0);
    else drawFish(ctx, { ...sp, body: "#22384e", belly: "#22384e", fin: "#1a2c3e", pattern: "plain" }, cx, cy - 8, 92, 1, 0, 0);
    text(ctx, found ? sp.name : "???", cx, cy + 26, 12.5, found ? RARITY_COLORS[sp.rarity] : "rgba(160,190,215,0.6)", "center", 800);
  });
}

function drawDawn(ctx, g, gradeInfo) {
  if (g.phase !== "dawn") return;
  const grad = ctx.createLinearGradient(0, 0, 0, ICE_Y);
  grad.addColorStop(0, "rgba(255,170,90,0.55)");
  grad.addColorStop(1, "rgba(255,170,90,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, ICE_Y);
  ctx.fillStyle = "rgba(3,12,24,0.45)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 340, 150, 600, 470, "rgba(7,24,42,0.96)");
  shadowText(ctx, "DAWN BREAKS", 640, 205, 50, "#ffb35e");
  shadowText(ctx, gradeInfo.letter, 640, 310, 130, gradeInfo.letter === "S" || gradeInfo.letter === "A" ? "#ffd75e" : "#cfe9ff");
  text(ctx, gradeInfo.title, 640, 392, 26, "#a8ffe9", "center", 900);
  text(ctx, `${g.coins} coins earned · quota ${QUOTA} ${g.coins >= QUOTA ? "✓ MET" : "missed"}`, 640, 438, 22, "#eaf6ff", "center", 800);
  text(ctx, `${g.caught.length} fish landed · biggest ${g.bestKg} kg · ${g.lost} lost · dex ${g.dex.size}/12`, 640, 474, 19, "#cfe9ff", "center", 700);
  const best = g.caught.reduce((a, c) => (!a || c.coins > a.coins ? c : a), null);
  if (best) {
    drawFish(ctx, best.species, 640, 536, 190, 1, g.t, 0.5);
    text(ctx, `best catch: ${best.species.name}, ${best.kg} kg (+${best.coins}c)`, 640, 588, 18, "#ffd75e", "center", 800);
  }
}

export function draw(ctx, g, gradeInfo) {
  ctx.save();
  if (g.shake > 0.1) {
    ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
  }
  drawSky(ctx, g);
  drawWater(ctx, g);
  drawIce(ctx, g);
  const tip = drawFisher(ctx, g);
  drawLineAndFish(ctx, g, tip);
  // particles + floaters
  for (const p of g.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of g.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.8);
    shadowText(ctx, f.text, f.x, f.y, 30, f.color);
  }
  ctx.globalAlpha = 1;
  drawLeftPanel(ctx, g);
  drawLedger(ctx, g);
  drawHud(ctx, g);
  drawTension(ctx, g);
  drawCaught(ctx, g);
  drawShop(ctx, g);
  drawDawn(ctx, g, gradeInfo);
  drawPrompt(ctx, g);
  if (g.flash > 0) {
    ctx.fillStyle = `rgba(255,240,190,${(g.flash * 0.55).toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
