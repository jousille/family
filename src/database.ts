import Dexie, { type Table } from 'dexie';
export interface FamilyRecord { id: string; name: string; kind: 'person' | 'contact' | 'pet'; createdAt: string; updatedAt: string; relation?: string; birthday?: string; birthYear?: string; clothing?: string; shoes?: string; jewelry?: string; preferences?: string; notes?: string; species?: string; breed?: string; sex?: string; food?: string; photo?: string; color?: string; importantDates?: {id:string;title:string;date:string;annual:boolean}[] }
export interface CalendarEvent { id: string; title: string; date: string; note?: string; createdAt: string; time?: string; endDate?: string; endTime?: string; place?: string; category?: string; participants?: string[]; repeat?: 'none'|'daily'|'weekly'|'monthly'|'yearly'; repeatUntil?: string; excludedDates?: string[] }
class FamilyDatabase extends Dexie {
  people!: Table<FamilyRecord, string>;
  events!: Table<CalendarEvent, string>;
  constructor() {
    super('inamora-family-passport');
    this.version(1).stores({people:'id,kind,name',events:'id,date,title'});
  }
}
export const db = new FamilyDatabase();
