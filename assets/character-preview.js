import * as THREE from './three.module.js';
import {CanvasMeshRenderer} from './software-renderer.js';
import {attachFireflyGlow} from './firefly-glow.js';
import {createFireflyModel} from './firefly-model.js';
export function createCharacterPreview(){
 let canvas=document.getElementById('characterCanvas');const fallback=document.getElementById('characterReference');let renderer=null;
 try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});}catch{const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;renderer=new CanvasMeshRenderer(canvas,THREE);fallback.hidden=true;}
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0xf4f7f4);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,50);camera.position.set(0,.25,8.7);camera.lookAt(0,.1,0);scene.add(new THREE.HemisphereLight(0xffffff,0x7c8976,2));const key=new THREE.DirectionalLight(0xfff6df,3);key.position.set(-3,5,5);scene.add(key);const rim=new THREE.DirectionalLight(0xddeaff,2);rim.position.set(3,2,-3);scene.add(rim);
 const models=[createFireflyModel({detail:.65}),createFireflyModel({female:true,detail:.65})];models[0].root.position.x=-1.55;models[1].root.position.x=1.55;models.forEach(m=>{attachFireflyGlow(m);scene.add(m.root);});
 let yaw=-.65,view='angle',drag=null,size='';canvas.addEventListener('pointerdown',e=>{view='angle';drag=e.clientX;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(drag===null)return;yaw+=(e.clientX-drag)*.012;drag=e.clientX;});const stop=()=>drag=null;canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
 document.querySelectorAll('[data-character-view]').forEach(b=>b.onclick=()=>{view=b.dataset.characterView;yaw=view==='front'?-Math.PI/2:view==='angle'?-.65:0;});
 return {reset(){yaw=-.65;view='angle';},update(t){if(!document.getElementById('characterDialog').open)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const next=w+':'+h;if(next!==size){size=next;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();camera.position.z=camera.aspect<1.1?11:8.7;}const distance=camera.aspect<1.1?11:8.7;camera.up.set(0,1,0);camera.position.set(0,.25,distance);if(view==='top'||view==='bottom'){const sign=view==='top'?1:-1;camera.position.set(0,sign*distance,.001);camera.up.set(0,0,-sign);}camera.lookAt(0,.1,0);for(const m of models){m.root.rotation.y=yaw;m.animate(t,0);}renderer.render(scene,camera);}};
}
