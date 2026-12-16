/* ═══ 思维宫殿 · 星图引擎 ═══ */
(function (M) {
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hex2rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function rgba(h, a) { var c = hex2rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  var KIND = {
    dep: { hue: '#8B7BFF', n: '依赖', w: 1.0 },
    co: { hue: '#35E0A1', n: '可组合', w: 0.8 },
    cf: { hue: '#FF4D8D', n: '易混淆', w: 1.25 }
  };

  function Atlas(canvas) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.dpr = 1; this.w = 0; this.h = 0;
    this.ax = 1.24; this.ay = .84;
    this.cam = { x: 0, y: 0, k: 1, tx: 0, ty: 0, tk: 1 };
    this.rot = 0;
    this.nodes = []; this.edges = [];
    this.hover = null; this.sel = null; this.drag = null; this.panning = null;
    this.mouse = { x: -9999, y: -9999, inside: false };
    this.t = 0; this.last = 0; this.raf = 0; this.running = false;
    this.visible = true;
    this._fit = false; this._autoFit = 0;
    this.P = {
      layout: 'nebula', colorBy: 'layer', repulsion: 1.0, linkDist: 1.0, edgeAlpha: 0.5,
      nodeScale: 1.0, glow: 1.0, dust: 0.6, labels: 0.5, curve: 0.5, speed: 1.0,
      depth: 0.5, grid: false, drift: true, focus: false, showCf: false, showCo: false, showDep: true
    };
    this.filterLayers = {}; this.filterThreads = {};
    M.LAYERS.forEach(function (l) { this.filterLayers[l.id] = true; }, this);
    M.THREADS.forEach(function (t) { this.filterThreads[t.id] = true; }, this);
    this.query = '';
    this.S = M.style || { mode: 'dark', field: '#08070D', surface: '#100E17', overlay: '#17141F', ink: '#F4F1EA', ink2: '#A8A2B8', ink3: '#6E6880', ink4: '#4A4557', acc: '#FFC24B', acc2: '#22D3EE', hair: .09, grain: .5, vig: .72, glow: 1, dust: .6 };
    this.light = this.S.mode === 'light';
    this.blend = 'lighter';
    this.sprites = {}; this.clouds = []; this.stars = []; this.dustP = [];
    this._build();
    this._sprites();
    this._atmosphere();
    this._bind();
    this.resize();
  }

  Atlas.prototype._build = function () {
    var self = this;
    var n = M.NODES.length;
    M.NODES.forEach(function (d, i) {
      var ang = (i / n) * TAU * 3.2 + d.L * 0.7;
      var rad = 90 + Math.sqrt(i / n) * 430 + (d.L - 5) * 12;
      self.nodes.push({
        d: d, x: Math.cos(ang) * rad, y: Math.sin(ang) * rad * 0.72,
        vx: 0, vy: 0, pin: false, z: Math.sin(i * 2.399) * 0.9,
        ph: (i * 0.618) % TAU, r: 3, sr: 3, a: 1, on: true, hot: 0
      });
    });
    this.idx = {};
    this.nodes.forEach(function (p) { this.idx[p.d.id] = p; }, this);
    this.edges = M.EDGES.map(function (e) { return { s: self.idx[e.s.id], t: self.idx[e.t.id], kind: e.kind }; });
    this.adj = {};
    this.nodes.forEach(function (p) { this.adj[p.d.id] = {}; }, this);
    this.edges.forEach(function (e) { this.adj[e.s.d.id][e.t.d.id] = e.kind; this.adj[e.t.d.id][e.s.d.id] = e.kind; }, this);
    this._targets();
    this.nodes.forEach(function (p) {
      p.x = p.tg.nebula[0] + (Math.random() - .5) * 150;
      p.y = p.tg.nebula[1] + (Math.random() - .5) * 150;
    });
  };

  /* 四种布局各自的靶位：同一批概念，四种组织原则 */
  Atlas.prototype._targets = function () {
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
  };

  /* 亮场反转：同一份色相在纸上要压暗，发光要改成投影 */
  Atlas.prototype._h = function (h) {
    return this.light ? M.mix(h, '#14131A', .38) : h;
  };
  Atlas.prototype._ink = function (a) {
    var c = hex2rgb(this.light ? this.S.field : '#04030A');
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  };

  Atlas.prototype.applyTheme = function (s) {
    this.S = s;
    this.light = s.mode === 'light';
    this.blend = this.light ? 'multiply' : 'lighter';
    this._sprites();
    this._atmosphere();
    if (this.w > 4 && this.h > 4) this._draw();
  };

  Atlas.prototype._sprites = function () {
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
      rg.addColorStop(0, rgba(hh, pk)); rg.addColorStop(.16, rgba(hh, pk * .53));
      rg.addColorStop(.4, rgba(hh, pk * .17)); rg.addColorStop(.72, rgba(hh, pk * .042)); rg.addColorStop(1, rgba(hh, 0));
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
      rg.addColorStop(0, rgba(h, cpk)); rg.addColorStop(.34, rgba(h, cpk * .4));
      rg.addColorStop(.68, rgba(h, cpk * .117)); rg.addColorStop(1, rgba(h, 0));
      g.fillStyle = rg; g.fillRect(0, 0, s, s);
      return c;
    });
    this.grain = this.ctx.createPattern(this._grainCanvas(), 'repeat');
  };

  Atlas.prototype._atmosphere = function () {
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
  };

  Atlas.prototype.resize = function () {
    var r = this.cv.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pw = this.w, ph = this.h;
    this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.cv.width = Math.round(this.w * this.dpr);
    this.cv.height = Math.round(this.h * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this._aspect();
    if (!this._fit && this.w > 60 && this.h > 60) {
      this._fit = true;
      this._autoFit = 3.2;
      this.fit(true);
    } else if (this._fit && pw > 60 && ph > 60 && (Math.abs(this.w - pw) > 48 || Math.abs(this.h - ph) > 120) && !this._userCam) {
      /* 视口尺寸大变（旋转屏幕 / 缩放窗口 / 控制台开合）且用户没动过镜头时，重新适配构图 */
      this._autoFit = Math.max(this._autoFit, 1.8);
    }
  };

  /* 星云随画布长宽比改变形状：宽屏压扁，竖屏收圆，避免手机上缩成一团 */
  Atlas.prototype._aspect = function () {
    var s = clamp((this.w / Math.max(1, this.h)) / 1.45, .6, 1.22), q = Math.sqrt(s);
    this.ax = 1.24 * q; this.ay = .84 / q;
  };

  /* ── 坐标变换 ── */
  Atlas.prototype.w2s = function (x, y) {
    var c = Math.cos(this.rot), s = Math.sin(this.rot);
    var rx = x * c - y * s, ry = x * s + y * c;
    return [this.w / 2 + (rx - this.cam.x) * this.cam.k, this.h / 2 + (ry - this.cam.y) * this.cam.k];
  };
  Atlas.prototype.s2w = function (sx, sy) {
    var rx = (sx - this.w / 2) / this.cam.k + this.cam.x, ry = (sy - this.h / 2) / this.cam.k + this.cam.y;
    var c = Math.cos(-this.rot), s = Math.sin(-this.rot);
    return [rx * c - ry * s, rx * s + ry * c];
  };

  /* ── 着色 ── */
  Atlas.prototype.hueOf = function (d) {
    switch (this.P.colorBy) {
      case 'dim': return M.DIMS.filter(function (x) { return x.id === d.dim; })[0].hue;
      case 'bind': return M.BINDS.filter(function (x) { return x.id === d.b; })[0].hue;
      case 'ind': return ['#F5EFE6', '#FFC24B', '#FF4D8D', '#FF3B4E'][clamp(d.x, 0, 3)];
      case 'thread': return M.THREADS.filter(function (x) { return x.id === d.t[0]; })[0].hue;
      default: return d.hue;
    }
  };

  Atlas.prototype.applyFilter = function () {
    var q = this.query.trim().toLowerCase();
    this.nodes.forEach(function (p) {
      var d = p.d;
      var ok = this.filterLayers[d.L] && d.t.some(function (t) { return this.filterThreads[t]; }, this);
      if (ok && q) ok = (d.n + ' ' + d.e + ' ' + d.d).toLowerCase().indexOf(q) >= 0;
      p.on = ok;
    }, this);
  };

  /* ── 力学 ── */
  Atlas.prototype._forces = function (dt) {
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
      f = clamp((d - want) * 0.012 * KIND[e.kind].w * sK, -sCap, sCap);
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
  };

  /* 布局脚手架：让四种组织原则各自可见 */
  Atlas.prototype._guides = function (g) {
    var lay = this.P.layout, out = [], self = this, k = this.cam.k;
    var ax = this.ax, ay = this.ay, narrow = this.w < 640;
    g.lineWidth = 1;
    if (lay === 'nebula') {
      this.rim.forEach(function (r) {
        var i1 = self.w2s(Math.cos(r.a) * 196 * ax, Math.sin(r.a) * 196 * ay);
        var i2 = self.w2s(Math.cos(r.a) * 512 * ax, Math.sin(r.a) * 512 * ay);
        g.strokeStyle = rgba(self._h(r.L.hue), .10);
        g.beginPath(); g.moveTo(i1[0], i1[1]); g.lineTo(i2[0], i2[1]); g.stroke();
        var p = self.w2s(Math.cos(r.a) * 566 * ax, Math.sin(r.a) * 566 * ay);
        out.push({ x: p[0], y: p[1], s: narrow ? r.L.code : r.L.code + ' · ' + r.L.n, hue: self._h(r.L.hue), align: 'center' });
      });
    } else if (lay === 'strata') {
      this.bands.forEach(function (b) {
        var p1 = self.w2s(-600, b.y), p2 = self.w2s(800, b.y);
        g.strokeStyle = rgba(self._h(b.L.hue), .17);
        g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke();
        var lp = self.w2s(-880, b.y);
        out.push({ x: lp[0], y: lp[1], s: b.L.code, s2: narrow ? null : b.L.n, hue: self._h(b.L.hue), align: 'left' });
      });
    } else if (lay === 'orbit') {
      var o = this.w2s(0, 0);
      this.rings.forEach(function (r) {
        g.strokeStyle = rgba(self._h(r.L.hue), .15);
        g.beginPath(); g.ellipse(o[0], o[1], r.r * 1.25 * k, r.r * .88 * k, self.rot, 0, TAU); g.stroke();
        var p = self.w2s(0, -(r.r + 17) * .88);
        out.push({ x: p[0], y: p[1], s: r.L.code, hue: self._h(r.L.hue), align: 'center' });
      });
    } else if (lay === 'thread') {
      this.clusters.forEach(function (c) {
        var o = self.w2s(c.x, c.y);
        g.strokeStyle = rgba(self._h(c.T.hue), .16);
        g.beginPath(); g.arc(o[0], o[1], (c.R + 14) * k, 0, TAU); g.stroke();
        var p = self.w2s(c.x, c.y - c.R - 34);
        out.push({ x: p[0], y: p[1], s: c.T.n, s2: narrow ? null : c.n + ' 个概念', hue: self._h(c.T.hue), align: 'center' });
      });
    }
    return out;
  };

  /* ── 渲染 ── */
  Atlas.prototype._draw = function () {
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
      g.strokeStyle = rgba(this._h(S.acc), S.hair * .85); g.lineWidth = 1;
      var step = 120 * this.cam.k;
      if (step > 14) {
        var ox = (W / 2 - this.cam.x * this.cam.k) % step, oy = (H / 2 - this.cam.y * this.cam.k) % step;
        g.beginPath();
        for (var x = ox; x < W; x += step) { g.moveTo(x, 0); g.lineTo(x, H); }
        for (var y = oy; y < H; y += step) { g.moveTo(0, y); g.lineTo(W, y); }
        g.stroke();
      }
      g.strokeStyle = rgba(this._h(S.acc2), S.hair * 1.15);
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
        g.strokeStyle = rgba(this._h(KIND[kind].hue), alpha);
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
      g.fillStyle = 'rgba(255,255,255,' + (p2._lit ? .92 : .6) + ')';
      g.beginPath(); g.arc(p2.sx - rr * .22, p2.sy - rr * .22, rr * .42, 0, TAU); g.fill();
      if (p2._sel || p2._hov) {
        var ringR = rr + 6 + Math.sin(t * 2.4) * 1.6;
        g.strokeStyle = rgba(nh, .9); g.lineWidth = 1.4;
        g.beginPath(); g.arc(p2.sx, p2.sy, ringR, 0, TAU); g.stroke();
        g.strokeStyle = rgba(nh, .28); g.lineWidth = 1;
        g.beginPath(); g.arc(p2.sx, p2.sy, ringR + 6 + Math.sin(t * 2.4 - .8) * 2.4, 0, TAU); g.stroke();
      }
      if (p2.d.x >= 2 && this.P.colorBy === 'ind') {
        g.strokeStyle = rgba(this._h('#FF3B4E'), .5); g.lineWidth = 1;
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
      halo.addColorStop(0, rgba(this._h(S.acc), .20 * clamp(.4 + glowK * .6, 0, 1.5)));
      halo.addColorStop(.55, rgba(this._h(S.acc2), .06 * clamp(.4 + glowK * .6, 0, 1.5)));
      halo.addColorStop(1, rgba(this._h(S.acc2), 0));
      g.fillStyle = halo; g.beginPath(); g.arc(o[0], o[1], mr * 1.5, 0, TAU); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = rgba(this._h(S.acc), .22); g.lineWidth = 1;
      g.beginPath(); g.arc(o[0], o[1], mr, 0, TAU); g.stroke();
      g.strokeStyle = rgba(this._h(S.acc2), .13);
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
          g.fillStyle = rgba(S.ink2, .9);
          g.fillText(M.STATS.nodes + ' CONCEPTS · ' + M.STATS.edges + ' LINKS', o[0], o[1] + 15 * kk);
          g.fillStyle = rgba(S.ink3, .85);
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
        g.fillStyle = rgba(gl.hue, .74);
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
  };

  Atlas.prototype.fit = function (snap) {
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
  };

  Atlas.prototype._tick = function (ts) {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this._tick.bind(this));
    if (!this.last) this.last = ts;
    var raw = Math.min((ts - this.last) / 1000, .05); this.last = ts;
    if (!this.visible) return;
    var dt = raw * 60 * this.P.speed;
    this.t += raw * this.P.speed;
    if (this.P.drift && this.P.layout !== 'strata') this.rot += raw * .0075 * this.P.speed;
    if (this.P.speed > 0) this._forces(clamp(dt, .2, 2.2));
    if (this._autoFit > 0) { this._autoFit -= raw; this.fit(); }
    this.cam.x = lerp(this.cam.x, this.cam.tx, .14);
    this.cam.y = lerp(this.cam.y, this.cam.ty, .14);
    this.cam.k = lerp(this.cam.k, this.cam.tk, .14);
    this._draw();
  };

  Atlas.prototype.start = function () { if (this.running) return; this.running = true; this.last = 0; this.raf = requestAnimationFrame(this._tick.bind(this)); };
  Atlas.prototype.stop = function () { this.running = false; cancelAnimationFrame(this.raf); };

  /* ── 交互 ── */
  Atlas.prototype.pick = function (sx, sy) {
    var best = null, bd = 1e9;
    for (var i = 0; i < this.nodes.length; i++) {
      var p = this.nodes[i];
      if (!p.on || p.sx == null || p._al < .2) continue;
      var dx = sx - p.sx, dy = sy - p.sy, d = Math.sqrt(dx * dx + dy * dy);
      var hit = Math.max(p.sr + 7, 11);
      if (d < hit && d < bd) { bd = d; best = p; }
    }
    return best;
  };

  Atlas.prototype._bind = function () {
    var self = this, cv = this.cv;
    var ptrs = {}, pinch = null;
    function local(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

    cv.addEventListener('pointerdown', function (e) {
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 指针已释放或非真实输入 */ }
      self._autoFit = 0;
      var l = local(e); ptrs[e.pointerId] = l;
      var ids = Object.keys(ptrs);
      if (ids.length === 2) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), k: self.cam.tk };
        self.drag = null; self.panning = null; self._userCam = true; return;
      }
      var p = self.pick(l[0], l[1]);
      if (p) { self.drag = { p: p, moved: 0, ox: l[0], oy: l[1] }; p.pin = true; }
      else { self.panning = { x: l[0], y: l[1], cx: self.cam.tx, cy: self.cam.ty }; cv.classList.add('drag'); self._userCam = true; }
      if (self.onDown) self.onDown();
    });

    cv.addEventListener('pointermove', function (e) {
      var l = local(e);
      self.mouse.x = l[0]; self.mouse.y = l[1]; self.mouse.inside = true;
      if (ptrs[e.pointerId]) ptrs[e.pointerId] = l;
      var ids = Object.keys(ptrs);
      if (pinch && ids.length === 2) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]];
        var nd = Math.hypot(a[0] - b[0], a[1] - b[1]);
        self.cam.tk = clamp(pinch.k * (nd / pinch.d), .22, 4.5);
        return;
      }
      if (self.drag) {
        var w = self.s2w(l[0], l[1]);
        self.drag.p.x = w[0]; self.drag.p.y = w[1];
        self.drag.p.vx = self.drag.p.vy = 0;
        self.drag.moved += Math.abs(l[0] - self.drag.ox) + Math.abs(l[1] - self.drag.oy);
        self.drag.ox = l[0]; self.drag.oy = l[1];
        return;
      }
      if (self.panning) {
        self.cam.tx = self.panning.cx - (l[0] - self.panning.x) / self.cam.k;
        self.cam.ty = self.panning.cy - (l[1] - self.panning.y) / self.cam.k;
        return;
      }
      var h = self.pick(l[0], l[1]);
      var id = h ? h.d.id : null;
      if (id !== self.hover) {
        self.hover = id;
        cv.classList.toggle('pick', !!id);
        if (self.onHover) self.onHover(id);
      }
    });

    function up(e) {
      delete ptrs[e.pointerId];
      if (Object.keys(ptrs).length < 2) pinch = null;
      if (self.drag) {
        var d = self.drag; self.drag = null;
        if (d.moved < 5) { d.p.pin = false; if (self.onSelect) self.onSelect(d.p.d.id); }
        else { d.p.pin = true; if (self.onPin) self.onPin(d.p.d.id); }
      } else if (self.panning) {
        var moved = Math.abs(self.cam.tx - self.panning.cx) + Math.abs(self.cam.ty - self.panning.cy);
        self.panning = null; cv.classList.remove('drag');
        if (moved < 2 && self.onSelect) self.onSelect(null);
      }
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', function () {
      self.mouse.inside = false;
      if (self.hover) { self.hover = null; cv.classList.remove('pick'); if (self.onHover) self.onHover(null); }
    });

    cv.addEventListener('wheel', function (e) {
      e.preventDefault();
      self._autoFit = 0; self._userCam = true;
      var l = local(e);
      var before = self.s2w(l[0], l[1]);
      var f = Math.exp(-e.deltaY * .0016);
      self.cam.tk = clamp(self.cam.tk * f, .22, 4.5);
      self.cam.k = self.cam.tk;
      var after = self.s2w(l[0], l[1]);
      self.cam.tx += before[0] - after[0]; self.cam.ty += before[1] - after[1];
      self.cam.x = self.cam.tx; self.cam.y = self.cam.ty;
    }, { passive: false });

    cv.addEventListener('dblclick', function (e) {
      var l = local(e), p = self.pick(l[0], l[1]);
      if (p) self.focusNode(p.d.id, 1.9);
      else self.reset();
    });
  };

  Atlas.prototype.focusNode = function (id, k) {
    var p = this.idx[id]; if (!p) return;
    this._autoFit = 0; this._userCam = true;
    var c = Math.cos(this.rot), s = Math.sin(this.rot);
    this.cam.tx = p.x * c - p.y * s; this.cam.ty = p.x * s + p.y * c;
    if (k) this.cam.tk = clamp(k, .22, 4.5);
  };
  Atlas.prototype.reset = function () {
    this.nodes.forEach(function (p) { p.pin = false; });
    this.rot = 0; this._userCam = false;
    this._autoFit = 1.6;
    this.fit();
  };
  Atlas.prototype.randomize = function () {
    this.nodes.forEach(function (p) {
      p.pin = false;
      var a = Math.random() * TAU, r = 60 + Math.random() * 520;
      p.x = Math.cos(a) * r; p.y = Math.sin(a) * r * .8; p.vx = p.vy = 0;
    });
    this.rot = Math.random() * TAU;
    this._atmosphere();
    this.grain = this.ctx.createPattern(this._grainCanvas(), 'repeat');
    this._autoFit = 2.6;
  };
  Atlas.prototype._grainCanvas = function () {
    var gc = document.createElement('canvas'); gc.width = gc.height = 128;
    var gg = gc.getContext('2d'), id = gg.createImageData(128, 128);
    for (var i = 0; i < id.data.length; i += 4) { var v = 120 + Math.random() * 135; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 13; }
    gg.putImageData(id, 0, 0); return gc;
  };
  Atlas.prototype.exportPNG = function () {
    this._draw();
    var S = this.S;
    var out = document.createElement('canvas');
    var cap = 74;
    out.width = this.cv.width; out.height = this.cv.height + cap * this.dpr;
    var g = out.getContext('2d');
    g.fillStyle = S.field; g.fillRect(0, 0, out.width, out.height);
    g.drawImage(this.cv, 0, 0);
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    var H = this.h, W = this.w;
    g.fillStyle = S.surface; g.fillRect(0, H, W, cap);
    g.fillStyle = rgba(this._h(S.acc), .45); g.fillRect(0, H, W, 1);
    g.font = '700 20px "Noto Serif SC","Songti SC",serif';
    var grd = g.createLinearGradient(20, 0, 300, 0);
    grd.addColorStop(0, this._h(S.acc)); grd.addColorStop(.5, this._h(M.mix(S.acc, S.acc2, .5))); grd.addColorStop(1, this._h(S.acc2));
    g.fillStyle = grd; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillText('思维宫殿 · 知识星图', 20, H + 28);
    g.font = '11px "JetBrains Mono",Consolas,monospace'; g.fillStyle = S.ink2;
    var lay = { nebula: '星云', strata: '层序', orbit: '星环', thread: '主线' }[this.P.layout];
    var col = { layer: '层级', dim: '维度', bind: '绑定时机', ind: '间接层', thread: '主线' }[this.P.colorBy];
    var th = M.THEMES.filter(function (x) { return x.id === M.styleId; })[0];
    g.fillText(M.STATS.nodes + ' 概念 · ' + M.STATS.edges + ' 关系 · 布局 ' + lay + ' · 着色 ' + col + ' · ' + (th ? th.n : '自定义') + ' · ' + new Date().toISOString().slice(0, 10), 20, H + 52);
    g.textAlign = 'right'; g.fillStyle = S.ink3;
    g.fillText('MIND PALACE', W - 20, H + 38);
    return out.toDataURL('image/png');
  };

  M.Atlas = Atlas;
  M.KIND = KIND;
  M.rgba = rgba;
})(window.MP);