import type {FamilyRecord,CalendarEvent} from './database';
export type Occurrence={id:string;title:string;date:string;kind:'birthday'|'important'|'manual';personId?:string;note?:string;time?:string;place?:string;category?:string;participants?:string[];eventId?:string; occurrenceStart?:string};
export function localDate(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function exists(s:string){const [y,m,d]=s.split('-').map(Number);const v=new Date(y,m-1,d);return v.getFullYear()===y&&v.getMonth()===m-1&&v.getDate()===d}
export function occurrences(people:FamilyRecord[],events:CalendarEvent[],from:string,to:string):Occurrence[]{
 const out:Occurrence[]=[];const add=(v:Occurrence)=>{if(v.date>=from&&v.date<=to&&exists(v.date))out.push(v)};
 for(const p of people){for(let y=Number(from.slice(0,4));y<=Number(to.slice(0,4));y++){
 if(p.birthday&&(!p.birthYear||y>=Number(p.birthYear))){const [d,m]=p.birthday.split('.');add({id:p.id+':birthday:'+y,title:'День рождения · '+p.name,date:y+'-'+m+'-'+d,kind:'birthday',personId:p.id})}
 for(const v of p.importantDates||[]){if(v.annual&&y>=Number(v.date.slice(0,4)))add({id:p.id+':'+v.id+':'+y,title:v.title+' · '+p.name,date:y+v.date.slice(4),kind:'important',personId:p.id});else if(!v.annual&&y===Number(v.date.slice(0,4)))add({id:p.id+':'+v.id,title:v.title+' · '+p.name,date:v.date,kind:'important',personId:p.id})}
 }}
 for(const e of events){
 const start=new Date(e.date+'T00:00:00'),end=new Date((e.endDate||e.date)+'T00:00:00');
 const serial=(d:Date)=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
 const duration=Math.max(0,serial(end)-serial(start));
 if(!Number.isFinite(duration))continue;
 const cursor=new Date(from+'T00:00:00');cursor.setDate(cursor.getDate()-duration);
 for(;localDate(cursor)<=to;cursor.setDate(cursor.getDate()+1)){
 const date=localDate(cursor),delta=serial(cursor)-serial(start);if(delta<0||e.repeatUntil&&date>e.repeatUntil)continue;
 const match=delta===0||e.repeat==='daily'||e.repeat==='weekly'&&delta%7===0||e.repeat==='monthly'&&cursor.getDate()===start.getDate()||e.repeat==='yearly'&&cursor.getDate()===start.getDate()&&cursor.getMonth()===start.getMonth();
 if(!match||e.excludedDates?.includes(date))continue;
 for(let i=0;i<=duration;i++){const day=new Date(cursor);day.setDate(day.getDate()+i);add({id:e.id+':'+date+':'+i,eventId:e.id,occurrenceStart:date,title:e.title,date:localDate(day),kind:'manual',note:e.note,time:i===0?e.time:undefined,place:e.place,category:e.category,participants:e.participants})}
 }
 }
 return out.sort((a,b)=>a.date.localeCompare(b.date)||(a.time||'').localeCompare(b.time||'')||a.title.localeCompare(b.title,'ru'));
}
