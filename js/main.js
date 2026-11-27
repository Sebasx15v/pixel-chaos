
import { GameEngine } from './engine.js';

// =====================================
// ELEMENTOS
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
  if (!elements.toast) return;

  elements.toast.textContent = message;
  elements.toast.hidden = false;

  window.clearTimeout(state.toastTimer);

  state.toastTimer = window.setTimeout(() => {
    elements.toast.hidden = true;
  }, 3500);
}

// =====================================
// INICIALIZAR MOTOR
// =====================================

let engine = null;

try {
  engine = new GameEngine(canvas);
  engine.start();

} catch (error) {
  console.error('Error del motor:', error);

  showToast(
    'No se pudo iniciar el motor. Revisa los archivos JavaScript.'
  );
}

// =====================================
// CAMBIAR DE PANTALLA
// =====================================

function setScreen(screen) {
  state.screen = screen;
  state.paused = false;

  elements.homePanel.hidden = screen !== 'home';
  elements.gamePanel.hidden = screen !== 'game';
  elements.pauseOverlay.hidden = true;

  if (elements.pauseBtn) {
    elements.pauseBtn.textContent = 'Ⅱ PAUSAR';
  }

  if (engine) {
    engine.setActive(screen === 'game');
  }
}

// =====================================
// SISTEMA DE PAUSA
// =====================================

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

  if (engine) {
    engine.setActive(!state.paused);
  }
}

// =====================================
// BOTÓN JUGAR
// =====================================

elements.playBtn.addEventListener('click', () => {
  setScreen('game');

  showToast(
    'Mapa cargado. Usa WASD para mover la cámara y la rueda del mouse para cambiar el zoom.'
  );
});

// =====================================
// CONTROLES
// =====================================

elements.controlsBtn.addEventListener('click', () => {
  if (
    elements.controlsDialog &&
    typeof elements.controlsDialog.showModal === 'function'
  ) {
    elements.controlsDialog.showModal();
  } else {
    showToast(
      'No se pudo abrir la ventana de controles.'
    );
  }
});

elements.closeControlsBtn.addEventListener('click', () => {
  elements.controlsDialog.close();
});

// Cerrar al pulsar fuera de la ventana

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
// PANTALLA COMPLETA
// =====================================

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
          'Pantalla completa no disponible.'
        );
      }

    } else {
      await document.exitFullscreen();
    }

  } catch (error) {
    console.error('Error de pantalla completa:', error);

    showToast(
      'Chrome no permitió activar pantalla completa.'
    );
  }
}

elements.fullscreenBtn.addEventListener(
  'click',
  toggleFullscreen
);

document.addEventListener('fullscreenchange', () => {
  const active = Boolean(document.fullscreenElement);

  elements.fullscreenBtn.setAttribute(
    'aria-label',
    active
      ? 'Salir de pantalla completa'
      : 'Activar pantalla completa'
  );

  elements.fullscreenBtn.title = active
    ? 'Salir de pantalla completa'
    : 'Pantalla completa';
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
// LIMPIAR MOTOR
// =====================================

window.addEventListener('pagehide', () => {
  if (engine) {
    engine.destroy();
  }
});

