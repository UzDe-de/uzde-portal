"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import FilterDropdown from "@/components/shared/FilterDropdown";
import styles from "@/app/places/PlacesEditorial.module.css";

type Category = "restaurant" | "hotel" | "shop" | "service" | "organization" | "other";
const categories: { id: Category; uz: string; de: string; icon: Category }[] = [
  { id: "restaurant", uz: "Restoran va kafe", de: "Restaurant & Café", icon: "restaurant" },
  { id: "hotel", uz: "Mehmonxonalar", de: "Hotels", icon: "hotel" },
  { id: "shop", uz: "Dökonlar", de: "Geschäfte", icon: "shop" },
  { id: "service", uz: "Xizmatlar", de: "Dienstleistungen", icon: "service" },
  { id: "organization", uz: "Taşkilotlar", de: "Organisationen", icon: "organization" },
  { id: "other", uz: "Boşqa", de: "Sonstige", icon: "other" },
];
function Icon({name, className=""}: {name:"search"|"pin"|"reset"|"chevron"|"grid";className?:string}) {
 const paths={search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,pin:<><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,reset:<><path d="M3 11a9 9 0 1 1 3 7"/><path d="M3 4v7h7"/></>,chevron:<path d="m6 9 6 6 6-6"/>,grid:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>};
 return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 shrink-0 ${className}`}>{paths[name]}</svg>;
}
function CategoryIcon({name}: {name: Category | "all"}) {
 const shapes = {
  all: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  restaurant: <><path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M20 21V3c-4 2-5 7-5 11h5"/></>,
  hotel: <><path d="M3 21V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v16M2 21h20M9 21v-5h6v5M7 7h2M15 7h2M7 11h2M15 11h2"/></>,
  shop: <><path d="M3 10h18l-2-6H5l-2 6ZM5 10v11h14V10M9 21v-7h6v7"/></>,
  service: <><path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-3 3-3-3 3-3Z"/></>,
  organization: <><path d="M4 21V5l8-3 8 3v16M2 21h20M9 21v-5h6v5M8 8h1M15 8h1M8 12h1M15 12h1"/></>,
  other: <><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></>,
 };
 return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">{shapes[name]}</svg>;
}
type CitySuggestion = { id: string; city: string; state: string; stateCode: string; postalCode: string | null };
export default function PlacesFilters({locale,q,category,location,locationId}:{locale:"uz"|"de";q:string;category:string;location:string;locationId:string}) {
 const router=useRouter();const [term,setTerm]=useState(q);const [cat,setCat]=useState(category);const [place,setPlace]=useState(location);const [selectedCityId,setSelectedCityId]=useState(locationId);const [locating,setLocating]=useState(false);const [message,setMessage]=useState("");const de=locale==="de";
 const [suggestions,setSuggestions]=useState<CitySuggestion[]>([]);
 const [suggestOpen,setSuggestOpen]=useState(false);
 const [activeSuggestion,setActiveSuggestion]=useState(-1);
 const suggestionRef=useRef<HTMLDivElement>(null);
 const initialized=useRef(false);
 useEffect(()=>{
  if(!suggestOpen || place.trim().length<2){return;}
  const controller=new AbortController();
  const timer=setTimeout(async()=>{
   try{const response=await fetch(`/api/places/city-suggestions?q=${encodeURIComponent(place.trim())}`,{signal:controller.signal});
    if(!response.ok)throw new Error('suggest');
    const result=await response.json() as {suggestions:CitySuggestion[]};
    setSuggestions(result.suggestions);setActiveSuggestion(-1);
   }catch{if(!controller.signal.aborted)setSuggestions([])}
  },180);
  return()=>{clearTimeout(timer);controller.abort()};
 },[place,suggestOpen]);
 const chooseCity=(item:CitySuggestion)=>{setPlace(`${item.city} (${item.state})`);setSelectedCityId(item.id);setSuggestOpen(false);setSuggestions([])};

 useEffect(()=>{
  if(!initialized.current){initialized.current=true;return;}
  const timer=setTimeout(()=>{
   const params=new URLSearchParams();
   if(term.trim())params.set("q",term.trim());
   if(cat)params.set("category",cat);
   if(place.trim())params.set("location",place.trim());if(selectedCityId)params.set("locationId",selectedCityId);
   router.replace(`/${locale}/places${params.size?`?${params.toString()}`:""}`,{scroll:false});
  },450);
  return()=>clearTimeout(timer);
 },[term,place,cat,selectedCityId,locale,router]);
 const locate=()=>{if(!navigator.geolocation){setMessage(de?"Standort ist nicht verfügbar.":"Joylaşuv xizmati mavjud emas.");return;}setLocating(true);setMessage("");navigator.geolocation.getCurrentPosition(async position=>{try{const params=new URLSearchParams({lat:String(position.coords.latitude),lon:String(position.coords.longitude)});const response=await fetch(`/api/places/nearest-city?${params}`);if(!response.ok)throw new Error("location");const data=await response.json() as {id?:string;city?:string;state?:string};if(!data.city || !data.id)throw new Error("city");setPlace(`${data.city} (${data.state??""})`);setSelectedCityId(data.id);setSuggestOpen(false);setMessage(de?`Standort: ${data.city}`:`Joylaşuv: ${data.city}`)}catch{setMessage(de?"Stadt konnte nicht bestimmt werden.":"Şaharni aniqlab bölmadi.")}finally{setLocating(false)}},()=>{setLocating(false);setMessage(de?"Standortfreigabe nicht erteilt.":"Joylaşuvga ruxsat berilmadi.")},{enableHighAccuracy:false,timeout:10000,maximumAge:300000})};
 const allLabel = de ? "Alle Kategorien" : "Barça yönalişlar";
 const searchLabel = de ? "Name oder Beschreibung" : "Nomi yoki tavsifi";
 const cityLabel = de ? "PLZ oder Stadt" : "PLZ yoki şahar";
 const options = [{ value: "", label: allLabel }, ...categories.map(c => ({ value: c.id, label: de ? c.de : c.uz }))];
 return (
  <section className={styles.filters} aria-label={de ? "Filter" : "Filtrlar"}>
   <form onSubmit={e=>e.preventDefault()}>
    <div className={styles.filterFields}>
     <div className={`${styles.field} ${styles.searchField}`}>
      <label htmlFor="places-search" className={styles.fieldLabel}>{de ? "Suche" : "Qidiruv"}</label>
      <div className={styles.control}>
       <Icon name="search" />
       <input id="places-search" aria-label={searchLabel} maxLength={100} value={term} onChange={e=>setTerm(e.target.value)} placeholder={de ? "Name oder Beschreibung suchen" : "Nomi yoki tavsifi böyiça qidiring"} />
      </div>
     </div>
     <div className={`${styles.field} ${styles.dropdown}`}>
      <span className={styles.fieldLabel} aria-hidden="true">{de ? "Kategorie" : "Yönaliş"}</span>
      <FilterDropdown id="places-category" label={allLabel} value={cat} options={options} onChange={setCat} compact variant="form" />
     </div>
     <div className={styles.field}>
      <label htmlFor="places-city" className={styles.fieldLabel}>{cityLabel}</label>
      <div className={styles.cityField} ref={suggestionRef}>
       <div className={styles.control}>
        <button type="button" onClick={locate} disabled={locating} aria-label={de ? "Standort ermitteln" : "Joylaşuvimni aniqlaş"} title={de ? "Meinen Standort verwenden" : "Joylaşuvimni aniqlaş"} className={styles.locate}><Icon name="pin" /></button>
        <input id="places-city" aria-label={cityLabel} maxLength={100} value={place}
         onChange={e=>{setPlace(e.target.value);setSelectedCityId("");setSuggestOpen(true)}}
         onFocus={()=>setSuggestOpen(true)}
         onBlur={()=>setTimeout(()=>setSuggestOpen(false),120)}
         onKeyDown={e=>{if(e.key==='Escape')setSuggestOpen(false);if(e.key==='ArrowDown'&&suggestions.length){e.preventDefault();setSuggestOpen(true);setActiveSuggestion(i=>(i+1)%suggestions.length)}if(e.key==='ArrowUp'&&suggestions.length){e.preventDefault();setSuggestOpen(true);setActiveSuggestion(i=>i<=0?suggestions.length-1:i-1)}if(e.key==='Enter'&&suggestOpen&&activeSuggestion>=0&&suggestions[activeSuggestion]){e.preventDefault();chooseCity(suggestions[activeSuggestion])}}}
         role="combobox" aria-autocomplete="list" aria-expanded={suggestOpen&&place.trim().length>=2&&suggestions.length>0}
         aria-controls={suggestOpen&&place.trim().length>=2&&suggestions.length>0 ? "places-city-options" : undefined}
         aria-activedescendant={suggestOpen&&place.trim().length>=2&&suggestions[activeSuggestion] ? `places-city-option-${suggestions[activeSuggestion].id}` : undefined}
         autoComplete="off" placeholder={de ? "PLZ oder Stadt eingeben" : "PLZ yoki şahar nomini kiriting"} />
       </div>
       {suggestOpen&&place.trim().length>=2&&suggestions.length>0&&(
        <div id="places-city-options" role="listbox" aria-label={cityLabel} className={styles.suggestions}>
         {suggestions.map((item,i)=>(
          <button id={`places-city-option-${item.id}`} key={item.id} role="option" aria-selected={i===activeSuggestion} type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>chooseCity(item)} className={styles.suggestion}>
           <span>{item.city} ({item.state})</span>{item.postalCode&&<span className="shrink-0 text-xs">{item.postalCode}</span>}
          </button>
         ))}
        </div>
       )}
      </div>
     </div>
    </div>
    {message&&<p role="status" className={styles.message}>{message}</p>}
    <div className={styles.categories}>
     <button type="button" onClick={()=>setCat("")} aria-pressed={!cat} className={styles.categoryButton}><CategoryIcon name="all"/>{de?"Alle":"Barçasi"}</button>
     {categories.map(c=>(
      <button key={c.id} type="button" onClick={()=>setCat(c.id)} aria-pressed={cat===c.id} className={styles.categoryButton}><CategoryIcon name={c.icon}/>{de?c.de:c.uz}</button>
     ))}
    </div>
   </form>
  </section>
 );
}
