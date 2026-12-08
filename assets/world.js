import * as THREE from './three.module.js';
import {CanvasMeshRenderer} from './software-renderer.js';
import {createOrbitControls} from './orbit-controls.js';
import {attachFireflyGlow} from './firefly-glow.js';
import {createFireflyModel} from './firefly-model.js';
import {COURTSHIP_STOPS} from './roles.js';
import {createTenriScenery} from './tenri-scenery.js';
import {createRiverWater} from './river-water.js';
import {ChaseTracker,gameCamera} from './chase-view.js';
import {riverCenter,riverZ,flightX,flightYaw,RIVER_HALF_WIDTH} from './river-layout.js';
function femaleGlow(t,index=0){const phase=(t+index*.37)%3.2;return phase<.95?1.3*Math.sin(Math.PI*phase/.95):0;}
export function createWorld(){
 let canvas=document.getElementById('world'),renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}catch{const replacement=canvas.cloneNode();canvas.replaceWith(replacement);canvas=replacement;renderer=new CanvasMeshRenderer(canvas,THREE);}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setClearColor(0xb2d8e5);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
 const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x89c8df,.0022);const camera=new THREE.PerspectiveCamera(47,1,.15,240);
 const ambient=new THREE.HemisphereLight(0xffffff,0x426d25,1.25);scene.add(ambient);const sun=new THREE.DirectionalLight(0xfff1d2,1.7);sun.position.set(-12,25,18);scene.add(sun);
 const mat=(color,opts={})=>new THREE.MeshStandardMaterial({color,roughness:.83,...opts});
 const green=mat(0x82c257),darkGreen=mat(0x4f8f36),blue=mat(0x3479bd,{roughness:.36,metalness:.12}),cream=mat(0xe8dfbd),wood=mat(0x7f7350),roofMat=mat(0x49847b),wallMat=mat(0xf1e4c8);
 const mesh=(geometry,material,x=0,y=0,z=0,parent=scene)=>{const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);parent.add(o);return o;};
 const box=(w,h,d,material,x,y,z,parent)=>mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
 const ground=mesh(new THREE.PlaneGeometry(900,1000,36,60).rotateX(-Math.PI/2),green,0,-.025,-48);ground.name='river-meadow';ground.renderOrder=-10;
 const river=createRiverWater(scene);
 // Sloping banks have thickness; neither a road nor a flat background image.
 for(const side of[-1,1]){const v=[],idx=[];for(let i=0;i<=400;i++){const z=400-i*2.0;for(const [width,y]of[[RIVER_HALF_WIDTH,.02],[RIVER_HALF_WIDTH+.7,.16],[RIVER_HALF_WIDTH+1.3,.0]])v.push(riverCenter(z)+side*width,y,z);if(i<400)for(let j=0;j<2;j++){const a=i*3+j,b=a+1,c=a+3,d=c+1;if(side>0)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();const bank=mesh(g,green);bank.renderOrder=-7;}
 const grassGeometry=new THREE.ConeGeometry(.15,.62,3),grass=[];for(let i=0;i<125;i++){const z=48-i*1.6,side=i%2?1:-1,x=riverCenter(z)+side*(6.6+(i%7)*.73),g=mesh(grassGeometry,darkGreen,x,.25,z);g.rotation.z=Math.sin(i*7)*.15;grass.push(g);}
 const town=createTenriScenery(scene);
 const lamps=[],lampGroup=new THREE.Group();scene.add(lampGroup);for(let i=0;i<8;i++){const z=22-i*18,x=riverCenter(z)+(i%2?1:-1)*7.3;box(.16,4.8,.16,wood,x,2.4,z,lampGroup);box(1.0,.18,.35,wood,x+(i%2?-.38:.38),4.8,z,lampGroup);const bulb=box(.5,.12,.33,new THREE.MeshBasicMaterial({color:0xffed9a}),x+(i%2?-.38:.38),4.62,z,lampGroup);const pool=mesh(new THREE.CircleGeometry(2.6,18).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xf9eab6,transparent:true,opacity:.18,depthWrite:false}),x,.09,z,lampGroup);lamps.push({x,z,bulb,pool,fade:1});}
 const fly=(female=false,scale=.45,detail=.4)=>{const model=createFireflyModel({female,scale,detail});attachFireflyGlow(model);scene.add(model.root);return{model,g:model.root,tail:model.tail,female};};
 const player=fly(false,.85,.65);player.g.name='player-firefly';const mates=COURTSHIP_STOPS.map((meters,i)=>{const f=fly(true,.46,.35);f.meters=meters;f.index=i;return f;});
 const titleMale=fly(false,1.7,.65),titleFemale=fly(true,1.65,.65);titleMale.g.name='title-walking-male';titleFemale.g.name='title-walking-female';
 const heartShape=new THREE.Shape();heartShape.moveTo(0,.17);heartShape.bezierCurveTo(-.46,.68,-.94,.03,0,-.62);heartShape.bezierCurveTo(.94,.03,.46,.68,0,.17);const heartGeometry=new THREE.ExtrudeGeometry(heartShape,{depth:.12,bevelEnabled:true,bevelSize:.035,bevelThickness:.04,bevelSegments:2,steps:1,curveSegments:10});heartGeometry.center();const hearts=[];for(let i=0;i<5;i++)hearts.push(mesh(heartGeometry,new THREE.MeshStandardMaterial({color:i%2?0xff6688:0xf38fa1,roughness:.5})));
 const chaseTracker=new ChaseTracker();const spider=new THREE.Group();spider.name='rear-pursuer';scene.add(spider);const purple=mat(0x542956);mesh(new THREE.SphereGeometry(.55,12,9),purple,0,0,-.34,spider);mesh(new THREE.SphereGeometry(.4,12,9),purple,0,0,.23,spider);const spiderLegs=[];for(const side of[-1,1])for(let i=0;i<4;i++){const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(side*.2,0,(i-1.5)*.16),new THREE.Vector3(side*.72,.16,(i-1.5)*.30),new THREE.Vector3(side*.98,-.32,(i-1.5)*.4)]);spiderLegs.push(mesh(new THREE.TubeGeometry(curve,7,.035,5,false),purple,0,0,0,spider));}for(const side of[-1,1])mesh(new THREE.SphereGeometry(.065,8,6),new THREE.MeshBasicMaterial({color:0xfff7d3}),side*.14,.12,.56,spider);
 const shelter=mesh(new THREE.SphereGeometry(1,12,8),mat(0x526e26));shelter.scale.set(1.4,.12,.9);
 const orbit=createOrbitControls(canvas,()=>document.getElementById('titleScreen').hidden);
 let titleMode=null,sizeKey='',darkness=0;const look=new THREE.Vector3(),target=new THREE.Vector3(),lightsMeters=lamps.map(l=>(30-l.z)/152*2100);
 function resize(title=titleMode!==false){const w=canvas.parentElement.clientWidth,fullHeight=canvas.parentElement.clientHeight,drawer=document.getElementById('inventory'),h=title?fullHeight:Math.max(200,fullHeight-(drawer?.offsetHeight||46));const key=w+':'+h;if(sizeKey===key)return;sizeKey=key;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}window.addEventListener('resize',()=>resize());resize();
 function update(dt,t,state){const title=!!state.title;resize(title);const z=riverZ(state.position||0),lateral=state.sideways||0;town.visible=lampGroup.visible=!title;player.g.visible=!title;titleMale.g.visible=titleFemale.g.visible=title;mates.forEach(f=>f.g.visible=!title);
  if(!title&&titleMode!==title)orbit.reset();
  river.update(t);
  if(title){
   titleMale.g.position.set(-6.9,1.49+Math.abs(Math.sin(t*3.5))*.055,2+Math.sin(t*.5)*.65);titleMale.g.rotation.y=-.78;titleMale.model.animate(t,0,true);
   titleFemale.g.position.set(6.9,1.45+Math.abs(Math.sin(t*3.5+.8))*.05,-4+Math.sin(t*.5+1)*.55);titleFemale.g.rotation.y=-2.24;titleFemale.model.animate(t+.7,femaleGlow(t),true);
   hearts.forEach((h,i)=>{const p=(t*.19+i/5)%1;h.visible=true;h.position.set(Math.sin(i*5)*2.6,1.5+p*5.5,-1+Math.cos(i*4));h.scale.setScalar(Math.sin(p*Math.PI)*.83);h.rotation.y=Math.sin(t*.6+i)*.25;});
   target.set(0,31,34);look.set(0,0,-1);
  }else{
   player.g.position.set(flightX(z,lateral),2.05+Math.sin(t*2.6)*.075,z);player.g.rotation.y=flightYaw(0,state.steering||0);player.model.animate(t,state.lightsOut?2:state.flash>0?Math.min(2,state.flash*2):0);
   let following=0;for(const f of mates){const isFollowing=state.followers.includes(f.index);if(isFollowing){const row=Math.floor(following/2),side=following%2?1:-1,nz=z+1.7+row*1.2,nx=flightX(nz,lateral)+side*(.65+row*.045);f.g.position.lerp(new THREE.Vector3(nx,1.95+Math.sin(t*2-row)*.07,nz),1-Math.exp(-dt*7));f.g.rotation.y=flightYaw();f.g.scale.setScalar(.50);following++;}else{const mz=riverZ(f.meters);f.g.position.set(flightX(mz,f.index%2?3:-3),1.9+Math.sin(t+f.index)*.06,mz);f.g.rotation.y=flightYaw();f.g.scale.setScalar(.46);}f.model.animate(t,Math.max(femaleGlow(t,f.index),state.lightsOut?1.3:state.flash>0?Math.min(1.3,state.flash*1.5):0));}
   hearts.forEach(h=>h.visible=false);
   const pose=orbit.pose(gameCamera(riverCenter(z),z));target.set(...pose.position);look.set(...pose.look);
  }
  for(let i=0;i<lamps.length;i++){const l=lamps[i];l.fade=THREE.MathUtils.lerp(l.fade,state.lights[i]?0:1,Math.min(1,dt*4));l.pool.material.opacity=l.fade*.18;l.bulb.material.color.setHex(l.fade<.3?0x8a9479:0xffed9a);}
  const chase=state.chase;spider.visible=!title&&!!chase&&!chase.hidden;shelter.visible=!title&&!!chase&&chase.hidden;
  if(chase&&!title){const spiderZ=chaseTracker.update(chase.run,z,chase.gap,state.followers.length,chase.hidden);spider.position.set(flightX(spiderZ,Math.sin(t*1.9)*.25),1.65,spiderZ);if(state.captured){spider.position.lerp(player.g.position,.72);spider.position.z=Math.min(spiderZ,spider.position.z);}spider.scale.setScalar(state.captured?2:1.6);spider.rotation.y=Math.PI;spiderLegs.forEach((leg,i)=>leg.rotation.y=Math.sin(t*12+i*Math.PI/2)*.2);shelter.position.copy(player.g.position).add(new THREE.Vector3(0,.7,0));}
  if(titleMode!==title){renderer.setClearColor(title?0x89c8df:0x6686a3);scene.fog.color.setHex(title?0x89c8df:0x6686a3);green.color.setHex(title?0x71bd3d:0x4c8b3c);camera.position.copy(target);titleMode=title;}else camera.position.lerp(target,1-Math.exp(-dt*5));camera.lookAt(look);darkness=THREE.MathUtils.lerp(darkness,!title&&state.lightsOut?1:0,1-Math.exp(-dt*6));ambient.intensity=1.25*(1-darkness*.50);sun.intensity=1.7*(1-darkness*.58);scene.userData.ambientBrightness=1-darkness*.34;const sky=new THREE.Color(title?0x89c8df:0x6686a3).multiplyScalar(1-darkness*.30);renderer.setClearColor(sky);scene.fog.color.copy(sky);renderer.render(scene,camera);
 }
 return{update,scene,camera,renderer,lightsMeters};
}
