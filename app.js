'use strict';
const $=id=>document.getElementById(id), rgb=(v)=>'rgb('+v+','+v+','+v+')', clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const tests=[
 {id:'black',title:'Тёмные детали',badge:'Уровень чёрного',swatch:'black',intro:'Проверь, не пропадают ли детали в тенях и не становится ли чёрный серым. Значения — коды RGB браузера, не HDMI.',steps:['Используй нужный SDR-режим; убедись, что диапазон RGB источника и ТВ согласован.','В тёмной комнате сравни полосы на чёрном фоне. Самые тёмные могут быть едва видны.','Если исчезают даже заметно более светлые полосы, проверь уровень чёрного; если фон серый, не поднимай его ещё выше. Не пытайся любой ценой различить 1/255.'],setting:'LG: Яркость экрана / уровень чёрного. Не OLED Pixel Brightness. Не путай диапазон RGB с яркостью подсветки.'},
 {id:'white',title:'Светлые детали',badge:'Контраст SDR',swatch:'white',intro:'Сравни светлые ступени на белом фоне. Тест выявляет заметное слияние светлых оттенков.',steps:['Нужен SDR, без динамического контраста или усиления света во время теста.','Сравни ступени: более тёмные белые должны различаться, соседние самые светлые могут сливаться визуально.','Если большая часть полос исчезает, попробуй немного уменьшить контраст и перепроверь чёрный. Не изменяй HDR-контраст по этому тесту.'],setting:'LG: Контраст. Меняй небольшими шагами и фиксируй исходное значение.'},
 {id:'brightness',title:'Комфортная яркость',badge:'Белый SDR',swatch:'level',intro:'Белое окно разного размера помогает ориентироваться по комфорту и заметить зависимость яркости от площади белого. Это не измерение нит.',steps:['Выбери обычное освещение комнаты.','Сравни небольшое белое окно и более крупное. Настрой общую яркость, чтобы смотреть без напряжения глаз.','На OLED/локальном затемнении окно разного размера может выглядеть иначе: не отключай защиту панели.'],setting:'LG OLED: Яркость пикселей OLED. LCD: подсветка / Brightness (название зависит от модели). Не чёрный уровень.',variants:[['10','Белое окно 10% площади'],['25','Белое окно 25% площади'],['50','Белое окно 50% площади']]},
 {id:'gamma',title:'Приблизительная гамма',badge:'Только визуально',swatch:'gamma',intro:'Сравни центральное однородное серое поле с мелкой чёрно-белой сеткой. Настоящая измеренная гамма может отличаться.',steps:['Смотри с расстояния, на котором чёрные и белые точки сливаются в серый.','Выбирай варианты 2,0 / 2,2 / 2,4, чтобы найти наиболее близкое поле. Не оценивай при масштабировании или очевидном муаре.','Ориентир SDR: 2,2 при умеренном освещении, 2,4/BT.1886 в тёмной комнате для видео. Не используй этот шаблон для HDR.'],setting:'LG: Гамма. Приблизительный зрительный тест; точная EOTF требует измерителя.',variants:[['2.0','Гамма 2,0'],['2.2','Гамма 2,2'],['2.4','Гамма 2,4']]},
 {id:'sharp',title:'Резкость и ореолы',badge:'Чёткость',swatch:'sharp',intro:'Проверь мелкие линии и границы. Лишнее усиление резкости добавляет светлые/тёмные ореолы.',steps:['Установи правильный формат экрана, избегай увеличения браузера.','Посмотри на границы чёрного и белого. Не должно быть дополнительных контуров.','Уменьшай повышение резкости до исчезновения лишних контуров. Значение нейтрального положения зависит от модели и входа.'],setting:'LG: Чёткость → Резкость. Выключи лишние усилители при сравнении. Масштаб браузера может менять тонкие линии.'},
 {id:'geometry',title:'Геометрия и границы',badge:'Масштабирование',swatch:'geometry',intro:'Проверка видимой части изображения, соотношения сторон и грубого масштабирования.',steps:['Открой полноэкранный режим.','Все угловые метки и наружная рамка должны быть видны, круг должен выглядеть круглым.','Если рамка обрезана, проверь формат ТВ / Just Scan / overscan. Браузер может всё равно не выводить нативные 4K.'],setting:'LG: Формат экрана / Just Scan (Точное сканирование), если доступно; Xbox: масштаб и разрешение.'},
 {id:'gradient',title:'Градиенты и полосы',badge:'Плавность оттенков',swatch:'color',intro:'Градиенты серого и отдельных RGB-каналов показывают грубый бэндинг, оттенки и провалы.',steps:['Ищи заметные ступеньки, цветные полосы или резкие переходы.','Сравни с выключенным динамическим контрастом и обработкой градиентов, не скрывай проблему за потерей деталей.','Браузерные градиенты могут иметь 8-битное квантование; это не доказывает битность HDMI или дефект панели.'],setting:'Чёткость / плавная градация, динамический контраст. Результат зависит от источника и обработки.'},
 {id:'colors',title:'Цветовые ступени',badge:'Различимость цветов',swatch:'color',intro:'Оцени, не сливаются ли оттенки насыщенных цветов. Нельзя определить точность цвета, охват или баланс белого на глаз по этому тесту.',steps:['Сравни уровни каждого основного цвета. Большинство ступеней должны отличаться.','Если насыщенные края явно сливаются, проверь усиление цвета и динамический режим.','Не правь RGB-баланс белого или CMS по субъективному восприятию. Для D65 и точных цветов требуется колориметр.'],setting:'LG: Глубина цвета, цветовой охват — сначала нейтральный профиль/авто. Не повышай насыщенность для исправления клиппинга.'},
 {id:'uniform',title:'Равномерность панели',badge:'Диагностика',swatch:'uniform',intro:'Однородные поля помогают заметить полосы, пятна, неравномерность подсветки и оттенок.',steps:['Выбери серое поле 5%, 10%, 50% или белое. Смотри с обычного расстояния.','На низкой яркости OLED может показывать некоторую неравномерность. Сравни, видна ли она в обычном контенте.','На LCD проверь пятна и углы, не делая вывод только по одному полю.'],setting:'Не корректируй сервисное меню. Если сильная неравномерность заметна в играх/фильмах, зафиксируй фото.',variants:[['13','5% RGB'],['26','10% RGB'],['128','50% RGB'],['235','92% RGB']]},
 {id:'pixels',title:'Пиксели и субпиксели',badge:'Диагностика',swatch:'pixel',intro:'Однотонные поля для поиска неподвижных светящихся или тёмных точек.',steps:['Проверь по очереди чёрное, белое, красное, зелёное и синее поля.','Подойди ближе при необходимости. Одинаковая пятнышко в одном месте на нескольких полях требует проверки.','Не запускай агрессивные мигающие «ремонты пикселей» и не дави на экран.'],setting:'Нет настройки. Это визуальная диагностика, а не исправление пикселей.',variants:[['#000000','Чёрный'],['#ffffff','Белый'],['#ff0000','Красный'],['#00ff00','Зелёный'],['#0000ff','Синий']]},
 {id:'motion',title:'Движение и шлейфы',badge:'Сравнение режимов',swatch:'motion',intro:'Плавно движущиеся блоки для сравнения воспринимаемой чёткости движения. Не измеряет задержку и аппаратную частоту обновления.',steps:['Следи глазами за движущимся блоком.','Сравни между режимами ТВ, сохраняя скорость и источник. На OLED размытие может зависеть от удержания кадра.','Частоту 120 Гц и VRR подтверждай по Xbox и игровому меню телевизора, а не по браузерной анимации.'],setting:'Игровой режим / обработка движения. Не включай интерполяцию ради «плавности» в соревновательной игре без оценки задержки.',variants:[['0.25','Медленно'],['0.5','Средняя скорость'],['0.9','Быстро']]}
];
const byId=id=>tests.find(t=>t.id===id);
const profiles={
 lgc5:'LG C5: для Xbox выбери Game Optimizer на HDMI-входе. Отключи автоматические изменения яркости/динамический контраст на время SDR-настройки, если они мешают постоянству. OLED Pixel Brightness меняет общую яркость; Screen Brightness / Black Level — другой параметр. Не отключай штатную защиту OLED.',
 oled:'OLED / QD-OLED: выбери точный или игровой режим под нужный источник. Различай общую яркость и уровень чёрного. Не отключай защиту панели; сравнивай небольшие и большие белые поля.',
 lcd:'LCD / QLED / Mini-LED: выбери точный или игровой режим. Подсветка меняет общую яркость, уровень чёрного — детали теней. Локальное затемнение влияет на шаблоны, сравнивай в режиме фактического использования.',
 general:'Выбери нужный режим изображения. Не копируй значения из меню другой модели. На время сравнения избегай автоматической регулировки яркости и динамического контраста.'
};
const checksHDMI=[['hdmi','Подключение HDMI и подходящий порт / кабель; расширенный режим HDMI включён, если нужен.'],['4k','Xbox → Параметры ТВ и дисплея → Сведения о 4K-телевизоре: проверены поддерживаемые режимы.'],['120','Разрешение и 60/120 Гц выбраны по реальной поддержке; игры могут работать с другой частотой кадров.'],['vrr','VRR и ALLM включены только при поддержке; режим подтверждён в меню ТВ.'],['rgb','Диапазон сигнала согласован: стандартный Xbox и соответствующий Auto/Limited на ТВ, или PC RGB/Full на обеих сторонах.']];
const checksHDR=[['game','Подтверждён игровой режим на HDMI-входе при активном HDR10.'],['mapping','Если доступен HGiG или отключение динамического tone mapping, выбрана настройка до системной калибровки.'],['bright','Убедился, что штатная экономия/автоматическая яркость не меняет картину во время теста. Защиту OLED не отключаю.'],['system','Выполнены три экрана «Калибровка HDR для игр» в настройках Xbox.'],['ingame','Проверены настройки HDR конкретной игры; Dolby Vision оценивается отдельно.']];
let state={model:'lgc5',source:'xbox',room:'dark',records:{},tv:false,pad:false};
try{const saved=JSON.parse(localStorage.getItem('displaylab-v1')||'null');if(saved&&typeof saved==='object')state={...state,...saved,records:saved.records&&typeof saved.records==='object'?saved.records:{}}}catch{}
if(!profiles[state.model])state.model='lgc5';
function save(){try{localStorage.setItem('displaylab-v1',JSON.stringify(state))}catch{}}
function record(){const key=[state.model,state.source,state.room].join('/');return state.records[key]||=({answers:{},notes:{},checks:{},hdr:''})}
function draw(ctx,w,h,id,v,elapsed=0){
  const fill=(color,x=0,y=0,ww=w,hh=h)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(ww)),Math.max(1,Math.round(hh)))};
  const text=(s,x,y,sz=Math.max(11,w*.017),color='#aaa')=>{ctx.font=Math.round(sz)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(String(s),x,y)};
  fill('#000');ctx.imageSmoothingEnabled=false;
  if(id==='black'||id==='white'){
    const black=id==='black', vals=black?[0,1,2,3,4,6,8,12,16,24,32]:[208,220,232,240,244,248,250,252,254,255];
    fill(black?'#000':'#fff');const bw=w*.85/vals.length,top=h*.24;
    vals.forEach((value,i)=>{const x=w*.075+i*bw;fill(rgb(value),x+2,top,bw-4,h*.49);text(value,x+bw/2,h*.80,w*.015,black?'#a0a0a0':'#505050')});
    return;
  }
  if(id==='brightness'){const ratio=Math.sqrt(Number(v||10)/100);fill('#ffffff',(1-ratio)*w/2,(1-ratio)*h/2,w*ratio,h*ratio);return}
  if(id==='gamma'){
    fill('#808080');
    // Render a one-backing-pixel checkerboard at exactly 50% black/white.
    const size=Math.max(2,Math.round(w*.58)),height=Math.max(2,Math.round(h*.58)),a=Math.max(0,Math.floor((w-size)/2)),b=Math.max(0,Math.floor((h-height)/2));
    const pattern=ctx.createImageData(size,height);for(let y=0;y<height;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,val=(x+y)%2?255:0;pattern.data[i]=pattern.data[i+1]=pattern.data[i+2]=val;pattern.data[i+3]=255}ctx.putImageData(pattern,a,b);
    const code=Math.round(255*Math.pow(.5,1/Number(v||2.2)));fill(rgb(code),w*.38,h*.37,w*.24,h*.26);
    text('Сравни серый центр с сеткой',w*.5,h*.88,w*.018,'#dedede');return;
  }
  if(id==='sharp'){
    fill('#222');const bh=h*.6,top=h*.2;for(let i=0;i<4;i++){const x=Math.round(w*(.05+i*.23)),ww=Math.round(w*.20),stride=[1,2,4,8][i];fill('#fff',x,top,ww,bh);for(let xx=x;xx<x+ww;xx+=stride*2)fill('#000',xx,top,Math.min(stride,x+ww-xx),bh);text(stride+' px',x+ww/2,h*.88,w*.018,'#bdbdbd')}
    return;
  }
  if(id==='geometry'){
    fill('#101010');const bw=Math.max(1,Math.round(w*.003));ctx.strokeStyle='#7fa6bd';ctx.lineWidth=bw;ctx.strokeRect(bw/2,bw/2,w-bw,h-bw);
    for(let i=1;i<10;i++){fill('#475563',w*i/10,0,1,h);fill('#475563',0,h*i/10,w,1)}
    ctx.strokeStyle='#fff';ctx.beginPath();ctx.arc(w/2,h/2,Math.min(w,h)*.25,0,Math.PI*2);ctx.stroke();const l=Math.min(w,h)*.045;
    for(const [x,y,dx,dy] of [[bw,bw,1,1],[w-bw,bw,-1,1],[bw,h-bw,1,-1],[w-bw,h-bw,-1,-1]]){fill('#fff',Math.min(x,x+dx*l),y,bw+Math.abs(dx*l),bw);fill('#fff',x,Math.min(y,y+dy*l),bw,bw+Math.abs(dy*l))}
    text('Все углы должны быть видны',w/2,h*.85,w*.018,'#fff');return;
  }
  if(id==='gradient'){
    const channels=[v=>rgb(v),v=>'rgb('+v+',0,0)',v=>'rgb(0,'+v+',0)',v=>'rgb(0,0,'+v+')'];channels.forEach((fn,i)=>{for(let x=0;x<w;x++){let val=Math.round(255*x/Math.max(1,w-1));fill(fn(val),x,i*h/4,1,h/4+1)}});return;
  }
  if(id==='colors'){
    const colors=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[0,1,1],[1,0,1]];colors.forEach((c,j)=>{for(let i=0;i<10;i++){const val=Math.round(255*(i+1)/10);fill('rgb('+c.map(n=>n*val).join(',')+')',i*w/10,j*h/6,w/10+1,h/6+1)}});return;
  }
  if(id==='uniform'){fill(rgb(Number(v||13)));return}
  if(id==='pixels'){fill(v||'#000000');return}
  if(id==='motion'){
    fill('#333');const speed=Number(v||.5),block=Math.max(10,w*.07),x=((elapsed/1000*speed*w)%(w+block))-block;
    for(let i=0;i<3;i++){const y=h*(.22+i*.27),bh=h*.13;fill(['#ddd','#888','#111'][i],x,y,block,bh);fill(['#ddd','#888','#111'][i],x+w+block,y,block,bh);
    for(let n=0;n<4;n++){fill(['#333','#ddd','#888'][i],x+n*block/5,y,Math.max(1,block/20),bh)}}
  }
}
let activeIndex=0,stageOpen=false,prevFocus=null,stageTimer=null,hintTimer=null,rafStage=0,startedAt=0,activeVariant='',gamepadReady=false,gamepadHeld=[],gamepadKey='',padFocus=null,ignoreUntil=0;
function profileTips(){
  const source=state.source==='xbox'?' Xbox: запускай SDR-шаблоны в Edge именно на HDMI-входе Xbox. Проверь, что ТВ в SDR и целевом игровом режиме.':state.source==='tv'?' Встроенный браузер ТВ использует другой источник и может иметь отдельные настройки изображения. Результаты не переносятся автоматически на HDMI Xbox.':' Проверь разрешение источника и масштаб браузера; тесты относятся к текущему входу.';
  $('setupTips').textContent=profiles[state.model]+source+' Освещение: '+({dark:'темно — комфортная яркость ниже; видео часто на 2,4/BT.1886.',dim:'умеренно — ориентир 2,2 для SDR.',bright:'светло — настрой комфортную подсветку, не поднимай чёрный уровень.'}[state.room]||'выбери условия просмотра.');
  $('hdrProfile').textContent=state.model==='lgc5'?'LG C5: при активном HDR10 зайди в Game Optimizer → Экран → Tone Mapping Compensation → HGiG, если доступно. Затем настрой HDR на Xbox. Названия зависят от прошивки.':'Выбери HDR-игровой режим, HGiG/отключение динамического отображения яркости только если у твоего ТВ это поддерживается. Не копируй настройки другого телевизора.';
}
function drawPreview(){
  const c=$('preview'),t=tests[activeIndex];draw(c.getContext('2d'),c.width,c.height,t.id,activeVariant,350);
}
function showTest(index,scroll=true){
  activeIndex=clamp(index,0,tests.length-1);const t=tests[activeIndex],r=record();
  $('wizard').hidden=false;$('stepMeta').textContent='SDR · тест '+(activeIndex+1)+' из '+tests.length;$('testTitle').textContent=t.title;$('testBadge').textContent=t.badge;$('testIntro').textContent=t.intro;
  $('testSteps').replaceChildren(...t.steps.map(s=>{const el=document.createElement('li');el.textContent=s;return el}));
  $('testSetting').textContent=state.model==='lgc5'?t.setting:t.setting.replace(/LG[^:]*:/,'Ориентир:');
  $('variant').replaceChildren();$('variantLabel').hidden=!t.variants;
  for(const [value,name] of t.variants||[]){const o=document.createElement('option');o.value=value;o.textContent=name;$('variant').append(o)}
  if(t.id==='gamma')$('variant').value='2.2';activeVariant=t.variants?$('variant').value:'';
  $('testNote').value=r.notes[t.id]||'';$('prev').disabled=activeIndex===0;$('next').textContent=activeIndex===tests.length-1?'К результатам':'Следующий';
  $('stepbar').replaceChildren(...tests.map((item,i)=>{const e=document.createElement('span');e.className=i===activeIndex?'current':r.answers[item.id]?'done':'';return e}));drawPreview();if(scroll)$('wizard').scrollIntoView({block:'start'});if(state.pad&&scroll)focusPad($('showPattern'));
}
function updateCards(){
  const r=record(),c=$('cards');c.replaceChildren();
  tests.forEach((t,i)=>{
    const b=document.createElement('button');b.className='test-card'+(r.answers[t.id]?' done':'');const sw=document.createElement('div');sw.className='swatch s-'+t.swatch;const title=document.createElement('h3');title.textContent=t.title;const p=document.createElement('p');p.textContent=t.intro;const q=document.createElement('span');q.className='open';q.textContent=r.answers[t.id]?({pass:'Отмечено: нормально',issue:'Отмечено: проблема',skip:'Пропущено'}[r.answers[t.id]]||'Открыть'):'Открыть тест';
    b.append(sw,title,p,q);b.onclick=()=>showTest(i);c.append(b)
  });$('count').textContent=Object.keys(r.answers).length+' / '+tests.length+' отмечено';
}
function renderResults(){
 const r=record(),counts={pass:0,issue:0,skip:0};for(const v of Object.values(r.answers))if(v in counts)counts[v]++;
 $('score').replaceChildren(...[['Нормально',counts.pass],['Проблемы',counts.issue],['Пропущено',counts.skip],['Не проверено',tests.length-counts.pass-counts.issue-counts.skip]].map(([k,v])=>{const e=document.createElement('span');e.className='tag';e.textContent=k+': '+v;return e}));
 $('resultList').replaceChildren(...tests.map(t=>{const el=document.createElement('div');el.className='result-line';const name=document.createElement('span');name.textContent=t.title+(r.notes[t.id]?' · '+r.notes[t.id]:'');const st=document.createElement('strong');st.textContent=({pass:'Нормально',issue:'Проблема',skip:'Пропущено'}[r.answers[t.id]]||'—');st.className=r.answers[t.id]==='pass'?'passed':r.answers[t.id]==='issue'?'warn':'';el.append(name,st);return el}));
}
function resultsText(){const r=record(),label=id=>$(id).selectedOptions[0]?.textContent||$(id).value;return ['DisplayLab v0.1 · '+label('model'),'Источник: '+label('source')+' · '+label('room'),...tests.map(t=>t.title+': '+({pass:'нормально',issue:'проблема',skip:'пропущено'}[r.answers[t.id]]||'не проверено')+(r.notes[t.id]?' — '+r.notes[t.id]:'')),'HDR/HDMI: '+([...checksHDMI,...checksHDR].filter(([k])=>r.checks[k]).length)+' из 10 пунктов','HDR: '+(r.hdr||'без заметок'),'Визуальная оценка, не инструментальные измерения.'].join('\n')}
function updateChecks(){for(const [id,items] of [['hdmiChecks',checksHDMI],['hdrChecks',checksHDR]]){$(id).replaceChildren(...items.map(([key,label])=>{const el=document.createElement('label');el.className='check';const input=document.createElement('input');input.type='checkbox';input.checked=!!record().checks[key];input.onchange=()=>{record().checks[key]=input.checked;save()};const span=document.createElement('span');span.textContent=label;el.append(input,span);return el}))}$('hdrNote').value=record().hdr||''}
function updateProfile(){
  profileTips();updateCards();updateChecks();renderResults();if(!$('wizard').hidden)showTest(activeIndex,false);
}
function complete(kind){const r=record(),t=tests[activeIndex];r.answers[t.id]=kind;r.notes[t.id]=$('testNote').value;save();updateCards();renderResults();goNext()}
function goNext(){if(activeIndex===tests.length-1){$('wizard').hidden=true;$('results').scrollIntoView({block:'start'});if(state.pad)focusPad($('copyResult'))}else showTest(activeIndex+1)}
function stageSize(){const c=$('pattern'),d=Math.min(3,window.devicePixelRatio||1);c.width=Math.max(1,Math.min(4096,Math.round(c.clientWidth*d)));c.height=Math.max(1,Math.min(2304,Math.round(c.clientHeight*d)))}
function paintStage(t){if(!stageOpen)return;const c=$('pattern');draw(c.getContext('2d'),c.width,c.height,tests[activeIndex].id,activeVariant,t-startedAt);if(tests[activeIndex].id==='motion')rafStage=requestAnimationFrame(paintStage)}
function redrawStage(){if(!stageOpen)return;stageSize();if(tests[activeIndex].id!=='motion')paintStage(performance.now())}
function startStage(){
  if(stageOpen)return;prevFocus=document.activeElement;stageOpen=true;$('stage').hidden=false;document.body.style.overflow='hidden';$('main').setAttribute('inert','');$('stage').focus();ignoreUntil=performance.now()+800;
  const variant=$('variant').selectedOptions[0]?.textContent||'';$('stageHint').textContent=tests[activeIndex].title+(variant?' · '+variant:'')+' · Клик / Esc / A: выход · 45 с';$('stageHint').classList.remove('fade');
  try{const p=$('stage').requestFullscreen?.();if(p&&p.catch)p.catch(()=>{})}catch{}
  stageSize();startedAt=performance.now();paintStage(startedAt);hintTimer=setTimeout(()=>$('stageHint').classList.add('fade'),1400);stageTimer=setTimeout(stopStage,45000);
}
function stopStage(){
  if(!stageOpen)return;stageOpen=false;clearTimeout(stageTimer);clearTimeout(hintTimer);cancelAnimationFrame(rafStage);
  $('stage').hidden=true;document.body.style.overflow='';$('main').removeAttribute('inert');if(document.fullscreenElement===$('stage')){const p=document.exitFullscreen?.();if(p&&p.catch)p.catch(()=>{})}
  if(prevFocus&&typeof prevFocus.focus==='function')prevFocus.focus();ignoreUntil=performance.now()+500;
}
function focusPad(el){if(!el)return;if(padFocus&&padFocus!==el)padFocus.classList.remove('pad-focus');padFocus=el;el.classList.add('pad-focus');el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'})}
function setPad(on){state.pad=on;save();$('pad').setAttribute('aria-pressed',String(on));$('pad').textContent=on?'Геймпад: вкл.':'Управление геймпадом';$('pad').title='Крестовина ↑/↓: выбор, ←/→: список, A: подтвердить';gamepadReady=false;if(!on&&padFocus){padFocus.classList.remove('pad-focus');padFocus=null}}
function setTV(on){state.tv=on;save();document.body.classList.toggle('tv',on);$('tv').textContent=on?'Обычный режим':'Режим ТВ'}
function pollPad(t){
  if(state.pad){
    let p;try{p=Array.from(navigator.getGamepads?.()||[]).find(p=>p&&p.connected!==false&&p.mapping==='standard'&&p.buttons.length>=16)}catch{}
    if(!p){gamepadReady=false;gamepadKey=''}
    else{const key=p.id+':'+p.index,b=p.buttons.map(v=>!!v.pressed);if(key!==gamepadKey){gamepadReady=false;gamepadKey=key}
    if(!gamepadReady){gamepadReady=![0,12,13,14,15].some(i=>b[i]);gamepadHeld=b}
    else{const edge=i=>b[i]&&!gamepadHeld[i],a=edge(0),d=edge(13),u=edge(12),l=edge(14),r=edge(15);gamepadHeld=b;if(t>=ignoreUntil&&(a||d||u||l||r)){
      if(stageOpen){if(a)stopStage()}
      else{
       const nodes=Array.from(document.querySelectorAll('button,select,input,textarea,summary')).filter(e=>!e.disabled&&e.getClientRects().length&&!e.closest('[hidden]'));
       if(nodes.length){const el=nodes.includes(document.activeElement)?document.activeElement:nodes.includes(padFocus)?padFocus:null;
       if(!el)focusPad(nodes[0]);else if(el.tagName==='SELECT'&&(l||r||a)){const n=el.options.length;if(n){el.selectedIndex=(el.selectedIndex+(l?-1:1)+n)%n;el.dispatchEvent(new Event('change',{bubbles:true}))}}else if(a){if(el.tagName==='BUTTON'||el.tagName==='SUMMARY'||el.type==='checkbox')el.click()}else focusPad(nodes[(nodes.indexOf(el)+(d||r?1:-1)+nodes.length)%nodes.length])}
      }
    }}}
  }requestAnimationFrame(pollPad)
}
for(const id of ['model','source','room']){$(id).value=state[id];if(!$(id).value)$(id).selectedIndex=0;state[id]=$(id).value;$(id).onchange=()=>{state[id]=$(id).value;save();updateProfile()}}
$('begin').onclick=$('openGuide').onclick=()=>showTest(0);$('openHDR').onclick=()=>$('hdr').scrollIntoView({block:'start'});$('openLibrary').onclick=()=>$('library').scrollIntoView({block:'start'});$('toResults').onclick=()=>$('results').scrollIntoView({block:'start'});$('closeTest').onclick=()=>{$('wizard').hidden=true;$('library').scrollIntoView({block:'start'})};
$('prev').onclick=()=>showTest(activeIndex-1);$('next').onclick=goNext;$('pass').onclick=()=>complete('pass');$('issue').onclick=()=>complete('issue');$('skip').onclick=()=>complete('skip');$('variant').onchange=()=>{activeVariant=$('variant').value;drawPreview()};$('showPattern').onclick=startStage;
$('testNote').oninput=()=>{record().notes[tests[activeIndex].id]=$('testNote').value;save();renderResults()};$('hdrNote').oninput=()=>{record().hdr=$('hdrNote').value;save()};
$('stage').onclick=()=>{if(performance.now()>=ignoreUntil)stopStage()};document.addEventListener('keydown',e=>{if(stageOpen&&(e.key==='Escape'||e.key==='Enter'||e.key===' ')){e.preventDefault();stopStage()}});document.addEventListener('fullscreenchange',()=>{if(stageOpen)redrawStage()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&stageOpen)stopStage()});window.addEventListener('resize',redrawStage);
$('copyResult').onclick=async()=>{const value=resultsText();$('resultText').hidden=false;$('resultText').textContent=value;try{await navigator.clipboard.writeText(value);$('copyResult').textContent='Скопировано'}catch{$('copyResult').textContent='Сводка ниже'}};
$('downloadResult').onclick=()=>{const r=record(),v={schema:'displaylab-v1',model:state.model,source:state.source,room:state.room,result:r,summary:resultsText()};const url=URL.createObjectURL(new Blob([JSON.stringify(v,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='displaylab-result.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
$('resetResult').onclick=()=>{if(confirm('Сбросить результаты только этой комбинации телевизора, источника и освещения?')){delete state.records[[state.model,state.source,state.room].join('/')];save();updateProfile();$('resultText').hidden=true}};
$('tv').onclick=()=>setTV(!state.tv);$('pad').onclick=()=>setPad(!state.pad);
$('browserHdr').textContent='Браузер сообщает поддержку расширенного динамического диапазона: '+(window.matchMedia?.('(dynamic-range: high)').matches?'да':'не обнаружена')+'. Это не подтверждает, что HDMI сейчас передаёт HDR10/PQ и что шаблон имеет известную яркость в нитах.';
setTV(state.tv||/Xbox/i.test(navigator.userAgent));setPad(!!state.pad);updateProfile();requestAnimationFrame(pollPad);
