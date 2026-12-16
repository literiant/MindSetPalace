/* ═══ 思维宫殿 · 概念卡片抽屉 ═══ */
(function (M) {
  var el = M.el, esc = M.esc;
  var drawer = null;

  function bindName(id) { return M.BINDS.filter(function (b) { return b.id === id; })[0]; }
  function threadsOf(n) {
    return n.t.map(function (t) { return M.THREADS.filter(function (x) { return x.id === t; })[0]; });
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
  function close() {
    if (!drawer) return;
    drawer.classList.remove('on');
    document.body.classList.remove('card-open');
    if (M.atlas) M.atlas.sel = null;
  }
  function open(id) {
    if (!id) { close(); return; }
    var n = M.byId[id]; if (!n || !drawer) return;
    if (M.atlas) { M.atlas.sel = id; if (M.state.view === 'atlas') M.atlas.focusNode(id); }
    M.Audio.blip(n.L, true);
    drawer.style.setProperty('--nh', n.hue);
    var bind = bindName(n.b);
    var head = drawer.querySelector('.dr-head');
    head.innerHTML = '<button class="close" aria-label="关闭">' + M.icon('x') + '</button>' +
      '<div class="dr-coord"><span class="lc">' + n.layer.code + '</span><span class="dm">' + esc(n.layer.n) + '</span><span class="dm">·</span><span class="dm">' + esc(M.DIMS.filter(function (d) { return d.id === n.dim; })[0].n) + '维度</span><span class="dm">·</span><span class="dm">' + esc(n.d) + '</span>' + ((n.r || n.code) ? '<span class="dm deep">深卡</span>' : '') + '</div>' +
      '<h2>' + esc(n.n) + '</h2><div class="en">' + esc(n.e) + '</div>';
    head.querySelector('.close').onclick = close;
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
    threadsOf(n).forEach(function (T) {
      var b = el('button', 'lnk', '<span class="dot" style="background:' + T.hue + '"></span>' + esc(T.n));
      b.onclick = function () { close(); M.Router.set('matrix', { layer: n.L, thread: T.id }); };
      tr.appendChild(b);
    });
    th.appendChild(tr); body.appendChild(th);
    var act = el('div', 'btnrow');
    var foc = el('button', 'btn acc', M.icon('crosshair') + '<span>在星图中聚焦</span>');
    foc.onclick = function () { M.Router.set('atlas'); if (M.atlas) { M.atlas.sel = id; M.atlas.focusNode(id, 2.0); } };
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
  }
  M.Drawer = {
    init: function () {
      drawer = document.getElementById('drawer');
      drawer.innerHTML = '<div class="dr-head"></div><div class="dr-body scroll"></div>';
    },
    open: open,
    close: close
  };
})(window.MP = window.MP || {});