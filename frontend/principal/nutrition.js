'use strict';
const dayTypes=['A','B','A','B','C','D','E'];
const targetRows=i=>dataset.targets[dayTypes[i]];
const round=n=>Math.round(n*10)/10;
const display=n=>round(n).toLocaleString('de-DE',{maximumFractionDigits:1});
const energy=items=>items.reduce((sum,[name,g])=>sum+dataset.food[name][0]*g/100,0);
function portion(code,goal,index){
  const [name,items]=dataset.blocks[code].choices[index];
  const factor=goal/energy(items);
  return {name,index,items:items.map(([food,g])=>[food,Math.max(1,Math.round(g*factor))])};
}
function dayMeals(i){
  const preferred={C:4,S1:1,N:1};
  return targetRows(i).map(([code,goal])=>{
    const block=dataset.blocks[code];
    return {code,goal,label:block.label,time:block.time,...portion(code,goal,preferred[code]||0)};
  });
}
function mealValues(meal){
  const values=[0,0,0,0];
  for(const [name,grams] of meal.items){
    dataset.food[name].forEach((n,j)=>values[j]+=grams*n/100);
  }
  values[0]=Math.round(values[0]);
  return values;
}
function dailyTotals(){
  const r=current(),goals=[0,0,0,0],logged=[0,0,0,0];
  targetRows(day).forEach(([,k,p,g,c],i)=>{
    [k,p,c,g].forEach((n,j)=>goals[j]+=n);
    if(r.eaten[i])mealValues(r.meals[i]).forEach((n,j)=>logged[j]+=n);
  });
  return {goals:goals.map(Math.round),logged:logged.map(Math.round)};
}
let editing=null;
function chooseMeal(i,refresh=false){
  if(!refresh)editing=structuredClone(current().meals[i]);
  const m=editing;
  const opts=dataset.blocks[m.code].choices.map(([name],j)=>`<option value="${j}" ${j===m.index?'selected':''}>${esc(name)}</option>`).join('');
  const ingredients=m.items.map(([n,g],j)=>`<label class="foodItem"><span class="grow">${esc(n)}<small id="itemKcal${j}"></small></span>
    <input type="number" step="0.1" required min="0.1" max="10000" inputmode="decimal" value="${g}" data-grams="${j}" aria-label="Gramos de ${esc(n)}"> g</label>`).join('');
  modal(m.label,`<label>Plato<select class="full" id="dish" data-meal="${i}">${opts}</select></label>
    <label>Nombre del plato<input class="full" maxlength="64" id="dishName" value="${esc(m.name)}" required></label>
    <section><div class="between"><h3>Alimentos</h3><b id="dishKcal"></b></div>${ingredients}</section>
    <div id="mealDelta" class="sub" aria-live="polite"></div>
    <label class="between">Hora del ${days[day].toLowerCase()}<input type="time" required id="mealTime" value="${m.time}"></label>
    ${btn('eat:'+i,current().eaten[i]?'Quitar del registro':'Registrar comida','primary full')}${btn('saveMeal:'+i,'Guardar cambios','secondary full')}`,refresh);
  refreshMealTotals();
}
function refreshMealTotals(){
  const k=mealValues(editing)[0],diff=k-Math.round(editing.goal);
  $('#dishKcal').textContent=fmt(k)+' kcal';
  $('#mealDelta').textContent='Objetivo de la toma '+fmt(Math.round(editing.goal))+' kcal / '+(diff>0?'+':'')+fmt(diff)+' kcal de diferencia';
  editing.items.forEach(([n,g],i)=>$('#itemKcal'+i).textContent=display(dataset.food[n][0]*g/100)+' kcal');
}
document.addEventListener('change',e=>{
  if(e.target.id!=='dish')return;
  editing.time=$('#mealTime').value;
  Object.assign(editing,portion(editing.code,editing.goal,Number(e.target.value)));
  chooseMeal(Number(e.target.dataset.meal),true);
  $('#dish').focus({preventScroll:true});
});
document.addEventListener('input',e=>{
  const j=e.target.dataset.grams;
  if(j==null)return;
  editing.items[j][1]=e.target.validity.valid?Number(e.target.value):0;
  refreshMealTotals();
});
function commitMeal(i,register){
  for(const field of dlg.querySelectorAll('input'))if(!field.reportValidity())return;
  const r=current();
  editing.time=$('#mealTime').value;
  editing.name=$('#dishName').value.trim()||editing.name;
  r.meals[i]=editing;
  if(register)r.eaten[i]=!r.eaten[i];
  dlg.close();paint();toast(!register?'Comida actualizada':r.eaten[i]?'Comida registrada':'Registro retirado');
}
