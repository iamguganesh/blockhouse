import {codePattern,friendAction,resume,guest,configured,matching,setMatching} from "./cloud.js";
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
function button(label,fn){
  const b=document.createElement("button");
  b.textContent=label;
  b.onclick=fn;
  return b;
}
export function roster(panel,back,note,account,initial=0){
  panel('<b>Friends</b><section id="socialTabs" role="group" aria-label="Friends"></section><section id="peopleList"></section>',[["Back",back]]);
  const tabs=document.getElementById("socialTabs"),list=document.getElementById("peopleList");
  let tab=initial,rows=[],signed,code="",busy=false,error=false,loaded=false;
  for(const [index,name] of ["Add","Friends","Requests","Players"].entries()){
    tabs.append(button(name,()=>{tab=index;draw();}));
  }
  function select(){
    [...tabs.children].forEach((b,i)=>b.setAttribute("aria-pressed",i===tab));
    const count=rows.filter(r=>r.state==="incoming").length;
    tabs.children[2].textContent=count?"Requests · "+count:"Requests";
  }
  async function update(){
    try{
      const next=await friendAction("list");
      if(!tabs.isConnected) return;
      const changed=!loaded || error || JSON.stringify(rows)!==JSON.stringify(next);
      rows=next;
      loaded=true;
      error=false;
      select();
      if(tab && changed) draw();
    }catch{error=true;if(tab && tabs.isConnected) draw();}
  }
  async function change(op,row={}){
    if(busy) return;
    busy=true;
    try{
      const result=await friendAction(op,row.code,row.id);
      if(!tabs.isConnected) return;
      if(result!=="ok"){
        note(({self:"That’s your ID",existing:"Already friends or a request is pending",
          limit:"Cancel a pending request first",unavailable:"Check the Friend ID",empty:"No other players available right now",
          cooldown:"Wait 30 seconds between random requests"})[result]||"Request has changed");
        return await update();
      }
      note(({send:"Request sent",random:"Request sent",accept:"Friend added",decline:"Request rejected",
        remove:"Friend removed",cancel:"Request cancelled"})[op]);
      tab=op==="accept" || op==="remove"?1:2;
      await update();
      if(tabs.isConnected) draw();
    }catch{note("Could not update. Check your connection.");}
    finally{busy=false;}
  }
  function add(){
    const own=document.createElement("input");
    own.readOnly=true;
    own.setAttribute("aria-label","My friend ID");
    own.value=code;
    own.placeholder="My friend ID";
    const copy=button("Copy ID",async()=>{
      try{await navigator.clipboard.writeText(code);note("ID copied");}
      catch{own.select();note("Copy your selected ID");}
    });
    copy.disabled=!code;
    const idRow=document.createElement("article");
    idRow.append(own,copy);
    const field=document.createElement("input");
    field.placeholder="Paste Friend ID or link";
    field.setAttribute("aria-label",field.placeholder);
    const send=button("Send request",()=>{
      const value=friendCode(field.value);
      if(!value) return note("Enter a BH ID or friend link");
      change("send",{code:value});
    });
    field.onkeydown=e=>{if(e.key==="Enter") send.click();};
    const pool=document.createElement("label"),toggle=document.createElement("input");
    toggle.type="checkbox";
    toggle.checked=matching();
    toggle.onchange=async()=>{
      toggle.disabled=true;
      try{await setMatching(toggle.checked);}
      catch{toggle.checked=matching();note("Could not update availability");}
      finally{toggle.disabled=false;}
    };
    pool.append(toggle," Allow random requests while online");
    list.append(idRow,field,send,button("Send request to a random player",()=>change("random")),pool);
    if(!code) friendAction("identity").then(value=>{
      if(!codePattern.test(value)) throw Error();
      code=value;
      own.value=code;
      copy.disabled=false;
    }).catch(()=>{own.placeholder="ID unavailable";});
  }
  function entry(r,status,actions){
    const box=document.createElement("article"),info=document.createElement("span"),sub=document.createElement("small");
    const name=savedFriends().find(s=>s.code===r.code)?.name;
    info.textContent=name||r.code;
    sub.textContent=(name? r.code+" · ":"")+status;
    info.append(sub);
    box.append(info,...actions);
    list.append(box);
  }
  function draw(){
    select();
    list.replaceChildren();
    if(tab===3){
      list.removeAttribute("aria-busy");
      list.innerHTML=`<section class="playerPreview">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">
          <circle cx="32" cy="32" r="26"/><ellipse cx="32" cy="32" rx="12" ry="26"/>
          <path d="M6 32h52M11 17q21 10 42 0M11 47q21-10 42 0"/>
        </svg>
        <b>Online players</b>
        <small>Coming soon · Discover random players who are online and open to friend requests.</small>
      </section>`;
      return;
    }
    if(signed===undefined){list.setAttribute("aria-busy","true");return;}
    list.removeAttribute("aria-busy");
    if(!signed){
      list.append("Create an account to add friends.",button("Create account or sign in",account));
      return;
    }
    if(!tab) return add();
    if(error) return list.append(button("Reconnect",update));
    if(!loaded){list.setAttribute("aria-busy","true");return;}
    const [incoming,sent,friends]=groupRequests(rows);
    const visit=r=>button("Visit city",()=>{
      if(!r.available) return note("This player hasn’t published a city yet.");
      location.hash="friend="+r.code;
    });
    if(tab===1){
      if(!friends.length) list.textContent="No friends yet.";
      for(const r of friends) entry(r,!r.available?"City unpublished":r.online?"Online":"Offline",[
        visit(r),button("Remove",()=>panel("<b>Remove "+r.code+"?</b>",[
          ["Remove friend",async()=>{try{await friendAction("remove",null,r.id);}catch{note("Could not remove friend");}roster(panel,back,note,account,1);}],
          ["Cancel",()=>roster(panel,back,note,account,1)]
        ]))
      ]);
    }else{
      for(const r of incoming) entry(r,"Wants to be friends",[
        button("Accept",()=>change("accept",r)),button("Reject",()=>change("decline",r)),visit(r)
      ]);
      for(const r of sent) entry(r,"Awaiting reply",[button("Cancel request",()=>change("cancel",r))]);
      if(!incoming.length && !sent.length) list.textContent="No pending requests.";
    }
  }
  draw();
  async function init(){
    signed=configured && await resume() && !guest();
    if(!tabs.isConnected) return;
    draw();
    if(!signed) return;
    await update();
    setTimeout(async function poll(){
      if(!tabs.isConnected) return;
      if(!document.hidden && navigator.onLine && !busy) await update();
      setTimeout(poll,30000);
    },30000);
  }
  init().catch(()=>{if(tabs.isConnected && tab!==3) list.replaceChildren(button("Reconnect",init));});
}
