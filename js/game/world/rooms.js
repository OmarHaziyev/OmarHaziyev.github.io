/* ==========================================================
   rooms.js — the 3D building: the security office you sit in,
   and the six rooms the cameras look at.
   Each room is its own THREE.Scene with its own lights, so
   only what you are looking at gets rendered.
   Units are metres.
   ========================================================== */

import * as THREE from "three";
import * as T from "./textures.js";

/* ---------------- small builders ---------------- */

const std = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...opts });

function add(parent, geo, material, pos = [0, 0, 0], rot = [0, 0, 0], shadow = true) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

const box = (parent, size, material, pos, rot, shadow) =>
  add(parent, new THREE.BoxGeometry(...size), material, pos, rot, shadow);

function plane(parent, w, h, material, pos, rot) {
  return add(parent, new THREE.PlaneGeometry(w, h), material, pos, rot, false);
}

/* floor, ceiling and four walls facing inward (x: ±w/2, z: ±d/2) */
function shell(scene, { w, d, h, wall, floor, grout = "#7b7a74", seed = 1, skipWalls = [] }) {
  const floorMat = std({ map: T.tiles(floor, grout, [w / 1.2, d / 1.2], seed), roughness: 0.55 });
  plane(scene, w, d, floorMat, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  plane(scene, w, d, std({ map: T.ceiling([w / 1.2, d / 1.2]) }), [0, h, 0], [Math.PI / 2, 0, 0]);

  const wallMat = (len) => std({ map: T.plaster(wall, [len / 2.5, 1], seed) });
  const walls = {
    back:  () => plane(scene, w, h, wallMat(w), [0, h / 2, -d / 2], [0, 0, 0]),
    front: () => plane(scene, w, h, wallMat(w), [0, h / 2, d / 2], [0, Math.PI, 0]),
    left:  () => plane(scene, d, h, wallMat(d), [-w / 2, h / 2, 0], [0, Math.PI / 2, 0]),
    right: () => plane(scene, d, h, wallMat(d), [w / 2, h / 2, 0], [0, -Math.PI / 2, 0]),
  };
  Object.entries(walls).forEach(([name, build]) => { if (!skipWalls.includes(name)) build(); });
}

/* fluorescent ceiling panel with its light; some of them flicker */
function fluoro(scene, x, z, h, { intensity = 7, color = 0xe9f1ff, flicker = false, rot = 0 } = {}) {
  const panelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: color, emissiveIntensity: 2.2 });
  add(scene, new THREE.BoxGeometry(1.2, 0.04, 0.3), panelMat, [x, h - 0.02, z], [0, rot, 0], false);
  const light = new THREE.PointLight(color, intensity, 0, 2);
  light.position.set(x, h - 0.3, z);
  scene.add(light);
  return { light, panelMat, base: intensity, flicker };
}

/* the one shadow-casting light in a room */
function keyLight(scene, pos, target, { intensity = 30, angle = 0.95, color = 0xf2f5ff } = {}) {
  const s = new THREE.SpotLight(color, intensity, 0, angle, 0.7, 2);
  s.position.set(...pos);
  s.target.position.set(...target);
  s.castShadow = true;
  s.shadow.mapSize.set(1024, 1024);
  s.shadow.bias = -0.0004;
  s.shadow.normalBias = 0.02;
  scene.add(s, s.target);
  return s;
}

function ambient(scene, sky = 0x8f9aa8, ground = 0x2a241e, intensity = 0.35) {
  scene.add(new THREE.HemisphereLight(sky, ground, intensity));
}

function table(parent, [x, z], [w, d], h, top, legs, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  box(g, [w, 0.04, d], top, [0, h, 0]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    box(g, [0.04, h, 0.04], legs, [sx * (w / 2 - 0.05), h / 2, sz * (d / 2 - 0.05)]);
  }
  parent.add(g);
  return g;
}

function chair(parent, [x, z], rotY, seat, frame) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  box(g, [0.42, 0.04, 0.42], seat, [0, 0.45, 0]);
  box(g, [0.42, 0.4, 0.03], seat, [0, 0.68, -0.2]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    box(g, [0.025, 0.45, 0.025], frame, [sx * 0.19, 0.225, sz * 0.19]);
  }
  parent.add(g);
}

/* the black tape line LINE-E follows, as a flat ribbon on the floor */
function tape(scene, points, closed = false, width = 0.05) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0.003, z)), closed);
  const samples = curve.getSpacedPoints(closed ? 160 : 80);
  const pos = [];
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i], b = samples[i + 1];
    const dir = new THREE.Vector3().subVectors(b, a).normalize();
    const n = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(width / 2);
    const a1 = a.clone().add(n), a2 = a.clone().sub(n), b1 = b.clone().add(n), b2 = b.clone().sub(n);
    pos.push(...a1.toArray(), ...a2.toArray(), ...b1.toArray(), ...b1.toArray(), ...a2.toArray(), ...b2.toArray());
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, std({ color: 0x0a0a0a, roughness: 0.5, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  scene.add(m);
}

function door(parent, x, z, side, woodMat, frameMat) {
  // a wooden classroom door flush against a side wall
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = side === "left" ? Math.PI / 2 : -Math.PI / 2;
  box(g, [1.0, 2.15, 0.05], woodMat, [0, 1.075, 0.03]);
  box(g, [1.12, 0.06, 0.07], frameMat, [0, 2.18, 0.03]);
  box(g, [0.06, 2.18, 0.07], frameMat, [-0.53, 1.09, 0.03]);
  box(g, [0.06, 2.18, 0.07], frameMat, [0.53, 1.09, 0.03]);
  box(g, [0.12, 0.03, 0.05], std({ color: 0xb8bcc1, metalness: 0.8, roughness: 0.3 }), [0.38, 1.0, 0.08]);
  parent.add(g);
}

function cctv(pos, target, fov = 72) {
  const cam = new THREE.PerspectiveCamera(fov, 16 / 9, 0.05, 40);
  cam.position.set(...pos);
  cam.lookAt(...target);
  return cam;
}

/* face a spot toward the camera (yaw only) */
function spot(camera, x, y, z) {
  const rotY = Math.atan2(camera.position.x - x, camera.position.z - z);
  return { pos: [x, y, z], rotY };
}

function flickerUpdate(lights) {
  return (t) => {
    lights.forEach((f) => {
      if (!f.flicker) return;
      const off = Math.sin(t * 13.7) > 0.93 || (Math.sin(t * 0.9) > 0.97 && Math.random() > 0.4);
      f.light.intensity = off ? f.base * 0.08 : f.base;
      f.panelMat.emissiveIntensity = off ? 0.1 : 2.2;
    });
  };
}

/* ================= the security office ================= */

export function buildOffice() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020202);
  scene.fog = new THREE.Fog(0x020202, 5, 11);

  const W = 5.2, D = 4.4, H = 2.8;           // room: x ±2.6, z -2.6 … 1.8
  const zBack = -2.6, zFront = 1.8;
  const doorZ = -1.3, doorW = 1.3, doorH = 2.2;
  const wallColor = "#8a8d84";

  const wallMat = (len) => std({ map: T.plaster(wallColor, [len / 2.5, 1], 7) });
  const floorMat = std({ map: T.tiles("#7d7b74", "#55534d", [5, 4], 8), roughness: 0.6 });
  const frameMat = std({ color: 0x5c6066, metalness: 0.7, roughness: 0.4 });

  // floor, ceiling, back and front walls
  const cz = (zBack + zFront) / 2;
  plane(scene, W, D, floorMat, [0, 0, cz], [-Math.PI / 2, 0, 0]);
  plane(scene, W, D, std({ map: T.ceiling([4, 3.5]) }), [0, H, cz], [Math.PI / 2, 0, 0]);
  plane(scene, W, H, wallMat(W), [0, H / 2, zBack]);
  plane(scene, W, H, wallMat(W), [0, H / 2, zFront], [0, Math.PI, 0]);

  // side walls with a doorway each, plus a short dark corridor behind it
  const doors = {};
  for (const side of ["left", "right"]) {
    const sx = side === "left" ? -1 : 1;
    const xWall = sx * (W / 2 + 0.1);
    const z1 = doorZ - doorW / 2, z2 = doorZ + doorW / 2;

    box(scene, [0.2, H, z1 - zBack], wallMat(z1 - zBack), [xWall, H / 2, (zBack + z1) / 2]);
    box(scene, [0.2, H, zFront - z2], wallMat(zFront - z2), [xWall, H / 2, (z2 + zFront) / 2]);
    box(scene, [0.2, H - doorH, doorW], wallMat(doorW), [xWall, (H + doorH) / 2, doorZ]);

    // steel door frame
    box(scene, [0.24, 0.06, doorW + 0.12], frameMat, [xWall, doorH + 0.03, doorZ]);
    box(scene, [0.24, doorH, 0.06], frameMat, [xWall, doorH / 2, z1 - 0.03]);
    box(scene, [0.24, doorH, 0.06], frameMat, [xWall, doorH / 2, z2 + 0.03]);

    // corridor
    const cx = sx * (W / 2 + 2.2);
    const corridorMat = std({ map: T.plaster("#4a4c48", [2, 1], 9) });
    plane(scene, 4.2, 1.8, std({ map: T.tiles("#5a5853", "#3c3a36", [3, 1.5], 10) }), [cx, 0, doorZ], [-Math.PI / 2, 0, 0]);
    plane(scene, 4.2, 1.8, std({ color: 0x2a2a2a }), [cx, 2.6, doorZ], [Math.PI / 2, 0, 0]);
    plane(scene, 4.2, 2.6, corridorMat, [cx, 1.3, doorZ - 0.9]);
    plane(scene, 4.2, 2.6, corridorMat, [cx, 1.3, doorZ + 0.9], [0, Math.PI, 0]);
    plane(scene, 1.8, 2.6, corridorMat, [sx * (W / 2 + 4.3), 1.3, doorZ], [0, -sx * Math.PI / 2, 0]);

    // the light you switch on to check the doorway
    const lamp = new THREE.SpotLight(0xfff0d0, 0, 0, 0.75, 0.6, 2);
    lamp.position.set(sx * (W / 2 + 0.9), 2.5, doorZ);
    lamp.target.position.set(sx * (W / 2 + 1.2), 0, doorZ);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(512, 512);
    lamp.shadow.bias = -0.0005;
    scene.add(lamp, lamp.target);
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0xfff0d0, emissiveIntensity: 0 });
    add(scene, new THREE.CylinderGeometry(0.09, 0.12, 0.06, 16), bulbMat, [sx * (W / 2 + 0.9), 2.57, doorZ], [0, 0, 0], false);

    // roller shutter, hidden inside the wall above the doorway when open
    const shutter = box(scene, [0.06, doorH, doorW], std({ map: T.shutter(), metalness: 0.5, roughness: 0.45 }),
      [xWall, doorH / 2 + doorH + 0.05, doorZ]);

    // steel plate the door buttons sit on
    const plateMat = std({ map: T.brushed(), metalness: 0.75, roughness: 0.35 });
    const plateX = sx * (W / 2 - 0.015);
    box(scene, [0.03, 0.56, 0.3], plateMat, [plateX, 1.3, -0.3]);

    doors[side] = {
      shutter,
      lamp,
      bulbMat,
      openY: doorH / 2 + doorH + 0.05,
      closedY: doorH / 2,
      anchor: new THREE.Vector3(plateX - sx * 0.02, 1.3, -0.3),
      spot: { pos: [sx * (W / 2 + 1.2), 0, doorZ], rotY: -sx * Math.PI / 2 },
    };
  }

  /* ---- back wall: whiteboard, poster, rules ---- */
  const aluminium = std({ color: 0xb4b8bd, metalness: 0.8, roughness: 0.35 });
  box(scene, [1.72, 1.06, 0.03], aluminium, [-0.85, 1.6, zBack + 0.015]);
  plane(scene, 1.64, 0.98, std({ map: T.officeWhiteboard(), roughness: 0.25 }), [-0.85, 1.6, zBack + 0.035]);
  box(scene, [1.5, 0.03, 0.06], aluminium, [-0.85, 1.05, zBack + 0.04]);
  plane(scene, 0.55, 0.77, std({ map: T.adaPoster(), roughness: 0.6 }), [0.75, 1.68, zBack + 0.01]);
  plane(scene, 0.3, 0.4, std({ map: T.rulesSheet(), roughness: 0.9 }), [1.45, 1.5, zBack + 0.01], [0, 0, 0.04]);

  /* ---- desk and what's on it ---- */
  const deskWood = std({ map: T.wood("#6b4a2f", [1, 1], 13), roughness: 0.55 });
  const deskDark = std({ color: 0x2b2018, roughness: 0.8 });
  box(scene, [2.6, 0.05, 0.85], deskWood, [0, 0.76, 0.42]);
  box(scene, [2.5, 0.7, 0.03], deskDark, [0, 0.37, 0.05]);
  box(scene, [0.04, 0.74, 0.8], deskDark, [-1.25, 0.37, 0.42]);
  box(scene, [0.04, 0.74, 0.8], deskDark, [1.25, 0.37, 0.42]);

  // laptop
  const laptop = new THREE.Group();
  laptop.position.set(0.05, 0.785, 0.32);
  const shell_ = std({ color: 0x2a2c30, metalness: 0.6, roughness: 0.35 });
  box(laptop, [0.36, 0.018, 0.25], shell_, [0, 0, 0]);
  const lid = new THREE.Group();
  lid.position.set(0, 0.01, -0.125);
  lid.rotation.x = -0.28;
  box(lid, [0.36, 0.24, 0.012], shell_, [0, 0.12, 0]);
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: T.laptopScreen(), emissiveIntensity: 1.1 });
  plane(lid, 0.33, 0.21, screenMat, [0, 0.12, 0.0065]);
  laptop.add(lid);
  scene.add(laptop);
  const screenLight = new THREE.PointLight(0x9dffbf, 0.35, 2.2, 2);
  screenLight.position.set(0.05, 1.0, 0.5);
  scene.add(screenLight);

  // breadboard from Project 1, LED blinking
  box(scene, [0.32, 0.02, 0.12], std({ map: T.breadboard(), roughness: 0.6 }), [-0.75, 0.795, 0.42]);
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff2a1a, emissiveIntensity: 3 });
  add(scene, new THREE.SphereGeometry(0.012, 12, 8), ledMat, [-0.64, 0.815, 0.42], [0, 0, 0], false);
  for (const dx of [-0.85, -0.79]) {
    box(scene, [0.03, 0.02, 0.03], std({ color: 0x222222 }), [dx, 0.815, 0.42]);
  }

  // mug and an energy drink
  const ceramic = std({ color: 0xe9e9e4, roughness: 0.3 });
  add(scene, new THREE.CylinderGeometry(0.045, 0.042, 0.1, 24), ceramic, [0.78, 0.835, 0.5]);
  add(scene, new THREE.TorusGeometry(0.03, 0.008, 8, 20), ceramic, [0.83, 0.835, 0.5], [0, 0, Math.PI / 2]);
  add(scene, new THREE.CylinderGeometry(0.033, 0.033, 0.13, 24), std({ color: 0x2f9e57, metalness: 0.7, roughness: 0.3 }), [0.58, 0.85, 0.28]);
  box(scene, [0.22, 0.004, 0.3], std({ color: 0xf4f4f0, roughness: 0.95 }), [-0.35, 0.786, 0.55], [0, 0.25, 0]);

  /* ---- hanging lamp (the key light) ---- */
  const shadeMat = std({ color: 0x1c1d1f, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide });
  add(scene, new THREE.CylinderGeometry(0.006, 0.006, 0.3, 6), shadeMat, [0, 2.65, -0.25], [0, 0, 0], false);
  add(scene, new THREE.ConeGeometry(0.24, 0.2, 28, 1, true), shadeMat, [0, 2.42, -0.25], [0, 0, 0], false);
  const bulb = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 4 });
  add(scene, new THREE.SphereGeometry(0.05, 16, 12), bulb, [0, 2.36, -0.25], [0, 0, 0], false);

  const lampLight = new THREE.SpotLight(0xffd7a0, 38, 0, 1.0, 0.65, 2);
  lampLight.position.set(0, 2.34, -0.25);
  lampLight.target.position.set(0, 0, 0.1);
  lampLight.castShadow = true;
  lampLight.shadow.mapSize.set(1024, 1024);
  lampLight.shadow.bias = -0.0004;
  lampLight.shadow.normalBias = 0.02;
  scene.add(lampLight, lampLight.target);
  const fill = new THREE.PointLight(0xffc890, 2.6, 0, 2);
  fill.position.set(0, 2.2, -0.25);
  scene.add(fill);
  const hemi = new THREE.HemisphereLight(0x6f7f95, 0x1a140e, 0.4);
  scene.add(hemi);

  /* ---- viewer ---- */
  const camera = new THREE.PerspectiveCamera(68, 16 / 9, 0.05, 30);
  camera.position.set(0, 1.32, 1.3);

  let powered = true;

  function update(t) {
    if (powered) {
      // the lamp sometimes stutters
      const glitch = Math.sin(t * 7.3) > 0.985 || Math.sin(t * 0.37) > 0.995;
      lampLight.intensity = glitch ? 6 : 38;
      bulb.emissiveIntensity = glitch ? 0.6 : 4;
      ledMat.emissiveIntensity = Math.sin(t * 2.9) > 0 ? 3 : 0.1;
    }
  }

  function setPower(on) {
    powered = on;
    lampLight.intensity = on ? 38 : 0;
    fill.intensity = on ? 2.6 : 0;
    bulb.emissiveIntensity = on ? 4 : 0;
    screenMat.emissiveIntensity = on ? 1.1 : 0;
    screenLight.intensity = on ? 0.35 : 0;
    ledMat.emissiveIntensity = on ? 3 : 0;
    hemi.intensity = on ? 0.4 : 0.05;
  }

  return { scene, camera, doors, update, setPower, lampLight };
}

/* ================= camera rooms ================= */

function lab() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  const W = 7, D = 6, H = 3;
  shell(scene, { w: W, d: D, h: H, wall: "#97a096", floor: "#b9b8ae", grout: "#8b8a83", seed: 21 });
  ambient(scene);
  const lights = [
    fluoro(scene, -1.2, -1, H, { intensity: 6 }),
    fluoro(scene, 1.6, 1.2, H, { intensity: 6, flicker: true }),
  ];
  keyLight(scene, [0.5, H - 0.05, 0], [0.2, 0, 0], { intensity: 22 });

  const top = std({ color: 0xd8d6cf, roughness: 0.6 });
  const metal = std({ color: 0x4d5258, metalness: 0.7, roughness: 0.4 });
  table(scene, [-1.2, -2.55], [3.2, 0.8], 0.9, top, metal);
  table(scene, [-3.05, 0.6], [2.4, 0.8], 0.9, top, metal, Math.PI / 2);

  // kits and parts on the benches
  const brick = std({ color: 0xcac6bd, roughness: 0.5 });
  const darkPlastic = std({ color: 0x2a2a2a, roughness: 0.6 });
  [[-2.3, -2.5], [-1.6, -2.62], [-0.3, -2.5]].forEach(([x, z], i) => {
    box(scene, [0.14, 0.2, 0.09], brick, [x, 1.02, z], [0, i * 0.4, 0]);
    box(scene, [0.09, 0.06, 0.01], darkPlastic, [x, 1.06, z + 0.05], [0, i * 0.4, 0]);
  });
  ["#d9a520", "#c0392b", "#2c6fbb", "#2e8b57"].forEach((c, i) => {
    box(scene, [0.3, 0.14, 0.22], std({ color: c, roughness: 0.6 }), [-3.05, 0.99, -0.2 + i * 0.42]);
  });
  box(scene, [0.5, 0.32, 0.04], std({ color: 0x111111, roughness: 0.3 }), [-0.9, 1.1, -2.85]);

  // shelf
  box(scene, [0.35, 1.9, 1.6], metal, [3.3, 0.95, -1.6]);
  plane(scene, 1.9, 0.48, std({ map: T.sign("Robotics lab", { bg: "#1d3557" }) }), [0.2, 2.35, -D / 2 + 0.01]);

  // the practice track
  const loop = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    loop.push([0.3 + Math.cos(a) * 1.7, 0.4 + Math.sin(a) * 1.15]);
  }
  tape(scene, loop, true);

  const camera = cctv([3.2, 2.75, 2.7], [-0.4, 0.3, -0.6]);
  return { scene, camera, update: flickerUpdate(lights), spots: { robot: spot(camera, 1.85, 0, 1.0) } };
}

function hall() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  const W = 3.6, D = 14, H = 3;
  shell(scene, { w: W, d: D, h: H, wall: "#c2bcac", floor: "#aaa59a", grout: "#7f7a70", seed: 31 });
  scene.fog = new THREE.Fog(0x050505, 6, 16);
  ambient(scene, 0x9aa4b0, 0x2a241e, 0.3);
  const lights = [
    fluoro(scene, 0, -5, H, { intensity: 5, flicker: true, rot: Math.PI / 2 }),
    fluoro(scene, 0, -1, H, { intensity: 5, rot: Math.PI / 2 }),
    fluoro(scene, 0, 3.5, H, { intensity: 5, rot: Math.PI / 2 }),
  ];
  keyLight(scene, [0, H - 0.05, -1], [0, 0, -1.6], { intensity: 18 });

  const woodMat = std({ map: T.wood("#7a5233", [1, 1], 32), roughness: 0.6 });
  const frame = std({ color: 0x55585e, metalness: 0.6, roughness: 0.4 });
  [-4.5, -0.5, 3.5].forEach((z) => {
    door(scene, -W / 2 + 0.01, z, "left", woodMat, frame);
    door(scene, W / 2 - 0.01, z + 1.2, "right", woodMat, frame);
  });
  plane(scene, 0.55, 0.77, std({ map: T.adaPoster() }), [-W / 2 + 0.01, 1.6, 1.6], [0, Math.PI / 2, 0]);
  // bench
  box(scene, [0.45, 0.05, 1.6], woodMat, [W / 2 - 0.3, 0.45, 1.8]);
  box(scene, [0.4, 0.43, 0.05], frame, [W / 2 - 0.3, 0.22, 1.1]);
  box(scene, [0.4, 0.43, 0.05], frame, [W / 2 - 0.3, 0.22, 2.5]);

  tape(scene, [[0, -7], [0, 0], [0, 7]]);
  const camera = cctv([1.5, 2.75, 6.7], [0, 0.4, -2.5], 66);
  return { scene, camera, update: flickerUpdate(lights), spots: { robot: spot(camera, 0, 0, -0.8) } };
}

function westCorridor() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030303);
  const W = 2.6, D = 12, H = 2.8;
  shell(scene, { w: W, d: D, h: H, wall: "#7d8378", floor: "#8c8a82", grout: "#5f5d57", seed: 41 });
  scene.fog = new THREE.Fog(0x030303, 4, 13);
  ambient(scene, 0x7d8a96, 0x1e1a16, 0.25);
  const lights = [
    fluoro(scene, 0, 2.5, H, { intensity: 3.5, rot: Math.PI / 2 }),
    fluoro(scene, 0, -2.8, H, { intensity: 4.5, flicker: true, rot: Math.PI / 2 }),
  ];
  keyLight(scene, [0, H - 0.05, -3], [0, 0, -3.3], { intensity: 14, angle: 0.8 });

  // green exit sign at the far end
  const exitMat = new THREE.MeshStandardMaterial({ map: T.sign("EXIT", { bg: "#0f6b3a", w: 256, h: 112, size: 84 }), emissive: 0xffffff, emissiveMap: T.sign("EXIT", { bg: "#0f6b3a", w: 256, h: 112, size: 84 }), emissiveIntensity: 1.3 });
  plane(scene, 0.5, 0.22, exitMat, [0, 2.45, D / 2 - 0.01], [0, Math.PI, 0]);
  const exitGlow = new THREE.PointLight(0x40ff90, 0.8, 3, 2);
  exitGlow.position.set(0, 2.3, D / 2 - 0.4);
  scene.add(exitGlow);

  plane(scene, 1.0, 0.25, std({ map: T.sign("Office", { bg: "#2b2b2b", w: 400, h: 100, size: 64 }) }), [-W / 2 + 0.01, 1.9, -4.6], [0, Math.PI / 2, 0]);
  tape(scene, [[0, 6], [0, -2], [-0.2, -4.5], [-1.3, -5.6]]);

  const camera = cctv([1.0, 2.55, -5.75], [0, 0.6, 2], 70);
  return { scene, camera, update: flickerUpdate(lights), spots: { robot: spot(camera, -0.1, 0, -2.6) } };
}

function classroom() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050505);
  const W = 8, D = 7, H = 3;
  shell(scene, { w: W, d: D, h: H, wall: "#b4ad9c", floor: "#9e978a", grout: "#76705f", seed: 51 });
  ambient(scene, 0x9aa0a8, 0x2a241e, 0.3);
  const lights = [
    fluoro(scene, -1.5, -1.2, H, { intensity: 5.5 }),
    fluoro(scene, 1.8, -1.2, H, { intensity: 5.5 }),
    fluoro(scene, -1.5, 1.8, H, { intensity: 5.5, flicker: true }),
    fluoro(scene, 1.8, 1.8, H, { intensity: 5.5 }),
  ];
  keyLight(scene, [-0.5, H - 0.05, -1.4], [-0.5, 0, -2.2], { intensity: 20 });

  const aluminium = std({ color: 0xb4b8bd, metalness: 0.8, roughness: 0.35 });
  box(scene, [3.3, 1.7, 0.03], aluminium, [-0.5, 1.6, -D / 2 + 0.015]);
  plane(scene, 3.2, 1.6, std({ map: T.hourOfCodeBoard(), roughness: 0.25 }), [-0.5, 1.6, -D / 2 + 0.035]);

  const top = std({ map: T.wood("#a0794f", [1, 1], 52), roughness: 0.6 });
  const metal = std({ color: 0x3b3f45, metalness: 0.6, roughness: 0.45 });
  const seat = std({ color: 0x2c4a7a, roughness: 0.7 });
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = -2.6 + col * 2.2, z = -0.4 + row * 1.35;
      table(scene, [x, z], [1.2, 0.55], 0.74, top, metal);
      chair(scene, [x - 0.25, z + 0.5], Math.PI, seat, metal);
      chair(scene, [x + 0.3, z + 0.5], Math.PI, seat, metal);
    }
  }
  table(scene, [2.6, -2.6], [1.4, 0.7], 0.76, top, metal);

  const camera = cctv([3.7, 2.75, 3.2], [-0.6, 0.7, -1.6], 70);
  return { scene, camera, update: flickerUpdate(lights), spots: { graders: spot(camera, -0.6, 0, -2.25) } };
}

function eastCorridor() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030303);
  const W = 2.8, D = 12, H = 2.8;
  shell(scene, { w: W, d: D, h: H, wall: "#9a9a92", floor: "#85837c", grout: "#5c5a54", seed: 61 });
  scene.fog = new THREE.Fog(0x030303, 4, 13);
  ambient(scene, 0x7f8a99, 0x1e1a16, 0.45);
  const lights = [
    fluoro(scene, 0, 2.8, H, { intensity: 6, rot: Math.PI / 2 }),
    fluoro(scene, 0, -2.4, H, { intensity: 6, rot: Math.PI / 2, flicker: true }),
  ];
  keyLight(scene, [0, H - 0.05, -1.2], [0, 0, -2.2], { intensity: 18, angle: 0.85 });

  // lockers along the right wall
  const lockerMat = std({ map: T.lockers(), metalness: 0.45, roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    box(scene, [0.45, 1.9, 1.6], lockerMat, [W / 2 - 0.23, 0.95, -4.6 + i * 1.62]);
  }
  plane(scene, 1.4, 0.95, std({ map: T.noticeBoard() }), [-W / 2 + 0.01, 1.55, 0.6], [0, Math.PI / 2, 0]);
  box(scene, [0.4, 0.5, 0.35], std({ color: 0xa7acb2, metalness: 0.7, roughness: 0.3 }), [-W / 2 + 0.2, 0.95, -1.4]);
  plane(scene, 1.0, 0.25, std({ map: T.sign("Office", { bg: "#2b2b2b", w: 400, h: 100, size: 64 }) }), [W / 2 - 0.47, 2.15, -4.2], [0, -Math.PI / 2, 0]);

  const camera = cctv([-1.1, 2.55, -5.75], [0.2, 0.6, 2], 70);
  return { scene, camera, update: flickerUpdate(lights), spots: { graders: spot(camera, 0.1, 0, -1.9) } };
}

function serverRoom() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020406);
  const W = 6, D = 8, H = 3;
  shell(scene, { w: W, d: D, h: H, wall: "#59626b", floor: "#9aa0a6", grout: "#565c62", seed: 71 });
  scene.fog = new THREE.Fog(0x020406, 5, 13);
  ambient(scene, 0x6f93b8, 0x101418, 0.3);
  const lights = [
    fluoro(scene, 0, -2.5, H, { intensity: 4, color: 0xbfe2ff, rot: Math.PI / 2 }),
    fluoro(scene, 0, 1.5, H, { intensity: 4, color: 0xbfe2ff, rot: Math.PI / 2 }),
  ];
  keyLight(scene, [0, H - 0.05, -1.2], [0, 0, -1.3], { intensity: 14, color: 0xcfe8ff });

  // two rows of racks facing the aisle
  const rackSide = std({ color: 0x101214, metalness: 0.5, roughness: 0.5 });
  const rackFront = std({ map: T.serverFront(), metalness: 0.4, roughness: 0.5 });
  const ledColors = [0x40ff80, 0x40ff80, 0x40ff80, 0xffb020, 0x40c0ff];
  const leds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), new THREE.MeshBasicMaterial(), 200);
  let n = 0;
  const m4 = new THREE.Matrix4();
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = -3.2 + i * 1.05;
      const x = sx * 1.75;
      const rack = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.1, 0.95), [rackSide, rackSide, rackSide, rackSide, rackSide, rackSide]);
      rack.position.set(x, 1.05, z);
      rack.castShadow = rack.receiveShadow = true;
      scene.add(rack);
      plane(scene, 0.95, 2.05, rackFront, [x - sx * 0.505, 1.05, z], [0, -sx * Math.PI / 2, 0]);
      for (let k = 0; k < 20 && n < 200; k++, n++) {
        m4.makeTranslation(x - sx * 0.51, 0.2 + k * 0.095, z - 0.3 + (k % 3) * 0.05);
        leds.setMatrixAt(n, m4);
        leds.setColorAt(n, new THREE.Color(ledColors[n % ledColors.length]));
      }
    }
  }
  leds.count = n;
  scene.add(leds);

  // cable tray overhead
  box(scene, [0.4, 0.08, D - 0.4], std({ color: 0x2a2e33, metalness: 0.6 }), [0, H - 0.35, 0]);

  const flicker = flickerUpdate(lights);
  const off = new THREE.Color(0x0a0a0a);
  let next = 0;
  function update(t) {
    flicker(t);
    if (t > next) {
      next = t + 0.15;
      for (let k = 0; k < 12; k++) {
        const i = Math.floor(Math.random() * n);
        leds.setColorAt(i, Math.random() > 0.3 ? new THREE.Color(ledColors[i % ledColors.length]) : off);
      }
      leds.instanceColor.needsUpdate = true;
    }
  }

  const camera = cctv([0.35, 2.7, 3.75], [0, 0.95, -1.8], 66);
  return { scene, camera, update, spots: { bubble: { pos: [0, 1.35, -1.0], rotY: Math.atan2(0.35, 3.75 + 1.0) } } };
}

export function buildRooms() {
  return {
    lab: lab(),
    hall: hall(),
    west: westCorridor(),
    classroom: classroom(),
    east: eastCorridor(),
    server: serverRoom(),
  };
}
