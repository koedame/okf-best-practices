// Applies the saved or preferred colour theme before the page paints, and wires the toggle button.
(function () {
  var KEY = 'okfbp-theme';
  var root = document.documentElement;

  function saved() {
    try {
      var value = localStorage.getItem(KEY);
      if (value === 'dark' || value === 'light') return value;
    } catch (error) { /* storage can be blocked; fall back to the system setting */ }
    return null;
  }

  function current() {
    return saved() || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  }

  function apply(theme) {
    root.classList.toggle('dark', theme === 'dark');
    var button = document.querySelector('[data-theme-toggle]');
    if (button) button.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  }

  apply(current());

  document.addEventListener('DOMContentLoaded', function () {
    apply(current());
    var button = document.querySelector('[data-theme-toggle]');
    if (!button) return;
    button.addEventListener('click', function () {
      var next = root.classList.contains('dark') ? 'light' : 'dark';
      try { localStorage.setItem(KEY, next); } catch (error) { /* keep the choice for this visit only */ }
      apply(next);
    });
  });
})();
