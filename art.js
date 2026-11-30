const ink='#211329';
function path(c,points,fill,stroke=ink,width=3){c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function oval(c,x,y,rx,ry,fill,stroke=ink,width=3){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function line(c,pts,color,width=3){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function star(c,x,y,r,fill,rot=0,stroke=ink){path(c,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5+rot-Math.PI/2,s=i%2?r*.46:r;return[x+Math.cos(a)*s,y+Math.sin(a)*s];}),fill,stroke,2);}
const silhouette = [
 [[-36,-28],[-61,-24],[-77,-41],[-70,-17],[-45,-7],[-24,-12]], [[-32,-52],[-62,-38],[-56,-14],[-34,-13]], [[-28,-38],[-65,-41],[-56,-53],[-79,-46],[-61,-20],[-37,-14]], [[-36,-46],[-62,-23],[-73,5],[-48,-4],[-40,3],[-19,-13]],
 [[-32,-34],[-59,-21],[-74,-41],[-67,-12],[-38,-7]], [[-30,-54],[-61,-61],[-47,-44],[-72,-36],[-43,-32]], [[-33,-48],[-71,-42],[-64,-26],[-49,-26],[-41,-16]], [[-30,-61],[-60,-51],[-67,-11],[-41,-15],[-36,-7]],
 [[-33,-44],[-63,-58],[-57,-26],[-74,-17],[-46,-12],[-32,-21]], [[-28,-30],[-55,-27],[-61,-48],[-70,-50],[-66,-23],[-44,-10]], [[-27,-26],[-69,-19],[-74,-48],[-55,-58],[-60,-35],[-38,-40]], [[-25,-55],[-52,-60],[-61,-35],[-46,-19],[-29,-23]],
 [[-25,-58],[-70,-80],[-64,-49],[-75,-30],[-52,-39],[-42,-16],[-20,-24]], [[-30,-60],[-53,-51],[-49,-17],[-37,-11]], [[-25,-51],[-57,-60],[-60,-45],[-37,-26]], [[-31,-37],[-61,-31],[-63,-16],[-40,-20]]
];
export function hero(c,d,x,y,s=1,face=1,t=0,pose='idle',phase=0){
 c.save();c.translate(x,y);c.scale(s*face,s);c.lineCap='round';c.lineJoin='round';
 const {id,color,light}=d, dark='#291b39', bob=Math.sin(t*5+id)*2, stride=pose==='run'?Math.sin(t*21)*10:pose==='win'?Math.sin(t*10+id)*5:0;
 const firing=['attack','air','special','ultimate'].includes(pose);
 if(pose==='air')c.rotate(-.24);
 if(pose==='dodge')c.rotate(.42);
 if(pose==='win')c.rotate(Math.sin(t*4+id)*.065);
 oval(c,0,1,43,8,'#130d2490',null);c.translate(0,bob);
 path(c,silhouette[id],color);
 if([0,4,8,12].includes(id))path(c,[[0,-58],[22,-71],[37,-64],[33,-43],[62,-54],[45,-26],[20,-20]],light);
 if([3,6,8].includes(id)){path(c,[[-33,-46],[-34,-19],[-48,-5],[-24,-7],[-14,3],[1,-9],[16,-3],[34,-21],[29,-47]],color);}
 else{
   path(c,[[-31,-37],[-10,-30],[-12+stride,-9],[-4+stride,-6],[-11+stride,2],[-45+stride,2],[-46+stride,-5],[-28+stride,-14]],color);
   path(c,[[8,-40],[29,-38],[32-stride,-15],[48-stride,-9],[48-stride,0],[14-stride,1],[7-stride,-8]],color);
   line(c,[[-36+stride,-3],[-21+stride,-3]],light,3);line(c,[[26-stride,-4],[39-stride,-4]],light,3);
 }
 const heavy=[4,11].includes(id);
 if(heavy)path(c,[[-45,-66],[-29,-76],[28,-76],[49,-61],[42,-29],[25,-17],[-27,-18],[-43,-35]],color);
 else oval(c,-1,-46,35,32,color);
 oval(c,7,-40,20,21,light,ink,2);
 if([0,4,7,9,11,14].includes(id))path(c,[[-13,-43],[8,-51],[28,-47],[24,-36],[14,-30],[-9,-32]],dark,ink,2);
 if(id===0){
   path(c,[[-33,-83],[-49,-101],[-45,-75],[-34,-69]],light);
   path(c,[[-21,-99],[-30,-127],[-10,-112],[-6,-121],[1,-101],[17,-106],[21,-95]],'#ff9554');
   path(c,[[-37,-91],[-25,-105],[5,-105],[26,-98],[41,-86],[62,-81],[62,-62],[48,-53],[7,-52],[-19,-60],[-36,-70]],color,ink,4);
   path(c,[[3,-71],[30,-65],[62,-68],[48,-54],[11,-54],[-10,-62]],'#ffa276');
   line(c,[[10,-66],[24,-61],[48,-63],[59,-66]],ink);
   path(c,[[36,-64],[42,-65],[39,-59]],'#fff2cc',null);path(c,[[47,-65],[53,-67],[51,-61]],'#fff2cc',null);
   path(c,[[-14,-89],[13,-90],[29,-84],[20,-73],[1,-74]],'#fff294',ink,3);oval(c,14,-81,3.4,7,ink,null);
   line(c,[[-19,-94],[6,-94],[27,-87]],'#a63343',5);oval(c,52,-75,3,2,ink,null);
   path(c,[[-28,-78],[-19,-71],[-26,-67]],'#b93746',null);
 }else if(id===4||id===11||id===14){
   path(c,[[-38,-91],[-23,-105],[24,-105],[41,-91],[42,-65],[27,-56],[-30,-59],[-43,-74]],color,ink,4);
   path(c,[[-34,-88],[-11,-95],[27,-92],[37,-81],[28,-69],[-25,-70]],dark,ink,2);
   line(c,[[-21,-82],[-4,-81]],light,5);line(c,[[7,-81],[26,-84]],light,5);
   if(id===14){oval(c,0,-103,11,10,light);line(c,[[0,-112],[0,-120]],color,4);line(c,[[5,-52],[6,-42],[16,-39]],light,3);}
   if(id===4){path(c,[[-36,-95],[-52,-104],[-45,-84],[-38,-80]],light);path(c,[[24,-102],[38,-114],[41,-91]],light);}
   if(id===11)line(c,[[-31,-100],[-17,-91],[-23,-84],[-11,-76]],'#f3c08b',3);
 }else if(id===15){
   star(c,1,-82,41,color,.08);path(c,[[-3,-115],[-12,-125],[-27,-125],[-24,-113],[-6,-106]],light);path(c,[[-1,-113],[6,-124],[20,-123],[13,-111]],light);
   oval(c,-7,-83,4,7,ink,null);oval(c,14,-83,4,7,ink,null);line(c,[[0,-73],[5,-69],[11,-74]],ink,2);
 }else if(id===13){
   oval(c,0,-77,34,27,light);oval(c,-7,-91,48,27,color);oval(c,-30,-101,10,6,light,null);oval(c,13,-105,11,6,light,null);
   path(c,[[-14,-110],[-19,-125],[-6,-119],[3,-130],[12,-118],[23,-123],[19,-107]],'#ffcb61');
   oval(c,-1,-75,3,6,ink,null);oval(c,18,-76,3,6,ink,null);
 }else{
   const ears=[1,2,8,9,12].includes(id);
   if(ears){path(c,[[-30,-86],[-42,-115],[-19,-107],[-6,-89]],color);path(c,[[9,-93],[30,-117],[38,-111],[34,-81]],color);path(c,[[-32,-105],[-19,-95],[-28,-90]],light,null);path(c,[[29,-107],[31,-91],[20,-94]],light,null);}
   if(id===3)path(c,[[-43,-75],[-40,-99],[-26,-110],[-7,-116],[23,-105],[40,-84],[28,-61],[-24,-61]],color);
   oval(c,0,-80,37,26,id===7?'#fff1ca':color,ink,4);
   if([3,5,9,12].includes(id))path(c,[[-31,-87],[-8,-95],[27,-90],[36,-77],[22,-66],[-19,-68]],dark,ink,2);
   if([1,2,8,10].includes(id))path(c,[[-15,-81],[2,-75],[17,-81],[37,-72],[33,-60],[6,-56],[-13,-64]],light,ink,2);
   const eye=[3,5,9,12].includes(id)?light:ink;
   path(c,[[-19,-87],[-5,-83],[-5,-77],[-17,-78]],eye,null);path(c,[[9,-83],[26,-89],[25,-79],[10,-76]],eye,null);
   if([1,2,8,10].includes(id)){oval(c,29,-69,4,2,ink,null);line(c,[[9,-65],[19,-62],[28,-65]],ink,2);}
   if(id===7){path(c,[[-43,-79],[-39,-105],[-20,-110],[21,-109],[39,-96],[39,-80],[20,-91],[-18,-91]],'#819185');line(c,[[0,-108],[0,-94]],light,4);line(c,[[5,-66],[29,-67]],ink,3);}
   if(id===6){path(c,[[-31,-96],[-55,-100],[-27,-113],[6,-111],[28,-103],[5,-101],[34,-95]],light);line(c,[[-39,-53],[-13,-57],[15,-54],[33,-47]],'#e9fff9',4);}
   if(id===5){line(c,[[-36,-90],[-52,-93],[-63,-86]],'#f654a1',7);line(c,[[-22,-59],[8,-56],[27,-61]],light,6);}
   if(id===9){oval(c,0,-82,44,32,'#c9b7ff23','#dfc6ff',2);star(c,29,-106,8,light,0,null);}
   if(id===10){path(c,[[-29,-100],[-24,-115],[-10,-102],[2,-114],[12,-103]],light);line(c,[[-31,-76],[-23,-72]],'#53723b',4);}
 }
 const reach=firing?17+Math.sin(phase*12)*8:pose==='win'?10+id%5:0;
 path(c,[[-29,-54],[-43,-50],[-54,-36],[-45,-29],[-34,-36],[-24,-41]],color);
 path(c,[[21,-53],[41,-53],[49+reach,-47-reach*.27],[55+reach,-34-reach*.35],[45+reach,-26-reach*.3],[31,-29],[22,-38]],color,ink,4);
 line(c,[[38+reach,-42-reach*.25],[45+reach,-39-reach*.25]],light,3);
 if(id===7){path(c,[[37+reach,-40],[63+reach,-79],[72+reach,-84],[73+reach,-72],[47+reach,-35]],'#cceddd');line(c,[[33+reach,-45],[51+reach,-30]],'#c5a16c',6);}
 if(id===4){path(c,[[33+reach,-50],[65+reach,-50],[75+reach,-43],[73+reach,-28],[40+reach,-27]],'#556a83');oval(c,67+reach,-39,7,7,light);}
 if(id===8){oval(c,59+reach,-38,9,9,'#c4dbff75','#ecf8ff',2);}
 if(id===0){path(c,[[-21,-57],[-10,-54],[-2,-47],[-13,-44],[-20,-51]],'#d94a47',null);line(c,[[9,-48],[23,-45]],'#fff0a8',3);
   line(c,[[43+reach,-33],[47+reach,-29]],'#fbcc9b',3);}
 if(pose==='win'){star(c,50,-115+Math.sin(t*5)*9,9,light,t,null);star(c,-49,-90+Math.cos(t*5)*7,6,color,-t,null);}
 c.restore();
}
const palettes={
 sky:['#21143f','#46296b','#9665ac','#edb0b3','#775198','#30254b'],
 lava:['#27132c','#70323f','#fd7852','#ffcb87','#74384d','#2a192e'],
 city:['#10132d','#232462','#5a3a99','#e88ac9','#302a66','#171b3b'],
 ghost:['#122028','#24454e','#60918a','#bedbb1','#325451','#182d34'],
 cosmic:['#151333','#34205a','#794385','#f478ba','#4a3475','#271c49']
};
function noise(i){return ((Math.sin(i*123.743+3.8)*43758.545)%1+1)%1;}
export function background(c,theme,w,h,t=0){
 const [top,mid,low,sun,far,near]=palettes[theme];c.save();c.scale(w/1000,h/540);
 const grad=c.createLinearGradient(0,0,0,540);grad.addColorStop(0,top);grad.addColorStop(.53,mid);grad.addColorStop(1,low);c.fillStyle=grad;c.fillRect(0,0,1000,540);
 const glow=c.createRadialGradient(723,193,14,723,193,254);glow.addColorStop(0,sun+'a0');glow.addColorStop(1,sun+'00');c.fillStyle=glow;c.fillRect(395,0,605,485);
 for(let i=0;i<57;i++){const x=noise(i+20)*1000,y=noise(i+111)*412;oval(c,x,y,i%6===0?1.7:.75,i%6===0?1.7:.75,i%5===0?'#fbd5fe91':'#f9e9ff47',null);}
 oval(c,747,184,79,79,sun+'ba',null);oval(c,747,184,84,84,null,sun+'4d',2);
 if(theme==='cosmic'){c.save();c.translate(747,184);c.rotate(-.28);oval(c,0,0,157,27,null,'#f2a7d2a0',9);oval(c,0,0,173,34,null,'#f2a7d244',4);c.restore();}
 for(let layer=0;layer<2;layer++){
  for(let i=0;i<9;i++){
   const x=i*137-66+noise(i+layer*13)*57,y=290+noise(i+layer*26)*103+layer*68,k=(61+noise(i+4)*55)*(.9+layer*.2);
   if(theme==='city'||theme==='ghost'){
    const roof=theme==='city' ? [[x,y-68],[x+k*.68,y-68],[x+k*.68,y-54],[x+k,y-54]]:[[x-8,y-45],[x+k*.5,y-134],[x+k+8,y-45],[x+k,y-45]];
    path(c,[...roof,[x+k,550],[x,550]],layer?near:far,null);
    for(let j=0;j<12;j++){const wx=x+10+(j%3)*(k-8)/3,wy=y-31+Math.floor(j/3)*27;c.fillStyle=j%4===0?sun+'a0':top+'90';c.fillRect(wx,wy,theme==='city'?8:10,theme==='city'?3:16);}
    if(theme==='city'&&i%3===1)line(c,[[x+3,y-64],[x+k*.64,y-64]],i%2?'#fc75db':'#66efed',3);
   } else if(theme==='lava'){
    path(c,[[x-76,540],[x,y-34],[x+k*.36,y-110],[x+k*.61,y-112],[x+k, y-22],[x+k+105,540]],layer?near:far,null);
    if(i%3===0)line(c,[[x+k*.45,y-109],[x+k*.49,y-65],[x+k*.71,y-50],[x+k*.85,y+22],[x+k*1.3,540]],'#ff8969aa',4);
   } else{
    const drifting=Math.sin(t*.22+i)*9;
    path(c,[[x-25,y+drifting],[x+k*.16,y-13+drifting],[x+k,y-13+drifting],[x+k+15,y], [x+k*.55,y+k*.71],[x+k*.21,y+k*.84]],layer?near:far,null);
    path(c,[[x-25,y+drifting],[x+k*.16,y-13+drifting],[x+k,y-13+drifting],[x+k+15,y],[x+k*.5,y+7]],layer?far:low+'95',null);
    if(i%3===0){path(c,[[x+13,y-11],[x+13,y-57],[x+25,y-62],[x+25,y-11]],layer?near:far,null);path(c,[[x+47,y-11],[x+47,y-49],[x+58,y-50],[x+59,y-11]],layer?near:far,null);}
   }
  }
 }
 if(theme==='ghost')for(let i=0;i<5;i++){const x=75+i*204+Math.sin(t*.6+i)*24,y=252+Math.cos(t*1.1+i)*25;path(c,[[x-12,y+12],[x-11,y-10],[x,y-19],[x+11,y-11],[x+13,y+13],[x+4,y+8],[x-3,y+14],[x-8,y+8]],'#a4ffe456',null);oval(c,x-4,y-4,1.7,3,top,null);oval(c,x+4,y-4,1.7,3,top,null);}
 for(let i=0;i<30;i++){const x=(noise(i+321)*1130+t*(i%3+1)*4)%1130-65,y=319+noise(i+431)*238;oval(c,x,y,34+noise(i+581)*103,4+noise(i+304)*12,sun+(i%3===0?'33':'19'),null);}
 c.restore();
}
export function portal(c,x,y,rx,ry,t,color='#bc79ff'){
 c.save();c.translate(x,y);c.rotate(-.2);
 const g=c.createRadialGradient(0,0,rx*.15,0,0,ry*1.35);g.addColorStop(0,'#100922');g.addColorStop(.54,'#35125080');g.addColorStop(.72,color+'60');g.addColorStop(1,color+'00');
 oval(c,0,0,rx*1.22,ry*1.22,g,null);
 for(let i=0;i<8;i++){c.beginPath();const a=t*(.9+i*.08)+i*1.52;c.ellipse(0,0,rx*(1+i*.024),ry*(1+i*.027),0,a,a+2.4);c.strokeStyle=i%3===0?'#ffe1ff':color+(i%2?'80':'c0');c.lineWidth=i%3===0?2.8:1.4;c.shadowBlur=12;c.shadowColor=color;c.stroke();}
 c.restore();
}
function platform(c,p,stage,i){
 const {x,y,w}=p,[,mid,low,,far,near]=palettes[stage.theme], thickness=i===0?62:24;
 path(c,[[x,y],[x+w,y],[x+w-15,y+thickness*.7],[x+w*.67,y+thickness],[x+w*.45,y+thickness*.82],[x+w*.30,y+thickness*1.2],[x+15,y+thickness*.55]],near,'#150e28',3);
 for(let j=0;j<w/33;j++){const px=x+9+j*33;path(c,[[px,y+9],[Math.min(px+26,x+w-5),y+9],[Math.min(px+15,x+w-10),y+thickness*.72],[px+4,y+thickness*.38]],j%2?far:mid,null);}
 line(c,[[x+1,y+2],[x+w-1,y+2]],stage.color,5);line(c,[[x+2,y+7],[x+w-2,y+7]],low,2);
}
function ultimateArt(c,id,p,color,size){
 const r=size*(.2+p*.55), a=p*5, beams=4+id%5;
 c.save();c.rotate(id%2?a*.25:-a*.25);c.shadowColor=color;c.shadowBlur=18;
 if([0,11].includes(id)){
  for(let j=0;j<beams+2;j++){const x=(j-beams*.5)*r*.31;path(c,[[x-r*.1,25],[x+r*.02,-r*(.45+noise(j+id)*.6)],[x+r*.15,14]],color,'#fff0a3',2);}
 }else if([1,7].includes(id)){
  for(let j=0;j<beams;j++){c.save();c.rotate(j*6.283/beams);path(c,[[r*.3,2],[r*.84,-12],[r,0],[r*.8,12]],color,'#eefff7',2);c.restore();}
 }else if([2,4,10].includes(id)){
  for(let j=0;j<beams;j++){c.save();c.rotate(j*6.283/beams);line(c,[[r*.22,0],[r*.46,-12],[r*.58,12],[r,0]],color,id===4?10:4);c.restore();}
 }else if([3,9,14].includes(id)){
  for(let j=0;j<4;j++){c.rotate(.64);oval(c,0,0,r*(1-j*.11),r*(.45+j*.12),null,color,3);}
 }else if([8,13].includes(id)){
  for(let j=0;j<beams+1;j++){const theta=j*6.283/(beams+1);oval(c,Math.cos(theta)*r,Math.sin(theta)*r*.68,10+j,11+j,color+'44',color,2);}
 }else{
  for(let j=0;j<beams+1;j++){const theta=j*6.283/(beams+1);star(c,Math.cos(theta)*r,Math.sin(theta)*r*.75,10+j,color,a+j,'#fff3cd');}
 }
 c.restore();
}
export function renderMatch(c,m,t,shake=true){
 c.save();background(c,m.stage.theme,1000,540,t);
 if(shake&&m.shake)c.translate(Math.sin(t*155)*m.shake*.7,Math.cos(t*139)*m.shake*.46);
 m.platforms.forEach((p,i)=>platform(c,p,m.stage,i));
 if(m.event===0){portal(c,306,365,23,51,t);portal(c,694,365,23,51,-t,'#68cfff');}
 if(m.event===1){for(let i=0;i<23;i++)oval(c,noise(i+21)*1000,540-(t*38+noise(i+40)*540)%540,2,5,'#94f7e477',null);}
 if(m.event===4){c.fillStyle='#f34f6943';c.fillRect(0,0,28,540);c.fillRect(972,0,28,540);}
 if(m.event===5&&m.pickup){oval(c,500,259,37,37,'#ffe16744',null);star(c,500,259+Math.sin(t*5)*6,30,'#ffe68a',t,'#fff7c9');}
 if((m.event===3||m.stage.theme==='lava'&&m.panic)&&m.hazardX){const x=m.hazardX;line(c,[[x,229],[x,417]],'#ff9a6560',2);oval(c,x,416,42,7,'#ff583c64','#ffaf76',2);if(m.hazard<.75){const y=415-(m.hazard-.22)*750;line(c,[[x-45,y-115],[x,y]],'#ff7b4380',14);oval(c,x,y,16,16,'#ffc48d','#ff6840',4);}}
 for(const s of m.projectiles){
  c.save();c.translate(s.x,s.y);c.shadowColor=s.color;c.shadowBlur=13;const a=s.age*9;
  if(['star','nova','clock'].includes(s.kind)){star(c,0,0,s.r,s.color,a,'#fcf1ff');if(s.kind==='clock'){oval(c,0,0,s.r,s.r,null,s.color,2);line(c,[[0,-s.r*.7],[0,0],[s.r*.45,3]],'#fff4db',3);}}
  else if(s.kind==='bone'){c.rotate(a);c.fillStyle='#fff1cd';c.fillRect(-12,-4,24,8);for(const x of [-12,12])for(const y of [-5,5])oval(c,x,y,6,6,'#fff1cd',null);}
  else if(s.kind==='ice'){path(c,[[-s.r,0],[0,-s.r],[s.r*1.2,-5],[s.r,8],[0,s.r]],s.color,'#e7ffff',2);}
  else if(s.kind==='minion'){oval(c,0,6,10,14,'#fff1c3');oval(c,0,-8,s.r,12,s.color);oval(c,6,-12,6,3,'#fff0ce',null);}
  else if(['quake','well','wind'].includes(s.kind)){for(let j=0;j<4;j++){c.beginPath();c.ellipse(0,s.kind==='wind'?j*10-13:0,s.r*(.3+j*.21),s.kind==='quake'?s.r*.22:s.r*(.3+j*.21),0,a+j,a+j+4.2);c.strokeStyle=s.color;c.lineWidth=3;c.stroke();}}
  else{oval(c,0,0,s.r,s.r*.78,s.color+'7e',s.color,3);oval(c,-3,-4,s.r*.39,s.r*.35,s.kind==='shadow'?'#392247':'#fff1de85',null);}
  c.restore();
 }
 for(const f of m.fighters){
  if(f.out||!f.stocks)continue;
  if(f.x<15||f.x>985||f.y<25||f.y>565){const x=Math.max(18,Math.min(982,f.x)),y=Math.max(30,Math.min(518,f.y-22));oval(c,x,y,14,14,'#231932',f.data.color,2);c.fillStyle=f.data.light;c.font='800 11px system-ui';c.textAlign='center';c.fillText(f.i?'2':'1',x,y+4);}
  c.save();if(f.immune&&Math.sin(t*58)>0)c.globalAlpha=.46;
  const pose=f.dodge?'dodge':f.anim?f.move:f.ground<0?'air':Math.abs(f.vx)>42?'run':'idle';
  hero(c,f.data,f.x,f.y,.51,f.face,t,pose,f.anim);
  if(f.shield)oval(c,f.x,f.y-28,34,39,'#81d7ff40','#99e8ff',3);
  if(f.freeze)path(c,[[f.x-27,f.y-12],[f.x-30,f.y-47],[f.x,f.y-70],[f.x+25,f.y-47],[f.x+31,f.y-7]],'#a1efff77','#d8fbff',2);
  if(f.poison)for(let i=0;i<5;i++)oval(c,f.x+Math.sin(t*4+i*3)*22,f.y-7-(t*32+i*11)%61,3,3,'#baf75d',null);
  c.font='800 12px system-ui';c.textAlign='center';c.fillStyle=f.i?'#ff93aa':'#f3d5ff';c.fillText(f.i?(m.mode==='local'?'P2':m.mode==='training'?'DUMMY':'CPU'):'P1',f.x,f.y-73);
  c.restore();
 }
 for(const e of m.effects){
  const p=e.t/e.life; c.save();c.globalAlpha=1-p;c.translate(e.x,e.y);
  if(e.kind==='text'){c.font='900 17px system-ui';c.textAlign='center';c.fillStyle=e.color;c.strokeStyle='#25132c';c.lineWidth=3;c.strokeText(e.label,0,-p*44);c.fillText(e.label,0,-p*44);}
  else if(e.kind==='beam'){oval(c,0,0,e.size*.52,9+p*8,e.color,'#fff1ff',3);}
  else if(e.kind==='slash'){c.beginPath();c.ellipse(0,0,e.size*.56,23,0,-2.1+p*2,1.5+p*2);c.strokeStyle=e.color;c.lineWidth=7*(1-p)+1;c.stroke();}
  else if(e.kind==='ring'){oval(c,0,0,e.size*(.28+p*.57),e.size*(.22+p*.45),null,e.color,4);}
  else{
   if(e.fighter!==undefined)ultimateArt(c,e.fighter,p,e.color,e.size);
   const count=e.kind==='ultimate'?23:10;
   for(let i=0;i<count;i++){const a=i*6.283/count;const r=e.size*(.13+p*.62)*(.45+noise(i+27)*.66);star(c,Math.cos(a)*r,Math.sin(a)*r,Math.max(1,(1-p)*(e.kind==='ultimate'?11:5)*(.65+noise(i))),i%3===0?'#fff2bc':e.color,i+p,null);}
   if(e.label){c.font='900 28px system-ui';c.textAlign='center';c.strokeStyle='#1a0e30';c.lineWidth=7;c.fillStyle='#fff4c0';c.strokeText(e.label,0,-80-p*12);c.fillText(e.label,0,-80-p*12);}
  }
  c.restore();
 }
 c.restore();
}
