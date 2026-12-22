/*
 * Project cards in motion. Under a mouse or keyboard focus a card tilts towards the pointer, its picture opens from
 * the point of entry and, where the project has a recorded demo, the demo starts playing. On a touch screen the card
 * in the middle of the view opens by itself. The smaller "More projects" cards show a preview that follows the pointer.
 *
 * Pictures load only when a card is used. With reduced motion a card shows its still picture and nothing moves.
 * The look is in src/css/system.css, "project cards".
 */
(function () {
  var TILT = 7;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");
  var saveData = Boolean(navigator.connection && navigator.connection.saveData);

  function still() {
    return reduced.matches || document.documentElement.classList.contains("a11yp-motion");
  }

  function picture(src, className) {
    var img = new Image();
    img.className = className;
    img.alt = "";
    img.decoding = "async";
    img.src = src;
    return img;
  }

  function point(card, event) {
    var box = card.getBoundingClientRect();
    var x = event.clientX - box.left;
    var y = event.clientY - box.top;
    card.style.setProperty("--mx", x + "px");
    card.style.setProperty("--my", y + "px");
    if (still()) return;
    card.style.setProperty("--ry", ((x / box.width - 0.5) * TILT).toFixed(2) + "deg");
    card.style.setProperty("--rx", ((0.5 - y / box.height) * TILT).toFixed(2) + "deg");
  }

  function peek(card) {
    if (card.peek) return card.peek;
    var logo = card.querySelector(".portfolio__img");
    if (!logo || !logo.dataset.shot) return null;
    var frame = document.createElement("div");
    frame.className = "portfolio__peek";
    frame.setAttribute("aria-hidden", "true");
    var shot = picture(logo.dataset.shot, "portfolio__shot");
    var cue = document.createElement("span");
    cue.className = "portfolio__cue";
    cue.textContent = "Open project";
    frame.append(shot, cue);
    card.append(frame);
    card.peek = { frame: frame, shot: shot, demo: logo.dataset.demo };
    return card.peek;
  }

  function open(card, play) {
    var view = peek(card);
    card.wanted = true;
    if (!view) {
      card.classList.add("is-open");
      return;
    }
    var show = function () {
      if (!card.wanted) return;
      card.classList.add("is-open");
      if (!play || !view.demo || still() || saveData || view.film) return;
      var film = picture(view.demo, "portfolio__shot portfolio__shot--film");
      view.film = film;
      film.decode().then(
        function () {
          if (card.wanted && view.film === film) view.shot.after(film);
        },
        function () {
          view.film = null;
        }
      );
    };
    if (view.shot.complete) requestAnimationFrame(show);
    else view.shot.addEventListener("load", show, { once: true });
  }

  function close(card) {
    card.wanted = false;
    card.classList.remove("is-open");
    card.style.removeProperty("--rx");
    card.style.removeProperty("--ry");
    if (card.peek && card.peek.film) {
      card.peek.film.remove();
      card.peek.film = null;
    }
  }

  var cards = document.querySelectorAll(".portfolio__box");
  cards.forEach(function (card) {
    card.addEventListener("pointerenter", function (event) {
      if (event.pointerType === "touch") return;
      point(card, event);
      open(card, true);
    });
    card.addEventListener("pointermove", function (event) {
      if (event.pointerType !== "touch") point(card, event);
    });
    card.addEventListener("pointerleave", function (event) {
      if (event.pointerType !== "touch" && !card.querySelector(":focus-visible")) close(card);
    });
    card.addEventListener("focusin", function (event) {
      if (event.target.matches(":focus-visible")) open(card, false);
    });
    card.addEventListener("focusout", function (event) {
      if (!card.contains(event.relatedTarget) && !card.matches(":hover")) close(card);
    });
  });

  if (matchMedia("(hover: none)").matches && !saveData && "IntersectionObserver" in window) {
    var middle = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) open(entry.target, false);
          else close(entry.target);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    cards.forEach(function (card) {
      middle.observe(card);
    });
  }

  var grid = document.querySelector(".more__grid");
  if (!grid || !matchMedia("(hover: hover)").matches) return;
  var float = document.createElement("div");
  float.className = "more__float";
  float.setAttribute("aria-hidden", "true");
  document.body.append(float);
  var shown = null;

  function follow(event) {
    var right = event.clientX + 28 + float.offsetWidth > document.documentElement.clientWidth;
    var x = right ? event.clientX - 28 - float.offsetWidth : event.clientX + 28;
    var y = Math.max(12, Math.min(event.clientY - float.offsetHeight - 20, innerHeight - float.offsetHeight - 12));
    float.style.setProperty("--x", Math.round(x) + "px");
    float.style.setProperty("--y", Math.round(y) + "px");
  }

  function hide() {
    shown = null;
    float.classList.remove("is-open");
  }

  grid.querySelectorAll(".more__card").forEach(function (card) {
    card.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      point(card, event);
      if (event.target.closest(".more__actions") || !card.dataset.shot) {
        hide();
        return;
      }
      follow(event);
      if (shown === card) return;
      shown = card;
      var img = picture(card.dataset.shot, "more__shot");
      img.decode().then(
        function () {
          if (shown !== card) return;
          float.replaceChildren(img);
          float.classList.add("is-open");
        },
        function () {}
      );
    });
    card.addEventListener("pointerleave", hide);
  });
  addEventListener("scroll", hide, { passive: true });
})();
