/* 思维宫殿 · 星图引擎 · 主题适配、精灵、氛围与 Canvas 渲染 */
(function (M) {
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  M.AtlasParts = M.AtlasParts || {};
  M.AtlasParts.renderer = {
      _h: function (h) {
    return this.light ? M.mix(h, '#14131A', .38) : h;
  },

      _ink: function (a) {
    var c = M.hex2rgb(this.light ? this.S.field : '#04030A');
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  },

      applyTheme: function (s) {
    this.S = s;
    this.light = s.mode === 'light';
    this.blend = this.light ? 'multiply' : 'lighter';
    this._sprites();
    this._atmosphere();
    if (this.w > 4 && this.h > 4) this._draw();
  },

      _sprites: function () {
    var light = this.light;
    var hues = {};
    M.LAYERS.forEach(function (l) { hues[l.hue] = 1; });
    M.DIMS.forEach(function (d) { hues[d.hue] = 1; });
    M.BINDS.forEach(function (b) { hues[b.hue] = 1; });
    M.THREADS.forEach(function (t) { hues[t.hue] = 1; });
    ['#ffffff', '#8B7BFF', '#35E0A1', '#FF4D8D', '#F5EFE6'].forEach(function (h) { hues[h] = 1; });
    var self = this;
    Object.keys(hues).forEach(function (h) {
      var s = 96, c = document.createElement('canvas'); c.width = c.height = s;
      var g = c.getContext('2d');
      var hh = light ? M.mix(h, '#14131A', .42) : h;
      var pk = light ? .5 : .95;
      var rg = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      rg.addColorStop(0, M.rgba(hh, pk)); rg.addColorStop(.16, M.rgba(hh, pk * .53));
      rg.addColorStop(.4, M.rgba(hh, pk * .17)); rg.addColorStop(.72, M.rgba(hh, pk * .042)); rg.addColorStop(1, M.rgba(hh, 0));
      g.fillStyle = rg; g.fillRect(0, 0, s, s);
      self.sprites[h] = c;
    });
    var ch = light
      ? ['#B4451F', '#1F6FB4', '#8A5A2B', '#6B7F3A', '#7A4E86', '#2E7D6A']
      : ['#C264FF', '#22D3EE', '#FF4D8D', '#FFC24B', '#2FB6FF', '#A3E635'];
    this.cloudHues = ch;
    var cpk = light ? .12 : .30;
    this.cloudSprites = ch.map(function (h) {
      var s = 256, c = document.createElement('canvas'); c.width = c.height = s;
      var g = c.getContext('2d');
      var rg = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      rg.addColorStop(0, M.rgba(h, cpk)); rg.addColorStop(.34, M.rgba(h, cpk * .4));
      rg.addColorStop(.68, M.rgba(h, cpk * .117)); rg.addColorStop(1, M.rgba(h, 0));
      g.fillStyle = rg; g.fillRect(0, 0, s, s);
      return c;
    });
    this.grain = this.ctx.createPattern(this._grainCanvas(), 'repeat');
  },

      _atmosphere: function () {
    var light = this.light, S = this.S;
    var starInk = light ? M.mix(S.ink, S.field, .42) : '#F2ECE3';
    this.clouds = [];
    for (var i = 0; i < 7; i++) {
      this.clouds.push({
        x: (Math.random() - .5) * 1500, y: (Math.random() - .5) * 1000,
        s: 520 + Math.random() * 760, sp: this.cloudSprites[i % this.cloudSprites.length],
        vx: (Math.random() - .5) * 5, vy: (Math.random() - .5) * 4, ph: Math.random() * TAU
      });
    }
    this.stars = [];
    for (var l = 0; l < 3; l++) {
      var cnt = [150, 110, 70][l];
      for (var j = 0; j < cnt; j++) {
        this.stars.push({
          x: (Math.random() - .5) * 3400, y: (Math.random() - .5) * 2400,
          r: Math.random() * (l === 2 ? 1.5 : .9) + .25, p: l, tw: Math.random() * TAU,
          h: light ? starInk : (Math.random() < .12 ? ['#FFC24B', '#22D3EE', '#FF4D8D'][j % 3] : '#F2ECE3')
        });
      }
    }
    var dustHues = light
      ? [M.mix(S.acc, S.field, .3), M.mix(S.acc2, S.field, .3), M.mix(S.ink, S.field, .45), M.mix(S.ink, S.field, .6)]
      : ['#C264FF', '#22D3EE', '#FFC24B', '#F2ECE3'];
    this.dustP = [];
    for (var k = 0; k < 420; k++) {
      this.dustP.push({
        x: (Math.random() - .5) * 2200, y: (Math.random() - .5) * 1600,
        vx: (Math.random() - .5) * 7, vy: (Math.random() - .5) * 7,
        r: Math.random() * 1.25 + .3, a: Math.random() * .5 + .12,
        h: dustHues[k % 4]
      });
    }
  },

  /* ── 渲染 ── */
      _draw: function () {
    var g = this.ctx, W = this.w, H = this.h, P = this.P, t = this.t, S = this.S, L = this.light;
    var glowK = P.glow * (S.glow == null ? 1 : S.glow);
    var dustK = P.dust * (S.dust == null ? .6 : S.dust);
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    var bg = g.createLinearGradient(0, 0, W * .4, H);
    bg.addColorStop(0, M.mix(S.field, S.overlay, .62));
    bg.addColorStop(.5, S.field);
    bg.addColorStop(1, M.mix(S.field, S.acc, L ? .05 : .07));
    g.fillStyle = bg; g.fillRect(0, 0, W, H);

    /* 星云 */
    g.globalCompositeOperation = this.blend;
    for (var i = 0; i < this.clouds.length; i++) {
      var c = this.clouds[i];
      var cx = c.x + Math.sin(t * .04 + c.ph) * 70, cy = c.y + Math.cos(t * .033 + c.ph) * 55;
      var p = this.w2s(cx, cy), sz = c.s * this.cam.k;
      g.globalAlpha = (.5 + Math.sin(t * .12 + c.ph) * .14) * (L ? .5 : 1) * clamp(.4 + glowK * .6, 0, 1.4);
      g.drawImage(c.sp, p[0] - sz / 2, p[1] - sz / 2, sz, sz);
    }
    g.globalAlpha = 1;

    /* 星场（视差） */
    for (i = 0; i < this.stars.length; i++) {
      var s = this.stars[i], pf = [.22, .45, .72][s.p];
      var sx = W / 2 + (s.x - this.cam.x * pf) * this.cam.k * .6;
      var sy = H / 2 + (s.y - this.cam.y * pf) * this.cam.k * .6;
      sx = ((sx % (W + 80)) + W + 80) % (W + 80) - 40;
      sy = ((sy % (H + 80)) + H + 80) % (H + 80) - 40;
      var tw = .35 + .65 * (0.5 + 0.5 * Math.sin(t * 1.1 + s.tw));
      g.globalAlpha = tw * (.3 + s.p * .22) * (L ? .5 : 1);
      g.fillStyle = s.h;
      g.beginPath(); g.arc(sx, sy, s.r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';

    /* 网格 */
    if (P.grid) {
      g.strokeStyle = M.rgba(this._h(S.acc), S.hair * .85); g.lineWidth = 1;
      var step = 120 * this.cam.k;
      if (step > 14) {
        var ox = (W / 2 - this.cam.x * this.cam.k) % step, oy = (H / 2 - this.cam.y * this.cam.k) % step;
        g.beginPath();
        for (var x = ox; x < W; x += step) { g.moveTo(x, 0); g.lineTo(x, H); }
        for (var y = oy; y < H; y += step) { g.moveTo(0, y); g.lineTo(W, y); }
        g.stroke();
      }
      g.strokeStyle = M.rgba(this._h(S.acc2), S.hair * 1.15);
      g.beginPath();
      for (var rr = 1; rr <= 5; rr++) { var rad = rr * 150 * this.cam.k; g.moveTo(W / 2 + rad, H / 2); g.arc(W / 2, H / 2, rad, 0, TAU); }
      g.stroke();
    }

    /* 尘埃 */
    var dn = Math.round(this.dustP.length * clamp(dustK, 0, 1.4));
    g.globalCompositeOperation = this.blend;
    for (i = 0; i < dn; i++) {
      var dp = this.dustP[i];
      var px = dp.x + Math.sin(t * .18 + i) * 26, py = dp.y + Math.cos(t * .15 + i * .7) * 22;
      var q = this.w2s(px, py);
      if (q[0] < -20 || q[0] > W + 20 || q[1] < -20 || q[1] > H + 20) continue;
      g.globalAlpha = dp.a * .5;
      g.fillStyle = dp.h;
      g.beginPath(); g.arc(q[0], q[1], dp.r * this.cam.k * .8, 0, TAU); g.fill();
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';

    /* 邻域集合 */
    var focusId = this.hover || this.sel;
    var nb = focusId ? this.adj[focusId] : null;
    var self = this;
    function lit(p) { return focusId && (p.d.id === focusId || (nb && nb[p.d.id])); }
    function dimmed(p) {
      if (P.focus && focusId) return !lit(p);
      if (self.query && !p.on) return true;
      return false;
    }

    /* 边 */
    var guideLabels = this._guides(g);
    var ea = P.edgeAlpha;
    var kinds = ['dep', 'co', 'cf'];
    var pass, k;
    /* 图解布局里跨图的长弦压暗，让层/环/簇的结构先被看见 */
    var diagram = P.layout !== 'nebula', FAR2 = 300 * 300;
    for (pass = 0; pass < (diagram ? 3 : 2); pass++) {
      for (k = 0; k < 3; k++) {
        var kind = kinds[k];
        if (kind === 'cf' && !P.showCf) continue;
        if (kind === 'co' && !P.showCo) continue;
        if (kind === 'dep' && !P.showDep) continue;
        var alpha = pass === 0 ? ea * .32 : pass === 1 ? ea * .95 : ea * .085;
        if (alpha < .006) continue;
        g.strokeStyle = M.rgba(this._h(M.KIND[kind].hue), alpha);
        g.lineWidth = pass === 1 ? 1.6 : .8;
        g.beginPath();
        var any = false;
        for (i = 0; i < this.edges.length; i++) {
          var e = this.edges[i];
          if (e.kind !== kind || !e.s.on || !e.t.on) continue;
          var isLit = focusId && (e.s.d.id === focusId || e.t.d.id === focusId);
          if (pass === 2 ? isLit : (pass === 1) !== !!isLit) continue;
          if (pass !== 1 && P.focus && focusId) continue;
          if (dimmed(e.s) && dimmed(e.t)) continue;
          if (diagram && !isLit) {
            var wx = e.t.x - e.s.x, wy = e.t.y - e.s.y;
            if ((pass === 2) !== (wx * wx + wy * wy > FAR2)) continue;
          }
          var p1 = this.w2s(e.s.x, e.s.y), p2 = this.w2s(e.t.x, e.t.y);
          var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
          var ddx = p2[0] - p1[0], ddy = p2[1] - p1[1];
          var cv = P.curve * .22;
          g.moveTo(p1[0], p1[1]);
          g.quadraticCurveTo(mx - ddy * cv, my + ddx * cv, p2[0], p2[1]);
          any = true;
        }
        if (any) g.stroke();
      }
    }

    /* 节点 */
    var order = this.nodes.slice().sort(function (a, b) { return (lit(a) ? 1 : 0) - (lit(b) ? 1 : 0); });
    g.globalCompositeOperation = this.blend;
    for (i = 0; i < order.length; i++) {
      var p = order[i];
      if (!p.on && !this.query) { p.a = lerp(p.a, 0, .12); if (p.a < .02) continue; }
      else if (!p.on) { p.a = lerp(p.a, .1, .12); }
      else p.a = lerp(p.a, 1, .12);
      var hue = this.hueOf(p.d);
      var dep = 1 + p.z * .34 * P.depth;
      var base = (2.6 + Math.sqrt(p.d.degree) * 1.35) * P.nodeScale * dep;
      var isSel = p.d.id === this.sel, isHov = p.d.id === this.hover, isLit = lit(p);
      var boost = isSel ? 1.5 : isHov ? 1.34 : isLit ? 1.14 : 1;
      var pulse = 1 + Math.sin(t * 1.5 + p.ph) * .045;
      p.r = base * boost * pulse;
      var q = this.w2s(p.x, p.y);
      p.sx = q[0]; p.sy = q[1];
      if (q[0] < -90 || q[0] > W + 90 || q[1] < -90 || q[1] > H + 90) { p.sr = p.r * this.cam.k; continue; }
      var fade = dimmed(p) ? .16 : 1;
      var depthFade = 1 - Math.abs(p.z) * .34 * P.depth;
      var al = p.a * fade * depthFade;
      var gr = p.r * this.cam.k * (4.6 + glowK * 3.4) * (isLit ? 1.25 : 1);
      g.globalAlpha = clamp(al * (.24 + glowK * .4) * (isLit ? 1.5 : 1), 0, 1);
      var sp = this.sprites[hue] || this.sprites['#ffffff'];
      g.drawImage(sp, q[0] - gr, q[1] - gr, gr * 2, gr * 2);
      p.sr = p.r * this.cam.k;
      p._al = al; p._hue = hue; p._lit = isLit; p._sel = isSel; p._hov = isHov;
    }
    g.globalCompositeOperation = 'source-over';
    for (i = 0; i < order.length; i++) {
      var p2 = order[i];
      if (p2._al == null || p2._al < .03 || p2.sx == null) continue;
      if (p2.sx < -40 || p2.sx > W + 40 || p2.sy < -40 || p2.sy > H + 40) continue;
      var rr = Math.max(1.1, p2.sr);
      var nh = this._h(p2._hue);
      g.globalAlpha = clamp(p2._al, 0, 1);
      g.fillStyle = nh;
      g.beginPath(); g.arc(p2.sx, p2.sy, rr, 0, TAU); g.fill();
      g.fillStyle = 'M.rgba(255,255,255,' + (p2._lit ? .92 : .6) + ')';
      g.beginPath(); g.arc(p2.sx - rr * .22, p2.sy - rr * .22, rr * .42, 0, TAU); g.fill();
      if (p2._sel || p2._hov) {
        var ringR = rr + 6 + Math.sin(t * 2.4) * 1.6;
        g.strokeStyle = M.rgba(nh, .9); g.lineWidth = 1.4;
        g.beginPath(); g.arc(p2.sx, p2.sy, ringR, 0, TAU); g.stroke();
        g.strokeStyle = M.rgba(nh, .28); g.lineWidth = 1;
        g.beginPath(); g.arc(p2.sx, p2.sy, ringR + 6 + Math.sin(t * 2.4 - .8) * 2.4, 0, TAU); g.stroke();
      }
      if (p2.d.x >= 2 && this.P.colorBy === 'ind') {
        g.strokeStyle = M.rgba(this._h('#FF3B4E'), .5); g.lineWidth = 1;
        g.beginPath(); g.arc(p2.sx, p2.sy, rr + 3, 0, TAU); g.stroke();
      }
    }
    g.globalAlpha = 1;

    /* 星心铭牌 */
    if (P.layout === 'nebula') {
      var o = this.w2s(0, 0), kk = this.cam.k;
      var mr = 138 * kk;
      var veil = g.createRadialGradient(o[0], o[1], 0, o[0], o[1], mr * 1.32);
      veil.addColorStop(0, this._ink(.94));
      veil.addColorStop(.62, this._ink(.82));
      veil.addColorStop(1, this._ink(0));
      g.fillStyle = veil; g.beginPath(); g.arc(o[0], o[1], mr * 1.32, 0, TAU); g.fill();
      g.globalCompositeOperation = this.blend;
      var halo = g.createRadialGradient(o[0], o[1], 0, o[0], o[1], mr * 1.5);
      halo.addColorStop(0, M.rgba(this._h(S.acc), .20 * clamp(.4 + glowK * .6, 0, 1.5)));
      halo.addColorStop(.55, M.rgba(this._h(S.acc2), .06 * clamp(.4 + glowK * .6, 0, 1.5)));
      halo.addColorStop(1, M.rgba(this._h(S.acc2), 0));
      g.fillStyle = halo; g.beginPath(); g.arc(o[0], o[1], mr * 1.5, 0, TAU); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = M.rgba(this._h(S.acc), .22); g.lineWidth = 1;
      g.beginPath(); g.arc(o[0], o[1], mr, 0, TAU); g.stroke();
      g.strokeStyle = M.rgba(this._h(S.acc2), .13);
      g.beginPath(); g.arc(o[0], o[1], mr * .82, t * .06, t * .06 + 2.1); g.stroke();
      g.beginPath(); g.arc(o[0], o[1], mr * .82, t * .06 + Math.PI, t * .06 + Math.PI + 2.1); g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (mr >= 22) {
        var full = mr >= 46;
        g.font = '700 ' + (full ? clamp(30 * kk, 13, 34) : clamp(mr * .36, 9, 16)) + 'px "Noto Serif SC","Songti SC",serif';
        var tg = g.createLinearGradient(o[0] - mr * .7, 0, o[0] + mr * .7, 0);
        tg.addColorStop(0, this._h(S.acc)); tg.addColorStop(.5, this._h(M.mix(S.acc, S.acc2, .5))); tg.addColorStop(1, this._h(S.acc2));
        g.fillStyle = tg;
        g.fillText(full ? '思维宫殿' : '宫殿', o[0], o[1] - (mr >= 92 ? 13 * kk : 0));
        if (mr >= 92) {
          g.font = clamp(10 * kk, 7, 12) + 'px "JetBrains Mono",Consolas,monospace';
          g.fillStyle = M.rgba(S.ink2, .9);
          g.fillText(M.STATS.nodes + ' CONCEPTS · ' + M.STATS.edges + ' LINKS', o[0], o[1] + 15 * kk);
          g.fillStyle = M.rgba(S.ink3, .85);
          g.fillText('5 DIMENSIONS · 3 META AXES · 11 STRATA', o[0], o[1] + 32 * kk);
        }
      }
      g.textAlign = 'left'; g.textBaseline = 'top';
    }

    /* 标签：按重要度贪心避让，四个候选位放不下就不画 */
    var thr = 1 - P.labels;
    if (W < 720) thr = Math.min(.96, thr + (W < 480 ? .22 : .12));
    var maxDeg = 18;
    var cand = [];
    for (i = 0; i < order.length; i++) {
      var p3 = order[i];
      if (p3._al == null || p3._al < .25 || p3.sx == null) continue;
      if (p3.sx < 10 || p3.sx > W - 10 || p3.sy < 10 || p3.sy > H - 10) continue;
      var imp = p3.d.degree / maxDeg;
      if (!(p3._sel || p3._hov || p3._lit || imp >= thr || (this.cam.k > 1.7 && imp >= thr - .22))) continue;
      cand.push(p3);
    }
    function pri(p) { return (p._sel || p._hov ? 900 : p._lit ? 400 : 0) + p.d.degree; }
    cand.sort(function (a, b) { return pri(b) - pri(a); });
    var boxes = [];
    function hits(x, y, w, h) {
      for (var bi = 0; bi < boxes.length; bi++) {
        var b = boxes[bi];
        if (x < b[0] + b[2] && x + w > b[0] && y < b[1] + b[3] && y + h > b[1]) return true;
      }
      return false;
    }
    for (i = 0; i < cand.length; i++) {
      var q = cand[i], qr = Math.max(3, q.sr) + 2;
      boxes.push([q.sx - qr, q.sy - qr, qr * 2, qr * 2]);
    }
    var medBox = null;
    if (P.layout === 'nebula') {
      var mo = this.w2s(0, 0), mk = this.cam.k, mr2 = 138 * mk;
      if (mr2 >= 22) {
        var full2 = mr2 >= 46, fm2 = full2 ? clamp(30 * mk, 13, 34) : clamp(mr2 * .36, 9, 16);
        g.font = '700 ' + fm2 + 'px "Noto Serif SC","Songti SC",serif';
        var tw2 = g.measureText(full2 ? '思维宫殿' : '宫殿').width;
        var top2 = mo[1] - (mr2 >= 92 ? 13 * mk + fm2 / 2 : fm2 / 2);
        var bot2 = mo[1] + (mr2 >= 92 ? 32 * mk + 10 : fm2 / 2);
        if (mr2 >= 92) {
          g.font = clamp(10 * mk, 7, 12) + 'px "JetBrains Mono",Consolas,monospace';
          tw2 = Math.max(tw2, g.measureText(M.STATS.nodes + ' CONCEPTS · ' + M.STATS.edges + ' LINKS').width, g.measureText('5 DIMENSIONS · 3 META AXES · 11 STRATA').width);
        }
        medBox = [mo[0] - tw2 / 2 - 8, top2 - 8, tw2 + 16, bot2 - top2 + 16];
        boxes.push(medBox);
        g.textAlign = 'left'; g.textBaseline = 'top';
      }
    }
    g.textAlign = 'left'; g.textBaseline = 'middle';
    var gboxes = medBox ? [medBox] : [];
    for (i = 0; i < guideLabels.length; i++) {
      var gl = guideLabels[i];
      var fs1 = clamp(12.5 * Math.min(this.cam.k, 1.4), 9.5, 15);
      g.font = '700 ' + fs1 + 'px "JetBrains Mono","Noto Serif SC",Consolas,monospace';
      var gw = g.measureText(gl.s).width;
      var fs2 = clamp(11 * Math.min(this.cam.k, 1.4), 8.5, 13);
      if (gl.s2) { g.font = fs2 + 'px "Noto Serif SC","Songti SC",serif'; gw = Math.max(gw, g.measureText(gl.s2).width); }
      var gh = gl.s2 ? fs1 + fs2 + 5 : 15;
      if (gl.x < -60 || gl.x > W + 60 || gl.y < -60 || gl.y > H + 60) continue;
      var gx = gl.align === 'right' ? gl.x - gw : gl.align === 'center' ? gl.x - gw / 2 : gl.x;
      gx = clamp(gx, 8, Math.max(8, W - gw - 8));
      var gyc = clamp(gl.y, gh / 2 + 8, Math.max(gh / 2 + 8, H - gh / 2 - 8));
      var gy = gl.s2 ? gyc - gh / 2 + fs1 / 2 : gyc;
      var gb = [gx - 3, gyc - gh / 2 - 2, gw + 6, gh + 4], clash = false;
      for (var gi = 0; gi < gboxes.length; gi++) {
        var ob = gboxes[gi];
        if (gb[0] < ob[0] + ob[2] && gb[0] + gb[2] > ob[0] && gb[1] < ob[1] + ob[3] && gb[1] + gb[3] > ob[1]) { clash = true; break; }
      }
      if (clash) continue;
      gboxes.push(gb); boxes.push(gb);
      g.globalAlpha = .95;
      g.shadowColor = this._ink(.98); g.shadowBlur = 8;
      g.fillStyle = gl.hue;
      g.font = '700 ' + fs1 + 'px "JetBrains Mono","Noto Serif SC",Consolas,monospace';
      g.fillText(gl.s, gx, gy);
      if (gl.s2) {
        g.font = fs2 + 'px "Noto Serif SC","Songti SC",serif';
        g.fillStyle = M.rgba(gl.hue, .74);
        g.fillText(gl.s2, gx, gy + fs1 / 2 + fs2 / 2 + 4);
      }
      g.shadowBlur = 0;
    }
    g.globalAlpha = 1;
    g.textBaseline = 'top';
    g.textAlign = 'left'; g.textBaseline = 'top';
    for (i = 0; i < cand.length; i++) {
      var p4 = cand[i];
      var big = p4._sel || p4._hov;
      var fs = clamp(10.5 * Math.min(this.cam.k, 1.5), 9.5, 15) * (big ? 1.16 : 1);
      g.font = (big ? '600 ' : '400 ') + fs + 'px "Inter","PingFang SC","Microsoft YaHei",sans-serif';
      var tw = g.measureText(p4.d.n).width, th = fs * 1.24, r4 = Math.max(2, p4.sr);
      var opts = [
        [p4.sx - tw / 2, p4.sy + r4 + 4],
        [p4.sx - tw / 2, p4.sy - r4 - 4 - th],
        [p4.sx + r4 + 5, p4.sy - th / 2],
        [p4.sx - r4 - 5 - tw, p4.sy - th / 2]
      ];
      var pick = null;
      for (var oi = 0; oi < opts.length; oi++) {
        var ox = opts[oi][0], oy = opts[oi][1];
        if (ox < 3 || ox + tw > W - 3 || oy < 3 || oy + th > H - 3) continue;
        if (hits(ox - 2, oy - 1, tw + 4, th + 2)) continue;
        pick = [ox, oy]; break;
      }
      if (!pick) { if (!big) continue; pick = opts[0]; }
      boxes.push([pick[0] - 2, pick[1] - 1, tw + 4, th + 2]);
      g.globalAlpha = clamp(p4._al * (p4._lit || big || L ? 1 : .78), 0, 1);
      g.shadowColor = this._ink(.98); g.shadowBlur = 7;
      g.fillStyle = big ? S.ink : (p4._lit ? M.mix(S.ink, S.ink2, L ? .1 : .22) : (L ? S.ink : S.ink2));
      g.fillText(p4.d.n, pick[0], pick[1]);
      g.shadowBlur = 0;
    }
    g.globalAlpha = 1;

    /* 颗粒 */
    if (this.grain) {
      g.globalCompositeOperation = L ? 'multiply' : 'source-over';
      g.globalAlpha = clamp((S.grain == null ? .5 : S.grain) * (L ? .34 : .5), 0, 1);
      g.fillStyle = this.grain; g.fillRect(0, 0, W, H);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }

    /* 暗角 */
    var vig = S.vig == null ? .72 : S.vig;
    var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .34, W / 2, H / 2, Math.max(W, H) * .78);
    vg.addColorStop(0, this._ink(0));
    vg.addColorStop(1, this._ink(clamp(vig * (L ? .22 : 1), 0, .95)));
    g.fillStyle = vg; g.fillRect(0, 0, W, H);
  },

      _grainCanvas: function () {
    var gc = document.createElement('canvas'); gc.width = gc.height = 128;
    var gg = gc.getContext('2d'), id = gg.createImageData(128, 128);
    for (var i = 0; i < id.data.length; i += 4) { var v = 120 + Math.random() * 135; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 13; }
    gg.putImageData(id, 0, 0); return gc;
  }
  };
})(window.MP);
