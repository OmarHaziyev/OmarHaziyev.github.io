/* ==========================================================
   led.js — draws 7-segment LED digits as SVG, like the floor
   display in the elevator. Unlit segments stay faintly visible.

   LED.render(element, "2")  → shows a "2"
   Supported: 0–9, B (drawn as a lower-case b), "-" and space.
   ========================================================== */

(function () {
  const SEGMENTS = {
    "0": "abcdef", "1": "bc",     "2": "abged",   "3": "abgcd",  "4": "fgbc",
    "5": "afgcd",  "6": "afgedc", "7": "abc",     "8": "abcdefg", "9": "abcfgd",
    "B": "fgedc",  "-": "g",      " ": "",
  };

  const T = 9; // segment thickness inside a 60×100 cell

  function horizontal(y) {
    const x1 = 11, x2 = 49, h = T / 2;
    return `${x1},${y} ${x1 + h},${y - h} ${x2 - h},${y - h} ${x2},${y} ${x2 - h},${y + h} ${x1 + h},${y + h}`;
  }

  function vertical(x, y1, y2) {
    const h = T / 2;
    return `${x},${y1} ${x + h},${y1 + h} ${x + h},${y2 - h} ${x},${y2} ${x - h},${y2 - h} ${x - h},${y1 + h}`;
  }

  const SHAPES = {
    a: horizontal(8),
    g: horizontal(50),
    d: horizontal(92),
    f: vertical(8, 10, 48),
    b: vertical(52, 10, 48),
    e: vertical(8, 52, 90),
    c: vertical(52, 52, 90),
  };

  function digit(char, index) {
    const on = SEGMENTS[char] ?? "";
    const polys = Object.entries(SHAPES).map(([seg, points]) =>
      `<polygon points="${points}" class="${on.includes(seg) ? "led-on" : "led-off"}"/>`).join("");
    return `<g transform="translate(${index * 70} 0) skewX(-7)">${polys}</g>`;
  }

  function render(el, text) {
    const chars = String(text).toUpperCase().split("");
    // the italic skew pushes the bottom of each digit ~12 units left
    const width = chars.length * 70 + 4;
    el.innerHTML = `
      <svg class="led" viewBox="-14 0 ${width} 100" role="img" aria-label="${text}">
        ${chars.map(digit).join("")}
      </svg>`;
  }

  window.LED = { render };
})();
