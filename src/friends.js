import {roster} from "./roster.js";
import {encodeVisit,decodeVisit} from "./visits.js";
import {save,normalize} from "./sim.js";
import * as cloud from "./cloud.js";

const base=()=>location.href.split("#")[0];
function input(type,placeholder){
  const el=document.createElement("input");
  el.className="invite";
  el.type=type;
  el.placeholder=placeholder;
  el.setAttribute("aria-label",placeholder);
  const panel=document.getElementById("panel");
  panel.insertBefore(el,panel.lastElementChild);
  return el;
}
function visit(token){
  location.hash="visit="+token;
}
function download(token){
  const a=document.createElement("a");
  a.download="Blockhouse.city";
  a.href=URL.createObjectURL(new Blob([token],{type:"text/plain"}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
export function friendsMenu(state,panel,close,note,section){
  const back=section==="account"?close:()=>friendsMenu(state,panel,close,note);
  const done=["Done",close];
  function city(){
    const current=typeof state==="function"?state():state;
    if(!current) note("Play and save your city first.");
    return current;
  }
  const run=fn=>async()=>{
    try{await fn();}
    catch(e){if(e.name!=="AbortError") note("Could not finish. Check the invitation or connection.");}
  };
  function invite(link,token){
    panel("<b>Share snapshot</b><small>Anyone with this link can explore this snapshot. Share a new one after changes.</small>"+
      (token && link.length>2000?"<small>Long link. Send the city file if your chat cuts it short.</small>":""),[
      ["Copy link",async()=>{
        try{await navigator.clipboard.writeText(link);note("Link copied");}
        catch{field.select();note("Copy the selected link");}
      }],
      ...(navigator.share?[["Share",run(()=>navigator.share({title:"Visit my city",url:link}))]]:[]),
      ...(token?[["City file",()=>download(token)]]:[]),
      ["Preview",()=>location.assign(link)],["Back",back],done
    ]);
    const field=input("text","Invitation link");
    field.readOnly=true;
    field.value=link;
    field.onclick=()=>field.select();
  }
  function join(){
    panel("<b>Visit a city</b><small>Paste an invitation link"+(cloud.configured?" or friend ID":"")+" or open a .city file. Visits are read-only.</small>",[
      ["Visit",run(async()=>{
        const value=field.value.trim();
        if(cloud.configured && cloud.codePattern.test(value.toUpperCase())){
          location.hash="friend="+value.toUpperCase();
          return;
        }
        const hash=new URL(value).hash;
        if(cloud.configured && hash.startsWith("#friend=") && cloud.codePattern.test(hash.slice(8))){
          location.hash=hash;return;
        }
        if(!hash.startsWith("#visit=")) throw Error();
        await decodeVisit(hash.slice(7));
        visit(hash.slice(7));
      })],
      ["Open file",()=>{
        const file=document.createElement("input");
        file.type="file"; file.accept=".city,text/plain";
        file.onchange=run(async()=>{
          const f=file.files[0];
          if(!f || f.size>1500000) throw Error();
          const token=(await f.text()).trim();
          await decodeVisit(token);
          visit(token);
        });
        file.click();
      }],["Back",back],done
    ]);
    const field=input("text",cloud.configured?"Link or BH-ID":"Invitation link");
  }
  function googleOption(link){
    const row=document.getElementById("panel").lastElementChild;
    if(link && cloud.linkedGoogle()) return;
    cloud.googleAvailable().then(enabled=>{
      if(!enabled || !row.isConnected) return;
      const button=document.createElement("button");
      button.textContent=link?"Link Google account":"Sign in with Google";
      button.onclick=async()=>{
        if(typeof state!=="function" && !save(state)) return note("Save failed. Free up space before signing in.");
        button.disabled=true;
        try{await cloud.beginGoogle(link);}
        catch(e){
          button.disabled=false;
          note(e.code==="manual_linking_disabled" ? "Google linking needs manual linking enabled in Supabase." :
            "Could not connect Google. Reopen City account and try again.");
        }
      };
      row.prepend(button);
    });
  }
  function account(){
    let busy=false;
    const login=create=>async()=>{
      if(busy) return;
      busy=true;
      try{
        if(create==="guest") await cloud.account();
        else {
          if(!email.value.trim() || !password.value) return note("Enter an email and password");
          await cloud.account(email.value.trim(),password.value,create);
        }
      if(!cloud.signedIn()) note("Confirm your email, then sign in.");
        else cloudMenu();
      }catch(e){
        note(e.code==="anonymous_provider_disabled" ? "Guest access is not enabled yet. Invitation links still work." :
          e.code==="email_address_not_authorized" ? "This email cannot receive confirmation. Try guest access." :
          e.code==="over_email_send_rate_limit" ? "Email limit reached. Try again later." :
          e.code==="email_not_confirmed" ? "Confirm your email before signing in." :
          e.code==="invalid_credentials" ? "Check your email and password." : "Could not sign in. Check your connection and try again.");
      }finally{busy=false;}
    };
    panel("<b>City account</b><small>Guest access stays on this browser. Clearing site data loses that account. Email signup requires a confirmation email.</small>",[
      ["Play as guest",login("guest")],["Sign in",login(false)],["Create account",login(true)],["Back",back]
    ]);
    googleOption(false);
    const email=input("email","Email"),password=input("password","Password");
  }
  function passwordMenu(){
    panel("<b>Set a Blockhouse password</b><small>Use your Google email and this separate password for the same city account. Choose a unique password of at least 10 characters.</small>",[
      ["Save password",async()=>{
        if(field.value.length<10 || field.value!==confirm.value) return note("Check password length and matching entries");
        try{
          await cloud.setPassword(field.value);
          cloudMenu();
          note("Password saved · Your Friend ID stays the same");
        }catch(e){
          note(e.code==="reauthentication_needed"?"Sign in again with Google first":"Password could not be saved. Try a different password or sign in again.");
        }
      }],["Back",cloudMenu]
    ]);
    const field=input("password","New Blockhouse password"),confirm=input("password","Repeat password");
    field.autocomplete=confirm.autocomplete="new-password";
  }
  function cloudMenu(){
    if(!cloud.signedIn()) return account();
    panel("<b>"+(cloud.guest()?"Guest account":cloud.linkedGoogle()?"Google linked":"City account")+"</b><small>Back up your full save privately, or publish a read-only city for anyone with your ID. Publishing updates the same ID. Online status is optional and visible to anyone with your ID.</small>",[
      ...(cloud.linkedGoogle() && !cloud.guest() ? [["Set email password",passwordMenu]] : []),
      ["Publish city",run(async()=>{
        const town=city();
        if(!town) return;
        const code=await cloud.publish(await encodeVisit(town));
        invite(base()+"#friend="+code);
        document.querySelector("#panel b").textContent="Friend ID · "+code;
      })],
      [cloud.visibleOnline()?"Hide online status":"Show online status",run(async()=>{
        await cloud.presence(!cloud.visibleOnline());
        cloudMenu();
        note(cloud.visibleOnline()?"Visible to people with your published ID this session":"Online status hidden");
      })],
      ["Stop sharing",run(async()=>{await cloud.presence(false);await cloud.publish(null);cloudMenu();note("Friend ID disabled");})],
      ["Back up",()=>panel("<b>Replace your cloud backup?</b><small>This uploads your entire current save, including both towns.</small>",[
        ["Back up",run(async()=>{const town=city();if(!town) return;await cloud.backup(town);cloudMenu();note("Backup saved");})],["Cancel",cloudMenu]])],
      ["Restore",run(async()=>{
        const data=await cloud.restore();
        if(!data) return note("No cloud backup yet");
        const city=normalize(data);
        panel("<b>Replace this device’s city with your day "+Number(city.day)+" backup?</b>",[
          ["Replace local save",()=>{
            if(!save(city)) return note("Storage unavailable");
            window.removeEventListener("pagehide",saveOnExit);
            location.reload();
          }],["Cancel",cloudMenu]]);
      })],
      ...(cloud.guest()?[]:[["Sign out",run(async()=>{await cloud.logout();back();})]]),["Back",back]
    ]);
    googleOption(true);
  }
  const openAccount=run(async()=>{
    if(!cloud.configured || !navigator.onLine) return note("Connect to access your city account");
    const marker=document.getElementById("panel").firstElementChild;
    await cloud.resume();
    if(marker?.isConnected) cloudMenu();
  });
  if(section==="account") return openAccount();
  let pending;
  const list=tab=>()=>roster(panel,back,note,openAccount,tab,pending);
  panel("<b>Friends</b><small>Use your BH ID for friend requests. Snapshots are for visits only.</small>",[
    ...(cloud.configured?[
      ["Add friend",list("add")],["Show friends",list("friends")],["Requests",list("requests")],
      ["City account · Publish city",openAccount]
    ]:[]),
    ["Visit a city",join],
    ["Share snapshot",run(async()=>{
      const town=city();
      if(!town) return;
      const token=await encodeVisit(town);
      invite(base()+"#visit="+token,token);
    })],["Back",close]
  ]);
  if(cloud.configured && navigator.onLine){
    const button=[...document.querySelectorAll("#panel button")].find(b=>b.textContent==="Requests");
    const request=cloud.resume().then(signed=>signed?cloud.friendAction("list"):null);
    pending=request;
    request.then(rows=>{
      if(!rows || !button?.isConnected) return;
      const count=rows.filter(r=>r.state==="incoming").length;
      if(count && button.isConnected) button.textContent="Requests · "+count+" new";
    }).catch(()=>{});
    setTimeout(()=>{pending=null;},10000);
  }
}
export function saveOnExit(){if(current) save(current());}
let current;
export function watchSave(getState){current=getState;window.addEventListener("pagehide",saveOnExit);}
