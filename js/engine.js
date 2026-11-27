
import { Camera } from './camera.js';

import {
  MAP_WIDTH,
  MAP_HEIGHT,
  SPAWN_POINT,
  OBSTACLES,
  drawCity
} from './map.js';

import { Player } from './player.js';
import { WeaponSystem } from './weapons.js';
import { CombatSystem } from './combat.js';

export class GameEngine {
  constructor(canvas) {
    if (!canvas) {
      throw new Error('No se encontró gameCanvas.');
    }

    this.canvas = canvas;
    this.stage = canvas.parentElement || canvas;

    this.ctx = canvas.getContext('2d', {
      alpha: false
    });

    if (!this.ctx) {
      throw new Error('No se pudo inicializar el canvas.');
    }

    this.width = 960;
    this.height = 540;

    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.ctx.imageSmoothingEnabled = false;

    // Mundo

    this.camera = new Camera(
      this.width,
      this.height,
      MAP_WIDTH,
      MAP_HEIGHT
    );

    // Jugador

    this.player = new Player(
      SPAWN_POINT.x,
      SPAWN_POINT.y
    );

    this.camera.centerOn(
      this.player.x,
      this.player.y
    );

    // Combate

    this.weapons = new WeaponSystem(this.player);
    this.combat = new CombatSystem();

    // Estado

    this.active = false;
    this.running = false;

    this.lastFrame = 0;

    this.keys = new Set();

    this.mouseDown = false;
    this.aiming = false;

    this.pointer = {
      x: this.width / 2,
      y: this.height / 2
    };

    this.spawnBlocked = this.isBlocked(
      this.player.x,
      this.player.y
    );

    // Métodos enlazados

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);

    this.handleBlur = this.handleBlur.bind(this);

    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);

    this.handleWheel = this.handleWheel.bind(this);
    this.handleContextMenu = this.handleContextMenu.bind(this);

    this.frame = this.frame.bind(this);

    // Eventos de teclado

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

    // Eventos del mouse

    this.stage.addEventListener(
      'pointermove',
      this.handlePointerMove
    );

    this.stage.addEventListener(
      'pointerdown',
      this.handlePointerDown
    );

    window.addEventListener(
      'pointerup',
      this.handlePointerUp
    );

    this.stage.addEventListener(
      'wheel',
      this.handleWheel,
      { passive: false }
    );

    this.stage.addEventListener(
      'contextmenu',
      this.handleContextMenu
    );
  }

  // =================================
  // ESTADO DEL MOTOR
  // =================================

  setActive(value) {
    this.active = Boolean(value);

    if (!this.active) {
      this.keys.clear();
      this.mouseDown = false;
      this.aiming = false;
    }
  }

  // =================================
  // COMPROBAR OBSTÁCULOS
  // =================================

  isBlocked(x, y) {
    return OBSTACLES.some(obstacle => {
      const nearestX = Math.max(
        obstacle.x,
        Math.min(x, obstacle.x + obstacle.w)
      );

      const nearestY = Math.max(
        obstacle.y,
        Math.min(y, obstacle.y + obstacle.h)
      );

      const dx = x - nearestX;
      const dy = y - nearestY;

      return (
        dx * dx + dy * dy <
        this.player.radius * this.player.radius
      );
    });
  }

  // =================================
  // TECLADO
  // =================================

  handleKeyDown(event) {
    if (!this.active) return;

    const key = event.key.toLowerCase();

    const movementKeys = [
      'w', 'a', 's', 'd',
      'arrowup',
      'arrowdown',
      'arrowleft',
      'arrowright',
      'shift'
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

    this.mouseDown = false;
    this.aiming = false;
  }

  // =================================
  // POSICIÓN DEL MOUSE
  // =================================

  handlePointerMove(event) {
    const rect = this.canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    this.pointer.x = Math.max(
      0,
      Math.min(
        this.width,
        (event.clientX - rect.left) * this.width / rect.width
      )
    );

    this.pointer.y = Math.max(
      0,
      Math.min(
        this.height,
        (event.clientY - rect.top) * this.height / rect.height
      )
    );
  }

  // =================================
  // CLICK IZQUIERDO Y DERECHO
  // =================================

  handlePointerDown(event) {
    if (!this.active) return;

    const target = event.target;

    // No disparar al pulsar botones de la interfaz

    if (
      target &&
      typeof target.closest === 'function' &&
      target.closest('button, a, dialog')
    ) {
      return;
    }

    if (event.button === 0) {
      this.mouseDown = true;
      event.preventDefault();
    }

    if (event.button === 2) {
      this.aiming = true;
      event.preventDefault();
    }
  }

  handlePointerUp(event) {
    if (event.button === 0) {
      this.mouseDown = false;
    }

    if (event.button === 2) {
      this.aiming = false;
    }
  }

  handleContextMenu(event) {
    if (this.active) {
      event.preventDefault();
    }
  }

  // =================================
  // ZOOM
  // =================================

  handleWheel(event) {
    if (!this.active) return;

    event.preventDefault();

    const amount = event.deltaY < 0
      ? 0.08
      : -0.08;

    this.camera.zoomBy(amount);
  }

  // =================================
  // ACTUALIZACIÓN
  // =================================

  update(deltaTime) {
    // Mouse convertido a coordenadas del mundo

    const aimPoint = this.camera.screenToWorld(
      this.pointer.x,
      this.pointer.y
    );

    // Movimiento del jugador y orientación

    this.player.update(
      deltaTime,
      this.keys,
      aimPoint,
      this.aiming
    );

    // Cámara siguiendo al jugador

    this.camera.follow(
      this.player,
      deltaTime,
      9
    );

    // Actualizar proyectiles

    this.combat.update(
      this.weapons,
      deltaTime
    );

    // Disparo continuo mientras se mantiene el clic

    if (this.mouseDown) {
      this.combat.fire(this.weapons);
    }
  }

  // =================================
  // HUD
  // =================================

  drawHUD() {
    const ctx = this.ctx;

    ctx.save();

    // Panel de vida

    ctx.fillStyle = 'rgba(7, 13, 9, 0.88)';
    ctx.fillRect(13, 13, 215, 67);

    ctx.strokeStyle = 'rgba(204, 229, 200, 0.2)';
    ctx.strokeRect(13, 13, 215, 67);

    ctx.fillStyle = '#e4eee0';
    ctx.font = 'bold 11px monospace';

    ctx.fillText('PLAYER', 24, 33);

    ctx.fillStyle = '#a9baaa';
    ctx.fillText(
      `HP ${this.player.health}/${this.player.maxHealth}`,
      24,
      52
    );

    // Barra de vida

    ctx.fillStyle = '#27392c';
    ctx.fillRect(24, 60, 185, 7);

    const healthWidth =
      185 * (this.player.health / this.player.maxHealth);

    ctx.fillStyle = '#94dc70';
    ctx.fillRect(24, 60, healthWidth, 7);

    // Información de arma

    ctx.fillStyle = 'rgba(7, 13, 9, 0.88)';
    ctx.fillRect(744, 13, 203, 48);

    ctx.strokeStyle = 'rgba(204, 229, 200, 0.2)';
    ctx.strokeRect(744, 13, 203, 48);

    ctx.fillStyle = '#e8dfb0';
    ctx.font = 'bold 11px monospace';

    ctx.textAlign = 'right';

    ctx.fillText(
      this.weapons.stats.name,
      935,
      32
    );

    ctx.fillStyle = '#a9baaa';

    ctx.fillText(
      `DISPAROS: ${this.combat.shotsFired}`,
      935,
      49
    );

    // Modo de apuntado

    ctx.fillStyle = this.aiming
      ? '#e8db82'
      : '#a9baaa';

    ctx.textAlign = 'center';

    ctx.fillText(
      this.aiming ? 'PRECISION ON' : 'NORMAL',
      480,
      24
    );

    // Zoom

    ctx.textAlign = 'left';
    ctx.fillStyle = '#d8e6d2';

    ctx.fillText(
      `ZOOM ${this.camera.zoom.toFixed(2)}x`,
      24,
      101
    );

    ctx.restore();
  }

  // =================================
  // MIRA DEL MOUSE
  // =================================

  drawCrosshair() {
    const ctx = this.ctx;

    const x = this.pointer.x;
    const y = this.pointer.y;

    const radius = this.aiming ? 7 : 10;

    ctx.save();

    ctx.strokeStyle = this.aiming
      ? '#ffe28b'
      : '#ffffff';

    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(x - radius - 5, y);
    ctx.lineTo(x + radius + 5, y);

    ctx.moveTo(x, y - radius - 5);
    ctx.lineTo(x, y + radius + 5);

    ctx.stroke();

    ctx.restore();
  }

  // =================================
  // RENDERIZADO
  // =================================

  render() {
    const ctx = this.ctx;

    ctx.fillStyle = '#344b38';

    ctx.fillRect(
      0,
      0,
      this.width,
      this.height
    );

    // Mundo

    ctx.save();

    this.camera.apply(ctx);

    drawCity(ctx);

    // Proyectiles

    this.combat.draw(
      this.weapons,
      ctx
    );

    // Jugador encima del mapa

    this.player.draw(ctx);

    ctx.restore();

    // Interfaz por encima de la cámara

    if (this.active) {
      this.drawHUD();
      this.drawCrosshair();
    }
  }

  // =================================
  // BUCLE DEL MOTOR
  // =================================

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
      this.update(deltaTime);
    }

    this.render();

    requestAnimationFrame(this.frame);
  }

  // =================================
  // INICIAR
  // =================================

  start() {
    if (this.running) return;

    this.running = true;

    this.lastFrame = 0;

    requestAnimationFrame(this.frame);
  }
}
