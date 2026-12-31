// Browser receives only the Supabase publishable key. Access is enforced by RLS.
const url=import.meta.env?.VITE_SUPABASE_URL;
const key=import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configured=!!(url && key);
let session;
export const signedIn=()=>!!session;
async function request(path,body,method=body?"POST":"GET",auth=false){
  if(!configured) throw Error("Cloud unavailable");
  const headers={apikey:key,"Content-Type":"application/json"};
  if(auth) {
    if(!session) throw Error("Sign in first");
    headers.Authorization="Bearer "+session.access_token;
  }
  const r=await fetch(url+path,{method,headers,body:body?JSON.stringify(body):undefined});
  if(!r.ok){
    if(r.status===401) {session=null;sharing=false;}
    throw Error("Request failed");
  }
  const text=await r.text();
  return text?JSON.parse(text):null;
}
export async function account(email,password,create){
  const data=await request("/auth/v1/"+(create?"signup":"token?grant_type=password"),{email,password});
  if(data.access_token) session=data;
}
export function logout(){if(visibleOnline()) presence(false).catch(()=>{});session=null;sharing=false;}
export const codePattern=/^BH-[0-9A-F]{16}$/;
export async function publishedCity(code){
  if(!codePattern.test(code)) throw Error("Invalid ID");
  return request("/rest/v1/rpc/visit_blockhouse",{friend_code:code});
}
const rpc=(name,body={})=>request("/rest/v1/rpc/"+name,body,"POST",true);
export const publish=token=>rpc("publish_blockhouse",{snapshot:token});
export const backup=state=>rpc("backup_blockhouse",{city:state});
export const restore=()=>rpc("restore_blockhouse");

export async function friendStatus(codes){
  if(!codes.length) return [];
  return request("/rest/v1/rpc/blockhouse_friends",{codes:codes.slice(0,50)});
}
let sharing=false;
export const visibleOnline=()=>sharing && signedIn();
export async function presence(enabled){
  sharing=enabled;
  try{await rpc("blockhouse_presence",{active:enabled});}
  catch(error){sharing=false;throw error;}
}
function heartbeat(){
  if(!document.hidden && navigator.onLine && visibleOnline())
    rpc("blockhouse_presence",{active:true}).catch(()=>{});
}
if(configured && typeof window!=="undefined"){
  setInterval(heartbeat,40000);
  document.addEventListener("visibilitychange",heartbeat);
  window.addEventListener("online",heartbeat);
  window.addEventListener("pagehide",()=>{
    if(visibleOnline()) presence(false).catch(()=>{});
  });
}
