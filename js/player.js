
import { moveWithCollisions } from './collisions.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;

    this.radius = 10;

    this.speed = 185;
    this.sprintMultiplier = 1.48;

    this.angle = -Math.PI / 2;

    this.health = 100;
    this.maxHealth = 100;

    this.walkTime = 0;
    this.moving = false;
  }

  update(deltaTime, keys, aimPoint, aiming = false) {
    // Dirección hacia el mouse

    if (aimPoint) {
      this.angle = Math.atan2(
        aimPoint.y - this.y,
        aimPoint.x - this.x
      );
    }

    // Movimiento WASD

    let dx = 0;
    let dy = 0;

    if (keys.has('w') || keys.has('arrowup')) {
      dy -= 1;
    }

    if (keys.has('s') || keys.has('arrowdown')) {
      dy += 1;
    }

    if (keys.has('a') || keys.has('arrowleft')) {
      dx -= 1;
    }

    if (keys.has('d') || keys.has('arrowright')) {
      dx += 1;
    }

    // Normalización para evitar diagonales más rápidas

    const magnitude = Math.hypot(dx, dy);

    this.moving = magnitude > 0;

    if (this.moving) {
      dx /= magnitude;
      dy /= magnitude;

      let currentSpeed = this.speed;

      if (keys.has('shift') && !aiming) {
        currentSpeed *= this.sprintMultiplier;
      }

      // Movimiento más lento al apuntar con precisión

      if (aiming) {
        currentSpeed *= 0.72;
      }

      moveWithCollisions(
        this,
        dx * currentSpeed * deltaTime,
        dy * currentSpeed * deltaTime,
        this.radius
      );

      this.walkTime += deltaTime * (
        aiming ? 8 : 12
      );
    }
  }

  draw(ctx) {
    ctx.save();

    ctx.translate(
      Math.round(this.x),
      Math.round(this.y)
    );

    ctx.rotate(this.angle);

    // Sombra

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';

    ctx.beginPath();
    ctx.ellipse(0, 3, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animación de piernas

    const step = this.moving
      ? Math.sin(this.walkTime) * 2
      : 0;

    ctx.fillStyle = '#293746';

    ctx.fillRect(-5, 3 + step, 4, 6);
    ctx.fillRect(1, 3 - step, 4, 6);

    // Cuerpo

    ctx.fillStyle = '#263d55';
    ctx.fillRect(-6, -4, 12, 10);

    ctx.fillStyle = '#477da0';
    ctx.fillRect(-4, -3, 8, 7);

    // Brazos

    ctx.fillStyle = '#d4a17a';

    ctx.fillRect(-4, -6, 4, 3);
    ctx.fillRect(-4, 5, 4, 3);

    // Cabeza mirando hacia delante

    ctx.fillStyle = '#c99370';
    ctx.fillRect(2, -4, 7, 8);

    // Cabello

    ctx.fillStyle = '#352a25';
    ctx.fillRect(3, -5, 6, 3);

    // Ojos

    ctx.fillStyle = '#202020';
    ctx.fillRect(7, -2, 2, 2);
    ctx.fillRect(7, 2, 2, 2);

    // Arma ficticia pixelada

    ctx.fillStyle = '#222c30';
    ctx.fillRect(7, -2, 12, 4);

    ctx.fillStyle = '#82958f';
    ctx.fillRect(13, -1, 8, 2);

    ctx.fillStyle = '#454e4b';
    ctx.fillRect(9, 2, 3, 4);

    ctx.restore();
  }
}
