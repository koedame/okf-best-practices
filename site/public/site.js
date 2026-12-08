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

  // The copy buttons are in the page hidden; they only appear when there is a clipboard to copy to.
  // Without script, the commands stay readable and can be selected by hand.
  if (navigator.clipboard && navigator.clipboard.writeText) {
    document.querySelectorAll('button[data-copy]').forEach(function (button) {
      var label = button.textContent;
      var timer;
      button.hidden = false;
      button.addEventListener('click', function () {
        navigator.clipboard.writeText(button.getAttribute('data-copy')).then(function () {
          button.textContent = button.getAttribute('data-copied');
          clearTimeout(timer);
          timer = setTimeout(function () { button.textContent = label; }, 2000);
        });
      });
    });
  }
})();
