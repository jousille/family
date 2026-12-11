import {localDate,type Occurrence} from './calendarModel';
export const kinds=['birthday','important','manual','celebration','document','trip','vehicle','health','medicine'] as const;
export type ReminderKind=typeof kinds[number];
export interface ReminderPrefs {enabled:boolean;digest:boolean;time:string;categories:ReminderKind[];days:number[];private:boolean;overrides:Record<string,number[]>}
export const defaults:ReminderPrefs={enabled:true,digest:false,time:'08:00',categories:[...kinds],days:[0,1,7],private:true,overrides:{}};
export type ReminderEvent=Omit<Occurrence,'kind'>&{kind:ReminderKind;days?:number[]};
export function offsetDate(date:string,days:number){const d=new Date(date+'T00:00:00');d.setDate(d.getDate()+days);return localDate(d)}
export function dueReminders(events:ReminderEvent[],prefs:ReminderPrefs,today:string){if(!prefs.enabled)return [];return events.filter(e=>prefs.categories.includes(e.kind)&&(prefs.overrides[e.id]??e.days??prefs.days).some(n=>offsetDate(e.date,-n)===today)).sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title,'ru'))}
