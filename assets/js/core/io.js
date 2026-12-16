/* ═══ 思维宫殿 · 轻提示 / 剪贴板 / 下载 ═══ */
(function (M) {
  var toastT = 0;
  M.toast = function (msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2600);
  };
  M.copy = function (txt) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* 忽略 */ }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(fallback);
    } else fallback();
  };
  M.download = function (name, url) {
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };
  M.downloadText = function (name, txt, mime) {
    var b = new Blob([txt], { type: mime || 'text/plain;charset=utf-8' });
    var u = URL.createObjectURL(b);
    M.download(name, u);
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  };
})(window.MP = window.MP || {});