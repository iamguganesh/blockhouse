import {friendsMenu} from "./friends.js";

const key="blockhouse-graphics";
const levels=["low","medium","high"];
export function preferredGraphics(){
  try{
    const value=localStorage.getItem(key);
    if(levels.includes(value)) return value;
  }catch{}
}
export function settings(state,page,back,note,apply,title="Settings"){
  const home=()=>page("<b>"+title+"</b>",[
    ["Graphics",graphics],["Account",()=>friendsMenu(state,page,home,note,"account")],["Back",back]
  ]);
  function graphics(){
    const active=preferredGraphics() || state.graphics;
    page("<b>Graphics</b>",[
      ...levels.map(value=>[value[0].toUpperCase()+value.slice(1)+(active===value?" ✓":""),()=>{
        try{localStorage.setItem(key,value);}catch{note("Graphics preference could not be saved");}
        apply?.(value);
        graphics();
      }]),["Back",home]
    ]);
  }
  home();
}
