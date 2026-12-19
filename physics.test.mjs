import test from 'node:test';
import assert from 'node:assert/strict';
import {G,STROKE,DEFAULTS,LOADS,reading,createTrial,seatLoad,connect,arm,press,advance,stop,measure,record} from '../dist/src/physics.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' differs from '+b);
test('Initial ideal car lift gives 981 N input and 9810 N output at area ratio 10',()=>{
 const r=reading(DEFAULTS,'car',0);near(r.f1,981);near(r.f2,9810);near(r.p1,r.p2);near(r.forceGain,10);
});
test('All load and area choices conserve volume over the entire stroke',()=>{
 for(const load of Object.keys(LOADS))for(const ratio of [2,5,10,20])for(const area1 of [5,10,20])for(const x of [0,.02,.16,.30]){
  const r=reading({...DEFAULTS,ratio,area1},load,x);near(r.a1*r.x,r.a2*r.y);near(r.volume,r.a1*x);near(r.weight,LOADS[load].mass*G);
 }
});
test('At full stroke 30 cm input gives 3 cm lift for a 10-to-1 device',()=>{
 const r=reading(DEFAULTS,'car',STROKE);near(r.x*100,30);near(r.y*100,3);near(r.volume*1e6,300);
});
test('Pressure at common datum remains equal while different piston heights have a hydrostatic difference',()=>{
 for(const mode of ['ideal','real'])for(const x of [0,.1,.3]){
  const r=reading({...DEFAULTS,mode},'pallet',x);near(r.datum1,r.datum2);near(r.p1-r.p2,850*9.81*(r.x+r.y));
 }
});
test('Real seals require an extra 65 N input for a 10-to-1 device and dissipate 19.5 J in a full stroke',()=>{
 const ideal=reading(DEFAULTS,'car',.3),real=reading({...DEFAULTS,mode:'real'},'car',.3);
 near(real.f1-ideal.f1,65);near(real.lostWork,19.5);near(real.f2-real.friction2,9810);assert.ok(real.efficiency<ideal.efficiency);
});
test('Numerically integrating input force agrees with output energy plus fluid energy and friction',()=>{
 for(const mode of ['ideal','real'])for(const ratio of [2,10,20]){
  const p={...DEFAULTS,mode,ratio};let integral=0,n=1000,dx=STROKE/n;
  for(let i=0;i<n;i++)integral+=(reading(p,'car',i*dx).f1+reading(p,'car',(i+1)*dx).f1)*dx/2;
  const r=reading(p,'car',STROKE);near(integral,r.inputWork);near(integral,r.loadWork+r.fluidWork+r.lostWork);
 }
});
test('The staged workflow cannot press or record before placing, connecting and arming',()=>{
 const t=createTrial();assert.equal(arm(t),false);assert.equal(connect(t),false);assert.equal(press(t,.3),false);assert.equal(record(t),null);
 assert.equal(seatLoad(t,'car'),true);assert.equal(seatLoad(t,'weight'),false);assert.equal(press(t,.3),false);assert.equal(connect(t),true);assert.equal(arm(t),true);
 assert.equal(press(t,.3),true);advance(t,1);near(t.x,.055);assert.equal(t.phase,'measuring');
});
test('Loss or release freezes a commanded stroke and record freezes a completed measurement',()=>{
 const t=createTrial();seatLoad(t,'car');connect(t);arm(t);press(t,.3);advance(t,1);stop(t);advance(t,10);near(t.x,.055);
 assert.equal(measure(t),true);const r=record(t);assert.ok(r);assert.equal(record(t),null);assert.equal(press(t,.3),false);
});
test('Animation partitions have equal prescribed travel, work and final readings',()=>{
 for(const dt of [.016,.1,.3]){
  const t=createTrial({...DEFAULTS,mode:'real'});seatLoad(t,'weight');connect(t);arm(t);press(t,.3);
  for(let i=0;i<1000&&t.phase!=='complete';i++)advance(t,dt);
  near(t.x,.3);near(record(t).inputWork,reading(t.settings,'weight',.3).inputWork);
 }
});
test('Invalid settings and loads are rejected before use',()=>{
 assert.throws(()=>createTrial({...DEFAULTS,ratio:0}));assert.throws(()=>reading(DEFAULTS,'unknown',.2));
 const t=createTrial();assert.equal(seatLoad(t,'unknown'),false);assert.equal(press(t,NaN),false);assert.throws(()=>advance(t,NaN));
});
