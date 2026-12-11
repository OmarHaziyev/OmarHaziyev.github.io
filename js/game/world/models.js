/* ==========================================================
   models.js — the three threats as 3D models.
   Every model faces +z (its "front"), so model.lookAt(camera)
   turns it toward the viewer.
   Each model has userData.update(time) for idle animation
   and userData.setStealth(bool) for standing in a dark doorway.
   ========================================================== */

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { tabletScreen, breadboard } from "./textures.js";

const mat = (opts) => new THREE.MeshStandardMaterial(opts);

function mesh(geo, material, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* ================= LINE-E: the rogue EV3 line-follower ================= */

export function createRobot() {
  const g = new THREE.Group();
  g.name = "robot";
  const rig = new THREE.Group();   // the parts; shudders without moving g
  g.add(rig);

  const plastic = mat({ color: 0xcac6bd, roughness: 0.48 });
  const scuffed = mat({ color: 0x9c988f, roughness: 0.7 });
  const dark    = mat({ color: 0x242424, roughness: 0.65 });
  const rubber  = mat({ color: 0x101010, roughness: 0.95 });
  const glass   = mat({ color: 0x040404, roughness: 0.12, metalness: 0.3 });
  const eyeMat  = mat({ color: 0x200000, emissive: 0xff2414, emissiveIntensity: 5 });
  const pupil   = mat({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 3 });
  const redDot  = mat({ color: 0x300000, emissive: 0xff2010, emissiveIntensity: 4 });
  const ivory   = mat({ color: 0xe8e2d0, roughness: 0.4 });

  // tracks with tread ridges
  for (const sx of [-1, 1]) {
    rig.add(mesh(new RoundedBoxGeometry(0.13, 0.2, 0.48, 4, 0.08), rubber, [sx * 0.25, 0.1, 0]));
    for (let i = 0; i < 9; i++) {
      rig.add(mesh(new THREE.BoxGeometry(0.136, 0.016, 0.022), dark, [sx * 0.25, 0.2, -0.21 + i * 0.053]));
    }
    // drive hub
    rig.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), scuffed, [sx * 0.322, 0.1, 0.12], [0, 0, Math.PI / 2]));
  }

  // the brick
  rig.add(mesh(new RoundedBoxGeometry(0.4, 0.5, 0.27, 4, 0.035), plastic, [0, 0.47, 0]));
  for (const sx of [-1, 1]) {
    rig.add(mesh(new THREE.BoxGeometry(0.03, 0.46, 0.23), dark, [sx * 0.205, 0.47, 0]));
  }
  // port strip on top
  for (let i = 0; i < 4; i++) {
    rig.add(mesh(new THREE.BoxGeometry(0.05, 0.02, 0.05), dark, [-0.12 + i * 0.08, 0.725, -0.05]));
  }

  // screen + angry eyes
  rig.add(mesh(new THREE.PlaneGeometry(0.28, 0.17), glass, [0, 0.6, 0.1355]));
  const eye = (flip) => {
    const s = new THREE.Shape();
    s.moveTo(0.115 * flip, 0.03);
    s.lineTo(0.025 * flip, 0.0);
    s.lineTo(0.03 * flip, -0.04);
    s.lineTo(0.115 * flip, -0.034);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  };
  const eyeL = mesh(eye(-1), eyeMat, [0, 0.6, 0.137]);
  const eyeR = mesh(eye(1), eyeMat, [0, 0.6, 0.137]);
  rig.add(eyeL, eyeR);
  for (const sx of [-1, 1]) {
    rig.add(mesh(new THREE.PlaneGeometry(0.018, 0.018), pupil, [sx * 0.07, 0.595, 0.138]));
  }

  // centre button (diamond)
  rig.add(mesh(new THREE.BoxGeometry(0.075, 0.075, 0.02), dark, [0, 0.42, 0.136], [0, 0, Math.PI / 4]));
  rig.add(mesh(new THREE.BoxGeometry(0.032, 0.032, 0.022), redDot, [0, 0.42, 0.14], [0, 0, Math.PI / 4]));

  // colour-sensor jaw with teeth
  rig.add(mesh(new THREE.BoxGeometry(0.16, 0.08, 0.1), dark, [0, 0.22, 0.17]));
  for (let i = 0; i < 6; i++) {
    rig.add(mesh(new THREE.ConeGeometry(0.011, 0.05, 6), ivory, [-0.06 + i * 0.024, 0.165, 0.215], [Math.PI, 0, 0]));
  }
  rig.add(mesh(new THREE.CircleGeometry(0.022, 20), redDot, [0, 0.22, 0.2205]));

  // cables hanging off the sides
  const cableMat = mat({ color: 0x0b0b0b, roughness: 0.6 });
  for (const sx of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.12, 0.72, -0.05),
      new THREE.Vector3(sx * 0.3, 0.78, -0.02),
      new THREE.Vector3(sx * 0.36, 0.5, 0.06),
      new THREE.Vector3(sx * 0.3, 0.24, 0.16),
    ]);
    rig.add(mesh(new THREE.TubeGeometry(curve, 24, 0.012, 6), cableMat));
  }

  // red light from the eyes and the floor sensor
  const eyeLight = new THREE.PointLight(0xff3020, 0.6, 2.5, 2);
  eyeLight.position.set(0, 0.6, 0.32);
  const floorLight = new THREE.PointLight(0xff2010, 0.5, 1.2, 2);
  floorLight.position.set(0, 0.08, 0.3);
  rig.add(eyeLight, floorLight);

  let stealth = false;
  g.userData = {
    setStealth(on) {
      stealth = on;
    },
    update(t) {
      const flicker = Math.random() > 0.985 ? 0.2 : 1;
      const level = stealth ? 0.35 : 1;
      eyeMat.emissiveIntensity = 5 * flicker * level;
      eyeLight.intensity = 0.6 * flicker * level;
      floorLight.intensity = stealth ? 0.05 : 0.5;
      // motor idle: a faint shudder
      rig.position.y = Math.sin(t * 40) * 0.0015;
    },

  };
  return g;
}

/* ================= The 8th Graders ================= */

function kid(height, hoodColor, seed) {
  const k = new THREE.Group();
  const cloth = mat({ color: hoodColor, roughness: 1 });
  const pants = mat({ color: 0x15161a, roughness: 1 });
  const skin  = mat({ color: 0x2e231d, roughness: 0.85 });
  const shoe  = mat({ color: 0x0c0c0c, roughness: 0.8 });
  const eyeMat = mat({ color: 0xffffff, emissive: 0xe4f3ff, emissiveIntensity: 7 });

  const leg = height * 0.42;
  for (const sx of [-1, 1]) {
    k.add(mesh(new THREE.CapsuleGeometry(0.058, leg - 0.1, 4, 10), pants, [sx * 0.075, leg / 2 + 0.02, 0]));
    k.add(mesh(new THREE.BoxGeometry(0.09, 0.06, 0.2), shoe, [sx * 0.075, 0.03, 0.03]));
  }

  const torsoY = height * 0.63;
  const torso = mesh(new THREE.CapsuleGeometry(0.16, height * 0.2, 6, 14), cloth, [0, torsoY, 0]);
  torso.scale.z = 0.68;
  k.add(torso);

  const head = new THREE.Group();
  head.position.set(0, height * 0.87, 0.01);
  head.add(mesh(new THREE.SphereGeometry(0.098, 24, 18), skin));
  const hood = mesh(
    new THREE.SphereGeometry(0.127, 28, 18, Math.PI * 0.78, Math.PI * 1.44, 0, Math.PI * 0.72),
    new THREE.MeshStandardMaterial({ color: hoodColor, roughness: 1, side: THREE.DoubleSide }),
    [0, 0.01, -0.012],
  );
  head.add(hood);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = mesh(new THREE.SphereGeometry(0.0125, 10, 8), eyeMat, [sx * 0.034, 0.008, 0.09]);
    eyes.push(e);
    head.add(e);
  }
  k.add(head);

  // arms holding a tablet up toward the face
  for (const sx of [-1, 1]) {
    k.add(mesh(new THREE.CapsuleGeometry(0.045, height * 0.2, 4, 10), cloth,
      [sx * 0.15, torsoY + 0.02, 0.1], [-1.0, 0, sx * 0.35]));
  }
  const tablet = new THREE.Group();
  tablet.position.set(0, torsoY + 0.01, 0.24);
  tablet.rotation.x = -0.95;
  tablet.add(mesh(new THREE.BoxGeometry(0.24, 0.16, 0.012), mat({ color: 0x1a1a1a, roughness: 0.4 })));
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x000000, emissive: 0xffffff, emissiveMap: tabletScreen(), emissiveIntensity: 1.6,
  });
  const screen = mesh(new THREE.PlaneGeometry(0.22, 0.14), screenMat, [0, 0, -0.0065], [0, Math.PI, 0]);
  tablet.add(screen);
  k.add(tablet);

  // the front kid's tablet lights all three faces from below
  // (one light for the group keeps the scene's light count low)
  let glow = null;
  if (seed === 1) {
    glow = new THREE.PointLight(0x9cc8ff, 1.4, 1.6, 2);
    glow.position.set(0, torsoY + 0.12, 0.16);
    k.add(glow);
  }

  k.userData = { head, glow, screenMat, eyeMat, seed };
  return k;
}

export function createGraders() {
  const g = new THREE.Group();
  g.name = "graders";
  const kids = [
    kid(1.52, 0x1d2128, 1),
    kid(1.44, 0x2a1f24, 2),
    kid(1.48, 0x1f2622, 3),
  ];
  kids[0].position.set(0, 0, 0.1);
  kids[1].position.set(-0.46, 0, -0.18);
  kids[1].rotation.y = 0.2;
  kids[2].position.set(0.45, 0, -0.22);
  kids[2].rotation.y = -0.18;
  g.add(...kids);

  let stealth = false;
  g.userData = {
    setStealth(on) {
      stealth = on;
    },
    update(t) {
      kids.forEach((k, i) => {
        const d = k.userData;
        // slow sway, and every so often the heads tilt together
        k.rotation.z = Math.sin(t * 0.7 + i) * 0.015;
        d.head.rotation.z = Math.sin(t * 0.33) > 0.92 ? 0.35 : Math.sin(t * 0.5 + i) * 0.04;
        if (d.glow) d.glow.intensity = stealth ? 0 : 1.4;
        d.screenMat.emissiveIntensity = stealth ? 0 : 1.6;
        d.eyeMat.emissiveIntensity = stealth ? 1.2 : 7;
      });
    },
  };
  return g;
}

/* ================= The AI Bubble ================= */

export function createBubble(envMap) {
  const g = new THREE.Group();
  g.name = "bubble";

  const film = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.03,
    metalness: 0,
    transmission: 1,
    thickness: 0.04,
    ior: 1.15,
    iridescence: 1,
    iridescenceIOR: 1.33,
    iridescenceThicknessRange: [180, 820],
    envMap,
    envMapIntensity: 2.2,
    transparent: true,
  });
  const skin = new THREE.Mesh(new THREE.SphereGeometry(0.5, 64, 48), film);
  g.add(skin);

  const face = new THREE.Group();
  const eyeMat = mat({ color: 0x200000, emissive: 0xff2a1a, emissiveIntensity: 6 });
  const holeMat = mat({ color: 0x050308, roughness: 0.9 });
  for (const sx of [-1, 1]) {
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), holeMat);
    socket.scale.set(1, 1.35, 0.5);
    socket.position.set(sx * 0.15, 0.08, 0.34);
    face.add(socket);
    face.add(new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), eyeMat).translateX(sx * 0.15).translateY(0.07).translateZ(0.375));
  }
  const grin = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 10, 48, Math.PI * 0.9), holeMat);
  grin.rotation.z = Math.PI + Math.PI * 0.05;
  grin.position.set(0, 0.02, 0.33);
  face.add(grin);
  const toothMat = mat({ color: 0xf1ece0, roughness: 0.35 });
  for (let i = 0; i < 11; i++) {
    const a = Math.PI + 0.25 + (i / 10) * (Math.PI - 0.5);
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.05, 6), toothMat);
    tooth.position.set(Math.cos(a) * 0.2, 0.02 + Math.sin(a) * 0.2 + 0.02, 0.35);
    face.add(tooth);
  }
  g.add(face);

  const inner = new THREE.PointLight(0xff5ad1, 0.8, 3, 2);
  g.add(inner);

  g.userData = {
    setStealth() {},
    update(t) {
      skin.scale.set(1 + Math.sin(t * 2.1) * 0.03, 1 + Math.cos(t * 1.7) * 0.035, 1 + Math.sin(t * 1.3) * 0.02);
      face.rotation.y = Math.sin(t * 0.4) * 0.15;
      inner.intensity = 0.6 + Math.sin(t * 3) * 0.3;
    },
  };
  return g;
}

/* ================= Project 1: the AND gate on a breadboard ================= */

/* Two push buttons, two transistors in series, a resistor and an LED,
   wired up with jumper cables. 0.32 m long; sits with its base at y = 0. */
export function createBreadboard() {
  const g = new THREE.Group();
  g.name = "breadboard";
  const holes = mat({ map: breadboard(), roughness: 0.6 });
  const edge = mat({ color: 0xe4dfd2, roughness: 0.7 });
  const board = mesh(new THREE.BoxGeometry(0.32, 0.02, 0.12), [edge, edge, holes, edge, edge, edge], [0, 0.01, 0]);
  g.add(board);
  const top = 0.02;

  // push buttons: inputs A and B
  const switchBase = mat({ color: 0x1b1b1d, roughness: 0.5 });
  [[-0.11, 0xd23b2b], [-0.06, 0x2f6fd0]].forEach(([x, color]) => {
    g.add(mesh(new THREE.BoxGeometry(0.026, 0.009, 0.026), switchBase, [x, top + 0.0045, -0.01]));
    g.add(mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.009, 16), mat({ color, roughness: 0.4 }), [x, top + 0.013, -0.01]));
  });

  // two transistors in series: the AND
  const black = mat({ color: 0x141414, roughness: 0.45 });
  const leg = mat({ color: 0xb9bcc0, metalness: 0.9, roughness: 0.3 });
  [0.0, 0.035].forEach((x) => {
    const body = mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.018, 16, 1, false, 0, Math.PI), black, [x, top + 0.018, 0.012]);
    g.add(body);
    g.add(mesh(new THREE.BoxGeometry(0.017, 0.018, 0.0002), black, [x, top + 0.018, 0.012]));
    for (const dx of [-0.005, 0, 0.005]) {
      g.add(mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.01, 6), leg, [x + dx, top + 0.005, 0.012]));
    }
  });

  // resistor
  const resistor = mesh(new THREE.CapsuleGeometry(0.0028, 0.012, 4, 10), mat({ color: 0xd9c7a0, roughness: 0.6 }), [0.075, top + 0.006, -0.02], [0, 0, Math.PI / 2]);
  g.add(resistor);
  [-0.002, 0.003].forEach((dx, i) => g.add(mesh(new THREE.CylinderGeometry(0.0031, 0.0031, 0.0016, 10),
    mat({ color: i ? 0x8a2b1a : 0x3a2a12 }), [0.075 + dx, top + 0.006, -0.02], [0, 0, Math.PI / 2])));

  // the output LED
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x5a0a06, emissive: 0xff2a1a, emissiveIntensity: 3, roughness: 0.2 });
  g.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.008, 16), ledMat, [0.115, top + 0.009, 0.0]));
  g.add(mesh(new THREE.SphereGeometry(0.005, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), ledMat, [0.115, top + 0.013, 0.0]));
  for (const dz of [-0.002, 0.002]) {
    g.add(mesh(new THREE.CylinderGeometry(0.0005, 0.0005, 0.006, 6), leg, [0.115, top + 0.003, dz]));
  }

  // jumper wires: little arches from hole to hole
  const wires = [
    [0xd23b2b, [-0.145, -0.05], [-0.11, -0.025]],
    [0x2f6fd0, [-0.06, -0.025], [0.0, 0.0]],
    [0xe2b928, [-0.11, 0.005], [-0.005, 0.03]],
    [0x2a2a2a, [0.035, 0.03], [0.075, -0.012]],
    [0x2fa04f, [0.083, -0.02], [0.11, 0.0]],
    [0x2a2a2a, [0.12, 0.004], [0.145, 0.05]],
    [0xd23b2b, [-0.13, -0.05], [0.0, -0.05]],
  ];
  wires.forEach(([color, [x1, z1], [x2, z2]]) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const lift = 0.006 + len * 0.18;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x1, top, z1),
      new THREE.Vector3(x1 + (x2 - x1) * 0.15, top + lift * 0.85, z1 + (z2 - z1) * 0.15),
      new THREE.Vector3((x1 + x2) / 2, top + lift, (z1 + z2) / 2),
      new THREE.Vector3(x1 + (x2 - x1) * 0.85, top + lift * 0.85, z1 + (z2 - z1) * 0.85),
      new THREE.Vector3(x2, top, z2),
    ]);
    g.add(mesh(new THREE.TubeGeometry(curve, 24, 0.0016, 6), mat({ color, roughness: 0.55 })));
  });

  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { ledMat };
  return g;
}
