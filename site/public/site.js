// Small behaviours that need script. The page works without them.
(function () {
  // The language menu closes when the reader clicks elsewhere or presses Escape.
  document.addEventListener('click', function (event) {
    document.querySelectorAll('details.lang-menu[open]').forEach(function (menu) {
      if (!menu.contains(event.target)) menu.removeAttribute('open');
    });
  });
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('details.lang-menu[open]').forEach(function (menu) {
      menu.removeAttribute('open');
      menu.querySelector('summary').focus();
    });
  });

  // A table or code block wider than the page scrolls inside its box; make that box reachable by keyboard.
  function markScrollable() {
    document.querySelectorAll('.table-wrap, .prose pre').forEach(function (box) {
      if (box.scrollWidth > box.clientWidth + 1) box.setAttribute('tabindex', '0');
      else box.removeAttribute('tabindex');
    });
  }
  markScrollable();
  window.addEventListener('resize', markScrollable);
})();
