import {codePattern,friendAction,resume} from "./cloud.js";
const key="blockhouse-friends-v1";
export function savedFriends(){
  try{
    const rows=JSON.parse(localStorage.getItem(key));
    return rows.filter(row=>typeof row?.code==="string" && codePattern.test(row.code)
      && typeof row.name==="string").slice(0,50);
  }catch{return [];}
}
export function remember(code,name){
  if(!codePattern.test(code)) throw Error("Invalid ID");
  const rows=savedFriends().filter(r=>r.code!==code);
  if(rows.length>=50) throw Error("List full");
  localStorage.setItem(key,JSON.stringify([{code,name:name.trim().slice(0,32)||code},...rows]));
}
export function forget(code){
  localStorage.setItem(key,JSON.stringify(savedFriends().filter(r=>r.code!==code)));
}
export function statusFor(code,rows){
  if(!rows) return "Unknown";
  const item=rows.find(r=>r.friend_code===code);
  if(!item) return "Unavailable";
  return item.online?"Online":"Offline";
}
export function friendCode(value){
  const code=value.trim().split("#friend=").at(-1).toUpperCase();
  return codePattern.test(code)?code:null;
}
export function groupRequests(rows){
  return ["incoming","sent","friend"].map(state=>rows.filter(r=>r.state===state));
}
export async function roster(panel,back,note,account){
  const refresh=()=>roster(panel,back,note,account);
  const leave=["Back",back];
  panel('<b id="friendsList">Checking friend requests…</b>',[leave]);
  const marker=document.getElementById("friendsList");
  let busy=false;
  function action(label,op,row){
    return [label,()=>change(op,row.code,row.id)];
  }
  async function change(op,code,id,name){
    if(busy) return;
    busy=true;
    const current=document.getElementById("panel").firstElementChild;
    try{
      const result=await friendAction(op,code,id);
      if(result==="ok" && op==="send" && name?.trim()){
        try{remember(code,name);}catch{note("Nickname could not be saved");}
      }
      if(!current.isConnected) return;
      if(result==="ok"){
        note(({send:"Friend request sent",cancel:"Request cancelled",accept:"Friend added",
          decline:"Request declined",remove:"Friend removed"})[op]);
      }else{
        note(({self:"This is your own ID",existing:"Already friends or a request is pending",
          limit:"Cancel a pending request first",unavailable:"Ask for a published Friend ID"})[result]||"Request has changed");
        if(result!=="stale" && result!=="existing") return;
      }
      refresh();
    }catch{note("Could not update. Check your connection and refresh.");}
    finally{busy=false;}
  }
  function add(saved){
    panel('<b>Add friend</b><small>They will see your BH ID and can accept or decline. Your city stays private unless you publish it.</small>'+
      '<input class="invite" placeholder="BH-… or #friend= link" maxlength="512"><input class="invite" placeholder="Nickname on this device (optional)" maxlength="32">',[
      ["Send request",()=>{
        const code=friendCode(id.value);
        if(!code) return note(id.value.includes("#visit=")?"Snapshot only. Ask for a link from City account → Publish city.":"Enter a BH ID or #friend= link");
        change("send",code,null,name.value);
      }],
      ...(saved?[["Forget saved ID",()=>{forget(saved.code);refresh();}]]:[]),
      ["Cancel",refresh]
    ]);
    const [id,name]=document.querySelectorAll("#panel .invite");
    if(saved){id.value=saved.code;name.value=saved.name;}
  }
  function draw(rows){
    const [incoming,sent,friends]=groupRequests(rows);
    const saved=savedFriends();
    const label=r=>saved.find(s=>s.code===r.code)?.name||r.code;
    const old=saved.filter(s=>!rows.some(r=>r.code===s.code));
    const entry=(text,r,actions)=>[text,()=>panel("<b>"+r.code+"</b>",[...actions,["Back",refresh]])];
    panel('<b id="friendsList">My friends · '+friends.length+'</b><small>Requests received · '+incoming.length+' · Sent · '+sent.length+'</small>',[
      ["Add friend",()=>add()],["Refresh",refresh],leave,
      ...incoming.map(r=>entry("Request from "+label(r),r,[action("Accept","accept",r),action("Decline","decline",r)])),
      ...sent.map(r=>entry("Pending · "+label(r),r,[action("Cancel request","cancel",r)])),
      ...friends.map(r=>entry(label(r)+" · "+statusFor(r.code,r.available?[{friend_code:r.code,online:r.online}]:[]),r,[
        ["Visit city",()=>{location.hash="friend="+r.code;},!r.available || !navigator.onLine],
        action("Remove friend","remove",r)
      ])),
      ...old.map(s=>["Saved ID · "+s.name,()=>add(s)])
    ]);
    const title=document.getElementById("friendsList");
    setTimeout(async function poll(){
      if(!title.isConnected) return;
      if(!document.hidden && navigator.onLine){
        try{
          const next=await friendAction("list");
          if(!title.isConnected) return;
          if(JSON.stringify(rows)!==JSON.stringify(next)) return draw(next);
        }catch{title.textContent="Friends · Refresh to reconnect";}
      }
      setTimeout(poll,30000);
    },30000);
  }
  try{
    const signed=await resume();
    if(!marker.isConnected) return;
    if(!signed) return panel("<b>My friends</b><small>Sign in to send and receive requests.</small>",[["City account",account],leave]);
    const rows=await friendAction("list");
    if(marker.isConnected) draw(rows);
  }catch{
    if(marker.isConnected) panel("<b>Connect to check friend requests</b>",[["Retry",refresh],leave]);
  }
}
