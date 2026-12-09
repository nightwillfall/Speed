import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface OrbitPartConfig {
  slug: string;
  name: string;
  specCount: number;
  metric: string;
  href: string;
  anchor: [number, number, number];
}

interface OrbitRuntime {
  config: OrbitPartConfig;
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  materials: THREE.MeshStandardMaterial[];
  basePos: THREE.Vector3;
  phase: number;
  hoverScale: number;
  spinSpeed: [number, number];
}

/**
 * Optional future `.glb` drop-in hook:
 * Place `public/models/jetski.glb` or `public/models/parts/<slug>.glb`
 * and list them in `window.__SPEED_GLB_MODELS__` to override procedural geometry.
 */
async function tryLoadCustomGlb(url?: string): Promise<THREE.Object3D | null> {
  if (!url) return null;
  try {
    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(url);
    return gltf.scene;
  } catch {
    return null;
  }
}

function createMaterials() {
  return {
    hullCarbon: new THREE.MeshPhysicalMaterial({
      color: 0x121822,
      metalness: 0.32,
      roughness: 0.24,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    }),
    deckSlate: new THREE.MeshStandardMaterial({
      color: 0x1d2533,
      metalness: 0.25,
      roughness: 0.42,
    }),
    speedOrange: new THREE.MeshPhysicalMaterial({
      color: 0xf26a21,
      metalness: 0.22,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
    chromeSteel: new THREE.MeshStandardMaterial({
      color: 0xe6edf5,
      metalness: 0.94,
      roughness: 0.16,
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x3b4759,
      metalness: 0.85,
      roughness: 0.28,
    }),
    matteRubber: new THREE.MeshStandardMaterial({
      color: 0x181c22,
      metalness: 0.08,
      roughness: 0.82,
    }),
    ceramicWhite: new THREE.MeshPhysicalMaterial({
      color: 0xf5f7fa,
      metalness: 0.04,
      roughness: 0.18,
      clearcoat: 0.8,
    }),
    cyanLed: new THREE.MeshStandardMaterial({
      color: 0x70ecff,
      emissive: 0x38d9f5,
      emissiveIntensity: 1.35,
      roughness: 0.2,
    }),
  };
}

/**
 * Sculpted, immediately recognizable modern racing Jet Ski silhouette
 * (aggressive V-hull, sweeping bow cowl, side sponsons, handlebars, saddle seat, jet nozzle).
 */
function buildSculptedJetSki(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const craft = new THREE.Group();

  // 1. Sleek tapered V-hull side profile extruded symmetrically
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-2.35, -0.22); // stern bottom
  hullShape.lineTo(1.25, -0.34); // keel bottom
  hullShape.quadraticCurveTo(2.38, -0.22, 2.72, 0.26); // sharp upswept racing bow
  hullShape.quadraticCurveTo(2.1, 0.42, 1.32, 0.45); // upper bow deck
  hullShape.lineTo(-2.22, 0.34); // rear deck rail
  hullShape.quadraticCurveTo(-2.45, 0.12, -2.35, -0.22);

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.24,
    bevelEnabled: true,
    bevelThickness: 0.24,
    bevelSize: 0.2,
    bevelSegments: 8,
    curveSegments: 24,
  });
  hullGeo.center();
  const hullMesh = new THREE.Mesh(hullGeo, mats.hullCarbon);
  hullMesh.position.set(0, -0.1, 0);
  craft.add(hullMesh);

  // 2. Aerodynamic raised bow hood cowling
  const hoodShape = new THREE.Shape();
  hoodShape.moveTo(0.25, 0.26);
  hoodShape.quadraticCurveTo(1.15, 0.92, 2.38, 0.44);
  hoodShape.quadraticCurveTo(1.55, 0.32, 0.25, 0.26);
  const hoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
    depth: 0.78,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 6,
  });
  hoodGeo.center();
  const hoodMesh = new THREE.Mesh(hoodGeo, mats.deckSlate);
  hoodMesh.position.set(1.1, 0.44, 0);
  craft.add(hoodMesh);

  // 3. Signature Speed Orange racing livery strakes (left & right + bow nose blade)
  const stripeGeo = new THREE.BoxGeometry(3.45, 0.14, 0.08);
  for (const side of [-1, 1]) {
    const stripe = new THREE.Mesh(stripeGeo, mats.speedOrange);
    stripe.position.set(0.18, 0.16, side * 0.84);
    stripe.rotation.z = 0.05;
    craft.add(stripe);

    // Side racing sponson fins near rear hull
    const sponson = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.2, 0.14), mats.speedOrange);
    sponson.position.set(-1.35, -0.28, side * 0.82);
    sponson.rotation.y = side * 0.06;
    craft.add(sponson);

    // Subtle cyan LED nose running accent
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.055, 0.05), mats.cyanLed);
    led.position.set(2.05, 0.32, side * 0.52);
    led.rotation.y = side * -0.34;
    craft.add(led);
  }

  // 4. Sculpted racing bolster seat
  const seatBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.55, 10, 20), mats.matteRubber);
  seatBase.rotation.z = Math.PI / 2 - 0.06;
  seatBase.scale.set(1.0, 1.0, 1.15);
  seatBase.position.set(-0.68, 0.56, 0);
  craft.add(seatBase);

  const seatBolster = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.48, 8, 16), mats.speedOrange);
  seatBolster.rotation.z = Math.PI / 2 + 0.35;
  seatBolster.position.set(-1.42, 0.64, 0);
  craft.add(seatBolster);

  // 5. Steering column, dash console & racing handlebars
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.62, 18), mats.darkSteel);
  stem.position.set(0.66, 0.78, 0);
  stem.rotation.z = 0.36;
  craft.add(stem);

  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.44), mats.hullCarbon);
  dash.position.set(0.86, 0.94, 0);
  dash.rotation.z = 0.42;
  craft.add(dash);

  const dashScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.13), mats.cyanLed);
  dashScreen.position.set(0.74, 0.97, 0);
  dashScreen.rotation.y = -Math.PI / 2;
  dashScreen.rotation.x = 0.42;
  craft.add(dashScreen);

  const barCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 1.02, -0.78),
    new THREE.Vector3(0.62, 1.08, -0.34),
    new THREE.Vector3(0.68, 1.09, 0),
    new THREE.Vector3(0.62, 1.08, 0.34),
    new THREE.Vector3(0.45, 1.02, 0.78),
  ]);
  const barMesh = new THREE.Mesh(new THREE.TubeGeometry(barCurve, 28, 0.048, 12, false), mats.chromeSteel);
  craft.add(barMesh);

  for (const side of [-1, 1]) {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.3, 14), mats.matteRubber);
    grip.position.set(0.48, 1.03, side * 0.66);
    grip.rotation.x = Math.PI / 2;
    grip.rotation.z = side * 0.34;
    craft.add(grip);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 10, 18), mats.speedOrange);
    ring.position.set(0.43, 1.01, side * 0.79);
    ring.rotation.y = side * 0.34;
    craft.add(ring);
  }

  // 6. Rear CNC stainless Jet Pump Venturi Nozzle & Reverse Bucket
  const pumpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.46, 24), mats.darkSteel);
  pumpBase.rotation.z = Math.PI / 2;
  pumpBase.position.set(-2.36, -0.12, 0);
  craft.add(pumpBase);

  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.27, 0.42, 24, 1, true), mats.chromeSteel);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(-2.72, -0.12, 0);
  nozzle.material.side = THREE.DoubleSide;
  craft.add(nozzle);

  const nozzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 12, 24), mats.speedOrange);
  nozzleRing.rotation.y = Math.PI / 2;
  nozzleRing.position.set(-2.92, -0.12, 0);
  craft.add(nozzleRing);

  return craft;
}

/**
 * Builds 7 clearly recognizable, metallic PBR 3D mechanical PWC parts.
 */
function buildPartModel(slug: string): { group: THREE.Group; materials: THREE.MeshStandardMaterial[] } {
  const g = new THREE.Group();
  const materials: THREE.MeshStandardMaterial[] = [];

  const makeMat = (opts: THREE.MeshStandardMaterialParameters) => {
    const m = new THREE.MeshStandardMaterial(opts);
    materials.push(m);
    return m;
  };

  const steel = makeMat({ color: 0xe9eff7, metalness: 0.94, roughness: 0.16 });
  const darkMetal = makeMat({ color: 0x2c3645, metalness: 0.82, roughness: 0.3 });
  const orange = makeMat({ color: 0xf26a21, metalness: 0.35, roughness: 0.24 });
  const rubber = makeMat({ color: 0x161b22, metalness: 0.1, roughness: 0.78 });
  const whiteCeramic = makeMat({ color: 0xf6f8fb, metalness: 0.06, roughness: 0.18 });

  if (slug === 'drive-shaft') {
    // Precision CNC Drive Shaft with coaxial stepped body, splined ends & orange rotary ring
    const pivot = new THREE.Group();
    const pts = [
      new THREE.Vector2(0.055, -0.95),
      new THREE.Vector2(0.075, -0.92),
      new THREE.Vector2(0.075, -0.68),
      new THREE.Vector2(0.095, -0.6),
      new THREE.Vector2(0.095, 0.58),
      new THREE.Vector2(0.072, 0.66),
      new THREE.Vector2(0.072, 0.92),
      new THREE.Vector2(0.05, 0.95),
    ];
    pivot.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 28), steel));

    const spline1 = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.26, 14), darkMetal);
    spline1.position.y = -0.78;
    pivot.add(spline1);

    const spline2 = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.26, 14), darkMetal);
    spline2.position.y = 0.78;
    pivot.add(spline2);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.032, 12, 24), orange);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = -0.42;
    pivot.add(collar);

    pivot.rotation.z = Math.PI / 2 - 0.32;
    g.add(pivot);
  } else if (slug === 'wear-ring') {
    // Coaxial Beveled Precision Wear Ring Sleeve with outer accent lip
    const pivot = new THREE.Group();
    const ringPts = [
      new THREE.Vector2(0.36, -0.22),
      new THREE.Vector2(0.49, -0.22),
      new THREE.Vector2(0.52, -0.16),
      new THREE.Vector2(0.52, 0.16),
      new THREE.Vector2(0.49, 0.22),
      new THREE.Vector2(0.36, 0.22),
      new THREE.Vector2(0.34, 0.16),
      new THREE.Vector2(0.34, -0.16),
      new THREE.Vector2(0.36, -0.22),
    ];
    pivot.add(new THREE.Mesh(new THREE.LatheGeometry(ringPts, 36), whiteCeramic));

    const accentLip = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.026, 12, 36), orange);
    accentLip.rotation.x = Math.PI / 2;
    accentLip.position.y = 0.08;
    pivot.add(accentLip);

    pivot.rotation.set(0.62, 0.2, 0.32);
    g.add(pivot);
  } else if (slug === 'impeller-propeller') {
    // 3-Blade Swept Stainless Hydro Impeller
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.52, 24), steel);
    hub.rotation.x = Math.PI / 2;
    g.add(hub);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 24), orange);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 0.36;
    g.add(nose);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0.12, -0.06);
    bladeShape.quadraticCurveTo(0.46, -0.22, 0.62, 0.04);
    bladeShape.quadraticCurveTo(0.54, 0.28, 0.14, 0.14);
    bladeShape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 3,
    });
    for (let i = 0; i < 3; i++) {
      const holder = new THREE.Group();
      holder.rotation.z = (i * Math.PI * 2) / 3;
      const blade = new THREE.Mesh(bladeGeo, steel);
      blade.rotation.x = 0.58;
      blade.rotation.y = 0.22;
      holder.add(blade);
      g.add(holder);
    }
  } else if (slug === 'carbon-ring-kit') {
    // Coaxial Carbon Seal Ring + Accordion Rubber Bellows Boot + Stainless Collar
    const pivot = new THREE.Group();
    const bellowPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const y = -0.4 + t * 0.52;
      const r = 0.23 + Math.sin(t * Math.PI * 6) * 0.052;
      bellowPts.push(new THREE.Vector2(r, y));
    }
    pivot.add(new THREE.Mesh(new THREE.LatheGeometry(bellowPts, 28), rubber));

    const carbonRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.08, 16, 30), darkMetal);
    carbonRing.position.y = 0.24;
    carbonRing.rotation.x = Math.PI / 2;
    pivot.add(carbonRing);

    const steelCollar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.044, 14, 28), steel);
    steelCollar.position.y = 0.39;
    steelCollar.rotation.x = Math.PI / 2;
    pivot.add(steelCollar);

    const oRing = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.022, 10, 28), orange);
    oRing.position.y = -0.4;
    oRing.rotation.x = Math.PI / 2;
    pivot.add(oRing);

    pivot.rotation.set(0.32, 0.15, 0.42);
    g.add(pivot);
  } else if (slug === 'gear-unit-assy') {
    // Toothed Gear Assembly with Inner Clutch Rollers
    const gearShape = new THREE.Shape();
    const teeth = 20;
    const outerR = 0.54;
    const rootR = 0.44;
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.55) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.85) / teeth) * Math.PI * 2;
      if (i === 0) gearShape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      else gearShape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
      gearShape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      gearShape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      gearShape.lineTo(Math.cos(a3) * rootR, Math.sin(a3) * rootR);
    }
    gearShape.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.24, 0, Math.PI * 2, true);
    gearShape.holes.push(hole);

    const gearMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(gearShape, { depth: 0.18, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }),
      darkMetal
    );
    gearMesh.geometry.center();
    g.add(gearMesh);

    // 10 gleaming clutch rollers inside the hub ring
    const rollerGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.22, 12);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = new THREE.Mesh(rollerGeo, steel);
      r.rotation.x = Math.PI / 2;
      r.position.set(Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0.04);
      g.add(r);
    }
    const centerRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 10, 24), orange);
    centerRing.position.z = 0.09;
    g.add(centerRing);
  } else if (slug === 'spark-plugs-ignition') {
    // Recognizable Ribbed Ceramic Spark Plug
    const ceramicPts = [
      new THREE.Vector2(0.06, 0.56),
      new THREE.Vector2(0.09, 0.52),
      new THREE.Vector2(0.12, 0.44),
      new THREE.Vector2(0.095, 0.38),
      new THREE.Vector2(0.125, 0.32),
      new THREE.Vector2(0.095, 0.26),
      new THREE.Vector2(0.125, 0.2),
      new THREE.Vector2(0.11, 0.08),
    ];
    g.add(new THREE.Mesh(new THREE.LatheGeometry(ceramicPts, 24), whiteCeramic));
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.14, 16), steel);
    tip.position.y = 0.62;
    g.add(tip);
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 6), steel);
    hex.position.y = -0.04;
    g.add(hex);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 20), orange);
    band.position.y = -0.18;
    g.add(band);
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.36, 20), darkMetal);
    thread.position.y = -0.38;
    g.add(thread);
    g.rotation.z = -0.45;
  } else {
    // IBR Actuator & Reverse System (machined housing + drive pinion)
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.26), darkMetal);
    g.add(housing);
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.92, 16), steel);
    rail.rotation.z = Math.PI / 2;
    rail.position.y = -0.24;
    g.add(rail);
    const slider = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.32), orange);
    slider.position.set(0.1, -0.24, 0);
    g.add(slider);
    const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16), steel);
    gear.rotation.x = Math.PI / 2;
    gear.position.set(-0.22, 0.06, 0.16);
    g.add(gear);
  }

  return { group: g, materials };
}

export function initPwcHero3D(container: HTMLElement, parts: OrbitPartConfig[]) {
  const canvas = container.querySelector<HTMLCanvasElement>('[data-hero-canvas]');
  const pill = container.querySelector<HTMLAnchorElement>('[data-hover-pill]');
  const pillName = container.querySelector<HTMLElement>('[data-pill-name]');
  const pillMeta = container.querySelector<HTMLElement>('[data-pill-meta]');
  if (!canvas) return;

  // Test WebGL support gracefully
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    container.classList.add('is-fallback');
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);

  // Realistic Studio Environment Reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // Harmonized lighting echoing Arctic-Cyan sky & Speed-Orange sunset glow
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(5, 8, 7);
  scene.add(keyLight);

  const cyanRim = new THREE.DirectionalLight(0x7beeff, 2.0);
  cyanRim.position.set(-6, 5, -4);
  scene.add(cyanRim);

  const sunsetBounce = new THREE.DirectionalLight(0xff7730, 2.1);
  sunsetBounce.position.set(0, -5, 4);
  scene.add(sunsetBounce);

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const mats = createMaterials();
  const craftGroup = buildSculptedJetSki(mats);
  craftGroup.position.set(0, -0.22, 0);
  craftGroup.rotation.set(0.14, -0.42, 0.04);
  worldGroup.add(craftGroup);

  // Optional custom GLB override hook
  const customModels = (window as unknown as { __SPEED_GLB_MODELS__?: Record<string, string> }).__SPEED_GLB_MODELS__;
  if (customModels?.jetski) {
    tryLoadCustomGlb(customModels.jetski).then((loaded) => {
      if (!loaded) return;
      craftGroup.clear();
      craftGroup.add(loaded);
    });
  }

  // Orbiting 3D mechanical parts
  const orbitRuntimes: OrbitRuntime[] = [];
  const hitMeshes: THREE.Mesh[] = [];
  const hitGeo = new THREE.SphereGeometry(0.86, 12, 12);
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

  parts.forEach((cfg, idx) => {
    const built = buildPartModel(cfg.slug);
    const holder = new THREE.Group();
    holder.add(built.group);

    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.userData = { index: idx };
    holder.add(hitMesh);
    hitMeshes.push(hitMesh);

    const basePos = new THREE.Vector3(...cfg.anchor);
    holder.position.copy(reducedMotion ? basePos : new THREE.Vector3(0, -0.1, -0.8));
    holder.scale.setScalar(reducedMotion ? 0.92 : 0.05);
    worldGroup.add(holder);

    orbitRuntimes.push({
      config: cfg,
      group: holder,
      hitMesh,
      materials: built.materials,
      basePos,
      phase: idx * 0.95,
      hoverScale: 1,
      spinSpeed: [0.32 + (idx % 3) * 0.1, 0.45 + (idx % 2) * 0.15],
    });
  });

  // Sizing helper (adapts gracefully from 390px mobile to 1920px desktop)
  const resize = () => {
    const rect = container.getBoundingClientRect();
    const w = Math.max(rect.width, 320);
    const h = Math.max(rect.height, 480);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const isNarrow = w < 760;
    camera.position.set(0, isNarrow ? 0.45 : 0.72, isNarrow ? 15.4 : 9.4);
    camera.lookAt(0, isNarrow ? 0.25 : -0.05, 0);
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  // Pointer parallax & Raycaster hover detection
  const pointer = { nx: 0, ny: 0, targetX: 0, targetY: 0 };
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(99, 99);
  let hoveredIdx = -1;
  let tappedIdx = -1;
  let pointerInside = false;

  const updateNdc = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    pointer.targetX = ndc.x;
    pointer.targetY = ndc.y;
  };

  container.addEventListener('pointermove', (e) => {
    pointerInside = true;
    updateNdc(e.clientX, e.clientY);
  });

  container.addEventListener('pointerleave', () => {
    pointerInside = false;
    pointer.targetX = 0;
    pointer.targetY = 0;
    ndc.set(99, 99);
    if (tappedIdx === -1) hoveredIdx = -1;
  });

  canvas.addEventListener('click', (e) => {
    updateNdc(e.clientX, e.clientY);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    if (hits.length) {
      const idx = hits[0].object.userData.index as number;
      const isTouch = window.matchMedia('(hover: none)').matches;
      if (isTouch && tappedIdx !== idx) {
        tappedIdx = idx;
        hoveredIdx = idx;
        return;
      }
      window.location.href = orbitRuntimes[idx].config.href;
    } else {
      tappedIdx = -1;
      hoveredIdx = -1;
    }
  });

  const projectPos = new THREE.Vector3();
  const startTime = performance.now();
  let isVisible = true;
  let rafId = 0;

  const easeOutBack = (t: number) => {
    const c1 = 1.45;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  const animate = (now: number) => {
    if (!isVisible) return;
    rafId = requestAnimationFrame(animate);

    const elapsed = (now - startTime) / 1000;
    pointer.nx += (pointer.targetX - pointer.nx) * 0.065;
    pointer.ny += (pointer.targetY - pointer.ny) * 0.065;

    // 1. Entrance choreography for center Jet Ski
    const craftT = reducedMotion ? 1 : Math.min(1, elapsed / 0.85);
    const craftScale = reducedMotion ? 1 : 0.56 + 0.44 * easeOutBack(craftT);
    craftGroup.scale.setScalar(craftScale);

    // Subtle ocean buoyancy + mouse sway interaction
    const isNarrowFrame = container.getBoundingClientRect().width < 760;
    const bob = reducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.09;
    const roll = reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.032;
    craftGroup.position.y = (isNarrowFrame ? 0.42 : -0.22) + bob;
    craftGroup.rotation.y = -0.42 + pointer.nx * 0.28 + (reducedMotion ? 0 : (1 - craftT) * -0.35);
    craftGroup.rotation.x = 0.14 - pointer.ny * 0.14;
    craftGroup.rotation.z = 0.04 + roll - pointer.nx * 0.06;

    // 2. Raycast hovered 3D part
    if (pointerInside && tappedIdx === -1) {
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      hoveredIdx = hits.length ? (hits[0].object.userData.index as number) : -1;
    }
    canvas.style.cursor = hoveredIdx >= 0 ? 'pointer' : 'default';

    // 3. Orbiting 3D parts animation & hover feedback
    const isNarrow = container.getBoundingClientRect().width < 760;
    const spreadX = isNarrow ? 0.66 : 1;
    const spreadY = isNarrow ? 0.9 : 1;

    orbitRuntimes.forEach((rt, i) => {
      const partDelay = 0.42 + i * 0.08;
      const partT = reducedMotion ? 1 : Math.max(0, Math.min(1, (elapsed - partDelay) / 0.72));
      const eased = reducedMotion ? 1 : easeOutBack(partT);

      const targetX = rt.basePos.x * spreadX + pointer.nx * (0.24 + (i % 2) * 0.08);
      const targetY =
        rt.basePos.y * spreadY +
        (reducedMotion ? 0 : Math.sin(elapsed * 1.35 + rt.phase) * 0.13) +
        pointer.ny * 0.18;
      const targetZ = rt.basePos.z;

      rt.group.position.set(targetX * eased, -0.1 + (targetY + 0.1) * eased, -0.6 + (targetZ + 0.6) * eased);

      const isHovered = i === hoveredIdx;
      const targetHoverScale = isHovered ? 1.24 : hoveredIdx >= 0 ? 0.94 : 1;
      rt.hoverScale += (targetHoverScale - rt.hoverScale) * 0.12;
      rt.group.scale.setScalar(Math.max(0.02, (isNarrow ? 0.76 : 0.92) * eased * rt.hoverScale));

      if (!reducedMotion) {
        const speedFactor = isHovered ? 0.25 : 1;
        rt.group.rotation.y += 0.008 * rt.spinSpeed[1] * speedFactor;
        rt.group.rotation.x = Math.sin(elapsed * 0.7 + rt.phase) * 0.22;
      }

      // Subtle rim emissive highlight when hovered
      rt.materials.forEach((m) => {
        const targetGlow = isHovered ? 0.24 : 0;
        if (!m.emissive) return;
        if (isHovered) m.emissive.setHex(0xf26a21);
        m.emissiveIntensity += (targetGlow - m.emissiveIntensity) * 0.15;
      });
    });

    // 4. Update floating hover-only pill tag ("词条展开")
    if (pill && pillName && pillMeta) {
      if (hoveredIdx >= 0) {
        const rt = orbitRuntimes[hoveredIdx];
        projectPos.copy(rt.group.position);
        projectPos.project(camera);
        const rect = container.getBoundingClientRect();
        const px = (projectPos.x * 0.5 + 0.5) * rect.width;
        const py = (-projectPos.y * 0.5 + 0.5) * rect.height;
        const clampedX = Math.max(115, Math.min(rect.width - 115, px));
        const clampedY = Math.max(92, Math.min(rect.height - 96, py - 56));
        pill.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -50%) scale(1)`;
        pill.classList.add('is-visible');
        pill.href = rt.config.href;
        pillName.textContent = rt.config.name;
        pillMeta.textContent = `${rt.config.specCount} Specs · ${rt.config.metric} →`;
      } else {
        pill.classList.remove('is-visible');
      }
    }

    renderer.render(scene, camera);
  };

  // Pause WebGL render loop when scrolled off-screen to preserve battery & GPU
  const visObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
      if (isVisible) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(animate);
      }
    },
    { threshold: 0.02 }
  );
  visObserver.observe(container);

  rafId = requestAnimationFrame(animate);
}
