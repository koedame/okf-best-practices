// The search form. It looks through one file per language, built with the site, and sends nothing anywhere:
// the words typed stay in the browser. Without script the button that opens it stays hidden and the contents list is the way in.
(function () {
  // The same text with the same spelling on both sides: full-width and half-width forms match, case is ignored.
  function fold(text) { return String(text).normalize('NFKC').toLowerCase(); }

  // Counts a word in a text, up to five times: a page that repeats a word does not outrank one that has it in the title.
  function count(haystack, needle) {
    var n = 0;
    for (var at = haystack.indexOf(needle); at !== -1 && n < 5; at = haystack.indexOf(needle, at + needle.length)) n++;
    return n;
  }

  function prepare(pages) {
    return pages.map(function (page) {
      return { page: page, title: fold(page.title), description: fold(page.description), tags: fold(page.tags), body: fold(page.body) };
    });
  }

  // Every word of the query must be somewhere in the page. A word matches inside a longer text, so Japanese and Chinese,
  // which are written without spaces, are found by any part of a phrase.
  function rank(prepared, query) {
    var terms = fold(query).split(/\s+/).filter(function (t, i, all) { return t && all.indexOf(t) === i; });
    if (terms.length === 0) return [];
    var scored = [];
    prepared.forEach(function (p, order) {
      var score = 0;
      var all = terms.every(function (term) {
        var s = 5 * count(p.title, term) + 3 * count(p.description, term) + 3 * count(p.tags, term) + count(p.body, term);
        score += s;
        return s > 0;
      });
      if (all) scored.push({ page: p.page, score: score, order: order });
    });
    scored.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
    return scored.map(function (s) { return s.page; });
  }

  window.okfSearch = { fold: fold, prepare: prepare, rank: rank };

  var dialog = document.getElementById('search-dialog');
  var opener = document.querySelector('[data-search-open]');
  if (!dialog || !opener || typeof dialog.showModal !== 'function') return;

  var input = dialog.querySelector('input');
  var status = dialog.querySelector('[data-search-status]');
  var list = dialog.querySelector('[data-search-results]');
  var prepared = null;
  var loading = null;
  var timer;

  function plural(n) {
    var key = new Intl.PluralRules(document.documentElement.lang).select(n);
    var template = dialog.getAttribute('data-count-' + key) || dialog.getAttribute('data-count-other');
    return template.replace('{n}', n);
  }

  function load() {
    if (prepared) return Promise.resolve();
    if (!loading) {
      status.textContent = dialog.getAttribute('data-loading');
      loading = fetch(dialog.getAttribute('data-index'))
        .then(function (response) {
          if (!response.ok) throw new Error(String(response.status));
          return response.json();
        })
        .then(function (pages) { prepared = prepare(pages); })
        .catch(function () {
          loading = null;
          status.textContent = dialog.getAttribute('data-failed');
          throw new Error('index not loaded');
        });
    }
    return loading;
  }

  function show() {
    list.textContent = '';
    if (!prepared) return;
    if (input.value.trim() === '') { status.textContent = ''; return; }
    var found = rank(prepared, input.value);
    status.textContent = found.length === 0 ? dialog.getAttribute('data-none') : plural(found.length);
    found.forEach(function (page) {
      var item = document.createElement('li');
      var link = document.createElement('a');
      link.href = page.url;
      var title = document.createElement('span');
      title.className = 'result-title';
      title.textContent = page.title;
      link.appendChild(title);
      if (page.description) {
        var description = document.createElement('span');
        description.className = 'result-description';
        description.textContent = page.description;
        link.appendChild(description);
      }
      item.appendChild(link);
      list.appendChild(item);
    });
  }

  function open() {
    if (!dialog.open) dialog.showModal();
    input.select();
    load().then(show, function () {});
  }

  opener.hidden = false;
  opener.addEventListener('click', open);

  // "/" opens the search the way it does on most documentation sites, unless the reader is typing somewhere.
  document.addEventListener('keydown', function (event) {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || dialog.open) return;
    var target = event.target;
    if (target && (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName))) return;
    event.preventDefault();
    open();
  });

  input.addEventListener('input', function () {
    clearTimeout(timer);
    // The count is read out by screen readers, so it waits until the reader pauses.
    timer = setTimeout(function () { load().then(show, function () {}); }, 200);
  });

  // Escape closes the search. Down arrow goes from the box to the first result and moves along the list; Up arrow returns to the box. Enter in the box opens the best result.
  dialog.addEventListener('keydown', function (event) {
    // While a Japanese, Chinese or Korean word is being composed, Enter confirms the word and the arrows and Escape pick or cancel a
    // candidate; they belong to the input method, not to the search. Safari reports the Enter that confirms with isComposing already
    // false, but with keyCode 229.
    if (event.isComposing || event.keyCode === 229) return;
    var links = Array.prototype.slice.call(list.querySelectorAll('a'));
    var at = links.indexOf(document.activeElement);
    // The browser's own Escape would first clear a search box that has words in it; here one press closes the search.
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    } else if (event.key === 'ArrowDown' && links.length > 0) {
      event.preventDefault();
      links[Math.min(at + 1, links.length - 1)].focus();
    } else if (event.key === 'ArrowUp' && at >= 0) {
      event.preventDefault();
      (at === 0 ? input : links[at - 1]).focus();
    } else if (event.key === 'Enter' && document.activeElement === input) {
      clearTimeout(timer);
      if (prepared) show();
      var first = list.querySelector('a');
      if (first) window.location.assign(first.href);
    }
  });

  // A click on the dimmed area outside the box closes it.
  dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
  dialog.querySelector('[data-search-close]').addEventListener('click', function () { dialog.close(); });
})();
