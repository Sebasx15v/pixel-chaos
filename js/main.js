
import { GameEngine } from './engine.js';

// =====================================
// ELEMENTOS DE LA INTERFAZ
// =====================================

const canvas = document.getElementById('gameCanvas');
const app = document.getElementById('app');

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

// =====================================
// ESTADO
// =====================================

const state = {
  screen: 'home',
  paused: false,
  toastTimer: null
};

// =====================================
// AVISOS
// =====================================

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.hidden = false;

  clearTimeout(state.toastTimer);

  state.toastTimer = setTimeout(() => {
    elements.toast.hidden = true;
  }, 4000);
}

// =====================================
// CREAR MOTOR
// =====================================

let engine;

try {
  engine = new GameEngine(canvas);
  engine.start();

} catch (error) {
  console.error('Error inicializando PIXEL CITY:', error);

  showToast(
    'Error al iniciar el motor. Revisa los archivos de la carpeta js.'
  );
}

// =====================================
// CAMBIO DE PANTALLAS
// =====================================

function setScreen(screen) {
  state.screen = screen;
  state.paused = false;

  elements.homePanel.hidden = screen !== 'home';
  elements.gamePanel.hidden = screen !== 'game';

  elements.pauseOverlay.hidden = true;

  elements.pauseBtn.textContent = 'Ⅱ PAUSAR';

  if (engine) {
    engine.setActive(screen === 'game');
  }
}

// =====================================
// PAUSA
// =====================================

function togglePause(forceValue) {
  if (state.screen !== 'game' || !engine) {
    return;
  }

  state.paused =
    typeof forceValue === 'boolean'
      ? forceValue
      : !state.paused;

  elements.pauseOverlay.hidden = !state.paused;

  elements.pauseBtn.textContent = state.paused
    ? '▶ REANUDAR'
    : 'Ⅱ PAUSAR';

  engine.setActive(!state.paused);
}

// =====================================
// INICIAR PARTIDA
// =====================================

elements.playBtn.addEventListener('click', () => {
  if (!engine) {
    showToast('El motor no está disponible.');
    return;
  }

  setScreen('game');

  showToast(
    '¡Bienvenido! WASD mueve, el mouse apunta y el clic izquierdo dispara.'
  );
});

// =====================================
// VENTANA DE CONTROLES
// =====================================

elements.controlsBtn.addEventListener('click', () => {
  elements.controlsDialog.showModal();
});

elements.closeControlsBtn.addEventListener('click', () => {
  elements.controlsDialog.close();
});

elements.controlsDialog.addEventListener('click', event => {
  if (event.target === elements.controlsDialog) {
    elements.controlsDialog.close();
  }
});

// =====================================
// PAUSA Y REANUDACIÓN
// =====================================

elements.pauseBtn.addEventListener('click', () => {
  togglePause();
});

elements.resumeBtn.addEventListener('click', () => {
  togglePause(false);
});

elements.backToMenuBtn.addEventListener('click', () => {
  setScreen('home');
});

// =====================================
// TECLA ESC
// =====================================

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;

  if (elements.controlsDialog.open) return;

  if (state.screen === 'game') {
    event.preventDefault();
    togglePause();
  }
});

// =====================================
// PANTALLA COMPLETA
// =====================================

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await app.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }

  } catch (error) {
    console.error(error);

    showToast(
      'No se pudo cambiar el modo de pantalla.'
    );
  }
}

elements.fullscreenBtn.addEventListener(
  'click',
  toggleFullscreen
);

document.addEventListener('fullscreenchange', () => {
  const fullscreen = Boolean(
    document.fullscreenElement
  );

  elements.fullscreenBtn.title = fullscreen
    ? 'Salir de pantalla completa'
    : 'Pantalla completa';

  elements.fullscreenBtn.setAttribute(
    'aria-label',
    elements.fullscreenBtn.title
  );
});

