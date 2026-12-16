/* ═══ 思维宫殿 · 视图注册表 ═══
   每个视图文件只负责登记「编号、标题、图标、构建函数」；
   顶栏页签、沉浸工具栏下拉与数字快捷键都由注册表自动派生。 */
(function (M) {
  M.Views = {
    list: [],
    map: {},
    instances: {},
    register: function (def) {
      this.list.push(def);
      this.map[def.id] = def;
      return def;
    },
    ensure: function (id, root) {
      if (!this.instances[id]) {
        var def = this.map[id];
        var api = {};
        var render = def.build(root, api);
        this.instances[id] = { api: api, render: typeof render === 'function' ? render : null };
      }
      return this.instances[id].api;
    },
    api: function (id) { return this.instances[id] ? this.instances[id].api : null; }
  };
})(window.MP = window.MP || {});