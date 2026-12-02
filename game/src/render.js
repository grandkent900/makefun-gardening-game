// 全部画面都画在这里：顶栏、季节日历、8 块苗床、种子卡、收获篮、工具栏，
// 以及每种作物在 5 个生长阶段的样子。只画画，不改状态。
import {
  PALETTE, VIEW, SEASONS, CALENDAR, END_DAY_BTN, BEDS, PANEL,
  SEED_CARDS, HARVEST, SELL_BTN, TOOLS, WATER_BTN,
  bedRect, seedCardRect, pointInRect,
} from './config.js';
import { CROPS, cropById, STAGE_NAMES } from './crops.js';
import {
  seasonOf, bedCrop, bedStage, sellPrice, harvestBasketValue,
  MOISTURE_AFTER_WATER,
} from './state.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mix = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** 画一株作物：stage 0 种子 → 4 可收获；shape 决定长相。 */
export function drawPlant(ctx, crop, stage, cx, groundY, size, t) {
  const s = size;
  if (stage === 0) {
    ctx.fillStyle = crop.fruit;
    for (const [dx, dy] of [[-14, -4], [8, -8], [0, 2], [18, -2], [-4, -10]]) {
      ellipse(ctx, cx + dx * s / 50, groundY + dy * s / 50, 3.2 * s / 50, 2.4 * s / 50);
    }
    return;
  }
  const grow = stage === 1 ? 0.35 : stage === 2 ? 0.65 : stage === 3 ? 0.85 : 1;
  const h = 78 * grow * s / 50;
  const topY = groundY - h;

  if (crop.shape === 'leafy') {
    // 生菜：层层叠叠的叶球
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      leaf(ctx, cx, groundY - 6, 46 * grow * s / 50, a, i % 2 ? crop.leaf : crop.fruit);
    }
    ellipse(ctx, cx, groundY - 14 * grow, 20 * grow * s / 50, 14 * grow * s / 50);
    return;
  }

  // 茎
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 5 * s / 50;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, groundY);
  ctx.quadraticCurveTo(cx + 6, groundY - h * 0.6, cx, topY);
  ctx.stroke();

  if (crop.shape === 'root') {
    leaf(ctx, cx, topY + 8, 34 * grow * s / 50, -0.9, crop.leaf);
    leaf(ctx, cx, topY + 8, 34 * grow * s / 50, -2.2, crop.leaf);
    leaf(ctx, cx, topY + 4, 26 * grow * s / 50, -1.57, crop.leaf);
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, cx, groundY - 8 * s / 50, 16 * grow * s / 50, 13 * grow * s / 50);
      ctx.fillStyle = '#f6d7d2';
      ellipse(ctx, cx - 5, groundY - 12 * s / 50, 4, 3);
    }
    return;
  }
  if (crop.shape === 'flower') {
    leaf(ctx, cx, groundY - h * 0.45, 36 * grow * s / 50, -0.7, crop.leaf);
    leaf(ctx, cx, groundY - h * 0.45, 36 * grow * s / 50, -2.4, crop.leaf);
    if (stage >= 2) {
      const r = (stage >= 4 ? 26 : 16) * s / 50;
      ctx.fillStyle = crop.fruit;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ellipse(ctx, cx + Math.cos(a) * r, topY + Math.sin(a) * r * 0.9, r * 0.45, r * 0.32);
      }
      ctx.fillStyle = '#7a4a21';
      ellipse(ctx, cx, topY, r * 0.62, r * 0.62);
    }
    return;
  }
  if (crop.shape === 'big') {
    leaf(ctx, cx, groundY - h * 0.4, 52 * grow * s / 50, -0.6, crop.leaf);
    leaf(ctx, cx, groundY - h * 0.4, 52 * grow * s / 50, -2.5, crop.leaf);
    leaf(ctx, cx, groundY - h * 0.7, 40 * grow * s / 50, -1.57, crop.leaf);
    if (stage >= 3) {
      const r = (stage >= 4 ? 30 : 18) * s / 50;
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, cx + 4, groundY - r * 0.7, r, r * 0.85);
      ctx.strokeStyle = '#c96a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 4, groundY - r * 1.5);
      ctx.quadraticCurveTo(cx + 4, groundY - r * 0.4, cx + 4, groundY + r * 0.1);
      ctx.stroke();
    }
    return;
  }
  // vine 番茄 / berry 草莓：茎上挂果
  leaf(ctx, cx, groundY - h * 0.5, 34 * grow * s / 50, -0.8, crop.leaf);
  leaf(ctx, cx, groundY - h * 0.5, 34 * grow * s / 50, -2.3, crop.leaf);
  leaf(ctx, cx, groundY - h * 0.8, 28 * grow * s / 50, -1.57, crop.leaf);
  if (stage >= 3) {
    const n = crop.shape === 'berry' ? 4 : 3;
    const spots = crop.shape === 'berry'
      ? [[-18, -14], [14, -20], [-6, -30], [20, -6]]
      : [[-16, -16], [15, -24], [2, -34]];
    ctx.fillStyle = crop.fruit;
    const fr = (stage >= 4 ? (crop.shape === 'berry' ? 8 : 11) : 6) * s / 50;
    for (const [dx, dy] of spots.slice(0, stage >= 4 ? n : 2)) {
      ellipse(ctx, cx + dx * s / 50, topY + 34 * s / 50 + dy * s / 50, fr, fr * 0.9);
    }
  }
  if (stage === 4) {
    // 成熟闪光
    const tw = 0.6 + 0.4 * Math.sin(t * 2.4);
    ctx.strokeStyle = `rgba(255, 235, 120, ${tw})`;
    ctx.lineWidth = 2;
    const sx = cx + 26, sy = topY + 6;
    ctx.beginPath();
    ctx.moveTo(sx - 7, sy); ctx.lineTo(sx + 7, sy);
    ctx.moveTo(sx, sy - 7); ctx.lineTo(sx, sy + 7);
    ctx.stroke();
  }
}

/** 手持浇水壶：小巧的壶身 + 斜壶嘴 + 提手。 */
export function drawWateringCan(ctx, x, y, scale, tilt = -0.35) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // 壶身
  ctx.fillStyle = '#4f8f7b';
  roundRectPath(ctx, -26, -16, 52, 34, 10);
  ctx.fill();
  ctx.fillStyle = '#67ab96';
  roundRectPath(ctx, -26, -16, 52, 12, 8);
  ctx.fill();
  // 壶嘴
  ctx.strokeStyle = '#4f8f7b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, -6);
  ctx.lineTo(46, -22);
  ctx.stroke();
  ctx.fillStyle = '#3a6e5d';
  ellipse(ctx, 48, -24, 7, 5);
  // 提手
  ctx.strokeStyle = '#3a6e5d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-2, -14, 16, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.restore();
}

function drawButton(ctx, r, label, font, bg, fg) {
  ctx.fillStyle = bg;
  roundRectPath(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
}

function drawHeader(ctx, state) {
  const s = seasonOf(state.day);
  ctx.fillStyle = PALETTE.header;
  ctx.fillRect(0, 0, VIEW.w, 72);
  ctx.fillStyle = PALETTE.headerText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 30px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillText('☀ 阳光小园', 40, 34);
  ctx.font = '15px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = '#cfe3c8';
  ctx.fillText('Sunny Plot · 种下去，浇浇水，等它长大', 40, 58);

  // 金币
  ctx.fillStyle = PALETTE.coin;
  ellipse(ctx, 330, 30, 13, 13);
  ctx.fillStyle = '#8a6d00';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('¥', 330, 35);
  ctx.fillStyle = PALETTE.headerText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(String(state.coins), 350, 38);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#cfe3c8';
  ctx.fillText('金币', 350, 58);

  drawCalendar(ctx, state, s);
  drawButton(ctx, END_DAY_BTN, `结束今天 ⏎  第 ${state.day} 天`, 'bold 17px "PingFang SC", sans-serif',
    PALETTE.button, PALETTE.buttonText);
}

function drawCalendar(ctx, state, s) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  SEASONS.forEach((season, i) => {
    const x = CALENDAR.x + i * (CALENDAR.blockW + CALENDAR.gap);
    const y = CALENDAR.y;
    const isCurrent = i === s.index;
    ctx.fillStyle = isCurrent ? '#ffffff' : 'rgba(255,255,255,0.16)';
    roundRectPath(ctx, x, y, CALENDAR.blockW, CALENDAR.blockH, 9);
    ctx.fill();
    ctx.fillStyle = season.color;
    roundRectPath(ctx, x, y, 26, CALENDAR.blockH, 9);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 19px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(season.name, x + 13, y + 31);
    // 5 天小圆点
    for (let d = 0; d < 5; d++) {
      const dx = x + 40 + d * 16;
      const dy = y + 24;
      const isToday = isCurrent && d === s.dayInSeason - 1;
      const isPast = isCurrent && d < s.dayInSeason - 1;
      ctx.fillStyle = isToday ? season.color : isPast ? '#ffffff' : 'rgba(255,255,255,0.45)';
      ellipse(ctx, dx, dy, isToday ? 7 : 5, isToday ? 7 : 5);
      if (isToday) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(dx, dy, 9.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.fillStyle = isCurrent ? PALETTE.ink : 'rgba(255,255,255,0.75)';
    ctx.font = `${isCurrent ? 'bold' : ''} 12px "PingFang SC", sans-serif`;
    ctx.fillText(isCurrent ? `${season.full} · 第${s.dayInSeason}天` : season.full, x + 74, y + 42);
  });
}

function drawBeds(ctx, state, ui) {
  state.beds.forEach((bed, i) => {
    const r = bedRect(i);
    const hovered = ui.hoverBed === i;
    const crop = bedCrop(bed);
    const stage = bedStage(bed);
    const wet = bed.moisture / MOISTURE_AFTER_WATER;
    const soil = lerpColor(PALETTE.bedDry, PALETTE.bedWet, wet);

    ctx.fillStyle = hovered ? '#ffe9b8' : '#efe3c8';
    roundRectPath(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14);
    ctx.fill();
    ctx.fillStyle = soil;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    // 土垄纹
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 12, r.y + k * (r.h / 4));
      ctx.lineTo(r.x + r.w - 12, r.y + k * (r.h / 4));
      ctx.stroke();
    }
    ctx.fillStyle = '#fff8ee';
    ctx.font = 'bold 15px "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`苗床 ${i + 1}`, r.x + 12, r.y + 24);

    if (crop) {
      ctx.textAlign = 'right';
      ctx.font = 'bold 15px "PingFang SC", sans-serif';
      ctx.fillStyle = stage === 4 ? '#ffe066' : '#fff8ee';
      ctx.fillText(`${crop.name} · ${STAGE_NAMES[stage]}`, r.x + r.w - 12, r.y + 24);
      const cx = r.x + r.w / 2;
      const groundY = r.y + r.h - 42;
      drawPlant(ctx, crop, stage, cx, groundY, 52, ui.time);
      if (stage === 4) {
        ctx.fillStyle = '#ffe066';
        ctx.font = 'bold 14px "PingFang SC", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('★ 点一下收获！', r.x + r.w - 12, r.y + 48);
      }
      // 生长进度
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      roundRectPath(ctx, r.x + 12, r.y + r.h - 30, r.w - 24, 6, 3);
      ctx.fill();
      ctx.fillStyle = stage === 4 ? '#ffe066' : '#8fce6e';
      roundRectPath(ctx, r.x + 12, r.y + r.h - 30, (r.w - 24) * bed.progress, 6, 3);
      ctx.fill();
      if (bed.moisture === 0 && stage !== 4) {
        ctx.fillStyle = '#ffb703';
        ctx.font = 'bold 14px "PingFang SC", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText('💧 缺水！', r.x + r.w - 12, r.y + 48);
      }
    } else {
      ctx.fillStyle = 'rgba(255,248,238,0.75)';
      ctx.font = '15px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('空苗床 · 点一下播种', r.x + r.w / 2, r.y + r.h / 2 + 8);
      ctx.fillStyle = 'rgba(255,248,238,0.55)';
      ctx.font = '13px "PingFang SC", sans-serif';
      ctx.fillText(wet > 0.6 ? '土壤湿润' : wet > 0.2 ? '土壤微干' : '土壤干了', r.x + r.w / 2, r.y + r.h - 38);
    }
    // 湿度条
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    roundRectPath(ctx, r.x + 12, r.y + r.h - 16, r.w - 24, 5, 2.5);
    ctx.fill();
    ctx.fillStyle = '#6ec1e8';
    roundRectPath(ctx, r.x + 12, r.y + r.h - 16, (r.w - 24) * wet, 5, 2.5);
    ctx.fill();
  });
}

function drawSeedPanel(ctx, state, ui) {
  ctx.fillStyle = PALETTE.panel;
  roundRectPath(ctx, 40, PANEL.y, 620, PANEL.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, 40, PANEL.y, 620, PANEL.h, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px "PingFang SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('种子库存 · 点卡片选种，再点苗床播下', 52, PANEL.y + 24);

  const s = seasonOf(state.day);
  CROPS.forEach((crop, i) => {
    const r = seedCardRect(i);
    const selected = state.tool === 'plant' && state.selectedSeed === crop.id;
    const count = state.seeds[crop.id] ?? 0;
    const inSeason = crop.season === s.season.id;
    ctx.fillStyle = selected ? '#ffe9b8' : count > 0 ? '#f4ecd4' : '#efe9dc';
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : '#d8c9a3';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    // 作物小图标
    drawPlant(ctx, crop, 3, r.x + 34, r.y + 62, 34, 0);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 16px "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.name, r.x + 62, r.y + 28);
    ctx.font = '13px "PingFang SC", sans-serif';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`${crop.days} 天成熟 · ${crop.cost} 金币`, r.x + 62, r.y + 50);
    ctx.fillStyle = count > 0 ? PALETTE.ink : '#b0553a';
    ctx.font = 'bold 15px "PingFang SC", sans-serif';
    ctx.fillText(count > 0 ? `种子 × ${count}  [${i + 1}]` : `没种子 · 点我买 ${crop.cost} 金币`, r.x + 62, r.y + 74);
    if (inSeason) {
      ctx.fillStyle = '#fff';
      roundRectPath(ctx, r.x + r.w - 62, r.y + 8, 54, 20, 10);
      ctx.fill();
      ctx.fillStyle = '#c96a1e';
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('当季 ★', r.x + r.w - 35, r.y + 23);
    }
  });
}

function drawHarvestPanel(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  roundRectPath(ctx, 680, PANEL.y, 270, PANEL.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  roundRectPath(ctx, 680, PANEL.y, 270, PANEL.h, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px "PingFang SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('收获篮', 692, PANEL.y + 24);
  const entries = CROPS.filter((c) => (state.harvest[c.id] ?? 0) > 0);
  if (entries.length === 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '14px "PingFang SC", sans-serif';
    ctx.fillText('还是空的 ——', 692, PANEL.y + 56);
    ctx.fillText('成熟的作物点一下就收进来。', 692, PANEL.y + 78);
  } else {
    entries.forEach((crop, i) => {
      const y = PANEL.y + 52 + i * 24;
      ctx.fillStyle = crop.fruit;
      ellipse(ctx, 702, y - 4, 7, 7);
      ctx.fillStyle = PALETTE.ink;
      ctx.font = '15px "PingFang SC", sans-serif';
      ctx.textAlign = 'left';
      const n = state.harvest[crop.id];
      ctx.fillText(`${crop.name} × ${n}`, 716, y);
      ctx.textAlign = 'right';
      ctx.fillText(`${sellPrice(crop, state.day) * n} 金币`, 936, y);
    });
  }
  const value = harvestBasketValue(state);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px "PingFang SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`篮子总价：${value} 金币（当季作物卖 1.5 倍）`, 692, PANEL.y + 148);
  drawButton(ctx, SELL_BTN, `出售全部 [S]  +${value} 金币`, 'bold 16px "PingFang SC", sans-serif',
    value > 0 ? PALETTE.button : '#b9ac93', PALETTE.buttonText);
}

function drawToolsPanel(ctx, state) {
  ctx.fillStyle = PALETTE.panel;
  roundRectPath(ctx, 960, PANEL.y, 280, PANEL.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  roundRectPath(ctx, 960, PANEL.y, 280, PANEL.h, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 17px "PingFang SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('手里的工具', 972, PANEL.y + 24);

  // 浇水壶大图：一直拿在手里
  drawWateringCan(ctx, 1040, PANEL.y + 92, 1.5, -0.3);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 16px "PingFang SC", sans-serif';
  ctx.fillText('浇水壶', 1100, PANEL.y + 78);
  ctx.font = '13px "PingFang SC", sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('点苗床浇水，土壤保持', 1100, PANEL.y + 100);
  ctx.fillText('湿润作物才长得快。', 1100, PANEL.y + 120);

  ctx.fillStyle = PALETTE.ink;
  ctx.font = '15px "PingFang SC", sans-serif';
  ctx.fillText(state.tool === 'water' ? '● 正在用：浇水壶 [W]' : '○ 浇水壶 [W] —— 点我拿起', 972, PANEL.y + 136);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px "PingFang SC", sans-serif';
  ctx.fillText('播种点种子卡 · 收获点成熟作物', 972, PANEL.y + 156);
  drawButton(ctx, WATER_BTN,
    state.tool === 'water' ? '正在浇水 · 再点切到播种' : '拿起浇水壶 [W]',
    'bold 15px "PingFang SC", sans-serif',
    state.tool === 'water' ? '#4f8f7b' : PALETTE.button, PALETTE.buttonText);
}

/** 画满一帧。ui: { hoverBed, mouse:{x,y}|null, time, frozen } */
export function render(ctx, state, ui) {
  const t = ui.frozen ? 0 : ui.time;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // 远处小山与太阳（固定装饰，不抢苗床风头）
  ctx.fillStyle = '#a8c69f';
  ctx.beginPath();
  ctx.moveTo(0, 96); ctx.quadraticCurveTo(220, 60, 420, 92);
  ctx.quadraticCurveTo(700, 70, 900, 94); ctx.quadraticCurveTo(1120, 66, 1280, 92);
  ctx.lineTo(1280, 96); ctx.lineTo(0, 96);
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ellipse(ctx, 1180, 130, 26, 26);

  drawHeader(ctx, state);
  drawBeds(ctx, state, { ...ui, time: t });
  drawSeedPanel(ctx, state, ui);
  drawHarvestPanel(ctx, state);
  drawToolsPanel(ctx, state);

  // 底部消息
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '14px "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, VIEW.w / 2, 714);

  // 鼠标边的浇水壶（浇水模式下跟着手走）
  if (ui.mouse && state.tool === 'water') {
    drawWateringCan(ctx, ui.mouse.x + 26, ui.mouse.y + 8, 0.8, -0.5);
  }
}

export { pointInRect };
