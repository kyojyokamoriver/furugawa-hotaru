// Projects the same Three.js triangle meshes when WebGL is unavailable.
// This is a 3D geometry renderer, not a character illustration or billboard.
export class CanvasMeshRenderer{
 constructor(canvas,THREE){this.canvas=this.domElement=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.THREE=THREE;this.isSoftwareRenderer=true;this.ratio=1;this.cache=new WeakMap();this.last=-Infinity;this.clear='#b3d9e5';this.frameCount=0;}
 setPixelRatio(n){this.ratio=Math.min(n,1.25);}
 setClearColor(color){this.clear='#'+new this.THREE.Color(color).getHexString();}
 setSize(w,h){this.w=w;this.h=h;this.canvas.width=Math.round(w*this.ratio);this.canvas.height=Math.round(h*this.ratio);this.canvas.style.width=w+'px';this.canvas.style.height=h+'px';}
 render(scene,camera){
  const now=performance.now();if(now-this.last<70)return;this.last=now;this.frameCount++;
  const T=this.THREE,c=this.ctx,w=this.w,h=this.h;if(!w||!h)return;
  c.setTransform(this.ratio,0,0,this.ratio,0,0);c.fillStyle=this.clear;c.fillRect(0,0,w,h);
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const vp=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),frustum=new T.Frustum().setFromProjectionMatrix(vp),triangles=[],matrix=new T.Matrix4(),normalMatrix=new T.Matrix3();
  scene.traverseVisible(object=>{
   if(!object.isMesh||Array.isArray(object.material)||!object.material.visible||object.material.opacity<.005)return;
   const geo=object.geometry,material=object.material;if(!geo.attributes.position)return;if(!geo.boundingSphere)geo.computeBoundingSphere();if(!frustum.intersectsObject(object))return;
   let data=this.cache.get(geo);if(!data){const p=geo.attributes.position,indices=geo.index?.array??Uint32Array.from({length:p.count},(_,i)=>i);data={positions:p.array,indices,projected:new Float32Array(p.count*4)};this.cache.set(geo,data);}
   matrix.multiplyMatrices(vp,object.matrixWorld);normalMatrix.getNormalMatrix(object.matrixWorld);const e=matrix.elements,n=normalMatrix.elements,p=data.positions,q=data.projected;
   for(let j=0,k=0;j<p.length;j+=3,k+=4){const x=p[j],y=p[j+1],z=p[j+2],ww=e[3]*x+e[7]*y+e[11]*z+e[15];q[k]=((e[0]*x+e[4]*y+e[8]*z+e[12])/ww+1)*w*.5;q[k+1]=(1-(e[1]*x+e[5]*y+e[9]*z+e[13])/ww)*h*.5;q[k+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])/ww;q[k+3]=ww;}
   const color=material.color??new T.Color(0xffffff),rgb=color.getRGB(new T.Color(),T.SRGBColorSpace),emissive=material.emissive?.getRGB(new T.Color(),T.SRGBColorSpace),emission=(material.emissiveIntensity||0)*.30,idx=data.indices;
   for(let j=0;j<idx.length;j+=3){const a=idx[j]*4,b=idx[j+1]*4,d=idx[j+2]*4;
    if(q[a+3]<=.1||q[b+3]<=.1||q[d+3]<=.1)continue;
    if(q[a+2]>1&&q[b+2]>1&&q[d+2]>1)continue;
    const ax=q[a],ay=q[a+1],bx=q[b],by=q[b+1],dx=q[d],dy=q[d+1],area=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax);
    if(Math.abs(area)<.055||material.side!==T.DoubleSide&&area>=0)continue;
    if(Math.max(ax,bx,dx)<0||Math.min(ax,bx,dx)>w||Math.max(ay,by,dy)<0||Math.min(ay,by,dy)>h)continue;
    let shade=1;if(!material.isMeshBasicMaterial){const ia=idx[j]*3,ib=idx[j+1]*3,ic=idx[j+2]*3,ux=p[ib]-p[ia],uy=p[ib+1]-p[ia+1],uz=p[ib+2]-p[ia+2],vx=p[ic]-p[ia],vy=p[ic+1]-p[ia+1],vz=p[ic+2]-p[ia+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,wx=n[0]*nx+n[3]*ny+n[6]*nz,wy=n[1]*nx+n[4]*ny+n[7]*nz,wz=n[2]*nx+n[5]*ny+n[8]*nz;shade=.70+.30*Math.max(0,(wx*.35+wy*.84+wz*.42)/(Math.hypot(wx,wy,wz)||1));}
    const depth=(q[a+3]+q[b+3]+q[d+3])/3,fog=scene.fog?Math.min(.6,1-Math.exp(-(((scene.fog.density??.0022)*depth)**2))):0,fc=scene.fog?.color.getRGB(new T.Color(),T.SRGBColorSpace),channels=[rgb.r,rgb.g,rgb.b].map((v,i)=>{if(material.vertexColors&&geo.attributes.color){const a=geo.attributes.color.array,linear=(a[idx[j]*3+i]+a[idx[j+1]*3+i]+a[idx[j+2]*3+i])/3;v*=linear<=.0031308?linear*12.92:1.055*Math.pow(linear,1/2.4)-.055;}const lit=Math.min(1,v*shade*(scene.userData.ambientBrightness??1)+(emissive?[emissive.r,emissive.g,emissive.b][i]*emission:0));return Math.round(255*(lit*(1-fog)+(fc?[fc.r,fc.g,fc.b][i]:0)*fog));});
    triangles.push([depth,ax,ay,bx,by,dx,dy,`rgba(${channels.join(',')},${material.opacity})`,object.renderOrder,q[a+2],q[b+2],q[d+2],channels,material.opacity]);
   }
  });
  // A depth buffer keeps thin curved wing covers in front of the body,
  // including on browsers without a GPU context.
  const width=this.canvas.width,height=this.canvas.height,ratio=this.ratio;
  if(!this.pixels||this.pixels.width!==width||this.pixels.height!==height){this.pixels=c.createImageData(width,height);this.depth=new Float32Array(width*height);}
  const pixels=this.pixels.data,depths=this.depth;depths.fill(Infinity);
  const clear=new T.Color(this.clear).getRGB(new T.Color(),T.SRGBColorSpace),cr=Math.round(clear.r*255),cg=Math.round(clear.g*255),cb=Math.round(clear.b*255);
  for(let i=0;i<pixels.length;i+=4){pixels[i]=cr;pixels[i+1]=cg;pixels[i+2]=cb;pixels[i+3]=255;}
  triangles.sort((a,b)=>(a[13]<.999)-(b[13]<.999)||b[0]-a[0]);
  for(const t of triangles){
   const ax=t[1]*ratio,ay=t[2]*ratio,bx=t[3]*ratio,by=t[4]*ratio,dx=t[5]*ratio,dy=t[6]*ratio,den=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy);
   if(Math.abs(den)<.01)continue;
   const minX=Math.max(0,Math.floor(Math.min(ax,bx,dx))),maxX=Math.min(width-1,Math.ceil(Math.max(ax,bx,dx))),minY=Math.max(0,Math.floor(Math.min(ay,by,dy))),maxY=Math.min(height-1,Math.ceil(Math.max(ay,by,dy))),color=t[12],alpha=t[13];
   for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const u=((by-dy)*(x+.5-dx)+(dx-bx)*(y+.5-dy))/den,v=((dy-ay)*(x+.5-dx)+(ax-dx)*(y+.5-dy))/den;if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    const z=u*t[9]+v*t[10]+(1-u-v)*t[11],index=y*width+x;if(z>=depths[index]||z< -1||z>1)continue;
    const j=index*4;for(let k=0;k<3;k++)pixels[j+k]=color[k]*alpha+pixels[j+k]*(1-alpha);if(alpha>.99)depths[index]=z;
   }
  }
  // Additive, depth-tested abdomen halos use the same 3D attachment as WebGL.
  scene.traverseVisible(object=>{
   if(!object.isSprite||!object.userData.glow)return;
   const center=new T.Vector3();object.getWorldPosition(center);const scale=new T.Vector3();object.getWorldScale(scale);const edge=center.clone().add(new T.Vector3(camera.matrixWorld.elements[0],camera.matrixWorld.elements[1],camera.matrixWorld.elements[2]).multiplyScalar(scale.x*.5));
   center.project(camera);edge.project(camera);if(center.z< -1||center.z>1)return;const cx=(center.x+1)*width*.5,cy=(1-center.y)*height*.5,radius=Math.abs(edge.x-center.x)*width*.5;if(radius<1)return;
   const color=object.material.color.getRGB(new T.Color(),T.SRGBColorSpace),rgb=[color.r,color.g,color.b],minX=Math.max(0,Math.floor(cx-radius)),maxX=Math.min(width-1,Math.ceil(cx+radius)),minY=Math.max(0,Math.floor(cy-radius)),maxY=Math.min(height-1,Math.ceil(cy+radius));
   for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){const distance=Math.hypot(x+.5-cx,y+.5-cy)/radius,index=y*width+x;if(distance>1||center.z>depths[index]+.000001)continue;const brightness=Math.pow(1-distance,2.0)*object.material.opacity*.85,j=index*4;for(let k=0;k<3;k++)pixels[j+k]=Math.min(255,pixels[j+k]+rgb[k]*brightness*255);}
  });
  c.putImageData(this.pixels,0,0);
 }
}
