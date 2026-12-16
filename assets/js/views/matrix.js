/* 思维宫殿 · 视图 · 矩阵 */
(function (M) {
  var el = M.el, esc = M.esc, chip = M.Views.chip;
  function matrix(root, api) {
    root.innerHTML = '';
    var page = el('div', 'page');
    page.appendChild(el('div', 'page-head',
      '<div class="k">Matrix · 层 × 主线</div><h1>纵向是坐标，<em>横向是贯穿</em></h1>' +
      '<p>每格是「该层中属于该主线的概念数」。颜色越亮，说明这条主线在那一层越密集。空白格不是缺失，是这条主线本来就不在那一层展开——这本身就是信息。点击格子查看具体概念。</p>'));
    var wrap = el('div', 'matrix-wrap scroll');
    var tb = el('table', 'matrix');
    var thead = el('thead'); var hr = el('tr');
    hr.appendChild(el('th', 'rowh', '层级 \\ 主线'));
    M.THREADS.forEach(function (t) {
      var th = el('th', 'colh', esc(t.n) + (t.isNew ? ' ★' : ''));
      th.style.color = t.hue; hr.appendChild(th);
    });
    thead.appendChild(hr); tb.appendChild(thead);
    var tbody = el('tbody');
    var detail = el('div', 'panel mx-detail');
    detail.innerHTML = '<div style="font-family:var(--mono);font-size:10px;letter-spacing:.18em;color:var(--acc)">CELL INSPECTOR</div><div style="color:var(--ink2);font-size:12.5px;margin-top:6px">点击任意格子，查看该层该主线下的概念。</div>';
    var max = 1;
    var grid = M.LAYERS.map(function (L) {
      return M.THREADS.map(function (T) {
        var ns = M.NODES.filter(function (n) { return n.L === L.id && n.t.indexOf(T.id) >= 0; });
        if (ns.length > max) max = ns.length;
        return ns;
      });
    });
    var cells = [];
    function inspect(li, ti) {
      var L = M.LAYERS[li], T = M.THREADS[ti], ns = grid[li][ti];
      if (!ns.length) return;
      cells.forEach(function (r) { r.forEach(function (c) { c.classList.remove('sel'); }); });
      cells[li][ti].classList.add('sel');
      detail.innerHTML = '<div style="font-family:var(--mono);font-size:10px;letter-spacing:.18em;color:' + L.hue + '">' + L.code + ' × ' + esc(T.n) + ' · ' + ns.length + ' 个概念</div>' +
        '<div style="font-size:12.5px;color:var(--ink2);margin-top:5px">' + esc(T.q) + '</div>';
      var items = el('div', 'items');
      ns.slice().sort(function (a, b) { return b.degree - a.degree; }).forEach(function (n) { items.appendChild(chip(n)); });
      detail.appendChild(items);
      detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    api.onShow = function (p) {
      if (!p) return;
      var li = M.LAYERS.findIndex(function (l) { return l.id === p.layer; });
      var ti = M.THREADS.findIndex(function (t) { return t.id === p.thread; });
      if (li < 0 || ti < 0) return;
      inspect(li, ti);
    };
    M.LAYERS.forEach(function (L, li) {
      var tr = el('tr');
      var th = el('th', 'rowh', '<span class="lc">' + L.code + '</span><span class="nm">' + esc(L.n) + '</span>');
      th.style.setProperty('--mh', L.hue); tr.appendChild(th);
      var rowCells = [];
      M.THREADS.forEach(function (T, ti) {
        var ns = grid[li][ti];
        var td = el('td', 'cell' + (ns.length ? '' : ' zero'), ns.length ? String(ns.length) : '·');
        var inten = ns.length / max;
        if (ns.length) {
          td.style.background = M.rgba(L.hue, .1 + inten * .62);
          td.style.borderColor = M.rgba(T.hue, .2 + inten * .3);
        }
        td.title = L.code + ' × ' + T.n + '：' + ns.length + ' 个概念';
        if (ns.length) td.onclick = function () { inspect(li, ti); };
        tr.appendChild(td); rowCells.push(td);
      });
      cells.push(rowCells);
      tbody.appendChild(tr);
    });
    tb.appendChild(tbody); wrap.appendChild(tb); page.appendChild(wrap);
    page.appendChild(el('div', '', '<div style="height:18px"></div>'));
    page.appendChild(detail);

    var legend = el('div', 'panel');
    legend.style.marginTop = '16px';
    legend.innerHTML = '<div style="font-family:var(--mono);font-size:10px;letter-spacing:.18em;color:var(--acc)">READING · 怎么读这张表</div>' +
      '<div style="font-size:12.8px;color:var(--ink2);line-height:1.8;margin-top:8px">' +
      '· <b style="color:var(--ink)">性能与优化</b> 横跨全部十一层：不管在哪一层，都会问“能不能更快、更省”。<br>' +
      '· <b style="color:var(--ink)">不确定性与泛化</b> 只出现在 L0 / L9 / L10：前六条主线大多假设“对错能说清”，这一条处理“只能靠数据估计”的情况。<br>' +
      '· <b style="color:var(--ink)">内存与生命周期</b> 在 L3–L8 很密集，L0–L2 却几乎空白：设计阶段只谈“谁拥有它”，到实现和运行阶段才真正为它付账单。<br>' +
      '· 空白格不是漏洞：有些主题在某一层本来就不展开，硬塞进去反而说明分类没想清楚。</div>';
    page.appendChild(legend);
    root.appendChild(page);
  }

  /* ── 归档器 ── */
  var TREE = [
    { q: '它描述的是一种组织程序的整体方式吗？', hint: '例如：面向对象、函数式、数据导向', L: 1 },
    { q: '它描述的是一种设计原则或抽象思想吗？', hint: '例如：封装、组合、依赖倒置、契约', L: 2 },
    { q: '它是为解决特定问题而形成的技术方案吗？', hint: '例如：类型擦除、RAII、CRTP、PImpl', L: 3 },
    { q: '它描述的是语言本身提供的能力与规则吗？', hint: '例如：模板、虚函数、引用折叠、值类别', L: 4 },
    { q: '它是具体语法或标准库 API 吗？', hint: '例如：vector、LINQ、string_view', L: 5 },
    { q: '它关乎源码如何变成可执行物吗？', hint: '例如：链接、ODR、ABI、JIT、CMake', L: 6 },
    { q: '它关乎程序启动后运行时做了什么吗？', hint: '例如：虚表、栈帧、GC、栈展开', L: 7 },
    { q: '它关乎机器与操作系统环境吗？', hint: '例如：缓存行、内存序、虚拟内存、SIMD', L: 8 },
    { q: '它关乎一群人如何长期维护系统吗？', hint: '例如：架构、幂等、熔断、可观测性', L: 9 },
    { q: '它关乎从数据中搜出规则吗？', hint: '例如：注意力、泛化、量化、分布偏移', L: 10 }
  ];


  M.Views.register({ id: 'matrix', n: '矩阵', en: 'MATRIX', icon: 'matrix', build: matrix });
})(window.MP);
