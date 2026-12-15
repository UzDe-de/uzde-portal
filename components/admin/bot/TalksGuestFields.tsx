"use client";
import {useRef,useState} from "react";
type Guest = {name:string;profile:string};
export function TalksGuestFields({de,field,initial}:{de:boolean;field:string;initial:Guest[]}) {
  const next=useRef(initial.length);
  const [rows,setRows]=useState(()=>initial.map((guest,id)=>({...guest,profile:guest.profile?`/specialists/${guest.profile}`:"",id})));
  return <div className="space-y-2"><p className="font-medium">{de?"Gäste (optional)":"Mehmonlar (ixtiyoriy)"}</p>{rows.map((row,index)=><div key={row.id} className="space-y-2 rounded-lg border border-current/15 p-3"><label className="block">{de?"Name":"Mehmon ismi"} {index+1}<input name="guest_name" maxLength={120} value={row.name} onChange={e=>setRows(old=>old.map(r=>r.id===row.id?{...r,name:e.target.value}:r))} className={field}/></label><label className="block">{de?"Profil-Link (optional)":"Profil havolasi (ixtiyoriy)"}<input name="guest_profile" maxLength={250} value={row.profile} onChange={e=>setRows(old=>old.map(r=>r.id===row.id?{...r,profile:e.target.value}:r))} className={field}/></label><button type="button" className="rounded border px-3 py-2 text-sm" onClick={()=>setRows(old=>old.filter(r=>r.id!==row.id))}>{de?"Entfernen":"Olib taşlaş"}</button></div>)}<button type="button" disabled={rows.length>=100} className="rounded border px-3 py-2 text-sm" onClick={()=>{const id=next.current++;setRows(old=>[...old,{id,name:"",profile:""}]);}}>{de?"+ Gast hinzufügen":"+ Mehmon qoşiş"}</button></div>;
}
