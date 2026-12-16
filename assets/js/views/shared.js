/* 思维宫殿 · 视图公共零件 */
(function (M) {
  var el = M.el, esc = M.esc;
  function chip(n, extra) {
    var b = el('button', 'node-chip' + (extra || ''), esc(n.n) + '<span class="mini">' + n.layer.code + '</span>');
    b.style.setProperty('--sh', n.hue);
    b.onclick = function () { M.Drawer.open(n.id); };
    return b;
  }
  M.Views.chip = chip;
})(window.MP);
