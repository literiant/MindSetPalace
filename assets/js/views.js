/* ═══ 思维宫殿 · 视图 ═══ */
(function (M) {
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function chip(n, extra) {
    var b = el('button', 'node-chip' + (extra || ''), esc(n.n) + '<span class="mini">' + n.layer.code + '</span>');
    b.style.setProperty('--sh', n.hue);
    b.onclick = function () { M.openCard(n.id); };
    return b;
  }
  M.el = el; M.esc = esc;

  /* ── 层析 ── */
  function strata(root) {
    root.innerHTML = '';
    var page = el('div', 'page');
    var head = el('div', 'page-head',
      '<div class="k">Strata · 总纲与层析</div><h1>四个维度，<em>三条元轴</em>，十一层坐标</h1>' +
      '<p>十一层不是课程表，而是一张坐标系：从 L0（怎么想问题）一路排到 L10（让机器从数据里学）。先读上面十张总纲卡片和三条元轴——它们用大白话讲清这些技术为什么存在；再往下逐层看，每一层都在回答什么问题。</p>');
    page.appendChild(head);

    var creed = el('div', 'creed');
    M.INSIGHTS.forEach(function (ins) {
      var c = el('div', 'c', '<div class="k">' + esc(ins.k) + '</div><div class="t">' + esc(ins.t) + '</div><div class="d">' + esc(ins.d) + '</div>');
      creed.appendChild(c);
    });
    page.appendChild(creed);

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
  function cards(root) {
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
        if (q && (n.n + ' ' + n.e + ' ' + n.d + ' ' + n.p + ' ' + n.i + ' ' + n.c).toLowerCase().indexOf(q) < 0) return false;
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
          '<div class="kc-top"><span class="lc">' + n.layer.code + '</span><span class="tg">' + esc(n.d) + '</span>' + deepTag + '<span class="deg">' + n.degree + ' 边</span></div>' +
          '<h3>' + esc(n.n) + '</h3><div class="en">' + esc(n.e) + '</div>' +
          '<div class="ksec k-prob"><span class="kl">问题</span><p>' + esc(n.p) + '</p></div>' +
          '<div class="ksec k-idea"><span class="kl">思想</span><p>' + esc(n.i) + '</p></div>' +
          '<div class="ksec k-cost"><span class="kl">代价</span><p>' + esc(n.c) + '</p></div>' +
          '<div class="ksec k-bound"><span class="kl">边界</span><p>' + esc(n.bd) + '</p></div>' +
          '<div class="foot">' + n.t.map(function (t) { return '<span class="tg">' + esc(M.THREADS.filter(function (x) { return x.id === t; })[0].n) + '</span>'; }).join('') +
          '<span class="tg" style="color:var(--acc2)">' + esc(M.BINDS.filter(function (b) { return b.id === n.b; })[0].n) + '</span>' +
          '<span class="tg" style="color:var(--danger)">' + n.x + ' 层间接</span></div>';
        c.onclick = function () { M.openCard(n.id); };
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
      M.openCard(n.id); M.toast('随机抽检：' + n.n + ' —— 试着不看卡片说出它的代价与反例');
    };
    M.cardRefresh = render;
    render();
  }

  /* ── 矩阵 ── */
  function matrix(root) {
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
    M.matrixSelect = function (Lid, Tid) {
      var li = M.LAYERS.findIndex(function (l) { return l.id === Lid; });
      var ti = M.THREADS.findIndex(function (t) { return t.id === Tid; });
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

  function classify(root) {
    root.innerHTML = '';
    var page = el('div', 'page');
    page.appendChild(el('div', 'page-head',
      '<div class="k">Classifier · 知识归档器</div><h1>三十秒内，让新概念<em>就位</em></h1>' +
      '<p>宫殿的价值不是穷举，而是让陌生概念快速找到坐标。输入一个概念，走完决策树，得到它的维度、层级与三条元轴取值，以及三个应当连线的邻居。</p>'));
    var grid = el('div', 'cls-grid');
    var main = el('div', '');
    var side = el('div', 'panel');
    side.innerHTML = '<div style="font-family:var(--mono);font-size:10px;letter-spacing:.18em;color:var(--acc)">KNOWN · 已入库概念速查</div>' +
      '<div style="font-size:12px;color:var(--ink2);margin:6px 0 10px">这些已在宫殿中。点一个直接看它的完整坐标。</div>';
    var known = el('div', 'known');
    ['类型擦除', 'RAII', 'CRTP', '协程', 'PImpl', 'SBO', '完美转发', '虚表', 'GC', 'JIT', '注意力', '反向传播', '幂等性', 'False Sharing', '零成本抽象', '分布偏移'].forEach(function (nm) {
      var n = M.NODES.filter(function (x) { return x.n === nm; })[0];
      if (!n) return;
      var b = el('button', '', esc(nm));
      b.onclick = function () { M.openCard(n.id); };
      known.appendChild(b);
    });
    side.appendChild(known);
    side.appendChild(el('div', '', '<div style="height:14px"></div>'));
    var qbox = el('div', '');
    qbox.innerHTML = '<div style="font-family:var(--mono);font-size:10px;letter-spacing:.18em;color:var(--acc2)">THREE QUESTIONS · 随身三问</div>';
    M.QUESTIONS.forEach(function (q) { qbox.appendChild(el('div', '', '<div class="qs-q">· ' + esc(q) + '</div>')); });
    side.appendChild(qbox);
    grid.appendChild(main); grid.appendChild(side); page.appendChild(grid); root.appendChild(page);

    var S = { step: 'name', name: '', dim: null, bind: null, L: null, qi: 0, ind: null, own: '', cost: '', hit: null, trail: [] };

    function trail() {
      var t = el('div', 'trail');
      var labels = [['name', '概念'], ['dim', '维度'], ['bind', '绑定时机'], ['tree', '主归属'], ['ind', '间接层'], ['own', '所有权'], ['cost', '代价与反例']];
      var order = ['name', 'dim', 'bind', 'tree', 'ind', 'own', 'cost', 'result'];
      var cur = order.indexOf(S.step);
      labels.forEach(function (l, i) {
        var s = el('span', i < cur ? 'done' : '', (i < cur ? '✓ ' : '') + l[1]);
        t.appendChild(s);
      });
      return t;
    }
    function qcard(k, title, opts, onPick) {
      var c = el('div', 'qcard', '<div class="qn">' + esc(k) + '</div><div class="qt">' + esc(title) + '</div>');
      var o = el('div', 'qopts');
      opts.forEach(function (op, i) {
        var b = el('button', 'qopt', '<span class="mk">' + String.fromCharCode(65 + i) + '</span><span>' + op[1] + '</span>' + M.icon('chevRight'));
        b.onclick = function () { onPick(op[0], b); };
        o.appendChild(b);
      });
      c.appendChild(o); return c;
    }
    function next(s) { S.step = s; render(); }

    function render() {
      main.innerHTML = '';
      main.appendChild(trail());
      if (S.step === 'name') {
        var box = el('div', 'qcard');
        box.innerHTML = '<div class="qn">STEP 00</div><div class="qt">你遇到了什么概念？</div>';
        var row = el('div', 'cls-input');
        var inp = el('input', ''); inp.placeholder = '例如：类型擦除、CRTP、算子融合、背压…'; inp.value = S.name;
        var go = el('button', 'btn acc', M.il('arrowRight', '开始归档')); go.style.padding = '10px 20px';
        row.appendChild(inp); row.appendChild(go); box.appendChild(row);
        var hint = el('div', ''); hint.style.cssText = 'font-size:12px;color:var(--ink2);margin-top:4px';
        box.appendChild(hint);
        function tryGo() {
          var v = inp.value.trim();
          if (!v) { hint.textContent = '先写下一个概念名。'; hint.style.color = 'var(--warn)'; return; }
          S.name = v;
          var hit = M.NODES.filter(function (n) { return n.n === v || n.e.toLowerCase() === v.toLowerCase(); })[0];
          S.hit = hit || null;
          next('dim');
        }
        go.onclick = tryGo;
        inp.onkeydown = function (e) { if (e.key === 'Enter') tryGo(); };
        main.appendChild(box);
        setTimeout(function () { inp.focus(); }, 60);
      } else if (S.step === 'dim') {
        if (S.hit) {
          var found = el('div', 'cls-found');
          found.innerHTML = '<div>已在宫殿中：<b style="color:var(--acc2)">' + esc(S.hit.n) + '</b>（' + S.hit.layer.code + ' · ' + esc(S.hit.layer.n) + '）。可以直接看完整卡片，也可以继续走完决策树，验证你的判断是否和宫殿一致。</div>';
          var fb = el('button', 'btn acc', M.il('fileText', '直接查看这张卡'));
          fb.onclick = function () { M.openCard(S.hit.id); };
          found.appendChild(fb);
          main.appendChild(found);
        }
        main.appendChild(qcard('STEP 01 · Q0', '「' + S.name + '」在回答哪个维度的问题？',
          M.DIMS.map(function (d) { return [d.id, '<b>' + d.n + '</b> —— ' + d.desc]; }),
          function (v) { S.dim = v; next('bind'); }));
      } else if (S.step === 'bind') {
        main.appendChild(qcard('STEP 02 · Q0′ · 元轴 A', '它在哪个时刻生效？（决定被绑定的时机）',
          M.BINDS.map(function (b) { return [b.id, '<b>' + b.n + '</b> —— ' + b.desc]; }),
          function (v) { S.bind = v; S.qi = 0; next('tree'); }));
      } else if (S.step === 'tree') {
        var t = TREE[S.qi];
        var c = el('div', 'qcard', '<div class="qn">STEP 03 · Q' + (S.qi + 1) + ' / ' + TREE.length + ' · 主归属决策树</div><div class="qt">' + esc(t.q) + '</div>' +
          '<div style="font-size:12px;color:var(--ink3);margin:-6px 0 12px">' + esc(t.hint) + '</div>');
        var o = el('div', 'qopts');
        var yes = el('button', 'qopt', '<span class="mk">是</span><span>归入 <b style="color:' + M.LAYERS[t.L].hue + '">' + M.LAYERS[t.L].code + ' · ' + M.LAYERS[t.L].n + '</b></span>' + M.icon('check'));
        yes.onclick = function () { S.L = t.L; next('ind'); };
        var no = el('button', 'qopt', '<span class="mk">否</span><span>' + (S.qi < TREE.length - 1 ? '继续下一问' : '都不像 —— 归入 L0 问题与计算思维，或重新审视概念') + '</span>' + M.icon('chevRight'));
        no.onclick = function () { if (S.qi < TREE.length - 1) { S.qi++; render(); } else { S.L = 0; next('ind'); } };
        o.appendChild(yes); o.appendChild(no); c.appendChild(o);
        var back = el('button', 'btn', M.il('arrowLeft', '上一问')); back.style.marginTop = '10px';
        back.onclick = function () { if (S.qi > 0) { S.qi--; render(); } else next('bind'); };
        c.appendChild(back);
        main.appendChild(c);
      } else if (S.step === 'ind') {
        main.appendChild(qcard('STEP 04 · Q8 · 元轴 B', '它在调用者与被调用者之间插了几层间接？',
          [[0, '<b>0 层</b> —— 直接调用 / 值语义 / 连续数组'], [1, '<b>1 层</b> —— 指针 / 虚表 / PImpl / 迭代器'], [2, '<b>2 层</b> —— 类型擦除包装器 / 委托链 / GC 句柄'], [3, '<b>3+ 层</b> —— 反射 / 动态代理 / RPC / 解释器']],
          function (v) { S.ind = v; next('own'); }));
      } else if (S.step === 'own') {
        var c = el('div', 'qcard', '<div class="qn">STEP 05 · Q9 · 元轴 C</div><div class="qt">它如何回答所有权与状态？</div>');
        var opts = ['作用域独占（RAII）', '独占所有权（unique）', '共享计数（shared / RC）', '运行时托管（GC）', '单写者隔离（Actor / TLS）', '不可变值（FP / 持久化）', '不涉及所有权'];
        var o = el('div', 'qopts');
        opts.forEach(function (op, i) {
          var b = el('button', 'qopt', '<span class="mk">' + String.fromCharCode(65 + i) + '</span><span>' + op + '</span>' + M.icon('chevRight'));
          b.onclick = function () { S.own = op; next('cost'); };
          o.appendChild(b);
        });
        c.appendChild(o); main.appendChild(c);
      } else if (S.step === 'cost') {
        var c2 = el('div', 'qcard', '<div class="qn">STEP 06 · Q10 · 强制项</div><div class="qt">它的代价是什么？什么时候不该用它？</div>' +
          '<div style="font-size:12px;color:var(--ink2);margin:-6px 0 12px">说不出这两项，就还没建立认知。先写下来，哪怕粗糙。</div>');
        var ta = el('textarea', ''); ta.rows = 3;
        ta.style.cssText = 'width:100%;background:var(--field);border:1px solid var(--hair2);color:var(--ink);font-family:var(--sans);font-size:13px;padding:10px 12px;border-radius:var(--r);outline:none;resize:vertical';
        ta.placeholder = '代价：一次间接调用 + 可能一次堆分配…\n反例：类型集合编译期已知时，改用 variant…';
        ta.value = S.cost;
        c2.appendChild(ta);
        var fin = el('button', 'btn acc', M.il('crosshair', '生成坐标')); fin.style.marginTop = '10px';
        fin.onclick = function () { S.cost = ta.value.trim(); next('result'); };
        c2.appendChild(fin); main.appendChild(c2);
        setTimeout(function () { ta.focus(); }, 60);
      } else {
        var L = M.LAYERS[S.L];
        var r = el('div', 'result');
        r.style.setProperty('--nh', L.hue);
        r.innerHTML = '<div style="font-family:var(--mono);font-size:10px;letter-spacing:.2em;color:' + L.hue + '">PLACED · 已就位</div>' +
          '<h3>' + esc(S.name) + '</h3>' +
          '<div class="rl">' + L.code + ' · ' + esc(L.n) + ' ／ ' + esc(M.DIMS.filter(function (d) { return d.id === S.dim; })[0].n) + '维度</div>';
        var ax = el('div', 'axes');
        ax.innerHTML =
          '<div class="ax"><span class="k">绑定时机</span><span class="v">' + esc(M.BINDS.filter(function (b) { return b.id === S.bind; })[0].n) + '</span><div class="bar"><i style="width:' + ((M.BINDS.findIndex(function (b) { return b.id === S.bind; }) + 1) / 6 * 100) + '%;background:var(--warn)"></i></div></div>' +
          '<div class="ax"><span class="k">间接层</span><span class="v">' + S.ind + ' 层</span><div class="bar"><i style="width:' + (S.ind / 3 * 100) + '%;background:var(--danger)"></i></div></div>' +
          '<div class="ax"><span class="k">所有权</span><span class="v" style="font-size:11px">' + esc(S.own) + '</span><div class="bar"><i style="width:100%;background:var(--acc2)"></i></div></div>';
        r.appendChild(ax);
        if (S.cost) r.appendChild(el('div', 'sec cost', '<h4>你写下的代价与反例</h4><p style="white-space:pre-wrap">' + esc(S.cost) + '</p>'));
        var peers = M.NODES.filter(function (n) { return n.L === S.L; }).sort(function (a, b) { return b.degree - a.degree; }).slice(0, 6);
        r.appendChild(el('div', 'sec', '<h4>应当连线的邻居 <span class="n">· 至少各写一个依赖 / 易混 / 可组合</span></h4>'));
        var lk = el('div', 'links');
        peers.forEach(function (n) {
          var b = el('button', 'lnk', '<span class="dot" style="background:' + n.hue + '"></span>' + esc(n.n));
          b.onclick = function () { M.openCard(n.id); };
          lk.appendChild(b);
        });
        r.appendChild(lk);
        var acts = el('div', 'btnrow');
        var toAtlas = el('button', 'btn acc', M.il('atlas', '在星图中定位该层'));
        toAtlas.onclick = function () {
          M.setView('atlas');
          M.atlas.P.layout = 'strata'; M.atlas.rot = 0; M.syncControls();
          M.LAYERS.forEach(function (l) { M.atlas.filterLayers[l.id] = (l.id === S.L); });
          M.THREADS.forEach(function (t) { M.atlas.filterThreads[t.id] = true; });
          M.atlas.applyFilter(); M.syncLegend();
          M.atlas._autoFit = 2.4;
          M.toast('已切到层序布局并只显示 ' + L.code + '。把「' + S.name + '」与这些邻居连线，它才真正进入宫殿。');
        };
        var copy = el('button', 'btn', M.il('copy', '复制卡片文本'));
        copy.onclick = function () {
          var txt = '# ' + S.name + '\n\n- 层级：' + L.code + ' ' + L.n + '\n- 维度：' + M.DIMS.filter(function (d) { return d.id === S.dim; })[0].n +
            '\n- 绑定时机：' + M.BINDS.filter(function (b) { return b.id === S.bind; })[0].n + '\n- 间接层：' + S.ind + '\n- 所有权：' + S.own +
            '\n- 代价与反例：' + (S.cost || '（待补）') + '\n- 邻居：' + peers.map(function (p) { return p.n; }).join('、') + '\n';
          M.copy(txt); M.toast('卡片文本已复制');
        };
        var again = el('button', 'btn wide', M.il('rotate', '归档下一个概念'));
        again.onclick = function () { S = { step: 'name', name: '', dim: null, bind: null, L: null, qi: 0, ind: null, own: '', cost: '', hit: null, trail: [] }; render(); };
        acts.appendChild(toAtlas); acts.appendChild(copy); acts.appendChild(again);
        r.appendChild(acts);
        main.appendChild(r);
      }
    }
    render();
  }

  /* ── 链路：拿一段真实代码，看它在各层里发生了什么 ── */
  function trace(root) {
    root.innerHTML = '';
    var page = el('div', 'page');
    page.appendChild(el('div', 'page-head',
      '<div class="k">Trace · 跨层链路</div><h1>一段代码，在不同层里<em>发生了什么</em></h1>' +
      '<p>同一件事，换一层来看就换一种解释。挑一个案例，按左侧（手机上是上方）的层级一站站读下去；不用每层都读完——这里只列出真正发生事情的层，最后一站会告诉你它在真实系统里的代价。</p>'));
    var tabs = el('div', 'case-tabs');
    page.appendChild(tabs);
    var sub = el('p', 'case-brief');
    page.appendChild(sub);
    var pre = el('pre', 'code'); pre.style.marginBottom = '20px';
    page.appendChild(pre);
    var prog = el('div', 'tr-prog'); var pi = el('i'); prog.appendChild(pi); page.appendChild(prog);
    var grid = el('div', 'trace-grid');
    var rail = el('div', 'trace-rail scroll');
    var body = el('div', 'tr-body');
    grid.appendChild(rail); grid.appendChild(body); page.appendChild(grid); root.appendChild(page);

    var cases = M.TRACE.cases, ci = 0, cur = 0;
    cases.forEach(function (c, i) {
      var b = el('button', 'chip' + (i === 0 ? ' on' : ''), esc(c.n));
      b.title = c.brief;
      b.onclick = function () { if (ci === i) return; ci = i; cur = 0; buildCase(); };
      tabs.appendChild(b);
    });

    function buildCase() {
      var C = cases[ci];
      tabs.querySelectorAll('.chip').forEach(function (b, i) { b.classList.toggle('on', i === ci); });
      sub.textContent = C.brief;
      pre.textContent = C.code;
      rail.innerHTML = '';
      C.steps.forEach(function (s, i) {
        var L = M.LAYERS[s.L];
        var b = el('button', 'tr-step', '<span class="n">' + L.code + '</span><span>' + esc(L.n) + '</span>');
        b.style.setProperty('--th', L.hue);
        b.onclick = function () { cur = i; paint(); };
        rail.appendChild(b);
      });
      paint();
    }

    function paint() {
      var C = cases[ci], s = C.steps[cur], L = M.LAYERS[s.L], n = C.steps.length;
      pi.style.width = ((cur + 1) / n * 100) + '%';
      rail.querySelectorAll('.tr-step').forEach(function (b, i) { b.classList.toggle('on', i === cur); });
      body.style.setProperty('--th', L.hue);
      body.innerHTML = '<div class="lay">' + L.code + ' · ' + esc(L.e) + ' · 第 ' + (cur + 1) + ' / ' + n + ' 站</div>' +
        '<h2>' + esc(L.n) + '</h2><div class="txt">' + esc(s.t) + '</div>';
      if (s.code) { var p = el('pre', 'code'); p.textContent = s.code; body.appendChild(p); }
      var sec = el('div', 'sec'); sec.style.marginTop = '14px';
      sec.innerHTML = '<h4>本层涉及的概念 <span class="n">· 点开看完整卡片</span></h4>';
      var lk = el('div', 'links');
      s.nodes.forEach(function (id) {
        var nd = M.byId[id]; if (!nd) return;
        var b = el('button', 'lnk', '<span class="dot" style="background:' + nd.hue + '"></span>' + esc(nd.n));
        b.onclick = function () { M.openCard(id); };
        lk.appendChild(b);
      });
      sec.appendChild(lk); body.appendChild(sec);
      var nav = el('div', 'tr-nav');
      var prev = el('button', 'btn', M.il('arrowLeft', '上一站')); prev.disabled = cur === 0;
      prev.style.opacity = cur === 0 ? .4 : 1;
      prev.onclick = function () { if (cur > 0) { cur--; paint(); } };
      var next = el('button', 'btn acc', cur === n - 1 ? M.il('rotate', '回到第一站') : M.il('arrowRight', '下一站'));
      next.onclick = function () { cur = (cur + 1) % n; paint(); };
      var atlasBtn = el('button', 'btn', M.il('atlas', '在星图中看这一层'));
      atlasBtn.onclick = function () {
        M.setView('atlas');
        M.atlas.P.layout = 'strata'; M.atlas.rot = 0; M.syncControls();
        M.LAYERS.forEach(function (l) { M.atlas.filterLayers[l.id] = (l.id === s.L); });
        M.THREADS.forEach(function (t) { M.atlas.filterThreads[t.id] = true; });
        M.atlas.applyFilter(); M.syncLegend();
        M.atlas._autoFit = 2.4;
        M.toast('已切到层序布局并只显示 ' + L.code + '；点星图左下角按钮可恢复全部层。');
      };
      nav.appendChild(prev); nav.appendChild(next); nav.appendChild(el('span', 'sp')); nav.appendChild(atlasBtn);
      body.appendChild(nav);
    }
    buildCase();
  }

  /* ── 风格实验室 ── */
  var lb = null;
  function lightbox(ref) {
    if (!lb) {
      lb = el('div', 'lightbox');
      lb.innerHTML = '<button class="lb-x" aria-label="关闭">' + M.icon('x') + '</button><div><img alt=""><div class="lb-cap"><b></b><span></span></div></div>';
      lb.querySelector('.lb-x').onclick = closeLb;
      lb.onclick = function (e) { if (e.target === lb) closeLb(); };
      document.body.appendChild(lb);
    }
    lb.querySelector('img').src = 'assets/refs/' + ref.f;
    lb.querySelector('img').alt = ref.n;
    lb.querySelector('.lb-cap b').textContent = ref.n + ' · ' + ref.e;
    lb.querySelector('.lb-cap span').textContent = ref.d + '（' + ref.terms.join(' / ') + '）';
    lb.classList.add('on');
    M.lbClose = closeLb;
  }
  function closeLb() { if (lb) lb.classList.remove('on'); M.lbClose = null; }

  function swatch(v) {
    var light = v.mode === 'light';
    var hairA = light ? 'rgba(20,19,26,' + v.hair * 2.2 + ')' : 'rgba(244,241,234,' + v.hair * 2.2 + ')';
    var glow = light ? '0 2px 10px rgba(20,19,26,.22)' : '0 0 16px ' + v.acc;
    return '<div class="swatch" style="background:linear-gradient(135deg,' + v.field + ',' + M.mix(v.field, v.overlay, .8) + ')">' +
      '<span style="position:absolute;left:15px;top:13px;font-family:var(--serif);font-weight:700;font-size:' + (21 * v.ui).toFixed(1) + 'px;color:' + v.ink + ';letter-spacing:.1em">宫殿</span>' +
      '<span style="position:absolute;left:16px;top:' + (16 + 24 * v.ui).toFixed(1) + 'px;font-family:var(--mono);font-size:7.5px;letter-spacing:.3em;color:' + v.ink3 + '">MIND PALACE</span>' +
      '<i style="right:26%;top:30%;width:22px;height:22px;background:' + v.acc + ';box-shadow:' + glow + '"></i>' +
      '<i style="right:14%;top:56%;width:12px;height:12px;background:' + v.acc2 + ';opacity:.9"></i>' +
      '<i style="right:36%;top:64%;width:7px;height:7px;background:' + v.ink3 + '"></i>' +
      '<div class="rule" style="top:76%;background:' + hairA + '"></div>' +
      '<div class="bar" style="background:' + v.acc + ';border-radius:' + v.r + 'px"></div>' +
      '<div style="position:absolute;inset:0;background:radial-gradient(120% 100% at 50% 50%,transparent 40%,' + (light ? 'rgba(20,19,26,' + (v.vig * .16).toFixed(3) : 'rgba(0,0,0,' + (v.vig * .6).toFixed(3)) + ') 100%)"></div>' +
      '</div>';
  }

  function style(root) {
    root.innerHTML = '';
    var page = el('div', 'page');
    page.appendChild(el('div', 'page-head',
      '<div class="k">Style Lab · 美术方向实验室</div><h1>把「高级感」<em>拆成参数</em></h1>' +
      '<p>「简洁的高级感」不是玄学，而是一组能命名、能调节的决定：中性场承载色彩、发丝线代替边框、字号阶代替加框、留白成组、颗粒去塑料味。' +
      '下面六种美术方向是六套完整配方，点一下整站立刻换人格；想自己拧参数，直接去看第 04 节「精调旋钮」。看不懂某个词就翻第 03 节术语表，点「调这一项」会直接跳到对应旋钮。</p>' +
      '<div class="rule"></div>'));

    page.appendChild(el('div', 'sect-k', '<span class="no">01</span>六种美术方向 · Art Directions'));
    var pg = el('div', 'preset-grid');
    M.THEMES.forEach(function (t) {
      var b = el('button', 'preset' + (M.styleId === t.id ? ' on' : ''));
      b.dataset.tid = t.id;
      b.innerHTML = swatch(t.v) +
        '<div class="meta"><div class="nm">' + esc(t.n) + '<span class="en">' + esc(t.e) + '</span>' + M.icon('check') + '</div>' +
        '<div class="ds">' + esc(t.d) + '</div>' +
        '<div class="tm">' + t.terms.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div></div>';
      b.onclick = function () {
        M.setTheme(t.id);
        if (M.audioSweep) M.audioSweep();
        M.toast('已切换到「' + t.n + '」· ' + t.terms.join(' / '));
      };
      pg.appendChild(b);
    });
    page.appendChild(pg);
    M.syncPresets = function () {
      pg.querySelectorAll('.preset').forEach(function (b) { b.classList.toggle('on', b.dataset.tid === M.styleId); });
    };

    page.appendChild(el('div', 'sect-k', '<span class="no">02</span>范式参考 · Reference Board'));
    var rg = el('div', 'refs');
    M.REFS.forEach(function (r) {
      var b = el('button', 'ref');
      b.innerHTML = '<div class="ph"><img src="assets/refs/' + r.f + '" alt="' + esc(r.n) + '"><span class="zoom">' + M.icon('expand') + '</span></div>' +
        '<div class="cap"><b>' + esc(r.n) + ' · ' + esc(r.e) + '</b><span>' + esc(r.d) + '</span>' +
        '<div class="tm" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">' +
        r.terms.map(function (x) { return '<span style="font-family:var(--mono);font-size:8.5px;letter-spacing:.1em;color:var(--ink3);border:1px solid var(--hair);padding:2px 7px;border-radius:var(--r)">' + esc(x) + '</span>'; }).join('') +
        '</div></div>';
      b.querySelector('img').onerror = function () { this.style.display = 'none'; };
      b.onclick = function () { lightbox(r); };
      rg.appendChild(b);
    });
    page.appendChild(rg);

    page.appendChild(el('div', 'sect-k', '<span class="no">03</span>术语表 · 用这些词描述你想要的效果'));
    var tl = el('div', 'term-list');
    M.GLOSSARY.forEach(function (g) {
      var d = el('div', 'term');
      d.innerHTML = '<div class="th"><b>' + esc(g.n) + '</b><i>' + esc(g.e) + '</i></div>' +
        '<p>' + esc(g.d) + '</p>' +
        '<div class="wh"><span>' + esc(g.where) + '</span></div>';
      if (g.knob) {
        var go = el('button', 'go', M.il('sliders', '调这一项'));
        go.onclick = function () { if (M.focusKnob) M.focusKnob(g.knob); };
        d.querySelector('.wh').appendChild(go);
      }
      tl.appendChild(d);
    });
    page.appendChild(tl);

    page.appendChild(el('div', 'sect-k', '<span class="no">04</span>精调旋钮 · Fine Tuning'));
    var lab = el('div', 'panel style-lab');
    lab.id = 'style-knobs';
    page.appendChild(lab);
    if (M.mountStyleLab) M.mountStyleLab(lab);

    page.appendChild(el('div', 'sect-k', '<span class="no">05</span>当前配方 · Your Recipe'));
    var rec = el('div', 'panel');
    var rt = el('div', '');
    rt.style.cssText = 'display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:14px';
    var vals = el('div', '');
    vals.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(126px,1fr));border-top:1px solid var(--hair);border-left:1px solid var(--hair)';
    var row = el('div', 'btnrow');
    row.style.maxWidth = '520px';
    var bCopy = el('button', 'btn', M.il('clipboard', '复制配方文本'));
    var bExp = el('button', 'btn acc', M.il('braces', '导出主题 JSON'));
    var bImp = el('button', 'btn', M.il('upload', '导入主题 JSON'));
    var bRnd = el('button', 'btn', M.il('dice', '随机一种美术方向'));
    var bRst = el('button', 'btn', M.il('reset', '重置为深空影院'));
    var bBack = el('button', 'btn', M.il('atlas', '回到星图看效果'));
    var fileIn = el('input', ''); fileIn.type = 'file'; fileIn.accept = '.json,application/json'; fileIn.style.display = 'none';
    row.appendChild(bCopy); row.appendChild(bExp); row.appendChild(bImp); row.appendChild(bRnd); row.appendChild(bRst); row.appendChild(bBack);
    row.appendChild(fileIn);
    rec.appendChild(rt); rec.appendChild(vals); rec.appendChild(row);
    page.appendChild(rec);

    function paintRecipe() {
      var th = M.THEMES.filter(function (x) { return x.id === M.styleId; })[0];
      rt.innerHTML = '<span style="font-family:var(--serif);font-size:calc(20px*var(--ui));font-weight:700">' + esc(th ? th.n : '自定义配方') + '</span>' +
        '<span style="font-family:var(--mono);font-size:9px;letter-spacing:.22em;color:var(--acc)">' + esc(th ? th.e.toUpperCase() : 'CUSTOM RECIPE') + '</span>' +
        '<span style="font-family:var(--mono);font-size:9px;letter-spacing:.16em;color:var(--ink3);margin-left:auto">' + (M.style.mode === 'light' ? 'LIGHT FIELD' : 'DARK FIELD') + '</span>';
      var CELL = 'background:var(--field);padding:10px 12px;border-right:1px solid var(--hair);border-bottom:1px solid var(--hair)';
      var LBL = 'font-family:var(--mono);font-size:8px;letter-spacing:.16em;color:var(--ink3);display:block';
      var cells = [['中性场', M.style.field], ['强调色', M.style.acc], ['次强调', M.style.acc2]]
        .map(function (c) { return '<div style="' + CELL + '"><span style="' + LBL + '">' + c[0] + '</span><span style="display:flex;align-items:center;gap:7px;margin-top:5px"><i style="width:11px;height:11px;border-radius:var(--r);background:' + c[1] + ';display:block"></i><span style="font-family:var(--mono);font-size:10.5px;color:var(--ink2)">' + c[1].toUpperCase() + '</span></span></div>'; });
      M.KNOBS.forEach(function (k) {
        cells.push('<div style="' + CELL + '"><span style="' + LBL + '">' + esc(k.n) + '</span><span style="font-family:var(--mono);font-size:12px;color:var(--acc);display:block;margin-top:5px">' + k.fmt(M.style[k.k]) + '</span></div>');
      });
      vals.innerHTML = cells.join('');
    }
    M.syncRecipe = paintRecipe;
    paintRecipe();

    bCopy.onclick = function () {
      var th = M.THEMES.filter(function (x) { return x.id === M.styleId; })[0];
      var txt = '思维宫殿 · 外观配方：' + (th ? th.n + ' / ' + th.e : '自定义') + '\n' +
        M.KNOBS.map(function (k) { return k.n + '（' + k.e + '）= ' + k.fmt(M.style[k.k]); }).join('\n') +
        '\n中性场 ' + M.style.field + ' · 强调 ' + M.style.acc + ' · 次强调 ' + M.style.acc2;
      M.copy(txt); M.toast('配方已复制，可以直接粘给别人描述你要的效果');
    };
    bExp.onclick = function () { if (M.exportTheme) M.exportTheme(); };
    bImp.onclick = function () { fileIn.click(); };
    fileIn.onchange = function () {
      var f = fileIn.files && fileIn.files[0]; if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try { M.importThemeData(JSON.parse(String(fr.result)), f.name); }
        catch (err) { M.toast('这个文件不是有效的主题 JSON'); }
        fileIn.value = '';
      };
      fr.readAsText(f);
    };
    bRnd.onclick = function () { var t = M.randomStyle(); M.toast('随机配方 · 底子取自「' + t.n + '」'); };
    bRst.onclick = function () { M.setTheme('cinema'); M.toast('外观已回到「深空影院」'); };
    bBack.onclick = function () { M.setView('atlas'); };

    root.appendChild(page);
  }

  M.Views = { strata: strata, cards: cards, matrix: matrix, classify: classify, trace: trace, style: style };
})(window.MP);