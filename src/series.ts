import type {CalendarEvent} from './database';import {localDate} from './calendarModel';
export type Scope='one'|'future'|'all';
export function shiftDate(date:string,days:number){const d=new Date(date+'T00:00:00');d.setDate(d.getDate()+days);return localDate(d)}
export function atOccurrence(e:CalendarEvent,date:string):CalendarEvent{const serial=(s:string)=>Date.parse(s+'T00:00:00Z')/86400000;return {...e,date,endDate:e.endDate?shiftDate(date,serial(e.endDate)-serial(e.date)):undefined}}
export function seriesChange(source:CalendarEvent,date:string,scope:Scope,replacement?:CalendarEvent,newId=''): {put:CalendarEvent[];remove:string[]}{
 if(scope==='all')return replacement?{put:[{...replacement,id:source.id}],remove:[]}:{put:[],remove:[source.id]};
 const put:CalendarEvent[]=[],remove:string[]=[];
 if(scope==='one'){put.push({...source,excludedDates:[...new Set([...(source.excludedDates||[]),date])]});if(replacement)put.push({...replacement,id:newId,repeat:'none',repeatUntil:undefined,excludedDates:undefined})}
 else{if(date>source.date)put.push({...source,repeatUntil:shiftDate(date,-1)});else remove.push(source.id);if(replacement)put.push({...replacement,id:newId,excludedDates:(source.excludedDates||[]).filter(v=>v>=date)})}
 return {put,remove}
}
