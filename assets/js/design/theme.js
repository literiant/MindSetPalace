/* ═══ 思维宫殿 · 美术方向引擎 ═══
   把「高级感」拆成可命名、可调节的参数：中性场 / 发丝线 / 字号阶 / 留白节奏 /
   颗粒 / 暗角 / 辉光 / 阻尼。每个预设都是一种有名字的设计语言。 */
(function (M) {
  'use strict';


  var KEY = 'mp.style.v1';
  var DARK_KEY = 'mp.mode.dark.v1';
  var lastDark = null;
  var DEF = M.THEMES[0].v;
  M.style = Object.assign({}, DEF);
  M.styleId = 'cinema';

  function hex2rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  M.hex2rgb = hex2rgb;
  M.mix = function (a, b, t) {
    var x = hex2rgb(a), y = hex2rgb(b);
    return '#' + [0, 1, 2].map(function (i) {
      return ('0' + Math.round(x[i] + (y[i] - x[i]) * t).toString(16)).slice(-2);
    }).join('');
  };
  M.hair = function (a) {
    var s = M.style, base = s.mode === 'light' ? '20,19,26' : '244,241,234';
    return 'rgba(' + base + ',' + (a == null ? s.hair : a) + ')';
  };

  function rememberDark() {
    if (M.style.mode !== 'dark') return;
    lastDark = { id: M.styleId, v: Object.assign({}, M.style) };
    M.store.setJSON(DARK_KEY, lastDark);
  }
  M.applyStyle = function (silent) {
    var s = M.style, root = document.documentElement;
    rememberDark();
    root.setAttribute('data-theme', M.styleId);
    root.setAttribute('data-mode', s.mode);
    var set = function (k, v) { root.style.setProperty(k, v); };
    set('--field', s.field);
    set('--surface', s.surface);
    set('--overlay', s.overlay);
    set('--scrim', s.mode === 'light' ? 'rgba(244,241,234,.78)' : 'rgba(4,3,8,.78)');
    set('--ink', s.ink); set('--ink2', s.ink2); set('--ink3', s.ink3); set('--ink4', s.ink4);
    set('--acc', s.acc); set('--acc2', s.acc2);
    var rgb = hex2rgb(s.acc).join(',');
    set('--acc-rgb', rgb);
    set('--acc-soft', 'rgba(' + rgb + ',.14)');
    set('--acc-line', 'rgba(' + rgb + ',.42)');
    set('--hair', M.hair(s.hair));
    set('--hair2', M.hair(Math.min(.6, s.hair * 2.4)));
    set('--hair3', M.hair(Math.min(.8, s.hair * 4)));
    set('--r', s.r + 'px');
    set('--r2', Math.round(s.r * 1.6) + 'px');
    set('--ui', s.ui);
    set('--dens', s.dens);
    set('--chrome', s.chrome);
    set('--dur', s.dur);
    set('--grain', s.grain);
    set('--ok', s.mode === 'light' ? '#1E8E5A' : '#35E0A1');
    set('--warn', s.mode === 'light' ? '#9A6B10' : '#FFC24B');
    set('--danger', s.mode === 'light' ? '#C02718' : '#FF4D5E');
    set('--info', s.mode === 'light' ? '#1F6FB4' : '#2FB6FF');
    M.emit('style:changed', { silent: !!silent });
    if (!silent) M.saveStyle();
  };

  /* 黑白主题一键切换：切到浅色时暂存当前深色配方，再切回原样恢复 */
  M.toggleMode = function () {
    if (M.style.mode === 'light') {
      var snap = lastDark || M.store.getJSON(DARK_KEY, null);
      if (snap && snap.v && snap.v.field) {
        M.styleId = snap.id || 'custom';
        M.style = Object.assign({}, DEF, snap.v);
      } else {
        var d = M.THEMES.filter(function (x) { return x.v.mode !== 'light'; })[0] || M.THEMES[0];
        M.styleId = d.id; M.style = Object.assign({}, d.v);
      }
    } else {
      rememberDark();
      var g = M.THEMES.filter(function (x) { return x.v.mode === 'light'; })[0];
      if (!g) return M.style.mode;
      M.styleId = g.id; M.style = Object.assign({}, g.v);
    }
    M.applyStyle();
    return M.style.mode;
  };

  M.setTheme = function (id) {
    var t = M.THEMES.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    M.styleId = id;
    M.style = Object.assign({}, t.v);
    M.applyStyle();
    return t;
  };

  M.setKnob = function (k, v) {
    M.style[k] = v;
    M.applyStyle();
  };

  M.saveStyle = function () {
    M.store.setJSON(KEY, { id: M.styleId, v: M.style });
  };
  M.loadStyle = function () {
    var o = M.store.getJSON(KEY, null);
    if (!o || !o.v || !o.v.field) return false;
    M.styleId = o.id || 'custom';
    M.style = Object.assign({}, DEF, o.v);
    return true;
  };
  M.randomStyle = function () {
    var t = M.THEMES[Math.floor(Math.random() * M.THEMES.length)];
    M.style = Object.assign({}, t.v);
    var hue = Math.floor(Math.random() * 360);
    M.style.acc = hsl2hex(hue, t.v.mode === 'light' ? .62 : .82, t.v.mode === 'light' ? .38 : .62);
    M.style.acc2 = hsl2hex((hue + 150 + Math.random() * 60) % 360, .7, t.v.mode === 'light' ? .42 : .6);
    M.style.r = Math.round(Math.random() * 10);
    M.style.hair = +(0.05 + Math.random() * 0.16).toFixed(3);
    M.style.ui = +(0.92 + Math.random() * 0.28).toFixed(2);
    M.style.dens = +(0.82 + Math.random() * 0.6).toFixed(2);
    M.style.grain = +(Math.random() * 1.1).toFixed(2);
    M.style.vig = +(0.2 + Math.random() * 0.8).toFixed(2);
    M.styleId = 'custom';
    M.applyStyle();
    return t;
  };
  function hsl2hex(h, s, l) {
    var a = s * Math.min(l, 1 - l);
    var f = function (n) {
      var k = (n + h / 30) % 12;
      var c = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
      return ('0' + Math.round(c * 255).toString(16)).slice(-2);
    };
    return '#' + f(0) + f(8) + f(4);
  }
  M.hsl2hex = hsl2hex;
})(window.MP);