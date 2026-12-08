export function stickVector(dx,dy,radius=68){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||!(radius>0))return{x:0,y:0};
 const distance=Math.hypot(dx,dy),scale=distance>radius?radius/distance:1;
 const x=dx*scale/radius,y=-dy*scale/radius;
 return Math.hypot(x,y)<.12?{x:0,y:0}:{x,y};
}
export function createJoystick(element){
 const thumb=element.querySelector('.stickThumb');let pointer=null,origin=null,value={x:0,y:0};
 const reset=()=>{pointer=null;origin=null;value={x:0,y:0};thumb.style.transform='translate(-50%,-50%)';element.classList.remove('engaged');element.setAttribute('aria-valuetext','停止');};
 const move=e=>{if(e.pointerId!==pointer||!origin)return;const radius=element.clientWidth*.37;value=stickVector(e.clientX-origin.x,e.clientY-origin.y,radius);thumb.style.transform=`translate(calc(-50% + ${value.x*radius}px),calc(-50% - ${value.y*radius}px))`;element.setAttribute('aria-valuetext',`左右 ${Math.round(value.x*100)}、前後 ${Math.round(value.y*100)}`);};
 element.addEventListener('pointerdown',e=>{if(pointer!==null)return;e.preventDefault();const rect=element.getBoundingClientRect();origin={x:rect.left+rect.width/2,y:rect.top+rect.height/2};pointer=e.pointerId;element.setPointerCapture(pointer);element.classList.add('engaged');move(e);});
 element.addEventListener('pointermove',move);
 for(const event of['pointerup','pointercancel','lostpointercapture'])element.addEventListener(event,e=>{if(e.pointerId===pointer)reset();});
 window.addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 return{get value(){return value;},reset};
}
