/*
 * The way in and the way out of the site, in the lines of the DO mark. On the first page of a visit the mark is drawn in
 * one line, its dot lands, and the page opens from the dot; it takes 1.2 s and happens once in a browser tab. Every
 * later change of page is a short form of the same: the page closes into the dot, and the next one opens out of it. A
 * link to another site of the family closes the page into the mark at the full length.
 *
 * The next page is fetched as soon as the pointer or the focus reaches its link, so the change waits for nothing. In an
 * app that changes its pages itself (data-app on the script) the click is held back, played, and then given to the app.
 *
 * Loaded in the head without defer, because the veil has to be there before the first paint. The page is laid out and
 * painted underneath at once, so the veil does not hold back its loading, and the first key, touch, click or turn of the
 * wheel takes it away. Reduced motion, the Back button, an address with an anchor and a browser without storage or
 * JavaScript get the page straight away. The same file serves dawidolko.pl and olkodawid.dawidolko.pl.
 */
(function () {
  "use strict";
  var root = document.documentElement;
  var LEAVE = 620;
  var TURN = 340;
  var app = !!(document.currentScript && document.currentScript.hasAttribute("data-app"));
  var passing = false;
  var CSS =
    '@property --do-r{syntax:"<length>";inherits:true;initial-value:0px}@property --do-rim{syntax:"<length>";inherits:true;initial-value:0px}' +
    ".do-veil{--do-w:clamp(132px,22vw,230px);--do-at:calc(50% + var(--do-w)*.2075) 50%;position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;" +
    "background:radial-gradient(circle at var(--do-at),#d97bf7 var(--do-r),#a800d1 calc(var(--do-r) + var(--do-rim)),#0e0d10 calc(var(--do-r) + var(--do-rim) + 1px));" +
    "-webkit-mask:radial-gradient(circle at var(--do-at),transparent var(--do-r),#000 calc(var(--do-r) + 1px));mask:radial-gradient(circle at var(--do-at),transparent var(--do-r),#000 calc(var(--do-r) + 1px))}" +
    ".do-veil svg{display:block;width:var(--do-w);height:auto;overflow:visible}" +
    ".do-veil path{fill:none;stroke:#f4f1f7;stroke-width:10;stroke-linejoin:round;stroke-dasharray:100;animation:do-line .62s cubic-bezier(.6,0,.25,1) both}" +
    ".do-veil circle{fill:#d97bf7;transform-origin:80px 50px;animation:do-dot .3s .46s cubic-bezier(.2,.9,.3,1.5) both}" +
    ".do-veil.is-in{animation:do-open .46s .76s cubic-bezier(.55,0,.35,1) forwards}.do-veil.is-in svg{animation:do-fade .2s .78s linear forwards}" +
    ".do-veil.is-out{animation:do-shut .4s cubic-bezier(.5,0,.2,1) both}.do-veil.is-out path{animation-duration:.42s;animation-delay:.14s}.do-veil.is-out circle{animation-delay:.36s;animation-duration:.22s}" +
    ".do-veil.is-shut{animation:do-shut .3s cubic-bezier(.45,0,.2,1) both}.do-veil.is-shut path{animation-duration:.26s;animation-delay:.06s}.do-veil.is-shut circle{animation-delay:.2s;animation-duration:.14s}" +
    ".do-veil.is-next{animation:do-open .42s .08s cubic-bezier(.5,0,.3,1) forwards}.do-veil.is-next svg{animation:do-fade .14s .08s linear forwards}.do-veil.is-next path,.do-veil.is-next circle{animation:none}" +
    "@keyframes do-line{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}@keyframes do-dot{from{transform:scale(0)}to{transform:none}}@keyframes do-fade{to{opacity:0}}" +
    "@keyframes do-open{from{--do-r:0px;--do-rim:0px}30%{--do-rim:3vmax}to{--do-r:120vmax;--do-rim:3vmax}}" +
    "@keyframes do-shut{from{--do-r:120vmax;--do-rim:3vmax}70%{--do-rim:3vmax}to{--do-r:0px;--do-rim:0px}}";
  var MARK =
    '<svg viewBox="5 19 106 62" focusable="false"><path pathLength="100" d="M10 50V24H28A26 26 0 0 1 54 50A26 26 0 0 0 106 50A26 26 0 0 0 54 50A26 26 0 0 1 28 76H10Z"/><circle cx="80" cy="50" r="7"/></svg>';
  var veil;

  function still() {
    var stopped = false;
    try {
      stopped = /"on":\[[^\]]*"motion"/.test(window.localStorage.getItem("a11y-panel") || "");
    } catch (error) {
      stopped = false;
    }
    return !!stopped || window.matchMedia("(prefers-reduced-motion: reduce)").matches || root.classList.contains("a11yp-motion") || !(window.CSS && window.CSS.registerProperty);
  }

  function clear() {
    if (veil) veil.remove();
    veil = null;
  }

  function show(way) {
    if (!document.getElementById("do-veil-style")) {
      var style = document.createElement("style");
      style.id = "do-veil-style";
      style.textContent = CSS;
      document.head.appendChild(style);
    }
    veil = document.createElement("div");
    veil.className = "do-veil " + way;
    veil.setAttribute("aria-hidden", "true");
    veil.innerHTML = MARK;
    root.appendChild(veil);
  }

  function open(way) {
    show(way);
    var mine = veil;
    mine.addEventListener("animationend", function (event) {
      if (event.animationName === "do-open" && veil === mine) clear();
    });
    window.setTimeout(function () {
      if (veil === mine) clear();
    }, 2600);
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (name) {
      window.addEventListener(name, function () {
        if (veil === mine) clear();
      }, { once: true, passive: true, capture: true });
    });
  }

  /* What this page starts with: the whole drawing, the short opening after a change of page, or nothing. */
  function start() {
    var first;
    var turned;
    try {
      first = !window.sessionStorage.getItem("do-intro");
      turned = Date.now() - Number(window.sessionStorage.getItem("do-turn") || 0) < 8000;
      window.sessionStorage.setItem("do-intro", "1");
      window.sessionStorage.removeItem("do-turn");
    } catch (error) {
      return "";
    }
    var entry = window.performance.getEntriesByType("navigation")[0];
    if (entry && entry.type !== "navigate") return "";
    if (turned) return "is-next";
    return first && !window.location.hash ? "is-in" : "";
  }

  var way = start();
  if (way && !still()) open(way);

  function linkOf(event) {
    return event.target.closest && event.target.closest("a[href]");
  }

  function plain(event, link) {
    if (!link || event.defaultPrevented || event.button !== 0 || link.hasAttribute("download") || /\.(pdf|zip|webp|jpe?g|png|xml|txt)$/i.test(link.pathname)) return false;
    return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (link.target && link.target !== "_self"));
  }

  function inside(link) {
    return link.origin === window.location.origin && link.pathname + link.search !== window.location.pathname + window.location.search;
  }

  function turn(link) {
    if (veil) clear();
    show("is-shut");
    window.setTimeout(function () {
      if (!app) {
        try {
          window.sessionStorage.setItem("do-turn", String(Date.now()));
        } catch (error) {
          /* Without storage the next page simply opens at once. */
        }
        window.location.assign(link.href);
        window.setTimeout(clear, 6000);
        return;
      }
      passing = true;
      link.click();
      passing = false;
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          clear();
          open("is-next");
        });
      });
    }, TURN);
  }

  if (app) {
    window.addEventListener("click", function (event) {
      var link = linkOf(event);
      if (passing || !plain(event, link) || !inside(link) || link.hasAttribute("data-gate") || link.hasAttribute("data-skribly-gate") || still()) return;
      event.preventDefault();
      event.stopPropagation();
      if (!veil || !veil.classList.contains("is-shut")) turn(link);
    }, true);
  }

  /* On window, so that a page's own way of opening a link has had its turn and marked the click as handled. */
  window.addEventListener("click", function (event) {
    var link = linkOf(event);
    if (passing || !plain(event, link) || still()) return;
    if (link.origin === window.location.origin) {
      if (app || !inside(link)) return;
      event.preventDefault();
      if (!veil || !veil.classList.contains("is-shut")) turn(link);
      return;
    }
    if (!/(^|\.)(dawidolko|skribly)\.pl$/.test(link.hostname)) return;
    event.preventDefault();
    if (veil) return;
    show("is-out");
    window.setTimeout(function () {
      window.location.assign(link.href);
    }, LEAVE);
    window.setTimeout(clear, 6000);
  });

  var fetched = {};
  function fetchNext(event) {
    var link = linkOf(event);
    if (app || !link || !inside(link) || fetched[link.pathname] || link.hasAttribute("download") || /\.(?!html$)\w+$/.test(link.pathname)) return;
    if (navigator.connection && navigator.connection.saveData) return;
    fetched[link.pathname] = true;
    var hint = document.createElement("link");
    hint.rel = "prefetch";
    hint.href = link.pathname + link.search;
    document.head.appendChild(hint);
  }
  ["pointerover", "focusin", "touchstart"].forEach(function (name) {
    document.addEventListener(name, fetchNext, { passive: true });
  });

  /* The Back button restores the page as it was left, veil included. */
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) clear();
  });
})();
