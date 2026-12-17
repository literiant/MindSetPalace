/* ═══ 思维宫殿 · 图标系统 ═══
   全部手绘 24×24 描边图标，跟随 currentColor 与发丝线语言。
   没有任何外部依赖，也没有字体图标——缩放、着色、暗场亮场都自动跟上。 */
(function (M) {
  'use strict';

  var P = {
    /* 视图 */
    atlas: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4.6" transform="rotate(-28 12 12)"/><circle cx="20" cy="7.4" r="1.1" fill="currentColor" stroke="none"/>',
    strata: '<path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z"/><path d="m3 12.4 9 4.5 9-4.5"/><path d="m3 16.9 9 4.5 9-4.5"/>',
    cards: '<rect x="3" y="3" width="7.6" height="7.6" rx="1.2"/><rect x="13.4" y="3" width="7.6" height="7.6" rx="1.2"/><rect x="3" y="13.4" width="7.6" height="7.6" rx="1.2"/><rect x="13.4" y="13.4" width="7.6" height="7.6" rx="1.2"/>',
    matrix: '<rect x="3" y="4" width="18" height="16" rx="1.4"/><path d="M3 9.4h18M3 14.7h18M9 4v16M15 4v16"/>',
    classify: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1 5.1-2.1Z"/>',
    trace: '<circle cx="6" cy="18" r="2.4"/><circle cx="18" cy="6" r="2.4"/><path d="M8.4 18h5.1a4 4 0 0 0 4-4V8.4"/><path d="M6 15.6V9.6a3 3 0 0 1 3-3h2.4"/>',
    style: '<path d="M12 21a9 9 0 1 1 9-9c0 2-1.6 3.1-3.5 3.1H15a2 2 0 0 0-1.4 3.4A2 2 0 0 1 12 21Z"/><circle cx="7.6" cy="12.4" r="1.05" fill="currentColor" stroke="none"/><circle cx="10" cy="8.2" r="1.05" fill="currentColor" stroke="none"/><circle cx="15" cy="8.6" r="1.05" fill="currentColor" stroke="none"/>',

    /* 顶栏 */
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/>',
    expand: '<path d="M4 9.2V4h5.2M20 14.8V20h-5.2M20 9.2V4h-5.2M4 14.8V20h5.2"/>',
    collapse: '<path d="M9.2 4v5.2H4M14.8 20v-5.2H20M14.8 4v5.2H20M9.2 20v-5.2H4"/>',
    book: '<path d="M12 6.6C10.5 5.1 8 4.6 4 4.6v12.8c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2V4.6c-4 0-6.5.5-8 2Z"/><path d="M12 6.6v12.8"/>',
    volume: '<path d="M11 5 6.6 9H3v6h3.6L11 19V5Z"/><path d="M14.8 9.6a3.4 3.4 0 0 1 0 4.8M17.6 7a7 7 0 0 1 0 10"/>',
    mute: '<path d="M11 5 6.6 9H3v6h3.6L11 19V5Z"/><path d="m15.4 9.6 5 4.8M20.4 9.6l-5 4.8"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="1.4"/><path d="M14.6 4v16"/><path d="M17 9.4h1.6M17 12.4h1.6"/>',

    /* 通用 */
    x: '<path d="M6.2 6.2 17.8 17.8M17.8 6.2 6.2 17.8"/>',
    pin: '<path d="m14.8 3.4 5.8 5.8-2.3 1-2.6 5.2-2.4-2.4-5.3 5.3-1.1-1.1 5.3-5.3-2.4-2.4 5.2-2.6 1-2.3Z"/>',
    chevDown: '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
    chevRight: '<path d="m9.5 6.5 5.5 5.5-5.5 5.5"/>',
    check: '<path d="m4.8 12.4 4.8 4.8 9.6-10.4"/>',
    arrowLeft: '<path d="M20 12H4.4"/><path d="m10 5.6-5.6 6.4 5.6 6.4"/>',
    arrowRight: '<path d="M4 12h15.6"/><path d="m14 5.6 5.6 6.4-5.6 6.4"/>',
    sliders: '<path d="M4 7.5h9M18.5 7.5H20M4 16.5h3.5M13 16.5h7"/><circle cx="15.4" cy="7.5" r="2.4"/><circle cx="10.2" cy="16.5" r="2.4"/>',
    filter: '<path d="M3.6 5.4h16.8l-6.6 7.7V20l-3.6-2.1v-5.2L3.6 5.4Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11.2v5.6"/><circle cx="12" cy="7.9" r=".95" fill="currentColor" stroke="none"/>',

    /* 分组 */
    layout: '<rect x="3" y="4" width="18" height="16" rx="1.4"/><path d="M3 9.2h18M9.2 9.2V20"/>',
    wind: '<path d="M3 8h10.4a3 3 0 1 0-3-3M3 12h14.4a3 3 0 1 1-3 3M3 16h7.6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.4v2.4M12 19.2v2.4M2.4 12h2.4M19.2 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M18.8 5.2l-1.7 1.7M6.9 17.1l-1.7 1.7"/>',
    moon: '<path d="M20.4 14.2A8.6 8.6 0 0 1 9.8 3.6a8.6 8.6 0 1 0 10.6 10.6Z"/>',
    share: '<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="m8.2 10.9 7.6-3.7M8.2 13.1l7.6 3.7"/>',
    monitor: '<rect x="2.6" y="4" width="18.8" height="13" rx="1.4"/><path d="M8.6 21h6.8M12 17v4"/>',
    zap: '<path d="M13.2 2.4 4.8 13.6h6.2l-1 8 8.4-11.2h-6.2l1-8Z"/>',
    droplet: '<path d="M12 3.2s6 6.2 6 10a6 6 0 0 1-12 0c0-3.8 6-10 6-10Z"/>',
    type: '<path d="M4.4 6.8V4.4h15.2v2.4M12 4.4v15.2M9 19.6h6"/>',
    sparkle: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="m18.6 15.4.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/>',
    eye: '<path d="M2.6 12S6.2 5.6 12 5.6 21.4 12 21.4 12 17.8 18.4 12 18.4 2.6 12 2.6 12Z"/><circle cx="12" cy="12" r="3"/>',
    grid: '<path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    rotate: '<path d="M20.4 12a8.4 8.4 0 1 1-2.6-6.1"/><path d="M20.4 4.6V10H15"/>',
    crosshair: '<circle cx="12" cy="12" r="8.4"/><path d="M12 1.8v4.8M12 17.4v4.8M1.8 12h4.8M17.4 12h4.8"/><circle cx="12" cy="12" r="1.6"/>',
    reset: '<path d="M3.6 12a8.4 8.4 0 1 0 2.6-6.1"/><path d="M3.6 4.6V10H9"/>',
    dice: '<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="3.2"/><circle cx="8.4" cy="8.4" r="1.25" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="15.6" cy="15.6" r="1.25" fill="currentColor" stroke="none"/>',
    image: '<rect x="3" y="4.6" width="18" height="14.8" rx="1.4"/><circle cx="8.4" cy="9.8" r="1.6"/><path d="m3.4 17.2 5-4.4 3.8 3.4 3-2.6 5.4 4.4"/>',
    braces: '<path d="M8.6 3.6c-2.4 0-1.9 4.3-1.9 5.8S5.2 12 3.6 12c1.6 0 3.1.9 3.1 2.6s-.5 5.8 1.9 5.8"/><path d="M15.4 3.6c2.4 0 1.9 4.3 1.9 5.8s1.5 2.6 3.1 2.6c-1.6 0-3.1.9-3.1 2.6s.5 5.8-1.9 5.8"/>',
    fileText: '<path d="M14 3H7.4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9.2a2 2 0 0 0 2-2V8l-4.6-5Z"/><path d="M14 3v5h4.6M8.6 13h6.8M8.6 16.8h4.6"/>',
    upload: '<path d="M12 16.2V4.4"/><path d="m7.6 8.8 4.4-4.4 4.4 4.4"/><path d="M4 15v3.6A1.4 1.4 0 0 0 5.4 20h13.2a1.4 1.4 0 0 0 1.4-1.4V15"/>',
    flask: '<path d="M9.4 3h5.2M10.4 3v6.4L5.5 18a2 2 0 0 0 1.7 3h9.6a2 2 0 0 0 1.7-3l-4.9-8.6V3"/><path d="M7.4 14.6h9.2"/>',
    copy: '<rect x="8.6" y="8.6" width="12" height="12" rx="2"/><path d="M15.4 5.6a2 2 0 0 0-2-2H5.6a2 2 0 0 0-2 2v7.8a2 2 0 0 0 2 2"/>',
    clipboard: '<rect x="5" y="4.6" width="14" height="16" rx="1.6"/><path d="M9.2 3.4h5.6v2.6H9.2z"/><path d="M8.8 11h6.4M8.8 14.8h4.2"/>',
    play: '<path d="M7.4 4.6 19 12 7.4 19.4V4.6Z"/>',
    stop: '<rect x="6.2" y="6.2" width="11.6" height="11.6" rx="1.6"/>',

    /* 卡片语义 */
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .9-1 1.6v.4"/><circle cx="12" cy="16.9" r=".95" fill="currentColor" stroke="none"/>',
    bulb: '<path d="M9.2 17.6h5.6M10.2 20.6h3.6"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6h5.4c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3Z"/>',
    cpu: '<rect x="6.4" y="6.4" width="11.2" height="11.2" rx="1.6"/><rect x="10" y="10" width="4" height="4" rx=".6"/><path d="M9.4 3v3.4M14.6 3v3.4M9.4 17.6V21M14.6 17.6V21M3 9.4h3.4M3 14.6h3.4M17.6 9.4H21M17.6 14.6H21"/>',
    activity: '<path d="M2.6 12h4l2.6-7 4 14 2.6-7h5.6"/>',
    key: '<circle cx="8" cy="15.2" r="4"/><path d="m10.9 12.3 8.6-8.6M16.4 6.6l2.4 2.4M13.9 9.1l2.4 2.4"/>',
    code: '<path d="m8.4 8-4.8 4 4.8 4M15.6 8l4.8 4-4.8 4M13.6 4.4l-3.2 15.2"/>',
    branch: '<circle cx="7" cy="5.6" r="2.4"/><circle cx="7" cy="18.4" r="2.4"/><circle cx="17" cy="9.2" r="2.4"/><path d="M7 8v8"/><path d="M17 11.6v.8a4 4 0 0 1-4 4H9.4"/>',
    alert: '<path d="M12 3.6 20.8 19.4H3.2L12 3.6Z"/><path d="M12 9.6v4.4"/><circle cx="12" cy="16.9" r=".95" fill="currentColor" stroke="none"/>',
    link: '<path d="M10.2 13.6a4 4 0 0 0 5.7 0l2.9-3a4 4 0 0 0-5.7-5.7l-1.2 1.2"/><path d="M13.8 10.4a4 4 0 0 0-5.7 0l-2.9 3a4 4 0 0 0 5.7 5.7l1.2-1.2"/>',
    tag: '<path d="M3.6 11.2V4.6a1 1 0 0 1 1-1h6.6a1 1 0 0 1 .7.3l8 8a1 1 0 0 1 0 1.4l-6.6 6.6a1 1 0 0 1-1.4 0l-8-8a1 1 0 0 1-.3-.7Z"/><circle cx="7.8" cy="7.8" r="1.3"/>',
    scale: '<path d="M12 4v16M7.4 20h9.2M5 8h14"/><path d="M5 8 2.6 14a2.7 2.7 0 0 0 4.8 0L5 8ZM19 8l-2.4 6a2.7 2.7 0 0 0 4.8 0L19 8Z"/>',
    ban: '<circle cx="12" cy="12" r="8.6"/><path d="m6 6 12 12"/>',
    merge: '<circle cx="7" cy="6" r="2.4"/><circle cx="7" cy="18" r="2.4"/><circle cx="17" cy="12" r="2.4"/><path d="M7 8.4v7.2"/><path d="M14.6 12H12a5 5 0 0 1-5-5"/>'
  };

  M.ICONS = P;
  M.icon = function (n, cls) {
    var d = P[n];
    if (!d) return '';
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>';
  };
  /* 图标 + 文字的标准组合，供按钮 / 开关 / 分组标题复用 */
  M.il = function (n, txt, cls) { return M.icon(n, cls) + '<span>' + txt + '</span>'; };
})(window.MP);