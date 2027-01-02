import {startSync,beforePlay} from "./sync.js";
import {settings} from "./settings.js";
import "./install.js";
import {friendsMenu} from "./friends.js";
import {load} from "./sim.js";
import {renderPanel} from "./panel.js";
import "./offline.js";
import {harbour} from "./harbour.js";
import {decodeVisit} from "./visits.js";
import {publishedCity,finishGoogle} from "./cloud.js";

const hash=location.hash;
const visiting=/^#(visit|friend)=/.test(hash);
const home=location.href.split("#")[0];
window.addEventListener("hashchange",()=>{
  if(visiting || /^#(visit|friend)=/.test(location.hash)) location.reload();
});
const launch=document.getElementById("launch");
const actions=document.getElementById("launchActions");
const loading=document.getElementById("loading");
const label=loading.querySelector("strong");
const picture=document.createElement("img");
picture.alt="";
picture.src=URL.createObjectURL(new Blob([harbour()],{type:"image/svg+xml"}));
document.getElementById("harbour").append(picture);
let game;
const login=visiting?Promise.resolve():finishGoogle();
const startup=login.then(()=>startSync(visiting));
startup.catch(()=>{});
// Home navigation should never initialize WebGL or normalize a save just
// to read a friend request. Load the save only for city-specific actions.
function homePage(destination){
  launch.hidden=true;
  const message=document.getElementById("note");
  let timer;
  function notice(text){
    clearTimeout(timer);
    message.textContent=text;
    timer=setTimeout(()=>{message.textContent="";},3500);
  }
  function back(){
    clearTimeout(timer);
    message.textContent="";
    renderPanel();
    launch.hidden=false;
  }
  function page(html,buttons){
    if(!launch.hidden || game) return;
    renderPanel(html,buttons);
    document.body.classList.add("inPage");
    document.getElementById("panel").scrollTop=0;
  }
  if(destination==="Settings") settings(load,page,back,notice);
  else friendsMenu(load,page,back,notice);
}
async function start(destination){
  if(!game && ["Friends","Settings"].includes(destination)) return homePage(destination);
  if(game){
    launch.hidden=true;
    return game.openPage(destination);
  }
  actions.hidden=true;
  loading.hidden=false;
  label.textContent=visiting?"Opening shared city…":"Loading city…";

  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  try{
    if(visiting){
      document.body.classList.add("visiting");
      const code=hash.slice(hash.indexOf("=")+1);
      const city=await decodeVisit(hash.startsWith("#friend=")?await publishedCity(code):code);
      window.blockhouseVisit=city;
      const bar=document.createElement("div"),leave=document.createElement("button");
      bar.id="visitor";
      leave.textContent="My city";
      leave.onclick=()=>location.replace(home);
      const count=city.objects.reduce((n,o)=>n+(o.units||[]).reduce((a,u)=>a+u.locals,0),0);
      bar.append("Visiting "+(city.east?"Eastbank":"Willow Vale")+" · "+count+" residents",leave);
      document.body.append(bar);
    }
    if(!visiting){
      await startup;
      await beforePlay();
    }
    label.textContent="Preparing streets and buildings…";
    game=await import("./main.js");
    label.textContent="Drawing the city…";
    await game.firstFrame;
    launch.hidden=true;
    loading.hidden=true;
    actions.hidden=false;
    game.openPage(destination);
    const message=await login;
    if(message) game.accountNotice(message);
  }catch(error){
    console.error(error);
    label.textContent=visiting?"City unavailable. Ask for a published city link.":"Could not open your city. Check your connection and device storage, then retry.";
    const retry=document.createElement("button");
    retry.textContent=visiting?"My city":"Retry";
    retry.onclick=()=>visiting?location.replace(home):location.reload();
    loading.querySelector("progress").replaceWith(retry);
  }
}
for(const b of actions.querySelectorAll("button")) b.onclick=()=>start(b.textContent);
if(visiting || /[?&#](code|error)=/.test(location.search+hash)) start();
