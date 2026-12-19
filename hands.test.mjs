import{test}from'node:test';import assert from'node:assert/strict';
import{HandDecoder,classify,inferenceSize}from'../dist/src/hands.js';import{coverPoint}from'../dist/src/math.js';
import{OneEuroFilter}from'../dist/vendor/one-euro/OneEuroFilter.js';
export function palm(){return[[.5,.8],[.6,.7],[.66,.58],[.66,.49],[.62,.4],
  [.42,.61],[.4,.48],[.39,.38],[.38,.29],[.5,.59],[.5,.44],[.5,.33],[.5,.22],
  [.58,.61],[.6,.47],[.61,.37],[.62,.28],[.65,.65],[.69,.54],[.72,.47],[.75,.4]].map(([x,y])=>({x,y,z:0}));}
test('pinch hysteresis rejects hovering fingers and keeps a grab through small jitter',()=>{
  const p=palm();assert.equal(classify(p).pinch,false);assert.equal(classify(p).openPalm,true);
  p[4]={...p[8],x:p[8].x+.03};assert.equal(classify(p).pinch,true);
  p[4].x=p[8].x+.10;assert.equal(classify(p,true).pinch,true);assert.equal(classify(p,false).pinch,false);
  p[4].x=p[8].x+.16;assert.equal(classify(p,true).pinch,false);
});
test('pinch classification is invariant to hand size',()=>{
  const p=palm();p[4]={...p[8],x:p[8].x+.03};
  const small=p.map(q=>({x:.5+(q.x-.5)*.5,y:.5+(q.y-.5)*.5,z:0}));
  assert.equal(classify(p).pinch,classify(small).pinch);
});
test('camera cover transform crops then mirrors, including portrait',()=>{
  assert.deepEqual(coverPoint({x:.5,y:.5},1280,720,800,600),{x:.5,y:.5});
  assert.ok(coverPoint({x:.25,y:.5},1280,720,800,600).x>.75);
  const p=coverPoint({x:.6,y:.5},1280,720,360,800);assert.ok(p.x<.2);
});
test('two hand identities survive swapped MediaPipe result order',()=>{
  const decoder=new HandDecoder((x,y)=>({x,y,z:0}));const a=palm(),b=palm().map(p=>({...p,x:p.x-.30}));
  const result=(landmarks,time)=>({landmarks,time,handedness:landmarks.map((_,i)=>[{categoryName:i?'Right':'Left'}])});
  const first=decoder.decode(result([a,b],1000),800,600,800,600);
  const swapped=decoder.decode(result([b,a],1033),800,600,800,600);
  assert.equal(first[0].id,swapped[1].id);assert.equal(first[1].id,swapped[0].id);
});
test('one-euro filtering reduces stationary noise while responding to motion',()=>{
  const f=new OneEuroFilter(30,1.8,.035);let raw=0,filtered=0;
  for(let i=0;i<120;i++){const x=i%2?.03:-.03;const y=f.filter(x,i/30);if(i>20){raw+=x*x;filtered+=y*y;}}
  assert.ok(filtered<raw*.15);
  let y;for(let i=120;i<150;i++)y=f.filter(1,i/30);assert.ok(y>.99);
});
test('mobile portrait inference stays within the same pixel budget as landscape',()=>{
  assert.deepEqual(inferenceSize(1920,1080),{width:640,height:360});
  assert.deepEqual(inferenceSize(1080,1920),{width:360,height:640});
  assert.deepEqual(inferenceSize(320,240),{width:320,height:240});
  assert.equal(inferenceSize(0,0),null);
});
test('Pointer smoothing removes stationary jitter without lagging a deliberate move',()=>{
 const decoder=new HandDecoder((x,y)=>({x,y}),{reachAssist:true});let raw=0,smooth=0,prev,prevRaw,last;
 for(let i=0;i<60;i++){
  const p=palm().map(q=>({...q,x:q.x+(i%2?.007:-.007)}));
  const h=decoder.decode({landmarks:[p],time:1000+i*40},960,540,1000,600)[0];
  if(i>5){raw+=Math.abs(h.rawCursor.x-prevRaw);smooth+=Math.abs(h.cursor.x-prev);}
  prevRaw=h.rawCursor.x;prev=h.cursor.x;last=h;
 }
 assert.ok(smooth<raw*.6);
 const p=palm().map(q=>({...q,x:q.x-.1}));
 for(let i=0;i<8;i++)last=decoder.decode({landmarks:[p],time:3400+i*40},960,540,1000,600)[0];
 assert.ok(Math.abs(last.rawCursor.x-last.cursor.x)<.01);
});
test('Victory is a distinct pose and cannot accidentally dwell-click a control',()=>{
 const p=palm();for(const i of[16,20])p[i]={...p[i-3],y:p[i-3].y+.08};
 const h=new HandDecoder((x,y)=>({x,y})).decode({landmarks:[p],time:1000},960,540,1000,600)[0];
 assert.equal(h.victory,true);assert.equal(h.pointing,false);
});
test('A distant newly appearing hand starts a new pose epoch instead of inheriting a grip',()=>{
 const d=new HandDecoder((x,y)=>({x,y})),p=palm();
 const a=d.decode({landmarks:[p],time:1000},960,540,1000,600)[0];
 const b=d.decode({landmarks:[p.map(q=>({...q,x:q.x-.5}))],time:1100},960,540,1000,600)[0];
 assert.ok(a.id!==b.id||b.poseEpoch>a.poseEpoch);
});
