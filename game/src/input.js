// 鼠标 + 键盘：点苗床、点种子卡、点按钮，键盘是鼠标的快捷方式。
import { CROPS } from './crops.js';
import { END_DAY_BTN, SELL_BTN, WATER_BTN, bedRect, seedCardRect, pointInRect } from './config.js';
import { plant, water, harvest, buySeed, sellAll, endDay, bedStage } from './state.js';

/** 把页面坐标换算成画布坐标（画布可能被 CSS 缩放）。 */
function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

export function attachInput(canvas, state, ui, onChange) {
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPos(canvas, event);
    ui.mouse = p;
    ui.hoverBed = -1;
    for (let i = 0; i < state.beds.length; i++) {
      if (pointInRect(p.x, p.y, bedRect(i))) ui.hoverBed = i;
    }
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouse = null;
    ui.hoverBed = -1;
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPos(canvas, event);
    handleClick(state, ui, p);
    onChange();
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= String(CROPS.length)) {
      const crop = CROPS[Number(key) - 1];
      state.selectedSeed = crop.id;
      state.tool = 'plant';
      state.message = `拿起${crop.name}种子，点一块空苗床播下。`;
    } else if (key === 'w') {
      state.tool = state.tool === 'water' ? 'plant' : 'water';
      state.message = state.tool === 'water' ? '拿起浇水壶，点苗床浇水。' : '放下水壶，点种子卡选种。';
    } else if (key === 'enter') {
      endDay(state);
    } else if (key === 's') {
      sellAll(state);
    } else if (key === 'escape') {
      state.tool = 'water';
      state.message = '拿起浇水壶。';
    } else {
      return;
    }
    event.preventDefault();
    onChange();
  });
}

function handleClick(state, ui, p) {
  if (pointInRect(p.x, p.y, END_DAY_BTN)) {
    endDay(state);
    return;
  }
  if (pointInRect(p.x, p.y, SELL_BTN)) {
    sellAll(state);
    return;
  }
  if (pointInRect(p.x, p.y, WATER_BTN)) {
    state.tool = state.tool === 'water' ? 'plant' : 'water';
    state.message = state.tool === 'water' ? '拿起浇水壶，点苗床浇水。' : '放下水壶，点种子卡选种。';
    return;
  }
  for (let i = 0; i < CROPS.length; i++) {
    if (pointInRect(p.x, p.y, seedCardRect(i))) {
      const crop = CROPS[i];
      if ((state.seeds[crop.id] ?? 0) <= 0) {
        buySeed(state, crop.id);
      } else {
        state.selectedSeed = crop.id;
        state.tool = 'plant';
        state.message = `拿起${crop.name}种子，点一块空苗床播下。`;
      }
      return;
    }
  }
  for (let i = 0; i < state.beds.length; i++) {
    if (pointInRect(p.x, p.y, bedRect(i))) {
      const bed = state.beds[i];
      if (bed.crop && bedStage(bed) === 4) {
        harvest(state, i);
      } else if (state.tool === 'plant') {
        plant(state, i);
      } else {
        water(state, i);
      }
      return;
    }
  }
}
