// Starts the public CMS preview (/cms-preview/): installs the service worker that plays Sanity (sw.js), stands in
// for the Studio's live WebSocket, shows the "preview" note, and only then loads the Studio itself.
// Built into /cms-preview/boot.js by scripts/build-cms-preview.mjs; the Studio's own scripts are listed in this
// tag's data-studio attribute.
(function () {
  var me = document.currentScript;
  var scripts = JSON.parse(me.getAttribute('data-studio') || '[]');
  var SCOPE = me.getAttribute('data-scope') || '/cms-preview/';
  var FAKE_HOST = /(^|\.)cms-preview\.invalid$/;

  /* The Studio's live connection (presence, "connected"): JSON-RPC with a ♥ heartbeat; every call succeeds. */
  var RealSocket = window.WebSocket;
  function PreviewSocket(url) {
    var t = new EventTarget();
    var s = this;
    s.url = String(url);
    s.readyState = 0;
    s.protocol = '';
    s.extensions = '';
    s.binaryType = 'blob';
    s.bufferedAmount = 0;
    s.addEventListener = t.addEventListener.bind(t);
    s.removeEventListener = t.removeEventListener.bind(t);
    s.dispatchEvent = t.dispatchEvent.bind(t);
    function fire(type, init) {
      var ev = type === 'message' ? new MessageEvent('message', init) : type === 'close' ? new CloseEvent('close', init) : new Event(type);
      t.dispatchEvent(ev);
      if (typeof s['on' + type] === 'function') s['on' + type](ev);
    }
    function message(data) {
      if (s.readyState === 1) fire('message', { data: data });
    }
    var beat = setInterval(function () { message('\u2665'); }, 10000);
    setTimeout(function () {
      s.readyState = 1;
      fire('open');
      message('\u2665');
    }, 0);
    s.send = function (raw) {
      var msg;
      try { msg = JSON.parse(String(raw)); } catch (e) { return; }
      if (!msg || msg.id === undefined) return;
      var result = /_subscribe$/.test(msg.method) ? Math.random().toString(16).slice(2) : /presence|rollCall/i.test(msg.method) ? [] : true;
      setTimeout(function () { message(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: result })); }, 0);
    };
    s.close = function (code) {
      if (s.readyState >= 2) return;
      s.readyState = 3;
      clearInterval(beat);
      setTimeout(function () { fire('close', { code: code || 1000, wasClean: true }); }, 0);
    };
  }
  function WebSocketShim(url, protocols) {
    var host = '';
    try { host = new URL(url, location.href).hostname; } catch (e) {}
    return FAKE_HOST.test(host) ? new PreviewSocket(url) : protocols === undefined ? new RealSocket(url) : new RealSocket(url, protocols);
  }
  ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'].forEach(function (k, i) {
    WebSocketShim[k] = i;
    PreviewSocket.prototype[k] = i;
  });
  WebSocketShim.prototype = RealSocket.prototype;
  window.WebSocket = WebSocketShim;

  /* The note in the corner: this is a preview, nothing reaches the website; and a way to start over. */
  var css = '.cmsp{position:fixed;left:12px;bottom:12px;z-index:2147483000;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);padding:8px 10px 8px 14px;border-radius:999px;background:#06274a;color:#fff;font:500 12.5px/1.3 "Instrument Sans",system-ui,sans-serif;box-shadow:0 8px 24px -8px rgb(4 26 51/.5)}' +
    '.cmsp b{color:#7fd3f4;font-weight:600;letter-spacing:.04em;text-transform:uppercase;font-size:11px}' +
    '.cmsp button{all:unset;cursor:pointer;padding:4px 10px;border-radius:999px;background:rgb(255 255 255/.12);font-weight:600}' +
    '.cmsp button:hover{background:rgb(255 255 255/.2)}.cmsp button:focus-visible{outline:2px solid #00a4e4;outline-offset:1px}' +
    '.cmsp-x{padding:4px 8px!important}@media (max-width:640px){.cmsp span{display:none}}';
  function note() {
    if (sessionStorage.getItem('cmsp-hide')) return;
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    var n = document.createElement('div');
    n.className = 'cmsp';
    n.setAttribute('role', 'note');
    n.innerHTML = '<b>Preview</b><span>A sample of HCRM\u2019s CMS. Changes stay in this browser and never reach the website.</span><button type="button" class="cmsp-r">Reset</button><button type="button" class="cmsp-x" aria-label="Hide this note">\u00d7</button>';
    n.querySelector('.cmsp-r').onclick = function () {
      fetch(SCOPE + '__reset', { method: 'POST' }).then(function () { location.reload(); });
    };
    n.querySelector('.cmsp-x').onclick = function () {
      sessionStorage.setItem('cmsp-hide', '1');
      n.remove();
    };
    document.body.appendChild(n);
  }

  function fail(text) {
    document.body.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center;background:#041a33;font:16px/1.55 system-ui,sans-serif;padding:24px"><div style="max-width:440px;background:#fff;border-radius:12px;padding:32px;border-top:3px solid #00a4e4"><h1 style="font-size:20px;margin:0 0 10px;color:#0b1b2b">The CMS preview can\u2019t start here</h1><p style="margin:0;color:#3a4a5c">' + text + '</p></div></div>';
  }

  var started = false;
  function startStudio() {
    if (started) return;
    started = true;
    // Only start once the service worker answers (right after a new deploy takes over it may not yet): otherwise
    // reload, once, and it will.
    fetch(SCOPE + '__ping', { cache: 'no-store' })
      .then(function (r) { if (!r.ok || !r.headers.get('x-cms-preview')) throw new Error('no worker'); })
      .then(function () {
        sessionStorage.removeItem('cms-preview-retry');
        note();
        scripts.forEach(function (src) {
          var s = document.createElement('script');
          s.type = 'module';
          s.src = src;
          document.body.appendChild(s);
        });
      })
      .catch(function () {
        if (sessionStorage.getItem('cms-preview-retry')) return fail('The preview couldn\u2019t start. Try reloading the page.');
        sessionStorage.setItem('cms-preview-retry', '1');
        location.reload();
      });
  }

  if (!('serviceWorker' in navigator)) return fail('This browser has service workers turned off (some private windows do). Open the preview in a regular Chrome, Edge, Safari or Firefox window.');
  var sw = navigator.serviceWorker;
  sw.register(SCOPE + 'sw.js', { scope: SCOPE, updateViaCache: 'none' })
    .then(function () { return sw.ready; })
    .then(function (reg) {
      // A newer preview (a new deploy) can't take over while this page is open: the Studio keeps the old worker busy.
      // Step out to /cms-preview-update/, which comes back here once the new one is active. Edits are kept (they're
      // in the Cache API). The update can already be installing, or installed, by the time this runs.
      var moving = false;
      function moveOn() {
        if (moving || !sw.controller) return;
        moving = true;
        location.replace('/cms-preview-update/#' + encodeURIComponent(location.pathname + location.search));
      }
      function watch(w) {
        if (w) w.addEventListener('statechange', function () { if (w.state === 'installed') moveOn(); });
      }
      if (reg.waiting) moveOn();
      watch(reg.installing);
      reg.addEventListener('updatefound', function () { watch(reg.installing); });
      // look for a new deploy now and then while the preview stays open
      setInterval(function () { reg.update().catch(function () {}); }, 10 * 60 * 1000);
      sw.addEventListener('controllerchange', function () {
        if (started) location.reload();
        else startStudio();
      });
      if (sw.controller) return startStudio();
      reg.active.postMessage('claim');
    })
    .catch(function () { fail('The preview needs to install a small helper in your browser and couldn\u2019t. Try reloading the page.'); });
})();
