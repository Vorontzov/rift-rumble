import {Match,controls,events,roster,stages} from './game.js';
import {background,hero,portal,renderMatch} from './art.js';
const $=id=>document.getElementById(id);
const prefs={panic:true,sfx:true,music:true,shake:true,difficulty:1,touch:true,wins:0,trophies:0,ultimates:0,localWins:0};
try{Object.assign(prefs,JSON.parse(localStorage.getItem('rift-rumble.v1'))||{});}catch{}
const save=()=>{try{localStorage.setItem('rift-rumble.v1',JSON.stringify(prefs));}catch{}};
const modes=[['quick','◈','Quick Battle'],['cpu','⚡','Versus CPU'],['local','♟','Local Multiplayer'],['training','◎','Training'],['tournament','♜','Tournament']];
let mode='cpu',ids=[0,1],pick=0,stage=0,match=null,paused=false,shownWinner=false,round=0,bracket=[],modalKind='',audio=null,beat=0;
const keys=new Set(),pressed=new Set(),touchKeys=new Map();
let attackHold=null,ultimateHold=null;
const superDelay=.38,ultimateDelay=2;
function clearInput(){keys.clear();pressed.clear();touchKeys.clear();physicalKeys.clear();attackHold=ultimateHold=null;}
const context=$('game').getContext('2d'), preview=$('preview').getContext('2d'), titleArt=$('titleArt').getContext('2d');
const allKeys=new Set(controls.flatMap(Object.values));
const soloKeys={ArrowLeft:'KeyA',ArrowRight:'KeyD',ArrowUp:'KeyW'};
const keyLabel=code=>({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'})[code]||code.replace('Key','');
const physicalKeys=new Map();
const p2Name=()=>mode==='local'?'P2':mode==='training'?'Dummy':'CPU';
const styleTone=d=>'--tone:'+d.color;
let musicTimer;
function audioStart(){
 if(!audio){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;try{audio=new Audio();}catch{return;}}
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 if(!musicTimer)musicTimer=setInterval(musicNote,180);
}
function tone(freq,end,seconds,volume,type='triangle',delay=0){
 if(!audio||audio.state!=='running')return;
 const time=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(freq,time);o.frequency.exponentialRampToValueAtTime(end,time+seconds);
 g.gain.setValueAtTime(volume,time);g.gain.exponentialRampToValueAtTime(.001,time+seconds);o.connect(g).connect(audio.destination);o.start(time);o.stop(time+seconds);
}
function musicNote(){
 if(!prefs.music||paused||document.hidden)return;
 const progression=[110,98,130.81,87.31], low=progression[Math.floor(beat/8)%4], melody=[0,7,12,3,10,7,5,15];
 if(beat%2===0)tone(low,low*.98,.17,.036,'triangle');
 if(beat%2===1||match)tone(low*2*2**(melody[beat%8]/12),low*2*2**(melody[beat%8]/12),.115,.014,'square');
 if(match&&beat%4===0)tone(94,34,.11,.05,'sine');
 beat++;
}
const sounds={hit:[165,67,.14,.12,'sawtooth'],heavy:[112,30,.24,.18,'triangle'],jump:[270,570,.1,.045,'square'],swing:[210,100,.075,.037,'triangle'],shield:[450,170,.14,.06,'sine'],special:[255,880,.16,.06,'triangle'],warning:[310,310,.22,.04,'square'],ko:[185,38,.46,.17,'sawtooth'],ultimate:[180,960,.42,.1,'triangle'],click:[390,530,.08,.038,'triangle']};
function play(key){if(key==='playerUltimate'){prefs.ultimates++;save();key='ultimate';}if(prefs.sfx&&sounds[key])tone(...sounds[key]);}
function canvasIn(element,w,h){const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;element.prepend(canvas);return canvas.getContext('2d');}
function button(label,cls,fn){const el=document.createElement('button');el.className=cls;el.textContent=label;el.addEventListener('click',fn);return el;}
function renderSelection(){
 $('modes').replaceChildren(...modes.map(([key,icon,label])=>{const b=button('', 'mode',()=>{mode=key;pick=0;renderSelection();});b.innerHTML='<i aria-hidden="true">'+icon+'</i>'+label;b.setAttribute('aria-pressed',key===mode);return b;}));
 $('pickers').replaceChildren(...ids.map((id,i)=>{const b=button((i?p2Name():'P1')+' · '+roster[id].name,'',()=>{pick=i;renderSelection();});b.setAttribute('aria-pressed',pick===i);b.disabled=i===1&&['quick','tournament'].includes(mode);return b;}));
 $('roster').replaceChildren(...roster.map(d=>{
  const b=button('','card',()=>{ids[pick]=d.id;renderSelection();$('roster').children[d.id].focus({preventScroll:true});});
  b.style.cssText=styleTone(d);b.setAttribute('aria-pressed',ids[pick]===d.id);b.innerHTML='<span class="caption">'+d.name+'</span>'+(ids[0]===d.id?'<span class="marker">P1</span>':'')+(ids[1]===d.id?'<span class="marker rival">'+p2Name()+'</span>':'');
  hero(canvasIn(b,160,92),d,79,118,.95,1,0);return b;
 }));
 const d=roster[ids[pick]];
 $('playerBadge').textContent=(pick?p2Name():'P1')+' SELECTED';$('fighterNum').textContent=String(d.id+1).padStart(2,'0')+' / 16';
 $('fighterRole').textContent=d.role;$('fighterName').textContent=d.name;$('fighterTitle').textContent=d.title;
 $('specialName').textContent=d.special;$('specialDesc').textContent=d.description;$('ultimateName').textContent=d.ultimate;
 $('stats').innerHTML=['speed','power','range','weight'].map(key=>'<div class="stat"><b>'+key[0].toUpperCase()+key.slice(1)+'</b><span class="pips" style="'+styleTone(d)+'" aria-label="'+d[key]+' out of 6">'+Array.from({length:6},(_,i)=>'<i class="'+(i<d[key]?'on':'')+'"></i>').join('')+'</span></div>').join('');
 $('stages').replaceChildren(...stages.map((s,i)=>{const b=button('','stage-card',()=>{stage=i;renderSelection();$('stages').children[i].focus({preventScroll:true});});b.setAttribute('aria-pressed',stage===i);b.title=s.detail;b.innerHTML='<span>'+s.name+'</span>';background(canvasIn(b,250,108),s.theme,250,108);return b;}));
 $('difficultyWrap').hidden=!['cpu','tournament'].includes(mode);
 $('start').innerHTML=mode==='training'?'<span>◎</span> Start Training':mode==='tournament'?'<span>♜</span> Start Tournament':'<span>⚔</span> Start Battle';
}
function drawPreview(t){
 titleArt.clearRect(0,0,460,170);
 portal(titleArt,285,84,112,64,t,'#b476ff');
 portal(titleArt,373,97,50,41,-t,'#f47ebd');
 const d=roster[ids[pick]], theme=stages[stage].theme;
 background(preview,theme,720,390,t);
 portal(preview,477,201,122,159,t,d.color);portal(preview,87,219,31,84,-t,'#be84ff');
 preview.save();preview.globalAlpha=.6;
 for(let i=0;i<22;i++){const x=(i*139+Math.sin(i*4+t)*28)%720,y=20+(i*71+t*13)%350;preview.fillStyle=i%3?d.color:'#ffffc6';preview.fillRect(x,y,i%5+2,2);}
 preview.restore();
 hero(preview,d,475,342,2.53,1,t);
}
function makeTouch(){
 $('touch').replaceChildren(...controls.slice(0,mode==='local'?2:1).map((map,i)=>{
  const pad=document.createElement('div');pad.className='pad';pad.setAttribute('aria-label','Player '+(i+1)+' touch controls');
  const group=items=>{const div=document.createElement('div');for(const [label,key,extra] of items){
   const codes=key.split(' ');
   const b=button(label,'',event=>{if(event.detail===0)for(const code of codes)pressed.add(code);});
   if(extra)b.dataset.ult='';
   const hint=document.createElement('kbd');
   hint.textContent=i===0?({Hit:'Space tap',Super:'Space hold',Ultimate:'↓ hold'}[label]||codes.map(keyLabel).join('+')):extra?'J+K':codes.map(keyLabel).join('+');
   hint.className='key-hint';hint.setAttribute('aria-hidden','true');b.append(hint);
   if(label==='◀'||label==='▶')b.setAttribute('aria-label',label==='◀'?'Move left':'Move right');
   let pointer=null;
   const release=()=>{touchKeys.delete(pointer);pointer=null;b.classList.remove('down');};
   b.addEventListener('pointerdown',e=>{e.preventDefault();if(pointer!==null)return;pointer=e.pointerId;b.setPointerCapture(pointer);touchKeys.set(pointer,codes);for(const code of codes)pressed.add(code);b.classList.add('down');});
   for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>{if(e.pointerId===pointer)release();});
   div.append(b);
  }return div;};
  const name=document.createElement('span');name.className='pad-name';name.textContent='P'+(i+1);
  pad.append(name,group([['◀',map.left],['▶',map.right],['Jump',map.jump],['Drop',map.drop]]),group([['Hit',map.attack],['Super',map.special],['Shield',map.shield],['Ultimate','TouchUlt'+i,true]]));return pad;
 }));
 $('touch').classList.toggle('visible',prefs.touch);
 $('battle').classList.toggle('local-match',mode==='local');
 $('touchToggle').setAttribute('aria-pressed',prefs.touch);
}
function showLobby(){
 if($('modal').open)$('modal').close();
 match=null;paused=false;clearInput();$('battle').hidden=true;$('lobby').hidden=false;renderSelection();window.scrollTo(0,0);
}
function launch(quick=false,continueBracket=false){
 if($('modal').open)$('modal').close();
 if(quick)mode='quick';
 if(mode==='tournament'&&!continueBracket){round=0;bracket=roster.filter(d=>d.id!==ids[0]).map(d=>({id:d.id,r:Math.random()})).sort((a,b)=>a.r-b.r).slice(0,4).map(d=>d.id);}
 const opponent=mode==='quick'?(ids[0]+1+Math.floor(Math.random()*15))%16:mode==='tournament'?bracket[round]:ids[1];
 const stageId=mode==='tournament'?(stage+round)%stages.length:stage;
 match=new Match({ids:[ids[0],opponent],stage:stageId,mode,difficulty:mode==='quick'?1:Math.min(2,prefs.difficulty+(mode==='tournament'&&round>=2?1:0)),panic:mode!=='training'&&prefs.panic,signal:play});
 paused=false;shownWinner=false;clearInput();$('lobby').hidden=true;$('battle').hidden=false;
 $('matchMode').textContent=mode==='tournament'?'TOURNAMENT · ROUND '+(round+1)+' / '+bracket.length:modes.find(m=>m[0]===mode)[2].toUpperCase();
 $('arenaName').textContent=match.stage.name;makeTouch();renderHUD();window.scrollTo(0,0);
}
function renderHUD(){
 $('hud').innerHTML=match.fighters.map(f=>'<div class="hud-card" style="'+styleTone(f.data)+'"><strong>'+f.data.name+'</strong><b>'+Math.floor(f.damage)+'%</b><span class="lives">'+(mode==='training'?'∞':'◆'.repeat(f.stocks)+'◇'.repeat(3-f.stocks))+'</span><span class="hud-label">'+(f.meter===100?'ULT READY':'ULT '+Math.floor(f.meter)+'%')+'</span><div class="meter '+(f.meter===100?'ready':'')+'"><i style="width:'+f.meter+'%"></i></div></div>').join('');
 const charge=$('charge');
 charge.hidden=!(ultimateHold!==null&&Number.isFinite(ultimateHold));
 if(!charge.hidden)charge.textContent=match.fighters[0].meter<100?'Ultimate requires full meter':'Ultimate charge '+Math.min(100,Math.floor(ultimateHold/ultimateDelay*100))+'%';
 const text=match.countdown>0?['','GO!','1','2','3'][Math.ceil(match.countdown*1.25)]:match.time<.45?'GO!':match.warning>=0?'PORTAL PANIC':match.event>=0&&match.eventTime>6.6?'PORTAL PANIC':match.finish>0?'RIFT OUT!':'';
 const detail=match.warning>=0?'Incoming · '+events[match.warning]:match.event>=0&&match.eventTime>6.6?events[match.event]:'';
 $('announce').innerHTML=text?'<b>'+text+'</b>'+(detail?'<small>'+detail+'</small>':''):'';
}
function openModal(kind,title,body,actions){
 clearInput();modalKind=kind;
 if(match)paused=true;
 $('modalContent').innerHTML='<h2>'+title+'</h2>'+body+'<div class="actions"></div>';
 $('modalContent').querySelector('.actions').append(...actions.map(([label,fn,primary])=>button(label,primary?'primary':'settings',fn)));
 if(!$('modal').open)$('modal').showModal();
}
function closeModal(){$('modal').close();clearInput();paused=false;modalKind='';}
function pauseMenu(){if(!match||shownWinner)return;openModal('pause','Paused','<p>'+match.stage.name+'</p>',[['Fighter Select',showLobby],['Settings',openSettings],['Resume',closeModal,true]]);}
function openSettings(){
 const options=[['music','Music'],['sfx','Sound effects'],['shake','Screen shake'],['panic','Portal Panic events'],['touch','Touch controls']];
 openModal('settings','Settings',options.map(([key,label])=>'<label class="option">'+label+'<input type="checkbox" data-pref="'+key+'" '+(prefs[key]?'checked':'')+'></label>').join(''),[['Done',()=>match?pauseMenu():closeModal(),true]]);
 $('modalContent').querySelectorAll('input').forEach(el=>el.onchange=()=>{
  const key=el.dataset.pref;prefs[key]=el.checked;save();$('panic').checked=prefs.panic;
  if(match&&key==='touch'){$('touch').classList.toggle('visible',prefs.touch);$('touchToggle').setAttribute('aria-pressed',prefs.touch);}
  if(match&&key==='panic'&&mode!=='training'){
   match.panic=prefs.panic;
   if(!match.panic){match.event=-1;match.eventTime=0;match.warning=-1;}
   match.nextEvent=(Math.floor(match.time/30)+1)*30;
  }
 });
}
function openControls(){
 const rows=[['Move','A / D','← / →'],['Jump / double jump','W','↑'],['Drop through ledge','Q','N'],['Normal / air attack','Tap Space or F','J'],['Super attack','Hold Space or G','K'],['Shield','S','L'],['Dodge','S + A / D','L + ← / →'],['Ultimate at 100%','Hold ↓ for 2 seconds','J + K']];
 openModal('controls','Controls','<table><thead><tr><th>Action</th><th>Player 1</th><th>Player 2</th></tr></thead><tbody>'+rows.map(([n,a,b])=>'<tr><td>'+n+'</td><td><kbd>'+a+'</kbd></td><td><kbd>'+b+'</kbd></td></tr>').join('')+'</tbody></table><p>Press Esc to pause. In solo modes you can also use Left and Right to move and Up to jump.</p>',[['Done',closeModal,true]]);
}
function openAchievements(){
 const list=[['First Rift','Win a CPU battle',prefs.wins],['Rift Regular','Win five CPU battles',prefs.wins>=5],['Showstopper','Use an ultimate',prefs.ultimates],['Couch Champion','Finish a local battle',prefs.localWins],['Rift Champion','Win a tournament',prefs.trophies]];
 openModal('achievements','Achievements',list.map(([name,detail,done])=>'<div class="achievement"><span aria-label="'+(done?'Unlocked':'Locked')+'">'+(done?'◆':'◇')+'</span><div><strong>'+name+'</strong><p>'+detail+'</p></div></div>').join(''),[['Done',closeModal,true]]);
}
function victory(){
 shownWinner=true;
 const won=match.winner===0,champion=mode==='tournament'&&won&&round===bracket.length-1, next=mode==='tournament'&&won&&!champion;
 if(champion)prefs.trophies++;
 if(mode==='local')prefs.localWins++;
 else if(won)prefs.wins++;
 save();
 const fighter=match.fighters[match.winner].data;
 const nextAction=next?['Next opponent',()=>{round++;launch(false,true);},true]:[mode==='tournament'?'New Tournament':'Rematch',()=>launch(),true];
 openModal('victory',champion?'♜ Tournament Champion':fighter.name+' wins!','<canvas class="victory-art" id="winnerArt" width="640" height="230" aria-hidden="true"></canvas><p>'+(champion?'Rift Champion trophy unlocked.':next?'Opponent '+(round+1)+' of '+bracket.length+' defeated.':fighter.title+' takes the arena.')+'</p>',[['Fighter Select',showLobby],nextAction]);
 if(prefs.sfx)[392,494,587,784].forEach((n,i)=>tone(n,n,.25,.06,'triangle',i*.095));
}
$('quick').onclick=()=>launch(true);$('start').onclick=()=>launch();$('home').onclick=showLobby;$('settings').onclick=openSettings;$('pause').onclick=pauseMenu;
$('touchToggle').onclick=()=>{prefs.touch=!prefs.touch;save();$('touch').classList.toggle('visible',prefs.touch);$('touchToggle').setAttribute('aria-pressed',prefs.touch);};
$('difficulty').selectedIndex=prefs.difficulty;$('difficulty').onchange=e=>{prefs.difficulty=e.target.selectedIndex;save();};
$('panic').checked=prefs.panic;$('panic').onchange=e=>{prefs.panic=e.target.checked;save();};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>({lobby:showLobby,controls:openControls,achievements:openAchievements}[b.dataset.view]()));
$('modal').addEventListener('cancel',e=>{e.preventDefault();if(modalKind==='victory')showLobby();else if(modalKind==='settings'&&match)pauseMenu();else closeModal();});
document.addEventListener('pointerdown',()=>audioStart(),{capture:true});
document.addEventListener('click',e=>{if(e.target.closest('button'))play('click');});
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&match&&!$('modal').open){e.preventDefault();pauseMenu();return;}
 if(!match||paused||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Space'||e.code==='ArrowDown'){
  e.preventDefault();audioStart();
  if(e.code==='Space')attackHold??=0;else ultimateHold??=0;
  return;
 }
 const code=e.code==='KeyH'?'KeyS':mode==='local'?e.code:soloKeys[e.code]||e.code;
 if(!allKeys.has(code))return;
 e.preventDefault();audioStart();
 if(!keys.has(code))pressed.add(code);
 physicalKeys.set(e.code,code);keys.add(code);
});
window.addEventListener('keyup',e=>{
 if(e.code==='Space'&&attackHold!==null){
  if(attackHold<superDelay)pressed.add(controls[0].attack);
  attackHold=null;
 }
 if(e.code==='ArrowDown')ultimateHold=null;
 const code=physicalKeys.get(e.code);physicalKeys.delete(e.code);
 if(code&&![...physicalKeys.values()].includes(code))keys.delete(code);
});
window.addEventListener('blur',()=>{clearInput();if(match&&!paused&&!shownWinner)pauseMenu();});
const held=key=>keys.has(key)||Array.from(touchKeys.values()).some(codes=>codes.includes(key));
const input=(map,i)=>({
 ...Object.fromEntries(Object.entries(map).map(([action,key])=>[action,action==='jump'||action==='drop'?pressed.has(key):held(key)||pressed.has(key)])),
 ultimate:held('TouchUlt'+i)||pressed.has('TouchUlt'+i),
 dodge:pressed.has(map.left)||pressed.has(map.right)||pressed.has(map.shield)
});
let previous=performance.now(), accumulator=0,hudThrottle=0;
function loop(now){
 const t=now/1000,dt=Math.min(.06,(now-previous)/1000);previous=now;
 if(!match)drawPreview(t);
 else{
  if(!paused){
   accumulator+=dt;
   while(accumulator>=1/120){
    const frozen=match.hitstop>0;
    const inputs=controls.map(input), player=match.fighters[0];
    if(!frozen&&!match.countdown){
     if(attackHold!==null)attackHold+=1/120;
     if(ultimateHold!==null)ultimateHold+=1/120;
    }
    if(attackHold>=superDelay&&Number.isFinite(attackHold))inputs[0].special=true;
    if(ultimateHold>=ultimateDelay-1e-9)inputs[0].ultimate=true;
    const charged=player.meter===100;
    const superReady=!player.special;
    match.step(1/120,inputs);
    if(inputs[0].ultimate&&charged&&player.meter<100&&ultimateHold!==null)ultimateHold=-Infinity;
    if(attackHold>=superDelay&&superReady&&player.special>0)attackHold=Infinity;
    if(!frozen)pressed.clear();
    accumulator-=1/120;
   }
   if(now>hudThrottle){renderHUD();hudThrottle=now+65;}
   if(match.winner!==null&&!shownWinner){renderHUD();victory();}
  }else accumulator=0;
  renderMatch(context,match,t,prefs.shake);
  const canvas=$('winnerArt');
  if(canvas){const c=canvas.getContext('2d'),d=match.fighters[match.winner].data;background(c,match.stage.theme,640,230,t);portal(c,320,110,106,99,t,d.color);hero(c,d,320,209,1.6,1,t,'win');}
 }
 requestAnimationFrame(loop);
}
renderSelection();requestAnimationFrame(loop);
