export const GOAL_METERS=2100;
export class StepDetector {
 constructor(){this.reset();}
 reset(){this.gravity=null;this.high=false;this.lastStep=-Infinity;this.peakAt=0;}
 sample(acc,time){if(!acc||![acc.x,acc.y,acc.z].every(Number.isFinite))return false;const m=Math.hypot(acc.x,acc.y,acc.z);if(this.gravity===null){this.gravity=m;return false;}this.gravity=this.gravity*.96+m*.04;const v=m-this.gravity;
 if(v>1.15&&!this.high&&time-this.lastStep>320){this.high=true;this.peakAt=time;}
 if(this.high&&time-this.peakAt>650){this.high=false;return false;}
 if(this.high&&v<.20){this.high=false;if(time-this.peakAt<35||time-this.lastStep<320)return false;this.lastStep=time;return true;}return false;
 }
}
export const haversine=(a,b)=>{const rad=Math.PI/180,dl=(b.latitude-a.latitude)*rad,dn=(b.longitude-a.longitude)*rad;return 6371000*2*Math.asin(Math.min(1,Math.sqrt(Math.sin(dl/2)**2+Math.cos(a.latitude*rad)*Math.cos(b.latitude*rad)*Math.sin(dn/2)**2)));};
export class GpsAccumulator {
 constructor(){this.last=null;}
 sample(coords,time){if(!coords||![coords.latitude,coords.longitude,coords.accuracy,time].every(Number.isFinite)||coords.accuracy>25||coords.accuracy<0)return {meters:0,status:'GPSの精度を確認中'};const next={latitude:coords.latitude,longitude:coords.longitude,accuracy:coords.accuracy,time};if(!this.last){this.last=next;return{meters:0,status:'GPSで計測中'};}const dt=(time-this.last.time)/1000;if(dt<=0)return{meters:0,status:'GPSで計測中'};if(dt>40){this.last=next;return{meters:0,status:'GPSを再取得しました'};}const d=haversine(this.last,next),minimum=Math.max(4,(this.last.accuracy+next.accuracy)*.35);if(d<minimum)return{meters:0,status:'GPSで計測中'};if(d/dt>5.5){this.last=next;return{meters:0,status:'急な位置変化を除外しました'};}this.last=next;return{meters:d,status:'GPSで計測中'};}
}
export class WalkingController {
 constructor({onProgress,onStatus}){this.onProgress=onProgress;this.onStatus=onStatus;this.detector=new StepDetector();this.gps=new GpsAccumulator();this.mode=null;this.watch=null;this.active=false;this.samples=0;this.timer=null;this.stride=.70;this.motion=e=>{this.samples++;if(this.active&&this.mode==='indoor'&&this.detector.sample(e.accelerationIncludingGravity,performance.now()))this.onProgress({meters:this.stride,steps:1});};}
 async start(mode,stride=.70){this.stop();this.mode=mode;this.stride=Math.max(.35,Math.min(1.2,Number(stride)||.70));if(!window.isSecureContext)throw Error('歩行計測にはHTTPSで開く必要があります。');
 if(mode==='indoor'){if(!window.DeviceMotionEvent)throw Error('このブラウザは端末の動きを取得できません。対応するスマホのブラウザで開いてください。');if(typeof DeviceMotionEvent.requestPermission==='function'){const permission=await DeviceMotionEvent.requestPermission();if(permission!=='granted')throw Error('動作と方向の利用が許可されませんでした。設定を確認して、もう一度選んでください。');}this.detector.reset();this.samples=0;window.addEventListener('devicemotion',this.motion);this.active=true;this.onStatus('足踏みを検知中・距離は推定');this.timer=setTimeout(()=>{if(this.active&&this.samples===0)this.onStatus('センサーの値を受信できていません。Safari等の対応ブラウザと端末設定を確認してください。');},6000);}
 else if(mode==='outdoor'){if(!navigator.geolocation)throw Error('位置情報に対応していないブラウザです。');this.gps=new GpsAccumulator();this.active=true;this.onStatus('GPSを取得中');this.watch=navigator.geolocation.watchPosition(p=>{if(!this.active)return;const r=this.gps.sample(p.coords,p.timestamp);this.onStatus(r.status);if(r.meters>0)this.onProgress({meters:r.meters,steps:0});},e=>{this.onStatus(e.code===1?'位置情報が許可されていません。歩行設定から許可してください。':'GPSを取得できません。屋外の開けた場所で確認してください。');}, {enableHighAccuracy:true,maximumAge:0,timeout:15000});}
 else throw Error('歩行方法を選んでください。');
 }
 stop(){this.active=false;window.removeEventListener('devicemotion',this.motion);if(this.watch!==null)navigator.geolocation.clearWatch(this.watch);this.watch=null;clearTimeout(this.timer);this.detector.reset();}
}
