// /cms-preview-update/: where the preview steps out to while a newly deployed version takes over (boot.js sends it
// here). Outside the preview's scope, the old service worker has no page to serve and goes idle, so the new one can
// activate; then this goes back to where the editor was. Edits are kept: they're in the Cache API.
(function () {
  var back = '/cms-preview/';
  try {
    var b = decodeURIComponent(location.hash.slice(1));
    if (/^\/cms-preview\/[^\s]*$/.test(b) && b.indexOf('//') === -1) back = b;
  } catch (e) {}
  var started = Date.now();
  function check() {
    if (!('serviceWorker' in navigator) || Date.now() - started > 120000) return location.replace(back);
    navigator.serviceWorker.getRegistration('/cms-preview/').then(function (reg) {
      if (!reg || (!reg.waiting && !reg.installing && (!reg.active || reg.active.state === 'activated'))) return location.replace(back);
      setTimeout(check, 1000);
    }, function () { location.replace(back); });
  }
  setTimeout(check, 500);
})();
