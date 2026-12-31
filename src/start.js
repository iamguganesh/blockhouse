import "./offline.js";
import {decodeVisit} from "./visits.js";
import {publishedCity,finishGoogle} from "./cloud.js";

const hash=location.hash;
const visiting=/^#(visit|friend)=/.test(hash);
const home=location.href.split("#")[0];
window.addEventListener("hashchange",()=>{
  if(visiting || /^#(visit|friend)=/.test(location.hash)) location.reload();
});
async function start(){
  if(visiting){
    document.body.classList.add("visiting");
    const bar=document.createElement("div");
    bar.id="visitor";
    const title=document.createElement("span"),leave=document.createElement("button");
    leave.textContent="My city";
    leave.onclick=()=>location.replace(home);
    title.textContent="Opening city…";
    bar.append(title,leave);
    document.body.append(bar);
    try{
      const code=hash.slice(hash.indexOf("=")+1);
      const city=await decodeVisit(hash.startsWith("#friend=")?await publishedCity(code):code);
      window.blockhouseVisit=city;
      const count=city.objects.reduce((n,o)=>n+(o.units||[]).reduce((a,u)=>a+u.locals,0),0);
      title.textContent="Visiting "+(city.east?"Eastbank":"Willow Vale")+" · "+count+" residents";
      await import("./main.js");
    } catch {
      title.textContent="Visit unavailable. Ask for a new invitation.";
    }
  } else {
    const result=finishGoogle();
    const game=await import("./main.js");
    const message=await result;
    if(message) game.accountNotice(message);
  }
}
start();
