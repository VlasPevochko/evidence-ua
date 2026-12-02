// Illustrative 2D coordinates, not measured angles or an assumed clinical ratio.
export function scapulaPoseAt(percent){
 const t=Number.isFinite(percent)?Math.max(0,Math.min(100,percent))/100:0;
 const blade=44*t;
 const arm=t<=.5?170*t:85+144*(t-.5);
 const angle=-blade*Math.PI/180;
 // Rotate the joint socket around the same point as the SVG blade.
 const socket=[216+34*Math.cos(angle)+6*Math.sin(angle),151+34*Math.sin(angle)-6*Math.cos(angle)];
 const stage=t<.18?'Рука вздовж тіла':t<.44?'Рука піднімається вбік':t<.59?'Рука на рівні плеча':t<.9?'Рука вище плеча':'Рука над головою';
 return {blade,arm,socket,stage};
}

export function mountScapulaDemo(root=document){
 const [controls,input,stage,blade,arm]=['scapula-controls','scapula-progress','scapula-stage','scapula-blade','scapula-arm'].map(id=>root.getElementById(id));
 if(!controls||!input||!stage||!blade||!arm)return;
 function update(){
  const pose=scapulaPoseAt(Number(input.value));
  const [x,y]=pose.socket.map(v=>Number(v.toFixed(2)));
  blade.setAttribute('transform',`rotate(${Number((-pose.blade).toFixed(2))} 216 151)`);
  arm.setAttribute('transform',`translate(${x} ${y}) rotate(${Number((-pose.arm).toFixed(2))})`);
  input.setAttribute('aria-valuetext',pose.stage);
  stage.textContent=pose.stage;
 }
 input.addEventListener('input',update);
 update();
 controls.hidden=false;
}

// The external load alone: a horizontal lever and a vertical gravitational force.
export function externalMoment(massKg,distanceCm){
 if(!Number.isFinite(massKg)||!Number.isFinite(distanceCm)||massKg<0||distanceCm<0)throw new RangeError('Non-negative finite mass and distance required');
 return massKg*9.81*distanceCm/100;
}

export function mountMovementLearning(root=document){
 mountScapulaDemo(root);
 const mass=root.getElementById('lever-mass'),distance=root.getElementById('lever-distance');
 if(mass&&distance){
  const number=new Intl.NumberFormat('uk-UA',{minimumFractionDigits:2,maximumFractionDigits:2});
  function update(announce=false){
   const kg=Number(mass.value),cm=Number(distance.value),x=80+cm*8;
   root.getElementById('lever-mass-value').textContent=mass.value+' кг';
   root.getElementById('lever-distance-value').textContent=distance.value+' см';
   root.getElementById('lever-force').textContent=number.format(kg*9.81)+' Н';
   root.getElementById('lever-moment').textContent=number.format(externalMoment(kg,cm));
   root.getElementById('lever-load').setAttribute('transform',`translate(${x} 0)`);
   root.getElementById('lever-distance-mark').setAttribute('x2',String(x));
   root.getElementById('lever-distance-label').setAttribute('x',String((80+x)/2));
   root.getElementById('lever-distance-label').textContent=cm+' см';
   if(announce)root.getElementById('lever-result-status').textContent='Момент сили: '+number.format(externalMoment(kg,cm))+' ньютон-метра.';
  }
  mass.addEventListener('input',()=>update(true));distance.addEventListener('input',()=>update(true));
  root.querySelectorAll('[data-lever-preset]').forEach(button=>button.addEventListener('click',()=>{
   mass.value='2';distance.value=button.dataset.leverPreset==='far'?'30':'15';update(true);
   root.getElementById('lever-lab').scrollIntoView({block:'start'});
   if(button.dataset.returnFocus==='lever')mass.focus();
  }));
  update();
 }
 const roles=[...root.querySelectorAll('[data-muscle-role]')];
 function selectRole(role){
  roles.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.muscleRole===role)));
  root.querySelectorAll('[data-role-panel]').forEach(panel=>{panel.hidden=panel.dataset.rolePanel!==role;});
  root.querySelectorAll('[data-muscle-zone]').forEach(zone=>zone.setAttribute('visibility',zone.dataset.muscleZone===role?'visible':'hidden'));
 }
 roles.forEach(button=>button.addEventListener('click',()=>selectRole(button.dataset.muscleRole)));
 if(roles.length)selectRole('mover');
}
