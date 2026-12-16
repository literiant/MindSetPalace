/* ═══ 思维宫殿 · DOM 小工具 ═══ */
(function (M) {
  M.el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  M.esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  M.paintRange = function (r) {
    var min = +r.min, max = +r.max;
    r.style.setProperty('--p', ((+r.value - min) / (max - min) * 100).toFixed(2) + '%');
  };
})(window.MP = window.MP || {});