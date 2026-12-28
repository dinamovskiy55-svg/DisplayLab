const assert=require('node:assert/strict');
const {dimensions,suggest,cadence}=require('../calibration.js');
for(const [w,h,dpr] of [[1920,1080,2],[390,844,3],[2160,3840,1],[5120,1440,1],[1363,936,1]]){
 const d=dimensions(w,h,dpr);assert(d.width<=4096&&d.height<=2304);assert(Math.abs(d.width/d.height/(w/h)-1)<.002);
}
let r=suggest({min:0,max:100,current:50,choice:'up',initialStep:5});assert.equal(r.value,55);
r=suggest({min:0,max:100,current:55,choice:'down',history:r.history});assert.equal(r.value,52);
r=suggest({min:0,max:100,current:52,choice:'up',history:r.history});assert.equal(r.value,53);
r=suggest({min:0,max:100,current:53,choice:'ok',history:r.history});assert.equal(r.status,'accepted');assert.equal(r.value,53);
assert.equal(suggest({min:0,max:100,current:100,choice:'up'}).status,'limit');
assert.equal(suggest({min:0,max:100,current:0,choice:'down'}).status,'limit');
assert.equal(suggest({min:0,max:100,current:NaN,choice:'up'}).status,'invalid');
assert.equal(suggest({min:0,max:100,current:10,choice:'conflict'}).status,'conflict');
assert.equal(suggest({min:0,max:100,current:50,choice:'down',history:[{value:50,choice:'up'}]}).status,'conflict');
assert.equal(suggest({min:0,max:100,current:51,choice:'down',history:[{value:50,choice:'up'}]}).status,'limit');
assert.equal(suggest({min:-50,max:50,current:-10,choice:'up',initialStep:2}).value,-8);
assert.equal(cadence([0,16,32]),null);
const times=Array.from({length:121},(_,i)=>i*1000/60);assert(Math.abs(cadence(times).fps-60)<.01);times[60]+=16;assert(cadence(times).longGaps>0);
console.log('Calibration suggestions, boundaries/conflicts, aspect ratio and browser cadence checks passed');
