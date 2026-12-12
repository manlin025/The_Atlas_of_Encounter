function addStarfield(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, stars, previousTime;
  let elapsed = 0;
  let frame = 0;
  let visible = false;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const density = 2700;
    const count = Math.min(560, Math.ceil(width * height / density));
    stars = Array.from({length: count}, () => {
      const near = Math.random() < 0.18;
      return {
        x: Math.random(), y: Math.random(), depth: .3 + Math.random()*1.7, phase: Math.random() * Math.PI * 2,
        speed: near ? 3 + Math.random() * 2 : 0.35 + Math.random(),
        radius: near ? 0.9 + Math.random() * 0.65 : 0.45 + Math.random() * 0.5,
        alpha: near ? 0.85 : 0.32 + Math.random() * 0.38,
        color: near ? '#ffedcc' : '#c8ddee',
        near
      };
    });
    paint();
  }

  function paint() {
    ctx.clearRect(0, 0, width, height);
    const travel = canvas.parentElement.travel || 0;
    for (const s of stars) {
      const depth = .3 + ((s.depth - .3 - travel * 1.45 + 1.7) % 1.7);
      const zoom = 1 / depth;
      const x = width * .5 + (((s.x * width + elapsed * s.speed) % width) - width * .5) * zoom;
      const y = height * .5 + (((s.y * height + elapsed * s.speed * .28) % height) - height * .5) * zoom;
      const radius = s.radius * Math.min(1.8, zoom);
      if (x < -4 || y < -4 || x > width+4 || y > height+4) continue;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = s.alpha * (0.84 + 0.16 * Math.sin(s.phase + elapsed * 0.5));
      if (s.near) {
        ctx.globalAlpha *= 0.13;
        ctx.beginPath();
        ctx.arc(x, y, radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha /= 0.13;
      }
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tick(time) {
    if (previousTime !== undefined) elapsed += Math.min(time - previousTime, 100) / 1000;
    previousTime = time;
    paint();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previousTime = undefined;
    if (visible && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(tick);
  }
  resize();
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(canvas);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  visibilityObserver.observe(canvas);
  reducedMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);

  return () => {
    sizeObserver.disconnect();
    visibilityObserver.disconnect();
    reducedMotion.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
    cancelAnimationFrame(frame);
  };
}

customElements.define('atlas-starfield', class extends HTMLElement {
  connectedCallback() {
    const canvas = document.createElement('canvas');
    this.replaceChildren(canvas);
    this.stopStars = addStarfield(canvas);
  }

  disconnectedCallback() {
    this.stopStars?.();
  }
});
