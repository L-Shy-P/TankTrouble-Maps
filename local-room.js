(() => {
  'use strict';
  if (window.__TT_LOCAL_ROOM_LOADED__) return;
  window.__TT_LOCAL_ROOM_LOADED__ = true;

  // =========================================================================
  // 1. Verified TankTrouble constants (from live index bundle)
  // =========================================================================
  const CONFIG_KEY = 'tt_local_room_config_v1';
  const LIBRARY_KEY = 'tt_custom_maze_vault_v1';
  const GROUPS_KEY = 'tt_custom_maze_groups_v1';

  const GAME_MODES = {
    CURRENT: -1,
    CLASSIC: 0,
    BOOT_CAMP: 1,
    DEATHMATCH: 2,
  };

  const COLLECTIBLE_TYPES = {
    CRATE_LASER: 0,
    CRATE_DOUBLE_BARREL: 1,
    CRATE_SHOTGUN: 2,
    CRATE_HOMING_MISSILE: 3,
    CRATE_MINE: 4,
    CRATE_GATLING_GUN: 5,
    CRATE_FRAG_BOMB: 6,
    CRATE_SHIELD: 7,
  };
  const ALL_CRATE_IDS = [0, 1, 2, 3, 4, 5, 6, 7];

  const MAZE_TYPES = { RANDOM: 0, THEMED: 1, CUSTOM: 2 };
  const MAZE_THEMES = { STANDARD: 0, HALLOWEEN: 1, CHRISTMAS: 2, COUNT: 3, RANDOM: 4 };
  const SCORE_TYPES = { KILL: 0, VICTORY: 1 };
  const COUNTER_TYPES = { TIMER_COUNTDOWN: 0, OVERTIME_COUNT_UP: 1 };
  const ZONE_TYPES = { SPAWN: 0, STORM: 3 };

  const MAZE_TILE_SIZE_M = 10;
  const MAZE_MINIMUM_TILES_PER_TANK = 5;
  const GAME_MAX_ACTIVE_PLAYERS = 8;
  const SYMMETRIC_MAX_ACTIVE_PLAYERS = 4;

  const CLASSIC_STORM_APPEAR_DURATION = 60;
  const DEATHMATCH_ROUND_DURATION = 60;
  const DEATHMATCH_RESPAWN_DURATION = 1;
  const DEATHMATCH_STORM_APPEAR_DURATION = 30;
  const ROUND_FINISHING_DURATION = 3;
  const SPAWN_ZONE_LIFETIME = 4;
  const SPAWN_ZONE_START_RADIUS = 0.3;

  const CRATE_SPAWN_DURATION_MIN = 3;
  const CRATE_SPAWN_DURATION_VARIANCE = 5;
  const CRATE_MINIMUM_TILES_TO_TANKS = 4;
  const MAX_CRATES = 3;

  const ROUND_EVENTS = {
    ROUND_ENDED: 'round ended',
    TANK_KILLED: 'tank killed',
    TANK_DESTROYED: 'tank destroyed',
  };

  const DEFAULT_CONFIG = {
    mode: GAME_MODES.CLASSIC,
    maxPlayers: 6,
    symmetric: false,
    storm: true,
    crates: [...ALL_CRATE_IDS],
    mazeTypes: { random: true, themed: true, custom: true },
    themedMode: 'random', // 'random' | 'standard' | 'halloween' | 'christmas'
    customMazeGroup: '',
    aiCount: 'auto', // 'auto' | 0..7
    autoAi: true,
  };

  // =========================================================================
  // 2. Virtual Laika AI Pool & Offline Fallback Profiles
  // =========================================================================
  const REAL_LAIKA_ID = '6148530';
  const VIRTUAL_AI_PREFIX = '__tt_local_ai_';

  const REAL_LAIKA_CONFIG = {
    name: 'Laika',
    dexterity: '0.6',
    cleverness: '0.4',
    boldness: '0.9',
    greediness: '0.2',
    determination: '0.6',
    aggressiveness: '0.9',
    vengefulness: '0.8',
  };

  const AI_PALETTES = [
    { turret: '0x4c4c4c', tread: '0xcccccc', base: '0x4c4c4c' }, // Real Laika
    { turret: '0x8c3535', tread: '0xe2b8b8', base: '0x8c3535' }, // Laika #2 (Crimson)
    { turret: '0x325a8c', tread: '0xb8cce2', base: '0x325a8c' }, // Laika #3 (Steel Blue)
    { turret: '0x2f754a', tread: '0xb6dbc4', base: '0x2f754a' }, // Laika #4 (Forest Green)
    { turret: '0x8c6d24', tread: '0xe2d4b0', base: '0x8c6d24' }, // Laika #5 (Ochre Gold)
    { turret: '0x633b85', tread: '0xcfbde0', base: '0x633b85' }, // Laika #6 (Royal Violet)
    { turret: '0x286e75', tread: '0xb2d8dc', base: '0x286e75' }, // Laika #7 (Deep Teal)
    { turret: '0x8c4d27', tread: '0xe2c4b2', base: '0x8c4d27' }, // Laika #8 (Rust Copper)
  ];

  function makeColourObj(hex) {
    return { type: 'numeric', rawValue: hex, numericValue: hex, imageValue: '' };
  }

  function makeAiDetails(playerId, username, palette) {
    return {
      playerId,
      username,
      victories: 0,
      kills: 0,
      deaths: 0,
      suicides: 0,
      experience: 0,
      surrenders: 0,
      turretColour: makeColourObj(palette.turret),
      treadColour: makeColourObj(palette.tread),
      baseColour: makeColourObj(palette.base),
      turretAccessory: '0',
      barrelAccessory: '0',
      frontAccessory: '7',
      backAccessory: '0',
      treadAccessory: '0',
      backgroundAccessory: '0',
      badge: '0',
      premium: false,
      rank: 11,
      xp: 190000,
      beta: false,
      verified: true,
      newsSubscriber: false,
      lastForumPost: null,
      guest: false,
      gmLevel: null,
      created: 1559909351,
      lastLogin: Math.floor(Date.now() / 1000),
      banned: false,
      usernameApproved: true,
      country: null,
    };
  }

  const VIRTUAL_AI_IDS = [];
  const VIRTUAL_AI_MAP = new Map();
  for (let i = 2; i <= GAME_MAX_ACTIVE_PLAYERS; i++) {
    const id = `${VIRTUAL_AI_PREFIX}${i}`;
    VIRTUAL_AI_IDS.push(id);
    VIRTUAL_AI_MAP.set(id, {
      playerId: id,
      config: { ...REAL_LAIKA_CONFIG, name: 'Laika' },
      details: makeAiDetails(id, `Laika #${i}`, AI_PALETTES[i - 1]),
    });
  }

  const REAL_LAIKA_FALLBACK_DETAILS = {
    ...makeAiDetails(REAL_LAIKA_ID, 'Laika', AI_PALETTES[0]),
    victories: 35586894,
    kills: 44778462,
    deaths: 42352142,
    suicides: 9496591,
  };

  const ALL_LOCAL_AI_IDS = [REAL_LAIKA_ID, ...VIRTUAL_AI_IDS];

  function isVirtualAiId(id) {
    return typeof id === 'string' && id.startsWith(VIRTUAL_AI_PREFIX);
  }

  function isAnyAiId(id) {
    return id === REAL_LAIKA_ID || isVirtualAiId(id);
  }

  function getAiConfig(id) {
    if (isVirtualAiId(id)) return VIRTUAL_AI_MAP.get(id)?.config || { ...REAL_LAIKA_CONFIG };
    if (id === REAL_LAIKA_ID) return { ...REAL_LAIKA_CONFIG };
    return null;
  }

  function getAiDisplayName(id) {
    if (id === REAL_LAIKA_ID) return 'Laika';
    if (isVirtualAiId(id)) return VIRTUAL_AI_MAP.get(id)?.details?.username || 'Laika';
    return String(id);
  }

  function getAiColorHex(id) {
    const idx = ALL_LOCAL_AI_IDS.indexOf(id);
    const pal = AI_PALETTES[idx >= 0 ? idx : 0];
    return '#' + pal.base.replace(/^0x/i, '');
  }

  function getAiTreadHex(id) {
    const idx = ALL_LOCAL_AI_IDS.indexOf(id);
    const pal = AI_PALETTES[idx >= 0 ? idx : 0];
    return '#' + pal.tread.replace(/^0x/i, '');
  }

  // =========================================================================
  // 3. Chained window.fetch wrapper (strict virtual AI isolation + offline)
  // =========================================================================
  function containsVirtualAi(val) {
    if (typeof val === 'string') return val.startsWith(VIRTUAL_AI_PREFIX);
    if (Array.isArray(val)) return val.some(containsVirtualAi);
    if (val && typeof val === 'object') return Object.values(val).some(containsVirtualAi);
    return false;
  }

  function jsonResponse(payload) {
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  function fetchWithTimeout(input, init, ms = 2500) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const reqInit = controller ? { ...(init || {}), signal: controller.signal } : init;
    let timer = null;
    const timeoutPromise = new Promise((_, reject) => {
      timer = setTimeout(() => {
        try { controller?.abort(); } catch (_) {}
        reject(new Error('Fetch timeout'));
      }, ms);
    });
    return Promise.race([_origFetch(input, reqInit), timeoutPromise]).finally(() => {
      if (timer !== null) clearTimeout(timer);
    });
  }

  function buildLocalAIsPayload(realList) {
    const list = Array.isArray(realList) && realList.length > 0
      ? realList.map((entry) => ({ ...entry }))
      : [{ playerId: REAL_LAIKA_ID, config: { ...REAL_LAIKA_CONFIG } }];
    const seen = new Set(list.map((entry) => String(entry.playerId)));
    for (const id of VIRTUAL_AI_IDS) {
      if (!seen.has(id)) {
        list.push({ playerId: id, config: { ...REAL_LAIKA_CONFIG, name: 'Laika' } });
        seen.add(id);
      }
    }
    return list;
  }

  const _origFetch = window.fetch.bind(window);
  window.fetch = async function ttLocalRoomFetch(input, init) {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const method = (init && init.method) || (input && input.method) || 'GET';
      if (url.includes('/ajax/') && method.toUpperCase() === 'POST' && init && typeof init.body === 'string') {
        let body = null;
        try { body = JSON.parse(init.body); } catch (_) {}
        if (body && body.jsonrpc === '2.0' && typeof body.method === 'string') {
          const rpcMethod = body.method;
          const rpcId = body.id !== undefined ? body.id : 1;
          const params = body.params;

          // Handle getAIs with timeout + offline fallback + virtual Laika registration
          if (rpcMethod === 'tanktrouble.getAIs') {
            let realAIs = null;
            try {
              const res = await fetchWithTimeout(input, init, 2500);
              const clone = res.clone();
              const data = await clone.json().catch(() => null);
              if (data?.result?.result && Array.isArray(data.result.data) && data.result.data.length > 0) {
                realAIs = data.result.data;
              }
            } catch (_) {}
            return jsonResponse({
              jsonrpc: '2.0',
              id: rpcId,
              result: {
                result: true,
                message: 'OK',
                data: buildLocalAIsPayload(realAIs),
              },
            });
          }

          // Handle getPlayerDetails: strictly isolate virtual AI IDs locally
          if (rpcMethod === 'tanktrouble.getPlayerDetails' && Array.isArray(params)) {
            const ids = params.map(String);
            const virtualIds = ids.filter(isVirtualAiId);
            const realIds = ids.filter((id) => !isVirtualAiId(id));

            if (virtualIds.length > 0 && realIds.length === 0) {
              if (ids.length === 1) {
                return jsonResponse({
                  jsonrpc: '2.0',
                  id: rpcId,
                  result: { result: true, message: 'OK', data: VIRTUAL_AI_MAP.get(ids[0]).details },
                });
              }
              const mapData = {};
              for (const id of virtualIds) mapData[id] = VIRTUAL_AI_MAP.get(id).details;
              return jsonResponse({
                jsonrpc: '2.0',
                id: rpcId,
                result: { result: true, message: 'OK', data: mapData },
              });
            }

            if (virtualIds.length > 0 && realIds.length > 0) {
              const nextBody = { ...body, params: realIds };
              let realMap = {};
              try {
                const res = await _origFetch(input, { ...init, body: JSON.stringify(nextBody) });
                const parsed = await res.json().catch(() => null);
                const d = parsed?.result?.data;
                if (d && typeof d === 'object') {
                  if (Array.isArray(realIds) && realIds.length === 1 && d.playerId) {
                    realMap[String(d.playerId)] = d;
                  } else {
                    realMap = { ...d };
                  }
                }
              } catch (_) {}
              if (realIds.includes(REAL_LAIKA_ID) && !realMap[REAL_LAIKA_ID]) {
                realMap[REAL_LAIKA_ID] = REAL_LAIKA_FALLBACK_DETAILS;
              }
              for (const id of virtualIds) {
                realMap[id] = VIRTUAL_AI_MAP.get(id).details;
              }
              return jsonResponse({
                jsonrpc: '2.0',
                id: rpcId,
                result: { result: true, message: 'OK', data: realMap },
              });
            }

            // Pure real Laika request: timeout + fall back gracefully when offline
            if (realIds.length === 1 && realIds[0] === REAL_LAIKA_ID) {
              try {
                const res = await fetchWithTimeout(input, init, 2500);
                const clone = res.clone();
                const parsed = await clone.json().catch(() => null);
                if (parsed?.result?.result && parsed.result.data) return res;
              } catch (_) {}
              return jsonResponse({
                jsonrpc: '2.0',
                id: rpcId,
                result: { result: true, message: 'OK', data: REAL_LAIKA_FALLBACK_DETAILS },
              });
            }
          }

          // Block any other RPC referencing virtual AI IDs from ever reaching the server
          if (containsVirtualAi(params)) {
            return jsonResponse({
              jsonrpc: '2.0',
              id: rpcId,
              result: { result: true, message: 'OK', data: null },
            });
          }
        }
      }
    } catch (_) {}
    return _origFetch(input, init);
  };

  // =========================================================================
  // =========================================================================
  // 4. I18N (12 languages matching Better Chat) & Theme Sync
  // =========================================================================
  const LOCAL_LANG_KEY = 'tt_local_room_lang';
  const FAB_POS_KEY = 'tt_local_blueprint_pos_v1';
  const LANG_ORDER = ['en', 'zh', 'ja', 'ko', 'ru', 'ar', 'fr', 'es', 'de', 'pt', 'vi', 'bn'];
  const LANG_LABELS = {
    en: 'English',
    zh: '简体中文',
    ja: '日本語',
    ko: '한국어',
    ru: 'Русский',
    ar: 'العربية',
    fr: 'Français',
    es: 'Español',
    de: 'Deutsch',
    pt: 'Português',
    vi: 'Tiếng Việt',
    bn: 'বাংলা',
  };

  const I18N = {
    en: {
      overlayGameMode: 'Game mode',
      overlayClassic: 'Last Tank Standing',
      overlayDeathmatch: 'Deathmatch',
      overlayMaxTanks: 'Maximum number of tanks',
      overlayLaser: 'Laser',
      overlayDoubleBarrel: 'Double barrel',
      overlayShotgun: 'Shotgun',
      overlayHomingMissile: 'Homing missile',
      overlayMine: 'Booby trap',
      overlayGatlingGun: 'Gatling gun',
      overlayFragBomb: 'Frag bomb',
      overlayShield: 'Shield',
      overlayFog: 'Fog',
      overlayMazes: 'Mazes',
      overlaySymmetric: 'Symmetric',
      overlayRandom: 'Random',
      overlayThemed: 'Themed',
      overlayCustomMazes: 'Custom mazes',
      startLocalBtn: 'Start Local Game',
      fabTitle: 'Local Room Blueprint',
      localTitle: 'Local Room',
      settingsTitle: 'Settings',
      languageLabel: 'Language',
      drawerThemeLabel: 'Panel theme',
      themeDark: 'Dark',
      themeLight: 'Light',
      aiCountLabel: 'AI bots',
      aiAuto: 'Auto',
      autoAiLabel: 'Auto-add / kick AI',
      themedModeLabel: 'Theme mode',
      themeRandom: 'All active / random',
      themeStandard: 'Standard only',
      themeHalloween: 'Halloween (year-round)',
      themeChristmas: 'Christmas (year-round)',
      customPoolLabel: 'Local map pool',
      customAllEnabled: 'All enabled local maps',
      customPoolCount: (n) => `${n} playable`,
      manageMapsBtn: 'Manage Local Maps',
      addAiBtn: '+ AI',
      removeAiBtn: '- AI',
      addAiBoxBtn: 'Add AI (Laika)',
      kickAiBtn: 'Kick AI',
      rosterTitle: 'In-game AI',
      rosterPlayers: (cur, max) => `Tanks: ${cur}/${max}`,
      rosterNoAi: 'No AI in room',
      reconfigureBtn: 'Reconfigure Room',
      autoAiShort: 'Auto AI',
      mapModalTitle: 'Local Custom Map Pool',
      mapModalHint: 'Toggle maps for Local mode only. Disabled maps remain in your vault for online play.',
      mapModalEmpty: 'No saved maps in your local vault yet.',
      mapEnabled: 'ON',
      mapDisabled: 'OFF',
      mapUnplayable: (reason) => `Unplayable: ${reason}`,
      mapMaxPlayers: (n) => `Max ${n}`,
      closeBtn: 'Close',
      enableAllBtn: 'Enable All',
      disableAllBtn: 'Disable All',
      overlayRanked: 'Ranked',
      overlayStartOnline: 'Start game',
      overlayGetPremium: 'Get premium membership',
      overlayPremiumMsg: 'These settings require a premium membership',
      showTranslationLabel: 'Show translation',
      openLocalRoomBtn: 'Open Local Room',
    },
    zh: {
      overlayGameMode: '游戏模式',
      overlayClassic: '经典生存',
      overlayDeathmatch: '死亡竞赛',
      overlayMaxTanks: '最大坦克数量',
      overlayLaser: '激光',
      overlayDoubleBarrel: '双管炮',
      overlayShotgun: '霰弹枪',
      overlayHomingMissile: '追踪导弹',
      overlayMine: '地雷',
      overlayGatlingGun: '加特林',
      overlayFragBomb: '破片炸弹',
      overlayShield: '护盾',
      overlayFog: '毒雾',
      overlayMazes: '地图类型',
      overlaySymmetric: '对称地图',
      overlayRandom: '随机地图',
      overlayThemed: '主题地图',
      overlayCustomMazes: '自定义地图',
      startLocalBtn: '开始本地游戏',
      fabTitle: '本地房间蓝图',
      localTitle: '本地房间',
      settingsTitle: '设置',
      languageLabel: '语言',
      drawerThemeLabel: '面板主题',
      themeDark: '深色',
      themeLight: '浅色',
      aiCountLabel: 'AI 数量',
      aiAuto: '自动',
      autoAiLabel: '自动补 AI / 满员自动踢出',
      themedModeLabel: '主题模式',
      themeRandom: '全部/随机',
      themeStandard: '仅标准地图',
      themeHalloween: '万圣节（全年可用）',
      themeChristmas: '圣诞节（全年可用）',
      customPoolLabel: '本地地图池',
      customAllEnabled: '全部本地已启用地图',
      customPoolCount: (n) => `${n} 张可用`,
      manageMapsBtn: '管理本地地图',
      addAiBtn: '+ AI',
      removeAiBtn: '- AI',
      addAiBoxBtn: '添加 AI (Laika)',
      kickAiBtn: '踢出 AI',
      rosterTitle: '对局 AI',
      rosterPlayers: (cur, max) => `坦克数：${cur}/${max}`,
      rosterNoAi: '房间内暂无 AI',
      reconfigureBtn: '重新配置房间',
      autoAiShort: '自动 AI',
      mapModalTitle: '本地自定义地图池',
      mapModalHint: '开关仅影响本地模式，不会影响地图库或在线对战。',
      mapModalEmpty: '本地地图库中暂无保存的地图。',
      mapEnabled: '启用',
      mapDisabled: '禁用',
      mapUnplayable: (reason) => `不可用：${reason}`,
      mapMaxPlayers: (n) => `最多 ${n} 人`,
      closeBtn: '关闭',
      enableAllBtn: '全部启用',
      disableAllBtn: '全部禁用',
      overlayRanked: '排位赛',
      overlayStartOnline: '开始游戏',
      overlayGetPremium: '获取会员资格',
      overlayPremiumMsg: '这些设置需要会员资格',
      showTranslationLabel: '显示翻译',
      openLocalRoomBtn: '打开本地房间',
    },
    ja: {
      overlayGameMode: 'ゲームモード',
      overlayClassic: 'クラシック',
      overlayDeathmatch: 'デスマッチ',
      overlayMaxTanks: '最大タンク数',
      overlayLaser: 'レーザー',
      overlayDoubleBarrel: '二連砲',
      overlayShotgun: 'ショットガン',
      overlayHomingMissile: '誘導ミサイル',
      overlayMine: 'ブービートラップ',
      overlayGatlingGun: 'ガトリング砲',
      overlayFragBomb: 'フラグボム',
      overlayShield: 'シールド',
      overlayFog: '霧 / 嵐',
      overlayMazes: '迷路タイプ',
      overlaySymmetric: '対称マップ',
      overlayRandom: 'ランダム',
      overlayThemed: 'テーマ',
      overlayCustomMazes: 'カスタム迷路',
      startLocalBtn: 'ローカル開始',
      fabTitle: 'ローカル設定',
      localTitle: 'ローカルルーム',
      settingsTitle: '設定',
      languageLabel: '言語',
      drawerThemeLabel: 'テーマ',
      themeDark: 'ダーク',
      themeLight: 'ライト',
      aiCountLabel: 'AI数',
      aiAuto: '自動',
      autoAiLabel: 'AI自動追加/自動追放',
      themedModeLabel: 'テーマモード',
      themeRandom: 'すべて / ランダム',
      themeStandard: '標準のみ',
      themeHalloween: 'ハロウィン (通年)',
      themeChristmas: 'クリスマス (通年)',
      customPoolLabel: 'ローカルマップ',
      customAllEnabled: '有効な全マップ',
      customPoolCount: (n) => `${n} 使用可能`,
      manageMapsBtn: 'マップ管理',
      addAiBtn: '+ AI',
      removeAiBtn: '- AI',
      addAiBoxBtn: 'AIを追加 (Laika)',
      kickAiBtn: 'AIを追放',
      rosterTitle: '試合中のAI',
      rosterPlayers: (cur, max) => `タンク: ${cur}/${max}`,
      rosterNoAi: 'AIはいません',
      reconfigureBtn: 'ルーム再設定',
      autoAiShort: '自動AI',
      mapModalTitle: 'ローカルマッププール',
      mapModalHint: 'ローカルモードのみに適用されます。',
      mapModalEmpty: '保存されたマップがありません。',
      mapEnabled: 'ON',
      mapDisabled: 'OFF',
      mapUnplayable: (reason) => `使用不可: ${reason}`,
      mapMaxPlayers: (n) => `最大 ${n}`,
      closeBtn: '閉じる',
      enableAllBtn: 'すべて有効',
      disableAllBtn: 'すべて無効',
      overlayRanked: 'ランク戦',
      overlayStartOnline: 'ゲーム開始',
      overlayGetPremium: 'プレミアムを入手',
      overlayPremiumMsg: 'これらの設定にはプレミアムが必要です',
      showTranslationLabel: '翻訳を表示',
      openLocalRoomBtn: 'ローカルルームを開く',
    },
    ko: {
      overlayGameMode: '게임 모드',
      overlayClassic: '클래식',
      overlayDeathmatch: '데스매치',
      overlayMaxTanks: '최대 탱크 수',
      overlayLaser: '레이저',
      overlayDoubleBarrel: '더블 배럴',
      overlayShotgun: '샷건',
      overlayHomingMissile: '유도 미사일',
      overlayMine: '부비트랩',
      overlayGatlingGun: '개틀링 건',
      overlayFragBomb: '파편 폭탄',
      overlayShield: '방어막',
      overlayFog: '안개 / 폭풍',
      overlayMazes: '미로 유형',
      overlaySymmetric: '대칭 맵',
      overlayRandom: '무작위',
      overlayThemed: '테마',
      overlayCustomMazes: '커스텀 맵',
      startLocalBtn: '로컬 게임 시작',
      fabTitle: '로컬 방 블루프린트',
      localTitle: '로컬 방',
      settingsTitle: '설정',
      languageLabel: '언어',
      drawerThemeLabel: '패널 테마',
      themeDark: '다크',
      themeLight: '라이트',
      aiCountLabel: 'AI 봇',
      aiAuto: '자동',
      autoAiLabel: 'AI 자동 추가 / 자동 추방',
      themedModeLabel: '테마 모드',
      themeRandom: '전체 / 무작위',
      themeStandard: '기본만',
      themeHalloween: '할로윈 (상시)',
      themeChristmas: '크리스마스 (상시)',
      customPoolLabel: '로컬 맵 풀',
      customAllEnabled: '활성화된 모든 맵',
      customPoolCount: (n) => `${n}개 가능`,
      manageMapsBtn: '로컬 맵 관리',
      addAiBtn: '+ AI',
      removeAiBtn: '- AI',
      addAiBoxBtn: 'AI 추가 (Laika)',
      kickAiBtn: 'AI 추방',
      rosterTitle: '게임 내 AI',
      rosterPlayers: (cur, max) => `탱크: ${cur}/${max}`,
      rosterNoAi: '방에 AI 없음',
      reconfigureBtn: '방 재설정',
      autoAiShort: '자동 AI',
      mapModalTitle: '로컬 커스텀 맵 풀',
      mapModalHint: '로컬 모드에만 적용되며 온라인에는 영향을 주지 않습니다.',
      mapModalEmpty: '저장된 맵이 없습니다.',
      mapEnabled: '켜짐',
      mapDisabled: '꺼짐',
      mapUnplayable: (reason) => `불가: ${reason}`,
      mapMaxPlayers: (n) => `최대 ${n}`,
      closeBtn: '닫기',
      enableAllBtn: '모두 켜기',
      disableAllBtn: '모두 끄기',
      overlayRanked: '랭크전',
      overlayStartOnline: '게임 시작',
      overlayGetPremium: '프리미엄 가입',
      overlayPremiumMsg: '이 설정은 프리미엄 멤버십이 필요합니다',
      showTranslationLabel: '번역 표시',
      openLocalRoomBtn: '로컬 방 열기',
    },
    ru: {
      overlayGameMode: 'Режим игры',
      overlayClassic: 'Последний выживший',
      overlayDeathmatch: 'Бой насмерть',
      overlayMaxTanks: 'Макс. количество танков',
      overlayLaser: 'Лазер',
      overlayDoubleBarrel: 'Двустволка',
      overlayShotgun: 'Дробовик',
      overlayHomingMissile: 'Самонавод. ракета',
      overlayMine: 'Мина',
      overlayGatlingGun: 'Пулемёт',
      overlayFragBomb: 'Осколочная бомба',
      overlayShield: 'Щит',
      overlayFog: 'Туман / Буря',
      overlayMazes: 'Лабиринты',
      overlaySymmetric: 'Симметричные',
      overlayRandom: 'Случайные',
      overlayThemed: 'Тематические',
      overlayCustomMazes: 'Свои карты',
      startLocalBtn: 'Начать локальную игру',
      fabTitle: 'Локальная комната',
      localTitle: 'Локальная комната',
      settingsTitle: 'Настройки',
      languageLabel: 'Язык',
      drawerThemeLabel: 'Тема панели',
      themeDark: 'Тёмная',
      themeLight: 'Светлая',
      aiCountLabel: 'Кол-во ИИ',
      aiAuto: 'Авто',
      autoAiLabel: 'Авто-добавление / кик ИИ',
      themedModeLabel: 'Тема карт',
      themeRandom: 'Все / случайно',
      themeStandard: 'Только стандарт',
      themeHalloween: 'Хэллоуин (весь год)',
      themeChristmas: 'Рождество (весь год)',
      customPoolLabel: 'Локальные карты',
      customAllEnabled: 'Все включённые карты',
      customPoolCount: (n) => `Доступно: ${n}`,
      manageMapsBtn: 'Управление картами',
      addAiBtn: '+ AI',
      removeAiBtn: '- AI',
      addAiBoxBtn: 'Добавить ИИ (Laika)',
      kickAiBtn: 'Кикнуть ИИ',
      rosterTitle: 'ИИ в бою',
      rosterPlayers: (cur, max) => `Танки: ${cur}/${max}`,
      rosterNoAi: 'Нет ИИ в комнате',
      reconfigureBtn: 'Настроить комнату',
      autoAiShort: 'Авто-ИИ',
      mapModalTitle: 'Пул локальных карт',
      mapModalHint: 'Переключатели влияют только на локальный режим.',
      mapModalEmpty: 'В библиотеке пока нет карт.',
      mapEnabled: 'ВКЛ',
      mapDisabled: 'ВЫКЛ',
      mapUnplayable: (reason) => `Недоступна: ${reason}`,
      mapMaxPlayers: (n) => `Макс. ${n}`,
      closeBtn: 'Закрыть',
      enableAllBtn: 'Включить все',
      disableAllBtn: 'Отключить все',
      overlayRanked: 'Рейтинг',
      overlayStartOnline: 'Начать игру',
      overlayGetPremium: 'Получить премиум',
      overlayPremiumMsg: 'Эти настройки требуют премиум-подписки',
      showTranslationLabel: 'Показывать перевод',
      openLocalRoomBtn: 'Открыть локальную комнату',
    },
    ar: {
      overlayGameMode: 'وضع اللعب',
      overlayClassic: 'آخر دبابة صامدة',
      overlayDeathmatch: 'مباراة الموت',
      overlayMaxTanks: 'أقصى عدد للدبابات',
      overlayLaser: 'ليزر',
      overlayDoubleBarrel: 'ماسورتان',
      overlayShotgun: 'شوزن',
      overlayHomingMissile: 'صاروخ موجه',
      overlayMine: 'لغم',
      overlayGatlingGun: 'رشاش جاتلينج',
      overlayFragBomb: 'قنبلة شظايا',
      overlayShield: 'درع',
      overlayFog: 'ضباب / عاصفة',
      overlayMazes: 'المتاهات',
      overlaySymmetric: 'متماثلة',
      overlayRandom: 'عشوائية',
      overlayThemed: 'موسمية',
      overlayCustomMazes: 'خرائط مخصصة',
      startLocalBtn: 'بدء اللعبة المحلية',
      fabTitle: 'مخطط الغرفة المحلية',
      localTitle: 'الغرفة المحلية',
      settingsTitle: 'الإعدادات',
      languageLabel: 'اللغة',
      drawerThemeLabel: 'سمة اللوحة',
      themeDark: 'داكن',
      themeLight: 'فاتح',
      aiCountLabel: 'عدد الذكاء',
      aiAuto: 'تلقائي',
      autoAiLabel: 'إضافة/طرد تلقائي',
      themedModeLabel: 'وضع السمة',
      themeRandom: 'الكل / عشوائي',
      themeStandard: 'عادي فقط',
      themeHalloween: 'هالوين (طوال العام)',
      themeChristmas: 'كريسماس (طوال العام)',
      customPoolLabel: 'الخرائط المحلية',
      customAllEnabled: 'كل الخرائط المفعلة',
      customPoolCount: (n) => `${n} متاحة`,
      manageMapsBtn: 'إدارة الخرائط',
      addAiBtn: '+ AI',
      removeAiBtn: '- AI',
      addAiBoxBtn: 'إضافة AI (Laika)',
      kickAiBtn: 'طرد AI',
      rosterTitle: 'الذكاء داخل الجولة',
      rosterPlayers: (cur, max) => `الدبابات: ${cur}/${max}`,
      rosterNoAi: 'لا يوجد AI',
      reconfigureBtn: 'إعادة ضبط الغرفة',
      autoAiShort: 'AI تلقائي',
      mapModalTitle: 'خرائط محلية مخصصة',
      mapModalHint: 'التبديل يؤثر على الوضع المحلي فقط.',
      mapModalEmpty: 'لا توجد خرائط محفوظة.',
      mapEnabled: 'تشغيل',
      mapDisabled: 'إيقاف',
      mapUnplayable: (reason) => `غير صالحة: ${reason}`,
      mapMaxPlayers: (n) => `الأقصى ${n}`,
      closeBtn: 'إغلاق',
      enableAllBtn: 'تفعيل الكل',
      disableAllBtn: 'تعطيل الكل',
      overlayRanked: 'تصنيفي',
      overlayStartOnline: 'ابدأ اللعبة',
      overlayGetPremium: 'احصل على العضوية المميزة',
      overlayPremiumMsg: 'تتطلب هذه الإعدادات عضوية مميزة',
      showTranslationLabel: 'إظهار الترجمة',
      openLocalRoomBtn: 'فتح الغرفة المحلية',
    },
    fr: {
      overlayGameMode: 'Mode de jeu',
      overlayClassic: 'Dernier tank debout',
      overlayDeathmatch: 'Match à mort',
      overlayMaxTanks: 'Nombre max de tanks',
      overlayLaser: 'Laser',
      overlayDoubleBarrel: 'Double canon',
      overlayShotgun: 'Fusil à pompe',
      overlayHomingMissile: 'Missile guidé',
      overlayMine: 'Piège',
      overlayGatlingGun: 'Gatling',
      overlayFragBomb: 'Bombe à frag.',
      overlayShield: 'Bouclier',
      overlayFog: 'Brouillard',
      overlayMazes: 'Labyrinthes',
      overlaySymmetric: 'Symétrique',
      overlayRandom: 'Aléatoire',
      overlayThemed: 'Thématique',
      overlayCustomMazes: 'Cartes perso.',
      startLocalBtn: 'Lancer en local',
      fabTitle: 'Plan de salle locale',
      localTitle: 'Salle locale',
      settingsTitle: 'Paramètres',
      languageLabel: 'Langue',
      drawerThemeLabel: 'Thème du panneau',
      themeDark: 'Sombre',
      themeLight: 'Clair',
      aiCountLabel: 'Bots IA',
      aiAuto: 'Auto',
      autoAiLabel: 'Ajout/retrait auto IA',
      themedModeLabel: 'Thème',
      themeRandom: 'Tous / aléatoire',
      themeStandard: 'Standard seul',
      themeHalloween: 'Halloween (annuel)',
      themeChristmas: 'Noël (annuel)',
      customPoolLabel: 'Cartes locales',
      customAllEnabled: 'Toutes activées',
      customPoolCount: (n) => `${n} jouables`,
      manageMapsBtn: 'Gérer les cartes',
      addAiBtn: '+ IA',
      removeAiBtn: '- IA',
      addAiBoxBtn: 'Ajouter IA (Laika)',
      kickAiBtn: 'Exclure IA',
      rosterTitle: 'IA en partie',
      rosterPlayers: (cur, max) => `Tanks : ${cur}/${max}`,
      rosterNoAi: 'Aucune IA',
      reconfigureBtn: 'Reconfigurer',
      autoAiShort: 'IA auto',
      mapModalTitle: 'Pool de cartes locales',
      mapModalHint: 'Affecte uniquement le mode local.',
      mapModalEmpty: 'Aucune carte enregistrée.',
      mapEnabled: 'ON',
      mapDisabled: 'OFF',
      mapUnplayable: (reason) => `Injouable : ${reason}`,
      mapMaxPlayers: (n) => `Max ${n}`,
      closeBtn: 'Fermer',
      enableAllBtn: 'Tout activer',
      disableAllBtn: 'Tout désactiver',
      overlayRanked: 'Classé',
      overlayStartOnline: 'Lancer la partie',
      overlayGetPremium: 'Devenir premium',
      overlayPremiumMsg: 'Ces paramètres nécessitent un abonnement premium',
      showTranslationLabel: 'Afficher la traduction',
      openLocalRoomBtn: 'Ouvrir la salle locale',
    },
    es: {
      overlayGameMode: 'Modo de juego',
      overlayClassic: 'Último tanque',
      overlayDeathmatch: 'Duelo a muerte',
      overlayMaxTanks: 'Máximo de tanques',
      overlayLaser: 'Láser',
      overlayDoubleBarrel: 'Doble cañón',
      overlayShotgun: 'Escopeta',
      overlayHomingMissile: 'Misil guiado',
      overlayMine: 'Trampa',
      overlayGatlingGun: 'Ametralladora',
      overlayFragBomb: 'Bomba frag.',
      overlayShield: 'Escudo',
      overlayFog: 'Niebla',
      overlayMazes: 'Laberintos',
      overlaySymmetric: 'Simétrico',
      overlayRandom: 'Aleatorio',
      overlayThemed: 'Temático',
      overlayCustomMazes: 'Mapas propios',
      startLocalBtn: 'Iniciar local',
      fabTitle: 'Plano local',
      localTitle: 'Sala local',
      settingsTitle: 'Ajustes',
      languageLabel: 'Idioma',
      drawerThemeLabel: 'Tema del panel',
      themeDark: 'Oscuro',
      themeLight: 'Claro',
      aiCountLabel: 'Bots IA',
      aiAuto: 'Auto',
      autoAiLabel: 'Auto añadir / quitar IA',
      themedModeLabel: 'Modo de tema',
      themeRandom: 'Todos / aleatorio',
      themeStandard: 'Solo estándar',
      themeHalloween: 'Halloween (todo el año)',
      themeChristmas: 'Navidad (todo el año)',
      customPoolLabel: 'Mapas locales',
      customAllEnabled: 'Todos activados',
      customPoolCount: (n) => `${n} jugables`,
      manageMapsBtn: 'Gestionar mapas',
      addAiBtn: '+ IA',
      removeAiBtn: '- IA',
      addAiBoxBtn: 'Añadir IA (Laika)',
      kickAiBtn: 'Expulsar IA',
      rosterTitle: 'IA en partida',
      rosterPlayers: (cur, max) => `Tanques: ${cur}/${max}`,
      rosterNoAi: 'Sin IA en sala',
      reconfigureBtn: 'Reconfigurar',
      autoAiShort: 'IA auto',
      mapModalTitle: 'Pool de mapas locales',
      mapModalHint: 'Solo afecta al modo local.',
      mapModalEmpty: 'No hay mapas guardados.',
      mapEnabled: 'ON',
      mapDisabled: 'OFF',
      mapUnplayable: (reason) => `No jugable: ${reason}`,
      mapMaxPlayers: (n) => `Máx ${n}`,
      closeBtn: 'Cerrar',
      enableAllBtn: 'Activar todo',
      disableAllBtn: 'Desactivar todo',
      overlayRanked: 'Clasificatoria',
      overlayStartOnline: 'Iniciar partida',
      overlayGetPremium: 'Obtener premium',
      overlayPremiumMsg: 'Estos ajustes requieren membresía premium',
      showTranslationLabel: 'Mostrar traducción',
      openLocalRoomBtn: 'Abrir sala local',
    },
    de: {
      overlayGameMode: 'Spielmodus',
      overlayClassic: 'Letzter Panzer',
      overlayDeathmatch: 'Deathmatch',
      overlayMaxTanks: 'Max. Panzeranzahl',
      overlayLaser: 'Laser',
      overlayDoubleBarrel: 'Doppellauf',
      overlayShotgun: 'Schrotflinte',
      overlayHomingMissile: 'Lenkrakete',
      overlayMine: 'Sprengfalle',
      overlayGatlingGun: 'Gatling',
      overlayFragBomb: 'Splitterbombe',
      overlayShield: 'Schild',
      overlayFog: 'Nebel',
      overlayMazes: 'Labyrinthe',
      overlaySymmetric: 'Symmetrisch',
      overlayRandom: 'Zufällig',
      overlayThemed: 'Themen',
      overlayCustomMazes: 'Eigene Karten',
      startLocalBtn: 'Lokal starten',
      fabTitle: 'Lokaler Raumplan',
      localTitle: 'Lokaler Raum',
      settingsTitle: 'Einstellungen',
      languageLabel: 'Sprache',
      drawerThemeLabel: 'Panel-Design',
      themeDark: 'Dunkel',
      themeLight: 'Hell',
      aiCountLabel: 'KI-Bots',
      aiAuto: 'Auto',
      autoAiLabel: 'KI auto hinzufügen/kicken',
      themedModeLabel: 'Themenmodus',
      themeRandom: 'Alle / zufällig',
      themeStandard: 'Nur Standard',
      themeHalloween: 'Halloween (ganzjährig)',
      themeChristmas: 'Weihnachten (ganzjährig)',
      customPoolLabel: 'Kartenpool',
      customAllEnabled: 'Alle aktivierten',
      customPoolCount: (n) => `${n} spielbar`,
      manageMapsBtn: 'Karten verwalten',
      addAiBtn: '+ KI',
      removeAiBtn: '- KI',
      addAiBoxBtn: 'KI hinzufügen (Laika)',
      kickAiBtn: 'KI kicken',
      rosterTitle: 'KI im Spiel',
      rosterPlayers: (cur, max) => `Panzer: ${cur}/${max}`,
      rosterNoAi: 'Keine KI im Raum',
      reconfigureBtn: 'Neu konfigurieren',
      autoAiShort: 'Auto-KI',
      mapModalTitle: 'Lokaler Kartenpool',
      mapModalHint: 'Gilt nur für den lokalen Modus.',
      mapModalEmpty: 'Noch keine Karten gespeichert.',
      mapEnabled: 'EIN',
      mapDisabled: 'AUS',
      mapUnplayable: (reason) => `Unspielbar: ${reason}`,
      mapMaxPlayers: (n) => `Max. ${n}`,
      closeBtn: 'Schließen',
      enableAllBtn: 'Alle an',
      disableAllBtn: 'Alle aus',
      overlayRanked: 'Rangliste',
      overlayStartOnline: 'Spiel starten',
      overlayGetPremium: 'Premium holen',
      overlayPremiumMsg: 'Diese Einstellungen erfordern Premium',
      showTranslationLabel: 'Übersetzung anzeigen',
      openLocalRoomBtn: 'Lokalen Raum öffnen',
    },
    pt: {
      overlayGameMode: 'Modo de jogo',
      overlayClassic: 'Último tanque',
      overlayDeathmatch: 'Mata-mata',
      overlayMaxTanks: 'Máx. de tanques',
      overlayLaser: 'Laser',
      overlayDoubleBarrel: 'Cano duplo',
      overlayShotgun: 'Escopeta',
      overlayHomingMissile: 'Míssil guiado',
      overlayMine: 'Armadilha',
      overlayGatlingGun: 'Metralhadora',
      overlayFragBomb: 'Bomba frag.',
      overlayShield: 'Escudo',
      overlayFog: 'Neblina',
      overlayMazes: 'Labirintos',
      overlaySymmetric: 'Simétrico',
      overlayRandom: 'Aleatório',
      overlayThemed: 'Temático',
      overlayCustomMazes: 'Mapas próprios',
      startLocalBtn: 'Iniciar local',
      fabTitle: 'Planta da sala local',
      localTitle: 'Sala local',
      settingsTitle: 'Configurações',
      languageLabel: 'Idioma',
      drawerThemeLabel: 'Tema do painel',
      themeDark: 'Escuro',
      themeLight: 'Claro',
      aiCountLabel: 'Bots IA',
      aiAuto: 'Auto',
      autoAiLabel: 'Auto add / kick IA',
      themedModeLabel: 'Modo tema',
      themeRandom: 'Todos / aleatório',
      themeStandard: 'Apenas padrão',
      themeHalloween: 'Halloween (ano todo)',
      themeChristmas: 'Natal (ano todo)',
      customPoolLabel: 'Mapas locais',
      customAllEnabled: 'Todos ativados',
      customPoolCount: (n) => `${n} jogáveis`,
      manageMapsBtn: 'Gerenciar mapas',
      addAiBtn: '+ IA',
      removeAiBtn: '- IA',
      addAiBoxBtn: 'Adicionar IA (Laika)',
      kickAiBtn: 'Expulsar IA',
      rosterTitle: 'IA na partida',
      rosterPlayers: (cur, max) => `Tanques: ${cur}/${max}`,
      rosterNoAi: 'Sem IA na sala',
      reconfigureBtn: 'Reconfigurar',
      autoAiShort: 'IA auto',
      mapModalTitle: 'Pool de mapas locais',
      mapModalHint: 'Afeta apenas o modo local.',
      mapModalEmpty: 'Nenhum mapa salvo.',
      mapEnabled: 'ON',
      mapDisabled: 'OFF',
      mapUnplayable: (reason) => `Injogável: ${reason}`,
      mapMaxPlayers: (n) => `Máx ${n}`,
      closeBtn: 'Fechar',
      enableAllBtn: 'Ativar todos',
      disableAllBtn: 'Desativar todos',
      overlayRanked: 'Ranqueado',
      overlayStartOnline: 'Iniciar jogo',
      overlayGetPremium: 'Obter premium',
      overlayPremiumMsg: 'Essas configurações exigem assinatura premium',
      showTranslationLabel: 'Mostrar tradução',
      openLocalRoomBtn: 'Abrir sala local',
    },
    vi: {
      overlayGameMode: 'Chế độ chơi',
      overlayClassic: 'Sinh tồn',
      overlayDeathmatch: 'Tử chiến',
      overlayMaxTanks: 'Số xe tăng tối đa',
      overlayLaser: 'Laser',
      overlayDoubleBarrel: 'Nòng đôi',
      overlayShotgun: 'Shotgun',
      overlayHomingMissile: 'Tên lửa dẫn đường',
      overlayMine: 'Mìn bẫy',
      overlayGatlingGun: 'Súng Gatling',
      overlayFragBomb: 'Bom mảnh',
      overlayShield: 'Khiên',
      overlayFog: 'Sương mù / Bão',
      overlayMazes: 'Loại bản đồ',
      overlaySymmetric: 'Đối xứng',
      overlayRandom: 'Ngẫu nhiên',
      overlayThemed: 'Chủ đề',
      overlayCustomMazes: 'Bản đồ tùy chỉnh',
      startLocalBtn: 'Bắt đầu Local',
      fabTitle: 'Bản thiết kế Local',
      localTitle: 'Phòng Local',
      settingsTitle: 'Cài đặt',
      languageLabel: 'Ngôn ngữ',
      drawerThemeLabel: 'Giao diện',
      themeDark: 'Tối',
      themeLight: 'Sáng',
      aiCountLabel: 'Số AI',
      aiAuto: 'Tự động',
      autoAiLabel: 'Tự thêm / kick AI',
      themedModeLabel: 'Chủ đề map',
      themeRandom: 'Tất cả / ngẫu nhiên',
      themeStandard: 'Chỉ map chuẩn',
      themeHalloween: 'Halloween (quanh năm)',
      themeChristmas: 'Giáng sinh (quanh năm)',
      customPoolLabel: 'Kho map Local',
      customAllEnabled: 'Tất cả map đang bật',
      customPoolCount: (n) => `${n} khả dụng`,
      manageMapsBtn: 'Quản lý map Local',
      addAiBtn: '+ AI',
      removeAiBtn: '- AI',
      addAiBoxBtn: 'Thêm AI (Laika)',
      kickAiBtn: 'Kick AI',
      rosterTitle: 'AI trong trận',
      rosterPlayers: (cur, max) => `Xe tăng: ${cur}/${max}`,
      rosterNoAi: 'Không có AI',
      reconfigureBtn: 'Cấu hình lại phòng',
      autoAiShort: 'Tự động AI',
      mapModalTitle: 'Kho map tùy chỉnh Local',
      mapModalHint: 'Chỉ áp dụng cho chế độ Local.',
      mapModalEmpty: 'Chưa có map nào trong kho.',
      mapEnabled: 'BẬT',
      mapDisabled: 'TẮT',
      mapUnplayable: (reason) => `Không chơi được: ${reason}`,
      mapMaxPlayers: (n) => `Tối đa ${n}`,
      closeBtn: 'Đóng',
      enableAllBtn: 'Bật tất cả',
      disableAllBtn: 'Tắt tất cả',
      overlayRanked: 'Xếp hạng',
      overlayStartOnline: 'Bắt đầu trận',
      overlayGetPremium: 'Mua gói premium',
      overlayPremiumMsg: 'Cài đặt này yêu cầu gói thành viên premium',
      showTranslationLabel: 'Hiển thị bản dịch',
      openLocalRoomBtn: 'Mở phòng Local',
    },
    bn: {
      overlayGameMode: 'গেম মোড',
      overlayClassic: 'শেষ ট্যাঙ্ক',
      overlayDeathmatch: 'ডেথম্যাচ',
      overlayMaxTanks: 'সর্বোচ্চ ট্যাঙ্ক',
      overlayLaser: 'লেজার',
      overlayDoubleBarrel: 'ডাবল ব্যারেল',
      overlayShotgun: 'শটগান',
      overlayHomingMissile: 'হোমিং মিসাইল',
      overlayMine: 'ফাঁদ মাইন',
      overlayGatlingGun: 'গ্যাটলিং গান',
      overlayFragBomb: 'ফ্র্যাগ বোমা',
      overlayShield: 'শিল্ড',
      overlayFog: 'কুয়াশা / ঝড়',
      overlayMazes: 'ম্যাপের ধরন',
      overlaySymmetric: 'প্রতিসম',
      overlayRandom: 'র‍্যান্ডম',
      overlayThemed: 'থিমযুক্ত',
      overlayCustomMazes: 'কাস্টম ম্যাপ',
      startLocalBtn: 'লোকাল শুরু করুন',
      fabTitle: 'লোকাল রুম ব্লুপ্রিন্ট',
      localTitle: 'লোকাল রুম',
      settingsTitle: 'সেটিংস',
      languageLabel: 'ভাষা',
      drawerThemeLabel: 'প্যানেল থিম',
      themeDark: 'ডার্ক',
      themeLight: 'লাইট',
      aiCountLabel: 'AI বট',
      aiAuto: 'অটো',
      autoAiLabel: 'অটো AI যোগ / কিক',
      themedModeLabel: 'থিম মোড',
      themeRandom: 'সব / র‍্যান্ডম',
      themeStandard: 'শুধু স্ট্যান্ডার্ড',
      themeHalloween: 'হ্যালোইন (সারা বছর)',
      themeChristmas: 'ক্রিসমাস (সারা বছর)',
      customPoolLabel: 'লোকাল ম্যাপ পুল',
      customAllEnabled: 'সব চালু ম্যাপ',
      customPoolCount: (n) => `${n} টি উপলব্ধ`,
      manageMapsBtn: 'ম্যাপ পরিচালনা',
      addAiBtn: '+ AI',
      removeAiBtn: '- AI',
      addAiBoxBtn: 'AI যোগ (Laika)',
      kickAiBtn: 'AI কিক',
      rosterTitle: 'গেমে থাকা AI',
      rosterPlayers: (cur, max) => `ট্যাঙ্ক: ${cur}/${max}`,
      rosterNoAi: 'কোনো AI নেই',
      reconfigureBtn: 'রুম পুনরায় সেট করুন',
      autoAiShort: 'অটো AI',
      mapModalTitle: 'লোকাল কাস্টম ম্যাপ পুল',
      mapModalHint: 'শুধুমাত্র লোকাল মোডে প্রযোজ্য।',
      mapModalEmpty: 'কোনো ম্যাপ সংরক্ষিত নেই।',
      mapEnabled: 'চালু',
      mapDisabled: 'বন্ধ',
      mapUnplayable: (reason) => `খেলা যাবে না: ${reason}`,
      mapMaxPlayers: (n) => `সর্বোচ্চ ${n}`,
      closeBtn: 'বন্ধ',
      enableAllBtn: 'সব চালু',
      disableAllBtn: 'সব বন্ধ',
      overlayRanked: 'র‍্যাঙ্কড',
      overlayStartOnline: 'গেম শুরু করুন',
      overlayGetPremium: 'প্রিমিয়াম নিন',
      overlayPremiumMsg: 'এই সেটিংসগুলির জন্য প্রিমিয়াম প্রয়োজন',
      showTranslationLabel: 'অনুবাদ দেখান',
      openLocalRoomBtn: 'লোকাল রুম খুলুন',
    },
  };

  function getLang() {
    try {
      const saved = localStorage.getItem(LOCAL_LANG_KEY);
      if (saved && I18N[saved]) return saved;
      const mazeLang = window.__TT_LOCAL_MAZE_BRIDGE__?.getLang?.() || localStorage.getItem('tt_maze_lang');
      if (mazeLang && I18N[mazeLang]) return mazeLang;
      const nav = (navigator.language || 'en').toLowerCase().slice(0, 2);
      if (I18N[nav]) return nav;
    } catch (_) {}
    return 'en';
  }

  function setLocalLang(code) {
    if (!I18N[code]) return;
    try { localStorage.setItem(LOCAL_LANG_KEY, code); } catch (_) {}
    if (['en', 'zh', 'vi', 'ru'].includes(code)) {
      try { window.__TT_LOCAL_MAZE_BRIDGE__?.setLang?.(code); } catch (_) {}
    }
    refreshAllUi();
  }

  const SHOW_TRANSLATION_KEY = 'tt_local_room_show_translation';

  function getShowTranslation() {
    try {
      const v = localStorage.getItem(SHOW_TRANSLATION_KEY);
      if (v === '0' || v === 'false') return false;
    } catch (_) {}
    return true;
  }

  function setShowTranslation(flag) {
    const enabled = !!flag;
    try { localStorage.setItem(SHOW_TRANSLATION_KEY, enabled ? '1' : '0'); } catch (_) {}
    if (refs.NewGameOverlay) {
      localizeNativeOverlay(refs.NewGameOverlay, enabled);
      ensureTranslationToggle(refs.NewGameOverlay);
      if (runtime.isLocalConfigOpen) {
        syncLocalOverlayControls(refs.NewGameOverlay);
      }
    }
  }

  function getTheme() {
    return window.__TT_LOCAL_MAZE_BRIDGE__?.getTheme?.() || localStorage.getItem('tt_maze_theme') || 'dark';
  }

  function tr(key, ...args) {
    const dict = I18N[getLang()] || I18N.en;
    const v = dict[key] !== undefined ? dict[key] : I18N.en[key];
    return typeof v === 'function' ? v(...args) : v;
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(CONFIG_KEY);
      if (!raw) return { ...DEFAULT_CONFIG, crates: [...ALL_CRATE_IDS], mazeTypes: { ...DEFAULT_CONFIG.mazeTypes } };
      const parsed = JSON.parse(raw);
      const symmetric = !!parsed.symmetric;
      const maxCap = symmetric ? SYMMETRIC_MAX_ACTIVE_PLAYERS : GAME_MAX_ACTIVE_PLAYERS;
      const mode = parsed.mode === GAME_MODES.DEATHMATCH ? GAME_MODES.DEATHMATCH : GAME_MODES.CLASSIC;
      const maxPlayers = Math.max(2, Math.min(maxCap, Number(parsed.maxPlayers) || DEFAULT_CONFIG.maxPlayers));
      const crates = Array.isArray(parsed.crates)
        ? parsed.crates.filter((c) => Number.isInteger(c) && c >= 0 && c <= 7)
        : [...ALL_CRATE_IDS];
      const mazeTypes = {
        random: parsed.mazeTypes?.random !== false,
        themed: parsed.mazeTypes?.themed !== false,
        custom: parsed.mazeTypes?.custom !== false,
      };
      const themedMode = ['random', 'standard', 'halloween', 'christmas'].includes(parsed.themedMode)
        ? parsed.themedMode
        : 'random';
      const aiCount = parsed.aiCount === 'auto'
        ? 'auto'
        : Math.max(0, Math.min(GAME_MAX_ACTIVE_PLAYERS - 1, Number(parsed.aiCount) || 0));
      return {
        mode,
        maxPlayers,
        symmetric,
        storm: parsed.storm !== false,
        crates,
        mazeTypes,
        themedMode,
        customMazeGroup: typeof parsed.customMazeGroup === 'string' ? parsed.customMazeGroup : '',
        aiCount,
        autoAi: parsed.autoAi !== false,
      };
    } catch (_) {
      return { ...DEFAULT_CONFIG, crates: [...ALL_CRATE_IDS], mazeTypes: { ...DEFAULT_CONFIG.mazeTypes } };
    }
  }

  function saveConfig(cfg) {
    try { localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg)); } catch (_) {}
  }

  // =========================================================================
  // 5. Local Maze Analysis (exact port of TankTrouble dt.analyse)
  // =========================================================================
  function getReachableTiles(tiles, start) {
    const w = tiles.length;
    const h = tiles[0].length;
    const seen = Array.from({ length: w }, () => new Array(h).fill(false));
    const out = [];
    const stack = [start];
    seen[start.x][start.y] = true;
    const pushIfOpen = (x, y) => {
      if (x >= 0 && x < w && y >= 0 && y < h && !seen[x][y] && tiles[x][y][0] === 1) {
        seen[x][y] = true;
        stack.push({ x, y });
      }
    };
    while (stack.length > 0) {
      const cur = stack.pop();
      out.push(cur);
      if (tiles[cur.x][cur.y][2] === 0) pushIfOpen(cur.x - 1, cur.y);
      if (cur.x + 1 < w && tiles[cur.x + 1][cur.y][2] === 0) pushIfOpen(cur.x + 1, cur.y);
      if (tiles[cur.x][cur.y][1] === 0) pushIfOpen(cur.x, cur.y - 1);
      if (cur.y + 1 < h && tiles[cur.x][cur.y + 1][1] === 0) pushIfOpen(cur.x, cur.y + 1);
    }
    return out;
  }

  function getAreas(tiles) {
    const visited = new Set();
    const areas = [];
    for (let x = 0; x < tiles.length; x++) {
      for (let y = 0; y < tiles[x].length; y++) {
        if (tiles[x][y][0] === 1 && !visited.has(`${x},${y}`)) {
          const area = getReachableTiles(tiles, { x, y });
          for (const t of area) visited.add(`${t.x},${t.y}`);
          areas.push(area);
        }
      }
    }
    return areas;
  }

  function analyseLocalMaze(data) {
    if (!data || !Array.isArray(data.tiles) || !data.tiles.length || !Array.isArray(data.tiles[0])) {
      return { playable: false, maxPlayers: 0, reason: 'invalid grid' };
    }
    const tankSpawns = Array.isArray(data.tankSpawns) ? data.tankSpawns : [];
    const crateSpawns = Array.isArray(data.crateSpawns) ? data.crateSpawns : [];
    let tileCount = 0;
    for (const col of data.tiles) {
      for (const cell of col) tileCount += cell[0];
    }
    const areas = getAreas(data.tiles).map((areaTiles) => {
      const set = new Set(areaTiles.map((t) => `${t.x},${t.y}`));
      const p = tankSpawns.filter((s) => set.has(`${s.x},${s.y}`)).length;
      const g = crateSpawns.filter((s) => set.has(`${s.x},${s.y}`)).length;
      const spaceForTanks = Math.min(Math.floor(areaTiles.length / MAZE_MINIMUM_TILES_PER_TANK), GAME_MAX_ACTIVE_PLAYERS);
      const maxPlayers = p > 0 ? Math.min(p, spaceForTanks) : spaceForTanks;
      return { tiles: areaTiles, maxPlayers, spaceForTanks, tankSpawnCount: p, crateSpawnCount: g };
    });
    const withTankSpawns = areas.filter((a) => a.tankSpawnCount > 0);
    const withCrateSpawns = areas.filter((a) => a.crateSpawnCount > 0);
    const tankSpawnsConnected = withTankSpawns.length <= 1;
    const crateSpawnsReachable = withTankSpawns.length > 0
      ? withCrateSpawns.every((a) => withTankSpawns.includes(a))
      : withCrateSpawns.length <= 1;
    let playAreas = areas;
    if (withTankSpawns.length > 0) playAreas = withTankSpawns;
    else if (withCrateSpawns.length > 0) playAreas = withCrateSpawns;
    const maxPlayers = playAreas.reduce((m, a) => Math.max(m, a.maxPlayers), 0);
    const playable = maxPlayers >= 2 && tankSpawnsConnected && crateSpawnsReachable;
    let reason = '';
    if (!tankSpawnsConnected) reason = 'disconnected spawns';
    else if (!crateSpawnsReachable) reason = 'unreachable crates';
    else if (maxPlayers < 2) reason = 'too small';
    return {
      tileCount,
      allReachable: areas.length === 1,
      areas,
      maxPlayers,
      playAreas,
      tankSpawnsConnected,
      crateSpawnsReachable,
      playable,
      reason,
    };
  }

  function loadVaultLibrary() {
    if (window.__TT_LOCAL_MAZE_BRIDGE__?.loadLibrary) {
      return window.__TT_LOCAL_MAZE_BRIDGE__.loadLibrary();
    }
    try {
      const parsed = JSON.parse(localStorage.getItem(LIBRARY_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function loadVaultGroups() {
    if (window.__TT_LOCAL_MAZE_BRIDGE__?.loadGroups) {
      return window.__TT_LOCAL_MAZE_BRIDGE__.loadGroups();
    }
    try {
      const parsed = JSON.parse(localStorage.getItem(GROUPS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  let lastPlayedLocalMazeId = null;

  function getLocalMazePool(cfg, playerIds) {
    const lib = loadVaultLibrary();
    const groups = loadVaultGroups();
    let pool = lib;
    if (cfg.customMazeGroup) {
      const grp = groups.find((g) => g.id === cfg.customMazeGroup);
      if (grp && Array.isArray(grp.mazeIds)) {
        const idSet = new Set(grp.mazeIds);
        pool = lib.filter((m) => idSet.has(m.id));
      }
    }
    const minPlayers = Array.isArray(playerIds) ? Math.max(1, playerIds.length) : 2;
    const candidates = [];
    for (const m of pool) {
      if (!m || m.localDisabled) continue;
      const analysis = analyseLocalMaze(m.data);
      if (!analysis.playable) continue;
      if (analysis.maxPlayers < minPlayers) continue;
      candidates.push({
        id: m.id,
        mazeId: null, // Strictly null so UICustomMazeInfoGroup never calls online vote RPCs
        name: m.name || 'Local Maze',
        creator: 'Local',
        data: m.data,
        maxPlayers: analysis.maxPlayers,
      });
    }
    if (candidates.length > 1 && lastPlayedLocalMazeId) {
      const withoutLast = candidates.filter((c) => c.id !== lastPlayedLocalMazeId);
      if (withoutLast.length > 0) return withoutLast;
    }
    return candidates;
  }

  function countPlayableLocalMazes(cfg, minPlayers = 2) {
    const lib = loadVaultLibrary();
    const groups = loadVaultGroups();
    let pool = lib;
    if (cfg.customMazeGroup) {
      const grp = groups.find((g) => g.id === cfg.customMazeGroup);
      if (grp && Array.isArray(grp.mazeIds)) {
        const idSet = new Set(grp.mazeIds);
        pool = lib.filter((m) => idSet.has(m.id));
      }
    }
    let count = 0;
    for (const m of pool) {
      if (!m || m.localDisabled) continue;
      const a = analyseLocalMaze(m.data);
      if (a.playable && a.maxPlayers >= minPlayers) count++;
    }
    return count;
  }

  // =========================================================================
  // 6. Duck-typed ZoneState / CounterState helpers
  // =========================================================================
  let _uidSeq = 1;
  function uid(prefix) {
    return `${prefix}_local_${Date.now().toString(36)}_${_uidSeq++}`;
  }

  function makeZoneState(id, type, tiles, fields) {
    const data = { id, type, tiles, fieldsJSON: JSON.stringify(fields) };
    return {
      data,
      getId: () => data.id,
      getType: () => data.type,
      getTiles: () => data.tiles,
      getFields: () => JSON.parse(data.fieldsJSON),
      toObject: () => data,
    };
  }

  function makeCounterState(id, type, fields) {
    const data = { id, type, fieldsJSON: JSON.stringify(fields) };
    return {
      data,
      getId: () => data.id,
      getType: () => data.type,
      getFields: () => JSON.parse(data.fieldsJSON),
      toObject: () => data,
    };
  }

  function spawnStormZone(roundController) {
    if (!roundController || typeof roundController.getMaze !== 'function') return null;
    const maze = roundController.getMaze();
    if (!maze || typeof maze.getStormExpansionSequence !== 'function' || typeof maze.getTileBounds !== 'function') {
      return null;
    }
    const seq = maze.getStormExpansionSequence();
    const bounds = maze.getTileBounds();
    const zId = uid('sz');
    const zs = makeZoneState(zId, ZONE_TYPES.STORM, [], {
      _expansionTime: 0,
      _expansionSequence: seq,
      _tileBounds: bounds,
      _expansionSide: 0,
      _expansionTilesRight: 0,
      _expansionTilesBottom: 0,
      _expansionTilesLeft: 0,
      _expansionTilesTop: 0,
    });
    roundController.setZoneState(zs);
    return zId;
  }

  // =========================================================================
  // 7. Custom Local Game Modes (Classic + Deathmatch)
  // =========================================================================
  function createLocalClassicMode(BootCampModeCtor, cfg) {
    class LocalClassicMode extends BootCampModeCtor {
      constructor() {
        super();
        this.mode = GAME_MODES.CLASSIC;
        this.ranked = false;
        this.symmetric = !!cfg.symmetric;
        this.storm = !!cfg.storm;
        this.crateTypes = Array.isArray(cfg.crates) ? [...cfg.crates] : [...ALL_CRATE_IDS];
        this.stormTimer = CLASSIC_STORM_APPEAR_DURATION;
        this.stormSpawned = false;
      }

      initialiseRound() {
        super.initialiseRound();
        this.stormTimer = CLASSIC_STORM_APPEAR_DURATION;
        this.stormSpawned = false;
      }

      update(dt) {
        if (this.storm && !this.stormSpawned) {
          this.stormTimer -= dt;
          if (this.stormTimer <= 0) {
            this.stormSpawned = true;
            spawnStormZone(this.roundController);
          }
        }
        super.update(dt);
      }
    }
    return new LocalClassicMode();
  }

  function createLocalDeathmatchMode(BootCampModeCtor, cfg) {
    class LocalDeathmatchMode extends BootCampModeCtor {
      constructor() {
        super();
        this.mode = GAME_MODES.DEATHMATCH;
        this.ranked = false;
        this.symmetric = !!cfg.symmetric;
        this.storm = !!cfg.storm;
        this.crateTypes = Array.isArray(cfg.crates) ? [...cfg.crates] : [...ALL_CRATE_IDS];
        this.roundTime = DEATHMATCH_ROUND_DURATION;
        this.inOvertime = false;
        this.overtimeElapsed = 0;
        this.stormTimer = DEATHMATCH_STORM_APPEAR_DURATION;
        this.stormSpawned = false;
        this.timerCounterId = null;
        this.overtimeCounterId = null;
        this.pendingRespawns = new Map(); // playerId -> remaining seconds
        this.activeSpawnZones = new Map(); // playerId -> { zoneId, spawnPos }
        this.dmRoundEnded = false;
        this.dmWinners = [];
        this.crateSpawnDuration = CRATE_SPAWN_DURATION_MIN + Math.random() * CRATE_SPAWN_DURATION_VARIANCE;
      }

      canRemovePlayer() {
        return true;
      }

      getScoreStates(playerId) {
        const base = super.getScoreStates(playerId);
        return Array.isArray(base) ? base.filter((s) => s.getType() === SCORE_TYPES.KILL) : base;
      }

      initialiseRound() {
        this.tanks = this.roundController.getTanks();
        this.tankCount = Object.keys(this.tanks).length;
        this.roundFinishingDuration = ROUND_FINISHING_DURATION;
        this.crateSpawnDuration = CRATE_SPAWN_DURATION_MIN + Math.random() * CRATE_SPAWN_DURATION_VARIANCE;

        this.roundTime = DEATHMATCH_ROUND_DURATION;
        this.inOvertime = false;
        this.overtimeElapsed = 0;
        this.stormTimer = DEATHMATCH_STORM_APPEAR_DURATION;
        this.stormSpawned = false;
        this.pendingRespawns.clear();
        this.activeSpawnZones.clear();
        this.dmRoundEnded = false;
        this.dmWinners = [];
        this.overtimeCounterId = null;

        this.timerCounterId = uid('tc');
        this.roundController.setCounterState(
          makeCounterState(this.timerCounterId, COUNTER_TYPES.TIMER_COUNTDOWN, {
            _startTime: DEATHMATCH_ROUND_DURATION,
            _currentTime: DEATHMATCH_ROUND_DURATION,
          })
        );
      }

      _getActivePlayerIds() {
        if (this.gameController?.model?.getActivePlayerIds) {
          return this.gameController.model.getActivePlayerIds();
        }
        return Object.keys(this.roundController?.getTanks?.() || {});
      }

      _isPlayerActive(pid) {
        if (this.gameController?.model?.isPlayerActive) {
          return this.gameController.model.isPlayerActive(pid);
        }
        return true;
      }

      _getLeaders() {
        const ids = this._getActivePlayerIds();
        if (!ids.length) return [];
        let maxKills = -Infinity;
        let leaders = [];
        for (const pid of ids) {
          const score = this.gameController?.getScoreByPlayerIdAndType?.(pid, SCORE_TYPES.KILL);
          const kills = score ? score.getValue() : 0;
          if (kills > maxKills) {
            maxKills = kills;
            leaders = [pid];
          } else if (kills === maxKills) {
            leaders.push(pid);
          }
        }
        return leaders;
      }

      _scheduleRespawn(pid) {
        if (!pid || this.dmRoundEnded) return;
        if (!this._isPlayerActive(pid)) return;
        if (this.pendingRespawns.has(pid) || this.activeSpawnZones.has(pid)) return;
        this.pendingRespawns.set(pid, DEATHMATCH_RESPAWN_DURATION);
      }

      roundEventHandler(self, _sender, eventType, payload) {
        if (eventType === ROUND_EVENTS.TANK_KILLED) {
          const killerId = payload?.getKillerPlayerId?.();
          const victimId = payload?.getVictimPlayerId?.();
          if (killerId && killerId !== victimId) {
            const score = self.gameController?.getScoreByPlayerIdAndType?.(killerId, SCORE_TYPES.KILL);
            if (score) self.gameController.adjustScore(score.getId(), 1);
          }
          if (victimId) self._scheduleRespawn(victimId);
        } else if (eventType === ROUND_EVENTS.TANK_DESTROYED) {
          const victimId = typeof payload === 'string' ? payload : payload?.getVictimPlayerId?.();
          if (victimId) self._scheduleRespawn(victimId);
        }
        // Intentionally ignore ROUND_ENDED so Deathmatch does not award VICTORY scores
      }

      _pickSpawnPosition() {
        const maze = this.roundController?.getMaze?.();
        if (!maze) return null;
        const rs = this.roundController.getRoundState?.(true);
        if (maze.usesTankSpawnPositions?.(this.symmetric)) {
          return maze.getTankSpawnPosition(rs);
        }
        return maze.getRandomUnusedPosition?.(rs, 1) || null;
      }

      update(dt) {
        // 1. Prune pending respawns and active spawn zones for removed/kicked players
        for (const pid of [...this.pendingRespawns.keys()]) {
          if (!this._isPlayerActive(pid)) {
            this.pendingRespawns.delete(pid);
          }
        }
        for (const [pid, info] of [...this.activeSpawnZones.entries()]) {
          if (!this._isPlayerActive(pid)) {
            this.activeSpawnZones.delete(pid);
            if (info?.zoneId && this.roundController?.destroyZone) {
              this.roundController.destroyZone(info.zoneId);
            }
          }
        }

        // 2. Crate spawning (matches BootCampMode)
        if (this.crateTypes.length > 0 && this.roundController.getCrateCount() < MAX_CRATES) {
          this.crateSpawnDuration -= dt;
          if (this.crateSpawnDuration < 0) {
            const maze = this.roundController.getMaze();
            const rs = this.roundController.getRoundState(true);
            const pos = maze?.usesCrateSpawnPositions?.(this.symmetric)
              ? maze.getCrateSpawnPosition(rs)
              : maze?.getRandomUnusedPosition?.(rs, CRATE_MINIMUM_TILES_TO_TANKS);
            if (pos) {
              const crateType = this.crateTypes[Math.floor(Math.random() * this.crateTypes.length)];
              this.roundController.spawnCrate(crateType, pos);
            }
            this.crateSpawnDuration = CRATE_SPAWN_DURATION_MIN + Math.random() * CRATE_SPAWN_DURATION_VARIANCE;
          }
        }

        this.tanks = this.roundController.getTanks();
        this.tankCount = Object.keys(this.tanks).length;

        if (this.dmRoundEnded) return;

        // 3. Storm timer (30s in Deathmatch)
        if (this.storm && !this.stormSpawned) {
          this.stormTimer -= dt;
          if (this.stormTimer <= 0) {
            this.stormSpawned = true;
            spawnStormZone(this.roundController);
          }
        }

        // 4. Countdown timer & Overtime tiebreaker
        if (!this.inOvertime) {
          this.roundTime -= dt;
          if (this.roundTime <= 0) {
            const leaders = this._getLeaders();
            if (leaders.length <= 1) {
              this.dmRoundEnded = true;
              this.dmWinners = leaders;
              return;
            }
            // Tie -> Overtime!
            this.inOvertime = true;
            this.overtimeElapsed = 0;
            if (this.timerCounterId && this.roundController.destroyCounter) {
              this.roundController.destroyCounter(this.timerCounterId);
              this.timerCounterId = null;
            }
            this.overtimeCounterId = uid('oc');
            this.roundController.setCounterState(
              makeCounterState(this.overtimeCounterId, COUNTER_TYPES.OVERTIME_COUNT_UP, {
                _currentTime: 0,
              })
            );
          }
        } else {
          this.overtimeElapsed += dt;
          const leaders = this._getLeaders();
          if (leaders.length <= 1) {
            this.dmRoundEnded = true;
            this.dmWinners = leaders;
            return;
          }
        }

        // 5. Respawn timers -> SpawnZone -> spawnTank
        for (const [pid, remaining] of [...this.pendingRespawns.entries()]) {
          const next = remaining - dt;
          if (next <= 0) {
            this.pendingRespawns.delete(pid);
            if (!this._isPlayerActive(pid) || this.roundController.getTank(pid)) continue;
            const pos = this._pickSpawnPosition();
            if (!pos) continue;
            const tile = {
              x: Math.floor(pos.x / MAZE_TILE_SIZE_M),
              y: Math.floor(pos.y / MAZE_TILE_SIZE_M),
            };
            const zId = uid('spz');
            this.activeSpawnZones.set(pid, { zoneId: zId, spawnPos: pos });
            this.roundController.setZoneState(
              makeZoneState(zId, ZONE_TYPES.SPAWN, [tile], {
                _lifetime: SPAWN_ZONE_LIFETIME,
                _radius: SPAWN_ZONE_START_RADIUS,
                _unstable: false,
              })
            );
          } else {
            this.pendingRespawns.set(pid, next);
          }
        }

        for (const [pid, info] of [...this.activeSpawnZones.entries()]) {
          const zoneStillAlive = this.roundController.getZone && this.roundController.getZone(info.zoneId);
          if (!zoneStillAlive) {
            this.activeSpawnZones.delete(pid);
            if (this._isPlayerActive(pid) && !this.roundController.getTank(pid)) {
              const pos = info.spawnPos || this._pickSpawnPosition();
              if (pos) this.roundController.spawnTank(pid, pos, true);
            }
          }
        }
      }

      isRoundOver() {
        return !!this.dmRoundEnded;
      }

      getWinnerPlayerIds() {
        return this.dmWinners;
      }
    }
    return new LocalDeathmatchMode();
  }

  // =========================================================================
  // 8. Runtime References & Hook State
  // =========================================================================
  const refs = {
    Users: null,
    GameManager: null,
    NewGameOverlay: null,
    TankInfoBox: null,
    AddUserBox: null,
    UILobbyState: null,
    UIGameState: null,
    UIMainState: null,
    GameControllerCtor: null,
    BootCampModeCtor: null,
    aiManagersArr: null,
    AIManagerCtor: null,
    probeAisInUseArr: null,
    origCreateLocalGame: null,
  };

  const runtime = {
    isLocalConfigOpen: false,
    pendingLocalStart: false,
    pendingLocalConfig: null,
    reopenLocalConfigOnLobby: false,
    inLocalGame: false,
    activeConfig: loadConfig(),
    activeLobbyState: null,
    activeGameController: null,
    activePlayerPanelState: null,
    fabEl: null,
    drawerEl: null,
    drawerOpen: false,
    mapModalEl: null,
    origOverlayHandlers: null,
  };

  function isLocalMode() {
    if (runtime.inLocalGame) return true;
    const gc = getActiveGameController();
    return !!(gc && gc.__ttLocalRoom);
  }

  function getActiveGameController() {
    return runtime.activeGameController || refs.GameManager?.getGameController?.() || null;
  }

  function getHumanPlayerIds() {
    if (refs.Users?.getAllPlayerIds) {
      return refs.Users.getAllPlayerIds().filter((id) => !isAnyAiId(id));
    }
    const fallbackIds = [];
    if (window.g_users && typeof window.g_users === 'object') {
      fallbackIds.push(...Object.keys(window.g_users));
    }
    if (window.g_guests && typeof window.g_guests === 'object') {
      fallbackIds.push(...Object.keys(window.g_guests));
    }
    return [...new Set(fallbackIds)].filter((id) => !isAnyAiId(id));
  }

  function getActiveAiIdsInGame(gc = getActiveGameController()) {
    if (!gc) return [];
    const ids = gc.model?.getActiveAndQueuedPlayerIds?.() || [];
    return ids.filter(isAnyAiId);
  }

  function isLocalAiInGame(playerId) {
    if (!isAnyAiId(playerId)) return false;
    const gc = getActiveGameController();
    if (!gc || !gc.__ttLocalRoom) return false;
    const ids = gc.model?.getActiveAndQueuedPlayerIds?.() || [];
    return ids.includes(playerId);
  }

  function getEffectiveMaxPlayers(cfg = runtime.activeConfig) {
    const cap = cfg.symmetric ? SYMMETRIC_MAX_ACTIVE_PLAYERS : GAME_MAX_ACTIVE_PLAYERS;
    return Math.max(2, Math.min(cap, Number(cfg.maxPlayers) || 6));
  }

  // =========================================================================
  // 9. One-time Synchronous Probe of origCreateLocalGame
  // =========================================================================
  function runLocalGameProbe(withAi) {
    if (!refs.origCreateLocalGame) return false;
    const hasUsers = !!(refs.Users && typeof refs.Users.getAllPlayerIds === 'function');
    const origGetAllPlayerIds = hasUsers ? refs.Users.getAllPlayerIds : null;
    const origPush = Array.prototype.push;
    let probeGC = null;
    const capturedAiMgrs = [];
    const capturedAiArrs = [];

    try {
      if (hasUsers) {
        refs.Users.getAllPlayerIds = () => (withAi ? ['__tt_probe_p__'] : ['__tt_probe_p1__', '__tt_probe_p2__']);
      }
      if (withAi) {
        Array.prototype.push = function ttProbePush(...items) {
          for (const item of items) {
            if (item && typeof item === 'object' && typeof item.getAIId === 'function' && typeof item.getGameId === 'function' && typeof item.shutdown === 'function') {
              origPush.call(capturedAiMgrs, item);
              origPush.call(capturedAiArrs, this);
            }
          }
          return origPush.apply(this, items);
        };
      }
      const fakeLobby = {
        joiningGame: false,
        _updateGameButtons() {},
        state: {
          start(_key, _clearWorld, _clearCache, gc) {
            probeGC = gc;
          },
        },
      };
      refs.origCreateLocalGame.call(fakeLobby);
    } catch (_) {
      // ignore probe errors
    } finally {
      Array.prototype.push = origPush;
      if (hasUsers) {
        refs.Users.getAllPlayerIds = origGetAllPlayerIds;
      }
    }

    if (probeGC) {
      if (!refs.GameControllerCtor && probeGC.constructor) {
        refs.GameControllerCtor = probeGC.constructor;
      }
      if (!refs.BootCampModeCtor && probeGC.gameMode?.constructor) {
        refs.BootCampModeCtor = probeGC.gameMode.constructor;
      }
      // Clean up any probe AI immediately
      if (capturedAiMgrs.length > 0) {
        const probeMgr = capturedAiMgrs[0];
        const aiArr = capturedAiArrs[0];
        if (!refs.aiManagersArr) refs.aiManagersArr = aiArr;
        if (!refs.AIManagerCtor && probeMgr.constructor) refs.AIManagerCtor = probeMgr.constructor;
        try { probeMgr.shutdown(); } catch (_) {}
        const idx = aiArr.indexOf(probeMgr);
        if (idx !== -1) aiArr.splice(idx, 1);
      }
      try { probeGC.__ttForceEnded = true; } catch (_) {}
    }
    return !!probeGC;
  }

  // =========================================================================
  // 10. Manual AI Add / Kick (Strictly Local)
  // =========================================================================
  function getNextAvailableAiId(gc) {
    const inGame = new Set(gc.model?.getActiveAndQueuedPlayerIds?.() || []);
    for (const id of ALL_LOCAL_AI_IDS) {
      if (!inGame.has(id)) return id;
    }
    return null;
  }

  function addLocalAi(gc = getActiveGameController(), preferredId = null) {
    if (!gc || !gc.__ttLocalRoom) return null;
    const total = gc.model?.getActiveAndQueuedPlayerCount?.() || 0;
    const maxP = getEffectiveMaxPlayers(gc.__ttLocalConfig || runtime.activeConfig);
    if (total >= maxP) return null;

    const aiId = preferredId && !isLocalAiInGame(preferredId) ? preferredId : getNextAvailableAiId(gc);
    if (!aiId) return null;

    const aiCfg = getAiConfig(aiId);
    if (!aiCfg) return null;

    if (refs.AIManagerCtor && Array.isArray(refs.aiManagersArr)) {
      try {
        const mgr = new refs.AIManagerCtor(aiId, aiCfg, gc);
        refs.aiManagersArr.push(mgr);
      } catch (_) {}
    }
    gc.addPlayer(aiId);

    // Spawn immediately if added mid-round (do not wait until next round!)
    const state = gc.model?.getState?.();
    if (state === 'in round' || state === 'counting down') {
      try { gc.model?.activatePlayer?.(aiId); } catch (_) {}
      try { gc.model?.update?.(); } catch (_) {}
      if (gc.roundController && typeof gc.roundController.spawnTank === 'function') {
        const maze = gc.roundController.getMaze?.();
        const rs = gc.roundController.getRoundState?.(true);
        const pos = maze?.usesTankSpawnPositions?.(gc.symmetric)
          ? maze.getTankSpawnPosition(rs)
          : (maze?.getRandomUnusedPosition?.(rs, 1) || maze?.getRandomUnusedPosition?.(rs, 0));
        if (pos && !gc.roundController.getTank?.(aiId)) {
          try { gc.roundController.spawnTank(aiId, pos, false); } catch (_) {}
        }
        if (gc.gameMode && typeof gc.gameMode.roundFinishingDuration === 'number') {
          gc.gameMode.roundFinishingDuration = ROUND_FINISHING_DURATION;
        }
      }
    }

    try { runtime.activePlayerPanelState?.scheduleUpdate?.(); } catch (_) {}
    renderBlueprintDrawer();
    return aiId;
  }

  function removeLocalAi(gc = getActiveGameController(), aiId = null) {
    if (!gc || !gc.__ttLocalRoom) return false;
    const activeAis = getActiveAiIdsInGame(gc);
    if (!activeAis.length) return false;
    // Prefer removing virtual AIs first if no specific ID is passed
    const targetId = aiId && activeAis.includes(aiId)
      ? aiId
      : ([...activeAis].reverse().find(isVirtualAiId) || activeAis[activeAis.length - 1]);

    if (Array.isArray(refs.aiManagersArr)) {
      const gameId = gc.getId?.();
      for (let i = refs.aiManagersArr.length - 1; i >= 0; i--) {
        const m = refs.aiManagersArr[i];
        if (m && m.getAIId?.() === targetId && (!gameId || m.getGameId?.() === gameId)) {
          try { m.shutdown?.(); } catch (_) {}
          refs.aiManagersArr.splice(i, 1);
        }
      }
    }
    gc.removePlayer(targetId);
    try { runtime.activePlayerPanelState?.scheduleUpdate?.(); } catch (_) {}
    renderBlueprintDrawer();
    return true;
  }

  function clearAllAiManagersSafely(gameId = null) {
    if (!Array.isArray(refs.aiManagersArr)) return;
    // Snapshot copy avoids TankTrouble's buggy for..of + splice bug in Mt.removeAllAIManagers()
    const snapshot = [...refs.aiManagersArr];
    for (const mgr of snapshot) {
      if (!mgr) continue;
      if (gameId && mgr.getGameId?.() !== gameId) continue;
      try { mgr.shutdown?.(); } catch (_) {}
      const idx = refs.aiManagersArr.indexOf(mgr);
      if (idx !== -1) refs.aiManagersArr.splice(idx, 1);
    }
  }

  // =========================================================================
  // 11. startLocalGame(lobbyState, config)
  // =========================================================================
  function startLocalGame(lobbyState, cfgInput) {
    const cfg = { ...DEFAULT_CONFIG, ...(cfgInput || runtime.activeConfig) };
    cfg.maxPlayers = getEffectiveMaxPlayers(cfg);
    runtime.activeConfig = cfg;
    saveConfig(cfg);

    if (!refs.GameControllerCtor || !refs.BootCampModeCtor || !refs.AIManagerCtor) {
      runLocalGameProbe(true);
    } else {
      // Ensure TankTrouble sets MODE_CLIENT_LOCAL cleanly without spawning a probe AI
      runLocalGameProbe(false);
    }

    if (!refs.GameControllerCtor || !refs.BootCampModeCtor) {
      // Absolute fallback to native local launch if probe failed
      if (refs.origCreateLocalGame && lobbyState) {
        refs.origCreateLocalGame.call(lobbyState);
      }
      return null;
    }

    const gameMode = cfg.mode === GAME_MODES.DEATHMATCH
      ? createLocalDeathmatchMode(refs.BootCampModeCtor, cfg)
      : createLocalClassicMode(refs.BootCampModeCtor, cfg);

    // Determine initial theme arg
    let themeArg = MAZE_THEMES.RANDOM;
    if (cfg.themedMode === 'standard') themeArg = MAZE_THEMES.STANDARD;
    else if (cfg.themedMode === 'halloween') themeArg = MAZE_THEMES.HALLOWEEN;
    else if (cfg.themedMode === 'christmas') themeArg = MAZE_THEMES.CHRISTMAS;

    const crates = Array.isArray(cfg.crates) ? [...cfg.crates] : [...ALL_CRATE_IDS];
    const gc = new refs.GameControllerCtor(
      gameMode,
      false, // ranked is ALWAYS false in Local mode
      !!cfg.symmetric,
      !!cfg.storm,
      cfg.maxPlayers,
      crates,
      true, // unlock premium capabilities in Local mode
      themeArg
    );

    gc.__ttLocalRoom = true;
    gc.__ttLocalConfig = cfg;
    gc.__ttForceEnded = false;
    gc.ranked = false;
    gc.mazeTypes = {
      random: !!cfg.mazeTypes?.random,
      themed: !!cfg.mazeTypes?.themed,
      custom: !!cfg.mazeTypes?.custom,
    };

    // Custom maze provider wired to TT-Local-Map vault (respecting localDisabled & group filter)
    gc.usesCustomMazes = () => !!cfg.mazeTypes?.custom;
    gc.customMazeProvider = (playerIds) => getLocalMazePool(cfg, playerIds);

    // Override _createMaze to support year-round Halloween/Christmas + anti-repeat local custom maps
    const origCreateMaze = gc._createMaze?.bind(gc);
    if (origCreateMaze) {
      gc._createMaze = function ttLocalCreateMaze(playerIds) {
        if (cfg.themedMode === 'halloween') {
          return this.gameMode.getMaze(playerIds, MAZE_THEMES.HALLOWEEN);
        }
        if (cfg.themedMode === 'christmas') {
          return this.gameMode.getMaze(playerIds, MAZE_THEMES.CHRISTMAS);
        }
        const customPool = cfg.mazeTypes?.custom ? getLocalMazePool(cfg, playerIds) : [];
        const choices = [];
        if (cfg.mazeTypes?.random) choices.push(MAZE_TYPES.RANDOM);
        if (cfg.mazeTypes?.themed) choices.push(MAZE_TYPES.THEMED);
        if (customPool.length > 0) choices.push(MAZE_TYPES.CUSTOM);
        if (choices.length === 0) choices.push(MAZE_TYPES.RANDOM);

        const picked = choices[Math.floor(Math.random() * choices.length)];
        if (picked === MAZE_TYPES.CUSTOM && customPool.length > 0) {
          const chosen = customPool[Math.floor(Math.random() * customPool.length)];
          lastPlayedLocalMazeId = chosen.id;
          // Temporarily return only chosen so origCreateMaze uses TankTrouble's real zs.createCustom
          const savedProvider = this.customMazeProvider;
          const savedTypes = this.mazeTypes;
          this.customMazeProvider = () => [chosen];
          this.mazeTypes = { random: false, themed: false, custom: true };
          try {
            return origCreateMaze(playerIds);
          } finally {
            this.customMazeProvider = savedProvider;
            this.mazeTypes = savedTypes;
          }
        }
        if (picked === MAZE_TYPES.THEMED) {
          const yearRoundThemes = [MAZE_THEMES.HALLOWEEN, MAZE_THEMES.CHRISTMAS];
          return this.gameMode.getMaze(playerIds, yearRoundThemes[Math.floor(Math.random() * yearRoundThemes.length)]);
        }
        return this.gameMode.getMaze(playerIds, MAZE_THEMES.STANDARD);
      };
    }

    // Wrap gc.update() to prevent premature auto-end when user manually kicks the last AI
    const origUpdate = gc.update?.bind(gc);
    if (origUpdate) {
      gc.update = function ttLocalGcUpdate() {
        const res = origUpdate();
        // If TankTrouble auto-ended while >= 1 player remains and we did not force-end, keep waiting
        if (!this.__ttForceEnded) {
          const count = this.model?.getActiveAndQueuedPlayerCount?.() || 0;
          if (count > 0 && this.model?.getState?.() === 'ended') {
            this.model.state = 'between rounds';
          }
        }
        return res;
      };
    }

    // Also guard model.setState('ended') directly so listeners are never prematurely notified
    if (gc.model && typeof gc.model.setState === 'function') {
      const origSetState = gc.model.setState.bind(gc.model);
      gc.model.setState = function ttLocalSetState(nextState, ...rest) {
        if (nextState === 'ended' && !gc.__ttForceEnded) {
          const count = gc.model.getActiveAndQueuedPlayerCount?.() || 0;
          if (count > 0) return;
        }
        return origSetState(nextState, ...rest);
      };
    }

    const origEndGame = gc.endGame?.bind(gc);
    if (origEndGame) {
      gc.endGame = function ttLocalEndGame(...args) {
        this.__ttForceEnded = true;
        clearAllAiManagersSafely(this.getId?.());
        runtime.inLocalGame = false;
        runtime.activeGameController = null;
        renderBlueprintDrawer();
        return origEndGame(...args);
      };
    }

    runtime.inLocalGame = true;
    runtime.activeGameController = gc;

    // Add real local human players
    const humans = getHumanPlayerIds();
    for (const pid of humans) {
      if ((gc.model?.getActiveAndQueuedPlayerCount?.() || 0) >= cfg.maxPlayers) break;
      gc.addPlayer(pid);
    }

    // Add configured or auto AI bots
    const remainingSlots = Math.max(0, cfg.maxPlayers - (gc.model?.getActiveAndQueuedPlayerCount?.() || 0));
    let desiredAi = 0;
    if (cfg.aiCount === 'auto') {
      if (humans.length === 0) desiredAi = Math.min(2, remainingSlots);
      else if (humans.length === 1) desiredAi = Math.min(1, remainingSlots);
      else desiredAi = 0;
    } else {
      desiredAi = Math.min(Number(cfg.aiCount) || 0, remainingSlots);
    }
    for (let i = 0; i < desiredAi; i++) {
      addLocalAi(gc);
    }

    if (lobbyState) {
      lobbyState.joiningGame = true;
      lobbyState._updateGameButtons?.();
      lobbyState.state?.start?.('Game', true, false, gc);
    }

    ensureBlueprintFab();
    renderBlueprintDrawer();
    return gc;
  }

  // =========================================================================
  // 12. Styles (Dark & Light synced with TT-Local-Map content.js)
  // =========================================================================
  function injectStyles() {
    if (document.getElementById('tt-local-room-styles')) return;
    const style = document.createElement('style');
    style.id = 'tt-local-room-styles';
    style.textContent = `
      .tt-lr-root {
        --lr-bg: #1e242c;
        --lr-panel: #272f3a;
        --lr-border: #3d4857;
        --lr-text: #eef2f6;
        --lr-muted: #9aa7b8;
        --lr-accent: #3b82f6;
        --lr-accent-hover: #2563eb;
        --lr-green: #22c55e;
        --lr-red: #ef4444;
        --lr-btn-bg: #323c4a;
        --lr-btn-hover: #3e4a5c;
      }
      .tt-lr-root.tt-lr-light {
        --lr-bg: #f6f7f9;
        --lr-panel: #ffffff;
        --lr-border: #cfd6df;
        --lr-text: #1f2937;
        --lr-muted: #5b6778;
        --lr-accent: #2563eb;
        --lr-accent-hover: #1d4ed8;
        --lr-green: #16a34a;
        --lr-red: #dc2626;
        --lr-btn-bg: #e8edf2;
        --lr-btn-hover: #dbe2ea;
      }
      .tt-lr-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: nowrap;
      }
      .tt-lr-row label {
        color: var(--lr-text);
        font-weight: 700;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .tt-lr-select {
        background: var(--lr-bg);
        color: var(--lr-text);
        border: 1px solid var(--lr-border);
        border-radius: 6px;
        padding: 5px 8px;
        font-size: 13.5px;
        max-width: 168px;
      }
      .tt-lr-btn {
        background: var(--lr-btn-bg);
        color: var(--lr-text);
        border: 1px solid var(--lr-border);
        border-radius: 6px;
        padding: 6px 11px;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.12s ease;
      }
      .tt-lr-btn:hover { background: var(--lr-btn-hover); }
      .tt-lr-btn:disabled { opacity: 0.48; cursor: default; }
      .tt-lr-btn.primary { background: var(--lr-accent); color: #fff; border-color: transparent; }
      .tt-lr-btn.primary:hover { background: var(--lr-accent-hover); }
      .tt-lr-btn.green { background: var(--lr-green); color: #fff; border-color: transparent; }
      .tt-lr-btn.red { background: var(--lr-red); color: #fff; border-color: transparent; }
      .tt-lr-badge {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        background: rgba(59, 130, 246, 0.18);
        color: var(--lr-accent);
        white-space: nowrap;
      }
      .tt-lr-muted { color: var(--lr-muted); font-size: 12.5px; }
      #tt-local-blueprint-fab {
        position: fixed;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.65);
        background: linear-gradient(145deg, #2b6cb0 0%, #1d4e89 100%);
        color: #ffffff;
        box-shadow: 0 6px 18px rgba(15, 39, 71, 0.42);
        z-index: 10500;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: grab;
        padding: 0;
        user-select: none;
        touch-action: none;
        transition: transform 0.14s ease, box-shadow 0.14s ease;
      }
      #tt-local-blueprint-fab:hover {
        transform: scale(1.06);
        box-shadow: 0 8px 22px rgba(15, 39, 71, 0.52);
      }
      #tt-local-blueprint-fab:active { cursor: grabbing; transform: scale(0.97); }
      #tt-local-blueprint-fab svg { width: 26px; height: 26px; pointer-events: none; }
      #tt-local-blueprint-drawer {
        position: fixed;
        width: min(320px, calc(100vw - 24px));
        max-height: min(78vh, 560px);
        overflow-y: auto;
        z-index: 10510;
        padding: 12px 14px;
        border-radius: 12px;
        background: var(--lr-panel);
        border: 1.5px solid var(--lr-border);
        color: var(--lr-text);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.36);
        font-family: 'Arial', sans-serif;
        font-size: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        box-sizing: border-box;
      }
      .tt-lr-drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding-bottom: 6px;
        border-bottom: 1px solid var(--lr-border);
      }
      .tt-lr-drawer-title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 700;
        font-size: 15px;
      }
      .tt-lr-drawer-title svg { width: 18px; height: 18px; color: var(--lr-accent); }
      .tt-lr-drawer-section {
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 8px 10px;
        border-radius: 8px;
        background: var(--lr-bg);
        border: 1px solid var(--lr-border);
      }
      .tt-lr-section-label {
        font-size: 12px;
        font-weight: 700;
        color: var(--lr-muted);
        text-transform: uppercase;
        letter-spacing: 0.3px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .tt-lr-roster-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 3px 6px;
        border-radius: 6px;
        background: var(--lr-panel);
        border: 1px solid var(--lr-border);
      }
      .tt-lr-laika-swatch {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        display: inline-block;
        flex-shrink: 0;
        box-sizing: border-box;
      }
      /* Ensure native NewGameOverlay AI segmented control looks 100% native */
      #overlay .newGame .buttonGroup[data-tt-local-only="1"] {
        display: inline-flex;
        flex-wrap: nowrap;
        justify-content: center;
        margin-bottom: 10px;
      }
      #overlay .newGame .buttonGroup[data-tt-local-only="1"] > div {
        display: inline-block;
      }
      #overlay .newGame .buttonGroup[data-tt-local-only="1"] > div + div {
        margin-left: 2px;
      }
      #overlay .newGame .buttonGroup[data-tt-local-only="1"] > div:not(:first-child) button {
        border-top-left-radius: 0;
        border-bottom-left-radius: 0;
      }
      #overlay .newGame .buttonGroup[data-tt-local-only="1"] > div:not(:last-child) button {
        border-top-right-radius: 0;
        border-bottom-right-radius: 0;
      }
      #overlay .newGame .buttonGroup[data-tt-local-only="1"] > div.selected button:not(:disabled) {
        filter: brightness(1.18);
        box-shadow: 0 0 8px rgba(255, 255, 255, 0.55);
      }
      #overlay .newGame .buttonGroup[data-tt-local-only="1"] > div button:disabled {
        background: linear-gradient(to bottom, #ccc, #4d4d4d);
        color: #f0f0f0;
        cursor: default;
        filter: none;
        box-shadow: none;
      }
      .tt-lr-backdrop {
        position: fixed;
        inset: 0;
        z-index: 12000;
        background: rgba(0, 0, 0, 0.58);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .tt-lr-modal {
        width: min(680px, 94vw);
        max-height: 82vh;
        display: flex;
        flex-direction: column;
        background: var(--lr-panel);
        color: var(--lr-text);
        border: 1.5px solid var(--lr-border);
        border-radius: 12px;
        padding: 14px;
        gap: 10px;
        box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
        font-family: 'Arial', sans-serif;
      }
      .tt-lr-map-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 8px;
        overflow-y: auto;
        padding-right: 4px;
      }
      .tt-lr-map-card {
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 8px;
        border-radius: 8px;
        background: var(--lr-bg);
        border: 1.5px solid var(--lr-border);
        font-size: 12px;
      }
      .tt-lr-map-card.disabled {
        opacity: 0.6;
        border-style: dashed;
      }
      .tt-lr-map-card canvas {
        width: 100%;
        height: 86px;
        border-radius: 5px;
        display: block;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function applyRootTheme(el) {
    if (!el) return;
    el.classList.add('tt-lr-root');
    el.classList.toggle('tt-lr-light', getTheme() === 'light');
  }

  // =========================================================================
  // 13. Single Draggable Blueprint-Icon Floating Ball & Drawer
  // =========================================================================
  const BLUEPRINT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 9h6v4h6V9h6"/><path d="M9 3v3"/><path d="M15 21v-4"/><path d="M9 17h3v4"/></svg>`;

  function loadFabPos() {
    try {
      const p = JSON.parse(localStorage.getItem(FAB_POS_KEY) || 'null');
      if (p && Number.isFinite(p.left) && Number.isFinite(p.top)) return p;
    } catch (_) {}
    return null;
  }

  function clampFabPos(left, top) {
    const maxL = Math.max(8, window.innerWidth - 52);
    const maxT = Math.max(8, window.innerHeight - 52);
    return {
      left: Math.max(8, Math.min(maxL, Math.round(left))),
      top: Math.max(8, Math.min(maxT, Math.round(top))),
    };
  }

  function positionFab(fab, pos) {
    const target = pos
      ? clampFabPos(pos.left, pos.top)
      : clampFabPos(window.innerWidth - 62, 16);
    fab.style.left = `${target.left}px`;
    fab.style.top = `${target.top}px`;
    return target;
  }

  function positionDrawer() {
    if (!runtime.fabEl || !runtime.drawerEl) return;
    const rect = runtime.fabEl.getBoundingClientRect();
    const dw = runtime.drawerEl.offsetWidth || 320;
    const dh = Math.min(runtime.drawerEl.offsetHeight || 380, window.innerHeight - 24);
    let left = rect.right - dw;
    if (left < 10) left = rect.left;
    if (left + dw > window.innerWidth - 10) left = Math.max(10, window.innerWidth - dw - 10);
    let top = rect.bottom + 8;
    if (top + dh > window.innerHeight - 10) top = Math.max(10, rect.top - dh - 8);
    runtime.drawerEl.style.left = `${Math.round(left)}px`;
    runtime.drawerEl.style.top = `${Math.round(top)}px`;
  }

  function ensureBlueprintFab() {
    injectStyles();
    if (!document.body) return;
    if (!runtime.fabEl) {
      const fab = document.createElement('button');
      fab.type = 'button';
      fab.id = 'tt-local-blueprint-fab';
      fab.title = tr('fabTitle');
      fab.setAttribute('aria-label', tr('fabTitle'));
      fab.innerHTML = BLUEPRINT_SVG;
      positionFab(fab, loadFabPos());

      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let origLeft = 0;
      let origTop = 0;

      fab.addEventListener('pointerdown', (e) => {
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        const r = fab.getBoundingClientRect();
        origLeft = r.left;
        origTop = r.top;
        try { fab.setPointerCapture(e.pointerId); } catch (_) {}
      });

      fab.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!moved && Math.hypot(dx, dy) > 6) moved = true;
        if (moved) {
          positionFab(fab, { left: origLeft + dx, top: origTop + dy });
          if (runtime.drawerOpen) positionDrawer();
        }
      });

      const finishDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        try { fab.releasePointerCapture(e.pointerId); } catch (_) {}
        if (moved) {
          const r = fab.getBoundingClientRect();
          try { localStorage.setItem(FAB_POS_KEY, JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) })); } catch (_) {}
        } else {
          runtime.drawerOpen = !runtime.drawerOpen;
          renderBlueprintDrawer();
        }
      };
      fab.addEventListener('pointerup', finishDrag);
      fab.addEventListener('pointercancel', finishDrag);

      window.addEventListener('resize', () => {
        if (runtime.fabEl) {
          const r = runtime.fabEl.getBoundingClientRect();
          positionFab(runtime.fabEl, { left: r.left, top: r.top });
          if (runtime.drawerOpen) positionDrawer();
        }
      });

      document.body.appendChild(fab);
      runtime.fabEl = fab;
    }
    runtime.fabEl.title = tr('fabTitle');
    runtime.fabEl.setAttribute('aria-label', tr('fabTitle'));
  }

  function renderBlueprintDrawer() {
    ensureBlueprintFab();
    if (!runtime.drawerOpen) {
      if (runtime.drawerEl) runtime.drawerEl.style.display = 'none';
      return;
    }
    if (!runtime.drawerEl) {
      const drawer = document.createElement('div');
      drawer.id = 'tt-local-blueprint-drawer';
      document.body.appendChild(drawer);
      runtime.drawerEl = drawer;
    }
    const drawer = runtime.drawerEl;
    applyRootTheme(drawer);
    drawer.style.display = 'flex';
    drawer.innerHTML = '';

    // Header
    const head = document.createElement('div');
    head.className = 'tt-lr-drawer-head';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'tt-lr-drawer-title';
    titleWrap.innerHTML = BLUEPRINT_SVG;
    const titleTxt = document.createElement('span');
    titleTxt.textContent = tr('localTitle');
    titleWrap.appendChild(titleTxt);

    const headBtns = document.createElement('div');
    headBtns.style.display = 'flex';
    headBtns.style.gap = '4px';

    const themeToggle = document.createElement('button');
    themeToggle.type = 'button';
    themeToggle.className = 'tt-lr-btn';
    themeToggle.textContent = getTheme() === 'light' ? tr('themeDark') : tr('themeLight');
    themeToggle.addEventListener('click', () => {
      if (window.__TT_LOCAL_MAZE_BRIDGE__?.toggleTheme) {
        window.__TT_LOCAL_MAZE_BRIDGE__.toggleTheme();
      } else {
        const next = getTheme() === 'light' ? 'dark' : 'light';
        try { localStorage.setItem('tt_maze_theme', next); } catch (_) {}
      }
      refreshAllUi();
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'tt-lr-btn';
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => {
      runtime.drawerOpen = false;
      drawer.style.display = 'none';
    });

    headBtns.append(themeToggle, closeBtn);
    head.append(titleWrap, headBtns);
    drawer.appendChild(head);

    // Section A: In-game Local Room AI Controls (only while in a Local game)
    const gc = getActiveGameController();
    const inLocal = !!(gc && gc.__ttLocalRoom);
    if (inLocal) {
      const sec = document.createElement('div');
      sec.className = 'tt-lr-drawer-section';
      const count = gc.model?.getActiveAndQueuedPlayerCount?.() || 0;
      const maxP = getEffectiveMaxPlayers(gc.__ttLocalConfig || runtime.activeConfig);
      const ais = getActiveAiIdsInGame(gc);

      const secHead = document.createElement('div');
      secHead.className = 'tt-lr-section-label';
      const lbl = document.createElement('span');
      lbl.textContent = tr('rosterTitle');
      const badge = document.createElement('span');
      badge.className = 'tt-lr-badge';
      badge.textContent = tr('rosterPlayers', count, maxP);
      secHead.append(lbl, badge);
      sec.appendChild(secHead);

      const btnRow = document.createElement('div');
      btnRow.className = 'tt-lr-row';
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'tt-lr-btn green';
      addBtn.style.flex = '1';
      addBtn.dataset.role = 'fab-add-ai';
      addBtn.textContent = tr('addAiBtn');
      addBtn.disabled = count >= maxP || !getNextAvailableAiId(gc);
      addBtn.addEventListener('click', () => addLocalAi(gc));

      const remBtn = document.createElement('button');
      remBtn.type = 'button';
      remBtn.className = 'tt-lr-btn';
      remBtn.style.flex = '1';
      remBtn.dataset.role = 'fab-remove-ai';
      remBtn.textContent = tr('removeAiBtn');
      remBtn.disabled = ais.length === 0;
      remBtn.addEventListener('click', () => removeLocalAi(gc));
      btnRow.append(addBtn, remBtn);
      sec.appendChild(btnRow);

      if (ais.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'tt-lr-muted';
        empty.textContent = tr('rosterNoAi');
        sec.appendChild(empty);
      } else {
        for (const aiId of ais) {
          const item = document.createElement('div');
          item.className = 'tt-lr-roster-item';
          const left = document.createElement('span');
          left.style.display = 'flex';
          left.style.alignItems = 'center';
          left.style.gap = '6px';
          const swatch = document.createElement('span');
          swatch.className = 'tt-lr-laika-swatch';
          swatch.style.background = getAiColorHex(aiId);
          swatch.style.border = `3px solid ${getAiTreadHex(aiId)}`;
          const nm = document.createElement('span');
          nm.textContent = getAiDisplayName(aiId);
          left.append(swatch, nm);

          const kick = document.createElement('button');
          kick.type = 'button';
          kick.className = 'tt-lr-btn red';
          kick.textContent = tr('kickAiBtn');
          kick.addEventListener('click', () => removeLocalAi(gc, aiId));
          item.append(left, kick);
          sec.appendChild(item);
        }
      }

      const autoRow = document.createElement('label');
      autoRow.style.display = 'flex';
      autoRow.style.alignItems = 'center';
      autoRow.style.gap = '6px';
      autoRow.style.cursor = 'pointer';
      const autoChk = document.createElement('input');
      autoChk.type = 'checkbox';
      autoChk.checked = runtime.activeConfig.autoAi !== false;
      autoChk.addEventListener('change', () => {
        runtime.activeConfig.autoAi = autoChk.checked;
        if (gc.__ttLocalConfig) gc.__ttLocalConfig.autoAi = autoChk.checked;
        saveConfig(runtime.activeConfig);
        if (runtime.isLocalConfigOpen && refs.NewGameOverlay) syncLocalOverlayControls(refs.NewGameOverlay);
      });
      autoRow.append(autoChk, document.createTextNode(tr('autoAiShort')));
      sec.appendChild(autoRow);

      const reconfigBtn = document.createElement('button');
      reconfigBtn.type = 'button';
      reconfigBtn.className = 'tt-lr-btn primary';
      reconfigBtn.textContent = tr('reconfigureBtn');
      reconfigBtn.addEventListener('click', () => {
        runtime.drawerOpen = false;
        drawer.style.display = 'none';
        runtime.reopenLocalConfigOnLobby = true;
        try { gc.endGame?.(); } catch (_) {}
      });
      sec.appendChild(reconfigBtn);
      drawer.appendChild(sec);
    }

    // Section B: Consolidated Settings (always accessible from Lobby & In-Game)
    const cfg = runtime.activeConfig;
    const minP = Math.max(2, getHumanPlayerIds().length || 2);
    const settingsSec = document.createElement('div');
    settingsSec.className = 'tt-lr-drawer-section';
    const settingsHead = document.createElement('div');
    settingsHead.className = 'tt-lr-section-label';
    settingsHead.textContent = tr('settingsTitle');
    settingsSec.appendChild(settingsHead);

    // Language (12 languages matching Better Chat)
    const langRow = document.createElement('div');
    langRow.className = 'tt-lr-row';
    const langLbl = document.createElement('label');
    langLbl.textContent = tr('languageLabel');
    const langSel = document.createElement('select');
    langSel.className = 'tt-lr-select';
    langSel.dataset.role = 'lang-select';
    for (const code of LANG_ORDER) {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = LANG_LABELS[code] || code;
      langSel.appendChild(opt);
    }
    langSel.value = getLang();
    langSel.addEventListener('change', () => setLocalLang(langSel.value));
    langRow.append(langLbl, langSel);
    settingsSec.appendChild(langRow);

    // Theme mode (year-round Halloween / Christmas)
    const themeRow = document.createElement('div');
    themeRow.className = 'tt-lr-row';
    const themeLbl = document.createElement('label');
    themeLbl.textContent = tr('themedModeLabel');
    const themeSel = document.createElement('select');
    themeSel.className = 'tt-lr-select';
    themeSel.dataset.role = 'themed-mode';
    [
      ['random', tr('themeRandom')],
      ['standard', tr('themeStandard')],
      ['halloween', tr('themeHalloween')],
      ['christmas', tr('themeChristmas')],
    ].forEach(([val, text]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = text;
      themeSel.appendChild(opt);
    });
    themeSel.value = cfg.themedMode || 'random';
    themeSel.addEventListener('change', () => {
      cfg.themedMode = themeSel.value;
      saveConfig(cfg);
    });
    themeRow.append(themeLbl, themeSel);
    settingsSec.appendChild(themeRow);

    // Local custom map pool
    const poolRow = document.createElement('div');
    poolRow.className = 'tt-lr-row';
    const poolLbl = document.createElement('label');
    poolLbl.textContent = tr('customPoolLabel');
    const poolSel = document.createElement('select');
    poolSel.className = 'tt-lr-select';
    poolSel.dataset.role = 'custom-group';
    const allOpt = document.createElement('option');
    allOpt.value = '';
    allOpt.textContent = tr('customAllEnabled');
    poolSel.appendChild(allOpt);
    for (const g of loadVaultGroups()) {
      const opt = document.createElement('option');
      opt.value = g.id;
      opt.textContent = g.name || 'Group';
      poolSel.appendChild(opt);
    }
    poolSel.value = cfg.customMazeGroup || '';

    const countRow = document.createElement('div');
    countRow.className = 'tt-lr-row';
    const countBadge = document.createElement('span');
    countBadge.className = 'tt-lr-badge';
    countBadge.dataset.role = 'playable-count';
    const updateCount = () => {
      countBadge.textContent = tr('customPoolCount', countPlayableLocalMazes(cfg, minP));
    };
    updateCount();

    poolSel.addEventListener('change', () => {
      cfg.customMazeGroup = poolSel.value;
      saveConfig(cfg);
      updateCount();
    });
    poolRow.append(poolLbl, poolSel);

    const manageBtn = document.createElement('button');
    manageBtn.type = 'button';
    manageBtn.className = 'tt-lr-btn';
    manageBtn.dataset.role = 'manage-local-maps';
    manageBtn.textContent = tr('manageMapsBtn');
    manageBtn.addEventListener('click', () => openLocalMapPoolModal(updateCount));
    countRow.append(countBadge, manageBtn);

    settingsSec.append(poolRow, countRow);
    if (!inLocal && runtime.activeLobbyState && typeof runtime.activeLobbyState._createLocalGame === 'function') {
      const openLocalBtn = document.createElement('button');
      openLocalBtn.type = 'button';
      openLocalBtn.className = 'tt-lr-btn primary';
      openLocalBtn.dataset.role = 'open-local-room';
      openLocalBtn.textContent = tr('openLocalRoomBtn');
      openLocalBtn.addEventListener('click', () => {
        runtime.drawerOpen = false;
        drawer.style.display = 'none';
        runtime.activeLobbyState._createLocalGame();
      });
      settingsSec.appendChild(openLocalBtn);
    }
    drawer.appendChild(settingsSec);

    positionDrawer();
  }

  function refreshAllUi() {
    ensureBlueprintFab();
    renderBlueprintDrawer();
    if (refs.NewGameOverlay) {
      ensureTranslationToggle(refs.NewGameOverlay);
      localizeNativeOverlay(refs.NewGameOverlay, getShowTranslation());
      if (runtime.isLocalConfigOpen) {
        syncLocalOverlayControls(refs.NewGameOverlay);
      }
    }
    if (runtime.mapModalEl) applyRootTheme(runtime.mapModalEl);
  }

  // =========================================================================
  // 14. Manage Local Maps Modal (thumbnails + per-map ON/OFF toggle)
  // =========================================================================
  function openLocalMapPoolModal(onChange) {
    injectStyles();
    if (runtime.mapModalEl) runtime.mapModalEl.remove();

    const backdrop = document.createElement('div');
    backdrop.id = 'tt-local-map-modal';
    backdrop.className = 'tt-lr-backdrop';
    applyRootTheme(backdrop);

    const modal = document.createElement('div');
    modal.className = 'tt-lr-modal';
    backdrop.appendChild(modal);

    const render = () => {
      applyRootTheme(backdrop);
      modal.innerHTML = '';
      const lib = loadVaultLibrary();

      const header = document.createElement('div');
      header.className = 'tt-lr-row';
      const title = document.createElement('strong');
      title.style.fontSize = '15px';
      title.textContent = tr('mapModalTitle');
      const btns = document.createElement('div');
      btns.style.display = 'flex';
      btns.style.gap = '6px';

      const enableAll = document.createElement('button');
      enableAll.type = 'button';
      enableAll.className = 'tt-lr-btn green';
      enableAll.textContent = tr('enableAllBtn');
      enableAll.addEventListener('click', () => {
        const cur = loadVaultLibrary();
        cur.forEach((m) => { m.localDisabled = false; });
        window.__TT_LOCAL_MAZE_BRIDGE__?.saveLibrary?.(cur);
        if (!window.__TT_LOCAL_MAZE_BRIDGE__?.saveLibrary) localStorage.setItem(LIBRARY_KEY, JSON.stringify(cur));
        render();
        onChange?.();
      });

      const disableAll = document.createElement('button');
      disableAll.type = 'button';
      disableAll.className = 'tt-lr-btn';
      disableAll.textContent = tr('disableAllBtn');
      disableAll.addEventListener('click', () => {
        const cur = loadVaultLibrary();
        cur.forEach((m) => { m.localDisabled = true; });
        window.__TT_LOCAL_MAZE_BRIDGE__?.saveLibrary?.(cur);
        if (!window.__TT_LOCAL_MAZE_BRIDGE__?.saveLibrary) localStorage.setItem(LIBRARY_KEY, JSON.stringify(cur));
        render();
        onChange?.();
      });

      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'tt-lr-btn';
      close.textContent = tr('closeBtn');
      close.addEventListener('click', () => {
        backdrop.remove();
        runtime.mapModalEl = null;
      });
      btns.append(enableAll, disableAll, close);
      header.append(title, btns);

      const hint = document.createElement('div');
      hint.className = 'tt-lr-muted';
      hint.textContent = tr('mapModalHint');
      modal.append(header, hint);

      if (!lib.length) {
        const empty = document.createElement('div');
        empty.className = 'tt-lr-muted';
        empty.textContent = tr('mapModalEmpty');
        modal.appendChild(empty);
        return;
      }

      const grid = document.createElement('div');
      grid.className = 'tt-lr-map-grid';
      for (const m of lib) {
        const a = analyseLocalMaze(m.data);
        const card = document.createElement('div');
        card.className = 'tt-lr-map-card' + (m.localDisabled ? ' disabled' : '');

        if (window.__TT_LOCAL_MAZE_BRIDGE__?.createPreviewCanvas) {
          try {
            card.appendChild(window.__TT_LOCAL_MAZE_BRIDGE__.createPreviewCanvas(m.data, 165, 86));
          } catch (_) {}
        }

        const name = document.createElement('div');
        name.style.fontWeight = '700';
        name.style.whiteSpace = 'nowrap';
        name.style.overflow = 'hidden';
        name.style.textOverflow = 'ellipsis';
        name.textContent = m.name || 'Untitled';
        card.appendChild(name);

        const metaRow = document.createElement('div');
        metaRow.className = 'tt-lr-row';
        const status = document.createElement('span');
        status.className = 'tt-lr-muted';
        status.textContent = a.playable ? tr('mapMaxPlayers', a.maxPlayers) : tr('mapUnplayable', a.reason);

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'tt-lr-btn ' + (m.localDisabled ? '' : 'green');
        toggleBtn.textContent = m.localDisabled ? tr('mapDisabled') : tr('mapEnabled');
        toggleBtn.addEventListener('click', () => {
          if (window.__TT_LOCAL_MAZE_BRIDGE__?.setLocalDisabled) {
            window.__TT_LOCAL_MAZE_BRIDGE__.setLocalDisabled(m.id, !m.localDisabled);
          } else {
            const cur = loadVaultLibrary();
            const found = cur.find((x) => x.id === m.id);
            if (found) found.localDisabled = !found.localDisabled;
            localStorage.setItem(LIBRARY_KEY, JSON.stringify(cur));
          }
          render();
          onChange?.();
        });
        metaRow.append(status, toggleBtn);
        card.appendChild(metaRow);
        grid.appendChild(card);
      }
      modal.appendChild(grid);
    };

    backdrop.addEventListener('click', (ev) => {
      if (ev.target === backdrop) {
        backdrop.remove();
        runtime.mapModalEl = null;
      }
    });

    document.body.appendChild(backdrop);
    runtime.mapModalEl = backdrop;
    render();
  }

  // =========================================================================
  // 15. Hook NewGameOverlay (Dual Mode: Local Config vs Untouched Online)
  // =========================================================================
  function getWrapperDom(overlay) {
    const w = overlay?.wrapper;
    if (!w) return null;
    return w[0] || w;
  }

  function readCratesFromOverlay(overlay) {
    if (typeof overlay._getSelectedCrates === 'function') {
      return overlay._getSelectedCrates();
    }
    const pairs = [
      [overlay.laserSetting, COLLECTIBLE_TYPES.CRATE_LASER],
      [overlay.doubleBarrelSetting, COLLECTIBLE_TYPES.CRATE_DOUBLE_BARREL],
      [overlay.shotgunSetting, COLLECTIBLE_TYPES.CRATE_SHOTGUN],
      [overlay.homingMissileSetting, COLLECTIBLE_TYPES.CRATE_HOMING_MISSILE],
      [overlay.mineSetting, COLLECTIBLE_TYPES.CRATE_MINE],
      [overlay.gatlingGunSetting, COLLECTIBLE_TYPES.CRATE_GATLING_GUN],
      [overlay.fragBombSetting, COLLECTIBLE_TYPES.CRATE_FRAG_BOMB],
      [overlay.shieldSetting, COLLECTIBLE_TYPES.CRATE_SHIELD],
    ];
    const out = [];
    for (const [el, id] of pairs) {
      if (el?.prop?.('checked')) out.push(id);
    }
    return out;
  }

  function localizeEl(el, key, enable) {
    if (!el) return;
    if (el.dataset.ttOrigText === undefined) {
      el.dataset.ttOrigText = el.textContent;
    }
    el.textContent = enable ? tr(key) : el.dataset.ttOrigText;
  }

  function localizeNativeOverlay(overlay, enable) {
    const root = getWrapperDom(overlay);
    if (!root) return;

    const labelMap = {
      laser: 'overlayLaser',
      doubleBarrel: 'overlayDoubleBarrel',
      shotgun: 'overlayShotgun',
      homingMissile: 'overlayHomingMissile',
      mine: 'overlayMine',
      gatlingGun: 'overlayGatlingGun',
      fragBomb: 'overlayFragBomb',
      shield: 'overlayShield',
      storm: 'overlayFog',
      symmetric: 'overlaySymmetric',
      randomMazes: 'overlayRandom',
      themedMazes: 'overlayThemed',
      customMazes: 'overlayCustomMazes',
      rank: 'overlayRanked',
    };
    for (const [forId, i18nKey] of Object.entries(labelMap)) {
      const lbl = root.querySelector(`label[for="${forId}"]`);
      if (lbl) localizeEl(lbl, i18nKey, enable);
    }

    const headingMap = {
      'Game mode': 'overlayGameMode',
      'Maximum number of tanks': 'overlayMaxTanks',
      'Mazes': 'overlayMazes',
    };
    for (const el of root.querySelectorAll('.subheadline')) {
      if (el.dataset.ttLocalOnly || el.closest?.('[data-tt-translate-toggle="1"]')) continue;
      if (el.tagName === 'LABEL') continue;
      const orig = el.dataset.ttOrigText !== undefined ? el.dataset.ttOrigText : el.textContent.trim();
      const key = headingMap[orig];
      if (key) localizeEl(el, key, enable);
    }

    // Mode segmented buttons (Last Tank Standing / Deathmatch)
    const modeDom = overlay.modeSetting?.element?.[0] || overlay.modeSetting?.element;
    if (modeDom) {
      const btns = modeDom.querySelectorAll('button');
      if (btns[0]) localizeEl(btns[0], 'overlayClassic', enable);
      if (btns[1]) localizeEl(btns[1], 'overlayDeathmatch', enable);
    }

    // Premium button & message (preserve child button container inside getPremiumMessage!)
    const premBtnDom = overlay.getPremiumButton?.[0] || overlay.getPremiumButton;
    if (premBtnDom) localizeEl(premBtnDom, 'overlayGetPremium', enable);
    const premMsgDom = overlay.getPremiumMessage?.[0] || overlay.getPremiumMessage;
    if (premMsgDom) {
      const firstTextNode = [...premMsgDom.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim().length > 0);
      if (firstTextNode) {
        if (premMsgDom.dataset.ttOrigMsgText === undefined) {
          premMsgDom.dataset.ttOrigMsgText = firstTextNode.nodeValue;
        }
        firstTextNode.nodeValue = enable ? tr('overlayPremiumMsg') : premMsgDom.dataset.ttOrigMsgText;
      }
    }

    // Start button (context-aware: Local vs Online)
    const startDom = overlay.startButton?.[0] || overlay.startButton;
    if (startDom) {
      if (overlay.startButton.__ttOrigText === undefined) {
        overlay.startButton.__ttOrigText = startDom.textContent || 'Start game';
      }
      const nextText = runtime.isLocalConfigOpen
        ? (enable ? tr('startLocalBtn') : I18N.en.startLocalBtn)
        : (enable ? tr('overlayStartOnline') : (overlay.startButton.__ttOrigText || 'Start game'));
      if (typeof overlay.startButton.text === 'function') overlay.startButton.text(nextText);
      else startDom.textContent = nextText;
    }
  }

  function ensureTranslationToggle(overlay) {
    const root = getWrapperDom(overlay);
    if (!root) return;
    let wrap = root.querySelector('[data-tt-translate-toggle="1"]');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'setting';
      wrap.dataset.ttTranslateToggle = '1';
      wrap.dataset.ttRole = 'translate-toggle-wrap';

      const chk = document.createElement('input');
      chk.id = 'ttShowTranslation';
      chk.type = 'checkbox';
      chk.addEventListener('change', () => {
        setShowTranslation(chk.checked);
      });

      const lbl = document.createElement('label');
      lbl.htmlFor = 'ttShowTranslation';
      lbl.className = 'subheadline';
      lbl.dataset.ttRole = 'translate-toggle-label';

      wrap.append(chk, lbl);
      const customDom = overlay.customMazesSetting?.[0] || overlay.customMazesSetting;
      const settingRow = customDom?.closest?.('.settingRow') || root.querySelector('.settingRow');
      if (settingRow) settingRow.appendChild(wrap);
      else root.appendChild(wrap);
    }
    wrap.style.display = '';
    const chk = wrap.querySelector('#ttShowTranslation');
    const lbl = wrap.querySelector('[data-tt-role="translate-toggle-label"]');
    if (chk) chk.checked = getShowTranslation();
    if (lbl) lbl.textContent = tr('showTranslationLabel');
  }

  function ensureNativeLocalOverlayControls(overlay) {
    const root = getWrapperDom(overlay);
    if (!root) return;
    const premDom = overlay.premiumSettings?.[0] || overlay.premiumSettings || root;
    const maxTanksDom = overlay.maxNumberOfPlayersSetting?.element?.[0] || overlay.maxNumberOfPlayersSetting?.element;

    // 1. Native segmented control for AI bots right after Maximum number of tanks
    let aiHeading = root.querySelector('[data-tt-role="ai-heading"]');
    let aiGroup = root.querySelector('[data-tt-role="ai-group"]');
    if (!aiHeading || !aiGroup) {
      aiHeading = document.createElement('div');
      aiHeading.className = 'subheadline';
      aiHeading.dataset.ttLocalOnly = '1';
      aiHeading.dataset.ttRole = 'ai-heading';

      aiGroup = document.createElement('div');
      aiGroup.className = 'buttonGroup setting';
      aiGroup.dataset.ttLocalOnly = '1';
      aiGroup.dataset.ttRole = 'ai-group';

      const opts = ['auto', 0, 1, 2, 3, 4, 5, 6, 7];
      for (const val of opts) {
        const cell = document.createElement('div');
        const btn = document.createElement('button');
        btn.className = 'medium';
        btn.type = 'button';
        btn.tabIndex = -1;
        btn.dataset.aiVal = String(val);
        btn.textContent = val === 'auto' ? tr('aiAuto') : String(val);
        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          runtime.activeConfig.aiCount = val === 'auto' ? 'auto' : Number(val);
          saveConfig(runtime.activeConfig);
          syncLocalOverlayControls(overlay);
        });
        cell.appendChild(btn);
        aiGroup.appendChild(cell);
      }

      if (maxTanksDom && maxTanksDom.parentNode === premDom) {
        maxTanksDom.parentNode.insertBefore(aiHeading, maxTanksDom.nextSibling);
        maxTanksDom.parentNode.insertBefore(aiGroup, aiHeading.nextSibling);
      } else {
        premDom.appendChild(aiHeading);
        premDom.appendChild(aiGroup);
      }
    }

    // 2. Native Auto-AI checkbox inside .settingRow (right where Ranked was hidden)
    let autoWrap = root.querySelector('[data-tt-role="auto-ai-wrap"]');
    if (!autoWrap) {
      autoWrap = document.createElement('div');
      autoWrap.className = 'setting';
      autoWrap.dataset.ttLocalOnly = '1';
      autoWrap.dataset.ttRole = 'auto-ai-wrap';

      const chk = document.createElement('input');
      chk.id = 'ttLocalAutoAi';
      chk.type = 'checkbox';
      chk.addEventListener('change', () => {
        runtime.activeConfig.autoAi = chk.checked;
        saveConfig(runtime.activeConfig);
      });

      const lbl = document.createElement('label');
      lbl.htmlFor = 'ttLocalAutoAi';
      lbl.className = 'subheadline';
      lbl.dataset.ttRole = 'auto-ai-label';
      lbl.textContent = tr('autoAiLabel');

      autoWrap.append(chk, lbl);
      const customDom = overlay.customMazesSetting?.[0] || overlay.customMazesSetting;
      const settingRow = customDom?.closest?.('.settingRow') || root.querySelector('.settingRow');
      if (settingRow) settingRow.appendChild(autoWrap);
      else root.appendChild(autoWrap);
    }

    syncLocalOverlayControls(overlay);
  }

  function syncLocalAiButtons(overlay) {
    const root = getWrapperDom(overlay);
    if (!root) return;
    const aiGroup = root.querySelector('[data-tt-role="ai-group"]');
    if (!aiGroup) return;

    const humans = getHumanPlayerIds().length;
    const roomMax = Math.max(2, Math.min(GAME_MAX_ACTIVE_PLAYERS, Number(overlay.selectedMaxNumberOfPlayers) || runtime.activeConfig.maxPlayers));
    const maxAllowedAi = Math.max(0, Math.min(GAME_MAX_ACTIVE_PLAYERS - 1, roomMax - humans));

    if (runtime.activeConfig.aiCount !== 'auto' && Number(runtime.activeConfig.aiCount) > maxAllowedAi) {
      runtime.activeConfig.aiCount = maxAllowedAi;
      saveConfig(runtime.activeConfig);
    }

    const showTr = getShowTranslation();
    for (const cell of aiGroup.children) {
      const btn = cell.querySelector('button');
      if (!btn) continue;
      const val = btn.dataset.aiVal;
      if (val === 'auto') {
        btn.disabled = false;
        btn.textContent = showTr ? tr('aiAuto') : I18N.en.aiAuto;
      } else {
        const n = Number(val);
        btn.disabled = n > maxAllowedAi;
      }
      cell.classList.toggle('selected', String(runtime.activeConfig.aiCount) === val);
    }
  }

  function syncLocalOverlayControls(overlay) {
    const root = getWrapperDom(overlay);
    if (!root) return;
    const cfg = runtime.activeConfig;
    const showTr = getShowTranslation();

    const aiHeading = root.querySelector('[data-tt-role="ai-heading"]');
    const aiGroup = root.querySelector('[data-tt-role="ai-group"]');
    const autoWrap = root.querySelector('[data-tt-role="auto-ai-wrap"]');

    if (aiHeading) {
      aiHeading.textContent = showTr ? tr('aiCountLabel') : I18N.en.aiCountLabel;
      aiHeading.style.display = '';
    }
    if (aiGroup) {
      aiGroup.style.display = '';
      syncLocalAiButtons(overlay);
    }
    if (autoWrap) {
      autoWrap.style.display = '';
      const chk = autoWrap.querySelector('#ttLocalAutoAi');
      const lbl = autoWrap.querySelector('[data-tt-role="auto-ai-label"]');
      if (chk) chk.checked = cfg.autoAi !== false;
      if (lbl) lbl.textContent = showTr ? tr('autoAiLabel') : I18N.en.autoAiLabel;
    }
  }

  function applyLocalOverlayState(overlay) {
    const cfg = runtime.activeConfig;
    // Unlock all premium settings for non-premium users in Local mode
    overlay.premiumSettings?.removeClass?.('note');
    overlay.modeSetting?.enable?.();
    overlay.symmetricSetting?.prop?.('disabled', false);
    overlay.stormSetting?.prop?.('disabled', false);
    overlay.randomMazesSetting?.prop?.('disabled', false);
    overlay.themedMazesSetting?.prop?.('disabled', false);
    overlay.customMazesSetting?.prop?.('disabled', false);
    overlay.getPremiumMessage?.hide?.();
    overlay.getPremiumButton?.hide?.();

    // Hide & force-disable Ranked
    overlay.rankSetting?.prop?.('checked', false);
    overlay.rankSetting?.prop?.('disabled', true);
    overlay.rankSetting?.closest?.('.setting')?.hide?.();
    overlay.rankSetting?.parent?.()?.hide?.();

    // Hydrate saved local config
    overlay.symmetricSetting?.prop?.('checked', !!cfg.symmetric);
    overlay.stormSetting?.prop?.('checked', !!cfg.storm);
    overlay.customMazesSetting?.prop?.('checked', cfg.mazeTypes?.custom !== false);
    overlay.randomMazesSetting?.prop?.('checked', cfg.mazeTypes?.random !== false);
    overlay.themedMazesSetting?.prop?.('checked', cfg.mazeTypes?.themed !== false);

    if (cfg.mode === GAME_MODES.DEATHMATCH) {
      overlay.modeSetting?.setSelection?.(1);
      overlay.selectedMode = GAME_MODES.DEATHMATCH;
    } else {
      overlay.modeSetting?.setSelection?.(0);
      overlay.selectedMode = GAME_MODES.CLASSIC;
    }

    const maxP = getEffectiveMaxPlayers(cfg);
    overlay.selectedMaxNumberOfPlayers = maxP;
    overlay.maxNumberOfPlayersSetting?.setSelection?.(maxP - 2);
    overlay._updateMaxNumberOfPlayersButtons?.();
    overlay._updateRandomMazesSetting?.();

    // Hydrate crates
    const cratePairs = [
      [overlay.laserSetting, 0],
      [overlay.doubleBarrelSetting, 1],
      [overlay.shotgunSetting, 2],
      [overlay.homingMissileSetting, 3],
      [overlay.mineSetting, 4],
      [overlay.gatlingGunSetting, 5],
      [overlay.fragBombSetting, 6],
      [overlay.shieldSetting, 7],
    ];
    const crateSet = new Set(Array.isArray(cfg.crates) ? cfg.crates : ALL_CRATE_IDS);
    for (const [el, cid] of cratePairs) {
      el?.prop?.('disabled', false);
      el?.prop?.('checked', crateSet.has(cid));
    }

    // Mount native AI segmented control & Auto-AI checkbox (zero dark custom card!)
    ensureNativeLocalOverlayControls(overlay);

    // Independent "Show translation" toggle (visible in BOTH Local & Online)
    ensureTranslationToggle(overlay);

    // Localize all native TankTrouble labels & buttons according to Show translation switch
    localizeNativeOverlay(overlay, getShowTranslation());

    // Sync AI grey-out & clamping after controls exist
    syncLocalAiButtons(overlay);

    // Intercept startButton click cleanly in capture phase without blocking D.popOverlay + Dt.createNewGame
    const startDom = overlay.startButton?.[0] || overlay.startButton;
    if (startDom && !startDom.__ttLocalBound) {
      startDom.__ttLocalBound = true;
      startDom.addEventListener(
        'click',
        () => {
          if (!runtime.isLocalConfigOpen) return;

          const symmetric = !!overlay.symmetricSetting?.prop?.('checked');
          const cap = symmetric ? SYMMETRIC_MAX_ACTIVE_PLAYERS : GAME_MAX_ACTIVE_PLAYERS;
          const rawMax = Number(overlay.selectedMaxNumberOfPlayers) || runtime.activeConfig.maxPlayers;
          const selectedMode = overlay.selectedMode === GAME_MODES.DEATHMATCH
            ? GAME_MODES.DEATHMATCH
            : GAME_MODES.CLASSIC;

          const nextCfg = {
            ...runtime.activeConfig,
            mode: selectedMode,
            symmetric,
            maxPlayers: Math.max(2, Math.min(cap, rawMax)),
            storm: !!overlay.stormSetting?.prop?.('checked'),
            crates: readCratesFromOverlay(overlay),
            mazeTypes: {
              random: !!overlay.randomMazesSetting?.prop?.('checked'),
              themed: !!overlay.themedMazesSetting?.prop?.('checked'),
              custom: !!overlay.customMazesSetting?.prop?.('checked'),
            },
          };

          runtime.pendingLocalConfig = nextCfg;
          runtime.pendingLocalStart = true;

          // Safety net in case startButton has no native Dt.createNewGame binding
          setTimeout(() => {
            if (runtime.pendingLocalStart) {
              runtime.pendingLocalStart = false;
              const cfg = runtime.pendingLocalConfig || nextCfg;
              runtime.pendingLocalConfig = null;
              try { overlay.hide?.(); } catch (_) {}
              startLocalGame(runtime.activeLobbyState, cfg);
            }
          }, 0);
        },
        true
      );
    }
  }

  function restoreOnlineOverlayState(overlay) {
    const root = getWrapperDom(overlay);
    if (root) {
      for (const el of root.querySelectorAll('[data-tt-local-only="1"]')) {
        el.style.display = 'none';
      }
    }
    overlay.rankSetting?.prop?.('disabled', false);
    overlay.rankSetting?.closest?.('.setting')?.show?.();
    overlay.rankSetting?.parent?.()?.show?.();
    overlay.getPremiumButton?.show?.();
    ensureTranslationToggle(overlay);
    localizeNativeOverlay(overlay, getShowTranslation());
  }

  function hookNewGameOverlay(ngo) {
    if (!ngo || ngo.__ttLocalHooked) return;
    ngo.__ttLocalHooked = true;
    refs.NewGameOverlay = ngo;

    const origShow = ngo.show.bind(ngo);
    ngo.show = function ttLocalOverlayShow(...args) {
      const res = origShow(...args);
      if (runtime.isLocalConfigOpen) {
        applyLocalOverlayState(this);
      } else {
        restoreOnlineOverlayState(this);
      }
      return res;
    };

    if (typeof ngo.hide === 'function') {
      const origHide = ngo.hide.bind(ngo);
      ngo.hide = function ttLocalOverlayHide(...args) {
        const res = origHide(...args);
        const root = getWrapperDom(this);
        if (root) {
          for (const el of root.querySelectorAll('[data-tt-local-only="1"]')) {
            el.style.display = 'none';
          }
        }
        runtime.isLocalConfigOpen = false;
        return res;
      };
    }

    if (typeof ngo.setNumberOfPlayers === 'function') {
      const origSetNum = ngo.setNumberOfPlayers.bind(ngo);
      ngo.setNumberOfPlayers = function ttLocalSetNum(...args) {
        const res = origSetNum(...args);
        if (runtime.isLocalConfigOpen) {
          syncLocalAiButtons(this);
        }
        return res;
      };
    }

    if (typeof ngo._updateMaxNumberOfPlayersButtons === 'function') {
      const origUpdateMax = ngo._updateMaxNumberOfPlayersButtons.bind(ngo);
      ngo._updateMaxNumberOfPlayersButtons = function ttLocalUpdateMax(...args) {
        if (!runtime.isLocalConfigOpen) return origUpdateMax(...args);
        const mode = typeof this._getSelectedMode === 'function'
          ? this._getSelectedMode()
          : (this.selectedMode === GAME_MODES.DEATHMATCH ? GAME_MODES.DEATHMATCH : GAME_MODES.CLASSIC);
        const modeMin = mode === GAME_MODES.DEATHMATCH ? 3 : 2;
        const humans = getHumanPlayerIds().length;
        const minP = Math.max(humans, modeMin);
        const maxP = this.symmetricSetting?.prop?.('checked') ? SYMMETRIC_MAX_ACTIVE_PLAYERS : GAME_MAX_ACTIVE_PLAYERS;
        const safeMin = Math.min(minP, maxP);

        if (this.selectedMaxNumberOfPlayers < safeMin) {
          this.maxNumberOfPlayersSetting?.setSelection?.(safeMin - 2);
          this.selectedMaxNumberOfPlayers = safeMin;
        } else if (this.selectedMaxNumberOfPlayers > maxP) {
          this.maxNumberOfPlayersSetting?.setSelection?.(maxP - 2);
          this.selectedMaxNumberOfPlayers = maxP;
        }

        this.maxNumberOfPlayersSetting?.disable?.();
        for (let i = safeMin; i <= maxP; i++) {
          this.maxNumberOfPlayersSetting?.enableIndex?.(i - 2);
        }
        syncLocalAiButtons(this);
      };
    }

    if (typeof ngo._updateRandomMazesSetting === 'function') {
      const origRand = ngo._updateRandomMazesSetting.bind(ngo);
      ngo._updateRandomMazesSetting = function ttLocalRand(...args) {
        if (!runtime.isLocalConfigOpen) return origRand(...args);
        const mustRandom = !this.customMazesSetting?.prop?.('checked') && !this.themedMazesSetting?.prop?.('checked');
        if (mustRandom) this.randomMazesSetting?.prop?.('checked', true);
        this.randomMazesSetting?.prop?.('disabled', mustRandom);
        this.randomMazesSetting?.siblings?.('label')?.toggleClass?.('note', mustRandom);
      };
    }

    if (typeof ngo._updateCrate === 'function') {
      const origUpdateCrate = ngo._updateCrate.bind(ngo);
      ngo._updateCrate = function ttLocalUpdateCrate(el, crateType, reset, defaults) {
        if (!runtime.isLocalConfigOpen) return origUpdateCrate(el, crateType, reset, defaults);
        if (Array.isArray(defaults) && defaults.includes(crateType)) {
          const override = this.crateOverridesMap?.[crateType];
          const checked = !reset && override !== undefined ? override : true;
          el?.prop?.('checked', checked);
          el?.prop?.('disabled', false);
          el?.siblings?.('label')?.removeClass?.('note');
        } else {
          el?.prop?.('checked', false);
          el?.prop?.('disabled', true);
          el?.siblings?.('label')?.addClass?.('note');
        }
      };
    }
  }

  // =========================================================================
  // 16. Hook AddUserBox ("Add AI (Laika)") & TankInfoBox ("Kick AI")
  // =========================================================================
  function hookAddUserBox(box) {
    if (!box || box.__ttLocalHooked) return;
    box.__ttLocalHooked = true;
    refs.AddUserBox = box;

    let addAiBtnEl = null;
    const origShow = box.show?.bind(box);
    if (origShow) {
      box.show = function ttLocalAddUserShow(...args) {
        const res = origShow(...args);
        const contentDom = this.addUserContent?.[0] || this.addUserContent;
        if (!contentDom) return res;
        if (!addAiBtnEl) {
          addAiBtnEl = document.createElement('button');
          addAiBtnEl.type = 'button';
          addAiBtnEl.className = 'medium';
          addAiBtnEl.tabIndex = -1;
          addAiBtnEl.id = 'tt-local-add-ai-btn';
          addAiBtnEl.style.minWidth = '198px';
          addAiBtnEl.style.marginTop = '6px';
          addAiBtnEl.addEventListener('click', () => {
            addLocalAi();
            try { this.hide?.(); } catch (_) {}
          });
          contentDom.appendChild(addAiBtnEl);
        }
        addAiBtnEl.textContent = tr('addAiBoxBtn');
        const gc = getActiveGameController();
        const show = !!(gc && gc.__ttLocalRoom);
        addAiBtnEl.style.display = show ? '' : 'none';
        if (show) {
          const full = (gc.model?.getActiveAndQueuedPlayerCount?.() || 0) >= getEffectiveMaxPlayers(gc.__ttLocalConfig || runtime.activeConfig);
          addAiBtnEl.disabled = full || !getNextAvailableAiId(gc);
          const atMaxHumans = getHumanPlayerIds().length >= 3;
          if (atMaxHumans) {
            this.addUserGuest?.hide?.();
            this.addUserOtherDiv?.hide?.();
          } else {
            this.addUserGuest?.show?.();
            this.addUserOtherDiv?.show?.();
          }
        } else {
          this.addUserGuest?.show?.();
          this.addUserOtherDiv?.show?.();
        }
        return res;
      };
    }
  }

  function hookTankInfoBox(tib) {
    if (!tib || tib.__ttLocalHooked) return;
    tib.__ttLocalHooked = true;
    refs.TankInfoBox = tib;

    let kickAiBtnEl = null;
    const origShowRel = tib._showRelevantButtonsAndInfo?.bind(tib);
    if (origShowRel) {
      tib._showRelevantButtonsAndInfo = function ttLocalTibShowRel(...args) {
        const res = origShowRel(...args);
        const isTargetLocalAi = isLocalAiInGame(this.playerId);
        const infoDom = this.infoActions?.[0] || this.infoActions || this.info?.[0] || this.info;

        if (isTargetLocalAi) {
          // Hide irrelevant online actions for local virtual AIs
          this.infoFavouriteStarOff?.hide?.();
          this.infoFavouriteStarOn?.hide?.();
          this.infoGameJoin?.hide?.();
          this.infoGameJoinQueue?.hide?.();
          this.infoChat?.hide?.();
          this.infoAdminLookup?.hide?.();
          this.infoSignUp?.hide?.();
          this.infoLogOut?.hide?.();

          if (infoDom && !kickAiBtnEl) {
            kickAiBtnEl = document.createElement('button');
            kickAiBtnEl.type = 'button';
            kickAiBtnEl.className = 'warning medium';
            kickAiBtnEl.tabIndex = -1;
            kickAiBtnEl.id = 'tt-local-kick-ai-btn';
            kickAiBtnEl.style.minWidth = '140px';
            kickAiBtnEl.style.marginTop = '4px';
            kickAiBtnEl.addEventListener('click', () => {
              removeLocalAi(getActiveGameController(), tib.playerId);
              try { tib.hide?.(); } catch (_) {}
            });
            infoDom.appendChild(kickAiBtnEl);
          }
          if (kickAiBtnEl) {
            kickAiBtnEl.textContent = tr('kickAiBtn');
            kickAiBtnEl.style.display = '';
          }
        } else if (kickAiBtnEl) {
          kickAiBtnEl.style.display = 'none';
        }
        return res;
      };
    }
  }

  // =========================================================================
  // 17. Hook UILobbyState, UIGameState & PlayerPanel UIMainState
  // =========================================================================
  function layoutLobbyButtons(lobby) {
    if (!lobby || !lobby.game || !lobby.localGameButton) return;
    const gameH = Number(lobby.game.height) || 0;
    if (gameH <= 0) return;
    const gameEl = document.getElementById('game');
    const panelEl = document.getElementById('playerPanel');
    const gameRect = gameEl?.getBoundingClientRect?.();
    const panelRect = panelEl?.getBoundingClientRect?.();
    const cssPanelH = panelRect && panelRect.height > 20 ? panelRect.height : 180;
    const scaleY = gameRect && gameRect.height > 0 ? (gameH / gameRect.height) : 1;
    const panelHGame = cssPanelH * scaleY;
    const safeLocalY = Math.round(gameH - panelHGame - 56);
    const defaultLocalY = Math.round(gameH / 1.5);

    if (defaultLocalY > safeLocalY) {
      const nextLocalY = Math.max(Math.round(gameH * 0.42), safeLocalY);
      lobby.localGameButton.y = nextLocalY;
      const maxTopRowY = nextLocalY - 82;
      if (lobby.randomGameButton && lobby.randomGameButton.y > maxTopRowY) {
        const delta = lobby.randomGameButton.y - maxTopRowY;
        lobby.randomGameButton.y = maxTopRowY;
        if (lobby.randomGameInfo) lobby.randomGameInfo.y -= delta;
        if (lobby.createGameButton) lobby.createGameButton.y = maxTopRowY;
        if (lobby.createGameInfo) lobby.createGameInfo.y -= delta;
      }
    } else {
      lobby.localGameButton.y = defaultLocalY;
    }
  }

  function hookUILobbyState(cls) {
    if (!cls || cls.__ttLocalHooked) return;
    cls.__ttLocalHooked = true;
    refs.UILobbyState = cls;
    refs.origCreateLocalGame = cls.prototype._createLocalGame;

    const origCreateNewGame = cls.prototype.createNewGame;
    if (typeof origCreateNewGame === 'function') {
      cls.prototype.createNewGame = function ttLocalInterceptCreateNewGame(...args) {
        if (runtime.pendingLocalStart) {
          runtime.pendingLocalStart = false;
          const cfg = runtime.pendingLocalConfig || runtime.activeConfig;
          runtime.pendingLocalConfig = null;
          return startLocalGame(this, cfg);
        }
        return origCreateNewGame.apply(this, args);
      };
    }

    const origCreate = cls.prototype.create;
    if (typeof origCreate === 'function') {
      cls.prototype.create = function ttLocalLobbyCreate(...args) {
        runtime.activeLobbyState = this;
        const res = origCreate.apply(this, args);
        try { layoutLobbyButtons(this); } catch (_) {}
        if (runtime.reopenLocalConfigOnLobby) {
          runtime.reopenLocalConfigOnLobby = false;
          setTimeout(() => {
            try { this._createLocalGame(); } catch (_) {}
          }, 80);
        }
        return res;
      };
    }

    const origOnSizeChange = cls.prototype._onSizeChangeHandler;
    if (typeof origOnSizeChange === 'function') {
      cls.prototype._onSizeChangeHandler = function ttLocalLobbyResize(...args) {
        const res = origOnSizeChange.apply(this, args);
        try { layoutLobbyButtons(this); } catch (_) {}
        return res;
      };
    }

    cls.prototype._createLocalGame = function ttLocalInterceptCreateLocalGame() {
      runtime.activeLobbyState = this;
      runtime.isLocalConfigOpen = true;
      runtime.pendingLocalStart = false;
      if (typeof this._createNewGame === 'function') {
        return this._createNewGame();
      }
      if (refs.NewGameOverlay) {
        refs.NewGameOverlay.show({});
      } else {
        startLocalGame(this, runtime.activeConfig);
      }
    };
  }

  function hookUIGameState(cls) {
    if (!cls || cls.__ttLocalHooked) return;
    cls.__ttLocalHooked = true;
    refs.UIGameState = cls;

    const origInit = cls.prototype.init;
    if (typeof origInit === 'function') {
      cls.prototype.init = function ttLocalGameInit(gc, ...rest) {
        runtime.activeGameController = gc || null;
        runtime.inLocalGame = !!(gc && gc.__ttLocalRoom);
        renderBlueprintDrawer();
        return origInit.apply(this, [gc, ...rest]);
      };
    }

    const origShutdown = cls.prototype.shutdown;
    if (typeof origShutdown === 'function') {
      cls.prototype.shutdown = function ttLocalSafeShutdown(...args) {
        // Fix TankTrouble's Mt.removeAllAIManagers() for..of + splice leak
        clearAllAiManagersSafely();
        runtime.inLocalGame = false;
        runtime.activeGameController = null;
        renderBlueprintDrawer();
        return origShutdown.apply(this, args);
      };
    }

    const origAuthHandler = cls.prototype._authenticationEventHandler;
    if (typeof origAuthHandler === 'function') {
      cls.prototype._authenticationEventHandler = function ttLocalAuthHandler(sender, eventType, payload) {
        const res = origAuthHandler.apply(this, arguments);
        const gc = getActiveGameController();
        if (gc && gc.__ttLocalRoom && (gc.__ttLocalConfig?.autoAi ?? runtime.activeConfig.autoAi)) {
          const maxP = getEffectiveMaxPlayers(gc.__ttLocalConfig || runtime.activeConfig);
          const count = gc.model?.getActiveAndQueuedPlayerCount?.() || 0;
          const ais = getActiveAiIdsInGame(gc);
          const humans = getHumanPlayerIds();
          if (String(eventType).toLowerCase().includes('authenticated') && !String(eventType).toLowerCase().includes('deauth')) {
            if (count > maxP && ais.length > 0) removeLocalAi(gc);
          } else if (String(eventType).toLowerCase().includes('deauth')) {
            if (humans.length <= 1 && count <= 1 && ais.length === 0 && count < maxP) {
              addLocalAi(gc);
            }
          }
          renderBlueprintDrawer();
        }
        return res;
      };
    }
  }

  // Keep PlayerPanel "+" (loginTankIcon) visible with 3 local human tanks while AI slots remain
  function hookUIMainState(cls) {
    if (!cls || cls.__ttLocalHooked) return;
    cls.__ttLocalHooked = true;
    refs.UIMainState = cls;

    const origUpdateUI = cls.prototype._updateUI;
    if (typeof origUpdateUI === 'function') {
      cls.prototype._updateUI = function ttLocalPanelUpdateUI(...args) {
        runtime.activePlayerPanelState = this;
        const gc = getActiveGameController();
        const localIds = Array.isArray(this.localPlayerIds) ? this.localPlayerIds : [];
        const onlineIds = Array.isArray(this.onlinePlayerIds) ? this.onlinePlayerIds : [];
        const needKeepLogin =
          isLocalMode() &&
          this.showLoginIcon &&
          localIds.length >= 3 &&
          !!gc &&
          (gc.model?.getActiveAndQueuedPlayerCount?.() || 0) < getEffectiveMaxPlayers(gc.__ttLocalConfig || runtime.activeConfig) &&
          !!getNextAvailableAiId(gc);

        if (!needKeepLogin) {
          return origUpdateUI.apply(this, args);
        }

        const prevLogin = this.loginTankIcon;
        const origRemove = prevLogin && prevLogin.remove;
        if (prevLogin && typeof origRemove === 'function') {
          prevLogin.remove = () => {};
        }

        let res;
        try {
          res = origUpdateUI.apply(this, args);
        } finally {
          if (prevLogin && typeof origRemove === 'function') {
            prevLogin.remove = origRemove;
          }
        }

        // Re-layout icons & spawn/refresh loginTankIcon using TankTrouble's exact PlayerPanel metrics
        const MAX_WIDTH = 800;
        const SIDE_MARGIN = 30;
        const MIN_WIDTH_PER_ICON = 137;
        const MAX_ICONS_BEFORE_INTERLEAVING = 3;
        const INTERLEAVE_HEIGHT = 20;
        const INTERLEAVE_OFFSET = 8;
        const ICON_INTERLEAVE_SCALE = 0.9;
        const MAX_HEIGHT = 180;
        const ICON_BOTTOM_MARGIN = 50;

        const total = localIds.length + onlineIds.length + 1;
        const slotW = (MAX_WIDTH - SIDE_MARGIN * 2) / total;
        const scale = Math.min(1, slotW / MIN_WIDTH_PER_ICON);
        const interleave = total > MAX_ICONS_BEFORE_INTERLEAVING;
        const scoreY = interleave ? INTERLEAVE_HEIGHT - INTERLEAVE_OFFSET : 0;

        // Infer assetScale dynamically from any existing local tank icon if available
        let assetScale = 1;
        if (localIds.length > 0 && this.localTankIcons?.[localIds[0]]?.icon?.x) {
          const oldSlotW = (MAX_WIDTH - SIDE_MARGIN * 2) / Math.max(1, localIds.length + onlineIds.length);
          const expectedX = 0.5 * oldSlotW + SIDE_MARGIN;
          const actualX = this.localTankIcons[localIds[0]].icon.x;
          if (actualX > 0) assetScale = expectedX / actualX;
        }

        let idx = 0;
        for (const id of localIds) {
          const cx = (idx + 0.5) * slotW + SIDE_MARGIN;
          const my = interleave ? (1 - idx % 2) * INTERLEAVE_HEIGHT - INTERLEAVE_OFFSET : 0;
          const s = interleave ? scale * (idx % 2 === 1 ? ICON_INTERLEAVE_SCALE : 1) : 1;
          const entry = this.localTankIcons?.[id];
          if (entry) {
            entry.avatar?.refresh?.(cx / assetScale, ((MAX_HEIGHT - ICON_BOTTOM_MARGIN) / 2 + my) / assetScale, s);
            entry.icon?.refresh?.(cx / assetScale, ((MAX_HEIGHT - ICON_BOTTOM_MARGIN) / 2 + my) / assetScale, s);
            entry.name?.refresh?.(cx / assetScale, my / assetScale, scale, this.inRankedGame);
            entry.score?.refresh?.(cx / assetScale, scoreY / assetScale);
          }
          idx++;
        }
        for (const id of onlineIds) {
          const cx = (idx + 0.5) * slotW + SIDE_MARGIN;
          const my = interleave ? (1 - idx % 2) * INTERLEAVE_HEIGHT - INTERLEAVE_OFFSET : 0;
          const s = interleave ? scale * (idx % 2 === 1 ? ICON_INTERLEAVE_SCALE : 1) : 1;
          const entry = this.onlineTankIcons?.[id];
          if (entry) {
            entry.avatar?.refresh?.(cx / assetScale, ((MAX_HEIGHT - ICON_BOTTOM_MARGIN) / 2 + my) / assetScale, s);
            entry.icon?.refresh?.(cx / assetScale, ((MAX_HEIGHT - ICON_BOTTOM_MARGIN) / 2 + my) / assetScale, s);
            entry.name?.refresh?.(cx / assetScale, my / assetScale, scale, this.inRankedGame);
            entry.score?.refresh?.(cx / assetScale, scoreY / assetScale);
          }
          idx++;
        }

        const lx = (idx + 0.5) * slotW + SIDE_MARGIN;
        const ly = interleave ? (1 - idx % 2) * INTERLEAVE_HEIGHT - INTERLEAVE_OFFSET : 0;
        const ls = interleave ? scale * (idx % 2 === 1 ? ICON_INTERLEAVE_SCALE : 1) : 1;
        if (prevLogin) {
          this.loginTankIcon = prevLogin;
          this.loginTankIcon.refresh?.(lx / assetScale, ((MAX_HEIGHT - ICON_BOTTOM_MARGIN) / 2 + ly) / assetScale, ls);
        } else if (this.tankIconLoginSprite) {
          this.loginTankIcon = this.tankIconLoginSprite;
          this.tankIconLoginSprite.spawn?.(lx / assetScale, ((MAX_HEIGHT - ICON_BOTTOM_MARGIN) / 2 + ly) / assetScale, ls);
        }

        return res;
      };
    }
  }

  // =========================================================================
  // 18. Object.prototype Property Traps (document_start) + Bootstrap Capture
  // =========================================================================
  function trapProp(name, predicate, onFound, deleteOnMatch = true) {
    if (Object.prototype.hasOwnProperty.call(Object.prototype, name)) return;
    let backed = undefined;
    try {
      Object.defineProperty(Object.prototype, name, {
        configurable: true,
        enumerable: false,
        get() {
          return backed;
        },
        set(val) {
          Object.defineProperty(this, name, {
            value: val,
            writable: true,
            configurable: true,
            enumerable: true,
          });
          if (predicate(val)) {
            if (deleteOnMatch) {
              try { delete Object.prototype[name]; } catch (_) {}
            }
            try { onFound(val); } catch (_) {}
          }
        },
      });
    } catch (_) {
      backed = undefined;
    }
  }

  trapProp(
    'NewGameOverlay',
    (v) => v && typeof v === 'object' && typeof v.show === 'function' && typeof v._initialise === 'function',
    hookNewGameOverlay
  );
  trapProp(
    'TankInfoBox',
    (v) => v && typeof v === 'object' && typeof v._showRelevantButtonsAndInfo === 'function',
    hookTankInfoBox
  );
  trapProp(
    'AddUserBox',
    (v) => v && typeof v === 'object' && typeof v.show === 'function' && 'addUserContent' in v,
    hookAddUserBox
  );
  trapProp(
    'UILobbyState',
    (v) => typeof v === 'function' && typeof v.prototype?._createLocalGame === 'function',
    hookUILobbyState
  );
  trapProp(
    'UIGameState',
    (v) => typeof v === 'function' && typeof v.prototype?._authenticationEventHandler === 'function' && typeof v.prototype?._spawnCelebration === 'function',
    hookUIGameState
  );
  // IMPORTANT: multiple sub-apps assign *.UIMainState; DO NOT delete trap on non-matching class!
  trapProp(
    'UIMainState',
    (v) => typeof v === 'function' && typeof v.prototype?.getLocalTankIconPosition === 'function' && typeof v.prototype?._authenticationEventHandler === 'function',
    (v) => {
      hookUIMainState(v);
      try { delete Object.prototype.UIMainState; } catch (_) {}
    },
    false
  );

  // Capture Users (P) and GameManager (me) immediately at document_start via temporary Array.prototype.push observer
  function startBootstrapCapture() {
    if (refs.Users) return;
    const origPush = Array.prototype.push;
    let restored = false;
    const restore = () => {
      if (restored) return;
      restored = true;
      Array.prototype.push = origPush;
    };
    Array.prototype.push = function ttBootstrapPush(...items) {
      for (const item of items) {
        const ctx = item && item.context;
        if (typeof ctx === 'function') {
          if (!refs.Users && typeof ctx.getAllPlayerIds === 'function' && typeof ctx.isAnyUser === 'function') {
            refs.Users = ctx;
            attachUsersListener(ctx);
          }
          if (!refs.GameManager && typeof ctx.getGameController === 'function' && typeof ctx.setGameController === 'function') {
            refs.GameManager = ctx;
          }
        }
      }
      if (refs.Users) restore();
      return origPush.apply(this, items);
    };
    setTimeout(restore, 15000);
  }

  startBootstrapCapture();

  // Mount single draggable Blueprint Floating Ball as soon as DOM body is ready
  if (document.body) {
    ensureBlueprintFab();
  } else {
    document.addEventListener('DOMContentLoaded', ensureBlueprintFab, { once: true });
  }

  // Sync UI on vault or preference changes from content.js
  window.addEventListener('tt-local-maze-vault-changed', () => {
    renderBlueprintDrawer();
  });
  window.addEventListener('tt-local-maze-prefs-changed', () => {
    refreshAllUi();
  });

  // Expose minimal debug/test API
  function attachUsersListener(usersObj) {
    if (!usersObj || usersObj.__ttLocalListenerAttached || typeof usersObj.addEventListener !== 'function') return;
    usersObj.__ttLocalListenerAttached = true;
    try {
      usersObj.addEventListener(() => {
        if (runtime.isLocalConfigOpen && refs.NewGameOverlay) {
          refs.NewGameOverlay._updateMaxNumberOfPlayersButtons?.();
        }
      }, usersObj);
    } catch (_) {}
  }

  window.__TT_LOCAL_ROOM__ = {
    loadConfig,
    saveConfig,
    getLang,
    setLocalLang,
    getShowTranslation,
    setShowTranslation,
    LANG_ORDER,
    AI_PALETTES,
    analyseLocalMaze,
    getLocalMazePool,
    countPlayableLocalMazes,
    isVirtualAiId,
    isAnyAiId,
    getAiConfig,
    getAllAiIds: () => [...ALL_LOCAL_AI_IDS],
    addLocalAi,
    removeLocalAi,
    clearAllAiManagersSafely,
    startLocalGame,
    createLocalClassicMode,
    createLocalDeathmatchMode,
    spawnStormZone,
    openLocalMapPoolModal,
    ensureBlueprintFab,
    renderBlueprintDrawer,
    localizeNativeOverlay,
    syncLocalAiButtons,
    layoutLobbyButtons,
    refs,
    runtime,
  };
})();
