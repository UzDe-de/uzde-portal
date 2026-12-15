"use client";
import {useState,type ReactNode} from "react";
export function BotActionForm({action,de,children,className}:{action:(data:FormData)=>Promise<void>;de:boolean;children:ReactNode;className?:string}){
 const [status,setStatus]=useState<"idle"|"pending"|"saved"|"error">("idle");
 return <form className={className} action={async data=>{setStatus("pending");try{await action(data);setStatus("saved");}catch{setStatus("error");}}}><fieldset disabled={status==="pending"} className="space-y-3">{children}</fieldset><p role="status" aria-live="polite" className={status==="error"?"text-red-600":"text-emerald-700 dark:text-emerald-400"}>{status==="pending"?(de?"Wird gespeichert…":"Saqlanmoqda…"):status==="saved"?(de?"Gespeichert.":"Özgartirişlar saqlandi."):status==="error"?(de?"Speichern fehlgeschlagen.":"Saqlab bölmadi."):""}</p></form>;
}
