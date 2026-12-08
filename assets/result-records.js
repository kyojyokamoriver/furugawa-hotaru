export const RESULT_STORAGE='tenri-clear-records-v1';
export const newRunId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
export const addPlayTime=(seconds,delta,active)=>Math.max(0,Number(seconds)||0)+(active&&Number.isFinite(delta)?Math.max(0,delta):0);
export const formatSeconds=seconds=>(Math.max(0,Number(seconds)||0)).toFixed(1)+'秒';
export function formatStopwatch(seconds){const total=Math.floor(Math.max(0,Number(seconds)||0));return String(Math.floor(total/60)).padStart(2,'0')+':'+String(total%60).padStart(2,'0');}
export const modeName=mode=>mode==='preview'?'スティックでプレイ':'歩いてプレイ';
export function validRecord(r){return r&&typeof r.id==='string'&&r.id.length<=100&&['preview','camera'].includes(r.mode)&&r.win===true&&Number.isFinite(r.seconds)&&r.seconds>=0&&r.seconds<=86400&&Number.isInteger(r.followers)&&r.followers>=1&&r.followers<=14&&Number.isFinite(r.at)&&r.at>0;}
export function rankRecords(records,mode){return records.filter(r=>validRecord(r)&&r.mode===mode).sort((a,b)=>b.followers-a.followers||a.seconds-b.seconds||a.at-b.at).slice(0,10);}
export class ResultHistory{
 constructor(storage){this.storage=storage;this.records=[];this.saved=!!storage;try{const values=JSON.parse(storage?.getItem(RESULT_STORAGE)||'[]');if(Array.isArray(values))this.records=values.filter(validRecord).slice(0,100);}catch{}}
 add(record){if(!validRecord(record))return null;this.records=this.records.filter(r=>r.id!==record.id);this.records.push({...record});this.records=[...rankRecords(this.records,'preview'),...rankRecords(this.records,'camera')];try{this.storage?.setItem(RESULT_STORAGE,JSON.stringify(this.records));}catch{this.saved=false;}return this.rank(record);}
 rank(record){if(!record.win)return null;const i=rankRecords(this.records,record.mode).findIndex(r=>r.id===record.id);return i<0?null:i+1;}
 list(mode){return rankRecords(this.records,mode);}
}
export function resultText(record){return `古留川で恋してみたい\n${record.win?'逃げ切った！':'食べられた！'}\n仲間 ${record.followers}/14匹・${(record.distance/1000).toFixed(2)}km\n${record.win?'クリア時間':'プレイ時間'} ${formatSeconds(record.seconds)}\n${modeName(record.mode)}${record.rank?'\nこの端末のランキング '+record.rank+'位':''}`;}
export function xShareUrl(record,url){return 'https://x.com/intent/post?'+new URLSearchParams({text:resultText(record),url}).toString();}
