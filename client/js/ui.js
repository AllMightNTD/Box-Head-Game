const SHOP_CATALOG = (typeof window !== 'undefined' && window.SHOP_CATALOG)
  ? window.SHOP_CATALOG
  : (function () {
      try {
        return require('./shopCatalog.js');
      } catch (e) {
        return { ITEM_METADATA: {}, costOf: () => 0 };
      }
    })();

const MAGE_SKILL_DEFINITIONS = [
  { id: 'ARCANE_BOLT', key: 1, name: 'Tia Ma Pháp', unlockCombo: 1, manaCost: 0, icon: '✨' },
  { id: 'FROST_NOVA', key: 2, name: 'Băng Giá', unlockCombo: 5, manaCost: 10, icon: '❄️' },
  { id: 'CHAIN_LIGHTNING', key: 3, name: 'Lôi Điện', unlockCombo: 10, manaCost: 30, icon: '⚡' },
  { id: 'FIREBALL', key: 4, name: 'Hỏa Cầu', unlockCombo: 15, manaCost: 35, icon: '🔥' },
  { id: 'ARCANE_TELEPORT', key: 5, name: 'Dịch Chuyển', unlockCombo: 20, manaCost: 25, icon: '🌀' },
  { id: 'SANCTUARY_HEAL', key: 6, name: 'Thánh Vực', unlockCombo: 30, manaCost: 35, icon: '💠' },
  { id: 'MANA_SHIELD', key: 7, name: 'Khiên Mana', unlockCombo: 40, manaCost: 15, icon: '🛡️' },
  { id: 'METEOR_STORM', key: 8, name: 'Thiên Thạch', unlockCombo: 1, manaCost: 100, icon: '☄️' }
];

const WARRIOR_SKILL_DEFINITIONS = [
  { id: 'BERSERKER_STANCE', key: 1, name: 'Berserker', unlockCombo: 1, icon: '⚔️', badge: 'x1' },
  { id: 'JUGGERNAUT_STANCE', key: 2, name: 'Juggernaut', unlockCombo: 5, icon: '🛡️', badge: 'x5' },
  { id: 'BLADE_WHIRLWIND', key: 3, name: 'Whirlwind', unlockCombo: 10, icon: '🌪️', badge: 'x10' },
  { id: 'SHADOW_DASH_SLASH', key: 4, name: 'Shadow Dash', unlockCombo: 15, icon: '⚡', badge: 'x15' },
  { id: 'SEISMIC_SLAM', key: 5, name: 'Seismic Slam', unlockCombo: 20, icon: '💥', badge: 'x20' },
  { id: 'WAR_CRY', key: 6, name: 'War Cry', unlockCombo: 30, icon: '📢', badge: 'x30' },
  { id: 'COUNTER_SHIELD_BASH', key: 7, name: 'Counter Shield', unlockCombo: 40, icon: '🔰', badge: 'x40' },
  { id: 'AVATAR_OF_WAR', key: 8, name: 'Avatar of War', unlockCombo: 50, icon: '🔥', badge: 'x50' }
];

class UIController {
  constructor() {
    this.screenLobby = document.getElementById('screen-lobby');
    this.screenRoom = document.getElementById('screen-room');
    this.hud = document.getElementById('hud');
    this.modalGameOver = document.getElementById('modal-gameover');
    this.modalPause = document.getElementById('modal-pause');
    this.modalMapPreview = document.getElementById('modal-map-preview');
    this.copyToast = document.getElementById('copy-toast');

    this.lanBannerTitle = document.getElementById('lan-banner-title');
    this.lanIpDisplay = document.getElementById('lan-ip-display');
    this.connectionStatusBanner = document.getElementById('connection-status-banner');
    this.connectionStatusText = document.getElementById('connection-status-text');
    this.deployConfig = (typeof window !== 'undefined' && window.DeployClient)
      ? window.DeployClient.getDeployConfig(window)
      : { showLanBanner: true, showColdStartHint: false };
    this.nicknameInput = document.getElementById('nickname-input');
    this.roomNameInput = document.getElementById('room-name-input');
    this.roomsListBody = document.getElementById('rooms-list-body');

    // Map selection elements
    this.mapSelectionGrid = document.getElementById('map-selection-grid');
    this.selectedMapNameLabel = document.getElementById('selected-map-name-label');
    this.selectedMapId = (window.DEFAULT_MAP_ID || 'THE_ROOMS');

    // Room screen map banner elements
    this.roomMapBanner = document.getElementById('room-map-banner');
    this.roomMapThumbCanvas = document.getElementById('room-map-thumb-canvas');
    this.roomMapBadge = document.getElementById('room-map-badge');
    this.roomMapName = document.getElementById('room-map-name');
    this.roomMapSubtitle = document.getElementById('room-map-subtitle');
    this.roomMapDesc = document.getElementById('room-map-desc');
    this.btnChangeMap = document.getElementById('btn-change-map');
    this.btnPreviewCurrentMap = document.getElementById('btn-preview-current-map');

    // Map preview modal elements
    this.previewModalCanvas = document.getElementById('preview-modal-canvas');
    this.previewModalBadge = document.getElementById('preview-modal-badge');
    this.previewModalTitle = document.getElementById('preview-modal-title');
    this.previewModalSubtitle = document.getElementById('preview-modal-subtitle');
    this.previewModalDesc = document.getElementById('preview-modal-desc');
    this.btnCloseMapPreview = document.getElementById('btn-close-map-preview');
    this.btnSelectThisMap = document.getElementById('btn-select-this-map');
    this.previewModalMapId = null;

    // Action buttons
    this.btnCreateRoom = document.getElementById('btn-create-room');
    this.btnLeaveRoom = document.getElementById('btn-leave-room');
    this.btnCopyRoom = document.getElementById('btn-copy-room');
    this.btnReady = document.getElementById('btn-ready');
    this.btnStartGame = document.getElementById('btn-start-game');
    this.btnSoundToggle = document.getElementById('btn-sound-toggle');
    this.btnRestartGame = document.getElementById('btn-restart-game');
    this.btnBackLobby = document.getElementById('btn-back-lobby');

    this.btnResumeGame = document.getElementById('btn-resume-game');
    this.btnPauseCopy = document.getElementById('btn-pause-copy');
    this.btnPauseSound = document.getElementById('btn-pause-sound');
    this.btnPauseLeave = document.getElementById('btn-pause-leave');

    this.roomTitle = document.getElementById('room-title');
    this.playerSlotsContainer = document.getElementById('player-slots-container');
    this.charButtons = document.querySelectorAll('.char-btn');

    this.hudTeamList = document.getElementById('hud-team-list');
    this.hudWaveTitle = document.getElementById('hud-wave-title');
    this.hudWaveSub = document.getElementById('hud-wave-sub');
    this.hudComboText = document.getElementById('hud-combo-text');
    this.hudComboFill = document.getElementById('hud-combo-fill');
    this.hudWeaponsBar = document.getElementById('hud-weapons-bar');

    // Ultimate HUD elements
    this.hudUltContainer = document.getElementById('hud-ult-container');
    this.hudUltName = document.getElementById('hud-ult-name');
    this.hudUltStatus = document.getElementById('hud-ult-status');
    this.hudUltFill = document.getElementById('hud-ult-fill');
    this.hudUltHint = document.getElementById('hud-ult-hint');
    this.goWaveReached = document.getElementById('go-wave-reached');
    this.goTotalScore = document.getElementById('go-total-score');
    this.goBestCombo = document.getElementById('go-best-combo');

    // Upgrade System & Shop Overlay Elements (P1)
    this.hudCoinCount = document.getElementById('hud-coin-count');
    this.modalWaveResult = document.getElementById('modal-wave-result');
    this.resultWaveTitle = document.getElementById('result-wave-title');
    this.resultWaveStats = document.getElementById('result-wave-stats');
    this.btnResultSkip = document.getElementById('btn-result-skip');

    this.modalShop = document.getElementById('modal-shop');
    this.shopWaveBadge = document.getElementById('shop-wave-badge');
    this.shopCoinDisplay = document.getElementById('shop-coin-display');
    this.shopTimerDisplay = document.getElementById('shop-timer-display');
    this.shopTabsBar = document.getElementById('shop-tabs-bar');
    this.shopItemList = document.getElementById('shop-item-list');
    this.previewItemName = document.getElementById('preview-item-name');
    this.previewItemLevel = document.getElementById('preview-item-level');
    this.previewItemDesc = document.getElementById('preview-item-desc');
    this.previewStatDiff = document.getElementById('preview-stat-diff');
    this.previewCostDisplay = document.getElementById('preview-cost-display');
    this.btnShopBuy = document.getElementById('btn-shop-buy');
    this.shopTeamRoster = document.getElementById('shop-team-roster');
    this.btnShopReady = document.getElementById('btn-shop-ready');
    this.shopFundDisplay = document.getElementById('shop-fund-display');
    this.btnDonate10 = document.getElementById('btn-donate-10');
    this.btnDonate50 = document.getElementById('btn-donate-50');
    this.btnRequestCoins = document.getElementById('btn-request-coins');
    this.resultWaveMvp = document.getElementById('result-wave-mvp');
    this.hudReviveOverlay = document.getElementById('hud-revive-overlay');
    this.hudReviveFill = document.getElementById('hud-revive-fill');

    this.currentShopTab = 'common';
    this.selectedShopItemId = null;
    this.isLocalReadyForWave = false;
    this.lastRenderedPhase = null;
    this.localPlayerCache = null;
    this.teamFundCache = 0;
    this.teamUpgradesCache = {};
    this.onShopBuy = null;
    this.onShopReady = null;
    this.onShopDonate = null;
    this.onShopTransfer = null;
    this.onShopRequestCoins = null;

    this.ultimateMeta = {
      HUMAN: { name: 'DRONE & HÀO QUANG ĐẠN', color: '#00e676' },
      WARRIOR: { name: 'HÓA THÂN CHIẾN THẦN (AVATAR)', color: '#ff3d00' },
      MAGE: { name: 'THIÊN THẠCH HỦY DIỆT', color: '#ff5722' }
    };

    this.isWarriorMode = false;
    this.isMageMode = false;
    this.warriorSkillDefinitions = WARRIOR_SKILL_DEFINITIONS;

    this.currentRoom = null;
    this.myPlayerId = null;
    this.lanIp = '';
    this.lanPort = 3000;
    this.toastTimeout = null;

    // Callback when host selects a map in room
    this.onSelectMap = null;

    this.hudBarMode = 'GUN';
    this.mageSkillDefinitions = MAGE_SKILL_DEFINITIONS;
    this.teamRowCache = new Map();
    this.lastTeamIdsKey = null;
    this.hudSlotCache = new Map();

    this.weaponDefinitions = [
      { id: 'PISTOL', key: 1, name: 'Pistol', unlockCombo: 1, icon: '🔫' },
      { id: 'UZI', key: 2, name: 'Uzi', unlockCombo: 5, icon: '⚡' },
      { id: 'SHOTGUN', key: 3, name: 'Shotgun', unlockCombo: 10, icon: '💥' },
      { id: 'BARRICADE', key: 4, name: 'Tường Gỗ', unlockCombo: 15, icon: '📦' },
      { id: 'BARREL', key: 5, name: 'Thùng Nổ', unlockCombo: 20, icon: '🛢️' },
      { id: 'GRENADE', key: 6, name: 'Lựu Đạn', unlockCombo: 30, icon: '💣' },
      { id: 'ROCKET', key: 7, name: 'Rocket', unlockCombo: 40, icon: '🚀' },
      { id: 'RAILGUN', key: 8, name: 'Railgun', unlockCombo: 50, icon: '🔮' }
    ];

    this.fetchLanIp();
    this.setWeaponsBarMode('GUN');
    this.initSoundToggle();
    this.initCopyButtons();
    this.initMapSelector();
    this.initMapPreviewModal();
    this.initShop();
  }

  fetchLanIp() {
    const showLan = this.deployConfig && this.deployConfig.showLanBanner !== false && (typeof window !== 'undefined' && window.location && window.location.protocol !== 'https:');
    if (!showLan) {
      if (this.lanBannerTitle) {
        this.lanBannerTitle.textContent = '🌐 LINK CHƠI ONLINE (CHIA SẺ CHO BẠN BÈ):';
      }
      if (this.lanIpDisplay) {
        this.lanIpDisplay.textContent = (typeof window !== 'undefined' ? window.location.origin : '');
      }
      return;
    }

    const infoUrl = (typeof window !== 'undefined' && window.DeployClient)
      ? window.DeployClient.resolveApiUrl('/api/info', this.deployConfig, window)
      : '/api/info';

    fetch(infoUrl)
      .then(r => r.json())
      .then(data => {
        if (data && data.exposeLanIp && data.lanIp) {
          this.lanIp = data.lanIp;
          this.lanPort = data.port;
          this.lanIpDisplay.textContent = `http://${data.lanIp}:${data.port}`;
        } else {
          if (this.lanBannerTitle) {
            this.lanBannerTitle.textContent = '🌐 LINK CHƠI ONLINE (CHIA SẺ CHO BẠN BÈ):';
          }
          this.lanIpDisplay.textContent = window.location.origin;
        }
      })
      .catch(() => {
        this.lanIpDisplay.textContent = window.location.origin;
      });
  }

  setConnectionStatus(state, message) {
    if (!this.connectionStatusBanner || !this.connectionStatusText) return;
    this.connectionStatusBanner.classList.remove('connecting', 'connected', 'disconnected', 'error', 'hidden');
    if (state) {
      this.connectionStatusBanner.classList.add(state);
    }
    this.connectionStatusText.textContent = message || '';
  }

  initSoundToggle() {
    const formatSoundLabel = (diag) => {
      if (!diag) return '🔊 Âm thanh: BẬT';
      if (!diag.supported) return '⚠ Web Audio không hỗ trợ';
      if (diag.muted) return '🔇 Âm thanh: TẮT';
      if (diag.ctxState !== 'running') {
        return `⏳ Bấm để bật tiếng (${diag.decodedCount}/${diag.totalCount})`;
      }
      return `🔊 Âm thanh: BẬT (${diag.decodedCount}/${diag.totalCount})`;
    };

    const syncLabels = (diagOverride) => {
      const sm = typeof window !== 'undefined' ? window.soundManager : null;
      const diag = diagOverride || (sm && typeof sm.getAudioDiagnostics === 'function'
        ? sm.getAudioDiagnostics()
        : { supported: true, muted: Boolean(sm && sm.muted), ctxState: 'running', decodedCount: 0, totalCount: 72 });
      const text = formatSoundLabel(diag);
      if (this.btnSoundToggle) this.btnSoundToggle.textContent = text;
      if (this.btnPauseSound) this.btnPauseSound.textContent = text;
    };

    const handleSoundButtonClick = async () => {
      const sm = typeof window !== 'undefined' ? window.soundManager : null;
      if (!sm) return;
      const diag = typeof sm.getAudioDiagnostics === 'function' ? sm.getAudioDiagnostics() : null;
      if (diag && !diag.muted && diag.ctxState !== 'running' && typeof sm.unlockFromGesture === 'function') {
        const running = await sm.unlockFromGesture();
        if (running && typeof sm.playUnlockTestChime === 'function') {
          sm.playUnlockTestChime();
        }
        syncLabels();
        return;
      }
      const isMuted = sm.toggleMute();
      if (!isMuted && typeof sm.playUnlockTestChime === 'function') {
        setTimeout(() => sm.playUnlockTestChime(), 20);
      }
      syncLabels();
    };

    if (typeof window !== 'undefined' && window.soundManager && typeof window.soundManager.subscribe === 'function') {
      window.soundManager.subscribe((diag) => syncLabels(diag));
    }
    syncLabels();

    if (this.btnSoundToggle) {
      this.btnSoundToggle.addEventListener('click', handleSoundButtonClick);
    }
    if (this.btnPauseSound) {
      this.btnPauseSound.addEventListener('click', handleSoundButtonClick);
    }
  }

  initCopyButtons() {
    if (this.btnCopyRoom) {
      this.btnCopyRoom.addEventListener('click', () => this.copyRoomLink());
    }
    if (this.btnPauseCopy) {
      this.btnPauseCopy.addEventListener('click', () => this.copyRoomLink());
    }
  }

  // Draw scaled miniature of any map on any canvas
  drawMapMiniature(canvas, mapConfig, options = {}) {
    if (!canvas || !mapConfig) return;
    const ctx = canvas.getContext('2d');
    const cw = canvas.width;
    const ch = canvas.height;
    const mw = mapConfig.width || 1600;
    const mh = mapConfig.height || 1200;

    const sx = cw / mw;
    const sy = ch / mh;

    ctx.clearRect(0, 0, cw, ch);

    const theme = mapConfig.theme || {};
    const floorColor = theme.floorColor || '#22252a';
    const gridColor = theme.gridColor || '#2b2f36';
    const wallTop = theme.wallTop || '#454d59';
    const wallSide = theme.wallSide || '#2e343d';
    const wallBorder = theme.wallBorder || '#181b20';
    const pillarTop = theme.pillarTop || '#5a6372';
    const pillarBorder = theme.pillarBorder || '#181b20';

    // 1. Floor
    ctx.fillStyle = floorColor;
    ctx.fillRect(0, 0, cw, ch);

    // 2. Faint Grid Lines
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5;
    const gridSize = 100 * sx;
    for (let x = gridSize; x < cw; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, ch);
      ctx.stroke();
    }
    for (let y = gridSize; y < ch; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cw, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // 3. Thematic environment details
    if (mapConfig.id === 'DESERT') {
      ctx.fillStyle = 'rgba(244, 162, 97, 0.25)';
      ctx.beginPath();
      ctx.arc(cw * 0.35, ch * 0.4, 45 * sx, 0, Math.PI * 2);
      ctx.arc(cw * 0.7, ch * 0.65, 55 * sx, 0, Math.PI * 2);
      ctx.fill();
    } else if (mapConfig.id === 'SNOW') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(cw * 0.2, ch * 0.25, 40 * sx, 40 * sy);
      ctx.fillRect(cw * 0.75, ch * 0.7, 50 * sx, 50 * sy);
    } else if (mapConfig.id === 'VOLCANO') {
      const grad = ctx.createRadialGradient(cw / 2, ch / 2, 10 * sx, cw / 2, ch / 2, 90 * sx);
      grad.addColorStop(0, 'rgba(255, 61, 0, 0.55)');
      grad.addColorStop(0.6, 'rgba(198, 40, 40, 0.3)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);
    }

    // 4. Walls & Pillars
    const walls = mapConfig.walls || [];
    walls.forEach(w => {
      const rx = w.x * sx;
      const ry = w.y * sy;
      const rw = w.w * sx;
      const rh = w.h * sy;

      if (w.type === 'boundary') {
        ctx.fillStyle = wallSide;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = wallBorder;
        ctx.lineWidth = 1;
        ctx.strokeRect(rx, ry, rw, rh);
      } else {
        ctx.fillStyle = pillarTop;
        ctx.fillRect(rx, ry, rw, rh);
        ctx.strokeStyle = pillarBorder;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rx, ry, rw, rh);
      }
    });

    // 5. Spawns (if enabled in options)
    if (options.showSpawns) {
      // Player spawns (Green circles)
      const playerSpawns = mapConfig.playerSpawns || [
        { x: 740, y: 550 }, { x: 860, y: 550 },
        { x: 740, y: 650 }, { x: 860, y: 650 }
      ];
      playerSpawns.forEach((s, idx) => {
        const px = s.x * sx;
        const py = s.y * sy;
        ctx.fillStyle = '#00e676';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(3, 8 * sx), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Zombie spawns (Red perimeter markers)
      const zombieSpawns = mapConfig.zombieSpawns || [
        { x: 100, y: 80 }, { x: 800, y: 80 }, { x: 1500, y: 80 },
        { x: 1520, y: 600 }, { x: 1500, y: 1120 }, { x: 800, y: 1120 },
        { x: 100, y: 1120 }, { x: 80, y: 600 }
      ];
      zombieSpawns.forEach(z => {
        const zx = z.x * sx;
        const zy = z.y * sy;
        ctx.fillStyle = '#ff1744';
        ctx.beginPath();
        ctx.arc(zx, zy, Math.max(2.5, 6 * sx), 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  initMapSelector() {
    if (!this.mapSelectionGrid || !window.MAPS_CONFIG) return;

    this.mapSelectionGrid.innerHTML = '';
    const maps = Object.values(window.MAPS_CONFIG);

    maps.forEach(map => {
      const card = document.createElement('div');
      const isSelected = map.id === this.selectedMapId;
      card.className = 'map-card' + (isSelected ? ' selected' : '');
      card.id = `map-card-${map.id}`;
      card.setAttribute('data-map-id', map.id);

      const safeMapId = escapeHtml(map.id);
      const safeColor = sanitizeCssColor(map.badgeColor);
      card.innerHTML = `
        <div class="map-card-thumb">
          <canvas width="160" height="120" id="thumb-canvas-${safeMapId}"></canvas>
        </div>
        <div class="map-card-body">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span class="map-card-badge" style="color: ${safeColor};">${escapeHtml(map.badge)}</span>
          </div>
          <div class="map-card-title">${escapeHtml(map.name)}</div>
          <div class="map-card-desc">${escapeHtml(map.desc)}</div>
          <button class="map-card-btn-preview" data-preview-id="${safeMapId}">🔍 Xem chi tiết</button>
        </div>
      `;

      // Select map on card click
      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('map-card-btn-preview')) return;
        this.selectMap(map.id);
      });

      // Preview button click
      const btnPreview = card.querySelector('.map-card-btn-preview');
      btnPreview.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openMapPreviewModal(map.id);
      });

      this.mapSelectionGrid.appendChild(card);

      // Render miniature canvas
      const cvs = card.querySelector(`#thumb-canvas-${map.id}`);
      this.drawMapMiniature(cvs, map, { showSpawns: false });
    });

    this.updateSelectedMapLabel();
  }

  selectMap(mapId) {
    if (!window.MAPS_CONFIG || !window.MAPS_CONFIG[mapId]) return;
    this.selectedMapId = mapId;

    // Update UI card highlight
    const cards = document.querySelectorAll('.map-card');
    cards.forEach(c => {
      if (c.getAttribute('data-map-id') === mapId) {
        c.classList.add('selected');
      } else {
        c.classList.remove('selected');
      }
    });

    this.updateSelectedMapLabel();

    // If currently inside a room waiting lobby as Host, inform server
    if (this.currentRoom && typeof this.onSelectMap === 'function') {
      const myPlayer = this.currentRoom.players.find(p => p.id === this.myPlayerId);
      if (myPlayer && myPlayer.isHost) {
        this.onSelectMap(mapId);
      }
    }
  }

  updateSelectedMapLabel() {
    if (!this.selectedMapNameLabel || !window.MAPS_CONFIG) return;
    const map = window.MAPS_CONFIG[this.selectedMapId];
    if (map) {
      const safeColor = sanitizeCssColor(map.badgeColor);
      this.selectedMapNameLabel.innerHTML = `<span style="color: ${safeColor};">${escapeHtml(map.badge)}</span> ${escapeHtml(map.name)}`;
    }
  }

  initMapPreviewModal() {
    if (this.btnCloseMapPreview) {
      this.btnCloseMapPreview.addEventListener('click', () => {
        if (this.modalMapPreview) this.modalMapPreview.classList.add('hidden');
      });
    }

    if (this.btnSelectThisMap) {
      this.btnSelectThisMap.addEventListener('click', () => {
        if (this.previewModalMapId) {
          this.selectMap(this.previewModalMapId);
        }
        if (this.modalMapPreview) this.modalMapPreview.classList.add('hidden');
      });
    }

    // Modal background click to close
    if (this.modalMapPreview) {
      this.modalMapPreview.addEventListener('click', (e) => {
        if (e.target === this.modalMapPreview) {
          this.modalMapPreview.classList.add('hidden');
        }
      });
    }

    // Room screen button to preview current map
    if (this.btnPreviewCurrentMap) {
      this.btnPreviewCurrentMap.addEventListener('click', () => {
        const curId = (this.currentRoom && this.currentRoom.mapId) || this.selectedMapId;
        this.openMapPreviewModal(curId);
      });
    }

    // Room screen button to change map (for Host)
    if (this.btnChangeMap) {
      this.btnChangeMap.addEventListener('click', () => {
        // Cycle to next map or open selection modal
        const mapKeys = Object.keys(window.MAPS_CONFIG);
        const curIdx = mapKeys.indexOf(this.currentRoom ? this.currentRoom.mapId : this.selectedMapId);
        const nextMapId = mapKeys[(curIdx + 1) % mapKeys.length];
        this.selectMap(nextMapId);
      });
    }
  }

  openMapPreviewModal(mapId) {
    if (!window.MAPS_CONFIG || !window.MAPS_CONFIG[mapId]) return;
    const map = window.MAPS_CONFIG[mapId];
    this.previewModalMapId = mapId;

    if (this.previewModalBadge) {
      this.previewModalBadge.textContent = map.badge;
      this.previewModalBadge.style.color = map.badgeColor;
      this.previewModalBadge.style.borderColor = map.badgeColor;
      this.previewModalBadge.style.background = `${map.badgeColor}22`;
    }

    if (this.previewModalTitle) {
      this.previewModalTitle.textContent = map.name;
    }

    if (this.previewModalSubtitle) {
      this.previewModalSubtitle.textContent = map.subtitle || '';
    }

    if (this.previewModalDesc) {
      this.previewModalDesc.textContent = map.desc || '';
    }

    if (this.previewModalCanvas) {
      this.drawMapMiniature(this.previewModalCanvas, map, { showSpawns: true });
    }

    if (this.modalMapPreview) {
      this.modalMapPreview.classList.remove('hidden');
    }
  }

  togglePauseMenu() {
    if (!this.modalPause) return false;
    const isHidden = this.modalPause.classList.contains('hidden');
    if (isHidden) {
      this.modalPause.classList.remove('hidden');
      return true;
    } else {
      this.modalPause.classList.add('hidden');
      return false;
    }
  }

  showToast(msg) {
    if (!this.copyToast) return;
    this.copyToast.textContent = msg;
    this.copyToast.classList.remove('hidden');
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.copyToast.classList.add('hidden');
    }, 2200);
  }

  copyRoomLink() {
    if (!this.currentRoom) {
      this.showToast('⚠ Chưa vào phòng nào để copy link!');
      return;
    }
    const base = (typeof window !== 'undefined' && window.DeployClient)
      ? window.DeployClient.resolveRoomInviteBaseUrl({
          origin: window.location.origin,
          hostname: window.location.hostname,
          protocol: window.location.protocol,
          lanIp: this.lanIp,
          lanPort: this.lanPort,
          showLanBanner: this.deployConfig ? this.deployConfig.showLanBanner : true
        })
      : (typeof window !== 'undefined' ? window.location.origin : '');
    const inviteUrl = `${base}/#room=${encodeURIComponent(this.currentRoom.id)}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(inviteUrl).then(() => {
        this.showToast(`✔ Đã sao chép link phòng: ${this.currentRoom.id}`);
      }).catch(() => {
        this.fallbackCopyText(inviteUrl);
      });
    } else {
      this.fallbackCopyText(inviteUrl);
    }
  }

  fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      this.showToast(`✔ Đã sao chép link phòng!`);
    } catch (e) {
      prompt('Link phòng của bạn:', text);
    }
    document.body.removeChild(ta);
  }

  initWeaponsBar() {
    this.setWeaponsBarMode('GUN');
  }

  setWeaponsBarMode(mode = 'GUN') {
    if (mode === true || mode === 'WARRIOR') {
      this.hudBarMode = 'WARRIOR';
      this.isWarriorMode = true;
      this.isMageMode = false;
    } else if (mode === 'MAGE') {
      this.hudBarMode = 'MAGE';
      this.isWarriorMode = false;
      this.isMageMode = true;
    } else {
      this.hudBarMode = 'GUN';
      this.isWarriorMode = false;
      this.isMageMode = false;
    }

    if (!this.hudWeaponsBar) return;
    this.hudWeaponsBar.innerHTML = '';
    this.hudSlotCache.clear();

    if (this.hudBarMode === 'MAGE') {
      this.mageSkillDefinitions.forEach(s => {
        const slot = document.createElement('div');
        slot.className = 'weapon-slot mage-slot' + (s.key === 1 ? ' active' : ' locked');
        slot.id = 'hud-weapon-' + s.id;
        slot.innerHTML = `
          <div class="weapon-key">[${s.key}] ${s.icon}</div>
          <div class="weapon-name">${s.name}</div>
          <div class="weapon-ammo" id="hud-ammo-${s.id}">${s.key === 1 ? s.manaCost + ' MP' : 'x' + s.unlockCombo + ' 🔒'}</div>
          <div class="skill-cooldown-overlay hidden" id="hud-cd-${s.id}">
            <span class="skill-cd-text" id="hud-cd-text-${s.id}"></span>
          </div>
        `;
        slot.addEventListener('click', () => {
          if (typeof this.onSelectWeapon === 'function') {
            this.onSelectWeapon(s.key, s.id);
          }
        });
        this.hudWeaponsBar.appendChild(slot);
        this.hudSlotCache.set(s.id, {
          slotEl: slot,
          ammoEl: document.getElementById('hud-ammo-' + s.id),
          cdEl: document.getElementById('hud-cd-' + s.id),
          cdText: document.getElementById('hud-cd-text-' + s.id)
        });
      });
      return;
    }

    if (this.hudBarMode === 'WARRIOR') {
      this.warriorSkillDefinitions.forEach(s => {
        const slot = document.createElement('div');
        slot.className = 'weapon-slot warrior-slot' + (s.id === 'BERSERKER_STANCE' ? ' active' : ' locked');
        slot.id = 'hud-weapon-' + s.id;
        slot.innerHTML = `
          <div class="weapon-key">[${s.key}]</div>
          <div class="weapon-name">${s.name}</div>
          <div class="weapon-ammo" id="hud-ammo-${s.id}">${s.id === 'BERSERKER_STANCE' ? 'STANCE' : 'x' + s.unlockCombo + ' 🔒'}</div>
          <div class="skill-cooldown-overlay hidden" id="hud-cd-${s.id}">
            <span class="skill-cd-text" id="hud-cd-text-${s.id}"></span>
          </div>
        `;
        slot.addEventListener('click', () => {
          if (typeof this.onSelectWeapon === 'function') {
            this.onSelectWeapon(s.key, s.id);
          }
        });
        this.hudWeaponsBar.appendChild(slot);
        this.hudSlotCache.set(s.id, {
          slotEl: slot,
          ammoEl: document.getElementById('hud-ammo-' + s.id),
          cdEl: document.getElementById('hud-cd-' + s.id),
          cdText: document.getElementById('hud-cd-text-' + s.id)
        });
      });
      return;
    }

    this.weaponDefinitions.forEach(w => {
      const slot = document.createElement('div');
      slot.className = 'weapon-slot' + (w.id === 'PISTOL' ? ' active' : ' locked');
      slot.id = 'hud-weapon-' + w.id;
      slot.innerHTML = `
        <div class="weapon-key">[${w.key}]</div>
        <div class="weapon-name">${w.name}</div>
        <div class="weapon-ammo" id="hud-ammo-${w.id}">${w.id === 'PISTOL' ? '∞' : 'x' + w.unlockCombo + ' 🔒'}</div>
      `;
      slot.addEventListener('click', () => {
        if (typeof this.onSelectWeapon === 'function') {
          this.onSelectWeapon(w.key, w.id);
        }
      });
      this.hudWeaponsBar.appendChild(slot);
      this.hudSlotCache.set(w.id, {
        slotEl: slot,
        ammoEl: document.getElementById('hud-ammo-' + w.id),
        cdEl: null,
        cdText: null
      });
    });
  }

  getHudSlotRefs(id) {
    let refs = this.hudSlotCache.get(id);
    if (!refs || !refs.slotEl) {
      refs = {
        slotEl: document.getElementById('hud-weapon-' + id),
        ammoEl: document.getElementById('hud-ammo-' + id),
        cdEl: document.getElementById('hud-cd-' + id),
        cdText: document.getElementById('hud-cd-text-' + id)
      };
      this.hudSlotCache.set(id, refs);
    }
    return refs;
  }

  showScreen(screenName) {
    this.screenLobby.classList.add('hidden');
    this.screenRoom.classList.add('hidden');
    this.hud.classList.add('hidden');
    this.modalGameOver.classList.add('hidden');
    if (this.modalPause) this.modalPause.classList.add('hidden');
    if (this.modalMapPreview) this.modalMapPreview.classList.add('hidden');

    if (screenName === 'lobby') this.screenLobby.classList.remove('hidden');
    if (screenName === 'room') this.screenRoom.classList.remove('hidden');
    if (screenName === 'game') this.hud.classList.remove('hidden');
  }

  renderRoomsList(rooms, onJoin) {
    if (!rooms || rooms.length === 0) {
      this.roomsListBody.innerHTML = `
        <tr><td colspan="5" style="text-align: center; color: var(--text-muted);">Chưa có phòng nào. Hãy tạo phòng mới!</td></tr>
      `;
      return;
    }

    this.roomsListBody.innerHTML = '';
    rooms.forEach(r => {
      const tr = document.createElement('tr');
      const isFull = r.playerCount >= 4;
      const isPlaying = r.state === 'PLAYING';
      const statusText = isPlaying ? 'Đang chiến' : (isFull ? 'Đã đầy' : 'Đang chờ');
      const statusColor = isPlaying ? 'var(--primary)' : (isFull ? 'var(--danger)' : 'var(--success)');

      const mapConf = (window.MAPS_CONFIG && window.MAPS_CONFIG[r.mapId]) || null;
      const badge = r.mapBadge || (mapConf ? mapConf.badge : '🏢 KINH ĐIỂN');
      const badgeColor = sanitizeCssColor((mapConf && mapConf.badgeColor) || r.mapBadgeColor);
      const mapName = r.mapName || (mapConf ? mapConf.name : 'The Rooms');

      tr.innerHTML = `
        <td style="font-weight: bold;">${escapeHtml(r.name)}</td>
        <td>
          <span class="map-tag" style="border-color: ${badgeColor}; color: ${badgeColor};">${escapeHtml(badge)}</span>
          <span style="font-size: 0.88rem; margin-left: 4px;">${escapeHtml(mapName)}</span>
        </td>
        <td>${Number(r.playerCount) || 0} / 4</td>
        <td style="color: ${statusColor}; font-weight: bold;">${escapeHtml(statusText)}</td>
        <td>
          <button class="btn btn-secondary btn-join" ${isFull || isPlaying ? 'disabled' : ''} data-room-id="${escapeHtml(r.id)}" style="padding: 6px 14px; font-size: 0.85rem;">
            Tham Gia
          </button>
        </td>
      `;
      this.roomsListBody.appendChild(tr);
    });

    this.roomsListBody.querySelectorAll('.btn-join').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const roomId = e.target.getAttribute('data-room-id');
        onJoin(roomId);
      });
    });
  }

  renderRoomLobby(room, myPlayerId) {
    this.currentRoom = room;
    this.myPlayerId = myPlayerId;
    this.roomTitle.textContent = room.name.toUpperCase();

    const myPlayer = room.players.find(p => p.id === myPlayerId);
    const isHost = myPlayer ? myPlayer.isHost : false;

    // Show/hide host start button & map change button
    this.btnStartGame.style.display = isHost ? 'block' : 'none';
    this.btnReady.style.display = isHost ? 'none' : 'block';
    if (this.btnChangeMap) {
      this.btnChangeMap.style.display = isHost ? 'block' : 'none';
    }

    if (myPlayer) {
      this.btnReady.textContent = myPlayer.ready ? '✔ ĐÃ SẴN SÀNG' : '⚡ SẴN SÀNG';
      this.btnReady.className = myPlayer.ready ? 'btn btn-success' : 'btn btn-secondary';
    }

    // Sync Map Banner in Room
    const mapId = room.mapId || window.DEFAULT_MAP_ID || 'THE_ROOMS';
    const mapConf = (window.MAPS_CONFIG && window.MAPS_CONFIG[mapId]) || null;
    if (mapConf) {
      if (this.roomMapBadge) {
        this.roomMapBadge.textContent = mapConf.badge;
        this.roomMapBadge.style.color = mapConf.badgeColor;
        this.roomMapBadge.style.borderColor = mapConf.badgeColor;
        this.roomMapBadge.style.background = `${mapConf.badgeColor}22`;
      }
      if (this.roomMapName) {
        this.roomMapName.textContent = mapConf.name;
      }
      if (this.roomMapSubtitle) {
        this.roomMapSubtitle.textContent = `(${mapConf.subtitle})`;
      }
      if (this.roomMapDesc) {
        this.roomMapDesc.textContent = mapConf.desc;
      }
      if (this.roomMapThumbCanvas) {
        this.drawMapMiniature(this.roomMapThumbCanvas, mapConf, { showSpawns: false });
      }
    }

    // Render 4 slots
    this.playerSlotsContainer.innerHTML = '';
    const PLAYER_RING_COLORS = ['#00e676', '#ff3d00', '#2979ff', '#ffc400'];

    for (let i = 0; i < 4; i++) {
      const player = room.players[i] || null;
      const slot = document.createElement('div');
      const ringColor = PLAYER_RING_COLORS[i % 4];

      if (player) {
        const isMe = player.id === myPlayerId;
        const safeChar = escapeHtml(player.character || 'HUMAN');
        const safeInitial = escapeHtml((player.name || '?').substring(0, 1));
        slot.className = 'slot-card occupied' + (isMe ? ' is-me' : '');
        slot.innerHTML = `
          <div class="slot-avatar char-${safeChar}" style="box-shadow: 0 0 10px ${ringColor}; border-color: ${ringColor};">${safeInitial}</div>
          <div style="font-weight: bold; font-size: 1.1rem;">${escapeHtml(player.name)} ${isMe ? '(Bạn)' : ''}</div>
          <div style="font-size: 0.85rem; color: ${ringColor}; font-weight: bold;">P${i + 1} • ${safeChar}</div>
          <div style="margin-top: 6px;">
            ${player.isHost ? '<span style="color: var(--accent); font-weight: bold;">👑 CHỦ PHÒNG</span>' : (player.ready ? '<span style="color: var(--success); font-weight: bold;">✔ SẴN SÀNG</span>' : '<span style="color: var(--text-muted);">Đang chờ...</span>')}
          </div>
        `;
      } else {
        slot.className = 'slot-card';
        slot.innerHTML = `
          <div class="slot-avatar" style="background: #2a2f38; color: #555;">+</div>
          <div style="color: var(--text-muted); font-size: 0.9rem;">Slot ${i + 1}</div>
          <div style="font-size: 0.8rem; color: #555;">Đang chờ người...</div>
        `;
      }
      this.playerSlotsContainer.appendChild(slot);
    }

    // Update character selection buttons (All classes selectable, duplicate classes permitted)
    this.charButtons.forEach(btn => {
      const char = btn.getAttribute('data-char');
      const isSelected = myPlayer && myPlayer.character === char;

      btn.disabled = false;
      if (isSelected) {
        btn.classList.add('selected');
      } else {
        btn.classList.remove('selected');
      }
    });
  }

  initShop() {
    if (this.btnResultSkip) {
      this.btnResultSkip.addEventListener('click', () => {
        this.hideWaveResult();
      });
    }

    if (this.shopTabsBar) {
      this.shopTabsBar.addEventListener('click', (e) => {
        const btn = e.target.closest('.shop-tab');
        if (btn && btn.dataset && btn.dataset.tab) {
          this.switchShopTab(btn.dataset.tab);
        }
      });
    }

    if (this.btnShopBuy) {
      this.btnShopBuy.addEventListener('click', () => {
        this.triggerBuySelected();
      });
    }

    if (this.btnShopReady) {
      this.btnShopReady.addEventListener('click', () => {
        this.toggleReady();
      });
    }

    if (this.shopItemList) {
      this.shopItemList.addEventListener('click', (e) => {
        const card = e.target.closest('.shop-item-card');
        if (card && card.dataset && card.dataset.id) {
          this.selectShopItem(card.dataset.id);
        }
      });
    }

    if (this.btnDonate10) {
      this.btnDonate10.addEventListener('click', () => {
        if (typeof this.onShopDonate === 'function') {
          this.onShopDonate(10);
        }
      });
    }

    if (this.btnDonate50) {
      this.btnDonate50.addEventListener('click', () => {
        if (typeof this.onShopDonate === 'function') {
          this.onShopDonate(50);
        }
      });
    }

    if (this.btnRequestCoins) {
      this.btnRequestCoins.addEventListener('click', () => {
        if (typeof this.onShopRequestCoins === 'function') {
          this.onShopRequestCoins();
        }
      });
    }

    if (this.shopTeamRoster) {
      this.shopTeamRoster.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-transfer');
        if (btn && btn.dataset) {
          const targetPlayerId = btn.dataset.to;
          const amount = parseInt(btn.dataset.amt, 10) || 10;
          if (typeof this.onShopTransfer === 'function') {
            this.onShopTransfer(targetPlayerId, amount);
          }
        }
      });
    }
  }

  showWaveResult(bonusData, waveNum, mvpData) {
    if (!this.modalWaveResult) return;
    if (this.resultWaveTitle) {
      this.resultWaveTitle.textContent = `WAVE ${waveNum || 1} HOÀN THÀNH`;
    }

    const mvp = mvpData || (bonusData && bonusData.mvp);
    if (this.resultWaveMvp) {
      if (mvp) {
        if (this.resultWaveMvp.classList) this.resultWaveMvp.classList.remove('hidden');
        this.resultWaveMvp.innerHTML = `
          <div class="result-mvp-badge">🏆 MVP WAVE ${waveNum || 1}</div>
          <div class="result-mvp-name">${escapeHtml(mvp.playerName || 'Chiến Binh')}</div>
          <div class="result-mvp-title">🎖️ ${escapeHtml(mvp.title || 'Chiến Binh Xuất Sắc')}</div>
          <div class="result-mvp-stats">
            <span>Hạ gục: <strong>${mvp.kills || 0}</strong></span>
            <span>Sát thương: <strong>${mvp.damage || 0}</strong></span>
            <span>Cứu viện: <strong>${mvp.revives || 0}</strong></span>
          </div>
        `;
      } else {
        if (this.resultWaveMvp.classList) this.resultWaveMvp.classList.add('hidden');
      }
    }

    if (this.resultWaveStats && bonusData) {
      this.resultWaveStats.innerHTML = `
        <div class="result-stat-row"><span>Thưởng hoàn thành wave:</span><strong>+${bonusData.clear || 0} 💰</strong></div>
        <div class="result-stat-row"><span>Không bị thương:</span><strong>+${bonusData.noDamage || 0} 💰</strong></div>
        <div class="result-stat-row"><span>Tốc độ vượt trội:</span><strong>+${bonusData.speed || 0} 💰</strong></div>
        <div class="result-stat-row"><span>Chuỗi Combo cao nhất:</span><strong>+${bonusData.combo || 0} 💰</strong></div>
        <div class="result-stat-row total"><span>TỔNG THƯỞNG:</span><strong>+${bonusData.total || 0} 💰</strong></div>
      `;
    }
    if (this.modalWaveResult.classList) {
      this.modalWaveResult.classList.remove('hidden');
    }
  }

  hideWaveResult() {
    if (this.modalWaveResult && this.modalWaveResult.classList) {
      this.modalWaveResult.classList.add('hidden');
    }
  }

  showShopModal(waveNum) {
    if (!this.modalShop) return;
    this.hideWaveResult();
    if (this.shopWaveBadge) {
      this.shopWaveBadge.textContent = `WAVE ${waveNum || 1} XONG`;
    }
    if (this.localPlayerCache && this.shopCoinDisplay) {
      this.shopCoinDisplay.textContent = this.localPlayerCache.coins || 0;
    }
    if (this.shopFundDisplay) {
      this.shopFundDisplay.textContent = this.teamFundCache || 0;
    }
    this.renderShopItems();
    if (this.modalShop.classList) {
      this.modalShop.classList.remove('hidden');
    }
  }

  hideShopModal() {
    if (this.modalShop && this.modalShop.classList) {
      this.modalShop.classList.add('hidden');
    }
  }

  switchShopTab(tabKey) {
    this.currentShopTab = tabKey;
    if (this.shopTabsBar) {
      const tabs = this.shopTabsBar.querySelectorAll ? this.shopTabsBar.querySelectorAll('.shop-tab') : [];
      tabs.forEach(t => {
        if (t.classList && t.dataset) {
          t.classList.toggle('active', t.dataset.tab === tabKey);
        }
      });
    }
    this.selectedShopItemId = null;
    this.renderShopItems();
  }

  renderShopItems() {
    if (!this.shopItemList) return;
    const metadata = (SHOP_CATALOG && SHOP_CATALOG.ITEM_METADATA) ? SHOP_CATALOG.ITEM_METADATA : {};
    const costOfFn = (SHOP_CATALOG && typeof SHOP_CATALOG.costOf === 'function') ? SHOP_CATALOG.costOf : (() => 0);
    const p = this.localPlayerCache || {};
    const pClass = (p.character || 'HUMAN').toUpperCase();
    const levels = p.runLevels || {};

    const filtered = Object.values(metadata).filter(it => {
      if (this.currentShopTab === 'class') {
        return it.tab === 'class' && it.classes && it.classes.includes(pClass);
      }
      if (this.currentShopTab === 'team') {
        return it.tab === 'team' && (!it.classes || it.classes.includes(pClass));
      }
      return it.tab === this.currentShopTab;
    });

    this.shopItemList.innerHTML = '';
    if (filtered.length === 0) {
      this.shopItemList.innerHTML = '<div style="color: var(--text-muted); padding: 12px;">Không có vật phẩm trong mục này.</div>';
      return;
    }

    filtered.forEach((item, index) => {
      const lv = (item.scope === 'team' && this.teamUpgradesCache && this.teamUpgradesCache[item.id] !== undefined)
        ? this.teamUpgradesCache[item.id]
        : (levels[item.id] || 0);
      const isMaxed = Boolean(item.maxLevel && lv >= item.maxLevel);
      const price = costOfFn(item, lv);
      const isSelected = item.id === this.selectedShopItemId || (!this.selectedShopItemId && index === 0);
      if (isSelected) {
        this.selectedShopItemId = item.id;
      }

      const card = document.createElement('div');
      card.className = `shop-item-card ${isMaxed ? 'maxed' : ''} ${isSelected ? 'selected' : ''}`;
      card.dataset.id = item.id;
      card.innerHTML = `
        <span class="shop-item-icon">${item.icon || '📦'}</span>
        <div class="shop-item-info">
          <div class="shop-item-name">${item.name}</div>
          <div class="shop-item-meta">Cấp: ${lv}/${item.maxLevel || 1}</div>
        </div>
        <div class="shop-item-cost">${isMaxed ? 'MAX' : price + ' 💰'}</div>
      `;
      this.shopItemList.appendChild(card);
    });

    this.updateShopPreview();
  }

  selectShopItem(itemId) {
    this.selectedShopItemId = itemId;
    if (this.shopItemList && this.shopItemList.querySelectorAll) {
      const cards = this.shopItemList.querySelectorAll('.shop-item-card');
      cards.forEach(c => {
        if (c.classList && c.dataset) {
          c.classList.toggle('selected', c.dataset.id === itemId);
        }
      });
    }
    this.updateShopPreview();
  }

  updateShopPreview() {
    const metadata = (SHOP_CATALOG && SHOP_CATALOG.ITEM_METADATA) ? SHOP_CATALOG.ITEM_METADATA : {};
    const costOfFn = (SHOP_CATALOG && typeof SHOP_CATALOG.costOf === 'function') ? SHOP_CATALOG.costOf : (() => 0);
    const item = metadata[this.selectedShopItemId];
    if (!item) return;

    const p = this.localPlayerCache || {};
    const levels = p.runLevels || {};
    const lv = (item.scope === 'team' && this.teamUpgradesCache && this.teamUpgradesCache[item.id] !== undefined)
      ? this.teamUpgradesCache[item.id]
      : (levels[item.id] || 0);
    const isMaxed = Boolean(item.maxLevel && lv >= item.maxLevel);
    const price = costOfFn(item, lv);
    const currentCoins = item.scope === 'team' ? (this.teamFundCache || 0) : (p.coins || 0);

    if (this.previewItemName) this.previewItemName.textContent = item.name;
    if (this.previewItemLevel) this.previewItemLevel.textContent = `Lv ${lv}/${item.maxLevel || 1}`;
    if (this.previewItemDesc) this.previewItemDesc.textContent = item.desc || '';
    if (this.previewStatDiff) {
      this.previewStatDiff.textContent = isMaxed
        ? `Đã đạt cấp tối đa (${item.formatStat ? item.formatStat(lv) : 'MAX'})`
        : (item.formatDiff ? item.formatDiff(lv) : '--');
    }
    if (this.previewCostDisplay) {
      if (isMaxed) {
        this.previewCostDisplay.textContent = 'ĐÃ ĐẠT TỐI ĐA';
      } else {
        const walletLabel = item.scope === 'team' ? ' (Quỹ đội)' : '';
        this.previewCostDisplay.textContent = `Giá: ${price} 💰${walletLabel}`;
      }
    }
    if (this.btnShopBuy) {
      this.btnShopBuy.disabled = isMaxed || currentCoins < price;
      this.btnShopBuy.textContent = isMaxed ? 'ĐÃ TỐI ĐA' : 'MUA (ENTER)';
    }
  }

  triggerBuySelected() {
    if (!this.selectedShopItemId) return;
    if (typeof this.onShopBuy === 'function') {
      this.onShopBuy(this.selectedShopItemId);
    }
  }

  toggleReady() {
    this.isLocalReadyForWave = !this.isLocalReadyForWave;
    if (this.btnShopReady) {
      this.btnShopReady.textContent = this.isLocalReadyForWave ? 'ĐÃ SẴN SÀNG (SPACE)' : 'SẴN SÀNG (SPACE)';
      if (this.btnShopReady.classList) {
        this.btnShopReady.classList.toggle('btn-success', !this.isLocalReadyForWave);
        this.btnShopReady.classList.toggle('btn-secondary', this.isLocalReadyForWave);
      }
    }
    if (typeof this.onShopReady === 'function') {
      this.onShopReady(this.isLocalReadyForWave);
    }
  }

  updateShopTimer(seconds) {
    if (this.shopTimerDisplay) {
      const s = Math.max(0, Math.ceil(seconds || 0));
      this.shopTimerDisplay.textContent = `${s}s`;
    }
  }

  updateShopTeamRoster(players) {
    if (!this.shopTeamRoster || !Array.isArray(players)) return;
    this.shopTeamRoster.innerHTML = '';
    const myId = (this.localPlayerCache && this.localPlayerCache.id) || null;
    players.forEach(p => {
      const isMe = p.id === myId;
      const pill = document.createElement('div');
      pill.className = `shop-teammate-pill ${p.isWaveReady ? 'ready' : ''}`;
      const transferBtns = !isMe ? `
        <button class="btn-transfer" data-to="${escapeHtml(p.id)}" data-amt="10" title="Tặng 10 coin">+10💰</button>
        <button class="btn-transfer" data-to="${escapeHtml(p.id)}" data-amt="50" title="Tặng 50 coin">+50💰</button>
      ` : '';
      pill.innerHTML = `<span>${escapeHtml(p.name)} (${p.coins || 0}💰):</span> <strong>${p.isWaveReady ? '✔ Sẵn sàng' : '🛒 Đang mua'}</strong>${transferBtns}`;
      this.shopTeamRoster.appendChild(pill);
    });
  }

  handlePhaseChange(phase, gameState, localPlayer) {
    if (phase === 'RESULT') {
      this.showWaveResult(gameState.lastWaveBonus, gameState.wave, gameState.lastWaveMvp);
    } else if (phase === 'SHOP') {
      this.isLocalReadyForWave = false;
      if (this.btnShopReady) {
        this.btnShopReady.textContent = 'SẴN SÀNG (SPACE)';
        this.btnShopReady.className = 'btn btn-success btn-ready';
      }
      this.showShopModal(gameState.wave);
    } else if (phase === 'COUNTDOWN') {
      this.hideShopModal();
      this.hideWaveResult();
    } else if (phase === 'COMBAT') {
      this.hideShopModal();
      this.hideWaveResult();
    }
  }

  updateHUD(gameState, localPlayerId) {
    if (!gameState) return;

    // Find local player safely (fallback to first player or by id)
    const localPlayer = (gameState.players && gameState.players.find(p => p.id === localPlayerId)) ||
                        (gameState.players && gameState.players[0]) || null;
    this.localPlayerCache = localPlayer;

    // Update Team Fund & Upgrades cache
    if (gameState.fund !== undefined) {
      this.teamFundCache = gameState.fund;
      if (this.shopFundDisplay) {
        this.shopFundDisplay.textContent = String(gameState.fund || 0);
      }
    }
    if (gameState.teamUpgrades) {
      this.teamUpgradesCache = gameState.teamUpgrades;
    }

    // Revive Channeling HUD
    if (this.hudReviveOverlay) {
      if (localPlayer && localPlayer.revivingTarget && localPlayer.reviveProgress > 0) {
        if (this.hudReviveOverlay.classList) this.hudReviveOverlay.classList.remove('hidden');
        const dur = localPlayer.reviveDuration || 2.0;
        const pct = Math.min(100, Math.round((localPlayer.reviveProgress / dur) * 100));
        if (this.hudReviveFill) {
          this.hudReviveFill.style.width = `${pct}%`;
        }
      } else {
        if (this.hudReviveOverlay.classList) this.hudReviveOverlay.classList.add('hidden');
      }
    }

    // Update Coin HUD & Shop Display
    if (localPlayer) {
      if (this.hudCoinCount) {
        this.hudCoinCount.textContent = String(localPlayer.coins || 0);
      }
      if (this.shopCoinDisplay) {
        this.shopCoinDisplay.textContent = String(localPlayer.coins || 0);
      }
    }

    // Phase management: RESULT, SHOP, COUNTDOWN, COMBAT
    if (gameState.phase && gameState.phase !== this.lastRenderedPhase) {
      this.handlePhaseChange(gameState.phase, gameState, localPlayer);
      this.lastRenderedPhase = gameState.phase;
    }
    if (gameState.phase === 'SHOP') {
      this.updateShopTimer(gameState.phaseTimer);
      this.updateShopTeamRoster(gameState.players || []);
    }

    // 1. Team Roster (pooled per player ID + dirty-checked to avoid 60 FPS DOM thrashing)
    const players = gameState.players || [];
    const idsKey = players.map((p, idx) => `${p.id !== undefined ? p.id : 'p'}_${idx}`).join(',');
    if (idsKey !== this.lastTeamIdsKey) {
      this.hudTeamList.innerHTML = '';
      this.teamRowCache.clear();
      this.lastTeamIdsKey = idsKey;
      for (let i = 0; i < players.length; i++) {
        const rowId = `${players[i].id !== undefined ? players[i].id : 'p'}_${i}`;
        const row = document.createElement('div');
        row.className = 'teammate-row';
        this.hudTeamList.appendChild(row);
        this.teamRowCache.set(rowId, { row, key: '' });
      }
    }

    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      const rowId = `${p.id !== undefined ? p.id : 'p'}_${i}`;
      const isMe = p.id === localPlayerId;
      const hpPercent = Math.max(0, (p.hp / p.maxHp) * 100);
      const ultPct = Math.floor(Math.min(100, p.ultCharge || 0));
      const ultReady = ultPct >= 100;
      const maxArmor = p.maxArmor || 0;
      const armor = Math.max(0, p.armor || 0);
      const armorPercent = maxArmor > 0 ? Math.max(0, Math.min(100, (armor / maxArmor) * 100)) : 0;
      const maxMana = p.maxMana || 0;
      const manaVal = Math.max(0, Math.floor(p.mana || 0));
      const manaPct = maxMana > 0 ? Math.max(0, Math.min(100, (manaVal / maxMana) * 100)) : 0;

      const rowKey = `${p.name}|${p.character || 'HUMAN'}|${isMe ? 1 : 0}|${p.hp}/${p.maxHp}|${armor}/${maxArmor}|${manaVal}/${maxMana}|${ultPct}|${p.isDowned ? 1 : 0}`;
      const cached = this.teamRowCache.get(rowId);
      if (!cached || cached.key === rowKey) continue;
      cached.key = rowKey;

      const ultBadge = `<span class="teammate-ult-badge ${ultReady ? 'ready' : ''}">${ultReady ? '⚡ READY' : ultPct + '%'}</span>`;
      const armorBarHtml = maxArmor > 0 ? `
        <div class="teammate-armor-bar" title="Giáp: ${armor}/${maxArmor}">
          <div class="teammate-armor-fill" style="width: ${armorPercent}%;"></div>
        </div>
      ` : '';
      const statText = p.isDowned
        ? '🚨 GỤC'
        : (maxArmor > 0 ? `${p.hp} HP • ${armor} AP` : `${p.hp} HP`);
      const manaBarHtml = maxMana > 0 ? `
        <div class="teammate-mana-bar" title="Mana: ${manaVal}/${maxMana}">
          <div class="teammate-mana-fill" style="width: ${manaPct}%;"></div>
        </div>
      ` : '';
      const badgeHtml = maxMana > 0
        ? `<span class="teammate-ult-badge">${manaVal} MP</span>`
        : ultBadge;

      cached.row.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 2px;">
          <span style="font-weight: bold; font-size: 0.85rem;">${escapeHtml(p.name)} ${isMe ? '(Bạn)' : ''}</span>
          <span style="font-size: 0.7rem; color: var(--text-muted);">${escapeHtml(p.character || 'HUMAN')}</span>
        </div>
        <div style="flex: 1; display: flex; flex-direction: column; gap: 3px;">
          <div class="teammate-hp-bar">
            <div class="teammate-hp-fill" style="width: ${hpPercent}%; background: ${p.isDowned ? 'var(--danger)' : 'var(--success)'};"></div>
          </div>
          ${armorBarHtml}
          ${manaBarHtml}
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="font-family: monospace; font-size: 0.8rem;">${statText}</span>
          ${badgeHtml}
        </div>
      `;
    }

    // 2. Wave Announcement
    if (gameState.phase === 'COUNTDOWN') {
      this.hudWaveTitle.textContent = `WAVE ${gameState.wave}`;
      this.hudWaveTitle.style.color = 'var(--accent)';
      this.hudWaveSub.textContent = `Bắt đầu sau: ${Math.ceil(gameState.phaseTimer || 3)} giây`;
    } else if (gameState.phase === 'SHOP') {
      this.hudWaveTitle.textContent = 'CỬA HÀNG TIẾP TẾ';
      this.hudWaveTitle.style.color = '#00e5ff';
      this.hudWaveSub.textContent = `Thời gian mua sắm: ${Math.ceil(gameState.phaseTimer || 30)}s`;
    } else if (gameState.state === 'INTERMISSION') {
      this.hudWaveTitle.textContent = 'CHUẨN BỊ ĐỢT TIẾP';
      this.hudWaveTitle.style.color = 'var(--accent)';
      this.hudWaveSub.textContent = `Bắt đầu sau: ${gameState.intermissionTimer} giây (Hãy đặt thêm Barricade!)`;
    } else {
      this.hudWaveTitle.textContent = `WAVE ${gameState.wave}`;
      this.hudWaveTitle.style.color = 'var(--primary)';
      this.hudWaveSub.textContent = `ZOMBIES CÒN LẠI: ${gameState.zombiesLeft}`;
    }

    // 3. Combo Meter
    if (localPlayer) {
      this.hudComboText.textContent = `x${localPlayer.combo}`;
      const comboRatio = localPlayer.comboMaxTime > 0 ? (localPlayer.comboTimer / localPlayer.comboMaxTime) * 100 : 0;
      this.hudComboFill.style.width = `${Math.max(0, Math.min(100, comboRatio))}%`;

      // 4. Weapons Ammo & Active Slot / Skills Bar
      const playerMaxCombo = Math.max(localPlayer.maxCombo || 1, localPlayer.combo || 1);

      if (localPlayer.character === 'MAGE') {
        if (this.hudBarMode !== 'MAGE') this.setWeaponsBarMode('MAGE');
        const ms = localPlayer.mageState;
        const currentMana = localPlayer.mana || 0;

        this.mageSkillDefinitions.forEach(s => {
          const { slotEl, ammoEl, cdEl, cdText } = this.getHudSlotRefs(s.id);
          const sk = ms && ms.skills ? ms.skills[s.id] : null;
          const isUnlocked = Boolean((sk && sk.unlocked) || (playerMaxCombo >= s.unlockCombo) || s.key === 1);
          if (!slotEl) return;

          const isShieldActive = s.key === 7 && Boolean(ms && ms.manaShieldActive);
          slotEl.classList.toggle('active', s.key === 1 || isShieldActive);
          slotEl.classList.toggle('locked', !isUnlocked);
          slotEl.classList.toggle('no-mana', isUnlocked && currentMana < s.manaCost);

          if (!isUnlocked) {
            if (ammoEl) ammoEl.textContent = `x${s.unlockCombo} 🔒`;
            if (cdEl) { cdEl.classList.add('hidden'); cdEl.textContent = ''; }
            if (cdText) cdText.textContent = '';
            return;
          }

          if (s.key === 1) {
            if (ammoEl) ammoEl.textContent = '∞';
          } else if (s.key === 8) {
            const cd = sk && sk.cooldown > 0 ? sk.cooldown : 0;
            if (cd > 0) {
              const cdStr = `${cd.toFixed(1)}s`;
              if (ammoEl) ammoEl.textContent = cdStr;
            } else {
              if (ammoEl) ammoEl.textContent = currentMana >= 100 ? 'READY' : `${s.manaCost} MP`;
            }
          } else {
            if (ammoEl) ammoEl.textContent = `${s.manaCost} MP`;
          }
          const cd = sk && sk.cooldown > 0 ? sk.cooldown : 0;
          if (cd > 0) {
            const cdStr = `${cd.toFixed(1)}s`;
            if (cdEl) { cdEl.classList.remove('hidden'); cdEl.textContent = cdStr; }
            if (cdText) cdText.textContent = cdStr;
          } else {
            if (cdEl) { cdEl.classList.add('hidden'); cdEl.textContent = ''; }
            if (cdText) cdText.textContent = '';
          }
        });
      } else if (localPlayer.character === 'WARRIOR') {
        if (this.hudBarMode !== 'WARRIOR') {
          this.setWeaponsBarMode('WARRIOR');
        }

        const ws = localPlayer.warriorState;
        const activeStance = ws ? ws.activeStance : 'BERSERKER_STANCE';
        const furyStacks = ws ? (ws.furyStacks || 0) : 0;

        this.warriorSkillDefinitions.forEach(s => {
          const { slotEl, ammoEl, cdEl, cdText } = this.getHudSlotRefs(s.id);
          const sk = ws && ws.skills ? ws.skills[s.id] : null;

          const isUnlocked = Boolean(
            (sk && sk.unlocked) ||
            (playerMaxCombo >= s.unlockCombo) ||
            (s.id === 'BERSERKER_STANCE')
          );

          if (!slotEl) return;

          // Highlight active stance for slots 1 and 2
          if (s.key === 1 || s.key === 2) {
            if (activeStance === s.id) {
              slotEl.classList.add('active');
            } else {
              slotEl.classList.remove('active');
            }
          } else {
            slotEl.classList.remove('active');
          }

          if (isUnlocked) {
            slotEl.classList.remove('locked');

            if (s.key === 1) {
              if (ammoEl) {
                ammoEl.textContent = furyStacks > 0 ? `⚡x${furyStacks}` : 'STANCE';
                ammoEl.style.color = furyStacks > 0 ? '#ff3d00' : 'var(--accent)';
              }
            } else if (s.key === 2) {
              if (ammoEl) {
                ammoEl.textContent = 'STANCE';
                ammoEl.style.color = 'var(--accent)';
              }
            } else if (s.key >= 3 && s.key <= 7) {
              const cd = sk && sk.cooldown > 0 ? sk.cooldown : 0;
              if (cd > 0) {
                const cdStr = `${cd.toFixed(1)}s`;
                if (cdEl) {
                  cdEl.classList.remove('hidden');
                  cdEl.textContent = cdStr;
                }
                if (cdText) cdText.textContent = cdStr;
                if (ammoEl) ammoEl.textContent = cdStr;
              } else {
                if (cdEl) {
                  cdEl.classList.add('hidden');
                  cdEl.textContent = '';
                }
                if (cdText) cdText.textContent = '';
                if (ammoEl) ammoEl.textContent = 'READY';
              }
            } else if (s.key === 8) {
              // Avatar of War
              if (ws && ws.avatarActive) {
                const rem = ws.avatarTimer !== undefined ? ws.avatarTimer : 0;
                const remStr = `${rem.toFixed(1)}s`;
                if (cdEl) {
                  cdEl.classList.remove('hidden');
                  cdEl.textContent = remStr;
                }
                if (cdText) cdText.textContent = remStr;
                if (ammoEl) ammoEl.textContent = 'ACTIVE';
              } else {
                if (cdEl) {
                  cdEl.classList.add('hidden');
                  cdEl.textContent = '';
                }
                if (cdText) cdText.textContent = '';
                const pct = Math.floor(Math.min(100, ((localPlayer.ultCharge || 0) / (localPlayer.ultMaxCharge || 100)) * 100));
                if (ammoEl) ammoEl.textContent = pct >= 100 ? 'READY' : `${pct}%`;
              }
            }
          } else {
            slotEl.classList.add('locked');
            if (ammoEl) ammoEl.textContent = `x${s.unlockCombo} 🔒`;
            if (cdEl) {
              cdEl.classList.add('hidden');
              cdEl.textContent = '';
            }
          }
        });

      } else {
        if (this.hudBarMode !== 'GUN') {
          this.setWeaponsBarMode('GUN');
        }

        this.weaponDefinitions.forEach(w => {
          const { slotEl, ammoEl } = this.getHudSlotRefs(w.id);
          const pw = localPlayer.weapons ? localPlayer.weapons[w.id] : null;

          const isUnlocked = Boolean(
            (pw && pw.unlocked) ||
            (playerMaxCombo >= w.unlockCombo) ||
            (w.id === 'PISTOL')
          );

          if (slotEl && ammoEl) {
            if (localPlayer.selectedWeapon === w.id) {
              slotEl.classList.add('active');
            } else {
              slotEl.classList.remove('active');
            }

            if (isUnlocked) {
              slotEl.classList.remove('locked');
              if (localPlayer.hasInfiniteAmmo && w.id !== 'BARRICADE' && w.id !== 'BARREL') {
                ammoEl.textContent = '∞';
              } else if (pw && pw.ammo !== undefined) {
                ammoEl.textContent = pw.ammo === Infinity ? '∞' : pw.ammo;
              } else {
                ammoEl.textContent = w.id === 'PISTOL' ? '∞' : '0';
              }
            } else {
              slotEl.classList.add('locked');
              ammoEl.textContent = `x${w.unlockCombo} 🔒`;
            }
          }
        });
      }

      // 4.5 Ultimate Meter HUD
      if (this.hudUltContainer && this.hudUltFill && this.hudUltStatus) {
        const char = localPlayer.character || 'HUMAN';
        const meta = this.ultimateMeta[char] || this.ultimateMeta.HUMAN;
        if (this.hudUltName) this.hudUltName.textContent = meta.name;

        if (char === 'MAGE') {
          this.hudUltContainer.classList.add('mana-mode');
          this.hudUltContainer.classList.remove('buffed');
          const curM = Math.floor(localPlayer.mana || 0);
          const maxM = localPlayer.maxMana || 100;
          const mPct = Math.max(0, Math.min(100, Math.floor((curM / maxM) * 100)));
          this.hudUltFill.style.width = mPct + '%';
          this.hudUltStatus.textContent = `${curM} / ${maxM} MP`;
          this.hudUltContainer.classList.toggle('ready', curM >= 100);
          if (this.hudUltHint) this.hudUltHint.textContent = 'Hồi +5 Mana/giây • [F] / [Chuột Phải] / [8]: Thiên Thạch (100 MP, CD 50s)';
        } else {
          this.hudUltContainer.classList.remove('mana-mode');
          const maxC = localPlayer.ultMaxCharge || 100;
          const pct = Math.floor(Math.min(100, ((localPlayer.ultCharge || 0) / maxC) * 100));
          this.hudUltFill.style.width = pct + '%';

          if (localPlayer.character === 'WARRIOR' && localPlayer.warriorState && localPlayer.warriorState.avatarActive) {
            this.hudUltContainer.classList.add('buffed');
            this.hudUltContainer.classList.remove('ready');
            const rem = localPlayer.warriorState.avatarTimer !== undefined ? localPlayer.warriorState.avatarTimer : 0;
            this.hudUltStatus.textContent = `🔥 CHIẾN THẦN: ${rem.toFixed(1)}s`;
            if (this.hudUltHint) this.hudUltHint.textContent = 'CHIẾN THẦN ĐANG HOẠT ĐỘNG (TĂNG SÁT THƯƠNG & TỐC ĐỘ)';
          } else if (localPlayer.hasInfiniteAmmo) {
            this.hudUltContainer.classList.add('buffed');
            this.hudUltContainer.classList.remove('ready');
            this.hudUltStatus.textContent = '⚡ ĐẠN VÔ HẠN!';
            if (this.hudUltHint) this.hudUltHint.textContent = 'HÀO QUANG ĐẠN VÔ HẠN ĐANG HOẠT ĐỘNG';
          } else {
            this.hudUltContainer.classList.remove('buffed');
            if (pct >= 100) {
              this.hudUltContainer.classList.add('ready');
              this.hudUltStatus.textContent = 'SẴN SÀNG!';
              if (this.hudUltHint) {
                if (localPlayer.character === 'WARRIOR') {
                  this.hudUltHint.textContent = 'NHẤN [F], [CHUỘT PHẢI] HOẶC PHÍM [8] KÍCH HOẠT!';
                } else {
                  this.hudUltHint.textContent = 'NHẤN [F] HOẶC [CHUỘT PHẢI] KÍCH HOẠT!';
                }
              }
            } else {
              this.hudUltContainer.classList.remove('ready');
              this.hudUltStatus.textContent = pct + '%';
              if (this.hudUltHint) this.hudUltHint.textContent = '[F] hoặc [Chuột Phải] (Cần 100%)';
            }
          }
        }
      }
    }

    // 5. Game Over Modal
    if (gameState.state === 'GAMEOVER') {
      this.modalGameOver.classList.remove('hidden');
      const waveEl = this.goWaveReached || document.getElementById('go-wave-reached');
      const scoreEl = this.goTotalScore || document.getElementById('go-total-score');
      const comboEl = this.goBestCombo || document.getElementById('go-best-combo');
      if (waveEl) waveEl.textContent = `Wave ${gameState.wave}`;
      let totalScore = 0;
      let totalKills = 0;
      let bestCombo = 1;
      (gameState.players || []).forEach(p => {
        totalScore += (p.score || 0);
        totalKills += (p.kills || 0);
        const peakCombo = Math.max(p.maxCombo || 1, p.combo || 1);
        if (peakCombo > bestCombo) bestCombo = peakCombo;
      });
      if (scoreEl) scoreEl.textContent = `${totalScore} (${totalKills} Kills)`;
      if (comboEl) comboEl.textContent = `x${bestCombo}`;
    } else {
      this.modalGameOver.classList.add('hidden');
    }
  }
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeCssColor(color, fallback = '#00e5ff') {
  if (typeof color !== 'string') return fallback;
  const trimmed = color.trim();
  return /^(#[0-9a-fA-F]{3,8}|var\(--[a-zA-Z0-9-]+\))$/.test(trimmed) ? trimmed : fallback;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    UIController,
    MAGE_SKILL_DEFINITIONS,
    WARRIOR_SKILL_DEFINITIONS,
    escapeHtml,
    sanitizeCssColor
  };
}
if (typeof window !== 'undefined') {
  window.UIController = UIController;
  window.MAGE_SKILL_DEFINITIONS = MAGE_SKILL_DEFINITIONS;
  window.WARRIOR_SKILL_DEFINITIONS = WARRIOR_SKILL_DEFINITIONS;
}
