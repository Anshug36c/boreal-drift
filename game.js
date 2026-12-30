(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // 100% ORIGINAL CARS & 6 SPRINT STAGES
  // ---------------------------------------------------------------------------
  const CARS = [
    {
      id: 'v30', short: 'V30', name: 'Valkyrie 30', hp: '178 hp', tag: 'RWD · 1989',
      color: 0xe6ecf2, accent: 0xe24624, bodyLen: 4.15, bodyWid: 1.76, roofH: 0.56,
      accel: 24.5, topSpeed: 54, grip: 0.88, driftGrip: 0.42, turnRate: 2.38,
      pitchBase: 60, cyl: 4, turbo: false
    },
    {
      id: 'k34', short: 'K34', name: 'Kestrel 34', hp: '215 hp', tag: 'RWD · 1992',
      color: 0x3b4859, accent: 0xf59e0b, bodyLen: 4.55, bodyWid: 1.82, roofH: 0.58,
      accel: 27.0, topSpeed: 58, grip: 0.90, driftGrip: 0.44, turnRate: 2.16,
      pitchBase: 52, cyl: 6, turbo: true
    },
    {
      id: 't46', short: 'T46', name: 'Tundra 46', hp: '248 hp', tag: 'RWD · 2001',
      color: 0xb82924, accent: 0xf8fafc, bodyLen: 4.42, bodyWid: 1.86, roofH: 0.54,
      accel: 29.2, topSpeed: 62, grip: 0.96, driftGrip: 0.48, turnRate: 2.28,
      pitchBase: 64, cyl: 6, turbo: false
    },
    {
      id: 'n39', short: 'N39', name: 'Nordic V8', hp: '286 hp', tag: 'RWD · 1998',
      color: 0x1e4068, accent: 0x60c5ff, bodyLen: 4.68, bodyWid: 1.88, roofH: 0.57,
      accel: 30.2, topSpeed: 63, grip: 0.92, driftGrip: 0.43, turnRate: 2.02,
      pitchBase: 43, cyl: 8, turbo: false
    },
    {
      id: 'brs', short: 'RS', name: 'Boreal RS', hp: '305 hp', tag: 'AWD · 2004',
      color: 0x94a3b8, accent: 0x38bdf8, bodyLen: 4.30, bodyWid: 1.88, roofH: 0.55,
      accel: 32.5, topSpeed: 65, grip: 1.08, driftGrip: 0.56, turnRate: 2.38,
      pitchBase: 56, cyl: 4, turbo: true
    }
  ];

  const STAGES = [
    { id: 0, name: 'First Frost', desc: 'Warm-up snow valley · gentle sweepers', length: 2500, seed: 1047, curveScale: 0.88, hillAmp: 2.0, iceFreq: 0.14, fogDensity: 0.0085, snowIntensity: 1.0, gold: 74, silver: 92 },
    { id: 1, name: 'Crests & Jumps', desc: 'Rolling ridges · blind night crests', length: 4400, seed: 2281, curveScale: 1.02, hillAmp: 3.8, iceFreq: 0.18, fogDensity: 0.0092, snowIntensity: 1.15, gold: 122, silver: 148 },
    { id: 2, name: 'Serpentine', desc: 'Tight linked hairpins · heavy drift flow', length: 3700, seed: 3391, curveScale: 1.28, hillAmp: 2.6, iceFreq: 0.24, fogDensity: 0.0098, snowIntensity: 1.25, gold: 112, silver: 138 },
    { id: 3, name: 'White Field', desc: 'Wide open tundra · black ice stretches', length: 5900, seed: 5113, curveScale: 0.96, hillAmp: 1.6, iceFreq: 0.34, fogDensity: 0.0110, snowIntensity: 1.45, gold: 158, silver: 192 },
    { id: 4, name: 'Black Forest', desc: 'Dense pine corridor · deep night fog', length: 5100, seed: 7459, curveScale: 1.22, hillAmp: 2.9, iceFreq: 0.22, fogDensity: 0.0120, snowIntensity: 1.35, gold: 145, silver: 176 },
    { id: 5, name: 'Long Night', desc: 'Endurance sprint · blizzard visibility', length: 9300, seed: 8821, curveScale: 1.18, hillAmp: 3.4, iceFreq: 0.28, fogDensity: 0.0126, snowIntensity: 1.75, gold: 248, silver: 298 }
  ];

  const ROAD_HALF_WIDTH = 6.2;
  const SEG_LEN = 6.0;
  const VISIBLE_BEHIND = 16;
  const VISIBLE_AHEAD = 84;

  // ---------------------------------------------------------------------------
  // STATE & SETTINGS
  // ---------------------------------------------------------------------------
  const state = {
    mode: 'sprint',
    stageIdx: 0,
    carIdx: 0,
    camMode: 2, // DEFAULT TO FIRST-PERSON COCKPIT! (0: chase, 1: hood, 2: cockpit)
    lightsOn: true,
    wipersOn: true,
    gearbox: 'auto', // 'auto' | 'manual'
    gfx: 'balanced', // 'smooth' | 'balanced' | 'beautiful'
    showHud: true,
    showFps: false,
    // Audio mixer
    volMaster: 0.65,
    volEngine: 0.95,
    volExhaust: 0.85,
    volTyres: 0.90,
    volRadio: 0.32,
    radioTrack: 0,
    // Seat & lens
    baseFov: 68,
    seatY: 0,
    seatZ: 0,
    speedFov: 14,
    shakeMult: 1.0,
    // Runtime
    running: false,
    paused: false,
    finished: false,
    engineStarted: false,
    cranking: 0,
    timer: 0,
    dist: 0,
    score: 0,
    driftBank: 0,
    driftDist: 0,
    driftMult: 1,
    driftComboTimer: 0,
    spinToastTimer: 0,
    topSpeedKmh: 0,
    surface: 'SNOW',
    // Vehicle kinematics
    s: 2,
    lat: 0,
    speed: 0,
    heading: 0,
    velAngle: 0,
    slip: 0,
    steer: 0,
    gear: 1,
    rpm: 0,
    boost: 0,
    shake: 0,
    impactFlash: 0,
    headTilt: 0,
    freshenerAngle: 0,
    freshenerVel: 0,
    lastY: 0,
    slopePitch: 0
  };

  const keys = {};
  const touch = { left: false, right: false, gas: false, brake: false, hb: false };

  // ---------------------------------------------------------------------------
  // STORAGE
  // ---------------------------------------------------------------------------
  const STORAGE_KEY = 'boreal34_records_v2';
  const loadRecords = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; } };
  const saveRecords = (r) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(r)); } catch {} };
  const fmtTime = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}.${String(Math.floor((t % 1) * 100)).padStart(2, '0')}`;

  // ---------------------------------------------------------------------------
  // DETERMINISTIC ROAD GENERATOR
  // ---------------------------------------------------------------------------
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let roadNodes = [];
  let roadRng = mulberry32(1047);
  let targetCurv = 0, currentCurv = 0, curvHold = 18, hillPhase = 0;
  let activeStage = STAGES[0];

  function resetRoad(stageCfg) {
    activeStage = stageCfg;
    roadRng = mulberry32(stageCfg.seed);
    roadNodes = [{ x: 0, y: 0, z: 0, yaw: 0, curv: 0, ice: false, s: 0 }];
    targetCurv = 0; currentCurv = 0; curvHold = 18; hillPhase = 0;
    extendRoad(VISIBLE_AHEAD + 42);
  }

  function extendRoad(targetCount) {
    while (roadNodes.length < targetCount) {
      const prev = roadNodes[roadNodes.length - 1];
      const idx = roadNodes.length;
      if (curvHold <= 0) {
        const diffBoost = state.mode === 'endless' ? Math.min(0.65, prev.s / 7000) : 0;
        if (roadRng() < 0.24) {
          targetCurv = 0;
          curvHold = Math.floor(8 + roadRng() * 14);
        } else {
          const sign = roadRng() < 0.5 ? -1 : 1;
          const mag = (0.009 + Math.pow(roadRng(), 1.3) * 0.036) * (activeStage.curveScale + diffBoost);
          targetCurv = sign * mag;
          curvHold = Math.floor(9 + roadRng() * 18);
        }
      } else {
        curvHold--;
      }
      currentCurv += (targetCurv - currentCurv) * 0.14;
      const newYaw = prev.yaw + currentCurv * SEG_LEN;
      hillPhase += 0.068;
      const ny = (Math.sin(hillPhase * 0.72) * 0.7 + Math.cos(hillPhase * 0.34) * 0.5) * activeStage.hillAmp;
      const ice = idx > 20 && (Math.sin(idx * 0.24 + activeStage.seed * 0.01) > (1 - activeStage.iceFreq * 2.1));
      roadNodes.push({
        x: prev.x + Math.sin(newYaw) * SEG_LEN,
        y: ny,
        z: prev.z + Math.cos(newYaw) * SEG_LEN,
        yaw: newYaw, curv: currentCurv, ice, s: prev.s + SEG_LEN
      });
    }
  }

  function sampleRoad(s) {
    const cs = Math.max(0, s);
    const fi = cs / SEG_LEN;
    const i0 = Math.floor(fi);
    if (i0 + 6 > roadNodes.length) extendRoad(i0 + VISIBLE_AHEAD + 42);
    const i1 = Math.min(roadNodes.length - 1, i0 + 1);
    const t = fi - i0;
    const a = roadNodes[i0], b = roadNodes[i1];
    const yd = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw));
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
      yaw: a.yaw + yd * t,
      curv: a.curv + (b.curv - a.curv) * t,
      ice: a.ice,
      idx: i0
    };
  }

  // ---------------------------------------------------------------------------
  // WEB AUDIO ENGINE + MIXER + AMBIENT CAR RADIO
  // ---------------------------------------------------------------------------
  const audio = {
    ctx: null, master: null, engGain: null, exhGain: null, tyreGain: null,
    osc1: null, osc2: null, engFilter: null, exhOsc: null, exhFilter: null,
    skidFilter: null, windGain: null,
    radioGain: null, radioTimer: null, radioEl: null,
    ready: false
  };

  function initAudio() {
    if (audio.ready) {
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = state.volMaster;
      master.connect(ctx.destination);

      // Engine bus
      const engGain = ctx.createGain(); engGain.gain.value = 0;
      const engFilter = ctx.createBiquadFilter(); engFilter.type = 'lowpass'; engFilter.frequency.value = 340;
      const osc1 = ctx.createOscillator(); osc1.type = 'sawtooth';
      const osc2 = ctx.createOscillator(); osc2.type = 'triangle';
      osc1.connect(engFilter); osc2.connect(engFilter); engFilter.connect(engGain); engGain.connect(master);
      osc1.start(); osc2.start();

      // Exhaust / sub-rumble bus
      const exhGain = ctx.createGain(); exhGain.gain.value = 0;
      const exhFilter = ctx.createBiquadFilter(); exhFilter.type = 'lowpass'; exhFilter.frequency.value = 210;
      const exhOsc = ctx.createOscillator(); exhOsc.type = 'square';
      exhOsc.connect(exhFilter); exhFilter.connect(exhGain); exhGain.connect(master);
      exhOsc.start();

      // Noise buffer for tyres, snow, wind
      const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

      const tyreSrc = ctx.createBufferSource(); tyreSrc.buffer = buf; tyreSrc.loop = true;
      const skidFilter = ctx.createBiquadFilter(); skidFilter.type = 'bandpass'; skidFilter.frequency.value = 880; skidFilter.Q.value = 1.3;
      const tyreGain = ctx.createGain(); tyreGain.gain.value = 0;
      tyreSrc.connect(skidFilter); skidFilter.connect(tyreGain); tyreGain.connect(master);
      tyreSrc.start();

      const windSrc = ctx.createBufferSource(); windSrc.buffer = buf; windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter(); windFilter.type = 'lowpass'; windFilter.frequency.value = 240;
      const windGain = ctx.createGain(); windGain.gain.value = 0.04;
      windSrc.connect(windFilter); windFilter.connect(windGain); windGain.connect(master);
      windSrc.start();

      // Radio bus
      const radioGain = ctx.createGain(); radioGain.gain.value = state.volRadio * 0.4;
      radioGain.connect(master);

      Object.assign(audio, { ctx, master, engGain, exhGain, tyreGain, osc1, osc2, engFilter, exhOsc, exhFilter, skidFilter, windGain, radioGain, ready: true });
      if (state.radioTrack > 0) startRadioSynth(state.radioTrack);
    } catch {}
  }

  function updateAudio(throttle) {
    if (!audio.ready) return;
    const now = audio.ctx.currentTime;
    const car = CARS[state.carIdx];
    audio.master.gain.setTargetAtTime(state.paused ? state.volMaster * 0.25 : state.volMaster, now, 0.06);
    audio.radioGain.gain.setTargetAtTime(state.volRadio * 0.45, now, 0.08);

    if (!state.running || !state.engineStarted) {
      if (state.cranking > 0) {
        const chug = (Math.sin(now * 28) > 0 ? 1 : 0.35);
        audio.osc1.frequency.setTargetAtTime(48 + chug * 16, now, 0.02);
        audio.engGain.gain.setTargetAtTime(0.10 * chug * state.volEngine, now, 0.02);
        audio.exhGain.gain.setTargetAtTime(0.06 * chug * state.volExhaust, now, 0.02);
      } else {
        audio.engGain.gain.setTargetAtTime(0, now, 0.08);
        audio.exhGain.gain.setTargetAtTime(0, now, 0.08);
      }
      audio.tyreGain.gain.setTargetAtTime(0, now, 0.08);
      audio.windGain.gain.setTargetAtTime(0.04, now, 0.12);
      return;
    }

    const baseF = car.pitchBase + state.rpm * (car.pitchBase * 2.55);
    audio.osc1.frequency.setTargetAtTime(baseF, now, 0.035);
    audio.osc2.frequency.setTargetAtTime(baseF * (car.cyl === 8 ? 0.5 : 1.498), now, 0.035);
    audio.engFilter.frequency.setTargetAtTime(220 + state.rpm * 820 + throttle * 320, now, 0.04);
    audio.engGain.gain.setTargetAtTime((0.06 + throttle * 0.12 + state.rpm * 0.06) * state.volEngine, now, 0.04);

    audio.exhOsc.frequency.setTargetAtTime(baseF * 0.5, now, 0.04);
    audio.exhFilter.frequency.setTargetAtTime(140 + throttle * 260 + state.rpm * 210, now, 0.05);
    audio.exhGain.gain.setTargetAtTime((0.04 + throttle * 0.07) * state.volExhaust, now, 0.05);

    const slipMag = Math.min(1, Math.abs(state.slip) * 1.9) * Math.min(1, Math.abs(state.speed) / 10);
    const rollNoise = Math.min(0.08, Math.abs(state.speed) / 700);
    audio.tyreGain.gain.setTargetAtTime((slipMag * (state.surface === 'ICE' ? 0.25 : 0.19) + rollNoise) * state.volTyres, now, 0.05);
    audio.skidFilter.frequency.setTargetAtTime(state.surface === 'ICE' ? 1480 : 680, now, 0.06);
    audio.windGain.gain.setTargetAtTime(0.03 + Math.min(0.16, (Math.abs(state.speed) / 60) * 0.14), now, 0.1);
  }

  function playThud(strength = 0.6) {
    if (!audio.ready) return;
    const now = audio.ctx.currentTime;
    const o = audio.ctx.createOscillator(), g = audio.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(118, now);
    o.frequency.exponentialRampToValueAtTime(34, now + 0.19);
    g.gain.setValueAtTime(Math.min(0.35, strength * 0.35), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    o.connect(g); g.connect(audio.master); o.start(now); o.stop(now + 0.24);
  }

  function playChime(freq = 660, dur = 0.14) {
    if (!audio.ready) return;
    const now = audio.ctx.currentTime;
    const o = audio.ctx.createOscillator(), g = audio.ctx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o.connect(g); g.connect(audio.master); o.start(now); o.stop(now + dur + 0.02);
  }

  // Synthesized Car Radio Tracks
  const RADIO_NAMES = ['Off', 'Night Drive (Synth)', 'Sub-Zero Pulse', 'Pine Static (Lo-Fi)'];
  function stopRadio() {
    if (audio.radioTimer) { clearInterval(audio.radioTimer); audio.radioTimer = null; }
    if (audio.radioEl) { audio.radioEl.pause(); audio.radioEl = null; }
  }
  function startRadioSynth(trackId) {
    stopRadio();
    state.radioTrack = trackId;
    const nameEl = document.getElementById('radio-track-name');
    if (nameEl) nameEl.textContent = RADIO_NAMES[trackId] || 'Local File';
    if (trackId === 0 || !audio.ready) return;
    const chords = trackId === 1
      ? [[110, 164.8, 220, 261.6], [87.3, 130.8, 174.6, 220], [98, 146.8, 196, 246.9], [82.4, 123.5, 164.8, 196]]
      : trackId === 2
        ? [[98, 146.8, 196], [116.5, 174.6, 233], [130.8, 196, 261.6], [110, 164.8, 220]]
        : [[130.8, 164.8, 196, 246.9], [110, 146.8, 174.6, 220]];
    let step = 0;
    const playBar = () => {
      if (!audio.ready || state.radioTrack !== trackId) return;
      const now = audio.ctx.currentTime;
      const chord = chords[step % chords.length];
      step++;
      for (const f of chord) {
        const o = audio.ctx.createOscillator(), g = audio.ctx.createGain();
        o.type = trackId === 2 ? 'sawtooth' : 'sine';
        o.frequency.setValueAtTime(f, now);
        const flt = audio.ctx.createBiquadFilter();
        flt.type = 'lowpass'; flt.frequency.value = trackId === 2 ? 480 : 620;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.35);
        g.gain.exponentialRampToValueAtTime(0.001, now + 2.35);
        o.connect(flt); flt.connect(g); g.connect(audio.radioGain);
        o.start(now); o.stop(now + 2.45);
      }
    };
    playBar();
    audio.radioTimer = setInterval(playBar, 2400);
  }

  // ---------------------------------------------------------------------------
  // THREE.JS SCENE (WARM AMBER HALOGEN HEADLIGHTS vs. COLD WINTER NIGHT)
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05080d);
  scene.fog = new THREE.FogExp2(0x080c14, 0.0085);

  const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.12, 390);

  // Subtle cold moon ambient so silhouettes & snowbanks read cleanly
  scene.add(new THREE.HemisphereLight(0x4b6584, 0x161210, 0.58));
  const moon = new THREE.DirectionalLight(0x9fb8d8, 0.42);
  moon.position.set(35, 85, -55);
  scene.add(moon);

  // Stars
  const starGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(550 * 3);
  for (let i = 0; i < 550; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.random() * Math.PI * 0.44 + 0.06;
    sPos[i * 3] = Math.sin(ph) * Math.cos(th) * 280;
    sPos[i * 3 + 1] = Math.cos(ph) * 280;
    sPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * 280;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffe8c8, size: 1.25, fog: false }));
  scene.add(stars);

  // High-contrast snow road texture with ruts & warm-reflective grains
  function makeRoadTexture(isIce) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = isIce ? '#3a4654' : '#7b8086';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6500; i++) {
      const v = isIce ? 70 + Math.random() * 70 : 145 + Math.random() * 105;
      g.fillStyle = `rgba(${v},${v},${v},${isIce ? 0.14 : 0.25})`;
      g.fillRect(Math.random() * 512, Math.random() * 512, 3, 5);
    }
    // Deep worn tire ruts
    g.fillStyle = isIce ? 'rgba(18,24,32,0.58)' : 'rgba(54,50,46,0.46)';
    g.fillRect(114, 0, 82, 512);
    g.fillRect(316, 0, 82, 512);
    if (isIce) {
      g.strokeStyle = 'rgba(200,228,255,0.28)'; g.lineWidth = 2.5;
      for (let i = 0; i < 16; i++) {
        const sx = Math.random() * 512;
        g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + (Math.random() - 0.5) * 40, 512); g.stroke();
      }
    }
    const lG = g.createLinearGradient(0, 0, 62, 0);
    lG.addColorStop(0, 'rgba(240,238,232,0.95)'); lG.addColorStop(1, 'rgba(240,238,232,0)');
    g.fillStyle = lG; g.fillRect(0, 0, 62, 512);
    const rG = g.createLinearGradient(512, 0, 450, 0);
    rG.addColorStop(0, 'rgba(240,238,232,0.95)'); rG.addColorStop(1, 'rgba(240,238,232,0)');
    g.fillStyle = rG; g.fillRect(450, 0, 62, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  const roadSnowMat = new THREE.MeshStandardMaterial({ map: makeRoadTexture(false), roughness: 0.72, metalness: 0.08 });
  const roadIceMat = new THREE.MeshStandardMaterial({ map: makeRoadTexture(true), roughness: 0.18, metalness: 0.52 });
  const bankMat = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.92, metalness: 0.02 });
  const stakeMat = new THREE.MeshBasicMaterial({ color: 0xff4d28 });
  const chevronMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const finishMat = new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide });

  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.3, 5);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x261d16, roughness: 0.95 });
  const folGeo1 = new THREE.ConeGeometry(1.95, 4.4, 6);
  const folGeo2 = new THREE.ConeGeometry(1.4, 3.6, 6);
  const folMat = new THREE.MeshStandardMaterial({ color: 0x10221c, roughness: 0.92 });
  const capGeo = new THREE.ConeGeometry(1.46, 1.4, 6);
  const capMat = new THREE.MeshStandardMaterial({ color: 0xcbd5df, roughness: 0.85 });
  const stakeGeo = new THREE.BoxGeometry(0.14, 1.15, 0.14);
  const chevGeo = new THREE.BoxGeometry(0.95, 0.56, 0.08);

  const segmentPool = new Map();
  const roadGroup = new THREE.Group();
  scene.add(roadGroup);

  function createPine(sv) {
    const g = new THREE.Group();
    const sc = 0.82 + (sv % 100) / 140;
    const t = new THREE.Mesh(trunkGeo, trunkMat); t.position.y = 1.15;
    const f1 = new THREE.Mesh(folGeo1, folMat); f1.position.y = 3.7;
    const f2 = new THREE.Mesh(folGeo2, folMat); f2.position.y = 5.8;
    const c = new THREE.Mesh(capGeo, capMat); c.position.y = 6.95;
    g.add(t, f1, f2, c);
    g.scale.setScalar(sc);
    return g;
  }

  function buildSegment(idx) {
    const a = roadNodes[idx], b = roadNodes[idx + 1];
    if (!a || !b) return null;
    const grp = new THREE.Group();
    const rng = mulberry32(idx * 7919 + activeStage.seed);

    const axL = a.x - Math.cos(a.yaw) * ROAD_HALF_WIDTH, azL = a.z + Math.sin(a.yaw) * ROAD_HALF_WIDTH;
    const axR = a.x + Math.cos(a.yaw) * ROAD_HALF_WIDTH, azR = a.z - Math.sin(a.yaw) * ROAD_HALF_WIDTH;
    const bxL = b.x - Math.cos(b.yaw) * ROAD_HALF_WIDTH, bzL = b.z + Math.sin(b.yaw) * ROAD_HALF_WIDTH;
    const bxR = b.x + Math.cos(b.yaw) * ROAD_HALF_WIDTH, bzR = b.z - Math.sin(b.yaw) * ROAD_HALF_WIDTH;

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute([axL, a.y, azL, axR, a.y, azR, bxR, b.y, bzR, axL, a.y, azL, bxR, b.y, bzR, bxL, b.y, bzL], 3));
    rGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    rGeo.computeVertexNormals();
    grp.add(new THREE.Mesh(rGeo, a.ice ? roadIceMat : roadSnowMat));

    const bOut = ROAD_HALF_WIDTH + 22, bH = 1.75;
    const alO = a.x - Math.cos(a.yaw) * bOut, azlO = a.z + Math.sin(a.yaw) * bOut;
    const arO = a.x + Math.cos(a.yaw) * bOut, azrO = a.z - Math.sin(a.yaw) * bOut;
    const blO = b.x - Math.cos(b.yaw) * bOut, bzlO = b.z + Math.sin(b.yaw) * bOut;
    const brO = b.x + Math.cos(b.yaw) * bOut, bzrO = b.z - Math.sin(b.yaw) * bOut;
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      alO, a.y + bH, azlO, axL, a.y - 0.05, azL, bxL, b.y - 0.05, bzL,
      alO, a.y + bH, azlO, bxL, b.y - 0.05, bzL, blO, b.y + bH, bzlO,
      axR, a.y - 0.05, azR, arO, a.y + bH, azrO, brO, b.y + bH, bzrO,
      axR, a.y - 0.05, azR, brO, b.y + bH, bzrO, bxR, b.y - 0.05, bzR
    ], 3));
    bGeo.computeVertexNormals();
    grp.add(new THREE.Mesh(bGeo, bankMat));

    if (idx % 3 === 0) {
      const sL = new THREE.Mesh(stakeGeo, stakeMat);
      sL.position.set(axL - Math.cos(a.yaw) * 0.45, a.y + 0.55, azL + Math.sin(a.yaw) * 0.45);
      const sR = new THREE.Mesh(stakeGeo, stakeMat);
      sR.position.set(axR + Math.cos(a.yaw) * 0.45, a.y + 0.55, azR - Math.sin(a.yaw) * 0.45);
      grp.add(sL, sR);
    }

    if (Math.abs(a.curv) > 0.02 && idx % 2 === 0) {
      const outLeft = a.curv > 0;
      const cx = outLeft ? axL - Math.cos(a.yaw) * 0.72 : axR + Math.cos(a.yaw) * 0.72;
      const cz = outLeft ? azL + Math.sin(a.yaw) * 0.72 : azR - Math.sin(a.yaw) * 0.72;
      const cv = new THREE.Mesh(chevGeo, chevronMat);
      cv.position.set(cx, a.y + 1.15, cz); cv.rotation.y = a.yaw;
      grp.add(cv);
    }

    const treesPerSeg = state.gfx === 'smooth' ? 1 : (state.gfx === 'beautiful' ? 3 : 2);
    for (let t = 0; t < treesPerSeg; t++) {
      const side = (t % 2 === 0) ? -1 : 1;
      const off = ROAD_HALF_WIDTH + 2.8 + rng() * 14.0;
      const tree = createPine(Math.floor(rng() * 1000));
      tree.position.set(a.x + side * Math.cos(a.yaw) * off, a.y + Math.min(bH, (off - ROAD_HALF_WIDTH) * 0.08) - 0.15, a.z - side * Math.sin(a.yaw) * off);
      tree.rotation.y = rng() * Math.PI * 2;
      grp.add(tree);
    }

    if (state.mode === 'sprint' && Math.abs(a.s - activeStage.length) < SEG_LEN * 0.55) {
      const arch = new THREE.Group();
      const pg = new THREE.BoxGeometry(0.45, 5.2, 0.45);
      const pL = new THREE.Mesh(pg, finishMat); pL.position.set(-ROAD_HALF_WIDTH - 0.2, 2.6, 0);
      const pR = new THREE.Mesh(pg, finishMat); pR.position.set(ROAD_HALF_WIDTH + 0.2, 2.6, 0);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(ROAD_HALF_WIDTH * 2 + 0.9, 1.0, 0.35), finishMat);
      bar.position.set(0, 5.1, 0);
      arch.add(pL, pR, bar); arch.position.set(a.x, a.y, a.z); arch.rotation.y = a.yaw;
      grp.add(arch);
    }
    return grp;
  }

  function clearRoad() {
    for (const grp of segmentPool.values()) roadGroup.remove(grp);
    segmentPool.clear();
  }

  function updateRoadWindow(cs) {
    const ci = Math.floor(cs / SEG_LEN);
    const minI = Math.max(0, ci - VISIBLE_BEHIND);
    const maxI = ci + VISIBLE_AHEAD;
    if (maxI + 8 > roadNodes.length) extendRoad(maxI + 40);
    for (const [idx, grp] of segmentPool.entries()) {
      if (idx < minI || idx > maxI) { roadGroup.remove(grp); segmentPool.delete(idx); }
    }
    for (let i = minI; i <= maxI; i++) {
      if (!segmentPool.has(i)) {
        const s = buildSegment(i);
        if (s) { segmentPool.set(i, s); roadGroup.add(s); }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // LIVE ANALOG ORANGE-AMBER INSTRUMENT CLUSTER (CanvasTexture)
  // ---------------------------------------------------------------------------
  const dashCanvas = document.createElement('canvas');
  dashCanvas.width = 512; dashCanvas.height = 192;
  const dashCtx = dashCanvas.getContext('2d');
  const dashTex = new THREE.CanvasTexture(dashCanvas);

  function drawAnalogGauge(ctx, cx, cy, r, valNorm, label, maxNum, step) {
    ctx.save();
    // Outer ring
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#090706'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,98,31,0.45)'; ctx.stroke();

    const startA = Math.PI * 0.78;
    const endA = Math.PI * 2.22;
    const ticks = 24;
    for (let i = 0; i <= ticks; i++) {
      const t = i / ticks;
      const a = startA + t * (endA - startA);
      const isMajor = i % 3 === 0;
      const inner = r * (isMajor ? 0.76 : 0.84);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * (r * 0.92), cy + Math.sin(a) * (r * 0.92));
      ctx.strokeStyle = (label === 'RPM' && t > 0.82) ? '#ef4444' : '#ff7b33';
      ctx.lineWidth = isMajor ? 2.5 : 1.2;
      ctx.stroke();
      if (isMajor && step) {
        const num = Math.round((t * maxNum) / step) * step;
        ctx.fillStyle = '#ff9955';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(num), cx + Math.cos(a) * (r * 0.61), cy + Math.sin(a) * (r * 0.61));
      }
    }

    ctx.fillStyle = 'rgba(255,140,80,0.72)';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + r * 0.38);

    // Glowing needle
    const na = startA + Math.max(0, Math.min(1, valNorm)) * (endA - startA);
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(na) * 10, cy - Math.sin(na) * 10);
    ctx.lineTo(cx + Math.cos(na) * (r * 0.8), cy + Math.sin(na) * (r * 0.8));
    ctx.strokeStyle = '#ff5722'; ctx.lineWidth = 3.2; ctx.stroke();

    ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ff6d30'; ctx.fill();
    ctx.restore();
  }

  function updateDashCluster() {
    const ctx = dashCtx;
    ctx.clearRect(0, 0, 512, 192);
    ctx.fillStyle = '#070606';
    ctx.fillRect(0, 0, 512, 192);

    const kmh = Math.abs(state.speed) * 3.6;
    drawAnalogGauge(ctx, 152, 102, 74, kmh / 240, 'KM/H', 240, 30);
    drawAnalogGauge(ctx, 360, 102, 74, state.rpm, 'RPM', 8, 1);

    // Center digital readout (Gear + Odometer)
    ctx.fillStyle = '#ff6d30';
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(state.engineStarted ? (state.speed < -0.5 ? 'R' : String(state.gear)) : 'OFF', 256, 86);
    ctx.fillStyle = 'rgba(255,140,80,0.8)';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`${Math.floor(state.dist)}m`, 256, 120);
    dashTex.needsUpdate = true;
  }

  // ---------------------------------------------------------------------------
  // CAR EXTERIOR + DETAILED FIRST-PERSON COCKPIT
  // ---------------------------------------------------------------------------
  const carRoot = new THREE.Group();
  scene.add(carRoot);
  let carBody = new THREE.Group();
  let cockpit = new THREE.Group();
  let wheelMeshes = [];
  let brakeMat = null;
  let headSpotL = null, headSpotR = null, barSpot = null, barMesh = null;
  let cones = [];
  let steerWheelGrp = null;
  let freshenerPivot = null;

  function buildCar(carCfg) {
    carRoot.remove(carBody);
    carRoot.remove(cockpit);
    carBody = new THREE.Group();
    cockpit = new THREE.Group();
    wheelMeshes = []; cones = [];

    const paint = new THREE.MeshStandardMaterial({ color: carCfg.color, metalness: 0.55, roughness: 0.28 });
    const accent = new THREE.MeshStandardMaterial({ color: carCfg.accent, metalness: 0.4, roughness: 0.35 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x0f1216, roughness: 0.9 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x0a1018, metalness: 0.85, roughness: 0.1, transparent: true, opacity: 0.72 });
    brakeMat = new THREE.MeshBasicMaterial({ color: 0x8a1818 });

    const L = carCfg.bodyLen, W = carCfg.bodyWid;
    const ch = new THREE.Mesh(new THREE.BoxGeometry(W, 0.52, L), paint); ch.position.y = 0.52; carBody.add(ch);
    const st = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.10, L * 0.76), accent); st.position.set(0, 0.48, -0.04); carBody.add(st);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, carCfg.roofH, L * 0.48), glass); cab.position.set(0, 1.02, -0.18); carBody.add(cab);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, 0.08, L * 0.40), paint); roof.position.set(0, 1.02 + carCfg.roofH * 0.5, -0.2); carBody.add(roof);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(W * 0.9, 0.07, 0.28), accent); wing.position.set(0, 0.98, -L * 0.46); carBody.add(wing);

    barMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.14), new THREE.MeshBasicMaterial({ color: 0xffefc2 }));
    barMesh.position.set(0, 1.08 + carCfg.roofH * 0.5, 0.22); carBody.add(barMesh);

    const hlMat = new THREE.MeshBasicMaterial({ color: 0xffe8b0 });
    const hlG = new THREE.BoxGeometry(0.32, 0.14, 0.06);
    const hL = new THREE.Mesh(hlG, hlMat); hL.position.set(-W * 0.34, 0.58, L * 0.5);
    const hR = new THREE.Mesh(hlG, hlMat); hR.position.set(W * 0.34, 0.58, L * 0.5);
    carBody.add(hL, hR);

    const tlG = new THREE.BoxGeometry(0.38, 0.14, 0.06);
    const tL = new THREE.Mesh(tlG, brakeMat); tL.position.set(-W * 0.33, 0.58, -L * 0.5);
    const tR = new THREE.Mesh(tlG, brakeMat); tR.position.set(W * 0.33, 0.58, -L * 0.5);
    carBody.add(tL, tR);

    const wGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.26, 12).rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.25 });
    for (const [wx, wy, wz, fr] of [[-W * 0.49, 0.34, L * 0.32, true], [W * 0.49, 0.34, L * 0.32, true], [-W * 0.49, 0.34, -L * 0.32, false], [W * 0.49, 0.34, -L * 0.32, false]]) {
      const p = new THREE.Group(); p.position.set(wx, wy, wz);
      const t = new THREE.Mesh(wGeo, dark);
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.28, 8).rotateZ(Math.PI / 2), rimMat);
      p.add(t, r); carBody.add(p);
      wheelMeshes.push({ p, t, r, front: fr });
    }

    // WARM AMBER HALOGEN HEADLIGHTS (parented to carRoot so they shine in Cockpit mode too!)
    headSpotL = new THREE.SpotLight(0xffcb78, 3.2, 95, Math.PI / 4.8, 0.55, 1.05);
    headSpotL.position.set(-0.62, 0.65, 2.0);
    headSpotL.target.position.set(-0.8, -0.45, 28);
    carRoot.add(headSpotL, headSpotL.target);

    headSpotR = new THREE.SpotLight(0xffcb78, 3.2, 95, Math.PI / 4.8, 0.55, 1.05);
    headSpotR.position.set(0.62, 0.65, 2.0);
    headSpotR.target.position.set(0.8, -0.45, 28);
    carRoot.add(headSpotR, headSpotR.target);

    barSpot = new THREE.SpotLight(0xffe4aa, 2.8, 130, Math.PI / 3.9, 0.65, 1.0);
    barSpot.position.set(0, 1.5, 0.4);
    barSpot.target.position.set(0, -0.2, 38);
    carRoot.add(barSpot, barSpot.target);

    // Subtle warm volumetric cones
    const coneGeo = new THREE.ConeGeometry(4.4, 24, 12, 1, true).rotateX(-Math.PI / 2);
    const coneMat = new THREE.MeshBasicMaterial({ color: 0xffd28a, transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const cL = new THREE.Mesh(coneGeo, coneMat); cL.position.set(-0.6, 0.56, 13.8);
    const cR = new THREE.Mesh(coneGeo, coneMat); cR.position.set(0.6, 0.56, 13.8);
    carRoot.add(cL, cR);
    cones.push(cL, cR);

    // ---------------- DETAILED FIRST-PERSON COCKPIT ----------------
    const dashMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.92, metalness: 0.05 });
    // Hood visible through windshield
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.14, 1.45), paint);
    hood.position.set(0, 0.72, 1.62);
    cockpit.add(hood);

    // Main dash body
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.36, 0.52), dashMat);
    dash.position.set(0, 0.78, 0.76);
    cockpit.add(dash);

    // Instrument hood binnacle
    const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.32), dashMat);
    binnacle.position.set(-0.28, 0.92, 0.62);
    cockpit.add(binnacle);

    // Live Analog Orange-Amber Gauge Panel
    const cluster = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.172), new THREE.MeshBasicMaterial({ map: dashTex }));
    cluster.position.set(-0.28, 0.90, 0.455);
    cluster.rotation.y = Math.PI;
    cockpit.add(cluster);

    // Center console orange ambient stereo glow
    const radioGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.055), new THREE.MeshBasicMaterial({ color: 0xff5e1f }));
    radioGlow.position.set(0.16, 0.80, 0.495);
    radioGlow.rotation.y = Math.PI;
    cockpit.add(radioGlow);

    // Steering Wheel + Driver Arms/Gloves
    steerWheelGrp = new THREE.Group();
    steerWheelGrp.position.set(-0.28, 0.81, 0.36);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.021, 8, 28), new THREE.MeshStandardMaterial({ color: 0x161618, roughness: 0.78 }));
    const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.032, 0.025), dark);
    const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.14, 0.025), dark); spokeV.position.y = -0.07;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 12).rotateX(Math.PI / 2), dark);
    const topMark = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.042, 0.045), new THREE.MeshBasicMaterial({ color: 0xe24624 }));
    topMark.position.y = 0.165;
    // Gloved hands gripping 9 & 3 o'clock
    const gloveMat = new THREE.MeshStandardMaterial({ color: 0x261d17, roughness: 0.8 });
    const gL = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), gloveMat); gL.position.set(-0.158, 0.02, -0.01);
    const gR = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 8), gloveMat); gR.position.set(0.158, 0.02, -0.01);
    steerWheelGrp.add(rim, spokeH, spokeV, hub, topMark, gL, gR);
    cockpit.add(steerWheelGrp);

    // A-pillars & Roof Liner
    const pilGeo = new THREE.BoxGeometry(0.08, 0.72, 0.09);
    const aL = new THREE.Mesh(pilGeo, dashMat); aL.position.set(-0.78, 1.18, 0.62); aL.rotation.set(0.28, 0, -0.22);
    const aR = new THREE.Mesh(pilGeo, dashMat); aR.position.set(0.78, 1.18, 0.62); aR.rotation.set(0.28, 0, 0.22);
    const liner = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.42), dashMat); liner.position.set(0, 1.48, 0.56);
    cockpit.add(aL, aR, liner);

    // Rearview Mirror
    const mirStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.10, 6), dark);
    mirStem.position.set(0, 1.41, 0.66);
    const mirBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.075, 0.025), dark);
    mirBody.position.set(0, 1.35, 0.66);
    const mirGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.255, 0.056), new THREE.MeshBasicMaterial({ color: 0x1a222b }));
    mirGlass.position.set(0, 1.35, 0.646); mirGlass.rotation.y = Math.PI;
    cockpit.add(mirStem, mirBody, mirGlass);

    // Hanging Pine Air Freshener (sways with drift physics!)
    freshenerPivot = new THREE.Group();
    freshenerPivot.position.set(0, 1.31, 0.65);
    const stringM = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.10, 0.004), new THREE.MeshBasicMaterial({ color: 0xcccccc }));
    stringM.position.y = -0.05;
    const pineCard = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.095, 3), new THREE.MeshStandardMaterial({ color: 0x183c28, roughness: 0.9 }));
    pineCard.position.y = -0.14;
    freshenerPivot.add(stringM, pineCard);
    cockpit.add(freshenerPivot);

    carRoot.add(carBody);
    carRoot.add(cockpit);
    applyLightsState();
  }

  function applyLightsState() {
    if (!barSpot || !barMesh) return;
    barSpot.visible = state.lightsOn;
    barMesh.visible = state.lightsOn;
    for (const c of cones) c.material.opacity = state.lightsOn ? 0.065 : 0.032;
  }

  // ---------------------------------------------------------------------------
  // FALLING SNOW & TIRE SPRAY PARTICLES
  // ---------------------------------------------------------------------------
  const MAX_SNOW = 1100;
  const snowGeo = new THREE.BufferGeometry();
  const snowPos = new Float32Array(MAX_SNOW * 3);
  for (let i = 0; i < MAX_SNOW; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 68;
    snowPos[i * 3 + 1] = Math.random() * 24;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 68;
  }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowPoints = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xffe8c2, size: 0.16, transparent: true, opacity: 0.88, depthWrite: false })
  );
  scene.add(snowPoints);

  // ---------------------------------------------------------------------------
  // 2D WINDSHIELD RAIN/SNOW + ANIMATED WIPERS (Cockpit Cam)
  // ---------------------------------------------------------------------------
  const wsCanvas = document.getElementById('windshield-canvas');
  const wsCtx = wsCanvas.getContext('2d');
  let wiperPhase = 0;
  const wsDrops = [];
  for (let i = 0; i < 65; i++) {
    wsDrops.push({ x: Math.random(), y: Math.random() * 0.72, r: 1.2 + Math.random() * 2.8, a: 0.25 + Math.random() * 0.45 });
  }

  function resizeWindshield() {
    wsCanvas.width = window.innerWidth;
    wsCanvas.height = window.innerHeight;
  }
  resizeWindshield();

  function updateWindshield(dt) {
    if (state.camMode !== 2 || !state.running) {
      wsCanvas.classList.add('hidden');
      return;
    }
    wsCanvas.classList.remove('hidden');
    const W = wsCanvas.width, H = wsCanvas.height;
    wsCtx.clearRect(0, 0, W, H);

    // Subtle snow dots clinging to glass
    for (const d of wsDrops) {
      d.y += dt * (0.015 + Math.abs(state.speed) * 0.0012);
      if (d.y > 0.76) { d.y = Math.random() * 0.08; d.x = Math.random(); }
      wsCtx.beginPath();
      wsCtx.arc(d.x * W, d.y * H, d.r, 0, Math.PI * 2);
      wsCtx.fillStyle = `rgba(255,232,196,${d.a})`;
      wsCtx.fill();
    }

    // Animated Dual Wipers sweeping from bottom
    if (state.wipersOn) {
      wiperPhase += dt * 3.1;
      const sweep = (Math.sin(wiperPhase) * 0.5 + 0.5) * 1.15; // 0..1.15 rad
      wsCtx.strokeStyle = 'rgba(18,18,22,0.88)';
      wsCtx.lineWidth = Math.max(4, W * 0.0045);
      wsCtx.lineCap = 'round';

      // Left wiper
      const lx = W * 0.22, ly = H * 0.76, len = H * 0.48;
      wsCtx.beginPath();
      wsCtx.moveTo(lx, ly);
      wsCtx.lineTo(lx + Math.cos(-Math.PI * 0.92 + sweep) * len, ly + Math.sin(-Math.PI * 0.92 + sweep) * len);
      wsCtx.stroke();

      // Right wiper
      const rx = W * 0.68, ry = H * 0.76;
      wsCtx.beginPath();
      wsCtx.moveTo(rx, ry);
      wsCtx.lineTo(rx + Math.cos(-Math.PI * 0.92 + sweep) * len, ry + Math.sin(-Math.PI * 0.92 + sweep) * len);
      wsCtx.stroke();

      // Clear droplets near wiper arc
      for (const d of wsDrops) {
        if (d.y > 0.32 && d.y < 0.76 && Math.abs(Math.sin(wiperPhase)) < 0.14) {
          d.a = 0.08;
        } else {
          d.a = Math.min(0.6, d.a + dt * 0.18);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // UI BINDINGS
  // ---------------------------------------------------------------------------
  const el = (id) => document.getElementById(id);

  function renderCarStrip() {
    const host = el('car-list'); host.innerHTML = '';
    CARS.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'car-pill' + (i === state.carIdx ? ' active' : '');
      const hex = '#' + c.color.toString(16).padStart(6, '0');
      b.innerHTML = `<span class="sw" style="background:${hex}"></span><span>${c.name}</span>`;
      b.addEventListener('click', () => {
        state.carIdx = i;
        buildCar(CARS[i]);
        renderCarStrip();
        el('selected-car-spec').textContent = `${c.name} · ${c.tag} · ${c.hp}`;
        el('stage-foot-car').textContent = `${c.name} · ${state.gearbox === 'auto' ? 'Automatic' : 'Manual'}`;
      });
      host.appendChild(b);
    });
    const cur = CARS[state.carIdx];
    el('selected-car-spec').textContent = `${cur.name} · ${cur.tag} · ${cur.hp}`;
  }

  function renderStages() {
    const grid = el('stage-grid'); grid.innerHTML = '';
    const rec = loadRecords();
    STAGES.forEach((st, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'stage-item' + (i === state.stageIdx ? ' active' : '');
      const best = rec[`s_${st.id}`];
      b.innerHTML = `
        <div class="st-num">${i + 1}</div>
        <div class="st-info">
          <div class="st-name">${st.name}</div>
          <div class="st-desc">${st.desc}</div>
        </div>
        <div class="st-right">
          <div class="st-len">${(st.length / 1000).toFixed(1)} km</div>
          <div class="st-best">${best ? fmtTime(best) : '—'}</div>
        </div>
      `;
      b.addEventListener('click', () => { state.stageIdx = i; renderStages(); });
      grid.appendChild(b);
    });
    el('stage-foot-car').textContent = `${CARS[state.carIdx].name} · ${state.gearbox === 'auto' ? 'Automatic' : 'Manual'}`;
  }

  // Menu buttons
  el('btn-endless').addEventListener('click', () => { state.mode = 'endless'; launchWithLoader(); });
  el('btn-sprint-open').addEventListener('click', () => {
    state.mode = 'sprint';
    renderStages();
    el('stages-screen').classList.remove('hidden');
  });
  el('btn-close-stages').addEventListener('click', () => el('stages-screen').classList.add('hidden'));
  el('btn-launch-stage').addEventListener('click', () => {
    el('stages-screen').classList.add('hidden');
    launchWithLoader();
  });

  el('menu-btn-gearbox').addEventListener('click', () => {
    state.gearbox = state.gearbox === 'auto' ? 'manual' : 'auto';
    el('menu-btn-gearbox').innerHTML = `Gearbox: <strong>${state.gearbox === 'auto' ? 'automatic' : 'manual'}</strong>`;
    el('opt-gearbox').textContent = state.gearbox === 'auto' ? 'Automatic' : 'Manual';
  });
  el('menu-btn-gfx').addEventListener('click', () => {
    const order = ['smooth', 'balanced', 'beautiful'];
    state.gfx = order[(order.indexOf(state.gfx) + 1) % 3];
    el('menu-btn-gfx').innerHTML = `Graphics: <strong>${state.gfx}</strong>`;
    syncGfxButtons();
  });
  el('menu-btn-fs').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  });

  // Pause tabs & controls
  document.querySelectorAll('.p-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.p-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.p-pane').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      el(`pane-${tab.dataset.tab}`).classList.add('active');
    });
  });

  el('opt-hud').addEventListener('change', (e) => {
    state.showHud = e.target.checked;
    el('hud-tl').classList.toggle('hidden', !state.showHud);
    el('hud-bc').classList.toggle('hidden', !state.showHud);
  });
  el('opt-gearbox').addEventListener('click', () => {
    state.gearbox = state.gearbox === 'auto' ? 'manual' : 'auto';
    el('opt-gearbox').textContent = state.gearbox === 'auto' ? 'Automatic' : 'Manual';
    el('menu-btn-gearbox').innerHTML = `Gearbox: <strong>${state.gearbox === 'auto' ? 'automatic' : 'manual'}</strong>`;
  });
  el('opt-wipers').addEventListener('change', (e) => { state.wipersOn = e.target.checked; el('btn-wipers').classList.toggle('active', state.wipersOn); });
  el('opt-lights').addEventListener('change', (e) => { state.lightsOn = e.target.checked; el('btn-lights').classList.toggle('active', state.lightsOn); applyLightsState(); });
  el('opt-fps').addEventListener('change', (e) => { state.showFps = e.target.checked; el('hud-fps').classList.toggle('hidden', !state.showFps); });

  const bindSlider = (id, valId, fmt, fn) => {
    el(id).addEventListener('input', (e) => {
      const v = Number(e.target.value);
      el(valId).textContent = fmt(v);
      fn(v);
    });
  };
  bindSlider('vol-master', 'val-master', (v) => `${v}%`, (v) => state.volMaster = v / 100);
  bindSlider('vol-engine', 'val-engine', (v) => `${v}%`, (v) => state.volEngine = v / 100);
  bindSlider('vol-exhaust', 'val-exhaust', (v) => `${v}%`, (v) => state.volExhaust = v / 100);
  bindSlider('vol-tyres', 'val-tyres', (v) => `${v}%`, (v) => state.volTyres = v / 100);
  bindSlider('vol-radio', 'val-radio', (v) => `${v}%`, (v) => state.volRadio = v / 100);
  bindSlider('seat-fov', 'val-fov', (v) => `${v}°`, (v) => state.baseFov = v);
  bindSlider('seat-y', 'val-seat-y', (v) => `${v} cm`, (v) => state.seatY = v / 100);
  bindSlider('seat-z', 'val-seat-z', (v) => `${v} cm`, (v) => state.seatZ = v / 100);
  bindSlider('seat-speed-fov', 'val-speed-fov', (v) => `+${v}°`, (v) => state.speedFov = v);
  bindSlider('seat-shake', 'val-shake', (v) => `${v}%`, (v) => state.shakeMult = v / 100);

  function syncGfxButtons() {
    document.querySelectorAll('#gfx-modes .gfx-btn').forEach((b) => b.classList.toggle('active', b.dataset.gfx === state.gfx));
  }
  document.querySelectorAll('#gfx-modes .gfx-btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.gfx = b.dataset.gfx;
      el('menu-btn-gfx').innerHTML = `Graphics: <strong>${state.gfx}</strong>`;
      syncGfxButtons();
      clearRoad();
      updateRoadWindow(state.s);
    });
  });

  document.querySelectorAll('[data-radio]').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-radio]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      initAudio();
      startRadioSynth(Number(b.dataset.radio));
      el('btn-radio').classList.toggle('active', Number(b.dataset.radio) > 0);
    });
  });
  el('radio-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopRadio();
    const url = URL.createObjectURL(file);
    const a = new Audio(url); a.loop = true; a.volume = state.volRadio; a.play().catch(() => {});
    audio.radioEl = a;
    el('radio-track-name').textContent = file.name.slice(0, 26);
    el('btn-radio').classList.add('active');
  });

  // HUD quick buttons
  el('btn-cam').addEventListener('click', cycleCam);
  el('btn-wipers').addEventListener('click', toggleWipers);
  el('btn-lights').addEventListener('click', toggleLights);
  el('btn-radio').addEventListener('click', () => {
    initAudio();
    const nxt = (state.radioTrack + 1) % 4;
    startRadioSynth(nxt);
    el('btn-radio').classList.toggle('active', nxt > 0);
  });
  el('btn-pause').addEventListener('click', () => togglePause(!state.paused));
  el('btn-pause-x').addEventListener('click', () => togglePause(false));
  el('btn-resume').addEventListener('click', () => togglePause(false));
  el('btn-restart').addEventListener('click', () => launchWithLoader());
  el('btn-menu').addEventListener('click', showMenu);
  el('btn-retry').addEventListener('click', () => launchWithLoader());
  el('btn-finish-menu').addEventListener('click', showMenu);
  el('btn-next').addEventListener('click', () => {
    if (state.mode === 'sprint') state.stageIdx = (state.stageIdx + 1) % STAGES.length;
    launchWithLoader();
  });

  const bindTouch = (id, key) => {
    const n = el(id); if (!n) return;
    const on = (e) => { e.preventDefault(); touch[key] = true; };
    const off = (e) => { e.preventDefault(); touch[key] = false; };
    n.addEventListener('touchstart', on, { passive: false });
    n.addEventListener('touchend', off, { passive: false });
    n.addEventListener('touchcancel', off, { passive: false });
    n.addEventListener('mousedown', on); n.addEventListener('mouseup', off); n.addEventListener('mouseleave', off);
  };
  bindTouch('tc-left', 'left'); bindTouch('tc-right', 'right');
  bindTouch('tc-gas', 'gas'); bindTouch('tc-brake', 'brake'); bindTouch('tc-hb', 'hb');

  function cycleCam() {
    state.camMode = (state.camMode + 1) % 3;
    const labels = ['CHS', 'HOD', 'CKP'];
    el('btn-cam').textContent = labels[state.camMode];
    carBody.visible = state.camMode !== 2;
    cockpit.visible = state.camMode === 2;
  }
  function toggleWipers() {
    state.wipersOn = !state.wipersOn;
    el('btn-wipers').classList.toggle('active', state.wipersOn);
    el('opt-wipers').checked = state.wipersOn;
  }
  function toggleLights() {
    state.lightsOn = !state.lightsOn;
    el('btn-lights').classList.toggle('active', state.lightsOn);
    el('opt-lights').checked = state.lightsOn;
    applyLightsState();
  }
  function togglePause(p) {
    if (!state.running || state.finished) return;
    state.paused = p;
    el('pause-screen').classList.toggle('hidden', !p);
  }
  function showMenu() {
    state.running = false; state.paused = false; state.finished = false;
    el('menu-screen').classList.remove('hidden');
    el('hud').classList.add('hidden');
    el('pause-screen').classList.add('hidden');
    el('finish-screen').classList.add('hidden');
    wsCanvas.classList.add('hidden');
    carBody.visible = false; cockpit.visible = true;
  }

  function launchWithLoader() {
    initAudio();
    const cfg = state.mode === 'sprint'
      ? STAGES[state.stageIdx]
      : { id: 99, name: 'Endless Rally', length: 999999, seed: Math.floor(Math.random() * 99999) + 100, curveScale: 1.05, hillAmp: 2.5, iceFreq: 0.22, fogDensity: 0.0092, snowIntensity: 1.35 };
    el('menu-screen').classList.add('hidden');
    el('pause-screen').classList.add('hidden');
    el('finish-screen').classList.add('hidden');
    el('loading-stage').textContent = cfg.name;
    el('loading-fill').style.width = '15%';
    el('loading-screen').classList.remove('hidden');

    setTimeout(() => {
      el('loading-fill').style.width = '68%';
      scene.fog.density = cfg.fogDensity;
      clearRoad(); resetRoad(cfg); buildCar(CARS[state.carIdx]); updateRoadWindow(0);
    }, 80);

    setTimeout(() => {
      el('loading-fill').style.width = '100%';
      startSession(cfg);
      el('loading-screen').classList.add('hidden');
    }, 340);
  }

  function startSession(cfg) {
    state.running = true; state.paused = false; state.finished = false;
    state.engineStarted = false; state.cranking = 0;
    state.timer = 0; state.dist = 0; state.score = 0;
    state.driftBank = 0; state.driftDist = 0; state.driftMult = 1; state.driftComboTimer = 0;
    state.spinToastTimer = 0; state.topSpeedKmh = 0;
    state.s = 2; state.lat = 0; state.speed = 0; state.slip = 0; state.steer = 0;
    state.gear = 1; state.rpm = 0; state.boost = 0; state.shake = 0;
    const r = sampleRoad(state.s);
    state.heading = r.yaw; state.velAngle = r.yaw; state.lastY = r.y;

    carBody.visible = state.camMode !== 2;
    cockpit.visible = state.camMode === 2;
    el('btn-cam').textContent = ['CHS', 'HOD', 'CKP'][state.camMode];
    el('pause-title').textContent = cfg.name;
    el('hud-car-tag').textContent = CARS[state.carIdx].short;
    el('hud-dist-total').textContent = state.mode === 'sprint' ? `/ ${cfg.length} m` : 'ENDLESS';
    el('hud').classList.remove('hidden');
    el('engine-prompt').classList.remove('hidden');
  }

  function finishSession() {
    state.finished = true; state.running = false;
    state.score += Math.floor(state.driftBank * state.driftMult);
    playChime(523, 0.14); setTimeout(() => playChime(659, 0.14), 120); setTimeout(() => playChime(784, 0.25), 240);
    const rec = loadRecords();
    let medal = 'STAGE CLEARED';
    if (state.mode === 'sprint') {
      const k = `s_${activeStage.id}`;
      const best = !rec[k] || state.timer < rec[k];
      if (best) { rec[k] = state.timer; saveRecords(rec); }
      if (state.timer <= activeStage.gold) medal = best ? '★ GOLD MEDAL · NEW RECORD' : '★ GOLD MEDAL';
      else if (state.timer <= activeStage.silver) medal = best ? '◆ SILVER MEDAL · NEW RECORD' : '◆ SILVER MEDAL';
      else medal = best ? '● FINISHED · NEW RECORD' : '● FINISHED';
      el('btn-next').classList.remove('hidden');
    } else {
      if (state.dist > (rec.end_dist || 0)) rec.end_dist = state.dist;
      if (state.score > (rec.end_score || 0)) rec.end_score = state.score;
      saveRecords(rec);
      el('btn-next').classList.add('hidden');
    }
    el('finish-title').textContent = activeStage.name;
    el('finish-time').textContent = fmtTime(state.timer);
    el('finish-score').textContent = String(Math.floor(state.score));
    el('finish-top').textContent = `${Math.floor(state.topSpeedKmh)} km/h`;
    el('finish-dist').textContent = `${Math.floor(state.dist)} m`;
    el('finish-medal').textContent = medal;
    el('finish-screen').classList.remove('hidden');
  }

  // Keyboard
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    if (e.code === 'KeyC') cycleCam();
    if (e.code === 'KeyV') toggleWipers();
    if (e.code === 'KeyL') toggleLights();
    if (e.code === 'KeyR' && state.running && !state.paused) {
      const r = sampleRoad(state.s);
      state.lat = 0; state.heading = r.yaw; state.velAngle = r.yaw; state.slip = 0; state.speed *= 0.25;
    }
    if (e.code === 'KeyE' && state.gearbox === 'manual' && state.gear < 6) state.gear++;
    if (e.code === 'KeyQ' && state.gearbox === 'manual' && state.gear > 1) state.gear--;
    if (e.code === 'Escape') togglePause(!state.paused);
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    resizeWindshield();
  });

  // ---------------------------------------------------------------------------
  // PHYSICS LOOP
  // ---------------------------------------------------------------------------
  let lastT = performance.now();
  let fpsFrames = 0, fpsTimer = 0;

  function stepPhysics(dt) {
    const car = CARS[state.carIdx];
    const throttle = (keys['KeyW'] || keys['ArrowUp'] || touch.gas) ? 1 : 0;
    const brake = (keys['KeyS'] || keys['ArrowDown'] || touch.brake) ? 1 : 0;
    const steerIn = ((keys['KeyA'] || keys['ArrowLeft'] || touch.left) ? 1 : 0) - ((keys['KeyD'] || keys['ArrowRight'] || touch.right) ? 1 : 0);
    const hb = (keys['Space'] || touch.hb) ? 1 : 0;

    // Engine Ignition / Cranking Start
    if (!state.engineStarted) {
      if (throttle) {
        state.cranking += dt;
        state.rpm = Math.min(0.65, state.cranking * 0.9);
        if (state.cranking > 0.55) {
          state.engineStarted = true;
          state.cranking = 0;
          state.rpm = 0.28;
          el('engine-prompt').classList.add('hidden');
          playChime(320, 0.08);
        }
      } else {
        state.cranking = Math.max(0, state.cranking - dt * 1.5);
        state.rpm = Math.max(0, state.rpm - dt * 1.4);
      }
      updateDashCluster();
      updateAudio(throttle);
      return;
    }

    state.timer += dt;

    const road = sampleRoad(state.s);
    const offRoad = Math.abs(state.lat) > ROAD_HALF_WIDTH - 0.55;
    let grip = car.grip, drag = 0;
    if (offRoad) { state.surface = 'POWDER'; grip *= 0.62; drag = 1.9; }
    else if (road.ice) { state.surface = 'ICE'; grip *= 0.52; }
    else { state.surface = 'SNOW'; }

    state.steer += (steerIn - state.steer) * Math.min(1, dt * 8.5);
    const speedRatio = Math.min(1, Math.abs(state.speed) / car.topSpeed);
    let force = 0;
    if (throttle) force = car.accel * (1 - speedRatio * 0.66) * (offRoad ? 0.72 : 1.0);
    if (brake) force -= state.speed > 1.5 ? 28.0 : 12.0;
    if (hb) force -= Math.sign(state.speed) * Math.min(Math.abs(state.speed) * 2.2, 16.0);

    state.speed += (force - state.speed * (0.28 + Math.abs(state.speed) * 0.008 + drag)) * dt;
    state.speed = Math.max(-14, Math.min(car.topSpeed * 1.08, state.speed));

    const steerScale = Math.min(1, Math.abs(state.speed) / 8.5) * Math.sign(state.speed || 1);
    const yawRate = state.steer * car.turnRate * steerScale * (hb ? 1.65 : 1.0) * (throttle && Math.abs(state.steer) > 0.35 && state.speed > 16 ? 1.24 : 1.0);
    state.heading += yawRate * dt;

    const align = (hb ? car.driftGrip * 0.45 : (Math.abs(state.slip) > 0.2 ? car.driftGrip : grip)) * 3.8;
    const diff = Math.atan2(Math.sin(state.heading - state.velAngle), Math.cos(state.heading - state.velAngle));
    state.velAngle += diff * Math.min(1, align * dt);
    state.slip = Math.atan2(Math.sin(state.heading - state.velAngle), Math.cos(state.heading - state.velAngle));

    const rd = state.velAngle - road.yaw;
    state.s = Math.max(0, state.s + Math.max(-6 * dt, Math.cos(rd) * state.speed * dt));
    state.lat += -Math.sin(rd) * state.speed * dt;
    state.dist = Math.max(state.dist, state.s);

    // Snowbank collision
    const maxLat = ROAD_HALF_WIDTH + 0.65;
    if (Math.abs(state.lat) > maxLat) {
      state.lat = Math.sign(state.lat) * maxLat;
      if (Math.abs(state.speed) > 9) {
        playThud(Math.min(1, Math.abs(state.speed) / 40));
        state.shake = Math.min(0.45, Math.abs(state.speed) * 0.0085) * state.shakeMult;
        state.impactFlash = 0.28;
      }
      state.speed *= 0.72;
      const nd = Math.atan2(Math.sin(road.yaw - state.heading), Math.cos(road.yaw - state.heading));
      state.heading += nd * 0.34;
      state.velAngle = state.heading;
      if (state.driftBank > 15) {
        state.spinToastTimer = 1.6;
        state.driftBank = 0; state.driftDist = 0; state.driftMult = 1;
      }
    }

    // Drift tracking & spin penalty
    const slipDeg = Math.abs(state.slip) * 57.2958;
    if (slipDeg > 74 && state.speed > 10 && state.driftBank > 15) {
      state.spinToastTimer = 1.7;
      state.driftBank = 0; state.driftDist = 0; state.driftMult = 1;
    } else if (slipDeg > 11 && state.speed > 11) {
      state.driftBank += slipDeg * state.speed * 0.38 * dt;
      state.driftDist += state.speed * dt;
      state.driftComboTimer = 1.35;
      state.driftMult = Math.min(6, 1 + Math.floor(state.driftBank / 340));
    } else if (state.driftComboTimer > 0) {
      state.driftComboTimer -= dt;
      if (state.driftComboTimer <= 0 && state.driftBank > 10) {
        state.score += Math.floor(state.driftBank * state.driftMult);
        state.driftBank = 0; state.driftDist = 0; state.driftMult = 1;
      }
    }
    if (state.spinToastTimer > 0) state.spinToastTimer -= dt;

    // Gears & RPM
    const kmh = Math.abs(state.speed) * 3.6;
    if (kmh > state.topSpeedKmh) state.topSpeedKmh = kmh;
    const thr = [0, 42, 78, 118, 158, 198];
    if (state.gearbox === 'auto') {
      let g = 1;
      for (let i = 1; i < thr.length; i++) if (kmh >= thr[i]) g = i + 1;
      state.gear = Math.min(6, g);
    }
    const gMin = thr[state.gear - 1] || 0, gMax = thr[state.gear] || 240;
    const tRpm = Math.max(0.14, Math.min(0.98, 0.2 + ((kmh - gMin) / Math.max(20, gMax - gMin)) * 0.74));
    state.rpm += (tRpm - state.rpm) * Math.min(1, dt * 9);

    // 3D Car Transform
    const nr = sampleRoad(state.s);
    const dy = nr.y - state.lastY;
    state.lastY = nr.y;
    state.slopePitch += (Math.max(-0.08, Math.min(0.08, -dy * 1.4)) - state.slopePitch) * Math.min(1, dt * 7);
    const cx = nr.x + Math.cos(nr.yaw) * state.lat;
    const cz = nr.z - Math.sin(nr.yaw) * state.lat;
    carRoot.position.set(cx, nr.y + 0.04, cz);
    carRoot.rotation.set(state.slopePitch, state.heading, 0);

    carBody.rotation.z = Math.max(-0.08, Math.min(0.08, -state.slip * 0.14));
    if (steerWheelGrp) steerWheelGrp.rotation.z = state.steer * 1.15;
    if (brakeMat) brakeMat.color.setHex((brake || hb) ? 0xff2222 : 0x7a1616);

    // Hanging pine air freshener physics
    const latG = Math.max(-0.6, Math.min(0.6, state.slip * 0.8 + state.steer * (kmh / 180) * 0.4));
    state.freshenerVel += (-latG - state.freshenerAngle * 14 - state.freshenerVel * 2.8) * dt;
    state.freshenerAngle += state.freshenerVel * dt;
    if (freshenerPivot) freshenerPivot.rotation.z = state.freshenerAngle;

    for (const w of wheelMeshes) {
      w.t.rotation.x += (state.speed / 0.34) * dt;
      w.r.rotation.x += (state.speed / 0.34) * dt;
      if (w.front) w.p.rotation.y = state.steer * 0.42;
    }

    if (state.mode === 'sprint' && state.s >= activeStage.length) finishSession();

    updateDashCluster();
    updateAudio(throttle);
    updateRoadWindow(state.s);
    updateHUD(kmh, slipDeg);
  }

  function updateHUD(kmh, slipDeg) {
    el('hud-timer').textContent = fmtTime(state.timer);
    el('hud-dist').textContent = String(Math.floor(state.dist));
    el('hud-score').textContent = `${Math.floor(state.score)} points`;
    el('hud-speed').textContent = String(Math.floor(kmh));
    el('hud-gear').textContent = state.speed < -0.5 ? 'R' : String(state.gear);
    el('hud-rpm-bar').style.width = `${Math.floor(state.rpm * 100)}%`;
    el('hud-surface').textContent = state.surface === 'ICE' ? 'BLACK ICE' : (state.surface === 'POWDER' ? 'DEEP POWDER' : 'PACKED SNOW');

    const dl = el('drift-live');
    if (state.driftBank > 12) {
      dl.classList.remove('hidden');
      el('dl-angle').textContent = `${Math.floor(slipDeg)}°`;
      el('dl-dist').textContent = `${state.driftDist.toFixed(1)} m`;
      el('dl-pts').textContent = `${Math.floor(state.driftBank)} × ${state.driftMult}`;
    } else {
      dl.classList.add('hidden');
    }

    el('spin-toast').classList.toggle('hidden', state.spinToastTimer <= 0);

    // Pace note
    let pk = 0;
    for (let d = 48; d <= 120; d += 12) {
      const n = sampleRoad(state.s + d);
      if (Math.abs(n.curv) > Math.abs(pk)) pk = n.curv;
    }
    const pn = el('pace-note');
    if (Math.abs(pk) > 0.011 && state.driftBank <= 12) {
      pn.classList.remove('hidden', 'easy', 'med', 'hard');
      const m = Math.abs(pk), left = pk > 0;
      let g = 5, cls = 'easy';
      if (m > 0.036) { g = 1; cls = 'hard'; }
      else if (m > 0.028) { g = 2; cls = 'hard'; }
      else if (m > 0.021) { g = 3; cls = 'med'; }
      else if (m > 0.015) { g = 4; cls = 'med'; }
      pn.classList.add(cls);
      el('pace-arrow').textContent = left ? '↰' : '↱';
      el('pace-grade').textContent = String(g);
      el('pace-dir').textContent = left ? 'LEFT' : 'RIGHT';
    } else {
      pn.classList.add('hidden');
    }
  }

  function updateSnow(dt) {
    stars.position.set(carRoot.position.x, 0, carRoot.position.z);
    const activeCount = state.gfx === 'smooth' ? 420 : (state.gfx === 'beautiful' ? MAX_SNOW : 760);
    snowGeo.setDrawRange(0, activeCount);
    const arr = snowGeo.attributes.position.array;
    const fall = 6.2 * activeStage.snowIntensity;
    for (let i = 0; i < activeCount; i++) {
      arr[i * 3 + 1] -= fall * dt;
      arr[i * 3] += Math.sin(performance.now() * 0.001 + i) * 1.1 * dt;
      if (arr[i * 3 + 1] < -2) {
        arr[i * 3] = carRoot.position.x + (Math.random() - 0.5) * 64;
        arr[i * 3 + 1] = carRoot.position.y + 16 + Math.random() * 14;
        arr[i * 3 + 2] = carRoot.position.z + (Math.random() - 0.5) * 64;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;
  }

  function updateCamera(dt) {
    if (!state.running && !state.finished) {
      // Live atmospheric cockpit idle behind steering wheel over glowing snow road
      const r = sampleRoad(8);
      carRoot.position.set(r.x, r.y + 0.04, r.z);
      carRoot.rotation.set(0, r.yaw, 0);
      carBody.visible = false; cockpit.visible = true;
      camera.fov = 68; camera.updateProjectionMatrix();
      camera.position.set(r.x - 0.28 * Math.cos(r.yaw), r.y + 1.18 + Math.sin(performance.now() * 0.0012) * 0.008, r.z + 0.28 * Math.sin(r.yaw));
      camera.lookAt(r.x + Math.sin(r.yaw) * 28, r.y + 0.96, r.z + Math.cos(r.yaw) * 28);
      updateDashCluster();
      return;
    }

    const sx = (Math.random() - 0.5) * state.shake;
    const sy = (Math.random() - 0.5) * state.shake;
    state.shake = Math.max(0, state.shake - dt * 1.8);
    if (state.impactFlash > 0) { state.impactFlash -= dt; el('fx-overlay').classList.add('impact'); }
    else el('fx-overlay').classList.remove('impact');

    const speedRatio = Math.min(1, Math.abs(state.speed) / 48);
    const tf = state.baseFov + speedRatio * state.speedFov;
    camera.fov += (tf - camera.fov) * Math.min(1, dt * 6);
    camera.updateProjectionMatrix();

    state.headTilt += (Math.max(-0.06, Math.min(0.06, state.slip * 0.065 * state.shakeMult)) - state.headTilt) * Math.min(1, dt * 6);

    if (state.camMode === 2) {
      // FIRST-PERSON COCKPIT with Seat & Lens offsets
      const fwdX = Math.sin(state.heading), fwdZ = Math.cos(state.heading);
      const rgtX = Math.cos(state.heading), rgtZ = -Math.sin(state.heading);
      const offSide = -0.28;
      const offFwd = 0.04 + state.seatZ;
      camera.position.set(
        carRoot.position.x + rgtX * offSide + fwdX * offFwd + sx * 0.3,
        carRoot.position.y + 1.15 + state.seatY + sy * 0.3,
        carRoot.position.z + rgtZ * offSide + fwdZ * offFwd
      );
      camera.lookAt(
        carRoot.position.x + fwdX * 26 + rgtX * (state.slip * 2.2),
        carRoot.position.y + 0.92 + state.seatY * 0.5,
        carRoot.position.z + fwdZ * 26 + rgtZ * (state.slip * 2.2)
      );
      camera.rotation.z += state.headTilt;
    } else if (state.camMode === 1) {
      camera.position.set(carRoot.position.x + Math.sin(state.heading) * 1.15 + sx * 0.4, carRoot.position.y + 1.38 + sy * 0.4, carRoot.position.z + Math.cos(state.heading) * 1.15);
      camera.lookAt(carRoot.position.x + Math.sin(state.heading) * 28, carRoot.position.y + 0.85, carRoot.position.z + Math.cos(state.heading) * 28);
    } else {
      const fy = state.velAngle * 0.55 + state.heading * 0.45;
      camera.position.lerp(new THREE.Vector3(carRoot.position.x - Math.sin(fy) * 7.2 + sx, carRoot.position.y + 3.0 + sy, carRoot.position.z - Math.cos(fy) * 7.2), Math.min(1, dt * 9));
      camera.lookAt(carRoot.position.x + Math.sin(state.heading) * 7, carRoot.position.y + 1.05, carRoot.position.z + Math.cos(state.heading) * 7);
    }
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;

    if (state.showFps) {
      fpsFrames++; fpsTimer += dt;
      if (fpsTimer >= 0.5) { el('hud-fps').textContent = `${Math.round(fpsFrames / fpsTimer)} FPS`; fpsFrames = 0; fpsTimer = 0; }
    }

    if (state.running && !state.paused) stepPhysics(dt);
    updateSnow(dt);
    updateWindshield(dt);
    updateCamera(dt);
    renderer.render(scene, camera);
  }

  // Boot
  resetRoad(STAGES[0]);
  updateRoadWindow(0);
  buildCar(CARS[0]);
  renderCarStrip();
  updateDashCluster();
  requestAnimationFrame(animate);
})();
