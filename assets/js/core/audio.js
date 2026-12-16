/* ═══ 思维宫殿 · 环境声与音效 ═══ */
(function (M) {
  var Audio = {
    ctx: null, master: null, amb: null, on: true, last: 0,
    init: function () {
      if (this.ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      this.master = this.ctx.createGain();
      this.master.gain.value = this.on ? 1 : 0;
      this.master.connect(this.ctx.destination);
      var bus = this.ctx.createGain(); bus.gain.value = .05; bus.connect(this.master);
      var lp = this.ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = .6; lp.connect(bus);
      [55, 82.41, 110, 164.81].forEach(function (f, i) {
        var o = this.ctx.createOscillator(); o.type = i === 3 ? 'triangle' : 'sine'; o.frequency.value = f;
        o.detune.value = (i - 1.5) * 5;
        var g = this.ctx.createGain(); g.gain.value = i === 3 ? .1 : .2;
        o.connect(g); g.connect(lp); o.start();
        var lfo = this.ctx.createOscillator(); lfo.frequency.value = .035 + i * .017;
        var lg = this.ctx.createGain(); lg.gain.value = .09;
        lfo.connect(lg); lg.connect(g.gain); lfo.start();
      }, this);
      var fl = this.ctx.createOscillator(); fl.frequency.value = .021;
      var fg = this.ctx.createGain(); fg.gain.value = 170;
      fl.connect(fg); fg.connect(lp.frequency); fl.start();
      this.amb = bus;
    },
    resume: function () { this.init(); if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
    setOn: function (v) {
      this.on = v;
      if (this.master) this.master.gain.setTargetAtTime(v ? 1 : 0, this.ctx.currentTime, .08);
    },
    blip: function (L, strong) {
      if (!this.on || !this.ctx) return;
      var now = this.ctx.currentTime;
      if (now - this.last < .045) return;
      this.last = now;
      var scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
      var base = 220 * Math.pow(2, scale[L % scale.length] / 12);
      var self = this;
      (strong ? [1, 1.5] : [1]).forEach(function (mul, i) {
        var o = self.ctx.createOscillator(); o.type = strong ? 'triangle' : 'sine';
        o.frequency.value = base * mul;
        var g = self.ctx.createGain();
        var peak = (strong ? .075 : .035) / (i + 1);
        g.gain.setValueAtTime(.0001, now);
        g.gain.exponentialRampToValueAtTime(peak, now + .012);
        g.gain.exponentialRampToValueAtTime(.0001, now + (strong ? .55 : .22));
        o.connect(g); g.connect(self.master);
        o.start(now); o.stop(now + (strong ? .6 : .26));
      });
    },
    sweep: function () {
      if (!this.on || !this.ctx) return;
      var now = this.ctx.currentTime;
      var o = this.ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(330, now); o.frequency.exponentialRampToValueAtTime(660, now + .26);
      var g = this.ctx.createGain();
      g.gain.setValueAtTime(.0001, now); g.gain.exponentialRampToValueAtTime(.04, now + .04);
      g.gain.exponentialRampToValueAtTime(.0001, now + .34);
      o.connect(g); g.connect(this.master); o.start(now); o.stop(now + .36);
    }
  };
  M.Audio = Audio;
})(window.MP = window.MP || {});