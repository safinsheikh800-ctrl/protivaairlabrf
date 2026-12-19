import {parseHTML} from 'linkedom';import{readFile}from'node:fs/promises';import assert from'node:assert/strict';import * as T from '../../dist/vendor/three/three.module.js';import{ViewRig}from'../../dist/src/view-controls.js';
const{document,window}=parseHTML(await readFile(new URL('../../dist/index.html',import.meta.url),'utf8'));
const noop=()=>{},ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop}),createLinearGradient:()=>({addColorStop:noop}),setTransform:noop,measureText:s=>({width:String(s).length*7}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})},{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
window.HTMLCanvasElement.prototype.getContext=function(type){return type==='2d'?ctx:null;};
Object.defineProperty(window.HTMLElement.prototype,'dataset',{get(){const el=this;return new Proxy({},{get:(_,k)=>el.getAttribute('data-'+String(k).replace(/[A-Z]/g,c=>'-'+c.toLowerCase())),set:(_,k,v)=>(el.setAttribute('data-'+String(k).replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),v),true)});}});
Object.defineProperty(window.HTMLSelectElement.prototype,'value',{get(){return this._v||(this.querySelector('option[selected]')||this.querySelector('option'))?.getAttribute('value');},set(v){this._v=v;}});
window.Element.prototype.getBoundingClientRect=function(){
 if(this.dataset?.target?.startsWith('action:')&&this.closest('#gestureBar')){
  const index=[...this.parentElement.children].indexOf(this),left=260+index*100;
  return {left,top:520,width:95,height:38,right:left+95,bottom:558};
 }
 return {left:0,top:0,x:0,y:0,right:1000,bottom:600,width:1000,height:600};
};
Object.defineProperty(window.HTMLElement.prototype,'clientWidth',{get:()=>1000});Object.defineProperty(window.HTMLElement.prototype,'clientHeight',{get:()=>600});
window.Element.prototype.setPointerCapture=noop;let clock=1000,raf=new Map(),rafId=0,pose='neutral',target={x:.5,y:.5},forcedTarget=null,streamStopped=0,freezeVideo=false;
const $=s=>document.querySelector(s),outline=[[.5,.8],[.6,.7],[.66,.58],[.66,.49],[.62,.4],[.42,.61],[.4,.48],[.39,.38],[.38,.29],[.5,.59],[.5,.44],[.5,.33],[.5,.22],[.58,.61],[.6,.47],[.61,.37],[.62,.28],[.65,.65],[.69,.54],[.72,.47],[.75,.4]];
let clippedPinky=false,clippedIndex=false,noise=0,dropEvery=0,packet=0,frameAge=0;
function landmarks(){packet++;if(pose==='none'||(dropEvery&&packet%dropEvery===0))return [];
 if(['pair','lowPair','fourPair','oneHigh'].includes(pose)){
  const p=outline.map(([x,y])=>({x:x*.48,y:y*.65,z:0}));
  const b=p.map(q=>({...q,x:.95-q.x,y:q.y+(pose==='lowPair'?.25:0)}));
  if(pose==='fourPair'){b[4]={x:.95-.54*.48,y:.64*.65,z:0};b[3]={x:.95-.62*.48,y:.64*.65,z:0};}
  return pose==='oneHigh'?[p]:[p,b];
 }let p=outline.map(([x,y])=>({x:.5+(x-.5)*.55,y:.5+(y-.5)*.55,z:0}));if(pose==='neutral'||pose==='pinch'||pose==='v'||pose==='fist'){for(const i of(pose==='v'?[16,20]:pose==='fist'?[8,12,16,20]:[12,16,20])){p[i]={...p[i-3],y:p[i-3].y+.08};}}
 if(pose==='four'){p[4]={x:.54,y:.64,z:0};p[3]={x:.62,y:.64,z:0};}if(pose==='pinch')p[4]={...p[8],x:p[8].x+.02};
 const aim={...p[8]},raw={x:.5-(target.x-.5)/1.5,y:.32+(target.y-.5)/2.2};p=p.map(q=>({x:q.x+raw.x-aim.x+(packet%2?noise:-noise),y:q.y+raw.y-aim.y+(packet%3?noise:-noise),z:0}));if(clippedPinky)p[20].x=-.01;if(clippedIndex)p[8].x=-.01;return [p];}
class FakeWorker{postMessage(data){queueMicrotask(()=>{if(this.dead)return;if(data.type==='init')this.onmessage?.({data:{type:'ready',delegate:'CPU'}});else this.onmessage?.({data:{type:'result',token:data.token,time:data.time-frameAge,inferenceMs:30,landmarks:landmarks(),worldLandmarks:[],handedness:[[{categoryName:'Right',score:.99}],[{categoryName:'Left',score:.99}]]}});});}terminate(){this.dead=true;}}
Object.assign(globalThis,{window,document,Worker:FakeWorker,devicePixelRatio:1,ResizeObserver:class{observe(){}},requestAnimationFrame:fn=>(raf.set(++rafId,fn),rafId),cancelAnimationFrame:id=>raf.delete(id),localStorage:{getItem:()=>null,setItem:noop}});Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>clock}});window.isSecureContext=true;Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop:()=>streamStopped++}]})}}});document.elementFromPoint=()=>forcedTarget||$('#stage');
for(const id of['#webcam','#preview']){Object.assign($(id),{play:async()=>{},readyState:4,videoWidth:960,videoHeight:540,currentTime:1});}
const oldTimer=globalThis.setTimeout;globalThis.setTimeout=(f,t,...a)=>{let h=oldTimer(f,t,...a);h.unref();return h;};
const settle=async()=>{for(let i=0;i<15;i++)await Promise.resolve();};async function tick(n=1){for(let i=0;i<n;i++){clock+=100;if(!freezeVideo)$('#webcam').currentTime+=.1;const callbacks=[...raf.values()];raf.clear();for(const cb of callbacks)cb(clock);await settle();}}


await import('../../dist/src/app.js');
const checks=[],pass=x=>checks.push(x);
await tick(2);
function anchor(key){const e=$('[data-anchor="'+key+'"]');return {x:parseFloat(e.style.left)/100,y:parseFloat(e.style.top)/100};}
function center(id){const r=$(id).getBoundingClientRect();return{x:(r.left+r.width/2)/1000,y:(r.top+r.height/2)/600};}
async function moveTo(pos,n=8){const a={...target};for(let i=1;i<=n;i++){target={x:a.x+(pos.x-a.x)*i/n,y:a.y+(pos.y-a.y)*i/n};await tick();}}
async function neutral(){pose='open';target={x:.12,y:.15};await tick(4);}
async function pointAction(id){
 await neutral();pose='neutral';target=center(id);await tick(13);
}
async function load(id,method='point',cancel=false){
 await neutral();target=anchor(id);pose='neutral';await tick(method==='point'?12:4);
 if(method==='pinch'){pose='pinch';await tick(3);}
 assert.match($('#instruction').textContent,/লোড হাতে/);
 await moveTo(anchor('dock'),12);
 if(cancel){pose='none';await tick(8);return;}
 if(method==='pinch'){pose='open';await tick(4);}else await tick(9);
}
async function stroke(method='point'){
 await neutral();target=anchor('input');pose='neutral';await tick(method==='point'?12:4);
 if(method==='pinch'){pose='pinch';await tick(3);}
 const origin={...target};assert.match($('#gestureHint').textContent,/ধরা আছে/);
 await moveTo({x:origin.x,y:Math.min(.96,origin.y+.37)},38);await tick(35);
}
assert.match($('#instruction').textContent,/লোড/);assert.equal($('#f1').textContent,'—');
$('#cameraBtn').click();await settle();await tick(6);assert.equal($('#cameraPanel').hidden,false);
frameAge=900;target=anchor('car');pose='pinch';await tick(18);assert.equal($('#chosen').textContent,'—');assert.doesNotMatch($('#instruction').textContent,/লোড হাতে/);assert.match($('#gestureHint').textContent,/দেরিতে/);frameAge=0;await neutral();
pass('Delayed inference results cannot acquire a load and explain the camera delay');
// A learner can check recognition without touching the hydraulic experiment.
$('#practiceBtn').click();assert.equal($('[data-anchor="car"]').disabled,true);target={x:.5,y:.43};pose='neutral';await tick(12);
assert.match($('#practiceTitle').textContent,/২/);
pose='pinch';await tick(8);assert.match($('#practiceTitle').textContent,/৩/);
pose='open';await tick(18);assert.equal($('#practiceOverlay').hidden,true);assert.equal($('#chosen').textContent,'—');
pass('Practice recognizes pointing, pinching and open palm through the real decoder without changing the experiment');

await neutral();target=anchor('weight');pose='neutral';await tick(12);assert.match($('#instruction').textContent,/লোড হাতে/);pose='fist';await tick(12);assert.equal($('#chosen').textContent,'—');assert.doesNotMatch($('#instruction').textContent,/লোড হাতে/);
pass('A loose fist returns a carried load without changing setup or placing it accidentally');
// Pinch before reaching a target, then tolerate tremor and short interruptions.
await neutral();pose='pinch';await tick(3);target=anchor('car');noise=.004;await tick(15);
assert.match($('#instruction').textContent,/লোড হাতে/);
pose='open';await tick(1);pose='pinch';await tick(2);assert.match($('#instruction').textContent,/লোড হাতে/);
pose='none';await tick(2);pose='pinch';await tick(3);assert.match($('#instruction').textContent,/লোড হাতে/);
dropEvery=5;await moveTo(anchor('dock'),12);dropEvery=0;noise=0;pose='open';await tick(6);
assert.match($('#chosen').textContent,/১০০০/);
pass('Pre-closed pinch acquires; tremor, one-frame release and brief occlusion preserve the load through docking');
await pointAction('#connectGesture');await pointAction('#armGesture');await neutral();target=anchor('input');pose='pinch';await tick(7);
let resumeOrigin={...target};await moveTo({x:target.x,y:target.y+.12},10);await tick(5);
pose='none';await tick(2);const beforeResume=$('#x1').textContent;await tick(1);
target={x:target.x,y:target.y+.04};pose='pinch';await tick(6);assert.equal($('#x1').textContent,beforeResume);
await moveTo({x:target.x,y:target.y+.07},10);await tick(5);assert.ok(Number($('#x1').textContent)>Number(beforeResume));
pose='open';await tick(1);const palmStop=$('#x1').textContent;await tick(5);assert.equal($('#x1').textContent,palmStop);
pass('A missing piston hand freezes travel, resumes without a jump, and an open palm pauses immediately');
await neutral();pose='pinch';target=anchor('input');await tick(7);await moveTo({x:target.x,y:target.y+.06},5);
clippedIndex=true;await tick(3);const clippedStop=$('#x1').textContent;await tick(4);assert.equal($('#x1').textContent,clippedStop);clippedIndex=false;
pass('Clipping the aiming finger out of the camera pauses physical travel');
$('#resetBtn').click();await neutral();target={x:.45,y:.35};pose='v';await tick(16);assert.ok($('#returnGesture'));
await tick(20);assert.ok($('#returnGesture'));await neutral();pose='v';await tick(16);assert.ok(!$('#returnGesture'));
pass('Two-finger gesture enters and exits orbit mode once per pose; holding it cannot keep toggling modes');
$('#assist').click();assert.match($('#assist').textContent,/০.৮৫/);$('#assist').click();assert.match($('#assist').textContent,/০.৫৫/);
pass('Steady and quick dwell modes are selectable without changing experiment settings');
await load('car','pinch',true);assert.equal($('#chosen').textContent,'—');assert.equal($('#f1').textContent,'—');pass('Tracking loss cancels a load placement and does not advance the experiment');
await load('car');assert.match($('#chosen').textContent,/১০০০/);assert.equal($('#f1').textContent,'—');
await pointAction('#connectGesture');assert.match($('#instruction').textContent,/মাপ/);await tick(12);assert.equal($('#f1').textContent,'—');
await pointAction('#armGesture');assert.equal($('#f1').textContent,'981.0');pass('Index-only load placement, separate valve and sensor steps require three deliberate actions');
await neutral();target=anchor('input');pose='neutral';await tick(12);const origin={...target};await moveTo({x:origin.x,y:origin.y+.1},8);pose='none';await tick(9);const stopped=$('#x1').textContent;await tick(10);assert.equal($('#x1').textContent,stopped);assert.ok(Number(stopped)>0);pass('Losing the driving hand immediately stops further piston travel');
await stroke();assert.equal($('#x1').textContent,'30.00');assert.equal($('#x2').textContent,'3.00');assert.equal($('#f1').textContent,'983.8');assert.equal($('#f2').textContent,'9810.0');
await pointAction('#recordGesture');assert.match($('#records').textContent,/983.8/);pass('Hands-only completed ideal stroke records 30 cm input, 3 cm lift, pressure and force readings');
await pointAction('#compareGesture');assert.match($('#modelName').textContent,/ঘর্ষণ/);
await load('car','pinch');await pointAction('#connectGesture');await pointAction('#armGesture');await stroke('pinch');await pointAction('#recordGesture');
assert.equal($('#f1').textContent,'1048.8');assert.match($('#comparison').textContent,/65.0/);assert.equal($('#records').children.length,2);pass('Pinch-operated repeat with seal friction adds 65 N and preserves matched comparison readings');
await pointAction('#newGesture');await pointAction('#ratioGesture');assert.match($('#lawRatio').textContent,/20/);await tick(20);assert.match($('#lawRatio').textContent,/20/);pass('A held settings gesture changes area ratio once');
await pointAction('#viewGesture');const prior=anchor('input');await neutral();pose='neutral';target={x:.45,y:.45};await tick(4);pose='pinch';await tick(3);await moveTo({x:.6,y:.5},4);assert.ok(Math.hypot(anchor('input').x-prior.x,anchor('input').y-prior.y)>.01);pose='open';await tick(3);await pointAction('#returnGesture');assert.ok(!$('#returnGesture'));pass('Explore mode gives one-pinch orbit and a deliberate hands-only return to experiment mode');
$('#language').click();assert.equal(document.documentElement.lang,'en');assert.equal($('#records').children.length,2);assert.match($('h1').textContent,/Pascal/);pass('English translation preserves both notebook readings');
$('#cameraBtn').click();await tick(2);assert.equal(streamStopped,1);assert.equal($('#cameraPanel').hidden,true);pass('Stopping the camera closes the stream');

$('#resetBtn').click();await tick(2);
function ptr(type,el,pos,id=1){const e=new window.Event(type,{bubbles:true,cancelable:true});Object.assign(e,{clientX:pos.x*1000,clientY:pos.y*600,pointerId:id,button:0});el.dispatchEvent(e);}
let a=anchor('weight'),b=anchor('dock');ptr('pointerdown',$('[data-anchor="weight"]'),a);ptr('pointermove',$('#stage'),b);ptr('pointerup',$('#stage'),b);await tick(2);
assert.match($('#chosen').textContent,/100 kg/);$('#connectGesture').click();$('#armGesture').click();await tick(2);a=anchor('input');ptr('pointerdown',$('[data-anchor="input"]'),a);ptr('pointermove',$('#stage'),{x:a.x,y:a.y+.2});await tick(12);ptr('pointercancel',$('#stage'),a);const paused=$('#x1').textContent;await tick(10);assert.equal($('#x1').textContent,paused);assert.ok(Number(paused)>0);pass('Mouse placement and piston control work; pointer cancellation freezes physical travel');
$('#resetBtn').click();await tick(2);
const pallet=$('[data-anchor="pallet"]');const keyboardClick=new window.Event('click');keyboardClick.detail=0;pallet.dispatchEvent(keyboardClick);
const dockKey=new window.Event('keydown',{bubbles:true,cancelable:true});dockKey.key='Enter';$('[data-anchor="dock"]').dispatchEvent(dockKey);assert.match($('#chosen').textContent,/500 kg/);pass('Keyboard pickup and docking select the 500 kg load through the same placement rules');
const viewBefore=anchor('input');ptr('pointerdown',$('#stage'),{x:.4,y:.4},10);ptr('pointerdown',$('#stage'),{x:.6,y:.4},11);ptr('pointermove',$('#stage'),{x:.62,y:.4},11);ptr('pointermove',$('#stage'),{x:.75,y:.43},11);await tick(2);ptr('pointerup',$('#stage'),{x:.4,y:.4},10);ptr('pointerup',$('#stage'),{x:.75,y:.43},11);assert.ok(Math.hypot(anchor('input').x-viewBefore.x,anchor('input').y-viewBefore.y)>.001);pass('Two touch contacts pan and zoom without modifying the apparatus');

const {Laboratory}=await import('../../dist/src/scene.js');
const {createTrial}=await import('../../dist/src/physics.js');
const model=new Laboratory(document.createElement('div'));
for(const ratio of [2,20])for(const area1 of [5,20])for(const x of [0,.3]){
 const p={ratio,area1,mode:'ideal'},t=createTrial(p);t.load='car';t.phase='measuring';t.x=x;model.update(t,p);
 const inputTop=model.chambers.input.position.y+model.chambers.input.scale.y/2;
 const outputTop=model.chambers.output.position.y+model.chambers.output.scale.y/2;
 assert.ok(model.inputPad.position.y-.05>inputTop);
 assert.ok(model.platform.position.y-.05>outputTop);
 assert.ok(model.pistons.output.position.y+.04<outputTop);
 assert.ok(model.anchors.input.x>0&&model.anchors.input.x<1&&model.anchors.input.y>0&&model.anchors.input.y<1);
}
pass('Piston heads stay inside their cylinders and external pad and platform clear the cylinder rims throughout the stroke');
const ids=[...document.querySelectorAll('[id]')].map(el=>el.id);assert.equal(new Set(ids).size,ids.length);
console.log(JSON.stringify({passed:checks.length,checks,limits:['Camera packets, DOM bounds and Canvas2D are simulated. Tests execute real decoder, state machines, physics and projected scene geometry. Human webcam accuracy and real browser layout are unverified.']},null,2));
