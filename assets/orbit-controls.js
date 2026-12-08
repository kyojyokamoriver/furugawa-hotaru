export function orbitPose(base,yaw=0,pitch=0,zoom=1){
 const [cx,cy,cz]=base.look,[px,py,pz]=base.position,dx=px-cx,dy=py-cy,dz=pz-cz,r=Math.hypot(dx,dy,dz)*Math.max(.65,Math.min(1.6,zoom)),angle=Math.atan2(dx,dz)+yaw,elevation=Math.max(.18,Math.min(1.25,Math.atan2(dy,Math.hypot(dx,dz))+pitch));
 return{position:[cx+Math.sin(angle)*Math.cos(elevation)*r,cy+Math.sin(elevation)*r,cz+Math.cos(angle)*Math.cos(elevation)*r],look:[...base.look]};
}
export function createOrbitControls(canvas,enabled=()=>true){
 let yaw=0,pitch=0,zoom=1,pinch=null;const pointers=new Map();
 const reset=()=>{yaw=pitch=0;zoom=1;pinch=null;pointers.clear();};
 const pinchStart=()=>{if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),zoom};}};
 canvas.addEventListener('pointerdown',e=>{if(!enabled()||e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);pinchStart();});
 canvas.addEventListener('pointermove',e=>{const previous=pointers.get(e.pointerId);if(!previous)return;const next={x:e.clientX,y:e.clientY};pointers.set(e.pointerId,next);if(pointers.size===1){yaw+=(next.x-previous.x)*.009;pitch=Math.max(-.28,Math.min(.75,pitch+(next.y-previous.y)*.006));}else if(pointers.size===2&&pinch){const [a,b]=[...pointers.values()],distance=Math.hypot(a.x-b.x,a.y-b.y);if(distance>8)zoom=Math.max(.65,Math.min(1.6,pinch.zoom*pinch.distance/distance));}});
 for(const event of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{pointers.delete(e.pointerId);pinch=null;});
 canvas.addEventListener('wheel',e=>{if(!enabled())return;e.preventDefault();zoom=Math.max(.65,Math.min(1.6,zoom+e.deltaY*.001));},{passive:false});
 window.addEventListener('blur',()=>{pointers.clear();pinch=null;});
 return{reset,pose:base=>orbitPose(base,yaw,pitch,zoom),get yaw(){return yaw;}};
}
