/* ═══ 思维宫殿 · 沉浸模式与功能球 ═══ */
(function (M) {
  var el = M.el;
  var dock = null, dockOrb = null, dockOpen = false, immHint = null, refs = {};

  function openDock(on) {
    dockOpen = !!on;
    if (dock) dock.classList.toggle('show', dockOpen);
    if (dockOrb) {
      dockOrb.classList.toggle('on', dockOpen);
      dockOrb.setAttribute('aria-expanded', dockOpen ? 'true' : 'false');
      dockOrb.title = dockOpen ? '收起功能球' : '功能球 · 点开工具栏';
    }
  }
  function sync() {
    if (!refs.vs || !M.atlas) return;
    refs.vs.value = M.state.view;
    refs.ls.value = M.atlas.P.layout;
  }
  function buildDock() {
    dock = el('div', 'idock');
    dock.setAttribute('role', 'toolbar');
    dock.setAttribute('aria-label', '沉浸模式工具栏');
    function sel(label, opts, get, set) {
      var s = el('select', '');
      s.title = label; s.setAttribute('aria-label', label);
      opts.forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; s.appendChild(op); });
      s.value = get();
      s.onchange = function () { set(s.value); openDock(false); };
      dock.appendChild(s);
      return s;
    }
    var vs = sel('视图', M.Views.list.map(function (d) { return [d.id, d.n]; }),
      function () { return M.state.view; }, function (v) { M.Router.set(v); });
    dock.appendChild(el('span', 'sep'));
    var ls = sel('布局', M.ATLAS_OPTIONS.layouts.map(function (l) { return [l.id, l.n]; }),
      function () { return M.atlas.P.layout; }, function (v) { M.HUD.setLayout(v); });
    dock.appendChild(el('span', 'sep'));
    var bRnd = el('button', '', M.il('dice', '随机外观'));
    bRnd.onclick = function () { var t = M.randomStyle(); M.toast('随机配方 · ' + t.n); openDock(false); };
    var bPng = el('button', '', M.il('image', '导出 PNG'));
    bPng.onclick = function () {
      if (M.state.view !== 'atlas') M.Router.set('atlas');
      setTimeout(function () { M.download('思维宫殿-星图.png', M.atlas.exportPNG()); }, 120);
      openDock(false);
    };
    var bFit = el('button', '', M.il('crosshair', '复位视角'));
    bFit.onclick = function () { M.atlas.reset(); openDock(false); };
    var bExit = el('button', 'on', M.il('collapse', '退出沉浸'));
    bExit.onclick = function () { M.Immersive.set(false); };
    dock.appendChild(bRnd); dock.appendChild(bPng); dock.appendChild(bFit); dock.appendChild(bExit);
    document.body.appendChild(dock);

    dockOrb = el('button', 'idock-orb', M.icon('sliders'));
    dockOrb.title = '功能球 · 点开工具栏';
    dockOrb.setAttribute('aria-label', '沉浸模式功能球');
    dockOrb.setAttribute('aria-expanded', 'false');
    dockOrb.onclick = function (e) { e.stopPropagation(); openDock(!dockOpen); M.Audio.blip(dockOpen ? 5 : 2, false); };
    document.body.appendChild(dockOrb);
    document.addEventListener('pointerdown', function (e) {
      if (dockOpen && !e.target.closest('.idock, .idock-orb')) openDock(false);
    });

    immHint = el('div', 'imm-hint', '沉浸模式 · 点底部功能球唤出工具 · F 或 ESC 退出');
    document.body.appendChild(immHint);
    refs = { vs: vs, ls: ls };
  }

  function set(on) {
    document.body.classList.toggle('immersive', on);
    var b = document.getElementById('imm');
    if (b) {
      b.classList.toggle('act', on);
      b.innerHTML = M.icon(on ? 'collapse' : 'expand');
      b.title = on ? '退出沉浸模式 · F' : '沉浸模式 · F';
      b.setAttribute('aria-label', b.title);
    }
    openDock(false);
    sync();
    if (on) {
      if (immHint) {
        immHint.classList.add('show');
        clearTimeout(immHint._t);
        immHint._t = setTimeout(function () { immHint.classList.remove('show'); }, 3200);
      }
      M.toast('沉浸模式 · 界面已退场，需要时点底部功能球');
    } else {
      if (immHint) immHint.classList.remove('show');
      M.toast('已退出沉浸模式');
    }
    M.emit('immersive:changed', !!on);
    M.Audio.sweep();
    setTimeout(function () {
      if (!M.atlas) return;
      M.atlas.resize();
      if (M.state.view === 'atlas') M.atlas.fit();
    }, 480);
  }

  M.Immersive = {
    init: buildDock,
    set: set,
    sync: sync,
    closeDock: function () { openDock(false); },
    openDock: openDock,
    isDockOpen: function () { return dockOpen; }
  };
})(window.MP = window.MP || {});