const { Player } = require('./Player.js');
const { Zombie } = require('./Zombie.js');
const { Bullet } = require('./Bullet.js');
const { Barricade, Barrel } = require('./Barricade.js');
const { TeamTurret } = require('./TeamTurret.js');
const { GameMap } = require('./Map.js');
const { WEAPONS } = require('./WeaponsConfig.js');
const { ULT_CHARGE_CONFIG } = require('./UltimateConfig.js');
const { triggerPlayerUltimate } = require('./UltimateAbilities.js');
const { MAGE_MANA_CONFIG } = require('./MageSkillsConfig.js');
const {
  executeMageArcaneBolt,
  triggerMageSkill,
  explodeMageFireball,
  updateMageRoomSystems
} = require('./MageAbilities.js');
const { creditZombieKill } = require('./CombatUtils.js');
const { WARRIOR_ARMOR_CONFIG } = require('./WarriorSkillsConfig.js');
const {
  executeWarriorBasicAttack,
  triggerWarriorSkill,
  updateWarriorRoomSystems,
  applyWarriorAmmoPickup,
  isFrontalShieldBlocking
} = require('./WarriorAbilities.js');
const {
  SHOP_STATE,
  PHASE_DURATIONS,
  calculateWaveClearBonus,
  tryBuy
} = require('./ShopConfig.js');

class GameRoom {
  constructor(id, name, io, mapId = 'THE_ROOMS', options = {}) {
    this.id = id;
    this.name = name;
    this.io = io;

    const simHz = Number.isFinite(options.simulationHz) && options.simulationHz > 0
      ? options.simulationHz
      : 50;
    const snapHz = Number.isFinite(options.snapshotHz) && options.snapshotHz > 0
      ? Math.min(simHz, options.snapshotHz)
      : simHz;

    this.simulationHz = simHz;
    this.snapshotHz = snapHz;
    this.snapshotIntervalTicks = Math.max(1, Math.round(simHz / snapHz));
    this.tickCounter = 0;

    this.mapId = mapId;
    this.map = new GameMap(mapId);
    this.players = new Map();
    this.zombies = [];
    this.bullets = [];
    this.barricades = [];
    this._tickBarrels = [];
    this.pickups = [];
    this.drones = [];
    this.groundZones = [];
    this.pendingMeteors = [];
    this.pendingSlams = [];

    this.state = 'LOBBY'; // LOBBY | PLAYING | INTERMISSION | GAMEOVER
    this.phase = SHOP_STATE.COMBAT;
    this.phaseTimer = 0;
    this.waveDurationTimer = 0;
    this.fund = { coins: 0 };
    this.teamUpgrades = {};
    this.turrets = [];
    this.supplyStation = null;
    this.lastWaveMvp = null;
    this.wave = 1;
    this.waveTotalZombies = 0;
    this.zombiesSpawnedInWave = 0;
    this.spawnTimer = 0;
    this.spawnInterval = 0.8;
    this.intermissionTimer = 0;
    this.intermissionDuration = 5;

    this.gameLoopInterval = null;
    this.eventsBuffer = [];
  }

  initMap(mapId) {
    this.setMap(mapId);
  }

  setPhase(phase, duration) {
    this.phase = phase;
    this.phaseTimer = duration;
    this.intermissionTimer = duration;
    if (phase === SHOP_STATE.COMBAT) {
      this.state = 'PLAYING';
    } else {
      this.state = 'INTERMISSION';
    }
    this.eventsBuffer.push({
      type: 'PHASE_CHANGE',
      phase: this.phase,
      duration: this.phaseTimer
    });
  }

  setPlayerReady(playerId, ready = true) {
    const player = this.players.get(playerId);
    if (!player) return false;
    player.isWaveReady = Boolean(ready);

    if (this.phase === SHOP_STATE.SHOP) {
      this.checkAllPlayersReady();
    }
    return true;
  }

  checkAllPlayersReady() {
    let activePlayers = 0;
    let readyPlayers = 0;
    for (const p of this.players.values()) {
      if (!p.isDead) {
        activePlayers++;
        if (p.isWaveReady) {
          readyPlayers++;
        }
      }
    }
    if (activePlayers > 0 && readyPlayers >= activePlayers) {
      this.setPhase(SHOP_STATE.COUNTDOWN, PHASE_DURATIONS.COUNTDOWN);
      return true;
    }
    return false;
  }

  hasTeamUpgrade(upgradeId) {
    return Boolean(this.teamUpgrades && this.teamUpgrades[upgradeId]);
  }

  spawnTurret(level = 1) {
    if (this.turrets && this.turrets.length > 0) {
      this.turrets[0].upgrade(level);
    } else {
      const sp = (this.map && this.map.playerSpawns && this.map.playerSpawns[0]) || { x: 400, y: 300 };
      const turret = new TeamTurret(`turret_${this.id}_1`, sp.x + 50, sp.y, level);
      this.turrets.push(turret);
    }
    this.eventsBuffer.push({
      type: 'TURRET_SPAWN',
      level,
      turret: this.turrets[0].serialize()
    });
  }

  spawnSupplyStation() {
    const sp = (this.map && this.map.playerSpawns && this.map.playerSpawns[0]) || { x: 400, y: 300 };
    this.supplyStation = {
      id: `supply_${this.id}`,
      x: sp.x - 50,
      y: sp.y + 30,
      radius: 150
    };
    this.eventsBuffer.push({
      type: 'SUPPLY_STATION_SPAWN',
      station: this.supplyStation
    });
  }

  reviveDownedTeammate(rescuer) {
    for (const p of this.players.values()) {
      if (p.isDowned || p.isDead) {
        p.isDead = false;
        p.isDowned = false;
        p.hp = Math.max(p.hp, Math.floor(p.maxHp * 0.5));
        if (rescuer) {
          rescuer.reviveCount = (rescuer.reviveCount || 0) + 1;
        }
        this.eventsBuffer.push({
          type: 'REVIVE',
          targetId: p.id,
          rescuerId: rescuer ? rescuer.id : null,
          byKit: true
        });
        return p;
      }
    }
    return null;
  }

  calculateWaveMvp() {
    const players = Array.from(this.players.values());
    if (players.length === 0) return null;

    let best = players[0];
    let bestScore = -1;

    for (const p of players) {
      const kills = p.waveKills || 0;
      const dmg = p.waveDamage || 0;
      const revives = p.reviveCount || 0;
      const composite = kills * 10 + Math.floor(dmg / 10) + revives * 50 + (p.score || 0);

      if (composite > bestScore) {
        bestScore = composite;
        best = p;
      }
    }

    let title = 'Chiến Binh Xuất Sắc';
    const maxRevives = Math.max(...players.map(p => p.reviveCount || 0));
    const maxDmg = Math.max(...players.map(p => p.waveDamage || 0));
    const maxKills = Math.max(...players.map(p => p.waveKills || 0));

    if ((best.reviveCount || 0) > 0 && (best.reviveCount || 0) === maxRevives) {
      title = 'Cứu Tinh Đồng Đội';
    } else if ((best.waveKills || 0) > 0 && (best.waveKills || 0) === maxKills) {
      title = 'Thợ Săn Zombie';
    } else if ((best.waveDamage || 0) > 0 && (best.waveDamage || 0) === maxDmg) {
      title = 'Hỏa Lực Vô Địch';
    }

    const mvpObj = {
      playerId: best.id,
      playerName: best.name,
      character: best.character,
      kills: best.waveKills || 0,
      damage: Math.round(best.waveDamage || 0),
      revives: best.reviveCount || 0,
      score: best.score || 0,
      title
    };
    this.lastWaveMvp = mvpObj;
    return mvpObj;
  }

  setMap(mapId) {
    if (this.state === 'PLAYING') return;
    this.mapId = mapId;
    this.map = new GameMap(mapId);
    let idx = 0;
    for (const p of this.players.values()) {
      const sp = this.map.playerSpawns[idx % this.map.playerSpawns.length];
      p.x = sp.x;
      p.y = sp.y;
      idx++;
    }
  }

  initGame(mapId = 'THE_ROOMS') {
    if (mapId) this.setMap(mapId);
  }

  addPlayer(socketId, name, character) {
    if (socketId instanceof Player) {
      this.players.set(socketId.id, socketId);
      return socketId;
    }
    const spawnIndex = this.players.size % this.map.playerSpawns.length;
    const spawn = this.map.playerSpawns[spawnIndex];
    const player = new Player(socketId, name, character, spawn.x, spawn.y);
    this.players.set(socketId, player);
    return player;
  }

  removePlayer(socketId) {
    this.players.delete(socketId);
    if (this.players.size === 0) {
      this.stop();
    }
  }

  startGame() {
    this.state = 'PLAYING';
    this.phase = SHOP_STATE.COMBAT;
    this.phaseTimer = 0;
    this.waveDurationTimer = 0;
    this.fund = { coins: 0 };
    this.teamUpgrades = {};
    this.turrets = [];
    this.supplyStation = null;
    this.lastWaveMvp = null;
    this.wave = 1;
    this.zombies = [];
    this.bullets = [];
    this.barricades = [];
    this._tickBarrels = [];
    this.pickups = [];
    this.drones = [];
    this.groundZones = [];
    this.pendingMeteors = [];
    this.pendingSlams = [];
    this.eventsBuffer = [{ type: 'SESSION_RESET' }];

    // Reset player positions & health
    let idx = 0;
    for (const p of this.players.values()) {
      const sp = this.map.playerSpawns[idx % this.map.playerSpawns.length];
      p.x = sp.x;
      p.y = sp.y;
      p.hp = p.maxHp;
      p.isDowned = false;
      p.isDead = false;
      p.ultCharge = 0;
      p.hasInfiniteAmmo = false;
      p.revivingTarget = null;
      p.reviveProgress = 0;
      p.combo = 1;
      p.maxCombo = 1;
      p.comboTimer = 0;
      p.score = 0;
      p.kills = 0;
      for (const key of Object.keys(WEAPONS)) {
        const w = WEAPONS[key];
        p.weapons[key] = {
          id: w.id,
          unlocked: w.unlockCombo === 1,
          ammo: w.startingAmmo,
          maxAmmo: w.maxAmmo
        };
      }
      if (p.character === 'MAGE') {
        p.resetMageState();
      } else if (p.character === 'WARRIOR') {
        p.resetWarriorState();
      } else {
        p.armor = 0;
        p.hasWarCryBuff = false;
        p.hasSanctuaryBuff = false;
        p.selectedWeapon = 'PISTOL';
      }
      idx++;
    }

    this.startWave(1);

    this.tickCounter = 0;
    if (!this.gameLoopInterval) {
      const tickDt = 1 / this.simulationHz;
      const intervalMs = Math.max(1, Math.round(tickDt * 1000));
      this.gameLoopInterval = setInterval(() => {
        this.tickCounter += 1;
        const shouldEmitSnapshot = (this.tickCounter % this.snapshotIntervalTicks) === 0;
        this.tick(tickDt, { emitSnapshot: shouldEmitSnapshot });
      }, intervalMs);
    }
  }

  startWave(waveNum) {
    this.wave = waveNum;
    this.phase = SHOP_STATE.COMBAT;
    this.waveDurationTimer = 0;
    this.waveTotalZombies = 12 + waveNum * 8;
    this.zombiesSpawnedInWave = 0;
    this.spawnInterval = Math.max(0.2, 1.2 - waveNum * 0.05);
    this.spawnTimer = 0.5;

    for (const p of this.players.values()) {
      p.tookDamageThisWave = false;
      p.isWaveReady = false;
      p.waveKills = 0;
      p.waveDamage = 0;
      if (p.isDowned || p.isDead) {
        p.isDowned = false;
        p.isDead = false;
        p.hp = Math.ceil(p.maxHp * 0.5);
      }
      if (this.hasTeamUpgrade('teamArmor')) {
        p.teamArmorActive = true;
        if (typeof p.recalcStats === 'function') p.recalcStats();
      }
      if (p.run?.levels?.ultStartWave && p.character !== 'MAGE' && typeof p.addUltCharge === 'function') {
        p.addUltCharge(p.ultMaxCharge * p.run.levels.ultStartWave * 0.10);
      }
    }

    this.eventsBuffer.push({
      type: 'WAVE_START',
      wave: this.wave,
      totalZombies: this.waveTotalZombies
    });
  }

  spawnZombie() {
    if (this.zombiesSpawnedInWave >= this.waveTotalZombies) return;

    // Pick zombie type based on wave
    let type = 'NORMAL';
    const rand = Math.random();

    if (this.wave >= 6 && rand < 0.12) {
      type = 'VAMPIRE';
    } else if (this.wave >= 5 && rand < 0.22) {
      type = 'MUMMY';
    } else if (this.wave >= 4 && rand < 0.32) {
      type = 'DEVIL';
    } else if (this.wave >= 3 && rand < 0.45) {
      type = 'TANK';
    } else if (rand < Math.min(0.55, 0.15 + this.wave * 0.04)) {
      type = 'RUNNER';
    }

    const spawn = this.map.getRandomZombieSpawn();
    const id = 'z_' + Math.random().toString(36).substring(2, 7);
    const zombie = new Zombie(id, type, spawn.x, spawn.y);
    this.zombies.push(zombie);
    this.zombiesSpawnedInWave++;
  }

  handleShoot(socketId) {
    const player = this.players.get(socketId);
    if (!player) return;

    if (player.character === 'MAGE') {
      executeMageArcaneBolt(player, this);
      return;
    }
    if (player.character === 'WARRIOR') {
      executeWarriorBasicAttack(player, this);
      return;
    }

    const weapon = WEAPONS[player.selectedWeapon];
    if (!weapon) return;

    // If placeable, route to placeItem
    if (weapon.type === 'placeable_wall' || weapon.type === 'placeable_barrel') {
      this.handlePlaceItem(socketId);
      return;
    }

    if (!player.canShoot(weapon.type)) return;

    const fireDelay = player.getWeaponFireDelay
      ? player.getWeaponFireDelay(weapon.id, weapon.fireDelay)
      : weapon.fireDelay;
    player.fireCooldown = fireDelay;
    player.consumeAmmo(weapon.type);

    const bulletDamage = player.getWeaponDamage
      ? player.getWeaponDamage(weapon.id, weapon.damage)
      : weapon.damage;

    // Muzzle position slightly forward for 2x weapon
    const muzzleDist = player.radius + 22;
    const mx = player.x + Math.cos(player.angle) * muzzleDist;
    const my = player.y + Math.sin(player.angle) * muzzleDist;

    this.eventsBuffer.push({
      type: 'SHOOT',
      playerId: player.id,
      weapon: weapon.id,
      x: Math.round(mx),
      y: Math.round(my),
      angle: Number(player.angle.toFixed(2))
    });

    if (weapon.type === 'shotgun') {
      for (let i = 0; i < weapon.pellets; i++) {
        const spreadAngle = player.angle + (Math.random() * weapon.spread - weapon.spread / 2);
        const b = new Bullet(
          'b_' + Math.random().toString(36).substring(2, 7),
          player.id,
          mx,
          my,
          spreadAngle,
          {
            speed: weapon.bulletSpeed + (Math.random() * 80 - 40),
            damage: bulletDamage,
            range: weapon.range,
            type: 'shotgun',
            knockback: weapon.knockback
          }
        );
        this.bullets.push(b);
      }
    } else if (weapon.type === 'railgun') {
      // Instant beam line check
      const b = new Bullet(
        'b_' + Math.random().toString(36).substring(2, 7),
        player.id,
        mx,
        my,
        player.angle,
        {
          speed: 3000,
          damage: bulletDamage,
          range: weapon.range,
          type: 'railgun',
          penetration: true
        }
      );
      this.bullets.push(b);
    } else {
      // Standard bullet or rocket or grenade
      const spread = weapon.spread ? (Math.random() * weapon.spread - weapon.spread / 2) : 0;
      const gBonus = (weapon.type === 'grenade' && player.run?.levels?.grenadeRadius)
        ? (1 + player.run.levels.grenadeRadius * 0.10)
        : 1.0;
      const b = new Bullet(
        'b_' + Math.random().toString(36).substring(2, 7),
        player.id,
        mx,
        my,
        player.angle + spread,
        {
          speed: weapon.bulletSpeed || weapon.throwSpeed,
          damage: bulletDamage,
          range: weapon.range || 800,
          type: weapon.type,
          fuseTime: weapon.fuseTime,
          explosionRadius: weapon.explosionRadius ? Math.round(weapon.explosionRadius * gBonus) : undefined,
          knockback: weapon.knockback
        }
      );
      this.bullets.push(b);
    }
  }

  handlePlaceItem(socketId) {
    const player = this.players.get(socketId);
    if (!player || player.isDowned || player.isDead || player.fireCooldown > 0) return;

    const weapon = WEAPONS[player.selectedWeapon];
    if (!weapon || !player.canShoot(weapon.type)) return;

    // Place 55px ahead of player
    const placeDist = 55;
    const px = Math.round((player.x + Math.cos(player.angle) * placeDist) / 44) * 44;
    const py = Math.round((player.y + Math.sin(player.angle) * placeDist) / 44) * 44;

    // Check if place position intersects map walls
    if (this.map.isWall(px, py, 20)) return;

    // Check collision with existing barricades
    for (let i = 0; i < this.barricades.length; i++) {
      const existing = this.barricades[i];
      const bdx = existing.x - px;
      const bdy = existing.y - py;
      if ((bdx * bdx + bdy * bdy) < 1296) return;
    }

    player.fireCooldown = weapon.fireDelay;
    player.consumeAmmo(weapon.type);

    const id = 'bar_' + Math.random().toString(36).substring(2, 7);
    if (weapon.id === 'BARREL') {
      const barrel = new Barrel(id, px, py, player.id);
      this.barricades.push(barrel);
    } else {
      const barricade = new Barricade(id, px, py, player.id);
      if (player.run?.levels?.barricadeHp) {
        barricade.maxHp = Math.round(barricade.maxHp * (1 + player.run.levels.barricadeHp * 0.25));
        barricade.hp = barricade.maxHp;
      }
      this.barricades.push(barricade);
    }

    this.eventsBuffer.push({
      type: 'PLACE_ITEM',
      itemType: weapon.id,
      x: px,
      y: py
    });
  }

  handleUltimate(socketId, payload = {}) {
    const player = this.players.get(socketId);
    if (!player) return { activated: false };
    const safePayload = (payload && typeof payload === 'object' && !Array.isArray(payload)) ? payload : {};
    const angle = typeof safePayload.angle === 'number' && Number.isFinite(safePayload.angle)
      ? safePayload.angle
      : player.angle;
    const targetPos = (typeof safePayload.targetX === 'number' && Number.isFinite(safePayload.targetX) &&
      typeof safePayload.targetY === 'number' && Number.isFinite(safePayload.targetY))
      ? { x: safePayload.targetX, y: safePayload.targetY }
      : null;
    return triggerPlayerUltimate(player, angle, this, targetPos);
  }

  /**
   * Handles active skill cast request for Mage (slots 1..8).
   * @param {string} socketId
   * @param {object} [payload={}]
   * @returns {object}
   */
  handleSkill(socketId, payload = {}) {
    const player = this.players.get(socketId);
    if (!player) {
      return { activated: false };
    }
    if (this.state !== 'PLAYING' && this.state !== 'INTERMISSION') {
      return { activated: false };
    }
    const safePayload = (payload && typeof payload === 'object' && !Array.isArray(payload)) ? payload : {};
    const slot = safePayload.slot;
    const angle = (typeof safePayload.angle === 'number' && Number.isFinite(safePayload.angle))
      ? safePayload.angle
      : player.angle;

    if (player.character === 'MAGE') {
      const targetPos = (typeof safePayload.targetX === 'number' && Number.isFinite(safePayload.targetX) &&
        typeof safePayload.targetY === 'number' && Number.isFinite(safePayload.targetY))
        ? { x: safePayload.targetX, y: safePayload.targetY }
        : null;
      return triggerMageSkill(player, slot, angle, this, targetPos);
    }

    if (player.character === 'WARRIOR') {
      return triggerWarriorSkill(player, slot, angle, this);
    }

    return { activated: false };
  }

  collectActiveBarrels(target = []) {
    target.length = 0;
    for (let i = 0; i < this.barricades.length; i++) {
      const b = this.barricades[i];
      if (b.type === 'barrel' && !b.isDead) {
        target.push(b);
      }
    }
    return target;
  }

  triggerExplosion(x, y, radius, damage, ownerId, source = 'GENERIC') {
    const resolvedSource = (source ? String(source) : 'GENERIC').toUpperCase();
    let effRadius = radius;
    let effDamage = damage;
    if (resolvedSource === 'BARREL' && ownerId) {
      const owner = this.players.get(ownerId);
      if (owner?.run?.levels?.barrelDmg) {
        const bBonus = 1 + owner.run.levels.barrelDmg * 0.15;
        effRadius = Math.round(radius * bBonus);
        effDamage = Math.round(damage * bBonus);
      }
    }

    this.eventsBuffer.push({
      type: 'EXPLOSION',
      x: Math.round(x),
      y: Math.round(y),
      radius: Math.round(effRadius),
      source: resolvedSource
    });

    // Damage zombies
    for (let i = 0; i < this.zombies.length; i++) {
      const z = this.zombies[i];
      if (z.isDead) continue;
      const dx = z.x - x;
      const dy = z.y - y;
      const d2 = dx * dx + dy * dy;
      const maxR = effRadius + z.radius;
      if (d2 <= maxR * maxR) {
        const d = Math.sqrt(d2);
        const falloff = 1 - (d / maxR);
        const effectiveDamage = Math.round(effDamage * Math.max(0.3, falloff));
        z.takeDamage(effectiveDamage, 'EXPLOSION');
        const knockAngle = Math.atan2(dy, dx);
        z.applyKnockback(knockAngle, 220);

        if (z.isDead) {
          const killer = ownerId ? this.players.get(ownerId) : null;
          creditZombieKill(killer, z, this, { killAngle: knockAngle });
        }
      }
    }

    // Damage players slightly (friendly fire reduced to 25% for safety & fun)
    for (const p of this.players.values()) {
      if (p.isDead) continue;
      const dx = p.x - x;
      const dy = p.y - y;
      const maxR = effRadius + p.radius;
      if ((dx * dx + dy * dy) <= maxR * maxR) {
        p.takeDamage(Math.round(effDamage * 0.25), 'EXPLOSION', { sourceX: x, sourceY: y });
      }
    }

    // Damage and trigger other barrels/barricades
    let barrels = null;
    const maxBarricadeR = effRadius + 22;
    const maxBarricadeR2 = maxBarricadeR * maxBarricadeR;
    for (let i = 0; i < this.barricades.length; i++) {
      const b = this.barricades[i];
      if (b.isDead) continue;
      const dx = b.x - x;
      const dy = b.y - y;
      if ((dx * dx + dy * dy) <= maxBarricadeR2) {
        if (b.type === 'barrel') {
          if (!barrels) {
            barrels = this.collectActiveBarrels();
          }
          b.takeDamage(effDamage, barrels, (bx, by, br, bd, bo) => {
            this.triggerExplosion(bx, by, br, bd, bo, 'BARREL');
          });
        } else {
          b.takeDamage(effDamage);
        }
      }
    }
  }

  tick(dt, options = {}) {
    const emitSnapshot = options.emitSnapshot !== false;
    if (this.state === 'GAMEOVER') return;

    const playersArr = Array.from(this.players.values());

    // 0. Update Tactical Drones & compute Infinite Ammo Aura
    const droneBullets = [];
    for (let i = this.drones.length - 1; i >= 0; i--) {
      const drone = this.drones[i];
      const shot = drone.update(dt, this.zombies, droneBullets);
      if (shot && shot.fired) {
        this.eventsBuffer.push({
          type: 'SHOOT',
          playerId: drone.ownerId,
          weapon: 'DRONE',
          x: shot.x,
          y: shot.y,
          angle: Number(shot.angle.toFixed(2))
        });
      }
      if (drone.isDead()) {
        this.drones.splice(i, 1);
      }
    }
    for (let i = 0; i < droneBullets.length; i++) {
      this.bullets.push(droneBullets[i]);
    }

    for (let i = 0; i < playersArr.length; i++) {
      const p = playersArr[i];
      p.hasInfiniteAmmo = this.drones.some(d => d.isPlayerInAura(p));
    }

    // 1. Update Players & Revive interactions
    for (let i = 0; i < playersArr.length; i++) {
      const p = playersArr[i];
      p.update(dt, this.map, this.barricades);

      if (p.input.shoot) {
        this.handleShoot(p.id);
      }

      if (p.input.revive) {
        // Look for downed teammate nearby
        for (let j = 0; j < playersArr.length; j++) {
          const other = playersArr[j];
          if (other !== p && other.isDowned && !other.isDead) {
            p.startRevive(other);
            const revived = p.updateRevive(dt);
            if (revived) {
              p.addUltCharge(ULT_CHARGE_CONFIG.REVIVE_BONUS);
              this.eventsBuffer.push({ type: 'REVIVE', targetId: other.id, rescuerId: p.id });
            }
            break;
          }
        }
      } else if (p.revivingTarget) {
        p.revivingTarget = null;
        p.reviveProgress = 0;
      }
    }

    // Check all players dead/downed during COMBAT -> GAMEOVER
    const anyAlive = playersArr.some(p => !p.isDowned && !p.isDead);
    if (this.state === 'PLAYING' && !anyAlive && playersArr.length > 0) {
      this.state = 'GAMEOVER';
      this.stop();
      this.eventsBuffer.push({ type: 'GAME_OVER', wave: this.wave });
      this.broadcastSnapshot();
      return;
    }

    // 2. Wave Management
    if (this.state === 'PLAYING') {
      this.waveDurationTimer += dt;
      if (this.zombiesSpawnedInWave < this.waveTotalZombies) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.spawnZombie();
          this.spawnTimer = this.spawnInterval;
        }
      } else if (this.zombies.length === 0) {
        // Wave complete!
        this.state = 'INTERMISSION';
        this.setPhase(SHOP_STATE.WAVE_CLEAR, PHASE_DURATIONS.WAVE_CLEAR);
        const waveMvp = this.calculateWaveMvp();
        this.eventsBuffer.push({ type: 'WAVE_CLEAR', wave: this.wave, mvp: waveMvp });

        // Calculate and award end-of-wave coin bonuses & restore resources
        for (const p of playersArr) {
          if (!p.isDead && p.character === 'MAGE') {
            p.restoreMana(p.maxMana * MAGE_MANA_CONFIG.WAVE_CLEAR_RESTORE_RATIO);
          }
          if (!p.isDead && p.character === 'WARRIOR') {
            p.restoreArmor(Math.ceil(p.maxArmor * WARRIOR_ARMOR_CONFIG.WAVE_CLEAR_RESTORE_RATIO));
          }
          const bonus = calculateWaveClearBonus({
            wave: this.wave,
            tookDamage: Boolean(p.tookDamageThisWave),
            clearTimeSec: this.waveDurationTimer || 30,
            targetTimeSec: 20 + this.wave * 10,
            maxCombo: p.maxCombo || 1
          });
          p.coins = (p.coins || 0) + bonus.total;
          this.eventsBuffer.push({
            type: 'WAVE_BONUS',
            playerId: p.id,
            bonus,
            mvp: waveMvp
          });
        }
      }
    } else if (this.state === 'INTERMISSION') {
      this.phaseTimer -= dt;
      this.intermissionTimer = this.phaseTimer;

      if (this.phase === SHOP_STATE.WAVE_CLEAR) {
        if (this.phaseTimer <= 0) {
          this.setPhase(SHOP_STATE.RESULT, PHASE_DURATIONS.RESULT);
        }
      } else if (this.phase === SHOP_STATE.RESULT) {
        if (this.phaseTimer <= 0) {
          this.setPhase(SHOP_STATE.SHOP, PHASE_DURATIONS.SHOP);
          // Auto-heal 25% max HP and reset ready state & purchase limits
          for (const p of playersArr) {
            if (!p.isDead && !p.isDowned) {
              p.heal(Math.ceil(p.maxHp * 0.25));
            }
            p.isWaveReady = false;
            if (p.run && p.run.purchasesThisWave) {
              p.run.purchasesThisWave = {};
            }
          }
        }
      } else if (this.phase === SHOP_STATE.SHOP) {
        if (this.phaseTimer <= 0) {
          this.setPhase(SHOP_STATE.COUNTDOWN, PHASE_DURATIONS.COUNTDOWN);
        }
      } else if (this.phase === SHOP_STATE.COUNTDOWN) {
        if (this.phaseTimer <= 0) {
          // Revive any downed players on new wave start
          for (const p of playersArr) {
            if (p.isDowned && !p.isDead) {
              p.isDowned = false;
              p.hp = Math.ceil(p.maxHp * 0.5);
            }
            p.tookDamageThisWave = false;
            p.isWaveReady = false;
            if (!p.isDead && p.character === 'MAGE') {
              p.restoreMana(p.maxMana * MAGE_MANA_CONFIG.WAVE_CLEAR_RESTORE_RATIO);
            }
            if (!p.isDead && p.character === 'WARRIOR') {
              p.restoreArmor(Math.ceil(p.maxArmor * WARRIOR_ARMOR_CONFIG.WAVE_CLEAR_RESTORE_RATIO));
            }
          }
          this.state = 'PLAYING';
          this.phase = SHOP_STATE.COMBAT;
          this.startWave(this.wave + 1);
        }
      } else {
        if (this.phaseTimer <= 0) {
          this.state = 'PLAYING';
          this.phase = SHOP_STATE.COMBAT;
          this.startWave(this.wave + 1);
        }
      }
    }

    // Collect active barrels once for the tick before bullet/zombie updates
    this.collectActiveBarrels(this._tickBarrels);

    // 3. Update Bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      const explosion = b.update(dt, this.map);
      if (explosion) {
        if (b.isMageFireball) {
          explodeMageFireball(explosion.x, explosion.y, explosion.radius, explosion.damage, explosion.ownerId, this);
        } else {
          this.triggerExplosion(explosion.x, explosion.y, explosion.radius, explosion.damage, explosion.ownerId, explosion.source || 'GENERIC');
        }
      }

      if (b.isDead) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Devil Fireball hitting players
      if (b.isFireball) {
        for (let j = 0; j < playersArr.length; j++) {
          const p = playersArr[j];
          if (p.isDead) continue;
          if (b.checkHit(p)) {
            if (p.character === 'WARRIOR' && isFrontalShieldBlocking(p, b.x, b.y)) {
              p.takeDamage(b.explosionDamage, 'FIRE', { sourceX: b.x, sourceY: b.y });
              b.isDead = true;
              break;
            }
            b.isDead = true;
            this.triggerExplosion(b.x, b.y, b.explosionRadius, b.explosionDamage, null, 'FIREBALL');
            break;
          }
        }
      } else {
        // Player bullet hitting zombies
        for (let j = 0; j < this.zombies.length; j++) {
          const z = this.zombies[j];
          if (z.isDead) continue;
          if (b.hitTargets && b.hitTargets.has(z.id)) continue;
          if (b.checkHit(z)) {
            if (b.hitTargets) b.hitTargets.add(z.id);
            if (b.isMageFireball) {
              b.isDead = true;
              explodeMageFireball(b.x, b.y, b.explosionRadius, b.explosionDamage, b.ownerId, this);
              break;
            }

            const shooter = this.players.get(b.ownerId);
            const warCryMultiplier = (shooter && shooter.hasWarCryBuff) ? 1.15 : 1.0;
            let longRangeMult = 1.0;
            if (shooter && shooter.run?.levels?.sniperLongRange) {
              const dToTarget = Math.hypot(z.x - shooter.x, z.y - shooter.y);
              if (dToTarget > 300) {
                longRangeMult = 1 + shooter.run.levels.sniperLongRange * 0.06;
              }
            }
            const effectiveDamage = Math.round(b.damage * warCryMultiplier * longRangeMult);
            z.takeDamage(effectiveDamage, b.damageType || 'BULLET');
            z.applyKnockback(b.angle, b.knockback);
            this.eventsBuffer.push({
              type: 'HIT',
              zombieId: z.id,
              x: Math.round(z.x),
              y: Math.round(z.y),
              angle: Number((b.angle || 0).toFixed(2)),
              weapon: b.type || 'bullet',
              zType: z.type
            });

            if (shooter && !b.fromUlt && shooter.character !== 'MAGE') {
              const hitCharge = b.type === 'shotgun'
                ? ULT_CHARGE_CONFIG.SHOTGUN_PELLET_HIT
                : ULT_CHARGE_CONFIG.HIT_BASE;
              shooter.addUltCharge(hitCharge);
            }

            if (z.isDead) {
              creditZombieKill(shooter, z, this, {
                awardUltCharge: Boolean(shooter && !b.fromUlt && shooter.character !== 'MAGE'),
                killAngle: b.angle || 0
              });
            }

            if (!b.penetration) {
              b.isDead = true;
              break;
            }
          }
        }

        // Bullet hitting barrels
        for (let j = 0; j < this._tickBarrels.length; j++) {
          const bar = this._tickBarrels[j];
          if (bar.isDead) continue;
          if (b.checkHit(bar)) {
            if (b.isMageFireball) {
              b.isDead = true;
              explodeMageFireball(b.x, b.y, b.explosionRadius, b.explosionDamage, b.ownerId, this);
              break;
            }
            bar.takeDamage(b.damage, this._tickBarrels, (bx, by, br, bd, bo) => {
              this.triggerExplosion(bx, by, br, bd, b.ownerId, 'BARREL');
            });
            b.isDead = true;
            break;
          }
        }
      }

      if (b.isDead) {
        this.bullets.splice(i, 1);
      }
    }

    // 4. Update Zombies
    const newBulletsFromZombies = [];
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const z = this.zombies[i];
      if (z.isDead) {
        this.zombies.splice(i, 1);
        continue;
      }
      z.update(dt, playersArr, this.barricades, this.map, newBulletsFromZombies);
      if (z.isAttacking) {
        this.eventsBuffer.push({
          type: 'ZOMBIE_ATTACK',
          zombieId: z.id,
          zType: z.type,
          x: Math.round(z.x),
          y: Math.round(z.y),
          attackKind: z.type === 'DEVIL' ? 'ranged' : 'melee'
        });
      }
    }
    for (let i = 0; i < newBulletsFromZombies.length; i++) {
      this.bullets.push(newBulletsFromZombies[i]);
    }

    // 4.5. Check Zombie Contact with Explosive Barrels (Instant Detonation)
    for (let i = 0; i < this._tickBarrels.length; i++) {
      const bar = this._tickBarrels[i];
      if (bar.isDead) continue;
      for (let j = 0; j < this.zombies.length; j++) {
        const z = this.zombies[j];
        if (z.isDead) continue;
        const contactDist = z.radius + bar.radius + 6;
        const dx = z.x - bar.x;
        const dy = z.y - bar.y;
        if ((dx * dx + dy * dy) <= (contactDist * contactDist)) {
          bar.detonate(this._tickBarrels, (bx, by, br, bd, bo) => {
            this.triggerExplosion(bx, by, br, bd, bar.ownerId, 'BARREL');
          });
          break;
        }
      }
    }

    // Clean up dead barricades
    for (let i = this.barricades.length - 1; i >= 0; i--) {
      if (this.barricades[i].isDead) {
        this.barricades.splice(i, 1);
      }
    }

    // 4.6. Update Authoritative Warrior Room Systems
    updateWarriorRoomSystems(dt, this);

    // 4.8. Update Mage groundZones & pendingMeteors
    updateMageRoomSystems(dt, this);

    // 4.9. Update Co-op Turrets
    if (this.turrets && this.turrets.length > 0) {
      for (let i = this.turrets.length - 1; i >= 0; i--) {
        const ev = this.turrets[i].update(dt, this.zombies, this.bullets);
        if (ev) {
          this.eventsBuffer.push(ev);
        }
      }
    }

    // 4.10. Update Co-op Healing Aura
    if (this.hasTeamUpgrade('healingAura')) {
      for (let i = 0; i < playersArr.length; i++) {
        const p1 = playersArr[i];
        if (p1.isDead || p1.isDowned) continue;
        let nearTeammate = false;
        for (let j = 0; j < playersArr.length; j++) {
          if (i === j) continue;
          const p2 = playersArr[j];
          if (p2.isDead || p2.isDowned) continue;
          if (Math.hypot(p1.x - p2.x, p1.y - p2.y) <= 200) {
            nearTeammate = true;
            break;
          }
        }
        if (nearTeammate) {
          p1.hp = Math.min(p1.maxHp, p1.hp + 0.5 * dt);
        }
      }
    }

    // 4.11. Update Co-op Supply Station
    if (this.supplyStation) {
      for (const p of this.players.values()) {
        if (p.isDead || p.isDowned) continue;
        if (p.supplyClaimedWave !== this.wave) {
          const d = Math.hypot(p.x - this.supplyStation.x, p.y - this.supplyStation.y);
          if (d <= this.supplyStation.radius) {
            p.supplyClaimedWave = this.wave;
            p.heal(Math.round(p.maxHp * 0.20));
            if (p.character === 'MAGE') {
              p.restoreMana(Math.round(p.maxMana * 0.5));
            } else if (p.character === 'WARRIOR') {
              p.restoreArmor(Math.round(p.maxArmor * 0.3));
            } else {
              for (const k of Object.keys(p.weapons)) {
                if (p.weapons[k].unlocked) {
                  p.addAmmo(k, Math.ceil(WEAPONS[k].startingAmmo * 0.5));
                }
              }
            }
            this.eventsBuffer.push({
              type: 'SUPPLY_STATION_HEAL',
              playerId: p.id,
              x: this.supplyStation.x,
              y: this.supplyStation.y
            });
          }
        }
      }
    }

    // 4.12. Update Radar Ping on Boss/Special Zombies
    if (this.hasTeamUpgrade('radar')) {
      for (let i = 0; i < this.zombies.length; i++) {
        const z = this.zombies[i];
        if (!z || z.isDead) continue;
        if (z.type === 'boss' || z.type === 'devil' || z.type === 'butcher' || z.type === 'burned' || z.type === 'mutant' || z.type === 'spitter') {
          z.isRadarPinged = true;
        }
      }
    }

    // 5. Update Pickups & Check collection
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }

      // Magnet pull towards nearby alive players
      for (let j = 0; j < playersArr.length; j++) {
        const player = playersArr[j];
        if (player.isDead || player.isDowned) continue;
        const magnetRange = player.magnetRadius || 60;
        const dx = player.x - p.x;
        const dy = player.y - p.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < magnetRange * magnetRange && distSq > 0) {
          const dist = Math.sqrt(distSq);
          const pullSpeed = 300 * dt;
          p.x += (dx / dist) * Math.min(dist, pullSpeed);
          p.y += (dy / dist) * Math.min(dist, pullSpeed);
        }
      }

      for (let j = 0; j < playersArr.length; j++) {
        const player = playersArr[j];
        if (player.isDead || player.isDowned) continue;
        const pickupDist = player.radius + 26;
        const dx = player.x - p.x;
        const dy = player.y - p.y;
        if ((dx * dx + dy * dy) < pickupDist * pickupDist) {
          if (p.type === 'COIN') {
            player.coins = (player.coins || 0) + (p.value || 3);
          } else if (p.type === 'MEDKIT') {
            player.heal(40);
          } else {
            if (player.character === 'MAGE') {
              player.applyMageAmmoPickup();
            } else if (player.character === 'WARRIOR') {
              applyWarriorAmmoPickup(player);
            } else {
              for (const key of Object.keys(player.weapons)) {
                if (player.weapons[key].unlocked) {
                  const conf = WEAPONS[key];
                  player.addAmmo(key, Math.ceil(conf.startingAmmo * 0.75));
                }
              }
            }

            if (player.flags && player.flags.sharedAmmoBox) {
              for (const ally of playersArr) {
                if (ally !== player && !ally.isDead && !ally.isDowned) {
                  const dAlly = Math.hypot(ally.x - player.x, ally.y - player.y);
                  if (dAlly <= 250) {
                    if (ally.character === 'MAGE') {
                      ally.restoreMana(Math.ceil(ally.maxMana * 0.25));
                    } else if (ally.character === 'WARRIOR') {
                      ally.restoreArmor(Math.ceil(ally.maxArmor * 0.25));
                    } else {
                      for (const k of Object.keys(ally.weapons)) {
                        if (ally.weapons[k].unlocked) {
                          ally.addAmmo(k, Math.ceil(WEAPONS[k].startingAmmo * 0.25));
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          this.eventsBuffer.push({ type: 'PICKUP', itemType: p.type, playerId: player.id });
          this.pickups.splice(i, 1);
          break;
        }
      }
    }

    // 6. Broadcast Snapshot (throttled to snapshotHz while events remain buffered until emitted)
    if (emitSnapshot) {
      this.broadcastSnapshot();
    }
  }

  getSnapshot() {
    return {
      roomId: this.id,
      mapId: this.mapId,
      state: this.state,
      phase: this.phase,
      phaseTimer: Number((this.phaseTimer || 0).toFixed(1)),
      wave: this.wave,
      zombiesLeft: this.zombies.length + (this.waveTotalZombies - this.zombiesSpawnedInWave),
      intermissionTimer: Math.ceil(this.intermissionTimer),
      fund: this.fund ? this.fund.coins : 0,
      teamUpgrades: this.teamUpgrades || {},
      turrets: (this.turrets || []).map(t => t.serialize()),
      supplyStation: this.supplyStation,
      lastWaveMvp: this.lastWaveMvp || null,
      players: Array.from(this.players.values()).map((p, idx) => ({
        ...p.serialize(),
        playerIndex: idx
      })),
      zombies: this.zombies.map(z => z.serialize()),
      bullets: this.bullets.map(b => b.serialize()),
      barricades: this.barricades.map(b => b.serialize()),
      pickups: this.pickups.map(p => ({ id: p.id, type: p.type, x: p.x, y: p.y })),
      drones: this.drones.map(d => d.serialize()),
      groundZones: (this.groundZones || []).map(gz => ({
        id: gz.id,
        type: gz.type,
        ownerId: gz.ownerId,
        x: Math.round(gz.x),
        y: Math.round(gz.y),
        radius: gz.radius,
        timer: Number(gz.timer.toFixed(2))
      })),
      pendingMeteors: (this.pendingMeteors || []).map(pm => ({
        id: pm.id,
        x: pm.x,
        y: pm.y,
        stormRadius: pm.stormRadius,
        impactRadius: pm.impactRadius,
        timer: Number(pm.timer.toFixed(2)),
        meteors: pm.meteors.map(m => ({ delay: m.delay, x: m.x, y: m.y, fired: m.fired }))
      })),
      events: [...this.eventsBuffer]
    };
  }

  update(dt) {
    this.tick(dt, { emitSnapshot: false });
  }

  serializeSnapshot() {
    return this.getSnapshot();
  }

  broadcastSnapshot() {
    const snap = this.getSnapshot();
    if (this.io && typeof this.io.to === 'function') {
      this.io.to(this.id).emit('game:snapshot', snap);
    }
    this.eventsBuffer = [];
  }

  stop() {
    if (this.gameLoopInterval) {
      clearInterval(this.gameLoopInterval);
      this.gameLoopInterval = null;
    }
  }
}

module.exports = { GameRoom };
