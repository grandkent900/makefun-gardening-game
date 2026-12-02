// 作物图鉴：每种作物一种成熟天数、一个最爱的季节、一种长相。
// 当季种植长得更快、卖得更贵；冬天所有作物都长得慢 ——
// 这就是“现在种什么”和“等季节奖励什么”之间的抉择。
export const CROPS = [
  {
    id: 'radish', name: '萝卜', days: 2, season: 'autumn',
    cost: 2, sell: 6, shape: 'root',
    leaf: '#5da24a', fruit: '#e2574c', stem: '#4c8a3f',
    blurb: '2 天就熟，最耐寒',
  },
  {
    id: 'lettuce', name: '生菜', days: 3, season: 'spring',
    cost: 3, sell: 8, shape: 'leafy',
    leaf: '#8fce6e', fruit: '#a8d97e', stem: '#6aa84f',
    blurb: '春天长得飞快',
  },
  {
    id: 'sunflower', name: '向日葵', days: 3, season: 'summer',
    cost: 4, sell: 11, shape: 'flower',
    leaf: '#5da24a', fruit: '#f2b705', stem: '#4c8a3f',
    blurb: '夏天的太阳花',
  },
  {
    id: 'tomato', name: '番茄', days: 4, season: 'summer',
    cost: 5, sell: 14, shape: 'vine',
    leaf: '#4c8a3f', fruit: '#e14b32', stem: '#3f7a37',
    blurb: '一株结好几个',
  },
  {
    id: 'strawberry', name: '草莓', days: 4, season: 'spring',
    cost: 6, sell: 16, shape: 'berry',
    leaf: '#5da24a', fruit: '#e83e6b', stem: '#4c8a3f',
    blurb: '春天甜，卖价高',
  },
  {
    id: 'pumpkin', name: '南瓜', days: 5, season: 'autumn',
    cost: 7, sell: 20, shape: 'big',
    leaf: '#4c8a3f', fruit: '#ef8f2e', stem: '#6b8e23',
    blurb: '秋天的大个子',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

/** 生长阶段：0 种子，1 发芽，2 长叶，3 将熟，4 可收获。 */
export function stageOf(progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.8) return 3;
  if (progress >= 0.5) return 2;
  if (progress >= 0.25) return 1;
  return 0;
}

export const STAGE_NAMES = ['种子', '发芽', '长叶', '将熟', '可收获'];
