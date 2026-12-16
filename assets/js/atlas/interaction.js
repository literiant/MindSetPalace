/* 思维宫殿 · 星图引擎 · 指针、拾取、相机与复位 */
(function (M) {
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  M.AtlasParts = M.AtlasParts || {};
  M.AtlasParts.interaction = {
  /* ── 交互 ── */
      pick: function (sx, sy) {
    var best = null, bd = 1e9;
    for (var i = 0; i < this.nodes.length; i++) {
      var p = this.nodes[i];
      if (!p.on || p.sx == null || p._al < .2) continue;
      var dx = sx - p.sx, dy = sy - p.sy, d = Math.sqrt(dx * dx + dy * dy);
      var hit = Math.max(p.sr + 7, 11);
      if (d < hit && d < bd) { bd = d; best = p; }
    }
    return best;
  },

      _bind: function () {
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
  },

      focusNode: function (id, k) {
    var p = this.idx[id]; if (!p) return;
    this._autoFit = 0; this._userCam = true;
    var c = Math.cos(this.rot), s = Math.sin(this.rot);
    this.cam.tx = p.x * c - p.y * s; this.cam.ty = p.x * s + p.y * c;
    if (k) this.cam.tk = clamp(k, .22, 4.5);
  },

      reset: function () {
    this.nodes.forEach(function (p) { p.pin = false; });
    this.rot = 0; this._userCam = false;
    this._autoFit = 1.6;
    this.fit();
  },

      randomize: function () {
    this.nodes.forEach(function (p) {
      p.pin = false;
      var a = Math.random() * TAU, r = 60 + Math.random() * 520;
      p.x = Math.cos(a) * r; p.y = Math.sin(a) * r * .8; p.vx = p.vy = 0;
    });
    this.rot = Math.random() * TAU;
    this._atmosphere();
    this.grain = this.ctx.createPattern(this._grainCanvas(), 'repeat');
    this._autoFit = 2.6;
  }
  };
})(window.MP);
