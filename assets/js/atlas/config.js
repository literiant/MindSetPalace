/* 思维宫殿 · 星图引擎 · 常量与颜色工具 */
(function (M) {
  var KIND = {
    dep: { hue: '#8B7BFF', n: '依赖', w: 1.0 },
    co: { hue: '#35E0A1', n: '可组合', w: 0.8 },
    cf: { hue: '#FF4D8D', n: '易混淆', w: 1.25 }
  };
  function hex2rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function rgba(h, a) { var c = hex2rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  M.KIND = KIND;
  M.rgba = rgba;
})(window.MP = window.MP || {});
