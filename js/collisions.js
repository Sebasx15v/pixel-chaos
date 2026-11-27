
import {
  MAP_WIDTH,
  MAP_HEIGHT,
  OBSTACLES
} from './map.js';

// =====================================
// COLISIÓN ENTRE CÍRCULO Y RECTÁNGULO
// =====================================

export function circleIntersectsRect(
  x,
  y,
  radius,
  rect
) {
  const nearestX = Math.max(
    rect.x,
    Math.min(x, rect.x + rect.w)
  );

  const nearestY = Math.max(
    rect.y,
    Math.min(y, rect.y + rect.h)
  );

  const dx = x - nearestX;
  const dy = y - nearestY;

  return (
    dx * dx + dy * dy <
    radius * radius
  );
}

// =====================================
// COMPROBAR SI UNA POSICIÓN ESTÁ BLOQUEADA
// =====================================

export function isCircleBlocked(
  x,
  y,
  radius = 10,
  obstacles = OBSTACLES
) {
  // Límites del mundo

  if (
    x - radius < 0 ||
    y - radius < 0 ||
    x + radius > MAP_WIDTH ||
    y + radius > MAP_HEIGHT
  ) {
    return true;
  }

  // Edificios, árboles y otros obstáculos

  for (const obstacle of obstacles) {
    if (
      circleIntersectsRect(
        x,
        y,
        radius,
        obstacle
      )
    ) {
      return true;
    }
  }

  return false;
}

// =====================================
// MOVIMIENTO CON COLISIONES
// =====================================

export function moveWithCollisions(
  entity,
  dx,
  dy,
  radius = 10,
  obstacles = OBSTACLES
) {
  const distance = Math.max(
    Math.abs(dx),
    Math.abs(dy)
  );

  const maxStep = Math.max(2, radius * 0.4);

  const steps = Math.max(
    1,
    Math.ceil(distance / maxStep)
  );

  const stepX = dx / steps;
  const stepY = dy / steps;

  let blockedX = false;
  let blockedY = false;

  for (let i = 0; i < steps; i++) {
    const nextX = entity.x + stepX;

    if (
      !isCircleBlocked(
        nextX,
        entity.y,
        radius,
        obstacles
      )
    ) {
      entity.x = nextX;
    } else {
      blockedX = true;
    }

    const nextY = entity.y + stepY;

    if (
      !isCircleBlocked(
        entity.x,
        nextY,
        radius,
        obstacles
      )
    ) {
      entity.y = nextY;
    } else {
      blockedY = true;
    }
  }

  return {
    x: entity.x,
    y: entity.y,
    blockedX,
    blockedY
  };
}

// =====================================
// COMPROBAR SI UN OBJETO PUEDE APARECER
// =====================================

export function canPlaceAt(
  x,
  y,
  radius = 10
) {
  return !isCircleBlocked(x, y, radius);
}
