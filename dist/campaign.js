'use strict';

const missions = [
  { name:'翡翠海峡', boss:'海峡巡航舰', length:85, hp:840, water:'#134840', ground:'#4b724b', light:'#a4c782', flare:'#8df5bd', terrain:'islands', waves:['chevron','sweep','convoy','cross','wing','battery','sweep','convoy','wing'], pattern:'fan', specials:['mines'] },
  { name:'赤铜峡谷', boss:'熔砂掠翼', length:92, hp:970, water:'#45302a', ground:'#8e5939', light:'#d29b63', flare:'#ffc676', terrain:'canyon', waves:['cross','chevron','battery','sweep','wing','cross','convoy','battery','wing'], pattern:'sweep', specials:['sweepBeam'] },
  { name:'午夜钻井', boss:'深海炮台', length:95, hp:1100, water:'#172d47', ground:'#465d70', light:'#86b4be', flare:'#71c9ff', terrain:'rigs', waves:['convoy','wing','battery','cross','chevron','battery','sweep','cross','wing'], pattern:'ring', specials:['laneBeam'] },
  { name:'极昼冻原', boss:'霜层巨像', length:98, hp:1210, water:'#334f66', ground:'#788b9a', light:'#c9e2dd', flare:'#b4eaff', terrain:'ice', waves:['sweep','chevron','cross','wing','convoy','wing','sweep','battery','cross','wing'], pattern:'split', specials:['mines'] },
  { name:'霓虹港城', boss:'霓虹拦截网', length:101, hp:1340, water:'#23213b', ground:'#563454', light:'#ac6e8e', flare:'#ff9dc9', terrain:'city', waves:['battery','cross','wing','sweep','cross','convoy','battery','wing','cross','convoy'], pattern:'spiral', specials:['aimedBeam'] },
  { name:'遗迹河谷', boss:'雨林守门机', length:104, hp:1450, water:'#233e2c', ground:'#496046', light:'#adbd6a', flare:'#c4ed6d', terrain:'ruins', waves:['chevron','battery','sweep','wing','convoy','cross','battery','convoy','wing','cross'], pattern:'orbit', specials:['mines'] },
  { name:'黑曜火口', boss:'地幔粉碎机', length:108, hp:1570, water:'#33232a', ground:'#574145', light:'#dc7c4f', flare:'#ff9d69', terrain:'lava', waves:['wing','cross','battery','convoy','sweep','wing','battery','cross','convoy','wing'], pattern:'burst', specials:['sweepBeam','mines'] },
  { name:'近地轨道', boss:'天穹中枢', length:112, hp:1740, water:'#131b36', ground:'#394a6c', light:'#8d9fca', flare:'#b6abff', terrain:'orbit', waves:['convoy','sweep','cross','wing','battery','chevron','cross','battery','wing','convoy','battery'], pattern:'final', specials:['crossBeam','aimedBeam'] }
];

const fleet = {
  dart:    { hp:24, speed:101, radius:17, value:140, size:.58, color:'#cf7c51', gun:2.8 },
  blade:   { hp:40, speed:83, radius:19, value:220, size:.72, color:'#b391b8', gun:2.65 },
  gunship: { hp:88, speed:51, radius:26, value:520, size:1.06, color:'#b58854', gun:2.15 },
  carrier: { hp:128, speed:51, radius:28, value:680, size:1.15, color:'#a58558', gun:2.3 },
  turret:  { hp:66, speed:47, radius:19, value:360, size:.73, color:'#aa8572', gun:2.65, ground:true },
  tank:    { hp:105,speed:47, radius:23, value:550, size:.86, color:'#ad9471', gun:2.8, ground:true },
  rotor:   { hp:78, speed:64, radius:22, value:540, size:.77, color:'#ba7881', gun:2.45 },
  supply:  { hp:61, speed:111,radius:24, value:420, size:.82, color:'#eca667', gun:Infinity },
  crawler: { hp:91, speed:47, radius:21, value:500, size:.80, color:'#88bcb4', gun:1.95, ground:true },
  railcar: { hp:128,speed:47, radius:24, value:660, size:1.04, color:'#82939a', gun:2.9, ground:true },
  cache:   { hp:42, speed:47, radius:20, value:120, size:.70, color:'#b8a47b', gun:Infinity, ground:true },
  sniper:  { hp:88, speed:47, radius:20, value:575, size:.90, color:'#829ebb', gun:3.5, ground:true },
  drone:   { hp:27, speed:125,radius:13, value:190, size:.54, color:'#b98ece', gun:Infinity },
  debris:  { hp:1,  speed:132,radius:25, value:0,   size:.88, color:'#9a8580', gun:Infinity, indestructible:true }
};

const difficulties = {
  low:    {label:'简单',bulletSpeed:.80,fireInterval:1.26,enemyHealth:.82,bossHealth:.80,enemyVolleys:1,bossVolleys:3},
  normal: {label:'标准',bulletSpeed:1,fireInterval:1,enemyHealth:1.28,bossHealth:1.18,enemyVolleys:2,bossVolleys:5},
  high:   {label:'困难',bulletSpeed:1.22,fireInterval:.80,enemyHealth:1.60,bossHealth:1.48,enemyVolleys:3,bossVolleys:7}
};

function difficultyKey(value) { return Object.hasOwn(difficulties,value)?value:'normal'; }

const weapons = {
  spread: {name:'散射火神炮',glyph:'红',color:'#ff746c',interval:.112,frequency:215},
  laser:  {name:'贯穿激光',glyph:'蓝',color:'#77d8ff',interval:.144,frequency:430},
  plasma: {name:'追踪电弧',glyph:'紫',color:'#df9cff',interval:.145,frequency:340}
};
const missiles={
  nuclear:{name:'核导弹',glyph:'M',color:'#ffd56d',interval:.62},
  homing:{name:'追踪导弹',glyph:'H',color:'#9df178',interval:.54}
};
const mainMax=8, missileMax=4, startingBombs=3, bombLimit=99;
const supplyCycles={primary:Object.keys(weapons),secondary:Object.keys(missiles)};
const colorPeriod=4;
const supplyLifetime=20;
const bossBeamReach=1300;

function crateWeapon(item) {
  const cycle=supplyCycles[item.kind];
  return cycle[(Math.floor(item.age/colorPeriod)+item.colorStart)%cycle.length];
}

function bossBeamAngle(beam,attack) {
  const progress=clamp((attack.age-attack.warning)/attack.duration,0,1);
  return mix(beam.from,beam.to,progress);
}

function createSchedule(mission, coop=false) {
  const queue = [];
  const index=missions.indexOf(mission);
  const add = (time,type,x,move,drop,y) => queue.push({time,type,x,move,drop,y});
  mission.waves.forEach((wave, i) => {
    const start = 3 + i * (mission.length - 9) / mission.waves.length;
    const side = i % 2 ? -1 : 1;
    switch (wave) {
      case 'chevron':
        for (let k = 0; k < 5; k++) add(start + Math.abs(k - 2)*.37,'dart',310 + (k - 2)*66,'straight');
        add(start + 5.6, 'blade',310,'weave');
        break;
      case 'sweep':
        for (let k = 0; k < 8; k++) add(start + k*.48,'blade',310 - side * (205 - k*17),side > 0 ? 'right':'left');
        add(start + 6, 'turret',310 + side*155,'ground');
        break;
      case 'convoy':
        for (let k=0;k<3;k++) add(start+k*.71,'tank',310+side*(116-k*54),i%2?'ground':'road','medal');
        for (let k = 0; k < 5; k++) add(start + 1 + k*.55,'dart',310 - side*(50 + k*29),'straight');
        break;
      case 'cross':
        for (let k = 0; k < 4; k++) {
          add(start + k*.65,'blade',82 + k*28,'right');
          add(start + .4 + k*.65,'dart',538 - k*28,'left');
        }
        break;
      case 'wing':
        add(start,'rotor',side>0?-38:658,'hover',undefined,129);
        add(start+2.1,'gunship',310,'anchor');
        for (let k = 0; k < 6; k++) add(start + 2 + (k%3)*.65,'dart',k < 3 ? 72 + k*43 : 548 - (k-3)*43,'weave');
        break;
      case 'battery':
        [100,250,370,520].forEach((x,k) => add(start + k*.75,index===6&&k%2===0?'crawler':'turret',x,index===6&&k%2===0?'pipe':'ground',k%2===0?'medal':undefined));
        [170,310,450].forEach((x,k) => add(start + 4.6 + k*.3,'blade',x,'weave'));
        break;
    }
    const supply=[0,3,5,8].includes(i)?'primary':[1,4,7].includes(i)?'secondary':
      i===2?'bomb':i===6?(index%3===1?'max':'repair'):'medal';
    add(start+3.4,'supply',side>0?-42:662,'traverse',supply,138+(i%3)*48);
    if(coop && [1,4,7].includes(i)) add(start+5.8,'supply',side>0?662:-42,'traverse',i===4?'secondary':'primary',228);
    if(index===1&&[2,6].includes(i)) for(let car=0;car<3;car++) add(start+car*.51,'railcar',-58,'rail','medal',155+car*12);
    if(index===2&&i%3===1) for(const x of [100,310,520]) add(start+1,'turret',x,'ground','medal');
    if(index===3&&i%2===0) for(const x of [135,310,487]) add(start+2,'cache',x,'ground','medal');
    if(index===4&&i%3===0) for(let k=0;k<3;k++) add(start+.65*k,'tank',160+k*144,'road','medal');
    if(index===5&&[0,1,8,9].includes(i)) for(let k=0;k<3;k++) add(start+k*.85,'debris',76+((i*123+k*189)%470),'straight');
    if(index===6&&[2,5].includes(i)) add(start+4.9,'tank',side>0?132:488,'logistics','medal');
    if(index===6&&i%3===0) add(start+3.2,'turret',side>0?152:468,'reveal','medal',78);
    if(index===7&&i%2===0) add(start+.85,'sniper',side>0?122:498,'ground','medal',74);
  });
  return queue.sort((a,b) => a.time-b.time);
}

