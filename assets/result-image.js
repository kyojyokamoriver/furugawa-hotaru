import {formatSeconds,modeName} from './result-records.js';
function loadImage(url){return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('結果画像を読み込めませんでした'));image.src=url;});}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
export async function createResultImage(record){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1080;const ctx=canvas.getContext('2d');if(!ctx)throw Error('画像を作れませんでした');
 const image=await loadImage(record.win?'assets/result-escaped.webp':'assets/result-caught.webp');ctx.fillStyle=record.win?'#2590f5':'#825ba3';ctx.fillRect(0,0,1080,1080);
 ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='900 44px sans-serif';ctx.fillText('古留川で恋してみたい',540,65);
 // Use the supplied result illustration, above its printed controls.
 const crop=record.win?{x:249,y:0,w:910,h:1300}:{x:8,y:0,w:898,h:1300};const height=630,width=crop.w/crop.h*height;ctx.drawImage(image,crop.x,crop.y,crop.w,crop.h,(1080-width)/2,87,width,height);
 ctx.fillStyle='#fff';roundRect(ctx,50,740,980,290,40);ctx.fill();ctx.fillStyle='#174e36';ctx.font='900 57px sans-serif';ctx.fillText(`仲間 ${record.followers}/14 匹`,540,814);ctx.font='900 48px sans-serif';ctx.fillText(`${record.win?'クリア時間':'プレイ時間'} ${formatSeconds(record.seconds)}`,540,883);ctx.font='700 31px sans-serif';ctx.fillText(`${(record.distance/1000).toFixed(2)}km・${modeName(record.mode)}`,540,944);ctx.font='700 28px sans-serif';ctx.fillText(record.rank?`この端末のランキング ${record.rank}位`:'布留川のホタルになって、恋の冒険へ。',540,995);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('画像を作れませんでした');return blob;
}
