/* ═══ 思维宫殿 · 本地存储（隐私模式下静默降级） ═══ */
(function (M) {
  M.store = {
    get: function (k, def) {
      try { var v = localStorage.getItem(k); return v == null ? def : v; } catch (e) { return def; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, v); } catch (e) { /* 隐私模式下忽略 */ }
    },
    getJSON: function (k, def) {
      try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; }
    },
    setJSON: function (k, o) {
      try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { /* 同上 */ }
    }
  };
})(window.MP = window.MP || {});