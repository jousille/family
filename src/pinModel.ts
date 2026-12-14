export const PIN_KEY='inamora.family.pin.v1';
export type PinConfig={salt:string;hash:string;minutes:number};
export function readPin():PinConfig|null{const raw=localStorage.getItem(PIN_KEY);return raw?JSON.parse(raw):null}
export function validPin(pin:string){return /^\d{4}$/.test(pin)}
export async function pinHash(pin:string,salt:string){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:Uint8Array.from(atob(salt),c=>c.charCodeAt(0))},k,256);return btoa(String.fromCharCode(...new Uint8Array(bits)))}
export async function createPin(pin:string,minutes:number):Promise<PinConfig>{if(!validPin(pin))throw Error('Введите четыре цифры');const salt=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));return {salt,hash:await pinHash(pin,salt),minutes}}
export async function verifyPin(pin:string,c:PinConfig){return validPin(pin)&&await pinHash(pin,c.salt)===c.hash}
export function delayFor(failures:number){return failures<5?0:Math.min(300,30*2**Math.min(failures-5,4))}
