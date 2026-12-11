# 苍穹截击 · SKYBREAK

用 Chrome、Edge 或 Firefox 打开 [游戏入口](dist/index.html)。游戏可离线运行，移动时请保留整个 `dist` 文件夹。

## 操作

| 玩家 | 移动 | 射击 | 精细移动 | 投弹 |
| --- | --- | --- | --- | --- |
| 单人 | 方向键或 W A S D | 空格 | Shift | X |
| 双人 1P | W A S D | 空格 | 左 Shift | X |
| 双人 2P | 方向键 | Enter 或小键盘 0 | 右 Shift | 右 Ctrl 或小键盘 1 |

Esc 暂停，M 切换音效，N 切换背景音乐。原创配乐由浏览器实时合成，首领接近时切换曲目。单人也可用鼠标或触屏拖动战机并射击。触屏点右下角的「炸弹」投弹。

双人共用得分，各有机体、武器和炸弹。坠毁后可以由队友继续战斗，进入下一关时重新出击。单人和双人分别保存进度，共享关卡解锁。

## 难度

标题页可以为新战役和关卡练习选择简单、标准、困难三档。单人和双人均适用，继续战役时会沿用存档选择。

| 难度 | 敌弹与敌机 |
| --- | --- |
| 简单 | 能开火的杂兵至少打完一轮，首领至少打完三轮常规弹幕 |
| 标准 | 能开火的杂兵至少打完两轮，首领至少打完五轮常规弹幕 |
| 困难 | 能开火的杂兵至少打完三轮，首领至少打完七轮常规弹幕 |

耐久装甲保住开火所需的血量。敌兵每完成一轮射击会失去一层耐久装甲，三连点射全部打完才算一轮。首领血条旁会显示弹幕轮数，激光柱和弹雷另外计算。

## 武器和炸弹

击破横穿战场的补给直升机可取得道具。主炮箱每 4 秒在红、蓝、紫三色之间轮换，导弹箱独立在黄、绿之间轮换。拾取同种武器升一级，换种后从 2 级开始。首次拾取导弹时从 1 级开始。战机受击会损失一级主炮火力。

武器箱、炸弹和维修补给会沿斜线漂移，遇到屏幕边缘会反弹。补给临近消失时会闪烁。

| 道具 | 等级 | 效果 |
| --- | --- | --- |
| 红色火神炮 | 8 | 从双直射逐步扩展为 3、5、7、9 向散射 |
| 蓝色激光 | 8 | 随等级加粗，直线贯穿，适合集中打首领部件 |
| 紫色追踪电弧 | 8 | 拐弯锁定敌机，升级后提升追踪距离和火力，可与绿色 H 同时发射 |
| 黄色 M | 4 | 自动随主炮发射慢速直线导弹，命中有小范围爆炸 |
| 绿色 H | 4 | 自动随主炮发射低伤害追踪导弹，适合清理侧翼 |
| P 全功率 | — | 把已装备的主炮和导弹升满，已全满时加 10,000 分 |
| B 炸弹 | — | 炸弹库存 +1，每架战机出击或重新入场时有 3 枚 |
| 勋章 | — | 过关按本关勋章数 × 剩余炸弹 × 1,000 计分，双人各算各的再相加 |

主炮满级会展开机翼装甲。炸弹向前投掷，约 0.64 秒后在标示落点爆炸。圆形区域的直径为画面宽度的三分之二。

## 八关战役

翡翠海峡 → 赤铜峡谷 → 午夜钻井 → 极昼冻原 → 霓虹港城 → 遗迹河谷 → 黑曜火口 → 近地轨道。

八关常规飞行时间合计 13 分 15 秒，首领战和重试另外计时。击破最终首领得 1,000,000 分，首周目通关后可进入敌机和敌弹更快的二周目。每关结束后保存下一关的开局状态，单人和双人可各自续玩。

| 航线 | 需要留意的敌人和首领部件 |
| --- | --- |
| 翡翠海峡 | V 字战斗机、地面装甲编队与先后出现的两台护航装甲 |
| 赤铜峡谷 | 装甲列车、撞击无人机、稳翼炮和屏障发生器 |
| 午夜钻井 | 海上炮台、两侧援军，先清外侧护炮，再拆舰艏五门炮 |
| 极昼冻原 | 破坏冰面货柜回收勋章，可直打核心或先拆侧面模块 |
| 霓虹港城 | 坦克编队，击破双翼后升起翼根炮台，首领会锁定玩家 |
| 遗迹河谷 | 首尾的不可破坏落石、分列的四组蓄能器 |
| 黑曜火口 | 管道爬行炮与隐蔽炮台，漏掉运炮装甲车会给首领增加炮位 |
| 近地轨道 | 狙击坦克与交叉光柱，拆掉轨道锁环后核心分离加速 |

部分首领仍会发射横扫、锁定和交叉光柱。虚线标出即将开火的位置。

## 文件

- `dist/campaign.js` 配置航线、敌机编队和首领参数。
- `dist/encounters.js` 配置首领部件、护甲切换和增援。
- `dist/game.js` 负责操控、战斗、战役进度和音效。
- `dist/music.js` 合成标题、航线和首领战配乐。
- `dist/renderer.js` 绘制实时投影的战机模型、阴影、视差云层和爆炸。
- [地形图集](dist/assets/terrain-atlas.png) 由内置 ImageGen 生成。提示词指定 4 列 2 行的八格图集，画面为俯视写实三维地形，依次呈现热带海峡、沙漠峡谷、海上钻井、雪山、夜城、雨林遗迹、火山和轨道设施，不带战机、文字与界面。

### ImageGen 原始提示词

> Game art atlas for an original premium vertical arcade shoot-em-up, no text/UI/aircraft. A landscape image divided into a precise 4 columns by 2 rows equally sized edge-to-edge rectangular panels, no gaps or framing or gutters. Every panel is a distinct top-down orthographic aerial environment with realistic 3D terrain and subtle volumetric lighting, textured large-scale topography, consistent scale and relatively low contrast so bright arcade bullets read clearly. Row 1 left to right: tropical teal fjord and limestone islands, amber desert canyons, midnight blue offshore oil installations, snowy blue mountain valleys. Row 2 left to right: magenta industrial megacity at night, green jungle river and lost ruins, volcanic black rock and ember fissures, navy orbital facility above a dark planet. Compose each cell as a bird's-eye continuous background, no horizon, no sky, no typography, no standalone object looming out. Complete all eight different zones. Cinematic matte painting with ray-traced render details. The dividing boundaries must be aligned exactly at x=25/50/75 percent and y=50 percent, because the game will crop this image into a texture atlas.
