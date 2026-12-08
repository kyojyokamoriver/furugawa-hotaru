import {StepDetector} from './walking.js';
// Low-resolution luminance frames are compared locally, then discarded.
// Optical movement supports walking detection; it does not measure GPS distance.
export class VisualMotionDetector{
 constructor(){this.reset();}
 reset(){this.previous=null;this.energy=0;this.last=-Infinity;this.started=0;this.frames=0;}
 sample(gray,w,h,time){if(!this.previous){this.previous=gray.slice();this.started=time;return false;}let best=Infinity,dxBest=0,dyBest=0,texture=0,diff=0;const prev=this.previous;
  for(let y=5;y<h-5;y+=2)for(let x=5;x<w-5;x+=2){const i=y*w+x;texture+=Math.abs(gray[i]-gray[i-1]);diff+=Math.abs(gray[i]-prev[i]);}
  for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){let error=0,n=0;for(let y=5;y<h-5;y+=3)for(let x=5;x<w-5;x+=3){error+=Math.abs(gray[y*w+x]-prev[(y+dy)*w+x+dx]);n++;}error/=n;if(error<best){best=error;dxBest=dx;dyBest=dy;}}
  const samples=Math.ceil((w-10)/2)*Math.ceil((h-10)/2),change=diff/samples,detail=texture/samples,moving=Math.hypot(dxBest,dyBest)>.5&&change>2.2&&detail>2.5&&best<28;
  this.energy=this.energy*.55+(moving?1:0)*.45;this.previous=gray.slice();this.frames++;
  if(time-this.started<650||this.energy<.55||time-this.last<540)return false;this.last=time;return true;
 }
}
export class CameraWalkingController{
 constructor({onProgress,onStatus}){this.onProgress=onProgress;this.onStatus=onStatus;this.detector=new VisualMotionDetector();this.steps=new StepDetector();this.active=false;this.generation=0;this.stream=null;this.timer=null;this.lastVisual=-Infinity;this.lastStep=-Infinity;this.stride=.7;this.motion=e=>{if(!this.active)return;const now=performance.now();if(this.steps.sample(e.accelerationIncludingGravity,now)&&now-this.lastVisual<1400)this.emit(now);};}
 async start(mode='camera',stride=.7){this.stop();const generation=this.generation;this.stride=Math.max(.35,Math.min(1.2,Number(stride)||.7));if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error('カメラが使えるSafariやChromeで、HTTPSのゲームURLを開いてください。');
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:320},height:{ideal:240},frameRate:{ideal:15,max:20}},audio:false});if(generation!==this.generation){stream.getTracks().forEach(t=>t.stop());throw Error('カメラの開始を中止しました。');}
  this.stream=stream;this.video=document.createElement('video');this.video.playsInline=true;this.video.muted=true;this.video.autoplay=true;this.video.style.cssText='position:fixed;width:1px;height:1px;left:0;bottom:0;opacity:.01;pointer-events:none';document.body.append(this.video);this.video.srcObject=stream;
  try{await this.video.play();if(generation!==this.generation)throw Error('カメラの開始を中止しました。');this.canvas=document.createElement('canvas');this.canvas.width=64;this.canvas.height=48;this.ctx=this.canvas.getContext('2d',{willReadFrequently:true});this.detector.reset();this.steps.reset();this.active=true;this.lastVisual=this.lastStep=-Infinity;window.addEventListener('devicemotion',this.motion);this.onStatus('カメラで歩行の動きを検知中・距離は推定');this.timer=setInterval(()=>this.sample(),100);stream.getTracks()[0].addEventListener('ended',()=>{if(this.active){this.stop();this.onStatus('カメラが停止しました。歩行設定から再開してください。');}});}catch(error){this.stop();throw error;}
 }
 emit(now){if(now-this.lastStep<400)return;this.lastStep=now;this.onProgress({meters:this.stride,steps:1});}
 setPaused(value){if(this.paused!==value){this.paused=value;this.detector.reset();this.lastVisual=-Infinity;}}
 sample(){if(!this.active||this.paused||this.video.readyState<2)return;this.ctx.drawImage(this.video,0,0,64,48);const data=this.ctx.getImageData(0,0,64,48).data,gray=new Uint8Array(64*48);for(let i=0;i<gray.length;i++)gray[i]=(data[i*4]*77+data[i*4+1]*150+data[i*4+2]*29)>>8;const now=performance.now();if(this.detector.sample(gray,64,48,now)){this.lastVisual=now;this.emit(now);}}
 stop(){this.generation++;this.active=false;clearInterval(this.timer);this.timer=null;window.removeEventListener('devicemotion',this.motion);if(this.stream)this.stream.getTracks().forEach(t=>t.stop());if(this.video){this.video.pause();this.video.srcObject=null;this.video.remove();}this.stream=null;this.video=null;this.detector.reset();this.steps.reset();}
}
