import Dexie, { type Table } from 'dexie';
export interface FamilyRecord { id: string; name: string; kind: 'person' | 'contact' | 'pet'; createdAt: string; updatedAt: string; relation?: string; birthday?: string; birthYear?: string; clothing?: string; shoes?: string; jewelry?: string; preferences?: string; notes?: string; species?: string; breed?: string; sex?: string; food?: string; photo?: string; color?: string; importantDates?: {id:string;title:string;date:string;annual:boolean}[] }
export interface CalendarEvent { id: string; title: string; date: string; note?: string; createdAt: string; time?: string; endDate?: string; endTime?: string; place?: string; category?: string; participants?: string[]; repeat?: 'none'|'daily'|'weekly'|'monthly'|'yearly'; repeatUntil?: string; excludedDates?: string[] }
export type HealthKind='visit'|'test'|'treatment'|'vaccine'|'metric'|'contact';
export interface HealthRecord {id:string;kind:HealthKind;personId:string;title:string;date:string;status:'planned'|'done';endDate?:string;specialist?:string;clinic?:string;result?:string;unit?:string;phone?:string;note?:string;createdAt:string;updatedAt:string}
class FamilyDatabase extends Dexie {
  people!: Table<FamilyRecord, string>;
  events!: Table<CalendarEvent, string>;
  health!: Table<HealthRecord,string>;
  constructor() {
    super('inamora-family-passport');
    this.version(1).stores({people:'id,kind,name',events:'id,date,title'});
    this.version(2).stores({health:'id,kind,personId,date,status'});
  }
}
export const db = new FamilyDatabase();
