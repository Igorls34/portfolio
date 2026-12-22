(function () {
  'use strict';
  var STORAGE_KEY = 'portfolio_theme';
  function getPreferred() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }
  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) {}
    updateButtons(theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f8fc' : '#050505');
  }
  function updateButtons(theme) {
    var isLight = theme === 'light';
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      btn.setAttribute('aria-label', isLight ? 'Ativar modo escuro' : 'Ativar modo claro');
      btn.setAttribute('title', isLight ? 'Modo escuro' : 'Modo claro');
      var icon = btn.querySelector('i');
      if (icon) icon.className = isLight ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
      var label = btn.querySelector('[data-theme-label]');
      if (label) label.textContent = isLight ? 'Escuro' : 'Claro';
    });
  }
  function toggle() {
    var current = document.documentElement.getAttribute('data-theme') || getPreferred();
    apply(current === 'light' ? 'dark' : 'light');
  }
  function init() {
    var theme = document.documentElement.getAttribute('data-theme') || getPreferred();
    apply(theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      if (btn.dataset.themeBound) return;
      btn.dataset.themeBound = '1';
      btn.addEventListener('click', toggle);
    });
  }
  // expose for dynamic cases
  window.PortfolioTheme = { apply: apply, toggle: toggle, init: init };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
