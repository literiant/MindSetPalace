/* 思维宫殿 · 视图 · 星图（由 Canvas 引擎直接承载，不走 DOM 页构建） */
(function (M) {
  M.Views.register({
    id: 'atlas', n: '星图', en: 'ATLAS', icon: 'atlas',
    build: function () { /* 星图常驻于 #view-atlas，无需构建 */ }
  });
})(window.MP);