/* =========================================================
   Studio© — portfolio engine
   Routes: #wall · #archive · #story/<slug>[/<n>] · #studio
   ========================================================= */
(() => {
  "use strict";

  const C = window.CONFIG;
  const STORIES = window.STORIES;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const IMG_V = 14; // bump when images in assets/img are replaced
  const IMG = (f, size = 480) => `assets/img/${f}-${size}.webp?v=${IMG_V}`;
  const pad = (n) => String(n).padStart(2, "0");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------------------------------------------------------
     Haptics — a crisp tick for every few millimetres of travel, like the
     detents of a picker wheel. Closest thing each platform allows:
     · Android: the Vibration API, while dragging and while coasting.
     · iPhone (17.4+): Safari has no vibration, but a native switch plays the
       system tick whenever a dragging finger crosses its middle. dial() lays
       an invisible one over the wall and moves its middle past the finger.
       Safari starts this ~0.2 s into a touch and stops when the finger lifts.
     · Anything else, or reduced motion: silent.
     --------------------------------------------------------- */
  const haptics = (() => {
    const STEP = 40;  // px of travel per tick
    const GAP = 40;   // ms between ticks, so a hard flick purrs instead of buzzing
    const PULSE = 8;  // ms
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const touch = !fine && navigator.maxTouchPoints > 0;
    const canVibrate = touch && typeof navigator.vibrate === "function";
    const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const canDial = touch && !canVibrate && apple && "switch" in HTMLInputElement.prototype;
    let wheel = null, last = -1e4;

    function tick() {
      if (calm.matches || document.hidden) return;
      const now = performance.now();
      if (now - last < GAP) return;
      if (wheel) { if (wheel.tick()) last = now; return; }
      if (!canVibrate || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
      last = now;
      try { navigator.vibrate(PULSE); } catch { /* feedback must never break the page */ }
    }

    // calls tick() each time a position has moved STEP px, in any direction
    function detents() {
      let ax = null, ay = 0;
      return {
        from(x, y) { ax = x; ay = y; },
        to(x, y) {
          if (ax === null) return this.from(x, y);
          const d = Math.hypot(x - ax, y - ay);
          if (d < STEP) return;
          const k = Math.floor(d / STEP) * STEP / d;
          ax += (x - ax) * k; ay += (y - ay) * k;
          tick();
        },
      };
    }

    // iPhone only. The surface must already handle its own dragging (no native scroll).
    function dial(surface, onTap) {
      if (!canDial || calm.matches) return null;
      const HOLD = 205; // Safari ignores the first 200 ms of a touch
      const layer = document.createElement("div");
      layer.className = "dial"; layer.setAttribute("aria-hidden", "true");
      const make = () => {
        const i = document.createElement("input");
        i.type = "checkbox"; i.setAttribute("switch", ""); i.tabIndex = -1;
        ["click", "input", "change"].forEach((t) => i.addEventListener(t, (e) => e.stopPropagation()));
        return i;
      };
      let sw = make(), on = false, x = 0, x0 = 0, y0 = 0, t0 = 0, down = false, crossed = false, pending = false;
      layer.append(sw); surface.append(layer);
      // Keep the finger inside the switch's current half, or in the other one when a tick is due.
      // Until the first crossing Safari measures from where the touch began, so stay far clear.
      const place = () => {
        const far = !crossed && performance.now() - t0 > 180;
        sw.style.left = `${x - (0.5 + (on ? 1 : -1) * (far ? 3 : 0.35)) * layer.clientWidth}px`;
      };
      layer.addEventListener("touchstart", (e) => {
        if (e.touches.length > 1) { down = false; return; }
        const p = e.touches[0];
        x = x0 = p.clientX; y0 = p.clientY; t0 = performance.now();
        on = sw.checked; down = true; crossed = pending = false;
        place();
      }, { passive: true });
      layer.addEventListener("touchmove", (e) => {
        if (!down) return;
        x = e.touches[0].clientX;
        place();
        // Safari handles this same event next and plays the tick
        if (pending) { pending = false; crossed = true; }
      }, { passive: true });
      const end = (e) => {
        if (e.touches.length) return;
        const p = e.changedTouches[0], tapped = down && e.type === "touchend" && Math.hypot(p.clientX - x0, p.clientY - y0) <= 6;
        down = pending = false;
        // a switch remembers its first touch for good, so each touch gets a new one
        const old = sw;
        setTimeout(() => {
          if (down || old !== sw) return;
          sw = make(); old.replaceWith(sw);
        });
        if (tapped) onTap(p.clientX, p.clientY);
      };
      layer.addEventListener("touchend", end, { passive: true });
      layer.addEventListener("touchcancel", end, { passive: true });
      wheel = {
        tick() {
          if (!down || pending || performance.now() - t0 < HOLD) return false;
          on = !on; pending = true; place();
          return true;
        },
      };
      return layer;
    }

    // ordinary pages: follow native scrolling, but only when a finger started it
    if (canVibrate) {
      const roll = detents();
      let byFinger = false;
      addEventListener("touchstart", () => (byFinger = false), { passive: true });
      addEventListener("touchmove", () => { if (!byFinger) { byFinger = true; roll.from(scrollX, scrollY); } }, { passive: true });
      addEventListener("hashchange", () => (byFinger = false));
      addEventListener("scroll", () => { if (byFinger) roll.to(scrollX, scrollY); }, { passive: true });
    }
    return { detents, dial };
  })();

  /* every photograph, flattened, with its story */
  const ALL = [];
  STORIES.forEach((s, si) => s.images.forEach(([f, r], i) => ALL.push({ s, si, i, f, r })));

  /* ---------------------------------------------------------
     Brand / config
     --------------------------------------------------------- */
  const IG_HANDLE = "@" + C.instagram.replace(/\/+$/, "").split("/").pop();
  const numberWords = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  $$(".js-brand").forEach((el) => (el.textContent = C.brand));
  $$(".js-year").forEach((el) => (el.textContent = C.year));
  $$(".js-city").forEach((el) => (el.textContent = C.city));
  $$(".js-tagline").forEach((el) => (el.textContent = C.tagline));
  $$(".js-count").forEach((el) => (el.textContent = numberWords[STORIES.length] || STORIES.length));
  $$(".js-ig-handle").forEach((el) => (el.textContent = IG_HANDLE));
  $$(".js-email-text").forEach((el) => (el.textContent = C.email));
  $$(".js-email").forEach((el) => { el.href = `mailto:${C.email}`; if (!el.children.length && el.textContent.includes("@")) el.textContent = C.email; });
  $$(".js-ig").forEach((el) => (el.href = C.instagram));
  document.title = `${C.brand} — ${C.tagline}`;

  /* (D) contact panel in the nav */
  const contactBtn = $("#contactBtn"), contactPanel = $("#contactPanel");
  function setContact(open) { contactPanel.hidden = !open; contactBtn.setAttribute("aria-expanded", String(open)); }
  contactBtn.addEventListener("click", () => setContact(contactPanel.hidden));
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest("#navContact")) setContact(false); }, true);
  $("#navContact").addEventListener("focusout", (e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setContact(false); });
  addEventListener("hashchange", () => setContact(false));

  /* clock */
  const clockEl = $("#clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: C.timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const tick = () => (clockEl.textContent = fmt.format(new Date()));
  tick(); setInterval(tick, 1000);

  /* ---------------------------------------------------------
     Cursor
     --------------------------------------------------------- */
  const cursor = $("#cursor"), cursorLabel = $("#cursorLabel");
  const cur = { x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2 };
  let labelLock = false;
  function setLabel(t) { cursorLabel.textContent = t || ""; cursor.classList.toggle("has-label", !!t); }
  if (fine) {
    addEventListener("pointermove", (e) => {
      cur.tx = e.clientX; cur.ty = e.clientY;
      cursor.classList.remove("is-hidden");
      if (labelLock) return;
      const t = e.target.closest && e.target.closest("a, button, label, .fig, [data-cursor]");
      cursor.classList.toggle("is-link", !!t);
      setLabel(t && t.dataset ? t.dataset.cursor : "");
    }, { passive: true });
    addEventListener("pointerdown", () => cursor.classList.add("is-down"));
    addEventListener("pointerup", () => cursor.classList.remove("is-down"));
    document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
    (function loop() {
      cur.x += (cur.tx - cur.x) * 0.35; cur.y += (cur.ty - cur.y) * 0.35;
      cursor.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------------------------------------------------
     Bottom bar
     --------------------------------------------------------- */
  const hint = $("#hint"), barRight = $("#barRight");
  const KEYS = `<span class="keys"><i>◀</i><i>▲</i><i>▼</i><i>▶</i></span>`;
  function setBar(view, extra) {
    if (view === "wall") {
      hint.innerHTML = fine
        ? `Drag or use the arrows ${KEYS} to move through the wall`
        : `Drag to move through the wall`;
      barRight.innerHTML = `
        <button class="toggle toggle--close ${wall.mode === "close" ? "is-active" : ""}" data-mode="close">Close ( <b></b> )</button>
        <button class="toggle toggle--wide ${wall.mode === "wide" ? "is-active" : ""}" data-mode="wide">Wide ( <b></b> )</button>`;
    } else if (view === "archive") {
      hint.innerHTML = `<span class="keys"><i>■</i></span> Click a story to open it`;
      barRight.innerHTML = "";
    } else if (view === "story") {
      hint.innerHTML = `Press <kbd>Esc</kbd> to return to the archive`;
      barRight.innerHTML = `<span id="storyPos">${extra || ""}</span>`;
    } else if (view === "studio") {
      hint.innerHTML = `${fine ? "Hover" : "Tap"} a row <span style="display:inline-block;width:22px;height:9px;background:var(--ink)"></span> to reveal what is redacted`;
      barRight.innerHTML = `<a href="#studio/enquire">Enquire →</a>`;
    }
  }
  barRight.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]");
    if (b) wall.setMode(b.dataset.mode);
  });

  /* =========================================================
     (A) WALL — infinite, draggable grid
     ========================================================= */
  const wall = (() => {
    const el = $("#wall"), rig = $("#rig");
    if (!fine) el.classList.add("is-touch");
    const N = ALL.length;
    // seeded shuffle so the wall reads like a contact sheet, not a sequence
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const order = ALL.map((_, i) => i);
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const K = 23;
    const pick = (c, r) => ALL[order[(((c + r * K) % N) + N) % N]];

    const st = {
      mode: localStorage.getItem("wallMode") || "close",
      ox: 0, oy: 0, tx: 0, ty: 0, vx: 0, vy: 0,
      tw: 100, th: 133, cw: 106, ch: 139,
      tiles: new Map(), running: false, active: false, intro: false,
      drag: null, moved: false, hover: null, keys: new Set(),
      touched: false, bounds: "", last: 0,
    };
    const roll = haptics.detents();
    const loaded = new Set(); // photos already fetched: they return without fading in again

    function measure() {
      const vw = innerWidth;
      if (st.mode === "close") {
        st.tw = vw < 600 ? 82 : Math.max(88, Math.min(122, vw / 11.2));
        st.th = st.tw * 4 / 3;
        const g = vw < 600 ? 4 : 6;
        st.cw = st.tw + g; st.ch = st.th + g;
      } else {
        st.tw = vw < 600 ? 150 : Math.max(170, Math.min(270, vw / 5.8));
        st.th = st.tw * 4 / 3;
        st.cw = st.tw * 1.62; st.ch = st.th * 1.3;
      }
    }

    function makeTile(c, r) {
      const p = pick(c, r);
      const a = document.createElement("a");
      a.className = "tile";
      a.href = `#story/${p.s.slug}/${p.i + 1}`;
      a.setAttribute("aria-label", `${p.s.title} — frame ${p.i + 1}`);
      a.dataset.label = `${p.s.num} · ${p.s.title} — Fig. ${pad(p.i + 1)}`;
      a.dataset.key = c + "," + r;
      a.draggable = false;
      const face = document.createElement("div"); face.className = "face";
      const img = new Image();
      img.decoding = "async"; img.alt = ""; img.draggable = false;
      if (loaded.has(p.f)) img.classList.add("is-loaded");
      img.onload = () => { loaded.add(p.f); img.classList.add("is-loaded"); };
      img.src = IMG(p.f, 480);
      face.appendChild(img); a.appendChild(face);
      const cap = document.createElement("span");
      cap.className = "tile__cap mono"; cap.textContent = `${p.s.num} · ${p.s.title}`;
      a.appendChild(cap);
      const ig = document.createElement("span");
      ig.className = "tile__ig mono"; ig.textContent = IG_HANDLE + " ↗"; ig.setAttribute("aria-hidden", "true");
      a.appendChild(ig);
      a.style.width = st.tw + "px"; a.style.height = st.th + "px"; a.style.setProperty("--h", st.th + "px");
      a.style.transform = `translate3d(${c * st.cw - st.tw / 2}px, ${r * st.ch - st.th / 2}px, 0)`;
      a._img = img;
      return a;
    }

    // tiles keep a fixed place on the rig; only the rig moves
    function layout() {
      rig.style.transform = `translate3d(${st.ox}px, ${st.oy}px, 0)`;
      const vw = innerWidth, vh = innerHeight;
      const c0 = Math.floor((-vw / 2 - st.ox) / st.cw) - 1, c1 = Math.ceil((vw / 2 - st.ox) / st.cw) + 1;
      const r0 = Math.floor((-vh / 2 - st.oy) / st.ch) - 1, r1 = Math.ceil((vh / 2 - st.oy) / st.ch) + 1;
      const fresh = [], bounds = [c0, c1, r0, r1].join();
      if (bounds === st.bounds) return fresh;
      st.bounds = bounds;
      const seen = new Set();
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        const key = c + "," + r; seen.add(key);
        if (st.tiles.has(key)) continue;
        const t = makeTile(c, r);
        st.tiles.set(key, t); rig.appendChild(t); fresh.push([t, c, r]);
      }
      for (const [k, t] of st.tiles) if (!seen.has(k)) { t.remove(); st.tiles.delete(k); }
      return fresh;
    }

    function rebuild(intro) {
      st.snap = null; st.bounds = "";
      if (!fine) clearHover();
      for (const t of st.tiles.values()) t.remove();
      st.tiles.clear();
      measure();
      const fresh = layout();
      if (intro && !reduced) {
        st.intro = true;
        fresh.forEach(([t, c, r]) => {
          const x = c * st.cw + st.ox, y = r * st.ch + st.oy;
          const d = Math.hypot(x, y);
          t.classList.add("is-intro");
          t.style.setProperty("--ix", `${-x * 0.92}px`);
          t.style.setProperty("--iy", `${-y * 0.92}px`);
          t.style.setProperty("--d", `${Math.round(d * 0.45 + Math.random() * 120)}ms`);
        });
        requestAnimationFrame(() => requestAnimationFrame(() => fresh.forEach(([t]) => t.classList.add("is-go"))));
        setTimeout(() => { $$(".tile.is-intro", rig).forEach((t) => t.classList.remove("is-intro", "is-go")); st.intro = false; }, 2600);
      }
      wake();
    }

    // the loop sleeps when nothing moves and any input wakes it
    function wake() {
      if (!st.active || st.running) return;
      st.running = true; st.last = 0; requestAnimationFrame(frame);
    }
    function atRest() {
      if (st.drag || st.intro || st.keys.size) return false;
      if (Math.abs(st.vx) > 0.02 || Math.abs(st.vy) > 0.02) return false;
      if (Math.abs(st.tx - st.ox) > 0.05 || Math.abs(st.ty - st.oy) > 0.05) return false;
      return fine || (!!st.hover && Math.abs(pxLast) < 0.15 && Math.abs(pyLast) < 0.15);
    }

    function frame(now) {
      if (!st.active) { st.running = false; return; }
      // f = how many 60 Hz frames have passed, so motion feels the same at 60, 90 or 120 Hz
      const f = st.last ? Math.min(3, Math.max(0.1, (now - st.last) / (1000 / 60))) : 1;
      st.last = now;
      // keyboard impulse
      const kspeed = 1.6 * f;
      if (st.keys.has("ArrowLeft")) st.vx += kspeed;
      if (st.keys.has("ArrowRight")) st.vx -= kspeed;
      if (st.keys.has("ArrowUp")) st.vy += kspeed;
      if (st.keys.has("ArrowDown")) st.vy -= kspeed;
      if (!st.drag) { const k = Math.pow(0.92, f); st.tx += st.vx * f; st.ty += st.vy * f; st.vx *= k; st.vy *= k; }
      if (!fine && !st.drag && !st.intro) settle();
      const dx = st.tx - st.ox, dy = st.ty - st.oy;
      let mx = 0, my = 0;
      if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
        const k = 1 - Math.pow(st.drag ? 0.5 : 0.84, f);
        mx = dx * k; my = dy * k;
        st.ox += mx; st.oy += my;
        layout();
        if (fine && !st.drag && st.ptr) hitTest();
      }
      if (!fine) { parallax(mx / f, my / f, f); if (st.touched) roll.to(st.ox, st.oy); }
      if (atRest()) { st.running = false; return; }
      requestAnimationFrame(frame);
    }

    /* ---- touch: no hover, so the frame that comes to rest in the centre takes the spotlight ---- */
    const centreKey = (x, y) => [Math.round(-x / st.cw), Math.round(-y / st.ch)];
    // ticks follow the wall only while a person is moving it, never the intro
    function byHand() { if (!fine && !st.touched) { st.touched = true; roll.from(st.ox, st.oy); } }
    function focusTile(c, r) {
      st.tx = -c * st.cw; st.ty = -r * st.ch; st.vx = st.vy = 0;
      st.snap = [c, r];
      if (st.hover && st.hover.dataset.key !== c + "," + r) clearHover();
      wake();
    }
    function settle() {
      const coasting = Math.abs(st.vx) > 0.35 || Math.abs(st.vy) > 0.35;
      if (coasting) { st.snap = null; if (st.hover) clearHover(); return; }
      // the swipe has died down: glide the nearest frame to the centre
      if (!st.snap) focusTile(...centreKey(st.tx, st.ty));
      if (Math.hypot(st.tx - st.ox, st.ty - st.oy) < 8) {
        const t = st.tiles.get(st.snap[0] + "," + st.snap[1]);
        if (t && t !== st.hover) {
          setHover(t);
          st.touched = false;
        }
      }
    }
    // photos drift a little against the swipe, like looking through a window
    let pxLast = 0, pyLast = 0;
    function parallax(mx, my, f) {
      const lim = st.tw * 0.05;
      const px = Math.max(-lim, Math.min(lim, -mx * 0.35)), py = Math.max(-lim, Math.min(lim, -my * 0.35));
      const k = 1 - Math.pow(0.8, f);
      const sx = pxLast + (px - pxLast) * k, sy = pyLast + (py - pyLast) * k;
      if (Math.abs(px - pxLast) < 0.1 && Math.abs(py - pyLast) < 0.1) return;
      pxLast = sx; pyLast = sy;
      // set on each photo: a variable on the rig would restyle every element of the wall
      const v = `${sx.toFixed(2)}px ${sy.toFixed(2)}px`;
      for (const t of st.tiles.values()) t._img.style.translate = v;
    }

    function start(intro) {
      st.active = true;
      document.body.style.overflow = "hidden";
      if (!st.tiles.size || intro) rebuild(intro);
      wake();
    }
    function stop() { st.active = false; st.drag = null; st.touched = false; el.classList.remove("is-dragging"); document.body.style.overflow = ""; clearHover(); }

    /* hover spotlight: the 8 neighbours step aside so one frame stands alone */
    const RING = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
    let cleared = [];
    function unclear() { cleared.forEach((n) => n.classList.remove("is-clear")); cleared = []; }
    function clearHover() {
      if (st.hover) st.hover.classList.remove("is-hover");
      unclear();
      st.hover = null; el.classList.remove("is-hovering");
      labelLock = false; setLabel("");
    }
    function setHover(t) {
      if (t === st.hover) return;
      if (st.hover) st.hover.classList.remove("is-hover");
      unclear();
      st.hover = t; t.classList.add("is-hover"); el.classList.add("is-hovering");
      const [c, r] = t.dataset.key.split(",").map(Number);
      RING.forEach(([dc, dr]) => {
        const n = st.tiles.get(c + dc + "," + (r + dr));
        if (n) { n.classList.add("is-clear"); cleared.push(n); }
      });
      if (fine) { labelLock = true; cursor.classList.add("is-link"); setLabel("Open"); }
    }
    // which tile sits under the pointer, from grid maths (cleared tiles ignore the mouse)
    function hitTest() {
      // keep the spotlight while the pointer travels up to the Instagram tag
      if (st.hover && st.hover.isConnected) {
        // the photo is scaled up while spotlighted, so measure its face, not the tile box
        const a = st.hover.querySelector(".face").getBoundingClientRect(), b = st.hover.querySelector(".tile__ig").getBoundingClientRect();
        const l = Math.min(a.left, b.left) - 4, rr = Math.max(a.right, b.right) + 4, tp = Math.min(a.top, b.top) - 4, bt = a.bottom;
        if (st.ptr.x >= l && st.ptr.x <= rr && st.ptr.y >= tp && st.ptr.y <= bt) {
          const onIg = st.ptr.x >= b.left - 4 && st.ptr.x <= b.right + 4 && st.ptr.y >= b.top - 4 && st.ptr.y <= b.bottom + 4;
          if (fine) setLabel(onIg ? "Instagram" : "Open");
          return;
        }
      }
      const x = st.ptr.x - innerWidth / 2 - st.ox, y = st.ptr.y - innerHeight / 2 - st.oy;
      const c = Math.round(x / st.cw), r = Math.round(y / st.ch);
      const inside = Math.abs(x - c * st.cw) <= st.tw / 2 && Math.abs(y - r * st.ch) <= st.th / 2;
      const t = inside && st.tiles.get(c + "," + r);
      if (t) setHover(t); else if (st.hover) clearHover();
    }
    // the Instagram tag sits inside the tile link: open Instagram instead of the story
    rig.addEventListener("click", (e) => {
      if (!e.target.closest(".tile__ig")) return;
      const wasDrag = e.defaultPrevented; // the wall cancels clicks that end a drag
      e.preventDefault(); e.stopPropagation();
      if (!wasDrag) window.open(C.instagram, "_blank", "noopener");
    });
    // over/out fire late as tiles slide under a still cursor: re-check the grid instead
    const recheck = () => { if (fine && st.active && st.ptr && !(st.drag && st.moved)) hitTest(); };
    rig.addEventListener("pointerover", recheck);
    el.addEventListener("pointermove", (e) => {
      st.ptr = { x: e.clientX, y: e.clientY };
      if (fine && !st.drag && st.active) hitTest();
    }, { passive: true });
    el.addEventListener("pointerleave", () => {
      st.ptr = null;
      if (fine) clearHover(); // lifting a finger also "leaves": keep the spotlight steady
    });
    rig.addEventListener("pointerout", recheck);

    /* drag */
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      st.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: e.timeStamp };
      st.moved = false; st.vx = st.vy = 0;
      wake();
    });
    addEventListener("pointermove", (e) => {
      if (!st.drag || e.pointerId !== st.drag.id) return;
      const dx = e.clientX - st.drag.lx, dy = e.clientY - st.drag.ly;
      st.drag.lx = e.clientX; st.drag.ly = e.clientY;
      st.tx += dx; st.ty += dy;
      // speed per 60 Hz frame, whatever rate the screen reports touches at
      const f = Math.min(3, Math.max(0.25, (e.timeStamp - st.drag.t) / (1000 / 60))), k = Math.pow(0.5, f);
      st.drag.t = e.timeStamp;
      st.vx = st.vx * k + (dx / f) * (1 - k); st.vy = st.vy * k + (dy / f) * (1 - k);
      if (!st.moved && Math.hypot(e.clientX - st.drag.x, e.clientY - st.drag.y) > 6) {
        st.moved = true; byHand(); st.snap = null; el.classList.add("is-dragging"); clearHover();
      }
    }, { passive: true });
    const release = (e) => {
      if (!st.drag || e.pointerId !== st.drag.id) return;
      st.drag = null; el.classList.remove("is-dragging");
      const k = e.type === "pointercancel" ? 0 : 1.4; // taken over by the system: stop, don't fling
      st.vx *= k; st.vy *= k;
      wake();
    };
    addEventListener("pointerup", release);
    addEventListener("pointercancel", release);
    const dial = haptics.dial(el, (x, y) => { if (tap(x, y)) open(x, y); });
    const onDial = (e) => !!dial && dial.contains(e.target); // the dial reports its own taps
    el.addEventListener("click", (e) => { if (onDial(e)) return; if (st.moved) { e.preventDefault(); st.moved = false; } }, true);
    // touch: the first tap brings a frame to the centre and lights it, the second opens it
    let lastTap = -1e4;
    function tap(px, py) { // true when the tap should open what is under it
      // the second half of a double tap would land on a photo that is still moving
      const now = performance.now(), twice = now - lastTap < 300;
      lastTap = now;
      if (twice) return false;
      const x = px - innerWidth / 2 - st.ox, y = py - innerHeight / 2 - st.oy;
      if (st.hover && document.elementsFromPoint(px, py).some((n) => n.closest(".tile") === st.hover)) return true;
      const c = Math.round(x / st.cw), r = Math.round(y / st.ch);
      if (st.tiles.has(c + "," + r)) { byHand(); focusTile(c, r); }
      return false;
    }
    function open(px, py) {
      if (document.elementsFromPoint(px, py).some((n) => n.closest(".tile__ig"))) window.open(C.instagram, "_blank", "noopener");
      else location.hash = st.hover.getAttribute("href");
    }
    el.addEventListener("click", (e) => {
      if (fine || e.defaultPrevented || onDial(e)) return;
      if (!tap(e.clientX, e.clientY)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    el.addEventListener("dragstart", (e) => e.preventDefault());

    /* wheel / trackpad pans */
    el.addEventListener("wheel", (e) => {
      e.preventDefault();
      const m = e.deltaMode === 1 ? 30 : 1;
      st.tx -= e.deltaX * m * 0.9; st.ty -= e.deltaY * m * 0.9;
      wake();
    }, { passive: false });

    addEventListener("keydown", (e) => { if (st.active && e.key.startsWith("Arrow")) { e.preventDefault(); st.keys.add(e.key); wake(); } });
    addEventListener("keyup", (e) => st.keys.delete(e.key));
    addEventListener("blur", () => st.keys.clear());

    let rz;
    addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (st.active) rebuild(false); else st.tiles.clear(), (rig.innerHTML = ""); }, 150); });

    function setMode(m) {
      if (m === st.mode) return;
      st.mode = m; localStorage.setItem("wallMode", m);
      $$("[data-mode]", barRight).forEach((b) => b.classList.toggle("is-active", b.dataset.mode === m));
      rig.style.transition = "opacity .35s"; rig.style.opacity = "0";
      setTimeout(() => { st.ox = st.oy = st.tx = st.ty = 0; rebuild(true); rig.style.opacity = "1"; }, 360);
    }

    // preload the tiles that will first be on screen (for the intro counter)
    function firstUrls() {
      measure();
      const urls = [];
      const cols = Math.ceil(innerWidth / st.cw / 2) + 1, rows = Math.ceil(innerHeight / st.ch / 2) + 1;
      for (let r = -rows; r <= rows; r++) for (let c = -cols; c <= cols; c++) urls.push(IMG(pick(c, r).f, 480));
      return [...new Set(urls)];
    }

    return { start, stop, setMode, firstUrls, get mode() { return st.mode; } };
  })();

  /* =========================================================
     (B) ARCHIVE
     ========================================================= */
  (function renderArchive() {
    $("#archiveRows").innerHTML = STORIES.map((s, si) => `
      <a class="archive__row" role="row" href="#story/${s.slug}" style="transition-delay:${120 + si * 90}ms;--tone:${s.tone}" data-cursor="Open — ${s.num}">
        <span class="archive__num mono" role="cell">${s.num}</span>
        <span class="archive__name" role="cell">${s.title}<em>${s.subtitle}</em></span>
        <span class="archive__cat mono" role="cell">${s.category}<small>${s.sub}</small></span>
        <span class="archive__date mono" role="cell">${s.date}</span>
        <span class="archive__frames mono" role="cell">${pad(s.images.length)}</span>
        <span class="strip" role="cell">${s.images.slice(0, 9).map(([f, r], i) =>
          `<img src="${IMG(f, 480)}" alt="" loading="lazy" decoding="async" style="--r:${r};--i:${i}">`).join("")}</span>
      </a>`).join("");
  })();

  /* =========================================================
     STORY
     ========================================================= */
  const storyEl = $("#story"), rail = $("#rail");
  let storyIO = null, figIO = null, flipTimer = null, storyCurrent = null, flip = null;

  // editorial placements on a 12-col grid (desktop) and 6-col grid (mobile)
  const SLOTS = [
    { gc: "2 / span 4", mt: "0", gm: "1 / span 4" },
    { gc: "8 / span 4", mt: "26vh", gm: "3 / span 4" },
    { gc: "5 / span 4", mt: "0", gm: "2 / span 5" },
    { gc: "1 / span 3", mt: "8vh", gm: "1 / span 4" },
    { gc: "6 / span 5", mt: "0", gm: "3 / span 4" },
    { gc: "9 / span 3", mt: "0", gm: "2 / span 4", r: true },
    { gc: "2 / span 5", mt: "0", gm: "1 / span 5" },
    { gc: "9 / span 3", mt: "32vh", gm: "3 / span 4", r: true },
    { gc: "4 / span 3", mt: "0", gm: "1 / span 4" },
    { gc: "8 / span 4", mt: "18vh", gm: "2 / span 5", r: true },
  ];
  const WIDE = [{ gc: "3 / span 8", gm: "1 / span 6" }, { gc: "4 / span 8", gm: "1 / span 6" }];

  function renderStory(slug) {
    const si = STORIES.findIndex((s) => s.slug === slug);
    const s = STORIES[si];
    const next = STORIES[(si + 1) % STORIES.length];
    let k = 0, w = 0;
    const figs = s.images.map(([f, r], i) => {
      const land = r > 1.05;
      const slot = land ? WIDE[w++ % WIDE.length] : SLOTS[k++ % SLOTS.length];
      const n = pad(i + 1);
      return `
        <figure class="fig ${slot.r ? "fig--align-r" : ""}" id="fig-${i + 1}" data-i="${i}" data-cursor="View"
          style="grid-column:${slot.gc};margin-top:${slot.mt || 0};--r:${r};--gm:${slot.gm}">
          <div class="frame">
            <img src="${IMG(f, 1200)}" srcset="${IMG(f, 480)} 480w, ${IMG(f, 1200)} 900w, ${IMG(f, 2200)} 1650w"
              sizes="(max-width: 820px) 80vw, 40vw" alt="${s.title}, ${s.subtitle} — frame ${i + 1}" loading="lazy" decoding="async">
          </div>
          <figcaption class="mono"><span>Fig. ${s.num}.${n}</span><span class="muted">${n} / ${pad(s.images.length)}</span></figcaption>
        </figure>`;
    }).join("");

    storyEl.style.setProperty("--tone", s.tone);
    storyEl.innerHTML = `
      <header class="story__head">
        <span class="mono story__label reveal" style="margin-bottom:18px">Nº ${s.num} — ${s.category}</span>
        <h2 class="story__title serif"><span class="line"><span>${s.title}</span></span></h2>
        <div class="story__meta mono reveal"><span>${s.subtitle}</span><span class="box">${s.date}</span><span>${pad(s.images.length)} frames</span></div>
        <div class="story__strip reveal" id="headStrip">
          ${s.images.map(([f, r], i) => `<img src="${IMG(f, 480)}" alt="" decoding="async" style="--r:${r}" data-i="${i}">`).join("")}
        </div>
        <div class="story__quote reveal">
          <span class="q mono">( " )</span>
          ${s.quote.map((l) => `<p>${l}</p>`).join("")}
        </div>
        <span class="story__scroll mono">Scroll<i></i></span>
      </header>
      <div class="figs">${figs}</div>
      <footer class="story__end">
        <span class="mono">Next — Nº ${next.num} · ${next.category}</span>
        <a class="story__next" href="#story/${next.slug}" data-cursor="Next story">${next.title}</a>
        <span class="mono muted">${next.subtitle} · ${next.date}</span>
        <div class="story__back mono"><a href="#archive">← Back to the archive</a></div>
      </footer>`;

    rail.innerHTML = s.images.map(([f, r], i) =>
      `<a href="#story/${s.slug}/${i + 1}" data-i="${i}" style="--r:${r}" aria-label="Frame ${i + 1}"><img src="${IMG(f, 480)}" alt="" decoding="async"></a>`).join("");
    rail.classList.remove("is-on");
    rail.style.setProperty("--n", s.images.length);

    // mobile grid columns
    applyMobileCols();
    balanceStrip();

    // reveal figures
    figIO && figIO.disconnect();
    figIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); figIO.unobserve(e.target); }
    }), { rootMargin: "0px 0px -12% 0px" });
    $$(".fig", storyEl).forEach((f) => figIO.observe(f));

    // active frame in rail + footer position
    storyIO && storyIO.disconnect();
    storyIO = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = +e.target.dataset.i;
      $$("a", rail).forEach((a) => a.classList.toggle("is-active", +a.dataset.i === i));
      const pos = $("#storyPos");
      if (pos) pos.textContent = `Fig. ${s.num}.${pad(i + 1)} / ${s.date}`;
    }), { rootMargin: "-45% 0px -45% 0px" });
    $$(".fig", storyEl).forEach((f) => storyIO.observe(f));

    storyCurrent = s;
    return s;
  }

  function applyMobileCols() {
    const m = innerWidth <= 820;
    $$(".fig", storyEl).forEach((f) => {
      if (m) { f.dataset.gc = f.dataset.gc || f.style.gridColumn; f.dataset.mt = f.dataset.mt ?? f.style.marginTop; f.style.gridColumn = f.style.getPropertyValue("--gm"); f.style.marginTop = "0"; }
      else if (f.dataset.gc) { f.style.gridColumn = f.dataset.gc; f.style.marginTop = f.dataset.mt; }
    });
  }
  /* the header contact strip wraps into rows of near-equal length, so a long story never leaves a couple of frames stranded on a last line */
  function balanceStrip() {
    const strip = $("#headStrip");
    if (!strip) return;
    strip.style.maxWidth = "";
    const imgs = $$("img", strip);
    const h = parseFloat(getComputedStyle(imgs[0]).height) || 50;
    const gap = 2;
    const ws = imgs.map((im) => parseFloat(im.style.getPropertyValue("--r")) * h);
    const avail = Math.min(strip.parentElement.getBoundingClientRect().width, 1100);
    // lines the browser's greedy wrap would make at a given strip width
    const lines = (max) => { let n = 1, x = 0; for (const w of ws) { const nx = x ? x + gap + w : w; if (nx > max && x) { n++; x = w; } else x = nx; } return n; };
    const rows = lines(avail);
    if (rows < 2) return;
    // narrowest width that still needs no more rows: the most even split
    let lo = Math.max(...ws), hi = avail;
    while (hi - lo > 1) { const mid = (lo + hi) / 2; if (lines(mid) <= rows) hi = mid; else lo = mid; }
    strip.style.maxWidth = Math.ceil(hi) + 1 + "px";
  }
  addEventListener("resize", () => { if (route.view === "story") { applyMobileCols(); balanceStrip(); } });

  /* contact strip flies into the left rail */
  function flipToRail(animate) {
    clearTimeout(flipTimer);
    const strip = $("#headStrip");
    if (!strip || flip === strip || rail.classList.contains("is-on")) return; // already on its way
    const from = $$("img", strip);
    const to = $$("a img", rail);
    const visible = strip.getBoundingClientRect().bottom > 0;
    if (!animate || !visible || reduced || !from.length) {
      rail.classList.add("is-on");
      strip.style.visibility = "hidden";
      return;
    }
    flip = strip;
    const ghosts = from.map((im, i) => {
      const a = im.getBoundingClientRect(), b = to[i].getBoundingClientRect();
      const g = im.cloneNode(); g.className = "flip-ghost";
      Object.assign(g.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" });
      document.body.appendChild(g);
      const anim = g.animate([
        { transform: "translate(0,0)", width: a.width + "px", height: a.height + "px" },
        { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px)`, width: b.width + "px", height: b.height + "px" },
      ], { duration: 1100, delay: i * 28, easing: "cubic-bezier(.77,0,.18,1)", fill: "forwards" });
      return { g, anim };
    });
    strip.style.visibility = "hidden";
    Promise.all(ghosts.map((x) => x.anim.finished)).then(() => {
      if (strip.isConnected) {
        rail.style.transition = "none"; rail.classList.add("is-on");
        requestAnimationFrame(() => (rail.style.transition = ""));
      }
      if (flip === strip) flip = null;
      ghosts.forEach((x) => x.g.remove());
    });
  }
  addEventListener("scroll", () => {
    if (route.view === "story" && scrollY > 60) flipToRail(true);
  }, { passive: true });

  storyEl.addEventListener("click", (e) => {
    const f = e.target.closest(".fig");
    if (f && storyCurrent) lightbox.open(storyCurrent, +f.dataset.i);
  });
  rail.addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (!a) return;
    e.preventDefault();
    const fig = $(`#fig-${+a.dataset.i + 1}`);
    if (fig) scrollTo({ top: fig.getBoundingClientRect().top + scrollY - innerHeight * 0.18, behavior: reduced ? "auto" : "smooth" });
  });

  /* =========================================================
     LIGHTBOX
     ========================================================= */
  const lightbox = (() => {
    const box = $("#lightbox"), img = $("#lbImg");
    let s = null, i = 0, open = false, req = 0, openedAt = 0;
    const src = (j) => IMG(s.images[(j + s.images.length) % s.images.length][0], 2200);
    // a photo is only revealed once decoded, and only the latest request wins
    async function reveal(id, url) {
      img.src = url;
      try { await img.decode(); } catch { /* replaced or failed: nothing to wait for */ }
      if (id === req) img.classList.remove("is-swap");
    }
    async function show(n, swap) {
      const id = ++req;
      i = (n + s.images.length) % s.images.length;
      const url = src(i);
      const text = () => {
        img.alt = `${s.title} — frame ${i + 1}`;
        $("#lbFig").textContent = `Fig. ${s.num}.${pad(i + 1)}`;
        $("#lbTitle").textContent = `${s.title} — ${s.subtitle}`;
        $("#lbCount").textContent = `${pad(i + 1)} / ${pad(s.images.length)}`;
      };
      const big = new Image(); big.src = url;
      if (swap) {
        img.classList.add("is-swap");
        await wait(220);
        if (id !== req) return;
        text();
      } else {
        text();
        // on touch, open on the copy already on the page, then sharpen it in place
        const page = $(`#fig-${i + 1} img`);
        const ready = !fine && page && page.complete && page.naturalWidth && !/-480\./.test(page.currentSrc);
        if (ready) {
          img.classList.remove("is-swap"); img.src = page.currentSrc;
          try { await big.decode(); } catch { return; }
          if (id !== req) return;
        } else { img.classList.add("is-swap"); }
      }
      await reveal(id, url);
      // warm the neighbours
      if (id === req && !(navigator.connection && navigator.connection.saveData)) [i + 1, i - 1].forEach((j) => { new Image().src = src(j); });
    }
    // a double tap on a photo would otherwise open the viewer and skip a frame
    const step = (d) => { if (performance.now() - openedAt > 350) show(i + d, true); };
    let hideTimer = null;
    function openBox(story, n) {
      s = story; open = true; openedAt = performance.now(); box.hidden = false;
      clearTimeout(hideTimer);
      show(n, false);
      requestAnimationFrame(() => box.classList.add("is-open"));
      document.documentElement.style.overflow = "hidden";
    }
    function close() {
      if (!open) return;
      open = false; box.classList.remove("is-open");
      document.documentElement.style.overflow = "";
      const fig = $(`#fig-${i + 1}`);
      if (fig && route.view === "story") fig.scrollIntoView({ block: "center" });
      hideTimer = setTimeout(() => (box.hidden = true), 500);
    }
    $("#lbPrev").dataset.cursor = "Prev"; $("#lbNext").dataset.cursor = "Next";
    $("#lbPrev").onclick = () => step(-1);
    $("#lbNext").onclick = () => step(1);
    $("#lbClose").onclick = close;
    addEventListener("keydown", (e) => {
      if (!open) return;
      if (e.key === "ArrowRight") show(i + 1, true);
      if (e.key === "ArrowLeft") show(i - 1, true);
    });
    // swipe
    let sx = null;
    $("#lbStage").addEventListener("touchstart", (e) => {
      // pinching, or moving around a zoomed photo, is not a swipe
      const zoomed = window.visualViewport && visualViewport.scale > 1.05;
      sx = e.touches.length > 1 || zoomed ? null : e.touches[0].clientX;
    }, { passive: true });
    $("#lbStage").addEventListener("touchcancel", () => (sx = null));
    $("#lbStage").addEventListener("touchend", (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1), true);
    });
    return { open: openBox, close, get isOpen() { return open; } };
  })();

  /* =========================================================
     (C) STUDIO
     ========================================================= */
  /* reel player — plays each clip, then hands over to the next with
     a rotating set of transitions (wipe · iris · split · shutter) */
  const reel = (() => {
    const box = $("#reel");
    const REELS = window.REELS || [];
    const vids = $$(".reel__v", box);
    const bars = $("#reelBars"), tc = $("#reelTc"), label = $("#reelLabel");
    const soundBtn = $("#reelSound");
    const FX = ["wipe", "iris", "split", "shutter"];
    const LEAD = 0.9; // seconds before the end that the next clip comes in
    let cur = 0, front = 0, fx = 0, busy = false, on = false, muted = true, inited = false;

    bars.innerHTML = REELS.map(() => "<span><i></i></span>").join("");
    const fills = $$("i", bars);

    function load(v, i) {
      const r = REELS[i];
      if (v.dataset.i !== String(i)) { v.dataset.i = i; v.poster = r.poster; v.src = r.src; v.load(); }
      v.muted = muted;
    }
    function setMeta(i) {
      label.textContent = `Rec — Reel ${pad(i + 1)}`;
      fills.forEach((f, j) => { f.style.transform = `scaleX(${j < i ? 1 : 0})`; });
    }
    function tick() {
      if (!on) return;
      const v = vids[front];
      if (v.duration) {
        const t = v.currentTime;
        fills[cur].style.transform = `scaleX(${Math.min(1, t / v.duration)})`;
        const s = Math.floor(t), f = Math.floor((t - s) * 30);
        tc.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(f)}`;
        if (!busy && REELS.length > 1 && v.duration - t < LEAD) next();
        if (REELS.length === 1 && v.duration - t < 0.05) { v.currentTime = 0; }
      }
      requestAnimationFrame(tick);
    }
    function next() {
      if (busy || REELS.length < 2) return;
      busy = true;
      const n = (cur + 1) % REELS.length;
      const inV = vids[1 - front], outV = vids[front];
      load(inV, n);
      inV.currentTime = 0;
      inV.play().catch(() => {});
      const kind = reduced ? "cut" : FX[fx++ % FX.length];
      box.dataset.fx = kind;
      inV.classList.add("is-in", `fx-${kind}`);
      outV.classList.add("is-out");
      box.classList.remove("is-leak"); void box.offsetWidth; box.classList.add("is-leak");
      if (!muted) fadeAudio(outV, inV);
      if (n === 0) fills.forEach((f) => (f.style.transform = "scaleX(0)"));
      setTimeout(() => {
        outV.pause();
        outV.classList.remove("is-front", "is-out");
        inV.classList.remove("is-in", `fx-${kind}`);
        inV.classList.add("is-front");
        front = 1 - front; cur = n; setMeta(cur); busy = false;
        // warm the clip after this one
        const after = vids[1 - front]; load(after, (cur + 1) % REELS.length); after.preload = "auto";
      }, reduced ? 50 : 1150);
    }
    function fadeAudio(a, b) {
      b.volume = 0;
      const t0 = performance.now();
      (function step() {
        const k = Math.min(1, (performance.now() - t0) / 1000);
        a.volume = 1 - k; b.volume = k;
        if (k < 1) requestAnimationFrame(step);
      })();
    }
    function start() {
      if (!REELS.length) return;
      if (!inited) {
        inited = true;
        load(vids[0], 0); setMeta(0);
        if (REELS.length > 1) { load(vids[1], 1); }
      }
      if (on) return;
      on = true;
      vids[front].play().catch(() => {});
      box.classList.add("is-on");
      requestAnimationFrame(tick);
    }
    function stop() { on = false; vids.forEach((v) => v.pause()); box.classList.remove("is-on"); }

    soundBtn.addEventListener("click", () => {
      muted = !muted;
      vids.forEach((v) => { v.muted = muted; v.volume = 1; });
      soundBtn.setAttribute("aria-pressed", String(!muted));
      $("span", soundBtn).textContent = muted ? "off" : "on";
      if (!muted) vids[front].play().catch(() => {});
    });
    $("#reelNext").addEventListener("click", next);
    box.addEventListener("click", next);
    document.addEventListener("visibilitychange", () => { if (!on) return; document.hidden ? vids[front].pause() : vids[front].play().catch(() => {}); });
    return { start, stop };
  })();
  function studioEnter() { reel.start(); }
  // touch screens: tap a dossier row to reveal its redacted words
  $$(".dossier__row").forEach((r) => r.addEventListener("click", (e) => { if (!e.target.closest("a")) r.classList.toggle("is-open"); }));
  if (!fine) $$(".js-hint-verb").forEach((el) => (el.textContent = "Tap"));

  const form = $("#enquiryForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    let ok = true;
    [["name", d.name.trim().length > 1], ["email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())]].forEach(([n, v]) => {
      form.elements[n].closest(".form__row").classList.toggle("is-error", !v);
      if (!v) ok = false;
    });
    const note = $("#formNote");
    if (!ok) { note.textContent = "Please add your name and a valid email."; return; }
    const subject = `Enquiry — ${d.occasion} — ${d.name.trim()}`;
    const body = [`Name: ${d.name}`, `Email: ${d.email}`, `Occasion: ${d.occasion}`, `Date: ${d.date || "—"}`, `Place: ${d.place || "—"}`, "", d.message || ""].join("\n");
    location.href = `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = "Opening your mail app — thank you.";
  });

  /* =========================================================
     ROUTER + transitions
     ========================================================= */
  const views = Object.fromEntries($$(".view").map((v) => [v.dataset.view, v]));
  const route = { view: null, key: null };
  let busy = false, firstWall = true;

  function parse() {
    const h = location.hash.replace(/^#\/?/, "");
    const [a, b, c] = h.split("/");
    if (a === "archive") return { view: "archive", key: "archive" };
    if (a === "studio" || a === "about" || a === "contact") return { view: "studio", key: "studio", sub: b || (a === "contact" ? "enquire" : null) };
    if (a === "story" && STORIES.some((s) => s.slug === b)) return { view: "story", key: "story/" + b, slug: b, fig: c ? +c : null };
    return { view: "wall", key: "wall" };
  }

  async function go(initial) {
    const r = parse();
    if (lightbox.isOpen) lightbox.close();
    if (r.key === route.key) { // same view, maybe a different figure
      if (r.view === "story" && r.fig) scrollToFig(r.fig, true);
      if (r.view === "studio" && r.sub) $("#enquire").scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (busy) return;
    busy = true;
    if (!initial && !reduced) { document.body.classList.add("is-leaving"); await wait(420); }

    // leave
    if (route.view === "wall") wall.stop();
    if (route.view === "studio") reel.stop();
    if (route.view) {
      views[route.view].classList.remove("is-current", "is-shown");
      $$(".line.is-done", views[route.view]).forEach((l) => l.classList.remove("is-done"));
    }
    clearTimeout(flipTimer);
    rail.classList.remove("is-on");
    labelLock = false; setLabel(""); cursor.classList.remove("is-link");

    // enter
    route.view = r.view; route.key = r.key;
    const v = views[r.view];
    v.classList.add("is-current");
    $$(".nav a").forEach((a) => a.classList.toggle("is-active", a.dataset.nav === (r.view === "story" ? "archive" : r.view)));
    scrollTo(0, 0);

    let s;
    if (r.view === "wall") { wall.start(firstWall); firstWall = false; }
    if (r.view === "story") s = renderStory(r.slug);
    if (r.view === "studio") studioEnter();
    setBar(r.view, s ? `${s.date} / ${s.category}` : "");
    document.title = r.view === "story" ? `${s.title} — ${s.subtitle} · ${C.brand}`
      : r.view === "archive" ? `Archive · ${C.brand}`
      : r.view === "studio" ? `Studio & Enquiries · ${C.brand}` : `${C.brand} — ${C.tagline}`;

    document.body.classList.remove("is-leaving");
    requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add("is-shown")));

    if (r.view === "story") {
      if (r.fig) { setTimeout(() => { flipToRail(false); scrollToFig(r.fig, false); }, 60); }
      else flipTimer = setTimeout(() => flipToRail(true), 1900);
    }
    if (r.view === "studio" && r.sub) setTimeout(() => $("#enquire").scrollIntoView({ behavior: "smooth" }), 500);
    busy = false;
    if (parse().key !== route.key) go(); // a hash change landed mid-transition
  }

  function scrollToFig(n, smooth) {
    const fig = $(`#fig-${n}`);
    if (!fig) return;
    flipToRail(false);
    $$(".fig", storyEl).slice(0, n).forEach((f) => f.classList.add("is-in"));
    const top = fig.getBoundingClientRect().top + scrollY - Math.max(60, (innerHeight - fig.offsetHeight) / 2);
    scrollTo({ top, behavior: smooth && !reduced ? "smooth" : "auto" });
  }

  // after a heading's line reveal finishes, lift its mask so nothing stays cropped
  document.addEventListener("transitionend", (e) => {
    const line = e.target.parentElement;
    if (e.propertyName === "transform" && line && line.classList.contains("line") && e.target.closest(".is-shown")) line.classList.add("is-done");
  });

  addEventListener("hashchange", () => go(false));
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (lightbox.isOpen) return lightbox.close();
    if (!contactPanel.hidden) { setContact(false); contactBtn.focus(); return; }
    if (route.view === "story") location.hash = "#archive";
  });

  /* =========================================================
     INTRO
     ========================================================= */
  (async function boot() {
    const countEl = $("#loaderCount");
    const urls = parse().view === "wall" ? wall.firstUrls() : [];
    let done = 0, shown = 0;
    const total = Math.max(urls.length, 1);
    const loads = urls.map((u) => new Promise((res) => { const im = new Image(); im.onload = im.onerror = () => { done++; res(); }; im.src = u; }));
    const t0 = performance.now();
    const minTime = reduced ? 0 : 1300;
    await new Promise((resolve) => {
      setTimeout(resolve, 7000); // safety net if rAF is throttled (background tab)
      (function step() {
        const target = urls.length ? done / total : 1;
        const timeFrac = minTime ? Math.min(1, (performance.now() - t0) / minTime) : 1;
        shown += (Math.min(target, timeFrac) - shown) * 0.2;
        countEl.textContent = String(Math.round(shown * 100)).padStart(3, "0");
        if ((done >= urls.length && timeFrac >= 1 && shown > 0.985) || performance.now() - t0 > 7000) { countEl.textContent = "100"; return resolve(); }
        requestAnimationFrame(step);
      })();
    });
    Promise.allSettled(loads);
    await wait(reduced ? 0 : 250);
    document.body.classList.remove("is-loading");
    await wait(reduced ? 0 : 350);
    go(true);
  })();
})();
