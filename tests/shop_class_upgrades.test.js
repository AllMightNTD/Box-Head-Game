/**
 * @file shop_class_upgrades.test.js
 * @description Comprehensive unit and integration tests for Phase 2:
 * Class-specific upgrades (Human, Warrior, Mage), Ultimate mastery upgrades,
 * stat scaling in combat, and catalog synchronization.
 */

'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert');

const {
  SHOP_ITEMS,
  visibleItems,
  tryBuy
} = require('../server/game/ShopConfig.js');
const { Player } = require('../server/game/Player.js');
const { GameRoom } = require('../server/game/GameRoom.js');
const { Zombie } = require('../server/game/Zombie.js');
const { ITEM_METADATA } = require('../client/js/shopCatalog.js');
const { executeWarriorBasicAttack } = require('../server/game/WarriorAbilities.js');
const { triggerMageSkill } = require('../server/game/MageAbilities.js');
const { triggerPlayerUltimate } = require('../server/game/UltimateAbilities.js');

describe('Phase 2 - Class Upgrades & Catalog Sync', () => {

  it('1. Each class must have at least 10 meaningful items', () => {
    const humanPlayer = new Player('p_h', 'Human', 'HUMAN');
    const warriorPlayer = new Player('p_w', 'Warrior', 'WARRIOR');
    const magePlayer = new Player('p_m', 'Mage', 'MAGE');

    const humanClassItems = visibleItems(humanPlayer, null, 1).filter(it => it.tab === 'class');
    const warriorClassItems = visibleItems(warriorPlayer, null, 1).filter(it => it.tab === 'class');
    const mageClassItems = visibleItems(magePlayer, null, 1).filter(it => it.tab === 'class');

    assert.ok(
      humanClassItems.length >= 10,
      `Human should have at least 10 class upgrades, found ${humanClassItems.length}`
    );
    assert.ok(
      warriorClassItems.length >= 10,
      `Warrior should have at least 10 class upgrades, found ${warriorClassItems.length}`
    );
    assert.ok(
      mageClassItems.length >= 10,
      `Mage should have at least 10 class upgrades, found ${mageClassItems.length}`
    );
  });

  it('2. Ult tab items must exist for all classes and common pool', () => {
    const humanPlayer = new Player('p_h', 'Human', 'HUMAN');
    const warriorPlayer = new Player('p_w', 'Warrior', 'WARRIOR');
    const magePlayer = new Player('p_m', 'Mage', 'MAGE');

    const humanUltItems = visibleItems(humanPlayer, null, 1).filter(it => it.tab === 'ult');
    const warriorUltItems = visibleItems(warriorPlayer, null, 1).filter(it => it.tab === 'ult');
    const mageUltItems = visibleItems(magePlayer, null, 1).filter(it => it.tab === 'ult');

    // Each class sees 2 common ult items + 2 class ult items = 4 items
    assert.strictEqual(humanUltItems.length, 4);
    assert.strictEqual(warriorUltItems.length, 4);
    assert.strictEqual(mageUltItems.length, 4);

    assert.ok(humanUltItems.some(it => it.id === 'humanUltDuration'));
    assert.ok(humanUltItems.some(it => it.id === 'humanUltDroneDmg'));

    assert.ok(warriorUltItems.some(it => it.id === 'warriorUltDuration'));
    assert.ok(warriorUltItems.some(it => it.id === 'warriorUltSize'));

    assert.ok(mageUltItems.some(it => it.id === 'mageUltDmg'));
    assert.ok(mageUltItems.some(it => it.id === 'mageUltRadius'));
  });

  it('3. Catalog sync: every ShopConfig item must have matching ITEM_METADATA', () => {
    for (const [id, item] of Object.entries(SHOP_ITEMS)) {
      const meta = ITEM_METADATA[id];
      assert.ok(meta, `Item '${id}' must exist in client ITEM_METADATA`);
      assert.strictEqual(meta.id, id, `ID mismatch for ${id}`);
      assert.strictEqual(meta.tab, item.tab, `Tab mismatch for ${id}`);
      assert.strictEqual(typeof meta.formatStat, 'function', `formatStat function missing for ${id}`);
      assert.strictEqual(typeof meta.formatDiff, 'function', `formatDiff function missing for ${id}`);
    }
  });
});

describe('Phase 2 - Human Upgrades & Utility Systems', () => {
  let player;
  let room;

  beforeEach(() => {
    player = new Player('p1', 'Sniper', 'HUMAN');
    room = new GameRoom('r1', 'Room 1', null, 'crossroad');
    room.state = 'PLAYING';
    room.addPlayer(player);
  });

  it('scales gun damage and fire rate per level', () => {
    const basePistolDmg = 20;
    const basePistolDelay = 0.35;

    assert.strictEqual(player.getWeaponDamage('PISTOL', basePistolDmg), basePistolDmg);
    assert.strictEqual(player.getWeaponFireDelay('PISTOL', basePistolDelay), basePistolDelay);

    player.run.levels.pistolDmg = 3; // +36%
    player.run.levels.pistolFireRate = 2; // -16% delay

    const upgradedDmg = player.getWeaponDamage('PISTOL', basePistolDmg);
    const upgradedDelay = player.getWeaponFireDelay('PISTOL', basePistolDelay);

    assert.strictEqual(upgradedDmg, Math.round(basePistolDmg * (1 + 3 * 0.12)));
    assert.strictEqual(upgradedDelay, basePistolDelay * (1 - 2 * 0.08));

    // Test Uzi, Shotgun, Rocket, Railgun scaling
    player.run.levels.uziDmg = 2;
    player.run.levels.shotgunDmg = 4;
    player.run.levels.rocketDmg = 1;
    player.run.levels.railgunDmg = 5;

    assert.strictEqual(player.getWeaponDamage('UZI', 15), Math.round(15 * (1 + 2 * 0.12)));
    assert.strictEqual(player.getWeaponDamage('SHOTGUN', 18), Math.round(18 * (1 + 4 * 0.12)));
    assert.strictEqual(player.getWeaponDamage('ROCKET', 120), Math.round(120 * (1 + 1 * 0.12)));
    assert.strictEqual(player.getWeaponDamage('RAILGUN', 150), Math.round(150 * (1 + 5 * 0.12)));
  });

  it('increases max ammo with ammoCapacity upgrade', () => {
    const initialPistolMax = player.weapons.PISTOL.maxAmmo;
    player.run.levels.ammoCapacity = 3; // +60% max ammo
    player.recalcStats();

    assert.strictEqual(player.weapons.PISTOL.maxAmmo, Math.round(initialPistolMax * 1.6));
  });

  it('scales Barricade HP upon placement', () => {
    player.run.levels.barricadeHp = 2; // +50% HP
    player.selectedWeapon = 'BARRICADE';
    player.weapons.BARRICADE.unlocked = true;
    player.weapons.BARRICADE.ammo = 5;

    room.handlePlaceItem(player.id);
    const placed = room.barricades[0];
    assert.ok(placed);
    assert.strictEqual(placed.maxHp, Math.round(300 * 1.5));
    assert.strictEqual(placed.hp, Math.round(300 * 1.5));
  });

  it('scales Barrel explosion radius and damage with barrelDmg upgrade', () => {
    player.run.levels.barrelDmg = 2; // +30% damage and radius
    const zombie = new Zombie('z1', 'regular', 100, 100);
    zombie.hp = 200;
    room.zombies.push(zombie);

    // Trigger explosion with source BARREL and player as owner
    room.triggerExplosion(100, 100, 60, 100, player.id, 'BARREL');

    // Base damage is 100, +30% is 130
    assert.strictEqual(zombie.hp, 200 - 130);
  });

  it('applies sniperLongRange bonus only to distant zombies (>300px)', () => {
    player.run.levels.sniperLongRange = 3; // +18% damage at range
    player.x = 0;
    player.y = 0;

    const nearZombie = new Zombie('z_near', 'regular', 150, 0);
    nearZombie.hp = 200;
    const farZombie = new Zombie('z_far', 'regular', 400, 0);
    farZombie.hp = 200;
    room.zombies.push(nearZombie, farZombie);

    // Shoot near zombie with bullet
    const nearBullet = {
      id: 'b1',
      ownerId: player.id,
      x: 140,
      y: 0,
      radius: 5,
      damage: 100,
      angle: 0,
      hitTargets: new Set(),
      update: () => null,
      checkHit: (z) => z.id === 'z_near'
    };
    room.bullets.push(nearBullet);
    room.tick(0.02, { emitSnapshot: false });

    // Near zombie takes base damage (100) -> 200 - 100 = 100
    assert.strictEqual(nearZombie.hp, 100);

    // Shoot far zombie with bullet
    const farBullet = {
      id: 'b2',
      ownerId: player.id,
      x: 390,
      y: 0,
      radius: 5,
      damage: 100,
      angle: 0,
      hitTargets: new Set(),
      update: () => null,
      checkHit: (z) => z.id === 'z_far'
    };
    room.bullets.push(farBullet);
    room.tick(0.02, { emitSnapshot: false });

    // Far zombie takes 100 * 1.18 = 118 damage -> 200 - 118 = 82
    assert.strictEqual(farZombie.hp, 82);
  });
});

describe('Phase 2 - Warrior Upgrades & Mechanics', () => {
  let player;
  let room;

  beforeEach(() => {
    player = new Player('pw', 'Conan', 'WARRIOR');
    room = new GameRoom('r1', 'Room 1', null, 'crossroad');
    room.state = 'PLAYING';
    room.addPlayer(player);
  });

  it('scales sword damage, attack speed, and swing range', () => {
    player.run.levels.swordDmg = 4; // +48%
    player.run.levels.swordSpeed = 3; // +24%
    player.run.levels.swordRange = 2; // +12%
    player.recalcStats();

    assert.strictEqual(player.getWarriorDamageMultiplier(), 1 + 4 * 0.12);
    assert.strictEqual(player.getWarriorAttackSpeedMultiplier(), 1 + 3 * 0.08);

    // Verify swing range extension
    const baseRange = 85; // Berserker range
    const zombie = new Zombie('z1', 'regular', player.x + baseRange + 5, player.y);
    room.zombies.push(zombie);

    player.angle = 0;
    const hit = executeWarriorBasicAttack(player, room);
    assert.strictEqual(hit, true);
    assert.ok(zombie.hp < 100, 'Zombie should be hit due to +12% melee range bonus');
  });

  it('reflects melee damage via thorns upgrade', () => {
    player.run.levels.thorns = 4; // 40% reflection
    player.recalcStats();

    const zombie = new Zombie('z1', 'regular', player.x + 10, player.y);
    zombie.damage = 50;
    zombie.hp = 100;
    zombie.attackCooldown = 0;

    zombie.update(0.02, [player], [], room.map, []);

    // Zombie attacks player and reflects 40% of 50 = 20 damage back to zombie
    assert.strictEqual(zombie.hp, 80);
  });

  it('boosts Juggernaut shield block with shieldBlock upgrade', () => {
    player.warriorState.skills.JUGGERNAUT_STANCE.unlocked = true;
    player.setWarriorStance('JUGGERNAUT_STANCE');
    player.run.levels.shieldBlock = 3; // +45% reduction when blocking
    player.recalcStats();

    player.angle = 0;
    // Frontal attack from (x + 10, y)
    const result = player.takeDamage(100, 'MELEE', { sourceX: player.x + 10, sourceY: player.y });

    // Juggernaut frontal base 35% + 45% = 80% reduction + base melee resistance (20%) capped at 90%
    assert.ok(result.damage <= 15, `Damage should be reduced heavily, was ${result.damage}`);
  });

  it('extends Counter Shield parry window with parryWindow upgrade', () => {
    player.run.levels.parryWindow = 4; // +0.20s window
    player.recalcStats();

    // Trigger slot 7 (COUNTER_SHIELD_BASH)
    const skillState = player.warriorState.skills.COUNTER_SHIELD_BASH;
    skillState.unlocked = true;
    skillState.cooldown = 0;

    const { triggerWarriorSkill } = require('../server/game/WarriorAbilities.js');
    triggerWarriorSkill(player, 7, 0, room);

    // Base duration is 1.5s + 0.2s = 1.7s
    assert.ok(Math.abs(player.warriorState.counterShieldTimer - 1.7) < 1e-4);
  });
});

describe('Phase 2 - Mage Upgrades & Mechanics', () => {
  let player;
  let room;

  beforeEach(() => {
    player = new Player('pm', 'Gandalf', 'MAGE');
    room = new GameRoom('r1', 'Room 1', null, 'crossroad');
    room.state = 'PLAYING';
    room.addPlayer(player);
  });

  it('scales spell damage and reduces cooldowns', () => {
    player.run.levels.spellDmg = 3; // +36%
    player.run.levels.spellCd = 2; // -12% CD
    player.run.levels.blinkCd = 2; // -1.0s blink CD
    player.recalcStats();

    const fnSkill = player.mageState.skills.FROST_NOVA;
    fnSkill.unlocked = true;
    fnSkill.cooldown = 0;

    triggerMageSkill(player, 2, 0, room, null);
    // Base cooldown 5.0s, reduced by 12% = 4.4s
    assert.strictEqual(fnSkill.cooldown, 4.4);

    // Check blink cooldown: base 7.0s - 12% = 6.16s, minus blinkCd (1.0s) = 5.16s
    const blinkSkill = player.mageState.skills.ARCANE_TELEPORT;
    blinkSkill.unlocked = true;
    blinkSkill.cooldown = 0;

    triggerMageSkill(player, 5, 0, room, null);
    assert.ok(Math.abs(blinkSkill.cooldown - 5.16) < 0.05);
  });

  it('increases passive Mana Shield efficiency with manaShieldEff upgrade', () => {
    player.flags.manaShield = true;
    player.run.levels.manaShieldEff = 3; // 30% + 15% = 45%
    player.recalcStats();

    player.mana = 100;
    player.hp = 100;

    // Receive 100 damage
    player.takeDamage(100, 'MELEE');

    // 45% absorbed by mana = 45 mana deducted
    assert.strictEqual(player.mana, 55);
    assert.strictEqual(player.hp, 45);
  });
});

describe('Phase 2 - Ultimate Mastery Upgrades & Consumables', () => {
  it('extends Human Tactical Drone duration and damage', () => {
    const room = new GameRoom('r1', 'Room 1', null, 'crossroad');
    room.state = 'PLAYING';
    const player = new Player('ph', 'Pilot', 'HUMAN');
    room.addPlayer(player);

    player.run.levels.humanUltDuration = 3; // +3s (8 + 3 = 11s)
    player.run.levels.humanUltDroneDmg = 2; // +30% (22 * 1.3 = 29)
    player.recalcStats();

    player.ultCharge = player.ultMaxCharge;
    triggerPlayerUltimate(player, 0, room);

    const drone = room.drones[0];
    assert.ok(drone);
    assert.strictEqual(drone.maxLife, 11);
    assert.strictEqual(drone.damage, 29);
  });

  it('extends Warrior Avatar of War duration and scales damage', () => {
    const room = new GameRoom('r1', 'Room 1', null, 'crossroad');
    room.state = 'PLAYING';
    const player = new Player('pw', 'Ares', 'WARRIOR');
    room.addPlayer(player);

    player.run.levels.warriorUltDuration = 2; // +3s (10 + 3 = 13s)
    player.run.levels.warriorUltSize = 3; // +24% Avatar damage
    player.recalcStats();

    player.ultCharge = player.ultMaxCharge;
    triggerPlayerUltimate(player, 0, room);

    assert.strictEqual(player.warriorState.avatarTimer, 13);
    // Base Avatar mult 1.5 * 1.24 = 1.86
    assert.ok(Math.abs(player.getWarriorDamageMultiplier() - 1.86) < 1e-3);
  });

  it('scales Mage Meteor Storm damage and blast radius', () => {
    const room = new GameRoom('r1', 'Room 1', null, 'crossroad');
    room.state = 'PLAYING';
    const player = new Player('pm', 'Sorcerer', 'MAGE');
    room.addPlayer(player);

    player.run.levels.mageUltDmg = 2; // +24%
    player.run.levels.mageUltRadius = 2; // +16%
    player.recalcStats();

    player.mageState.skills.METEOR_STORM.unlocked = true;
    player.mageState.skills.METEOR_STORM.cooldown = 0;

    triggerMageSkill(player, 8, 0, room, { x: 200, y: 200 });

    const storm = room.pendingMeteors[0];
    assert.ok(storm);
    // Base damage is 150, +24% = 186
    assert.strictEqual(storm.damage, 186);
    // Base stormRadius 300, +16% = 348
    assert.strictEqual(storm.stormRadius, 348);
  });

  it('ultStartWave grants starting ult charge upon wave start', () => {
    const room = new GameRoom('r1', 'Room 1', null, 'crossroad');
    const player = new Player('ph', 'Human', 'HUMAN');
    room.addPlayer(player);

    player.run.levels.ultStartWave = 3; // 30% ult
    player.ultCharge = 0;

    room.startWave(2);
    assert.strictEqual(player.ultCharge, 30);
  });

  it('consumables: adrenaline accelerates attack speed', () => {
    const player = new Player('ph', 'Human', 'HUMAN');
    player.adrenalineTimer = 20;

    const delay = player.getWeaponFireDelay('PISTOL', 1.0);
    assert.strictEqual(delay, 0.7); // 30% faster fire rate
  });
});
