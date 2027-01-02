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
export const player=()=>guest()?null:session?.user.id || null;
export function cachedPlayer(){
  try{
    const user=JSON.parse(localStorage.getItem(storageKey))?.user;
    return user && !user.is_anonymous ? user.id : null;
  }catch{return null;}
}
async function request(path,body,method="POST",authenticated=false,timeout=15000){
  if(!configured) throw Error("Cloud unavailable");
  const options={...headers,"Content-Type":"application/json"};
  if(authenticated) {
    if(!await resume()) throw Error("Sign in first");
    options.Authorization="Bearer "+session.access_token;
  }
  const payload=JSON.stringify(body);
  const keepalive=body?.op==="save" && document.hidden && new Blob([payload]).size<60000;
  const r=await fetch(url+path,{method,headers:options,body:payload,keepalive,
    signal:AbortSignal.timeout?.(timeout)});
  if(!r.ok) throw Error("Request failed");
  const text=await r.text();
  return text?JSON.parse(text):null;
}
export async function account(email,password,create){
  const api=auth();
  const {data,error}=email===undefined ? await api.signInAnonymously() :
    create ? await api.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname+"?confirm=email"}}) :
    await api.signInWithPassword({email,password});
  if(error) throw error;
  session=data.session;
}
export async function logout(){

  if(player()) await citySync({op:"offline",player:player()}).catch(()=>{});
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
export const citySync=body=>request("/rest/v1/rpc/blockhouse_city_sync",body,"POST",true,
  body.op==="save"?20000:6000);
function heartbeat(){
  if(!document.hidden && navigator.onLine && player())
    citySync({player:player(),op:"online"}).catch(()=>{});
}
export function startPresence(){
  heartbeat();
  setInterval(heartbeat,40000);
  document.addEventListener("visibilitychange",heartbeat);
  window.addEventListener("online",heartbeat);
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
export async function finishLogin(){
  const params=new URLSearchParams(location.search);
  const code=params.get("code");
  const failed=params.has("error") || new URLSearchParams(location.hash.slice(1)).has("error");
  if(!configured || (!code && !failed)) return;
  try{
    if(params.get("confirm")==="email"){
      history.replaceState(null,"",location.pathname);
      if(failed) return "Email link expired or invalid. Try creating your account again.";
      if(!localStorage.getItem(storageKey+"-code-verifier") || cachedPlayer())
        return "Open Settings → Account and sign in with your email.";
      const {data,error}=await auth().exchangeCodeForSession(code);
      if(error || !data.session) return "Open Settings → Account and sign in with your email.";
      session=data.session;
      return "Email confirmed. You’re signed in.";
    }
    const pending=sessionStorage.getItem(googlePending);
    if(!pending) return;
    sessionStorage.removeItem(googlePending);
    // Remove the single-use code before building invitations or opening the game.
    history.replaceState(null,"",location.pathname);
    if(failed) return "Google sign-in cancelled or unavailable. Your city is unchanged.";
    const {data,error}=await auth().exchangeCodeForSession(code);
    if(error || !data.session) throw Error("Sign-in failed");
    session=data.session;
    if(pending==="login") return "Signed in with Google.";
    if(session.user.id!==pending || !linkedGoogle()) return "Check your linked account in Settings.";
    return "Google linked. Your city and friend ID stay the same.";
  }catch{return "Sign-in failed. Try again from Settings → Account.";}
}
