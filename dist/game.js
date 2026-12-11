'use strict';

const ui = Object.fromEntries([...document.querySelectorAll('[id]')].map(el=>[el.id,el]));
const layout=document.querySelector('.layout');
const flight=document.querySelector('.flight');
const difficultyOptions=ui.difficulty.querySelectorAll('input[name="difficulty"]');
const saveKey='skybreak.v1';
const hostileLimit=800;
const inputs=new Set();
const soloControls={up:['KeyW','ArrowUp'],down:['KeyS','ArrowDown'],left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],fire:['Space'],bomb:['KeyX'],focus:['ShiftLeft','ShiftRight']};
const duoControls=[
  {up:['KeyW'],down:['KeyS'],left:['KeyA'],right:['KeyD'],fire:['Space'],bomb:['KeyX'],focus:['ShiftLeft']},
  {up:['ArrowUp'],down:['ArrowDown'],left:['ArrowLeft'],right:['ArrowRight'],fire:['Enter','Numpad0'],bomb:['ControlRight','Numpad1'],focus:['ShiftRight']}
];
const playingKeys=new Set([...Object.values(soloControls).flat(),...Object.values(duoControls[1]).flat()]);
const held=keys=>keys.some(key=>inputs.has(key));
const pad=(n,size=2)=>String(n).padStart(size,'0');
const isStage=n=>Number.isInteger(n)&&n>=0&&n<missions.length;
const coarsePointer=matchMedia('(pointer:coarse)');
let records=readRecords();
let run=null, selected=0, mode='menu', practice=false;
let menuTime=0, lastFrame=0, pointer=null, action=null;
let audioContext, sound=records.sound!==false, musicOn=records.music!==false;
const soundtrack=createSoundtrack();

function readRecords() {
  try {
    const stored=JSON.parse(localStorage.getItem(saveKey)) || {};
    const unlocked=isStage(stored.unlocked)?stored.unlocked:0;
    const saved=stored.checkpoint;
    const checkpoint=saved && isStage(saved.stage) && saved.stage<=unlocked ? saved : null;
    const duo=stored.duoCheckpoint;
    const duoCheckpoint=duo && isStage(duo.stage) && duo.stage<=unlocked && Array.isArray(duo.pilots) && duo.pilots.length===2 ? duo : null;
    return { unlocked, checkpoint, duoCheckpoint, difficulty:difficultyKey(stored.difficulty),
      best:Math.max(0,Number(stored.best)||0), sound:stored.sound, music:stored.music };
  } catch { return {unlocked:0,checkpoint:null,duoCheckpoint:null,best:0,difficulty:'normal'}; }
}

function saveRecords() {
  try { localStorage.setItem(saveKey,JSON.stringify(records)); } catch {}
}

function enableAudio() {
  try {
    const AudioEngine=window.AudioContext || window.webkitAudioContext;
    if (!audioContext && AudioEngine) audioContext=new AudioEngine();
    if (audioContext?.state==='suspended') audioContext.resume().catch(()=>{});
  } catch {}
}

function tone(from,to,length,type='sine',volume=.036) {
  if(!sound || audioContext?.state!=='running') return;
  const time=audioContext.currentTime;
  const oscillator=audioContext.createOscillator();
  const gain=audioContext.createGain();
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.type=type;
  oscillator.frequency.setValueAtTime(from,time);
  oscillator.frequency.exponentialRampToValueAtTime(to,time+length);
  gain.gain.setValueAtTime(volume,time);
  gain.gain.exponentialRampToValueAtTime(.001,time+length);
  oscillator.start(time);
  oscillator.stop(time+length);
}

function updateSound() {
  ui.mute.querySelector('b').textContent=sound?'开':'关';
  ui.mute.setAttribute('aria-pressed',String(sound));
  ui.music.querySelector('b').textContent=musicOn?'开':'关';
  ui.music.setAttribute('aria-pressed',String(musicOn));
}

function updateMusic() {
  let part=null;
  if(musicOn && mode==='menu') part='title';
  if(musicOn && mode==='playing' && !run.clearDelay) part=run.boss || run.bossArrival>0?'boss':'flight';
  soundtrack.update(audioContext,part,run?.index);
}

function selectStage(index) {
  selected=index;
  ui.mission.textContent=pad(index+1)+' / '+pad(missions.length);
  ui.region.textContent=missions[index].name;
  if (mode==='menu') refreshMenu();
  else for (const [routeIndex,button] of Array.from(ui.routeList.children).entries()) {
    button.setAttribute('aria-current',String(routeIndex===index));
  }
}

function refreshMenu() {
  ui.difficultyTag.textContent=difficulties[records.difficulty].label+'难度';
  ui.best.textContent=pad(records.best,7);
  ui.unlocked.textContent='已解锁 '+(records.unlocked+1)+' / '+missions.length;
  ui.resume.hidden=!records.checkpoint;
  ui.resumeDuo.hidden=!records.duoCheckpoint;
  ui.continueOptions.hidden=ui.resume.hidden&&ui.resumeDuo.hidden;
  for(const [button,checkpoint,label] of [[ui.resume,records.checkpoint,'单人'],[ui.resumeDuo,records.duoCheckpoint,'双人']]) {
    if(!checkpoint) continue;
    const difficulty=difficulties[difficultyKey(checkpoint.difficulty)].label;
    button.textContent='继续'+label+' · '+pad(checkpoint.stage+1)+' 关 · '+difficulty+(checkpoint.loop===2?' · II':'');
  }
  ui.duoKeys.hidden=true;
  ui.soloKeys.hidden=false;
  ui.arcade.hidden=selected===0 && records.unlocked===0;
  ui.arcade.textContent='练习 · '+missions[selected].name;
  ui.routeList.replaceChildren(...missions.map((mission,index)=>{
    const button=document.createElement('button');
    const locked=index>records.unlocked;
    button.type='button';button.className='route';
    button.disabled=locked;
    button.setAttribute('aria-current',String(index===selected));
    button.title=locked?'通关上一关后解锁':mission.name;
    for (const label of [pad(index+1),mission.name,locked?'·':'◇']) {
      const span=document.createElement('span');span.textContent=label;button.append(span);
    }
    button.addEventListener('click',()=>{ selectStage(index); ui.routeList.children[index].focus(); });
    return button;
  }));
}

function showMenu() {
  clearInput();
  mode='menu'; run=null;
  layout.classList.remove('in-game');
  ui.menuActions.hidden=false;
  ui.routeList.inert=false;
  ui.veil.hidden=true; ui.hud.hidden=true; ui.alert.hidden=true; ui.bossHud.hidden=true;
  ui.pause.disabled=true; ui.ready.hidden=false; ui.touch.hidden=true;
  ui.distance.value=0;
  selectStage(selected);
  ui.launch.focus({preventScroll:true});
}

function announce(label,title,duration) {
  run.alert=duration;
  ui.alertSub.textContent=label;
  ui.alertTitle.textContent=title;
  ui.alert.hidden=false;
}

function integerIn(value,fallback,min,max) {
  return Number.isInteger(value)?clamp(value,min,max):fallback;
}

function createPilot(id,crewSize,saved) {
  return {
    id, x:W*.5+(crewSize===2?(id===0?-72:72):0), y:H*.83, bank:0,
    weapon:Object.hasOwn(weapons,saved.weapon)?saved.weapon:'spread',
    missile:Object.hasOwn(missiles,saved.missile)?saved.missile:null, missilePower:integerIn(saved.missilePower,1,1,missileMax),
    power:integerIn(saved.power,1,1,mainMax),hull:integerIn(saved.hull,5,1,5),bombs:integerIn(saved.bombs,startingBombs,0,bombLimit),
    medals:0,invincible:1.1,cooldown:0,missileCooldown:0,lastSound:-1,keys:crewSize===2?duoControls[id]:soloControls
  };
}

function pilotInventory({weapon,power,missile,missilePower,hull,bombs}) { return {weapon,power,missile,missilePower,hull,bombs}; }

function startMission(index,carry={},isPractice=false,crewSize=carry.pilots?.length===2?2:1) {
  enableAudio();
  clearInput();
  practice=isPractice;
  mode='playing';
  const mission=missions[index];
  const level=difficultyKey(carry.difficulty);
  const difficulty=difficulties[level];
  const loop=carry.loop===2?2:1;
  const saved=Array.isArray(carry.pilots)?carry.pilots:[carry];
  const players=Array.from({length:crewSize},(_,id)=>createPilot(id,crewSize,saved[id]||{}));
  const checkpointKey=crewSize===2?'duoCheckpoint':'checkpoint';
  run={
    mission,index,difficulty,loop,time:0,scroll:0,score:Math.max(0,Math.floor(Number(carry.score)||0)),players,checkpointKey,
    schedule:createSchedule(mission,crewSize===2), next:0, enemies:[], items:[], shots:[], hostile:[], particles:[],
    boss:null,bossArrival:0,payloads:[],shake:0,alert:0,clearDelay:0,missedLogistics:0
  };
  run.entry={stage:index,score:run.score,difficulty:level,loop,pilots:players.map(pilotInventory)};
  if(!practice) { records[checkpointKey]=run.entry; saveRecords(); }
  selectStage(index);
  ui.difficultyTag.textContent=difficulty.label+'难度'+(loop===2?' · II':'');
  layout.classList.add('in-game');
  ui.menuActions.hidden=true;
  ui.routeList.inert=true;
  ui.veil.hidden=true; ui.ready.hidden=true; ui.bossHud.hidden=true; ui.hud.hidden=false;
  ui.pause.disabled=false; updateTouch();
  ui.wingHud.hidden=crewSize!==2;
  ui.soloKeys.hidden=crewSize===2;
  ui.duoKeys.hidden=crewSize!==2;
  ui.distance.value=0;
  ui.pause.textContent='暂停';
  document.activeElement?.blur();
  announce((loop===2?'二周目 · ':'')+'第 '+pad(index+1)+' 关',mission.name,2.6);
  tone(220,660,.24,'triangle',.065);
  updateHud();
}

function updateHud() {
  ui.score.textContent=pad(run.score,7);
  ui.medals.textContent='勋章 '+run.players.reduce((sum,p)=>sum+p.medals,0);
  for(const p of run.players) {
    const [hull,power,sub,bombs]=p.id===0?[ui.hull,ui.power,ui.sub,ui.bombs]:[ui.wingHull,ui.wingPower,ui.wingSub,ui.wingBombs];
    hull.textContent='■'.repeat(p.hull)+'□'.repeat(5-p.hull);
    hull.parentElement.classList.toggle('out',p.hull===0);
    power.textContent=p.hull===0?'已坠毁':weapons[p.weapon].glyph+' LV'+p.power;
    power.style.color=weapons[p.weapon].color;
    power.title=weapons[p.weapon].name;
    sub.textContent=p.missile?missiles[p.missile].glyph+p.missilePower:'–';
    sub.style.color=p.missile?missiles[p.missile].color:'';
    sub.title=p.missile?missiles[p.missile].name:'未装备副武器';
    bombs.textContent='炸'+p.bombs;
  }
}

function clearInput() { inputs.clear(); pointer=null; }
function updateTouch() { ui.touch.hidden=mode!=='playing'||run.players.length!==1||!coarsePointer.matches; }

function modal(label,title,copy,button,callback) {
  clearInput();
  ui.dialogLabel.textContent=label;
  ui.dialogTitle.textContent=title;
  ui.dialogCopy.textContent=copy;
  ui.dialogAction.textContent=button;
  action=callback;
  ui.veil.hidden=false;
  ui.touch.hidden=true;
  ui.dialogAction.focus({preventScroll:true});
}

function togglePause() {
  if(mode==='playing'){
    mode='paused';
    ui.pause.textContent='继续';
    modal('飞行暂停','暂停','已冻结战场。按 ESC 或选择继续飞行。','继续飞行',togglePause);
  } else if(mode==='paused') {
    clearInput();
    mode='playing';ui.veil.hidden=true;updateTouch();
    ui.pause.textContent='暂停';
    document.activeElement?.blur();
  }
}

function reportScore() {
  if(run.score>records.best) { records.best=run.score; saveRecords(); }
  ui.best.textContent=pad(records.best,7);
}

function endMission(success) {
  const {index,players,entry,checkpointKey,loop}=run;
  mode='result';
  ui.pause.disabled=true;
  if (!success) {
    reportScore();
    const pilots=entry.pilots.map(p=>({...p,hull:5,bombs:startingBombs}));
    modal('战机受损','任务失败','得分 '+pad(run.score,7)+'。从本关起点重新出击。','重试本关',()=>startMission(index,{...entry,pilots},practice));
    return;
  }
  const bonus=players.reduce((sum,p)=>sum+p.medals*p.bombs*1000,0);
  run.score+=bonus;
  updateHud();reportScore();
  const copy='勋章奖分 +'+bonus.toLocaleString()+'。总分 '+pad(run.score,7)+'。';
  const last=index===missions.length-1;
  if(!practice && (!last||loop===1)) {
    records.unlocked=Math.max(records.unlocked,Math.min(index+1,missions.length-1));
    const pilots=players.map(p=>({...pilotInventory(p),hull:Math.min(5,p.hull+2),bombs:p.hull>0?p.bombs:startingBombs}));
    const checkpoint={stage:last?0:index+1,score:run.score,difficulty:entry.difficulty,loop:last?2:loop,pilots};
    records[checkpointKey]=checkpoint;
    saveRecords();
    modal('航线已肃清',last?'首周目通关':'任务完成',copy,last?'进入二周目':'进入下一关',()=>startMission(checkpoint.stage,checkpoint));
  } else if(!practice) {
    records[checkpointKey]=null;
    saveRecords();
    modal('战役完成','二周目通关',copy,'从第一关再战',()=>startMission(0,{difficulty:entry.difficulty},false,players.length));
  } else {
    modal('练习完成','任务完成',copy,'再飞一次',()=>startMission(index,{difficulty:entry.difficulty},true));
  }
}

function burst(x,y,color,count=22,scale=1) {
  run.particles.push({x,y,color,ring:true,life:.44,max:.44,radius:7,grow:48*scale});
  for(let i=0;i<count;i++) {
    const a=Math.random()*TAU, force=(55+Math.random()*250)*scale, life=.22+Math.random()*.66;
    run.particles.push({x,y,vx:Math.cos(a)*force,vy:Math.sin(a)*force,color,life,max:life,radius:1+Math.random()*3*scale});
  }
}

function firePlayer(p,dt) {
  p.cooldown-=dt;
  p.missileCooldown-=dt;
  if(!held(p.keys.fire)&&!(p.id===0&&pointer)) return;
  if(p.missile&&p.missileCooldown<=0) fireMissiles(p);
  if(p.cooldown>0) return;
  const weapon=weapons[p.weapon];
  p.cooldown=weapon.interval;
  const shot={x:p.x,y:p.y-25,kind:p.weapon,color:weapon.color};
  switch(p.weapon) {
    case 'spread': {
      const count=[2,3,3,5,5,7,7,9][p.power-1];
      const spacing=p.power===1?0:.09+p.power*.008;
      for(let i=0;i<count;i++) {
        const slot=i-(count-1)/2, a=slot*spacing;
        run.shots.push({...shot,x:shot.x+slot*7,vx:Math.sin(a)*840,vy:-Math.cos(a)*840,radius:3.25,damage:5+p.power*.38});
      }
      break;
    }
    case 'laser':
      run.shots.push({...shot,vx:0,vy:-1160,radius:3+p.power*1.55,damage:29+p.power*4,pierce:2+p.power,hit:new Set()});
      break;
    case 'plasma': {
      const count=p.power<4?1:p.power<7?2:3;
      const damage=(13+p.power*4.4)/count;
      for(let i=0;i<count;i++) {
        const slot=i-(count-1)/2;
        run.shots.push({...shot,x:shot.x+slot*15,vx:slot*114,vy:-545,radius:3.8+p.power*.38,damage,
          life:1.95,lockTimer:0,lockRange:355+p.power*29,turnRate:5.2+p.power*.40,trailTimer:0,trail:[]});
      }
      break;
    }
  }
  if(run.time-p.lastSound>.16) {
    p.lastSound=run.time;
    tone(weapon.frequency,weapon.frequency*.55,.055,'triangle',.023);
  }
}

function fireMissiles(p) {
  const kind=p.missile, level=p.missilePower;
  const missile=missiles[kind];
  const nuclear=kind==='nuclear';
  p.missileCooldown=missile.interval-(level-1)*.046;
  const offsets=level>=3?[-16,16]:[0];
  for(const offset of offsets) {
    run.shots.push({
      x:p.x+offset,y:p.y-14,kind,color:missile.color,vx:nuclear?0:offset*5,vy:nuclear?-340:-510,radius:nuclear?7:4,
      damage:nuclear?37+level*11:11+level*3,blast:nuclear?32+level*7:0,
      life:2.6,lockTimer:0
    });
  }
}

function updatePlayer(p,dt) {
  const keys=p.keys;
  const dx=+held(keys.right)-held(keys.left);
  const dy=+held(keys.down)-held(keys.up);
  const speed=held(keys.focus)?154:330;
  const length=Math.hypot(dx,dy)||1;
  let vx=dx*speed/length,vy=dy*speed/length;
  if(p.id===0&&pointer) {
    vx=clamp((pointer.x-p.x)*17,-700,700);
    vy=clamp((pointer.y-p.y)*17,-700,700);
  }
  p.x=clamp(p.x+vx*dt,28,W-28);
  p.y=clamp(p.y+vy*dt,115,H-33);
  p.bank=mix(p.bank,clamp(vx/325,-1,1),1-Math.exp(-10*dt));
  p.invincible=Math.max(0,p.invincible-dt);
  firePlayer(p,dt);
}

function enemyShot(x,y,a,speed,color='#ff947b',radius=5,shell=false) {
  if(run.hostile.length>=hostileLimit) return;
  const velocity=speed*run.difficulty.bulletSpeed*(run.loop===2?1.25:1);
  run.hostile.push({x,y,vx:Math.cos(a)*velocity,vy:Math.sin(a)*velocity,radius,color,shell});
}

function fan(x,y,angle,count,gap,speed,color) {
  for(let i=0;i<count;i++) enemyShot(x,y,angle+(i-(count-1)/2)*gap,speed,color);
}
function circle(x,y,angle,count,speed,color) { fan(x,y,angle,count,TAU/count,speed,color); }
function nearestPilot(point) {
  let best=null, closest=Infinity;
  for(const pilot of run.players) {
    const distance=distanceSquared(point,pilot);
    if(pilot.hull>0&&distance<closest) { best=pilot; closest=distance; }
  }
  return best;
}

function aim(x,y) {
  const pilot=nearestPilot({x,y});
  return pilot?Math.atan2(pilot.y-y,pilot.x-x):Math.PI/2;
}

function launchEnemy(entry) {
  const f=fleet[entry.type];
  const hp=Math.round(f.hp*run.difficulty.enemyHealth);
  run.enemies.push({...f,...entry,hp,origin:entry.x,y:entry.y??-47,age:0,bank:0,flash:0,burstLeft:0,covered:entry.move==='reveal',
    volleys:0,minVolleys:Number.isFinite(f.gun)?run.difficulty.enemyVolleys:0,
    countdown:(1.12+randomAt(run.next+run.index*40)*1.4)*run.difficulty.fireInterval,max:hp});
}

function updateFleet(dt) {
  const {schedule,mission,index}=run;
  const pace=run.loop===2?1.23:1;
  while (run.next<schedule.length && run.time>=schedule[run.next].time) launchEnemy(schedule[run.next++]);
  for(const e of run.enemies) {
    e.age+=dt;
    const oldX=e.x;
    e.flash=Math.max(0,e.flash-dt);
    if(e.move==='rail') {
      e.x+=130*dt*pace;
    } else if(e.move==='traverse') {
      e.x+=(e.origin<0?1:-1)*e.speed*pace*dt;
    } else if(e.move==='hover') {
      const center=e.origin<0?150:W-150;
      e.x=mix(e.x,center+Math.sin(e.age*1.2)*28,1-Math.exp(-1.85*dt*pace));
    } else if(e.move==='road'||e.move==='pipe') {
      e.x=e.origin+Math.sin(e.age*(e.move==='pipe'?2:1.1)*pace)*66;
    } else if(e.type==='drone') {
      const target=nearestPilot(e);
      if(target) e.x+=clamp(target.x-e.x,-110,110)*dt*pace;
    } else if(e.move==='left'||e.move==='right') {
      e.x=e.origin+(e.move==='right'?1:-1)*Math.sin(e.age*.66)*123;
    } else if(e.move==='weave') {
      e.x=e.origin+Math.sin(e.age*1.9+e.origin*.012)*36;
    } else if(e.move==='anchor') {
      e.x=e.origin+Math.sin(e.age*1.05)*50;
    }
    const hold=(e.move==='anchor'&&e.y>167&&e.age<6.1)||(e.move==='hover'&&e.age<4.6);
    if(e.move!=='traverse') e.y+=e.speed*dt*(e.ground?1:pace)*(hold?.12:1);
    e.bank=mix(e.bank,clamp((e.x-oldX)/dt/130,-1,1),.12);
    e.aim=aim(e.x,e.y);
    e.countdown-=dt;
    if(e.covered&&e.age>=1.8) e.covered=false;
    if(e.type==='sniper'&&e.countdown<=.51&&e.warningAngle===undefined) e.warningAngle=e.aim;
    if(e.covered||!Number.isFinite(e.gun)||e.countdown>0||e.y<55||e.y>H-95||run.bossArrival||(!run.boss&&run.time>mission.length)) continue;
    if(e.x<8||e.x>W-8||run.hostile.length>hostileLimit-6) continue;
    let gunInterval=e.gun;
    if(e.volleys+1<e.minVolleys) {
      // Crossing trains and fast diving fighters have a shorter firing window.
      if(e.move==='rail') gunInterval=1.24;
      else if(e.type==='dart'&&e.minVolleys>=3) gunInterval=2.10;
    }
    e.countdown=(gunInterval-index*.085)*run.difficulty.fireInterval/pace;
    const color=e.type==='turret'?'#ffd17e':'#ff947b';
    const speed=155+index*7;
    const heavy=e.type==='gunship'||e.type==='carrier';
    if(e.type==='sniper') {
      enemyShot(e.x,e.y+8,e.warningAngle,speed*1.76,'#ffcb79',5.5);
      e.warningAngle=undefined;
    } else if(e.type==='tank') enemyShot(e.x,e.y+8,e.aim,speed*.9,'#ffbd69',8,true);
    else if(e.type==='rotor'||e.type==='crawler') {
      enemyShot(e.x,e.y+8,e.aim,speed,color);
      e.burstLeft=(e.burstLeft+1)%3;
      if(e.burstLeft) e.countdown=.16/pace;
    } else fan(e.x,e.y+8,e.aim,heavy||e.type==='turret'?3:1,heavy?.22:.23,speed,color);
    if(heavy&&index>=4) fan(e.x,e.y+10,Math.PI/2,3,.52,speed*.82,'#ffabda');
    if(e.burstLeft===0) e.volleys++;
  }
  run.enemies=run.enemies.filter(e=>{
    if(e.hp<=0) return false;
    if(e.y<H+65&&e.x>-73&&e.x<W+73) return true;
    if(e.move==='logistics') run.missedLogistics++;
    return false;
  });
}

function launchBoss() {
  const m=run.mission;
  run.missedLogistics+=run.enemies.filter(e=>e.move==='logistics'&&e.hp>0).length;
  for(const e of run.enemies) burst(e.x,e.y,'#ffc477',8,.7);
  run.enemies=[];
  run.hostile=[];
  const hp=Math.round(m.hp*(run.players.length===2?1.58:1)*run.difficulty.bossHealth);
  run.boss={
    x:W/2,y:-155,hp,max:hp,age:0,phase:1,flash:0,step:0,countdown:2.7,color:m.light,radius:68,
    minVolleys:run.difficulty.bossVolleys,
    attack:null,specialIndex:0,specialAt:2.8+(run.index%3)*.36,
    design:bossDesigns[run.index],layer:0,parts:[],supportAt:3.3,supportSide:-1
  };
  attachBossLayer(run.boss);
  updateBossVolleyIndicator(run.boss);
  ui.bossHud.hidden=false;
  ui.bossHp.value=1;
  tone(230,65,.68,'sawtooth',.052);
}

function updateBossVolleyIndicator(b) {
  ui.bossVolley.hidden=b.step>=b.minVolleys;
  ui.bossVolley.textContent='弹幕 '+b.step+'/'+b.minVolleys;
}

function bossFire(b) {
  const {x,y,step,phase}=b;
  const a=aim(x,y), hard=phase===2, index=run.index;
  const down=Math.PI/2, speed=165+index*6;
  switch(run.mission.pattern) {
    case 'fan':
      fan(x,y+28,a,hard?9:5,.16,speed,'#ff9b76');
      if(hard&&step%2===0) circle(x,y,step*.21,14,speed*.76,'#ffc768');
      break;
    case 'sweep':
      fan(x,y+20,down+Math.sin(step*.56)*1.03,hard?8:5,.155,speed,'#ffd17e');
      break;
    case 'ring':
      circle(x,y+5,step*.23,hard?24:17,speed*.78,'#ffa389');
      if(step%3===0) fan(x,y+22,a,3,.13,speed*1.24,'#ffc676');
      break;
    case 'split':
      fan(x-71,y+20,down+.33,hard?7:4,.19,speed,'#f6aadb');
      fan(x+71,y+20,down-.33,hard?7:4,.19,speed,'#ffb88d');
      if(hard&&step%2===0) fan(x,y+20,a,3,.16,speed*1.1,'#ffd078');
      break;
    case 'spiral':
      circle(x,y+12,step*.33,hard?11:8,speed*.91,'#f6aadb');
      if(step%4===0) fan(x,y+5,a,5,.22,speed*1.11,'#ffbf82');
      break;
    case 'orbit':
      for (const sign of [-1,1]) {
        const xx=x+sign*(85+Math.sin(step*.43)*20);
        fan(xx,y+25,aim(xx,y),hard?6:4,.23,speed*.9,'#ffbc7a');
      }
      if(step%3===0) circle(x,y+15,step*.12,18,speed*.66,'#f6aadb');
      break;
    case 'burst':
      fan(x,y+26,a,hard?13:8,.095,speed*1.13,'#ff9f78');
      if(step%2===0) fan(x,y+20,down,10,.245,speed*.75,'#ffd17e');
      break;
    case 'final':
      if(step%3!==1) circle(x,y+12,step*.35,hard?24:16,speed*.78,'#f6aadb');
      if(step%3!==0) fan(x,y+28,a,hard?9:6,.15,speed*1.06,'#ffd17e');
      break;
  }
  if(hard&&step%4===2) {
    enemyShot(x-82,y+25,aim(x-82,y),speed*1.2,'#ff906d',6.5);
    enemyShot(x+82,y+25,aim(x+82,y),speed*1.2,'#ff906d',6.5);
  }
}

function startBossAttack(b) {
  const specials=run.mission.specials;
  const turn=b.specialIndex++;
  const type=specials[turn%specials.length];
  const cycle=Math.floor(turn/specials.length);
  const hard=b.phase===2;
  const tempo=Math.sqrt(run.difficulty.fireInterval);
  const down=Math.PI/2;
  if(type==='mines') {
    const count=(run.index===0?2:3)+Number(hard);
    const mines=Array.from({length:count},(_,i)=>{
      const offset=i-(count-1)/2;
      return {x:b.x+offset*22,y:b.y+22,fromX:b.x+offset*22,fromY:b.y+22,
        toX:clamp(b.x+offset*120,45,W-45),toY:b.y+115+Math.abs(offset)*35+((i+turn)%2)*76};
    });
    b.attack={kind:'mines',age:0,warning:1.63*tempo,mines,turn,color:run.mission.flare};
  } else {
    const width=hard?35:27;
    const beam=(offset,from,to=from)=>({x:b.x+offset,y:b.y+24,from,to,width});
    let beams, duration=hard?.94:.78;
    if(type==='sweepBeam') {
      const swing=(cycle%2===0?1:-1)*(hard?.49:.36);
      beams=[beam(0,down+swing,down-swing)];
      duration=hard?1.30:1.13;
    } else if(type==='laneBeam') {
      beams=[beam(-88,down),beam(0,down),beam(88,down)];
    } else if(type==='crossBeam') {
      beams=[beam(-88,down-.42),beam(88,down+.42)];
    } else {
      const living=run.players.filter(p=>p.hull>0);
      const target=living[cycle%living.length];
      const angle=clamp(Math.atan2(target.y-b.y-24,target.x-b.x),.34,Math.PI-.34);
      beams=[beam(0,angle)];
    }
    b.attack={kind:'beam',age:0,warning:(hard?1.04:1.24)*tempo,duration,beams,color:run.mission.flare};
  }
  tone(180,500,.35,'triangle',.06);
}

function finishBossAttack(b) {
  b.attack=null;
  b.countdown=Math.max(.48,b.countdown);
  b.specialAt=b.age+(b.phase===2?3.8:5.0)*Math.sqrt(run.difficulty.fireInterval);
}

function updateBossAttack(dt) {
  const b=run.boss, attack=b?.attack;
  if(!attack) return;
  const previous=attack.age;
  attack.age+=dt;
  if(attack.kind==='mines') {
    const progress=clamp(attack.age/(attack.warning*.68),0,1);
    const drift=1-(1-progress)**2;
    for(const mine of attack.mines) {
      mine.x=mix(mine.fromX,mine.toX,drift);
      mine.y=mix(mine.fromY,mine.toY,drift);
    }
    if(attack.age<attack.warning) return;
    for(const [i,mine] of attack.mines.entries()) {
      burst(mine.x,mine.y,attack.color,13,.64);
      circle(mine.x,mine.y,(i+attack.turn)*.32,b.phase===2?11:8,149+run.index*8,'#ffc291');
    }
    if(attack.mines.length>0) tone(190,81,.22,'triangle',.054);
    finishBossAttack(b);
    return;
  }
  if(attack.age<attack.warning) return;
  if(attack.age>=attack.warning+attack.duration) { finishBossAttack(b);return; }
  if(previous<attack.warning) {
    run.shake=5;
    tone(350,89,.44,'sawtooth',.062);
  }
  for(const beam of attack.beams) {
    const angle=bossBeamAngle(beam,attack);
    const cos=Math.cos(angle),sin=Math.sin(angle);
    for(const pilot of run.players) {
      const dx=pilot.x-beam.x,dy=pilot.y-beam.y;
      const along=dx*cos+dy*sin;
      const across=dx*sin-dy*cos;
      if(along>=0&&along<=bossBeamReach&&Math.abs(across)<=beam.width/2+7) hitPlayer(pilot);
    }
  }
}

function updateBoss(dt) {
  const b=run.boss;
  if(!b) {
    if(run.time>=run.mission.length&&!run.bossArrival&&!run.clearDelay) {
      run.bossArrival=2.45;
      announce('首领接近',run.mission.boss,2.65);
      tone(280,105,.36,'triangle',.065);
    }
    if(run.bossArrival>0) {
      run.bossArrival-=dt;
      if(run.bossArrival<=0) { run.bossArrival=0; launchBoss(); }
    }
    return;
  }
  b.age+=dt; b.flash=Math.max(0,b.flash-dt);
  const detached=run.index===missions.length-1&&b.layer>0;
  const phase=b.hp<b.max*.48||detached?2:1;
  if(phase>b.phase){
    b.phase=phase;
    burst(b.x,b.y,'#ffab69',25,1.25);
    run.shake=8;
    tone(420,86,.36,'triangle',.068);
  }
  const move=detached?1.8:run.index===1||run.index===4?1.16:.66;
  const targetX=W/2+Math.sin(b.age*move)*(phase===2?121:84);
  const targetY=175+Math.sin(b.age*.91)*(phase===2?35:22)+(run.index===4&&b.layer>0?28:0);
  if(b.attack?.kind!=='beam') {
    b.x=mix(b.x,targetX,1-Math.exp(-2.2*dt));
    b.y=mix(b.y,targetY,1-Math.exp(-1.8*dt));
  }
  if(detached) b.radius=42;
  updateBossModules(b,dt);
  if(!b.attack && b.age>=b.specialAt) startBossAttack(b);
  if(b.attack) return;
  b.countdown-=dt;
  if(b.countdown<=0&&run.hostile.length<=hostileLimit-36) {
    bossFire(b);
    b.step++;
    updateBossVolleyIndicator(b);
    const interval=(run.mission.pattern==='spiral'?.59:1.27)-run.index*.044-(phase===2?.22:0);
    b.countdown=interval*run.difficulty.fireInterval*(b.guard===0?1.35:1)*(run.loop===2?.84:1);
  }
}

function dropSupply(enemy,offset=0) {
  const seed=(enemy.time??run.time)+run.index*41+offset;
  run.items.push({
    x:clamp(enemy.x+offset,22,W-22),y:clamp(enemy.y,65,H-20),
    vx:(randomAt(seed+1)<.5?-1:1)*(52+randomAt(seed+2)*20),
    vy:75+randomAt(seed+3)*17,kind:enemy.drop,age:0,
    colorStart:Math.floor(randomAt(seed)*(supplyCycles[enemy.drop]?.length??1))
  });
}

function volleyArmorFloor(unit) {
  const required=unit.minVolleys??0;
  const fired=unit.volleys??unit.step??0;
  if(fired>=required) return 0;
  return Math.ceil(unit.max*.55*(required-fired)/required);
}

function damageEnemy(enemy,amount) {
  if(enemy.hp<=0||enemy.indestructible||enemy.covered) return;
  if(enemy===run.boss) {
    if(enemy.guard===0) return;
    amount*=enemy.guard;
  }
  const floor=volleyArmorFloor(enemy);
  enemy.hp=Math.min(enemy.hp,Math.max(floor,enemy.hp-amount));
  enemy.flash=.08;
  if(enemy.hp>0) return;
  const boss=enemy===run.boss;
  const heavy=boss||enemy.module||enemy.type==='carrier'||enemy.type==='gunship';
  burst(enemy.x,enemy.y,boss?'#ffe49b':'#ffad79',boss?105:heavy?24:12,boss?2.7:heavy?1.25:.7);
  tone(heavy?120:260,heavy?36:95,heavy?.23:.105,heavy?'sawtooth':'triangle',heavy?.06:.024);
  if(boss) {
    const hull=run.players.reduce((total,p)=>total+p.hull,0)/run.players.length;
    run.score+=run.index===missions.length-1?1000000:9000+run.index*2000+Math.round(hull*500);
    run.boss=null;run.clearDelay=2.15;run.shake=15;
    run.hostile=[];run.enemies=[];ui.bossHud.hidden=true;ui.distance.value=1;
    announce('航线已肃清',run.mission.name,2.15);
  } else {
    run.score+=enemy.value;
    if(enemy.drop) dropSupply(enemy);
    if(enemy.type==='cache') dropSupply(enemy,23);
  }
  updateHud();
}

function hitPlayer(p) {
  if(p.hull===0||p.invincible>0||run.clearDelay) return;
  burst(p.x,p.y,'#ff8667',26,1.3);
  run.shake=9;
  p.hull--;
  p.invincible=1.9;
  p.power=Math.max(1,p.power-1);
  if(p.hull===0) {
    p.bombs=0;
    if(p.id===0) pointer=null;
  }
  updateHud();
  tone(175,34,.34,'sawtooth',.055);
  if(run.players.every(player=>player.hull===0)) endMission(false);
}

function useBomb(p=run?.players[0]) {
  if(mode!=='playing'||!p?.hull||!p.bombs||run.clearDelay||run.payloads.some(b=>b.owner===p.id)) return;
  p.bombs--;
  run.payloads.push({owner:p.id,x:p.x,y:Math.max(63,p.y-191),startY:p.y-22,age:0,fuse:.64,radius:W/3,applied:false});
  tone(280,135,.19,'triangle',.048);
  updateHud();
}

function distanceSquared(a,b) { return (a.x-b.x)**2+(a.y-b.y)**2; }

function updateBombs(dt) {
  run.payloads=run.payloads.filter(bomb=>{
    bomb.age+=dt;
    const elapsed=bomb.age-bomb.fuse;
    if(elapsed<0) return true;
    const within=point=>distanceSquared(bomb,point)<=bomb.radius**2;
    if(!bomb.applied) {
      bomb.applied=true;
      run.shake=13;
      tone(94,24,.64,'sawtooth',.088);
      burst(bomb.x,bomb.y,'#ffdc8b',62,1.8);
      for(const e of run.enemies) if(within(e)) damageEnemy(e,145);
      if(run.boss) for(const part of activeBossParts(run.boss)) if(within(part)) damageEnemy(part,170);
      if(run.boss&&within(run.boss)) damageEnemy(run.boss,210);
    }
    if(elapsed<.46) {
      run.hostile=run.hostile.filter(shot=>!within(shot));
      const attack=run.boss?.attack;
      if(attack?.kind==='mines') attack.mines=attack.mines.filter(mine=>!within(mine));
    }
    return elapsed<.85;
  });
}

function steerHomingShot(shot,targets,dt) {
  shot.life-=dt;
  shot.lockTimer-=dt;
  if(shot.lockTimer<=0) {
    shot.lockTimer=.105;
    let closest=(shot.lockRange??510)**2;
    shot.target=null;
    for(const target of targets) {
      if(target.hp<=0||target.indestructible||target.covered||target.guard===0||target.y<-30||target.y>shot.y+43) continue;
      const distance=distanceSquared(shot,target);
      if(distance<closest) { closest=distance; shot.target=target; }
    }
  }
  if(shot.target?.hp>0) {
    const current=Math.atan2(shot.vy,shot.vx);
    const target=Math.atan2(shot.target.y-shot.y,shot.target.x-shot.x);
    const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));
    const turn=(shot.turnRate??6.9)*dt;
    const angle=current+clamp(delta,-turn,turn);
    const speed=shot.kind==='plasma'?560:515;
    shot.vx=Math.cos(angle)*speed;
    shot.vy=Math.sin(angle)*speed;
  }
  if(shot.trail) {
    shot.trailTimer-=dt;
    if(shot.trailTimer<=0) {
      shot.trailTimer=.025;
      shot.trail.push([shot.x,shot.y]);
      if(shot.trail.length>8) shot.trail.shift();
    }
  }
}

function updateAmmo(dt) {
  const targets=run.boss?[...activeBossParts(run.boss),...run.enemies,run.boss]:run.enemies;
  run.shots=run.shots.filter(shot=>{
    if(shot.kind==='homing'||shot.kind==='plasma') steerHomingShot(shot,targets,dt);
    if(shot.kind==='laser') shot.age=(shot.age??0)+dt;
    shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;
    if(shot.life<=0||shot.y<-28||shot.y>H+32||shot.x<-16||shot.x>W+16) return false;
    for(const target of targets) {
      if(target.hp<=0||target.indestructible||target.covered||shot.hit?.has(target)||distanceSquared(shot,target)>=(shot.radius+target.radius)**2) continue;
      damageEnemy(target,shot.damage);
      if(shot.blast) {
        burst(shot.x,shot.y,shot.color,17,shot.blast/45);
        for(const nearby of targets) if(nearby!==target&&distanceSquared(shot,nearby)<shot.blast**2) damageEnemy(nearby,shot.damage*.52);
      }
      if(!shot.hit||--shot.pierce===0) return false;
      shot.hit.add(target);
    }
    return true;
  });
  const impacts=[];
  run.hostile=run.hostile.filter(shot=>{
    shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;
    if(shot.x<-44||shot.y<-60||shot.x>W+44||shot.y>H+44) return false;
    const pilot=nearestPilot(shot);
    if(pilot&&distanceSquared(shot,pilot)<(shot.radius+7)**2) {
      hitPlayer(pilot);
      if(shot.shell) impacts.push(shot);
      return false;
    }
    return true;
  });
  if(mode==='playing'&&!run.clearDelay) for(const shot of impacts) {
    burst(shot.x,shot.y,'#ffd077',12,.55);
    circle(shot.x,shot.y,.1,5,130,'#ffb073');
  }
  for(const p of run.players) {
    if(!p.hull) continue;
    if(!run.clearDelay&&targets.some(e=>e.hp>0&&!e.ground&&distanceSquared(e,p)<(e.radius+7)**2)) hitPlayer(p);
  }
}

function driftSupply(item,dt) {
  item.x+=item.vx*dt;
  item.y+=item.vy*dt;
  if(item.x<22||item.x>W-22) {
    item.x=2*clamp(item.x,22,W-22)-item.x;
    item.vx=-item.vx;
  }
  if(item.y<65||item.y>H-20) {
    item.y=2*clamp(item.y,65,H-20)-item.y;
    item.vy=-item.vy;
  }
}

function updateSupplies(dt) {
  run.items=run.items.filter(item=>{
    item.age+=dt;
    if(item.age>=supplyLifetime) return false;
    driftSupply(item,dt);
    const weaponCrate=Object.hasOwn(supplyCycles,item.kind);
    const p=nearestPilot(item);
    if(!p) return true;
    const dist=distanceSquared(item,p);
    if(!weaponCrate && dist<104**2) {
      item.x+=(p.x-item.x)*dt*4.2;
      item.y+=(p.y-item.y)*dt*4.2;
    }
    if(dist<23**2) {
      if(item.kind==='bomb') p.bombs=Math.min(bombLimit,p.bombs+1);
      else if(item.kind==='repair') p.hull=Math.min(5,p.hull+1);
      else if(item.kind==='medal') p.medals++;
      else if(item.kind==='max') {
        if(p.power===mainMax&&(!p.missile||p.missilePower===missileMax)) run.score+=10000;
        else {
          p.power=mainMax;
          if(p.missile) p.missilePower=missileMax;
        }
      } else if(item.kind==='primary') {
        const kind=crateWeapon(item);
        if(p.weapon!==kind) { p.weapon=kind;p.power=2; }
        else p.power=Math.min(mainMax,p.power+1);
        burst(item.x,item.y,weapons[kind].color,9,.57);
      } else if(item.kind==='secondary') {
        const kind=crateWeapon(item);
        p.missilePower=!p.missile?1:p.missile!==kind?2:Math.min(missileMax,p.missilePower+1);
        p.missile=kind;
        burst(item.x,item.y,missiles[kind].color,9,.57);
      }
      tone(490,970,.16,'triangle',.06); updateHud();
      return false;
    }
    return true;
  });
}

function update(dt) {
  run.time+=dt;
  run.scroll+=dt*(run.boss?.37:1);
  run.shake=Math.max(0,run.shake-dt*24);
  if(run.alert>0) { run.alert-=dt;if(run.alert<=0) ui.alert.hidden=true; }
  run.particles=run.particles.filter(p=>{
    p.life-=dt;
    if(!p.ring){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*50;}
    return p.life>0;
  });
  if(run.clearDelay) {
    updateBombs(dt);
    run.clearDelay-=dt;
    if(run.clearDelay<=0) endMission(true);
    return;
  }
  for(const p of run.players) if(p.hull>0) updatePlayer(p,dt);
  updateFleet(dt);
  updateBoss(dt);
  updateBombs(dt);
  updateAmmo(dt);
  if(mode!=='playing') return;
  updateBossAttack(dt);
  if(mode!=='playing') return;
  updateSupplies(dt);
  if(run.boss) ui.bossHp.value=run.boss.hp/run.boss.max;
  ui.distance.value=run.clearDelay?1:run.boss?.88+(1-run.boss.hp/run.boss.max)*.12:Math.min(.88,run.time/run.mission.length*.88);
}

for(const option of difficultyOptions) {
  option.checked=option.value===records.difficulty;
  option.addEventListener('change',()=>{
    if(!option.checked||mode!=='menu') return;
    records.difficulty=difficultyKey(option.value);
    ui.difficultyTag.textContent=difficulties[records.difficulty].label+'难度';
    saveRecords();
  });
}
ui.launch.addEventListener('click',()=>startMission(0,{difficulty:records.difficulty}));
ui.duo.addEventListener('click',()=>startMission(0,{difficulty:records.difficulty},false,2));
ui.resume.addEventListener('click',()=>{ if(records.checkpoint) startMission(records.checkpoint.stage,records.checkpoint); });
ui.resumeDuo.addEventListener('click',()=>{ if(records.duoCheckpoint) startMission(records.duoCheckpoint.stage,records.duoCheckpoint); });
ui.arcade.addEventListener('click',()=>startMission(selected,{difficulty:records.difficulty},true));
ui.pause.addEventListener('click',togglePause);
ui.dialogAction.addEventListener('click',()=>action?.());
ui.home.addEventListener('click',()=>{ if(run) reportScore(); showMenu(); });
ui.mute.addEventListener('click',()=>{
  sound=!sound;records.sound=sound;saveRecords();updateSound();
  if(sound) enableAudio();
});
ui.music.addEventListener('click',()=>{
  musicOn=!musicOn;records.music=musicOn;saveRecords();updateSound();
  if(musicOn) enableAudio();
  updateMusic();
});
window.addEventListener('pointerdown',enableAudio,{once:true});
ui.fullscreen.addEventListener('click',async()=>{
  try {
    if(document.fullscreenElement) await document.exitFullscreen();
    else await flight.requestFullscreen();
  } catch { ui.fullscreen.textContent='全屏不可用'; }
});
ui.touchBomb.addEventListener('pointerdown',event=>{ event.preventDefault();useBomb(); });

function aimPointer(event) {
  const rect=field.getBoundingClientRect();
  const offset=event.pointerType==='touch'?35:0;
  return {id:event.pointerId,x:(event.clientX-rect.left)*W/rect.width,y:(event.clientY-rect.top-offset)*H/rect.height};
}
field.addEventListener('pointerdown',event=>{
  if(mode!=='playing'||run.players.length!==1||pointer||event.button!==0) return;
  event.preventDefault();
  pointer=aimPointer(event);
  field.setPointerCapture(event.pointerId);
});
field.addEventListener('pointermove',event=>{ if(pointer?.id===event.pointerId) pointer=aimPointer(event); });
for(const type of ['pointerup','pointercancel','lostpointercapture']) {
  field.addEventListener(type,event=>{ if(pointer?.id===event.pointerId) pointer=null; });
}
window.addEventListener('keydown',event=>{
  const {code}=event;
  if (mode==='playing' && playingKeys.has(code) && (code!=='Enter'||run.players.length===2)) {
    event.preventDefault();
    inputs.add(code);
    if(!event.repeat) {
      const pilot=run.players.find(p=>p.keys.bomb.includes(code));
      if(pilot) useBomb(pilot);
    }
  }
  if(event.repeat) return;
  if(code==='Escape') { togglePause(); return; }
  if(code==='KeyM') ui.mute.click();
  if(code==='KeyN') ui.music.click();
  if(code==='Enter'&&mode==='menu'&&document.activeElement===document.body) ui.launch.click();
});
window.addEventListener('keyup',event=>inputs.delete(event.code));
window.addEventListener('blur',()=>{ if(mode==='playing') togglePause(); else clearInput(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&mode==='playing') togglePause(); });
coarsePointer.addEventListener('change',updateTouch);

function frame(now) {
  const dt=lastFrame?Math.min(.05,(now-lastFrame)/1000):0;
  lastFrame=now;
  if(mode==='menu') menuTime+=dt*.42;
  if(mode==='playing') {
    const slices=Math.ceil(dt*120);
    for(let i=0;i<slices&&mode==='playing';i++) update(dt/slices);
  }
  updateMusic();
  renderFrame(run,run?.index??selected,menuTime,mode==='menu');
  requestAnimationFrame(frame);
}
updateSound();
selectStage(0);
requestAnimationFrame(frame);

