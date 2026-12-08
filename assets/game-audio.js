// Original short melodies, synthesized locally. No downloaded tracks are used.
const TRACKS={
 normal:{melody:[72,76,79,76,74,77,81,79,76,72,74,79,77,76,74,72],bass:[48,53,55,48],tempo:.22,duration:.18,volume:.22,type:'sine'},
 leaf:{melody:[60,null,63,67,null,65,63,null,60,67,65,null],bass:[36,41,43,36],tempo:.34,duration:.14,volume:.13,type:'triangle'},
 snail:{melody:[72,76,79,84,79,76,74,77,81,86,81,77,79,83,86,88],bass:[48,53,55,48],tempo:.14,duration:.10,volume:.16,type:'square'},
 shade:{melody:[84,91,88,96,91,88,86,93,89,98,93,89,88,95,91,96],bass:[48,53,55,48],tempo:.27,duration:.37,volume:.21,type:'sine'}
};
export class GameAudio{
 constructor(){this.enabled=true;this.context=null;this.master=null;this.timer=null;this.note=0;this.active=true;this.theme='normal';this.cardOrder=[];this.nextBeat=0;}
 async unlock(){if(!this.enabled)return;try{this.context??=new(window.AudioContext||window.webkitAudioContext)();if(!this.master){this.master=this.context.createGain();this.master.gain.value=.14;this.master.connect(this.context.destination);}await this.context.resume();this.schedule();}catch{}}
 schedule(){if(this.timer||!this.context)return;this.timer=setInterval(()=>this.beat(),40);}
 beat(){if(!this.enabled||!this.active||this.context?.state!=='running'||this.context.currentTime<this.nextBeat)return;const track=TRACKS[this.theme],n=this.note++;this.nextBeat=this.context.currentTime+track.tempo;const melody=track.melody[n%track.melody.length];if(melody!==null)this.playMidi(melody,track.duration,track.volume,track.type);if(n%2===0)this.playMidi(track.bass[Math.floor(n/4)%track.bass.length],track.tempo*1.3,this.theme==='leaf'?.06:.10,'triangle');if(this.theme==='shade'&&n%4===0)this.playMidi(melody+7,.42,.06,'sine');}
 cardUsed(id){if(!TRACKS[id])return;this.cardOrder=this.cardOrder.filter(x=>x!==id);this.cardOrder.push(id);}
 setEffects(effects={}){this.cardOrder=this.cardOrder.filter(id=>effects[id]);const next=[...this.cardOrder].reverse().find(id=>effects[id])||['shade','snail','leaf'].find(id=>effects[id])||'normal';if(next!==this.theme){this.theme=next;this.note=0;this.nextBeat=0;}}
 playMidi(note,duration=.2,volume=.3,type='sine'){if(!this.enabled||!this.context||!this.master)return;const c=this.context,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=440*2**((note-69)/12);g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(volume,c.currentTime+.018);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);o.connect(g);g.connect(this.master);o.start();o.stop(c.currentTime+duration+.02);}
 signal(success=false){this.unlock();[success?76:72,success?79:76,success?84:79].forEach((n,i)=>setTimeout(()=>this.playMidi(n,.15,.32),i*65));}
 result(win){(win?[72,76,79,84]:[67,63,60,55]).forEach((n,i)=>setTimeout(()=>this.playMidi(n,.25,.36,'triangle'),i*130));}
 setEnabled(on){this.enabled=on;if(on)this.unlock();if(this.master)this.master.gain.setTargetAtTime(on?.14:0,this.context.currentTime,.04);}
 setActive(on){this.active=on;}
}
