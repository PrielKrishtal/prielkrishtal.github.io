/** The opening, the shape that links the sections, and the FilingBot replay. */
import { gsap } from 'gsap';

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const root = document.documentElement;
const all = <T extends HTMLElement>(selector: string, scope: ParentNode = document) => [
  ...scope.querySelectorAll<T>(selector),
];
const one = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const stage = one('[data-stage]');
const hero = one('[data-hero]');
const slab = one('[data-shape="hero"]');
const rule = one('[data-shape="filingbot"]');
const panel = one('[data-panel]');
const replay = one('[data-replay]');

function boxOf(element: HTMLElement): Box {
  const origin = stage!.getBoundingClientRect();
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return { left: left - origin.left, right: right - origin.left, top: top - origin.top, bottom: bottom - origin.top };
}

/** Builds the one accent rectangle that opens the page and then travels between sections. */
function createShape() {
  const SIZE = 100;
  const holder = document.createElement('div');
  const element = document.createElement('div');
  holder.setAttribute('aria-hidden', 'true');
  Object.assign(element.style, {
    position: 'absolute',
    inset: '0 auto auto 0',
    width: `${SIZE}px`,
    height: `${SIZE}px`,
    background: 'var(--accent)',
    transformOrigin: '0 0',
    pointerEvents: 'none',
  });
  holder.append(element);
  stage!.prepend(holder);

  return {
    holder,
    draw({ left, right, top, bottom }: Box) {
      element.style.transform = `translate(${left}px, ${top}px) scale(${(right - left) / SIZE}, ${(bottom - top) / SIZE})`;
    },
  };
}

/**
 * Plays the opening: a line runs under the name, then opens into the slab the alert settles on.
 * Total length is 1.2 s. Any input jumps to the end.
 */
function playOpening(draw: (box: Box) => void, onDone: () => void) {
  // The CSS start positions go first, or GSAP would add its own on top of them.
  root.classList.remove('intro');
  const THICKNESS = 6;
  const end = boxOf(slab!);
  const name = boxOf(one('[data-name]')!);
  const line = { left: name.left, right: name.left, y: name.bottom + 8, above: 0, below: 0 };
  // On phones the slab is under the text, so the line travels there while still thin and only then opens.
  const y = end.top > line.y ? end.top : line.y;
  const drawLine = () =>
    draw({ left: line.left, right: line.right, top: line.y - line.above, bottom: line.y + THICKNESS + line.below });
  const inputs = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;

  const timeline = gsap.timeline({
    defaults: { ease: 'power4.out', lazy: false },
    onUpdate: drawLine,
    onComplete: () => {
      inputs.forEach((type) => removeEventListener(type, skip));
      gsap.set('[data-rise], [data-panel], [data-row]', { clearProps: 'all' });
      try {
        sessionStorage.setItem('opening', 'played');
      } catch {}
      onDone();
    },
  });
  const skip = () => timeline.progress(1);

  timeline
    .to(line, { right: end.right, duration: 0.5, ease: 'power3.out' }, 0)
    .fromTo('[data-rise]', { yPercent: 125 }, { yPercent: 0, duration: 0.65, stagger: 0.07 }, 0)
    .to(line, { left: end.left, duration: 0.5, ease: 'power3.inOut' }, 0.08)
    .to(line, { y, duration: 0.4, ease: 'power3.inOut' }, 0.14)
    .to(line, { above: y - end.top, below: end.bottom - y - THICKNESS, duration: 0.6, ease: 'power3.inOut' }, 0.32)
    .fromTo('[data-panel]', { x: 120 }, { x: 0, duration: 0.7 }, 0.42)
    .fromTo('[data-panel]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16, ease: 'none' }, 0.42)
    .fromTo('[data-row]', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, stagger: 0.035 }, 0.55);

  drawLine();
  inputs.forEach((type) => addEventListener(type, skip, { passive: true }));
}

/** Folds the slab into the line above the next section as the visitor scrolls, and slides each section in once. */
async function linkSections(draw: (box: Box) => void) {
  const { ScrollTrigger } = await import('gsap/ScrollTrigger');
  gsap.registerPlugin(ScrollTrigger);

  let from = boxOf(slab!);
  let to = boxOf(rule!);
  const travel = gsap.parseEase('power1.inOut');
  const thin = gsap.parseEase('expo.out'); // Thins out first, so what crosses the gap is a line and not a block.
  const fold = (progress: number) => {
    const box = gsap.utils.interpolate(from, to, travel(progress));
    const height = gsap.utils.interpolate(from.bottom - from.top, to.bottom - to.top, thin(progress));
    draw({ ...box, top: box.bottom - height });
  };

  // clamp() keeps every trigger reachable when a tall screen shows most of the page at once.
  ScrollTrigger.create({
    trigger: rule,
    start: 'clamp(top bottom)',
    end: 'clamp(top 55%)',
    onRefresh: (self) => {
      from = boxOf(slab!);
      to = boxOf(rule!);
      fold(self.progress);
    },
    onUpdate: (self) => fold(self.progress),
  });

  gsap.from('[data-filingbot] [data-slide]', {
    yPercent: 115,
    duration: 0.8,
    ease: 'power4.out',
    stagger: 0.07,
    scrollTrigger: { trigger: '[data-filingbot]', start: 'clamp(top 72%)', once: true },
  });
  gsap.from(replay, {
    x: 96,
    autoAlpha: 0,
    duration: 0.8,
    ease: 'power4.out',
    scrollTrigger: { trigger: replay, start: 'clamp(top 78%)', once: true },
  });
}

/** Lets the slab lean a few pixels towards the pointer while the hero is on screen. */
function followPointer(shape: HTMLElement) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const settle = { duration: 0.7, ease: 'power3.out' };
  const shapeX = gsap.quickTo(shape, 'x', settle);
  const shapeY = gsap.quickTo(shape, 'y', settle);
  const panelX = gsap.quickTo(panel, 'x', settle);
  const panelY = gsap.quickTo(panel, 'y', settle);

  hero!.addEventListener('pointermove', ({ clientX, clientY }) => {
    const x = clientX / innerWidth - 0.5;
    const y = clientY / innerHeight - 0.5;
    shapeX(x * 28);
    shapeY(y * 28);
    panelX(x * -8);
    panelY(y * -8);
  });
  hero!.addEventListener('pointerleave', () => [shapeX, shapeY, panelX, panelY].forEach((move) => move(0)));
}

/** Shows what happens to the chosen filing: the line runs down to the last step it reached. */
function setUpReplay() {
  const progress = one('[data-progress]');
  const steps = all('[data-step]');
  let running: gsap.core.Timeline | undefined;

  function show(id: string) {
    all('[data-case]', replay!).forEach((variant) => variant.toggleAttribute('data-on', variant.dataset.case === id));
    const active = all('[data-on]', replay!);
    const texts = active.map((variant) => variant.querySelector('[data-text]'));
    const reached = active.slice(0, steps.length).filter((variant) => variant.textContent?.trim() !== 'Not needed.').length;
    steps.forEach((step, index) => step.classList.toggle('skipped', index >= reached));

    const last = steps[reached - 1];
    const track = progress!.parentElement!.getBoundingClientRect();
    const share = (last.getBoundingClientRect().bottom - track.top) / track.height;
    const length = reached === steps.length ? 1 : share;

    running?.progress(1);
    if (reduceMotion) {
      gsap.set(progress, { scaleY: length });
      return;
    }
    running = gsap
      .timeline({ defaults: { ease: 'power4.out' } })
      .fromTo(progress, { scaleY: 0 }, { scaleY: length, duration: 0.7, ease: 'power3.inOut' }, 0)
      .fromTo(texts, { yPercent: 115 }, { yPercent: 0, duration: 0.5, stagger: 0.1, clearProps: 'transform' }, 0.05);
  }

  replay!.addEventListener('change', (event) => show((event.target as HTMLInputElement).value));
}

function trackName() {
  const name = one('[data-name]');
  if (!name) return;
  new IntersectionObserver(([entry]) => root.classList.toggle('name-in-view', entry.isIntersecting), {
    rootMargin: '-64px 0px 0px',
  }).observe(name);
}

if (stage && hero && slab && rule && panel && replay) {
  trackName();
  setUpReplay();

  if (!reduceMotion) {
    const { holder, draw } = createShape();
    const ready = () => {
      void linkSections(draw);
      followPointer(holder);
    };
    root.classList.add('has-shape');
    if (root.classList.contains('intro')) playOpening(draw, ready);
    else {
      draw(boxOf(slab));
      ready();
    }
  }
}
