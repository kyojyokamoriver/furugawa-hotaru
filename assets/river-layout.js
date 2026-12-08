export const RIVER_HALF_WIDTH=5.2;
export const riverCenter=z=>Math.sin((z-8)*.045)*1.15;
export const riverZ=meters=>30-Math.max(0,Math.min(2100,meters))/2100*152;
export const flightX=(z,lateral=0)=>riverCenter(z)+Math.max(-3.4,Math.min(3.4,lateral));
export const flightYaw=(direction=0,lateral=0)=>Math.PI/2-Math.atan(lateral*.16+direction);
