import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ITEMS_DB, ITEM_TIERS, RECIPES, getRarityGradient } from './items_db';

// ==========================================
// 🎨 ASSETS & CONFIG
// ==========================================
const PALETTE = {
  bg: '#f0f2d5', dark: '#2d1b2e', primary: '#5d8f6e', accent: '#d6b05a', light: '#ffffff', danger: '#d46565', shadow: 'rgba(45, 27, 46, 0.15)'
};

const BIOMES = [
  { name: 'Whispering Woods', color: '#e6f2da', icon: '🌲' },
  { name: 'Crystal Cavern', color: '#e0eaff', icon: '💎' },
  { name: 'Molten Keep', color: '#ffe6e6', icon: '🏰' },
  { name: 'The Void', color: '#e0d6ff', icon: '🌌' }
];

const CLASSES = [
  { id: 'mercenary', name: 'MERCENARY', icon: '⚔️', desc: 'Balanced Fighter', cost: 0, hp: 0, gold: 0, items: ['RUSTY_SWORD', 'OAK_SHIELD'] },
  { id: 'assassin', name: 'ASSASSIN', icon: '🗡️', desc: 'High Crit, Low HP', cost: 500, hp: -20, gold: 50, items: ['GLASS_DAGGER', 'HP_POTION'] },
  { id: 'techno', name: 'TECHNOMANCER', icon: '🔋', desc: 'Synergy Specialist', cost: 1000, hp: -10, gold: 0, items: ['THUNDER_ROD', 'MANA_BATTERY'] }
];

// ENEMY POOLS (Biar variatif)
const ENEMY_POOL = {
  EASY: [
    { name: 'Slime', hp: 50, maxHp: 50, dmg: 3, speed: 2000, icon: '💧', element: 'BIO', gimmick: null, gold: 20 },
    { name: 'Rat', hp: 80, maxHp: 80, dmg: 5, speed: 1500, icon: '🐀', element: 'BIO', gimmick: 'fast', gold: 30 }
  ],
  MEDIUM: [
    { name: 'Ghost', hp: 100, maxHp: 100, dmg: 8, speed: 2500, icon: '👻', element: 'CYBER', gimmick: 'ethereal', gold: 50 },
    { name: 'Bandit', hp: 120, maxHp: 120, dmg: 10, speed: 1800, icon: '🥷', element: 'PHYSICAL', gimmick: 'thief', gold: 60 },
    { name: 'Mimic', hp: 150, maxHp: 150, dmg: 12, speed: 1200, icon: '📦', element: 'PHYSICAL', gimmick: 'fast', gold: 80 }
  ],
  HARD: [
    { name: 'Golem', hp: 400, maxHp: 400, dmg: 20, speed: 4000, icon: '🗿', element: 'PHYSICAL', gimmick: 'tank', gold: 100 },
    { name: 'Lich', hp: 300, maxHp: 300, dmg: 15, speed: 2000, icon: '💀', element: 'BIO', gimmick: 'ethereal', gold: 120 }
  ],
  BOSS: [
    { name: 'KING SLIME', hp: 600, maxHp: 600, dmg: 15, speed: 3000, icon: '👑', element: 'BIO', gimmick: 'boss', gold: 300, isBoss: true },
    { name: 'NECROMANCER', hp: 1500, maxHp: 1500, dmg: 25, speed: 4000, icon: '🧙‍♂️', element: 'CYBER', gimmick: 'boss', gold: 1000, isBoss: true, isFinal: true }
  ]
};

const ELEMENTS = { PLASMA: { weak: 'CYBER' }, BIO: { weak: 'PLASMA' }, CYBER: { weak: 'BIO' }, PHYSICAL: { weak: null } };

const TUTORIALS = [
  { text: "WELCOME! Choose a Class to start.", target: null },
  { text: "DRAG items to the GRID to equip them.", target: 'stash' },
  { text: "Combine identical items to LEVEL UP.", target: 'grid' },
  { text: "MIX different items (e.g. Sword + Potion) to CRAFT.", target: 'grid' },
  { text: "Check the GRIMOIRE (📖) for recipes!", target: 'header' }
];

// --- AUDIO ---
const playSfx = (type, muted) => {
  if (muted) return;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator(); const gain = ctx.createGain();
  osc.connect(gain); gain.connect(ctx.destination); const now = ctx.currentTime;
  if (type==='hit'){osc.type='square';osc.frequency.setValueAtTime(150,now);gain.gain.setValueAtTime(0.1,now);osc.start(now);osc.stop(now+0.1);}
  if (type==='tap'){osc.type='triangle';osc.frequency.setValueAtTime(400,now);gain.gain.exponentialRampToValueAtTime(0.01,now+0.1);osc.start(now);osc.stop(now+0.1);}
  if (type==='merge'){osc.type='sine';osc.frequency.setValueAtTime(400,now);osc.frequency.linearRampToValueAtTime(800,now+0.3);gain.gain.setValueAtTime(0.2,now);osc.start(now);osc.stop(now+0.3);}
  if (type==='craft'){osc.type='sawtooth';osc.frequency.setValueAtTime(300,now);osc.frequency.linearRampToValueAtTime(600,now+0.5);gain.gain.setValueAtTime(0.3,now);osc.start(now);osc.stop(now+0.5);}
  if (type==='select'){osc.type='square';osc.frequency.setValueAtTime(600,now);gain.gain.setValueAtTime(0.05,now);osc.start(now);osc.stop(now+0.05);}
  if (type==='buy'){osc.type='triangle';osc.frequency.setValueAtTime(500,now);osc.frequency.linearRampToValueAtTime(1000,now+0.1);gain.gain.setValueAtTime(0.2,now);osc.start(now);osc.stop(now+0.2);}
  if (type==='unlock'){osc.type='square';osc.frequency.setValueAtTime(400,now);osc.frequency.linearRampToValueAtTime(800,now+0.5);gain.gain.setValueAtTime(0.3,now);osc.start(now);osc.stop(now+0.5);}
  if (type==='win'){osc.type='square';osc.frequency.setValueAtTime(300,now);osc.frequency.linearRampToValueAtTime(600,now+0.1);gain.gain.setValueAtTime(0.2,now);osc.start(now);osc.stop(now+0.4);}
  if (type==='die'){osc.type='sawtooth';osc.frequency.setValueAtTime(200,now);osc.frequency.linearRampToValueAtTime(50,now+1);gain.gain.setValueAtTime(0.3,now);osc.start(now);osc.stop(now+1);}
  if (type==='active'){osc.type='triangle';osc.frequency.setValueAtTime(800,now);gain.gain.exponentialRampToValueAtTime(0.01,now+0.3);osc.start(now);osc.stop(now+0.3);}
  if (type==='victory'){osc.type='triangle';osc.frequency.setValueAtTime(400,now);osc.frequency.linearRampToValueAtTime(800,now+2);gain.gain.setValueAtTime(0.3,now);osc.start(now);osc.stop(now+2);}
  if (type==='alert'){osc.type='sawtooth';osc.frequency.setValueAtTime(100,now);gain.gain.setValueAtTime(0.1,now);osc.start(now);osc.stop(now+0.3);}
};

export default function App() {
  const [muted, setMuted] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(() => localStorage.getItem('tutorial_done') ? -1 : 0);
  const [timeScale, setTimeScale] = useState(1);

  // DATA (Added unlockedRecipes to metaStats default)
  const [souls, setSouls] = useState(() => parseInt(localStorage.getItem('souls')) || 0);
  const [metaStats, setMetaStats] = useState(() => JSON.parse(localStorage.getItem('meta')) || { startGold: 0, hpBonus: 0, unlockedClasses: ['mercenary'], unlockedRecipes: [] });
  
  const [grid, setGrid] = useState(() => JSON.parse(localStorage.getItem('run_grid')) || Array(16).fill(null));
  const [inventory, setInventory] = useState(() => JSON.parse(localStorage.getItem('run_inv')) || []);
  const [gold, setGold] = useState(() => parseInt(localStorage.getItem('run_gold')) || 0); 
  const [day, setDay] = useState(() => parseInt(localStorage.getItem('run_day')) || 1);
  const [heroClass, setHeroClass] = useState(() => localStorage.getItem('run_class') || null);
  const [loopCount, setLoopCount] = useState(0);

  // COMBAT & GAMEPLAY
  const [biomeIdx, setBiomeIdx] = useState(0);
  const [inCombat, setInCombat] = useState(false);
  const [playerHp, setPlayerHp] = useState(100);
  const [maxHp, setMaxHp] = useState(100);
  const [enemy, setEnemy] = useState(null);
  const [enemyStatus, setEnemyStatus] = useState({ burn: 0, stun: 0, poison: 0 });
  const [enemyIntent, setEnemyIntent] = useState('ATTACK');
  
  const [combatLog, setCombatLog] = useState([]);
  const [viewMode, setViewMode] = useState(heroClass ? 'BATTLE' : 'CLASS_SELECT'); // BATTLE | SHOP | VICTORY | GAMEOVER | GRIMOIRE
  const [maxStash, setMaxStash] = useState(5);
  const [dailyStock, setDailyStock] = useState([]);
  const [selection, setSelection] = useState(null);
  const [hoverItem, setHoverItem] = useState(null); 
  const [floatingText, setFloatingText] = useState(null); 
  const [isShaking, setIsShaking] = useState(false);
  const [particles, setParticles] = useState([]); 
  const [gachaResult, setGachaResult] = useState(null);
  const [isGachaAnim, setIsGachaAnim] = useState(false);
  const [playerStats, setPlayerStats] = useState({ dmg: 0, heal: 0, block: 0 });

  const itemTimers = useRef({});
  const enemyTimer = useRef(null);
  const statusTimer = useRef(null);

  const GACHA_COST = 50 + (inventory.length * 10);
  const EXPAND_COST = 100 * (maxStash - 4);
  const HEAL_COST = 30;
  const UPGRADE_COST = 100;

  useEffect(() => { localStorage.setItem('souls', souls); localStorage.setItem('meta', JSON.stringify(metaStats)); }, [souls, metaStats]);
  useEffect(() => {
    if(heroClass) {
      localStorage.setItem('run_grid', JSON.stringify(grid)); localStorage.setItem('run_inv', JSON.stringify(inventory));
      localStorage.setItem('run_gold', gold); localStorage.setItem('run_day', day); localStorage.setItem('run_hp', playerHp);
      localStorage.setItem('run_class', heroClass);
    }
  }, [grid, inventory, gold, day, playerHp, heroClass]);
  useEffect(() => { refreshDailyShop(); }, []);

  // Calc Player Stats
  useEffect(() => {
    let d = 0, h = 0, b = 0;
    grid.forEach((item, idx) => {
        if(!item) return;
        const processed = calculateSynergy(idx);
        if(processed.synergy.disabled) return;
        if(item.type === 'weapon') d += processed.stats.dmg + processed.synergy.bonusDmg;
        if(item.type === 'defense') b += processed.stats.block + processed.synergy.bonusDmg;
        if(item.type === 'consumable' && !item.manual) h += processed.stats.heal;
    });
    setPlayerStats({ dmg: d, heal: h, block: b });
  }, [grid]);

  const refreshDailyShop = () => {
    const keys = Object.keys(ITEMS_DB); const stock = [];
    for(let i=0; i<3; i++) {
        const randKey = keys[Math.floor(Math.random() * keys.length)];
        stock.push({ ...ITEMS_DB[randKey], price: 60 + Math.floor(Math.random()*40), uid: `shop-${Date.now()}-${i}` });
    }
    setDailyStock(stock);
  }

  const calculateStats = (item) => {
    const lvlMult = 1 + ((item.level || 1) - 1) * 0.5;
    return { dmg: Math.floor((item.baseDmg || 0) * lvlMult), heal: Math.floor((item.heal || 0) * lvlMult), block: Math.floor((item.baseBlock || 0) * lvlMult) };
  }

  const calculateSynergy = (idx) => {
    const item = grid[idx];
    if (!item) return null;
    const stats = calculateStats(item);
    let synergy = { bonusDmg: 0, bonusSpeed: 1, element: item.element, disabled: false, isBuffed: false, isBuffer: false };
    const neighbors = [idx - 4, idx + 4, idx - 1, idx + 1];
    neighbors.forEach(nIdx => {
      if (nIdx < 0 || nIdx > 15) return;
      if ((idx % 4 === 0 && nIdx === idx - 1) || (idx % 4 === 3 && nIdx === idx + 1)) return;
      const neighbor = grid[nIdx];
      if (!neighbor) return;
      if (neighbor.id === 'c_stone' && item.type === 'weapon') { synergy.bonusDmg += 3; synergy.isBuffed = true; }
      if (neighbor.id === 'u_batt') { synergy.bonusSpeed *= 0.5; synergy.isBuffed = true; }
      if (item.id === 'c_stone' && neighbor.type === 'weapon') synergy.isBuffer = true;
      if (item.id === 'u_batt') synergy.isBuffer = true;
    });
    return { ...item, stats, synergy };
  };

  const triggerShake = () => { setIsShaking(true); setTimeout(() => setIsShaking(false), 300); }
  const spawnFloat = (text, color, x, y) => { 
    const fx = x || window.innerWidth / 2; const fy = y || window.innerHeight / 2 - 50;
    setFloatingText({ text, color, id: Date.now(), x: fx, y: fy }); setTimeout(() => setFloatingText(null), 800); 
  };
  const spawnParticles = (x, y, color) => {
    const newParts = Array.from({length: 5}).map((_,i) => ({ id: Date.now()+i, x, y, vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10, color }));
    setParticles(p => [...p, ...newParts]); setTimeout(() => setParticles(p => p.filter(x => !newParts.includes(x))), 500);
  };

  const selectClass = (cls) => {
    const unlocked = metaStats.unlockedClasses || ['mercenary'];
    if (unlocked.includes(cls.id)) {
        setHeroClass(cls.id);
        const baseHp = 100 + cls.hp + (metaStats.hpBonus * 20);
        setMaxHp(baseHp); setPlayerHp(baseHp);
        setGold(150 + cls.gold + (metaStats.startGold * 50));
        const starters = cls.items.map(key => ({ ...ITEMS_DB[key], uid: Date.now()+Math.random(), level: 1 }));
        setInventory(starters);
        setViewMode('BATTLE');
    } else {
        if(souls >= cls.cost) {
            if(window.confirm(`Unlock ${cls.name} for ${cls.cost} Souls?`)) {
                setSouls(s => s - cls.cost);
                setMetaStats(prev => ({ ...prev, unlockedClasses: [...(prev.unlockedClasses || ['mercenary']), cls.id] }));
                playSfx('unlock', muted);
                confetti({ particleCount: 50, colors: [PALETTE.accent] });
            }
        } else alert("Not enough Souls!");
    }
  };

  const startRun = () => {
    setPlayerHp(maxHp); setEnemyStatus({ burn: 0, stun: 0, poison: 0 }); setEnemyIntent('ATTACK');
    
    // 🔥 BETTER ENEMY RNG
    let pool = ENEMY_POOL.EASY;
    if (day > 3) pool = ENEMY_POOL.MEDIUM;
    if (day > 8) pool = ENEMY_POOL.HARD;
    
    let randEnemy = pool[Math.floor(Math.random() * pool.length)];
    const isBossLevel = day % 10 === 0;
    
    if (isBossLevel) {
        if (day === 30 && loopCount === 0) randEnemy = ENEMY_POOL.BOSS.find(e => e.name === 'NECROMANCER');
        else randEnemy = ENEMY_POOL.BOSS.find(e => e.name === 'KING SLIME');
        playSfx('boss_spawn', muted);
    }

    const hpMult = 1 + (day * 0.15) + (loopCount * 0.5); 
    setEnemy({ ...randEnemy, hp: Math.floor(randEnemy.maxHp * hpMult), maxHp: Math.floor(randEnemy.maxHp * hpMult), isBoss: isBossLevel });
    setInCombat(true); setViewMode('BATTLE'); setBiomeIdx(loopCount > 0 ? 3 : Math.floor((day-1)/10) % BIOMES.length); 
    setCombatLog([{ id: Date.now(), msg: `⚠️ ${randEnemy.name} appeared!`, color: isBossLevel ? PALETTE.danger : PALETTE.dark }]);
  };

  const handleBattleTap = (e) => {
    if (!inCombat || !enemy) return;
    const rect = e.target.getBoundingClientRect(); const tapX = e.clientX; const tapY = e.clientY;
    spawnParticles(tapX - rect.left, tapY - rect.top, '#fff');
    const tapDmg = 1 + Math.floor(day / 2); playSfx('tap', muted); spawnFloat(`-${tapDmg}`, PALETTE.light, tapX, tapY);
    setEnemy(prev => {
        const newHp = prev.hp - tapDmg;
        if (newHp <= 0) { setTimeout(() => winBattle(), 100); return { ...prev, hp: 0 }; }
        return { ...prev, hp: newHp };
    });
  };

  const dealDamageToEnemy = (baseDmg, element, isManual = false) => {
    if (!enemy || enemy.hp <= 0) return;
    let finalDmg = baseDmg;
    if (element !== 'PHYSICAL' && enemy.element !== 'PHYSICAL') {
      if (ELEMENTS[element]?.weak === enemy.element) { finalDmg *= 2; if(isManual) spawnFloat("WEAK!!", "gold"); }
      else if (ELEMENTS[enemy.element]?.weak === element) { finalDmg *= 0.5; if(isManual) spawnFloat("RESIST..", "gray"); }
    }
    if (enemy.gimmick === 'ethereal' && element === 'PHYSICAL') { finalDmg = 0; spawnFloat("IMMUNE!", "gray"); return; }
    if (element === 'PLASMA') setEnemyStatus(s => ({ ...s, burn: 5 })); 
    if (element === 'CYBER') setEnemyStatus(s => ({ ...s, stun: 2 })); 
    if (element === 'BIO') setEnemyStatus(s => ({ ...s, poison: 5 })); 
    finalDmg = Math.floor(finalDmg);
    if(finalDmg > 0 && isManual) spawnParticles(150, 100, element==='PLASMA'?'#ff5555':element==='CYBER'?'#55ffff':'#fff');
    setEnemy(prev => { const newHp = prev.hp - finalDmg; if (isManual) addLog(`${finalDmg} DMG`, 'white'); if (newHp <= 0) { setTimeout(() => winBattle(), 200 / timeScale); return { ...prev, hp: 0 }; } return { ...prev, hp: newHp }; });
  };

  useEffect(() => {
    if (!inCombat || !enemy) return;
    const tickRate = 1000 / timeScale;
    statusTimer.current = setInterval(() => {
        if(enemyStatus.burn > 0) {
            const burnDmg = 5 * Math.floor(day/2);
            setEnemy(prev => { const nhp = prev.hp - burnDmg; if(nhp<=0) { winBattle(); return 0; } return {...prev, hp: nhp}; });
            spawnFloat("🔥", "orange"); setEnemyStatus(s => ({...s, burn: s.burn - 1}));
        }
        if(enemyStatus.stun > 0) { setEnemyStatus(s => ({...s, stun: s.stun - 1})); }
    }, tickRate);
    return () => clearInterval(statusTimer.current);
  }, [inCombat, enemy, enemyStatus, timeScale]);

  useEffect(() => {
    if (!inCombat || !enemy) return;
    if (enemyStatus.stun <= 0) {
        enemyTimer.current = setInterval(() => {
          setPlayerHp(prev => {
            let dmg = enemy.dmg;
            if(enemyIntent === 'CHARGE') { dmg *= 2.5; playSfx('alert', muted); }
            if(enemyStatus.poison > 0) dmg = Math.max(1, Math.floor(dmg * 0.7));
            let block = 0;
            grid.forEach((raw, idx) => { if(raw && raw.type==='defense') { const p = calculateSynergy(idx); if(!p.synergy.disabled) block += (p.stats.block || 0) + p.synergy.bonusDmg; } });
            let taken = Math.max(0, dmg - block);
            if (taken > 0) { playSfx('hit', muted); triggerShake(); if (enemy.gimmick === 'thief') { setGold(g => Math.max(0, g - 5)); spawnFloat("-5g STOLEN!", "red"); } }
            if (prev - taken <= 0) { loseBattle(); return 0; }
            const nextMove = Math.random() > 0.7 ? 'CHARGE' : 'ATTACK';
            setEnemyIntent(nextMove); if(nextMove === 'CHARGE') spawnFloat("⚠️ CHARGING!", "red");
            return prev - taken;
          });
        }, enemy.speed / timeScale);
    }
    grid.forEach((rawItem, idx) => {
      if (!rawItem || rawItem.manual) return; 
      const processed = calculateSynergy(idx);
      if (processed.synergy.disabled) return;
      if (!itemTimers.current[processed.uid]) {
        let cd = processed.cd * processed.synergy.bonusSpeed;
        itemTimers.current[processed.uid] = setInterval(() => {
          if (processed.type === 'weapon') dealDamageToEnemy(processed.stats.dmg + processed.synergy.bonusDmg, processed.element);
        }, cd / timeScale);
      }
    });
    return () => { clearInterval(enemyTimer.current); Object.values(itemTimers.current).forEach(t => clearInterval(t)); itemTimers.current = {}; };
  }, [inCombat, enemy, grid, timeScale, enemyStatus, enemyIntent]);

  const handleActiveItemClick = (idx, item) => {
    if (!inCombat || !item.manual) return;
    if (itemTimers.current[item.uid]) return; 
    let used = false;
    if (item.heal) {
      if (playerHp < maxHp) { setPlayerHp(p => Math.min(maxHp, p + item.heal * item.level)); spawnFloat(`+${item.heal * item.level} HP`, '#55ff55'); playSfx('active', muted); used = true; } else addLog("HP FULL!", 'red');
    }
    if (item.dmg) { if (enemy && enemy.hp > 0) { dealDamageToEnemy(item.dmg * item.level, item.element, true); playSfx('active', muted); used = true; } }
    if (used) {
      const cd = item.cd || 3000;
      itemTimers.current[item.uid] = setTimeout(() => { delete itemTimers.current[item.uid]; setGrid([...grid]); }, cd / timeScale);
    }
  };

  const winBattle = () => { 
    setInCombat(false); clearInterval(enemyTimer.current); playSfx('win', muted); 
    if (enemy.isFinal) { confetti({ particleCount: 300, spread: 120, origin: { y: 0.6 } }); playSfx('victory', muted); setViewMode('VICTORY'); setSouls(s => s + 500); return; }
    confetti({ particleCount: 100, origin: { y: 0.6 } }); const reward = enemy.gold + (day * 10); setGold(g => g + reward); setDay(d => d + 1); refreshDailyShop(); 
    addLog(`VICTORY! +${reward}G`, 'gold'); 
  };
  const loseBattle = () => { setInCombat(false); clearInterval(enemyTimer.current); playSfx('die', muted); const soulsEarned = Math.floor(day / 2); setSouls(s => s + soulsEarned); setViewMode('GAMEOVER'); localStorage.removeItem('run_grid'); };
  const continueLoop = () => { setLoopCount(l => l + 1); setDay(1); setGold(g => g + 1000); setViewMode('BATTLE'); addLog("LOOP STARTED! ENEMIES ARE STRONGER.", 'danger'); }

  const handleInteraction = (targetType, targetIdx, targetItem) => {
    if (inCombat && targetType === 'GRID' && targetItem?.manual) { handleActiveItemClick(targetIdx, targetItem); return; }
    if (viewMode === 'SHOP' && targetType === 'GRID' && targetItem) { if(window.confirm(`Sell ${targetItem.name}?`)) sellItem({item: targetItem}); return; }
    if (inCombat) return;
    if (!selection) { if (targetItem) { setSelection({ type: targetType, index: targetIdx, item: targetItem }); playSfx('select', muted); } return; }
    if (selection.type === targetType && selection.index === targetIdx) { setSelection(null); return; }

    // CRAFTING
    const recipe = RECIPES.find(r => (r.inputs.includes(selection.item.id) && r.inputs.includes(targetItem?.id) && selection.item.id !== targetItem?.id));
    if (recipe && targetItem) {
        const resultItem = ITEMS_DB[Object.keys(ITEMS_DB).find(k => ITEMS_DB[k].id === recipe.output)];
        if(resultItem) {
            const newLevel = Math.max(selection.item.level, targetItem.level) + 1;
            const newItem = { ...resultItem, uid: Date.now(), level: newLevel };
            if (selection.type === 'GRID') { const nGrid = [...grid]; nGrid[selection.index] = null; nGrid[targetIdx] = newItem; setGrid(nGrid); } 
            else { setInventory(i => i.filter(x => x.uid !== selection.item.uid)); if (targetType === 'GRID') { const nGrid = [...grid]; nGrid[targetIdx] = newItem; setGrid(nGrid); } }
            
            // 🔥 RECORD RECIPE
            if(!metaStats.unlockedRecipes?.includes(recipe.output)) {
               setMetaStats(p => ({ ...p, unlockedRecipes: [...(p.unlockedRecipes || []), recipe.output] }));
            }

            playSfx('craft', muted); spawnFloat("CRAFTED!", "#00ffff"); confetti({ particleCount: 50, colors: ['#00ffff']}); setSelection(null);
            return;
        }
    }

    // MERGE
    if (targetItem && targetItem.id === selection.item.id && (targetItem.level || 1) === (selection.item.level || 1)) {
      const newItem = { ...targetItem, level: (targetItem.level || 1) + 1, uid: Date.now() };
      if (selection.type === 'GRID') { const nGrid = [...grid]; nGrid[selection.index] = null; if (targetType === 'GRID') { nGrid[targetIdx] = newItem; setGrid(nGrid); } else { setGrid(nGrid); setInventory(i => [...i.filter(x=>x.uid!==targetItem.uid), newItem]); } } 
      else { setInventory(i => i.filter(x => x.uid !== selection.item.uid)); if (targetType === 'GRID') { const nGrid = [...grid]; nGrid[targetIdx] = newItem; setGrid(nGrid); } else { setInventory(i => [...i.filter(x=>x.uid!==targetItem.uid), newItem]); } }
      playSfx('merge', muted); spawnFloat("MERGE!", "gold"); setSelection(null); return;
    }

    // MOVE
    const itemToMove = selection.item;
    if (selection.type === 'GRID') { const n = [...grid]; n[selection.index] = null; setGrid(n); } else { setInventory(i => i.filter(x => x.uid !== itemToMove.uid)); }
    if (targetType === 'GRID') { const nGrid = [...grid]; nGrid[selection.index] = (selection.type==='GRID' ? null : nGrid[selection.index]); if (selection.type==='GRID' && targetItem) nGrid[selection.index] = targetItem; nGrid[targetIdx] = itemToMove; setGrid(nGrid); if (selection.type==='STASH' && targetItem) setInventory(i => [...i, targetItem]); } 
    else { setInventory(i => [...i, itemToMove]); }
    setSelection(null); playSfx('select', muted);
  };

  const buyGacha = () => { if (gold >= GACHA_COST && inventory.length < maxStash) { setGold(g => g - GACHA_COST); setIsGachaAnim(true); playSfx('buy', muted); setTimeout(() => { const keys = Object.keys(ITEMS_DB); const item = ITEMS_DB[keys[Math.floor(Math.random()*keys.length)]]; setGachaResult({...item, uid: Date.now(), level: 1}); setIsGachaAnim(false); playSfx('win', muted); }, 1500); } else addLog("Cannot Buy!", 'red'); }
  const buyDailyItem = (item) => { if (gold >= item.price && inventory.length < maxStash) { setGold(prev => prev - item.price); setInventory(prev => [...prev, { ...item, uid: Date.now(), level: 1 }]); setDailyStock(prev => prev.filter(i => i.uid !== item.uid)); playSfx('buy', muted); addLog(`Bought ${item.name}`, 'blue'); } else addLog("Cannot Buy!", 'red'); }
  const buyHeal = () => { if (gold >= HEAL_COST) { if (playerHp < maxHp) { setGold(g => g - HEAL_COST); setPlayerHp(p => Math.min(maxHp, p + 50)); playSfx('buy', muted); addLog("Restored 50 HP", 'green'); } else addLog("HP Full!", 'red'); } else addLog("Need Gold!", 'red'); }
  const buyExpand = () => { if (gold >= EXPAND_COST) { setGold(g => g - EXPAND_COST); setMaxStash(s => s + 1); playSfx('buy', muted); addLog("Bag Expanded!", 'blue'); } else addLog("Need Gold!", 'red'); }
  const sellItem = (target) => { const item = target.item; const sellPrice = Math.floor(40 * (item.level || 1)); setGold(prev => prev + sellPrice); if(target.type==='GRID') { const n=[...grid]; n[grid.indexOf(item)] = null; setGrid(n); } else { setInventory(prev => prev.filter(i => i.uid !== item.uid)); } setSelection(null); playSfx('buy', muted); addLog(`Sold ${item.name}`, 'gold'); }
  const buyUpgrade = (type) => { if (souls >= UPGRADE_COST) { setSouls(s => s - UPGRADE_COST); setMetaStats(p => ({...p, [type]: p[type]+1})); playSfx('win', muted); } };
  const resetRun = () => { setHeroClass(null); setViewMode('CLASS_SELECT'); localStorage.removeItem('run_grid'); setLoopCount(0); };
  const addLog = (msg, colorType) => { let c = PALETTE.dark; if (colorType === 'red') c = PALETTE.danger; if (colorType === 'blue') c = '#4facfe'; if (colorType === 'gold') c = '#b7950b'; if (colorType === 'green') c = PALETTE.primary; setCombatLog(prev => [{ id: Date.now(), msg, color: c }, ...prev].slice(0, 6)); }
  const advanceTutorial = () => { if(tutorialStep < TUTORIALS.length - 1) setTutorialStep(s => s + 1); else { setTutorialStep(-1); localStorage.setItem('tutorial_done', 'true'); } };

  return (
    <div className={`app-container ${isShaking ? 'shake-anim' : ''}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');
        ::-webkit-scrollbar { width: 4px; height: 4px; } ::-webkit-scrollbar-thumb { background: ${PALETTE.accent}; border-radius: 2px; }
        .app-container { background-color: #8b9bb4; background-image: radial-gradient(${PALETTE.light} 10%, transparent 10%); background-size: 20px 20px; color: ${PALETTE.dark}; font-family: 'Press Start 2P', cursive; min-height: 100vh; padding: 20px; display: flex; flex-direction: column; align-items: center; user-select: none; transition: transform 0.1s; touch-action: none; }
        .shake-anim { animation: shakeScreen 0.3s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes shakeScreen { 10%, 90% { transform: translate3d(-1px, 0, 0); } 20%, 80% { transform: translate3d(2px, 0, 0); } 30%, 50%, 70% { transform: translate3d(-4px, 0, 0); } 40%, 60% { transform: translate3d(4px, 0, 0); } }
        .gb-panel { background: ${PALETTE.bg}; border: 4px double ${PALETTE.dark}; border-radius: 8px; box-shadow: 6px 6px 0px rgba(0,0,0,0.15); padding: 12px; position: relative; }
        .header-bar { width: 100%; max-width: 800px; display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 20px; padding: 10px 20px; background: ${PALETTE.primary}; color: ${PALETTE.light}; border: 4px solid ${PALETTE.dark}; border-radius: 10px; box-shadow: 4px 4px 0 rgba(0,0,0,0.2); }
        .main-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; width: 100%; max-width: 850px; }
        .backpack-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; background: #e0e4cc; padding: 8px; border-radius: 6px; border: 2px solid ${PALETTE.shadow}; box-shadow: inset 2px 2px 5px rgba(0,0,0,0.05); }
        .grid-cell { aspect-ratio: 1/1; background: ${PALETTE.light}; border: 2px solid #c8ccb4; border-radius: 4px; display: flex; align-items: center; justify-content: center; position: relative; font-size: 20px; transition: transform 0.1s; }
        .grid-cell.filled { border: 2px solid ${PALETTE.dark}; cursor: pointer; background: #fff; box-shadow: 2px 2px 0 rgba(0,0,0,0.1); }
        .grid-cell.selected { border-color: ${PALETTE.accent} !important; transform: scale(0.95); background: #fffbe6; }
        .grid-cell.buffed { border-color: ${PALETTE.primary}; box-shadow: inset 0 0 10px ${PALETTE.primary}; }
        .grid-cell.buffer { border-color: #4facfe; box-shadow: 0 0 5px #4facfe; z-index: 5; }
        .stash-strip { display: flex; gap: 8px; overflow-x: auto; padding: 8px; margin-top: 10px; background: rgba(0,0,0,0.05); border-radius: 6px; min-height: 60px; }
        .stash-item { min-width: 45px; height: 45px; background: ${PALETTE.light}; border: 2px solid ${PALETTE.dark}; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 18px; cursor: pointer; position: relative; box-shadow: 2px 2px 0 rgba(0,0,0,0.1); }
        .stash-item.selected { border-color: ${PALETTE.accent}; transform: translateY(-2px); }
        .screen-frame { background: #8b9bb4; border-radius: 10px 10px 30px 10px; padding: 15px 15px 30px 15px; border: 4px solid ${PALETTE.dark}; box-shadow: inset -5px -5px 10px rgba(0,0,0,0.2); position: relative; }
        .lcd-screen { background: ${BIOMES[biomeIdx].color}; border: 3px solid ${PALETTE.dark}; border-radius: 4px; height: 220px; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 15px; overflow: hidden; box-shadow: inset 2px 2px 5px rgba(0,0,0,0.1); cursor: crosshair; }
        .lcd-screen:active { transform: scale(0.99); }
        .lcd-screen::before { content: " "; position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.05) 50%); background-size: 100% 4px; pointer-events: none; z-index: 1; }
        .btn-retro { background: ${PALETTE.accent}; color: ${PALETTE.dark}; border: 2px solid ${PALETTE.dark}; border-radius: 4px; padding: 12px; font-family: inherit; font-size: 10px; cursor: pointer; width: 100%; box-shadow: 0 4px 0 ${PALETTE.dark}; margin-top: 10px; transition: all 0.1s; }
        .btn-retro:active:not(:disabled) { transform: translateY(4px); box-shadow: 0 0 0 ${PALETTE.dark}; }
        .btn-retro:disabled { background: #ccc; color: #888; box-shadow: 0 4px 0 #888; cursor: not-allowed; }
        .tab-group { display: flex; gap: 5px; margin-bottom: -4px; position: relative; z-index: 5; padding-left: 10px; }
        .tab { padding: 8px 15px; font-size: 8px; cursor: pointer; border: 2px solid ${PALETTE.dark}; border-bottom: none; background: #ccc; border-radius: 6px 6px 0 0; color: #666; }
        .tab.active { background: ${PALETTE.bg}; color: ${PALETTE.dark}; padding-bottom: 12px; margin-top: -2px; }
        .shop-grid { display: grid; grid-template-columns: 1fr; gap: 8px; padding: 5px; }
        .shop-item { display: flex; justify-content: space-between; align-items: center; background: #fff; border: 2px solid #ccc; padding: 8px; border-radius: 4px; }
        .shop-buy-btn { background: ${PALETTE.primary}; color: white; border: none; padding: 6px 10px; border-radius: 4px; font-size: 8px; cursor: pointer; font-family: inherit; box-shadow: 0 2px 0 #3a6348; }
        .shop-buy-btn:active { transform: translateY(2px); box-shadow: none; }
        .hp-outer { width: 100%; height: 10px; background: #ddd; border: 2px solid ${PALETTE.dark}; border-radius: 5px; overflow: hidden; }
        .hp-inner { height: 100%; transition: width 0.2s; }
        .lvl-badge { position: absolute; bottom: 1px; right: 1px; background: ${PALETTE.dark}; color: ${PALETTE.light}; font-size: 6px; padding: 2px 3px; border-radius: 2px; }
        .active-badge { position: absolute; top: -2px; left: -2px; background: ${PALETTE.danger}; color: white; font-size: 6px; padding: 2px; border-radius: 2px; font-weight: bold; z-index: 6; }
        .float-text { position: absolute; top: 40%; left: 50%; transform: translate(-50%, -50%); font-size: 24px; font-weight: bold; animation: floatUp 0.8s forwards; text-shadow: 2px 2px 0 #fff; z-index: 99; pointer-events: none; }
        @keyframes floatUp { 0% { opacity: 1; transform: translate(-50%, 0); } 100% { opacity: 0; transform: translate(-50%, -50px); } }
        .overlay { position: fixed; top:0; left:0; width:100%; height:100%; background: rgba(45, 27, 46, 0.8); z-index: 50; display: flex; align-items: center; justify-content: center; }
        .gacha-card { background: ${PALETTE.bg}; border: 4px double ${PALETTE.dark}; padding: 30px; text-align: center; border-radius: 10px; animation: popUp 0.3s; }
        @keyframes popUp { from { transform: scale(0); } to { transform: scale(1); } }
        .tooltip-box { position: fixed; pointer-events: none; background: #222; color: #fff; padding: 10px; border: 2px solid ${PALETTE.accent}; border-radius: 4px; font-size: 10px; z-index: 100; max-width: 200px; box-shadow: 4px 4px 0 rgba(0,0,0,0.5); }
        .settings-btn { position: absolute; top: 10px; right: 10px; font-size: 20px; cursor: pointer; opacity: 0.5; }
        .settings-btn:hover { opacity: 1; }
        .book-btn { position: absolute; top: 10px; right: 40px; font-size: 20px; cursor: pointer; opacity: 0.5; }
        .book-btn:hover { opacity: 1; }
        .tutorial-overlay { position: absolute; inset: 0; background: rgba(0,0,0,0.7); z-index: 999; display: flex; justify-content: center; align-items: center; color: white; text-align: center; }
        .tutorial-box { background: ${PALETTE.bg}; color: ${PALETTE.dark}; border: 4px solid ${PALETTE.accent}; padding: 20px; border-radius: 10px; max-width: 300px; animation: popUp 0.3s; }
        .speed-btn { position: absolute; bottom: 10px; right: 10px; background: ${PALETTE.dark}; color: #fff; border: 1px solid #fff; padding: 5px; font-size: 8px; cursor: pointer; z-index: 20; }
        .class-card { background: ${PALETTE.light}; border: 2px solid ${PALETTE.dark}; padding: 15px; border-radius: 8px; cursor: pointer; text-align: left; transition: transform 0.1s; position: relative; }
        .class-card.locked { opacity: 0.7; filter: grayscale(1); }
        .class-card:hover { transform: scale(1.02); border-color: ${PALETTE.accent}; }
        .particle { position: absolute; width: 4px; height: 4px; border-radius: 50%; animation: particleAnim 0.5s forwards; }
        @keyframes particleAnim { 0% { opacity: 1; transform: scale(1); } 100% { opacity: 0; transform: translate(var(--vx), var(--vy)) scale(0); } }
        /* RARITY BACKGROUNDS */
        ${Object.keys(ITEM_TIERS).map(t => `.bg-${t} { background: ${import('./items_db').then(m => m.getRarityGradient(t))}; }`).join(' ')}
      `}</style>

      <div className="header-bar" style={{position:'relative'}}>
        <div><h1 style={{fontSize:'16px', margin:0}}>ALCHEMIST DELUXE</h1><div style={{fontSize:'10px', opacity:0.8, marginTop:4}}>DAY {day} • {heroClass ? BIOMES[biomeIdx].name : "SELECT CLASS"}</div></div>
        <div style={{textAlign:'right'}}><div style={{fontSize:'8px'}}>SOULS: {souls}</div><div style={{fontSize:'18px', color: PALETTE.accent}}>🪙 {gold}</div></div>
        <div className="book-btn" onClick={() => setViewMode(viewMode==='GRIMOIRE'?'BATTLE':'GRIMOIRE')}>📖</div>
        <div className="settings-btn" onClick={() => setMuted(!muted)}>{muted ? "🔇" : "🔊"}</div>
      </div>

      {viewMode === 'CLASS_SELECT' && (
        <div className="gb-panel" style={{maxWidth: 600, width: '100%'}}>
          <h2 style={{textAlign:'center', borderBottom:`2px dashed ${PALETTE.dark}`, paddingBottom:10}}>CHOOSE YOUR HERO</h2>
          <div style={{display:'grid', gap:10, marginTop:20}}>
            {CLASSES.map(cls => {
              const isUnlocked = (metaStats.unlockedClasses || ['mercenary']).includes(cls.id);
              return (
                <div key={cls.id} className={`class-card ${!isUnlocked ? 'locked' : ''}`} onClick={() => selectClass(cls)}>
                  <div style={{display:'flex', alignItems:'center', gap:10}}>
                    <div style={{fontSize:30}}>{cls.icon}</div>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:'bold', fontSize:12}}>{cls.name}</div>
                      <div style={{fontSize:9, color:'#666'}}>{cls.desc}</div>
                    </div>
                    {!isUnlocked && <div style={{background:PALETTE.accent, color:PALETTE.dark, fontSize:9, padding:'4px 8px', borderRadius:4}}>🔒 {cls.cost} Souls</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 🔥 GRIMOIRE VIEW 🔥 */}
      {viewMode === 'GRIMOIRE' && (
        <div className="gb-panel" style={{width:'100%', maxWidth:600, height:500, overflowY:'auto'}}>
          <h2 style={{textAlign:'center', borderBottom:`2px dashed ${PALETTE.dark}`}}>ALCHEMIST'S NOTEBOOK</h2>
          <div style={{fontSize:10, marginBottom:10, textAlign:'center'}}>DISCOVERED RECIPES</div>
          <div style={{display:'grid', gap:5}}>
            {RECIPES.map((r, i) => {
              const isUnlocked = metaStats.unlockedRecipes?.includes(r.output);
              const outItem = ITEMS_DB[Object.keys(ITEMS_DB).find(k=>ITEMS_DB[k].id===r.output)];
              const in1 = ITEMS_DB[Object.keys(ITEMS_DB).find(k=>ITEMS_DB[k].id===r.inputs[0])];
              const in2 = ITEMS_DB[Object.keys(ITEMS_DB).find(k=>ITEMS_DB[k].id===r.inputs[1])];
              
              return (
                <div key={i} style={{background: isUnlocked ? '#fff' : '#ccc', padding:8, borderRadius:4, display:'flex', alignItems:'center', gap:10, border: `1px solid ${PALETTE.dark}`}}>
                  <div style={{fontSize:16}}>{isUnlocked ? '✅' : '🔒'}</div>
                  {isUnlocked ? (
                    <div>
                      <div style={{fontWeight:'bold', fontSize:10}}>{outItem.name}</div>
                      <div style={{fontSize:9}}>{in1.icon} + {in2.icon}</div>
                    </div>
                  ) : (
                    <div style={{fontSize:10, color:'#666'}}>??? + ??? = ???</div>
                  )}
                </div>
              )
            })}
          </div>
          <button className="btn-retro" style={{marginTop:20}} onClick={()=>setViewMode('BATTLE')}>CLOSE BOOK</button>
        </div>
      )}

      {viewMode === 'VICTORY' && (
        <div className="gb-panel" style={{textAlign:'center', padding:40, maxWidth:500, animation: 'popUp 0.5s'}}>
          <div style={{fontSize:50, marginBottom:10}}>🏆</div>
          <h1 style={{color: PALETTE.accent, fontSize:24, textShadow:'2px 2px #000'}}>CONGRATULATIONS!</h1>
          <p>You have defeated the Necromancer.</p>
          <div style={{background:'#fff', padding:10, borderRadius:8, margin:'20px 0', fontSize:10}}>
            <div>Total Days: {day}</div>
            <div>Final Gold: {gold}</div>
            <div>Class: {CLASSES.find(c=>c.id===heroClass)?.name}</div>
          </div>
          <button className="btn-retro" style={{background: PALETTE.primary, marginTop:10}} onClick={continueLoop}>START NEW GAME+ (LOOP)</button>
          <button className="btn-retro" style={{marginTop:10}} onClick={resetRun}>RETURN TO MENU</button>
        </div>
      )}

      {viewMode === 'GAMEOVER' && (
        <div className="gb-panel" style={{textAlign:'center', padding:40, maxWidth:500}}>
          <h1 style={{color: PALETTE.danger, fontSize:30}}>YOU DIED</h1>
          <p style={{marginBottom:20}}>Souls Collected: {souls}</p>
          <div style={{display:'grid', gap:10}}>
            <button className="btn-retro" onClick={() => buyUpgrade('startGold')}>START GOLD +50 ({UPGRADE_COST} Souls)</button>
            <button className="btn-retro" onClick={() => buyUpgrade('hpBonus')}>MAX HP +20 ({UPGRADE_COST} Souls)</button>
          </div>
          <button className="btn-retro" style={{background: PALETTE.primary, marginTop:30}} onClick={resetRun}>NEW RUN</button>
        </div>
      )}

      {(viewMode === 'BATTLE' || viewMode === 'SHOP') && (
        <div className="main-layout" style={{position:'relative'}}>
          
          {/* TUTORIAL */}
          {tutorialStep >= 0 && (
            <div className="tutorial-overlay" onClick={advanceTutorial}>
              <div className="tutorial-box">
                <h3 style={{marginTop:0}}>GUIDE {tutorialStep+1}/{TUTORIALS.length}</h3>
                <p style={{fontSize:12, lineHeight:1.5}}>{TUTORIALS[tutorialStep].text}</p>
                <div style={{fontSize:10, color:'#666', marginTop:15}}>(Click anywhere to continue)</div>
              </div>
            </div>
          )}

          {/* PARTICLES */}
          {particles.map(p => (
            <div key={p.id} className="particle" style={{left: p.x, top: p.y, background: p.color, '--vx': `${p.vx}px`, '--vy': `${p.vy}px`}} />
          ))}

          <div className="gb-panel">
            <div style={{display:'flex', justifyContent:'space-between', marginBottom:10}}>
              <span style={{fontSize:'10px', fontWeight:'bold'}}>SATCHEL</span>
              <span style={{fontSize:'8px', color: PALETTE.danger}}>{viewMode==='SHOP' ? 'CLICK GRID TO SELL' : 'DRAG / MERGE / CRAFT'}</span>
            </div>
            <div className="backpack-grid">
              {grid.map((item, idx) => {
                const processed = calculateSynergy(idx);
                const synergy = processed?.synergy;
                const isSelected = selection?.type === 'GRID' && selection?.index === idx;
                
                // RARITY BG STYLE
                const bgStyle = item ? { background: import('./items_db').then(m => m.getRarityGradient(item.tier)) } : {};

                return (
                  <div key={idx} 
                    onClick={() => handleInteraction('GRID', idx, item)}
                    onMouseEnter={(e) => item && setHoverItem({ ...item, ...processed, x: e.clientX, y: e.clientY })}
                    onMouseLeave={() => setHoverItem(null)}
                    className={`grid-cell ${item ? 'filled' : ''} ${isSelected ? 'selected' : ''} ${synergy?.isBuffed ? 'buffed' : ''} ${synergy?.isBuffer ? 'buffer' : ''}`}
                    style={item ? { borderColor: ITEM_TIERS[item.tier] } : {}}
                  >
                    {item && (
                      <>
                        <div style={{filter: 'drop-shadow(1px 1px 0 rgba(0,0,0,0.2))'}}>{item.icon}</div>
                        <div className="lvl-badge">L{item.level||1}</div>
                        {item.manual && <div className="active-badge">ACT</div>}
                        {itemTimers.current[item.uid] && <div style={{position:'absolute', inset:0, background:'rgba(0,0,0,0.3)'}} />}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="stash-strip">
              {inventory.map((item, idx) => (
                <div key={item.uid} 
                  onClick={() => viewMode==='SHOP' ? sellItem({item}) : handleInteraction('STASH', idx, item)} 
                  onMouseEnter={(e) => setHoverItem({ ...item, stats: calculateStats(item), x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setHoverItem(null)}
                  className={`stash-item ${selection?.item?.uid===item.uid ? 'selected' : ''}`}
                  style={{ borderColor: ITEM_TIERS[item.tier] }}
                >
                  {item.icon}<div className="lvl-badge">L{item.level||1}</div>
                  {viewMode==='SHOP' && <div style={{position:'absolute', top:-5, right:-5, background:PALETTE.danger, color:'white', fontSize:'6px', padding:'2px', borderRadius:'2px'}}>$</div>}
                </div>
              ))}
              {Array.from({length: Math.max(0, maxStash - inventory.length)}).map((_, i) => <div key={`e-${i}`} className="stash-item" style={{borderStyle:'dashed', opacity:0.3, background:'transparent'}}></div>)}
            </div>
          </div>

          <div style={{display:'flex', flexDirection:'column'}}>
            <div className="tab-group">
              <div className={`tab ${viewMode==='BATTLE'?'active':''}`} onClick={()=>setViewMode('BATTLE')}>ADVENTURE</div>
              <div className={`tab ${viewMode==='SHOP'?'active':''}`} onClick={()=>setViewMode('SHOP')}>MARKET</div>
            </div>
            <div className="gb-panel" style={{borderTopLeftRadius:0, minHeight:'400px', display:'flex', flexDirection:'column'}}>
              {viewMode === 'BATTLE' && (
                <>
                  <div className="screen-frame">
                    <div className="lcd-screen" onClick={(e) => handleBattleTap(e)}>
                      {inCombat && <div className="speed-btn" onClick={(e) => { e.stopPropagation(); setTimeScale(s => s===1?2:1); }}>{timeScale}x ⏩</div>}
                      
                      {floatingText && <div className="float-text" style={{color: floatingText.color, top: floatingText.y, left: floatingText.x}}>{floatingText.text}</div>}
                      {inCombat && enemy ? (
                        <>
                          {/* ENEMY INTENT INDICATOR */}
                          <div style={{position:'absolute', top:5, left: '50%', transform:'translateX(-50%)', background:'rgba(0,0,0,0.5)', color:'#fff', padding:'2px 5px', borderRadius:4, fontSize:8}}>
                             {enemyIntent === 'CHARGE' ? '⚠️ CHARGING!' : '⚔️ ATTACKING'}
                          </div>

                          <motion.div animate={{y:[0,-5,0]}} transition={{repeat:Infinity, duration:2/timeScale}} style={{textAlign:'center', width:'100%'}}>
                            {/* STATUS ICONS */}
                            <div style={{display:'flex', justifyContent:'center', gap:2, marginBottom:2}}>
                                {enemyStatus.burn > 0 && <span>🔥</span>}
                                {enemyStatus.stun > 0 && <span>💫</span>}
                                {enemyStatus.poison > 0 && <span>🦠</span>}
                            </div>
                            <div style={{fontSize:enemy.isBoss?80:50, filter:`drop-shadow(2px 2px 0 rgba(0,0,0,0.2))`}}>{enemy.icon}</div>
                            <div style={{fontSize:'10px', marginTop:5, color:enemy.isBoss?PALETTE.danger:PALETTE.dark}}>{enemy.name} {enemy.isBoss && "[BOSS]"}</div>
                            <div className="hp-outer" style={{width:'60%', margin:'5px auto'}}><div className="hp-inner" style={{width:`${(enemy.hp/enemy.maxHp)*100}%`, background: PALETTE.danger}}></div></div>
                            <div style={{fontSize:'8px', opacity:0.6}}>{enemy.hp} HP {enemy.gimmick && `[${enemy.gimmick}]`}</div>
                          </motion.div>
                          <div style={{width:'100%'}}>
                            <div style={{display:'flex', justifyContent:'space-between', fontSize:'8px', marginBottom:2}}><span>HERO</span><span>{Math.ceil(playerHp)} HP</span></div>
                            <div className="hp-outer"><div className="hp-inner" style={{width:`${(playerHp/maxHp)*100}%`, background: PALETTE.primary}}></div></div>
                          </div>
                        </>
                      ) : (
                        <div style={{margin:'auto', textAlign:'center', opacity:0.5}}><div style={{fontSize:'40px', marginBottom:10}}>⛺</div><div style={{fontSize:'10px'}}>RESTING...</div></div>
                      )}
                    </div>
                  </div>
                  <button className="btn-retro" onClick={startRun} disabled={inCombat}>{inCombat ? 'TAP TO ATTACK!' : '⚔️ ENTER DUNGEON'}</button>
                </>
              )}

              {viewMode === 'SHOP' && (
                <div style={{height:'100%', display:'flex', flexDirection:'column'}}>
                  <div className="shop-grid" style={{flex:1, overflowY:'auto'}}>
                    {dailyStock.map(item => (
                      <div key={item.uid} className="shop-item">
                        <div style={{display:'flex', alignItems:'center', gap:8}} onMouseEnter={(e) => setHoverItem({ ...item, stats: calculateStats(item), x: e.clientX, y: e.clientY })} onMouseLeave={() => setHoverItem(null)}><div style={{fontSize:'20px'}}>{item.icon}</div><div><div style={{fontSize:'10px', fontWeight:'bold'}}>{item.name}</div></div></div>
                        <button className="shop-buy-btn" onClick={()=>buyDailyItem(item)}>{item.price} G</button>
                      </div>
                    ))}
                    <div className="shop-item" style={{background:'#fcfce8'}}><div>📦 Mystery Box</div><button className="shop-buy-btn" onClick={buyGacha}>{GACHA_COST} G</button></div>
                    <div className="shop-item" style={{background:'#fcfce8'}}><div>🍷 Elixir</div><button className="shop-buy-btn" onClick={buyHeal}>{HEAL_COST} G</button></div>
                    <div className="shop-item" style={{background:'#fcfce8'}}><div>🎒 Bag +1</div><button className="shop-buy-btn" onClick={buyExpand}>{EXPAND_COST} G</button></div>
                  </div>
                </div>
              )}
              
              <div style={{height: 80, overflowY: 'auto', background: '#fff', border: `2px solid ${PALETTE.dark}`, borderRadius: 4, padding: 8, fontSize: 8, display: 'flex', flexDirection: 'column-reverse', marginTop: 10}}>
                {combatLog.map(l => <div key={l.id} style={{color:l.color, borderBottom:'1px dashed #eee'}}>{l.msg}</div>)}
              </div>
            </div>
          </div>
        </div>
      )}

      {hoverItem && (
        <div className="tooltip-box" style={{ top: hoverItem.y + 10, left: hoverItem.x + 10 }}>
          <div style={{color: ITEM_TIERS[hoverItem.tier], fontWeight:'bold', marginBottom:5}}>{hoverItem.name} <span style={{color:'#fff'}}>L{hoverItem.level||1}</span></div>
          <div style={{marginBottom:5, color:'#aaa'}}>{hoverItem.desc}</div>
          {hoverItem.stats?.dmg > 0 && <div>⚔️ {hoverItem.stats.dmg} {hoverItem.synergy?.bonusDmg > 0 && <span style={{color:'#55ff55'}}>(+{hoverItem.synergy.bonusDmg})</span>}</div>}
          {hoverItem.stats?.heal > 0 && <div>❤️ {hoverItem.stats.heal}</div>}
          {hoverItem.stats?.block > 0 && <div>🛡️ {hoverItem.stats.block}</div>}
          {hoverItem.synergy?.bonusSpeed < 1 && <div style={{color:'#55ffff'}}>⚡ FAST CD</div>}
          {hoverItem.element && <div style={{fontSize:8, marginTop:5}}>ELEM: {hoverItem.element}</div>}
        </div>
      )}

      <AnimatePresence>
        {(isGachaAnim || gachaResult) && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="overlay">
            {isGachaAnim ? <div style={{fontSize:80, animation:'shake 0.5s infinite'}}>📦</div> : 
            <div className="gacha-card">
              <div style={{fontSize:60, marginBottom:10}}>{gachaResult.icon}</div>
              <div style={{fontWeight:'bold', fontSize:14}}>{gachaResult.name}</div>
              <button className="btn-retro" style={{marginTop:20}} onClick={()=>{setInventory(i=>[...i, gachaResult]); setGachaResult(null);}}>KEEP</button>
            </div>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}