
(() => {
  'use strict';

  const canvas = document.getElementById('gameCanvas');
  const app = document.getElementById('app');

  const ctx = canvas
    ? canvas.getContext('2d', { alpha: false })
    : null;

  const elements = {
    homePanel: document.getElementById('homePanel'),
    gamePanel: document.getElementById('gamePanel'),
    pauseOverlay: document.getElementById('pauseOverlay'),
    controlsDialog: document.getElementById('controlsDialog'),
    toast: document.getElementById('toast'),

    playBtn: document.getElementById('playBtn'),
    controlsBtn: document.getElementById('controlsBtn'),
    closeControlsBtn: document.getElementById('closeControlsBtn'),

    pauseBtn: document.getElementById('pauseBtn'),
    resumeBtn: document.getElementById('resumeBtn'),
    backToMenuBtn: document.getElementById('backToMenuBtn'),

    fullscreenBtn: document.getElementById('fullscreenBtn')
  };

  const WIDTH = 960;
  const HEIGHT = 540;

  const state = {
    screen: 'home',
    paused: false,
    elapsed: 0,
    lastFrame: 0,
    toastTimer: null
  };

  // ==================================
  // AVISOS
  // ==================================

  function showToast(message) {
    if (!elements.toast) return;

    elements.toast.textContent = message;
    elements.toast.hidden = false;

    window.clearTimeout(state.toastTimer);

    state.toastTimer = window.setTimeout(() => {
      elements.toast.hidden = true;
    }, 3200);
  }

  // ==================================
  // PANTALLAS
  // ==================================

  function setScreen(screen) {
    state.screen = screen;
    state.paused = false;

    elements.homePanel.hidden = screen !== 'home';
    elements.gamePanel.hidden = screen !== 'game';
    elements.pauseOverlay.hidden = true;
  }

  function togglePause(forceValue) {
    if (state.screen !== 'game') return;

    state.paused =
      typeof forceValue === 'boolean'
        ? forceValue
        : !state.paused;

    elements.pauseOverlay.hidden = !state.paused;

    if (elements.pauseBtn) {
      elements.pauseBtn.textContent = state.paused
        ? '▶ REANUDAR'
        : 'Ⅱ PAUSAR';
    }
  }

  // ==================================
  // DIBUJO PIXEL ART
  // ==================================

  function rect(x, y, width, height, color) {
    ctx.fillStyle = color;

    ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.round(width),
      Math.round(height)
    );
  }

  function drawBuilding(
    x,
    y,
    width,
    height,
    wall,
    roof,
    accent
  ) {
    rect(x + 5, y + 6, width, height, '#111c17');
    rect(x, y, width, height, '#465348');

    rect(
      x + 4,
      y + 4,
      width - 8,
      height - 8,
      wall
    );

    rect(
      x + 10,
      y + 10,
      width - 20,
      height - 20,
      roof
    );

    rect(
      x + 14,
      y + 14,
      width - 28,
      5,
      accent
    );

    rect(
      x + 17,
      y + height - 27,
      18,
      12,
      '#263a31'
    );

    rect(
      x + 20,
      y + height - 24,
      12,
      6,
      '#78917b'
    );

    rect(
      x + width - 45,
      y + 17,
      25,
      8,
      '#34453b'
    );

    rect(
      x + width - 39,
      y + 19,
      13,
      3,
      '#7d907e'
    );

    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        const wx = x + 20 + col * Math.max(
          23,
          (width - 60) / 4
        );

        const wy = y + 31 + row * 25;

        rect(wx, wy, 9, 8, '#253b36');

        rect(
          wx + 2,
          wy + 2,
          5,
          4,
          row === 0 ? '#9ab18a' : '#718b79'
        );
      }
    }
  }

  // ==================================
  // ÁRBOLES Y PARQUE
  // ==================================

  function drawTree(x, y, tone) {
    rect(x + 5, y + 10, 5, 12, '#544532');

    rect(x, y + 3, 15, 14, tone);
    rect(x + 3, y, 9, 17, tone);

    rect(x + 3, y + 3, 4, 4, '#a4b66c');
  }

  function drawPark() {
    rect(610, 43, 300, 124, '#596b48');
    rect(617, 50, 286, 110, '#78945a');
    rect(627, 59, 265, 92, '#86a765');

    rect(744, 56, 22, 99, '#c2b987');
    rect(629, 96, 260, 13, '#c2b987');
    rect(748, 62, 14, 88, '#d5c797');

    for (let i = 0; i < 7; i += 1) {
      drawTree(
        645 + (i % 4) * 57,
        68 + Math.floor(i / 4) * 57,
        i % 2 ? '#4f794d' : '#527f4c'
      );
    }

    rect(817, 118, 36, 20, '#527b84');
    rect(821, 122, 28, 12, '#7ba6a0');
  }

  // ==================================
  // ZONA INDUSTRIAL
  // ==================================

  function drawIndustrialYard() {
    rect(48, 378, 305, 121, '#4c5650');
    rect(56, 386, 289, 105, '#68766a');

    rect(69, 398, 132, 78, '#48554d');
    rect(77, 406, 116, 62, '#5a665d');

    rect(215, 396, 117, 80, '#59665b');
    rect(224, 405, 99, 62, '#77826f');

    for (let i = 0; i < 5; i += 1) {
      rect(83 + i * 21, 414, 12, 17, '#344940');
      rect(230 + i * 17, 413, 9, 13, '#344940');
    }

    rect(92, 438, 75, 7, '#b2a66f');
    rect(242, 445, 65, 8, '#b2a66f');

    rect(182, 392, 9, 82, '#303e35');
    rect(180, 392, 13, 5, '#c09e5f');
  }

  // ==================================
  // BARRIO
  // ==================================

  function drawHomes() {
    drawBuilding(
      620, 381, 130, 112,
      '#9a795c', '#715941', '#c6a47b'
    );

    drawBuilding(
      770, 381, 130, 112,
      '#7e8d83', '#53685d', '#a5b4a2'
    );

    rect(635, 469, 100, 13, '#48534a');
    rect(785, 469, 100, 13, '#48534a');
  }

  // ==================================
  // CALLES Y CARRETERAS
  // ==================================

  function drawRoads() {
    rect(0, 187, WIDTH, 18, '#68736a');
    rect(0, 205, WIDTH, 137, '#303a3b');
    rect(0, 342, WIDTH, 18, '#68736a');

    rect(394, 0, 17, HEIGHT, '#68736a');
    rect(411, 0, 148, HEIGHT, '#303a3b');
    rect(559, 0, 17, HEIGHT, '#68736a');

    rect(0, 194, WIDTH, 3, '#a5a58a');
    rect(0, 353, WIDTH, 3, '#a5a58a');

    rect(401, 0, 3, HEIGHT, '#a5a58a');
    rect(566, 0, 3, HEIGHT, '#a5a58a');

    // Líneas de carretera

    for (let x = 18; x < WIDTH; x += 58) {
      rect(x, 270, 30, 3, '#c9b66f');
    }

    for (let y = 18; y < HEIGHT; y += 58) {
      rect(481, y, 3, 28, '#c9b66f');
    }

    // Pasos peatonales

    for (let i = 0; i < 5; i += 1) {
      rect(374 + i * 5, 211, 3, 29, '#d9ddca');
      rect(374 + i * 5, 307, 3, 29, '#d9ddca');

      rect(420, 177 + i * 5, 29, 3, '#d9ddca');
      rect(520, 177 + i * 5, 29, 3, '#d9ddca');
    }

    rect(0, 205, WIDTH, 2, '#202b2b');
    rect(0, 340, WIDTH, 2, '#202b2b');

    rect(411, 0, 2, HEIGHT, '#202b2b');
    rect(557, 0, 2, HEIGHT, '#202b2b');
  }

  // ==================================
  // VEHÍCULOS DECORATIVOS
  // ==================================

  function drawCar(x, y, color, vertical) {
    ctx.save();

    ctx.translate(Math.round(x), Math.round(y));

    if (vertical) {
      ctx.rotate(Math.PI / 2);
    }

    rect(-15, -8, 30, 16, '#18221e');
    rect(-12, -7, 24, 14, color);

    rect(-7, -5, 12, 10, '#9db2aa');
    rect(-5, -4, 8, 8, '#526a68');

    rect(9, -5, 3, 3, '#f6e8ad');
    rect(9, 2, 3, 3, '#e98a62');

    rect(-13, -6, 3, 4, '#151c19');
    rect(-13, 2, 3, 4, '#151c19');

    ctx.restore();
  }

  // ==================================
  // PERSONAJES DE MUESTRA
  // ==================================

  function drawPerson(x, y, shirt, detail) {
    rect(
      x - 7,
      y + 6,
      15,
      5,
      'rgba(0, 0, 0, .3)'
    );

    // Piernas

    rect(x - 4, y + 3, 3, 5, '#303a32');
    rect(x + 1, y + 3, 3, 5, '#303a32');

    // Cuerpo

    rect(x - 5, y - 3, 10, 9, shirt);

    rect(x - 7, y - 2, 3, 7, shirt);
    rect(x + 4, y - 2, 3, 7, shirt);

    // Cabeza

    rect(x - 4, y - 8, 8, 6, '#d6aa83');
    rect(x - 5, y - 9, 10, 3, detail);

    // Cara

    rect(x - 2, y - 5, 1, 1, '#24231e');
    rect(x + 2, y - 5, 1, 1, '#24231e');
  }

  // ==================================
  // ANIMACIÓN DE TRÁFICO
  // ==================================

  function wrap(value, start, end) {
    const range = end - start;

    return start + (
      ((value - start) % range + range) % range
    );
  }

  // ==================================
  // ESCENA PRINCIPAL
  // ==================================

  function drawScene(time) {
    if (!ctx) return;

    rect(0, 0, WIDTH, HEIGHT, '#344b38');

    // Textura del suelo

    for (let x = 0; x < WIDTH; x += 24) {
      for (let y = 0; y < HEIGHT; y += 24) {
        rect(x + 3, y + 4, 2, 2, '#405a40');
      }
    }

    // Edificios superiores

    drawBuilding(
      48, 43, 142, 123,
      '#8b7961', '#665a4c', '#b8a17b'
    );

    drawBuilding(
      207, 43, 143, 123,
      '#758b80', '#4f6b5d', '#9eaf91'
    );

    // Distritos

    drawPark();
    drawIndustrialYard();
    drawHomes();

    // Calles

    drawRoads();

    // Vehículos en movimiento

    const carA = wrap(time * 78, -35, 995);
    const carB = wrap(995 - time * 54, -35, 995);
    const carC = wrap(time * 45, -35, 575);

    drawCar(carA, 245, '#bd6552', false);
    drawCar(carB, 314, '#6f9cbd', false);

    drawCar(449, carC, '#d4b45d', true);

    drawCar(
      528,
      wrap(575 - time * 62, -35, 575),
      '#9b82b4',
      true
    );

    // Personitas de muestra

    drawPerson(362, 373, '#d5a64d', '#49362c');
    drawPerson(588, 184, '#81a7b0', '#4d443c');
    drawPerson(741, 182, '#c57e67', '#433b34');
    drawPerson(477, 282, '#e0c45f', '#4d4236');

    // Nombres de las zonas

    ctx.fillStyle = 'rgba(229, 239, 216, .72)';
    ctx.font = 'bold 10px Courier New';

    ctx.fillText('DISTRITO CENTRAL', 22, 25);

    ctx.fillStyle = 'rgba(229, 239, 216, .58)';
    ctx.font = '9px Courier New';

    ctx.fillText('ZONA COMERCIAL', 57, 179);
    ctx.fillText('PARQUE', 626, 179);
    ctx.fillText('ZONA INDUSTRIAL', 57, 520);
    ctx.fillText('BARRIO', 626, 520);

    // Etiqueta de versión

    rect(
      18,
      503,
      106,
      20,
      'rgba(9, 15, 11, .72)'
    );

    ctx.fillStyle = '#b9d0b5';
    ctx.font = 'bold 9px Courier New';

    ctx.fillText(
      'PREVIEW / BUILD 0001',
      25,
      516
    );
  }

  // ==================================
  // BUCLE DEL MOTOR
  // ==================================

  function frame(timestamp) {
    if (!state.lastFrame) {
      state.lastFrame = timestamp;
    }

    const delta = Math.min(
      (timestamp - state.lastFrame) / 1000,
      0.05
    );

    state.lastFrame = timestamp;

    if (!state.paused) {
      state.elapsed += delta;
    }

    drawScene(state.elapsed);

    window.requestAnimationFrame(frame);
  }

  // ==================================
  // VENTANA DE CONTROLES
  // ==================================

  function openControls() {
    if (!elements.controlsDialog) return;

    if (
      typeof elements.controlsDialog.showModal === 'function'
    ) {
      elements.controlsDialog.showModal();
    } else {
      showToast(
        'Tu navegador no pudo abrir la ventana de controles.'
      );
    }
  }

  // ==================================
  // PANTALLA COMPLETA
  // ==================================

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        if (
          app &&
          typeof app.requestFullscreen === 'function'
        ) {
          await app.requestFullscreen();
        } else {
          showToast(
            'La pantalla completa no está disponible en este navegador.'
          );
        }
      } else {
        await document.exitFullscreen();
      }

    } catch (error) {
      showToast(
        'Chrome no permitió activar la pantalla completa.'
      );
    }
  }

  // ==================================
  // INICIALIZACIÓN
  // ==================================

  if (!canvas || !ctx) {
    showToast(
      'No se pudo iniciar el canvas. Prueba con una versión reciente de Chrome.'
    );

    return;
  }

  // BOTÓN JUGAR

  elements.playBtn.addEventListener('click', () => {
    setScreen('game');

    showToast(
      'Prototipo iniciado. El mapa jugable y el personaje llegarán en las siguientes fases.'
    );
  });

  // CONTROLES

  elements.controlsBtn.addEventListener(
    'click',
    openControls
  );

  elements.closeControlsBtn.addEventListener(
    'click',
    () => elements.controlsDialog.close()
  );

  // PAUSA

  elements.pauseBtn.addEventListener(
    'click',
    () => togglePause()
  );

  elements.resumeBtn.addEventListener(
    'click',
    () => togglePause(false)
  );

  elements.backToMenuBtn.addEventListener(
    'click',
    () => setScreen('home')
  );

  // PANTALLA COMPLETA

  elements.fullscreenBtn.addEventListener(
    'click',
    toggleFullscreen
  );

  // TECLA ESC

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;

    if (elements.controlsDialog.open) return;

    if (state.screen === 'game') {
      togglePause();
    }
  });

  // CAMBIO DE PANTALLA COMPLETA

  document.addEventListener(
    'fullscreenchange',
    () => {
      const isFullscreen = Boolean(
        document.fullscreenElement
      );

      elements.fullscreenBtn.setAttribute(
        'aria-label',
        isFullscreen
          ? 'Salir de pantalla completa'
          : 'Activar pantalla completa'
      );

      elements.fullscreenBtn.title = isFullscreen
        ? 'Salir de pantalla completa'
        : 'Pantalla completa';
    }
  );

  // ARRANCAR MOTOR

  window.requestAnimationFrame(frame);

})();
