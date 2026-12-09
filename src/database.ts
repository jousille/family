import Dexie, { type Table } from 'dexie';
export interface FamilyRecord { id: string; name: string; kind: 'person' | 'contact' | 'pet'; createdAt: string; updatedAt: string }
export interface CalendarEvent { id: string; title: string; date: string; note?: string; createdAt: string }
class FamilyDatabase extends Dexie {
  people!: Table<FamilyRecord, string>;
  events!: Table<CalendarEvent, string>;
  constructor() {
    super('inamora-family-passport');
    this.version(1).stores({people:'id,kind,name',events:'id,date,title'});
  }
}
export const db = new FamilyDatabase();
