/* 思维宫殿 · 视图 · 归档器 */
(function (M) {
  var el = M.el, esc = M.esc, chip = M.Views.chip;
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

  function classify(root, api) {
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
      b.onclick = function () { M.Drawer.open(n.id); };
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
          fb.onclick = function () { M.Drawer.open(S.hit.id); };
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
          b.onclick = function () { M.Drawer.open(n.id); };
          lk.appendChild(b);
        });
        r.appendChild(lk);
        var acts = el('div', 'btnrow');
        var toAtlas = el('button', 'btn acc', M.il('atlas', '在星图中定位该层'));
        toAtlas.onclick = function () {
          M.HUD.focusLayer(S.L, '已切到层序布局并只显示 ' + L.code + '。把「' + S.name + '」与这些邻居连线，它才真正进入宫殿。');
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

  M.Views.register({ id: 'classify', n: '归档器', en: 'CLASSIFY', icon: 'classify', build: classify });
})(window.MP);
