export class CardEffects{
 constructor(){this.reset();}
 reset(){this.boost=0;this.lightsOut=0;this.autoClock=0;}
 use(id){if(id==='snail')this.boost=10;if(id==='shade'){this.lightsOut=10;this.autoClock=0;}}
 get speed(){return this.boost>0?1.5:1;}
 get automatic(){return this.lightsOut>0;}
 tick(dt){if(!Number.isFinite(dt)||dt<=0)return false;const active=this.automatic;this.boost=Math.max(0,this.boost-dt);this.lightsOut=Math.max(0,this.lightsOut-dt);this.autoClock-=dt;if(active&&this.autoClock<=0){this.autoClock=.4;return true;}return false;}
}
export function swipeIntent(dx,dy){if(dy< -45&&Math.abs(dy)>Math.abs(dx)*1.15)return 'use';if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy))return dx<0?'next':'previous';return 'tap';}
