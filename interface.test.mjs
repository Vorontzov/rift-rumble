import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Match} from './game.js';

test('fighter and arena selection, user input, pause, and victory run through the app entry point',async()=>{
 const gradient={addColorStop(){}};
 const ctx=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(target,key)=>target[key]??(()=>{})});
 class Element {
  constructor(){this.children=[];this.listeners={};this.classList={toggle(){},add(){},remove(){}};this.style={};this.dataset={};this.open=false;}
  getContext(){return ctx;}
  setAttribute(key,value){this[key]=value;}
  setPointerCapture(){}
  addEventListener(key,fn){this.listeners[key]=fn;}
  prepend(child){this.children.unshift(child);}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  querySelector(){return this.actions??=new Element();}
  querySelectorAll(){return [];}
  showModal(){this.open=true;}
  close(){this.open=false;}
  focus(){}
 }
 const html=await readFile(new URL('index.html',import.meta.url),'utf8');
 const elements=new Map([...html.matchAll(/ id="([^"]+)"/g)].map(([,id])=>[id,new Element()]));
 const win=new Element();
 win.scrollTo=()=>{};
 const saved=new Map();
 let frame, live, clock=performance.now();
 const original=Match.prototype.step;
 Match.prototype.step=function(...args){live=this;this.random=()=>.95;return original.apply(this,args);};
 const globals={document:{getElementById:id=>elements.get(id)||null,createElement:()=>new Element(),querySelectorAll:()=>[],addEventListener(){}},window:win,matchMedia:()=>({matches:false}),localStorage:{getItem:key=>saved.get(key),setItem:(key,value)=>saved.set(key,value)},requestAnimationFrame:fn=>{frame=fn;}};
 for(const [key,value] of Object.entries(globals))Object.defineProperty(globalThis,key,{value,configurable:true});
 const advance=frames=>{for(let i=0;i<frames;i++){clock+=1000/60;frame(clock);}};
 const tap=(code,frames=1)=>{win.listeners.keydown({code,preventDefault(){}});advance(frames);win.listeners.keyup({code});};
 try{
  await import('./app.js');
  advance(2);
  assert.equal(elements.get('roster').children.length,16);
  elements.get('roster').children[2].listeners.click();
  elements.get('stages').children[2].listeners.click();
  elements.get('start').onclick();
  advance(160);
  assert.equal(live.fighters[0].data.name,'Volt Fox');
  assert.equal(live.stage.name,'Neon City');
  const a=live.fighters[0], b=live.fighters[1];
  live.random=()=>.95; b.x=850;
  const old=a.x;
  tap('KeyD',12);assert.ok(a.x>old);
  tap('KeyW');assert.ok(a.vy<0);
  const afterSpace=a.x;tap('ArrowRight',8);assert.ok(a.x>afterSpace);
  Object.assign(a,{jumps:1,stun:0,freeze:0,ground:-1,immune:1});
  const pad=elements.get('touch').children[0];
  const right=pad.children[1].children[1], jump=pad.children[1].children[2];
  const begin=(target,pointerId)=>target.listeners.pointerdown({pointerId,preventDefault(){}});
  begin(right,1);begin(jump,2);advance(1);
  assert.equal(a.jumps,0);
  jump.listeners.pointerup({pointerId:2});
  const touchX=a.x;advance(8);assert.ok(a.x>touchX,'movement remains held after releasing jump');
  right.listeners.pointerup({pointerId:1});
  const press=code=>win.listeners.keydown({code,preventDefault(){}});
  const release=code=>win.listeners.keyup({code});
  Object.assign(a,{x:605,y:421,vx:0,vy:0,ground:0,cd:0,stun:0,freeze:0,anim:0});
  b.x=800;
  press('Space');release('Space');advance(2);assert.equal(a.move,'attack');
  a.cd=0;a.anim=0;
  press('Space');advance(26);assert.equal(a.move,'special');release('Space');
  a.cd=0;a.anim=0;
  press('KeyS');advance(2);assert.equal(a.shield,true);release('KeyS');
  a.meter=100;a.cd=0;
  press('ArrowDown');advance(113);assert.equal(a.meter,100);
  advance(13);assert.equal(a.meter,0);assert.equal(a.move,'ultimate');release('ArrowDown');
  win.listeners.keydown({code:'Escape',preventDefault(){}});
  assert.equal(elements.get('modal').open,true);assert.match(elements.get('modalContent').innerHTML,/Paused/);
  elements.get('modalContent').actions.children.at(-1).listeners.click();
  for(let i=0;i<3;i++){
   Object.assign(a,{x:715,y:421,vx:0,vy:0,stun:0,freeze:0,face:1,cd:0,ground:0});
   Object.assign(b,{x:770,y:421,vx:0,vy:0,damage:220,immune:0,out:0,ground:0,shield:false});
   live.hitstop=0;tap('KeyF',3);assert.ok(b.damage>220);advance(140);
   assert.equal(b.stocks,2-i);
  }
  assert.equal(elements.get('modal').open,true);
  assert.match(elements.get('modalContent').innerHTML,/Volt Fox wins!/);
  assert.equal(JSON.parse(saved.get('rift-rumble.v1')).wins,1);
 }finally{
  Match.prototype.step=original;
  for(const key of Object.keys(globals))delete globalThis[key];
 }
});
