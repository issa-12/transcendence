// ─────────────────────────────────────────────────────────────
//  3D Library  –  Bookshelf + pull-out & open animation
// ─────────────────────────────────────────────────────────────
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ── Renderer ─────────────────────────────────────────────────
const container = document.getElementById("canvas-container");
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// ── Scene ────────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1525);
scene.fog = new THREE.FogExp2(0x1a1525, 0.015);

// ── Camera ───────────────────────────────────────────────────
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 2.4, 6.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(0, 1.8, 0);
controls.maxPolarAngle = Math.PI * 0.52;
controls.minDistance = 3;
controls.maxDistance = 14;
controls.update();

// ── Lights ───────────────────────────────────────────────────
// Warm ambient fill
scene.add(new THREE.AmbientLight(0xffe8d0, 0.5));

// Hemisphere for gentle top-bottom gradient
const hemi = new THREE.HemisphereLight(0xffeedd, 0x223344, 0.6);
hemi.position.set(0, 10, 0);
scene.add(hemi);

// Key light (warm directional)
const key = new THREE.DirectionalLight(0xfff0d4, 2.0);
key.position.set(4, 8, 5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 25;
key.shadow.camera.left = -6;
key.shadow.camera.right = 6;
key.shadow.camera.top = 6;
key.shadow.camera.bottom = -2;
key.shadow.bias = -0.0005;
scene.add(key);

// Fill light (cool, from the left)
const fill = new THREE.DirectionalLight(0xc8d8ff, 0.5);
fill.position.set(-5, 4, 3);
scene.add(fill);

// Warm reading lamp (above shelf)
const lamp = new THREE.PointLight(0xffcc77, 1.2, 12, 1.5);
lamp.position.set(0, 4.5, 1.5);
lamp.castShadow = true;
lamp.shadow.mapSize.set(512, 512);
scene.add(lamp);

// Subtle accent on each shelf row
const accent1 = new THREE.PointLight(0xff9966, 0.4, 6);
accent1.position.set(-1.5, 1.5, 1.2);
scene.add(accent1);

const accent2 = new THREE.PointLight(0x66aaff, 0.3, 6);
accent2.position.set(1.5, 2.5, 1.5);
scene.add(accent2);

// Warm rim light from behind
const rim = new THREE.PointLight(0xffaa44, 0.3, 8);
rim.position.set(0, 3, -2);
scene.add(rim);

// ── Materials ────────────────────────────────────────────────
// Rich dark walnut for shelf frame
const woodDark = new THREE.MeshStandardMaterial({
  color: 0x4a2c0f,
  roughness: 0.65,
  metalness: 0.05,
});

// Lighter oak for shelf planks
const woodMid = new THREE.MeshStandardMaterial({
  color: 0x6b4226,
  roughness: 0.6,
  metalness: 0.05,
});

// Subtle textured wall
const wallMat = new THREE.MeshStandardMaterial({
  color: 0x2a2540,
  roughness: 0.92,
  metalness: 0.0,
});

// ── Back Wall ────────────────────────────────────────────────
const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 10), wallMat);
wall.position.set(0, 4, -1.8);
wall.receiveShadow = true;
scene.add(wall);

// ── Floor ────────────────────────────────────────────────────
const floorMat = new THREE.MeshStandardMaterial({
  color: 0x1e1832,
  roughness: 0.85,
  metalness: 0.02,
});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.01;
floor.receiveShadow = true;
scene.add(floor);

// ═══════════════════════════════════════════════════════════
//  BOOKSHELF
// ═══════════════════════════════════════════════════════════
const SHELF_W = 4.5;
const SHELF_D = 0.9;
const SHELF_THICK = 0.08;
const SIDE_THICK = 0.1;
const SHELF_ROWS = 3;
const ROW_H = 1.1;
const BASE_Y = 0;
const BOOKS_PER_ROW = 7;

function buildShelf() {
  const shelf = new THREE.Group();
  shelf.name = "shelf";

  const totalH = ROW_H * SHELF_ROWS + SHELF_THICK;

  // ── Side panels ──
  const sideGeo = new THREE.BoxGeometry(SIDE_THICK, totalH, SHELF_D);
  for (const sign of [-1, 1]) {
    const side = new THREE.Mesh(sideGeo, woodDark);
    side.position.set(
      sign * (SHELF_W / 2 + SIDE_THICK / 2),
      BASE_Y + totalH / 2,
      0
    );
    side.castShadow = true;
    side.receiveShadow = true;
    shelf.add(side);
  }

  // ── Horizontal shelves (bottom + between rows + top) ──
  const shelfGeo = new THREE.BoxGeometry(
    SHELF_W + SIDE_THICK * 2,
    SHELF_THICK,
    SHELF_D
  );
  for (let i = 0; i <= SHELF_ROWS; i++) {
    const plank = new THREE.Mesh(shelfGeo, woodMid);
    plank.position.set(0, BASE_Y + i * ROW_H + SHELF_THICK / 2, 0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    shelf.add(plank);
  }

  // ── Back panel ──
  const backGeo = new THREE.BoxGeometry(
    SHELF_W + SIDE_THICK * 2,
    totalH,
    0.04
  );
  const back = new THREE.Mesh(backGeo, woodDark);
  back.position.set(0, BASE_Y + totalH / 2, -SHELF_D / 2 + 0.02);
  shelf.add(back);

  // ── Decorative top crown molding ──
  const crownGeo = new THREE.BoxGeometry(
    SHELF_W + SIDE_THICK * 2 + 0.1,
    0.06,
    SHELF_D + 0.08
  );
  const crown = new THREE.Mesh(crownGeo, woodDark);
  crown.position.set(0, BASE_Y + totalH + 0.03, 0.04);
  crown.castShadow = true;
  shelf.add(crown);

  // ── Base molding ──
  const baseGeo = new THREE.BoxGeometry(
    SHELF_W + SIDE_THICK * 2 + 0.06,
    0.06,
    SHELF_D + 0.06
  );
  const baseMold = new THREE.Mesh(baseGeo, woodDark);
  baseMold.position.set(0, BASE_Y - 0.03, 0.03);
  baseMold.castShadow = true;
  shelf.add(baseMold);

  scene.add(shelf);
  return shelf;
}

const bookshelf = buildShelf();

// ═══════════════════════════════════════════════════════════
//  BOOK BUILDER
// ═══════════════════════════════════════════════════════════
const BOOK_W = 0.5;
const BOOK_H = 0.85;
const BOOK_D = 0.6;
const COVER_T = 0.025;
const BOOK_SPACING = 0.06;

const BOOK_COLORS = [
  0x8b1a1a, 0x1b3a6c, 0x2d6a2e, 0x7a3b9e,
  0xb8860b, 0x1a6e6e, 0x9e4b23, 0x2f4f7f,
  0xc4553a, 0x3a6b3a, 0x6b4c8a, 0x2a5f8f,
];

const BOOK_TITLES = [
  { title: "The Art\nof Code", author: "A. Developer" },
  { title: "Clean\nArchitecture", author: "R. Martin" },
  { title: "Design\nPatterns", author: "Gang of Four" },
  { title: "Eloquent\nJavaScript", author: "M. Haverbeke" },
  { title: "Algorithms\n4th Ed.", author: "R. Sedgewick" },
  { title: "Deep\nLearning", author: "I. Goodfellow" },
  { title: "The Pragmatic\nProgrammer", author: "Hunt & Thomas" },
  { title: "Structure &\nInterpretation", author: "Abelson" },
];

function createBookMesh(colorHex, titleInfo) {
  const group = new THREE.Group();
  group.name = "book";

  const coverMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.45,
    metalness: 0.08,
  });
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xfaf3e3,
    roughness: 0.85,
  });
  const spineMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex).multiplyScalar(0.75),
    roughness: 0.5,
    metalness: 0.1,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xd4c4a0,
    roughness: 0.75,
  });

  // ── Spine ──
  const spine = new THREE.Mesh(
    new THREE.BoxGeometry(COVER_T, BOOK_H, BOOK_D),
    spineMat
  );
  spine.position.set(0, BOOK_H / 2, 0);
  group.add(spine);

  // ── Back cover ──
  const backCover = new THREE.Mesh(
    new THREE.BoxGeometry(BOOK_W, BOOK_H, COVER_T),
    coverMat
  );
  backCover.position.set(BOOK_W / 2 - COVER_T / 2, BOOK_H / 2, -BOOK_D / 2 + COVER_T / 2);
  backCover.castShadow = true;
  group.add(backCover);

  // ── Pages block ──
  const pages = new THREE.Mesh(
    new THREE.BoxGeometry(BOOK_W - 0.05, BOOK_H - 0.04, BOOK_D - COVER_T * 2 - 0.02),
    pageMat
  );
  pages.position.set(BOOK_W / 2 - COVER_T / 2, BOOK_H / 2, 0);
  pages.castShadow = true;
  group.add(pages);

  // ── Front cover (pivoting) ──
  const frontPivot = new THREE.Group();
  frontPivot.name = "frontCoverPivot";
  frontPivot.position.set(0, 0, BOOK_D / 2 - COVER_T / 2);

  const frontCover = new THREE.Mesh(
    new THREE.BoxGeometry(BOOK_W, BOOK_H, COVER_T),
    coverMat.clone()
  );
  frontCover.position.set(BOOK_W / 2 - COVER_T / 2, BOOK_H / 2, 0);
  frontCover.castShadow = true;
  frontPivot.add(frontCover);

  // inner face
  const inner = new THREE.Mesh(
    new THREE.PlaneGeometry(BOOK_W - 0.06, BOOK_H - 0.06),
    innerMat
  );
  inner.position.set(BOOK_W / 2 - COVER_T / 2, BOOK_H / 2, -COVER_T / 2 - 0.001);
  inner.rotation.y = Math.PI;
  frontPivot.add(inner);

  // Spine title (visible on shelf) – HIGH RES
  addSpineTitle(spine, titleInfo, colorHex);
  // Front cover title – HIGH RES
  addCoverTitle(frontCover, titleInfo, colorHex);

  group.add(frontPivot);

  group.userData = {
    isOpen: false,
    isOut: false,
    animating: false,
    shelfPos: null,
    shelfRotY: 0,
    titleInfo,
    colorHex,
  };
  return group;
}

/* ── HIGH-RES SPINE TITLE ─────────────────────────────── */
function addSpineTitle(mesh, info, bg) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 1024;
  const ctx = c.getContext("2d");

  // Background
  const bgColor = "#" + new THREE.Color(bg).getHexString();
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle decorative lines
  ctx.strokeStyle = "rgba(255,215,140,0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(30, 80);
  ctx.lineTo(226, 80);
  ctx.moveTo(30, 944);
  ctx.lineTo(226, 944);
  ctx.stroke();

  // Rotated text along spine
  ctx.save();
  ctx.translate(c.width / 2, c.height / 2);
  ctx.rotate(-Math.PI / 2);

  // Title text
  const titleText = info.title.replace(/\n/g, " ");
  ctx.fillStyle = "#fff5e0";
  ctx.font = "bold 72px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Shadow for readability
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;
  ctx.fillText(titleText, 0, -12);

  // Author below
  ctx.shadowBlur = 4;
  ctx.font = "italic 40px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = "rgba(255,230,180,0.7)";
  ctx.fillText(info.author, 0, 40);

  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  mesh.material = mesh.material.clone();
  mesh.material.map = tex;
  mesh.material.needsUpdate = true;
}

/* ── HIGH-RES COVER TITLE ─────────────────────────────── */
function addCoverTitle(mesh, info, bg) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 1280;
  const ctx = c.getContext("2d");

  const bgColor = "#" + new THREE.Color(bg).getHexString();

  // Gradient background
  const grad = ctx.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, bgColor);
  grad.addColorStop(1, "#" + new THREE.Color(bg).multiplyScalar(0.7).getHexString());
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, c.width, c.height);

  // Decorative border
  ctx.strokeStyle = "rgba(212,180,120,0.6)";
  ctx.lineWidth = 6;
  const m = 60;
  roundRect(ctx, m, m, c.width - m * 2, c.height - m * 2, 20);
  ctx.stroke();

  // Inner decorative line
  ctx.strokeStyle = "rgba(212,180,120,0.3)";
  ctx.lineWidth = 2;
  roundRect(ctx, m + 20, m + 20, c.width - (m + 20) * 2, c.height - (m + 20) * 2, 12);
  ctx.stroke();

  // Decorative flourish line above title
  ctx.strokeStyle = "rgba(255,215,140,0.4)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(250, 350);
  ctx.lineTo(774, 350);
  ctx.stroke();

  // Title text
  ctx.fillStyle = "#fff5e0";
  ctx.font = "bold 88px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 3;

  const lines = info.title.split("\n");
  const lineH = 110;
  const startY = 440 + ((lines.length - 1) * lineH) / -2;
  lines.forEach((l, i) => ctx.fillText(l, 512, startY + i * lineH));

  // Decorative flourish line below title
  ctx.strokeStyle = "rgba(255,215,140,0.4)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  const flourishY = startY + lines.length * lineH + 20;
  ctx.moveTo(250, flourishY);
  ctx.lineTo(774, flourishY);
  ctx.stroke();

  // Author
  ctx.shadowBlur = 4;
  ctx.font = "italic 52px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = "rgba(255,230,180,0.8)";
  ctx.fillText("by " + info.author, 512, flourishY + 90);

  // Small publisher-style mark at bottom
  ctx.font = "32px Georgia, serif";
  ctx.fillStyle = "rgba(212,180,120,0.4)";
  ctx.shadowBlur = 0;
  ctx.fillText("✦ 3D Library ✦", 512, c.height - 100);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  mesh.material.map = tex;
  mesh.material.needsUpdate = true;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ═══════════════════════════════════════════════════════════
//  SLOT MANAGEMENT  –  tracks occupied positions
// ═══════════════════════════════════════════════════════════
const occupiedSlots = new Set();

function slotKey(row, col) {
  return `${row},${col}`;
}

function slotToPosition(row, col) {
  const shelfY = BASE_Y + SHELF_THICK + row * ROW_H;
  const x = -SHELF_W / 2 + 0.2 + col * (BOOK_W + BOOK_SPACING);
  return { x, y: shelfY };
}

function findNextFreeSlot() {
  for (let row = 0; row < SHELF_ROWS; row++) {
    for (let col = 0; col < BOOKS_PER_ROW; col++) {
      if (!occupiedSlots.has(slotKey(row, col))) {
        return { row, col };
      }
    }
  }
  return null;
}

// ═══════════════════════════════════════════════════════════
//  STATE
// ═══════════════════════════════════════════════════════════
let activeBook = null;

// ═══════════════════════════════════════════════════════════
//  POPULATE SHELF
// ═══════════════════════════════════════════════════════════
const books = [];
let addedBookCount = 0;

function populateShelf() {
  books.forEach((b) => scene.remove(b));
  books.length = 0;
  occupiedSlots.clear();
  activeBook = null;
  addedBookCount = 0;
  document.getElementById("bookInfo").classList.remove("visible");

  let idx = 0;
  for (let row = 0; row < SHELF_ROWS; row++) {
    for (let col = 0; col < BOOKS_PER_ROW && idx < BOOK_TITLES.length; col++) {
      const color = BOOK_COLORS[idx % BOOK_COLORS.length];
      const info = BOOK_TITLES[idx];
      const book = createBookMesh(color, info);

      const pos = slotToPosition(row, col);
      book.rotation.y = Math.PI / 2;
      book.position.set(pos.x, pos.y, 0);
      book.userData.shelfPos = book.position.clone();
      book.userData.shelfRotY = book.rotation.y;
      book.userData.slotRow = row;
      book.userData.slotCol = col;
      book.castShadow = true;

      occupiedSlots.add(slotKey(row, col));
      scene.add(book);
      books.push(book);
      idx++;
    }
  }
}

populateShelf();

// ═══════════════════════════════════════════════════════════
//  ANIMATION ENGINE
// ═══════════════════════════════════════════════════════════
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function easeOutBack(t) {
  const c1 = 1.70158,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

const tweens = [];

function tween(obj, prop, target, duration = 0.8, delay = 0, easeFn = easeInOutCubic) {
  return new Promise((resolve) => {
    const startTime = performance.now() + delay * 1000;
    tweens.push({
      obj, prop, target, duration, startTime,
      started: false, startVal: null, easeFn, resolve,
    });
  });
}

function tickTweens() {
  const now = performance.now();
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    if (now < tw.startTime) continue;
    if (!tw.started) {
      tw.startVal = tw.obj[tw.prop];
      tw.started = true;
    }
    let t = (now - tw.startTime) / (tw.duration * 1000);
    if (t >= 1) {
      tw.obj[tw.prop] = tw.target;
      tweens.splice(i, 1);
      tw.resolve();
    } else {
      tw.obj[tw.prop] = lerp(tw.startVal, tw.target, tw.easeFn(t));
    }
  }
}

// ═══════════════════════════════════════════════════════════
//  BOOK PULL-OUT + OPEN SEQUENCE
// ═══════════════════════════════════════════════════════════
const PRESENT_POS = new THREE.Vector3(0, 1.4, 3.2);
const PRESENT_ROT_Y = 0;
const OPEN_ANGLE = -Math.PI * 0.75;

async function pullOutAndOpen(book) {
  if (book.userData.animating) return;
  book.userData.animating = true;

  if (activeBook && activeBook !== book) {
    await putBack(activeBook);
  }

  activeBook = book;

  // Phase 1 — slide forward out of shelf
  await tween(book.position, "z", 1.5, 0.5, 0, easeOutBack);

  // Phase 2 — float to presentation position
  await Promise.all([
    tween(book.position, "x", PRESENT_POS.x, 0.7, 0, easeOutQuart),
    tween(book.position, "y", PRESENT_POS.y, 0.7, 0, easeOutBack),
    tween(book.position, "z", PRESENT_POS.z, 0.7, 0, easeOutQuart),
    tween(book.rotation, "y", PRESENT_ROT_Y, 0.7, 0, easeOutQuart),
  ]);

  // Phase 3 — open the cover
  const pivot = book.getObjectByName("frontCoverPivot");
  await tween(pivot.rotation, "y", OPEN_ANGLE, 0.9, 0.1, easeOutBack);

  book.userData.isOut = true;
  book.userData.isOpen = true;
  book.userData.animating = false;

  // Show info card
  const infoEl = document.getElementById("bookInfo");
  infoEl.querySelector("h2").textContent =
    "📖 " + book.userData.titleInfo.title.replace(/\n/g, " ");
  infoEl.querySelector(".desc").textContent =
    `A deep dive into "${book.userData.titleInfo.title.replace(/\n/g, " ")}" by ${book.userData.titleInfo.author}. Click the book or press the button again to put it back.`;
  infoEl.classList.add("visible");
}

async function putBack(book) {
  if (book.userData.animating) return;
  book.userData.animating = true;

  document.getElementById("bookInfo").classList.remove("visible");

  // Close cover
  const pivot = book.getObjectByName("frontCoverPivot");
  await tween(pivot.rotation, "y", 0, 0.5);

  // Move back to shelf
  const sp = book.userData.shelfPos;
  await Promise.all([
    tween(book.position, "x", sp.x, 0.6, 0, easeOutQuart),
    tween(book.position, "y", sp.y, 0.6, 0, easeOutQuart),
    tween(book.position, "z", sp.z, 0.6, 0, easeOutQuart),
    tween(book.rotation, "y", book.userData.shelfRotY, 0.6, 0, easeOutQuart),
  ]);

  book.userData.isOut = false;
  book.userData.isOpen = false;
  book.userData.animating = false;
  if (activeBook === book) activeBook = null;
}

async function toggleActiveBook(book) {
  if (!book) return;
  if (book.userData.isOut) {
    await putBack(book);
  } else {
    await pullOutAndOpen(book);
  }
}

// ═══════════════════════════════════════════════════════════
//  RAYCASTER
// ═══════════════════════════════════════════════════════════
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

renderer.domElement.addEventListener("pointerdown", (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  for (const book of books) {
    const hits = raycaster.intersectObject(book, true);
    if (hits.length) {
      toggleActiveBook(book);
      return;
    }
  }
});

// ═══════════════════════════════════════════════════════════
//  EXTRA TITLES for dynamically added books
// ═══════════════════════════════════════════════════════════
const EXTRA_TITLES = [
  { title: "Refactoring", author: "M. Fowler" },
  { title: "Domain\nDriven Design", author: "E. Evans" },
  { title: "Code\nComplete", author: "S. McConnell" },
  { title: "The Mythical\nMan-Month", author: "F. Brooks" },
  { title: "Compilers\nDragon Book", author: "Aho et al." },
  { title: "Cracking\nthe Code", author: "G. McDowell" },
  { title: "You Don't\nKnow JS", author: "K. Simpson" },
  { title: "Thinking\nFast & Slow", author: "D. Kahneman" },
  { title: "Zero to\nOne", author: "P. Thiel" },
  { title: "TypeScript\nHandbook", author: "Microsoft" },
  { title: "Rust\nProgramming", author: "Klabnik" },
  { title: "Go in\nAction", author: "Kennedy" },
  { title: "Learning\nPython", author: "M. Lutz" },
];

// ═══════════════════════════════════════════════════════════
//  UI BUTTONS
// ═══════════════════════════════════════════════════════════
document.getElementById("addBookBtn").addEventListener("click", () => {
  const slot = findNextFreeSlot();
  if (!slot) return; // shelf is full

  const { row, col } = slot;
  const pos = slotToPosition(row, col);
  const colorIdx = books.length % BOOK_COLORS.length;
  const color = BOOK_COLORS[colorIdx];
  const info = EXTRA_TITLES[addedBookCount % EXTRA_TITLES.length];
  addedBookCount++;

  const book = createBookMesh(color, info);
  book.rotation.y = Math.PI / 2;
  book.position.set(pos.x, pos.y + 3, 0);
  book.userData.shelfPos = new THREE.Vector3(pos.x, pos.y, 0);
  book.userData.shelfRotY = book.rotation.y;
  book.userData.slotRow = row;
  book.userData.slotCol = col;
  book.castShadow = true;

  book.scale.set(0.01, 0.01, 0.01);
  scene.add(book);
  books.push(book);
  occupiedSlots.add(slotKey(row, col));

  tween(book.position, "y", pos.y, 0.8, 0, easeOutBack);
  tween(book.scale, "x", 1, 0.5, 0, easeOutBack);
  tween(book.scale, "y", 1, 0.5, 0, easeOutBack);
  tween(book.scale, "z", 1, 0.5, 0, easeOutBack);

  document.getElementById("hint").style.display = "none";
});

document.getElementById("openBookBtn").addEventListener("click", () => {
  if (activeBook) {
    toggleActiveBook(activeBook);
  } else if (books.length) {
    const candidates = books.filter((b) => !b.userData.isOut && !b.userData.animating);
    if (candidates.length) {
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      toggleActiveBook(pick);
    }
  }
});

document.getElementById("resetBtn").addEventListener("click", async () => {
  if (activeBook) {
    await putBack(activeBook);
  }
  populateShelf();
  document.getElementById("hint").style.display = "block";
});

// ── Resize ───────────────────────────────────────────────────
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ── Subtle book hover highlight ──────────────────────────────
let hoveredBook = null;
renderer.domElement.addEventListener("pointermove", (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  let found = null;
  for (const book of books) {
    if (book.userData.isOut || book.userData.animating) continue;
    const hits = raycaster.intersectObject(book, true);
    if (hits.length) {
      found = book;
      break;
    }
  }

  if (found !== hoveredBook) {
    if (hoveredBook && !hoveredBook.userData.isOut) {
      hoveredBook.position.z = hoveredBook.userData.shelfPos.z;
    }
    hoveredBook = found;
  }

  if (hoveredBook && !hoveredBook.userData.isOut && !hoveredBook.userData.animating) {
    hoveredBook.position.z = hoveredBook.userData.shelfPos.z + 0.15;
    renderer.domElement.style.cursor = "pointer";
  } else {
    renderer.domElement.style.cursor = "default";
  }
});

// ── Render loop ──────────────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  tickTweens();
  controls.update();

  // Subtle floating animation for the presented book
  if (activeBook && activeBook.userData.isOut && !activeBook.userData.animating) {
    const t = clock.elapsedTime;
    activeBook.position.y = PRESENT_POS.y + Math.sin(t * 1.2) * 0.03;
    activeBook.rotation.y = PRESENT_ROT_Y + Math.sin(t * 0.8) * 0.02;
  }

  renderer.render(scene, camera);
}
animate();
