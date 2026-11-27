
export class Camera {
  constructor(
    viewportWidth,
    viewportHeight,
    worldWidth,
    worldHeight
  ) {
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;

    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;

    this.x = 0;
    this.y = 0;

    this.zoom = 1;
    this.minZoom = 0.55;
    this.maxZoom = 1.5;

    this.panSpeed = 480;

    this.clamp();
  }

  getCenter() {
    return {
      x: this.x + this.viewportWidth / (2 * this.zoom),
      y: this.y + this.viewportHeight / (2 * this.zoom)
    };
  }

  setViewport(width, height) {
    const center = this.getCenter();

    this.viewportWidth = width;
    this.viewportHeight = height;

    this.centerOn(center.x, center.y);
  }

  centerOn(x, y) {
    this.x = x - this.viewportWidth / (2 * this.zoom);
    this.y = y - this.viewportHeight / (2 * this.zoom);

    this.clamp();
  }

  pan(directionX, directionY, deltaTime) {
    this.x += (
      directionX *
      this.panSpeed *
      deltaTime /
      this.zoom
    );

    this.y += (
      directionY *
      this.panSpeed *
      deltaTime /
      this.zoom
    );

    this.clamp();
  }

  follow(target, deltaTime, smoothing = 8) {
    if (!target) return;

    const desiredX =
      target.x - this.viewportWidth / (2 * this.zoom);

    const desiredY =
      target.y - this.viewportHeight / (2 * this.zoom);

    const factor = 1 - Math.exp(-smoothing * deltaTime);

    this.x += (desiredX - this.x) * factor;
    this.y += (desiredY - this.y) * factor;

    this.clamp();
  }

  setZoom(value) {
    const center = this.getCenter();

    this.zoom = Math.max(
      this.minZoom,
      Math.min(this.maxZoom, value)
    );

    this.centerOn(center.x, center.y);
  }

  zoomBy(amount) {
    this.setZoom(this.zoom + amount);
  }

  clamp() {
    const visibleWidth = this.viewportWidth / this.zoom;
    const visibleHeight = this.viewportHeight / this.zoom;

    const maxX = Math.max(
      0,
      this.worldWidth - visibleWidth
    );

    const maxY = Math.max(
      0,
      this.worldHeight - visibleHeight
    );

    this.x = Math.max(0, Math.min(maxX, this.x));
    this.y = Math.max(0, Math.min(maxY, this.y));
  }

  worldToScreen(x, y) {
    return {
      x: (x - this.x) * this.zoom,
      y: (y - this.y) * this.zoom
    };
  }

  screenToWorld(x, y) {
    return {
      x: x / this.zoom + this.x,
      y: y / this.zoom + this.y
    };
  }

  apply(ctx) {
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }
}
