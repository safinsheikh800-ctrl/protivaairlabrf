import test from 'node:test';import assert from 'node:assert/strict';
import {GestureController} from '../dist/src/interaction.js';
const hand=(extra={})=>({id:0,poseEpoch:1,cursor:{x:.5,y:.5},pointing:true,pinch:false,...extra});
function setup(){const events=[];let hot='place:car';const c=new GestureController({
 hit:()=>hot,grab:(...a)=>events.push(['grab',...a]),move:(...a)=>events.push(['move',...a]),release:(...a)=>events.push(['release',...a]),suspend:(...a)=>events.push(['pause',...a]),resume:(...a)=>events.push(['resume',...a]),activate:(...a)=>events.push(['action',...a]),atDock:(_,p)=>p.x>.7
});return {c,events,hot:t=>hot=t};}
test('Pointing lifts the selected load and a separate dwell seats it',()=>{
 const {c,events}=setup();for(let i=0;i<11;i++)c.update([hand()],1+i*.1);
 assert.equal(events.filter(e=>e[0]==='grab').length,1);
 for(let i=0;i<10;i++)c.update([hand({cursor:{x:.8,y:.4}})],2.2+i*.1);
 assert.equal(events.filter(e=>e[0]==='release').length,1);assert.equal(events.find(e=>e[0]==='release')[3],'open');
});
test('A held action gesture fires once and requires departure before the next command',()=>{
 const {c,events,hot}=setup();hot('action:mode');for(let i=0;i<30;i++)c.update([hand()],1+i*.1);
 assert.equal(events.filter(e=>e[0]==='action').length,1);hot('action:arm');for(let i=0;i<10;i++)c.update([hand()],4+i*.1);
 assert.equal(events.filter(e=>e[0]==='action').length,1);
 c.update([hand({cursor:{x:.8,y:.5}})],5.1);for(let i=0;i<10;i++)c.update([hand()],5.2+i*.1);
 assert.equal(events.filter(e=>e[0]==='action').length,2);
});
test('Loss cancels a load without seating, even when over the docking target',()=>{
 const {c,events}=setup();c.update([hand()],1);c.update([hand({pinch:true})],1.1);c.update([hand({pinch:true,cursor:{x:.8,y:.5}})],1.2);
 c.update([],2.1);assert.equal(events.filter(e=>e[0]==='release').at(-1)[3],'lost');
});
test('Point-mode piston stops when the user relaxes their fingers',()=>{
 const {c,events,hot}=setup();hot('press');for(let i=0;i<10;i++)c.update([hand()],1+i*.1);
 c.update([hand({pointing:false})],2.1);assert.equal(events.filter(e=>e[0]==='pause').length,1);c.update([hand({pointing:false})],2.3);assert.equal(events.filter(e=>e[0]==='release').at(-1)[3],'open');
});
test('Frozen inference cannot accumulate dwell or move acquired controls',()=>{
 const {c,events}=setup();for(let i=0;i<100;i++)c.update([hand()],1);assert.equal(events.length,0);
});
test('A command that clears controller tracks cannot repeat until the pointer leaves',()=>{
 let fired=0;
 const c=new GestureController({hit:()=>'action:view',grab:()=>{},move:()=>{},release:()=>{},activate:()=>{fired++;c.clear();}});
 for(let i=0;i<35;i++)c.update([hand()],1+i*.1);
 assert.equal(fired,1);
 c.update([hand({cursor:{x:.8,y:.5}})],4.6);
 for(let i=0;i<13;i++)c.update([hand()],4.7+i*.1);
 assert.equal(fired,2);
});
test('An already-closed pinch acquires by dwelling on the target; no repeated tap is required',()=>{
 const {c,events,hot}=setup();hot(null);c.update([hand({pinch:true})],1);
 hot('place:car');for(let i=0;i<7;i++)c.update([hand({pinch:true})],1.1+i*.06);
 assert.equal(events.filter(e=>e[0]==='grab').length,1);
});
test('A near miss followed by one target-free frame retains dwell progress without firing early',()=>{
 const {c,events,hot}=setup();for(let i=0;i<4;i++)c.update([hand()],1+i*.1);
 hot(null);c.update([hand()],1.4);assert.equal(events.filter(e=>e[0]==='grab').length,0);
 hot('place:car');c.update([hand()],1.5);c.update([hand()],1.6);
 assert.equal(events.filter(e=>e[0]==='grab').length,0);c.update([hand()],1.7);
 assert.equal(events.filter(e=>e[0]==='grab').length,1);
});
test('Missing frames pause dwell; long gaps cannot complete a selection',()=>{
 const {c,events}=setup();for(let i=0;i<4;i++)c.update([hand()],1+i*.1);
 c.update([],1.4);c.update([],1.5);c.update([hand()],1.6);
 assert.equal(events.filter(e=>e[0]==='grab').length,0);
 c.update([],2.1);c.update([hand()],2.2);assert.equal(events.filter(e=>e[0]==='grab').length,0);
});
test('A one-frame pinch flicker pauses instead of dropping a carried load',()=>{
 const {c,events}=setup();c.update([hand()],1);c.update([hand({pinch:true})],1.1);
 c.update([hand({pinch:false,pointing:false})],1.15);c.update([hand({pinch:true})],1.2);
 assert.equal(events.filter(e=>e[0]==='release').length,0);assert.equal(events.filter(e=>e[0]==='resume').length,1);
 c.update([hand({pinch:false,pointing:false})],1.3);c.update([hand({pinch:false,pointing:false})],1.5);
 assert.equal(events.filter(e=>e[0]==='release').length,1);
});
test('Short occlusion preserves ownership and resumes; a different pose epoch cannot take over',()=>{
 const {c,events}=setup();c.update([hand()],1);c.update([hand({pinch:true})],1.1);
 c.update([],1.25);assert.equal(events.filter(e=>e[0]==='pause').length,1);
 c.update([hand({pinch:true})],1.4);assert.equal(events.filter(e=>e[0]==='release').length,0);
 c.update([hand({pinch:true,poseEpoch:2})],1.5);assert.equal(events.filter(e=>e[0]==='release').at(-1)[3],'lost');
});
test('Fresh intentional pinches can activate adjacent steps without moving away',()=>{
 const {c,events,hot}=setup();hot('action:connect');c.update([hand()],1);c.update([hand({pinch:true})],1.1);
 hot('action:arm');c.update([hand()],1.4);c.update([hand({pinch:true})],1.6);
 assert.deepEqual(events.filter(e=>e[0]==='action').map(e=>e[1]),['connect','arm']);
});
test('Two hands cannot acquire one object or double-toggle an action',()=>{
 const {c,events}=setup();for(let i=0;i<10;i++)c.update([hand(),hand({id:1})],1+i*.1);
 assert.equal(events.filter(e=>e[0]==='grab').length,1);
 const b=setup();b.hot('action:view');for(let i=0;i<12;i++)b.c.update([hand(),hand({id:1})],1+i*.1);
 assert.equal(b.events.filter(e=>e[0]==='action').length,1);
});
test('At 4 fps deliberate pointing still acquires and one stale sample never does',()=>{
 const {c,events}=setup();for(let i=0;i<5;i++)c.update([hand()],1+i*.25);
 assert.equal(events.filter(e=>e[0]==='grab').length,1);
});
test('Victory shortcut stays latched even when both hands move or controller is cleared',()=>{
 let fired=0;
 const c=new GestureController({hit:()=>null,grab:()=>{},move:()=>{},release:()=>{},activate:()=>{fired++;c.clear();},shortcut:h=>h.victory?'view':null});
 for(let i=0;i<40;i++)c.update([hand({victory:true,pointing:false,cursor:{x:.3+i*.008,y:.4}}),hand({id:1,victory:true,pointing:false})],1+i*.1);
 assert.equal(fired,1);
 for(let i=0;i<4;i++)c.update([hand({pointing:false})],5+i*.1);
 for(let i=0;i<12;i++)c.update([hand({victory:true,pointing:false})],5.5+i*.1);
 assert.equal(fired,2);
});
test('Closed fist cancels a point-carried load after a deliberate hold, without docking',()=>{
 const {c,events}=setup();for(let i=0;i<8;i++)c.update([hand()],1+i*.1);
 for(let i=0;i<9;i++)c.update([hand({pointing:false,fist:true})],2+i*.1);
 assert.equal(events.filter(e=>e[0]==='release').at(-1)[3],'cancel');
});
