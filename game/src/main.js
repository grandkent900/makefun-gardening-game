// 启动：读 ?shot= 摆定格场景（没有就开新局），
// 每帧重画一遍；出错时把错误写进 #errlog，方便无头检查。
import { createInitialState } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { presetState } from './shots.js';

const errlog = document.getElementById('errlog');
window.addEventListener('error', (event) => {
  errlog.textContent += `ERROR: ${event.message}\n`;
});
window.addEventListener('unhandledrejection', (event) => {
  errlog.textContent += `REJECTION: ${event.reason}\n`;
});

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = shot ? presetState(shot) : createInitialState();
const ui = { hoverBed: -1, mouse: null, time: 0, frozen: Boolean(shot) };

attachInput(canvas, state, ui, () => { /* 状态已变，下一帧即重画 */ });

// 调试口：自动化检查用，不影响游戏。
window.__sunnyPlot = { state, ui, canvas };

function frame(now) {
  ui.time = now / 1000;
  render(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
