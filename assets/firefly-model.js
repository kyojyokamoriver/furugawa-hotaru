import * as THREE from './three.module.js';
// The insect's length is X, up is Y. The face looks toward +X.
// Both wing covers follow the curved body and meet along the top of the back.
const R=.68, WIDTH=.96, FRONT=.48, REAR=-.58;
const bodyRadius=x=>Math.sqrt(Math.max(0,R*R-Math.max(REAR-x,x-FRONT,0)**2));
function wingGeometry(side,detail=1){
 const rows=Math.max(9,Math.round(28*detail)),cols=Math.max(12,Math.round(36*detail)),vertices=[],indices=[],maxAngle=2.04;
 const index=(layer,i,j)=>layer*(rows+1)*(cols+1)+i*(cols+1)+j;
 for(let layer=0;layer<2;layer++)for(let i=0;i<=rows;i++){
  const angle=.011+(maxAngle-.011)*i/rows,front=.07-1.10*i/rows;
  for(let j=0;j<=cols;j++){
   const x=REAR-R+.001+(front-(REAR-R+.001))*j/cols;
   const radius=bodyRadius(x)+(layer===0?.038:.006);
   vertices.push(x,Math.cos(angle)*radius,side*Math.sin(angle)*radius*WIDTH);
  }
 }
 const tri=(a,b,c)=>side>0?indices.push(a,b,c):indices.push(a,c,b);
 for(let layer=0;layer<2;layer++)for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const a=index(layer,i,j),b=index(layer,i,j+1),c=index(layer,i+1,j),d=index(layer,i+1,j+1);
  if(layer===0){tri(a,c,b);tri(b,c,d);}else{tri(a,b,c);tri(b,d,c);}
 }
 // Close all four edges, so the cover has real thickness from every angle.
 for(let j=0;j<cols;j++){
  tri(index(0,0,j),index(0,0,j+1),index(1,0,j));tri(index(0,0,j+1),index(1,0,j+1),index(1,0,j));
  tri(index(0,rows,j),index(1,rows,j),index(0,rows,j+1));tri(index(0,rows,j+1),index(1,rows,j),index(1,rows,j+1));
 }
 for(let i=0;i<rows;i++){
  tri(index(0,i,0),index(1,i,0),index(0,i+1,0));tri(index(0,i+1,0),index(1,i,0),index(1,i+1,0));
  tri(index(0,i,cols),index(0,i+1,cols),index(1,i,cols));tri(index(0,i+1,cols),index(1,i+1,cols),index(1,i,cols));
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();return geo;
}
export function createFireflyModel({female=false,scale=1,detail=1}={}){
 const root=new THREE.Group();root.name=female?'female-firefly':'male-firefly';root.scale.setScalar(scale);
 const black=new THREE.MeshStandardMaterial({color:0x171916,roughness:.64});
 const olive=new THREE.MeshStandardMaterial({color:0x4c5a24,roughness:.65});
 const yellow=new THREE.MeshStandardMaterial({color:0xffdc08,emissive:0xffeb36,emissiveIntensity:0,roughness:.51});
 const grey=new THREE.MeshStandardMaterial({color:0x858981,roughness:.6});
 const gold=new THREE.MeshBasicMaterial({color:0xf2d94e});
 const add=(geometry,material,name)=>{const m=new THREE.Mesh(geometry,material);m.name=name;root.add(m);return m;};
 const tube=(points,r,material,name)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(9,Math.round(22*detail)),r,Math.max(6,Math.round(10*detail)),false),material,name);
 const roundTube=(points,r,material,name)=>{
  const pieces=[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(9,Math.round(22*detail)),r,Math.max(6,Math.round(10*detail)),false),... [points[0],points.at(-1)].map(p=>new THREE.SphereGeometry(r,Math.max(8,Math.round(12*detail)),Math.max(6,Math.round(8*detail))).translate(...p))];
  const geo=new THREE.BufferGeometry();for(const key of ['position','normal','uv']){const arrays=pieces.map(p=>{const g=p.index?p.toNonIndexed():p;return g.getAttribute(key).array;});const size=arrays.reduce((n,a)=>n+a.length,0),all=new Float32Array(size);let offset=0;for(const a of arrays){all.set(a,offset);offset+=a.length;}geo.setAttribute(key,new THREE.BufferAttribute(all,key==='uv'?2:3));}pieces.forEach(p=>p.dispose());return add(geo,material,name);
 };
 const torso=add(new THREE.CylinderGeometry(R,R,FRONT-REAR,Math.max(18,Math.round(40*detail)),1,true),black,'body');torso.position.x=(FRONT+REAR)/2;torso.rotation.z=-Math.PI/2;torso.scale.z=WIDTH;
 const head=add(new THREE.SphereGeometry(R,Math.max(18,Math.round(40*detail)),Math.max(12,Math.round(28*detail)),0,Math.PI*2,0,Math.PI/2),black,'rounded-head');head.position.x=FRONT;head.rotation.z=-Math.PI/2;head.scale.z=WIDTH;
 const tail=add(new THREE.SphereGeometry(R,Math.max(18,Math.round(40*detail)),Math.max(12,Math.round(28*detail)),0,Math.PI*2,Math.PI/2,Math.PI/2),yellow,'glowing-abdomen');tail.position.x=REAR;tail.rotation.z=-Math.PI/2;tail.scale.z=WIDTH;
 const wings=[];for(const side of[-1,1]){const wing=add(wingGeometry(side,detail),olive,side<0?'left-wing':'right-wing');wings.push({pivot:wing,side});}
 const seamPoints=Array.from({length:28},(_,i)=>{const x=REAR-R+.002+((.07)-(REAR-R+.002))*i/27;return[x,bodyRadius(x)+.031,0];});tube(seamPoints,.009,new THREE.MeshStandardMaterial({color:0x303a18,roughness:.7}),'joined-wing-seam');
 for(const side of[-1,1])roundTube([[.65,.53,side*.28],[.69,.82,side*.39],[.75,1.02,side*.52]],.059,black,side<0?'left-antenna':'right-antenna');
 const faceX=(y,z)=>FRONT+Math.sqrt(Math.max(.002,R*R-y*y-(z/WIDTH)**2));
 for(const side of[-1,1]){
  const z=side*.267;
  for(const [a,b,color,label]of[[.13,.245,0x178b3f,'green'],[.245,.36,0xb4da2d,'lime']]){
   const material=new THREE.MeshBasicMaterial({color});
   roundTube([[faceX(a,z)+.009,a,z],[faceX(b,z)+.009,b,z]],.033,material,`${side<0?'left':'right'}-eye-${label}`);
  }
 }
 const mouthPoints=[[-.16,-.015],[-.145,-.042],[-.105,-.043],[-.075,-.018],[.075,-.018],[.105,-.043],[.145,-.042],[.16,-.015]].map(([z,y])=>[faceX(y,z)+.015,y,z]);tube(mouthPoints,.010,gold,'small-cat-mouth');
 if(female){
  // Retain the red female marker from the supplied male/female design.
  const shape=new THREE.Shape();shape.moveTo(-.255,-.17);shape.quadraticCurveTo(0,-.205,.255,-.17);shape.quadraticCurveTo(.29,-.19,.22,-.27);shape.quadraticCurveTo(0,-.38,-.22,-.27);shape.quadraticCurveTo(-.29,-.19,-.255,-.17);
  const geo=new THREE.ShapeGeometry(shape,28),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i);p.setXYZ(i,faceX(y,z)+.015,y,z);}geo.computeVertexNormals();add(geo,new THREE.MeshBasicMaterial({color:0xef3e25,side:THREE.DoubleSide}),'female-red-marker');
 }
 const legs=[];
 for(const side of[-1,1])for(const [i,x]of[-.42,.05,.51].entries()){
  const leg=roundTube([[x,-.43,side*.44],[x+(i-1)*.055,-.64,side*.61],[x+(i-1)*.11,-.85,side*.80]],.042,grey,`leg-${side}-${i}`);
  leg.geometry.translate(-x,.43,-side*.44);leg.position.set(x,-.43,side*.44);legs.push({leg,phase:i*Math.PI*.65+(side<0?Math.PI:0)});
 }
 root.userData.female=female;root.userData.wings=wings;root.userData.tail=tail;root.userData.forwardAxis='+X';
 return{root,tail,wings,female,animate(t,bright=0,walking=false){
  // Closed covers remain joined; only the abdomen's light gently pulses.
  yellow.emissiveIntensity=Math.max(0,bright)*(1.9+.12*Math.sin(t*2));for(const {leg,phase}of legs)leg.rotation.z=walking?Math.sin(t*7+phase)*.30:0;
 }};
}
