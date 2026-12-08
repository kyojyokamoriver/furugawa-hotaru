export const chaseBehind=(gap,followers)=>3.5+Math.min(36,Math.max(0,gap))*.14+Math.min(14,Math.max(0,followers))*.18;
export const gameCamera=(center,z)=>({position:[center+5.2,14,z+26],look:[center,1.8,z+3]});

// Keep a world position so backing up cannot drag the pursuer downstream.
export class ChaseTracker{
 constructor(){this.run=null;this.z=null;}
 update(run,playerZ,gap,followers,hidden=false){const candidate=playerZ+chaseBehind(gap,followers);if(this.run!==run||this.z===null){this.run=run;this.z=candidate;}else if(!hidden)this.z=Math.min(this.z,candidate);return this.z;}
}
