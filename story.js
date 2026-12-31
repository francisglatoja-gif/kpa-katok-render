// =========================================================================
// KWENTONG PINOY ANIMATION (V5 CINEMA) — "ANG KATOK SA ALAS-TRES" (V2 UPGRADED)
// 16 Cinematic Horror Beats (112.70s / 3,381 frames @ 30fps)
// Custom Painted 3D Zones:
//   - Zone A (x = 0):  Provincial Barrio House Exterior + Capiz + Mango/Palms + Horizon
//   - Zone B (x = 30): Ancestral Wooden Sala (Warm Practical Bulb, Moonlit Capiz, Self-Opening Door)
//   - Zone C (x = 45): Real 3D Provincial Bedroom (Wooden Bed/Kama, Pillow, Blanket, 3:00 AM Clock, Wet Footprints!)
//   - Zone D (x = 60): Macro Close-Up of Wet Muddy Footprints Beside Kiko's Bed
// TRUE V5 Lip-Sync via talk(fl.face, ...) from ./lips.js (STRICT DIALOGUE-ONLY):
//   - Mang Carding (f 660..918):  "Kiko, kapag may kumatok..."
//   - Kiko Shout   (f 1885..1982): "Sino 'yan?! Kung may kailangan ka, sige, tuloy!"
//   - Katok Ghost  (f 2535..2715): "Salamat, Kiko... kanina pa ako naghihintay sa labas."
//   - Kiko Outro   (f 3095..3380): "Ikaw... kapag may kumatok..."
// =========================================================================
import * as THREE from './lib/three.module.js';
import * as LT from './lighting.js';
import { makeCanvasPlane } from './sets3d.js';
import { M, clamp, lerp, lerp3 } from './motion.js';
import { talk } from './lips.js';
import { LIPSYNC } from './lipsync.js';

export const FPS = 30;
export const GROUND_Y = 0;
export const TOTAL = LIPSYNC.length; // 3381 frames (112.70s)

export const SHOTS = [
  { id: 'hook_porch',   a: 0,    b: 280,  light: 'night' },      // 0.00–9.33s: 3 AM moonlit barrio house porch
  { id: 'arrive_sun',   a: 281,  b: 465,  light: 'sunset' },     // 9.37–15.50s: Golden sunset Kiko arrives at uncle's house
  { id: 'carding_meet', a: 466,  b: 659,  light: 'sunset' },     // 15.53–21.97s: Mang Carding stares seriously at Kiko
  { id: 'carding_warn', a: 660,  b: 945,  light: 'dusk',  speak: 'mangCarding' }, // 22.00–31.50s: Mang Carding warns Kiko!
  { id: 'wake_bed',     a: 946,  b: 1150, light: 'night' },      // 31.53–38.33s: Kiko ACTUALLY WAKES UP IN HIS BED at 3:00 AM!
  { id: 'silent_sala',  a: 1151, b: 1240, light: 'night' },      // 38.37–41.33s: Kiko enters quiet sala
  { id: 'three_knocks', a: 1241, b: 1495, light: 'night' },      // 41.37–49.83s: TOK... TOK... TOK on the wooden door!
  { id: 'peek_porch',   a: 1496, b: 1715, light: 'night' },      // 49.87–57.17s: Empty bright porch outside capiz window
  { id: 'kiko_annoyed', a: 1716, b: 1884, light: 'night' },      // 57.20–62.80s: Kiko annoyed inside sala
  { id: 'kiko_shout',   a: 1885, b: 2010, light: 'night', speak: 'kiko' }, // 62.83–67.00s: Kiko shouts "Sige, tuloy!"
  { id: 'door_opens',   a: 2011, b: 2280, light: 'night' },      // 67.03–76.00s: Wooden door unlocks & swings open by itself!
  { id: 'cold_steps',   a: 2281, b: 2534, light: 'night' },      // 76.03–84.47s: Room turns freezing, spectral ghost floats behind Kiko!
  { id: 'entity_speak', a: 2535, b: 2745, light: 'night', speak: 'katokEntity' }, // 84.50–91.50s: Spectral Ghost whispers!
  { id: 'morning_bed',  a: 2746, b: 2925, light: 'morning' },    // 91.53–97.50s: Morning — Kiko stunned on bed looking at wet footprints!
  { id: 'morning_feet', a: 2926, b: 3094, light: 'morning' },    // 97.53–103.13s: Macro close-up of the 2 wet footprints by bed!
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
  if (id === 'carding_warn' || id === 'entity_speak' || id === 'outro_kiko') return { focus: 3.1, cinf: 5.0 };
  if (id === 'kiko_shout' || id === 'wake_bed' || id === 'morning_bed' || id === 'three_knocks') return { focus: 3.9, cinf: 3.2 };
  return { focus: 7.5, cinf: 2.0 };
};

export const PROPS = {};

function makeClockPlane(THREE) {
  return makeCanvasPlane(THREE, 0.78, 0.78, (g, w, h) => {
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
    g.strokeStyle = '#18141c'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h * 0.20); g.stroke();
    g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.74, h / 2); g.stroke();
    g.fillStyle = '#b52828'; g.beginPath(); g.arc(w / 2, h / 2, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#b52828'; g.font = 'bold 34px Arial'; g.textAlign = 'center';
    g.fillText('3:00 AM', w / 2, h * 0.74);
  }, 256);
}

function makeCapizWindowPlane(THREE, isDay = false) {
  return makeCanvasPlane(THREE, 1.38, 1.38, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (isDay) { gr.addColorStop(0, '#9bd0ff'); gr.addColorStop(1, '#fff3cf'); }
    else       { gr.addColorStop(0, '#182b4d'); gr.addColorStop(1, '#3b5a8a'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (!isDay) {
      const mg = g.createRadialGradient(w * 0.65, h * 0.3, 8, w * 0.65, h * 0.3, w * 0.45);
      mg.addColorStop(0, 'rgba(220, 238, 255, 0.88)'); mg.addColorStop(1, 'rgba(130, 175, 235, 0)');
      g.fillStyle = mg; g.fillRect(0, 0, w, h);
    }
    g.strokeStyle = '#3b2517'; g.lineWidth = 10;
    for (let x = 0; x <= w; x += w / 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y <= h; y += h / 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
  }, 256);
}

// =========================================================================
// CUSTOM PAINTED 3D WORLD:
//   Zone A (x=0): Barrio Exterior
//   Zone B (x=30): Ancestral Sala + Self-Opening Door
//   Zone C (x=45): Real 3D Provincial Bedroom + Bed (Kama) + 3:00 AM Clock + Floor Footprints!
//   Zone D (x=60): Morning Wet Footprints Macro
// =========================================================================
export function buildWorld(kit, W3) {
  const barrio = W3.buildDefaultBarrio(kit);
  const { scene, toon } = kit;
  const floorMat = toon({ color: '#5c3f28' });
  const wallMat  = toon({ color: '#706050' });
  const trimMat  = toon({ color: '#3b2517' });

  // --- ZONE B (x = 30): ANCESTRAL WOODEN SALA ---
  const sala = new THREE.Group();
  sala.position.set(30, 0, 0);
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

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.4, 6), toon({ color: '#1b1620' }));
  cord.position.set(0.2, 4.1, -3.2); sala.add(cord);
  const salaBulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: '#ffe099' }));
  salaBulb.position.set(0.2, 3.35, -3.2); sala.add(salaBulb);
  const salaLight = new THREE.PointLight('#ffd28a', 6.5, 14, 1.3);
  salaLight.position.set(0.2, 3.05, -2.9); sala.add(salaLight);

  const sCap = makeCapizWindowPlane(THREE, false);
  sCap.position.set(1.65, 1.85, -5.06); sala.add(sCap);
  const sClock = makeClockPlane(THREE);
  sClock.position.set(1.05, 2.48, -5.05); sala.add(sClock);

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
  const voidRect = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 2.36), new THREE.MeshBasicMaterial({ color: '#162542' }));
  voidRect.position.set(-0.76, 1.18, -5.09); sala.add(voidRect);
  scene.add(sala);

  // --- ZONE C (x = 45): REAL 3D PROVINCIAL BEDROOM (KAMA + PILLOW + BLANKET + 3:00 AM CLOCK!) ---
  const bedRoom = new THREE.Group();
  bedRoom.position.set(45, 0, 0);
  const bFl = new THREE.Mesh(new THREE.BoxGeometry(10, 0.12, 10), toon({ color: '#6e4c30' }));
  bFl.position.set(0, -0.06, -2.0); bFl.receiveShadow = true; bedRoom.add(bFl);
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(10, 5.2, 0.2), toon({ color: '#786858' }));
  bBack.position.set(0, 2.6, -5.0); bBack.receiveShadow = true; bedRoom.add(bBack);
  const bWain = new THREE.Mesh(new THREE.BoxGeometry(9.8, 1.15, 0.24), trimMat);
  bWain.position.set(0, 0.58, -4.92); bedRoom.add(bWain);

  // Wooden Provincial Bed (Kama) positioned cleanly at (0, 0, -3.5)
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.36, 1.48), toon({ color: '#4d2e1b' }));
  bedFrame.position.set(0, 0.28, -3.65); bedFrame.castShadow = true; bedRoom.add(bedFrame);
  // Headboard on left side of bed
  const headBoard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 1.52), toon({ color: '#3d2212' }));
  headBoard.position.set(-1.18, 0.65, -3.65); bedRoom.add(headBoard);
  // Footboard on right side
  const footBoard = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 1.52), toon({ color: '#3d2212' }));
  footBoard.position.set(1.18, 0.38, -3.65); bedRoom.add(footBoard);
  // Mattress + white bedsheet
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.24, 1.38), toon({ color: '#e8e0d2' }));
  mattress.position.set(0, 0.52, -3.65); mattress.receiveShadow = true; bedRoom.add(mattress);
  // Rumpled dark-olive blanket over right half of bed
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.27, 1.42), toon({ color: '#3b4a5e' }));
  blanket.position.set(0.38, 0.53, -3.65); bedRoom.add(blanket);
  // White pillow on headboard end
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.85), toon({ color: '#f5f1e8' }));
  pillow.position.set(-0.82, 0.70, -3.65); bedRoom.add(pillow);

  // Bedside table + warm glowing lamp on left!
  const sideTbl = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 0.58), toon({ color: '#472a18' }));
  sideTbl.position.set(-1.72, 0.31, -4.15); bedRoom.add(sideTbl);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.26, 12), new THREE.MeshBasicMaterial({ color: '#ffe29c' }));
  lampShade.position.set(-1.72, 0.86, -4.15); bedRoom.add(lampShade);
  const bedLight = new THREE.PointLight('#ffcf84', 6.8, 13, 1.3);
  bedLight.position.set(-1.2, 2.3, -2.5); bedRoom.add(bedLight);

  // 3:00 AM Wall Clock right above the bed + Capiz Window (moonlit at night, bright in morning!)
  const bClock = makeClockPlane(THREE);
  bClock.position.set(0.05, 2.35, -4.86); bedRoom.add(bClock);
  const bWinNight = makeCapizWindowPlane(THREE, false);
  bWinNight.position.set(1.55, 1.92, -4.86); bedRoom.add(bWinNight);
  const bWinDay = makeCapizWindowPlane(THREE, true);
  bWinDay.position.set(1.55, 1.92, -4.85); bWinDay.visible = false; bedRoom.add(bWinDay);

  // Wet muddy footprints decal right beside the front edge of Kiko's bed (matching wooden floor plank color!)
  const floorFeet = makeCanvasPlane(THREE, 0.92, 0.92, (g, w, h) => {
    g.fillStyle = '#6e4c30'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(34, 18, 8, 0.40)'; g.lineWidth = 3;
    for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (const [fx, flip] of [[w * 0.35, 1], [w * 0.65, -1]]) {
      g.save(); g.translate(fx, h * 0.5); g.scale(flip, 1);
      g.fillStyle = 'rgba(18, 22, 28, 0.45)';
      g.beginPath(); g.ellipse(0, 0, 32, 62, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1d1614';
      g.beginPath(); g.ellipse(0, 4, 22, 40, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(0, 56, 16, 20, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }, 256);
  floorFeet.rotation.x = -Math.PI / 2;
  floorFeet.position.set(0.0, 0.02, -2.35);
  floorFeet.visible = false;
  bedRoom.add(floorFeet);
  scene.add(bedRoom);

  // --- ZONE D (x = 60): MORNING FOOTPRINTS MACRO ---
  const macroGroup = new THREE.Group();
  macroGroup.position.set(60, 0, 0);
  const macroBg = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ color: '#1b1512' }));
  macroBg.position.set(0, 1.8, -2.5); macroGroup.add(macroBg);
  const feetCard = makeCanvasPlane(THREE, 1.62, 2.15, (g, w, h) => {
    g.fillStyle = '#99724e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(42, 24, 12, 0.45)'; g.lineWidth = 4;
    for (let y = 0; y < h; y += 72) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = '#4a2e1a'; g.fillRect(0, 0, w, 148);
    g.fillStyle = '#ebe4d8'; g.fillRect(0, 0, w, 118);
    g.strokeStyle = '#18141c'; g.lineWidth = 6; g.strokeRect(0, 118, w, 30);
    g.fillStyle = '#241c20'; g.font = 'bold 28px Georgia, serif'; g.textAlign = 'center';
    g.fillText('GILID NG KAMA • KINABUKASAN', w / 2, 74);

    function drawWetFoot(cx, cy, flip) {
      g.save(); g.translate(cx, cy); g.scale(flip, 1);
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

    g.fillStyle = 'rgba(18, 14, 22, 0.90)'; g.fillRect(36, h - 102, w - 72, 68);
    g.strokeStyle = '#c49c5a'; g.lineWidth = 3; g.strokeRect(36, h - 102, w - 72, 68);
    g.fillStyle = '#ff8088'; g.font = 'italic bold 24px Georgia, serif'; g.textAlign = 'center';
    g.fillText('Nakaharap sa akin habang natutulog...', w / 2, h - 60);
  }, 512);
  feetCard.position.set(0, 1.65, -1.6); macroGroup.add(feetCard);
  scene.add(macroGroup);

  const origUpdate = barrio.update;
  barrio.update = (f, state = {}) => {
    origUpdate(f, state);
    const openAmt = state.salaDoorOpen ?? 0;
    doorPivot.rotation.y = openAmt * 1.18;
    doorLatch.position.x = 1.00 - openAmt * 0.14;
    if (state.salaDread) {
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
    const isMorningBed = !!state.morningBed;
    bWinDay.visible = isMorningBed;
    bWinNight.visible = !isMorningBed;
    floorFeet.visible = isMorningBed;
    bedLight.color.set(isMorningBed ? '#fff5dc' : '#8eb4eb');
    bedLight.intensity = isMorningBed ? 8.5 : 5.8;
  };
  return barrio;
}

// =========================================================================
// CAMERA WITH HANDHELD BREATHING + SHORT DAMPED IMPACT HITS
// =========================================================================
export const camAt = (f) => {
  const S = shotAt(f);
  const u = M.smooth(clamp((f - S.a) / Math.max(1, S.b - S.a), 0, 1));
  const t = f / FPS;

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
    case 'wake_bed':
      // Real 3D Bedroom! Camera pushes gently in as Kiko jolts awake on his bed below the 3:00 AM clock!
      c = { pos: lerp3([45.3, 1.82, 0.85], [45.0, 1.72, -0.05], u), look: [45.0, 1.48, -3.7], fov: 42, roll: 0, shadowAt: [45, 0, -3.5] }; break;
    case 'silent_sala':
      c = { pos: lerp3([30.2, 1.72, 1.4], [30.1, 1.66, 0.65], u), look: [30.0, 1.55, -4.8], fov: 42, roll: 0, shadowAt: [30, 0, -3] }; break;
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
      c = { pos: lerp3([30.0, 1.58, 0.55], [30.0, 1.56, 0.12], u), look: [30.0, 1.48, -2.7], fov: 36, roll: -1.5, shadowAt: [30, 0, -2.7] }; break;
    case 'entity_speak':
      c = { pos: lerp3([30.05, 1.62, 0.48], [30.0, 1.62, 0.05], u), look: [29.92, 1.50, -2.65], fov: 34, roll: -2.0, shadowAt: [30, 0, -2.7] }; break;
    case 'morning_bed':
      // Next morning inside the SAME 3D bedroom — Kiko sitting stunned on the bed looking down at the wet footprints!
      c = { pos: lerp3([45.6, 1.95, 0.65], [45.2, 1.75, -0.25], u), look: [45.0, 1.05, -3.1], fov: 44, roll: 0, shadowAt: [45, 0, -3.2] }; break;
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
    morningBed: S.id === 'morning_bed',
    jeep: { x: 18, z: 0.65, dist: 18, engine: 0, lights: 0 },
  };
};

// =========================================================================
// ACTORS WITH TRUE V5 LIP-SYNC (talk() FROM ./lips.js!) + SPECTRAL GHOST + BED WAKE-UP
// =========================================================================
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const u = clamp((f - S.a) / Math.max(1, S.b - S.a), 0, 1);
  const lip = LIPSYNC[Math.min(f, LIPSYNC.length - 1)] || 0;

  const mk = (who, seed, x, y, z, pose, extra = {}) => {
    const isSpk = S.speak === who;
    const fl = T.faceTrack([{ f: 0, mix: extra.mix || { worry: 0.4 } }], { seed })(f);
    // REAL V5 LIP-SYNC via talk() from lips.js!
    if (isSpk && lip > 0.04) {
      const open = Math.min(1, 0.22 + lip * 0.92);
      const w = 6.2 + lip * 5.6;
      const rd = 0.28 + 0.40 * (0.5 + 0.5 * Math.sin(f * 0.72));
      fl.face = talk(fl.face, [open, w, rd, 1.0]);
    }
    return {
      key: `${who}-${f}`, fresh: true, x, y, z, ground: extra.ground ?? 0, s: extra.s ?? 1,
      draw: (p, ctx) => T.romanFront(p, who, { ...T.withFace({ f, seed, pose }, fl), ...ctx }),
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
  if (S.id === 'wake_bed') {
    // Kiko ACTUALLY WAKING UP IN HIS BED! Resting on top of mattress/pillow -> jolts upright sitting on the bed at 3:00 AM!
    const wakeT = M.smooth(clamp((u - 0.22) / 0.38, 0, 1));
    const liePose = T.pose('lie', { f, yaw: 15 });
    const sitPose = T.pose('sit', { f, seatY: 0.66, yaw: 6, L: 'lap', R: 'lap' });
    const pNow = T.blendPose(liePose, sitPose, wakeT);
    const yBed = lerp(0.64, 0.0, wakeT);
    const zBed = lerp(-3.55, -3.26, wakeT);
    const exprMix = wakeT < 0.4 ? { snore: 0.8 } : { worry: 0.75, surprise: 0.55 };
    return [mk('kiko', 1, 44.95, yBed, zBed, pNow, { ground: yBed, mix: exprMix })];
  }
  if (S.id === 'silent_sala') {
    return [mk('kiko', 1, 30.0, 0, -2.7, T.pose('stand', { f, yaw: 14, L: 'hang', R: 'hang' }), { mix: { worry: 0.7 } })];
  }
  if (S.id === 'three_knocks') {
    return [mk('kiko', 1, 30.25, 0, -2.9, T.pose('lean', { f, dir: -1, yaw: -32 }), { mix: { worry: 0.85, surprise: 0.4 } })];
  }
  if (S.id === 'kiko_annoyed') {
    return [mk('kiko', 1, 30.0, 0, -2.8, T.pose('stand', { f, yaw: -16, L: 'hip', R: 'hip' }), { mix: { anger: 0.8 } })];
  }
  if (S.id === 'kiko_shout') {
    return [mk('kiko', 1, 30.0, 0, -2.8, T.pose('reach', { f, yaw: -14, hand: 'R', high: 0.45 }), { mix: { anger: 0.9 } })];
  }
  if (S.id === 'door_opens') {
    return [mk('kiko', 1, 30.45, 0, -2.8, T.pose('stand', { f, yaw: -38, L: 'hang', R: 'hang' }), { mix: { fear: 0.9 } })];
  }
  if (S.id === 'cold_steps') {
    return [
      mk('katokEntity', 3, 29.45, 0.16, -3.45, null, { s: 1.15, mix: { stern: 1.0 } }),
      mk('kiko', 1, 30.20, 0, -2.62, T.pose('crouch', { f, depth: 0.14, yaw: -18 }), { mix: { fear: 1.0 } }),
    ];
  }
  if (S.id === 'entity_speak') {
    return [
      mk('katokEntity', 3, 29.58, 0.18, -3.05, null, { s: 1.20, mix: { stern: 1.0 } }),
      mk('kiko', 1, 30.24, 0, -2.52, T.pose('crouch', { f, depth: 0.18, yaw: -14 }), { mix: { fear: 1.0, surprise: 0.4 } }),
    ];
  }
  if (S.id === 'morning_bed') {
    // Kiko sitting stunned on the edge of his 3D bed looking down at the wet footprints!
    return [mk('kiko', 1, 45.0, 0, -3.08, T.pose('sit', { f, seatY: 0.62, yaw: 0, L: 'lap', R: 'lap' }), { mix: { fear: 0.85, worry: 0.5 } })];
  }
  // outro_kiko
  return [mk('kiko', 1, 30.0, 0, -2.7, T.pose('stand', { f, yaw: 0, L: 'hang', R: 'hip' }), { mix: { worry: 0.85 } })];
};

export const fxAt = () => [];
