/* ═══ 思维宫殿 · 启动与编排（唯一知道所有模块如何拼装的地方） ═══
   具体功能分别位于：
   core/    事件、DOM、存储、剪贴板、声音
   data/    概念节点、案例链路、图构建
   design/  主题配方、主题引擎、图标
   atlas/   星图引擎（核心、布局、仿真、渲染、交互、导出）
   ui/      外壳、路由、卡片、星图浮层、控制台、沉浸模式、风格实验室、搜索
   views/   六个页面，各自向注册表登记 */
(function (M) {
  var el = M.el;
  var atlas = null;

  function boot() {
    M.build();
    M.loadStyle();
    var mdBtn = document.getElementById('modetoggle');
    function syncModeBtn() {
      var light = M.style.mode === 'light';
      mdBtn.innerHTML = M.icon(light ? 'moon' : 'sun');
      var t = light ? '切换深色主题' : '切换浅色主题';
      mdBtn.title = t; mdBtn.setAttribute('aria-label', t);
      mdBtn.setAttribute('aria-pressed', light ? 'true' : 'false');
    }
    mdBtn.onclick = function () { M.toggleMode(); M.Audio.blip(4, false); };
    M.on('style:changed', function () { if (M.atlas) M.atlas.applyTheme(M.style); syncModeBtn(); });
    syncModeBtn();
    M.applyStyle(true);

    M.Shell.init();

    var cv = document.getElementById('sky');
    atlas = new M.Atlas(cv);
    M.atlas = atlas;
    atlas.applyTheme(M.style);

    M.Drawer.init();
    document.body.appendChild(el('div', 'grain-layer'));

    atlas.onHover = function (id) { if (id) M.Audio.blip(M.byId[id].L, false); };
    atlas.onSelect = function (id) { if (id) M.Drawer.open(id); else M.Drawer.dismiss(); };
    atlas.onDown = function () { M.Audio.resume(); };
    atlas.onPin = function (id) { M.toast('已固定「' + M.byId[id].n + '」· 双击空白可解除全部固定'); };

    M.Rail.init();
    M.HUD.init();
    M.Immersive.init();
    M.Search.init();
    M.Router.buildNav();

    document.getElementById('imm').innerHTML = M.icon('expand');
    document.getElementById('imm').onclick = function () { M.Immersive.set(!document.body.classList.contains('immersive')); };
    var rt = document.getElementById('railtoggle');
    rt.innerHTML = M.icon('panel');
    rt.onclick = function () { M.Shell.set('rail', !M.ui.rail); };
    M.Sound.init();
    M.Shell.apply();

    document.getElementById('stats').innerHTML =
      '<em>' + M.STATS.nodes + '</em> 概念 · <em>' + M.STATS.edges + '</em> 关系 · <em>' + M.STATS.full + '</em> 深卡';
    M.HUD.syncControls();
    M.StyleLab.sync();

    var rz;
    window.addEventListener('resize', function () {
      clearTimeout(rz); rz = setTimeout(function () { atlas.resize(); }, 120);
    });
    if (window.ResizeObserver) new ResizeObserver(function () { atlas.resize(); }).observe(document.getElementById('stage'));

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (M.lbClose) { M.lbClose(); return; }
        if (document.body.classList.contains('immersive')) {
          if (M.Immersive.isDockOpen()) { M.Immersive.closeDock(); return; }
          M.Immersive.set(false); return;
        }
        if (M.HUD.isOpen()) { M.HUD.close(); return; }
        M.Drawer.close(); return;
      }
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
      var idx = parseInt(e.key, 10);
      if (idx >= 1 && idx <= M.Views.list.length) { M.Router.set(M.Views.list[idx - 1].id); return; }
      if (e.key === '/') { e.preventDefault(); document.getElementById('q').focus(); }
      else if (e.key === 'f' || e.key === 'F') { M.Immersive.set(!document.body.classList.contains('immersive')); }
      else if (e.key === 'c' || e.key === 'C') { M.Shell.set('rail', !M.ui.rail); }
      else if (e.key === 'r' || e.key === 'R') { atlas.reset(); }
      else if (M.state.view === 'trace' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        var btns = document.querySelectorAll('#view-trace .tr-nav .btn');
        if (e.key === 'ArrowRight' && btns[1]) btns[1].click();
        if (e.key === 'ArrowLeft' && btns[0]) btns[0].click();
      }
    });
    document.addEventListener('pointerdown', function () { M.Audio.resume(); }, { once: true });

    atlas.start();
    finishBoot();
  }

  function finishBoot() {
    var bar = document.querySelector('.boot .bar i');
    var steps = [28, 55, 82, 100], t0 = performance.now(), done = false, iv;
    function finish() {
      if (done) return; done = true;
      clearInterval(iv);
      var b = document.getElementById('boot');
      if (b) { b.classList.add('gone'); setTimeout(function () { if (b.parentNode) b.remove(); }, 800); }
      var touchUI = window.innerWidth <= 760 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      M.toast(touchUI ? '轻点节点看卡片 · 单指平移 · 双指缩放' : '点击节点看卡片 · 拖拽平移 · 滚轮缩放 · 按 C 唤出控制台');
    }
    /* 后台标签页的定时器会被节流，所以按真实耗时判定，并在页面转前台时立即收尾 */
    iv = setInterval(function () {
      var e = performance.now() - t0;
      if (bar) bar.style.width = steps[Math.min(steps.length - 1, Math.floor(e / 220))] + '%';
      if (e >= 1180) finish();
    }, 220);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && performance.now() - t0 > 700) finish();
    });
    setTimeout(finish, 2600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window.MP);