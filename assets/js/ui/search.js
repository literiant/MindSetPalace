/* ═══ 思维宫殿 · 顶栏搜索与联想 ═══ */
(function (M) {
  var el = M.el, esc = M.esc;
  M.Search = {
    init: function () {
      var inp = document.getElementById('q');
      var sug = document.getElementById('suggest');
      var clr = document.getElementById('qclr');
      var cur = -1, list = [];
      document.querySelector('.search .ico').innerHTML = M.icon('search');
      clr.innerHTML = M.icon('x');
      function emitQuery() { M.emit('search:changed', inp.value); }
      function render() {
        var q = inp.value.trim().toLowerCase();
        M.state.query = inp.value;
        M.atlas.query = inp.value; M.atlas.applyFilter();
        emitQuery();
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
          b.onclick = function () { M.Router.set('classify'); sug.classList.remove('on'); };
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
        inp.value = n.n; M.state.query = n.n; M.atlas.query = n.n;
        emitQuery();
        clr.style.display = 'block';
        if (M.state.view !== 'atlas') M.Router.set('atlas');
        M.atlas.filterLayers[n.L] = true;
        n.t.forEach(function (t) { M.atlas.filterThreads[t] = true; });
        M.atlas.applyFilter(); M.HUD.syncLegend();
        M.atlas.sel = n.id; M.atlas.focusNode(n.id, 1.8);
        M.Drawer.open(n.id);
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
        inp.value = ''; M.state.query = ''; M.atlas.query = ''; M.atlas.applyFilter();
        emitQuery();
        clr.style.display = 'none'; sug.classList.remove('on'); inp.focus();
      };
      document.addEventListener('click', function (e) {
        if (!e.target.closest('.search')) sug.classList.remove('on');
      });
    }
  };
})(window.MP = window.MP || {});