(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sections = Array.prototype.slice.call(document.querySelectorAll(".month"));
  var found = {};
  var total = sections.length;

  var months = sections.map(function (sec) {
    return {
      id: sec.id,
      name: sec.querySelector(".m-name").textContent.trim(),
      sec: sec
    };
  });

  /* ---------- Starfield ---------- */

  (function starfield() {
    var canvas = document.getElementById("stars");
    var ctx = canvas.getContext("2d");
    var dpr, w, h, stars = [], shoot = null, nextShoot = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = document.documentElement.clientWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      var count = Math.max(60, Math.min(170, Math.round((w * h) / 9000)));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.4 + Math.random() * 1.2,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 1.2,
          depth: 0.02 + Math.random() * 0.08,
          warm: Math.random() < 0.35
        });
      }
    }

    function draw(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      var sy = window.scrollY;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var a = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.speed + s.phase));
        var y = (((s.y - sy * s.depth) % h) + h) % h;
        ctx.fillStyle = s.warm ? "rgba(255,222,170," + a + ")" : "rgba(255,236,240," + a + ")";
        ctx.beginPath();
        ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduceMotion) drawShooting(t);
    }

    function drawShooting(t) {
      if (!shoot && t > nextShoot) {
        shoot = { x: w * (0.5 + Math.random() * 0.5), y: h * Math.random() * 0.4, t0: t };
      }
      if (!shoot) return;
      var p = (t - shoot.t0) / 1100;
      if (p >= 1) {
        shoot = null;
        nextShoot = t + 9000 + Math.random() * 8000;
        return;
      }
      var x = shoot.x - p * 260;
      var y = shoot.y + p * 150;
      var g = ctx.createLinearGradient(x, y, x + 90, y - 52);
      g.addColorStop(0, "rgba(255,240,220," + (1 - p) + ")");
      g.addColorStop(1, "rgba(255,240,220,0)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 90, y - 52);
      ctx.stroke();
    }

    function loop(t) {
      draw(t);
      requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener("resize", function () {
      resize();
      if (reduceMotion) draw(0);
    });
    if (reduceMotion) {
      draw(0);
      window.addEventListener("scroll", function () { draw(0); }, { passive: true });
    } else {
      nextShoot = 4000;
      requestAnimationFrame(loop);
    }
  })();

  /* ---------- Constellations ---------- */

  var STAR_PATH = "M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z";
  var skyHosts = Array.prototype.slice.call(document.querySelectorAll(".sky"));

  function renderSky(host) {
    var W = host.clientWidth || 320;
    var phone = W < 520;
    var perRow = phone ? Math.ceil(total / 2) : total;
    var H = phone ? 190 : 120, pad = phone ? 30 : 22;
    var step = (W - pad * 2) / (perRow - 1);
    var size = Math.max(11, Math.min(phone ? 22 : 18, step * 0.8));
    var scale = size / 24;
    var hit = phone ? Math.min(26, step / 2) : 15;
    var pts = months.map(function (m, i) {
      var row = Math.floor(i / perRow);
      var c = i % perRow;
      if (row % 2 === 1) c = perRow - 1 - c;
      var y = phone ? 50 + row * 84 + Math.sin(i * 0.85 + 0.5) * 14 : 56 + Math.sin(i * 0.85 + 0.5) * 26;
      return { x: pad + c * step, y: y, m: m };
    });
    var html = '<svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H +
      '" role="group" aria-label="The twelve months of 2026">';
    for (var i = 0; i < pts.length - 1; i++) {
      var lit = found[pts[i].m.id] && found[pts[i + 1].m.id];
      html += '<line class="' + (lit ? "lit" : "") + '" x1="' + pts[i].x + '" y1="' + pts[i].y +
        '" x2="' + pts[i + 1].x + '" y2="' + pts[i + 1].y + '"/>';
    }
    pts.forEach(function (p) {
      html += '<a href="#' + p.m.id + '" class="' + (found[p.m.id] ? "on" : "") +
        '" data-month="' + p.m.id + '" aria-label="' + p.m.name + '">' +
        '<circle class="hit" cx="' + p.x + '" cy="' + p.y + '" r="' + hit + '"/>' +
        '<path class="s" d="' + STAR_PATH + '" transform="translate(' + (p.x - size / 2) + " " + (p.y - size / 2) + ") scale(" + scale + ')"/>';
      html += '<text x="' + p.x + '" y="' + (p.y + (phone ? 26 : 28)) + '">' + p.m.name.slice(0, 3) + "</text>";
      html += "</a>";
    });
    host.innerHTML = html + "</svg>";
  }

  function renderAllSkies() { skyHosts.forEach(renderSky); }

  skyHosts.forEach(function (host) {
    host.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-month]");
      if (!a) return;
      e.preventDefault();
      var sec = document.getElementById(a.getAttribute("data-month"));
      setOpen(sec, true);
      focusMonth(sec);
    });
  });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderAllSkies, 150);
  });

  /* ---------- Photos ---------- */

  /* photos.js (made by UPDATE-PHOTOS.bat) lists every photo per month plus a "more" pool.
     Months with no photos of their own share the "more" pool between them. */
  var photoData = window.PHOTOS || {};
  var monthPhotos = {};

  (function planPhotos() {
    var bare = [];
    months.forEach(function (m) {
      var own = Array.isArray(photoData[m.id]) ? photoData[m.id] : [];
      monthPhotos[m.id] = own.slice();
      if (!own.length) bare.push(m.id);
    });
    var pool = Array.isArray(photoData.more) ? photoData.more : [];
    if (!bare.length || !pool.length) return;
    var each = Math.floor(pool.length / bare.length);
    var extra = pool.length % bare.length;
    var at = 0;
    bare.forEach(function (id, i) {
      var take = each + (i < extra ? 1 : 0);
      monthPhotos[id] = pool.slice(at, at + take);
      at += take;
    });
  })();

  function photoUrl(path) { return path.split("/").map(encodeURIComponent).join("/"); }

  var lastSwipe = 0;

  function onSwipe(el, step) {
    var x0 = 0, y0 = 0;
    el.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; });
    el.addEventListener("pointerup", function (e) {
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        lastSwipe = Date.now();
        step(dx < 0 ? 1 : -1);
      }
    });
  }

  function justSwiped() { return Date.now() - lastSwipe < 400; }

  function mountPhotos(frame, list, labels, anchor) {
    var imgs = list.map(function (path, i) {
      var img = document.createElement("img");
      img.alt = labels.alt + (list.length > 1 ? " " + (i + 1) : "");
      img.decoding = "async";
      img.dataset.src = photoUrl(path);
      img.addEventListener("load", function () { if (img.classList.contains("active")) fit(img); });
      frame.appendChild(img);
      return img;
    });

    var idx = 0;
    var count = null;

    /* shape the frame like the photo so nothing is cropped */
    function fit(img) {
      if (!img.naturalWidth) return;
      var r = Math.min(2.4, Math.max(0.45, img.naturalWidth / img.naturalHeight));
      frame.style.setProperty("--ar", r.toFixed(4));
    }

    function load(img) {
      if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
    }

    function show(n) {
      imgs[idx].classList.remove("active");
      idx = (n + imgs.length) % imgs.length;
      load(imgs[idx]);
      load(imgs[(idx + 1) % imgs.length]);
      imgs[idx].classList.add("active");
      fit(imgs[idx]);
      if (count) count.textContent = idx + 1 + " of " + imgs.length;
    }

    show(0);

    if (list.length > 1) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "next-photo";
      btn.innerHTML = "Next photo &#8250; <span class=\"count\"></span>";
      count = btn.querySelector(".count");
      count.textContent = "1 of " + imgs.length;
      btn.addEventListener("click", function () { show(idx + 1); });
      anchor.insertAdjacentElement("afterend", btn);
      onSwipe(frame, function (d) { show(idx + d); });
    }

    frame.classList.add("has-photo");
    frame.setAttribute("role", "button");
    frame.setAttribute("tabindex", "0");
    frame.setAttribute("aria-label", labels.view);
    function view() { if (!justSwiped()) openViewer(list, idx, labels.alt, show); }
    frame.addEventListener("click", view);
    frame.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); view(); }
    });
  }

  function buildFrame(sec, name) {
    var frame = sec.querySelector(".frame");
    var list = monthPhotos[sec.id] || [];
    var when = document.createElement("p");
    when.className = "when";
    when.textContent = name + " 2026";
    frame.insertAdjacentElement("afterend", when);

    if (!list.length) {
      frame.innerHTML =
        '<div class="ph"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-heart"/></svg>' +
        "<span>Some moments are too precious for a camera &mdash; this one lives in my heart.</span></div>";
      return;
    }

    mountPhotos(frame, list, {
      alt: "Our " + name + " memory",
      view: "View the whole " + name + " photo"
    }, when);
  }

  /* "More of us": every spare photo, shown just before the letter */
  (function moreOfUs() {
    var pool = Array.isArray(photoData.more) ? photoData.more : [];
    var sec = document.getElementById("more-us");
    if (!sec || !pool.length) return;
    sec.hidden = false;

    var built = false;
    function build() {
      if (built) return;
      built = true;
      sec.classList.add("is-open");
      mountPhotos(sec.querySelector(".frame"), pool, {
        alt: "Our memory",
        view: "View the whole photo"
      }, sec.querySelector(".frame"));
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); build(); }
      }, { rootMargin: "0px 0px -15% 0px" });
      io.observe(sec);
    } else {
      build();
    }
  })();

  /* ---------- Full-photo viewer (nothing cropped) ---------- */

  var viewer = document.createElement("div");
  viewer.className = "viewer";
  viewer.hidden = true;
  viewer.setAttribute("role", "dialog");
  viewer.setAttribute("aria-modal", "true");
  viewer.setAttribute("aria-label", "Photo");
  viewer.innerHTML =
    '<img alt="">' +
    '<button type="button" class="v-close" aria-label="Close photo">&times;</button>' +
    '<button type="button" class="v-next">Next photo &#8250;</button>';
  document.body.appendChild(viewer);

  var vImg = viewer.querySelector("img");
  var vNext = viewer.querySelector(".v-next");
  var vState = null;
  var vReturn = null;

  function openViewer(list, idx, label, sync) {
    vState = { list: list, idx: idx, label: label, sync: sync };
    vReturn = document.activeElement;
    paintViewer();
    vNext.hidden = list.length < 2;
    viewer.hidden = false;
    document.documentElement.classList.add("no-scroll");
    viewer.querySelector(".v-close").focus();
  }

  function paintViewer() {
    vImg.src = photoUrl(vState.list[vState.idx]);
    vImg.alt = vState.label;
  }

  function closeViewer() {
    if (viewer.hidden) return;
    viewer.hidden = true;
    document.documentElement.classList.remove("no-scroll");
    if (vReturn && vReturn.focus) vReturn.focus({ preventScroll: true });
  }

  function stepViewer(d) {
    if (viewer.hidden || vState.list.length < 2) return;
    vState.idx = (vState.idx + d + vState.list.length) % vState.list.length;
    vState.sync(vState.idx);
    paintViewer();
  }

  vNext.addEventListener("click", function (e) {
    e.stopPropagation();
    stepViewer(1);
  });
  onSwipe(viewer, stepViewer);
  viewer.addEventListener("click", function () { if (!justSwiped()) closeViewer(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeViewer();
    else if (e.key === "ArrowRight") stepViewer(1);
    else if (e.key === "ArrowLeft") stepViewer(-1);
  });

  /* ---------- Petals ---------- */

  function rand(min, max) { return min + Math.random() * (max - min); }

  function burst(host) {
    if (reduceMotion) return;
    for (var i = 0; i < 18; i++) {
      var p = document.createElement("i");
      var spark = i % 3 === 0;
      p.className = "petal" + (spark ? " spark" : "");
      p.style.setProperty("--s", rand(8, 15) + "px");
      p.style.setProperty("--dx", rand(-130, 130) + "px");
      p.style.setProperty("--dy", rand(-70, 150) + "px");
      p.style.setProperty("--rot", rand(-260, 260) + "deg");
      p.addEventListener("animationend", function (e) { e.target.remove(); });
      host.appendChild(p);
    }
  }

  function shower() {
    if (reduceMotion) return;
    var wrap = document.createElement("div");
    wrap.className = "shower";
    for (var i = 0; i < 46; i++) {
      var p = document.createElement("i");
      p.className = "petal";
      p.style.setProperty("--x", rand(0, 100) + "%");
      p.style.setProperty("--s", rand(9, 17) + "px");
      p.style.setProperty("--sway", rand(-90, 90) + "px");
      p.style.setProperty("--rot", rand(-540, 540) + "deg");
      p.style.setProperty("--dur", rand(4.5, 8) + "s");
      p.style.setProperty("--delay", rand(0, 2.5) + "s");
      wrap.appendChild(p);
    }
    document.body.appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 11500);
  }

  /* ---------- Open / close a month ---------- */

  var chip = document.getElementById("chip");
  var chipText = document.getElementById("chip-text");
  var finale = document.getElementById("finale");

  function foundCount() { return Object.keys(found).length; }

  function updateProgress() {
    var n = foundCount();
    if (n === total) {
      chipText.textContent = "All " + total + " found \u2014 your letter is waiting \u2665";
      finale.classList.add("ready");
    } else {
      chipText.textContent = n + " of " + total + " memories found";
    }
  }

  function setOpen(sec, open) {
    var btn = sec.querySelector(".trigger");
    var body = sec.querySelector(".memory-body");
    var hint = sec.querySelector(".m-hint");
    var wasOpen = sec.classList.contains("is-open");
    if (open === wasOpen) return;

    sec.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    if (open) body.removeAttribute("inert"); else body.setAttribute("inert", "");
    hint.textContent = open ? "touch to close" : "touch to remember";

    if (open && !found[sec.id]) {
      found[sec.id] = true;
      sec.classList.add("found");
      buildFrame(sec, sec.querySelector(".m-name").textContent.trim());
      burst(sec.querySelector(".star"));
      updateProgress();
      renderAllSkies();
    }
  }

  function focusMonth(sec) {
    var y = sec.getBoundingClientRect().top + window.scrollY - Math.max(70, window.innerHeight * 0.1);
    window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
  }

  sections.forEach(function (sec) {
    var btn = sec.querySelector(".trigger");
    btn.addEventListener("click", function () {
      var willOpen = !sec.classList.contains("is-open");
      setOpen(sec, willOpen);
      if (willOpen) setTimeout(function () { focusMonth(sec); }, 150);
    });
    sec.querySelector(".star").addEventListener("click", function () { btn.click(); });
  });

  /* ---------- Letter ---------- */

  var seal = document.getElementById("seal");
  var letterBody = document.querySelector(".letter-body");

  seal.addEventListener("click", function () {
    finale.classList.add("open");
    seal.setAttribute("aria-expanded", "true");
    letterBody.removeAttribute("inert");
    shower();
    setTimeout(function () {
      document.getElementById("letter").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }, 250);
  });

  document.getElementById("replay").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* ---------- Scroll progress ---------- */

  var timeline = document.getElementById("timeline");
  var ticking = false;

  function onScroll() {
    ticking = false;
    var r = timeline.getBoundingClientRect();
    var lit = Math.min(1, Math.max(0, (window.innerHeight * 0.55 - r.top) / r.height));
    timeline.style.setProperty("--lit", lit.toFixed(4));
    chip.classList.toggle("show", window.scrollY > window.innerHeight * 0.6);
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  renderAllSkies();
  updateProgress();
  onScroll();
})();
