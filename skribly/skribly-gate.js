/*
 * Opens Skribly with a transition: a plain click on a link marked data-skribly-gate lets the amber ground of
 * skribly.pl grow from the clicked place, sets the mark down block by block and then follows the link. Modified
 * clicks, keyboard shortcuts for a new tab, reduced motion and browsers without JavaScript follow the link at once.
 * Blog, CV and My station open the same way: data-gate holds the words of the overlay, and the overlay takes the
 * colours and the mark of the link that was clicked.
 * On the home page it also lets the Skribly band enter once when it comes into view, and leans its map and blocks
 * towards a mouse.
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

  function dress(veil, link) {
    var colours = window.getComputedStyle(link);
    ["ground", "lift", "ink", "accent"].forEach(function (name) {
      veil.style.setProperty("--skg-" + name, colours.getPropertyValue("--skg-" + name));
    });
    var mark = link.querySelector(".skg-mark").cloneNode(true);
    Array.prototype.forEach.call(mark.children, function (part, i) { part.style.setProperty("--i", i); });
    veil.querySelector(".skg-mark").replaceWith(mark);
    veil.querySelector("p").textContent = link.dataset.gate;
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[data-skribly-gate], a[data-gate]");
    if (!link || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (still() || link.getAttribute("aria-current") === "page") return;
    event.preventDefault();
    if (document.querySelector(".skg-veil")) return;
    var box = link.getBoundingClientRect();
    var veil = document.createElement("div");
    veil.className = "skg-veil";
    veil.setAttribute("role", "status");
    veil.style.setProperty("--skg-x", (event.clientX || box.left + box.width / 2) + "px");
    veil.style.setProperty("--skg-y", (event.clientY || box.top + box.height / 2) + "px");
    veil.innerHTML = '<div class="skg-veil__in">' + MARK + "<p>Opening Skribly</p></div>";
    if (link.dataset.gate) dress(veil, link);
    document.body.appendChild(veil);
    window.setTimeout(function () {
      window.location.assign(link.href);
    }, WAIT);
  });

  function still() {
    return (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("a11yp-motion")
    );
  }

  var band = document.querySelector(".skg-band");
  if (band && !still()) {
    if ("IntersectionObserver" in window && band.getBoundingClientRect().top >= window.innerHeight - 2) {
      band.classList.add("is-waiting");
      var seen = new IntersectionObserver(
        function (entries) {
          if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
          band.classList.remove("is-waiting");
          seen.disconnect();
        },
        { rootMargin: "0px 0px -22% 0px" }
      );
      seen.observe(band);
      /* A focus that arrives from the keyboard must never land on hidden links. */
      band.addEventListener("focusin", function () { band.classList.remove("is-waiting"); }, { once: true });
    }
    if (window.matchMedia("(hover: hover) and (min-width: 900px)").matches) {
      band.addEventListener("pointermove", function (event) {
        if (still()) return;
        var box = band.getBoundingClientRect();
        band.style.setProperty("--skg-px", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
        band.style.setProperty("--skg-py", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
      });
      band.addEventListener("pointerleave", function () {
        band.style.removeProperty("--skg-px");
        band.style.removeProperty("--skg-py");
      });
    }
  }

  /* Coming back with the browser's Back button restores the page as it was left, overlay included. */
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) close();
  });
})();
