import * as cloud from "./cloud.js";
import {load} from "./sim.js";
import {accountSlot,useSlot,reconcile,upload} from "./accountSave.js";

let slot,ready,busy,timer,reading=true,playing=false,stopped=false;
let message="Checking account…";
export function syncLabel(){return message;}
function status(text){
  message=text;
  const label=document.getElementById("saveStatus");
  if(label) label.textContent=text;
}
function schedule(){
  status("Saved on device · Sync pending");
  if(!timer) timer=setTimeout(()=>{timer=null;flush();},8000);
}
function choose(remote){
  const dialog=document.createElement("dialog");
  dialog.id="saveConflict";
  dialog.innerHTML="<b>Two cities found</b><p>Choose the city to continue on this account. This replaces the other version.</p>";
  dialog.oncancel=e=>e.preventDefault();
  return new Promise(resolve=>{
    for(const [name,city,local] of [["This device",slot.city,true],["Account",remote.city,false]]){
      const button=document.createElement("button");
      button.textContent=name+" · Day "+city.day+" · ₹"+Math.round(city.money).toLocaleString("en-IN");
      button.onclick=()=>{dialog.close();dialog.remove();resolve(local);};
      dialog.append(button);
    }
    document.body.append(dialog);
    dialog.showModal();
  });
}
async function check(remote){
  const result=reconcile(slot,remote);
  if(result!=="conflict") return;
  const local=await choose(remote);
  if(local) slot.write({base:remote.revision,pending:null});
  else{
    slot.write({raw:JSON.stringify(remote.city),base:remote.revision,pending:null,dirty:false});
    if(playing){
      stopped=true;
      location.reload();
    }
  }
}
async function sync(){
  if(navigator.onLine && !cloud.player()) await cloud.resume();
  if(!navigator.onLine || cloud.player()!==slot.player){
    status("Saved on device · Waiting for connection");
    return false;
  }
  if(reading || slot.pending){
    const remote=await cloud.citySync({player:slot.player,op:"load",base:slot.base});
    if(playing && !slot.dirty && remote.revision!==slot.base){
      // A different device changed the account while this city was offline.
      // Compare with the live city at its next local save.
      return false;
    }
    await check(remote);
    reading=false;
  }
  if(slot.dirty && !stopped){
    const conflict=await upload(slot,cloud.citySync);
    if(conflict) await check(conflict);
  }
  if(slot.dirty){schedule();return false;}
  status(slot.raw==="null"?"Automatic saves on":"Saved to your account");
  return true;
}
export function flush(){
  if(!slot || stopped) return Promise.resolve(true);
  if(!busy) busy=sync().catch(()=>{
    status("Account sync paused · Saved on device");
    return false;
  }).finally(()=>{busy=null;});
  return busy;
}
export function startSync(visiting){
  ready=(async()=>{
    if(!cloud.configured) return;
    const cached=cloud.cachedPlayer();
    if(!cached && !cloud.player()) return;
    if(navigator.onLine) await cloud.resume().catch(()=>false);
    cloud.startPresence();
    if(visiting) return;
    const id=cloud.player() || cached;
    if(!id) return;
    slot=accountSlot(localStorage,id,load);
    useSlot(slot,schedule);
    window.addEventListener("online",flush);
    window.addEventListener("storage",event=>{
      // A different sign-in in a sibling tab must not keep the old city open.
      if(event.key==="blockhouse-auth-v1" && cloud.cachedPlayer()!==id){
        stopped=true;
        location.reload();
      }
    });
    setInterval(()=>{if(slot.dirty && !document.hidden) flush();},45000);
    await flush();
  })();
  ready.catch(()=>status("Device storage unavailable"));
  return ready;
}
export async function beforePlay(){
  await ready;
  if(slot && reading && slot.raw==="null"){
    // Never create a blank replacement if this device has no local copy.
    await flush();
    if(reading) throw Error("Connect to download your account city first.");
  }
  playing=true;
}
export function syncReady(){return ready;}
export const canSave=()=>!stopped;
export function pauseSaves(){stopped=true;}
