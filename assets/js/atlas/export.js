/* 思维宫殿 · 星图引擎 · 导出 PNG */
(function (M) {
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  M.AtlasParts = M.AtlasParts || {};
  M.AtlasParts.export = {
      exportPNG: function () {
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
    g.fillStyle = M.rgba(this._h(S.acc), .45); g.fillRect(0, H, W, 1);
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
  }
  };
})(window.MP);
