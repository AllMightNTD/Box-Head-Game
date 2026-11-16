/**
 * @file TeamTurret.js
 * @description Automated co-op defense turret deployed and upgraded via the Team Shop Tab.
 * Automatically acquires nearest alive zombies within range and fires defense projectiles.
 */

'use strict';

const { Bullet } = require('./Bullet.js');

const TURRET_CONFIGS = Object.freeze({
  1: {
    range: 350,
    damage: 22,
    fireRate: 2.5,
    bulletSpeed: 950,
    maxHp: 200
  },
  2: {
    range: 420,
    damage: 34,
    fireRate: 3.5,
    bulletSpeed: 1050,
    maxHp: 350
  },
  3: {
    range: 500,
    damage: 50,
    fireRate: 5.0,
    bulletSpeed: 1200,
    maxHp: 500
  }
});

class TeamTurret {
  constructor(id, x, y, level = 1) {
    this.id = id || `turret_${Date.now()}`;
    this.x = x;
    this.y = y;
    this.level = Math.max(1, Math.min(3, level || 1));
    this.angle = 0;
    this.fireCooldown = 0;
    this.applyStats();
  }

  applyStats() {
    const conf = TURRET_CONFIGS[this.level] || TURRET_CONFIGS[1];
    this.range = conf.range;
    this.damage = conf.damage;
    this.fireDelay = 1 / conf.fireRate;
    this.bulletSpeed = conf.bulletSpeed;
    this.maxHp = conf.maxHp;
    this.hp = this.maxHp;
  }

  upgrade(level) {
    this.level = Math.max(this.level, Math.min(3, level || (this.level + 1)));
    this.applyStats();
  }

  update(dt, zombies = [], bulletsQueue = []) {
    if (this.fireCooldown > 0) {
      this.fireCooldown -= dt;
    }

    if (!Array.isArray(zombies) || zombies.length === 0) {
      return null;
    }

    // Acquire nearest alive zombie
    let nearest = null;
    let minDist = this.range;

    for (let i = 0; i < zombies.length; i++) {
      const z = zombies[i];
      if (!z || z.isDead || z.hp <= 0) continue;
      const dist = Math.hypot(z.x - this.x, z.y - this.y);
      if (dist <= minDist) {
        minDist = dist;
        nearest = z;
      }
    }

    if (!nearest) return null;

    this.angle = Math.atan2(nearest.y - this.y, nearest.x - this.x);

    if (this.fireCooldown <= 0) {
      this.fireCooldown = this.fireDelay;
      const bulletId = `turret_b_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const bullet = new Bullet(bulletId, this.id, this.x, this.y, this.angle, {
        speed: this.bulletSpeed,
        damage: this.damage,
        range: this.range,
        type: 'bullet',
        damageType: 'BULLET'
      });
      if (Array.isArray(bulletsQueue)) {
        bulletsQueue.push(bullet);
      }
      return {
        type: 'TURRET_SHOOT',
        turretId: this.id,
        x: this.x,
        y: this.y,
        angle: this.angle,
        targetId: nearest.id
      };
    }

    return null;
  }

  serialize() {
    return {
      id: this.id,
      x: Math.round(this.x),
      y: Math.round(this.y),
      angle: Number(this.angle.toFixed(2)),
      level: this.level,
      range: this.range,
      hp: this.hp,
      maxHp: this.maxHp
    };
  }
}

module.exports = {
  TeamTurret,
  TURRET_CONFIGS
};

