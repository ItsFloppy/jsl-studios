/* /studios: the films told by scrolling. The section pins under the header; while it is
   pinned, the scroll runs every film's stills along one vertical arc, the film's text
   standing beside it. Between two films the carousel keeps going (the last stills of one,
   the first of the next) and glides to the other side of the screen while the texts
   cross-fade. Started by initSite() once React has hydrated the page (components/Behaviors.tsx);
   the markup it works on is components/FilmStory.tsx, its styles `.films` in site.css. */

// Tuned on the design file: distance between two stills along the arc, in still heights;
// how far the arc bends; scroll per still, in stage heights. Phone: the carousel's share of
// the stage, a still's width in screen widths (and its largest).
const SPACING = 1.5;
const CURVE = 1;
const FIRST_STILLS = 3; // loaded before the visitor scrolls
const SCROLL_PER_STILL = 0.6;
const MOBILE_SHARE = 0.5;
const MOBILE_CARD = 0.78;
const MOBILE_CARD_MAX = 460;
// Upright only: on its side, a phone shows the text beside the stills (same query in site.css).
const MOBILE_QUERY = '(max-width: 560px), (max-width: 720px) and (min-height: 601px)';

// The timeline, in scroll units: one per still, TRANS from a film's last still to the next
// film's first, a hold of HOLD_OUT at the very end, none at the start. EASE: the half-width
// of the glide as the stage pins and unpins. LAG: how fast the shown position catches up
// with the scroll. SLIDE: how far (px) a text rises out or comes up in.
const TRANS = 1.6;
const HOLD_OUT = 0.4;
const EASE = 0.5;
const LAG = 9;
const SLIDE = 28;

const clamp01 = function (x: number) { return Math.max(0, Math.min(1, x)); };
const smooth = function (x: number) { x = clamp01(x); return x * x * (3 - 2 * x); };

type Keys = { xs: number[]; ys: number[]; m: number[] };

// Key points of the timeline: scroll units → the still in front (g, counted across every
// film's stills). Between them a monotone cubic curve (Fritsch–Carlson): the speed never
// jumps, so the scroll has no corners and no slow start.
function keysFor(counts: number[]): Keys {
  const xs = [0], ys = [0];
  let u = 0, g = 0;
  counts.forEach(function (n, i) {
    for (let k = 1; k < n; k++) { u += 1; g += 1; xs.push(u); ys.push(g); }
    if (i < counts.length - 1) { u += TRANS; g += 1; xs.push(u); ys.push(g); }
  });
  xs.push(u + HOLD_OUT); ys.push(g);
  const n = xs.length, d: number[] = [], m: number[] = [];
  for (let k = 0; k < n - 1; k++) d.push((ys[k + 1] - ys[k]) / (xs[k + 1] - xs[k]));
  for (let k = 0; k < n; k++) {
    if (k === 0) m.push(d[0]);
    else if (k === n - 1) m.push(0);
    else if (d[k - 1] * d[k] <= 0) m.push(0);
    else m.push(2 / (1 / d[k - 1] + 1 / d[k]));
  }
  return { xs, ys, m };
}

function curveAt(keys: Keys, u: number): number {
  const { xs, ys, m } = keys, n = xs.length;
  if (u <= xs[0]) return ys[0];
  if (u >= xs[n - 1]) return ys[n - 1];
  let k = 0;
  while (u > xs[k + 1]) k++;
  const h = xs[k + 1] - xs[k], t = (u - xs[k]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h * m[k + 1];
}

// Everything else follows g. `mix`: the carousel's side, 1 right, -1 left, in between while
// it crosses. `alpha`: each text's opacity; `dir`: -1 for the one leaving (it rises), 1 for
// the one coming (from below). The outgoing text is gone before the next one shows.
function timeline(counts: number[], g: number) {
  const alpha = counts.map(function () { return 0; });
  const dir = counts.map(function () { return 0; });
  let E = -1;
  for (let i = 0; i < counts.length; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    E += counts[i];
    if (g <= E || i === counts.length - 1) { alpha[i] = 1; return { mix: side, alpha, dir }; }
    if (g < E + 1) {
      const x = g - E;
      alpha[i] = 1 - smooth(x / 0.45); dir[i] = -1;
      alpha[i + 1] = smooth((x - 0.55) / 0.45); dir[i + 1] = 1;
      return { mix: side - 2 * side * smooth(x), alpha, dir };
    }
  }
  return { mix: 1, alpha, dir };
}

// The stage pins with a glide: its content slows into place as it pins and starts leaving a
// little before it unpins, instead of stopping dead. In stage steps; `raw` is the scroll in
// units, unclamped, `U` the timeline's length.
function shiftAt(raw: number, U: number): number {
  let d = 0;
  if (raw > -EASE && raw < EASE) d = raw < 0 ? (raw + EASE) ** 2 / (4 * EASE) : -(raw - (raw + EASE) ** 2 / (4 * EASE));
  const v = raw - U;
  if (v > -EASE && v < EASE) d = v <= 0 ? -((v + EASE) ** 2) / (4 * EASE) : -((v - EASE) ** 2) / (4 * EASE);
  return d;
}

let started = false;

export function filmsBind() {
  const root = document.querySelector<HTMLElement>('[data-films]');
  const stage = root && root.querySelector<HTMLElement>('.films-stage');
  const inner = root && root.querySelector<HTMLElement>('.films-inner');
  if (started || !root || !stage || !inner) return;
  const infos = Array.prototype.slice.call(root.querySelectorAll('[data-film-info]')) as HTMLElement[];
  const stills = Array.prototype.slice.call(root.querySelectorAll('[data-still]')) as HTMLElement[];
  if (!infos.length || !stills.length) return;
  started = true;
  const section = root, box = stage, host = inner;

  const counts = infos.map(function (el) { return Math.max(1, parseInt(el.getAttribute('data-film-info') || '', 10) || 1); });
  // Which film each still belongs to.
  const filmOf: number[] = [];
  counts.forEach(function (n, i) { for (let k = 0; k < n; k++) filmOf.push(i); });
  if (filmOf.length !== stills.length) {
    // No story: the page stays as it reads, its stills loading as they come near.
    root.querySelectorAll('.is-waiting').forEach(function (img) { img.classList.remove('is-waiting'); });
    return;
  }
  const bars = infos.map(function (el) { return el.querySelector<HTMLElement>('.film-bar span'); });
  const keys = keysFor(counts);
  const U = counts.reduce(function (a, n) { return a + n - 1; }, 0) + TRANS * (counts.length - 1) + HOLD_OUT;
  const reduce = !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = window.matchMedia ? window.matchMedia(MOBILE_QUERY) : null;

  // The carousel is decorative: each still's alt is read in the page's flow version only.
  root.querySelectorAll('.film-stills').forEach(function (el) { el.setAttribute('aria-hidden', 'true'); });
  section.classList.add('is-narrative');

  // Sizes, set by layout(): stage height, header offset, scroll per unit, the stage's width,
  // gutter and the carousel's width; a still's size; the carousel's height (shorter than
  // the stage on a phone, where the text sits below it); each text's scale to fit.
  let mobile = false, stageH = 0, headH = 0, step = 1, W = 0, gut = 0, Wc = 0, A = 0;
  let cw = 0, ch = 0, boxH = 0;
  let fit: number[] = [];
  // Last values written, to leave unchanged styles alone.
  const last: Record<string, string>[] = stills.map(function () { return {}; }).concat(infos.map(function () { return {}; }));
  const put = function (el: HTMLElement, slot: number, prop: string, value: string) {
    if (last[slot][prop] === value) return;
    last[slot][prop] = value;
    el.style.setProperty(prop, value);
  };

  function layout() {
    mobile = !!phone && phone.matches;
    stageH = box.offsetHeight;
    headH = parseFloat(getComputedStyle(box).top) || 0;
    step = stageH * SCROLL_PER_STILL;
    section.style.height = Math.round(stageH + U * step) + 'px';
    W = host.clientWidth;
    gut = Math.max(18, Math.min(72, window.innerWidth * 0.044));
    Wc = W - 2 * gut;
    A = mobile ? W : Wc * 0.62;
    cw = mobile ? Math.min(W * MOBILE_CARD, MOBILE_CARD_MAX) : Math.min(A * 0.6, 560);
    ch = cw * 9 / 16;
    stills.forEach(function (el) {
      el.style.width = cw + 'px';
      el.style.height = ch + 'px';
    });
    last.forEach(function (o) { for (const p in o) delete o[p]; });
    infos.forEach(function (el) { el.style.top = ''; el.style.transform = ''; });
    if (mobile) {
      // The text sits below the carousel. A long one takes height from the carousel rather
      // than run off the screen, as long as the still in front keeps a margin round it; on
      // a short phone, what still does not fit is scaled down rather than cut.
      const tallest = Math.max.apply(null, infos.map(function (el) { return el.offsetHeight; }));
      boxH = Math.max(ch + 16, Math.min(stageH * MOBILE_SHARE, stageH - tallest - 16));
      infos.forEach(function (el) { el.style.top = Math.round(boxH + 16) + 'px'; });
      fit = infos.map(function (el) { return Math.min(1, (stageH - boxH - 16) / Math.max(1, el.offsetHeight)); });
    } else {
      // Beside the carousel, centred: a text taller than the stage (a short landscape
      // screen) is scaled down to fit rather than cut.
      boxH = stageH;
      fit = infos.map(function (el) { return Math.min(1, (stageH - 32) / Math.max(1, el.offsetHeight)); });
    }
  }

  let u = 0, target = 0, raw = 0;

  function render() {
    const g = curveAt(keys, u);
    const t = timeline(counts, g);
    const mix = mobile ? 0 : t.mix;
    // The carousel's box: on a wide screen the 62% opposite the text, gliding across
    // between films; on a phone the full width, at the top.
    const left = mobile ? 0 : gut + Wc * 0.38 * (t.mix + 1) / 2;
    const cx = left + A / 2, cy = boxH / 2;
    host.style.perspectiveOrigin = cx.toFixed(1) + 'px ' + cy.toFixed(1) + 'px';
    host.style.transform = 'translate3d(0,' + (shiftAt(raw, U) * step).toFixed(1) + 'px,0)';

    // The arc: a still's place along it from how far it is from the one in front.
    const s = ch * SPACING, R = s * 1.8;
    stills.forEach(function (el, k) {
      const a = (k - g) * s / R, far = Math.abs(a);
      let op = clamp01(1.15 - far * 0.75);
      // On a phone the carousel stays put: a film's stills fade out completely with its
      // text before the next film's fade in with theirs.
      if (mobile) op *= t.alpha[filmOf[k]];
      if (far > 1.35 || op < 0.01) { put(el, k, 'visibility', 'hidden'); return; }
      put(el, k, 'visibility', 'visible');
      const x = cx - cw / 2 + mix * R * (1 - Math.cos(a)) * 0.75 * CURVE;
      const y = cy - ch / 2 + R * Math.sin(a);
      const z = -R * (1 - Math.cos(a)) * 1.1;
      put(el, k, 'transform', 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateX(' + (-a).toFixed(4) + 'rad) rotateY(' + (mix * a * 0.35).toFixed(4) + 'rad) rotateZ(' + (-mix * Math.sin(a) * 0.12).toFixed(4) + 'rad)');
      put(el, k, 'opacity', op.toFixed(3));
      put(el, k, 'z-index', String(100 - Math.round(far * 30)));
    });

    let S = 0;
    infos.forEach(function (el, i) {
      const slot = stills.length + i, n = counts[i], a = t.alpha[i];
      const dy = (1 - a) * SLIDE * (t.dir[i] || 0);
      put(el, slot, 'opacity', a.toFixed(3));
      put(el, slot, 'visibility', a > 0.01 ? 'visible' : 'hidden');
      const scale = fit[i] < 1 ? ' scale(' + fit[i].toFixed(3) + ')' : '';
      put(el, slot, 'transform', (mobile ? '' : 'translateY(-50%) ') + 'translate3d(0,' + dy.toFixed(1) + 'px,0)' + scale);
      // A text on its way out or not yet in: not focusable, not read out.
      const off = a <= 0.5;
      if (el.inert !== off) el.inert = off;
      const bar = bars[i];
      if (bar) put(bar, slot, '--fill', (n > 1 ? clamp01((g - S) / (n - 1)) : 1).toFixed(4));
      S += n;
    });
  }

  // One loop: each frame reads the scroll, eases the shown position towards it and draws.
  // It stops once there is nothing left to move, and while the section is off screen.
  let raf = 0, lastT = 0, inView = true;
  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0);
    lastT = now;
    raw = (headH - section.getBoundingClientRect().top) / step;
    target = Math.max(0, Math.min(U, raw));
    u = reduce ? target : u + (target - u) * (1 - Math.exp(-dt * LAG));
    if (Math.abs(target - u) < 0.001) u = target;
    render();
    if (u !== target && inView && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function play() {
    if (raf || !inView || document.hidden) return;
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }
  // Coming in, the shown position starts where the scroll is, not where it was left.
  function jump() {
    raw = (headH - section.getBoundingClientRect().top) / step;
    u = target = Math.max(0, Math.min(U, raw));
    render();
  }

  layout();
  jump();
  window.addEventListener('scroll', play, { passive: true });
  window.addEventListener('resize', function () { layout(); jump(); });
  document.addEventListener('visibilitychange', play);
  // Text heights settle once the fonts are in.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); jump(); });

  const imgs = Array.prototype.slice.call(root.querySelectorAll('.film-still img')) as HTMLImageElement[];
  // The stills wait without a box (is-waiting, in the markup): lazy is not enough, as they are
  // all near the screen, in the flow and then stacked in one place.
  const load = function (list: HTMLImageElement[]) {
    list.forEach(function (img) { img.classList.remove('is-waiting'); img.loading = 'eager'; });
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (ents) {
      // Several crossings can queue up before the callback runs; the last one is current.
      inView = ents[ents.length - 1].isIntersecting;
      if (inView) jump();
    }).observe(section);
    // Every still loads as the section comes near: one turning into view must not arrive blank.
    // On a phone the section is near from the start, and its stills would compete with the
    // hero's photo: at the top of the page only the first few load, once the page itself has,
    // and the others at the first scroll.
    const start = function () {
      if (window.scrollY > 0) return load(imgs);
      load(imgs.slice(0, FIRST_STILLS));
      window.addEventListener('scroll', function () { load(imgs); }, { once: true, passive: true });
    };
    const near = new IntersectionObserver(function (ents) {
      if (!ents.some(function (e) { return e.isIntersecting; })) return;
      near.disconnect();
      if (document.readyState === 'complete' || window.scrollY > 0) start();
      else window.addEventListener('load', start, { once: true });
    }, { rootMargin: '800px 0px' });
    near.observe(section);
  } else {
    load(imgs);
  }
}
