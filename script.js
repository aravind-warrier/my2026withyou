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

  /* ---------- 2027 prediction game ---------- */

  (function predictions() {
    /*
      EDIT ME. Each question has a "label" (short, shown on her forecast ticket), the question "q",
      and its "options". An option's optional "v" (wander / cozy / playful / dreamy) is a vote for
      the vibe that names her forecast. Questions without "v" are just for fun.
      You can add, remove or rewrite questions freely.
    */
    var PREDICTIONS = [
      { label: "First trip", q: "Our first trip of 2027 will be\u2026", options: [
        { t: "Up a mountain, chasing a sunrise", v: "wander" },
        { t: "A quiet beach with no plans at all", v: "cozy" },
        { t: "A new city, happily lost", v: "playful" },
        { t: "Somewhere I haven\u2019t told you about yet", v: "dreamy" } ] },
      { label: "Says \u201CI love you\u201D first", q: "Who will say \u201CI love you\u201D first on 1 January 2027?", options: [
        { t: "You, obviously" },
        { t: "Me \u2014 I\u2019ve been practising" },
        { t: "Both of us, at the very same time" } ] },
      { label: "Most-used phrase", q: "The phrase we\u2019ll say most in 2027 is\u2026", options: [
        { t: "\u201CLet\u2019s just go!\u201D", v: "wander" },
        { t: "\u201CFive more minutes\u2026\u201D", v: "cozy" },
        { t: "\u201CI told you so.\u201D", v: "playful" },
        { t: "\u201CRemember when\u2026\u201D", v: "dreamy" } ] },
      { label: "More stubborn", q: "Who will be more stubborn in 2027?", options: [
        { t: "You, and you know it" },
        { t: "Me, sadly" },
        { t: "A tie, as always" } ] },
      { label: "New thing together", q: "The new thing we\u2019ll try together is\u2026", options: [
        { t: "A long trek or a long ride", v: "wander" },
        { t: "Cooking a proper meal together", v: "cozy" },
        { t: "A silly dance, filmed as evidence", v: "playful" },
        { t: "A big plan we\u2019ve both been quiet about", v: "dreamy" } ] },
      { label: "Photos together", q: "How many photos will we take together in 2027?", options: [
        { t: "A few hundred" },
        { t: "Thousands" },
        { t: "So many my phone begs for mercy" } ] },
      { label: "Our best day", q: "Our best day of 2027 will look like\u2026", options: [
        { t: "Outdoors, from morning till the stars come out", v: "wander" },
        { t: "Home, pyjamas and our favourite food", v: "cozy" },
        { t: "A tiny party, just the two of us", v: "playful" },
        { t: "Talking till 3 am about everything", v: "dreamy" } ] },
      { label: "Texts first after a fight", q: "After a tiny fight, who texts first?", options: [
        { t: "You, because you\u2019re kinder" },
        { t: "Me, because I miss you already" },
        { t: "Neither \u2014 we both type at once" } ] }
    ];

    var VIBES = {
      wander:  { name: "The Wanderers",     line: "A year of roads, sunrises and happily getting lost." },
      cozy:    { name: "The Homebodies",    line: "A year of slow mornings, warm food and not a single plan." },
      playful: { name: "The Troublemakers", line: "A year of inside jokes and terrible plans that somehow work." },
      dreamy:  { name: "The Dreamers",      line: "A year of big dreams, whispered at night and made real by day." }
    };

    var STORE = "ourYear2027";
    var NS = "http://www.w3.org/2000/svg";
    var oracle = document.getElementById("predict");
    var game = document.getElementById("game");
    var steps = PREDICTIONS.length + 1;
    var answers = [];
    var wild = "";
    var when = "";
    var busy = false;

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }

    function button(cls, text, fn) {
      var b = el("button", cls, text);
      b.type = "button";
      b.addEventListener("click", fn);
      return b;
    }

    function icon(id, cls) {
      var svg = document.createElementNS(NS, "svg");
      var use = document.createElementNS(NS, "use");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      if (cls) svg.setAttribute("class", cls);
      use.setAttribute("href", "#" + id);
      svg.appendChild(use);
      return svg;
    }

    /* Her answers stay on her own phone, so she can come back and see her forecast again */
    function save() {
      try { localStorage.setItem(STORE, JSON.stringify({ a: answers, wild: wild, when: when })); } catch (e) {}
    }
    function forget() {
      try { localStorage.removeItem(STORE); } catch (e) {}
    }
    function restore() {
      try {
        var s = JSON.parse(localStorage.getItem(STORE));
        if (!s || !Array.isArray(s.a) || s.a.length !== PREDICTIONS.length) return false;
        for (var i = 0; i < s.a.length; i++) {
          if (typeof s.a[i] !== "number" || !PREDICTIONS[i].options[s.a[i]]) return false;
        }
        answers = s.a;
        wild = typeof s.wild === "string" ? s.wild.slice(0, 140) : "";
        when = typeof s.when === "string" ? s.when : "";
        return true;
      } catch (e) { return false; }
    }

    function swap(build, focus, scroll) {
      busy = true;
      function go() {
        game.classList.remove("leaving");
        game.textContent = "";
        build();
        busy = false;
        var h = game.querySelector("[tabindex='-1']");
        if (focus && h) h.focus({ preventScroll: true });
        if (scroll) game.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
      if (reduceMotion || !game.firstChild) { go(); return; }
      game.classList.add("leaving");
      setTimeout(go, 220);
    }

    function progress(i) {
      var t = el("div", "track");
      t.setAttribute("role", "img");
      t.setAttribute("aria-label", "Step " + (i + 1) + " of " + steps);
      for (var k = 0; k < steps; k++) t.appendChild(icon("i-star", k < i ? "on" : k === i ? "now" : ""));
      return t;
    }

    function renderStart(focus) {
      swap(function () {
        var st = el("div", "stage");
        st.appendChild(button("btn solid", "Ask the stars about 2027", function () {
          if (!busy) renderQuestion(0, true);
        }));
        game.appendChild(st);
      }, focus);
    }

    function renderQuestion(i, focus) {
      swap(function () {
        var item = PREDICTIONS[i];
        var st = el("div", "stage");
        var h = el("h3", "q", item.q);
        var list = el("div", "opts");
        h.tabIndex = -1;
        st.appendChild(progress(i));
        st.appendChild(h);
        item.options.forEach(function (o, k) {
          var b = button("opt", o.t, function () { pick(i, k, b); });
          if (answers[i] === k) { b.classList.add("was"); b.setAttribute("aria-pressed", "true"); }
          list.appendChild(b);
        });
        st.appendChild(list);
        if (i > 0) st.appendChild(button("back", "\u2039 Back", function () { if (!busy) renderQuestion(i - 1, true); }));
        game.appendChild(st);
      }, focus);
    }

    function pick(i, k, b) {
      if (busy) return;
      busy = true;
      answers[i] = k;
      b.classList.add("picked");
      b.parentNode.classList.add("locked");
      burst(b);
      setTimeout(function () {
        if (i + 1 < PREDICTIONS.length) renderQuestion(i + 1, true); else renderWild(true);
      }, reduceMotion ? 0 : 650);
    }

    function renderWild(focus) {
      swap(function () {
        var st = el("div", "stage");
        var h = el("h3", "q", "And one wild prediction of your own?");
        var ta = el("textarea", "wild");
        h.tabIndex = -1;
        ta.rows = 3;
        ta.maxLength = 140;
        ta.placeholder = "I predict that\u2026";
        ta.value = wild;
        ta.setAttribute("aria-label", "Your own prediction for 2027");
        st.appendChild(progress(PREDICTIONS.length));
        st.appendChild(h);
        st.appendChild(el("p", "q-hint", "Optional. Anything at all about us in 2027."));
        st.appendChild(ta);
        st.appendChild(button("btn solid", "Seal my predictions", function () {
          if (busy) return;
          wild = ta.value.trim();
          when = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
          save();
          renderResult(true, true);
        }));
        st.appendChild(button("back", "\u2039 Back", function () {
          if (busy) return;
          wild = ta.value.trim();
          renderQuestion(PREDICTIONS.length - 1, true);
        }));
        game.appendChild(st);
      }, focus);
    }

    /* The vibe she picked most often names her year; a tie goes to her most recent pick */
    function verdict() {
      var count = {}, last = {}, best = null;
      answers.forEach(function (k, i) {
        var v = PREDICTIONS[i].options[k].v;
        if (v) { count[v] = (count[v] || 0) + 1; last[v] = i; }
      });
      Object.keys(count).forEach(function (v) {
        if (best === null || count[v] > count[best] || (count[v] === count[best] && last[v] > last[best])) best = v;
      });
      return VIBES[best] || { name: "Us, in 2027", line: "Exactly as you predicted it." };
    }

    function shareText(v) {
      var lines = ["\u2665 My predictions for our 2027 \u2665", v.name, ""];
      PREDICTIONS.forEach(function (p, i) { lines.push(p.label + ": " + p.options[answers[i]].t); });
      if (wild) lines.push("", "My wild one: \u201C" + wild + "\u201D");
      lines.push("", "Let\u2019s check on 31 December 2027 who was right!");
      return lines.join("\n");
    }

    function share(text) {
      if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
      window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
    }

    function renderResult(focus, fresh) {
      swap(function () {
        var v = verdict();
        var st = el("div", "stage result");
        var tk = el("article", "ticket" + (fresh ? " fresh" : ""));
        var h = el("h3", "t-title", v.name);
        var rows = el("dl", "t-rows");
        var stamp = el("div", "stamp");
        var acts = el("div", "acts");

        function row(label, value) {
          var r = el("div", "t-row");
          r.appendChild(el("dt", null, label));
          r.appendChild(el("dd", null, value));
          rows.appendChild(r);
        }

        h.tabIndex = -1;
        PREDICTIONS.forEach(function (p, i) { row(p.label, p.options[answers[i]].t); });
        if (wild) row("Your wild one", wild);
        stamp.appendChild(icon("i-heart"));

        tk.appendChild(el("p", "t-for", "Forecast for 2027"));
        tk.appendChild(h);
        tk.appendChild(el("p", "t-line", v.line));
        tk.appendChild(rows);
        tk.appendChild(el("p", "t-foot", (when ? "Predicted on " + when + ". " : "") + "Let\u2019s open this again on 31 December 2027."));
        tk.appendChild(stamp);

        acts.appendChild(button("btn solid", "Send them to me \u2665", function () { share(shareText(v)); }));
        acts.appendChild(button("btn", "Play again", function () {
          if (busy) return;
          forget();
          answers = [];
          wild = "";
          renderQuestion(0, true);
        }));

        st.appendChild(tk);
        st.appendChild(acts);
        st.appendChild(el("p", "keep", "Send it to me and I\u2019ll keep it safe until next December."));
        game.appendChild(st);
        if (fresh) setTimeout(function () { burst(stamp); }, reduceMotion ? 0 : 1500);
      }, focus, fresh);
    }

    /* The game stays folded away until she opens the letter */
    document.getElementById("seal").addEventListener("click", function () {
      oracle.classList.add("open");
      oracle.querySelector(".oracle-body").removeAttribute("inert");
    });

    if (restore()) renderResult(false, false); else renderStart(false);
  })();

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
