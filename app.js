import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ebdce);
scene.fog = new THREE.FogExp2(0xb7cbd6, 0.0024);

const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 900);
camera.position.set(58, 33, 66);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 17, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.minDistance = 8;
controls.maxDistance = 210;
controls.maxPolarAngle = Math.PI * 0.495;
controls.autoRotateSpeed = 0.55;
controls.update();

const extraClipMats = [];
const model = new THREE.Group();
model.name = 'TempleOfHeaven_HallOfPrayer';
scene.add(model);
const envGroup = new THREE.Group();
envGroup.name = 'Environment';
model.add(envGroup);
const hallRoot = new THREE.Group();
hallRoot.name = 'HallOfPrayer';
model.add(hallRoot);

// ---------- procedural textures ----------
function makeTexture(w, h, draw, repeatX = 1, repeatY = 1, clamp = false) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
function noise(x, w, h, alpha = 0.08) {
  for (let i = 0; i < w * h * 0.18; i++) {
    x.fillStyle = `rgba(0,0,0,${Math.random() * alpha})`;
    x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}

const roofTex = makeTexture(256, 256, (x, w, h) => {
  x.fillStyle = '#0e225c'; x.fillRect(0, 0, w, h);
  const cols = 8, rows = 12;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = c * w / cols + (r % 2 ? w / cols / 2 : 0);
      const py = r * h / rows;
      x.fillStyle = (r + c) % 3 === 0 ? '#173b8f' : '#102e78';
      x.beginPath();
      x.arc(px, py + 10, w / cols * 0.58, 0, Math.PI, true);
      x.fill();
      x.strokeStyle = 'rgba(120,180,255,0.36)'; x.lineWidth = 1.2;
      x.stroke();
      x.fillStyle = 'rgba(150,205,255,0.18)';
      x.fillRect(px - w / cols * 0.5, py + 8, w / cols, 2);
      x.fillStyle = 'rgba(0,0,0,0.25)';
      x.fillRect(px - w / cols * 0.5, py + 12, w / cols, 1.2);
    }
  }
  noise(x, w, h, 0.04);
}, 16, 6);

const marbleTex = makeTexture(512, 512, (x, w, h) => {
  x.fillStyle = '#ddd6c7'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) {
    x.strokeStyle = `rgba(110,112,105,${0.04 + Math.random() * 0.10})`;
    x.lineWidth = 0.6 + Math.random() * 1.8;
    x.beginPath();
    let px = Math.random() * w, py = Math.random() * h;
    x.moveTo(px, py);
    for (let k = 0; k < 5; k++) { px += (Math.random() - 0.5) * 130; py += (Math.random() - 0.5) * 80; x.lineTo(px, py); }
    x.stroke();
  }
  noise(x, w, h, 0.045);
}, 2.5, 2.5);

const stoneTex = makeTexture(512, 512, (x, w, h) => {
  x.fillStyle = '#a49b88'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1100; i++) {
    x.fillStyle = `rgba(${40 + Math.random() * 90},${40 + Math.random() * 80},${35 + Math.random() * 70},${Math.random() * 0.10})`;
    x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 1 + Math.random() * 4);
  }
  for (let y = 0; y < h; y += 64) {
    x.strokeStyle = 'rgba(50,48,42,0.18)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke();
  }
}, 6, 6);

const redTex = makeTexture(256, 256, (x, w, h) => {
  x.fillStyle = '#8f2723'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 2200; i++) {
    x.fillStyle = `rgba(${30 + Math.random() * 70},0,0,${Math.random() * 0.10})`;
    x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }
}, 3, 3);

const doorTex = makeTexture(512, 1024, (x, w, h) => {
  x.fillStyle = '#7d1f1c'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#a12d27'; x.fillRect(14, 14, w - 28, h - 28);
  x.strokeStyle = '#d7b26b'; x.lineWidth = 5; x.strokeRect(26, 26, w - 52, h - 52);
  // lattice
  x.strokeStyle = 'rgba(230,196,123,0.85)'; x.lineWidth = 3;
  const top = 140, bottom = h - 180;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 5; j++) {
      const px = 55 + i * 100, py = top + j * 120;
      x.strokeRect(px, py, 78, 98);
      x.beginPath(); x.moveTo(px + 39, py); x.lineTo(px + 39, py + 98); x.moveTo(px, py + 49); x.lineTo(px + 78, py + 49); x.stroke();
    }
  }
  // studs
  x.fillStyle = '#e5c37d';
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) {
    x.beginPath(); x.arc(70 + i * 93, 70 + j * 130, 5, 0, Math.PI * 2); x.fill();
  }
  x.fillStyle = '#d7b26b'; x.fillRect(40, h - 120, w - 80, 5);
  noise(x, w, h, 0.06);
}, 1, 1, true);

const floorTex = makeTexture(1024, 1024, (x, w, h) => {
  x.fillStyle = '#2a1714'; x.fillRect(0, 0, w, h);
  x.translate(w / 2, h / 2);
  for (let i = 10; i >= 0; i--) {
    x.strokeStyle = i % 2 ? 'rgba(218,180,105,0.72)' : 'rgba(126,61,40,0.8)';
    x.lineWidth = i % 2 ? 4 : 9;
    x.beginPath(); x.arc(0, 0, 44 + i * 43, 0, Math.PI * 2); x.stroke();
  }
  for (let k = 0; k < 8; k++) {
    x.save(); x.rotate(k * Math.PI / 4);
    x.strokeStyle = 'rgba(218,180,105,0.5)'; x.lineWidth = 4;
    x.beginPath(); x.moveTo(72, 0); x.bezierCurveTo(160, -42, 250, 42, 340, 0); x.stroke();
    x.restore();
  }
  x.fillStyle = 'rgba(218,180,105,0.8)';
  x.beginPath(); x.arc(0, 0, 26, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#2a1714';
  x.beginPath(); x.arc(0, 0, 12, 0, Math.PI * 2); x.fill();
}, 1, 1, true);

const beamTex = makeTexture(512, 128, (x, w, h) => {
  x.fillStyle = '#123c37'; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(213,178,103,0.72)'; x.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const px = i * 64 + 18;
    x.beginPath();
    x.moveTo(px, 24);
    x.bezierCurveTo(px + 22, 8, px + 46, 40, px + 62, 22);
    x.bezierCurveTo(px + 42, 56, px + 20, 20, px, 24);
    x.stroke();
    x.beginPath(); x.arc(px + 32, 86, 8, 0, Math.PI * 2); x.stroke();
  }
  x.fillStyle = 'rgba(213,178,103,0.18)'; x.fillRect(0, 108, w, 4);
}, 5, 1);

const caissonTex = makeTexture(1024, 1024, (x, w, h) => {
  x.fillStyle = '#0c2b31'; x.fillRect(0, 0, w, h);
  x.translate(w / 2, h / 2);
  for (let i = 8; i >= 0; i--) {
    const r = i * 58 + 40;
    x.strokeStyle = i % 2 ? 'rgba(213,178,103,0.62)' : 'rgba(86,175,164,0.55)';
    x.lineWidth = 5;
    x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = 'rgba(213,178,103,0.14)'; x.lineWidth = 1;
    x.beginPath(); x.arc(0, 0, r - 12, 0, Math.PI * 2); x.stroke();
  }
  // stylised dragon / cloud coils
  for (let k = 0; k < 8; k++) {
    x.save(); x.rotate(k * Math.PI / 4);
    x.strokeStyle = k % 2 ? 'rgba(213,178,103,0.75)' : 'rgba(100,190,176,0.7)';
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(80, 0);
    x.bezierCurveTo(170, -55, 250, 45, 330, 0);
    x.bezierCurveTo(250, 34, 170, -25, 80, 0);
    x.stroke();
    x.fillStyle = 'rgba(213,178,103,0.8)';
    x.beginPath(); x.arc(95, -2, 7, 0, Math.PI * 2); x.fill();
    x.restore();
  }
  x.fillStyle = 'rgba(213,178,103,0.85)';
  x.beginPath(); x.arc(0, 0, 26, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#0c2b31';
  x.beginPath(); x.arc(0, 0, 12, 0, Math.PI * 2); x.fill();
}, 1, 1, true);

const groundTex = makeTexture(512, 512, (x, w, h) => {
  x.fillStyle = '#6e7450'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) {
    x.fillStyle = `rgba(${45 + Math.random() * 50},${60 + Math.random() * 55},${30 + Math.random() * 40},${Math.random() * 0.18})`;
    x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3);
  }
  for (let i = 0; i < 40; i++) {
    x.strokeStyle = `rgba(80,90,50,${Math.random() * 0.12})`;
    x.beginPath(); x.moveTo(Math.random() * w, Math.random() * h); x.lineTo(Math.random() * w, Math.random() * h); x.stroke();
  }
}, 18, 18);

// ---------- materials ----------
const mats = {
  roof: new THREE.MeshStandardMaterial({ map: roofTex, color: 0xffffff, roughness: 0.48, metalness: 0.07, side: THREE.DoubleSide }),
  hallRoof: null,
  wallInner: new THREE.MeshStandardMaterial({ color: 0x5d1917, roughness: 0.82, metalness: 0.03, side: THREE.BackSide }),
  roofUnder: new THREE.MeshStandardMaterial({ color: 0x163b36, roughness: 0.72, metalness: 0.08, side: THREE.DoubleSide }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd6a84f, roughness: 0.24, metalness: 0.88 }),
  goldDark: new THREE.MeshStandardMaterial({ color: 0x9b6d2e, roughness: 0.36, metalness: 0.72 }),
  red: new THREE.MeshStandardMaterial({ map: redTex, color: 0xc9a08f, roughness: 0.62, metalness: 0.05 }),
  redDark: new THREE.MeshStandardMaterial({ color: 0x5e1717, roughness: 0.72, metalness: 0.04 }),
  teal: new THREE.MeshStandardMaterial({ map: beamTex, color: 0xb9d4cb, roughness: 0.58, metalness: 0.08 }),
  tealDark: new THREE.MeshStandardMaterial({ color: 0x123d38, roughness: 0.66, metalness: 0.06 }),
  marble: new THREE.MeshStandardMaterial({ map: marbleTex, color: 0xf0eadb, roughness: 0.65, metalness: 0.02 }),
  stone: new THREE.MeshStandardMaterial({ map: stoneTex, color: 0xb9ae97, roughness: 0.86, metalness: 0.02 }),
  door: new THREE.MeshStandardMaterial({ map: doorTex, color: 0xd6b9a1, roughness: 0.56, metalness: 0.05, side: THREE.DoubleSide }),
  caisson: new THREE.MeshStandardMaterial({ map: caissonTex, color: 0xffe2a8, roughness: 0.5, metalness: 0.16, side: THREE.DoubleSide }),
  floorInlay: new THREE.MeshStandardMaterial({ map: floorTex, color: 0xffffff, roughness: 0.52, metalness: 0.14, side: THREE.DoubleSide }),
  dragon: new THREE.MeshStandardMaterial({ color: 0x7d1c1c, roughness: 0.5, metalness: 0.12 }),
  ground: new THREE.MeshStandardMaterial({ map: groundTex, color: 0xb1b393, roughness: 0.95, metalness: 0.0 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x29412b, roughness: 0.92, metalness: 0.0 }),
  leaf2: new THREE.MeshStandardMaterial({ color: 0x3c5434, roughness: 0.92, metalness: 0.0 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x3f3024, roughness: 0.95, metalness: 0.0 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x8fd8e8, emissive: 0x3ca1b8, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.1 }),
  lantern: new THREE.MeshStandardMaterial({ color: 0xffd88a, emissive: 0xff9d3c, emissiveIntensity: 1.5, roughness: 0.35, metalness: 0.2 }),
};
mats.hallRoof = mats.roof.clone();

// ---------- helpers ----------
function addMesh(geo, mat, x, y, z, opts = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast !== false;
  m.receiveShadow = opts.receive !== false;
  if (opts.rot) m.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
  (opts.parent || hallRoot).add(m);
  return m;
}
function box(w, h, d, mat, x, y, z, opts = {}) {
  return addMesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, opts);
}
function cylinder(rTop, rBot, h, mat, x, y, z, opts = {}) {
  return addMesh(new THREE.CylinderGeometry(rTop, rBot, h, opts.seg || 32, 1, !!opts.open), mat, x, y, z, opts);
}
function torus(r, tube, mat, x, y, z, opts = {}) {
  const m = addMesh(new THREE.TorusGeometry(r, tube, opts.radial || 8, opts.tubular || 96), mat, x, y, z, opts);
  m.rotation.x = Math.PI / 2;
  if (opts.rotateZ) m.rotation.z = opts.rotateZ;
  return m;
}

// ---------- sky ----------
const skyGeo = new THREE.SphereGeometry(480, 32, 20);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: { uTop: { value: new THREE.Color(0x4f82a8) }, uBottom: { value: new THREE.Color(0xd7e3e5) }, uSun: { value: new THREE.Vector3(0.62, 0.45, -0.64).normalize() } },
  vertexShader: `varying vec3 vWorld; void main(){ vWorld = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    varying vec3 vWorld; uniform vec3 uTop,uBottom,uSun;
    void main(){
      float h = clamp(vWorld.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 col = mix(uBottom, uTop, pow(h, 0.72));
      float sd = max(dot(normalize(vWorld), normalize(uSun)), 0.0);
      col += vec3(1.0,0.82,0.55) * pow(sd, 24.0) * 0.32;
      col += vec3(1.0,0.90,0.72) * pow(sd, 4.0) * 0.06;
      gl_FragColor = vec4(col,1.0);
    }`
});
const sky = new THREE.Mesh(skyGeo, skyMat);
sky.frustumCulled = false;
scene.add(sky);

// clouds
const cloudTex = makeTexture(512, 256, (x, w, h) => {
  x.clearRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) {
    const px = Math.random() * w, py = h * 0.35 + Math.random() * h * 0.3;
    const r = 25 + Math.random() * 90;
    const gr = x.createRadialGradient(px, py, 0, px, py, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.16)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
  }
}, 1, 1, true);
for (let i = 0; i < 7; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.32, depthWrite: false }));
  s.scale.set(160 + Math.random() * 120, 55 + Math.random() * 30, 1);
  s.position.set((Math.random() - 0.5) * 420, 110 + Math.random() * 70, -180 - Math.random() * 120);
  scene.add(s);
}

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0xd9edff, 0x63583e, 1.25));
const sun = new THREE.DirectionalLight(0xffe3b9, 3.0);
sun.position.set(85, 125, 70);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -95;
sun.shadow.camera.right = 95;
sun.shadow.camera.top = 95;
sun.shadow.camera.bottom = -95;
sun.shadow.camera.near = 10;
sun.shadow.camera.far = 300;
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun);
const fill = new THREE.DirectionalLight(0x9fc7e8, 0.65);
fill.position.set(-60, 45, -70);
scene.add(fill);
const ambient = new THREE.AmbientLight(0xf1e6d2, 0.22);
scene.add(ambient);

// ---------- ground / environment ----------
const ground = addMesh(new THREE.PlaneGeometry(520, 520), mats.ground, 0, -0.08, 0, { parent: envGroup, cast: false });
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;

const apron = addMesh(new THREE.CircleGeometry(46, 96), mats.stone, 0, 0.02, 0, { parent: envGroup, cast: false });
apron.rotation.x = -Math.PI / 2;
apron.receiveShadow = true;

const path = addMesh(new THREE.PlaneGeometry(16, 170), mats.stone, 0, 0.035, 0, { parent: envGroup, cast: false });
path.rotation.x = -Math.PI / 2;
path.receiveShadow = true;

// enclosure wall
function wallSegment(x, z, w, d, h = 3.8) {
  const wall = box(w, h, d, mats.red, x, h / 2, z, { parent: envGroup });
  wall.castShadow = true;
  box(w + 0.8, 0.35, d + 0.8, mats.roof, x, h + 0.2, z, { parent: envGroup });
  return wall;
}
wallSegment(0, 86, 176, 1.4);
wallSegment(0, -86, 176, 1.4);
wallSegment(86, 0, 1.4, 172);
wallSegment(-86, 0, 1.4, 172);

function miniHall(x, z, w, d, h, rot = 0) {
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  grp.rotation.y = rot;
  envGroup.add(grp);
  box(w, h, d, mats.red, 0, h / 2, 0, { parent: grp });
  box(w + 1.4, 0.35, d + 1.4, mats.stone, 0, 0.18, 0, { parent: grp });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.85, 4), mats.roof);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = d / w;
  roof.position.y = h + h * 0.42;
  roof.castShadow = true;
  grp.add(roof);
  box(0.5, h * 0.5, 0.5, mats.gold, 0, h + h * 0.88, 0, { parent: grp });
  // door
  box(w * 0.28, h * 0.6, 0.1, mats.door, 0, h * 0.32, d / 2 + 0.06, { parent: grp });
  return grp;
}
miniHall(0, -58, 22, 10, 6);
miniHall(0, 58, 18, 8, 5);
miniHall(-66, -4, 24, 7, 4.5);
miniHall(66, -4, 24, 7, 4.5);
miniHall(62, 38, 18, 6, 4, -0.08);

// trees
let seed = 20261022;
function rand(a = 0, b = 1) {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return a + (b - a) * (seed / 4294967296);
}
for (let i = 0; i < 58; i++) {
  const angle = rand(0, Math.PI * 2);
  const radius = rand(48, 82);
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  if (Math.abs(x) < 12 || Math.abs(z) < 12) continue;
  const grp = new THREE.Group();
  grp.position.set(x, 0, z);
  envGroup.add(grp);
  const h = rand(7, 15);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, h * 0.45, 6), mats.trunk);
  trunk.position.y = h * 0.22; trunk.castShadow = false; grp.add(trunk);
  for (let k = 0; k < 3; k++) {
    const foliage = new THREE.Mesh(new THREE.ConeGeometry(rand(1.7, 2.8), h * (0.45 + k * 0.16), 7), k % 2 ? mats.leaf : mats.leaf2);
    foliage.position.y = h * (0.36 + k * 0.18);
    foliage.castShadow = false;
    grp.add(foliage);
  }
}

// distant tree line
for (let i = 0; i < 40; i++) {
  const a = rand(0, Math.PI * 2), r = rand(95, 150);
  const m = new THREE.Mesh(new THREE.ConeGeometry(rand(5, 10), rand(12, 25), 6), mats.leaf);
  m.position.set(Math.cos(a) * r, 7, Math.sin(a) * r);
  envGroup.add(m);
}

// ---------- terrace / 祈谷坛 ----------
const terraceGroup = new THREE.Group();
terraceGroup.name = 'Terraces';
hallRoot.add(terraceGroup);
const terraceTiers = [
  { r: 34, h: 2.0, y: 1.0 },
  { r: 30, h: 2.0, y: 3.0 },
  { r: 26, h: 2.0, y: 5.0 },
];
for (const t of terraceTiers) {
  addMesh(new THREE.CylinderGeometry(t.r, t.r + 0.25, t.h, 96, 1, false), mats.marble, 0, t.y, 0, { parent: terraceGroup });
  addMesh(new THREE.CylinderGeometry(t.r + 0.35, t.r + 0.35, 0.25, 96), mats.stone, 0, t.y + t.h / 2 - 0.12, 0, { parent: terraceGroup });
}
// top floor
addMesh(new THREE.CylinderGeometry(25.8, 25.8, 0.25, 96), mats.marble, 0, 5.95, 0, { parent: terraceGroup });

// balustrades
function balustrade(radius, y, count, parent) {
  const grp = new THREE.Group();
  parent.add(grp);
  for (let i = 0; i < count; i++) {
    const a = i / count * Math.PI * 2;
    const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.1, 6), mats.marble);
    post.position.set(x, y + 0.55, z);
    post.castShadow = true; grp.add(post);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 6, 5), mats.marble);
    cap.position.set(x, y + 1.15, z);
    grp.add(cap);
    if (i % 4 === 0) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.55, 0.10), mats.marble);
      panel.position.set(Math.cos(a) * radius, y + 0.55, Math.sin(a) * radius);
      panel.rotation.y = -a;
      panel.castShadow = true;
      grp.add(panel);
    }
  }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.07, 5, 96), mats.marble);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = y + 1.0;
  grp.add(rail);
  return grp;
}
balustrade(33.4, 2.0, 48, terraceGroup);
balustrade(29.4, 4.0, 44, terraceGroup);
balustrade(25.4, 6.0, 40, terraceGroup);

// stairs
function stairs(dir, radius = 34, top = 6.0) {
  const grp = new THREE.Group();
  terraceGroup.add(grp);
  grp.rotation.y = dir;
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    const w = 7.5;
    const h = (i + 1) * top / steps;
    const d = 0.7;
    const z = radius + (steps - i) * d;
    const step = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.marble);
    step.position.set(0, h / 2, z);
    step.castShadow = true; step.receiveShadow = true;
    grp.add(step);
    const railL = new THREE.Mesh(new THREE.BoxGeometry(0.22, h + 1.0, 0.22), mats.marble);
    railL.position.set(-w / 2, (h + 1.0) / 2, z);
    grp.add(railL);
    const railR = railL.clone(); railR.position.x = w / 2; grp.add(railR);
  }
  // central carved slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2.4, top + 0.8, 5.2), mats.stone);
  slab.position.set(0, top / 2, radius + 4.2);
  slab.rotation.x = -0.32;
  slab.castShadow = true;
  grp.add(slab);
  return grp;
}
for (const dir of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) stairs(dir);

// ---------- main hall ----------
const wallGroup = new THREE.Group();
wallGroup.name = 'WallsAndDoors';
hallRoot.add(wallGroup);
const roofGroup = new THREE.Group();
roofGroup.name = 'Roofs';
hallRoot.add(roofGroup);
const columnGroup = new THREE.Group();
columnGroup.name = 'Columns';
hallRoot.add(columnGroup);
const bracketGroup = new THREE.Group();
bracketGroup.name = 'Dougong';
hallRoot.add(bracketGroup);
const interiorGroup = new THREE.Group();
interiorGroup.name = 'Interior';
hallRoot.add(interiorGroup);

const FLOOR = 6.2;
const HALL_R = 13.7;

// wall
const wall = addMesh(new THREE.CylinderGeometry(HALL_R, HALL_R, 6.6, 96, 1, true), mats.red, 0, FLOOR + 3.3, 0, { parent: wallGroup });
wall.material = mats.red.clone();
wall.material.side = THREE.DoubleSide;
wall.material.clippingPlanes = [];
wall.material.needsUpdate = true;
// base and top bands
torus(HALL_R + 0.08, 0.22, mats.gold, 0, FLOOR + 0.2, 0, { parent: wallGroup });
torus(HALL_R + 0.08, 0.20, mats.gold, 0, FLOOR + 6.5, 0, { parent: wallGroup });

// doors / windows
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  const isMain = i % 3 === 0;
  const w = isMain ? 3.0 : 2.0;
  const h = isMain ? 5.0 : 3.8;
  const y = FLOOR + (isMain ? 2.6 : 2.1);
  const x = Math.cos(a) * (HALL_R + 0.05);
  const z = Math.sin(a) * (HALL_R + 0.05);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mats.door);
  door.position.set(x, y, z);
  door.rotation.y = -a + Math.PI / 2;
  door.castShadow = false;
  wallGroup.add(door);
  // gold frame
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.16, 0.10), mats.gold);
  frame.position.set(x, y + h / 2 + 0.08, z);
  frame.rotation.y = -a + Math.PI / 2;
  wallGroup.add(frame);
  const frame2 = frame.clone(); frame2.position.y = y - h / 2 - 0.08; wallGroup.add(frame2);
}

// drum bands between eaves
function drum(y, h, r) {
  const d = addMesh(new THREE.CylinderGeometry(r, r, h, 72, 1, true), mats.red, 0, y, 0, { parent: wallGroup });
  d.material = mats.red.clone(); d.material.side = THREE.DoubleSide;
  extraClipMats.push(d.material);
  torus(r + 0.06, 0.16, mats.gold, 0, y + h / 2, 0, { parent: wallGroup });
  torus(r + 0.06, 0.16, mats.gold, 0, y - h / 2, 0, { parent: wallGroup });
  // small lattice windows make the upper drums read as walls, not gaps
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.PI / n;
    const w = Math.min(1.25, r * 0.16), hh = h * 0.56;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), mats.door);
    panel.position.set(Math.cos(a) * (r + 0.03), y, Math.sin(a) * (r + 0.03));
    panel.rotation.y = -a + Math.PI / 2;
    wallGroup.add(panel);
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.08, 0.06), mats.gold);
    f1.position.set(Math.cos(a) * (r + 0.05), y + hh / 2 + 0.05, Math.sin(a) * (r + 0.05));
    f1.rotation.y = -a + Math.PI / 2;
    wallGroup.add(f1);
    const f2 = f1.clone();
    f2.position.y = y - hh / 2 - 0.05;
    wallGroup.add(f2);
  }
}
drum(18.3, 2.2, 13.4);
drum(24.8, 2.0, 10.4);

// ---------- columns ----------
function column(x, z, h, r, mat, topY = FLOOR + h, key = '') {
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.16, 0.35, 16), mats.stone);
  bottom.position.set(x, FLOOR + 0.18, z); bottom.castShadow = true; columnGroup.add(bottom);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, h, 16), mat);
  c.position.set(x, FLOOR + h / 2, z);
  c.castShadow = true; c.receiveShadow = true;
  c.userData.info = key;
  columnGroup.add(c);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.35, r * 1.15, 0.25, 16), mats.gold);
  cap.position.set(x, topY - 0.12, z); cap.castShadow = true; columnGroup.add(cap);
  return c;
}

// dragon columns - 4, 19.2m
const dragonAngles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
for (const a of dragonAngles) {
  const x = Math.cos(a) * 3.4, z = Math.sin(a) * 3.4;
  const c = column(x, z, 19.2, 0.6, mats.dragon, FLOOR + 19.2, 'dragon');
  // gold rings / dragon bands
  for (let k = 1; k <= 5; k++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.035, 5, 24), mats.gold);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, FLOOR + k * 3.2, z);
    columnGroup.add(ring);
  }
  c.userData.info = 'dragon';
}

// gold columns - 12
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2 + Math.PI / 12;
  const x = Math.cos(a) * 8.6, z = Math.sin(a) * 8.6;
  column(x, z, 13.8, 0.36, mats.red, FLOOR + 13.8, 'gold');
}

// eave columns - 12
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  const x = Math.cos(a) * 14.15, z = Math.sin(a) * 14.15;
  column(x, z, 6.8, 0.30, mats.red, FLOOR + 6.8, 'eave');
}

// child columns - 8
for (let i = 0; i < 8; i++) {
  const a = i / 8 * Math.PI * 2 + Math.PI / 8;
  const x = Math.cos(a) * 4.9, z = Math.sin(a) * 4.9;
  column(x, z, 2.2, 0.24, mats.red, 25.4, 'child');
}

// ring beams
function ringBeam(r, y, tube = 0.22, mat = mats.teal) {
  return torus(r, tube, mat, 0, y, 0, { parent: hallRoot, radial: 6, tubular: 96 });
}
ringBeam(3.4, 25.15, 0.24, mats.red);
ringBeam(8.6, 19.95, 0.26, mats.red);
ringBeam(14.15, 12.9, 0.24, mats.red);
ringBeam(13.4, 17.2, 0.18, mats.teal);
ringBeam(10.4, 23.8, 0.18, mats.teal);
ringBeam(5.0, 25.35, 0.20, mats.gold);

// radial beams / architraves
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, 0.45), mats.teal);
  beam.position.set(Math.cos(a) * 11.4, 19.9, Math.sin(a) * 11.4);
  beam.rotation.y = -a;
  beam.rotation.z = 0.02;
  beam.castShadow = true;
  hallRoot.add(beam);
}
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2 + Math.PI / 12;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.3, 0.42), mats.teal);
  beam.position.set(Math.cos(a) * 6.0, 25.0, Math.sin(a) * 6.0);
  beam.rotation.y = -a;
  beam.castShadow = true;
  hallRoot.add(beam);
}

// ---------- brackets ----------
function makeDougong(scale = 1) {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.55 * scale, 0.28 * scale, 0.55 * scale), mats.gold);
  base.position.y = 0.14 * scale; grp.add(base);
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry((1.55 - i * 0.25) * scale, 0.16 * scale, 0.28 * scale), i % 2 ? mats.teal : mats.red);
    arm.position.y = (0.35 + i * 0.24) * scale;
    arm.castShadow = true;
    grp.add(arm);
    const cross = arm.clone();
    cross.rotation.y = Math.PI / 2;
    grp.add(cross);
    const block = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.16 * scale, 0.18 * scale), mats.gold);
    block.position.y = arm.position.y + 0.14 * scale;
    grp.add(block);
  }
  return grp;
}
const bracketCounts = [
  { r: 14.15, y: 12.8, n: 12, s: 1.0 },
  { r: 8.6, y: 19.8, n: 12, s: 0.9 },
  { r: 3.4, y: 25.0, n: 4, s: 0.85 },
  { r: 4.9, y: 25.1, n: 8, s: 0.65 },
];
for (const ring of bracketCounts) {
  for (let i = 0; i < ring.n; i++) {
    const a = i / ring.n * Math.PI * 2 + (ring.r === 8.6 ? Math.PI / 12 : 0);
    const d = makeDougong(ring.s);
    d.position.set(Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r);
    d.rotation.y = -a;
    d.userData.info = 'dougong';
    bracketGroup.add(d);
  }
}

// ---------- roofs ----------
function roofPoint(rOuter, rInner, yEave, yTop, t) {
  return {
    r: rOuter + (rInner - rOuter) * t,
    y: yEave + (yTop - yEave) * Math.pow(t, 1.56),
  };
}
function makeRoofTier(name, rOuter, rInner, yEave, yTop, ridgeCount, offset = 0) {
  const grp = new THREE.Group();
  grp.name = name;
  grp.userData.baseY = 0;
  roofGroup.add(grp);
  const pts = [];
  pts.push(new THREE.Vector2(rOuter + 1.12, yEave + 0.50));
  pts.push(new THREE.Vector2(rOuter + 0.48, yEave + 0.16));
  pts.push(new THREE.Vector2(rOuter, yEave));
  const N = 18;
  for (let i = 1; i <= N; i++) {
    const p = roofPoint(rOuter, rInner, yEave, yTop, i / N);
    pts.push(new THREE.Vector2(p.r, p.y));
  }
  const geo = new THREE.LatheGeometry(pts, 96);
  const roof = new THREE.Mesh(geo, mats.hallRoof);
  roof.castShadow = true; roof.receiveShadow = true;
  roof.userData.info = 'roof';
  grp.add(roof);

  // underside ring / rafters
  for (let i = 0; i < ridgeCount; i++) {
    const a = i / ridgeCount * Math.PI * 2;
    const curvePts = [];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const p = roofPoint(rOuter, rInner, yEave, yTop, t);
      curvePts.push(new THREE.Vector3(Math.cos(a) * (p.r - 0.05), p.y - 0.28, Math.sin(a) * (p.r - 0.05)));
    }
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.045, 4, false), mats.roofUnder);
    grp.add(rib);
  }
  // tile courses
  for (const t of [0.18, 0.36, 0.54, 0.72, 0.88]) {
    const p = roofPoint(rOuter, rInner, yEave, yTop, t);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(p.r, 0.045, 4, 96), mats.roofUnder);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = p.y + 0.035;
    grp.add(ring);
  }
  // eave trim
  const fascia = new THREE.Mesh(new THREE.TorusGeometry(rOuter + 0.92, 0.10, 5, 96), mats.gold);
  fascia.rotation.x = Math.PI / 2;
  fascia.position.y = yEave + 0.38;
  grp.add(fascia);
  // top closing ring
  const topRing = new THREE.Mesh(new THREE.CylinderGeometry(rInner * 0.94, rInner * 0.94, 0.35, 48, 1, true), mats.redDark);
  topRing.position.y = yTop - 0.05;
  grp.add(topRing);
  grp.userData.offset = offset;
  return grp;
}

const roof1 = makeRoofTier('LowerRoof', 20.0, 16.2, 12.4, 17.1, 24, 5);
const roof2 = makeRoofTier('MiddleRoof', 16.8, 13.0, 19.0, 23.9, 24, 10);
const roof3 = makeRoofTier('UpperRoof', 13.2, 1.15, 25.8, 31.2, 24, 15);

// finial
const finial = new THREE.Group();
finial.name = 'Finial';
finial.position.y = 31.2;
roofGroup.add(finial);
cylinder(0.55, 0.75, 1.1, mats.gold, 0, 0.55, 0, { parent: finial, seg: 24 });
for (let i = 0; i < 4; i++) {
  const s = new THREE.Mesh(new THREE.SphereGeometry(1.05 - i * 0.16, 20, 14), mats.gold);
  s.position.y = 1.35 + i * 0.62;
  s.scale.y = 0.72;
  s.castShadow = true;
  finial.add(s);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85 - i * 0.12, 0.06, 5, 24), mats.goldDark);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 1.0 + i * 0.62;
  finial.add(ring);
}
cylinder(0.22, 0.36, 1.3, mats.gold, 0, 4.15, 0, { parent: finial, seg: 16 });
addMesh(new THREE.SphereGeometry(0.36, 16, 12), mats.gold, 0, 4.9, 0, { parent: finial });

// ---------- interior ----------
// floor
addMesh(new THREE.CylinderGeometry(13.35, 13.35, 0.24, 96), mats.marble, 0, FLOOR + 0.12, 0, { parent: interiorGroup });
torus(12.8, 0.08, mats.gold, 0, FLOOR + 0.26, 0, { parent: interiorGroup });
torus(8.9, 0.08, mats.gold, 0, FLOOR + 0.27, 0, { parent: interiorGroup });
torus(3.6, 0.08, mats.gold, 0, FLOOR + 0.27, 0, { parent: interiorGroup });
const medallion = addMesh(new THREE.CircleGeometry(5.4, 64), mats.floorInlay, 0, FLOOR + 0.28, 0, { parent: interiorGroup, cast: false });
medallion.rotation.x = -Math.PI / 2;

// altar + throne at north
const altar = new THREE.Group();
altar.position.set(0, FLOOR + 0.3, -5.2);
interiorGroup.add(altar);
cylinder(3.3, 3.5, 0.28, mats.marble, 0, 0.14, 0, { parent: altar, seg: 48 });
cylinder(2.6, 2.8, 0.28, mats.marble, 0, 0.42, 0, { parent: altar, seg: 48 });
cylinder(1.95, 2.1, 0.28, mats.marble, 0, 0.70, 0, { parent: altar, seg: 48 });
box(3.2, 0.4, 2.0, mats.redDark, 0, 1.05, -0.2, { parent: altar });
box(1.5, 1.8, 0.8, mats.gold, 0, 2.05, -0.1, { parent: altar });
box(1.2, 0.8, 0.12, mats.goldDark, 0, 2.85, -0.35, { parent: altar });
box(2.8, 3.6, 0.25, mats.redDark, 0, 2.4, -1.35, { parent: altar });
const tablet = box(1.0, 2.0, 0.08, mats.gold, 0, 2.75, -1.15, { parent: altar });
// canopy
for (const x of [-1.5, 1.5]) cylinder(0.11, 0.11, 3.2, mats.gold, x, 3.8, -0.1, { parent: altar, seg: 8 });
box(4.0, 0.22, 2.2, mats.teal, 0, 5.35, -0.1, { parent: altar });
box(4.4, 0.28, 2.5, mats.gold, 0, 5.55, -0.1, { parent: altar });
altar.userData.info = 'altar';

// ceiling rings / beams
for (const [r, y] of [[12.6, 19.6], [10.4, 22.2], [7.8, 24.6], [5.2, 26.7]]) {
  torus(r, 0.20, mats.gold, 0, y, 0, { parent: interiorGroup, radial: 6, tubular: 96 });
  torus(r - 0.35, 0.10, mats.teal, 0, y - 0.18, 0, { parent: interiorGroup, radial: 5, tubular: 96 });
}
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.30, 0.34), mats.teal);
  beam.position.set(Math.cos(a) * 8.2, 22.1, Math.sin(a) * 8.2);
  beam.rotation.y = -a;
  beam.castShadow = true;
  interiorGroup.add(beam);
}

// dome + caisson
const domeMat = new THREE.MeshStandardMaterial({ color: 0x12423e, roughness: 0.62, metalness: 0.1, side: THREE.BackSide });
const dome = new THREE.Mesh(new THREE.SphereGeometry(8.2, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
dome.scale.y = 0.62;
dome.position.y = 25.1;
interiorGroup.add(dome);
for (let i = 0; i < 24; i++) {
  const a = i / 24 * Math.PI * 2;
  const pts = [];
  for (let k = 0; k <= 8; k++) {
    const th = k / 8 * Math.PI / 2;
    pts.push(new THREE.Vector3(Math.cos(a) * Math.cos(th) * 8.1, 25.1 + Math.sin(th) * 5.0, Math.sin(a) * Math.cos(th) * 8.1));
  }
  const rib = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.055, 4), mats.gold);
  interiorGroup.add(rib);
}
const caisson = new THREE.Mesh(new THREE.CircleGeometry(3.4, 64), mats.caisson);
caisson.rotation.x = Math.PI / 2;
caisson.position.y = 29.1;
interiorGroup.add(caisson);
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.5 + i * 0.35, 0.09, 5, 64), mats.gold);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 29.0 - i * 0.16;
  interiorGroup.add(ring);
}
const thunderPole = cylinder(0.22, 0.22, 4.8, mats.gold, 0, 31.2, 0, { parent: interiorGroup, seg: 12 });
thunderPole.userData.info = 'caisson';

// hanging lanterns
const lanterns = [];
for (let i = 0; i < 4; i++) {
  const a = i / 4 * Math.PI * 2 + Math.PI / 4;
  const x = Math.cos(a) * 6.2, z = Math.sin(a) * 6.2;
  const chain = cylinder(0.02, 0.02, 5, mats.goldDark, x, 17.5, z, { parent: interiorGroup, seg: 6 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.95, 12), mats.lantern);
  body.position.set(x, 14.7, z);
  interiorGroup.add(body);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.4, 12), mats.gold);
  cap.position.set(x, 15.3, z); interiorGroup.add(cap);
  const light = new THREE.PointLight(0xffb86b, 12, 14, 2);
  light.position.set(x, 14.6, z);
  interiorGroup.add(light);
  lanterns.push(light);
}

// interior warm light
const interiorLight = new THREE.PointLight(0xffc88a, 22, 25, 2);
interiorLight.position.set(0, 13, 0);
interiorGroup.add(interiorLight);
const altarLight = new THREE.PointLight(0xffb35e, 10, 9, 2);
altarLight.position.set(0, 9, -4);
interiorGroup.add(altarLight);

// interior enclosure shown only in the "inside" view, so the space reads as a room
const interiorShell = new THREE.Group();
interiorShell.name = 'InteriorEnclosure';
interiorShell.visible = false;
hallRoot.add(interiorShell);
const shellWall = new THREE.Mesh(new THREE.CylinderGeometry(14.7, 14.7, 6.6, 96, 1, true), mats.wallInner);
shellWall.position.y = FLOOR + 3.3;
interiorShell.add(shellWall);
torus(14.77, 0.18, mats.gold, 0, FLOOR + 0.15, 0, { parent: interiorShell });
torus(14.77, 0.18, mats.gold, 0, FLOOR + 6.45, 0, { parent: interiorShell });
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.1, 0.22), mats.red);
  pilaster.position.set(Math.cos(a) * 14.52, FLOOR + 3.1, Math.sin(a) * 14.52);
  pilaster.rotation.y = -a;
  interiorShell.add(pilaster);
  const niche = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.6), mats.door);
  niche.position.set(Math.cos(a) * 14.58, FLOOR + 2.4, Math.sin(a) * 14.58);
  niche.rotation.y = -a - Math.PI / 2;
  interiorShell.add(niche);
}
// upper enclosure: blocks the exterior in the inside view, without hiding the 28 columns
const upperShellMat = new THREE.MeshStandardMaterial({ color: 0x421a18, roughness: 0.86, metalness: 0.03, side: THREE.BackSide });
const upperShell = new THREE.Mesh(new THREE.CylinderGeometry(14.7, 14.7, 12.8, 96, 1, true), upperShellMat);
upperShell.position.y = FLOOR + 6.6 + 6.4;
interiorShell.add(upperShell);
for (const y of [13.0, 17.2, 21.4, 25.3]) {
  torus(14.77, 0.14, mats.gold, 0, y, 0, { parent: interiorShell });
}
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.10, 12.4, 0.10), mats.goldDark);
  strip.position.set(Math.cos(a) * 14.58, 19.2, Math.sin(a) * 14.58);
  strip.rotation.y = -a;
  interiorShell.add(strip);
  // upper lattice panels break up the tall interior wall
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.4), mats.door);
  panel.position.set(Math.cos(a) * 14.55, 19.4, Math.sin(a) * 14.55);
  panel.rotation.y = -a - Math.PI / 2;
  interiorShell.add(panel);
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 0.10), mats.gold);
  frameTop.position.set(Math.cos(a) * 14.54, 21.65, Math.sin(a) * 14.54);
  frameTop.rotation.y = -a;
  interiorShell.add(frameTop);
  const frameBottom = frameTop.clone();
  frameBottom.position.y = 17.15;
  interiorShell.add(frameBottom);
}
const friezeMat = mats.teal.clone();
friezeMat.side = THREE.BackSide;
const frieze = new THREE.Mesh(new THREE.CylinderGeometry(14.52, 14.52, 0.9, 96, 1, true), friezeMat);
frieze.position.y = 23.35;
interiorShell.add(frieze);
// annulus closes the sky above the outer ceiling ring
const shellCeiling = new THREE.Mesh(new THREE.RingGeometry(8.25, 14.7, 96), new THREE.MeshStandardMaterial({ color: 0x123a36, roughness: 0.74, metalness: 0.08, side: THREE.DoubleSide }));
shellCeiling.rotation.x = -Math.PI / 2;
shellCeiling.position.y = 26.35;
interiorShell.add(shellCeiling);
torus(8.3, 0.16, mats.gold, 0, 26.30, 0, { parent: interiorShell });
torus(14.65, 0.16, mats.gold, 0, 26.30, 0, { parent: interiorShell });
// floor ring fills the gap between the inner floor and the enclosure
const shellFloor = new THREE.Mesh(new THREE.RingGeometry(13.25, 14.7, 96), new THREE.MeshStandardMaterial({ color: 0x3a201d, roughness: 0.72, metalness: 0.06, side: THREE.DoubleSide }));
shellFloor.rotation.x = -Math.PI / 2;
shellFloor.position.y = FLOOR + 0.10;
interiorShell.add(shellFloor);
torus(13.3, 0.08, mats.gold, 0, FLOOR + 0.12, 0, { parent: interiorShell });
torus(14.6, 0.08, mats.gold, 0, FLOOR + 0.12, 0, { parent: interiorShell });

// ---------- hotspots / info ----------
const infoData = {
  overview: {
    title: '祈年殿',
    body: '三重檐圆形攒尖顶，蓝色琉璃瓦象征“天”。殿身不用大梁长檩，由柱、枋、斗拱、梁、椽层层搭接，将三层屋檐的荷载传至 28 根楠木柱与三层汉白玉台基。',
    metrics: [['38', 'm', '通高'], ['32', 'm', '直径'], ['28', '', '根大柱']],
  },
  roof: {
    title: '三重檐 · 圆攒尖顶',
    body: '上、中、下三层蓝色琉璃瓦屋檐层层收进，形成圆攒尖顶。上檐由 4 根龙井柱承托，中檐由 12 根金柱承托，下檐由 12 根檐柱承托；屋面荷载经椽、檩、梁、斗拱传到柱网。',
    metrics: [['3', '', '重屋檐'], ['38', 'm', '通高'], ['蓝', '', '琉璃瓦']],
  },
  dragon: {
    title: '龙井柱 · 四季',
    body: '殿内最内圈 4 根大柱，通高 19.2 米、直径 1.2 米，朱红底漆上沥粉贴金。它们直抵上檐，象征春、夏、秋、冬四季，是整座木构架的核心承重柱。',
    metrics: [['4', '', '根'], ['19.2', 'm', '通高'], ['1.2', 'm', '直径']],
  },
  gold: {
    title: '金柱 · 十二月',
    body: '中层 12 根金柱比龙井柱略细，环向排列，象征一年十二个月。它们与额枋、斗拱共同承托中檐，并与内圈柱、外圈檐柱形成同心圆柱网。',
    metrics: [['12', '', '根'], ['12', '', '个月'], ['环', '', '向柱网']],
  },
  eave: {
    title: '檐柱 · 十二时辰',
    body: '最外圈 12 根檐柱较细，象征一天的十二个时辰。它们支撑下层屋檐，并通过弧形额枋与内圈柱连接，使圆形平面获得稳定的环向刚度。',
    metrics: [['12', '', '根'], ['12', '', '时辰'], ['下', '', '层屋檐']],
  },
  child: {
    title: '童柱 · 结构转换',
    body: '上层的 8 根童柱立于枋木之上，帮助 4 根龙井柱承托上檐，同时让内部四柱在外部看起来仍呈现“每层十二柱”的规整效果。加上童柱，全殿木柱共 36 根。',
    metrics: [['8', '', '根'], ['36', '', '总柱数'], ['上', '', '层屋架']],
  },
  dougong: {
    title: '溜金斗拱',
    body: '祈年殿使用 4 种、200 余攒斗拱。溜金斗拱位于檐步与金步之间，以坐斗为支点，利用杠杆原理平衡内外梁架，把屋檐与上层构架的荷载均匀分解，是三重檐大跨度结构的关键。',
    metrics: [['4', '', '种'], ['200+', '', '攒'], ['榫卯', '', '连接']],
  },
  caisson: {
    title: '九龙藻井 · 雷公柱',
    body: '殿内天花层层收进，汇聚于中央九龙藻井。藻井中心的雷公柱向上连接宝顶，向下悬于殿内，是屋顶中心的重要构件；金色宝顶从殿内仰望，犹如群星中最亮的一点。',
    metrics: [['九', '', '龙藻井'], ['1', '', '雷公柱'], ['金', '', '宝顶']],
  },
  terrace: {
    title: '祈谷坛 · 三层汉白玉',
    body: '祈年殿坐落在三层汉白玉圆形台基上，通高约 6 米。每层设望柱、栏板与四面踏跺，白色石台与蓝色屋顶、朱红殿身形成天、地、人的色彩秩序。',
    metrics: [['3', '', '层台基'], ['6', 'm', '台高'], ['汉白玉', '', '石材']],
  },
  altar: {
    title: '神位与宝座',
    body: '殿内北侧设石台、宝座与神位，是明清皇帝祈谷行礼的空间中心。模型以简化方式表现宝座、屏风与神位，实际陈设与礼制细节更为复杂。',
    metrics: [['北', '', '侧'], ['礼', '', '制空间'], ['祈谷', '', '大典']],
  },
};

const hotspots = [
  { key: 'finial', label: '宝顶', pos: new THREE.Vector3(0, 35.4, 0), views: ['exterior', 'cutaway', 'structure', 'exploded'] },
  { key: 'roof', label: '三重檐', pos: new THREE.Vector3(13.5, 27, 0), views: ['exterior', 'cutaway', 'structure', 'exploded'] },
  { key: 'dougong', label: '斗拱', pos: new THREE.Vector3(13.5, 13.3, 8.2), views: ['exterior', 'cutaway', 'structure', 'exploded'] },
  { key: 'eave', label: '檐柱', pos: new THREE.Vector3(14.2, 9.2, 0), views: ['exterior', 'cutaway', 'structure'] },
  { key: 'terrace', label: '祈谷坛', pos: new THREE.Vector3(0, 3.2, 28), views: ['exterior', 'cutaway', 'structure', 'exploded'] },
  { key: 'dragon', label: '龙井柱', pos: new THREE.Vector3(3.4, 17.2, 0), views: ['cutaway', 'interior', 'structure', 'exploded'] },
  { key: 'gold', label: '金柱', pos: new THREE.Vector3(8.6, 15, 0), views: ['cutaway', 'interior', 'structure', 'exploded'] },
  { key: 'caisson', label: '九龙藻井', pos: new THREE.Vector3(0, 27.3, 0), views: ['cutaway', 'interior', 'structure'] },
  { key: 'altar', label: '神位宝座', pos: new THREE.Vector3(0, 8.5, -5.2), views: ['cutaway', 'interior'] },
];

const hotspotEl = document.getElementById('hotspots');
for (const h of hotspots) {
  const el = document.createElement('div');
  el.className = 'hotspot';
  el.innerHTML = `<em></em><b>${h.label}</b>`;
  el.addEventListener('click', (e) => { e.stopPropagation(); setInfo(h.key); });
  hotspotEl.appendChild(el);
  h.el = el;
}

function setInfo(key) {
  const d = infoData[key] || infoData.overview;
  document.getElementById('info-title').textContent = d.title;
  document.getElementById('info-body').textContent = d.body;
  document.getElementById('info-metrics').innerHTML = d.metrics.map(([v, u, l]) => `<div><b>${v}<small>${u}</small></b><span>${l}</span></div>`).join('');
}

// ---------- picking ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let down = null;
renderer.domElement.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  down = null;
  if (moved > 5) return;
  const r = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([wallGroup, roofGroup, columnGroup, bracketGroup, interiorGroup], true);
  for (const hit of hits) {
    let o = hit.object;
    while (o && !o.userData.info) o = o.parent;
    if (o && o.userData.info) { setInfo(o.userData.info); break; }
  }
});

// ---------- clipping / view states ----------
const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
const clipMats = [mats.hallRoof, mats.red, mats.gold, mats.teal, mats.door, mats.roofUnder, mats.redDark, wall.material, ...extraClipMats];
for (const m of clipMats) { m.clippingPlanes = []; m.clipShadows = true; }
function setClipping(on) {
  for (const m of clipMats) {
    m.clippingPlanes = on ? [clipPlane] : [];
    m.needsUpdate = true;
  }
}

const viewDefs = {
  exterior: { pos: [58, 33, 66], target: [0, 17, 0], fov: 36, roof: true, wall: true, section: false, roofOpacity: 1, exploded: 0 },
  cutaway: { pos: [40, 25, 40], target: [0, 18, 0], fov: 39, roof: true, wall: true, section: true, roofOpacity: 1, exploded: 0 },
  structure: { pos: [52, 31, 56], target: [0, 18, 0], fov: 36, roof: true, wall: true, section: false, roofOpacity: 0.16, exploded: 0 },
  interior: { pos: [0, 11.3, 5.2], target: [0, 18.4, -2.0], fov: 62, roof: false, wall: false, section: false, roofOpacity: 1, exploded: 0 },
  exploded: { pos: [96, 52, 112], target: [0, 27, 0], fov: 44, roof: true, wall: false, section: false, roofOpacity: 0.52, exploded: 1 },
};
let currentView = 'exterior';
let targetPos = new THREE.Vector3(...viewDefs.exterior.pos);
let targetTarget = new THREE.Vector3(...viewDefs.exterior.target);
let targetFov = 36;
let targetExplode = 0;
let targetRoofOpacity = 1;
let roofOpacity = 1;
let explode = 0;
let sectionMode = false;

function applyView(name) {
  const v = viewDefs[name];
  if (!v) return;
  currentView = name;
  targetPos.set(...v.pos);
  targetTarget.set(...v.target);
  targetFov = v.fov;
  targetExplode = v.exploded;
  targetRoofOpacity = v.roofOpacity;
  controls.autoRotate = false;
  document.getElementById('auto-rotate').checked = false;
  sectionMode = v.section;
  setClipping(sectionMode);
  interiorShell.visible = name === 'interior';
  roofGroup.visible = v.roof;
  wallGroup.visible = v.wall;
  terraceGroup.visible = name !== 'interior';
  envGroup.visible = name !== 'interior' && document.getElementById('layer-env').checked;
  sky.visible = name !== 'interior';
  scene.background.set(name === 'interior' ? 0x17100e : 0x9ebdce);
  scene.fog.density = name === 'interior' ? 0.00001 : 0.0024;
  document.querySelectorAll('.view-btn').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  document.getElementById('layer-roof').checked = v.roof;
  document.getElementById('layer-wall').checked = v.wall;
  if (name === 'interior') setInfo('dragon');
  if (name === 'exterior') setInfo('overview');
  if (name === 'cutaway') setInfo('dougong');
  if (name === 'structure') setInfo('roof');
  if (name === 'exploded') setInfo('roof');
}

document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', () => applyView(btn.dataset.view));
});

// layers
document.getElementById('layer-roof').addEventListener('change', (e) => { roofGroup.visible = e.target.checked; });
document.getElementById('layer-wall').addEventListener('change', (e) => { wallGroup.visible = e.target.checked; });
document.getElementById('layer-bracket').addEventListener('change', (e) => { bracketGroup.visible = e.target.checked; });
document.getElementById('layer-env').addEventListener('change', (e) => { if (currentView !== 'interior') envGroup.visible = e.target.checked; });
document.getElementById('auto-rotate').addEventListener('change', (e) => { controls.autoRotate = e.target.checked; });

// ---------- GLB export ----------
document.getElementById('download-glb').addEventListener('click', async () => {
  const btn = document.getElementById('download-glb');
  const old = btn.textContent;
  btn.textContent = '正在导出…';
  try {
    const exporter = new GLTFExporter();
    const buffer = await new Promise((resolve, reject) => {
      exporter.parse(hallRoot, resolve, reject, { binary: true, onlyVisible: true });
    });
    const blob = new Blob([buffer], { type: 'model/gltf-binary' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'temple-of-heaven-hall-of-prayer.glb';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    btn.textContent = '已下载 GLB';
  } catch (err) {
    console.error(err);
    btn.textContent = '导出失败';
  }
  setTimeout(() => { btn.textContent = old; }, 2200);
});

// ---------- hotspots update ----------
const proj = new THREE.Vector3();
function updateHotspots() {
  const w = window.innerWidth, h = window.innerHeight;
  for (const hs of hotspots) {
    const show = hs.views.includes(currentView) && roofGroup.parent && (currentView !== 'interior' || hs.views.includes('interior'));
    if (!show) { hs.el.style.display = 'none'; continue; }
    proj.copy(hs.pos).project(camera);
    if (proj.z > 1 || proj.z < -1) { hs.el.style.display = 'none'; continue; }
    const x = (proj.x * 0.5 + 0.5) * w;
    const y = (-proj.y * 0.5 + 0.5) * h;
    if (x < 0 || x > w || y < 0 || y > h) { hs.el.style.display = 'none'; continue; }
    hs.el.style.display = 'flex';
    hs.el.style.left = x + 'px';
    hs.el.style.top = y + 'px';
  }
}

// ---------- animation ----------
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  if (controls.autoRotate) controls.update();
  else {
    camera.position.lerp(targetPos, 0.055);
    controls.target.lerp(targetTarget, 0.055);
    controls.update();
  }
  camera.fov += (targetFov - camera.fov) * 0.06;
  camera.updateProjectionMatrix();

  // explode
  explode += (targetExplode - explode) * Math.min(1, dt * 4.0);
  const e = explode;
  roof1.position.y = e * 4.2;
  roof2.position.y = e * 8.6;
  roof3.position.y = e * 13.2;
  finial.position.y = 31.2 + e * 17.4;
  wallGroup.position.y = e * 1.6;
  bracketGroup.position.y = e * 0.6;
  // roof opacity
  roofOpacity += (targetRoofOpacity - roofOpacity) * Math.min(1, dt * 4.5);
  mats.hallRoof.opacity = roofOpacity;
  mats.hallRoof.transparent = roofOpacity < 0.995;
  mats.hallRoof.depthWrite = roofOpacity >= 0.995;
  mats.hallRoof.needsUpdate = true;

  // lantern flicker
  for (let i = 0; i < lanterns.length; i++) {
    lanterns[i].intensity = 10 + Math.sin(t * 2.3 + i) * 1.8;
  }
  interiorLight.intensity = 20 + Math.sin(t * 1.2) * 2;

  updateHotspots();
  renderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
}
window.addEventListener('resize', onResize);

// initial
setInfo('overview');
applyView('exterior');
camera.position.set(...viewDefs.exterior.pos);
controls.target.set(...viewDefs.exterior.target);
controls.update();
animate();
setTimeout(() => document.getElementById('loading').classList.add('hide'), 900);
