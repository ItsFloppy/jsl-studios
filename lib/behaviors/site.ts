/* JSL Studios — shared behaviors, ported from the JSL Studios Claude Design file.
   Plain DOM code, started by components/Behaviors.tsx once React has hydrated the page:
   before that, React owns the markup and any change made to it would be undone. */

export function reduced(): boolean {
  return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion:reduce)').matches;
}

/* ---------- Scroll reveal ---------- */

let io: IntersectionObserver | null = null;
let revealSafety: ReturnType<typeof setTimeout> | undefined;

// `renderedOnly` leaves alone elements with no box — those inside a hidden About tab —
// so the safety timeout doesn't spend their reveal before the tab is ever opened.
function showAll(renderedOnly?: boolean) {
  document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-shown])').forEach(function (el) {
    if (renderedOnly && !el.getClientRects().length) return;
    markShown(el);
  });
}

// The per-element delay only staggers the reveal; once that has played it would also
// postpone every later transition on the element (e.g. a Production card's hover border).
// A reveal cut short (its tab hidden mid-fade) fires transitioncancel instead of
// transitionend, and ends it just the same.
function clearDelayAfterReveal(el: HTMLElement) {
  if (!el.style.transitionDelay) return;
  const done = function (e: TransitionEvent) {
    if (e.target !== el || e.propertyName !== 'opacity') return;
    el.style.transitionDelay = '';
    el.removeEventListener('transitionend', done);
    el.removeEventListener('transitioncancel', done);
  };
  el.addEventListener('transitionend', done);
  el.addEventListener('transitioncancel', done);
}

// Every way an element gets revealed (on scroll, at once, by the safety timeout) goes
// through here, so none of them leaves the stagger delay or an observer behind.
function markShown(el: HTMLElement) {
  if (io) io.unobserve(el);
  clearDelayAfterReveal(el);
  el.setAttribute('data-shown', '1');
}

export function reveal() {
  const els = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]:not([data-shown])')) as HTMLElement[];
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || reduced()) { showAll(); return; }
  document.body.setAttribute('data-reveal-ready', '1');
  if (!io) {
    io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) markShown(en.target as HTMLElement);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.02 });
  }
  const observer = io;
  clearTimeout(revealSafety);
  revealSafety = setTimeout(function () { showAll(true); }, 4000);
  const vh = window.innerHeight || 800;
  els.forEach(function (el) {
    // An element in a hidden tab has no box, and its all-zero rect would read as "on
    // screen". Observe it instead: it reveals once its tab is shown and it scrolls in.
    const rendered = el.getClientRects().length > 0;
    if (rendered && el.getBoundingClientRect().top < vh * 0.94) { markShown(el); return; }
    const dl = parseFloat(el.getAttribute('data-delay') || '0') || 0;
    el.style.transitionDelay = (dl / 1000) + 's';
    observer.observe(el);
  });
}

/* ---------- Feature card image cycling ---------- */

// A film with several stills cross-fades through them on its own while its card is on
// screen, and stops once the card scrolls away or the browser tab is hidden. Each card
// holds its first still a while before moving on, cards a beat apart from one another, so
// two cards on screen never change at the same moment. Reduced motion keeps the first still.
const CYCLE_MS = 3600;

function cycleBind() {
  if (reduced()) return;
  const cards: { start: () => void; stop: () => void; inView: boolean }[] = [];
  document.querySelectorAll<HTMLElement>('[data-cycle]').forEach(function (el, n) {
    const srcs = (el.getAttribute('data-cycle') || '').split(',');
    if (srcs.length < 2) return;
    const imgs = [el.querySelector<HTMLImageElement>('[data-cycle-img="0"]'), el.querySelector<HTMLImageElement>('[data-cycle-img="1"]')];
    if (!imgs[0] || !imgs[1]) return;
    const pair = imgs as HTMLImageElement[];
    let i = 0, active = 0, busy = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    let wait: ReturnType<typeof setTimeout> | undefined;
    const advance = function () {
      if (busy) return;
      busy = true;
      i = (i + 1) % srcs.length;
      const next = pair[1 - active], prev = pair[active];
      next.src = srcs[i];
      // Cross-fade only once the incoming frame is decoded, so the fade never runs
      // toward a frame that hasn't arrived yet.
      const swap = function () {
        busy = false;
        next.style.opacity = '1';
        prev.style.opacity = '0';
        active = 1 - active;
      };
      if (next.decode) next.decode().then(swap, swap); else swap();
    };
    const card = {
      inView: false,
      start: function () {
        if (timer || wait) return;
        wait = setTimeout(function () {
          wait = undefined;
          advance();
          timer = setInterval(advance, CYCLE_MS);
        }, CYCLE_MS + (n % 3) * 1100);
      },
      stop: function () {
        clearTimeout(wait); wait = undefined;
        clearInterval(timer); timer = undefined;
      }
    };
    cards.push(card);
    if (!('IntersectionObserver' in window)) { card.inView = true; card.start(); return; }
    new IntersectionObserver(function (ents) {
      // Several crossings can queue up before the callback runs; the last one is current.
      card.inView = ents[ents.length - 1].isIntersecting;
      if (card.inView && !document.hidden) card.start(); else card.stop();
    }, { threshold: 0.35 }).observe(el);
  });
  if (!cards.length) return;
  document.addEventListener('visibilitychange', function () {
    cards.forEach(function (c) {
      if (document.hidden || !c.inView) c.stop(); else c.start();
    });
  });
}

/* ---------- Newsletter ---------- */

// Posts to app/api/newsletter/route.ts, which passes the address on to Mailchimp.
function newsletterBind() {
  const form = document.querySelector<HTMLFormElement>('[data-newsletter]');
  if (!form) return;
  const button = form.querySelector('button');
  const email = form.querySelector<HTMLInputElement>('input[name="email"]');
  const trap = form.querySelector<HTMLInputElement>('input[name="website"]');
  const status = form.querySelector('[data-newsletter-status]');
  if (!button || !email) return;
  const say = function (text: string, error: boolean) {
    if (!status) return;
    status.textContent = text;
    status.classList.toggle('error', error);
  };
  let sending = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    sending = true;
    button.disabled = true;
    say('', false);
    const failed = function (error?: string) {
      sending = false;
      button.disabled = false;
      say(error || 'Something went wrong. Please try again.', true);
    };
    fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, website: trap ? trap.value : '' }),
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body: { ok?: boolean; error?: string }) {
          if (!res.ok || !body.ok) return failed(body.error);
          button.textContent = 'Almost done';
          email.disabled = true;
          say('Check your inbox: click the link we just sent to confirm your subscription.', false);
        });
      })
      .catch(function () { failed(); });
  });
}

/* ---------- Home frame ring ---------- */

// The home carousel: its frames on the inside of a cylinder, seen from a little behind its
// axis, so the cards in front are far and small and those at the edges near, large and
// turned inwards. The card coming in front widens, step by step, from upright (4:5) to 16:9,
// pushing its neighbours apart. The ring turns slowly by itself (not with reduced motion),
// slower under the pointer; dragging turns it by hand and lets it coast. It stops while off
// screen or while the tab is hidden. All sizes come from the ring's width: on a phone it is
// flatter and its cards larger.
function ringBind() {
  const root = document.querySelector<HTMLElement>('[data-ring]');
  const stage = root && root.querySelector<HTMLElement>('.ring-stage');
  if (!root || !stage) return;
  const ring = root, host = stage;
  const originals = Array.prototype.slice.call(host.children) as HTMLElement[];
  if (!originals.length) return;

  // Where each frame's focal point sits across it, 0 to 1 (lib/sanity.queries.ts): upright,
  // the frame is cut down around it.
  const focusOf = function (c: HTMLElement) {
    const fx = parseFloat(c.getAttribute('data-focus') || '');
    return isFinite(fx) ? Math.min(1, Math.max(0, fx / 100)) : 0.5;
  };

  // The card images load once the ring comes near the screen, all of them: a card turning
  // into view must not arrive blank.
  const loadAll = function () {
    host.querySelectorAll('img').forEach(function (img) { img.loading = 'eager'; });
  };

  let cards: HTMLElement[] = originals.slice();
  let focus: number[] = [];
  let images: (HTMLImageElement | null)[] = [];
  // Spacing along the ring, its radius, a card's size upright and in front (wide), the
  // camera's distance (perspective) and how far back the front of the ring stands.
  let s = 0, R = 0, w = 0, h = 0, wide = 0, P = 0, z0 = 0, W = 0;
  let offset = 0;
  // What each card shows, kept to skip unchanged writes: most cards stay upright.
  const shown: string[] = [];

  function layout() {
    W = ring.clientWidth;
    s = Math.min(300, Math.max(150, W * 0.19));
    const minR = Math.max(W * 0.42, 260);
    // The ring is closed: as many cards as it takes to go round, the frames repeated if
    // there are too few.
    const copies = Math.max(1, Math.ceil((2 * Math.PI * minR) / s / originals.length));
    const total = copies * originals.length;
    if (cards.length !== total) {
      cards.slice(originals.length).forEach(function (c) { c.remove(); });
      cards = originals.slice();
      for (let k = 1; k < copies; k++) {
        originals.forEach(function (o) {
          const c = o.cloneNode(true) as HTMLElement;
          c.setAttribute('aria-hidden', 'true');
          host.appendChild(c);
          cards.push(c);
        });
      }
    }
    R = (total * s) / (2 * Math.PI);
    w = s * 0.9; h = w * 1.25; wide = h * 16 / 9;
    P = R * 1.15; z0 = -R * 0.45;
    // Tall enough for the largest card still on screen: where a card's centre reaches the
    // screen's edge.
    let edge = P / (P - z0);
    for (let t = 0; t < 1.5; t += 0.02) {
      const z = z0 + R * (1 - Math.cos(t));
      const k = P / (P - z);
      edge = k;
      if (R * Math.sin(t) * k >= W / 2) break;
    }
    host.style.perspective = P + 'px';
    host.style.height = Math.round(h * Math.min(edge, 1.7) + 8) + 'px';
    shown.length = 0;
    focus = cards.map(focusOf);
    images = cards.map(function (c) { return c.querySelector('img'); });
    // Every card is a 16:9 box, whatever part of it shows: its layout never changes.
    cards.forEach(function (c) {
      c.style.width = wide + 'px';
      c.style.height = h + 'px';
      c.style.margin = (-h / 2) + 'px 0 0 ' + (-wide / 2) + 'px';
    });
  }

  // How far a card has widened, 0 to 1, from where it stands along the ring: fully in front,
  // not at all one card away, eased in between.
  const widen = function (u: number) {
    const t = Math.max(0, 1 - Math.abs(u) / s);
    return t * t * (3 - 2 * t);
  };

  function render() {
    const L = cards.length * s;
    const us = cards.map(function (_c, i) {
      let u = (((i * s - offset) % L) + L) % L;
      if (u > L / 2) u -= L;
      return u;
    });
    // The widened cards (one or two, near the front) push the others aside by half their
    // extra width each way.
    const grown: [number, number][] = [];
    us.forEach(function (u, i) {
      const e = (wide - w) * widen(u);
      if (e > 0.01) grown.push([i, e]);
    });
    cards.forEach(function (c, i) {
      let u = us[i];
      let cw = w;
      grown.forEach(function (g) {
        if (g[0] === i) cw += g[1];
        else u += (us[i] > us[g[0]] ? 1 : -1) * g[1] / 2;
      });
      const t = u / R;
      const z = z0 + R * (1 - Math.cos(t));
      const k = P / (P - z);
      const x = R * Math.sin(t);
      // Off the sides of the screen, or turned too far to be seen: not drawn.
      if (Math.abs(t) > 1.45 || Math.abs(x * k) - (cw / 2) * k > W / 2 + 40) {
        c.style.visibility = 'hidden';
        return;
      }
      c.style.visibility = '';
      // The part of the 16:9 box that shows, centred, through a clip (no layout, no pixel
      // snapping), and the image slid under it to keep the focal point in view: fully when
      // upright, not at all once wide.
      const key = cw.toFixed(2);
      if (shown[i] !== key) {
        shown[i] = key;
        const cut = (wide - cw) / 2;
        // The same corner as the other framed cards (--radius in site.css).
        c.style.clipPath = 'inset(0 ' + cut.toFixed(2) + 'px round 2px)';
        const img = images[i];
        if (img) {
          const slide = Math.max(-cut, Math.min(cut, (0.5 - focus[i]) * wide));
          img.style.transform = slide ? 'translate3d(' + slide.toFixed(2) + 'px,0,0)' : '';
        }
      }
      c.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,' + z.toFixed(2) + 'px) rotateY(' + (-t).toFixed(4) + 'rad)';
    });
  }

  // Turning speed, in pixels of ring per second: by itself, and under the pointer.
  const CRUISE = reduced() ? 0 : 42, HOVER = reduced() ? 0 : 14;
  let target = CRUISE, v = CRUISE;
  let raf = 0, last = 0, inView = false;
  let dragging = false, lastX = 0, lastT = 0;

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!dragging) {
      v += (target - v) * (1 - Math.exp(-dt * 2.2));
      offset += v * dt;
    }
    render();
    // With nothing left to move (reduced motion, coasting over), the ring stays put.
    if (inView && !document.hidden && (dragging || Math.abs(v) > 0.05 || target)) raf = requestAnimationFrame(frame);
  }
  function play() {
    if (raf || !inView || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  ring.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') target = HOVER; });
  ring.addEventListener('pointerleave', function () { target = CRUISE; play(); });
  ring.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    dragging = true; lastX = e.clientX; lastT = e.timeStamp; v = 0;
    ring.classList.add('is-dragging');
    ring.setPointerCapture(e.pointerId);
    play();
  });
  ring.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    const dx = e.clientX - lastX, dt = Math.max(1, e.timeStamp - lastT) / 1000;
    // The front cards are drawn smaller than life: the ring follows the finger there.
    const moved = -dx * (P - z0) / P;
    offset += moved;
    v = v * 0.6 + (moved / dt) * 0.4;
    lastX = e.clientX; lastT = e.timeStamp;
  });
  const release = function () {
    if (!dragging) return;
    dragging = false;
    ring.classList.remove('is-dragging');
    v = Math.max(-2400, Math.min(2400, v));
    play();
  };
  ring.addEventListener('pointerup', release);
  ring.addEventListener('pointercancel', release);

  layout();
  render();
  ring.classList.add('is-3d');
  window.addEventListener('resize', function () { layout(); render(); });
  document.addEventListener('visibilitychange', play);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (ents) {
      // Several crossings can queue up before the callback runs; the last one is current.
      inView = ents[ents.length - 1].isIntersecting;
      play();
    }).observe(ring);
    const near = new IntersectionObserver(function (ents) {
      if (!ents.some(function (e) { return e.isIntersecting; })) return;
      near.disconnect();
      loadAll();
    }, { rootMargin: '600px 0px' });
    near.observe(ring);
  } else {
    inView = true;
    loadAll();
    play();
  }
}

/* ---------- Productions carousels ---------- */

// A row of /productions shows --n large cards (site.css) and, once it holds more, one small
// faded card on each side: the previous and the next. The arrows, a click on a small card, a
// swipe or the arrow keys move it by a screenful, and it loops. Every card is placed by a
// transform, so moving is a transition; there are enough copies of the cards for those that
// wrap round from one end to the other to do it out of sight. A row that fits stays a plain
// row, with no arrows.
const SMALL = 0.62;
// A move still shifts a screenful, but the cards set off one after the other, leading card
// first: STAGGER ms apart, at most STAGGER_SPAN ms between the first and the last.
const STAGGER = 90;
const STAGGER_SPAN = 360;

function carouselBind() {
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach(function (row) {
    const box = row.parentElement;
    const prev = box && box.querySelector<HTMLButtonElement>('[data-carousel-prev]');
    const next = box && box.querySelector<HTMLButtonElement>('[data-carousel-next]');
    if (!box || !prev || !next) return;
    const originals = Array.prototype.slice.call(row.children) as HTMLElement[];
    if (!originals.length) return;

    let cards: HTMLElement[] = originals.slice();
    let n = 0, start = 0;
    const slots: number[] = [];
    let unstagger = 0;

    const perView = function () { return Math.max(1, parseInt(getComputedStyle(box).getPropertyValue('--n'), 10) || 3); };

    // Copies of the whole set, enough for --n large cards, a small one and the hidden ones
    // each side. A copy is just another card: whichever cards are large can be reached.
    const resize = function (count: number) {
      cards.slice(originals.length).forEach(function (c) { c.remove(); });
      cards = originals.slice();
      while (cards.length < count) {
        originals.forEach(function (o) {
          const c = o.cloneNode(true) as HTMLElement;
          c.setAttribute('data-clone', '');
          row.appendChild(c);
          cards.push(c);
        });
      }
      slots.length = 0;
    };

    // Where the card `i` stands: 0 to n - 1 large, -1 and n small, beyond that out of sight.
    const slotOf = function (i: number) {
      const N = cards.length;
      const r = (((i - start) % N) + N) % N;
      return r < N - (n + 1) ? r : r - N;
    };

    // `dir`: the way the row moves (1 to the next cards, -1 back), 0 for no stagger.
    function place(animate: boolean, dir = 0) {
      if (!box) return;
      const step = Math.min(STAGGER, STAGGER_SPAN / (n + 1));
      const cs = getComputedStyle(row);
      const side = parseFloat(cs.paddingLeft) || 0;
      // column-gap resolves to pixels whatever the row's display.
      const gapPx = parseFloat(cs.columnGap) || 0;
      const C = row.clientWidth;
      const big = (C - 2 * side - (n - 1) * gapPx) / n;
      // The middle of a 4:3 card: small cards shrink towards it, level with the arrows.
      const thumbMid = big * 3 / 8;
      let tallest = 0;
      cards.forEach(function (c, i) {
        const slot = slotOf(i);
        let x: number, k = 1, state: string;
        if (slot >= 0 && slot < n) {
          x = side + slot * (big + gapPx);
          state = 'large';
        } else {
          // Small cards, the far ones further out: each scaled about its thumbnail's middle.
          k = SMALL;
          const far = slot < 0 ? -slot - 1 : slot - n;
          const centre = slot < 0
            ? side - gapPx - (k * big) / 2 - far * (k * big + gapPx)
            : C - side + gapPx + (k * big) / 2 + far * (k * big + gapPx);
          x = centre - big / 2;
          state = far === 0 ? 'side' : 'off';
        }
        // A card wrapping round from one end to the other jumps there out of sight.
        const jump = !animate || (slots[i] !== undefined && Math.abs(slot - slots[i]) > n + 1);
        if (jump) c.style.transition = 'none';
        // The order a card sets off in: from the side the row moves towards, small cards
        // included, those out of sight with the nearest small one.
        const rank = dir > 0 ? slot + 1 : n - slot;
        c.style.transitionDelay = !jump && dir ? Math.max(0, Math.min(n + 1, rank)) * step + 'ms' : '';
        c.style.width = big + 'px';
        c.style.transformOrigin = '50% ' + thumbMid + 'px';
        c.style.transform = 'translate3d(' + x + 'px,0,0) scale(' + k + ')';
        c.classList.toggle('is-side', state === 'side');
        // Which side: the arrow over it fades it on hover (site.css).
        c.classList.toggle('is-prev', state === 'side' && slot < 0);
        c.classList.toggle('is-next', state === 'side' && slot >= 0);
        c.classList.toggle('is-off', state === 'off');
        // Only the large cards are read out and reached by keyboard.
        if (state === 'large') {
          c.removeAttribute('aria-hidden');
          if (c.tagName === 'A') c.removeAttribute('tabindex');
          tallest = Math.max(tallest, c.offsetHeight);
        } else {
          c.setAttribute('aria-hidden', 'true');
          if (c.tagName === 'A') c.tabIndex = -1;
        }
        if (jump) {
          void c.offsetWidth;
          c.style.transition = '';
        }
        slots[i] = slot;
      });
      row.style.height = tallest + 'px';
      // The delays only stagger this move: cleared once it is over, so hover stays immediate.
      clearTimeout(unstagger);
      if (dir) {
        unstagger = window.setTimeout(function () {
          cards.forEach(function (c) { c.style.transitionDelay = ''; });
        }, 900 + (n + 1) * step);
      }
    }

    function setup() {
      if (!box) return;
      n = perView();
      const loops = originals.length > n;
      box.classList.toggle('is-looping', loops);
      if (!loops) {
        resize(0);
        start = 0;
        row.style.height = '';
        originals.forEach(function (c) {
          ['width', 'transform', 'transform-origin', 'transition', 'transition-delay'].forEach(function (p) { c.style.removeProperty(p); });
          c.classList.remove('is-side', 'is-prev', 'is-next', 'is-off');
          c.removeAttribute('aria-hidden');
          if (c.tagName === 'A') c.removeAttribute('tabindex');
        });
        return;
      }
      const need = 3 * n + 3;
      if (cards.length < need || cards.length - originals.length >= need) resize(need);
      start = ((start % originals.length) + originals.length) % originals.length;
      place(false);
    }

    const move = function (dir: number) {
      if (!box || !box.classList.contains('is-looping')) return;
      const N = cards.length;
      start = (((start + dir * n) % N) + N) % N;
      place(true, dir);
    };
    prev.addEventListener('click', function () { move(-1); });
    next.addEventListener('click', function () { move(1); });

    // A small card is a way to its side, not a link: it moves the row.
    let swiped = false;
    row.addEventListener('click', function (e) {
      const card = (e.target as Element).closest<HTMLElement>('.prod-card');
      if (swiped) { e.preventDefault(); swiped = false; return; }
      if (!card || !card.classList.contains('is-side')) return;
      e.preventDefault();
      const i = cards.indexOf(card);
      move(i >= 0 && slotOf(i) < 0 ? -1 : 1);
    }, true);
    row.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
    });
    // A swipe sideways (finger or mouse) moves by a screenful; a vertical one scrolls the page.
    let downX = 0, downY = 0, down = false;
    row.addEventListener('pointerdown', function (e) { down = true; swiped = false; downX = e.clientX; downY = e.clientY; });
    row.addEventListener('pointerup', function (e) {
      if (!down) return;
      down = false;
      const dx = e.clientX - downX, dy = e.clientY - downY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        swiped = true;
        move(dx < 0 ? 1 : -1);
      }
    });
    row.addEventListener('pointercancel', function () { down = false; });
    row.addEventListener('dragstart', function (e) { e.preventDefault(); });

    window.addEventListener('resize', setup);
    // Card heights settle once the fonts are in.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (box.classList.contains('is-looping')) place(false); });
    setup();
  });
}

/* ---------- Home split hero ---------- */

type Side = 'studio' | 'production' | null;

function heroBind() {
  const root = document.querySelector<HTMLElement>('[data-hero]');
  if (!root) return;
  const img = root.querySelector<HTMLElement>('[data-split-img]');
  const line = root.querySelector<HTMLElement>('[data-split-line]');
  const state: { hover: Side; pct: number; wiping: boolean } = { hover: null, pct: 50, wiping: false };
  let navTimer: ReturnType<typeof setTimeout> | null = null;

  // Phone browsers resize the viewport as their toolbars slide away at the start of a
  // scroll, and some (in-app browsers, recent iOS Safari) let even svh follow: the hero,
  // sized from the viewport height, then grows under the finger and its cover photos zoom.
  // On a touchscreen its height is read once and kept until the width changes (a rotation).
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    let lockedWidth = 0;
    const lockHeight = function () {
      if (window.innerWidth === lockedWidth) return;
      lockedWidth = window.innerWidth;
      root.style.height = '';
      root.style.height = root.getBoundingClientRect().height + 'px';
    };
    lockHeight();
    window.addEventListener('resize', lockHeight);
  }

  // Upright, the hero splits horizontally, Studios on top (site.css): the same test as its
  // `orientation: portrait` container query.
  const upright = function () { return root.offsetHeight >= root.offsetWidth; };

  function split() {
    if (state.wiping || !root) return;
    const pct = state.hover === 'studio' ? 64 : state.hover === 'production' ? 36 : 50;
    state.pct = pct;
    root.style.setProperty('--split', pct + '%');
  }

  function hover(which: Side) {
    if (state.wiping) return;
    state.hover = which;
    split();
  }

  // Clicking a side lets that half take the whole frame, then hands off to its page.
  function wipeTo(toStudio: boolean) {
    if (state.wiping || !root) return;
    const target = toStudio ? '/studios' : '/productions';
    if (reduced() || !img || !line) { window.location.href = target; return; }
    state.wiping = true;
    const ease = 'cubic-bezier(.76,0,.16,1)';
    img.style.transition = 'clip-path .78s ' + ease;
    // The line runs down (left) side by side and across (top) upright: both take the timing.
    line.style.transition = 'left .78s ' + ease + ',top .78s ' + ease + ',opacity .38s ease';
    line.style.opacity = '0';
    root.style.setProperty('--split', (toStudio ? 100 : 0) + '%');
    // The captions drift the way the frame wipes: sideways, or down and up when upright.
    const axis = upright() ? 'translateY(' : 'translateX(';
    root.querySelectorAll<HTMLElement>('[data-split-cap]').forEach(function (c) {
      const keep = c.getAttribute('data-split-cap') === (toStudio ? 'studio' : 'production');
      const d = (toStudio ? 1 : -1) * (keep ? 2.5 : 7);
      c.style.transition = 'opacity .42s ease,transform .78s ' + ease;
      c.style.transform = axis + d + 'vw)';
      if (!keep) c.style.opacity = '0';
    });
    root.querySelectorAll<HTMLElement>('img').forEach(function (im) {
      im.style.transition = 'transform .95s ' + ease;
      im.style.transform = 'scale(1.05)';
    });
    root.style.transition = 'opacity .26s ease .58s';
    root.style.opacity = '0';
    navTimer = setTimeout(function () { window.location.href = target; }, 820);
  }

  // Coming back with the Back button can restore this page from the back/forward cache
  // exactly as it was left: wiped, faded out, and with `wiping` still set, so nothing
  // on it would respond. Put the hero back to its resting state without animating.
  function resetHero() {
    if (!root) return;
    if (navTimer) clearTimeout(navTimer);
    navTimer = null;
    state.wiping = false;
    state.hover = null;
    const els = ([root, img, line] as (HTMLElement | null)[]).concat(Array.prototype.slice.call(root.querySelectorAll('[data-split-cap], img')));
    els.forEach(function (el) {
      if (!el) return;
      el.style.transition = 'none';
      el.style.transform = '';
      el.style.opacity = '';
    });
    split();
    void root.offsetWidth;
    els.forEach(function (el) { if (el) el.style.transition = ''; });
  }
  window.addEventListener('pageshow', function (e) { if (e.persisted) resetHero(); });

  // The side under the pointer: a caption's own side when the pointer is on one, else the
  // half it is over (left or right; top or bottom when upright). `split` is where the
  // Studios half ends, in percent of the hero's width or height.
  const sideAt = function (e: MouseEvent, split: number): 'studio' | 'production' {
    const cap = (e.target as Element).closest('[data-split-cap]');
    if (cap) return cap.getAttribute('data-split-cap') === 'studio' ? 'studio' : 'production';
    const r = root.getBoundingClientRect();
    const at = upright() ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
    return at * 100 < split ? 'studio' : 'production';
  };

  root.addEventListener('mousemove', function (e) {
    if (state.wiping) return;
    const side = sideAt(e, 50);
    if (side !== state.hover) hover(side);
  });
  root.addEventListener('mouseleave', function () { hover(null); });
  root.addEventListener('click', function (e) {
    if (state.wiping) return;
    wipeTo(sideAt(e, state.pct) === 'studio');
  });
  // Keyboard: the arrow keys preview a side the way hovering does, Enter/Space opens it.
  root.addEventListener('keydown', function (e) {
    // Alt/Cmd+Arrow is the browser's Back/Forward: leave modified keys alone.
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); hover('studio'); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); hover('production'); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wipeTo(state.hover !== 'production'); }
  });
  root.addEventListener('blur', function () { hover(null); });

  // Nav links mirror the hero: hover previews the reveal, click plays the same wipe.
  document.querySelectorAll('.nav-link[data-nav="studios"], .nav-link[data-nav="productions"]').forEach(function (a) {
    const toStudio = a.getAttribute('data-nav') === 'studios';
    a.addEventListener('mouseenter', function () { hover(toStudio ? 'studio' : 'production'); });
    a.addEventListener('mouseleave', function () { hover(null); });
    a.addEventListener('click', function (ev) {
      const e = ev as MouseEvent;
      // Leave modified clicks (new tab, new window, download) to the browser.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      wipeTo(toStudio);
    });
  });
}

/* ---------- Init ---------- */

// React runs effects twice in development (StrictMode); listeners must still be bound once.
let started = false;

export function initSite() {
  if (started) return;
  started = true;
  heroBind();
  cycleBind();
  newsletterBind();
  ringBind();
  carouselBind();
  reveal();
}
