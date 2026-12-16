/* 思维宫殿 · 星图引擎 · 布局与相机取景（靶位、脚手架、fit） */
(function (M) {
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  M.AtlasParts = M.AtlasParts || {};
  M.AtlasParts.layout = {
  /* 四种布局各自的靶位：同一批概念，四种组织原则 */
      _targets: function () {
    var self = this;
    var groups = M.LAYERS.map(function (L) {
      return this.nodes.filter(function (p) { return p.d.L === L.id; })
        .sort(function (a, b) { return b.d.degree - a.d.degree; });
    }, this);
    var total = this.nodes.length || 1;
    this.nodes.forEach(function (p) { p.tg = {}; });

    /* 星云：角度 = 层级扇区（宽度 ∝ 概念数），半径 = 承重程度 */
    var gap = .05, usable = TAU - gap * M.LAYERS.length, a0 = -Math.PI / 2;
    this.rim = [];
    groups.forEach(function (ns, li) {
      var span = usable * ns.length / total;
      self.rim.push({ L: M.LAYERS[li], a: a0 + span / 2 });
      ns.forEach(function (p, j) {
        var u = ns.length > 1 ? j / (ns.length - 1) : .5;
        var h1 = ((j * 0.6180339887) % 1), h2 = ((j * 0.7548776662) % 1);
        var ang = a0 + span * ((j + .5) / ns.length) + (h1 - .5) * span * .55 / ns.length;
        var rad = (172 + 322 * Math.pow(u, .72)) * (.93 + h2 * .14);
        p.tg.nebula = [Math.cos(ang) * rad, Math.sin(ang) * rad];
      });
      a0 += span + gap;
    });

    /* 层序：一层一条横带，带内按承重排序 */
    this.bands = [];
    groups.forEach(function (ns, li) {
      var by = (li - 5) * 92;
      self.bands.push({ L: M.LAYERS[li], y: by });
      ns.forEach(function (p, j) {
        p.tg.strata = [128 + (j - (ns.length - 1) / 2) * 34, by];
      });
    });

    /* 星环：十一层同心环，人的思维在核，机器与学习在外 */
    this.rings = [];
    groups.forEach(function (ns, li) {
      var r = 128 + li * 45;
      self.rings.push({ L: M.LAYERS[li], r: r });
      ns.forEach(function (p, j) {
        var ang = -Math.PI / 2 + ((j + .5) / ns.length) * TAU;
        p.tg.orbit = [Math.cos(ang) * r * 1.25, Math.sin(ang) * r * .88];
      });
    });

    /* 主线：七条贯穿线各自成团 */
    var tg = {};
    M.THREADS.forEach(function (t, k) { tg[t.id] = k; });
    var buckets = M.THREADS.map(function () { return []; });
    this.nodes.forEach(function (p) { buckets[tg[p.d.t[0]] || 0].push(p); });
    this.clusters = [];
    buckets.forEach(function (ns, k) {
      var ta = (k / M.THREADS.length) * TAU - Math.PI / 2;
      var cx = Math.cos(ta) * 470 * 1.16, cy = Math.sin(ta) * 470 * .86;
      var R = 58 + 12.5 * Math.sqrt(ns.length);
      self.clusters.push({ T: M.THREADS[k], x: cx, y: cy, n: ns.length, R: R });
      ns.sort(function (a, b) { return b.d.degree - a.d.degree; });
      ns.forEach(function (p, j) {
        var rr = R * .18 + R * .82 * Math.sqrt((j + .5) / ns.length), aa = j * 2.39996;
        p.tg.thread = [cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr];
      });
    });
  },

  /* 布局脚手架：让四种组织原则各自可见 */
      _guides: function (g) {
    var lay = this.P.layout, out = [], self = this, k = this.cam.k;
    var ax = this.ax, ay = this.ay, narrow = this.w < 640;
    g.lineWidth = 1;
    if (lay === 'nebula') {
      this.rim.forEach(function (r) {
        var i1 = self.w2s(Math.cos(r.a) * 196 * ax, Math.sin(r.a) * 196 * ay);
        var i2 = self.w2s(Math.cos(r.a) * 512 * ax, Math.sin(r.a) * 512 * ay);
        g.strokeStyle = M.rgba(self._h(r.L.hue), .10);
        g.beginPath(); g.moveTo(i1[0], i1[1]); g.lineTo(i2[0], i2[1]); g.stroke();
        var p = self.w2s(Math.cos(r.a) * 566 * ax, Math.sin(r.a) * 566 * ay);
        out.push({ x: p[0], y: p[1], s: narrow ? r.L.code : r.L.code + ' · ' + r.L.n, hue: self._h(r.L.hue), align: 'center' });
      });
    } else if (lay === 'strata') {
      this.bands.forEach(function (b) {
        var p1 = self.w2s(-600, b.y), p2 = self.w2s(800, b.y);
        g.strokeStyle = M.rgba(self._h(b.L.hue), .17);
        g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke();
        var lp = self.w2s(-880, b.y);
        out.push({ x: lp[0], y: lp[1], s: b.L.code, s2: narrow ? null : b.L.n, hue: self._h(b.L.hue), align: 'left' });
      });
    } else if (lay === 'orbit') {
      var o = this.w2s(0, 0);
      this.rings.forEach(function (r) {
        g.strokeStyle = M.rgba(self._h(r.L.hue), .15);
        g.beginPath(); g.ellipse(o[0], o[1], r.r * 1.25 * k, r.r * .88 * k, self.rot, 0, TAU); g.stroke();
        var p = self.w2s(0, -(r.r + 17) * .88);
        out.push({ x: p[0], y: p[1], s: r.L.code, hue: self._h(r.L.hue), align: 'center' });
      });
    } else if (lay === 'thread') {
      this.clusters.forEach(function (c) {
        var o = self.w2s(c.x, c.y);
        g.strokeStyle = M.rgba(self._h(c.T.hue), .16);
        g.beginPath(); g.arc(o[0], o[1], (c.R + 14) * k, 0, TAU); g.stroke();
        var p = self.w2s(c.x, c.y - c.R - 34);
        out.push({ x: p[0], y: p[1], s: c.T.n, s2: narrow ? null : c.n + ' 个概念', hue: self._h(c.T.hue), align: 'center' });
      });
    }
    return out;
  },

      fit: function (snap) {
    var ns = this.nodes.filter(function (p) { return p.on; });
    if (!ns.length || this.w < 60 || this.h < 60) return;
    var c = Math.cos(this.rot), s = Math.sin(this.rot);
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i, p, rx, ry;
    var pts = ns.map(function (q) { return [q.x, q.y]; });
    var lay = this.P.layout, mx = 20, my = 26;
    if (lay === 'nebula') {
      mx = this.w < 640 ? 34 : 82;
      var ax = this.ax, ay = this.ay;
      this.rim.forEach(function (r) { pts.push([Math.cos(r.a) * 566 * ax, Math.sin(r.a) * 566 * ay]); });
    } else if (lay === 'orbit') {
      my = 34;
      this.rings.forEach(function (r) { pts.push([0, -(r.r + 17) * .88]); });
    } else if (lay === 'thread') {
      my = 40; mx = 40;
      this.clusters.forEach(function (cl) { pts.push([cl.x, cl.y - cl.R - 40]); pts.push([cl.x - cl.R, cl.y]); pts.push([cl.x + cl.R, cl.y]); });
    }
    for (i = 0; i < pts.length; i++) {
      p = pts[i]; rx = p[0] * c - p[1] * s; ry = p[0] * s + p[1] * c;
      if (rx < x0) x0 = rx; if (rx > x1) x1 = rx;
      if (ry < y0) y0 = ry; if (ry > y1) y1 = ry;
    }
    var pad = 82;
    if (lay === 'strata') x0 = Math.min(x0, -900);
    var k = clamp(Math.min((this.w - 36 - mx * 2) / (x1 - x0 + pad * 2), (this.h - 108 - my * 2) / (y1 - y0 + pad * 2)), .08, 2.4);
    this.cam.tk = k; this.cam.tx = (x0 + x1) / 2; this.cam.ty = (y0 + y1) / 2 + 26 / k;
    if (snap) { this.cam.k = k; this.cam.x = this.cam.tx; this.cam.y = this.cam.ty; }
  }
  };
})(window.MP);
