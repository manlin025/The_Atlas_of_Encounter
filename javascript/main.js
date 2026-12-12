// The Atlas of Encounter
// 城市内容来自 newyork.js、istanbul.js、paris.js。
// 在 index.html 里，main.js 要放在这些城市文件后面。

// The loader is already in the HTML so it can render before deferred scripts finish.
(() => {
  "use strict";
  const intro = document.querySelector(".atlas-window-intro");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!intro) return;
  const frame = intro.querySelector(".atlas-window-frame");
  const shade = intro.querySelector(".atlas-window-shade");
  const stage = intro.querySelector(".atlas-window-stage");
  if (!frame || !shade || !stage) return;
  const flight = createWindowFlight(stage.querySelector(".flight-view"));
  let disposed = false;
  let exitTimer = 0;
  let windowProgress = 0;
  let targetProgress = 0;
  let travelFrame = 0;
  let previousTravelTime = 0;
  let touchY = null;
  let curtainOpened = false;
  const hint = intro.querySelector(".atlas-window-hint");

  function paint() {
    if (disposed) return;
    const height = stage.clientHeight;
    const width = stage.clientWidth;
    const initialWidth = Math.min(width * .56, height * .44, 370);
    const initialHeight = Math.min(initialWidth * 1.5, height * .66);
    const progress = windowProgress;
    const expanded = progress * progress * (3 - 2 * progress);
    flight.update(expanded);
    const open = Math.min(1, expanded / .38);
    frame.style.width = `${initialWidth + (width * 1.9 - initialWidth) * open}px`;
    frame.style.height = `${initialHeight + (height * 1.9 - initialHeight) * open}px`;
    shade.style.transform = curtainOpened
      ? "translateY(-103%)"
      : `translateY(${-103 * expanded}%)`;
    intro.style.setProperty("--window-rim-opacity", "1");
  }

  function advanceWindow(amount) {
    if (!intro.classList.contains("is-window-ready")) return;
    if (reducedMotion.matches) {
      windowProgress = 1;
      paint();
      enter();
      return;
    }
    targetProgress = Math.min(1, targetProgress + amount);
    if (!travelFrame) {
      previousTravelTime = performance.now();
      travelFrame = requestAnimationFrame(glide);
    }
  }

  function glide(time) {
    travelFrame = 0;
    const dt = Math.max(1, Math.min(80, time-previousTravelTime));
    previousTravelTime = time;
    windowProgress += (targetProgress-windowProgress) * (1-Math.exp(-dt/95));
    if (targetProgress-windowProgress < .001) windowProgress = targetProgress;
    paint();
    if (windowProgress === 1) enter();
    else if (windowProgress < targetProgress) travelFrame = requestAnimationFrame(glide);
  }

  function onWheel(event) {
    event.preventDefault();
    if (intro.classList.contains("is-window-ready") && event.deltaY > 0) {
      const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1);
      advanceWindow(pixels / Math.max(820, stage.clientHeight * 1.4));
    }
  }

  function onTouchStart(event) {
    touchY = event.touches[0]?.clientY ?? null;
  }

  function onTouchMove(event) {
    if (touchY === null) return;
    event.preventDefault();
    const nextY = event.touches[0]?.clientY ?? touchY;
    const delta = touchY - nextY;
    touchY = nextY;
    if (intro.classList.contains("is-window-ready") && delta > 0) {
      advanceWindow(delta / Math.max(1, stage.clientHeight) * 1.5);
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(travelFrame);
    flight.stop();
    window.clearTimeout(exitTimer);
    window.removeEventListener("resize", paint);
    intro.removeEventListener("wheel", onWheel);
    intro.removeEventListener("touchstart", onTouchStart);
    intro.removeEventListener("touchmove", onTouchMove);
    hint?.removeEventListener("click", onHintClick);
    window.removeEventListener("hashchange", onRoute);
    document.removeEventListener("keydown", onKey);
    document.removeEventListener("atlas:window-ready", openCurtain);
    reducedMotion.removeEventListener("change", paint);
    document.body.classList.remove("atlas-window-active");
    document.querySelector("#main")?.classList.remove("atlas-globe-arriving");
    intro.remove();
  }

  function enter() {
    if (!intro.classList.contains("is-window-ready") || intro.classList.contains("is-exiting")) return;
    document.querySelectorAll("body > [inert]").forEach(element => {
      element.inert = false;
    });
    const main = document.querySelector("#main");
    cancelAnimationFrame(travelFrame);
    windowProgress = targetProgress = 1;
    paint();
    main?.focus({ preventScroll: true });
    intro.classList.add("is-exiting");
    if (reducedMotion.matches) {
      dispose();
      return;
    }
    exitTimer = window.setTimeout(dispose, 850);
  }

  function onKey(event) {
    if (event.key === "Escape" && intro.classList.contains("is-window-ready")) {
      enter();
    } else if (["ArrowDown", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      if (intro.classList.contains("is-window-ready")) advanceWindow(.2);
    }
  }

  function onRoute() {
    dispose();
  }

  function openCurtain() {
    if (disposed) return;
    curtainOpened = true;
    shade.style.transition = "transform 1.35s cubic-bezier(.2,.75,.3,1)";
    shade.style.transform = "translateY(-103%)";
  }

  function onHintClick() {
    advanceWindow(.38);
  }

  try {
    document.body.classList.add("atlas-window-active");
    window.addEventListener("resize", paint);
    intro.addEventListener("wheel", onWheel, { passive: false });
    intro.addEventListener("touchstart", onTouchStart, { passive: true });
    intro.addEventListener("touchmove", onTouchMove, { passive: false });
    hint?.addEventListener("click", onHintClick);
    document.addEventListener("atlas:window-ready", openCurtain);
    window.addEventListener("hashchange", onRoute);
    document.addEventListener("keydown", onKey);
    reducedMotion.addEventListener("change", paint);
    paint();
  } catch (error) {
    dispose();
    console.warn("Atlas loading screen was skipped:", error);
  }
})();

(() => {
  "use strict";

  const main = document.querySelector("#main");
  if (!main) return;

  const homeHTML = main.innerHTML;
  const storageKey = "atlas-of-encounter-v1";

  const cities = {
    "new-york": {
      name: "New York",
      country: "United States",
      coordinates: [-74.506, 38.7128]
    },
    istanbul: {
      name: "Istanbul",
      country: "Turkey",
      coordinates: [23.9784, 38.0082]
    },
    paris: {
      name: "Paris",
      country: "France",
      coordinates: [2.3522, 44.5566]
    },
    tokyo: {
      name: "Tokyo",
      country: "Japan",
      coordinates: [133.6917, 28.6895]
    },
    "mexico-city": {
      name: "Mexico City",
      country: "Mexico",
      coordinates: [-115.1332, 19.4326]
    },
    morocco: {
      name: "Morocco",
      country: "Morocco",
      coordinates: [-7.9811, 27.6295]
    },
  };

  const places = Object.keys(cities).flatMap(cityId => {
    const books = window.ATLAS_CITIES?.[cityId]?.places || [];
    return books.map(place => ({ ...place, cityId }));
  });

  const byId = new Map(places.map(place => [place.id, place]));

  let state = readState();
  let currentCity = "";
  let category = "All";
  let search = "";
  let previewId = "";
  let atlasFilter = "all";
  let worldPromise;
  let globe;
  let personalMap;
  let toastTimer;
  let readerTurnDirection = "";
  let readerDrag = null;
  let zineTransition = null;
  let appReadyAnnounced = false;

  function announceAppReady(globeReady) {
    if (appReadyAnnounced) return;
    appReadyAnnounced = true;
    document.dispatchEvent(new CustomEvent("atlas:app-ready", {
      detail: { globeReady }
    }));
  }

  function setCityDirectoryOpen(open) {
    const hero = main.querySelector(".home-hero");
    const directory = main.querySelector("#home-city-directory");
    const toggle = main.querySelector(".browse-cities-toggle");
    const backdrop = main.querySelector(".city-directory-backdrop");
    if (!hero || !directory || !toggle) return;

    hero.classList.toggle("is-directory-open", open);
    directory.inert = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".browse-cities-label").textContent =
      open ? "Close cities" : "Browse cities";
    toggle.querySelector(".browse-cities-icon").textContent = open ? "↙" : "↗";
    if (backdrop) backdrop.hidden = !open;
    if (!open) toggle.focus();
  }

  main.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(".browse-cities-toggle")) {
      const toggle = main.querySelector(".browse-cities-toggle");
      setCityDirectoryOpen(toggle?.getAttribute("aria-expanded") !== "true");
    } else if (target?.closest(".city-directory-close, .city-directory-backdrop")) {
      setCityDirectoryOpen(false);
    }
  });

  main.addEventListener("keydown", event => {
    if (event.key === "Escape" &&
        main.querySelector(".browse-cities-toggle")?.getAttribute("aria-expanded") === "true") {
      event.preventDefault();
      setCityDirectoryOpen(false);
    }
  });

  main.addEventListener("pointerover", event => {
    const target = event.target instanceof Element ? event.target : null;
    const row = target?.closest(".city-strip-card");
    if (row && !(event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) {
      globe?.focusCity(row.hash.slice(2));
    }
  });

  main.addEventListener("pointerout", event => {
    const target = event.target instanceof Element ? event.target : null;
    const row = target?.closest(".city-strip-card");
    if (!row) return;
    const nextRow = event.relatedTarget instanceof Element
      ? event.relatedTarget.closest(".city-strip-card")
      : null;
    if (nextRow !== row) globe?.clearFocus();
  });

  main.addEventListener("focusin", event => {
    const target = event.target instanceof Element ? event.target : null;
    const row = target?.closest(".city-strip-card");
    if (row) globe?.focusCity(row.hash.slice(2));
  });

  main.addEventListener("focusout", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest(".city-strip-card")) return;
    const nextRow = event.relatedTarget instanceof Element
      ? event.relatedTarget.closest(".city-strip-card")
      : null;
    if (!nextRow) globe?.clearFocus();
  });

  // 1. 通用工具和收藏

  function html(value) {
    const characters = {
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    };
    return String(value ?? "").replace(/[&<>"']/g, c => characters[c]);
  }

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.version === 1 && saved.places &&
          typeof saved.places === "object") {
        return saved;
      }
    } catch {
      // 第一次打开网站或无法读取时，使用空收藏。
    }
    return { version: 1, places: {} };
  }

  function entry(id) {
    return state.places[id] || { status: null, note: "" };
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch {
      notify("Your browser could not save this. Download your atlas before leaving.");
      return false;
    }
  }

  function notify(message) {
    const toast = document.querySelector("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2800);
  }

  function updateNav() {
    const page = location.hash.slice(2);
    const active = ["atlas", "about"].includes(page) ? page : "explore";

    document.querySelectorAll("[data-nav]").forEach(link => {
      if (link.dataset.nav === active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    const badge = document.querySelector("#saved-count");
    if (badge) {
      const count = places.filter(place => entry(place.id).status).length;
      badge.textContent = count;
      badge.hidden = count === 0;
    }
  }

  // 2. 封面和照片

  function picture(place) {
    if (!place.image) return "";
    return `<img src="${html(place.image)}" alt="${html(place.title)}"
      data-photo="${html(place.id)}">`;
  }

  // Missing photos should not replace real photos with sketch illustrations.
  main.addEventListener("error", event => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.photo) return;
    const visitArt = img.closest(".visit-art");
    img.remove();
    visitArt?.classList.add("visit-art-empty");
  }, true);

  function cover(place) {
    const coverVisual = place.image
      ? `<div class="cover-photo-collage">
          <img src="${html(place.image)}" alt="${html(place.title)}"
            data-photo="${html(place.id)}">
        </div>`
      : `<div class="cover-index-mark" aria-hidden="true">
          <span>${html(place.category.slice(0, 1).toUpperCase())}</span>
          <small>${html(place.area)}</small>
        </div>`;

    return `
      <div
        class="book-cover"
        style="
          --book: ${html(place.color)};
          --book-ink: ${html(place.ink)};
        "
      >
        <span class="cover-imprint">THE ATLAS OF ENCOUNTER</span>

        <h3>${html(place.title)}</h3>

        ${coverVisual}

        <div class="cover-bottom">
          <span>${html(cities[place.cityId].name)}</span>
          <span>${html(place.category)}</span>
        </div>
      </div>
    `;
  }

  function readLink(place, spread = 0) {
    return `#/read/${encodeURIComponent(place.id)}/${spread}`;
  }

  // 3. 首页地球

  function getWorld() {
    if (!worldPromise) {
      worldPromise = fetch(
        "https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json"
      ).then(response => {
        if (!response.ok) throw new Error("Map data unavailable");
        return response.json();
      }).catch(error => {
        worldPromise = null;
        throw error;
      });
    }
    return worldPromise;
  }

  let paintingPromise;
  async function mountGlobe() {
    const canvas = document.querySelector("#globe");
    if (!canvas) return false;

    try {
      if (!window.d3 || !window.topojson) throw new Error("Map tools unavailable");
      paintingPromise ??= loadPaintedGlobe("images/painted-earth.jpg").catch(() => null);
      const [world, drawPainting] = await Promise.all([getWorld(), paintingPromise]);
      if (!canvas.isConnected) return false;

      const d3 = window.d3;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");

      const land = topojson.feature(world, world.objects.land);
      const borders = topojson.mesh(
        world, world.objects.countries, (a, b) => a !== b
      );
      const projection = d3.geoOrthographic().clipAngle(90);
      const path = d3.geoPath(projection, context);
      const grid = d3.geoGraticule10();

      // 初始视角朝向北大西洋，纽约和欧洲都容易找到。
      const startingRotation = [35, -33, 0];
      let rotation = [...startingRotation];
      let width, height, radius;
      let markers = [];
      let drag = null;
      let hoveredMarker = "";
      let activeCityId = "";
      let focusTarget = null;
      let showCities = true;
      let autoRotate = true;
      let autoRotateFrame = 0;
      let previousFrameTime = 0;

      function draw() {
        if (!width || !height) return;
        const c = context;
        c.clearRect(0, 0, width, height);
        projection.rotate(rotation);

        if (drawPainting) {
          drawPainting(c, width/2, height/2, radius, rotation);
        } else {
          c.beginPath();
          path({ type: "Sphere" });
          c.fillStyle = "#294b60";
          c.fill();

          c.beginPath();
          path(grid);
          c.strokeStyle = "rgba(255,255,255,.13)";
          c.lineWidth = 0.7;
          c.stroke();

          c.beginPath();
          path(land);
          c.fillStyle = "#fff";
          c.fill();

          c.beginPath();
          path(borders);
          c.strokeStyle = "#d5dcdf";
          c.lineWidth = 0.6;
          c.stroke();

        }

        markers = [];
        c.globalAlpha = showCities ? 1 : 0;
        const front = [-rotation[0], -rotation[1]];
        for (const [id, city] of Object.entries(cities)) {
          if (d3.geoDistance(city.coordinates, front) > Math.PI / 2 - 0.05) continue;

          const [x, y] = projection(city.coordinates);
          const label = city.name;
          c.font = "600 12px Arial";
          const w = c.measureText(label).width + 20;
          const h = 28;
          const left = Math.max(2, Math.min(x + 10, width - w - 2));
          let top = Math.max(2, y - 32);

          // 让靠得近的城市名称错开。
          if (markers.some(m =>
            left < m.left + m.w && left + w > m.left &&
            top < m.top + m.h && top + h > m.top
          )) top = Math.min(height - h - 2, y + 10);

          const isHovered = hoveredMarker === id || activeCityId === id;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(left + 12, top + h - 3);
          const connector = c.createLinearGradient(x, y, left + 12, top + h - 3);
          connector.addColorStop(0, "rgba(245,226,192,.9)");
          connector.addColorStop(1, "rgba(193,157,101,.72)");
          c.strokeStyle = connector;
          c.lineWidth = 1.5;
          c.stroke();

          c.beginPath();
          c.arc(x, y, 9, 0, Math.PI * 2);
          const halo = c.createRadialGradient(x - 2, y - 3, 1, x, y, 9);
          halo.addColorStop(0, "rgba(255,245,220,.72)");
          halo.addColorStop(.52, "rgba(219,184,126,.36)");
          halo.addColorStop(1, "rgba(98,66,34,0)");
          c.fillStyle = halo;
          c.fill();
          c.beginPath();
          c.arc(x, y, 5, 0, Math.PI * 2);
          const pin = c.createLinearGradient(x - 4, y - 5, x + 4, y + 5);
          pin.addColorStop(0, "#fff4d5");
          pin.addColorStop(.28, "#ddbd82");
          pin.addColorStop(.58, "#977044");
          pin.addColorStop(.8, "#ead19c");
          pin.addColorStop(1, "#765637");
          c.fillStyle = pin;
          c.fill();
          c.strokeStyle = "rgba(255,246,224,.92)";
          c.lineWidth = 1.5;
          c.stroke();
          c.beginPath();
          c.arc(x - 1.5, y - 2, 1.1, 0, Math.PI * 2);
          c.fillStyle = "rgba(255,250,233,.92)";
          c.fill();

          c.beginPath();
          c.roundRect(left, top, w, h, 14);
          const labelFill = c.createLinearGradient(left, top, left + w, top);
          if (isHovered) {
            labelFill.addColorStop(0, "#102538");
            labelFill.addColorStop(.1, "#27485f");
            labelFill.addColorStop(.32, "#416c80");
            labelFill.addColorStop(.55, "#30576d");
            labelFill.addColorStop(.88, "#17354a");
            labelFill.addColorStop(1, "#0b1c2b");
          } else {
            labelFill.addColorStop(0, "#071722");
            labelFill.addColorStop(.1, "#142d40");
            labelFill.addColorStop(.32, "#2c5064");
            labelFill.addColorStop(.55, "#214359");
            labelFill.addColorStop(.88, "#11293a");
            labelFill.addColorStop(1, "#06151f");
          }
          c.fillStyle = labelFill;
          c.shadowColor = isHovered ? "rgba(239,205,142,.72)" : "rgba(43,30,15,.42)";
          c.shadowBlur = isHovered ? 12 : 5;
          c.shadowOffsetY = isHovered ? 0 : 2;
          c.fill();
          c.shadowColor = "transparent";
          c.shadowBlur = 0;
          c.shadowOffsetY = 0;
          c.beginPath();
          c.roundRect(left, top, w, h, 14);
          c.strokeStyle = isHovered ? "#f2ddb0" : "#c8a86f";
          c.lineWidth = 1.2;
          c.stroke();

          c.beginPath();
          c.roundRect(left + 1, top + 1, w - 2, h - 2, 13);
          c.strokeStyle = "rgba(255,239,202,.72)";
          c.lineWidth = .7;
          c.stroke();

          c.fillStyle = "#f4ead7";
          c.textBaseline = "middle";
          c.fillText(label, left + 10, top + h / 2);

          markers.push({ id, x, y, left, top, w, h });
        }
        c.globalAlpha = 1;
      }

      function resize() {
        const rect = canvas.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        radius = Math.min(width * 0.45, height * 0.46);
        projection.translate([width / 2, height / 2]).scale(radius);
        draw();
      }

    function select(id) {

      location.hash = "/" + id;
    }

      function rotate(dx, dy = 0) {
        autoRotate = false;
        focusTarget = null;
        activeCityId = "";
        rotation[0] += dx;
        rotation[1] = Math.max(-75, Math.min(75, rotation[1] + dy));
        draw();
      }

      function focusCity(id) {
        const city = cities[id];
        if (!city) return;
        autoRotate = false;
        activeCityId = id;
        let longitude = -city.coordinates[0];
        while (longitude - rotation[0] > 180) longitude -= 360;
        while (longitude - rotation[0] < -180) longitude += 360;
        focusTarget = [longitude, -city.coordinates[1], 0];
      }

      function clearFocus() {
        if (!activeCityId && !focusTarget) return;
        activeCityId = "";
        focusTarget = null;
        autoRotate = true;
        previousFrameTime = 0;
        draw();
      }

      function revealCities() {
        showCities = true;
        draw();
      }

      function markerAt(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const x = (clientX - rect.left) * width / rect.width;
        const y = (clientY - rect.top) * height / rect.height;
        return markers.find(marker =>
          Math.hypot(x - marker.x, y - marker.y) < 14 ||
          (x >= marker.left && x <= marker.left + marker.w &&
           y >= marker.top && y <= marker.top + marker.h)
        );
      }

      canvas.addEventListener("pointermove", revealCities);
      canvas.addEventListener("focus", revealCities);
      canvas.addEventListener("pointerleave", () => {
        hoveredMarker = "";
        canvas.style.cursor = "grab";
        draw();
      });
      canvas.addEventListener("blur", draw);
      canvas.addEventListener("pointerdown", event => {
        revealCities();
        autoRotate = false;
        if (event.button !== 0 || drag) return;
        drag = {
          id: event.pointerId, x: event.clientX, y: event.clientY,
          start: [...rotation], moved: false
        };
        canvas.setPointerCapture(event.pointerId);
      });

      canvas.addEventListener("pointermove", event => {
        if (!drag || drag.id !== event.pointerId) {
          const marker = markerAt(event.clientX, event.clientY);
          const nextHovered = marker?.id || "";
          canvas.style.cursor = nextHovered ? "pointer" : "grab";
          if (hoveredMarker !== nextHovered) {
            hoveredMarker = nextHovered;
            draw();
          }
          return;
        }
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (Math.hypot(dx, dy) > 4) drag.moved = true;
        if (!drag.moved) return;
        rotation = [
          drag.start[0] + dx * 0.32,
          Math.max(-75, Math.min(75, drag.start[1] - dy * 0.32)),
          0
        ];
        draw();
      });

      canvas.addEventListener("pointerup", event => {
        if (!drag || drag.id !== event.pointerId) return;
        const moved = drag.moved;
        drag = null;
        if (moved) return;
        const hit = markerAt(event.clientX, event.clientY);
        if (hit) select(hit.id);
      });

      canvas.addEventListener("pointercancel", () => { drag = null; });
      canvas.addEventListener("keydown", event => {
        autoRotate = false;
        const turns = {
          ArrowLeft: [-12, 0], ArrowRight: [12, 0],
          ArrowUp: [0, 12], ArrowDown: [0, -12]
        };
        if (turns[event.key]) {
          event.preventDefault();
          rotate(...turns[event.key]);
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          const nearest = [...markers].sort((a, b) =>
            Math.hypot(a.x - width / 2, a.y - height / 2) -
            Math.hypot(b.x - width / 2, b.y - height / 2)
          )[0];
          if (nearest) select(nearest.id);
        }
      });

      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      globe = {
        rotate,
        focusCity,
        clearFocus,
        reset() {
          rotation = [...startingRotation];
          activeCityId = "";
          focusTarget = null;
          autoRotate = true;
          draw();
        },
        destroy() {
          observer.disconnect();
          cancelAnimationFrame(autoRotateFrame);
        }
      };
      resize();

      function animate(time) {
        if (!document.hidden) {
          if (!previousFrameTime) previousFrameTime = time;
          const elapsed = Math.min(time - previousFrameTime, 80);
          previousFrameTime = time;
          if (focusTarget) {
            const easing = 1 - Math.exp(-elapsed / 280);
            rotation[0] += (focusTarget[0] - rotation[0]) * easing;
            rotation[1] += (focusTarget[1] - rotation[1]) * easing;
            if (Math.abs(focusTarget[0] - rotation[0]) < .08 &&
                Math.abs(focusTarget[1] - rotation[1]) < .08) {
              rotation = [...focusTarget];
              focusTarget = null;
            }
            draw();
          } else if (autoRotate && elapsed >= 16) {
            rotation[0] += elapsed * 0.002;
            draw();
          }
        } else {
          previousFrameTime = 0;
        }
        autoRotateFrame = requestAnimationFrame(animate);
      }

      autoRotateFrame = requestAnimationFrame(animate);
      return true;
    } catch (error) {
      if (!canvas.isConnected) return false;
      console.error("Globe:", error);
      const message = document.createElement("p");
      message.className = "globe-fallback";
      message.textContent = "The globe could not load. Choose a city below.";
      canvas.replaceWith(message);
      return false;
    }
  }

  // 4. 城市书架

  function renderShelf(id) {
    if (currentCity !== id) {
      category = "All";
      search = "";
      previewId = "";
    }
    currentCity = id;
    const city = cities[id];
    const books = places.filter(place => place.cityId === id);
    const categories = ["All", ...new Set(books.map(place => place.category))];
    document.title = `${city.name} · The Atlas of Encounter`;

    main.innerHTML = `<section class="shelf-page" data-city="${html(id)}">
      <a class="back-link" href="#/">← Back to the globe</a>
      <div class="shelf-heading">
        <div><p class="eyebrow">${html(city.country)}</p>
        <h1>${html(city.name)}</h1></div>
        <p>Pick a spine to open a zine.</p>
      </div>
      ${books.length ? `
        <div class="shelf-toolbar">
          <div class="filters">${categories.map(name => `
            <button data-category="${html(name)}"
              aria-pressed="${name === category}">${html(name)}</button>`).join("")}
          </div>
          <input id="zine-search" type="search" aria-label="Search zines"
            placeholder="Search this shelf…" value="${html(search)}">
        </div>` : ""}
      <div id="shelf-body"></div>
    </section>`;
    drawShelf();
  }

  function drawShelf() {
    const body = document.querySelector("#shelf-body");
    if (!body) return;

    const cityBooks = places.filter(place => place.cityId === currentCity);
    const query = search.trim().toLowerCase();

    const books = cityBooks.filter(place => {
      const matchesCategory =
        category === "All" || place.category === category;

      const text = [
        place.title,
        place.area,
        place.category,
        place.reading,
        place.author
      ].join(" ").toLowerCase();

      return matchesCategory && text.includes(query);
    });

    if (books.length === 0) {
      body.innerHTML = cityBooks.length
        ? `<div class="empty-search">
             <p>No matching zines.</p>
             <button class="text-button" data-action="reset-search">
               Show all zines
             </button>
           </div>`
        : `<div class="empty-search">
             <p>This city collection is coming soon.</p>
           </div>`;
      return;
    }

    if (!books.some(book => book.id === previewId)) {
      previewId = books[0].id;
    }

    body.innerHTML = `
      <div class="bookshelf-layout">
        <div class="shelf-left">
          <p class="eyebrow shelf-kicker">
            ${books.length} ${books.length === 1 ? "zine" : "zines"}
            · Your ${html(cities[currentCity].name)} shelf
          </p>

          <div class="book-spines">
            ${books.map(place => `
              <a
                class="book-spine"
                href="${readLink(place)}"
                data-preview="${html(place.id)}"
                style="
                  --book: ${html(place.color)};
                  --book-ink: ${html(place.ink)};
                  --height: ${Number(place.height) || 360}px;
                "
              >
                <span class="spine-top" aria-hidden="true">✶</span>
                <span class="spine-title">${html(place.title)}</span>
                <span class="spine-bottom">
                  ${html(cities[currentCity].name.toUpperCase())}
                </span>
              </a>
            `).join("")}
          </div>

          <div class="shelf-base"></div>
          <p class="shelf-hint">A whole city, one story at a time.</p>
        </div>

        <aside id="book-preview" class="book-preview"></aside>
      </div>
    `;

    showPreview(previewId);
  }


  function showPreview(id) {
    const place = byId.get(id);
    const panel = document.querySelector("#book-preview");
    if (!place || !panel) return;
    previewId = id;
    panel.innerHTML = `
      <a class="cover-link" href="${readLink(place)}">${cover(place)}</a>
      <p class="eyebrow">${html(place.category)} · ${html(place.area)}</p>
      <a class="text-link" href="${readLink(place)}">Read this zine</a>`;
    main.querySelectorAll("[data-preview]").forEach(book => {
      book.classList.toggle("selected", book.dataset.preview === id);
    });
  }

  for (const type of ["pointerover", "focusin"]) {
    main.addEventListener(type, event => {
      const book = event.target.closest("[data-preview]");
      if (book && previewId !== book.dataset.preview) showPreview(book.dataset.preview);
    });
  }

  // 5. 阅读页：每本四页，两次跨页

  function saveButtons(place) {
    const status = entry(place.id).status;
    return `<div class="save-actions" data-save-group="${html(place.id)}">
      <button data-save="want" data-id="${html(place.id)}"
        aria-pressed="${status === "want"}">♡ Want to Visit</button>
      <button data-save="visited" data-id="${html(place.id)}"
        aria-pressed="${status === "visited"}">✓ Visited</button>
    </div>`;
  }

  function bookPage(kind, left, right, content, foot, number) {
    return `<article class="book-page ${kind}">
      <div class="page-running"><span>${html(left)}</span><span>${html(right)}</span></div>
      <div class="page-content">${content}</div>
      <div class="page-number"><span>${html(foot)}</span><span>${number}</span></div>
    </article>`;
  }

  function renderReader(id, spread) {
    const turnDirection = readerTurnDirection;
    readerTurnDirection = "";
    const p = byId.get(id);
    if (!p) return missing();
    const city = cities[p.cityId].name;
    const second = spread === "1";
    const closed = spread === "cover";
    const cityBooks = places.filter(place => place.cityId === p.cityId);
    const currentIndex = cityBooks.findIndex(place => place.id === id);
    const nextPlace = cityBooks[currentIndex + 1] || null;
    const previousPlace = cityBooks[currentIndex - 1] || null;
    const neighbor = (place, side) => place ? `
      <a class="reader-neighbor reader-neighbor-${side}" data-zine-link
        href="${readLink(place, "cover")}" aria-label="${side === "next" ? "Next" : "Previous"} zine: ${html(place.title)}"
        style="--cover-color: ${html(place.color)}; --cover-ink: ${html(place.ink)}">
        <div class="reader-neighbor-cover" aria-hidden="true">${cover(place)}</div>
        <span class="neighbor-caption"><small>${side === "next" ? "Next zine" : "Previous zine"}</small>
          <strong>${html(place.title)}</strong><span aria-hidden="true">${side === "next" ? "↗" : "↖"}</span>
        </span>
      </a>` : "";
    document.title = `${p.title} · The Atlas of Encounter`;

    const firstPair = () =>
      bookPage("title-page", "The Atlas of Encounter", city, `
        <p class="eyebrow">${html(p.category)} · ${html(p.area)}</p>
        <h1>${html(p.title)}</h1>
        <div class="zine-illustration">${picture(p)}</div>`,
        "A place to begin", "01") +
      bookPage("story-page", "A story behind the place", p.category, `
        <h2>${html(p.deck)}</h2>
        ${(p.paragraphs || []).map(text => `<p>${html(text)}</p>`).join("")}
        ${p.reading ? `
          <aside class="reading-card">
            <span class="eyebrow">Read a little before you go</span>
            ${(p.sources || []).length
              ? `<a target="_blank" rel="noopener noreferrer"
                  class="reading-link"
                  href="${html(p.sources[0][1])}">
                  <strong>${html(p.reading)}</strong>
                </a>`
              : `<strong>${html(p.reading)}</strong>`}
            <span>${html(p.author)}</span>
          </aside>` : ""}
        ${saveButtons(p)}
        <a class="text-link keep-reading" href="${readLink(p, 1)}">Keep exploring</a>`,
        p.area, "02");

    const secondPair = () =>
      bookPage("visit-page", "The Atlas of Encounter", city, `
        <p class="eyebrow">Visiting notes</p><h2>${html(p.takeaway)}</h2>
        <div class="visit-art">${p.visitImage || p.image
          ? `<img src="${html(p.visitImage || p.image)}"
              alt="${html(p.title)}" data-photo="${html(p.id)}">`
          : ""}</div>
        <p>${html(p.visit)}</p>
        <a class="text-link" target="_blank" rel="noopener noreferrer"
          href="https://www.openstreetmap.org/?mlat=${Number(p.lat)}&amp;mlon=${Number(p.lng)}#map=17/${Number(p.lat)}/${Number(p.lng)}">
          Find this place on the map</a>`, p.area, "03") +
      bookPage("notes-page", "My Atlas", "Your page", `
        <h2>${html(p.question)}</h2>
        <label class="eyebrow" for="personal-note">A note to yourself</label>
        <textarea id="personal-note" data-note-id="${html(id)}" maxlength="3000"
          placeholder="Something you want to remember…">${html(entry(id).note)}</textarea>
        <p class="note-feedback" aria-live="polite">Your notes stay in this browser.</p>
        ${saveButtons(p)}
        <div class="source-links"><span class="eyebrow">Sources</span>
          ${(p.sources || []).map(([label, url]) => `
            <a target="_blank" rel="noopener noreferrer"
              href="${html(url)}">${html(label)}</a>`).join("")}
        </div>`, "Personal notes", "04");

    main.innerHTML = `<section class="reader-page${second ? " is-last-spread" : ""}${closed ? " is-cover-view" : ""}" data-city="${p.cityId}">
      <div class="reader-top">
        <a class="back-link" href="#/${p.cityId}">Back to the bookshelf</a>
        <span>${html(city)} / ${html(p.title)}</span>
      </div>
      <div class="reader-stage">
        ${neighbor(previousPlace, "previous")}
        ${neighbor(nextPlace, "next")}
      <div class="open-book${closed ? " is-closed-book" : ""}${turnDirection ? ` turn-${turnDirection}` : ""}" data-next-zine="${nextPlace ? html(readLink(nextPlace, "cover")) : ""}">
        ${closed ? `<div class="reader-closed-cover">${cover(p)}</div>` : `
        <div class="turn-underlay" aria-hidden="true" inert>
          ${second ? firstPair() : secondPair()}
        </div>
        ${second ? secondPair() : firstPair()}`}
      </div>
      ${second
        ? `<button class="reader-arrow reader-arrow-previous" data-turn="0" data-id="${html(id)}"
            aria-label="Previous pages"><span aria-hidden="true">‹</span></button>`
        : previousPlace ? `<a class="reader-arrow reader-arrow-previous" data-zine-link href="${readLink(previousPlace, "cover")}" aria-label="Previous zine: ${html(previousPlace.title)}"><span aria-hidden="true">‹</span></a>` : ""}
      ${closed
        ? `<a class="reader-arrow reader-arrow-next" data-zine-link href="${readLink(p)}" aria-label="Open ${html(p.title)}"><span aria-hidden="true">›</span></a>`
        : second && nextPlace
        ? `<a class="reader-arrow reader-arrow-next" data-zine-link href="${readLink(nextPlace, "cover")}"
            aria-label="Open next zine: ${html(nextPlace.title)}"><span aria-hidden="true">›</span></a>`
        : `<button class="reader-arrow reader-arrow-next" data-turn="1" data-id="${html(id)}"
            aria-label="Next pages" ${second ? "disabled" : ""}><span aria-hidden="true">›</span></button>`}
      </div>
      <nav class="reader-dock" aria-label="Zine pages">
        <span class="reader-dock-title">${html(p.title)}</span>
        ${closed ? "" : `<div class="reader-progress">
          <button data-turn="0" data-id="${html(id)}" aria-label="Pages 1–2" ${second ? "" : 'aria-current="page"'}></button>
          <button data-turn="1" data-id="${html(id)}" aria-label="Pages 3–4" ${second ? 'aria-current="page"' : ""}></button>
        </div>`}
        <span class="reader-page-count">${closed ? "Cover" : `${second ? "3–4" : "1–2"} / 4`}</span>
      </nav>
      <p class="reader-cue">${closed ? "Open the cover to begin." : second && nextPlace ? `One more turn to ${html(nextPlace.title)}` : "Turn a page, find a little more."}</p>
    </section>`;

    if (closed) return;
    const book = main.querySelector(".open-book");
    const underlay = book.querySelector(".turn-underlay");
    const currentPages = book.querySelectorAll(":scope > .book-page");
    const targetPages = underlay.querySelectorAll(".book-page");
    underlay.querySelectorAll("[id]").forEach(element =>
      element.removeAttribute("id")
    );
    underlay.querySelectorAll("label[for]").forEach(label =>
      label.removeAttribute("for")
    );

    const direction = second ? "backward" : "forward";
    const sourcePage = currentPages[second ? 0 : 1];
    const destinationPage = targetPages[second ? 1 : 0];
    const sheet = document.createElement("div");
    sheet.className = `turn-sheet turn-sheet-${direction}`;
    sheet.setAttribute("aria-hidden", "true");
    sheet.inert = true;

    for (const [faceName, page] of [
      ["turn-front", sourcePage],
      ["turn-back", destinationPage]
    ]) {
      const face = document.createElement("div");
      face.className = `turn-face ${faceName}`;
      const clone = page.cloneNode(true);
      clone.querySelectorAll("[id]").forEach(element =>
        element.removeAttribute("id")
      );
      clone.querySelectorAll("label[for]").forEach(label =>
        label.removeAttribute("for")
      );
      face.append(clone);
      sheet.append(face);
    }
    const faces = [...sheet.children];
    for (let i = 0; i < 20; i++) {
      const strip = document.createElement("div");
      strip.className = "turn-strip";
      strip.style.setProperty("--slice", i);
      faces.forEach(face => strip.append(face.cloneNode(true)));
      sheet.append(strip);
    }
    faces.forEach(face => face.remove());
    const corner = document.createElement("span");
    corner.className = `turn-corner turn-corner-${direction}`;
    corner.setAttribute("aria-hidden", "true");
    book.append(sheet, corner);
  }

  // 6. My Atlas 和个人地图

  function clearMap() {
    if (personalMap) personalMap.remove();
    personalMap = null;
  }

  function drawMap(shown) {
    const element = document.querySelector("#atlas-map");
    if (!element) return;
    if (!window.L) {
      element.textContent = "Connect to the internet to load the map.";
      return;
    }

    personalMap = L.map(element, { scrollWheelZoom: false });
    const points = [];
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(personalMap);

    for (const p of shown) {
      if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) continue;
      const point = [p.lat, p.lng];
      points.push(point);
      const status = entry(p.id).status;
      const icon = L.divIcon({
        className: "marker-shell",
        html: `<span class="map-pin ${status}">${status === "visited" ? "✓" : "♡"}</span>`,
        iconSize: [30, 30], iconAnchor: [15, 15]
      });
      L.marker(point, { icon, title: p.title }).addTo(personalMap)
        .bindPopup(`<strong>${html(p.title)}</strong><br>
          <a href="${readLink(p)}">Read this zine</a>`);
    }
    if (points.length) personalMap.fitBounds(points, { padding: [32, 32], maxZoom: 15 });
    else personalMap.setView([30, 0], 2);
  }

  function renderAtlas() {
    clearMap();
    const saved = places.filter(p => entry(p.id).status);
    const shown = saved.filter(p =>
      atlasFilter === "all" || entry(p.id).status === atlasFilter
    );
    const hasData = places.some(p => entry(p.id).status || entry(p.id).note);

    main.innerHTML = `<section class="atlas-page">
      <div class="atlas-heading"><div>
        <p class="eyebrow">Your collection</p><h1>My Atlas</h1>
      </div><button class="outline-button" data-action="export"
        ${hasData ? "" : "disabled"}>Download my atlas (PNG)</button></div>
      <div class="filters">${[
        ["all", "All places"], ["want", "Want to Visit"], ["visited", "Visited"]
      ].map(([key, label]) => `<button data-filter="${key}"
        aria-pressed="${key === atlasFilter}">${label}
        (${saved.filter(p => key === "all" || entry(p.id).status === key).length})</button>`
      ).join("")}</div>
      ${shown.length ? `<div class="atlas-layout"><div>${shown.map(p => {
        const item = entry(p.id);
        return `<article class="saved-place">
          <a class="saved-cover" href="${readLink(p)}" aria-label="Read ${html(p.title)}">
            ${p.image
              ? `<img src="${html(p.image)}" alt=""
                  data-photo="${html(p.id)}">`
              : `<span class="saved-name-mark"
                  style="--book: ${html(p.color)}; --book-ink: ${html(p.ink)}">
                  <span class="saved-name-rule"></span>
                  <strong>${html(p.title)}</strong>
                </span>`}
          </a>
          <div><p class="eyebrow">${html(cities[p.cityId].name)}</p>
          <h2><a href="${readLink(p)}">${html(p.title)}</a></h2>
          <p>${item.status === "want" ? "♡ Want to Visit" : "✓ Visited"}</p>
          ${item.note ? `<p class="note-excerpt">${html(item.note)}</p>` : ""}
          <div class="saved-controls">
            <button class="text-button" data-id="${html(p.id)}"
              data-save="${item.status === "want" ? "visited" : "want"}">
              ${item.status === "want" ? "Mark visited" : "Move to wishlist"}</button>
            <button class="text-button" data-remove="${html(p.id)}">Remove</button>
          </div></div>
        </article>`;
      }).join("")}</div>
      <div id="atlas-map" aria-label="Map of saved places"></div></div>` :
      `<div class="empty-state"><h2>No places here yet.</h2>
        <p>${saved.length ? "Try another filter." : "Open a zine and save a place."}</p>
        <a class="text-link" href="#/new-york">Explore New York</a></div>`}
      <p class="secondary">Your places and notes are saved in this browser.</p>
    </section>`;
    if (shown.length) drawMap(shown);
  }

  function changeStatus(id, next) {
    const place = byId.get(id);
    if (!place) return;
    const old = entry(id);
    const status = old.status === next ? null : next;
    state.places[id] = { ...old, status };
    const saved = persist();
    if (location.hash === "#/atlas") renderAtlas();
    else main.querySelectorAll("[data-save-group]").forEach(group => {
      if (group.dataset.saveGroup === id) group.outerHTML = saveButtons(place);
    });
    updateNav();
    if (saved) notify(status === "visited" ? "Marked as visited." :
      status === "want" ? "Saved to Want to Visit." : "Removed from saved places.");
  }

  function exportAtlas() {
    const records = places
      .filter(p => entry(p.id).status || entry(p.id).note)
      .map(place => ({ place, saved: entry(place.id) }));
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) {
      notify("Your browser could not create the atlas image.");
      return;
    }

    const width = 1400;
    const margin = 96;
    const contentWidth = width - margin * 2;
    const titleFont = "42px Georgia, serif";
    const noteFont = "24px Arial, sans-serif";

    function wrapText(text, font, maxWidth) {
      context.font = font;
      const lines = [];
      let line = "";
      const tokens = String(text).match(/\s+|[^\s]+/gu) || [];
      for (const token of tokens) {
        if (/^\s+$/u.test(token)) {
          if (line && context.measureText(line + " ").width <= maxWidth) {
            line += " ";
          } else if (line) {
            lines.push(line);
            line = "";
          }
          continue;
        }
        if (context.measureText(line + token).width <= maxWidth) {
          line += token;
          continue;
        }
        if (line) {
          lines.push(line.trimEnd());
          line = "";
        }
        for (const character of token) {
          if (context.measureText(line + character).width > maxWidth && line) {
            lines.push(line);
            line = "";
          }
          line += character;
        }
      }
      if (line) lines.push(line.trimEnd());
      return lines;
    }

    const cards = records.map(({ place, saved }) => {
      const titleLines = wrapText(place.title, titleFont, contentWidth - 64);
      const noteLines = saved.note
        ? wrapText(saved.note, noteFont, contentWidth - 64)
        : [];
      const height = 110 + titleLines.length * 54 +
        (noteLines.length ? 18 + noteLines.length * 34 : 0);
      return { place, saved, titleLines, noteLines, height };
    });

    const cardsHeight = cards.reduce((total, card) => total + card.height, 0) +
      Math.max(0, cards.length - 1) * 20;
    const headerHeight = 300;
    const footerHeight = 110;
    canvas.width = width;
    canvas.height = margin + headerHeight + cardsHeight + footerHeight;

    context.fillStyle = "#0c1924";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#d7a170";
    context.font = "16px Arial, sans-serif";
    context.fillText("THE ATLAS OF ENCOUNTER", margin, 104);
    context.fillStyle = "#f2ecdc";
    context.font = "68px Georgia, serif";
    context.fillText("My Atlas", margin, 196);
    context.fillStyle = "#b6c0bd";
    context.font = "20px Arial, sans-serif";
    context.fillText(
      `${records.length} saved ${records.length === 1 ? "place" : "places"} · ` +
        new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date()),
      margin,
      246
    );
    context.strokeStyle = "#40545c";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(margin, 282);
    context.lineTo(width - margin, 282);
    context.stroke();

    let y = margin + headerHeight;
    for (const card of cards) {
      context.fillStyle = "#10212d";
      context.fillRect(margin, y, contentWidth, card.height);
      context.strokeStyle = "#40545c";
      context.strokeRect(margin, y, contentWidth, card.height);

      const textX = margin + 32;
      context.fillStyle = "#b6c0bd";
      context.font = "17px Arial, sans-serif";
      context.fillText(cities[card.place.cityId].name.toUpperCase(), textX, y + 40);
      context.textAlign = "right";
      context.fillStyle = card.saved.status === "visited" ? "#a2ad8d" : "#d7a170";
      context.fillText(
        card.saved.status === "visited" ? "VISITED" :
          card.saved.status === "want" ? "WANT TO VISIT" : "NOTE",
        width - margin - 32,
        y + 40
      );
      context.textAlign = "left";
      context.fillStyle = "#f2ecdc";
      context.font = titleFont;
      let textY = y + 104;
      for (const line of card.titleLines) {
        context.fillText(line, textX, textY);
        textY += 54;
      }
      if (card.noteLines.length) {
        context.fillStyle = "#b6c0bd";
        context.font = noteFont;
        textY += 4;
        for (const line of card.noteLines) {
          context.fillText(line, textX, textY);
          textY += 34;
        }
      }
      y += card.height + 20;
    }

    context.fillStyle = "#b6c0bd";
    context.font = "18px Arial, sans-serif";
    context.fillText(
      "Your places and notes are saved in this browser.",
      margin,
      canvas.height - 44
    );

    canvas.toBlob(blob => {
      if (!blob) {
        notify("Your browser could not create the atlas image.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "my-atlas-of-encounter.png";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  // 7. 页面切换和按钮

  function missing() {
    main.innerHTML = `<section class="empty-state"><h1>Page not found</h1>
      <a class="text-link" href="#/">Back to the globe</a></section>`;
  }

  function render() {
    globe?.destroy();
    globe = null;
    clearMap();
    document.querySelectorAll("dialog[open]").forEach(d => d.close());
    document.title = "The Atlas of Encounter";
    const [page, id, spread] = location.hash.slice(1).split("/").filter(Boolean);

    if (!page) {
      main.innerHTML = homeHTML;
      // 首页卡片数量跟随城市文件自动更新。
      main.querySelectorAll("a.city-strip-card").forEach(card => {
        const cityId = card.hash.slice(2);
        const count = places.filter(p => p.cityId === cityId).length;
        const label = card.querySelector("small");
        if (label) label.textContent = count
          ? `${count} ${count === 1 ? "zine" : "zines"}`
          : "Coming soon";
      });
      mountGlobe().then(announceAppReady);
    } else if (Object.hasOwn(cities, page)) {
      renderShelf(page);
    } else if (page === "read") {
      renderReader(id, spread);
    } else if (page === "atlas") {
      renderAtlas();
    } else if (page === "about") {
      main.innerHTML = `<section class="about-page">
        <p class="eyebrow">About the project</p><h1>The Atlas of Encounter</h1>
        <p>I often want to read something about a city before I visit.
        This atlas is my way of keeping those books, places, and pictures together.</p>
        <p>Choose a city on the globe, open its bookshelf, and pick a zine.
        You can mark a place you want to visit or add a note after you go.</p>
        <h2>References</h2><p>Mark O’Travel inspired the personal map.
        Issuu inspired the way the zines open into facing pages.</p>
        <h2>Credits</h2><p>Globe: D3, TopoJSON, and World Atlas / Natural Earth.
        Personal map: Leaflet and OpenStreetMap contributors.</p>
        <p>Made by Manlin Zhang.</p><a class="text-link" href="#/">Back to the globe</a>
      </section>`;
    } else missing();
    updateNav();
    if (page) announceAppReady(true);
  }

  function paintTurn(sheet, progress) {
    sheet.progress = progress;
    const backward = sheet.classList.contains("turn-sheet-backward");
    const width = sheet.offsetWidth;
    const step = width / 20;
    const bend = Math.sin(progress * Math.PI) * 0.65;
    let x = 0, z = 0;
    for (let i = 0; i < 20; i++) {
      const strip = sheet.children[backward ? 19 - i : i];
      const angle = progress * Math.PI + bend * (i / 19 - 0.5);
      strip.style.transformOrigin = backward ? "right center" : "left center";
      strip.style.transform = `translate3d(${backward ? width - x - step : x}px,0,${z}px) rotateY(${(backward ? 1 : -1) * angle * 180 / Math.PI}deg)`;
      strip.style.setProperty("--shade", Math.abs(Math.sin(angle)) * 0.22);
      x += step * Math.cos(angle);
      z += step * Math.sin(angle);
    }
  }

  function tweenTurn(sheet, target, duration, done) {
    cancelAnimationFrame(sheet.frame);
    clearTimeout(sheet.timer);
    const from = sheet.progress || 0;
    const start = performance.now();
    const tick = now => {
      if (!sheet.isConnected) return;
      const t = Math.min(1, (now - start) / duration);
      paintTurn(sheet, from + (target - from) * t * t * (3 - 2 * t));
      if (t < 1) {
        sheet.frame = requestAnimationFrame(tick);
      }
      else done();
    };
    sheet.frame = requestAnimationFrame(tick);
    // Background tabs may suspend animation frames; never leave the reader locked.
    sheet.timer = setTimeout(() => {
      cancelAnimationFrame(sheet.frame);
      if (sheet.isConnected && sheet.progress !== target) {
        paintTurn(sheet, target);
        done();
      }
    }, duration + 100);
  }

  function startReaderTurn(book, direction, onComplete, duration = 900) {
    if (!book || zineTransition || book.classList.contains("is-turn-committing")) return false;

    const reducedMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || window.matchMedia("(max-width: 700px)").matches) {
      onComplete();
      return true;
    }

    const sheet = book.querySelector(".turn-sheet");
    if (!sheet || !sheet.classList.contains(`turn-sheet-${direction}`)) {
      onComplete();
      return true;
    }

    book.classList.add(`is-turning-${direction}`);
    book.classList.add("is-turn-committing");
    sheet.classList.add("is-active");

    const sourceHash = location.hash;
    paintTurn(sheet, sheet.progress || 0);
    tweenTurn(sheet, 1, duration, () => {
      book.classList.remove("is-turn-committing");
      if (location.hash === sourceHash && book.isConnected) onComplete();
    });
    return true;
  }

  function returnReaderTurn(book) {
    const sheet = book.querySelector(".turn-sheet.is-active");
    if (!sheet) return;
    book.classList.add("is-turn-committing");
    tweenTurn(sheet, 0, 320, () => {
      sheet.classList.remove("is-active", "is-committing");
      sheet.style.removeProperty("--turn-angle");
      sheet.style.removeProperty("--turn-duration");
      book.classList.remove("is-turning-forward", "is-turning-backward");
      book.classList.remove("is-turn-committing");
    });
  }

  function cancelZineTransition() {
    if (!zineTransition) return;
    const transition = zineTransition;
    zineTransition = null;
    transition.animations.forEach(animation => animation.cancel());
    transition.layers.forEach(layer => layer.remove());
    transition.reader?.classList.remove("is-opening-zine", "is-cover-unfolding");
    main.inert = false;
  }

  function animateZine(transition, element, frames, options) {
    const animation = element.animate(frames, { fill: "forwards", ...options });
    transition.animations.push(animation);
    return new Promise(resolve => {
      const finish = () => { clearTimeout(timer); resolve(); };
      // Hidden browser tabs can pause animation frames. Always release the reader.
      const timer = setTimeout(() => {
        if (animation.playState !== "idle") animation.finish();
        finish();
      }, Number(options.duration) + Number(options.delay || 0) + 180);
      animation.onfinish = finish;
      animation.oncancel = finish;
    });
  }

  function decorativeClone(element) {
    const clone = element.cloneNode(true);
    const originalNotes = element.querySelectorAll("textarea");
    clone.querySelectorAll("textarea").forEach((note, index) => {
      note.value = originalNotes[index].value;
    });
    clone.removeAttribute("id");
    clone.querySelectorAll("[id], label[for]").forEach(node => {
      node.removeAttribute("id");
      node.removeAttribute("for");
    });
    clone.setAttribute("aria-hidden", "true");
    clone.inert = true;
    return clone;
  }

  async function openNeighborZine(href) {
    const stage = main.querySelector(".reader-stage");
    const match = href?.match(/^#\/read\/([^/]+)\/(cover|0)$/);
    const place = match && byId.get(decodeURIComponent(match[1]));
    if (!stage || !place || zineTransition ||
        stage.querySelector(".is-turn-committing, .is-dragging")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      location.hash = href;
      return;
    }

    const openingCover = match[2] === "0" && !!stage.querySelector(".reader-closed-cover");
    if (openingCover) {
      location.hash = href;
      return;
    }
    const source = openingCover ? stage.querySelector(".reader-closed-cover")
      : [...stage.querySelectorAll(".reader-neighbor")]
        .find(link => link.getAttribute("href") === href);
    if (!source) { location.hash = href; return; }
    const sourceBox = source.getBoundingClientRect();
    const sourceMatrix = new DOMMatrixReadOnly(getComputedStyle(source).transform);
    const scale = Math.hypot(sourceMatrix.a, sourceMatrix.b);
    const angle = Math.atan2(sourceMatrix.b, sourceMatrix.a) * 180 / Math.PI;
    const sourceWidth = source.offsetWidth * scale;
    const sourceHeight = source.offsetHeight * scale;
    const oldBook = stage.querySelector(".open-book");
    const stageBox = stage.getBoundingClientRect();
    const backward = source.classList.contains("reader-neighbor-previous");
    const outgoing = document.createElement("div");
    outgoing.className = "reader-stage zine-outgoing";
    Object.assign(outgoing.style, {
      left: `${stageBox.left + oldBook.offsetLeft}px`,
      top: `${stageBox.top + oldBook.offsetTop}px`,
      width: `${oldBook.offsetWidth}px`, height: `${oldBook.offsetHeight}px`
    });
    const oldPages = document.createElement("div");
    oldPages.className = oldBook.className;
    oldPages.style.transform = getComputedStyle(oldBook).transform;
    oldBook.querySelectorAll(":scope > .book-page, :scope > .reader-closed-cover").forEach(page =>
      oldPages.append(decorativeClone(page))
    );
    outgoing.append(oldPages);
    outgoing.inert = true;
    outgoing.setAttribute("aria-hidden", "true");

    const transfer = document.createElement("div");
    transfer.className = "zine-transfer";
    transfer.setAttribute("aria-hidden", "true");
    transfer.inert = true;
    transfer.innerHTML = `<div class="zine-cover-sheet">
      <div class="zine-cover-front">${cover(place)}</div>
      <div class="zine-cover-back"></div>
    </div>`;
    const transition = { animations: [], layers: [outgoing, transfer], reader: null };
    zineTransition = transition;
    main.inert = true;
    document.body.append(outgoing, transfer);

    try {
      // Keep the cover outside main so replacing the spread cannot interrupt it.
      history.pushState(null, "", href);
      render();
      window.scrollTo({ top: 0, behavior: "instant" });
      const reader = main.querySelector(".reader-page");
      transition.reader = reader;
      reader.classList.add("is-opening-zine");
      const book = reader.querySelector(".open-book");
      const firstPage = book.querySelector(":scope > .book-page");
      const box = book.getBoundingClientRect();
      const closedBox = book.querySelector(".reader-closed-cover")?.getBoundingClientRect();
      const mobile = window.matchMedia("(max-width: 700px)").matches;
      const width = closedBox ? closedBox.width : mobile ? box.width : box.width / 2;
      const height = closedBox ? closedBox.height : mobile ? firstPage.offsetHeight : box.height;
      const left = closedBox ? closedBox.left : mobile ? box.left : box.left + width;
      Object.assign(transfer.style, {
        left: `${left}px`, top: `${box.top}px`,
        width: `${width}px`, height: `${height}px`
      });
      if (openingCover && !mobile) transfer.querySelector(".zine-cover-back").append(decorativeClone(firstPage));

      const dx = sourceBox.left + sourceBox.width / 2 - left - width / 2;
      // A cover above the viewport (after scrolling to the last page) enters nearby.
      const sourceY = Math.max(-sourceHeight / 3,
        Math.min(innerHeight, sourceBox.top + sourceBox.height / 2));
      const dy = sourceY - box.top - height / 2;
      const lift = animateZine(transition, transfer, [
        { transform: `translate3d(${dx}px, ${dy}px, 0) rotate(${angle}deg) scale(${sourceWidth / width}, ${sourceHeight / height})` },
        { transform: "translate3d(0, 0, 0) rotate(0) scale(1)" }
      ], { duration: 680, easing: "cubic-bezier(.22,.75,.18,1)" });
      const leave = animateZine(transition, outgoing, [
        { opacity: 1, transform: "translateX(0) scale(1)" },
        { opacity: 0, transform: `translateX(${backward ? 70 : -70}px) scale(.97)` }
      ], { duration: 560, easing: "cubic-bezier(.4,0,.2,1)" });
      const neighbors = [...reader.querySelectorAll(".reader-neighbor")].map(neighbor =>
        animateZine(transition, neighbor,
          [{ opacity: 0 }, { opacity: 1 }],
          { duration: 500, delay: 180, easing: "ease-out" }
        )
      );
      await Promise.all([lift, leave, ...neighbors]);
      if (zineTransition !== transition) return;
      outgoing.remove();
      // Changing zines stops at the closed cover. Only an explicit open flips it.
      if (!openingCover) return;
      await animateZine(transition, transfer.querySelector(".zine-cover-sheet"), [
        { transform: "rotateY(0deg)" }, { transform: "rotateY(0deg)" }
      ], { duration: 120 });
      if (zineTransition !== transition) return;
      reader.classList.add("is-cover-unfolding");
      await animateZine(transition, transfer.querySelector(".zine-cover-sheet"), [
        { transform: "rotateY(0deg)" }, { transform: "rotateY(-180deg)" }
      ], { duration: 1000, easing: "cubic-bezier(.42,0,.18,1)" });
    } finally {
      if (zineTransition === transition) {
        cancelZineTransition();
        main.focus({ preventScroll: true });
      }
    }
  }

  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null;
    const neighborLink = target?.closest("a[data-zine-link]");
    if (neighborLink && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      openNeighborZine(neighborLink.getAttribute("href"));
      return;
    }
    const keepReading = target?.closest("a.keep-reading");
    if (keepReading) {
      event.preventDefault();
      startReaderTurn(
        main.querySelector(".open-book"),
        "forward",
        () => { location.hash = keepReading.hash; }
      );
      return;
    }

    const button = target?.closest("button");
    if (!button || button.disabled) return;
    const data = button.dataset;

    if (data.category) {
      category = data.category;
      renderShelf(currentCity);
    } else if (data.filter) {
      atlasFilter = data.filter;
      renderAtlas();
    } else if (data.save) changeStatus(data.id, data.save);
    else if (data.remove) changeStatus(data.remove, null);
    else if (data.turn !== undefined) {
      if (location.hash === `#/read/${data.id}/${data.turn}` || zineTransition) return;
      const direction = data.turn === "1" ? "forward" : "backward";
      startReaderTurn(
        main.querySelector(".open-book"),
        direction,
        () => { location.hash = `/read/${data.id}/${data.turn}`; }
      );
    }
    else if (data.action === "rotate-left") globe?.rotate(-18);
    else if (data.action === "rotate-right") globe?.rotate(18);
    else if (data.action === "reset-globe") globe?.reset();
    else if (data.action === "export") exportAtlas();
    else if (data.action === "reset-search") {
      search = "";
      category = "All";
      renderShelf(currentCity);
      document.querySelector("#zine-search")?.focus();
    }
  });

  function finishReaderDrag(event, complete) {
    const drag = readerDrag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    readerDrag = null;
    if (drag.book.hasPointerCapture(event.pointerId)) drag.book.releasePointerCapture(event.pointerId);
    if (!drag.started) return;

    drag.book.classList.remove("is-dragging");
    if (drag.nextZine) {
      if (complete && drag.progress > 0.22) openNeighborZine(drag.nextZine);
      else drag.book.style.removeProperty("--exit-progress");
      return;
    }
    if (complete && drag.progress > 0.5) {
      const place = byId.get(drag.id);
      if (!place) {
        returnReaderTurn(drag.book);
        return;
      }
      const started = startReaderTurn(
        drag.book,
        drag.direction,
        () => {
          location.hash = readLink(place, drag.direction === "forward" ? 1 : 0);
        },
        Math.max(180, Math.round(760 * (1 - drag.progress)))
      );
      if (!started) returnReaderTurn(drag.book);
      return;
    }

    returnReaderTurn(drag.book);
  }

  main.addEventListener("pointerdown", event => {
    const target = event.target instanceof Element ? event.target : null;
    const book = target?.closest(".open-book");
    if (!book || readerDrag ||
        window.matchMedia("(max-width: 700px)").matches ||
        (event.pointerType === "mouse" && event.button !== 0) ||
        target.closest("a, button, input, textarea, select, [contenteditable='true']")) {
      return;
    }
    if (zineTransition || book.classList.contains("is-turn-committing") ||
        book.classList.contains("is-turning-forward") ||
        book.classList.contains("is-turning-backward")) return;
    const route = location.hash.match(/^#\/read\/([^/]+)\/([01])$/);
    if (!route) return;

    const page = target.closest(".book-page");
    const currentPages = book.querySelectorAll(":scope > .book-page");
    const nextZine = route[2] === "1" && page === currentPages[1] ? book.dataset.nextZine : "";
    const direction = route[2] === "0" || nextZine ? "forward" : "backward";
    const sourcePage = currentPages[direction === "forward" ? 1 : 0];
    if (page !== sourcePage && !target.closest(".turn-corner")) return;
    const bounds = sourcePage.getBoundingClientRect();
    const edgeZone = bounds.width / 3;
    if ((direction === "forward" && event.clientX < bounds.right - edgeZone) ||
        (direction === "backward" && event.clientX > bounds.left + edgeZone)) {
      return;
    }

    readerDrag = {
      book,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      id: route[1],
      nextZine,
      direction,
      started: false,
      progress: 0
    };
    event.preventDefault();
    book.setPointerCapture(event.pointerId);
  });

  main.addEventListener("pointermove", event => {
    const drag = readerDrag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    const dragDistance = drag.direction === "forward" ? -deltaX : deltaX;
    if (!drag.started) {
      if (dragDistance < 8 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
      drag.started = true;
      drag.book.classList.add("is-dragging");
      if (!drag.nextZine) {
        drag.book.classList.add(`is-turning-${drag.direction}`);
        drag.book.querySelector(".turn-sheet").classList.add("is-active");
      }
    }

    drag.progress = Math.min(
      0.92,
      Math.max(0, dragDistance / Math.max(drag.book.clientWidth, 1))
    );
    if (drag.nextZine) drag.book.style.setProperty("--exit-progress", drag.progress);
    else paintTurn(drag.book.querySelector(".turn-sheet"), drag.progress);
    event.preventDefault();
  });

  main.addEventListener("pointerup", event => finishReaderDrag(event, true));
  main.addEventListener("pointercancel", event => finishReaderDrag(event, false));
  main.addEventListener("lostpointercapture", event => finishReaderDrag(event, false));

  main.addEventListener("input", event => {
    if (event.target.id === "zine-search") {
      search = event.target.value;
      drawShelf();
    }
    if (event.target.id === "personal-note") {
      const id = event.target.dataset.noteId;
      state.places[id] = { ...entry(id), note: event.target.value.slice(0, 3000) };
      document.querySelector(".note-feedback").textContent = persist()
        ? "Saved in this browser." : "Could not save in this browser.";
    }
  });


  document.querySelector(".skip-link")?.addEventListener("click", event => {
    event.preventDefault();
    main.focus();
  });

  document.addEventListener("keydown", event => {
    if (event.target.matches("input, textarea, select") ||
        event.target.isContentEditable || document.querySelector("dialog[open]")) return;
    const match = location.hash.match(/^#\/read\/([^/]+)\/(cover|[01])$/);
    const place = match && byId.get(match[1]);
    if (!place) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      if (zineTransition || main.querySelector(".is-dragging")) return;
      const side = event.key === "ArrowRight" ? "next" : "previous";
      main.querySelector(`.reader-arrow-${side}:not(:disabled)`)?.click();
    }
    if (event.key === "Escape") location.hash = "/" + place.cityId;
  });

  window.addEventListener("hashchange", event => {
    cancelZineTransition();
    render();
    const previousHash = new URL(event.oldURL).hash;
    const openingCover = previousHash.endsWith("/cover") &&
      location.hash === previousHash.replace(/\/cover$/, "/0");
    if (openingCover && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      main.querySelector(".open-book")?.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 400, easing: "ease-out" }
      );
    }
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });
  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) {
      cancelZineTransition();
      state = readState();
      render();
    }
  });

  window.addEventListener("resize", cancelZineTransition);
  window.addEventListener("pagehide", cancelZineTransition);
  window.addEventListener("wheel", cancelZineTransition, { passive: true });
  window.addEventListener("touchmove", cancelZineTransition, { passive: true });

  render();
})();
