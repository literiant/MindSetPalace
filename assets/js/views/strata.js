/* 思维宫殿 · 视图 · 层析 */
(function (M) {
  var el = M.el, esc = M.esc, chip = M.Views.chip;
  function strata(root) {
    root.innerHTML = '';
    var page = el('div', 'page');
    var head = el('div', 'page-head',
      '<div class="k">Strata · 总纲与层析</div><h1>四个维度，<em>三条元轴</em>，十一层坐标</h1>' +
      '<p>十一层不是课程表，而是一张坐标系：从 L0（怎么想问题）一路排到 L10（让机器从数据里学）。先读上面三组总纲卡片——三条元轴、L2–L10 的层级直觉、跨层与闭环——它们用大白话讲清这些技术为什么存在；再往下逐层看，每一层都在回答什么问题。</p>');
    page.appendChild(head);

    var GROUPS = [
      { id: 'axis', no: '01', n: '三条元轴', e: 'META AXES' },
      { id: 'layer', no: '02', n: '层级直觉 · L2–L10', e: 'LAYER INSIGHTS' },
      { id: 'bridge', no: '03', n: '跨层与闭环', e: 'CROSS-LAYER' }
    ];
    GROUPS.forEach(function (G) {
      var cards = M.INSIGHTS.filter(function (ins) { return (ins.g || 'layer') === G.id; });
      if (!cards.length) return;
      var wrap = el('div', 'creed-group');
      wrap.appendChild(el('div', 'creed-h',
        '<span class="c-no">' + G.no + '</span><span class="c-k">' + G.n + '</span><span class="c-e">' + G.e + '</span>'));
      var grid = el('div', 'creed creed-' + G.id);
      cards.forEach(function (ins) {
        grid.appendChild(el('div', 'c', '<div class="k">' + esc(ins.k) + '</div><div class="t">' + esc(ins.t) + '</div><div class="d">' + esc(ins.d) + '</div>'));
      });
      wrap.appendChild(grid);
      page.appendChild(wrap);
    });

    var q3 = el('div', 'qthree');
    M.QUESTIONS.forEach(function (q, i) { q3.appendChild(el('div', '', '<span style="font-family:var(--mono);font-size:10px;color:var(--acc2);display:block;margin-bottom:4px">自检 0' + (i + 1) + '</span>' + esc(q))); });
    page.appendChild(q3);

    var axes = el('div', 'panel');
    axes.style.margin = '20px 0 26px';
    axes.innerHTML = '<div class="k" style="font-family:var(--mono);font-size:10px;letter-spacing:.24em;color:var(--acc)">META AXES · 三条元轴</div>';
    var ag = el('div', ''); ag.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-top:12px';
    M.AXES.forEach(function (a) {
      var d = el('div', '');
      d.innerHTML = '<div style="font-family:var(--serif);font-size:17px;font-weight:700">' + esc(a.n) + ' <span style="font-family:var(--mono);font-size:9px;color:var(--ink3);letter-spacing:.1em">' + esc(a.e) + '</span></div>' +
        '<div style="font-size:12px;color:var(--warn);margin:3px 0 6px">' + esc(a.q) + '</div>' +
        '<div style="font-size:12.2px;color:var(--ink2);line-height:1.72">' + esc(a.insight) + '</div>';
      ag.appendChild(d);
    });
    axes.appendChild(ag);
    page.appendChild(axes);

    var list = el('div', 'strata');
    M.LAYERS.forEach(function (L) {
      var s = el('div', 'stratum');
      s.style.setProperty('--sh', L.hue);
      var left = el('div', 'st-left',
        '<div class="code">' + L.code + '</div><div class="nm">' + esc(L.n) + '</div><div class="en">' + esc(L.e) + '</div>' +
        '<div class="dim">' + esc(M.DIMS.filter(function (d) { return d.id === L.dim; })[0].n) + '维度</div>');
      var right = el('div', 'st-right');
      right.appendChild(el('div', 'st-q', '<b>这一层在回答：</b>' + esc(L.q)));
      var doms = el('div', 'domains');
      var nodes = M.NODES.filter(function (n) { return n.L === L.id; });
      var groups = {};
      nodes.forEach(function (n) { (groups[n.d] = groups[n.d] || []).push(n); });
      Object.keys(groups).forEach(function (k) {
        var d = el('div', 'dom', '<div class="dh">' + esc(k) + ' · ' + groups[k].length + '</div>');
        var items = el('div', 'items');
        groups[k].sort(function (a, b) { return b.degree - a.degree; }).forEach(function (n) { items.appendChild(chip(n, n.degree >= 10 ? ' hot' : '')); });
        d.appendChild(items); doms.appendChild(d);
      });
      right.appendChild(doms);
      s.appendChild(left); s.appendChild(right);
      list.appendChild(s);
    });
    page.appendChild(list);
    root.appendChild(page);

    var items = [].slice.call(list.querySelectorAll('.stratum'));
    items.forEach(function (s, i) { s.style.transitionDelay = (i % 4) * 55 + 'ms'; });
    var pending = items.slice();
    function reveal() {
      if (!pending.length) return;
      var rt = root.getBoundingClientRect().top, vh = root.clientHeight || 800;
      pending = pending.filter(function (s) {
        if (s.getBoundingClientRect().top - rt < vh * 1.02) { s.classList.add('rev'); return false; }
        return true;
      });
    }
    reveal();
    root.addEventListener('scroll', reveal, { passive: true });
    window.addEventListener('resize', reveal);
  }

  /* ── 卡片 ── */

  M.Views.register({ id: 'strata', n: '层析', en: 'STRATA', icon: 'strata', build: strata });
})(window.MP);
