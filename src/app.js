/* ================= Python Playground: app ================= */
const $ = s => document.querySelector(s);
function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const k in attrs) {
    const v = attrs[k];
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') n.className = v; else if (k === 'html') n.innerHTML = v; else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) n.append(c);
  return n;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- saved progress ---------- */
const Store = {
  data: { seen: {}, done: {}, chal: {}, theme: null, scratch: null },
  load() { try { const s = JSON.parse(localStorage.getItem('pyplayground-v1')); if (s) Object.assign(this.data, s); } catch (e) { /* storage unavailable */ } },
  save() { try { localStorage.setItem('pyplayground-v1', JSON.stringify(this.data)); } catch (e) { /* storage unavailable */ } }
};

/* ---------- theme colours read from CSS variables ---------- */
const Theme = {
  v: {},
  refresh() { const cs = getComputedStyle(document.documentElement); for (const k of ['bg', 'bg2', 'text', 'muted', 'grid', 'axis', 'canvas', 'accent', 'accent2', 'accent3', 'good', 'bad', 'warn', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']) this.v[k] = cs.getPropertyValue('--' + k).trim(); }
};

/* ================= Python engine (Web Worker + Pyodide) ================= */
const PyRT = {
  w: null, readyP: null, status: 'idle', job: null, seq: 0, queue: [], listeners: new Set(), version: '',
  setStatus(s) { this.status = s; this.listeners.forEach(f => f(s)); },
  start() {
    if (this.readyP) return this.readyP;
    if (location.protocol === 'file:') return Promise.reject(new Error('file'));
    this.setStatus('loading');
    this.readyP = new Promise((resolve, reject) => {
      let w;
      try { w = new Worker('worker.js', { type: 'module' }); } catch (e) { this.readyP = null; this.setStatus('bad'); reject(e); return; }
      this.w = w;
      w.onmessage = ev => this.onMsg(ev.data, resolve, reject);
      w.onerror = ev => { this.readyP = null; this.w = null; this.setStatus('bad'); reject(new Error(ev.message || 'The Python engine could not start.')); };
      w.postMessage({ type: 'init' });
    });
    return this.readyP;
  },
  onMsg(m, resolve, reject) {
    if (m.type === 'ready') { this.version = m.version; this.setStatus('ready'); resolve(m); }
    else if (m.type === 'initerror') { this.readyP = null; this.w = null; this.setStatus('bad'); reject(new Error(m.message)); }
    else if (m.type === 'out') { if (this.job && this.job.id === m.id && this.job.onOut) this.job.onOut(m.kind, m.text); }
    else if (m.type === 'done' || m.type === 'crash') {
      if (!this.job || this.job.id !== m.id) return;
      const j = this.job; this.job = null; clearTimeout(j.timer); this.setStatus('ready');
      if (m.type === 'crash') j.resolve({ ok: false, error: { type: 'EngineError', msg: m.message, hint: '', line: null, frames: [], src: '' }, vars: [], charts: [] });
      else { try { j.resolve(JSON.parse(m.result)); } catch (e) { j.resolve({ ok: false, error: { type: 'EngineError', msg: String(e), hint: '', line: null, frames: [], src: '' }, vars: [], charts: [] }); } }
      this.next();
    }
  },
  kill(reason) {
    if (this.w) { this.w.terminate(); this.w = null; }
    this.readyP = null; this.setStatus('idle');
    const j = this.job; this.job = null;
    if (j) { clearTimeout(j.timer); j.resolve({ killed: reason, vars: [], charts: [] }); }
    this.next();
  },
  run(o) { return new Promise(resolve => { this.queue.push({ ...o, resolve }); this.next(); }); },
  async next() {
    if (this.job || !this.queue.length) return;
    const o = this.queue.shift();
    let ready;
    try { ready = await this.start(); } catch (e) { o.resolve({ failed: String(e.message || e), vars: [], charts: [] }); this.next(); return; }
    if (this.job) { this.queue.unshift(o); return; }
    const id = ++this.seq;
    const job = { id, resolve: o.resolve, onOut: o.onOut, timer: 0 };
    this.job = job; this.setStatus('running');
    job.timer = setTimeout(() => this.kill('timeout'), o.timeout || (o.trace ? 20000 : 12000));
    this.w.postMessage({ type: 'run', id, code: o.code, stdin: o.stdin || '', trace: !!o.trace, check: o.check == null ? null : o.check });
  }
};

/* ================= syntax highlighting ================= */
const KW = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const BI = new Set('print input len range int float str bool list dict set tuple type sum min max abs round sorted reversed enumerate zip map filter open isinstance repr format super object Exception ValueError TypeError KeyError IndexError ZeroDivisionError'.split(' '));
function highlight(src) {
  const re = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|[fFrRbB]{0,2}"(?:\\.|[^"\\\n])*"|[fFrRbB]{0,2}'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_]\w*)/g;
  let out = '', last = 0, m, afterDef = false;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index)); last = re.lastIndex;
    if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="n">${m[3]}</span>`;
    else {
      const w = m[4];
      if (afterDef) { out += `<span class="f">${w}</span>`; afterDef = false; }
      else if (KW.has(w)) { out += `<span class="k">${w}</span>`; afterDef = (w === 'def' || w === 'class'); }
      else if (BI.has(w)) out += `<span class="b">${w}</span>`;
      else out += w;
      continue;
    }
    afterDef = false;
  }
  return out + esc(src.slice(last));
}

/* ================= code editor ================= */
function Editor(o) {
  const gut = el('div', { class: 'gut', 'aria-hidden': 'true' });
  const hl = el('pre', { class: 'hl', 'aria-hidden': 'true' });
  const ta = el('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'aria-label': o.label || 'Python code editor (Ctrl or Cmd plus Enter runs it; Escape then Tab leaves the editor)', readonly: o.readonly ? true : null });
  ta.value = o.code || '';
  const box = el('div', { class: 'ta' }, hl, ta);
  const root = el('div', { class: 'ed' }, gut, box);
  let errLine = 0;
  function sync() {
    const v = ta.value, lines = v.split('\n'), n = lines.length;
    hl.innerHTML = highlight(v) + '\n';
    gut.innerHTML = lines.map((_, i) => `<i${i + 1 === errLine ? ' class="err"' : ''}>${i + 1}</i>`).join('');
    const lh = 13.5 * 1.6;
    ta.style.height = hl.style.height = (n * lh + 24) + 'px';
    const mx = Math.max(...lines.map(l => l.length), 20);
    ta.style.width = hl.style.width = `calc(${mx}ch + 24px)`;
  }
  function insert(text) { ta.focus(); if (!document.execCommand || !document.execCommand('insertText', false, text)) { ta.setRangeText(text, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } }
  ta.addEventListener('input', () => { errLine = 0; sync(); o.onChange && o.onChange(ta.value); });
  ta.addEventListener('keydown', e => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'Enter') { e.preventDefault(); o.onRun && o.onRun(); return; }
    if (o.readonly) return;
    if (e.key === 'Tab' && !mod && !e.altKey) {
      e.preventDefault();
      const v = ta.value, s = ta.selectionStart, en = ta.selectionEnd;
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      if (v.slice(s, en).includes('\n') || e.shiftKey) {
        let leLine = v.indexOf('\n', en); if (leLine < 0) leLine = v.length;
        const block = v.slice(ls, leLine);
        const nb = block.split('\n').map(l => e.shiftKey ? l.replace(/^( {1,4}|\t)/, '') : '    ' + l).join('\n');
        ta.setSelectionRange(ls, leLine); insert(nb);
        ta.setSelectionRange(ls, ls + nb.length);
      } else insert('    ');
    } else if (e.key === 'Enter' && !mod && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      const v = ta.value, s = ta.selectionStart, ls = v.lastIndexOf('\n', s - 1) + 1;
      const before = v.slice(ls, s), ind = before.match(/^ */)[0];
      insert('\n' + ind + (/:\s*(#.*)?$/.test(before.trimEnd()) && before.trim() ? '    ' : ''));
    }
  });
  sync();
  return {
    root, ta, get value() { return ta.value; }, set value(v) { ta.value = v; errLine = 0; sync(); },
    markError(n) { errLine = n || 0; sync(); }, focus() { ta.focus(); }, refresh: sync
  };
}

/* ================= drawing + charts ================= */
function fitCanvas(c, cssW, cssH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = Math.round(cssW * dpr); c.height = Math.round(cssH * dpr);
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return g;
}
function drawScene(box, d) {
  const S = 500;
  const cv = el('canvas', { 'aria-label': 'Drawing made by your program', role: 'img' });
  const wrap = el('div', { class: 'drawbox' }, cv);
  const replay = el('button', { type: 'button', class: 'small', text: '↻ Replay drawing' });
  wrap.append(replay); box.append(wrap);
  const items = d.items;
  let raf = 0;
  function paint(n) {
    const g = fitCanvas(cv, S, S);
    g.fillStyle = d.bg || '#ffffff'; g.fillRect(0, 0, S, S);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const X = x => S / 2 + x, Y = y => S / 2 - y;
    for (let i = 0; i < n; i++) {
      const it = items[i];
      if (it.t === 'line') { g.strokeStyle = it.c; g.lineWidth = it.w; g.beginPath(); g.moveTo(X(it.x1), Y(it.y1)); g.lineTo(X(it.x2), Y(it.y2)); g.stroke(); }
      else if (it.t === 'poly') { g.fillStyle = it.c; g.beginPath(); it.pts.forEach((p, k) => k ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.fill(); }
      else if (it.t === 'dot') { g.fillStyle = it.c; g.beginPath(); g.arc(X(it.x), Y(it.y), it.r, 0, 7); g.fill(); }
      else if (it.t === 'text') { g.fillStyle = it.c; g.font = `${it.size || 14}px sans-serif`; g.textAlign = it.align === 'center' ? 'center' : it.align === 'right' ? 'right' : 'left'; g.fillText(it.s, X(it.x), Y(it.y)); }
      else if (it.t === 'stamp') arrow(g, X(it.x), Y(it.y), it.h, it.c);
    }
    if (n >= items.length) for (const t of d.turtles || []) arrow(g, X(t.x), Y(t.y), t.h, t.c);
  }
  function arrow(g, x, y, h, c) {
    g.save(); g.translate(x, y); g.rotate(-h * Math.PI / 180); g.fillStyle = c || '#000'; g.strokeStyle = '#333'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(10, 0); g.lineTo(-7, 6); g.lineTo(-4, 0); g.lineTo(-7, -6); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  function play() {
    cancelAnimationFrame(raf);
    if (reducedMotion() || items.length < 2) { paint(items.length); return; }
    const total = Math.min(2200, 300 + items.length * 14), t0 = performance.now();
    const tick = now => { const f = Math.min(1, (now - t0) / total); paint(Math.round(f * items.length)); if (f < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  replay.addEventListener('click', play);
  new ResizeObserver(() => { if (!raf) paint(items.length); }).observe(cv);
  play();
}
const niceTicks = (lo, hi, n = 5) => {
  if (hi === lo) { hi = lo + 1; }
  const span = hi - lo, step0 = span / n, mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= step0) || 10 * mag;
  const a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, t = [];
  for (let v = a; v <= b + step / 2; v += step) t.push(+v.toPrecision(12));
  return t;
};
function drawChart(box, fig) {
  const W = 640, H = 400;
  const cv = el('canvas', { role: 'img', 'aria-label': 'Chart: ' + (fig.title || 'made by your program') });
  box.append(el('div', { class: 'drawbox chartbox' }, cv));
  const T = Theme.v, pal = [T.c0, T.c1, T.c2, T.c3, T.c4, T.c5];
  function paint() {
    const g = fitCanvas(cv, W, H);
    g.fillStyle = T.canvas; g.fillRect(0, 0, W, H);
    const L = 62, Rr = 20, Tp = fig.title ? 38 : 20, Bt = fig.xlabel ? 56 : 40;
    const pw = W - L - Rr, ph = H - Tp - Bt;
    const series = fig.series, bars = series.find(s => s.k === 'bar');
    let xs = [], ys = [];
    series.forEach(s => { if (s.k !== 'bar') xs.push(...s.x); ys.push(...s.y); });
    let xlo = Math.min(...xs), xhi = Math.max(...xs);
    if (bars) { xlo = 0; xhi = bars.labels.length; }
    let ylo = Math.min(...ys), yhi = Math.max(...ys);
    if (bars) ylo = Math.min(0, ylo);
    const yt = niceTicks(ylo, yhi), xt = bars ? [] : niceTicks(xlo, xhi);
    if (!bars) { xlo = Math.min(xlo, xt[0]); xhi = Math.max(xhi, xt[xt.length - 1]); }
    ylo = yt[0]; yhi = yt[yt.length - 1];
    const px = x => L + (x - xlo) / (xhi - xlo || 1) * pw, py = y => Tp + ph - (y - ylo) / (yhi - ylo || 1) * ph;
    g.font = '12px sans-serif'; g.fillStyle = T.muted; g.strokeStyle = T.grid; g.lineWidth = 1; g.textAlign = 'right';
    yt.forEach(v => { g.beginPath(); g.moveTo(L, py(v)); g.lineTo(L + pw, py(v)); g.stroke(); g.fillText(String(v), L - 7, py(v) + 4); });
    g.textAlign = 'center';
    xt.forEach(v => g.fillText(String(v), px(v), Tp + ph + 17));
    g.strokeStyle = T.axis; g.beginPath(); g.moveTo(L, Tp); g.lineTo(L, Tp + ph); g.lineTo(L + pw, Tp + ph); g.stroke();
    let ci = 0;
    for (const s of series) {
      const col = s.color || pal[ci++ % pal.length];
      if (s.k === 'bar') {
        const n = s.labels.length, bw = pw / n;
        s.y.forEach((v, i) => { g.fillStyle = col; const x0 = L + i * bw + bw * (s.hist ? 0.04 : 0.15), w = bw * (s.hist ? 0.92 : 0.7); g.fillRect(x0, Math.min(py(v), py(0)), w, Math.abs(py(0) - py(v))); });
        g.fillStyle = T.muted; g.textAlign = 'center';
        s.labels.forEach((l, i) => { if (n <= 14 || i % Math.ceil(n / 14) === 0) g.fillText(l.length > 12 ? l.slice(0, 11) + '…' : l, L + i * bw + bw / 2, Tp + ph + 17); });
      } else if (s.k === 'line') {
        g.strokeStyle = col; g.lineWidth = 2.4; g.beginPath(); s.x.forEach((x, i) => i ? g.lineTo(px(x), py(s.y[i])) : g.moveTo(px(x), py(s.y[i]))); g.stroke();
        if (s.x.length <= 30) { g.fillStyle = col; s.x.forEach((x, i) => { g.beginPath(); g.arc(px(x), py(s.y[i]), 3, 0, 7); g.fill(); }); }
      } else { g.fillStyle = col; s.x.forEach((x, i) => { g.beginPath(); g.arc(px(x), py(s.y[i]), 4, 0, 7); g.fill(); }); }
    }
    g.fillStyle = T.text; g.textAlign = 'center';
    if (fig.title) { g.font = 'bold 14px sans-serif'; g.fillText(fig.title, L + pw / 2, 22); }
    g.font = '12px sans-serif';
    if (fig.xlabel) g.fillText(fig.xlabel, L + pw / 2, H - 10);
    if (fig.ylabel) { g.save(); g.translate(14, Tp + ph / 2); g.rotate(-Math.PI / 2); g.fillText(fig.ylabel, 0, 0); g.restore(); }
    const named = series.filter(s => s.label);
    if (named.length) { let lx = L + 10; ci = 0; series.forEach(s => { const col = s.color || pal[ci++ % pal.length]; if (!s.label) return; g.fillStyle = col; g.fillRect(lx, Tp + 6, 12, 12); g.fillStyle = T.text; g.textAlign = 'left'; g.fillText(s.label, lx + 17, Tp + 16); lx += 30 + g.measureText(s.label).width; }); }
  }
  paint(); new ResizeObserver(paint).observe(cv); cv._repaint = paint;
}

/* ================= step-through visualizer ================= */
function Stepper(code, r) {
  const steps = r.steps || [], lines = code.split('\n');
  let i = 0, timer = 0;
  const codeBox = el('div', { class: 'scode', role: 'img', 'aria-label': 'Your code with the current line highlighted' });
  const state = el('div', { class: 'sstate', 'aria-live': 'polite' });
  const label = el('b', { class: 'hint' });
  const slider = el('input', { type: 'range', min: 0, max: Math.max(0, steps.length - 1), value: 0, 'aria-label': 'Step number' });
  const mk = (t, f, ttl) => el('button', { type: 'button', class: 'small', text: t, title: ttl, 'aria-label': ttl, onclick: f });
  const play = mk('▶ Auto', () => { if (timer) { stop(); return; } play.textContent = '⏸ Pause'; timer = setInterval(() => { if (i >= steps.length - 1) { stop(); return; } go(i + 1); }, 750); }, 'Play automatically');
  function stop() { clearInterval(timer); timer = 0; play.textContent = '▶ Auto'; }
  function go(n) {
    i = Math.max(0, Math.min(steps.length - 1, n)); slider.value = i;
    const s = steps[i];
    codeBox.innerHTML = lines.map((l, k) => `<div${k + 1 === s.line ? ' class="cur"' : ''}><b>${k + 1}</b>${highlight(l) || ' '}</div>`).join('');
    const cur = codeBox.querySelector('.cur'); if (cur && cur.scrollIntoView) { /* keep inside the box only */ const top = cur.offsetTop - codeBox.clientHeight / 2; if (codeBox.scrollHeight > codeBox.clientHeight) codeBox.scrollTop = top; }
    state.textContent = '';
    state.append(el('div', { class: 'hint', text: s.ev === 'return' ? `Line ${s.line}: the function is about to hand back its answer.` : `Next to run: line ${s.line}` }));
    if (s.ret !== null && s.ret !== undefined) state.append(el('div', {}, 'Returns ', el('span', { class: 'retchip', text: s.ret })));
    for (const f of s.stack) {
      const tb = f.vars.length ? el('table', {}, el('tr', {}, el('th', { text: 'name' }), el('th', { text: 'type' }), el('th', { text: 'value' })), f.vars.map(v => el('tr', {}, el('td', { text: v.n }), el('td', { text: v.ty }), el('td', { text: v.v })))) : el('div', { class: 'none', text: 'no variables yet' });
      state.append(el('div', { class: 'frame' }, el('h5', { text: f.f === '<module>' ? 'GLOBAL VARIABLES' : `INSIDE ${f.f}()` }), tb));
    }
    state.append(el('div', {}, el('div', { class: 'outlab', text: 'Output so far' }), el('pre', { class: 'out', text: (r.out || '').slice(0, s.out) })));
    label.textContent = `Step ${i + 1} of ${steps.length}`;
  }
  slider.addEventListener('input', () => { stop(); go(+slider.value); });
  const ctl = el('div', { class: 'sctl' }, mk('⏮', () => { stop(); go(0); }, 'First step'), mk('◀ Back', () => { stop(); go(i - 1); }, 'Previous step'), mk('Next ▶', () => { stop(); go(i + 1); }, 'Next step'), mk('⏭', () => { stop(); go(steps.length - 1); }, 'Last step'), play, slider, label);
  const root = el('div', { class: 'stepper' }, el('div', { class: 'sgrid' }, codeBox, state), ctl);
  if (!steps.length) return el('div', { class: 'note', text: 'Nothing to step through: the program has no lines that run.' });
  go(0);
  if (r.truncated) root.append(el('div', { class: 'badbox', style: 'margin:0', text: 'Stopped after ' + steps.length + ' steps. Long loops are cut short here so the visualizer stays readable.' }));
  return root;
}

/* ================= code cell (run / step / check) ================= */
const ENGINE_MSG = {
  file: 'The Python engine needs this page to be served from a web address (like GitHub Pages) instead of opened as a file. Run  python3 -m http.server  in this folder and open http://localhost:8000 .',
  default: 'The Python engine could not start. Check your internet or try reloading the page. The first start downloads about 13 MB.'
};
function Cell(o) {
  const mode = o.mode || 'cell';
  const initial = o.code || '';
  const ed = Editor({ code: initial, readonly: o.readonly, onRun: () => run(false), label: o.label });
  const outWrap = el('div', { class: 'outwrap', 'aria-live': 'polite' });
  const needsInput = o.stdin !== undefined || /\binput\s*\(/.test(initial);
  const stdin = needsInput ? el('textarea', { 'aria-label': 'Program input, one answer per line', placeholder: 'one answer per line', spellcheck: 'false' }) : null;
  if (stdin) stdin.value = o.stdin || '';
  const runBtn = el('button', { type: 'button', class: 'run', text: '▶ Run', onclick: () => run(false), title: 'Run (Ctrl or Cmd + Enter)' });
  const stepBtn = el('button', { type: 'button', text: '👣 Step through', onclick: () => run(true), title: 'Run one line at a time and watch the variables' });
  const stopBtn = el('button', { type: 'button', class: 'stop', text: '■ Stop', style: 'display:none', onclick: () => PyRT.kill('stopped') });
  const checkBtn = mode === 'challenge' ? el('button', { type: 'button', class: 'primary', text: '✔ Check my answer', onclick: () => run(false, true) }) : null;
  const hintBtn = o.hint ? el('button', { type: 'button', class: 'small', text: '💡 Hint', onclick: () => { hintBox.style.display = hintBox.style.display === 'none' ? '' : 'none'; } }) : null;
  const solBtn = o.solution ? el('button', { type: 'button', class: 'small', text: 'Show solution', onclick: () => { const sh = solBox.style.display === 'none'; solBox.style.display = sh ? '' : 'none'; solBtn.textContent = sh ? 'Hide solution' : 'Show solution'; } }) : null;
  const resetBtn = el('button', { type: 'button', class: 'small', text: '↺ Reset', onclick: () => { ed.value = initial; outWrap.textContent = ''; } });
  const copyBtn = el('button', { type: 'button', class: 'small', text: 'Copy', onclick: async () => { try { await navigator.clipboard.writeText(ed.value); copyBtn.textContent = 'Copied'; setTimeout(() => copyBtn.textContent = 'Copy', 1200); } catch (e) { copyBtn.textContent = 'Press Ctrl+C'; } } });
  const hintBox = el('div', { class: 'note', style: 'display:none;margin:10px 16px 0', html: '💡 ' + (o.hint || '') });
  const solBox = el('div', { style: 'display:none;padding:10px 16px 0' }, el('div', { class: 'outlab', text: 'One possible solution' }), (() => { const e = Editor({ code: o.solution || '', readonly: true, label: 'Solution' }); return e.root; })());
  const head = el('header', {}, o.title ? el('h3', { text: o.title }) : null, el('div', { class: 'btns' }, runBtn, stepBtn, checkBtn, stopBtn, hintBtn, solBtn, resetBtn, copyBtn), o.desc ? el('p', { html: o.desc }) : null);
  const root = el('div', { class: 'card cell' }, head, ed.root, stdin ? el('div', { class: 'stdin' }, el('span', { text: 'Program input:' }), stdin) : null, el('div', { class: 'hintline', text: 'Click in the code and edit it freely. Ctrl/Cmd + Enter runs it.' }), hintBox, solBox, outWrap);
  let busy = false;
  const setBusy = b => { busy = b; stopBtn.style.display = b ? '' : 'none'; runBtn.disabled = stepBtn.disabled = b; if (checkBtn) checkBtn.disabled = b; };

  async function run(trace, check) {
    if (busy) return;
    setBusy(true); ed.markError(0); outWrap.textContent = '';
    const outLab = el('div', { class: 'outlab', text: 'Output' }), pre = el('pre', { class: 'out', 'aria-label': 'Program output' });
    if (PyRT.status === 'idle' || PyRT.status === 'bad') pre.textContent = 'Starting Python… (the first time downloads about 13 MB; it is cached after that)';
    outWrap.append(outLab, pre);
    let first = true;
    const r = await PyRT.run({
      code: ed.value, stdin: stdin ? stdin.value : '', trace, check: check ? o.check : null,
      onOut: (kind, text) => { if (first) { pre.textContent = ''; first = false; } if (!trace) { pre.append(document.createTextNode(text)); pre.scrollTop = pre.scrollHeight; } }
    });
    setBusy(false);
    if (first) pre.textContent = trace ? '' : '';
    if (r.failed) { outWrap.textContent = ''; outWrap.append(el('div', { class: 'badbox', text: r.failed === 'file' ? ENGINE_MSG.file : ENGINE_MSG.default + ' (' + r.failed + ')' })); return; }
    if (r.killed) {
      outWrap.append(el('div', { class: 'badbox', text: r.killed === 'timeout' ? 'Stopped: the program ran for more than ' + (trace ? 20 : 12) + ' seconds. Is there a loop that never ends, like  while True  without a break?' : 'Stopped. The program did not finish.' }));
      return;
    }
    if (trace) { pre.remove(); outLab.remove(); outWrap.append(el('div', { class: 'outlab', text: 'Step through your program' }), Stepper(ed.value, r)); }
    else if (!pre.textContent) { pre.textContent = r.ok ? '(the program printed nothing)' : ''; if (!r.ok) { pre.remove(); outLab.remove(); } }
    if (r.error) {
      const e = r.error; ed.markError(e.line);
      outWrap.append(el('div', { class: 'errbox', role: 'alert' },
        el('div', {}, el('b', { class: 't', text: e.type }), ' ' + (e.line ? `on line ${e.line}` : '') + ': ', el('span', { text: e.msg })),
        e.src ? el('pre', { text: e.src.trim() }) : null,
        e.hint ? el('div', { class: 'tip', text: '💡 ' + e.hint }) : null));
    }
    if (r.charts && r.charts.length) { const b = el('div'); outWrap.append(el('div', { class: 'outlab', text: 'Chart' }), b); r.charts.forEach(f => drawChart(b, f)); }
    if (r.draw) { const b = el('div'); outWrap.append(el('div', { class: 'outlab', text: 'Drawing' }), b); drawScene(b, r.draw); }
    if (r.vars && r.vars.length && r.ok && !trace) {
      outWrap.append(el('details', { class: 'vars', open: r.vars.length <= 8 ? true : null }, el('summary', { text: `Variables after the run (${r.vars.length})` }),
        el('table', {}, el('tr', {}, el('th', { text: 'name' }), el('th', { text: 'type' }), el('th', { text: 'value' })), r.vars.map(v => el('tr', {}, el('td', { text: v.n }), el('td', { text: v.ty }), el('td', { text: v.v }))))));
    }
    if (check) {
      if (!r.ok) outWrap.append(el('div', { class: 'badbox', text: 'Your code stopped with an error, so it cannot be checked yet. Fix the error above first.' }));
      else if (r.check && r.check.passed) { outWrap.append(el('div', { class: 'okbox', role: 'status', text: '✅ Challenge passed! Nice work.' })); o.onPass && o.onPass(); }
      else outWrap.append(el('div', { class: 'badbox', role: 'status', text: '❌ Not yet: ' + (r.check ? r.check.msg : 'no check ran.') }));
    }
    if (o.onRan) o.onRan(r);
  }
  return { root, ed, run, get busy() { return busy; } };
}

/* ================= lessons: registry, quiz, page ================= */
const teachable = () => Lessons.list.filter(l => l.cat !== 'tools');
function lessonNo(l) { return teachable().indexOf(l) + 1; }
function renderQuiz(l, onAll) {
  const card = el('section', { class: 'card quiz' }, el('h2', { text: 'Check your understanding' }));
  const solved = new Set();
  l.quiz.forEach(([q, opts, ans, why], qi) => {
    const fb = el('p', { class: 'fb', 'aria-live': 'polite' });
    const box = el('div', { class: 'opts' });
    opts.forEach((t, i) => box.append(el('button', {
      type: 'button', text: t,
      onclick: e => {
        [...box.children].forEach(b => b.classList.remove('right', 'wrong'));
        const ok = i === ans; e.currentTarget.classList.add(ok ? 'right' : 'wrong');
        fb.textContent = ok ? 'Correct! ' + why : 'Not quite. Think about it and try another answer.';
        if (ok) solved.add(qi); else solved.delete(qi);
        if (solved.size === l.quiz.length) onAll();
      }
    })));
    card.append(el('div', { class: 'q' }, el('p', { text: `${qi + 1}. ${q}` }), box, fb));
  });
  return card;
}
function markDone(id, val) {
  if (val) Store.data.done[id] = 1; else delete Store.data.done[id];
  Store.save(); updateProgress();
  const b = $('#doneBtn'); if (b && b.dataset.id === id) { b.textContent = val ? 'Completed - click to undo' : 'Mark lesson complete'; b.className = val ? 'on' : 'primary'; }
}
function renderLesson(view, l) {
  const cat = CATS[l.cat];
  view.append(el('header', { class: 'hero' }, el('span', { class: 'chip', html: `<i style="background:var(${cat[1]})"></i>${cat[0]} · Lesson ${lessonNo(l)}` }), el('h1', { html: `<span class="grad">${esc(l.title)}</span>` }), el('p', { class: 'lede', text: l.sub })));
  view.append(el('div', { class: 'cols' },
    el('section', { class: 'card' }, el('h2', { text: 'The big idea' }), el('div', { html: l.idea })),
    el('section', { class: 'card analogy' }, el('h2', { text: 'Real-life analogy' }), el('div', { html: l.analogy }))));
  view.append(el('div', { class: 'cols' },
    el('section', { class: 'card' }, el('h2', { text: 'How it works' }), el('ol', { class: 'steps' }, l.steps.map(s => el('li', { html: s })))),
    el('section', { class: 'card' }, el('h2', { text: 'Remember' }), el('div', { class: 'formula', text: l.remember[0] }), el('div', { html: l.remember[1] }))));
  view.append(el('h2', { style: 'margin:4px 2px 10px', text: 'Try it live' }));
  l.cells.forEach(c => view.append(Cell({ ...c }).root));
  if (l.reading) view.append(el('section', { class: 'card', style: 'margin-bottom:18px' }, el('h2', { text: 'Reading the output' }), el('div', { html: l.reading })));
  const ch = l.challenge;
  const finish = () => { if ((!ch || Store.data.chal[l.id]) && !Store.data.done[l.id]) markDone(l.id, true); };
  if (ch) {
    const cell = Cell({ mode: 'challenge', code: ch.starter, check: ch.check, hint: ch.hint, solution: ch.solution, stdin: ch.stdin, label: 'Challenge code editor', onPass: () => { Store.data.chal[l.id] = 1; Store.save(); finish(); } });
    view.append(el('section', { class: 'challenge' }, el('div', { class: 'chead' }, el('span', { class: 'chip', html: '<i style="background:var(--warn)"></i>Your turn' }), el('h2', { text: 'Challenge' }), el('div', { html: ch.prompt })), cell.root));
  }
  view.append(el('div', { class: 'cols' },
    el('section', { class: 'card when' }, el('h3', { text: 'Where you will use it' }), el('p', { html: l.use })),
    el('section', { class: 'card pros' }, el('h3', { text: 'Good habits' }), el('ul', { class: 'list' }, l.good.map(t => el('li', { html: t })))),
    el('section', { class: 'card cons' }, el('h3', { text: 'Watch out' }), el('ul', { class: 'list' }, l.watch.map(t => el('li', { html: t }))))));
  view.append(renderQuiz(l, finish));
  const list = teachable(), i = list.indexOf(l), done = !!Store.data.done[l.id];
  view.append(el('div', { class: 'pager' },
    i > 0 ? el('a', { class: 'btn', href: '#/' + list[i - 1].id, text: '← ' + list[i - 1].title }) : el('span'),
    el('button', { id: 'doneBtn', 'data-id': l.id, type: 'button', class: done ? 'on' : 'primary', text: done ? 'Completed - click to undo' : 'Mark lesson complete', onclick: () => markDone(l.id, !Store.data.done[l.id]) }),
    i < list.length - 1 ? el('a', { class: 'btn primary', href: '#/' + list[i + 1].id, text: list[i + 1].title + ' →' }) : el('a', { class: 'btn primary', href: '#/home', text: 'Back to home' })));
}

/* ================= tool pages ================= */
const hero = (view, chip, title, text) => view.append(el('header', { class: 'hero' }, el('span', { class: 'chip', text: chip }), el('h1', { html: `<span class="grad">${esc(title)}</span>` }), text ? el('p', { class: 'lede', text }) : null));

const PAGES = {
  home(view) {
    const list = teachable(), n = list.filter(l => Store.data.done[l.id]).length;
    view.append(el('header', { class: 'big' }, el('span', { class: 'chip', text: 'Free · runs real Python in your browser' }),
      el('h1', { html: 'Learn Python by <span class="grad">running real code</span>' }),
      el('p', { class: 'lede', text: `${list.length} short lessons from your first print() to small AI programs. Every example is editable and runs instantly. No installs, no sign-up.` }),
      el('div', { class: 'tools-row' }, el('a', { class: 'btn primary', href: '#/' + (list.find(l => !Store.data.done[l.id]) || list[0]).id, text: n ? 'Continue learning →' : 'Start lesson 1 →' }), el('a', { class: 'btn', href: '#/sandbox', text: 'Open the free sandbox' }), el('a', { class: 'btn', href: '#/errors', text: 'Errors decoded' }))));
    view.append(el('div', { class: 'cols' },
      el('section', { class: 'card' }, el('h3', { text: '▶ Run real Python' }), el('p', { text: 'The real Python language runs inside your browser tab, on your device. Nothing you type is sent anywhere.' })),
      el('section', { class: 'card' }, el('h3', { text: '👣 Step through your code' }), el('p', { text: 'Run a program one line at a time and watch every variable change, just like a debugger.' })),
      el('section', { class: 'card' }, el('h3', { text: '🎨 Draw and chart' }), el('p', { text: 'Use turtle to draw shapes and a tiny chart module to plot data, all on the page.' })),
      el('section', { class: 'card' }, el('h3', { text: '✅ Challenges that check themselves' }), el('p', { text: 'Every lesson ends with a challenge. Your code is tested and you get a hint if it is not right yet.' }))));
    for (const key of Object.keys(CATS).filter(k => k !== 'tools')) {
      const items = list.filter(l => l.cat === key); if (!items.length) continue;
      view.append(el('h2', { html: `<span class="chip" style="margin:0"><i style="background:var(${CATS[key][1]})"></i>${CATS[key][0]}</span>` }));
      view.append(el('div', { class: 'tiles' }, items.map(l => el('a', { class: 'tile' + (Store.data.done[l.id] ? ' done' : ''), href: '#/' + l.id, style: `--tc:var(${CATS[key][1]})` }, el('b', { text: `${lessonNo(l)}. ${l.title}` }), el('small', { text: l.sub })))));
    }
    view.append(el('p', { class: 'hint', style: 'margin-top:14px', text: 'Built to go with the Python Simplified guide. Python runs through Pyodide (WebAssembly).' }));
  },
  sandbox(view) {
    hero(view, 'Study tool', 'Sandbox', 'A blank page to try anything. Your code is saved in this browser.');
    const saved = Store.data.scratch || 'print("Hello from the sandbox!")\n\nfor n in range(1, 6):\n    print(n, "squared is", n * n)\n';
    const cell = Cell({ code: saved, title: 'Your scratch program', onRan: () => { Store.data.scratch = cell.ed.value; Store.save(); }, stdin: '' });
    cell.ed.ta.addEventListener('input', () => { Store.data.scratch = cell.ed.value; Store.save(); });
    const examples = [['Pick an example…', ''], ['Draw a spiral', 'import turtle\nturtle.speed(0)\nfor i in range(60):\n    turtle.color("blue" if i % 2 else "orange")\n    turtle.forward(i * 5)\n    turtle.left(91)\n'],
      ['Plot squares', 'import chart\nxs = list(range(1, 11))\nchart.line(xs, [x * x for x in xs], label="x squared")\nchart.show(title="Squares", xlabel="x", ylabel="x*x")\n'],
      ['Ask for a name', 'name = input("What is your name? ")\nprint("Nice to meet you,", name + "!")\n'],
      ['Fibonacci numbers', 'a, b = 0, 1\nfor _ in range(10):\n    print(a)\n    a, b = b, a + b\n']];
    const sel = el('select', { 'aria-label': 'Load an example', onchange: e => { if (e.target.value) { cell.ed.value = e.target.value; Store.data.scratch = e.target.value; Store.save(); e.target.selectedIndex = 0; } } }, examples.map(([t, v]) => el('option', { value: v, text: t })));
    const dl = el('button', { type: 'button', text: 'Download .py', onclick: () => { const a = el('a', { href: URL.createObjectURL(new Blob([cell.ed.value], { type: 'text/x-python' })), download: 'my_program.py' }); document.body.append(a); a.click(); a.remove(); } });
    const up = el('input', { type: 'file', accept: '.py,text/plain', style: 'display:none', onchange: async e => { const f = e.target.files[0]; if (f) { cell.ed.value = await f.text(); Store.data.scratch = cell.ed.value; Store.save(); } } });
    view.append(el('div', { class: 'tools-row' }, el('div', { style: 'min-width:220px' }, sel), dl, el('button', { type: 'button', text: 'Open a .py file', onclick: () => up.click() }), up), cell.root,
      el('section', { class: 'card' }, el('h3', { text: 'What is available here' }), el('ul', { class: 'list' },
        el('li', { html: 'The whole Python standard library: <span class="mono">math, random, datetime, json, collections, re, statistics</span> and more.' }),
        el('li', { html: '<span class="mono">turtle</span> for drawing and <span class="mono">chart</span> for bar, line, scatter and histogram charts.' }),
        el('li', { html: '<span class="mono">input()</span> reads from the "Program input" box, one answer per line.' }),
        el('li', { html: 'Files work, but live only in memory: they are gone when you reload the page. No internet access or extra libraries like numpy.' }))));
  },
  errors(view) {
    hero(view, 'Study tool', 'Errors decoded', 'Every programmer sees these messages. Run each broken program, read the message, then fix it.');
    ERRORS.forEach(([name, code, why, fix]) => {
      view.append(el('div', { class: 'err-ex' }, el('h2', { text: name }), el('p', { class: 'lede', style: 'font-size:15px;margin:0 0 8px', html: why }), Cell({ code, title: 'Run it to see the error', desc: '<b>The fix:</b> ' + fix }).root));
    });
  },
  cheatsheet(view) {
    hero(view, 'Study tool', 'Cheat sheet', 'The Python you have learned, on one page. Click Run on any example.');
    CHEAT.forEach(([t, code]) => view.append(Cell({ code, title: t }).root));
  },
  glossary(view) {
    hero(view, 'Study tool', 'Glossary', 'Short, plain definitions of the words used in these lessons.');
    view.append(el('dl', { class: 'gl' }, GLOSSARY.map(([t, d]) => el('div', {}, el('dt', { text: t }), el('dd', { text: d })))));
  }
};
for (const [id, title, sub] of [['home', 'Home', ''], ['sandbox', 'Sandbox', 'A blank page to try anything'], ['errors', 'Errors decoded', 'Read the messages, fix the bugs'], ['cheatsheet', 'Cheat sheet', 'Python on one page'], ['glossary', 'Glossary', 'Plain-English definitions']])
  Lessons.add({ id, cat: 'tools', title, sub, page: PAGES[id] });

/* ================= sidebar, router, theme ================= */
function buildNav(filter = '') {
  const nav = $('#nav'); nav.textContent = '';
  const q = filter.trim().toLowerCase(), cur = currentId();
  let hits = 0;
  for (const key of ['tools'].concat(Object.keys(CATS).filter(k => k !== 'tools'))) {
    const items = Lessons.list.filter(l => l.cat === key && (!q || (l.title + ' ' + l.sub + ' ' + (l.tags || '') + ' ' + CATS[key][0]).toLowerCase().includes(q)));
    if (!items.length) continue;
    nav.append(el('h4', { html: `<i style="background:var(${CATS[key][1]})"></i>${CATS[key][0]}` }));
    for (const l of items) {
      hits++;
      const cls = (l.id === cur ? 'on ' : '') + (Store.data.done[l.id] ? 'done' : Store.data.seen[l.id] ? 'seen' : '');
      nav.append(el('a', { href: '#/' + l.id, class: cls, 'aria-current': l.id === cur ? 'page' : null }, el('span', { text: l.cat === 'tools' ? l.title : `${lessonNo(l)}. ${l.title}` }), l.cat !== 'tools' ? el('span', { class: 'tick', 'aria-label': Store.data.done[l.id] ? 'completed' : '' }) : null));
    }
  }
  if (!hits) nav.append(el('p', { class: 'hint', style: 'padding:14px', text: 'No lessons match that search.' }));
}
function updateProgress() {
  const list = teachable(), n = list.filter(l => Store.data.done[l.id]).length;
  $('#progText').textContent = `${n} of ${list.length} lessons completed`;
  $('#progBar').style.width = (100 * n / list.length) + '%';
  const top = $('#nav').scrollTop; buildNav($('#search').value); $('#nav').scrollTop = top;
}
const currentId = () => { const h = (location.hash || '').replace(/^#\/?/, ''); return Lessons.byId[h] ? h : 'home'; };
function route() {
  if (PyRT.job) PyRT.kill('stopped');
  const id = currentId(), l = Lessons.byId[id], view = $('#view');
  view.textContent = '';
  document.body.classList.remove('menu');
  if (l.cat !== 'tools') { Store.data.seen[id] = 1; Store.save(); }
  try { if (l.page) l.page(view); else renderLesson(view, l); }
  catch (err) { console.error(err); view.append(el('p', { class: 'note', text: 'This page hit an error: ' + err.message })); }
  document.title = (id === 'home' ? '' : l.title + ' - ') + 'Python Playground';
  updateProgress(); window.scrollTo(0, 0); view.focus({ preventScroll: true });
}
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  $('#themeBtn').textContent = t === 'dark' ? 'Light theme' : 'Dark theme';
  Theme.refresh();
  document.querySelectorAll('canvas').forEach(c => c._repaint && c._repaint());
}
function boot() {
  Store.load();
  setTheme(Store.data.theme === 'light' ? 'light' : 'dark');
  $('#themeBtn').addEventListener('click', () => { const t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; Store.data.theme = t; Store.save(); setTheme(t); });
  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu'));
  $('#scrim').addEventListener('click', () => document.body.classList.remove('menu'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('menu'); });
  $('#search').addEventListener('input', e => buildNav(e.target.value));
  $('#search').addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $('#nav a'); if (a) location.hash = a.getAttribute('href'); } });
  $('#nav').addEventListener('click', () => document.body.classList.remove('menu'));
  window.addEventListener('hashchange', route);
  const chip = $('#pyStatus');
  const label = { idle: 'Python: starts when you run code', loading: 'Python: loading…', ready: 'Python: ready', running: 'Python: running…', bad: 'Python: could not start' };
  PyRT.listeners.add(s => { chip.className = 'py-chip ' + s; chip.querySelector('span').textContent = label[s] + (s === 'ready' && PyRT.version ? ' ' + PyRT.version : ''); });
  document.addEventListener('focusin', e => { if (e.target.matches && e.target.matches('.ta textarea') && PyRT.status === 'idle') PyRT.start().catch(() => { }); });
  route();
}
document.addEventListener('DOMContentLoaded', boot);
