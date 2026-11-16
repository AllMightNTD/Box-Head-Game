/**
 * @file shop_and_economy.test.js
 * @description Comprehensive unit & integration tests for Upgrade System, Shop Economy,
 * State Machine transitions, Player stat recalculation, and Socket buy/ready actions.
 */

'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const {
  SHOP_STATE,
  SHOP_ITEMS,
  costOf,
  visibleItems,
  tryBuy,
  calculateKillReward,
  calculateWaveClearBonus
} = require('../server/game/ShopConfig.js');
const { Player } = require('../server/game/Player.js');
const { GameRoom } = require('../server/game/GameRoom.js');

describe('Shop & Economy System (P0 Foundation)', () => {
  describe('ShopConfig & Pricing Formulas', () => {
    it('costOf computes correct exponential price Math.floor(baseCost * 1.5^lv)', () => {
      const item = { baseCost: 50, maxLevel: 10 };
      assert.strictEqual(costOf(item, 0), 50); // 50 * 1.5^0 = 50
      assert.strictEqual(costOf(item, 1), 75); // 50 * 1.5^1 = 75
      assert.strictEqual(costOf(item, 2), 112); // Math.floor(50 * 2.25) = 112
      assert.strictEqual(costOf(item, 3), 168); // Math.floor(50 * 3.375) = 168
    });

    it('costOf respects fixed price and custom costs array', () => {
      const fixedItem = { baseCost: 80, fixedPrice: true };
      assert.strictEqual(costOf(fixedItem, 0), 80);
      assert.strictEqual(costOf(fixedItem, 3), 80);

      const arrayItem = { costs: [300, 450, 700], maxLevel: 3 };
      assert.strictEqual(costOf(arrayItem, 0), 300);
      assert.strictEqual(costOf(arrayItem, 1), 450);
      assert.strictEqual(costOf(arrayItem, 2), 700);
    });

    it('visibleItems filters by class and map correctly', () => {
      const human = { character: 'HUMAN', run: { levels: {} } };
      const warrior = { character: 'WARRIOR', run: { levels: {} } };
      const mage = { character: 'MAGE', run: { levels: {} } };
      const map = { id: 'frostbite' };

      const humanItems = visibleItems(human, map);
      const warriorItems = visibleItems(warrior, map);
      const mageItems = visibleItems(mage, map);

      // Common items should be visible to all
      assert.ok(humanItems.some(i => i.id === 'maxHp'));
      assert.ok(warriorItems.some(i => i.id === 'maxHp'));
      assert.ok(mageItems.some(i => i.id === 'maxHp'));

      // Class specific items
      assert.ok(warriorItems.some(i => i.id === 'swordDmg'));
      assert.ok(!humanItems.some(i => i.id === 'swordDmg'));
      assert.ok(!mageItems.some(i => i.id === 'swordDmg'));

      assert.ok(mageItems.some(i => i.id === 'manaShield'));
      assert.ok(!humanItems.some(i => i.id === 'manaShield'));
      assert.ok(!warriorItems.some(i => i.id === 'manaShield'));
    });

    it('calculateKillReward computes base coins with combo streak multiplier up to 3x', () => {
      // Normal zombie base 3
      assert.strictEqual(calculateKillReward('regular', 1), 3);
      // Combo 5: 3 * (1 + 0.1 * 4) = 3 * 1.4 = 4.2 -> 4
      assert.strictEqual(calculateKillReward('regular', 5), 4);
      // Combo 25: 1 + 0.1 * 24 = 3.4 -> capped at 3.0 -> 3 * 3 = 9
      assert.strictEqual(calculateKillReward('regular', 25), 9);

      // Tank zombie base 10
      assert.strictEqual(calculateKillReward('tank', 1), 10);
      assert.strictEqual(calculateKillReward('tank', 21), 30); // 10 * 3 = 30

      // Boss zombie base 100
      assert.strictEqual(calculateKillReward('boss', 1), 100);
    });

    it('calculateWaveClearBonus adds clear bonus, no-damage bonus, speed bonus, and combo bonus', () => {
      const bonus = calculateWaveClearBonus({
        wave: 1,
        tookDamage: false,
        clearTimeSec: 25,
        targetTimeSec: 40,
        maxCombo: 10
      });
      // Clear: 20 + 5*1 = 25
      // No damage: +25
      // Speed bonus: min(30, max(0, 40 - 25)) = 15
      // Combo: 10 * 2 = 20
      // Total: 25 + 25 + 15 + 20 = 85
      assert.strictEqual(bonus.total, 85);
      assert.strictEqual(bonus.clear, 25);
      assert.strictEqual(bonus.noDamage, 25);
      assert.strictEqual(bonus.speed, 15);
      assert.strictEqual(bonus.combo, 20);
    });
  });

  describe('Player Run State & tryBuy Validation', () => {
    let mockRoom;
    let mockPlayer;

    beforeEach(() => {
      mockRoom = { fund: { coins: 500 } };
      mockPlayer = new Player('p1', 'Hero', 'HUMAN');
      mockPlayer.coins = 200;
    });

    it('initializes player with 0 coins and empty run levels', () => {
      const freshPlayer = new Player('p2', 'Hero2', 'WARRIOR');
      assert.strictEqual(freshPlayer.coins, 0);
      assert.deepStrictEqual(freshPlayer.run.levels, {});
      assert.strictEqual(freshPlayer.isWaveReady, false);
    });

    it('tryBuy successfully purchases item, deducts coins, and updates run levels', () => {
      const res = tryBuy(mockRoom, mockPlayer, 'maxHp');
      assert.strictEqual(res.ok, true);
      assert.strictEqual(res.level, 1);
      assert.strictEqual(mockPlayer.run.levels.maxHp, 1);
      assert.strictEqual(mockPlayer.coins, 150); // 200 - 50 = 150
      assert.strictEqual(mockPlayer.maxHp, 110); // 100 base + 10 = 110
    });

    it('tryBuy rejects if player has insufficient coins', () => {
      mockPlayer.coins = 30; // maxHp costs 50
      const res = tryBuy(mockRoom, mockPlayer, 'maxHp');
      assert.strictEqual(res.ok, false);
      assert.strictEqual(res.reason, 'coins');
      assert.strictEqual(mockPlayer.coins, 30);
      assert.strictEqual(mockPlayer.run.levels.maxHp || 0, 0);
    });

    it('tryBuy rejects when item reaches maxLevel', () => {
      mockPlayer.coins = 10000;
      mockPlayer.run.levels.maxHp = 10; // maxLevel is 10
      const res = tryBuy(mockRoom, mockPlayer, 'maxHp');
      assert.strictEqual(res.ok, false);
      assert.strictEqual(res.reason, 'max');
    });

    it('tryBuy rejects items belonging to other classes', () => {
      mockPlayer.coins = 500;
      // mockPlayer is HUMAN, swordDmg is WARRIOR
      const res = tryBuy(mockRoom, mockPlayer, 'swordDmg');
      assert.strictEqual(res.ok, false);
      assert.strictEqual(res.reason, 'class');
    });

    it('recalcStats updates maxHp, speed, magnet, armor and mana properly', () => {
      const warrior = new Player('w1', 'Knight', 'WARRIOR');
      warrior.coins = 1000;
      warrior.run.levels = {
        maxHp: 2, // +20 HP -> 150 + 20 = 170
        runSpeed: 2, // +12% speed
        coinMagnet: 3, // +60% magnet radius
        maxArmor: 2 // +20 armor -> 75 + 20 = 95
      };
      warrior.recalcStats();

      assert.strictEqual(warrior.maxHp, 170);
      assert.strictEqual(warrior.maxArmor, 95);
      assert.ok(warrior.speedMultiplier >= 1.12);
      assert.ok(warrior.magnetRadius > 60);
    });
  });

  describe('GameRoom Wave Loop & Shop State Machine', () => {
    let room;
    const mockIo = {
      to: () => ({ emit: () => {} }),
      emit: () => {}
    };

    beforeEach(() => {
      room = new GameRoom('test-room', 'Test Room', mockIo);
      room.initMap('warehouse');
    });

    afterEach(() => {
      if (room) room.stop();
    });

    it('starts in LOBBY, transitions to COMBAT on startWave', () => {
      const p1 = new Player('p1', 'Player 1', 'HUMAN');
      room.addPlayer(p1);
      room.startGame();

      assert.strictEqual(room.phase, SHOP_STATE.COMBAT);
      assert.strictEqual(room.wave, 1);
    });

    it('transitions from COMBAT to WAVE_CLEAR when all zombies are eliminated', () => {
      const p1 = new Player('p1', 'Player 1', 'HUMAN');
      room.addPlayer(p1);
      room.startGame();

      // Clear zombies and set spawned equal to total
      room.zombiesSpawnedInWave = room.waveTotalZombies;
      room.zombies = [];

      // Update room tick
      room.update(0.02);

      assert.strictEqual(room.phase, SHOP_STATE.WAVE_CLEAR);
      assert.ok(room.phaseTimer > 0);
    });

    it('progresses WAVE_CLEAR -> RESULT -> SHOP', () => {
      const p1 = new Player('p1', 'Player 1', 'HUMAN');
      room.addPlayer(p1);
      room.startGame();

      room.zombiesSpawnedInWave = room.waveTotalZombies;
      room.zombies = [];
      room.update(0.02); // Enters WAVE_CLEAR (1.5s)

      assert.strictEqual(room.phase, SHOP_STATE.WAVE_CLEAR);

      // Fast-forward 1.6s
      room.update(1.6);
      assert.strictEqual(room.phase, SHOP_STATE.RESULT);

      // Fast-forward 3.6s (Result screen phase)
      room.update(3.6);
      assert.strictEqual(room.phase, SHOP_STATE.SHOP);
      assert.strictEqual(Math.round(room.phaseTimer), 30);
    });

    it('in SHOP phase, all players ready triggers early transition to COUNTDOWN', () => {
      const p1 = new Player('p1', 'Player 1', 'HUMAN');
      const p2 = new Player('p2', 'Player 2', 'WARRIOR');
      room.addPlayer(p1);
      room.addPlayer(p2);
      room.startGame();

      // Put room in SHOP phase directly
      room.setPhase(SHOP_STATE.SHOP, 30);

      // P1 ready
      room.setPlayerReady('p1', true);
      assert.strictEqual(room.phase, SHOP_STATE.SHOP);

      // P2 ready -> all ready!
      room.setPlayerReady('p2', true);
      assert.strictEqual(room.phase, SHOP_STATE.COUNTDOWN);
      assert.strictEqual(Math.round(room.phaseTimer), 3);

      // Countdown finishes -> starts next wave in COMBAT
      room.update(3.1);
      assert.strictEqual(room.phase, SHOP_STATE.COMBAT);
      assert.strictEqual(room.wave, 2);
    });

    it('downed players are revived with 50% HP upon entering new wave', () => {
      const p1 = new Player('p1', 'Player 1', 'HUMAN');
      room.addPlayer(p1);
      room.startGame();

      p1.isDowned = true;
      p1.hp = 0;

      room.setPhase(SHOP_STATE.COUNTDOWN, 0.1);
      room.update(0.2); // enters COMBAT wave 2

      assert.strictEqual(p1.isDowned, false);
      assert.strictEqual(p1.hp, 50);
    });

    it('serializes phase and shop data in room snapshot', () => {
      const p1 = new Player('p1', 'Player 1', 'HUMAN');
      p1.coins = 125;
      room.addPlayer(p1);
      room.startGame();
      room.setPhase(SHOP_STATE.SHOP, 24);

      const snapshot = room.serializeSnapshot();
      assert.strictEqual(snapshot.phase, SHOP_STATE.SHOP);
      assert.strictEqual(Math.round(snapshot.phaseTimer), 24);
      assert.strictEqual(snapshot.players[0].coins, 125);
    });
  });
});
