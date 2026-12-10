// The Atlas of Encounter
// 城市内容来自 newyork.js、istanbul.js、paris.js。
// 在 index.html 里，main.js 要放在这些城市文件后面。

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
      coordinates: [-74.006, 40.7128]
    },
    istanbul: {
      name: "Istanbul",
      country: "Turkey",
      coordinates: [28.9784, 41.0082]
    },
    paris: {
      name: "Paris",
      country: "France",
      coordinates: [2.3522, 48.8566]
    },
    tokyo: {
      name: "Tokyo",
      country: "Japan",
      coordinates: [139.6917, 35.6895]
    },
    "mexico-city": {
      name: "Mexico City",
      country: "Mexico",
      coordinates: [-99.1332, 19.4326]
    },
    morocco: {
      name: "Morocco",
      country: "Morocco",
      coordinates: [-7.9811, 31.6295]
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

  async function mountGlobe() {
    const canvas = document.querySelector("#globe");
    if (!canvas) return;

    try {
      if (!window.d3 || !window.topojson) throw new Error("Map tools unavailable");
      const world = await getWorld();
      if (!canvas.isConnected) return;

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
      let autoRotate = true;
      let autoRotateFrame = 0;
      let previousFrameTime = 0;

      function draw() {
        if (!width || !height) return;
        const c = context;
        c.clearRect(0, 0, width, height);
        projection.rotate(rotation);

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

        markers = [];
        const front = [-rotation[0], -rotation[1]];
        for (const [id, city] of Object.entries(cities)) {
          if (d3.geoDistance(city.coordinates, front) > Math.PI / 2 - 0.05) continue;

          const [x, y] = projection(city.coordinates);
          const label = city.name.toUpperCase();
          c.font = "12px Arial";
          const w = c.measureText(label).width + 14;
          const left = Math.max(2, Math.min(x + 10, width - w - 2));
          let top = Math.max(2, y - 32);

          // 让靠得近的城市名称错开。
          if (markers.some(m =>
            left < m.left + m.w && left + w > m.left &&
            top < m.top + 22 && top + 22 > m.top
          )) top = Math.min(height - 24, y + 10);

          c.beginPath();
          c.arc(x, y, 7, 0, Math.PI * 2);
          c.fillStyle = "#a74e37";
          c.fill();
          c.strokeStyle = "#fff";
          c.lineWidth = 3;
          c.stroke();

          c.fillStyle = "#294b60";
          c.fillRect(left, top, w, 22);
          c.fillStyle = "#fff";
          c.textBaseline = "middle";
          c.fillText(label, left + 7, top + 11);

          markers.push({ id, x, y, left, top, w });
        }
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
        rotation[0] += dx;
        rotation[1] = Math.max(-75, Math.min(75, rotation[1] + dy));
        draw();
      }

      canvas.addEventListener("pointerdown", event => {
        autoRotate = false;
        if (event.button !== 0 || drag) return;
        drag = {
          id: event.pointerId, x: event.clientX, y: event.clientY,
          start: [...rotation], moved: false
        };
        canvas.setPointerCapture(event.pointerId);
      });

      canvas.addEventListener("pointermove", event => {
        if (!drag || drag.id !== event.pointerId) return;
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
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const hit = markers.find(m =>
          Math.hypot(x - m.x, y - m.y) < 13 ||
          (x >= m.left && x <= m.left + m.w && y >= m.top && y <= m.top + 22)
        );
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
        reset() { rotation = [...startingRotation]; autoRotate = true; draw(); },
        destroy() {
          observer.disconnect();
          cancelAnimationFrame(autoRotateFrame);
        }
      };
      resize();

      function animate(time) {
        if (autoRotate && !document.hidden) {
          if (!previousFrameTime) previousFrameTime = time;
          const elapsed = Math.min(time - previousFrameTime, 32);
          if (elapsed >= 16) {
            rotation[0] += elapsed * 0.002;
            draw();
            previousFrameTime = time;
          }
        } else {
          previousFrameTime = time;
        }
        autoRotateFrame = requestAnimationFrame(animate);
      }

      autoRotateFrame = requestAnimationFrame(animate);
    } catch (error) {
      if (!canvas.isConnected) return;
      console.error("Globe:", error);
      const message = document.createElement("p");
      message.className = "globe-fallback";
      message.textContent = "The globe could not load. Choose a city below.";
      canvas.replaceWith(message);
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

    main.innerHTML = `<section class="shelf-page">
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
    const cityBooks = places.filter(place => place.cityId === p.cityId);
    const currentIndex = cityBooks.findIndex(place => place.id === id);
    const nextPlace = cityBooks[(currentIndex + 1) % cityBooks.length];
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

    main.innerHTML = `<section class="reader-page">
      <div class="reader-top">
        <a class="back-link" href="#/${p.cityId}">Back to the bookshelf</a>
        <span>${html(city)} / ${html(p.title)}</span>
      </div>
      <div class="open-book${turnDirection ? ` turn-${turnDirection}` : ""}">
        <div class="turn-underlay" aria-hidden="true" inert>
          ${second ? firstPair() : secondPair()}
        </div>
        ${second ? secondPair() : firstPair()}
      </div>
      <nav class="page-controls" aria-label="Zine navigation">
        <a class="page-jump" href="#/${p.cityId}">← Back to bookshelf</a>
        <div class="page-control-center">
          <button data-turn="0" data-id="${html(id)}" ${second ? "" : "disabled"}>Previous</button>
          <span>Pages ${second ? "3–4" : "1–2"} of 4</span>
          <button data-turn="1" data-id="${html(id)}" ${second ? "disabled" : ""}>Next page</button>
        </div>
        ${nextPlace
          ? `<a class="page-jump" href="${readLink(nextPlace)}">Next zine: ${html(nextPlace.title)} →</a>`
          : ""}
      </nav>
    </section>`;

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

    context.fillStyle = "#f7f6f0";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#a74e37";
    context.font = "16px Arial, sans-serif";
    context.fillText("THE ATLAS OF ENCOUNTER", margin, 104);
    context.fillStyle = "#283d47";
    context.font = "68px Georgia, serif";
    context.fillText("My Atlas", margin, 196);
    context.fillStyle = "#647077";
    context.font = "20px Arial, sans-serif";
    context.fillText(
      `${records.length} saved ${records.length === 1 ? "place" : "places"} · ` +
        new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date()),
      margin,
      246
    );
    context.strokeStyle = "#d8d9cf";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(margin, 282);
    context.lineTo(width - margin, 282);
    context.stroke();

    let y = margin + headerHeight;
    for (const card of cards) {
      context.fillStyle = "#fffef8";
      context.fillRect(margin, y, contentWidth, card.height);
      context.strokeStyle = "#d8d9cf";
      context.strokeRect(margin, y, contentWidth, card.height);

      const textX = margin + 32;
      context.fillStyle = "#647077";
      context.font = "17px Arial, sans-serif";
      context.fillText(cities[card.place.cityId].name.toUpperCase(), textX, y + 40);
      context.textAlign = "right";
      context.fillStyle = card.saved.status === "visited" ? "#64745a" : "#a74e37";
      context.fillText(
        card.saved.status === "visited" ? "VISITED" :
          card.saved.status === "want" ? "WANT TO VISIT" : "NOTE",
        width - margin - 32,
        y + 40
      );
      context.textAlign = "left";
      context.fillStyle = "#283d47";
      context.font = titleFont;
      let textY = y + 104;
      for (const line of card.titleLines) {
        context.fillText(line, textX, textY);
        textY += 54;
      }
      if (card.noteLines.length) {
        context.fillStyle = "#647077";
        context.font = noteFont;
        textY += 4;
        for (const line of card.noteLines) {
          context.fillText(line, textX, textY);
          textY += 34;
        }
      }
      y += card.height + 20;
    }

    context.fillStyle = "#647077";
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
          ? `${count} ${count === 1 ? "zine" : "zines"} to discover`
          : "A future chapter";
      });
      mountGlobe();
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
    if (!book || book.classList.contains("is-turn-committing")) return false;

    const reducedMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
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

  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null;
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
        (event.pointerType === "mouse" && event.button !== 0) ||
        target.closest("a, button, input, textarea, select, [contenteditable='true']")) {
      return;
    }
    if (book.classList.contains("is-turning-forward") ||
        book.classList.contains("is-turning-backward")) return;
    const route = location.hash.match(/^#\/read\/([^/]+)\/([01])$/);
    if (!route) return;

    const direction = route[2] === "0" ? "forward" : "backward";
    const page = target.closest(".book-page");
    const currentPages = book.querySelectorAll(":scope > .book-page");
    const sourcePage = currentPages[direction === "forward" ? 1 : 0];
    if (page !== sourcePage && !target.closest(".turn-corner")) return;
    const bounds = sourcePage.getBoundingClientRect();
    const edgeZone = Math.min(56, bounds.width * 0.2);
    if (event.clientY < bounds.bottom - 64) return;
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
      drag.book.classList.add("is-dragging", `is-turning-${drag.direction}`);
      drag.book.querySelector(".turn-sheet").classList.add("is-active");
    }

    drag.progress = Math.min(
      0.92,
      Math.max(0, dragDistance / Math.max(drag.book.clientWidth, 1))
    );
    paintTurn(drag.book.querySelector(".turn-sheet"), drag.progress);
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
    const match = location.hash.match(/^#\/read\/([^/]+)\/([01])$/);
    const place = match && byId.get(match[1]);
    if (!place) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const nextSpread = event.key === "ArrowRight" ? "1" : "0";
      if (nextSpread !== match[2]) {
        const direction = nextSpread === "1" ? "forward" : "backward";
        startReaderTurn(
          main.querySelector(".open-book"),
          direction,
          () => { location.hash = readLink(place, Number(nextSpread)); }
        );
      }
    }
    if (event.key === "Escape") location.hash = "/" + place.cityId;
  });

  window.addEventListener("hashchange", () => {
    render();
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });
  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) {
      state = readState();
      render();
    }
  });

  render();
})();
