/*
 * Opens Skribly with a transition: a plain click on a link marked data-skribly-gate lets the amber ground of
 * skribly.pl grow from the clicked place, sets the mark down block by block and then follows the link. Modified
 * clicks, keyboard shortcuts for a new tab, reduced motion and browsers without JavaScript follow the link at once.
 */
(function () {
  "use strict";
  var WAIT = 760;
  var MARK =
    '<svg class="skg-mark" viewBox="13 13 38 41" aria-hidden="true" focusable="false">' +
    '<rect style="--i:0" class="a" x="13" y="13" width="20" height="20" rx="2.5"/><rect style="--i:1" class="i" x="37" y="13" width="14" height="20" rx="2"/>' +
    '<rect style="--i:2" class="i" x="13" y="37" width="38" height="7.5" rx="2"/><rect style="--i:3" class="i" x="13" y="48" width="19" height="6" rx="2"/>' +
    '<circle style="--i:4" class="a" cx="38.5" cy="51" r="3"/><circle style="--i:5" class="a" cx="47.5" cy="51" r="3"/></svg>';

  function close() {
    var veil = document.querySelector(".skg-veil");
    if (veil) veil.remove();
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[data-skribly-gate]");
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    if (document.querySelector(".skg-veil")) return;
    var box = link.getBoundingClientRect();
    var veil = document.createElement("div");
    veil.className = "skg-veil";
    veil.setAttribute("role", "status");
    veil.style.setProperty("--skg-x", (event.clientX || box.left + box.width / 2) + "px");
    veil.style.setProperty("--skg-y", (event.clientY || box.top + box.height / 2) + "px");
    veil.innerHTML = '<div class="skg-veil__in">' + MARK + "<p>Opening Skribly</p></div>";
    document.body.appendChild(veil);
    window.setTimeout(function () {
      window.location.assign(link.href);
    }, WAIT);
  });

  /* Coming back with the browser's Back button restores the page as it was left, overlay included. */
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) close();
  });
})();
