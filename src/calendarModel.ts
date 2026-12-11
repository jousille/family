import type {FamilyRecord,CalendarEvent,Celebration,CelebrationPlan,FamilyDocument,Trip,Vehicle} from './database';
export type Occurrence={id:string;title:string;date:string;kind:'birthday'|'important'|'manual'|'celebration'|'document'|'trip'|'vehicle';personId?:string;note?:string;time?:string;place?:string;category?:string;participants?:string[];eventId?:string; occurrenceStart?:string};
export function localDate(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function exists(s:string){const [y,m,d]=s.split('-').map(Number);const v=new Date(y,m-1,d);return v.getFullYear()===y&&v.getMonth()===m-1&&v.getDate()===d}
export function occurrences(people:FamilyRecord[],events:CalendarEvent[],from:string,to:string,celebrations:Celebration[]=[],plans:CelebrationPlan[]=[],documents:FamilyDocument[]=[],trips:Trip[]=[],vehicles:Vehicle[]=[]):Occurrence[]{
 const out:Occurrence[]=[];const add=(v:Occurrence)=>{if(v.date>=from&&v.date<=to&&exists(v.date))out.push(v)};
 for(const p of people){for(let y=Number(from.slice(0,4));y<=Number(to.slice(0,4));y++){
 if(p.birthday&&(!p.birthYear||y>=Number(p.birthYear))){const [d,m]=p.birthday.split('.');add({id:p.id+':birthday:'+y,title:'День рождения · '+p.name,date:y+'-'+m+'-'+d,kind:'birthday',personId:p.id})}
 for(const v of p.importantDates||[]){if(v.annual&&y>=Number(v.date.slice(0,4)))add({id:p.id+':'+v.id+':'+y,title:v.title+' · '+p.name,date:y+v.date.slice(4),kind:'important',personId:p.id});else if(!v.annual&&y===Number(v.date.slice(0,4)))add({id:p.id+':'+v.id,title:v.title+' · '+p.name,date:v.date,kind:'important',personId:p.id})}
 }}
 for(const c of celebrations){for(let y=Number(from.slice(0,4));y<=Number(to.slice(0,4));y++){const date=c.annual?y+c.date.slice(4):c.date;if(y<Number(c.date.slice(0,4))||!c.annual&&y!==Number(c.date.slice(0,4)))continue;const p=plans.find(p=>p.celebrationId===c.id&&p.date===date);add({id:'celebration:'+c.id+':'+date,title:c.name,date,kind:'celebration',note:c.note,time:p?.time,place:p?.place})}}
 for(const p of plans){const c=celebrations.find(c=>c.id===p.celebrationId);if(c&&(c.annual?p.date>=c.date&&p.date.slice(4)===c.date.slice(4):p.date===c.date))continue;add({id:'plan:'+p.id,title:p.name,date:p.date,kind:'celebration',time:p.time,place:p.place})}
 for(const d of documents){if(!d.archived&&!d.indefinite&&d.expiry)add({id:'document:'+d.id,title:'Истекает срок · '+d.name,date:d.expiry,kind:'document',participants:d.owners})}
 for(const t of trips){if(t.status!=='upcoming')continue;
 const emit=(id:string,title:string,date?:string,time?:string,place?:string)=>{if(date)add({id:'trip:'+t.id+':'+id,title,date,time,place,kind:'trip',participants:t.participants})};
 if(t.start&&t.end&&exists(t.start)&&exists(t.end)){const cursor=new Date((t.start>from?t.start:from)+'T00:00:00');const last=t.end<to?t.end:to;for(;localDate(cursor)<=last;cursor.setDate(cursor.getDate()+1)){const date=localDate(cursor);emit('day:'+date,'Поездка · '+t.name,date,undefined,t.destinations.join(' · '))}}else emit('start','Поездка · '+t.name,t.start);
 if(t.enabled.includes('tickets'))for(const b of t.tickets||[]){emit(b.id+':departure','Отправление · '+b.name,b.start,b.startTime,b.from);emit(b.id+':arrival','Прибытие · '+b.name,b.end,b.endTime,b.to)}
 if(t.enabled.includes('lodging'))for(const b of t.lodging||[]){emit(b.id+':checkin','Заезд · '+b.name,b.start,b.startTime,b.address);emit(b.id+':checkout','Выезд · '+b.name,b.end,b.endTime,b.address)}
 }
 for(const v of vehicles){const emit=(id:string,title:string,date?:string)=>{if(date)add({id:'vehicle:'+v.id+':'+id,title:title+' · '+v.name,date,kind:'vehicle',participants:v.ownerId?[v.ownerId]:[]})};for(const s of v.services||[])emit('service:'+s.id,'Обслуживание: '+s.name,s.nextDate);const changes=v.wheelChanges||[];const latest=[...changes].reverse().sort((a,b)=>b.date.localeCompare(a.date))[0];const set=v.wheelSets?.find(x=>x.id===latest?.setId);if(set)emit('wheel:'+set.id,'Сезонная замена шин',set.nextChange)}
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
