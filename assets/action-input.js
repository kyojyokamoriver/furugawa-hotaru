// Non-primary touch pointers do not reliably synthesize a click on phones.
// Act on pointerdown so another finger can keep holding the movement stick.
export function bindPressAction(button,activate){
 button.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();activate();});
 button.onclick=e=>{if(e.detail===0)activate();};
}
