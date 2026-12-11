/* =========================================================
   TKTR® · "12 E ACABOU." · vídeo promocional 9:16
   1080×1920 · 30 fps · 50 s · trilha 140 BPM
   Tudo (imagem e som) sai do mesmo relógio, então os cortes
   caem no beat por construção.
   ========================================================= */
'use strict';

/* ---------- CONFIG (troque pela barra de endereço: ?url=…&insta=…&drop=…) ---------- */
const Q = new URLSearchParams(location.search);
const CFG = {
  url: Q.get('url') || '[URL DO SITE]',
  insta: Q.get('insta') || '[@INSTAGRAM]',
  drop: Q.get('drop') || '[DATA DO DROP]',
  text: Q.get('text') !== '0',
  caps: Q.get('legenda') === '1',   // ?legenda=1 liga as legendas de baixo
};

const W = 1080, H = 1920, FPS = 30, DUR = 50, BPM = 140, B = 60 / BPM;
const b = n => n * B;                       // beats -> segundos
const T_SIL = b(102), TC = T_SIL + 0.3;     // 0,3 s de silêncio antes do fechamento
const RED = '#d81920', WHITE = '#f2efe8', BLACK = '#070707';

/* ---------- utilidades ---------- */
const clamp = (v, a = 0, z = 1) => Math.min(z, Math.max(a, v));
const lerp = (a, z, t) => a + (z - a) * t;
const eOut = t => 1 - Math.pow(1 - clamp(t), 3);
const eIn = t => Math.pow(clamp(t), 3);
const eExpo = t => { t = clamp(t); return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); };
const eBack = t => { t = clamp(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function rnd(seed) { let s = seed >>> 0; return () => { s += 0x6D2B79F5; let x = s; x = Math.imul(x ^ x >>> 15, x | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function mk(w, h) { const el = document.createElement('canvas'); el.width = w; el.height = h; const ctx = el.getContext('2d'); return { el, ctx }; }

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
ctx.imageSmoothingQuality = 'high';
const LA = mk(W, H), LB = mk(W, H), G = mk(W, H), GR = mk(W, H), GC = mk(W, H);
let FRAME = 0;

/* ---------- linha do tempo (compartilhada por imagem e som) ---------- */
const COUNT = [[0, 12], [b(8), 11], [b(16), 10], [b(20), 9], [b(68), 8], [b(88), 7], [b(90), 5], [b(92), 3], [b(94), 1], [b(98), 0]];
const countAt = t => { let v = 12, at = 0; for (const [x, n] of COUNT) if (t >= x) { v = n; at = x; } return { v, at }; };

const STEPS = [
  { s: 36, n: 1, label: 'ENTRE NO SITE', model: 'ur-fence' },
  { s: 42, n: 2, label: 'ESCOLHA O SEU MODELO', model: 'samurai-3' },
  { s: 48, n: 3, label: 'ESCOLHA O TAMANHO', model: 'samurai-2' },
  { s: 54, n: 4, label: 'CONFIRA O ESTOQUE', model: 'ed-lowangle' },
  { s: 60, n: 5, label: 'FINALIZE', model: 'ed-group', pb: 6 },
];
const TAP = { 1: 1.0, 2: 1.0, 4: 1.2 };     // segundos após o início do passo
const NOTIF5 = 1.7;
const TYPE_T0 = 0.12, TYPE_D = 0.7;

const CAPS = [
  [b(1), b(4), 'Doze. Só doze.'],
  [b(10.5), b(16), 'Isso aqui não é só roupa.'],
  [b(16), b(20), 'É TKTR.'],
  [b(20), b(27.6), 'Cada modelo sai com apenas doze peças.'],
  [b(28), b(31.8), 'Acabou? Acabou.'],
  [b(32), b(36), 'Não tem reposição.'],
  [b(36), b(42), 'Entra no site,'],
  [b(42), b(48), 'escolhe o modelo,'],
  [b(48), b(54), 'escolhe o tamanho,'],
  [b(54), b(60), 'confere quantas ainda restam…'],
  [b(60), b(68), 'e finaliza. Simples assim.'],
  [b(68), b(72), 'Caimento largo.'],
  [b(72), b(76.5), 'Acabamento pesado.'],
  [b(76.5), b(80), 'Feito diferente.'],
  [b(98), T_SIL, 'Vacilou? Já era.'],
  [TC + 0.15, TC + 2.3, 'Garanta a sua antes que acabe.'],
  [TC + 2.3, DUR, 'TKTR. Vista sua identidade.'],
];

const GLITCH = [[0, b(1), .7], [b(8) - .05, b(8) + .1, .9], [b(20) - .04, b(20) + .08, .6], [b(36) - .05, b(36) + .1, .8],
  [b(68) - .04, b(68) + .08, .5], [b(98) - .05, b(98) + .14, 1], [TC - .01, TC + .1, .8]];
for (let k = 0; k < 10; k++) GLITCH.push([b(88 + k), b(88 + k) + .07, .55]);
const FLASH = [[b(1), .55], [b(10), 1], [b(98), 1], [TC, 1], [TC + b(8), .7]];
for (let k = 0; k < 4; k++) FLASH.push([b(96 + k * .5), .45]);
const SHAKE = [[b(1), 38], [b(10), 32], [b(98), 46], [TC, 34], [TC + b(8), 24]];
for (const [x] of COUNT.slice(1)) SHAKE.push([x, 10]);
for (let k = 0; k < 10; k++) SHAKE.push([b(88 + k), 14]);
const LEAK = [b(8), b(20), b(36), b(68), b(88), TC];

/* ---------- assets ---------- */
const IMGS = ['samurai-1', 'samurai-2', 'samurai-3', 'samurai-4', 'samurai-5', 'samurai-6', 'ed-hero', 'ed-group', 'ed-sleeve',
  'ed-flatlay', 'ed-lowangle', 'ed-sit', 'ur-fence', 'ur-back', 'ur-flat', 'ur-tag', 'ur-hangtag', 'ur-white', 'ur-closeup', 'ur-rack'];
const CLIPS = { a: 44, b: 40, c: 32 };
const IMG = {}, CLIP = {};
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(src); i.src = src; });

async function loadAssets() {
  await Promise.all(IMGS.map(async n => { IMG[n] = await loadImg(`../assets/img/${n}.jpg`); }));
  IMG.logo = await loadImg('../a_clean_isolated_logo_graphic_on_a_transparent_bac.png').catch(() => loadImg('../assets/img/logo.png'));
  for (const [k, n] of Object.entries(CLIPS)) {
    CLIP[k] = await Promise.all(Array.from({ length: n }, (_, i) => loadImg(`build/clips/${k}/${String(i + 1).padStart(3, '0')}.jpg`)));
  }
  await Promise.all(['400 100px Anton', '700 40px "JetBrains Mono"', '700 40px "Space Grotesk"', '900 40px "Noto Serif JP"']
    .map(f => document.fonts.load(f, 'ÇÃÉÍÓÚÂÊÔÀçãéíóúâêôà12戦')));
  buildTextures();
}

/* ---------- texturas geradas ---------- */
let CONC, VIG, GRAIN = [], GRUNGE;
const BLUR = {};
function buildTextures() {
  // concreto
  const c1 = mk(540, 960), c = c1.ctx, r = rnd(42);
  c.fillStyle = '#191918'; c.fillRect(0, 0, 540, 960);
  for (let i = 0; i < 1800; i++) { c.globalAlpha = .03 + r() * .05; c.fillStyle = r() < .5 ? '#000' : '#3b3b39'; c.beginPath(); c.arc(r() * 540, r() * 960, 3 + r() * 45, 0, 7); c.fill(); }
  for (let i = 0; i < 9000; i++) { c.globalAlpha = .2 + r() * .4; c.fillStyle = r() < .5 ? '#090909' : '#4a4a47'; c.fillRect(r() * 540, r() * 960, 1, 1); }
  c.strokeStyle = '#050505'; c.lineWidth = .8;
  for (let k = 0; k < 7; k++) { c.globalAlpha = .5; c.beginPath(); let x = r() * 540, y = r() * 960; c.moveTo(x, y); for (let s = 0; s < 30; s++) { x += (r() - .5) * 26; y += (r() - .3) * 22; c.lineTo(x, y); } c.stroke(); }
  c.globalAlpha = 1; CONC = c1.el;
  // vinheta
  const v = mk(W, H); const g = v.ctx.createRadialGradient(W / 2, H * .46, H * .2, W / 2, H * .5, H * .78);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); v.ctx.fillStyle = g; v.ctx.fillRect(0, 0, W, H); VIG = v.el;
  // grão 35 mm
  for (let k = 0; k < 4; k++) {
    const n = mk(360, 640), id = n.ctx.createImageData(360, 640), rr = rnd(100 + k);
    for (let i = 0; i < id.data.length; i += 4) { const g2 = 128 + (rr() - .5) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = g2; id.data[i + 3] = 255; }
    n.ctx.putImageData(id, 0, 0); GRAIN.push(n.el);
  }
  // máscara grunge (furos para carimbos e números)
  const gm = mk(1024, 1024), gr = rnd(7);
  for (let i = 0; i < 2600; i++) { gm.ctx.globalAlpha = .25 + gr() * .75; gm.ctx.beginPath(); gm.ctx.arc(gr() * 1024, gr() * 1024, .6 + Math.pow(gr(), 4) * 9, 0, 7); gm.ctx.fill(); }
  for (let i = 0; i < 60; i++) { gm.ctx.globalAlpha = .35; gm.ctx.fillRect(gr() * 1024, gr() * 1024, 30 + gr() * 160, 1 + gr() * 2.5); }
  GRUNGE = gm.el;
}
function blurBG(key, img) {
  if (BLUR[key]) return BLUR[key];
  const m = mk(216, 384); m.ctx.filter = 'blur(7px) brightness(.42) saturate(.75)';
  const s = Math.max(216 / img.width, 384 / img.height) * 1.15;
  m.ctx.drawImage(img, (216 - img.width * s) / 2, (384 - img.height * s) / 2, img.width * s, img.height * s);
  return (BLUR[key] = m.el);
}

/* ---------- primitivas de desenho ---------- */
function concrete(c, a = 1) {
  c.save(); c.globalAlpha = a; c.drawImage(CONC, 0, 0, W, H); c.restore();
}
function redGlow(c, x = W / 2, y = H * .45, r = 900, a = .22) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(216,25,32,${a})`); g.addColorStop(1, 'rgba(216,25,32,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function rrect(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }

/** Foto na tela: cobre a tela se não precisar ampliar demais; senão vira quadro sobre fundo desfocado. */
function shot(c, name, o = {}) {
  const img = typeof name === 'string' ? IMG[name] : name;
  const key = o.key || name;
  const { z = 1, fx = .5, fy = .5, dx = 0, dy = 0, rot = 0, cy = H / 2, gray = 0, dark = 0, maxUp = 2.7 } = o;
  c.drawImage(blurBG(key, img), 0, 0, W, H);
  const cov = Math.max(W / img.width, H / img.height);
  let dw, dh, framed = false;
  if (cov <= maxUp * 1.18) { dw = img.width * cov; dh = img.height * cov; }
  else { dw = Math.min(W * 1.06, img.width * maxUp); dh = dw * img.height / img.width; framed = true; }
  dw *= z; dh *= z;
  const ox = (.5 - fx) * Math.max(0, dw - W), oy = (.5 - fy) * Math.max(0, dh - H);
  c.save();
  c.translate(W / 2 + dx + ox, (framed ? cy : H / 2) + dy + oy); c.rotate(rot);
  if (gray) c.filter = `grayscale(${gray})`;
  if (framed) { c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 60; }
  c.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  c.restore();
  if (dark) { c.fillStyle = `rgba(0,0,0,${dark})`; c.fillRect(0, 0, W, H); }
}
/** Quadro de vídeo 16:9 cortado para 9:16. */
function clipShot(c, k, f, o = {}) {
  const fr = CLIP[k][clamp(Math.floor(f), 0, CLIP[k].length - 1)];
  const { z = 1, fx = .5, dark = 0, gray = 0 } = o;
  const s = H / fr.height * z, dw = fr.width * s, dh = fr.height * s;
  const x = W / 2 - dw / 2 + (.5 - fx) * (dw - W);
  c.save(); if (gray) c.filter = `grayscale(${gray})`;
  c.drawImage(fr, x, H / 2 - dh / 2, dw, dh); c.restore();
  if (dark) { c.fillStyle = `rgba(0,0,0,${dark})`; c.fillRect(0, 0, W, H); }
}
function coverRect(c, img, x, y, w, h, z = 1, fx = .5, fy = .5) {
  const s = Math.max(w / img.width, h / img.height) * z, dw = img.width * s, dh = img.height * s;
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.drawImage(img, x - (dw - w) * fx, y - (dh - h) * fy, dw, dh); c.restore();
}
const SHINE = mk(1200, 500);
/** faixa de luz atravessando o logo (p de 0 a 1) */
function logoShine(c, cx, cy, w, p) {
  if (p <= 0 || p >= 1) return;
  const L = IMG.logo, h = w * L.height / L.width, S = SHINE.ctx;
  S.clearRect(0, 0, 1200, 500); S.globalCompositeOperation = 'source-over';
  S.drawImage(L, 0, 0, w, h);
  S.globalCompositeOperation = 'source-in';
  const x = lerp(-w * .4, w * 1.4, eOut(p)), g = S.createLinearGradient(x - 160, 0, x + 160, h * .35);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  S.fillStyle = g; S.fillRect(0, 0, w, h);
  c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(SHINE.el, 0, 0, w, h, cx - w / 2, cy - h / 2, w, h); c.restore();
}
function logo(c, cx, cy, w, a = 1) {
  const L = IMG.logo, h = w * L.height / L.width;
  c.save(); c.globalAlpha = a; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 50;
  c.drawImage(L, cx - w / 2, cy - h / 2, w, h); c.restore();
}

/** Pincelada de spray/marcador vermelho (determinística). */
function brush(c, pts, { w = 40, p = 1, seed = 3, color = RED, alpha = 1, dens = 1 } = {}) {
  if (p <= 0) return;
  const r = rnd(seed), seg = []; let L = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], l = Math.hypot(dx, dy);
    seg.push([pts[i - 1], dx, dy, l, L]); L += l;
  }
  const at = d => { const s = seg.find(q => d >= q[4] && d <= q[4] + q[3]) || seg[seg.length - 1]; const u = (d - s[4]) / s[3]; return [s[0][0] + s[1] * u, s[0][1] + s[2] * u, -s[2] / s[3], s[1] / s[3], Math.atan2(s[2], s[1])]; };
  const N = Math.floor(L / 3.4 * dens), lim = L * clamp(p);
  c.save(); c.fillStyle = color;
  for (let k = 0; k < N; k++) {
    const d = r() * L, a = r(), bb = r(), cc = r(), dd = r();
    if (d > lim) continue;
    const [px, py, nx, ny, ang] = at(d);
    const off = (a - .5) * w * (.85 + .3 * Math.sin(d * .021)), rad = 2 + bb * w * .2;
    c.globalAlpha = alpha * (.3 + cc * .7);
    c.beginPath(); c.ellipse(px + nx * off, py + ny * off, rad * 1.7, rad * .65, ang + (dd - .5) * .6, 0, 7); c.fill();
  }
  // núcleo
  c.globalAlpha = alpha * .92; c.strokeStyle = color; c.lineWidth = w * .5; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  let acc = 0;
  for (const s of seg) { if (acc + s[3] <= lim) { c.lineTo(s[0][0] + s[1], s[0][1] + s[2]); acc += s[3]; } else { const u = (lim - acc) / s[3]; c.lineTo(s[0][0] + s[1] * u, s[0][1] + s[2] * u); break; } }
  c.stroke();
  // respingos
  for (let k = 0; k < N / 10; k++) { const d = r() * L, a = r(), bb = r(); if (d > lim) continue; const [px, py, nx, ny] = at(d); c.globalAlpha = alpha * .6; c.beginPath(); c.arc(px + nx * (a - .5) * w * 2.6, py + ny * (a - .5) * w * 2.6, 1 + bb * 3, 0, 7); c.fill(); }
  c.restore();
}

/** Tipografia cinética: letras entram em cascata; somem em corte seco. */
function txt(c, str, x, y, size, o = {}) {
  if (!CFG.text && !o.force) return null;
  const { lt = 9, font = 'Anton', weight = '400', color = WHITE, align = 'center', track = .012, stagger = .026, dur = .16, maxW = 900, alpha = 1, shadow = true } = o;
  if (lt < 0) return null;
  let s = size, chars = [...str];
  const meas = () => { c.font = `${weight} ${s}px ${font}`; const ws = chars.map(ch => c.measureText(ch).width + track * s); return [ws, ws.reduce((a, v) => a + v, 0) - track * s]; };
  let [ws, tw] = meas();
  if (tw > maxW) { s = s * maxW / tw; [ws, tw] = meas(); }
  let x0 = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
  const left = x0;
  c.save(); c.fillStyle = color; c.textBaseline = 'alphabetic';
  if (shadow) { c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = s * .14; c.shadowOffsetY = s * .03; }
  chars.forEach((ch, i) => {
    const p = eOut((lt - i * stagger) / dur);
    if (p > 0) { c.globalAlpha = alpha * p; c.fillText(ch, x0, y + (1 - p) * s * .42); }
    x0 += ws[i];
  });
  c.restore();
  return { x: left, w: tw, s };
}
/** Texto com traço vermelho riscado atrás. */
function tagLine(c, str, x, y, size, lt, o = {}) {
  if (!CFG.text || lt < 0) return;
  c.save(); c.font = `400 ${size}px Anton`; const tw = Math.min(o.maxW || 900, c.measureText(str).width); c.restore();
  brush(c, [[x - tw / 2 - 30, y - size * .28 + 6], [x + tw / 2 + 30, y - size * .36]], { w: size * .62, p: eOut(lt / .25), seed: o.seed || 9, alpha: .95 });
  txt(c, str, x, y, size, { lt: lt - .05, ...o });
}

const stampCache = {};
function stampCanvas(str, size, color) {
  const k = str + size + color; if (stampCache[k]) return stampCache[k];
  const t = mk(10, 10); t.ctx.font = `400 ${size}px Anton`; const tw = t.ctx.measureText(str).width;
  const pad = size * .32, w = Math.ceil(tw + pad * 2), h = Math.ceil(size * 1.25 + pad);
  const m = mk(w + 20, h + 20), c = m.ctx;
  c.translate(10, 10); c.strokeStyle = color; c.fillStyle = color;
  c.lineWidth = size * .07; rrect(c, 0, 0, w, h, size * .08); c.stroke();
  c.lineWidth = size * .025; rrect(c, size * .09, size * .09, w - size * .18, h - size * .18, size * .05); c.stroke();
  c.font = `400 ${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, w / 2, h / 2 + size * .04);
  c.globalCompositeOperation = 'destination-out'; c.drawImage(GRUNGE, 0, 0, Math.max(w, h) + 20, Math.max(w, h) + 20);
  return (stampCache[k] = m.el);
}
function stamp(c, str, x, y, size, lt, { rot = -.12, color = RED, force = false } = {}) {
  if ((!CFG.text && !force) || lt < 0) return;
  const s = stampCanvas(str, size, color), k = lerp(2.3, 1, eOut(lt / .12));
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.globalAlpha = clamp(lt / .05);
  c.drawImage(s, -s.width / 2, -s.height / 2); c.restore();
}
const numCache = {};
function bigNum(c, str, x, y, size, color = RED) {
  const k = str + color;
  if (!numCache[k]) {
    const t = mk(10, 10); t.ctx.font = '400 700px Anton'; const tw = t.ctx.measureText(str).width;
    const m = mk(Math.ceil(tw + 80), 860); m.ctx.font = '400 700px Anton'; m.ctx.fillStyle = color; m.ctx.textAlign = 'center'; m.ctx.textBaseline = 'middle';
    m.ctx.fillText(str, m.el.width / 2, 450);
    m.ctx.globalCompositeOperation = 'destination-out'; m.ctx.globalAlpha = .8; m.ctx.drawImage(GRUNGE, 0, 0, 1100, 1100);
    numCache[k] = m.el;
  }
  const im = numCache[k], s = size / 700;
  c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 40;
  c.drawImage(im, x - im.width * s / 2, y - im.height * s / 2, im.width * s, im.height * s); c.restore();
}
/** Fita adesiva com microlegenda em minúsculas. */
function tape(c, str, x, y, size, lt, rot = -.04) {
  if (!CFG.text || lt < 0) return;
  const p = eBack(lt / .22);
  c.save(); c.font = `700 ${size}px "Space Grotesk"`; const tw = c.measureText(str).width;
  c.translate(x, y); c.rotate(rot); c.scale(p, p);
  const w = tw + size * 1.2, h = size * 1.55, r = rnd(str.length * 13);
  c.fillStyle = 'rgba(242,239,232,.95)'; c.beginPath(); c.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 6; i++) c.lineTo(-w / 2 + w * i / 6, -h / 2 + (r() - .5) * 5);
  for (let i = 0; i <= 5; i++) c.lineTo(w / 2 + (r() - .5) * 8, -h / 2 + h * i / 5);
  for (let i = 6; i >= 0; i--) c.lineTo(-w / 2 + w * i / 6, h / 2 + (r() - .5) * 5);
  for (let i = 5; i >= 0; i--) c.lineTo(-w / 2 + (r() - .5) * 8, -h / 2 + h * i / 5);
  c.fill(); c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, 0, size * .04);
  c.restore();
}
/** Seta desenhada à mão. */
function handArrow(c, a, z, p, seed = 5) {
  if (!CFG.text || p <= 0) return;
  const mx = (a[0] + z[0]) / 2 + (z[1] - a[1]) * .25, my = (a[1] + z[1]) / 2 - (z[0] - a[0]) * .25;
  const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24, v = 1 - u; pts.push([v * v * a[0] + 2 * v * u * mx + u * u * z[0], v * v * a[1] + 2 * v * u * my + u * u * z[1]]); }
  brush(c, pts, { w: 13, p: eOut(p), seed, color: RED, dens: 1.6 });
  if (p >= .85) {
    const [x1, y1] = pts[22], [x2, y2] = pts[24], ang = Math.atan2(y2 - y1, x2 - x1);
    const hp = eOut((p - .85) / .15);
    for (const s of [-1, 1]) brush(c, [[x2, y2], [x2 - Math.cos(ang + s * .55) * 46 * hp, y2 - Math.sin(ang + s * .55) * 46 * hp]], { w: 12, seed: seed + s + 3, dens: 2 });
  }
}
/** Transição whip pan com borrão de movimento. */
function whip(c, fa, fb, p, dir = 1) {
  fa(LA.ctx); fb(LB.ctx);
  const e = eOut(p), bl = Math.sin(Math.PI * clamp(p)) * 110;
  c.save();
  for (let k = 3; k >= 0; k--) {
    c.globalAlpha = k ? .2 : 1;
    c.drawImage(LA.el, -dir * W * e + dir * k * bl / 3, 0);
    c.drawImage(LB.el, dir * W * (1 - e) + dir * k * bl / 3, 0);
  }
  c.restore();
}

/* =========================================================
   CENAS
   ========================================================= */

/* 0:00–0:03  GANCHO */
function S1(c, t) {
  c.fillStyle = BLACK; c.fillRect(0, 0, W, H);
  if (t < b(1)) {
    const r = rnd(FRAME * 7 + 1);
    for (let i = 0; i < 7; i++) if (r() < .55) { c.fillStyle = `rgba(216,25,32,${.25 + r() * .75})`; c.fillRect(0, r() * H, W, 2 + r() * 40); }
    return;
  }
  if (t < b(4)) {
    const lt = t - b(1);
    concrete(c, .45); redGlow(c, W / 2, H * .45, 900, .3);
    bigNum(c, '12', W / 2, H * .44, lerp(2.6, 1, eExpo(lt / .16)) * (880 + lt * 40), RED);
    return;
  }
  const lt = t - b(4);
  // modelo virando o rosto pra câmera (clipe real, levemente desacelerado)
  clipShot(c, 'a', lt * 30 * .86, { z: lerp(1.25, 1.08, eExpo(lt / .5)) + lt * .03, fx: lerp(.4, .5, eOut(lt / 1.2)), dark: .12 });
  const g = c.createLinearGradient(0, H * .5, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  txt(c, 'SÓ 12.', W / 2, 1180, 230, { lt: lt - b(1) });
  tagLine(c, 'POR MODELO.', W / 2, 1318, 112, lt - b(2), { seed: 21 });
}

/* 0:03–0:08  REVEAL DA MARCA */
function S2(c, t) {
  const lt = t - b(8);
  if (t < b(12)) {
    concrete(c, 1); redGlow(c, W / 2, H * .42, 800, .12);
    brush(c, [[-80, 1240], [260, 1000], [620, 860], [900, 700], [1180, 560]], { w: 330, p: eOut(lt / b(1.7)), seed: 11, alpha: .96, dens: 1.5 });
    if (t >= b(10)) {
      const l2 = t - b(10);
      const lw = 960 * lerp(1.7, 1, eExpo(l2 / .18)) * (1 + l2 * .02);
      logo(c, W / 2, 800, lw); logoShine(c, W / 2, 800, Math.min(lw, 1150), (l2 - .25) / .55);
      txt(c, 'TKTR — TATAKATTERU', W / 2, 1120, 86, { lt: l2 - .25, track: .05 });
    }
    return;
  }
  const cuts = ['ur-flat', 'samurai-2', 'ed-lowangle'], D = b(8 / 3);
  const i = Math.min(2, Math.floor((t - b(12)) / D)), cl = t - b(12) - i * D, push = eExpo(cl / .3);
  shot(c, cuts[i], { z: lerp(1.28, 1.05, push) + cl * .05, rot: lerp(-.035, 0, push), dx: lerp(-140, 0, push), cy: H * .46, dark: .15 });
  tagLine(c, 'NÃO É SÓ ROUPA.', W / 2, 1320, 132, t - b(12.4), { seed: 33 });
}

/* 0:08–0:16  O DROP */
const MODELS = [['samurai-1', 'LUA DE SANGUE'], ['samurai-2', 'RONIN'], ['samurai-3', 'DUAS LÂMINAS'], ['samurai-4', 'RYŪ']];
function modelCard(c, i, lt) {
  concrete(c, .95); redGlow(c, W / 2, 900, 800, .2);
  const [name, title] = MODELS[i], cw = 600, ch = 840, cx = W / 2, cy = 905;
  c.save(); c.font = '400 980px Anton'; c.textAlign = 'center'; c.lineWidth = 5;
  c.strokeStyle = 'rgba(216,25,32,.4)'; c.strokeText(String(i + 1).padStart(2, '0'), W / 2 + (i % 2 ? 1 : -1) * (120 - lt * 90), 1330); c.restore();
  const enter = lerp(1.14, 1, eExpo(lt / .28));
  c.save(); c.translate(cx, cy); c.scale(enter, enter); c.rotate((i % 2 ? 1 : -1) * (.022 + (1 - eExpo(lt / .3)) * .05));
  c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 70; c.fillStyle = '#000'; c.fillRect(-cw / 2, -ch / 2, cw, ch); c.shadowBlur = 0;
  coverRect(c, IMG[name], -cw / 2, -ch / 2, cw, ch, 1.06 + lt * .04, .5, .45);
  c.strokeStyle = RED; c.lineWidth = 6; c.strokeRect(-cw / 2, -ch / 2, cw, ch);
  c.restore();
  txt(c, `MODELO ${String(i + 1).padStart(2, '0')}`, W / 2, 445, 120, { lt });
  if (CFG.text) {
    c.save(); c.font = '700 34px "JetBrains Mono"'; const tw = c.measureText(title).width;
    c.fillStyle = 'rgba(7,7,7,.85)'; c.fillRect(cx - cw / 2 + 18, cy + ch / 2 - 78, tw + 36, 56);
    c.fillStyle = WHITE; c.fillText(title, cx - cw / 2 + 36, cy + ch / 2 - 38); c.restore();
  }
  stamp(c, '12 UNIDADES', W / 2 + 170, 1280, 84, lt - .22, { rot: -.09 });
}
function S3(c, t) {
  if (t < b(28)) {
    const i = Math.floor((t - b(20)) / b(2)), lt = t - b(20) - i * b(2);
    if (i > 0 && lt < .2) whip(c, cc => modelCard(cc, i - 1, b(2)), cc => modelCard(cc, i, lt), lt / .2);
    else modelCard(c, i, lt);
    return;
  }
  concrete(c, .9); redGlow(c, W / 2, 900, 800, .15);
  const sq = 150, gap = 22, gw = 3 * sq + 2 * gap, gx = (W - gw) / 2, gy = 590;
  for (let k = 0; k < 12; k++) {
    const te = b(28.5) + k * b(.5), x = gx + (k % 3) * (sq + gap), y = gy + Math.floor(k / 3) * (sq + gap), gone = t >= te;
    const pop = gone ? clamp((t - te) / .12) : 0;
    c.save(); c.translate(x + sq / 2, y + sq / 2); const s = gone ? lerp(1.18, 1, pop) : 1; c.scale(s, s);
    if (!gone) { c.fillStyle = RED; c.fillRect(-sq / 2, -sq / 2, sq, sq); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .35; c.drawImage(GRUNGE, k * 60, 0, 300, 300, -sq / 2, -sq / 2, sq, sq); }
    else {
      if (pop < 1) { c.fillStyle = `rgba(255,255,255,${1 - pop})`; c.fillRect(-sq / 2, -sq / 2, sq, sq); }
      c.strokeStyle = 'rgba(242,239,232,.28)'; c.lineWidth = 3; c.strokeRect(-sq / 2 + 2, -sq / 2 + 2, sq - 4, sq - 4);
      c.beginPath(); c.moveTo(-sq / 3, -sq / 3); c.lineTo(sq / 3, sq / 3); c.moveTo(sq / 3, -sq / 3); c.lineTo(-sq / 3, sq / 3); c.stroke();
    }
    c.restore();
  }
  const lines = [['CADA MODELO.', 28], ['12 PEÇAS.', 30], ['SEM REPOSIÇÃO.', 32]];
  let cur = lines[0]; for (const L of lines) if (t >= b(L[1])) cur = L;
  if (cur[1] === 32) tagLine(c, cur[0], W / 2, 455, 140, t - b(cur[1]), { seed: 44 });
  else txt(c, cur[0], W / 2, 455, 140, { lt: t - b(cur[1]) });
  // gag: o modelo conta nos dedos e faz cara de "é só isso mesmo?"
  if (t >= b(33)) {
    const lt = t - b(33), p = eBack(lt / .3);
    c.save(); c.translate(lerp(1250, 800, p), 1120); c.rotate(.07);
    c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 40; c.fillStyle = WHITE; c.fillRect(-170, -200, 340, 400); c.shadowBlur = 0;
    coverRect(c, IMG['ed-sit'], -150, -180, 300, 300, 1.1, .5, .35);
    if (CFG.text) { c.fillStyle = RED; c.font = '400 52px Anton'; c.textAlign = 'center'; c.fillText('IIII IIII II', 0, 178); }
    c.restore();
    tape(c, 'sim, só 12. sem choro.', W / 2 - 120, 1345, 40, lt - b(1));
  }
}

/* 0:16–0:30  TOUR PELO SITE */
const PH = { cx: W / 2, cy: 868, w: 500, h: 1000 }, SW = 468, SH = 968, PS = 1.12; // PS = escala do aparelho na tela
const SX = PH.cx - SW / 2, SY = PH.cy - SH / 2;
/** ponto da tela do celular -> coordenada no vídeo (já com a escala PS) */
const phonePt = (x, y) => [PH.cx + (SX + x - PH.cx) * PS, PH.cy + (SY + y - PH.cy) * PS];
function phone(c, drawScreen, lt, cam) {
  c.save();
  if (cam) { c.translate(cam.x, cam.y); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); }
  c.translate(PH.cx, PH.cy); c.scale(PS, PS); c.translate(-PH.cx, -PH.cy);
  c.shadowColor = 'rgba(0,0,0,.85)'; c.shadowBlur = 80; c.fillStyle = '#0d0d0d';
  rrect(c, PH.cx - PH.w / 2, PH.cy - PH.h / 2, PH.w, PH.h, 70); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = '#3a3a3a'; c.lineWidth = 3; c.stroke();
  c.save(); rrect(c, SX, SY, SW, SH, 54); c.clip(); c.translate(SX, SY);
  c.fillStyle = '#0b0b0b'; c.fillRect(0, 0, SW, SH); drawScreen(c, lt);
  c.restore();
  c.fillStyle = '#000'; rrect(c, PH.cx - 62, SY + 14, 124, 34, 17); c.fill();
  c.restore();
}
function statusBar(c) { c.fillStyle = WHITE; c.font = '700 20px "JetBrains Mono"'; c.fillText('21:00', 34, 38); c.fillRect(SW - 70, 24, 36, 16); }
function siteHeader(c, y) {
  c.fillStyle = '#070707'; c.fillRect(0, y, SW, 64);
  const L = IMG.logo, w = 130, h = w * L.height / L.width; c.drawImage(L, SW / 2 - w / 2, y + 32 - h / 2, w, h);
  c.fillStyle = WHITE; c.fillRect(24, y + 26, 26, 3); c.fillRect(24, y + 36, 26, 3);
  c.strokeStyle = WHITE; c.lineWidth = 2.5; c.strokeRect(SW - 52, y + 22, 24, 22);
}
const SCREENS = [
  // 1. entre no site
  (c, lt) => {
    statusBar(c);
    c.fillStyle = '#1d1d1d'; rrect(c, 20, 56, SW - 40, 50, 25); c.fill();
    const n = Math.floor(clamp((lt - TYPE_T0) / TYPE_D) * CFG.url.length);
    c.fillStyle = '#ddd'; c.font = '500 21px "JetBrains Mono"';
    const shown = CFG.url.slice(0, n); let tw = c.measureText(shown).width; const maxw = SW - 100;
    c.save(); c.beginPath(); c.rect(44, 56, maxw + 10, 50); c.clip(); c.fillText(shown, 44 + Math.min(0, maxw - tw), 88); c.restore();
    if (lt < .95 && Math.floor(lt * 3) % 2 === 0) c.fillRect(44 + Math.min(tw, maxw) + 3, 70, 2, 24);
    if (lt > .8) { c.fillStyle = RED; c.fillRect(20, 108, (SW - 40) * clamp((lt - .8) / .2), 3); }
    if (lt > .95) {
      const p = eOut((lt - .95) / .3); c.save(); c.globalAlpha = p; c.translate(0, (1 - p) * 60);
      siteHeader(c, 120);
      coverRect(c, IMG['ed-group'], 0, 184, SW, 520, 1.05 + (lt - .95) * .03, .5, .3);
      const g = c.createLinearGradient(0, 500, 0, 704); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.9)'); c.fillStyle = g; c.fillRect(0, 500, SW, 204);
      c.font = '400 52px Anton'; c.fillStyle = WHITE; c.fillText('MAIS QUE ROUPA.', 24, 640); c.fillStyle = RED; c.fillText('UMA ATITUDE.', 24, 694);
      c.fillStyle = RED; c.fillRect(24, 726, 210, 56); c.fillStyle = '#fff'; c.font = '700 18px "JetBrains Mono"'; c.fillText('VER DROP 01  →', 40, 761);
      c.fillStyle = RED; c.fillRect(0, 820, SW, 52); c.fillStyle = '#fff'; c.font = '700 19px "JetBrains Mono"';
      c.fillText('12 PEÇAS POR MODELO  ✦  SEM REPOSIÇÃO  ✦  12 PEÇAS', 20 - ((lt * 90) % 300), 853);
      c.restore();
    }
  },
  // 2. escolha o modelo
  (c, lt) => {
    statusBar(c); siteHeader(c, 50);
    c.fillStyle = WHITE; c.font = '400 38px Anton'; c.fillText('DROP 01 · SAMURAI', 24, 168);
    MODELS.forEach(([n, title], i) => {
      const x = 24 + (i % 2) * 216, y = 192 + Math.floor(i / 2) * 340, w = 204;
      coverRect(c, IMG[n], x, y, w, 250, 1.05, .5, .3);
      c.fillStyle = RED; c.fillRect(x + 8, y + 8, 74, 26); c.fillStyle = '#fff'; c.font = '700 14px "JetBrains Mono"'; c.fillText('12 UN.', x + 16, y + 26);
      c.fillStyle = WHITE; c.font = '400 24px Anton'; c.fillText(title, x, y + 284);
      c.fillStyle = '#aaa'; c.font = '500 16px "JetBrains Mono"'; c.fillText('R$ 149,90', x, y + 310);
      if (i === 1 && lt > TAP[1]) { c.strokeStyle = RED; c.lineWidth = 5; c.strokeRect(x, y, w, 250); }
    });
    if (lt > TAP[1] && lt < TAP[1] + .5) { const p = (lt - TAP[1]) / .5; c.strokeStyle = `rgba(255,255,255,${1 - p})`; c.lineWidth = 4; c.beginPath(); c.arc(346, 317, 20 + p * 70, 0, 7); c.stroke(); }
  },
  // 3. escolha o tamanho
  (c, lt) => {
    coverRect(c, IMG['samurai-2'], 0, 0, SW, 540, 1.04, .5, .35);
    statusBar(c);
    c.fillStyle = WHITE; c.font = '400 60px Anton'; c.fillText('RONIN', 24, 618);
    c.font = '700 30px "Space Grotesk"'; c.fillText('R$ 149,90', 24, 664);
    c.fillStyle = '#999'; c.font = '500 17px "JetBrains Mono"'; c.fillText('ou 6x de R$ 24,98 sem juros', 24, 694);
    c.fillText('TAMANHO', 24, 744);
    ['P', 'M', 'G', 'GG', 'XG'].forEach((s, i) => {
      const x = 24 + i * 86, on = i === 2 && lt > TAP[2], k = on ? 1 + .12 * (1 - clamp((lt - TAP[2]) / .2)) : 1;
      c.save(); c.translate(x + 38, 794); c.scale(k, k);
      c.fillStyle = on ? WHITE : 'transparent'; c.strokeStyle = on ? WHITE : '#555'; c.lineWidth = 2;
      c.fillRect(-38, -30, 76, 60); c.strokeRect(-38, -30, 76, 60);
      c.fillStyle = on ? '#000' : WHITE; c.font = '700 22px "JetBrains Mono"'; c.textAlign = 'center'; c.fillText(s, 0, 8); c.restore();
    });
    if (lt > TAP[2] && lt < TAP[2] + .5) { const p = (lt - TAP[2]) / .5; c.strokeStyle = `rgba(216,25,32,${1 - p})`; c.lineWidth = 4; c.beginPath(); c.arc(234, 794, 20 + p * 60, 0, 7); c.stroke(); }
    c.fillStyle = RED; c.fillRect(24, 860, SW - 48, 66); c.fillStyle = '#fff'; c.font = '400 28px Anton'; c.textAlign = 'center'; c.fillText('ADICIONAR À SACOLA', SW / 2, 904); c.textAlign = 'left';
  },
  // 4. confira o estoque
  (c, lt) => {
    coverRect(c, IMG['samurai-2'], 0, 0, SW, 300, 1.1, .5, .3);
    statusBar(c);
    c.fillStyle = WHITE; c.font = '400 36px Anton'; c.fillText('RONIN · TAM. G', 24, 360);
    const k = clamp(Math.floor((lt - .3) / B), 0, 3), n = 12 - k, since = lt - .3 - k * B;
    c.fillStyle = '#999'; c.font = '700 24px "JetBrains Mono"'; c.textAlign = 'center'; c.fillText('RESTAM', SW / 2, 452);
    c.save(); c.translate(SW / 2, 700); const pop = k > 0 ? lerp(1.35, 1, eOut(since / .18)) : 1; c.scale(pop, pop);
    c.fillStyle = RED; c.font = '400 300px Anton'; c.fillText(String(n), 0, 100); c.restore();
    c.fillStyle = '#999'; c.font = '500 18px "JetBrains Mono"'; c.fillText('PEÇAS DESTE MODELO', SW / 2, 846); c.textAlign = 'left';
    c.fillStyle = '#222'; c.fillRect(24, 870, SW - 48, 14); c.fillStyle = RED; c.fillRect(24, 870, (SW - 48) * n / 12, 14);
  },
  // 5. finalize
  (c, lt) => {
    statusBar(c);
    c.fillStyle = WHITE; c.font = '400 46px Anton'; c.fillText('SUA SACOLA', 24, 140);
    coverRect(c, IMG['samurai-2'], 24, 176, 120, 150, 1.05, .5, .3);
    c.font = '400 32px Anton'; c.fillText('RONIN', 166, 214);
    c.fillStyle = '#999'; c.font = '500 17px "JetBrains Mono"'; c.fillText('TAM. G · 1 UN.', 166, 246);
    c.fillStyle = WHITE; c.font = '700 26px "Space Grotesk"'; c.fillText('R$ 149,90', 166, 300);
    c.fillStyle = '#333'; c.fillRect(24, 360, SW - 48, 1);
    c.fillStyle = '#999'; c.font = '500 18px "JetBrains Mono"'; c.fillText('FRETE', 24, 404); c.fillText('TOTAL', 24, 446);
    c.textAlign = 'right'; c.fillText('CALCULADO NO CEP', SW - 24, 404); c.fillStyle = WHITE; c.font = '700 26px "Space Grotesk"'; c.fillText('R$ 149,90', SW - 24, 448); c.textAlign = 'left';
    const pressed = lt > TAP[4] && lt < TAP[4] + .25;
    c.fillStyle = pressed ? WHITE : RED; c.fillRect(24, 700, SW - 48, 84);
    c.fillStyle = pressed ? '#000' : '#fff'; c.font = '400 34px Anton'; c.textAlign = 'center'; c.fillText('FINALIZAR PEDIDO', SW / 2, 755); c.textAlign = 'left';
    if (lt > NOTIF5 + .25) { // página de sucesso
      const p = eOut((lt - NOTIF5 - .25) / .3);
      c.fillStyle = `rgba(7,7,7,${.92 * p})`; c.fillRect(0, 0, SW, SH);
      c.save(); c.globalAlpha = p; c.translate(SW / 2, 520); c.scale(lerp(.6, 1, eBack(p)), lerp(.6, 1, eBack(p)));
      c.fillStyle = RED; c.beginPath(); c.arc(0, 0, 90, 0, 7); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(-38, 2); c.lineTo(-10, 30); c.lineTo(42, -28); c.stroke();
      c.fillStyle = WHITE; c.font = '400 46px Anton'; c.textAlign = 'center'; c.fillText('PEDIDO CONFIRMADO', 0, 170); c.restore();
      const r = rnd(5); for (let i = 0; i < 26; i++) { const x = r() * SW, sp = 200 + r() * 300, y = -40 + (lt - NOTIF5) * sp + r() * 200; c.fillStyle = r() < .6 ? RED : WHITE; c.save(); c.translate(x, y); c.rotate(lt * 4 + i); c.fillRect(-6, -10, 12, 20); c.restore(); }
    }
    if (lt > NOTIF5) { // notificação no topo
      const p = eBack((lt - NOTIF5) / .3);
      c.save(); c.translate(0, lerp(-150, 0, p));
      c.fillStyle = 'rgba(30,30,30,.97)'; rrect(c, 12, 16, SW - 24, 112, 24); c.fill();
      c.fillStyle = RED; rrect(c, 28, 34, 52, 52, 12); c.fill(); c.fillStyle = '#fff'; c.font = '900 30px "Noto Serif JP"'; c.textAlign = 'center'; c.fillText('戦', 54, 71); c.textAlign = 'left';
      c.fillStyle = '#999'; c.font = '500 15px "JetBrains Mono"'; c.fillText('TKTR · agora', 96, 48);
      c.fillStyle = WHITE; c.font = '400 30px Anton'; c.fillText('PEDIDO CONFIRMADO ✓', 96, 84);
      c.fillStyle = '#bbb'; c.font = '500 16px "Space Grotesk"'; c.fillText('Ronin · Tam. G · R$ 149,90', 96, 110);
      c.restore();
    }
  },
];
// alvo das setas (coordenadas da tela do celular)
const TARGETS = [[234, 81], [346, 317], [234, 794], [234, 640], [234, 742]];
function tourPhone(c, k, lt) {
  const bgImg = IMG[STEPS[k].model];
  c.save(); const bz = 1.08 + lt * .02; c.translate(W / 2, H / 2); c.scale(bz, bz); c.translate(-W / 2, -H / 2);
  c.drawImage(blurBG(STEPS[k].model, bgImg), 0, 0, W, H); c.restore();
  c.fillStyle = 'rgba(7,7,7,.45)'; c.fillRect(0, 0, W, H); redGlow(c, W / 2, 880, 760, .28);
  let cam = null;
  const camAt = (x, y, z) => { const [px, py] = phonePt(x, y); return { x: px, y: py, z }; };
  if (k === 1 && lt > TAP[1] + .1) cam = camAt(346, 317, lerp(1, 1.2, eExpo((lt - TAP[1] - .1) / .4)));
  if (k === 3) cam = camAt(234, 760, lerp(1, 1.08, eExpo((lt - .15) / .4)));
  if (k === 4 && lt > NOTIF5) cam = camAt(234, 120, lerp(1, 1.1, eExpo((lt - NOTIF5) / .4)));
  c.save(); c.translate(PH.cx, PH.cy + Math.sin(lt * 2.4) * 7); c.rotate(Math.sin(lt * 1.7 + k) * .007 + (1 - eExpo(lt / .3)) * (k % 2 ? .04 : -.04));
  c.translate(-PH.cx, -PH.cy); phone(c, SCREENS[k], lt, cam); c.restore();
  // passo numerado
  if (CFG.text) {
    const p = eBack(lt / .3);
    c.save(); c.translate(142, 250); c.scale(p, p); c.fillStyle = RED; c.beginPath(); c.arc(0, 0, 54, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = '400 68px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k + 1), 0, 4); c.restore();
    txt(c, STEPS[k].label, 214, 276, 66, { lt: lt - .08, align: 'left', maxW: 800 });
    let [ax, ay] = phonePt(...TARGETS[k]);
    if (cam) { ax = cam.x + (ax - cam.x) * cam.z; ay = cam.y + (ay - cam.y) * cam.z; }
    const from = k % 2 ? [960, 330] : [120, 330];
    handArrow(c, from, [ax + (k % 2 ? 40 : -40), ay - 30], (lt - .35) / .45, 40 + k);
  }
}
function modelShot(c, name, ml) { shot(c, name, { z: 1.14 - ml * .06, dx: lerp(60, 0, eOut(ml / .5)), cy: H * .47, dark: .08 }); }
function S4(c, t) {
  let k = 0; for (let i = 0; i < STEPS.length; i++) if (t >= b(STEPS[i].s)) k = i;
  const st = STEPS[k], s0 = b(st.s), pb = st.pb || 4, lt = t - s0, swap = s0 + b(pb);
  if (t < swap) {
    if (k > 0 && lt < .2) whip(c, cc => modelShot(cc, STEPS[k - 1].model, b(2)), cc => tourPhone(cc, k, lt), lt / .2);
    else tourPhone(c, k, lt);
  } else {
    const ml = t - swap;
    if (ml < .2) whip(c, cc => tourPhone(cc, k, b(pb)), cc => modelShot(cc, st.model, ml), ml / .2, -1);
    else modelShot(c, st.model, ml);
  }
}

/* 0:30–0:38  QUALIDADE E ATITUDE */
function S5(c, t) {
  if (t < b(80)) {
    const D = b(3), i = Math.min(3, Math.floor((t - b(68)) / D)), lt = t - b(68) - i * D;
    const fast = clamp((lt - D * .72) / (D * .28)), z = 1 + .07 * clamp(lt / (D * .72)) + .6 * eIn(fast);
    const draw = (cc, zz, a = 1) => {
      cc.save(); cc.globalAlpha = a;
      if (i === 0) clipShot(cc, 'c', lt * 30 * .8, { z: zz * 1.02, fx: .74 });
      else shot(cc, ['', 'ed-sleeve', 'ur-tag', 'ed-flatlay'][i], { z: zz, rot: (i % 2 ? .02 : -.02), cy: H * .5 });
      cc.restore();
    };
    draw(c, z);
    if (fast > .15) for (let g = 1; g <= 3; g++) draw(c, z * (1 + g * .05 * fast), .22); // borrão do speed ramp
    if (t >= b(70)) tagLine(c, 'FEITO DIFERENTE.', W / 2, 460, 140, t - b(70), { seed: 51 });
    return;
  }
  const D = b(8 / 3), i = Math.min(2, Math.floor((t - b(80)) / D)), lt = t - b(80) - i * D;
  if (i === 0) clipShot(c, 'b', lt * 30, { z: 1.12 + lt * .05, fx: .5, dark: .1 });   // grupo andando
  else shot(c, ['', 'samurai-6', 'ur-back'][i], { z: 1.08 + lt * .05, dy: Math.sin(lt * 7.3) * 12, rot: Math.sin(lt * 3.65) * .008, cy: H * .47, dark: .08 });
  const g = c.createLinearGradient(0, H * .55, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.8)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  tagLine(c, 'CULTURA OVERSIZED.', W / 2, 1310, 128, t - b(80.3), { seed: 61 });
}

/* 0:38–0:44  URGÊNCIA */
const URG = ['samurai-1', 'ur-fence', 'samurai-4', 'ed-group', 'ur-rack', 'samurai-6', 'ed-hero', 'samurai-5', 'ur-flat', 'samurai-3'];
function notifCard(c, x, y, lt, j) {
  if (!CFG.text || lt < 0) return;
  const p = eBack(lt / .22);
  c.save(); c.translate(x, y); c.scale(p, p); c.rotate(((j % 3) - 1) * .03);
  c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.fillStyle = 'rgba(24,24,24,.96)'; rrect(c, -280, -58, 560, 116, 26); c.fill(); c.shadowBlur = 0;
  c.fillStyle = RED; rrect(c, -258, -32, 64, 64, 14); c.fill();
  c.fillStyle = '#fff'; c.font = '900 36px "Noto Serif JP"'; c.textAlign = 'center'; c.fillText('戦', -226, 12); c.textAlign = 'left';
  c.fillStyle = WHITE; c.font = '400 42px Anton'; c.fillText('NOVO PEDIDO', -172, 4);
  c.fillStyle = '#aaa'; c.font = '500 20px "JetBrains Mono"'; c.fillText(`Tam. ${['G', 'M', 'GG', 'P', 'G'][j % 5]} · agora`, -172, 36);
  c.restore();
}
function S6(c, t) {
  if (t < b(98)) {
    const i = Math.max(0, Math.floor(t / B - 88 + 1e-6)), lt = Math.max(0, t - b(88 + i));
    shot(c, URG[i % URG.length], { z: lerp(1.24, 1.06, eExpo(lt / .2)), rot: (i % 2 ? -1 : 1) * .02, dark: .42, cy: H * .46 });
    const { v, at } = countAt(t);
    txt(c, 'RESTAM', W / 2, 470, 96, { lt: 9, track: .14 });
    if (CFG.text) bigNum(c, String(v), W / 2, 830, lerp(1.45, 1, eExpo((t - at) / .15)) * 640);
    for (let j = Math.max(0, i - 2); j <= i; j++) {
      const r = rnd(j * 31 + 3);
      notifCard(c, 540 + (r() - .5) * 180, 1160 + (i - j) * 128, t - b(88 + j), j);
    }
    return;
  }
  if (t < b(99)) {
    shot(c, 'samurai-3', { z: 1.06, gray: 1, dark: .5 });
    stamp(c, 'ESGOTADO', W / 2, 860, 190, t - b(98), { rot: -.14 });
    return;
  }
  const gl = t - b(99);
  shot(c, 'ur-white', { z: lerp(1.3, 1.14, eExpo(gl / .25)), gray: 1, dark: .2, fy: .3, cy: H * .5 });
  if (gl < .12) { c.fillStyle = `rgba(255,255,255,${.7 * (1 - gl / .12)})`; c.fillRect(0, 0, W, H); }
  c.strokeStyle = WHITE; c.lineWidth = 10; c.strokeRect(40, 230, W - 80, H - 640);   // moldura de "congelou"
  stamp(c, 'ESGOTADO', W / 2, 470, 120, 9, { rot: -.14 });
  tape(c, 'dormiu? já era.', W / 2, 1240, 58, gl - .15, .05);
}

/* 0:44–0:50  FECHAMENTO */
function S7(c, t) {
  const lt = t - TC;
  c.fillStyle = BLACK; c.fillRect(0, 0, W, H); concrete(c, .32); redGlow(c, W / 2, 640, 700, .2);
  const move = eOut((lt - b(8)) / .45);
  const ly = lerp(700, 560, move), lw = lerp(940, 760, move) * lerp(1.9, 1, eExpo(lt / .2)) * (1 + lt * .008);
  logo(c, W / 2, ly, lw);
  logoShine(c, W / 2, ly, Math.min(lw, 1150), (lt - .3) / .6);
  logoShine(c, W / 2, ly, Math.min(lw, 1150), (lt - b(8) - .1) / .6);
  if (lt < 2.3) {
    txt(c, 'SEU ESTILO.', W / 2, 1080, 130, { lt: lt - .35 });
    txt(c, 'SUA IDENTIDADE.', W / 2, 1220, 130, { lt: lt - .8, color: RED });
  } else if (lt < b(8)) {
    const l2 = lt - 2.3;
    txt(c, 'VISTA SUA', W / 2, 1070, 150, { lt: l2 });
    tagLine(c, 'IDENTIDADE.', W / 2, 1245, 176, l2 + .02, { seed: 71 });
  } else {
    const l3 = lt - b(8);
    tagLine(c, 'GARANTA A SUA ANTES QUE ACABE.', W / 2, 900, 74, l3, { seed: 81, maxW: 920 });
    txt(c, CFG.url, W / 2, 1010, 44, { lt: l3 - .2, font: '"JetBrains Mono"', weight: '700', maxW: 900, stagger: .012 });
    txt(c, CFG.insta, W / 2, 1076, 44, { lt: l3 - .32, font: '"JetBrains Mono"', weight: '700', stagger: .012 });
    txt(c, CFG.drop, W / 2, 1160, 58, { lt: l3 - .44, color: RED, maxW: 900 });
  }
  // o "12" piscando no canto, no tempo do beat
  if (lt > .3 && CFG.text && (t / B) % 1 < .62) {
    c.save(); c.fillStyle = RED; c.font = '400 140px Anton'; c.fillText('12', 92, 372);
    c.fillStyle = WHITE; c.font = '700 22px "JetBrains Mono"'; c.fillText('POR MODELO', 96, 406); c.restore();
  }
}

/* =========================================================
   QUADRO
   ========================================================= */
function scene(c, t) {
  if (t < b(8)) S1(c, t);
  else if (t < b(20)) S2(c, t);
  else if (t < b(36)) S3(c, t);
  else if (t < b(68)) S4(c, t);
  else if (t < b(88)) S5(c, t);
  else if (t < T_SIL) S6(c, t);
  else if (t < TC) { c.fillStyle = BLACK; c.fillRect(0, 0, W, H); }
  else S7(c, t);
}
function shakeAt(t) {
  let a = 0; for (const [x, amp] of SHAKE) if (t >= x && t < x + .5) a += amp * Math.exp(-(t - x) * 11);
  const r = rnd(FRAME * 13 + 5); return { a, x: (r() - .5) * 2 * a, y: (r() - .5) * 2 * a };
}
function glitchPost(amt, seed) {
  const r = rnd(seed);
  G.ctx.drawImage(cv, 0, 0);
  for (const [L, col] of [[GR, '#f00'], [GC, '#0ff']]) { L.ctx.globalCompositeOperation = 'source-over'; L.ctx.drawImage(G.el, 0, 0); L.ctx.globalCompositeOperation = 'multiply'; L.ctx.fillStyle = col; L.ctx.fillRect(0, 0, W, H); }
  const dx = (10 + r() * 34) * amt;
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(GR.el, dx, 0); ctx.drawImage(GC.el, -dx, 0); ctx.restore();
  const n = Math.floor(3 + r() * 9 * amt);
  for (let i = 0; i < n; i++) { const y = r() * H, h = 8 + r() * 130 * amt, off = (r() - .5) * 180 * amt; ctx.drawImage(G.el, 0, y, W, h, off, y, W, h); }
  for (let i = 0; i < 3; i++) if (r() < .5 * amt) { ctx.fillStyle = `rgba(216,25,32,${.3 + r() * .5})`; ctx.fillRect(0, r() * H, W, 2 + r() * 10); }
}
function grade(t) {
  ctx.drawImage(VIG, 0, 0);
  for (const x of LEAK) { const d = t - x; if (d > -.05 && d < .45) { const a = Math.sin(clamp((d + .05) / .5) * Math.PI) * .5; const g = ctx.createRadialGradient(W * .85, H * .2, 0, W * .85, H * .2, 1200); g.addColorStop(0, `rgba(255,40,30,${a})`); g.addColorStop(1, 'rgba(255,40,30,0)'); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .2;
  const r = rnd(FRAME * 3 + 1); ctx.drawImage(GRAIN[FRAME % 4], -r() * 40, -r() * 40, W + 40, H + 40); ctx.restore();
}
function hudCounter(t) {
  if (!CFG.text) return;
  if (!((t >= b(4) && t < b(36)) || (t >= b(68) && t < b(88)))) return;
  const { v, at } = countAt(t), pop = lerp(1.5, 1, eExpo((t - at) / .2));
  // selo compacto no topo, acima dos títulos
  ctx.save(); ctx.fillStyle = 'rgba(7,7,7,.7)'; rrect(ctx, 70, 232, 262, 78, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(216,25,32,.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = WHITE; ctx.font = '700 24px "JetBrains Mono"'; ctx.fillText('RESTAM', 92, 281);
  ctx.translate(250, 271); ctx.scale(pop, pop); ctx.fillStyle = RED; ctx.font = '400 66px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(v).padStart(2, '0'), 0, 3);
  ctx.restore();
}
function captions(t) {
  if (!CFG.text || !CFG.caps) return;
  const cap = CAPS.find(([a, z]) => t >= a && t < z); if (!cap) return;
  const [a, , s] = cap, lt = t - a, words = s.split(' ');
  ctx.save(); ctx.font = '700 46px "Space Grotesk"';
  const sp = ctx.measureText(' ').width, lines = [[]]; let lw = 0;
  for (const w of words) { const ww = ctx.measureText(w).width; if (lw + ww > 860 && lines[lines.length - 1].length) { lines.push([]); lw = 0; } lines[lines.length - 1].push([w, ww]); lw += ww + sp; }
  const cy = t >= b(36) && t < b(68) ? 1488 : 1440;   // no tour, abaixo do celular
  const lh = 60, top = cy - (lines.length * lh) / 2;
  let wi = 0;
  lines.forEach((ln, li) => {
    const tw = ln.reduce((s2, [, ww]) => s2 + ww, 0) + sp * (ln.length - 1);
    let x = W / 2 - tw / 2; const y = top + li * lh;
    ctx.fillStyle = 'rgba(0,0,0,.72)'; rrect(ctx, x - 20, y - 6, tw + 40, lh, 12); ctx.fill();
    for (const [w, ww] of ln) { ctx.globalAlpha = clamp((lt - wi * .07) / .08); ctx.fillStyle = WHITE; ctx.fillText(w, x, y + 42); ctx.globalAlpha = 1; x += ww + sp; wi++; }
  });
  ctx.restore();
}
/** brasas subindo devagar (profundidade) */
const EMB = (() => { const r = rnd(777); return Array.from({ length: 46 }, () => ({ x: r() * W, y: r() * H, sp: 40 + r() * 120, sz: 1.2 + r() * 3.6, ph: r() * 7, red: r() < .75, a: .25 + r() * .55 })); })();
function embers(c, t, amt = 1) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const e of EMB) {
    const y = ((e.y - t * e.sp) % (H + 80) + H + 80) % (H + 80) - 40, x = e.x + Math.sin(t * .9 + e.ph) * 26;
    const fl = .6 + .4 * Math.sin(t * 6 + e.ph * 3);
    c.globalAlpha = e.a * fl * amt; c.fillStyle = e.red ? '#ff3a22' : '#ffd9b0';
    c.beginPath(); c.arc(x, y, e.sz, 0, 7); c.fill();
    c.globalAlpha = e.a * fl * amt * .18; c.beginPath(); c.arc(x, y, e.sz * 4, 0, 7); c.fill();
  }
  c.restore();
}
/** câmera: pulso no kick + leve "câmera na mão" */
function camera(t) {
  const groove = (t >= b(8) && t < b(68)) || (t >= b(80) && t < T_SIL) || t >= TC;
  const lb = ((t % B) + B) % B, pulse = groove ? .026 * Math.exp(-lb * 10) : 0;
  return { z: 1.025 + pulse, x: Math.sin(t * .63) * 7 + Math.sin(t * 1.7) * 3, y: Math.cos(t * .51) * 6 + Math.sin(t * 2.1) * 2.5, r: Math.sin(t * .4) * .0025 };
}
const CUTS = [b(8), b(12), b(20), b(28), b(36), b(68), b(80), b(88), b(98), TC];
function zoomCut(t) {
  let a = 0; for (const x of CUTS) { const d = t - x; if (d > -.07 && d < .13) a = Math.max(a, 1 - Math.abs(d - .02) / .11); }
  if (a <= 0) return;
  G.ctx.drawImage(cv, 0, 0);
  ctx.save();
  for (let i = 1; i <= 4; i++) { const k = 1 + i * .035 * a; ctx.globalAlpha = .2; ctx.drawImage(G.el, W / 2 - W * k / 2, H / 2 - H * k / 2, W * k, H * k); }
  ctx.restore();
}
function frame(t) {
  FRAME = Math.round(t * FPS);
  const sh = shakeAt(t), cam = camera(t);
  ctx.save(); ctx.fillStyle = BLACK; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2 + cam.x, H / 2 + cam.y); ctx.rotate(cam.r); ctx.scale(cam.z, cam.z); ctx.translate(-W / 2, -H / 2);
  if (sh.a > .5) { ctx.translate(W / 2 + sh.x, H / 2 + sh.y); const k = 1 + sh.a / 380; ctx.scale(k, k); ctx.translate(-W / 2, -H / 2); }
  scene(ctx, t);
  ctx.restore();
  if (t >= b(1) && (t < T_SIL || t >= TC)) embers(ctx, t, (t >= b(36) && t < b(68)) || (t >= b(68) && t < b(80)) ? .55 : 1);
  zoomCut(t);
  if (t < T_SIL || t >= TC) grade(t);
  const gl = GLITCH.find(([a, z]) => t >= a && t < z);
  if (gl) glitchPost(gl[2], FRAME * 17 + 3);
  let fl = 0; for (const [x, a] of FLASH) if (t >= x && t < x + .14) fl = Math.max(fl, a * (1 - (t - x) / .14));
  if (fl > 0) { ctx.fillStyle = `rgba(255,255,255,${fl})`; ctx.fillRect(0, 0, W, H); }
  hudCounter(t);
  captions(t);
}

/* =========================================================
   TRILHA (sintetizada, 140 BPM) + SOUND DESIGN
   ========================================================= */
async function renderAudio() {
  const sr = 48000, ac = new OfflineAudioContext(2, Math.ceil(sr * DUR), sr), R = rnd(99);
  const nb = ac.createBuffer(1, sr * 2, sr), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = R() * 2 - 1;
  const out = ac.createGain(); out.gain.value = .8;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .18;
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .05;
  out.connect(comp).connect(lim).connect(ac.destination);
  const music = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .8; music.connect(lp).connect(out);
  const fx = ac.createGain(); fx.gain.value = .85; fx.connect(out);
  const sat = ac.createWaveShaper(), curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 3.2); } sat.curve = curve;
  const subBus = ac.createGain(); subBus.gain.value = .75; subBus.connect(sat).connect(music);

  // filtro: grave abafado -> abre -> respiro -> explosão
  const f = lp.frequency;
  f.setValueAtTime(320, 0); f.setValueAtTime(320, b(8)); f.exponentialRampToValueAtTime(2400, b(19.9)); f.setValueAtTime(18000, b(20));
  f.setValueAtTime(18000, b(68)); f.setValueAtTime(950, b(68) + .02); f.exponentialRampToValueAtTime(1500, b(80)); f.exponentialRampToValueAtTime(18000, b(88));
  f.setValueAtTime(18000, b(98)); f.setValueAtTime(520, b(98) + .02); f.setValueAtTime(18000, TC);
  // 0,3 s de silêncio total
  for (const g of [music.gain, fx.gain]) { const v = g.value; g.setValueAtTime(v, T_SIL - .03); g.linearRampToValueAtTime(0, T_SIL); g.setValueAtTime(0, TC - .004); g.linearRampToValueAtTime(v, TC); }
  out.gain.setValueAtTime(.8, DUR - 1.2); out.gain.linearRampToValueAtTime(0, DUR - .02);

  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const noise = (t, dur) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.start(t, R() * 1.5); s.stop(t + dur); return s; };
  const filt = (type, fq, Qv = .7) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = fq; x.Q.value = Qv; return x; };
  const osc = (type, fq, t, d) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(fq, t); o.start(t); o.stop(t + d); return o; };
  const ok = t => t >= 0 && !(t >= T_SIL - .03 && t < TC);

  const kick = (t, amp = 1, dest = music) => { if (!ok(t)) return; const o = osc('sine', 170, t, .5), g = ac.createGain(); o.frequency.exponentialRampToValueAtTime(44, t + .12); env(g, t, .003, amp, .42); o.connect(g).connect(dest); const g2 = ac.createGain(); env(g2, t, .001, amp * .3, .015); noise(t, .03).connect(filt('highpass', 2500)).connect(g2).connect(dest); };
  const sub = (t, fq, d, amp = .6) => { if (!ok(t)) return; const o = osc('sine', fq, t, d + .05), g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + .008); g.gain.setValueAtTime(amp, t + Math.max(.012, d - .08)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(subBus); };
  const clap = (t, amp = .5) => { if (!ok(t)) return; const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); for (const d of [0, .011, .022]) { g.gain.setValueAtTime(amp, t + d); g.gain.exponentialRampToValueAtTime(amp * .25, t + d + .009); } g.gain.exponentialRampToValueAtTime(.0001, t + .2); noise(t, .22).connect(filt('bandpass', 1700, .9)).connect(g).connect(music); };
  const hat = (t, amp = .14, open = false) => { if (!ok(t)) return; const g = ac.createGain(); env(g, t, .001, amp, open ? .2 : .035); noise(t, open ? .25 : .06).connect(filt('highpass', 7600)).connect(g).connect(music); };
  const cow = (t, fq, amp = .1) => { if (!ok(t)) return; const bp = filt('bandpass', fq * 1.3, 1.4), g = ac.createGain(); env(g, t, .002, amp, .26); for (const m of [1, 1.48]) osc('square', fq * m, t, .3).connect(bp); bp.connect(g).connect(music); };
  const pad = (t0, t1, fqs, amp = .04) => { for (const fq of fqs) { const o = osc('sawtooth', fq, t0, t1 - t0 + .5), g = ac.createGain(), l = filt('lowpass', 700); o.detune.value = (R() - .5) * 14; g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(amp, t0 + Math.min(1, (t1 - t0) / 3)); g.gain.setValueAtTime(amp, Math.max(t0 + .1, t1 - .3)); g.gain.linearRampToValueAtTime(.0001, t1 + .4); o.connect(l).connect(g).connect(music); } };
  const whoosh = (t, d = .3, amp = .42, up = true) => { if (!ok(t)) return; const bp = filt('bandpass', up ? 350 : 5000, 1.3), g = ac.createGain(); bp.frequency.setValueAtTime(up ? 350 : 5000, t); bp.frequency.exponentialRampToValueAtTime(up ? 5500 : 300, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + d * .65); g.gain.exponentialRampToValueAtTime(.0001, t + d); noise(t, d + .02).connect(bp).connect(g).connect(fx); };
  const boom = (t, amp = .95) => { if (!ok(t)) return; const o = osc('sine', 82, t, 1.6), g = ac.createGain(); o.frequency.exponentialRampToValueAtTime(28, t + 1.1); env(g, t, .004, amp, 1.4); o.connect(g).connect(fx); const g2 = ac.createGain(); env(g2, t, .002, amp * .6, .5); noise(t, .6).connect(filt('lowpass', 220)).connect(g2).connect(fx); kick(t, amp, fx); };
  const crash = (t, amp = .2) => { if (!ok(t)) return; const g = ac.createGain(); env(g, t, .002, amp, 1.7); noise(t, 1.8).connect(filt('highpass', 4200)).connect(g).connect(fx); };
  const tic = (t, amp = .4) => { if (!ok(t)) return; const g = ac.createGain(); env(g, t, .001, amp, .03); osc('sine', 2500, t, .05).connect(g).connect(fx); const g2 = ac.createGain(); env(g2, t, .001, amp * .25, .012); osc('square', 5000, t, .03).connect(g2).connect(fx); };
  const spray = (t, d, amp = .3) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + .05); g.gain.linearRampToValueAtTime(amp * .7, t + d - .1); g.gain.exponentialRampToValueAtTime(.0001, t + d); noise(t, d + .05).connect(filt('bandpass', 5200, .6)).connect(g).connect(fx); };
  const notif = (t, amp = .26, m = 1) => { if (!ok(t)) return; [[1318, 0], [1760, .085]].forEach(([fq, d]) => { const g = ac.createGain(); env(g, t + d, .003, amp, .14); osc('sine', fq * m, t + d, .2).connect(g).connect(fx); }); };
  const cash = t => { const g0 = ac.createGain(); env(g0, t, .002, .3, .1); noise(t, .14).connect(filt('bandpass', 3200, 1)).connect(g0).connect(fx); [[2637, .14, 1.1], [3951, .09, .8], [5274, .05, .5]].forEach(([fq, a, d]) => { const g = ac.createGain(); env(g, t + .07, .002, a, d); osc('sine', fq, t + .07, d + .1).connect(g).connect(fx); }); };
  const scratch = t => { const o = osc('sawtooth', 950, t, .32), g = ac.createGain(); o.frequency.exponentialRampToValueAtTime(110, t + .28); env(g, t, .005, .22, .28); o.connect(filt('bandpass', 1200, .8)).connect(g).connect(fx); };
  const typeClick = t => { const g = ac.createGain(); env(g, t, .001, .16, .012); noise(t, .02).connect(filt('highpass', 2500)).connect(g).connect(fx); };
  const tap = t => { const o = osc('sine', 620, t, .08), g = ac.createGain(); o.frequency.exponentialRampToValueAtTime(280, t + .05); env(g, t, .002, .28, .06); o.connect(g).connect(fx); typeClick(t); };
  const riser = (t0, t1, amp = .38) => { const bp = filt('bandpass', 300, 1.4), g = ac.createGain(); bp.frequency.setValueAtTime(300, t0); bp.frequency.exponentialRampToValueAtTime(7000, t1); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(amp, t1 - .02); g.gain.linearRampToValueAtTime(.0001, t1); noise(t0, t1 - t0).connect(bp).connect(g).connect(fx); const o = osc('sawtooth', 110, t0, t1 - t0), g2 = ac.createGain(); o.frequency.exponentialRampToValueAtTime(1100, t1); g2.gain.setValueAtTime(.0001, t0); g2.gain.linearRampToValueAtTime(.06, t1 - .02); g2.gain.linearRampToValueAtTime(.0001, t1); o.connect(filt('lowpass', 2600)).connect(g2).connect(fx); };
  const gnoise = (t, d = .1, amp = .22) => { if (!ok(t)) return; const g = ac.createGain(); env(g, t, .002, amp, d); noise(t, d + .02).connect(filt('bandpass', 2600, 2)).connect(g).connect(fx); };

  // ---- groove phonk/trap em mi menor ----
  const E1 = 41.2, G1 = 49, D1 = 36.7, A1 = 55;
  const BASS = [E1, E1, G1, D1];
  const COW = [[[0, 659], [3, 659], [6, 784], [8, 659], [10, 587], [12, 494], [14, 587]], [[0, 659], [3, 659], [6, 880], [8, 784], [10, 659], [12, 587], [14, 494]]];
  const bar = (beat0, o = {}) => {
    const t0 = b(beat0), bi = Math.round(beat0 / 4), note = o.note || BASS[bi % 4];
    for (const k of (o.kicks || [0, 1.75, 2.5])) { kick(t0 + b(k), o.kAmp || .95); sub(t0 + b(k), note, b(k === 0 ? 1.6 : .7), .58); }
    if (o.clap) clap(t0 + b(2));
    if (o.hats) { for (let x = 0; x < 4; x += o.hats) hat(t0 + b(x), x % 1 === 0 ? .15 : .1); if (o.roll && bi % 2) for (let r = 0; r < 6; r++) hat(t0 + b(3) + r * B / 6, .09); }
    if (o.cow) COW[bi % 2].forEach(([s, fq]) => cow(t0 + b(s / 4), fq));
  };
  // 0:00 gancho — grave abafado
  pad(0, b(8), [82.4, 123.5, 196], .045);
  kick(0, 1); sub(0, E1, b(1.8), .5); kick(b(4), .8); kick(b(6), .7); kick(b(7.5), .6); sub(b(4), E1, b(3.6), .45);
  // reveal + drop — filtro abrindo
  for (let x = 8; x < 20; x += 4) bar(x, { clap: x >= 12, hats: x >= 12 ? .5 : 0 });
  for (let x = 20; x < 36; x += 4) bar(x, { clap: 1, hats: .5, roll: 1, cow: 1 });
  // tour
  for (let x = 36; x < 68; x += 4) bar(x, { clap: 1, hats: .5, roll: 1, cow: 1 });
  // respiro (qualidade)
  pad(b(68), b(80), [82.4, 123.5, 164.8], .042);
  for (let x = 68; x < 80; x += 4) { kick(b(x), .8); sub(b(x), BASS[(x / 4) % 4], b(3.8), .5); }
  // subida
  for (let x = 80; x < 88; x += 4) bar(x, { clap: 1, hats: x >= 84 ? .25 : .5 });
  for (let k = 0; k < 16; k++) clap(b(86) + k * b(2) / 16, .12 + .28 * k / 16);
  // clímax
  for (let x = 88; x < 96; x += 4) bar(x, { clap: 1, hats: .25, cow: 1, kicks: [0, .75, 1.75, 2.5, 3.25] });
  kick(b(96)); sub(b(96), E1, b(2), .5);
  for (let k = 0; k < 16; k++) { clap(b(96) + k * b(2) / 16, .1 + .34 * k / 16); hat(b(96) + k * b(2) / 16, .12); }
  riser(b(94), b(98));
  boom(b(98), 1); crash(b(98), .3); sub(b(98), E1, b(3.8), .55); pad(b(98), T_SIL - .1, [82.4, 98, 123.5], .035);
  scratch(b(99));
  // fechamento — explosão
  boom(TC, 1); crash(TC, .3);
  bar(TC / B, { clap: 1, hats: .5, cow: 1 }); bar(TC / B + 4, { clap: 1, hats: .25, cow: 1, roll: 1 });
  const TF = TC + b(8); boom(TF, 1); crash(TF, .32); sub(TF, E1, 2.3, .55); pad(TF, DUR - .2, [82.4, 123.5, 196, 247], .045);

  // ---- sound design ----
  gnoise(0, .4, .2); boom(b(1), .9);
  whoosh(b(4) - .16, .3);
  whoosh(b(8) - .16, .3); spray(b(8), b(1.7)); tic(b(8)); gnoise(b(8), .12);
  boom(b(10), .9); crash(b(10), .22);
  [12, 14 + 2 / 3, 17 + 1 / 3].forEach(x => whoosh(b(x) - .14, .26));
  tic(b(16));
  whoosh(b(20) - .14, .3); tic(b(20)); [22, 24, 26].forEach(x => whoosh(b(x) - .02, .22));
  for (let k = 0; k < 12; k++) tic(b(28.5) + k * b(.5), .32);
  whoosh(b(33), .32, .25);
  whoosh(b(36) - .14, .3); gnoise(b(36), .12);
  for (let i = 0; i < CFG.url.length; i++) typeClick(b(36) + TYPE_T0 + i * TYPE_D / CFG.url.length);
  STEPS.forEach((st, k) => { const s0 = b(st.s), pb = st.pb || 4; whoosh(s0 + b(pb) - .08, .22); if (k < 4) whoosh(s0 + b(6) - .08, .22); });
  tap(b(42) + TAP[1]); whoosh(b(42) + TAP[1] + .1, .3, .22);
  tap(b(48) + TAP[2]);
  for (let k = 1; k <= 3; k++) tic(b(54) + .3 + k * B, .45);
  tap(b(60) + TAP[4]); cash(b(60) + NOTIF5);
  whoosh(b(68) - .14, .3); tic(b(68));
  [71, 74, 77].forEach(x => whoosh(b(x) - .36, .36, .5));
  [80, 82 + 2 / 3, 85 + 1 / 3].forEach(x => whoosh(b(x) - .12, .26));
  for (let k = 0; k < 10; k++) { notif(b(88 + k) + .02, .2, k % 2 ? 1.12 : 1); gnoise(b(88 + k), .06, .15); }
  [88, 90, 92, 94].forEach(x => tic(b(x), .5));

  const buf = await ac.startRendering();
  return buf;
}
function toWav(buf) {
  const ch = buf.numberOfChannels, len = buf.length, sr = buf.sampleRate, dv = new DataView(new ArrayBuffer(44 + len * ch * 2));
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); dv.setUint32(4, 36 + len * ch * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
  dv.setUint16(22, ch, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true);
  ws(36, 'data'); dv.setUint32(40, len * ch * 2, true);
  const data = [...Array(ch)].map((_, i) => buf.getChannelData(i)); let o = 44;
  for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) { dv.setInt16(o, clamp(data[c][i], -1, 1) * 32767, true); o += 2; }
  return new Blob([dv], { type: 'audio/wav' });
}

/* =========================================================
   PRÉVIA E RENDER
   ========================================================= */
let AUDIO = null, actx = null, srcNode = null, playing = false, t0 = 0, off = 0;
const $ = id => document.getElementById(id);
const fmt = t => t.toFixed(2).replace('.', ',') + ' s';
function show(t) { frame(clamp(t, 0, DUR - 1 / FPS)); $('time').textContent = fmt(t); $('seek').value = t; }

async function init() {
  $('status').textContent = 'carregando fotos e fontes…';
  await loadAssets();
  $('status').textContent = 'pronto';
  show(0);
  $('seek').oninput = e => { if (playing) stop(); off = +e.target.value; show(off); };
  $('txt').onchange = e => { CFG.text = e.target.checked; show(off); };
  $('play').onclick = async () => {
    if (playing) return stop();
    if (!AUDIO) { $('status').textContent = 'gerando trilha…'; AUDIO = await renderAudio(); $('status').textContent = 'pronto'; }
    actx = actx || new AudioContext();
    srcNode = actx.createBufferSource(); srcNode.buffer = AUDIO; srcNode.connect(actx.destination);
    srcNode.start(0, off); t0 = actx.currentTime - off; playing = true; $('play').textContent = '❚❚ Pausar';
    const loop = () => { if (!playing) return; const t = actx.currentTime - t0; if (t >= DUR) { stop(); off = 0; return; } show(t); requestAnimationFrame(loop); };
    loop();
  };
  window.READY = true;
}
function stop() { playing = false; off = actx ? actx.currentTime - t0 : off; try { srcNode.stop(); } catch (e) { } $('play').textContent = '▶ Tocar com som'; }

/** Render completo: trilha + quadros enviados ao servidor (render_server.py). */
window.RENDER = async (name = 'master', withText = true, withAudio = true, withCaps = false) => {
  window.PROG = { name, f: 0, total: DUR * FPS, done: false, err: null };
  try {
    const post = p => fetch(p, { method: 'POST' }).then(r => { if (!r.ok) throw new Error(p + ' ' + r.status); });
    if (withAudio) { const buf = await renderAudio(); await fetch(`/audio?name=${name}`, { method: 'POST', body: toWav(buf) }); }
    CFG.text = withText; CFG.caps = withCaps;
    await post(`/start?name=${name}`);
    for (let f = 0; f < DUR * FPS; f++) {
      frame(f / FPS);
      const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .95));
      const r = await fetch(`/frame?name=${name}`, { method: 'POST', body: blob }); if (!r.ok) throw new Error('frame ' + f);
      window.PROG.f = f + 1;
    }
    await post(`/end?name=${name}`);
    window.PROG.done = true;
  } catch (e) { window.PROG.err = String(e); }
  CFG.text = $('txt').checked; CFG.caps = Q.get('legenda') === '1';
};

init();
