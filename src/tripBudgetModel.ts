import type {TripExpense} from './database';
export function expenseTotals(items:TripExpense[]){const totals:Record<string,{planned:number;actual:number}>=Object.create(null);for(const x of items){const c=x.currency.trim().toUpperCase();if(!c)continue;const t=totals[c]||(totals[c]={planned:0,actual:0});t.planned+=x.planned||0;t.actual+=x.actual||0}return totals}
