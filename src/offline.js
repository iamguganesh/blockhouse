let ready=false, installing=false;
export function connection(){
  const el=document.getElementById("connection");
  if(el) el.textContent=(navigator.onLine?"Connected":"Offline")+" · "+
    (ready?"Ready for offline play":installing?"Preparing offline play…":"Offline startup unavailable");
}
if(import.meta.env.PROD && "serviceWorker" in navigator){
  installing=true;
  navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"})
    .then(()=>navigator.serviceWorker.ready)
    .then(()=>{ready=true;})
    .catch(()=>{ready=!!navigator.serviceWorker.controller;})
    .finally(()=>{installing=false;connection();});
}
for(const event of ["online","offline"]) window.addEventListener(event,connection);
