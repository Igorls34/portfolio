(function () {
  'use strict';

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  function initFilter(input) {
    if (input.dataset.searchReady === '1') return;
    input.dataset.searchReady = '1';

    var targetSelector = input.getAttribute('data-search-target') || '';
    var target = targetSelector ? document.querySelector(targetSelector) : document;
    var countEl = document.querySelector(input.getAttribute('data-search-count') || '');
    var emptyEl = document.querySelector(input.getAttribute('data-search-empty') || '');
    var chipsEl = document.querySelector(input.getAttribute('data-category-target') || '');
    var labelPlural = countEl ? (countEl.getAttribute('data-label-plural') || 'itens') : 'itens';

    var activeCategory = 'all';

    function getItems() {
      return (target || document).querySelectorAll('[data-search-item]');
    }

    function buildChips() {
      if (!chipsEl) return;
      var cats = [];
      getItems().forEach(function (item) {
        var c = item.getAttribute('data-category') || '';
        if (c && cats.indexOf(c) === -1) cats.push(c);
      });

      if (cats.length < 2) {
        chipsEl.style.display = 'none';
        return;
      }
      chipsEl.style.display = '';

      chipsEl.innerHTML = '';
      var mk = function (label, value) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'cat-chip' + (activeCategory === value ? ' is-active' : '');
        b.textContent = label;
        b.addEventListener('click', function () {
          activeCategory = value;
          chipsEl.querySelectorAll('.cat-chip').forEach(function (x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          apply();
        });
        return b;
      };

      chipsEl.appendChild(mk('Todos', 'all'));
      cats.forEach(function (c) { chipsEl.appendChild(mk(c, c)); });
    }

    function apply() {
      var q = normalize(input.value);
      var items = getItems();
      var total = items.length;
      var visible = 0;

      items.forEach(function (item) {
        var hay = normalize(item.getAttribute('data-search') || item.textContent || '');
        var cat = item.getAttribute('data-category') || '';
        var matchSearch = !q || hay.indexOf(q) !== -1;
        var matchCat = activeCategory === 'all' || cat === activeCategory;
        var match = matchSearch && matchCat;
        item.style.display = match ? '' : 'none';
        if (match) visible++;
      });

      if (countEl) {
        if (!q && activeCategory === 'all') {
          countEl.textContent = total + ' ' + labelPlural;
        } else {
          countEl.textContent = visible + ' de ' + total + ' ' + labelPlural;
        }
      }
      if (emptyEl) {
        emptyEl.style.display = visible === 0 ? '' : 'none';
      }
    }

    buildChips();
    input.addEventListener('input', apply);
    input.addEventListener('search', apply);
    document.addEventListener('portfolio:rendered', function () {
      buildChips();
      apply();
    });
    apply();
  }

  function init() {
    document.querySelectorAll('[data-list-search]').forEach(initFilter);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
