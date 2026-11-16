/**
 * @file shop_client_ui.test.js
 * @description Unit tests for Phase 1 (MVP Client UI/UX & Shop Overlay):
 * Tab navigation, item filtering by class, stat diff preview, wave result screen,
 * phase change handling in updateHUD, buy/ready actions, and procedural audio.
 */

'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');

function createMockElement(id = '', tagName = 'div') {
  const classListSet = new Set();
  const children = [];
  const attributes = {};
  const listeners = {};
  let _innerHTML = '';

  const el = {
    id,
    tagName: tagName.toUpperCase(),
    dataset: {},
    style: {},
    get innerHTML() { return _innerHTML; },
    set innerHTML(val) {
      _innerHTML = String(val);
      if (val === '') {
        children.length = 0;
      }
    },
    textContent: '',
    disabled: false,
    classList: {
      add: (...names) => names.forEach(n => classListSet.add(n)),
      remove: (...names) => names.forEach(n => classListSet.delete(n)),
      toggle: (name, force) => {
        if (force === undefined) {
          if (classListSet.has(name)) classListSet.delete(name);
          else classListSet.add(name);
        } else if (force) {
          classListSet.add(name);
        } else {
          classListSet.delete(name);
        }
      },
      contains: (name) => classListSet.has(name)
    },
    children,
    appendChild: (child) => {
      children.push(child);
      return child;
    },
    addEventListener: (event, handler) => {
      if (!listeners[event]) listeners[event] = [];
      listeners[event].push(handler);
    },
    dispatchEvent: (event) => {
      const list = listeners[event.type] || [];
      list.forEach(fn => fn(event));
    },
    closest: function (sel) {
      if (sel.startsWith('.')) {
        const cls = sel.slice(1);
        if (classListSet.has(cls)) return this;
      }
      return null;
    },
    querySelector: (sel) => null,
    querySelectorAll: function (sel) {
      if (sel.startsWith('.')) {
        const cls = sel.slice(1);
        return children.filter(c => c.classList.contains(cls));
      }
      return [];
    },
    setAttribute: (name, val) => { attributes[name] = String(val); },
    getAttribute: (name) => attributes[name] || null
  };
  return el;
}

describe('Shop Client UI & Overlay (Phase 1)', () => {
  let elements;
  let mockDoc;
  let UIController;
  let SoundManager;

  beforeEach(() => {
    elements = {};

    function getOrCreate(id, tag = 'div') {
      if (!elements[id]) {
        elements[id] = createMockElement(id, tag);
      }
      return elements[id];
    }

    const ids = [
      'screen-lobby', 'screen-room', 'hud', 'modal-gameover', 'modal-pause',
      'modal-map-preview', 'copy-toast', 'lan-ip-display', 'nickname-input',
      'room-name-input', 'rooms-list-body', 'map-selection-grid', 'selected-map-name-label',
      'room-map-banner', 'room-map-thumb-canvas', 'room-map-badge', 'room-map-name',
      'room-map-subtitle', 'room-map-desc', 'btn-change-map', 'btn-preview-current-map',
      'preview-modal-canvas', 'preview-modal-badge', 'preview-modal-title',
      'preview-modal-subtitle', 'preview-modal-desc', 'btn-close-map-preview',
      'btn-select-this-map', 'btn-create-room', 'btn-leave-room', 'btn-copy-room',
      'btn-ready', 'btn-start-game', 'btn-sound-toggle', 'btn-restart-game',
      'btn-back-lobby', 'btn-resume-game', 'btn-pause-copy', 'btn-pause-sound',
      'btn-pause-leave', 'room-title', 'player-slots-container', 'hud-team-list',
      'hud-wave-title', 'hud-wave-sub', 'hud-combo-text', 'hud-combo-fill',
      'hud-weapons-bar', 'hud-ult-container', 'hud-ult-name', 'hud-ult-status',
      'hud-ult-fill', 'hud-ult-hint', 'go-wave-reached', 'go-total-score', 'go-best-combo',
      // Phase 1 Shop Elements
      'hud-coin-count', 'modal-wave-result', 'result-wave-title', 'result-wave-stats',
      'btn-result-skip', 'modal-shop', 'shop-wave-badge', 'shop-coin-display',
      'shop-timer-display', 'shop-tabs-bar', 'shop-item-list', 'preview-item-name',
      'preview-item-level', 'preview-item-desc', 'preview-stat-diff', 'preview-cost-display',
      'btn-shop-buy', 'shop-team-roster', 'btn-shop-ready'
    ];

    ids.forEach(id => getOrCreate(id));

    mockDoc = {
      getElementById: (id) => getOrCreate(id),
      createElement: (tag) => createMockElement('', tag),
      querySelectorAll: () => []
    };

    global.document = mockDoc;
    global.window = {
      DEFAULT_MAP_ID: 'THE_ROOMS',
      SHOP_CATALOG: require('../client/js/shopCatalog.js'),
      location: { protocol: 'http:', origin: 'http://localhost:3000' }
    };

    delete require.cache[require.resolve('../client/js/ui.js')];
    delete require.cache[require.resolve('../client/js/audio.js')];
    UIController = require('../client/js/ui.js').UIController;
    SoundManager = require('../client/js/audio.js').SoundManager;
  });

  it('initializes UIController with shop elements and default tab "common"', () => {
    const ui = new UIController();
    assert.strictEqual(ui.currentShopTab, 'common');
    assert.strictEqual(ui.isLocalReadyForWave, false);
    assert.ok(ui.modalShop);
    assert.ok(ui.modalWaveResult);
  });

  it('switches shop tabs and renders filtered items accordingly', () => {
    const ui = new UIController();
    ui.localPlayerCache = {
      character: 'WARRIOR',
      coins: 300,
      runLevels: { swordDmg: 2 }
    };

    // 1. Common Tab
    ui.switchShopTab('common');
    assert.strictEqual(ui.currentShopTab, 'common');
    assert.ok(ui.shopItemList.children.length > 0);
    assert.ok(ui.shopItemList.children.some(c => c.dataset.id === 'maxHp'));

    // 2. Class Tab for Warrior
    ui.switchShopTab('class');
    assert.strictEqual(ui.currentShopTab, 'class');
    assert.ok(ui.shopItemList.children.some(c => c.dataset.id === 'swordDmg'));
    assert.ok(!ui.shopItemList.children.some(c => c.dataset.id === 'pistolDmg'));
    assert.ok(!ui.shopItemList.children.some(c => c.dataset.id === 'spellDmg'));

    // 3. Class Tab for Mage
    ui.localPlayerCache.character = 'MAGE';
    ui.renderShopItems();
    assert.ok(ui.shopItemList.children.some(c => c.dataset.id === 'spellDmg'));
    assert.ok(!ui.shopItemList.children.some(c => c.dataset.id === 'swordDmg'));
  });

  it('selectShopItem updates preview pane with "Trước -> Sau" difference and buy cost', () => {
    const ui = new UIController();
    ui.localPlayerCache = {
      character: 'HUMAN',
      coins: 100,
      runLevels: { maxHp: 1 }
    };

    ui.switchShopTab('common');
    ui.selectShopItem('maxHp');

    assert.strictEqual(ui.previewItemName.textContent, 'Máu tối đa');
    assert.strictEqual(ui.previewItemLevel.textContent, 'Lv 1/10');
    assert.ok(ui.previewStatDiff.textContent.includes('110 HP → 120 HP'));
    assert.strictEqual(ui.previewCostDisplay.textContent, 'Giá: 75 💰');
    assert.strictEqual(ui.btnShopBuy.disabled, false); // 100 >= 75
  });

  it('disables buy button if player has insufficient coins', () => {
    const ui = new UIController();
    ui.localPlayerCache = {
      character: 'HUMAN',
      coins: 40,
      runLevels: { maxHp: 1 }
    };

    ui.switchShopTab('common');
    ui.selectShopItem('maxHp'); // costs 75

    assert.strictEqual(ui.btnShopBuy.disabled, true);
  });

  it('disables buy button when item reaches maxLevel', () => {
    const ui = new UIController();
    ui.localPlayerCache = {
      character: 'HUMAN',
      coins: 5000,
      runLevels: { maxHp: 10 } // maxLevel is 10
    };

    ui.switchShopTab('common');
    ui.selectShopItem('maxHp');

    assert.strictEqual(ui.btnShopBuy.disabled, true);
    assert.ok(ui.previewStatDiff.textContent.includes('Đã đạt cấp tối đa'));
  });

  it('triggerBuySelected and toggleReady invoke registered callbacks', () => {
    const ui = new UIController();
    let boughtId = null;
    let readyState = null;

    ui.onShopBuy = (id) => { boughtId = id; };
    ui.onShopReady = (r) => { readyState = r; };

    ui.selectedShopItemId = 'runSpeed';
    ui.triggerBuySelected();
    assert.strictEqual(boughtId, 'runSpeed');

    ui.toggleReady();
    assert.strictEqual(ui.isLocalReadyForWave, true);
    assert.strictEqual(readyState, true);

    ui.toggleReady();
    assert.strictEqual(ui.isLocalReadyForWave, false);
    assert.strictEqual(readyState, false);
  });

  it('updateHUD handles phase transitions smoothly (RESULT -> SHOP -> COUNTDOWN -> COMBAT)', () => {
    const ui = new UIController();
    const mockState = {
      state: 'INTERMISSION',
      phase: 'RESULT',
      wave: 2,
      zombiesLeft: 0,
      phaseTimer: 3.5,
      lastWaveBonus: { clear: 30, noDamage: 25, speed: 10, combo: 10, total: 75 },
      players: [
        { id: 'p1', name: 'Alice', character: 'HUMAN', hp: 100, maxHp: 100, coins: 215, runLevels: {} }
      ]
    };

    // 1. RESULT Phase -> opens wave result
    ui.updateHUD(mockState, 'p1');
    assert.strictEqual(ui.modalWaveResult.classList.contains('hidden'), false);
    assert.strictEqual(ui.hudCoinCount.textContent, '215');

    // 2. SHOP Phase -> hides result, opens shop
    mockState.phase = 'SHOP';
    mockState.phaseTimer = 28.5;
    ui.updateHUD(mockState, 'p1');
    assert.strictEqual(ui.modalWaveResult.classList.contains('hidden'), true);
    assert.strictEqual(ui.modalShop.classList.contains('hidden'), false);
    assert.strictEqual(ui.shopTimerDisplay.textContent, '29s');

    // 3. COUNTDOWN Phase -> hides shop, prepares for battle
    mockState.phase = 'COUNTDOWN';
    mockState.phaseTimer = 2.8;
    ui.updateHUD(mockState, 'p1');
    assert.strictEqual(ui.modalShop.classList.contains('hidden'), true);
    assert.strictEqual(ui.modalWaveResult.classList.contains('hidden'), true);
    assert.strictEqual(ui.hudWaveTitle.textContent, 'WAVE 2');

    // 4. COMBAT Phase -> combat begins
    mockState.state = 'PLAYING';
    mockState.phase = 'COMBAT';
    ui.updateHUD(mockState, 'p1');
    assert.strictEqual(ui.modalShop.classList.contains('hidden'), true);
  });

  it('procedural audio methods execute safely without errors', () => {
    const snd = new SoundManager();
    // Test that audio methods handle headless node environment without throwing
    assert.doesNotThrow(() => snd.playCoin());
    assert.doesNotThrow(() => snd.playShopBuy(3));
    assert.doesNotThrow(() => snd.playShopError());
  });
});
