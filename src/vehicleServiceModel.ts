import type {VehicleService} from './database';
export function serviceDue(s:VehicleService,today:string,km?:number){return {date:!!s.nextDate&&s.nextDate<=today,mileage:s.nextKm!==undefined&&km!==undefined&&km>=s.nextKm}}
