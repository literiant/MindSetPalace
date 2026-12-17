/* ═══ 思维宫殿 · 概念卡片抽屉 ═══
   移动端为三段式底部卡片：半屏 → 上拉近全屏 / 下拉收起；
   卡片头支持按住拖拽，桌面端保持左侧固定卡片。 */
(function (M) {
  var el = M.el, esc = M.esc;
  var drawer = null, head = null, bodyEl = null, grip = null;
  var currentId = null;
  var pinnedId = null;
  var snap = 'half';
  var drag = null;
  var MOBILE = function () { return window.innerWidth <= 900; };
  var MIN_PEEK = 76;

  function bindName(id) { return M.BINDS.filter(function (b) { return b.id === id; })[0]; }
  function threadsOf(n) {
    return n.t.map(function (t) { return M.THREADS.filter(function (x) { return x.id === t; })[0]; });
  }
  function termHTML(n) {
    var zh = M.TERM_ZH && M.TERM_ZH[n.id];
    return esc(M.enOf ? M.enOf(n) : n.e) + (zh ? ' <span class="zh">· ' + esc(zh) + '</span>' : '');
  }
  function linksRow(ids, cls) {
    var row = el('div', 'links');
    ids.forEach(function (id) {
      var n = M.byId[id]; if (!n) return;
      var b = el('button', 'lnk' + (cls ? ' ' + cls : ''), '<span class="dot" style="background:' + n.hue + '"></span>' + esc(n.n));
      b.onclick = function () { M.Drawer.open(id); };
      b.onmouseenter = function () { if (M.atlas) M.atlas.hover = id; };
      row.appendChild(b);
    });
    if (!ids.length) row.appendChild(el('span', '', '<span style="font-size:11.5px;color:var(--ink3)">— 暂无 —</span>'));
    return row;
  }
  function section(icon, title, note) {
    return '<h4 title="' + esc(note) + '" aria-label="' + esc(title + '：' + note) + '">' + M.icon(icon) + '<span>' + esc(title) + '</span></h4>';
  }
  function updatePin() {
    if (!head) return;
    var b = head.querySelector('.pin'); if (!b) return;
    var on = !!(currentId && pinnedId === currentId);
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.title = on ? '取消固定卡片' : '固定卡片（点击外部不收起）';
    b.setAttribute('aria-label', on ? '取消固定卡片' : '固定卡片');
  }
  function clearSnapClasses() {
    drawer.classList.remove('snap-full', 'snap-half', 'snap-min', 'dragging');
    drawer.style.height = '';
  }
  function setSnap(state) {
    drag = null;
    drawer.classList.remove('dragging', 'snap-full', 'snap-half', 'snap-min');
    drawer.style.height = '';
    snap = state;
    drawer.classList.add('snap-' + state);
  }
  function close() {
    if (!drawer) return;
    drag = null;
    clearSnapClasses();
    drawer.classList.remove('on');
    document.body.classList.remove('card-open');
    pinnedId = null; currentId = null;
    if (M.atlas) M.atlas.sel = null;
  }
  /* 点击卡片外区域：移动端自动收起到最底部，桌面端直接关闭；pin 住时不响应 */
  function dismiss() {
    if (!drawer || !drawer.classList.contains('on') || pinnedId) return;
    if (MOBILE()) {
      if (snap !== 'min') setSnap('min');
    } else {
      close();
    }
  }
  function stageHeight() {
    var stage = document.getElementById('stage');
    return (stage ? stage.clientHeight : window.innerHeight) || window.innerHeight;
  }
  function startDrag(e) {
    if (!MOBILE() || !drawer.classList.contains('on')) return;
    if (e.target && e.target.closest && e.target.closest('button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    var rect = drawer.getBoundingClientRect();
    drag = { y: e.clientY, h: rect.height, id: e.pointerId, target: e.currentTarget };
    drawer.classList.add('dragging');
    drawer.classList.remove('snap-full', 'snap-half', 'snap-min');
    drawer.style.height = rect.height + 'px';
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function moveDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var H = stageHeight();
    var maxH = H - 12;
    var h = drag.h + (drag.y - e.clientY);
    h = Math.max(MIN_PEEK, Math.min(maxH, h));
    drawer.style.height = h + 'px';
    if (e.cancelable) e.preventDefault();
  }
  function endDrag(e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    var H = stageHeight();
    var h = drawer.getBoundingClientRect().height;
    var maxH = H - 12;
    var halfH = H * 0.58;
    var target = 'half';
    /* 吸附到最近的半屏 / 近全屏 / 收起三个停靠点 */
    if (h < (MIN_PEEK + halfH) / 2) target = 'min';
    else if (h > (halfH + maxH) / 2) target = 'full';
    try { if (drag.target && drag.target.releasePointerCapture) drag.target.releasePointerCapture(drag.id); } catch (err) {}
    setSnap(target);
  }
  function open(id) {
    if (!id) { close(); return; }
    var n = M.byId[id]; if (!n || !drawer) return;
    if (pinnedId && pinnedId !== id) pinnedId = null;
    currentId = id;
    if (M.atlas) { M.atlas.sel = id; if (M.state.view === 'atlas') M.atlas.focusNode(id); }
    M.Audio.blip(n.L, true);
    drawer.style.setProperty('--nh', n.hue);
    var bind = bindName(n.b);
    head.innerHTML =
      '<div class="dr-actions">' +
        '<button class="pin" type="button" aria-label="固定卡片" aria-pressed="false">' + M.icon('pin') + '</button>' +
        '<button class="close" type="button" aria-label="关闭">' + M.icon('x') + '</button>' +
      '</div>' +
      '<div class="dr-coord"><span class="lc">' + n.layer.code + '</span><span class="dm">' + esc(n.layer.n) + '</span><span class="dm">·</span><span class="dm">' + esc(M.DIMS.filter(function (d) { return d.id === n.dim; })[0].n) + '维度</span><span class="dm">·</span><span class="dm">' + esc(n.d) + '</span>' + ((n.r || n.code) ? '<span class="dm deep">深卡</span>' : '') + '</div>' +
      '<h2>' + esc(n.n) + '</h2><div class="en">' + termHTML(n) + '</div>';
    head.querySelector('.close').onclick = close;
    head.querySelector('.pin').onclick = function (e) {
      e.stopPropagation();
      if (pinnedId === id) { pinnedId = null; M.toast('已取消固定「' + n.n + '」'); }
      else { pinnedId = id; M.toast('已固定「' + n.n + '」· 点击外部不会收起'); }
      updatePin();
    };
    updatePin();
    bodyEl.innerHTML = '';
    if (bind) {
      var axes = el('div', 'axes axes-single');
      var bi = M.BINDS.findIndex(function (b) { return b.id === n.b; });
      axes.innerHTML =
        '<div class="ax"><span class="k">绑定时机</span><span class="v">' + esc(bind.n) + '</span><div class="bar"><i style="width:' + ((bi + 1) / 6 * 100) + '%;background:' + bind.hue + '"></i></div></div>';
      bodyEl.appendChild(axes);
    }
    if (n.x && n.x > 0) {
      var ind = el('div', 'sec indep');
      ind.innerHTML = section('layout', '间接层', '调用者与真正干活的人之间隔了几层') +
        '<div class="indep-box"><span class="v">' + n.x + ' 层</span><div class="bar"><i style="width:' + Math.min(100, n.x / 3 * 100) + '%"></i></div></div>';
      bodyEl.appendChild(ind);
    }
    bodyEl.appendChild(el('div', 'sec def', section('book', '定义', '这个概念是什么') + '<p>' + esc((M.DEFS && M.DEFS[n.id]) || n.i) + '</p>'));
    bodyEl.appendChild(el('div', 'sec', section('question', '问题背景', '没有它会怎样') + '<p>' + esc(n.p) + '</p>'));
    bodyEl.appendChild(el('div', 'sec', section('bulb', '核心思想', '它怎么解决') + '<p>' + esc(n.i) + '</p>'));
    bodyEl.appendChild(el('div', 'sec', section('cpu', '底层实现', '依赖的机制') + '<p>' + esc(n.m) + '</p>'));
    if (n.r) bodyEl.appendChild(el('div', 'sec', section('activity', '运行时账单', '运行时付出的代价') + '<p>' + esc(n.r) + '</p>'));
    if (n.o) bodyEl.appendChild(el('div', 'sec', section('key', '所有权与状态', '元轴 C：谁负责释放、谁有资格改') + '<p>' + esc(n.o) + '</p>'));
    if (n.code) {
      var cs = el('div', 'sec', section('code', '最小实现', '手写玩具版'));
      var pre = el('pre', 'code'); pre.textContent = n.code; cs.appendChild(pre); bodyEl.appendChild(cs);
    }
    var dep = el('div', 'sec', section('branch', '依赖', '它站在谁的肩膀上')); dep.appendChild(linksRow(n.dep)); bodyEl.appendChild(dep);
    var cf = el('div', 'sec', '<h4 style="color:var(--danger)" title="名字像，机制不同" aria-label="易混淆：名字像，机制不同">' + M.icon('alert') + '<span>易混淆</span></h4>'); cf.appendChild(linksRow(n.cf, 'cf')); bodyEl.appendChild(cf);
    var co = el('div', 'sec', '<h4 style="color:var(--ok)" title="与谁一起用" aria-label="可组合：与谁一起用">' + M.icon('link') + '<span>可组合</span></h4>'); co.appendChild(linksRow(n.co)); bodyEl.appendChild(co);
    if (n.u && n.u.length) {
      var us = el('div', 'sec', section('tag', '实际应用', '真实工程里的落点'));
      var u = el('div', 'uses'); n.u.forEach(function (x) { u.appendChild(el('span', '', esc(x))); });
      us.appendChild(u); bodyEl.appendChild(us);
    }
    bodyEl.appendChild(el('div', 'sec cost', section('scale', '代价', '强制项') + '<p>' + esc(n.c) + '</p>'));
    bodyEl.appendChild(el('div', 'sec bound', section('ban', '边界', '什么时候不该用') + '<p>' + esc(n.bd) + '</p>'));
    var th = el('div', 'sec', section('merge', '所属主线', '它横跨哪些主线'));
    var tr = el('div', 'links');
    threadsOf(n).forEach(function (T) {
      var b = el('button', 'lnk', '<span class="dot" style="background:' + T.hue + '"></span>' + esc(T.n));
      b.onclick = function () { close(); M.Router.set('matrix', { layer: n.L, thread: T.id }); };
      tr.appendChild(b);
    });
    th.appendChild(tr); bodyEl.appendChild(th);
    var act = el('div', 'btnrow');
    var foc = el('button', 'btn acc', M.icon('crosshair') + '<span>在星图中聚焦</span>');
    foc.onclick = function () { M.Router.set('atlas'); if (M.atlas) { M.atlas.sel = id; M.atlas.focusNode(id, 2.0); } };
    var cp = el('button', 'btn', M.icon('copy') + '<span>复制这张卡</span>');
    cp.onclick = function () {
      var zh = M.TERM_ZH && M.TERM_ZH[n.id];
      var txt = '# ' + n.n + '（' + (M.enOf ? M.enOf(n) : n.e) + (zh ? ' · ' + zh : '') + '）\n\n' +
        '- 定义：' + ((M.DEFS && M.DEFS[n.id]) || n.i) + '\n' +
        '- 坐标：' + n.layer.code + ' ' + n.layer.n + ' / ' + n.d + ' / ' + M.DIMS.filter(function (d) { return d.id === n.dim; })[0].n + '维度\n' +
        '- 元轴：绑定 ' + bind.n + (n.x > 0 ? ' · 间接 ' + n.x + ' 层' : '') + ' · ' + n.o + '\n' +
        '- 问题背景：' + n.p + '\n- 核心思想：' + n.i + '\n- 实现：' + n.m + '\n' +
        (n.r ? '- 运行时：' + n.r + '\n' : '') +
        '- 依赖：' + n.dep.map(function (i) { return M.byId[i].n; }).join('、') + '\n' +
        '- 易混：' + n.cf.map(function (i) { return M.byId[i].n; }).join('、') + '\n' +
        '- 可组合：' + n.co.map(function (i) { return M.byId[i].n; }).join('、') + '\n' +
        '- 代价：' + n.c + '\n- 边界：' + n.bd + '\n';
      M.copy(txt); M.toast('已复制「' + n.n + '」卡片');
    };
    act.appendChild(foc); act.appendChild(cp); bodyEl.appendChild(act);
    bodyEl.scrollTop = 0;
    drawer.classList.add('on');
    document.body.classList.add('card-open');
    if (MOBILE()) setSnap('half'); else clearSnapClasses();
  }
  function bindDrag(node) {
    if (!node) return;
    node.addEventListener('pointerdown', startDrag);
    node.addEventListener('pointermove', moveDrag);
    node.addEventListener('pointerup', endDrag);
    node.addEventListener('pointercancel', endDrag);
  }
  M.Drawer = {
    init: function () {
      drawer = document.getElementById('drawer');
      drawer.innerHTML = '<div class="dr-grip" aria-hidden="true"><i></i></div><div class="dr-head"></div><div class="dr-body scroll"></div>';
      head = drawer.querySelector('.dr-head');
      bodyEl = drawer.querySelector('.dr-body');
      grip = drawer.querySelector('.dr-grip');
      bindDrag(head); bindDrag(grip);
      document.addEventListener('pointerdown', function (e) {
        if (!drawer || !drawer.classList.contains('on')) return;
        if (pinnedId) return;
        if (drawer.contains(e.target)) return;
        dismiss();
      }, true);
    },
    open: open,
    close: close,
    dismiss: dismiss,
    snap: function () { return snap; },
    isOpen: function () { return !!(drawer && drawer.classList.contains('on')); },
    isPinned: function () { return !!(pinnedId && currentId && pinnedId === currentId); }
  };
})(window.MP = window.MP || {});