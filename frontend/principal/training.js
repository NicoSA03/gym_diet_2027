'use strict';
const running=i=>i===1||i===3;
function templateDay(w,i){
  const ex=w.exercises.map(x=>({...x}));
  if(running(i)){
    if(i===1){
      for(let j=1;j<=5;j++)ex.push({name:'Intervalo '+j,sets:1,reps:'1.000 m a ritmo de 10 km',rest:j===5?0:120});
    }else ex.push({name:'Carrera continua',sets:1,reps:'50 a 62 min en zona 2',rest:0});
    ex.push({name:'Vuelta a la calma',sets:1,reps:'Trote suave',rest:0});
  }
  return ex;
}
const routines=dataset.workouts.map(templateDay);
const plan=dataset.workouts.map((w,i)=>[w.name,w.subtitle,parseInt(w.time),routines[i].map(x=>x.name)]);
plan.push(['Recuperación','Día sin sesión programada',0,[]],['Descanso','Día sin sesión programada',0,[]]);
const emptySet=()=>({a:'',b:'',ok:false,kind:'N'});
function record(i){
  const meals=dayMeals(i),sets=(routines[i]||[]).map(x=>Array.from({length:x.sets},emptySet));
  // Historial de ejemplo para los dos primeros días. No se lee el perfil real.
  if(i<2)sets.forEach((group,j)=>group.forEach(s=>{
    s.a=running(i)?(j<5?'1':'0.6'):String([60,40,30,35,0,15,20,20][j]);
    s.b=running(i)?'5':String(parseInt(routines[i][j].reps));
    s.ok=true;
  }));
  return {eaten:meals.map((_,j)=>j<(i<2?meals.length:i===2?3:0)),meals,sets,done:i<2,active:false,
    elapsed:i<2?[4200,3180][i]:0,started:0,rest:0,warmed:i<2,coreDone:i<2,phase:null};
}
function elapsed(r){return r.elapsed+(r.started?(Date.now()-r.started)/1000:0)}
function clock(seconds){
  const s=Math.floor(Math.max(0,seconds)),z=v=>String(v).padStart(2,'0');
  return (s>=3600?z(Math.floor(s/3600))+':':'')+z(Math.floor(s/60)%60)+':'+z(s%60);
}
function totals(i){
  const rows=records[i].sets.flat().filter(s=>s.kind!=='C'),done=rows.filter(s=>s.ok);
  const sum=done.reduce((v,s)=>v+(running(i)?Number(s.a):Number(s.a)*Number(s.b)),0);
  return {n:done.length,total:rows.length,value:display(sum)+(running(i)?' km':' kg')};
}
function stats(i,summary=false){
  const r=records[i],t=totals(i);
  return `<div class="sessionStats">
    <div><small>Tiempo</small><strong ${summary?'':'id="elapsed"'}>${clock(elapsed(r))}</strong></div>
    <div><small>${running(i)?'Distancia':'Peso movido'}</small><strong ${summary?'':'id="tonnage"'}>${t.value}</strong></div>
    <div><small>${running(i)?'Tramos':'Series'}</small><strong ${summary?'':'id="count"'}>${t.n} / ${t.total}</strong></div>
    </div>`;
}
function routineHeader(){
  const r=current(),t=session();
  return `<div class="between wrap"><div><h2>${t[0]}</h2><p class="sub">${t[3].length} ${running(day)?'tramos':'ejercicios'} / ${duration(day)}</p></div>
    ${r.done?'<b>Completada</b>':r.active?btn('pause',r.started?'Pausar':'Reanudar','secondary'):btn('start','Empezar '+icon('play',16),'primary')}</div>`;
}
function duration(i){return records[i].planned?records[i].planned+' min':dataset.workouts[i]?.time||''}
function exerciseIndex(){
  const r=current();
  if(!r.active)return '';
  const list=routines[day].map((ex,i)=>{
    const rows=r.sets[i].filter(s=>s.kind!=='C');
    const count=rows.filter(s=>s.ok).length;
    return btn('jump:'+i,`<span>${i+1}</span><span class="grow">${esc(ex.name)}</span><b>${count}/${rows.length}</b>`,'jump');
  }).join('');
  return `<div class="exerciseIndex">${list}</div>
    <div class="flex quickJump">
      <select aria-label="Ir al ejercicio" id="jumpTo"><option value="">Ir al ejercicio</option>${routines[day].map((ex,i)=>`<option value="${i}">${i+1}. ${esc(ex.name)}</option>`).join('')}</select>
      ${btn('finish','Finalizar','text')}
    </div>`;
}
function jumpTo(i){
  const item=document.querySelectorAll('.routineBody .exercise')[i];
  if(!item)return;
  const offset=matchMedia('(max-width:1090px)').matches?$('.sessionPanel').offsetHeight+10:18;
  item.tabIndex=-1;
  item.focus({preventScroll:true});
  window.scrollTo(0,window.scrollY+item.getBoundingClientRect().top-offset);
}
document.addEventListener('change',e=>{
  if(e.target.id==='jumpTo'&&e.target.value!==''){
    jumpTo(Number(e.target.value));
    e.target.value='';
  }
});
function sessionPanel(){
  const r=current();
  return card(routineHeader()+stats(day)+`<div id="restPanel" hidden><div class="between"><b id="timer"></b><div class="flex">
    ${btn('rest:-15','−15 s')}${btn('rest:15','+15 s')}${btn('skip','Saltar')}</div></div></div>
    <div id="phasePanel" hidden><div class="between"><b id="phaseText"></b>${btn('endPhase','Terminar')}</div></div>${exerciseIndex()}`,
    'sessionPanel'+(r.active?' live':''));
}
function timedBlock(core=false){
  const w=dataset.workouts[day],r=current();
  const checked=core?r.coreDone:r.warmed,which=core?'core':'warm',ticking=which===r.phase?.id;
  const name=core?'Abdominales':'Calentamiento',time=core?'5:20':w.warm+' min';
  return card(`<div class="between"><h2>${name}</h2><strong>${time}</strong></div>
    ${core?`<p class="note">${w.core.map(esc).join(' y ')}. Alterna los dos ejercicios durante 8 rondas de 20 s de trabajo y 20 s de descanso.</p>`:''}
    ${r.active?`<div class="flex">${btn('phase:'+which,ticking?'Terminar bloque':checked?'Repetir temporizador':'Iniciar temporizador')}${btn('mark:'+which,checked?'Desmarcar':'Marcar hecho','text')}</div>`:''}
    ${checked?'<small>Completado</small>':''}`,'timed');
}
function exerciseCard(ex,i){
  const r=current(),rows=r.sets[i],run=running(day),units=run?['Km','Min']:['Kg','Reps'];
  const rest=ex.rest?(run?'Trote ':'Descanso ')+clock(ex.rest):'';
  const meta=run?ex.reps:ex.sets+' × '+ex.reps+' / '+ex.rir;
  const title=`<div class="flex"><b class="ordinal">${String(i+1).padStart(2,'0')}</b><div class="grow"><h3>${esc(ex.name)}</h3><div class="sub">${meta}${rest?' / '+rest:''}</div></div></div>`;
  const detail=ex.cue?`<p class="note">${esc(ex.cue)}${ex.body?' En kg, anota solo el lastre.':''}</p>`:'';
  if(!r.active&&!r.done)return '<section class="exercise preview">'+title+detail+'</section>';
  const entries=rows.map((s,j)=>{
    const label=s.kind==='N'?String(j+1):s.kind;
    if(r.done)return s.ok?`<div class="between line result"><small>${run?'Tramo':'Serie'} ${label}</small><b>${s.a} ${run?'km en '+s.b+' min':'kg × '+s.b}</b></div>`:'';
    const fields=['a','b'].map((k,l)=>`<input type="number" step="${!run&&l?'1':'any'}" required min="${l?(run ? 0.01 : 1):0}" max="9999" data-set="${i}" data-j="${j}" data-k="${k}" value="${esc(s[k])}" inputmode="${l&&!run?'numeric':'decimal'}" aria-label="${ex.name}, ${units[l]}, serie ${j+1}" placeholder="${!run&&l?parseInt(ex.reps):'0'}" ${s.ok?'readonly':''}>`).join('');
    return `<div class="set ${s.ok?'marked':''}">${run?'<b>'+label+'</b>':btn('kind:'+i+':'+j,label,'kind',`aria-label="Tipo de serie ${j+1}, ${s.kind}" title="Normal, calentamiento o fallo"`)}
      ${fields}${btn('set:'+i+':'+j,tick(s.ok),'',`aria-label="Marcar ${ex.name}, serie ${j+1}" aria-pressed="${s.ok}"`)}</div>`;
  }).join('');
  return card(title+(r.active?detail+`<div class="set label"><span>Nº</span><span>${units[0]}</span><span>${units[1]}</span><span>Hecho</span></div>`:'')+
    (entries||'<p class="note">Sin series registradas</p>')+
    (r.active&&!run?'<div class="between">'+btn('addset:'+i,icon('plus',17)+'Añadir serie')+(rows.length>ex.sets&&!rows.at(-1).ok?btn('removeSet:'+i,'Quitar última'):'')+'</div>':''),'exercise');
}
function training(){
  const r=current(),w=dataset.workouts[day];
  if(!w)return grid(hero(),calendar());
  const body=routines[day].map(exerciseCard).join('');
  const notes=r.active&&!running(day)?'<p class="sub">Toca el número para cambiar entre normal, calentamiento (C) y fallo (F). Solo las series marcadas de trabajo cuentan para el volumen.</p>':'';
  return `<div class="routinePage ${r.active?'active':''}">${sessionPanel()}
    <div class="routineBody stack">${timedBlock()}${notes}${r.active||r.done?body:card(body)}
    ${w.core?timedBlock(true):''}
    ${r.active?btn('finish','Finalizar sesión','primary full')+btn('discard','Descartar sesión','text'):''}</div>
    <div class="routineTools">${r.active?btn('finish','Finalizar sesión','primary full'):card((!r.done?row('routine','style','Adaptar mi rutina','Ejercicios y duración'):'')+row('go:calendar','calendar','Semana 15','B2 / Fuerza')+row('go:guide','guide','Guía de entrenamiento'))}</div></div>`;
}
function updateTimer(){
  const r=current(),t=$('main #elapsed');
  if(!t)return;
  const seconds=elapsed(r);
  t.textContent=clock(seconds);
  const rest=Math.ceil(r.rest-seconds);
  $('#restPanel').hidden=!(rest>0&&r.active);
  if(rest>0)$('#timer').textContent='Descanso '+clock(rest);
  if(!r.phase){$('#phasePanel').hidden=true;return}
  const left=Math.ceil(r.phase.end-seconds),core=r.phase.id==='core';
  if(left<=0){
    r[core?'coreDone':'warmed']=true;r.phase=null;
    if(page==='train')paint();
    toast('Bloque completado');return;
  }
  $('#phasePanel').hidden=false;
  const n=Math.floor((320-left)/40),s=(320-left)%40;
  $('#phaseText').textContent=core?
    (n+1)+'/8 '+(s>=20?'Descanso':dataset.workouts[day].core[n%2])+' '+clock(20-s%20):
    'Calentamiento '+clock(left);
}
setInterval(updateTimer,300);
function begin(){
  const idx=records.findIndex(x=>x.active);
  if(idx>=0&&idx!==day){day=idx;go('train');toast('Tienes una sesión en curso');return}
  const r=current();
  if(!r.active){r.active=true;r.started=Date.now()}
  go('train');
}
function updateSet(i,j){
  const r=current(),s=r.sets[i][j],ex=routines[day][i];
  if(!r.active)return;
  if(!s.ok){
    const inputs=[...document.querySelectorAll(`input[data-set="${i}"][data-j="${j}"]`)];
    if(!running(day)&&!inputs[1].value)inputs[1].value=parseInt(ex.reps);
    if(ex.body&&!inputs[0].value)inputs[0].value=0;
    for(const field of inputs)if(!field.reportValidity())return;
    [s.a,s.b]=inputs.map(el=>el.value);
    r.rest=ex.rest?elapsed(r)+ex.rest:0;
    r.phase=null;
  }else r.rest=0;
  s.ok=!s.ok;paint();updateTimer();focusAgain('set:'+i+':'+j);
}
function endSession(discard){
  const r=current();
  if(discard){
    Object.assign(r,{done:false,active:false,started:0,elapsed:0,rest:0,phase:null,warmed:false,coreDone:false,
      sets:routines[day].map(x=>Array.from({length:x.sets},emptySet))});
  }else{
    r.elapsed=elapsed(r);r.started=0;r.active=false;r.done=true;r.phase=null;r.rest=0;
  }
  go('train');toast(discard?'Sesión descartada':'Sesión completada');
}
function timedEvent(k,justMark){
  const r=current(),field=k==='warm'?'warmed':'coreDone';
  if(!r.active)return;
  if(justMark||r.phase?.id===k){r[field]=!r[field];r.phase=null}
  else{
    r[field]=false;r.rest=0;r.phase={id:k,end:elapsed(r)+(k==='warm'?dataset.workouts[day].warm*60:320)};
  }
  paint();updateTimer();
}
document.addEventListener('input',e=>{
  const {set,j,k}=e.target.dataset;
  if(set!=null)current().sets[set][j][k]=e.target.value;
});
