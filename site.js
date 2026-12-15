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

  document.getElementById("year").textContent = new Date().getFullYear();
})();
