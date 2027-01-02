// A separate local slot per authenticated user keeps offline progress and
// pending writes together. The guest save stays on the device.
export const guestKey="blockhouse-v4";
const ownerKey="blockhouse-first-owner";
export function slotKey(player){return guestKey+":"+player;}
let slot,notify;
export function useSlot(next,onSave){
  slot=next;
  notify=onSave;
}
export function localCity(){
  return slot?.city;
}
export function usingSlot(){return !!slot;}
export function storeCity(city){
  const raw=JSON.stringify(city);
  if(!slot) localStorage.setItem(guestKey,raw);
  else if(raw!==slot.raw){
    slot.write({raw,dirty:true});
    notify();
  }
}

export function accountSlot(storage,player,legacy){
  const key=slotKey(player);
  const previous=storage.getItem(key);
  const saved=previous?JSON.parse(previous):null;
  const first=storage.getItem(ownerKey);
  // Only the first account on this device can import the old shared slot.
  const old=!saved && (!first || first===player) ? legacy() : null;
  if(!first) storage.setItem(ownerKey,player);
  return {
    player,key,
    raw:JSON.stringify(saved?.city ?? old ?? null),
    dirty:saved?.dirty ?? !!old,
    base:saved?.base ?? null,
    pending:saved?.pending ?? null,
    get city(){return JSON.parse(this.raw);},
    write(changes){
      const {base=this.base,dirty=this.dirty,pending=this.pending,raw=this.raw}=changes;
      const meta=JSON.stringify({base,dirty,pending});
      storage.setItem(key,meta.slice(0,-1)+',"city":'+raw+'}');
      Object.assign(this,changes);
    }
  };
}

// A retry may find our previous write already committed even if its
// response was lost. Keep edits made while that write was in flight.
export function reconcile(slot,remote){
  if(!remote || !Object.hasOwn(remote,"revision")) throw Error("Invalid save response");
  if(remote.revision===slot.base) return "same";
  if(slot.pending && remote.revision===slot.pending){
    slot.write({base:remote.revision,pending:null});
    return "same";
  }
  if(!Array.isArray(remote.city?.objects) || !Number.isFinite(remote.city.day) ||
      !Number.isFinite(remote.city.money)) throw Error("Invalid account city");
  if(slot.dirty) return "conflict";
  slot.write({raw:JSON.stringify(remote.city),dirty:false,pending:null,base:remote.revision});
  return "downloaded";
}

export async function upload(slot,send){
  const raw=slot.raw,revision=crypto.randomUUID();
  slot.write({pending:revision});
  const response=await send({player:slot.player,op:"save",base:slot.base,revision,city:JSON.parse(raw)});
  if(response?.revision!==revision) return response;
  slot.write({base:revision,pending:null,dirty:slot.raw!==raw});
  return null;
}
