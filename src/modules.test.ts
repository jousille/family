import { describe, expect, it } from 'vitest';
import { modules } from './modules';
describe('Family Passport modules', () => {
 it('contains nine distinct sections', () => { expect(modules).toHaveLength(9); expect(new Set(modules.map(m => m.id)).size).toBe(9); });
 it('includes vehicles and trips', () => { expect(modules.map(m => m.id)).toContain('vehicles'); expect(modules.map(m => m.id)).toContain('trips'); });
});
