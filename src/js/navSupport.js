/*
 * Navbar support entry: a heart button that opens a small panel with the
 * GitHub Sponsors and Buy Coffee links. It opens on hover (150 ms delay, only
 * on devices that really hover), on keyboard focus and on click or tap;
 * Esc, an outside click or moving focus away closes it.
 */
(function () {
  var hoverable = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : { matches: false };

  function init(root) {
    if (root.getAttribute('data-nsup-ready')) return;
    root.setAttribute('data-nsup-ready', '1');
    var button = root.querySelector('.nsup__btn');
    var panel = root.querySelector('.nsup__panel');
    var timer = null;
    var byHover = false;

    function isOpen() {
      return button.getAttribute('aria-expanded') === 'true';
    }

    function set(open, focusBack) {
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open;
      if (!open) byHover = false;
      if (!open && focusBack) button.focus();
    }

    button.addEventListener('click', function () {
      if (isOpen() && byHover) {
        byHover = false;
        return;
      }
      set(!isOpen());
    });
    button.addEventListener('focus', function () {
      if (button.matches(':focus-visible') && !isOpen()) set(true);
    });
    root.addEventListener('mouseenter', function () {
      if (!hoverable.matches) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!isOpen()) {
          set(true);
          byHover = true;
        }
      }, 150);
    });
    root.addEventListener('mouseleave', function () {
      if (!hoverable.matches) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (byHover && !root.contains(document.activeElement)) set(false);
      }, 150);
    });
    root.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) {
        event.stopPropagation();
        set(false, true);
      }
    });
    root.addEventListener('focusout', function (event) {
      if (event.relatedTarget && !root.contains(event.relatedTarget)) set(false);
    });
    document.addEventListener('click', function (event) {
      if (isOpen() && !root.contains(event.target)) set(false);
    });
  }

  function start() {
    var roots = document.querySelectorAll('[data-nsup]');
    for (var i = 0; i < roots.length; i++) init(roots[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
