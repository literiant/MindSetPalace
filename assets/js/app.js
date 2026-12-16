/* ═══ 思维宫殿 · 应用外壳 ═══ */
(function (M) {
  var el = M.el, esc = M.esc;
  M.state = { view: 'atlas', query: '', sound: true };
  /* 界面元素显隐：控制台默认关闭，星图浮层默认收起为一个图标 */
  M.ui = { rail: false, hud: true };
  var UIKEY = 'mp.ui.v2';
  var atlas, drawer, toastT = 0;

  function loadUI() {
    try {
      var o = JSON.parse(localStorage.getItem(UIKEY) || 'null');
      if (o) Object.keys(M.ui).forEach(function (k) { if (typeof o[k] === 'boolean') M.ui[k] = o[k]; });
    } catch (e) { /* 隐私模式下忽略 */ }
  }
  function saveUI() { try { localStorage.setItem(UIKEY, JSON.stringify(M.ui)); } catch (e) { /* 同上 */ } }
  M.applyUI = function () {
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
    if (styleRefs.vis) Object.keys(styleRefs.vis).forEach(function (k) {
      if (styleRefs.vis[k]) styleRefs.vis[k].classList.toggle('on', !!M.ui[k]);
    });
  };
  M.setUI = function (k, v) {
    M.ui[k] = v; saveUI(); M.applyUI();
    if (k === 'rail') setTimeout(function () { atlas.resize(); if (M.state.view === 'atlas') atlas.fit(); }, 480);
  };

  /* ── 声音 ── */
  var Audio = {
    ctx: null, master: null, amb: null, on: true, last: 0,
    init: function () {
      if (this.ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      this.master = this.ctx.createGain();
      this.master.gain.value = this.on ? 1 : 0;
      this.master.connect(this.ctx.destination);
      var bus = this.ctx.createGain(); bus.gain.value = .05; bus.connect(this.master);
      var lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = .6; lp.connect(bus);
      [55, 82.41, 110, 164.81].forEach(function (f, i) {
        var o = this.ctx.createOscillator(); o.type = i === 3 ? 'triangle' : 'sine'; o.frequency.value = f;
        o.detune.value = (i - 1.5) * 5;
        var g = this.ctx.createGain(); g.gain.value = i === 3 ? .1 : .2;
        o.connect(g); g.connect(lp); o.start();
        var lfo = this.ctx.createOscillator(); lfo.frequency.value = .035 + i * .017;
        var lg = this.ctx.createGain(); lg.gain.value = .09;
        lfo.connect(lg); lg.connect(g.gain); lfo.start();
      }, this);
      var fl = this.ctx.createOscillator(); fl.frequency.value = .021;
      var fg = this.ctx.createGain(); fg.gain.value = 170;
      fl.connect(fg); fg.connect(lp.frequency); fl.start();
      this.amb = bus;
    },
    resume: function () { this.init(); if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
    setOn: function (v) {
      this.on = v;
      if (this.master) this.master.gain.setTargetAtTime(v ? 1 : 0, this.ctx.currentTime, .08);
    },
    blip: function (L, strong) {
      if (!this.on || !this.ctx) return;
      var now = this.ctx.currentTime;
      if (now - this.last < .045) return;
      this.last = now;
      var scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
      var base = 220 * Math.pow(2, scale[L % scale.length] / 12);
      var self = this;
      (strong ? [1, 1.5] : [1]).forEach(function (mul, i) {
        var o = self.ctx.createOscillator(); o.type = strong ? 'triangle' : 'sine';
        o.frequency.value = base * mul;
        var g = self.ctx.createGain();
        var peak = (strong ? .075 : .035) / (i + 1);
        g.gain.setValueAtTime(.0001, now);
        g.gain.exponentialRampToValueAtTime(peak, now + .012);
        g.gain.exponentialRampToValueAtTime(.0001, now + (strong ? .55 : .22));
        o.connect(g); g.connect(self.master);
        o.start(now); o.stop(now + (strong ? .6 : .26));
      });
    },
    sweep: function () {
      if (!this.on || !this.ctx) return;
      var now = this.ctx.currentTime;
      var o = this.ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(330, now); o.frequency.exponentialRampToValueAtTime(660, now + .26);
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(.0001, now); g.gain.exponentialRampToValueAtTime(.04, now + .04);
      g.gain.exponentialRampToValueAtTime(.0001, now + .34);
      o.connect(g); g.connect(this.master); o.start(now); o.stop(now + .36);
    }
  };

  /* ── 工具 ── */
  M.toast = function (msg) {
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600);
  };
  M.copy = function (txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(function () { fallback(); });
    else fallback();
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { }
      document.body.removeChild(ta);
    }
  };
  function download(name, url) {
    var a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }
  function downloadText(name, txt, mime) {
    var b = new Blob([txt], { type: mime || 'text/plain;charset=utf-8' });
    var u = URL.createObjectURL(b); download(name, u); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }

  /* ── 卡片抽屉 ── */
  function bindName(id) { return M.BINDS.filter(function (b) { return b.id === id; })[0]; }
  function linksRow(ids, cls) {
    var row = el('div', 'links');
    ids.forEach(function (id) {
      var n = M.byId[id]; if (!n) return;
      var b = el('button', 'lnk' + (cls ? ' ' + cls : ''), '<span class="dot" style="background:' + n.hue + '"></span>' + esc(n.n));
      b.onclick = function () { M.openCard(id); };
      b.onmouseenter = function () { if (atlas) atlas.hover = id; };
      row.appendChild(b);
    });
    if (!ids.length) row.appendChild(el('span', '', '<span style="font-size:11.5px;color:var(--ink3)">— 暂无 —</span>'));
    return row;
  }
  M.openCard = function (id) {
    if (!id) { closeCard(); return; }
    var n = M.byId[id]; if (!n) return;
    if (atlas) { atlas.sel = id; if (M.state.view === 'atlas') atlas.focusNode(id); }
    Audio.blip(n.L, true);
    drawer.style.setProperty('--nh', n.hue);
    var bind = bindName(n.b);
    var head = drawer.querySelector('.dr-head');
    head.innerHTML = '<button class="close" aria-label="关闭">' + M.icon('x') + '</button>' +
      '<div class="dr-coord"><span class="lc">' + n.layer.code + '</span><span class="dm">' + esc(n.layer.n) + '</span><span class="dm">·</span><span class="dm">' + esc(M.DIMS.filter(function (d) { return d.id === n.dim; })[0].n) + '维度</span><span class="dm">·</span><span class="dm">' + esc(n.d) + '</span>' + ((n.r || n.code) ? '<span class="dm deep">深卡</span>' : '') + '</div>' +
      '<h2>' + esc(n.n) + '</h2><div class="en">' + esc(n.e) + '</div>';
    head.querySelector('.close').onclick = closeCard;
    var body = drawer.querySelector('.dr-body');
    body.innerHTML = '';
    var axes = el('div', 'axes');
    var bi = M.BINDS.findIndex(function (b) { return b.id === n.b; });
    axes.innerHTML =
      '<div class="ax"><span class="k">绑定时机</span><span class="v">' + esc(bind.n) + '</span><div class="bar"><i style="width:' + ((bi + 1) / 6 * 100) + '%;background:' + bind.hue + '"></i></div></div>' +
      '<div class="ax"><span class="k">间接层</span><span class="v">' + n.x + ' 层</span><div class="bar"><i style="width:' + (n.x / 3 * 100) + '%;background:var(--danger)"></i></div></div>' +
      '<div class="ax"><span class="k">关联度</span><span class="v">' + n.degree + ' 条边</span><div class="bar"><i style="width:' + Math.min(100, n.degree / 18 * 100) + '%;background:var(--acc2)"></i></div></div>';
    body.appendChild(axes);
    body.appendChild(el('div', 'sec', '<h4>' + M.icon('question') + '问题背景 <span class="n">· 没有它会怎样</span></h4><p>' + esc(n.p) + '</p>'));
    body.appendChild(el('div', 'sec', '<h4>' + M.icon('bulb') + '核心思想</h4><p>' + esc(n.i) + '</p>'));
    body.appendChild(el('div', 'sec', '<h4>' + M.icon('cpu') + '底层实现 <span class="n">· 依赖的机制</span></h4><p>' + esc(n.m) + '</p>'));
    if (n.r) body.appendChild(el('div', 'sec', '<h4>' + M.icon('activity') + '运行时账单</h4><p>' + esc(n.r) + '</p>'));
    if (n.o) body.appendChild(el('div', 'sec', '<h4>' + M.icon('key') + '所有权与状态 <span class="n">· 元轴 C</span></h4><p>' + esc(n.o) + '</p>'));
    if (n.code) {
      var cs = el('div', 'sec', '<h4>' + M.icon('code') + '最小实现 <span class="n">· 手写玩具版</span></h4>');
      var pre = el('pre', 'code'); pre.textContent = n.code; cs.appendChild(pre); body.appendChild(cs);
    }
    var dep = el('div', 'sec', '<h4>' + M.icon('branch') + '依赖 <span class="n">· 它站在谁的肩膀上</span></h4>'); dep.appendChild(linksRow(n.dep)); body.appendChild(dep);
    var cf = el('div', 'sec', '<h4 style="color:var(--danger)">' + M.icon('alert') + '易混淆 <span class="n">· 名字像，机制不同</span></h4>'); cf.appendChild(linksRow(n.cf, 'cf')); body.appendChild(cf);
    var co = el('div', 'sec', '<h4 style="color:var(--ok)">' + M.icon('link') + '可组合 <span class="n">· 与谁一起用</span></h4>'); co.appendChild(linksRow(n.co)); body.appendChild(co);
    if (n.u.length) {
      var us = el('div', 'sec', '<h4>' + M.icon('tag') + '实际应用</h4>');
      var u = el('div', 'uses'); n.u.forEach(function (x) { u.appendChild(el('span', '', esc(x))); });
      us.appendChild(u); body.appendChild(us);
    }
    body.appendChild(el('div', 'sec cost', '<h4>' + M.icon('scale') + '代价 <span class="n">· 强制项</span></h4><p>' + esc(n.c) + '</p>'));
    body.appendChild(el('div', 'sec bound', '<h4>' + M.icon('ban') + '边界 <span class="n">· 什么时候不该用</span></h4><p>' + esc(n.bd) + '</p>'));
    var th = el('div', 'sec', '<h4>' + M.icon('merge') + '所属主线</h4>');
    var tr = el('div', 'links');
    n.t.forEach(function (t) {
      var T = M.THREADS.filter(function (x) { return x.id === t; })[0];
      var b = el('button', 'lnk', '<span class="dot" style="background:' + T.hue + '"></span>' + esc(T.n));
      b.onclick = function () { closeCard(); M.setView('matrix'); if (M.matrixSelect) M.matrixSelect(n.L, t); };
      tr.appendChild(b);
    });
    th.appendChild(tr); body.appendChild(th);
    var act = el('div', 'btnrow');
    var foc = el('button', 'btn acc', M.icon('crosshair') + '<span>在星图中聚焦</span>');
    foc.onclick = function () { M.setView('atlas'); atlas.sel = id; atlas.focusNode(id, 2.0); };
    var cp = el('button', 'btn', M.icon('copy') + '<span>复制这张卡</span>');
    cp.onclick = function () {
      var txt = '# ' + n.n + '（' + n.e + '）\n\n' +
        '- 坐标：' + n.layer.code + ' ' + n.layer.n + ' / ' + n.d + ' / ' + M.DIMS.filter(function (d) { return d.id === n.dim; })[0].n + '维度\n' +
        '- 元轴：绑定 ' + bind.n + ' · 间接 ' + n.x + ' 层 · ' + n.o + '\n' +
        '- 问题：' + n.p + '\n- 思想：' + n.i + '\n- 实现：' + n.m + '\n' +
        (n.r ? '- 运行时：' + n.r + '\n' : '') +
        '- 依赖：' + n.dep.map(function (i) { return M.byId[i].n; }).join('、') + '\n' +
        '- 易混：' + n.cf.map(function (i) { return M.byId[i].n; }).join('、') + '\n' +
        '- 可组合：' + n.co.map(function (i) { return M.byId[i].n; }).join('、') + '\n' +
        '- 代价：' + n.c + '\n- 边界：' + n.bd + '\n';
      M.copy(txt); M.toast('已复制「' + n.n + '」卡片');
    };
    act.appendChild(foc); act.appendChild(cp); body.appendChild(act);
    body.scrollTop = 0;
    drawer.classList.add('on');
    document.body.classList.add('card-open');
  };
  function closeCard() { drawer.classList.remove('on'); document.body.classList.remove('card-open'); if (atlas) atlas.sel = null; }

  /* ── 控制台 ── */
  function paintRange(r) {
    var min = +r.min, max = +r.max;
    r.style.setProperty('--p', ((+r.value - min) / (max - min) * 100).toFixed(2) + '%');
  }
  function slider(grp, key, label, min, max, step, fmt) {
    var c = el('div', 'ctl');
    c.innerHTML = '<div class="lbl"><b>' + label + '</b><span class="val"></span></div>';
    var r = el('input', ''); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = atlas.P[key];
    var v = c.querySelector('.val');
    function show() { v.textContent = fmt ? fmt(+r.value) : (+r.value).toFixed(2); paintRange(r); }
    r.oninput = function () { atlas.P[key] = +r.value; show(); };
    show(); c.appendChild(r); grp.appendChild(c);
    return r;
  }
  var TGLIC = { showDep: 'branch', showCo: 'link', showCf: 'alert', grid: 'grid', drift: 'rotate', focus: 'crosshair' };
  function toggle(grp, key, label, onChange) {
    var t = el('div', 'tgl' + (atlas.P[key] ? ' on' : ''),
      '<span class="lb">' + M.icon(TGLIC[key] || 'check') + '<span>' + label + '</span></span><span class="sw"></span>');
    t.onclick = function () {
      atlas.P[key] = !atlas.P[key]; t.classList.toggle('on', atlas.P[key]);
      if (onChange) onChange(atlas.P[key]);
    };
    grp.appendChild(t); return t;
  }
  /* 不绑定 atlas.P 的开关：界面显隐 / 沉浸 / 声音 */
  function uiToggle(grp, label, ic, get, set) {
    var t = el('div', 'tgl' + (get() ? ' on' : ''),
      '<span class="lb">' + M.icon(ic) + '<span>' + label + '</span></span><span class="sw"></span>');
    t.onclick = function () { set(!get()); t.classList.toggle('on', get()); };
    grp.appendChild(t); return t;
  }
  /* 高级参数：常用项留在外面，不常用的折进这一层，开合状态各自记住 */
  function advanced(id, build) {
    var wrap = el('div', 'adv');
    var h = el('button', 'adv-h', M.icon('sliders') + '<span>高级参数</span><span class="n"></span>' + M.icon('chevDown', 'cv'));
    h.setAttribute('aria-expanded', 'false');
    var body = el('div', 'adv-b');
    build(body);
    h.querySelector('.n').textContent = body.querySelectorAll('.ctl, .tgl').length + ' 项';
    h.onclick = function () {
      var on = wrap.classList.toggle('open');
      h.setAttribute('aria-expanded', on ? 'true' : 'false');
      try { localStorage.setItem('mp.adv.' + id, on ? '1' : '0'); } catch (e) { /* 隐私模式下忽略 */ }
      Audio.blip(on ? 7 : 2, false);
    };
    wrap.appendChild(h); wrap.appendChild(body);
    try {
      if (localStorage.getItem('mp.adv.' + id) === '1') { wrap.classList.add('open'); h.setAttribute('aria-expanded', 'true'); }
    } catch (e) { /* 同上 */ }
    return wrap;
  }
  function drain(src, dst) { while (src.firstChild) dst.appendChild(src.firstChild); }
  function openAdvOf(node) {
    var a = node.closest('.adv');
    if (a && !a.classList.contains('open')) a.querySelector('.adv-h').click();
  }
  function grpHead(no, ic, name) {
    return '<h3><span class="no">' + no + '</span>' + M.icon(ic) + name + '</h3>';
  }
  var ctlRefs = {}, styleRefs = {};
  function buildRail() {
    var rail = document.getElementById('rail');
    rail.innerHTML = '';
    var head = el('div', 'rail-head', '<div class="rt">' + M.icon('panel') + '<h2>控制台</h2></div>');
    var close = el('button', 'rail-close', M.icon('x'));
    close.title = '收起控制台 · C';
    close.setAttribute('aria-label', '收起控制台');
    close.onclick = function () {
      M.setUI('rail', false);
      M.toast(window.innerWidth > 900 ? '控制台已收起 · 按 C 或点右侧图标唤回' : '控制台已收起 · 点顶栏的控制台图标唤回');
    };
    head.querySelector('.rt').appendChild(close);
    rail.appendChild(head);

    var hint = el('div', 'railhint', M.icon('info') + '<span>这里只放星图的力学、渲染与显示微调；<b>布局、着色、关系边</b>和<b>图例筛选</b>都在星图左下角的圆形按钮里。</span><button class="btn">回到星图查看效果</button>');
    hint.id = 'railhint';
    hint.querySelector('button').onclick = function () { M.setView('atlas'); };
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
    ctlRefs.grid = toggle(g3, 'grid', '坐标网格', function (v) { if (styleRefs.grid) styleRefs.grid.classList.toggle('on', v); });
    ctlRefs.drift = toggle(g3, 'drift', '缓慢自转');
    ctlRefs.focus = toggle(g3, 'focus', '邻域聚焦');
    rail.appendChild(g3);

    buildRailOpen();
  }

  /* 右缘常驻唤出条：控制台默认关闭，但它永远找得回来 */
  function buildRailOpen() {
    var b = el('button', 'rail-open', M.icon('panel'));
    b.title = '打开控制台 · C';
    b.setAttribute('aria-label', '打开控制台');
    b.onclick = function () { M.setUI('rail', true); };
    document.body.appendChild(b);
  }

  /* ── 外观控制台：每个美术参数都当场生效 ── */
  function styleSlider(grp, k) {
    var def = M.KNOBS.filter(function (x) { return x.k === k; })[0];
    var c = el('div', 'ctl');
    c.innerHTML = '<div class="lbl"><b>' + def.n + '</b><span class="val"></span></div>';
    c.title = def.e + ' — ' + def.d;
    var r = el('input', ''); r.type = 'range'; r.min = def.min; r.max = def.max; r.step = def.step;
    r.value = M.style[k];
    var v = c.querySelector('.val');
    function show() { v.textContent = def.fmt(+r.value); paintRange(r); }
    r.oninput = function () { M.styleId = 'custom'; M.setKnob(k, +r.value); show(); };
    show(); c.appendChild(r); grp.appendChild(c);
    styleRefs[k] = { r: r, show: show, c: c };
    return r;
  }
  /* ── 风格实验室精调面板：每个美术参数都能单独拧，由风格页挂载 ── */
  M.mountStyleLab = function (box) {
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
      function () { return M.ui.rail; }, function (v) { M.setUI('rail', v); });
    styleRefs.vis.hud = uiToggle(s5, '星图浮层 · 图例与筛选', 'filter',
      function () { return M.ui.hud; }, function (v) { M.setUI('hud', v); });
    var tImm = uiToggle(s5, '沉浸模式 · F', 'expand',
      function () { return document.body.classList.contains('immersive'); },
      function (v) { M.setImmersive(v); });
    styleRefs.imm = tImm;
    var tSnd = uiToggle(s5, '环境声与音效', 'volume',
      function () { return M.state.sound; }, function () { document.getElementById('sound').click(); });
    styleRefs.snd = tSnd;
    var tGrid = uiToggle(s5, '坐标网格', 'grid',
      function () { return atlas.P.grid; },
      function (v) { atlas.P.grid = v; if (ctlRefs.grid) ctlRefs.grid.classList.toggle('on', v); });
    styleRefs.grid = tGrid;
    box.appendChild(s5);

    var s4 = el('div', 'grp', grpHead('D', 'panel', '界面细节'));
    ['hair', 'chrome'].forEach(function (k) { styleSlider(s4, k); });
    box.appendChild(s4);

    var s4b = el('div', 'grp', grpHead('E', 'sparkle', '材质与光'));
    ['grain', 'vig', 'glow', 'dust', 'dur'].forEach(function (k) { styleSlider(s4b, k); });
    box.appendChild(s4b);

    styleRefs.labMounted = true;
    M.syncStyleUI();
  };

  M.importThemeData = function (o, label) {
    var v = o && o.v ? o.v : o;
    if (!v || !v.field || !v.ink || !v.acc) throw new Error('bad');
    M.style = Object.assign({}, M.THEMES[0].v, v);
    M.styleId = o && o.id && o.id !== 'custom' ? o.id : 'custom';
    M.applyStyle(); M.syncStyleUI();
    M.toast('已导入主题「' + (label || '自定义配方') + '」');
  };

  M.exportTheme = function () {
    var th = M.THEMES.filter(function (x) { return x.id === M.styleId; })[0];
    downloadText('思维宫殿-外观主题.json', JSON.stringify({
      name: th ? th.n : '自定义配方', id: M.styleId, generated: new Date().toISOString(), v: M.style
    }, null, 2), 'application/json');
    M.toast('主题已导出，可在任何一台机器上导入');
  };
  M.audioSweep = function () { Audio.sweep(); };

  M.syncStyleUI = function () {
    M.applyUI();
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
      if (styleRefs.grid) styleRefs.grid.classList.toggle('on', atlas.P.grid);
      if (styleRefs.snd) styleRefs.snd.classList.toggle('on', M.state.sound);
      if (styleRefs.imm) styleRefs.imm.classList.toggle('on', document.body.classList.contains('immersive'));
    }
    if (M.syncPresets) M.syncPresets();
    if (M.syncRecipe) M.syncRecipe();
  };

  /* 从术语表跳到对应旋钮：先切到风格页，再把那一项滚到视野中央并高亮 */
  M.focusKnob = function (k) {
    if (M.state.view !== 'style') M.setView('style');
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
  };
  /* ── 沉浸模式：界面退场，只留内容；工具收进一颗可点开的功能球 ── */
  var dock = null, dockOrb = null, dockOpen = false, immHint = null;
  function openDock(on) {
    dockOpen = !!on;
    if (dock) dock.classList.toggle('show', dockOpen);
    if (dockOrb) {
      dockOrb.classList.toggle('on', dockOpen);
      dockOrb.setAttribute('aria-expanded', dockOpen ? 'true' : 'false');
      dockOrb.title = dockOpen ? '收起功能球' : '功能球 · 点开工具栏';
    }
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
    var vs = sel('视图', [['atlas', '星图'], ['strata', '层析'], ['cards', '卡片'], ['matrix', '矩阵'], ['classify', '归档器'], ['trace', '链路'], ['style', '风格']],
      function () { return M.state.view; }, function (v) { M.setView(v); });
    dock.appendChild(el('span', 'sep'));
    var ls = sel('布局', [['nebula', '星云'], ['strata', '层序'], ['orbit', '星环'], ['thread', '主线']],
      function () { return atlas.P.layout; },
      function (v) { atlas.P.layout = v; if (v === 'strata') atlas.rot = 0; atlas._autoFit = 2.4; M.syncControls(); Audio.sweep(); });
    dock.appendChild(el('span', 'sep'));
    var bRnd = el('button', '', M.il('dice', '随机外观'));
    bRnd.onclick = function () { var t = M.randomStyle(); M.toast('随机配方 · ' + t.n); openDock(false); };
    var bPng = el('button', '', M.il('image', '导出 PNG'));
    bPng.onclick = function () { if (M.state.view !== 'atlas') M.setView('atlas'); setTimeout(function () { download('思维宫殿-星图.png', atlas.exportPNG()); }, 120); openDock(false); };
    var bFit = el('button', '', M.il('crosshair', '复位视角'));
    bFit.onclick = function () { atlas.reset(); openDock(false); };
    var bExit = el('button', 'on', M.il('collapse', '退出沉浸'));
    bExit.onclick = function () { M.setImmersive(false); };
    dock.appendChild(bRnd); dock.appendChild(bPng); dock.appendChild(bFit); dock.appendChild(bExit);
    document.body.appendChild(dock);

    dockOrb = el('button', 'idock-orb', M.icon('sliders'));
    dockOrb.title = '功能球 · 点开工具栏';
    dockOrb.setAttribute('aria-label', '沉浸模式功能球');
    dockOrb.setAttribute('aria-expanded', 'false');
    dockOrb.onclick = function (e) { e.stopPropagation(); openDock(!dockOpen); Audio.blip(dockOpen ? 5 : 2, false); };
    document.body.appendChild(dockOrb);
    document.addEventListener('pointerdown', function (e) {
      if (dockOpen && !e.target.closest('.idock, .idock-orb')) openDock(false);
    });

    immHint = el('div', 'imm-hint', '沉浸模式 · 点底部功能球唤出工具 · F 或 ESC 退出');
    document.body.appendChild(immHint);
    styleRefs.dock = { vs: vs, ls: ls };
  }
  function closeDock() { openDock(false); }
  M.syncDock = function () {
    if (!styleRefs.dock) return;
    styleRefs.dock.vs.value = M.state.view;
    styleRefs.dock.ls.value = atlas.P.layout;
  };
  M.setImmersive = function (on) {
    document.body.classList.toggle('immersive', on);
    var b = document.getElementById('imm');
    if (b) {
      b.classList.toggle('act', on);
      b.innerHTML = M.icon(on ? 'collapse' : 'expand');
      b.title = on ? '退出沉浸模式 · F' : '沉浸模式 · F';
      b.setAttribute('aria-label', b.title);
    }
    if (styleRefs.imm) styleRefs.imm.classList.toggle('on', on);
    openDock(false);
    M.syncDock();
    if (on) {
      if (immHint) { immHint.classList.add('show'); clearTimeout(immHint._t); immHint._t = setTimeout(function () { immHint.classList.remove('show'); }, 3200); }
      M.toast('沉浸模式 · 界面已退场，需要时点底部功能球');
    } else {
      if (immHint) immHint.classList.remove('show');
      M.toast('已退出沉浸模式');
    }
    Audio.sweep();
    setTimeout(function () { atlas.resize(); if (M.state.view === 'atlas') atlas.fit(); }, 480);
  };

  /* ── 星图选项：布局 / 着色 / 关系边（统一在星图浮层里操作） ── */
  var LAYOUTS = [
    ['nebula', '星云', '所有概念按层级分成扇区自由漂浮；关联越多的概念飘得越靠外'],
    ['strata', '层序', '一层一条横带，从上到下按 L0 → L10 排好，适合逐层阅读'],
    ['orbit', '星环', '十一层同心圆，越靠外越接近机器与学习'],
    ['thread', '主线', '按七条横向主线聚成七团，看哪些概念被同一条线串起来']
  ];
  var COLORS = [
    ['layer', '按层级 · 抽象程度'],
    ['dim', '按维度 · 谁的问题'],
    ['bind', '按绑定时机 · 何时决定'],
    ['ind', '按间接层数 · 隔了几层'],
    ['thread', '按主线 · 贯穿主题']
  ];
  var EDGES = [
    ['dep', '依赖', '依赖：A 用到 B，或 A 建立在 B 之上（' + '%N%' + '）'],
    ['co', '可组合', '可组合：A 常和 B 搭配使用，放在一起效果更好（' + '%N%' + '）'],
    ['cf', '易混淆', '易混淆：名字或表面很像，底层机制其实不同（' + '%N%' + '）']
  ];
  function edgeDesc(k) {
    var e = EDGES.filter(function (x) { return x[0] === k; })[0];
    var n = k === 'dep' ? M.STATS.dep : k === 'co' ? M.STATS.co : M.STATS.cf;
    return e[2].replace('%N%', '共 ' + n + ' 条');
  }
  function edgeKind() { return atlas.P.showCf ? 'cf' : atlas.P.showCo ? 'co' : 'dep'; }
  function setLayout(v) {
    atlas.P.layout = v;
    if (v === 'strata') atlas.rot = 0;
    atlas._autoFit = 2.4;
    M.syncControls(); Audio.sweep();
  }
  function setColorBy(v) { atlas.P.colorBy = v; M.syncControls(); Audio.blip(4, false); }
  /* 关系边三选一：同一时刻只显示一种边，避免三种线叠在一起看不清 */
  function setEdgeKind(k) {
    atlas.P.showDep = (k === 'dep'); atlas.P.showCo = (k === 'co'); atlas.P.showCf = (k === 'cf');
    M.syncControls(); Audio.blip(4, false);
  }

  M.syncControls = function () {
    if (ctlRefs.layoutSeg) {
      ctlRefs.layoutSeg.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('on', LAYOUTS[i][0] === atlas.P.layout); });
      ctlRefs.colorSel.value = atlas.P.colorBy;
      if (ctlRefs.colorCur) ctlRefs.colorCur.textContent = (COLORS.filter(function (x) { return x[0] === atlas.P.colorBy; })[0] || ['', '按层级 · 抽象程度'])[1];
      var ek = edgeKind();
      ctlRefs.edgeSeg.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('on', EDGES[i][0] === ek); });
      ctlRefs.edgeNote.textContent = edgeDesc(ek);
    }
    ['repulsion', 'linkDist', 'speed', 'nodeScale', 'glow', 'depth', 'dust', 'edgeAlpha', 'curve', 'labels'].forEach(function (k) {
      if (ctlRefs[k]) { ctlRefs[k].value = atlas.P[k]; ctlRefs[k].dispatchEvent(new Event('input')); }
    });
    ['grid', 'drift', 'focus'].forEach(function (k) {
      if (ctlRefs[k]) ctlRefs[k].classList.toggle('on', atlas.P[k]);
    });
    if (styleRefs.grid) styleRefs.grid.classList.toggle('on', atlas.P.grid);
    M.syncDock();
    updateLens();
  };

  /* ── 星图浮层：默认只留一个图标按钮，点开才是布局、着色、关系边、图例与筛选 ── */
  var hudOpen = false, hudBtn = null, hudPop = null;
  function setHubOpen(on) {
    hudOpen = !!on;
    if (hudPop) hudPop.classList.toggle('on', hudOpen);
    if (hudBtn) {
      hudBtn.classList.toggle('on', hudOpen);
      hudBtn.setAttribute('aria-expanded', hudOpen ? 'true' : 'false');
    }
  }
  /* 有筛选条件时在图标上亮一个小圆点，不展开也能察觉 */
  function markFilter() {
    if (!hudBtn) return;
    var all = M.LAYERS.every(function (L) { return atlas.filterLayers[L.id]; }) &&
      M.THREADS.every(function (T) { return atlas.filterThreads[T.id]; });
    hudBtn.classList.toggle('act', !all);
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
    hudBtn.onclick = function () { setHubOpen(!hudOpen); Audio.blip(hudOpen ? 5 : 2, false); };
    document.getElementById('hudx').onclick = function () { setHubOpen(false); };

    var seg = document.getElementById('hud-layout');
    LAYOUTS.forEach(function (o, i) {
      var b = el('button', '', o[1]); b.title = o[2];
      b.onclick = function () { setLayout(o[0]); };
      seg.appendChild(b);
    });
    ctlRefs.layoutSeg = seg;

    var cs = document.getElementById('hud-color');
    COLORS.forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; cs.appendChild(op); });
    cs.onchange = function () { setColorBy(cs.value); };
    ctlRefs.colorSel = cs;
    ctlRefs.colorCur = document.getElementById('hud-color-cur');

    var eseg = document.getElementById('hud-edge');
    EDGES.forEach(function (o) {
      var b = el('button', '', o[1]); b.title = edgeDesc(o[0]);
      b.onclick = function () { setEdgeKind(o[0]); };
      eseg.appendChild(b);
    });
    ctlRefs.edgeSeg = eseg;
    ctlRefs.edgeNote = document.getElementById('edge-note');

    function setAllLayers(on) {
      M.LAYERS.forEach(function (L) { atlas.filterLayers[L.id] = on; });
      atlas.applyFilter(); M.syncLegend(); Audio.blip(on ? 6 : 1, false);
    }
    function setAllThreads(on) {
      M.THREADS.forEach(function (T) { atlas.filterThreads[T.id] = on; });
      atlas.applyFilter(); M.syncLegend(); Audio.blip(on ? 6 : 1, false);
    }
    document.getElementById('layAll').onclick = function () { setAllLayers(true); };
    document.getElementById('layNone').onclick = function () { setAllLayers(false); };
    document.getElementById('thrAll').onclick = function () { setAllThreads(true); };
    document.getElementById('thrNone').onclick = function () { setAllThreads(false); };
    document.addEventListener('pointerdown', function (e) {
      if (hudOpen && !e.target.closest('.hud-pop, .hud-btn')) setHubOpen(false);
    });
  }

  function updateLens() {
    var box = document.getElementById('lens');
    if (!box) return;
    var P = atlas.P;
    var map = {
      layer: { k: '按层级着色', t: '离人越近越暖，离机器越冷', d: 'L0–L2 偏暖（琥珀 → 玫红）：想问题、做设计；L3–L5 紫到蓝：写程序、用语言；L6–L8 青绿色：编译、运行、硬件；L9 黄绿：团队协作；L10 红色：机器学习。色温本身就是从抽象到具体的台阶。' },
      dim: { k: '按维度着色', t: '看这个问题主要是“谁”在问', d: '人的思维（琥珀）：我要解决什么问题；程序构造（紫）：用什么机制把想法搭出来；机器执行（青）：代码怎么在 CPU 上跑起来；人的协作（绿）：团队怎么长期维护；学习搜索（红）：让机器从数据里学规律。' },
      bind: { k: '按绑定时机着色', t: '“用哪个实现”这个决定，是什么时候拍板的？', d: '越早决定越快、越死板；越晚决定越灵活、越贵。白 = 写码时直接写死；琥珀 = 编译期（如模板）；橙 = 链接期；玫红 = 启动加载期；蓝 = 运行期（如虚函数）；红 = 训练期（由数据训练出来）。' },
      ind: { k: '按间接层数着色', t: '调用的人和真正干活的人之间，隔了几层？', d: '白 = 0 层，直接调用；琥珀 = 1 层，指针、虚表、PImpl；玫红 = 2 层，类型擦除包装、委托链、垃圾回收句柄；红 = 3 层以上，反射、远程调用（RPC）、解释器。每多一层，多一次跳转，也多一次替换的机会。' },
      thread: { k: '按主线着色', t: '七条主线：同一个主题在十一层里反复出现', d: '按概念最主要的那条主线着色。性能与优化贯穿所有层；不确定性与泛化只出现在 L0、L9、L10（比如复杂度、可观测性、评测）；类型与抽象、内存与生命周期在 L0–L2 还只是设计话题，到 L3 才真正动手。' }
    };
    var m = map[P.colorBy];
    var keys = {
      dim: M.DIMS.map(function (x) { return [x.hue, x.n]; }),
      bind: M.BINDS.map(function (x) { return [x.hue, x.n]; }),
      ind: [['#F5EFE6', '0 层'], ['#FFC24B', '1 层'], ['#FF4D8D', '2 层'], ['#FF3B4E', '3+ 层']],
      thread: M.THREADS.map(function (x) { return [x.hue, x.n]; })
    }[P.colorBy];
    var key = keys ? '<div class="key">' + keys.map(function (c) {
      return '<span><i style="background:' + c[0] + ';box-shadow:0 0 7px ' + c[0] + '"></i>' + esc(c[1]) + '</span>';
    }).join('') + '</div>' : '';
    box.innerHTML = '<div class="k">' + M.icon('filter') + '<span>' + m.k + '</span></div><div class="t">' + m.t + '</div><div class="d">' + m.d + '</div>' + key;
    var wrap = document.getElementById('hud-lens');
    if (wrap) wrap.classList.toggle('nokey', !keys);
  }

  function buildLegend() {
    var box = document.getElementById('legend');
    var tbox = document.getElementById('legend-t');
    box.innerHTML = ''; tbox.innerHTML = '';
    M.LAYERS.forEach(function (L) {
      var b = el('button', 'chip on', '<span class="dot" style="background:' + L.hue + ';color:' + L.hue + '"></span>' + L.code);
      b.title = L.n + ' · ' + M.NODES.filter(function (n) { return n.L === L.id; }).length + ' 概念';
      b.onclick = function () {
        atlas.filterLayers[L.id] = !atlas.filterLayers[L.id];
        b.classList.toggle('off', !atlas.filterLayers[L.id]);
        b.classList.toggle('on', atlas.filterLayers[L.id]);
        atlas.applyFilter(); markFilter(); Audio.blip(L.id, false);
      };
      box.appendChild(b);
    });
    M.THREADS.forEach(function (T) {
      var b = el('button', 'chip on', '<span class="dot" style="background:' + T.hue + ';color:' + T.hue + '"></span>' + esc(T.n));
      b.onclick = function () {
        atlas.filterThreads[T.id] = !atlas.filterThreads[T.id];
        b.classList.toggle('off', !atlas.filterThreads[T.id]);
        b.classList.toggle('on', atlas.filterThreads[T.id]);
        atlas.applyFilter(); markFilter();
      };
      tbox.appendChild(b);
    });
  }
  M.syncLegend = function () {
    var box = document.getElementById('legend'), tbox = document.getElementById('legend-t');
    if (!box) return;
    var chips = box.querySelectorAll('.chip');
    M.LAYERS.forEach(function (L, i) {
      if (!chips[i]) return;
      chips[i].classList.toggle('off', !atlas.filterLayers[L.id]);
      chips[i].classList.toggle('on', !!atlas.filterLayers[L.id]);
    });
    if (tbox) {
      var tchips = tbox.querySelectorAll('.chip');
      M.THREADS.forEach(function (T, i) {
        if (!tchips[i]) return;
        tchips[i].classList.toggle('off', !atlas.filterThreads[T.id]);
        tchips[i].classList.toggle('on', !!atlas.filterThreads[T.id]);
      });
    }
    markFilter();
  };

  /* ── 视图切换 ── */
  var built = {};
  M.setView = function (v) {
    if (M.state.view === v) return;
    if (M.traceStop) M.traceStop();
    M.state.view = v;
    document.querySelectorAll('.tab').forEach(function (t) { t.setAttribute('aria-selected', t.dataset.view === v ? 'true' : 'false'); });
    document.querySelectorAll('.view').forEach(function (s) { s.classList.toggle('on', s.id === 'view-' + v); });
    if (v !== 'atlas' && !built[v]) {
      M.Views[v](document.getElementById('view-' + v));
      built[v] = true;
    }
    atlas.visible = (v === 'atlas');
    if (v === 'atlas') { atlas.resize(); atlas.start(); }
    else if (hudOpen) setHubOpen(false);
    if (dockOpen) openDock(false);
    if (v === 'style') { /* 风格页自带全部外观旋钮 */ }
    Audio.sweep();
    M.syncDock();
    var hint = document.getElementById('railhint');
    if (hint) hint.style.display = v === 'atlas' ? 'none' : 'flex';
  };

  /* ── 搜索 ── */
  function buildSearch() {
    var inp = document.getElementById('q');
    var sug = document.getElementById('suggest');
    var clr = document.getElementById('qclr');
    var cur = -1, list = [];
    function render() {
      var q = inp.value.trim().toLowerCase();
      M.state.query = inp.value;
      atlas.query = inp.value; atlas.applyFilter();
      if (M.cardRefresh) M.cardRefresh();
      clr.style.display = q ? 'block' : 'none';
      if (!q) { sug.classList.remove('on'); sug.innerHTML = ''; list = []; return; }
      list = M.NODES.filter(function (n) {
        return (n.n + ' ' + n.e + ' ' + n.d + ' ' + n.p + ' ' + n.i).toLowerCase().indexOf(q) >= 0;
      }).sort(function (a, b) {
        var an = a.n.toLowerCase().indexOf(q) === 0 ? 0 : 1, bn = b.n.toLowerCase().indexOf(q) === 0 ? 0 : 1;
        return an - bn || b.degree - a.degree;
      }).slice(0, 12);
      cur = -1;
      sug.innerHTML = '';
      if (!list.length) {
        sug.innerHTML = '<div style="padding:11px 13px;font-size:12px;color:var(--ink3)">未入库。去「归档器」为它建立坐标 →</div>';
        var b = el('button', '', '<span class="dot" style="background:var(--acc2)"></span>用归档器定位「' + esc(inp.value.trim()) + '」');
        b.onclick = function () { M.setView('classify'); sug.classList.remove('on'); };
        sug.appendChild(b);
      } else {
        list.forEach(function (n, i) {
          var b = el('button', '', '<span class="dot" style="background:' + n.hue + '"></span><span>' + esc(n.n) + '<span style="color:var(--ink3);font-size:10.5px;margin-left:6px">' + esc(n.e) + '</span></span><span class="lc">' + n.layer.code + '</span>');
          b.onclick = function () { pick(n); };
          b.onmouseenter = function () { cur = i; hi(); };
          sug.appendChild(b);
        });
      }
      sug.classList.add('on');
    }
    function hi() { sug.querySelectorAll('button').forEach(function (b, i) { b.classList.toggle('cur', i === cur); }); }
    function pick(n) {
      sug.classList.remove('on');
      inp.value = n.n; M.state.query = n.n; atlas.query = n.n;
      if (M.cardRefresh) M.cardRefresh();
      clr.style.display = 'block';
      if (M.state.view !== 'atlas') M.setView('atlas');
      atlas.filterLayers[n.L] = true;
      n.t.forEach(function (t) { atlas.filterThreads[t] = true; });
      atlas.applyFilter(); M.syncLegend();
      atlas.sel = n.id; atlas.focusNode(n.id, 1.8);
      M.openCard(n.id);
    }
    inp.addEventListener('input', render);
    inp.addEventListener('focus', function () { if (inp.value.trim()) render(); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); cur = Math.min(cur + 1, list.length - 1); hi(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); cur = Math.max(cur - 1, 0); hi(); }
      else if (e.key === 'Enter') { if (list[cur]) pick(list[cur]); else if (list[0]) pick(list[0]); }
      else if (e.key === 'Escape') { sug.classList.remove('on'); inp.blur(); }
    });
    clr.onclick = function () {
      inp.value = ''; M.state.query = ''; atlas.query = ''; atlas.applyFilter();
      if (M.cardRefresh) M.cardRefresh();
      clr.style.display = 'none'; sug.classList.remove('on'); inp.focus();
    };
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search')) sug.classList.remove('on');
    });
  }

  /* ── 启动 ── */
  function boot() {
    M.build();
    M.loadStyle();
    M.applyStyle(true);
    var cv = document.getElementById('sky');
    atlas = new M.Atlas(cv);
    M.atlas = atlas;
    atlas.applyTheme(M.style);
    drawer = document.getElementById('drawer');
    drawer.innerHTML = '<div class="dr-head"></div><div class="dr-body scroll"></div>';
    document.body.appendChild(el('div', 'grain-layer'));

    atlas.onHover = function (id) { if (id) Audio.blip(M.byId[id].L, false); };
    atlas.onSelect = function (id) { if (id) M.openCard(id); else closeCard(); };
    atlas.onDown = function () { Audio.resume(); };
    atlas.onPin = function (id) { M.toast('已固定「' + M.byId[id].n + '」· 双击空白可解除全部固定'); };

    buildRail(); buildHud(); buildLegend(); buildSearch(); buildDock(); M.syncControls(); M.syncStyleUI();
    loadUI(); M.applyUI();
    document.getElementById('stats').innerHTML =
      '<em>' + M.STATS.nodes + '</em> 概念 · <em>' + M.STATS.edges + '</em> 关系 · <em>' + M.STATS.full + '</em> 深卡';

    var TABIC = { atlas: 'atlas', strata: 'strata', cards: 'cards', matrix: 'matrix', classify: 'classify', trace: 'trace', style: 'style' };
    document.querySelectorAll('.tab').forEach(function (t) {
      t.insertAdjacentHTML('afterbegin', M.icon(TABIC[t.dataset.view]));
      t.onclick = function () { M.setView(t.dataset.view); };
    });
    document.querySelector('.search .ico').innerHTML = M.icon('search');
    document.getElementById('qclr').innerHTML = M.icon('x');
    document.getElementById('imm').innerHTML = M.icon('expand');
    var rt = document.getElementById('railtoggle');
    rt.innerHTML = M.icon('panel');
    rt.onclick = function () { M.setUI('rail', !M.ui.rail); };
    M.applyUI();

    var snd = document.getElementById('sound');
    function paintSnd() {
      snd.classList.toggle('on', M.state.sound); snd.classList.toggle('off', !M.state.sound);
      snd.innerHTML = M.icon(M.state.sound ? 'volume' : 'mute');
      snd.title = M.state.sound ? '声音开 · 点击静音' : '已静音 · 点击开启';
      snd.setAttribute('aria-label', snd.title);
      if (styleRefs.snd) styleRefs.snd.classList.toggle('on', M.state.sound);
    }
    snd.onclick = function () {
      M.state.sound = !M.state.sound; Audio.setOn(M.state.sound);
      if (M.state.sound) { Audio.resume(); Audio.sweep(); }
      paintSnd(); M.toast(M.state.sound ? '声音已开启' : '已静音');
    };
    paintSnd();

    document.getElementById('imm').onclick = function () { M.setImmersive(!document.body.classList.contains('immersive')); };

    var rz;
    window.addEventListener('resize', function () {
      clearTimeout(rz); rz = setTimeout(function () { atlas.resize(); }, 120);
    });
    if (window.ResizeObserver) new ResizeObserver(function () { atlas.resize(); }).observe(document.getElementById('stage'));

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (M.lbClose) { M.lbClose(); return; }
        if (document.body.classList.contains('immersive')) {
          if (dockOpen) { openDock(false); return; }
          M.setImmersive(false); return;
        }
        if (hudOpen) { setHubOpen(false); return; }
        closeCard(); return;
      }
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      var keys = { '1': 'atlas', '2': 'strata', '3': 'cards', '4': 'matrix', '5': 'classify', '6': 'trace', '7': 'style' };
      if (keys[e.key]) { M.setView(keys[e.key]); }
      else if (e.key === '/') { e.preventDefault(); document.getElementById('q').focus(); }
      else if (e.key === 'f' || e.key === 'F') { M.setImmersive(!document.body.classList.contains('immersive')); }
      else if (e.key === 'c' || e.key === 'C') { M.setUI('rail', !M.ui.rail); }
      else if (e.key === 'r' || e.key === 'R') { atlas.reset(); }
      else if (M.state.view === 'trace' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        var btns = document.querySelectorAll('#view-trace .tr-nav .btn');
        if (e.key === 'ArrowRight' && btns[1]) btns[1].click();
        if (e.key === 'ArrowLeft' && btns[0]) btns[0].click();
      }
    });
    document.addEventListener('pointerdown', function () { Audio.resume(); }, { once: true });

    atlas.start();
    var bar = document.querySelector('.boot .bar i');
    var steps = [28, 55, 82, 100], t0 = performance.now(), done = false, iv;
    function finish() {
      if (done) return; done = true;
      clearInterval(iv);
      var b = document.getElementById('boot');
      if (b) { b.classList.add('gone'); setTimeout(function () { if (b.parentNode) b.remove(); }, 800); }
      var touchUI = window.innerWidth <= 760 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      M.toast(touchUI ? '轻点节点看卡片 · 单指平移 · 双指缩放' : '点击节点看卡片 · 拖拽平移 · 滚轮缩放 · 按 C 唤出控制台');
    }
    /* 后台标签页的定时器会被节流，所以按真实耗时判定，并在页面转前台时立即收尾 */
    iv = setInterval(function () {
      var e = performance.now() - t0;
      if (bar) bar.style.width = steps[Math.min(steps.length - 1, Math.floor(e / 220))] + '%';
      if (e >= 1180) finish();
    }, 220);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && performance.now() - t0 > 700) finish();
    });
    setTimeout(finish, 2600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.MP);
