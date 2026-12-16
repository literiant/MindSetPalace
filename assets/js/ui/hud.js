/* ═══ 思维宫殿 · 星图浮层（布局 / 着色 / 关系边 / 图例） ═══ */
(function (M) {
  var el = M.el, esc = M.esc;
  var hudOpen = false, hudBtn = null, hudPop = null;
  var refs = {};
  var OPT = M.ATLAS_OPTIONS;

  function edgeDesc(k) {
    var e = OPT.edges.filter(function (x) { return x.id === k; })[0];
    var n = k === 'dep' ? M.STATS.dep : k === 'co' ? M.STATS.co : M.STATS.cf;
    return e.d.replace('%N%', '共 ' + n + ' 条');
  }
  function edgeKind() {
    return M.atlas.P.showCf ? 'cf' : M.atlas.P.showCo ? 'co' : 'dep';
  }
  function setOpen(on) {
    hudOpen = !!on;
    if (hudPop) hudPop.classList.toggle('on', hudOpen);
    if (hudBtn) {
      hudBtn.classList.toggle('on', hudOpen);
      hudBtn.setAttribute('aria-expanded', hudOpen ? 'true' : 'false');
    }
  }
  function markFilter() {
    if (!hudBtn || !M.atlas) return;
    var all = M.LAYERS.every(function (L) { return M.atlas.filterLayers[L.id]; }) &&
      M.THREADS.every(function (T) { return M.atlas.filterThreads[T.id]; });
    hudBtn.classList.toggle('act', !all);
  }
  function updateLens() {
    var box = document.getElementById('lens');
    if (!box || !M.atlas) return;
    var P = M.atlas.P;
    var m = OPT.lens[P.colorBy] || OPT.lens.layer;
    var keys = {
      dim: M.DIMS.map(function (x) { return [x.hue, x.n]; }),
      bind: M.BINDS.map(function (x) { return [x.hue, x.n]; }),
      ind: OPT.indKeys,
      thread: M.THREADS.map(function (x) { return [x.hue, x.n]; })
    }[P.colorBy];
    var key = keys ? '<div class="key">' + keys.map(function (c) {
      return '<span><i style="background:' + c[0] + ';box-shadow:0 0 7px ' + c[0] + '"></i>' + esc(c[1]) + '</span>';
    }).join('') + '</div>' : '';
    box.innerHTML = '<div class="k">' + M.icon('filter') + '<span>' + m.k + '</span></div><div class="t">' + m.t + '</div><div class="d">' + m.d + '</div>' + key;
    var wrap = document.getElementById('hud-lens');
    if (wrap) wrap.classList.toggle('nokey', !keys);
  }
  function setLayout(v) {
    M.atlas.setLayout(v);
    M.HUD.syncControls();
    M.Audio.sweep();
  }
  function setColorBy(v) {
    M.atlas.P.colorBy = v;
    M.HUD.syncControls();
    M.Audio.blip(4, false);
  }
  function setEdgeKind(k) {
    M.atlas.P.showDep = (k === 'dep');
    M.atlas.P.showCo = (k === 'co');
    M.atlas.P.showCf = (k === 'cf');
    M.HUD.syncControls();
    M.Audio.blip(4, false);
  }
  function syncControls() {
    if (!M.atlas) return;
    if (refs.layoutSeg) {
      refs.layoutSeg.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('on', OPT.layouts[i].id === M.atlas.P.layout); });
      refs.colorSel.value = M.atlas.P.colorBy;
      if (refs.colorCur) refs.colorCur.textContent = (OPT.colors.filter(function (x) { return x.id === M.atlas.P.colorBy; })[0] || OPT.colors[0]).n;
      var ek = edgeKind();
      refs.edgeSeg.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('on', OPT.edges[i].id === ek); });
      refs.edgeNote.textContent = edgeDesc(ek);
    }
    if (M.Rail) M.Rail.sync();
    if (M.Immersive) M.Immersive.sync();
    updateLens();
  }
  function buildLegend() {
    var box = document.getElementById('legend');
    var tbox = document.getElementById('legend-t');
    box.innerHTML = ''; tbox.innerHTML = '';
    M.LAYERS.forEach(function (L) {
      var b = el('button', 'chip on', '<span class="dot" style="background:' + L.hue + ';color:' + L.hue + '"></span>' + L.code);
      b.title = L.n + ' · ' + M.NODES.filter(function (n) { return n.L === L.id; }).length + ' 概念';
      b.onclick = function () {
        M.atlas.filterLayers[L.id] = !M.atlas.filterLayers[L.id];
        b.classList.toggle('off', !M.atlas.filterLayers[L.id]);
        b.classList.toggle('on', M.atlas.filterLayers[L.id]);
        M.atlas.applyFilter(); markFilter(); M.Audio.blip(L.id, false);
      };
      box.appendChild(b);
    });
    M.THREADS.forEach(function (T) {
      var b = el('button', 'chip on', '<span class="dot" style="background:' + T.hue + ';color:' + T.hue + '"></span>' + esc(T.n));
      b.onclick = function () {
        M.atlas.filterThreads[T.id] = !M.atlas.filterThreads[T.id];
        b.classList.toggle('off', !M.atlas.filterThreads[T.id]);
        b.classList.toggle('on', !!M.atlas.filterThreads[T.id]);
        M.atlas.applyFilter(); markFilter();
      };
      tbox.appendChild(b);
    });
  }
  function syncLegend() {
    var box = document.getElementById('legend'), tbox = document.getElementById('legend-t');
    if (!box || !M.atlas) return;
    var chips = box.querySelectorAll('.chip');
    M.LAYERS.forEach(function (L, i) {
      if (!chips[i]) return;
      chips[i].classList.toggle('off', !M.atlas.filterLayers[L.id]);
      chips[i].classList.toggle('on', !!M.atlas.filterLayers[L.id]);
    });
    if (tbox) {
      var tchips = tbox.querySelectorAll('.chip');
      M.THREADS.forEach(function (T, i) {
        if (!tchips[i]) return;
        tchips[i].classList.toggle('off', !M.atlas.filterThreads[T.id]);
        tchips[i].classList.toggle('on', !!M.atlas.filterThreads[T.id]);
      });
    }
    markFilter();
  }
  function buildHud() {
    hudBtn = document.getElementById('hudbtn');
    hudPop = document.getElementById('hudpop');
    hudPop.innerHTML =
      '<div class="hud-head">' +
        '<span class="hud-title">' + M.icon('filter') + '<span>星图设置</span></span>' +
        '<div class="hud-tools">' +
          '<button class="hud-x" id="hudx" title="收起" aria-label="收起">' + M.icon('x') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="hud-sec"><div class="hud-lb">布局 · LAYOUT</div><div class="seg hud" id="hud-layout"></div></div>' +
      '<div class="hud-sec"><div class="hud-lb">关系边 · EDGES<span class="hud-tip">三选一，只显示一种免得线太乱</span></div><div class="seg hud" id="hud-edge"></div><div class="hud-note" id="edge-note"></div></div>' +
      '<div class="hud-sec"><div class="hud-lb"><span>层级 · LAYER</span><span class="hud-tip">点一下隐藏这一层</span>' +
        '<span class="hud-opts">' +
          '<button class="hud-opt" id="layAll" title="选中全部层级">' + M.il('check', '全选') + '</button>' +
          '<button class="hud-opt" id="layNone" title="隐藏全部层级">' + M.il('ban', '全不选') + '</button>' +
        '</span></div><div class="legend" id="legend"></div></div>' +
      '<div class="hud-sec"><div class="hud-lb"><span>主线 · THREAD</span><span class="hud-tip">点一下隐藏这条线</span>' +
        '<span class="hud-opts">' +
          '<button class="hud-opt" id="thrAll" title="选中全部主线">' + M.il('check', '全选') + '</button>' +
          '<button class="hud-opt" id="thrNone" title="隐藏全部主线">' + M.il('ban', '全不选') + '</button>' +
        '</span></div><div class="legend" id="legend-t"></div></div>' +
      '<details class="hud-adv" id="hud-adv">' +
        '<summary class="hud-adv-h">' + M.icon('droplet') + '<span>着色依据</span><span class="hud-adv-v" id="hud-color-cur"></span>' + M.icon('chevDown', 'cv') + '</summary>' +
        '<div class="hud-adv-b">' +
          '<select id="hud-color" aria-label="着色依据"></select>' +
          '<div class="lens-wrap" id="hud-lens"><div class="lens" id="lens"></div></div>' +
        '</div>' +
      '</details>' +
      '<div class="hud-foot">' +
        '<div class="statline" id="stats"></div>' +
        '<div class="hint hud-hint-d"><b>拖拽</b> 平移 · <b>滚轮</b> 缩放 · <b>点击</b> 卡片 · <b>双击</b> 聚焦</div>' +
        '<div class="hint hud-hint-t"><b>单指</b> 平移 · <b>双指</b> 缩放 · <b>轻点</b> 卡片</div>' +
      '</div>';
    hudBtn.innerHTML = M.icon('filter');
    hudBtn.title = '星图设置：布局、关系边、图例筛选';
    hudBtn.setAttribute('aria-label', hudBtn.title);
    hudBtn.onclick = function () { setOpen(!hudOpen); M.Audio.blip(hudOpen ? 5 : 2, false); };
    document.getElementById('hudx').onclick = function () { setOpen(false); };

    var seg = document.getElementById('hud-layout');
    OPT.layouts.forEach(function (o) {
      var b = el('button', '', o.n); b.title = o.d;
      b.onclick = function () { setLayout(o.id); };
      seg.appendChild(b);
    });
    refs.layoutSeg = seg;

    var cs = document.getElementById('hud-color');
    OPT.colors.forEach(function (o) { var op = el('option', '', o.n); op.value = o.id; cs.appendChild(op); });
    cs.onchange = function () { setColorBy(cs.value); };
    refs.colorSel = cs;
    refs.colorCur = document.getElementById('hud-color-cur');

    var eseg = document.getElementById('hud-edge');
    OPT.edges.forEach(function (o) {
      var b = el('button', '', o.n); b.title = edgeDesc(o.id);
      b.onclick = function () { setEdgeKind(o.id); };
      eseg.appendChild(b);
    });
    refs.edgeSeg = eseg;
    refs.edgeNote = document.getElementById('edge-note');

    function setAllLayers(on) {
      M.LAYERS.forEach(function (L) { M.atlas.filterLayers[L.id] = on; });
      M.atlas.applyFilter(); syncLegend(); M.Audio.blip(on ? 6 : 1, false);
    }
    function setAllThreads(on) {
      M.THREADS.forEach(function (T) { M.atlas.filterThreads[T.id] = on; });
      M.atlas.applyFilter(); syncLegend(); M.Audio.blip(on ? 6 : 1, false);
    }
    document.getElementById('layAll').onclick = function () { setAllLayers(true); };
    document.getElementById('layNone').onclick = function () { setAllLayers(false); };
    document.getElementById('thrAll').onclick = function () { setAllThreads(true); };
    document.getElementById('thrNone').onclick = function () { setAllThreads(false); };
    document.addEventListener('pointerdown', function (e) {
      if (hudOpen && !e.target.closest('.hud-pop, .hud-btn')) setOpen(false);
    });
  }
  /* 从层析 / 链路跳到星图并只看某一层 */
  function focusLayer(Lid, msg) {
    M.Router.set('atlas');
    M.atlas.setLayout('strata');
    syncControls();
    M.LAYERS.forEach(function (L) { M.atlas.filterLayers[L.id] = (L.id === Lid); });
    M.THREADS.forEach(function (T) { M.atlas.filterThreads[T.id] = true; });
    M.atlas.applyFilter(); syncLegend();
    if (msg) M.toast(msg);
  }

  M.HUD = {
    init: function () { buildHud(); buildLegend(); },
    close: function () { setOpen(false); },
    open: setOpen,
    isOpen: function () { return hudOpen; },
    syncControls: syncControls,
    syncLegend: syncLegend,
    setLayout: setLayout,
    focusLayer: focusLayer
  };
})(window.MP = window.MP || {});