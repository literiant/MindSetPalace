/* 思维宫殿 · 关系图构建与统计 */
(function (M) {
  /* ── 边推导与索引 ───────────────────────── */
  M.build = function () {
    var byId = {};
    M.NODES.forEach(function (n) {
      byId[n.id] = n;
      n.dep = n.dep || []; n.cf = n.cf || []; n.co = n.co || [];
      n.t = n.t || []; n.u = n.u || [];
      n.x = n.x == null ? 0 : n.x;
      n.layer = M.LAYERS[n.L];
      n.dim = n.layer.dim;
      n.hue = n.layer.hue;
      n.degree = 0;
    });
    var edges = [], seen = {};
    function link(a, b, kind) {
      if (!byId[a] || !byId[b] || a === b) return;
      var key = kind + '|' + (a < b ? a + '~' + b : b + '~' + a);
      if (seen[key]) return;
      seen[key] = 1;
      edges.push({ s: byId[a], t: byId[b], kind: kind });
      byId[a].degree++; byId[b].degree++;
    }
    M.NODES.forEach(function (n) {
      n.dep.forEach(function (d) { link(n.id, d, 'dep'); });
      n.cf.forEach(function (d) { link(n.id, d, 'cf'); });
      n.co.forEach(function (d) { link(n.id, d, 'co'); });
    });
    // 缺失引用清理：保证卡片里的邻居都可点击
    M.NODES.forEach(function (n) {
      ['dep', 'cf', 'co'].forEach(function (k) {
        n[k] = n[k].filter(function (id) { return !!byId[id] && id !== n.id; });
      });
    });
    M.byId = byId;
    M.EDGES = edges;
    M.STATS = {
      nodes: M.NODES.length,
      edges: edges.length,
      dep: edges.filter(function (e) { return e.kind === 'dep'; }).length,
      cf: edges.filter(function (e) { return e.kind === 'cf'; }).length,
      co: edges.filter(function (e) { return e.kind === 'co'; }).length,
      full: M.NODES.filter(function (n) { return n.r || n.code; }).length
    };
    return M;
  };
})(window.MP);
