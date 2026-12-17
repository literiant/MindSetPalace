/* 思维宫殿 · 视图 · 卡片 */
(function (M) {
  var el = M.el, esc = M.esc, chip = M.Views.chip;
  function termHTML(n) {
    var zh = M.TERM_ZH && M.TERM_ZH[n.id];
    return esc(M.enOf ? M.enOf(n) : n.e) + (zh ? ' <span class="zh">· ' + esc(zh) + '</span>' : '');
  }
  function cards(root, api) {
    root.innerHTML = '';
    var page = el('div', 'page');
    page.appendChild(el('div', 'page-head',
      '<div class="k">Cards · 身份认知卡片</div><h1>每张卡片都必须回答<em>代价与边界</em></h1>' +
      '<p>没有「什么时候不该用」的卡片只是词典条目。这里 ' + M.STATS.nodes + ' 张卡片全部带代价与反例；' + M.STATS.full + ' 张附运行时账单或最小实现。</p>'));

    var bar = el('div', 'toolbar');
    function sel(id, opts) {
      var s = el('select', ''); s.id = id;
      opts.forEach(function (o) { var op = el('option', '', esc(o[1])); op.value = o[0]; s.appendChild(op); });
      s.style.width = 'auto'; s.style.minWidth = '128px';
      return s;
    }
    var fL = sel('cf-l', [['all', '全部层级']].concat(M.LAYERS.map(function (l) { return [String(l.id), l.code + ' · ' + l.n]; })));
    var fT = sel('cf-t', [['all', '全部主线']].concat(M.THREADS.map(function (t) { return [t.id, t.n]; })));
    var fD = sel('cf-d', [['all', '全部维度']].concat(M.DIMS.map(function (d) { return [d.id, d.n + '维度']; })));
    var fS = sel('cf-s', [['layer', '按层级'], ['deg', '按关联度'], ['ind', '按间接层'], ['name', '按名称']]);
    var deep = el('button', 'btn', M.il('sparkle', '只看深卡'));
    var rnd = el('button', 'btn acc', M.il('dice', '随机抽一张'));
    var cnt = el('span', 'statline');
    bar.appendChild(fL); bar.appendChild(fT); bar.appendChild(fD); bar.appendChild(fS);
    bar.appendChild(deep); bar.appendChild(rnd); bar.appendChild(el('span', 'sp')); bar.appendChild(cnt);
    page.appendChild(bar);

    var grid = el('div', 'cards');
    page.appendChild(grid);
    var empty = el('div', 'empty', '没有匹配的卡片。放宽筛选，或清空顶栏搜索。');
    empty.style.display = 'none'; page.appendChild(empty);
    root.appendChild(page);

    var onlyDeep = false;
    function filtered() {
      var q = (M.state.query || '').trim().toLowerCase();
      var arr = M.NODES.filter(function (n) {
        if (fL.value !== 'all' && n.L !== +fL.value) return false;
        if (fT.value !== 'all' && n.t.indexOf(fT.value) < 0) return false;
        if (fD.value !== 'all' && n.dim !== fD.value) return false;
        if (onlyDeep && !(n.r || n.code)) return false;
        if (q && (n.n + ' ' + (M.enOf ? M.enOf(n) : n.e) + ' ' + ((M.DEFS && M.DEFS[n.id]) || '') + ' ' + n.d + ' ' + n.p + ' ' + n.i + ' ' + n.c).toLowerCase().indexOf(q) < 0) return false;
        return true;
      });
      var s = fS.value;
      arr.sort(function (a, b) {
        if (s === 'deg') return b.degree - a.degree;
        if (s === 'ind') return b.x - a.x || a.L - b.L;
        if (s === 'name') return a.n.localeCompare(b.n, 'zh');
        return a.L - b.L || b.degree - a.degree;
      });
      return arr;
    }
    function render() {
      var arr = filtered();
      grid.innerHTML = '';
      arr.forEach(function (n) {
        var c = el('div', 'kcard');
        c.style.setProperty('--ch', n.hue);
        var deepTag = (n.r || n.code) ? '<span class="deep" title="附运行时账单或最小实现">深卡</span>' : '';
        c.innerHTML =
          '<div class="kc-top"><span class="lc">' + n.layer.code + '</span><span class="tg">' + esc(n.d) + '</span>' + deepTag + '</div>' +
          '<h3>' + esc(n.n) + '</h3><div class="en">' + termHTML(n) + '</div>' +
          '<div class="ksec k-prob"><span class="kl">问题</span><p>' + esc(n.p) + '</p></div>' +
          '<div class="ksec k-idea"><span class="kl">思想</span><p>' + esc(n.i) + '</p></div>' +
          '<div class="ksec k-cost"><span class="kl">代价</span><p>' + esc(n.c) + '</p></div>' +
          '<div class="ksec k-bound"><span class="kl">边界</span><p>' + esc(n.bd) + '</p></div>' +
          '<div class="foot">' + n.t.map(function (t) { return '<span class="tg">' + esc(M.THREADS.filter(function (x) { return x.id === t; })[0].n) + '</span>'; }).join('') +
          '<span class="tg" style="color:var(--acc2)">' + esc(M.BINDS.filter(function (b) { return b.id === n.b; })[0].n) + '</span>' +
          (n.x > 0 ? '<span class="tg" style="color:var(--danger)">' + n.x + ' 层间接</span>' : '') + '</div>';
        c.onclick = function () { M.Drawer.open(n.id); };
        grid.appendChild(c);
      });
      cnt.innerHTML = '<em>' + arr.length + '</em> / ' + M.STATS.nodes + ' 张';
      empty.style.display = arr.length ? 'none' : 'block';
    }
    [fL, fT, fD, fS].forEach(function (s) { s.onchange = render; });
    deep.onclick = function () {
      onlyDeep = !onlyDeep;
      deep.classList.toggle('acc', onlyDeep);
      deep.innerHTML = M.il('sparkle', onlyDeep ? '显示全部' : '只看深卡');
      render();
    };
    rnd.onclick = function () {
      var pool = filtered();
      if (!pool.length) pool = M.NODES;
      var n = pool[Math.floor(Math.random() * pool.length)];
      M.Drawer.open(n.id); M.toast('随机抽检：' + n.n + ' —— 试着不看卡片说出它的代价与反例');
    };
    M.on('search:changed', render);
    render();
  }

  /* ── 矩阵 ── */

  M.Views.register({ id: 'cards', n: '卡片', en: 'CARDS', icon: 'cards', build: cards });
})(window.MP);
