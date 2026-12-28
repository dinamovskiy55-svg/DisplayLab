(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DisplayCalibration=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function dimensions(w,h,dpr=1){
 w=Math.max(1,w);h=Math.max(1,h);const scale=Math.min(3,Math.max(.1,dpr||1),4096/w,2304/h);
 return {width:Math.max(1,Math.round(w*scale)),height:Math.max(1,Math.round(h*scale)),scale,capped:scale+1e-6<dpr};
}
// Interactive visual adjustment. Each observation refers to a value the user actually set.
function suggest({min,max,current,choice,history=[],initialStep=5}){
 if([min,max,current].some(v=>typeof v!=='number'||!Number.isFinite(v)||!Number.isInteger(v))||max<=min||current<min||current>max)return {status:'invalid',message:'Введи фактическое целое значение и допустимые границы из меню телевизора.'};
 const clean=history.filter(h=>h&&Number.isInteger(h.value)&&h.value>=min&&h.value<=max&&['up','down','ok'].includes(h.choice)).slice(-30);
 if(choice==='conflict')return {status:'conflict',history:clean,message:'Одновременно потеря деталей и серый чёрный: не продолжай подбирать наугад. Сначала проверь RGB-диапазон и отключи динамический контраст для сравнения.'};
 if(!['up','down','ok'].includes(choice))return {status:'invalid',message:'Выбери, что видишь.'};
 const nextHistory=[...clean,{value:current,choice}];
 if(choice==='ok')return {status:'accepted',value:current,history:nextHistory,message:'Зафиксировано по твоему визуальному ответу. Это не инструментальная калибровка.'};
 let lo=null,hi=null;
 for(const h of nextHistory){if(h.choice==='up')lo=lo===null?h.value:Math.max(lo,h.value);if(h.choice==='down')hi=hi===null?h.value:Math.min(hi,h.value)}
 if(lo!==null&&hi!==null&&lo>=hi)return {status:'conflict',history:nextHistory,message:'Ответы не образуют устойчивой границы. Повтори тест с тем же освещением, режимом и диапазоном; затем сбрось подбор.'};
 let next;
 if(lo!==null&&hi!==null){
   if(hi-lo<=1)return {status:'limit',history:nextHistory,lower:lo,upper:hi,message:'Между '+lo+' и '+hi+' нет промежуточного значения. Сравни эти два положения и выбери визуально более подходящее; не выдаю ни одно за проверенную настройку.'};
   next=Math.floor((lo+hi)/2);
 }else{
   const prev=[...clean].reverse().find(h=>h.choice!=='ok'),base=clamp(Math.round(initialStep),1,max-min);
   const step=prev&&prev.choice!==choice?Math.max(1,Math.floor(base/2)):base;
   next=clamp(current+(choice==='up'?step:-step),min,max);
 }
 if(next===current)return {status:'limit',history:nextHistory,message:'Достигнута граница настройки. Не увеличивай диапазон сверх значений меню; проверь источник и другие настройки.'};
 return {status:'try',value:next,history:nextHistory,lower:lo,upper:hi,message:'Выставь '+next+' в меню ТВ, затем снова взгляни на тот же шаблон.'};
}
function cadence(times){
 if(!Array.isArray(times)||times.length<21)return null;
 const gaps=times.slice(1).map((t,i)=>t-times[i]).filter(x=>Number.isFinite(x)&&x>0);if(gaps.length<20)return null;
 const span=gaps.reduce((a,b)=>a+b,0);if(span<500)return null;
 const sorted=gaps.slice().sort((a,b)=>a-b),mid=sorted.length>>1,median=sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
 return {fps:gaps.length*1000/span,medianMs:median,maxMs:sorted[sorted.length-1],longGaps:gaps.filter(g=>g>median*1.5).length,observations:gaps.length};
}
return {dimensions,suggest,cadence};
});
