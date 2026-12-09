import type {FamilyRecord,CalendarEvent} from './database';
export type Occurrence={id:string;title:string;date:string;kind:'birthday'|'important'|'manual';personId?:string;note?:string};
export function localDate(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function exists(s:string){const [y,m,d]=s.split('-').map(Number);const v=new Date(y,m-1,d);return v.getFullYear()===y&&v.getMonth()===m-1&&v.getDate()===d}
export function occurrences(people:FamilyRecord[],events:CalendarEvent[],from:string,to:string):Occurrence[]{
 const out:Occurrence[]=[];const add=(v:Occurrence)=>{if(v.date>=from&&v.date<=to&&exists(v.date))out.push(v)};
 for(const p of people){for(let y=Number(from.slice(0,4));y<=Number(to.slice(0,4));y++){
 if(p.birthday&&(!p.birthYear||y>=Number(p.birthYear))){const [d,m]=p.birthday.split('.');add({id:p.id+':birthday:'+y,title:'День рождения · '+p.name,date:y+'-'+m+'-'+d,kind:'birthday',personId:p.id})}
 for(const v of p.importantDates||[]){if(v.annual&&y>=Number(v.date.slice(0,4)))add({id:p.id+':'+v.id+':'+y,title:v.title+' · '+p.name,date:y+v.date.slice(4),kind:'important',personId:p.id});else if(!v.annual&&y===Number(v.date.slice(0,4)))add({id:p.id+':'+v.id,title:v.title+' · '+p.name,date:v.date,kind:'important',personId:p.id})}
 }}
 for(const e of events)add({id:e.id,title:e.title,date:e.date,kind:'manual',note:e.note});
 return out.sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'ru'));
}
