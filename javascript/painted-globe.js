// Orthographic projection of an equirectangular painting. Longitude wraps at the date line.
async function loadPaintedGlobe(source) {
  const image = new Image();
  image.src = source;
  await image.decode();
  const map = document.createElement('canvas');
  map.width = 2048;
  map.height = 1024;
  const mapContext = map.getContext('2d', {willReadFrequently: true});
  mapContext.drawImage(image, 0, 0, map.width, map.height);
  const colors = new Uint32Array(mapContext.getImageData(0, 0, map.width, map.height).data.buffer);
  const sphere = document.createElement('canvas');
  const surface = sphere.getContext('2d');
  let bitmap, pixels, coordinates, lastTilt;

  function project(size, tilt) {
    if (size !== sphere.width || !bitmap) {
      sphere.width = sphere.height = size;
      bitmap = surface.createImageData(size, size);
      pixels = new Uint32Array(bitmap.data.buffer);
      coordinates = new Int32Array(pixels.length);
      lastTilt = undefined;
    }
    if (lastTilt === tilt) return;
    lastTilt = tilt;
    const angle = -tilt * Math.PI / 180;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    for (let row = 0; row < size; row++) {
      const y = 1 - (row + .5) * 2 / size;
      for (let col = 0; col < size; col++) {
        const x = (col + .5) * 2 / size - 1;
        const depth = 1 - x*x - y*y;
        const index = row * size + col;
        if (depth <= 0) { coordinates[index] = -1; continue; }
        const z = Math.sqrt(depth);
        const longitude = Math.atan2(x, z*cos - y*sin);
        const latitude = Math.asin(Math.max(-1, Math.min(1, y*cos + z*sin)));
        const u = Math.floor((.5 + longitude / (2*Math.PI)) * map.width) & 2047;
        const v = Math.min(1023, Math.floor((.5 - latitude / Math.PI) * map.height));
        coordinates[index] = v * map.width + u;
      }
    }
  }

  return function drawGlobe(ctx, x, y, radius, rotation) {
    const size = Math.max(2, Math.min(720, Math.ceil(radius*2*(devicePixelRatio || 1))));
    project(size, rotation[1]);
    const offset = Math.round(-rotation[0] / 360 * map.width);
    for (let i = 0; i < pixels.length; i++) {
      const uv = coordinates[i];
      pixels[i] = uv < 0 ? 0 : colors[(uv & ~2047) + ((uv + offset) & 2047)];
    }
    surface.putImageData(bitmap, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2*Math.PI);
    ctx.clip();
    ctx.drawImage(sphere, x-radius, y-radius, radius*2, radius*2);
    const light = ctx.createRadialGradient(x-radius*.27,y-radius*.35,radius*.19,x,y,radius);
    light.addColorStop(0,'rgba(255,232,167,.05)');
    light.addColorStop(.66,'rgba(2,22,29,.02)');
    light.addColorStop(1,'rgba(5,27,31,.35)');
    ctx.fillStyle = light;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    ctx.restore();
  };
}
