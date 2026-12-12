// The window is a viewport onto the live home canvases, including the globe's current rotation.
function createWindowFlight(screen) {
  const ctx = screen.getContext('2d');
  let frame = 0, progress = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function mix(a,b,t) { return a+(b-a)*t; }

  const stars = Array.from({length: 130}, (_, i) => ({
    x: ((i * 47.31) % 97) / 97,
    y: ((i * i * 13.7 + i * 19.2) % 82) / 82,
    radius: .35 + ((i * 7) % 9) * .09,
    phase: i * 1.73
  }));

  function drawStars(w, h, p, elapsed) {
    const starFade = Math.max(0, Math.min(1, p / .52));
    ctx.save();
    for (const s of stars) {
      if (s.y > .62) continue;
      const depth = .45 + (s.radius - .35) * 1.7;
      const zoom = 1 + p * 1.7 / depth;
      const cx = w * .5 + (s.x - .5) * w * zoom;
      const cy = h * .5 + (s.y - .5) * h * zoom;
      if (cx < -4 || cy < -4 || cx > w + 4 || cy > h + 4) continue;
      const twinkle = reduced.matches ? 1 : .72 + .28 * Math.sin(elapsed * .001 + s.phase);
      ctx.globalAlpha = Math.max(.12, starFade * twinkle) * (s.radius > .65 ? .72 : .38);
      ctx.fillStyle = s.radius > .65 ? "#fff3c9" : "#d9e5ef";
      ctx.beginPath();
      ctx.arc(cx, cy, s.radius * (1 + p * .8), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawNight(w, h, p) {
    const night = Math.max(0, Math.min(1, p / .52));
    if (!night) return;
    ctx.fillStyle = `rgba(8,16,31,${night * .58})`;
    ctx.fillRect(0, 0, w, h);
  }

  function draw() {
    const w = screen.clientWidth, h = screen.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    if (screen.width !== Math.round(w*ratio) || screen.height !== Math.round(h*ratio)) {
      screen.width = Math.round(w*ratio);
      screen.height = Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    drawNight(w, h, progress);
    drawStars(w, h, progress, performance.now());

    const homeStars = document.querySelector('.home-hero atlas-starfield canvas');
    const globe = document.querySelector('#globe');
    const p = progress;
    if (p > .18 && homeStars?.width && homeStars.height) {
      const end = homeStars.getBoundingClientRect();
      ctx.globalAlpha = Math.min(1, (p - .18) / .34);
      ctx.drawImage(homeStars, mix(0,end.left,p), mix(0,end.top,p), mix(w,end.width,p), mix(h,end.height,p));
      ctx.globalAlpha = 1;
    }
    const approach = Math.max(0, (p - .48) / .52);
    if (approach > 0 && globe?.width && globe.height) {
      const end = globe.getBoundingClientRect();
      const scale = mix(.025,1,approach * approach * (3 - 2 * approach));
      ctx.globalAlpha = Math.min(1,approach * 6);
      const cx = mix(w/2,end.left+end.width/2,p);
      const cy = mix(h/2,end.top+end.height/2,p);
      ctx.drawImage(globe,cx-end.width*scale/2,cy-end.height*scale/2,end.width*scale,end.height*scale);
      ctx.globalAlpha = 1;
    }
    if (!document.hidden) frame = requestAnimationFrame(draw);
  }
  function resume() { cancelAnimationFrame(frame); if (!document.hidden) draw(); }
  document.addEventListener('visibilitychange',resume);
  draw();
  return {
    update(value) {
      progress = value;
      const stars = document.querySelector('.home-hero atlas-starfield');
      if (stars) stars.travel = reduced.matches ? 0 : value;
      const intro = screen.closest('.atlas-window-intro');
      const fade = Math.max(0, 1 - value / .52);
      intro?.querySelectorAll('.atlas-window-clouds').forEach((cloud, index) => {
        cloud.style.opacity = String(fade * (index === 0 ? .78 : 1));
        cloud.style.transition = "opacity .12s linear";
      });
      screen.closest('.atlas-window-intro').style.opacity = String(1-Math.min(1,Math.max(0,(value-.78)/.22)));
    },
    stop() {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange',resume);
    }
  };
}
