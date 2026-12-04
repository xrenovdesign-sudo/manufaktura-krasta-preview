if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealOnScroll = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  for (const block of document.querySelectorAll('[data-reveal]')) {
    revealOnScroll.observe(block);
  }
}

const masthead = document.querySelector('.masthead');
const sectionLinks = Array.from(masthead.querySelectorAll('a[href^="#"]'), (link) => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
}));

let activeLink = null;
let scrollFrame = 0;

function updateCurrentSection() {
  scrollFrame = 0;
  const headerBottom = masthead.getBoundingClientRect().bottom + 24;
  let currentLink = null;

  for (const { link, section } of sectionLinks) {
    const readingLine = section.id === 'contact' ? Math.max(headerBottom, window.innerHeight * 0.6) : headerBottom;
    if (section.getBoundingClientRect().top <= readingLine) {
      currentLink = link;
    }
  }

  if (currentLink === activeLink) return;

  activeLink?.removeAttribute('aria-current');
  currentLink?.setAttribute('aria-current', 'location');
  activeLink = currentLink;
}

function scheduleSectionUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateCurrentSection);
}

window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
window.addEventListener('resize', scheduleSectionUpdate);
window.addEventListener('pageshow', scheduleSectionUpdate);
scheduleSectionUpdate();

const wheelSections = [document.querySelector('.hero'), ...sectionLinks.map(({ section }) => section)];
const precisePointer = matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let lastWheelTime = -Infinity;
let wheelStepTaken = false;
let stepEndsAt = 0;
let stepTarget = 0;
let pageTurn = null;

function turnToSection(top, direction) {
  if (typeof document.startViewTransition !== 'function') {
    window.scrollTo({ top, behavior: 'smooth' });
    return;
  }

  const root = document.documentElement;
  root.dataset.pageTurn = direction > 0 ? 'forward' : 'backward';
  pageTurn = document.startViewTransition(() => {
    window.scrollTo({ top, behavior: 'instant' });
    updateCurrentSection();
  });

  function finishTurn() {
    delete root.dataset.pageTurn;
    pageTurn = null;
  }

  pageTurn.finished.then(finishTurn, finishTurn);
}

document.addEventListener('focusin', () => pageTurn?.skipTransition());

window.addEventListener('wheel', (event) => {
  if (!precisePointer.matches || reducedMotion.matches || !event.cancelable || event.ctrlKey || event.metaKey ||
      event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY) || document.querySelector('dialog[open]')) return;

  const now = performance.now();
  if (now - lastWheelTime > 170) wheelStepTaken = false;
  lastWheelTime = now;

  const scrollTop = window.scrollY;
  if (pageTurn || wheelStepTaken || (now < stepEndsAt && Math.abs(scrollTop - stepTarget) > 3)) {
    event.preventDefault();
    return;
  }

  const headerHeight = masthead.offsetHeight;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const stops = wheelSections.map((section, index) => {
    if (index === 0) return 0;
    const top = section.getBoundingClientRect().top + scrollTop - headerHeight - 14;
    return Math.max(0, Math.min(top, maxScroll));
  });
  const current = stops.findLastIndex((stop) => stop <= scrollTop + 4);
  const direction = Math.sign(event.deltaY);
  const next = stops[current + direction];
  if (current < 0 || next === undefined || Math.abs(next - scrollTop) < 1) return;

  // Let the reader reach the rest of a section taller than the viewport.
  if (direction > 0) {
    const bottom = wheelSections[current].getBoundingClientRect().bottom;
    if (bottom > window.innerHeight + 10) return;
  } else if (scrollTop - stops[current] > 10) {
    return;
  }

  event.preventDefault();
  wheelStepTaken = true;
  stepTarget = next;
  stepEndsAt = now + 850;
  turnToSection(next, direction);
}, { passive: false });
