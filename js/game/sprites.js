/* ==========================================================
   sprites.js — every picture in the game, drawn as inline SVG.
   No image files: threats, camera rooms and the office are
   all generated here.
   ========================================================== */

/* ---------------- threats ---------------- */

/* LINE-E: the rogue EV3 line-follower (Project 3). */
export const ROBOT_SVG = `
<svg viewBox="0 0 300 380" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="le-glow">
      <stop offset="0" stop-color="#ff5a3c" stop-opacity=".9"/>
      <stop offset="1" stop-color="#ff2a1a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="le-body" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d4d1c7"/>
      <stop offset="1" stop-color="#7d7a72"/>
    </linearGradient>
  </defs>
  <!-- tracks -->
  <rect x="14" y="262" width="86" height="110" rx="34" fill="#151515"/>
  <rect x="200" y="262" width="86" height="110" rx="34" fill="#151515"/>
  <g stroke="#333" stroke-width="6">
    <line x1="22" y1="290" x2="92" y2="290"/><line x1="22" y1="315" x2="92" y2="315"/><line x1="22" y1="340" x2="92" y2="340"/>
    <line x1="208" y1="290" x2="278" y2="290"/><line x1="208" y1="315" x2="278" y2="315"/><line x1="208" y1="340" x2="278" y2="340"/>
  </g>
  <!-- dangling cables -->
  <path d="M60 120 C10 150 30 220 8 250" stroke="#111" stroke-width="9" fill="none"/>
  <path d="M240 120 C290 160 262 210 294 246" stroke="#111" stroke-width="9" fill="none"/>
  <!-- brick -->
  <rect x="48" y="48" width="204" height="250" rx="24" fill="url(#le-body)"/>
  <rect x="48" y="48" width="26" height="250" rx="12" fill="#3a3a3a"/>
  <rect x="226" y="48" width="26" height="250" rx="12" fill="#3a3a3a"/>
  <!-- scratches / grime -->
  <path d="M90 240 l40 -12 M170 262 l30 8 M100 70 l22 6" stroke="#5a564e" stroke-width="3"/>
  <!-- screen -->
  <rect x="78" y="78" width="144" height="98" rx="6" fill="#090a09"/>
  <circle cx="118" cy="126" r="40" fill="url(#le-glow)"/>
  <circle cx="182" cy="126" r="40" fill="url(#le-glow)"/>
  <polygon points="96,108 140,122 136,142 96,138" fill="#ff3b2f"/>
  <polygon points="204,108 160,122 164,142 204,138" fill="#ff3b2f"/>
  <rect x="112" y="124" width="10" height="10" fill="#fff"/>
  <rect x="178" y="124" width="10" height="10" fill="#fff"/>
  <!-- centre button -->
  <rect x="128" y="192" width="44" height="44" rx="6" transform="rotate(45 150 214)" fill="#2d2d2d"/>
  <rect x="140" y="204" width="20" height="20" rx="3" transform="rotate(45 150 214)" fill="#ff3b2f"/>
  <!-- colour-sensor jaw -->
  <rect x="104" y="252" width="92" height="40" rx="6" fill="#1b1b1b"/>
  <polyline points="110,258 122,284 134,258 146,284 158,258 170,284 182,258 194,284"
            fill="none" stroke="#e8e2d0" stroke-width="5" stroke-linejoin="bevel"/>
  <circle cx="150" cy="300" r="10" fill="#ff3b2f"/>
  <circle cx="150" cy="300" r="26" fill="url(#le-glow)"/>
</svg>`;

/* The 8th Graders (Project 2): three kids, tablets glowing. */
export const GRADERS_SVG = `
<svg viewBox="0 0 420 380" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="gr-tab">
      <stop offset="0" stop-color="#bfe0ff" stop-opacity=".9"/>
      <stop offset="1" stop-color="#5aa0ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="gr-eye">
      <stop offset="0" stop-color="#fff"/>
      <stop offset=".5" stop-color="#dff1ff" stop-opacity=".9"/>
      <stop offset="1" stop-color="#dff1ff" stop-opacity="0"/>
    </radialGradient>
    <g id="gr-kid">
      <path d="M-62 260 C-62 170 -40 140 0 140 C40 140 62 170 62 260 Z" fill="#060607"/>
      <path d="M-42 86 C-42 30 42 30 42 86 C42 128 22 146 0 146 C-22 146 -42 128 -42 86 Z" fill="#060607"/>
      <path d="M-50 92 C-50 20 50 20 50 92 L44 118 C40 70 -40 70 -44 118 Z" fill="#0d0e12"/>
      <ellipse cx="-15" cy="96" rx="9" ry="6" fill="url(#gr-eye)"/>
      <ellipse cx="15" cy="96" rx="9" ry="6" fill="url(#gr-eye)"/>
      <circle cx="-15" cy="96" r="2.5" fill="#fff"/>
      <circle cx="15" cy="96" r="2.5" fill="#fff"/>
      <circle cx="0" cy="196" r="54" fill="url(#gr-tab)"/>
      <rect x="-26" y="180" width="52" height="36" rx="4" fill="#cfe6ff"/>
      <rect x="-20" y="186" width="20" height="7" rx="2" fill="#2ea44f"/>
      <rect x="-14" y="196" width="24" height="7" rx="2" fill="#f0a830"/>
    </g>
  </defs>
  <use href="#gr-kid" transform="translate(92 120) scale(.82)"/>
  <use href="#gr-kid" transform="translate(328 116) scale(.86)"/>
  <use href="#gr-kid" transform="translate(210 100)"/>
</svg>`;

/* The AI Bubble: grows in the server room until it pops. */
export const BUBBLE_SVG = `
<svg viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bb-skin" cx=".42" cy=".38" r=".62">
      <stop offset="0" stop-color="#ffd6f2" stop-opacity=".12"/>
      <stop offset=".7" stop-color="#9f7bff" stop-opacity=".35"/>
      <stop offset=".9" stop-color="#4fe0ff" stop-opacity=".75"/>
      <stop offset="1" stop-color="#ff5ad1" stop-opacity=".9"/>
    </radialGradient>
  </defs>
  <circle cx="180" cy="180" r="168" fill="url(#bb-skin)"/>
  <ellipse cx="118" cy="92" rx="46" ry="22" transform="rotate(-30 118 92)" fill="#fff" opacity=".55"/>
  <!-- veins -->
  <path d="M40 210 C90 190 80 140 130 130 M320 220 C270 200 290 150 240 140 M180 340 C190 300 160 280 176 250"
        stroke="#ff5ad1" stroke-width="3" fill="none" opacity=".6"/>
  <!-- eyes -->
  <ellipse cx="128" cy="150" rx="26" ry="34" fill="#08060c"/>
  <ellipse cx="232" cy="150" rx="26" ry="34" fill="#08060c"/>
  <circle cx="134" cy="158" r="8" fill="#ff3b2f"/>
  <circle cx="226" cy="158" r="8" fill="#ff3b2f"/>
  <!-- grin -->
  <path d="M84 214 Q180 330 276 214 Q180 262 84 214 Z" fill="#08060c"/>
  <path d="M100 224 l10 18 l10 -14 l10 20 l10 -16 l10 22 l10 -18 l10 22 l10 -18 l10 22 l10 -16 l10 20 l10 -14 l10 18 l10 -16"
        fill="none" stroke="#f4efe2" stroke-width="5" stroke-linejoin="bevel"/>
  <text x="180" y="96" text-anchor="middle" font-family="monospace" font-size="34" font-weight="bold"
        fill="#fff" opacity=".35">AI</text>
</svg>`;

/* ---------------- camera rooms ---------------- */

/*
  Every room uses the same one-point-perspective box
  (ceiling, walls, floor, back wall) with its own colours and props.
*/
function roomBox({ wall, side, floor, ceiling, back = [560, 270, 1040, 600] }) {
  const [bx1, by1, bx2, by2] = back;
  return `
    <polygon points="0,0 1600,0 ${bx2},${by1} ${bx1},${by1}" fill="${ceiling}"/>
    <polygon points="0,0 ${bx1},${by1} ${bx1},${by2} 0,900" fill="${side}"/>
    <polygon points="1600,0 ${bx2},${by1} ${bx2},${by2} 1600,900" fill="${side}"/>
    <polygon points="0,900 ${bx1},${by2} ${bx2},${by2} 1600,900" fill="${floor}"/>
    <rect x="${bx1}" y="${by1}" width="${bx2 - bx1}" height="${by2 - by1}" fill="${wall}"/>`;
}

/* the black tape line LINE-E follows */
function tapeLine(back = [560, 270, 1040, 600]) {
  const cx = (back[0] + back[2]) / 2;
  return `<polygon points="${cx - 8},${back[3]} ${cx + 8},${back[3]} ${cx + 70},900 ${cx - 70},900" fill="#050505"/>`;
}

function ceilingLight(x, y, w) {
  return `
    <rect x="${x}" y="${y}" width="${w}" height="14" fill="#d8e6d0" class="cam-lamp"/>
    <polygon points="${x},${y + 14} ${x + w},${y + 14} ${x + w * 1.8},${y + 420} ${x - w * 0.8},${y + 420}"
             fill="#d8e6d0" fill-opacity=".06"/>`;
}

function sign(x, y, text, color = "#7ee08a") {
  return `
    <rect x="${x - 4}" y="${y - 30}" width="${text.length * 21 + 8}" height="40" fill="#0a0b0a"/>
    <text x="${x}" y="${y}" font-family="monospace" font-size="32" font-weight="bold" fill="${color}">${text}</text>`;
}

const ROOM_ART = {
  lab: `
    ${roomBox({ wall: "#2a3330", side: "#1c2321", floor: "#202523", ceiling: "#121615" })}
    ${tapeLine()}
    ${ceilingLight(700, 120, 200)}
    ${sign(640, 330, "ROBOTICS")}
    <!-- workbenches -->
    <polygon points="120,560 460,520 460,600 120,660" fill="#3b3226"/>
    <polygon points="1480,560 1140,520 1140,600 1480,660" fill="#3b3226"/>
    <rect x="200" y="470" width="80" height="60" fill="#c9c7bf"/><rect x="214" y="482" width="52" height="30" fill="#0d0d0d"/>
    <rect x="1300" y="470" width="70" height="56" fill="#f0a830"/><rect x="1320" y="456" width="30" height="20" fill="#888"/>
    <!-- shelf of parts -->
    <rect x="600" y="420" width="400" height="12" fill="#3b3226"/>
    <rect x="620" y="380" width="60" height="40" fill="#3a3f47"/><rect x="700" y="390" width="40" height="30" fill="#e0362c"/>
    <rect x="860" y="372" width="90" height="48" fill="#3a3f47"/>`,

  hall: `
    ${roomBox({ wall: "#2b2f37", side: "#1d2026", floor: "#24262b", ceiling: "#131418" })}
    ${tapeLine()}
    ${ceilingLight(560, 90, 160)}${ceilingLight(880, 90, 160)}
    ${sign(700, 340, "ADA · A", "#f0a830")}
    <!-- side doors -->
    <polygon points="180,230 320,290 320,720 180,800" fill="#3a2e22"/>
    <polygon points="1420,230 1280,290 1280,720 1420,800" fill="#3a2e22"/>
    <!-- poster -->
    <rect x="420" y="360" width="90" height="120" transform="skewY(14)" fill="#3b6ea8"/>
    <!-- bench -->
    <rect x="1120" y="640" width="240" height="22" fill="#4a4a4a"/>`,

  west: `
    ${roomBox({ wall: "#1f2420", side: "#171b18", floor: "#1b1e1b", ceiling: "#0e100e", back: [690, 330, 910, 520] })}
    ${tapeLine([690, 330, 910, 520])}
    ${ceilingLight(740, 180, 120)}
    ${sign(722, 390, "EXIT", "#e0362c")}
    <polygon points="260,200 420,300 420,640 260,760" fill="#262b27"/>
    <polygon points="1340,200 1180,300 1180,640 1340,760" fill="#262b27"/>
    <text x="1210" y="470" font-family="monospace" font-size="26" fill="#6a7a6c">← OFFICE</text>`,

  classroom: `
    ${roomBox({ wall: "#30302a", side: "#22221d", floor: "#25241f", ceiling: "#14140f" })}
    ${ceilingLight(700, 110, 200)}
    <!-- whiteboard -->
    <rect x="600" y="320" width="400" height="190" fill="#e9e6dc"/>
    <text x="625" y="370" font-family="sans-serif" font-size="30" font-weight="bold" fill="#3b6ea8">HOUR OF CODE</text>
    <rect x="625" y="395" width="150" height="26" rx="4" fill="#2ea44f"/>
    <rect x="650" y="428" width="150" height="26" rx="4" fill="#f0a830"/>
    <rect x="650" y="461" width="150" height="26" rx="4" fill="#f0a830"/>
    <!-- desks -->
    <g fill="#4a3c2c">
      <polygon points="200,640 520,610 520,650 200,690"/><polygon points="1400,640 1080,610 1080,650 1400,690"/>
      <polygon points="80,780 500,730 500,780 80,840"/><polygon points="1520,780 1100,730 1100,780 1520,840"/>
    </g>`,

  east: `
    ${roomBox({ wall: "#262833", side: "#1b1c24", floor: "#1e1f26", ceiling: "#0f1015", back: [690, 330, 910, 520] })}
    ${ceilingLight(740, 180, 120)}
    <!-- lockers -->
    <g fill="#2f3a52" stroke="#1b1c24" stroke-width="6">
      <polygon points="1500,160 1300,260 1300,700 1500,820"/>
      <polygon points="1300,260 1200,310 1200,640 1300,700"/>
    </g>
    <!-- water fountain -->
    <rect x="300" y="560" width="110" height="80" fill="#7a7f88"/>
    <text x="230" y="470" font-family="monospace" font-size="26" fill="#6a6e80">OFFICE →</text>`,

  server: `
    ${roomBox({ wall: "#161c22", side: "#10151a", floor: "#141a1f", ceiling: "#0a0d10" })}
    <!-- racks -->
    <g>
      <polygon points="40,80 400,230 400,700 40,860" fill="#0b0e12"/>
      <polygon points="1560,80 1200,230 1200,700 1560,860" fill="#0b0e12"/>
    </g>
    <g class="cam-leds">
      <circle cx="120" cy="240" r="6" fill="#7ee08a"/><circle cx="160" cy="300" r="6" fill="#f0a830"/>
      <circle cx="220" cy="360" r="6" fill="#7ee08a"/><circle cx="300" cy="300" r="6" fill="#e0362c"/>
      <circle cx="1480" cy="240" r="6" fill="#7ee08a"/><circle cx="1400" cy="320" r="6" fill="#7ee08a"/>
      <circle cx="1330" cy="380" r="6" fill="#e0362c"/><circle cx="1260" cy="300" r="6" fill="#f0a830"/>
    </g>
    ${sign(680, 300, "SERVER 01", "#4fe0ff")}`,
};

export function roomSVG(roomId) {
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${ROOM_ART[roomId]}</svg>`;
}

/* Where each threat stands on a given camera (CSS %: centre x, bottom, height). */
export const CAM_POSITIONS = {
  robot: {
    lab:  { left: 50, bottom: 24, height: 30 },
    hall: { left: 50, bottom: 10, height: 52 },
    west: { left: 50, bottom: 36, height: 22 },
  },
  graders: {
    classroom: { left: 44, bottom: 4, height: 62 },
    east:      { left: 52, bottom: 30, height: 34 },
  },
};

/* turn an SVG string into something an <img> can load */
export function svgURL(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/* ---------------- office ---------------- */

export const OFFICE_SVG = `
<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="of-wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#16181c"/><stop offset="1" stop-color="#202328"/>
    </linearGradient>
    <linearGradient id="of-floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#121316"/><stop offset="1" stop-color="#08090a"/>
    </linearGradient>
    <radialGradient id="of-lamp" cx=".5" cy="0" r="1">
      <stop offset="0" stop-color="#ffe9b0" stop-opacity=".22"/>
      <stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="of-screen">
      <stop offset="0" stop-color="#7ee08a" stop-opacity=".35"/>
      <stop offset="1" stop-color="#7ee08a" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="1600" height="900" fill="url(#of-wall)"/>
  <rect y="760" width="1600" height="140" fill="url(#of-floor)"/>

  <!-- door frames (openings are HTML on top) -->
  <rect x="50" y="150" width="300" height="670" fill="#2b2d31"/>
  <rect x="1250" y="150" width="300" height="670" fill="#2b2d31"/>

  <!-- whiteboard -->
  <rect x="470" y="150" width="380" height="220" fill="#d9d6cc"/>
  <rect x="470" y="150" width="380" height="220" fill="none" stroke="#8f8b82" stroke-width="8"/>
  <text x="494" y="196" font-family="'Comic Sans MS', cursive" font-size="28" fill="#c0392b">PROJECT 4 DUE!!</text>
  <path d="M500 230 H560 A40 40 0 0 1 560 310 H500 Z" fill="none" stroke="#2c3e50" stroke-width="5"/>
  <path d="M470 250 H500 M470 290 H500 M600 270 H640" stroke="#2c3e50" stroke-width="5"/>
  <text x="654" y="280" font-family="'Comic Sans MS', cursive" font-size="24" fill="#2c3e50">= 1 only if</text>
  <text x="654" y="310" font-family="'Comic Sans MS', cursive" font-size="24" fill="#2c3e50">both are 1</text>
  <text x="494" y="352" font-family="'Comic Sans MS', cursive" font-size="20" fill="#2c3e50">don't trust LINE-E</text>

  <!-- poster -->
  <rect x="900" y="160" width="200" height="270" fill="#13306a"/>
  <text x="1000" y="230" text-anchor="middle" font-family="monospace" font-size="52" font-weight="bold" fill="#fff">ADA</text>
  <text x="1000" y="268" text-anchor="middle" font-family="monospace" font-size="20" fill="#cfd8ea">UNIVERSITY</text>
  <rect x="930" y="300" width="140" height="4" fill="#f0a830"/>
  <text x="1000" y="340" text-anchor="middle" font-family="monospace" font-size="18" fill="#cfd8ea">NIGHT STAFF</text>
  <text x="1000" y="364" text-anchor="middle" font-family="monospace" font-size="18" fill="#cfd8ea">ONLY</text>

  <!-- rules sign -->
  <rect x="1130" y="200" width="100" height="130" fill="#e8e2d0"/>
  <text x="1140" y="226" font-family="monospace" font-size="13" font-weight="bold" fill="#c0392b">RULES</text>
  <text x="1140" y="250" font-family="monospace" font-size="11" fill="#333">1. LOCK DOORS</text>
  <text x="1140" y="266" font-family="monospace" font-size="11" fill="#333">   WITH LOGIC</text>
  <text x="1140" y="286" font-family="monospace" font-size="11" fill="#333">2. WATCH THE</text>
  <text x="1140" y="302" font-family="monospace" font-size="11" fill="#333">   SERVER</text>
  <text x="1140" y="322" font-family="monospace" font-size="11" fill="#333">3. SURVIVE</text>

  <!-- hanging lamp -->
  <line x1="800" y1="0" x2="800" y2="70" stroke="#111" stroke-width="4"/>
  <path d="M760 70 H840 L820 100 H780 Z" fill="#2a2a2a"/>
  <polygon points="780,100 820,100 1200,900 400,900" fill="url(#of-lamp)" class="office-lamp"/>

  <!-- desk -->
  <polygon points="360,620 1240,620 1320,900 280,900" fill="#2d2419"/>
  <rect x="360" y="610" width="880" height="16" fill="#3e3223"/>

  <!-- laptop -->
  <polygon points="680,470 920,470 930,600 670,600" fill="#1a1c1f"/>
  <polygon points="690,480 910,480 918,590 682,590" fill="#0c1a10"/>
  <circle cx="800" cy="535" r="150" fill="url(#of-screen)"/>
  <g font-family="monospace" font-size="14" fill="#7ee08a">
    <text x="700" y="505">while night:</text>
    <text x="716" y="525">survive()</text>
    <text x="700" y="545">git commit -m</text>
    <text x="700" y="565">"still alive"</text>
  </g>
  <polygon points="650,600 950,600 990,630 610,630" fill="#2a2c30"/>

  <!-- breadboard with AND gate LED (Project 1) -->
  <rect x="420" y="585" width="170" height="34" rx="3" fill="#e9e4d6"/>
  <circle cx="560" cy="592" r="9" fill="#e0362c" class="office-led"/>
  <rect x="440" y="592" width="18" height="18" fill="#2b2b2b"/><rect x="470" y="592" width="18" height="18" fill="#2b2b2b"/>

  <!-- energy drink + mug -->
  <rect x="1040" y="560" width="40" height="70" rx="6" fill="#2ea44f"/>
  <rect x="1040" y="572" width="40" height="10" fill="#111"/>
  <path d="M1110 580 h56 v50 h-56 z" fill="#e8e2d0"/>
  <path d="M1166 592 c22 0 22 26 0 26" fill="none" stroke="#e8e2d0" stroke-width="7"/>
  <text x="1120" y="612" font-family="monospace" font-size="16" font-weight="bold" fill="#13306a">ADA</text>
</svg>`;
