'use strict';

// Modules are positioned relative to each original flagship. A guard of zero seals its core.
const bossDesigns=[
  { layers:[{label:'击破两台护航装甲',guard:0,parts:[[-75,24,100,'armor',0],[82,24,125,'armor',2.25]]}] },
  { layers:[
    {label:'拆除两侧稳翼炮',guard:0,parts:[[-105,22,106,'wing'],[105,22,106,'wing']]},
    {label:'击破腹部屏障发生器',guard:0,parts:[[0,47,190,'relay']]}
  ], support:'drone', cadence:2.45 },
  { layers:[
    {label:'清除外侧浮动护炮',guard:0,parts:[[-187,66,94,'gun'],[-117,95,98,'gun'],[117,95,98,'gun'],[187,66,94,'gun']]},
    {label:'摧毁舰艏炮组',guard:0,parts:[[-84,22,85,'gun'],[-42,41,77,'gun'],[0,54,95,'gun'],[42,41,77,'gun'],[84,22,85,'gun']]}
  ], support:'blade', cadence:3.7 },
  { layers:[{label:'核心可攻击 · 两翼可拆',guard:.74,parts:[[-102,44,154,'relay'],[102,44,154,'relay']]}] },
  { layers:[
    {label:'击破港城双翼',guard:0,parts:[[-112,21,155,'wing'],[112,21,155,'wing']]},
    {label:'翼根炮台已升起',guard:.80,parts:[[-64,52,102,'gun'],[64,52,102,'gun']]}
  ] },
  { layers:[{label:'击破遗迹四组蓄能器',guard:0,parts:[[-134,18,115,'relay'],[-63,47,130,'relay'],[63,47,130,'relay'],[134,18,115,'relay']]}] },
  { layers:[{label:'拆除热井输送臂',guard:.52,parts:[[-122,50,167,'wing'],[122,50,167,'wing']]}], support:'crawler', cadence:4.25 },
  { layers:[{label:'打开轨道锁环',guard:0,parts:[[-108,52,162,'armor'],[0,83,225,'relay'],[108,52,162,'armor']]}] }
];

function attachBossLayer(b) {
  const stage=b.design.layers[b.layer];
  b.guard=stage?.guard??1;
  const reserves=b.design.support==='crawler'&&b.layer===0?run.missedLogistics:0;
  const modules=stage?.parts.slice()??[];
  for(let i=0;i<reserves;i++) modules.push([i===0?-166:166,83,98,'gun']);
  b.parts=modules.map(([dx,dy,base,role,delay=0],i)=>{
    const hp=Math.round(base*run.difficulty.bossHealth*(run.players.length===2?1.43:1));
    return {dx,dy,x:b.x+dx,y:b.y+dy,hp,max:hp,role,radius:role==='armor'?29:role==='wing'?24:19,
      value:650,flash:0,readyAt:b.age+delay,countdown:1.15+i*.24,module:true};
  });
  const status=stage?.label??(run.index===missions.length-1?'核心已分离':'核心已暴露');
  ui.bossLabel.textContent=run.mission.boss+' · '+status;
  ui.bossHud.classList.toggle('guarded',b.guard===0);
}

function activeBossParts(b) {
  return b.parts.filter(part=>part.hp>0&&b.age>=part.readyAt&&part.y>=25);
}

function updateBossModules(b,dt) {
  if(b.parts.length&&b.parts.every(part=>part.hp<=0)) {
    b.layer++;
    attachBossLayer(b);
    b.flash=.16;run.shake=8;
    tone(110,440,.23,'triangle',.06);
  }
  for(const part of b.parts) {
    part.x=clamp(b.x+part.dx,31,W-31);
    part.y=b.y+part.dy;
    part.flash=Math.max(0,part.flash-dt);
  }
  for(const part of activeBossParts(b)) {
    part.countdown-=dt;
    if(part.countdown>0 || b.attack) continue;
    const frequency=(part.role==='relay'?3.35:2.85)*run.difficulty.fireInterval/(run.loop===2?1.17:1);
    part.countdown=frequency;
    const a=aim(part.x,part.y);
    part.aim=a;
    if(part.role==='relay') circle(part.x,part.y,a,6,134+run.index*5,'#ffc891');
    else fan(part.x,part.y,a,part.role==='wing'?2:3,.24,144+run.index*6,'#ffa67f');
  }
  const {support,cadence}=b.design;
  if(!support||b.age<b.supportAt) return;
  b.supportAt=b.age+cadence*run.difficulty.fireInterval;
  if(run.enemies.length>=8) return;
  const side=b.supportSide;
  b.supportSide*=-1;
  let x=b.x+side*58,y=b.y+47,move='chase';
  if(support==='blade') { x=side<0?22:W-22;y=130;move=side<0?'right':'left'; }
  if(support==='crawler') { x=clamp(b.x+side*105,74,W-74);move='pipe'; }
  launchEnemy({type:support,x,y,move,time:run.time});
}

