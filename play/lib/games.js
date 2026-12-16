const GAMES = {};
const DIR = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};

GAMES.cube = { emoji: '🧊', title: 'مكعّب ثلاثي الأبعاد', file: 'cube3d.xlsx', formula: '=ROTATE(X,Y,Z)', hint: 'اسحب بإصبعك لتدير المكعّب',
  cols: 26, rows: 26, rel: true, bg: '#0b1f14',
  init(A) { this.a = .6; this.b = .7; A.info(''); },
  drag(x, y, dx, dy) { this.b += dx * .012; this.a += dy * .012; },
  step() { this.a += .008; this.b += .013; },
  draw(A) { const on = new Set(), V = [];
    for (let i = 0; i < 8; i++) { let x = i & 1 ? 1 : -1, y = i & 2 ? 1 : -1, z = i & 4 ? 1 : -1;
      [y, z] = [y * Math.cos(this.a) - z * Math.sin(this.a), y * Math.sin(this.a) + z * Math.cos(this.a)];
      [x, z] = [x * Math.cos(this.b) + z * Math.sin(this.b), -x * Math.sin(this.b) + z * Math.cos(this.b)];
      const k = 26 / (z + 4.6); V.push([13 + x * k * 1.35, 13 + y * k * 1.35]); }
    for (let i = 0; i < 8; i++) for (const d of [1, 2, 4]) if (!(i & d)) { const p = V[i], q = V[i | d];
      for (let t = 0; t <= 1; t += .02) on.add((p[0] + (q[0] - p[0]) * t | 0) + ',' + (p[1] + (q[1] - p[1]) * t | 0)); }
    on.forEach(s => { const [x, y] = s.split(',').map(Number); A.cell(x, y, '#21d07a', 1); }); } };

GAMES.maze3d = { emoji: '🧱', title: 'متاهة 3D', file: 'maze3d.xlsm', formula: '=RAYCAST(player)', hint: 'اضغط مطوّلًا على الأسهم، وابحث عن الباب الأخضر',
  cols: 26, rows: 22, maxh: 46, nolines: true, pad: ['_', 'up', '_', 'left', 'down', 'right'],
  map: ['############', '#..........#', '#.####.###.#', '#.#......#.#', '#.#.####.#.#', '#...#..#...#', '###.#..###.#', '#...##...#.#', '#.#....#.#.#', '#.######.#.#', '#........#E#', '############'],
  init(A) { this.x = 1.5; this.y = 1.5; this.r = .4; A.info(''); },
  step(A) { const h = A.held; if (h.left) this.r -= .05; if (h.right) this.r += .05;
    const v = (h.up ? .06 : 0) - (h.down ? .06 : 0), nx = this.x + Math.cos(this.r) * v, ny = this.y + Math.sin(this.r) * v;
    if (this.map[this.y | 0][nx | 0] != '#') this.x = nx; if (this.map[ny | 0][this.x | 0] != '#') this.y = ny;
    if (this.map[this.y | 0][this.x | 0] == 'E') A.end('وجدت المخرج! 🎉'); },
  draw(A) { A.rect(0, 0, A.N, A.M / 2, '#cfe8ff'); A.rect(0, A.M / 2, A.N, A.M / 2, '#8a8f8a');
    for (let i = 0; i < A.N; i++) { const a = this.r + (i / A.N - .5) * 1.1; let d = 0, ch = '.';
      while (d < 16 && ch != '#' && ch != 'E') { d += .02; ch = this.map[this.y + Math.sin(a) * d | 0][this.x + Math.cos(a) * d | 0]; }
      const hh = Math.min(A.M, A.M * .9 / (d * Math.cos(a - this.r))), s = Math.max(.25, 1 - d / 9);
      const col = ch == 'E' ? `rgb(20,${200 * s + 40 | 0},90)` : `rgb(${16 * s | 0},${140 * s | 0},${70 * s | 0})`;
      for (let j = Math.round((A.M - hh) / 2); j < Math.round((A.M + hh) / 2); j++) A.cell(i, j, col, .5); } } };

GAMES.mandelbrot = { emoji: '🌀', title: 'كسوريات ماندلبروت', file: 'mandelbrot.xlsm', formula: '=MANDELBROT(x,y,zoom)', hint: 'المس أي مكان لتقترب منه',
  cols: 48, rows: 48, nolines: true, pad: ['out:تصغير', 'reset:من البداية'], padcols: 2,
  init(A) { this.cx = -.6; this.cy = 0; this.w = 3.2; this.calc(A); },
  calc(A) { this.buf = [];
    for (let j = 0; j < A.M; j++) for (let i = 0; i < A.N; i++) { const a = this.cx + (i / A.N - .5) * this.w, b = this.cy + (j / A.M - .5) * this.w;
      let x = 0, y = 0, n = 0; while (x * x + y * y < 4 && n < 220) { [x, y] = [x * x - y * y + a, 2 * x * y + b]; n++; }
      this.buf.push(n == 220 ? '#06140c' : `hsl(${110 + n * 7},75%,${18 + Math.min(n, 40)}%)`); }
    A.info('×' + Math.round(3.2 / this.w)); },
  tap(x, y, A) { if (x < 0 || y < 0) return; this.cx += (x / A.N - .5) * this.w; this.cy += (y / A.M - .5) * this.w; this.w /= 2.5; this.calc(A); },
  key(k, A) { if (k == 'out') this.w = Math.min(3.2, this.w * 2.5); if (k == 'reset') { this.cx = -.6; this.cy = 0; this.w = 3.2; } this.calc(A); },
  draw(A) { this.buf.forEach((c, i) => A.cell(i % A.N, i / A.N | 0, c, 0)); } };

GAMES.flyer = { emoji: '🐤', title: 'الطائر بين الأعمدة', file: 'flappy.xlsm', formula: '=GRAVITY(bird)', hint: 'المس لتطير، ومرّ بين الأعمدة',
  cols: 16, rows: 20, maxh: 55, pad: ['a:طِر'], padcols: 1,
  init(A) { this.y = 9; this.v = 0; this.p = [{x: 16, g: 6}]; this.n = 0; A.info('Score: 0'); },
  down() { this.v = -.27; }, key(k) { this.v = -.27; },
  step(A) { this.v += .016; this.y += this.v;
    this.p.forEach(p => p.x -= .09);
    if (this.p[this.p.length - 1].x < 9) this.p.push({x: 16.5, g: 2 + A.rnd(10)});
    if (this.p[0].x < -2) this.p.shift();
    for (const p of this.p) { if (!p.done && p.x + 2 < 4) { p.done = 1; A.info('Score: ' + ++this.n); }
      if (p.x < 4.8 && p.x + 2 > 4.1 && (this.y < p.g || this.y + .8 > p.g + 6.5)) return A.end('انتهت! نقاطك: ' + this.n); }
    if (this.y > A.M || this.y < -2) A.end('انتهت! نقاطك: ' + this.n); },
  draw(A) { A.rect(0, 0, A.N, A.M, '#e8f6ff');
    this.p.forEach(p => { A.rect(p.x, 0, 2, p.g, '#107c41'); A.rect(p.x, p.g + 6.5, 2, A.M, '#107c41'); });
    A.rect(4, this.y, .9, .9, '#f5b400'); A.rect(4.55, this.y + .15, .18, .18, '#123'); } };

GAMES.chase = { emoji: '👾', title: 'المتاهة والمطاردون', file: 'pacman.xlsm', formula: '=BFS(chaser,player)', hint: 'اجمع كل العملات قبل أن يمسكوك',
  cols: 15, rows: 15, swipe: true, tick: 190, bg: '#0b1f14', pad: ['_', 'up', '_', 'left', 'down', 'right'],
  src: ['###############', '#.............#', '#.##.##.##.##.#', '#.............#', '#.##.#.#.#.##.#', '#....#.#.#....#', '#.##.#...#.##.#', '#.............#', '#.##.#####.##.#', '#.............#', '#.#.##.#.##.#.#', '#.#....#....#.#', '#.####.#.####.#', '#.............#', '###############'],
  init(A) { this.p = [7, 13]; this.d = this.q = [0, 0]; this.e = [[1, 1], [13, 1]]; this.c = new Set(); this.t = 0;
    this.src.forEach((r, y) => [...r].forEach((ch, x) => { if (ch == '.') this.c.add(x + ',' + y); })); this.n = 0; A.info('Score: 0'); },
  ok(x, y) { return this.src[y] && this.src[y][x] == '.'; },
  key(k) { if (DIR[k]) this.q = DIR[k]; },
  step(A) { if (this.ok(this.p[0] + this.q[0], this.p[1] + this.q[1])) this.d = this.q;
    if (this.ok(this.p[0] + this.d[0], this.p[1] + this.d[1])) this.p = [this.p[0] + this.d[0], this.p[1] + this.d[1]];
    if (this.c.delete(this.p.join())) A.info('Score: ' + ++this.n);
    const hit = () => this.e.some(e => e.join() == this.p.join());
    if (hit()) return A.end('أمسكوك! نقاطك: ' + this.n);
    if (!this.c.size) return A.end('ربحت! 🎉');
    if (++this.t % 3 == 0 || this.t < 12) return;
    this.e = this.e.map((e, i) => { const opts = Object.values(DIR).map(d => [e[0] + d[0], e[1] + d[1]]).filter(p => this.ok(...p));
      if (Math.random() < (i ? .45 : .25)) return opts[A.rnd(opts.length)];
      const seen = new Map([[e.join(), null]]), Q = [e];
      for (const u of Q) for (const d of Object.values(DIR)) { const v = [u[0] + d[0], u[1] + d[1]], s = v.join();
        if (this.ok(...v) && !seen.has(s)) { seen.set(s, u); Q.push(v); } }
      let u = this.p; while (seen.get(u.join()) && seen.get(u.join()).join() != e.join()) u = seen.get(u.join()); return u; });
    if (hit()) A.end('أمسكوك! نقاطك: ' + this.n); },
  draw(A) { this.src.forEach((r, y) => [...r].forEach((ch, x) => { if (ch == '#') A.cell(x, y, '#107c41', 1); }));
    this.c.forEach(s => { const [x, y] = s.split(',').map(Number); A.dot(x + .5, y + .5, .16, '#f5b400'); });
    A.cell(...this.p, '#8fe3b0', 4); this.e.forEach((e, i) => A.cell(...e, i ? '#b45cff' : '#ff5c5c', 4)); } };

GAMES.defender = { emoji: '🚀', title: 'مدافع الخلايا', file: 'invaders.xlsm', formula: '=FIRE(ship)', hint: 'حرّك واقصف أخطاء Excel قبل أن تصل',
  cols: 17, rows: 20, maxh: 48, bg: '#0b1f14', pad: ['left', 'a:اقصف', 'right'],
  init(A) { this.x = 8; this.b = []; this.e = []; this.dx = .035; this.n = 0; this.cool = 0;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) this.e.push({x: 1 + i * 2.3, y: 1 + r * 1.6}); A.info('Score: 0'); },
  drag(x, y) { this.x = Math.max(0, Math.min(16, x - .5)); },
  step(A) { if (A.held.left) this.x = Math.max(0, this.x - .2); if (A.held.right) this.x = Math.min(16, this.x + .2);
    if (--this.cool <= 0) { this.b.push({x: this.x + .5, y: 18}); this.cool = A.held.a ? 8 : 16; }
    this.b.forEach(b => b.y -= .4); let turn = false;
    this.e.forEach(e => { e.x += this.dx; if (e.x < 0 || e.x > 15.2) turn = true; });
    if (turn) { this.dx = -this.dx * 1.06; this.e.forEach(e => { e.x += this.dx; e.y += .7; }); }
    this.b = this.b.filter(b => { const i = this.e.findIndex(e => b.x > e.x && b.x < e.x + 1.8 && b.y > e.y && b.y < e.y + 1);
      if (i >= 0) { this.e.splice(i, 1); A.info('Score: ' + ++this.n); return false; } return b.y > 0; });
    if (!this.e.length) return A.end('ربحت! 🎉');
    if (this.e.some(e => e.y > 17)) A.end('وصلوا! نقاطك: ' + this.n); },
  draw(A) { this.e.forEach(e => { A.rect(e.x + .05, e.y, 1.75, .95, '#e03131'); A.text(e.x + .92, e.y + .5, '#REF!', '#fff', .48); });
    this.b.forEach(b => A.rect(b.x - .1, b.y, .2, .7, '#f5b400'));
    A.rect(this.x, 18.6, 1, 1, '#21d07a'); A.rect(this.x + .35, 18, .3, .7, '#21d07a'); } };

GAMES.bricks = { emoji: '🧱', title: 'كسر الطوب', file: 'breakout.xlsm', formula: '=BOUNCE(ball)', hint: 'حرّك المضرب بإصبعك',
  cols: 16, rows: 20, maxh: 55,
  init(A) { this.x = 6; this.b = [8, 15]; this.v = [.11, -.16]; this.k = []; this.n = 0;
    for (let r = 0; r < 6; r++) for (let i = 0; i < 8; i++) this.k.push({x: i * 2, y: 2 + r, c: ['#e03131', '#f08c00', '#f5b400', '#21a366', '#1c7ed6', '#7048e8'][r]}); A.info('Score: 0'); },
  drag(x) { this.x = Math.max(0, Math.min(12, x - 2)); },
  step(A) { let [x, y] = this.b; x += this.v[0]; y += this.v[1];
    if (x < .3 || x > 15.7) this.v[0] *= -1; if (y < .3) this.v[1] = Math.abs(this.v[1]);
    if (y > 18.2 && y < 19 && this.v[1] > 0 && x > this.x - .3 && x < this.x + 4.3) { this.v[1] = -Math.abs(this.v[1]); this.v[0] = (x - this.x - 2) * .09; }
    const i = this.k.findIndex(k => x > k.x && x < k.x + 2 && y > k.y && y < k.y + 1);
    if (i >= 0) { this.k.splice(i, 1); this.v[1] *= -1; A.info('Score: ' + ++this.n); }
    this.b = [x, y];
    if (!this.k.length) A.end('ربحت! 🎉'); else if (y > 20.5) A.end('انتهت! نقاطك: ' + this.n); },
  draw(A) { this.k.forEach(k => A.rect(k.x + .06, k.y + .06, 1.88, .88, k.c)); A.rect(this.x, 18.6, 4, .7, '#107c41'); A.dot(...this.b, .35, '#123'); } };

GAMES.mines = { emoji: '💣', title: 'كاشف الألغام', file: 'minesweeper.xlsm', formula: '=COUNT(mines)', hint: 'المس لتفتح خليّة. زرّ العلم ليضع 🚩',
  cols: 10, rows: 10, pad: ['flag:🚩 وضع العلم: لا'], padcols: 1,
  init(A) { this.c = Array.from({length: 100}, () => ({})); this.first = true; this.f = false; A.info('💣 12');
    const b = document.querySelector('[data-k=flag]'); if (b) b.textContent = '🚩 وضع العلم: لا'; },
  key(k) { this.f = !this.f; document.querySelector('[data-k=flag]').textContent = '🚩 وضع العلم: ' + (this.f ? 'نعم' : 'لا'); },
  nb(i) { const o = [], x = i % 10, y = i / 10 | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < 10 && y + b >= 0 && y + b < 10) o.push(i + a + b * 10); return o; },
  open(i) { const c = this.c[i]; if (c.o || c.f) return; c.o = 1; if (!c.m && !c.n) this.nb(i).forEach(j => this.open(j)); },
  tap(x, y, A) { x |= 0; y |= 0; if (x < 0 || y < 0 || x > 9 || y > 9) return; const i = x + y * 10, c = this.c[i];
    if (this.f) { if (!c.o) c.f = !c.f; return; } if (c.f) return;
    if (this.first) { this.first = false; const safe = new Set([i, ...this.nb(i)]); let n = 0;
      while (n < 12) { const j = A.rnd(100); if (!safe.has(j) && !this.c[j].m) { this.c[j].m = 1; n++; } }
      this.c.forEach((d, j) => d.n = this.nb(j).filter(q => this.c[q].m).length); }
    if (c.m) { this.c.forEach(d => { if (d.m) d.o = 1; }); return A.end('💥 لغم!'); }
    this.open(i); if (this.c.filter(d => d.o).length == 88) A.end('ربحت! 🎉'); },
  draw(A) { this.c.forEach((c, i) => { const x = i % 10, y = i / 10 | 0;
    if (!c.o) { A.cell(x, y, '#cfe3d6'); if (c.f) A.text(x + .5, y + .55, '🚩'); }
    else if (c.m) { A.cell(x, y, '#ffd6d6'); A.text(x + .5, y + .55, '💣'); }
    else if (c.n) A.text(x + .5, y + .55, c.n, ['', '#1c7ed6', '#107c41', '#e03131', '#7048e8', '#f08c00', '#0c8599', '#123', '#123'][c.n]); }); } };

GAMES.g2048 = { emoji: '🟨', title: '2048', file: 'game2048.xlsm', formula: '=MERGE(row)', hint: 'اسحب لتجمع الأرقام المتشابهة',
  cols: 4, rows: 4, swipe: true, once: false, pad: ['_', 'up', '_', 'left', 'down', 'right'],
  init(A) { this.b = Array(16).fill(0); this.add(A); this.add(A); this.s = 0; A.info('Score: 0'); this.t = 0; },
  add(A) { const f = this.b.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (f.length) this.b[f[A.rnd(f.length)]] = Math.random() < .9 ? 2 : 4; },
  key(k, A) { if (!A.running || !DIR[k] || Date.now() - this.t < 180) return; let ch = false;
    for (let l = 0; l < 4; l++) { const idx = [0, 1, 2, 3].map(j => k == 'left' ? l * 4 + j : k == 'right' ? l * 4 + 3 - j : k == 'up' ? j * 4 + l : (3 - j) * 4 + l);
      const v = idx.map(i => this.b[i]).filter(x => x), o = [];
      for (let i = 0; i < v.length; i++) if (v[i] == v[i + 1]) { o.push(v[i] * 2); this.s += v[i] * 2; i++; } else o.push(v[i]);
      idx.forEach((i, j) => { if (this.b[i] != (o[j] || 0)) ch = true; this.b[i] = o[j] || 0; }); }
    if (!ch) return; this.t = Date.now(); this.add(A); A.info('Score: ' + this.s);
    if (!this.b.some((v, i) => !v || (i % 4 < 3 && v == this.b[i + 1]) || v == this.b[i + 4])) A.end('انتهت! نقاطك: ' + this.s); },
  draw(A) { this.b.forEach((v, i) => { const x = i % 4, y = i / 4 | 0; if (!v) return A.cell(x, y, '#eef4f0', 5);
    A.cell(x, y, `hsl(${48 - Math.log2(v) * 4},90%,${82 - Math.log2(v) * 4.5}%)`, 5); A.text(x + .5, y + .52, v, v > 64 ? '#fff' : '#3b3200', v > 999 ? .28 : .38); }); } };

GAMES.platformer = { emoji: '🏃', title: 'لعبة المنصّات', file: 'platformer.xlsm', formula: '=vy + G', hint: 'اجرِ، اقفز فوق الحُفَر، ووصِّل إلى العلَم',
  cols: 18, rows: 14, pad: ['left', 'a:اقفز', 'right'],
  init(A) { this.x = 2; this.y = 10; this.vy = 0; this.n = 0; this.gaps = [[14, 2], [25, 3], [38, 3], [52, 3], [66, 4]];
    this.pl = [[18, 8, 4], [30, 7, 5], [44, 8, 4], [57, 7, 5]]; this.co = [[19, 7], [21, 7], [31, 6], [33, 6], [45, 7], [58, 6], [60, 6], [9, 10]]; A.info('🪙 0'); },
  solid(x, y) { if (y >= 11 && !this.gaps.some(([g, w]) => x >= g && x < g + w)) return true; return this.pl.some(([px, py, w]) => x >= px && x < px + w && y >= py && y < py + .6); },
  step(A) { const h = A.held; if (h.left) this.x = Math.max(0, this.x - .13); if (h.right) this.x += .13;
    const on = this.vy >= 0 && (this.solid(this.x + .15, this.y + 1.02) || this.solid(this.x + .75, this.y + 1.02));
    if (on) { this.vy = 0; this.y = Math.round(this.y); if (h.a || h.up) this.vy = -.34; } else this.vy = Math.min(.4, this.vy + .016);
    this.y += this.vy;
    this.co = this.co.filter(([cx, cy]) => { if (Math.abs(cx - this.x) < .9 && Math.abs(cy - this.y) < 1.1) { A.info('🪙 ' + ++this.n); return false; } return true; });
    if (this.y > 15) A.end('وقعت! حاول مرة ثانية'); if (this.x > 80) A.end('وصلت إلى العلَم! 🎉'); },
  draw(A) { A.rect(0, 0, A.N, A.M, '#e8f6ff'); const o = Math.max(0, this.x - 6);
    A.rect(0, 11, A.N, 3, '#107c41'); this.gaps.forEach(([g, w]) => A.rect(g - o, 11, w, 3, '#e8f6ff'));
    this.pl.forEach(([x, y, w]) => A.rect(x - o, y, w, .6, '#21a366'));
    this.co.forEach(([x, y]) => A.dot(x + .5 - o, y + .5, .35, '#f5b400'));
    A.rect(80.4 - o, 6, .2, 5, '#123'); A.rect(80.6 - o, 6, 2, 1.3, '#e03131');
    A.rect(this.x - o, this.y, .9, 1, '#f08c00'); A.rect(this.x - o + .55, this.y + .22, .18, .25, '#123'); } };

GAMES.racing = { emoji: '🏎️', title: 'سباق السيارات', file: 'racing.xlsm', formula: '=traffic + speed', hint: 'بدّل المسار وتفادَ السيارات',
  cols: 15, rows: 20, maxh: 50, pad: ['left', 'right'], padcols: 2, swipe: true, once: false,
  init(A) { this.l = 2; this.c = []; this.n = 0; this.t = 0; this.v = .12; A.info('Score: 0'); },
  key(k) { if (k == 'left') this.l = Math.max(0, this.l - 1); if (k == 'right') this.l = Math.min(4, this.l + 1); },
  step(A) { this.t += this.v; this.v += .00004;
    if (!this.c.length || this.c[this.c.length - 1].y > 7) this.c.push({l: A.rnd(5), y: -4});
    this.c.forEach(c => c.y += this.v);
    if (this.c[0] && this.c[0].y > 21) { this.c.shift(); A.info('Score: ' + ++this.n); }
    if (this.c.some(c => c.l == this.l && c.y + 3 > 16 && c.y < 19)) A.end('اصطدمت! نقاطك: ' + this.n); },
  car(A, l, y, col) { A.rect(l * 3 + .5, y, 2, 3, col); A.rect(l * 3 + .85, y + .6, 1.3, .8, '#cfe8ff'); },
  draw(A) { A.rect(0, 0, A.N, A.M, '#3a423c');
    for (let i = 1; i < 5; i++) for (let y = (this.t % 3) - 3; y < 20; y += 3) A.rect(i * 3 - .08, y, .16, 1.6, '#fff8');
    this.c.forEach(c => this.car(A, c.l, c.y, '#e03131')); this.car(A, this.l, 16, '#21d07a'); } };

GAMES.xo = { emoji: '⭕', title: 'إكس أو ضد Excel', file: 'tictactoe.xlsm', formula: '=MINIMAX(board)', hint: 'أنت X. حاول أن تهزمه!',
  cols: 3, rows: 3,
  init(A) { this.b = Array(9).fill(''); this.wait = false; A.info(''); },
  win(b) { for (const [a, c, d] of [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]) if (b[a] && b[a] == b[c] && b[a] == b[d]) return b[a]; return b.every(x => x) ? '=' : null; },
  mm(b, p) { const w = this.win(b); if (w) return w == '=' ? 0 : w == 'O' ? 1 : -1;
    const s = []; b.forEach((v, i) => { if (!v) { b[i] = p; s.push(this.mm(b, p == 'O' ? 'X' : 'O')); b[i] = ''; } }); return p == 'O' ? Math.max(...s) : Math.min(...s); },
  fin(A) { const w = this.win(this.b); if (!w) return false; A.end(w == '=' ? 'تعادل! جرّب مرة ثانية' : w == 'X' ? 'هزمته! 🎉' : 'Excel ربح 😎'); return true; },
  tap(x, y, A) { const i = (x | 0) + (y | 0) * 3; if (x < 0 || y < 0 || x >= 3 || y >= 3 || this.b[i] || this.wait) return;
    this.b[i] = 'X'; if (this.fin(A)) return; this.wait = true;
    setTimeout(() => { let best = -9, m = -1; this.b.forEach((v, j) => { if (!v) { this.b[j] = 'O'; const s = this.mm(this.b, 'X'); this.b[j] = ''; if (s > best) { best = s; m = j; } } });
      this.b[m] = 'O'; this.wait = false; this.fin(A); }, 450); },
  draw(A) { this.b.forEach((v, i) => { if (v) A.text(i % 3 + .5, (i / 3 | 0) + .53, v, v == 'X' ? '#107c41' : '#e03131', .6); });
    A.g.strokeStyle = '#107c41'; } };

GAMES.paddle = { emoji: '🏓', title: 'كرة ومضرب ضد Excel', file: 'pong.xlsm', formula: '=ARRIVE(ball)', hint: 'حرّك مضربك بإصبعك. أول واحد إلى 5',
  cols: 16, rows: 22, maxh: 58, bg: '#0b1f14',
  init(A) { this.p = 6; this.e = 6; this.s = [0, 0]; this.serve(1); },
  serve(d) { this.b = [8, 11]; this.v = [(Math.random() - .5) * .2, .15 * d]; },
  drag(x) { this.p = Math.max(0, Math.min(12, x - 2)); },
  step(A) { let [x, y] = this.b; x += this.v[0]; y += this.v[1];
    if (x < .3 || x > 15.7) this.v[0] *= -1;
    this.e += Math.max(-.09, Math.min(.09, x - 2 - this.e));
    if (y > 20 && y < 20.8 && this.v[1] > 0 && x > this.p - .3 && x < this.p + 4.3) { this.v = [(x - this.p - 2) * .09, -Math.abs(this.v[1]) * 1.03]; }
    if (y < 2 && y > 1.2 && this.v[1] < 0 && x > this.e - .3 && x < this.e + 4.3) { this.v = [(x - this.e - 2) * .09, Math.abs(this.v[1]) * 1.03]; }
    this.b = [x, y];
    if (y < -1) { this.s[0]++; this.serve(1); } if (y > 23) { this.s[1]++; this.serve(-1); }
    A.info(`أنت ${this.s[0]} : ${this.s[1]} Excel`);
    if (this.s[0] == 5) A.end('ربحت! 🎉'); else if (this.s[1] == 5) A.end('Excel ربح 😎'); },
  draw(A) { for (let x = 0; x < 16; x++) A.rect(x + .2, 11, .6, .12, '#ffffff30');
    A.rect(this.e, 1, 4, .6, '#f08c00'); A.rect(this.p, 20.4, 4, .6, '#21d07a'); A.dot(...this.b, .4, '#f5b400'); } };

GAMES.sudoku = { emoji: '🧩', title: 'أصعب سودوكو', file: 'sudoku.xlsm', formula: '=TRYSOLVE(grid)', hint: '«أصعب سودوكو في العالم». المس خليّة لتجرّب، أو دع Excel يحلّها',
  cols: 9, rows: 9, pad: ['solve:حلّها أنت يا Excel'], padcols: 1,
  P: '800000000003600000070090200050007000000045700000100030001000068008500010090000400',
  init(A) { this.b = [...this.P].map(Number); this.run = null; this.n = 0; A.info(''); },
  ok(b, i, v) { const x = i % 9, y = i / 9 | 0; for (let j = 0; j < 81; j++) { if (j == i || b[j] != v) continue; const a = j % 9, c = j / 9 | 0;
    if (a == x || c == y || ((a / 3 | 0) == (x / 3 | 0) && (c / 3 | 0) == (y / 3 | 0))) return false; } return true; },
  *solve(b) { const i = b.indexOf(0); if (i < 0) return true;
    for (let v = 1; v <= 9; v++) if (this.ok(b, i, v)) { b[i] = v; this.n++; yield; if (yield* this.solve(b)) return true; b[i] = 0; } return false; },
  key(k, A) { if (!A.running) return; this.b = [...this.P].map(Number); this.n = 0; this.run = this.solve(this.b); },
  tap(x, y) { const i = (x | 0) + (y | 0) * 9; if (x < 0 || y < 0 || i > 80 || this.P[i] != '0' || this.run) return; this.b[i] = (this.b[i] + 1) % 10; },
  step(A) { if (!this.run) return; for (let k = 0; k < 500; k++) if (this.run.next().done) { this.run = null; A.end(`انحلّت بعد ${this.n.toLocaleString('en')} محاولة 🎉`); break; }
    A.info(this.n.toLocaleString('en') + ' محاولة'); },
  draw(A) { this.b.forEach((v, i) => { const x = i % 9, y = i / 9 | 0, fixed = this.P[i] != '0';
      if (fixed) A.cell(x, y, '#e6f1ea', .5); if (v) A.text(x + .5, y + .54, v, fixed ? '#123' : (this.run || this.ok(this.b, i, v) ? '#107c41' : '#e03131'), .6); });
    for (let k = 0; k <= 9; k += 3) { A.rect(k - .03, 0, .06, 9, '#107c41'); A.rect(0, k - .03, 9, .06, '#107c41'); } } };

GAMES.four = { emoji: '🔴', title: 'أربعة بصفّ ضد Excel', file: 'connect4.xlsm', formula: '=MINIMAX(board,5)', hint: 'المس عمودًا. أربعة بصفّ وتربح',
  cols: 7, rows: 6,
  init(A) { this.b = Array(42).fill(0); this.wait = false; A.info(''); },
  drop(b, x, p) { for (let y = 5; y >= 0; y--) if (!b[x + y * 7]) { b[x + y * 7] = p; return x + y * 7; } return -1; },
  won(b, p) { for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (const [a, c] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    let k = 0; while (k < 4) { const u = x + a * k, v = y + c * k; if (u < 0 || u > 6 || v < 0 || v > 5 || b[u + v * 7] != p) break; k++; } if (k == 4) return true; } return false; },
  ev(b) { let s = 0; for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (const [a, c] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
    if (x + 3 * a > 6 || y + 3 * c > 5 || y + 3 * c < 0) continue; let n = [0, 0, 0];
    for (let k = 0; k < 4; k++) n[b[x + a * k + (y + c * k) * 7]]++;
    if (!n[1]) s += [0, 1, 6, 40, 0][n[2]]; if (!n[2]) s -= [0, 1, 6, 50, 0][n[1]]; } return s; },
  mm(b, d, p, al, be) { if (!d) return this.ev(b); let best = p == 2 ? -1e9 : 1e9, any = false;
    for (const x of [3, 2, 4, 1, 5, 0, 6]) { const i = this.drop(b, x, p); if (i < 0) continue; any = true;
      const s = this.won(b, p) ? (p == 2 ? 1 : -1) * (1e6 + d) : this.mm(b, d - 1, 3 - p, al, be); b[i] = 0;
      if (p == 2) { best = Math.max(best, s); al = Math.max(al, s); } else { best = Math.min(best, s); be = Math.min(be, s); } if (al >= be) break; }
    return any ? best : 0; },
  tap(x, y, A) { x |= 0; if (this.wait || x < 0 || x > 6 || this.drop(this.b, x, 1) < 0) return;
    if (this.won(this.b, 1)) return A.end('هزمته! 🎉'); if (this.b.every(v => v)) return A.end('تعادل!'); this.wait = true;
    setTimeout(() => { let best = -1e10, m = -1; for (const c of [3, 2, 4, 1, 5, 0, 6]) { const i = this.drop(this.b, c, 2); if (i < 0) continue;
        const s = this.won(this.b, 2) ? 1e9 : this.mm(this.b, 4, 1, -1e9, 1e9); this.b[i] = 0; if (s > best) { best = s; m = c; } }
      this.drop(this.b, m, 2); this.wait = false;
      if (this.won(this.b, 2)) A.end('Excel ربح 😎'); else if (this.b.every(v => v)) A.end('تعادل!'); }, 350); },
  draw(A) { A.rect(0, 0, 7, 6, '#107c41'); this.b.forEach((v, i) => A.dot(i % 7 + .5, (i / 7 | 0) + .5, .38, ['#fff', '#f5b400', '#e03131'][v])); } };

GAMES.life = { emoji: '🧬', title: 'لعبة الحياة', file: 'life.xlsx', formula: '=IF(OR(n=3,AND(alive,n=2)),1,0)', hint: 'المس الخلايا لترسم، واضغط تشغيل',
  cols: 22, rows: 22, tick: 130, pad: ['run:▶︎ تشغيل / إيقاف', 'clear:مسح', 'rand:عشوائي'],
  init(A) { this.b = new Set(['2,1', '3,2', '1,3', '2,3', '3,3', '10,10', '11,10', '12,10', '10,11', '11,9', '15,4', '16,4', '17,4']); this.on = true; this.n = 0; },
  key(k, A) { if (!A.running) return; if (k == 'run') this.on = !this.on; if (k == 'clear') { this.b.clear(); this.on = false; }
    if (k == 'rand') { this.b.clear(); for (let i = 0; i < 484; i++) if (Math.random() < .28) this.b.add(i % 22 + ',' + (i / 22 | 0)); this.on = true; } },
  tap(x, y) { if (x < 0 || y < 0) return; const s = (x | 0) + ',' + (y | 0); this.b.delete(s) || this.b.add(s); },
  step(A) { if (!this.on) return; const n = new Map();
    this.b.forEach(s => { const [x, y] = s.split(',').map(Number); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (a || b) { const t = (x + a + 22) % 22 + ',' + (y + b + 22) % 22; n.set(t, (n.get(t) || 0) + 1); } });
    const o = new Set(); n.forEach((c, s) => { if (c == 3 || (c == 2 && this.b.has(s))) o.add(s); }); this.b = o; A.info('Gen ' + ++this.n); },
  draw(A) { this.b.forEach(s => { const [x, y] = s.split(',').map(Number); A.cell(x, y, '#107c41', 1); }); } };

GAMES.errorrun = { emoji: '🏃', title: 'اقفز فوق أخطاء Excel', file: 'errorrun.xlsm', formula: '=IF(distance<=3.5*speed,"JUMP","")', hint: 'المس لتقفز. أو شغّل «دع Excel يلعب»',
  cols: 22, rows: 14, pad: ['a:اقفز', 'auto:دع Excel يلعب: لا'], padcols: 2,
  init(A) { this.y = 0; this.vy = 0; this.o = []; this.v = .16; this.n = 0; },
  jump() { if (this.y == 0) this.vy = .5; },
  down() { this.jump(); },
  key(k) { if (k == 'auto') { this.auto = !this.auto; document.querySelector('[data-k=auto]').textContent = 'دع Excel يلعب: ' + (this.auto ? 'نعم' : 'لا'); } else this.jump(); },
  step(A) { this.v = Math.min(.3, this.v + .00003);
    if (!this.o.length || this.o[this.o.length - 1].x < 8 - A.rnd(4)) this.o.push({x: 24 + A.rnd(6), t: ['#N/A', '#REF!', '#DIV/0', '#VALUE'][A.rnd(4)]});
    this.o.forEach(o => o.x -= this.v);
    if (this.o[0].x < -3) this.o.shift();
    const nx = this.o.find(o => o.x + 2.2 > 3);
    if (this.auto && this.y == 0 && nx && nx.x - 3.9 < 9 * this.v) this.jump();
    if (this.y > 0 || this.vy > 0) { this.y += this.vy; this.vy -= .028; if (this.y <= 0) { this.y = 0; this.vy = 0; } }
    this.n += this.v; A.info('Score: ' + (this.n | 0));
    if (this.o.some(o => o.x + .3 < 3.8 && o.x + 1.9 > 3.1 && this.y < 1.15)) A.end('انتهت! نقاطك: ' + (this.n | 0)); },
  draw(A) { A.rect(0, 0, A.N, A.M, '#f3efff'); A.rect(0, 11, A.N, 3, '#107c41');
    this.o.forEach(o => { A.rect(o.x, 9.7, 2.2, 1.3, '#e03131'); A.text(o.x + 1.1, 10.37, o.t, '#fff', .52); });
    A.rect(3, 9.7 - this.y, .95, 1.3, '#7048e8'); A.rect(3.6, 10 - this.y, .18, .28, '#fff'); } };

GAMES.qr = { emoji: '🔳', title: 'صانع QR بالمعادلات', file: 'qr.xlsx', formula: '=QR(A1)', hint: 'اكتب أي شيء، ووجّه كاميرا هاتف آخر على الرمز',
  cols: 33, rows: 33, nolines: true,
  setup(A, box) { box.innerHTML = '<input id="qrtext" value="تك عالماشي" placeholder="اكتب هنا" dir="auto">'; box.firstChild.oninput = () => this.make(); },
  make() { const t = document.getElementById('qrtext').value || ' '; qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    try { const q = qrcode(0, 'L'); q.addData(t); q.make(); this.q = q; } catch (e) { this.q = null; } },
  init(A) { this.make(); A.info(''); },
  draw(A) { if (!this.q) return A.text(16, 16, 'النص طويل', '#e03131', 3);
    const n = this.q.getModuleCount(), k = 29 / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (this.q.isDark(y, x)) A.rect(2 + x * k, 2 + y * k, k + .03, k + .03, '#000'); } };

GAMES.piano = { emoji: '🎹', title: 'بيانو Excel', file: 'piano.xlsm', formula: '=COUNTIFS(lane,L,step,now)', hint: 'المس المفتاح عندما تصل النوتة. أو دع Excel يعزف',
  cols: 7, rows: 14, maxh: 55, bg: '#0d0b1a', pad: ['auto:دع Excel يعزف: لا'], padcols: 1,
  song: [2,2,3,4,4,3,2,1,0,0,1,2,2,1,1,2,2,3,4,4,3,2,1,0,0,1,2,1,0,0],
  F: [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88],
  play(l) { try { this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)(); this.ac.resume();
    const o = this.ac.createOscillator(), v = this.ac.createGain(), t = this.ac.currentTime; o.type = 'triangle'; o.frequency.value = this.F[l];
    v.gain.setValueAtTime(.3, t); v.gain.exponentialRampToValueAtTime(.001, t + .7); o.connect(v).connect(this.ac.destination); o.start(); o.stop(t + .7); } catch (e) {} },
  init(A) { this.notes = this.song.map((l, i) => ({l, y: -i * 3})); this.n = 0; this.lit = []; A.info(''); this.play(0); },
  down(x, y, A) { const l = x | 0; if (l < 0 || l > 6) return; this.play(l); this.lit[l] = 8;
    const h = this.notes.find(q => q.l == l && q.y > 9 && q.y < 13.5); if (h) { this.notes.splice(this.notes.indexOf(h), 1); A.info('♪ ' + ++this.n); } },
  key(k) { if (k == 'auto') { this.auto = !this.auto; document.querySelector('[data-k=auto]').textContent = 'دع Excel يعزف: ' + (this.auto ? 'نعم' : 'لا'); } },
  step(A) { this.notes.forEach(q => q.y += .085); this.lit = this.lit.map(v => v > 0 ? v - 1 : 0);
    if (this.auto) this.notes.filter(q => q.y >= 11.5).forEach(q => { this.play(q.l); this.lit[q.l] = 8; this.notes.splice(this.notes.indexOf(q), 1); A.info('♪ ' + ++this.n); });
    this.notes = this.notes.filter(q => q.y < 15);
    if (!this.notes.length) A.end(`انتهت المعزوفة! ${this.n} من ${this.song.length}`); },
  draw(A) { const C = ['#ff6b6b', '#ff922b', '#fcc419', '#51cf66', '#22b8cf', '#5c7cfa', '#cc5de8'];
    A.rect(0, 11, 7, 3, '#f8f9fa'); for (let l = 0; l < 7; l++) { if (this.lit[l]) A.rect(l, 11, 1, 3, C[l] + '99'); A.rect(l, 11, .04, 3, '#888'); }
    this.notes.forEach(q => { if (q.y > -1 && q.y < 14) { A.cell(q.l, q.y, C[q.l], 4); A.text(q.l + .5, q.y + .5, '♪', '#fff', .55); } });
    A.rect(0, 10.95, 7, .1, '#f5b400'); } };

GAMES.aquarium = { emoji: '🐠', title: 'حوض سمك داخل Excel', file: 'aquarium.xlsm', formula: '=SWIM(fish)', hint: 'المس الماء لترمي طعامًا للسمك',
  cols: 18, rows: 20, maxh: 55, bg: '#0a5c8f',
  init(A) { this.f = ['🐠', '🐟', '🐡', '🐠', '🐟', '🐙', '🐢'].map((e, i) => ({e, x: A.rnd(16) + 1, y: A.rnd(15) + 2, d: i % 2 ? 1 : -1, s: .03 + Math.random() * .04}));
    this.food = []; this.b = []; this.n = 0; A.info(''); },
  tap(x, y) { this.food.push({x, y: Math.max(0, y)}); },
  step(A) { this.food.forEach(p => p.y += .04); this.food = this.food.filter(p => p.y < 19);
    this.f.forEach(f => { const t = this.food[0];
      if (t) { f.d = t.x > f.x ? 1 : -1; f.x += f.d * f.s * 2; f.y += Math.sign(t.y - f.y) * f.s * 1.6;
        if (Math.abs(t.x - f.x) < .7 && Math.abs(t.y - f.y) < .7) { this.food.shift(); A.info('🍤 ' + ++this.n); } }
      else { f.x += f.d * f.s; f.y += Math.sin(Date.now() / 900 + f.s * 99) * .015; if (f.x < 1) f.d = 1; if (f.x > 17) f.d = -1; } });
    if (Math.random() < .06) this.b.push({x: Math.random() * 18, y: 20}); this.b.forEach(b => b.y -= .06); this.b = this.b.filter(b => b.y > 0); },
  draw(A) { A.rect(0, 18.5, 18, 1.5, '#d9b26f'); [2, 6.5, 11, 15.5].forEach(x => A.text(x, 17.8, '🌿', '#0f0', 2));
    this.b.forEach(b => A.dot(b.x, b.y, .15, '#ffffff66')); this.food.forEach(p => A.dot(p.x, p.y, .22, '#ff922b'));
    this.f.forEach(f => { A.g.save(); const px = 26 + f.x * A.S, py = 22 + f.y * A.S; A.g.translate(px, py); A.g.scale(-f.d, 1);
      A.g.font = 1.7 * A.S + 'px system-ui'; A.g.textAlign = 'center'; A.g.textBaseline = 'middle'; A.g.fillText(f.e, 0, 0); A.g.restore(); }); } };
