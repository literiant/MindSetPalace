/* 思维宫殿 · 视图 · 风格 */
(function (M) {
  var el = M.el, esc = M.esc, chip = M.Views.chip;
  var lb = null;
  function lightbox(ref) {
    if (!lb) {
      lb = el('div', 'lightbox');
      lb.innerHTML = '<button class="lb-x" aria-label="关闭">' + M.icon('x') + '</button><div><img alt=""><div class="lb-cap"><b></b><span></span></div></div>';
      lb.querySelector('.lb-x').onclick = closeLb;
      lb.onclick = function (e) { if (e.target === lb) closeLb(); };
      document.body.appendChild(lb);
    }
    lb.querySelector('img').src = 'assets/refs/' + ref.f;
    lb.querySelector('img').alt = ref.n;
    lb.querySelector('.lb-cap b').textContent = ref.n + ' · ' + ref.e;
    lb.querySelector('.lb-cap span').textContent = ref.d + '（' + ref.terms.join(' / ') + '）';
    lb.classList.add('on');
    M.lbClose = closeLb;
  }
  function closeLb() { if (lb) lb.classList.remove('on'); M.lbClose = null; }

  function swatch(v) {
    var light = v.mode === 'light';
    var hairA = light ? 'rgba(20,19,26,' + v.hair * 2.2 + ')' : 'rgba(244,241,234,' + v.hair * 2.2 + ')';
    var glow = light ? '0 2px 10px rgba(20,19,26,.22)' : '0 0 16px ' + v.acc;
    return '<div class="swatch" style="background:linear-gradient(135deg,' + v.field + ',' + M.mix(v.field, v.overlay, .8) + ')">' +
      '<span style="position:absolute;left:15px;top:13px;font-family:var(--serif);font-weight:700;font-size:' + (21 * v.ui).toFixed(1) + 'px;color:' + v.ink + ';letter-spacing:.1em">宫殿</span>' +
      '<span style="position:absolute;left:16px;top:' + (16 + 24 * v.ui).toFixed(1) + 'px;font-family:var(--mono);font-size:7.5px;letter-spacing:.3em;color:' + v.ink3 + '">MIND PALACE</span>' +
      '<i style="right:26%;top:30%;width:22px;height:22px;background:' + v.acc + ';box-shadow:' + glow + '"></i>' +
      '<i style="right:14%;top:56%;width:12px;height:12px;background:' + v.acc2 + ';opacity:.9"></i>' +
      '<i style="right:36%;top:64%;width:7px;height:7px;background:' + v.ink3 + '"></i>' +
      '<div class="rule" style="top:76%;background:' + hairA + '"></div>' +
      '<div class="bar" style="background:' + v.acc + ';border-radius:' + v.r + 'px"></div>' +
      '<div style="position:absolute;inset:0;background:radial-gradient(120% 100% at 50% 50%,transparent 40%,' + (light ? 'rgba(20,19,26,' + (v.vig * .16).toFixed(3) : 'rgba(0,0,0,' + (v.vig * .6).toFixed(3)) + ') 100%)"></div>' +
      '</div>';
  }

  function style(root) {
    root.innerHTML = '';
    var page = el('div', 'page');
    page.appendChild(el('div', 'page-head',
      '<div class="k">Style Lab · 美术方向实验室</div><h1>把「高级感」<em>拆成参数</em></h1>' +
      '<p>「简洁的高级感」不是玄学，而是一组能命名、能调节的决定：中性场承载色彩、发丝线代替边框、字号阶代替加框、留白成组、颗粒去塑料味。' +
      '下面六种美术方向是六套完整配方，点一下整站立刻换人格；想自己拧参数，直接去看第 04 节「精调旋钮」。看不懂某个词就翻第 03 节术语表，点「调这一项」会直接跳到对应旋钮。</p>' +
      '<div class="rule"></div>'));

    page.appendChild(el('div', 'sect-k', '<span class="no">01</span>六种美术方向 · Art Directions'));
    var pg = el('div', 'preset-grid');
    M.THEMES.forEach(function (t) {
      var b = el('button', 'preset' + (M.styleId === t.id ? ' on' : ''));
      b.dataset.tid = t.id;
      b.innerHTML = swatch(t.v) +
        '<div class="meta"><div class="nm">' + esc(t.n) + '<span class="en">' + esc(t.e) + '</span>' + M.icon('check') + '</div>' +
        '<div class="ds">' + esc(t.d) + '</div>' +
        '<div class="tm">' + t.terms.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div></div>';
      b.onclick = function () {
        M.setTheme(t.id);
        if (M.Audio.sweep) M.Audio.sweep();
        M.toast('已切换到「' + t.n + '」· ' + t.terms.join(' / '));
      };
      pg.appendChild(b);
    });
    page.appendChild(pg);
    function syncPresets() {
      pg.querySelectorAll('.preset').forEach(function (b) { b.classList.toggle('on', b.dataset.tid === M.styleId); });
    }
    M.on('style:changed', syncPresets);
    syncPresets();

    page.appendChild(el('div', 'sect-k', '<span class="no">02</span>范式参考 · Reference Board'));
    var rg = el('div', 'refs');
    M.REFS.forEach(function (r) {
      var b = el('button', 'ref');
      b.innerHTML = '<div class="ph"><img src="assets/refs/' + r.f + '" alt="' + esc(r.n) + '"><span class="zoom">' + M.icon('expand') + '</span></div>' +
        '<div class="cap"><b>' + esc(r.n) + ' · ' + esc(r.e) + '</b><span>' + esc(r.d) + '</span>' +
        '<div class="tm" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">' +
        r.terms.map(function (x) { return '<span style="font-family:var(--mono);font-size:8.5px;letter-spacing:.1em;color:var(--ink3);border:1px solid var(--hair);padding:2px 7px;border-radius:var(--r)">' + esc(x) + '</span>'; }).join('') +
        '</div></div>';
      b.querySelector('img').onerror = function () { this.style.display = 'none'; };
      b.onclick = function () { lightbox(r); };
      rg.appendChild(b);
    });
    page.appendChild(rg);

    page.appendChild(el('div', 'sect-k', '<span class="no">03</span>术语表 · 用这些词描述你想要的效果'));
    var tl = el('div', 'term-list');
    M.GLOSSARY.forEach(function (g) {
      var d = el('div', 'term');
      d.innerHTML = '<div class="th"><b>' + esc(g.n) + '</b><i>' + esc(g.e) + '</i></div>' +
        '<p>' + esc(g.d) + '</p>' +
        '<div class="wh"><span>' + esc(g.where) + '</span></div>';
      if (g.knob) {
        var go = el('button', 'go', M.il('sliders', '调这一项'));
        go.onclick = function () { if (M.StyleLab.focusKnob) M.StyleLab.focusKnob(g.knob); };
        d.querySelector('.wh').appendChild(go);
      }
      tl.appendChild(d);
    });
    page.appendChild(tl);

    page.appendChild(el('div', 'sect-k', '<span class="no">04</span>精调旋钮 · Fine Tuning'));
    var lab = el('div', 'panel style-lab');
    lab.id = 'style-knobs';
    page.appendChild(lab);
    if (M.StyleLab.mount) M.StyleLab.mount(lab);

    page.appendChild(el('div', 'sect-k', '<span class="no">05</span>当前配方 · Your Recipe'));
    var rec = el('div', 'panel');
    var rt = el('div', '');
    rt.style.cssText = 'display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:14px';
    var vals = el('div', '');
    vals.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(126px,1fr));border-top:1px solid var(--hair);border-left:1px solid var(--hair)';
    var row = el('div', 'btnrow');
    row.style.maxWidth = '520px';
    var bCopy = el('button', 'btn', M.il('clipboard', '复制配方文本'));
    var bExp = el('button', 'btn acc', M.il('braces', '导出主题 JSON'));
    var bImp = el('button', 'btn', M.il('upload', '导入主题 JSON'));
    var bRnd = el('button', 'btn', M.il('dice', '随机一种美术方向'));
    var bRst = el('button', 'btn', M.il('reset', '重置为深空影院'));
    var bBack = el('button', 'btn', M.il('atlas', '回到星图看效果'));
    var fileIn = el('input', ''); fileIn.type = 'file'; fileIn.accept = '.json,application/json'; fileIn.style.display = 'none';
    row.appendChild(bCopy); row.appendChild(bExp); row.appendChild(bImp); row.appendChild(bRnd); row.appendChild(bRst); row.appendChild(bBack);
    row.appendChild(fileIn);
    rec.appendChild(rt); rec.appendChild(vals); rec.appendChild(row);
    page.appendChild(rec);

    function paintRecipe() {
      var th = M.THEMES.filter(function (x) { return x.id === M.styleId; })[0];
      rt.innerHTML = '<span style="font-family:var(--serif);font-size:calc(20px*var(--ui));font-weight:700">' + esc(th ? th.n : '自定义配方') + '</span>' +
        '<span style="font-family:var(--mono);font-size:9px;letter-spacing:.22em;color:var(--acc)">' + esc(th ? th.e.toUpperCase() : 'CUSTOM RECIPE') + '</span>' +
        '<span style="font-family:var(--mono);font-size:9px;letter-spacing:.16em;color:var(--ink3);margin-left:auto">' + (M.style.mode === 'light' ? 'LIGHT FIELD' : 'DARK FIELD') + '</span>';
      var CELL = 'background:var(--field);padding:10px 12px;border-right:1px solid var(--hair);border-bottom:1px solid var(--hair)';
      var LBL = 'font-family:var(--mono);font-size:8px;letter-spacing:.16em;color:var(--ink3);display:block';
      var cells = [['中性场', M.style.field], ['强调色', M.style.acc], ['次强调', M.style.acc2]]
        .map(function (c) { return '<div style="' + CELL + '"><span style="' + LBL + '">' + c[0] + '</span><span style="display:flex;align-items:center;gap:7px;margin-top:5px"><i style="width:11px;height:11px;border-radius:var(--r);background:' + c[1] + ';display:block"></i><span style="font-family:var(--mono);font-size:10.5px;color:var(--ink2)">' + c[1].toUpperCase() + '</span></span></div>'; });
      M.KNOBS.forEach(function (k) {
        cells.push('<div style="' + CELL + '"><span style="' + LBL + '">' + esc(k.n) + '</span><span style="font-family:var(--mono);font-size:12px;color:var(--acc);display:block;margin-top:5px">' + k.fmt(M.style[k.k]) + '</span></div>');
      });
      vals.innerHTML = cells.join('');
    }
    M.on('style:changed', paintRecipe);
    paintRecipe();

    bCopy.onclick = function () {
      var th = M.THEMES.filter(function (x) { return x.id === M.styleId; })[0];
      var txt = '思维宫殿 · 外观配方：' + (th ? th.n + ' / ' + th.e : '自定义') + '\n' +
        M.KNOBS.map(function (k) { return k.n + '（' + k.e + '）= ' + k.fmt(M.style[k.k]); }).join('\n') +
        '\n中性场 ' + M.style.field + ' · 强调 ' + M.style.acc + ' · 次强调 ' + M.style.acc2;
      M.copy(txt); M.toast('配方已复制，可以直接粘给别人描述你要的效果');
    };
    bExp.onclick = function () { if (M.StyleLab.exportTheme) M.StyleLab.exportTheme(); };
    bImp.onclick = function () { fileIn.click(); };
    fileIn.onchange = function () {
      var f = fileIn.files && fileIn.files[0]; if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try { M.StyleLab.importThemeData(JSON.parse(String(fr.result)), f.name); }
        catch (err) { M.toast('这个文件不是有效的主题 JSON'); }
        fileIn.value = '';
      };
      fr.readAsText(f);
    };
    bRnd.onclick = function () { var t = M.randomStyle(); M.toast('随机配方 · 底子取自「' + t.n + '」'); };
    bRst.onclick = function () { M.setTheme('cinema'); M.toast('外观已回到「深空影院」'); };
    bBack.onclick = function () { M.Router.set('atlas'); };

    root.appendChild(page);
  }

  M.Views.register({ id: 'style', n: '风格', en: 'STYLE', icon: 'style', build: style });
})(window.MP);
