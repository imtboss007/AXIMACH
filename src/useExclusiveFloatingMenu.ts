import { useEffect, useId, type Dispatch, type SetStateAction } from "react";

const OPEN_EVENT="aximach-floating-menu-open";
const CLOSE_ALL_EVENT="aximach-floating-menu-close-all";

export function closeAllFloatingMenus(){
  if(typeof window!=="undefined")window.dispatchEvent(new Event(CLOSE_ALL_EVENT));
}

/** Ensures only one portalled picker menu can sit above the active workspace. */
export function useExclusiveFloatingMenu(
  id:string,
  open:boolean,
  setOpen:Dispatch<SetStateAction<boolean>>
){
  const reactId=useId();
  const owner=id+":"+reactId.replace(/:/g,"");
  useEffect(()=>{
    if(typeof window==="undefined")return;
    const closeAll=()=>setOpen(false);
    const closeOther=(event:Event)=>{
      const detail=(event as CustomEvent<string>).detail;
      if(detail!==owner)setOpen(false);
    };
    window.addEventListener(CLOSE_ALL_EVENT,closeAll);
    window.addEventListener(OPEN_EVENT,closeOther);
    if(open)window.dispatchEvent(new CustomEvent(OPEN_EVENT,{detail:owner}));
    return ()=>{
      window.removeEventListener(CLOSE_ALL_EVENT,closeAll);
      window.removeEventListener(OPEN_EVENT,closeOther);
    };
  },[owner,open,setOpen]);
}
