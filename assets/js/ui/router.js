/* ═══ 思维宫殿 · 视图路由 ═══ */
(function (M) {
  var built = {};
  M.Router = {
    buildNav: function () {
      var nav = document.querySelector('.nav');
      if (!nav) return;
      nav.innerHTML = '';
      M.Views.list.forEach(function (def) {
        var b = M.el('button', 'tab');
        b.type = 'button'; b.setAttribute('role', 'tab');
        b.dataset.view = def.id;
        b.setAttribute('aria-selected', M.state.view === def.id ? 'true' : 'false');
        b.insertAdjacentHTML('afterbegin', M.icon(def.icon));
        b.appendChild(document.createTextNode(def.n));
        if (def.en) b.insertAdjacentHTML('beforeend', '<span class="en">' + def.en + '</span>');
        b.onclick = function () { M.Router.set(def.id); };
        nav.appendChild(b);
      });
    },
    set: function (v, params) {
      if (!M.Views.map[v]) return;
      if (M.state.view === v) {
        if (params) this.show(v, params);
        return;
      }
      M.emit('view:leave', M.state.view);
      M.state.view = v;
      document.querySelectorAll('.tab').forEach(function (t) { t.setAttribute('aria-selected', t.dataset.view === v ? 'true' : 'false'); });
      document.querySelectorAll('.view').forEach(function (s) { s.classList.toggle('on', s.id === 'view-' + v); });
      if (v !== 'atlas' && !built[v]) {
        M.Views.ensure(v, document.getElementById('view-' + v));
        built[v] = true;
      }
      if (M.atlas) {
        M.atlas.visible = (v === 'atlas');
        if (v === 'atlas') { M.atlas.resize(); M.atlas.start(); }
      }
      if (v !== 'atlas') {
        if (M.HUD) M.HUD.close();
      }
      if (M.Immersive) M.Immersive.closeDock();
      M.Audio.sweep();
      if (M.Immersive) M.Immersive.sync();
      var hint = document.getElementById('railhint');
      if (hint) hint.style.display = v === 'atlas' ? 'none' : 'flex';
      if (params) this.show(v, params);
    },
    show: function (v, params) {
      var api = M.Views.api(v);
      if (api && api.onShow) api.onShow(params);
    }
  };
})(window.MP = window.MP || {});