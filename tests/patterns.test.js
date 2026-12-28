const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const src=fs.readFileSync('./app.js','utf8');
const env={console,DisplayCalibration:require('../calibration.js')};vm.createContext(env);vm.runInContext(src.slice(0,src.indexOf('let activeIndex='))+'\nthis.drawPattern=draw;this.specs=tests;',env);
let fills,images,arcs,strokes,ctx;
function fresh(){fills=[];images=[];arcs=[];strokes=[];ctx={fillStyle:'',strokeStyle:'',fillRect(x,y,w,h){fills.push([this.fillStyle,x,y,w,h])},createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},putImageData(im,x,y){images.push({im,x,y})},fillText(){},strokeRect(...args){strokes.push(args)},beginPath(){},arc(...args){arcs.push(args)},stroke(){}}}
function run(w,h,id,v,t=0){fresh();env.drawPattern(ctx,w,h,id,v,t);assert(fills.length>0);}
function pixel(x,y){x=Math.floor(x);y=Math.floor(y);for(let i=fills.length-1;i>=0;i--){const [color,a,b,w,h]=fills[i];if(x>=a&&x<a+w&&y>=b&&y<b+h)return color}return null}
const dims=[[1920,1080],[3840,2160],[390,844],[1363,936]];
let count=0;
for(const [w,h] of dims){
 for(const t of env.specs)for(const [opt] of t.variants||[['']]){
  run(w,h,t.id,opt,1234);count++;
  assert(fills.every(a=>a.slice(1).every(Number.isFinite)),t.id);
  if(t.id==='black'||(t.id==='white'&&opt==='full')){
   const vals=t.id==='black'?[0,1,2,3,4,6,8,12,16,24,32]:[208,220,232,240,244,248,250,252,254,255];
   vals.forEach((v,i)=>assert.equal(pixel(w*.075+(i+.5)*w*.85/vals.length,h*.5),'rgb('+v+','+v+','+v+')'));
  }
  if(t.id==='white'&&opt==='window'){const rw=w*Math.sqrt(.1),rh=h*Math.sqrt(.1),left=(w-rw)/2,top=(h-rh)/2;const vals=[208,220,232,240,244,248,250,252,254,255];assert(Math.abs(fills[1][3]*fills[1][4]/(w*h)-.1)<.002);vals.forEach((v,i)=>assert.equal(pixel(left+(i+.5)*rw/10,top+rh/2),'rgb('+v+','+v+','+v+')'));assert.equal(pixel(0,0),'#000')}
  if(t.id==='brightness'){let rect=fills[1];assert.equal(rect[0],'#ffffff');const area=rect[3]*rect[4]/(w*h);assert(Math.abs(area-Number(opt)/100)<.003);}
  if(t.id==='gamma'){let r=fills.at(-1),v=Math.round(255*Math.pow(.5,1/Number(opt)));assert.equal(r[0],'rgb('+v+','+v+','+v+')');const a=images[0].im;assert.equal(a.data[0],0);assert.equal(a.data[4],255);assert.equal(a.data[3],255);}
  if(t.id==='geometry'){assert.equal(arcs.length,1);assert.equal(arcs[0][2],Math.min(w,h)*.25);assert.equal(strokes.length,1);}
  if(t.id==='gradient'){assert.equal(fills.length,1+w*4);assert.equal(pixel(0,h*.125),'rgb(0,0,0)');assert.equal(pixel(w-1,h*.125),'rgb(255,255,255)');}
  if(t.id==='uniform')assert.equal(pixel(w*.5,h*.5),'rgb('+opt+','+opt+','+opt+')');
  if(t.id==='pixels')assert.equal(pixel(w*.5,h*.5),opt);
  if(t.id==='motion'){let x=fills[2][1];run(w,h,t.id,opt,1400);assert.notEqual(fills[2][1],x);}
 }
}
console.log(count+' pattern/variant combinations at 4 resolutions passed numeric draw checks');
