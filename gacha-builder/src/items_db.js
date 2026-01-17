// ==========================================
// 📦 DATABASE ITEM: TRUE ALCHEMY
// ==========================================

export const ITEM_TIERS = {
  COMMON: '#a8a8a8',    // Slate Grey
  RARE: '#4facfe',      // Sky Blue
  EPIC: '#c471ed',      // Lavender Purple
  LEGENDARY: '#f6d365', // Sunset Gold
  CURSED: '#434343',    // Dark Charcoal
  NATURE: '#42e695',    // Mint Green
  MYTHIC: '#ff00cc'     // Neon Pink
};

export const getRarityGradient = (tier) => {
  const c = ITEM_TIERS[tier] || '#fff';
  if (tier === 'LEGENDARY') return `linear-gradient(135deg, #fff 0%, ${c} 100%)`;
  if (tier === 'MYTHIC') return `linear-gradient(135deg, #222 0%, ${c} 100%)`;
  if (tier === 'CURSED') return `linear-gradient(135deg, #000 0%, ${c} 100%)`;
  return `linear-gradient(135deg, #ffffff 40%, ${c} 150%)`;
}

export const ITEMS_DB = {
  // --- WEAPONS ---
  RUSTY_SWORD: { id: 'w_rusty', name: 'Rusty Blade', type: 'weapon', tier: 'COMMON', baseDmg: 4, cd: 2000, icon: '🗡️', element: 'PHYSICAL', desc: 'Combine with [Whetstone] or [Potion].' },
  IRON_AXE: { id: 'w_axe', name: 'Iron Axe', type: 'weapon', tier: 'COMMON', baseDmg: 8, cd: 3200, icon: '🪓', element: 'PHYSICAL', desc: 'Slow but hits hard.' },
  FLAME_TONGUE: { id: 'w_fire', name: 'Flame Tongue', type: 'weapon', tier: 'RARE', baseDmg: 8, cd: 2500, icon: '🔥', element: 'PLASMA', desc: 'Burns enemy. Made from Sword + Potion.' },
  BIO_WHIP: { id: 'w_bio', name: 'Spore Whip', type: 'weapon', tier: 'RARE', baseDmg: 5, cd: 1500, icon: '🌿', element: 'BIO', desc: 'Poisons enemy. Made from Sword + Herb.' },
  THUNDER_ROD: { id: 'w_thunder', name: 'Tesla Coil', type: 'weapon', tier: 'EPIC', baseDmg: 12, cd: 3000, icon: '⚡', element: 'CYBER', desc: 'Stuns. Made from Axe + Battery.' },
  GLASS_DAGGER: { id: 'w_glass', name: 'Glass Shiv', type: 'weapon', tier: 'EPIC', baseDmg: 35, cd: 1200, icon: '💎', element: 'PHYSICAL', desc: 'High DMG. Breaks easily.' },
  VAMPIRE_FANG: { id: 'w_vamp', name: 'Bloodletter', type: 'weapon', tier: 'LEGENDARY', baseDmg: 15, cd: 2000, icon: '🧛', element: 'BIO', desc: 'Lifesteal 50%. Made from Dagger + Potion.' },
  EXCALIBUR: { id: 'w_holy', name: 'Excalibur', type: 'weapon', tier: 'MYTHIC', baseDmg: 60, cd: 4500, icon: '⚔️', element: 'PLASMA', desc: 'The Ultimate Blade.' },

  // --- DEFENSE ---
  OAK_SHIELD: { id: 'd_oak', name: 'Oak Shield', type: 'defense', tier: 'COMMON', baseBlock: 5, cd: 3000, icon: '🛡️', desc: 'Blocks DMG. Combine with [Spike].' },
  SPIKED_WALL: { id: 'd_spike', name: 'Thorn Wall', type: 'defense', tier: 'RARE', baseBlock: 8, cd: 0, icon: '🌵', desc: 'Passive Block. Made from Shield + Whetstone.' },
  MIRROR_SHIELD: { id: 'd_mirror', name: 'Mirror Force', type: 'defense', tier: 'LEGENDARY', baseBlock: 15, cd: 4000, icon: '🪞', desc: 'Reflects DMG. Made from Shield + Glass.' },

  // --- UTILITY ---
  WHETSTONE: { id: 'c_stone', name: 'Whetstone', type: 'augment', tier: 'COMMON', icon: '🪨', desc: 'Crafting Material. Buffs Weapons.' },
  MANA_BATTERY: { id: 'u_batt', name: 'Mana Battery', type: 'utility', tier: 'RARE', icon: '🔋', desc: 'Crafting Material. Speeds up neighbors.' },
  LUCKY_CLOVER: { id: 'u_luck', name: '4-Leaf Clover', type: 'utility', tier: 'EPIC', icon: '🍀', desc: 'Lucky charm.' },

  // --- CONSUMABLES ---
  HP_POTION: { id: 'c_hp', name: 'Red Potion', type: 'consumable', tier: 'COMMON', heal: 40, cd: 5000, icon: '🍷', manual: true, desc: '[ACTIVE] Heal 40 HP. Crafting Material.' },
  BOMB: { id: 'c_bomb', name: 'Black Powder', type: 'consumable', tier: 'RARE', dmg: 60, cd: 9999, icon: '💣', manual: true, element: 'PLASMA', desc: '[ACTIVE] Nuke 60 DMG.' },
  
  // --- SPECIAL ---
  MIMIC_CHEST: { id: 'x_mimic', name: 'Hungry Box', type: 'cursed', tier: 'CURSED', icon: '📦', desc: 'Eats items. Spits Gold.' }
};

// 🔥 RECIPE BOOK (B A + B B = C)
export const RECIPES = [
  { inputs: ['w_rusty', 'c_hp'], output: 'w_fire' },      // Sword + Potion = Fire Sword
  { inputs: ['w_rusty', 'c_stone'], output: 'w_axe' },    // Sword + Stone = Axe
  { inputs: ['w_rusty', 'u_batt'], output: 'w_thunder' }, // Sword + Battery = Tesla (Rare recipe)
  { inputs: ['w_axe', 'u_batt'], output: 'w_thunder' },   // Axe + Battery = Tesla
  { inputs: ['d_oak', 'c_stone'], output: 'd_spike' },    // Shield + Stone = Spiked Wall
  { inputs: ['w_glass', 'c_hp'], output: 'w_vamp' },      // Glass + Potion = Vampire
  { inputs: ['d_oak', 'w_glass'], output: 'd_mirror' },   // Shield + Glass = Mirror
  { inputs: ['c_hp', 'c_stone'], output: 'c_bomb' }       // Potion + Stone = Bomb
];