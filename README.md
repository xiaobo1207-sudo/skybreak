# 苍穹截击 · SKYBREAK

《苍穹截击》是一款支持单人和双人同屏的竖版飞行射击游戏，包含八关战役和三档难度。

Skybreak is a vertical scrolling shoot ’em up with solo play, local two-player co-op, an eight-stage campaign, and three difficulty settings.

## 开始游戏 / Getting started

下载并解压项目后，用 Chrome、Edge 或 Firefox 打开 [游戏入口](dist/index.html)。游戏可离线运行，移动时请保留整个 `dist` 文件夹。

Download and extract the project, then open the [game entry point](dist/index.html) in Chrome, Edge, or Firefox. The game runs offline. Keep the entire `dist` folder together if you move it.

## 操作 / Controls

| 玩家 / Player | 移动 / Move | 射击 / Fire | 精细移动 / Focus | 投弹 / Bomb |
| --- | --- | --- | --- | --- |
| 单人 / Solo | 方向键或 W A S D / Arrow keys or WASD | 空格 / Space | Shift | X |
| 双人 1P / Co-op P1 | W A S D | 空格 / Space | 左 Shift / Left Shift | X |
| 双人 2P / Co-op P2 | 方向键 / Arrow keys | Enter 或小键盘 0 / Enter or Numpad 0 | 右 Shift / Right Shift | 右 Ctrl 或小键盘 1 / Right Ctrl or Numpad 1 |

Esc 暂停，M 切换音效，N 切换背景音乐。原创配乐由浏览器实时合成，首领接近时切换曲目。单人也可用鼠标或触屏拖动战机并射击。触屏点右下角的「炸弹」投弹。

Press Esc to pause, M to toggle sound effects, and N to toggle music. The browser synthesizes the original soundtrack in real time and changes tracks when a boss approaches. In solo mode, you can also drag your fighter with a mouse or touch to move and fire. On touchscreens, tap the bomb button in the lower-right corner.

双人共用得分，各有机体、武器和炸弹。坠毁后可以由队友继续战斗，进入下一关时重新出击。单人和双人分别保存进度，共享关卡解锁。

Co-op players share a score and have separate fighters, weapons, and bombs. If one player goes down, the other can keep fighting, and the downed player returns at the start of the next stage. Solo and co-op use separate saves and share stage unlocks.

## 难度 / Difficulty

标题页可以为新战役和关卡练习选择简单、标准、困难三档。单人和双人均适用，继续战役时会沿用存档选择。

Choose Easy, Normal, or Hard from the title screen for a new campaign or stage practice. All three are available in solo and co-op. Resuming a campaign restores the difficulty saved for that run.

| 难度 / Difficulty | 敌弹与敌机 / Enemy fire |
| --- | --- |
| 简单 / Easy | 能开火的杂兵至少打完一轮，首领至少打完三轮常规弹幕。<br>Regular enemies that can fire complete at least one volley. Bosses complete at least three standard barrage cycles. |
| 标准 / Normal | 能开火的杂兵至少打完两轮，首领至少打完五轮常规弹幕。<br>Regular enemies complete at least two volleys. Bosses complete at least five standard barrage cycles. |
| 困难 / Hard | 能开火的杂兵至少打完三轮，首领至少打完七轮常规弹幕。<br>Regular enemies complete at least three volleys. Bosses complete at least seven standard barrage cycles. |

耐久装甲保住开火所需的血量。敌兵每完成一轮射击会失去一层耐久装甲，三连点射全部打完才算一轮。首领血条旁会显示弹幕轮数，激光柱和弹雷另外计算。

Armor keeps enemies alive long enough to fire. Regular enemies lose one layer of armor per completed volley. A three-shot burst counts as one volley once all three shots are fired. The boss health bar shows the barrage count. Laser beams and mines are tracked separately.

## 武器和炸弹 / Weapons and bombs

击破横穿战场的补给直升机可取得道具。主炮箱每 4 秒在红、蓝、紫三色之间轮换，导弹箱独立在黄、绿之间轮换。拾取同种武器升一级，换种后从 2 级开始。首次拾取导弹时从 1 级开始。战机受击会损失一级主炮火力。

Shoot down supply helicopters crossing the battlefield to collect pickups. Main gun crates cycle through red, blue, and purple every four seconds. Missile crates cycle independently between yellow and green. Picking up a weapon you already have raises it by one level. Switching types starts the new weapon at level 2. Your first missile pickup starts at level 1. Taking a hit costs one main gun level.

武器箱、炸弹和维修补给会沿斜线漂移，遇到屏幕边缘会反弹。补给临近消失时会闪烁。

Weapon crates, bombs, and repair pickups drift diagonally and bounce off screen edges. Pickups flash before they disappear.

| 道具 / Pickup | 最高等级 / Max level | 效果 / Effect |
| --- | --- | --- |
| 红色火神炮 / Red Vulcan | 8 | 从双直射逐步扩展为 3、5、7、9 向散射。<br>Starts with two straight shots and widens into 3-, 5-, 7-, and 9-way spreads. |
| 蓝色激光 / Blue Laser | 8 | 随等级加粗，直线贯穿，适合集中打首领部件。<br>A straight piercing beam that widens with each level, useful for focusing on boss parts. |
| 紫色追踪电弧 / Purple Homing Arc | 8 | 拐弯锁定敌机，升级后提升追踪距离和火力，可与绿色 H 同时发射。<br>Curves toward enemy aircraft. Upgrades increase its homing range and firepower. It can fire alongside green H missiles. |
| 黄色 M / Yellow M | 4 | 自动随主炮发射慢速直线导弹，命中有小范围爆炸。<br>Automatically launches slow, straight missiles alongside the main gun. Each hit causes a small explosion. |
| 绿色 H / Green H | 4 | 自动随主炮发射低伤害追踪导弹，适合清理侧翼。<br>Automatically launches low-damage homing missiles alongside the main gun, useful for clearing the flanks. |
| P 全功率 / P Full Power | — | 把已装备的主炮和导弹升满，已全满时加 10,000 分。<br>Maxes out the equipped main gun and missiles. Awards 10,000 points if both are already maxed. |
| B 炸弹 / B Bomb | — | 炸弹库存 +1，每架战机出击或重新入场时有 3 枚。<br>Adds one bomb. Each fighter starts or re-enters with three bombs. |
| 勋章 / Medal | — | 过关按本关勋章数 × 剩余炸弹 × 1,000 计分，双人各算各的再相加。<br>Stage bonus = medals collected that stage × bombs remaining × 1,000. In co-op, calculate each player's bonus and add them together. |

主炮满级会展开机翼装甲。炸弹向前投掷，约 0.64 秒后在标示落点爆炸。圆形区域的直径为画面宽度的三分之二。

The fighter deploys wing armor when its main gun reaches maximum level. Bombs travel forward and detonate at the marked spot after about 0.64 seconds. The circular blast is two-thirds as wide as the screen.

## 八关战役 / Eight-stage campaign

翡翠海峡 → 赤铜峡谷 → 午夜钻井 → 极昼冻原 → 霓虹港城 → 遗迹河谷 → 黑曜火口 → 近地轨道。

Jade Strait → Copper Canyon → Midnight Rigs → Polar-Day Tundra → Neon Harbor → Ruins Valley → Obsidian Crater → Low Earth Orbit.

八关常规飞行时间合计 13 分 15 秒，首领战和重试另外计时。击破最终首领得 1,000,000 分，首周目通关后可进入敌机和敌弹更快的二周目。每关结束后保存下一关的开局状态，单人和双人可各自续玩。

The eight stages have a combined flight time of 13 minutes and 15 seconds, plus boss fights and retries. Defeating the final boss awards 1,000,000 points. Clearing the first loop unlocks a second loop with faster enemies and bullets. Each stage clear saves the starting state for the next stage. Solo and co-op can be resumed independently.

| 航线 / Stage | 需要留意的敌人和首领部件 / Enemies and boss parts to watch |
| --- | --- |
| 翡翠海峡 / Jade Strait | V 字战斗机、地面装甲编队与先后出现的两台护航装甲。<br>Fighters in V formation, armored ground formations, and two armored escorts that appear in succession. |
| 赤铜峡谷 / Copper Canyon | 装甲列车、撞击无人机、稳翼炮和屏障发生器。<br>Armored trains, ramming drones, stabilizer guns, and shield generators. |
| 午夜钻井 / Midnight Rigs | 海上炮台、两侧援军，先清外侧护炮，再拆舰艏五门炮。<br>Offshore turrets and reinforcements from both flanks. Clear the outer escort guns first, then destroy the five bow guns. |
| 极昼冻原 / Polar-Day Tundra | 破坏冰面货柜回收勋章，可直打核心或先拆侧面模块。<br>Break cargo containers on the ice for medals. Attack the core directly or take out the side modules first. |
| 霓虹港城 / Neon Harbor | 坦克编队，击破双翼后升起翼根炮台，首领会锁定玩家。<br>Watch for tank formations and a boss that locks on to players. Destroy both wings and the wing-root turrets rise. |
| 遗迹河谷 / Ruins Valley | 首尾的不可破坏落石、分列的四组蓄能器。<br>Indestructible falling rocks at the beginning and end, plus four separate capacitor banks. |
| 黑曜火口 / Obsidian Crater | 管道爬行炮与隐蔽炮台，漏掉运炮装甲车会给首领增加炮位。<br>Pipe-crawling guns and concealed turrets. Armored gun carriers that get through add gun positions to the boss. |
| 近地轨道 / Low Earth Orbit | 狙击坦克与交叉光柱，拆掉轨道锁环后核心分离加速。<br>Sniper tanks and crossing laser beams. Destroy the orbital locking ring and the core breaks away and speeds up. |

部分首领仍会发射横扫、锁定和交叉光柱。虚线标出即将开火的位置。

Some bosses also fire sweeping, aimed, or crossing beams. Dashed lines show where the beams are about to fire.

## 文件 / Project files

| 文件 / File | 用途 / Purpose |
| --- | --- |
| `dist/campaign.js` | 配置航线、敌机编队和首领参数。<br>Defines stages, enemy formations, and boss parameters. |
| `dist/encounters.js` | 配置首领部件、护甲切换和增援。<br>Defines boss parts, armor changes, and reinforcements. |
| `dist/game.js` | 负责操控、战斗、战役进度和音效。<br>Handles controls, combat, campaign progress, and sound effects. |
| `dist/music.js` | 合成标题、航线和首领战配乐。<br>Synthesizes the title, stage, and boss music. |
| `dist/renderer.js` | 绘制实时投影的战机模型、阴影、视差云层和爆炸。<br>Renders fighter models with real-time projection, shadows, parallax clouds, and explosions. |

[地形图集](dist/assets/terrain-atlas.png) 由内置 ImageGen 生成。提示词指定 4 列 2 行的八格图集，画面为俯视写实三维地形，依次呈现热带海峡、沙漠峡谷、海上钻井、雪山、夜城、雨林遗迹、火山和轨道设施，不带战机、文字与界面。

The [terrain atlas](dist/assets/terrain-atlas.png) was generated with ImageGen. Its four columns and two rows contain realistic top-down 3D terrain for a tropical strait, desert canyons, offshore oil rigs, snowy mountains, a city at night, jungle ruins, a volcano, and an orbital facility. Each tile contains only scenery.

### ImageGen 提示词 / ImageGen prompt

**中文译文**

> 为原创竖版街机射击游戏制作一张高质量美术图集，画面不含文字、界面或战机。横向图像精确分为 4 列 2 行的等大矩形，各格边缘相接，不留空隙、边框或分隔带。每格都是独立的正交俯视场景，有写实三维地形、柔和的体积光和大尺度地貌纹理。各格比例一致，对比度较低，便于看清明亮的街机弹幕。第一行从左到右为青绿色热带峡湾与石灰岩岛屿、琥珀色沙漠峡谷、午夜蓝海上石油设施、雪蓝色山谷。第二行从左到右为洋红色工业巨城、绿色丛林河流与失落遗迹、黑色火山岩与余烬裂缝、黑暗行星上方的深蓝色轨道设施。每格都是连贯的鸟瞰背景，不出现地平线、天空、文字或突兀的独立物体。完整绘制八种地貌，采用电影级数字绘景和光线追踪细节。分界必须精确位于宽度的 25%、50%、75% 及高度的 50%，以便游戏裁切成纹理图集。

**English original**

> Game art atlas for an original premium vertical arcade shoot-em-up, no text/UI/aircraft. A landscape image divided into a precise 4 columns by 2 rows equally sized edge-to-edge rectangular panels, no gaps or framing or gutters. Every panel is a distinct top-down orthographic aerial environment with realistic 3D terrain and subtle volumetric lighting, textured large-scale topography, consistent scale and relatively low contrast so bright arcade bullets read clearly. Row 1 left to right: tropical teal fjord and limestone islands, amber desert canyons, midnight blue offshore oil installations, snowy blue mountain valleys. Row 2 left to right: magenta industrial megacity at night, green jungle river and lost ruins, volcanic black rock and ember fissures, navy orbital facility above a dark planet. Compose each cell as a bird's-eye continuous background, no horizon, no sky, no typography, no standalone object looming out. Complete all eight different zones. Cinematic matte painting with ray-traced render details. The dividing boundaries must be aligned exactly at x=25/50/75 percent and y=50 percent, because the game will crop this image into a texture atlas.
