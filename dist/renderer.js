'use strict';

const field = document.querySelector('#flightCanvas');
const ctx = field.getContext('2d', {alpha:false});
const W = field.width;
const H = field.height;
const TAU = Math.PI * 2;
const clamp = (value,lo,hi) => Math.max(lo,Math.min(hi,value));
const mix = (a,b,t) => a+(b-a)*t;
const fract = n => n - Math.floor(n);
const randomAt = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const atlas = new Image();
atlas.src = 'assets/terrain-atlas.png';

function polygon(points, fill, stroke, weight = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = weight; ctx.stroke(); }
}

function oval(x,y,rx,ry,fill) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,TAU);
  ctx.fillStyle=fill;
  ctx.fill();
}

function glow(x,y,r,color) {
  const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,color);
  gradient.addColorStop(1,'transparent');
  ctx.fillStyle=gradient;
  ctx.fillRect(x-r,y-r,r*2,r*2);
}

function drawTerrain(mission, index, distance, title = false) {
  const shift = distance * 47;
  ctx.fillStyle=mission.water;
  ctx.fillRect(0,0,W,H);
  if (atlas.complete && atlas.naturalWidth) {
    const cellW=Math.floor(atlas.naturalWidth/4),cellH=Math.floor(atlas.naturalHeight/2);
    const height=W*cellH/cellW, row=Math.floor(shift/height);
    for (let offset=-1; offset<2; offset++) {
      const y=shift%height+offset*height;
      ctx.save();
      ctx.translate(0,y);
      if ((row-offset)%2 !== 0) { ctx.translate(0,height); ctx.scale(1,-1); }
      ctx.drawImage(atlas,(index%4)*cellW+2,Math.floor(index/4)*cellH+2,cellW-4,cellH-4,0,-.4,W,height+1);
      ctx.restore();
    }
    ctx.fillStyle=title ? '#14251b1c':'#071c2540';
    ctx.fillRect(0,0,W,H);
  } else {
    for(let i=0;i<12;i++){
      const y=(shift+i*84)%1008-145;
      const x=(i%2 ? 575:40)+(randomAt(i+index*12)-.5)*110;
      const size=65+randomAt(i+79)*78;
      const contour=Array.from({length:12},(_,k)=>{
        const a=k*TAU/12, r=size*(.68+.43*randomAt(k+i*20));
        return [x+Math.cos(a)*r,y+Math.sin(a)*r*.68];
      });
      polygon(contour.map(([u,v])=>[u+8,v+14]),'#081a253d');
      polygon(contour,mission.ground,mission.light);
      polygon(contour.map(([u,v])=>[mix(u,x,.12),mix(v,y,.18)-5]),mission.ground);
    }
  }
  drawGroundDetails(mission,index,shift);
  drawClouds(index,distance,title);
  const vignette=ctx.createRadialGradient(W*.5,H*.44,140,W*.5,H*.45,490);
  vignette.addColorStop(0,'transparent');
  vignette.addColorStop(1,title ? '#030c159e' : '#07121b89');
  ctx.fillStyle=vignette;
  ctx.fillRect(0,0,W,H);
}

function block(x,y,w,d,h,top,side) {
  const a=h*.38;
  polygon([[x-1,y+d],[x+w,y+d],[x+w+a+6,y+d+h],[x+a+6,y+d+h]],'#08141665');
  polygon([[x,y],[x+a,y-h],[x+w+a,y-h],[x+w,y]],top);
  polygon([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],side);
  polygon([[x+w,y],[x+w+a,y-h],[x+w+a,y+d-h],[x+w,y+d]],'#14292f');
  polygon([[x+a,y-h],[x+w+a,y-h],[x+w+a,y+d-h],[x+a,y+d-h]],top,'#d4efdb31');
  ctx.fillStyle='#e6ffe973';
  ctx.fillRect(x+a+2,y-h+2,Math.max(1,w*.38),1);
}

function drawGroundDetails(mission,index,shift) {
  const drift=shift*1.04, step=240, row=Math.floor(drift/step);
  for (let i=-1;i<4;i++) {
    const id=i-row;
    const y=drift%step+i*step;
    const seed=id+index*57;
    const x=(id%2===0 ? 47:W-142)+randomAt(seed)*45;
    if(id%3===0) drawRouteLandmark(mission,index,y);
    if (['city','rigs','ruins','orbit'].includes(mission.terrain)) {
      ctx.save();
      ctx.globalAlpha=.74;
      polygon([[x-13,y-14],[x+91,y-14],[x+109,y+70],[x-14,y+73]],mission.ground,mission.light);
      for(let k=0;k<5;k++) {
        const bx=x+randomAt(seed*9+k)*73,by=y+randomAt(seed*7-k)*59;
        block(bx,by,12+randomAt(k-seed)*15,11+randomAt(k+seed)*16,5+randomAt(seed+k*9)*23,mission.light,mission.ground);
      }
      oval(x+8,y+62,2,2,mission.flare);
      oval(x+80,y+62,2,2,mission.flare);
      ctx.restore();
    } else {
      ctx.strokeStyle=mission.light;
      ctx.globalAlpha=.23;
      for(let k=0;k<4;k++) {
        ctx.beginPath();
        ctx.ellipse(x+26,y+14,23+k*8,9+k*5,-.45,-.1,Math.PI*1.53);
        ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
  }
}

function drawRouteLandmark(mission,index,y) {
  ctx.save();
  ctx.globalAlpha=.67;
  if(index===0||index===1||index===4) {
    const slope=index===1?-48:22;
    polygon([[0,y+9],[W,y+slope+9],[W,y+slope+36],[0,y+36]],'#0c1c21');
    polygon([[0,y],[W,y+slope],[W,y+slope+24],[0,y+24]],mission.ground,mission.light);
    for(let x=0;x<W;x+=34) {
      ctx.fillStyle='#cec49d';
      ctx.fillRect(x,y+11+slope*x/W,15,1.5);
    }
    if(index===4) for(let i=0;i<6;i++) block(39+i*101,y+47+i*3,36,19,10,mission.light,mission.ground);
  } else if(index===2) {
    polygon([[0,y],[174,y],[174,y+60],[0,y+60]],'#485c65','#8aa7b1');
    for(let i=0;i<4;i++) block(16+36*i,y+11,20,35,12,mission.light,mission.ground);
  } else if(index===6) {
    ctx.fillStyle='#281e29';ctx.fillRect(0,y-7,W,27);
    ctx.fillStyle='#997d78';ctx.fillRect(0,y-5,W,4);
    ctx.fillStyle='#695056';ctx.fillRect(0,y+5,W,6);
    for(let i=0;i<7;i++) block(30+i*90,y-13,11,34,4,mission.light,mission.ground);
  } else {
    const x=index===7?W*.53:W*.23;
    oval(x+8,y+12,88,48,'#111925');
    oval(x,y,89,46,mission.ground);
    oval(x,y,70,33,mission.light);
    oval(x,y,59,27,mission.water);
    if(index===7) glow(x,y,51,mission.flare+'8a');
    for(let i=0;i<4;i++) block(x-48+i*28,y-39,10,14,12,mission.light,mission.ground);
  }
  ctx.restore();
}

function drawClouds(index,t,title) {
  const count=index === 7 ? 9:11;
  ctx.save();
  for(let i=0;i<count;i++){
    const rate=18+i%3*19;
    const x=randomAt(i+42)*W+Math.cos(t*.14+i)*27;
    const y=(randomAt(i+9)*965+t*rate)%965-120;
    const size=30+randomAt(i+5)*112;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(1,.39+i%4*.1);
    glow(0,0,size,index===7 ? '#a5bfff1e': title ? '#d9fff02b':'#d1ffe425');
    if(index!==7) glow(size*.52,-size*.2,size*.7,'#d9f7ef18');
    ctx.restore();
  }
  ctx.restore();
}

const aircraftVertices = [
  [0,-49,7],[-9,-22,6],[9,-22,6],[-9,30,5],[9,30,5],[0,35,6],
  [0,-18,16],[0,12,18],[0,27,9],[-19,-11,3],[-51,16,2],[-49,25,2],[-20,21,3],
  [19,-11,3],[51,16,2],[49,25,2],[20,21,3],[-22,34,4],[22,34,4],
  [-12,12,8],[12,12,8],[-21,27,12],[21,27,12],[-16,36,8],[16,36,8],
  [-4,-18,12],[4,-18,12],[-5,-4,16],[5,-4,16],[0,-23,13]
];
const aircraftFaces = [
  [[0,1,3,5],1],[[0,5,4,2],1],[[0,1,6],3],[[0,6,2],2],
  [[1,9,10,11,12,3],1],[[2,4,16,15,14,13],2],[[9,10,12],3],[[13,16,14],3],
  [[10,11,12],5],[[14,16,15],5],[[1,6,7,8,3],2],[[2,4,8,7,6],3],
  [[3,17,23,8],1],[[4,8,24,18],2],[[19,21,23,3],2],[[20,4,24,22],3],
  [[17,21,23],5],[[18,24,22],5],[[3,8,5],0],[[4,5,8],0]
];
const canopy = [[29,25,27,7,28,26],4];
const pilotColors=['#18282d','#465f62','#89a4a3','#cbe3d9','#4ddfc6','#d3fc87'];
const wingColors=['#392723','#715245','#b1876a','#ffe6b7','#fbb452','#ff8a71'];

function drawCraft(x,y,scale,angle,bank,{color=null,time=0,shadow=true,title=false,style='fighter',wing=false,upgraded=false,trim=null}={}) {
  const roll=bank*.72, cos=Math.cos(roll),sin=Math.sin(roll);
  const heading=Math.cos(angle),headingSin=Math.sin(angle);
  const width=style==='dart'?.78:style==='heavy'?1.65:1;
  const length=style==='heavy'?.88:1;
  const tint=color ? ['#2d2426','#523b43',color,'#e8bc94','#ffc68b','#cf554d'] : wing?wingColors:pilotColors;
  const point=([vx,vy,vz],flat=false)=>{
    const px=(vx*width*cos+vz*sin)*scale, z=vz*cos-vx*width*sin;
    const py=(vy*length-(flat?0:z*.45))*scale;
    return [x+px*heading-py*headingSin,y+px*headingSin+py*heading,z];
  };
  const points=aircraftVertices.map(vertex=>point(vertex));
  if(shadow) {
    const altitude=title?38:20;
    ctx.save();
    ctx.translate(altitude*.8,altitude);
    ctx.globalAlpha=title?.45:.29;
    polygon([0,13,14,15,18,5,17,11,10,9].map(i=>point(aircraftVertices[i],true)),'#030a10');
    ctx.restore();
  }
  if(style!=='heavy' || title) {
    for(const lx of [-10,10]){
      const tip=point([lx,29,7]);
      const jet=point([lx,49+Math.sin(time*38+lx)*7,7]);
      glow(jet[0],jet[1],14*scale,color||wing?'#ff794180':'#70ffcc99');
      const gradient=ctx.createLinearGradient(tip[0],tip[1],jet[0],jet[1]);
      gradient.addColorStop(0,'#fff7d3'); gradient.addColorStop(.45,color||wing?'#ff9964':'#67ffd7'); gradient.addColorStop(1,'transparent');
      polygon([point([lx-3,29,7]),point([lx+3,29,7]),jet],gradient);
    }
  }
  if(upgraded) for(const sign of [-1,1]) {
    polygon([[sign*21,-20,6],[sign*58,1,5],[sign*68,22,4],[sign*42,34,6],[sign*18,19,9]].map(v=>point(v)),
      tint[2],trim||tint[5],1.4);
    polygon([[sign*49,4,7],[sign*60,15,6],[sign*49,20,6]].map(v=>point(v)),trim||tint[5]);
    const engine=point([sign*32,30,7]);
    glow(engine[0],engine[1],13,trim?trim+'89':'#67ffd788');
  }
  const faces=aircraftFaces.map(([indices,material])=>({indices,material,depth:indices.reduce((total,i)=>total+points[i][2],0)/indices.length}));
  faces.sort((a,b)=>a.depth-b.depth);
  for(const {indices,material} of faces) polygon(indices.map(i=>points[i]),tint[material],'#182b31',scale*.5);
  polygon(canopy[0].map(i=>points[i]),tint[4],'#18282d',scale*.8);
  polygon([[0,-19,13],[3,-14,14],[.9,-4,17],[-2,-6,16]].map(v=>point(v)),'#faffdd9c');
  for(const sign of [-1,1]){
    polygon([[21*sign,2,4],[35*sign,14,3],[32*sign,16,3],[23*sign,10,4]].map(v=>point(v)),tint[5]);
    polygon([[21*sign,13,4],[43*sign,20,3],[30*sign,19,3]].map(v=>point(v)),'#191f29a3');
    const p=point([47*sign,21,3]);
    oval(p[0],p[1],scale*1.6,scale*1.6,sign>0?'#ff8b70':'#b8fff4');
  }
}

function drawTurret(e,time) {
  const {x,y}=e;
  if(e.covered) {
    polygon([[x-18,y-9],[x+11,y-9],[x+23,y+8],[x-10,y+8]],'#3e454c','#828b85');
    ctx.fillStyle='#d3a47e';ctx.fillRect(x-9,y-4,13,2);
    return;
  }
  if(e.type==='cache') {
    block(x-18,y-11,34,25,9,e.flash>0?'#fff0d4':'#ab9d73','#5a5a4e');
    ctx.fillStyle='#e8c679';ctx.fillRect(x-9,y-13,15,2);
    return;
  }
  if(e.type==='railcar') {
    ctx.fillStyle='#303940';ctx.fillRect(0,y+13,W,2);ctx.fillRect(0,y+25,W,2);
    block(x-28,y-13,54,30,12,e.flash>0?'#fff0d4':'#8c9999','#46555a');
  }
  const tank=e.type==='tank'||e.role==='armor';
  if(e.move==='road') {
    ctx.fillStyle='#4b555785';ctx.fillRect(e.origin-86,y-15,173,42);
    ctx.fillStyle='#decda767';ctx.fillRect(e.origin-85,y-12,171,1);ctx.fillRect(e.origin-85,y+24,171,1);
  }
  if(e.type==='crawler') {
    ctx.fillStyle='#423c43';ctx.fillRect(e.origin-86,y+10,172,15);
    ctx.fillStyle='#a28980';ctx.fillRect(e.origin-86,y+11,172,3);
    for(const leg of [-22,22]) { ctx.fillStyle='#a1b49d';ctx.fillRect(x+leg,y+8,6,18); }
  }
  if(tank) {
    for(const tread of [-24,15]) {
      block(x+tread,y-16,11,36,4,'#58575b','#282b31');
      ctx.fillStyle='#a49784';
      for(let i=0;i<5;i++) ctx.fillRect(x+tread+2,y-12+i*6,7,1);
    }
  }
  block(x-20,y-12,36,29,10,e.flash>0?'#fff0d4':tank?'#998b65':'#607276','#413f49');
  oval(x,y,14,10,'#222b35');
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(e.warningAngle??e.aim??0);
  ctx.fillStyle='#a0b1a0';
  ctx.fillRect(-3,-4,22,8);
  ctx.fillStyle='#1b252e';
  ctx.fillRect(15,-4,4,8);
  ctx.restore();
  if(e.warningAngle!==undefined) {
    ctx.save();
    ctx.setLineDash([4,9]);ctx.strokeStyle='#ffd587a0';ctx.lineWidth=1.15;
    ctx.beginPath();ctx.moveTo(x,y+8);ctx.lineTo(x+Math.cos(e.warningAngle)*930,y+8+Math.sin(e.warningAngle)*930);ctx.stroke();
    ctx.restore();
  }
  glow(x,y,11+Math.sin(time*7)*2,'#ff8e567d');
  oval(x,y,3,3,'#ffc188');
}

function drawRotor(e,time) {
  const {x,y}=e, supply=e.type==='supply';
  oval(x+12,y+15,23,14,'#0d151c69');
  polygon([[x-26,y+1],[x-7,y-10],[x+19,y-9],[x+29,y],[x+14,y+12],[x-7,y+10]],e.flash>0?'#fff0cf':e.color,'#322d36',2);
  oval(x+13,y,9,6,'#27384d');
  for(const pos of [-14,13]){
    ctx.save();ctx.translate(x+pos,y-3);ctx.rotate(time*26+pos);
    ctx.fillStyle='#e1edd378';ctx.fillRect(-21,-1.5,42,3);
    ctx.restore();
    oval(x+pos,y-3,3,3,'#f8e8c1');
  }
  if(supply){
    ctx.fillStyle='#18222b';ctx.fillRect(x-9,y+4,16,10);
    ctx.fillStyle='#fff1b7';ctx.font='bold 9px Consolas';ctx.textAlign='center';ctx.fillText('BOX',x-1,y+12);
  }
}

function drawDebris(e,time) {
  const points=Array.from({length:8},(_,i)=>{
    const angle=i*TAU/8+time*.5;
    const r=e.radius*(.72+.23*randomAt(i+e.origin));
    return [e.x+Math.cos(angle)*r,e.y+Math.sin(angle)*r];
  });
  polygon(points,'#665854','#c7a28b',1.5);
  polygon([points[0],points[2],points[3],[e.x-5,e.y-2],points[7]],'#9a8375');
  polygon([points[3],points[5],points[6],[e.x-5,e.y-2]],'#493b42');
}

function drawBoss(b,time,index) {
  const scale=1.05 + index*.052;
  const flash=b.flash>0?'#fff0cf':null;
  const detached=index===7&&b.layer>0;
  if(!detached) {
    if([0,2,3,5].includes(index)) {
      block(b.x-80*scale,b.y-39,154*scale,83,16,flash||b.color,'#383b53');
      polygon([[b.x,b.y-49],[b.x+49,b.y],[b.x,b.y+35],[b.x-49,b.y]],'#344550',b.color,2);
    } else for(const sign of [-1,1]) {
      drawCraft(b.x+sign*63*scale,b.y+12,scale*.83,Math.PI+sign*.25,-sign*.25,{color:flash||'#986b67',time,style:'heavy'});
    }
    drawCraft(b.x,b.y,scale*1.31,Math.PI,Math.sin(time*1.26)*.19,{color:flash||b.color,time,style:'heavy'});
  } else {
    glow(b.x,b.y,85,'#af9dff7b');
    polygon([[b.x,b.y-44],[b.x+48,b.y],[b.x,b.y+43],[b.x-48,b.y]],flash||'#685f92','#ddceff',2);
    oval(b.x,b.y,17,17,'#efe8ff');
  }
  const armorFloor=volleyArmorFloor(b);
  if(b.guard===0||(armorFloor>0&&b.hp<=armorFloor)) {
    ctx.beginPath();ctx.ellipse(b.x,b.y,68,46,0,0,TAU);ctx.strokeStyle='#a9ccff91';ctx.lineWidth=2.5;ctx.stroke();
    glow(b.x,b.y,56,'#7fc8ff47');
  }
  if (b.phase===2) {
    for(const sign of [-1,1]) {
      const x=b.x+sign*(83+Math.sin(time*1.8)*12)*scale;
      const y=b.y+22+Math.cos(time*1.8+sign)*12;
      glow(x,y,22,'#ff815560');
      polygon([[x-10,y],[x,y-10],[x+10,y],[x,y+10]],'#49343a','#ffac84',1.5);
      oval(x,y,3,3,'#fff4aa');
    }
  }
}

function drawBossModule(part,time) {
  const {x,y,role}=part;
  if(role==='wing') drawCraft(x,y,.63,Math.PI,0,{color:part.flash>0?'#fff2da':'#aa7d90',time,style:'heavy',shadow:false});
  else if(role==='relay') {
    polygon([[x-17,y-13],[x+17,y-13],[x+22,y],[x+15,y+14],[x-15,y+14],[x-22,y]],
      part.flash>0?'#fff0d4':'#505672','#c1c8fe',2);
    glow(x,y,19+Math.sin(time*8)*3,'#b2abff8a');
    oval(x,y,6,6,'#e8e2ff');
  } else drawTurret(part,time);
  ctx.fillStyle='#0b121c';ctx.fillRect(x-14,y+21,28,4);
  ctx.fillStyle='#ffbb83';ctx.fillRect(x-13,y+22,26*part.hp/part.max,2);
}

function drawBossAttack(attack) {
  if(!attack) return;
  const warning=attack.age<attack.warning;
  ctx.save();
  if(attack.kind==='mines') {
    const arm=clamp(attack.age/attack.warning,0,1);
    for(const {x,y} of attack.mines) {
      glow(x,y,23,attack.color+'8c');
      polygon([[x,y-11],[x+10,y-4],[x+10,y+5],[x,y+11],[x-10,y+5],[x-10,y-4]],'#302735',attack.color,1.8);
      oval(x,y,3,3,'#fff3b1');
      ctx.strokeStyle=attack.color;
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(x,y,16,-Math.PI/2,-Math.PI/2+TAU*arm);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  for(const beam of attack.beams) {
    const angle=bossBeamAngle(beam,attack);
    const ux=Math.cos(angle),uy=Math.sin(angle);
    const lineAt=offset=>{
      ctx.beginPath();
      ctx.moveTo(beam.x-uy*offset,beam.y+ux*offset);
      ctx.lineTo(beam.x-uy*offset+ux*bossBeamReach,beam.y+ux*offset+uy*bossBeamReach);
    };
    if(warning) {
      const pulse=.67+.23*Math.sin(attack.age*19);
      ctx.globalAlpha=pulse;
      lineAt(0);
      ctx.strokeStyle=attack.color+'39';ctx.lineWidth=beam.width;ctx.stroke();
      ctx.strokeStyle=attack.color;ctx.lineWidth=1.6;ctx.setLineDash([9,7]);
      for(const offset of [-beam.width/2,beam.width/2]) { lineAt(offset);ctx.stroke(); }
      ctx.setLineDash([]);
      if(beam.from!==beam.to) {
        ctx.strokeStyle=attack.color+'91';
        ctx.setLineDash([3,10]);
        ctx.beginPath();
        ctx.moveTo(beam.x,beam.y);
        ctx.lineTo(beam.x+Math.cos(beam.to)*bossBeamReach,beam.y+Math.sin(beam.to)*bossBeamReach);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.globalAlpha=1;
      glow(beam.x,beam.y,22+17*attack.age/attack.warning,attack.color+'a0');
    } else {
      glow(beam.x,beam.y,54,attack.color+'ad');
      lineAt(0);
      ctx.strokeStyle=attack.color+'48';ctx.lineWidth=beam.width+16;ctx.stroke();
      ctx.strokeStyle=attack.color;ctx.lineWidth=beam.width;ctx.stroke();
      ctx.strokeStyle='#fff6f0';ctx.lineWidth=beam.width*(.45+.08*Math.sin(attack.age*49));ctx.stroke();
      oval(beam.x,beam.y,beam.width*.32,beam.width*.32,'#fffdf4');
    }
  }
  ctx.restore();
}

const supplyColors={bomb:'#ffc376',repair:'#beff91',medal:'#ffdf82',max:'#eabaff'};
const supplyGlyphs={bomb:'B',repair:'+',medal:'★',max:'P'};

function drawSupply(item) {
  const weapon=item.kind==='primary'?weapons[crateWeapon(item)]:item.kind==='secondary'?missiles[crateWeapon(item)]:null;
  const color=weapon?.color??supplyColors[item.kind];
  const {x,y}=item;
  ctx.save();
  if(item.age>supplyLifetime-2.4) ctx.globalAlpha=.53+.47*Math.cos(item.age*16)**2;
  glow(x,y,26,color+'70');
  if(weapon) {
    polygon([[x-12,y-9],[x-6,y-14],[x+10,y-14],[x+15,y-8],[x+15,y+8],[x+9,y+13],[x-11,y+13],[x-15,y+8],[x-15,y-6]],'#101b28',color,2);
    ctx.fillStyle=color;
    const timeLeft=1-(item.age%colorPeriod)/colorPeriod;
    ctx.fillRect(x-10,y+17,20*timeLeft,2);
  } else {
    polygon([[x,y-13],[x+13,y],[x,y+13],[x-13,y]],'#102630',color,2);
  }
  ctx.fillStyle=color;
  ctx.font='bold 13px "Microsoft YaHei", Consolas, monospace';
  ctx.textAlign='center';
  ctx.fillText(weapon?.glyph??supplyGlyphs[item.kind],x,y+4);
  ctx.restore();
}

function drawPlayerShot(shot) {
  const {x,y,radius,color}=shot;
  ctx.save();
  ctx.lineCap='round';
  if(shot.kind==='plasma') {
    if(shot.trail.length>0) {
      ctx.beginPath();
      ctx.moveTo(...shot.trail[0]);
      for(let i=1;i<shot.trail.length;i++) ctx.lineTo(...shot.trail[i]);
      ctx.lineTo(x,y);
      ctx.strokeStyle=color+'54';ctx.lineWidth=radius*3.2;ctx.stroke();
      ctx.strokeStyle=color;ctx.lineWidth=radius*.95;ctx.stroke();
      ctx.strokeStyle='#fff2ff';ctx.lineWidth=1.2;ctx.stroke();
    }
    oval(x,y,radius*.78,radius*.78,'#f7d8ff');
  } else if(shot.kind==='nuclear'||shot.kind==='homing') {
    ctx.translate(x,y);ctx.rotate(Math.atan2(shot.vy,shot.vx)+Math.PI/2);
    polygon([[0,-11],[radius,-3],[radius,8],[-radius,8],[-radius,-3]],color,'#fef5d5',1.1);
    polygon([[-radius+1,6],[0,21],[radius-1,6]],color+'6f');
    oval(0,7,radius*.55,3,'#fff8dc');
  } else {
    const laser=shot.kind==='laser';
    const length=laser?Math.min(.087,shot.age??0):.027;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-shot.vx*length,y-shot.vy*length);
    ctx.strokeStyle=color+'52';ctx.lineWidth=radius*(laser?3.1:2.2);ctx.stroke();
    ctx.strokeStyle=color;ctx.lineWidth=radius*(laser?1.37:1.05);ctx.stroke();
    if(laser) { ctx.strokeStyle='#f4fcff';ctx.lineWidth=radius*.46;ctx.stroke(); }
    else oval(x,y,radius*.55,radius*.55,'#fff4d8');
  }
  ctx.restore();
}

function drawPayload(bomb) {
  const {x,y,radius,fuse,age}=bomb;
  ctx.save();
  if(age<fuse) {
    const t=age/fuse, bombY=mix(bomb.startY,y,t)-Math.sin(Math.PI*t)*34;
    ctx.strokeStyle='#ffca7f72';ctx.lineWidth=1.6;
    ctx.setLineDash([6,9]);
    ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.stroke();
    ctx.setLineDash([]);
    oval(x,y,13,7,'#160b1099');
    ctx.translate(x,bombY);
    ctx.scale(1.13-t*.42,1.13-t*.42);
    ctx.rotate(t*3.8);
    glow(0,0,21,'#ffcc7166');
    polygon([[0,-15],[5,-8],[6,5],[8,11],[-8,11],[-6,5],[-5,-8]],'#c0864b','#ffe5ad',1.5);
    oval(0,-7,2.7,3.7,'#fff4b5');
  } else {
    const elapsed=age-fuse, fade=clamp(1-elapsed/.85,0,1);
    const fire=ctx.createRadialGradient(x,y,0,x,y,radius);
    fire.addColorStop(0,'#fff0ad');
    fire.addColorStop(.22,'#ffcf69');
    fire.addColorStop(.68,'#ff7f335d');
    fire.addColorStop(.95,'#ff6e1938');
    fire.addColorStop(1,'#ffd184');
    ctx.globalAlpha=.69*fade;
    oval(x,y,radius,radius,fire);
    ctx.globalAlpha=fade;
    ctx.strokeStyle='#ffe1a3';ctx.lineWidth=2.6;
    ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.stroke();
    ctx.strokeStyle='#fff3be';ctx.lineWidth=4*fade;
    ctx.beginPath();ctx.arc(x,y,radius*clamp(elapsed/.29,0,1),0,TAU);ctx.stroke();
  }
  ctx.restore();
}

function renderFrame(run,missionIndex,menuTime,isMenu) {
  const mission=missions[missionIndex];
  const t=isMenu?menuTime:run.scroll;
  ctx.save();
  if(!isMenu && run.shake>0) {
    ctx.translate(Math.sin(run.time*120)*run.shake,Math.cos(run.time*98)*run.shake*.6);
  }
  drawTerrain(mission,missionIndex,t,isMenu);
  if(isMenu) {
    ctx.save();
    ctx.strokeStyle='#d9f9d643';
    ctx.lineWidth=1;
    for(const offset of [0,37]){
      ctx.beginPath();
      ctx.arc(W/2,H*.55,145+offset,0,TAU);
      ctx.stroke();
    }
    ctx.setLineDash([2,7]);
    ctx.beginPath();
    ctx.moveTo(W/2,100);ctx.lineTo(W/2,H-44);
    ctx.stroke();
    ctx.restore();
    const hover=Math.sin(t*2.2)*6;
    drawCraft(W*.50,H*.55+hover,2.47,-.18+Math.sin(t*.7)*.065,.16+Math.sin(t)*.38,{time:t,title:true});
    ctx.restore();
    return;
  }
  for (const e of run.enemies) {
    if(e.ground) drawTurret(e,t);
    else if(e.type==='rotor'||e.type==='supply') drawRotor(e,t);
    else if(e.type==='debris') drawDebris(e,t);
    else drawCraft(e.x,e.y,e.size,Math.PI+e.bank*.39,e.bank,{color:e.flash>0?'#fff4b1':e.color,time:t,style:e.type==='dart'?'dart':e.type==='carrier'?'heavy':'fighter'});
    const armorFloor=volleyArmorFloor(e);
    const armored=armorFloor>0&&e.hp<=armorFloor;
    if(armored) {
      ctx.beginPath();ctx.arc(e.x,e.y,e.radius+5,.38,Math.PI-.38);
      ctx.strokeStyle='#a9d7ffa0';ctx.lineWidth=1.7;ctx.stroke();
    }
    if((e.size>=1||armored)&&e.hp<e.max&&e.hp>0) {
      ctx.fillStyle='#0e151ce6';
      ctx.fillRect(e.x-21,e.y+37,42,4);
      ctx.fillStyle=armored?'#8fc6ff':'#ffc28d';
      ctx.fillRect(e.x-20,e.y+38,40*e.hp/e.max,2);
    }
  }
  if(run.boss) {
    drawBoss(run.boss,t,missionIndex);
    for(const part of activeBossParts(run.boss)) drawBossModule(part,t);
    drawBossAttack(run.boss.attack);
  }
  for(const bomb of run.payloads) drawPayload(bomb);
  for(const item of run.items) drawSupply(item);
  for(const p of run.players) {
    if(!p.hull) continue;
    if(p.invincible<=0 || Math.floor(p.invincible*15)%2===0) {
      drawCraft(p.x,p.y,.68,p.bank*.12,p.bank,{time:t,wing:p.id===1,upgraded:p.power===mainMax,trim:weapons[p.weapon].color});
    }
    if(run.players.length===2) {
      ctx.font='bold 13px Consolas, monospace';
      ctx.textAlign='center';
      ctx.fillStyle='#071219db';
      ctx.fillRect(p.x-13,p.y+29,26,15);
      ctx.fillStyle=p.id===0?'#a5ffe5':'#ffce92';
      ctx.fillText((p.id+1)+'P',p.x,p.y+41);
    }
  }
  for(const shot of run.shots) drawPlayerShot(shot);
  for (const shot of run.hostile) {
    const size=shot.radius;
    oval(shot.x,shot.y,size+2.5,size+2.5,shot.color+'58');
    oval(shot.x,shot.y,size,size,shot.color);
    oval(shot.x-1,shot.y-1,size*.56,size*.56,'#fff3cc');
  }
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for(const p of run.particles) {
    ctx.globalAlpha=clamp(p.life/p.max,0,1);
    if (p.ring) {
      ctx.strokeStyle=p.color;ctx.lineWidth=2.6;
      ctx.beginPath();ctx.arc(p.x,p.y,p.radius+(1-p.life/p.max)*p.grow,0,TAU);ctx.stroke();
      continue;
    }
    ctx.fillStyle=p.color;
    ctx.fillRect(p.x,p.y,p.radius,p.radius);
  }
  ctx.restore();
  ctx.restore();
}

