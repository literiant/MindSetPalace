/* ═══ 思维宫殿 · 控制台（星图力学 / 渲染 / 显示微调） ═══ */
(function (M) {
  var el = M.el;
  var ctlRefs = {};
  var SLIDERS = ['repulsion', 'linkDist', 'speed', 'nodeScale', 'glow', 'depth', 'dust', 'edgeAlpha', 'curve', 'labels'];
  var TGLIC = { grid: 'grid', drift: 'rotate', focus: 'crosshair' };

  function grpHead(no, ic, name) {
    return '<h3><span class="no">' + no + '</span>' + M.icon(ic) + name + '</h3>';
  }
  function slider(grp, key, label, min, max, step, fmt) {
    var c = el('div', 'ctl');
    c.innerHTML = '<div class="lbl"><b>' + label + '</b><span class="val"></span></div>';
    var r = el('input', ''); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = M.atlas.P[key];
    var v = c.querySelector('.val');
    function show() { v.textContent = fmt ? fmt(+r.value) : (+r.value).toFixed(2); M.paintRange(r); }
    r.oninput = function () { M.atlas.P[key] = +r.value; show(); };
    show(); c.appendChild(r); grp.appendChild(c);
    return r;
  }
  function toggle(grp, key, label) {
    var t = el('div', 'tgl' + (M.atlas.P[key] ? ' on' : ''),
      '<span class="lb">' + M.icon(TGLIC[key] || 'check') + '<span>' + label + '</span></span><span class="sw"></span>');
    t.onclick = function () {
      M.atlas.P[key] = !M.atlas.P[key];
      t.classList.toggle('on', M.atlas.P[key]);
      M.emit('atlas:toggle', { key: key, value: M.atlas.P[key] });
    };
    grp.appendChild(t); return t;
  }

  function buildRailOpen() {
    var b = el('button', 'rail-open', M.icon('panel'));
    b.title = '打开控制台 · C';
    b.setAttribute('aria-label', '打开控制台');
    b.onclick = function () { M.Shell.set('rail', true); };
    document.body.appendChild(b);
  }

  M.Rail = {
    init: function () {
      var rail = document.getElementById('rail');
      rail.innerHTML = '';
      var head = el('div', 'rail-head', '<div class="rt">' + M.icon('panel') + '<h2>控制台</h2></div>');
      var close = el('button', 'rail-close', M.icon('x'));
      close.title = '收起控制台 · C';
      close.setAttribute('aria-label', '收起控制台');
      close.onclick = function () {
        M.Shell.set('rail', false);
        M.toast(window.innerWidth > 900 ? '控制台已收起 · 按 C 或点右侧图标唤回' : '控制台已收起 · 点顶栏的控制台图标唤回');
      };
      head.querySelector('.rt').appendChild(close);
      rail.appendChild(head);

      var hint = el('div', 'railhint', M.icon('info') + '<span>这里只放星图的力学、渲染与显示微调；<b>布局、着色、关系边</b>和<b>图例筛选</b>都在星图左下角的圆形按钮里。</span><button class="btn">回到星图查看效果</button>');
      hint.id = 'railhint';
      hint.querySelector('button').onclick = function () { M.Router.set('atlas'); };
      rail.appendChild(hint);

      var g1 = el('div', 'grp', grpHead('A1', 'wind', '力学'));
      ctlRefs.repulsion = slider(g1, 'repulsion', '斥力', .2, 3, .05, function (v) { return v.toFixed(2) + '×'; });
      ctlRefs.linkDist = slider(g1, 'linkDist', '连线张力', .4, 2.6, .05, function (v) { return v.toFixed(2) + '×'; });
      ctlRefs.speed = slider(g1, 'speed', '时间流速', 0, 2.5, .05, function (v) { return v === 0 ? '暂停' : v.toFixed(2) + '×'; });
      rail.appendChild(g1);

      var g2 = el('div', 'grp', grpHead('A2', 'sun', '渲染'));
      ctlRefs.nodeScale = slider(g2, 'nodeScale', '节点尺度', .4, 2.4, .05, function (v) { return v.toFixed(2) + '×'; });
      ctlRefs.glow = slider(g2, 'glow', '星云辉光', 0, 2, .05);
      ctlRefs.depth = slider(g2, 'depth', '景深', 0, 1, .02);
      ctlRefs.dust = slider(g2, 'dust', '尘埃密度', 0, 1, .02, function (v) { return Math.round(v * 420); });
      ctlRefs.edgeAlpha = slider(g2, 'edgeAlpha', '边可见度', 0, 1, .02);
      ctlRefs.curve = slider(g2, 'curve', '连线曲率', 0, 1.4, .05);
      ctlRefs.labels = slider(g2, 'labels', '标签密度', 0, 1, .02, function (v) { return Math.round(v * 100) + '%'; });
      rail.appendChild(g2);

      var g3 = el('div', 'grp', grpHead('A3', 'eye', '显示'));
      ctlRefs.grid = toggle(g3, 'grid', '坐标网格');
      ctlRefs.drift = toggle(g3, 'drift', '缓慢自转');
      ctlRefs.focus = toggle(g3, 'focus', '邻域聚焦');
      rail.appendChild(g3);

      buildRailOpen();
      M.on('atlas:toggle', function (e) {
        if (ctlRefs[e.key]) ctlRefs[e.key].classList.toggle('on', !!e.value);
      });
    },
    sync: function () {
      if (!M.atlas) return;
      SLIDERS.forEach(function (k) {
        if (ctlRefs[k]) { ctlRefs[k].value = M.atlas.P[k]; ctlRefs[k].dispatchEvent(new Event('input')); }
      });
      ['grid', 'drift', 'focus'].forEach(function (k) {
        if (ctlRefs[k]) ctlRefs[k].classList.toggle('on', !!M.atlas.P[k]);
      });
    }
  };
})(window.MP = window.MP || {});