// Cryptographic primitives for the future encrypted local vault.
const iterations=600000;
export type VaultEnvelope={version:1;iv:Uint8Array;ciphertext:ArrayBuffer};
export function newVaultSalt(){return crypto.getRandomValues(new Uint8Array(16))}
export async function deriveVaultKey(password:string,salt:Uint8Array){if(password.length<12)throw Error('Пароль должен содержать не менее 12 символов');if(salt.length!==16)throw Error('Некорректная соль');const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
function context(record:string){return new TextEncoder().encode('inamora-family-vault:v1:'+record)}
export async function sealVault(key:CryptoKey,record:string,data:ArrayBuffer):Promise<VaultEnvelope>{const iv=crypto.getRandomValues(new Uint8Array(12));return {version:1,iv,ciphertext:await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:context(record)},key,data)}}
export async function openVault(key:CryptoKey,record:string,envelope:VaultEnvelope){if(envelope.version!==1||envelope.iv.length!==12)throw Error('Некорректный формат хранилища');return crypto.subtle.decrypt({name:'AES-GCM',iv:envelope.iv,additionalData:context(record)},key,envelope.ciphertext)}
