/* ═══ 思维宫殿 · 声音开关 ═══ */
(function (M) {
  var btn = null;
  function paint() {
    if (!btn) return;
    btn.classList.toggle('on', M.state.sound);
    btn.classList.toggle('off', !M.state.sound);
    btn.innerHTML = M.icon(M.state.sound ? 'volume' : 'mute');
    btn.title = M.state.sound ? '声音开 · 点击静音' : '已静音 · 点击开启';
    btn.setAttribute('aria-label', btn.title);
  }
  function toggle() {
    M.state.sound = !M.state.sound;
    M.Audio.setOn(M.state.sound);
    if (M.state.sound) { M.Audio.resume(); M.Audio.sweep(); }
    paint();
    M.emit('sound:changed', M.state.sound);
    M.toast(M.state.sound ? '声音已开启' : '已静音');
  }
  M.Sound = {
    init: function () {
      btn = document.getElementById('sound');
      if (!btn) return;
      btn.onclick = toggle;
      paint();
    },
    toggle: toggle,
    paint: paint
  };
})(window.MP = window.MP || {});