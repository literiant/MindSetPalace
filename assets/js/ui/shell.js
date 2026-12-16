/* ═══ 思维宫殿 · 界面显隐（控制台 / 星图浮层） ═══ */
(function (M) {
  var UIKEY = 'mp.ui.v2';

  function load() {
    var o = M.store.getJSON(UIKEY, null);
    if (o) Object.keys(M.ui).forEach(function (k) { if (typeof o[k] === 'boolean') M.ui[k] = o[k]; });
  }
  function save() { M.store.setJSON(UIKEY, M.ui); }
  function apply() {
    var b = document.body;
    b.classList.toggle('rail-closed', !M.ui.rail);
    b.classList.toggle('no-hud', !M.ui.hud);
    var t = document.getElementById('railtoggle');
    if (t) {
      t.classList.toggle('act', M.ui.rail);
      t.title = M.ui.rail ? '收起控制台 · C' : '打开控制台 · C';
      t.setAttribute('aria-label', t.title);
      t.setAttribute('aria-expanded', M.ui.rail ? 'true' : 'false');
    }
    M.emit('ui:changed', M.ui);
  }
  function set(k, v) {
    M.ui[k] = v; save(); apply();
    if (k === 'rail') setTimeout(function () {
      if (M.atlas) { M.atlas.resize(); if (M.state.view === 'atlas') M.atlas.fit(); }
    }, 480);
  }
  M.Shell = {
    init: function () { load(); apply(); },
    apply: apply,
    set: set,
    toggle: function (k) { set(k, !M.ui[k]); }
  };
})(window.MP = window.MP || {});