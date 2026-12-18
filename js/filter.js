// filter.js — filters the Design inspiration styles on projects.html.
// Without JS, all 9 styles simply show.

(function () {
  'use strict';

  var buttons = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('#stylesGrid .proj');
  var count = document.getElementById('filterCount');
  var empty = document.getElementById('filterEmpty');
  if (!buttons.length || !cards.length) return;

  function labelFor(filter) {
    if (filter === 'all') return 'all';
    var btn = document.querySelector('.filter-btn[data-filter="' + filter + '"]');
    return btn ? btn.textContent.trim().toLowerCase() : filter;
  }

  function apply(filter) {
    var shown = 0;
    cards.forEach(function (card) {
      var match = filter === 'all' || card.getAttribute('data-category') === filter;
      card.hidden = !match;
      if (match) {
        shown += 1;
        // A card shown by the filter must never stay hidden behind
        // the scroll-reveal animation state.
        card.classList.add('is-visible');
        card.classList.add('reveal-done');
        card.classList.remove('reveal-armed');
      }
    });
    buttons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-filter') === filter ? 'true' : 'false');
    });
    if (count) {
      count.textContent = filter === 'all'
        ? 'Showing all ' + cards.length + ' styles'
        : 'Showing ' + shown + ' of ' + cards.length + ' styles — ' + labelFor(filter);
    }
    if (empty) empty.hidden = shown !== 0;
  }

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      apply(btn.getAttribute('data-filter'));
    });
  });
})();
