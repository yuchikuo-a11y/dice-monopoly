import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ---------- 遊戲資料 ----------
const GROUP_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#a855f7'];
const PLAYER_COLORS = ['#ef4444', '#22c55e', '#38bdf8', '#facc15'];
const PLAYER_EMOJI = ['🔴', '🟢', '🔵', '🟡'];
const START_MONEY = 1500;
const PASS_START = 200;
const RENT_MULT = [1, 3, 6, 10];
const MAX_HOUSES = 3;

const TILES = [
  { type: 'start', name: '起點' },
  { type: 'prop', name: '基隆', price: 60, rent: 6, group: 0 },
  { type: 'chance', name: '機會' },
  { type: 'prop', name: '宜蘭', price: 80, rent: 8, group: 0 },
  { type: 'prop', name: '花蓮', price: 100, rent: 10, group: 0 },
  { type: 'rest', name: '休息站' },
  { type: 'prop', name: '台東', price: 120, rent: 12, group: 1 },
  { type: 'prop', name: '屏東', price: 140, rent: 14, group: 1 },
  { type: 'tax', name: '繳稅', amount: 100 },
  { type: 'prop', name: '高雄', price: 160, rent: 16, group: 1 },
  { type: 'chance', name: '機會' },
  { type: 'prop', name: '台南', price: 180, rent: 18, group: 2 },
  { type: 'prop', name: '嘉義', price: 200, rent: 20, group: 2 },
  { type: 'chance', name: '機會' },
  { type: 'prop', name: '彰化', price: 220, rent: 22, group: 2 },
  { type: 'rest', name: '溫泉渡假' },
  { type: 'prop', name: '台中', price: 240, rent: 24, group: 3 },
  { type: 'prop', name: '新竹', price: 260, rent: 26, group: 3 },
  { type: 'tax', name: '奢侈稅', amount: 150 },
  { type: 'prop', name: '台北', price: 300, rent: 30, group: 3 },
];
const N = TILES.length;

const CHANCES = [
  { text: '撿到紅包！領 $150', money: 150 },
  { text: '發票中獎！領 $200', money: 200 },
  { text: '超速被開罰單，付 $100', money: -100 },
  { text: '手機摔壞了，修理費 $80', money: -80 },
  { text: '請大家喝珍奶，付給每位玩家 $30', each: -30 },
  { text: '生日快樂！每位玩家送你 $20', each: 20 },
  { text: '搭高鐵直達起點，領 $200', goStart: true },
  { text: '順風車！前進 3 格', move: 3 },
  { text: '走錯路，後退 2 格', move: -2 },
];

// ---------- 場景 ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0f172a');
scene.fog = new THREE.Fog('#0f172a', 30, 60);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 200);
function fitCamera() {
  const portrait = innerHeight > innerWidth;
  camera.position.set(0, portrait ? 26 : 16, portrait ? 20 : 15);
}
fitCamera();

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 8;
controls.maxDistance = 40;
controls.maxPolarAngle = Math.PI / 2.3;
controls.target.set(0, 0, 0);

scene.add(new THREE.AmbientLight('#ffffff', 0.55));
const hemi = new THREE.HemisphereLight('#bfdbfe', '#1e293b', 0.5);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 1.6);
sun.position.set(8, 18, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 50 });
sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);

// 桌面
const table = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.5, 64),
  new THREE.MeshStandardMaterial({ color: '#3f2a1d', roughness: 0.8 }));
table.position.y = -0.6;
table.receiveShadow = true;
scene.add(table);

// 棋盤底板
const base = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.4, 12.6),
  new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.6 }));
base.position.y = -0.2;
base.receiveShadow = true;
scene.add(base);

// 中央標題
function makeCenterTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 512, 512);
  grd.addColorStop(0, '#dcfce7'); grd.addColorStop(1, '#bae6fd');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#1e293b'; g.textAlign = 'center';
  g.font = 'bold 64px "Microsoft JhengHei", "PingFang TC", sans-serif';
  g.fillText('骰子大富翁', 256, 120);
  g.font = '28px "Microsoft JhengHei", "PingFang TC", sans-serif';
  g.fillStyle = '#475569';
  g.fillText('點骰子或按按鈕擲骰', 256, 170);
  return new THREE.CanvasTexture(c);
}
const center = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 7.8),
  new THREE.MeshStandardMaterial({ map: makeCenterTexture(), roughness: 0.9 }));
center.rotation.x = -Math.PI / 2;
center.position.y = 0.01;
center.receiveShadow = true;
scene.add(center);

// ---------- 格子 ----------
function tilePos(i) {
  const side = Math.floor(i / 5), k = i % 5;
  if (side === 0) return new THREE.Vector3(5 - 2 * k, 0, 5);
  if (side === 1) return new THREE.Vector3(-5, 0, 5 - 2 * k);
  if (side === 2) return new THREE.Vector3(-5 + 2 * k, 0, -5);
  return new THREE.Vector3(5, 0, -5 + 2 * k);
}
// 往棋盤中心的方向（放房子用）
function inward(i) {
  const p = tilePos(i);
  const v = new THREE.Vector3(-Math.sign(Math.round(p.x)) * (Math.abs(p.x) > 4 ? 1 : 0), 0,
    -Math.sign(Math.round(p.z)) * (Math.abs(p.z) > 4 ? 1 : 0));
  return v.normalize();
}

const TYPE_STYLE = {
  start: { bg: '#fde68a', icon: '🏁', color: '#b45309' },
  chance: { bg: '#fbcfe8', icon: '❓', color: '#be185d' },
  rest: { bg: '#bbf7d0', icon: '☕', color: '#15803d' },
  tax: { bg: '#fecaca', icon: '💸', color: '#b91c1c' },
};

function tileTexture(t) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const style = TYPE_STYLE[t.type];
  g.fillStyle = style ? style.bg : '#f8fafc';
  g.fillRect(0, 0, 256, 256);
  g.textAlign = 'center';
  if (t.type === 'prop') {
    g.fillStyle = GROUP_COLORS[t.group];
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = '#0f172a';
    g.font = 'bold 64px "Microsoft JhengHei", "PingFang TC", sans-serif';
    g.fillText(t.name, 128, 150);
    g.font = 'bold 40px sans-serif';
    g.fillStyle = '#334155';
    g.fillText('$' + t.price, 128, 215);
  } else {
    g.font = '80px sans-serif';
    g.fillText(style.icon, 128, 120);
    g.fillStyle = style.color;
    g.font = 'bold 48px "Microsoft JhengHei", "PingFang TC", sans-serif';
    g.fillText(t.name, 128, 205);
  }
  g.strokeStyle = '#94a3b8'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

const tileMeshes = [];
const sideMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.7 });
TILES.forEach((t, i) => {
  const top = new THREE.MeshStandardMaterial({ map: tileTexture(t), roughness: 0.7 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.3, 1.9), [sideMat, sideMat, top, sideMat, sideMat, sideMat]);
  const p = tilePos(i);
  mesh.position.set(p.x, 0.15, p.z);
  mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.userData = { tileIndex: i, baseY: 0.15 };
  scene.add(mesh);
  tileMeshes.push(mesh);
  t.owner = null; t.houses = 0; t.decor = [];
});

// ---------- 骰子 ----------
// BoxGeometry 面順序：+x, -x, +y, -y, +z, -z
const FACE_VALUES = [3, 4, 1, 6, 2, 5];
function diceFaceTexture(n) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128);
  const spots = {
    1: [[64, 64]], 2: [[34, 34], [94, 94]], 3: [[30, 30], [64, 64], [98, 98]],
    4: [[34, 34], [94, 34], [34, 94], [94, 94]], 5: [[30, 30], [98, 30], [64, 64], [30, 98], [98, 98]],
    6: [[34, 28], [94, 28], [34, 64], [94, 64], [34, 100], [94, 100]],
  }[n];
  g.fillStyle = n === 1 ? '#dc2626' : '#111827';
  spots.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, n === 1 ? 18 : 12, 0, Math.PI * 2); g.fill(); });
  return new THREE.CanvasTexture(c);
}
const diceMats = FACE_VALUES.map(v => new THREE.MeshStandardMaterial({ map: diceFaceTexture(v), roughness: 0.35 }));
// 讓某個點數朝上的旋轉
const FACE_UP = {
  1: new THREE.Euler(0, 0, 0), 6: new THREE.Euler(Math.PI, 0, 0),
  2: new THREE.Euler(-Math.PI / 2, 0, 0), 5: new THREE.Euler(Math.PI / 2, 0, 0),
  3: new THREE.Euler(0, 0, Math.PI / 2), 4: new THREE.Euler(0, 0, -Math.PI / 2),
};
const dice = [];
const DICE_SIZE = 1.1;
for (let i = 0; i < 2; i++) {
  const geo = new THREE.BoxGeometry(DICE_SIZE, DICE_SIZE, DICE_SIZE, 4, 4, 4);
  // 圓角：把頂點往球形推一點
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let j = 0; j < pos.count; j++) {
    v.fromBufferAttribute(pos, j);
    const s = v.clone().normalize().multiplyScalar(DICE_SIZE * 0.78);
    v.lerp(s, 0.18); pos.setXYZ(j, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const d = new THREE.Mesh(geo, diceMats);
  d.castShadow = true;
  d.position.set(i === 0 ? -1 : 1, DICE_SIZE / 2, 1.2);
  d.userData.isDice = true;
  scene.add(d);
  dice.push(d);
}

// ---------- 玩家棋子 ----------
function makePawn(color) {
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.2 });
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 24), mat);
  body.position.y = 0.4;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), mat);
  head.position.y = 0.88;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 24), mat);
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.05;
  [body, head, ring].forEach(m => { m.castShadow = true; grp.add(m); });
  return grp;
}
const PAWN_OFFSETS = [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]];
function pawnSpot(playerIdx, tileIdx) {
  const p = tilePos(tileIdx);
  const o = PAWN_OFFSETS[playerIdx];
  return new THREE.Vector3(p.x + o[0], 0.3, p.z + o[1]);
}

// ---------- 動畫工具 ----------
const tweens = [];
function tween(duration, update) {
  return new Promise(resolve => tweens.push({ start: performance.now(), duration, update, resolve }));
}
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sleep = ms => tween(ms, () => {}); // 用 tween 計時，暫停時也會一起停

// ---------- 介面 ----------
const $ = id => document.getElementById(id);
const msgEl = $('msg'), rollBtn = $('rollBtn'), modal = $('modal'), modalBox = $('modalBox');
function say(text) { msgEl.innerHTML = text; }

function ask(title, body, buttons, color) {
  return new Promise(resolve => {
    modalBox.innerHTML = (color ? `<div class="colorbar" style="background:${color}"></div>` : '') +
      `<h2>${title}</h2>${body}<div class="btns">` +
      buttons.map((b, i) => `<button data-i="${i}" class="${b.primary ? 'primary' : ''}" ${b.disabled ? 'disabled style="opacity:.4"' : ''}>${b.label}</button>`).join('') + '</div>';
    modal.classList.add('show');
    modalBox.querySelectorAll('button').forEach(btn => btn.onclick = () => {
      modal.classList.remove('show');
      resolve(buttons[+btn.dataset.i].value);
    });
  });
}

let players = [];
let current = 0;
let busy = false;
let gameOver = false;
let paused = false, pausedAt = 0;
let gameId = 0;
let lastNames = [];
let spinWinner = null;

function renderPlayers() {
  $('players').innerHTML = players.map((p, i) =>
    `<div class="pcard ${i === current && !gameOver ? 'active' : ''} ${p.out ? 'out' : ''}">
      <div><span class="dot" style="background:${p.color}"></span>${p.name}</div>
      <div class="money">$${p.money}</div>
    </div>`).join('');
}

// ---------- 開始畫面 ----------
let playerCount = 2;
function renderNameInputs() {
  const old = [...document.querySelectorAll('#names input')].map(x => x.value);
  $('names').innerHTML = Array.from({ length: playerCount }, (_, i) =>
    `<input maxlength="8" placeholder="玩家 ${i + 1}" value="${old[i] ?? ''}" style="border-color:${PLAYER_COLORS[i]}">`).join('');
}
renderNameInputs();
$('countBtns').querySelectorAll('button').forEach(b => b.onclick = () => {
  playerCount = +b.dataset.n;
  $('countBtns').querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b));
  renderNameInputs();
});
$('startBtn').onclick = () => {
  const names = [...document.querySelectorAll('#names input')].map((x, i) => x.value.trim() || `玩家 ${i + 1}`);
  startGame(names);
};

function startGame(names) {
  lastNames = names;
  players = names.map((name, i) => {
    const pawn = makePawn(PLAYER_COLORS[i]);
    pawn.position.copy(pawnSpot(i, 0));
    scene.add(pawn);
    return { name: PLAYER_EMOJI[i] + ' ' + name, color: PLAYER_COLORS[i], money: START_MONEY, pos: 0, out: false, pawn };
  });
  $('setup').style.display = 'none';
  ['pauseBtn', 'restartBtn', 'endBtn'].forEach(id => $(id).classList.remove('hidden'));
  current = 0;
  renderPlayers();
  startTurn();
}

// 清掉目前這局（棋子、地主、房子、動畫），進行中的流程會停在原地不再繼續
function clearGame() {
  gameId++;
  tweens.length = 0;
  modal.classList.remove('show');
  players.forEach(p => scene.remove(p.pawn));
  TILES.forEach((t, i) => { t.owner = null; t.houses = 0; refreshDecor(i); });
  players = [];
  current = 0;
  busy = false; gameOver = false; paused = false; spinWinner = null;
  rollBtn.disabled = true;
  renderPlayers();
}

function restartGame() {
  clearGame();
  startGame(lastNames);
  say('🔄 重新開始！' + document.getElementById('msg').innerHTML);
}

function backToSetup() {
  clearGame();
  ['pauseBtn', 'restartBtn', 'endBtn'].forEach(id => $(id).classList.add('hidden'));
  say('歡迎來到骰子大富翁！');
  $('setup').style.display = 'flex';
}

// ---------- 暫停／結束 ----------
const overlay = $('overlay'), overlayBox = $('overlayBox');
function panel(title, body, buttons) {
  return new Promise(resolve => {
    overlayBox.innerHTML = `<h2>${title}</h2>${body}<div class="btns col">` +
      buttons.map((b, i) => `<button data-i="${i}" class="${b.primary ? 'primary' : ''}">${b.label}</button>`).join('') + '</div>';
    overlay.classList.add('show');
    overlayBox.querySelectorAll('button').forEach(btn => btn.onclick = () => {
      overlay.classList.remove('show');
      resolve(buttons[+btn.dataset.i].value);
    });
  });
}

function pause() {
  if (paused) return;
  paused = true;
  pausedAt = performance.now();
}
function resume() {
  if (!paused) return;
  const d = performance.now() - pausedAt;
  tweens.forEach(t => { t.start += d; });
  paused = false;
}

async function pauseMenu() {
  if (!players.length || overlay.classList.contains('show')) return;
  pause();
  const r = await panel('⏸ 遊戲暫停', '<p>休息一下吧！遊戲會停在這裡等你。</p>', [
    { label: '▶ 繼續遊戲', value: 'resume', primary: true },
    { label: '🔄 再玩一次', value: 'restart' },
    { label: '🏁 結束遊戲', value: 'end' },
  ]);
  if (r === 'resume') resume();
  else if (r === 'restart') await askRestart(true);
  else if (r === 'end') await askEnd(true);
}

async function askRestart(fromMenu = false) {
  if (!players.length || (!fromMenu && overlay.classList.contains('show'))) return;
  pause();
  const r = await panel('🔄 再玩一次？', '<p>目前這局的進度會消失，同樣的玩家從頭開始。</p>', [
    { label: '確定，重新開始', value: 'yes', primary: true },
    { label: '取消', value: 'no' },
  ]);
  if (r === 'yes') restartGame();
  else if (fromMenu) pauseMenu(); else resume();
}

async function askEnd(fromMenu = false) {
  if (!players.length || (!fromMenu && overlay.classList.contains('show'))) return;
  pause();
  const r = await panel('🏁 結束遊戲？', '<p>現在結束，會用每個人的總資產（現金＋地產＋房子）排名次。</p>', [
    { label: '確定結束，看排名', value: 'yes', primary: true },
    { label: '取消', value: 'no' },
  ]);
  if (r === 'yes') { gameOver = true; await showResults('🏁 遊戲結束'); }
  else if (fromMenu) pauseMenu(); else resume();
}

function assetsOf(idx) {
  const p = players[idx];
  let total = p.out ? 0 : p.money;
  TILES.forEach(t => { if (t.owner === idx) total += t.price + t.houses * houseCost(t); });
  return total;
}

async function showResults(title, winner = null) {
  rollBtn.disabled = true;
  const ranking = players.map((p, i) => ({ p, assets: assetsOf(i) }))
    .sort((a, b) => (a.p.out - b.p.out) || (b.assets - a.assets));
  const top = winner || ranking[0].p;
  spinWinner = top.pawn;
  const medals = ['🥇', '🥈', '🥉', '4️⃣'];
  const rows = ranking.map((r, i) => `<tr class="${i === 0 ? 'first' : ''}"><td>${medals[i]} <span style="color:${r.p.color}">${r.p.name}</span>${r.p.out ? '（破產）' : ''}</td><td>$${r.assets}</td></tr>`).join('');
  say(`🏆 ${top.name} 獲勝！`);
  renderPlayers();
  const r = await panel(title, `<p style="font-size:18px;color:#f8fafc">🏆 <b style="color:${top.color}">${top.name}</b> 獲勝！</p><table class="rank">${rows}</table>`, [
    { label: '🔄 再玩一次（同樣玩家）', value: 'again', primary: true },
    { label: '🏠 回到開始畫面', value: 'setup' },
  ]);
  if (r === 'again') restartGame(); else backToSetup();
}

$('pauseBtn').onclick = pauseMenu;
$('restartBtn').onclick = () => askRestart();
$('endBtn').onclick = () => askEnd();
document.addEventListener('visibilitychange', () => { if (document.hidden && players.length && !gameOver) pauseMenu(); });

function startTurn() {
  if (gameOver) return;
  const p = players[current];
  say(`輪到 <b style="color:${p.color}">${p.name}</b>，請擲骰子！`);
  rollBtn.disabled = false;
  busy = false;
  renderPlayers();
}

// ---------- 擲骰 ----------
const tmpQ = new THREE.Quaternion();
async function rollDice() {
  const values = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
  navigator.vibrate?.(40);
  await Promise.all(dice.map((d, i) => {
    const startPos = d.position.clone();
    const endPos = new THREE.Vector3((i === 0 ? -1 : 1) + (Math.random() - 0.5) * 0.8, DICE_SIZE / 2, 0.8 + Math.random() * 1.2);
    const qStart = d.quaternion.clone();
    const qEnd = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * Math.PI * 2)
      .multiply(new THREE.Quaternion().setFromEuler(FACE_UP[values[i]]));
    const axis = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    const spins = (3 + Math.random() * 2) * Math.PI * 2;
    const dur = 1300 + i * 150;
    return tween(dur, t => {
      const e = easeOut(t);
      d.position.lerpVectors(startPos, endPos, e);
      // 彈跳：兩次落地
      const h = t < 0.6 ? Math.sin((t / 0.6) * Math.PI) * 4 : Math.sin(((t - 0.6) / 0.4) * Math.PI) * 0.8;
      d.position.y = DICE_SIZE / 2 + h;
      d.quaternion.slerpQuaternions(qStart, qEnd, e);
      tmpQ.setFromAxisAngle(axis, spins * (1 - e));
      d.quaternion.premultiply(tmpQ);
    });
  }));
  return values;
}

async function movePawn(pIdx, steps) {
  const p = players[pIdx];
  const dir = Math.sign(steps);
  for (let s = 0; s < Math.abs(steps); s++) {
    const next = (p.pos + dir + N) % N;
    const from = p.pawn.position.clone();
    const to = pawnSpot(pIdx, next);
    await tween(230, t => {
      p.pawn.position.lerpVectors(from, to, t);
      p.pawn.position.y = to.y + Math.sin(t * Math.PI) * 0.8;
    });
    p.pos = next;
    bumpTile(next);
    if (dir > 0 && next === 0) {
      p.money += PASS_START;
      say(`${p.name} 經過起點，領 $${PASS_START}！`);
      renderPlayers();
    }
  }
}

function bumpTile(i) {
  const m = tileMeshes[i];
  tween(260, t => { m.position.y = m.userData.baseY - Math.sin(t * Math.PI) * 0.08; });
}

// ---------- 地產 ----------
function rentOf(t) { return t.rent * RENT_MULT[t.houses]; }
function houseCost(t) { return Math.round(t.price / 2); }

function refreshDecor(i) {
  const t = TILES[i];
  t.decor.forEach(m => scene.remove(m));
  t.decor = [];
  if (t.owner === null) return;
  const p = tilePos(i);
  const owner = players[t.owner];
  // 旗子
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9), new THREE.MeshStandardMaterial({ color: '#e5e7eb' }));
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.03), new THREE.MeshStandardMaterial({ color: owner.color }));
  const inw = inward(i);
  const corner = new THREE.Vector3(p.x, 0, p.z).addScaledVector(inw, 0.7);
  const sideV = new THREE.Vector3(inw.z, 0, -inw.x);
  corner.addScaledVector(sideV, 0.7);
  pole.position.set(corner.x, 0.75, corner.z);
  flag.position.set(corner.x + 0.2, 1.05, corner.z);
  [pole, flag].forEach(m => { m.castShadow = true; scene.add(m); t.decor.push(m); });
  // 房子
  for (let h = 0; h < t.houses; h++) {
    const hp = new THREE.Vector3(p.x, 0, p.z).addScaledVector(inw, 0.62).addScaledVector(sideV, -0.5 + h * 0.45);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.32), new THREE.MeshStandardMaterial({ color: '#16a34a' }));
    wall.position.set(hp.x, 0.43, hp.z);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 4), new THREE.MeshStandardMaterial({ color: '#b91c1c' }));
    roof.position.set(hp.x, 0.68, hp.z); roof.rotation.y = Math.PI / 4;
    [wall, roof].forEach(m => { m.castShadow = true; scene.add(m); t.decor.push(m); });
    if (h === t.houses - 1 && t.justBuilt) {
      t.justBuilt = false;
      [wall, roof].forEach(m => { const y = m.position.y; tween(400, e => { m.position.y = y + (1 - easeOut(e)) * 2; }); });
    }
  }
}

function pay(from, amount, to = null) {
  from.money -= amount;
  if (to) to.money += amount;
  renderPlayers();
}

async function landOn(pIdx) {
  const p = players[pIdx];
  const t = TILES[p.pos];
  const color = t.type === 'prop' ? GROUP_COLORS[t.group] : null;
  if (t.type === 'prop') {
    if (t.owner === null) {
      const canBuy = p.money >= t.price;
      const r = await ask(`${t.name}`, `<p>這塊地還沒有主人。</p><p>價格 <b>$${t.price}</b>，過路費 $${t.rent}</p><p>你目前有 $${p.money}</p>`,
        [{ label: canBuy ? `購買 $${t.price}` : '錢不夠', value: 'buy', primary: true, disabled: !canBuy }, { label: '不買', value: 'no' }], color);
      if (r === 'buy') {
        pay(p, t.price);
        t.owner = pIdx;
        refreshDecor(p.pos);
        say(`${p.name} 買下了 ${t.name}！`);
      } else say(`${p.name} 決定不買 ${t.name}。`);
    } else if (t.owner === pIdx) {
      if (t.houses < MAX_HOUSES) {
        const cost = houseCost(t);
        const can = p.money >= cost;
        const r = await ask(`回到 ${t.name}`, `<p>要蓋房子嗎？目前 ${t.houses} 棟。</p><p>蓋一棟 <b>$${cost}</b>，過路費會從 $${rentOf(t)} 變成 <b>$${t.rent * RENT_MULT[t.houses + 1]}</b></p>`,
          [{ label: can ? `蓋房子 $${cost}` : '錢不夠', value: 'build', primary: true, disabled: !can }, { label: '先不要', value: 'no' }], color);
        if (r === 'build') {
          pay(p, cost);
          t.houses++; t.justBuilt = true;
          refreshDecor(p.pos);
          say(`${p.name} 在 ${t.name} 蓋了第 ${t.houses} 棟房子！`);
        }
      } else say(`${t.name} 已經蓋滿房子了。`);
    } else {
      const owner = players[t.owner];
      const rent = rentOf(t);
      await ask('付過路費', `<p>${t.name} 是 <b style="color:${owner.color}">${owner.name}</b> 的地（${t.houses} 棟房子）。</p><p>${p.name} 要付 <b>$${rent}</b></p>`,
        [{ label: '付錢', value: 'ok', primary: true }], color);
      pay(p, rent, owner);
      say(`${p.name} 付給 ${owner.name} 過路費 $${rent}。`);
    }
  } else if (t.type === 'tax') {
    await ask(t.name, `<p>${p.name} 要繳 <b>$${t.amount}</b>。</p>`, [{ label: '繳錢', value: 'ok', primary: true }], '#ef4444');
    pay(p, t.amount);
    say(`${p.name} 繳了 $${t.amount}。`);
  } else if (t.type === 'chance') {
    const c = CHANCES[Math.floor(Math.random() * CHANCES.length)];
    await ask('❓ 機會', `<p style="font-size:18px;color:#f8fafc">${c.text}</p>`, [{ label: '好', value: 'ok', primary: true }], '#ec4899');
    say(`${p.name}：${c.text}`);
    if (c.money) pay(p, -c.money);
    if (c.each) {
      players.forEach((o, i) => { if (i !== pIdx && !o.out) { o.money -= c.each; p.money += c.each; } });
      renderPlayers();
    }
    if (c.goStart) { await movePawn(pIdx, (N - p.pos) % N); }
    if (c.move) { await movePawn(pIdx, c.move); await landOn(pIdx); }
  } else if (t.type === 'rest') {
    say(`${p.name} 在${t.name}休息一下 ☕`);
  } else if (t.type === 'start') {
    say(`${p.name} 剛好停在起點！`);
  }
}

function checkBankrupt() {
  players.forEach((p, i) => {
    if (!p.out && p.money < 0) {
      p.out = true;
      scene.remove(p.pawn);
      TILES.forEach((t, ti) => { if (t.owner === i) { t.owner = null; t.houses = 0; refreshDecor(ti); } });
      say(`💥 ${p.name} 破產了！`);
    }
  });
  renderPlayers();
  const alive = players.filter(p => !p.out);
  if (alive.length === 1) {
    gameOver = true;
    renderPlayers();
    celebrate(alive[0]);
    return true;
  }
  return false;
}

function celebrate(winner) {
  showResults('🏆 遊戲結束', winner);
}

async function playTurn() {
  if (busy || gameOver || paused || !players.length) return;
  const gid = gameId;
  busy = true;
  rollBtn.disabled = true;
  const p = players[current];
  say(`${p.name} 擲骰中…`);
  const [a, b] = await rollDice();
  const total = a + b;
  say(`${p.name} 擲出 <b>${a} + ${b} = ${total}</b>`);
  await sleep(450);
  await movePawn(current, total);
  await sleep(200);
  await landOn(current);
  if (gid !== gameId) return;
  if (checkBankrupt()) return;
  await sleep(600);
  if (gid !== gameId) return;
  do { current = (current + 1) % players.length; } while (players[current].out);
  startTurn();
}
rollBtn.onclick = playTurn;

// ---------- 點擊互動 ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener('pointerdown', e => { downAt = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 8) return; // 拖曳不算點擊
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects([...dice, ...tileMeshes], false)[0];
  if (!hit) return;
  if (hit.object.userData.isDice) { if (!rollBtn.disabled) playTurn(); return; }
  if (busy) return;
  showTileInfo(hit.object.userData.tileIndex);
});

function showTileInfo(i) {
  const t = TILES[i];
  bumpTile(i);
  if (t.type !== 'prop') {
    const desc = { start: `經過起點領 $${PASS_START}`, chance: '抽一張機會卡，可能有好事也可能倒楣', rest: '休息一下，什麼都不會發生', tax: `要繳 $${t.amount}` }[t.type];
    ask(t.name, `<p>${desc}</p>`, [{ label: '關閉', value: 'ok' }]);
    return;
  }
  const owner = t.owner === null ? '沒有主人' : `<b style="color:${players[t.owner].color}">${players[t.owner].name}</b>`;
  ask(t.name, `<p>價格 $${t.price}　蓋房 $${houseCost(t)}／棟</p><p>擁有者：${owner}</p><p>房子：${t.houses} 棟，目前過路費 <b>$${rentOf(t)}</b></p>`,
    [{ label: '關閉', value: 'ok' }], GROUP_COLORS[t.group]);
}

// ---------- 主迴圈 ----------
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const now = performance.now();
  for (let i = paused ? -1 : tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    const t = Math.min(1, (now - tw.start) / tw.duration);
    tw.update(t);
    if (t >= 1) { tweens.splice(i, 1); tw.resolve(); }
  }
  const time = clock.getElapsedTime();
  // 目前玩家的棋子輕輕浮動
  if (players.length && !busy && !gameOver && !paused) {
    const pw = players[current].pawn;
    pw.position.y = 0.3 + Math.abs(Math.sin(time * 3)) * 0.15;
    pw.rotation.y = time * 1.5;
  }
  if (spinWinner) { spinWinner.rotation.y = time * 4; spinWinner.position.y = 0.3 + Math.abs(Math.sin(time * 5)) * 0.6; }
  if (!players.length) controls.autoRotate = true, controls.autoRotateSpeed = 0.8;
  else controls.autoRotate = false;
  controls.update();
  renderer.render(scene, camera);
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
