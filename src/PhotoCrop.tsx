import { useEffect, useRef, useState } from 'react';
export default function PhotoCrop({file,onSave,onCancel}:{file:File|string;onSave:(photo:string)=>void;onCancel:()=>void}){
 const canvas=useRef<HTMLCanvasElement>(null);const [ready,setReady]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{
 const el=canvas.current!;const ctx=el.getContext('2d');if(!ctx){setError('Не удалось открыть редактор');return}
 const source=new Image();let scale=1,cx=.5,cy=.5,loaded=false,live=true;
 const url=typeof file==='string'?file:URL.createObjectURL(file);
 const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
 const pointers=new Map<number,[number,number]>();
 function draw(){if(!loaded||!ctx)return;const side=Math.min(source.naturalWidth,source.naturalHeight)/scale;ctx.fillStyle='#fff';ctx.fillRect(0,0,800,800);ctx.drawImage(source,(source.naturalWidth-side)*cx,(source.naturalHeight-side)*cy,side,side,0,0,800,800)}
 function move(dx:number,dy:number){const side=Math.min(source.naturalWidth,source.naturalHeight)/scale;const factor=side/Math.max(1,el.getBoundingClientRect().width);cx=clamp(cx-dx*factor/Math.max(1,source.naturalWidth-side),0,1);cy=clamp(cy-dy*factor/Math.max(1,source.naturalHeight-side),0,1)}
 function down(e:PointerEvent){if(!loaded)return;el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])}
 function motion(e:PointerEvent){const old=pointers.get(e.pointerId);if(!loaded||!old)return;const other=[...pointers].find(([id])=>id!==e.pointerId)?.[1];if(other){const before=Math.hypot(old[0]-other[0],old[1]-other[1]);if(before>0)scale=clamp(scale*Math.hypot(e.clientX-other[0],e.clientY-other[1])/before,1,3)}move((e.clientX-old[0])/(other?2:1),(e.clientY-old[1])/(other?2:1));pointers.set(e.pointerId,[e.clientX,e.clientY]);draw()}
 function up(e:PointerEvent){pointers.delete(e.pointerId)}
 function wheel(e:WheelEvent){if(!loaded)return;e.preventDefault();scale=clamp(scale*Math.exp(-e.deltaY*.002),1,3);draw()}
 source.onload=()=>{if(!live)return;loaded=true;draw();setReady(true)};source.onerror=()=>{if(live)setError('Не удалось открыть фото')};source.src=url;
 el.addEventListener('pointerdown',down);el.addEventListener('pointermove',motion);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);el.addEventListener('wheel',wheel,{passive:false});
 return()=>{live=false;if(typeof file!=='string')URL.revokeObjectURL(url);el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',motion);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);el.removeEventListener('lostpointercapture',up);el.removeEventListener('wheel',wheel)}
 },[file]);
 return <div className="crop-box"><h3>Кадрирование</h3><canvas ref={canvas} width={800} height={800} aria-label="Предпросмотр квадратного фото"/><p className="muted">Перемещайте фото пальцем или мышью, масштабируйте двумя пальцами или колёсиком мыши.</p>{error&&<p role="alert">{error}</p>}<div className="crop-actions"><button type="button" className="secondary" onClick={onCancel}>Отмена</button><button type="button" className="primary" disabled={!ready||!!error} onClick={()=>{try{onSave(canvas.current!.toDataURL('image/jpeg',.75))}catch{setError('Не удалось сохранить фото')}}}>Готово</button></div></div>
}
