/* ═══ 思维宫殿 · 星图引擎（核心编排） ═══
   数据索引、视口/相机、着色与过滤、动画循环都在这里；
   布局、力学、渲染、交互、导出各自位于同目录独立文件。 */
(function (M) {
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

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
    Atlas.prototype.setLayout = function (v) {
    this.P.layout = v;
    if (v === 'strata') this.rot = 0;
    this._autoFit = 2.4;
  };
  Atlas.prototype.applyFilter = function () {
    var q = this.query.trim().toLowerCase();
    this.nodes.forEach(function (p) {
      var d = p.d;
      var ok = this.filterLayers[d.L] && d.t.some(function (t) { return this.filterThreads[t]; }, this);
      if (ok && q) ok = (d.n + ' ' + d.e + ' ' + d.d).toLowerCase().indexOf(q) >= 0;
      p.on = ok;
    }, this);
    M.emit('atlas:filter');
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

  Object.assign(Atlas.prototype,
    M.AtlasParts.layout,
    M.AtlasParts.simulation,
    M.AtlasParts.renderer,
    M.AtlasParts.interaction,
    M.AtlasParts['export']
  );

  M.Atlas = Atlas;
})(window.MP);
