import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { db, type FamilyRecord, type FamilyDocument } from './database';
import PhotoCrop from './PhotoCrop';
import { age, validBirthday } from './familyDates';
type Kind = FamilyRecord['kind'];
const tabs: {id:Kind;label:string}[]=[{id:'person',label:'Семья'},{id:'contact',label:'Другие близкие'},{id:'pet',label:'Питомцы'}];
type Field = 'name'|'relation'|'birthday'|'birthYear'|'clothing'|'shoes'|'jewelry'|'preferences'|'notes'|'species'|'breed'|'sex'|'food';
const fields: Record<Kind, [Field,string][]> = {
 person:[['relation','Кем приходится'],['clothing','Размер одежды'],['shoes','Размер обуви'],['jewelry','Размер украшений'],['preferences','Предпочтения и интересы']],
 contact:[['relation','Кем приходится']],
 pet:[['species','Вид'],['breed','Порода'],['sex','Пол'],['food','Питание']]
};
export default function Family(){
 const [kind,setKind]=useState<Kind>('person');
 const [documents,setDocuments]=useState<FamilyDocument[]>([]);
 const [records,setRecords]=useState<FamilyRecord[]>([]);
 const [draft,setDraft]=useState<FamilyRecord|null>(null);
 const [error,setError]=useState('');
 const [photoFile,setPhotoFile]=useState<File|string|null>(null);
 const [busy,setBusy]=useState(false);
 const [ready,setReady]=useState(false);
 useEffect(()=>{let live=true;Promise.all([db.people.toArray(),db.documents.toArray()]).then(([v,d])=>{if(live){setDocuments(d);setRecords(v);setReady(true)}}).catch(()=>{if(live)setError('Не удалось открыть базу данных')});return()=>{live=false}},[]);
 function start(){const now=new Date().toISOString();setDraft({id:crypto.randomUUID(),kind,name:'',createdAt:now,updatedAt:now});setError('')}
 function field(key:Field,value:string){setDraft(p=>p?{...p,[key]:value}:p)}
 async function save(e:React.FormEvent){e.preventDefault();if(!draft||busy||photoFile)return;const name=draft.name.trim();if(!name)return;
 if((draft.importantDates||[]).some(v=>!v.title.trim()||!v.date||!validBirthday(v.date.slice(8,10)+'.'+v.date.slice(5,7),'')||!/^\d{4}-\d{2}-\d{2}$/.test(v.date))){setError('Заполните название и дату каждого памятного события.');return}
 if(!validBirthday(draft.birthday||'',draft.birthYear||'')){setError('Проверьте дату рождения: день и месяц в формате ДД.ММ, год — четырьмя цифрами.');return}
 setBusy(true);try{const item={...draft,name,updatedAt:new Date().toISOString()};await db.people.put(item);setRecords(p=>[...p.filter(x=>x.id!==item.id),item]);setDraft(null);setError('')}catch{setError('Не удалось сохранить карточку')}finally{setBusy(false)}}
 async function remove(item:FamilyRecord){if(busy||!window.confirm('Удалить карточку «'+item.name+'»? Это действие нельзя отменить.'))return;setBusy(true);try{await db.people.delete(item.id);setRecords(p=>p.filter(x=>x.id!==item.id));setError('')}catch{setError('Не удалось удалить карточку')}finally{setBusy(false)}}
 const visible=records.filter(p=>p.kind===kind).sort((a,b)=>a.name.localeCompare(b.name,'ru'));
 return <section className="panel family-panel">
 <div className="family-tabs" role="group" aria-label="Тип карточек">{tabs.map(t=><button key={t.id} disabled={busy} aria-pressed={kind===t.id} onClick={()=>{setKind(t.id);setDraft(null);setPhotoFile(null);setError('')}}>{t.label}</button>)}</div>
 {error&&<p className="error" role="alert">{error}</p>}
 {draft?<form onSubmit={save} className="family-form"><h2>{records.some(p=>p.id===draft.id)?'Редактирование':'Новая карточка'}</h2>
 <div className="photo-controls">{draft.photo&&<img className="family-photo" src={draft.photo} alt="Фото карточки"/>}<label>Фотография<input type="file" accept="image/*" onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file){if(file.size>15*1024*1024){setError("Фото должно быть не больше 15 МБ");return}setError("");setPhotoFile(file)}}}/></label>{draft.photo&&!photoFile&&<button type="button" className="secondary" onClick={()=>setPhotoFile(draft.photo!)}>Кадрировать фото</button>}{draft.photo&&<button type="button" className="secondary" onClick={()=>{setPhotoFile(null);setDraft(p=>p?{...p,photo:undefined}:p)}}>Удалить фото</button>}</div>{photoFile&&<PhotoCrop key={typeof photoFile==="string"?photoFile:photoFile.name+photoFile.lastModified} file={photoFile} onSave={photo=>{setDraft(p=>p?{...p,photo}:p);setPhotoFile(null)}} onCancel={()=>setPhotoFile(null)}/>}
 <label>Цвет в календаре<input type="color" value={draft.color||"#812a45"} onChange={e=>setDraft(p=>p?{...p,color:e.target.value}:p)}/></label><label>Имя<input required maxLength={100} value={draft.name} onChange={e=>field('name',e.target.value)}/></label>
 <div className="family-fields"><label>День рождения<input placeholder="ДД.ММ" maxLength={5} value={draft.birthday||''} onChange={e=>field('birthday',e.target.value)}/></label><label>Год рождения (необязательно)<input inputMode="numeric" placeholder="ГГГГ" maxLength={4} value={draft.birthYear||''} onChange={e=>field('birthYear',e.target.value)}/></label>
 {fields[kind].map(([key,label])=><label key={key}>{label}<input value={draft[key]||''} onChange={e=>field(key,e.target.value)}/></label>)}</div>
 {kind==="person"&&<div className="important-dates"><h3>Памятные даты</h3>{(draft.importantDates||[]).map((v,i)=><div className="date-edit" key={v.id}><label>Название<input value={v.title} onChange={e=>setDraft(p=>p?{...p,importantDates:p.importantDates?.map((a,j)=>j===i?{...a,title:e.target.value}:a)}:p)}/></label><label>Дата<input type="date" value={v.date} onChange={e=>setDraft(p=>p?{...p,importantDates:p.importantDates?.map((a,j)=>j===i?{...a,date:e.target.value}:a)}:p)}/></label><label className="annual"><input type="checkbox" checked={v.annual} onChange={e=>setDraft(p=>p?{...p,importantDates:p.importantDates?.map((a,j)=>j===i?{...a,annual:e.target.checked}:a)}:p)}/> Ежегодно</label><button type="button" className="icon-button" aria-label="Удалить памятную дату" onClick={()=>setDraft(p=>p?{...p,importantDates:p.importantDates?.filter(a=>a.id!==v.id)}:p)}><Trash2 size={17}/></button></div>)}<button type="button" className="secondary" onClick={()=>setDraft(p=>p?{...p,importantDates:[...(p.importantDates||[]),{id:crypto.randomUUID(),title:"",date:"",annual:true}]}:p)}>Добавить дату</button></div>}
 <label>Заметки<textarea rows={3} value={draft.notes||''} onChange={e=>field('notes',e.target.value)}/></label>
 <div className="family-actions"><button className="primary" disabled={busy||!!photoFile} type="submit">Сохранить</button><button className="secondary" disabled={busy} type="button" onClick={()=>{setDraft(null);setPhotoFile(null);setError('')}}>Отмена</button></div></form>:<>
 <div className="family-toolbar"><h2>{tabs.find(t=>t.id===kind)?.label}</h2><button className="primary" disabled={!ready||busy} onClick={start}><Plus size={17}/> Добавить</button></div>
 {!ready?<p className="muted">Загрузка…</p>:visible.length===0?<p className="muted">Пока нет карточек.</p>:visible.map(p=>{const years=age(p.birthday||'',p.birthYear||'');return <article className="family-card" key={p.id}><div className="family-card-top">{p.photo?<img className="family-photo small" src={p.photo} alt=""/>:<span className="avatar">{p.name[0].toUpperCase()}</span>}<div className="family-card-name"><strong>{p.name}</strong><small>{[p.relation||p.species,p.birthday,years===null?'':years+' лет'].filter(Boolean).join(' · ')}</small></div><button className="icon-button" aria-label={'Редактировать '+p.name} disabled={busy} onClick={()=>{setDraft({...p});setError('')}}><Pencil size={17}/></button><button className="icon-button" aria-label={'Удалить '+p.name} disabled={busy} onClick={()=>void remove(p)}><Trash2 size={17}/></button></div>{fields[kind].filter(([k])=>k!=='relation'&&k!=='species'&&p[k]).map(([k,l])=><div className="family-detail" key={k}><span>{l}</span><span>{p[k]}</span></div>)}{p.importantDates?.map(v=><div className="family-detail" key={v.id}><span>{v.title}</span><span>{v.date.split("-").reverse().join(".")}{v.annual?" · ежегодно":""}</span></div>)}{p.notes&&<p className="family-note">{p.notes}</p>}{documents.some(d=>!d.archived&&d.owners.includes(p.id))&&<details><summary>Документы</summary>{documents.filter(d=>!d.archived&&d.owners.includes(p.id)).map(d=><div className="family-detail" key={d.id}><span>{d.name}</span><span>{d.indefinite?'Бессрочный':d.expiry?.split('-').reverse().join('.')||'Срок не указан'}</span></div>)}</details>}</article>})}</>}
 </section>
}
