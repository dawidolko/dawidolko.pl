/*
 * The photo viewer of the gallery: a native modal dialog, so the browser keeps the focus inside, closes on Escape and
 * hands the focus back. The small photo that is already on the page shows at once and the 1600 px one replaces it when
 * it is ready; the neighbours load ahead. Arrow keys, the buttons and a swipe move between the photos. Without
 * JavaScript a photo opens as a plain link.
 */
(function () {
  "use strict";
  var viewer = document.getElementById("viewer");
  var links = Array.prototype.slice.call(document.querySelectorAll(".img-link"));
  if (!viewer || !links.length || typeof viewer.showModal !== "function") return;

  var picture = viewer.querySelector(".viewer__img");
  var date = viewer.querySelector(".viewer__date");
  var count = viewer.querySelector(".viewer__count");
  var current = 0;
  var startX = null;

  function at(index) {
    return links[(index + links.length) % links.length];
  }

  function load(link, done) {
    var image = new Image();
    if (done) image.onload = done;
    image.src = link.href;
  }

  function show(index) {
    current = (index + links.length) % links.length;
    var link = links[current];
    var small = link.querySelector("img");
    var caption = link.parentElement.querySelector("figcaption");
    picture.width = Number(link.dataset.width);
    picture.height = Number(link.dataset.height);
    picture.style.setProperty("--ratio", link.dataset.width / link.dataset.height);
    picture.alt = small.alt;
    picture.src = small.currentSrc || small.src;
    date.textContent = caption ? caption.textContent : "";
    count.textContent = current + 1 + " of " + links.length;
    load(link, function () {
      if (links[current] === link) picture.src = link.href;
      load(at(current + 1));
      load(at(current - 1));
    });
  }

  links.forEach(function (link, index) {
    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      viewer.showModal();
    });
  });

  viewer.querySelector(".viewer__btn--prev").addEventListener("click", function () { show(current - 1); });
  viewer.querySelector(".viewer__btn--next").addEventListener("click", function () { show(current + 1); });
  viewer.querySelector(".viewer__btn--close").addEventListener("click", function () { viewer.close(); });
  viewer.addEventListener("click", function (event) {
    if (event.target === viewer || event.target.classList.contains("viewer__figure")) viewer.close();
  });
  viewer.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
  viewer.addEventListener("pointerdown", function (event) { startX = event.pointerType === "mouse" ? null : event.clientX; });
  viewer.addEventListener("pointerup", function (event) {
    if (startX === null) return;
    var moved = event.clientX - startX;
    startX = null;
    if (Math.abs(moved) > 50) show(current + (moved < 0 ? 1 : -1));
  });
})();
