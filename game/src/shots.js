// 定格场景：?shot=cover|play|harvest|season 时摆好的真实游戏状态，
// 全部走正常规则（播种、浇水、过夜），只是提前把天数和苗床跑到那个样子，
// 供截图用，不加任何只在截图里出现的装饰。
import { createInitialState, endDay } from './state.js';

/** 在床上放一株处于指定进度的作物。 */
function put(state, bed, crop, progress, moisture) {
  state.beds[bed] = { crop, progress, moisture };
}

function base(day, coins) {
  const state = createInitialState();
  state.day = day;
  state.coins = coins;
  state.tool = 'water';
  state.frozen = true;
  return state;
}

export function presetState(shot) {
  if (shot === 'play') {
    // 夏天第 7 天：长势正旺，番茄和向日葵当季
    const s = base(7, 48);
    put(s, 0, 'tomato', 0.62, 80);
    put(s, 1, 'sunflower', 0.9, 65);
    put(s, 2, 'lettuce', 0.4, 30);
    put(s, 3, 'radish', 1, 90);
    put(s, 4, 'strawberry', 0.55, 70);
    put(s, 5, 'tomato', 0.15, 100);
    s.seeds = { radish: 1, lettuce: 3, tomato: 2, sunflower: 2, strawberry: 1, pumpkin: 0 };
    s.harvest = { radish: 2, lettuce: 1 };
    s.message = '夏天到了！番茄和向日葵当季，长得快、卖得贵。';
    return s;
  }
  if (shot === 'harvest') {
    // 秋天第 12 天：好几株同时成熟，收获篮满满
    const s = base(12, 96);
    put(s, 0, 'pumpkin', 1, 40);
    put(s, 1, 'radish', 1, 55);
    put(s, 2, 'tomato', 1, 30);
    put(s, 3, 'strawberry', 0.7, 75);
    put(s, 4, 'lettuce', 0.35, 90);
    put(s, 6, 'sunflower', 0.85, 60);
    s.seeds = { radish: 2, lettuce: 1, tomato: 0, sunflower: 1, strawberry: 0, pumpkin: 2 };
    s.harvest = { pumpkin: 1, radish: 3, tomato: 2, lettuce: 1 };
    s.totalHarvested = 9;
    s.totalEarned = 74;
    s.message = '秋天大丰收！南瓜和萝卜当季，点成熟的作物收进来。';
    return s;
  }
  if (shot === 'season') {
    // 秋天第 14 天：日历停在秋天，南瓜将熟，突出季节抉择
    const s = base(14, 63);
    put(s, 0, 'pumpkin', 0.92, 85);
    put(s, 1, 'pumpkin', 0.6, 70);
    put(s, 2, 'radish', 1, 45);
    put(s, 3, 'tomato', 0.45, 0);
    put(s, 4, 'lettuce', 0.2, 100);
    put(s, 5, 'sunflower', 0.75, 50);
    s.seeds = { radish: 3, lettuce: 2, tomato: 1, sunflower: 0, strawberry: 1, pumpkin: 1 };
    s.harvest = { radish: 1 };
    s.message = '秋天第 4 天：南瓜当季卖 1.5 倍，番茄却渴了 —— 先浇水还是先收萝卜？';
    return s;
  }
  // cover：春天第 3 天，封面 —— 苗床、作物各阶段、水壶、种子、收获、日历同屏
  const s = base(3, 41);
  put(s, 0, 'radish', 1, 70);
  put(s, 1, 'lettuce', 0.55, 85);
  put(s, 2, 'strawberry', 0.3, 60);
  put(s, 3, 'tomato', 0.12, 100);
  put(s, 4, 'sunflower', 0.8, 40);
  put(s, 6, 'lettuce', 0.05, 0);
  s.seeds = { radish: 2, lettuce: 3, tomato: 2, sunflower: 1, strawberry: 1, pumpkin: 1 };
  s.harvest = { radish: 1 };
  s.totalHarvested = 3;
  s.totalEarned = 18;
  s.message = '春天第 3 天：萝卜熟了可以收，生菜正在长，记得给渴了的苗床浇水！';
  return s;
}

export { endDay };
