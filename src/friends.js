import {accountError} from "./accountForm.js";
import {roster} from "./roster.js";
import {encodeVisit} from "./visits.js";
import {syncLabel,syncReady,flush,canSave,pauseSaves} from "./sync.js";
import {save} from "./sim.js";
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
export function friendsMenu(state,panel,close,note,section){
  const back=section==="account"?close:()=>friendsMenu(state,panel,close,note);

  function city(){
    const current=typeof state==="function"?state():state;
    if(!current) note("Play and save your city first.");
    return current;
  }
  const run=fn=>async()=>{
    try{await fn();}
    catch(e){if(e.name!=="AbortError") note("Could not finish. Check the invitation or connection.");}
  };
  function invite(link){
    panel("<b>Published city</b>",[
      ["Copy link",async()=>{
        try{await navigator.clipboard.writeText(link);note("Link copied");}
        catch{field.select();note("Copy the selected link");}
      }],["Back",cloudMenu]
    ]);
    const field=input("text","Invitation link");
    field.readOnly=true;
    field.value=link;
  }
  function googleOption(link){
    const row=document.getElementById("panel").lastElementChild;
    if(link && cloud.linkedGoogle()) return;
    if(cloud.configured){
      const button=document.createElement("button");
      button.className="googleSign";
      button.setAttribute("aria-label",link?"Link Google account":"Sign in with Google");
      button.title=button.getAttribute("aria-label");
      button.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06a6.58 6.58 0 0 1-6.16-4.56H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.08a6.59 6.59 0 0 1 0-4.16V7.08H2.18a11 11 0 0 0 0 9.84z"/><path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.53 10.53 0 0 0 12 1a11 11 0 0 0-9.82 6.08l3.66 2.84A6.58 6.58 0 0 1 12 5.36z"/></svg>';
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
      row.before(button);
    }
  }
  function account(){
    panel('<b>Account</b><form id="accountForm" novalidate><span>or use email</span></form>',[["Back",back]]);
    googleOption(false);
    const form=document.getElementById("accountForm");
    const google=document.querySelector("#panel .googleSign");
    if(google) form.before(google);
    const email=input("email","Email address"),password=input("password","Password");
    email.autocomplete="username";
    email.name="email";
    password.name="password";
    const hint=document.createElement("small"),message=document.createElement("small");
    message.setAttribute("role","status");
    const submit=document.createElement("button"),toggle=document.createElement("button");
    submit.type="submit";
    toggle.type="button";
    form.append(email,password,hint,message,submit,toggle);
    let create=true;
    function mode(){
      message.textContent="";
      password.autocomplete=create?"new-password":"current-password";
      hint.textContent=create?"Use at least 6 characters.":"";
      submit.textContent=create?"Create account":"Sign in";
      toggle.textContent=create?"Already have an account? Sign in":"New player? Create account";
    }
    mode();
    toggle.onclick=()=>{create=!create;mode();};
    form.onsubmit=async event=>{
      event.preventDefault();
      if(submit.disabled) return;
      if(!email.value.trim() || !email.validity.valid){
        email.focus();
        return message.textContent="Enter a valid email address.";
      }
      if(!password.value || (create && password.value.length<6)){
        password.focus();
        return message.textContent=create?"Password too short. Enter at least 6 characters.":"Enter your password.";
      }
      submit.disabled=toggle.disabled=true;
      if(google) google.disabled=true;
      message.textContent="";
      submit.textContent=create?"Creating account…":"Signing in…";
      try{
        await cloud.account(email.value.trim(),password.value,create);
        if(!cloud.signedIn()){
          create=false;
          mode();
          message.textContent="Check your inbox for a confirmation link. Already registered? Sign in below or use Google.";
        }else{
          saveOnExit();
          location.reload();
        }
      }catch(e){
        message.textContent=accountError(e,create);
      }finally{
        submit.textContent=create?"Create account":"Sign in";
        submit.disabled=toggle.disabled=false;
        if(google) google.disabled=false;
      }
    };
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
    panel("<b>"+(cloud.guest()?"Guest account":cloud.linkedGoogle()?"Google linked":"City account")+"</b><small id=saveStatus></small><small>Online players can send you requests. Publishing allows visits by ID.</small>",[
      ...(cloud.linkedGoogle() && !cloud.guest() ? [["Set email password",passwordMenu]] : []),
      ["Publish city",run(async()=>{
        await syncReady();
        const town=city();
        if(!town) return;
        const code=await cloud.publish(await encodeVisit(town));
        invite(base()+"#friend="+code);
        document.querySelector("#panel b").textContent="Friend ID · "+code;
      })],
      ...(cloud.guest()?[]:[["Sign out",run(async()=>{
        await syncReady();
        saveOnExit();
        if(!await flush()) return note("Finish syncing before signing out.");
        await cloud.logout();
        pauseSaves();
        location.reload();
      })]]),["Back",back]
    ]);
    document.getElementById("saveStatus").textContent=cloud.guest()?"Saved on this device":syncLabel();
    googleOption(true);
  }
  const openAccount=run(async()=>{
    if(!cloud.configured || !navigator.onLine) return note("Connect to access your city account");
    const marker=document.getElementById("panel").firstElementChild;
    await cloud.resume();
    if(marker?.isConnected) cloudMenu();
  });
  if(section==="account") return openAccount();
  roster(panel,close,note,openAccount);
}
export function saveOnExit(){if(current && canSave()) save(current());}
let current;
export function watchSave(getState){
  current=getState;
  const checkpoint=()=>{saveOnExit();flush();};
  window.addEventListener("pagehide",checkpoint);
  document.addEventListener("visibilitychange",()=>{if(document.hidden) checkpoint();});
  setInterval(()=>{if(!document.hidden && !document.body.classList.contains("inPage")) saveOnExit();},60000);
}
