/* ==========================================================
   world.js — the 3D engine for Night Shift.
   Renders either the office (your view) or one of the camera
   rooms, moves the threats to where the game state says they
   are, animates the doors, and stages the 3D jumpscares.
   ========================================================== */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildOffice, buildRooms } from "./rooms.js";
import { createRobot, createGraders, createBubble } from "./models.js";
import { WALKERS } from "../config.js";

const MAX_YAW = 0.62;          // how far you can look left/right (radians)
const PITCH = -0.1;
const SCARE_DISTANCE = { robot: 0.5, graders: 0.62, bubble: 0.9 };

export function createWorld(canvas, game) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const office = buildOffice();
  const rooms = buildRooms();
  const models = {
    robot: createRobot(),
    graders: createGraders(),
    bubble: createBubble(env),
  };

  /* ---------- model lights ----------
     The models carry point lights (eyes, tablet glow). Moving a light
     from one scene to another changes that scene's light count, which
     makes three.js recompile every shader: a freeze right at the
     moment a threat arrives. So the real lights are taken off the
     models, and every scene gets its own fixed set of stand-ins that
     copy whichever model is in that scene. */

  const allScenes = [office.scene, ...Object.values(rooms).map((r) => r.scene)];
  const modelLights = [];
  Object.values(models).forEach((model) => {
    const found = [];
    model.traverse((o) => { if (o.isPointLight) found.push(o); });
    found.forEach((light) => {
      const anchor = light.parent;
      const local = light.position.clone();
      anchor.remove(light);
      const proxies = new Map();
      allScenes.forEach((scene) => {
        const p = new THREE.PointLight(light.color, 0, light.distance, light.decay);
        scene.add(p);
        proxies.set(scene, p);
      });
      modelLights.push({ model, light, anchor, local, proxies });
    });
  });

  function syncModelLights() {
    Object.values(models).forEach((m) => m.updateMatrixWorld(true));
    for (const { model, light, anchor, local, proxies } of modelLights) {
      for (const [scene, proxy] of proxies) {
        if (model.parent === scene && model.visible) {
          proxy.position.copy(local);
          anchor.localToWorld(proxy.position);
          proxy.intensity = light.intensity;
        } else {
          proxy.intensity = 0;
        }
      }
    }
  }

  let view = "office";
  let yaw = 0;
  let targetYaw = 0;
  let titleMode = true;
  let scare = null;
  const shutterY = { left: office.doors.left.openY, right: office.doors.right.openY };

  /* ---------- sizing ---------- */

  const allCameras = [office.camera, ...Object.values(rooms).map((r) => r.camera)];
  let width = 0, height = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    applyPixelRatio();
    renderer.setSize(width, height, false);
    allCameras.forEach((c) => { c.aspect = width / height; c.updateProjectionMatrix(); });
  }

  /* camera feeds render at lower resolution, like real CCTV */
  function applyPixelRatio() {
    // phones get a lower cap: their screens are dense and their GPUs are small
    const cap = matchMedia("(pointer: coarse)").matches ? 1.25 : 1.75;
    const dpr = Math.min(window.devicePixelRatio || 1, cap);
    renderer.setPixelRatio(view === "office" ? dpr : Math.max(0.5, dpr * 0.5));
  }

  new ResizeObserver(resize).observe(canvas.parentElement);
  resize();

  /* ---------- placing things ---------- */

  function place(model, scene, spot) {
    if (model.parent !== scene) scene.add(model);
    model.position.set(...spot.pos);
    model.rotation.set(0, spot.rotY, 0);
    model.scale.setScalar(1);
  }

  function sync() {
    if (scare) return;

    if (titleMode) {
      // on the title screen LINE-E waits in the left doorway, barely visible
      place(models.robot, office.scene, office.doors.left.spot);
      models.robot.userData.setStealth(true);
      place(models.graders, rooms.classroom.scene, rooms.classroom.spots.graders);
      place(models.bubble, rooms.server.scene, rooms.server.spots.bubble);
      return;
    }

    for (const id of ["robot", "graders"]) {
      const cfg = WALKERS[id];
      const step = game.walkers[id]?.step ?? 0;
      const room = cfg.path[step];
      const model = models[id];
      if (room.startsWith("door")) {
        place(model, office.scene, office.doors[cfg.door].spot);
        model.userData.setStealth(!game.doors[cfg.door].lit);
      } else {
        place(model, rooms[room].scene, rooms[room].spots[id]);
        model.userData.setStealth(false);
      }
    }

    place(models.bubble, rooms.server.scene, rooms.server.spots.bubble);
    const level = Math.min(100, game.bubble?.level ?? 0);
    models.bubble.scale.setScalar(0.55 + (level / 100) * 1.55);
  }

  /* ---------- office state ---------- */

  function applyOffice(dt) {
    for (const side of ["left", "right"]) {
      const d = office.doors[side];
      const closed = game.doors[side]?.closed && !game.powerOut;
      const target = closed ? d.closedY : d.openY;
      // shutters slam down fast, roll up slower
      const speed = closed ? 14 : 5;
      shutterY[side] += (target - shutterY[side]) * Math.min(1, dt * speed);
      d.shutter.position.y = shutterY[side];

      const lit = (game.doors[side]?.lit && !game.powerOut) || (titleMode && side === "left");
      const intensity = titleMode ? 4 : 32;
      d.lamp.intensity = lit ? intensity * (Math.random() > 0.03 ? 1 : 0.4) : 0;
      d.bulbMat.emissiveIntensity = lit ? 3 : 0;
    }
  }

  function setPower(on) {
    office.setPower(on);
  }

  /* ---------- looking around ---------- */

  /* pan speed from -1 (turn left) to 1 (turn right); 0 holds the view still */
  let pan = 0;
  function setPan(value) {
    pan = Math.max(-1, Math.min(1, value));
  }

  function updateOfficeCamera(dt, t) {
    if (titleMode) {
      targetYaw = Math.sin(t * 0.18) * 0.45 + 0.15;
    } else {
      targetYaw = Math.max(-MAX_YAW, Math.min(MAX_YAW, targetYaw - pan * dt * 1.9));
    }
    yaw += (targetYaw - yaw) * Math.min(1, dt * 6);
    office.camera.rotation.set(PITCH, yaw, 0, "YXZ");
  }

  /* where the door button plates are on screen (for the HTML buttons) */
  const v3 = new THREE.Vector3();
  function anchors() {
    const out = {};
    for (const side of ["left", "right"]) {
      v3.copy(office.doors[side].anchor).project(office.camera);
      out[side] = {
        x: (v3.x + 1) * 50,
        y: (1 - v3.y) * 50,
        visible: view === "office" && v3.z < 1 && Math.abs(v3.x) < 0.98 && Math.abs(v3.y) < 0.95,
      };
    }
    return out;
  }

  /* ---------- jumpscares ---------- */

  const scareLight = new THREE.PointLight(0xff2a1a, 0, 3, 2);
  office.scene.add(scareLight);

  function jumpscare(id) {
    view = "office";
    applyPixelRatio();
    const model = models[id];
    office.scene.add(model);
    model.userData.setStealth(false);
    scare = { id, model, t: 0 };
  }

  function endScare() {
    if (!scare) return;
    scareLight.intensity = 0;
    office.camera.position.set(0, 1.32, 1.3);
    office.lampLight.visible = true;
    scare.model.visible = true;
    scare = null;
    sync();
  }

  const forward = new THREE.Vector3();
  function updateScare(dt) {
    scare.t += dt;
    const { id, model, t } = scare;
    const cam = office.camera;

    // lunge from the dark straight at your face
    const lunge = Math.min(1, t / 0.22);
    const ease = 1 - Math.pow(1 - lunge, 3);
    const dist = 2.4 - (2.4 - SCARE_DISTANCE[id]) * ease;
    cam.getWorldDirection(forward);
    const eyeHeight = { robot: 0.6, graders: 1.38, bubble: 0 }[id];
    model.position.copy(cam.position).addScaledVector(forward, dist);
    model.position.y = cam.position.y - eyeHeight + (id === "bubble" ? 0 : 0.02);
    // the robot rears up at you; the kids and the bubble just turn to face you
    const aimY = id === "robot" ? model.position.y + eyeHeight : model.position.y;
    model.lookAt(cam.position.x, aimY, cam.position.z);

    if (id === "bubble") {
      // it swells, then pops (radius stays under the distance, or the camera ends up inside it)
      model.scale.setScalar(0.9 + ease * 0.45 + Math.min(0.15, Math.max(0, t - 0.4) * 0.25));
      model.visible = t < 1.0;
    }

    // camera shake + strobing red light, the lamp cuts out
    const shake = t > 0.15 ? 0.03 : 0.01;
    cam.position.set(
      (Math.random() - 0.5) * shake,
      1.32 + (Math.random() - 0.5) * shake,
      1.3 + (Math.random() - 0.5) * shake,
    );
    cam.rotation.z = (Math.random() - 0.5) * shake * 1.5;
    scareLight.position.copy(cam.position).addScaledVector(forward, 0.25);
    scareLight.intensity = Math.random() > 0.35 ? 6 : 0;
    office.lampLight.visible = Math.random() > 0.6;
  }

  /* ---------- main update ---------- */

  function setView(next) {
    view = next;
    applyPixelRatio();
    resize();
  }

  function render(dt, t) {
    sync();
    applyOffice(dt);

    models.robot.userData.update(t);
    models.graders.userData.update(t);
    models.bubble.userData.update(t);

    if (scare) {
      updateScare(dt);
      syncModelLights();
      renderer.render(office.scene, office.camera);
      return;
    }

    if (view === "office") {
      office.update(t);
      updateOfficeCamera(dt, t);
      syncModelLights();
      renderer.render(office.scene, office.camera);
    } else {
      const room = rooms[view];
      room.update(t);
      syncModelLights();
      renderer.render(room.scene, room.camera);
    }
  }

  /* compile every shader up front, with every model in every room,
     so nothing stalls mid-game */
  function warmUp() {
    const all = [{ scene: office.scene, camera: office.camera }, ...Object.values(rooms)];
    all.forEach(({ scene, camera }) => {
      Object.values(models).forEach((m) => scene.add(m));
      renderer.compile(scene, camera);
    });
    sync();
  }

  return {
    render,
    setView,
    setPan,
    anchors,
    jumpscare,
    endScare,
    setPower,
    warmUp,
    setTitleMode(on) { titleMode = on; pan = 0; if (!on) targetYaw = 0; },
    get view() { return view; },
  };
}
