(() => {
  'use strict';

  const SAVE_KEY = 'we-are-the-warrior-save-v2';
  const AGES = [
    {
      name: 'Stone Age',
      icon: '🪨',
      units: [
        { name: 'Caveman', icon: '🧔', role: 'melee' },
        { name: 'Thrower', icon: '🪨', role: 'ranged' },
        { name: 'Dino', icon: '🦖', role: 'tank', trait: 'armor' }
      ]
    },
    {
      name: 'Farm Age',
      icon: '🌾',
      units: [
        { name: 'Farmer', icon: '🌾', role: 'melee' },
        { name: 'Slinger', icon: '🪢', role: 'ranged' },
        { name: 'Scythe', icon: '⚔️', role: 'tank', trait: 'cleave' }
      ]
    },
    {
      name: 'Spartan Age',
      icon: '🛡️',
      units: [
        { name: 'Spartan', icon: '🛡️', role: 'melee', trait: 'armor' },
        { name: 'Archer', icon: '🏹', role: 'ranged', trait: 'pierce' },
        { name: 'Rider', icon: '🐎', role: 'tank', trait: 'cleave' }
      ]
    },
    {
      name: 'Renaissance',
      icon: '⚔️',
      units: [
        { name: 'Swordsman', icon: '⚔️', role: 'melee', trait: 'cleave' },
        { name: 'Musketeer', icon: '🔫', role: 'ranged', trait: 'pierce' },
        { name: 'Cannon', icon: '💥', role: 'siege', trait: 'splash' }
      ]
    },
    {
      name: 'Modern Age',
      icon: '🪖',
      units: [
        { name: 'Soldier', icon: '💂', role: 'melee', trait: 'armor' },
        { name: 'Rifleman', icon: '🔫', role: 'ranged', trait: 'pierce' },
        { name: 'Tank', icon: '🛻', role: 'tank', trait: 'armor' }
      ]
    },
    {
      name: 'Space Age',
      icon: '🚀',
      units: [
        { name: 'Astro-Knight', icon: '🚀', role: 'melee', trait: 'cleave' },
        { name: 'Trooper', icon: '🤖', role: 'ranged', trait: 'pierce' },
        { name: 'Spaceship', icon: '👽', role: 'siege', trait: 'splash' }
      ]
    }
  ];
  const EVOLUTION_COSTS = [0, 2500, 20000, 130000, 1000000, 10000000];
  const KILL_GOLD_BY_AGE = [1, 2, 3, 5, 8, 13];
  const ROLE_STATS = {
    melee: { cost: 10, hp: 120, damage: 12, speed: 32, range: 38, cooldown: 1, armor: 1 },
    ranged: { cost: 25, hp: 38, damage: 18, speed: 28, range: 220, cooldown: 1.3, armor: 1 },
    tank: { cost: 60, hp: 488, damage: 35, speed: 22, range: 44, cooldown: 1.6, armor: 0.7 },
    siege: { cost: 90, hp: 320, damage: 55, speed: 20, range: 250, cooldown: 2.2, armor: 0.85, splash: 70 }
  };
  const ROLE_LABELS = { melee: 'Mêlée', ranged: 'Distance', tank: 'Tank', siege: 'Siège' };
  const RARITY = {
    common: { label: 'Commun', base: 0.02, step: 0.05 },
    rare: { label: 'Rare', base: 0.04, step: 0.1 },
    epic: { label: 'Épique', base: 0.07, step: 0.15 },
    legendary: { label: 'Légendaire', base: 0.12, step: 0.2 }
  };
  const SKILLS = [
    { id: 'meteor', name: 'Météore', icon: '☄️', unlockTimeline: 3, description: 'Inflige des dégâts à tous les ennemis.' },
    { id: 'rally', name: 'Rally', icon: '📣', unlockTimeline: 6, description: 'Double les dégâts pendant 10 secondes.' },
    { id: 'heal', name: 'Soin', icon: '💚', unlockTimeline: 10, description: 'Restaure 50 % de la vie de la base.' }
  ];
  const CARD_GROUPS = [
    {
      rarity: 'common',
      names: ['Caveman', 'Thrower', 'Farmer', 'Slinger', 'Spartan', 'Archer', 'Swordsman', 'Musketeer', 'Soldier', 'Rifleman', 'Astro-Knight', 'Trooper', 'Aristotle', 'Caesar', 'Samurai', 'Knight'],
      icons: ['🧔', '🪨', '🌾', '🪢', '🛡️', '🏹', '⚔️', '🔫', '💂', '🔫', '🚀', '🤖', '📜', '👑', '⚔️', '🗡️']
    },
    {
      rarity: 'rare',
      names: ['Dino', 'Scythe', 'Rider', 'Cannon', 'Tank', 'Spaceship', 'T-Rex Head', 'Robot Head'],
      icons: ['🦖', '⚔️', '🐎', '💥', '🛻', '👽', '🦖', '🤖']
    },
    {
      rarity: 'epic',
      names: ['Dino Rider', 'Spartan Warrior', 'Cannonier', 'Tank Commander'],
      icons: ['🦖', '🛡️', '💥', '🛻']
    },
    {
      rarity: 'legendary',
      names: ['T-Rex Alpha', 'Robot Prime'],
      icons: ['🦖', '🤖']
    }
  ];

  const $ = id => document.getElementById(id);
  const canvas = $('battlefield');
  const ctx = canvas.getContext('2d');
  const CARD_CATALOG = buildCardCatalog();
  let battleMode = 'attack';
  let battleSpeed = 1;
  let battle = null;
  let lastFrame = performance.now();
  let uiTimer = 0;
  let saveTimer = 0;
  let state = loadState();

  function buildCardCatalog() {
    const catalog = [];
    CARD_GROUPS.forEach(group => {
      group.names.forEach((name, index) => {
        const card = {
          id: `${group.rarity}-${index}`,
          name,
          icon: group.icons[index],
          rarity: group.rarity,
          effect: index % 2 === 0 ? 'damage' : 'health'
        };
        if (group.rarity === 'epic') card.secondary = 'baseHealth';
        if (group.rarity === 'legendary') card.secondary = card.effect === 'damage' ? 'foodRate' : 'coinGain';
        catalog.push(card);
      });
    });
    return catalog;
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function createQuests() {
    return [
      { id: 'deploy', title: 'Déployer 10 unités', target: 10, progress: 0, reward: 40, claimed: false },
      { id: 'win', title: 'Gagner 1 bataille', target: 1, progress: 0, reward: 40, claimed: false },
      { id: 'coins', title: 'Gagner 100 pièces', target: 100, progress: 0, reward: 40, claimed: false },
      { id: 'upgrades', title: 'Acheter 3 améliorations', target: 3, progress: 0, reward: 40, claimed: false },
      { id: 'cards', title: 'Ouvrir 5 cartes', target: 5, progress: 0, reward: 40, claimed: false }
    ];
  }

  function defaultState() {
    return {
      version: 2,
      timeline: 1,
      stageIndex: 0,
      maxStageUnlocked: 0,
      bossBeaten: [false, false, false, false, false, false],
      gold: 0,
      gems: 200,
      foodUpgradeLevel: 0,
      baseUpgradeLevel: 0,
      unitUnlocks: [true, false, false],
      hardMode: false,
      cards: {},
      summonLevel: 1,
      summonProgress: 0,
      daily: { date: today(), quests: createQuests(), adRewards: 0 }
    };
  }

  function loadState() {
    const base = defaultState();
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!saved || saved.version !== 2) return base;
      return {
        ...base,
        ...saved,
        bossBeaten: Array.isArray(saved.bossBeaten) && saved.bossBeaten.length === 6 ? saved.bossBeaten : base.bossBeaten,
        unitUnlocks: Array.isArray(saved.unitUnlocks) && saved.unitUnlocks.length === 3 ? saved.unitUnlocks : base.unitUnlocks,
        cards: saved.cards || {},
        daily: {
          ...base.daily,
          ...(saved.daily || {}),
          quests: saved.daily && Array.isArray(saved.daily.quests) ? saved.daily.quests : base.daily.quests
        }
      };
    } catch {
      return base;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {}
  }

  function ensureDaily() {
    if (state.daily.date !== today()) {
      state.daily = { date: today(), quests: createQuests(), adRewards: 0 };
    }
  }

  function formatNumber(value) {
    const number = Math.floor(value);
    if (number >= 1000000000) return `${(number / 1000000000).toFixed(1)}Md`;
    if (number >= 1000000) return `${(number / 1000000).toFixed(1)}M`;
    if (number >= 10000) return `${(number / 1000).toFixed(1)}k`;
    return number.toLocaleString('fr-FR');
  }

  function currentAgeIndex() {
    return Math.floor(state.stageIndex / 5);
  }

  function currentBattleIndex() {
    return state.stageIndex % 5;
  }

  function currentAge() {
    return AGES[currentAgeIndex()];
  }

  function isBossBattle() {
    return currentBattleIndex() === 4;
  }

  function isReplay() {
    return state.stageIndex < state.maxStageUnlocked;
  }

  function timelineEnemyMultiplier() {
    return Math.pow(1.2, Math.max(0, state.timeline - 2));
  }

  function timelineGoldMultiplier() {
    return Math.pow(1.8, state.timeline - 1);
  }

  function ageStatMultiplier() {
    return Math.pow(1.8, currentAgeIndex());
  }

  function ageFoodMultiplier() {
    return 1 + currentAgeIndex() * 0.6;
  }

  function hardModeMultiplier() {
    return state.hardMode ? 1.2 : 1;
  }

  function getCardBonuses() {
    const bonuses = { damage: 0, health: 0, baseHealth: 0, foodRate: 0, coinGain: 0 };
    CARD_CATALOG.forEach(card => {
      const cardState = state.cards[card.id];
      if (!cardState || cardState.level <= 0) return;
      const rarity = RARITY[card.rarity];
      const value = rarity.base * (1 + (cardState.level - 1) * rarity.step);
      bonuses[card.effect] += value;
      if (card.secondary) bonuses[card.secondary] += value * 0.5;
    });
    return bonuses;
  }

  function getFoodRate() {
    const bonuses = getCardBonuses();
    const kitchen = battle && battle.active ? 1 + battle.kitchenLevel * 0.2 : 1;
    return 0.18 * (1 + state.foodUpgradeLevel * 0.2) * ageFoodMultiplier() * (1 + bonuses.foodRate) * kitchen;
  }

  function getPlayerBaseMax() {
    const bonuses = getCardBonuses();
    return (200 + state.baseUpgradeLevel * 50) * ageStatMultiplier() * (1 + bonuses.baseHealth);
  }

  function getEnemyBaseMax() {
    return 500 * ageStatMultiplier() * timelineEnemyMultiplier() * hardModeMultiplier() * (1 + currentBattleIndex() * 0.1);
  }

  function getUnitFoodCost(unitIndex) {
    return ROLE_STATS[currentAge().units[unitIndex].role].cost;
  }

  function getUnitUnlockCost(unitIndex) {
    return [0, 100, 400][unitIndex];
  }

  function getFoodUpgradeCost() {
    return Math.ceil(50 * Math.pow(1.6, state.foodUpgradeLevel));
  }

  function getBaseUpgradeCost() {
    return Math.ceil(40 * Math.pow(1.65, state.baseUpgradeLevel));
  }

  function getEvolutionCost() {
    return EVOLUTION_COSTS[currentAgeIndex()];
  }

  function getKitchenCost() {
    const level = battle ? battle.kitchenLevel : 0;
    return Math.ceil(2 * ROLE_STATS.melee.cost * Math.pow(1.6, level));
  }

  function updateQuest(id, amount) {
    ensureDaily();
    const quest = state.daily.quests.find(item => item.id === id);
    if (!quest || quest.claimed) return;
    quest.progress = Math.min(quest.target, quest.progress + amount);
  }

  function createBattle() {
    const playerMax = getPlayerBaseMax();
    const enemyMax = getEnemyBaseMax();
    return {
      active: true,
      result: null,
      wasReplay: false,
      reward: 0,
      food: ROLE_STATS.melee.cost,
      coinsEarned: 0,
      playerBaseHp: playerMax,
      enemyBaseHp: enemyMax,
      playerMaxHp: playerMax,
      enemyMaxHp: enemyMax,
      units: [],
      enemies: [],
      projectiles: [],
      spawnQueue: [],
      wave: 0,
      waveTimer: 0.5,
      trickleTimer: 4,
      elapsed: 0,
      nextLane: 0,
      kitchenLevel: 0,
      kitchenUnlocked: state.stageIndex >= 1,
      skillsUsed: {},
      rallyTimer: 0,
      bannerText: '',
      bannerTimer: 0,
      bonuses: getCardBonuses()
    };
  }

  function startBattle() {
    battle = createBattle();
    $('battle-message').classList.add('hidden');
    renderUnitDock();
    renderSkillDock();
    renderBattleStatus();
  }

  function showIdleMessage() {
    battle = null;
    const age = currentAge();
    const message = $('battle-message');
    message.classList.remove('hidden');
    message.innerHTML = `
      <h3>${age.icon} ${age.name}</h3>
      <p>Bataille ${currentBattleIndex() + 1} / 5${isBossBattle() ? ' · Boss' : ''} · Timeline ${state.timeline}. Déploie tes unités et détruis la base ennemie.</p>
      <button id="start-battle" class="primary-button">Commencer la bataille</button>
    `;
    $('start-battle').addEventListener('click', startBattle);
    renderAll();
  }

  function goToNextStage() {
    if (state.stageIndex < 29) state.stageIndex += 1;
    battle = null;
    saveState();
    showIdleMessage();
  }

  function advanceTimeline() {
    state.timeline += 1;
    state.stageIndex = 0;
    state.maxStageUnlocked = 0;
    state.bossBeaten = [false, false, false, false, false, false];
    state.gold = 0;
    state.foodUpgradeLevel = 0;
    state.baseUpgradeLevel = 0;
    state.hardMode = false;
    battle = null;
    saveState();
    showIdleMessage();
  }

  function continueAfterBoss() {
    if (currentAgeIndex() >= AGES.length - 1) {
      advanceTimeline();
      return;
    }
    state.hardMode = true;
    if (state.stageIndex < 29) state.stageIndex += 1;
    battle = null;
    saveState();
    showIdleMessage();
  }

  function showBattleResult(result) {
    const message = $('battle-message');
    const won = result === 'win';
    const boss = isBossBattle();
    const ageIndex = currentAgeIndex();
    message.classList.remove('hidden');
    if (!won) {
      message.innerHTML = `
        <h3>Défaite</h3>
        <p>Ta base est détruite, mais tu conserves les pièces gagnées.<br>Pièces gagnées : ${formatNumber(battle.reward)}</p>
        <button id="battle-continue" class="primary-button">Réessayer</button>
      `;
      $('battle-continue').addEventListener('click', startBattle);
      return;
    }
    if (boss && ageIndex < AGES.length - 1) {
      const cost = getEvolutionCost();
      message.innerHTML = `
        <h3>Boss vaincu !</h3>
        <p>Pièces gagnées : ${formatNumber(battle.reward)}<br>Évolue maintenant ou continue avec des ennemis plus forts.</p>
        <div class="battle-actions">
          <button id="evolve-result" class="primary-button" ${state.gold < cost ? 'disabled' : ''}>Évoluer · ${formatNumber(cost)} 🪙</button>
          <button id="continue-result" class="secondary-button">Continuer sans évoluer</button>
        </div>
      `;
      $('evolve-result').addEventListener('click', evolve);
      $('continue-result').addEventListener('click', continueAfterBoss);
      return;
    }
    if (boss && ageIndex === AGES.length - 1) {
      message.innerHTML = `
        <h3>Timeline terminée !</h3>
        <p>Pièces gagnées : ${formatNumber(battle.reward)}</p>
        <button id="battle-continue" class="primary-button">Nouvelle timeline</button>
      `;
      $('battle-continue').addEventListener('click', advanceTimeline);
      return;
    }
    message.innerHTML = `
      <h3>Victoire !</h3>
      <p>Pièces gagnées : ${formatNumber(battle.reward)}</p>
      <button id="battle-continue" class="primary-button">${battle.wasReplay ? 'Rejouer' : 'Bataille suivante'}</button>
    `;
    $('battle-continue').addEventListener('click', () => {
      if (battle.wasReplay) startBattle();
      else goToNextStage();
    });
  }

  function endBattle(result) {
    if (!battle || !battle.active) return;
    battle.active = false;
    battle.result = result;
    battle.wasReplay = isReplay();
    const winBonus = result === 'win' ? 50 * KILL_GOLD_BY_AGE[currentAgeIndex()] * timelineGoldMultiplier() * (1 + battle.bonuses.coinGain) : 0;
    battle.reward = Math.floor(battle.coinsEarned + winBonus);
    state.gold += battle.reward;
    updateQuest('coins', battle.reward);
    if (result === 'win') {
      updateQuest('win', 1);
      if (!battle.wasReplay) {
        if (state.stageIndex < 29) state.maxStageUnlocked = Math.max(state.maxStageUnlocked, state.stageIndex + 1);
        if (isBossBattle()) state.bossBeaten[currentAgeIndex()] = true;
      }
    }
    saveState();
    renderAll();
    showBattleResult(result);
  }

  function spawnUnit(side, unitIndex, lane, boss = false) {
    const unit = currentAge().units[unitIndex];
    const role = ROLE_STATS[unit.role];
    const isPlayer = side === 'player';
    const scale = ageStatMultiplier() * (isPlayer ? 1 : timelineEnemyMultiplier() * hardModeMultiplier());
    const healthBonus = isPlayer ? 1 + battle.bonuses.health : 1;
    const damageBonus = isPlayer ? 1 + battle.bonuses.damage : 1;
    let hp = role.hp * scale * healthBonus;
    let damage = role.damage * scale * damageBonus;
    let icon = unit.icon;
    if (boss) {
      hp *= 3;
      damage *= 1.5;
      icon = '👑';
    }
    const unitObject = {
      side,
      unitIndex,
      icon,
      role: unit.role,
      trait: unit.trait || null,
      armor: (role.armor || 1) * (unit.trait === 'armor' ? 0.85 : 1),
      x: isPlayer ? 110 : 850,
      y: 110 + lane * 90,
      lane,
      hp,
      maxHp: hp,
      damage,
      speed: role.speed,
      range: role.range,
      cooldown: role.cooldown,
      attackTimer: Math.random() * 0.4,
      splash: role.splash || 0,
      boss,
      dead: false
    };
    if (isPlayer) battle.units.push(unitObject);
    else battle.enemies.push(unitObject);
    return unitObject;
  }

  function deployPlayerUnit(unitIndex) {
    if (!battle || !battle.active) return;
    if (!state.unitUnlocks[unitIndex]) return;
    const cost = getUnitFoodCost(unitIndex);
    if (battle.food < cost) return;
    battle.food -= cost;
    spawnUnit('player', unitIndex, battle.nextLane);
    battle.nextLane = (battle.nextLane + 1) % 3;
    updateQuest('deploy', 1);
    renderBattleStatus();
    saveState();
  }

  function getStageRecipe() {
    const ageIndex = currentAgeIndex();
    const battleIndex = currentBattleIndex();
    const density = 1 + ageIndex * 0.44;
    const base = [
      { melee: 3, ranged: 0, heavy: 0 },
      { melee: 3, ranged: 2, heavy: 0 },
      { melee: 4, ranged: 2, heavy: 1 },
      { melee: 4, ranged: 3, heavy: 2 },
      { melee: 5, ranged: 3, heavy: 2 }
    ];
    const factor = density * (1 + battleIndex * 0.08);
    return base.map(wave => ({
      melee: Math.max(1, Math.round(wave.melee * factor)),
      ranged: Math.round(wave.ranged * factor),
      heavy: Math.round(wave.heavy * factor)
    }));
  }

  function getWaveCounts(waveIndex) {
    const recipe = getStageRecipe();
    const source = recipe[Math.min(waveIndex, recipe.length - 1)];
    const repeat = Math.max(0, waveIndex - recipe.length + 1);
    const growth = Math.pow(1.22, repeat);
    return {
      melee: Math.max(1, Math.round(source.melee * growth)),
      ranged: Math.round(source.ranged * growth),
      heavy: Math.round(source.heavy * growth)
    };
  }

  function spawnEnemyWave() {
    const waveIndex = battle.wave;
    const counts = getWaveCounts(waveIndex);
    const entries = [];
    let lane = 0;
    let delay = 0;
    const add = (unitIndex, count) => {
      for (let index = 0; index < count; index += 1) {
        entries.push({ unitIndex, lane: lane % 3, time: battle.elapsed + delay });
        lane += 1;
        delay += 0.4;
      }
    };
    add(0, counts.melee);
    add(1, counts.ranged);
    add(2, counts.heavy);
    if (isBossBattle() && waveIndex === getStageRecipe().length - 1) {
      entries.push({ unitIndex: 2, lane: 1, time: battle.elapsed + delay, boss: true });
    }
    battle.spawnQueue.push(...entries);
    battle.wave += 1;
    battle.bannerText = `Vague ${battle.wave} · ${counts.melee} mêlée · ${counts.ranged} distance · ${counts.heavy} lourd`;
    battle.bannerTimer = 3;
  }

  function findTarget(unit, opponents) {
    let target = null;
    let bestDistance = Infinity;
    opponents.forEach(opponent => {
      if (opponent.dead || opponent.lane !== unit.lane) return;
      const distance = Math.abs(opponent.x - unit.x);
      if (distance < bestDistance) {
        bestDistance = distance;
        target = opponent;
      }
    });
    return target;
  }

  function getDamageMultiplier(attacker, target) {
    if (!attacker) return 1;
    let multiplier = 1;
    if (attacker.role === 'melee' && target.role === 'ranged') multiplier *= 1.5;
    if (attacker.role === 'ranged' && target.role === 'melee') multiplier *= 1.5;
    if (target.role === 'tank' && attacker.role === 'melee') multiplier *= 0.5;
    if (target.armor && attacker.trait !== 'pierce') multiplier *= target.armor;
    return multiplier;
  }

  function registerDeath(unit, attacker) {
    if (unit.dead) return;
    unit.dead = true;
    if (unit.side === 'enemy' && attacker && attacker.side === 'player') {
      const roleMultiplier = unit.role === 'tank' ? 5 : unit.role === 'siege' ? 3 : 1;
      battle.coinsEarned += KILL_GOLD_BY_AGE[currentAgeIndex()] * roleMultiplier * timelineGoldMultiplier() * (1 + battle.bonuses.coinGain);
    }
  }

  function dealDamage(target, amount, attacker, splash = 0) {
    if (!target || target.dead) return;
    target.hp -= amount * getDamageMultiplier(attacker, target);
    if (target.hp <= 0) registerDeath(target, attacker);
    if (splash > 0) {
      const opponents = target.side === 'enemy' ? battle.units : battle.enemies;
      opponents.forEach(opponent => {
        if (opponent === target || opponent.dead || opponent.lane !== target.lane) return;
        if (Math.abs(opponent.x - target.x) <= splash) {
          opponent.hp -= amount * 0.5 * getDamageMultiplier(attacker, opponent);
          if (opponent.hp <= 0) registerDeath(opponent, attacker);
        }
      });
    }
  }

  function getEffectiveDamage(unit) {
    return unit.damage * (battle.rallyTimer > 0 ? 2 : 1);
  }

  function fireAt(unit, target) {
    const damage = getEffectiveDamage(unit);
    if (unit.range > 60) {
      battle.projectiles.push({
        x: unit.x,
        y: unit.y,
        target,
        attacker: unit,
        damage,
        splash: unit.splash,
        speed: 420
      });
    } else {
      dealDamage(target, damage, unit);
    }
  }

  function attackBase(unit, isPlayer) {
    const damage = getEffectiveDamage(unit);
    if (isPlayer) {
      battle.enemyBaseHp -= damage;
      battle.coinsEarned += 0.5 * KILL_GOLD_BY_AGE[currentAgeIndex()] * timelineGoldMultiplier() * (1 + battle.bonuses.coinGain);
      if (battle.enemyBaseHp <= 0) endBattle('win');
    } else {
      battle.playerBaseHp -= damage;
      if (battle.playerBaseHp <= 0) endBattle('lose');
    }
  }

  function updateUnit(unit, opponents, dt, isPlayer) {
    if (unit.dead) return;
    unit.attackTimer -= dt;
    const target = findTarget(unit, opponents);
    const homeX = isPlayer ? 220 : 740;

    if (isPlayer && battleMode === 'defense') {
      if (target && Math.abs(target.x - unit.x) <= unit.range) {
        if (unit.attackTimer <= 0) {
          fireAt(unit, target);
          unit.attackTimer = unit.cooldown;
        }
      } else if (unit.x > homeX) {
        unit.x -= unit.speed * dt;
      }
      return;
    }

    if (target) {
      const distance = Math.abs(target.x - unit.x);
      if (distance <= unit.range) {
        if (unit.attackTimer <= 0) {
          fireAt(unit, target);
          unit.attackTimer = unit.cooldown;
        }
      } else {
        unit.x += Math.sign(target.x - unit.x) * unit.speed * dt;
      }
      return;
    }

    const baseX = isPlayer ? 900 : 60;
    if ((isPlayer && unit.x < baseX) || (!isPlayer && unit.x > baseX)) {
      unit.x += (isPlayer ? 1 : -1) * unit.speed * dt;
    } else if (unit.attackTimer <= 0) {
      attackBase(unit, isPlayer);
      unit.attackTimer = unit.cooldown;
    }
  }

  function updateProjectiles(dt) {
    battle.projectiles.forEach(projectile => {
      const target = projectile.target;
      if (!target || target.dead) {
        projectile.dead = true;
        return;
      }
      const dx = target.x - projectile.x;
      const dy = target.y - projectile.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 12) {
        dealDamage(target, projectile.damage, projectile.attacker, projectile.splash);
        projectile.dead = true;
      } else {
        projectile.x += (dx / distance) * projectile.speed * dt;
        projectile.y += (dy / distance) * projectile.speed * dt;
      }
    });
    battle.projectiles = battle.projectiles.filter(projectile => !projectile.dead);
  }

  function updateBattle(rawDt) {
    if (!battle || !battle.active) return;
    const dt = rawDt * battleSpeed;
    battle.elapsed += dt;
    battle.food += getFoodRate() * dt;
    if (battle.rallyTimer > 0) battle.rallyTimer = Math.max(0, battle.rallyTimer - dt);
    if (battle.bannerTimer > 0) battle.bannerTimer = Math.max(0, battle.bannerTimer - dt);
    battle.waveTimer -= dt;
    if (battle.waveTimer <= 0) {
      spawnEnemyWave();
      battle.waveTimer = 20;
    }
    battle.trickleTimer -= dt;
    if (battle.trickleTimer <= 0) {
      spawnUnit('enemy', 0, Math.floor(Math.random() * 3));
      battle.trickleTimer = 4;
    }
    while (battle.spawnQueue.length && battle.spawnQueue[0].time <= battle.elapsed) {
      const item = battle.spawnQueue.shift();
      spawnUnit('enemy', item.unitIndex, item.lane, item.boss);
    }
    battle.units.forEach(unit => updateUnit(unit, battle.enemies, dt, true));
    battle.enemies.forEach(unit => updateUnit(unit, battle.units, dt, false));
    updateProjectiles(dt);
    battle.units = battle.units.filter(unit => !unit.dead);
    battle.enemies = battle.enemies.filter(unit => !unit.dead);
  }

  function drawBase(x, y, color, icon) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 58, 120);
    ctx.font = '34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(icon, x + 29, y + 72);
  }

  function drawUnit(unit) {
    ctx.beginPath();
    ctx.arc(unit.x, unit.y, 17, 0, Math.PI * 2);
    ctx.fillStyle = unit.side === 'player' ? '#2f80ed' : '#eb5757';
    ctx.fill();
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(unit.icon, unit.x, unit.y + 7);
    const width = 34;
    ctx.fillStyle = '#0b1118';
    ctx.fillRect(unit.x - width / 2, unit.y - 28, width, 5);
    ctx.fillStyle = unit.side === 'player' ? '#66d19e' : '#ff6b6b';
    ctx.fillRect(unit.x - width / 2, unit.y - 28, width * Math.max(0, unit.hp / unit.maxHp), 5);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#101a24';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#1d3324';
    ctx.fillRect(0, 70, canvas.width, 300);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    [110, 200, 290].forEach(y => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    });
    drawBase(24, 150, '#274c71', '🏰');
    drawBase(878, 150, '#71272a', '🏰');
    if (!battle) return;
    battle.units.forEach(drawUnit);
    battle.enemies.forEach(drawUnit);
    battle.projectiles.forEach(projectile => {
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = projectile.attacker.side === 'player' ? '#f4c95d' : '#ff9f9f';
      ctx.fill();
    });
    if (battle.bannerTimer > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillRect(canvas.width / 2 - 250, 12, 500, 42);
      ctx.fillStyle = '#f3f6fa';
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(battle.bannerText, canvas.width / 2, 39);
    }
  }

  function renderResources() {
    $('gold').textContent = formatNumber(state.gold);
    $('gems').textContent = formatNumber(state.gems);
    $('timeline-label').textContent = `Timeline ${state.timeline}`;
    $('age-position').textContent = `Âge ${currentAgeIndex() + 1} · Bataille ${currentBattleIndex() + 1} / 5${isBossBattle() ? ' · Boss' : ''}`;
    $('age-name').textContent = `${currentAge().icon} ${currentAge().name}`;
    $('previous-age').disabled = Boolean(battle && battle.active) || state.stageIndex <= 0;
    $('next-age').disabled = Boolean(battle && battle.active) || state.stageIndex >= state.maxStageUnlocked;
    $('mode-toggle').textContent = `Mode : ${battleMode === 'attack' ? 'Attaque' : 'Défense'}`;
    $('speed-toggle').textContent = `Vitesse ×${battleSpeed}`;
    $('hard-mode-warning').hidden = !state.hardMode;
  }

  function renderBattleStatus() {
    const playerHp = battle ? Math.max(0, battle.playerBaseHp) : getPlayerBaseMax();
    const enemyHp = battle ? Math.max(0, battle.enemyBaseHp) : getEnemyBaseMax();
    const playerMax = battle ? battle.playerMaxHp : getPlayerBaseMax();
    const enemyMax = battle ? battle.enemyMaxHp : getEnemyBaseMax();
    $('player-base-fill').style.width = `${Math.max(0, playerHp / playerMax * 100)}%`;
    $('enemy-base-fill').style.width = `${Math.max(0, enemyHp / enemyMax * 100)}%`;
    $('player-base-text').textContent = `${formatNumber(playerHp)} / ${formatNumber(playerMax)}`;
    $('enemy-base-text').textContent = `${formatNumber(enemyHp)} / ${formatNumber(enemyMax)}`;
    $('food').textContent = formatNumber(battle ? battle.food : 0);
    $('food-rate').textContent = getFoodRate().toFixed(2);
    $('battle-coins').textContent = formatNumber(battle ? battle.coinsEarned : 0);
    if (battle && battle.active) {
      const nextIndex = battle.wave;
      const counts = getWaveCounts(nextIndex);
      const bossLabel = isBossBattle() && nextIndex === getStageRecipe().length - 1 ? ' · Boss' : '';
      const rallyLabel = battle.rallyTimer > 0 ? ` · Rally ${Math.ceil(battle.rallyTimer)} s` : '';
      $('wave-info').textContent = `Vague ${nextIndex + 1} dans ${Math.max(0, Math.ceil(battle.waveTimer))} s · ${counts.melee}M ${counts.ranged}D ${counts.heavy}L${bossLabel}${rallyLabel}`;
    } else {
      $('wave-info').textContent = 'Vague 1 imminente';
    }
    const kitchenActive = Boolean(battle && battle.active);
    $('kitchen-button').textContent = kitchenActive ? `Cuisine ${battle.kitchenLevel}/5` : 'Cuisine';
    $('kitchen-button').disabled = !kitchenActive || !battle.kitchenUnlocked || battle.kitchenLevel >= 5 || battle.food < getKitchenCost();
    updateUnitButtons();
  }

  function renderUnitDock() {
    const age = currentAge();
    $('unit-dock').innerHTML = age.units.map((unit, index) => {
      const role = ROLE_STATS[unit.role];
      const locked = !state.unitUnlocks[index];
      const meta = locked ? `Verrouillé · ${formatNumber(getUnitUnlockCost(index))} 🪙` : ROLE_LABELS[unit.role];
      return `
        <button class="unit-card ${locked ? 'locked' : ''}" data-unit="${index}" ${locked ? 'disabled' : ''}>
          <span class="unit-icon">${unit.icon}</span>
          <span>
            <span class="unit-name">${unit.name}</span>
            <span class="unit-meta">${meta}</span>
          </span>
          <span class="unit-cost">${locked ? '🔒' : `${formatNumber(getUnitFoodCost(index))} 🍖`}</span>
        </button>
      `;
    }).join('');
    updateUnitButtons();
  }

  function updateUnitButtons() {
    document.querySelectorAll('.unit-card').forEach((button, index) => {
      const locked = !state.unitUnlocks[index];
      const cost = getUnitFoodCost(index);
      const battleActive = Boolean(battle && battle.active);
      button.disabled = !battleActive || locked || battle.food < cost;
    });
  }

  function renderSkillDock() {
    $('skill-dock').innerHTML = SKILLS.map(skill => {
      const locked = state.timeline < skill.unlockTimeline;
      const used = Boolean(battle && battle.skillsUsed[skill.id]);
      const disabled = locked || !battle || !battle.active || used;
      const detail = locked ? `Timeline ${skill.unlockTimeline}` : used ? 'Utilisée' : skill.description;
      return `
        <button class="skill-card ${locked ? 'locked' : ''}" data-skill="${skill.id}" ${disabled ? 'disabled' : ''}>
          <strong>${skill.icon} ${skill.name}</strong>
          <small>${detail}</small>
        </button>
      `;
    }).join('');
  }

  function useSkill(skillId) {
    const skill = SKILLS.find(item => item.id === skillId);
    if (!skill || !battle || !battle.active || state.timeline < skill.unlockTimeline || battle.skillsUsed[skillId]) return;
    battle.skillsUsed[skillId] = true;
    if (skillId === 'meteor') {
      battle.enemies.forEach(enemy => dealDamage(enemy, 100 * ageStatMultiplier() * (1 + battle.bonuses.damage), { side: 'player', role: 'siege', trait: 'pierce' }));
    }
    if (skillId === 'rally') battle.rallyTimer = 10;
    if (skillId === 'heal') battle.playerBaseHp = Math.min(battle.playerMaxHp, battle.playerBaseHp + battle.playerMaxHp * 0.5);
    renderSkillDock();
    renderBattleStatus();
    saveState();
  }

  function renderUpgrades() {
    const ageIndex = currentAgeIndex();
    const bossBeaten = state.bossBeaten[ageIndex];
    const evolveCost = getEvolutionCost();
    $('evolve-button').textContent = bossBeaten ? `Évoluer · ${formatNumber(evolveCost)} 🪙` : 'Boss requis';
    $('evolve-button').disabled = Boolean(battle && battle.active) || !bossBeaten || state.gold < evolveCost;
    const upgrades = [
      {
        title: 'Production de nourriture',
        description: `Niveau ${state.foodUpgradeLevel} · +20 % de nourriture par niveau`,
        cost: getFoodUpgradeCost(),
        action: 'food'
      },
      {
        title: 'Santé de la base',
        description: `Niveau ${state.baseUpgradeLevel} · +50 de vie de base par niveau`,
        cost: getBaseUpgradeCost(),
        action: 'base'
      }
    ];
    [1, 2].forEach(index => {
      const unit = currentAge().units[index];
      const unlocked = state.unitUnlocks[index];
      upgrades.push({
        title: `Débloquer ${unit.icon} ${unit.name}`,
        description: unlocked ? 'Emplacement déjà débloqué' : `${ROLE_LABELS[unit.role]} · acheté une fois pour tous les âges`,
        cost: getUnitUnlockCost(index),
        action: `unlock-${index}`,
        unlocked
      });
    });
    $('upgrade-list').innerHTML = upgrades.map(upgrade => `
      <div class="upgrade-card">
        <div>
          <h3>${upgrade.title}</h3>
          <p>${upgrade.description}</p>
        </div>
        <button class="primary-button upgrade-action" data-action="${upgrade.action}" ${upgrade.unlocked || (battle && battle.active) || state.gold < upgrade.cost ? 'disabled' : ''}>
          ${upgrade.unlocked ? 'Débloquée' : `${formatNumber(upgrade.cost)} 🪙`}
        </button>
      </div>
    `).join('');
  }

  function getRarityOdds() {
    const progress = (state.summonLevel - 1) / 19;
    return {
      common: 0.8 - 0.3 * progress,
      rare: 0.15 + 0.15 * progress,
      epic: 0.04 + 0.11 * progress,
      legendary: 0.01 + 0.04 * progress
    };
  }

  function rollRarity() {
    const odds = getRarityOdds();
    let roll = Math.random();
    for (const rarity of ['common', 'rare', 'epic', 'legendary']) {
      roll -= odds[rarity];
      if (roll <= 0) return rarity;
    }
    return 'legendary';
  }

  function pullCard(card) {
    const current = state.cards[card.id] || { level: 0, duplicates: 0 };
    if (current.level === 0) {
      current.level = 1;
      current.duplicates = 0;
    } else if (current.level >= 100) {
      state.gems += 5;
    } else {
      current.duplicates += 1;
      const required = Math.min(current.level + 1, 4);
      if (current.duplicates >= required) {
        current.level += 1;
        current.duplicates = 0;
      }
    }
    state.cards[card.id] = current;
  }

  function summonCards(count) {
    const cost = count === 1 ? 100 : 950;
    if ((battle && battle.active) || state.gems < cost) return;
    state.gems -= cost;
    const pulled = [];
    for (let index = 0; index < count; index += 1) {
      const rarity = rollRarity();
      const pool = CARD_CATALOG.filter(card => card.rarity === rarity);
      const card = pool[Math.floor(Math.random() * pool.length)];
      pullCard(card);
      pulled.push(card);
      state.summonProgress += 1;
      if (state.summonProgress >= 10) {
        if (state.summonLevel < 20) {
          state.summonProgress -= 10;
          state.summonLevel += 1;
        } else {
          state.summonProgress = 10;
        }
      }
      updateQuest('cards', 1);
    }
    let result = $('summon-result');
    if (!result) {
      result = document.createElement('p');
      result.id = 'summon-result';
      result.className = 'hint';
      $('card-grid').before(result);
    }
    const summary = pulled.reduce((accumulator, card) => {
      accumulator[card.name] = (accumulator[card.name] || 0) + 1;
      return accumulator;
    }, {});
    result.textContent = `Derniers tirages : ${Object.entries(summary).map(([name, amount]) => `${name} ×${amount}`).join(', ')}`;
    saveState();
    renderAll();
  }

  function renderCards() {
    $('summon-level').textContent = state.summonLevel;
    $('summon-progress-fill').style.width = `${state.summonProgress * 10}%`;
    $('summon-progress-text').textContent = `${state.summonProgress} / 10`;
    const odds = getRarityOdds();
    $('summon-odds').textContent = `Probabilités : commun ${(odds.common * 100).toFixed(0)} % · rare ${(odds.rare * 100).toFixed(0)} % · épique ${(odds.epic * 100).toFixed(0)} % · légendaire ${(odds.legendary * 100).toFixed(0)} %`;
    const summoningLocked = Boolean(battle && battle.active);
    $('summon-one').disabled = summoningLocked || state.gems < 100;
    $('summon-ten').disabled = summoningLocked || state.gems < 950;
    const bonuses = getCardBonuses();
    const labels = {
      damage: 'Dégâts des unités',
      health: 'Vie des unités',
      baseHealth: 'Vie de la base',
      foodRate: 'Production de nourriture',
      coinGain: 'Pièces gagnées'
    };
    $('card-bonuses').innerHTML = Object.entries(bonuses).map(([key, value]) => `
      <span class="bonus-pill">${labels[key]} : +${(value * 100).toFixed(1)}%</span>
    `).join('');
    $('card-grid').innerHTML = CARD_CATALOG.map(card => {
      const cardState = state.cards[card.id] || { level: 0, duplicates: 0 };
      const owned = cardState.level > 0;
      const effectLabel = card.effect === 'damage' ? 'Dégâts' : 'Vie';
      const secondaryLabels = { baseHealth: 'Vie de la base', foodRate: 'Nourriture', coinGain: 'Pièces' };
      return `
        <div class="game-card rarity-${card.rarity} ${owned ? 'owned' : ''}">
          <span class="card-icon">${card.icon}</span>
          <span class="card-name">${card.name}</span>
          <span class="card-rarity">${RARITY[card.rarity].label}</span>
          <span class="card-effect">+${effectLabel}${card.secondary ? ` · +${secondaryLabels[card.secondary]}` : ''}</span>
          <span class="card-level">${owned ? `Niv. ${cardState.level} · ${cardState.duplicates} double${cardState.duplicates > 1 ? 's' : ''}` : 'Non obtenue'}</span>
        </div>
      `;
    }).join('');
  }

  function renderMissions() {
    ensureDaily();
    $('quest-list').innerHTML = state.daily.quests.map(quest => `
      <div class="quest-card ${quest.claimed ? 'claimed' : ''}">
        <div>
          <h3>${quest.title}</h3>
          <p>${quest.progress} / ${quest.target} · Récompense : ${quest.reward} 💎</p>
        </div>
        <button class="primary-button quest-action" data-quest="${quest.id}" ${quest.claimed || quest.progress < quest.target ? 'disabled' : ''}>
          ${quest.claimed ? 'Réclamée' : 'Réclamer'}
        </button>
      </div>
    `).join('');
    const remaining = 2 - state.daily.adRewards;
    $('simulated-ad').textContent = remaining > 0 ? `Pub simulée · +100 💎 (${remaining})` : 'Pubs simulées terminées';
    $('simulated-ad').disabled = remaining <= 0;
  }

  function renderAll() {
    renderResources();
    renderBattleStatus();
    renderUnitDock();
    renderSkillDock();
    renderUpgrades();
    renderCards();
    renderMissions();
  }

  function buyFoodUpgrade() {
    const cost = getFoodUpgradeCost();
    if ((battle && battle.active) || state.gold < cost) return;
    state.gold -= cost;
    state.foodUpgradeLevel += 1;
    updateQuest('upgrades', 1);
    saveState();
    renderAll();
  }

  function buyBaseUpgrade() {
    const cost = getBaseUpgradeCost();
    if ((battle && battle.active) || state.gold < cost) return;
    state.gold -= cost;
    state.baseUpgradeLevel += 1;
    updateQuest('upgrades', 1);
    saveState();
    renderAll();
  }

  function unlockUnit(unitIndex) {
    const cost = getUnitUnlockCost(unitIndex);
    if ((battle && battle.active) || state.unitUnlocks[unitIndex] || state.gold < cost) return;
    state.gold -= cost;
    state.unitUnlocks[unitIndex] = true;
    updateQuest('upgrades', 1);
    saveState();
    renderAll();
  }

  function buyKitchen() {
    if (!battle || !battle.active || !battle.kitchenUnlocked || battle.kitchenLevel >= 5) return;
    const cost = getKitchenCost();
    if (battle.food < cost) return;
    battle.food -= cost;
    battle.kitchenLevel += 1;
    renderBattleStatus();
  }

  function evolve() {
    if (battle && battle.active) return;
    const ageIndex = currentAgeIndex();
    if (!state.bossBeaten[ageIndex]) return;
    const cost = getEvolutionCost();
    if (state.gold < cost) return;
    if (ageIndex >= AGES.length - 1) {
      advanceTimeline();
      return;
    }
    state.gold = 0;
    state.foodUpgradeLevel = 0;
    state.baseUpgradeLevel = 0;
    state.hardMode = false;
    state.stageIndex = (ageIndex + 1) * 5;
    state.maxStageUnlocked = Math.max(state.maxStageUnlocked, state.stageIndex);
    battle = null;
    saveState();
    showIdleMessage();
  }

  function changeStage(direction) {
    if (battle && battle.active) return;
    const nextIndex = state.stageIndex + direction;
    if (nextIndex < 0 || nextIndex > state.maxStageUnlocked) return;
    state.stageIndex = nextIndex;
    saveState();
    showIdleMessage();
  }

  function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.toggle('active', tab.dataset.tab === tabName));
    document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.toggle('active', panel.id === `tab-${tabName}`));
  }

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });
  $('start-battle').addEventListener('click', startBattle);
  $('previous-age').addEventListener('click', () => changeStage(-1));
  $('next-age').addEventListener('click', () => changeStage(1));
  $('mode-toggle').addEventListener('click', () => {
    battleMode = battleMode === 'attack' ? 'defense' : 'attack';
    renderResources();
  });
  $('speed-toggle').addEventListener('click', () => {
    battleSpeed = battleSpeed === 1 ? 1.5 : 1;
    renderResources();
  });
  $('kitchen-button').addEventListener('click', buyKitchen);
  $('unit-dock').addEventListener('click', event => {
    const button = event.target.closest('[data-unit]');
    if (button && !button.disabled) deployPlayerUnit(Number(button.dataset.unit));
  });
  $('skill-dock').addEventListener('click', event => {
    const button = event.target.closest('[data-skill]');
    if (button && !button.disabled) useSkill(button.dataset.skill);
  });
  $('upgrade-list').addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    if (action === 'food') buyFoodUpgrade();
    if (action === 'base') buyBaseUpgrade();
    if (action.startsWith('unlock-')) unlockUnit(Number(action.split('-')[1]));
  });
  $('evolve-button').addEventListener('click', evolve);
  $('summon-one').addEventListener('click', () => summonCards(1));
  $('summon-ten').addEventListener('click', () => summonCards(10));
  $('quest-list').addEventListener('click', event => {
    const button = event.target.closest('[data-quest]');
    if (!button || button.disabled) return;
    const quest = state.daily.quests.find(item => item.id === button.dataset.quest);
    if (!quest || quest.claimed || quest.progress < quest.target) return;
    quest.claimed = true;
    state.gems += quest.reward;
    saveState();
    renderAll();
  });
  $('simulated-ad').addEventListener('click', () => {
    ensureDaily();
    if (state.daily.adRewards >= 2) return;
    state.daily.adRewards += 1;
    state.gems += 100;
    saveState();
    renderAll();
  });
  $('reset-save').addEventListener('click', () => {
    if (!confirm('Réinitialiser toute la progression ?')) return;
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {}
    state = defaultState();
    ensureDaily();
    showIdleMessage();
    saveState();
    renderAll();
  });

  function loop(now) {
    const dt = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    updateBattle(dt);
    draw();
    uiTimer += dt;
    saveTimer += dt;
    if (uiTimer >= 0.1) {
      renderBattleStatus();
      uiTimer = 0;
    }
    if (saveTimer >= 5) {
      saveState();
      saveTimer = 0;
    }
    requestAnimationFrame(loop);
  }

  ensureDaily();
  showIdleMessage();
  requestAnimationFrame(loop);
})();
