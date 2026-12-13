// Diet cards as a deck (owner 2026-12-13: «Так, колодою», like the exercise deck; the dish photos are meant to be swiped through).
// The motion is the exercise deck's (dist/exercises.js, decided the same day after that deck shook on a phone): the rail does not scroll
// natively (overflow hidden, touch-action pan-y in nutrition-diets.css); the finger, the trackpad, the buttons and the keys set scrollLeft
// from this script, and the stack is drawn in the same frame, so it never trails the cards. One card per swipe.
// The four pure helpers below are copies of the exercise deck's (exercises.js loads the whole exercise library, too heavy for this page);
// tests/nutrition-diet-carousel.test.mjs checks that both give the same numbers.
// An opened card is read flat: it fills the rail as before, until it is closed or the arrows go on.
// Reduced motion: no stack and no glide, the plain row that snaps natively, as before.

// p: the card's distance from the top card in cards (0 = on top, 1 = next, −1 = just swiped away); step: px between cards in the row.
export function deckPose(p,step){
 if(p>=0){
  const q=Math.min(p,3);
  return {x:-p*step+q*12,rotate:q*1.8,scale:1-q*0.045,opacity:p>3?Math.max(0,4-p):1,onTop:p<0.5};
 }
 return {x:p*24,rotate:p*7,scale:1,opacity:Math.max(0,Math.min(1,(1+p)/0.4)),onTop:p>-0.5};
}
export const deckIndex=(scrollLeft,step,total)=>
 total<1?-1:Math.max(0,Math.min(total-1,Math.round(scrollLeft/Math.max(1,step))));
export function swipeTarget({start,dx,velocity=0,step,total}){
 if(total<1)return -1;
 const pulled=-dx/Math.max(1,step);
 const flick=Math.abs(velocity)>0.35?-Math.sign(velocity):0;
 const move=flick||(Math.abs(pulled)>0.15?Math.sign(pulled):0);
 return Math.max(0,Math.min(total-1,start+move));
}
export const easeOut=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);

export function initDietCarousel(doc=globalThis.document){
 if(!doc)return;
 const track=doc.querySelector('[data-diet-carousel]');
 if(!track||track.dataset.carouselReady)return;
 const cards=[...track.querySelectorAll('.nd-card')];
 const previous=doc.querySelector('[data-diet-previous]');
 const next=doc.querySelector('[data-diet-next]');
 const counter=doc.querySelector('[data-diet-count]');
 const progress=doc.querySelector('[data-diet-progress]');
 if(!cards.length||!previous||!next||!counter||!progress)throw Error('Diet carousel markup is incomplete');
 const view=doc.defaultView;
 const reduce=view.matchMedia?.('(prefers-reduced-motion: reduce)');
 const still=()=>Boolean(reduce?.matches);
 let activeIndex=0;
 let aim=null;
 let frame=0;
 let glide=0;
 let settle=0;
 let drag=null;
 let dragged=false;

 const openIndex=()=>cards.findIndex(card=>card.open);
 const reading=()=>track.hasAttribute('data-diet-reading');
 // Layout positions (offsetLeft ignores the deck's transforms): card i is in the centre at scrollLeft = left(i).
 const left=index=>cards[index].offsetLeft-cards[0].offsetLeft;
 const stepOf=()=>cards.length>1?Math.max(1,left(cards.length-1)/(cards.length-1)):1;
 const maxLeft=()=>Math.max(0,track.scrollWidth-track.clientWidth);
 const leftOf=index=>index>=cards.length-1?maxLeft():Math.min(maxLeft(),Math.max(0,left(index)));
 const show=index=>{
  activeIndex=index;
  counter.textContent=`${String(index+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}`;
  progress.style.setProperty('--nd-progress',`${(index+1)/cards.length*100}%`);
  previous.disabled=index===0;
  next.disabled=index===cards.length-1;
 };
 const flatten=()=>cards.forEach(card=>{
  card.style.transform=card.style.opacity=card.style.zIndex='';
  card.removeAttribute('data-deck-under');
 });
 const nearestIndex=()=>{
  const center=track.getBoundingClientRect().left+track.clientWidth/2;
  const distance=card=>{const b=card.getBoundingClientRect();return Math.abs(b.left+b.width/2-center);};
  return cards.reduce((best,card,index)=>distance(card)<distance(cards[best])?index:best,0);
 };
 const update=()=>{
  frame=0;
  if(still()){flatten();show(openIndex()>=0?openIndex():aim??nearestIndex());return;}
  if(reading()){flatten();show(Math.max(0,openIndex()));return;}
  const step=stepOf();
  cards.forEach((card,i)=>{
   const pose=deckPose((left(i)-track.scrollLeft)/step,step);
   card.style.transform=`translateX(${pose.x.toFixed(1)}px) rotate(${pose.rotate.toFixed(2)}deg) scale(${pose.scale.toFixed(3)})`;
   card.style.opacity=pose.opacity.toFixed(3);
   card.style.zIndex=String(cards.length-i);
   // Cards under the top one do not catch taps (the tap belongs to the card you see).
   card.toggleAttribute('data-deck-under',!pose.onTop);
  });
  // While the deck glides to a card, the counter already names that card (it does not flick back halfway).
  show(aim??deckIndex(track.scrollLeft,step,cards.length));
 };
 const schedule=()=>{if(!frame)frame=view.requestAnimationFrame(update);};
 // Move the rail and draw the stack in one go.
 const place=to=>{
  track.scrollLeft=Math.max(0,Math.min(maxLeft(),to));
  if(frame){view.cancelAnimationFrame(frame);frame=0;}
  update();
 };
 const stop=()=>{if(glide){view.cancelAnimationFrame(glide);glide=0;}aim=null;};
 const glideTo=to=>{
  stop();
  const from=track.scrollLeft,end=Math.max(0,Math.min(maxLeft(),to));
  if(still()||Math.abs(end-from)<0.5){place(end);return;}
  aim=deckIndex(end,stepOf(),cards.length);
  const duration=Math.min(460,240+Math.abs(end-from)*0.25);
  const began=view.performance.now();
  const tick=now=>{
   const t=(now-began)/duration;
   if(t>=1){glide=0;aim=null;place(end);return;}
   place(from+(end-from)*easeOut(t));
   glide=view.requestAnimationFrame(tick);
  };
  glide=view.requestAnimationFrame(tick);
 };
 const centerNative=index=>{
  const bounds=cards[index].getBoundingClientRect(),trackBounds=track.getBoundingClientRect();
  track.scrollTo({left:Math.max(0,track.scrollLeft+bounds.left-trackBounds.left-(track.clientWidth-bounds.width)/2),behavior:'auto'});
 };
 // Read one card: the deck lies flat and the open card fills the rail (its neighbours are outside it).
 const enterReading=index=>{
  stop();
  if(!still())track.setAttribute('data-diet-reading','');
  update();
  show(index);
  centerNative(index);
 };
 const leaveReading=index=>{
  if(!reading())return;
  track.removeAttribute('data-diet-reading');
  place(leftOf(index));
 };
 const goTo=(index,smooth=true)=>{
  if(!cards[index])return;
  if(still()){aim=index;show(index);centerNative(index);aim=null;return;}
  if(smooth)glideTo(leftOf(index));else{stop();place(leftOf(index));}
 };
 const move=step=>{
  const index=aim??activeIndex;
  const target=Math.max(0,Math.min(cards.length-1,index+step));
  if(target===index)return;
  if(cards[index].open)cards[index].open=false;
  leaveReading(index);
  show(target);
  goTo(target);
 };

 previous.addEventListener('click',()=>move(-1));
 next.addEventListener('click',()=>move(1));
 track.addEventListener('scroll',()=>{
  schedule();
  // A jump from outside (a link to a card's anchor) can leave the deck between cards: settle it on the nearest one.
  if(still()||reading()||glide||drag)return;
  view.clearTimeout(settle);
  settle=view.setTimeout(()=>{if(!glide&&!drag&&!reading()&&!still())goTo(deckIndex(track.scrollLeft,stepOf(),cards.length));},140);
 },{passive:true});
 track.addEventListener('keydown',event=>{
  if(event.target!==track)return;
  if(event.key==='ArrowLeft'){event.preventDefault();move(-1);}
  if(event.key==='ArrowRight'){event.preventDefault();move(1);}
 });
 // Finger and pen. The page still scrolls up and down natively (touch-action: pan-y); a sideways pull moves the deck.
 track.addEventListener('pointerdown',event=>{
  dragged=false;
  if(still()||reading()||event.pointerType==='mouse'||!event.isPrimary)return;
  stop();
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:track.scrollLeft,start:activeIndex,moving:false,last:[[event.timeStamp,event.clientX]]};
 });
 track.addEventListener('pointermove',event=>{
  if(!drag||event.pointerId!==drag.id)return;
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
  if(!drag.moving){
   if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}
   if(Math.abs(dx)<8)return;
   drag.moving=dragged=true;
   try{track.setPointerCapture(event.pointerId);}catch{/* synthetic or finished pointer */}
  }
  drag.last.push([event.timeStamp,event.clientX]);
  if(drag.last.length>6)drag.last.shift();
  place(drag.left-dx);
 });
 const release=event=>{
  if(!drag||event.pointerId!==drag.id)return;
  const {moving,last,x,start}=drag;
  drag=null;
  if(!moving)return;
  // Only the click that ends this pull is swallowed (a phone sends none after a pan, so the next tap must not be lost).
  view.setTimeout(()=>{dragged=false;},400);
  const [[t0,x0]]=last,[t1,x1]=last[last.length-1];
  const velocity=event.type==='pointercancel'||t1-t0<1?0:(x1-x0)/(t1-t0);
  glideTo(leftOf(swipeTarget({start,dx:event.clientX-x,velocity,step:stepOf(),total:cards.length})));
 };
 track.addEventListener('pointerup',release);
 track.addEventListener('pointercancel',release);
 // A pull is not a tap: the card under the finger does not open after a swipe.
 track.addEventListener('click',event=>{if(dragged){event.preventDefault();event.stopPropagation();dragged=false;}},true);
 // Trackpad and Shift + wheel: sideways scrolling moves the deck directly, then the scroll handler settles it on the nearest card.
 track.addEventListener('wheel',event=>{
  if(still()||reading())return;
  const dx=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.shiftKey?event.deltaY:0;
  if(!dx)return;
  event.preventDefault();
  stop();
  place(track.scrollLeft+dx*(event.deltaMode===1?16:1));
 },{passive:false});
 // Tab to a card under the stack brings it on top.
 track.addEventListener('focusin',event=>{
  const index=cards.indexOf(event.target.closest?.('.nd-card'));
  if(index>=0&&index!==activeIndex&&!reading())goTo(index,false);
 });
 cards.forEach((card,index)=>card.addEventListener('toggle',()=>{
  if(card.open)enterReading(index);
  else if(openIndex()<0)leaveReading(index);
  schedule();
 }));
 view.addEventListener('resize',schedule,{passive:true});
 reduce?.addEventListener?.('change',()=>{
  stop();
  if(still())track.removeAttribute('data-diet-reading');
  else if(openIndex()>=0)track.setAttribute('data-diet-reading','');
  schedule();
 });
 track.dataset.carouselReady='true';
 // A card opened before the script ran (a shared link) is read on its own at once.
 if(openIndex()>=0)enterReading(openIndex());
 else update();
}

initDietCarousel();
