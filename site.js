// Mobile menu, photo lightbox and footer year for the Global Signage website.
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

  document.getElementById("year").textContent = new Date().getFullYear();
})();
