import * as THREE from './three.module.js';
let texture;
function glowTexture(){if(texture)return texture;const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'rgba(255,255,211,1)');g.addColorStop(.18,'rgba(255,247,118,.85)');g.addColorStop(.5,'rgba(255,232,72,.27)');g.addColorStop(1,'rgba(255,225,50,0)');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture;}
export function attachFireflyGlow(model,map=glowTexture()){
 if(model.root.userData.abdomenGlow)return model.root.userData.abdomenGlow;
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map,color:0xfff087,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));halo.name='abdomen-light-halo';halo.userData.glow=true;halo.position.set(-.97,-.09,0);halo.scale.setScalar(2.9);halo.visible=false;model.root.add(halo);
 const light=new THREE.PointLight(0xffee67,0,4,2);light.position.copy(halo.position);model.root.add(light);
 const animate=model.animate;model.animate=(t,bright=0,walking=false)=>{animate(t,bright,walking);const pulse=.5+.5*Math.sin(t*2);halo.visible=bright>.01;halo.material.opacity=Math.min(.98,bright*(.50+pulse*.06));halo.scale.setScalar(2.6+bright*.35+pulse*.1);light.intensity=bright*2.1;};
 const result={halo,light};model.root.userData.abdomenGlow=result;return result;
}
