// 游戏状态与规则：播种、浇水、过夜生长、收获、买卖，全是纯函数式规则，
// 不碰 DOM，方便在 Node 里直接验算。
import { CROPS, cropById, stageOf } from './crops.js';
import { SEASONS, SEASON_DAYS, YEAR_DAYS } from './config.js';

export const BED_COUNT = 8;
export const MOISTURE_AFTER_WATER = 100;
export const MOISTURE_LOSS_PER_DAY = 35;
export const SEASON_GROWTH_BONUS = 1.5;
export const WINTER_GROWTH = 0.5;
export const SEASON_SELL_BONUS = 1.5;

/** 开局状态：30 金币、几包种子、8 块空苗床。 */
export function createInitialState() {
  return {
    day: 1,
    coins: 30,
    seeds: { radish: 2, lettuce: 2, tomato: 1, sunflower: 0, strawberry: 0, pumpkin: 0 },
    harvest: {},
    beds: Array.from({ length: BED_COUNT }, () => ({ crop: null, progress: 0, moisture: 55 })),
    tool: 'water', // 'water' 浇水壶 | 'plant' 播种
    selectedSeed: 'lettuce',
    message: '欢迎来到阳光小园！选一包种子，点一块空苗床播下去。',
    totalHarvested: 0,
    totalEarned: 0,
    daysPlayed: 0,
  };
}

/** 第 day 天属于哪个季节、当季第几天、第几年。 */
export function seasonOf(day) {
  const inYear = (day - 1) % YEAR_DAYS;
  const seasonIndex = Math.floor(inYear / SEASON_DAYS);
  return {
    index: seasonIndex,
    season: SEASONS[seasonIndex],
    dayInSeason: (inYear % SEASON_DAYS) + 1,
    year: Math.floor((day - 1) / YEAR_DAYS) + 1,
  };
}

export function isInSeason(crop, day) {
  return crop.season === seasonOf(day).season.id;
}

/** 每天的生长速度：当季 1.5 倍，冬天 0.5 倍，其余 1 倍。 */
export function growthFactor(crop, day) {
  if (seasonOf(day).season.id === 'winter') return WINTER_GROWTH;
  return isInSeason(crop, day) ? SEASON_GROWTH_BONUS : 1;
}

/** 卖价：当季收获 1.5 倍。 */
export function sellPrice(crop, day) {
  const p = isInSeason(crop, day) ? crop.sell * SEASON_SELL_BONUS : crop.sell;
  return Math.round(p);
}

export function bedCrop(bed) {
  return bed.crop ? cropById(bed.crop) : null;
}

export function bedStage(bed) {
  return bed.crop ? stageOf(bed.progress) : -1;
}

/** 播种：空床 + 有种子才行。 */
export function plant(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return '没有这块苗床。';
  if (bed.crop) return '这块苗床已经有作物了。';
  const crop = cropById(state.selectedSeed);
  if (!crop) return '先选一包种子。';
  if ((state.seeds[crop.id] ?? 0) <= 0) return `${crop.name}种子不够了，点种子卡买一包。`;
  state.seeds[crop.id] -= 1;
  bed.crop = crop.id;
  bed.progress = 0;
  bed.moisture = Math.max(bed.moisture, 45);
  state.message = `种下了${crop.name}，记得浇水，它${crop.days}天成熟。`;
  return null;
}

/** 浇水：把土壤湿度浇满。 */
export function water(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return '没有这块苗床。';
  bed.moisture = MOISTURE_AFTER_WATER;
  state.message = bed.crop
    ? `给${cropById(bed.crop).name}浇透了水，今天它会好好长。`
    : '把空苗床的土浇湿了，现在可以播种。';
  return null;
}

/** 收获：只有成熟的作物能收。 */
export function harvest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return '这块苗床是空的。';
  if (bed.progress < 1) {
    const crop = cropById(bed.crop);
    return `${crop.name}还没熟，再等${Math.max(1, Math.ceil((1 - bed.progress) * crop.days))}天。`;
  }
  const crop = cropById(bed.crop);
  state.harvest[crop.id] = (state.harvest[crop.id] ?? 0) + 1;
  state.totalHarvested += 1;
  bed.crop = null;
  bed.progress = 0;
  bed.moisture = 50;
  state.message = `收了一个${crop.name}！放进收获篮了，按 S 可以卖掉。`;
  return null;
}

/** 买一包种子。 */
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return '没有这种种子。';
  if (state.coins < crop.cost) return `金币不够，${crop.name}种子要 ${crop.cost} 金币。`;
  state.coins -= crop.cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.message = `买了一包${crop.name}种子。`;
  return null;
}

/** 卖掉收获篮里的全部作物，按当前季节算价。 */
export function sellAll(state) {
  let earned = 0;
  let count = 0;
  for (const [id, n] of Object.entries(state.harvest)) {
    if (n <= 0) continue;
    const crop = cropById(id);
    earned += sellPrice(crop, state.day) * n;
    count += n;
  }
  if (count === 0) return '收获篮是空的，先收点作物。';
  state.coins += earned;
  state.totalEarned += earned;
  state.harvest = {};
  state.message = `卖掉了 ${count} 个作物，赚了 ${earned} 金币！`;
  return null;
}

export function harvestBasketValue(state) {
  let total = 0;
  for (const [id, n] of Object.entries(state.harvest)) {
    if (n > 0) total += sellPrice(cropById(id), state.day) * n;
  }
  return total;
}

/** 结束今天：有水的作物长一格，没水的原地不动，土壤变干一天。 */
export function endDay(state) {
  const lines = [];
  for (const bed of state.beds) {
    if (!bed.crop) {
      bed.moisture = Math.max(0, bed.moisture - MOISTURE_LOSS_PER_DAY);
      continue;
    }
    const crop = cropById(bed.crop);
    if (bed.moisture > 0) {
      const before = stageOf(bed.progress);
      bed.progress = Math.min(1, bed.progress + (growthFactor(crop, state.day) / crop.days));
      if (stageOf(bed.progress) > before) lines.push(`${crop.name}长大了一圈`);
    } else {
      lines.push(`${crop.name}渴了一天，没长`);
    }
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_LOSS_PER_DAY);
  }
  state.day += 1;
  state.daysPlayed += 1;
  const s = seasonOf(state.day);
  const seasonNote = s.dayInSeason === 1 ? `进入${s.season.full}了！` : '';
  const thirsty = state.beds.filter((b) => b.crop && b.moisture === 0).length;
  state.message = `第 ${state.day} 天${seasonNote ? '，' + seasonNote : ''}`
    + (lines.length > 0 ? ` ${lines.slice(0, 2).join('，')}。` : ' 苗床静悄悄的。')
    + (thirsty > 0 ? ` 有 ${thirsty} 块苗床渴了，浇浇水吧。` : '');
  return null;
}

export { CROPS };
