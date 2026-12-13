const KEY='type-arcade-jp:v1';
const DEFAULT={settings:{sound:true,motion:true,speech:false,speechRate:1},records:[]};
export function loadState(storage=localStorage){try{const parsed=JSON.parse(storage.getItem(KEY));if(!parsed||typeof parsed!=='object')return structuredClone(DEFAULT);return {settings:{...DEFAULT.settings,...parsed.settings},records:Array.isArray(parsed.records)?parsed.records.filter(x=>x&&typeof x==='object').slice(0,100):[]};}catch{return structuredClone(DEFAULT);}}
export function saveState(state,storage=localStorage){try{storage.setItem(KEY,JSON.stringify(state));return true;}catch{return false;}}
export function addRecord(state,record){state.records.unshift({...record,date:new Date().toISOString()});state.records=state.records.slice(0,100);return state;}
export function bestFor(state,mode,course){return state.records.filter(r=>r.mode===mode&&r.course===course).sort((a,b)=>(b.score||b.kpm)-(a.score||a.kpm))[0]||null;}
export {KEY};
