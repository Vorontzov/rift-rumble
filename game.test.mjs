import test from 'node:test';
import assert from 'node:assert/strict';
import {Match,controls,roster,stages} from './game.js';

const step=(m,frames,input=[{},{}])=>{for(let i=0;i<frames;i++)m.step(1/120,input);};
const make=(opts={})=>{const m=new Match({mode:'local',...opts});m.countdown=0;return m;};
const ready=(p,x=460,y=410)=>Object.assign(p,{x,y,ground:0,jumps:2,cd:0,special:0,immune:0,stun:0,freeze:0});

test('both keyboard sets are distinct; both players move, jump twice, drop and dodge',()=>{
 assert.equal(new Set(controls.flatMap(Object.values)).size,14);
 for(const i of [0,1]){
  const m=make(), p=m.fighters[i], play=action=>i?[{},action]:[action,{}];
  ready(p,500);step(m,12,play({right:true}));assert.ok(p.x>500);
  step(m,1,play({jump:true}));assert.equal(p.jumps,1);
  step(m,8);step(m,1,play({jump:true}));assert.equal(p.jumps,0);
  const platform=m.platforms[1];ready(p,platform.x+50,platform.y);p.ground=1;
  step(m,1,play({drop:true}));assert.ok(p.y>platform.y+5);
  ready(p,500);step(m,1,play({shield:true,left:true}));assert.ok(p.dodge>0&&p.immune>0&&p.vx<0);
 }
});

test('normal and aerial attacks hit, shielding consumes guard, and damage scales knockback',()=>{
 const m=make(),[a,b]=m.fighters;ready(a);ready(b,514);
 m.attack(a,b,false);assert.ok(b.damage>0);const base=b.vx;
 ready(a);ready(b,514);b.damage=125;m.attack(a,b,false);assert.ok(b.vx>base*2);
 ready(a);ready(b,514);b.shield=true;b.damage=0;
 m.attack(a,b,false);assert.equal(b.damage,0);assert.ok(b.guard<100);
 b.shield=false;a.ground=-1;ready(b,514);m.attack(a,b,false);assert.equal(a.move,'air');assert.ok(b.damage>0);
});
test('16 fighters execute distinct specials and can spend a charged ultimate',()=>{
 const signatures=[];
 for(const d of roster){
  const m=make({ids:[d.id,0]}),[a,b]=m.fighters;ready(a);ready(b,522);
  m.attack(a,b,true);
  const signature=m.projectiles.length?m.projectiles.map(s=>s.kind).join():d.id===3?'teleport':'beam';
  signatures.push(signature);assert.ok(a.special>0);
  a.meter=100;m.attack(a,b,true,true);assert.equal(a.meter,0);assert.equal(a.move,'ultimate');
  assert.ok(m.effects.some(e=>e.label===d.ultimate));
 }
 assert.equal(new Set(signatures).size,16);
});
test('a CPU battle completes after three physical ring-outs and produces a winner',()=>{
 const m=make({mode:'cpu',difficulty:0,random:()=>.45});const [a,b]=m.fighters;
 step(m,82);assert.ok(b.x<640,'CPU approaches player');
 for(let lives=2;lives>=0;lives--){
  ready(a,688);ready(b,741);a.face=1;b.damage=180;m.attack(a,b,false);
  assert.ok(b.vx>600);
  step(m,180);
  assert.equal(b.stocks,lives);
 }
 assert.equal(m.winner,0);
});
test('training dummy resets without depleting stocks',()=>{
 const m=make({mode:'training'});const p=m.fighters[1];
 p.x=-100;step(m,105);assert.equal(p.stocks,3);assert.equal(p.damage,0);assert.equal(m.winner,null);
});
test('all six arena twists warn before activating and can be disabled',()=>{
 for(let i=0;i<6;i++){
  const m=make({random:()=>(i+.3)/6});m.time=26.99;step(m,5);assert.equal(m.warning,i);
  m.time=29.99;step(m,5);assert.equal(m.event,i);assert.equal(m.warning,-1);
 }
 const m=make({panic:false,stage:1});m.time=31;step(m,5);assert.equal(m.event,-1);assert.equal(m.hazard,0);
 assert.equal(new Set(stages.map(s=>JSON.stringify(s.platforms))).size,5);
});
