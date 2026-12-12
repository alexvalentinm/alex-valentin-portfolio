/* Anonymous visit tracker for alexandruvalentin.com. No cookies, nothing stored on the device. */
(function () {
  try { if (localStorage.getItem('av_ignore') === '1') { window.avTrack = function () {}; return; } } catch (e) {}
  if (!/alexandruvalentin\.com$/.test(location.hostname) && !/vercel\.app$/.test(location.hostname)) { window.avTrack = function () {}; return; }
  var s = Math.random().toString(36).slice(2, 10), t0 = Date.now(), maxSc = 0, cases = [], sent = false;
  var ua = navigator.userAgent;
  var dev = /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop';
  var br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other';
  var os = /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'macOS' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Other';
  var ref = ''; try { var r = document.referrer && new URL(document.referrer); if (r && r.hostname !== location.hostname) ref = r.hostname + r.pathname; } catch (e) {}
  var q = new URLSearchParams(location.search), utm = q.get('utm_source') || q.get('ref') || '';
  function send(o, beacon) {
    o.s = s; var body = JSON.stringify(o);
    if (beacon && navigator.sendBeacon) { navigator.sendBeacon('/api/t', new Blob([body], { type: 'text/plain' })); return; }
    fetch('/api/t', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }).catch(function () {});
  }
  window.avTrack = function (t, k) {
    if (t === 'case' && cases.indexOf(k) < 0) cases.push(k);
    send({ t: t, k: k });
  };
  send({ t: 'view', ref: ref, utm: utm, dev: dev, br: br, os: os, w: innerWidth });
  try { var m = location.hash.match(/^#work\/([\w-]+)/); if (m) { var pr = PROJECTS.find(function (x) { return x.id === m[1]; }); if (pr) window.avTrack('case', pr.name); } } catch (e) {}
  addEventListener('scroll', function () {
    var h = document.documentElement.scrollHeight - innerHeight; if (h > 0) maxSc = Math.max(maxSc, Math.round(scrollY / h * 100));
  }, { passive: true });
  function leave() { if (sent) return; sent = true; send({ t: 'leave', d: Math.round((Date.now() - t0) / 1000), sc: maxSc, cases: cases }, true); }
  addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave(); else sent = false; });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('#liBtn,#mailBtn,#cert,a[href*="linkedin.com"]');
    if (!a) return;
    window.avTrack('click', a.id === 'mailBtn' ? 'Copy e-mail' : a.id === 'cert' ? 'Certificate' : 'LinkedIn');
  }, true);
})();
