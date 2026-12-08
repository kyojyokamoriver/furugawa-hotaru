// Counts and following are fictional game mechanics.
export const COURTSHIP_STOPS=Array.from({length:14},(_,i)=>60+i*150);
export function nearbyMate(progress,followers){let result=-1,distance=Infinity;COURTSHIP_STOPS.forEach((m,i)=>{const d=Math.abs(progress-m);if(!followers.includes(i)&&d<=100&&d<distance){result=i;distance=d;}});return result;}
export function callMate(progress,followers){const index=nearbyMate(progress,followers);if(index<0)return -1;followers.push(index);return index;}
