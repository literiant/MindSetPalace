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

  /* 紧凑的元轴信息条：抽屉与归档器共用，一行放下绑定时机 / 间接层 / 所有权 */
  M.axisRow = function (items) {
    return '<div class="axis-row">' + items.filter(Boolean).map(function (it) {
      return '<span class="axis-item"><span class="k">' + M.esc(it.k) + '</span><span class="v">' +
        (it.hue ? '<i class="dot" style="background:' + it.hue + '"></i>' : '') + M.esc(it.v) + '</span></span>';
    }).join('') + '</div>';
  };

  /* C++ / 伪代码语法高亮：先分词再逐个转义，不把原始代码直接塞进 innerHTML */
  var CODE_KW = {};
  ('alignas alignof auto bool break case catch char class const constexpr const_cast continue co_await co_return co_yield decltype default delete do double dynamic_cast else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept nullptr operator override private protected public reinterpret_cast return short signed sizeof static static_assert static_cast struct switch template this throw true try typedef typeid typename union unsigned using virtual void volatile while final').split(' ').forEach(function (k) { CODE_KW[k] = 1; });
  var CODE_TY = {};
  ('size_t uint uint32_t uint64_t int32_t int64_t string vector unique_ptr shared_ptr weak_ptr function mutex atomic thread jthread lock_guard optional variant task').split(' ').forEach(function (k) { CODE_TY[k] = 1; });
  var CODE_RE = /\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?)\b|\b(?:std|fmt|UnityEngine)\b(?=::)|\b[A-Za-z_]\w*(?=\s*\()|\b[A-Za-z_]\w*\b/g;
  M.highlightCode = function (src) {
    src = String(src == null ? '' : src);
    var out = '', last = 0, m, cls;
    CODE_RE.lastIndex = 0;
    while ((m = CODE_RE.exec(src))) {
      if (m.index > last) out += M.esc(src.slice(last, m.index));
      var tok = m[0];
      if (tok.indexOf('//') === 0 || tok.indexOf('/*') === 0) cls = 'com';
      else if (tok.charAt(0) === '#') cls = 'pre';
      else if (tok.charAt(0) === '"' || tok.charAt(0) === "'") cls = 'str';
      else if (/^(?:0x[0-9a-fA-F]+|\d)/.test(tok)) cls = 'num';
      else if (/^(?:true|false|nullptr)$/.test(tok)) cls = 'num';
      else if (CODE_KW[tok]) cls = 'kw';
      else if (/^(?:std|fmt|UnityEngine)$/.test(tok)) cls = 'ns';
      else if (CODE_TY[tok]) cls = 'type';
      else if (/^[A-Z]/.test(tok)) cls = 'type';
      else if (/^\s*\(/.test(src.slice(CODE_RE.lastIndex))) cls = 'fn';
      out += cls ? '<span class="tk-' + cls + '">' + M.esc(tok) + '</span>' : M.esc(tok);
      last = CODE_RE.lastIndex;
    }
    if (last < src.length) out += M.esc(src.slice(last));
    return out;
  };
})(window.MP = window.MP || {});