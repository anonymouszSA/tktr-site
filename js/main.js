/* =========================================================
   TKTR® · Independent Streetwear · main.js
   ========================================================= */

/* ---------- CONFIGURAÇÃO (edite aqui) ---------- */
const CONFIG = {
  whatsapp: '',          // ex: '5511999999999' (DDI + DDD + número). Usado em "Finalizar pedido".
  freeShipping: 299,     // valor mínimo para frete grátis
  pixDiscount: 0.10,     // 10% de desconto no Pix
  installments: 6,       // parcelas sem juros
};

/* ---------- PRODUTOS (edite nomes, preços e fotos aqui) ---------- */
const PRODUCTS = [
  { id: 'lua-de-sangue', group: 'drop', name: 'Lua de Sangue', col: 'Samurai · Oversized', img: 'samurai-1', price: 149.9, old: 189.9, badge: 'Mais desejada',
    desc: 'Samurai sob a lua vermelha, entre o castelo e as cerejeiras. Estampa grande nas costas e logo TKTR® no topo.' },
  { id: 'ronin', group: 'drop', name: 'Ronin', col: 'Samurai · Oversized', img: 'samurai-2', price: 149.9, old: 189.9,
    desc: 'O guerreiro sem mestre, chapéu de palha e lâmina em punho. Faixa vertical vermelha e o kanji 戦.' },
  { id: 'duas-laminas', group: 'drop', name: 'Duas Lâminas', col: 'Samurai · Oversized', img: 'samurai-3', price: 149.9, old: 189.9,
    desc: 'Silhueta com duas katanas diante do círculo vermelho e escrita japonesa na vertical.' },
  { id: 'ryu', group: 'drop', name: 'Ryū', col: 'Samurai · Oversized', img: 'samurai-4', price: 159.9, old: 199.9, badge: 'Novo',
    desc: 'Dragão prateado envolvendo o samurai, linha vermelha central e logo TKTR® na base.' },
  { id: 'torii', group: 'drop', name: 'Torii', col: 'Samurai · Oversized', img: 'samurai-5', price: 149.9, old: 189.9,
    desc: 'O portal vermelho, a névoa e as cerejeiras. A travessia entre dois mundos.' },
  { id: 'katana', group: 'drop', name: 'Katana', col: 'Samurai · Oversized', img: 'samurai-6', price: 149.9, old: 189.9, badge: 'Últimas peças',
    desc: 'Katana vertical atravessando o logo TKTR® e a lua de sangue.' },

  { id: 'signature-preta', group: 'essentials', name: 'Signature Preta', col: 'Essentials · Oversized', img: 'ur-flat', price: 119.9,
    desc: 'O logo signature em prata com órbita vermelha no peito. A peça que define a marca.' },
  { id: 'signature-branca', group: 'essentials', name: 'Signature Branca', col: 'Essentials · Oversized', img: 'ur-white', price: 119.9,
    desc: 'A versão branca do clássico, com logo em preto, prata e vermelho.' },
  { id: 'sen', group: 'essentials', name: '戦 Sen', col: 'Essentials · Costas', img: 'ur-back', price: 129.9, badge: 'Novo',
    desc: 'Kanji 戦 (batalha) gigante nas costas, com respingos vermelhos e estrelas de quatro pontas.' },
  { id: 'pingente-estrela', group: 'essentials', name: 'Pingente Estrela', col: 'Acessórios · Aço', img: 'ed-necklace', price: 79.9, sizes: ['Único'],
    desc: 'Corrente grumet com pingente da estrela de quatro pontas, símbolo da TKTR®.' },
];
const SIZES = ['P', 'M', 'G', 'GG', 'XG'];

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const imgPath = n => `assets/img/${n}.jpg`;
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/* =========================================================
   RENDER PRODUTOS
   ========================================================= */
function renderProducts() {
  $$('[data-products]').forEach(grid => {
    const list = PRODUCTS.filter(p => p.group === grid.dataset.products);
    grid.innerHTML = list.map((p, i) => {
      const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
      return `
      <article class="card reveal" style="--d:${(i % 4) * 0.08}s" data-id="${p.id}">
        <div class="card__inner">
          <div class="card__media">
            <img src="${imgPath(p.img)}" alt="${p.name}: ${p.desc}" loading="lazy" decoding="async">
            <div class="card__badges">
              ${off ? `<span class="badge badge--red">-${off}%</span>` : ''}
              ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
            </div>
            ${p.group === 'drop' ? `<span class="card__num">${String(i + 1).padStart(2, '0')}</span>` : ''}
            <button class="card__open" aria-label="Ver ${p.name}" data-open="${p.id}"></button>
            <div class="card__quick">
              <button class="btn btn--light" data-open="${p.id}"><span>Comprar</span></button>
            </div>
          </div>
          <div class="card__body">
            <div>
              <h3 class="card__name">${p.name}</h3>
              <span class="card__col">${p.col}</span>
            </div>
            <div class="price">
              ${p.old ? `<s>${brl(p.old)}</s>` : ''}
              <b>${brl(p.price)}</b>
              <small>${brl(p.price * (1 - CONFIG.pixDiscount))} no Pix</small>
            </div>
          </div>
        </div>
      </article>`;
    }).join('');
  });
}

/* =========================================================
   PRELOADER
   ========================================================= */
function preloader() {
  const el = $('.preloader');
  const bar = $('.preloader__bar span');
  const hero = $('.hero');
  const finish = () => {
    document.body.classList.remove('is-loading');
    hero.classList.add('is-in');
    // o vídeo (4,6 MB) só começa a baixar depois que a página abriu;
    // até lá aparece a foto de capa (poster)
    if (!reduced) {
      const v = $('.hero__video'), s = $('source', v);
      s.src = s.dataset.src; v.load();
      v.play().catch(() => {});
    }
  };
  if (reduced) { el.remove(); finish(); return; }

  const start = performance.now();
  const assets = [...$$('img', $('.hero')), $('.header__logo img')];
  let loaded = 0;
  const tick = () => { loaded++; bar.style.width = `${(loaded / (assets.length + 1)) * 100}%`; };
  const waits = assets.map(img => img.complete ? (tick(), null) : new Promise(r => { img.onload = img.onerror = () => { tick(); r(); }; }));
  const fonts = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
  const timeout = new Promise(r => setTimeout(r, 2500)); // nunca trava o site

  Promise.race([Promise.all([...waits, fonts]), timeout]).then(() => {
    bar.style.width = '100%';
    const wait = Math.max(0, 1300 - (performance.now() - start));
    setTimeout(() => {
      el.classList.add('is-slash');
      setTimeout(() => { el.classList.add('is-done'); finish(); }, 380);
      setTimeout(() => el.remove(), 1600);
    }, wait);
  });
}

/* =========================================================
   MARQUEES
   ========================================================= */
function marquees() {
  $$('.marquee').forEach(m => {
    const track = $('.marquee__track', m);
    const original = track.innerHTML;
    // repete o conteúdo até cobrir 2x a largura da tela (loop contínuo sem buraco)
    let guard = 0;
    while (track.scrollWidth < window.innerWidth * 2 && guard++ < 10) track.innerHTML += original;
    track.innerHTML += track.innerHTML;
    $$(':scope > *', track).forEach((n, i) => { if (i >= track.children.length / 2) n.setAttribute('aria-hidden', 'true'); });
    const speed = +m.dataset.speed || 50; // px por segundo
    track.style.setProperty('--dur', `${track.scrollWidth / 2 / speed}s`);
  });
}

/* =========================================================
   ESTRELAS DO HERO
   ========================================================= */
function sparks() {
  const box = $('.hero__sparks');
  if (!box || reduced) return;
  const star = '<svg viewBox="0 0 24 24"><path d="M12 0c.6 6.5 1.6 10.6 12 12-10.4 1.4-11.4 5.5-12 12-.6-6.5-1.6-10.6-12-12C10.4 10.6 11.4 6.5 12 0Z"/></svg>';
  const n = window.innerWidth < 700 ? 10 : 22;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'spark';
    s.innerHTML = star;
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${6 + Math.random() * 18}px;--t:${2.5 + Math.random() * 4}s;--dl:${Math.random() * 5}s`;
    box.appendChild(s);
  }
}

/* =========================================================
   HEADER / MENU
   ========================================================= */
function header() {
  const h = $('.header');
  let last = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    h.classList.toggle('is-scrolled', y > 40);
    h.classList.toggle('is-hidden', y > last && y > 500 && !document.body.classList.contains('menu-open'));
    last = y;
  }, { passive: true });

  const burger = $('.burger'), nav = $('.mobile-nav');
  const toggle = open => {
    burger.setAttribute('aria-expanded', open);
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    $$('a', nav).forEach((a, i) => a.style.transitionDelay = open ? `${0.15 + i * 0.06}s` : '0s');
  };
  burger.addEventListener('click', () => toggle(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach(a => a.addEventListener('click', () => toggle(false)));
}

/* =========================================================
   SPLIT TEXT + REVEALS
   ========================================================= */
function splitWords(el) {
  let i = 0;
  const walk = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'w';
          w.innerHTML = `<span style="--i:${i++}">${part}</span>`;
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') walk(child);
    });
  };
  walk(el);
}

function reveals() {
  $$('.split').forEach(splitWords);
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.dataset.count !== undefined) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, .split, .slash-line, [data-count]').forEach(el => io.observe(el));
}

function countUp(el) {
  const end = +el.dataset.count;
  const from = end > 1000 ? end - 60 : 0;
  const dur = 1600, t0 = performance.now();
  const step = t => {
    const p = clamp((t - t0) / dur, 0, 1);
    const eased = 1 - Math.pow(1 - p, 4);
    el.textContent = String(Math.round(from + (end - from) * eased)).padStart(end < 10 ? 2 : 1, '0');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* =========================================================
   CONTAGEM REGRESSIVA
   ========================================================= */
function countdown() {
  const box = $('.countdown');
  if (!box) return;
  const end = new Date(box.dataset.deadline).getTime();
  const set = (k, v) => { const b = $(`[data-cd="${k}"]`, box); const s = String(v).padStart(2, '0'); if (b.textContent !== s) b.textContent = s; };
  const run = () => {
    let d = Math.max(0, end - Date.now()) / 1000;
    set('d', Math.floor(d / 86400)); d %= 86400;
    set('h', Math.floor(d / 3600)); d %= 3600;
    set('m', Math.floor(d / 60));
    set('s', Math.floor(d % 60));
  };
  run(); setInterval(run, 1000);
}

/* =========================================================
   CARDS: tilt 3D + brilho que segue o mouse
   ========================================================= */
function tilt() {
  if (!finePointer || reduced) return;
  // cada card cuida só de si; atualização no máximo 1x por frame.
  // a posição do card só é medida de novo se a página rolou desde a última medida.
  let scrollVer = 0;
  addEventListener('scroll', () => { scrollVer++; }, { passive: true });
  $$('.card').forEach(card => {
    const inner = $('.card__inner', card), media = $('.card__media', card);
    let r, ver = -1, raf = 0, ev;
    const apply = () => {
      raf = 0;
      if (ver !== scrollVer) { r = card.getBoundingClientRect(); ver = scrollVer; }
      const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      inner.style.transform = `rotateY(${(x - .5) * 10}deg) rotateX(${(.5 - y) * 8}deg)`;
      media.style.setProperty('--mx', `${x * 100}%`);
      media.style.setProperty('--my', `${y * 100}%`);
    };
    card.addEventListener('pointerenter', () => { ver = -1; });
    card.addEventListener('pointermove', e => { ev = e; if (!raf) raf = requestAnimationFrame(apply); }, { passive: true });
    card.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); raf = 0; inner.style.transform = ''; });
  });
}

/* =========================================================
   BOTÕES MAGNÉTICOS + CURSOR
   ========================================================= */
function magnetic() {
  if (!finePointer || reduced) return;
  $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
}

function cursor() {
  if (!finePointer || reduced) { $('.cursor')?.remove(); return; }
  const dot = $('.cursor__dot'), ring = $('.cursor__ring'), wrap = $('.cursor');
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, running = false, hover = false;
  // o loop só roda enquanto o anel está se movendo; parado = zero custo
  const loop = () => {
    rx += (x - rx) * .2; ry += (y - ry) * .2;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
    if (Math.abs(x - rx) + Math.abs(y - ry) > .3) requestAnimationFrame(loop); else running = false;
  };
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.addEventListener('pointerover', e => {
    const h = !!e.target.closest('a, button, .card, summary, input, .look');
    if (h !== hover) { hover = h; wrap.classList.toggle('is-hover', h); }
  });
}

/* =========================================================
   SCROLL: parallax, lookbook horizontal, manifesto
   ========================================================= */
function scrollScenes() {
  const parallax = $$('.parallax');
  const look = $('.lookbook'), track = $('.lookbook__track'), sticky = $('.lookbook__sticky'), prog = $('.lookbook__progress span');
  const man = $('.manifesto'), manText = $('.manifesto__text'), manKanji = $('.manifesto__kanji');
  const heroVideo = $('.hero__video');

  // quebra o manifesto em palavras
  const words = [];
  const wrapWords = node => {
    [...node.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) return f.appendChild(document.createTextNode(' '));
          const s = document.createElement('span'); s.className = 'mw'; s.textContent = p; words.push(s); f.appendChild(s);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1) wrapWords(c);
    });
  };
  wrapWords(manText);

  let isDesktop, lit = 0;
  const layout = () => {
    isDesktop = innerWidth > 900 && !reduced;
    if (isDesktop) {
      const dist = track.scrollWidth - (innerWidth - track.offsetLeft) ;
      look.style.height = `${dist + innerHeight}px`;
      look._dist = Math.max(0, dist);
    } else {
      look.style.height = '';
      track.style.transform = '';
    }
  };

  const update = () => {
    const vh = innerHeight;
    if (!reduced) {
      parallax.forEach(p => {
        const r = p.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const c = (r.top + r.height / 2 - vh / 2);
        p.style.transform = `translate3d(0, ${c * -(+p.dataset.speed || .1)}px, 0)`;
      });
      // vídeo do hero afasta e escurece ao rolar (só enquanto está na tela)
      if (scrollY < vh * 1.2 && heroVisible) {
        heroVideo.style.transform = `scale(${1.08 + scrollY / vh * .15}) translateY(${scrollY * .25}px)`;
        heroVideo.style.opacity = 1 - clamp(scrollY / vh, 0, .7);
      }
    }

    if (isDesktop) {
      const r = look.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - vh), 0, 1);
      track.style.transform = `translate3d(${-p * look._dist}px, 0, 0)`;
      prog.style.transform = `scaleX(${p})`;
    }

    const mr = man.getBoundingClientRect();
    if (mr.top < vh && mr.bottom > 0) {
      const p = clamp((vh * .9 - mr.top) / (mr.height * .45 + vh * .55), 0, 1);
      const n = Math.floor(p * words.length);
      // só mexe nas palavras que mudaram de estado
      if (n !== lit) {
        for (let i = Math.min(n, lit); i < Math.max(n, lit); i++) words[i].classList.toggle('is-on', i < n);
        lit = n;
      }
      manKanji.style.setProperty('--rot', `${(p - .5) * 20}deg`);
      manKanji.style.setProperty('--sc', `${.85 + p * .3}`);
    }
  };

  // pausa vídeo + animações do hero e marquees quando saem da tela
  let heroVisible = true;
  const offIO = new IntersectionObserver(entries => entries.forEach(e => {
    e.target.classList.toggle('is-off', !e.isIntersecting);
    if (e.target.classList.contains('hero')) {
      heroVisible = e.isIntersecting;
      if (!heroVideo.currentSrc) return;
      if (e.isIntersecting) heroVideo.play().catch(() => {}); else heroVideo.pause();
    }
  }), { rootMargin: '100px 0px' });
  [$('.hero'), ...$$('.marquee')].forEach(el => offIO.observe(el));

  let resizeT;
  layout(); update();
  addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { layout(); update(); }, 150); });
  addEventListener('load', () => { layout(); update(); });
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { update(); ticking = false; });
  }, { passive: true });
}

/* =========================================================
   CARRINHO
   ========================================================= */
const Cart = {
  items: JSON.parse(localStorage.getItem('tktr-cart') || '[]'),
  save() { localStorage.setItem('tktr-cart', JSON.stringify(this.items)); this.render(); },
  add(id, size) {
    const it = this.items.find(i => i.id === id && i.size === size);
    it ? it.qty++ : this.items.push({ id, size, qty: 1 });
    this.save();
  },
  change(idx, d) { this.items[idx].qty += d; if (this.items[idx].qty < 1) this.items.splice(idx, 1); this.save(); },
  remove(idx) { this.items.splice(idx, 1); this.save(); },
  count() { return this.items.reduce((s, i) => s + i.qty, 0); },
  total() { return this.items.reduce((s, i) => s + PRODUCTS.find(p => p.id === i.id).price * i.qty, 0); },
  render() {
    const box = $('.cart'), list = $('.cart__items');
    const count = this.count(), total = this.total();
    $('.cart-btn__count').textContent = count;
    $('.cart__qty').textContent = `(${count})`;
    box.classList.toggle('is-empty', !count);
    list.innerHTML = this.items.map((i, idx) => {
      const p = PRODUCTS.find(x => x.id === i.id);
      return `<li class="citem">
        <img src="${imgPath(p.img)}" alt="">
        <div><h4>${p.name}</h4><small>Tam. ${i.size}</small><br>
          <div class="qty"><button data-q="${idx}" data-d="-1" aria-label="Diminuir">−</button><span>${i.qty}</span><button data-q="${idx}" data-d="1" aria-label="Aumentar">+</button></div>
        </div>
        <div class="citem__right"><b>${brl(p.price * i.qty)}</b><button class="citem__rm" data-rm="${idx}">Remover</button></div>
      </li>`;
    }).join('');
    $('.cart__subtotal').textContent = brl(total);
    $('.cart__pix').textContent = brl(total * (1 - CONFIG.pixDiscount));
    const left = CONFIG.freeShipping - total;
    $('.ship').classList.toggle('is-free', left <= 0);
    $('.ship__msg').innerHTML = left > 0
      ? `Faltam <b>${brl(left)}</b> para o <b>frete grátis</b>`
      : `<b>Frete grátis</b> garantido ✦`;
    $('.ship__bar span').style.width = `${clamp(total / CONFIG.freeShipping, 0, 1) * 100}%`;
  },
  open() { $('.cart').classList.add('is-open'); $('.cart').setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; },
  close() { $('.cart').classList.remove('is-open'); $('.cart').setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; },
};

function cartUI() {
  Cart.render();
  $('.cart-btn').addEventListener('click', () => Cart.open());
  $$('[data-close-cart]').forEach(b => b.addEventListener('click', () => Cart.close()));
  $('.cart__items').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) Cart.change(+q.dataset.q, +q.dataset.d);
    if (rm) Cart.remove(+rm.dataset.rm);
  });
  const checkout = () => {
    if (!CONFIG.whatsapp) { toast('Configure o número do WhatsApp em js/main.js (CONFIG.whatsapp)'); return; }
    const lines = Cart.items.map(i => { const p = PRODUCTS.find(x => x.id === i.id); return `• ${i.qty}x ${p.name} (${i.size}): ${brl(p.price * i.qty)}`; });
    const msg = `Olá TKTR®! Quero finalizar meu pedido:\n\n${lines.join('\n')}\n\nSubtotal: ${brl(Cart.total())}`;
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };
  $('.cart__checkout').addEventListener('click', checkout);
  $$('.js-whats').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    CONFIG.whatsapp ? window.open(`https://wa.me/${CONFIG.whatsapp}`, '_blank', 'noopener') : toast('Configure o número do WhatsApp em js/main.js');
  }));
}

/* =========================================================
   QUICK VIEW
   ========================================================= */
function quickView() {
  const modal = $('#quickview');
  let current = null, size = null, lastFocus = null;

  const open = id => {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    current = p; size = null; lastFocus = document.activeElement;
    const img = $('.qv__media img', modal);
    img.src = imgPath(p.img); img.alt = p.name;
    $('.qv__col', modal).textContent = p.col;
    $('.qv__name', modal).textContent = p.name;
    const pix = p.price * (1 - CONFIG.pixDiscount);
    $('.qv__price', modal).innerHTML = `<b>${brl(p.price)}</b>${p.old ? `<s>${brl(p.old)}</s>` : ''}
      <small><em>${brl(pix)} no Pix</em> · ou ${CONFIG.installments}x de ${brl(p.price / CONFIG.installments)} sem juros</small>`;
    $('.qv__desc', modal).textContent = p.desc;
    const sizes = p.sizes || SIZES;
    $('.sizes__opts', modal).innerHTML = sizes.map(s => `<button type="button" class="size" aria-pressed="false">${s}</button>`).join('');
    $('.js-guide', modal).hidden = !!p.sizes;
    $('.guide', modal).hidden = true;
    if (sizes.length === 1) { size = sizes[0]; $('.size', modal).setAttribute('aria-pressed', 'true'); }
    const pct = 55 + hash(p.id) % 38;
    $('.stock__bar span', modal).style.width = '0';
    $('.stock small', modal).textContent = p.group === 'drop' ? `Edição limitada · ${pct}% do lote vendido` : 'Em estoque · envio em até 3 dias úteis';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => { $('.stock__bar span', modal).style.width = `${p.group === 'drop' ? pct : 30}%`; }));
    $('.modal__close', modal).focus();
  };
  const close = () => {
    modal.hidden = true;
    if (!$('.cart').classList.contains('is-open')) document.body.style.overflow = '';
    lastFocus?.focus?.();
  };

  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); open(o.dataset.open); }
  });
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', close));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!modal.hidden) close();
    else if ($('.cart').classList.contains('is-open')) Cart.close();
  });
  $('.sizes__opts', modal).addEventListener('click', e => {
    const b = e.target.closest('.size'); if (!b) return;
    $$('.size', modal).forEach(x => x.setAttribute('aria-pressed', x === b));
    size = b.textContent;
  });
  $('.js-guide', modal).addEventListener('click', () => { const g = $('.guide', modal); g.hidden = !g.hidden; });

  $('.qv__add', modal).addEventListener('click', () => {
    if (!size) {
      const f = $('.sizes', modal);
      f.classList.remove('is-shake'); void f.offsetWidth; f.classList.add('is-shake');
      toast('Escolha um tamanho');
      return;
    }
    flyToCart($('.qv__media img', modal));
    Cart.add(current.id, size);
    toast(`${current.name} (${size}) na sacola`);
    close();
  });
}

function flyToCart(srcImg) {
  const btn = $('.cart-btn');
  const bump = () => { btn.classList.remove('is-bump'); void btn.offsetWidth; btn.classList.add('is-bump'); };
  if (reduced) return bump();
  const a = srcImg.getBoundingClientRect(), b = btn.getBoundingClientRect();
  const f = document.createElement('img');
  f.src = srcImg.src; f.className = 'fly';
  f.style.left = `${a.left + a.width / 2 - 35}px`; f.style.top = `${a.top + a.height / 2 - 45}px`;
  document.body.appendChild(f);
  requestAnimationFrame(() => {
    f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.2) rotate(-20deg)`;
    f.style.opacity = '.3';
  });
  setTimeout(() => { f.remove(); bump(); }, 900);
}

/* =========================================================
   NEWSLETTER + TOAST
   ========================================================= */
function club() {
  const form = $('.club__form'), msg = $('.club__msg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = $('input', form);
    if (!input.checkValidity() || !input.value) { msg.textContent = 'Digite um e-mail válido.'; input.focus(); return; }
    // TODO: conectar com sua ferramenta de e-mail (Klaviyo, Mailchimp, RD Station...)
    msg.textContent = 'Bem-vindo ao clã 戦 Você vai saber dos drops antes de todo mundo.';
    form.reset();
  });
}

let toastTimer;
function toast(text) {
  const t = $('.toast');
  t.textContent = text;
  t.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('is-show'), 2600);
}

/* =========================================================
   INIT
   ========================================================= */
renderProducts();
marquees();
sparks();
header();
reveals();
countdown();
tilt();
magnetic();
cursor();
scrollScenes();
cartUI();
quickView();
club();
preloader();
