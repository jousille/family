import Dexie, { type Table } from 'dexie';
export interface FamilyRecord { id: string; name: string; kind: 'person' | 'contact' | 'pet'; createdAt: string; updatedAt: string; relation?: string; birthday?: string; birthYear?: string; clothing?: string; shoes?: string; jewelry?: string; preferences?: string; notes?: string; species?: string; breed?: string; sex?: string; food?: string; photo?: string; color?: string; importantDates?: {id:string;title:string;date:string;annual:boolean}[] }
export interface CalendarEvent { id: string; title: string; date: string; note?: string; createdAt: string; time?: string; endDate?: string; endTime?: string; place?: string; category?: string; participants?: string[]; repeat?: 'none'|'daily'|'weekly'|'monthly'|'yearly'; repeatUntil?: string; excludedDates?: string[] }
export type HealthKind='visit'|'test'|'treatment'|'vaccine'|'metric'|'contact';
export interface HealthRecord {id:string;kind:HealthKind;personId:string;title:string;date:string;status:'planned'|'done';endDate?:string;specialist?:string;clinic?:string;result?:string;unit?:string;phone?:string;note?:string;createdAt:string;updatedAt:string}
export interface MedicineBatch {id:string;quantity?:number;expiry?:string;opened?:string;daysAfterOpening?:number}
export interface Medicine {id:string;name:string;category?:string;form?:string;strength?:string;unit?:string;minimum?:number;storage?:string;personId?:string;instructions?:string;note?:string;photo?:string;batches:MedicineBatch[];shopping?:boolean}
export interface ShoppingList {id:string;name:string}
export interface ShoppingItem {id:string;listId:string;name:string;done:boolean;quantity?:string;unit?:string;note?:string;link?:string;photo?:string;sourceId?:string}
export interface Ingredient {id:string;name:string;quantity?:number;unit?:string}
export interface Recipe {id:string;name:string;category?:string;servings?:number;minutes?:number;photos:string[];ingredients:Ingredient[];steps?:string;link?:string;note?:string;rating?:number;favorite:boolean;likedBy:string[]}
export interface Celebration {id:string;name:string;date:string;annual:boolean;note?:string}
export interface GiftRecord {id:string;name:string;personId:string;occasion?:string;date?:string;planned?:number;actual?:number;status:string;link?:string;note?:string;photo?:string}
export interface CelebrationPlan {id:string;name:string;date:string;celebrationId?:string;enabled:string[];guests:string;place:string;time:string;menu:string;recipeIds:string[];tasks:{id:string;name:string;done:boolean}[];decor:string;planned?:number;actual?:number;shoppingListId?:string;inspiration:string}
export interface DocumentAttachment {id:string;name:string;type:string;blob:Blob}
export interface FamilyDocument {id:string;name:string;category:string;owners:string[];number?:string;issuer?:string;issued?:string;expiry?:string;indefinite:boolean;location?:string;note?:string;reminderDays:number[];archived:boolean;attachments:DocumentAttachment[];replaces?:string}
export interface TripBooking {id:string;name:string;type:string;provider?:string;reference?:string;from?:string;to?:string;start?:string;end?:string;startTime?:string;endTime?:string;address?:string;contact?:string;link?:string;note?:string;attachments:DocumentAttachment[]}
export interface TripPlace {id:string;name:string;address?:string;link?:string;note?:string;photo?:string}
export interface TripStop {id:string;name:string;date?:string;time?:string;placeId?:string;note?:string}
export interface PackingItem {id:string;name:string;category:string;quantity?:string;personId?:string;packed:boolean}
export interface PackingTemplate {id:string;name:string;items:PackingItem[]}
export interface TripExpense {id:string;name:string;category:string;currency:string;date?:string;planned?:number;actual?:number}
export interface Trip {expenses?:TripExpense[];packing?:PackingItem[];places?:TripPlace[];itinerary?:TripStop[];tickets?:TripBooking[];lodging?:TripBooking[];id:string;name:string;status:'idea'|'upcoming'|'archive';start?:string;end?:string;destinations:string[];participants:string[];photo?:string;enabled:string[];notes:string;documentIds:string[];shoppingListId?:string;currency:string;planned?:number;actual?:number;preparation:{id:string;name:string;done:boolean}[];details:Record<string,string>}
export interface MileageEntry {id:string;date:string;km:number}
export interface VehicleService {id:string;name:string;category:string;date?:string;km?:number;provider?:string;parts?:string;cost?:number;currency:string;nextDate?:string;nextKm?:number;note?:string;link?:string}
export interface WheelSet {id:string;name:string;season:string;tireSize?:string;tireModel?:string;rimSize?:string;rimModel?:string;storage?:string;note?:string;nextChange?:string}
export interface WheelChange {id:string;setId:string;date:string;km?:number;note?:string}
export interface VehicleContact {id:string;name:string;category:string;phone?:string;address?:string;link?:string;note?:string}
export interface VehicleExpense {id:string;name:string;category:string;date:string;amount:number;currency:string;note?:string}
export interface Vehicle {expenses?:VehicleExpense[];documentIds?:string[];contacts?:VehicleContact[];wheelSets?:WheelSet[];wheelChanges?:WheelChange[];services?:VehicleService[];id:string;name:string;photo?:string;make?:string;model?:string;year?:string;plate?:string;vin?:string;ownerId?:string;engine?:string;fuel?:string;tank?:string;technical?:string;note?:string;mileage:MileageEntry[]}
class FamilyDatabase extends Dexie {
  people!: Table<FamilyRecord, string>;
  events!: Table<CalendarEvent, string>;
  health!: Table<HealthRecord,string>;
  medicines!: Table<Medicine,string>;
 shoppingLists!: Table<ShoppingList,string>;
 shoppingItems!: Table<ShoppingItem,string>;
 recipes!: Table<Recipe,string>;
 celebrations!: Table<Celebration,string>;
 gifts!: Table<GiftRecord,string>;
 plans!: Table<CelebrationPlan,string>;
 documents!: Table<FamilyDocument,string>;
 trips!: Table<Trip,string>;
 packingTemplates!: Table<PackingTemplate,string>;
 vehicles!: Table<Vehicle,string>;
  constructor() {
    super('inamora-family-passport');
    this.version(1).stores({people:'id,kind,name',events:'id,date,title'});
    this.version(2).stores({health:'id,kind,personId,date,status'});
    this.version(3).stores({medicines:'id,name,category,personId'});
 this.version(4).stores({shoppingLists:'id,name',shoppingItems:'id,listId,done,sourceId'});
 this.version(5).stores({recipes:'id,name,category'});
 this.version(6).stores({celebrations:'id,date',gifts:'id,personId,status'});
 this.version(7).stores({plans:'id,date,celebrationId'});
 this.version(8).stores({documents:'id,category,expiry'});
 this.version(9).stores({trips:'id,status,start'});
 this.version(10).stores({packingTemplates:'id,name'});
 this.version(11).stores({vehicles:'id,name,ownerId'});
  }
}
export const db = new FamilyDatabase();
