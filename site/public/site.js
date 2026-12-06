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
})();
