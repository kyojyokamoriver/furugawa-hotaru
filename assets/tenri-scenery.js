import * as THREE from './three.module.js';
export function createTenriScenery(scene){
 const group=new THREE.Group();group.name='restored-tenri-scenery';group.userData.features=[];scene.add(group);
 const mat=(color,opts={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...opts});
 function mesh(geo,m,x=0,y=0,z=0,parent=group){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o;}
 function box(w,h,d,m,x,y,z,p){return mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);}
 function cyl(r1,r2,h,m,x,y,z,p,n=10){return mesh(new THREE.CylinderGeometry(r1,r2,h,n),m,x,y,z,p);}
 function sphere(r,m,x,y,z,p){return mesh(new THREE.SphereGeometry(r,9,7),m,x,y,z,p);}
const M={ground:mat(0x4c8b3c),path:mat(0xbda373),edge:mat(0x967448),wood:mat(0x84502e),red:mat(0xb34d36),roof:mat(0x23645e),wall:mat(0xecc68b),bark:mat(0x77482f),leaf:mat(0x6a9126),leaf2:mat(0xd3a92b),black:mat(0x4e4b39),stone:mat(0x898c6d)};
// The original side canal and its three bridges remain beside the town.
const sideCanal=box(7,.10,184,mat(0x348797,{roughness:.3}),21,-.08,-48);sideCanal.name='original-side-canal';
for(const x of[17.2,24.8])box(.45,.5,184,M.stone,x,.02,-48);
for(const z of[16,-24,-78]){box(12,.35,5,M.stone,21,.22,z);for(const x of[18,24]){box(.18,.6,5,M.wood,x,.68,z);for(let k=0;k<4;k++)box(.15,1,.15,M.wood,x,.7,z-2+k*1.3);}}
// Station plaza, inspired by the stepped circles of CoFuFun.
cyl(17,17,.12,M.path,0,-.12,24,group,56);
for(const [x,z,r]of[[-13,25,5],[11,29,4],[-14,10,3]]){for(let i=0;i<4;i++)cyl(r-i*.75,r-i*.75,.4,M.wall,x,.2+i*.36,z,group,40);cyl(r+1,r+1,.12,M.edge,x,.06,z,group,40)}
for(const [x,z,r]of[[-13,25,5],[11,29,4],[-14,10,3]])group.userData.features.push({kind:'plaza',x,z,r});
const roofWhite=mat(0x9aaf9e);const canopy=new THREE.Group();canopy.position.set(-20,0,31);group.add(canopy);cyl(5,2,2,roofWhite,0,5,0,canopy,40);cyl(.18,.18,4,M.wall,0,2,0,canopy);box(18,5,6,M.wall,-24,2.5,41);box(20,.5,7,M.roof,-24,5.1,41);
function roof(w,d,x,y,z,parent,material=M.roof){const shape=new THREE.Shape();shape.moveTo(-w/2,-d/2);shape.lineTo(w/2,-d/2);shape.lineTo(w/2,d/2);shape.lineTo(-w/2,d/2);shape.closePath();const g=new THREE.BufferGeometry();const v=new Float32Array([-w/2,0,-d/2,w/2,0,-d/2,0,1.7,-d/2,-w/2,0,d/2,0,1.7,d/2,w/2,0,d/2,-w/2,0,-d/2,0,1.7,-d/2,0,1.7,d/2,-w/2,0,-d/2,0,1.7,d/2,-w/2,0,d/2,w/2,0,-d/2,w/2,0,d/2,0,1.7,d/2,w/2,0,-d/2,0,1.7,d/2,0,1.7,-d/2]);g.setAttribute('position',new THREE.BufferAttribute(v,3));g.computeVertexNormals();const m=mesh(g,material,x,y,z,parent);box(w+.6,.2,d+.6,material,x,y,z,parent);return m}
const warm=mat(0xc5b57c,{emissive:0xb1ad65,emissiveIntensity:.3});
function building(x,z,w=10,d=9,floors=2){group.userData.features.push({kind:'building',x,z,bw:w,bd:d,floors});const g=new THREE.Group();g.position.set(x,0,z);group.add(g);for(let k=0;k<floors;k++){box(w,3.5,d,M.wall,0,2+k*3.7,0,g);box(w+.3,.4,d+.2,M.red,0,.5+k*3.7,0,g);for(let j=-w/2+1;j<w/2;j+=2){box(.2,3.3,d+.15,M.wood,j,2+k*3.7,0,g);box(1.2,1.4,.06,warm,j,2+k*3.7,d/2+.05,g)}roof(w+2,d+2,0,3.7+k*3.7,0,g)}return g}
// Broad roofs and repeated timber rhythms echo Tenri's distinctive architecture.
building(-17,-47,15,13,4);building(-19,-68,18,11,3);building(34,-44,14,13,3);building(-16,-5,10,9,2);building(34,8,12,10,2);
function ginkgo(x,z,scale=1){group.userData.features.push({kind:'tree',x,z,s:scale});const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);group.add(g);cyl(.28,.45,5.5,M.bark,0,2.75,0,g);for(let i=0;i<5;i++){const leaf=sphere(2,i%2?M.leaf:M.leaf2,Math.sin(i*2)*1.2,6.5+Math.cos(i*2)*1.1,Math.cos(i*2)*.9,g);leaf.scale.set(1.1,1.15,.85)}}
for(let z=0;z>-43;z-=8){ginkgo(-8,z,1.05);ginkgo(8,z,.95)}
for(let i=0;i<60;i++){const z=-80-Math.random()*55,x=(Math.random()<.5?-1:1)*(10+Math.random()*32);ginkgo(x,z,1+Math.random()*.65)}
for(let i=0;i<35;i++){const x=(Math.random()<.5?-1:1)*(28+Math.random()*24),z=35-Math.random()*110;ginkgo(x,z,.7+Math.random()*.8)}
// Torii and a quiet woodland destination inspired by Isonokami Jingu.
function torii(z){group.userData.features.push({kind:'torii',x:0,z});for(const x of [-5.2,5.2]){cyl(.4,.5,8,M.red,x,4,z);box(1,.4,1,M.stone,x,.3,z)}box(13.5,.6,.9,M.red,0,7.4,z);box(14.5,.5,1.3,M.black,0,8.2,z);box(11,.35,.55,M.red,0,6.2,z);box(.7,1.8,.7,M.red,0,7,z)}torii(-90);building(0,-130,13,8,1);

for(const z of [-96,-112])for(const x of[-8,8]){box(1.5,.3,1.5,M.stone,x,.15,z);cyl(.35,.55,1.4,M.stone,x,1,z);box(1,.9,1,M.stone,x,2,z);cyl(0,1,1,M.stone,x,2.9,z,group,4)}

 return group;
}
