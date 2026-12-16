/* ═══ 思维宫殿 · 美术方向引擎 ═══
   把「高级感」拆成可命名、可调节的参数：中性场 / 发丝线 / 字号阶 / 留白节奏 /
   颗粒 / 暗角 / 辉光 / 阻尼。每个预设都是一种有名字的设计语言。 */
(function (M) {
  'use strict';

  M.THEMES = [
    {
      id: 'cinema', n: '深空影院', e: 'Deep-Space Cinema',
      terms: ['低饱和中性场', '单点强调', '暗角'],
      d: '近黑的暖中性场承载全部色彩。界面退到发丝线，饱和度只留给数据本身——这是「沉浸」的底子。',
      v: { mode: 'dark', field: '#08070D', surface: '#100E17', overlay: '#17141F', ink: '#F4F1EA', ink2: '#A8A2B8', ink3: '#837D96', ink4: '#4A4557', acc: '#FFC24B', acc2: '#22D3EE', hair: .09, r: 3, ui: 1, dens: 1, grain: .5, vig: .72, glow: 1, dust: .6, chrome: .96, dur: 1 }
    },
    {
      id: 'swiss', n: '瑞士网格', e: 'Swiss Grid',
      terms: ['网格系统', '发丝线分割', '字重对比'],
      d: '直角、发丝线、强字重对比。装饰为零，秩序本身成为美感。国际主义平面设计的核心：内容即形式。',
      v: { mode: 'dark', field: '#0B0B0C', surface: '#141416', overlay: '#1B1B1E', ink: '#FAFAF7', ink2: '#9C9C9A', ink3: '#7E7E7C', ink4: '#454543', acc: '#FF3B30', acc2: '#FAFAF7', hair: .15, r: 0, ui: 1.04, dens: .88, grain: .16, vig: .3, glow: .5, dust: .18, chrome: 1, dur: .65 }
    },
    {
      id: 'quiet', n: '静奢编辑', e: 'Quiet Luxury',
      terms: ['留白节奏', '字号阶', '衬线展示字'],
      d: '大留白、大衬线标题、极小号的宽字距标签。层级交给排版而不是边框——这就是「简洁的高级感」。',
      v: { mode: 'dark', field: '#0C0A09', surface: '#15120F', overlay: '#1D1915', ink: '#F6F1E7', ink2: '#ADA394', ink3: '#8C8478', ink4: '#514A41', acc: '#D9A441', acc2: '#8FB8A8', hair: .1, r: 2, ui: 1.12, dens: 1.24, grain: .4, vig: .58, glow: .72, dust: .38, chrome: .94, dur: 1.15 }
    },
    {
      id: 'film', n: '胶片颗粒', e: 'Filmic Analog',
      terms: ['颗粒质感', '低对比', '暖偏色'],
      d: '颗粒、暖偏色、压低的对比。像一张被扫描进来的旧底片，材质感取代了塑料高光。',
      v: { mode: 'dark', field: '#12100E', surface: '#1B1815', overlay: '#23201B', ink: '#EDE6D8', ink2: '#A79E8C', ink3: '#8A8371', ink4: '#4E483D', acc: '#E8843C', acc2: '#7FB0C4', hair: .11, r: 4, ui: 1.02, dens: 1.06, grain: 1, vig: .86, glow: .85, dust: .85, chrome: .9, dur: 1.25 }
    },
    {
      id: 'gallery', n: '白盒画廊', e: 'Gallery White',
      terms: ['亮场反转', '印刷排版', '语义色'],
      d: '亮场反转：纸白底、墨黑字，星图变成一张印刷星表。同一份数据，换一种阅读人格。',
      v: { mode: 'light', field: '#F4F1EA', surface: '#FFFFFF', overlay: '#FFFFFF', ink: '#14131A', ink2: '#5A5766', ink3: '#666273', ink4: '#8E8A9A', acc: '#B4451F', acc2: '#1F6FB4', hair: .14, r: 2, ui: 1.06, dens: 1.12, grain: .3, vig: .14, glow: .35, dust: .22, chrome: 1, dur: 1 }
    },
    {
      id: 'terminal', n: '霓虹终端', e: 'Neon Terminal',
      terms: ['高饱和强调', '辉光', '等宽字'],
      d: '全等宽、高饱和、辉光开满。信息密度优先的仪表盘人格——和静奢正好是两个极端。',
      v: { mode: 'dark', field: '#04070A', surface: '#0A1016', overlay: '#0F1720', ink: '#D8FFE8', ink2: '#6FA98C', ink3: '#5E9077', ink4: '#2F5443', acc: '#00FF9C', acc2: '#00D0FF', hair: .17, r: 1, ui: .96, dens: .84, grain: .6, vig: .8, glow: 1.5, dust: 1, chrome: .92, dur: .6 }
    }
  ];

  /* 可调参数表：控制台按这份表生成，术语视图按这份表解释 */
  M.KNOBS = [
    { k: 'ui', n: '字号阶', e: 'Type Scale', min: .86, max: 1.3, step: .01, fmt: function (v) { return v.toFixed(2) + '×'; }, d: '整套字号的等比缩放。层级来自字号之间的比例，而不是绝对大小。' },
    { k: 'dens', n: '留白节奏', e: 'Negative Space', min: .7, max: 1.6, step: .01, fmt: function (v) { return v.toFixed(2) + '×'; }, d: '所有间距的倍数。留白不是空的，它是分组的语法。' },
    { k: 'r', n: '圆角', e: 'Corner Radius', min: 0, max: 16, step: 1, fmt: function (v) { return v + 'px'; }, d: '0 = 瑞士直角，越大越「软」。塑料感往往来自不必要的大圆角。' },
    { k: 'hair', n: '发丝线', e: 'Hairline Weight', min: 0, max: .3, step: .005, fmt: function (v) { return Math.round(v * 100) + '%'; }, d: '分割线的不透明度。用它代替边框和卡片，界面立刻变轻。' },
    { k: 'chrome', n: '界面存在感', e: 'Chrome Opacity', min: .4, max: 1, step: .01, fmt: function (v) { return Math.round(v * 100) + '%'; }, d: '顶栏与控制台的不透明度。压低它，星图就浮到前面来。' },
    { k: 'grain', n: '颗粒', e: 'Film Grain', min: 0, max: 1.4, step: .02, fmt: function (v) { return v.toFixed(2); }, d: '一层细噪点。它打散渐变的色带，让屏幕看起来像纸而不是塑料。' },
    { k: 'vig', n: '暗角', e: 'Vignette', min: 0, max: 1.2, step: .02, fmt: function (v) { return v.toFixed(2); }, d: '四周压暗。把视线收进中心，是「影院感」最便宜的做法。' },
    { k: 'glow', n: '辉光', e: 'Bloom', min: 0, max: 2, step: .02, fmt: function (v) { return v.toFixed(2); }, d: '节点向外溢出的光。过量就是塑料，适量才是星。' },
    { k: 'dust', n: '尘埃密度', e: 'Particle Density', min: 0, max: 1.4, step: .02, fmt: function (v) { return v.toFixed(2); }, d: '漂浮微粒的数量，给空间一个可读的深度。' },
    { k: 'dur', n: '动效时长', e: 'Motion Duration', min: .3, max: 1.8, step: .02, fmt: function (v) { return v.toFixed(2) + '×'; }, d: '所有过渡的时长倍数。慢一点更贵，快一点更利落。' }
  ];

  M.GLOSSARY = [
    { n: '中性场', e: 'Neutral Field', d: '占据最大面积的低饱和底色。它决定了整页的「体温」，也决定强调色能不能被看见。', where: '整个背景', knob: null },
    { n: '单点强调', e: 'Single Accent', d: '界面只用一个高饱和色标记「可交互 / 当前」。数据可以有很多色，界面不行。', where: '选中的标签页、滑杆、开关', knob: 'acc' },
    { n: '发丝线', e: 'Hairline Rule', d: '1px、极低不透明度的分割线。用它分组，而不是给每块内容套一个带边框的卡片。', where: '控制台分组、卡片之间', knob: 'hair' },
    { n: '网格系统', e: 'Grid System', d: '所有元素对齐到同一套列与间距。对齐产生的秩序感，是「高级」里最容易被感知的部分。', where: '卡片网格、矩阵', knob: null },
    { n: '留白节奏', e: 'Negative Space', d: '间距不是均匀的，而是成组的：组内紧、组间松。疏密本身就是层级。', where: '页面各段之间', knob: 'dens' },
    { n: '字号阶', e: 'Type Scale', d: '一组按固定比例递进的字号。标题与正文差距越大，层级越清楚。', where: '页面大标题 vs 小标签', knob: 'ui' },
    { n: '字重对比', e: 'Weight Contrast', d: '同一字号下用粗细拉开层级，比换颜色更克制、更耐看。', where: '衬线标题 700 / 正文 400', knob: null },
    { n: '字距', e: 'Tracking', d: '小号的英文标签把字距拉开到 .2em 以上，会立刻从「说明文字」变成「铭牌」。', where: '所有 MONO 大写小标签', knob: null },
    { n: '视觉层级', e: 'Visual Hierarchy', d: '同一屏里，眼睛该先看谁、再看谁。靠大小、明度、位置排序，而不是靠加框。', where: '页头 → 正文 → 脚注', knob: null },
    { n: '颗粒质感', e: 'Film Grain', d: '一层细噪点。它消除渐变色带，让纯色区域有材质，是去塑料味最直接的一招。', where: '星图叠加层', knob: 'grain' },
    { n: '暗角', e: 'Vignette', d: '画面四周渐暗。模拟镜头，把注意力收拢到中心。', where: '星图四角', knob: 'vig' },
    { n: '辉光', e: 'Bloom', d: '亮部向周围溢出的光晕。物理上来自镜头散射，用对了是星，用过了是霓虹灯管。', where: '节点光晕', knob: 'glow' },
    { n: '景深', e: 'Depth of Field', d: '用大小与清晰度模拟远近。前后景分开，二维画面才有空间。', where: '星图节点的大小与衰减', knob: null },
    { n: '阻尼缓动', e: 'Damped Easing', d: '运动先快后慢、末端不弹跳。廉价的动效弹一下，贵的动效停得住。', where: '相机跟随、抽屉滑入', knob: 'dur' },
    { n: '交错入场', e: 'Staggered Reveal', d: '一组元素依次而不是同时出现，让「加载」变成「叙述」。', where: '层析十一层依次浮现', knob: null },
    { n: '沉浸模式', e: 'Immersive Mode', d: '界面主动退场，只留内容；需要时再唤回。沉浸不是全屏，是注意力的独占。', where: '按 F 或点顶栏 ⤢', knob: null },
    { n: '渐进披露', e: 'Progressive Disclosure', d: '先给最重要的，细节按需展开。控制台分两组、卡片点开才有全文，都是这个原则。', where: '卡片 → 抽屉', knob: null },
    { n: '可供性', e: 'Affordance', d: '一个东西看起来就能被操作。滑杆有轨道、按钮有边界、可点的有悬停反馈。', where: '所有控件的悬停态', knob: null },
    { n: '语义色', e: 'Semantic Color', d: '成功 / 警告 / 危险 / 信息各有固定色，和装饰色分开。用户不用读字就知道轻重。', where: '卡片里的「代价」与「边界」', knob: null },
    { n: '亮场反转', e: 'Light Inversion', d: '不只是把底变白：发光要改成投影，亮字要改成墨字，否则整套层级会塌掉。', where: '白盒画廊预设', knob: null }
  ];

  M.REFS = [
    { f: 'swiss-grid.jpg', n: '瑞士网格', e: 'Swiss Grid', d: '水平模数网格与基线网格把字形锁进同一套秩序，描边与实心形成字重对比。装饰为零，对齐本身就是美感。', terms: ['网格系统', '字重对比', '发丝线'] },
    { f: 'quiet-dark.jpg', n: '静奢暗场', e: 'Quiet Dark UI', d: '低饱和中性场 + 单点强调色，发丝线分割出导航 / 列表 / 详情三栏。层级靠明度与位置，不靠边框和阴影。', terms: ['中性场', '单点强调', '视觉层级'] },
    { f: 'editorial.jpg', n: '编辑排版', e: 'Editorial Type', d: '大衬线字标与极小号宽字距小字之间的字号阶，配合大面积留白节奏。层级完全交给排版。', terms: ['字号阶', '留白节奏', '字距'] },
    { f: 'deep-space.jpg', n: '深空影院', e: 'Deep-Space Cinema', d: '真实广域深空摄影：纯黑场、自然暗角、星点高光与星云低饱和辉光。沉浸感的物理原型。', terms: ['暗角', '辉光', '景深'] },
    { f: 'filmic.jpg', n: '胶片颗粒', e: 'Filmic Analog', d: '35mm 实拍：可见颗粒、低饱和青绿偏色、柔和高光滚降。材质感取代塑料高光的直接证据。', terms: ['颗粒质感', '低对比', '暖偏色'] },
    { f: 'gallery-white.jpg', n: '白盒画廊', e: 'Gallery White', d: '高明度中性场、均匀漫射光、极大留白，只用作品的单点红作强调。亮场不是把底变白，而是整套层级重写。', terms: ['亮场反转', '留白节奏', '语义色'] }
  ];

  var KEY = 'mp.style.v1';
  var DEF = M.THEMES[0].v;
  M.style = Object.assign({}, DEF);
  M.styleId = 'cinema';

  function hex2rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  M.hex2rgb = hex2rgb;
  M.mix = function (a, b, t) {
    var x = hex2rgb(a), y = hex2rgb(b);
    return '#' + [0, 1, 2].map(function (i) {
      return ('0' + Math.round(x[i] + (y[i] - x[i]) * t).toString(16)).slice(-2);
    }).join('');
  };
  M.hair = function (a) {
    var s = M.style, base = s.mode === 'light' ? '20,19,26' : '244,241,234';
    return 'rgba(' + base + ',' + (a == null ? s.hair : a) + ')';
  };

  M.applyStyle = function (silent) {
    var s = M.style, root = document.documentElement;
    root.setAttribute('data-theme', M.styleId);
    root.setAttribute('data-mode', s.mode);
    var set = function (k, v) { root.style.setProperty(k, v); };
    set('--field', s.field);
    set('--surface', s.surface);
    set('--overlay', s.overlay);
    set('--scrim', s.mode === 'light' ? 'rgba(244,241,234,.78)' : 'rgba(4,3,8,.78)');
    set('--ink', s.ink); set('--ink2', s.ink2); set('--ink3', s.ink3); set('--ink4', s.ink4);
    set('--acc', s.acc); set('--acc2', s.acc2);
    var rgb = hex2rgb(s.acc).join(',');
    set('--acc-rgb', rgb);
    set('--acc-soft', 'rgba(' + rgb + ',.14)');
    set('--acc-line', 'rgba(' + rgb + ',.42)');
    set('--hair', M.hair(s.hair));
    set('--hair2', M.hair(Math.min(.6, s.hair * 2.4)));
    set('--hair3', M.hair(Math.min(.8, s.hair * 4)));
    set('--r', s.r + 'px');
    set('--r2', Math.round(s.r * 1.6) + 'px');
    set('--ui', s.ui);
    set('--dens', s.dens);
    set('--chrome', s.chrome);
    set('--dur', s.dur);
    set('--grain', s.grain);
    set('--ok', s.mode === 'light' ? '#1E8E5A' : '#35E0A1');
    set('--warn', s.mode === 'light' ? '#9A6B10' : '#FFC24B');
    set('--danger', s.mode === 'light' ? '#C02718' : '#FF4D5E');
    set('--info', s.mode === 'light' ? '#1F6FB4' : '#2FB6FF');
    if (M.atlas) M.atlas.applyTheme(s);
    if (!silent) M.saveStyle();
  };

  M.setTheme = function (id) {
    var t = M.THEMES.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    M.styleId = id;
    M.style = Object.assign({}, t.v);
    M.applyStyle();
    if (M.syncStyleUI) M.syncStyleUI();
    return t;
  };

  M.setKnob = function (k, v) {
    M.style[k] = v;
    M.applyStyle();
    if (M.syncStyleUI) M.syncStyleUI(k);
  };

  M.saveStyle = function () {
    try { localStorage.setItem(KEY, JSON.stringify({ id: M.styleId, v: M.style })); } catch (e) { /* 隐私模式下忽略 */ }
  };
  M.loadStyle = function () {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return false;
      var o = JSON.parse(raw);
      if (!o || !o.v || !o.v.field) return false;
      M.styleId = o.id || 'custom';
      M.style = Object.assign({}, DEF, o.v);
      return true;
    } catch (e) { return false; }
  };
  M.randomStyle = function () {
    var t = M.THEMES[Math.floor(Math.random() * M.THEMES.length)];
    M.style = Object.assign({}, t.v);
    var hue = Math.floor(Math.random() * 360);
    M.style.acc = hsl2hex(hue, t.v.mode === 'light' ? .62 : .82, t.v.mode === 'light' ? .38 : .62);
    M.style.acc2 = hsl2hex((hue + 150 + Math.random() * 60) % 360, .7, t.v.mode === 'light' ? .42 : .6);
    M.style.r = Math.round(Math.random() * 10);
    M.style.hair = +(0.05 + Math.random() * 0.16).toFixed(3);
    M.style.ui = +(0.92 + Math.random() * 0.28).toFixed(2);
    M.style.dens = +(0.82 + Math.random() * 0.6).toFixed(2);
    M.style.grain = +(Math.random() * 1.1).toFixed(2);
    M.style.vig = +(0.2 + Math.random() * 0.8).toFixed(2);
    M.styleId = 'custom';
    M.applyStyle();
    if (M.syncStyleUI) M.syncStyleUI();
    return t;
  };
  function hsl2hex(h, s, l) {
    var a = s * Math.min(l, 1 - l);
    var f = function (n) {
      var k = (n + h / 30) % 12;
      var c = l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)));
      return ('0' + Math.round(c * 255).toString(16)).slice(-2);
    };
    return '#' + f(0) + f(8) + f(4);
  }
  M.hsl2hex = hsl2hex;
})(window.MP);