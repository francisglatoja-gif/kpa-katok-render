// =========================================================================
// KWENTONG PINOY ANIMATION (V5 CINEMA) — "ANG KATOK SA ALAS-TRES"
// 13 Cinematic Horror Beats (112.70s / 3,381 frames @ 30fps)
// Custom Painted 3D World:
//   - Zone A (x = 0):  Provincial Barrio House Exterior + Self-Opening Door + Capiz + Mango/Palms
//   - Zone B (x = 30): Ancestral Wooden Sala (3:00 AM Clock + Wooden Door) & Morning Bedroom Footprints!
// Strict Dialogue-Only Lip-Sync:
//   - Mang Carding (f 660..918):  "Kiko, kapag may kumatok..."
//   - Kiko Shout   (f 1885..1982): "Sino 'yan?! Kung may kailangan ka, sige, tuloy!"
//   - Katok Entity (f 2535..2715): "Salamat, Kiko... kanina pa ako naghihintay sa labas."
//   - Kiko Outro   (f 3095..3380): "Ikaw... kapag may kumatok..."
// =========================================================================
import * as THREE from './lib/three.module.js';
import * as LT from './lighting.js';
import { makeInteriorRoomSet, makeCanvasPlane } from './sets3d.js';
import { M, clamp, lerp, lerp3 } from './motion.js';
import { LIPSYNC } from './lipsync.js';

export const FPS = 30;
export const GROUND_Y = 0;
export const TOTAL = LIPSYNC.length; // 3381 frames (112.70s)

export const SHOTS = [
  { id: 'hook_porch',   a: 0,    b: 280,  light: 'night' },      // 0.00–9.33s: 3 AM moonlit barrio house porch
  { id: 'arrive_sun',   a: 281,  b: 465,  light: 'sunset' },     // 9.37–15.50s: Golden sunset Kiko arrives at uncle's house
  { id: 'carding_meet', a: 466,  b: 659,  light: 'sunset' },     // 15.53–21.97s: Mang Carding stares seriously at Kiko
  { id: 'carding_warn', a: 660,  b: 945,  light: 'dusk',  speak: 'mangCarding' }, // 22.00–31.50s: Mang Carding speaks warning!
  { id: 'wake_3am',     a: 946,  b: 1240, light: 'night' },      // 31.53–41.33s: Inside sala at 3:00 AM, clock ticks
  { id: 'three_knocks', a: 1241, b: 1495, light: 'night' },      // 41.37–49.83s: TOK... TOK... TOK on the wooden door!
  { id: 'peek_porch',   a: 1496, b: 1715, light: 'night' },      // 49.87–57.17s: Empty bright porch outside capiz window
  { id: 'kiko_annoyed', a: 1716, b: 1884, light: 'night' },      // 57.20–62.80s: Kiko annoyed inside sala
  { id: 'kiko_shout',   a: 1885, b: 2010, light: 'night', speak: 'kiko' }, // 62.83–67.00s: Kiko shouts "Sige, tuloy!"
  { id: 'door_opens',   a: 2011, b: 2280, light: 'night' },      // 67.03–76.00s: Wooden door unlocks & swings open by itself!
  { id: 'cold_steps',   a: 2281, b: 2534, light: 'night' },      // 76.03–84.47s: Room turns freezing, wet footsteps behind Kiko
  { id: 'entity_speak', a: 2535, b: 2745, light: 'night', speak: 'katokEntity' }, // 84.50–91.50s: Entity whispers right behind Kiko!
  { id: 'morning_feet', a: 2746, b: 3094, light: 'morning' },    // 91.53–103.13s: Next morning — wet muddy footprints by bed!
  { id: 'outro_kiko',   a: 3095, b: TOTAL - 1, light: 'night', speak: 'kiko' }, // 103.17–112.70s: 4th-wall outro!
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const lightFor = (S) => {
  if (S.id === 'entity_speak') {
    return {
      ...LT.PRESETS.night,
      sun: '#b06478', sunI: 0.48, sky: '#180c1c', fog: '#120814',
      skyTop: '#08040c', skyHor: '#1e0e18', vig: 0.56, sunColCard: '#c98494',
    };
  }
  return LT.PRESETS[S.light] || LT.PRESETS.night;
};

export const dofAt = (f) => {
  const id = shotAt(f).id;
  if (id === 'carding_warn' || id === 'entity_speak' || id === 'outro_kiko') return { focus: 3.1, cinf: 5.2 };
  if (id === 'kiko_shout' || id === 'morning_feet' || id === 'three_knocks') return { focus: 3.8, cinf: 3.6 };
  return { focus: 7.5, cinf: 2.0 };
};

export const PROPS = {};

// =========================================================================
// CUSTOM PAINTED 3D WORLD: BARRIO EXTERIOR (x=0) + ANCESTRAL SALA & BEDROOM (x=30)
// =========================================================================
export function buildWorld(kit, W3) {
  const barrio = W3.buildDefaultBarrio(kit);
  const { scene, toon } = kit;

  // --- ZONE B (x = 30): ANCESTRAL WOODEN SALA + 3:00 AM CLOCK + MORNING BEDROOM ---
  const sala = new THREE.Group();
  sala.position.set(30, 0, 0);
  makeInteriorRoomSet(THREE, kit, toon, { wallCol: '#695848', floorCol: '#593c26', titleText: '' });
  // Build dedicated room enclosure at x = 30 so camera can cut cleanly from exterior to interior!
  const floorMat = toon({ color: '#5c3f28' });
  const wallMat  = toon({ color: '#706050' });
  const trimMat  = toon({ color: '#3b2517' });

  const fl = new THREE.Mesh(new THREE.BoxGeometry(10, 0.12, 10), floorMat);
  fl.position.set(0, -0.06, -2.0); fl.receiveShadow = true; sala.add(fl);
  const backW = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.2), wallMat);
  backW.position.set(0, 2.6, -5.2); backW.receiveShadow = true; sala.add(backW);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.2, 10), wallMat);
  leftW.position.set(-4.8, 2.6, -2.0); sala.add(leftW);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5.2, 10), wallMat);
  rightW.position.set(4.8, 2.6, -2.0); sala.add(rightW);
  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.15, 0.24), trimMat);
  wainscot.position.set(0, 0.58, -5.12); sala.add(wainscot);

  // Hanging ceiling practical bulb + real PointLight inside the ancestral sala!
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 6), toon({ color: '#1b1620' }));
  cord.position.set(0.2, 4.1, -3.2); sala.add(cord);
  const salaBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: '#ffe099' }));
  salaBulb.position.set(0.2, 3.35, -3.2); sala.add(salaBulb);
  const salaLight = new THREE.PointLight('#ffd28a', 6.5, 14, 1.3);
  salaLight.position.set(0.2, 3.05, -2.9); sala.add(salaLight);

  // Glowing moonlit Capiz window on the right side of the back wall!
  const capizWin = makeCanvasPlane(THREE, 1.35, 1.35, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#182b4d'); gr.addColorStop(1, '#3b5a8a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // Faint moon glow outside capiz lattice
    const mg = g.createRadialGradient(w * 0.65, h * 0.3, 8, w * 0.65, h * 0.3, w * 0.45);
    mg.addColorStop(0, 'rgba(220, 238, 255, 0.85)'); mg.addColorStop(1, 'rgba(130, 175, 235, 0)');
    g.fillStyle = mg; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3b2517'; g.lineWidth = 10;
    for (let x = 0; x <= w; x += w / 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += h / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
  }, 256);
  capizWin.position.set(1.65, 1.85, -5.06); sala.add(capizWin);

  // Heavy wooden front door on the left-center of back wall (pivots open by itself!)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.52, 0.14), toon({ color: '#2b180d' }));
  doorFrame.position.set(-0.76, 1.26, -5.11); sala.add(doorFrame);
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.35, 0, -5.04);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.38, 0.09), toon({ color: '#6b4024' }));
  doorPanel.position.set(0.59, 1.19, 0); doorPanel.castShadow = true; doorPivot.add(doorPanel);
  const doorPanelIn = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.90, 0.11), toon({ color: '#522f19' }));
  doorPanelIn.position.set(0.59, 1.65, 0); doorPivot.add(doorPanelIn);
  const doorLatch = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.14), toon({ color: '#e6be5c', shiny: 0.8 }));
  doorLatch.position.set(1.00, 1.18, 0.04); doorPivot.add(doorLatch);
  sala.add(doorPivot);
  // Cold moonlit doorway void behind the hinged wooden door!
  const voidRect = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 2.36), new THREE.MeshBasicMaterial({ color: '#162542' }));
  voidRect.position.set(-0.76, 1.18, -5.09); sala.add(voidRect);

  // Round Vintage Wall Clock stuck on 3:00 AM!
  const clockPlane = makeCanvasPlane(THREE, 0.76, 0.76, (g, w, h) => {
    g.fillStyle = '#3b2517'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2e8d4'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.40, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1b1620'; g.lineWidth = 6;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.beginPath();
      g.moveTo(w / 2 + Math.cos(a) * w * 0.32, h / 2 + Math.sin(a) * h * 0.32);
      g.lineTo(w / 2 + Math.cos(a) * w * 0.38, h / 2 + Math.sin(a) * h * 0.38);
      g.stroke();
    }
    // 3:00 AM hands! (Hour hand right at 3, Minute hand straight up at 12)
    g.strokeStyle = '#18141c'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h * 0.20); g.stroke();
    g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.74, h / 2); g.stroke();
    g.fillStyle = '#b52828'; g.beginPath(); g.arc(w / 2, h / 2, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#b52828'; g.font = 'bold 34px Arial'; g.textAlign = 'center';
    g.fillText('3:00 AM', w / 2, h * 0.74);
  }, 256);
  clockPlane.position.set(1.05, 2.38, -5.06); sala.add(clockPlane);

  // Morning Bedroom Macro Panel (at x = 60): Wooden bed edge + TWO WET MUDDY FOOTPRINTS!
  const macroGroup = new THREE.Group();
  macroGroup.position.set(60, 0, 0);
  const macroBg = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ color: '#1b1512' }));
  macroBg.position.set(0, 1.8, -2.5); macroGroup.add(macroBg);
  const feetCard = makeCanvasPlane(THREE, 1.62, 2.15, (g, w, h) => {
    // Morning sunlit wooden floorboards
    g.fillStyle = '#99724e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(42, 24, 12, 0.45)'; g.lineWidth = 4;
    for (let y = 0; y < h; y += 72) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    // Side edge of Kiko's wooden bed + white bedsheet at TOP of frame!
    g.fillStyle = '#4a2e1a'; g.fillRect(0, 0, w, 148);
    g.fillStyle = '#ebe4d8'; g.fillRect(0, 0, w, 118);
    g.strokeStyle = '#18141c'; g.lineWidth = 6; g.strokeRect(0, 118, w, 30);
    g.fillStyle = '#241c20'; g.font = 'bold 28px Georgia, serif'; g.textAlign = 'center';
    g.fillText('GILID NG KAMA • KINABUKASAN', w / 2, 74);

    // Wet dark puddles + TWO MUDDY BARE FOOTPRINTS pointing straight toward the bed!
    function drawWetFoot(cx, cy, flip) {
      g.save(); g.translate(cx, cy); g.scale(flip, 1);
      // Wet glossy puddle halo
      const pg = g.createRadialGradient(0, 20, 15, 0, 20, 118);
      pg.addColorStop(0, 'rgba(20, 28, 36, 0.55)'); pg.addColorStop(1, 'rgba(20, 28, 36, 0)');
      g.fillStyle = pg; g.beginPath(); g.arc(0, 20, 118, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#231c1a';
      g.beginPath(); g.ellipse(0, 12, 34, 62, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(0, 88, 25, 30, 0, 0, Math.PI * 2); g.fill();
      for (const [tx, ty, r] of [[-24, -60, 10], [-10, -68, 9], [3, -68, 8], [15, -63, 7], [26, -54, 6]]) {
        g.beginPath(); g.arc(tx, ty, r, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
    drawWetFoot(w * 0.36, h * 0.48, 1);
    drawWetFoot(w * 0.64, h * 0.50, -1);

    // Caption bar at bottom of card
    g.fillStyle = 'rgba(18, 14, 22, 0.90)'; g.fillRect(36, h - 102, w - 72, 68);
    g.strokeStyle = '#c49c5a'; g.lineWidth = 3; g.strokeRect(36, h - 102, w - 72, 68);
    g.fillStyle = '#ff8088'; g.font = 'italic bold 24px Georgia, serif'; g.textAlign = 'center';
    g.fillText('Nakaharap sa akin habang natutulog...', w / 2, h - 60);
  }, 512);
  feetCard.position.set(0, 1.65, -1.6); macroGroup.add(feetCard);

  scene.add(sala);
  scene.add(macroGroup);

  // Hook into update() so our interior wooden door swings open smoothly & practical bulb shifts mood!
  const origUpdate = barrio.update;
  barrio.update = (f, state = {}) => {
    origUpdate(f, state);
    const openAmt = state.salaDoorOpen ?? 0;
    doorPivot.rotation.y = openAmt * 1.18;
    doorLatch.position.x = 1.00 - openAmt * 0.14;
    const isDread = state.salaDread ?? false;
    if (isDread) {
      salaLight.color.set('#b85c70');
      salaLight.intensity = 4.6 + Math.sin(f * 0.45) * 0.8;
      salaBulb.material.color.set('#c4687a');
    } else if (openAmt > 0.05) {
      salaLight.color.set('#7fa8e8');
      salaLight.intensity = 5.4;
      salaBulb.material.color.set('#90b8f0');
    } else {
      salaLight.color.set('#ffd28a');
      salaLight.intensity = 6.2 + Math.sin(f * 0.9) * 0.4;
      salaBulb.material.color.set('#ffe099');
    }
  };
  return barrio;
}

// =========================================================================
// CAMERA WITH SMOOTH HANDHELD BREATHING + SHORT DAMPED SCARE IMPACT HITS!
// =========================================================================
export const camAt = (f) => {
  const S = shotAt(f);
  const u = M.smooth(clamp((f - S.a) / Math.max(1, S.b - S.a), 0, 1));
  const t = f / FPS;

  // Short exponentially-damped trauma hit ONLY on knocks (44.6s, 45.8s, 47.1s), door open (69.5s), whisper (84.7s)!
  let hitX = 0, hitY = 0, hitRoll = 0;
  for (const hitSec of [44.64, 45.80, 47.16, 69.50, 84.72]) {
    const dt = t - hitSec;
    if (dt >= 0 && dt < 0.45) {
      const env = Math.exp(-dt * 7.5);
      hitX += Math.sin(dt * 44) * 0.035 * env;
      hitY += Math.cos(dt * 36) * 0.024 * env;
      hitRoll += Math.sin(dt * 38) * 1.6 * env;
    }
  }
  const bx = Math.sin(t * 0.52) * 0.012 + hitX;
  const by = Math.cos(t * 0.44) * 0.009 + hitY;

  let c;
  switch (S.id) {
    case 'hook_porch':
      c = { pos: lerp3([-2.4, 2.05, 5.2], [-3.0, 1.85, 2.2], u), look: [-3.3, 1.55, -5.6], fov: 42, roll: 0, shadowAt: [-3.3, 0, -5.2] }; break;
    case 'arrive_sun':
      c = { pos: lerp3([-1.4, 2.05, 7.6], [-0.4, 1.95, 5.4], u), look: [-1.4, 1.45, -2.8], fov: 43, roll: 0, shadowAt: [-1.4, 0, -2.8] }; break;
    case 'carding_meet':
      c = { pos: lerp3([-0.2, 1.65, 2.2], [-0.1, 1.60, 1.6], u), look: [-0.2, 1.44, -2.4], fov: 38, roll: 0, shadowAt: [-0.2, 0, -2.4] }; break;
    case 'carding_warn':
      c = { pos: lerp3([-0.55, 1.62, 1.25], [-0.62, 1.60, 0.95], u), look: [-0.68, 1.46, -2.35], fov: 34, roll: 0, shadowAt: [-0.6, 0, -2.3] }; break;
    case 'wake_3am':
      c = { pos: lerp3([30.2, 1.72, 1.6], [30.4, 1.68, 0.6], u), look: [30.1, 1.62, -4.8], fov: 42, roll: 0, shadowAt: [30, 0, -3] }; break;
    case 'three_knocks':
      c = { pos: lerp3([29.4, 1.65, -0.4], [29.25, 1.60, -1.35], u), look: [29.25, 1.45, -5.0], fov: 38, roll: 0, shadowAt: [29.3, 0, -4.8] }; break;
    case 'peek_porch':
      c = { pos: lerp3([-2.6, 1.85, 2.6], [-3.2, 1.75, 1.2], u), look: [-3.3, 1.50, -5.6], fov: 40, roll: 0, shadowAt: [-3.3, 0, -5.2] }; break;
    case 'kiko_annoyed':
      c = { pos: lerp3([30.2, 1.62, 0.8], [30.1, 1.58, 0.3], u), look: [30.0, 1.46, -2.8], fov: 36, roll: 0, shadowAt: [30, 0, -2.8] }; break;
    case 'kiko_shout':
      c = { pos: lerp3([30.0, 1.58, 0.25], [29.95, 1.58, -0.10], u), look: [30.0, 1.48, -2.8], fov: 34, roll: 0, shadowAt: [30, 0, -2.8] }; break;
    case 'door_opens':
      c = { pos: lerp3([29.5, 1.56, -0.35], [29.3, 1.52, -1.45], u), look: [29.25, 1.38, -5.05], fov: 38, roll: -1.0, shadowAt: [29.3, 0, -4.8] }; break;
    case 'cold_steps':
      c = { pos: lerp3([30.0, 1.58, 0.45], [30.0, 1.56, 0.0], u), look: [30.0, 1.48, -2.7], fov: 36, roll: -1.5, shadowAt: [30, 0, -2.7] }; break;
    case 'entity_speak':
      c = { pos: lerp3([30.1, 1.60, 0.35], [30.05, 1.62, -0.12], u), look: [29.95, 1.48, -2.65], fov: 33, roll: -2.2, shadowAt: [30, 0, -2.7] }; break;
    case 'morning_feet':
      c = { pos: lerp3([60.0, 1.65, 3.15], [60.0, 1.65, 2.75], u), look: [60.0, 1.65, -1.6], fov: 38, roll: 0, shadowAt: [60, 0, -1.6] }; break;
    default: // outro_kiko
      c = { pos: lerp3([30.0, 1.60, 0.35], [30.0, 1.58, -0.05], u), look: [30.0, 1.48, -2.7], fov: 34, roll: 0, shadowAt: [30, 0, -2.7] }; break;
  }
  c.pos = [c.pos[0] + bx, c.pos[1] + by, c.pos[2]];
  c.roll = (c.roll || 0) + hitRoll;
  return c;
};

export const worldAt = (f) => {
  const S = shotAt(f);
  const u = clamp((f - S.a) / Math.max(1, S.b - S.a), 0, 1);
  const isNight = S.light === 'night' || S.light === 'dusk';
  const salaOpen = S.id === 'door_opens' ? M.smooth(u) : (['cold_steps', 'entity_speak', 'outro_kiko'].includes(S.id) ? 0.95 : 0);
  return {
    wind: isNight ? 0.85 : 0.45,
    gust: S.id === 'door_opens' ? 0.95 : 0.15,
    rain: 0,
    doorOpen: S.id === 'door_opens' ? M.smooth(u) : 0.05,
    winOpen: 0.75,
    shutterOpen: 0.25,
    lightsOn: isNight || S.light === 'sunset' ? 1 : 0,
    salaDoorOpen: salaOpen,
    salaDread: S.id === 'entity_speak',
    jeep: { x: 18, z: 0.65, dist: 18, engine: 0, lights: 0 },
  };
};

// =========================================================================
// ACTORS WITH STRICT DIALOGUE-ONLY LIP-SYNC & REALISTIC 3D SKELETON POSES
// =========================================================================
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const lip = LIPSYNC[Math.min(f, LIPSYNC.length - 1)] || 0;
  const face = (seed, mix, isSpeaking) => ({
    ...T.faceTrack([{ f: 0, mix }], { seed })(f),
    mouthOpen: isSpeaking ? lip : 0,
  });
  const mk = (who, seed, x, y, z, pose, extra = {}) => {
    const isSpk = S.speak === who;
    return {
      key: `${who}-${f}`, fresh: true, x, y, z, ground: 0, s: extra.s ?? 1,
      draw: (p, ctx) => T.romanFront(p, who, { ...T.withFace({ f, seed, pose }, face(seed, extra.mix || { worry: 0.4 }, isSpk)), ...ctx }),
    };
  };

  if (S.id === 'hook_porch' || S.id === 'peek_porch' || S.id === 'morning_feet') return [];

  if (S.id === 'arrive_sun') {
    const w = T.walkPath(f, { f0: S.a, f1: S.b, from: [0.6, 0, -2.5], to: [-2.2, 0, -2.5], run: false });
    return [mk('kiko', 1, w.x, w.y, w.z, w.pose, { mix: { smile: 0.6 } })];
  }
  if (S.id === 'carding_meet') {
    return [
      mk('mangCarding', 2, -0.75, 0, -2.35, T.pose('stand', { f, yaw: 26, L: 'hang', R: 'hip' }), { mix: { stern: 0.85 } }),
      mk('kiko', 1, 0.55, 0, -2.45, T.pose('stand', { f, yaw: -24, L: 'hang', R: 'hang' }), { mix: { smile: 0.3, worry: 0.3 } }),
    ];
  }
  if (S.id === 'carding_warn') {
    return [
      mk('mangCarding', 2, -0.68, 0, -2.35, T.pose('reach', { f, yaw: 22, hand: 'R', high: 0.35 }), { mix: { stern: 0.7, worry: 0.6 } }),
      mk('kiko', 1, 0.60, 0, -2.50, T.pose('stand', { f, yaw: -28, L: 'hang', R: 'hang' }), { mix: { worry: 0.55 } }),
    ];
  }
  if (S.id === 'wake_3am') {
    return [mk('kiko', 1, 30.0, 0, -2.7, T.pose('stand', { f, yaw: 14, L: 'hang', R: 'hang' }), { mix: { worry: 0.7 } })];
  }
  if (S.id === 'three_knocks') {
    return [mk('kiko', 1, 30.25, 0, -2.9, T.pose('lean', { f, dir: -1, yaw: -32 }), { mix: { worry: 0.85, shock: 0.3 } })];
  }
  if (S.id === 'kiko_annoyed') {
    return [mk('kiko', 1, 30.0, 0, -2.8, T.pose('stand', { f, yaw: -16, L: 'hip', R: 'hip' }), { mix: { stern: 0.8 } })];
  }
  if (S.id === 'kiko_shout') {
    return [mk('kiko', 1, 30.0, 0, -2.8, T.pose('reach', { f, yaw: -14, hand: 'R', high: 0.45 }), { mix: { stern: 0.9 } })];
  }
  if (S.id === 'door_opens') {
    return [mk('kiko', 1, 30.45, 0, -2.8, T.pose('stand', { f, yaw: -38, L: 'hang', R: 'hang' }), { mix: { shock: 0.9 } })];
  }
  if (S.id === 'cold_steps') {
    return [
      mk('katokEntity', 3, 29.45, 0, -3.55, T.pose('stand', { f, yaw: 18, L: 'hang', R: 'hang' }), { s: 1.12, mix: { stern: 0.95 } }),
      mk('kiko', 1, 30.18, 0, -2.65, T.pose('crouch', { f, depth: 0.16, yaw: -18 }), { mix: { shock: 0.95 } }),
    ];
  }
  if (S.id === 'entity_speak') {
    return [
      mk('katokEntity', 3, 29.62, 0, -3.05, T.pose('lean', { f, dir: 1, yaw: 16 }), { s: 1.16, mix: { stern: 1.0 } }),
      mk('kiko', 1, 30.22, 0, -2.55, T.pose('crouch', { f, depth: 0.22, yaw: -14 }), { mix: { shock: 1.0 } }),
    ];
  }
  // outro_kiko
  return [mk('kiko', 1, 30.0, 0, -2.7, T.pose('stand', { f, yaw: 0, L: 'hang', R: 'hip' }), { mix: { worry: 0.85 } })];
};

export const fxAt = () => [];
