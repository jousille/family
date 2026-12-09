import {describe,it,expect} from 'vitest';
import {age,validBirthday} from './familyDates';
const now=new Date(2026,11,10);
describe('family dates',()=>{
 it('accepts unknown year and empty birthday',()=>{expect(validBirthday('29.02','',now)).toBe(true);expect(validBirthday('','',now)).toBe(true)});
 it('rejects invalid and future dates',()=>{expect(validBirthday('31.04','',now)).toBe(false);expect(validBirthday('29.02','2025',now)).toBe(false);expect(validBirthday('11.12','2026',now)).toBe(false)});
 it('calculates age around birthday',()=>{expect(age('10.12','2000',now)).toBe(26);expect(age('11.12','2000',now)).toBe(25);expect(age('10.12','',now)).toBeNull()});
});
