/* ==========================================================
   textures.js — every surface texture in the 3D world,
   painted in code onto canvases (no image files needed).
   ========================================================== */

import * as THREE from "three";

const cache = new Map();

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function toTexture(c, repeat = [1, 1]) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 4;
  return t;
}

/* deterministic random so textures look the same every visit */
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function speckle(ctx, w, h, count, alpha, seed, light = false) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const v = light ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${r() * alpha})`;
    const s = 1 + r() * 2;
    ctx.fillRect(r() * w, r() * h, s, s);
  }
}

function stains(ctx, w, h, count, alpha, seed) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, rad = 20 + r() * 90;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(40,30,20,${alpha * r()})`);
    g.addColorStop(1, "rgba(40,30,20,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}

/* ---------- surfaces ---------- */

/* painted plaster wall, slightly dirty */
export function plaster(color, repeat = [2, 1], seed = 1) {
  const key = `plaster${color}${seed}`;
  if (!cache.has(key)) {
    const [c, ctx] = canvas(512, 512);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 512, 512);
    stains(ctx, 512, 512, 14, 0.12, seed);
    speckle(ctx, 512, 512, 6000, 0.06, seed + 1);
    speckle(ctx, 512, 512, 3000, 0.05, seed + 2, true);
    // a darker scuffed band near the floor
    const g = ctx.createLinearGradient(0, 430, 0, 512);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.18)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 430, 512, 82);
    cache.set(key, c);
  }
  return toTexture(cache.get(key), repeat);
}

/* vinyl floor tiles with grout and scuffs */
export function tiles(color, grout, repeat = [4, 4], seed = 3) {
  const key = `tiles${color}${grout}${seed}`;
  if (!cache.has(key)) {
    const [c, ctx] = canvas(512, 512);
    const r = rng(seed);
    const n = 4, size = 512 / n;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        ctx.fillStyle = color;
        ctx.fillRect(x * size, y * size, size, size);
        ctx.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${r() * 0.06})`;
        ctx.fillRect(x * size, y * size, size, size);
      }
    }
    speckle(ctx, 512, 512, 9000, 0.12, seed);
    stains(ctx, 512, 512, 10, 0.18, seed + 4);
    ctx.strokeStyle = grout;
    ctx.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath(); ctx.moveTo(i * size, 0); ctx.lineTo(i * size, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * size); ctx.lineTo(512, i * size); ctx.stroke();
    }
    cache.set(key, c);
  }
  return toTexture(cache.get(key), repeat);
}

/* suspended-ceiling tiles */
export function ceiling(repeat = [3, 3]) {
  if (!cache.has("ceiling")) {
    const [c, ctx] = canvas(256, 256);
    ctx.fillStyle = "#c9c7c0";
    ctx.fillRect(0, 0, 256, 256);
    speckle(ctx, 256, 256, 5000, 0.18, 9);
    ctx.strokeStyle = "#8f8d86";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, 256, 256);
    cache.set("ceiling", c);
  }
  return toTexture(cache.get("ceiling"), repeat);
}

/* wood grain (desk, doors, frames) */
export function wood(color, repeat = [1, 1], seed = 5) {
  const key = `wood${color}${seed}`;
  if (!cache.has(key)) {
    const [c, ctx] = canvas(512, 512);
    const r = rng(seed);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) {
      const y0 = r() * 512, amp = 2 + r() * 6, freq = 0.005 + r() * 0.02, phase = r() * 6;
      ctx.strokeStyle = `rgba(${r() > 0.4 ? "60,35,15" : "255,230,200"},${0.05 + r() * 0.12})`;
      ctx.lineWidth = 1 + r() * 2.5;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 8) {
        const y = y0 + Math.sin(x * freq + phase) * amp;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    cache.set(key, c);
  }
  return toTexture(cache.get(key), repeat);
}

/* brushed stainless steel */
export function brushed(repeat = [1, 1]) {
  if (!cache.has("brushed")) {
    const [c, ctx] = canvas(256, 256);
    ctx.fillStyle = "#b8bcc1";
    ctx.fillRect(0, 0, 256, 256);
    const r = rng(11);
    for (let i = 0; i < 700; i++) {
      ctx.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "40,40,40"},${r() * 0.12})`;
      ctx.fillRect(0, r() * 256, 256, 1);
    }
    cache.set("brushed", c);
  }
  return toTexture(cache.get("brushed"), repeat);
}

/* roller-shutter door: steel slats + hazard stripe at the bottom */
export function shutter() {
  if (!cache.has("shutter")) {
    const [c, ctx] = canvas(256, 512);
    ctx.fillStyle = "#8d9196";
    ctx.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 470; y += 22) {
      const g = ctx.createLinearGradient(0, y, 0, y + 22);
      g.addColorStop(0, "#a9adb2");
      g.addColorStop(0.5, "#8a8e93");
      g.addColorStop(1, "#5d6166");
      ctx.fillStyle = g;
      ctx.fillRect(0, y, 256, 21);
    }
    // hazard band along the bottom edge
    ctx.fillStyle = "#151515";
    ctx.fillRect(0, 472, 256, 40);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 472, 256, 40);
    ctx.clip();
    ctx.fillStyle = "#e3b100";
    for (let x = -40; x < 300; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 512); ctx.lineTo(x + 20, 512); ctx.lineTo(x + 52, 472); ctx.lineTo(x + 32, 472);
      ctx.fill();
    }
    ctx.restore();
    speckle(ctx, 256, 512, 3000, 0.15, 12);
    cache.set("shutter", c);
  }
  return toTexture(cache.get("shutter"));
}

/* ---------- things with writing on them ---------- */

export function drawn(key, w, h, paint) {
  if (!cache.has(key)) {
    const [c, ctx] = canvas(w, h);
    paint(ctx, w, h);
    cache.set(key, c);
  }
  return toTexture(cache.get(key));
}

const HAND = "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive";
const SIGN = "'Big Shoulders Display', 'Arial Narrow', sans-serif";
const TEXT = "'Atkinson Hyperlegible', 'Segoe UI', sans-serif";

export function officeWhiteboard() {
  return drawn("wb-office", 1024, 600, (ctx, w, h) => {
    ctx.fillStyle = "#eef0ee";
    ctx.fillRect(0, 0, w, h);
    stains(ctx, w, h, 8, 0.05, 21);
    // ghosts of erased marker
    ctx.strokeStyle = "rgba(60,80,120,0.08)";
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.moveTo(560, 120); ctx.bezierCurveTo(700, 60, 800, 200, 960, 110); ctx.stroke();
    ctx.fillStyle = "#c0392b";
    ctx.font = `64px ${HAND}`;
    ctx.fillText("Project 4 due!!", 60, 110);
    // AND gate
    ctx.strokeStyle = "#1f3a68";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(110, 200); ctx.lineTo(230, 200);
    ctx.arc(230, 290, 90, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(110, 380); ctx.closePath(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(40, 245); ctx.lineTo(110, 245);
    ctx.moveTo(40, 335); ctx.lineTo(110, 335);
    ctx.moveTo(320, 290); ctx.lineTo(400, 290);
    ctx.stroke();
    ctx.fillStyle = "#1f3a68";
    ctx.font = `46px ${HAND}`;
    ctx.fillText("= 1 only if", 430, 280);
    ctx.fillText("both are 1", 430, 340);
    ctx.font = `40px ${HAND}`;
    ctx.fillText("don't trust LINE-E", 60, 500);
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(60, 515); ctx.lineTo(420, 515); ctx.stroke();
  });
}

export function adaPoster() {
  return drawn("poster-ada", 400, 560, (ctx, w, h) => {
    ctx.fillStyle = "#123a7a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    ctx.font = `800 150px ${SIGN}`;
    ctx.fillText("ADA", 40, 190);
    ctx.font = `600 44px ${SIGN}`;
    ctx.fillText("University", 44, 250);
    ctx.fillStyle = "#e6b54a";
    ctx.fillRect(44, 290, 120, 8);
    ctx.fillStyle = "#d7def0";
    ctx.font = `30px ${TEXT}`;
    ctx.fillText("Night staff only", 44, 360);
    ctx.fillText("after 10 PM", 44, 400);
    speckle(ctx, w, h, 2500, 0.1, 33, true);
  });
}

export function rulesSheet() {
  return drawn("rules", 300, 400, (ctx, w, h) => {
    ctx.fillStyle = "#f1f1ec";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#b3261e";
    ctx.font = `700 36px ${TEXT}`;
    ctx.fillText("Night staff", 24, 56);
    ctx.fillStyle = "#222";
    ctx.font = `24px ${TEXT}`;
    ["Lock the doors", "with logic.", "", "Check the", "server room.", "", "Survive until 6."]
      .forEach((line, i) => ctx.fillText(line, 24, 110 + i * 38));
    stains(ctx, w, h, 4, 0.12, 41);
  });
}

export function laptopScreen() {
  return drawn("laptop", 512, 320, (ctx, w, h) => {
    ctx.fillStyle = "#0b1410";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#7ee08a";
    ctx.font = "26px Consolas, monospace";
    ["while night:", "    survive()", "", "$ git commit -m", "  \"still alive\"", "[main 4f2a9c1]"]
      .forEach((line, i) => ctx.fillText(line, 24, 48 + i * 40));
  });
}

export function breadboard() {
  return drawn("breadboard", 512, 200, (ctx, w, h) => {
    ctx.fillStyle = "#ece8dd";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#b5ae9c";
    for (let y = 20; y < h - 10; y += 16) {
      if (y > 88 && y < 112) continue;
      for (let x = 16; x < w - 10; x += 16) ctx.fillRect(x, y, 5, 5);
    }
    ctx.fillStyle = "#c0392b"; ctx.fillRect(10, 8, w - 20, 3);
    ctx.fillStyle = "#2c5fa8"; ctx.fillRect(10, h - 11, w - 20, 3);
  });
}

export function sign(text, { bg = "#14532d", fg = "#f2f2f2", w = 512, h = 128, size = 80 } = {}) {
  return drawn(`sign-${text}-${bg}`, w, h, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = fg;
    ctx.font = `800 ${size}px ${SIGN}`;
    ctx.textBaseline = "middle";
    ctx.fillText(text, 28, h / 2 + 4);
  });
}

export function hourOfCodeBoard() {
  return drawn("hoc", 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#eef0ee";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1f4f8f";
    ctx.font = `800 72px ${SIGN}`;
    ctx.fillText("Hour of Code", 60, 100);
    const block = (x, y, wd, col, label) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x, y, wd, 54, 8);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = `700 30px ${TEXT}`;
      ctx.fillText(label, x + 18, y + 37);
    };
    block(60, 150, 300, "#3b6ea8", "on start");
    block(60, 214, 340, "#2e8b57", "repeat 4 times");
    block(110, 278, 300, "#d98e1f", "move 10 steps");
    block(110, 342, 300, "#d98e1f", "turn right 90°");
    ctx.strokeStyle = "#3b6ea8";
    ctx.setLineDash([16, 10]);
    ctx.lineWidth = 7;
    ctx.strokeRect(640, 170, 220, 220);
    speckle(ctx, w, h, 3000, 0.05, 52);
  });
}

export function tabletScreen() {
  return drawn("tablet", 256, 160, (ctx, w, h) => {
    ctx.fillStyle = "#dfeaf7";
    ctx.fillRect(0, 0, w, h);
    const cols = ["#3b6ea8", "#2e8b57", "#d98e1f", "#d98e1f"];
    cols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(20 + (i > 1 ? 24 : 0), 20 + i * 32, 140, 24);
    });
  });
}

export function serverFront() {
  return drawn("server", 256, 512, (ctx, w, h) => {
    ctx.fillStyle = "#15181c";
    ctx.fillRect(0, 0, w, h);
    for (let y = 8; y < h; y += 42) {
      ctx.fillStyle = "#23282e";
      ctx.fillRect(8, y, w - 16, 36);
      ctx.fillStyle = "#0c0e10";
      for (let x = 70; x < w - 20; x += 10) ctx.fillRect(x, y + 8, 5, 20);
    }
  });
}

export function lockers() {
  return drawn("lockers", 512, 512, (ctx, w, h) => {
    const unit = w / 4;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? "#3a4a68" : "#34445f";
      ctx.fillRect(i * unit, 0, unit - 4, h);
      ctx.fillStyle = "#1f2838";
      for (let y = 30; y < 120; y += 14) ctx.fillRect(i * unit + 30, y, unit - 64, 6);
      ctx.fillStyle = "#9aa3b2";
      ctx.fillRect(i * unit + unit - 30, 250, 8, 40);
    }
    speckle(ctx, w, h, 4000, 0.2, 61);
  });
}

export function noticeBoard() {
  return drawn("notices", 512, 340, (ctx, w, h) => {
    ctx.fillStyle = "#8a6a45";
    ctx.fillRect(0, 0, w, h);
    speckle(ctx, w, h, 6000, 0.25, 71);
    const r = rng(72);
    for (let i = 0; i < 7; i++) {
      ctx.save();
      ctx.translate(30 + r() * 400, 20 + r() * 220);
      ctx.rotate((r() - 0.5) * 0.2);
      ctx.fillStyle = ["#f4f4ef", "#f7e7a1", "#cfe3f7"][i % 3];
      ctx.fillRect(0, 0, 80 + r() * 40, 100);
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      for (let l = 0; l < 6; l++) ctx.fillRect(10, 18 + l * 12, 50 + r() * 40, 4);
      ctx.restore();
    }
  });
}
