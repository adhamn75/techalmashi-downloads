// Shared phone shell: an Excel-looking window, a cell grid, touch controls. Each game is GAMES[id].
(() => {
const id = document.body.dataset.game, G = GAMES[id];
const $ = s => document.getElementById(s);
document.body.innerHTML = `
<h1>${G.emoji} ${G.title} · جرّبها عالتلفون</h1>
<div class="win"><div class="bar"><span>${G.file}</span><span id="score"></span></div>
<div class="fx"><b>fx</b><span id="formula">${G.formula}</span></div>
<div class="stage"><canvas id="c"></canvas>
<div class="over" id="over"><p id="msg">${G.hint}</p><button id="go">العب</button></div></div></div>
<div id="extra"></div><div class="pad" id="pad"></div>
<a class="dl" href="https://raw.githubusercontent.com/adhamn75/techalmashi-downloads/main/files/${G.file}">💻 نزّل ملف Excel الحقيقي (للكمبيوتر)</a>
<small>هذه نسخة للتجربة على الهاتف بشكل Excel. ملف Excel نفسه يعمل على الكمبيوتر. · تك عالماشي</small>`;
const N = G.cols, M = G.rows, S = Math.floor(640 / Math.max(N, M)), L = 26, T = 22;
const c = $('c'), g = c.getContext('2d');
c.width = L + N * S; c.height = T + M * S;
document.querySelector('.win').style.width = `min(94vw, 400px, ${Math.round((G.maxh || 50) * c.width / c.height)}dvh)`;
const A = window.A = {N, M, S, g, held: {}, running: false, score: 0,
  cell(x, y, col, pad = 1.5) { g.fillStyle = col; g.fillRect(L + x * S + pad, T + y * S + pad, S - 2 * pad + 1, S - 2 * pad + 1); },
  rect(x, y, w, h, col) { g.fillStyle = col; g.fillRect(L + x * S, T + y * S, w * S, h * S); },
  dot(x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(L + x * S, T + y * S, r * S, 0, 7); g.fill(); },
  text(x, y, t, col = '#123', size = .6) { g.fillStyle = col; g.font = `700 ${size * S}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, L + x * S, T + y * S); },
  info(t) { $('score').textContent = t; },
  fx(t) { $('formula').textContent = t; },
  end(m) { A.running = false; A.held = {}; $('msg').textContent = m; $('go').textContent = 'العب من جديد'; setTimeout(() => $('over').hidden = false, 500); },
  rnd(n) { return Math.random() * n | 0; }
};
function frame() {
  g.fillStyle = G.bg || '#fff'; g.fillRect(0, 0, c.width, c.height);
  G.draw(A);
  if (!G.nolines) { g.strokeStyle = '#8882'; g.beginPath();
    for (let i = 0; i <= N; i++) { g.moveTo(L + i * S + .5, T); g.lineTo(L + i * S + .5, c.height); }
    for (let j = 0; j <= M; j++) { g.moveTo(L, T + j * S + .5); g.lineTo(c.width, T + j * S + .5); } g.stroke(); }
  g.fillStyle = '#f0f0f0'; g.fillRect(0, 0, c.width, T); g.fillRect(0, 0, L, c.height);
  g.fillStyle = '#555'; g.font = `${Math.min(13, S * .55)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < N; i++) if (N <= 26) g.fillText(String.fromCharCode(65 + i), L + i * S + S / 2, T / 2);
  for (let j = 0; j < M; j++) if (M <= 26) g.fillText(j + 1, L / 2, T + j * S + S / 2);
}
let last = 0, acc = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(100, t - last); last = t;
  if (A.running && G.step) { acc += dt; const k = typeof G.tick == 'function' ? G.tick(A) : (G.tick || 33);
    while (acc >= k && A.running) { acc -= k; G.step(A); } }
  frame();
}
function start() { $('over').hidden = true; acc = 0; A.running = true; G.init(A); }
$('go').onclick = start;
const L2 = {up: '▲', down: '▼', left: '◀', right: '▶'};
const pad = $('pad');
(G.pad || []).forEach(k => {
  const b = document.createElement('button');
  if (k == '_') { pad.appendChild(document.createElement('span')); return; }
  const [key, label] = k.includes(':') ? k.split(':') : [k, L2[k]];
  b.textContent = label; b.dataset.k = key; if (!L2[key]) b.className = 'txt';
  b.addEventListener('pointerdown', e => { e.preventDefault(); A.held[key] = true; if (G.key) G.key(key, A); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => A.held[key] = false));
  b.addEventListener('contextmenu', e => e.preventDefault());
  pad.appendChild(b);
});
pad.style.gridTemplateColumns = `repeat(${G.padcols || 3}, 1fr)`;
const pos = e => { const r = c.getBoundingClientRect();
  return [((e.clientX - r.left) * c.width / r.width - L) / S, ((e.clientY - r.top) * c.height / r.height - T) / S]; };
let p0 = null, moved = false;
c.addEventListener('pointerdown', e => { p0 = [e.clientX, e.clientY]; moved = false; c.setPointerCapture(e.pointerId);
  if (G.down && A.running) G.down(...pos(e), A); });
c.addEventListener('pointermove', e => { if (!p0 || !A.running) return;
  const dx = e.clientX - p0[0], dy = e.clientY - p0[1];
  if (G.drag) { G.drag(...pos(e), dx, dy, A); if (G.rel) p0 = [e.clientX, e.clientY]; }
  if (G.swipe && Math.max(Math.abs(dx), Math.abs(dy)) > (G.once ? 28 : 18) && !(G.once && moved)) {
    moved = true; G.key(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'), A); p0 = [e.clientX, e.clientY]; } });
c.addEventListener('pointerup', e => { if (p0 && !moved && G.tap && A.running) G.tap(...pos(e), A); p0 = null; });
const KM = {ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ' ': 'a'};
addEventListener('keydown', e => { const k = KM[e.key]; if (!k || e.target.tagName == 'INPUT') return; e.preventDefault(); A.held[k] = true; if (A.running && G.key && !e.repeat) G.key(k, A); });
addEventListener('keyup', e => { const k = KM[e.key]; if (k) A.held[k] = false; });
if (G.setup) G.setup(A, $('extra'));
G.init(A);
requestAnimationFrame(loop);
window.__G = G;
})();
