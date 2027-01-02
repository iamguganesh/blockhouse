import {AuthClient} from "@supabase/auth-js";
// Browser receives only the Supabase publishable key. Access is enforced by RLS.
const url=import.meta.env?.VITE_SUPABASE_URL;
const key=import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY;
export const configured=!!(url && key);
let client,session;
const headers={apikey:key};
const storageKey="blockhouse-auth-v1";
function auth(){
  if(!client){
    client=new AuthClient({url:url+"/auth/v1",headers,storageKey,
      flowType:"pkce",persistSession:true,autoRefreshToken:true,detectSessionInUrl:false});
    client.onAuthStateChange((event,next)=>{
      session=next;
      if(!next) sharing=false;
    });
  }
  return client;
}
export async function resume(){
  session=(await auth().getSession()).data.session;
  return !!session;
}
export const guest=()=>!!session?.user.is_anonymous;
export const signedIn=()=>!!session;
async function request(path,body,method="POST",authenticated=false){
  if(!configured) throw Error("Cloud unavailable");
  const options={...headers,"Content-Type":"application/json"};
  if(authenticated) {
    if(!await resume()) throw Error("Sign in first");
    options.Authorization="Bearer "+session.access_token;
  }
  const r=await fetch(url+path,{method,headers:options,body:JSON.stringify(body)});
  if(!r.ok) throw Error("Request failed");
  const text=await r.text();
  return text?JSON.parse(text):null;
}
export async function account(email,password,create){
  const api=auth();
  const {data,error}=email===undefined ? await api.signInAnonymously() :
    create ? await api.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}}) :
    await api.signInWithPassword({email,password});
  if(error) throw error;
  session=data.session;
}
export async function logout(){
  if(matching()) await setMatching(false);
  if(visibleOnline()) await presence(false);
  const {error}=await auth().signOut({scope:"local"});
  if(error) throw error;
  session=null;
}
export const codePattern=/^BH-[0-9A-F]{16}$/;
export async function publishedCity(code){
  if(!codePattern.test(code)) throw Error("Invalid ID");
  return request("/rest/v1/rpc/visit_blockhouse",{friend_code:code});
}
const rpc=(name,body={})=>request("/rest/v1/rpc/"+name,body,"POST",true);
export const friendAction=(op,target=null,request_id=null)=>rpc("blockhouse_friend_action",{op,target,request_id});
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
  try{
    await rpc("blockhouse_presence",{active:enabled});
    if(enabled) sessionStorage.setItem("bh-visible",session.user.id);
    else sessionStorage.removeItem("bh-visible");
  }
  catch(error){sharing=false;throw error;}
}
let matchUser;
export const matching=()=>!!session && matchUser===session.user.id;
export async function setMatching(on){
  const id=session.user.id;
  await friendAction(on?"join_pool":"leave_pool");
  matchUser=on?id:undefined;
}
function heartbeat(){
  if(!document.hidden && navigator.onLine && matching())
    friendAction("join_pool").catch(()=>{});
  if(!document.hidden && navigator.onLine && visibleOnline())
    rpc("blockhouse_presence",{active:true}).catch(()=>{});
}
if(configured && typeof window!=="undefined"){
  setInterval(heartbeat,40000);
  document.addEventListener("visibilitychange",heartbeat);
  window.addEventListener("online",heartbeat);
  // Keep presence opt-in for this tab across read-only visits.
  try{
    if(sessionStorage.getItem("bh-visible") && localStorage.getItem(storageKey)){
      resume().then(()=>{
        sharing=!!session && session.user.id===sessionStorage.getItem("bh-visible");
        heartbeat();
      }).catch(()=>{});
    }
  }catch{}
}

const googlePending="blockhouse-google-return";
export async function setPassword(password){
  const {error}=await auth().updateUser({password});
  if(error) throw error;
}
export const linkedGoogle=()=>session?.user.identities?.some(i=>i.provider==="google");
export async function googleAvailable(){
  if(!configured || !navigator.onLine) return false;
  try{
    const r=await fetch(url+"/auth/v1/settings",{headers,cache:"no-store"});
    return r.ok && (await r.json()).external?.google===true;
  }catch{return false;}
}
export async function beginGoogle(link){
  const api=auth();
  if(await resume()!==link) throw Error("Account changed");
  const options={redirectTo:location.origin+location.pathname,skipBrowserRedirect:true};
  const credentials={provider:"google",options};
  const {data,error}=await (link?api.linkIdentity(credentials):api.signInWithOAuth(credentials));
  if(error) throw error;
  if(!data.url) throw Error("Missing Google redirect");
  sessionStorage.setItem(googlePending,link?session.user.id:"login");
  location.assign(data.url);
}
export async function finishGoogle(){
  const params=new URLSearchParams(location.search);
  const code=params.get("code");
  const failed=params.has("error") || new URLSearchParams(location.hash.slice(1)).has("error");
  if(!configured || (!code && !failed)) return;
  try{
    const pending=sessionStorage.getItem(googlePending);
    if(!pending) return;
    sessionStorage.removeItem(googlePending);
    // Remove the single-use code before building invitations or opening the game.
    history.replaceState(null,"",location.pathname);
    if(failed) return "Google sign-in cancelled or unavailable. Your city is unchanged.";
    const {data,error}=await auth().exchangeCodeForSession(code);
    if(error || !data.session) throw Error("Sign-in failed");
    session=data.session;
    if(pending==="login") return "Signed in with Google. Your local city is still open.";
    if(session.user.id!==pending || !linkedGoogle()) return "Check your linked account in Friends.";
    return "Google linked. Your city and friend ID stay the same.";
  }catch{return "Google sign-in failed. Try again from City account.";}
}
