(function () {
  var saved = null;
  try { saved = localStorage.getItem('ml-lang'); } catch (e) {}
  var lang = saved || ((navigator.language || 'de').toLowerCase().indexOf('de') === 0 ? 'de' : 'en');
  function apply(l) {
    document.documentElement.lang = l;
    document.querySelectorAll('[data-de]').forEach(function (el) {
      el.textContent = el.getAttribute('data-' + l);
    });
    var b = document.getElementById('langBtn');
    if (b) b.textContent = l === 'de' ? 'EN' : 'DE';
    document.querySelectorAll('[data-show]').forEach(function (el) {
      el.hidden = el.getAttribute('data-show') !== l;
    });
  }
  apply(lang);
  var btn = document.getElementById('langBtn');
  if (btn) btn.addEventListener('click', function () {
    lang = lang === 'de' ? 'en' : 'de';
    try { localStorage.setItem('ml-lang', lang); } catch (e) {}
    apply(lang);
  });
})();
