
import { Camera } from './camera.js';

import {
  MAP_WIDTH,
  MAP_HEIGHT,
  SPAWN_POINT,
  drawCity
} from './map.js';

import { isCircleBlocked } from './collisions.js';

export class GameEngine {
  constructor(canvas) {
    if (!canvas) {
      throw new Error('No se encontró gameCanvas.');
    }

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', {
      alpha: false
    });

    if (!this.ctx) {
      throw new Error('No se pudo inicializar el canvas.');
    }

    this.width = 960;
    this.height = 540;

    this.active = false;
    this.elapsed = 0;

    this.lastFrame = 0;
    this.rafId = null;

    this.keys = new Set();

    this.camera = new Camera(
      this.width,
      this.height,
      MAP_WIDTH,
      MAP_HEIGHT
    );

    this.camera.centerOn(
      SPAWN_POINT.x,
      SPAWN_POINT.y
    );

    this.spawnBlocked = isCircleBlocked(
      SPAWN_POINT.x,
      SPAWN_POINT.y,
      10
    );

    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.ctx.imageSmoothingEnabled = false;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
    this.handleWheel = this.handleWheel.bind(this);

    this.handleFullscreen = this.handleFullscreen.bind(this);

    window.addEventListener(
      'keydown',
      this.handleKeyDown
    );

    window.addEventListener(
      'keyup',
      this.handleKeyUp
    );

    window.addEventListener(
      'blur',
      this.handleBlur
    );

   this.wheelTarget = this.canvas.parentElement || this.canvas;

this.wheelTarget.addEventListener(
  'wheel',
  this.handleWheel,
  { passive: false }
);

    this.running = false;

    this.frame = this.frame.bind(this);
  }

  // ==================================
  // ACTIVAR O DESACTIVAR EL JUEGO
  // ==================================

  setActive(value) {
    this.active = Boolean(value);

    if (!this.active) {
      this.keys.clear();
    }
  }

  // ==================================
  // TECLADO
  // ==================================

  handleKeyDown(event) {
    if (!this.active) return;

    const key = event.key.toLowerCase();

    const movementKeys = [
      'w',
      'a',
      's',
      'd',
      'arrowup',
      'arrowdown',
      'arrowleft',
      'arrowright'
    ];

    if (movementKeys.includes(key)) {
      event.preventDefault();
      this.keys.add(key);
    }
  }

  handleKeyUp(event) {
    this.keys.delete(event.key.toLowerCase());
  }

  handleBlur() {
    this.keys.clear();
  }

  // ==================================
  // ZOOM CON RUEDA DEL MOUSE
  // ==================================

  handleWheel(event) {
    if (!this.active) return;

    event.preventDefault();

    const direction = event.deltaY < 0 ? 1 : -1;

    this.camera.zoomBy(direction * 0.08);
  }

  // ==================================
  // MOVIMIENTO PROVISIONAL DE CÁMARA
  // ==================================

  updateCamera(deltaTime) {
    if (!this.active) return;

    let dx = 0;
    let dy = 0;

    if (this.keys.has('w') || this.keys.has('arrowup')) {
      dy -= 1;
    }

    if (this.keys.has('s') || this.keys.has('arrowdown')) {
      dy += 1;
    }

    if (this.keys.has('a') || this.keys.has('arrowleft')) {
      dx -= 1;
    }

    if (this.keys.has('d') || this.keys.has('arrowright')) {
      dx += 1;
    }

    // Evitar que la diagonal sea más rápida

    const length = Math.hypot(dx, dy);

    if (length > 0) {
      dx /= length;
      dy /= length;

      this.camera.pan(
        dx,
        dy,
        deltaTime
      );
    }
  }

  // ==================================
  // MARCADOR DE INICIO
  // ==================================

  drawSpawnMarker() {
    const ctx = this.ctx;

    const x = SPAWN_POINT.x;
    const y = SPAWN_POINT.y;

    ctx.save();

    const color = this.spawnBlocked
      ? '#ff6257'
      : '#c4f58b';

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = color;

    ctx.fillRect(x - 3, y - 15, 6, 30);
    ctx.fillRect(x - 15, y - 3, 30, 6);

    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';

    ctx.fillText(
      this.spawnBlocked
        ? 'UBICACIÓN BLOQUEADA'
        : 'PUNTO DE INICIO',
      x,
      y - 28
    );

    ctx.restore();
  }

  // ==================================
  // INFORMACIÓN DE LA CÁMARA
  // ==================================

  drawCameraInfo() {
    const ctx = this.ctx;
    const center = this.camera.getCenter();

    ctx.save();

    ctx.fillStyle = 'rgba(5, 12, 8, 0.82)';
    ctx.fillRect(12, 495, 252, 30);

    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#bde6a7';

    ctx.fillText(
      `CAM X: ${Math.round(center.x)}  Y: ${Math.round(center.y)}`,
      22,
      514
    );

    ctx.fillStyle = '#d8e5d5';

    ctx.fillText(
      `ZOOM: ${this.camera.zoom.toFixed(2)}x`,
      280,
      514
    );

    ctx.restore();
  }

  // ==================================
  // RENDERIZADO
  // ==================================

  render() {
    const ctx = this.ctx;

    ctx.fillStyle = '#344b38';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();

    this.camera.apply(ctx);

    drawCity(ctx);
    this.drawSpawnMarker();

    ctx.restore();

    if (this.active) {
      this.drawCameraInfo();
    }
  }

  // ==================================
  // BUCLE PRINCIPAL
  // ==================================

  update(deltaTime) {
    this.updateCamera(deltaTime);
  }

  frame(timestamp) {
    if (!this.running) return;

    if (!this.lastFrame) {
      this.lastFrame = timestamp;
    }

    const deltaTime = Math.min(
      (timestamp - this.lastFrame) / 1000,
      0.05
    );

    this.lastFrame = timestamp;

    if (this.active) {
      this.elapsed += deltaTime;
      this.update(deltaTime);
    }

    this.render();

    this.rafId = requestAnimationFrame(this.frame);
  }

  // ==================================
  // INICIAR MOTOR
  // ==================================

  start() {
    if (this.running) return;

    this.running = true;
    this.lastFrame = 0;

    this.rafId = requestAnimationFrame(this.frame);
  }

  // ==================================
  // LIMPIEZA
  // ==================================

  destroy() {
    this.running = false;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }

    this.keys.clear();

    window.removeEventListener(
      'keydown',
      this.handleKeyDown
    );

    window.removeEventListener(
      'keyup',
      this.handleKeyUp
    );

    window.removeEventListener(
      'blur',
      this.handleBlur
    );

    this.canvas.removeEventListener(
      'wheel',
      this.handleWheel
    );
  }
}
