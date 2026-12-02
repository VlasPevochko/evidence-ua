// Original 2D teaching geometry. Motion stages, not measured angles or individual trajectories.
export function patellaPoseAt(percent){
 const t=Number.isFinite(percent)?Math.max(0,Math.min(1,percent/100)):0;
 const flex=106*t, a=flex*Math.PI/180;
 // Follow the anterior outline of the fixed femur in the plane of the drawing.
 const patella=[223+1.6*Math.sin(t*Math.PI)-15*t*t,131+48*t];
 const tubercle=[188+21*Math.cos(a)-34*Math.sin(a),169+21*Math.sin(a)+34*Math.cos(a)];
 const stage=t<.12?'Нога випрямлена':t<.48?'Початок згинання':t<.8?'Коліно зігнуте':'Глибше згинання';
 return {flex,patella,tubercle,tilt:41*t,stage};
}
export function mountPatella(root){
 if(root.dataset.patellaReady==='true')return;
 const [controls,input,stage,tibia,bone,quad,ligament]=['controls','progress','stage','tibia','bone','quad','ligament'].map(k=>root.querySelector(`[data-patella-${k}]`));
 if(!controls||!input||!stage||!tibia||!bone||!quad||!ligament)return;
 const fmt=v=>Number(v.toFixed(2));
 function draw(){
  const pose=patellaPoseAt(Number(input.value)), [x,y]=pose.patella;
  const phi=pose.tilt*Math.PI/180;
  const dx=12*Math.sin(phi),dy=12*Math.cos(phi);
  tibia.setAttribute('transform',`rotate(${fmt(pose.flex)} 188 169)`);
  bone.setAttribute('transform',`translate(${fmt(x)} ${fmt(y)}) rotate(${fmt(pose.tilt)})`);
  quad.setAttribute('d',`M215 56 Q222 91 ${fmt(x+dx)} ${fmt(y-dy)}`);
  ligament.setAttribute('d',`M${fmt(x-dx)} ${fmt(y+dy)} L${pose.tubercle.map(fmt).join(' ')}`);
  if(stage.textContent!==pose.stage)stage.textContent=pose.stage;
  if(input.getAttribute?.('aria-valuetext')!==pose.stage)input.setAttribute('aria-valuetext',pose.stage);
 }
 input.addEventListener('input',draw);
 draw();
 controls.hidden=false;
 root.dataset.patellaReady='true';
}
