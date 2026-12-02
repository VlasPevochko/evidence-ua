// Linked drawing segments. Angles and timings are illustrative, not population measurements.
const move=(origin,offset,deg)=>{
 const a=deg*Math.PI/180,[x,y]=offset;
 return [origin[0]+x*Math.cos(a)-y*Math.sin(a),origin[1]+x*Math.sin(a)+y*Math.cos(a)];
};
export function bendPoseAt(percent){
 const t=Number.isFinite(percent)?Math.max(0,Math.min(1,percent/100)):0;
 const pelvis={origin:[145,236],angle:34*t*t};
 const lumbar={origin:move(pelvis.origin,[-13,-35],pelvis.angle),angle:pelvis.angle+27*(2*t-t*t)};
 const thorax={origin:move(lumbar.origin,[4,-49],lumbar.angle),angle:lumbar.angle+9*t};
 const head=move(thorax.origin,[16,-67],thorax.angle);
 const stage=t<.1?'Стоячи':t<.44?'Початок нахилу':t<.8?'Нахил уперед':'Глибший нахил';
 return {pelvis,lumbar,thorax,head,stage};
}
export function mountSpineBend(root){
 if(root.dataset.bendReady==='true')return;
 const [controls,input,stage,pelvis,lumbar,thorax]=['controls','progress','stage','pelvis','lumbar','thorax'].map(k=>root.querySelector(`[data-bend-${k}]`));
 if(!controls||!input||!stage||!pelvis||!lumbar||!thorax)return;
 const fmt=v=>Number(v.toFixed(2));
 const tf=p=>`translate(${p.origin.map(fmt).join(' ')}) rotate(${fmt(p.angle)})`;
 function draw(){
  const p=bendPoseAt(Number(input.value));
  for(const [el,key] of [[pelvis,'pelvis'],[lumbar,'lumbar'],[thorax,'thorax']])el.setAttribute('transform',tf(p[key]));
  if(stage.textContent!==p.stage)stage.textContent=p.stage;
  if(input.getAttribute?.('aria-valuetext')!==p.stage)input.setAttribute('aria-valuetext',p.stage);
 }
 input.addEventListener('input',draw);draw();controls.hidden=false;root.dataset.bendReady='true';
}
