# 阳光小园 · Sunny Plot

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/grandkent900/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/grandkent900/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

一座 8 块苗床的小菜园：播种、浇水、等它长大、收获、卖钱，再买更多种子。
6 种作物各有成熟天数和最爱的季节 —— 当季种长得快（1.5 倍）、卖得贵（1.5 倍），
冬天所有作物都长得慢。土壤湿度跨天保留，渴了的作物那天不会长。
每天结束时结算生长，季节每 5 天一换，一年 20 天。

## 怎么玩

- **播种**：点种子卡（或按 `1–6`），再点一块空苗床。
- **浇水**：按 `W` 拿起浇水壶，点苗床浇透；湿土作物才长。
- **收获**：成熟的作物直接点一下，收进收获篮。
- **卖钱**：按 `S` 或点“出售全部”，当季作物 1.5 倍价。
- **过一天**：点“结束今天”或按回车，作物长一格、土壤变干一天。
- 没种子时点种子卡可以直接买一包。

## 运行

纯静态文件，无构建、零网络请求，Canvas 2D 手写：

```sh
node serve.ts        # 打开 http://localhost:8080
```

定格场景（截图用，真实跑游戏规则、只摆好状态）：`?shot=cover|play|harvest|season`。

## 交件

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # 把 game/ 与 screenshots/ 拷到 /output 并写 dossier.json
```

源码按单一职责拆在 `game/src/`：`config.js` 布局常量、`crops.js` 作物图鉴、
`state.js` 规则（播种/浇水/过夜/收获/买卖）、`render.js` 全部画面、
`input.js` 鼠标键盘、`shots.js` 定格场景、`main.js` 启动。
