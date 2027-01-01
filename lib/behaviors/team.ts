/* JSL Studios — About page, Team tab: Justin's pile of photos and the portrait carousels.
   The markup comes from components/CeoFeature.tsx and components/TeamGroup.tsx; the layout is
   in site.css, driven by the custom properties set here. */

import { reduced } from './site';

/* ---------- Justin's photos ---------- */

const PILE_DELAY = 4600; // ms on each photo
const PILE_LEAVE = 430; // ms for the front card to slide off (.ceo-card.leave in site.css)

function ceoBind() {
  const root = document.querySelector<HTMLElement>('.ceo-feature');
  const pile = root?.querySelector<HTMLElement>('.ceo-pile');
  if (!root || !pile) return;
  let order = Array.from(pile.querySelectorAll<HTMLElement>('.ceo-card'));
  let visible = false, held = false, moving = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  // Only while on screen (the tab may be hidden), and never under the pointer or the focus.
  function schedule() {
    clearTimeout(timer);
    if (visible && !held && !reduced()) timer = setTimeout(next, PILE_DELAY);
  }
  function next() {
    if (moving) return;
    moving = true;
    order[0].classList.add('leave');
    setTimeout(function () {
      order = order.slice(1).concat(order[0]);
      order.forEach(function (card, i) { card.className = 'ceo-card p' + i; });
      moving = false;
      schedule();
    }, reduced() ? 0 : PILE_LEAVE);
  }
  pile.addEventListener('click', next);
  const hold = function () { held = true; schedule(); };
  const release = function () { held = pile.matches(':focus-visible'); schedule(); };
  pile.addEventListener('pointerenter', hold);
  pile.addEventListener('pointerleave', release);
  pile.addEventListener('focus', function () { if (pile.matches(':focus-visible')) hold(); });
  pile.addEventListener('blur', function () { held = false; schedule(); });

  // The pile leans towards the pointer (--mx, --my, from -1 to 1), easing after it.
  let tx = 0, ty = 0, x = 0, y = 0, frame = 0;
  function step() {
    frame = 0;
    x += (tx - x) * .08; y += (ty - y) * .08;
    pile!.style.setProperty('--mx', x.toFixed(4));
    pile!.style.setProperty('--my', y.toFixed(4));
    if (Math.abs(tx - x) + Math.abs(ty - y) > .002) lean();
  }
  function lean() { if (!frame) frame = requestAnimationFrame(step); }
  root.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || reduced()) return;
    const r = root.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width * 2 - 1;
    ty = (e.clientY - r.top) / r.height * 2 - 1;
    lean();
  });
  root.addEventListener('pointerleave', function () { tx = ty = 0; lean(); });

  new IntersectionObserver(function (entries) {
    visible = entries[entries.length - 1].isIntersecting;
    schedule();
  }, { threshold: .15 }).observe(root);
}

/* ---------- Portrait carousels ---------- */

const CLOSE_MS = 720; // a card has closed before another one opens (.team-card in site.css)
const SWIPE = 40; // px
// On a phone the row moves like those of /productions (carouselBind in site.ts): the cards set
// off STAGGER ms apart, the one leading the move first. The media query is site.css's.
const STAGGER = 90;
const SLIDE_MS = 850;
const PHONE = '(max-width: 640px)';

function carouselBind(car: HTMLElement) {
  const cards = Array.from(car.querySelectorAll<HTMLElement>('.team-card'));
  const N = cards.length;
  if (!N) return;
  // The card in the middle. From the second one, the first three are the three in front.
  // On a phone, which shows one at a time, the row opens on the first.
  let index = N > 2 && !window.matchMedia(PHONE).matches ? 1 : 0;
  let openAt = -1;
  let freeAt = 0; // when the last card closed will be back in its place
  let pending: ReturnType<typeof setTimeout> | undefined;
  let sliding: ReturnType<typeof setTimeout> | undefined;
  const phone = window.matchMedia(PHONE);

  const opener = function (k: number) { return cards[k].querySelector<HTMLElement>('.team-open')!; };
  const bioOf = function (k: number) { return cards[k].querySelector<HTMLElement>('.team-bio'); };

  // A card's place, counted from the middle: -1 and 1 beside it, ±2 the faded ones at the
  // edges (out of sight on a phone), further out of sight. The row is a loop.
  function place(k: number) {
    const p = ((k - index) % N + N) % N;
    return p > N / 2 ? p - N : p;
  }

  // `dir`: the way the row moves (1 to the next card, -1 back).
  function pose(dir: number, first?: boolean) {
    cards.forEach(function (card, k) {
      const p = place(k);
      const before = Number(card.style.getPropertyValue('--p'));
      // Going round from one end to the other: moved at once, not across the row.
      const jump = first || Math.abs(p - before) > 1;
      if (jump) card.classList.add('jump');
      card.style.setProperty('--p', String(p));
      card.style.setProperty('--d', Math.max(0, Math.min(2, 1 + p * dir)) * STAGGER + 'ms');
      card.classList.toggle('near', Math.abs(p) === 1);
      card.classList.toggle('side', Math.abs(p) === 2);
      card.classList.toggle('out', Math.abs(p) > 2);
      card.classList.toggle('before', p < 0);
      if (jump) { void card.offsetWidth; card.classList.remove('jump'); }
      opener(k).tabIndex = Math.abs(p) <= 1 ? 0 : -1;
    });
  }

  // The open card's height (its whole biography shows, without scrolling) and how much its
  // photo is enlarged to fill it.
  function measure(k: number) {
    const bio = bioOf(k)!, style = getComputedStyle(bio);
    const text = Array.from(bio.children).reduce(function (h, el) { return h + (el as HTMLElement).offsetHeight; }, 0);
    const w = opener(k).parentElement!.querySelector<HTMLElement>('.team-photo')?.offsetWidth || 1;
    const h = w * 1.25;
    const oh = Math.max(h, Math.ceil(text + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)));
    const ow = bio.children[0].getBoundingClientRect().width + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    car.style.setProperty('--oh', oh + 'px');
    car.style.setProperty('--z', (Math.max(ow / w, oh / h) * 1.12).toFixed(3));
  }

  // The row never moves for an open card, so that closing it leads back to where it was.
  function setOpen(k: number, on: boolean) {
    openAt = on ? k : -1;
    car.classList.toggle('open', on);
    cards[k].classList.toggle('open', on);
    opener(k).setAttribute('aria-expanded', String(on));
    bioOf(k)!.inert = !on;
  }

  function close() {
    clearTimeout(pending);
    if (openAt < 0) return;
    freeAt = Date.now() + (reduced() ? 0 : CLOSE_MS);
    setOpen(openAt, false);
  }

  function open(k: number) {
    clearTimeout(pending);
    const wait = freeAt - Date.now();
    if (wait > 0 && !cards[k].classList.contains('last')) {
      pending = setTimeout(function () { open(k); }, wait);
      return;
    }
    cards.forEach(function (card, i) { card.classList.toggle('last', i === k); });
    measure(k);
    setOpen(k, true);
    // Enter or Escape closes it again (Safari does not focus a clicked button).
    opener(k).focus({ preventScroll: true });
  }

  function go(d: number) {
    close();
    index = (index + d + N) % N;
    car.classList.add('sliding');
    clearTimeout(sliding);
    sliding = setTimeout(function () { car.classList.remove('sliding'); }, SLIDE_MS + 2 * STAGGER);
    pose(d);
  }

  cards.forEach(function (card, k) {
    opener(k).addEventListener('click', function () {
      if (openAt >= 0) { close(); return; }
      const p = place(k);
      // The small cards of a phone lead to their side, they do not open.
      if (Math.abs(p) >= (phone.matches ? 1 : 2) || !bioOf(k)) { if (p) go(Math.sign(p)); return; }
      open(k);
    });
    // Anywhere on an open card closes it, unless its text is being selected.
    bioOf(k)?.addEventListener('click', function () {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) close();
    });
  });
  car.querySelector('.team-arrow.prev')?.addEventListener('click', function () { go(-1); });
  car.querySelector('.team-arrow.next')?.addEventListener('click', function () { go(1); });
  // So does a click elsewhere on the page.
  document.addEventListener('click', function (e) {
    if (openAt >= 0 && !car.contains(e.target as Node)) close();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.addEventListener('resize', function () { if (openAt >= 0) measure(openAt); });
  car.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const onCard = (e.target as Element).closest('.team-card');
    go(e.key === 'ArrowRight' ? 1 : -1);
    if (onCard) opener(index).focus({ preventScroll: true });
  });

  // Swipe (touch-action: pan-y in site.css leaves vertical scrolling to the browser).
  let x0 = 0, y0 = 0, touching = false;
  car.addEventListener('pointerdown', function (e) {
    touching = e.pointerType === 'touch' && !(e.target as Element).closest('.team-bio');
    x0 = e.clientX; y0 = e.clientY;
  });
  car.addEventListener('pointercancel', function () { touching = false; });
  car.addEventListener('pointerup', function (e) {
    if (!touching) return;
    touching = false;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(e.clientY - y0)) go(dx < 0 ? 1 : -1);
  });

  pose(0, true);
}

export function teamBind() {
  ceoBind();
  document.querySelectorAll<HTMLElement>('.team-car').forEach(carouselBind);
}
