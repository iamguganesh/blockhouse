(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))i(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function n(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(s){if(s.ep)return;s.ep=!0;const r=n(s);fetch(s.href,r)}})();const bp="modulepreload",wp=function(e,t){return new URL(e,t).href},hu={},du=function(t,n,i){let s=Promise.resolve();if(n&&n.length>0){const o=document.getElementsByTagName("link"),a=document.querySelector("meta[property=csp-nonce]"),c=(a==null?void 0:a.nonce)||(a==null?void 0:a.getAttribute("nonce"));s=Promise.allSettled(n.map(l=>{if(l=wp(l,i),l in hu)return;hu[l]=!0;const u=l.endsWith(".css"),f=u?'[rel="stylesheet"]':"";if(!!i)for(let v=o.length-1;v>=0;v--){const g=o[v];if(g.href===l&&(!u||g.rel==="stylesheet"))return}else if(document.querySelector(`link[href="${l}"]${f}`))return;const p=document.createElement("link");if(p.rel=u?"stylesheet":bp,u||(p.as="script"),p.crossOrigin="",p.href=l,c&&p.setAttribute("nonce",c),document.head.appendChild(p),u)return new Promise((v,g)=>{p.addEventListener("load",v),p.addEventListener("error",()=>g(new Error(`Unable to preload CSS for ${l}`)))})}))}function r(o){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=o,window.dispatchEvent(a),!a.defaultPrevented)throw o}return s.then(o=>{for(const a of o||[])a.status==="rejected"&&r(a.reason);return t().catch(r)})};let $a=!1,Ka=!1;function nh(){const e=document.getElementById("connection");e&&(e.textContent=(navigator.onLine?"Connected":"Offline")+" · "+($a?"Ready for offline play":Ka?"Preparing offline play…":"Offline startup unavailable"))}"serviceWorker"in navigator&&(Ka=!0,navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(()=>navigator.serviceWorker.ready).then(()=>{$a=!0}).catch(()=>{$a=!!navigator.serviceWorker.controller}).finally(()=>{Ka=!1,nh()}));for(const e of["online","offline"])window.addEventListener(e,nh);const qo=[["Grocer","Picking up groceries",0,8],["Vegetable shop","Buying vegetables",1,6],["Fruit shop","Buying fresh fruit",2,8],["Bakery","Buying bread",0,6],["Repair service","Collecting a repair",1,16],["Hotel","Buying breakfast at the hotel",2,12],["Pharmacy","Collecting medicine",1,14],["Bookshop","Buying a book",1,12],["Florist","Picking up flowers",0,10],["Café","Buying coffee",2,6],["Restaurant","Eating at a restaurant",0,16]].map(([e,t,n,i])=>({type:"store",special:e,errand:t,shopStyle:n,spend:i})),pu=new Map(qo.map(e=>[e.special,e.spend])),ih=e=>pu.get(e.special)??pu.get("Grocer"),Ep=48;function AS(e,t,n){return t.type==="store"&&e.marketId!=null&&t.marketId===e.marketId&&t.checkoutStamp===n&&t.unshownSales>0&&e.lastErrand!==Math.floor(n/24)}function dl(e){var t;return((t=qo.find(n=>n.special===e.special))==null?void 0:t.special)||"Grocer"}function Tp(e,t,n){if(e.errandDay!==t){const i=new Set(n.map(dl)),s=qo.filter(o=>i.has(o.special));if(!s.length)return;const r=[...String(e.id)].reduce((o,a)=>o*31+a.charCodeAt(0)>>>0,0);e.errand=s[(r+t-1)%s.length].special,e.errandDay=t}return e.errand}const Qa=(e,t)=>t.type==="store"&&t.cond>0&&!t.abandoned&&(!e.economy||t.connected&&(t.staff||t.localStaff));function Ap(e,t,n,i,s){const r=new Map,o=new Map;for(const u of t){const f=dl(u);r.has(f)||r.set(f,[]),r.get(f).push(u)}const a=[...r.values()];let c=0,l=0;for(const u of e){c+=u.units.reduce((p,v)=>p+(v.locals||0),0);const f=Math.floor(c*(i==="Rain"?.25:.4)),h=Math.floor((f+s-9)/4);for(let p=0;p<a.length;p++){let v=Math.floor((h+p+s)/a.length)-Math.floor((l+p+s)/a.length);if(v<=0)continue;const g=m=>Math.hypot(u.x-m.x,u.z-m.z);for(const m of a[p].sort((d,x)=>g(d)-g(x))){const d=o.get(m)||0,x=Math.min(v,4*n(m)-d);if(x&&(o.set(m,d+x),v-=x,!v))break}}l=h}return o}const CS={tax:"Property & income tax",retail:"Shop sales tax",imports:"Import duty",exports:"Export fees",offices:"Company profit tax",produce:"Farm deliveries",bank:"Bank profit tax",water:"Water bills",power:"Power bills",parking:"Parking",waste:"Waste pickup",fares:"Transit",ferries:"Ferries",tolls:"Tolls",shows:"Entertainment",festival:"Festival permits"};function pl(e){var n,i;const t=(n=e.economy).days??(n.days=[]);return((i=t[0])==null?void 0:i.day)!==e.day&&(t.unshift({day:e.day,income:0,cost:0,net:0}),t.length=Math.min(t.length,7)),t[0]}function yn(e,t,n){if(!e.economy||!n)return;const i=pl(e);i[t]=(i[t]||0)+n,n>0?i.income+=n:i.cost-=n,i.net+=n}function sh(e,t){const n=e.economy;n.carry=(n.carry||0)+t,Math.abs(n.carry-Math.round(n.carry))<1e-9&&(n.carry=Math.round(n.carry));const i=Math.trunc(n.carry);return e.money+=i,n.carry-=i,i}function pi(e,t,n,i,s=0){var o;if(!e.economy||!(n>0))return;if(yn(e,t,n),s){const a=(o=pl(e)).units??(o.units={});a[t]=(a[t]||0)+s}const r=e.economy.month;r.activity=(r.activity||0)+n,i&&(Ln(e,i).city+=n),sh(e,n)}function Ln(e,t){var n;return((n=t.trade)==null?void 0:n.day)!==e.day&&(t.trade={day:e.day,city:0,gross:0,customers:0,imports:0,exports:0,output:0,deliveries:0,contracts:0}),t.trade}const us=e=>e.connected&&e.cond&&!e.abandoned?Math.min(e.jobs??1/0,(e.staff||0)+(e.localStaff||0)+(e.visitingStaff||0)):0,mu=[["Design studio",48],["Software",72],["Accounting",56]];function Cp(e){let t=0;for(const n of String(e.id))t=t*31+n.charCodeAt(0)>>>0;return mu[t%mu.length]}function po(e,t,n){t.sales=(t.sales||0)+n,Ln(e,t).gross+=n}const Rp=80,Pp=e=>6*(e.level||1);function Lp(e,t){const n=t.stay;return n&&(n.day===e.day||n.day+1===e.day&&e.clock<10)?n.count:0}function tc(e,t,n,i,s){const r=Ln(e,t);r[s]=(r[s]||0)+i,po(e,t,n);const o=pl(e);return o.spending=(o.spending??Math.round((o.retail||0)*20))+n,pi(e,"retail",n/20,t,i),!0}function rh(e,t,n=1){if(t.type!=="store"||!Number.isSafeInteger(n)||n<=0)return!1;const i=ih(t)*n;return e.economy?!us(t)||e.clock<9||e.clock>=13?!1:tc(e,t,i,n,"customers"):(t.sales=(t.sales||0)+i,!0)}function Ip(e,t){if(!e.economy||t.type!=="store"||!us(t))return!1;if(t.special==="Restaurant"&&e.clock>=17&&e.clock<22)return(Ln(e,t).dinners||0)>=us(t)*8?!1:tc(e,t,ih(t),1,"dinners");if(t.special!=="Hotel"||e.clock<15||e.clock>=24)return!1;const n=Lp(e,t);return n>=Pp(t)?!1:(t.stay={day:e.day,count:n+1},tc(e,t,Rp,1,"bookings"))}function Dp(e){var i;const n=e.connected&&e.cond&&!e.abandoned&&(e.units?e.population:us(e))&&e.serviceDemand;return{water:((n==null?void 0:n.water)||0)*.001*7,power:((n==null?void 0:n.solar)||0)*.04*7,parking:e.type==="parking"&&e.cond?(((i=e.cars)==null?void 0:i.length)||0)*3.5:0}}function Up(e,t){const n=(e-t)/Math.max(1,e+t),i=Math.round(500+175*n)/100,s=Math.round(600+90*Math.min(0,n))/100;return{orders:e,stock:t,local:i,abroad:s}}function Np(e,t){var s;if(t<8||t>18)return;const n=new Map;let i=0;for(const r of e.objects){if(r.units&&t===17)for(const u of r.units)(s=u.account)!=null&&s.bank&&(i+=u.account.savings||0);if(!r.connected||!r.cond||r.abandoned)continue;const o=r.marketId;n.has(o)||n.set(o,{shops:[],farms:[],mills:[],homes:[],orders:0,crops:0});const a=n.get(o);if(r.units){t>=9&&t<13&&a.homes.push(r);continue}const c=us(r);if(!c)continue;const l=r.level||1;if(r.type==="store")a.shops.push(r),a.orders+=c;else if(r.type==="farm"&&r.harvest)a.farms.push(r),a.crops+=r.harvest;else if(r.type==="factory"){a.mills.push(r);const u=Ln(e,r),f=c*l;if(t===8||t===13){const h=Math.max(0,f*5-(r.raw||0));r.raw=(r.raw||0)+h,u.imports+=h,h&&(r.incoming=(r.incoming||0)+h),pi(e,"imports",h*.06,r,h)}if(t<18){const h=Math.min(r.raw||0,f);r.raw=(r.raw||0)-h,r.stock=(r.stock||0)+h,u.output+=h}}else if(r.type==="company"){const u=Ln(e,r);if(t<16&&(u.hours=(u.hours||0)+c),t!==17||!u.hours)continue;const[,f]=Cp(r),h=u.hours/8;u.contracts=Math.ceil(h/4);const p=f*h*l*(1+((r.landValue||1)-1)*.25);po(e,r,p),pi(e,"offices",Math.max(0,p-h*36)*.06,r,u.contracts)}}t===17&&pi(e,"bank",i*.001*.1);for(const r of n.values()){if(r.homes.length&&r.orders){const c=Ap(r.homes,r.shops,us,e.weather,t);for(const[l,u]of c)u>0&&rh(e,l,u)&&(l.checkoutStamp=e.day*24+t,l.unshownSales=u)}if(t===10&&r.orders&&r.crops){const c=Math.min(1,r.orders*12/r.crops);for(const l of r.farms){const u=l.harvest*c;Ln(e,l).deliveries=u,po(e,l,u*2),pi(e,"produce",u*.04,l)}}if(t!==18)continue;let o=r.shops.reduce((c,l)=>c+Ln(e,l).customers,0);const a=Up(o,r.mills.reduce((c,l)=>c+(l.stock||0),0));for(const c of r.mills){const l=Ln(e,c),u=c.stock||0;l.deliveries=Math.min(u,o),o-=l.deliveries,l.exports=u-l.deliveries,l.exports&&(c.outgoing=(c.outgoing||0)+l.exports),l.market=a;const f=Math.min(e.neighbourOrders||0,l.exports);f&&(l.regional=f,e.neighbourOrders-=f);const h=l.exports*a.abroad+f;po(e,c,l.deliveries*a.local+h),pi(e,"exports",h*.025,c,l.exports),c.stock=0}}}const or=e=>45+3.1*Math.sin(e*.059)+1.3*Math.sin(e*.14),jo=6,Ti=(e,t)=>Math.abs(t-or(e))-jo,gu={x:-10,z:or(-10)-jo},RS=["Cedar Bay","Eastport"],mo=1800,kp=300;function PS(e){for(const t of e){if(t.type!=="road"||t.highway||t.cond===0)continue;const n=Math.cos(t.a),i=Math.sin(t.a),s=gu.x-t.x,r=gu.z-2-t.z,o=Math.max(-t.len/2,Math.min(t.len/2,s*n-r*i));if(Math.hypot(s-o*n,r+o*i)<4)return!0}return!1}function LS(e,t){return e.pier||!(e.peak>=kp)||!t||e.money<mo?!1:(e.money-=mo,e.economy&&(e.economy.capital+=mo),e.pier={passengers:0,earned:0},!0)}function IS(e,t,n){var l;const i=Math.floor(e.clock),s=e.pier;if(!s||!n||!t||e.weather==="Fog"||![6,10,14,18].includes(i))return 0;const r=e.day*24+i;if(s.stamp>=r)return 0;const o=(i-6)/4%2,a=Math.max(1,Math.min(42,Math.ceil(t*(i===6||i===18?.32:.2)*(e.weather==="Clear"?1:.7)))),c=((l=e.economy)==null?void 0:l.fares)===!1?0:a*4;return s.stamp=r,s.city=o,s.last=a,s.passengers+=a,s.earned+=c,e.money+=c,yn(e,"ferries",c),e.ferryIncome=(e.ferryIncome||0)+c,c}function DS(e,t){let n=Math.max(-196,Math.min(196,Math.round(t*2)/2));const i=[];for(const s of e)if(!(s.type!=="road"||s.highway||s.tunnel||s.cond===0))for(const r of[-1,1]){const o=s.x+r*s.len/2*Math.cos(s.a),a=s.z-r*s.len/2*Math.sin(s.a),c=Ti(o,a);c>=1.8&&c<=6&&Math.abs(o-n)<1.4&&i.push({x:o,z:a,side:Math.sign(a-or(o))})}return i.sort((s,r)=>Math.abs(s.x-n)-Math.abs(r.x-n)),i.length&&(n=i[0].x),[-1,1].map(s=>{const r=i.find(o=>o.side===s&&Math.abs(o.x-n)<1.4);return r?{x:r.x,z:r.z}:{x:n,z:or(n)+s*(jo+3)}})}const Ot=(e,t,n,i,s,r)=>({name:e,w:t,d:n,cost:i,upkeep:s,line:r}),de={trafficPost:{...Ot("Traffic police post",1,1,450,12),radius:8,policing:"1×1 · Directs queues and helps blocked drivers reverse within 8 m"},trafficHQ:{...Ot("Traffic police station",3,3,3200,75),radius:24,policing:"3×3 · Faster jam response and emergency priority within 24 m"},hall:{...Ot("Community hall",4,3,2400,45),benefit:"+8 satisfaction for homes citywide"},purifier:{...Ot("Air filtration centre",4,3,4900,90),radius:22,benefit:"Halves industrial and landfill air pollution at homes within 22 m"},farm:Ot("Farm",6,5,0,0),nightmarket:Ot("Night market",6,5,2600,60),teahouse:Ot("Night tea house",6,5,1800,42),theatre:Ot("Theatre",6,5,5800,130),cinema:Ot("Cinema",6,5,6500,155),comedy:Ot("Comedy club",5,4,3400,85),busstop:Ot("Bus stop",2,1,350,8),busstand:Ot("Bus stand",4,2,1600,42),metro:Ot("Subway station",3,2.4,4500,100),rail:Ot("Railway station",5,3,5400,120),university:Ot("University",8,6,9500,215),bank:Ot("Community bank",5,4,4600,95),landfill:Ot("Landfill",7,6,850,35),graveyard:Ot("Graveyard",6,5,3e3,75),school:Ot("School",6,5,6200,155),clinic:Ot("Health clinic",5,4,4300,120),sewer:Ot("Sewage pumping station",4,3,1350,27),water:Ot("Water tower",3.2,3.2,1400,48),solar:Ot("Solar array",5,4,2100,65),recycling:Ot("Recycling centre",4,3,1600,55),firehouse:Ot("Fire station",5,4,5500,160),pump:Ot("Flood pump",3,3,4200,105),shelter:Ot("Earthquake bunker",6,5,8500,190),factory:Ot("Factory",8,6,0,0),company:Ot("Company office",6,6,0,0),circle:Ot("Roundabout",10,10,6e3,70),bridge:Ot("Flyover",24,3.5,15e3,145),gate:Ot("Entrance gate",3.8,.65,950,12),flat:Ot("House",5,5,8e3,200),road:Ot("Road",0,3.32,120,3,!0),path:Ot("Walking pavement",0,1,60,1,!0),parking:Ot("Parking",5,3.4,1200,30),park:Ot("Park",7,7,3e3,80),store:Ot("Store",5,3.6,4500,100),security:Ot("Security post",2.4,2.4,2600,90),bin:Ot("Street bin",.68,.68,95,2),lamp:Ot("Roadside lamp",.8,.8,300,10),tree:Ot("Tree",1.4,1.4,150,2),bench:Ot("Bench",1.6,.8,200,3),fence:Ot("Fence",3,.4,120,1)},fs={asphalt:{name:"Asphalt",capacity:42,cost:120,upkeep:3,color:5067611},sand:{name:"Sand",capacity:18,cost:45,upkeep:5,color:14000984},gravel:{name:"Gravel",capacity:28,cost:80,upkeep:4,color:9471611},stone:{name:"Stone",cost:105,upkeep:3,capacity:30,color:9013375,pattern:1},brick:{name:"Brick",cost:95,upkeep:4,capacity:26,color:10772808,pattern:2},concrete:{name:"Concrete",cost:150,upkeep:2,capacity:42,color:11184543,pattern:3}},US=e=>e.highway?"Highway":e.special?e.special:e.rich?"Estate "+(e.roomsPerFloor?"apartments":"homes"):e.roomsPerFloor===5?"Apartment":e.type==="road"?fs[e.surface||"asphalt"].name+" road":de[e.type].name,oh=e=>e.type==="road"?fs[e.surface||"asphalt"]:de[e.type],ml=e=>(e.regional?4:e.generator?1.6:1)*(e.rich?1.5:1)*(e.unlock===5e3?3:e.unlock&&["store","parking","park"].includes(e.type)?1.7:1)*(e.roomsPerFloor===5?24e3:Math.round(oh(e).cost*(e.len?e.len/2:1))),zp=e=>e.fixed||e.feeder?0:e.units?200+85*(e.units.length-1):Math.round(oh(e).upkeep*(e.len?e.len/2:1)),ah=[[-32,-24,17],[32,30,14],[-6,-40,9],[42,-12,7],[-120,-26,9],[-78,42,13],[92,-15,10],[114,58,15],[-130,115,12],[45,129,11],[-8,90,10],[144,142,12]];function ec(e,t){let n=(Math.sin(e*.11)*Math.cos(t*.09)+Math.sin((e+t)*.06))*.8;const i=Ti(e,t);if(i<=1)return 0;n*=Math.min(1,(i-1)/6);const s=Math.max(0,Math.abs(e)-166,-t-60,t-166);return n+Math.min(1,(i-1)/6)*Math.min(1,s/24)*(7+3*Math.sin(e*.11+t*.07)+3*Math.cos(t*.24-e*.04)+1.3*Math.sin(e*.38-t*.13))}const Me=e=>e.regional?{w:8,d:6}:{w:e.lotW||e.len||de[e.type].w,d:e.highway?5.6:e.wide?5.52:e.lotD||de[e.type].d},Fp=[{type:"trafficHQ",group:"Services",special:de.trafficHQ.name,unlock:500},{type:"hall",group:"Services",special:de.hall.name,unlock:350},{type:"purifier",group:"Services",special:de.purifier.name,unlock:1250},{type:"solar",generator:!0,level:1,group:"Utilities",special:"Generator",unlock:50},{type:"water",regional:!0,level:1,group:"Utilities",special:"Water treatment plant",unlock:150},{type:"solar",regional:!0,level:1,group:"Utilities",special:"Solar power station",unlock:400},{unlock:800,type:"clinic",level:3,special:"General hospital",group:"Services"},{unlock:1e4,type:"park",level:5,special:"Centenary spire",group:"Outdoors"},{unlock:125,type:"store",special:"Market hall",level:3},{unlock:450,type:"park",special:"Festival gardens",level:3},{unlock:1400,type:"circle",group:"Roads",special:"Roundabout"},{unlock:2e3,type:"bridge",group:"Roads",special:"Flyover"},{unlock:6e3,type:"flat",special:"Sky residences",roomsPerFloor:5}];function Op(e,t,n,i,s,r){const o=t/2-.063,a=n/2-.063,c=r%2===0,l=[4679221,9661513,5666103,11838602][r],u=c?9865589:6772552;function f(v,g,m,d,x){const _=d-m;if(_<.14)return;const M=x?.235:.43,E=Math.ceil(_/1.32),w=(T,b,S,y)=>{const A=(m+d)/2;e(T,v?A:g,b,v?g:A,v?_:y,S,v?y:_)};w(l,M/2+.02,M,c?.12:.055),w(c?7574348:13745312,M+.026,.032,c?.108:.078);for(let T=v?0:1;T<=E;T++){if(!v&&x&&T===E&&!(g>0&&s!=null))continue;const b=m+_*T/E;e(u,v?b:g,(M+.08)/2,v?g:b,.095,M+.08,.095)}}f(!0,-a,-o,o,!1);for(const v of[-1,1]){const g=a-Math.min(2.04,n*.43);f(!1,v*o,-a,g,!1),f(!1,v*o,g,a,!0)}const h=[[i-.375,i+.375]];s!=null&&h.push([s-.68,s+.68]);let p=-o;for(const[v,g]of h)f(!0,a,p,v,!0),p=Math.max(p,g);f(!0,a,p,o,!0)}function Bp(e,t,n,i,s,r,o=!1){const a=[12499114,13288372,11973030,12762543,13156270],c=o?.009:.016,l=o?i*.076:Math.min(.44,i*.121),u=o?.1:Math.min(.48,s*.137),f=o?.25:.42;function h(p,v,g,m,d,x){const _=d?g:m,M=Math.max(1,Math.round(_/f)),E=_/M;e(7696228,p,r-.023,v,g,.026,m);for(let w=0;w<M;w++){const T=(w+.5)*E-_/2;e(a[(w*3+x)%a.length],p+(d?T:0),r-.011,v+(d?0:T),(d?E:g)-c,.022,(d?m:E)-c)}}for(const p of[-1,1])h(t,n+p*(s-u)/2,i,u,!0,1+p),h(t+p*(i-l)/2,n,l,s-2*u,!1,3+p)}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const gl="170",Hp=0,vu=1,Vp=2,ch=1,Gp=2,Rn=3,ei=0,Fe=1,an=2,Jn=0,ts=1,xu=2,yu=3,_u=4,Wp=5,mi=100,Xp=101,qp=102,jp=103,Yp=104,Zp=200,Jp=201,$p=202,Kp=203,nc=204,ic=205,Qp=206,tm=207,em=208,nm=209,im=210,sm=211,rm=212,om=213,am=214,sc=0,rc=1,oc=2,hs=3,ac=4,cc=5,lc=6,uc=7,vl=0,cm=1,lm=2,$n=0,um=1,fm=2,hm=3,dm=4,pm=5,mm=6,gm=7,lh=300,ds=301,ps=302,fc=303,hc=304,Yo=306,Ao=1e3,xi=1001,dc=1002,We=1003,vm=1004,Lr=1005,ln=1006,ca=1007,Zn=1008,Nn=1009,uh=1010,fh=1011,ar=1012,xl=1013,Si=1014,vn=1015,yr=1016,yl=1017,_l=1018,ms=1020,hh=35902,dh=1021,ph=1022,un=1023,mh=1024,gh=1025,es=1026,gs=1027,Ml=1028,Sl=1029,vh=1030,bl=1031,wl=1033,go=33776,vo=33777,xo=33778,yo=33779,pc=35840,mc=35841,gc=35842,vc=35843,xc=36196,yc=37492,_c=37496,Mc=37808,Sc=37809,bc=37810,wc=37811,Ec=37812,Tc=37813,Ac=37814,Cc=37815,Rc=37816,Pc=37817,Lc=37818,Ic=37819,Dc=37820,Uc=37821,_o=36492,Nc=36494,kc=36495,xh=36283,zc=36284,Fc=36285,Oc=36286,xm=3200,ym=3201,El=0,_m=1,Yn="",Ze="srgb",Ss="srgb-linear",Zo="linear",se="srgb",Di=7680,Mu=519,Mm=512,Sm=513,bm=514,yh=515,wm=516,Em=517,Tm=518,Am=519,Su=35044,NS=35048,bu="300 es",In=2e3,Co=2001;class bs{addEventListener(t,n){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(n)===-1&&i[t].push(n)}hasEventListener(t,n){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(n)!==-1}removeEventListener(t,n){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(n);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const Te=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let wu=1234567;const Xs=Math.PI/180,cr=180/Math.PI;function Ai(){const e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Te[e&255]+Te[e>>8&255]+Te[e>>16&255]+Te[e>>24&255]+"-"+Te[t&255]+Te[t>>8&255]+"-"+Te[t>>16&15|64]+Te[t>>24&255]+"-"+Te[n&63|128]+Te[n>>8&255]+"-"+Te[n>>16&255]+Te[n>>24&255]+Te[i&255]+Te[i>>8&255]+Te[i>>16&255]+Te[i>>24&255]).toLowerCase()}function Se(e,t,n){return Math.max(t,Math.min(n,e))}function Tl(e,t){return(e%t+t)%t}function Cm(e,t,n,i,s){return i+(e-t)*(s-i)/(n-t)}function Rm(e,t,n){return e!==t?(n-e)/(t-e):0}function qs(e,t,n){return(1-n)*e+n*t}function Pm(e,t,n,i){return qs(e,t,1-Math.exp(-n*i))}function Lm(e,t=1){return t-Math.abs(Tl(e,t*2)-t)}function Im(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function Dm(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function Um(e,t){return e+Math.floor(Math.random()*(t-e+1))}function Nm(e,t){return e+Math.random()*(t-e)}function km(e){return e*(.5-Math.random())}function zm(e){e!==void 0&&(wu=e);let t=wu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Fm(e){return e*Xs}function Om(e){return e*cr}function Bm(e){return(e&e-1)===0&&e!==0}function Hm(e){return Math.pow(2,Math.ceil(Math.log(e)/Math.LN2))}function Vm(e){return Math.pow(2,Math.floor(Math.log(e)/Math.LN2))}function Gm(e,t,n,i,s){const r=Math.cos,o=Math.sin,a=r(n/2),c=o(n/2),l=r((t+i)/2),u=o((t+i)/2),f=r((t-i)/2),h=o((t-i)/2),p=r((i-t)/2),v=o((i-t)/2);switch(s){case"XYX":e.set(a*u,c*f,c*h,a*l);break;case"YZY":e.set(c*h,a*u,c*f,a*l);break;case"ZXZ":e.set(c*f,c*h,a*u,a*l);break;case"XZX":e.set(a*u,c*v,c*p,a*l);break;case"YXY":e.set(c*p,a*u,c*v,a*l);break;case"ZYZ":e.set(c*v,c*p,a*u,a*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Zi(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw new Error("Invalid component type.")}}function Pe(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw new Error("Invalid component type.")}}const Mo={DEG2RAD:Xs,RAD2DEG:cr,generateUUID:Ai,clamp:Se,euclideanModulo:Tl,mapLinear:Cm,inverseLerp:Rm,lerp:qs,damp:Pm,pingpong:Lm,smoothstep:Im,smootherstep:Dm,randInt:Um,randFloat:Nm,randFloatSpread:km,seededRandom:zm,degToRad:Fm,radToDeg:Om,isPowerOfTwo:Bm,ceilPowerOfTwo:Hm,floorPowerOfTwo:Vm,setQuaternionFromProperEuler:Gm,normalize:Pe,denormalize:Zi};class pt{constructor(t=0,n=0){pt.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,n){return this.x=t,this.y=n,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,n){switch(t){case 0:this.x=n;break;case 1:this.y=n;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,n){return this.x=t.x+n.x,this.y=t.y+n.y,this}addScaledVector(t,n){return this.x+=t.x*n,this.y+=t.y*n,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,n){return this.x=t.x-n.x,this.y=t.y-n.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const n=this.x,i=this.y,s=t.elements;return this.x=s[0]*n+s[3]*i+s[6],this.y=s[1]*n+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,n){return this.x=Math.max(t.x,Math.min(n.x,this.x)),this.y=Math.max(t.y,Math.min(n.y,this.y)),this}clampScalar(t,n){return this.x=Math.max(t,Math.min(n,this.x)),this.y=Math.max(t,Math.min(n,this.y)),this}clampLength(t,n){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(n,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const n=Math.sqrt(this.lengthSq()*t.lengthSq());if(n===0)return Math.PI/2;const i=this.dot(t)/n;return Math.acos(Se(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const n=this.x-t.x,i=this.y-t.y;return n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,n){return this.x+=(t.x-this.x)*n,this.y+=(t.y-this.y)*n,this}lerpVectors(t,n,i){return this.x=t.x+(n.x-t.x)*i,this.y=t.y+(n.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,n=0){return this.x=t[n],this.y=t[n+1],this}toArray(t=[],n=0){return t[n]=this.x,t[n+1]=this.y,t}fromBufferAttribute(t,n){return this.x=t.getX(n),this.y=t.getY(n),this}rotateAround(t,n){const i=Math.cos(n),s=Math.sin(n),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*s+t.x,this.y=r*s+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ht{constructor(t,n,i,s,r,o,a,c,l){Ht.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,i,s,r,o,a,c,l)}set(t,n,i,s,r,o,a,c,l){const u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=n,u[4]=r,u[5]=c,u[6]=i,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const n=this.elements,i=t.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],this}extractBasis(t,n,i){return t.setFromMatrix3Column(this,0),n.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const n=t.elements;return this.set(n[0],n[4],n[8],n[1],n[5],n[9],n[2],n[6],n[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,n){const i=t.elements,s=n.elements,r=this.elements,o=i[0],a=i[3],c=i[6],l=i[1],u=i[4],f=i[7],h=i[2],p=i[5],v=i[8],g=s[0],m=s[3],d=s[6],x=s[1],_=s[4],M=s[7],E=s[2],w=s[5],T=s[8];return r[0]=o*g+a*x+c*E,r[3]=o*m+a*_+c*w,r[6]=o*d+a*M+c*T,r[1]=l*g+u*x+f*E,r[4]=l*m+u*_+f*w,r[7]=l*d+u*M+f*T,r[2]=h*g+p*x+v*E,r[5]=h*m+p*_+v*w,r[8]=h*d+p*M+v*T,this}multiplyScalar(t){const n=this.elements;return n[0]*=t,n[3]*=t,n[6]*=t,n[1]*=t,n[4]*=t,n[7]*=t,n[2]*=t,n[5]*=t,n[8]*=t,this}determinant(){const t=this.elements,n=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return n*o*u-n*a*l-i*r*u+i*a*c+s*r*l-s*o*c}invert(){const t=this.elements,n=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],f=u*o-a*l,h=a*c-u*r,p=l*r-o*c,v=n*f+i*h+s*p;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/v;return t[0]=f*g,t[1]=(s*l-u*i)*g,t[2]=(a*i-s*o)*g,t[3]=h*g,t[4]=(u*n-s*c)*g,t[5]=(s*r-a*n)*g,t[6]=p*g,t[7]=(i*c-l*n)*g,t[8]=(o*n-i*r)*g,this}transpose(){let t;const n=this.elements;return t=n[1],n[1]=n[3],n[3]=t,t=n[2],n[2]=n[6],n[6]=t,t=n[5],n[5]=n[7],n[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const n=this.elements;return t[0]=n[0],t[1]=n[3],t[2]=n[6],t[3]=n[1],t[4]=n[4],t[5]=n[7],t[6]=n[2],t[7]=n[5],t[8]=n[8],this}setUvTransform(t,n,i,s,r,o,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+n,0,0,1),this}scale(t,n){return this.premultiply(la.makeScale(t,n)),this}rotate(t){return this.premultiply(la.makeRotation(-t)),this}translate(t,n){return this.premultiply(la.makeTranslation(t,n)),this}makeTranslation(t,n){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,n,0,0,1),this}makeRotation(t){const n=Math.cos(t),i=Math.sin(t);return this.set(n,-i,0,i,n,0,0,0,1),this}makeScale(t,n){return this.set(t,0,0,0,n,0,0,0,1),this}equals(t){const n=this.elements,i=t.elements;for(let s=0;s<9;s++)if(n[s]!==i[s])return!1;return!0}fromArray(t,n=0){for(let i=0;i<9;i++)this.elements[i]=t[i+n];return this}toArray(t=[],n=0){const i=this.elements;return t[n]=i[0],t[n+1]=i[1],t[n+2]=i[2],t[n+3]=i[3],t[n+4]=i[4],t[n+5]=i[5],t[n+6]=i[6],t[n+7]=i[7],t[n+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const la=new Ht;function _h(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Ro(e){return document.createElementNS("http://www.w3.org/1999/xhtml",e)}function Wm(){const e=Ro("canvas");return e.style.display="block",e}const Eu={};function Hs(e){e in Eu||(Eu[e]=!0,console.warn(e))}function Xm(e,t,n){return new Promise(function(i,s){function r(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:s();break;case e.TIMEOUT_EXPIRED:setTimeout(r,n);break;default:i()}}setTimeout(r,n)})}function qm(e){const t=e.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function jm(e){const t=e.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Jt={enabled:!0,workingColorSpace:Ss,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===se&&(e.r=Un(e.r),e.g=Un(e.g),e.b=Un(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===se&&(e.r=ns(e.r),e.g=ns(e.g),e.b=ns(e.b))),e},fromWorkingColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},toWorkingColorSpace:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===Yn?Zo:this.spaces[e].transfer},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}};function Un(e){return e<.04045?e*.0773993808:Math.pow(e*.9478672986+.0521327014,2.4)}function ns(e){return e<.0031308?e*12.92:1.055*Math.pow(e,.41666)-.055}const Tu=[.64,.33,.3,.6,.15,.06],Au=[.2126,.7152,.0722],Cu=[.3127,.329],Ru=new Ht().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Pu=new Ht().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Jt.define({[Ss]:{primaries:Tu,whitePoint:Cu,transfer:Zo,toXYZ:Ru,fromXYZ:Pu,luminanceCoefficients:Au,workingColorSpaceConfig:{unpackColorSpace:Ze},outputColorSpaceConfig:{drawingBufferColorSpace:Ze}},[Ze]:{primaries:Tu,whitePoint:Cu,transfer:se,toXYZ:Ru,fromXYZ:Pu,luminanceCoefficients:Au,outputColorSpaceConfig:{drawingBufferColorSpace:Ze}}});let Ui;class Ym{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ui===void 0&&(Ui=Ro("canvas")),Ui.width=t.width,Ui.height=t.height;const i=Ui.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Ui}return n.width>2048||n.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),n.toDataURL("image/jpeg",.6)):n.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const n=Ro("canvas");n.width=t.width,n.height=t.height;const i=n.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const s=i.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Un(r[o]/255)*255;return i.putImageData(s,0,0),n}else if(t.data){const n=t.data.slice(0);for(let i=0;i<n.length;i++)n instanceof Uint8Array||n instanceof Uint8ClampedArray?n[i]=Math.floor(Un(n[i]/255)*255):n[i]=Un(n[i]);return{data:n,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Zm=0;class Mh{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Zm++}),this.uuid=Ai(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const n=t===void 0||typeof t=="string";if(!n&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(ua(s[o].image)):r.push(ua(s[o]))}else r=ua(s);i.url=r}return n||(t.images[this.uuid]=i),i}}function ua(e){return typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap?Ym.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Jm=0;class Re extends bs{constructor(t=Re.DEFAULT_IMAGE,n=Re.DEFAULT_MAPPING,i=xi,s=xi,r=ln,o=Zn,a=un,c=Nn,l=Re.DEFAULT_ANISOTROPY,u=Yn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Jm++}),this.uuid=Ai(),this.name="",this.source=new Mh(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new pt(0,0),this.repeat=new pt(1,1),this.center=new pt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ht,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const n=t===void 0||typeof t=="string";if(!n&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),n||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==lh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ao:t.x=t.x-Math.floor(t.x);break;case xi:t.x=t.x<0?0:1;break;case dc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ao:t.y=t.y-Math.floor(t.y);break;case xi:t.y=t.y<0?0:1;break;case dc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Re.DEFAULT_IMAGE=null;Re.DEFAULT_MAPPING=lh;Re.DEFAULT_ANISOTROPY=1;class re{constructor(t=0,n=0,i=0,s=1){re.prototype.isVector4=!0,this.x=t,this.y=n,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,n,i,s){return this.x=t,this.y=n,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,n){switch(t){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;case 3:this.w=n;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,n){return this.x=t.x+n.x,this.y=t.y+n.y,this.z=t.z+n.z,this.w=t.w+n.w,this}addScaledVector(t,n){return this.x+=t.x*n,this.y+=t.y*n,this.z+=t.z*n,this.w+=t.w*n,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,n){return this.x=t.x-n.x,this.y=t.y-n.y,this.z=t.z-n.z,this.w=t.w-n.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const n=this.x,i=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*n+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*n+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*n+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*n+o[7]*i+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const n=Math.sqrt(1-t.w*t.w);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let n,i,s,r;const c=t.elements,l=c[0],u=c[4],f=c[8],h=c[1],p=c[5],v=c[9],g=c[2],m=c[6],d=c[10];if(Math.abs(u-h)<.01&&Math.abs(f-g)<.01&&Math.abs(v-m)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+g)<.1&&Math.abs(v+m)<.1&&Math.abs(l+p+d-3)<.1)return this.set(1,0,0,0),this;n=Math.PI;const _=(l+1)/2,M=(p+1)/2,E=(d+1)/2,w=(u+h)/4,T=(f+g)/4,b=(v+m)/4;return _>M&&_>E?_<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(_),s=w/i,r=T/i):M>E?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=w/s,r=b/s):E<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),i=T/r,s=b/r),this.set(i,s,r,n),this}let x=Math.sqrt((m-v)*(m-v)+(f-g)*(f-g)+(h-u)*(h-u));return Math.abs(x)<.001&&(x=1),this.x=(m-v)/x,this.y=(f-g)/x,this.z=(h-u)/x,this.w=Math.acos((l+p+d-1)/2),this}setFromMatrixPosition(t){const n=t.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this.w=n[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,n){return this.x=Math.max(t.x,Math.min(n.x,this.x)),this.y=Math.max(t.y,Math.min(n.y,this.y)),this.z=Math.max(t.z,Math.min(n.z,this.z)),this.w=Math.max(t.w,Math.min(n.w,this.w)),this}clampScalar(t,n){return this.x=Math.max(t,Math.min(n,this.x)),this.y=Math.max(t,Math.min(n,this.y)),this.z=Math.max(t,Math.min(n,this.z)),this.w=Math.max(t,Math.min(n,this.w)),this}clampLength(t,n){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(n,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,n){return this.x+=(t.x-this.x)*n,this.y+=(t.y-this.y)*n,this.z+=(t.z-this.z)*n,this.w+=(t.w-this.w)*n,this}lerpVectors(t,n,i){return this.x=t.x+(n.x-t.x)*i,this.y=t.y+(n.y-t.y)*i,this.z=t.z+(n.z-t.z)*i,this.w=t.w+(n.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,n=0){return this.x=t[n],this.y=t[n+1],this.z=t[n+2],this.w=t[n+3],this}toArray(t=[],n=0){return t[n]=this.x,t[n+1]=this.y,t[n+2]=this.z,t[n+3]=this.w,t}fromBufferAttribute(t,n){return this.x=t.getX(n),this.y=t.getY(n),this.z=t.getZ(n),this.w=t.getW(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class $m extends bs{constructor(t=1,n=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=n,this.depth=1,this.scissor=new re(0,0,t,n),this.scissorTest=!1,this.viewport=new re(0,0,t,n);const s={width:t,height:n,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ln,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const r=new Re(s,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];const o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,n,i=1){if(this.width!==t||this.height!==n||this.depth!==i){this.width=t,this.height=n,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=n,this.textures[s].image.depth=i;this.dispose()}this.viewport.set(0,0,t,n),this.scissor.set(0,0,t,n)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,s=t.textures.length;i<s;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;const n=Object.assign({},t.texture.image);return this.texture.source=new Mh(n),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class bi extends $m{constructor(t=1,n=1,i={}){super(t,n,i),this.isWebGLRenderTarget=!0}}class Sh extends Re{constructor(t=null,n=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:n,height:i,depth:s},this.magFilter=We,this.minFilter=We,this.wrapR=xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Km extends Re{constructor(t=null,n=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:n,height:i,depth:s},this.magFilter=We,this.minFilter=We,this.wrapR=xi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class _r{constructor(t=0,n=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=n,this._z=i,this._w=s}static slerpFlat(t,n,i,s,r,o,a){let c=i[s+0],l=i[s+1],u=i[s+2],f=i[s+3];const h=r[o+0],p=r[o+1],v=r[o+2],g=r[o+3];if(a===0){t[n+0]=c,t[n+1]=l,t[n+2]=u,t[n+3]=f;return}if(a===1){t[n+0]=h,t[n+1]=p,t[n+2]=v,t[n+3]=g;return}if(f!==g||c!==h||l!==p||u!==v){let m=1-a;const d=c*h+l*p+u*v+f*g,x=d>=0?1:-1,_=1-d*d;if(_>Number.EPSILON){const E=Math.sqrt(_),w=Math.atan2(E,d*x);m=Math.sin(m*w)/E,a=Math.sin(a*w)/E}const M=a*x;if(c=c*m+h*M,l=l*m+p*M,u=u*m+v*M,f=f*m+g*M,m===1-a){const E=1/Math.sqrt(c*c+l*l+u*u+f*f);c*=E,l*=E,u*=E,f*=E}}t[n]=c,t[n+1]=l,t[n+2]=u,t[n+3]=f}static multiplyQuaternionsFlat(t,n,i,s,r,o){const a=i[s],c=i[s+1],l=i[s+2],u=i[s+3],f=r[o],h=r[o+1],p=r[o+2],v=r[o+3];return t[n]=a*v+u*f+c*p-l*h,t[n+1]=c*v+u*h+l*f-a*p,t[n+2]=l*v+u*p+a*h-c*f,t[n+3]=u*v-a*f-c*h-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,n,i,s){return this._x=t,this._y=n,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,n=!0){const i=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(i/2),u=a(s/2),f=a(r/2),h=c(i/2),p=c(s/2),v=c(r/2);switch(o){case"XYZ":this._x=h*u*f+l*p*v,this._y=l*p*f-h*u*v,this._z=l*u*v+h*p*f,this._w=l*u*f-h*p*v;break;case"YXZ":this._x=h*u*f+l*p*v,this._y=l*p*f-h*u*v,this._z=l*u*v-h*p*f,this._w=l*u*f+h*p*v;break;case"ZXY":this._x=h*u*f-l*p*v,this._y=l*p*f+h*u*v,this._z=l*u*v+h*p*f,this._w=l*u*f-h*p*v;break;case"ZYX":this._x=h*u*f-l*p*v,this._y=l*p*f+h*u*v,this._z=l*u*v-h*p*f,this._w=l*u*f+h*p*v;break;case"YZX":this._x=h*u*f+l*p*v,this._y=l*p*f+h*u*v,this._z=l*u*v-h*p*f,this._w=l*u*f-h*p*v;break;case"XZY":this._x=h*u*f-l*p*v,this._y=l*p*f-h*u*v,this._z=l*u*v+h*p*f,this._w=l*u*f+h*p*v;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return n===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,n){const i=n/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const n=t.elements,i=n[0],s=n[4],r=n[8],o=n[1],a=n[5],c=n[9],l=n[2],u=n[6],f=n[10],h=i+a+f;if(h>0){const p=.5/Math.sqrt(h+1);this._w=.25/p,this._x=(u-c)*p,this._y=(r-l)*p,this._z=(o-s)*p}else if(i>a&&i>f){const p=2*Math.sqrt(1+i-a-f);this._w=(u-c)/p,this._x=.25*p,this._y=(s+o)/p,this._z=(r+l)/p}else if(a>f){const p=2*Math.sqrt(1+a-i-f);this._w=(r-l)/p,this._x=(s+o)/p,this._y=.25*p,this._z=(c+u)/p}else{const p=2*Math.sqrt(1+f-i-a);this._w=(o-s)/p,this._x=(r+l)/p,this._y=(c+u)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,n){let i=t.dot(n)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*n.z-t.z*n.y,this._y=t.z*n.x-t.x*n.z,this._z=t.x*n.y-t.y*n.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Se(this.dot(t),-1,1)))}rotateTowards(t,n){const i=this.angleTo(t);if(i===0)return this;const s=Math.min(1,n/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,n){const i=t._x,s=t._y,r=t._z,o=t._w,a=n._x,c=n._y,l=n._z,u=n._w;return this._x=i*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-i*l,this._z=r*u+o*l+i*c-s*a,this._w=o*u-i*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,n){if(n===0)return this;if(n===1)return this.copy(t);const i=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+i*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=i,this._y=s,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const p=1-n;return this._w=p*o+n*this._w,this._x=p*i+n*this._x,this._y=p*s+n*this._y,this._z=p*r+n*this._z,this.normalize(),this}const l=Math.sqrt(c),u=Math.atan2(l,a),f=Math.sin((1-n)*u)/l,h=Math.sin(n*u)/l;return this._w=o*f+this._w*h,this._x=i*f+this._x*h,this._y=s*f+this._y*h,this._z=r*f+this._z*h,this._onChangeCallback(),this}slerpQuaternions(t,n,i){return this.copy(t).slerp(n,i)}random(){const t=2*Math.PI*Math.random(),n=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(n),r*Math.cos(n))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,n=0){return this._x=t[n],this._y=t[n+1],this._z=t[n+2],this._w=t[n+3],this._onChangeCallback(),this}toArray(t=[],n=0){return t[n]=this._x,t[n+1]=this._y,t[n+2]=this._z,t[n+3]=this._w,t}fromBufferAttribute(t,n){return this._x=t.getX(n),this._y=t.getY(n),this._z=t.getZ(n),this._w=t.getW(n),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class N{constructor(t=0,n=0,i=0){N.prototype.isVector3=!0,this.x=t,this.y=n,this.z=i}set(t,n,i){return i===void 0&&(i=this.z),this.x=t,this.y=n,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,n){switch(t){case 0:this.x=n;break;case 1:this.y=n;break;case 2:this.z=n;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,n){return this.x=t.x+n.x,this.y=t.y+n.y,this.z=t.z+n.z,this}addScaledVector(t,n){return this.x+=t.x*n,this.y+=t.y*n,this.z+=t.z*n,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,n){return this.x=t.x-n.x,this.y=t.y-n.y,this.z=t.z-n.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,n){return this.x=t.x*n.x,this.y=t.y*n.y,this.z=t.z*n.z,this}applyEuler(t){return this.applyQuaternion(Lu.setFromEuler(t))}applyAxisAngle(t,n){return this.applyQuaternion(Lu.setFromAxisAngle(t,n))}applyMatrix3(t){const n=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*n+r[3]*i+r[6]*s,this.y=r[1]*n+r[4]*i+r[7]*s,this.z=r[2]*n+r[5]*i+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const n=this.x,i=this.y,s=this.z,r=t.elements,o=1/(r[3]*n+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*n+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*n+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*n+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(t){const n=this.x,i=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*i),u=2*(a*n-r*s),f=2*(r*i-o*n);return this.x=n+c*l+o*f-a*u,this.y=i+c*u+a*l-r*f,this.z=s+c*f+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const n=this.x,i=this.y,s=this.z,r=t.elements;return this.x=r[0]*n+r[4]*i+r[8]*s,this.y=r[1]*n+r[5]*i+r[9]*s,this.z=r[2]*n+r[6]*i+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,n){return this.x=Math.max(t.x,Math.min(n.x,this.x)),this.y=Math.max(t.y,Math.min(n.y,this.y)),this.z=Math.max(t.z,Math.min(n.z,this.z)),this}clampScalar(t,n){return this.x=Math.max(t,Math.min(n,this.x)),this.y=Math.max(t,Math.min(n,this.y)),this.z=Math.max(t,Math.min(n,this.z)),this}clampLength(t,n){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(n,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,n){return this.x+=(t.x-this.x)*n,this.y+=(t.y-this.y)*n,this.z+=(t.z-this.z)*n,this}lerpVectors(t,n,i){return this.x=t.x+(n.x-t.x)*i,this.y=t.y+(n.y-t.y)*i,this.z=t.z+(n.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,n){const i=t.x,s=t.y,r=t.z,o=n.x,a=n.y,c=n.z;return this.x=s*c-r*a,this.y=r*o-i*c,this.z=i*a-s*o,this}projectOnVector(t){const n=t.lengthSq();if(n===0)return this.set(0,0,0);const i=t.dot(this)/n;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return fa.copy(this).projectOnVector(t),this.sub(fa)}reflect(t){return this.sub(fa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const n=Math.sqrt(this.lengthSq()*t.lengthSq());if(n===0)return Math.PI/2;const i=this.dot(t)/n;return Math.acos(Se(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const n=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return n*n+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,n,i){const s=Math.sin(n)*t;return this.x=s*Math.sin(i),this.y=Math.cos(n)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,n,i){return this.x=t*Math.sin(n),this.y=i,this.z=t*Math.cos(n),this}setFromMatrixPosition(t){const n=t.elements;return this.x=n[12],this.y=n[13],this.z=n[14],this}setFromMatrixScale(t){const n=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=n,this.y=i,this.z=s,this}setFromMatrixColumn(t,n){return this.fromArray(t.elements,n*4)}setFromMatrix3Column(t,n){return this.fromArray(t.elements,n*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,n=0){return this.x=t[n],this.y=t[n+1],this.z=t[n+2],this}toArray(t=[],n=0){return t[n]=this.x,t[n+1]=this.y,t[n+2]=this.z,t}fromBufferAttribute(t,n){return this.x=t.getX(n),this.y=t.getY(n),this.z=t.getZ(n),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,n=Math.random()*2-1,i=Math.sqrt(1-n*n);return this.x=i*Math.cos(t),this.y=n,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const fa=new N,Lu=new _r;class Ci{constructor(t=new N(1/0,1/0,1/0),n=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=n}set(t,n){return this.min.copy(t),this.max.copy(n),this}setFromArray(t){this.makeEmpty();for(let n=0,i=t.length;n<i;n+=3)this.expandByPoint(nn.fromArray(t,n));return this}setFromBufferAttribute(t){this.makeEmpty();for(let n=0,i=t.count;n<i;n++)this.expandByPoint(nn.fromBufferAttribute(t,n));return this}setFromPoints(t){this.makeEmpty();for(let n=0,i=t.length;n<i;n++)this.expandByPoint(t[n]);return this}setFromCenterAndSize(t,n){const i=nn.copy(n).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,n=!1){return this.makeEmpty(),this.expandByObject(t,n)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,n=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(n===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,nn):nn.fromBufferAttribute(r,o),nn.applyMatrix4(t.matrixWorld),this.expandByPoint(nn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ir.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ir.copy(i.boundingBox)),Ir.applyMatrix4(t.matrixWorld),this.union(Ir)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],n);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,n){return n.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,nn),nn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let n,i;return t.normal.x>0?(n=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(n=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(n+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(n+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(n+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(n+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),n<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Rs),Dr.subVectors(this.max,Rs),Ni.subVectors(t.a,Rs),ki.subVectors(t.b,Rs),zi.subVectors(t.c,Rs),On.subVectors(ki,Ni),Bn.subVectors(zi,ki),oi.subVectors(Ni,zi);let n=[0,-On.z,On.y,0,-Bn.z,Bn.y,0,-oi.z,oi.y,On.z,0,-On.x,Bn.z,0,-Bn.x,oi.z,0,-oi.x,-On.y,On.x,0,-Bn.y,Bn.x,0,-oi.y,oi.x,0];return!ha(n,Ni,ki,zi,Dr)||(n=[1,0,0,0,1,0,0,0,1],!ha(n,Ni,ki,zi,Dr))?!1:(Ur.crossVectors(On,Bn),n=[Ur.x,Ur.y,Ur.z],ha(n,Ni,ki,zi,Dr))}clampPoint(t,n){return n.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,nn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(nn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(wn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),wn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),wn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),wn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),wn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),wn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),wn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),wn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(wn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const wn=[new N,new N,new N,new N,new N,new N,new N,new N],nn=new N,Ir=new Ci,Ni=new N,ki=new N,zi=new N,On=new N,Bn=new N,oi=new N,Rs=new N,Dr=new N,Ur=new N,ai=new N;function ha(e,t,n,i,s){for(let r=0,o=e.length-3;r<=o;r+=3){ai.fromArray(e,r);const a=s.x*Math.abs(ai.x)+s.y*Math.abs(ai.y)+s.z*Math.abs(ai.z),c=t.dot(ai),l=n.dot(ai),u=i.dot(ai);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}const Qm=new Ci,Ps=new N,da=new N;class Ri{constructor(t=new N,n=-1){this.isSphere=!0,this.center=t,this.radius=n}set(t,n){return this.center.copy(t),this.radius=n,this}setFromPoints(t,n){const i=this.center;n!==void 0?i.copy(n):Qm.setFromPoints(t).getCenter(i);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const n=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=n*n}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,n){const i=this.center.distanceToSquared(t);return n.copy(t),i>this.radius*this.radius&&(n.sub(this.center).normalize(),n.multiplyScalar(this.radius).add(this.center)),n}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Ps.subVectors(t,this.center);const n=Ps.lengthSq();if(n>this.radius*this.radius){const i=Math.sqrt(n),s=(i-this.radius)*.5;this.center.addScaledVector(Ps,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(da.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Ps.copy(t.center).add(da)),this.expandByPoint(Ps.copy(t.center).sub(da))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const En=new N,pa=new N,Nr=new N,Hn=new N,ma=new N,kr=new N,ga=new N;class Jo{constructor(t=new N,n=new N(0,0,-1)){this.origin=t,this.direction=n}set(t,n){return this.origin.copy(t),this.direction.copy(n),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,n){return n.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,En)),this}closestPointToPoint(t,n){n.subVectors(t,this.origin);const i=n.dot(this.direction);return i<0?n.copy(this.origin):n.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const n=En.subVectors(t,this.origin).dot(this.direction);return n<0?this.origin.distanceToSquared(t):(En.copy(this.origin).addScaledVector(this.direction,n),En.distanceToSquared(t))}distanceSqToSegment(t,n,i,s){pa.copy(t).add(n).multiplyScalar(.5),Nr.copy(n).sub(t).normalize(),Hn.copy(this.origin).sub(pa);const r=t.distanceTo(n)*.5,o=-this.direction.dot(Nr),a=Hn.dot(this.direction),c=-Hn.dot(Nr),l=Hn.lengthSq(),u=Math.abs(1-o*o);let f,h,p,v;if(u>0)if(f=o*c-a,h=o*a-c,v=r*u,f>=0)if(h>=-v)if(h<=v){const g=1/u;f*=g,h*=g,p=f*(f+o*h+2*a)+h*(o*f+h+2*c)+l}else h=r,f=Math.max(0,-(o*h+a)),p=-f*f+h*(h+2*c)+l;else h=-r,f=Math.max(0,-(o*h+a)),p=-f*f+h*(h+2*c)+l;else h<=-v?(f=Math.max(0,-(-o*r+a)),h=f>0?-r:Math.min(Math.max(-r,-c),r),p=-f*f+h*(h+2*c)+l):h<=v?(f=0,h=Math.min(Math.max(-r,-c),r),p=h*(h+2*c)+l):(f=Math.max(0,-(o*r+a)),h=f>0?r:Math.min(Math.max(-r,-c),r),p=-f*f+h*(h+2*c)+l);else h=o>0?-r:r,f=Math.max(0,-(o*h+a)),p=-f*f+h*(h+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(pa).addScaledVector(Nr,h),p}intersectSphere(t,n){En.subVectors(t.center,this.origin);const i=En.dot(this.direction),s=En.dot(En)-i*i,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=i-o,c=i+o;return c<0?null:a<0?this.at(c,n):this.at(a,n)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const n=t.normal.dot(this.direction);if(n===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/n;return i>=0?i:null}intersectPlane(t,n){const i=this.distanceToPlane(t);return i===null?null:this.at(i,n)}intersectsPlane(t){const n=t.distanceToPoint(this.origin);return n===0||t.normal.dot(this.direction)*n<0}intersectBox(t,n){let i,s,r,o,a,c;const l=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return l>=0?(i=(t.min.x-h.x)*l,s=(t.max.x-h.x)*l):(i=(t.max.x-h.x)*l,s=(t.min.x-h.x)*l),u>=0?(r=(t.min.y-h.y)*u,o=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,o=(t.min.y-h.y)*u),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(t.min.z-h.z)*f,c=(t.max.z-h.z)*f):(a=(t.max.z-h.z)*f,c=(t.min.z-h.z)*f),i>c||a>s)||((a>i||i!==i)&&(i=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(i>=0?i:s,n)}intersectsBox(t){return this.intersectBox(t,En)!==null}intersectTriangle(t,n,i,s,r){ma.subVectors(n,t),kr.subVectors(i,t),ga.crossVectors(ma,kr);let o=this.direction.dot(ga),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Hn.subVectors(this.origin,t);const c=a*this.direction.dot(kr.crossVectors(Hn,kr));if(c<0)return null;const l=a*this.direction.dot(ma.cross(Hn));if(l<0||c+l>o)return null;const u=-a*Hn.dot(ga);return u<0?null:this.at(u/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class te{constructor(t,n,i,s,r,o,a,c,l,u,f,h,p,v,g,m){te.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,i,s,r,o,a,c,l,u,f,h,p,v,g,m)}set(t,n,i,s,r,o,a,c,l,u,f,h,p,v,g,m){const d=this.elements;return d[0]=t,d[4]=n,d[8]=i,d[12]=s,d[1]=r,d[5]=o,d[9]=a,d[13]=c,d[2]=l,d[6]=u,d[10]=f,d[14]=h,d[3]=p,d[7]=v,d[11]=g,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new te().fromArray(this.elements)}copy(t){const n=this.elements,i=t.elements;return n[0]=i[0],n[1]=i[1],n[2]=i[2],n[3]=i[3],n[4]=i[4],n[5]=i[5],n[6]=i[6],n[7]=i[7],n[8]=i[8],n[9]=i[9],n[10]=i[10],n[11]=i[11],n[12]=i[12],n[13]=i[13],n[14]=i[14],n[15]=i[15],this}copyPosition(t){const n=this.elements,i=t.elements;return n[12]=i[12],n[13]=i[13],n[14]=i[14],this}setFromMatrix3(t){const n=t.elements;return this.set(n[0],n[3],n[6],0,n[1],n[4],n[7],0,n[2],n[5],n[8],0,0,0,0,1),this}extractBasis(t,n,i){return t.setFromMatrixColumn(this,0),n.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,n,i){return this.set(t.x,n.x,i.x,0,t.y,n.y,i.y,0,t.z,n.z,i.z,0,0,0,0,1),this}extractRotation(t){const n=this.elements,i=t.elements,s=1/Fi.setFromMatrixColumn(t,0).length(),r=1/Fi.setFromMatrixColumn(t,1).length(),o=1/Fi.setFromMatrixColumn(t,2).length();return n[0]=i[0]*s,n[1]=i[1]*s,n[2]=i[2]*s,n[3]=0,n[4]=i[4]*r,n[5]=i[5]*r,n[6]=i[6]*r,n[7]=0,n[8]=i[8]*o,n[9]=i[9]*o,n[10]=i[10]*o,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromEuler(t){const n=this.elements,i=t.x,s=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){const h=o*u,p=o*f,v=a*u,g=a*f;n[0]=c*u,n[4]=-c*f,n[8]=l,n[1]=p+v*l,n[5]=h-g*l,n[9]=-a*c,n[2]=g-h*l,n[6]=v+p*l,n[10]=o*c}else if(t.order==="YXZ"){const h=c*u,p=c*f,v=l*u,g=l*f;n[0]=h+g*a,n[4]=v*a-p,n[8]=o*l,n[1]=o*f,n[5]=o*u,n[9]=-a,n[2]=p*a-v,n[6]=g+h*a,n[10]=o*c}else if(t.order==="ZXY"){const h=c*u,p=c*f,v=l*u,g=l*f;n[0]=h-g*a,n[4]=-o*f,n[8]=v+p*a,n[1]=p+v*a,n[5]=o*u,n[9]=g-h*a,n[2]=-o*l,n[6]=a,n[10]=o*c}else if(t.order==="ZYX"){const h=o*u,p=o*f,v=a*u,g=a*f;n[0]=c*u,n[4]=v*l-p,n[8]=h*l+g,n[1]=c*f,n[5]=g*l+h,n[9]=p*l-v,n[2]=-l,n[6]=a*c,n[10]=o*c}else if(t.order==="YZX"){const h=o*c,p=o*l,v=a*c,g=a*l;n[0]=c*u,n[4]=g-h*f,n[8]=v*f+p,n[1]=f,n[5]=o*u,n[9]=-a*u,n[2]=-l*u,n[6]=p*f+v,n[10]=h-g*f}else if(t.order==="XZY"){const h=o*c,p=o*l,v=a*c,g=a*l;n[0]=c*u,n[4]=-f,n[8]=l*u,n[1]=h*f+g,n[5]=o*u,n[9]=p*f-v,n[2]=v*f-p,n[6]=a*u,n[10]=g*f+h}return n[3]=0,n[7]=0,n[11]=0,n[12]=0,n[13]=0,n[14]=0,n[15]=1,this}makeRotationFromQuaternion(t){return this.compose(t0,t,e0)}lookAt(t,n,i){const s=this.elements;return He.subVectors(t,n),He.lengthSq()===0&&(He.z=1),He.normalize(),Vn.crossVectors(i,He),Vn.lengthSq()===0&&(Math.abs(i.z)===1?He.x+=1e-4:He.z+=1e-4,He.normalize(),Vn.crossVectors(i,He)),Vn.normalize(),zr.crossVectors(He,Vn),s[0]=Vn.x,s[4]=zr.x,s[8]=He.x,s[1]=Vn.y,s[5]=zr.y,s[9]=He.y,s[2]=Vn.z,s[6]=zr.z,s[10]=He.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,n){const i=t.elements,s=n.elements,r=this.elements,o=i[0],a=i[4],c=i[8],l=i[12],u=i[1],f=i[5],h=i[9],p=i[13],v=i[2],g=i[6],m=i[10],d=i[14],x=i[3],_=i[7],M=i[11],E=i[15],w=s[0],T=s[4],b=s[8],S=s[12],y=s[1],A=s[5],L=s[9],D=s[13],k=s[2],I=s[6],H=s[10],q=s[14],F=s[3],j=s[7],et=s[11],Y=s[15];return r[0]=o*w+a*y+c*k+l*F,r[4]=o*T+a*A+c*I+l*j,r[8]=o*b+a*L+c*H+l*et,r[12]=o*S+a*D+c*q+l*Y,r[1]=u*w+f*y+h*k+p*F,r[5]=u*T+f*A+h*I+p*j,r[9]=u*b+f*L+h*H+p*et,r[13]=u*S+f*D+h*q+p*Y,r[2]=v*w+g*y+m*k+d*F,r[6]=v*T+g*A+m*I+d*j,r[10]=v*b+g*L+m*H+d*et,r[14]=v*S+g*D+m*q+d*Y,r[3]=x*w+_*y+M*k+E*F,r[7]=x*T+_*A+M*I+E*j,r[11]=x*b+_*L+M*H+E*et,r[15]=x*S+_*D+M*q+E*Y,this}multiplyScalar(t){const n=this.elements;return n[0]*=t,n[4]*=t,n[8]*=t,n[12]*=t,n[1]*=t,n[5]*=t,n[9]*=t,n[13]*=t,n[2]*=t,n[6]*=t,n[10]*=t,n[14]*=t,n[3]*=t,n[7]*=t,n[11]*=t,n[15]*=t,this}determinant(){const t=this.elements,n=t[0],i=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],f=t[6],h=t[10],p=t[14],v=t[3],g=t[7],m=t[11],d=t[15];return v*(+r*c*f-s*l*f-r*a*h+i*l*h+s*a*p-i*c*p)+g*(+n*c*p-n*l*h+r*o*h-s*o*p+s*l*u-r*c*u)+m*(+n*l*f-n*a*p-r*o*f+i*o*p+r*a*u-i*l*u)+d*(-s*a*u-n*c*f+n*a*h+s*o*f-i*o*h+i*c*u)}transpose(){const t=this.elements;let n;return n=t[1],t[1]=t[4],t[4]=n,n=t[2],t[2]=t[8],t[8]=n,n=t[6],t[6]=t[9],t[9]=n,n=t[3],t[3]=t[12],t[12]=n,n=t[7],t[7]=t[13],t[13]=n,n=t[11],t[11]=t[14],t[14]=n,this}setPosition(t,n,i){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=n,s[14]=i),this}invert(){const t=this.elements,n=t[0],i=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],f=t[9],h=t[10],p=t[11],v=t[12],g=t[13],m=t[14],d=t[15],x=f*m*l-g*h*l+g*c*p-a*m*p-f*c*d+a*h*d,_=v*h*l-u*m*l-v*c*p+o*m*p+u*c*d-o*h*d,M=u*g*l-v*f*l+v*a*p-o*g*p-u*a*d+o*f*d,E=v*f*c-u*g*c-v*a*h+o*g*h+u*a*m-o*f*m,w=n*x+i*_+s*M+r*E;if(w===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/w;return t[0]=x*T,t[1]=(g*h*r-f*m*r-g*s*p+i*m*p+f*s*d-i*h*d)*T,t[2]=(a*m*r-g*c*r+g*s*l-i*m*l-a*s*d+i*c*d)*T,t[3]=(f*c*r-a*h*r-f*s*l+i*h*l+a*s*p-i*c*p)*T,t[4]=_*T,t[5]=(u*m*r-v*h*r+v*s*p-n*m*p-u*s*d+n*h*d)*T,t[6]=(v*c*r-o*m*r-v*s*l+n*m*l+o*s*d-n*c*d)*T,t[7]=(o*h*r-u*c*r+u*s*l-n*h*l-o*s*p+n*c*p)*T,t[8]=M*T,t[9]=(v*f*r-u*g*r-v*i*p+n*g*p+u*i*d-n*f*d)*T,t[10]=(o*g*r-v*a*r+v*i*l-n*g*l-o*i*d+n*a*d)*T,t[11]=(u*a*r-o*f*r-u*i*l+n*f*l+o*i*p-n*a*p)*T,t[12]=E*T,t[13]=(u*g*s-v*f*s+v*i*h-n*g*h-u*i*m+n*f*m)*T,t[14]=(v*a*s-o*g*s-v*i*c+n*g*c+o*i*m-n*a*m)*T,t[15]=(o*f*s-u*a*s+u*i*c-n*f*c-o*i*h+n*a*h)*T,this}scale(t){const n=this.elements,i=t.x,s=t.y,r=t.z;return n[0]*=i,n[4]*=s,n[8]*=r,n[1]*=i,n[5]*=s,n[9]*=r,n[2]*=i,n[6]*=s,n[10]*=r,n[3]*=i,n[7]*=s,n[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,n=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(n,i,s))}makeTranslation(t,n,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,n,0,0,1,i,0,0,0,1),this}makeRotationX(t){const n=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,n,-i,0,0,i,n,0,0,0,0,1),this}makeRotationY(t){const n=Math.cos(t),i=Math.sin(t);return this.set(n,0,i,0,0,1,0,0,-i,0,n,0,0,0,0,1),this}makeRotationZ(t){const n=Math.cos(t),i=Math.sin(t);return this.set(n,-i,0,0,i,n,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,n){const i=Math.cos(n),s=Math.sin(n),r=1-i,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+i,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+i,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+i,0,0,0,0,1),this}makeScale(t,n,i){return this.set(t,0,0,0,0,n,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,n,i,s,r,o){return this.set(1,i,r,0,t,1,o,0,n,s,1,0,0,0,0,1),this}compose(t,n,i){const s=this.elements,r=n._x,o=n._y,a=n._z,c=n._w,l=r+r,u=o+o,f=a+a,h=r*l,p=r*u,v=r*f,g=o*u,m=o*f,d=a*f,x=c*l,_=c*u,M=c*f,E=i.x,w=i.y,T=i.z;return s[0]=(1-(g+d))*E,s[1]=(p+M)*E,s[2]=(v-_)*E,s[3]=0,s[4]=(p-M)*w,s[5]=(1-(h+d))*w,s[6]=(m+x)*w,s[7]=0,s[8]=(v+_)*T,s[9]=(m-x)*T,s[10]=(1-(h+g))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,n,i){const s=this.elements;let r=Fi.set(s[0],s[1],s[2]).length();const o=Fi.set(s[4],s[5],s[6]).length(),a=Fi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],sn.copy(this);const l=1/r,u=1/o,f=1/a;return sn.elements[0]*=l,sn.elements[1]*=l,sn.elements[2]*=l,sn.elements[4]*=u,sn.elements[5]*=u,sn.elements[6]*=u,sn.elements[8]*=f,sn.elements[9]*=f,sn.elements[10]*=f,n.setFromRotationMatrix(sn),i.x=r,i.y=o,i.z=a,this}makePerspective(t,n,i,s,r,o,a=In){const c=this.elements,l=2*r/(n-t),u=2*r/(i-s),f=(n+t)/(n-t),h=(i+s)/(i-s);let p,v;if(a===In)p=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===Co)p=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=h,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,n,i,s,r,o,a=In){const c=this.elements,l=1/(n-t),u=1/(i-s),f=1/(o-r),h=(n+t)*l,p=(i+s)*u;let v,g;if(a===In)v=(o+r)*f,g=-2*f;else if(a===Co)v=r*f,g=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-h,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=g,c[14]=-v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const n=this.elements,i=t.elements;for(let s=0;s<16;s++)if(n[s]!==i[s])return!1;return!0}fromArray(t,n=0){for(let i=0;i<16;i++)this.elements[i]=t[i+n];return this}toArray(t=[],n=0){const i=this.elements;return t[n]=i[0],t[n+1]=i[1],t[n+2]=i[2],t[n+3]=i[3],t[n+4]=i[4],t[n+5]=i[5],t[n+6]=i[6],t[n+7]=i[7],t[n+8]=i[8],t[n+9]=i[9],t[n+10]=i[10],t[n+11]=i[11],t[n+12]=i[12],t[n+13]=i[13],t[n+14]=i[14],t[n+15]=i[15],t}}const Fi=new N,sn=new te,t0=new N(0,0,0),e0=new N(1,1,1),Vn=new N,zr=new N,He=new N,Iu=new te,Du=new _r;class Qe{constructor(t=0,n=0,i=0,s=Qe.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,n,i,s=this._order){return this._x=t,this._y=n,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,n=this._order,i=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],f=s[2],h=s[6],p=s[10];switch(n){case"XYZ":this._y=Math.asin(Se(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,p),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(h,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Se(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Se(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,p),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Se(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(Se(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Se(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+n)}return this._order=n,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,n,i){return Iu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Iu,n,i)}setFromVector3(t,n=this._order){return this.set(t.x,t.y,t.z,n)}reorder(t){return Du.setFromEuler(this),this.setFromQuaternion(Du,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],n=0){return t[n]=this._x,t[n+1]=this._y,t[n+2]=this._z,t[n+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Qe.DEFAULT_ORDER="XYZ";class Al{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let n0=0;const Uu=new N,Oi=new _r,Tn=new te,Fr=new N,Ls=new N,i0=new N,s0=new _r,Nu=new N(1,0,0),ku=new N(0,1,0),zu=new N(0,0,1),Fu={type:"added"},r0={type:"removed"},Bi={type:"childadded",child:null},va={type:"childremoved",child:null};class me extends bs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:n0++}),this.uuid=Ai(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=me.DEFAULT_UP.clone();const t=new N,n=new Qe,i=new _r,s=new N(1,1,1);function r(){i.setFromEuler(n,!1)}function o(){n.setFromQuaternion(i,void 0,!1)}n._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new te},normalMatrix:{value:new Ht}}),this.matrix=new te,this.matrixWorld=new te,this.matrixAutoUpdate=me.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Al,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,n){this.quaternion.setFromAxisAngle(t,n)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,n){return Oi.setFromAxisAngle(t,n),this.quaternion.multiply(Oi),this}rotateOnWorldAxis(t,n){return Oi.setFromAxisAngle(t,n),this.quaternion.premultiply(Oi),this}rotateX(t){return this.rotateOnAxis(Nu,t)}rotateY(t){return this.rotateOnAxis(ku,t)}rotateZ(t){return this.rotateOnAxis(zu,t)}translateOnAxis(t,n){return Uu.copy(t).applyQuaternion(this.quaternion),this.position.add(Uu.multiplyScalar(n)),this}translateX(t){return this.translateOnAxis(Nu,t)}translateY(t){return this.translateOnAxis(ku,t)}translateZ(t){return this.translateOnAxis(zu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Tn.copy(this.matrixWorld).invert())}lookAt(t,n,i){t.isVector3?Fr.copy(t):Fr.set(t,n,i);const s=this.parent;this.updateWorldMatrix(!0,!1),Ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Tn.lookAt(Ls,Fr,this.up):Tn.lookAt(Fr,Ls,this.up),this.quaternion.setFromRotationMatrix(Tn),s&&(Tn.extractRotation(s.matrixWorld),Oi.setFromRotationMatrix(Tn),this.quaternion.premultiply(Oi.invert()))}add(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.add(arguments[n]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Fu),Bi.child=t,this.dispatchEvent(Bi),Bi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const n=this.children.indexOf(t);return n!==-1&&(t.parent=null,this.children.splice(n,1),t.dispatchEvent(r0),va.child=t,this.dispatchEvent(va),va.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Tn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Tn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Tn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Fu),Bi.child=t,this.dispatchEvent(Bi),Bi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,n){if(this[t]===n)return this;for(let i=0,s=this.children.length;i<s;i++){const o=this.children[i].getObjectByProperty(t,n);if(o!==void 0)return o}}getObjectsByProperty(t,n,i=[]){this[t]===n&&i.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,n,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,t,i0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,s0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const n=this.matrixWorld.elements;return t.set(n[8],n[9],n[10]).normalize()}raycast(){}traverse(t){t(this);const n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].traverseVisible(t)}traverseAncestors(t){const n=this.parent;n!==null&&(t(n),n.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const n=this.children;for(let i=0,s=n.length;i<s;i++)n[i].updateMatrixWorld(t)}updateWorldMatrix(t,n){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),n===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){const n=t===void 0||typeof t=="string",i={};n&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){const f=c[l];r(t.shapes,f)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];s.animations.push(r(t.animations,c))}}if(n){const a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),f=o(t.shapes),h=o(t.skeletons),p=o(t.animations),v=o(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),u.length>0&&(i.images=u),f.length>0&&(i.shapes=f),h.length>0&&(i.skeletons=h),p.length>0&&(i.animations=p),v.length>0&&(i.nodes=v)}return i.object=s,i;function o(a){const c=[];for(const l in a){const u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,n=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),n===!0)for(let i=0;i<t.children.length;i++){const s=t.children[i];this.add(s.clone())}return this}}me.DEFAULT_UP=new N(0,1,0);me.DEFAULT_MATRIX_AUTO_UPDATE=!0;me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const rn=new N,An=new N,xa=new N,Cn=new N,Hi=new N,Vi=new N,Ou=new N,ya=new N,_a=new N,Ma=new N,Sa=new re,ba=new re,wa=new re;class cn{constructor(t=new N,n=new N,i=new N){this.a=t,this.b=n,this.c=i}static getNormal(t,n,i,s){s.subVectors(i,n),rn.subVectors(t,n),s.cross(rn);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,n,i,s,r){rn.subVectors(s,n),An.subVectors(i,n),xa.subVectors(t,n);const o=rn.dot(rn),a=rn.dot(An),c=rn.dot(xa),l=An.dot(An),u=An.dot(xa),f=o*l-a*a;if(f===0)return r.set(0,0,0),null;const h=1/f,p=(l*c-a*u)*h,v=(o*u-a*c)*h;return r.set(1-p-v,v,p)}static containsPoint(t,n,i,s){return this.getBarycoord(t,n,i,s,Cn)===null?!1:Cn.x>=0&&Cn.y>=0&&Cn.x+Cn.y<=1}static getInterpolation(t,n,i,s,r,o,a,c){return this.getBarycoord(t,n,i,s,Cn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Cn.x),c.addScaledVector(o,Cn.y),c.addScaledVector(a,Cn.z),c)}static getInterpolatedAttribute(t,n,i,s,r,o){return Sa.setScalar(0),ba.setScalar(0),wa.setScalar(0),Sa.fromBufferAttribute(t,n),ba.fromBufferAttribute(t,i),wa.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Sa,r.x),o.addScaledVector(ba,r.y),o.addScaledVector(wa,r.z),o}static isFrontFacing(t,n,i,s){return rn.subVectors(i,n),An.subVectors(t,n),rn.cross(An).dot(s)<0}set(t,n,i){return this.a.copy(t),this.b.copy(n),this.c.copy(i),this}setFromPointsAndIndices(t,n,i,s){return this.a.copy(t[n]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,n,i,s){return this.a.fromBufferAttribute(t,n),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return rn.subVectors(this.c,this.b),An.subVectors(this.a,this.b),rn.cross(An).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return cn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return cn.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,i,s,r){return cn.getInterpolation(t,this.a,this.b,this.c,n,i,s,r)}containsPoint(t){return cn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return cn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,n){const i=this.a,s=this.b,r=this.c;let o,a;Hi.subVectors(s,i),Vi.subVectors(r,i),ya.subVectors(t,i);const c=Hi.dot(ya),l=Vi.dot(ya);if(c<=0&&l<=0)return n.copy(i);_a.subVectors(t,s);const u=Hi.dot(_a),f=Vi.dot(_a);if(u>=0&&f<=u)return n.copy(s);const h=c*f-u*l;if(h<=0&&c>=0&&u<=0)return o=c/(c-u),n.copy(i).addScaledVector(Hi,o);Ma.subVectors(t,r);const p=Hi.dot(Ma),v=Vi.dot(Ma);if(v>=0&&p<=v)return n.copy(r);const g=p*l-c*v;if(g<=0&&l>=0&&v<=0)return a=l/(l-v),n.copy(i).addScaledVector(Vi,a);const m=u*v-p*f;if(m<=0&&f-u>=0&&p-v>=0)return Ou.subVectors(r,s),a=(f-u)/(f-u+(p-v)),n.copy(s).addScaledVector(Ou,a);const d=1/(m+g+h);return o=g*d,a=h*d,n.copy(i).addScaledVector(Hi,o).addScaledVector(Vi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const bh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Gn={h:0,s:0,l:0},Or={h:0,s:0,l:0};function Ea(e,t,n){return n<0&&(n+=1),n>1&&(n-=1),n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}class Bt{constructor(t,n,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,n,i)}set(t,n,i){if(n===void 0&&i===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,n,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,n=Ze){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Jt.toWorkingColorSpace(this,n),this}setRGB(t,n,i,s=Jt.workingColorSpace){return this.r=t,this.g=n,this.b=i,Jt.toWorkingColorSpace(this,s),this}setHSL(t,n,i,s=Jt.workingColorSpace){if(t=Tl(t,1),n=Se(n,0,1),i=Se(i,0,1),n===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+n):i+n-i*n,o=2*i-r;this.r=Ea(o,r,t+1/3),this.g=Ea(o,r,t),this.b=Ea(o,r,t-1/3)}return Jt.toWorkingColorSpace(this,s),this}setStyle(t,n=Ze){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,n);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,n);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,n);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,n);if(o===6)return this.setHex(parseInt(r,16),n);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,n);return this}setColorName(t,n=Ze){const i=bh[t.toLowerCase()];return i!==void 0?this.setHex(i,n):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Un(t.r),this.g=Un(t.g),this.b=Un(t.b),this}copyLinearToSRGB(t){return this.r=ns(t.r),this.g=ns(t.g),this.b=ns(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ze){return Jt.fromWorkingColorSpace(Ae.copy(this),t),Math.round(Se(Ae.r*255,0,255))*65536+Math.round(Se(Ae.g*255,0,255))*256+Math.round(Se(Ae.b*255,0,255))}getHexString(t=Ze){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,n=Jt.workingColorSpace){Jt.fromWorkingColorSpace(Ae.copy(this),n);const i=Ae.r,s=Ae.g,r=Ae.b,o=Math.max(i,s,r),a=Math.min(i,s,r);let c,l;const u=(a+o)/2;if(a===o)c=0,l=0;else{const f=o-a;switch(l=u<=.5?f/(o+a):f/(2-o-a),o){case i:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-i)/f+2;break;case r:c=(i-s)/f+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,n=Jt.workingColorSpace){return Jt.fromWorkingColorSpace(Ae.copy(this),n),t.r=Ae.r,t.g=Ae.g,t.b=Ae.b,t}getStyle(t=Ze){Jt.fromWorkingColorSpace(Ae.copy(this),t);const n=Ae.r,i=Ae.g,s=Ae.b;return t!==Ze?`color(${t} ${n.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(n*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(t,n,i){return this.getHSL(Gn),this.setHSL(Gn.h+t,Gn.s+n,Gn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,n){return this.r=t.r+n.r,this.g=t.g+n.g,this.b=t.b+n.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,n){return this.r+=(t.r-this.r)*n,this.g+=(t.g-this.g)*n,this.b+=(t.b-this.b)*n,this}lerpColors(t,n,i){return this.r=t.r+(n.r-t.r)*i,this.g=t.g+(n.g-t.g)*i,this.b=t.b+(n.b-t.b)*i,this}lerpHSL(t,n){this.getHSL(Gn),t.getHSL(Or);const i=qs(Gn.h,Or.h,n),s=qs(Gn.s,Or.s,n),r=qs(Gn.l,Or.l,n);return this.setHSL(i,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const n=this.r,i=this.g,s=this.b,r=t.elements;return this.r=r[0]*n+r[3]*i+r[6]*s,this.g=r[1]*n+r[4]*i+r[7]*s,this.b=r[2]*n+r[5]*i+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,n=0){return this.r=t[n],this.g=t[n+1],this.b=t[n+2],this}toArray(t=[],n=0){return t[n]=this.r,t[n+1]=this.g,t[n+2]=this.b,t}fromBufferAttribute(t,n){return this.r=t.getX(n),this.g=t.getY(n),this.b=t.getZ(n),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ae=new Bt;Bt.NAMES=bh;let o0=0;class si extends bs{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:o0++}),this.uuid=Ai(),this.name="",this.blending=ts,this.side=ei,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=nc,this.blendDst=ic,this.blendEquation=mi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Bt(0,0,0),this.blendAlpha=0,this.depthFunc=hs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Mu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Di,this.stencilZFail=Di,this.stencilZPass=Di,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const n in t){const i=t[n];if(i===void 0){console.warn(`THREE.Material: parameter '${n}' has value of undefined.`);continue}const s=this[n];if(s===void 0){console.warn(`THREE.Material: '${n}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[n]=i}}toJSON(t){const n=t===void 0||typeof t=="string";n&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==ts&&(i.blending=this.blending),this.side!==ei&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==nc&&(i.blendSrc=this.blendSrc),this.blendDst!==ic&&(i.blendDst=this.blendDst),this.blendEquation!==mi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==hs&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Mu&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Di&&(i.stencilFail=this.stencilFail),this.stencilZFail!==Di&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==Di&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){const o=[];for(const a in r){const c=r[a];delete c.metadata,o.push(c)}return o}if(n){const r=s(t.textures),o=s(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const n=t.clippingPlanes;let i=null;if(n!==null){const s=n.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=n[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class wh extends si{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.combine=vl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ge=new N,Br=new pt;class hn{constructor(t,n,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=n,this.count=t!==void 0?t.length/n:0,this.normalized=i,this.usage=Su,this.updateRanges=[],this.gpuType=vn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,n){this.updateRanges.push({start:t,count:n})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,n,i){t*=this.itemSize,i*=n.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=n.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let n=0,i=this.count;n<i;n++)Br.fromBufferAttribute(this,n),Br.applyMatrix3(t),this.setXY(n,Br.x,Br.y);else if(this.itemSize===3)for(let n=0,i=this.count;n<i;n++)ge.fromBufferAttribute(this,n),ge.applyMatrix3(t),this.setXYZ(n,ge.x,ge.y,ge.z);return this}applyMatrix4(t){for(let n=0,i=this.count;n<i;n++)ge.fromBufferAttribute(this,n),ge.applyMatrix4(t),this.setXYZ(n,ge.x,ge.y,ge.z);return this}applyNormalMatrix(t){for(let n=0,i=this.count;n<i;n++)ge.fromBufferAttribute(this,n),ge.applyNormalMatrix(t),this.setXYZ(n,ge.x,ge.y,ge.z);return this}transformDirection(t){for(let n=0,i=this.count;n<i;n++)ge.fromBufferAttribute(this,n),ge.transformDirection(t),this.setXYZ(n,ge.x,ge.y,ge.z);return this}set(t,n=0){return this.array.set(t,n),this}getComponent(t,n){let i=this.array[t*this.itemSize+n];return this.normalized&&(i=Zi(i,this.array)),i}setComponent(t,n,i){return this.normalized&&(i=Pe(i,this.array)),this.array[t*this.itemSize+n]=i,this}getX(t){let n=this.array[t*this.itemSize];return this.normalized&&(n=Zi(n,this.array)),n}setX(t,n){return this.normalized&&(n=Pe(n,this.array)),this.array[t*this.itemSize]=n,this}getY(t){let n=this.array[t*this.itemSize+1];return this.normalized&&(n=Zi(n,this.array)),n}setY(t,n){return this.normalized&&(n=Pe(n,this.array)),this.array[t*this.itemSize+1]=n,this}getZ(t){let n=this.array[t*this.itemSize+2];return this.normalized&&(n=Zi(n,this.array)),n}setZ(t,n){return this.normalized&&(n=Pe(n,this.array)),this.array[t*this.itemSize+2]=n,this}getW(t){let n=this.array[t*this.itemSize+3];return this.normalized&&(n=Zi(n,this.array)),n}setW(t,n){return this.normalized&&(n=Pe(n,this.array)),this.array[t*this.itemSize+3]=n,this}setXY(t,n,i){return t*=this.itemSize,this.normalized&&(n=Pe(n,this.array),i=Pe(i,this.array)),this.array[t+0]=n,this.array[t+1]=i,this}setXYZ(t,n,i,s){return t*=this.itemSize,this.normalized&&(n=Pe(n,this.array),i=Pe(i,this.array),s=Pe(s,this.array)),this.array[t+0]=n,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,n,i,s,r){return t*=this.itemSize,this.normalized&&(n=Pe(n,this.array),i=Pe(i,this.array),s=Pe(s,this.array),r=Pe(r,this.array)),this.array[t+0]=n,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Su&&(t.usage=this.usage),t}}class Eh extends hn{constructor(t,n,i){super(new Uint16Array(t),n,i)}}class Th extends hn{constructor(t,n,i){super(new Uint32Array(t),n,i)}}class jt extends hn{constructor(t,n,i){super(new Float32Array(t),n,i)}}let a0=0;const qe=new te,Ta=new me,Gi=new N,Ve=new Ci,Is=new Ci,_e=new N;class ve extends bs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:a0++}),this.uuid=Ai(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(_h(t)?Th:Eh)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,n){return this.attributes[t]=n,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,n,i=0){this.groups.push({start:t,count:n,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,n){this.drawRange.start=t,this.drawRange.count=n}applyMatrix4(t){const n=this.attributes.position;n!==void 0&&(n.applyMatrix4(t),n.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Ht().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return qe.makeRotationFromQuaternion(t),this.applyMatrix4(qe),this}rotateX(t){return qe.makeRotationX(t),this.applyMatrix4(qe),this}rotateY(t){return qe.makeRotationY(t),this.applyMatrix4(qe),this}rotateZ(t){return qe.makeRotationZ(t),this.applyMatrix4(qe),this}translate(t,n,i){return qe.makeTranslation(t,n,i),this.applyMatrix4(qe),this}scale(t,n,i){return qe.makeScale(t,n,i),this.applyMatrix4(qe),this}lookAt(t){return Ta.lookAt(t),Ta.updateMatrix(),this.applyMatrix4(Ta.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Gi).negate(),this.translate(Gi.x,Gi.y,Gi.z),this}setFromPoints(t){const n=this.getAttribute("position");if(n===void 0){const i=[];for(let s=0,r=t.length;s<r;s++){const o=t[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new jt(i,3))}else{for(let i=0,s=n.count;i<s;i++){const r=t[i];n.setXYZ(i,r.x,r.y,r.z||0)}t.length>n.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),n.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ci);const t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),n)for(let i=0,s=n.length;i<s;i++){const r=n[i];Ve.setFromBufferAttribute(r),this.morphTargetsRelative?(_e.addVectors(this.boundingBox.min,Ve.min),this.boundingBox.expandByPoint(_e),_e.addVectors(this.boundingBox.max,Ve.max),this.boundingBox.expandByPoint(_e)):(this.boundingBox.expandByPoint(Ve.min),this.boundingBox.expandByPoint(Ve.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ri);const t=this.attributes.position,n=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){const i=this.boundingSphere.center;if(Ve.setFromBufferAttribute(t),n)for(let r=0,o=n.length;r<o;r++){const a=n[r];Is.setFromBufferAttribute(a),this.morphTargetsRelative?(_e.addVectors(Ve.min,Is.min),Ve.expandByPoint(_e),_e.addVectors(Ve.max,Is.max),Ve.expandByPoint(_e)):(Ve.expandByPoint(Is.min),Ve.expandByPoint(Is.max))}Ve.getCenter(i);let s=0;for(let r=0,o=t.count;r<o;r++)_e.fromBufferAttribute(t,r),s=Math.max(s,i.distanceToSquared(_e));if(n)for(let r=0,o=n.length;r<o;r++){const a=n[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)_e.fromBufferAttribute(a,l),c&&(Gi.fromBufferAttribute(t,l),_e.add(Gi)),s=Math.max(s,i.distanceToSquared(_e))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,n=this.attributes;if(t===null||n.position===void 0||n.normal===void 0||n.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=n.position,s=n.normal,r=n.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new hn(new Float32Array(4*i.count),4));const o=this.getAttribute("tangent"),a=[],c=[];for(let b=0;b<i.count;b++)a[b]=new N,c[b]=new N;const l=new N,u=new N,f=new N,h=new pt,p=new pt,v=new pt,g=new N,m=new N;function d(b,S,y){l.fromBufferAttribute(i,b),u.fromBufferAttribute(i,S),f.fromBufferAttribute(i,y),h.fromBufferAttribute(r,b),p.fromBufferAttribute(r,S),v.fromBufferAttribute(r,y),u.sub(l),f.sub(l),p.sub(h),v.sub(h);const A=1/(p.x*v.y-v.x*p.y);isFinite(A)&&(g.copy(u).multiplyScalar(v.y).addScaledVector(f,-p.y).multiplyScalar(A),m.copy(f).multiplyScalar(p.x).addScaledVector(u,-v.x).multiplyScalar(A),a[b].add(g),a[S].add(g),a[y].add(g),c[b].add(m),c[S].add(m),c[y].add(m))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let b=0,S=x.length;b<S;++b){const y=x[b],A=y.start,L=y.count;for(let D=A,k=A+L;D<k;D+=3)d(t.getX(D+0),t.getX(D+1),t.getX(D+2))}const _=new N,M=new N,E=new N,w=new N;function T(b){E.fromBufferAttribute(s,b),w.copy(E);const S=a[b];_.copy(S),_.sub(E.multiplyScalar(E.dot(S))).normalize(),M.crossVectors(w,S);const A=M.dot(c[b])<0?-1:1;o.setXYZW(b,_.x,_.y,_.z,A)}for(let b=0,S=x.length;b<S;++b){const y=x[b],A=y.start,L=y.count;for(let D=A,k=A+L;D<k;D+=3)T(t.getX(D+0)),T(t.getX(D+1)),T(t.getX(D+2))}}computeVertexNormals(){const t=this.index,n=this.getAttribute("position");if(n!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new hn(new Float32Array(n.count*3),3),this.setAttribute("normal",i);else for(let h=0,p=i.count;h<p;h++)i.setXYZ(h,0,0,0);const s=new N,r=new N,o=new N,a=new N,c=new N,l=new N,u=new N,f=new N;if(t)for(let h=0,p=t.count;h<p;h+=3){const v=t.getX(h+0),g=t.getX(h+1),m=t.getX(h+2);s.fromBufferAttribute(n,v),r.fromBufferAttribute(n,g),o.fromBufferAttribute(n,m),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),a.fromBufferAttribute(i,v),c.fromBufferAttribute(i,g),l.fromBufferAttribute(i,m),a.add(u),c.add(u),l.add(u),i.setXYZ(v,a.x,a.y,a.z),i.setXYZ(g,c.x,c.y,c.z),i.setXYZ(m,l.x,l.y,l.z)}else for(let h=0,p=n.count;h<p;h+=3)s.fromBufferAttribute(n,h+0),r.fromBufferAttribute(n,h+1),o.fromBufferAttribute(n,h+2),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let n=0,i=t.count;n<i;n++)_e.fromBufferAttribute(t,n),_e.normalize(),t.setXYZ(n,_e.x,_e.y,_e.z)}toNonIndexed(){function t(a,c){const l=a.array,u=a.itemSize,f=a.normalized,h=new l.constructor(c.length*u);let p=0,v=0;for(let g=0,m=c.length;g<m;g++){a.isInterleavedBufferAttribute?p=c[g]*a.data.stride+a.offset:p=c[g]*u;for(let d=0;d<u;d++)h[v++]=l[p++]}return new hn(h,u,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const n=new ve,i=this.index.array,s=this.attributes;for(const a in s){const c=s[a],l=t(c,i);n.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let u=0,f=l.length;u<f;u++){const h=l[u],p=t(h,i);c.push(p)}n.morphAttributes[a]=c}n.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,c=o.length;a<c;a++){const l=o[a];n.addGroup(l.start,l.count,l.materialIndex)}return n}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const n=this.index;n!==null&&(t.data.index={type:n.array.constructor.name,array:Array.prototype.slice.call(n.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const s={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],u=[];for(let f=0,h=l.length;f<h;f++){const p=l[f];u.push(p.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const n={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(n));const s=t.attributes;for(const l in s){const u=s[l];this.setAttribute(l,u.clone(n))}const r=t.morphAttributes;for(const l in r){const u=[],f=r[l];for(let h=0,p=f.length;h<p;h++)u.push(f[h].clone(n));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let l=0,u=o.length;l<u;l++){const f=o[l];this.addGroup(f.start,f.count,f.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Bu=new te,ci=new Jo,Hr=new Ri,Hu=new N,Vr=new N,Gr=new N,Wr=new N,Aa=new N,Xr=new N,Vu=new N,qr=new N;class be extends me{constructor(t=new ve,n=new wh){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=n,this.updateMorphTargets()}copy(t,n){return super.copy(t,n),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const n=this.geometry.morphAttributes,i=Object.keys(n);if(i.length>0){const s=n[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,n){const i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;n.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){Xr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const u=a[c],f=r[c];u!==0&&(Aa.fromBufferAttribute(f,t),o?Xr.addScaledVector(Aa,u):Xr.addScaledVector(Aa.sub(n),u))}n.add(Xr)}return n}raycast(t,n){const i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Hr.copy(i.boundingSphere),Hr.applyMatrix4(r),ci.copy(t.ray).recast(t.near),!(Hr.containsPoint(ci.origin)===!1&&(ci.intersectSphere(Hr,Hu)===null||ci.origin.distanceToSquared(Hu)>(t.far-t.near)**2))&&(Bu.copy(r).invert(),ci.copy(t.ray).applyMatrix4(Bu),!(i.boundingBox!==null&&ci.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,n,ci)))}_computeIntersections(t,n,i){let s;const r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,h=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(o))for(let v=0,g=h.length;v<g;v++){const m=h[v],d=o[m.materialIndex],x=Math.max(m.start,p.start),_=Math.min(a.count,Math.min(m.start+m.count,p.start+p.count));for(let M=x,E=_;M<E;M+=3){const w=a.getX(M),T=a.getX(M+1),b=a.getX(M+2);s=jr(this,d,t,i,l,u,f,w,T,b),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,n.push(s))}}else{const v=Math.max(0,p.start),g=Math.min(a.count,p.start+p.count);for(let m=v,d=g;m<d;m+=3){const x=a.getX(m),_=a.getX(m+1),M=a.getX(m+2);s=jr(this,o,t,i,l,u,f,x,_,M),s&&(s.faceIndex=Math.floor(m/3),n.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let v=0,g=h.length;v<g;v++){const m=h[v],d=o[m.materialIndex],x=Math.max(m.start,p.start),_=Math.min(c.count,Math.min(m.start+m.count,p.start+p.count));for(let M=x,E=_;M<E;M+=3){const w=M,T=M+1,b=M+2;s=jr(this,d,t,i,l,u,f,w,T,b),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,n.push(s))}}else{const v=Math.max(0,p.start),g=Math.min(c.count,p.start+p.count);for(let m=v,d=g;m<d;m+=3){const x=m,_=m+1,M=m+2;s=jr(this,o,t,i,l,u,f,x,_,M),s&&(s.faceIndex=Math.floor(m/3),n.push(s))}}}}function c0(e,t,n,i,s,r,o,a){let c;if(t.side===Fe?c=i.intersectTriangle(o,r,s,!0,a):c=i.intersectTriangle(s,r,o,t.side===ei,a),c===null)return null;qr.copy(a),qr.applyMatrix4(e.matrixWorld);const l=n.ray.origin.distanceTo(qr);return l<n.near||l>n.far?null:{distance:l,point:qr.clone(),object:e}}function jr(e,t,n,i,s,r,o,a,c,l){e.getVertexPosition(a,Vr),e.getVertexPosition(c,Gr),e.getVertexPosition(l,Wr);const u=c0(e,t,n,i,Vr,Gr,Wr,Vu);if(u){const f=new N;cn.getBarycoord(Vu,Vr,Gr,Wr,f),s&&(u.uv=cn.getInterpolatedAttribute(s,a,c,l,f,new pt)),r&&(u.uv1=cn.getInterpolatedAttribute(r,a,c,l,f,new pt)),o&&(u.normal=cn.getInterpolatedAttribute(o,a,c,l,f,new N),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));const h={a,b:c,c:l,normal:new N,materialIndex:0};cn.getNormal(Vr,Gr,Wr,h.normal),u.face=h,u.barycoord=f}return u}class kn extends ve{constructor(t=1,n=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:n,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const c=[],l=[],u=[],f=[];let h=0,p=0;v("z","y","x",-1,-1,i,n,t,o,r,0),v("z","y","x",1,-1,i,n,-t,o,r,1),v("x","z","y",1,1,t,i,n,s,o,2),v("x","z","y",1,-1,t,i,-n,s,o,3),v("x","y","z",1,-1,t,n,i,s,r,4),v("x","y","z",-1,-1,t,n,-i,s,r,5),this.setIndex(c),this.setAttribute("position",new jt(l,3)),this.setAttribute("normal",new jt(u,3)),this.setAttribute("uv",new jt(f,2));function v(g,m,d,x,_,M,E,w,T,b,S){const y=M/T,A=E/b,L=M/2,D=E/2,k=w/2,I=T+1,H=b+1;let q=0,F=0;const j=new N;for(let et=0;et<H;et++){const Y=et*A-D;for(let at=0;at<I;at++){const ct=at*y-L;j[g]=ct*x,j[m]=Y*_,j[d]=k,l.push(j.x,j.y,j.z),j[g]=0,j[m]=0,j[d]=w>0?1:-1,u.push(j.x,j.y,j.z),f.push(at/T),f.push(1-et/b),q+=1}}for(let et=0;et<b;et++)for(let Y=0;Y<T;Y++){const at=h+Y+I*et,ct=h+Y+I*(et+1),G=h+(Y+1)+I*(et+1),K=h+(Y+1)+I*et;c.push(at,ct,K),c.push(ct,G,K),F+=6}a.addGroup(p,F,S),p+=F,h+=q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new kn(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function vs(e){const t={};for(const n in e){t[n]={};for(const i in e[n]){const s=e[n][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[n][i]=null):t[n][i]=s.clone():Array.isArray(s)?t[n][i]=s.slice():t[n][i]=s}}return t}function Le(e){const t={};for(let n=0;n<e.length;n++){const i=vs(e[n]);for(const s in i)t[s]=i[s]}return t}function l0(e){const t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Ah(e){const t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Jt.workingColorSpace}const u0={clone:vs,merge:Le};var f0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,h0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ni extends si{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=f0,this.fragmentShader=h0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=vs(t.uniforms),this.uniformsGroups=l0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const n=super.toJSON(t);n.glslVersion=this.glslVersion,n.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?n.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?n.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?n.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?n.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?n.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?n.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?n.uniforms[s]={type:"m4",value:o.toArray()}:n.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(n.defines=this.defines),n.vertexShader=this.vertexShader,n.fragmentShader=this.fragmentShader,n.lights=this.lights,n.clipping=this.clipping;const i={};for(const s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(n.extensions=i),n}}class Ch extends me{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new te,this.projectionMatrix=new te,this.projectionMatrixInverse=new te,this.coordinateSystem=In}copy(t,n){return super.copy(t,n),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,n){super.updateWorldMatrix(t,n),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Wn=new N,Gu=new pt,Wu=new pt;class Je extends Ch{constructor(t=50,n=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=n,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,n){return super.copy(t,n),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const n=.5*this.getFilmHeight()/t;this.fov=cr*2*Math.atan(n),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Xs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return cr*2*Math.atan(Math.tan(Xs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,n,i){Wn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Wn.x,Wn.y).multiplyScalar(-t/Wn.z),Wn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Wn.x,Wn.y).multiplyScalar(-t/Wn.z)}getViewSize(t,n){return this.getViewBounds(t,Gu,Wu),n.subVectors(Wu,Gu)}setViewOffset(t,n,i,s,r,o){this.aspect=t/n,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let n=t*Math.tan(Xs*.5*this.fov)/this.zoom,i=2*n,s=this.aspect*i,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,n-=o.offsetY*i/l,s*=o.width/c,i*=o.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,n,n-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const n=super.toJSON(t);return n.object.fov=this.fov,n.object.zoom=this.zoom,n.object.near=this.near,n.object.far=this.far,n.object.focus=this.focus,n.object.aspect=this.aspect,this.view!==null&&(n.object.view=Object.assign({},this.view)),n.object.filmGauge=this.filmGauge,n.object.filmOffset=this.filmOffset,n}}const Wi=-90,Xi=1;class d0 extends me{constructor(t,n,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Je(Wi,Xi,t,n);s.layers=this.layers,this.add(s);const r=new Je(Wi,Xi,t,n);r.layers=this.layers,this.add(r);const o=new Je(Wi,Xi,t,n);o.layers=this.layers,this.add(o);const a=new Je(Wi,Xi,t,n);a.layers=this.layers,this.add(a);const c=new Je(Wi,Xi,t,n);c.layers=this.layers,this.add(c);const l=new Je(Wi,Xi,t,n);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,n=this.children.concat(),[i,s,r,o,a,c]=n;for(const l of n)this.remove(l);if(t===In)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Co)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of n)this.add(l),l.updateMatrixWorld()}update(t,n){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,c,l,u]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),v=t.xr.enabled;t.xr.enabled=!1;const g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(n,r),t.setRenderTarget(i,1,s),t.render(n,o),t.setRenderTarget(i,2,s),t.render(n,a),t.setRenderTarget(i,3,s),t.render(n,c),t.setRenderTarget(i,4,s),t.render(n,l),i.texture.generateMipmaps=g,t.setRenderTarget(i,5,s),t.render(n,u),t.setRenderTarget(f,h,p),t.xr.enabled=v,i.texture.needsPMREMUpdate=!0}}class Rh extends Re{constructor(t,n,i,s,r,o,a,c,l,u){t=t!==void 0?t:[],n=n!==void 0?n:ds,super(t,n,i,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class p0 extends bi{constructor(t=1,n={}){super(t,t,n),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new Rh(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=n.generateMipmaps!==void 0?n.generateMipmaps:!1,this.texture.minFilter=n.minFilter!==void 0?n.minFilter:ln}fromEquirectangularTexture(t,n){this.texture.type=n.type,this.texture.colorSpace=n.colorSpace,this.texture.generateMipmaps=n.generateMipmaps,this.texture.minFilter=n.minFilter,this.texture.magFilter=n.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new kn(5,5,5),r=new ni({name:"CubemapFromEquirect",uniforms:vs(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Fe,blending:Jn});r.uniforms.tEquirect.value=n;const o=new be(s,r),a=n.minFilter;return n.minFilter===Zn&&(n.minFilter=ln),new d0(1,10,this).update(t,o),n.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,n,i,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(n,i,s);t.setRenderTarget(r)}}const Ca=new N,m0=new N,g0=new Ht;class hi{constructor(t=new N(1,0,0),n=0){this.isPlane=!0,this.normal=t,this.constant=n}set(t,n){return this.normal.copy(t),this.constant=n,this}setComponents(t,n,i,s){return this.normal.set(t,n,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,n){return this.normal.copy(t),this.constant=-n.dot(this.normal),this}setFromCoplanarPoints(t,n,i){const s=Ca.subVectors(i,n).cross(m0.subVectors(t,n)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,n){return n.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,n){const i=t.delta(Ca),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?n.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:n.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const n=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return n<0&&i>0||i<0&&n>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,n){const i=n||g0.getNormalMatrix(t),s=this.coplanarPoint(Ca).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const li=new Ri,Yr=new N;class Cl{constructor(t=new hi,n=new hi,i=new hi,s=new hi,r=new hi,o=new hi){this.planes=[t,n,i,s,r,o]}set(t,n,i,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(n),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const n=this.planes;for(let i=0;i<6;i++)n[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,n=In){const i=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],u=s[5],f=s[6],h=s[7],p=s[8],v=s[9],g=s[10],m=s[11],d=s[12],x=s[13],_=s[14],M=s[15];if(i[0].setComponents(c-r,h-l,m-p,M-d).normalize(),i[1].setComponents(c+r,h+l,m+p,M+d).normalize(),i[2].setComponents(c+o,h+u,m+v,M+x).normalize(),i[3].setComponents(c-o,h-u,m-v,M-x).normalize(),i[4].setComponents(c-a,h-f,m-g,M-_).normalize(),n===In)i[5].setComponents(c+a,h+f,m+g,M+_).normalize();else if(n===Co)i[5].setComponents(a,f,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+n);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),li.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const n=t.geometry;n.boundingSphere===null&&n.computeBoundingSphere(),li.copy(n.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(li)}intersectsSprite(t){return li.center.set(0,0,0),li.radius=.7071067811865476,li.applyMatrix4(t.matrixWorld),this.intersectsSphere(li)}intersectsSphere(t){const n=this.planes,i=t.center,s=-t.radius;for(let r=0;r<6;r++)if(n[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){const n=this.planes;for(let i=0;i<6;i++){const s=n[i];if(Yr.x=s.normal.x>0?t.max.x:t.min.x,Yr.y=s.normal.y>0?t.max.y:t.min.y,Yr.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Yr)<0)return!1}return!0}containsPoint(t){const n=this.planes;for(let i=0;i<6;i++)if(n[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Ph(){let e=null,t=!1,n=null,i=null;function s(r,o){n(r,o),i=e.requestAnimationFrame(s)}return{start:function(){t!==!0&&n!==null&&(i=e.requestAnimationFrame(s),t=!0)},stop:function(){e.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){n=r},setContext:function(r){e=r}}}function v0(e){const t=new WeakMap;function n(a,c){const l=a.array,u=a.usage,f=l.byteLength,h=e.createBuffer();e.bindBuffer(c,h),e.bufferData(c,l,u),a.onUploadCallback();let p;if(l instanceof Float32Array)p=e.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=e.HALF_FLOAT:p=e.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=e.SHORT;else if(l instanceof Uint32Array)p=e.UNSIGNED_INT;else if(l instanceof Int32Array)p=e.INT;else if(l instanceof Int8Array)p=e.BYTE;else if(l instanceof Uint8Array)p=e.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=e.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:h,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:f}}function i(a,c,l){const u=c.array,f=c.updateRanges;if(e.bindBuffer(l,a),f.length===0)e.bufferSubData(l,0,u);else{f.sort((p,v)=>p.start-v.start);let h=0;for(let p=1;p<f.length;p++){const v=f[h],g=f[p];g.start<=v.start+v.count+1?v.count=Math.max(v.count,g.start+g.count-v.start):(++h,f[h]=g)}f.length=h+1;for(let p=0,v=f.length;p<v;p++){const g=f[p];e.bufferSubData(l,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(e.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,n(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}class Mr extends ve{constructor(t=1,n=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:n,widthSegments:i,heightSegments:s};const r=t/2,o=n/2,a=Math.floor(i),c=Math.floor(s),l=a+1,u=c+1,f=t/a,h=n/c,p=[],v=[],g=[],m=[];for(let d=0;d<u;d++){const x=d*h-o;for(let _=0;_<l;_++){const M=_*f-r;v.push(M,-x,0),g.push(0,0,1),m.push(_/a),m.push(1-d/c)}}for(let d=0;d<c;d++)for(let x=0;x<a;x++){const _=x+l*d,M=x+l*(d+1),E=x+1+l*(d+1),w=x+1+l*d;p.push(_,M,w),p.push(M,E,w)}this.setIndex(p),this.setAttribute("position",new jt(v,3)),this.setAttribute("normal",new jt(g,3)),this.setAttribute("uv",new jt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Mr(t.width,t.height,t.widthSegments,t.heightSegments)}}var x0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,y0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,_0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,M0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,S0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,b0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,w0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,E0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,T0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,A0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,C0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,R0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,P0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,L0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,I0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,D0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,U0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,N0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,k0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,z0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,F0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,O0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,B0=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,H0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,V0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,G0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,W0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,X0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,q0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,j0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Y0="gl_FragColor = linearToOutputTexel( gl_FragColor );",Z0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,J0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,$0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,K0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Q0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,tg=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,eg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ng=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ig=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,sg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,rg=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,og=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,ag=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,cg=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lg=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,ug=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,fg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,hg=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,dg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,pg=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,mg=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,gg=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,vg=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,xg=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,yg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,_g=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Mg=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Sg=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,bg=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,wg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Eg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Tg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Ag=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Cg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Rg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Pg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Lg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Ig=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Dg=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Ug=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ng=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,kg=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,zg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Fg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Og=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Bg=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Hg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Vg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Gg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Wg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Xg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,qg=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,jg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Yg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Zg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Jg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,$g=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Kg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Qg=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,tv=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ev=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,nv=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,iv=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,sv=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,rv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ov=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,av=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,cv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,lv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,uv=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,fv=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,hv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,dv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,pv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,mv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,gv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const vv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,xv=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,_v=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Mv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Sv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,bv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,wv=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Ev=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Tv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Av=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Cv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Rv=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Pv=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Lv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Iv=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Dv=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Uv=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Nv=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,kv=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zv=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Fv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Ov=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Bv=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hv=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Vv=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wv=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Xv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,qv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jv=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Zv=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Jv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Xt={alphahash_fragment:x0,alphahash_pars_fragment:y0,alphamap_fragment:_0,alphamap_pars_fragment:M0,alphatest_fragment:S0,alphatest_pars_fragment:b0,aomap_fragment:w0,aomap_pars_fragment:E0,batching_pars_vertex:T0,batching_vertex:A0,begin_vertex:C0,beginnormal_vertex:R0,bsdfs:P0,iridescence_fragment:L0,bumpmap_pars_fragment:I0,clipping_planes_fragment:D0,clipping_planes_pars_fragment:U0,clipping_planes_pars_vertex:N0,clipping_planes_vertex:k0,color_fragment:z0,color_pars_fragment:F0,color_pars_vertex:O0,color_vertex:B0,common:H0,cube_uv_reflection_fragment:V0,defaultnormal_vertex:G0,displacementmap_pars_vertex:W0,displacementmap_vertex:X0,emissivemap_fragment:q0,emissivemap_pars_fragment:j0,colorspace_fragment:Y0,colorspace_pars_fragment:Z0,envmap_fragment:J0,envmap_common_pars_fragment:$0,envmap_pars_fragment:K0,envmap_pars_vertex:Q0,envmap_physical_pars_fragment:ug,envmap_vertex:tg,fog_vertex:eg,fog_pars_vertex:ng,fog_fragment:ig,fog_pars_fragment:sg,gradientmap_pars_fragment:rg,lightmap_pars_fragment:og,lights_lambert_fragment:ag,lights_lambert_pars_fragment:cg,lights_pars_begin:lg,lights_toon_fragment:fg,lights_toon_pars_fragment:hg,lights_phong_fragment:dg,lights_phong_pars_fragment:pg,lights_physical_fragment:mg,lights_physical_pars_fragment:gg,lights_fragment_begin:vg,lights_fragment_maps:xg,lights_fragment_end:yg,logdepthbuf_fragment:_g,logdepthbuf_pars_fragment:Mg,logdepthbuf_pars_vertex:Sg,logdepthbuf_vertex:bg,map_fragment:wg,map_pars_fragment:Eg,map_particle_fragment:Tg,map_particle_pars_fragment:Ag,metalnessmap_fragment:Cg,metalnessmap_pars_fragment:Rg,morphinstance_vertex:Pg,morphcolor_vertex:Lg,morphnormal_vertex:Ig,morphtarget_pars_vertex:Dg,morphtarget_vertex:Ug,normal_fragment_begin:Ng,normal_fragment_maps:kg,normal_pars_fragment:zg,normal_pars_vertex:Fg,normal_vertex:Og,normalmap_pars_fragment:Bg,clearcoat_normal_fragment_begin:Hg,clearcoat_normal_fragment_maps:Vg,clearcoat_pars_fragment:Gg,iridescence_pars_fragment:Wg,opaque_fragment:Xg,packing:qg,premultiplied_alpha_fragment:jg,project_vertex:Yg,dithering_fragment:Zg,dithering_pars_fragment:Jg,roughnessmap_fragment:$g,roughnessmap_pars_fragment:Kg,shadowmap_pars_fragment:Qg,shadowmap_pars_vertex:tv,shadowmap_vertex:ev,shadowmask_pars_fragment:nv,skinbase_vertex:iv,skinning_pars_vertex:sv,skinning_vertex:rv,skinnormal_vertex:ov,specularmap_fragment:av,specularmap_pars_fragment:cv,tonemapping_fragment:lv,tonemapping_pars_fragment:uv,transmission_fragment:fv,transmission_pars_fragment:hv,uv_pars_fragment:dv,uv_pars_vertex:pv,uv_vertex:mv,worldpos_vertex:gv,background_vert:vv,background_frag:xv,backgroundCube_vert:yv,backgroundCube_frag:_v,cube_vert:Mv,cube_frag:Sv,depth_vert:bv,depth_frag:wv,distanceRGBA_vert:Ev,distanceRGBA_frag:Tv,equirect_vert:Av,equirect_frag:Cv,linedashed_vert:Rv,linedashed_frag:Pv,meshbasic_vert:Lv,meshbasic_frag:Iv,meshlambert_vert:Dv,meshlambert_frag:Uv,meshmatcap_vert:Nv,meshmatcap_frag:kv,meshnormal_vert:zv,meshnormal_frag:Fv,meshphong_vert:Ov,meshphong_frag:Bv,meshphysical_vert:Hv,meshphysical_frag:Vv,meshtoon_vert:Gv,meshtoon_frag:Wv,points_vert:Xv,points_frag:qv,shadow_vert:jv,shadow_frag:Yv,sprite_vert:Zv,sprite_frag:Jv},gt={common:{diffuse:{value:new Bt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ht}},envmap:{envMap:{value:null},envMapRotation:{value:new Ht},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ht}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ht}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ht},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ht},normalScale:{value:new pt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ht},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ht}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ht}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ht}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Bt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Bt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0},uvTransform:{value:new Ht}},sprite:{diffuse:{value:new Bt(16777215)},opacity:{value:1},center:{value:new pt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ht},alphaMap:{value:null},alphaMapTransform:{value:new Ht},alphaTest:{value:0}}},gn={basic:{uniforms:Le([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.fog]),vertexShader:Xt.meshbasic_vert,fragmentShader:Xt.meshbasic_frag},lambert:{uniforms:Le([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Bt(0)}}]),vertexShader:Xt.meshlambert_vert,fragmentShader:Xt.meshlambert_frag},phong:{uniforms:Le([gt.common,gt.specularmap,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,gt.lights,{emissive:{value:new Bt(0)},specular:{value:new Bt(1118481)},shininess:{value:30}}]),vertexShader:Xt.meshphong_vert,fragmentShader:Xt.meshphong_frag},standard:{uniforms:Le([gt.common,gt.envmap,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.roughnessmap,gt.metalnessmap,gt.fog,gt.lights,{emissive:{value:new Bt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag},toon:{uniforms:Le([gt.common,gt.aomap,gt.lightmap,gt.emissivemap,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.gradientmap,gt.fog,gt.lights,{emissive:{value:new Bt(0)}}]),vertexShader:Xt.meshtoon_vert,fragmentShader:Xt.meshtoon_frag},matcap:{uniforms:Le([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,gt.fog,{matcap:{value:null}}]),vertexShader:Xt.meshmatcap_vert,fragmentShader:Xt.meshmatcap_frag},points:{uniforms:Le([gt.points,gt.fog]),vertexShader:Xt.points_vert,fragmentShader:Xt.points_frag},dashed:{uniforms:Le([gt.common,gt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xt.linedashed_vert,fragmentShader:Xt.linedashed_frag},depth:{uniforms:Le([gt.common,gt.displacementmap]),vertexShader:Xt.depth_vert,fragmentShader:Xt.depth_frag},normal:{uniforms:Le([gt.common,gt.bumpmap,gt.normalmap,gt.displacementmap,{opacity:{value:1}}]),vertexShader:Xt.meshnormal_vert,fragmentShader:Xt.meshnormal_frag},sprite:{uniforms:Le([gt.sprite,gt.fog]),vertexShader:Xt.sprite_vert,fragmentShader:Xt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ht},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xt.background_vert,fragmentShader:Xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ht}},vertexShader:Xt.backgroundCube_vert,fragmentShader:Xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xt.cube_vert,fragmentShader:Xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xt.equirect_vert,fragmentShader:Xt.equirect_frag},distanceRGBA:{uniforms:Le([gt.common,gt.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xt.distanceRGBA_vert,fragmentShader:Xt.distanceRGBA_frag},shadow:{uniforms:Le([gt.lights,gt.fog,{color:{value:new Bt(0)},opacity:{value:1}}]),vertexShader:Xt.shadow_vert,fragmentShader:Xt.shadow_frag}};gn.physical={uniforms:Le([gn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ht},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ht},clearcoatNormalScale:{value:new pt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ht},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ht},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ht},sheen:{value:0},sheenColor:{value:new Bt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ht},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ht},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ht},transmissionSamplerSize:{value:new pt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ht},attenuationDistance:{value:0},attenuationColor:{value:new Bt(0)},specularColor:{value:new Bt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ht},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ht},anisotropyVector:{value:new pt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ht}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag};const Zr={r:0,b:0,g:0},ui=new Qe,$v=new te;function Kv(e,t,n,i,s,r,o){const a=new Bt(0);let c=r===!0?0:1,l,u,f=null,h=0,p=null;function v(x){let _=x.isScene===!0?x.background:null;return _&&_.isTexture&&(_=(x.backgroundBlurriness>0?n:t).get(_)),_}function g(x){let _=!1;const M=v(x);M===null?d(a,c):M&&M.isColor&&(d(M,1),_=!0);const E=e.xr.getEnvironmentBlendMode();E==="additive"?i.buffers.color.setClear(0,0,0,1,o):E==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,o),(e.autoClear||_)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function m(x,_){const M=v(_);M&&(M.isCubeTexture||M.mapping===Yo)?(u===void 0&&(u=new be(new kn(1,1,1),new ni({name:"BackgroundCubeMaterial",uniforms:vs(gn.backgroundCube.uniforms),vertexShader:gn.backgroundCube.vertexShader,fragmentShader:gn.backgroundCube.fragmentShader,side:Fe,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(E,w,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),ui.copy(_.backgroundRotation),ui.x*=-1,ui.y*=-1,ui.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(ui.y*=-1,ui.z*=-1),u.material.uniforms.envMap.value=M,u.material.uniforms.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4($v.makeRotationFromEuler(ui)),u.material.toneMapped=Jt.getTransfer(M.colorSpace)!==se,(f!==M||h!==M.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,f=M,h=M.version,p=e.toneMapping),u.layers.enableAll(),x.unshift(u,u.geometry,u.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new be(new Mr(2,2),new ni({name:"BackgroundMaterial",uniforms:vs(gn.background.uniforms),vertexShader:gn.background.vertexShader,fragmentShader:gn.background.fragmentShader,side:ei,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=Jt.getTransfer(M.colorSpace)!==se,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(f!==M||h!==M.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,f=M,h=M.version,p=e.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function d(x,_){x.getRGB(Zr,Ah(e)),i.buffers.color.setClear(Zr.r,Zr.g,Zr.b,_,o)}return{getClearColor:function(){return a},setClearColor:function(x,_=1){a.set(x),c=_,d(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(x){c=x,d(a,c)},render:g,addToRenderList:m}}function Qv(e,t){const n=e.getParameter(e.MAX_VERTEX_ATTRIBS),i={},s=h(null);let r=s,o=!1;function a(y,A,L,D,k){let I=!1;const H=f(D,L,A);r!==H&&(r=H,l(r.object)),I=p(y,D,L,k),I&&v(y,D,L,k),k!==null&&t.update(k,e.ELEMENT_ARRAY_BUFFER),(I||o)&&(o=!1,M(y,A,L,D),k!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function c(){return e.createVertexArray()}function l(y){return e.bindVertexArray(y)}function u(y){return e.deleteVertexArray(y)}function f(y,A,L){const D=L.wireframe===!0;let k=i[y.id];k===void 0&&(k={},i[y.id]=k);let I=k[A.id];I===void 0&&(I={},k[A.id]=I);let H=I[D];return H===void 0&&(H=h(c()),I[D]=H),H}function h(y){const A=[],L=[],D=[];for(let k=0;k<n;k++)A[k]=0,L[k]=0,D[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:L,attributeDivisors:D,object:y,attributes:{},index:null}}function p(y,A,L,D){const k=r.attributes,I=A.attributes;let H=0;const q=L.getAttributes();for(const F in q)if(q[F].location>=0){const et=k[F];let Y=I[F];if(Y===void 0&&(F==="instanceMatrix"&&y.instanceMatrix&&(Y=y.instanceMatrix),F==="instanceColor"&&y.instanceColor&&(Y=y.instanceColor)),et===void 0||et.attribute!==Y||Y&&et.data!==Y.data)return!0;H++}return r.attributesNum!==H||r.index!==D}function v(y,A,L,D){const k={},I=A.attributes;let H=0;const q=L.getAttributes();for(const F in q)if(q[F].location>=0){let et=I[F];et===void 0&&(F==="instanceMatrix"&&y.instanceMatrix&&(et=y.instanceMatrix),F==="instanceColor"&&y.instanceColor&&(et=y.instanceColor));const Y={};Y.attribute=et,et&&et.data&&(Y.data=et.data),k[F]=Y,H++}r.attributes=k,r.attributesNum=H,r.index=D}function g(){const y=r.newAttributes;for(let A=0,L=y.length;A<L;A++)y[A]=0}function m(y){d(y,0)}function d(y,A){const L=r.newAttributes,D=r.enabledAttributes,k=r.attributeDivisors;L[y]=1,D[y]===0&&(e.enableVertexAttribArray(y),D[y]=1),k[y]!==A&&(e.vertexAttribDivisor(y,A),k[y]=A)}function x(){const y=r.newAttributes,A=r.enabledAttributes;for(let L=0,D=A.length;L<D;L++)A[L]!==y[L]&&(e.disableVertexAttribArray(L),A[L]=0)}function _(y,A,L,D,k,I,H){H===!0?e.vertexAttribIPointer(y,A,L,k,I):e.vertexAttribPointer(y,A,L,D,k,I)}function M(y,A,L,D){g();const k=D.attributes,I=L.getAttributes(),H=A.defaultAttributeValues;for(const q in I){const F=I[q];if(F.location>=0){let j=k[q];if(j===void 0&&(q==="instanceMatrix"&&y.instanceMatrix&&(j=y.instanceMatrix),q==="instanceColor"&&y.instanceColor&&(j=y.instanceColor)),j!==void 0){const et=j.normalized,Y=j.itemSize,at=t.get(j);if(at===void 0)continue;const ct=at.buffer,G=at.type,K=at.bytesPerElement,ht=G===e.INT||G===e.UNSIGNED_INT||j.gpuType===xl;if(j.isInterleavedBufferAttribute){const st=j.data,mt=st.stride,_t=j.offset;if(st.isInstancedInterleavedBuffer){for(let Ut=0;Ut<F.locationSize;Ut++)d(F.location+Ut,st.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let Ut=0;Ut<F.locationSize;Ut++)m(F.location+Ut);e.bindBuffer(e.ARRAY_BUFFER,ct);for(let Ut=0;Ut<F.locationSize;Ut++)_(F.location+Ut,Y/F.locationSize,G,et,mt*K,(_t+Y/F.locationSize*Ut)*K,ht)}else{if(j.isInstancedBufferAttribute){for(let st=0;st<F.locationSize;st++)d(F.location+st,j.meshPerAttribute);y.isInstancedMesh!==!0&&D._maxInstanceCount===void 0&&(D._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let st=0;st<F.locationSize;st++)m(F.location+st);e.bindBuffer(e.ARRAY_BUFFER,ct);for(let st=0;st<F.locationSize;st++)_(F.location+st,Y/F.locationSize,G,et,Y*K,Y/F.locationSize*st*K,ht)}}else if(H!==void 0){const et=H[q];if(et!==void 0)switch(et.length){case 2:e.vertexAttrib2fv(F.location,et);break;case 3:e.vertexAttrib3fv(F.location,et);break;case 4:e.vertexAttrib4fv(F.location,et);break;default:e.vertexAttrib1fv(F.location,et)}}}}x()}function E(){b();for(const y in i){const A=i[y];for(const L in A){const D=A[L];for(const k in D)u(D[k].object),delete D[k];delete A[L]}delete i[y]}}function w(y){if(i[y.id]===void 0)return;const A=i[y.id];for(const L in A){const D=A[L];for(const k in D)u(D[k].object),delete D[k];delete A[L]}delete i[y.id]}function T(y){for(const A in i){const L=i[A];if(L[y.id]===void 0)continue;const D=L[y.id];for(const k in D)u(D[k].object),delete D[k];delete L[y.id]}}function b(){S(),o=!0,r!==s&&(r=s,l(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:b,resetDefaultState:S,dispose:E,releaseStatesOfGeometry:w,releaseStatesOfProgram:T,initAttributes:g,enableAttribute:m,disableUnusedAttributes:x}}function tx(e,t,n){let i;function s(l){i=l}function r(l,u){e.drawArrays(i,l,u),n.update(u,i,1)}function o(l,u,f){f!==0&&(e.drawArraysInstanced(i,l,u,f),n.update(u,i,f))}function a(l,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,u,0,f);let p=0;for(let v=0;v<f;v++)p+=u[v];n.update(p,i,1)}function c(l,u,f,h){if(f===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let v=0;v<l.length;v++)o(l[v],u[v],h[v]);else{p.multiDrawArraysInstancedWEBGL(i,l,0,u,0,h,0,f);let v=0;for(let g=0;g<f;g++)v+=u[g]*h[g];n.update(v,i,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function ex(e,t,n,i){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");s=e.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==un&&i.convert(T)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const b=T===yr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Nn&&i.convert(T)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==vn&&!b)}function c(T){if(T==="highp"){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=n.precision!==void 0?n.precision:"highp";const u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);const f=n.logarithmicDepthBuffer===!0,h=n.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),v=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=e.getParameter(e.MAX_TEXTURE_SIZE),m=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),d=e.getParameter(e.MAX_VERTEX_ATTRIBS),x=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),_=e.getParameter(e.MAX_VARYING_VECTORS),M=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),E=v>0,w=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reverseDepthBuffer:h,maxTextures:p,maxVertexTextures:v,maxTextureSize:g,maxCubemapSize:m,maxAttributes:d,maxVertexUniforms:x,maxVaryings:_,maxFragmentUniforms:M,vertexTextures:E,maxSamples:w}}function nx(e){const t=this;let n=null,i=0,s=!1,r=!1;const o=new hi,a=new Ht,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){const p=f.length!==0||h||i!==0||s;return s=h,i=f.length,p},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,h){n=u(f,h,0)},this.setState=function(f,h,p){const v=f.clippingPlanes,g=f.clipIntersection,m=f.clipShadows,d=e.get(f);if(!s||v===null||v.length===0||r&&!m)r?u(null):l();else{const x=r?0:i,_=x*4;let M=d.clippingState||null;c.value=M,M=u(v,h,_,p);for(let E=0;E!==_;++E)M[E]=n[E];d.clippingState=M,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function u(f,h,p,v){const g=f!==null?f.length:0;let m=null;if(g!==0){if(m=c.value,v!==!0||m===null){const d=p+g*4,x=h.matrixWorldInverse;a.getNormalMatrix(x),(m===null||m.length<d)&&(m=new Float32Array(d));for(let _=0,M=p;_!==g;++_,M+=4)o.copy(f[_]).applyMatrix4(x,a),o.normal.toArray(m,M),m[M+3]=o.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}function ix(e){let t=new WeakMap;function n(o,a){return a===fc?o.mapping=ds:a===hc&&(o.mapping=ps),o}function i(o){if(o&&o.isTexture){const a=o.mapping;if(a===fc||a===hc)if(t.has(o)){const c=t.get(o).texture;return n(c,o.mapping)}else{const c=o.image;if(c&&c.height>0){const l=new p0(c.height);return l.fromEquirectangularTexture(e,o),t.set(o,l),o.addEventListener("dispose",s),n(l.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}class Lh extends Ch{constructor(t=-1,n=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=n,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,n){return super.copy(t,n),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,n,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=n,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),n=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=i-t,o=i+t,a=s+n,c=s-n;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const n=super.toJSON(t);return n.object.zoom=this.zoom,n.object.left=this.left,n.object.right=this.right,n.object.top=this.top,n.object.bottom=this.bottom,n.object.near=this.near,n.object.far=this.far,this.view!==null&&(n.object.view=Object.assign({},this.view)),n}}const Ki=4,Xu=[.125,.215,.35,.446,.526,.582],gi=20,Ra=new Lh,qu=new Bt;let Pa=null,La=0,Ia=0,Da=!1;const di=(1+Math.sqrt(5))/2,qi=1/di,ju=[new N(-di,qi,0),new N(di,qi,0),new N(-qi,0,di),new N(qi,0,di),new N(0,di,-qi),new N(0,di,qi),new N(-1,1,-1),new N(1,1,-1),new N(-1,1,1),new N(1,1,1)];class Yu{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,n=0,i=.1,s=100){Pa=this._renderer.getRenderTarget(),La=this._renderer.getActiveCubeFace(),Ia=this._renderer.getActiveMipmapLevel(),Da=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,s,r),n>0&&this._blur(r,0,0,n),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,n=null){return this._fromTexture(t,n)}fromCubemap(t,n=null){return this._fromTexture(t,n)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=$u(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ju(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Pa,La,Ia),this._renderer.xr.enabled=Da,t.scissorTest=!1,Jr(t,0,0,t.width,t.height)}_fromTexture(t,n){t.mapping===ds||t.mapping===ps?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Pa=this._renderer.getRenderTarget(),La=this._renderer.getActiveCubeFace(),Ia=this._renderer.getActiveMipmapLevel(),Da=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=n||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),n=4*this._cubeSize,i={magFilter:ln,minFilter:ln,generateMipmaps:!1,type:yr,format:un,colorSpace:Ss,depthBuffer:!1},s=Zu(t,n,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==n){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Zu(t,n,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=sx(r)),this._blurMaterial=rx(r,t,n)}return s}_compileMaterial(t){const n=new be(this._lodPlanes[0],t);this._renderer.compile(n,Ra)}_sceneToCubeUV(t,n,i,s){const a=new Je(90,1,n,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,h=u.toneMapping;u.getClearColor(qu),u.toneMapping=$n,u.autoClear=!1;const p=new wh({name:"PMREM.Background",side:Fe,depthWrite:!1,depthTest:!1}),v=new be(new kn,p);let g=!1;const m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,g=!0):(p.color.copy(qu),g=!0);for(let d=0;d<6;d++){const x=d%3;x===0?(a.up.set(0,c[d],0),a.lookAt(l[d],0,0)):x===1?(a.up.set(0,0,c[d]),a.lookAt(0,l[d],0)):(a.up.set(0,c[d],0),a.lookAt(0,0,l[d]));const _=this._cubeSize;Jr(s,x*_,d>2?_:0,_,_),u.setRenderTarget(s),g&&u.render(v,a),u.render(t,a)}v.geometry.dispose(),v.material.dispose(),u.toneMapping=h,u.autoClear=f,t.background=m}_textureToCubeUV(t,n){const i=this._renderer,s=t.mapping===ds||t.mapping===ps;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=$u()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ju());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new be(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;Jr(n,0,0,3*c,2*c),i.setRenderTarget(n),i.render(o,Ra)}_applyPMREM(t){const n=this._renderer,i=n.autoClear;n.autoClear=!1;const s=this._lodPlanes.length;for(let r=1;r<s;r++){const o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=ju[(s-r-1)%ju.length];this._blur(t,r-1,r,o,a)}n.autoClear=i}_blur(t,n,i,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,n,i,s,"latitudinal",r),this._halfBlur(o,t,i,i,s,"longitudinal",r)}_halfBlur(t,n,i,s,r,o,a){const c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const u=3,f=new be(this._lodPlanes[s],l),h=l.uniforms,p=this._sizeLods[i]-1,v=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*gi-1),g=r/v,m=isFinite(r)?1+Math.floor(u*g):gi;m>gi&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${gi}`);const d=[];let x=0;for(let T=0;T<gi;++T){const b=T/g,S=Math.exp(-b*b/2);d.push(S),T===0?x+=S:T<m&&(x+=2*S)}for(let T=0;T<d.length;T++)d[T]=d[T]/x;h.envMap.value=t.texture,h.samples.value=m,h.weights.value=d,h.latitudinal.value=o==="latitudinal",a&&(h.poleAxis.value=a);const{_lodMax:_}=this;h.dTheta.value=v,h.mipInt.value=_-i;const M=this._sizeLods[s],E=3*M*(s>_-Ki?s-_+Ki:0),w=4*(this._cubeSize-M);Jr(n,E,w,3*M,2*M),c.setRenderTarget(n),c.render(f,Ra)}}function sx(e){const t=[],n=[],i=[];let s=e;const r=e-Ki+1+Xu.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);n.push(a);let c=1/a;o>e-Ki?c=Xu[o-e+Ki-1]:o===0&&(c=0),i.push(c);const l=1/(a-2),u=-l,f=1+l,h=[u,u,f,u,f,f,u,u,f,f,u,f],p=6,v=6,g=3,m=2,d=1,x=new Float32Array(g*v*p),_=new Float32Array(m*v*p),M=new Float32Array(d*v*p);for(let w=0;w<p;w++){const T=w%3*2/3-1,b=w>2?0:-1,S=[T,b,0,T+2/3,b,0,T+2/3,b+1,0,T,b,0,T+2/3,b+1,0,T,b+1,0];x.set(S,g*v*w),_.set(h,m*v*w);const y=[w,w,w,w,w,w];M.set(y,d*v*w)}const E=new ve;E.setAttribute("position",new hn(x,g)),E.setAttribute("uv",new hn(_,m)),E.setAttribute("faceIndex",new hn(M,d)),t.push(E),s>Ki&&s--}return{lodPlanes:t,sizeLods:n,sigmas:i}}function Zu(e,t,n){const i=new bi(e,t,n);return i.texture.mapping=Yo,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Jr(e,t,n,i,s){e.viewport.set(t,n,i,s),e.scissor.set(t,n,i,s)}function rx(e,t,n){const i=new Float32Array(gi),s=new N(0,1,0);return new ni({name:"SphericalGaussianBlur",defines:{n:gi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Rl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Ju(){return new ni({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Rl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function $u(){return new ni({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Rl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Jn,depthTest:!1,depthWrite:!1})}function Rl(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function ox(e){let t=new WeakMap,n=null;function i(a){if(a&&a.isTexture){const c=a.mapping,l=c===fc||c===hc,u=c===ds||c===ps;if(l||u){let f=t.get(a);const h=f!==void 0?f.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==h)return n===null&&(n=new Yu(e)),f=l?n.fromEquirectangular(a,f):n.fromCubemap(a,f),f.texture.pmremVersion=a.pmremVersion,t.set(a,f),f.texture;if(f!==void 0)return f.texture;{const p=a.image;return l&&p&&p.height>0||u&&p&&s(p)?(n===null&&(n=new Yu(e)),f=l?n.fromEquirectangular(a):n.fromCubemap(a),f.texture.pmremVersion=a.pmremVersion,t.set(a,f),a.addEventListener("dispose",r),f.texture):null}}}return a}function s(a){let c=0;const l=6;for(let u=0;u<l;u++)a[u]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:o}}function ax(e){const t={};function n(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=e.getExtension("WEBGL_depth_texture")||e.getExtension("MOZ_WEBGL_depth_texture")||e.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=e.getExtension("EXT_texture_filter_anisotropic")||e.getExtension("MOZ_EXT_texture_filter_anisotropic")||e.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=e.getExtension("WEBGL_compressed_texture_s3tc")||e.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=e.getExtension("WEBGL_compressed_texture_pvrtc")||e.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=e.getExtension(i)}return t[i]=s,s}return{has:function(i){return n(i)!==null},init:function(){n("EXT_color_buffer_float"),n("WEBGL_clip_cull_distance"),n("OES_texture_float_linear"),n("EXT_color_buffer_half_float"),n("WEBGL_multisampled_render_to_texture"),n("WEBGL_render_shared_exponent")},get:function(i){const s=n(i);return s===null&&Hs("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function cx(e,t,n,i){const s={},r=new WeakMap;function o(f){const h=f.target;h.index!==null&&t.remove(h.index);for(const v in h.attributes)t.remove(h.attributes[v]);for(const v in h.morphAttributes){const g=h.morphAttributes[v];for(let m=0,d=g.length;m<d;m++)t.remove(g[m])}h.removeEventListener("dispose",o),delete s[h.id];const p=r.get(h);p&&(t.remove(p),r.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,n.memory.geometries--}function a(f,h){return s[h.id]===!0||(h.addEventListener("dispose",o),s[h.id]=!0,n.memory.geometries++),h}function c(f){const h=f.attributes;for(const v in h)t.update(h[v],e.ARRAY_BUFFER);const p=f.morphAttributes;for(const v in p){const g=p[v];for(let m=0,d=g.length;m<d;m++)t.update(g[m],e.ARRAY_BUFFER)}}function l(f){const h=[],p=f.index,v=f.attributes.position;let g=0;if(p!==null){const x=p.array;g=p.version;for(let _=0,M=x.length;_<M;_+=3){const E=x[_+0],w=x[_+1],T=x[_+2];h.push(E,w,w,T,T,E)}}else if(v!==void 0){const x=v.array;g=v.version;for(let _=0,M=x.length/3-1;_<M;_+=3){const E=_+0,w=_+1,T=_+2;h.push(E,w,w,T,T,E)}}else return;const m=new(_h(h)?Th:Eh)(h,1);m.version=g;const d=r.get(f);d&&t.remove(d),r.set(f,m)}function u(f){const h=r.get(f);if(h){const p=f.index;p!==null&&h.version<p.version&&l(f)}else l(f);return r.get(f)}return{get:a,update:c,getWireframeAttribute:u}}function lx(e,t,n){let i;function s(h){i=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function c(h,p){e.drawElements(i,p,r,h*o),n.update(p,i,1)}function l(h,p,v){v!==0&&(e.drawElementsInstanced(i,p,r,h*o,v),n.update(p,i,v))}function u(h,p,v){if(v===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,h,0,v);let m=0;for(let d=0;d<v;d++)m+=p[d];n.update(m,i,1)}function f(h,p,v,g){if(v===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<h.length;d++)l(h[d]/o,p[d],g[d]);else{m.multiDrawElementsInstancedWEBGL(i,p,0,r,h,0,g,0,v);let d=0;for(let x=0;x<v;x++)d+=p[x]*g[x];n.update(d,i,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=f}function ux(e){const t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(n.calls++,o){case e.TRIANGLES:n.triangles+=a*(r/3);break;case e.LINES:n.lines+=a*(r/2);break;case e.LINE_STRIP:n.lines+=a*(r-1);break;case e.LINE_LOOP:n.lines+=a*r;break;case e.POINTS:n.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:s,update:i}}function fx(e,t,n){const i=new WeakMap,s=new re;function r(o,a,c){const l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=u!==void 0?u.length:0;let h=i.get(a);if(h===void 0||h.count!==f){let S=function(){T.dispose(),i.delete(a),a.removeEventListener("dispose",S)};h!==void 0&&h.texture.dispose();const p=a.morphAttributes.position!==void 0,v=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],d=a.morphAttributes.normal||[],x=a.morphAttributes.color||[];let _=0;p===!0&&(_=1),v===!0&&(_=2),g===!0&&(_=3);let M=a.attributes.position.count*_,E=1;M>t.maxTextureSize&&(E=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);const w=new Float32Array(M*E*4*f),T=new Sh(w,M,E,f);T.type=vn,T.needsUpdate=!0;const b=_*4;for(let y=0;y<f;y++){const A=m[y],L=d[y],D=x[y],k=M*E*4*y;for(let I=0;I<A.count;I++){const H=I*b;p===!0&&(s.fromBufferAttribute(A,I),w[k+H+0]=s.x,w[k+H+1]=s.y,w[k+H+2]=s.z,w[k+H+3]=0),v===!0&&(s.fromBufferAttribute(L,I),w[k+H+4]=s.x,w[k+H+5]=s.y,w[k+H+6]=s.z,w[k+H+7]=0),g===!0&&(s.fromBufferAttribute(D,I),w[k+H+8]=s.x,w[k+H+9]=s.y,w[k+H+10]=s.z,w[k+H+11]=D.itemSize===4?s.w:1)}}h={count:f,texture:T,size:new pt(M,E)},i.set(a,h),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(e,"morphTexture",o.morphTexture,n);else{let p=0;for(let g=0;g<l.length;g++)p+=l[g];const v=a.morphTargetsRelative?1:1-p;c.getUniforms().setValue(e,"morphTargetBaseInfluence",v),c.getUniforms().setValue(e,"morphTargetInfluences",l)}c.getUniforms().setValue(e,"morphTargetsTexture",h.texture,n),c.getUniforms().setValue(e,"morphTargetsTextureSize",h.size)}return{update:r}}function hx(e,t,n,i){let s=new WeakMap;function r(c){const l=i.render.frame,u=c.geometry,f=t.get(c,u);if(s.get(f)!==l&&(t.update(f),s.set(f,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(n.update(c.instanceMatrix,e.ARRAY_BUFFER),c.instanceColor!==null&&n.update(c.instanceColor,e.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){const h=c.skeleton;s.get(h)!==l&&(h.update(),s.set(h,l))}return f}function o(){s=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),n.remove(l.instanceMatrix),l.instanceColor!==null&&n.remove(l.instanceColor)}return{update:r,dispose:o}}class Ih extends Re{constructor(t,n,i,s,r,o,a,c,l,u=es){if(u!==es&&u!==gs)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&u===es&&(i=Si),i===void 0&&u===gs&&(i=ms),super(null,s,r,o,a,c,u,i,l),this.isDepthTexture=!0,this.image={width:t,height:n},this.magFilter=a!==void 0?a:We,this.minFilter=c!==void 0?c:We,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const n=super.toJSON(t);return this.compareFunction!==null&&(n.compareFunction=this.compareFunction),n}}const Dh=new Re,Ku=new Ih(1,1),Uh=new Sh,Nh=new Km,kh=new Rh,Qu=[],tf=[],ef=new Float32Array(16),nf=new Float32Array(9),sf=new Float32Array(4);function ws(e,t,n){const i=e[0];if(i<=0||i>0)return e;const s=t*n;let r=Qu[s];if(r===void 0&&(r=new Float32Array(s),Qu[s]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=n,e[o].toArray(r,a)}return r}function xe(e,t){if(e.length!==t.length)return!1;for(let n=0,i=e.length;n<i;n++)if(e[n]!==t[n])return!1;return!0}function ye(e,t){for(let n=0,i=t.length;n<i;n++)e[n]=t[n]}function $o(e,t){let n=tf[t];n===void 0&&(n=new Int32Array(t),tf[t]=n);for(let i=0;i!==t;++i)n[i]=e.allocateTextureUnit();return n}function dx(e,t){const n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function px(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xe(n,t))return;e.uniform2fv(this.addr,t),ye(n,t)}}function mx(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(xe(n,t))return;e.uniform3fv(this.addr,t),ye(n,t)}}function gx(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xe(n,t))return;e.uniform4fv(this.addr,t),ye(n,t)}}function vx(e,t){const n=this.cache,i=t.elements;if(i===void 0){if(xe(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ye(n,t)}else{if(xe(n,i))return;sf.set(i),e.uniformMatrix2fv(this.addr,!1,sf),ye(n,i)}}function xx(e,t){const n=this.cache,i=t.elements;if(i===void 0){if(xe(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ye(n,t)}else{if(xe(n,i))return;nf.set(i),e.uniformMatrix3fv(this.addr,!1,nf),ye(n,i)}}function yx(e,t){const n=this.cache,i=t.elements;if(i===void 0){if(xe(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ye(n,t)}else{if(xe(n,i))return;ef.set(i),e.uniformMatrix4fv(this.addr,!1,ef),ye(n,i)}}function _x(e,t){const n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Mx(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xe(n,t))return;e.uniform2iv(this.addr,t),ye(n,t)}}function Sx(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(xe(n,t))return;e.uniform3iv(this.addr,t),ye(n,t)}}function bx(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xe(n,t))return;e.uniform4iv(this.addr,t),ye(n,t)}}function wx(e,t){const n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Ex(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(xe(n,t))return;e.uniform2uiv(this.addr,t),ye(n,t)}}function Tx(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(xe(n,t))return;e.uniform3uiv(this.addr,t),ye(n,t)}}function Ax(e,t){const n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(xe(n,t))return;e.uniform4uiv(this.addr,t),ye(n,t)}}function Cx(e,t,n){const i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(e.uniform1i(this.addr,s),i[0]=s);let r;this.type===e.SAMPLER_2D_SHADOW?(Ku.compareFunction=yh,r=Ku):r=Dh,n.setTexture2D(t||r,s)}function Rx(e,t,n){const i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(e.uniform1i(this.addr,s),i[0]=s),n.setTexture3D(t||Nh,s)}function Px(e,t,n){const i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(e.uniform1i(this.addr,s),i[0]=s),n.setTextureCube(t||kh,s)}function Lx(e,t,n){const i=this.cache,s=n.allocateTextureUnit();i[0]!==s&&(e.uniform1i(this.addr,s),i[0]=s),n.setTexture2DArray(t||Uh,s)}function Ix(e){switch(e){case 5126:return dx;case 35664:return px;case 35665:return mx;case 35666:return gx;case 35674:return vx;case 35675:return xx;case 35676:return yx;case 5124:case 35670:return _x;case 35667:case 35671:return Mx;case 35668:case 35672:return Sx;case 35669:case 35673:return bx;case 5125:return wx;case 36294:return Ex;case 36295:return Tx;case 36296:return Ax;case 35678:case 36198:case 36298:case 36306:case 35682:return Cx;case 35679:case 36299:case 36307:return Rx;case 35680:case 36300:case 36308:case 36293:return Px;case 36289:case 36303:case 36311:case 36292:return Lx}}function Dx(e,t){e.uniform1fv(this.addr,t)}function Ux(e,t){const n=ws(t,this.size,2);e.uniform2fv(this.addr,n)}function Nx(e,t){const n=ws(t,this.size,3);e.uniform3fv(this.addr,n)}function kx(e,t){const n=ws(t,this.size,4);e.uniform4fv(this.addr,n)}function zx(e,t){const n=ws(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Fx(e,t){const n=ws(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Ox(e,t){const n=ws(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Bx(e,t){e.uniform1iv(this.addr,t)}function Hx(e,t){e.uniform2iv(this.addr,t)}function Vx(e,t){e.uniform3iv(this.addr,t)}function Gx(e,t){e.uniform4iv(this.addr,t)}function Wx(e,t){e.uniform1uiv(this.addr,t)}function Xx(e,t){e.uniform2uiv(this.addr,t)}function qx(e,t){e.uniform3uiv(this.addr,t)}function jx(e,t){e.uniform4uiv(this.addr,t)}function Yx(e,t,n){const i=this.cache,s=t.length,r=$o(n,s);xe(i,r)||(e.uniform1iv(this.addr,r),ye(i,r));for(let o=0;o!==s;++o)n.setTexture2D(t[o]||Dh,r[o])}function Zx(e,t,n){const i=this.cache,s=t.length,r=$o(n,s);xe(i,r)||(e.uniform1iv(this.addr,r),ye(i,r));for(let o=0;o!==s;++o)n.setTexture3D(t[o]||Nh,r[o])}function Jx(e,t,n){const i=this.cache,s=t.length,r=$o(n,s);xe(i,r)||(e.uniform1iv(this.addr,r),ye(i,r));for(let o=0;o!==s;++o)n.setTextureCube(t[o]||kh,r[o])}function $x(e,t,n){const i=this.cache,s=t.length,r=$o(n,s);xe(i,r)||(e.uniform1iv(this.addr,r),ye(i,r));for(let o=0;o!==s;++o)n.setTexture2DArray(t[o]||Uh,r[o])}function Kx(e){switch(e){case 5126:return Dx;case 35664:return Ux;case 35665:return Nx;case 35666:return kx;case 35674:return zx;case 35675:return Fx;case 35676:return Ox;case 5124:case 35670:return Bx;case 35667:case 35671:return Hx;case 35668:case 35672:return Vx;case 35669:case 35673:return Gx;case 5125:return Wx;case 36294:return Xx;case 36295:return qx;case 36296:return jx;case 35678:case 36198:case 36298:case 36306:case 35682:return Yx;case 35679:case 36299:case 36307:return Zx;case 35680:case 36300:case 36308:case 36293:return Jx;case 36289:case 36303:case 36311:case 36292:return $x}}class Qx{constructor(t,n,i){this.id=t,this.addr=i,this.cache=[],this.type=n.type,this.setValue=Ix(n.type)}}class ty{constructor(t,n,i){this.id=t,this.addr=i,this.cache=[],this.type=n.type,this.size=n.size,this.setValue=Kx(n.type)}}class ey{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,n,i){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,n[a.id],i)}}}const Ua=/(\w+)(\])?(\[|\.)?/g;function rf(e,t){e.seq.push(t),e.map[t.id]=t}function ny(e,t,n){const i=e.name,s=i.length;for(Ua.lastIndex=0;;){const r=Ua.exec(i),o=Ua.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){rf(n,l===void 0?new Qx(a,e,t):new ty(a,e,t));break}else{let f=n.map[a];f===void 0&&(f=new ey(a),rf(n,f)),n=f}}}class So{constructor(t,n){this.seq=[],this.map={};const i=t.getProgramParameter(n,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){const r=t.getActiveUniform(n,s),o=t.getUniformLocation(n,r.name);ny(r,o,this)}}setValue(t,n,i,s){const r=this.map[n];r!==void 0&&r.setValue(t,i,s)}setOptional(t,n,i){const s=n[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,n,i,s){for(let r=0,o=n.length;r!==o;++r){const a=n[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,n){const i=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in n&&i.push(o)}return i}}function of(e,t,n){const i=e.createShader(t);return e.shaderSource(i,n),e.compileShader(i),i}const iy=37297;let sy=0;function ry(e,t){const n=e.split(`
`),i=[],s=Math.max(t-6,0),r=Math.min(t+6,n.length);for(let o=s;o<r;o++){const a=o+1;i.push(`${a===t?">":" "} ${a}: ${n[o]}`)}return i.join(`
`)}const af=new Ht;function oy(e){Jt._getMatrix(af,Jt.workingColorSpace,e);const t=`mat3( ${af.elements.map(n=>n.toFixed(4))} )`;switch(Jt.getTransfer(e)){case Zo:return[t,"LinearTransferOETF"];case se:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",e),[t,"LinearTransferOETF"]}}function cf(e,t,n){const i=e.getShaderParameter(t,e.COMPILE_STATUS),s=e.getShaderInfoLog(t).trim();if(i&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return n.toUpperCase()+`

`+s+`

`+ry(e.getShaderSource(t),o)}else return s}function ay(e,t){const n=oy(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,"}"].join(`
`)}function cy(e,t){let n;switch(t){case um:n="Linear";break;case fm:n="Reinhard";break;case hm:n="Cineon";break;case dm:n="ACESFilmic";break;case mm:n="AgX";break;case gm:n="Neutral";break;case pm:n="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),n="Linear"}return"vec3 "+e+"( vec3 color ) { return "+n+"ToneMapping( color ); }"}const $r=new N;function ly(){Jt.getLuminanceCoefficients($r);const e=$r.x.toFixed(4),t=$r.y.toFixed(4),n=$r.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${e}, ${t}, ${n} );`,"	return dot( weights, rgb );","}"].join(`
`)}function uy(e){return[e.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",e.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Vs).join(`
`)}function fy(e){const t=[];for(const n in e){const i=e[n];i!==!1&&t.push("#define "+n+" "+i)}return t.join(`
`)}function hy(e,t){const n={},i=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){const r=e.getActiveAttrib(t,s),o=r.name;let a=1;r.type===e.FLOAT_MAT2&&(a=2),r.type===e.FLOAT_MAT3&&(a=3),r.type===e.FLOAT_MAT4&&(a=4),n[o]={type:r.type,location:e.getAttribLocation(t,o),locationSize:a}}return n}function Vs(e){return e!==""}function lf(e,t){const n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function uf(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const dy=/^[ \t]*#include +<([\w\d./]+)>/gm;function Bc(e){return e.replace(dy,my)}const py=new Map;function my(e,t){let n=Xt[t];if(n===void 0){const i=py.get(t);if(i!==void 0)n=Xt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Bc(n)}const gy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ff(e){return e.replace(gy,vy)}function vy(e,t,n,i){let s="";for(let r=parseInt(t);r<parseInt(n);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function hf(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision==="highp"?t+=`
#define HIGH_PRECISION`:e.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:e.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function xy(e){let t="SHADOWMAP_TYPE_BASIC";return e.shadowMapType===ch?t="SHADOWMAP_TYPE_PCF":e.shadowMapType===Gp?t="SHADOWMAP_TYPE_PCF_SOFT":e.shadowMapType===Rn&&(t="SHADOWMAP_TYPE_VSM"),t}function yy(e){let t="ENVMAP_TYPE_CUBE";if(e.envMap)switch(e.envMapMode){case ds:case ps:t="ENVMAP_TYPE_CUBE";break;case Yo:t="ENVMAP_TYPE_CUBE_UV";break}return t}function _y(e){let t="ENVMAP_MODE_REFLECTION";if(e.envMap)switch(e.envMapMode){case ps:t="ENVMAP_MODE_REFRACTION";break}return t}function My(e){let t="ENVMAP_BLENDING_NONE";if(e.envMap)switch(e.combine){case vl:t="ENVMAP_BLENDING_MULTIPLY";break;case cm:t="ENVMAP_BLENDING_MIX";break;case lm:t="ENVMAP_BLENDING_ADD";break}return t}function Sy(e){const t=e.envMapCubeUVHeight;if(t===null)return null;const n=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,n),7*16)),texelHeight:i,maxMip:n}}function by(e,t,n,i){const s=e.getContext(),r=n.defines;let o=n.vertexShader,a=n.fragmentShader;const c=xy(n),l=yy(n),u=_y(n),f=My(n),h=Sy(n),p=uy(n),v=fy(r),g=s.createProgram();let m,d,x=n.glslVersion?"#version "+n.glslVersion+`
`:"";n.isRawShaderMaterial?(m=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,v].filter(Vs).join(`
`),m.length>0&&(m+=`
`),d=["#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,v].filter(Vs).join(`
`),d.length>0&&(d+=`
`)):(m=[hf(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,v,n.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",n.batching?"#define USE_BATCHING":"",n.batchingColor?"#define USE_BATCHING_COLOR":"",n.instancing?"#define USE_INSTANCING":"",n.instancingColor?"#define USE_INSTANCING_COLOR":"",n.instancingMorph?"#define USE_INSTANCING_MORPH":"",n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.map?"#define USE_MAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+u:"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.displacementMap?"#define USE_DISPLACEMENTMAP":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.mapUv?"#define MAP_UV "+n.mapUv:"",n.alphaMapUv?"#define ALPHAMAP_UV "+n.alphaMapUv:"",n.lightMapUv?"#define LIGHTMAP_UV "+n.lightMapUv:"",n.aoMapUv?"#define AOMAP_UV "+n.aoMapUv:"",n.emissiveMapUv?"#define EMISSIVEMAP_UV "+n.emissiveMapUv:"",n.bumpMapUv?"#define BUMPMAP_UV "+n.bumpMapUv:"",n.normalMapUv?"#define NORMALMAP_UV "+n.normalMapUv:"",n.displacementMapUv?"#define DISPLACEMENTMAP_UV "+n.displacementMapUv:"",n.metalnessMapUv?"#define METALNESSMAP_UV "+n.metalnessMapUv:"",n.roughnessMapUv?"#define ROUGHNESSMAP_UV "+n.roughnessMapUv:"",n.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+n.anisotropyMapUv:"",n.clearcoatMapUv?"#define CLEARCOATMAP_UV "+n.clearcoatMapUv:"",n.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+n.clearcoatNormalMapUv:"",n.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+n.clearcoatRoughnessMapUv:"",n.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+n.iridescenceMapUv:"",n.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+n.iridescenceThicknessMapUv:"",n.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+n.sheenColorMapUv:"",n.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+n.sheenRoughnessMapUv:"",n.specularMapUv?"#define SPECULARMAP_UV "+n.specularMapUv:"",n.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+n.specularColorMapUv:"",n.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+n.specularIntensityMapUv:"",n.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+n.transmissionMapUv:"",n.thicknessMapUv?"#define THICKNESSMAP_UV "+n.thicknessMapUv:"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.flatShading?"#define FLAT_SHADED":"",n.skinning?"#define USE_SKINNING":"",n.morphTargets?"#define USE_MORPHTARGETS":"",n.morphNormals&&n.flatShading===!1?"#define USE_MORPHNORMALS":"",n.morphColors?"#define USE_MORPHCOLORS":"",n.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+n.morphTextureStride:"",n.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+n.morphTargetsCount:"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+c:"",n.sizeAttenuation?"#define USE_SIZEATTENUATION":"",n.numLightProbes>0?"#define USE_LIGHT_PROBES":"",n.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",n.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Vs).join(`
`),d=[hf(n),"#define SHADER_TYPE "+n.shaderType,"#define SHADER_NAME "+n.shaderName,v,n.useFog&&n.fog?"#define USE_FOG":"",n.useFog&&n.fogExp2?"#define FOG_EXP2":"",n.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",n.map?"#define USE_MAP":"",n.matcap?"#define USE_MATCAP":"",n.envMap?"#define USE_ENVMAP":"",n.envMap?"#define "+l:"",n.envMap?"#define "+u:"",n.envMap?"#define "+f:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",n.lightMap?"#define USE_LIGHTMAP":"",n.aoMap?"#define USE_AOMAP":"",n.bumpMap?"#define USE_BUMPMAP":"",n.normalMap?"#define USE_NORMALMAP":"",n.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",n.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",n.emissiveMap?"#define USE_EMISSIVEMAP":"",n.anisotropy?"#define USE_ANISOTROPY":"",n.anisotropyMap?"#define USE_ANISOTROPYMAP":"",n.clearcoat?"#define USE_CLEARCOAT":"",n.clearcoatMap?"#define USE_CLEARCOATMAP":"",n.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",n.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",n.dispersion?"#define USE_DISPERSION":"",n.iridescence?"#define USE_IRIDESCENCE":"",n.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",n.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",n.specularMap?"#define USE_SPECULARMAP":"",n.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",n.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",n.roughnessMap?"#define USE_ROUGHNESSMAP":"",n.metalnessMap?"#define USE_METALNESSMAP":"",n.alphaMap?"#define USE_ALPHAMAP":"",n.alphaTest?"#define USE_ALPHATEST":"",n.alphaHash?"#define USE_ALPHAHASH":"",n.sheen?"#define USE_SHEEN":"",n.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",n.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",n.transmission?"#define USE_TRANSMISSION":"",n.transmissionMap?"#define USE_TRANSMISSIONMAP":"",n.thicknessMap?"#define USE_THICKNESSMAP":"",n.vertexTangents&&n.flatShading===!1?"#define USE_TANGENT":"",n.vertexColors||n.instancingColor||n.batchingColor?"#define USE_COLOR":"",n.vertexAlphas?"#define USE_COLOR_ALPHA":"",n.vertexUv1s?"#define USE_UV1":"",n.vertexUv2s?"#define USE_UV2":"",n.vertexUv3s?"#define USE_UV3":"",n.pointsUvs?"#define USE_POINTS_UV":"",n.gradientMap?"#define USE_GRADIENTMAP":"",n.flatShading?"#define FLAT_SHADED":"",n.doubleSided?"#define DOUBLE_SIDED":"",n.flipSided?"#define FLIP_SIDED":"",n.shadowMapEnabled?"#define USE_SHADOWMAP":"",n.shadowMapEnabled?"#define "+c:"",n.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",n.numLightProbes>0?"#define USE_LIGHT_PROBES":"",n.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",n.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",n.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",n.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",n.toneMapping!==$n?"#define TONE_MAPPING":"",n.toneMapping!==$n?Xt.tonemapping_pars_fragment:"",n.toneMapping!==$n?cy("toneMapping",n.toneMapping):"",n.dithering?"#define DITHERING":"",n.opaque?"#define OPAQUE":"",Xt.colorspace_pars_fragment,ay("linearToOutputTexel",n.outputColorSpace),ly(),n.useDepthPacking?"#define DEPTH_PACKING "+n.depthPacking:"",`
`].filter(Vs).join(`
`)),o=Bc(o),o=lf(o,n),o=uf(o,n),a=Bc(a),a=lf(a,n),a=uf(a,n),o=ff(o),a=ff(a),n.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,m=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,d=["#define varying in",n.glslVersion===bu?"":"layout(location = 0) out highp vec4 pc_fragColor;",n.glslVersion===bu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);const _=x+m+o,M=x+d+a,E=of(s,s.VERTEX_SHADER,_),w=of(s,s.FRAGMENT_SHADER,M);s.attachShader(g,E),s.attachShader(g,w),n.index0AttributeName!==void 0?s.bindAttribLocation(g,0,n.index0AttributeName):n.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function T(A){if(e.debug.checkShaderErrors){const L=s.getProgramInfoLog(g).trim(),D=s.getShaderInfoLog(E).trim(),k=s.getShaderInfoLog(w).trim();let I=!0,H=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(I=!1,typeof e.debug.onShaderError=="function")e.debug.onShaderError(s,g,E,w);else{const q=cf(s,E,"vertex"),F=cf(s,w,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+L+`
`+q+`
`+F)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(D===""||k==="")&&(H=!1);H&&(A.diagnostics={runnable:I,programLog:L,vertexShader:{log:D,prefix:m},fragmentShader:{log:k,prefix:d}})}s.deleteShader(E),s.deleteShader(w),b=new So(s,g),S=hy(s,g)}let b;this.getUniforms=function(){return b===void 0&&T(this),b};let S;this.getAttributes=function(){return S===void 0&&T(this),S};let y=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(g,iy)),y},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=sy++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=E,this.fragmentShader=w,this}let wy=0;class Ey{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const n=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(n),r=this._getShaderStage(i),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const n=this.materialCache.get(t);for(const i of n)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const n=this.materialCache;let i=n.get(t);return i===void 0&&(i=new Set,n.set(t,i)),i}_getShaderStage(t){const n=this.shaderCache;let i=n.get(t);return i===void 0&&(i=new Ty(t),n.set(t,i)),i}}class Ty{constructor(t){this.id=wy++,this.code=t,this.usedTimes=0}}function Ay(e,t,n,i,s,r,o){const a=new Al,c=new Ey,l=new Set,u=[],f=s.logarithmicDepthBuffer,h=s.vertexTextures;let p=s.precision;const v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(S){return l.add(S),S===0?"uv":`uv${S}`}function m(S,y,A,L,D){const k=L.fog,I=D.geometry,H=S.isMeshStandardMaterial?L.environment:null,q=(S.isMeshStandardMaterial?n:t).get(S.envMap||H),F=q&&q.mapping===Yo?q.image.height:null,j=v[S.type];S.precision!==null&&(p=s.getMaxPrecision(S.precision),p!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",p,"instead."));const et=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,Y=et!==void 0?et.length:0;let at=0;I.morphAttributes.position!==void 0&&(at=1),I.morphAttributes.normal!==void 0&&(at=2),I.morphAttributes.color!==void 0&&(at=3);let ct,G,K,ht;if(j){const ie=gn[j];ct=ie.vertexShader,G=ie.fragmentShader}else ct=S.vertexShader,G=S.fragmentShader,c.update(S),K=c.getVertexShaderID(S),ht=c.getFragmentShaderID(S);const st=e.getRenderTarget(),mt=e.state.buffers.depth.getReversed(),_t=D.isInstancedMesh===!0,Ut=D.isBatchedMesh===!0,Rt=!!S.map,J=!!S.matcap,rt=!!q,U=!!S.aoMap,Et=!!S.lightMap,ot=!!S.bumpMap,dt=!!S.normalMap,ut=!!S.displacementMap,Ct=!!S.emissiveMap,vt=!!S.metalnessMap,P=!!S.roughnessMap,C=S.anisotropy>0,V=S.clearcoat>0,Q=S.dispersion>0,it=S.iridescence>0,tt=S.sheen>0,Pt=S.transmission>0,xt=C&&!!S.anisotropyMap,wt=V&&!!S.clearcoatMap,qt=V&&!!S.clearcoatNormalMap,lt=V&&!!S.clearcoatRoughnessMap,Tt=it&&!!S.iridescenceMap,kt=it&&!!S.iridescenceThicknessMap,zt=tt&&!!S.sheenColorMap,At=tt&&!!S.sheenRoughnessMap,Yt=!!S.specularMap,Wt=!!S.specularColorMap,oe=!!S.specularIntensityMap,z=Pt&&!!S.transmissionMap,yt=Pt&&!!S.thicknessMap,$=!!S.gradientMap,nt=!!S.alphaMap,bt=S.alphaTest>0,Mt=!!S.alphaHash,Vt=!!S.extensions;let he=$n;S.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&(he=e.toneMapping);const Ee={shaderID:j,shaderType:S.type,shaderName:S.name,vertexShader:ct,fragmentShader:G,defines:S.defines,customVertexShaderID:K,customFragmentShaderID:ht,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:p,batching:Ut,batchingColor:Ut&&D._colorsTexture!==null,instancing:_t,instancingColor:_t&&D.instanceColor!==null,instancingMorph:_t&&D.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:st===null?e.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:Ss,alphaToCoverage:!!S.alphaToCoverage,map:Rt,matcap:J,envMap:rt,envMapMode:rt&&q.mapping,envMapCubeUVHeight:F,aoMap:U,lightMap:Et,bumpMap:ot,normalMap:dt,displacementMap:h&&ut,emissiveMap:Ct,normalMapObjectSpace:dt&&S.normalMapType===_m,normalMapTangentSpace:dt&&S.normalMapType===El,metalnessMap:vt,roughnessMap:P,anisotropy:C,anisotropyMap:xt,clearcoat:V,clearcoatMap:wt,clearcoatNormalMap:qt,clearcoatRoughnessMap:lt,dispersion:Q,iridescence:it,iridescenceMap:Tt,iridescenceThicknessMap:kt,sheen:tt,sheenColorMap:zt,sheenRoughnessMap:At,specularMap:Yt,specularColorMap:Wt,specularIntensityMap:oe,transmission:Pt,transmissionMap:z,thicknessMap:yt,gradientMap:$,opaque:S.transparent===!1&&S.blending===ts&&S.alphaToCoverage===!1,alphaMap:nt,alphaTest:bt,alphaHash:Mt,combine:S.combine,mapUv:Rt&&g(S.map.channel),aoMapUv:U&&g(S.aoMap.channel),lightMapUv:Et&&g(S.lightMap.channel),bumpMapUv:ot&&g(S.bumpMap.channel),normalMapUv:dt&&g(S.normalMap.channel),displacementMapUv:ut&&g(S.displacementMap.channel),emissiveMapUv:Ct&&g(S.emissiveMap.channel),metalnessMapUv:vt&&g(S.metalnessMap.channel),roughnessMapUv:P&&g(S.roughnessMap.channel),anisotropyMapUv:xt&&g(S.anisotropyMap.channel),clearcoatMapUv:wt&&g(S.clearcoatMap.channel),clearcoatNormalMapUv:qt&&g(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:lt&&g(S.clearcoatRoughnessMap.channel),iridescenceMapUv:Tt&&g(S.iridescenceMap.channel),iridescenceThicknessMapUv:kt&&g(S.iridescenceThicknessMap.channel),sheenColorMapUv:zt&&g(S.sheenColorMap.channel),sheenRoughnessMapUv:At&&g(S.sheenRoughnessMap.channel),specularMapUv:Yt&&g(S.specularMap.channel),specularColorMapUv:Wt&&g(S.specularColorMap.channel),specularIntensityMapUv:oe&&g(S.specularIntensityMap.channel),transmissionMapUv:z&&g(S.transmissionMap.channel),thicknessMapUv:yt&&g(S.thicknessMap.channel),alphaMapUv:nt&&g(S.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(dt||C),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!I.attributes.uv&&(Rt||nt),fog:!!k,useFog:S.fog===!0,fogExp2:!!k&&k.isFogExp2,flatShading:S.flatShading===!0,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:mt,skinning:D.isSkinnedMesh===!0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:Y,morphTextureStride:at,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:e.shadowMap.enabled&&A.length>0,shadowMapType:e.shadowMap.type,toneMapping:he,decodeVideoTexture:Rt&&S.map.isVideoTexture===!0&&Jt.getTransfer(S.map.colorSpace)===se,decodeVideoTextureEmissive:Ct&&S.emissiveMap.isVideoTexture===!0&&Jt.getTransfer(S.emissiveMap.colorSpace)===se,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===an,flipSided:S.side===Fe,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:Vt&&S.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Vt&&S.extensions.multiDraw===!0||Ut)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return Ee.vertexUv1s=l.has(1),Ee.vertexUv2s=l.has(2),Ee.vertexUv3s=l.has(3),l.clear(),Ee}function d(S){const y=[];if(S.shaderID?y.push(S.shaderID):(y.push(S.customVertexShaderID),y.push(S.customFragmentShaderID)),S.defines!==void 0)for(const A in S.defines)y.push(A),y.push(S.defines[A]);return S.isRawShaderMaterial===!1&&(x(y,S),_(y,S),y.push(e.outputColorSpace)),y.push(S.customProgramCacheKey),y.join()}function x(S,y){S.push(y.precision),S.push(y.outputColorSpace),S.push(y.envMapMode),S.push(y.envMapCubeUVHeight),S.push(y.mapUv),S.push(y.alphaMapUv),S.push(y.lightMapUv),S.push(y.aoMapUv),S.push(y.bumpMapUv),S.push(y.normalMapUv),S.push(y.displacementMapUv),S.push(y.emissiveMapUv),S.push(y.metalnessMapUv),S.push(y.roughnessMapUv),S.push(y.anisotropyMapUv),S.push(y.clearcoatMapUv),S.push(y.clearcoatNormalMapUv),S.push(y.clearcoatRoughnessMapUv),S.push(y.iridescenceMapUv),S.push(y.iridescenceThicknessMapUv),S.push(y.sheenColorMapUv),S.push(y.sheenRoughnessMapUv),S.push(y.specularMapUv),S.push(y.specularColorMapUv),S.push(y.specularIntensityMapUv),S.push(y.transmissionMapUv),S.push(y.thicknessMapUv),S.push(y.combine),S.push(y.fogExp2),S.push(y.sizeAttenuation),S.push(y.morphTargetsCount),S.push(y.morphAttributeCount),S.push(y.numDirLights),S.push(y.numPointLights),S.push(y.numSpotLights),S.push(y.numSpotLightMaps),S.push(y.numHemiLights),S.push(y.numRectAreaLights),S.push(y.numDirLightShadows),S.push(y.numPointLightShadows),S.push(y.numSpotLightShadows),S.push(y.numSpotLightShadowsWithMaps),S.push(y.numLightProbes),S.push(y.shadowMapType),S.push(y.toneMapping),S.push(y.numClippingPlanes),S.push(y.numClipIntersection),S.push(y.depthPacking)}function _(S,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),y.batchingColor&&a.enable(21),S.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reverseDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.decodeVideoTextureEmissive&&a.enable(20),y.alphaToCoverage&&a.enable(21),S.push(a.mask)}function M(S){const y=v[S.type];let A;if(y){const L=gn[y];A=u0.clone(L.uniforms)}else A=S.uniforms;return A}function E(S,y){let A;for(let L=0,D=u.length;L<D;L++){const k=u[L];if(k.cacheKey===y){A=k,++A.usedTimes;break}}return A===void 0&&(A=new by(e,y,S,r),u.push(A)),A}function w(S){if(--S.usedTimes===0){const y=u.indexOf(S);u[y]=u[u.length-1],u.pop(),S.destroy()}}function T(S){c.remove(S)}function b(){c.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:M,acquireProgram:E,releaseProgram:w,releaseShaderCache:T,programs:u,dispose:b}}function Cy(){let e=new WeakMap;function t(o){return e.has(o)}function n(o){let a=e.get(o);return a===void 0&&(a={},e.set(o,a)),a}function i(o){e.delete(o)}function s(o,a,c){e.get(o)[a]=c}function r(){e=new WeakMap}return{has:t,get:n,remove:i,update:s,dispose:r}}function Ry(e,t){return e.groupOrder!==t.groupOrder?e.groupOrder-t.groupOrder:e.renderOrder!==t.renderOrder?e.renderOrder-t.renderOrder:e.material.id!==t.material.id?e.material.id-t.material.id:e.z!==t.z?e.z-t.z:e.id-t.id}function df(e,t){return e.groupOrder!==t.groupOrder?e.groupOrder-t.groupOrder:e.renderOrder!==t.renderOrder?e.renderOrder-t.renderOrder:e.z!==t.z?t.z-e.z:e.id-t.id}function pf(){const e=[];let t=0;const n=[],i=[],s=[];function r(){t=0,n.length=0,i.length=0,s.length=0}function o(f,h,p,v,g,m){let d=e[t];return d===void 0?(d={id:f.id,object:f,geometry:h,material:p,groupOrder:v,renderOrder:f.renderOrder,z:g,group:m},e[t]=d):(d.id=f.id,d.object=f,d.geometry=h,d.material=p,d.groupOrder=v,d.renderOrder=f.renderOrder,d.z=g,d.group=m),t++,d}function a(f,h,p,v,g,m){const d=o(f,h,p,v,g,m);p.transmission>0?i.push(d):p.transparent===!0?s.push(d):n.push(d)}function c(f,h,p,v,g,m){const d=o(f,h,p,v,g,m);p.transmission>0?i.unshift(d):p.transparent===!0?s.unshift(d):n.unshift(d)}function l(f,h){n.length>1&&n.sort(f||Ry),i.length>1&&i.sort(h||df),s.length>1&&s.sort(h||df)}function u(){for(let f=t,h=e.length;f<h;f++){const p=e[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:n,transmissive:i,transparent:s,init:r,push:a,unshift:c,finish:u,sort:l}}function Py(){let e=new WeakMap;function t(i,s){const r=e.get(i);let o;return r===void 0?(o=new pf,e.set(i,[o])):s>=r.length?(o=new pf,r.push(o)):o=r[s],o}function n(){e=new WeakMap}return{get:t,dispose:n}}function Ly(){const e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"DirectionalLight":n={direction:new N,color:new Bt};break;case"SpotLight":n={position:new N,direction:new N,color:new Bt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":n={position:new N,color:new Bt,distance:0,decay:0};break;case"HemisphereLight":n={direction:new N,skyColor:new Bt,groundColor:new Bt};break;case"RectAreaLight":n={color:new Bt,position:new N,halfWidth:new N,halfHeight:new N};break}return e[t.id]=n,n}}}function Iy(){const e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case"DirectionalLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt};break;case"SpotLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt};break;case"PointLight":n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new pt,shadowCameraNear:1,shadowCameraFar:1e3};break}return e[t.id]=n,n}}}let Dy=0;function Uy(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+(t.map?1:0)-(e.map?1:0)}function Ny(e){const t=new Ly,n=Iy(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new N);const s=new N,r=new te,o=new te;function a(l){let u=0,f=0,h=0;for(let S=0;S<9;S++)i.probe[S].set(0,0,0);let p=0,v=0,g=0,m=0,d=0,x=0,_=0,M=0,E=0,w=0,T=0;l.sort(Uy);for(let S=0,y=l.length;S<y;S++){const A=l[S],L=A.color,D=A.intensity,k=A.distance,I=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)u+=L.r*D,f+=L.g*D,h+=L.b*D;else if(A.isLightProbe){for(let H=0;H<9;H++)i.probe[H].addScaledVector(A.sh.coefficients[H],D);T++}else if(A.isDirectionalLight){const H=t.get(A);if(H.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const q=A.shadow,F=n.get(A);F.shadowIntensity=q.intensity,F.shadowBias=q.bias,F.shadowNormalBias=q.normalBias,F.shadowRadius=q.radius,F.shadowMapSize=q.mapSize,i.directionalShadow[p]=F,i.directionalShadowMap[p]=I,i.directionalShadowMatrix[p]=A.shadow.matrix,x++}i.directional[p]=H,p++}else if(A.isSpotLight){const H=t.get(A);H.position.setFromMatrixPosition(A.matrixWorld),H.color.copy(L).multiplyScalar(D),H.distance=k,H.coneCos=Math.cos(A.angle),H.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),H.decay=A.decay,i.spot[g]=H;const q=A.shadow;if(A.map&&(i.spotLightMap[E]=A.map,E++,q.updateMatrices(A),A.castShadow&&w++),i.spotLightMatrix[g]=q.matrix,A.castShadow){const F=n.get(A);F.shadowIntensity=q.intensity,F.shadowBias=q.bias,F.shadowNormalBias=q.normalBias,F.shadowRadius=q.radius,F.shadowMapSize=q.mapSize,i.spotShadow[g]=F,i.spotShadowMap[g]=I,M++}g++}else if(A.isRectAreaLight){const H=t.get(A);H.color.copy(L).multiplyScalar(D),H.halfWidth.set(A.width*.5,0,0),H.halfHeight.set(0,A.height*.5,0),i.rectArea[m]=H,m++}else if(A.isPointLight){const H=t.get(A);if(H.color.copy(A.color).multiplyScalar(A.intensity),H.distance=A.distance,H.decay=A.decay,A.castShadow){const q=A.shadow,F=n.get(A);F.shadowIntensity=q.intensity,F.shadowBias=q.bias,F.shadowNormalBias=q.normalBias,F.shadowRadius=q.radius,F.shadowMapSize=q.mapSize,F.shadowCameraNear=q.camera.near,F.shadowCameraFar=q.camera.far,i.pointShadow[v]=F,i.pointShadowMap[v]=I,i.pointShadowMatrix[v]=A.shadow.matrix,_++}i.point[v]=H,v++}else if(A.isHemisphereLight){const H=t.get(A);H.skyColor.copy(A.color).multiplyScalar(D),H.groundColor.copy(A.groundColor).multiplyScalar(D),i.hemi[d]=H,d++}}m>0&&(e.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=gt.LTC_FLOAT_1,i.rectAreaLTC2=gt.LTC_FLOAT_2):(i.rectAreaLTC1=gt.LTC_HALF_1,i.rectAreaLTC2=gt.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=f,i.ambient[2]=h;const b=i.hash;(b.directionalLength!==p||b.pointLength!==v||b.spotLength!==g||b.rectAreaLength!==m||b.hemiLength!==d||b.numDirectionalShadows!==x||b.numPointShadows!==_||b.numSpotShadows!==M||b.numSpotMaps!==E||b.numLightProbes!==T)&&(i.directional.length=p,i.spot.length=g,i.rectArea.length=m,i.point.length=v,i.hemi.length=d,i.directionalShadow.length=x,i.directionalShadowMap.length=x,i.pointShadow.length=_,i.pointShadowMap.length=_,i.spotShadow.length=M,i.spotShadowMap.length=M,i.directionalShadowMatrix.length=x,i.pointShadowMatrix.length=_,i.spotLightMatrix.length=M+E-w,i.spotLightMap.length=E,i.numSpotLightShadowsWithMaps=w,i.numLightProbes=T,b.directionalLength=p,b.pointLength=v,b.spotLength=g,b.rectAreaLength=m,b.hemiLength=d,b.numDirectionalShadows=x,b.numPointShadows=_,b.numSpotShadows=M,b.numSpotMaps=E,b.numLightProbes=T,i.version=Dy++)}function c(l,u){let f=0,h=0,p=0,v=0,g=0;const m=u.matrixWorldInverse;for(let d=0,x=l.length;d<x;d++){const _=l[d];if(_.isDirectionalLight){const M=i.directional[f];M.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),f++}else if(_.isSpotLight){const M=i.spot[p];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(m),M.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),M.direction.sub(s),M.direction.transformDirection(m),p++}else if(_.isRectAreaLight){const M=i.rectArea[v];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(m),o.identity(),r.copy(_.matrixWorld),r.premultiply(m),o.extractRotation(r),M.halfWidth.set(_.width*.5,0,0),M.halfHeight.set(0,_.height*.5,0),M.halfWidth.applyMatrix4(o),M.halfHeight.applyMatrix4(o),v++}else if(_.isPointLight){const M=i.point[h];M.position.setFromMatrixPosition(_.matrixWorld),M.position.applyMatrix4(m),h++}else if(_.isHemisphereLight){const M=i.hemi[g];M.direction.setFromMatrixPosition(_.matrixWorld),M.direction.transformDirection(m),g++}}}return{setup:a,setupView:c,state:i}}function mf(e){const t=new Ny(e),n=[],i=[];function s(u){l.camera=u,n.length=0,i.length=0}function r(u){n.push(u)}function o(u){i.push(u)}function a(){t.setup(n)}function c(u){t.setupView(n,u)}const l={lightsArray:n,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function ky(e){let t=new WeakMap;function n(s,r=0){const o=t.get(s);let a;return o===void 0?(a=new mf(e),t.set(s,[a])):r>=o.length?(a=new mf(e),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:n,dispose:i}}class zy extends si{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=xm,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Fy extends si{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Oy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,By=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Hy(e,t,n){let i=new Cl;const s=new pt,r=new pt,o=new re,a=new zy({depthPacking:ym}),c=new Fy,l={},u=n.maxTextureSize,f={[ei]:Fe,[Fe]:ei,[an]:an},h=new ni({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new pt},radius:{value:4}},vertexShader:Oy,fragmentShader:By}),p=h.clone();p.defines.HORIZONTAL_PASS=1;const v=new ve;v.setAttribute("position",new hn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new be(v,h),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ch;let d=this.type;this.render=function(w,T,b){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||w.length===0)return;const S=e.getRenderTarget(),y=e.getActiveCubeFace(),A=e.getActiveMipmapLevel(),L=e.state;L.setBlending(Jn),L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);const D=d!==Rn&&this.type===Rn,k=d===Rn&&this.type!==Rn;for(let I=0,H=w.length;I<H;I++){const q=w[I],F=q.shadow;if(F===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;s.copy(F.mapSize);const j=F.getFrameExtents();if(s.multiply(j),r.copy(F.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/j.x),s.x=r.x*j.x,F.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/j.y),s.y=r.y*j.y,F.mapSize.y=r.y)),F.map===null||D===!0||k===!0){const Y=this.type!==Rn?{minFilter:We,magFilter:We}:{};F.map!==null&&F.map.dispose(),F.map=new bi(s.x,s.y,Y),F.map.texture.name=q.name+".shadowMap",F.camera.updateProjectionMatrix()}e.setRenderTarget(F.map),e.clear();const et=F.getViewportCount();for(let Y=0;Y<et;Y++){const at=F.getViewport(Y);o.set(r.x*at.x,r.y*at.y,r.x*at.z,r.y*at.w),L.viewport(o),F.updateMatrices(q,Y),i=F.getFrustum(),M(T,b,F.camera,q,this.type)}F.isPointLightShadow!==!0&&this.type===Rn&&x(F,b),F.needsUpdate=!1}d=this.type,m.needsUpdate=!1,e.setRenderTarget(S,y,A)};function x(w,T){const b=t.update(g);h.defines.VSM_SAMPLES!==w.blurSamples&&(h.defines.VSM_SAMPLES=w.blurSamples,p.defines.VSM_SAMPLES=w.blurSamples,h.needsUpdate=!0,p.needsUpdate=!0),w.mapPass===null&&(w.mapPass=new bi(s.x,s.y)),h.uniforms.shadow_pass.value=w.map.texture,h.uniforms.resolution.value=w.mapSize,h.uniforms.radius.value=w.radius,e.setRenderTarget(w.mapPass),e.clear(),e.renderBufferDirect(T,null,b,h,g,null),p.uniforms.shadow_pass.value=w.mapPass.texture,p.uniforms.resolution.value=w.mapSize,p.uniforms.radius.value=w.radius,e.setRenderTarget(w.map),e.clear(),e.renderBufferDirect(T,null,b,p,g,null)}function _(w,T,b,S){let y=null;const A=b.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(A!==void 0)y=A;else if(y=b.isPointLight===!0?c:a,e.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const L=y.uuid,D=T.uuid;let k=l[L];k===void 0&&(k={},l[L]=k);let I=k[D];I===void 0&&(I=y.clone(),k[D]=I,T.addEventListener("dispose",E)),y=I}if(y.visible=T.visible,y.wireframe=T.wireframe,S===Rn?y.side=T.shadowSide!==null?T.shadowSide:T.side:y.side=T.shadowSide!==null?T.shadowSide:f[T.side],y.alphaMap=T.alphaMap,y.alphaTest=T.alphaTest,y.map=T.map,y.clipShadows=T.clipShadows,y.clippingPlanes=T.clippingPlanes,y.clipIntersection=T.clipIntersection,y.displacementMap=T.displacementMap,y.displacementScale=T.displacementScale,y.displacementBias=T.displacementBias,y.wireframeLinewidth=T.wireframeLinewidth,y.linewidth=T.linewidth,b.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const L=e.properties.get(y);L.light=b}return y}function M(w,T,b,S,y){if(w.visible===!1)return;if(w.layers.test(T.layers)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&y===Rn)&&(!w.frustumCulled||i.intersectsObject(w))){w.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,w.matrixWorld);const D=t.update(w),k=w.material;if(Array.isArray(k)){const I=D.groups;for(let H=0,q=I.length;H<q;H++){const F=I[H],j=k[F.materialIndex];if(j&&j.visible){const et=_(w,j,S,y);w.onBeforeShadow(e,w,T,b,D,et,F),e.renderBufferDirect(b,null,D,et,w,F),w.onAfterShadow(e,w,T,b,D,et,F)}}}else if(k.visible){const I=_(w,k,S,y);w.onBeforeShadow(e,w,T,b,D,I,null),e.renderBufferDirect(b,null,D,I,w,null),w.onAfterShadow(e,w,T,b,D,I,null)}}const L=w.children;for(let D=0,k=L.length;D<k;D++)M(L[D],T,b,S,y)}function E(w){w.target.removeEventListener("dispose",E);for(const b in l){const S=l[b],y=w.target.uuid;y in S&&(S[y].dispose(),delete S[y])}}}const Vy={[sc]:rc,[oc]:lc,[ac]:uc,[hs]:cc,[rc]:sc,[lc]:oc,[uc]:ac,[cc]:hs};function Gy(e,t){function n(){let z=!1;const yt=new re;let $=null;const nt=new re(0,0,0,0);return{setMask:function(bt){$!==bt&&!z&&(e.colorMask(bt,bt,bt,bt),$=bt)},setLocked:function(bt){z=bt},setClear:function(bt,Mt,Vt,he,Ee){Ee===!0&&(bt*=he,Mt*=he,Vt*=he),yt.set(bt,Mt,Vt,he),nt.equals(yt)===!1&&(e.clearColor(bt,Mt,Vt,he),nt.copy(yt))},reset:function(){z=!1,$=null,nt.set(-1,0,0,0)}}}function i(){let z=!1,yt=!1,$=null,nt=null,bt=null;return{setReversed:function(Mt){if(yt!==Mt){const Vt=t.get("EXT_clip_control");yt?Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.ZERO_TO_ONE_EXT):Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.NEGATIVE_ONE_TO_ONE_EXT);const he=bt;bt=null,this.setClear(he)}yt=Mt},getReversed:function(){return yt},setTest:function(Mt){Mt?st(e.DEPTH_TEST):mt(e.DEPTH_TEST)},setMask:function(Mt){$!==Mt&&!z&&(e.depthMask(Mt),$=Mt)},setFunc:function(Mt){if(yt&&(Mt=Vy[Mt]),nt!==Mt){switch(Mt){case sc:e.depthFunc(e.NEVER);break;case rc:e.depthFunc(e.ALWAYS);break;case oc:e.depthFunc(e.LESS);break;case hs:e.depthFunc(e.LEQUAL);break;case ac:e.depthFunc(e.EQUAL);break;case cc:e.depthFunc(e.GEQUAL);break;case lc:e.depthFunc(e.GREATER);break;case uc:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}nt=Mt}},setLocked:function(Mt){z=Mt},setClear:function(Mt){bt!==Mt&&(yt&&(Mt=1-Mt),e.clearDepth(Mt),bt=Mt)},reset:function(){z=!1,$=null,nt=null,bt=null,yt=!1}}}function s(){let z=!1,yt=null,$=null,nt=null,bt=null,Mt=null,Vt=null,he=null,Ee=null;return{setTest:function(ie){z||(ie?st(e.STENCIL_TEST):mt(e.STENCIL_TEST))},setMask:function(ie){yt!==ie&&!z&&(e.stencilMask(ie),yt=ie)},setFunc:function(ie,tn,Sn){($!==ie||nt!==tn||bt!==Sn)&&(e.stencilFunc(ie,tn,Sn),$=ie,nt=tn,bt=Sn)},setOp:function(ie,tn,Sn){(Mt!==ie||Vt!==tn||he!==Sn)&&(e.stencilOp(ie,tn,Sn),Mt=ie,Vt=tn,he=Sn)},setLocked:function(ie){z=ie},setClear:function(ie){Ee!==ie&&(e.clearStencil(ie),Ee=ie)},reset:function(){z=!1,yt=null,$=null,nt=null,bt=null,Mt=null,Vt=null,he=null,Ee=null}}}const r=new n,o=new i,a=new s,c=new WeakMap,l=new WeakMap;let u={},f={},h=new WeakMap,p=[],v=null,g=!1,m=null,d=null,x=null,_=null,M=null,E=null,w=null,T=new Bt(0,0,0),b=0,S=!1,y=null,A=null,L=null,D=null,k=null;const I=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let H=!1,q=0;const F=e.getParameter(e.VERSION);F.indexOf("WebGL")!==-1?(q=parseFloat(/^WebGL (\d)/.exec(F)[1]),H=q>=1):F.indexOf("OpenGL ES")!==-1&&(q=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),H=q>=2);let j=null,et={};const Y=e.getParameter(e.SCISSOR_BOX),at=e.getParameter(e.VIEWPORT),ct=new re().fromArray(Y),G=new re().fromArray(at);function K(z,yt,$,nt){const bt=new Uint8Array(4),Mt=e.createTexture();e.bindTexture(z,Mt),e.texParameteri(z,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(z,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let Vt=0;Vt<$;Vt++)z===e.TEXTURE_3D||z===e.TEXTURE_2D_ARRAY?e.texImage3D(yt,0,e.RGBA,1,1,nt,0,e.RGBA,e.UNSIGNED_BYTE,bt):e.texImage2D(yt+Vt,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,bt);return Mt}const ht={};ht[e.TEXTURE_2D]=K(e.TEXTURE_2D,e.TEXTURE_2D,1),ht[e.TEXTURE_CUBE_MAP]=K(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ht[e.TEXTURE_2D_ARRAY]=K(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ht[e.TEXTURE_3D]=K(e.TEXTURE_3D,e.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),st(e.DEPTH_TEST),o.setFunc(hs),ot(!1),dt(vu),st(e.CULL_FACE),U(Jn);function st(z){u[z]!==!0&&(e.enable(z),u[z]=!0)}function mt(z){u[z]!==!1&&(e.disable(z),u[z]=!1)}function _t(z,yt){return f[z]!==yt?(e.bindFramebuffer(z,yt),f[z]=yt,z===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=yt),z===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=yt),!0):!1}function Ut(z,yt){let $=p,nt=!1;if(z){$=h.get(yt),$===void 0&&($=[],h.set(yt,$));const bt=z.textures;if($.length!==bt.length||$[0]!==e.COLOR_ATTACHMENT0){for(let Mt=0,Vt=bt.length;Mt<Vt;Mt++)$[Mt]=e.COLOR_ATTACHMENT0+Mt;$.length=bt.length,nt=!0}}else $[0]!==e.BACK&&($[0]=e.BACK,nt=!0);nt&&e.drawBuffers($)}function Rt(z){return v!==z?(e.useProgram(z),v=z,!0):!1}const J={[mi]:e.FUNC_ADD,[Xp]:e.FUNC_SUBTRACT,[qp]:e.FUNC_REVERSE_SUBTRACT};J[jp]=e.MIN,J[Yp]=e.MAX;const rt={[Zp]:e.ZERO,[Jp]:e.ONE,[$p]:e.SRC_COLOR,[nc]:e.SRC_ALPHA,[im]:e.SRC_ALPHA_SATURATE,[em]:e.DST_COLOR,[Qp]:e.DST_ALPHA,[Kp]:e.ONE_MINUS_SRC_COLOR,[ic]:e.ONE_MINUS_SRC_ALPHA,[nm]:e.ONE_MINUS_DST_COLOR,[tm]:e.ONE_MINUS_DST_ALPHA,[sm]:e.CONSTANT_COLOR,[rm]:e.ONE_MINUS_CONSTANT_COLOR,[om]:e.CONSTANT_ALPHA,[am]:e.ONE_MINUS_CONSTANT_ALPHA};function U(z,yt,$,nt,bt,Mt,Vt,he,Ee,ie){if(z===Jn){g===!0&&(mt(e.BLEND),g=!1);return}if(g===!1&&(st(e.BLEND),g=!0),z!==Wp){if(z!==m||ie!==S){if((d!==mi||M!==mi)&&(e.blendEquation(e.FUNC_ADD),d=mi,M=mi),ie)switch(z){case ts:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case xu:e.blendFunc(e.ONE,e.ONE);break;case yu:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case _u:e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}else switch(z){case ts:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case xu:e.blendFunc(e.SRC_ALPHA,e.ONE);break;case yu:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case _u:e.blendFunc(e.ZERO,e.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",z);break}x=null,_=null,E=null,w=null,T.set(0,0,0),b=0,m=z,S=ie}return}bt=bt||yt,Mt=Mt||$,Vt=Vt||nt,(yt!==d||bt!==M)&&(e.blendEquationSeparate(J[yt],J[bt]),d=yt,M=bt),($!==x||nt!==_||Mt!==E||Vt!==w)&&(e.blendFuncSeparate(rt[$],rt[nt],rt[Mt],rt[Vt]),x=$,_=nt,E=Mt,w=Vt),(he.equals(T)===!1||Ee!==b)&&(e.blendColor(he.r,he.g,he.b,Ee),T.copy(he),b=Ee),m=z,S=!1}function Et(z,yt){z.side===an?mt(e.CULL_FACE):st(e.CULL_FACE);let $=z.side===Fe;yt&&($=!$),ot($),z.blending===ts&&z.transparent===!1?U(Jn):U(z.blending,z.blendEquation,z.blendSrc,z.blendDst,z.blendEquationAlpha,z.blendSrcAlpha,z.blendDstAlpha,z.blendColor,z.blendAlpha,z.premultipliedAlpha),o.setFunc(z.depthFunc),o.setTest(z.depthTest),o.setMask(z.depthWrite),r.setMask(z.colorWrite);const nt=z.stencilWrite;a.setTest(nt),nt&&(a.setMask(z.stencilWriteMask),a.setFunc(z.stencilFunc,z.stencilRef,z.stencilFuncMask),a.setOp(z.stencilFail,z.stencilZFail,z.stencilZPass)),Ct(z.polygonOffset,z.polygonOffsetFactor,z.polygonOffsetUnits),z.alphaToCoverage===!0?st(e.SAMPLE_ALPHA_TO_COVERAGE):mt(e.SAMPLE_ALPHA_TO_COVERAGE)}function ot(z){y!==z&&(z?e.frontFace(e.CW):e.frontFace(e.CCW),y=z)}function dt(z){z!==Hp?(st(e.CULL_FACE),z!==A&&(z===vu?e.cullFace(e.BACK):z===Vp?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))):mt(e.CULL_FACE),A=z}function ut(z){z!==L&&(H&&e.lineWidth(z),L=z)}function Ct(z,yt,$){z?(st(e.POLYGON_OFFSET_FILL),(D!==yt||k!==$)&&(e.polygonOffset(yt,$),D=yt,k=$)):mt(e.POLYGON_OFFSET_FILL)}function vt(z){z?st(e.SCISSOR_TEST):mt(e.SCISSOR_TEST)}function P(z){z===void 0&&(z=e.TEXTURE0+I-1),j!==z&&(e.activeTexture(z),j=z)}function C(z,yt,$){$===void 0&&(j===null?$=e.TEXTURE0+I-1:$=j);let nt=et[$];nt===void 0&&(nt={type:void 0,texture:void 0},et[$]=nt),(nt.type!==z||nt.texture!==yt)&&(j!==$&&(e.activeTexture($),j=$),e.bindTexture(z,yt||ht[z]),nt.type=z,nt.texture=yt)}function V(){const z=et[j];z!==void 0&&z.type!==void 0&&(e.bindTexture(z.type,null),z.type=void 0,z.texture=void 0)}function Q(){try{e.compressedTexImage2D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function it(){try{e.compressedTexImage3D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function tt(){try{e.texSubImage2D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Pt(){try{e.texSubImage3D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function xt(){try{e.compressedTexSubImage2D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function wt(){try{e.compressedTexSubImage3D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function qt(){try{e.texStorage2D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function lt(){try{e.texStorage3D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function Tt(){try{e.texImage2D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function kt(){try{e.texImage3D.apply(e,arguments)}catch(z){console.error("THREE.WebGLState:",z)}}function zt(z){ct.equals(z)===!1&&(e.scissor(z.x,z.y,z.z,z.w),ct.copy(z))}function At(z){G.equals(z)===!1&&(e.viewport(z.x,z.y,z.z,z.w),G.copy(z))}function Yt(z,yt){let $=l.get(yt);$===void 0&&($=new WeakMap,l.set(yt,$));let nt=$.get(z);nt===void 0&&(nt=e.getUniformBlockIndex(yt,z.name),$.set(z,nt))}function Wt(z,yt){const nt=l.get(yt).get(z);c.get(yt)!==nt&&(e.uniformBlockBinding(yt,nt,z.__bindingPointIndex),c.set(yt,nt))}function oe(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),u={},j=null,et={},f={},h=new WeakMap,p=[],v=null,g=!1,m=null,d=null,x=null,_=null,M=null,E=null,w=null,T=new Bt(0,0,0),b=0,S=!1,y=null,A=null,L=null,D=null,k=null,ct.set(0,0,e.canvas.width,e.canvas.height),G.set(0,0,e.canvas.width,e.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:st,disable:mt,bindFramebuffer:_t,drawBuffers:Ut,useProgram:Rt,setBlending:U,setMaterial:Et,setFlipSided:ot,setCullFace:dt,setLineWidth:ut,setPolygonOffset:Ct,setScissorTest:vt,activeTexture:P,bindTexture:C,unbindTexture:V,compressedTexImage2D:Q,compressedTexImage3D:it,texImage2D:Tt,texImage3D:kt,updateUBOMapping:Yt,uniformBlockBinding:Wt,texStorage2D:qt,texStorage3D:lt,texSubImage2D:tt,texSubImage3D:Pt,compressedTexSubImage2D:xt,compressedTexSubImage3D:wt,scissor:zt,viewport:At,reset:oe}}function gf(e,t,n,i){const s=Wy(i);switch(n){case dh:return e*t;case mh:return e*t;case gh:return e*t*2;case Ml:return e*t/s.components*s.byteLength;case Sl:return e*t/s.components*s.byteLength;case vh:return e*t*2/s.components*s.byteLength;case bl:return e*t*2/s.components*s.byteLength;case ph:return e*t*3/s.components*s.byteLength;case un:return e*t*4/s.components*s.byteLength;case wl:return e*t*4/s.components*s.byteLength;case go:case vo:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case xo:case yo:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case mc:case vc:return Math.max(e,16)*Math.max(t,8)/4;case pc:case gc:return Math.max(e,8)*Math.max(t,8)/2;case xc:case yc:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case _c:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Mc:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Sc:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case bc:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case wc:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Ec:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Tc:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Ac:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Cc:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Rc:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Pc:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Lc:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Ic:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Dc:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Uc:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case _o:case Nc:case kc:return Math.ceil(e/4)*Math.ceil(t/4)*16;case xh:case zc:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Fc:case Oc:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${n} format.`)}function Wy(e){switch(e){case Nn:case uh:return{byteLength:1,components:1};case ar:case fh:case yr:return{byteLength:2,components:1};case yl:case _l:return{byteLength:2,components:4};case Si:case xl:case vn:return{byteLength:4,components:1};case hh:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${e}.`)}function Xy(e,t,n,i,s,r,o){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new pt,u=new WeakMap;let f;const h=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(P,C){return p?new OffscreenCanvas(P,C):Ro("canvas")}function g(P,C,V){let Q=1;const it=vt(P);if((it.width>V||it.height>V)&&(Q=V/Math.max(it.width,it.height)),Q<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){const tt=Math.floor(Q*it.width),Pt=Math.floor(Q*it.height);f===void 0&&(f=v(tt,Pt));const xt=C?v(tt,Pt):f;return xt.width=tt,xt.height=Pt,xt.getContext("2d").drawImage(P,0,0,tt,Pt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+tt+"x"+Pt+")."),xt}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),P;return P}function m(P){return P.generateMipmaps}function d(P){e.generateMipmap(P)}function x(P){return P.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?e.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function _(P,C,V,Q,it=!1){if(P!==null){if(e[P]!==void 0)return e[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let tt=C;if(C===e.RED&&(V===e.FLOAT&&(tt=e.R32F),V===e.HALF_FLOAT&&(tt=e.R16F),V===e.UNSIGNED_BYTE&&(tt=e.R8)),C===e.RED_INTEGER&&(V===e.UNSIGNED_BYTE&&(tt=e.R8UI),V===e.UNSIGNED_SHORT&&(tt=e.R16UI),V===e.UNSIGNED_INT&&(tt=e.R32UI),V===e.BYTE&&(tt=e.R8I),V===e.SHORT&&(tt=e.R16I),V===e.INT&&(tt=e.R32I)),C===e.RG&&(V===e.FLOAT&&(tt=e.RG32F),V===e.HALF_FLOAT&&(tt=e.RG16F),V===e.UNSIGNED_BYTE&&(tt=e.RG8)),C===e.RG_INTEGER&&(V===e.UNSIGNED_BYTE&&(tt=e.RG8UI),V===e.UNSIGNED_SHORT&&(tt=e.RG16UI),V===e.UNSIGNED_INT&&(tt=e.RG32UI),V===e.BYTE&&(tt=e.RG8I),V===e.SHORT&&(tt=e.RG16I),V===e.INT&&(tt=e.RG32I)),C===e.RGB_INTEGER&&(V===e.UNSIGNED_BYTE&&(tt=e.RGB8UI),V===e.UNSIGNED_SHORT&&(tt=e.RGB16UI),V===e.UNSIGNED_INT&&(tt=e.RGB32UI),V===e.BYTE&&(tt=e.RGB8I),V===e.SHORT&&(tt=e.RGB16I),V===e.INT&&(tt=e.RGB32I)),C===e.RGBA_INTEGER&&(V===e.UNSIGNED_BYTE&&(tt=e.RGBA8UI),V===e.UNSIGNED_SHORT&&(tt=e.RGBA16UI),V===e.UNSIGNED_INT&&(tt=e.RGBA32UI),V===e.BYTE&&(tt=e.RGBA8I),V===e.SHORT&&(tt=e.RGBA16I),V===e.INT&&(tt=e.RGBA32I)),C===e.RGB&&V===e.UNSIGNED_INT_5_9_9_9_REV&&(tt=e.RGB9_E5),C===e.RGBA){const Pt=it?Zo:Jt.getTransfer(Q);V===e.FLOAT&&(tt=e.RGBA32F),V===e.HALF_FLOAT&&(tt=e.RGBA16F),V===e.UNSIGNED_BYTE&&(tt=Pt===se?e.SRGB8_ALPHA8:e.RGBA8),V===e.UNSIGNED_SHORT_4_4_4_4&&(tt=e.RGBA4),V===e.UNSIGNED_SHORT_5_5_5_1&&(tt=e.RGB5_A1)}return(tt===e.R16F||tt===e.R32F||tt===e.RG16F||tt===e.RG32F||tt===e.RGBA16F||tt===e.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function M(P,C){let V;return P?C===null||C===Si||C===ms?V=e.DEPTH24_STENCIL8:C===vn?V=e.DEPTH32F_STENCIL8:C===ar&&(V=e.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===Si||C===ms?V=e.DEPTH_COMPONENT24:C===vn?V=e.DEPTH_COMPONENT32F:C===ar&&(V=e.DEPTH_COMPONENT16),V}function E(P,C){return m(P)===!0||P.isFramebufferTexture&&P.minFilter!==We&&P.minFilter!==ln?Math.log2(Math.max(C.width,C.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?C.mipmaps.length:1}function w(P){const C=P.target;C.removeEventListener("dispose",w),b(C),C.isVideoTexture&&u.delete(C)}function T(P){const C=P.target;C.removeEventListener("dispose",T),y(C)}function b(P){const C=i.get(P);if(C.__webglInit===void 0)return;const V=P.source,Q=h.get(V);if(Q){const it=Q[C.__cacheKey];it.usedTimes--,it.usedTimes===0&&S(P),Object.keys(Q).length===0&&h.delete(V)}i.remove(P)}function S(P){const C=i.get(P);e.deleteTexture(C.__webglTexture);const V=P.source,Q=h.get(V);delete Q[C.__cacheKey],o.memory.textures--}function y(P){const C=i.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),i.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(C.__webglFramebuffer[Q]))for(let it=0;it<C.__webglFramebuffer[Q].length;it++)e.deleteFramebuffer(C.__webglFramebuffer[Q][it]);else e.deleteFramebuffer(C.__webglFramebuffer[Q]);C.__webglDepthbuffer&&e.deleteRenderbuffer(C.__webglDepthbuffer[Q])}else{if(Array.isArray(C.__webglFramebuffer))for(let Q=0;Q<C.__webglFramebuffer.length;Q++)e.deleteFramebuffer(C.__webglFramebuffer[Q]);else e.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&e.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&e.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let Q=0;Q<C.__webglColorRenderbuffer.length;Q++)C.__webglColorRenderbuffer[Q]&&e.deleteRenderbuffer(C.__webglColorRenderbuffer[Q]);C.__webglDepthRenderbuffer&&e.deleteRenderbuffer(C.__webglDepthRenderbuffer)}const V=P.textures;for(let Q=0,it=V.length;Q<it;Q++){const tt=i.get(V[Q]);tt.__webglTexture&&(e.deleteTexture(tt.__webglTexture),o.memory.textures--),i.remove(V[Q])}i.remove(P)}let A=0;function L(){A=0}function D(){const P=A;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),A+=1,P}function k(P){const C=[];return C.push(P.wrapS),C.push(P.wrapT),C.push(P.wrapR||0),C.push(P.magFilter),C.push(P.minFilter),C.push(P.anisotropy),C.push(P.internalFormat),C.push(P.format),C.push(P.type),C.push(P.generateMipmaps),C.push(P.premultiplyAlpha),C.push(P.flipY),C.push(P.unpackAlignment),C.push(P.colorSpace),C.join()}function I(P,C){const V=i.get(P);if(P.isVideoTexture&&ut(P),P.isRenderTargetTexture===!1&&P.version>0&&V.__version!==P.version){const Q=P.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{G(V,P,C);return}}n.bindTexture(e.TEXTURE_2D,V.__webglTexture,e.TEXTURE0+C)}function H(P,C){const V=i.get(P);if(P.version>0&&V.__version!==P.version){G(V,P,C);return}n.bindTexture(e.TEXTURE_2D_ARRAY,V.__webglTexture,e.TEXTURE0+C)}function q(P,C){const V=i.get(P);if(P.version>0&&V.__version!==P.version){G(V,P,C);return}n.bindTexture(e.TEXTURE_3D,V.__webglTexture,e.TEXTURE0+C)}function F(P,C){const V=i.get(P);if(P.version>0&&V.__version!==P.version){K(V,P,C);return}n.bindTexture(e.TEXTURE_CUBE_MAP,V.__webglTexture,e.TEXTURE0+C)}const j={[Ao]:e.REPEAT,[xi]:e.CLAMP_TO_EDGE,[dc]:e.MIRRORED_REPEAT},et={[We]:e.NEAREST,[vm]:e.NEAREST_MIPMAP_NEAREST,[Lr]:e.NEAREST_MIPMAP_LINEAR,[ln]:e.LINEAR,[ca]:e.LINEAR_MIPMAP_NEAREST,[Zn]:e.LINEAR_MIPMAP_LINEAR},Y={[Mm]:e.NEVER,[Am]:e.ALWAYS,[Sm]:e.LESS,[yh]:e.LEQUAL,[bm]:e.EQUAL,[Tm]:e.GEQUAL,[wm]:e.GREATER,[Em]:e.NOTEQUAL};function at(P,C){if(C.type===vn&&t.has("OES_texture_float_linear")===!1&&(C.magFilter===ln||C.magFilter===ca||C.magFilter===Lr||C.magFilter===Zn||C.minFilter===ln||C.minFilter===ca||C.minFilter===Lr||C.minFilter===Zn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),e.texParameteri(P,e.TEXTURE_WRAP_S,j[C.wrapS]),e.texParameteri(P,e.TEXTURE_WRAP_T,j[C.wrapT]),(P===e.TEXTURE_3D||P===e.TEXTURE_2D_ARRAY)&&e.texParameteri(P,e.TEXTURE_WRAP_R,j[C.wrapR]),e.texParameteri(P,e.TEXTURE_MAG_FILTER,et[C.magFilter]),e.texParameteri(P,e.TEXTURE_MIN_FILTER,et[C.minFilter]),C.compareFunction&&(e.texParameteri(P,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(P,e.TEXTURE_COMPARE_FUNC,Y[C.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===We||C.minFilter!==Lr&&C.minFilter!==Zn||C.type===vn&&t.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||i.get(C).__currentAnisotropy){const V=t.get("EXT_texture_filter_anisotropic");e.texParameterf(P,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,s.getMaxAnisotropy())),i.get(C).__currentAnisotropy=C.anisotropy}}}function ct(P,C){let V=!1;P.__webglInit===void 0&&(P.__webglInit=!0,C.addEventListener("dispose",w));const Q=C.source;let it=h.get(Q);it===void 0&&(it={},h.set(Q,it));const tt=k(C);if(tt!==P.__cacheKey){it[tt]===void 0&&(it[tt]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,V=!0),it[tt].usedTimes++;const Pt=it[P.__cacheKey];Pt!==void 0&&(it[P.__cacheKey].usedTimes--,Pt.usedTimes===0&&S(C)),P.__cacheKey=tt,P.__webglTexture=it[tt].texture}return V}function G(P,C,V){let Q=e.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(Q=e.TEXTURE_2D_ARRAY),C.isData3DTexture&&(Q=e.TEXTURE_3D);const it=ct(P,C),tt=C.source;n.bindTexture(Q,P.__webglTexture,e.TEXTURE0+V);const Pt=i.get(tt);if(tt.version!==Pt.__version||it===!0){n.activeTexture(e.TEXTURE0+V);const xt=Jt.getPrimaries(Jt.workingColorSpace),wt=C.colorSpace===Yn?null:Jt.getPrimaries(C.colorSpace),qt=C.colorSpace===Yn||xt===wt?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,C.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,C.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,qt);let lt=g(C.image,!1,s.maxTextureSize);lt=Ct(C,lt);const Tt=r.convert(C.format,C.colorSpace),kt=r.convert(C.type);let zt=_(C.internalFormat,Tt,kt,C.colorSpace,C.isVideoTexture);at(Q,C);let At;const Yt=C.mipmaps,Wt=C.isVideoTexture!==!0,oe=Pt.__version===void 0||it===!0,z=tt.dataReady,yt=E(C,lt);if(C.isDepthTexture)zt=M(C.format===gs,C.type),oe&&(Wt?n.texStorage2D(e.TEXTURE_2D,1,zt,lt.width,lt.height):n.texImage2D(e.TEXTURE_2D,0,zt,lt.width,lt.height,0,Tt,kt,null));else if(C.isDataTexture)if(Yt.length>0){Wt&&oe&&n.texStorage2D(e.TEXTURE_2D,yt,zt,Yt[0].width,Yt[0].height);for(let $=0,nt=Yt.length;$<nt;$++)At=Yt[$],Wt?z&&n.texSubImage2D(e.TEXTURE_2D,$,0,0,At.width,At.height,Tt,kt,At.data):n.texImage2D(e.TEXTURE_2D,$,zt,At.width,At.height,0,Tt,kt,At.data);C.generateMipmaps=!1}else Wt?(oe&&n.texStorage2D(e.TEXTURE_2D,yt,zt,lt.width,lt.height),z&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,lt.width,lt.height,Tt,kt,lt.data)):n.texImage2D(e.TEXTURE_2D,0,zt,lt.width,lt.height,0,Tt,kt,lt.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){Wt&&oe&&n.texStorage3D(e.TEXTURE_2D_ARRAY,yt,zt,Yt[0].width,Yt[0].height,lt.depth);for(let $=0,nt=Yt.length;$<nt;$++)if(At=Yt[$],C.format!==un)if(Tt!==null)if(Wt){if(z)if(C.layerUpdates.size>0){const bt=gf(At.width,At.height,C.format,C.type);for(const Mt of C.layerUpdates){const Vt=At.data.subarray(Mt*bt/At.data.BYTES_PER_ELEMENT,(Mt+1)*bt/At.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,$,0,0,Mt,At.width,At.height,1,Tt,Vt)}C.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,$,0,0,0,At.width,At.height,lt.depth,Tt,At.data)}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,$,zt,At.width,At.height,lt.depth,0,At.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Wt?z&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,$,0,0,0,At.width,At.height,lt.depth,Tt,kt,At.data):n.texImage3D(e.TEXTURE_2D_ARRAY,$,zt,At.width,At.height,lt.depth,0,Tt,kt,At.data)}else{Wt&&oe&&n.texStorage2D(e.TEXTURE_2D,yt,zt,Yt[0].width,Yt[0].height);for(let $=0,nt=Yt.length;$<nt;$++)At=Yt[$],C.format!==un?Tt!==null?Wt?z&&n.compressedTexSubImage2D(e.TEXTURE_2D,$,0,0,At.width,At.height,Tt,At.data):n.compressedTexImage2D(e.TEXTURE_2D,$,zt,At.width,At.height,0,At.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Wt?z&&n.texSubImage2D(e.TEXTURE_2D,$,0,0,At.width,At.height,Tt,kt,At.data):n.texImage2D(e.TEXTURE_2D,$,zt,At.width,At.height,0,Tt,kt,At.data)}else if(C.isDataArrayTexture)if(Wt){if(oe&&n.texStorage3D(e.TEXTURE_2D_ARRAY,yt,zt,lt.width,lt.height,lt.depth),z)if(C.layerUpdates.size>0){const $=gf(lt.width,lt.height,C.format,C.type);for(const nt of C.layerUpdates){const bt=lt.data.subarray(nt*$/lt.data.BYTES_PER_ELEMENT,(nt+1)*$/lt.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,nt,lt.width,lt.height,1,Tt,kt,bt)}C.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,lt.width,lt.height,lt.depth,Tt,kt,lt.data)}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,zt,lt.width,lt.height,lt.depth,0,Tt,kt,lt.data);else if(C.isData3DTexture)Wt?(oe&&n.texStorage3D(e.TEXTURE_3D,yt,zt,lt.width,lt.height,lt.depth),z&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,lt.width,lt.height,lt.depth,Tt,kt,lt.data)):n.texImage3D(e.TEXTURE_3D,0,zt,lt.width,lt.height,lt.depth,0,Tt,kt,lt.data);else if(C.isFramebufferTexture){if(oe)if(Wt)n.texStorage2D(e.TEXTURE_2D,yt,zt,lt.width,lt.height);else{let $=lt.width,nt=lt.height;for(let bt=0;bt<yt;bt++)n.texImage2D(e.TEXTURE_2D,bt,zt,$,nt,0,Tt,kt,null),$>>=1,nt>>=1}}else if(Yt.length>0){if(Wt&&oe){const $=vt(Yt[0]);n.texStorage2D(e.TEXTURE_2D,yt,zt,$.width,$.height)}for(let $=0,nt=Yt.length;$<nt;$++)At=Yt[$],Wt?z&&n.texSubImage2D(e.TEXTURE_2D,$,0,0,Tt,kt,At):n.texImage2D(e.TEXTURE_2D,$,zt,Tt,kt,At);C.generateMipmaps=!1}else if(Wt){if(oe){const $=vt(lt);n.texStorage2D(e.TEXTURE_2D,yt,zt,$.width,$.height)}z&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,Tt,kt,lt)}else n.texImage2D(e.TEXTURE_2D,0,zt,Tt,kt,lt);m(C)&&d(Q),Pt.__version=tt.version,C.onUpdate&&C.onUpdate(C)}P.__version=C.version}function K(P,C,V){if(C.image.length!==6)return;const Q=ct(P,C),it=C.source;n.bindTexture(e.TEXTURE_CUBE_MAP,P.__webglTexture,e.TEXTURE0+V);const tt=i.get(it);if(it.version!==tt.__version||Q===!0){n.activeTexture(e.TEXTURE0+V);const Pt=Jt.getPrimaries(Jt.workingColorSpace),xt=C.colorSpace===Yn?null:Jt.getPrimaries(C.colorSpace),wt=C.colorSpace===Yn||Pt===xt?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,C.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,C.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt);const qt=C.isCompressedTexture||C.image[0].isCompressedTexture,lt=C.image[0]&&C.image[0].isDataTexture,Tt=[];for(let nt=0;nt<6;nt++)!qt&&!lt?Tt[nt]=g(C.image[nt],!0,s.maxCubemapSize):Tt[nt]=lt?C.image[nt].image:C.image[nt],Tt[nt]=Ct(C,Tt[nt]);const kt=Tt[0],zt=r.convert(C.format,C.colorSpace),At=r.convert(C.type),Yt=_(C.internalFormat,zt,At,C.colorSpace),Wt=C.isVideoTexture!==!0,oe=tt.__version===void 0||Q===!0,z=it.dataReady;let yt=E(C,kt);at(e.TEXTURE_CUBE_MAP,C);let $;if(qt){Wt&&oe&&n.texStorage2D(e.TEXTURE_CUBE_MAP,yt,Yt,kt.width,kt.height);for(let nt=0;nt<6;nt++){$=Tt[nt].mipmaps;for(let bt=0;bt<$.length;bt++){const Mt=$[bt];C.format!==un?zt!==null?Wt?z&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,bt,0,0,Mt.width,Mt.height,zt,Mt.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,bt,Yt,Mt.width,Mt.height,0,Mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?z&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,bt,0,0,Mt.width,Mt.height,zt,At,Mt.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,bt,Yt,Mt.width,Mt.height,0,zt,At,Mt.data)}}}else{if($=C.mipmaps,Wt&&oe){$.length>0&&yt++;const nt=vt(Tt[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,yt,Yt,nt.width,nt.height)}for(let nt=0;nt<6;nt++)if(lt){Wt?z&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,Tt[nt].width,Tt[nt].height,zt,At,Tt[nt].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Yt,Tt[nt].width,Tt[nt].height,0,zt,At,Tt[nt].data);for(let bt=0;bt<$.length;bt++){const Vt=$[bt].image[nt].image;Wt?z&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,bt+1,0,0,Vt.width,Vt.height,zt,At,Vt.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,bt+1,Yt,Vt.width,Vt.height,0,zt,At,Vt.data)}}else{Wt?z&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,0,0,zt,At,Tt[nt]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0,Yt,zt,At,Tt[nt]);for(let bt=0;bt<$.length;bt++){const Mt=$[bt];Wt?z&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,bt+1,0,0,zt,At,Mt.image[nt]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+nt,bt+1,Yt,zt,At,Mt.image[nt])}}}m(C)&&d(e.TEXTURE_CUBE_MAP),tt.__version=it.version,C.onUpdate&&C.onUpdate(C)}P.__version=C.version}function ht(P,C,V,Q,it,tt){const Pt=r.convert(V.format,V.colorSpace),xt=r.convert(V.type),wt=_(V.internalFormat,Pt,xt,V.colorSpace),qt=i.get(C),lt=i.get(V);if(lt.__renderTarget=C,!qt.__hasExternalTextures){const Tt=Math.max(1,C.width>>tt),kt=Math.max(1,C.height>>tt);it===e.TEXTURE_3D||it===e.TEXTURE_2D_ARRAY?n.texImage3D(it,tt,wt,Tt,kt,C.depth,0,Pt,xt,null):n.texImage2D(it,tt,wt,Tt,kt,0,Pt,xt,null)}n.bindFramebuffer(e.FRAMEBUFFER,P),dt(C)?a.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,Q,it,lt.__webglTexture,0,ot(C)):(it===e.TEXTURE_2D||it>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,Q,it,lt.__webglTexture,tt),n.bindFramebuffer(e.FRAMEBUFFER,null)}function st(P,C,V){if(e.bindRenderbuffer(e.RENDERBUFFER,P),C.depthBuffer){const Q=C.depthTexture,it=Q&&Q.isDepthTexture?Q.type:null,tt=M(C.stencilBuffer,it),Pt=C.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,xt=ot(C);dt(C)?a.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,xt,tt,C.width,C.height):V?e.renderbufferStorageMultisample(e.RENDERBUFFER,xt,tt,C.width,C.height):e.renderbufferStorage(e.RENDERBUFFER,tt,C.width,C.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,Pt,e.RENDERBUFFER,P)}else{const Q=C.textures;for(let it=0;it<Q.length;it++){const tt=Q[it],Pt=r.convert(tt.format,tt.colorSpace),xt=r.convert(tt.type),wt=_(tt.internalFormat,Pt,xt,tt.colorSpace),qt=ot(C);V&&dt(C)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,qt,wt,C.width,C.height):dt(C)?a.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,qt,wt,C.width,C.height):e.renderbufferStorage(e.RENDERBUFFER,wt,C.width,C.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function mt(P,C){if(C&&C.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(n.bindFramebuffer(e.FRAMEBUFFER,P),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const Q=i.get(C.depthTexture);Q.__renderTarget=C,(!Q.__webglTexture||C.depthTexture.image.width!==C.width||C.depthTexture.image.height!==C.height)&&(C.depthTexture.image.width=C.width,C.depthTexture.image.height=C.height,C.depthTexture.needsUpdate=!0),I(C.depthTexture,0);const it=Q.__webglTexture,tt=ot(C);if(C.depthTexture.format===es)dt(C)?a.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,it,0,tt):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,it,0);else if(C.depthTexture.format===gs)dt(C)?a.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,it,0,tt):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,it,0);else throw new Error("Unknown depthTexture format")}function _t(P){const C=i.get(P),V=P.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==P.depthTexture){const Q=P.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),Q){const it=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,Q.removeEventListener("dispose",it)};Q.addEventListener("dispose",it),C.__depthDisposeCallback=it}C.__boundDepthTexture=Q}if(P.depthTexture&&!C.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");mt(C.__webglFramebuffer,P)}else if(V){C.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(n.bindFramebuffer(e.FRAMEBUFFER,C.__webglFramebuffer[Q]),C.__webglDepthbuffer[Q]===void 0)C.__webglDepthbuffer[Q]=e.createRenderbuffer(),st(C.__webglDepthbuffer[Q],P,!1);else{const it=P.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,tt=C.__webglDepthbuffer[Q];e.bindRenderbuffer(e.RENDERBUFFER,tt),e.framebufferRenderbuffer(e.FRAMEBUFFER,it,e.RENDERBUFFER,tt)}}else if(n.bindFramebuffer(e.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=e.createRenderbuffer(),st(C.__webglDepthbuffer,P,!1);else{const Q=P.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,it=C.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,it),e.framebufferRenderbuffer(e.FRAMEBUFFER,Q,e.RENDERBUFFER,it)}n.bindFramebuffer(e.FRAMEBUFFER,null)}function Ut(P,C,V){const Q=i.get(P);C!==void 0&&ht(Q.__webglFramebuffer,P,P.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),V!==void 0&&_t(P)}function Rt(P){const C=P.texture,V=i.get(P),Q=i.get(C);P.addEventListener("dispose",T);const it=P.textures,tt=P.isWebGLCubeRenderTarget===!0,Pt=it.length>1;if(Pt||(Q.__webglTexture===void 0&&(Q.__webglTexture=e.createTexture()),Q.__version=C.version,o.memory.textures++),tt){V.__webglFramebuffer=[];for(let xt=0;xt<6;xt++)if(C.mipmaps&&C.mipmaps.length>0){V.__webglFramebuffer[xt]=[];for(let wt=0;wt<C.mipmaps.length;wt++)V.__webglFramebuffer[xt][wt]=e.createFramebuffer()}else V.__webglFramebuffer[xt]=e.createFramebuffer()}else{if(C.mipmaps&&C.mipmaps.length>0){V.__webglFramebuffer=[];for(let xt=0;xt<C.mipmaps.length;xt++)V.__webglFramebuffer[xt]=e.createFramebuffer()}else V.__webglFramebuffer=e.createFramebuffer();if(Pt)for(let xt=0,wt=it.length;xt<wt;xt++){const qt=i.get(it[xt]);qt.__webglTexture===void 0&&(qt.__webglTexture=e.createTexture(),o.memory.textures++)}if(P.samples>0&&dt(P)===!1){V.__webglMultisampledFramebuffer=e.createFramebuffer(),V.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let xt=0;xt<it.length;xt++){const wt=it[xt];V.__webglColorRenderbuffer[xt]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,V.__webglColorRenderbuffer[xt]);const qt=r.convert(wt.format,wt.colorSpace),lt=r.convert(wt.type),Tt=_(wt.internalFormat,qt,lt,wt.colorSpace,P.isXRRenderTarget===!0),kt=ot(P);e.renderbufferStorageMultisample(e.RENDERBUFFER,kt,Tt,P.width,P.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+xt,e.RENDERBUFFER,V.__webglColorRenderbuffer[xt])}e.bindRenderbuffer(e.RENDERBUFFER,null),P.depthBuffer&&(V.__webglDepthRenderbuffer=e.createRenderbuffer(),st(V.__webglDepthRenderbuffer,P,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(tt){n.bindTexture(e.TEXTURE_CUBE_MAP,Q.__webglTexture),at(e.TEXTURE_CUBE_MAP,C);for(let xt=0;xt<6;xt++)if(C.mipmaps&&C.mipmaps.length>0)for(let wt=0;wt<C.mipmaps.length;wt++)ht(V.__webglFramebuffer[xt][wt],P,C,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+xt,wt);else ht(V.__webglFramebuffer[xt],P,C,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0);m(C)&&d(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(Pt){for(let xt=0,wt=it.length;xt<wt;xt++){const qt=it[xt],lt=i.get(qt);n.bindTexture(e.TEXTURE_2D,lt.__webglTexture),at(e.TEXTURE_2D,qt),ht(V.__webglFramebuffer,P,qt,e.COLOR_ATTACHMENT0+xt,e.TEXTURE_2D,0),m(qt)&&d(e.TEXTURE_2D)}n.unbindTexture()}else{let xt=e.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(xt=P.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(xt,Q.__webglTexture),at(xt,C),C.mipmaps&&C.mipmaps.length>0)for(let wt=0;wt<C.mipmaps.length;wt++)ht(V.__webglFramebuffer[wt],P,C,e.COLOR_ATTACHMENT0,xt,wt);else ht(V.__webglFramebuffer,P,C,e.COLOR_ATTACHMENT0,xt,0);m(C)&&d(xt),n.unbindTexture()}P.depthBuffer&&_t(P)}function J(P){const C=P.textures;for(let V=0,Q=C.length;V<Q;V++){const it=C[V];if(m(it)){const tt=x(P),Pt=i.get(it).__webglTexture;n.bindTexture(tt,Pt),d(tt),n.unbindTexture()}}}const rt=[],U=[];function Et(P){if(P.samples>0){if(dt(P)===!1){const C=P.textures,V=P.width,Q=P.height;let it=e.COLOR_BUFFER_BIT;const tt=P.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,Pt=i.get(P),xt=C.length>1;if(xt)for(let wt=0;wt<C.length;wt++)n.bindFramebuffer(e.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+wt,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,Pt.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+wt,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer);for(let wt=0;wt<C.length;wt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(it|=e.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(it|=e.STENCIL_BUFFER_BIT)),xt){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,Pt.__webglColorRenderbuffer[wt]);const qt=i.get(C[wt]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,qt,0)}e.blitFramebuffer(0,0,V,Q,0,0,V,Q,it,e.NEAREST),c===!0&&(rt.length=0,U.length=0,rt.push(e.COLOR_ATTACHMENT0+wt),P.depthBuffer&&P.resolveDepthBuffer===!1&&(rt.push(tt),U.push(tt),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,U)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,rt))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),xt)for(let wt=0;wt<C.length;wt++){n.bindFramebuffer(e.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+wt,e.RENDERBUFFER,Pt.__webglColorRenderbuffer[wt]);const qt=i.get(C[wt]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,Pt.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+wt,e.TEXTURE_2D,qt,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){const C=P.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[C])}}}function ot(P){return Math.min(s.maxSamples,P.samples)}function dt(P){const C=i.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function ut(P){const C=o.render.frame;u.get(P)!==C&&(u.set(P,C),P.update())}function Ct(P,C){const V=P.colorSpace,Q=P.format,it=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||V!==Ss&&V!==Yn&&(Jt.getTransfer(V)===se?(Q!==un||it!==Nn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),C}function vt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=D,this.resetTextureUnits=L,this.setTexture2D=I,this.setTexture2DArray=H,this.setTexture3D=q,this.setTextureCube=F,this.rebindTextures=Ut,this.setupRenderTarget=Rt,this.updateRenderTargetMipmap=J,this.updateMultisampleRenderTarget=Et,this.setupDepthRenderbuffer=_t,this.setupFrameBufferTexture=ht,this.useMultisampledRTT=dt}function qy(e,t){function n(i,s=Yn){let r;const o=Jt.getTransfer(s);if(i===Nn)return e.UNSIGNED_BYTE;if(i===yl)return e.UNSIGNED_SHORT_4_4_4_4;if(i===_l)return e.UNSIGNED_SHORT_5_5_5_1;if(i===hh)return e.UNSIGNED_INT_5_9_9_9_REV;if(i===uh)return e.BYTE;if(i===fh)return e.SHORT;if(i===ar)return e.UNSIGNED_SHORT;if(i===xl)return e.INT;if(i===Si)return e.UNSIGNED_INT;if(i===vn)return e.FLOAT;if(i===yr)return e.HALF_FLOAT;if(i===dh)return e.ALPHA;if(i===ph)return e.RGB;if(i===un)return e.RGBA;if(i===mh)return e.LUMINANCE;if(i===gh)return e.LUMINANCE_ALPHA;if(i===es)return e.DEPTH_COMPONENT;if(i===gs)return e.DEPTH_STENCIL;if(i===Ml)return e.RED;if(i===Sl)return e.RED_INTEGER;if(i===vh)return e.RG;if(i===bl)return e.RG_INTEGER;if(i===wl)return e.RGBA_INTEGER;if(i===go||i===vo||i===xo||i===yo)if(o===se)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===go)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===vo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===yo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===go)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===vo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===xo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===yo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===pc||i===mc||i===gc||i===vc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===pc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===mc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===gc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===vc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===xc||i===yc||i===_c)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===xc||i===yc)return o===se?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===_c)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Mc||i===Sc||i===bc||i===wc||i===Ec||i===Tc||i===Ac||i===Cc||i===Rc||i===Pc||i===Lc||i===Ic||i===Dc||i===Uc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Mc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Sc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===bc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===wc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ec)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Tc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Ac)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Cc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Rc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Pc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Lc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ic)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Dc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Uc)return o===se?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===_o||i===Nc||i===kc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===_o)return o===se?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Nc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===kc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===xh||i===zc||i===Fc||i===Oc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===_o)return r.COMPRESSED_RED_RGTC1_EXT;if(i===zc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Fc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Oc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ms?e.UNSIGNED_INT_24_8:e[i]!==void 0?e[i]:null}return{convert:n}}class jy extends Je{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Gs extends me{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Yy={type:"move"};class Na{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Gs,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Gs,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Gs,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const n=this._hand;if(n)for(const i of t.hand.values())this._getHandJoint(n,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,n,i){let s=null,r=null,o=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&n.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(const g of t.hand.values()){const m=n.getJointPose(g,i),d=this._getHandJoint(l,g);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}const u=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],h=u.position.distanceTo(f.position),p=.02,v=.005;l.inputState.pinching&&h>p+v?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&h<=p-v&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=n.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=n.getPose(t.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Yy)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,n){if(t.joints[n.jointName]===void 0){const i=new Gs;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[n.jointName]=i,t.add(i)}return t.joints[n.jointName]}}const Zy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Jy=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class $y{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,n,i){if(this.texture===null){const s=new Re,r=t.properties.get(s);r.__webglTexture=n.texture,(n.depthNear!=i.depthNear||n.depthFar!=i.depthFar)&&(this.depthNear=n.depthNear,this.depthFar=n.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){const n=t.cameras[0].viewport,i=new ni({vertexShader:Zy,fragmentShader:Jy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:n.z},depthHeight:{value:n.w}}});this.mesh=new be(new Mr(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Ky extends bs{constructor(t,n){super();const i=this;let s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,f=null,h=null,p=null,v=null;const g=new $y,m=n.getContextAttributes();let d=null,x=null;const _=[],M=[],E=new pt;let w=null;const T=new Je;T.viewport=new re;const b=new Je;b.viewport=new re;const S=[T,b],y=new jy;let A=null,L=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let K=_[G];return K===void 0&&(K=new Na,_[G]=K),K.getTargetRaySpace()},this.getControllerGrip=function(G){let K=_[G];return K===void 0&&(K=new Na,_[G]=K),K.getGripSpace()},this.getHand=function(G){let K=_[G];return K===void 0&&(K=new Na,_[G]=K),K.getHandSpace()};function D(G){const K=M.indexOf(G.inputSource);if(K===-1)return;const ht=_[K];ht!==void 0&&(ht.update(G.inputSource,G.frame,l||o),ht.dispatchEvent({type:G.type,data:G.inputSource}))}function k(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",I);for(let G=0;G<_.length;G++){const K=M[G];K!==null&&(M[G]=null,_[G].disconnect(K))}A=null,L=null,g.reset(),t.setRenderTarget(d),p=null,h=null,f=null,s=null,x=null,ct.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(E.width,E.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){a=G,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(G){l=G},this.getBaseLayer=function(){return h!==null?h:p},this.getBinding=function(){return f},this.getFrame=function(){return v},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(d=t.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",k),s.addEventListener("inputsourceschange",I),m.xrCompatible!==!0&&await n.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(E),s.renderState.layers===void 0){const K={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,n,K),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),x=new bi(p.framebufferWidth,p.framebufferHeight,{format:un,type:Nn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let K=null,ht=null,st=null;m.depth&&(st=m.stencil?n.DEPTH24_STENCIL8:n.DEPTH_COMPONENT24,K=m.stencil?gs:es,ht=m.stencil?ms:Si);const mt={colorFormat:n.RGBA8,depthFormat:st,scaleFactor:r};f=new XRWebGLBinding(s,n),h=f.createProjectionLayer(mt),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),x=new bi(h.textureWidth,h.textureHeight,{format:un,type:Nn,depthTexture:new Ih(h.textureWidth,h.textureHeight,ht,void 0,void 0,void 0,void 0,void 0,void 0,K),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),ct.setContext(s),ct.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function I(G){for(let K=0;K<G.removed.length;K++){const ht=G.removed[K],st=M.indexOf(ht);st>=0&&(M[st]=null,_[st].disconnect(ht))}for(let K=0;K<G.added.length;K++){const ht=G.added[K];let st=M.indexOf(ht);if(st===-1){for(let _t=0;_t<_.length;_t++)if(_t>=M.length){M.push(ht),st=_t;break}else if(M[_t]===null){M[_t]=ht,st=_t;break}if(st===-1)break}const mt=_[st];mt&&mt.connect(ht)}}const H=new N,q=new N;function F(G,K,ht){H.setFromMatrixPosition(K.matrixWorld),q.setFromMatrixPosition(ht.matrixWorld);const st=H.distanceTo(q),mt=K.projectionMatrix.elements,_t=ht.projectionMatrix.elements,Ut=mt[14]/(mt[10]-1),Rt=mt[14]/(mt[10]+1),J=(mt[9]+1)/mt[5],rt=(mt[9]-1)/mt[5],U=(mt[8]-1)/mt[0],Et=(_t[8]+1)/_t[0],ot=Ut*U,dt=Ut*Et,ut=st/(-U+Et),Ct=ut*-U;if(K.matrixWorld.decompose(G.position,G.quaternion,G.scale),G.translateX(Ct),G.translateZ(ut),G.matrixWorld.compose(G.position,G.quaternion,G.scale),G.matrixWorldInverse.copy(G.matrixWorld).invert(),mt[10]===-1)G.projectionMatrix.copy(K.projectionMatrix),G.projectionMatrixInverse.copy(K.projectionMatrixInverse);else{const vt=Ut+ut,P=Rt+ut,C=ot-Ct,V=dt+(st-Ct),Q=J*Rt/P*vt,it=rt*Rt/P*vt;G.projectionMatrix.makePerspective(C,V,Q,it,vt,P),G.projectionMatrixInverse.copy(G.projectionMatrix).invert()}}function j(G,K){K===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(K.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;let K=G.near,ht=G.far;g.texture!==null&&(g.depthNear>0&&(K=g.depthNear),g.depthFar>0&&(ht=g.depthFar)),y.near=b.near=T.near=K,y.far=b.far=T.far=ht,(A!==y.near||L!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),A=y.near,L=y.far),T.layers.mask=G.layers.mask|2,b.layers.mask=G.layers.mask|4,y.layers.mask=T.layers.mask|b.layers.mask;const st=G.parent,mt=y.cameras;j(y,st);for(let _t=0;_t<mt.length;_t++)j(mt[_t],st);mt.length===2?F(y,T,b):y.projectionMatrix.copy(T.projectionMatrix),et(G,y,st)};function et(G,K,ht){ht===null?G.matrix.copy(K.matrixWorld):(G.matrix.copy(ht.matrixWorld),G.matrix.invert(),G.matrix.multiply(K.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(K.projectionMatrix),G.projectionMatrixInverse.copy(K.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=cr*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(h===null&&p===null))return c},this.setFoveation=function(G){c=G,h!==null&&(h.fixedFoveation=G),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=G)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(y)};let Y=null;function at(G,K){if(u=K.getViewerPose(l||o),v=K,u!==null){const ht=u.views;p!==null&&(t.setRenderTargetFramebuffer(x,p.framebuffer),t.setRenderTarget(x));let st=!1;ht.length!==y.cameras.length&&(y.cameras.length=0,st=!0);for(let _t=0;_t<ht.length;_t++){const Ut=ht[_t];let Rt=null;if(p!==null)Rt=p.getViewport(Ut);else{const rt=f.getViewSubImage(h,Ut);Rt=rt.viewport,_t===0&&(t.setRenderTargetTextures(x,rt.colorTexture,h.ignoreDepthValues?void 0:rt.depthStencilTexture),t.setRenderTarget(x))}let J=S[_t];J===void 0&&(J=new Je,J.layers.enable(_t),J.viewport=new re,S[_t]=J),J.matrix.fromArray(Ut.transform.matrix),J.matrix.decompose(J.position,J.quaternion,J.scale),J.projectionMatrix.fromArray(Ut.projectionMatrix),J.projectionMatrixInverse.copy(J.projectionMatrix).invert(),J.viewport.set(Rt.x,Rt.y,Rt.width,Rt.height),_t===0&&(y.matrix.copy(J.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),st===!0&&y.cameras.push(J)}const mt=s.enabledFeatures;if(mt&&mt.includes("depth-sensing")){const _t=f.getDepthInformation(ht[0]);_t&&_t.isValid&&_t.texture&&g.init(t,_t,s.renderState)}}for(let ht=0;ht<_.length;ht++){const st=M[ht],mt=_[ht];st!==null&&mt!==void 0&&mt.update(st,K,l||o)}Y&&Y(G,K),K.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:K}),v=null}const ct=new Ph;ct.setAnimationLoop(at),this.setAnimationLoop=function(G){Y=G},this.dispose=function(){}}}const fi=new Qe,Qy=new te;function t_(e,t){function n(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function i(m,d){d.color.getRGB(m.fogColor.value,Ah(e)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function s(m,d,x,_,M){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(m,d):d.isMeshToonMaterial?(r(m,d),f(m,d)):d.isMeshPhongMaterial?(r(m,d),u(m,d)):d.isMeshStandardMaterial?(r(m,d),h(m,d),d.isMeshPhysicalMaterial&&p(m,d,M)):d.isMeshMatcapMaterial?(r(m,d),v(m,d)):d.isMeshDepthMaterial?r(m,d):d.isMeshDistanceMaterial?(r(m,d),g(m,d)):d.isMeshNormalMaterial?r(m,d):d.isLineBasicMaterial?(o(m,d),d.isLineDashedMaterial&&a(m,d)):d.isPointsMaterial?c(m,d,x,_):d.isSpriteMaterial?l(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,n(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,n(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,n(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===Fe&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,n(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===Fe&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,n(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,n(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,n(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);const x=t.get(d),_=x.envMap,M=x.envMapRotation;_&&(m.envMap.value=_,fi.copy(M),fi.x*=-1,fi.y*=-1,fi.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(fi.y*=-1,fi.z*=-1),m.envMapRotation.value.setFromMatrix4(Qy.makeRotationFromEuler(fi)),m.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap&&(m.lightMap.value=d.lightMap,m.lightMapIntensity.value=d.lightMapIntensity,n(d.lightMap,m.lightMapTransform)),d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,n(d.aoMap,m.aoMapTransform))}function o(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,n(d.map,m.mapTransform))}function a(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function c(m,d,x,_){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*x,m.scale.value=_*.5,d.map&&(m.map.value=d.map,n(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,n(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function l(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,n(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,n(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function u(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function f(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function h(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,n(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,n(d.roughnessMap,m.roughnessMapTransform)),d.envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,x){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,n(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,n(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,n(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,n(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,n(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Fe&&m.clearcoatNormalScale.value.negate())),d.dispersion>0&&(m.dispersion.value=d.dispersion),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,n(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,n(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,n(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,n(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,n(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,n(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,n(d.specularIntensityMap,m.specularIntensityMapTransform))}function v(m,d){d.matcap&&(m.matcap.value=d.matcap)}function g(m,d){const x=t.get(d).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function e_(e,t,n,i){let s={},r={},o=[];const a=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(x,_){const M=_.program;i.uniformBlockBinding(x,M)}function l(x,_){let M=s[x.id];M===void 0&&(v(x),M=u(x),s[x.id]=M,x.addEventListener("dispose",m));const E=_.program;i.updateUBOMapping(x,E);const w=t.render.frame;r[x.id]!==w&&(h(x),r[x.id]=w)}function u(x){const _=f();x.__bindingPointIndex=_;const M=e.createBuffer(),E=x.__size,w=x.usage;return e.bindBuffer(e.UNIFORM_BUFFER,M),e.bufferData(e.UNIFORM_BUFFER,E,w),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,_,M),M}function f(){for(let x=0;x<a;x++)if(o.indexOf(x)===-1)return o.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(x){const _=s[x.id],M=x.uniforms,E=x.__cache;e.bindBuffer(e.UNIFORM_BUFFER,_);for(let w=0,T=M.length;w<T;w++){const b=Array.isArray(M[w])?M[w]:[M[w]];for(let S=0,y=b.length;S<y;S++){const A=b[S];if(p(A,w,S,E)===!0){const L=A.__offset,D=Array.isArray(A.value)?A.value:[A.value];let k=0;for(let I=0;I<D.length;I++){const H=D[I],q=g(H);typeof H=="number"||typeof H=="boolean"?(A.__data[0]=H,e.bufferSubData(e.UNIFORM_BUFFER,L+k,A.__data)):H.isMatrix3?(A.__data[0]=H.elements[0],A.__data[1]=H.elements[1],A.__data[2]=H.elements[2],A.__data[3]=0,A.__data[4]=H.elements[3],A.__data[5]=H.elements[4],A.__data[6]=H.elements[5],A.__data[7]=0,A.__data[8]=H.elements[6],A.__data[9]=H.elements[7],A.__data[10]=H.elements[8],A.__data[11]=0):(H.toArray(A.__data,k),k+=q.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,L,A.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(x,_,M,E){const w=x.value,T=_+"_"+M;if(E[T]===void 0)return typeof w=="number"||typeof w=="boolean"?E[T]=w:E[T]=w.clone(),!0;{const b=E[T];if(typeof w=="number"||typeof w=="boolean"){if(b!==w)return E[T]=w,!0}else if(b.equals(w)===!1)return b.copy(w),!0}return!1}function v(x){const _=x.uniforms;let M=0;const E=16;for(let T=0,b=_.length;T<b;T++){const S=Array.isArray(_[T])?_[T]:[_[T]];for(let y=0,A=S.length;y<A;y++){const L=S[y],D=Array.isArray(L.value)?L.value:[L.value];for(let k=0,I=D.length;k<I;k++){const H=D[k],q=g(H),F=M%E,j=F%q.boundary,et=F+j;M+=j,et!==0&&E-et<q.storage&&(M+=E-et),L.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=M,M+=q.storage}}}const w=M%E;return w>0&&(M+=E-w),x.__size=M,x.__cache={},this}function g(x){const _={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(_.boundary=4,_.storage=4):x.isVector2?(_.boundary=8,_.storage=8):x.isVector3||x.isColor?(_.boundary=16,_.storage=12):x.isVector4?(_.boundary=16,_.storage=16):x.isMatrix3?(_.boundary=48,_.storage=48):x.isMatrix4?(_.boundary=64,_.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),_}function m(x){const _=x.target;_.removeEventListener("dispose",m);const M=o.indexOf(_.__bindingPointIndex);o.splice(M,1),e.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function d(){for(const x in s)e.deleteBuffer(s[x]);o=[],s={},r={}}return{bind:c,update:l,dispose:d}}class kS{constructor(t={}){const{canvas:n=Wm(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:h=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=o;const v=new Uint32Array(4),g=new Int32Array(4);let m=null,d=null;const x=[],_=[];this.domElement=n,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ze,this.toneMapping=$n,this.toneMappingExposure=1;const M=this;let E=!1,w=0,T=0,b=null,S=-1,y=null;const A=new re,L=new re;let D=null;const k=new Bt(0);let I=0,H=n.width,q=n.height,F=1,j=null,et=null;const Y=new re(0,0,H,q),at=new re(0,0,H,q);let ct=!1;const G=new Cl;let K=!1,ht=!1;const st=new te,mt=new te,_t=new N,Ut=new re,Rt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let J=!1;function rt(){return b===null?F:1}let U=i;function Et(R,O){return n.getContext(R,O)}try{const R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in n&&n.setAttribute("data-engine",`three.js r${gl}`),n.addEventListener("webglcontextlost",nt,!1),n.addEventListener("webglcontextrestored",bt,!1),n.addEventListener("webglcontextcreationerror",Mt,!1),U===null){const O="webgl2";if(U=Et(O,R),U===null)throw Et(O)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let ot,dt,ut,Ct,vt,P,C,V,Q,it,tt,Pt,xt,wt,qt,lt,Tt,kt,zt,At,Yt,Wt,oe,z;function yt(){ot=new ax(U),ot.init(),Wt=new qy(U,ot),dt=new ex(U,ot,t,Wt),ut=new Gy(U,ot),dt.reverseDepthBuffer&&h&&ut.buffers.depth.setReversed(!0),Ct=new ux(U),vt=new Cy,P=new Xy(U,ot,ut,vt,dt,Wt,Ct),C=new ix(M),V=new ox(M),Q=new v0(U),oe=new Qv(U,Q),it=new cx(U,Q,Ct,oe),tt=new hx(U,it,Q,Ct),zt=new fx(U,dt,P),lt=new nx(vt),Pt=new Ay(M,C,V,ot,dt,oe,lt),xt=new t_(M,vt),wt=new Py,qt=new ky(ot),kt=new Kv(M,C,V,ut,tt,p,c),Tt=new Hy(M,tt,dt),z=new e_(U,Ct,dt,ut),At=new tx(U,ot,Ct),Yt=new lx(U,ot,Ct),Ct.programs=Pt.programs,M.capabilities=dt,M.extensions=ot,M.properties=vt,M.renderLists=wt,M.shadowMap=Tt,M.state=ut,M.info=Ct}yt();const $=new Ky(M,U);this.xr=$,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){const R=ot.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=ot.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return F},this.setPixelRatio=function(R){R!==void 0&&(F=R,this.setSize(H,q,!1))},this.getSize=function(R){return R.set(H,q)},this.setSize=function(R,O,W=!0){if($.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=R,q=O,n.width=Math.floor(R*F),n.height=Math.floor(O*F),W===!0&&(n.style.width=R+"px",n.style.height=O+"px"),this.setViewport(0,0,R,O)},this.getDrawingBufferSize=function(R){return R.set(H*F,q*F).floor()},this.setDrawingBufferSize=function(R,O,W){H=R,q=O,F=W,n.width=Math.floor(R*W),n.height=Math.floor(O*W),this.setViewport(0,0,R,O)},this.getCurrentViewport=function(R){return R.copy(A)},this.getViewport=function(R){return R.copy(Y)},this.setViewport=function(R,O,W,X){R.isVector4?Y.set(R.x,R.y,R.z,R.w):Y.set(R,O,W,X),ut.viewport(A.copy(Y).multiplyScalar(F).round())},this.getScissor=function(R){return R.copy(at)},this.setScissor=function(R,O,W,X){R.isVector4?at.set(R.x,R.y,R.z,R.w):at.set(R,O,W,X),ut.scissor(L.copy(at).multiplyScalar(F).round())},this.getScissorTest=function(){return ct},this.setScissorTest=function(R){ut.setScissorTest(ct=R)},this.setOpaqueSort=function(R){j=R},this.setTransparentSort=function(R){et=R},this.getClearColor=function(R){return R.copy(kt.getClearColor())},this.setClearColor=function(){kt.setClearColor.apply(kt,arguments)},this.getClearAlpha=function(){return kt.getClearAlpha()},this.setClearAlpha=function(){kt.setClearAlpha.apply(kt,arguments)},this.clear=function(R=!0,O=!0,W=!0){let X=0;if(R){let B=!1;if(b!==null){const ft=b.texture.format;B=ft===wl||ft===bl||ft===Sl}if(B){const ft=b.texture.type,St=ft===Nn||ft===Si||ft===ar||ft===ms||ft===yl||ft===_l,Lt=kt.getClearColor(),It=kt.getClearAlpha(),Ft=Lt.r,Gt=Lt.g,Dt=Lt.b;St?(v[0]=Ft,v[1]=Gt,v[2]=Dt,v[3]=It,U.clearBufferuiv(U.COLOR,0,v)):(g[0]=Ft,g[1]=Gt,g[2]=Dt,g[3]=It,U.clearBufferiv(U.COLOR,0,g))}else X|=U.COLOR_BUFFER_BIT}O&&(X|=U.DEPTH_BUFFER_BIT),W&&(X|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),U.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){n.removeEventListener("webglcontextlost",nt,!1),n.removeEventListener("webglcontextrestored",bt,!1),n.removeEventListener("webglcontextcreationerror",Mt,!1),wt.dispose(),qt.dispose(),vt.dispose(),C.dispose(),V.dispose(),tt.dispose(),oe.dispose(),z.dispose(),Pt.dispose(),$.dispose(),$.removeEventListener("sessionstart",su),$.removeEventListener("sessionend",ru),ri.stop()};function nt(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),E=!0}function bt(){console.log("THREE.WebGLRenderer: Context Restored."),E=!1;const R=Ct.autoReset,O=Tt.enabled,W=Tt.autoUpdate,X=Tt.needsUpdate,B=Tt.type;yt(),Ct.autoReset=R,Tt.enabled=O,Tt.autoUpdate=W,Tt.needsUpdate=X,Tt.type=B}function Mt(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Vt(R){const O=R.target;O.removeEventListener("dispose",Vt),he(O)}function he(R){Ee(R),vt.remove(R)}function Ee(R){const O=vt.get(R).programs;O!==void 0&&(O.forEach(function(W){Pt.releaseProgram(W)}),R.isShaderMaterial&&Pt.releaseShaderCache(R))}this.renderBufferDirect=function(R,O,W,X,B,ft){O===null&&(O=Rt);const St=B.isMesh&&B.matrixWorld.determinant()<0,Lt=_p(R,O,W,X,B);ut.setMaterial(X,St);let It=W.index,Ft=1;if(X.wireframe===!0){if(It=it.getWireframeAttribute(W),It===void 0)return;Ft=2}const Gt=W.drawRange,Dt=W.attributes.position;let Qt=Gt.start*Ft,ae=(Gt.start+Gt.count)*Ft;ft!==null&&(Qt=Math.max(Qt,ft.start*Ft),ae=Math.min(ae,(ft.start+ft.count)*Ft)),It!==null?(Qt=Math.max(Qt,0),ae=Math.min(ae,It.count)):Dt!=null&&(Qt=Math.max(Qt,0),ae=Math.min(ae,Dt.count));const ce=ae-Qt;if(ce<0||ce===1/0)return;oe.setup(B,X,Lt,W,It);let Ue,ee=At;if(It!==null&&(Ue=Q.get(It),ee=Yt,ee.setIndex(Ue)),B.isMesh)X.wireframe===!0?(ut.setLineWidth(X.wireframeLinewidth*rt()),ee.setMode(U.LINES)):ee.setMode(U.TRIANGLES);else if(B.isLine){let Nt=X.linewidth;Nt===void 0&&(Nt=1),ut.setLineWidth(Nt*rt()),B.isLineSegments?ee.setMode(U.LINES):B.isLineLoop?ee.setMode(U.LINE_LOOP):ee.setMode(U.LINE_STRIP)}else B.isPoints?ee.setMode(U.POINTS):B.isSprite&&ee.setMode(U.TRIANGLES);if(B.isBatchedMesh)if(B._multiDrawInstances!==null)ee.renderMultiDrawInstances(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount,B._multiDrawInstances);else if(ot.get("WEBGL_multi_draw"))ee.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{const Nt=B._multiDrawStarts,bn=B._multiDrawCounts,ne=B._multiDrawCount,en=It?Q.get(It).bytesPerElement:1,Ii=vt.get(X).currentProgram.getUniforms();for(let Be=0;Be<ne;Be++)Ii.setValue(U,"_gl_DrawID",Be),ee.render(Nt[Be]/en,bn[Be])}else if(B.isInstancedMesh)ee.renderInstances(Qt,ce,B.count);else if(W.isInstancedBufferGeometry){const Nt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,bn=Math.min(W.instanceCount,Nt);ee.renderInstances(Qt,ce,bn)}else ee.render(Qt,ce)};function ie(R,O,W){R.transparent===!0&&R.side===an&&R.forceSinglePass===!1?(R.side=Fe,R.needsUpdate=!0,Pr(R,O,W),R.side=ei,R.needsUpdate=!0,Pr(R,O,W),R.side=an):Pr(R,O,W)}this.compile=function(R,O,W=null){W===null&&(W=R),d=qt.get(W),d.init(O),_.push(d),W.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(d.pushLight(B),B.castShadow&&d.pushShadow(B))}),R!==W&&R.traverseVisible(function(B){B.isLight&&B.layers.test(O.layers)&&(d.pushLight(B),B.castShadow&&d.pushShadow(B))}),d.setupLights();const X=new Set;return R.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;const ft=B.material;if(ft)if(Array.isArray(ft))for(let St=0;St<ft.length;St++){const Lt=ft[St];ie(Lt,W,B),X.add(Lt)}else ie(ft,W,B),X.add(ft)}),_.pop(),d=null,X},this.compileAsync=function(R,O,W=null){const X=this.compile(R,O,W);return new Promise(B=>{function ft(){if(X.forEach(function(St){vt.get(St).currentProgram.isReady()&&X.delete(St)}),X.size===0){B(R);return}setTimeout(ft,10)}ot.get("KHR_parallel_shader_compile")!==null?ft():setTimeout(ft,10)})};let tn=null;function Sn(R){tn&&tn(R)}function su(){ri.stop()}function ru(){ri.start()}const ri=new Ph;ri.setAnimationLoop(Sn),typeof self<"u"&&ri.setContext(self),this.setAnimationLoop=function(R){tn=R,$.setAnimationLoop(R),R===null?ri.stop():ri.start()},$.addEventListener("sessionstart",su),$.addEventListener("sessionend",ru),this.render=function(R,O){if(O!==void 0&&O.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(E===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),$.enabled===!0&&$.isPresenting===!0&&($.cameraAutoUpdate===!0&&$.updateCamera(O),O=$.getCamera()),R.isScene===!0&&R.onBeforeRender(M,R,O,b),d=qt.get(R,_.length),d.init(O),_.push(d),mt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),G.setFromProjectionMatrix(mt),ht=this.localClippingEnabled,K=lt.init(this.clippingPlanes,ht),m=wt.get(R,x.length),m.init(),x.push(m),$.enabled===!0&&$.isPresenting===!0){const ft=M.xr.getDepthSensingMesh();ft!==null&&aa(ft,O,-1/0,M.sortObjects)}aa(R,O,0,M.sortObjects),m.finish(),M.sortObjects===!0&&m.sort(j,et),J=$.enabled===!1||$.isPresenting===!1||$.hasDepthSensing()===!1,J&&kt.addToRenderList(m,R),this.info.render.frame++,K===!0&&lt.beginShadows();const W=d.state.shadowsArray;Tt.render(W,R,O),K===!0&&lt.endShadows(),this.info.autoReset===!0&&this.info.reset();const X=m.opaque,B=m.transmissive;if(d.setupLights(),O.isArrayCamera){const ft=O.cameras;if(B.length>0)for(let St=0,Lt=ft.length;St<Lt;St++){const It=ft[St];au(X,B,R,It)}J&&kt.render(R);for(let St=0,Lt=ft.length;St<Lt;St++){const It=ft[St];ou(m,R,It,It.viewport)}}else B.length>0&&au(X,B,R,O),J&&kt.render(R),ou(m,R,O);b!==null&&(P.updateMultisampleRenderTarget(b),P.updateRenderTargetMipmap(b)),R.isScene===!0&&R.onAfterRender(M,R,O),oe.resetDefaultState(),S=-1,y=null,_.pop(),_.length>0?(d=_[_.length-1],K===!0&&lt.setGlobalState(M.clippingPlanes,d.state.camera)):d=null,x.pop(),x.length>0?m=x[x.length-1]:m=null};function aa(R,O,W,X){if(R.visible===!1)return;if(R.layers.test(O.layers)){if(R.isGroup)W=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(O);else if(R.isLight)d.pushLight(R),R.castShadow&&d.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||G.intersectsSprite(R)){X&&Ut.setFromMatrixPosition(R.matrixWorld).applyMatrix4(mt);const St=tt.update(R),Lt=R.material;Lt.visible&&m.push(R,St,Lt,W,Ut.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||G.intersectsObject(R))){const St=tt.update(R),Lt=R.material;if(X&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),Ut.copy(R.boundingSphere.center)):(St.boundingSphere===null&&St.computeBoundingSphere(),Ut.copy(St.boundingSphere.center)),Ut.applyMatrix4(R.matrixWorld).applyMatrix4(mt)),Array.isArray(Lt)){const It=St.groups;for(let Ft=0,Gt=It.length;Ft<Gt;Ft++){const Dt=It[Ft],Qt=Lt[Dt.materialIndex];Qt&&Qt.visible&&m.push(R,St,Qt,W,Ut.z,Dt)}}else Lt.visible&&m.push(R,St,Lt,W,Ut.z,null)}}const ft=R.children;for(let St=0,Lt=ft.length;St<Lt;St++)aa(ft[St],O,W,X)}function ou(R,O,W,X){const B=R.opaque,ft=R.transmissive,St=R.transparent;d.setupLightsView(W),K===!0&&lt.setGlobalState(M.clippingPlanes,W),X&&ut.viewport(A.copy(X)),B.length>0&&Rr(B,O,W),ft.length>0&&Rr(ft,O,W),St.length>0&&Rr(St,O,W),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function au(R,O,W,X){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[X.id]===void 0&&(d.state.transmissionRenderTarget[X.id]=new bi(1,1,{generateMipmaps:!0,type:ot.has("EXT_color_buffer_half_float")||ot.has("EXT_color_buffer_float")?yr:Nn,minFilter:Zn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Jt.workingColorSpace}));const ft=d.state.transmissionRenderTarget[X.id],St=X.viewport||A;ft.setSize(St.z,St.w);const Lt=M.getRenderTarget();M.setRenderTarget(ft),M.getClearColor(k),I=M.getClearAlpha(),I<1&&M.setClearColor(16777215,.5),M.clear(),J&&kt.render(W);const It=M.toneMapping;M.toneMapping=$n;const Ft=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),d.setupLightsView(X),K===!0&&lt.setGlobalState(M.clippingPlanes,X),Rr(R,W,X),P.updateMultisampleRenderTarget(ft),P.updateRenderTargetMipmap(ft),ot.has("WEBGL_multisampled_render_to_texture")===!1){let Gt=!1;for(let Dt=0,Qt=O.length;Dt<Qt;Dt++){const ae=O[Dt],ce=ae.object,Ue=ae.geometry,ee=ae.material,Nt=ae.group;if(ee.side===an&&ce.layers.test(X.layers)){const bn=ee.side;ee.side=Fe,ee.needsUpdate=!0,cu(ce,W,X,Ue,ee,Nt),ee.side=bn,ee.needsUpdate=!0,Gt=!0}}Gt===!0&&(P.updateMultisampleRenderTarget(ft),P.updateRenderTargetMipmap(ft))}M.setRenderTarget(Lt),M.setClearColor(k,I),Ft!==void 0&&(X.viewport=Ft),M.toneMapping=It}function Rr(R,O,W){const X=O.isScene===!0?O.overrideMaterial:null;for(let B=0,ft=R.length;B<ft;B++){const St=R[B],Lt=St.object,It=St.geometry,Ft=X===null?St.material:X,Gt=St.group;Lt.layers.test(W.layers)&&cu(Lt,O,W,It,Ft,Gt)}}function cu(R,O,W,X,B,ft){R.onBeforeRender(M,O,W,X,B,ft),R.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),B.onBeforeRender(M,O,W,X,R,ft),B.transparent===!0&&B.side===an&&B.forceSinglePass===!1?(B.side=Fe,B.needsUpdate=!0,M.renderBufferDirect(W,O,X,B,R,ft),B.side=ei,B.needsUpdate=!0,M.renderBufferDirect(W,O,X,B,R,ft),B.side=an):M.renderBufferDirect(W,O,X,B,R,ft),R.onAfterRender(M,O,W,X,B,ft)}function Pr(R,O,W){O.isScene!==!0&&(O=Rt);const X=vt.get(R),B=d.state.lights,ft=d.state.shadowsArray,St=B.state.version,Lt=Pt.getParameters(R,B.state,ft,O,W),It=Pt.getProgramCacheKey(Lt);let Ft=X.programs;X.environment=R.isMeshStandardMaterial?O.environment:null,X.fog=O.fog,X.envMap=(R.isMeshStandardMaterial?V:C).get(R.envMap||X.environment),X.envMapRotation=X.environment!==null&&R.envMap===null?O.environmentRotation:R.envMapRotation,Ft===void 0&&(R.addEventListener("dispose",Vt),Ft=new Map,X.programs=Ft);let Gt=Ft.get(It);if(Gt!==void 0){if(X.currentProgram===Gt&&X.lightsStateVersion===St)return uu(R,Lt),Gt}else Lt.uniforms=Pt.getUniforms(R),R.onBeforeCompile(Lt,M),Gt=Pt.acquireProgram(Lt,It),Ft.set(It,Gt),X.uniforms=Lt.uniforms;const Dt=X.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Dt.clippingPlanes=lt.uniform),uu(R,Lt),X.needsLights=Sp(R),X.lightsStateVersion=St,X.needsLights&&(Dt.ambientLightColor.value=B.state.ambient,Dt.lightProbe.value=B.state.probe,Dt.directionalLights.value=B.state.directional,Dt.directionalLightShadows.value=B.state.directionalShadow,Dt.spotLights.value=B.state.spot,Dt.spotLightShadows.value=B.state.spotShadow,Dt.rectAreaLights.value=B.state.rectArea,Dt.ltc_1.value=B.state.rectAreaLTC1,Dt.ltc_2.value=B.state.rectAreaLTC2,Dt.pointLights.value=B.state.point,Dt.pointLightShadows.value=B.state.pointShadow,Dt.hemisphereLights.value=B.state.hemi,Dt.directionalShadowMap.value=B.state.directionalShadowMap,Dt.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Dt.spotShadowMap.value=B.state.spotShadowMap,Dt.spotLightMatrix.value=B.state.spotLightMatrix,Dt.spotLightMap.value=B.state.spotLightMap,Dt.pointShadowMap.value=B.state.pointShadowMap,Dt.pointShadowMatrix.value=B.state.pointShadowMatrix),X.currentProgram=Gt,X.uniformsList=null,Gt}function lu(R){if(R.uniformsList===null){const O=R.currentProgram.getUniforms();R.uniformsList=So.seqWithValue(O.seq,R.uniforms)}return R.uniformsList}function uu(R,O){const W=vt.get(R);W.outputColorSpace=O.outputColorSpace,W.batching=O.batching,W.batchingColor=O.batchingColor,W.instancing=O.instancing,W.instancingColor=O.instancingColor,W.instancingMorph=O.instancingMorph,W.skinning=O.skinning,W.morphTargets=O.morphTargets,W.morphNormals=O.morphNormals,W.morphColors=O.morphColors,W.morphTargetsCount=O.morphTargetsCount,W.numClippingPlanes=O.numClippingPlanes,W.numIntersection=O.numClipIntersection,W.vertexAlphas=O.vertexAlphas,W.vertexTangents=O.vertexTangents,W.toneMapping=O.toneMapping}function _p(R,O,W,X,B){O.isScene!==!0&&(O=Rt),P.resetTextureUnits();const ft=O.fog,St=X.isMeshStandardMaterial?O.environment:null,Lt=b===null?M.outputColorSpace:b.isXRRenderTarget===!0?b.texture.colorSpace:Ss,It=(X.isMeshStandardMaterial?V:C).get(X.envMap||St),Ft=X.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,Gt=!!W.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),Dt=!!W.morphAttributes.position,Qt=!!W.morphAttributes.normal,ae=!!W.morphAttributes.color;let ce=$n;X.toneMapped&&(b===null||b.isXRRenderTarget===!0)&&(ce=M.toneMapping);const Ue=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,ee=Ue!==void 0?Ue.length:0,Nt=vt.get(X),bn=d.state.lights;if(K===!0&&(ht===!0||R!==y)){const Xe=R===y&&X.id===S;lt.setState(X,R,Xe)}let ne=!1;X.version===Nt.__version?(Nt.needsLights&&Nt.lightsStateVersion!==bn.state.version||Nt.outputColorSpace!==Lt||B.isBatchedMesh&&Nt.batching===!1||!B.isBatchedMesh&&Nt.batching===!0||B.isBatchedMesh&&Nt.batchingColor===!0&&B.colorTexture===null||B.isBatchedMesh&&Nt.batchingColor===!1&&B.colorTexture!==null||B.isInstancedMesh&&Nt.instancing===!1||!B.isInstancedMesh&&Nt.instancing===!0||B.isSkinnedMesh&&Nt.skinning===!1||!B.isSkinnedMesh&&Nt.skinning===!0||B.isInstancedMesh&&Nt.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Nt.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Nt.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Nt.instancingMorph===!1&&B.morphTexture!==null||Nt.envMap!==It||X.fog===!0&&Nt.fog!==ft||Nt.numClippingPlanes!==void 0&&(Nt.numClippingPlanes!==lt.numPlanes||Nt.numIntersection!==lt.numIntersection)||Nt.vertexAlphas!==Ft||Nt.vertexTangents!==Gt||Nt.morphTargets!==Dt||Nt.morphNormals!==Qt||Nt.morphColors!==ae||Nt.toneMapping!==ce||Nt.morphTargetsCount!==ee)&&(ne=!0):(ne=!0,Nt.__version=X.version);let en=Nt.currentProgram;ne===!0&&(en=Pr(X,O,B));let Ii=!1,Be=!1,As=!1;const le=en.getUniforms(),mn=Nt.uniforms;if(ut.useProgram(en.program)&&(Ii=!0,Be=!0,As=!0),X.id!==S&&(S=X.id,Be=!0),Ii||y!==R){ut.buffers.depth.getReversed()?(st.copy(R.projectionMatrix),qm(st),jm(st),le.setValue(U,"projectionMatrix",st)):le.setValue(U,"projectionMatrix",R.projectionMatrix),le.setValue(U,"viewMatrix",R.matrixWorldInverse);const zn=le.map.cameraPosition;zn!==void 0&&zn.setValue(U,_t.setFromMatrixPosition(R.matrixWorld)),dt.logarithmicDepthBuffer&&le.setValue(U,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&le.setValue(U,"isOrthographic",R.isOrthographicCamera===!0),y!==R&&(y=R,Be=!0,As=!0)}if(B.isSkinnedMesh){le.setOptional(U,B,"bindMatrix"),le.setOptional(U,B,"bindMatrixInverse");const Xe=B.skeleton;Xe&&(Xe.boneTexture===null&&Xe.computeBoneTexture(),le.setValue(U,"boneTexture",Xe.boneTexture,P))}B.isBatchedMesh&&(le.setOptional(U,B,"batchingTexture"),le.setValue(U,"batchingTexture",B._matricesTexture,P),le.setOptional(U,B,"batchingIdTexture"),le.setValue(U,"batchingIdTexture",B._indirectTexture,P),le.setOptional(U,B,"batchingColorTexture"),B._colorsTexture!==null&&le.setValue(U,"batchingColorTexture",B._colorsTexture,P));const Cs=W.morphAttributes;if((Cs.position!==void 0||Cs.normal!==void 0||Cs.color!==void 0)&&zt.update(B,W,en),(Be||Nt.receiveShadow!==B.receiveShadow)&&(Nt.receiveShadow=B.receiveShadow,le.setValue(U,"receiveShadow",B.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(mn.envMap.value=It,mn.flipEnvMap.value=It.isCubeTexture&&It.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&O.environment!==null&&(mn.envMapIntensity.value=O.environmentIntensity),Be&&(le.setValue(U,"toneMappingExposure",M.toneMappingExposure),Nt.needsLights&&Mp(mn,As),ft&&X.fog===!0&&xt.refreshFogUniforms(mn,ft),xt.refreshMaterialUniforms(mn,X,F,q,d.state.transmissionRenderTarget[R.id]),So.upload(U,lu(Nt),mn,P)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(So.upload(U,lu(Nt),mn,P),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&le.setValue(U,"center",B.center),le.setValue(U,"modelViewMatrix",B.modelViewMatrix),le.setValue(U,"normalMatrix",B.normalMatrix),le.setValue(U,"modelMatrix",B.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){const Xe=X.uniformsGroups;for(let zn=0,Fn=Xe.length;zn<Fn;zn++){const fu=Xe[zn];z.update(fu,en),z.bind(fu,en)}}return en}function Mp(R,O){R.ambientLightColor.needsUpdate=O,R.lightProbe.needsUpdate=O,R.directionalLights.needsUpdate=O,R.directionalLightShadows.needsUpdate=O,R.pointLights.needsUpdate=O,R.pointLightShadows.needsUpdate=O,R.spotLights.needsUpdate=O,R.spotLightShadows.needsUpdate=O,R.rectAreaLights.needsUpdate=O,R.hemisphereLights.needsUpdate=O}function Sp(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return b},this.setRenderTargetTextures=function(R,O,W){vt.get(R.texture).__webglTexture=O,vt.get(R.depthTexture).__webglTexture=W;const X=vt.get(R);X.__hasExternalTextures=!0,X.__autoAllocateDepthBuffer=W===void 0,X.__autoAllocateDepthBuffer||ot.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(R,O){const W=vt.get(R);W.__webglFramebuffer=O,W.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(R,O=0,W=0){b=R,w=O,T=W;let X=!0,B=null,ft=!1,St=!1;if(R){const It=vt.get(R);if(It.__useDefaultFramebuffer!==void 0)ut.bindFramebuffer(U.FRAMEBUFFER,null),X=!1;else if(It.__webglFramebuffer===void 0)P.setupRenderTarget(R);else if(It.__hasExternalTextures)P.rebindTextures(R,vt.get(R.texture).__webglTexture,vt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const Dt=R.depthTexture;if(It.__boundDepthTexture!==Dt){if(Dt!==null&&vt.has(Dt)&&(R.width!==Dt.image.width||R.height!==Dt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");P.setupDepthRenderbuffer(R)}}const Ft=R.texture;(Ft.isData3DTexture||Ft.isDataArrayTexture||Ft.isCompressedArrayTexture)&&(St=!0);const Gt=vt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Gt[O])?B=Gt[O][W]:B=Gt[O],ft=!0):R.samples>0&&P.useMultisampledRTT(R)===!1?B=vt.get(R).__webglMultisampledFramebuffer:Array.isArray(Gt)?B=Gt[W]:B=Gt,A.copy(R.viewport),L.copy(R.scissor),D=R.scissorTest}else A.copy(Y).multiplyScalar(F).floor(),L.copy(at).multiplyScalar(F).floor(),D=ct;if(ut.bindFramebuffer(U.FRAMEBUFFER,B)&&X&&ut.drawBuffers(R,B),ut.viewport(A),ut.scissor(L),ut.setScissorTest(D),ft){const It=vt.get(R.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+O,It.__webglTexture,W)}else if(St){const It=vt.get(R.texture),Ft=O||0;U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,It.__webglTexture,W||0,Ft)}S=-1},this.readRenderTargetPixels=function(R,O,W,X,B,ft,St){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Lt=vt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&St!==void 0&&(Lt=Lt[St]),Lt){ut.bindFramebuffer(U.FRAMEBUFFER,Lt);try{const It=R.texture,Ft=It.format,Gt=It.type;if(!dt.textureFormatReadable(Ft)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!dt.textureTypeReadable(Gt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=R.width-X&&W>=0&&W<=R.height-B&&U.readPixels(O,W,X,B,Wt.convert(Ft),Wt.convert(Gt),ft)}finally{const It=b!==null?vt.get(b).__webglFramebuffer:null;ut.bindFramebuffer(U.FRAMEBUFFER,It)}}},this.readRenderTargetPixelsAsync=async function(R,O,W,X,B,ft,St){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Lt=vt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&St!==void 0&&(Lt=Lt[St]),Lt){const It=R.texture,Ft=It.format,Gt=It.type;if(!dt.textureFormatReadable(Ft))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!dt.textureTypeReadable(Gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(O>=0&&O<=R.width-X&&W>=0&&W<=R.height-B){ut.bindFramebuffer(U.FRAMEBUFFER,Lt);const Dt=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,Dt),U.bufferData(U.PIXEL_PACK_BUFFER,ft.byteLength,U.STREAM_READ),U.readPixels(O,W,X,B,Wt.convert(Ft),Wt.convert(Gt),0);const Qt=b!==null?vt.get(b).__webglFramebuffer:null;ut.bindFramebuffer(U.FRAMEBUFFER,Qt);const ae=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await Xm(U,ae,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,Dt),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,ft),U.deleteBuffer(Dt),U.deleteSync(ae),ft}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(R,O=null,W=0){R.isTexture!==!0&&(Hs("WebGLRenderer: copyFramebufferToTexture function signature has changed."),O=arguments[0]||null,R=arguments[1]);const X=Math.pow(2,-W),B=Math.floor(R.image.width*X),ft=Math.floor(R.image.height*X),St=O!==null?O.x:0,Lt=O!==null?O.y:0;P.setTexture2D(R,0),U.copyTexSubImage2D(U.TEXTURE_2D,W,0,0,St,Lt,B,ft),ut.unbindTexture()},this.copyTextureToTexture=function(R,O,W=null,X=null,B=0){R.isTexture!==!0&&(Hs("WebGLRenderer: copyTextureToTexture function signature has changed."),X=arguments[0]||null,R=arguments[1],O=arguments[2],B=arguments[3]||0,W=null);let ft,St,Lt,It,Ft,Gt,Dt,Qt,ae;const ce=R.isCompressedTexture?R.mipmaps[B]:R.image;W!==null?(ft=W.max.x-W.min.x,St=W.max.y-W.min.y,Lt=W.isBox3?W.max.z-W.min.z:1,It=W.min.x,Ft=W.min.y,Gt=W.isBox3?W.min.z:0):(ft=ce.width,St=ce.height,Lt=ce.depth||1,It=0,Ft=0,Gt=0),X!==null?(Dt=X.x,Qt=X.y,ae=X.z):(Dt=0,Qt=0,ae=0);const Ue=Wt.convert(O.format),ee=Wt.convert(O.type);let Nt;O.isData3DTexture?(P.setTexture3D(O,0),Nt=U.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(P.setTexture2DArray(O,0),Nt=U.TEXTURE_2D_ARRAY):(P.setTexture2D(O,0),Nt=U.TEXTURE_2D),U.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,O.flipY),U.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),U.pixelStorei(U.UNPACK_ALIGNMENT,O.unpackAlignment);const bn=U.getParameter(U.UNPACK_ROW_LENGTH),ne=U.getParameter(U.UNPACK_IMAGE_HEIGHT),en=U.getParameter(U.UNPACK_SKIP_PIXELS),Ii=U.getParameter(U.UNPACK_SKIP_ROWS),Be=U.getParameter(U.UNPACK_SKIP_IMAGES);U.pixelStorei(U.UNPACK_ROW_LENGTH,ce.width),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ce.height),U.pixelStorei(U.UNPACK_SKIP_PIXELS,It),U.pixelStorei(U.UNPACK_SKIP_ROWS,Ft),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Gt);const As=R.isDataArrayTexture||R.isData3DTexture,le=O.isDataArrayTexture||O.isData3DTexture;if(R.isRenderTargetTexture||R.isDepthTexture){const mn=vt.get(R),Cs=vt.get(O),Xe=vt.get(mn.__renderTarget),zn=vt.get(Cs.__renderTarget);ut.bindFramebuffer(U.READ_FRAMEBUFFER,Xe.__webglFramebuffer),ut.bindFramebuffer(U.DRAW_FRAMEBUFFER,zn.__webglFramebuffer);for(let Fn=0;Fn<Lt;Fn++)As&&U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,vt.get(R).__webglTexture,B,Gt+Fn),R.isDepthTexture?(le&&U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,vt.get(O).__webglTexture,B,ae+Fn),U.blitFramebuffer(It,Ft,ft,St,Dt,Qt,ft,St,U.DEPTH_BUFFER_BIT,U.NEAREST)):le?U.copyTexSubImage3D(Nt,B,Dt,Qt,ae+Fn,It,Ft,ft,St):U.copyTexSubImage2D(Nt,B,Dt,Qt,ae+Fn,It,Ft,ft,St);ut.bindFramebuffer(U.READ_FRAMEBUFFER,null),ut.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else le?R.isDataTexture||R.isData3DTexture?U.texSubImage3D(Nt,B,Dt,Qt,ae,ft,St,Lt,Ue,ee,ce.data):O.isCompressedArrayTexture?U.compressedTexSubImage3D(Nt,B,Dt,Qt,ae,ft,St,Lt,Ue,ce.data):U.texSubImage3D(Nt,B,Dt,Qt,ae,ft,St,Lt,Ue,ee,ce):R.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,B,Dt,Qt,ft,St,Ue,ee,ce.data):R.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,B,Dt,Qt,ce.width,ce.height,Ue,ce.data):U.texSubImage2D(U.TEXTURE_2D,B,Dt,Qt,ft,St,Ue,ee,ce);U.pixelStorei(U.UNPACK_ROW_LENGTH,bn),U.pixelStorei(U.UNPACK_IMAGE_HEIGHT,ne),U.pixelStorei(U.UNPACK_SKIP_PIXELS,en),U.pixelStorei(U.UNPACK_SKIP_ROWS,Ii),U.pixelStorei(U.UNPACK_SKIP_IMAGES,Be),B===0&&O.generateMipmaps&&U.generateMipmap(Nt),ut.unbindTexture()},this.copyTextureToTexture3D=function(R,O,W=null,X=null,B=0){return R.isTexture!==!0&&(Hs("WebGLRenderer: copyTextureToTexture3D function signature has changed."),W=arguments[0]||null,X=arguments[1]||null,R=arguments[2],O=arguments[3],B=arguments[4]||0),Hs('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,O,W,X,B)},this.initRenderTarget=function(R){vt.get(R).__webglFramebuffer===void 0&&P.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?P.setTextureCube(R,0):R.isData3DTexture?P.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?P.setTexture2DArray(R,0):P.setTexture2D(R,0),ut.unbindTexture()},this.resetState=function(){w=0,T=0,b=null,ut.reset(),oe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return In}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const n=this.getContext();n.drawingBufferColorspace=Jt._getDrawingBufferColorSpace(t),n.unpackColorSpace=Jt._getUnpackColorSpace()}}class zh{constructor(t,n=1,i=1e3){this.isFog=!0,this.name="",this.color=new Bt(t),this.near=n,this.far=i}clone(){return new zh(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class zS extends me{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qe,this.environmentIntensity=1,this.environmentRotation=new Qe,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,n){return super.copy(t,n),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const n=super.toJSON(t);return this.fog!==null&&(n.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(n.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(n.object.backgroundIntensity=this.backgroundIntensity),n.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(n.object.environmentIntensity=this.environmentIntensity),n.object.environmentRotation=this.environmentRotation.toArray(),n}}class Fh extends Re{constructor(t=null,n=1,i=1,s,r,o,a,c,l=We,u=We,f,h){super(null,o,a,c,l,u,s,r,f,h),this.isDataTexture=!0,this.image={data:t,width:n,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class vf extends hn{constructor(t,n,i,s=1){super(t,n,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const ji=new te,xf=new te,Kr=[],yf=new Ci,n_=new te,Ds=new be,Us=new Ri;class Oh extends be{constructor(t,n,i){super(t,n),this.isInstancedMesh=!0,this.instanceMatrix=new vf(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,n_)}computeBoundingBox(){const t=this.geometry,n=this.count;this.boundingBox===null&&(this.boundingBox=new Ci),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,ji),yf.copy(t.boundingBox).applyMatrix4(ji),this.boundingBox.union(yf)}computeBoundingSphere(){const t=this.geometry,n=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ri),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<n;i++)this.getMatrixAt(i,ji),Us.copy(t.boundingSphere).applyMatrix4(ji),this.boundingSphere.union(Us)}copy(t,n){return super.copy(t,n),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,n){n.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,n){n.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,n){const i=n.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=t*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(t,n){const i=this.matrixWorld,s=this.count;if(Ds.geometry=this.geometry,Ds.material=this.material,Ds.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Us.copy(this.boundingSphere),Us.applyMatrix4(i),t.ray.intersectsSphere(Us)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ji),xf.multiplyMatrices(i,ji),Ds.matrixWorld=xf,Ds.raycast(t,Kr);for(let o=0,a=Kr.length;o<a;o++){const c=Kr[o];c.instanceId=r,c.object=this,n.push(c)}Kr.length=0}}setColorAt(t,n){this.instanceColor===null&&(this.instanceColor=new vf(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),n.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,n){n.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,n){const i=n.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new Fh(new Float32Array(s*this.count),s,this.count,Ml,vn));const r=this.morphTexture.source.data.data;let o=0;for(let l=0;l<i.length;l++)o+=i[l];const a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(i,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class Bh extends si{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Bt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Po=new N,Lo=new N,_f=new te,Ns=new Jo,Qr=new Ri,ka=new N,Mf=new N;class Hh extends me{constructor(t=new ve,n=new Bh){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=n,this.updateMorphTargets()}copy(t,n){return super.copy(t,n),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const n=t.attributes.position,i=[0];for(let s=1,r=n.count;s<r;s++)Po.fromBufferAttribute(n,s-1),Lo.fromBufferAttribute(n,s),i[s]=i[s-1],i[s]+=Po.distanceTo(Lo);t.setAttribute("lineDistance",new jt(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,n){const i=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Qr.copy(i.boundingSphere),Qr.applyMatrix4(s),Qr.radius+=r,t.ray.intersectsSphere(Qr)===!1)return;_f.copy(s).invert(),Ns.copy(t.ray).applyMatrix4(_f);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,u=i.index,h=i.attributes.position;if(u!==null){const p=Math.max(0,o.start),v=Math.min(u.count,o.start+o.count);for(let g=p,m=v-1;g<m;g+=l){const d=u.getX(g),x=u.getX(g+1),_=to(this,t,Ns,c,d,x);_&&n.push(_)}if(this.isLineLoop){const g=u.getX(v-1),m=u.getX(p),d=to(this,t,Ns,c,g,m);d&&n.push(d)}}else{const p=Math.max(0,o.start),v=Math.min(h.count,o.start+o.count);for(let g=p,m=v-1;g<m;g+=l){const d=to(this,t,Ns,c,g,g+1);d&&n.push(d)}if(this.isLineLoop){const g=to(this,t,Ns,c,v-1,p);g&&n.push(g)}}}updateMorphTargets(){const n=this.geometry.morphAttributes,i=Object.keys(n);if(i.length>0){const s=n[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function to(e,t,n,i,s,r){const o=e.geometry.attributes.position;if(Po.fromBufferAttribute(o,s),Lo.fromBufferAttribute(o,r),n.distanceSqToSegment(Po,Lo,ka,Mf)>i)return;ka.applyMatrix4(e.matrixWorld);const c=t.ray.origin.distanceTo(ka);if(!(c<t.near||c>t.far))return{distance:c,point:Mf.clone().applyMatrix4(e.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:e}}const Sf=new N,bf=new N;class FS extends Hh{constructor(t,n){super(t,n),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const n=t.attributes.position,i=[];for(let s=0,r=n.count;s<r;s+=2)Sf.fromBufferAttribute(n,s),bf.fromBufferAttribute(n,s+1),i[s]=s===0?0:i[s-1],i[s+1]=i[s]+Sf.distanceTo(bf);t.setAttribute("lineDistance",new jt(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class OS extends Hh{constructor(t,n){super(t,n),this.isLineLoop=!0,this.type="LineLoop"}}class i_ extends si{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Bt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const wf=new te,Hc=new Jo,eo=new Ri,no=new N;class BS extends me{constructor(t=new ve,n=new i_){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=n,this.updateMorphTargets()}copy(t,n){return super.copy(t,n),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,n){const i=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),eo.copy(i.boundingSphere),eo.applyMatrix4(s),eo.radius+=r,t.ray.intersectsSphere(eo)===!1)return;wf.copy(s).invert(),Hc.copy(t.ray).applyMatrix4(wf);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=i.index,f=i.attributes.position;if(l!==null){const h=Math.max(0,o.start),p=Math.min(l.count,o.start+o.count);for(let v=h,g=p;v<g;v++){const m=l.getX(v);no.fromBufferAttribute(f,m),Ef(no,m,c,s,t,n,this)}}else{const h=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let v=h,g=p;v<g;v++)no.fromBufferAttribute(f,v),Ef(no,v,c,s,t,n,this)}}updateMorphTargets(){const n=this.geometry.morphAttributes,i=Object.keys(n);if(i.length>0){const s=n[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Ef(e,t,n,i,s,r,o){const a=Hc.distanceSqToPoint(e);if(a<n){const c=new N;Hc.closestPointToPoint(e,c),c.applyMatrix4(i);const l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}class HS extends Re{constructor(t,n,i,s,r,o,a,c,l){super(t,n,i,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Mn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,n){const i=this.getUtoTmapping(t);return this.getPoint(i,n)}getPoints(t=5){const n=[];for(let i=0;i<=t;i++)n.push(this.getPoint(i/t));return n}getSpacedPoints(t=5){const n=[];for(let i=0;i<=t;i++)n.push(this.getPointAt(i/t));return n}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const n=[];let i,s=this.getPoint(0),r=0;n.push(0);for(let o=1;o<=t;o++)i=this.getPoint(o/t),r+=i.distanceTo(s),n.push(r),s=i;return this.cacheArcLengths=n,n}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,n){const i=this.getLengths();let s=0;const r=i.length;let o;n?o=n:o=t*i[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=i[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,i[s]===o)return s/(r-1);const u=i[s],h=i[s+1]-u,p=(o-u)/h;return(s+p)/(r-1)}getTangent(t,n){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),c=n||(o.isVector2?new pt:new N);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,n){const i=this.getUtoTmapping(t);return this.getTangent(i,n)}computeFrenetFrames(t,n){const i=new N,s=[],r=[],o=[],a=new N,c=new te;for(let p=0;p<=t;p++){const v=p/t;s[p]=this.getTangentAt(v,new N)}r[0]=new N,o[0]=new N;let l=Number.MAX_VALUE;const u=Math.abs(s[0].x),f=Math.abs(s[0].y),h=Math.abs(s[0].z);u<=l&&(l=u,i.set(1,0,0)),f<=l&&(l=f,i.set(0,1,0)),h<=l&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),o[p]=o[p-1].clone(),a.crossVectors(s[p-1],s[p]),a.length()>Number.EPSILON){a.normalize();const v=Math.acos(Se(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(c.makeRotationAxis(a,v))}o[p].crossVectors(s[p],r[p])}if(n===!0){let p=Math.acos(Se(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(p=-p);for(let v=1;v<=t;v++)r[v].applyMatrix4(c.makeRotationAxis(s[v],p*v)),o[v].crossVectors(s[v],r[v])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class Pl extends Mn{constructor(t=0,n=0,i=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=n,this.xRadius=i,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,n=new pt){const i=n,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const u=Math.cos(this.aRotation),f=Math.sin(this.aRotation),h=c-this.aX,p=l-this.aY;c=h*u-p*f+this.aX,l=h*f+p*u+this.aY}return i.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class s_ extends Pl{constructor(t,n,i,s,r,o){super(t,n,i,i,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function Ll(){let e=0,t=0,n=0,i=0;function s(r,o,a,c){e=r,t=a,n=-3*r+3*o-2*a-c,i=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,u,f){let h=(o-r)/l-(a-r)/(l+u)+(a-o)/u,p=(a-o)/u-(c-o)/(u+f)+(c-a)/f;h*=u,p*=u,s(o,a,h,p)},calc:function(r){const o=r*r,a=o*r;return e+t*r+n*o+i*a}}}const io=new N,za=new Ll,Fa=new Ll,Oa=new Ll;class r_ extends Mn{constructor(t=[],n=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=n,this.curveType=i,this.tension=s}getPoint(t,n=new N){const i=n,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,u;this.closed||a>0?l=s[(a-1)%r]:(io.subVectors(s[0],s[1]).add(s[0]),l=io);const f=s[a%r],h=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(io.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=io),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let v=Math.pow(l.distanceToSquared(f),p),g=Math.pow(f.distanceToSquared(h),p),m=Math.pow(h.distanceToSquared(u),p);g<1e-4&&(g=1),v<1e-4&&(v=g),m<1e-4&&(m=g),za.initNonuniformCatmullRom(l.x,f.x,h.x,u.x,v,g,m),Fa.initNonuniformCatmullRom(l.y,f.y,h.y,u.y,v,g,m),Oa.initNonuniformCatmullRom(l.z,f.z,h.z,u.z,v,g,m)}else this.curveType==="catmullrom"&&(za.initCatmullRom(l.x,f.x,h.x,u.x,this.tension),Fa.initCatmullRom(l.y,f.y,h.y,u.y,this.tension),Oa.initCatmullRom(l.z,f.z,h.z,u.z,this.tension));return i.set(za.calc(c),Fa.calc(c),Oa.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let n=0,i=t.points.length;n<i;n++){const s=t.points[n];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let n=0,i=this.points.length;n<i;n++){const s=this.points[n];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let n=0,i=t.points.length;n<i;n++){const s=t.points[n];this.points.push(new N().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function Tf(e,t,n,i,s){const r=(i-t)*.5,o=(s-n)*.5,a=e*e,c=e*a;return(2*n-2*i+r+o)*c+(-3*n+3*i-2*r-o)*a+r*e+n}function o_(e,t){const n=1-e;return n*n*t}function a_(e,t){return 2*(1-e)*e*t}function c_(e,t){return e*e*t}function js(e,t,n,i){return o_(e,t)+a_(e,n)+c_(e,i)}function l_(e,t){const n=1-e;return n*n*n*t}function u_(e,t){const n=1-e;return 3*n*n*e*t}function f_(e,t){return 3*(1-e)*e*e*t}function h_(e,t){return e*e*e*t}function Ys(e,t,n,i,s){return l_(e,t)+u_(e,n)+f_(e,i)+h_(e,s)}class Vh extends Mn{constructor(t=new pt,n=new pt,i=new pt,s=new pt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=n,this.v2=i,this.v3=s}getPoint(t,n=new pt){const i=n,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Ys(t,s.x,r.x,o.x,a.x),Ys(t,s.y,r.y,o.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class d_ extends Mn{constructor(t=new N,n=new N,i=new N,s=new N){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=n,this.v2=i,this.v3=s}getPoint(t,n=new N){const i=n,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return i.set(Ys(t,s.x,r.x,o.x,a.x),Ys(t,s.y,r.y,o.y,a.y),Ys(t,s.z,r.z,o.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Gh extends Mn{constructor(t=new pt,n=new pt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=n}getPoint(t,n=new pt){const i=n;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,n){return this.getPoint(t,n)}getTangent(t,n=new pt){return n.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,n){return this.getTangent(t,n)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class p_ extends Mn{constructor(t=new N,n=new N){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=n}getPoint(t,n=new N){const i=n;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,n){return this.getPoint(t,n)}getTangent(t,n=new N){return n.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,n){return this.getTangent(t,n)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Wh extends Mn{constructor(t=new pt,n=new pt,i=new pt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=n,this.v2=i}getPoint(t,n=new pt){const i=n,s=this.v0,r=this.v1,o=this.v2;return i.set(js(t,s.x,r.x,o.x),js(t,s.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class m_ extends Mn{constructor(t=new N,n=new N,i=new N){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=n,this.v2=i}getPoint(t,n=new N){const i=n,s=this.v0,r=this.v1,o=this.v2;return i.set(js(t,s.x,r.x,o.x),js(t,s.y,r.y,o.y),js(t,s.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Xh extends Mn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,n=new pt){const i=n,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],u=s[o>s.length-2?s.length-1:o+1],f=s[o>s.length-3?s.length-1:o+2];return i.set(Tf(a,c.x,l.x,u.x,f.x),Tf(a,c.y,l.y,u.y,f.y)),i}copy(t){super.copy(t),this.points=[];for(let n=0,i=t.points.length;n<i;n++){const s=t.points[n];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let n=0,i=this.points.length;n<i;n++){const s=this.points[n];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let n=0,i=t.points.length;n<i;n++){const s=t.points[n];this.points.push(new pt().fromArray(s))}return this}}var Vc=Object.freeze({__proto__:null,ArcCurve:s_,CatmullRomCurve3:r_,CubicBezierCurve:Vh,CubicBezierCurve3:d_,EllipseCurve:Pl,LineCurve:Gh,LineCurve3:p_,QuadraticBezierCurve:Wh,QuadraticBezierCurve3:m_,SplineCurve:Xh});class g_ extends Mn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),n=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(n)){const i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Vc[i](n,t))}return this}getPoint(t,n){const i=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=i){const o=s[r]-i,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,n)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let n=0;for(let i=0,s=this.curves.length;i<s;i++)n+=this.curves[i].getLength(),t.push(n);return this.cacheLengths=t,t}getSpacedPoints(t=40){const n=[];for(let i=0;i<=t;i++)n.push(this.getPoint(i/t));return this.autoClose&&n.push(n[0]),n}getPoints(t=12){const n=[];let i;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){const u=c[l];i&&i.equals(u)||(n.push(u),i=u)}}return this.autoClose&&n.length>1&&!n[n.length-1].equals(n[0])&&n.push(n[0]),n}copy(t){super.copy(t),this.curves=[];for(let n=0,i=t.curves.length;n<i;n++){const s=t.curves[n];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let n=0,i=this.curves.length;n<i;n++){const s=this.curves[n];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let n=0,i=t.curves.length;n<i;n++){const s=t.curves[n];this.curves.push(new Vc[s.type]().fromJSON(s))}return this}}class Af extends g_{constructor(t){super(),this.type="Path",this.currentPoint=new pt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let n=1,i=t.length;n<i;n++)this.lineTo(t[n].x,t[n].y);return this}moveTo(t,n){return this.currentPoint.set(t,n),this}lineTo(t,n){const i=new Gh(this.currentPoint.clone(),new pt(t,n));return this.curves.push(i),this.currentPoint.set(t,n),this}quadraticCurveTo(t,n,i,s){const r=new Wh(this.currentPoint.clone(),new pt(t,n),new pt(i,s));return this.curves.push(r),this.currentPoint.set(i,s),this}bezierCurveTo(t,n,i,s,r,o){const a=new Vh(this.currentPoint.clone(),new pt(t,n),new pt(i,s),new pt(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){const n=[this.currentPoint.clone()].concat(t),i=new Xh(n);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,n,i,s,r,o){const a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,n+c,i,s,r,o),this}absarc(t,n,i,s,r,o){return this.absellipse(t,n,i,i,s,r,o),this}ellipse(t,n,i,s,r,o,a,c){const l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+l,n+u,i,s,r,o,a,c),this}absellipse(t,n,i,s,r,o,a,c){const l=new Pl(t,n,i,s,r,o,a,c);if(this.curves.length>0){const f=l.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(l);const u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class qh extends ve{constructor(t=1,n=32,i=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:n,thetaStart:i,thetaLength:s},n=Math.max(3,n);const r=[],o=[],a=[],c=[],l=new N,u=new pt;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let f=0,h=3;f<=n;f++,h+=3){const p=i+f/n*s;l.x=t*Math.cos(p),l.y=t*Math.sin(p),o.push(l.x,l.y,l.z),a.push(0,0,1),u.x=(o[h]/t+1)/2,u.y=(o[h+1]/t+1)/2,c.push(u.x,u.y)}for(let f=1;f<=n;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new jt(o,3)),this.setAttribute("normal",new jt(a,3)),this.setAttribute("uv",new jt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new qh(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class lr extends ve{constructor(t=1,n=1,i=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:n,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};const l=this;s=Math.floor(s),r=Math.floor(r);const u=[],f=[],h=[],p=[];let v=0;const g=[],m=i/2;let d=0;x(),o===!1&&(t>0&&_(!0),n>0&&_(!1)),this.setIndex(u),this.setAttribute("position",new jt(f,3)),this.setAttribute("normal",new jt(h,3)),this.setAttribute("uv",new jt(p,2));function x(){const M=new N,E=new N;let w=0;const T=(n-t)/i;for(let b=0;b<=r;b++){const S=[],y=b/r,A=y*(n-t)+t;for(let L=0;L<=s;L++){const D=L/s,k=D*c+a,I=Math.sin(k),H=Math.cos(k);E.x=A*I,E.y=-y*i+m,E.z=A*H,f.push(E.x,E.y,E.z),M.set(I,T,H).normalize(),h.push(M.x,M.y,M.z),p.push(D,1-y),S.push(v++)}g.push(S)}for(let b=0;b<s;b++)for(let S=0;S<r;S++){const y=g[S][b],A=g[S+1][b],L=g[S+1][b+1],D=g[S][b+1];(t>0||S!==0)&&(u.push(y,A,D),w+=3),(n>0||S!==r-1)&&(u.push(A,L,D),w+=3)}l.addGroup(d,w,0),d+=w}function _(M){const E=v,w=new pt,T=new N;let b=0;const S=M===!0?t:n,y=M===!0?1:-1;for(let L=1;L<=s;L++)f.push(0,m*y,0),h.push(0,y,0),p.push(.5,.5),v++;const A=v;for(let L=0;L<=s;L++){const k=L/s*c+a,I=Math.cos(k),H=Math.sin(k);T.x=S*H,T.y=m*y,T.z=S*I,f.push(T.x,T.y,T.z),h.push(0,y,0),w.x=I*.5+.5,w.y=H*.5*y+.5,p.push(w.x,w.y),v++}for(let L=0;L<s;L++){const D=E+L,k=A+L;M===!0?u.push(k,k+1,D):u.push(k+1,k,D),b+=3}l.addGroup(d,b,M===!0?1:2),d+=b}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new lr(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class jh extends lr{constructor(t=1,n=1,i=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,n,i,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:n,radialSegments:i,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new jh(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Il extends ve{constructor(t=[],n=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:n,radius:i,detail:s};const r=[],o=[];a(s),l(i),u(),this.setAttribute("position",new jt(r,3)),this.setAttribute("normal",new jt(r.slice(),3)),this.setAttribute("uv",new jt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(x){const _=new N,M=new N,E=new N;for(let w=0;w<n.length;w+=3)p(n[w+0],_),p(n[w+1],M),p(n[w+2],E),c(_,M,E,x)}function c(x,_,M,E){const w=E+1,T=[];for(let b=0;b<=w;b++){T[b]=[];const S=x.clone().lerp(M,b/w),y=_.clone().lerp(M,b/w),A=w-b;for(let L=0;L<=A;L++)L===0&&b===w?T[b][L]=S:T[b][L]=S.clone().lerp(y,L/A)}for(let b=0;b<w;b++)for(let S=0;S<2*(w-b)-1;S++){const y=Math.floor(S/2);S%2===0?(h(T[b][y+1]),h(T[b+1][y]),h(T[b][y])):(h(T[b][y+1]),h(T[b+1][y+1]),h(T[b+1][y]))}}function l(x){const _=new N;for(let M=0;M<r.length;M+=3)_.x=r[M+0],_.y=r[M+1],_.z=r[M+2],_.normalize().multiplyScalar(x),r[M+0]=_.x,r[M+1]=_.y,r[M+2]=_.z}function u(){const x=new N;for(let _=0;_<r.length;_+=3){x.x=r[_+0],x.y=r[_+1],x.z=r[_+2];const M=m(x)/2/Math.PI+.5,E=d(x)/Math.PI+.5;o.push(M,1-E)}v(),f()}function f(){for(let x=0;x<o.length;x+=6){const _=o[x+0],M=o[x+2],E=o[x+4],w=Math.max(_,M,E),T=Math.min(_,M,E);w>.9&&T<.1&&(_<.2&&(o[x+0]+=1),M<.2&&(o[x+2]+=1),E<.2&&(o[x+4]+=1))}}function h(x){r.push(x.x,x.y,x.z)}function p(x,_){const M=x*3;_.x=t[M+0],_.y=t[M+1],_.z=t[M+2]}function v(){const x=new N,_=new N,M=new N,E=new N,w=new pt,T=new pt,b=new pt;for(let S=0,y=0;S<r.length;S+=9,y+=6){x.set(r[S+0],r[S+1],r[S+2]),_.set(r[S+3],r[S+4],r[S+5]),M.set(r[S+6],r[S+7],r[S+8]),w.set(o[y+0],o[y+1]),T.set(o[y+2],o[y+3]),b.set(o[y+4],o[y+5]),E.copy(x).add(_).add(M).divideScalar(3);const A=m(E);g(w,y+0,x,A),g(T,y+2,_,A),g(b,y+4,M,A)}}function g(x,_,M,E){E<0&&x.x===1&&(o[_]=x.x-1),M.x===0&&M.z===0&&(o[_]=E/2/Math.PI+.5)}function m(x){return Math.atan2(x.z,-x.x)}function d(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Il(t.vertices,t.indices,t.radius,t.details)}}class Dl extends Af{constructor(t){super(t),this.uuid=Ai(),this.type="Shape",this.holes=[]}getPointsHoles(t){const n=[];for(let i=0,s=this.holes.length;i<s;i++)n[i]=this.holes[i].getPoints(t);return n}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let n=0,i=t.holes.length;n<i;n++){const s=t.holes[n];this.holes.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let n=0,i=this.holes.length;n<i;n++){const s=this.holes[n];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let n=0,i=t.holes.length;n<i;n++){const s=t.holes[n];this.holes.push(new Af().fromJSON(s))}return this}}const v_={triangulate:function(e,t,n=2){const i=t&&t.length,s=i?t[0]*n:e.length;let r=Yh(e,0,s,n,!0);const o=[];if(!r||r.next===r.prev)return o;let a,c,l,u,f,h,p;if(i&&(r=S_(e,t,r,n)),e.length>80*n){a=l=e[0],c=u=e[1];for(let v=n;v<s;v+=n)f=e[v],h=e[v+1],f<a&&(a=f),h<c&&(c=h),f>l&&(l=f),h>u&&(u=h);p=Math.max(l-a,u-c),p=p!==0?32767/p:0}return ur(r,o,n,a,c,p,0),o}};function Yh(e,t,n,i,s){let r,o;if(s===D_(e,t,n,i)>0)for(r=t;r<n;r+=i)o=Cf(r,e[r],e[r+1],o);else for(r=n-i;r>=t;r-=i)o=Cf(r,e[r],e[r+1],o);return o&&Ko(o,o.next)&&(hr(o),o=o.next),o}function wi(e,t){if(!e)return e;t||(t=e);let n=e,i;do if(i=!1,!n.steiner&&(Ko(n,n.next)||fe(n.prev,n,n.next)===0)){if(hr(n),n=t=n.prev,n===n.next)break;i=!0}else n=n.next;while(i||n!==t);return t}function ur(e,t,n,i,s,r,o){if(!e)return;!o&&r&&A_(e,i,s,r);let a=e,c,l;for(;e.prev!==e.next;){if(c=e.prev,l=e.next,r?y_(e,i,s,r):x_(e)){t.push(c.i/n|0),t.push(e.i/n|0),t.push(l.i/n|0),hr(e),e=l.next,a=l.next;continue}if(e=l,e===a){o?o===1?(e=__(wi(e),t,n),ur(e,t,n,i,s,r,2)):o===2&&M_(e,t,n,i,s,r):ur(wi(e),t,n,i,s,r,1);break}}}function x_(e){const t=e.prev,n=e,i=e.next;if(fe(t,n,i)>=0)return!1;const s=t.x,r=n.x,o=i.x,a=t.y,c=n.y,l=i.y,u=s<r?s<o?s:o:r<o?r:o,f=a<c?a<l?a:l:c<l?c:l,h=s>r?s>o?s:o:r>o?r:o,p=a>c?a>l?a:l:c>l?c:l;let v=i.next;for(;v!==t;){if(v.x>=u&&v.x<=h&&v.y>=f&&v.y<=p&&Qi(s,a,r,c,o,l,v.x,v.y)&&fe(v.prev,v,v.next)>=0)return!1;v=v.next}return!0}function y_(e,t,n,i){const s=e.prev,r=e,o=e.next;if(fe(s,r,o)>=0)return!1;const a=s.x,c=r.x,l=o.x,u=s.y,f=r.y,h=o.y,p=a<c?a<l?a:l:c<l?c:l,v=u<f?u<h?u:h:f<h?f:h,g=a>c?a>l?a:l:c>l?c:l,m=u>f?u>h?u:h:f>h?f:h,d=Gc(p,v,t,n,i),x=Gc(g,m,t,n,i);let _=e.prevZ,M=e.nextZ;for(;_&&_.z>=d&&M&&M.z<=x;){if(_.x>=p&&_.x<=g&&_.y>=v&&_.y<=m&&_!==s&&_!==o&&Qi(a,u,c,f,l,h,_.x,_.y)&&fe(_.prev,_,_.next)>=0||(_=_.prevZ,M.x>=p&&M.x<=g&&M.y>=v&&M.y<=m&&M!==s&&M!==o&&Qi(a,u,c,f,l,h,M.x,M.y)&&fe(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;_&&_.z>=d;){if(_.x>=p&&_.x<=g&&_.y>=v&&_.y<=m&&_!==s&&_!==o&&Qi(a,u,c,f,l,h,_.x,_.y)&&fe(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;M&&M.z<=x;){if(M.x>=p&&M.x<=g&&M.y>=v&&M.y<=m&&M!==s&&M!==o&&Qi(a,u,c,f,l,h,M.x,M.y)&&fe(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function __(e,t,n){let i=e;do{const s=i.prev,r=i.next.next;!Ko(s,r)&&Zh(s,i,i.next,r)&&fr(s,r)&&fr(r,s)&&(t.push(s.i/n|0),t.push(i.i/n|0),t.push(r.i/n|0),hr(i),hr(i.next),i=e=r),i=i.next}while(i!==e);return wi(i)}function M_(e,t,n,i,s,r){let o=e;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&P_(o,a)){let c=Jh(o,a);o=wi(o,o.next),c=wi(c,c.next),ur(o,t,n,i,s,r,0),ur(c,t,n,i,s,r,0);return}a=a.next}o=o.next}while(o!==e)}function S_(e,t,n,i){const s=[];let r,o,a,c,l;for(r=0,o=t.length;r<o;r++)a=t[r]*i,c=r<o-1?t[r+1]*i:e.length,l=Yh(e,a,c,i,!1),l===l.next&&(l.steiner=!0),s.push(R_(l));for(s.sort(b_),r=0;r<s.length;r++)n=w_(s[r],n);return n}function b_(e,t){return e.x-t.x}function w_(e,t){const n=E_(e,t);if(!n)return t;const i=Jh(n,e);return wi(i,i.next),wi(n,n.next)}function E_(e,t){let n=t,i=-1/0,s;const r=e.x,o=e.y;do{if(o<=n.y&&o>=n.next.y&&n.next.y!==n.y){const h=n.x+(o-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(h<=r&&h>i&&(i=h,s=n.x<n.next.x?n:n.next,h===r))return s}n=n.next}while(n!==t);if(!s)return null;const a=s,c=s.x,l=s.y;let u=1/0,f;n=s;do r>=n.x&&n.x>=c&&r!==n.x&&Qi(o<l?r:i,o,c,l,o<l?i:r,o,n.x,n.y)&&(f=Math.abs(o-n.y)/(r-n.x),fr(n,e)&&(f<u||f===u&&(n.x>s.x||n.x===s.x&&T_(s,n)))&&(s=n,u=f)),n=n.next;while(n!==a);return s}function T_(e,t){return fe(e.prev,e,t.prev)<0&&fe(t.next,e,e.next)<0}function A_(e,t,n,i){let s=e;do s.z===0&&(s.z=Gc(s.x,s.y,t,n,i)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==e);s.prevZ.nextZ=null,s.prevZ=null,C_(s)}function C_(e){let t,n,i,s,r,o,a,c,l=1;do{for(n=e,e=null,r=null,o=0;n;){for(o++,i=n,a=0,t=0;t<l&&(a++,i=i.nextZ,!!i);t++);for(c=l;a>0||c>0&&i;)a!==0&&(c===0||!i||n.z<=i.z)?(s=n,n=n.nextZ,a--):(s=i,i=i.nextZ,c--),r?r.nextZ=s:e=s,s.prevZ=r,r=s;n=i}r.nextZ=null,l*=2}while(o>1);return e}function Gc(e,t,n,i,s){return e=(e-n)*s|0,t=(t-i)*s|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function R_(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function Qi(e,t,n,i,s,r,o,a){return(s-o)*(t-a)>=(e-o)*(r-a)&&(e-o)*(i-a)>=(n-o)*(t-a)&&(n-o)*(r-a)>=(s-o)*(i-a)}function P_(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!L_(e,t)&&(fr(e,t)&&fr(t,e)&&I_(e,t)&&(fe(e.prev,e,t.prev)||fe(e,t.prev,t))||Ko(e,t)&&fe(e.prev,e,e.next)>0&&fe(t.prev,t,t.next)>0)}function fe(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Ko(e,t){return e.x===t.x&&e.y===t.y}function Zh(e,t,n,i){const s=ro(fe(e,t,n)),r=ro(fe(e,t,i)),o=ro(fe(n,i,e)),a=ro(fe(n,i,t));return!!(s!==r&&o!==a||s===0&&so(e,n,t)||r===0&&so(e,i,t)||o===0&&so(n,e,i)||a===0&&so(n,t,i))}function so(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function ro(e){return e>0?1:e<0?-1:0}function L_(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Zh(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function fr(e,t){return fe(e.prev,e,e.next)<0?fe(e,t,e.next)>=0&&fe(e,e.prev,t)>=0:fe(e,t,e.prev)<0||fe(e,e.next,t)<0}function I_(e,t){let n=e,i=!1;const s=(e.x+t.x)/2,r=(e.y+t.y)/2;do n.y>r!=n.next.y>r&&n.next.y!==n.y&&s<(n.next.x-n.x)*(r-n.y)/(n.next.y-n.y)+n.x&&(i=!i),n=n.next;while(n!==e);return i}function Jh(e,t){const n=new Wc(e.i,e.x,e.y),i=new Wc(t.i,t.x,t.y),s=e.next,r=t.prev;return e.next=t,t.prev=e,n.next=s,s.prev=n,i.next=n,n.prev=i,r.next=i,i.prev=r,i}function Cf(e,t,n,i){const s=new Wc(e,t,n);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function hr(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Wc(e,t,n){this.i=e,this.x=t,this.y=n,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function D_(e,t,n,i){let s=0;for(let r=t,o=n-i;r<n;r+=i)s+=(e[o]-e[r])*(e[r+1]+e[o+1]),o=r;return s}class Zs{static area(t){const n=t.length;let i=0;for(let s=n-1,r=0;r<n;s=r++)i+=t[s].x*t[r].y-t[r].x*t[s].y;return i*.5}static isClockWise(t){return Zs.area(t)<0}static triangulateShape(t,n){const i=[],s=[],r=[];Rf(t),Pf(i,t);let o=t.length;n.forEach(Rf);for(let c=0;c<n.length;c++)s.push(o),o+=n[c].length,Pf(i,n[c]);const a=v_.triangulate(i,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}}function Rf(e){const t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Pf(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}class Io extends ve{constructor(t=new Dl([new pt(.5,.5),new pt(-.5,.5),new pt(-.5,-.5),new pt(.5,-.5)]),n={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:n},t=Array.isArray(t)?t:[t];const i=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){const l=t[a];o(l)}this.setAttribute("position",new jt(s,3)),this.setAttribute("uv",new jt(r,2)),this.computeVertexNormals();function o(a){const c=[],l=n.curveSegments!==void 0?n.curveSegments:12,u=n.steps!==void 0?n.steps:1,f=n.depth!==void 0?n.depth:1;let h=n.bevelEnabled!==void 0?n.bevelEnabled:!0,p=n.bevelThickness!==void 0?n.bevelThickness:.2,v=n.bevelSize!==void 0?n.bevelSize:p-.1,g=n.bevelOffset!==void 0?n.bevelOffset:0,m=n.bevelSegments!==void 0?n.bevelSegments:3;const d=n.extrudePath,x=n.UVGenerator!==void 0?n.UVGenerator:U_;let _,M=!1,E,w,T,b;d&&(_=d.getSpacedPoints(u),M=!0,h=!1,E=d.computeFrenetFrames(u,!1),w=new N,T=new N,b=new N),h||(m=0,p=0,v=0,g=0);const S=a.extractPoints(l);let y=S.shape;const A=S.holes;if(!Zs.isClockWise(y)){y=y.reverse();for(let J=0,rt=A.length;J<rt;J++){const U=A[J];Zs.isClockWise(U)&&(A[J]=U.reverse())}}const D=Zs.triangulateShape(y,A),k=y;for(let J=0,rt=A.length;J<rt;J++){const U=A[J];y=y.concat(U)}function I(J,rt,U){return rt||console.error("THREE.ExtrudeGeometry: vec does not exist"),J.clone().addScaledVector(rt,U)}const H=y.length,q=D.length;function F(J,rt,U){let Et,ot,dt;const ut=J.x-rt.x,Ct=J.y-rt.y,vt=U.x-J.x,P=U.y-J.y,C=ut*ut+Ct*Ct,V=ut*P-Ct*vt;if(Math.abs(V)>Number.EPSILON){const Q=Math.sqrt(C),it=Math.sqrt(vt*vt+P*P),tt=rt.x-Ct/Q,Pt=rt.y+ut/Q,xt=U.x-P/it,wt=U.y+vt/it,qt=((xt-tt)*P-(wt-Pt)*vt)/(ut*P-Ct*vt);Et=tt+ut*qt-J.x,ot=Pt+Ct*qt-J.y;const lt=Et*Et+ot*ot;if(lt<=2)return new pt(Et,ot);dt=Math.sqrt(lt/2)}else{let Q=!1;ut>Number.EPSILON?vt>Number.EPSILON&&(Q=!0):ut<-Number.EPSILON?vt<-Number.EPSILON&&(Q=!0):Math.sign(Ct)===Math.sign(P)&&(Q=!0),Q?(Et=-Ct,ot=ut,dt=Math.sqrt(C)):(Et=ut,ot=Ct,dt=Math.sqrt(C/2))}return new pt(Et/dt,ot/dt)}const j=[];for(let J=0,rt=k.length,U=rt-1,Et=J+1;J<rt;J++,U++,Et++)U===rt&&(U=0),Et===rt&&(Et=0),j[J]=F(k[J],k[U],k[Et]);const et=[];let Y,at=j.concat();for(let J=0,rt=A.length;J<rt;J++){const U=A[J];Y=[];for(let Et=0,ot=U.length,dt=ot-1,ut=Et+1;Et<ot;Et++,dt++,ut++)dt===ot&&(dt=0),ut===ot&&(ut=0),Y[Et]=F(U[Et],U[dt],U[ut]);et.push(Y),at=at.concat(Y)}for(let J=0;J<m;J++){const rt=J/m,U=p*Math.cos(rt*Math.PI/2),Et=v*Math.sin(rt*Math.PI/2)+g;for(let ot=0,dt=k.length;ot<dt;ot++){const ut=I(k[ot],j[ot],Et);st(ut.x,ut.y,-U)}for(let ot=0,dt=A.length;ot<dt;ot++){const ut=A[ot];Y=et[ot];for(let Ct=0,vt=ut.length;Ct<vt;Ct++){const P=I(ut[Ct],Y[Ct],Et);st(P.x,P.y,-U)}}}const ct=v+g;for(let J=0;J<H;J++){const rt=h?I(y[J],at[J],ct):y[J];M?(T.copy(E.normals[0]).multiplyScalar(rt.x),w.copy(E.binormals[0]).multiplyScalar(rt.y),b.copy(_[0]).add(T).add(w),st(b.x,b.y,b.z)):st(rt.x,rt.y,0)}for(let J=1;J<=u;J++)for(let rt=0;rt<H;rt++){const U=h?I(y[rt],at[rt],ct):y[rt];M?(T.copy(E.normals[J]).multiplyScalar(U.x),w.copy(E.binormals[J]).multiplyScalar(U.y),b.copy(_[J]).add(T).add(w),st(b.x,b.y,b.z)):st(U.x,U.y,f/u*J)}for(let J=m-1;J>=0;J--){const rt=J/m,U=p*Math.cos(rt*Math.PI/2),Et=v*Math.sin(rt*Math.PI/2)+g;for(let ot=0,dt=k.length;ot<dt;ot++){const ut=I(k[ot],j[ot],Et);st(ut.x,ut.y,f+U)}for(let ot=0,dt=A.length;ot<dt;ot++){const ut=A[ot];Y=et[ot];for(let Ct=0,vt=ut.length;Ct<vt;Ct++){const P=I(ut[Ct],Y[Ct],Et);M?st(P.x,P.y+_[u-1].y,_[u-1].x+U):st(P.x,P.y,f+U)}}}G(),K();function G(){const J=s.length/3;if(h){let rt=0,U=H*rt;for(let Et=0;Et<q;Et++){const ot=D[Et];mt(ot[2]+U,ot[1]+U,ot[0]+U)}rt=u+m*2,U=H*rt;for(let Et=0;Et<q;Et++){const ot=D[Et];mt(ot[0]+U,ot[1]+U,ot[2]+U)}}else{for(let rt=0;rt<q;rt++){const U=D[rt];mt(U[2],U[1],U[0])}for(let rt=0;rt<q;rt++){const U=D[rt];mt(U[0]+H*u,U[1]+H*u,U[2]+H*u)}}i.addGroup(J,s.length/3-J,0)}function K(){const J=s.length/3;let rt=0;ht(k,rt),rt+=k.length;for(let U=0,Et=A.length;U<Et;U++){const ot=A[U];ht(ot,rt),rt+=ot.length}i.addGroup(J,s.length/3-J,1)}function ht(J,rt){let U=J.length;for(;--U>=0;){const Et=U;let ot=U-1;ot<0&&(ot=J.length-1);for(let dt=0,ut=u+m*2;dt<ut;dt++){const Ct=H*dt,vt=H*(dt+1),P=rt+Et+Ct,C=rt+ot+Ct,V=rt+ot+vt,Q=rt+Et+vt;_t(P,C,V,Q)}}}function st(J,rt,U){c.push(J),c.push(rt),c.push(U)}function mt(J,rt,U){Ut(J),Ut(rt),Ut(U);const Et=s.length/3,ot=x.generateTopUV(i,s,Et-3,Et-2,Et-1);Rt(ot[0]),Rt(ot[1]),Rt(ot[2])}function _t(J,rt,U,Et){Ut(J),Ut(rt),Ut(Et),Ut(rt),Ut(U),Ut(Et);const ot=s.length/3,dt=x.generateSideWallUV(i,s,ot-6,ot-3,ot-2,ot-1);Rt(dt[0]),Rt(dt[1]),Rt(dt[3]),Rt(dt[1]),Rt(dt[2]),Rt(dt[3])}function Ut(J){s.push(c[J*3+0]),s.push(c[J*3+1]),s.push(c[J*3+2])}function Rt(J){r.push(J.x),r.push(J.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),n=this.parameters.shapes,i=this.parameters.options;return N_(n,i,t)}static fromJSON(t,n){const i=[];for(let r=0,o=t.shapes.length;r<o;r++){const a=n[t.shapes[r]];i.push(a)}const s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Vc[s.type]().fromJSON(s)),new Io(i,t.options)}}const U_={generateTopUV:function(e,t,n,i,s){const r=t[n*3],o=t[n*3+1],a=t[i*3],c=t[i*3+1],l=t[s*3],u=t[s*3+1];return[new pt(r,o),new pt(a,c),new pt(l,u)]},generateSideWallUV:function(e,t,n,i,s,r){const o=t[n*3],a=t[n*3+1],c=t[n*3+2],l=t[i*3],u=t[i*3+1],f=t[i*3+2],h=t[s*3],p=t[s*3+1],v=t[s*3+2],g=t[r*3],m=t[r*3+1],d=t[r*3+2];return Math.abs(a-u)<Math.abs(o-l)?[new pt(o,1-c),new pt(l,1-f),new pt(h,1-v),new pt(g,1-d)]:[new pt(a,1-c),new pt(u,1-f),new pt(p,1-v),new pt(m,1-d)]}};function N_(e,t,n){if(n.shapes=[],Array.isArray(e))for(let i=0,s=e.length;i<s;i++){const r=e[i];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}class Qo extends Il{constructor(t=1,n=0){const i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,n),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:n}}static fromJSON(t){return new Qo(t.radius,t.detail)}}class $h extends ve{constructor(t=.5,n=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:n,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);const a=[],c=[],l=[],u=[];let f=t;const h=(n-t)/s,p=new N,v=new pt;for(let g=0;g<=s;g++){for(let m=0;m<=i;m++){const d=r+m/i*o;p.x=f*Math.cos(d),p.y=f*Math.sin(d),c.push(p.x,p.y,p.z),l.push(0,0,1),v.x=(p.x/n+1)/2,v.y=(p.y/n+1)/2,u.push(v.x,v.y)}f+=h}for(let g=0;g<s;g++){const m=g*(i+1);for(let d=0;d<i;d++){const x=d+m,_=x,M=x+i+1,E=x+i+2,w=x+1;a.push(_,M,w),a.push(M,E,w)}}this.setIndex(a),this.setAttribute("position",new jt(c,3)),this.setAttribute("normal",new jt(l,3)),this.setAttribute("uv",new jt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $h(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Ul extends ve{constructor(t=1,n=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:n,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},n=Math.max(3,Math.floor(n)),i=Math.max(2,Math.floor(i));const c=Math.min(o+a,Math.PI);let l=0;const u=[],f=new N,h=new N,p=[],v=[],g=[],m=[];for(let d=0;d<=i;d++){const x=[],_=d/i;let M=0;d===0&&o===0?M=.5/n:d===i&&c===Math.PI&&(M=-.5/n);for(let E=0;E<=n;E++){const w=E/n;f.x=-t*Math.cos(s+w*r)*Math.sin(o+_*a),f.y=t*Math.cos(o+_*a),f.z=t*Math.sin(s+w*r)*Math.sin(o+_*a),v.push(f.x,f.y,f.z),h.copy(f).normalize(),g.push(h.x,h.y,h.z),m.push(w+M,1-_),x.push(l++)}u.push(x)}for(let d=0;d<i;d++)for(let x=0;x<n;x++){const _=u[d][x+1],M=u[d][x],E=u[d+1][x],w=u[d+1][x+1];(d!==0||o>0)&&p.push(_,M,w),(d!==i-1||c<Math.PI)&&p.push(M,E,w)}this.setIndex(p),this.setAttribute("position",new jt(v,3)),this.setAttribute("normal",new jt(g,3)),this.setAttribute("uv",new jt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ul(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Nl extends ve{constructor(t=1,n=.4,i=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:n,radialSegments:i,tubularSegments:s,arc:r},i=Math.floor(i),s=Math.floor(s);const o=[],a=[],c=[],l=[],u=new N,f=new N,h=new N;for(let p=0;p<=i;p++)for(let v=0;v<=s;v++){const g=v/s*r,m=p/i*Math.PI*2;f.x=(t+n*Math.cos(m))*Math.cos(g),f.y=(t+n*Math.cos(m))*Math.sin(g),f.z=n*Math.sin(m),a.push(f.x,f.y,f.z),u.x=t*Math.cos(g),u.y=t*Math.sin(g),h.subVectors(f,u).normalize(),c.push(h.x,h.y,h.z),l.push(v/s),l.push(p/i)}for(let p=1;p<=i;p++)for(let v=1;v<=s;v++){const g=(s+1)*p+v-1,m=(s+1)*(p-1)+v-1,d=(s+1)*(p-1)+v,x=(s+1)*p+v;o.push(g,m,x),o.push(m,d,x)}this.setIndex(o),this.setAttribute("position",new jt(a,3)),this.setAttribute("normal",new jt(c,3)),this.setAttribute("uv",new jt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Nl(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class kl extends si{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Bt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=El,this.normalScale=new pt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Do extends si{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new Bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=El,this.normalScale=new pt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qe,this.combine=vl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class VS extends Bh{static get type(){return"LineDashedMaterial"}constructor(t){super(),this.isLineDashedMaterial=!0,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}}class zl extends me{constructor(t,n=1){super(),this.isLight=!0,this.type="Light",this.color=new Bt(t),this.intensity=n}dispose(){}copy(t,n){return super.copy(t,n),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const n=super.toJSON(t);return n.object.color=this.color.getHex(),n.object.intensity=this.intensity,this.groundColor!==void 0&&(n.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(n.object.distance=this.distance),this.angle!==void 0&&(n.object.angle=this.angle),this.decay!==void 0&&(n.object.decay=this.decay),this.penumbra!==void 0&&(n.object.penumbra=this.penumbra),this.shadow!==void 0&&(n.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(n.object.target=this.target.uuid),n}}class GS extends zl{constructor(t,n,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(me.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Bt(n)}copy(t,n){return super.copy(t,n),this.groundColor.copy(t.groundColor),this}}const Ba=new te,Lf=new N,If=new N;class Kh{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new pt(512,512),this.map=null,this.mapPass=null,this.matrix=new te,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Cl,this._frameExtents=new pt(1,1),this._viewportCount=1,this._viewports=[new re(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const n=this.camera,i=this.matrix;Lf.setFromMatrixPosition(t.matrixWorld),n.position.copy(Lf),If.setFromMatrixPosition(t.target.matrixWorld),n.lookAt(If),n.updateMatrixWorld(),Ba.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Ba),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Ba)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const Df=new te,ks=new N,Ha=new N;class k_ extends Kh{constructor(){super(new Je(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new pt(4,2),this._viewportCount=6,this._viewports=[new re(2,1,1,1),new re(0,1,1,1),new re(3,1,1,1),new re(1,1,1,1),new re(3,0,1,1),new re(1,0,1,1)],this._cubeDirections=[new N(1,0,0),new N(-1,0,0),new N(0,0,1),new N(0,0,-1),new N(0,1,0),new N(0,-1,0)],this._cubeUps=[new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,1,0),new N(0,0,1),new N(0,0,-1)]}updateMatrices(t,n=0){const i=this.camera,s=this.matrix,r=t.distance||i.far;r!==i.far&&(i.far=r,i.updateProjectionMatrix()),ks.setFromMatrixPosition(t.matrixWorld),i.position.copy(ks),Ha.copy(i.position),Ha.add(this._cubeDirections[n]),i.up.copy(this._cubeUps[n]),i.lookAt(Ha),i.updateMatrixWorld(),s.makeTranslation(-ks.x,-ks.y,-ks.z),Df.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Df)}}class WS extends zl{constructor(t,n,i=0,s=2){super(t,n),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new k_}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,n){return super.copy(t,n),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class z_ extends Kh{constructor(){super(new Lh(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class XS extends zl{constructor(t,n){super(t,n),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(me.DEFAULT_UP),this.updateMatrix(),this.target=new me,this.shadow=new z_}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class qS extends ve{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){const t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}}const Uf=new te;class jS{constructor(t,n,i=0,s=1/0){this.ray=new Jo(t,n),this.near=i,this.far=s,this.camera=null,this.layers=new Al,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,n){this.ray.set(t,n)}setFromCamera(t,n){n.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(n.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(n).sub(this.ray.origin).normalize(),this.camera=n):n.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(n.near+n.far)/(n.near-n.far)).unproject(n),this.ray.direction.set(0,0,-1).transformDirection(n.matrixWorld),this.camera=n):console.error("THREE.Raycaster: Unsupported camera type: "+n.type)}setFromXRController(t){return Uf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Uf),this}intersectObject(t,n=!0,i=[]){return Xc(t,this,i,n),i.sort(Nf),i}intersectObjects(t,n=!0,i=[]){for(let s=0,r=t.length;s<r;s++)Xc(t[s],this,i,n);return i.sort(Nf),i}}function Nf(e,t){return e.distance-t.distance}function Xc(e,t,n,i){let s=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(s=!1),s===!0&&i===!0){const r=e.children;for(let o=0,a=r.length;o<a;o++)Xc(r[o],t,n,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:gl}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=gl);const Qh={value:0},Fl={value:0};function YS(e,t,n=20){Qh.value=e;const i=n<12?n+24:n,s=Mo.smoothstep(i,21,26)*(1-Mo.smoothstep(i,28,31));Fl.value=Mo.clamp(1-t,0,1)*(1-.64*s)}const kf=`
 vec4 cityOrigin=vec4(0.,0.,0.,1.);
 #ifdef USE_INSTANCING
 cityOrigin=instanceMatrix*cityOrigin;
 #endif
 cityOrigin=modelMatrix*cityOrigin;
`,zf={wind:kf+`
 float gust=sin(uCityTime*1.84+dot(cityOrigin.xz,vec2(.35,.22)))+
 .36*sin(uCityTime*3.1+cityOrigin.z*.8);
 float bend=gust*smoothstep(.4,3.6,position.y);
 transformed.x+=.063*bend;
 transformed.z+=.024*bend;
 `,fan:`
 float phase=uCityTime*5.4;
 transformed.xz=mat2(cos(phase),-sin(phase),sin(phase),cos(phase))*transformed.xz;
 `,flag:`
 float freeEdge=clamp(position.x+.5,0.,1.);
 transformed.z+=freeEdge*(.102*sin(uCityTime*4.-freeEdge*6.)+.034*sin(uCityTime*7.+position.y*5.));
 transformed.y+=freeEdge*.055*cos(uCityTime*3.2-freeEdge*4.);
 `,windows:kf+`
 vec3 seed=fract(cityOrigin.xyz*vec3(.1031,.103,.0973));
 seed+=dot(seed,seed.yzx+33.33);
 float threshold=fract((seed.x+seed.y)*seed.z);
 vCityLight=smoothstep(.08+.76*threshold,.21+.76*threshold,uCityDusk);
 `},oo=new WeakMap;function Ol(e,t){if(oo.has(e))return oo.get(e);if(!Object.hasOwn(zf,t))throw new Error("Unknown motion "+t);const n=e.onBeforeCompile,i=e.customProgramCacheKey,s=i.call(e);e.customProgramCacheKey=()=>s+"-city-"+t,e.onBeforeCompile=function(o,a){n.call(this,o,a),o.uniforms.uCityTime=Qh,o.uniforms.uCityDusk=Fl;const c=t==="windows",l=c?`varying float vCityLight;
`:"";o.vertexShader=`uniform float uCityTime,uCityDusk;
`+l+o.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
`+zf[t]),c&&(o.fragmentShader=l+o.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance*=vCityLight;`))},e.needsUpdate=!0;const r=()=>{e.onBeforeCompile=n,e.customProgramCacheKey=i,e.needsUpdate=!0,oo.delete(e)};return oo.set(e,r),r}const F_=new kn(.43,.035,.085),td=new Do({color:13227743}),O_=new Mr(1,.49,12,3),ed=new Do({color:16737337,side:an});Ol(td,"fan");Ol(ed,"flag");function ZS(e,t,n){for(const i of[-1.2,-.34,.54]){const s=new be(F_,td);s.position.set(i,t+.505,1),e.add(s)}if(n){const i=new be(O_,ed);i.position.set(-.1,t+2.62,-.6),e.add(i)}}const nd=new kl({vertexColors:!0,roughness:.24,metalness:.16});nd.onBeforeCompile=e=>{e.uniforms.cityDusk=Fl,e.vertexShader=`varying vec3 facadePoint; varying vec3 facadeNormal; varying float buildingSeed;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      facadePoint=position;
      facadeNormal=normal;
      buildingSeed=dot(modelMatrix[3].xz,vec2(3.71,5.12));`),e.fragmentShader=`varying vec3 facadePoint; varying vec3 facadeNormal; varying float buildingSeed; uniform float cityDusk;
`+e.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
    float alongPane=dot(facadePoint.xz,abs(facadeNormal.zx));
    if(min(abs(facadeNormal.x),abs(facadeNormal.z))>.001)
      alongPane=atan(facadePoint.x,facadePoint.z)*length(facadePoint.xz);
    vec2 grid=vec2(alongPane*2.15+.5,facadePoint.y*.785);
    vec2 cell=fract(grid);
    vec2 fw=max(fwidth(grid),vec2(.001));
    vec2 joint=smoothstep(vec2(.015),vec2(.015)+fw,min(cell,1.-cell));
    float pane=mix(joint.x*joint.y,.9,smoothstep(.13,.54,fw.x));
    float suite=fract(sin(dot(floor(grid),vec2(23.7,47.13))+buildingSeed)*378.12);
    float blinds=step(.74,suite)*smoothstep(.4,.46,cell.y);
    float reflection=smoothstep(1.,19.,facadePoint.y+alongPane*.7);
    float edge=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
    float skyline=fract(sin(floor(alongPane*.78+buildingSeed)*51.23)*352.7);
    float sky=smoothstep(.0,.75,facadePoint.y-2.-skyline*5.-alongPane*.42);
    float haze=1.-smoothstep(0.,4.,abs(facadePoint.y-10.+alongPane*.62));
    float vertical=1.-smoothstep(.82,.87,abs(facadeNormal.y));
    pane*=vertical;
    totalEmissiveRadiance+=pane*(1.-cityDusk)*sky*
      (vec3(.035,.093,.145)+vec3(.105,.119,.12)*haze+vec3(.17,.20,.23)*edge);
    diffuseColor.rgb*=mix(.32,.83+suite*.26,pane);
    diffuseColor.rgb+=pane*(vec3(.11,.15,.18)*(reflection+edge)+vec3(.14,.12,.09)*blinds);
    totalEmissiveRadiance+=pane*smoothstep(.58,.66,suite)*cityDusk*
      mix(vec3(.59,.34,.14),vec3(.36,.44,.47),step(.87,suite))*(.63+.37*smoothstep(.62,.76,cell.y));`)};const bo=new Map;function B_(){const t=new Uint8Array(65536).fill(255);let n=83;const i=()=>(n=Math.imul(n,16807)>>>0)/4294967296;for(let r=0;r<2400;r++){const o=i()*128,a=i()*128,c=i()*Math.PI,l=Math.cos(c),u=Math.sin(c),f=1.8+i()*3,h=85+i()*170;for(let p=-5;p<=5;p++)for(let v=-5;v<=5;v++){const g=p*l+v*u,m=v*l-p*u;if(Math.abs(g)/f+(m/(f*.55))**2>1)continue;const d=4*((Math.floor(o+p)&127)+128*(Math.floor(a+v)&127)),x=h+(m<0?-23:0);t[d]=t[d+1]=t[d+2]=x}}const s=new Fh(t,128,128);return s.wrapS=s.wrapT=Ao,s.generateMipmaps=!0,s.minFilter=Zn,s.magFilter=ln,s.needsUpdate=!0,s}const Sr=new kl({vertexColors:!0,roughness:.96,map:B_(),color:new Bt().setScalar(1.48)}),H_=Sr.clone();Ol(Sr,"wind");const V_=[[2312498,5013818,10862425],[1654578,4223797,9217863],[7024929,12539170,16037953],[4413779,9480608,15857391]],G_=[1325879,2646600,6853457];let Uo=0;function id({geo:e,pine:t,tones:n}){const i=t&&Uo!==3?G_:V_[Uo],[s,r,o]=i.map(l=>new Bt(l)),a=new Bt,c=e.attributes.color;for(let l=0;l<n.length;l++){const u=n[l];u<0||(u<.5?a.copy(s).lerp(r,u*2):a.copy(r).lerp(o,u*2-1),c.setXYZ(l,a.r,a.g,a.b))}c.needsUpdate=!0}function JS(e){if(Uo!==e){Uo=e;for(const t of bo.values())id(t)}}const zs=new Qo(1,0).attributes.position,ao=2*Math.PI;function Bl(e,t,n){const i=[e,t,n].join("/");if(bo.has(i))return bo.get(i).geo;const s=[],r=[],o=[],a=[];let c=517+n*127;const l=()=>(c=Math.imul(c,1664525)+1013904223>>>0)/4294967296;function u(M,E,w,T,b){s.push(M,E,w),o.push(T<0?-1:Math.min(1,T)),b?r.push(b.r,b.g,b.b):r.push(0,0,0)}function f(M,E,w,T,b){const S=E.clone().sub(M).normalize(),y=new N(1,0,0).cross(S).normalize(),A=S.clone().cross(y),L=(D,k,I)=>D.clone().addScaledVector(y,I*Math.cos(k*ao/b)).addScaledVector(A,I*Math.sin(k*ao/b));for(let D=0;D<b;D++){const k=L(M,D,w),I=L(M,D+1,w),H=L(E,D+1,T),q=L(E,D,T),F=new Bt(7557947).multiplyScalar(.62+l()*.6);for(const j of[k,I,H,k,H,q])u(j.x,j.y,j.z,-1,F)}}const h=(M,E,w)=>new N(M,E,w);if(f(h(0,-.08,0),h(0,e?2.55:1.65,0),.138,.038,6),e){const M=t?7:5;for(let E=0;E<M;E++){const w=E/(M-1),T=.79+1.93*w,b=.94-.62*w,S=t?24:12,y=[];for(let A=0;A<S;A++){const L=(A+.24*l())*ao/S+E*1.9,D=b*((A%2?.56:.91)+l()*.25);y.push([D*Math.cos(L),T+(A%2?.14:-.12)+l()*.14,D*Math.sin(L)])}for(let A=0;A<S;A++){const L=y[A],D=y[(A+1)%S],k=.07+w*.48+l()*.16;u(0,T+.94-w*.13,0,k+.2),u(...D,k),u(...L,k),u(0,T-.08,0,.01),u(...L,k*.55),u(...D,k*.55)}}}else{let M=function(w,T,b,S,y,A){a.push({start:o.length,x:w,y:T,z:b});const L=l()*ao,D=Math.cos(L),k=Math.sin(L);for(let I=0;I<zs.count;I++){const H=zs.getX(I),q=zs.getY(I),F=zs.getZ(I),j=1+.14*Math.sin(H*12+q*17+F*5+L);u(w+S*j*(H*D-F*k),T+y*j*q,b+S*j*(H*k+F*D),Math.max(0,A+q*.22+.054*Math.sin(H*11+F*7)))}};const E=t?8:5;for(let w=0;w<E;w++){const T=w*2.4+n,b=.58+l()*.25,S=b*Math.cos(T),y=b*Math.sin(T),A=1.72+l()*.69;(t||w<3)&&f(h(0,.69+l()*.35,0),h(S,A,y),.067,.025,3),M(S,A,y,.72,.75,.22+.31*(A-1.72)),t&&M(S*1.22,A+.4,y*1.22,.41,.49,.49+l()*.23)}M(0,2.17,0,1.04,.87,.41);for(let w=0;w<(t?4:2);w++){const T=w*2.4;M(.39*Math.cos(T),2.68+l()*.31,.39*Math.sin(T),.66,.69,.62+l()*.12)}}const p=new ve;p.setAttribute("position",new jt(s,3)),p.setAttribute("color",new jt(r,3)),p.computeVertexNormals();const v=p.attributes.normal,g=p.attributes.position,m=[],d=new N;for(let M=0;M<g.count;M+=3){const E=Math.abs(v.getX(M)),w=Math.abs(v.getY(M)),T=Math.abs(v.getZ(M));for(let b=M;b<M+3;b++)d.fromBufferAttribute(g,b),m.push((E>w&&E>T?d.z:d.x)*.56,(w>E&&w>T?d.z:d.y)*.56)}p.setAttribute("uv",new jt(m,2));const x=new N;for(const{start:M,x:E,y:w,z:T}of a)for(let b=M;b<M+zs.count;b++)x.set(g.getX(b)-E,g.getY(b)-w,g.getZ(b)-T).normalize(),d.fromBufferAttribute(v,b).lerp(x,.78).normalize(),v.setXYZ(b,d.x,d.y,d.z);p.computeBoundingSphere();const _={geo:p,pine:e,tones:o};return bo.set(i,_),id(_),p}function $S(e,t,n,i=!1,s=.72,r=t*37+n*53){const o=Math.abs(Math.round(r))%3,a=new be(Bl(!!i,!0,o),Sr);return a.name=i?"Fir":"Broadleaf",a.position.set(t,0,n),a.rotation.y=r*2.4,a.scale.set(s,s*(.94+.13*Math.abs(Math.sin(r))),s),a.castShadow=a.receiveShadow=!0,a.userData.essential=!0,e.add(a),a}function KS(e,t,n){return[!0,!1].map(i=>{const s=e.filter((a,c)=>c%3!==0===i),r=new Oh(Bl(i,!1,0),n?H_:Sr,s.length),o=new me;return s.forEach(([a,c,l],u)=>{o.position.set(a,t(a,c),c),o.rotation.y=u*2.4;const f=l*(.91+.13*Math.sin(u*5));o.scale.set(f,l,f),o.updateMatrix(),r.setMatrixAt(u,o.matrix),r.setColorAt(u,new Bt().setRGB(.91+.18*Math.sin(u*17),.92+.08*Math.cos(u*7),.88+.13*Math.sin(u)))}),r.castShadow=r.receiveShadow=!0,r.computeBoundingSphere(),{m:r,spots:s,source:r.instanceMatrix.array.slice()}})}function co(e,t,n,i,s,r,o=!1){const a=Bl(o,!1,Math.abs(Math.round(r))%3);if(!a.userData.radius){const u=a.attributes.position;let f=0;for(let h=0;h<u.count;h++)f=Math.max(f,Math.hypot(u.getX(h),u.getZ(h)));a.userData.radius=f,a.computeBoundingBox()}const c=new be(a,Sr);c.name="Garden tree",c.position.set(t,.055,n),c.rotation.y=r*2.4+t*7+n;const l=i/a.userData.radius;c.scale.set(l,s/a.boundingBox.max.y,l),c.castShadow=c.receiveShadow=!0,c.userData.essential=!0,e.add(c)}function ta(e){if(!e.terrace&&e.type==="flat"&&e.lotD>=5&&e.lotW>=(e.roomsPerFloor?5:3))return e.roomsPerFloor?.87:e.lotW/2-.69}const Fs=new N;function je(e,t,n,i,s,r){const o=2*Math.PI*s/4,a=Math.max(r-2*s,0),c=Math.PI/4;Fs.copy(t),Fs[i]=0,Fs.normalize();const l=.5*o/(o+a),u=1-Fs.angleTo(e)/c;return Math.sign(Fs[n])===1?u*l:a/(o+a)+l+l*(1-u)}class W_ extends kn{constructor(t=1,n=1,i=1,s=2,r=.1){if(s=s*2+1,r=Math.min(t/2,n/2,i/2,r),super(1,1,1,s,s,s),s===1)return;const o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;const a=new N,c=new N,l=new N(t,n,i).divideScalar(2).subScalar(r),u=this.attributes.position.array,f=this.attributes.normal.array,h=this.attributes.uv.array,p=u.length/6,v=new N,g=.5/s;for(let m=0,d=0;m<u.length;m+=3,d+=2)switch(a.fromArray(u,m),c.copy(a),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),u[m+0]=l.x*Math.sign(a.x)+c.x*r,u[m+1]=l.y*Math.sign(a.y)+c.y*r,u[m+2]=l.z*Math.sign(a.z)+c.z*r,f[m+0]=c.x,f[m+1]=c.y,f[m+2]=c.z,Math.floor(m/p)){case 0:v.set(1,0,0),h[d+0]=je(v,c,"z","y",r,i),h[d+1]=1-je(v,c,"y","z",r,n);break;case 1:v.set(-1,0,0),h[d+0]=1-je(v,c,"z","y",r,i),h[d+1]=1-je(v,c,"y","z",r,n);break;case 2:v.set(0,1,0),h[d+0]=1-je(v,c,"x","z",r,t),h[d+1]=je(v,c,"z","x",r,i);break;case 3:v.set(0,-1,0),h[d+0]=1-je(v,c,"x","z",r,t),h[d+1]=1-je(v,c,"z","x",r,i);break;case 4:v.set(0,0,1),h[d+0]=1-je(v,c,"x","y",r,t),h[d+1]=1-je(v,c,"y","x",r,n);break;case 5:v.set(0,0,-1),h[d+0]=je(v,c,"x","y",r,t),h[d+1]=1-je(v,c,"y","x",r,n);break}}}const br=new Dl;br.moveTo(-.5,0);br.lineTo(.5,0);br.lineTo(0,1);br.closePath();const wr=new Dl;wr.moveTo(0,0);wr.lineTo(1,0);wr.lineTo(0,1);wr.closePath();const X_={wedge:new Io(wr,{depth:1,bevelEnabled:!1}).translate(0,0,-.5),gable:new Io(br,{depth:1,bevelEnabled:!1}).translate(0,0,-.5),block:new kn,soft:new W_(1,1,1,1,.19),oval:new Ul(.5,10,8),stone:new Qo(.5,0),tube:new lr(.5,.5,1,10),taper:new lr(.36,.5,1,10),ring:new Nl(.43,.066,5,16)},q_=new kl({vertexColors:!0,roughness:.74}),Ff=new Map;function on(e,t){let n=Ff.get(e);if(!n){let h=function(p,v,g,m,d,x,_,M,E=0,w=0,T=0){const b=X_[p],S=s.length/3;u.makeRotationFromEuler(new Qe(E,w,T)).scale(c.set(x,_,M)).setPosition(g,m,d),f.getNormalMatrix(u),l.setHex(v);const{position:y,normal:A}=b.attributes;for(let L=0;L<y.count;L++){c.fromBufferAttribute(y,L).applyMatrix4(u),s.push(c.x,c.y,c.z),c.fromBufferAttribute(A,L).applyNormalMatrix(f),r.push(c.x,c.y,c.z);const D=.92+.15*y.getY(L);o.push(l.r*D,l.g*D,l.b*D)}if(b.index)for(const L of b.index.array)a.push(S+L);else for(let L=0;L<y.count;L++)a.push(S+L)};const s=[],r=[],o=[],a=[],c=new N,l=new Bt,u=new te,f=new Ht;t(h),n=new ve;for(const[p,v]of[["position",s],["normal",r],["color",o]])n.setAttribute(p,new jt(v,3));n.setIndex(a),n.computeBoundingSphere(),Ff.set(e,n)}const i=new be(n,q_);return i.castShadow=i.receiveShadow=!0,i}const Xn=2367530,ue=16773852,j_=e=>e<14?0:e<18?1:e>=60?3:2,Y_=new Set(["Anu","Nila","Asha","Maya","Tara","Isha","Mira","Diya"]),Z_={clinic:15331817,factory:16741924,farm:8308814,store:16774350,company:2636134};function J_(e,t){if(t==="clinic"){e("block",4355445,0,.06,.137,.12,.31,.025),e("block",2844269,-.124,.04,.143,.087,.066,.024);for(const i of[-1,1])e("block",2110291,i*.085,.09,.16,.023,.24,.024,0,0,-i*.3);e("tube",2110291,0,-.048,.161,.075,.028,.075,Math.PI/2)}else if(t==="factory"){for(const i of[-.136,.136]){for(const s of[-1,1])e("block",15138647,s*.105,.07,i,.053,.28,.019);e("block",ue,0,-.04,i,.38,.052,.022)}e("soft",2110291,0,-.17,0,.409,.08,.29),e("block",16760614,0,-.17,.15,.09,.06,.018)}else if(t==="company"){e("block",ue,0,.065,.134,.15,.287,.018);for(const i of[-1,1])e("block",5270435,i*.076,.066,.148,.054,.29,.024,0,0,-i*.39);e("block",16729681,0,.083,.156,.052,.228,.021),e("block",ue,-.125,.025,.144,.08,.033,.02)}else{const i=t==="farm"?2381721:12656967;e("soft",i,0,-.125,0,.401,.236,.296),e("block",i,0,.04,.138,.255,.144,.022);for(const s of[-1,1])e("block",i,s*.103,.146,.132,.049,.138,.019),e("block",16762424,s*.103,.092,.155,.031,.031,.012);e("block",ue,0,-.088,.15,.185,.036,.017),t==="store"&&e("block",ue,-.05,.04,.155,.099,.052,.016)}}function QS(e,t=30,n,i){const s=new Gs,r=t>=60,o=t<14;s.scale.setScalar(o?.73:t<18?.89:.97+e%6*.015);const a=n!=null&&n.gender?n.gender==="female":n!=null&&n.name?Y_.has(n.name.split(" ")[0]):e%2===1,c=i?-1:(e+Math.floor(e/9)*2)%7,l=(e+Math.floor(e/12)*5)%6,u=a?[1,3,6,7,9,10][l]:[0,4,5,8,11,2][l],f=["factory","farm","store"].includes(i)?i:"";s.userData.uniform=i;const h=o?1:[.94,1.04,1,1.11,.97][Math.floor(e/2)%5];s.scale.x*=h*(a?.96:1.07),s.scale.z*=h;const p=[11824198,8603187,15708032,14256478,15843481][e*3%5],v=Z_[i]??[14964548,2262447,16758569,10647491,1673592,16089237,3234192,9089860,16223032][e%9],g=r?13024173:[3416873,2104612,7158825,11823413,4534056][Math.floor(e/3)%5],m=i?2176081:[2505809,4739445,3628646,7620152][e%4],d=(b,S,y,A,L)=>(b.add(S),S.position.set(y,A,L),S),x=[],_=[];for(const b of[-1,1]){const S=d(s,on("leg"+m,A=>A("soft",m,0,-.104,0,.148,.268,.157)),b*.087,.461,0),y=d(S,on("shoe"+m,A=>{A("soft",m,0,-.083,0,.136,.214,.144),A("tube",ue,0,-.148,0,.141,.043,.148),A("soft",Xn,0,-.19,.036,.154,.105,.238),A("soft",ue,0,-.23,.037,.16,.035,.243)}),0,-.213,0);x.push(y)}const M=d(s,on(["top",v,p,c,i,a].join(),b=>{if(b("tube",p,0,.207,0,.159,.18,.157),b("soft",v,0,0,0,.389,.442,.263),b("soft",ue,0,-.165,0,.392,.035,.268),b("tube",ue,0,.207,0,.237,.047,.227),a&&!i&&c!==5&&(b("taper",v,0,-.206,0,.515,.207,.384),b("tube",ue,0,-.297,0,.514,.031,.385)),i)J_(b,i);else if(c===6)b("block",Xn,0,.018,.14,.036,.42,.018,0,0,-.64),b("soft",9193771,-.12,-.125,.152,.186,.14,.073),b("block",14061893,-.12,-.099,.191,.171,.061,.015),b("block",ue,-.12,-.126,.204,.024,.032,.011);else if(c===5){b("soft",3428982,0,-.108,0,.398,.229,.279),b("block",3428982,0,.045,.136,.218,.122,.018);for(const S of[-1,1])b("block",3428982,.087*S,.143,.131,.043,.153,.018),b("block",16760913,.087*S,.08,.144,.023,.024,.012);b("block",5601431,0,.015,.152,.117,.08,.013)}else if(c===4){b("block",ue,0,0,.134,.016,.354,.015);for(const S of[-1,1])b("block",Xn,S*.105,-.092,.132,.02,.09,.019,0,0,S*.65);b("block",ue,-.09,.074,.133,.076,.074,.018),b("block",v,-.09,.074,.147,.039,.039,.015)}else if(c===3){b("tube",16098346,0,.18,0,.347,.1,.315),b("soft",16098346,.09,.054,.142,.086,.245,.047,0,0,.14);for(let S=0;S<3;S++)b("block",Xn,-.035,.085-S*.096,.135,.023,.024,.018)}else if(c===0){b("oval",v,0,.15,-.109,.402,.224,.242);for(const S of[-1,1])b("block",ue,S*.061,.107,.132,.014,.123,.012);b("soft",3160391,0,-.066,.134,.165,.074,.015)}else if(c===1)b("block",ue,0,.008,.133,.018,.36,.015),b("soft",2635857,.095,.056,.131,.083,.09,.018);else for(const S of[-.035,.036,.107])b("block",ue,0,S,.131,.365,.022,.012)}),0,.648,0),E=d(s,on(["head",p,g,u,f,r,o,t>=18,i==="company",[2,8,10,11].includes(u)?v:0].join(),b=>{b("oval",p,0,0,0,.425,.462,.415);for(const S of[-1,1])b("oval",p,S*.204,-.018,0,.079,.107,.079),b("oval",g,S*.079,.044,.187,.068,.019,.022,0,-S*.25,S*.08);b("oval",p,0,-.043,.205,.053,.053,.042);for(const S of[-1,1])b("oval",8601404,S*.019,-.091,.187,.048,.015,.014,0,-S*.12,S*.22);if(b("oval",g,0,.093,-.049,.46,.333,.426),b("oval",g,0,.027,-.116,.413,.355,.241),a){for(const S of[-1,1])b("oval",g,S*.195,-.054,-.046,.107,.37,.248);b("oval",g,0,-.111,-.162,.429,.414,.202),f&&b("oval",g,0,-.077,-.288,.18,.398,.18,.5)}if(f==="factory")b("oval",16761876,0,.156,-.018,.547,.4,.524),b("tube",16756736,0,.123,.027,.594,.059,.632),b("soft",16768838,0,.286,0,.113,.162,.418);else if(f==="farm")b("tube",16764261,0,.128,0,.802,.046,.755),b("taper",16760141,0,.242,0,.55,.223,.533),b("tube",9650994,0,.19,0,.535,.069,.52);else if(f==="store")b("oval",14098759,0,.167,-.027,.522,.295,.508),b("oval",15213385,0,.106,.204,.469,.048,.315),b("oval",ue,0,.205,.218,.111,.098,.035);else if(u===8&&!i)b("oval",v,0,.16,-.028,.49,.337,.454),b("tube",v,0,.143,-.019,.496,.086,.463),b("oval",ue,0,.342,-.035,.112,.112,.112);else if(u===9){for(const S of[-1,1])b("oval",g,S*.202,.148,-.09,.225,.218,.213);b("oval",g,0,.129,.105,.396,.17,.174)}else if(u===10&&!i){b("oval",g,0,.229,-.147,.267,.255,.246);for(const S of[-1,1])b("oval",v,S*.084,.262,.01,.174,.126,.096,0,0,S*.32);b("oval",ue,0,.253,.035,.08,.08,.077)}else if(u===11&&!i){b("ring",Xn,0,.049,-.032,.514,.509,.6);for(const S of[-1,1])b("oval",Xn,S*.218,.003,0,.116,.191,.174),b("oval",v,S*.259,.003,0,.074,.154,.132);b("oval",g,.038,.145,.094,.339,.17,.19,0,0,-.33)}else if(u===2&&!i)b("oval",v,0,.147,-.016,.485,.267,.479),b("oval",v,0,.114,.181,.414,.042,.275),b("oval",ue,0,.21,.181,.082,.074,.046);else if(u===0||u===5){for(let S=0;S<10;S++)b("oval",g,.167*Math.sin(.628*S),.156+.026*Math.cos(S*3),.145*Math.cos(.628*S),.193,.196,.18);b("oval",g,0,.225,0,.315,.214,.34)}else b("oval",g,-.058,.148,.122,.307,.143,.151,0,.18,.29),b("oval",g,.135,.127,.093,.154,.193,.155,0,0,.65);if(!f&&u===6&&b("oval",g,0,.007,-.239,.182,.353,.157,.38),!f&&(u===1||u===6)&&b("oval",g,0,.227,-.153,.251,.236,.247),!f&&(u===3||u===7))for(const S of[-1,1])b("oval",g,S*.181,-.054,-.078,.112,.403,.23);if(!o&&(u===4||r))for(const S of[-1,1])b("ring",3222841,S*.081,-.004,.203,.148,.125,.13,0,S*.27);if(!o&&(u===4||r)&&b("block",Xn,0,.002,.215,.04,.013,.012),t>=18&&!a&&[0,4,5].includes(u)){b("oval",g,0,-.163,.091,.321,.155,.196);for(const S of[-1,1])b("oval",g,S*.056,-.069,.2,.128,.048,.036,0,S*.24,-S*.21)}}),0,1.085,0);o&&E.scale.setScalar(1.09);const w=d(E,on("eyes",b=>{for(const S of[-1,1])b("oval",Xn,S*.08,0,-.014,.039,.053,.032),b("oval",16777215,S*.08-.006,.01,0,.011,.013,.011)}),0,-.006,.209),T=d(s,on("pack",b=>{b("soft",11821370,0,0,0,.34,.398,.177),b("soft",16231236,0,-.077,-.085,.284,.155,.078);for(const S of[-1,1])b("soft",6702902,S*.141,.174,.09,.046,.108,.266)}),0,.656,-.186);for(const b of[-1,1]){const S=d(s,on("sleeve"+(c===4?ue:v),A=>{A("soft",c===4?ue:v,0,-.072,0,.147,.229,.168),A("tube",ue,0,-.158,0,.147,.042,.154)}),b*.227,.803,0),y=d(S,on("hand"+p,A=>{A("tube",p,0,-.077,0,.107,.197,.115),A("oval",p,0,-.182,.012,.128,.133,.133)}),0,-.175,0);_.push(y)}return Object.assign(s.userData,{eyes:w,knees:x,elbows:_,pack:T,top:M,head:E,ageBand:j_(t)}),s}function Hl(e){const t=e.lotW,n=e.lotD,i=e.type==="factory",s=e.type==="flat"&&!e.roomsPerFloor,r=Math.floor(Math.abs(Math.sin(e.x*12.9898+e.z*78.233)*43758.5453))%4,o=s&&t>=5,a=o?1.55:0,c=s?o?.82:2.05:i?2.35:2,l=t-a-(s?.44:.32),u=Math.min(n-c-.22,s?3.45+r*.17:5),f=-a/2,h=n/2-c-u/2,p=s?"Detached garden":i?"Loading yard":e.roomsPerFloor?"Apartment court":"Office plaza",v=Math.min(1,.57+l/12),g=s?f-l*.16:i?0:-.4,m=ta(e)??(i?0:.87);return{w:t,d:n,house:s,factory:i,variant:r,side:o,front:c,span:l,depth:u,x:f,z:h,name:p,scaleY:v,path:g,drive:m}}function tb(e){const t=Hl(e),{name:n,w:i,d:s,house:r,factory:o,variant:a,side:c,front:l,span:u,depth:f,x:h,z:p,drive:v,path:g}=t,m=on([n,i,s,a].join(":"),x=>{const _=(...b)=>x("block",...b);_(r?[8095816,7372867,9475667,8489550][a]:6712174,0,r?-.5:-.46,0,i,1,s);const w=(b,S,y)=>{_(r?12368043:6712174,b,.055,S,1.07,.04,1.88);for(const L of[-1,1])if(_(16116692,b+L*.52,.08,S,.027,.014,1.82),y)for(const D of[-1,1])_(2238512,b+L*.34,.22,S+D*.48,.1,.27,.28);if(!y)return;const A=[8861745,14275782,4217198,7831169][a];x("soft",A,b,.34,S,.74,.34,1.57),x("soft",3163733,b,.55,S-.06,.68,.32,.92),_(A,b,.714,S-.06,.6,.04,.63);for(const L of[-1,1])_(16772545,b+L*.235,.36,S+.79,.16,.08,.025)},T=s/2;if(r){Bp(_,h,p,u+.18,f+.16,.063),_(12368043,v,.052,T-1,1.21,.035,2),w(v,T-1,!1);const b=Math.ceil((l+.28)/.44),S=(l+.28)/b;for(let y=0;y<b;y++)_(y%2?12368043:13025715,g,.057,T-(y+.5)*S,.44,.047,S-.014);if(Op(_,i,s,g,v,a),p-f/2+T>1.35){const y=p-f/2;if(a===2&&i>=5&&y+T>=1.85){_(13682612,.42,.07,y-.92,2.4,.09,1.38),_(4288371,.42,.12,y-.92,2.17,.02,1.16),_(6723996,.42,.133,y-.92,1.97,.012,1.04);for(const A of[0,1,2])_(9024430,-.48+A*.11,.145,y-.92,.09,.012,.89)}else{if(a===0&&i>=5){for(const A of[-.68,.68])for(const L of[-1.11,-.14])_(7821374,.35+A,.62,y+L,.065,1.16,.065);for(const A of[-1.11,-.14])_(7821374,.35,1.2,y+A,1.56,.075,.075);for(let A=-4;A<=4;A++)_(11307103,.35+A*.18,1.27,y-.62,.092,.068,1.22)}_(11770750,.35,.09,p-f/2-.58,1.25,.1,1.1),x("tube",15258796,.35,.45,p-f/2-.58,.58,.09,.58),x("tube",5393992,.35,.28,p-f/2-.58,.07,.35,.07)}}}else if(o){for(const b of[-1,1]){_(14990679,b*.74,.06,T-1.1,.05,.03,2.2);const S=b*(i/2-.65);_(b===1?[9649961,11698497,2511454,9061173][a]:3628658,S,.53,T-1.15,.93,.96,1.92);for(let y=-3;y<=3;y++)_(5065543,S+y*.115,.54,T-.18,.025,.86,.03)}_(4343627,0,.8,T-l-.05,1.3,1.56,.38);for(let b=0;b<9;b++)_(10659999,0,.19+b*.15,T-l+.15,1.18,.12,.05)}else{_(12368043,-.4,.065,T-1,1.35,.06,2);for(const b of[-1,1]){const S=b*(i/2-.62);if(a===1||a===2&&b===1){_(11972772,S,.09,T-1,1.12,.1,1.96);for(const y of[-1,1])_(6909030,S,.24,T-1+y*.67,.87,.26,.44),_(5862468,S,.46,T-1+y*.67,.79,.24,.4);_(8411198,S,.28,T-1,.44,.26,.84)}else _(7374674,S,.09,T-1,1.12,.1,1.96)}w(v,T-1,!1),i>=7&&w(-1.72,T-1,a===1)}}),d=s/2;if(r)c?co(m,v,d-2.97,.63,2.15+a*.1,a):co(m,-i/2+.45,d-.79,.41,1.52,a),p-f/2+d>1.35&&co(m,-i/2+.75,-d+.83,.68,2.33,a);else if(!o)for(const x of[-1,1])a!==1&&!(a===2&&x===1)&&co(m,x*(i/2-.62),d-1,.52,1.94,a,a===3);return m.name=n,{yard:m,...t}}function $_(e,t,n){const i=Math.min(t,5.8+(e.style||0)%3*.45),s=Math.min(n,5.4+(e.style||0)%4*.38);return{span:i,depth:s,z:(n-s)/2}}function K_(e,t){const n=Math.min(.31,t*.16),i=t/2-n,s=Math.min(1.12,t*.2),r=-t/2+s,o=i-r;return{setback:n,front:i,rear:s,back:r,length:o,main:Math.min(1.72,o),span:e*.86}}function Q_(e){const{w:t,d:n}=Me(e);if(e.terrace&&!e.roomsPerFloor){const u=Math.min(4.8,n);return[[0,n/2-u*.538,t*.98,u*.8],[-1.47*t/5,n/2-u*.072,1.14*t/5,u*.144]]}const i=e.lotD>=5&&e.lotW>=(e.roomsPerFloor?5:3)?Hl(e):null;if(e.roomsPerFloor)return[i?[i.x,i.z,i.span,i.depth]:[0,0,t,n]];if(t<2){const{front:u,back:f,length:h,main:p,span:v}=K_(t,n),g=[[0,u-p/2,v+.04,p+.035]];return h>p&&g.push([0,f+(h-p)/2,.79*t,h-p]),g}const{x:s=0,z:r,span:o,depth:a}=i||$_(e,t,n),c=(u,f,h,p)=>[s+u*o/5,r+f*a/5,h*o/5,p*a/5];if(e.style>=2&&e.style<=6){const u=[c(0,-.2,3.94,3.56),c(-.82,2.013,.92,.894)];return e.style===3||e.style===6?u.push(c(1,1.65,1.7,.45)):e.style===5&&u.push(c(0,1.94,3.85,.86)),u}const l=[c(0,0,3.76,3.78),c(-.89,2.14,.81,.6)];return e.style===1&&l.push(c(1.15,1.98,1.35,.42)),l}const No=36,is=Array.from({length:121},(e,t)=>{const n=t<54?t%9:t<66?(t-54)%2?9:-1:(t-66)%11-1,i=t<54?Math.floor(t/9):t<66?Math.floor((t-54)/2):6+Math.floor((t-66)/11),s=(n-4)*No,r=(i-1)*No,o=Math.max(0,Math.abs(n-4)-1)+Math.max(0,i-2);return{id:t,x:s,z:r,name:String.fromCharCode(n===-1?75:65+n)+(i+1),starter:o===0,price:o?750+500*o+(i===0?250:0):0}});function tM(e){if(!Array.isArray(e.tiles)){const t=e.radius>54?e.radius:0;e.tiles=is.filter(n=>n.starter||t&&Math.hypot(Math.max(0,Math.abs(n.x)-18),Math.max(0,Math.abs(n.z)-18))<t).map(n=>n.id),t&&(e.legacyRadius=t)}for(const t of e.objects)t.highway&&t.north&&(t.len=432)}function ea(e,t){const n=Math.floor((e+162)/No),i=Math.floor((t+54)/No);return n<-1||n>9||i<0||i>10?null:i>=6?is[67+n+(i-6)*11]:n===-1||n===9?is[54+2*i+ +(n===9)]:is[i*9+n]}function eM(e,t,n){const i=ea(t,n);return i?e.tiles.includes(i.id):!!e.legacyRadius&&Math.hypot(t,n)<=e.legacyRadius}const sd=e=>e.landGrants??2;function nM(e,t){const n=[...new Set(t)].map(r=>Number.isInteger(r)&&is[r]);if(n.some(r=>!r||e.tiles.includes(r.id)))return null;const i=Math.min(sd(e),n.length),s=n.sort((r,o)=>o.price-r.price).slice(i).reduce((r,o)=>r+o.price,0);return{order:n,grants:i,total:s}}function eb(e,t){const n=nM(e,t);return!(n!=null&&n.order.length)||n.total&&n.total>e.money?!1:(e.money-=n.total,e.economy&&(e.economy.capital+=n.total),e.landGrants=sd(e)-n.grants,e.tiles.push(...n.order.map(i=>i.id)),!0)}function nb(e){const t=[];for(const n of is)if(e.tiles.includes(n.id))for(const[i,s]of[[0,1],[0,-1],[1,0],[-1,0]]){const r=ea(n.x+36*i,n.z+36*s);if(!(r&&e.tiles.includes(r.id)))for(let o=-18;o<18;o++)for(const a of[o,o+1])t.push([n.x+18*i+a*s,n.z+18*s+a*i])}return t}const rd={Stone:[9605771,11775648,10855321,8948097],Brick:[10244152,12216647,13074521,10509380],Concrete:[13223868,13881798,12763575,13290176],Sandstone:[14134902,14861459,13279080,14662535],Slate:[5138040,6453897,5335415,7439505],Ivory:[15590862,16183257,15130315,15854554],Sage:[8557957,10135957,7768698,9412488],Rose:[11826800,12946043,11563880,14000276],Charcoal:[3685184,4474698,3159096,4080198]},iM=10;function Ei(e,t){const n=Math.cos(e.a),i=Math.sin(e.a);return[(t.x-e.x)*n-(t.z-e.z)*i,(t.x-e.x)*i+(t.z-e.z)*n]}function Kn(e,t,n){const i=Math.cos(e.a),s=Math.sin(e.a);return{x:e.x+t*i+n*s,z:e.z-t*s+n*i,a:e.a}}function sM(e,t){return e.find(n=>{const i=Ei(n,t);return i.every(s=>Math.abs(s)<=.50001)&&ko(n).some(s=>s.every((r,o)=>qc(r,s[(o+1)%s.length],i)>=-1e-7))})}function ib(e,t,n){let i={x:t.x,z:t.z,a:n},s=1/0;for(const r of e.pavers||[]){const[o,a]=Ei(r,t),c=Math.hypot(o,a);c<s&&c<1.95&&(i=Kn(r,Math.round(o),Math.round(a)),s=c)}if(s<1/0)return i;for(const r of e.objects){if(r.type!=="road"||r.highway)continue;const[o,a]=Ei(r,t),c=Me(r).d/2+.5,l=Math.abs(Math.abs(a)-c);Math.abs(o)>r.len/2||l>.85||l>=s||(s=l,i=Kn(r,Math.floor(o+r.len/2)+.5-r.len/2,a<0?-c:c))}return i}function sb(e,t){const[n,i]=Ei(e,t).map(Math.round);if((Math.abs(n)+1)*(Math.abs(i)+1)>256)return[];const s=[];for(let r=0;r<=Math.abs(n);r++)for(let o=0;o<=Math.abs(i);o++)s.push(Kn(e,r*Math.sign(n),o*Math.sign(i)));return s}const ss=(e,t,n,i)=>[[e-n/2,t-i/2],[e+n/2,t-i/2],[e+n/2,t+i/2],[e-n/2,t+i/2]],od=ss(0,0,1,1),qc=([e,t],[n,i],[s,r])=>(n-e)*(r-t)-(i-t)*(s-e),jc=e=>e.reduce((t,[n,i],s)=>{const[r,o]=e[(s+1)%e.length];return t+(n*o-i*r)/2},0),ko=e=>e.cuts||[od],zo=e=>ko(e).reduce((t,n)=>t+jc(n),0),rb=e=>Math.ceil(e.reduce((t,n)=>t+zo(n),0)*iM-1e-7)||0;function Yc(e,t,n,i=1){const s=[];let r=e.at(-1);for(const o of e){const a=i*qc(t,n,r),c=i*qc(t,n,o);if(a>=0!=c>=0){const l=a/(a-c);s.push([r[0]+l*(o[0]-r[0]),r[1]+l*(o[1]-r[1])])}c>=0&&s.push(o),r=o}return s}function rM(e,t){const n=[];let i=e;for(let s=0;s<t.length;s++){const r=t[s],o=t[(s+1)%t.length];if(Math.hypot(r[0]-o[0],r[1]-o[1])<1e-9)continue;const a=Yc(i,r,o,-1);if(jc(a)>1e-8&&n.push(a),i=Yc(i,r,o),jc(i)<1e-8)return[e]}return n}function oM(e){const{w:t,d:n}=Me(e);if(e.type==="store")return ss(0,-.38*n/3.9,4.67*t/5,2.82*n/3.9);if(["company","factory"].includes(e.type)&&e.lotW>=5&&e.lotD>=5){const{x:i,z:s,span:r,depth:o}=Hl(e);return ss(i,s,r,o)}return ss(0,0,t,n)}function ad(e,t,n=[]){for(const[a,c]of od){const l=Kn(t,a,c);if(!ea(l.x,l.z)||Ti(l.x,l.z)<.6)return null}if(n.some(a=>a.some(c=>c.lift<1&&Math.hypot(c.x-t.x,c.z-t.z)<1.15)))return null;let i=ko(t);function s(a,c){const l=c.map(([u,f])=>Ei(t,Kn(a,u,f)));i=i.flatMap(u=>rM(u,l))}for(const a of e.objects){if(["tree","lamp","bench","bin","fence"].includes(a.type))continue;const{w:c,d:l}=Me(a);if(!(Math.hypot(a.x-t.x,a.z-t.z)>Math.hypot(c,l)/2+.71)){if(a.type==="flat")for(const u of Q_(a))s(a,ss(...u));else s(a,oM(a));if(!i.length)return null}}for(const a of e.pavers||[])if(!(Math.abs(a.x-t.x)>1.415||Math.abs(a.z-t.z)>1.415)){for(const c of ko(a))s(a,c);if(!i.length)return null}const r={...t,cuts:i},o=zo(r);return o<.002?null:o>.9999999?t:r}function ob(e,t,n=[]){const i=ad(e,t,n);return!!i&&zo(i)>=zo(t)-1e-7}function ab(e){const t=new kn,n=new Do,i=new me,s=new Bt,r=new Do({vertexColors:!0,side:an});let o,a;const c=new Map,l=new Map,u=(p,v)=>Math.floor(p/2)+","+Math.floor(v/2);function f(p){const v=[];for(let g=-2;g<=2;g+=2)for(let m=-2;m<=2;m+=2){const d=c.get(u(p.x+g,p.z+m));d&&v.push(...d)}return v}h.tileAt=p=>l.get(sM(f(p),p));function h(p,v=[],g=!1){const m={objects:p.objects.filter(S=>S.type==="flat")};c.clear(),l.clear();const d=new Set(v),x=new Set,_=[];for(const S of p.pavers||[]){const y=ad(m,S);y&&(_.push(y),l.set(y,S),g&&d.has(S)&&x.add(y))}if(!g)for(const S of v)_.push(S),x.add(S);if(o&&(e.remove(o),o.dispose(),o=null),a&&(e.remove(a),a.geometry.dispose(),a=null),!_.length)return;const M=[],E=[];o=new Oh(t,n,_.length*11),o.name="Paving tiles",o.receiveShadow=!0,e.add(o);const w=p.objects.filter(S=>["flat","store","company","factory"].includes(S.type)),T=new Map;for(const S of _){const y=u(S.x,S.z);c.has(y)||c.set(y,[]),c.get(y).push(S)}for(const S of _){let y=ec(S.x,S.z)+.095;const A=aM(w,S);if(A){const{w:L,d:D}=Me(A);for(const k of[-L/2,L/2,0])for(const I of[-D/2,D/2,0]){const H=Kn(A,k,I);y=Math.max(y,ec(H.x,H.z)+.078)}}T.set(S,y)}let b=0;for(const S of _){let D=function(et){if(!A.length)return y;const Y=et.x+":"+et.z;if(L.has(Y))return L.get(Y);let at=y,ct=.48;for(const G of A){const[K,ht]=Ei(G,et),st=Math.hypot(Math.max(0,Math.abs(K)-.5),Math.max(0,Math.abs(ht)-.5));st<ct&&(ct=st,at=Mo.lerp(T.get(G),y,st/.48))}return L.set(Y,at),at};const y=T.get(S),A=S.cuts?f(S).filter(et=>!et.cuts&&Math.abs(et.x-S.x)<1.42&&Math.abs(et.z-S.z)<1.42):[],L=new Map,k=(et,Y,at,ct,G,K)=>{if(S.cuts){const st=ss(et,Y,at,ct);s.setHex(K);const mt=G<0?0:.0305,_t=([Ut,Rt],J=mt)=>{const rt=Kn(S,Ut,Rt);M.push(rt.x,D(rt)+J,rt.z),E.push(s.r,s.g,s.b)};for(const Ut of S.cuts){let Rt=Ut;for(let J=0;J<4;J++)Rt=Yc(Rt,st[J],st[(J+1)%4]);for(let J=2;J<Rt.length;J++)_t(Rt[0]),_t(Rt[J]),_t(Rt[J-1]);for(let J=0;J<Rt.length;J++){const rt=Rt[J],U=Rt[(J+1)%Rt.length],Et=G<0?-.21:0;_t(rt),_t(U),_t(rt,Et),_t(U),_t(U,Et),_t(rt,Et)}}return}const ht=Kn(S,et,Y);i.position.set(ht.x,y+G,ht.z),i.rotation.y=S.a,i.scale.set(at,G<0?.21:.035,ct),i.updateMatrix(),o.setMatrixAt(b,i.matrix),o.setColorAt(b++,s.setHex(K))},I=x.has(S),H=rd[S.finish];k(0,0,1,1,-.105,I?g?14890546:1302448:5789779);const F=["Brick","Rose"].includes(S.finish)?4:["Stone","Sandstone","Slate","Sage"].includes(S.finish)?2:1,j=I?.12:.034;for(let et=0;et<F;et++){const Y=F===1?[0,1]:F===4&&et%2?[0,.25,.75,1]:[0,.5,1];for(let at=1;at<Y.length;at++){const ct=Math.abs(Math.floor(S.x*17+S.z*31+et*3+at))%4;k((Y[at-1]+Y[at]-1)/2,(et+.5)/F-.5,Y[at]-Y[at-1]-j,1/F-j,.013,I&&g?13390916:H[ct])}}}if(o.count=b,M.length){const S=new ve;S.setAttribute("position",new jt(M,3)),S.setAttribute("color",new jt(E,3)),S.computeVertexNormals(),a=new be(S,r),a.name="Cut paving",a.receiveShadow=!0,e.add(a)}}return h.pick=p=>{var v;return(v=p.intersectObjects([o,a].filter(Boolean),!1)[0])==null?void 0:v.point},h}function aM(e,t){return e.find(n=>{const[i,s]=Ei(n,t),{w:r,d:o}=Me(n);return Math.abs(i)<=r/2+.5&&Math.abs(s)<=o/2+.5})}const dr=30,cb=240,cd=["Spring","Summer","Autumn","Winter"],Pi=e=>Math.floor((e-1)/dr)%4,Ne=e=>e==="Rain"||e==="Snow",lb={Clear:"☀",Cloudy:"☁",Rain:"☂",Snow:"❄",Fog:"≋"};function Ws(e){const t=Math.sin((e+39)*73.19)*43878.31;return t-Math.floor(t)}const Yi=new Map;function cM(e){var s,r;const t=e-(e-1)%dr,n=Pi(e);if(!Yi.has(t)){const o=new Map,a=[3,5,3][n],c=[4,6,3][n];let l=t+1+Math.floor(Ws(t*37)*a);for(;l<t+dr-1;){const u=Math.floor(Ws(l*37+1)*24),f=1+Math.floor(Ws(l*37+2)**2*6);o.set(l,[u,u+f]),l+=a+Math.floor(Ws(l*37+3)*c)}Yi.size>=4&&Yi.delete(Yi.keys().next().value),Yi.set(t,o)}const i=Yi.get(t);return i.get(e)??((s=i.get(e-1))==null?void 0:s.map(o=>o-24))??((r=i.get(e+1))==null?void 0:r.map(o=>o+24))}function Fo(e,t){const n=Pi(e),i=(e-1)*4+Math.floor(t/6),s=Ws(i);if(e===1)return"Clear";if(n===3)return e%dr===1&&t<12?"Snow":t<12&&s<.09?"Fog":s<.44?"Snow":s<.73?"Cloudy":"Clear";const r=cM(e);if(r){const[o,a]=r;if(t>=o&&t<a)return"Rain";if(t>=o-2&&t<a+2)return"Cloudy"}return t<12&&s<.075?"Fog":s<[.32,.19,.42][n]?"Cloudy":"Clear"}function ub(e,t,n=Fo(e,t)){const i=[];for(let s=1;s<=24;s++){const r=Math.floor(t)+s,o=r>=24,a=Fo(e+Number(o),r%24);a!==n&&(i.push({hour:r%24,tomorrow:o,weather:a}),n=a)}return i}function fb(e,t,n=Fo(e,t)){const i=Pi(e),s=cd[i],r=12+2.3*Math.sin((e-1)*Math.PI/(2*dr)),o=12-r/2,a=12+r/2,c=Math.PI*(t-o)/r,l=Math.sin(c),u=Math.min(1,Math.max(0,.5+l*1.55)),f=Math.max(0,1-Math.abs(l-.07)*2.9),h=t<o-1||t>a+1?"Night":t<10?"Morning":t>a-2?"Evening":"Day",p=Math.round([14,27,13,-4][i]+5*Math.cos((t-14)*Math.PI/12)-(Ne(n)?3:0));return{season:s,sunrise:o,sunset:a,angle:c,light:u,warm:f,phase:h,temperature:p}}const rs=e=>30*(e.level||1),_i=e=>{var t;return(((t=e.memorials)==null?void 0:t.length)||0)+(e.localPlots||0)},Of=e=>e.wall?120*(e.level||1):0,Zc=e=>{var t;return(((t=e.wallNames)==null?void 0:t.length)||0)+(e.wallLocals||0)},lM=e=>{var t,n;return(((t=e.pickups)==null?void 0:t.length)||0)+(((n=e.funeralQueue)==null?void 0:n.length)||0)+(e.localQueue||0)},uM=(e,t)=>{var n,i,s;return!!((n=e.pickups)!=null&&n.some(r=>r.home===t.id)||t.type==="bin"&&(t.waste||(i=e.trips)!=null&&i.some(r=>{var o;return r.to===t.id||((o=r.cargo)==null?void 0:o[t.id])}))||t.stored||_i(t)||Zc(t)||(s=e.trips)!=null&&s.some(r=>r.base===t.id||r.transfer===t.id))};function Jc(e,t,n){var i;if((t.memorials??(t.memorials=[])).push({name:n.name,day:n.day}),(i=n.kin)!=null&&i.length){const s=new Set(n.kin);for(const r of e.objects)for(const o of r.units||[])for(const a of o.family||[])s.has(a.id)&&(a.memorial=t.id)}}function ld(e){var n;const t=e.funeralQueue||[];for(const i of e.objects){if(i.type!=="graveyard"||!i.cond)continue;const s=Of(i)-Zc(i);if(s>0&&(_i(i)>=rs(i)||lM(e)>rs(i)-_i(i))){const u=(i.memorials||[]).splice(0,s);u.length&&(i.wallNames??(i.wallNames=[])).push(...u);const f=Math.min(s-u.length,i.localPlots||0);f&&(i.wallLocals=(i.wallLocals||0)+f,i.localPlots-=f)}const r=Math.max(0,rs(i)-_i(i)-+!!((n=e.trips)!=null&&n.some(u=>u.kind==="hearse"&&u.base===i.id))),o=Math.min(Of(i)-Zc(i),Math.max(0,t.length+(e.localQueue||0)-r)),a=Math.min(o,e.localQueue||0);a>0&&(i.wallLocals=(i.wallLocals||0)+a,e.localQueue-=a);for(let u=a;u<o&&t.length;u++){const f=t.shift();Jc(e,i,f),(i.wallNames??(i.wallNames=[])).push(i.memorials.pop())}let c=r;for(;t.length&&c>0;)Jc(e,i,t.shift()),c--;const l=Math.min(c,e.localQueue||0);l>0&&(i.localPlots=(i.localPlots||0)+l,e.localQueue-=l)}}function ud(e,t,n,i){var a,c,l,u;const s=e.incident,r={firehouse:"House fire",pump:"Flood",shelter:"Earthquake"}[s==null?void 0:s.service];if(r&&!s.epicenter&&s.target===t.id&&!s.safe&&!s.fatality&&i()<.08)return s.fatality=!0,r;const o=!t.clinic&&(((c=(a=t.supplies)==null?void 0:a.water)==null?void 0:c.received)<((u=(l=t.supplies)==null?void 0:l.water)==null?void 0:u.need)||(n==null?void 0:n.health)<55);if(o&&e.weather==="Snow"&&i()<.003)return"Winter cold";if(o&&Pi(e.day)===1&&e.weather==="Clear"&&i()<.002)return"Summer heat";if((n==null?void 0:n.health)<=35&&!t.clinic&&i()<.001)return"Illness"}function Vl(e,t,n,i,s){var a;const r=e.nextDeath=(e.nextDeath||0)+1,o={id:r,name:(i==null?void 0:i.name)||"Resident "+r,age:i==null?void 0:i.age,day:e.day,season:cd[Pi(e.day)],weather:e.weather,cause:s,home:t.id,x:t.x,z:t.z,room:t.units.indexOf(n)+1,local:!i,kin:(a=n.family)==null?void 0:a.filter(c=>c!==i).map(c=>c.id)};return e.peak>=7500||e.objects.some(c=>c.type==="graveyard")?(e.pickups??(e.pickups=[])).push(o):fd(e,o),o}function fd(e,t,n){delete t.kin,t.site=n==null?void 0:n.id,t.completed=e.day;const i=e.deathLog??(e.deathLog=[]);i.unshift(t),i.length>100&&(i.length=100)}function fM(e,t,n){var c;if(!((c=e.pickups)!=null&&c.length))return;const i=new Set,s=new Set;for(const l of e.trips||[])l.kind==="hearse"&&!l.done&&(i.add(l.base),s.add(l.caseId));const r=e.objects.filter(l=>l.type==="graveyard"&&l.cond&&_i(l)<rs(l)&&!i.has(l.id));if(!r.length)return;const o=new Map(e.objects.filter(l=>l.units).map(l=>[l.id,l])),a=new Set;for(const l of e.pickups){if(s.has(l.id)||a.has(l.home))continue;const u=o.get(l.home);if(!u)continue;let f,h=1/0;for(const g of r){if(i.has(g.id))continue;const m=t(g,u);if(!m)continue;let d=0;for(let x=1;x<m.length;x++)d+=Math.hypot(m[x].x-m[x-1].x,m[x].z-m[x-1].z);d<h&&(h=d,f={grave:g,path:m})}if(!f){a.add(l.home);continue}const{grave:p,path:v}=f;if(n(p,u,v).caseId=l.id,i.add(p.id),r.every(g=>i.has(g.id)))break}}function hM(e,t,n){var r;const i=((r=e.pickups)==null?void 0:r.findIndex(o=>o.id===t.caseId))??-1;if(i<0||!n.cond||_i(n)>=rs(n))return!1;const[s]=e.pickups.splice(i,1);return s.local?n.localPlots=(n.localPlots||0)+1:Jc(e,n,s),fd(e,s,n),!0}const dM=96,pr=e=>!!(e.occupied||e.locals),Oe=e=>{var t;return e.occupied?((t=e.family)==null?void 0:t.length)||1:e.locals||0},hd=e=>e.roomsPerFloor?e.floors>=10?30:e.level>=3?20:e.level===2?10:5:e.floors>1?4:5,pM=e=>e.units.reduce((t,n)=>t+Math.max(hd(e),Oe(n)),0);function Gl(e){let t=0,n=0,i=0,s=0,r=0,o=0;for(const h of e.objects)if(h.units){h.abandoned||(n+=pM(h));for(const p of h.units)if(t+=Oe(p),p.occupied){i+=Oe(p);for(const v of p.family||[])v.age>=18&&!v.job&&s++}else o+=p.locals||0}let c=Math.round(o*.62);for(const h of e.objects){if(!h.jobs&&!h.localStaff)continue;const p=h.cond&&h.connected&&!h.abandoned&&!h.manual?Math.max(0,(h.jobs||0)-(h.staff||0)):0;h.localStaff=Math.min(c,p),c-=h.localStaff,r+=(h.staff||0)+h.localStaff}const l=Math.min(s,e.namedCommuters||0),u=l+Math.min(c,Math.max(0,(e.commuters||0)-l));r+=u;const f=s+c-u;return e.census={population:t,capacity:n,named:i,locals:o,idleLocals:c,employed:r,seeking:f,unemployment:Math.round(100*f/Math.max(1,f+r))}}function fn(e,t,n=1){var r,o;const i=e.demographics??(e.demographics=[]);for(((r=i.at(-1))==null?void 0:r.day)!==e.day&&i.push({day:e.day});((o=i[0])==null?void 0:o.day)<=e.day-7;)i.shift();const s=i.at(-1);s[t]=(s[t]||0)+n}function hb(e){const t={arrivals:0,departures:0,births:0,deaths:0};for(const n of e.demographics||[])if(n.day>e.day-7)for(const i in t)t[i]+=n[i]||0;return t.net=t.arrivals+t.births-t.departures-t.deaths,t}function mM(e,t=Math.random){const n=Gl(e);let i=Math.max(16,Math.ceil(n.population*.12));const s=n.population/Math.max(1,n.capacity),r=n.population<40?1:Math.max(.27,1-n.unemployment/125);e.housingPremium=Math.max(0,Math.round((s-.85)*100));for(const o of e.objects){if(!o.units||o.abandoned)continue;const a=hd(o),c=o.satisfaction??e.satisfaction??65,l=!o.noiseConflict&&o.connected&&c>=40&&o.cond>0,u=o.units.reduce((h,p)=>h+(!p.occupied&&!p.expected&&!p.unlisted&&e.day>=(p.listAfter||0)?Math.max(0,a-(p.locals||0)):0),0);let f=Math.ceil(u*.2);for(const h of o.units){if(h.occupied||h.expected||h.unlisted||e.day<(h.listAfter||0))continue;const p=(450+200*h.quality+c*5)*(1+e.housingPremium/100),v=Math.exp(Math.min(.4,4*(1-h.rent/p)));if(h.locals){const m=ud(e,o,null,t);if((m||t()<35e-5*h.locals)&&(h.locals--,fn(e,"deaths"),Vl(e,o,h,null,m||"Natural causes")),h.locals&&(!l||h.rent>p*1.4)&&t()<.2){const d=Math.min(h.locals,1+Math.floor(t()*4));h.locals-=d,fn(e,"departures",d);continue}l&&h.locals>=2&&h.locals<a&&t()<6e-4*h.locals&&(h.locals++,fn(e,"births"))}if(!l||!f||i<=0||n.population<32||t()>=Math.min(.96,c/100*v*r))continue;const g=Math.min(i,a-(h.locals||0),2+Math.floor(t()*4));g>0&&(i-=g,h.locals=(h.locals||0)+g,fn(e,"arrivals",g),f=Math.max(0,f-g))}}}const Va=e=>Math.max(0,Math.min(100,Math.round(e))),xn=40;function dd(e){var l,u,f,h;Gl(e);const t=e.objects.filter(p=>p.cond&&["security","firehouse","park"].includes(p.type)),n=t.some(p=>p.type==="security"),i=e.objects.filter(p=>p.type==="road"&&p.load>100&&p.cond),s=((l=e.economy)!=null&&l.fees?2:0)+Math.max(0,(((u=e.economy)==null?void 0:u.taxRate)??100)-100)*.94;let r=0,o=0,a=0,c=0;for(const p of e.objects){if(!p.abandoned&&p.connected&&p.cond&&(a+=p.jobs||0,c+=(p.staff||0)+(p.localStaff||0)),!p.units)continue;const v=(M,E)=>t.some(w=>w.type===M&&Math.hypot(w.x-p.x,w.z-p.z)<=E*(w.funding??1)),g=i.some(M=>{const E=p.x-M.x,w=p.z-M.z,T=Math.cos(M.a),b=Math.sin(M.a);return Math.abs(E*T-w*b)<=M.len/2+5&&Math.abs(E*b+w*T)<7}),m=M=>{var w;const E=(w=p.supplies)==null?void 0:w[M];return E!=null&&E.need?Math.min(1,E.received/E.need):+!!p.connected},d=18+22*m("water")+22*m("solar")+(p.clinic?10:0)+(p.rich||n?10:0)+(t.some(M=>M.type==="firehouse")?6:0)+(v("park",15)?7:0)+(p.hall?8:0)+(p.school?5:0)-(((f=p.environment)==null?void 0:f.air)||0)-(((h=p.environment)==null?void 0:h.noise)||0)-(g?14:0)-(p.odor||0)-s;let x=0,_=0;for(const M of p.units)if(pr(M)){x+=Oe(M);for(const E of M.family||[])_+=E.mood||0}p.satisfaction=Va(d+(x?_/x*.3:0)),p.noiseConflict&&(p.satisfaction=Math.min(39-p.environment.noise,p.satisfaction)),o+=x,r+=x*p.satisfaction}return e.satisfaction=Va(o?r/o:65-s),e.jobAccess=a>0&&(a>c||c>=o*.25),e.satisfaction}function gM(e){return!e.economy||e.satisfaction==null?1:e.satisfaction<xn?0:Math.min(1.45,.42+(e.satisfaction-xn)*.015+(e.jobAccess?.24:0))}const $c=[[0,"Little Hamlet",0,"Local roads, shops, homes, water and power"],[500,"Worthy Village",12e3,"waste collection begins"],[1500,"Tiny Town",22e3,"Company offers"],[4e3,"Boom Town",4e4,"Expanded utilities"],[7500,"Busy Town",55e3,"Flood season"],[12e3,"Big Town",7e4,"Utility network expansion"],[2e4,"Small City",95e3,"City grant"],[35e3,"Big City",13e4,"Expanded waste collection"],[5e4,"Great City",17e4,"Earthquake risk and expanded grid"],[75e3,"Metropolis",21e4,"Metropolitan utilities"],[1e5,"Megalopolis",3e5,"Regional grant"]].map(([e,t,n,i])=>({unlock:e,name:t,bonus:n,special:t+" · "+i})),vM=[[25,"Parks, benches and bins",["park","bench","bin"]],[50,"Farms and clinics",["farm","clinic"]],[75,"Apartments",["apartments"]],[100,"Tolls and traffic lights",["toll","signal"]],[150,"Schools, police and fire stations",["school","security","firehouse"]],[200,"Night market and buses",["nightmarket","busstop","busstand"]],[250,"Four-lane roads",["wide"]],[300,"Utility extensions",["extension"]],[500,"Landfill and recycling",["landfill","recycling"]],[600,"Community bank and theatre",["bank","theatre"]],[750,"Flood pumps and graveyards",["pump","graveyard"]],[900,"Cinema and comedy club",["cinema","comedy"]],[1e3,"University and premium housing",["university","rich","richApartments"]],[1200,"Subway stations",["metro"]],[1500,"Tunnels",["tunnel"]],[1800,"Railway stations",["rail"]],[2500,"Towers",["tower"]],[3e3,"Earthquake bunkers",["shelter"]]].map(([e,t,n])=>({unlock:e,special:t,keys:n})),db=e=>$c.findLast(t=>t.unlock<=e)??$c[0];function pb(e,t){const n=e.peak||0;e.peak=Math.max(n,t);const i=$c.filter(r=>r.unlock>n&&r.unlock<=e.peak),s=i.reduce((r,o)=>r+o.bonus,0);return e.money+=s,{earned:i,bonus:s}}const Js=new Map(vM.flatMap(e=>e.keys.map(t=>[t,e.unlock]))),mb=Js.get("farm"),pd=Js.get("landfill");function md(e){if(e.unlock)return e.unlock;if(e.type==="road"&&e.tunnel)return Js.get("tunnel");if(e.type==="road"&&e.wide)return Js.get("wide");if(e.commercial||e.industrial)return 0;const t=e.roomsPerFloor?e.rich?"richApartments":"apartments":e.rich?"rich":e.type;return Js.get(t)??0}function xM(e){return(e.peak||0)>=pd||e.objects.some(t=>t.type==="landfill"||t.type==="recycling")}function gb(e,t){const n=e.find(i=>i.unlock>t);return n?{unlock:n.unlock,special:e.filter(i=>i.unlock===n.unlock).map(i=>i.special).join(" · ")}:null}const gd=new WeakMap,vd=8;function xd(e,t){const n=Math.hypot(e.x-t.x,e.z-t.z);return Math.ceil(16*Math.max(0,1-n/vd))}function vb(e,t){const n=e.filter(s=>(s.units||s.serviceDemand)&&xd(s,t)),i=n.filter(s=>s.units).length;return"Odour within "+vd+" m when pumping · "+(n.length?i+" residential and "+(n.length-i)+" business lots at risk":"No nearby homes or businesses")}const yd=36e3,yM=e=>1-(e.riverPollution||0)*.008;function na(e,t=!1){const n=new Map,i={discharge:0,stored:0,load:0,exported:0,capacity:0,backlog:0,runoff:0,affected:0};function s(o){return n.has(o)||n.set(o,{sources:[],stations:[],capacity:0,load:0,runoff:0}),n.get(o)}for(const o of e.objects)if(o.type==="sewer"){o.capacity=o.cond&&o.drainId!=null?Math.round(yd*(o.level||1)*(o.funding??1)):0,o.used=0;const a=s(o.drainId);a.capacity+=o.capacity,a.stations.push(o)}else if(o.type==="road"&&o.drainId!=null&&e.weather==="Rain")s(o.drainId).runoff+=o.len*(o.wide?80:44);else if(o.units||o.serviceDemand){const a=s(o.marketId),c=o.units?(o.population||0)*96:o.connected&&o.cond&&!o.abandoned?Math.round(o.serviceDemand.water*.75):0;o.effluent=c,a.load+=c+24*(o.backlog||0),a.sources.push(o)}for(const o of n.values()){const{load:a,capacity:c,runoff:l}=o,u=Math.min(1,c/(a+l||1));let f=Math.min(a+l,c);i.exported+=f,i.capacity+=c,i.runoff+=l,i.load+=l;for(const p of o.stations)p.used=Math.min(p.capacity,f),f-=p.used;const h=o.stations.reduce((p,v)=>p+(v.outfall?v.used:0),0)/(a+l||1);for(const p of o.sources){const v=p.effluent;t&&(p.backlog=Math.min(3*Math.max(v,96),((p.backlog||0)+v/24)*(1-u)));const g=v*h;i.exported-=g;const m=p.pickupTank||0,d=Math.min(Math.max(0,3e3-m),g/48);i.discharge+=g-d*24,t&&d&&(p.pickupTank=m+d),i.stored+=p.pickupTank||0,p.sewerCoverage=u,i.load+=v,i.backlog+=p.backlog||0,p.backupOdor=Math.min(20,Math.floor(12*(p.backlog||0)/Math.max(v,96)))}}const r=e.objects.filter(o=>o.type==="sewer"&&o.used>0);i.nearPump=0;for(const{sources:o}of n.values())for(const a of o){a.pumpOdor=0;for(const c of r)a.pumpOdor=Math.max(a.pumpOdor,xd(a,c));a.odor=Math.min(30,a.pumpOdor+a.backupOdor),a.baseLandValue!=null&&(a.landValue=Math.max(.6,a.baseLandValue-a.pumpOdor/100)),a.pumpOdor&&(i.nearPump+=a.population||0),a.odor&&(i.affected+=a.population||0)}for(const o of e.objects)if(o.type==="road"){const a=o.drainId!=null&&n.get(o.drainId);if(o.drainRate=a&&o.cond!==0&&a.capacity?Math.min(1,a.capacity/Math.max(1,a.load+a.runoff)):0,t&&!o.highway&&!o.bridge){const c=e.weather==="Rain"?1-o.drainRate:-1;o.ponding=Math.max(0,Math.min(4,(o.ponding||0)+c)),o.flooded=o.ponding>=2}}if(t){const o=i.discharge/24,a=e.riverTreatment?1e3:2;e.riverPollution=Math.max(0,Math.min(100,(e.riverPollution||0)+(o-a)/200))}return gd.set(e,n),e.sewage=i,i}const Ga=e=>Math.round(e).toLocaleString("en-IN");function xb(e,t,n,i=!1){var v;if(n==null)return{title:"No sewer connection",detail:"Place within 7 m of a local road connected to the highway. The highway alone cannot serve a pump."};if(t.cond===0)return{title:"Out of service",detail:"Repair this pump to restore service."};const s=(v=gd.get(e))==null?void 0:v.get(n),r=(s==null?void 0:s.sources)||[],o=r.reduce((g,m)=>g+(m.population||0),0),a=r.reduce((g,m)=>g+(m.backlog||0),0),c=((s==null?void 0:s.load)||0)+((s==null?void 0:s.runoff)||0),l=i?Math.round(yd*(t.level||1)*(t.funding??1)):t.capacity,u=((s==null?void 0:s.stations)||[]).filter(g=>g!==(t.original||t)).reduce((g,m)=>g+m.capacity,0),f=i?Math.min(l,Math.max(0,c-u)):t.used,h=c?f?c>l+u?"Network overloaded":a?"Clearing backed-up sewage":t.outfall?"River outlet active":"Pumping to regional treatment":"Connected · Standby":"Connected · No wastewater yet",p=c?c>l+u?"Extend a pump or add capacity on these streets.":f?a?"Storage updates each game hour. Clearing it reduces odour.":t.outfall?"Half the new sewage goes to tanker storage and half to the river. Full tanks overflow into the river.":"Wastewater leaves town automatically through buried pipes.":"Other pumps already handle the flow.":"Occupied homes, working businesses and rain generate flow.";return{title:h,detail:(i?"Estimated extra flow ":"This pump ")+Ga(f)+" / "+Ga(l)+" L/day · "+o+" residents on this network · "+Ga(a)+" L backed up. "+p}}const _d=new WeakMap,Wa=e=>e.type==="factory"?10:e.type==="solar"?e.generator?11:e.regional?9:7:0,_M=e=>e.generator?26:e.regional?19:11,Md=e=>e.generator?32:e.regional?20:12,Sd=e=>e.type==="solar"&&e.cond>0&&e.attached&&e.capacity>0,bd=(e,t)=>Math.max(0,1-t/_M(e));function MM(e){const t=e.objects.filter(Sd);return _d.set(e,t),t}function yb(e,t,n){let i=0,s=100;for(const r of _d.get(e)||[]){if(!Sd(r))continue;const o=Math.hypot(r.x-t.x,r.z-t.z),a=bd(r,o)*Md(r)/32;a>i&&(i=a,s=r.generator?65:100)}return{hz:s,gain:i*Math.min(1,n)*.085}}const ze=e=>e.schoolBus?1.42:e.mode==="Bus"?1.95:e.truck?1.51:e.kind?e.kind==="security"||e.kind==="patrol"?1.15:e.kind==="hearse"?1.39:1.59:e.scale||.97,Bf=new WeakMap;function wd(e){var r,o,a,c;const t=((r=e.route)==null?void 0:r.points)??e.detour??(e.status==="Arriving"?(o=e.road)==null?void 0:o.arrival:e.status==="Leaving"?(a=e.road)==null?void 0:a.departure:null);if(!t||e.onRamp)return;let n=Bf.get(t);if(!n){const l=[0],u=[];for(let f=1;f<t.length;f++){const h=t[f],p=t[f-1];l.push(l[f-1]+Math.hypot(h.x-p.x,h.z-p.z))}for(let f=0;f+6<t.length;f++){const h=t[f],p=t[f+3],v=t[f+6];if(!h.slow||h.reverse||!p.slow||!v.slow)continue;const g=Math.atan2(p.x-h.x,p.z-h.z),m=Math.atan2(v.x-p.x,v.z-p.z);Math.cos(g-m)<.94&&u.push({x:p.x,z:p.z,at:l[f+3],angle:Math.atan2(v.x-h.x,v.z-h.z)}),f+=6}n={distances:l,turns:u},Bf.set(t,n)}const i=t[e.index],s=(c=e.route)!=null&&c.points?e.s:i&&!i.reverse?n.distances[e.index]-Math.hypot(i.x-e.x,i.z-e.z):NaN;for(const l of n.turns){const u=l.at-s;if(u>8)break;if(u>=-1.65)return{turn:l,gap:u}}}function SM(e,t){const n=wd(t);if(!n)return!1;const i=e.turn,s=n.turn;return Math.hypot(i.x-s.x,i.z-s.z)>2.5||Math.cos(i.angle-s.angle)>-.85?!1:e.gap>n.gap+.05||Math.abs(e.gap-n.gap)<=.05&&i.angle>s.angle}function Er(e,t,n=e.angle){const i=Math.sin(n),s=Math.cos(n),r=ze(e),o=wd(e);let a=1/0;for(const c of t){if(c===e||c.queued||c.done||c.status==="Parked"||Math.abs((c.lift||0)-(e.lift||0))>1.1)continue;const l=c.x-e.x,u=c.z-e.z;if(Math.abs(l)>10||Math.abs(u)>10)continue;const f=l*i+u*s,h=Math.abs(l*s-u*i),p=Math.cos(c.angle-n);if(f<=0&&p>.65&&h<.96||(o&&o.gap>1.65&&SM(o,c)&&(a=Math.min(a,o.gap-r-3.7)),f<=0||h>3))continue;const v=!!e.onRamp!=!!c.onRamp;if(p<(v?-.35:-.65))continue;const g=ze(c);if(p>.65&&h<.96)a=Math.min(a,f-r-g-.38);else if(p<=.65&&h<g+.48){const m=-l*Math.sin(c.angle)-u*Math.cos(c.angle);if(m>0&&(m>f+.02||Math.abs(m-f)<=.02&&e.angle<c.angle))continue;a=Math.min(a,f-r-.62)}}return Math.max(0,a)}function Es(e,t,n){const i=Math.sin(t.angle),s=Math.cos(t.angle);for(const r of n){if(r===e||r.queued||r.done||r.status==="Parked"||Math.abs((r.lift||0)-(t.lift??e.lift??0))>1.1)continue;const o=r.x-t.x,a=r.z-t.z;if(Math.abs(o)>5||Math.abs(a)>5||o*o+a*a>=(r.x-e.x)**2+(r.z-e.z)**2||Math.cos(t.angle-r.angle)<-.8&&Math.abs(o*s-a*i)>.9&&Math.abs(o*Math.cos(r.angle)-a*Math.sin(r.angle))>.9)continue;const c=Math.abs(Math.cos(t.angle-r.angle)),l=Math.abs(Math.sin(t.angle-r.angle)),u=ze(e),f=ze(r);if(Math.abs(o*i+a*s)>u+f*c+.43*l+.08||Math.abs(o*s-a*i)>.44+.44*c+f*l)continue;const h=Math.sin(r.angle),p=Math.cos(r.angle);if(Math.abs(o*h+a*p)<=f+u*c+.43*l+.08&&Math.abs(o*p-a*h)<=.44+.44*c+u*l)return!0}return!1}const Hf=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z);function Ce(e,t,n){var s;const i=e.story??(e.story=[]);((s=i[0])==null?void 0:s.text)!==n&&(i.unshift({day:t,text:n}),i.length>12&&i.pop())}function Kc(e){return e.cond===0?0:Math.floor((e.type==="school"?24:e.type==="university"?36:0)*(e.level||1)*(e.funding??1))}function bM(e){const t=e.objects.filter(n=>n.type==="school"||n.type==="university");for(const n of t)n.students=0;for(const n of e.objects)for(const i of n.units||[])for(const s of i.family||[]){const r=s.age>=6&&s.age<18&&!s.diploma?"school":s.age>=18&&s.age<32&&!s.degree&&(s.diploma||s.age>=20)?"university":null,o=r&&t.filter(a=>a.type===r&&Kc(a)>a.students).sort((a,c)=>Hf(a,n)-Hf(c,n))[0];o?(o.students++,s.campus!==o.id&&Ce(s,e.day,r==="school"?"Started school":"Enrolled at university"),s.campus=o.id):delete s.campus}e.schoolShort=0;for(const n of e.objects)if(n.units){let i=Math.round(n.units.reduce((s,r)=>s+(r.locals||0),0)*.16);if(!i)continue;for(const s of t)if(s.type==="school"){const r=Math.min(i,Kc(s)-s.students);if(s.students+=r,i-=r,!i)break}e.schoolShort+=i,i&&(n.school=!1)}}function Ed(e,t,n,i=!1){var a;const s=i?"tutoringDay":"classDay";if(t.campus!==n.id||t[s]===e.day||!Kc(n))return!1;t[s]=e.day,i||(((a=n.roll)==null?void 0:a.day)!==e.day&&(n.roll={day:e.day,count:0}),n.roll.count++);const r=n.type==="university",o=r?"lectures":"classes";return t[o]=(t[o]||0)+1,t[o]>=(r?12:8)&&(t[r?"degree":"diploma"]=!0,delete t.campus,n.students=Math.max(0,(n.students||0)-1),n.graduates=(n.graduates||0)+1,Ce(t,e.day,r?"Earned a university degree":"Graduated from school"),t.mood=Math.min(20,t.mood+4)),!0}function wM(e,t=Math.random){var i,s,r,o,a;const n=new Map;for(const c of e.objects)for(const l of c.units||[])if(l.occupied)for(const u of l.family||[])n.set(u.id,{p:u,u:l});for(const{p:c,u:l}of n.values()){c.story||Ce(c,e.day,"Settled into the neighbourhood"),c.spouse&&!n.has(c.spouse)&&(Ce(c,e.day,"Said goodbye to "+c.spouseName),delete c.spouse,delete c.spouseName),c.job!==c.lastJob&&(Ce(c,e.day,c.job?"Started a new job":"Left a job"),c.lastJob=c.job),(e.day-1)%30===0&&Ce(c,e.day,"Turned "+c.age);for(const[v,g]of Object.entries(c.relations||{})){const m=n.get(+v);if(!m||m.u===l||g<5)continue;const d=m.p;if(!(c.friends??(c.friends=[])).includes(d.id)){c.friends.push(d.id),Ce(c,e.day,"Became friends with "+d.name);continue}if(!(c.id>=d.id||c.spouse||d.spouse||c.age<21||d.age<21||Math.abs(c.age-d.age)>15||g<12||(((i=d.relations)==null?void 0:i[c.id])||0)<10||t()>.08)&&!((s=c.parents)!=null&&s.includes(d.id)||(r=d.parents)!=null&&r.includes(c.id)||(o=c.parents)!=null&&o.some(x=>{var _;return(_=d.parents)==null?void 0:_.includes(x)})))for(const[x,_]of[[c,d],[d,c]])x.spouse=_.id,x.spouseName=_.name,x.wedding=e.day,Ce(x,e.day,"Married "+_.name)}const u=(a=n.get(c.spouse))==null?void 0:a.p;if(!u||c.id>u.id||e.day-c.wedding<12||c.age>48||u.age>48||l.family.length>=4||e.day-(c.lastBirth||-90)<45||t()>.018)continue;const f=++e.serial*2,h=["Isha","Jay","Ari","Mira","Rohan","Diya"][e.serial%6]+" "+c.name.split(" ").at(-1),p={id:f,name:h,age:0,trait:["Active","Quiet","Social"][e.serial%3],parents:[c.id,u.id],x:c.x,z:c.z,relations:{},mood:0,health:100,activity:"Home"};Ce(p,e.day,"Born to "+c.name+" and "+u.name),l.family.push(p),e.economy&&fn(e,"births");for(const v of[c,u])Ce(v,e.day,"Welcomed "+h),v.lastBirth=e.day}}const _b=e=>e.degree?"University graduate":e.campus&&e.age>=18?"University · "+(e.lectures||0)+"/12":e.diploma?"School graduate":e.age<6?"Early childhood":e.age<18?"School · "+(e.classes||0)+"/8":"Adult";function EM(e,t,n,i){var s,r;if(!(((s=e.meetup)==null?void 0:s.day)>=i||((r=t.meetup)==null?void 0:r.day)>=i||!(e.relations[t.id]>=10&&t.relations[e.id]>=10)))for(const[o,a]of[[e,t],[t,e]])o.meetup={day:i+1,friend:a.id,place:n.id},Ce(o,i,"Made plans with "+a.name+" for tomorrow at 16:00")}function TM(e,t,n,i,s){if(!(s<16||s>=18))for(const[r,o]of[[e,t],[t,e]]){const a=r.meetup;(a==null?void 0:a.day)!==i||a.friend!==o.id||a.place!==n.id||a.met||(a.met=!0,r.mood=Math.min(20,(r.mood||0)+3),Ce(r,i,"Caught up with "+o.name+" after lunch"))}}const Oo=25,xs=e=>e==="school"||e==="university",Td=e=>xs(e.type)?"Tutoring":"Evening checkup",Wl=e=>xs(e.type)?16:18;function ia(e,t){if(!t.session)return"None";const n=(e.day-t.session.day)*24+e.clock-Wl(t);return n<0?"Scheduled":n<2?"Open":"Ended"}function AM(e,t){if(!t.cond||!(xs(t.type)||t.type==="clinic"))return[];const n=e.day+ +(e.clock>=Wl(t)),i=new Set(e.objects.flatMap(o=>{var a;return((a=o.session)==null?void 0:a.day)===n?o.session.ids:[]})),s=[];for(const o of e.objects)if(o.units)for(const a of o.units)for(const c of a.family||[])c.movingIn||i.has(c.id)||(xs(t.type)?c.campus===t.id:c.age>=6&&c.health<100)&&s.push(c);const r=o=>t.type==="clinic"?o.health:(t.type==="school"?o.classes:o.lectures)||0;return s.sort((o,a)=>r(o)-r(a)||o.id-a.id).slice(0,3)}function Mb(e,t){if(!["Ended","None"].includes(ia(e,t)))return!1;const n=AM(e,t).map(i=>i.id);return!n.length||e.money<Oo?!1:(t.session={day:e.day+ +(e.clock>=Wl(t)),ids:n,served:[]},!0)}function Ad(e,t,n){return t.cond&&ia(e,t)==="Open"&&t.session.ids.includes(n.id)&&(t.session.served.includes(n.id)||e.money>=Oo&&(xs(t.type)?n.campus===t.id:n.health<100))}function CM(e,t,n){var i;if(n.dest!==t.id||n.plan!==Td(t)||(i=n.path)!=null&&i.length||n.ride||n.shopCar||!Ad(e,t,n)||t.session.served.includes(n.id))return!1;if(xs(t.type)){if(!Ed(e,n,t,!0))return!1}else n.health=Math.min(100,n.health+12),Ce(n,e.day,"Visited the evening clinic");return t.session.served.push(n.id),e.money-=Oo,yn(e,"operating",-Oo),!0}function Cd(e){return e.age>=18&&!e.job&&!e.regionalJob&&!e.campus&&!e.movingIn}function Sb(e,t,n){var i;if(!(!t||(i=e.path)!=null&&i.length||e.ride||e.shopCar||e.movingIn||e.dest!==t.id&&e.dest!==t)){if(t.type==="flat"&&(!e.home||e.home===t.id)){if(e.activity==="Checking vacancies")return e.activity;if(["Home","Sheltering"].includes(e.activity))return n>=22||n<6?"Sleeping":"Relaxing"}if(["school","university"].includes(t.type)&&["In class","Tutoring"].includes(e.activity)||t.type==="clinic"&&["Health check","Evening checkup"].includes(e.activity)||t.type==="company"&&e.activity==="Applying for work"||t.type==="store"&&e.activity==="Shopping")return e.activity;if(e.activity==="Working"&&e.job===t.id)return{company:"At the desk",factory:"On the production line",store:"Serving customers"}[t.type]}}function bb(e,t,n,i){return n?((!e.entry||e.entry.dest!==t.dest||e.entry.start!==t.start)&&(e.entry={dest:t.dest,start:t.start,at:i}),Math.min(1,(i-e.entry.at)/1.25)):(delete e.entry,0)}const Z=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),Ie=(e,t,n)=>({x:e.x+(t.x-e.x)*n,z:e.z+(t.z-e.z)*n});function Ge(e,t){const n=(t.x-e.x)*Math.cos(e.a)-(t.z-e.z)*Math.sin(e.a);return $t(e,Math.max(-e.len/2,Math.min(e.len/2,n)),0)}function Xl(e){return e.flatMap(t=>{if(t.cond===0)return[];if(t.type==="road")return[t];if(t.type==="bridge")return[{...t,type:"road",len:24,bridge:!0}];if(t.type!=="circle")return[];const n=Array.from({length:17},(i,s)=>$t(t,3.7*Math.cos(s*Math.PI/8),3.7*Math.sin(s*Math.PI/8)));return el(n,!1).map(i=>({...i,ring:t.id}))})}function wo(e,t){return!e.bridge||Math.abs((t.x-e.x)*Math.cos(e.a)-(t.z-e.z)*Math.sin(e.a))>11.5}function ys(e,t,n){for(const i of e)if(i.type==="bridge"&&i.cond!==0&&Math.abs((t.x-i.x)*Math.sin(i.a)+(t.z-i.z)*Math.cos(i.a))<1.75&&Math.abs((t.x-i.x)*Math.cos(i.a)-(t.z-i.z)*Math.sin(i.a))<12&&Math.abs(Math.sin(n+i.a))>.82){const s=(t.x-i.x)*Math.cos(i.a)-(t.z-i.z)*Math.sin(i.a);return RM(s)}return 0}const RM=e=>Math.min(3,Math.max(0,12-Math.abs(e))*.4);function pn(e,t,n=!1){var c,l;const i=Xl(e),s=new Map(i.map(u=>[u,[]]));function r(u,f){const h={...f,cost:1/0,edges:[]};return s.get(u).push(h),h}function o(u,f){u.edges.push(f),f.edges.push(u)}for(const[u,f]of i.entries())for(const h of i.slice(u+1)){const p=$t(f,-f.len/2,0),v=$t(f,f.len/2,0),g=d=>(d.x-h.x)*Math.sin(h.a)+(d.z-h.z)*Math.cos(h.a),m=g(p)/(g(p)-g(v));if(m>=0&&m<=1){const d=Ie(p,v,m);if(wo(f,d)&&wo(h,d)&&Z(Ge(h,d),d)<.001){o(r(f,d),r(h,d));continue}}for(const[d,x]of[[f,h],[h,f]])for(const _ of[-1,1]){const M=$t(d,_*d.len/2,0),E=Ge(x,M);wo(x,E)&&Z(M,E)<(d.ring&&x.ring?.01:1.65)&&o(r(d,M),r(x,E))}}if(t){const u=i.find(f=>f.highway);for(const[f]of t){if(f.highway){const g=i.find(m=>m===f);g&&t.set(f,r(g,$t(g,g.len/2-1,0)));continue}let h,p=12;const v=f.type==="bin"||(c=f.type)!=null&&c.startsWith("bus")?f:Kt(f).entrance;(f.type==="bin"||(l=f.type)!=null&&l.startsWith("bus"))&&(p=4.5);for(const g of i){if(g.highway||g.bridge||g.ring||f.type==="factory"&&f.roadId&&f.roadId!==g.id)continue;const m=Ge(g,v),d=Z(m,v);d<=p&&(h={r:g,point:m},p=d)}if(h){const{r:g,point:m}=h;if(u&&m.z<u.z+10&&Math.abs(Math.sin(g.a))>.1){const d=x=>({x:g.x+(g.z-x)/Math.tan(g.a),z:x});if(Z(Ge(g,d(u.z)),d(u.z))<.01){const x=Ge(g,d(u.z+10));if(x.z<u.z+6)continue;t.set(f,r(g,x));continue}}t.set(f,r(g,m))}}}if(n)for(const u of i)for(const f of[-.5,.5])r(u,$t(u,u.len*f,0));const a=[];for(const u of i){if(u.fixed&&!t){const h=r(u,$t(u,u.len/2-1,0));h.cost=0,a.push(h)}const f=s.get(u);f.sort((h,p)=>(h.x-p.x)*Math.cos(u.a)-(h.z-p.z)*Math.sin(u.a));for(let h=1;h<f.length;h++)o(f[h-1],f[h])}for(;a.length;){a.sort((f,h)=>h.cost-f.cost);const u=a.pop();for(const f of u.edges){const h=u.cost+Z(u,f);h<f.cost&&(f.cost=h,f.prev=u,a.push(f))}}return s}function _s(e,t){return e.map((n,i)=>{const s=e[i-1]||n,r=e[i+1]||n,o=(n.x-s.x)/(Z(s,n)||1)+(r.x-n.x)/(Z(n,r)||1),a=(n.z-s.z)/(Z(s,n)||1)+(r.z-n.z)/(Z(n,r)||1),c=(typeof t=="function"?t(n,s,r):t)/(Math.hypot(o,a)||1);return{x:n.x-a*c,z:n.z+o*c}})}function Qc(e,t,n,i){const s=i===1?Math.max(5.9,Math.min(8.6,t.z-n-1.25)):5.6,r=(n+s-e.z)/(t.z-e.z);return{...e,x:e.x+(t.x-e.x)*r,z:n+s}}function tl(e,t,n,i,s){const r=i?-1:1,o=s.x-e,a=s.z-t,c=(o-r*.54)/a,l=i?4.75:2.35,u=(v,g)=>o-c*(a-v)+r*g,f=(v,g)=>{const m=3.2+v*(a-3.2);return[u(m,g),m,0]},h=n===1?[[r*13,1.94,0],[r*10,2.18,0],[r*7+c*1.5,3.2,0],f(.18,4.15),f(.32,2.5),f(.49,1.08),f(.64,.26),f(.78,.02),[o,a,0]]:[[-r*13,-1.94,0],[-r*10,-3.48,0],[-r*9,-4.12,l*.11],[-r*6,-5.6,l*.59],[-r*2,-5.8,l],[r*.58,-3.3,l],[r*.82,-.35,2.84],[u(1.55,.22),1.55,2.52],[u(2.55,.14),2.55,2.39],[u(4.08,.08),4.08,.83],[u(4.65,.02),4.65,.44],[o,5.6,0]],p=[];for(let v=0;v<h.length-1;v++){const g=h[v-1]||h[v],m=h[v],d=h[v+1],x=h[v+2]||d;for(let _=0;_<6;_++){const M=_/6,[E,w,T]=m.map((b,S)=>b+.5*M*(d[S]-g[S]+M*(2*g[S]-5*b+4*d[S]-x[S]+M*(3*b-3*d[S]+x[S]-g[S]))));p.push({x:e+E,z:t+w,lift:Math.max(0,T)})}}return p.push({...s,lift:0}),i?p:p.reverse()}function Rd(e){const t=_s(e,.54);for(let n=1;n<t.length-1;n++){const i=e[n-1],s=e[n],r=e[n+1],o=((s.x-i.x)*(r.x-s.x)+(s.z-i.z)*(r.z-s.z))/(Z(i,s)*Z(s,r)),a=1/Math.sqrt(Math.max(.2,(1+o)/2));t[n]={x:s.x+(t[n].x-s.x)*a,z:s.z+(t[n].z-s.z)*a}}return t}function Qn(e,t=1.45){const n=[e[0]];for(let i=1;i<e.length-1;i++){const s=e[i-1],r=e[i],o=e[i+1],a=Math.min(t,Z(s,r)*.45,Z(r,o)*.45);if(a<.03){n.push(r);continue}const c=Ie(r,s,a/Z(s,r)),l=Ie(r,o,a/Z(r,o));for(let u=0;u<=6;u++){const f=u/6;n.push({...Ie(Ie(c,r,f),Ie(r,l,f),f),slow:!0})}}return n.push(e.at(-1)),n}function Bo(e,t,n,i){const s=e.findIndex(h=>Math.abs(h.z-t.z)>.02);if(s<1)return null;const r=e[s-1];for(e=e.slice(s-1);e.length>2&&Z(r,e[1])+Z(e[1],e[2])<=Z(r,e[2])+.001;)e.splice(1,1);const o={x:t.x+(n?-1:1)*(t.len/2-1),z:t.z+1.94};n||e.reverse();const a=Rd(e),c=a[n?0:a.length-1],l=a[n?1:a.length-2];if(l.z<=t.z+5.8)return null;Object.assign(c,Qc(c,l,t.z,1));const u=tl(r.x,t.z,1,n,c),f=Qn([...a,...i||[]],.86);return n?[o,...u,...f.slice(1)]:[...f.slice(0,-1),...u,o]}function PM(e,t,n,i,s){e.onRamp=n.lift!=null&&(t==null?void 0:t.lift)!=null,e.grade=e.onRamp?(n.lift-t.lift)/(Z(t,n)||1):0,e.lift=e.onRamp?n.lift-e.grade*i:ys(s,e,e.angle)}function wb(e,t,n,i=pn(e)){const{capacity:s,points:r,offset:o}=S1(t),a=r[n],c=o??(n-(s-1)/2)*4.6/s,l=e.filter(p=>!p.len&&p!==t),u=p=>!l.some(v=>pe(v,p,.58))&&(e.some(v=>v.highway&&pe(v,p))||Ti(p.x,p.z)>.6&&(!ah.some(([v,g,m])=>Math.hypot(p.x-v,p.z-g)<m+.6)||e.some(v=>v.type==="road"&&pe(v,p)))),f=e.find(p=>p.highway);let h=null;for(const p of o==null?[-1,1]:[1]){const v=$t(t,c,o==null?p*2.9:t.lotD/2+.45);if(u(v))for(const[g,m]of i){if(g.bridge||g.ring||o!=null&&(g.highway||t.roadId&&t.roadId!==g.id))continue;const d=Ge(g,v),x=Z(d,v);if(!(x>4||Z(d,a)<2.4))for(const _ of m){const M=_.cost+Z(_,d)+x*12;if(!Number.isFinite(M)||M>=(h==null?void 0:h.score))continue;const E=[],w=[];for(let F=_;F;F=F.prev)F.prev&&Z(F,F.prev)<1.65&&w.push({x:F.x,z:F.z}),(!E.length||Z(F,E[0])>.1)&&E.unshift({x:F.x,z:F.z});if(Z(E.at(-1),d)>.15&&E.push(d),E.length<2)continue;const T=_s(E,.52),b=_s(E,-.52),S=x>.85?[v,a]:[a],y=f?Bo(E,f,!0,S):Qn([...T,...S]),A=b.reverse(),L=A[0],D=A[1],k=Ie(L,D,-1.15/Z(L,D)),I=Qn([a,...x>.85?[v]:[],L,k]),H=f?Bo(E,f,!1,[]):Qn(A);if(!y||!H)continue;const q=[...I.map(F=>({...F,reverse:!0})),...H];[y,q].every(F=>F.every((j,et)=>{if(!et||j.lift!=null&&F[et-1].lift!=null)return!0;const Y=F[et-1],at=Math.ceil(Z(Y,j)/.4);for(let ct=1;ct<=at;ct++){const G=Ie(Y,j,ct/at);if(!u(G)||pe(t,G)&&Math.abs((G.x-a.x)*Math.cos(t.a)-(G.z-a.z)*Math.sin(t.a))>.08)return!1}return!0}))&&(h={score:M,arrival:y,departure:q,junctions:w})}}}return h}function $s(e,t,n=!1){const i=Kt(t).entrance;let s;for(const[o,a]of e){if(o.highway||o.bridge||o.ring)continue;const c=Ge(o,i),l=Z(c,i);if(!(l>12))for(const u of a){const f=l*100+u.cost+Z(c,u);if(!Number.isFinite(f)||f>=(s==null?void 0:s.score))continue;const h=[c];for(let p=u;p;p=p.prev)Z(p,h[0])>.05&&h.unshift({x:p.x,z:p.z});h.length<2||(s={score:f,line:h})}}const r=s&&[...e.keys()].find(o=>o.highway);return r?Bo(s.line,r,!n,[]):s&&Qn(_s(n?s.line.reverse():s.line,.52))}function we(e,t){for(let n=1;n<e.length;n++){const i=e[n-1],s=e[n],r=Z(i,s);if(t<=r||n===e.length-1)return{...Ie(i,s,Math.min(1,t/(r||1))),rise:(i.lift||0)+((s.lift||0)-(i.lift||0))*Math.min(1,t/(r||1)),slope:Math.atan2((s.lift||0)-(i.lift||0),r),angle:Math.atan2(s.x-i.x,s.z-i.z)};t-=r}}function el(e,t=!0){const n=[e[0]];for(let i=1;i<e.length-1;i++){const s=e[i-1],r=e[i],o=e[i+1];if(!t){n.push(r);continue}const a=Math.min(6,Z(s,r)*.45,Z(r,o)*.45),c=Ie(r,s,a/Z(s,r)),l=Ie(r,o,a/Z(r,o));for(let u=0;u<=3;u++){const f=u/3;n.push(Ie(Ie(c,r,f),Ie(r,l,f),f))}}return e.length>1&&n.push(e.at(-1)),n.slice(1).map((i,s)=>{const r=n[s];return{type:"road",x:(r.x+i.x)/2,z:(r.z+i.z)/2,a:Math.atan2(r.z-i.z,i.x-r.x),len:Z(r,i)}}).filter(i=>i.len>.01)}function LM(e,t,n=1.7){let i=t,s=n;for(const r of Xl(e))if(r.type==="road"){let o=Ge(r,t);if(!r.highway&&!r.ring)for(const c of[-.5,.5]){const l=$t(r,r.len*c,0);if(Z(l,t)<Math.min(1.6,n)){o=l;break}}const a=Z(t,o);wo(r,o)&&a<s&&(s=a,i=o)}return i}function Tr(e){var r;const t=new Map(e.filter(o=>o.highway||o.units||["busstop","busstand","recycling","landfill","sewer","bin","graveyard","clinic","security","firehouse","nightmarket","teahouse","store","factory","company","farm","bank","school","university","park","cinema","theatre","comedy"].includes(o.type)).map(o=>[o,null])),n=pn(e,t),i=new Map;for(const[o,a]of n)for(const c of a)i.set(c,o);const s=new Set((r=[...n].find(([o])=>o.highway))==null?void 0:r[1]);return(o,a,c)=>{const l=t.get(o),u=t.get(a);if(!l||!u)return null;const f=new Map([[l,0]]),h=new Map,p=[l];for(;p.length;){p.sort((M,E)=>f.get(E)-f.get(M));const _=p.pop();if(_===u)break;for(const M of _.edges){if(!o.highway&&!a.highway&&s.has(M))continue;const E=i.get(_),w=E===i.get(M)?Math.min(3,Math.max(1,(E.load||0)/100)):1,T=f.get(_)+Z(_,M)*w+(c?c(_,M):0);T>=(f.get(M)??1/0)||(f.set(M,T),h.set(M,_),p.push(M))}}if(!f.has(u))return null;const v=[];for(let _=u;_;_=h.get(_))(!v.length||Z(_,v[0])>.03)&&v.unshift({x:_.x,z:_.z});const g=!!o.highway,m=g?o:a.highway?a:null;if(m)return g||v.reverse(),Bo(v,m,g);if(v.length===1)return[{...v[0],angle:0}];const d=e.filter(_=>_.wide&&_.type==="road");if(!d.length)return Qn(_s(v,.53));const x=[v[0]];for(let _=1;_<v.length;_++){const M=v[_-1],E=v[_],w=Math.ceil(Z(M,E)/2);for(let T=1;T<=w;T++)x.push(Ie(M,E,T/w))}return Qn(_s(x,(_,M,E)=>d.some(T=>pe(T,_)&&Math.abs((E.x-M.x)*Math.sin(T.a)+(E.z-M.z)*Math.cos(T.a))<.01)?1.61:.53))}}function Eb(e,t,n,i,s=[]){const r=n.at(-1),o=Xl(e);let a=Math.min(2,i),c;for(const M of s){const E=Z(M,t);E<a&&(c={x:M.x,z:M.z},a=E)}for(const M of o)if(!M.highway&&!M.ring)for(const E of[-.5,.5]){const w=$t(M,E*M.len,0),T=Z(t,w);T<a&&(c=w,a=T)}if(c&&(!r||Z(r,c)>1))return c;const l=LM(e,t,i);if(!r)return l;const u=o.find(M=>Z(Ge(M,r),r)<.1),f=n.at(-2),h=f?Math.atan2(r.z-f.z,r.x-f.x):u?-u.a:0,p=t.x-r.x,v=t.z-r.z,g=Math.atan2(v,p),m=h+Math.round((g-h)/(Math.PI/4))*Math.PI/4,d=Math.cos(m),x=Math.sin(m),_=p*d+v*x;if(Math.abs(p*x-v*d)<Math.min(i*.75,_*.15)){const M={x:r.x+d*_,z:r.z+x*_};if(l!==t&&Z(r,l)>1){const E=o.find(w=>Z(Ge(w,l),l)<.01);if(E&&!E.bridge&&!E.ring){const w=Math.sin(E.a),T=Math.cos(E.a),b=d*w+x*T;if(Math.abs(b)>.1){const S=((E.x-r.x)*w+(E.z-r.z)*T)/b,y={x:r.x+d*S,z:r.z+x*S};if(S>1&&Z(y,t)<i*1.4&&Z(Ge(E,y),y)<.01)return y}}}else return M}return l!==t&&Z(r,l)>1?l:t}function Tb(e,t){if(t!=="Elbow")return el(e,t!=="Straight");const n=[];for(const i of e){const s=n.at(-1);s&&Math.min(Math.abs(s.x-i.x),Math.abs(s.z-i.z))>1&&n.push(Math.abs(i.x-s.x)>Math.abs(i.z-s.z)?{x:i.x,z:s.z}:{x:s.x,z:i.z}),n.push(i)}return el(n,!1)}const IM=e=>e.slice(1).reduce((t,n,i)=>t+Z(n,e[i]),0),Vf=(e,t)=>Math.cos(e.angle-t.angle)>.96;function Pd(e,t,n,i){var x,_,M,E;if(!(n!=null&&n.length)||e.onRamp||e.lift>.1||e.merging||e.mode)return!1;const s=e.detour||e.path||(e.status==="Leaving"?(x=e.road)==null?void 0:x.departure:(_=e.road)==null?void 0:_.arrival),r=((M=e.route)==null?void 0:M.points)||s;if(!r||!e.route&&!r[e.index])return!1;const o=e.route?r:[{x:e.x,z:e.z},...r.slice(e.index)],a=(w,T=0)=>we(w,T+Z(e,t)+3),c=a(o,e.s||0),l=w=>Z(c,w)>2.5&&!i.some(T=>T!==e&&!T.done&&!T.queued&&!(T.lift>1)&&Z(T,w)<3&&Math.cos(T.angle-w.angle)>.5);if(e.entry){for(const w of e.entry.routes){if(w===e.route||w.side!==e.side||e.s>=w.len-w.exitLength-6)continue;const T=we(w.points,e.s);if(!(Z(T,e)>.04||!Vf(T,e)||!l(a(w.points,e.s))))return e.route=w,!0}return!1}const u=e.route?we(r,e.s):e,f={type:"bin",x:u.x,z:u.z};let h=r.length-1;for(;h>0&&(r[h].lift!=null||r[h].reverse||((E=r[h-1])==null?void 0:E.lift)!=null||e.status==="Arriving"&&Z(r[h],e.bay)<4);)h--;if(!h||Z(r[h],e)<7||!e.route&&h<e.index)return!1;const p={type:"bin",x:r[h].x,z:r[h].z},v=(w,T)=>{const b=Z(w,T);return b<.1||Z(w,t)>2?0:((T.x-w.x)*(c.x-t.x)+(T.z-w.z)*(c.z-t.z))/b>1.6?1e3:0},g=Tr([...n,f,p])(f,p,v);if(!g||g.length<3||Z(g[0],e)>.38||!Vf(we(g,0),e)||!l(a(g)))return!1;const m=g.at(-1);if(Z(m,p)>.4)return!1;g[0]={x:e.x,z:e.z};const d=[...g,...r.slice(h+1)];return e.route?(e.route={points:d,len:IM(d)},e.s=0):(e.path?e.path=d:e.detour=d,e.index=1),!0}const Ho=new WeakMap,Ji=new WeakMap,Ks=new WeakMap,jn=new WeakMap,Pn=e=>!e.queued&&!e.done&&!e.loading&&e.status!=="Parked"&&!e.onRamp&&!(e.lift>.5),Qs=e=>{var t,n,i;return((t=e.route)==null?void 0:t.points)||e.detour||e.path||(e.status==="Leaving"?(n=e.road)==null?void 0:n.departure:(i=e.road)==null?void 0:i.arrival)};function DM(e,t,n){for(const i of e)if(i.officer=null,i.streets=n,!(i.ped||i.highway))for(const s of t)!s.cond||Z(i,s)>de[s.type].radius||(!i.officer||s.type==="trafficHQ")&&(i.officer=s)}function UM(e,t,n,i,s){var a;const r=Qs(e);let o;if((a=e.route)!=null&&a.points)o=we(r,e.s+n);else if(r!=null&&r[e.index]){let c=e;for(let l=e.index;l<r.length;l++){const u=r[l],f=Z(c,u);if(f>=n){o=we([c,u],n);break}n-=f,c=u}if(!o)return!1}else o={x:e.x+n*i,z:e.z+n*s,angle:e.angle};return t.some(c=>c!==e&&Pn(c)&&Math.cos(c.angle-o.angle)>.65&&Z(c,o)<ze(c)+ze(e)+.45)}function NM(e,t,n,i,s){var a;const r=Ho.get(e);if(!r||n>4.4+Math.max(0,ze(t)-1)||n<3.25||t.onRamp||t.lift>.5)return 1/0;const o=Ks.get(t);if((o==null?void 0:o.j)===e&&o.blocker&&Pn(o.blocker)&&r.cars.includes(o.blocker)&&Z(o.blocker,o)<.65&&!o.turned)return((a=jn.get(t))==null?void 0:a.j)!==e&&jn.set(t,{j:e,since:r.time}),jn.get(t).seen=r.time,Math.max(0,n-3.75);if(r.owner===t)return 1/0;if(!r.owner&&!r.occupied&&!r.reverse){if(UM(t,r.cars,n+3.4,i,s)){const c=jn.get(t);return!c||c.j!==e?jn.set(t,{j:e,since:r.time}):c.seen=r.time,Math.max(0,n-3.75)}return jn.delete(t),r.owner=t,r.age=0,1/0}return Math.max(0,n-3.75-Math.max(0,ze(t)-1))}function kM(e,t,n){var o,a;if(e.ped||e.highway)return;let i=Ho.get(e);i||Ho.set(e,i={age:0}),i.cars=t,i.age+=n,i.time=(i.time||0)+n;for(const c of t){const l=jn.get(c);(l==null?void 0:l.j)!==e||l.retryAt>i.time||!Pn(c)||!Qs(c)||!(i.time-l.seen<.5)||Z(c,e)>5||i.time-l.since<(e.officer?2:5)||(l.retryAt=i.time+(e.officer?3:6),Pd(c,e,e.streets,t)&&(jn.delete(c),Ks.delete(c)))}const s=t.filter(c=>Pn(c)&&Z(c,e)<3.3);if(i.occupied=s.length>0,i.owner&&(!t.includes(i.owner)||!Pn(i.owner)||Z(i.owner,e)>6.2||!s.includes(i.owner)&&i.age>1.8)&&(i.owner=null),i.reverse&&(!t.includes(i.reverse)||!Pn(i.reverse)||((o=Ji.get(i.reverse))==null?void 0:o.j)!==e)&&(i.reverse=null),i.reverse||e.walkPhase)return;const r=e.officer?e.officer.type==="trafficHQ"?.9:1.5:3;for(const c of s.sort((l,u)=>Z(u,e)-Z(l,e))){if(!Qs(c)||c.merging||c.mode||c.pause>0)continue;let l=Ji.get(c);if(!l||l.j!==e||Z(l,c)>.12){Ji.set(c,{j:e,x:c.x,z:c.z,still:0});continue}if(l.still+=n,l.still<r||l.hold>0)continue;const u=t.find(p=>p!==c&&Pn(p)&&Z(c,p)<ze(c)+ze(p)+1.25&&(p.x-c.x)*Math.sin(c.angle)+(p.z-c.z)*Math.cos(c.angle)>0&&Math.cos(c.angle-p.angle)<.75);if(!u)continue;const f=Ks.get(c);if((f==null?void 0:f.j)===e&&f.blocker===u&&Z(f,u)<.65)continue;let h=c;for(let p=0;p<4;p++){const v=t.find(g=>g!==h&&Pn(g)&&Qs(g)&&!g.mode&&!g.merging&&(g.v??g.velocity??0)<.3&&Math.cos(g.angle-h.angle)>.95&&Z(h,g)<ze(h)+ze(g)+.7&&(h.x-g.x)*Math.sin(h.angle)+(h.z-g.z)*Math.cos(h.angle)>0&&Math.abs((h.x-g.x)*Math.cos(h.angle)-(h.z-g.z)*Math.sin(h.angle))<.85);if(!v||((a=Ji.get(v))==null?void 0:a.hold)>0)break;h=v}if(Ld(h,.08,t)){h!==c&&Ji.set(h,{j:e,x:h.x,z:h.z,remaining:2.5,still:0,helper:!0}),h===c&&Ks.set(c,{j:e,blocker:u,x:u.x,z:u.z}),i.reverse=h,i.owner=null,l.remaining=4.6,l.still=0;break}}}function Ld(e,t,n){var r,o;const i=Qs(e);let s;if((r=e.route)!=null&&r.points){if(e.s<t||e.s-t<(e.route.entryLength||0))return;s={...we(i,e.s-t),s:e.s-t}}else{let a=e.index;for(;a>0&&i[a-1]&&Z(e,i[a-1])<.001;)a--;if(!a||!i[a-1]||i[a-1].reverse||(o=i[a])!=null&&o.reverse)return;const c=i[a-1];s={...we([c,e],Math.max(0,Z(e,c)-t)),index:a}}if(!(s.rise>.1||Math.cos(s.angle-e.angle)<.55||Es(e,s,n)||n.some(a=>a!==e&&!a.queued&&!a.done&&!(a.lift>1)&&Z(a,s)<Z(a,e)&&Z(a,s)<ze(e)+ze(a)+.28&&Math.abs((a.x-s.x)*Math.cos(s.angle)-(a.z-s.z)*Math.sin(s.angle))<1.1)))return s}function ql(e,t,n){const i=Ji.get(e);if(!i)return!1;const s=Ho.get(i.j);if(s.reverse!==e&&!(i.hold>0))return!1;if(e.braking=!0,"velocity"in e&&(e.velocity=0),"v"in e&&(e.v=0),i.hold>0)return i.hold-=t,!0;const r=Pn(e)&&!i.j.walkPhase&&Ld(e,1.35*t,n);if(r&&(i.remaining-=Z(e,r),Object.assign(e,r)),!r||i.remaining<=0||!i.helper&&Z(e,i.j)>3.85){s.reverse=null;const o=Ks.get(e);!i.helper&&o&&Z(e,i.j)>3.4&&(o.turned=Pd(e,i.j,i.j.streets,n)),i.hold=i.helper?4:1.2,!i.helper&&o&&o.turned&&(i.hold=.45),i.still=0}return!0}const zM=e=>e.type==="store"&&(e.special==="Hotel"||e.special==="Restaurant");function FM(e,t){const n=t.filter(zM);for(const i of e)for(const s of i.routes){s.venues=[];for(const r of n){let o=0,a=8,c;for(let l=1;l<s.points.length;l++){const u=s.points[l-1],f=s.points[l],h=f.x-u.x,p=f.z-u.z,v=Math.hypot(h,p);if(!v)continue;const g=Math.max(0,Math.min(v,((r.x-u.x)*h+(r.z-u.z)*p)/v)),m=o+g;if(o+=v,m<s.entryLength||m>s.len-s.exitLength)continue;const d=Math.hypot(u.x+h*g/v-r.x,u.z+p*g/v-r.z);d<a&&(c=m,a=d)}c!=null&&s.venues.push({venue:r,at:c})}s.venues.sort((r,o)=>r.at-o.at)}}function OM(e,t,n){var i;if(!(e.clock<15||!((i=t.route.venues)!=null&&i.length)))for(const{venue:s,at:r}of t.route.venues){if(r>t.s)break;if(n>=r)continue;const o=s.special==="Hotel"?"booked":"dined";!t[o]&&Ip(e,s)&&(t[o]=!0)}}function nl(e,t){if(e.length<12)return()=>e;const n=new Map,i=[],s=r=>Math.floor(r/8);for(const r of e){const{x:o,z:a,rx:c,rz:l}=t(r);for(let u=s(o-c);u<=s(o+c);u++)for(let f=s(a-l);f<=s(a+l);f++){const h=u*1024+f;n.has(h)||n.set(h,[]),n.get(h).push(r)}}return r=>n.get(s(r.x)*1024+s(r.z))??i}function Ab(e,t,n=1.45){let i=t,s=n;for(const r of e){if(!["road","path"].includes(r.type)||r.highway||r.cond===0)continue;const o=Math.cos(r.a),a=Math.sin(r.a),c=Math.max(-r.len/2,Math.min(r.len/2,(t.x-r.x)*o-(t.z-r.z)*a)),l=r.wide?2.48:1.38;for(const u of r.type==="road"?[-l,l]:[0]){const f=r.x+o*c+a*u,h=r.z-a*c+o*u,p=Math.hypot(f-t.x,h-t.z);p<s&&(i={x:f,z:h},s=p)}}return i}function BM(e){const t=e.filter(i=>i.type==="path"&&i.cond!==0),n=[];for(const i of e){if(i.type!=="road"||i.highway||i.cond===0)continue;const s=Math.cos(i.a),r=Math.sin(i.a);for(const o of t){const a=Math.sin(o.a-i.a);if(Math.abs(a)<.55)continue;const c=o.x-i.x,l=o.z-i.z,u=(c*r+l*s)/a;if(Math.abs(u)>o.len/2+.001)continue;const f=c*s-l*r+u*Math.cos(o.a-i.a);Math.abs(f)>i.len/2-1||i.toll&&Math.abs(f-i.toll.offset)<3||n.push({road:i,along:f})}}return n}function Id(e){return e.ped?[{x:e.x,z:e.z,a:-e.road.a,wide:e.road.wide}]:e.arms.map(({a:t,wide:n})=>{const s=e.arms.some(r=>r.wide&&Math.abs(Math.sin(r.a-t))>.5)?2.89:1.81;return{x:e.x+Math.cos(t)*s,z:e.z+Math.sin(t)*s,a:t,wide:n}})}function HM(e,t){var n;if(!((n=e.path)!=null&&n.length))return!1;for(const i of t)if(!(Math.hypot(e.x-i.x,e.z-i.z)>5))for(const s of i.stripes??Id(i)){const r=Math.cos(s.a),o=Math.sin(s.a),a=p=>(p.z-s.z)*r-(p.x-s.x)*o,c=p=>(p.x-s.x)*r+(p.z-s.z)*o,l=a(e),u=e.path.at(-1),f=s.wide?2.2:1.1;if(Math.abs(l)<f-.23||Math.abs(l)>f+.9||Math.abs(c(u))>.83||Math.abs(a(u))>=Math.abs(l))continue;let h=!1;for(let p=e.path.length-1;p>=Math.max(0,e.path.length-10);p--){const v=e.path[p];if(Math.abs(c(v))>1)break;if(a(v)*Math.sign(l)<.55){h=!0;break}}if(h)return i.stage==="red"&&(i.ped||i.walkPhase)&&i.elapsed<(s.wide?1.25:2.2)?!1:(i.request=!0,!0)}return!1}function VM(e,t){const n=e.map(o=>({o,c:Math.cos(o.a),s:Math.sin(o.a),half:o.len/2})),i=t.map(o=>({...o,c:Math.cos(o.a),s:Math.sin(o.a)})),s=nl(n,({o,c:a,s:c,half:l})=>({x:o.x,z:o.z,rx:Math.abs(a)*(l+.04)+2.85,rz:Math.abs(c)*(l+.04)+2.85})),r=nl(i,o=>({x:o.x,z:o.z,rx:3.25,rz:3.25}));return o=>{let a=.9,c=!1;for(const{o:l,c:u,s:f,half:h}of s(o)){const p=o.x-l.x,v=o.z-l.z;if(Math.abs(p*u-v*f)>h+.04)continue;const g=Math.abs(p*f+v*u);if(l.type==="path"){g<=.47&&(a=.45);continue}const m=l.highway?2.8:l.wide?2.76:1.66;if(!(g>m+.04)){if(l.highway)return 15;g<=m-.56?c=!0:a=Math.min(a,.5)}}if(!c)return a;for(const l of r(o)){const u=o.x-l.x,f=o.z-l.z;if(Math.abs(u*l.c+f*l.s)<=.45&&Math.abs(f*l.c-u*l.s)<(l.wide?2.8:1.7))return .48}return i.length?4.8:1.65}}const Cb=1200,Rb=[0,2,5,10];function Dd(e,t,n){const i=Math.cos(t.a),s=Math.sin(t.a),r=a=>(a.x-t.x)*i-(a.z-t.z)*s-n;let o=0;for(let a=1;a<e.length;a++){const c=e[a-1],l=e[a],u=r(c),f=r(l),h=Math.hypot(l.x-c.x,l.z-c.z);if(h>0&&u*f<=0&&Math.abs(u-f)>.75*h){const p=u/(u-f),v=c.x+p*(l.x-c.x),g=c.z+p*(l.z-c.z);if(Math.abs((v-t.x)*s+(g-t.z)*i)<(t.wide?2.4:1.25)&&!(c.lift||l.lift))return o+h*p}o+=h}}function Pb(e,t){return!t||t.road.fixed||t.road.highway||t.road.cond===0?"Choose a local street":t.road.toll?"This street already has a toll":Math.abs(t.along)>t.road.len/2-1.5?"Leave 1.5 m at each end":t.z<e.h.z+6||e.lights.some(n=>Math.hypot(t.x-n.x,t.z-n.z)<3)?"Move away from ramps and lights":e.entries.some(n=>n.routes.some(i=>Dd(i.points,t.road,t.along)!=null))?"":"Choose a street used by highway visitors"}function GM(e,t){const n=t.filter(i=>i.toll&&i.cond!==0);for(const i of e)for(const s of i.routes){s.gates=[];for(const r of n){const o=Dd(s.points,r,r.toll.offset);o!=null&&s.gates.push({at:o,road:r})}s.gates.sort((r,o)=>r.at-o.at)}}function WM(e){var t;return(t=e.gates)==null?void 0:t.find(n=>{var i;return((i=n.road.toll)==null?void 0:i.rate)>0&&n.road.cond!==0})}const Eo=new WeakMap,Lb=(e,t)=>{var n;return((n=Eo.get(e))==null?void 0:n[t])||0};function XM(e,t,n){var i,s;if(!(t.paid||!((s=(i=t.route)==null?void 0:i.gates)!=null&&s.length)))for(const{at:r,road:o}of t.route.gates){const a=o.toll;if(!(a!=null&&a.rate)||o.cond===0||n>=r||t.s<r)continue;const c=a.rate;t.paid=!0,a.count=(a.count||0)+1;const l=(t.x-o.x)*Math.sin(o.a)+(t.z-o.z)*Math.cos(o.a)<0?-1:1;Eo.has(a)||Eo.set(a,{}),Eo.get(a)[l]=a.count,a.earned=(a.earned||0)+c,a.month=(a.month||0)+c,e.money+=c,yn(e,"tolls",c),e.tollIncome=(e.tollIncome||0)+c;break}}function Ib(e,t,n=3){let i=null,s=n;for(const r of e){if(r.type!=="road"||r.highway||r.cond===0)continue;const o=t.x-r.x,a=t.z-r.z,c=Math.cos(r.a),l=Math.sin(r.a),u=Math.min(r.len/2,Math.max(-r.len/2,o*c-a*l)),f=$t(r,u,0),h=Math.hypot(t.x-f.x,t.z-f.z);h<s&&(s=h,i={road:r,along:u,...f,lamp:$t(r,u,(o*l+a*c<0?-1:1)*(r.wide?3.22:2.12))})}return i}function Gf(e){const t=-e.a;return{...$t(e,e.signal,0),ped:!0,road:e,arms:[{a:t,main:!0},{a:t+Math.PI,main:!0}]}}function Db(e,t,n,i){const s=e.filter(a=>a.units||["store","factory","company","farm"].includes(a.type)),r=n>=7&&n<10||n>=16&&n<20,o=[];for(const a of e){if(a.type!=="road"||a.highway)continue;let c=Math.min(40,t/24);for(const u of s)pe(a,u,13)&&(c+=u.units?u.units.reduce((f,h)=>f+Math.sqrt(h.locals||0)*.4+(h.family||[]).reduce((p,v)=>p+(i&&v.lastRideDay>=i-1?.4:1),0),0):u.type==="store"?6:14);const l=fs[a.surface||"asphalt"].capacity*(a.level||1)*(a.wide?1.5:1)*Math.max(.35,(a.cond??100)/100);a.flooded&&(c+=l*.9),a.load=Math.round(100*c*(r?1.45:.8)/l),(a.load>100||a.flooded)&&o.push(a)}return o}function yi(e,t){let n=1;if(!t.lift)for(const i of(e==null?void 0:e.busy)||[])pe(i,t)&&(n=Math.min(n,i.flooded?.4:Math.max(.33,100/i.load)));return n}function Ud(e){const t=e.find(o=>o.highway),n=new Map,i=pn(e,void 0,!0);for(const[o,a]of i)for(const c of a)n.set(c,{x:c.x,z:c.z,h:o.highway,ring:o.ring,links:new Set});for(const[o,a]of n)for(const c of o.edges){const l=n.get(c);if(!(a===l||Z(a,l)>.05)){l.h&&(a.h=!0),l.ring&&(a.ring=!0);for(const u of l.members||[c])n.set(u,a),(a.members??(a.members=new Set([o]))).add(u)}}for(const[o,a]of n)for(const c of o.edges)n.get(c)!==a&&a.links.add(n.get(c));const s=[...new Set(n.values())],r=[];for(const o of s){if(o.h||o.ring||o.links.size<3)continue;const a=[];for(const c of o.links){const l=Math.atan2(c.z-o.z,c.x-o.x);a.some(u=>Math.cos(u.a-l)>.96)||a.push({a:l,main:o.h?!!c.h:!1})}if(!(a.length<3)){if(!o.h){let c=a[0].a,l=1;for(const u of a)for(const f of a)Math.cos(u.a-f.a)<l&&(l=Math.cos(u.a-f.a),c=u.a);for(const u of a)u.main=Math.abs(Math.cos(c-u.a))>.78}r.some(c=>Z(c,o)<5)||r.push({x:o.x,z:o.z,highway:!!o.h,arms:a})}}for(const o of e)if(o.type==="road"&&o.cond!==0&&Number.isFinite(o.signal)){const a=Gf(o);r.some(c=>Z(a,c)<5)||r.push(a)}for(const{road:o,along:a}of BM(e)){const c=Gf({...o,signal:a});r.some(l=>Z(c,l)<5)||r.push({...c,road:o,automatic:!0})}for(const o of r){const a=new Map;for(const c of o.arms){const l=o.x+Math.cos(c.a)*.25,u=o.z+Math.sin(c.a)*.25,f=e.find(p=>p.type==="road"&&p.cond!==0&&Math.abs(Math.sin(p.a+c.a))<.08&&Math.abs((l-p.x)*Math.sin(p.a)+(u-p.z)*Math.cos(p.a))<.4&&Math.abs((l-p.x)*Math.cos(p.a)-(u-p.z)*Math.sin(p.a))<=p.len/2+.01);c.wide=!!(f!=null&&f.wide);const h=(f==null?void 0:f.surface)||"asphalt";a.set(h,(a.get(h)||0)+(c.wide?2:1))}o.surface=[...a.keys()].sort((c,l)=>a.get(l)-a.get(c)||fs[l].capacity-fs[c].capacity||c.localeCompare(l))[0],o.wide=o.arms.some(c=>c.wide),o.stripes=Id(o)}return{h:t,all:s,lights:r}}function Ub(e){const{h:t,all:n,lights:i}=Ud(e),s=[],r=new Map;for(const o of n){if(!o.h||!o.links.size||![...o.links].some(f=>!f.h&&f.z>o.z))continue;const a=[o],c=new Map([[o,null]]),l=[];for(const f of a){if(f!==o&&(f.h||f.links.size===1)){l.push(f);continue}for(const h of f.links)!c.has(h)&&!(f===o&&(h.h||h.z<=o.z))&&(c.set(h,f),a.push(h))}!l.length&&a.length>1&&l.push(a.at(-1));const u=[];for(const f of l.slice(0,20)){const h=[];for(let d=f;d;d=c.get(d))h.unshift({x:d.x,z:d.z});if(h.slice(1).reduce((d,x,_)=>d+Z(x,h[_]),0)<7||f.h&&h.at(-2).z<=f.z||!f.h&&c.get(f).links.size>=3&&Z(f,c.get(f))<7)continue;const v=f.h?f:o,g=f.h?h:h.concat(h.slice(0,-1).reverse());for(;g.length>3&&g[1].z<t.z+5.8;)g.splice(1,1);for(;g.length>3&&g.at(-2).z<t.z+5.8;)g.splice(-2,1);if(g[1].z<t.z+5.8||g.at(-2).z<t.z+5.8)continue;const m=Rd(g);if(!f.h){const d=(g.length-1)/2,x=g[d],_=g[d-1],M=Math.atan2(x.z-_.z,x.x-_.x),E=Math.min(.54,Z(_,x)*.45),w=Array.from({length:9},(T,b)=>{const S=M+Math.PI*(.5-b/8);return{x:x.x-E*Math.cos(M)+E*Math.cos(S),z:x.z-E*Math.sin(M)+E*Math.sin(S)}});m.splice(d,1,...w)}for(const d of[1,-1]){const x=Qc(m[0],m[1],t.z,d),_=Qc(m.at(-1),m.at(-2),t.z,d),M=Qn([x,...m.slice(1,-1),_],.86),E=tl(o.x,t.z,d,!0,x),w=tl(v.x,t.z,d,!1,_);r.set([o.x,d,1].join(),E),r.set([v.x,d,0].join(),w);const T=[...E,...M.slice(1,-1),...w],b=Os(T);u.push({side:d,points:T,len:b,tight:Z(x,m[1])<5,entryLength:Os(E),exitLength:Os(w),exit:w.at(-1).x,turn:f.h?null:Os(E)+Os(M)/2})}}u.length&&s.push({x:o.x,routes:u,index:0})}return GM(s,e),FM(s,e),{h:t,lights:i,entries:s,ramps:[...r.values()],streets:e.filter(o=>["road","circle","bridge"].includes(o.type)),posts:e.filter(o=>o.type==="trafficPost"||o.type==="trafficHQ"),bridges:e.filter(o=>o.type==="bridge"),time:0}}const Os=e=>e.slice(1).reduce((t,n,i)=>t+Z(n,e[i]),0);function qM(e,t){return(e.main??!0)!==t?"red":e.stage||"green"}const Nd=e=>e.highway?2.35:e.wide?2.1:1.3;function jM(e,t,n){var r;if(kM(e,t,n),e.main??(e.main=!0),e.stage??(e.stage="green"),e.elapsed=(e.elapsed||0)+n,e.ped){e.stage==="green"&&e.request&&e.elapsed>=3?(e.stage="amber",e.elapsed=0,e.request=!1):e.stage==="amber"&&e.elapsed>=1.2?(e.stage="red",e.elapsed=0,e.request=!1):e.stage==="red"&&e.elapsed>=4&&(e.stage="green",e.elapsed=0);return}if(e.stage==="green"&&e.request&&e.elapsed>=3){e.stage="amber",e.elapsed=0,e.walkPhase=!0,e.request=!1;return}if(e.walkPhase){e.stage==="amber"&&e.elapsed>=1.2?(e.stage="red",e.elapsed=0,e.request=!1):e.stage==="red"&&e.elapsed>=4&&(e.stage="green",e.elapsed=0,e.walkPhase=!1,e.main=!e.main);return}if(e.stage!=="green"){e.elapsed>=.85&&(e.stage==="amber"?e.stage="red":(e.main=!e.main,e.stage="green"),e.elapsed=0);return}let i=0,s=0;for(const o of t){if(o.queued||o.done||o.loading)continue;const a=e.x-o.x,c=e.z-o.z;if(Math.abs(a)>14||Math.abs(c)>14||o.lift>1)continue;const l=Math.sin(o.angle),u=Math.cos(o.angle);if(a*l+c*u<2||Math.abs(a*u-c*l)>Nd(e))continue;const f=e.arms.find(v=>l*Math.cos(v.a)+u*Math.sin(v.a)<-.91);if(!f)continue;const p=((r=e.officer)==null?void 0:r.type)==="trafficHQ"&&!o.returning&&["clinic","security","firehouse"].includes(o.kind)?9:(o.v??o.velocity??0)<.6?2:1;f.main===e.main?i+=p:s+=p}s&&e.elapsed>=(e.officer?Math.max(1.6,Math.min(7,3+i*.75-s)):Math.max(2.5,Math.min(10,4+i-s*.8)))&&(e.stage="amber",e.elapsed=0)}function Ar(e,t,n,i){let s=1/0;for(const r of e.lights){const o=r.x-t.x,a=r.z-t.z,c=o*n+a*i;if(c<2||c>15||Math.abs(o*i-a*n)>Nd(r))continue;const l=r.arms.find(f=>n*Math.cos(f.a)+i*Math.sin(f.a)<-.91);if(!l)continue;if(qM(r,l.main)==="green"){s=Math.min(s,NM(r,t,c,n,i));continue}const u=c-(r.highway?5:3.45);u>=-.05&&(s=Math.min(s,Math.max(0,u)))}return s}function Nb(e){return Array.from({length:144},(t,n)=>{const i=n%2?1:-1,s=n%4>=2;return{id:n,lane:n%4,side:i,outer:s,truck:s&&n%5===0,x:e.x+i*((Math.floor(n/4)*(e.len/36)+n%4*2.1+Math.sin(n*17)*1.4)%e.len-e.len/2),z:e.z+i*(s?1.94:.73),angle:i*Math.PI/2,v:6}})}function Wf(e,t,n,i){const s=Math.min(n,Math.sqrt(12*Math.max(0,i)));return e.v=Math.min(s,e.v+t*4),Math.min(Math.max(0,i),e.v*t)}function YM(e,t,n,i,s,r){const o=n.map(a=>a.filter(c=>c.v<4));for(const a of i){if(a.route||a.truck&&!a.shift&&!a.passing&&!(a.held>2))continue;const c=a.side;if(!a.shift){if(Math.abs(a.x-e.x)>e.len/2-24)continue;const h=t.some(d=>Math.abs(d.x-a.x)<30),p=a.lane^2,v=d=>{const x=(d.x-a.x)*c;return x>0&&x<16&&(d.v??d.velocity??0)<4};if(!(o[a.lane].some(v)||a.lane===3&&s.some(d=>Math.abs(d.z-a.z)<1&&v(d)))&&(h||!a.outer&&!a.passing||a.outer&&a.truck||a.outer&&!n[a.lane].some(d=>{const x=(d.x-a.x)*c;return d.truck&&x>4&&x<12}))||!a.outer&&(t.some(d=>Math.abs(d.x+13*c-a.x)<14)||n[p].some(d=>(d.truck||v(d))&&(d.x-a.x)*c>0&&(d.x-a.x)*c<15)))continue;const m=d=>{const x=(d.x-a.x)*c,_=x+((d.v??d.velocity??0)-a.v)*1.1,M=a.truck?1.5:0;return x>6+M&&_>4+M||x<-9-M&&_<-5-M};if(!n[p].every(m)||p===3&&s.some(d=>Math.abs(d.z-e.z-1.94)<1&&!m(d)))continue;a.shift={target:p,elapsed:0}}const l=a.shift;l.elapsed+=r;const u=Math.min(1,l.elapsed/1.1),f=a.outer?-1.21:1.21;a.z=e.z+c*((a.outer?1.94:.73)+f*u*u*(3-2*u)),a.angle=c*Math.PI/2-Math.atan2(f*6*u*(1-u),1.1*Math.max(4,a.v)),n[l.target].push(a),u===1&&(n[a.lane].splice(n[a.lane].indexOf(a),1),a.lane=l.target,a.outer=a.lane>=2,a.passing=!a.outer,a.shift=null)}}function kb(e,t,n,i=[],s){var f,h;const{h:r,entries:o}=e;if(!r||!n)return;DM(e.lights,e.posts||[],e.streets);const a=Math.ceil(n*20),c=n/a,l=[[],[],[],[]],u=i.filter(p=>(p.kind==="freight"||p.from===r.id||p.to===r.id)&&!p.queued&&p.kind);for(let p=0;p<a;p++){e.time+=c;for(const m of l)m.length=0;for(const m of t)m.route||l[m.lane].push(m);YM(r,o,l,t,u,c);const v=t.filter(m=>m.route).concat(i);for(const m of e.lights)jM(m,v,c);const g=v.filter(m=>m.route&&m.mergeWait>3);for(const m of l){m.sort((d,x)=>(d.x-x.x)*d.side);for(let d=0;d<m.length;d++){const x=m[d],_=m[(d+1)%m.length];if(x.shift&&l[x.shift.target]===m)continue;let M=(_.x-x.x)*x.side;if(d===m.length-1&&(M+=r.len),M-=2.35+(_.truck?.6:0)+(x.truck?.6:0),x.shift)for(const S of l[x.shift.target]){const y=(S.x-x.x)*x.side;S!==x&&y>0&&(M=Math.min(M,y-(S.truck?2.95:2.35)-(x.truck?.6:0)))}if(x.lane===3||((f=x.shift)==null?void 0:f.target)===3)for(const S of u)Math.abs(S.z-x.z)<1.04&&S.x>x.x&&(M=Math.min(M,S.x-x.x-(x.truck?3.75:3.15)));const E=x.outer&&g.some(S=>{const y=(S.route.exit-x.x)*x.side;return S.lane===x.lane&&y>9&&y<31}),w=x.v;let T=E?4.5:x.truck?6.5:x.outer?7:10;_!==x&&_.v<T&&M<14&&(T=Math.min(T,_.v+Math.max(0,M-1)*.65));const b=Wf(x,c,T,M);if(x.held=x.v<1?(x.held||0)+c:0,x.braking=x.v<w-.01||x.v<1,x.outer&&!x.truck&&!x.shift){const S=o.find(y=>{const A=(y.x-x.x)*x.side-13;return A>=0&&A<b&&(!y.next||e.time>=y.next)});if(S&&!u.some(y=>Math.abs(y.x-S.x)<13&&Math.abs(y.z-r.z)<10)&&!t.some(y=>y.entry===S&&y.s<20)&&!v.some(y=>y.entry===S&&y.v<.2&&y.s<40)&&v.filter(y=>y.entry===S).length<3){const y=S.routes.filter(k=>k.side===x.side),A=k=>v.reduce((I,H)=>I+(H.route===k?H.v<1?5:1:0),0);let L=y[S.index%y.length];for(const k of y)A(k)<A(L)&&(L=k);if(L.tight&&v.some(k=>{var I;return k.entry===S&&k.route.len-k.s>k.route.exitLength-4||((I=k.route)==null?void 0:I.exit)===L.exit&&k.route.len-k.s>k.route.exitLength-4&&k.route.len-k.s<k.route.exitLength+6})){x.x+=x.side*b;continue}S.index++,x.braking=!1,x.route=L,x.mergeWait=0,x.paid=!1,x.booked=x.dined=!1,x.entry=S,x.s=0,x.x=x.route.points[0].x,x.merging=!1;const D=((h=WM(x.route))==null?void 0:h.road.toll.rate)||0;S.next=e.time+(e.interval??4)+D*.85;continue}}x.x+=x.side*b,(x.x-r.x)*x.side>r.len/2&&(x.x-=x.side*r.len)}}for(const m of t){if(!m.route||ql(m,c,v))continue;const d=m.route,x=Math.sin(m.angle),_=Math.cos(m.angle),M=d.len-m.s;let E=m.lift>1?1/0:Ar(e,m,x,_);const w=M-d.exitLength;if(w>3.6&&w<11&&u.length){const y=we(d.points,d.len-d.exitLength);u.some(A=>A.onRamp&&(A.order==="incoming"||A.from===r.id)&&Z(A,y)<7)&&(E=Math.min(E,w-3.6))}if(!m.merging&&M<=7.25){const y=M/7;if(l[m.lane].some(A=>Math.abs(A.x+m.side*y*A.v-d.exit)<(A.truck?5.1:4.45))||t.some(A=>{var L;return A!==m&&A.merging&&((L=A.route)==null?void 0:L.exit)===d.exit})){m.mergeWait=(m.mergeWait||0)+c,m.v=0;continue}m.mergeWait=0,m.merging=!0}E=Math.min(E,Er(m,v));const T=d.turn&&Math.abs(m.s-d.turn)<1.7,b=m.s;m.s+=m.merging?7*c:Wf(m,c,T?1.25:4.2*yi(e,m),E);const S=we(d.points,m.s);if(S.lift=S.rise||ys(e.bridges,S,S.angle),!m.merging&&Es(m,S,v)){m.s=b,m.v=0;continue}s&&XM(s,m,b),s&&OM(s,m,b),Object.assign(m,S),m.onRamp=m.s<d.entryLength||d.len-m.s<d.exitLength,m.s>=d.len&&(m.route=null,m.entry=null,m.angle=m.side*Math.PI/2,m.v=7,m.merging=!1,m.lift=m.slope=0,m.onRamp=!1)}}}const ZM=24,Xa=e=>e.slice(1).reduce((t,n,i)=>t+Z(n,e[i]),0);function kd(e){const t=e.filter(i=>i&&!i.queued&&!i.done&&!(i.lift>.5)&&(i.v??i.velocity)<2);function n(i,s){const r=s.x-i.x,o=s.z-i.z,a=Math.hypot(r,o);if(a<.01)return 0;let c=0;for(const l of t){const u=l.x-i.x,f=l.z-i.z,h=u*r+f*o;h>=0&&h<a*a&&Math.abs(u*o-f*r)<1.6*a&&Math.sin(l.angle)*r+Math.cos(l.angle)*o>0&&(c+=9)}return c}return n}function JM(e,t,n,i=[],s=!1){const r=kd(i),o=1+i.filter(l=>(l==null?void 0:l.cab)&&l.queued).length*.5;let a;const c=new Map;return(l,u,f,h=!1,p=!1)=>{const v=n(f),g=[l.x,l.z,u.id,f.id,h,p].join("/");if(!c.has(g)){let _=Z(l,v)<=(h&&s?14:ZM)?t(l,v):null,M;if(!_){a??(a=Tr(e));const E=a(u,f,r);if((E==null?void 0:E.length)>1){const w=Xa(E),T=E.slice(1).reduce((y,A,L)=>y+r(E[L],A),0),b=t(l,E[0]),S=t(E.at(-1),v);b&&S&&w>4&&(p&&!h||Xa(b)+Xa(S)+(w+T)*.36+5+(h?o*2:0)<Z(l,v))&&(_=b,M={points:E,len:w,drop:S})}}p||(_??(_=t(l,v))),c.set(g,_?{foot:_,car:M}:null)}const m=c.get(g);if(!m)return null;const{foot:d,car:x}=m;return{path:d.slice(),car:x&&{...h?{cab:!0,wait:o}:{},route:{points:x.points,len:x.len},drop:x.drop.slice(),s:0,v:0,queued:!0,scale:.82,...we(x.points,0)}}}}function zb(e,t,n,i,s){var c;const r=e.shopCar;if(!r||(c=e.path)!=null&&c.length||!t)return;if(r.queued){if(r.cab&&(e.activity="Waiting for a cab",r.wait=Math.max(0,r.wait-t),r.wait||i.filter(l=>l.cab&&!l.queued&&!l.done).length>=4))return;if(i.some(l=>l!==r&&!l.done&&!l.queued&&Z(l,r)<3)){r.cab||(e.activity=r.schoolBus?"Waiting for school bus":"Waiting for a ride");return}r.queued=!1,e.activity=r.schoolBus?"On school bus":r.cab?"In a cab":"In a car"}const o=Math.ceil(t*20),a=t/o;for(let l=0;l<o;l++){if(ql(r,a,i)){e.x=r.x,e.z=r.z;continue}const u=Math.min(Er(r,i),Ar(n,r,Math.sin(r.angle),Math.cos(r.angle)));r.v=Math.min((r.schoolBus?5:8)*yi(n,r),r.v+a*4,Math.sqrt(12*u));const f=Math.min(r.route.len,r.s+Math.min(u,r.v*a)),h=we(r.route.points,f);if(h.lift=ys(s,h,h.angle),Es(r,h,i)){r.v=0;break}if(Object.assign(r,h,{s:f}),e.x=r.x,e.z=r.z,f>=r.route.len){r.done=!0,r.schoolBus&&(e.schoolRides=(e.schoolRides||0)+1),r.cab&&(e.cabTrips=(e.cabTrips||0)+1),e.activity="Walking",e.path=r.drop,delete e.shopCar;break}}}const jl=e=>e.clock>=19&&e.clock<22&&Pi(e.day)!==3&&!Ne(e.weather),Dn=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z),il=e=>{var t;return((t=e.units)==null?void 0:t.some(n=>n.occupied))&&e.cond>0},Xf=["mango","pistachio","strawberry","chocolate"],qf=[["Try my mango scoop?","Only if you try mine!"],["Another walk before we go?","Just us and the streetlights."],["Same place next week?","It's a date."],["You’ve got some on your nose.","And you stole my last bite!"]];function zd(e){var i;if(!jl(e)){delete e.cart;return}const t=e.objects.filter(s=>s.type==="road"&&!s.highway&&!s.ring&&s.cond>0&&s.len>=5);if(((i=e.cart)==null?void 0:i.day)===e.day&&t.some(s=>s.id===e.cart.road)&&e.objects.some(s=>s.id===e.cart.home&&il(s)))return;delete e.cart;const n=e.objects.filter(il);for(let s=0;s<Math.min(n.length,12);s++){const r=n[(s+e.day-1)%n.length],o=Kt(r).entrance;for(const a of t){const c=Math.cos(a.a),l=Math.sin(a.a),u=o.x-a.x,f=o.z-a.z,h=u*c-f*l,p=u*l+f*c;if(Math.abs(h)>a.len/2+1||Math.abs(p)>5)continue;const v=p<0?-1:1,g=a.wide?2.54:1.44;for(const m of[1.75,-1.75,0,3,-3]){const d=h+m;if(Math.abs(d)>a.len/2-2||Math.abs(d+(m>=0?2.21:-2.21))>a.len/2-.4)continue;const x=$t(a,d,v*g),_=[1.23,2.21].map(M=>$t(a,d+(m>=0?M:-M),v*g));if(!e.objects.some(M=>M!==a&&[x,..._].some(E=>pe(M,E,M.len?.4:.25)))){e.cart={...x,a:a.a+(v>0?Math.PI:0),road:a.id,home:r.id,spots:_,day:e.day,flavour:Xf[(e.day-1)%Xf.length]};return}}}}}function $M(e,t,n){var a;if(!e.community)return;zd(e);const i=e.cart,s=e.day*24+Math.floor(e.clock),r=e.clock>=21&&e.patrolRound!==s,o=i&&e.clock<21&&e.vanDay!==e.day;if(!(!r&&!o))for(const c of["icecream","patrol"]){const l=c==="patrol";if(!(l?r:o)||(a=e.trips)!=null&&a.some(f=>f.kind===c))continue;const u=e.objects.filter(il).sort((f,h)=>i?Dn(f,i)-Dn(h,i):0);if(l&&u.length){const f=(e.day-1+Math.floor(e.clock)-21)%u.length;u.push(...u.splice(0,f))}for(const f of e.objects){let h=0;if(!f.cond||!(l?f.type==="security":["store","nightmarket"].includes(f.type)&&!f.abandoned))continue;let p;const v=u.find(m=>{var d;return Dn(f,m)>3&&(l||Dn(f,m)<90)&&h++<8&&((d=p=t()(f,m))==null?void 0:d.length)>1});if(!v)continue;const g=n(e,c,f,v,p);g.shift=e.day,l?e.patrolRound=s:e.vanDay=e.day;break}}}function KM(e,t,n){var o,a,c,l;if(!e.community)return;zd(e);const i=e.cart;if(!i||i.pair||e.dateDay===e.day||e.clock>=21||((o=e.festival)==null?void 0:o.status)==="live")return;const s=t.filter(u=>u.age>=18&&!u.movingIn&&!u.ride&&(!(u.meeting>=e.day*24+Math.floor(e.clock))||u.partner)&&u.plan!=="Working"&&Dn(u,i)<25),r=[];for(const u of s)for(const f of s){if(u.id>=f.id)continue;const h=u.spouse===f.id&&f.spouse===u.id;if(u.meeting&&u.partner!==f.id||f.meeting&&f.partner!==u.id||!h&&(u.spouse||f.spouse||u.home===f.home||!u.home||!f.home||Math.abs(u.age-f.age)>15||(a=u.parents)!=null&&a.includes(f.id)||(c=f.parents)!=null&&c.includes(u.id)||(l=u.parents)!=null&&l.some(v=>{var g;return(g=f.parents)==null?void 0:g.includes(v)})))continue;const p=(u.relations[f.id]||0)+(f.relations[u.id]||0);!h&&p<0||r.push({a:u,b:f,score:(h?200:0)+p-Dn(u,i)-Dn(f,i)+(u.id*7+f.id*3+e.day*11)%17})}for(const{a:u,b:f}of r.sort((h,p)=>p.score-h.score).slice(0,4)){const h=[u,f].map((p,v)=>{const g=e.objects.find(d=>d.id===p.dest),m=g&&!g.len&&pe(g,p)?Kt(g).entrance:{x:p.x,z:p.z};return{start:m,path:n(m,i.spots[v])}});if(!h.some(p=>!p.path)){i.pair=[u.id,f.id],e.dateDay=e.day;for(const[p,v]of[u,f].entries()){const g=p?u:f;delete v.meeting,Object.assign(v,h[p].start,{path:h[p].path,dest:i.road,activity:"Walking",plan:"Ice cream date",why:"Meeting "+g.name+" for "+i.flavour+" ice cream",seat:!1,partner:null,chosen:e.day*24+Math.floor(e.clock),until:e.day*24+21})}break}}}function QM(e,t){const n=e.cart;if(!(n!=null&&n.pair)||!jl(e))return;const i=n.pair.map(o=>t.find(a=>a.id===o));if(i.some(o=>{var a;return(o==null?void 0:o.plan)!=="Ice cream date"||((a=o.path)==null?void 0:a.length)||!o.path}))return;for(const[o,a]of i.entries()){const c=i[1-o];a.partner=c.id,a.activity="Eating ice cream",!n.served&&(a.relations[c.id]=Math.min(100,(a.relations[c.id]||0)+4),a.mood=Math.min(20,(a.mood||0)+3),Ce(a,e.day,"Shared "+n.flavour+" ice cream with "+c.name))}if(n.served)return;n.served=!0;const[s,r]=qf[(e.day-1)%qf.length];e.chat={speaker:i[0].id,listener:i[1].id,question:s,reply:r,start:e.day*24+e.clock,date:!0}}const Bs=[["Just out for a stroll? Time to head in.","I’ll take the short way home."],["The street is getting quiet. Head home?","Yes, I was just getting some air."],["Getting late. Can you make your way home?","Sure. My place is just up ahead."],["All okay? Best get home for the night.","All good. Thanks for checking."],["Still wandering? Let’s call it a night.","I did lose track of time. Good night!"],["Heading anywhere? If not, time to turn back.","Just stretching my legs. I’ll turn back."],["Could you head inside now, please?","Of course. Have a quiet shift!"],["That’s a long walk for this hour. Home next?","Yes. I’ll see you on tomorrow’s round."],["One last lap? Better get back home.","You caught me. That was my last one."],["Time to wind down. Safe walk home!","Thanks, officer. Good night."]],t1=new Set(["Night stroll","Walking the sidewalk","Strolling"]);function e1(e,t,n){var r;if(t.queued||t.done||e.clock<21||e.day!==t.shift)return;const i=e.incident;if((i==null?void 0:i.service)==="security"&&!i.safe&&e.clock>=(i.opens||0)){const o=e.objects.find(a=>a.id===i.target);o&&Dn(o,t)<5&&(i.safe=!0,i.response="Night patrol on scene")}const s=e.day*24+e.clock;if(!(s<(((r=e.patrolChat)==null?void 0:r.start)??-1/0)+.8))for(const o of n){if(!t1.has(o.plan)||o.shopCar||o.meeting>=Math.floor(s)||o.partner!=null||o.ride||o.movingIn||Dn(t,o)>5||["Home","Sheltering","Working","Blocked"].includes(o.activity)||["Home","Sheltering","Working"].includes(o.plan)||o.warnedNight===e.day)continue;const a=e.objects.find(g=>g.id===o.home);if(!a)continue;const c=e.objects.find(g=>g.id===o.dest);if(c&&!c.len&&pe(c,o)&&!["park","bench","nightmarket"].includes(c.type))continue;const l=c&&!c.len&&pe(c,o)?Kt(c).entrance:o,u=ti(e.objects,l,Kt(a).entrance,.12,2e3);if(!u)continue;delete o.meeting,Object.assign(o,{x:l.x,z:l.z,partner:null,path:u,plan:"Home",dest:a.id,seat:!1,activity:"Walking",why:"Asked to head home by the night patrol",warnedNight:e.day,until:e.day*24+24});const f=e.patrolLines||0,h=Bs[f%Bs.length][0],p=Bs[(f+Math.floor(f/Bs.length))%Bs.length][1];e.patrolLines=f+1,t.message=h,t.spoke=e.clock,Ce(o,e.day,"Night patrol — "+h+" "+p);const v={start:s,base:t.base,listener:o.id,name:o.name.split(" ")[0],x:t.x,z:t.z,question:h,reply:p};e.patrolChat=v,e.patrolLog=[v,...e.patrolLog||[]].slice(0,8);return}}const _n={teahouse:{hours:[19,20,21,22,23],capacity:8,fee:4,plays:["Ginger chai","Cardamom tea","Bun butter jam","Samosas","Filter coffee"]},nightmarket:{hours:[18,19,20,21,22],capacity:8,fee:5,plays:["Masala dosa","Mango kulfi","Chilli noodles","Grilled corn","Pani puri"]},theatre:{hours:[17,20,22],capacity:8,fee:12,plays:["The Glass Orchard","A Letter at Dusk","The Last Ferry"]},cinema:{hours:[14,18,21],capacity:10,fee:8,plays:["Moonbound","The Azure Coast","Cloud Racers"]},comedy:{hours:[19,21],capacity:6,fee:6,plays:["Open Mic","Rent Day Laughs","The Late Set"]}},mr=e=>_n[e.type].capacity+((e.level||1)-1)*2,Fd=e=>e.day*24+Math.floor(e.clock);function os(e,t){var n;return t.cond>0&&((n=t.show)==null?void 0:n.stamp)===Fd(e)?t.show:null}function Od(e,t,n){t.boxOffice=(t.boxOffice||0)+n,e.showIncome=(e.showIncome||0)+n,e.money+=n,yn(e,"shows",n)}function Fb(e){let t=0;for(const n of e.objects){const i=_n[n.type];if(!i||!n.cond||os(e,n))continue;const s=i.hours.indexOf(Math.floor(e.clock));if(s<0)continue;const r=i.fee+((n.level||1)-1)*2;n.show={stamp:Fd(e),title:i.plays[(e.day+s)%i.plays.length],audience:[],income:r},n.performances=(n.performances||0)+1,Od(e,n,r),t+=r}return t}function n1(e,t,n){const i=os(e,t);if(!i)return-1;const s=i.audience.indexOf(n.id);return s>=0?s:i.audience.length>=mr(t)?-1:(i.audience.push(n.id),i.income+=3,Od(e,t,3),n.mood=Math.min(20,(n.mood||0)+2),i.audience.length-1)}function i1(e,t){const n=Math.ceil(mr(e)/2);if(["nightmarket","teahouse"].includes(e.type)){const i=Math.ceil(n/2);return[(Math.floor(t/2)%i-(i-1)/2)*(5.5/i)+(t%2?.55:-.55),t>=i*2?1.92:.68]}return[(t%n-(n-1)/2)*.78,(e.type==="comedy"?.54:.86)+Math.floor(t/n)*.94]}function sl(e,t){var n;if(e.money+=t,(n=e.economy)!=null&&n.month){yn(e,"festival",t);const i=e.economy.month;i.events=(i.events||0)+t}}const jf=[{unlock:3e3,special:"Street festivals"},{unlock:5e3,special:"Citywide festivals"}],s1=["Lantern Night","Harvest Fair","Street Dance","Festival of Colours","Summer Lights"],Bd=e=>e.type==="road"&&!e.highway&&!e.fixed&&e.cond>0&&e.len>=4,Yf=(e,t)=>e[Math.floor(t()*e.length)];function r1(e,t,n=Math.random){if(!(e.peak>=jf[0].unlock)||e.festival||e.day<(e.nextFestival||0))return;const i=e.objects.filter(Bd),s=t.filter(f=>f.age>=18);if(!i.length||!s.length)return;const r=e.peak>=jf[1].unlock&&(!e.cityOffered||n()<.45);r&&(e.cityOffered=!0);const o=Yf(s,n),a=e.objects.find(f=>f.id===o.home)||o;i.sort((f,h)=>Math.hypot(f.x-a.x,f.z-a.z)-Math.hypot(h.x-a.x,h.z-a.z));const l=[i[0]];if(r)for(;l.length<Math.min(4,i.length);){const f=h=>Math.min(...l.map(p=>Math.hypot(p.x-h.x,p.z-h.z)));l.push(i.filter(h=>!l.includes(h)).sort((h,p)=>f(p)-f(h))[0])}const u=Yf(s1.filter(f=>{var h;return f!==((h=e.lastFestival)==null?void 0:h.title)}),n);return e.festival={title:u,city:r,organizer:o.id,host:o.name,sites:l.map(f=>f.id),status:"request",day:e.day+3,fee:(r?5:1)*(2e3+250*Math.floor(n()*5)),guests:[]}}function Zf(e,t,n){return(e.city?5:1)*(t==="safety"?[250,750,1500]:[0,500,1100])[n]}function o1(e,t,n){const i=Zf(e,"safety",t)+Zf(e,"publicity",n);return{cost:i,net:e.fee-i,turnout:[.28,.55,.87][n],risk:Math.max(2,[36,13,2][t]+n*9-t*5)}}function Ob(e,t,n,i=1,s=1){if(!t||e.festival!==t||t.status!=="request"||e.day>=t.day)return!1;if(!n)return delete e.festival,e.nextFestival=e.day+5,!0;if(![i,s].every(o=>[0,1,2].includes(o)))return!1;const r=o1(t,i,s);return r.net<0&&e.money+r.net<0?!1:(sl(e,r.net),Object.assign(t,r,{safety:i,publicity:s,status:"booked"}),!0)}function qa(e,t,n){return e.lastFestival={title:t.title,result:n,day:e.day,count:t.guests.length,net:t.net||0},e.nextFestival=e.day+(t.city?14:9),delete e.festival,n}function Bb(e,t,n=Math.random){const i=e.festival;if(!i){const s=r1(e,t,n);return s?s.host+" requests a festival permit":void 0}if(i.sites=i.sites.filter(s=>e.objects.some(r=>r.id===s&&Bd(r))),!i.sites.length)return i.net&&sl(e,-i.net),i.net=0,qa(e,i,"Venue lost · permit cancelled");if(!(e.day<i.day)){if(i.status==="request")return qa(e,i,"Request expired");if(e.day>i.day||e.clock>=21){const s=i.guests.length>0&&n()*100<i.risk;i.guests.length&&!s&&(e.successfulFestivals=(e.successfulFestivals||0)+1);const r=s?i.city?5e3:1e3:0;sl(e,-r),i.net-=r;const o=new Set(i.guests);for(const a of t)o.has(a.id)&&(a.mood=Math.max(-20,Math.min(20,(a.mood||0)+(s?-3:3))));return qa(e,i,o.size?s?"Crowd trouble · cleanup ₹"+r:"Celebration complete · mood +3":"No visitors")}if(Ne(e.weather)&&i.status==="booked")return i.day++,i.title+" postponed by rain";if(e.clock>=16&&i.status==="booked")return i.status="live",i.title+" has started"}}function a1(e,t,n,i,s){const r=e.festival;if((r==null?void 0:r.status)!=="live"||t.id!==r.organizer&&s>=r.turnout)return;const o=i.filter(v=>r.sites.includes(v.id)),a=o[Math.floor(t.id*.754877666%1*o.length)];if(!a)return;const c=Math.cos(a.a),l=Math.sin(a.a),u=n.x-a.x,f=n.z-a.z;if(!r.city&&Math.hypot(Math.max(0,Math.abs(u*c-f*l)-a.len/2),u*l+f*c)>24)return;const h=(t.id*.61803399%1-.5)*Math.min(18,a.len-1),p=(t.id%2?1:-1)*(a.wide?2.48:1.45);return{b:a,action:"Festival",why:r.title,point:{x:a.x+h*c+p*l,z:a.z-h*l+p*c}}}function Hd(e){var n,i;const t=e.objects.filter(s=>s.type==="bank"&&s.cond>0);for(const s of e.objects)for(const r of s.units||[]){if(!r.occupied||!((n=r.family)!=null&&n.length)){delete r.account;continue}const o=r.family[0].id;((i=r.account)==null?void 0:i.owner)!==o&&(r.account={owner:o,cash:0,savings:0});const a=t.slice().sort((c,l)=>Z(s,c)-Z(s,l))[0];r.account.bank=a==null?void 0:a.id}}function c1(e){Hd(e);for(const t of e.objects)for(const n of t.units||[]){const i=n.account;if(!i)continue;const s=n.family.reduce((a,c)=>a+(c.age<18?0:c.shiftPay??(c.job?118+(c.degree?45:c.diploma?15:0):76)),0);for(const a of n.family)delete a.shiftPay;const r=s-16*n.family.length-Math.round(n.rent/30),o=i.savings;if(i.cash+=r,i.bank){if(i.cash>0){const a=Math.floor(Math.max(0,r)*.65);i.cash-=a,i.savings+=a}else if(i.cash<0){const a=Math.min(-i.cash,i.savings);i.cash+=a,i.savings-=a}(e.day-1)%30===0&&(i.savings+=Math.floor(o*.005))}i.cash=Math.max(0,i.cash),i.income=s,i.costs=s-r,i.change=i.savings-o}}function Hb(e,t){return e.objects.flatMap(n=>(n.units||[]).flatMap((i,s)=>i.account&&(!t||i.account.bank===t.id)?[{home:n,i:s,name:i.family[0].name,...i.account}]:[]))}const l1=new Set(["tree","bench","fence","lamp","gate","circle","bridge","company","factory"]);function Yl(e){return de[e.type].line||l1.has(e.type)?null:e.type==="flat"&&e.roomsPerFloor?"apartment":e.type}function rl(e,t,n=1){const i=Yl(t);if(!i)return;const s=e.purchases??(e.purchases={});s[i]=(s[i]||0)+n}function u1(e){if(!e.purchases){e.purchases={};for(const t of e.objects)rl(e,t);for(const t of e.zones||[])t.investor||rl(e,{type:t.kind==="store"?"store":"flat",roomsPerFloor:t.kind==="apartment"?5:0},t.plots.length)}}function ol(e,t,n=1){var o;const i=Yl(t),s=e.economy?Ms(t):ml(t);if(!i)return s*n;const r=((o=e.purchases)==null?void 0:o[i])||0;return Math.round(s*n+Math.round(s/20)*(r*n+n*(n-1)/2))}function f1(e,t){var i;const n=Yl(t);n&&((i=e.purchases)!=null&&i[n])&&e.purchases[n]--}const Vd={tree:["Could we plant a tree where I can watch birds?",80],bench:["I’d love somewhere to sit on my walk home.",100],lamp:["Could we light up the street for evening walks?",140],park:["Could we have a park for everyone to meet in?",900],store:["Could I get groceries closer to home?",1200],security:["Can we get a guard nearby for the night shift?",800]},h1={Gardener:"tree",Reader:"bench",Runner:"park",Host:"store",Explorer:"lamp"},Gd=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z)<=(t.type==="store"?Ep:12);function d1(e){var i;const t=e.objects.find(s=>{var r;return s.id===((r=e.request)==null?void 0:r.home)}),n=(i=t==null?void 0:t.units)==null?void 0:i.flatMap(s=>s.family||[]).find(s=>s.id===e.request.resident);return n?{home:t,resident:n}:null}function Vb(e){if(!e.community||e.request&&d1(e)||(delete e.request,e.day<(e.nextRequestDay||0)))return;const t=[];for(const n of e.objects.filter(i=>i.units)){const i=n.units.flatMap(r=>r.family||[]);if(!i.length)continue;const s=e.objects.filter(r=>Gd(n,r));for(const r of Object.keys(Vd)){if(e.economy&&md({type:r})>(e.peak||0)||s.some(h=>h.type===r&&h.cond>0))continue;const o=i.filter(h=>{var p;return!((p=h.fulfilledWishes)!=null&&p.includes(r))});if(!o.length)continue;const a=o.filter(h=>h.id!==e.lastRequester),c=a.length?a:o,l=c.find(h=>h1[h.interest]===r),u=l||c[(e.day+c.length-1)%c.length],f=(u.id===e.lastRequester?-30:0)+(l?4:0)+(r===e.lastWish?-20:2)+(e.money>=ol(e,{type:r})?6:0)-Math.log(ol(e,{type:r}));t.push({home:n.id,resident:u.id,type:r,score:f})}}t.length&&(e.request=t.sort((n,i)=>i.score-n.score)[0])}function Wd(e,t,n){const i=e.request;if(!i||i.resident!==t.id||i.type!==n.type||n.cond<=0)return!1;const s=e.objects.find(r=>r.id===i.home);return!!s&&Gd(s,n)}function p1(e,t,n){if(!Wd(e,t,n))return;const i=Vd[n.type][1];e.money+=i,t.mood=Math.min(20,t.mood+6),e.thanks={name:t.name,type:n.type,reward:i,day:e.day},e.favours=(e.favours||0)+1,(t.fulfilledWishes??(t.fulfilledWishes=[])).push(n.type),e.lastRequester=t.id,e.lastWish=n.type,e.nextRequestDay=e.day+1,delete e.request}const m1=e=>Math.max(0,(e.sales||0)-(e.salesPaid||0)),g1=e=>Math.floor((e.rentEarned||0)+1e-9);function v1(e){let t=0,n=e.salesCollected||0,i=0,s=0,r=0;for(const c of e.objects){t+=zp(c),n+=m1(c);for(const l of c.units||[])r++,l.occupied&&(i+=l.rent,s++)}const o=g1(e),a=Math.round((e.rentEarned||0)+(e.collected||0));return{upkeep:t,sales:n,monthlyRent:i,occupied:s,total:r,available:o,rent:a,ferries:e.ferryIncome||0,tolls:e.tollIncome||0,shows:e.showIncome||0,net:a+n+(e.ferryIncome||0)+(e.tollIncome||0)+(e.showIncome||0)-t}}function x1(e){if(e.economy)return oS(e);const{rent:t,sales:n,upkeep:i,net:s,shows:r,tolls:o,ferries:a}=v1(e),c=(e.day-1)/30;e.money+=s-(e.collected||0)-(e.salesCollected||0)-r-o-a,e.statements=[{month:c,rent:t,sales:n,upkeep:i,net:s,...a?{ferries:a}:{},...r?{shows:r}:{},...o?{tolls:o}:{}},...e.statements||[]].slice(0,12),e.ferryIncome=0,e.tollIncome=0;for(const l of e.objects)l.toll&&(l.toll.month=0);e.showIncome=0,e.rentEarned=0,e.collected=0,e.salesCollected=0;for(const l of e.objects)(l.sales||l.salesPaid)&&(l.sales=l.salesPaid=0);return s}function Gb(e,t){e.lastBuild={id:t.id,cost:t.capital??ol(e,t),until:e.day*24+e.clock+2},rl(e,t)}function y1(e){var i,s;const t=e.lastBuild;if(!t||e.day*24+e.clock>t.until)return;const n=e.objects.find(r=>r.id===t.id);if(!(!n||n.fixed||uM(e,n)||n.performances||n.visits||n.sales||(i=n.cars)!=null&&i.length||n.level>1||(s=n.units)!=null&&s.some(r=>r.occupied||r.quality>1)))return n}function Wb(e){var n;const t=y1(e);return t?(e.objects.splice(e.objects.indexOf(t),1),((n=e.shuttle)==null?void 0:n.id)===t.id&&delete e.shuttle,f1(e,t),e.money+=e.lastBuild.cost,e.economy&&(e.economy.capital=Math.max(0,e.economy.capital-e.lastBuild.cost)),delete e.lastBuild,!0):!1}const Zl=Array.from({length:18},(e,t)=>{const n=(Math.floor(t/2)-4)*10;return{id:"shore"+t,type:"shore",x:n,z:or(n)+(t%2?1:-1)*(jo+1.8),cond:100,level:1}});function ja(e,t=e.time){const n=t>4,i=n&&e.outbound?e.outbound:e.path,s=n&&e.outbound?(t-4)/4:Math.min(1,t/3,(8-t)/4),r=we(i,Math.max(0,(n&&e.outbound?e.outLength:e.length)*s));return{...r,angle:r.angle+(n&&e.outbound?0:Math.PI*Math.min(1,Math.max(0,t-3))),scale:.86}}function Xb(e,t,n){var r,o,a;if(!e.community||!e.shuttle&&!e.objects.some(c=>{var l;return(l=c.units)==null?void 0:l.some(u=>u.expected)}))return;const i=e.shuttle?null:Vo(e).find(({u:c})=>c.expected);if(!e.shuttle&&!i)return;if(!e.shuttle){const c=pn(e.objects),l=$s(c,i.o);if(e.satisfaction<xn||i.o.satisfaction<xn||i.o.abandoned||i.o.zoned&&!l){delete i.u.expected;return}const u=l||[{x:18,z:2.5},{x:4,z:2.5}],f=u.slice(1).reduce((h,p,v)=>h+Z(p,u[v]),0);e.shuttle={path:u,outbound:l?$s(c,i.o,!0):null,length:f,time:0,id:i.o.id,room:i.o.units.indexOf(i.u)}}const s=e.shuttle;if(s.outbound&&(s.outLength??(s.outLength=s.outbound.slice(1).reduce((c,l,u)=>c+Z(l,s.outbound[u]),0))),n&&((r=s.path)==null?void 0:r.length)>1&&s.length){const c=[...(n.visitors||[]).filter(u=>u!==n.van),...n.buses||[],...e.trips||[],...Object.values(e.vehicles||{}).filter(u=>u.status==="Arriving"||u.status==="Leaving")];let l=t;for(;l>0&&s.time<8;){const u=ja(s);if(u.lift=u.rise||ys(e.objects,u,u.angle),s.time>=3&&s.time<4){const v=Math.min(4-s.time,l);s.time+=v,l-=v;continue}const f=s.length/(s.time<3?3:4),h=Math.min(Er(u,c),Ar(n,u,Math.sin(u.angle),Math.cos(u.angle))),p=Math.min(l,.25/f,h/f,(s.time<3?3:8)-s.time);if(p<1e-8||Es(u,ja(s,s.time+p),c))break;s.time+=p,l-=p}if(s.time<8){const u=ja(s);n.van={...u,lift:u.rise||ys(e.objects,u,u.angle)}}else n.van=null}else s.time+=t;if(s.time>=3&&!s.dropped){s.dropped=!0;const c=e.objects.find(u=>u.id===s.id),l=(o=c==null?void 0:c.units)==null?void 0:o[s.room??0];if(l!=null&&l.expected&&!l.occupied){const u=c,f=l;if(e.satisfaction<xn||u.satisfaction<xn||u.abandoned||u.zoned&&!$s(pn(e.objects),u)){delete f.expected;return}const h=((a=s.path)==null?void 0:a.at(-1))||{x:4,z:1.15},p=ti(e.objects,h,Kt(u).entrance);return p?(delete f.expected,f.occupied=!0,e.economy&&(f.newFamilySize=2+Math.floor(Math.random()*(u.floors>1?3:4))),Go(e),e.economy&&fn(e,"arrivals",f.family.length),f.family.forEach((v,g)=>Object.assign(v,h,{x:h.x+g*.55,dest:u.id,plan:"Home",home:u.id,activity:"Moving in",path:p.slice(),movingIn:!0,history:[],weather:e.weather,why:"Finding the new front door"})),f.family[0].name+" moved in"):(delete f.expected,"Clear the route from the road to the front door")}}s.time>=8&&delete e.shuttle}const lo={shore:[["Did you see that ripple?","Yes! I thought it was a leaf until it swam away."],["The water looks like glass today.","Give me a pebble and five seconds."],["I brought crumbs for the ducks.","They seem to have brought friends."],["Can you hear the frogs?","One of them has excellent timing."]],road:[["Which way is the shortcut?","Past the bend. Unless we want the scenic route."],["Is that the last car home?","I think someone is still out buying milk."],["Who taught you to ride a bike?","My sister. And a very patient hedge."],["Walk another block?","Only if you finish that story."]],bench:[["Is this seat taken?","Only by my bag. Come sit."],["You saved my spot!","You owe me the next cup of tea."],["What are you reading?","A mystery. I suspect everyone."],["Five more minutes?","That’s what we said half an hour ago."]],evening:[["Look at the colour of that sky.","It was peach just a minute ago."],["Can you smell dinner?","I was hoping that was coming from your place."],["Tea before we head back?","Yes, and this time I’m paying."]],night:[["I can see three stars.","Four. Look just above the roof."],["It’s quiet enough to hear my watch.","That’s a cricket, I think."],["Still awake too?","I wanted one more walk before bed."]],any:[["How’s the new place?","The morning light sold me on it."],["Have you met the neighbours yet?","Yes. They lent me a ladder before I knew their names."],["What would you plant here?","Jasmine. You’d smell it all the way home."],["Remember the day we moved in?","I still have a box I haven’t opened."],["Do you miss the old street?","Sometimes. But I like who lives on this one."]]};function Jf(e,t,n,i){const s=[...lo[t]||[],...lo.any,...e.clock>=20?lo.night:e.clock>=17?lo.evening:[]],r=e.recentLines??(e.recentLines=[]),o=s.filter(f=>!r.includes(f[0])),a=o.length?o:s.filter(f=>f[0]!==r[0]),[c,l]=a[Math.floor(Math.random()*a.length)];r.unshift(c),r.length=Math.min(6,r.length);const u=Math.random()<.5?n:i;return{speaker:u.id,listener:u===n?i.id:n.id,question:c,reply:l,start:e.day*24+e.clock}}function _1(e,t){var c;if(!e.community||((c=e.festival)==null?void 0:c.status)==="live"||Ne(e.weather)||e.clock<(e.day===1?16:16+e.day%5)||e.clock>=22||e.meetingDay===e.day)return;const n=t.filter(l=>!l.ride&&!l.shopCar&&l.plan!=="Ice cream date"&&l.plan!=="Street maintenance"&&l.warnedNight!==e.day&&!e.objects.some(u=>{var f;return u.id===l.dest&&((f=u.show)==null?void 0:f.stamp)===e.day*24+Math.floor(e.clock)})&&!(l.age<6)&&!l.movingIn&&l.history);if(n.length<2)return;const i=n[Math.floor(Math.random()*n.length)],s=n.filter(l=>l!==i).sort((l,u)=>(i.relations[u.id]||0)-(i.relations[l.id]||0))[0],r=[...e.objects.filter(l=>!l.highway&&["bench","road"].includes(l.type)&&l.cond>0),...Zl],o={x:(i.x+s.x)/2,z:(i.z+s.z)/2},a=r.map(l=>{const u=l.type==="road",f=o.x-l.x,h=o.z-l.z,p=Math.max(-l.len/2+1,Math.min(l.len/2-1,f*Math.cos(l.a)-h*Math.sin(l.a))),v=u?$t(l,p,1.43):l,g=Math.hypot(o.x-v.x,o.z-v.z);return{o:l,t:p,distance:g,score:g*.4+Math.random()*6+(l.id===e.lastSpot?11:0)+(u?6:0)}}).filter(l=>l.distance<(l.o.type==="shore"?44:33)).sort((l,u)=>l.score-u.score);for(const{o:l,t:u}of a){const f=[-.34,.34].map(v=>l.type==="bench"?Kt(l).entrance:l.type==="road"?$t(l,u+v,1.43):{x:l.x+v,z:l.z}),h=[i,s].map((v,g)=>{const m=e.objects.find(x=>x.id===v.dest),d=m&&!m.len&&pe(m,v)?Kt(m).entrance:{x:v.x,z:v.z};return{start:d,path:ti(e.objects,d,f[g])}});if(h.some(v=>!v.path))continue;e.meetingDay=e.day,e.lastSpot=l.id;const p=e.day*24+Math.min(22,Math.floor(e.clock)+3+Math.ceil(Math.max(...h.map(v=>v.path.length))/12));[i,s].forEach((v,g)=>{const{start:m,path:d}=h[g];Object.assign(v,m,{dest:l.id,activity:"Walking",plan:"Meeting "+(g?i:s).name,why:l.type==="shore"?"A riverside walk":l.type==="bench"?"Catching up on the bench":"A roadside chat",path:d,seat:!1,partner:null,until:p,meeting:p,chosen:e.day*24+Math.floor(e.clock),start:e.day*24+e.clock})});return}}const $f=new WeakMap;function M1(e,t){const n=t.map(r=>{var o;return[r.type,r.x,r.z,r.a,r.len,r.wide,r.signal,(o=r.toll)==null?void 0:o.offset].join(",")}).join(";"),i=$f.get(e);if((i==null?void 0:i.key)===n)return i.cost;const s=VM(t,Ud(e).lights.flatMap(r=>r.stripes));return $f.set(e,{key:n,cost:s}),s}const Zt=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z);function $t(e,t,n){const i=Math.cos(e.a),s=Math.sin(e.a);return{x:e.x+t*i+n*s,z:e.z-t*s+n*i}}function pe(e,t,n=0){if(["gate","bridge","circle"].includes(e.type))return!1;const{w:i,d:s}=Me(e),r=t.x-e.x,o=t.z-e.z,a=Math.cos(e.a),c=Math.sin(e.a);return Math.abs(r*a-o*c)<i/2+n&&Math.abs(r*c+o*a)<s/2+n}function Kt(e){var r;const t=e.level||1,n=_n[e.type]?mr(e):{store:t,hall:6+t*2,park:4+t*2,parking:3+t,bench:t+1,flat:(((r=e.units)==null?void 0:r.length)||e.floors)*2}[e.type]||0,i=$t(e,e.type==="flat"?(e.terrace?-1.47:-.8)*Me(e).w/5:e.type==="store"?1.4*Me(e).w/5:0,Me(e).d/2+.45),s=Array.from({length:n},(o,a)=>_n[e.type]?$t(e,...i1(e,a)):$t(e,e.type==="parking"?(a-(n-1)/2)*4.6/n:e.type==="park"?(a%2?1:-1)*(a<2?1.2:.55):(a-(n-1)/2)*.42,e.type==="park"?(a%2?-1:1)*(1+Math.floor(a/2)*.5):e.type==="store"?Me(e).d/2+.18:0));return{capacity:n,entrance:i,points:s,condition:e.units?Math.min(...e.units.map(o=>o.cond)):e.cond??100}}const qb=e=>e.some(t=>Kt(t).capacity&&e.some(n=>n!==t&&!n.len&&pe(n,Kt(t).entrance,.12))),Vo=e=>e.objects.flatMap(t=>(t.units||[]).map((n,i)=>({o:t,u:n,i})));function Xd(e){const t=[];for(const n of e.objects)if(n.units)for(const i of n.units)i.family&&t.push(...i.family);return t}function S1(e){const t=ta(e);return t==null?Kt(e):{capacity:1,points:[$t(e,t,e.lotD/2-1)],offset:t}}function Go(e){var n;const t=[];for(const i of e.objects)i.level??(i.level=1),i.cond??(i.cond=100),i.type==="parking"&&t.push(i),i.type==="parking"||ta(i)!=null?i.cars=[]:i.type==="flat"&&delete i.cars;for(const{o:i,u:s}of Vo(e)){if(!s.occupied){delete s.family,delete s.parking;continue}if(!s.family){const o=++e.serial,a=["Rao","Das","Ali","Roy","Sen","Iyer"][o%6];s.family=Array.from({length:s.newFamilySize||1+o%2},(c,l)=>({id:l<2?o*2+l:++e.serial*2,name:["Anu","Dev","Nila","Asha","Ravi","Maya","Arun","Tara","Kiran"][(o*2+l)%9]+" "+a,trait:["Social","Quiet","Active"][(o+l)%3],...Kt(i).entrance,relations:{},mood:0,activity:"Home"}))}delete s.newFamilySize;for(const[o,a]of s.family.entries())a.age??(a.age=o&&a.id%4===3?10+a.id%6:23+a.id*7%41),a.health??(a.health=100);(n=s.family[0]).budgetFactor??(n.budgetFactor=.8+Math.random()*.4),delete s.listAfter;const r=i.cars&&!i.cars.length&&i.cond>0?i:t.filter(o=>o.type==="parking"&&o.cond>0&&Zt(o,i)<12&&o.cars.length<Kt(o).capacity).sort((o,a)=>Zt(o,i)-Zt(a,i))[0];s.parking=r==null?void 0:r.id,r==null||r.cars.push(s.family[0].id)}ip(e),e.economy&&Gl(e),bM(e),Hd(e)}function uo(e,t){const n=nl(e,i=>{const{w:s,d:r}=Me(i),o=Math.abs(Math.cos(i.a)),a=Math.abs(Math.sin(i.a)),c=o*(s/2+t)+a*(r/2+t),l=a*(s/2+t)+o*(r/2+t);return{x:i.x,z:i.z,rx:c,rz:l}});return i=>n(i).some(s=>pe(s,i,t))}function qd(e,t){const n=e.filter(l=>l.cond!==0&&(l.type==="road"||t<.5&&l.type==="path")),i=t<.5?M1(e,n):null,s=uo(e.filter(l=>!l.len),t),r=uo(e.filter(l=>l.zoned||l.investor),.85),o=uo(n,.35),a=uo(n,0);return{lanes:n,ok:l=>Math.abs(l.x)<199&&l.z>=-80&&l.z<343&&(Ti(l.x,l.z)>=0||a(l))&&(!ah.some(([u,f,h])=>Math.hypot(l.x-u,l.z-f)<h)||o(l)||r(l))&&!s(l),walkCost:i}}function ti(e,t,n,i=.12,s=1/0,r=qd(e,i)){const{lanes:o,ok:a,walkCost:c}=r;if(!a(n))return null;const l=[],u=new Map;function f(v){let g=l.length;for(;g;){const m=g-1>>1;if(l[m].f<=v.f)break;l[g]=l[m],g=m}l[g]=v}function h(){var m;const v=l[0],g=l.pop();if(l.length){let d=0;for(;2*d+1<l.length;){let x=2*d+1;if(((m=l[x+1])==null?void 0:m.f)<l[x].f&&x++,l[x].f>=g.f)break;l[d]=l[x],d=x}l[d]=g}return v}f({x:t.x,z:t.z,g:0,f:0,key:0}),u.set(0,0);const p=[[.5,0],[-.5,0],[0,.5],[0,-.5]];for(;l.length&&s-- >0;){const v=h();if(u.get(v.key)===v.g){if(Zt(v,n)<.55){const g=[n];for(let m=v;m.prev;m=m.prev)g.push({x:m.x,z:m.z});return g}for(const[g,m]of p){const d=v.key+g*2048+m*2;if(u.get(d)<=v.g+.45)continue;const x={x:v.x+g,z:v.z+m},_=v.g+(c?c(x):o.some(E=>pe(E,x)&&!pe(E,x,-.58))?.5:1.8);if(u.get(d)<=_)continue;const M={x:v.x+g,z:v.z+m,key:d,g:_,prev:v};a(M)&&(u.set(d,_),M.f=_+(c?.9:1)*(Math.abs(n.x-M.x)+Math.abs(n.z-M.z)),f(M))}}}return null}const tr=e=>{var t;return Ne(e.weather)?"":((t=e.festival)==null?void 0:t.status)!=="live"&&(e.day%7===0||e.day%3===0)?"Party":""};function Ye(...e){let t=2166136261;for(const n of e.join(":"))t=Math.imul(t^n.charCodeAt(0),16777619);return t=Math.imul(t^t>>>16,2146121005),((t^t>>>15)>>>0)/4294967296}const al={Gardener:["tree","fence"],Reader:["bench","lamp"],Runner:["road","path"],Host:["flat","store"],Explorer:["park","parking"]},er=e=>{var t;return(t=ea(e.x,e.z))==null?void 0:t.name};function b1(e,t,n,i,s,r,o,a){var d,x,_,M,E,w,T,b,S;const c=Math.floor(e.clock),l=e.day*24+c;t.interest??(t.interest=Object.keys(al)[Math.floor(Ye(n.id,t.id)*5)]),t.history??(t.history=[]),t.home=n.id;const u={b:n,action:Ne(e.weather)?"Sheltering":"Home",score:0,why:"Time at home"};if(t.age<6||t.warnedNight===e.day||t.plan==="Ice cream date")return[u];if(o)return[{b:o,action:Td(o),why:o.type==="clinic"?"Booked an evening health check":"Extra study after class"},u];if(((d=e.festival)==null?void 0:d.status)==="live"){const y=a1(e,t,n,s,Ye(e.day,t.id,"permit"));if(y)return[y,u]}if(c>=8&&c<15){const y=t.health<80&&s.filter(L=>L.type==="clinic").sort((L,D)=>Zt(n,L)-Zt(n,D)+3*((r.get(L.id)||0)-(r.get(D.id)||0)))[0];if(t.health<80&&y)return[{b:y,action:"Health check",why:"Visiting the clinic"},u];const A=s.find(L=>L.id===t.campus);if(A&&e.day%7<6)return[{b:A,action:"In class",why:"School day"},u]}if(c>=15&&t.plan==="In class"&&!t.memorial&&Zt(n,t)>24)return[u];const f=t.job&&s.find(y=>y.id===t.job);if(f&&c>=8&&c<(f.type==="store"?13:16)){const y=(t.id%5-2)*.55;return[{b:f,action:"Working",why:"On shift at "+de[f.type].name,point:$t(f,y,Me(f).d/2+.5)},u]}if(c>=21&&e.community){if(t.age<18||Ne(e.weather))return[u];const y=[];if(a){const A=s.filter(L=>L.type==="road"&&!L.highway&&!L.ring&&L.len>=4&&Zt(L,n)<40);A.sort((L,D)=>Zt(n,L)-Zt(n,D));for(const L of A.slice(0,3)){const D=Math.cos(L.a),k=Math.sin(L.a),I=(n.x-L.x)*D-(n.z-L.z)*k,q=((n.x-L.x)*k+(n.z-L.z)*D>0?1:-1)*(Me(L).d/2-.28),F=L.len/2-.5,j=Math.min(F,4),et=Math.max(j-F,Math.min(F-j,I)),Y=(t.id+e.day+c)%2?j:-j;y.push({b:L,action:a,point:$t(L,et-Y,q),finish:$t(L,et+Y,q),why:a==="Night stroll"?"Taking some air before bed":"Checking the pavement and patching small cracks"})}}if(Ye(e.day,t.id,c,"tickets")<(c===23?.18:.54)){const A=s.filter(L=>_n[L.type]&&os(e,L)&&(r.get(L.id)||0)<mr(L));A.sort((L,D)=>Ye(L.id,t.id,l)-Ye(D.id,t.id,l));for(const L of A){const D=os(e,L),k=L.type==="nightmarket"||L.type==="teahouse";y.push({b:L,action:(k?"Enjoying ":"Watching ")+D.title,why:(k?"Late supper at ":"Late show at ")+de[L.type].name})}}return[...y,u]}const h=6+Math.floor(Ye(t.id,e.day,"wake")*3);if(Ne(e.weather)||c<h||c>=22||c===13&&(t.shopped===e.day||t.plan==="Shopping"))return[u];if(t.shopped===e.day&&t.plan==="Shopping")return[u];if(t.outing&&t.dest===t.outing)return[u];const v=c>=9&&c<13&&t.shopped!==e.day&&Tp(t,e.day,s.filter(y=>Qa(e,y))),g=c>=15&&c<20&&tr(e),m=[];if(Cd(t)&&c===13+t.id%2&&t.searchDay!==e.day&&((x=t.meetup)==null?void 0:x.day)!==e.day){const y=s.filter(A=>A.type==="company"&&A.connected!==!1&&!A.abandoned&&(A.staff||0)+(A.localStaff||0)<(A.jobs||24)&&Zt(n,A)<40).sort((A,L)=>Zt(n,A)-Zt(n,L));y.length&&m.push({b:y[0],action:"Applying for work",why:"Dropping off an application at a nearby office",score:45}),m.push({b:n,action:"Checking vacancies",why:"Looking for a job on the town listings",score:35})}if(!g&&((_=e.festival)==null?void 0:_.status)!=="live"&&c>=16&&c<19&&t.age>=16&&t.health>=80&&t.outingDay!==e.day&&((M=t.meetup)==null?void 0:M.day)!==e.day&&(t.id+e.day)%3===c-16){const y=s.filter(A=>A.type==="park"&&er(A)!==er(n)&&Zt(A,n)>=32&&(r.get(A.id)||0)<Kt(A).capacity);y.sort((A,L)=>Number(t.history.some(D=>D.id===A.id))-Number(t.history.some(D=>D.id===L.id))||(r.get(A.id)||0)-(r.get(L.id)||0)||Zt(A,n)-Zt(L,n));for(const A of y.slice(0,3))m.push({b:A,action:"Park outing",outing:!0,why:"Visiting the park in "+er(A),score:48-(r.get(A.id)||0)*3})}for(const y of s){const A=_n[y.type]||["hall","park","bank","security","graveyard","store","parking"].includes(y.type);if(y.highway||y!==n&&s.length>60&&!A&&Zt(y,n)>22&&y.type!=="road")continue;const L=y.type,D=y===n,k=t.history.find(K=>K.id===y.id),I=Ye(t.id,y.id,l),H=K=>s.some(ht=>ht.type===K&&Zt(ht,y)<4),q=(r.get(y.id)||0)-(t.dest===y.id?1:0),F=al[t.interest].includes(L);let j=I*7+(!y.visits&&!y.fixed?3:0)+(F?5:0)+(y.level-1)*.6,et=F?t.interest+"’s favourite":k?"A change of scenery":"Exploring a new place",Y,at,ct;if(_n[L]){const K=os(e,y);if(!K||K.audience.length>=mr(y)||I<.28)continue;Y=["nightmarket","teahouse"].includes(L)?"Eating "+K.title:"Watching "+K.title,et=["nightmarket","teahouse"].includes(L)?"Dinner at the "+de[L].name:"Show at the "+de[L].name.toLowerCase(),j+=32}else if(L==="store"){if(!v||!Qa(e,y)||dl(y)!==v||c<9+Math.floor(Ye(t.id,e.day,"shop")*3)&&e.day!==1)continue;Y="Shopping",et=((E=qo.find(K=>K.special===y.special))==null?void 0:E.errand)||"Picking up groceries"}else if(L==="flat")if(D)Y=c<10?"Sweeping the steps":c>=18?"Taking tea on the porch":"Watering porch plants",j+=c<9||c>=19?4:-2,at=$t(y,-.8+(t.id%2?.5:-.5),2.85);else{const K=y.units.flatMap(mt=>mt.family||[]).filter(mt=>{var _t;return mt.dest===y.id&&!((_t=mt.path)!=null&&_t.length)});if(!K.length||c<13||c>20)continue;const ht=K.find(mt=>mt.id===t.spouse),st=ht||K.sort((mt,_t)=>(t.relations[_t.id]||0)-(t.relations[mt.id]||0))[0];Y="Visiting "+st.name,Zt(n,y)<18&&s.some(mt=>mt.type==="path"&&(pe(mt,Kt(y).entrance,6)||pe(mt,Kt(n).entrance,6)))&&(j+=5),et=t.relations[st.id]>0?"Catching up with a friend":"Meeting a neighbour",ht&&(et="Spending time with my spouse",j+=10),j+=(t.snack===e.day?7:0)+(t.trait==="Social"?6:1)+Math.min(5,(t.relations[st.id]||0)/4),at=$t(y,1,2.95)}else if(L==="parking"){if(i.parking!==y.id||i.family[0]!==t||((T=(w=e.vehicles)==null?void 0:w[t.id])==null?void 0:T.status)!=="Parked")continue;const K=Kt(y).points[y.cars.indexOf(t.id)];if(!K)continue;const ht=Ye(t.id,y.id)>.5?1:-1;at={x:K.x+Math.sin(y.a)*2.1*ht,z:K.z+Math.cos(y.a)*2.1*ht},Y="Polishing the car",et="Looking after the family car"}else if(L==="park")Y=g||(t.trait==="Active"?"Stretching by the fountain":"Watching the fountain"),g?(j+=70,et="Joining the neighbourhood "+g.toLowerCase()):c>=15&&c<19&&(j+=e.day===1&&c===15?24:5),t.trait==="Social"&&(j+=3*q),c===15&&s.every(K=>!["bench","tree","path","lamp","fence"].includes(K.type))&&(j+=20);else if(L==="bench")Y=c>=18&&H("lamp")?"Reading under a lamp":c<18&&H("tree")?"Reading in the shade":"Sitting",Y!=="Sitting"&&(j+=5,et="Found a comfortable reading spot"),t.trait==="Quiet"&&(j+=3);else if(L==="gate")Y="Greeting arrivals",et="Welcoming new neighbours",c===10&&(j+=6);else if(L==="hall"){if(c<16||c>=20)continue;Y="Community gathering",et="Meeting neighbours after work",j+=t.trait==="Social"?17:10}else if(L==="bank"){if(t.age<18||y.id!==((b=i.account)==null?void 0:b.bank)||c<10||c>=18)continue;Y="Checking savings",et="Reviewing the household account",(e.day+t.id)%5===0&&(j+=13)}else if(L==="security"){if(c<17)continue;Y="Checking in with the guard",et="An evening safety check",j+=3}else if(L==="bin"){if(t.lastBinDay===e.day||c<11||c>=21||Zt(t,y)>24||(y.waste||0)>=jd(y)||c<12+t.id%4&&t.shopped!==e.day)continue;Y="Using street bin",et="Throwing away a wrapper",j+=28}else if(L==="lamp"){if(c<18&&c>6)continue;Y=H("bench")?"Waiting for a friend":"Reading under a lamp",j+=9,et="The street light is on"}else if(L==="tree")Y=c<10?"Watering the tree":c<16?"Cooling off in the shade":"Watching birds",j+=c>=11&&c<16?5:1,e.weather==="Clear"&&c>=11&&c<16&&(et="Escaping the midday sun");else if(L==="graveyard"){if(t.memorial!==y.id||c<15||c>18)continue;Y="Leaving flowers",et="Remembering family",j+=16}else if(Ke[L]){if(Zt(n,y)>Ke[L].range||!y.used)continue;Y=L==="water"?"Filling a water bottle":L==="solar"?y.generator?"Checking generator output":"Checking solar output":"Dropping off recycling",(L==="water"&&c===9||L==="recycling"&&c===17)&&(j+=8)}else if(L==="fence")Y=y.cond<99?"Mending the fence":"Painting the fence",j+=y.cond<90?6:0,at=$t(y,(I-.5)*2,.65);else if(y.len){const K=(t.x-y.x)*Math.cos(y.a)-(t.z-y.z)*Math.sin(y.a),ht=(t.x-y.x)*Math.sin(y.a)+(t.z-y.z)*Math.cos(y.a)>0?1:-1,st=L==="road"?ht*(Me(y).d/2-.28):0,mt=Math.min(8,y.len*.8),_t=Math.max(-y.len/2+mt/2,Math.min(y.len/2-mt/2,K)),Ut=mt/2*(I>.5?1:-1);at=$t(y,_t-Ut,st),ct=$t(y,_t+Ut,st),Y=t.trait==="Active"||F?"Jogging":L==="road"?"Walking the sidewalk":"Strolling",t.trait==="Active"&&(j+=4),y.fixed&&(j-=4)}else continue;const G=y.len?5:Math.max(1,Kt(y).capacity);q>=G&&L!=="store"&&!D||(c>=19&&L!=="lamp"&&!D&&!g&&!H("lamp")&&(j-=6),k&&!g&&L!=="store"&&(j-=Math.max(0,11-(l-k.stamp)*1.5)),y.newUntil>=l&&!k&&(j+=15,et="Curious about the new "+de[L].name.toLowerCase()),t.trait==="Quiet"&&(j-=q*2),j-=Math.min(A?30:1/0,Zt(at||y,t))*.27,!g&&((S=t.meetup)==null?void 0:S.day)===e.day&&!t.meetup.met&&y.id===t.meetup.place&&c>=16&&c<18&&(j+=32,et="Meeting a friend as planned"),Wd(e,t,y)&&(j+=55,et="Trying the "+de[y.type].name.toLowerCase()+" I asked for"),Y==="Shopping"&&(j=90-Math.min(40,Zt(n,y)*.35)-Math.min(10,q)),m.push({b:y,action:Y,point:at,finish:ct,why:et,score:j}))}return[...m.sort((y,A)=>A.score-y.score).filter(y=>y.score>0).slice(0,v?m.length:5),u]}function fo(e,t,n,i){if(t.visitStart===t.start&&t.visitId===n.id||["Home","Sheltering","Queuing"].includes(t.activity))return;t.plan==="In class"&&Ed(e,t,n),(t.plan==="Checking vacancies"||t.plan==="Applying for work")&&(t.searchDay=e.day,t.plan==="Applying for work"&&(t.application={office:n.id,day:e.day}));const s=t.originDistrict,r=er(n);if(s&&r&&s!==r){e.districtVisits??(e.districtVisits={});const o=s+" → "+r;e.districtVisits[o]=(e.districtVisits[o]||0)+1,t.lastDistrictTrip={day:e.day,key:o,activity:t.plan}}t.visitStart=t.start,t.visitId=n.id,t.history.unshift({stamp:i,id:n.id,action:t.plan}),t.history.length=Math.min(6,t.history.length),n.visits=(n.visits||0)+1,p1(e,t,n),n.lastVisit={name:t.name,action:t.plan,day:e.day},["tree","fence"].includes(n.type)&&/Watering|Mending|Painting/.test(t.activity)&&(n.cond=Math.min(100,n.cond+2)),n.type==="clinic"&&t.plan==="Health check"&&(t.health=Math.min(100,t.health+12)),t.interest&&al[t.interest].includes(n.type)&&(t.mood=Math.min(20,t.mood+1))}function sa(e){const t=Xd(e),n=e.graphics==="low"?48:96;if(t.length<=n)return t;const i=(e.day-1)*n%t.length,s=new Set(e.objects.flatMap(r=>ia(e,r)==="Open"?r.session.ids:[]));return t.filter((r,o)=>{var a,c;return r.ride||r.shopCar||r.movingIn||s.has(r.id)||r.id===((a=e.request)==null?void 0:a.resident)||r.id===((c=e.festival)==null?void 0:c.organizer)||(o-i+t.length)%t.length<n})}const jd=e=>20*(e.level||1);function jb(e,t,n,i){var s;return(n==null?void 0:n.type)!=="bin"||t.activity!=="Using street bin"||(s=t.path)!=null&&s.length||t.lastBinDay===e.day||!n.cond?(t.throwTime&&delete t.throwTime,!1):(n.waste||0)>=jd(n)||(t.throwTime=(t.throwTime||0)+i/1.3,t.throwTime<1)?!1:(delete t.throwTime,t.lastBinDay=e.day,n.waste=(n.waste||0)+1,n.uses=(n.uses||0)+1,t.activity="Taking a break",!0)}function w1(e){var r,o;const t=(o=(r=e.incident)==null?void 0:r.evacuation)==null?void 0:o.trips,n=new Map;if(!(t!=null&&t.length))return n;const i=new Map(e.objects.map(a=>[a.id,a])),s=new Map;for(const a of t){const c=i.get(a.home),l=i.get(a.site);if(!c||!(l!=null&&l.cond))continue;const u=s.get(c)||0,f=u+a.count;s.set(c,f);let h=0;for(const p of c.units){if(h>=f)break;if(p.occupied)for(const[v,g]of(p.family||[]).entries())h+v>=u&&h+v<f&&n.set(g,l);h+=Oe(p)}}return n}function Yb(e){var _,M,E,w,T,b,S,y,A,L;let t;const n=(D,k)=>ti(e.objects,D,k,.12,1/0,t??(t=qd(e.objects,.12))),i=Math.floor(e.clock),s=e.day*24+i,r=sa(e),o=[...e.trips||[],...r.map(D=>D.shopCar).filter(Boolean),...Object.values(e.vehicles||{}).filter(D=>["Arriving","Leaving"].includes(D.status))],a=JM(e.objects,n,D=>Kt(D).entrance,o,Ne(e.weather)),c=e.objects.filter(D=>D.cond&&["road","bridge","circle"].includes(D.type)).map(D=>[D.id,D.x,D.z,D.a,D.len].join(",")).join("/"),l=new Map(e.objects.map(D=>[D.id,D]));function u(D,k){var I;return(I=e.lines)==null?void 0:I.some(H=>{const q=H.ids.map(F=>l.get(F)).filter(F=>F==null?void 0:F.cond);return q.some(F=>Zt(F,D)<12)&&q.some(F=>Zt(F,k)<12)})}const f=new Set(r),h=w1(e);if(e.community&&(i===19||i===20||e.cart)){for(const{o:D,u:k}of Vo(e))for(const I of k.family||[])I.home=D.id;KM(e,h.size?r.filter(D=>!h.has(D)):r,n)}const p=e.objects.some(D=>_n[D.type]&&os(e,D)),v=new Map,g=e.objects.filter(D=>D.cond>0),m=new Map,d=new Map;if(e.community&&i>=21&&!Ne(e.weather)){const D=r.filter(I=>I.age>=18&&!I.ride&&!I.shopCar&&!I.movingIn&&I.warnedNight!==e.day&&!h.has(I)&&!(I.meeting>=s)),k=Math.min(Math.ceil(D.length/3),Math.ceil(D.length/8)+1);for(let I=0;I<k;I++){const H=D[(e.day+i-22+I)%D.length],q=(I+i+e.day)%2;d.set(H,q?"Street maintenance":"Night stroll")}}const x=new Map;for(const D of g)if(ia(e,D)==="Open")for(const k of D.session.ids)x.set(k,D);for(const D of r)m.set(D.dest,(m.get(D.dest)||0)+1);for(const{o:D,u:k}of Vo(e))for(const I of k.family||[]){if(I.away){Object.assign(I,Kt(D).entrance,{activity:"Regional commute",plan:"Regional commute",why:"Shift in "+I.regionalJob.town,path:[],dest:null});continue}if(I.ride)continue;if(!f.has(I)){(I.dest!==D.id||I.activity!=="Home")&&(Object.assign(I,Kt(D).entrance,{activity:"Home",dest:D.id,plan:"Home"}),delete I.path,delete I.partner,delete I.meeting);continue}const H=h.get(I);if(I.shopCar){if(!H&&g.some(at=>at.id===I.dest)&&(!(I.shopCar.cab||I.shopCar.schoolBus)||I.shopCar.streets===c))continue;delete I.shopCar,delete I.path}if(H){if(I.plan==="Sheltering"&&I.dest===H.id&&I.path)continue;const at=g.find(K=>K.id===I.dest),ct=at&&!at.len&&pe(at,I)?Kt(at).entrance:I,G=n(ct,Kt(H).entrance);if(G){delete I.meeting,delete I.partner,delete I.seat,Object.assign(I,{x:ct.x,z:ct.z,path:G,dest:H.id,plan:"Sheltering",activity:"Walking",start:s,until:s,why:"Heading to a reserved bunker place before the aftershock"});continue}}else I.plan==="Sheltering"&&e.objects.some(at=>at.id===I.dest&&at.type==="shelter")&&(I.until=I.chosen=-1,delete I.path);if(I.plan==="Ice cream date"){if((M=(_=e.cart)==null?void 0:_.pair)!=null&&M.includes(I.id)&&e.cart.road===I.dest&&e.cart.pair.every(at=>r.some(ct=>ct.id===at&&ct.plan===I.plan)))continue;I.until=I.chosen=0,delete I.partner}if(I.movingIn&&((E=I.path)!=null&&E.length)||(I.movingIn&&(delete I.movingIn,I.until=s,I.chosen=s),I.meeting>=s&&!Ne(e.weather)&&(Zl.some(at=>at.id===I.dest)||g.some(at=>at.id===I.dest))))continue;delete I.meeting;const q=g.find(at=>at.id===I.dest),F=x.get(I.id),j=F&&Ad(e,F,I)?F:null,et=!!j||I.plan==="Tutoring"||I.plan==="Evening checkup"||I.plan==="Ice cream date"||p||_n[q==null?void 0:q.type]||I.plan==="Festival"&&((w=e.festival)==null?void 0:w.status)!=="live"||i===16&&((T=e.festival)==null?void 0:T.status)==="live"||Cd(I)&&i===13+I.id%2&&I.searchDay!==e.day&&!((b=I.path)!=null&&b.length)||I.campus&&i===8||I.plan==="In class"&&i>=15||I.outing&&!((S=I.path)!=null&&S.length)&&I.until<s||I.job&&(i===8||i===16||I.plan!=="Working"&&i<13&&i>=8)||I.weather!==e.weather||I.plan==="Polishing the car"&&((A=(y=e.vehicles)==null?void 0:y[I.id])==null?void 0:A.status)!=="Parked"||Ne(e.weather)||i>=21||i===0||(q==null?void 0:q.type)==="store"&&i>=13||i===9||i===15&&tr(e)||i===13&&I.shopped===e.day;if(q&&I.plan&&I.path&&!et&&(I.path.length||I.until>=s)||q&&I.plan&&I.chosen===s&&I.path&&I.weather===e.weather)continue;const Y=q&&!q.len&&pe(q,I)?Kt(q).entrance:I;for(const at of b1(e,I,D,k,g,m,j,d.get(I))){const{b:ct,action:G,point:K,finish:ht,why:st}=at,mt=[K||Kt(ct).entrance];if(["tree","lamp","fence","parking"].includes(ct.type)){const Ct=mt[0],vt=(Ct.x-ct.x)*Math.sin(ct.a)+(Ct.z-ct.z)*Math.cos(ct.a);if(mt.push({x:Ct.x-2*vt*Math.sin(ct.a),z:Ct.z-2*vt*Math.cos(ct.a)}),ct.type==="tree"||ct.type==="lamp"){const P=Me(ct).w/2+.4;mt.push($t(ct,P,0),$t(ct,-P,0))}}const _t=I.dest===ct.id&&I.plan===G&&I.path&&!d.has(I),Ut=!_t&&(G==="Shopping"||G==="Home"&&(q==null?void 0:q.type)==="store"),Rt=q||D,J=!_t&&Rt!==ct&&Zt(Y,Rt)<12&&(ct.type==="school"||Rt.type==="school"&&ct===D)&&Zt(Y,ct)>24&&!u(Y,ct),rt=!_t&&Rt!==ct&&Zt(Y,Rt)<12&&I.age<16&&ct.type==="clinic"&&Zt(Y,ct)>24&&!u(Y,ct),U=!_t&&!ht&&I.age>=18&&Rt!==ct&&(G==="Working"||G==="Home"&&(q==null?void 0:q.id)===I.job&&I.job)&&Zt(Y,Rt)<10&&Zt(Y,ct)>24&&!u(Y,ct)&&ta(D)!=null,Et=!U&&!J&&!_t&&!ht&&I.age>=16&&Rt!==ct&&Zt(Y,Rt)<10&&Zt(Y,ct)>(Ne(e.weather)?14:24)&&!u(Y,ct)&&!["Festival","Moving in"].includes(G),ot=at.outing&&u(Y,ct);if(at.outing&&!Et&&!ot)continue;const dt=J||rt?a(Y,Rt,ct,!1,!0):U?a(Y,Rt,ct):Et?a(Y,Rt,ct,!0,at.outing):Ut&&a(Y,G==="Shopping"?D:q,ct);if(at.outing&&!ot&&!(dt!=null&&dt.car)||Ut&&!dt&&G==="Shopping")continue;let ut=_t?I.path:dt==null?void 0:dt.path;for(const Ct of mt){if(ut)break;const vt=[Y.x,Y.z,Ct.x,Ct.z].join("/");v.has(vt)||v.set(vt,n(Y,Ct)),ut=(L=v.get(vt))==null?void 0:L.slice()}if(!(!ut&&G!=="Home"&&G!=="Sheltering")){if(!_t&&ht){const Ct=n(K,ht);if(!Ct)continue;ut.unshift(...Ct)}m.set(I.dest,(m.get(I.dest)||1)-1),m.set(ct.id,(m.get(ct.id)||0)+1),_t||(I.originDistrict=er(Y),at.outing?(I.outing=ct.id,I.outingDay=e.day):delete I.outing,dt!=null&&dt.car&&(I.shopCar=dt.car,J&&Object.assign(dt.car,{schoolBus:!0,scale:.8}),(dt.car.cab||J||U)&&(dt.car.streets=c)),I.x=Y.x,I.z=Y.z,delete I.partner,delete I.seat,Object.assign(I,{dest:ct.id,path:ut||null,activity:ut?ht?G:"Walking":"Blocked",start:s})),Object.assign(I,{plan:G,why:st,chosen:s,weather:e.weather,until:s+(ct.type==="store"||ct.type==="bin"?0:1+Math.floor(Ye(I.id,s,"stay")*2))});break}}}_1(e,h.size?r.filter(D=>!h.has(D)):r),E1(e)}function E1(e){var o,a,c,l;const t=Math.floor(e.clock),n=e.day*24+t,i=sa(e),s=e.objects.filter(u=>u.cond>0);QM(e,i);const r=new Map;for(const u of i){if(u.plan==="Ice cream date"){!((o=u.path)!=null&&o.length)&&u.activity!=="Eating ice cream"&&(u.activity="Waiting for a date");continue}if(u.away||u.ride||u.shopCar||(a=u.path)!=null&&a.length||!u.path)continue;const f=s.find(p=>p.id===u.dest)||Zl.find(p=>p.id===u.dest);if(!f)continue;if((u.plan==="Tutoring"||u.plan==="Evening checkup")&&!((c=f.session)!=null&&c.served.includes(u.id))&&!CM(e,f,u)){u.activity="Waiting",u.chosen=u.until=-1;continue}if(u.plan==="Shopping"&&(t>=13||!Qa(e,f))){u.activity="Waiting",u.chosen=u.until=-1;continue}const h=r.get(f)||[];r.set(f,h),h.push(u)}for(const[u,f]of r){const h=f.filter(d=>d.meeting>=n);for(const[d,x]of h.entries())x.activity=h.length>1?"Talking":"Waiting for a friend",x.seat=!0,u.type==="bench"&&Object.assign(x,Kt(u).points[d]),u.type!=="shore"&&fo(e,x,u,n);if(h.length===2){const[d,x]=h;if(d.partner=x.id,x.partner=d.id,d.lastSocial!==n)for(const[_,M]of[[d,x],[x,d]])_.lastSocial=n,_.relations[M.id]=Math.min(100,(_.relations[M.id]||0)+2);(!e.chat||e.day*24+e.clock-e.chat.start>=2.4)&&(e.chat=Jf(e,u.type,d,x))}if(u.type==="shore")continue;h.length&&f.splice(0,f.length,...f.filter(d=>!h.includes(d)));for(let d=f.length-1;d>=0;d--)f[d].plan==="Working"&&(f[d].activity="Working",f.splice(d,1));if(!f.length)continue;const{capacity:p,points:v}=Kt(u);if(f.sort((d,x)=>(x.shopped===e.day&&x.service===t)-(d.shopped===e.day&&d.service===t)||d.start-x.start),f.forEach((d,x)=>{var E;if(_n[u.type]){const w=n1(e,u,d);if(w<0){d.activity="Waiting",delete d.seat;return}Object.assign(d,v[w]),d.seat=!0,d.activity=d.plan,delete d.partner,fo(e,d,u,n);return}if(!["store","bench","park"].includes(u.type)){if(d.activity=u.type==="bin"&&d.lastBinDay===e.day?"Taking a break":d.plan,d.plan==="Festival"&&((E=e.festival)==null?void 0:E.status)==="live"){const w=e.festival.guests;w.includes(d.id)||w.push(d.id)}else u.len&&d.plan==="Street maintenance"?(u.patchedNight!==e.day&&u.cond>0&&u.cond<100&&(u.cond=Math.min(100,u.cond+2),u.patchedNight=e.day),d.activity="Inspecting pavement"):u.len&&(d.activity=d.plan==="Jogging"?"Catching breath":u.type==="road"?"Watching traffic":"Taking in the view");delete d.partner,fo(e,d,u,n);return}const _=x+h.length>=p;d.activity=_?"Queuing":{flat:Ne(e.weather)?"Sheltering":"Home",bench:d.plan,store:"Shopping",park:d.plan}[u.type];const M=_?$t(u,1.4,Me(u).d/2+.5+(x-p)*.55):v[x+h.length];if(delete d.partner,d.seat=u.type==="bench"&&!_,u.type!=="flat"&&Object.assign(d,M),fo(e,d,u,n),d.activity==="Shopping"){if(d.shopped!==e.day){if(!rh(e,u)){d.activity="Waiting";return}d.checkout=0,d.snack=e.day}d.shopped=e.day,d.service=t}}),u.type==="flat"){const d=f.find(_=>_.home===u.id),x=f.find(_=>_.home!==u.id);if(d&&x){d.activity="Welcoming "+x.name,(x.snack===e.day||x.shared===n)&&(d.activity=x.activity="Sharing food",x.shared=n,delete x.snack);for(const[_,M]of[[d,x],[x,d]])_.partner=M.id,_.lastSocial!==n&&(_.relations[M.id]=Math.min(100,(_.relations[M.id]||0)+3)),_.lastSocial=n}continue}if(!["park","bench"].includes(u.type)||f.length<2)continue;const g=f.slice(0,p);for(const d of g){if(((l=d.meetup)==null?void 0:l.day)!==e.day||d.meetup.met)continue;const x=g.find(_=>_.id===d.meetup.friend);x&&TM(d,x,u,e.day,t)}const m=n%g.length;g.push(...g.splice(0,m));for(let d=0;d+1<g.length;d+=2){const x=g[d],_=g[d+1],M=x.relations[_.id]||0,E=u.type==="park"&&t>=15&&t<20&&tr(e)?tr(e):["Talking","Sharing food",M>25&&Ye(n,"calm")>.3?"Sharing food":"Arguing",M<-15?"Arguing":"Talking"][Math.floor(Ye(n,Math.min(x.id,_.id),Math.max(x.id,_.id))*4)];for(const[w,T]of[[x,_],[_,x]]){w.partner=T.id;const b=w.lastSocial===n;w.lastSocial=n;const S=E==="Arguing"?w.trait==="Quiet"?-9:-5:w.trait==="Social"?4:2;b||(w.relations[T.id]=Math.max(-100,Math.min(100,(w.relations[T.id]||0)+S)),w.mood=Math.max(-50,Math.min(20,w.mood+S))),u.type==="park"&&t>=15&&t<20&&tr(e)||(w.activity=E)}if((E==="Talking"||E==="Sharing food")&&EM(x,_,u,e.day),E==="Talking"&&(!e.chat||e.day*24+e.clock-e.chat.start>=2.4)&&(e.chat=Jf(e,u.type,x,_)),E==="Arguing"&&u.type==="park"){for(const w of g.slice(d+2))w.activity="Watching",w.partner=x.id;break}}}}const T1=HM;function Zb(e,t,n){var i;for(;t>0&&((i=e.path)!=null&&i.length);){if(n&&T1(e,n))return!0;const s=e.path.at(-1),r=Zt(s,e);if(e.angle=Math.atan2(s.x-e.x,s.z-e.z),r<=t)Object.assign(e,e.path.pop()),t-=r;else{e.x+=(s.x-e.x)*t/r,e.z+=(s.z-e.z)*t/r;break}}}const Kf={busstop:"Bus",busstand:"Bus",metro:"Subway",rail:"Rail"},Jb={Bus:16757540,Subway:2216890,Rail:5541375},ho={Bus:3,Subway:6,Rail:8};function Jl(e,t,n){var l;const i=t.map(u=>e.objects.find(f=>f.id===u)),s=Kf[(l=i[0])==null?void 0:l.type];if(new Set(t).size!==t.length)return{error:"Choose distinct stops"};if(!s||i.length<2||i.some(u=>!(u!=null&&u.cond)||Kf[u.type]!==s))return{error:"Choose two working stations of the same kind"};s==="Bus"&&(n??(n=Tr(e.objects)));let r=0;const o=[],a=i.map((u,f)=>f).concat(i.slice(1,-1).map((u,f)=>i.length-2-f));for(const[u,f]of a.entries()){const h=a[(u+1)%a.length],p=i[f],v=i[h],g=n&&s==="Bus"?n(p,v):[p,v];if(!g||g.length<2)return{error:"Connect both stops by road"};const m=g.slice(1).reduce((d,x,_)=>d+Z(g[_],x),0);if(m<4)return{error:"Leave 4 m between stops"};if(s!=="Bus")for(let d=0;d<m;d+=.5){const x=we(g,d);if(!eM(e,x.x,x.z))return{error:"Buy land along the route first"};if(s==="Rail"&&e.objects.some(_=>_!==p&&_!==v&&!_.len&&!["lamp","tree","bench","fence","park","parking","busstop"].includes(_.type)&&pe(_,x,1)))return{error:"Railway blocked · Add a station to bend the track"}}f<h&&(r+=m),o.push({path:g,from:f,to:h,len:m})}if(s==="Bus")for(const[u,f]of o.entries()){const h=o[(u+1)%o.length],p=f.path.at(-1),v=h.path[0];if(!(Z(p,v)<.05)){if(h.to===f.from){const m=(p.x-v.x)/2,d=(p.z-v.z)/2;for(let x=1;x<=10;x++){const _=Math.PI*x/10;f.path.push({x:v.x+m+m*Math.cos(_)+d*Math.sin(_),z:v.z+d+d*Math.cos(_)-m*Math.sin(_)})}}else f.path.push(v);f.len=f.path.slice(1).reduce((m,d,x)=>m+Z(f.path[x],d),0)}}const c=s==="Bus"?i.some(u=>u.type==="busstand")?24:12:s==="Rail"?72:48;return{mode:s,capacity:Math.floor(c*ra(e,"transit")*Math.min(...i.map(u=>u.level||1))),length:r,legs:o,stops:i,cost:Math.ceil({Bus:700,Subway:3200,Rail:2200}[s]+r*{Bus:0,Subway:95,Rail:65}[s])}}function $b(e){var n;const t=(n=e.lines)!=null&&n.some(i=>i.mode==="Bus")?Tr(e.objects):null;return(e.lines||[]).map(i=>{var o;const s=Jl(e,i.ids,t),r=(o=s.legs)==null?void 0:o[i.index];return r?(i.pos=Math.min(i.pos,r.len),{...s,line:i,...we(r.path,i.pos),velocity:0}):{line:i,error:s.error||"Rebuild line"}})}function Kb(e,t){const n=Jl(e,t);return n.error||e.money<n.cost?!1:(e.money-=n.cost,e.economy&&(e.economy.capital+=n.cost),e.lineId=(e.lineId||0)+1,(e.lines??(e.lines=[])).push({id:e.lineId,ids:[...t],mode:n.mode,capital:n.cost,index:0,pos:0,dwell:2,trips:0,income:0}),!0)}function Qb(e,t,n=Xd(e)){var i;for(const s of n){if(s.ride){if(t.some(v=>!v.error&&v.line.id===s.ride.id)&&e.objects.some(v=>v.id===s.dest))continue;s.path=ti(e.objects,s,s.ride.end),s.activity=s.path?"Walking":"Blocked",delete s.ride}if(s.shopCar||s.movingIn||s.meeting||s.rideStart===s.start||!((i=s.path)!=null&&i.length)||Z(s,s.path[0])<8)continue;const r=s.path[0];let o=Z(s,r)-3,a;for(const v of t){if(v.error)continue;const g=v.stops.map(m=>Kt(m).entrance);for(const[m,d]of g.entries())for(const[x,_]of g.entries()){if(m===x||Z(s,d)>13||Z(r,_)>13)continue;const M=Z(s,d)+Z(r,_)+Z(d,_)*.15;M<o&&(a={i:m,j:x,a:d,b:_,r:v},o=M)}}if(!a)continue;const{i:c,j:l,a:u,b:f,r:h}=a,p=ti(e.objects,s,u);!p||!ti(e.objects,f,r)||(s.rideStart=s.start,s.ride={id:h.line.id,i:c,j:l,end:r,mode:h.mode},s.path=p,s.activity="Walking to "+h.mode.toLowerCase())}}function tw(e,t,n,i,s,r=[]){var a,c,l;let o=!1;for(const u of t){if(u.error)continue;const f=u.line,h=u.legs[f.index],p=n.filter(m=>{var d;return((d=m.ride)==null?void 0:d.id)===f.id});let v=p.filter(m=>m.ride.on).length;for(const m of p){const d=m.ride;if(s>0&&d.on&&f.dwell>0&&d.j===h.from){const x=Kt(u.stops[d.j]).entrance;Object.assign(m,x),m.path=ti(e.objects,x,d.end),m.activity=m.path?"Walking":"Blocked",delete m.ride,v--,o=!0,f.trips++,((a=e.economy)==null?void 0:a.fares)!==!1&&(f.income+=ho[u.mode],e.money+=ho[u.mode],yn(e,"fares",ho[u.mode]),e.economy&&(e.economy.month.fares+=ho[u.mode])),m.rides||Ce(m,e.day,"First ride on "+u.mode+" "+f.id),m.lastRideDay=e.day,m.rides=(m.rides||0)+1}else!d.on&&!((c=m.path)!=null&&c.length)&&(m.activity="Waiting for "+u.mode+" "+f.id,s>0&&f.dwell>0&&h.from===d.i&&Math.sign(h.to-h.from)===Math.sign(d.j-d.i)&&v<u.capacity&&(d.on=!0,v++,m.activity="Riding "+u.mode+" "+f.id))}u.aboard=v;const g=u.velocity;if(u.velocity=0,f.dwell>0)f.dwell=Math.max(0,f.dwell-s);else{let m=s*(u.mode==="Bus"?5*yi(i,u):u.mode==="Rail"?9:11);if(m=Math.min(m,s*(g+s*4.5),s*Math.sqrt(10*(h.len-f.pos))+.002*+(s>0)),u.mode==="Bus"){const d=Math.sin(u.angle),x=Math.cos(u.angle);i&&(m=Math.min(m,Ar(i,u,d,x))),m=Math.min(m,Er(u,r));for(let _=0;_<m;_+=.25)if(Es(u,we(h.path,f.pos+Math.min(m,_+.25)),r)){m=_;break}}f.pos+=m,u.velocity=s?m/s:0,Object.assign(u,we(h.path,f.pos)),f.pos>=h.len&&(f.index=(f.index+1)%u.legs.length,f.pos=0,f.dwell=1.65)}u.mode==="Bus"&&(u.lift=ys(e.objects,u,u.angle));for(const m of p)(l=m.ride)!=null&&l.on&&(m.x=u.x,m.z=u.z)}return o}const cl=26,Qf=e=>e.cond>0?120*(e.level||1):0,gr=e=>(e==null?void 0:e.service)==="shelter"&&!!e.epicenter;function A1(e,t,n){const i=new Map([...t,...n].map(r=>[r,null]));pn(e.filter(r=>!r.highway),i);const s=[];for(const r of n){const o=i.get(r);if(!o)continue;const a=new Map([[o,Z(Kt(r).entrance,o)]]),c=[o];for(;c.length;){const l=c.pop();for(const u of l.edges){const f=a.get(l)+Z(l,u);f>cl||f>=(a.get(u)??1/0)||(a.set(u,f),c.push(u))}}for(const l of t){const u=i.get(l);if(!a.has(u))continue;const f=a.get(u)+Z(u,Kt(l).entrance);f<=cl&&s.push({site:r,home:l,length:f})}}return s.sort((r,o)=>r.length-o.length)}function C1(e,t=e.clock){var m;const n=e.incident;if(!gr(n)||n.result||t<(n.opens??0))return;const i=e.objects.filter(d=>d.units&&Z(d,n.epicenter)<n.radius),s=e.objects.filter(d=>d.type==="shelter"&&Qf(d)&&Z(d,n.epicenter)<=n.radius+cl+20),r=new Map(i.map(d=>[d.id,d.units.reduce((x,_)=>x+Oe(_),0)])),o=[...r.values()].reduce((d,x)=>d+x,0),a=new Map(s.map(d=>[d.id,Qf(d)])),c=[];function l(d,x,_,M){const E=Math.min(_,r.get(d)||0,a.get(x)||0);E&&(r.set(d,r.get(d)-E),a.set(x,a.get(x)-E),c.push({home:d,site:x,count:E,arrival:M}))}for(const d of((m=n.evacuation)==null?void 0:m.trips)||[])l(d.home,d.site,d.count,d.arrival);const u=n.crew?10:6,f=n.evacuation?t:n.opens??0,h=i.filter(d=>r.get(d.id)),p=s.filter(d=>a.get(d.id));if(f<24&&h.length&&p.length)for(const{home:d,site:x,length:_}of A1(e.objects,h,p)){const M=f+.5+_/u;M<=24&&l(d.id,x.id,1/0,M)}const v=c.reduce((d,x)=>d+(x.arrival<=t?x.count:0),0),g=[...r.values()].reduce((d,x)=>d+x,0);return n.evacuation={exposed:o,inside:v,outside:g,traveling:o-v-g,trips:c},n.evacuation}function Yd(e,t=Math.random){var o,a,c;const n=e.incident,i=C1(e,24);if(!i)return;const s=new Map;for(const l of i.trips)s.set(l.home,(s.get(l.home)||0)+l.count);let r=0;for(const l of e.objects){if(!l.units)continue;const u=1-Z(l,n.epicenter)/n.radius;if(!(u>0))continue;let f=s.get(l.id)||0;for(const h of l.units){const p=u*(.08+(100-h.cond)*.001)*(n.crew?.65:1)/(1+.22*((l.level||1)-1)),v=Oe(h),g=[];for(let m=0;m<v;m++){const d=f>0;d&&f--,t()<p*(d?.025:1)&&g.push(h.occupied?(o=h.family)==null?void 0:o[m]:null)}if(l.id!==n.target&&(h.cond=Math.max(0,h.cond-Math.round(n.damage*u*.55))),!!g.length){r+=g.length;for(const m of g)Vl(e,l,h,m,"Earthquake");if(h.occupied){h.family=(h.family||[]).filter(m=>!g.includes(m)),h.occupied=!!h.family.length;for(const m of h.family)m.mood=Math.max(-50,(m.mood||0)-8);h.occupied&&((c=h.family[0]).budgetFactor??(c.budgetFactor=((a=g[0])==null?void 0:a.budgetFactor)??1))}else h.locals-=g.length;Oe(h)||(h.listAfter=e.day+1)}}}return r&&fn(e,"deaths",r),n.result={exposed:i.exposed,sheltered:i.inside,deaths:r,survivors:i.exposed-r},delete n.evacuation,n.result}const Li={security:"Police",icecream:"Ice cream van",patrol:"Night patrol",firehouse:"Fire engine",clinic:"Ambulance",waste:"Garbage truck",tanker:"Sewage tanker",hearse:"Hearse",freight:"Freight truck",commuter:"Regional shuttle"},Zd=e=>e.incident&&e.clock>=(e.incident.opens||0)?e.incident:null,ll=e=>["landfill","recycling"].includes(e.type),$e=(e,t)=>e.objects.find(n=>n.id===t),ul=new WeakMap;function De(e){let t=ul.get(e);return t||(t=Tr(e.objects),ul.set(e,t)),t}function ew(e){var t;ul.delete(e);for(const n of e.trips||[]){const i=$e(e,n.from),s=$e(e,n.to),r=i&&s&&De(e)(i,s);if(!(i!=null&&i.cond)||!s||!((t=$e(e,n.base))!=null&&t.cond)||!r||r.length!==n.path.length||r.some((o,a)=>Z(o,n.path[a])>.03)){if(n.cancelled=!0,n.kind==="freight"){const o=$e(e,n.mill);o&&(o[n.order]=(o[n.order]||0)+n.quantity)}if(n.fee&&!n.returning&&(e.money+=n.fee),n.kind==="tanker"&&n.returning&&n.liters&&i&&(i.backlog=(i.backlog||0)+n.liters-(n.tankLiters||0),i.pickupTank=(i.pickupTank||0)+(n.tankLiters||0),na(e)),n.kind==="waste")for(const[o,a]of Object.entries(n.cargo)){const c=$e(e,o);c&&(c.waste=(c.waste||0)+a,c.picked=Math.max(0,(c.picked||0)-a))}}}e.trips=(e.trips||[]).filter(n=>!n.cancelled)}function nr(e,t,n,i){const s=i[0],r=i[1];Object.assign(e,{from:t.id,to:n.id,path:i,x:s.x,z:s.z,index:1,angle:r?Math.atan2(r.x-s.x,r.z-s.z):e.angle||0,wait:0,velocity:0})}function ii(e,t,n,i,s){e.nextTrip=(e.nextTrip||0)+1;const r={id:e.nextTrip,kind:t,base:n.id,cargo:{},queued:!0};return nr(r,n,i,s),(e.trips??(e.trips=[])).push(r),r}function nw(e,t,n,i,s,r){const o=e.objects.find(f=>f.highway&&f.cond);if(!o||!(t!=null&&t.cond))return;const[a,c]=n?[t,o]:[o,t],l=De(e)(a,c);if(!(l!=null&&l.length))return;const u=ii(e,"commuter",a,c,l);return Object.assign(u,{riders:i,destination:s,homeEast:r,shift:e.day,morning:e.clock<16}),u}function Jd(e){var t;return(t=e.trips)==null?void 0:t.find(n=>{var i,s;return n.event===((i=e.incident)==null?void 0:i.day)&&n.kind===((s=e.incident)==null?void 0:s.service)&&!n.returning})}function R1(e){const t=Zd(e);if(!t||t.safe||!Li[t.service]||Jd(e))return null;const n=$e(e,t.target);if(!n)return null;const i=e.objects.filter(s=>s.cond!==0&&(s.type===t.service||s.highway)).sort((s,r)=>+!!s.highway-+!!r.highway||Z(s,n)-Z(r,n));for(const s of i){const r=De(e)(s,n);if(r)return{base:s,target:n,path:r,price:s.highway?Math.ceil(t.loss/4):0}}return null}function $d(e,t=!1){const n=R1(e);if(!n||n.price>e.money||t&&n.price)return!1;const{price:i,base:s,target:r,path:o}=n;return e.money-=i,Object.assign(ii(e,e.incident.service,s,r,o),{event:e.incident.day,fee:i}),!0}function th(e,t){var n;return t.kind==="waste"&&((n=$e(e,t.base))==null?void 0:n.type)==="recycling"?"Recycling truck":Li[t.kind]}function iw(e,t){if(t.kind==="commuter")return"Regional shuttle · "+t.riders.map(i=>i.name).join(", ")+(t.queued?" · Waiting for traffic":" · To "+t.destination);if(t.kind==="tanker")return"Sewage tanker · "+(t.queued?"Waiting for traffic":t.returning?"Returning with "+Math.round(t.liters)+" L":t.wait?"Cleaning drain":t.emergency?"To sewage backup":"Drain maintenance");if(t.kind==="icecream"||t.kind==="patrol")return th(e,t)+" · "+(t.returning?"Returning":t.kind==="patrol"?"On rounds":t.wait?"Serving cones":"To the neighbourhood");if(t.kind==="freight")return(t.order==="incoming"?t.wait?"Unloading":"Import":t.loading?"Loading":"Export")+" · "+t.quantity+" units";if(t.kind==="hearse")return"Hearse · "+(t.returning?"To graveyard":t.wait?"Collecting":"To home");const n=t.returning?"Returning":t.transfer?"Landfill pickup":t.wait>0?t.kind==="waste"?"Lifting bin":"On scene":"En route";return th(e,t)+" · "+n+(t.kind==="waste"?" · "+vi(t)+" kg · "+Object.keys(t.cargo).length+" stops":"")}function vi(e){return e.bulk||Object.values(e.cargo).reduce((t,n)=>t+n,0)}function as(e){const t=e.type==="landfill"?tu(e)-(e.stored||0):1/0;return Math.min(t,(e.type==="landfill"?100:80)*e.level*(e.collectionScale||1)-(e.processed||0))}function sw(e,t){var i;if(!t.cond)return"Repair";if((i=e.trips)!=null&&i.some(s=>s.base===t.id))return"Dispatched";if(!ll(t))return"Standby";if(t.emptying)return P1(e,t)?"Recycling queued":"No linked recycler";if(t.type==="landfill"&&t.stored>=tu(t))return"Full";if(e.clock<6||e.clock>=21)return"Starts 06:00";if(as(t)<=0)return"Daily limit";const n=e.objects.filter(s=>(s.units||s.type==="bin")&&s.waste>0);return n.length&&!n.some(s=>De(e)(t,s))?"No road to bins":"Standby"}function fl(e,t,n,i){const s=i?vi(i):0;if(s>=as(t)||s>=Math.round(100*Math.sqrt(t.collectionScale||1)))return!1;const r=e.objects.filter(o=>{var a;return(o.units||o.type==="bin")&&o.waste>0&&!((a=e.trips)!=null&&a.some(c=>c!==i&&c.to===o.id&&c.kind==="waste"))}).sort((o,a)=>(o.collected||0)-(a.collected||0)||Z(n,o)-Z(n,a));for(const o of r){const a=De(e)(n,o);if(a)return i?nr(i,n,o,a):ii(e,"waste",t,o,a),!0}return!1}function P1(e,t){return e.objects.find(n=>n.type==="recycling"&&n.cond&&De(e)(n,t))}function L1(e,t){var n;if(t.type!=="recycling"||as(t)<=0)return!1;for(const i of e.objects){if(i.type!=="landfill"||!i.emptying||!i.cond||!i.stored||(n=e.trips)!=null&&n.some(o=>o.transfer===i.id))continue;const s=De(e)(t,i);if(!s)continue;const r=ii(e,"waste",t,i,s);return r.transfer=i.id,!0}return!1}function I1(e){const t=e.objects.find(o=>o.highway&&o.cond);if(!t)return;const n=(e.trips||[]).filter(o=>o.kind==="freight");let i=(e.graphics==="low"?4:10)-n.length;if(i<=0)return;const s=kd([...e.trips||[],...sa(e).map(o=>o.shopCar),...Object.values(e.vehicles||{}).filter(o=>["Arriving","Leaving"].includes(o.status))]),r=e.objects.filter(o=>o.type==="factory"&&(o.incoming||o.outgoing)&&o.cond&&o.connected&&!o.abandoned&&!n.some(a=>a.mill===o.id));r.sort((o,a)=>(o.lastTruck||0)-(a.lastTruck||0));for(const o of r){const a=o.outgoing&&(!o.incoming||o.previousOrder==="incoming")?"outgoing":"incoming",c=a==="incoming",l=c?t:o,u=c?o:t,f=De(e)(l,u,s);if(!f||f.length<2)continue;const h=ii(e,"freight",l,u,f);if(Object.assign(h,{order:a,mill:o.id,quantity:o[a],loading:!c}),o[a]=0,o.lastTruck=h.id,o.previousOrder=a,!--i)break}}function D1(e){var n;const t=e.day*24+e.clock;for(const i of e.objects){if(i.type!=="sewer"||!i.capacity||i.drainId==null||t-(i.lastDispatch??-1/0)<4||(n=e.trips)!=null&&n.some(o=>o.base===i.id))continue;const s=i.cleanedDay!==e.day&&e.clock>=6&&e.clock<21,r=e.objects.filter(o=>{var a;return o.marketId===i.drainId&&o.cond&&(o.backlog>=1||o.pickupTank>=1||s&&o.effluent>0)&&!((a=e.trips)!=null&&a.some(c=>c.kind==="tanker"&&c.to===o.id))}).sort((o,a)=>(a.backlog||0)-(o.backlog||0)||(a.pickupTank||0)-(o.pickupTank||0)||(o.cleanedAt||0)-(a.cleanedAt||0));for(const o of r){const a=De(e)(i,o);if(!a||a.length<2||!De(e)(o,i))continue;const c=ii(e,"tanker",i,o,a);c.emergency=o.backlog>=1,i.lastDispatch=t;break}}}function rw(e){var s,r;e.sewage&&D1(e),e.economy&&I1(e),(s=e.pickups)!=null&&s.length&&(ld(e),fM(e,De(e),(o,a,c)=>ii(e,"hearse",o,a,c)));const t=Zd(e);if(t&&!t.safe&&Li[t.service]&&!Jd(e)&&(t.service!=="security"||e.clock>=(t.opens||0)+3)&&$d(e,!0),$M(e,()=>De(e),ii),e.clock<6||e.clock>=21||!xM(e))return;let n=e.collectionDay!==e.day;if(n){e.collectionDay=e.day;for(const o of e.objects)ll(o)&&(o.processed=0),o.units&&(o.picked=0,o.generated=0)}for(const o of e.objects)o.units&&o.population>(o.generated||0)&&(o.waste=(o.waste||0)+o.population-(o.generated||0),o.generated=o.population,n=!0);n&&sr(e);const i=e.objects.filter(o=>ll(o)&&o.cond>0).sort((o,a)=>+(o.type==="landfill")-+(a.type==="landfill"));for(const o of i)if(!o.emptying&&!((r=e.trips)!=null&&r.some(a=>a.base===o.id))){if(o.type==="recycling"&&o.processed>=o.capacity/2&&fl(e,o,o))continue;L1(e,o)||fl(e,o,o)}}function U1(e,t){var r;const n=$e(e,t.base),i=$e(e,t.to);if(!n||!i){t.done=!0;return}if(t.kind==="freight"||t.kind==="commuter"){t.done=!0;return}if(t.kind==="hearse"){if(t.returning){hM(e,t,n),t.done=!0;return}const o=De(e)(i,n);if(!n.cond||!o){t.done=!0;return}t.returning=!0,nr(t,i,n,o);return}if(t.transfer){const o=$e(e,t.transfer);if(!(o!=null&&o.cond)||!n.cond){t.done=!0;return}if(t.returning){const c=Math.min(t.bulk,o.stored,Math.max(0,as(n)));o.stored-=c,n.processed=(n.processed||0)+c,n.recovered=(n.recovered||0)+c,o.stored||(o.emptying=!1),t.done=!0,sr(e);return}t.bulk=Math.min(o.stored,Math.max(0,as(n)),e.objects.some(c=>(c.units||c.type==="bin")&&c.waste>0)?Math.ceil(n.capacity/2):n.capacity);const a=De(e)(o,n);if(!a||!t.bulk){t.done=!0;return}t.returning=!0,nr(t,o,n,a);return}if(t.returning){t.kind==="tanker"&&(n.hauled=(n.hauled||0)+t.liters,n.rounds=(n.rounds||0)+1),t.kind==="waste"&&((r=e.economy)!=null&&r.fees&&pi(e,"waste",vi(t)*.1),n.processed=(n.processed||0)+vi(t),n.type==="landfill"?n.stored=(n.stored||0)+vi(t):n.recovered=(n.recovered||0)+vi(t),sr(e)),t.done=!0;return}if(t.kind==="tanker")t.liters=Math.min(3e3,i.backlog||0),i.backlog=(i.backlog||0)-t.liters,t.tankLiters=Math.min(3e3-t.liters,i.pickupTank||0),i.pickupTank=(i.pickupTank||0)-t.tankLiters,t.liters+=t.tankLiters,i.cleanedAt=e.day*24+e.clock,n.cleanedDay=e.day,na(e);else if(t.kind==="waste"){const o=Math.max(0,Math.min(i.waste||0,Math.min(Math.round(100*Math.sqrt(n.collectionScale||1)),as(n))-vi(t)));if(i.waste-=o,i.picked=(i.picked||0)+o,i.collected=e.day,t.cargo[i.id]=(t.cargo[i.id]||0)+o,sr(e),fl(e,n,i,t))return}else{const o=e.incident;if(o&&o.day===t.event&&o.target===i.id&&!o.safe&&(o.safe=!0,o.response=Li[t.kind]+" on scene",t.kind==="clinic"))for(const a of i.units||[])for(const c of a.family||[])c.health=Math.min(100,c.health+45)}const s=De(e)(i,n);s?(t.returning=!0,nr(t,i,n,s)):t.done=!0}function ow(e,t,n){var l,u,f,h,p;if(!((l=e.trips)!=null&&l.length)||t<=0)return!1;let i=!1;const r=[...Object.values(e.vehicles||{}).filter(v=>v.status==="Arriving"||v.status==="Leaving"),...e.trips,...(n==null?void 0:n.buses)||[],...(n==null?void 0:n.visitors)||[]],o=(u=n==null?void 0:n.motorway)!=null&&u.length?r.concat(n.motorway):r;for(const v of e.trips){if(v.kind==="icecream"&&!jl(e)||v.kind==="patrol"&&v.shift!==e.day){v.done=!0,i=!0;continue}v.kind==="patrol"&&!v.queued&&(v.check=(v.check||0)-t,v.check<=0&&(e1(e,v,sa(e)),v.check=.32))}const a=Math.ceil(t*24),c=t/a;for(let v=0;v<a;v++)for(const g of e.trips){if(g.done)continue;const m=o;if(g.queued){if(m.some(y=>y!==g&&!y.done&&!y.queued&&Z(y,g)<3.25&&Math.abs((y.lift||0)-(g.lift||0))<1.1))continue;g.queued=!1}if(g.loading){g.wait+=c,g.wait>=2.6&&(g.loading=!1,g.wait=0,i=!0);continue}const d=g.path[g.index];if(!d&&g.kind==="freight"&&g.order==="outgoing"){g.done=!0,i=!0;continue}if(!d){g.wait+=c,g.wait>=(g.returning?.5:g.kind==="waste"?1.9:g.kind==="icecream"?5:2.6)&&(U1(e,g),i=!0);continue}const x=Z(g,d),_=Math.atan2(d.x-g.x,d.z-g.z),M=Math.atan2(Math.sin(_-g.angle),Math.cos(_-g.angle)),E=g.index===g.path.length-1,w=Math.min(g.kind==="commuter"?7*yi(n,g):g.kind==="freight"?(Math.abs(g.z-(((f=n==null?void 0:n.h)==null?void 0:f.z)??1/0))<2.8?7:4.8)*yi(n,g):g.kind==="patrol"||g.kind==="icecream"?3.5*yi(n,g):g.kind==="waste"||g.kind==="tanker"||g.kind==="hearse"?4.2*yi(n,g):7*(((h=$e(e,g.base))==null?void 0:h.funding)??1)*Math.sqrt(((p=$e(e,g.base))==null?void 0:p.level)||1),d.slow&&x<1.5?3:8,E?Math.sqrt(x*12)+.35:8);if(ql(g,c,m))continue;const T=Math.min(Er(g,m,_),n?Ar(n,g,Math.sin(_),Math.cos(_)):1/0);g.velocity=Math.min(w,g.velocity+c*4,Math.sqrt(12*T));const b=Math.min(1,Math.min(T,g.velocity*c)/(x||1)),S={x:g.x+(d.x-g.x)*b,z:g.z+(d.z-g.z)*b};if(S.angle=g.angle+Math.max(-c*5,Math.min(c*5,M)),PM(S,g.path[g.index-1],d,x*(1-b),e.objects),Es(g,S,m)){g.velocity=0;continue}Object.assign(g,S),(b>=1||x<.01)&&g.index++}return i&&(e.trips=e.trips.filter(v=>!v.done)),i}const Kd=[{type:"security",risk:"Theft",threshold:10,damage:0,loss:700,range:1/0},{type:"firehouse",risk:"Fire",threshold:35,damage:30,loss:1400,range:1/0},{type:"pump",risk:"Flood",threshold:90,damage:20,loss:2200,range:17},{type:"shelter",risk:"Earthquake",threshold:300,damage:45,loss:3600,range:26}],Qd=[{type:"factory",unlock:500,name:"Mira Steel",payment:32e3},{type:"company",unlock:1500,name:"Northstar Labs",payment:68e3}],aw=[...Qd.map(e=>({unlock:e.unlock,special:de[e.type].name+" offer"}))];function N1(e){return Qd.filter(t=>{var n;return e.peak>=(((n=e.contracts)==null?void 0:n[t.type])||0)*500+t.unlock})}function cw(e,t,n,i,s){const r=N1(e).find(a=>a.type===t);if(!r)return!1;const o=e.contracts??(e.contracts={});return o[t]=(o[t]||0)+1,e.money+=r.payment,(e.zones??(e.zones=[])).push({kind:t,plots:[[n,i]],a:s,investor:r.name}),!0}const Mi=e=>k1(e)*(e.jobScale||1),k1=e=>e.abandoned||e.connected===!1?0:e.type==="store"?2*(e.level||1):e.type==="farm"?Math.max(1,Math.ceil((e.lotW||6)*(e.lotD||5)/6)):e.type==="factory"?e.industry?Math.min(32,Math.max(1,Math.round(e.lotW*e.lotD/3))):16:e.type==="company"?24:0;function lw(e,t,n){return!t||t.age<18||t.job||t.regionalJob||!Mi(e)||e.cond===0||n.filter(i=>i.job===e.id).length>=Mi(e)?!1:(t.job=e.id,delete t.application,delete t.chosen,!0)}function uw(e){var t;if(!(gr(e.incident)||Li[(t=e.incident)==null?void 0:t.service])&&e.incident&&!e.incident.safe){const n=e.incident,i=e.objects.find(r=>r.id===n.target),s=Kd.find(r=>r.type===n.service);i&&s&&e.objects.some(r=>r.type===s.type&&r.cond>0&&$l(r,i)<=s.range)&&(n.safe=!0,n.response=de[s.type].name)}}function fw(e,t,n=!1){const i=new Map(e.objects.filter(Mi).map(o=>[o.id,o]));for(const o of i.values())o.staff=0;const s=[];for(const o of t){const a=i.get(o.job);if(a&&a.staff<Mi(a)){a.staff++;continue}delete o.job,!o.regionalJob&&!o.movingIn&&!(o.age<18)&&s.push(o)}const r=(o,a)=>{var c;return $l(o,a)-(a.degree?40:a.diploma?12:0)-(((c=a.application)==null?void 0:c.office)===o.id&&e.day-a.application.day<=2?15:0)};if(n)for(const o of i.values()){if(o.manual||!o.cond||o.staff>=Mi(o)||!s.length)continue;let a=0;for(let l=1;l<s.length;l++)r(o,s[l])<r(o,s[a])&&(a=l);const c=s.splice(a,1)[0];c.job=o.id,delete c.application,o.staff++}}const $l=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z);function eh(e,t,n){var o,a;const i=e.objects.find(c=>c.type===t.type&&c.cond>0&&$l(c,n)<=t.range),s=i||n.rich&&t.type==="security",r={risk:t.risk,day:e.day,target:n.id,service:t.type,loss:t.loss,damage:t.damage,safe:!Li[t.type]&&!!s,witness:(a=(o=n.units)==null?void 0:o.flatMap(c=>c.family||[])[0])==null?void 0:a.name,guarded:!!n.rich};return e.economy&&t.type==="shelter"&&(r.epicenter={x:n.x,z:n.z},r.radius=24,r.safe=!1),e.incident=r,r.safe&&(r.response=i?de[t.type].name:"Estate security"),r}function hw(e){const t=e.incident;return Li[t==null?void 0:t.service]?$d(e):!t||t.safe||t.crew||e.money<t.loss/4?!1:(e.money-=t.loss/4,gr(t)?t.crew=!0:t.safe=!0,t.response="Emergency crew",!0)}function z1(e,t=Math.random){var u,f;for(const h of e.objects)!e.economy&&h.cond&&h.staff&&(h.sales=(h.sales||0)+h.staff*(h.type==="store"?5:12));const n=e.incident;if(n){gr(n)&&Yd(e,t);const h=e.objects.find(p=>p.id===n.target);if(gr(n)&&n.crew&&(n.loss=Math.round(n.loss*.5)),h&&!n.safe){if(n.service==="security"){(n.warned||n.guarded)&&(n.loss=Math.round(n.loss/2));const p=(f=(u=h.units)==null?void 0:u.find(v=>{var g;return((g=v.account)==null?void 0:g.cash)>0}))==null?void 0:f.account;p&&(n.stolen=Math.min(p.cash,Math.floor(n.loss/3)),p.cash-=n.stolen)}e.money-=n.loss;for(const p of h.units||[h]){p.cond=Math.max(0,p.cond-n.damage);for(const v of p.family||[])v.mood=Math.max(-40,v.mood-8),n.service==="clinic"&&(v.health=Math.max(25,v.health-12))}}return n.result&&(e.lastQuake={...n.result,day:n.day}),e.lastIncident={...n,cancelled:!h},delete e.incident,e.safeUntil=e.day+3,n.result?"Earthquake · "+n.result.sheltered+" sheltered · "+n.result.survivors+" survived · "+n.result.deaths+" deaths":h?n.risk+(n.safe?" · Protected by "+n.response:" · Lost ₹"+n.loss):""}if(e.day<e.safeUntil||!e.community||!(e.peak>=(e.economy?500:10))||t()>.19)return"";const i=Kd.filter(h=>e.peak>=(e.economy?{security:1500,firehouse:1500,pump:7500,shelter:5e4}[h.type]:h.threshold)&&(h.risk!=="Flood"||e.weather==="Rain")),s=e.objects.filter(h=>{var p;return(p=h.units)==null?void 0:p.some(v=>{var g;return(g=v.family)==null?void 0:g.some(m=>m.health<65)})});if(e.peak>=(e.economy?500:20)&&(s.length||t()>.8)){const h=s.length?s:e.objects.filter(p=>p.population);if(h.length)return eh(e,{type:"clinic",risk:"Medical emergency",loss:900,damage:0},h[Math.floor(t()*h.length)]),e.incident.opens=Math.floor(t()*11)+3,""}if(!i.length)return"";const r=i[Math.floor(t()*i.length)],o=e.objects.filter(h=>{var p;return h.cond>0&&(((p=h.units)==null?void 0:p.some(v=>v.occupied||v.locals))||Mi(h))});if(!o.length)return"";const a=r.risk==="Flood"?o.filter(h=>Ti(h.x,h.z)<12):[],c=a.length?a:o,l=eh(e,r,c[Math.floor(t()*c.length)]);return l.opens=Math.floor(t()*12)+3,""}const tp=new WeakMap,Kl=new WeakMap,ir=["water","solar"];function F1(e){var s;const t=pn(e.objects,void 0,!0),n=new Map,i=new Map;for(const[r,o]of t)if(!r.highway&&Number.isFinite((s=o[0])==null?void 0:s.cost))for(const a of o)i.set(a,r);for(const r of i.values()){if(n.has(r))continue;const o={id:r.id,water:[],solar:[]},a=[r];for(;a.length;){const c=a.pop();if(!(!c||n.has(c))){n.set(c,o);for(const l of t.get(c))for(const u of l.edges)a.push(i.get(u))}}}return n}function Ql(e,t){return e[t].reduce((n,i)=>n+i.capacity-i.used,0)}function ep(e,t,n){const i=t*(n?1.5:1);return{water:i*Ke.water.use*(e.economy.policies.conservation?.8:1),solar:i*Ke.solar.use}}function O1(e,t){return!!e&&ir.every(n=>Ql(e,n)>=t[n])}function B1(e,t,n,i){var o,a;const s=n!=null?(o=tp.get(e))==null?void 0:o.get(n):(a=Kl.get(e))==null?void 0:a(i);if(!s)return"Connect the street to the highway";const r=ep(e,["house","apartment"].includes(t)?1:2,t==="apartment");for(const c of ir){if(!s[c].length)return c==="water"?"Connect a water tower to this road network":"Connect a solar array to this road network";if(Ql(s,c)<r[c])return c==="water"?"Increase water capacity on this network":"Increase power capacity on this network"}return""}function dw(e,t,n){return!B1(e,n,null,t)}function pw(e,t){var n,i;return(i=(n=Kl.get(e))==null?void 0:n(t))==null?void 0:i.id}function H1(e){var f,h,p,v;const t=F1(e),n=new Map;tp.set(e,n);for(const[g,m]of t)g.id&&n.set(g.id,m);const i=new Map([...t.keys()].map(g=>[g.id,g]));function s(g){const m=i.get(g.roadId);if(m)return Z(Ge(m,g),g)<=7+(g.lotD||0)/2?t.get(m):void 0;let d=7+(g.lotD||0)/2,x;for(const[_,M]of t){const E=Z(Ge(_,g),g);E<=d&&(d=E,x=M)}return x}Kl.set(e,s);const r=e.peak>=75e3?128:e.peak>=5e4?96:e.peak>=12e3?48:e.peak>=4e3?24:e.peak>=500?12:e.peak>=25?6:1,o=[],a=[],c=[],l=(e.lines||[]).filter(g=>!Jl(e,g.ids).error).flatMap(g=>g.ids);for(const g of e.objects){if(g.funding=ra(e,sp(g)),g.type==="road"&&(g.drainId=(f=t.get(g))==null?void 0:f.id),g.type==="sewer"&&(g.drainId=(h=s(g))==null?void 0:h.id),ir.includes(g.type)){const m=s(g);g.used=0,g.attached=!!m,g.capacity=g.cond?Math.round(Ke[g.type].capacity*(g.regional?5:g.generator?2:1)*g.level*g.funding*r*(g.type==="water"?yM(e):1)):0,g.capacity&&m&&m[g.type].push(g)}g.cond&&(g.type==="park"&&o.push(g),g.type==="university"&&a.push(g),l.includes(g.id)&&c.push(g))}e.importsUsed={};for(const g of ir){const m=((p=e.intertie)==null?void 0:p[g])||0;if(!m)continue;const d={capacity:m,used:0};for(const x of new Set(t.values()))x[g].push(d);e.importsUsed[g]=d}const u=[];for(const g of e.objects.filter(Ts)){const m=s(g),d=ep(e,g.units?Math.max(1,g.population):Math.max(2,(g.staff||0)+(g.localStaff||0)),g.roomsPerFloor);g.roadConnected=!!m,g.marketId=m==null?void 0:m.id,g.serviceDemand=d,g.connected=O1(m,d),g.missing=[],m||g.missing.push("Road to highway");for(const x of ir){let _=d[x],M=m?Ql(m,x):0;if(M<_&&g.missing.push(Ke[x].name),g.units&&(g.supplies[x]={need:_,received:M>=_?_:0,available:M}),m&&(g.connected||g.units&&M>=_))for(const E of m[x]){const w=Math.min(E.capacity-E.used,_);if(E.used+=w,_-=w,!_)break}g.roomsPerFloor&&!(m!=null&&m[x].some(E=>(E.regional||E.level>1)&&E.funding>=1))&&g.missing.push(Ke[x].name+" extension")}if(g.roomsPerFloor&&(c.some(x=>Z(x,g)<=30)||g.missing.push("Transit line"),(e.peak>=12e3||!e.peak)&&!a.some(x=>x.cond>0)&&g.missing.push("University")),!g.connected)for(const x of g.units||[])delete x.expected;g.units||(g.jobScale=e.peak>=35e3?32:e.peak>=4e3?12:e.peak>=500?4:1),g.jobs=Mi(g),(g.type==="farm"||g.type==="store")&&u.push([g,m]),!g.jobs&&g.staff&&(g.staff=0),e.economy.policies.cleanAir&&g.environment&&(g.environment.air=Math.round(g.environment.air/2)),g.landValue=g.baseLandValue=Math.max(.6,1+(o.some(x=>Z(x,g)<15)?.2:0)+(g.rich?.3:0)-(((v=g.environment)==null?void 0:v.air)||0)/100)}na(e),np.set(e,u),V1(e)}const np=new WeakMap;function V1(e){const t=np.get(e);if(t!=null&&t.length){for(const[,n]of t)n&&(n.harvest=n.orders=0);for(const[n,i]of t){if(n.type==="farm"){const s=Math.min(n.jobs,(n.staff||0)+(n.localStaff||0));n.harvest=n.connected&&n.cond&&!n.abandoned?Math.round(s*[12,15,18,6][Pi(e.day||1)]*n.level):0,i&&(i.harvest=(i.harvest||0)+n.harvest)}n.type==="store"&&(n.produceNeed=n.connected&&n.cond&&!n.abandoned?12*((n.staff||0)+(n.localStaff||0)):0,n.localShare=0,i&&n.produceNeed&&(i.orders=(i.orders||0)+n.produceNeed))}for(const[n,i]of t)n.produceNeed&&i&&(n.localShare=Math.min(1,i.harvest/i.orders))}}const Ke={water:{name:"Water",unit:"L/day",use:120,capacity:7200,range:24},solar:{name:"Power",unit:"kWh/day",use:4,capacity:200,range:23},recycling:{name:"Waste",unit:"kg/day",use:1,capacity:80,range:28}},G1=24,W1=15,qn=(e,t)=>Math.hypot(e.x-t.x,e.z-t.z);function X1(e,t){let n=0,i=0;for(const s of t){if(s.cond===0||s.abandoned)continue;const r=qn(e,s);if(s.type==="landfill"){n+=Math.max(0,1-r/18)*24;continue}n+=Math.max(0,1-r/G1)*(s.filters?12:38),i+=Math.max(0,1-r/W1)*(e.rich?12:28)}return{air:Math.min(40,Math.round(n)),noise:Math.min(28,Math.round(i))}}function ip(e){const t=e.objects.filter(o=>o.units),n=e.objects.filter(o=>o.type==="factory"||o.type==="landfill"),i=e.objects.filter(o=>{var a;return(a=de[o.type])==null?void 0:a.benefit});for(const o of i)o.coveredHomes=0;const s=e.objects.filter(o=>o.type==="clinic"&&o.cond>0);for(const o of s)o.patients=0,o.patientLimit=Math.floor(500*o.level*(o.funding||1));e.healthShort=0;for(const o of t){o.population=o.units.reduce((u,f)=>u+Oe(f),0);let a=o.population;o.clinic=!1;const c=s.length>1?s.slice().sort((u,f)=>qn(o,u)-qn(o,f)):s;for(const u of c){const f=Math.min(a,u.patientLimit-u.patients);if(u.patients+=f,a-=f,!a){o.clinic=!0;break}}e.healthShort+=a,o.school=e.objects.some(u=>u.type==="school"&&u.cond>0),o.environment=X1(o,n),o.hall=!1;let l=!1;for(const u of i)!(u.cond>0)||qn(u,o)>(de[u.type].radius??1/0)||(u.coveredHomes++,u.type==="hall"&&(o.hall=!0),u.type==="purifier"&&(l=!0));l&&(o.environment.air=Math.round(o.environment.air/2)),o.supplies={}}e.economy&&H1(e);const r=MM(e);for(const o of t){const a=o.environment,c=n.find(u=>u.type==="factory"&&u.cond&&!u.abandoned&&qn(u,o)<Wa(u))||r.find(u=>qn(u,o)<Wa(u));if(o.noiseConflict=c?(c.type==="factory"?"Factory":c.generator?"Generator":"Solar plant")+" too close · Keep homes at least "+Wa(c)+" m away":"",c)for(const u of o.units)delete u.expected;let l=0;for(const u of r)l+=bd(u,qn(u,o))*Md(u);Math.round(l)&&(a.industrialNoise=a.noise,a.powerNoise=Math.round(l),a.noise=Math.min(38,a.noise+a.powerNoise))}for(const[o,a]of Object.entries(Ke)){if(e.economy&&o!=="recycling")continue;if(o==="recycling"){sr(e,t);continue}const c=e.objects.filter(u=>u.type===o);for(const u of c)u.used=0,u.capacity=u.cond>0?a.capacity*u.level:0;const l=[];for(const u of t){u.supplies[o]={need:u.population*a.use,received:0,available:0};for(const f of c){const h=qn(u,f);h<=a.range&&l.push({home:u,plant:f,d:h})}}l.sort((u,f)=>+(u.plant.type==="landfill")-+(f.plant.type==="landfill")||u.d-f.d);for(const{home:u,plant:f}of l){const h=u.supplies[o],p=Math.min(h.need-h.received,f.capacity-f.used);h.received+=p,f.used+=p}for(const{home:u,plant:f}of l)u.supplies[o].available+=f.capacity-f.used}}function mw(e,t){var i;const n={need:0,received:0,capacity:((i=e.intertie)==null?void 0:i[t])||0};for(const s of e.objects)(s.type===t||t==="recycling"&&s.type==="landfill")&&(n.capacity+=s.capacity||0),s.supplies&&(n.need+=s.supplies[t].need,n.received+=s.supplies[t].received);return n}const tu=e=>6e3*(e.level||1)*(e.collectionScale||1),gw=e=>e.type==="landfill"?Ke.recycling:Ke[e.type],vw=[{type:"clinic",special:"Health clinic",group:"Services"},{type:"school",special:"School",group:"Services"},{type:"graveyard",special:"Graveyard",group:"Services"}];function q1(e,t){var i,s,r,o,a,c;if(!e.community)return;ld(e);const n=e.objects.filter(l=>l.type==="graveyard"&&l.cond>0);for(const l of e.objects){if(!l.units)continue;l.waterRisk=e.riverPollution>=35&&((s=(i=l.supplies)==null?void 0:i.water)==null?void 0:s.received)>0;const u=l.waterRisk||((r=l.environment)==null?void 0:r.air)>8||((o=l.supplies)==null?void 0:o.water.received)<((a=l.supplies)==null?void 0:a.water.need)||l.waste>0;for(const f of l.units){if(!f.occupied||!f.family)continue;for(const v of f.family)v.health=Math.max(30,Math.min(100,(v.health??100)+(u?-2:2)-(l.waterRisk?2:0)+(l.clinic?2:0))),(e.day-1)%30===0&&(v.age=(v.age??30)+1);let h,p;for(const v of f.family)if(p=ud(e,l,v,t),p){h=v;break}if(!h){if(h=f.family.find(v=>v.age>=78),!h||(e.day-1)%30||t()>.12)continue;p="Natural causes"}Vl(e,l,f,h,p),e.economy&&fn(e,"deaths"),f.family=f.family.filter(v=>v!==h);for(const v of f.family)v.mood-=n.some(g=>_i(g)<rs(g))?2:8;f.family.length?(c=f.family[0]).budgetFactor??(c.budgetFactor=h.budgetFactor??1):(f.occupied=!1,f.listAfter=e.day+1),e.notice=h.name+" passed away · "+p+" · Reports → Deaths"}}}function sr(e,t=e.objects.filter(n=>n.units)){let n=!1;for(const i of e.objects)i.type!=="landfill"&&i.type!=="recycling"||(i.collectionScale=e.peak>=35e3?50:e.peak>=4e3?15:e.peak>=500?5:1,i.used=i.processed||0,i.capacity=i.cond>0&&!i.emptying?i.type==="landfill"?Math.min(100*i.level*i.collectionScale,Math.max(0,tu(i)-(i.stored||0))):Ke.recycling.capacity*i.level*i.collectionScale:0,i.capacity>i.used&&(n=!0));for(const i of t)(i.supplies??(i.supplies={})).recycling={need:(i.waste||0)+(i.picked||0),received:i.picked||0,available:n?1:0}}const j1=["flat","store","factory","company","farm"],Ts=e=>j1.includes(e.type),Y1={water:"Water",solar:"Power",education:"Education",transit:"Transit",safety:"Emergency services"},Z1={conservation:22,cleanAir:35},J1=25125,$i=168;function sp(e){return e.type==="sewer"?"water":["security","clinic","firehouse","shelter","pump"].includes(e.type)?"safety":["busstop","busstand","rail","metro"].includes(e.type)?"transit":["school","university"].includes(e.type)?"education":e.type}function ra(e,t){var n;return Math.max(.5,Math.min(1.5,(((n=e.economy)==null?void 0:n.budget[t])??100)/100))}function $1(e,t=!1){var n;if(e.economy)return e;if(t&&(e.money=J1),e.economy={budget:Object.fromEntries(Object.keys(Y1).map(i=>[i,100])),policies:{},fares:!0,fees:!1,taxRate:100,carry:0,month:{tax:0,fees:0,cost:0,fares:0},capital:0},!t){e.money+=Math.round(e.rentEarned||0);for(const i of e.objects)e.money+=Math.max(0,(i.sales||0)-(i.salesPaid||0))}e.collected=e.rentEarned=e.salesCollected=0;for(const i of e.objects)if(i.toll&&((n=i.toll).capital??(n.capital=1200)),Ts(i)||(i.capital??(i.capital=Ms(i))),i.zoned)for(const s of i.units||[])delete s.unlisted;return e}function K1(e){if(e.type==="bridge")return 2;if(!["road","path"].includes(e.type)||!e.len)return 1;if(e.tunnel)return 3;const t=Math.ceil(e.len);let n=0;for(let i=0;i<t;i++){const s=e.len*((i+.5)/t-.5),r=e.x+s*Math.cos(e.a),o=e.z-s*Math.sin(e.a);Ti(r,o)<0?n++:ec(r,o)>1.25&&(n+=2)}return 1+n/t}function Ms(e){return Ts(e)||e.highway||e.fixed||e.feeder?0:Math.round(ml(e)*K1(e)*(e.wide?2.25:1)*(e.type==="road"?1:2**((e.level||1)-1)))}function Q1(e){const t=e.moduleBase??e.capital??Ms(e);return Math.ceil(t*.65)}function xw(e){const t=Q1(e);return e.moduleBase??(e.moduleBase=e.capital??Ms(e)),e.capital=(e.capital??Ms(e))+t,e.modules=(e.modules||0)+1,e.level=(e.level||1)+1,t}function tS(e){return Ts(e)||e.fixed||e.feeder?0:(e.capital??Ms(e))+(Number.isFinite(e.signal)?750:0)+(e.toll?e.toll.capital??1200:0)}const eS=(e,t)=>t.cond===0?0:tS(t)*.02*ra(e,sp(t));function rp(e){return Math.max(1,((e.lotW??3)+1)*((e.lotD??3)+1)/4)}function Wo(e){return e.abandoned||e.cond===0||!e.connected?0:e.units?e.units.filter(pr).length/e.units.length:Math.min(1,((e.staff||0)+(e.localStaff||0)+(e.visitingStaff||0))/Math.max(1,e.jobs||1))}function nS(e){const t=Wo(e)*rp(e),n=(e.roomsPerFloor?2.6:1)*(e.baseUnits?e.units.length/e.baseUnits:1),i=(e.landValue||1)*n*1.35**((e.level||1)-1),s={flat:1,store:1.2+.3*(e.localShare||0),farm:1,factory:1.35,company:1.6}[e.type];return t*i*(5.5+2.23*s)+(e.units&&t?e.units.reduce((r,o)=>r+(o.locals||0)*.8,0):0)}function yw(e){return e.money>=0||e.economy.loanHours>0?!1:(e.money+=5e3,e.economy.loanHours=$i*10,!0)}function iS(e){const t=e.economy,n={water:0,power:0,parking:0};let i=0,s=0,r=0,o=0,a=0,c=0,l=0;for(const g of e.objects){if(t.fees){const d=Dp(g);for(const x of["water","power","parking"])n[x]+=d[x]}if(Ts(g)){i+=nS(g);const d=rp(g)*Wo(g);c+=d;continue}const m=eS(e,g);r+=m,g.type==="road"&&m&&(o+=m,a+=g.len/2),["water","solar"].includes(g.type)&&g.capacity&&(l+=m*Math.max(0,1-4*(g.used||0)/g.capacity))}const u=.5*(o*Math.max(0,1-c/Math.max(1,a))+l),f=Object.entries(Z1).reduce((g,[m,d])=>g+(t.policies[m]?d:0),0),h=((e.pier?mo:0)+(e.lines||[]).reduce((g,m)=>g+(m.capital||0),0))*.02*ra(e,"transit"),p=t.loanHours>0?550:0,v=r+h+u+f+p;return s=n.water+n.power+n.parking,i*=t.taxRate/100,{tax:i,services:n,repayment:p,fees:s,base:r,transit:h,sprawl:u,policy:f,cost:v,net:i+s-v}}function sS(e){const t=e.economy,n=e.day*24+Math.floor(e.clock);if(t.stamp>=n)return 0;t.stamp=n;const i=e.riverPollution||0;na(e,!0),i!==e.riverPollution&&ip(e);const s=iS(e);s.repayment&&t.loanHours--;for(const o of["tax","fees","cost"])t.month[o]+=s[o]/$i;const r=e.money;yn(e,"tax",s.tax/$i),yn(e,"operating",-s.cost/$i);for(const[o,a]of Object.entries(s.services))yn(e,o,a/$i);return sh(e,s.net/$i),Np(e,Math.floor(e.clock)),e.money-r}function rS(e){const t=e.economy.month,n=(t.activity||0)+(t.events||0)+t.tax+t.fees+t.fares+(e.tollIncome||0)+(e.showIncome||0)+(e.ferryIncome||0);return{month:(e.day-1)/30,...t,tolls:e.tollIncome||0,shows:e.showIncome||0,ferries:e.ferryIncome||0,net:Math.round(n-t.cost)}}function oS(e){const t=rS(e);e.statements=[t,...e.statements||[]].slice(0,12),e.economy.month={tax:0,fees:0,cost:0,fares:0},e.showIncome=e.ferryIncome=e.tollIncome=0;for(const n of e.objects)n.toll&&(n.toll.month=0),n.sales&&(n.sales=n.salesPaid=0);return t.net}function aS(e,t){var s;const n=dd(e);let i=!1;for(const r of e.objects.filter(Ts)){const o=!r.connected||r.satisfaction<xn||r.roomsPerFloor&&((s=r.missing)==null?void 0:s.length);if(r.stress=o?(r.stress||0)+1:0,r.stress>=7&&!r.abandoned){r.abandoned=!0,i=!0;for(const a of r.units||[])Oe(a)&&fn(e,"departures",Oe(a)),delete a.locals,a.occupied=!1,delete a.expected}if(!o&&r.abandoned&&(delete r.abandoned,i=!0),o){r.growth=0;continue}r.cond=100;for(const a of r.units||[])a.cond=100;if(r.growth=n>=60&&(r.satisfaction??n)>=60&&Wo(r)>=.6?(r.growth||0)+(r.landValue>1&&Wo(r)>=.85?1.5:1):0,r.growth>=7&&t&&r.roomsPerFloor&&r.level>=3&&r.floors<10&&e.peak>=md({type:"tower"})&&e.jobAccess&&n>=65&&(t(r,r.units[0].rent),r.growth=0,i=!0),r.growth>=7&&(r.level||1)<3){r.level=(r.level||1)+1,r.growth=0,i=!0,t&&r.units&&e.jobAccess&&n>=65&&r.floors<(r.roomsPerFloor?10:3)&&(r.baseUnits??(r.baseUnits=r.units.length),t(r,r.units[0].rent));for(const a of r.units||[])a.quality=Math.max(a.quality,r.level);r.type==="factory"&&r.level===3&&(r.filters=!0)}}return i}const cS=e=>Math.ceil((100-e.cond)*(e.industry?4800:ml(e))/300),Ya=new Set(["road","bridge","circle","path"]),lS=new Set(["lamp","sewer","water","solar","pump","school","university","clinic","security","firehouse","recycling","landfill","busstand","busstop","rail","metro","shelter","bin","graveyard","park"]);function uS(e){if(!e.economy)return;const t=e.maintenance??(e.maintenance={}),n=e.objects.filter(r=>!r.fixed&&!r.feeder&&!r.highway&&r.cond<=65&&(Ya.has(r.type)&&t.roads!==!1||lS.has(r.type)&&t.services!==!1));n.sort((r,o)=>r.cond-o.cond||Number(Ya.has(o.type))-Number(Ya.has(r.type)));let i=0,s=0;for(const r of n){const o=cS(r);o>0&&e.money-o>=500&&(e.money-=o,s+=o,i++,r.cond=100)}i&&(e.economy.capital+=s,t.last={day:e.day,count:i,paid:s},e.redevelop=!0)}const op=[["link","First street","road",0,1,600,"Connect a local street to the highway. Tap inland to extend it, then finish the road.","Roads"],["lease","Welcome home","flat",0,1,1500,"Place water and solar beside a linked street, then zone homes. Owners list them automatically.","Housing"],["park","Meet in the park","park",500,5,1200,"Get five visits to parks. Place one within walking distance of occupied homes.","Parks"],["jobs","Local livelihoods","store",5,4,2e3,"Employ four residents. Place shops from Stores or accept business offers at the City desk.","Jobs"],["supply","Reliable services","water",8,3,2400,"Serve every occupied home with water and power at three consecutive day changes. Keep at least eight residents.","Utilities"],["wishes","Good neighbours","bench",10,3,1400,"Complete three requests. Residents need to visit what you build.","Requests"],["rides","Leave the car","road",4e3,10,3200,"Carry ten passengers to their stops. Connect homes to workplaces and schools.","Transport"],["profit","In the green","bank",20,2,3e3,"Finish two consecutive months with a positive operating balance.","Finances"],["school","Graduation day","school",1500,3,4200,"Celebrate three graduations. Build schools near families and keep them in good condition.","Education"],["clean","Clean air","tree",50,5,5500,"Keep all occupied homes free from industrial air pollution for five day changes with at least 50 residents.","Industry"],["square","A town worth walking","park",500,3,2500,"Keep 500 residents, 70% satisfaction and no overloaded local streets for three consecutive days. Claim to unlock Clocktower Square in Outdoors.","Traffic"],["festival","A night to remember","lamp",3e3,1,8e3,"Host a festival with guests and no crowd trouble.","Festivals"]].map(([e,t,n,i,s,r,o,a])=>({id:e,title:t,icon:n,unlock:i,target:s,reward:r,description:o,action:a}));function fS(e){if(e.goalDay===e.day)return;const t=e.goalDay===e.day-1;e.goalDay=e.day;const n=e.objects.filter(a=>a.units&&a.population>0),i=n.reduce((a,c)=>a+c.population,0),s=a=>["water","solar"].every(c=>{var u;const l=(u=a.supplies)==null?void 0:u[c];return(l==null?void 0:l.need)>0&&l.received>=l.need}),r=(a,c)=>c?1+(t&&a||0):0,o=e.objects.filter(a=>a.type==="road"&&!a.highway&&a.cond);e.squareDays=r(e.squareDays,i>=500&&e.satisfaction>=70&&o.length>0&&o.every(a=>!(a.load>100))),e.servedDays=r(e.servedDays,i>=8&&n.every(s)),e.cleanDays=r(e.cleanDays,i>=50&&n.every(a=>{var c;return((c=a.environment)==null?void 0:c.air)===0}))}function _w(e,t,n){const i={link:+n,lease:0,park:0,jobs:0,supply:e.servedDays||0,wishes:e.favours||0,rides:0,profit:0,school:0,clean:e.cleanDays||0,square:e.squareDays||0,festival:e.successfulFestivals||0};for(const r of e.objects){if(r.units)for(const o of r.units)(o.occupied||o.locals)&&i.lease++;r.type==="park"&&(i.park+=r.visits||0),i.jobs+=r.localStaff||0,i.school+=r.graduates||0}for(const r of t)(r.job||r.regionalJob)&&i.jobs++;for(const r of e.lines||[])i.rides+=r.trips||0;for(const r of e.statements||[]){if(r.net<=0)break;i.profit++}const s=e.awards??(e.awards={});return op.map(r=>{const o=(e.peak||0)>=r.unlock;o&&i[r.id]>=r.target&&!s[r.id]&&(s[r.id]={day:e.day});const a=s[r.id];return{...r,unlocked:o,value:a?r.target:Math.min(r.target,i[r.id]),earned:!!a,paid:!!(a!=null&&a.paid)}})}function Mw(e,t){var s;const n=op.find(r=>r.id===t),i=(s=e.awards)==null?void 0:s[t];return!n||!i||i.paid?0:(i.paid=!0,e.money+=n.reward,n.reward)}const ap="blockhouse-v4";function eu(e){var i;Object.assign(e,{v:4,serial:e.serial||0,clock:e.clock??8,weather:e.weather||"Clear",graphics:e.graphics||"high",radius:e.radius??(e.v<4?70:22)});const t=new Set;e.objects=e.objects.filter(s=>s.type!=="parking"?!0:(t.add(s.id),Number.isFinite(s.capital)&&s.capital>0&&(e.money+=s.capital),!1)),e.purchases&&delete e.purchases.parking,t.has((i=e.lastBuild)==null?void 0:i.id)&&delete e.lastBuild;for(const[s,r]of Object.entries(e.vehicles||{}))t.has(r.lot)&&delete e.vehicles[s];const n=e.objects.find(s=>s.fixed&&(s.gate||s.highway)&&!s.north);if(n){const s=!!n.corner&&Math.abs(n.a)>.01;n.fixed=!1;const r=pn(e.objects).get(n)||[],o=Math.min(-51,...e.objects.filter(c=>!c.len).map(c=>c.z-8),...(e.zones||[]).flatMap(c=>c.plots.map(([,l])=>l-8))),a=lp(o);if(e.objects.push(a),s){if(e.objects=e.objects.filter(c=>c!==n),r.length){const c=n.x+(o-n.z)/-Math.tan(n.a),l=Math.min(c,...r.map(f=>f.x)),u=Math.max(c,...r.map(f=>f.x));if(u-l>.05){const f=(l+u)/2;e.objects.push({...rr("road",f,o-(f-c)*Math.tan(n.a),n.a,(u-l)/Math.cos(n.a)),feeder:!0})}}}else if(r.length||e.objects.some(c=>c.units)){delete n.gate,delete n.highway,n.feeder=!0;const c=Math.min(n.x+n.len/2-1,74);Math.abs(n.z-o)>.1&&e.objects.push({...rr("road",c,(n.z+o)/2,Math.PI/2,Math.abs(n.z-o)),feeder:!0})}else e.objects=e.objects.filter(c=>c!==n);e.radius=Math.max(e.radius,54,Math.abs(o)+3)}for(const s of e.objects)if(s.id=String(s.id??rr(s.type,0,0).id),s.a??(s.a=0),s.type==="flat"){if(s.style??(s.style=0),s.units??(s.units=Array.from({length:s.floors||1},()=>({...vr(),rent:s.rent??900,occupied:!!s.occupied}))),s.units=s.units.map(r=>({...vr(),...r})),t.size)for(const r of s.units)for(const o of r.family||[])t.has(o.dest)&&Object.assign(o,Kt(s).entrance,{dest:s.id,path:[],activity:"Home",plan:"Home"});s.floors=Math.ceil(s.units.length/(s.roomsPerFloor||1))}return tM(e),Go(e),u1(e),e}const vr=()=>({rent:900,quality:1,cond:100,occupied:!1}),rr=(e,t,n,i=0,s)=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),type:e,x:t,z:n,a:i,...s&&{len:s},...e==="flat"&&{floors:1,style:Math.floor(Math.random()*3),units:[vr()]}});function Sw(e,t=900){return e.roomsPerFloor=5,e.floors=2,e.units=Array.from({length:10},()=>({...vr(),rent:t})),e}function hS(e,t=900){if(e.floors>=12)return!1;e.floors++;for(let n=0;n<(e.roomsPerFloor||1);n++)e.units.push({...vr(),rent:t});return!0}function bw(e){const t=e.units.filter(n=>n.occupied||n.locals);return{filled:t.length,total:e.units.length,income:t.reduce((n,i)=>n+i.rent,0)}}function dS(e,t){e.rent=Math.max(100,Math.min(5e3,Math.round(t/50)*50)),delete e.unlisted,e.occupied||delete e.expected}const pS=e=>Math.ceil(e.day/30)*30+1,cp=(e,t)=>Math.min(5e3,e.rent+t);function ww(e,t,n){return!Number.isInteger(n)||n<50||n%50||n>5e3-Math.min(...t.units.map(i=>i.rent))?!1:(t.rentNotice={amount:n,day:pS(e)},!0)}function mS(e,t,n,i,s){var l,u,f;const r=cp(n,i);if(r<=n.rent)return 0;const{fair:o,score:a}=Xo(e,t,n,s),c=o*(((u=(l=n.family)==null?void 0:l[0])==null?void 0:u.budgetFactor)??1)*((f=n.family)!=null&&f.some(h=>h.job)?1.12:1);return Math.max(.02,Math.min(.98,.09+.65*(r-n.rent)/n.rent+.75*(r/c-1)+(55-a)/220))}function gS(e,t,n,i){var o,a;const{amount:s}=t.rentNotice,r=[];for(const[c,l]of t.units.entries()){const u=cp(l,s);if(!(u===l.rent||l.unlisted)){if(pr(l)){const f=n()<mS(e,t,l,s,i);r.push({index:c,name:((a=(o=l.family)==null?void 0:o[0])==null?void 0:a.name)??"Local household",left:f}),f&&(e.economy&&fn(e,"departures",Oe(l)),delete l.locals,l.occupied=!1,l.listAfter=e.day+1)}dS(l,u)}}return delete t.rentNotice,t.renewals={day:e.day,decisions:r},r}function lp(e=-51){return{...rr("road",0,e,0,180),fixed:!0,highway:!0,north:!0}}function vS(){return eu({v:4,money:48e3,day:1,clock:14,radius:54,community:!0,objects:[lp()]})}function xS(){return $1(vS(),!0)}function Ew(){for(const e of[ap,"blockhouse-v3","blockhouse-v2","blockhouse-v1","blockhouse"])try{const t=JSON.parse(localStorage.getItem(e));if(Array.isArray(t==null?void 0:t.objects)&&Number.isFinite(t.money)&&Number.isFinite(t.day)&&t.objects.every(n=>de[n.type]&&Number.isFinite(n.x)&&Number.isFinite(n.z)))return eu(t)}catch{}return null}function Tw(e){if(e===globalThis.blockhouseVisit)return!1;try{return localStorage.setItem(ap,JSON.stringify(e)),!0}catch{return!1}}function Za(e,t){const{w:n,d:i}=Me(t),s=Math.cos(t.a),r=Math.sin(t.a),o=e.x-t.x,a=e.z-t.z;return Math.max(0,Math.hypot(Math.max(0,Math.abs(o*s-a*r)-n/2),Math.max(0,Math.abs(o*r+a*s)-i/2))-2.5)}function nu(e,t=pn(e.objects)){const n=new Set;for(const[i,s]of t)s.some(r=>Number.isFinite(r.cost))&&n.add(i);return n}function Xo(e,t,n,i=nu(e)){var f,h,p;const s=(v,g)=>e.objects.some(m=>m.type===v&&m.cond!==0&&(v!=="road"||i.has(m))&&Za(t,m)<=g),r=[];let o=35+n.quality*12;for(const[v,g,m,d]of[["road",3,15,"No road link to town"],["park",8,12,"No park nearby"],["store",9,8,"No store nearby"],["security",12,16,"Safety"],["lamp",5,5,"Dark at night"]])t.rich&&v==="security"||(v==="road"?t.roadConnected??s(v,g):s(v,g))?o+=m+2*Math.max(0,...e.objects.filter(x=>x.type===v&&x.cond&&Za(t,x)<=g).map(x=>x.level-1)):r.push(d);const a=Math.min(...(n.family||[{mood:0}]).map(v=>v.mood));if(o+=a,a<-10&&r.push("Neighbour disputes"),t.rich&&(o+=8),!t.rich&&s("store",.8)&&(o-=10,r.push("Store noise next door")),t.clinic&&(o+=5),t.school&&(o+=5),(f=n.family)!=null&&f.some(v=>v.health<70)&&(o-=8),t.odor&&(o-=t.odor,t.pumpOdor&&r.push("Pump smell · Move the station at least 8 m away"),(t.backupOdor||!t.pumpOdor)&&r.push("Sewage smell · Check pumping capacity on this road network")),(h=t.environment)!=null&&h.air&&(o-=t.environment.air,r.push("Air pollution")),e.objects.some(v=>v.type==="road"&&v.load>100&&Za(t,v)<5)&&(o-=8,r.push("Traffic noise")),(p=t.environment)!=null&&p.noise&&(o-=t.environment.noise,t.environment.powerNoise&&r.push("Power equipment noise"),(!t.environment.powerNoise||t.environment.industrialNoise)&&r.push("Industrial noise")),e.community&&t.supplies)for(const[v,g]of Object.entries(Ke)){if(v==="recycling"&&(e.peak||0)<pd&&!t.supplies[v].need)continue;const{need:m,received:d,available:x}=t.supplies[v],_=n.occupied&&m?d/m:Math.min(1,x/g.use);o+=_*9-3,_<1&&r.push(g.name+" shortage")}e.economy&&t.satisfaction!=null&&(o=(o+t.satisfaction)/2,e.economy.taxRate>100&&r.push("High taxes")),o=Math.max(1,o);const c=Math.round((450+n.quality*200+o*5)*(1+(e.housingPremium||0)/100)),l=n.rent/c,u=Math.min(.92,Math.max(5e-4,(1+Math.min(10,e.favours||0)*.02)*(o/100)*.33*Math.exp(4*(1-l))));return n.rent>c&&(o-=(n.rent-c)/8,r.push("Rent is too high")),n.cond<60&&(o-=(60-n.cond)/2,r.push("Needs repair")),{score:Math.round(Math.max(0,Math.min(100,o))),why:r,fair:c,chance:t.noiseConflict||e.economy&&t.satisfaction<xn?0:Math.min(.96,u*gM(e))}}function Aw(e,t=Math.random){var o;const n=e.day*24+Math.floor(e.clock);if(!e.community||n%2||e.round===n)return;e.round=n;let i=0;if(e.economy){if(e.satisfaction<xn||((o=e.census)==null?void 0:o.named)>=dM)return;for(const a of e.objects)for(const c of a.units||[])c.expected&&i++;if(i>=4)return}const s=pn(e.objects),r=nu(e,s);for(const a of e.objects.filter(c=>c.units))if(!(e.economy&&(!a.connected||a.abandoned))&&a.units.some(c=>!pr(c)&&!c.unlisted&&!c.expected)&&!(a.zoned&&!$s(s,a))){for(const c of a.units)if(!c.unlisted&&e.day>=(c.listAfter||0)&&!pr(c)&&!c.expected&&t()<Xo(e,a,c,r).chance&&(c.expected=!0,e.economy&&++i>=4))return}}function Cw(e){if(e.economy)return sS(e);for(const t of e.objects)for(const n of t.units||[])n.occupied&&(e.rentEarned=(e.rentEarned||0)+n.rent/720)}function Rw(e,t=Math.random){var c,l,u,f,h,p;e.notice="",e.day++,Yd(e,t),c1(e),e.weather=Fo(e.day,0);for(const v of e.objects)!v.fixed&&!v.feeder&&!v.units&&(v.cond=Math.max(0,v.cond-.6/v.level));uS(e);const n=pn(e.objects),i=nu(e,n),s=e.objects.filter(v=>v.type==="flat");e.economy&&dd(e);const r=[];for(const v of s){for(const m of v.units)m.cond=Math.max(0,m.cond-.2);if(((c=v.rentNotice)==null?void 0:c.day)===e.day){r.push(...gS(e,v,t,i));continue}const g=!e.community&&(!v.zoned||$s(n,v));for(const m of v.units){if(!m.occupied&&!g)continue;const d=Xo(e,v,m,i).score;!e.community&&!m.unlisted&&e.day>=(m.listAfter||0)&&!m.occupied&&t()<Xo(e,v,m,i).chance?m.occupied=!0:m.occupied&&(d<40||v.satisfaction<xn||(l=m.family)!=null&&l.some(x=>x.mood<=-35))&&t()<.12&&(e.notice=(((f=(u=m.family)==null?void 0:u[0])==null?void 0:f.name)??"A household")+" moved out "+((h=m.family)!=null&&h.some(x=>x.mood<=-35)?"after neighbourhood disputes":(p=v.environment)!=null&&p.air?"due to pollution":"due to low satisfaction"),e.economy&&fn(e,"departures",Oe(m)),m.occupied=!1)}}if(e.economy&&mM(e,t),q1(e,t),e.community&&wM(e,t),e.notice=z1(e,t)||e.notice,Go(e),e.economy&&aS(e,hS)&&(e.redevelop=!0,Go(e)),fS(e),(e.day-1)%30)return e.notice;const o=x1(e),a=r.filter(v=>v.left).length;return"Month closed · "+(o>=0?"+":"−")+"₹"+Math.abs(o)+(r.length?" · "+(r.length-a)+" stayed · "+a+" moved out":" · Tap your balance for details")}const up=["Mixed","Harbour spire","Glass terraces","Twin towers","Brick"],fp=["Mixed","Pool terraces","Sky gardens","Classic"];function Pw(e){if(e.type!=="company"&&!e.roomsPerFloor)return;const t=e.type==="company"?up[1]:fp[1];if(e.architecture)return e.architecture===t?t:void 0;if(Math.abs(Math.sin(e.x*17.17+e.z*3.73)*3691.7)%1<((e.level||1)>1?.34:.19))return t}function Lw(e,t){const n=e.type==="company",i=e.level||1,s=n?12+i*2:Math.min(14,(e.floors||2)+i-1),r=(n?"spire/":"pool/")+s,o=n?1.27:1.63,a=.22,c=a+o*s,l=14867661,u=11635808,f=2702403,h=5403462,p=d=>d<2?2.76:d<s-6?2.36:d<s-2?1.96:1.49,v=d=>d<2?0:d%4<2?-.29:.29,g=on(r+"/glass",d=>{for(let x=0;x<s;x++){const _=a+(x+.5)*o;if(n){const M=2*p(x);d("tube",3766667,0,_,0,M,o,M)}else d("soft",4614517,v(x),_,-.19,4.42,o,4.45)}n&&d("taper",6658213,0,c+.85,0,2.85,1.7,2.85)});g.material=nd;const m=on(r+"/frame",d=>{const x=(...E)=>d("block",...E),_=(E,w,T,b)=>d("tube",E,0,w,0,T,b,T);if(x(8947840,0,-.58,0,5.98,1.52,5.98),x(l,0,.18,0,5.98,.09,5.98),n){for(let E=1;E<=s;E++){const w=a+E*o,T=p(E-1);_(f,w-.085,2*T+.05,.17),_(E===2||p(E)<T?u:9546927,w,2*T+.16,.065)}for(const[E,w]of[[0,2],[2,s-6],[s-6,s-2],[s-2,s]]){const T=o*(w-E),b=a+o*E+T/2,S=p(E);for(let y=0;y<10;y++){const A=y*Math.PI/5,L=Math.sin(A),D=Math.cos(A);x(y%2?l:u,L*S,b,D*S,.078,T,.25,0,A),E>=2&&x(f,Math.sin(A+Math.PI/10)*S*.951,b,Math.cos(A+Math.PI/10)*S*.951,.043,T,.055,0,A+Math.PI/10)}}for(let E=0;E<4;E++)_(u,c+.38+E*.4,2.78-E*.19,.058);_(f,c+1.76,2.16,.15),_(9544869,c+2.17,1.19,.74),_(u,c+2.62,.58,.51),_(l,c+4,.085,2.56),_(14968133,c+5.29,.14,.13)}else{for(let E=1;E<=s;E++){const w=a+E*o,T=v(E);d("soft",l,0,w,0,5.83,.16,5.85);for(const b of[-1,1]){const S=b*2.68;if(x(7507859,0,w+.28,S,4.85,.38,.06),x(f,0,w+.49,S,4.89,.04,.07),x(f,b*2.71,w+.48,0,.055,.05,4.95),E<s){for(const A of[-1.44,0,1.44])x(f,T+A,w+o/2,b*2.23-.19,.07,o,.09);x(10513224,T+b*2.2,w+o/2,b*.9,.18,o,1.47)}const y=b*(E%2?1.56:-1.56);x(7957337,y,w+.21,S,1.18,.36,.32);for(let A=-1;A<=1;A++)d("stone",A?h:7968845,y+A*.37,w+.49,S,.52,.44,.42)}}x(10846305,0,c+.095,0,4.99,.05,4.94),x(l,1.15,c+.18,0,1.91,.15,4.16),x(2199197,1.15,c+.26,0,1.69,.03,3.94);for(let E=0;E<4;E++)x(7587519,1.15,c+.28,-1.79+E*.23,1.59,.02,.08);x(9659209,-1.31,c+.73,-1.44,1.85,1.26,1.59),x(l,-1.31,c+1.4,-1.44,2,.1,1.76);for(const E of[-2.18,-.29])x(f,E,c+.81,1.98,.07,1.4,.07);for(let E=0;E<11;E++)x(u,-1.24,c+1.5,-.65+E*.28,2.16,.09,.12);for(const E of[-1.83,-.92])x(l,E,c+.23,.89,.59,.21,1.52)}const M=n?2.76:2.12;x(f,0,.86,M,1.48,1.28,.09);for(const E of[-1,1])x(6521994,E*.34,.85,M+.06,.61,1.12,.045),x(u,E*.81,.88,M+.08,.09,1.34,.13),x(f,E*2,.38,2.53,1.24,.32,.61),d("stone",h,E*2,.64,2.53,1.16,.5,.56);x(u,0,1.53,2.49,2.26,.105,1)});t.add(m,g)}const hl=15e5;function dn(e){if(!e)throw Error("This invitation is incomplete or unsupported.")}function ke(e,t,n){return dn(Number.isFinite(e)&&e>=t&&e<=n),e}function hp(e){return{x:ke(e.x,-230,230),z:ke(e.z,-230,385),a:ke(e.a??0,-1e3,1e3)}}function dp(e){dn(typeof e.type=="string"&&Object.hasOwn(de,e.type)&&e.type!=="parking");const t={type:e.type,...hp(e)};for(const n of["wide","bridge","tunnel","feeder","generator","regional","terrace","rich","infill"])e[n]===!0&&(t[n]=!0);["road","path"].includes(t.type)&&(t.len=ke(e.len,.01,500));for(const n of["lotW","lotD"])e[n]&&(t[n]=ke(e[n],.1,60));for(const n of["style","shopStyle","level"])Number.isInteger(e[n])&&(t[n]=ke(e[n],0,12));return typeof e.surface=="string"&&Object.hasOwn(fs,e.surface)&&(t.surface=e.surface),[...up,...fp,"Garden","Modern"].includes(e.architecture)&&(t.architecture=e.architecture),e.special&&Fp.some(n=>n.type===e.type&&n.special===e.special)&&(t.special=e.special),t.type==="flat"&&(t.floors=ke(e.floors||1,1,12),dn(Number.isInteger(t.floors)),e.roomsPerFloor===5&&(t.roomsPerFloor=5)),e.toll&&t.type==="road"&&(t.toll={offset:ke(e.toll.offset??0,-500,500)}),t}function pp(e){dn(typeof e.finish=="string"&&Object.hasOwn(rd,e.finish));const t={...hp(e),finish:e.finish};return e.cuts&&(dn(Array.isArray(e.cuts)&&e.cuts.length<=64),t.cuts=e.cuts.map(n=>(dn(Array.isArray(n)&&n.length>=3&&n.length<=64),n.map(([i,s])=>[ke(i,-.501,.501),ke(s,-.501,.501)])))),t}function yS(e){var t;return{v:1,east:!!e.east,clock:e.clock,day:e.day,tiles:e.tiles,north:((t=e.objects.find(n=>n.highway))==null?void 0:t.z)??-51,sites:e.objects.filter(n=>!n.highway).map(n=>({...dp(n),...n.units?{people:n.units.reduce((i,s)=>i+Oe(s),0)}:{}})),paving:(e.pavers||[]).map(pp)}}function _S(e){dn((e==null?void 0:e.v)===1&&Array.isArray(e.sites)&&e.sites.length<=5e3&&Array.isArray(e.paving)&&e.paving.length<=15e3&&Array.isArray(e.tiles)&&e.tiles.length<=121&&e.tiles.every(i=>Number.isInteger(i)&&i>=0&&i<121));const t=xS();t.tiles=[...new Set(e.tiles)],t.east=e.east===!0,t.day=ke(e.day,1,1e7),t.clock=ke(e.clock,0,24),t.objects[0].z=ke(e.north,-230,0);let n=0;for(const i of e.sites){const s=dp(i);s.len&&dn(++n<=1200);const r={...rr(s.type,s.x,s.z,s.a),...s,cond:100};if(r.units){let o=ke(i.people??0,0,1800);dn(Number.isInteger(o));const a=r.floors*(r.roomsPerFloor||1);r.units=Array.from({length:a},(c,l)=>{const u=Math.ceil(o/(a-l));return o-=u,{locals:u,quality:1,cond:100,rent:900}})}t.objects.push(r)}return t.pavers=e.paving.map(pp),t.hideBadges=!0,eu(t)}async function Iw(e){const t=new TextEncoder().encode(JSON.stringify(yS(e)));dn(t.length<=hl);const n=await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();let i="";for(const s of new Uint8Array(n))i+=String.fromCharCode(s);return btoa(i).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"")}async function MS(e){dn(e.length<=hl&&/^[a-zA-Z0-9_-]+$/.test(e));const t=Uint8Array.from(atob(e.replaceAll("-","+").replaceAll("_","/")),r=>r.charCodeAt(0)),n=new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),i=[];let s=0;for(;;){const{value:r,done:o}=await n.read();if(o)break;if((s+=r.length)>hl)throw await n.cancel(),Error("Invitation too large");i.push(r)}return _S(JSON.parse(await new Blob(i).text()))}const cs={},mp=cs==null?void 0:cs.VITE_SUPABASE_URL,gp=cs==null?void 0:cs.VITE_SUPABASE_PUBLISHABLE_KEY,vp=!!(mp&&gp);let ls;const SS=()=>!!ls;async function oa(e,t,n=t?"POST":"GET",i=!1){if(!vp)throw Error("Cloud unavailable");const s={apikey:gp,"Content-Type":"application/json"};if(i){if(!ls)throw Error("Sign in first");s.Authorization="Bearer "+ls.access_token}const r=await fetch(mp+e,{method:n,headers:s,body:t?JSON.stringify(t):void 0});if(!r.ok)throw r.status===401&&(ls=null,xr=!1),Error("Request failed");const o=await r.text();return o?JSON.parse(o):null}async function Dw(e,t,n){const i=await oa("/auth/v1/"+(n?"signup":"token?grant_type=password"),{email:e,password:t});i.access_token&&(ls=i)}function Uw(){iu()&&xp(!1).catch(()=>{}),ls=null,xr=!1}const bS=/^BH-[0-9A-F]{16}$/;async function wS(e){if(!bS.test(e))throw Error("Invalid ID");return oa("/rest/v1/rpc/visit_blockhouse",{friend_code:e})}const Cr=(e,t={})=>oa("/rest/v1/rpc/"+e,t,"POST",!0),Nw=e=>Cr("publish_blockhouse",{snapshot:e}),kw=e=>Cr("backup_blockhouse",{city:e}),zw=()=>Cr("restore_blockhouse");async function Fw(e){return e.length?oa("/rest/v1/rpc/blockhouse_friends",{codes:e.slice(0,50)}):[]}let xr=!1;const iu=()=>xr&&SS();async function xp(e){xr=e;try{await Cr("blockhouse_presence",{active:e})}catch(t){throw xr=!1,t}}function Ja(){!document.hidden&&navigator.onLine&&iu()&&Cr("blockhouse_presence",{active:!0}).catch(()=>{})}vp&&typeof window<"u"&&(setInterval(Ja,4e4),document.addEventListener("visibilitychange",Ja),window.addEventListener("online",Ja),window.addEventListener("pagehide",()=>{iu()&&xp(!1).catch(()=>{})}));const To=location.hash,yp=/^#(visit|friend)=/.test(To),ES=location.href.split("#")[0];window.addEventListener("hashchange",()=>{(yp||/^#(visit|friend)=/.test(location.hash))&&location.reload()});async function TS(){if(yp){document.body.classList.add("visiting");const e=document.createElement("div");e.id="visitor";const t=document.createElement("span"),n=document.createElement("button");n.textContent="My city",n.onclick=()=>location.replace(ES),t.textContent="Opening city…",e.append(t,n),document.body.append(e);try{const i=To.slice(To.indexOf("=")+1),s=await MS(To.startsWith("#friend=")?await wS(i):i);window.blockhouseVisit=s;const r=s.objects.reduce((o,a)=>o+(a.units||[]).reduce((c,l)=>c+l.locals,0),0);t.textContent="Visiting "+(s.east?"Eastbank":"Willow Vale")+" · "+r+" residents",await du(()=>import("./main-Cu-2lfjg.js"),[],import.meta.url)}catch{t.textContent="Visit unavailable. Ask for a new invitation."}}else await du(()=>import("./main-Cu-2lfjg.js"),[],import.meta.url)}TS();export{nd as $,kn as A,ve as B,Bt as C,an as D,Kt as E,jt as F,Gs as G,iS as H,Oh as I,is as J,or as K,Sd as L,Do as M,_M as N,me as O,Ts as P,Je as Q,ni as R,Ul as S,Fe as T,co as U,N as V,K_ as W,Bp as X,dl as Y,Pw as Z,Lw as _,vp as a,ti as a$,ZS as a0,Op as a1,mr as a2,i1 as a3,W_ as a4,jh as a5,wh as a6,Fh as a7,Zn as a8,ln as a9,mb as aA,B1 as aB,Wa as aC,gM as aD,uM as aE,Oe as aF,fn as aG,Cl as aH,Ri as aI,qS as aJ,xu as aK,os as aL,vf as aM,NS as aN,pl as aO,CS as aP,Cp as aQ,ih as aR,Lp as aS,Pp as aT,Rp as aU,Kc as aV,md as aW,pt as aX,AS as aY,JM as aZ,Zb as a_,de as aa,$h as ab,$S as ac,tb as ad,_n as ae,$_ as af,QS as ag,kl as ah,Ol as ai,Mr as aj,RM as ak,zS as al,Lh as am,GS as an,XS as ao,WS as ap,Sb as aq,xs as ar,Ci as as,xn as at,Ge as au,rr as av,Sw as aw,hS as ax,pr as ay,Ep as az,Tw as b,kp as b$,FS as b0,Bh as b1,BS as b2,Ch as b3,bi as b4,Ih as b5,yr as b6,Hh as b7,VS as b8,Jb as b9,Cw as bA,Fo as bB,Gl as bC,pi as bD,Rw as bE,dd as bF,xS as bG,ip as bH,Ce as bI,nw as bJ,Ln as bK,yn as bL,sh as bM,Tr as bN,Ew as bO,$1 as bP,Jl as bQ,Go as bR,kS as bS,Gp as bT,dm as bU,KS as bV,qh as bW,OS as bX,Nl as bY,$c as bZ,vM as b_,yb as ba,yi as bb,sd as bc,ah as bd,eb as be,gu as bf,nM as bg,Ao as bh,jo as bi,HS as bj,kb as bk,qM as bl,zM as bm,Ub as bn,Nb as bo,hn as bp,S1 as bq,wb as br,pn as bs,Ne as bt,Z as bu,ql as bv,Ar as bw,Er as bx,PM as by,Es as bz,bS as c,gr as c$,jf as c0,Fp as c1,aw as c2,qo as c3,nh as c4,jS as c5,hi as c6,zh as c7,ab as c8,Yb as c9,d1 as cA,lb as cB,tr as cC,Zd as cD,N1 as cE,hb as cF,db as cG,ld as cH,Xd as cI,Kf as cJ,DS as cK,Ib as cL,LM as cM,Cd as cN,bw as cO,ub as cP,dr as cQ,C1 as cR,IS as cS,RS as cT,Fb as cU,fw as cV,V1 as cW,Aw as cX,sa as cY,Qb as cZ,Hl as c_,cb as ca,US as cb,Xb as cc,tw as cd,E1 as ce,ja as cf,ys as cg,j_ as ch,bb as ci,pe as cj,jb as ck,rw as cl,$t as cm,fb as cn,YS as co,Vo as cp,yw as cq,iw as cr,y1 as cs,PS as ct,nu as cu,tu as cv,_i as cw,rs as cx,lM as cy,Vb as cz,Dw as d,Bb as d$,uo as d0,pb as d1,uw as d2,ew as d3,$b as d4,zb as d5,ow as d6,m_ as d7,vw as d8,Kd as d9,pw as dA,xb as dB,ra as dC,vb as dD,qb as dE,eM as dF,Gb as dG,sp as dH,eS as dI,Ms as dJ,cS as dK,Q1 as dL,Hb as dM,th as dN,Ke as dO,P1 as dP,jd as dQ,Td as dR,ia as dS,sb as dT,ad as dU,sM as dV,ib as dW,Ab as dX,Eb as dY,mo as dZ,LS as d_,ol as da,xM as db,iM as dc,Y1 as dd,Z1 as de,Mi as df,Jd as dg,Li as dh,R1 as di,_b as dj,Xo as dk,Qf as dl,Of as dm,Zc as dn,sw as dp,Wb as dq,Pi as dr,JS as ds,ea as dt,nb as du,pd as dv,_w as dw,Vd as dx,Gd as dy,gw as dz,MS as e,Db as e0,gb as e1,hw as e2,lw as e3,cp as e4,mS as e5,mw as e6,Mw as e7,Zf as e8,o1 as e9,rb as ea,ob as eb,rd as ec,Kb as ed,Pb as ee,Cb as ef,dw as eg,cw as eh,up as ei,fp as ej,nS as ek,$s as el,pM as em,Rb as en,Wl as eo,AM as ep,Oo as eq,Mb as er,Tb as es,pS as et,ww as eu,Wo as ev,dS as ew,vd as ex,xw as ey,Ob as ez,Fw as f,Iw as g,xp as h,kw as i,Lb as j,ec as k,Uw as l,on as m,eu as n,Mo as o,Nw as p,fs as q,zw as r,SS as s,be as t,te as u,iu as v,Me as w,Ti as x,Qo as y,lr as z};
