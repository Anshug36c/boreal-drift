(() => {
  'use strict';

  // ---------------------------------------------------------------------------
  // DATA: Cars & Stages (100% original specs & names)
  // ---------------------------------------------------------------------------
  const CARS = [
    {
      id: 'valkyrie30',
      name: 'Valkyrie 30',
      tag: 'RWD · 1989',
      desc: 'Featherweight classic coupé — razor-sharp flicks',
      color: 0xe6ecf2,
      accent: 0xe84d2a,
      bodyLen: 4.15,
      bodyWid: 1.76,
      roofH: 0.56,
      powerPct: 68,
      gripPct: 62,
      driftPct: 92,
      accel: 24.5,
      topSpeed: 54, // m/s (~194 km/h)
      grip: 0.86,
      driftGrip: 0.42,
      turnRate: 2.35,
      pitchBase: 62,
      cylinders: 4,
      turbo: false
    },
    {
      id: 'kestrel34',
      name: 'Kestrel 34',
      tag: 'RWD · 1992',
      desc: 'Long-wheelbase turbo saloon — smooth sustained slides',
      color: 0x3b4859,
      accent: 0xf59e0b,
      bodyLen: 4.55,
      bodyWid: 1.82,
      roofH: 0.58,
      powerPct: 80,
      gripPct: 70,
      driftPct: 88,
      accel: 27.0,
      topSpeed: 58,
      grip: 0.90,
      driftGrip: 0.45,
      turnRate: 2.15,
      pitchBase: 54,
      cylinders: 6,
      turbo: true
    },
    {
      id: 'tundra46',
      name: 'Tundra 46',
      tag: 'RWD · 2001',
      desc: 'High-rev track chassis — aggressive corner entry',
      color: 0xb82924,
      accent: 0xf8fafc,
      bodyLen: 4.42,
      bodyWid: 1.86,
      roofH: 0.54,
      powerPct: 88,
      gripPct: 78,
      driftPct: 82,
      accel: 29.2,
      topSpeed: 62,
      grip: 0.96,
      driftGrip: 0.48,
      turnRate: 2.28,
      pitchBase: 66,
      cylinders: 6,
      turbo: false
    },
    {
      id: 'nordic39',
      name: 'Nordic V8',
      tag: 'RWD · 1998',
      desc: 'Heavy touring torque monster — effortless snow arcs',
      color: 0x1e4068,
      accent: 0x60c5ff,
      bodyLen: 4.68,
      bodyWid: 1.88,
      roofH: 0.57,
      powerPct: 92,
      gripPct: 74,
      driftPct: 90,
      accel: 30.0,
      topSpeed: 63,
      grip: 0.92,
      driftGrip: 0.44,
      turnRate: 2.02,
      pitchBase: 44,
      cylinders: 8,
      turbo: false
    },
    {
      id: 'borealrs',
      name: 'Boreal RS',
      tag: 'AWD · 2004',
      desc: 'Homologation ice rocket — brutal acceleration & grip',
      color: 0x94a3b8,
      accent: 0x38bdf8,
      bodyLen: 4.30,
      bodyWid: 1.88,
      roofH: 0.55,
      powerPct: 96,
      gripPct: 95,
      driftPct: 78,
      accel: 32.5,
      topSpeed: 65,
      grip: 1.08,
      driftGrip: 0.56,
      turnRate: 2.38,
      pitchBase: 58,
      cylinders: 4,
      turbo: true
    }
  ];

  const STAGES = [
    {
      id: 0,
      name: 'Pine Valley',
      length: 2200,
      seed: 1047,
      curveScale: 0.92,
      iceFreq: 0.14,
      fogDensity: 0.0082,
      snowIntensity: 1.0,
      goldTime: 66,
      silverTime: 82
    },
    {
      id: 1,
      name: 'Black Ice Ridge',
      length: 2600,
      seed: 3391,
      curveScale: 1.18,
      iceFreq: 0.30,
      fogDensity: 0.0096,
      snowIntensity: 1.35,
      goldTime: 78,
      silverTime: 96
    },
    {
      id: 2,
      name: 'Aurora Pass',
      length: 3000,
      seed: 8821,
      curveScale: 1.34,
      iceFreq: 0.24,
      fogDensity: 0.0112,
      snowIntensity: 1.75,
      goldTime: 92,
      silverTime: 112
    }
  ];

  const ROAD_HALF_WIDTH = 6.2;
  const SEG_LEN = 6.0;
  const VISIBLE_BEHIND = 18;
  const VISIBLE_AHEAD = 86;

  // ---------------------------------------------------------------------------
  // STATE
  // ---------------------------------------------------------------------------
  const state = {
    mode: 'sprint',
    stageIdx: 0,
    carIdx: 0,
    camMode: 0, // 0: chase, 1: hood, 2: cockpit
    lightsOn: true,
    muted: false,
    running: false,
    paused: false,
    finished: false,
    countdown: 0,
    timer: 0,
    dist: 0,
    score: 0,
    driftBank: 0,
    driftMult: 1,
    driftComboTimer: 0,
    topSpeedKmh: 0,
    surface: 'SNOW',
    // Vehicle physics in road-relative + world coordinates
    s: 0,         // distance along spline
    lat: 0,       // lateral offset from centerline
    vx: 0,        // world-ish velocity
    vz: 0,
    speed: 0,     // forward speed (m/s)
    heading: 0,   // yaw in radians relative to world
    velAngle: 0,  // direction of travel
    slip: 0,      // drift slip angle (rad)
    angVel: 0,
    steer: 0,
    gear: 1,
    rpm: 0.15,
    boost: 0,
    prevThrottle: 0,
    shake: 0,
    impactFlash: 0
  };

  const keys = {};
  const touch = { left: false, right: false, gas: false, brake: false, hb: false };

  // ---------------------------------------------------------------------------
  // STORAGE HELPERS
  // ---------------------------------------------------------------------------
  const STORAGE_KEY = 'boreal_drift_records_v1';
  function loadRecords() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }
  function saveRecords(rec) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rec));
    } catch {}
  }

  function formatTime(t) {
    const mins = Math.floor(t / 60);
    const secs = Math.floor(t % 60);
    const cs = Math.floor((t - Math.floor(t)) * 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  }

  // ---------------------------------------------------------------------------
  // DETERMINISTIC PRNG & ROAD GENERATOR
  // ---------------------------------------------------------------------------
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Each node stores { x, y, z, yaw, curv, ice, s }
  let roadNodes = [];
  let roadRng = mulberry32(1047);
  let targetCurv = 0;
  let currentCurv = 0;
  let curvHold = 0;
  let hillPhase = 0;
  let activeStageCfg = STAGES[0];

  function resetRoadGenerator(stageCfg) {
    activeStageCfg = stageCfg;
    roadRng = mulberry32(stageCfg.seed);
    roadNodes = [{ x: 0, y: 0, z: 0, yaw: 0, curv: 0, ice: false, s: 0 }];
    targetCurv = 0;
    currentCurv = 0;
    curvHold = 16; // straight launch
    hillPhase = 0;
    extendRoadTo(VISIBLE_AHEAD + 40);
  }

  function extendRoadTo(nodeCountTarget) {
    while (roadNodes.length < nodeCountTarget) {
      const prev = roadNodes[roadNodes.length - 1];
      const idx = roadNodes.length;
      const distProgress = prev.s;

      if (curvHold <= 0) {
        const diffBoost = state.mode === 'endless' ? Math.min(0.65, distProgress / 6500) : 0;
        const r = roadRng();
        if (r < 0.24) {
          targetCurv = 0;
          curvHold = Math.floor(8 + roadRng() * 14);
        } else {
          const sign = roadRng() < 0.5 ? -1 : 1;
          const mag = (0.010 + Math.pow(roadRng(), 1.35) * 0.036) * (activeStageCfg.curveScale + diffBoost);
          targetCurv = sign * mag;
          curvHold = Math.floor(10 + roadRng() * 18);
        }
      } else {
        curvHold--;
      }

      currentCurv += (targetCurv - currentCurv) * 0.14;
      const newYaw = prev.yaw + currentCurv * SEG_LEN;
      const nx = prev.x + Math.sin(newYaw) * SEG_LEN;
      const nz = prev.z + Math.cos(newYaw) * SEG_LEN;
      hillPhase += 0.055;
      const ny = Math.sin(hillPhase * 0.7) * 2.2 + Math.cos(hillPhase * 0.31) * 1.6;
      const ice = idx > 22 && (Math.sin(idx * 0.23 + activeStageCfg.seed * 0.01) > (1 - activeStageCfg.iceFreq * 2.1));

      roadNodes.push({
        x: nx,
        y: ny,
        z: nz,
        yaw: newYaw,
        curv: currentCurv,
        ice,
        s: prev.s + SEG_LEN
      });
    }
  }

  function sampleRoad(s) {
    const clampedS = Math.max(0, s);
    const fi = clampedS / SEG_LEN;
    const i0 = Math.floor(fi);
    if (i0 + 4 > roadNodes.length) {
      extendRoadTo(i0 + VISIBLE_AHEAD + 40);
    }
    const i1 = Math.min(roadNodes.length - 1, i0 + 1);
    const t = fi - i0;
    const a = roadNodes[i0];
    const b = roadNodes[i1];
    const yawDiff = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw));
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
      yaw: a.yaw + yawDiff * t,
      curv: a.curv + (b.curv - a.curv) * t,
      ice: a.ice,
      idx: i0
    };
  }

  // ---------------------------------------------------------------------------
  // PROCEDURAL AUDIO (Web Audio API)
  // ---------------------------------------------------------------------------
  const audio = {
    ctx: null,
    master: null,
    engOsc1: null,
    engOsc2: null,
    engGain: null,
    engFilter: null,
    skidGain: null,
    skidFilter: null,
    windGain: null,
    ready: false
  };

  function initAudio() {
    if (audio.ready) {
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = state.muted ? 0 : 0.42;
      master.connect(ctx.destination);

      // Engine
      const engFilter = ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 320;
      const engGain = ctx.createGain();
      engGain.gain.value = 0.0;

      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth';
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc1.connect(engFilter);
      osc2.connect(engFilter);
      engFilter.connect(engGain);
      engGain.connect(master);
      osc1.start();
      osc2.start();

      // Noise buffer for snow skid & wind
      const bufLen = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

      const skidSrc = ctx.createBufferSource();
      skidSrc.buffer = noiseBuf;
      skidSrc.loop = true;
      const skidFilter = ctx.createBiquadFilter();
      skidFilter.type = 'bandpass';
      skidFilter.frequency.value = 950;
      skidFilter.Q.value = 1.4;
      const skidGain = ctx.createGain();
      skidGain.gain.value = 0;
      skidSrc.connect(skidFilter);
      skidFilter.connect(skidGain);
      skidGain.connect(master);
      skidSrc.start();

      const windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuf;
      windSrc.loop = true;
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'lowpass';
      windFilter.frequency.value = 260;
      const windGain = ctx.createGain();
      windGain.gain.value = 0.04;
      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSrc.start();

      audio.ctx = ctx;
      audio.master = master;
      audio.engOsc1 = osc1;
      audio.engOsc2 = osc2;
      audio.engGain = engGain;
      audio.engFilter = engFilter;
      audio.skidGain = skidGain;
      audio.skidFilter = skidFilter;
      audio.windGain = windGain;
      audio.ready = true;
    } catch {}
  }

  function updateAudio(throttle) {
    if (!audio.ready) return;
    const car = CARS[state.carIdx];
    const now = audio.ctx.currentTime;
    audio.master.gain.setTargetAtTime(state.muted ? 0 : (state.paused ? 0.1 : 0.42), now, 0.06);

    if (!state.running) {
      audio.engGain.gain.setTargetAtTime(0.03, now, 0.1);
      audio.engOsc1.frequency.setTargetAtTime(car.pitchBase, now, 0.08);
      audio.engOsc2.frequency.setTargetAtTime(car.pitchBase * 0.5, now, 0.08);
      audio.skidGain.gain.setTargetAtTime(0, now, 0.08);
      audio.windGain.gain.setTargetAtTime(0.05, now, 0.15);
      return;
    }

    const freq = car.pitchBase + state.rpm * (car.pitchBase * 2.45);
    audio.engOsc1.frequency.setTargetAtTime(freq, now, 0.04);
    audio.engOsc2.frequency.setTargetAtTime(freq * (car.cylinders === 8 ? 0.5 : 1.5), now, 0.04);
    audio.engFilter.frequency.setTargetAtTime(240 + state.rpm * 780 + throttle * 320, now, 0.05);
    audio.engGain.gain.setTargetAtTime(0.08 + throttle * 0.13 + state.rpm * 0.05, now, 0.05);

    const slipMag = Math.min(1, Math.abs(state.slip) * 1.8) * Math.min(1, state.speed / 12);
    audio.skidGain.gain.setTargetAtTime(slipMag * (state.surface === 'ICE' ? 0.24 : 0.18), now, 0.05);
    audio.skidFilter.frequency.setTargetAtTime(state.surface === 'ICE' ? 1450 : 720, now, 0.06);
    audio.windGain.gain.setTargetAtTime(0.03 + Math.min(0.18, (state.speed / 65) * 0.15), now, 0.1);
  }

  function playThud(strength = 0.6) {
    if (!audio.ready || state.muted) return;
    const now = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const g = audio.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.18);
    g.gain.setValueAtTime(Math.min(0.35, strength * 0.35), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(audio.master);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  function playChime(freq = 660, dur = 0.12) {
    if (!audio.ready || state.muted) return;
    const now = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const g = audio.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(audio.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  // ---------------------------------------------------------------------------
  // THREE.JS SCENE SETUP
  // ---------------------------------------------------------------------------
  const canvas = document.getElementById('game-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = false; // Crisp high FPS across laptops & phones
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060b12);
  scene.fog = new THREE.FogExp2(0x08101c, 0.0082);

  const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.15, 420);

  // Ambient + Moon directional light
  const hemiLight = new THREE.HemisphereLight(0x4b6e9c, 0x162230, 0.85);
  scene.add(hemiLight);

  const moonLight = new THREE.DirectionalLight(0xaad2ff, 0.65);
  moonLight.position.set(40, 90, -60);
  scene.add(moonLight);

  // Night Sky: Stars + Aurora Ribbon
  const starGeo = new THREE.BufferGeometry();
  const starCount = 700;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44 + 0.06;
    const r = 290;
    starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xe6f2ff, size: 1.4, sizeAttenuation: true, fog: false });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Aurora Borealis plane curving high in sky
  function makeAuroraTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, 'rgba(30,220,160,0)');
    grad.addColorStop(0.55, 'rgba(42,230,175,0.28)');
    grad.addColorStop(0.8, 'rgba(82,190,255,0.20)');
    grad.addColorStop(1, 'rgba(30,220,160,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 40; i++) {
      const x = Math.random() * 512;
      const w = 10 + Math.random() * 26;
      const rg = g.createLinearGradient(x, 0, x + w, 0);
      rg.addColorStop(0, 'rgba(110,255,210,0)');
      rg.addColorStop(0.5, `rgba(110,255,210,${0.08 + Math.random() * 0.14})`);
      rg.addColorStop(1, 'rgba(110,255,210,0)');
      g.fillStyle = rg;
      g.fillRect(x, 0, w, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }
  const auroraTex = makeAuroraTexture();
  const auroraMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 58),
    new THREE.MeshBasicMaterial({ map: auroraTex, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })
  );
  auroraMesh.position.set(0, 92, 190);
  scene.add(auroraMesh);

  // Procedural Snow Road Texture
  function makeRoadTexture(isIce) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = isIce ? '#26384d' : '#4a5a6d';
    g.fillRect(0, 0, 512, 512);

    // Packed snow grain
    for (let i = 0; i < 4500; i++) {
      const v = isIce ? 60 + Math.random() * 75 : 130 + Math.random() * 105;
      g.fillStyle = `rgba(${v},${v + 8},${v + 18},${isIce ? 0.16 : 0.24})`;
      g.fillRect(Math.random() * 512, Math.random() * 512, 3, 4);
    }

    // Dual tire ruts
    g.fillStyle = isIce ? 'rgba(18,28,42,0.55)' : 'rgba(42,52,66,0.42)';
    g.fillRect(118, 0, 74, 512);
    g.fillRect(320, 0, 74, 512);

    // Bright icy specular sheen lines on ice patches
    if (isIce) {
      g.strokeStyle = 'rgba(170,220,255,0.28)';
      g.lineWidth = 3;
      for (let i = 0; i < 12; i++) {
        const sx = Math.random() * 512;
        g.beginPath();
        g.moveTo(sx, 0);
        g.lineTo(sx + (Math.random() - 0.5) * 40, 512);
        g.stroke();
      }
    }

    // White powder edges
    const leftGrad = g.createLinearGradient(0, 0, 58, 0);
    leftGrad.addColorStop(0, 'rgba(218,230,242,0.92)');
    leftGrad.addColorStop(1, 'rgba(218,230,242,0)');
    g.fillStyle = leftGrad;
    g.fillRect(0, 0, 58, 512);

    const rightGrad = g.createLinearGradient(512, 0, 454, 0);
    rightGrad.addColorStop(0, 'rgba(218,230,242,0.92)');
    rightGrad.addColorStop(1, 'rgba(218,230,242,0)');
    g.fillStyle = rightGrad;
    g.fillRect(454, 0, 58, 512);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  const roadSnowMat = new THREE.MeshStandardMaterial({
    map: makeRoadTexture(false),
    roughness: 0.78,
    metalness: 0.08
  });
  const roadIceMat = new THREE.MeshStandardMaterial({
    map: makeRoadTexture(true),
    roughness: 0.22,
    metalness: 0.45
  });
  const bankMat = new THREE.MeshStandardMaterial({ color: 0xb9cce0, roughness: 0.92, metalness: 0.02 });
  const stakeMat = new THREE.MeshBasicMaterial({ color: 0xff6a3d });
  const chevronMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const finishMat = new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide });

  // Dynamic Segment Pool
  const segmentPool = new Map();
  const roadGroup = new THREE.Group();
  scene.add(roadGroup);

  // Reusable geometries for trees & stakes
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 2.2, 5);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2f251e, roughness: 0.95 });
  const foliageGeo1 = new THREE.ConeGeometry(1.9, 4.2, 6);
  const foliageGeo2 = new THREE.ConeGeometry(1.35, 3.4, 6);
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x163129, roughness: 0.9 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xd9e6f2, roughness: 0.85 });
  const snowCapGeo = new THREE.ConeGeometry(1.42, 1.4, 6);
  const stakeGeo = new THREE.BoxGeometry(0.14, 1.15, 0.14);
  const chevronGeo = new THREE.BoxGeometry(0.9, 0.55, 0.08);

  function createPineTree(seedVal) {
    const g = new THREE.Group();
    const scale = 0.82 + (seedVal % 100) / 160;
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 1.1;
    const f1 = new THREE.Mesh(foliageGeo1, foliageMat);
    f1.position.y = 3.6;
    const f2 = new THREE.Mesh(foliageGeo2, foliageMat);
    f2.position.y = 5.6;
    const cap = new THREE.Mesh(snowCapGeo, snowCapMat);
    cap.position.y = 6.7;
    g.add(trunk, f1, f2, cap);
    g.scale.setScalar(scale);
    return g;
  }

  function buildRoadSegmentMesh(idx) {
    const a = roadNodes[idx];
    const b = roadNodes[idx + 1];
    if (!a || !b) return null;

    const grp = new THREE.Group();
    const segRng = mulberry32(idx * 7919 + activeStageCfg.seed);

    const axL = a.x - Math.cos(a.yaw) * ROAD_HALF_WIDTH;
    const azL = a.z + Math.sin(a.yaw) * ROAD_HALF_WIDTH;
    const axR = a.x + Math.cos(a.yaw) * ROAD_HALF_WIDTH;
    const azR = a.z - Math.sin(a.yaw) * ROAD_HALF_WIDTH;

    const bxL = b.x - Math.cos(b.yaw) * ROAD_HALF_WIDTH;
    const bzL = b.z + Math.sin(b.yaw) * ROAD_HALF_WIDTH;
    const bxR = b.x + Math.cos(b.yaw) * ROAD_HALF_WIDTH;
    const bzR = b.z - Math.sin(b.yaw) * ROAD_HALF_WIDTH;

    // Road quad
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      axL, a.y, azL,  axR, a.y, azR,  bxR, b.y, bzR,
      axL, a.y, azL,  bxR, b.y, bzR,  bxL, b.y, bzL
    ], 3));
    rGeo.setAttribute('uv', new THREE.Float32BufferAttribute([
      0, 0,  1, 0,  1, 1,
      0, 0,  1, 1,  0, 1
    ], 2));
    rGeo.computeVertexNormals();
    const roadMesh = new THREE.Mesh(rGeo, a.ice ? roadIceMat : roadSnowMat);
    grp.add(roadMesh);

    // Wide snow ground/banks sloping up at edges
    const bankOuter = ROAD_HALF_WIDTH + 22;
    const bankHeight = 1.65;
    const alO = a.x - Math.cos(a.yaw) * bankOuter;
    const azlO = a.z + Math.sin(a.yaw) * bankOuter;
    const arO = a.x + Math.cos(a.yaw) * bankOuter;
    const azrO = a.z - Math.sin(a.yaw) * bankOuter;

    const blO = b.x - Math.cos(b.yaw) * bankOuter;
    const bzlO = b.z + Math.sin(b.yaw) * bankOuter;
    const brO = b.x + Math.cos(b.yaw) * bankOuter;
    const bzrO = b.z - Math.sin(b.yaw) * bankOuter;

    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.Float32BufferAttribute([
      alO, a.y + bankHeight, azlO,  axL, a.y - 0.05, azL,  bxL, b.y - 0.05, bzL,
      alO, a.y + bankHeight, azlO,  bxL, b.y - 0.05, bzL,  blO, b.y + bankHeight, bzlO,
      axR, a.y - 0.05, azR,  arO, a.y + bankHeight, azrO,  brO, b.y + bankHeight, bzrO,
      axR, a.y - 0.05, azR,  brO, b.y + bankHeight, bzrO,  bxR, b.y - 0.05, bzR
    ], 3));
    bGeo.computeVertexNormals();
    grp.add(new THREE.Mesh(bGeo, bankMat));

    // Reflective orange rally stakes on both shoulders
    if (idx % 3 === 0) {
      const sL = new THREE.Mesh(stakeGeo, stakeMat);
      sL.position.set(axL - Math.cos(a.yaw) * 0.45, a.y + 0.55, azL + Math.sin(a.yaw) * 0.45);
      const sR = new THREE.Mesh(stakeGeo, stakeMat);
      sR.position.set(axR + Math.cos(a.yaw) * 0.45, a.y + 0.55, azR - Math.sin(a.yaw) * 0.45);
      grp.add(sL, sR);
    }

    // Yellow corner chevron markers on sharper bends
    if (Math.abs(a.curv) > 0.021 && idx % 2 === 0) {
      const outerIsLeft = a.curv > 0;
      const cx = outerIsLeft ? axL - Math.cos(a.yaw) * 0.7 : axR + Math.cos(a.yaw) * 0.7;
      const cz = outerIsLeft ? azL + Math.sin(a.yaw) * 0.7 : azR - Math.sin(a.yaw) * 0.7;
      const chev = new THREE.Mesh(chevronGeo, chevronMat);
      chev.position.set(cx, a.y + 1.15, cz);
      chev.rotation.y = a.yaw;
      grp.add(chev);
    }

    // Pine trees lining the valley
    const treeCount = 2;
    for (let t = 0; t < treeCount; t++) {
      const side = t === 0 ? -1 : 1;
      const off = ROAD_HALF_WIDTH + 3.2 + segRng() * 14.5;
      const tx = a.x + side * Math.cos(a.yaw) * off;
      const tz = a.z - side * Math.sin(a.yaw) * off;
      const ty = a.y + Math.min(bankHeight, (off - ROAD_HALF_WIDTH) * 0.08) - 0.15;
      const tree = createPineTree(Math.floor(segRng() * 1000));
      tree.position.set(tx, ty, tz);
      tree.rotation.y = segRng() * Math.PI * 2;
      grp.add(tree);
    }

    // Sprint Finish Arch
    if (state.mode === 'sprint' && Math.abs(a.s - activeStageCfg.length) < SEG_LEN * 0.55) {
      const arch = new THREE.Group();
      const postGeo = new THREE.BoxGeometry(0.45, 5.2, 0.45);
      const pL = new THREE.Mesh(postGeo, finishMat);
      pL.position.set(-ROAD_HALF_WIDTH - 0.2, 2.6, 0);
      const pR = new THREE.Mesh(postGeo, finishMat);
      pR.position.set(ROAD_HALF_WIDTH + 0.2, 2.6, 0);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(ROAD_HALF_WIDTH * 2 + 0.9, 1.1, 0.35), finishMat);
      bar.position.set(0, 5.1, 0);
      arch.add(pL, pR, bar);
      arch.position.set(a.x, a.y, a.z);
      arch.rotation.y = a.yaw;
      grp.add(arch);
    }

    return grp;
  }

  function clearRoadMeshes() {
    for (const grp of segmentPool.values()) {
      roadGroup.remove(grp);
    }
    segmentPool.clear();
  }

  function updateRoadWindow(centerS) {
    const cIdx = Math.floor(centerS / SEG_LEN);
    const minI = Math.max(0, cIdx - VISIBLE_BEHIND);
    const maxI = cIdx + VISIBLE_AHEAD;
    if (maxI + 8 > roadNodes.length) {
      extendRoadTo(maxI + 40);
    }

    for (const [idx, grp] of segmentPool.entries()) {
      if (idx < minI || idx > maxI) {
        roadGroup.remove(grp);
        segmentPool.delete(idx);
      }
    }

    for (let i = minI; i <= maxI; i++) {
      if (!segmentPool.has(i)) {
        const seg = buildRoadSegmentMesh(i);
        if (seg) {
          segmentPool.set(i, seg);
          roadGroup.add(seg);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // PLAYER CAR 3D MODEL + COCKPIT
  // ---------------------------------------------------------------------------
  let carRoot = new THREE.Group();
  scene.add(carRoot);
  let carBodyGroup = new THREE.Group();
  let wheelMeshes = [];
  let brakeLightsMat = null;
  let headlightSpotL = null;
  let headlightSpotR = null;
  let lightBarMesh = null;
  let lightBarSpot = null;
  let beamCones = [];
  let cockpitGroup = new THREE.Group();
  let steeringWheelMesh = null;

  function buildCar(carCfg) {
    carRoot.remove(carBodyGroup);
    carRoot.remove(cockpitGroup);
    carBodyGroup = new THREE.Group();
    cockpitGroup = new THREE.Group();
    wheelMeshes = [];
    beamCones = [];

    const paintMat = new THREE.MeshStandardMaterial({ color: carCfg.color, metalness: 0.55, roughness: 0.28 });
    const accentMat = new THREE.MeshStandardMaterial({ color: carCfg.accent, metalness: 0.4, roughness: 0.35 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111720, roughness: 0.85 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0b1622, metalness: 0.85, roughness: 0.1, transparent: true, opacity: 0.78 });
    brakeLightsMat = new THREE.MeshBasicMaterial({ color: 0x991b1b });

    const L = carCfg.bodyLen;
    const W = carCfg.bodyWid;

    // Lower chassis
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(W, 0.52, L), paintMat);
    chassis.position.y = 0.52;
    carBodyGroup.add(chassis);

    // Side rally stripe
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(W + 0.03, 0.10, L * 0.78), accentMat);
    stripe.position.set(0, 0.48, -0.05);
    carBodyGroup.add(stripe);

    // Cabin / Greenhouse
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, carCfg.roofH, L * 0.48), glassMat);
    cabin.position.set(0, 1.02, -0.18);
    carBodyGroup.add(cabin);

    // Roof cap
    const roof = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, 0.08, L * 0.40), paintMat);
    roof.position.set(0, 1.02 + carCfg.roofH * 0.5, -0.2);
    carBodyGroup.add(roof);

    // Rear rally wing
    const wing = new THREE.Mesh(new THREE.BoxGeometry(W * 0.9, 0.07, 0.28), accentMat);
    wing.position.set(0, 0.98, -L * 0.46);
    const strutGeo = new THREE.BoxGeometry(0.06, 0.24, 0.18);
    const sL = new THREE.Mesh(strutGeo, darkMat);
    sL.position.set(-W * 0.34, 0.86, -L * 0.45);
    const sR = new THREE.Mesh(strutGeo, darkMat);
    sR.position.set(W * 0.34, 0.86, -L * 0.45);
    carBodyGroup.add(wing, sL, sR);

    // Rally Roof Light Bar
    lightBarMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.14), new THREE.MeshBasicMaterial({ color: 0xfff6d6 }));
    lightBarMesh.position.set(0, 1.08 + carCfg.roofH * 0.5, 0.22);
    carBodyGroup.add(lightBarMesh);

    // Headlight lenses
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff9e6 });
    const hlGeo = new THREE.BoxGeometry(0.32, 0.14, 0.06);
    const hlL = new THREE.Mesh(hlGeo, hlMat);
    hlL.position.set(-W * 0.34, 0.58, L * 0.5);
    const hlR = new THREE.Mesh(hlGeo, hlMat);
    hlR.position.set(W * 0.34, 0.58, L * 0.5);
    carBodyGroup.add(hlL, hlR);

    // Brake / Tail lights
    const tlGeo = new THREE.BoxGeometry(0.38, 0.14, 0.06);
    const tlL = new THREE.Mesh(tlGeo, brakeLightsMat);
    tlL.position.set(-W * 0.33, 0.58, -L * 0.5);
    const tlR = new THREE.Mesh(tlGeo, brakeLightsMat);
    tlR.position.set(W * 0.33, 0.58, -L * 0.5);
    carBodyGroup.add(tlL, tlR);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.26, 12);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7, roughness: 0.25 });
    const wPositions = [
      [-W * 0.49, 0.34, L * 0.32, true],
      [W * 0.49, 0.34, L * 0.32, true],
      [-W * 0.49, 0.34, -L * 0.32, false],
      [W * 0.49, 0.34, -L * 0.32, false]
    ];
    for (const [wx, wy, wz, front] of wPositions) {
      const pivot = new THREE.Group();
      pivot.position.set(wx, wy, wz);
      const tire = new THREE.Mesh(wheelGeo, darkMat);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.28, 8).rotateZ(Math.PI / 2), rimMat);
      pivot.add(tire, rim);
      carBodyGroup.add(pivot);
      wheelMeshes.push({ pivot, tire, rim, front });
    }

    // Real SpotLights for night road illumination
    headlightSpotL = new THREE.SpotLight(0xfff4d8, 2.2, 85, Math.PI / 5.2, 0.55, 1.1);
    headlightSpotL.position.set(-W * 0.32, 0.65, L * 0.52);
    headlightSpotL.target.position.set(-0.6, -0.4, L * 0.5 + 24);
    carBodyGroup.add(headlightSpotL, headlightSpotL.target);

    headlightSpotR = new THREE.SpotLight(0xfff4d8, 2.2, 85, Math.PI / 5.2, 0.55, 1.1);
    headlightSpotR.position.set(W * 0.32, 0.65, L * 0.52);
    headlightSpotR.target.position.set(0.6, -0.4, L * 0.5 + 24);
    carBodyGroup.add(headlightSpotR, headlightSpotR.target);

    lightBarSpot = new THREE.SpotLight(0xdff2ff, 2.6, 120, Math.PI / 4.2, 0.65, 1.0);
    lightBarSpot.position.set(0, 1.45, 0.35);
    lightBarSpot.target.position.set(0, -0.2, 34);
    carBodyGroup.add(lightBarSpot, lightBarSpot.target);

    // Subtle volumetric headlight cones
    const coneGeo = new THREE.ConeGeometry(4.2, 22, 12, 1, true);
    coneGeo.rotateX(-Math.PI / 2);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xfff5dc,
      transparent: true,
      opacity: 0.055,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const cL = new THREE.Mesh(coneGeo, coneMat);
    cL.position.set(-W * 0.32, 0.58, L * 0.5 + 11);
    const cR = new THREE.Mesh(coneGeo, coneMat);
    cR.position.set(W * 0.32, 0.58, L * 0.5 + 11);
    carBodyGroup.add(cL, cR);
    beamCones.push(cL, cR);

    // Cockpit interior (shown only in camMode === 2)
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 0.42), new THREE.MeshStandardMaterial({ color: 0x0f151d, roughness: 0.9 }));
    dash.position.set(0, 0.78, 0.75);
    const gaugeGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.14), new THREE.MeshBasicMaterial({ color: 0xe84d2a }));
    gaugeGlow.position.set(-0.28, 0.87, 0.53);
    gaugeGlow.rotation.y = Math.PI;
    const swGroup = new THREE.Group();
    swGroup.position.set(-0.28, 0.82, 0.40);
    const swRim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 8, 20), new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.8 }));
    const swTopMark = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.05), new THREE.MeshBasicMaterial({ color: 0xe84d2a }));
    swTopMark.position.y = 0.16;
    swGroup.add(swRim, swTopMark);
    steeringWheelMesh = swGroup;

    // A-pillars
    const pilGeo = new THREE.BoxGeometry(0.07, 0.68, 0.08);
    const pMat = new THREE.MeshStandardMaterial({ color: 0x141b24 });
    const aL = new THREE.Mesh(pilGeo, pMat);
    aL.position.set(-0.74, 1.12, 0.66);
    aL.rotation.z = -0.2;
    const aR = new THREE.Mesh(pilGeo, pMat);
    aR.position.set(0.74, 1.12, 0.66);
    aR.rotation.z = 0.2;

    cockpitGroup.add(dash, gaugeGlow, swGroup, aL, aR);
    cockpitGroup.visible = false;

    carRoot.add(carBodyGroup);
    carRoot.add(cockpitGroup);
    applyLightsState();
  }

  function applyLightsState() {
    if (!lightBarSpot || !lightBarMesh) return;
    lightBarSpot.visible = state.lightsOn;
    lightBarMesh.visible = state.lightsOn;
    for (const c of beamCones) c.material.opacity = state.lightsOn ? 0.07 : 0.035;
  }

  // ---------------------------------------------------------------------------
  // FALLING SNOW & TIRE SPRAY PARTICLES
  // ---------------------------------------------------------------------------
  const SNOW_COUNT = 850;
  const snowGeo = new THREE.BufferGeometry();
  const snowPos = new Float32Array(SNOW_COUNT * 3);
  for (let i = 0; i < SNOW_COUNT; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 70;
    snowPos[i * 3 + 1] = Math.random() * 26;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 70;
  }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowParticles = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xe6f2ff, size: 0.16, transparent: true, opacity: 0.85, depthWrite: false })
  );
  scene.add(snowParticles);

  const SPRAY_COUNT = 90;
  const sprayGeo = new THREE.BufferGeometry();
  const sprayPos = new Float32Array(SPRAY_COUNT * 3);
  const sprayLife = new Float32Array(SPRAY_COUNT);
  const sprayVel = [];
  for (let i = 0; i < SPRAY_COUNT; i++) {
    sprayPos[i * 3 + 1] = -99;
    sprayVel.push(new THREE.Vector3());
  }
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
  const sprayPoints = new THREE.Points(
    sprayGeo,
    new THREE.PointsMaterial({ color: 0xdbeafe, size: 0.48, transparent: true, opacity: 0.55, depthWrite: false })
  );
  scene.add(sprayPoints);
  let sprayCursor = 0;

  function emitSpray(x, y, z, vx, vy, vz) {
    const i = sprayCursor;
    sprayCursor = (sprayCursor + 1) % SPRAY_COUNT;
    sprayPos[i * 3] = x;
    sprayPos[i * 3 + 1] = y;
    sprayPos[i * 3 + 2] = z;
    sprayVel[i].set(vx, vy, vz);
    sprayLife[i] = 0.45 + Math.random() * 0.25;
  }

  // ---------------------------------------------------------------------------
  // UI BINDING
  // ---------------------------------------------------------------------------
  const el = (id) => document.getElementById(id);
  const menuScreen = el('menu-screen');
  const hud = el('hud');
  const pauseScreen = el('pause-screen');
  const finishScreen = el('finish-screen');
  const fxOverlay = el('fx-overlay');

  function renderGarage() {
    const list = el('car-list');
    list.innerHTML = '';
    CARS.forEach((car, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'car-card' + (i === state.carIdx ? ' active' : '');
      const hex = '#' + car.color.toString(16).padStart(6, '0');
      btn.innerHTML = `
        <div class="car-head">
          <div class="car-head-left">
            <span class="car-swatch" style="background:${hex}"></span>
            <span>${car.name}</span>
          </div>
          <span class="car-tag">${car.tag}</span>
        </div>
        <div class="car-meta">${car.desc}</div>
      `;
      btn.addEventListener('click', () => {
        state.carIdx = i;
        buildCar(CARS[i]);
        renderGarage();
        updateCarSpecs();
      });
      list.appendChild(btn);
    });
    updateCarSpecs();
  }

  function updateCarSpecs() {
    const c = CARS[state.carIdx];
    el('spec-power').style.width = `${c.powerPct}%`;
    el('spec-grip').style.width = `${c.gripPct}%`;
    el('spec-drift').style.width = `${c.driftPct}%`;
  }

  function refreshRecordsUI() {
    const rec = loadRecords();
    STAGES.forEach((st) => {
      const best = rec[`stage_${st.id}`];
      const node = el(`best-${st.id}`);
      if (node) node.textContent = best ? `Best: ${formatTime(best)}` : 'Best: —';
    });
    el('best-endless-dist').textContent = `${Math.floor(rec.endless_dist || 0)} m`;
    el('best-endless-score').textContent = `${Math.floor(rec.endless_score || 0)} pts`;
  }

  document.querySelectorAll('#mode-selector .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#mode-selector .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.mode = btn.dataset.mode;
      el('stage-list').classList.toggle('hidden', state.mode !== 'sprint');
      el('endless-info').classList.toggle('hidden', state.mode !== 'endless');
    });
  });

  document.querySelectorAll('#stage-list .stage-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('#stage-list .stage-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      state.stageIdx = Number(card.dataset.stage);
    });
  });

  el('btn-start').addEventListener('click', () => startSession());
  el('btn-resume').addEventListener('click', () => togglePause(false));
  el('btn-restart').addEventListener('click', () => startSession());
  el('btn-menu').addEventListener('click', () => showMenu());
  el('btn-retry').addEventListener('click', () => startSession());
  el('btn-finish-menu').addEventListener('click', () => showMenu());
  el('btn-next').addEventListener('click', () => {
    if (state.mode === 'sprint') state.stageIdx = (state.stageIdx + 1) % STAGES.length;
    startSession();
  });

  el('btn-cam').addEventListener('click', cycleCamera);
  el('btn-lights').addEventListener('click', toggleLights);
  el('btn-mute').addEventListener('click', toggleMute);
  el('btn-pause').addEventListener('click', () => togglePause(!state.paused));

  function bindTouch(id, key) {
    const node = el(id);
    if (!node) return;
    const on = (e) => { e.preventDefault(); touch[key] = true; };
    const off = (e) => { e.preventDefault(); touch[key] = false; };
    node.addEventListener('touchstart', on, { passive: false });
    node.addEventListener('touchend', off, { passive: false });
    node.addEventListener('touchcancel', off, { passive: false });
    node.addEventListener('mousedown', on);
    node.addEventListener('mouseup', off);
    node.addEventListener('mouseleave', off);
  }
  bindTouch('tc-left', 'left');
  bindTouch('tc-right', 'right');
  bindTouch('tc-gas', 'gas');
  bindTouch('tc-brake', 'brake');
  bindTouch('tc-hb', 'hb');

  function cycleCamera() {
    state.camMode = (state.camMode + 1) % 3;
    const labels = ['CHASE', 'HOOD', 'COCKPIT'];
    el('btn-cam').textContent = labels[state.camMode].slice(0, 3);
    carBodyGroup.visible = state.camMode !== 2;
    cockpitGroup.visible = state.camMode === 2;
  }

  function toggleLights() {
    state.lightsOn = !state.lightsOn;
    el('btn-lights').classList.toggle('active', state.lightsOn);
    applyLightsState();
  }

  function toggleMute() {
    state.muted = !state.muted;
    el('btn-mute').textContent = state.muted ? '✕' : '♪';
  }

  function togglePause(p) {
    if (!state.running || state.finished) return;
    state.paused = p;
    pauseScreen.classList.toggle('hidden', !p);
  }

  function showMenu() {
    state.running = false;
    state.paused = false;
    state.finished = false;
    menuScreen.classList.remove('hidden');
    hud.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    finishScreen.classList.add('hidden');
    refreshRecordsUI();
  }

  function startSession() {
    initAudio();
    const cfg = state.mode === 'sprint'
      ? STAGES[state.stageIdx]
      : { id: 99, name: 'Endless Rally', length: 999999, seed: Math.floor(Math.random() * 99999) + 100, curveScale: 1.05, iceFreq: 0.2, fogDensity: 0.0088, snowIntensity: 1.25 };

    scene.fog.density = cfg.fogDensity;
    clearRoadMeshes();
    resetRoadGenerator(cfg);
    buildCar(CARS[state.carIdx]);

    state.running = true;
    state.paused = false;
    state.finished = false;
    state.countdown = 2.6;
    state.timer = 0;
    state.dist = 0;
    state.score = 0;
    state.driftBank = 0;
    state.driftMult = 1;
    state.driftComboTimer = 0;
    state.topSpeedKmh = 0;
    state.s = 2;
    state.lat = 0;
    state.speed = 0;
    state.slip = 0;
    state.steer = 0;
    state.gear = 1;
    state.rpm = 0.14;
    state.boost = 0;
    state.shake = 0;

    const startRoad = sampleRoad(state.s);
    state.heading = startRoad.yaw;
    state.velAngle = startRoad.yaw;

    carBodyGroup.visible = state.camMode !== 2;
    cockpitGroup.visible = state.camMode === 2;

    el('hud-stage-name').textContent = cfg.name.toUpperCase();
    el('pause-stage-title').textContent = cfg.name;
    el('hud-dist-total').textContent = state.mode === 'sprint' ? `/ ${cfg.length} m` : 'ENDLESS';
    el('hud-timer').textContent = '00:00.00';
    el('hud-score').textContent = '0';

    menuScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    finishScreen.classList.add('hidden');
    hud.classList.remove('hidden');

    updateRoadWindow(state.s);
  }

  function finishSession() {
    state.finished = true;
    state.running = false;
    state.score += Math.floor(state.driftBank * state.driftMult);
    playChime(523, 0.14);
    setTimeout(() => playChime(659, 0.14), 130);
    setTimeout(() => playChime(784, 0.25), 260);

    const rec = loadRecords();
    let medalText = 'STAGE CLEARED';
    if (state.mode === 'sprint') {
      const key = `stage_${activeStageCfg.id}`;
      const isNew = !rec[key] || state.timer < rec[key];
      if (isNew) {
        rec[key] = state.timer;
        saveRecords(rec);
      }
      if (state.timer <= activeStageCfg.goldTime) medalText = isNew ? '★ GOLD MEDAL · NEW RECORD' : '★ GOLD MEDAL';
      else if (state.timer <= activeStageCfg.silverTime) medalText = isNew ? '◆ SILVER MEDAL · NEW RECORD' : '◆ SILVER MEDAL';
      else medalText = isNew ? '● FINISHED · NEW RECORD' : '● FINISHED';
      el('btn-next').classList.remove('hidden');
    } else {
      if (state.dist > (rec.endless_dist || 0)) rec.endless_dist = state.dist;
      if (state.score > (rec.endless_score || 0)) rec.endless_score = state.score;
      saveRecords(rec);
      el('btn-next').classList.add('hidden');
    }

    el('finish-title').textContent = activeStageCfg.name;
    el('finish-time').textContent = formatTime(state.timer);
    el('finish-score').textContent = String(Math.floor(state.score));
    el('finish-top').textContent = `${Math.floor(state.topSpeedKmh)} km/h`;
    el('finish-dist').textContent = `${Math.floor(state.dist)} m`;
    el('finish-medal').textContent = medalText;
    finishScreen.classList.remove('hidden');
  }

  function resetToRoad() {
    if (!state.running || state.paused) return;
    const r = sampleRoad(state.s);
    state.lat = 0;
    state.heading = r.yaw;
    state.velAngle = r.yaw;
    state.slip = 0;
    state.speed *= 0.25;
  }

  // Keyboard Listeners
  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) e.preventDefault();
    keys[code] = true;
    if (code === 'KeyC') cycleCamera();
    if (code === 'KeyL') toggleLights();
    if (code === 'KeyM') toggleMute();
    if (code === 'KeyR') resetToRoad();
    if (code === 'Escape') togglePause(!state.paused);
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ---------------------------------------------------------------------------
  // PHYSICS & GAME LOOP
  // ---------------------------------------------------------------------------
  let lastTime = performance.now();
  let lastCountdownBeep = 4;
  let idleOrbit = 0;

  function stepPhysics(dt) {
    const car = CARS[state.carIdx];
    const throttle = (keys['KeyW'] || keys['ArrowUp'] || touch.gas) ? 1 : 0;
    const brake = (keys['KeyS'] || keys['ArrowDown'] || touch.brake) ? 1 : 0;
    const steerIn = ((keys['KeyA'] || keys['ArrowLeft'] || touch.left) ? 1 : 0) - ((keys['KeyD'] || keys['ArrowRight'] || touch.right) ? 1 : 0);
    const handbrake = (keys['Space'] || touch.hb) ? 1 : 0;

    // Countdown gate
    if (state.countdown > 0) {
      state.countdown -= dt;
      const ceilVal = Math.ceil(state.countdown);
      const cb = el('countdown-banner');
      cb.classList.remove('hidden');
      if (state.countdown > 0.05) {
        cb.textContent = String(ceilVal);
        if (ceilVal !== lastCountdownBeep && ceilVal >= 1 && ceilVal <= 3) {
          lastCountdownBeep = ceilVal;
          playChime(440, 0.09);
        }
      } else {
        cb.textContent = 'GO!';
        playChime(880, 0.22);
        lastCountdownBeep = 4;
      }
      state.rpm = Math.min(0.85, state.rpm + (throttle ? 2.1 : -1.2) * dt);
      state.rpm = Math.max(0.14, state.rpm);
      updateAudio(throttle);
      return;
    }
    el('countdown-banner').classList.add('hidden');
    state.timer += dt;

    // Sample road underneath car
    const road = sampleRoad(state.s);
    const absLat = Math.abs(state.lat);
    const offRoad = absLat > ROAD_HALF_WIDTH - 0.55;
    let gripFactor = car.grip;
    let dragFactor = 0.0;
    if (offRoad) {
      state.surface = 'POWDER';
      gripFactor *= 0.62;
      dragFactor = 1.9;
    } else if (road.ice) {
      state.surface = 'ICE';
      gripFactor *= 0.52;
    } else {
      state.surface = 'SNOW';
    }

    // Steering smoothing
    state.steer += (steerIn - state.steer) * Math.min(1, dt * 8.5);

    // Acceleration & Braking
    const speedRatio = Math.min(1, Math.abs(state.speed) / car.topSpeed);
    let driveForce = 0;
    if (throttle) {
      driveForce = car.accel * (1 - speedRatio * 0.68) * (offRoad ? 0.72 : 1.0);
    }
    if (brake) {
      if (state.speed > 1.5) driveForce -= 28.0;
      else driveForce -= 12.0; // reverse
    }
    if (handbrake) {
      driveForce -= Math.sign(state.speed) * Math.min(Math.abs(state.speed) * 2.2, 16.0);
    }

    // Natural drag & rolling resistance
    const airDrag = state.speed * (0.28 + Math.abs(state.speed) * 0.008 + dragFactor);
    state.speed += (driveForce - airDrag) * dt;
    state.speed = Math.max(-14, Math.min(car.topSpeed * 1.08, state.speed));

    // Yaw rotation & drift slip physics
    const speedSteerScale = Math.min(1, Math.abs(state.speed) / 8.5) * Math.sign(state.speed || 1);
    const hbBonus = handbrake ? 1.65 : 1.0;
    const throttleOversteer = throttle && Math.abs(state.steer) > 0.35 && state.speed > 16 ? 1.25 : 1.0;
    const yawRate = state.steer * car.turnRate * speedSteerScale * hbBonus * throttleOversteer;
    state.heading += yawRate * dt;

    // Velocity vector slowly aligns with heading based on surface lateral grip
    const alignRate = (handbrake ? car.driftGrip * 0.45 : (Math.abs(state.slip) > 0.2 ? car.driftGrip : gripFactor)) * 3.8;
    const diff = Math.atan2(Math.sin(state.heading - state.velAngle), Math.cos(state.heading - state.velAngle));
    state.velAngle += diff * Math.min(1, alignRate * dt);
    state.slip = Math.atan2(Math.sin(state.heading - state.velAngle), Math.cos(state.heading - state.velAngle));

    // Project travel vector onto road tangent & normal
    const roadDiff = state.velAngle - road.yaw;
    const ds = Math.cos(roadDiff) * state.speed * dt;
    const dlat = -Math.sin(roadDiff) * state.speed * dt;

    state.s += Math.max(-6 * dt, ds);
    if (state.s < 0) state.s = 0;
    state.lat += dlat;
    state.dist = Math.max(state.dist, state.s);

    // Snowbank barrier soft bounce
    const maxLat = ROAD_HALF_WIDTH + 0.65;
    if (Math.abs(state.lat) > maxLat) {
      const side = Math.sign(state.lat);
      state.lat = side * maxLat;
      if (Math.abs(state.speed) > 10) {
        playThud(Math.min(1, Math.abs(state.speed) / 40));
        state.shake = Math.min(0.42, Math.abs(state.speed) * 0.008);
        state.impactFlash = 0.32;
      }
      state.speed *= 0.72;
      // Gently steer nose back onto track
      const nDiff = Math.atan2(Math.sin(road.yaw - state.heading), Math.cos(road.yaw - state.heading));
      state.heading += nDiff * 0.32;
      state.velAngle = state.heading;
      state.driftBank = 0;
      state.driftMult = 1;
    }

    // Drift scoring
    const slipDeg = Math.abs(state.slip) * 57.2958;
    if (slipDeg > 11 && state.speed > 12) {
      state.driftBank += (slipDeg * state.speed * 0.42) * dt;
      state.driftComboTimer = 1.4;
      state.driftMult = Math.min(6, 1 + Math.floor(state.driftBank / 380));
    } else if (state.driftComboTimer > 0) {
      state.driftComboTimer -= dt;
      if (state.driftComboTimer <= 0 && state.driftBank > 10) {
        state.score += Math.floor(state.driftBank * state.driftMult);
        state.driftBank = 0;
        state.driftMult = 1;
      }
    }

    // Gears & RPM
    const kmh = Math.abs(state.speed) * 3.6;
    if (kmh > state.topSpeedKmh) state.topSpeedKmh = kmh;
    const gearThresholds = [0, 42, 78, 118, 158, 196];
    let g = 1;
    for (let i = 1; i < gearThresholds.length; i++) {
      if (kmh >= gearThresholds[i]) g = i + 1;
    }
    state.gear = Math.min(6, g);
    const gMin = gearThresholds[state.gear - 1] || 0;
    const gMax = gearThresholds[state.gear] || 240;
    const targetRpm = Math.max(0.14, Math.min(0.98, 0.22 + ((kmh - gMin) / Math.max(20, gMax - gMin)) * 0.72));
    state.rpm += (targetRpm - state.rpm) * Math.min(1, dt * 8);
    state.boost += ((car.turbo && throttle && state.rpm > 0.45 ? 1 : 0) - state.boost) * Math.min(1, dt * 3.5);
    state.prevThrottle = throttle;

    // Update car 3D transform
    const newRoad = sampleRoad(state.s);
    const carX = newRoad.x + Math.cos(newRoad.yaw) * state.lat;
    const carZ = newRoad.z - Math.sin(newRoad.yaw) * state.lat;
    carRoot.position.set(carX, newRoad.y + 0.04, carZ);
    carRoot.rotation.set(0, state.heading, 0);

    // Body roll while drifting
    carBodyGroup.rotation.z = Math.max(-0.08, Math.min(0.08, -state.slip * 0.14));
    carBodyGroup.rotation.x = brake ? 0.028 : (throttle ? -0.022 : 0);

    // Wheel spin & steer
    for (const w of wheelMeshes) {
      w.tire.rotation.x += (state.speed / 0.34) * dt;
      w.rim.rotation.x += (state.speed / 0.34) * dt;
      if (w.front) w.pivot.rotation.y = state.steer * 0.42;
    }
    if (steeringWheelMesh) {
      steeringWheelMesh.rotation.z = state.steer * 1.1;
    }

    // Brake light glow
    if (brakeLightsMat) {
      brakeLightsMat.color.setHex((brake || handbrake) ? 0xff2222 : 0x7a1616);
    }

    // Emit snow spray from rear wheels during drift or powder driving
    if ((slipDeg > 9 || offRoad || handbrake) && state.speed > 7) {
      const cosH = Math.cos(state.heading);
      const sinH = Math.sin(state.heading);
      for (const sgn of [-0.85, 0.85]) {
        const wx = carX + cosH * sgn - sinH * 1.5;
        const wz = carZ - sinH * sgn - cosH * 1.5;
        emitSpray(wx, newRoad.y + 0.25, wz, (Math.random() - 0.5) * 2.5, 1.4 + Math.random() * 1.6, (Math.random() - 0.5) * 2.5);
      }
    }

    // Check finish (sprint)
    if (state.mode === 'sprint' && state.s >= activeStageCfg.length) {
      finishSession();
    }

    updateAudio(throttle);
    updateRoadWindow(state.s);
    updateHUD(kmh);
  }

  function updateHUD(kmh) {
    el('hud-timer').textContent = formatTime(state.timer);
    el('hud-dist').textContent = `${Math.floor(state.dist)} m`;
    if (state.mode === 'sprint') {
      const pct = Math.min(100, (state.dist / activeStageCfg.length) * 100);
      el('hud-progress').style.width = `${pct}%`;
    } else {
      el('hud-progress').style.width = `${(state.dist % 1000) / 10}%`;
    }

    el('hud-score').textContent = String(Math.floor(state.score));
    el('hud-speed').textContent = String(Math.floor(kmh));
    el('hud-gear').textContent = state.speed < -0.5 ? 'R' : String(state.gear);
    el('hud-rpm-bar').style.width = `${Math.floor(state.rpm * 100)}%`;
    el('hud-boost').style.width = `${Math.floor(state.boost * 100)}%`;

    const sp = el('surface-pill');
    sp.textContent = state.surface === 'ICE' ? 'BLACK ICE' : (state.surface === 'POWDER' ? 'DEEP POWDER' : 'PACKED SNOW');
    sp.className = 'surface-pill ' + (state.surface === 'ICE' ? 'ice' : (state.surface === 'POWDER' ? 'powder' : ''));

    // Drift combo banner
    const db = el('drift-banner');
    if (state.driftBank > 18) {
      db.classList.remove('hidden');
      el('drift-pts').textContent = `+${Math.floor(state.driftBank)}`;
      el('drift-mult').textContent = `x${state.driftMult}`;
    } else {
      db.classList.add('hidden');
    }

    // Pace Note lookahead (55m–110m ahead)
    let peakCurv = 0;
    for (let d = 48; d <= 120; d += 12) {
      const n = sampleRoad(state.s + d);
      if (Math.abs(n.curv) > Math.abs(peakCurv)) peakCurv = n.curv;
    }
    const pn = el('pace-note');
    if (Math.abs(peakCurv) > 0.011) {
      pn.classList.remove('hidden', 'easy', 'med', 'hard');
      const isLeft = peakCurv > 0;
      const mag = Math.abs(peakCurv);
      let grade = 5, cls = 'easy';
      if (mag > 0.036) { grade = 1; cls = 'hard'; }
      else if (mag > 0.028) { grade = 2; cls = 'hard'; }
      else if (mag > 0.021) { grade = 3; cls = 'med'; }
      else if (mag > 0.015) { grade = 4; cls = 'med'; }
      pn.classList.add(cls);
      el('pace-arrow').textContent = isLeft ? '↰' : '↱';
      el('pace-grade').textContent = String(grade);
      el('pace-dir').textContent = isLeft ? 'LEFT' : 'RIGHT';
    } else {
      pn.classList.add('hidden');
    }
  }

  function updateParticlesAndSky(dt) {
    // Move stars & aurora with player so horizon never drifts away
    stars.position.set(carRoot.position.x, 0, carRoot.position.z);
    auroraMesh.position.set(carRoot.position.x, 92, carRoot.position.z + 185);
    auroraTex.offset.x += dt * 0.008;

    // Falling snow around car
    const arr = snowGeo.attributes.position.array;
    const fallRate = 6.5 * activeStageCfg.snowIntensity;
    for (let i = 0; i < SNOW_COUNT; i++) {
      arr[i * 3 + 1] -= fallRate * dt;
      arr[i * 3] += Math.sin(performance.now() * 0.001 + i) * 1.1 * dt;
      if (arr[i * 3 + 1] < -2) {
        arr[i * 3] = carRoot.position.x + (Math.random() - 0.5) * 70;
        arr[i * 3 + 1] = carRoot.position.y + 18 + Math.random() * 14;
        arr[i * 3 + 2] = carRoot.position.z + (Math.random() - 0.5) * 70;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;

    // Snow spray update
    for (let i = 0; i < SPRAY_COUNT; i++) {
      if (sprayLife[i] > 0) {
        sprayLife[i] -= dt;
        sprayPos[i * 3] += sprayVel[i].x * dt;
        sprayPos[i * 3 + 1] += sprayVel[i].y * dt;
        sprayPos[i * 3 + 2] += sprayVel[i].z * dt;
        sprayVel[i].y -= 3.8 * dt;
        if (sprayLife[i] <= 0) sprayPos[i * 3 + 1] = -99;
      }
    }
    sprayGeo.attributes.position.needsUpdate = true;
  }

  function updateCamera(dt) {
    if (!state.running && !state.finished) {
      // Dramatic live night-stage orbit behind car on menu screen
      idleOrbit += dt * 0.22;
      const r = sampleRoad(8);
      carRoot.position.set(r.x, r.y + 0.04, r.z);
      carRoot.rotation.set(0, r.yaw, 0);
      camera.position.set(
        r.x + Math.sin(idleOrbit) * 9.5,
        r.y + 3.4,
        r.z - Math.cos(idleOrbit) * 9.5
      );
      camera.lookAt(r.x, r.y + 1.0, r.z + 5);
      return;
    }

    const shakeX = (Math.random() - 0.5) * state.shake;
    const shakeY = (Math.random() - 0.5) * state.shake;
    state.shake = Math.max(0, state.shake - dt * 1.8);
    if (state.impactFlash > 0) {
      state.impactFlash -= dt;
      fxOverlay.classList.add('impact');
    } else {
      fxOverlay.classList.remove('impact');
    }

    const targetFov = 62 + Math.min(18, Math.abs(state.speed) * 0.28);
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
    camera.updateProjectionMatrix();

    const followYaw = state.velAngle * 0.55 + state.heading * 0.45;
    if (state.camMode === 0) {
      // Chase cam
      const dist = 7.4;
      const tx = carRoot.position.x - Math.sin(followYaw) * dist;
      const tz = carRoot.position.z - Math.cos(followYaw) * dist;
      const ty = carRoot.position.y + 3.05;
      camera.position.lerp(new THREE.Vector3(tx + shakeX, ty + shakeY, tz), Math.min(1, dt * 9));
      camera.lookAt(
        carRoot.position.x + Math.sin(state.heading) * 7,
        carRoot.position.y + 1.05,
        carRoot.position.z + Math.cos(state.heading) * 7
      );
    } else if (state.camMode === 1) {
      // Hood cam
      camera.position.set(
        carRoot.position.x + Math.sin(state.heading) * 1.15 + shakeX * 0.4,
        carRoot.position.y + 1.38 + shakeY * 0.4,
        carRoot.position.z + Math.cos(state.heading) * 1.15
      );
      camera.lookAt(
        carRoot.position.x + Math.sin(state.heading) * 28,
        carRoot.position.y + 0.85,
        carRoot.position.z + Math.cos(state.heading) * 28
      );
    } else {
      // Cockpit cam
      const driverX = -0.26 * Math.cos(state.heading);
      const driverZ = 0.26 * Math.sin(state.heading);
      camera.position.set(
        carRoot.position.x + driverX + shakeX * 0.35,
        carRoot.position.y + 1.12 + shakeY * 0.35,
        carRoot.position.z + driverZ
      );
      camera.lookAt(
        carRoot.position.x + Math.sin(state.heading) * 26,
        carRoot.position.y + 0.92,
        carRoot.position.z + Math.cos(state.heading) * 26
      );
    }
  }

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state.running && !state.paused) {
      stepPhysics(dt);
    }
    updateParticlesAndSky(dt);
    updateCamera(dt);
    renderer.render(scene, camera);
  }

  // Boot
  resetRoadGenerator(STAGES[0]);
  updateRoadWindow(0);
  buildCar(CARS[0]);
  renderGarage();
  refreshRecordsUI();
  requestAnimationFrame(animate);
})();
