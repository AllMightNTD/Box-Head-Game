/**
 * @file ShopConfig.js
 * @description Immutable configuration for Upgrade System, Item Catalog, Dynamic Pricing,
 * Class & Map visibility filtering, and server-side buy validation.
 */

'use strict';

/**
 * Game and Shop State Machine states.
 */
const SHOP_STATE = Object.freeze({
  COMBAT: 'COMBAT',
  WAVE_CLEAR: 'WAVE_CLEAR',
  RESULT: 'RESULT',
  SHOP: 'SHOP',
  COUNTDOWN: 'COUNTDOWN'
});

/**
 * Phase Durations (in seconds).
 */
const PHASE_DURATIONS = Object.freeze({
  WAVE_CLEAR: 1.5,
  RESULT: 3.5,
  SHOP: 30.0,
  COUNTDOWN: 3.0
});

/**
 * Complete Item Catalog for Boxhead Co-op Shop.
 */
const SHOP_ITEMS = Object.freeze({
  // ==================== TAB CHUNG (COMMON) ====================
  maxHp: Object.freeze({
    id: 'maxHp',
    tab: 'common',
    name: 'Máu tối đa',
    desc: '+10 HP tối đa',
    baseCost: 50,
    maxLevel: 10,
    minWave: 1,
    stat: lv => 100 + lv * 10,
    onBuy: p => p.recalcStats()
  }),
  runSpeed: Object.freeze({
    id: 'runSpeed',
    tab: 'common',
    name: 'Tốc độ chạy',
    desc: '+6% tốc độ di chuyển',
    baseCost: 80,
    maxLevel: 5,
    minWave: 1,
    stat: lv => 1 + lv * 0.06,
    onBuy: p => p.recalcStats()
  }),
  dmgReduction: Object.freeze({
    id: 'dmgReduction',
    tab: 'common',
    name: 'Kháng sát thương',
    desc: '-4% sát thương nhận',
    baseCost: 90,
    maxLevel: 8,
    minWave: 2,
    stat: lv => lv * 0.04,
    onBuy: p => p.recalcStats()
  }),
  hpRegen: Object.freeze({
    id: 'hpRegen',
    tab: 'common',
    name: 'Tự hồi máu',
    desc: '+0.5 HP/s sau 5s không bị đánh',
    baseCost: 100,
    maxLevel: 5,
    minWave: 2,
    stat: lv => lv * 0.5,
    onBuy: p => p.recalcStats()
  }),
  coinMagnet: Object.freeze({
    id: 'coinMagnet',
    tab: 'common',
    name: 'Nam châm coin',
    desc: '+20% bán kính hút coin',
    baseCost: 40,
    maxLevel: 5,
    minWave: 1,
    stat: lv => 1 + lv * 0.20,
    onBuy: p => p.recalcStats()
  }),
  dashCd: Object.freeze({
    id: 'dashCd',
    tab: 'common',
    name: 'Lướt (Dash)',
    desc: 'Mở khóa Dash / -0.5s hồi chiêu mỗi cấp',
    baseCost: 150,
    maxLevel: 6,
    minWave: 3,
    stat: lv => Math.max(1.0, 4.0 - lv * 0.5),
    onBuy: p => p.recalcStats()
  }),
  flashlightRange: Object.freeze({
    id: 'flashlightRange',
    tab: 'common',
    name: 'Đèn pin: Tầm xa',
    desc: '+10% tầm chiếu sáng',
    baseCost: 60,
    maxLevel: 5,
    minWave: 1,
    stat: lv => 1 + lv * 0.10,
    onBuy: p => p.recalcStats()
  }),
  flashlightAngle: Object.freeze({
    id: 'flashlightAngle',
    tab: 'common',
    name: 'Đèn pin: Góc chiếu',
    desc: '+8° góc chiếu sáng',
    baseCost: 60,
    maxLevel: 4,
    minWave: 1,
    stat: lv => lv * 8,
    onBuy: p => p.recalcStats()
  }),

  // ==================== TAB HUMAN ====================
  pistolDmg: Object.freeze({
    id: 'pistolDmg',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Sát thương Pistol',
    desc: '+12% sát thương Pistol',
    baseCost: 60,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.12,
    onBuy: p => p.recalcStats()
  }),
  pistolFireRate: Object.freeze({
    id: 'pistolFireRate',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Tốc độ bắn Pistol',
    desc: '+8% tốc độ bắn Pistol',
    baseCost: 60,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.08,
    onBuy: p => p.recalcStats()
  }),
  uziDmg: Object.freeze({
    id: 'uziDmg',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Sát thương Uzi',
    desc: '+12% sát thương Uzi',
    baseCost: 78,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.12,
    onBuy: p => p.recalcStats()
  }),
  uziFireRate: Object.freeze({
    id: 'uziFireRate',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Tốc độ bắn Uzi',
    desc: '+8% tốc độ bắn Uzi',
    baseCost: 78,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.08,
    onBuy: p => p.recalcStats()
  }),
  shotgunDmg: Object.freeze({
    id: 'shotgunDmg',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Sát thương Shotgun',
    desc: '+12% sát thương Shotgun',
    baseCost: 90,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.12,
    onBuy: p => p.recalcStats()
  }),
  shotgunFireRate: Object.freeze({
    id: 'shotgunFireRate',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Tốc độ bắn Shotgun',
    desc: '+8% tốc độ bắn Shotgun',
    baseCost: 90,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.08,
    onBuy: p => p.recalcStats()
  }),
  rocketDmg: Object.freeze({
    id: 'rocketDmg',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Sát thương Rocket',
    desc: '+12% sát thương Rocket',
    baseCost: 132,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.12,
    onBuy: p => p.recalcStats()
  }),
  railgunDmg: Object.freeze({
    id: 'railgunDmg',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Sát thương Railgun',
    desc: '+12% sát thương Railgun',
    baseCost: 180,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.12,
    onBuy: p => p.recalcStats()
  }),
  ammoCapacity: Object.freeze({
    id: 'ammoCapacity',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Túi đạn dự trữ',
    desc: '+20% đạn mang theo',
    baseCost: 70,
    maxLevel: 5,
    stat: lv => 1 + lv * 0.20,
    onBuy: p => p.recalcStats()
  }),
  swapSpeed: Object.freeze({
    id: 'swapSpeed',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Đổi súng nhanh',
    desc: '-10% thời gian rút súng',
    baseCost: 50,
    maxLevel: 5,
    stat: lv => 1 - lv * 0.10,
    onBuy: p => p.recalcStats()
  }),
  sniperLongRange: Object.freeze({
    id: 'sniperLongRange',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Xạ thủ tầm xa',
    desc: '+6% sát thương mục tiêu ở xa (>300px)',
    baseCost: 90,
    maxLevel: 5,
    stat: lv => 1 + lv * 0.06,
    onBuy: p => p.recalcStats()
  }),
  barricadeHp: Object.freeze({
    id: 'barricadeHp',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Tường gỗ: Độ bền',
    desc: '+25% máu tường gỗ',
    baseCost: 70,
    maxLevel: 5,
    stat: lv => 1 + lv * 0.25,
    onBuy: p => p.recalcStats()
  }),
  barrelDmg: Object.freeze({
    id: 'barrelDmg',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Thùng nổ: Sát thương',
    desc: '+15% sát thương và bán kính nổ',
    baseCost: 90,
    maxLevel: 5,
    stat: lv => 1 + lv * 0.15,
    onBuy: p => p.recalcStats()
  }),
  grenadeRadius: Object.freeze({
    id: 'grenadeRadius',
    tab: 'class',
    classes: ['HUMAN'],
    name: 'Lựu đạn: Bán kính',
    desc: '+10% bán kính nổ lựu đạn',
    baseCost: 90,
    maxLevel: 5,
    stat: lv => 1 + lv * 0.10,
    onBuy: p => p.recalcStats()
  }),

  // ==================== TAB WARRIOR ====================
  swordDmg: Object.freeze({
    id: 'swordDmg',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Sát thương kiếm',
    desc: '+12% sát thương chém',
    baseCost: 60,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.12,
    onBuy: p => p.recalcStats()
  }),
  swordSpeed: Object.freeze({
    id: 'swordSpeed',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Tốc độ chém',
    desc: '+8% tốc độ ra đòn',
    baseCost: 70,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.08,
    onBuy: p => p.recalcStats()
  }),
  swordRange: Object.freeze({
    id: 'swordRange',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Tầm chém',
    desc: '+6% tầm quét vũ khí',
    baseCost: 80,
    maxLevel: 6,
    stat: lv => 1 + lv * 0.06,
    onBuy: p => p.recalcStats()
  }),
  maxArmor: Object.freeze({
    id: 'maxArmor',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Giáp tối đa',
    desc: '+10 giáp tối đa',
    baseCost: 70,
    maxLevel: 8,
    stat: lv => 75 + lv * 10,
    onBuy: p => p.recalcStats()
  }),
  armorRegen: Object.freeze({
    id: 'armorRegen',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Tái tạo giáp',
    desc: '+2 giáp/s sau 4s không bị đánh',
    baseCost: 100,
    maxLevel: 5,
    stat: lv => lv * 2.0,
    onBuy: p => p.recalcStats()
  }),
  lifesteal: Object.freeze({
    id: 'lifesteal',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Hút máu',
    desc: '+2% sát thương cận chiến thành HP',
    baseCost: 110,
    maxLevel: 6,
    stat: lv => lv * 0.02,
    onBuy: p => p.recalcStats()
  }),
  thorns: Object.freeze({
    id: 'thorns',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Giáp gai',
    desc: 'Phản 10% sát thương cận chiến',
    baseCost: 100,
    maxLevel: 5,
    stat: lv => lv * 0.10,
    onBuy: p => p.recalcStats()
  }),
  shieldBlock: Object.freeze({
    id: 'shieldBlock',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Độ bền khiên',
    desc: '+15% giảm sát thương khi đỡ / vào thế thủ',
    baseCost: 90,
    maxLevel: 6,
    stat: lv => lv * 0.15,
    onBuy: p => p.recalcStats()
  }),
  parryWindow: Object.freeze({
    id: 'parryWindow',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Đỡ đòn chuẩn (Parry)',
    desc: '+0.05s cửa sổ phản đòn Counter Shield',
    baseCost: 120,
    maxLevel: 4,
    stat: lv => lv * 0.05,
    onBuy: p => p.recalcStats()
  }),
  taunt: Object.freeze({
    id: 'taunt',
    tab: 'class',
    classes: ['WARRIOR'],
    name: 'Khiêu khích',
    desc: 'Zombie quanh bạn đổi mục tiêu sang bạn 3s (hồi 20s)',
    baseCost: 250,
    maxLevel: 1,
    stat: lv => (lv > 0 ? 1 : 0),
    onBuy: (p, lv, room) => {
      p.recalcStats();
      if (room && Array.isArray(room.zombies)) {
        for (const z of room.zombies) {
          if (!z || z.isDead) continue;
          if (Math.hypot(z.x - p.x, z.y - p.y) <= 360) {
            z.applyTaunt(p.id, 3.0);
          }
        }
      }
    }
  }),

  // ==================== TAB MAGE ====================
  maxMana: Object.freeze({
    id: 'maxMana',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Mana tối đa',
    desc: '+10 Mana tối đa',
    baseCost: 50,
    maxLevel: 10,
    stat: lv => 100 + lv * 10,
    onBuy: p => p.recalcStats()
  }),
  manaRegen: Object.freeze({
    id: 'manaRegen',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Hồi Mana',
    desc: '+0.5 Mana/s',
    baseCost: 80,
    maxLevel: 8,
    stat: lv => 5.0 + lv * 0.5,
    onBuy: p => p.recalcStats()
  }),
  manaSave: Object.freeze({
    id: 'manaSave',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Tiết kiệm Mana',
    desc: '-5% tiêu hao mana cho phép',
    baseCost: 90,
    maxLevel: 6,
    stat: lv => lv * 0.05,
    onBuy: p => p.recalcStats()
  }),
  manaOnKill: Object.freeze({
    id: 'manaOnKill',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Mana khi kill',
    desc: '+2 Mana mỗi zombie bị tiêu diệt',
    baseCost: 70,
    maxLevel: 5,
    stat: lv => lv * 2,
    onBuy: p => p.recalcStats()
  }),
  spellDmg: Object.freeze({
    id: 'spellDmg',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Sát thương phép',
    desc: '+12% sát thương phép thuật',
    baseCost: 60,
    maxLevel: 8,
    stat: lv => 1 + lv * 0.12,
    onBuy: p => p.recalcStats()
  }),
  spellCd: Object.freeze({
    id: 'spellCd',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Hồi chiêu phép',
    desc: '-6% thời gian hồi chiêu phép',
    baseCost: 80,
    maxLevel: 8,
    stat: lv => lv * 0.06,
    onBuy: p => p.recalcStats()
  }),
  spellAoe: Object.freeze({
    id: 'spellAoe',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Bán kính phép',
    desc: '+8% phạm vi ảnh hưởng (AoE)',
    baseCost: 80,
    maxLevel: 6,
    stat: lv => 1 + lv * 0.08,
    onBuy: p => p.recalcStats()
  }),
  manaShield: Object.freeze({
    id: 'manaShield',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Khiên Mana',
    desc: '30% sát thương nhận trừ vào Mana trước',
    baseCost: 250,
    maxLevel: 1,
    stat: lv => (lv > 0 ? 0.30 : 0.0),
    onBuy: p => {
      p.flags.manaShield = true;
      p.recalcStats();
    }
  }),
  manaShieldEff: Object.freeze({
    id: 'manaShieldEff',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Khiên Mana: Hiệu quả',
    desc: '+5% tỷ lệ sát thương trừ vào Mana',
    baseCost: 100,
    maxLevel: 4,
    stat: lv => 0.30 + lv * 0.05,
    onBuy: p => p.recalcStats()
  }),
  blinkCd: Object.freeze({
    id: 'blinkCd',
    tab: 'class',
    classes: ['MAGE'],
    name: 'Dịch chuyển: Hồi chiêu',
    desc: '-0.5s hồi chiêu Blink (Tối thiểu 1.0s)',
    baseCost: 150,
    maxLevel: 6,
    stat: lv => Math.max(1.0, 4.0 - lv * 0.5),
    onBuy: p => p.recalcStats()
  }),

  // ==================== TAB ULT ====================
  ultChargeRate: Object.freeze({
    id: 'ultChargeRate',
    tab: 'ult',
    name: 'Nạp Ult nhanh',
    desc: '+10% tốc độ tích lũy Ult',
    baseCost: 120,
    maxLevel: 6,
    stat: lv => 1 + lv * 0.10,
    onBuy: p => p.recalcStats()
  }),
  ultStartWave: Object.freeze({
    id: 'ultStartWave',
    tab: 'ult',
    name: 'Khởi đầu wave có sẵn Ult',
    desc: '+10% thanh Ult đầu mỗi wave',
    baseCost: 100,
    maxLevel: 5,
    stat: lv => lv * 0.10,
    onBuy: p => p.recalcStats()
  }),
  humanUltDuration: Object.freeze({
    id: 'humanUltDuration',
    tab: 'ult',
    classes: ['HUMAN'],
    name: 'Chiến thuật: Thời lượng Drone',
    desc: '+1s thời lượng Tactical Drone & Aura',
    baseCost: 150,
    maxLevel: 5,
    stat: lv => 8.0 + lv * 1.0,
    onBuy: p => p.recalcStats()
  }),
  humanUltDroneDmg: Object.freeze({
    id: 'humanUltDroneDmg',
    tab: 'ult',
    classes: ['HUMAN'],
    name: 'Chiến thuật: Uy lực Drone',
    desc: '+15% sát thương đạn Tactical Drone',
    baseCost: 120,
    maxLevel: 5,
    stat: lv => 1 + lv * 0.15,
    onBuy: p => p.recalcStats()
  }),
  warriorUltDuration: Object.freeze({
    id: 'warriorUltDuration',
    tab: 'ult',
    classes: ['WARRIOR'],
    name: 'Chiến thần: Thời lượng Avatar',
    desc: '+1.5s thời lượng Hóa Thân Chiến Thần',
    baseCost: 150,
    maxLevel: 5,
    stat: lv => 10.0 + lv * 1.5,
    onBuy: p => p.recalcStats()
  }),
  warriorUltSize: Object.freeze({
    id: 'warriorUltSize',
    tab: 'ult',
    classes: ['WARRIOR'],
    name: 'Chiến thần: Uy lực Avatar',
    desc: '+8% sát thương và kích thước quét kiếm',
    baseCost: 130,
    maxLevel: 5,
    stat: lv => 1 + lv * 0.08,
    onBuy: p => p.recalcStats()
  }),
  mageUltDmg: Object.freeze({
    id: 'mageUltDmg',
    tab: 'ult',
    classes: ['MAGE'],
    name: 'Thiên thạch: Sát thương',
    desc: '+12% sát thương mỗi quả thiên thạch',
    baseCost: 140,
    maxLevel: 5,
    stat: lv => 1 + lv * 0.12,
    onBuy: p => p.recalcStats()
  }),
  mageUltRadius: Object.freeze({
    id: 'mageUltRadius',
    tab: 'ult',
    classes: ['MAGE'],
    name: 'Thiên thạch: Bán kính nổ',
    desc: '+8% bán kính vụ nổ thiên thạch',
    baseCost: 120,
    maxLevel: 5,
    stat: lv => 1 + lv * 0.08,
    onBuy: p => p.recalcStats()
  }),

  // ==================== TAB CONSUMABLES (DÙNG 1 LẦN) ====================
  medkitSmall: Object.freeze({
    id: 'medkitSmall',
    tab: 'consumable',
    name: 'Bình máu nhỏ',
    desc: '+30 HP ngay lập tức',
    baseCost: 30,
    fixedPrice: true,
    maxPerWave: 3,
    onBuy: p => p.heal(30)
  }),
  medkitFull: Object.freeze({
    id: 'medkitFull',
    tab: 'consumable',
    name: 'Hồi đầy máu',
    desc: 'Hồi 100% HP ngay lập tức',
    baseCost: 80,
    fixedPrice: true,
    maxPerWave: 1,
    onBuy: p => p.heal(p.maxHp)
  }),
  tempArmor: Object.freeze({
    id: 'tempArmor',
    tab: 'consumable',
    name: 'Giáp tạm thời',
    desc: '+50 khiên hấp thụ trong wave này',
    baseCost: 60,
    fixedPrice: true,
    maxPerWave: 1,
    onBuy: p => {
      p.tempArmor = (p.tempArmor || 0) + 50;
    }
  }),
  adrenaline: Object.freeze({
    id: 'adrenaline',
    tab: 'consumable',
    name: 'Adrenaline',
    desc: '+30% tốc độ tấn công trong 30 giây',
    baseCost: 70,
    fixedPrice: true,
    maxPerWave: 2,
    onBuy: p => {
      p.adrenalineTimer = 30.0;
    }
  }),
  ultToken: Object.freeze({
    id: 'ultToken',
    tab: 'consumable',
    name: 'Thẻ nạp Ult',
    desc: '+25% nạp thanh Ultimate ngay lập tức',
    baseCost: 90,
    fixedPrice: true,
    maxPerWave: 2,
    onBuy: p => {
      if (p.character !== 'MAGE') {
        p.addUltCharge(p.ultMaxCharge * 0.25);
      } else {
        p.restoreMana(p.maxMana * 0.5);
      }
    }
  }),
  airstrike: Object.freeze({
    id: 'airstrike',
    tab: 'consumable',
    name: 'Không kích',
    desc: 'Quét sạch mọi zombie thường trên màn hình',
    baseCost: 250,
    fixedPrice: true,
    minWave: 5,
    maxPerWave: 1,
    onBuy: (p, lv, room) => {
      if (room && typeof room.triggerAirstrike === 'function') {
        room.triggerAirstrike(p);
      }
    }
  }),

  // ==================== TAB ĐỒNG ĐỘI (TEAM & CO-OP) ====================
  teamTurret: Object.freeze({
    id: 'teamTurret',
    tab: 'team',
    scope: 'team',
    name: 'Tháp pháo tự động',
    desc: 'Đặt tháp pháo tự động phòng thủ (3 cấp)',
    costs: [300, 450, 700],
    maxLevel: 3,
    onBuy: (p, lv, room) => {
      if (room && typeof room.spawnTurret === 'function') {
        room.spawnTurret(lv);
      }
    }
  }),
  supplyStation: Object.freeze({
    id: 'supplyStation',
    tab: 'team',
    scope: 'team',
    name: 'Trạm tiếp tế',
    desc: 'Mỗi wave hồi đạn, mana và 20% HP cho người đứng gần',
    baseCost: 250,
    maxLevel: 1,
    onBuy: (p, lv, room) => {
      if (room && typeof room.spawnSupplyStation === 'function') {
        room.spawnSupplyStation();
      }
    }
  }),
  healingAura: Object.freeze({
    id: 'healingAura',
    tab: 'team',
    scope: 'team',
    name: 'Hào quang hồi máu',
    desc: 'Đồng đội đứng gần nhau (<5m / 200px) hồi 0.5 HP/s',
    baseCost: 200,
    maxLevel: 1,
    stat: lv => lv * 0.5,
    onBuy: (p, lv, room) => {
      if (room) {
        room.teamUpgrades = room.teamUpgrades || {};
        room.teamUpgrades.healingAura = lv;
      }
    }
  }),
  radar: Object.freeze({
    id: 'radar',
    tab: 'team',
    scope: 'team',
    name: 'Radar',
    desc: 'Ping và làm nổi bật boss cùng zombie đặc biệt cho cả đội',
    baseCost: 100,
    maxLevel: 1,
    onBuy: (p, lv, room) => {
      if (room) {
        room.teamUpgrades = room.teamUpgrades || {};
        room.teamUpgrades.radar = lv;
      }
    }
  }),
  teamArmor: Object.freeze({
    id: 'teamArmor',
    tab: 'team',
    scope: 'team',
    name: 'Giáp đội',
    desc: '+5% giảm sát thương nhận vào cho toàn đội',
    baseCost: 180,
    maxLevel: 1,
    stat: lv => lv * 0.05,
    onBuy: (p, lv, room) => {
      if (room) {
        room.teamUpgrades = room.teamUpgrades || {};
        room.teamUpgrades.teamArmor = lv;
        if (room.players) {
          for (const pl of room.players.values()) {
            pl.teamArmorActive = true;
            if (typeof pl.recalcStats === 'function') pl.recalcStats();
          }
        }
      }
    }
  }),
  sharedAmmoBox: Object.freeze({
    id: 'sharedAmmoBox',
    tab: 'team',
    classes: ['HUMAN'],
    name: 'Hộp đạn chia sẻ',
    desc: 'Khi nạp/nhặt đạn, đồng đội gần (<250px) được hồi 25% đạn hoặc mana',
    baseCost: 100,
    maxLevel: 1,
    stat: lv => lv * 0.25,
    onBuy: p => {
      p.flags.sharedAmmoBox = true;
      p.recalcStats();
    }
  }),
  rallyingCry: Object.freeze({
    id: 'rallyingCry',
    tab: 'team',
    classes: ['WARRIOR'],
    name: 'Tiếng thét chiến binh',
    desc: 'Khi khiêu khích (War Cry), đồng đội gần nhận +20% giáp trong 5s',
    baseCost: 120,
    maxLevel: 1,
    stat: lv => lv * 0.20,
    onBuy: p => {
      p.flags.rallyingCry = true;
      p.recalcStats();
    }
  }),
  manaInfusion: Object.freeze({
    id: 'manaInfusion',
    tab: 'team',
    classes: ['MAGE'],
    name: 'Truyền Mana',
    desc: 'Kích hoạt Ultimate hồi ngay 30 mana/đạn/giáp cho toàn đội',
    baseCost: 120,
    maxLevel: 1,
    stat: lv => lv * 30,
    onBuy: p => {
      p.flags.manaInfusion = true;
      p.recalcStats();
    }
  }),
  fastRevive: Object.freeze({
    id: 'fastRevive',
    tab: 'team',
    name: 'Hồi sinh nhanh',
    desc: '-0.35s thời gian vận công cứu đồng đội gục ngã (Tối đa 4 cấp)',
    baseCost: 120,
    maxLevel: 4,
    stat: lv => Math.max(0.5, 2.0 - lv * 0.35),
    onBuy: p => p.recalcStats()
  }),
  reviveKit: Object.freeze({
    id: 'reviveKit',
    tab: 'team',
    scope: 'team',
    name: 'Bộ hồi sinh',
    desc: 'Hồi sinh ngay 1 đồng đội đã ngã xuống với 50% HP trong cửa hàng',
    baseCost: 80,
    fixedPrice: true,
    maxPerWave: 4,
    onBuy: (p, lv, room) => {
      if (room && typeof room.reviveDownedTeammate === 'function') {
        room.reviveDownedTeammate(p);
      }
    }
  })
});

/**
 * Computes price for next level.
 * Formula: Math.floor(baseCost * (1.5 ^ lv)) or explicit costs array / fixedPrice.
 */
function costOf(item, lv) {
  if (!item) return 0;
  if (Array.isArray(item.costs) && lv < item.costs.length) {
    return item.costs[lv];
  }
  if (item.fixedPrice) {
    return item.baseCost;
  }
  return Math.floor(item.baseCost * Math.pow(1.5, lv));
}

/**
 * Filter items visible to a player on the current map and wave.
 */
function visibleItems(player, map, currentWave = 1) {
  const pClass = (player.character || player.class || 'HUMAN').toUpperCase();
  const mapId = map ? map.id : null;

  return Object.values(SHOP_ITEMS).filter(item => {
    // Check class restriction
    if (item.classes && !item.classes.includes(pClass)) {
      return false;
    }
    // Check map restriction
    if (item.maps && mapId && !item.maps.includes(mapId)) {
      return false;
    }
    // Check wave requirement
    if (item.minWave && currentWave < item.minWave) {
      return false;
    }
    return true;
  });
}

/**
 * Server-authoritative purchase processor.
 * Client sends only itemId.
 */
function tryBuy(room, player, itemId) {
  const item = SHOP_ITEMS[itemId];
  if (!item) {
    return { ok: false, reason: 'not_found' };
  }

  const pClass = (player.character || player.class || 'HUMAN').toUpperCase();
  if (item.classes && !item.classes.includes(pClass)) {
    return { ok: false, reason: 'class' };
  }

  // Ensure run object
  if (!player.run) {
    player.run = { levels: {}, purchasesThisWave: {} };
  }
  if (!player.run.levels) {
    player.run.levels = {};
  }
  if (!player.run.purchasesThisWave) {
    player.run.purchasesThisWave = {};
  }

  // ReviveKit requires at least one downed or dead teammate in room
  if (itemId === 'reviveKit' && room && room.players) {
    const hasDowned = Array.from(room.players.values()).some(p => p.isDowned || p.isDead);
    if (!hasDowned) {
      return { ok: false, reason: 'no_downed_players' };
    }
  }

  const currentLv = (item.scope === 'team' && room && room.teamUpgrades && room.teamUpgrades[itemId] !== undefined)
    ? room.teamUpgrades[itemId]
    : (player.run.levels[itemId] || 0);

  // Max level check
  if (item.maxLevel && currentLv >= item.maxLevel) {
    return { ok: false, reason: 'max' };
  }

  // Per wave limit check for consumables
  if (item.maxPerWave) {
    const boughtWave = player.run.purchasesThisWave[itemId] || 0;
    if (boughtWave >= item.maxPerWave) {
      return { ok: false, reason: 'limit_wave' };
    }
  }

  const price = costOf(item, currentLv);
  const wallet = item.scope === 'team' && room && room.fund ? room.fund : player;

  if (wallet.coins < price) {
    return { ok: false, reason: 'coins' };
  }

  // Deduct coins & increment
  wallet.coins -= price;
  player.run.levels[itemId] = currentLv + 1;
  if (item.scope === 'team' && room) {
    room.teamUpgrades = room.teamUpgrades || {};
    room.teamUpgrades[itemId] = currentLv + 1;
  }
  player.run.purchasesThisWave[itemId] = (player.run.purchasesThisWave[itemId] || 0) + 1;

  if (typeof item.onBuy === 'function') {
    item.onBuy(player, currentLv + 1, room);
  }

  return {
    ok: true,
    level: currentLv + 1,
    coins: player.coins,
    fund: room && room.fund ? room.fund.coins : 0,
    itemId
  };
}

/**
 * Calculates coin reward for killing a zombie.
 * Combo streak multiplier: 1 + 0.1 * (combo - 1), capped at 3.0x.
 */
function calculateKillReward(zombieType, comboStreak = 1) {
  const baseRewardMap = {
    regular: 3,
    fast: 5,
    tank: 10,
    spitter: 8,
    mutant: 15,
    burned: 8,
    butcher: 25,
    boomer: 12,
    devil: 35,
    boss: 100
  };

  const base = baseRewardMap[zombieType] || 3;
  const streak = Math.max(1, comboStreak || 1);
  const comboMultiplier = Math.min(3.0, 1 + 0.1 * (streak - 1));

  return Math.floor(base * comboMultiplier);
}

/**
 * Calculates end-of-wave coin bonuses.
 */
function calculateWaveClearBonus({ wave = 1, tookDamage = false, clearTimeSec = 30, targetTimeSec = 45, maxCombo = 1 } = {}) {
  const clearBonus = 20 + 5 * wave;
  const noDamageBonus = tookDamage ? 0 : 25;
  const speedBonus = targetTimeSec > clearTimeSec ? Math.min(30, Math.floor(targetTimeSec - clearTimeSec)) : 0;
  const comboBonus = Math.floor((maxCombo || 1) * 2);

  const total = clearBonus + noDamageBonus + speedBonus + comboBonus;

  return {
    clear: clearBonus,
    noDamage: noDamageBonus,
    speed: speedBonus,
    combo: comboBonus,
    total
  };
}

module.exports = {
  SHOP_STATE,
  PHASE_DURATIONS,
  SHOP_ITEMS,
  costOf,
  visibleItems,
  tryBuy,
  calculateKillReward,
  calculateWaveClearBonus
};

