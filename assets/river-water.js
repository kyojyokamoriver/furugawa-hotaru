import * as THREE from './three.module.js';
import {riverCenter,RIVER_HALF_WIDTH} from './river-layout.js';
export const waterHeight=(x,z,t)=>.16+Math.sin(z*.82-t*2.4+x*.38)*.028+Math.sin(z*1.65-t*3.1-x*.67)*.015;
export const flowZ=(seed,t)=>400-((seed-t*3.6)%800+800)%800;
export function createRiverWater(parent){
 const columns=16,rows=400,positions=[],colors=[],indices=[];
 for(let i=0;i<=rows;i++){const z=400-i*800/rows;for(let j=0;j<=columns;j++){positions.push(riverCenter(z)+(j/columns*2-1)*RIVER_HALF_WIDTH,.16,z);colors.push(1,1,1);if(i<rows&&j<columns){const a=i*(columns+1)+j,b=a+1,c=a+columns+1,d=c+1;indices.push(a,b,c,b,d,c);}}}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();
 const water=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.27,metalness:.16}));water.name='flowing-river';water.renderOrder=-8;parent.add(water);
 const streaks=[],streakGeometry=new THREE.PlaneGeometry(1,.045,3,1).rotateX(-Math.PI/2),color=new THREE.Color();
 for(let i=0;i<400;i++){const material=new THREE.MeshBasicMaterial({color:i%3?0xbfe4dc:0xe1f3eb,transparent:true,opacity:.40,depthWrite:false,side:THREE.DoubleSide});const o=new THREE.Mesh(streakGeometry,material);o.scale.x=.35+(i%7)*.19;o.rotation.y=Math.sin(i*13)*.18;o.renderOrder=-5;parent.add(o);streaks.push({o,seed:i*800/400,lane:Math.sin(i*9.73)*4.65});}
 let frames=0;
 function update(t){const p=geometry.attributes.position,c=geometry.attributes.color;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),lane=x-riverCenter(z),wave=Math.sin(z*1.18-t*2.9+lane*.74)*.5+.5,edge=Math.abs(lane)/RIVER_HALF_WIDTH;
   p.setY(i,waterHeight(x,z,t));color.setHSL(.50+(.5-wave)*.025,.56+(.6-edge)*.10,.32+edge*.075+wave*.065,THREE.SRGBColorSpace);c.setXYZ(i,color.r,color.g,color.b);
  }
  p.needsUpdate=c.needsUpdate=true;if((frames++%3)===0)geometry.computeVertexNormals();
  for(const {o,seed,lane}of streaks){const z=flowZ(seed,t),x=riverCenter(z)+lane+Math.sin(t*1.1+seed)*.11;o.position.set(x,waterHeight(x,z,t)+.018,z);o.material.opacity=.28+(.5+.5*Math.sin(seed+t*1.7))*.26;o.rotation.y=Math.sin(z*.7-t)*.15;}
 }
 update(0);return{water,update,streaks};
}
