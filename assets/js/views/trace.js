/* 思维宫殿 · 视图 · 链路 */
(function (M) {
  var el = M.el, esc = M.esc, chip = M.Views.chip;
  function trace(root, api) {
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
      pre.innerHTML = M.highlightCode(C.code);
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
      if (s.code) { var p = el('pre', 'code'); p.innerHTML = M.highlightCode(s.code); body.appendChild(p); }
      var sec = el('div', 'sec'); sec.style.marginTop = '14px';
      sec.innerHTML = '<h4>本层涉及的概念 <span class="n">· 点开看完整卡片</span></h4>';
      var lk = el('div', 'links');
      s.nodes.forEach(function (id) {
        var nd = M.byId[id]; if (!nd) return;
        var b = el('button', 'lnk', '<span class="dot" style="background:' + nd.hue + '"></span>' + esc(nd.n));
        b.onclick = function () { M.Drawer.open(id); };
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
        M.HUD.focusLayer(s.L, '已切到层序布局并只显示 ' + L.code + '；点星图左下角按钮可恢复全部层。');
      };
      nav.appendChild(prev); nav.appendChild(next); nav.appendChild(el('span', 'sp')); nav.appendChild(atlasBtn);
      body.appendChild(nav);
    }
    buildCase();
  }

  /* ── 风格实验室 ── */

  M.Views.register({ id: 'trace', n: '链路', en: 'TRACE', icon: 'trace', build: trace });
})(window.MP);
