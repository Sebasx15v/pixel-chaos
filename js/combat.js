
export const WEAPON_DATA = {
  pulse: {
    name: 'PIXEL PULSE',

    damage: 20,

    fireDelay: 0.22,

    projectileSpeed: 620,

    maxDistance: 600,

    color: '#f5db79',

    size: 4
  }
};

export class WeaponSystem {
  constructor(player) {
    this.player = player;

    this.currentWeapon = 'pulse';

    this.bullets = [];

    this.cooldown = 0;

    this.stats = WEAPON_DATA[this.currentWeapon];
  }

  updateCooldown(deltaTime) {
    this.cooldown = Math.max(
      0,
      this.cooldown - deltaTime
    );
  }

  fire() {
    if (this.cooldown > 0) {
      return false;
    }

    const angle = this.player.angle;

    const directionX = Math.cos(angle);
    const directionY = Math.sin(angle);

    const startDistance = 19;

    this.bullets.push({
      x: this.player.x + directionX * startDistance,
      y: this.player.y + directionY * startDistance,

      vx: directionX * this.stats.projectileSpeed,
      vy: directionY * this.stats.projectileSpeed,

      travelled: 0,

      maxDistance: this.stats.maxDistance,

      damage: this.stats.damage,

      color: this.stats.color,

      size: this.stats.size
    });

    this.cooldown = this.stats.fireDelay;

    return true;
  }

  draw(ctx) {
    for (const bullet of this.bullets) {
      const angle = Math.atan2(
        bullet.vy,
        bullet.vx
      );

      ctx.save();

      ctx.translate(bullet.x, bullet.y);
      ctx.rotate(angle);

      // Estela

      ctx.fillStyle = 'rgba(245, 219, 121, 0.35)';
      ctx.fillRect(-12, -1, 11, 2);

      // Proyectil

      ctx.fillStyle = bullet.color;

      ctx.fillRect(
        -bullet.size / 2,
        -bullet.size / 2,
        bullet.size,
        bullet.size
      );

      ctx.restore();
    }
  }
}
