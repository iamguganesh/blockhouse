import {codePattern,friendStatus} from "./cloud.js";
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
export function roster(panel,back,note){
  const rows=savedFriends();
  const refresh=()=>roster(panel,back,note);
  function add(){
    panel('<b>Add a friend</b><input class="invite" placeholder="BH-… or invitation with a friend ID" maxlength="512"><input class="invite" placeholder="Nickname on this device" maxlength="32">',[
      ["Save friend",()=>{
        const [id,name]=document.querySelectorAll("#panel .invite");
        const code=id.value.trim().split("#friend=").at(-1).toUpperCase();
        if(!codePattern.test(code)) return note("Enter a permanent BH friend ID");
        try{remember(code,name.value);refresh();}catch{note("Cannot save. Check storage or the 50-friend limit.");}
      }],["Cancel",refresh]
    ]);
  }
  panel('<b id="friendsList">My friends</b><small>Online means active in the last 100 seconds. Hidden players appear offline. Visit their last published city anytime you’re connected.</small>',[
    ["Add friend",add],["Back",back],
    ...rows.map(r=>[r.name,()=>panel("<b>"+r.code+"</b>",[
      ["Visit city",()=>{location.hash="friend="+r.code;},!navigator.onLine],
      ["Remove friend",()=>{forget(r.code);refresh();}],["Back",refresh]
    ])])
  ]);
  const title=document.getElementById("friendsList");
  const buttons=[...document.querySelectorAll("#panel button")].slice(2);
  async function update(){
    if(!title.isConnected || !rows.length) return;
    let result;
    if(navigator.onLine && !document.hidden){
      try{result=await friendStatus(rows.map(r=>r.code));}catch{}
    }
    if(!title.isConnected) return;
    rows.forEach(({code,name},i)=>{
      const status=statusFor(code,result);
      buttons[i].textContent=(status==="Online"?"🟢 ":"")+name+" · "+status;
    });
    setTimeout(update,30000);
  }
  update();
}
