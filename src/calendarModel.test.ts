import {describe,it,expect} from 'vitest';
import {occurrences} from './calendarModel';
import type {FamilyRecord} from './database';
const p:FamilyRecord={id:'p',name:'Анна',kind:'person',createdAt:'',updatedAt:'',birthday:'10.12',importantDates:[{id:'d',title:'Годовщина',date:'2020-12-11',annual:true}]};
describe('calendar projection',()=>{it('derives dates without duplicate stored events',()=>{expect(occurrences([p],[],'2026-12-01','2026-12-31').map(v=>v.date)).toEqual(['2026-12-10','2026-12-11'])});it('reflects edits and deletion',()=>{expect(occurrences([{...p,birthday:'12.12'}],[],'2026-12-10','2026-12-10')).toEqual([]);expect(occurrences([],[],'2026-12-01','2026-12-31')).toEqual([])});it('does not invent February 29 in non-leap years',()=>{expect(occurrences([{...p,birthday:'29.02'}],[],'2026-02-01','2026-02-28')).toEqual([])})});
