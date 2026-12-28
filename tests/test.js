const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const html=fs.readFileSync('index.html','utf8'),ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
let paints=[],storage={},alerts=[],time=100,raf=[],timeouts=[],ctxObj,env;
const ctx={
 set fillStyle(v){this.color=v},get fillStyle(){return this.color},fillRect(x,y,w,h){assert([x,y,w,h].every(Number.isFinite));paints.push([this.color,x,y,w,h])},
 createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)}},putImageData(im,x,y){assert(im.data.length===im.width*im.height*4);paints.push(['image',x,y,im.width,im.height])},fillText(){},strokeRect(){},beginPath(){},arc(){},stroke(){}
};
class El{
 constructor(tag='DIV'){this.tagName=tag;this.children=[];this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.style={};this.className='';this.classList={toggle(){},add(){},remove(){}};this.width=640;this.height=360;this.clientWidth=1280;this.clientHeight=720;this.attrs={}}
 append(...args){this.children.push(...args);if(this.tagName==='SELECT'&&!this.value)this.value=this.children[0]?.value||''}
 replaceChildren(...args){this.children=[];if(this.tagName==='SELECT')this.value='';this.append(...args)}
 get options(){return this.children}get selectedOptions(){return this.children.filter(c=>c.value===this.value)}get selectedIndex(){return this.children.findIndex(c=>c.value===this.value)}
 set selectedIndex(i){this.value=this.children[i]?.value||''}
 getContext(){return ctx}getClientRects(){return this.hidden?[]:[{}]}closest(){return null}setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}focus(){env.document.activeElement=this}scrollIntoView(){}click(){if(!this.disabled)this.onclick?.()}dispatchEvent(e){if(e.type==='change')this.onchange?.();else if(e.type==='input')this.oninput?.()}
 requestFullscreen(){env.document.fullscreenElement=this;return Promise.resolve()}
}
const els=Object.fromEntries(ids.map(i=>[i,new El()]));
for(const [id,vals] of Object.entries({model:['lgc5','oled','lcd','general'],source:['xbox','tv','pc'],room:['dark','dim','bright'],variant:[],inputPort:['unspecified','hdmi1','hdmi2','hdmi3','hdmi4'],pictureMode:['unspecified','game','cinema','filmmaker','expert','standard','other']})){els[id]=new El('SELECT');for(const v of vals){const o=new El('OPTION');o.value=v;o.textContent=v;els[id].append(o)}}els.wizard.hidden=true;els.stage.hidden=true;
const events={},windowEvents={};env={console,DisplayCalibration:require('../calibration.js'),document:{getElementById:i=>{assert(els[i],i);return els[i]},createElement:t=>new El(t.toUpperCase()),body:new El(),addEventListener:(k,f)=>events[k]=f,exitFullscreen(){this.fullscreenElement=null;return Promise.resolve()},querySelectorAll:()=>Object.values(els)},window:{devicePixelRatio:1,matchMedia:()=>({matches:false}),addEventListener:(k,f)=>windowEvents[k]=f},navigator:{userAgent:'Xbox',getGamepads:()=>[],clipboard:{writeText:async()=>{}}},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},performance:{now:()=>time},requestAnimationFrame:f=>{raf.push(f);return raf.length},cancelAnimationFrame(){},setTimeout:f=>{timeouts.push(f);return timeouts.length},clearTimeout(){},confirm:()=>true,Blob,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},Event:class{constructor(type){this.type=type}}};
vm.createContext(env);vm.runInContext(fs.readFileSync('app.js','utf8'),env);
assert.equal(els.cards.children.length,11);assert.equal(els.hdmiChecks.children.length,5);assert.equal(els.hdrChecks.children.length,5);
els.begin.click();assert.equal(els.testTitle.textContent,'Тёмные детали');assert(!els.wizard.hidden);
els.showPattern.click();assert(!els.stage.hidden);assert.equal(els.pattern.width,1280);assert(els.main.attrs.inert!==undefined);
time+=1000;els.stage.click();assert(els.stage.hidden);assert(!('inert' in els.main.attrs));
els.testNote.value='Чёрный 50';els.testNote.oninput();els.pass.click();assert.equal(els.testTitle.textContent,'Светлые детали');
els.issue.click();assert.equal(els.testTitle.textContent,'Комфортная яркость');assert.equal(els.variant.children.length,3);els.variant.value='50';els.variant.onchange();els.showPattern.click();assert(!els.stage.hidden);events.visibilitychange();time+=1000;els.stage.click();assert(els.stage.hidden);
els.skip.click();assert.equal(els.testTitle.textContent,'Приблизительная гамма');assert.equal(els.variant.value,'2.2');assert(paints.some(p=>p[0]==='image'));els.variant.value='2.4';els.variant.onchange();els.next.click();
for(let i=4;i<11;i++){assert(!els.wizard.hidden);els.next.click()}assert(els.wizard.hidden);
els.model.value='lcd';els.model.onchange();assert.equal(els.count.textContent,'0 / 11 отмечено');els.model.value='lgc5';els.model.onchange();assert.equal(els.count.textContent,'3 / 11 отмечено');els.copyResult.click();assert(els.resultText.textContent.includes('Чёрный 50'));assert(els.resultText.textContent.includes('Светлые детали: проблема'));
els.resetResult.click();assert.equal(els.count.textContent,'0 / 11 отмечено');
for(const [i,t] of ['black','white','brightness','gamma','sharp','geometry','gradient','colors','uniform','pixels','motion'].entries()){
 paints=[];vm.runInContext("drawPreview();",env);const c=els.cards.children[i];c.click();assert(paints.length>0,t);
}
console.log('11 pattern render checks; wizard, profiles, notes, results, fullscreen lifecycle and HDR checklist passed in DOM/Canvas mock');
els.model.value='lgc5';els.model.onchange();els.begin.click();
assert(!els.autoPanel.hidden);els.autoCurrent.value='50';els.autoMin.value='0';els.autoMax.value='100';
els.autoChoices.children[0].click();assert.equal(els.autoValue.textContent,'Попробуй: 52');assert(!els.autoApply.hidden);
els.autoApply.click();assert(!els.stage.hidden);assert.equal(els.autoCurrent.value,'52');time+=1000;els.stage.click();assert(els.stage.hidden);
els.autoChoices.children[1].click();assert.equal(els.autoValue.textContent,'Попробуй: 51');
els.autoApply.click();time+=1000;els.stage.click();els.autoChoices.children[2].click();assert.equal(els.autoValue.textContent,'Итог: 51');
els.threshold.value='8';els.threshold.onchange();
els.copyResult.click();assert(els.resultText.textContent.includes('51 (подтверждено пользователем)'));assert(els.resultText.textContent.includes('8/255'));
els.inputPort.value='hdmi1';els.inputPort.onchange();assert(els.resultText.hidden);assert(!els.resultList.children.some(x=>x.textContent.includes?.('51 (подтверждено')));
els.inputPort.value='unspecified';els.inputPort.onchange();els.copyResult.click();assert(els.resultText.textContent.includes('51 (подтверждено пользователем)'));
els.showPattern.click();assert(!els.stage.hidden);els.stageNext.click();assert.equal(els.testTitle.textContent,'Светлые детали');assert(!els.stage.hidden);assert.equal(els.variant.value,'window');time+=200;els.stageVariantNext.click();assert.equal(els.variant.value,'full');
els.stageExit.click();assert(els.stage.hidden);assert(!els.main.attrs.inert);
console.log('Auto adjustment: 50 → 52 → 51, summary, HDMI separation, stage navigation passed');
