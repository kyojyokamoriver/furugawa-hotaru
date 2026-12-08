export const folderStacks=(hand,ids)=>ids.map(id=>({id,count:hand.filter(item=>item===id).length,index:hand.indexOf(id)}));
export function nextStack(hand,ids,current,direction){for(let step=1;step<=ids.length;step++){const id=ids[(ids.indexOf(current)+direction*step+ids.length*2)%ids.length],index=hand.indexOf(id);if(index>=0)return index;}return -1;}
export function drawerIntent(dy){return dy< -32?'open':dy>32?'close':'tap';}
export function createCardDrawer(game,handle,body){
 let open=false,start=null;
 const setOpen=value=>{open=value;game.classList.toggle('folderOpen',open);body.hidden=!open;handle.setAttribute('aria-expanded',String(open));handle.setAttribute('aria-label',open?'カードフォルダを閉じる。下に引っ張っても閉じられます。':'カードフォルダを開く。上に引っ張ると開きます。');};
 handle.addEventListener('pointerdown',e=>{start={id:e.pointerId,y:e.clientY};handle.setPointerCapture(e.pointerId);});
 handle.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const intent=drawerIntent(e.clientY-start.y);start=null;setOpen(intent==='tap'?!open:intent==='open');});
 for(const type of['pointercancel','lostpointercapture'])handle.addEventListener(type,()=>start=null);
 handle.onclick=e=>{if(e.detail===0)setOpen(!open);};setOpen(false);return{setOpen,get open(){return open;}};
}
