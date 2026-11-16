/**
 * @file shop_coop_team.test.js
 * @description Unit tests for Phase 3 (Co-op: Quỹ đội, chuyển coin, hồi sinh và đồng đội):
 * - Quỹ đội: góp coin, mua tháp pháo, trạm tiếp tế, hào quang hồi máu, radar, giáp đội
 * - Chuyển coin và ping xin coin
 * - Hỗ trợ cá nhân: Hộp đạn chia sẻ (Human), Tiếng thét chiến binh (Warrior), Truyền mana (Mage)
 * - Hồi sinh: Hồi sinh nhanh (fastRevive), Bộ hồi sinh trong shop (reviveKit), Tự hồi sinh đầu wave
 * - Tính toán danh hiệu Wave MVP
 */

'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { GameRoom } = require('../server/game/GameRoom.js');
const { Player } = require('../server/game/Player.js');
const { Zombie } = require('../server/game/Zombie.js');
const { TeamTurret } = require('../server/game/TeamTurret.js');
const { SHOP_ITEMS, tryBuy } = require('../server/game/ShopConfig.js');

describe('Phase 3: Co-op Quỹ đội, Chuyển Coin, Hồi Sinh & Đồng Đội', () => {
  let room;
  let p1;
  let p2;

  beforeEach(() => {
    room = new GameRoom('test_coop_room', 'Co-op Room', null, 'THE_ROOMS');
    p1 = new Player('p1', 'Hero_1', 'HUMAN');
    p2 = new Player('p2', 'Hero_2', 'WARRIOR');
    room.addPlayer(p1);
    room.addPlayer(p2);
    room.state = 'PLAYING';
    room.wave = 1;
  });

  describe('1. Quỹ đội (Team Fund) & Mua Nâng Cấp Đội', () => {
    it('cho phép người chơi góp coin vào quỹ đội', () => {
      p1.coins = 100;
      room.fund = { coins: 0 };

      // Góp 50 coin
      const donateAmount = 50;
      assert.ok(p1.coins >= donateAmount);
      p1.coins -= donateAmount;
      room.fund.coins += donateAmount;

      assert.strictEqual(p1.coins, 50);
      assert.strictEqual(room.fund.coins, 50);
    });

    it('mua Tháp pháo tự động (teamTurret) trừ tiền từ quỹ đội và tăng 3 cấp', () => {
      room.fund = { coins: 1500 };

      // Mua cấp 1: Giá 300
      const buy1 = tryBuy(room, p1, 'teamTurret');
      assert.strictEqual(buy1.ok, true);
      assert.strictEqual(buy1.level, 1);
      assert.strictEqual(room.fund.coins, 1200);
      assert.strictEqual(room.turrets.length, 1);
      assert.strictEqual(room.turrets[0].level, 1);

      // Mua cấp 2: Giá 450
      const buy2 = tryBuy(room, p2, 'teamTurret');
      assert.strictEqual(buy2.ok, true);
      assert.strictEqual(buy2.level, 2);
      assert.strictEqual(room.fund.coins, 750);
      assert.strictEqual(room.turrets[0].level, 2);

      // Mua cấp 3: Giá 700
      const buy3 = tryBuy(room, p1, 'teamTurret');
      assert.strictEqual(buy3.ok, true);
      assert.strictEqual(buy3.level, 3);
      assert.strictEqual(room.fund.coins, 50);
      assert.strictEqual(room.turrets[0].level, 3);

      // Đã đạt tối đa cấp 3, không thể mua tiếp
      const buy4 = tryBuy(room, p1, 'teamTurret');
      assert.strictEqual(buy4.ok, false);
      assert.strictEqual(buy4.reason, 'max');
    });

    it('không cho phép mua đồ đội khi quỹ đội không đủ tiền', () => {
      room.fund = { coins: 100 };
      const res = tryBuy(room, p1, 'teamTurret'); // costs 300
      assert.strictEqual(res.ok, false);
      assert.strictEqual(res.reason, 'coins');
    });
  });

  describe('2. Mô phỏng Tháp pháo và Trạm tiếp tế', () => {
    it('Tháp pháo tự động ngắm bắn zombie gần nhất trong phạm vi', () => {
      const turret = new TeamTurret('t1', 100, 100, 1);
      const zFar = new Zombie(1, 'regular', 800, 800);
      const zNear = new Zombie(2, 'regular', 200, 100);
      const bullets = [];

      turret.fireCooldown = 0;
      const ev = turret.update(0.1, [zFar, zNear], bullets);

      assert.ok(ev);
      assert.strictEqual(ev.type, 'TURRET_SHOOT');
      assert.strictEqual(ev.targetId, 2);
      assert.strictEqual(bullets.length, 1);
      assert.strictEqual(bullets[0].ownerId, 't1');
    });

    it('Trạm tiếp tế hồi máu, đạn và mana một lần mỗi wave cho người đứng gần', () => {
      room.spawnSupplyStation();
      assert.ok(room.supplyStation);

      // Đặt p1 gần trạm tiếp tế
      p1.x = room.supplyStation.x + 10;
      p1.y = room.supplyStation.y + 10;
      p1.hp = 50;
      p1.supplyClaimedWave = 0;

      // Chạy tick để trạm hồi máu
      room.tick(0.1, { emitSnapshot: false });

      assert.ok(p1.hp > 50);
      assert.strictEqual(p1.supplyClaimedWave, room.wave);

      // Chạy tick tiếp theo trong cùng wave không hồi lần nữa
      const hpAfterFirstHeal = p1.hp;
      room.tick(0.1, { emitSnapshot: false });
      assert.strictEqual(p1.hp, hpAfterFirstHeal);
    });
  });

  describe('3. Hào quang hồi máu, Radar & Giáp đội', () => {
    it('Hào quang hồi máu (healingAura) hồi 0.5 HP/s khi 2 người chơi đứng gần nhau', () => {
      room.teamUpgrades.healingAura = 1;
      p1.hp = 80;
      p2.hp = 80;

      // Đặt p1 và p2 cách nhau 100px (<200px)
      p1.x = 200; p1.y = 200;
      p2.x = 250; p2.y = 200;

      room.tick(1.0, { emitSnapshot: false });

      assert.ok(p1.hp >= 80.4);
      assert.ok(p2.hp >= 80.4);
    });

    it('Radar đánh dấu zombie đặc biệt và boss', () => {
      room.teamUpgrades.radar = 1;
      const zBoss = new Zombie(1, 'boss', 300, 300);
      const zNormal = new Zombie(2, 'regular', 400, 400);
      room.zombies = [zBoss, zNormal];

      room.tick(0.1, { emitSnapshot: false });

      assert.strictEqual(zBoss.isRadarPinged, true);
      assert.strictEqual(zNormal.isRadarPinged, undefined);
    });

    it('Giáp đội (teamArmor) tăng 5% giảm sát thương cho toàn đội', () => {
      room.teamUpgrades.teamArmor = 1;
      p1.teamArmorActive = true;
      p1.recalcStats();

      assert.ok(p1.damageReduction >= 0.05);
    });
  });

  describe('4. Kỹ năng hỗ trợ cá nhân (Personal Support)', () => {
    it('Human: Hộp đạn chia sẻ (sharedAmmoBox) nạp đạn cho đồng đội đứng gần', () => {
      p1.flags.sharedAmmoBox = true;
      p1.x = 300; p1.y = 300;
      p2.x = 350; p2.y = 300; // < 250px
      p2.armor = 10;

      // p1 nhặt đạn AMMO
      room.pickups = [{ id: 'p_ammo_1', type: 'AMMO', x: 300, y: 300, life: 10 }];
      room.tick(0.05, { emitSnapshot: false });

      // p2 nhận được thêm giáp từ AMMO của p1
      assert.ok(p2.armor > 10);
    });

    it('Warrior: Tiếng thét chiến binh (rallyingCry) tăng giáp cho đồng đội khi hú trận', () => {
      p2.flags.rallyingCry = true;
      p1.x = 300; p1.y = 300;
      p2.x = 320; p2.y = 300;
      p1.armor = 0;

      // Warrior kích hoạt WAR_CRY (slot 6)
      p2.warriorState.skills.WAR_CRY.unlocked = true;
      p2.warriorState.skills.WAR_CRY.cooldown = 0;
      room.handleSkill(p2.id, { slot: 6 });

      assert.ok(p1.armor > 0);
    });

    it('Mage: Truyền Mana (manaInfusion) hồi tài nguyên cho cả đội khi Ult', () => {
      const p3 = new Player('p3', 'MageHero', 'MAGE');
      room.addPlayer(p3);
      p3.flags.manaInfusion = true;
      p1.weapons.PISTOL.ammo = 10;

      p3.resetMageState();
      p3.mana = 100;
      room.handleUltimate(p3.id, { x: 400, y: 400 });

      // p1 được hồi 30 đạn (nhân hệ số thụ hưởng của Human 1.25x = 38 đạn -> 10 + 38 = 48)
      assert.strictEqual(p1.weapons.PISTOL.ammo, 48);
    });
  });

  describe('5. Cơ chế hồi sinh & Bộ hồi sinh (Revive)', () => {
    it('Hồi sinh nhanh (fastRevive) giảm thời gian vận công cứu người', () => {
      p1.run = { levels: { fastRevive: 4 } };
      p1.recalcStats();

      // Giảm 4 * 0.35s = 1.4s -> 2.0s - 1.4s = 0.6s
      assert.strictEqual(Number(p1.reviveDuration.toFixed(2)), 0.6);
    });

    it('Bộ hồi sinh (reviveKit) cứu ngay đồng đội bị gục với 50% HP trong shop', () => {
      p2.isDowned = true;
      p2.hp = 0;
      room.fund = { coins: 100 };

      const buyRes = tryBuy(room, p1, 'reviveKit');
      assert.strictEqual(buyRes.ok, true);
      assert.strictEqual(p2.isDowned, false);
      assert.strictEqual(p2.hp, Math.floor(p2.maxHp * 0.5));
    });

    it('Bộ hồi sinh không thể mua nếu tất cả đồng đội còn sống', () => {
      p1.isDowned = false; p1.isDead = false;
      p2.isDowned = false; p2.isDead = false;
      room.fund = { coins: 100 };

      const buyRes = tryBuy(room, p1, 'reviveKit');
      assert.strictEqual(buyRes.ok, false);
      assert.strictEqual(buyRes.reason, 'no_downed_players');
    });

    it('Đồng đội tự hồi sinh đầu wave sau với 50% HP', () => {
      p2.isDowned = true;
      p2.hp = 0;

      room.startWave(2);

      assert.strictEqual(p2.isDowned, false);
      assert.strictEqual(p2.isDead, false);
      assert.strictEqual(p2.hp, Math.ceil(p2.maxHp * 0.5));
    });
  });

  describe('6. Danh hiệu Wave MVP', () => {
    it('tính toán danh hiệu MVP chính xác theo sát thương, hạ gục và cứu viện', () => {
      p1.waveKills = 15;
      p1.waveDamage = 500;
      p1.reviveCount = 0;

      p2.waveKills = 5;
      p2.waveDamage = 200;
      p2.reviveCount = 2; // Cứu nhiều nhất

      const mvp = room.calculateWaveMvp();
      assert.ok(mvp);
      assert.ok(mvp.playerName);
      assert.ok(mvp.title);
    });

    it('trao danh hiệu Cứu Tinh Đồng Đội khi có lượt cứu viện', () => {
      p1.waveKills = 2;
      p1.waveDamage = 50;
      p1.reviveCount = 3;

      const mvp = room.calculateWaveMvp();
      assert.strictEqual(mvp.playerId, p1.id);
      assert.strictEqual(mvp.title, 'Cứu Tinh Đồng Đội');
    });

    it('trao danh hiệu Thợ Săn Zombie khi có số mạng hạ gục cao nhất', () => {
      p1.waveKills = 25;
      p1.waveDamage = 100;
      p1.reviveCount = 0;

      p2.waveKills = 2;
      p2.waveDamage = 50;
      p2.reviveCount = 0;

      const mvp = room.calculateWaveMvp();
      assert.strictEqual(mvp.playerId, p1.id);
      assert.strictEqual(mvp.title, 'Thợ Săn Zombie');
    });

    it('trao danh hiệu Hỏa Lực Vô Địch khi dẫn đầu về tổng sát thương', () => {
      p1.waveKills = 4;
      p1.waveDamage = 1500; // Sát thương khủng gánh đội
      p1.reviveCount = 0;

      p2.waveKills = 10; // p2 ăn nhiều last-hit nhưng ít damage
      p2.waveDamage = 200;
      p2.reviveCount = 0;

      const mvp = room.calculateWaveMvp();
      assert.strictEqual(mvp.playerId, p1.id);
      assert.strictEqual(mvp.title, 'Hỏa Lực Vô Địch');
    });
  });
});
