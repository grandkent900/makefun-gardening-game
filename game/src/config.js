// 画面与布局常量：阳光小园的全部尺寸都从这里取，改布局只改这里。
export const VIEW = { w: 1280, h: 720 };

export const PALETTE = {
  skyTop: '#bfe3c0',
  skyBottom: '#f7efdc',
  header: '#3e6b47',
  headerText: '#f4f1e4',
  panel: '#fffaf0',
  panelEdge: '#d8c9a3',
  ink: '#33402e',
  muted: '#7a7f6a',
  accent: '#e07840',
  coin: '#f2b705',
  bedDry: '#b98a5a',
  bedWet: '#6e4a2f',
  bedEdge: '#8a6a42',
  button: '#e07840',
  buttonText: '#fff8ee',
};

export const SEASONS = [
  { id: 'spring', name: '春', full: '春天', color: '#7fb069', days: 5 },
  { id: 'summer', name: '夏', full: '夏天', color: '#f2b705', days: 5 },
  { id: 'autumn', name: '秋', full: '秋天', color: '#e07840', days: 5 },
  { id: 'winter', name: '冬', full: '冬天', color: '#7aa5c4', days: 5 },
];
export const SEASON_DAYS = 5;
export const YEAR_DAYS = 20;

// 顶栏
export const HEADER = { h: 72, pad: 40 };
export const CALENDAR = { x: 470, y: 12, blockW: 118, blockH: 48, gap: 8 };
export const END_DAY_BTN = { x: 1010, y: 14, w: 230, h: 44 };

// 苗床区：4 列 x 2 行，共 8 块苗床
export const BEDS = { x: 40, y: 88, cols: 4, rows: 2, w: 285, h: 178, gapX: 20, gapY: 16 };

// 底栏：种子 / 收获篮 / 工具
export const PANEL = { y: 482, h: 222 };
export const SEED_CARDS = { x: 50, y: 512, cols: 3, w: 196, h: 92, gapX: 10, gapY: 10 };
export const HARVEST = { x: 690, y: 512, w: 250, h: 196 };
export const SELL_BTN = { x: 700, y: 640, w: 230, h: 44 };
export const TOOLS = { x: 970, y: 512, w: 270, h: 196 };
export const WATER_BTN = { x: 980, y: 652, w: 250, h: 44 };

/** 第 index 块苗床的矩形。 */
export function bedRect(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return {
    x: BEDS.x + col * (BEDS.w + BEDS.gapX),
    y: BEDS.y + row * (BEDS.h + BEDS.gapY),
    w: BEDS.w,
    h: BEDS.h,
  };
}

/** 第 index 张种子卡的矩形。 */
export function seedCardRect(index) {
  const col = index % SEED_CARDS.cols;
  const row = Math.floor(index / SEED_CARDS.cols);
  return {
    x: SEED_CARDS.x + col * (SEED_CARDS.w + SEED_CARDS.gapX),
    y: SEED_CARDS.y + row * (SEED_CARDS.h + SEED_CARDS.gapY),
    w: SEED_CARDS.w,
    h: SEED_CARDS.h,
  };
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
