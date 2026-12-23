// The first time a statistic scrolls into view, its number counts up and its bar fills in.
// Until then it is only see-through, so screen readers and pages without JS always have the real figure.

/** Counts the first number in `el` up from zero, leaving the rest ("9/10") alone. */
function count(el: HTMLElement, delay: number) {
  const text = el.textContent!, digits = text.match(/[\d,]+/)![0], end = Number(digits.replaceAll(',', ''));
  const start = performance.now() + delay;
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / 900));
    el.textContent = t === 1 ? text : text.replace(digits, Math.round(end * (1 - (1 - t) ** 3)).toLocaleString('en-US'));
    if (t < 1) requestAnimationFrame(step);
  };
  step(performance.now());
}

/** `items` are figures, or rows with a figure in a `<b>`. */
export function grow(items: HTMLElement[]) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const seen = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
      const el = target as HTMLElement, delay = i * 40; // what arrives together goes one after another
      seen.unobserve(el);
      el.style.setProperty('--wait', `${delay}ms`);
      el.dataset.grow = 'in';
      count(el.querySelector('b') ?? el, delay);
    });
  }, { threshold: 0.5 });
  for (const el of items) {
    el.dataset.grow = 'out';
    seen.observe(el);
  }
}
