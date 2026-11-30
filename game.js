export const roster = [
 ['Lava Lizard','The Magma Menace','#ff6842','#ffc65b','Brawler',4,5,3,4,'Fireball','Throws a fireball that bursts on impact.','Caldera Crash'],
 ['Frost Fang','The Arctic Hunter','#70d9ff','#ddfaff','Controller',4,3,5,3,'Ice Shard','A sharp ice blast briefly freezes the target.','Absolute Zero'],
 ['Volt Fox','The Living Lightning','#ffd242','#fff49b','Speedster',6,3,3,2,'Flash Dash','Rushes forward in a streak of lightning.','Thunder Circuit'],
 ['Phantom','The Rift Walker','#b187ff','#e5cbff','Trickster',5,3,4,2,'Phase Step','Teleports to the far side of a nearby rival and strikes.','Beyond the Veil'],
 ['Mecha Rex','The Steel Colossus','#83a6b5','#64ffd7','Heavy',2,6,6,6,'Pulse Cannon','Fires an instant laser across the arena.','Reactor Overload'],
 ['Mochi Ninja','The Soft Strike','#fa83bd','#ffd9ea','Speedster',6,2,3,2,'Sticky Star','A quick shuriken sticks and slows the target.','Sugarstorm'],
 ['Cyclone','The Eye of the Storm','#64e2d4','#d0fff5','Controller',5,3,5,3,'Twister','Sends a slow-moving tornado that lifts rivals.','Tempest Crown'],
 ['Bone Knight','The Last Sentinel','#e7dcb0','#a7e282','Duelist',3,5,5,5,'Bone Toss','Lobs an arcing bone over platforms.','Graveblade'],
 ['Bubble Dragon','The Pop Star','#63b9ff','#e9d6ff','Trickster',4,3,4,3,'Bubble Trap','Floats upward and fires a bubble that suspends rivals.','Bubble Kingdom'],
 ['Cosmo Cat','The Gravity Thief','#9e86ff','#ffc9ff','Controller',4,4,5,3,'Gravity Well','Pulls nearby rivals toward a field before it collapses.','Event Horizon'],
 ['Venom','The Toxic Stinger','#8ee450','#ecff9e','Speedster',5,3,4,3,'Toxic Dart','Poisons a rival, stacking damage for several seconds.','Venom Bloom'],
 ['Stone Titan','The Mountain That Moves','#d79a76','#ffd595','Heavy',2,6,3,6,'Seismic Slam','Strikes both sides after a brief windup.','Fault Line'],
 ['Shadow Bat','The Midnight Glider','#a47eea','#f99fce','Trickster',5,3,5,2,'Shadow Glide','Glides forward under cover of shadows and clips nearby rivals.','Nightwing'],
 ['Mushroom King','The Forest Monarch','#ff786b','#fff2bf','Controller',3,4,5,4,'Spore Guard','Plants a mushroom minion that advances and springs at rivals.','Royal Harvest'],
 ['Clockwork','The Timekeeper','#f1b553','#90eee1','Controller',3,4,4,4,'Stolen Seconds','Sends a short-range pulse that slows movement and jumps.','Midnight Chime'],
 ['Star Sprout','The Pocket Supernova','#f9d968','#b6f68e','Trickster',4,4,5,3,'Bounce Star','Throws a bouncing star that explodes on impact.','Supernova']
].map(([name,title,color,light,role,speed,power,range,weight,special,description,ultimate],id)=>({id,name,title,color,light,role,speed,power,range,weight,special,description,ultimate}));

export const stages = [
 {name:'Sky Ruins',icon:'☁',theme:'sky',detail:'Ancient islands above the clouds',color:'#a992fd',gravity:1, platforms:[[230,410,540],[273,315,138],[590,315,138],[436,236,128]]},
 {name:'Volcano Valley',icon:'▲',theme:'lava',detail:'Molten cliffs and sudden eruptions',color:'#ff754e',gravity:1.05, platforms:[[253,420,494],[126,338,142],[732,338,142],[407,307,186]]},
 {name:'Neon City',icon:'▥',theme:'city',detail:'A skyline lit by electric signs',color:'#5affdf',gravity:1, platforms:[[192,421,616],[261,318,146],[466,250,144],[671,357,118]]},
 {name:'Haunted Castle',icon:'♜',theme:'ghost',detail:'Spectral halls and a drifting platform',color:'#a2eaa1',gravity:1, platforms:[[208,419,584],[230,305,135],[440,268,120],[640,305,135]]},
 {name:'Cosmic Arena',icon:'✦',theme:'cosmic',detail:'An orbital ring with lighter gravity',color:'#f58dea',gravity:.73, platforms:[[300,413,400],[124,329,153],[723,329,153],[414,240,172]]}
];

export const controls = [
 {left:'KeyA',right:'KeyD',jump:'KeyW',drop:'KeyQ',attack:'KeyF',special:'KeyG',shield:'KeyS'},
 {left:'ArrowLeft',right:'ArrowRight',jump:'ArrowUp',drop:'KeyN',attack:'KeyJ',special:'KeyK',shield:'KeyL'}
];
export const events = ['Twin Portals','Low Gravity','Platform Shift','Meteor Shower','Closing Rift','Giant Power-Up'];
const clamp = (x,a,b)=>Math.max(a,Math.min(x,b));
const approach = (x,y,n)=>x<y?Math.min(x+n,y):Math.max(x-n,y);
const fighter = (data,i)=>({data,i,x:i?640:360,y:395,vx:0,vy:0,face:i?-1:1,damage:0,stocks:3,meter:0,jumps:2,ground:-1,drop:0,cd:0,special:0,stun:0,immune:0,dodge:0,dodgeCd:0,freeze:0,slow:0,poison:0,float:0,warp:0,anim:0,move:'',shield:false,guard:100,out:0,combo:0,comboTime:0});
export class Match {
 constructor({ids=[0,1],stage=0,mode='cpu',difficulty=1,panic=true,signal=()=>{},random=Math.random}={}) {
  this.fighters=ids.map((id,i)=>fighter(roster[id],i)); this.stage=stages[stage]; this.mode=mode; this.difficulty=difficulty; this.panic=panic; this.signal=signal; this.random=random;
  this.time=0; this.countdown=2.5; this.winner=null; this.finish=0; this.projectiles=[]; this.effects=[]; this.platforms=this.stage.platforms.map(([x,y,w])=>({x,y,w,dx:0})); this.event=-1; this.eventTime=0; this.nextEvent=30; this.warning=-1; this.hazard=0; this.shake=0; this.hitstop=0; this.aiClock=0; this.aiMove={}; this.lastEvent=-1;
 }
 effect(x,y,color,size=50,kind='hit',label='') {this.effects.push({x,y,color,size,kind,label,t:0,life:kind==='ultimate'?1.15:kind==='text'?.75:.42});}
 hit(target,owner,damage,force,dir,lift=.58,status='') {
  if(target.immune>0||target.out||!target.stocks)return false;
  const blocked=target.shield&&target.guard>0;
  if(blocked){target.guard=Math.max(0,target.guard-damage*3); if(!target.guard){target.stun=.65;target.shield=false;} this.effect(target.x,target.y-26,'#90e8ff',47,'ring');this.signal('shield');return true;}
  target.damage+=damage;
  if(status==='freeze')target.freeze=.52;
  if(status==='slow')target.slow=1.8;
  if(status==='poison')target.poison=3;
  const impulse=(force+target.damage*4.8)/(0.82+target.data.weight*.065);
  target.vx=dir*impulse; target.vy=-impulse*lift; target.ground=-1; target.stun=clamp(impulse/2050,.12,.58);
  if(owner){if(owner.move!=='ultimate'||!owner.anim)owner.meter=Math.min(100,owner.meter+damage*1.35);owner.combo++;owner.comboTime=.65;}
  target.meter=Math.min(100,target.meter+damage*.6);
  this.hitstop=damage>=18?.064:.035;this.shake=damage>=18?12:5;
  this.effect(target.x,target.y-25,owner?.data.color||'#ff9664',damage>=18?95:59);
  this.effect(target.x,target.y-55,'#ffffff',20,'text','+'+damage+'%');this.signal(damage>=18?'heavy':'hit');
  return true;
 }
 rangeHit(p,q,range,damage,force,{back=false,lift=.58,status='',height=64}={}) {
  const dx=q.x-p.x;
  if(Math.abs(dx)<range&&Math.abs(q.y-p.y)<height&&(back||dx*p.face>-14))return this.hit(q,p,damage,force,Math.sign(dx)||p.face,lift,status);
  return false;
 }
 shot(p,{speed=430,vy=0,g=0,r=14,damage=12,force=215,life=1.5,kind='orb',status='',bounce=0,lift=.55}={}) {
  this.projectiles.push({owner:p.i,x:p.x+p.face*29,y:p.y-30,vx:p.face*speed,vy,g,r,damage,force,life,kind,status,bounce,lift,color:p.data.color,age:0});
 }
 attack(p,q,special,ultimate=false) {
  const d=p.data;
  if(ultimate){p.meter=0;p.move='ultimate';p.anim=.85;p.cd=.7;p.immune=.45;this.effect(p.x,p.y-40,d.color,240,'ultimate',d.ultimate);this.effects.at(-1).fighter=d.id;this.signal(p.i===0?'playerUltimate':'ultimate');
   const old=this.projectiles.length;
   this.ability(p,q,true);
   for(let i=old;i<this.projectiles.length;i++){this.projectiles[i].damage+=11;this.projectiles[i].force+=200;this.projectiles[i].r*=1.4;}
   this.rangeHit(p,q,170+d.range*9,23+d.power,470,{back:true,height:125,lift:.68});return;
  }
  if(special){if(p.special>0)return;p.special=1.02;p.cd=.29;p.anim=.34;p.move='special';this.effect(p.x+p.face*26,p.y-29,d.color,53,'ring');this.signal('special');this.ability(p,q,false);return;}
  const air=p.ground<0;p.cd=.24+(7-d.speed)*.016;p.anim=.26;p.move=air?'air':'attack';this.signal('swing');
  const range=43+d.range*8+(air?9:0);
  this.effect(p.x+p.face*range*.53,p.y-(air?19:29),d.light,range*.77,air?'ring':'slash');
  this.rangeHit(p,q,range,5+d.power+(air?2:0),145+d.power*23,{lift:air?(p.vy>120?-.29:.8):.54,height:air?66:47,back:air});
 }
 ability(p,q,ult) {
  const boost=ult?1.4:1;
  switch(p.data.id){
   case 0:this.shot(p,{damage:14,kind:'fire',r:18,force:265});break;
   case 1:this.shot(p,{speed:540,damage:10,kind:'ice',status:'freeze'});break;
   case 2:p.vx=p.face*790;this.shot(p,{speed:690,life:.22,r:34,kind:'bolt',damage:13});break;
   case 3:if(Math.abs(q.x-p.x)<360*boost){p.x=clamp(q.x+p.face*45,156,844);p.y=clamp(q.y,120,420);p.ground=-1;p.face*=-1;}else p.x=clamp(p.x+p.face*135,145,855);p.immune=.24;this.rangeHit(p,q,108,16,260,{back:true});break;
   case 4:this.effect(p.x+p.face*155,p.y-27,p.data.light,310*boost,'beam');this.rangeHit(p,q,350*boost,16,300,{height:41});break;
   case 5:this.shot(p,{speed:660,damage:9,kind:'star',r:11,status:'slow'});if(ult)this.shot(p,{speed:600,vy:-130,kind:'star',status:'slow'});break;
   case 6:this.shot(p,{speed:210,r:32,kind:'wind',lift:1.25,force:230,life:2});break;
   case 7:this.shot(p,{speed:350,vy:-330,g:760,kind:'bone',damage:16});break;
   case 8:p.vy=-390;p.float=1.2;this.shot(p,{speed:245,vy:-30,r:24,kind:'bubble',damage:10,status:'freeze',lift:1.2});break;
   case 9:this.shot(p,{speed:115,r:105*boost,kind:'well',damage:14,life:.95,force:300});break;
   case 10:this.shot(p,{speed:560,r:11,kind:'toxic',damage:9,status:'poison'});break;
   case 11:this.shot(p,{speed:0,r:135*boost,kind:'quake',damage:19,force:365,life:.44});break;
   case 12:p.float=1.12;p.vx=p.face*590;p.vy=-180;this.shot(p,{speed:540,r:32,life:.36,kind:'shadow',damage:14});break;
   case 13:this.shot(p,{speed:145,g:830,r:21,kind:'minion',damage:13,bounce:8,life:3});if(ult)this.shot(p,{speed:-165,g:830,r:23,kind:'minion',bounce:8,life:3});break;
   case 14:this.shot(p,{speed:160,r:49,kind:'clock',life:.75,damage:11,status:'slow'});break;
   case 15:this.shot(p,{speed:325,vy:-165,g:730,r:21,kind:'nova',bounce:4,life:2.3,damage:17,force:330});break;
  }
 }
 cpu(p,q,dt) {
  this.aiClock-=dt;
  if(this.aiClock>0)return {...this.aiMove,jump:false,attack:false,special:false};
  this.aiClock=[.18,.115,.072][this.difficulty];
  const dx=q.x-p.x,dy=q.y-p.y,edge=p.x<240||p.x>760, recover=p.y>426||edge&&p.ground<0;
  const aim=recover?500-p.x:dx;
  const intent={left:aim<-23,right:aim>23,jump:recover&&p.vy>-140||dy<-48&&Math.abs(dx)<235||p.ground>=0&&this.random()<.07,attack:!recover&&Math.abs(dx)<48+p.data.range*9&&Math.abs(dy)<63&&this.random()<[.50,.77,.95][this.difficulty],special:!recover&&Math.abs(dx)<(p.data.range>=4?305:140)&&Math.abs(dy)<85&&this.random()<[.08,.18,.32][this.difficulty],shield:!recover&&this.difficulty>0&&q.anim>.12&&Math.abs(dx)<92&&this.random()<[0,.18,.36][this.difficulty]};
  if(!recover&&p.meter===100&&Math.abs(dx)<165){intent.attack=true;intent.special=true;}
  this.aiMove=intent;return intent;
 }
 step(dt,inputs=[{},{}]) {
  for(const e of this.effects)e.t+=dt;
  this.effects=this.effects.filter(e=>e.t<e.life);this.shake=Math.max(0,this.shake-dt*38);
  if(this.winner!==null||this.finish>0){if(this.finish>0){this.finish-=dt;if(this.finish<=0)this.winner=this.pendingWinner;}return;}
  if(this.countdown>0){this.countdown=Math.max(0,this.countdown-dt);return;}
  if(this.hitstop>0){this.hitstop-=dt;return;}
  this.time+=dt;this.updateArena(dt);
  const [a,b]=this.fighters;
  const opponent=this.mode==='local'?inputs[1]:this.mode==='training'?{}:this.cpu(b,a,dt);
  this.updateFighter(a,b,inputs[0]||{},dt);this.updateFighter(b,a,opponent||{},dt);this.updateShots(dt);
 }
 updateFighter(p,q,input,dt) {
  if(this.finish>0)return;
  if(p.out>0){p.out-=dt;if(p.out<=0){p.out=0;p.x=p.i?640:360;p.y=195;p.vx=0;p.vy=0;p.damage=0;p.jumps=2;p.ground=-1;p.immune=1.35;p.guard=100;p.stun=p.freeze=p.slow=p.poison=p.float=0;}return;}
  for(const key of ['drop','cd','special','stun','immune','dodge','dodgeCd','freeze','slow','poison','float','warp','anim','comboTime'])p[key]=Math.max(0,p[key]-dt);
  if(!p.comboTime)p.combo=0;
  if(p.poison)p.damage+=dt*5.5;
  const dir=Number(!!input.right)-Number(!!input.left);
  const active=!p.stun&&!p.freeze;
  const moving=p.ground>=0;
  const startedShield=p.shield;
  p.shield=!!(input.shield&&active&&p.guard>0&&!p.dodge&&moving&&!p.anim);
  p.guard=clamp(p.guard+(p.shield?-24:33)*dt,0,100);
  if(active&&input.shield&&dir&&!p.dodgeCd&&(!startedShield||input.dodge)){p.dodge=.23;p.dodgeCd=.72;p.immune=Math.max(p.immune,.25);p.vx=dir*510;p.face=dir;p.shield=false;this.effect(p.x,p.y-22,'#bde8ff',42,'ring');}
  if(active&&!p.shield&&!p.dodge){
   if(dir&&!p.anim)p.face=dir;
   const speed=(172+p.data.speed*34)*(p.slow?.49:1);
   if(!(p.anim>.12&&(p.data.id===2||p.data.id===12)&&p.move==='special'))p.vx=approach(p.vx,dir*speed,(dir?2550:moving?2300:900)*dt);
   if(input.jump&&p.jumps>0){p.vy=-(p.jumps===2?615:530)*(p.slow?.73:1);p.jumps--;p.ground=-1;this.effect(p.x,p.y,p.data.light,34,'ring');this.signal('jump');}
   if(input.drop&&p.ground>0){p.drop=.22;p.ground=-1;p.y+=10;}
   const ultimate=p.meter>=100&&(input.ultimate||input.attack&&input.special);
   if(!p.cd&&(ultimate||input.attack||input.special))this.attack(p,q,!!input.special,ultimate);
  }
  const previous=p.y;
  if(p.ground>=0)p.x+=this.platforms[p.ground].dx;
  if(!p.freeze){p.x+=p.vx*dt;p.vy+=1450*this.stage.gravity*(this.event===1?.43:1)*(p.float?.28:1)*dt;p.y+=p.vy*dt;}
  p.ground=-1;
  for(let i=0;i<this.platforms.length;i++){
   const {x,y,w}=this.platforms[i];
   if(p.vy>=0&&previous<=y+2&&p.y>=y&&p.x>x-9&&p.x<x+w+9&&(!p.drop||i===0)){p.y=y;p.vy=0;p.jumps=2;p.ground=i;break;}
  }
  if(this.event===0&&!p.warp&&Math.abs(p.y-381)<62&&(Math.abs(p.x-306)<24||Math.abs(p.x-694)<24)){p.x=p.x<500?694:306;p.vx*=.65;p.warp=1.2;this.effect(p.x,p.y-25,'#e0a2ff',70,'ring');this.signal('special');}
  const limit=this.event===4?102:0;
  if(p.x< -75+limit||p.x>1075-limit||p.y>620-limit*.45||p.y< -145+limit*.4)this.ringOut(p);
 }
 ringOut(p) {
  this.shake=17;this.effect(clamp(p.x,30,970),clamp(p.y-22,28,512),p.data.color,108,'ring');this.signal('ko');
  if(this.mode==='training'){p.out=.65;return;}
  p.stocks--;p.out=.92;
  if(!p.stocks){this.finish=.68;this.pendingWinner=1-p.i;this.effect(clamp(p.x,70,930),clamp(p.y-35,62,470),'#ffe295',140,'ultimate','RIFT OUT!');}
 }
 updateShots(dt) {
  for(const s of this.projectiles){
   s.age+=dt;s.vy+=s.g*dt;s.x+=s.vx*dt;const previous=s.y;s.y+=s.vy*dt;
   if(s.bounce&&s.vy>0)for(const p of this.platforms)if(s.x>p.x&&s.x<p.x+p.w&&previous+s.r<=p.y+4&&s.y+s.r>=p.y){s.y=p.y-s.r;s.vy=s.kind==='minion'?-175:-Math.max(190,Math.abs(s.vy)*.78);s.bounce--;break;}
   const q=this.fighters[1-s.owner], owner=this.fighters[s.owner];
   const dist=Math.hypot(q.x-s.x,q.y-25-s.y);
   if(s.kind==='well'&&dist<s.r+47&&dist>10&&!q.immune&&!q.out){q.x+=clamp(s.x-q.x,-140,140)*dt*2.1;q.vy-=dt*130;}
   const armed=s.kind==='well'?s.age>.72:s.kind==='quake'?s.age>.26:true;
   if(armed&&dist<s.r+18&&this.hit(q,owner,s.damage,s.force,Math.sign(q.x-s.x)||owner.face,s.lift,s.status)){this.effect(s.x,s.y,s.color,s.r*2,'ring');s.life=0;}
  }
  this.projectiles=this.projectiles.filter(s=>s.age<s.life&&s.x>-140&&s.x<1140&&s.y<660);
 }
 updateArena(dt) {
  if(this.panic&&this.time>=this.nextEvent-3&&this.warning<0&&this.time<this.nextEvent){this.warning=(this.lastEvent+1+Math.floor(this.random()*5))%6;if(this.lastEvent<0)this.warning=Math.floor(this.random()*6);this.signal('warning');}
  if(this.panic&&this.time>=this.nextEvent){this.event=this.warning>=0?this.warning:0;this.lastEvent=this.event;this.warning=-1;this.nextEvent+=30;this.eventTime=8;this.hazard=0;this.pickup=this.event===5;this.signal('warning');}
  if(this.eventTime>0){this.eventTime-=dt;if(this.eventTime<=0)this.event=-1;}
  for(let i=0;i<this.platforms.length;i++){
   const p=this.platforms[i], base=this.stage.platforms[i], old=p.x;
   p.x=base[0]+(i===2&&this.stage.theme==='ghost'?Math.sin(this.time*1.3)*86:0)+(i===1&&this.event===2?Math.sin((8-this.eventTime)*1.15)*103:0);
   p.w=i===0&&this.event===4?base[2]*.72:base[2];p.x+=(base[2]-p.w)/2;p.dx=p.x-old;
  }
  if(this.event===3||this.stage.theme==='lava'&&this.panic){
   this.hazard-=dt;
   if(this.hazard<=0){this.hazard=this.event===3?.78:5.4;this.hazardX=260+this.random()*480;this.hazardHit=false;}
   if(this.hazard<.24&&!this.hazardHit){
    this.hazardHit=true;this.effect(this.hazardX,395,'#ff865a',108,'ring');this.shake=8;
    for(const f of this.fighters)if(Math.abs(f.x-this.hazardX)<51&&f.y>220)this.hit(f,null,12,230,f.x>this.hazardX?1:-1,.96);
   }
  }
  if(this.event===5&&this.pickup)for(const f of this.fighters)if(!f.out&&Math.hypot(f.x-500,f.y-270)<43){f.meter=100;this.pickup=false;this.effect(500,260,'#ffe382',94,'ring');this.signal('ultimate');}
 }
}
