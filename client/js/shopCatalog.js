/**
 * @file shopCatalog.js
 * @description Client-side item catalog and metadata for Boxhead Upgrade & Shop System.
 */

'use strict';

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SHOP_CATALOG = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {

  const ITEM_METADATA = {
    // ==================== TAB CHUNG ====================
    maxHp: {
      id: 'maxHp',
      tab: 'common',
      icon: '❤️',
      name: 'Máu tối đa',
      desc: 'Tăng sinh lực cơ bản giúp chịu đựng lâu hơn.',
      baseCost: 50,
      maxLevel: 10,
      formatStat: (lv) => `${100 + lv * 10} HP`,
      formatDiff: (lv) => `${100 + lv * 10} HP → ${100 + (lv + 1) * 10} HP (+10)`
    },
    runSpeed: {
      id: 'runSpeed',
      tab: 'common',
      icon: '👟',
      name: 'Tốc độ chạy',
      desc: 'Tăng tốc độ di chuyển để né đòn zombie.',
      baseCost: 80,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 6}% tốc độ`,
      formatDiff: (lv) => `+${lv * 6}% → +${(lv + 1) * 6}% (+6%)`
    },
    dmgReduction: {
      id: 'dmgReduction',
      tab: 'common',
      icon: '🛡️',
      name: 'Kháng sát thương',
      desc: 'Giảm sát thương nhận vào từ mọi nguồn.',
      baseCost: 90,
      maxLevel: 8,
      minWave: 2,
      formatStat: (lv) => `-${lv * 4}% sát thương`,
      formatDiff: (lv) => `-${lv * 4}% → -${(lv + 1) * 4}% (-4%)`
    },
    hpRegen: {
      id: 'hpRegen',
      tab: 'common',
      icon: '🧪',
      name: 'Tự hồi máu',
      desc: 'Hồi phục máu mỗi giây khi không bị đánh trong 5s.',
      baseCost: 100,
      maxLevel: 5,
      minWave: 2,
      formatStat: (lv) => `+${(lv * 0.5).toFixed(1)} HP/s`,
      formatDiff: (lv) => `+${(lv * 0.5).toFixed(1)} → +${((lv + 1) * 0.5).toFixed(1)} HP/s`
    },
    coinMagnet: {
      id: 'coinMagnet',
      tab: 'common',
      icon: '🧲',
      name: 'Nam châm coin',
      desc: 'Hút coin và vật phẩm trên sàn từ khoảng cách xa.',
      baseCost: 40,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 20}% tầm hút`,
      formatDiff: (lv) => `+${lv * 20}% → +${(lv + 1) * 20}% (+20%)`
    },
    dashCd: {
      id: 'dashCd',
      tab: 'common',
      icon: '💨',
      name: 'Lướt (Dash / Blink)',
      desc: 'Mở khóa kỹ năng lướt và giảm thời gian hồi chiêu.',
      baseCost: 150,
      maxLevel: 6,
      minWave: 3,
      formatStat: (lv) => lv === 0 ? 'Chưa mở' : `${Math.max(1, 4 - lv * 0.5).toFixed(1)}s hồi`,
      formatDiff: (lv) => lv === 0 ? 'Mở khóa Dash' : `${Math.max(1, 4 - lv * 0.5).toFixed(1)}s → ${Math.max(1, 4 - (lv + 1) * 0.5).toFixed(1)}s`
    },
    flashlightRange: {
      id: 'flashlightRange',
      tab: 'common',
      icon: '🔦',
      name: 'Đèn pin: Tầm xa',
      desc: 'Mở rộng khoảng cách chiếu sáng trong bóng tối.',
      baseCost: 60,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 10}% tầm`,
      formatDiff: (lv) => `+${lv * 10}% → +${(lv + 1) * 10}%`
    },
    flashlightAngle: {
      id: 'flashlightAngle',
      tab: 'common',
      icon: '🔆',
      name: 'Đèn pin: Góc chiếu',
      desc: 'Tăng góc tỏa sáng của đèn pin để quan sát rộng hơn.',
      baseCost: 60,
      maxLevel: 4,
      formatStat: (lv) => `+${lv * 8}°`,
      formatDiff: (lv) => `+${lv * 8}° → +${(lv + 1) * 8}°`
    },

    // ==================== TAB HUMAN ====================
    pistolDmg: {
      id: 'pistolDmg',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '🔫',
      name: 'Sát thương Pistol',
      desc: 'Tăng sát thương cho súng lục khởi đầu.',
      baseCost: 60,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 12}% sát thương`,
      formatDiff: (lv) => `+${lv * 12}% → +${(lv + 1) * 12}% (+12%)`
    },
    pistolFireRate: {
      id: 'pistolFireRate',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '⚡',
      name: 'Tốc độ bắn Pistol',
      desc: 'Tăng tốc độ xả đạn của Pistol.',
      baseCost: 60,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 8}% tốc độ`,
      formatDiff: (lv) => `+${lv * 8}% → +${(lv + 1) * 8}%`
    },
    uziDmg: {
      id: 'uziDmg',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '💥',
      name: 'Sát thương Uzi',
      desc: 'Tăng sát thương cho mỗi phát đạn súng tiểu liên Uzi.',
      baseCost: 78,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 12}% sát thương`,
      formatDiff: (lv) => `+${lv * 12}% → +${(lv + 1) * 12}%`
    },
    uziFireRate: {
      id: 'uziFireRate',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '⚡',
      name: 'Tốc độ bắn Uzi',
      desc: 'Xả đạn Uzi cực nhanh xé toạc đàn zombie.',
      baseCost: 78,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 8}% tốc độ`,
      formatDiff: (lv) => `+${lv * 8}% → +${(lv + 1) * 8}%`
    },
    shotgunDmg: {
      id: 'shotgunDmg',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '💥',
      name: 'Sát thương Shotgun',
      desc: 'Tăng uy lực từng viên đạn ghém Shotgun.',
      baseCost: 90,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 12}% sát thương`,
      formatDiff: (lv) => `+${lv * 12}% → +${(lv + 1) * 12}%`
    },
    shotgunFireRate: {
      id: 'shotgunFireRate',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '⚡',
      name: 'Tốc độ bắn Shotgun',
      desc: 'Tăng tốc độ lên đạn và bắn Shotgun.',
      baseCost: 90,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 8}% tốc độ`,
      formatDiff: (lv) => `+${lv * 8}% → +${(lv + 1) * 8}%`
    },
    rocketDmg: {
      id: 'rocketDmg',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '🚀',
      name: 'Sát thương Rocket',
      desc: 'Tăng sức công phá diện rộng của tên lửa vác vai.',
      baseCost: 132,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 12}% sát thương`,
      formatDiff: (lv) => `+${lv * 12}% → +${(lv + 1) * 12}%`
    },
    railgunDmg: {
      id: 'railgunDmg',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '⚡',
      name: 'Sát thương Railgun',
      desc: 'Tăng uy lực chùm tia xuyên thấu của Railgun.',
      baseCost: 180,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 12}% sát thương`,
      formatDiff: (lv) => `+${lv * 12}% → +${(lv + 1) * 12}%`
    },
    ammoCapacity: {
      id: 'ammoCapacity',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '🎒',
      name: 'Túi đạn dự trữ',
      desc: 'Tăng lượng đạn tối đa mang theo cho tất cả súng.',
      baseCost: 70,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 20}% đạn`,
      formatDiff: (lv) => `+${lv * 20}% → +${(lv + 1) * 20}%`
    },
    swapSpeed: {
      id: 'swapSpeed',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '🔄',
      name: 'Đổi súng nhanh',
      desc: 'Giảm thời gian rút súng và chuyển đổi vũ khí.',
      baseCost: 50,
      maxLevel: 5,
      formatStat: (lv) => `-${lv * 10}% thời gian`,
      formatDiff: (lv) => `-${lv * 10}% → -${(lv + 1) * 10}%`
    },
    sniperLongRange: {
      id: 'sniperLongRange',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '🎯',
      name: 'Xạ thủ tầm xa',
      desc: 'Tăng sát thương lên mục tiêu cách xa hơn 300px.',
      baseCost: 90,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 6}% sát thương`,
      formatDiff: (lv) => `+${lv * 6}% → +${(lv + 1) * 6}%`
    },
    barricadeHp: {
      id: 'barricadeHp',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '🚧',
      name: 'Tường gỗ: Độ bền',
      desc: 'Gia cố máu và độ bền của tường gỗ chặn zombie.',
      baseCost: 70,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 25}% máu`,
      formatDiff: (lv) => `+${lv * 25}% → +${(lv + 1) * 25}%`
    },
    barrelDmg: {
      id: 'barrelDmg',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '🛢️',
      name: 'Thùng nổ: Sát thương',
      desc: 'Tăng uy lực và bán kính nổ lan của thùng xăng.',
      baseCost: 90,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 15}% uy lực`,
      formatDiff: (lv) => `+${lv * 15}% → +${(lv + 1) * 15}%`
    },
    grenadeRadius: {
      id: 'grenadeRadius',
      tab: 'class',
      classes: ['HUMAN'],
      icon: '💣',
      name: 'Lựu đạn: Bán kính',
      desc: 'Mở rộng phạm vi sát thương nổ của lựu đạn.',
      baseCost: 90,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 10}% bán kính`,
      formatDiff: (lv) => `+${lv * 10}% → +${(lv + 1) * 10}%`
    },

    // ==================== TAB WARRIOR ====================
    swordDmg: {
      id: 'swordDmg',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '⚔️',
      name: 'Sát thương kiếm',
      desc: 'Tăng sức mạnh cho các đòn chém cận chiến.',
      baseCost: 60,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 12}% sát thương`,
      formatDiff: (lv) => `+${lv * 12}% → +${(lv + 1) * 12}% (+12%)`
    },
    swordSpeed: {
      id: 'swordSpeed',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '🌪️',
      name: 'Tốc độ chém',
      desc: 'Chém nhanh hơn trong mọi thế đánh.',
      baseCost: 70,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 8}% tốc độ`,
      formatDiff: (lv) => `+${lv * 8}% → +${(lv + 1) * 8}%`
    },
    swordRange: {
      id: 'swordRange',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '📏',
      name: 'Tầm chém',
      desc: 'Tăng phạm vi quét vũ khí cận chiến.',
      baseCost: 80,
      maxLevel: 6,
      formatStat: (lv) => `+${lv * 6}% tầm chém`,
      formatDiff: (lv) => `+${lv * 6}% → +${(lv + 1) * 6}%`
    },
    maxArmor: {
      id: 'maxArmor',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '🛡️',
      name: 'Giáp tối đa',
      desc: 'Tăng giáp hấp thụ sát thương trước khi trừ vào máu.',
      baseCost: 70,
      maxLevel: 8,
      formatStat: (lv) => `${75 + lv * 10} Giáp`,
      formatDiff: (lv) => `${75 + lv * 10} → ${75 + (lv + 1) * 10} Giáp (+10)`
    },
    armorRegen: {
      id: 'armorRegen',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '✨',
      name: 'Tái tạo giáp',
      desc: 'Hồi phục 2 giáp/s sau 4s không nhận sát thương.',
      baseCost: 100,
      maxLevel: 5,
      formatStat: (lv) => `+${(lv * 2.0).toFixed(1)} Giáp/s`,
      formatDiff: (lv) => `+${(lv * 2.0).toFixed(1)} → +${((lv + 1) * 2.0).toFixed(1)} Giáp/s`
    },
    lifesteal: {
      id: 'lifesteal',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '🩸',
      name: 'Hút máu cận chiến',
      desc: 'Hồi phục HP theo phần trăm sát thương chém gây ra.',
      baseCost: 110,
      maxLevel: 6,
      formatStat: (lv) => `+${lv * 2}% hút máu`,
      formatDiff: (lv) => `+${lv * 2}% → +${(lv + 1) * 2}%`
    },
    thorns: {
      id: 'thorns',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '🌵',
      name: 'Giáp gai',
      desc: 'Phản lại sát thương cận chiến khi bị zombie cắn.',
      baseCost: 100,
      maxLevel: 5,
      formatStat: (lv) => `Phản ${lv * 10}%`,
      formatDiff: (lv) => `Phản ${lv * 10}% → ${(lv + 1) * 10}%`
    },
    shieldBlock: {
      id: 'shieldBlock',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '🛡️',
      name: 'Độ bền khiên',
      desc: 'Giảm thêm sát thương nhận vào khi đỡ hoặc ở thế thủ Juggernaut.',
      baseCost: 90,
      maxLevel: 6,
      formatStat: (lv) => `+${lv * 15}% giảm sát thương`,
      formatDiff: (lv) => `+${lv * 15}% → +${(lv + 1) * 15}%`
    },
    parryWindow: {
      id: 'parryWindow',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '⏱️',
      name: 'Đỡ đòn chuẩn (Parry)',
      desc: 'Mở rộng cửa sổ thời gian phản đòn của Counter Shield Bash.',
      baseCost: 120,
      maxLevel: 4,
      formatStat: (lv) => `+${(lv * 0.05).toFixed(2)}s cửa sổ`,
      formatDiff: (lv) => `+${(lv * 0.05).toFixed(2)}s → +${((lv + 1) * 0.05).toFixed(2)}s`
    },
    taunt: {
      id: 'taunt',
      tab: 'class',
      classes: ['WARRIOR'],
      icon: '📢',
      name: 'Khiêu khích',
      desc: 'Zombie quanh bạn đổi mục tiêu sang bạn 3s (hồi 20s).',
      baseCost: 250,
      maxLevel: 1,
      formatStat: (lv) => lv > 0 ? 'Đã mở khóa' : 'Chưa mở',
      formatDiff: () => 'Kích hoạt khiêu khích bán kính 360px'
    },

    // ==================== TAB MAGE ====================
    maxMana: {
      id: 'maxMana',
      tab: 'class',
      classes: ['MAGE'],
      icon: '🔮',
      name: 'Mana tối đa',
      desc: 'Mở rộng nguồn năng lượng phép thuật.',
      baseCost: 50,
      maxLevel: 10,
      formatStat: (lv) => `${100 + lv * 10} Mana`,
      formatDiff: (lv) => `${100 + lv * 10} → ${100 + (lv + 1) * 10} (+10)`
    },
    manaRegen: {
      id: 'manaRegen',
      tab: 'class',
      classes: ['MAGE'],
      icon: '💧',
      name: 'Hồi phục Mana',
      desc: 'Tăng tốc độ tái tạo mana tự nhiên.',
      baseCost: 80,
      maxLevel: 8,
      formatStat: (lv) => `+${(5.0 + lv * 0.5).toFixed(1)} Mana/s`,
      formatDiff: (lv) => `${(5.0 + lv * 0.5).toFixed(1)} → ${(5.0 + (lv + 1) * 0.5).toFixed(1)}/s`
    },
    manaSave: {
      id: 'manaSave',
      tab: 'class',
      classes: ['MAGE'],
      icon: '💡',
      name: 'Tiết kiệm Mana',
      desc: 'Giảm tiêu hao năng lượng mana cho mọi chiêu thức.',
      baseCost: 90,
      maxLevel: 6,
      formatStat: (lv) => `-${lv * 5}% mana`,
      formatDiff: (lv) => `-${lv * 5}% → -${(lv + 1) * 5}%`
    },
    manaOnKill: {
      id: 'manaOnKill',
      tab: 'class',
      classes: ['MAGE'],
      icon: '✨',
      name: 'Mana khi kill',
      desc: 'Hồi phục một lượng mana mỗi khi hạ gục một thây ma.',
      baseCost: 70,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 2} Mana/kill`,
      formatDiff: (lv) => `+${lv * 2} → +${(lv + 1) * 2} Mana/kill`
    },
    spellDmg: {
      id: 'spellDmg',
      tab: 'class',
      classes: ['MAGE'],
      icon: '🔥',
      name: 'Sát thương phép',
      desc: 'Gia tăng uy lực hủy diệt cho tất cả 8 phép thuật.',
      baseCost: 60,
      maxLevel: 8,
      formatStat: (lv) => `+${lv * 12}% phép`,
      formatDiff: (lv) => `+${lv * 12}% → +${(lv + 1) * 12}%`
    },
    spellCd: {
      id: 'spellCd',
      tab: 'class',
      classes: ['MAGE'],
      icon: '⏳',
      name: 'Hồi chiêu phép',
      desc: 'Giảm thời gian chờ hồi chiêu cho các phép thuật.',
      baseCost: 80,
      maxLevel: 8,
      formatStat: (lv) => `-${lv * 6}% hồi chiêu`,
      formatDiff: (lv) => `-${lv * 6}% → -${(lv + 1) * 6}%`
    },
    spellAoe: {
      id: 'spellAoe',
      tab: 'class',
      classes: ['MAGE'],
      icon: '❄️',
      name: 'Bán kính phép (AoE)',
      desc: 'Mở rộng phạm vi nổ và đóng băng diện rộng.',
      baseCost: 80,
      maxLevel: 6,
      formatStat: (lv) => `+${lv * 8}% bán kính`,
      formatDiff: (lv) => `+${lv * 8}% → +${(lv + 1) * 8}%`
    },
    manaShield: {
      id: 'manaShield',
      tab: 'class',
      classes: ['MAGE'],
      icon: '🧿',
      name: 'Khiên Mana thụ động',
      desc: '30% sát thương nhận vào sẽ trừ vào Mana trước thay vì máu.',
      baseCost: 250,
      maxLevel: 1,
      formatStat: (lv) => lv > 0 ? 'Đã kích hoạt' : 'Chưa mở',
      formatDiff: () => 'Hấp thụ 30% sát thương qua Mana'
    },
    manaShieldEff: {
      id: 'manaShieldEff',
      tab: 'class',
      classes: ['MAGE'],
      icon: '🛡️',
      name: 'Khiên Mana: Hiệu quả',
      desc: 'Tăng tỷ lệ sát thương hấp thụ qua Mana lên tới 50%.',
      baseCost: 100,
      maxLevel: 4,
      formatStat: (lv) => `${Math.round((0.30 + lv * 0.05) * 100)}% hấp thụ`,
      formatDiff: (lv) => `${Math.round((0.30 + lv * 0.05) * 100)}% → ${Math.round((0.30 + (lv + 1) * 0.05) * 100)}%`
    },
    blinkCd: {
      id: 'blinkCd',
      tab: 'class',
      classes: ['MAGE'],
      icon: '⚡',
      name: 'Dịch chuyển: Hồi chiêu',
      desc: 'Giảm thời gian hồi chiêu của phép dịch chuyển Arcane Teleport.',
      baseCost: 150,
      maxLevel: 6,
      formatStat: (lv) => `${Math.max(1.0, 4.0 - lv * 0.5).toFixed(1)}s hồi`,
      formatDiff: (lv) => `${Math.max(1.0, 4.0 - lv * 0.5).toFixed(1)}s → ${Math.max(1.0, 4.0 - (lv + 1) * 0.5).toFixed(1)}s`
    },

    // ==================== TAB ULT ====================
    ultChargeRate: {
      id: 'ultChargeRate',
      tab: 'ult',
      icon: '⚡',
      name: 'Nạp Ult siêu tốc',
      desc: 'Tích nạp thanh chiêu cuối nhanh hơn khi tiêu diệt zombie.',
      baseCost: 120,
      maxLevel: 6,
      formatStat: (lv) => `+${lv * 10}% tốc độ`,
      formatDiff: (lv) => `+${lv * 10}% → +${(lv + 1) * 10}%`
    },
    ultStartWave: {
      id: 'ultStartWave',
      tab: 'ult',
      icon: '🌟',
      name: 'Ult khởi đầu wave',
      desc: 'Có sẵn một lượng nộ chiêu cuối ngay đầu mỗi wave.',
      baseCost: 100,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 10}% thanh Ult`,
      formatDiff: (lv) => `+${lv * 10}% → +${(lv + 1) * 10}%`
    },
    humanUltDuration: {
      id: 'humanUltDuration',
      tab: 'ult',
      classes: ['HUMAN'],
      icon: '⏱️',
      name: 'Chiến thuật: Thời lượng Drone',
      desc: 'Kéo dài thời gian yểm trợ của Drone chiến thuật và vòng đạn vô hạn.',
      baseCost: 150,
      maxLevel: 5,
      formatStat: (lv) => `${8 + lv}s tồn tại`,
      formatDiff: (lv) => `${8 + lv}s → ${8 + (lv + 1)}s`
    },
    humanUltDroneDmg: {
      id: 'humanUltDroneDmg',
      tab: 'ult',
      classes: ['HUMAN'],
      icon: '🤖',
      name: 'Chiến thuật: Uy lực Drone',
      desc: 'Tăng sát thương cho mỗi phát đạn của Drone yểm trợ.',
      baseCost: 120,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 15}% uy lực`,
      formatDiff: (lv) => `+${lv * 15}% → +${(lv + 1) * 15}%`
    },
    warriorUltDuration: {
      id: 'warriorUltDuration',
      tab: 'ult',
      classes: ['WARRIOR'],
      icon: '⏱️',
      name: 'Chiến thần: Thời lượng Avatar',
      desc: 'Kéo dài trạng thái bất khả chiến bại và cuồng nộ của Chiến Thần.',
      baseCost: 150,
      maxLevel: 5,
      formatStat: (lv) => `${(10 + lv * 1.5).toFixed(1)}s thời lượng`,
      formatDiff: (lv) => `${(10 + lv * 1.5).toFixed(1)}s → ${(10 + (lv + 1) * 1.5).toFixed(1)}s`
    },
    warriorUltSize: {
      id: 'warriorUltSize',
      tab: 'ult',
      classes: ['WARRIOR'],
      icon: '🗡️',
      name: 'Chiến thần: Uy lực Avatar',
      desc: 'Tăng phạm vi quét kiếm và sát thương trong dạng Avatar.',
      baseCost: 130,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 8}% uy lực`,
      formatDiff: (lv) => `+${lv * 8}% → +${(lv + 1) * 8}%`
    },
    mageUltDmg: {
      id: 'mageUltDmg',
      tab: 'ult',
      classes: ['MAGE'],
      icon: '☄️',
      name: 'Thiên thạch: Sát thương',
      desc: 'Tăng uy lực hủy diệt cho trận mưa thiên thạch Meteor Storm.',
      baseCost: 140,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 12}% sát thương`,
      formatDiff: (lv) => `+${lv * 12}% → +${(lv + 1) * 12}%`
    },
    mageUltRadius: {
      id: 'mageUltRadius',
      tab: 'ult',
      classes: ['MAGE'],
      icon: '💥',
      name: 'Thiên thạch: Bán kính nổ',
      desc: 'Mở rộng bán kính nổ của từng mảnh thiên thạch rơi xuống.',
      baseCost: 120,
      maxLevel: 5,
      formatStat: (lv) => `+${lv * 8}% bán kính`,
      formatDiff: (lv) => `+${lv * 8}% → +${(lv + 1) * 8}%`
    },

    // ==================== TAB CONSUMABLE ====================
    medkitSmall: {
      id: 'medkitSmall',
      tab: 'consumable',
      icon: '🩹',
      name: 'Bình máu nhỏ',
      desc: 'Hồi phục 30 HP ngay lập tức.',
      baseCost: 30,
      fixedPrice: true,
      maxPerWave: 3,
      formatStat: () => '+30 HP',
      formatDiff: () => 'Hồi phục 30 HP ngay lập tức'
    },
    medkitFull: {
      id: 'medkitFull',
      tab: 'consumable',
      icon: '💖',
      name: 'Hồi đầy máu',
      desc: 'Hồi phục 100% sinh lực tối đa ngay lập tức.',
      baseCost: 80,
      fixedPrice: true,
      maxPerWave: 1,
      formatStat: () => 'Đầy HP',
      formatDiff: () => 'Hồi phục 100% HP'
    },
    tempArmor: {
      id: 'tempArmor',
      tab: 'consumable',
      icon: '🛡️',
      name: 'Giáp tạm thời',
      desc: '+50 giáp ảo hấp thụ sát thương trong wave này.',
      baseCost: 60,
      fixedPrice: true,
      maxPerWave: 1,
      formatStat: () => '+50 Giáp',
      formatDiff: () => '+50 Giáp ảo trong 1 wave'
    },
    adrenaline: {
      id: 'adrenaline',
      tab: 'consumable',
      icon: '💉',
      name: 'Adrenaline',
      desc: '+30% tốc độ tấn công trong 30 giây.',
      baseCost: 70,
      fixedPrice: true,
      maxPerWave: 2,
      formatStat: () => '+30% tốc độ',
      formatDiff: () => '+30% tốc độ tấn công 30s'
    },
    ultToken: {
      id: 'ultToken',
      tab: 'consumable',
      icon: '🔋',
      name: 'Thẻ nạp Ult',
      desc: '+25% nạp thanh Ultimate ngay lập tức.',
      baseCost: 90,
      fixedPrice: true,
      maxPerWave: 2,
      formatStat: () => '+25% Ult',
      formatDiff: () => '+25% nộ chiêu cuối'
    },
    airstrike: {
      id: 'airstrike',
      tab: 'consumable',
      icon: '🚀',
      name: 'Không kích yểm trợ',
      desc: 'Tên lửa quét sạch toàn bộ zombie trên màn hình.',
      baseCost: 250,
      fixedPrice: true,
      minWave: 5,
      maxPerWave: 1,
      formatStat: () => 'Quét sạch map',
      formatDiff: () => 'Kêu gọi không kích hủy diệt'
    },

    // ==================== TAB ĐỒNG ĐỘI (TEAM & CO-OP) ====================
    teamTurret: {
      id: 'teamTurret',
      tab: 'team',
      scope: 'team',
      icon: '🤖',
      name: 'Tháp pháo tự động',
      desc: 'Đặt tháp pháo tự động phòng thủ bắn zombie trong tầm.',
      costs: [300, 450, 700],
      maxLevel: 3,
      formatStat: (lv) => `Cấp ${lv}/3 Tháp pháo`,
      formatDiff: (lv) => `Cấp ${lv} → Cấp ${lv + 1} (+Sát thương, Tầm & Tốc độ bắn)`
    },
    supplyStation: {
      id: 'supplyStation',
      tab: 'team',
      scope: 'team',
      icon: '📦',
      name: 'Trạm tiếp tế',
      desc: 'Mỗi wave hồi 20% HP, đạn và mana cho đồng đội đứng gần.',
      baseCost: 250,
      maxLevel: 1,
      formatStat: () => 'Đã kích hoạt',
      formatDiff: () => 'Đặt trạm tiếp tế hồi HP, đạn & mana mỗi wave'
    },
    healingAura: {
      id: 'healingAura',
      tab: 'team',
      scope: 'team',
      icon: '💖',
      name: 'Hào quang hồi máu',
      desc: 'Đồng đội đứng gần nhau (<5m / 200px) hồi 0.5 HP mỗi giây.',
      baseCost: 200,
      maxLevel: 1,
      formatStat: () => '+0.5 HP/s gần đồng đội',
      formatDiff: () => 'Hồi 0.5 HP/s khi đứng gần đồng đội (<5m)'
    },
    radar: {
      id: 'radar',
      tab: 'team',
      scope: 'team',
      icon: '📡',
      name: 'Radar',
      desc: 'Ping và làm nổi bật boss cùng zombie đặc biệt cho cả đội.',
      baseCost: 100,
      maxLevel: 1,
      formatStat: () => 'Radar hoạt động',
      formatDiff: () => 'Phát hiện & đánh dấu boss và zombie đặc biệt'
    },
    teamArmor: {
      id: 'teamArmor',
      tab: 'team',
      scope: 'team',
      icon: '🛡️',
      name: 'Giáp đội',
      desc: '+5% giảm sát thương nhận vào cho toàn đội.',
      baseCost: 180,
      maxLevel: 1,
      formatStat: () => '+5% kháng sát thương đội',
      formatDiff: () => '-5% sát thương nhận vào cho tất cả người chơi'
    },
    sharedAmmoBox: {
      id: 'sharedAmmoBox',
      tab: 'team',
      classes: ['HUMAN'],
      icon: '🎒',
      name: 'Hộp đạn chia sẻ',
      desc: 'Khi nạp hoặc nhặt đạn, đồng đội gần (<250px) được hồi 25% đạn/mana.',
      baseCost: 100,
      maxLevel: 1,
      formatStat: () => '+25% đạn chia sẻ',
      formatDiff: () => 'Tiếp tế 25% đạn/mana cho đồng đội gần khi nạp đạn'
    },
    rallyingCry: {
      id: 'rallyingCry',
      tab: 'team',
      classes: ['WARRIOR'],
      icon: '📢',
      name: 'Tiếng thét chiến binh',
      desc: 'Khi khiêu khích (War Cry), đồng đội gần nhận +20% giáp trong 5s.',
      baseCost: 120,
      maxLevel: 1,
      formatStat: () => '+20% giáp đồng đội',
      formatDiff: () => 'Tăng 20% giáp trong 5s cho đồng đội khi hú trận'
    },
    manaInfusion: {
      id: 'manaInfusion',
      tab: 'team',
      classes: ['MAGE'],
      icon: '✨',
      name: 'Truyền Mana',
      desc: 'Kích hoạt Ultimate hồi ngay 30 mana/đạn/giáp cho toàn đội.',
      baseCost: 120,
      maxLevel: 1,
      formatStat: () => '+30 mana/đạn đồng đội',
      formatDiff: () => 'Hồi 30 tài nguyên cho cả đội khi kích hoạt Thiên Thạch'
    },
    fastRevive: {
      id: 'fastRevive',
      tab: 'team',
      icon: '⚡',
      name: 'Hồi sinh nhanh',
      desc: 'Giảm thời gian vận công cứu đồng đội gục ngã (-0.35s mỗi cấp).',
      baseCost: 120,
      maxLevel: 4,
      formatStat: (lv) => `${Math.max(0.5, 2.0 - lv * 0.35).toFixed(2)}s thời gian cứu`,
      formatDiff: (lv) => `${Math.max(0.5, 2.0 - lv * 0.35).toFixed(2)}s → ${Math.max(0.5, 2.0 - (lv + 1) * 0.35).toFixed(2)}s (-0.35s)`
    },
    reviveKit: {
      id: 'reviveKit',
      tab: 'team',
      scope: 'team',
      icon: '🩺',
      name: 'Bộ hồi sinh',
      desc: 'Hồi sinh ngay 1 đồng đội đã ngã xuống với 50% HP trong cửa hàng.',
      baseCost: 80,
      fixedPrice: true,
      maxPerWave: 4,
      formatStat: () => 'Hồi sinh 50% HP',
      formatDiff: () => 'Hồi sinh ngay 1 đồng đội bị gục trong shop'
    }
  };

  function costOf(item, lv) {
    if (!item) return 0;
    if (item.fixedPrice) return item.baseCost;
    if (Array.isArray(item.costs) && lv < item.costs.length) return item.costs[lv];
    return Math.floor(item.baseCost * Math.pow(1.5, lv));
  }

  return {
    ITEM_METADATA,
    costOf
  };
});

