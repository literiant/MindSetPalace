/* ═══ 思维宫殿 · 风格实验室精调面板（由风格页挂载） ═══ */
(function (M) {
  var el = M.el, esc = M.esc;
  var styleRefs = {};

  function grpHead(no, ic, name) {
    return '<h3><span class="no">' + no + '</span>' + M.icon(ic) + name + '</h3>';
  }
  function styleSlider(grp, k) {
    var def = M.KNOBS.filter(function (x) { return x.k === k; })[0];
    var c = el('div', 'ctl');
    c.innerHTML = '<div class="lbl"><b>' + def.n + '</b><span class="val"></span></div>';
    c.title = def.e + ' — ' + def.d;
    var r = el('input', ''); r.type = 'range'; r.min = def.min; r.max = def.max; r.step = def.step;
    r.value = M.style[k];
    var v = c.querySelector('.val');
    function show() { v.textContent = def.fmt(+r.value); M.paintRange(r); }
    r.oninput = function () { M.styleId = 'custom'; M.setKnob(k, +r.value); show(); };
    show(); c.appendChild(r); grp.appendChild(c);
    styleRefs[k] = { r: r, show: show, c: c };
    return r;
  }
  /* 不绑定 atlas.P 的开关：界面显隐 / 沉浸 / 声音 */
  function uiToggle(grp, label, ic, get, set) {
    var t = el('div', 'tgl' + (get() ? ' on' : ''),
      '<span class="lb">' + M.icon(ic) + '<span>' + label + '</span></span><span class="sw"></span>');
    t.onclick = function () { set(!get()); t.classList.toggle('on', get()); };
    grp.appendChild(t); return t;
  }
  function syncVis() {
    if (!styleRefs.vis) return;
    if (styleRefs.vis.rail) styleRefs.vis.rail.classList.toggle('on', !!M.ui.rail);
    if (styleRefs.vis.hud) styleRefs.vis.hud.classList.toggle('on', !!M.ui.hud);
  }
  function mount(box) {
    if (!box || styleRefs.labMounted) return;
    box.innerHTML = '';
    var s2 = el('div', 'grp', grpHead('A', 'droplet', '单点强调'));
    [['acc', '强调色 · 可交互 / 当前'], ['acc2', '次强调 · 数据对照']].forEach(function (o) {
      var c = el('div', 'ctl');
      c.innerHTML = '<div class="lbl"><b>' + o[1] + '</b><span class="val"></span></div>';
      var pick = el('label', 'cpick', '<i></i><span>点击取色 · 整站即时生效</span>');
      var inp = el('input', ''); inp.type = 'color'; inp.value = M.style[o[0]];
      inp.setAttribute('aria-label', o[1]);
      pick.appendChild(inp);
      var v = c.querySelector('.val'), chip = pick.querySelector('i');
      function show() { v.textContent = M.style[o[0]].toUpperCase(); chip.style.background = M.style[o[0]]; }
      inp.oninput = function () { M.styleId = 'custom'; M.setKnob(o[0], inp.value); show(); };
      show(); c.appendChild(pick); s2.appendChild(c);
      styleRefs[o[0]] = { r: inp, show: show, c: c };
    });
    var sw = el('div', 'btnrow');
    sw.style.gridTemplateColumns = 'repeat(6,1fr)';
    [['#FFC24B', '琥珀'], ['#FF3B30', '正红'], ['#00FF9C', '酸绿'], ['#2FB6FF', '电蓝'], ['#FF4D8D', '品红'], ['#D9A441', '哑金']].forEach(function (h) {
      var b = el('button', 'btn', '');
      b.title = '强调色 ' + h[1]; b.setAttribute('aria-label', b.title);
      b.style.cssText = 'padding:0;height:24px;background:' + h[0] + ';border-color:transparent';
      b.onclick = function () { M.styleId = 'custom'; M.setKnob('acc', h[0]); M.toast('强调色 → ' + h[1]); };
      sw.appendChild(b);
    });
    s2.appendChild(sw);
    box.appendChild(s2);

    var s3 = el('div', 'grp', grpHead('B', 'type', '排版与节奏'));
    ['ui', 'dens', 'r'].forEach(function (k) { styleSlider(s3, k); });
    box.appendChild(s3);

    /* 界面元素：想看见什么、不想看见什么，全部在这里当场决定 */
    var s5 = el('div', 'grp', grpHead('C', 'monitor', '界面元素'));
    styleRefs.vis = {};
    styleRefs.vis.rail = uiToggle(s5, '控制台 · C', 'panel',
      function () { return M.ui.rail; }, function (v) { M.Shell.set('rail', v); });
    styleRefs.vis.hud = uiToggle(s5, '星图浮层 · 图例与筛选', 'filter',
      function () { return M.ui.hud; }, function (v) { M.Shell.set('hud', v); });
    styleRefs.imm = uiToggle(s5, '沉浸模式 · F', 'expand',
      function () { return document.body.classList.contains('immersive'); },
      function (v) { M.Immersive.set(v); });
    styleRefs.snd = uiToggle(s5, '环境声与音效', 'volume',
      function () { return M.state.sound; }, function () { M.Sound.toggle(); });
    styleRefs.grid = uiToggle(s5, '坐标网格', 'grid',
      function () { return M.atlas.P.grid; },
      function (v) { M.atlas.P.grid = v; M.emit('atlas:toggle', { key: 'grid', value: v }); });
    box.appendChild(s5);

    var s4 = el('div', 'grp', grpHead('D', 'panel', '界面细节'));
    ['hair', 'chrome'].forEach(function (k) { styleSlider(s4, k); });
    box.appendChild(s4);

    var s4b = el('div', 'grp', grpHead('E', 'sparkle', '材质与光'));
    ['grain', 'vig', 'glow', 'dust', 'dur'].forEach(function (k) { styleSlider(s4b, k); });
    box.appendChild(s4b);

    styleRefs.labMounted = true;
    M.StyleLab.sync();
  }
  function importThemeData(o, label) {
    var v = o && o.v ? o.v : o;
    if (!v || !v.field || !v.ink || !v.acc) throw new Error('bad');
    M.style = Object.assign({}, M.THEMES[0].v, v);
    M.styleId = o && o.id && o.id !== 'custom' ? o.id : 'custom';
    M.applyStyle();
    M.toast('已导入主题「' + (label || '自定义配方') + '」');
  }
  function exportTheme() {
    var th = M.THEMES.filter(function (x) { return x.id === M.styleId; })[0];
    M.downloadText('思维宫殿-外观主题.json', JSON.stringify({
      name: th ? th.n : '自定义配方', id: M.styleId, generated: new Date().toISOString(), v: M.style
    }, null, 2), 'application/json');
    M.toast('主题已导出，可在任何一台机器上导入');
  }
  function sync() {
    M.Shell.apply();
    if (styleRefs.note) {
      var th = M.THEMES.filter(function (x) { return x.id === M.styleId; })[0];
      styleRefs.note.innerHTML = th
        ? '<b>' + esc(th.n) + '</b> · ' + esc(th.d)
        : '<b>自定义配方</b> · 你在下面自己拧出来的。导出 JSON 就能保存或分享。';
    }
    if (styleRefs.labMounted) {
      M.KNOBS.forEach(function (k) {
        var o = styleRefs[k.k]; if (!o) return;
        o.r.value = M.style[k.k]; o.show();
      });
      ['acc', 'acc2'].forEach(function (k) {
        var o = styleRefs[k]; if (!o) return;
        o.r.value = M.style[k]; o.show();
      });
      if (styleRefs.grid) styleRefs.grid.classList.toggle('on', M.atlas.P.grid);
      if (styleRefs.snd) styleRefs.snd.classList.toggle('on', M.state.sound);
      if (styleRefs.imm) styleRefs.imm.classList.toggle('on', document.body.classList.contains('immersive'));
    }
  }
  /* 从术语表跳到对应旋钮：先切到风格页，再把那一项滚到视野中央并高亮 */
  function focusKnob(k) {
    if (M.state.view !== 'style') M.Router.set('style');
    var o = styleRefs[k];
    if (!o) { M.toast('这一项由整体配方决定，换个美术方向试试'); return; }
    var nm = (M.KNOBS.filter(function (x) { return x.k === k; })[0] || { n: k === 'acc2' ? '次强调色' : '强调色' }).n;
    setTimeout(function () {
      o.c.scrollIntoView({ block: 'center', behavior: 'smooth' });
      o.c.style.transition = 'background .3s';
      o.c.style.background = 'var(--acc-soft)';
      setTimeout(function () { o.c.style.background = ''; }, 1300);
      if (o.r && o.r.focus) { try { o.r.focus({ preventScroll: true }); } catch (e) { /* 忽略 */ } }
    }, 90);
    M.toast('已定位到「' + nm + '」，拖动即刻生效');
  }

  M.on('style:changed', function () { M.StyleLab.sync(); });
  M.on('ui:changed', syncVis);
  M.on('immersive:changed', function (on) { if (styleRefs.imm) styleRefs.imm.classList.toggle('on', !!on); });
  M.on('sound:changed', function (on) { if (styleRefs.snd) styleRefs.snd.classList.toggle('on', !!on); });
  M.on('atlas:toggle', function (e) { if (e.key === 'grid' && styleRefs.grid) styleRefs.grid.classList.toggle('on', !!e.value); });

  M.StyleLab = {
    mount: mount,
    sync: sync,
    focusKnob: focusKnob,
    importThemeData: importThemeData,
    exportTheme: exportTheme
  };
})(window.MP = window.MP || {});