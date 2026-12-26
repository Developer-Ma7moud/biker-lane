/* Biker Lane enhancements: controls + visuals. Loaded after game.js */
(function () {
  var keys = {
    ArrowUp: 'x', KeyW: 'x', Space: 'x', KeyX: 'x',
    ArrowDown: 'z', KeyS: 'z', KeyZ: 'z',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right'
  };
  var down = {}, pad = {}, streaks = [], fx, fctx;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function held(action) {
    if (pad[action]) return true;
    for (var code in down) if (keys[code] === action) return true;
    return false;
  }

  window.addEventListener('keydown', function (e) {
    if (keys[e.code]) { down[e.code] = true; e.preventDefault(); }
    if (e.code === 'KeyF' && !e.repeat) {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    }
  }, true);
  window.addEventListener('keyup', function (e) { delete down[e.code]; }, true);
  window.addEventListener('blur', function () { down = {}; });

  function readPad() {
    pad = {};
    var list = navigator.getGamepads ? navigator.getGamepads() : [];
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      if (!g) continue;
      var b = function (n) { return g.buttons[n] && g.buttons[n].pressed; };
      if (b(0) || b(7)) pad.x = true;
      if (b(1) || b(6)) pad.z = true;
      if (b(14) || g.axes[0] < -0.35) pad.left = true;
      if (b(15) || g.axes[0] > 0.35) pad.right = true;
    }
  }

  function hookInput() {
    var input = window.ig && ig.input;
    if (!input || input.enhanced) return;
    var original = input.state;
    input.state = function (action) {
      return held(action) || original.apply(this, arguments);
    };
    input.enhanced = true;
  }

  // Render the game at higher resolution so rotated sprites and text are smoother
  function sharpen() {
    var s = window.ig && ig.system;
    if (!s || !s.canvas || !s.context) return;
    var scale = Math.min(2, Math.max(1, window.devicePixelRatio * window.innerWidth / s.realWidth));
    scale = Math.round(scale * 4) / 4;
    var w = Math.round(s.realWidth * scale);
    if (s.canvas.width !== w) {
      s.canvas.width = w;
      s.canvas.height = Math.round(s.realHeight * scale);
      s.context.setTransform(scale, 0, 0, scale, 0, 0);
      s.context.imageSmoothingEnabled = true;
      s.context.imageSmoothingQuality = 'high';
      s.canvas.style.imageRendering = 'auto';
      s.canvas.style.filter = 'saturate(1.18) contrast(1.06)';
    }
  }

  // Vignette + speed streaks on a layer that never blocks touches
  function effects() {
    var game = document.getElementById('canvas');
    if (!game) return;
    if (!fx) {
      fx = document.createElement('canvas');
      fx.style.cssText = 'position:fixed;pointer-events:none;z-index:2;';
      document.body.appendChild(fx);
      fctx = fx.getContext('2d');
    }
    var r = game.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
    if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; }
    fx.style.left = r.left + 'px';
    fx.style.top = r.top + 'px';
    fctx.clearRect(0, 0, w, h);
    var playing = window.ig && ig.game && ig.game.gameState === 'level';
    if (!playing || !w || !h) { streaks = []; return; }

    var v = fctx.createRadialGradient(w / 2, h / 2, h * 0.45, w / 2, h / 2, w * 0.65);
    v.addColorStop(0, 'rgba(10,15,40,0)');
    v.addColorStop(1, 'rgba(10,15,40,0.35)');
    fctx.fillStyle = v;
    fctx.fillRect(0, 0, w, h);

    var boosting = ig.input && ig.input.state('x') || ig.game.pressingX;
    if (boosting && !calm && streaks.length < 24) {
      streaks.push({ x: w, y: Math.random() * h, len: w * (0.04 + Math.random() * 0.08), a: 0.5 });
    }
    fctx.lineWidth = 2;
    streaks = streaks.filter(function (p) {
      p.x -= w * 0.035; p.a -= 0.012;
      fctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, p.a) + ')';
      fctx.beginPath(); fctx.moveTo(p.x, p.y); fctx.lineTo(p.x + p.len, p.y); fctx.stroke();
      return p.a > 0 && p.x + p.len > 0;
    });
  }

  (function loop() {
    readPad(); hookInput(); sharpen(); effects();
    requestAnimationFrame(loop);
  })();
})();
