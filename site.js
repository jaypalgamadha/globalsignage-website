// Mobile menu, hero slider, work carousel, photo viewers and footer year for the Global Signage website.
(function () {
  var menuButton = document.querySelector(".menu-button");
  var mobileNav = document.getElementById("mobile-navigation");
  function setMenu(open) {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileNav.hidden = !open;
  }
  menuButton.addEventListener("click", function () { setMenu(mobileNav.hidden); });
  mobileNav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });

  var items = Array.prototype.slice.call(document.querySelectorAll(".gallery-item"));
  var overlay = document.querySelector(".lightbox-overlay");
  var box = document.querySelector(".lightbox");
  var boxImg = box.querySelector("img");
  var boxTitle = box.querySelector("#lightbox-title");
  var boxCount = box.querySelector(".lb-count");
  var current = -1;
  var opener = null;
  function show(i) {
    current = (i + items.length) % items.length;
    var img = items[current].querySelector("img");
    boxImg.src = img.src;
    boxImg.alt = img.alt;
    boxTitle.textContent = img.alt;
    boxCount.textContent = (current + 1) + " / " + items.length;
  }
  function open(i) {
    opener = document.activeElement;
    show(i);
    overlay.hidden = false;
    box.hidden = false;
    document.body.style.overflow = "hidden";
    box.querySelector(".lightbox-close").focus();
    history.pushState({ lightbox: true }, "");
  }
  function close(fromHistory) {
    if (box.hidden) return;
    overlay.hidden = true;
    box.hidden = true;
    document.body.style.overflow = "";
    if (opener) opener.focus();
    if (!fromHistory && history.state && history.state.lightbox) history.back();
  }
  items.forEach(function (item, i) { item.addEventListener("click", function () { open(i); }); });
  box.querySelector(".lightbox-close").addEventListener("click", function () { close(false); });
  overlay.addEventListener("click", function () { close(false); });
  box.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1); });
  box.querySelector(".lb-next").addEventListener("click", function () { show(current + 1); });
  // Phone Back button closes the photo instead of leaving the site.
  window.addEventListener("popstate", function () { close(true); });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close(false);
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  });


  // Service cards: show that service's photos, with a WhatsApp quote button.
  var cards = Array.prototype.slice.call(document.querySelectorAll(".service-card"));
  var sOverlay = document.querySelector(".service-overlay");
  var sBox = document.querySelector(".service-dialog");
  var sImg = sBox.querySelector(".service-photo img");
  var sThumbs = sBox.querySelector(".service-thumbs");
  var sPrev = sBox.querySelector(".sp-prev");
  var sNext = sBox.querySelector(".sp-next");
  var sPhotos = [], sIndex = 0, sOpener = null;
  var waBase = "https://wa.me/919375341141?text=";
  function sShow(i) {
    sIndex = (i + sPhotos.length) % sPhotos.length;
    sImg.src = sPhotos[sIndex];
    Array.prototype.forEach.call(sThumbs.children, function (t, k) { t.setAttribute("aria-current", String(k === sIndex)); });
  }
  function sOpen(card) {
    sOpener = card;
    var title = card.querySelector("h3").textContent;
    sPhotos = (window.SERVICE_PHOTOS || [])[Number(card.dataset.service)] || [];
    sBox.querySelector("#service-title").textContent = title;
    sBox.querySelector(".service-text").textContent = card.querySelector("p").textContent;
    sImg.alt = title;
    sThumbs.innerHTML = "";
    sPhotos.forEach(function (src, k) {
      var b = document.createElement("button");
      b.setAttribute("aria-label", "Photo " + (k + 1));
      var im = document.createElement("img"); im.src = src; im.alt = ""; im.loading = "lazy";
      b.appendChild(im); b.addEventListener("click", function () { sShow(k); });
      sThumbs.appendChild(b);
    });
    var many = sPhotos.length > 1;
    sPrev.hidden = sNext.hidden = sThumbs.hidden = !many;
    sBox.querySelector(".service-photo").hidden = sPhotos.length === 0;
    sBox.querySelector(".service-empty").hidden = sPhotos.length > 0;
    if (sPhotos.length) sShow(0);
    sBox.querySelector(".service-quote").href = waBase + encodeURIComponent("Hi Global Signage, I want a quote for " + title);
    sOverlay.hidden = false; sBox.hidden = false;
    document.body.style.overflow = "hidden";
    sBox.scrollTop = 0;
    sBox.querySelector(".service-close").focus();
    history.pushState({ servicePhotos: true }, "");
  }
  function sClose(fromHistory) {
    if (sBox.hidden) return;
    sOverlay.hidden = true; sBox.hidden = true;
    document.body.style.overflow = "";
    if (sOpener) sOpener.focus();
    if (!fromHistory && history.state && history.state.servicePhotos) history.back();
  }
  cards.forEach(function (c) { c.addEventListener("click", function () { sOpen(c); }); });
  sBox.querySelector(".service-close").addEventListener("click", function () { sClose(false); });
  sOverlay.addEventListener("click", function () { sClose(false); });
  sPrev.addEventListener("click", function () { sShow(sIndex - 1); });
  sNext.addEventListener("click", function () { sShow(sIndex + 1); });
  var touchX = null;
  sImg.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  sImg.addEventListener("touchend", function (e) {
    if (touchX === null || sPhotos.length < 2) return;
    var dx = e.changedTouches[0].clientX - touchX; touchX = null;
    if (Math.abs(dx) > 40) sShow(sIndex + (dx < 0 ? 1 : -1));
  });
  window.addEventListener("popstate", function () { sClose(true); });
  document.addEventListener("keydown", function (e) {
    if (sBox.hidden) return;
    if (e.key === "Escape") sClose(false);
    if (e.key === "ArrowRight") sShow(sIndex + 1);
    if (e.key === "ArrowLeft") sShow(sIndex - 1);
  });


  // Hero slider: changes every 6 seconds, arrows and dots move it by hand.
  var slides = Array.prototype.slice.call(document.querySelectorAll(".hero .slide"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dots button"));
  var slideIndex = 0, timer = null;
  function goTo(i) {
    slideIndex = (i + slides.length) % slides.length;
    slides.forEach(function (sl, k) {
      sl.classList.toggle("is-active", k === slideIndex);
      sl.setAttribute("aria-hidden", String(k !== slideIndex));
    });
    dots.forEach(function (d, k) { if (k === slideIndex) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
  }
  function restart() {
    clearInterval(timer);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(function () { goTo(slideIndex + 1); }, 6000);
  }
  if (slides.length > 1) {
    document.querySelector(".hero-prev").addEventListener("click", function () { goTo(slideIndex - 1); restart(); });
    document.querySelector(".hero-next").addEventListener("click", function () { goTo(slideIndex + 1); restart(); });
    dots.forEach(function (d, k) { d.addEventListener("click", function () { goTo(k); restart(); }); });
    restart();
  }

  // Recent work carousel arrows.
  var track = document.querySelector(".work-track");
  function scrollWork(dir) { track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: "smooth" }); }
  document.querySelector(".work-prev").addEventListener("click", function () { scrollWork(-1); });
  document.querySelector(".work-next").addEventListener("click", function () { scrollWork(1); });

  // Back-to-top button appears after scrolling down.
  var toTop = document.querySelector(".to-top");
  window.addEventListener("scroll", function () { toTop.classList.toggle("is-visible", window.scrollY > 600); }, { passive: true });


  // Scroll animations: mark elements, then reveal them as they enter the screen.
  var groups = [
    // [selector, direction, delay step between siblings in seconds]
    [".eyebrow:not(.service-dialog .eyebrow)", "up", 0], [".title", "up", 0], [".section-lead", "up", 0],
    [".about-photo-main", "left", 0], [".about-photo-small", "right", 0], [".about-badge", "zoom", 0],
    [".about-text p", "up", .12], [".check-list li", "up", .08], [".about-text .link-arrow", "up", 0],
    [".product-card", "up", .07], [".steps-title", "up", 0], [".steps-list li", "up", .18],
    [".cap-list li", "left", .08], [".cap-photo", "right", 0], [".work-carousel", "up", 0],
    [".center-head .link-arrow", "up", 0], [".contact-card", "up", .08], [".contact-cards .button", "up", 0],
    [".map-wrapper", "right", 0], [".stat", "up", .12], [".footer-grid > div", "up", .1]
  ];
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add("is-visible");
        observer.unobserve(el);
        // Once in place, drop the animation classes so hover effects work normally again.
        var wait = (parseFloat(el.style.getPropertyValue("--delay")) || 0) * 1000 + 900;
        setTimeout(function () { el.classList.remove("reveal", "up", "left", "right", "zoom", "is-visible"); el.style.removeProperty("--delay"); }, wait);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    groups.forEach(function (g) {
      var els = Array.prototype.slice.call(document.querySelectorAll(g[0]));
      var perRow = new Map();
      els.forEach(function (el) {
        if (el.closest(".service-dialog, .lightbox") || el.classList.contains("reveal")) return;
        // Siblings in the same parent get a growing delay, so cards arrive one after another.
        var n = perRow.get(el.parentNode) || 0;
        perRow.set(el.parentNode, n + 1);
        el.style.setProperty("--delay", Math.min(n * g[2], .6) + "s");
        el.classList.add("reveal", g[1]);
        observer.observe(el);
      });
    });
  }


  // Counters count up from 0 when they come into view.
  function countUp(el) {
    var to = Number(el.dataset.to), start = null, dur = 1800;
    function tick(t) {
      if (start === null) start = t;
      var k = Math.min((t - start) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    }
    el.textContent = "0";
    requestAnimationFrame(tick);
  }
  var counters = Array.prototype.slice.call(document.querySelectorAll(".count"));
  if (!reduce && "IntersectionObserver" in window) {
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); countObs.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { c.textContent = "0"; countObs.observe(c); });
  }

  // Header shadow after scrolling.
  var header = document.querySelector(".site-header");
  window.addEventListener("scroll", function () { header.classList.toggle("is-scrolled", window.scrollY > 10); }, { passive: true });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
