/* ═══ 思维宫殿 · 极简事件总线 ═══
   模块之间只通过事件名通信，不反向调用对方的内部函数。 */
(function (M) {
  var handlers = {};
  M.on = function (name, fn) {
    if (!handlers[name]) handlers[name] = [];
    handlers[name].push(fn);
    return fn;
  };
  M.off = function (name, fn) {
    var list = handlers[name]; if (!list) return;
    var i = list.indexOf(fn); if (i >= 0) list.splice(i, 1);
  };
  M.emit = function (name, payload) {
    var list = handlers[name]; if (!list) return;
    for (var i = 0; i < list.length; i++) list[i](payload);
  };
})(window.MP = window.MP || {});