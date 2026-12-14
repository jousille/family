import Dexie,{type Table} from 'dexie';
import {deriveVaultKey,newVaultSalt,sealVault,openVault,type VaultEnvelope} from './vaultCrypto';
export interface VaultMetadata {id:'vault';version:1;salt:Uint8Array;verifier:VaultEnvelope}
export interface VaultRecord {id:string;envelope:VaultEnvelope}
export class VaultDatabase extends Dexie {
 metadata!:Table<VaultMetadata,string>;
 records!:Table<VaultRecord,string>;
 constructor(name='inamora-family-vault'){super(name);this.version(1).stores({metadata:'id',records:'id'})}
}
const verifierText='inamora-family-vault-verifier-v1';
export async function initializeVault(db:VaultDatabase,password:string):Promise<CryptoKey>{
 const salt=newVaultSalt(),key=await deriveVaultKey(password,salt);
 const verifier=await sealVault(key,'metadata:verifier',new TextEncoder().encode(verifierText).buffer);
 await db.transaction('rw',db.metadata,db.records,async()=>{if(await db.metadata.count()||await db.records.count())throw Error('Хранилище уже существует');await db.metadata.add({id:'vault',version:1,salt,verifier})});
 return key;
}
export async function unlockVault(db:VaultDatabase,password:string):Promise<CryptoKey>{
 const meta=await db.metadata.get('vault');if(!meta||meta.version!==1)throw Error('Хранилище не найдено');
 const key=await deriveVaultKey(password,meta.salt);
 const plain=await openVault(key,'metadata:verifier',meta.verifier);
 if(new TextDecoder().decode(plain)!==verifierText)throw Error('Некорректное хранилище');return key;
}
export class VaultSession {
 private key:CryptoKey|null;
 constructor(private db:VaultDatabase,key:CryptoKey){this.key=key}
 lock(){this.key=null}
 private requireKey(){if(!this.key)throw Error('Хранилище заблокировано');return this.key}
 async put(id:string,data:ArrayBuffer){const key=this.requireKey();if(!id)throw Error('Пустой идентификатор');const envelope=await sealVault(key,'record:'+id,data);if(this.key!==key)throw Error('Хранилище заблокировано');await this.db.records.put({id,envelope})}
 async get(id:string){const key=this.requireKey();const row=await this.db.records.get(id);if(!row)return undefined;const data=await openVault(key,'record:'+id,row.envelope);if(this.key!==key)throw Error('Хранилище заблокировано');return data}
 async remove(id:string){this.requireKey();await this.db.records.delete(id)}
}
