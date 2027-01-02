// A single scalable dusk illustration, laid out around the centre of a phone.
export function harbour(){
  let seed=53;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  let art="";
  function rect(x,y,w,h,fill){
    art+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
  }
  const lights=["#ffc47c","#fff2ac","#77bcb8","#ff9565"];
  function tower(x,w,h,face,side,step=8){
    const y=570-h;
    rect(x,y,w,h,face);
    rect(x+w*.72,y,w*.28,h,side);
    rect(x+3,y-5,w*.6,5,face);
    rect(x+5,y-5,w*.48,1,"#ffd28c");
    if(h>110)rect(x+w*.26,y-21,1.6,19,face);
    for(let j=y+6;j<560;j+=step)
      for(let i=x+3;i<x+w-4;i+=step)
        if(rand()<.39)rect(i,j,step-3,step*.48,lights[Math.floor(rand()*4)]);
  }
  for(let x=0;x<1600;x+=14)rect(x,480-rand()*95,18,190,"#ad7780");
  for(let x=0;x<1600;x+=29)tower(x,32,50+rand()*103,"#655d7b","#524c6e",7);
  for(const x of [183,396,562,668,902,1024,1210,1350]){
    const y= x===902?288:314+Math.round(rand()*55);
    rect(x+19,y-38,2,40,"#314365");
    rect(x+19,y-40,2,3,"#fff4b1");
    for(let i=0;i<3;i++)tower(x-i*6,38+i*12,570-y-i*28,"#37496b","#273858",9);
  }
  for(let x=0;x<1600;x+=42)tower(x,45,30+rand()*96,"#213e56","#152e46");
  art+='<path d="M0 572H1600V850H0Z" fill="url(#water)"/>';
  for(let i=0;i<650;i++){
    const x=rand()*1600,y=573+rand()*160;
    rect(x,y,rand()*24+2,rand()*2,Math.abs(x-802)<55?"#ffb67f":"#69959e");
  }
  for(let x=30;x<1600;x+=300){
    art+='<path d="M'+(x-150)+' 550 Q'+x+' 552 '+x+' 421 Q'+x+' 552 '+(x+150)+' 550" fill="none" stroke="#122e46" stroke-width="4"/>';
    for(let n=-14;n<=14;n++){
      const d=124*(1-Math.sqrt(Math.abs(n)/15))**2;
      rect(x+10*n,547-d,1.3,d+5,"#183047");
    }
    rect(x-5,413,10,191,"#122e46");
    rect(x-2,410,4,4,"#ff8958");
    rect(x-12,586,24,19,"#112d40");
  }
  rect(0,550,1600,9,"#0d273a");
  rect(0,550,1600,2,"#ffad66");
  for(let x=0;x<1600;x+=20)rect(x,546,4,3,"#fff2af");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 850" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0e3458"/><stop offset=".31" stop-color="#507e92"/><stop offset=".48" stop-color="#ffab78"/><stop offset=".64" stop-color="#ffda86"/></linearGradient>
  <linearGradient id="water" x2="0" y2="1"><stop stop-color="#9e7380"/><stop offset=".4" stop-color="#194962"/><stop offset="1" stop-color="#081e31"/></linearGradient></defs>
  <rect width="1600" height="850" fill="url(#sky)"/>
  <circle cx="802" cy="385" r="92" fill="#ffe896" opacity=".13"/><circle cx="802" cy="385" r="65" fill="#fff0ab"/>
  <path fill="#ffcca1" opacity=".65" d="M440 320l277-8 68 9zm380 40 174-9 195 11zM140 377l333-13 201 16z"/>
  <path stroke="#233c52" fill="none" stroke-width="2" d="M820 295q7-2 11 4 3-8 12-9m-54 43q7-1 11 4 3-7 10-8m-68-39q6-1 9 4 2-7 10-8"/>
  ${art}</svg>`;
}
