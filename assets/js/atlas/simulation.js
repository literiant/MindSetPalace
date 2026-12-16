/* 思维宫殿 · 星图引擎 · 力学仿真 */
(function (M) {
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  M.AtlasParts = M.AtlasParts || {};
  M.AtlasParts.simulation = {
  /* ── 力学 ── */
      _forces: function (dt) {
    var P = this.P, ns = this.nodes, n = ns.length;
    var rep = 2600 * P.repulsion, L = 74 * P.linkDist;
    var i, j, a, b, dx, dy, d2, d, f;
    var diagram = P.layout !== 'nebula';
    var cut = diagram ? 2600 : 340000, repK = diagram ? .55 : 1;
    for (i = 0; i < n; i++) {
      a = ns[i]; if (!a.on) continue;
      for (j = i + 1; j < n; j++) {
        b = ns[j]; if (!b.on) continue;
        dx = a.x - b.x; dy = a.y - b.y; d2 = dx * dx + dy * dy;
        if (d2 > cut) continue;
        if (d2 < 1) { d2 = 1; dx = (Math.random() - .5); dy = (Math.random() - .5); }
        f = rep * repK / d2; d = Math.sqrt(d2);
        var fx = dx / d * f, fy = dy / d * f;
        a.vx += fx; a.vy += fy; b.vx -= fx; b.vy -= fy;
      }
    }
    var sK = diagram ? .12 : 1, sCap = diagram ? .35 : 2.1;
    for (i = 0; i < this.edges.length; i++) {
      var e = this.edges[i];
      if (!e.s.on || !e.t.on) continue;
      if (e.kind === 'cf' && !P.showCf) continue;
      if (e.kind === 'co' && !P.showCo) continue;
      if (e.kind === 'dep' && !P.showDep) continue;
      dx = e.t.x - e.s.x; dy = e.t.y - e.s.y; d = Math.sqrt(dx * dx + dy * dy) || 1;
      var want = L * (e.kind === 'cf' ? 1.5 : e.kind === 'co' ? 1.15 : 1);
      f = clamp((d - want) * 0.012 * M.KIND[e.kind].w * sK, -sCap, sCap);
      var ux = dx / d * f, uy = dy / d * f;
      e.s.vx += ux; e.s.vy += uy; e.t.vx -= ux; e.t.vy -= uy;
    }
    var lay = P.layout;
    var px = .030, py = .030;
    for (i = 0; i < n; i++) {
      a = ns[i]; if (!a.on) continue;
      var grav = lay === 'nebula' ? 0.0004 : 0;
      a.vx -= a.x * grav; a.vy -= a.y * grav;
      var tg = a.tg[lay];
      if (lay === 'nebula') {
        var ax = this.ax, ay = this.ay;
        a.vx += (tg[0] * ax - a.x) * px; a.vy += (tg[1] * ay - a.y) * py;
        var qx = a.x / ax, qy = a.y / ay, qr = Math.sqrt(qx * qx + qy * qy);
        if (qr < 188) {
          var push = (188 - qr) * 0.055;
          if (qr < .01) { qx = 1; qy = 0; qr = 1; }
          a.vx += qx / qr * push; a.vy += qy / qr * push;
        }
      }
      if (a.pin) { a.vx = 0; a.vy = 0; continue; }
      if (diagram) {
        /* 图解布局在位置空间松弛，避免强弹簧过冲 */
        a.x += (tg[0] - a.x) * .13 + a.vx * .05;
        a.y += (tg[1] - a.y) * (lay === 'strata' ? .26 : .13) + a.vy * .05;
        a.vx *= .5; a.vy *= .5;
      } else {
        a.vx *= 0.84; a.vy *= 0.84;
        var sp = Math.sqrt(a.vx * a.vx + a.vy * a.vy);
        if (sp > 26) { a.vx = a.vx / sp * 26; a.vy = a.vy / sp * 26; }
        a.x += a.vx * dt; a.y += a.vy * dt;
      }
    }
  }
  };
})(window.MP);
