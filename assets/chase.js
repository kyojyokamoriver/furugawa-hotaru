// Gap, pursuit speed and card effects are game rules, not animal measurements.
let pursuitRun=0;
export class Pursuit {
 constructor(){this.reset();}
 reset(){this.run=++pursuitRun;this.gap=16;this.preview=false;this.maxGap=20;this.active=false;this.hidden=0;this.slow=0;this.grace=2;this.credit=0;this.caught=false;this.finished=false;}
 start(preview=false){if(this.caught||this.finished)return;this.active=true;this.preview=preview;}
 advance(meters,preview=false){if(!Number.isFinite(meters)||meters===0||this.caught||this.finished)return;this.active=true;this.preview=preview;if(meters<0){this.credit=0;this.gap=Math.max(0,this.gap+meters*.52);return;}this.credit=Math.min(8,this.credit+meters*(preview?.014:.98));}
 shelter(){if(!this.active||this.caught||this.finished)return false;this.hidden=8;this.gap+=6;this.maxGap=Math.max(this.maxGap,this.gap);return true;}
 observe(){if(this.caught||this.finished)return false;this.slow=12;return true;}
 update(dt){if(!Number.isFinite(dt)||dt<=0||!this.active||this.caught||this.finished)return false;
 const recovery=Math.min(this.credit,dt*2);this.credit-=recovery;
 const protectedTime=Math.min(dt,this.hidden);this.hidden=Math.max(0,this.hidden-dt);
 const graceTime=Math.min(dt-protectedTime,this.grace);this.grace=Math.max(0,this.grace-graceTime);
 const movingTime=Math.max(0,dt-protectedTime-graceTime);
 const slowTime=Math.min(movingTime,this.slow);this.slow=Math.max(0,this.slow-dt);
 this.gap=Math.max(0,Math.min(this.maxGap,this.gap+recovery-slowTime*.28-(movingTime-slowTime)*(this.preview?1.72:1.02)));
 if(this.gap<=0){this.caught=true;this.credit=0;return true;}return false;}
 retry(){this.reset();this.active=true;this.gap=16;}
 get warning(){return this.gap<9;}
}
export const cluesAt=meters=>Math.min(3,Math.floor(Math.max(0,meters)/550));
