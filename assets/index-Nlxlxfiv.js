(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function e(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(r){if(r.ep)return;r.ep=!0;const s=e(r);fetch(r.href,s)}})();function gu(n){var e,i;const t=n.objects.filter(r=>r.type==="bank"&&r.cond>0);for(const r of n.objects)for(const s of r.units||[]){if(!s.occupied||!((e=s.family)!=null&&e.length)){delete s.account;continue}const a=s.family[0].id;((i=s.account)==null?void 0:i.owner)!==a&&(s.account={owner:a,cash:0,savings:0});const o=t.filter(c=>gt(r,c)<=30).sort((c,l)=>gt(r,c)-gt(r,l))[0];s.account.bank=o==null?void 0:o.id}}function Zf(n){gu(n);for(const t of n.objects)for(const e of t.units||[]){const i=e.account;if(!i)continue;const r=e.family.reduce((o,c)=>o+(c.age<18?0:c.job?118:76),0),s=r-16*e.family.length-Math.round(e.rent/30),a=i.savings;if(i.cash+=s,i.bank){if(i.cash>0){const o=Math.floor(Math.max(0,s)*.65);i.cash-=o,i.savings+=o}else if(i.cash<0){const o=Math.min(-i.cash,i.savings);i.cash+=o,i.savings-=o}(n.day-1)%30===0&&(i.savings+=Math.floor(a*.005))}i.cash=Math.max(0,i.cash),i.income=r,i.costs=r-s,i.change=i.savings-a}}function _u(n,t){return n.objects.flatMap(e=>(e.units||[]).flatMap((i,r)=>i.account&&(!t||i.account.bank===t.id)?[{home:e,i:r,name:i.family[0].name,...i.account}]:[]))}const Ti={water:{name:"Water",unit:"L/day",use:120,capacity:7200,range:24},solar:{name:"Power",unit:"kWh/day",use:4,capacity:200,range:23},recycling:{name:"Waste",unit:"kg/day",use:1,capacity:80,range:28}},Kf=24,Jf=15,Ir=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z);function Qf(n,t){let e=0,i=0;for(const r of t){if(r.cond===0)continue;const s=Ir(n,r);if(r.type==="landfill"){e+=Math.max(0,1-s/18)*24;continue}e+=Math.max(0,1-s/Kf)*(r.filters?12:38),i+=Math.max(0,1-s/Jf)*(n.rich?12:28)}return{air:Math.min(40,Math.round(e)),noise:Math.min(28,Math.round(i))}}function Oa(n){const t=n.objects.filter(i=>i.units),e=n.objects.filter(i=>i.type==="factory"||i.type==="landfill");for(const i of t)i.population=i.units.reduce((r,s)=>{var a;return r+(((a=s.family)==null?void 0:a.length)||0)},0),i.clinic=n.objects.some(r=>r.type==="clinic"&&r.cond>0&&Ir(r,i)<22),i.school=n.objects.some(r=>r.type==="school"&&r.cond>0&&Ir(r,i)<24),i.environment=Qf(i,e),i.supplies={};for(const[i,r]of Object.entries(Ti)){const s=n.objects.filter(o=>o.type===i||i==="recycling"&&o.type==="landfill");for(const o of s)o.used=0,o.capacity=o.cond>0?o.type==="landfill"?Math.min(100*o.level,tl(o)-(o.stored||0)):r.capacity*o.level:0;if(i==="recycling"){for(const o of s)o.used=o.processed||0;for(const o of t){const c=(o.waste||0)+(o.picked||0);o.supplies[i]={need:c,received:o.picked||0,available:s.some(l=>l.capacity>l.used)?1:0}}continue}const a=[];for(const o of t){o.supplies[i]={need:o.population*r.use,received:0,available:0};for(const c of s){const l=Ir(o,c);l<=r.range&&a.push({home:o,plant:c,d:l})}}a.sort((o,c)=>+(o.plant.type==="landfill")-+(c.plant.type==="landfill")||o.d-c.d);for(const{home:o,plant:c}of a){const l=o.supplies[i],h=Math.min(l.need-l.received,c.capacity-c.used);l.received+=h,c.used+=h}for(const{home:o,plant:c}of a)o.supplies[i].available+=c.capacity-c.used}}function td(n,t){const e={need:0,received:0,capacity:0};for(const i of n.objects)(i.type===t||t==="recycling"&&i.type==="landfill")&&(e.capacity+=i.capacity||0),i.supplies&&(e.need+=i.supplies[t].need,e.received+=i.supplies[t].received);return e}const tl=n=>6e3*(n.level||1),fr=n=>n.type==="landfill"?Ti.recycling:Ti[n.type],xu=[{type:"clinic",unlock:20,special:"Health clinic",group:"Services"},{type:"school",unlock:45,special:"School",group:"Services"},{type:"graveyard",unlock:75,special:"Graveyard",group:"Services"}];function ed(n,t){var i,r,s,a;if(!n.community)return;const e=n.objects.filter(o=>o.type==="graveyard"&&o.cond>0);for(const o of n.objects){if(!o.units)continue;const c=((i=o.environment)==null?void 0:i.air)>8||((r=o.supplies)==null?void 0:r.water.received)<((s=o.supplies)==null?void 0:s.water.need)||o.waste>0;for(const l of o.units){if(!l.occupied||!l.family)continue;for(const f of l.family)f.health=Math.max(30,Math.min(100,(f.health??100)+(c?-2:2)+(o.clinic?2:0))),(n.day-1)%30===0&&(f.age=(f.age||30)+1);const h=l.family.find(f=>f.age>=78);if(!h||(n.day-1)%30||t()>.12)continue;const u=e.filter(f=>{var d;return(((d=f.memorials)==null?void 0:d.length)||0)<30*f.level}).sort((f,d)=>Ir(o,f)-Ir(o,d))[0];u&&(u.memorials??(u.memorials=[])).push({name:h.name,day:n.day}),l.family=l.family.filter(f=>f!==h);for(const f of l.family)f.mood-=u?2:8,u&&(f.memorial=u.id);l.family.length?(a=l.family[0]).budgetFactor??(a.budgetFactor=h.budgetFactor??1):(l.occupied=!1,l.listAfter=n.day+1),n.notice=h.name+" passed away"+(u?" · Memorial placed":"")}}}const he=(n,t,e,i,r,s)=>({name:n,w:t,d:e,cost:i,upkeep:r,line:s}),ee={bank:he("Community bank",5,4,4600,95),landfill:he("Landfill",7,6,850,35),graveyard:he("Graveyard",6,5,3e3,75),school:he("School",6,5,6200,155),clinic:he("Health clinic",5,4,4300,120),water:he("Water tower",3.2,3.2,1400,48),solar:he("Solar array",5,4,2100,65),recycling:he("Recycling centre",4,3,1600,55),firehouse:he("Fire station",5,4,5500,160),pump:he("Flood pump",3,3,4200,105),shelter:he("Emergency shelter",6,5,8500,190),factory:he("Factory",8,6,0,0),company:he("Company office",6,6,0,0),circle:he("Roundabout",10,10,6e3,70),bridge:he("Flyover",24,3.5,15e3,145),gate:he("Entrance gate",3.8,.65,950,12),flat:he("House",5,5,8e3,200),road:he("Road",0,3.32,120,3,!0),path:he("Path",0,1,60,1,!0),parking:he("Parking",5,3.4,1200,30),park:he("Park",7,7,3e3,80),store:he("Store",5,3.6,4500,100),security:he("Security post",2.4,2.4,2600,90),lamp:he("Lamp",.8,.8,300,10),tree:he("Tree",1.4,1.4,150,2),bench:he("Bench",1.6,.8,200,3),fence:he("Fence",3,.4,120,1)},el={asphalt:{name:"Asphalt",cost:120,upkeep:3,color:5067611},sand:{name:"Sand",cost:45,upkeep:5,color:14000984},gravel:{name:"Gravel",cost:80,upkeep:4,color:9471611}},Oe=n=>n.highway?"Highway":n.special?n.special:n.rich?"Estate "+(n.roomsPerFloor?"apartments":"homes"):n.roomsPerFloor===5?"Apartment":n.type==="road"?el[n.surface||"asphalt"].name+" road":ee[n.type].name,vu=n=>n.type==="road"?el[n.surface||"asphalt"]:ee[n.type],Pn=n=>(n.rich?1.5:1)*(n.unlock===5e3?3:n.unlock&&["store","parking","park"].includes(n.type)?1.7:1)*(n.roomsPerFloor===5?24e3:Math.round(vu(n).cost*(n.len?n.len/2:1))),Ja=n=>n.fixed||n.feeder?0:n.units?200+85*(n.units.length-1):Math.round(vu(n).upkeep*(n.len?n.len/2:1)),ci=[[-28,20,12],[24,-30,7],[8,30,4]],Ns=[[-32,-24,17],[32,30,14],[-6,-40,9],[42,-12,7]];function jt(n,t){let e=(Math.sin(n*.11)*Math.cos(t*.09)+Math.sin((n+t)*.06))*.8;for(const[i,r,s]of ci){const a=Math.hypot(n-i,t-r);if(a<s)return-1.3*(1-(a/s)**2);a<s+6&&(e*=(a-s)/6)}return e}const Fs=n=>60+4*Math.sin(3*n)+3*Math.cos(5*n),Li=n=>({w:n.len||ee[n.type].w,d:n.highway?5.6:ee[n.type].d}),Mu=[{unlock:1e3,type:"store",special:"Market hall",level:3},{unlock:2e3,type:"park",special:"Festival gardens",level:3},{unlock:3e3,type:"circle",group:"Roads",special:"Roundabout"},{unlock:4e3,type:"parking",special:"Compact parking",level:3},{unlock:4500,type:"bridge",group:"Roads",special:"Flyover"},{unlock:5e3,type:"flat",special:"Sky residences",roomsPerFloor:5}],nl={tree:["Could we plant a tree where I can watch birds?",80],bench:["I’d love somewhere to sit on my walk home.",100],lamp:["Could we light up the street for evening walks?",140],park:["Could we have a park for everyone to meet in?",900],store:["Could I get groceries closer to home?",1200],security:["Can we get a guard nearby for the night shift?",800]},nd={Gardener:"tree",Reader:"bench",Runner:"park",Host:"store",Explorer:"lamp"},Qa=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z)<=12;function il(n){var i;const t=n.objects.find(r=>{var s;return r.id===((s=n.request)==null?void 0:s.home)}),e=(i=t==null?void 0:t.units)==null?void 0:i.flatMap(r=>r.family||[]).find(r=>r.id===n.request.resident);return e?{home:t,resident:e}:null}function id(n){if(!n.community||n.request&&il(n)||(delete n.request,n.day<(n.nextRequestDay||0)))return;const t=[];for(const e of n.objects.filter(i=>i.units)){const i=e.units.flatMap(s=>s.family||[]);if(!i.length)continue;const r=n.objects.filter(s=>Qa(e,s));for(const s of Object.keys(nl)){if(r.some(l=>l.type===s&&l.cond>0))continue;const a=i.find(l=>nd[l.interest]===s),o=a||i[(n.day+i.length-1)%i.length],c=(a?4:0)+(s===n.lastWish?0:2)+(n.money>=ee[s].cost?6:0)-Math.log(ee[s].cost);t.push({home:e.id,resident:o.id,type:s,score:c})}}t.length&&(n.request=t.sort((e,i)=>i.score-e.score)[0])}function yu(n,t,e){const i=n.request;if(!i||i.resident!==t.id||i.type!==e.type||e.cond<=0)return!1;const r=n.objects.find(s=>s.id===i.home);return!!r&&Qa(r,e)}function rd(n,t,e){if(!yu(n,t,e))return;const i=nl[e.type][1];n.money+=i,t.mood=Math.min(20,t.mood+6),n.thanks={name:t.name,type:e.type,reward:i,day:n.day},n.favours=(n.favours||0)+1,n.lastWish=e.type,n.nextRequestDay=n.day+1,delete n.request}function rl(n){let t=0,e=0,i=0,r=0,s=0;for(const c of n.objects){t+=Ja(c),e+=c.sales||0;for(const l of c.units||[])s++,l.occupied&&(i+=l.rent,r++)}const a=Math.floor(n.rentEarned||0),o=Math.round((n.rentEarned||0)+(n.collected||0));return{upkeep:t,sales:e,monthlyRent:i,occupied:r,total:s,available:a,rent:o,net:o+e-t}}function sd(n){const t=rl(n).available;return t<=0?0:(n.rentEarned-=t,n.collected=(n.collected||0)+t,n.money+=t,t)}function ad(n){const{rent:t,sales:e,upkeep:i,net:r}=rl(n),s=(n.day-1)/30;n.money+=r-(n.collected||0),n.statements=[{month:s,rent:t,sales:e,upkeep:i,net:r},...n.statements||[]].slice(0,12),n.rentEarned=0,n.collected=0;for(const a of n.objects)a.sales&&(a.sales=0);return r}function od(n,t){n.lastBuild={id:t.id,cost:Pn(t),until:n.day*24+n.clock+2}}function to(n){var i,r;const t=n.lastBuild;if(!t||n.day*24+n.clock>t.until)return;const e=n.objects.find(s=>s.id===t.id);if(!(!e||e.fixed||e.visits||e.sales||(i=e.cars)!=null&&i.length||e.level>1||(r=e.units)!=null&&r.some(s=>s.occupied||s.quality>1)))return e}function cd(n){var e;const t=to(n);return t?(n.objects.splice(n.objects.indexOf(t),1),((e=n.shuttle)==null?void 0:e.id)===t.id&&delete n.shuttle,n.money+=n.lastBuild.cost,delete n.lastBuild,!0):!1}const sl=ci.map(([n,t,e],i)=>({id:"shore"+i,type:"shore",x:n,z:t-e-.9,cond:100,level:1}));function ld(n,t){var r,s;if(!n.community||!n.shuttle&&!n.objects.some(a=>{var o;return(o=a.units)==null?void 0:o.some(c=>c.expected)}))return;const e=n.shuttle?null:rr(n).find(({u:a})=>a.expected);if(!n.shuttle&&!e)return;if(!n.shuttle){const a=As(Un(n.objects),e.o);if(e.o.zoned&&!a){delete e.u.expected;return}const o=a||[{x:18,z:2.5},{x:4,z:2.5}],c=o.slice(1).reduce((l,h,u)=>l+gt(h,o[u]),0);n.shuttle={path:o,length:c,time:0,id:e.o.id,room:e.o.units.indexOf(e.u)}}const i=n.shuttle;if(i.time+=t,i.time>=3&&!i.dropped){i.dropped=!0;const a=n.objects.find(c=>c.id===i.id),o=(r=a==null?void 0:a.units)==null?void 0:r[i.room??0];if(o!=null&&o.expected&&!o.occupied){const c=a,l=o;if(c.zoned&&!As(Un(n.objects),c)){delete l.expected;return}const h=((s=i.path)==null?void 0:s.at(-1))||{x:4,z:1.15},u=al(n.objects,h,Ae(c).entrance);return u?(delete l.expected,l.occupied=!0,zs(n),l.family.forEach((f,d)=>Object.assign(f,h,{x:h.x+d*.55,dest:c.id,plan:"Home",home:c.id,activity:"Moving in",path:u.slice(),movingIn:!0,history:[],weather:n.weather,why:"Finding the new front door"})),l.family[0].name+" moved in"):(delete l.expected,"Clear the route from the road to the front door")}}i.time>=8&&delete n.shuttle}const Ys={shore:[["Did you see that ripple?","Yes! I thought it was a leaf until it swam away."],["The water looks like glass today.","Give me a pebble and five seconds."],["I brought crumbs for the ducks.","They seem to have brought friends."],["Can you hear the frogs?","One of them has excellent timing."]],road:[["Which way is the shortcut?","Past the bend. Unless we want the scenic route."],["Is that the last car home?","I think someone is still out buying milk."],["Who taught you to ride a bike?","My sister. And a very patient hedge."],["Walk another block?","Only if you finish that story."]],bench:[["Is this seat taken?","Only by my bag. Come sit."],["You saved my spot!","You owe me the next cup of tea."],["What are you reading?","A mystery. I suspect everyone."],["Five more minutes?","That’s what we said half an hour ago."]],evening:[["Look at the colour of that sky.","It was peach just a minute ago."],["Can you smell dinner?","I was hoping that was coming from your place."],["Tea before we head back?","Yes, and this time I’m paying."]],night:[["I can see three stars.","Four. Look just above the roof."],["It’s quiet enough to hear my watch.","That’s a cricket, I think."],["Still awake too?","I wanted one more walk before bed."]],any:[["How’s the new place?","The morning light sold me on it."],["Have you met the neighbours yet?","Yes. They lent me a ladder before I knew their names."],["What would you plant here?","Jasmine. You’d smell it all the way home."],["Remember the day we moved in?","I still have a box I haven’t opened."],["Do you miss the old street?","Sometimes. But I like who lives on this one."]]};function Zl(n,t,e,i){const r=[...Ys[t]||[],...Ys.any,...n.clock>=20?Ys.night:n.clock>=17?Ys.evening:[]],s=n.recentLines??(n.recentLines=[]),a=r.filter(u=>!s.includes(u[0])),o=a.length?a:r.filter(u=>u[0]!==s[0]),[c,l]=o[Math.floor(Math.random()*o.length)];s.unshift(c),s.length=Math.min(6,s.length);const h=Math.random()<.5?e:i;return{speaker:h.id,listener:h===e?i.id:e.id,question:c,reply:l,start:n.day*24+n.clock}}function hd(n,t){if(!n.community||n.weather==="Rain"||n.clock<(n.day===1?16:16+n.day%5)||n.clock>=22||n.meetingDay===n.day)return;const e=t.filter(c=>!c.movingIn&&c.history);if(e.length<2)return;const i=e[Math.floor(Math.random()*e.length)],r=e.filter(c=>c!==i).sort((c,l)=>(i.relations[l.id]||0)-(i.relations[c.id]||0))[0],s=[...n.objects.filter(c=>!c.highway&&["bench","road"].includes(c.type)&&c.cond>0),...sl],a={x:(i.x+r.x)/2,z:(i.z+r.z)/2},o=s.map(c=>{const l=c.type==="road",h=a.x-c.x,u=a.z-c.z,f=Math.max(-c.len/2+1,Math.min(c.len/2-1,h*Math.cos(c.a)-u*Math.sin(c.a))),d=l?Se(c,f,1.43):c,m=Math.hypot(a.x-d.x,a.z-d.z);return{o:c,t:f,distance:m,score:m*.4+Math.random()*6+(c.id===n.lastSpot?11:0)+(l?6:0)}}).filter(c=>c.distance<33).sort((c,l)=>c.score-l.score);for(const{o:c,t:l}of o){const h=[-.34,.34].map(d=>c.type==="bench"?Ae(c).entrance:c.type==="road"?Se(c,l+d,1.43):{x:c.x+d,z:c.z}),u=[i,r].map((d,m)=>{const _=n.objects.find(p=>p.id===d.dest),g=_&&!_.len&&Je(_,d)?Ae(_).entrance:{x:d.x,z:d.z};return{start:g,path:al(n.objects,g,h[m])}});if(u.some(d=>!d.path))continue;n.meetingDay=n.day,n.lastSpot=c.id;const f=n.day*24+Math.min(22,Math.floor(n.clock)+3+Math.ceil(Math.max(...u.map(d=>d.path.length))/12));[i,r].forEach((d,m)=>{const{start:_,path:g}=u[m];Object.assign(d,_,{dest:c.id,activity:"Walking",plan:"Meeting "+(m?i:r).name,why:c.type==="shore"?"A walk to the lake":c.type==="bench"?"Catching up on the bench":"A roadside chat",path:g,seat:!1,partner:null,until:f,meeting:f,chosen:n.day*24+Math.floor(n.clock),start:n.day*24+n.clock})});return}}const Tn=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z);function Se(n,t,e){const i=Math.cos(n.a),r=Math.sin(n.a);return{x:n.x+t*i+e*r,z:n.z-t*r+e*i}}function Je(n,t,e=0){if(["gate","bridge","circle"].includes(n.type))return!1;const{w:i,d:r}=Li(n),s=t.x-n.x,a=t.z-n.z,o=Math.cos(n.a),c=Math.sin(n.a);return Math.abs(s*o-a*c)<i/2+e&&Math.abs(s*c+a*o)<r/2+e}function Ae(n){var s;const t=n.level||1,e={store:t,park:4+t*2,parking:3+t,bench:t+1,flat:(((s=n.units)==null?void 0:s.length)||n.floors)*2}[n.type]||0,i=Se(n,n.type==="flat"?-.8:n.type==="store"?1.4:0,Li(n).d/2+.45),r=Array.from({length:e},(a,o)=>Se(n,n.type==="parking"?(o-(e-1)/2)*4.6/e:n.type==="park"?(o%2?1:-1)*(o<2?1.2:.55):(o-(e-1)/2)*.42,n.type==="park"?(o%2?-1:1)*(1+Math.floor(o/2)*.5):n.type==="store"?1.5:0));return{capacity:e,entrance:i,points:r,condition:n.units?Math.min(...n.units.map(a=>a.cond)):n.cond??100}}const ud=n=>n.some(t=>Ae(t).capacity&&n.some(e=>e!==t&&!e.len&&Je(e,Ae(t).entrance,.12))),rr=n=>n.objects.flatMap(t=>(t.units||[]).map((e,i)=>({o:t,u:e,i}))),Ai=n=>rr(n).flatMap(({u:t})=>t.family||[]);function zs(n){var t;for(const e of n.objects)e.level??(e.level=1),e.cond??(e.cond=100),e.type==="parking"&&(e.cars=[]);for(const{o:e,u:i}of rr(n)){if(!i.occupied){delete i.family,delete i.parking;continue}if(!i.family){const s=++n.serial,a=["Rao","Das","Ali","Roy","Sen","Iyer"][s%6];i.family=Array.from({length:1+s%2},(o,c)=>({id:s*2+c,name:["Anu","Dev","Nila","Asha","Ravi","Maya","Arun","Tara","Kiran"][(s*2+c)%9]+" "+a,trait:["Social","Quiet","Active"][(s+c)%3],...Ae(e).entrance,relations:{},mood:0,activity:"Home"}))}for(const[s,a]of i.family.entries())a.age??(a.age=s&&a.id%4===3?10+a.id%6:23+a.id*7%41),a.health??(a.health=100);(t=i.family[0]).budgetFactor??(t.budgetFactor=.8+Math.random()*.4),delete i.listAfter;const r=n.objects.filter(s=>s.type==="parking"&&s.cond>0&&Tn(s,e)<12&&s.cars.length<Ae(s).capacity).sort((s,a)=>Tn(s,e)-Tn(a,e))[0];i.parking=r==null?void 0:r.id,r==null||r.cars.push(i.family[0].id)}Oa(n),gu(n)}function al(n,t,e,i=.12){const r=n.filter(d=>d.cond!==0&&(d.type==="road"||i<.5&&d.type==="path")),s=n.filter(d=>!d.len),a=[...ci,...Ns],o=d=>Math.hypot(d.x,d.z)<Fs(Math.atan2(d.z,d.x))&&!a.some(([m,_,g])=>Math.hypot(d.x-m,d.z-_)<g)&&!s.some(m=>Je(m,d,i));if(!o(e))return null;const c=[],l=new Map;function h(d){let m=c.length;for(;m;){const _=m-1>>1;if(c[_].f<=d.f)break;c[m]=c[_],m=_}c[m]=d}function u(){var _;const d=c[0],m=c.pop();if(c.length){let g=0;for(;2*g+1<c.length;){let p=2*g+1;if(((_=c[p+1])==null?void 0:_.f)<c[p].f&&p++,c[p].f>=m.f)break;c[g]=c[p],g=p}c[g]=m}return d}h({x:t.x,z:t.z,g:0,f:0,key:0}),l.set(0,0);const f=[[.5,0],[-.5,0],[0,.5],[0,-.5]];for(;c.length;){const d=u();if(l.get(d.key)===d.g){if(Tn(d,e)<.55){const m=[e];for(let _=d;_.prev;_=_.prev)m.push({x:_.x,z:_.z});return m}for(const[m,_]of f){const g=d.key+m*1024+_*2;if(l.get(g)<=d.g+.5)continue;const p={x:d.x+m,z:d.z+_},M=r.some(T=>Je(T,p)&&(T.type==="path"||!Je(T,p,-.58))),S=d.g+(M?.5:i>.5?1.8:.68);if(l.get(g)<=S)continue;const x={x:d.x+m,z:d.z+_,key:g,g:S,prev:d};o(x)&&(l.set(g,S),x.f=S+Math.abs(e.x-x.x)+Math.abs(e.z-x.z),h(x))}}}return null}const Ur=n=>n.weather==="Rain"?"":n.day%7===0?"Festival":n.day%3===0?"Party":"";function vi(...n){let t=2166136261;for(const e of n.join(":"))t=Math.imul(t^e.charCodeAt(0),16777619);return t=Math.imul(t^t>>>16,2146121005),((t^t>>>15)>>>0)/4294967296}const ec={Gardener:["tree","fence"],Reader:["bench","lamp"],Runner:["road","path"],Host:["flat","store"],Explorer:["park","parking"]};function fd(n,t,e,i,r,s){var m,_,g;const a=Math.floor(n.clock),o=n.day*24+a;t.interest??(t.interest=Object.keys(ec)[Math.floor(vi(e.id,t.id)*5)]),t.history??(t.history=[]),t.home=e.id;const c={b:e,action:n.weather==="Rain"?"Sheltering":"Home",score:0,why:"Time at home"};if(a>=8&&a<15){const p=r.find(S=>S.type==="clinic"&&Tn(e,S)<=22);if(t.health<80&&p)return[{b:p,action:"Health check",why:"Visiting the clinic"},c];const M=r.find(S=>S.type==="school"&&Tn(e,S)<=24);if(t.age<18&&M&&n.day%7<6)return[{b:M,action:"In class",why:"School day"},c]}const l=t.job&&r.find(p=>p.id===t.job);if(l&&a>=8&&a<(l.type==="store"?13:16)){const p=(t.id%5-2)*.55;return[{b:l,action:"Working",why:"On shift at "+ee[l.type].name,point:Se(l,p,Li(l).d/2+.5)},c]}const h=6+Math.floor(vi(t.id,n.day,"wake")*3);if(n.weather==="Rain"||a<h||a>=22||a===13&&(t.shopped===n.day||t.plan==="Shopping"))return[c];const u=a>=9&&a<13&&(t.shopped!==n.day||t.service===a),f=a>=15&&a<20&&Ur(n),d=[];for(const p of r){if(p.highway||p!==e&&r.length>60&&Tn(p,e)>22&&p.type!=="road")continue;const M=p.type,S=p===e,x=t.history.find(q=>q.id===p.id),T=vi(t.id,p.id,o),E=q=>r.some(k=>k.type===q&&Tn(k,p)<4),A=(s.get(p.id)||0)-(t.dest===p.id?1:0),C=ec[t.interest].includes(M);let v=T*7+(!p.visits&&!p.fixed?3:0)+(C?5:0)+(p.level-1)*.6,y=C?t.interest+"’s favourite":x?"A change of scenery":"Exploring a new place",R,I,N;if(M==="store"){if(!u||a<9+Math.floor(vi(t.id,n.day,"shop")*3)&&n.day!==1)continue;v+=60,R="Shopping",y="Picking up groceries"}else if(M==="flat")if(S)R=a<10?"Sweeping the steps":a>=18?"Taking tea on the porch":"Watering porch plants",v+=a<9||a>=19?4:-2,I=Se(p,-.8+(t.id%2?.5:-.5),2.85);else{const q=p.units.flatMap($=>$.family||[]).filter($=>{var G;return $.dest===p.id&&!((G=$.path)!=null&&G.length)});if(!q.length||a<13||a>20)continue;const k=q.sort(($,G)=>(t.relations[G.id]||0)-(t.relations[$.id]||0))[0];R="Visiting "+k.name,y=t.relations[k.id]>0?"Catching up with a friend":"Meeting a neighbour",v+=(t.snack===n.day?7:0)+(t.trait==="Social"?6:1)+Math.min(5,(t.relations[k.id]||0)/4),I=Se(p,1,2.95)}else if(M==="parking"){if(i.parking!==p.id||i.family[0]!==t||((_=(m=n.vehicles)==null?void 0:m[t.id])==null?void 0:_.status)!=="Parked")continue;const q=Ae(p).points[p.cars.indexOf(t.id)];if(!q)continue;const k=vi(t.id,p.id)>.5?1:-1;I={x:q.x+Math.sin(p.a)*2.1*k,z:q.z+Math.cos(p.a)*2.1*k},R="Polishing the car",y="Looking after the family car"}else if(M==="park")R=f||(t.trait==="Active"?"Stretching by the fountain":"Watching the fountain"),f?(v+=70,y="Joining the neighbourhood "+f.toLowerCase()):a>=15&&a<19&&(v+=n.day===1&&a===15?24:5),t.trait==="Social"&&(v+=3*A),a===15&&r.every(q=>!["bench","tree","path","lamp","fence"].includes(q.type))&&(v+=20);else if(M==="bench")R=a>=18&&E("lamp")?"Reading under a lamp":a<18&&E("tree")?"Reading in the shade":"Sitting",R!=="Sitting"&&(v+=5,y="Found a comfortable reading spot"),t.trait==="Quiet"&&(v+=3);else if(M==="gate")R="Greeting arrivals",y="Welcoming new neighbours",a===10&&(v+=6);else if(M==="bank"){if(t.age<18||p.id!==((g=i.account)==null?void 0:g.bank)||a<10||a>=18)continue;R="Checking savings",y="Reviewing the household account",(n.day+t.id)%5===0&&(v+=13)}else if(M==="security"){if(a<17)continue;R="Checking in with the guard",y="An evening safety check",v+=3}else if(M==="lamp"){if(a<18&&a>6)continue;R=E("bench")?"Waiting for a friend":"Reading under a lamp",v+=9,y="The street light is on"}else if(M==="tree")R=a<10?"Watering the tree":a<16?"Cooling off in the shade":"Watching birds",v+=a>=11&&a<16?5:1,n.weather==="Clear"&&a>=11&&a<16&&(y="Escaping the midday sun");else if(M==="graveyard"){if(t.memorial!==p.id||a<15||a>18)continue;R="Leaving flowers",y="Remembering family",v+=16}else if(Ti[M]){if(Tn(e,p)>Ti[M].range||!p.used)continue;R=M==="water"?"Filling a water bottle":M==="solar"?"Checking solar output":"Dropping off recycling",(M==="water"&&a===9||M==="recycling"&&a===17)&&(v+=8)}else if(M==="fence")R=p.cond<99?"Mending the fence":"Painting the fence",v+=p.cond<90?6:0,I=Se(p,(T-.5)*2,.65);else if(p.len){const q=(t.x-p.x)*Math.cos(p.a)-(t.z-p.z)*Math.sin(p.a),k=(t.x-p.x)*Math.sin(p.a)+(t.z-p.z)*Math.cos(p.a)>0?1:-1,$=M==="road"?k*1.38:0,G=Math.min(8,p.len*.8),rt=Math.max(-p.len/2+G/2,Math.min(p.len/2-G/2,q)),lt=G/2*(T>.5?1:-1);I=Se(p,rt-lt,$),N=Se(p,rt+lt,$),R=t.trait==="Active"||C?"Jogging":M==="road"?"Walking the sidewalk":"Strolling",t.trait==="Active"&&(v+=4),p.fixed&&(v-=4)}else continue;const j=p.len?5:Math.max(1,Ae(p).capacity);A>=j&&M!=="store"&&!S||(a>=19&&M!=="lamp"&&!S&&!f&&!E("lamp")&&(v-=6),x&&!f&&M!=="store"&&(v-=Math.max(0,11-(o-x.stamp)*1.5)),p.newUntil>=o&&!x&&(v+=15,y="Curious about the new "+ee[M].name.toLowerCase()),t.trait==="Quiet"&&(v-=A*2),v-=Tn(I||p,t)*.27,yu(n,t,p)&&(v+=55,y="Trying the "+ee[p.type].name.toLowerCase()+" I asked for"),d.push({b:p,action:R,point:I,finish:N,why:y,score:v}))}return[...d.sort((p,M)=>M.score-p.score).filter(p=>p.score>0).slice(0,5),c]}function vo(n,t,e,i){t.visitStart===t.start&&t.visitId===e.id||["Home","Sheltering","Queuing"].includes(t.activity)||(t.visitStart=t.start,t.visitId=e.id,t.history.unshift({stamp:i,id:e.id,action:t.plan}),t.history.length=Math.min(6,t.history.length),e.visits=(e.visits||0)+1,rd(n,t,e),e.lastVisit={name:t.name,action:t.plan,day:n.day},["tree","fence"].includes(e.type)&&/Watering|Mending|Painting/.test(t.activity)&&(e.cond=Math.min(100,e.cond+2)),e.type==="clinic"&&(t.health=Math.min(100,t.health+12)),t.interest&&ec[t.interest].includes(e.type)&&(t.mood=Math.min(20,t.mood+1)))}function eo(n){const t=Ai(n),e=n.graphics==="low"?48:96;if(t.length<=e)return t;const i=(n.day-1)*e%t.length;return t.filter((r,s)=>{var a;return r.movingIn||r.id===((a=n.request)==null?void 0:a.resident)||(s-i+t.length)%t.length<e})}function no(n){var c,l,h,u;const t=Math.floor(n.clock),e=n.day*24+t,i=eo(n),r=new Set(i),s=new Map,a=n.objects.filter(f=>f.cond>0),o=new Map;for(const f of i)o.set(f.dest,(o.get(f.dest)||0)+1);for(const{o:f,u:d}of rr(n))for(const m of d.family||[]){if(!r.has(m)){(m.dest!==f.id||m.activity!=="Home")&&(Object.assign(m,Ae(f).entrance,{activity:"Home",dest:f.id,plan:"Home"}),delete m.path,delete m.partner,delete m.meeting);continue}if(m.movingIn&&((c=m.path)!=null&&c.length)||(m.movingIn&&(delete m.movingIn,m.until=e,m.chosen=e),m.meeting>=e&&n.weather!=="Rain"&&(sl.some(M=>M.id===m.dest)||a.some(M=>M.id===m.dest))))continue;delete m.meeting;const _=a.find(M=>M.id===m.dest),g=m.job&&(t===8||t===16||m.plan!=="Working"&&t<13&&t>=8)||m.weather!==n.weather||m.plan==="Polishing the car"&&((h=(l=n.vehicles)==null?void 0:l[m.id])==null?void 0:h.status)!=="Parked"||n.weather==="Rain"||t>=22||(_==null?void 0:_.type)==="store"&&t>=13||t===9||t===15&&Ur(n)||t===13&&m.shopped===n.day;if(_&&m.plan&&m.path&&!g&&(m.path.length||m.until>=e)||_&&m.plan&&m.chosen===e&&m.path&&m.weather===n.weather)continue;const p=_&&!_.len&&Je(_,m)?Ae(_).entrance:m;for(const M of fd(n,m,f,d,a,o)){const{b:S,action:x,point:T,finish:E,why:A}=M,C=[T||Ae(S).entrance];if(["tree","lamp","fence","parking"].includes(S.type)){const R=C[0],I=(R.x-S.x)*Math.sin(S.a)+(R.z-S.z)*Math.cos(S.a);if(C.push({x:R.x-2*I*Math.sin(S.a),z:R.z-2*I*Math.cos(S.a)}),S.type==="tree"||S.type==="lamp"){const N=Li(S).w/2+.4;C.push(Se(S,N,0),Se(S,-N,0))}}const v=m.dest===S.id&&m.plan===x&&m.path;let y=v?m.path:null;for(const R of C){if(y)break;const I=[p.x,p.z,R.x,R.z].join("/");s.has(I)||s.set(I,al(n.objects,p,R)),y=(u=s.get(I))==null?void 0:u.slice()}if(!(!y&&x!=="Home"&&x!=="Sheltering")){!v&&E&&y.unshift(E),o.set(m.dest,(o.get(m.dest)||1)-1),o.set(S.id,(o.get(S.id)||0)+1),v||(m.x=p.x,m.z=p.z,delete m.partner,delete m.seat,Object.assign(m,{dest:S.id,path:y||null,activity:y?E?x:"Walking":"Blocked",start:e})),Object.assign(m,{plan:x,why:A,chosen:e,weather:n.weather,until:e+(S.type==="store"?0:1+Math.floor(vi(m.id,e,"stay")*2))});break}}}hd(n,i),Su(n)}function Su(n){var a;const t=Math.floor(n.clock),e=n.day*24+t,i=eo(n),r=n.objects.filter(o=>o.cond>0),s=new Map;for(const o of i){if((a=o.path)!=null&&a.length||!o.path)continue;const c=r.find(h=>h.id===o.dest)||sl.find(h=>h.id===o.dest);if(!c)continue;const l=s.get(c)||[];s.set(c,l),l.push(o)}for(const[o,c]of s){const l=c.filter(m=>m.meeting>=e);for(const[m,_]of l.entries())_.activity=l.length>1?"Talking":"Waiting for a friend",_.seat=!0,o.type==="bench"&&Object.assign(_,Ae(o).points[m]),o.type!=="shore"&&vo(n,_,o,e);if(l.length===2){const[m,_]=l;if(m.partner=_.id,_.partner=m.id,m.lastSocial!==e)for(const[g,p]of[[m,_],[_,m]])g.lastSocial=e,g.relations[p.id]=Math.min(100,(g.relations[p.id]||0)+2);(!n.chat||n.day*24+n.clock-n.chat.start>=2.4)&&(n.chat=Zl(n,o.type,m,_))}if(o.type==="shore")continue;l.length&&c.splice(0,c.length,...c.filter(m=>!l.includes(m)));for(let m=c.length-1;m>=0;m--)c[m].plan==="Working"&&(c[m].activity="Working",c.splice(m,1));if(!c.length)continue;const{capacity:h,points:u}=Ae(o);if(c.sort((m,_)=>(_.shopped===n.day&&_.service===t)-(m.shopped===n.day&&m.service===t)||m.start-_.start),c.forEach((m,_)=>{if(!["store","bench","park"].includes(o.type)){m.activity=m.plan,o.len&&(m.activity=m.plan==="Jogging"?"Catching breath":o.type==="road"?"Watching traffic":"Taking in the view"),delete m.partner,vo(n,m,o,e);return}const g=_+l.length>=h;m.activity=g?"Queuing":{flat:n.weather==="Rain"?"Sheltering":"Home",bench:m.plan,store:"Shopping",park:m.plan}[o.type];const p=g?Se(o,1.4,Li(o).d/2+.5+(_-h)*.55):u[_+l.length];delete m.partner,m.seat=o.type==="bench"&&!g,o.type!=="flat"&&Object.assign(m,p),vo(n,m,o,e),m.activity==="Shopping"&&(m.shopped!==n.day&&(o.sales=(o.sales||0)+8,m.snack=n.day),m.shopped=n.day,m.service=t)}),o.type==="flat"){const m=c.find(g=>g.home===o.id),_=c.find(g=>g.home!==o.id);if(m&&_){m.activity="Welcoming "+_.name,(_.snack===n.day||_.shared===e)&&(m.activity=_.activity="Sharing food",_.shared=e,delete _.snack);for(const[g,p]of[[m,_],[_,m]])g.partner=p.id,g.lastSocial!==e&&(g.relations[p.id]=Math.min(100,(g.relations[p.id]||0)+3)),g.lastSocial=e}continue}if(!["park","bench"].includes(o.type)||c.length<2)continue;const f=c.slice(0,h),d=e%f.length;f.push(...f.splice(0,d));for(let m=0;m+1<f.length;m+=2){const _=f[m],g=f[m+1],p=_.relations[g.id]||0,M=o.type==="park"&&t>=15&&t<20&&Ur(n)?Ur(n):["Talking","Sharing food",p>25&&vi(e,"calm")>.3?"Sharing food":"Arguing",p<-15?"Arguing":"Talking"][Math.floor(vi(e,Math.min(_.id,g.id),Math.max(_.id,g.id))*4)];for(const[S,x]of[[_,g],[g,_]]){S.partner=x.id;const T=S.lastSocial===e;S.lastSocial=e;const E=M==="Arguing"?S.trait==="Quiet"?-9:-5:S.trait==="Social"?4:2;T||(S.relations[x.id]=Math.max(-100,Math.min(100,(S.relations[x.id]||0)+E)),S.mood=Math.max(-50,Math.min(20,S.mood+E))),o.type==="park"&&t>=15&&t<20&&Ur(n)||(S.activity=M)}if(M==="Talking"&&(!n.chat||n.day*24+n.clock-n.chat.start>=2.4)&&(n.chat=Zl(n,o.type,_,g)),M==="Arguing"&&o.type==="park"){for(const S of f.slice(m+2))S.activity="Watching",S.partner=_.id;break}}}}function dd(n,t){var e;for(;t>0&&((e=n.path)!=null&&e.length);){const i=n.path.at(-1),r=Tn(i,n);if(n.angle=Math.atan2(i.x-n.x,i.z-n.z),r<=t)Object.assign(n,n.path.pop()),t-=r;else{n.x+=(i.x-n.x)*t/r,n.z+=(i.z-n.z)*t/r;break}}}const gt=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z),Ze=(n,t,e)=>({x:n.x+(t.x-n.x)*e,z:n.z+(t.z-n.z)*e});function Nr(n,t){const e=(t.x-n.x)*Math.cos(n.a)-(t.z-n.z)*Math.sin(n.a);return Se(n,Math.max(-n.len/2,Math.min(n.len/2,e)),0)}function bu(n){return n.flatMap(t=>{if(t.cond===0)return[];if(t.type==="road")return[t];if(t.type==="bridge")return[{...t,type:"road",len:24,bridge:!0}];if(t.type!=="circle")return[];const e=Array.from({length:17},(i,r)=>Se(t,3.7*Math.cos(r*Math.PI/8),3.7*Math.sin(r*Math.PI/8)));return ol(e,!1).map(i=>({...i,ring:t.id}))})}function wa(n,t){return!n.bridge||Math.abs((t.x-n.x)*Math.cos(n.a)-(t.z-n.z)*Math.sin(n.a))>11.5}function Si(n,t,e){for(const i of n)if(i.type==="bridge"&&i.cond!==0&&Math.abs((t.x-i.x)*Math.sin(i.a)+(t.z-i.z)*Math.cos(i.a))<1.75&&Math.abs((t.x-i.x)*Math.cos(i.a)-(t.z-i.z)*Math.sin(i.a))<12&&Math.abs(Math.sin(e+i.a))>.82){const r=(t.x-i.x)*Math.cos(i.a)-(t.z-i.z)*Math.sin(i.a);return Eu(r)}return 0}const Eu=n=>Math.min(3,Math.max(0,12-Math.abs(n))*.4);function Un(n,t,e=!1){const i=bu(n),r=new Map(i.map(c=>[c,[]]));function s(c,l){const h={...l,cost:1/0,edges:[]};return r.get(c).push(h),h}function a(c,l){c.edges.push(l),l.edges.push(c)}for(const[c,l]of i.entries())for(const h of i.slice(c+1)){const u=Se(l,-l.len/2,0),f=Se(l,l.len/2,0),d=_=>(_.x-h.x)*Math.sin(h.a)+(_.z-h.z)*Math.cos(h.a),m=d(u)/(d(u)-d(f));if(m>=0&&m<=1){const _=Ze(u,f,m);if(wa(l,_)&&wa(h,_)&&gt(Nr(h,_),_)<.001){a(s(l,_),s(h,_));continue}}for(const[_,g]of[[l,h],[h,l]])for(const p of[-1,1]){const M=Se(_,p*_.len/2,0),S=Nr(g,M);wa(g,S)&&gt(M,S)<(_.ring&&g.ring?.01:1.65)&&a(s(_,M),s(g,S))}}if(t)for(const[c]of t){if(c.highway){const f=i.find(d=>d===c);f&&t.set(c,s(f,Se(f,f.len/2-1,0)));continue}let l,h=12;const u=Ae(c).entrance;for(const f of i){if(f.highway||f.bridge||f.ring)continue;const d=Nr(f,u),m=gt(d,u);m<=h&&(l={r:f,point:d},h=m)}l&&t.set(c,s(l.r,l.point))}if(e)for(const c of i)for(const l of[-.5,.5])s(c,Se(c,c.len*l,0));const o=[];for(const c of i){if(c.fixed&&!t){const h=s(c,Se(c,c.len/2-1,0));h.cost=0,o.push(h)}const l=r.get(c);l.sort((h,u)=>(h.x-u.x)*Math.cos(c.a)-(h.z-u.z)*Math.sin(c.a));for(let h=1;h<l.length;h++)a(l[h-1],l[h])}for(;o.length;){o.sort((l,h)=>h.cost-l.cost);const c=o.pop();for(const l of c.edges){const h=c.cost+gt(c,l);h<l.cost&&(l.cost=h,l.prev=c,o.push(l))}}return r}function Ts(n,t){return n.map((e,i)=>{const r=n[i-1]||e,s=n[i+1]||e,a=(e.x-r.x)/(gt(r,e)||1)+(s.x-e.x)/(gt(e,s)||1),o=(e.z-r.z)/(gt(r,e)||1)+(s.z-e.z)/(gt(e,s)||1),c=t/(Math.hypot(a,o)||1);return{x:e.x-o*c,z:e.z+a*c}})}function Fr(n){const t=[n[0]];for(let e=1;e<n.length-1;e++){const i=n[e-1],r=n[e],s=n[e+1],a=Math.min(1.45,gt(i,r)*.45,gt(r,s)*.45);if(a<.03){t.push(r);continue}const o=Ze(r,i,a/gt(i,r)),c=Ze(r,s,a/gt(r,s));for(let l=0;l<=6;l++){const h=l/6;t.push({...Ze(Ze(o,r,h),Ze(r,c,h),h),slow:!0})}}return t.push(n.at(-1)),t}function wu(n,t,e,i=Un(n)){const{capacity:r,points:s}=Ae(t),a=s[e],o=(e-(r-1)/2)*4.6/r,c=n.filter(f=>!f.len&&f!==t),l=[...ci,...Ns],h=f=>!c.some(d=>Je(d,f,.58))&&(n.some(d=>d.highway&&Je(d,f))||!l.some(([d,m,_])=>Math.hypot(f.x-d,f.z-m)<_+.6));let u=null;for(const f of[-1,1]){const d=Se(t,o,f*2.9);if(h(d))for(const[m,_]of i){if(m.bridge||m.ring)continue;const g=Nr(m,d),p=gt(g,d);if(!(p>4||gt(g,a)<2.4))for(const M of _){const S=M.cost+gt(M,g)+p*12;if(!Number.isFinite(S)||S>=(u==null?void 0:u.score))continue;const x=[],T=[];for(let k=M;k;k=k.prev)k.prev&&gt(k,k.prev)<1.65&&T.push({x:k.x,z:k.z}),(!x.length||gt(k,x[0])>.1)&&x.unshift({x:k.x,z:k.z});if(gt(x.at(-1),g)>.15&&x.push(g),x.length<2)continue;const E=Ts(x,.52),A=Ts(x,-.52),C=p>.85?[d,a]:[a],v=Fr([...E,...C]),y=A.reverse(),R=y[0],I=y[1],N=Ze(R,I,-1.15/gt(R,I)),q=[...Fr([a,...p>.85?[d]:[],R,N]).map(k=>({...k,reverse:!0})),...Fr(y)];[v,q].every(k=>k.every(($,G)=>{if(!G)return!0;const rt=k[G-1],lt=Math.ceil(gt(rt,$)/.4);for(let Mt=1;Mt<=lt;Mt++){const Ut=Ze(rt,$,Mt/lt);if(!h(Ut)||Je(t,Ut)&&Math.abs((Ut.x-a.x)*Math.cos(t.a)-(Ut.z-a.z)*Math.sin(t.a))>.08)return!1}return!0}))&&(u={score:S,arrival:v,departure:q,junctions:T})}}}return u}function As(n,t){const e=Ae(t).entrance;let i;for(const[r,s]of n){if(r.highway||r.bridge||r.ring)continue;const a=Nr(r,e),o=gt(a,e);if(!(o>12))for(const c of s){const l=o*100+c.cost+gt(a,c);if(!Number.isFinite(l)||l>=(i==null?void 0:i.score))continue;const h=[a];for(let u=c;u;u=u.prev)gt(u,h[0])>.05&&h.unshift({x:u.x,z:u.z});h.length<2||(i={score:l,line:h})}}return i&&Fr(Ts(i.line,.52))}function Tu(n,t){for(let e=1;e<n.length;e++){const i=n[e-1],r=n[e],s=gt(i,r);if(t<=s||e===n.length-1)return{...Ze(i,r,Math.min(1,t/(s||1))),angle:Math.atan2(r.x-i.x,r.z-i.z)};t-=s}}function ol(n,t=!0){const e=[n[0]];for(let i=1;i<n.length-1;i++){const r=n[i-1],s=n[i],a=n[i+1];if(!t){e.push(s);continue}const o=Math.min(6,gt(r,s)*.45,gt(s,a)*.45),c=Ze(s,r,o/gt(r,s)),l=Ze(s,a,o/gt(s,a));for(let h=0;h<=3;h++){const u=h/3;e.push(Ze(Ze(c,s,u),Ze(s,l,u),u))}}return n.length>1&&e.push(n.at(-1)),e.slice(1).map((i,r)=>{const s=e[r];return{type:"road",x:(s.x+i.x)/2,z:(s.z+i.z)/2,a:Math.atan2(s.z-i.z,i.x-s.x),len:gt(s,i)}}).filter(i=>i.len>.01)}function Au(n,t,e=1.7){let i=t,r=e;for(const s of bu(n))if(s.type==="road"){let a=Nr(s,t);if(!s.highway&&!s.ring)for(const c of[-.5,.5]){const l=Se(s,s.len*c,0);if(gt(l,t)<Math.min(1.6,e)){a=l;break}}const o=gt(t,a);wa(s,a)&&o<r&&(r=o,i=a)}return i}function pd(n){const t=new Map(n.filter(e=>e.highway||e.units||["recycling","landfill","clinic","security","firehouse","store","factory","company","bank"].includes(e.type)).map(e=>[e,null]));return Un(n,t),(e,i)=>{const r=t.get(e),s=t.get(i);if(!r||!s)return null;const a=new Map([[r,0]]),o=new Map,c=[r];for(;c.length;){c.sort((u,f)=>a.get(f)-a.get(u));const h=c.pop();if(h===s)break;for(const u of h.edges){const f=a.get(h)+gt(h,u);f>=(a.get(u)??1/0)||(a.set(u,f),o.set(u,h),c.push(u))}}if(!a.has(s))return null;const l=[];for(let h=s;h;h=o.get(h))(!l.length||gt(h,l[0])>.03)&&l.unshift({x:h.x,z:h.z});return l.length===1?[{...l[0],angle:0}]:Fr(Ts(l,.53))}}function md(n){const t=n.find(o=>o.highway),e=new Map,i=Un(n,void 0,!0);for(const[o,c]of i)for(const l of c)e.set(l,{x:l.x,z:l.z,h:o.highway,ring:o.ring,links:new Set});for(const[o,c]of e)for(const l of o.edges){const h=e.get(l);if(!(c===h||gt(c,h)>.05)){h.h&&(c.h=!0),h.ring&&(c.ring=!0);for(const u of h.members||[l])e.set(u,c),(c.members??(c.members=new Set([o]))).add(u)}}for(const[o,c]of e)for(const l of o.edges)e.get(l)!==c&&c.links.add(e.get(l));const r=[...new Set(e.values())],s=[];for(const o of r){if(o.ring||o.links.size<3)continue;const c=[];for(const l of o.links){const h=Math.atan2(l.z-o.z,l.x-o.x);c.some(u=>Math.cos(u.a-h)>.96)||c.push({a:h,main:o.h?!!l.h:!1})}if(!(c.length<3)){if(!o.h){let l=c[0].a,h=1;for(const u of c)for(const f of c)Math.cos(u.a-f.a)<h&&(h=Math.cos(u.a-f.a),l=u.a);for(const u of c)u.main=Math.abs(Math.cos(l-u.a))>.78}s.some(l=>gt(l,o)<5)||s.push({x:o.x,z:o.z,highway:!!o.h,arms:c})}}const a=[];for(const o of r){if(!o.h||!o.links.size||![...o.links].some(f=>!f.h&&f.z>o.z))continue;const c=[o],l=new Map([[o,null]]),h=[];for(const f of c){if(f!==o&&(f.h||f.links.size===1)){h.push(f);continue}for(const d of f.links)!l.has(d)&&!(f===o&&(d.h||d.z<=o.z))&&(l.set(d,f),c.push(d))}!h.length&&c.length>1&&h.push(c.at(-1));const u=[];for(const f of h.slice(0,20)){const d=[];for(let E=f;E;E=l.get(E))d.unshift({x:E.x,z:E.z});if(d.slice(1).reduce((E,A,C)=>E+gt(A,d[C]),0)<7||f.h&&d.at(-2).z<=f.z)continue;const _={x:o.x-4,z:t.z+1.94},p={x:(f.h?f:o).x+4,z:t.z+1.94},M=f.h?d:d.concat(d.slice(0,-1).reverse());for(;M.length>3&&M[1].z<_.z+.3;)M.splice(1,1);for(;M.length>3&&M.at(-2).z<_.z+.3;)M.splice(-2,1);const S=Ts(M,.54);for(let E=1;E<S.length-1;E++){const A=M[E-1],C=M[E],v=M[E+1],y=((C.x-A.x)*(v.x-C.x)+(C.z-A.z)*(v.z-C.z))/(gt(A,C)*gt(C,v)),R=1/Math.sqrt(Math.max(.4,(1+y)/2));S[E]={x:C.x+(S[E].x-C.x)*R,z:C.z+(S[E].z-C.z)*R}}if(!f.h){const E=(M.length-1)/2,A=M[E],C=M[E-1],v=Math.atan2(A.z-C.z,A.x-C.x),y=Math.min(.54,gt(C,A)*.45),R=Array.from({length:9},(I,N)=>{const j=v+Math.PI*(.5-N/8);return{x:A.x-y*Math.cos(v)+y*Math.cos(j),z:A.z-y*Math.sin(v)+y*Math.sin(j)}});S.splice(E,1,...R)}for(const[E,A]of[[0,1],[S.length-1,S.length-2]]){const C=S[E],v=S[A];v.z<=_.z||(C.x+=(v.x-C.x)*(_.z-C.z)/(v.z-C.z),C.z=_.z)}const x=Fr([_,...S,p]),T=x.slice(1).reduce((E,A,C)=>E+gt(A,x[C]),0);u.push({points:x,len:T,exit:p.x,turn:f.h?null:T/2})}u.length&&a.push({x:o.x-4,routes:u,index:0})}return{h:t,lights:s,entries:a,bridges:n.filter(o=>o.type==="bridge"),time:0}}function Ru(n,t){const e=n%14;return t?e<7?"green":e<8?"amber":"red":e<9?"red":e<12?"green":e<13?"amber":"red"}function Ba(n,t,e,i){let r=1/0;for(const s of n.lights){const a=s.x-t.x,o=s.z-t.z,c=a*e+o*i;if(c<2||c>15||Math.abs(a*i-o*e)>(s.highway?2.35:1.3))continue;const l=s.arms.find(u=>e*Math.cos(u.a)+i*Math.sin(u.a)<-.91);if(!l||Ru(n.time,l.main)==="green")continue;const h=c-(s.highway?5:3.45);h>=-.05&&(r=Math.min(r,Math.max(0,h)))}return r}function gd(n){return Array.from({length:72},(t,e)=>{const i=e%2?1:-1,r=e%4>=2;return{id:e,lane:e%4,side:i,outer:r,truck:r&&e%5===0,x:n.x+i*((Math.floor(e/4)*(n.len/18)+e%4*2.1+Math.sin(e*17)*1.4)%n.len-n.len/2),z:n.z+i*(r?1.94:.73),angle:i*Math.PI/2,v:6}})}function Kl(n,t,e,i){const r=Math.min(e,Math.sqrt(12*Math.max(0,i)));return n.v=Math.min(r,n.v+t*4),Math.min(Math.max(0,i),n.v*t)}function _d(n,t,e,i=[]){const{h:r,entries:s}=n;if(!r||!e)return;const a=Math.ceil(e*20),o=e/a,c=[[],[],[],[]];for(let l=0;l<a;l++){n.time+=o;for(const u of c)u.length=0;for(const u of t)u.route||c[u.lane].push(u);const h=t.filter(u=>u.route);for(const u of c){u.sort((f,d)=>(f.x-d.x)*f.side);for(let f=0;f<u.length;f++){const d=u[f],m=u[(f+1)%u.length];let _=(m.x-d.x)*d.side;_<=0&&(_+=r.len),_-=2.35+(m.truck?.6:0)+(d.truck?.6:0),_=Math.min(_,Ba(n,d,d.side,0));for(const p of i)Math.abs(p.z-d.z)<.8&&(p.x-d.x)*d.side>0&&(_=Math.min(_,Math.abs(p.x-d.x)-2.4));if(d.lane===3)for(const p of h)Math.abs(p.z-d.z)<.85&&p.x>d.x&&(_=Math.min(_,p.x-d.x-(d.truck?3:2.3)));const g=Kl(d,o,d.outer?7:10,_);if(d.lane===3&&!d.truck){const p=s.find(M=>M.x>=d.x&&M.x<d.x+g&&(!M.next||n.time>=M.next));if(p&&!t.some(M=>M.entry===p||M.route&&M.route.exit===p.x+8&&M.route.len-M.s<11)){d.entry=p,d.route=p.routes[p.index++%p.routes.length],d.s=0,d.x=p.x,p.next=n.time+6;continue}}d.x+=d.side*g,(d.x-r.x)*d.side>r.len/2&&(d.x-=d.side*r.len)}}for(const u of t){if(!u.route)continue;const f=u.route,d=Math.sin(u.angle),m=Math.cos(u.angle);let _=Ba(n,u,d,m);f.len-u.s<4&&Math.abs(u.z-r.z)>2.82&&c[3].some(M=>M.x>f.exit-8&&M.x<f.exit+(M.truck?3.3:2.7))&&(_=0);for(const M of[...i,...t]){if(u===M||M.lane!=null&&!M.route||Math.abs((M.lift||0)-(u.lift||0))>1)continue;const S=M.x-u.x,x=M.z-u.z;Math.cos(M.angle-u.angle)<-.65||u.s<4&&M.route&&M.route.len-M.s<4||Math.abs(S*m-x*d)<.86&&S*d+x*m>0&&(_=Math.min(_,S*d+x*m-2.3))}const p=f.turn&&Math.abs(u.s-f.turn)<1.7;u.s+=Kl(u,o,p?1.25:4.2,_),Object.assign(u,Tu(f.points,u.s)),u.lift=Si(n.bridges,u,u.angle),u.s>=f.len&&(u.route=null,u.entry=null,u.angle=Math.PI/2,u.lift=0)}}}const Ce={security:"Police",firehouse:"Fire engine",clinic:"Ambulance",waste:"Garbage truck"},Ln=n=>n.incident&&n.clock>=(n.incident.opens||0)?n.incident:null,Jl=n=>["landfill","recycling"].includes(n.type),ji=(n,t)=>n.objects.find(e=>e.id===t),nc=new WeakMap;function io(n){let t=nc.get(n);return t||(t=pd(n.objects),nc.set(n,t)),t}function xd(n){var t;nc.delete(n);for(const e of n.trips||[]){const i=ji(n,e.from),r=ji(n,e.to),s=i&&r&&io(n)(i,r);if((!(i!=null&&i.cond)||!r||!((t=ji(n,e.base))!=null&&t.cond)||!s||s.length!==e.path.length||s.some((a,o)=>gt(a,e.path[o])>.03))&&(e.cancelled=!0,e.fee&&!e.returning&&(n.money+=e.fee),e.kind==="waste"))for(const[a,o]of Object.entries(e.cargo)){const c=ji(n,a);c&&(c.waste=(c.waste||0)+o,c.picked=Math.max(0,(c.picked||0)-o))}}n.trips=(n.trips||[]).filter(e=>!e.cancelled)}function cl(n,t,e,i){const r=i[0],s=i[1];Object.assign(n,{from:t.id,to:e.id,path:i,x:r.x,z:r.z,index:1,angle:s?Math.atan2(s.x-r.x,s.z-r.z):n.angle||0,wait:0,velocity:0})}function Cu(n,t,e,i,r){n.nextTrip=(n.nextTrip||0)+1;const s={id:n.nextTrip,kind:t,base:e.id,cargo:{}};return cl(s,e,i,r),(n.trips??(n.trips=[])).push(s),s}function Os(n){var t;return(t=n.trips)==null?void 0:t.find(e=>{var i,r;return e.event===((i=n.incident)==null?void 0:i.day)&&e.kind===((r=n.incident)==null?void 0:r.service)&&!e.returning})}function ro(n){const t=Ln(n);if(!t||t.safe||!Ce[t.service]||Os(n))return null;const e=ji(n,t.target);if(!e)return null;const i=n.objects.filter(r=>r.cond!==0&&(r.type===t.service||r.highway)).sort((r,s)=>+!!r.highway-+!!s.highway||gt(r,e)-gt(s,e));for(const r of i){const s=io(n)(r,e);if(s)return{base:r,target:e,path:s,price:r.highway?Math.ceil(t.loss/4):0}}return null}function Pu(n,t=!1){const e=ro(n);if(!e||e.price>n.money||t&&e.price)return!1;const{price:i,base:r,target:s,path:a}=e;return n.money-=i,Object.assign(Cu(n,n.incident.service,r,s,a),{event:n.incident.day,fee:i}),!0}function Ta(n){return Object.values(n.cargo).reduce((t,e)=>t+e,0)}function Lu(n){const t=n.type==="landfill"?tl(n)-(n.stored||0):1/0;return Math.min(t,(n.type==="landfill"?100:80)*n.level-(n.processed||0))}function Du(n,t,e,i){const r=i?Ta(i):0;if(r>=Lu(t)||r>=100)return!1;const s=n.objects.filter(a=>{var o;return a.units&&a.waste>0&&!((o=n.trips)!=null&&o.some(c=>c!==i&&c.to===a.id&&c.kind==="waste"))}).sort((a,o)=>(a.collected||0)-(o.collected||0)||gt(e,a)-gt(e,o));for(const a of s){const o=io(n)(e,a);if(o)return i?cl(i,e,a,o):Cu(n,"waste",t,a,o),!0}return!1}function Iu(n){var r;const t=Ln(n);if(t&&!t.safe&&Ce[t.service]&&!Os(n)&&(t.service!=="security"||n.clock>=(t.opens||0)+3)&&Pu(n,!0),n.clock<6||n.clock>=21)return;if(n.collectionDay!==n.day){n.collectionDay=n.day;for(const s of n.objects)Jl(s)&&(s.processed=0),s.units&&(s.picked=0,s.generated=0)}let e=!1;for(const s of n.objects)s.units&&s.population>(s.generated||0)&&(s.waste=(s.waste||0)+s.population-(s.generated||0),s.generated=s.population,e=!0);e&&Oa(n);const i=n.objects.filter(s=>Jl(s)&&s.cond>0).sort((s,a)=>+(s.type==="landfill")-+(a.type==="landfill"));for(const s of i)(r=n.trips)!=null&&r.some(a=>a.base===s.id)||Du(n,s,s)}function vd(n,t){const e=ji(n,t.base),i=ji(n,t.to);if(!e||!i){t.done=!0;return}if(t.returning){t.kind==="waste"&&(e.processed=(e.processed||0)+Ta(t),e.type==="landfill"&&(e.stored=(e.stored||0)+Ta(t)),Oa(n)),t.done=!0;return}if(t.kind==="waste"){const s=Math.max(0,Math.min(i.waste||0,Math.min(100,Lu(e))-Ta(t)));if(i.waste-=s,i.picked=(i.picked||0)+s,i.collected=n.day,t.cargo[i.id]=(t.cargo[i.id]||0)+s,Oa(n),Du(n,e,i,t))return}else{const s=n.incident;if(s&&s.day===t.event&&s.target===i.id&&!s.safe&&(s.safe=!0,s.response=Ce[t.kind]+" on scene",t.kind==="clinic"))for(const a of i.units||[])for(const o of a.family||[])o.health=Math.min(100,o.health+45)}const r=io(n)(i,e);r?(t.returning=!0,cl(t,i,e,r)):t.done=!0}function Md(n,t,e){var o;if(!((o=n.trips)!=null&&o.length)||t<=0)return!1;let i=!1;const r=Object.values(n.vehicles||{}).filter(c=>c.status==="Arriving"||c.status==="Leaving"),s=Math.ceil(t*24),a=t/s;for(let c=0;c<s;c++)for(const l of n.trips){if(l.done)continue;const h=l.path[l.index];if(!h){l.wait+=a,l.wait>=(l.returning?.5:l.kind==="waste"?1.9:2.6)&&(vd(n,l),i=!0);continue}const u=gt(l,h),f=Math.atan2(h.x-l.x,h.z-l.z),d=Math.atan2(Math.sin(f-l.angle),Math.cos(f-l.angle)),m=l.index===l.path.length-1,_=Math.min(l.kind==="waste"?4.2:7,h.slow&&u<1.5?3:8,m?Math.sqrt(u*12)+.35:8);l.velocity=Math.min(_,l.velocity+a*4),e&&(l.kind==="waste"||l.returning)&&(l.velocity=Math.min(l.velocity,Math.sqrt(12*Ba(e,l,Math.sin(f),Math.cos(f)))));const g=Math.min(1,l.velocity*a/(u||1)),p={x:l.x+(h.x-l.x)*g,z:l.z+(h.z-l.z)*g},M=n.trips.some(x=>x!==l&&!x.done&&x.id<l.id&&gt(x,p)<2.3&&gt(x,p)<gt(x,l)&&Math.abs((x.x-l.x)*Math.cos(f)-(x.z-l.z)*Math.sin(f))<.86),S=r.some(x=>gt(x,p)<2.2&&gt(x,p)<gt(x,l)&&Math.abs((x.x-l.x)*Math.cos(f)-(x.z-l.z)*Math.sin(f))<.82&&Math.abs((x.lift||0)-(l.lift||0))<1.25);if(M||S){l.velocity=0;continue}l.angle+=Math.max(-a*5,Math.min(a*5,d)),l.x=p.x,l.z=p.z,l.lift=Si(n.objects,l,l.angle),(g>=1||u<.01)&&l.index++}return i&&(n.trips=n.trips.filter(c=>!c.done)),i}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ll="170",yd=0,Ql=1,Sd=2,Uu=1,Nu=2,Zn=3,Ri=0,Qe=1,Jn=2,bi=0,zr=1,th=2,eh=3,nh=4,bd=5,Wi=100,Ed=101,wd=102,Td=103,Ad=104,Rd=200,Cd=201,Pd=202,Ld=203,ic=204,rc=205,Dd=206,Id=207,Ud=208,Nd=209,Fd=210,zd=211,Od=212,Bd=213,kd=214,sc=0,ac=1,oc=2,Hr=3,cc=4,lc=5,hc=6,uc=7,hl=0,Hd=1,Vd=2,Ei=0,Gd=1,Wd=2,Xd=3,Fu=4,qd=5,jd=6,Yd=7,zu=300,Vr=301,Gr=302,fc=303,dc=304,so=306,pc=1e3,Yi=1001,mc=1002,ln=1003,$d=1004,$s=1005,Bn=1006,Mo=1007,$i=1008,oi=1009,Ou=1010,Bu=1011,Rs=1012,ul=1013,Ji=1014,kn=1015,Bs=1016,fl=1017,dl=1018,Wr=1020,ku=35902,Hu=1021,Vu=1022,Dn=1023,Gu=1024,Wu=1025,Or=1026,Xr=1027,pl=1028,ml=1029,Xu=1030,gl=1031,_l=1033,Aa=33776,Ra=33777,Ca=33778,Pa=33779,gc=35840,_c=35841,xc=35842,vc=35843,Mc=36196,yc=37492,Sc=37496,bc=37808,Ec=37809,wc=37810,Tc=37811,Ac=37812,Rc=37813,Cc=37814,Pc=37815,Lc=37816,Dc=37817,Ic=37818,Uc=37819,Nc=37820,Fc=37821,La=36492,zc=36494,Oc=36495,qu=36283,Bc=36284,kc=36285,Hc=36286,Zd=3200,Kd=3201,xl=0,Jd=1,Mi="",gn="srgb",Kr="srgb-linear",ao="linear",ce="srgb",dr=7680,ih=519,Qd=512,tp=513,ep=514,ju=515,np=516,ip=517,rp=518,sp=519,rh=35044,ap=35048,sh="300 es",Qn=2e3,ka=2001;class Jr{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const r=this._listeners[t];if(r!==void 0){const s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,t);t.target=null}}}const ke=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let ah=1234567;const vs=Math.PI/180,Cs=180/Math.PI;function Qr(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ke[n&255]+ke[n>>8&255]+ke[n>>16&255]+ke[n>>24&255]+"-"+ke[t&255]+ke[t>>8&255]+"-"+ke[t>>16&15|64]+ke[t>>24&255]+"-"+ke[e&63|128]+ke[e>>8&255]+"-"+ke[e>>16&255]+ke[e>>24&255]+ke[i&255]+ke[i>>8&255]+ke[i>>16&255]+ke[i>>24&255]).toLowerCase()}function ze(n,t,e){return Math.max(t,Math.min(e,n))}function vl(n,t){return(n%t+t)%t}function op(n,t,e,i,r){return i+(n-t)*(r-i)/(e-t)}function cp(n,t,e){return n!==t?(e-n)/(t-n):0}function Ms(n,t,e){return(1-e)*n+e*t}function lp(n,t,e,i){return Ms(n,t,1-Math.exp(-e*i))}function hp(n,t=1){return t-Math.abs(vl(n,t*2)-t)}function up(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function fp(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function dp(n,t){return n+Math.floor(Math.random()*(t-n+1))}function pp(n,t){return n+Math.random()*(t-n)}function mp(n){return n*(.5-Math.random())}function gp(n){n!==void 0&&(ah=n);let t=ah+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function _p(n){return n*vs}function xp(n){return n*Cs}function vp(n){return(n&n-1)===0&&n!==0}function Mp(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function yp(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Sp(n,t,e,i,r){const s=Math.cos,a=Math.sin,o=s(e/2),c=a(e/2),l=s((t+i)/2),h=a((t+i)/2),u=s((t-i)/2),f=a((t-i)/2),d=s((i-t)/2),m=a((i-t)/2);switch(r){case"XYX":n.set(o*h,c*u,c*f,o*l);break;case"YZY":n.set(c*f,o*h,c*u,o*l);break;case"ZXZ":n.set(c*u,c*f,o*h,o*l);break;case"XZX":n.set(o*h,c*m,c*d,o*l);break;case"YXY":n.set(c*d,o*h,c*m,o*l);break;case"ZYZ":n.set(c*m,c*d,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function Pr(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function We(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const qr={DEG2RAD:vs,RAD2DEG:Cs,generateUUID:Qr,clamp:ze,euclideanModulo:vl,mapLinear:op,inverseLerp:cp,lerp:Ms,damp:lp,pingpong:hp,smoothstep:up,smootherstep:fp,randInt:dp,randFloat:pp,randFloatSpread:mp,seededRandom:gp,degToRad:_p,radToDeg:xp,isPowerOfTwo:vp,ceilPowerOfTwo:Mp,floorPowerOfTwo:yp,setQuaternionFromProperEuler:Sp,normalize:We,denormalize:Pr};class Ht{constructor(t=0,e=0){Ht.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6],this.y=r[1]*e+r[4]*i+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(ze(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),r=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*i-a*r+t.x,this.y=s*r+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ot{constructor(t,e,i,r,s,a,o,c,l){Ot.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,c,l)}set(t,e,i,r,s,a,o,c,l){const h=this.elements;return h[0]=t,h[1]=r,h[2]=o,h[3]=e,h[4]=s,h[5]=c,h[6]=i,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[3],c=i[6],l=i[1],h=i[4],u=i[7],f=i[2],d=i[5],m=i[8],_=r[0],g=r[3],p=r[6],M=r[1],S=r[4],x=r[7],T=r[2],E=r[5],A=r[8];return s[0]=a*_+o*M+c*T,s[3]=a*g+o*S+c*E,s[6]=a*p+o*x+c*A,s[1]=l*_+h*M+u*T,s[4]=l*g+h*S+u*E,s[7]=l*p+h*x+u*A,s[2]=f*_+d*M+m*T,s[5]=f*g+d*S+m*E,s[8]=f*p+d*x+m*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-i*s*h+i*o*c+r*s*l-r*a*c}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=h*a-o*l,f=o*c-h*s,d=l*s-a*c,m=e*u+i*f+r*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/m;return t[0]=u*_,t[1]=(r*l-h*i)*_,t[2]=(o*i-r*a)*_,t[3]=f*_,t[4]=(h*e-r*c)*_,t[5]=(r*s-o*e)*_,t[6]=d*_,t[7]=(i*c-l*e)*_,t[8]=(a*e-i*s)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,r,s,a,o){const c=Math.cos(s),l=Math.sin(s);return this.set(i*c,i*l,-i*(c*a+l*o)+a+t,-r*l,r*c,-r*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(yo.makeScale(t,e)),this}rotate(t){return this.premultiply(yo.makeRotation(-t)),this}translate(t,e){return this.premultiply(yo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<9;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const yo=new Ot;function Yu(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Ha(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function bp(){const n=Ha("canvas");return n.style.display="block",n}const oh={};function ps(n){n in oh||(oh[n]=!0,console.warn(n))}function Ep(n,t,e){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}function wp(n){const t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Tp(n){const t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Kt={enabled:!0,workingColorSpace:Kr,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ce&&(n.r=ei(n.r),n.g=ei(n.g),n.b=ei(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ce&&(n.r=Br(n.r),n.g=Br(n.g),n.b=Br(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Mi?ao:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function ei(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Br(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}const ch=[.64,.33,.3,.6,.15,.06],lh=[.2126,.7152,.0722],hh=[.3127,.329],uh=new Ot().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),fh=new Ot().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Kt.define({[Kr]:{primaries:ch,whitePoint:hh,transfer:ao,toXYZ:uh,fromXYZ:fh,luminanceCoefficients:lh,workingColorSpaceConfig:{unpackColorSpace:gn},outputColorSpaceConfig:{drawingBufferColorSpace:gn}},[gn]:{primaries:ch,whitePoint:hh,transfer:ce,toXYZ:uh,fromXYZ:fh,luminanceCoefficients:lh,outputColorSpaceConfig:{drawingBufferColorSpace:gn}}});let pr;class Ap{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{pr===void 0&&(pr=Ha("canvas")),pr.width=t.width,pr.height=t.height;const i=pr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=pr}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Ha("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const r=i.getImageData(0,0,t.width,t.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=ei(s[a]/255)*255;return i.putImageData(r,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(ei(e[i]/255)*255):e[i]=ei(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Rp=0;class $u{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Rp++}),this.uuid=Qr(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(So(r[a].image)):s.push(So(r[a]))}else s=So(r);i.url=s}return e||(t.images[this.uuid]=i),i}}function So(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ap.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Cp=0;class je extends Jr{constructor(t=je.DEFAULT_IMAGE,e=je.DEFAULT_MAPPING,i=Yi,r=Yi,s=Bn,a=$i,o=Dn,c=oi,l=je.DEFAULT_ANISOTROPY,h=Mi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=Qr(),this.name="",this.source=new $u(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Ht(0,0),this.repeat=new Ht(1,1),this.center=new Ht(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ot,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==zu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case pc:t.x=t.x-Math.floor(t.x);break;case Yi:t.x=t.x<0?0:1;break;case mc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case pc:t.y=t.y-Math.floor(t.y);break;case Yi:t.y=t.y<0?0:1;break;case mc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}je.DEFAULT_IMAGE=null;je.DEFAULT_MAPPING=zu;je.DEFAULT_ANISOTROPY=1;class we{constructor(t=0,e=0,i=0,r=1){we.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,r){return this.x=t,this.y=e,this.z=i,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*e+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*e+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*e+a[7]*i+a[11]*r+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,r,s;const c=t.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],m=c[9],_=c[2],g=c[6],p=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-_)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+_)<.1&&Math.abs(m+g)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(l+1)/2,x=(d+1)/2,T=(p+1)/2,E=(h+f)/4,A=(u+_)/4,C=(m+g)/4;return S>x&&S>T?S<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(S),r=E/i,s=A/i):x>T?x<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(x),i=E/r,s=C/r):T<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(T),i=A/s,r=C/s),this.set(i,r,s,e),this}let M=Math.sqrt((g-m)*(g-m)+(u-_)*(u-_)+(f-h)*(f-h));return Math.abs(M)<.001&&(M=1),this.x=(g-m)/M,this.y=(u-_)/M,this.z=(f-h)/M,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Pp extends Jr{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new we(0,0,t,e),this.scissorTest=!1,this.viewport=new we(0,0,t,e);const r={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Bn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const s=new je(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];const a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,r=t.textures.length;i<r;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new $u(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Qi extends Pp{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Zu extends je{constructor(t=null,e=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=ln,this.minFilter=ln,this.wrapR=Yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Lp extends je{constructor(t=null,e=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=ln,this.minFilter=ln,this.wrapR=Yi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ks{constructor(t=0,e=0,i=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=r}static slerpFlat(t,e,i,r,s,a,o){let c=i[r+0],l=i[r+1],h=i[r+2],u=i[r+3];const f=s[a+0],d=s[a+1],m=s[a+2],_=s[a+3];if(o===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=_;return}if(u!==_||c!==f||l!==d||h!==m){let g=1-o;const p=c*f+l*d+h*m+u*_,M=p>=0?1:-1,S=1-p*p;if(S>Number.EPSILON){const T=Math.sqrt(S),E=Math.atan2(T,p*M);g=Math.sin(g*E)/T,o=Math.sin(o*E)/T}const x=o*M;if(c=c*g+f*x,l=l*g+d*x,h=h*g+m*x,u=u*g+_*x,g===1-o){const T=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=T,l*=T,h*=T,u*=T}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,r,s,a){const o=i[r],c=i[r+1],l=i[r+2],h=i[r+3],u=s[a],f=s[a+1],d=s[a+2],m=s[a+3];return t[e]=o*m+h*u+c*d-l*f,t[e+1]=c*m+h*f+l*u-o*d,t[e+2]=l*m+h*d+o*f-c*u,t[e+3]=h*m-o*u-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,r){return this._x=t,this._y=e,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,r=t._y,s=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(i/2),h=o(r/2),u=o(s/2),f=c(i/2),d=c(r/2),m=c(s/2);switch(a){case"XYZ":this._x=f*h*u+l*d*m,this._y=l*d*u-f*h*m,this._z=l*h*m+f*d*u,this._w=l*h*u-f*d*m;break;case"YXZ":this._x=f*h*u+l*d*m,this._y=l*d*u-f*h*m,this._z=l*h*m-f*d*u,this._w=l*h*u+f*d*m;break;case"ZXY":this._x=f*h*u-l*d*m,this._y=l*d*u+f*h*m,this._z=l*h*m+f*d*u,this._w=l*h*u-f*d*m;break;case"ZYX":this._x=f*h*u-l*d*m,this._y=l*d*u+f*h*m,this._z=l*h*m-f*d*u,this._w=l*h*u+f*d*m;break;case"YZX":this._x=f*h*u+l*d*m,this._y=l*d*u+f*h*m,this._z=l*h*m-f*d*u,this._w=l*h*u-f*d*m;break;case"XZY":this._x=f*h*u-l*d*m,this._y=l*d*u-f*h*m,this._z=l*h*m+f*d*u,this._w=l*h*u+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,r=Math.sin(i);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],r=e[4],s=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=i+o+u;if(f>0){const d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(s-l)*d,this._z=(a-r)*d}else if(i>o&&i>u){const d=2*Math.sqrt(1+i-o-u);this._w=(h-c)/d,this._x=.25*d,this._y=(r+a)/d,this._z=(s+l)/d}else if(o>u){const d=2*Math.sqrt(1+o-i-u);this._w=(s-l)/d,this._x=(r+a)/d,this._y=.25*d,this._z=(c+h)/d}else{const d=2*Math.sqrt(1+u-i-o);this._w=(a-r)/d,this._x=(s+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ze(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const r=Math.min(1,e/i);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,r=t._y,s=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=i*h+a*o+r*l-s*c,this._y=r*h+a*c+s*o-i*l,this._z=s*h+a*l+i*c-r*o,this._w=a*h-i*o-r*c-s*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,r=this._y,s=this._z,a=this._w;let o=a*t._w+i*t._x+r*t._y+s*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=r,this._z=s,this;const c=1-o*o;if(c<=Number.EPSILON){const d=1-e;return this._w=d*a+e*this._w,this._x=d*i+e*this._x,this._y=d*r+e*this._y,this._z=d*s+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,o),u=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=a*u+this._w*f,this._x=i*u+this._x*f,this._y=r*u+this._y*f,this._z=s*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class F{constructor(t=0,e=0,i=0){F.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(dh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(dh.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*r,this.y=s[1]*e+s[4]*i+s[7]*r,this.z=s[2]*e+s[5]*i+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=t.elements,a=1/(s[3]*e+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*e+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*e+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,r=this.z,s=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*r-o*i),h=2*(o*e-s*r),u=2*(s*i-a*e);return this.x=e+c*l+a*u-o*h,this.y=i+c*h+o*l-s*u,this.z=r+c*u+s*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*r,this.y=s[1]*e+s[5]*i+s[9]*r,this.z=s[2]*e+s[6]*i+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,r=t.y,s=t.z,a=e.x,o=e.y,c=e.z;return this.x=r*c-s*o,this.y=s*a-i*c,this.z=i*o-r*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return bo.copy(this).projectOnVector(t),this.sub(bo)}reflect(t){return this.sub(bo.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(ze(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,r=this.z-t.z;return e*e+i*i+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const r=Math.sin(e)*t;return this.x=r*Math.sin(i),this.y=Math.cos(e)*t,this.z=r*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const bo=new F,dh=new ks;class sr{constructor(t=new F(1/0,1/0,1/0),e=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Sn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Sn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=Sn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Sn):Sn.fromBufferAttribute(s,a),Sn.applyMatrix4(t.matrixWorld),this.expandByPoint(Sn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Zs.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Zs.copy(i.boundingBox)),Zs.applyMatrix4(t.matrixWorld),this.union(Zs)}const r=t.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Sn),Sn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(os),Ks.subVectors(this.max,os),mr.subVectors(t.a,os),gr.subVectors(t.b,os),_r.subVectors(t.c,os),ui.subVectors(gr,mr),fi.subVectors(_r,gr),Fi.subVectors(mr,_r);let e=[0,-ui.z,ui.y,0,-fi.z,fi.y,0,-Fi.z,Fi.y,ui.z,0,-ui.x,fi.z,0,-fi.x,Fi.z,0,-Fi.x,-ui.y,ui.x,0,-fi.y,fi.x,0,-Fi.y,Fi.x,0];return!Eo(e,mr,gr,_r,Ks)||(e=[1,0,0,0,1,0,0,0,1],!Eo(e,mr,gr,_r,Ks))?!1:(Js.crossVectors(ui,fi),e=[Js.x,Js.y,Js.z],Eo(e,mr,gr,_r,Ks))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Sn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Sn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Xn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Xn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Xn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Xn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Xn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Xn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Xn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Xn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Xn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Xn=[new F,new F,new F,new F,new F,new F,new F,new F],Sn=new F,Zs=new sr,mr=new F,gr=new F,_r=new F,ui=new F,fi=new F,Fi=new F,os=new F,Ks=new F,Js=new F,zi=new F;function Eo(n,t,e,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){zi.fromArray(n,s);const o=r.x*Math.abs(zi.x)+r.y*Math.abs(zi.y)+r.z*Math.abs(zi.z),c=t.dot(zi),l=e.dot(zi),h=i.dot(zi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}const Dp=new sr,cs=new F,wo=new F;class ar{constructor(t=new F,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):Dp.setFromPoints(t).getCenter(i);let r=0;for(let s=0,a=t.length;s<a;s++)r=Math.max(r,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;cs.subVectors(t,this.center);const e=cs.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),r=(i-this.radius)*.5;this.center.addScaledVector(cs,r/i),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(wo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(cs.copy(t.center).add(wo)),this.expandByPoint(cs.copy(t.center).sub(wo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const qn=new F,To=new F,Qs=new F,di=new F,Ao=new F,ta=new F,Ro=new F;class oo{constructor(t=new F,e=new F(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,qn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=qn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(qn.copy(this.origin).addScaledVector(this.direction,e),qn.distanceToSquared(t))}distanceSqToSegment(t,e,i,r){To.copy(t).add(e).multiplyScalar(.5),Qs.copy(e).sub(t).normalize(),di.copy(this.origin).sub(To);const s=t.distanceTo(e)*.5,a=-this.direction.dot(Qs),o=di.dot(this.direction),c=-di.dot(Qs),l=di.lengthSq(),h=Math.abs(1-a*a);let u,f,d,m;if(h>0)if(u=a*c-o,f=a*o-c,m=s*h,u>=0)if(f>=-m)if(f<=m){const _=1/h;u*=_,f*=_,d=u*(u+a*f+2*o)+f*(a*u+f+2*c)+l}else f=s,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*c)+l;else f=-s,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*c)+l;else f<=-m?(u=Math.max(0,-(-a*s+o)),f=u>0?-s:Math.min(Math.max(-s,-c),s),d=-u*u+f*(f+2*c)+l):f<=m?(u=0,f=Math.min(Math.max(-s,-c),s),d=f*(f+2*c)+l):(u=Math.max(0,-(a*s+o)),f=u>0?s:Math.min(Math.max(-s,-c),s),d=-u*u+f*(f+2*c)+l);else f=a>0?-s:s,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(To).addScaledVector(Qs,f),d}intersectSphere(t,e){qn.subVectors(t.center,this.origin);const i=qn.dot(this.direction),r=qn.dot(qn)-i*i,s=t.radius*t.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,r,s,a,o,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(i=(t.min.x-f.x)*l,r=(t.max.x-f.x)*l):(i=(t.max.x-f.x)*l,r=(t.min.x-f.x)*l),h>=0?(s=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(s=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),u>=0?(o=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),i>c||o>r)||((o>i||i!==i)&&(i=o),(c<r||r!==r)&&(r=c),r<0)?null:this.at(i>=0?i:r,e)}intersectsBox(t){return this.intersectBox(t,qn)!==null}intersectTriangle(t,e,i,r,s){Ao.subVectors(e,t),ta.subVectors(i,t),Ro.crossVectors(Ao,ta);let a=this.direction.dot(Ro),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;di.subVectors(this.origin,t);const c=o*this.direction.dot(ta.crossVectors(di,ta));if(c<0)return null;const l=o*this.direction.dot(Ao.cross(di));if(l<0||c+l>a)return null;const h=-o*di.dot(Ro);return h<0?null:this.at(h/a,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class re{constructor(t,e,i,r,s,a,o,c,l,h,u,f,d,m,_,g){re.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,c,l,h,u,f,d,m,_,g)}set(t,e,i,r,s,a,o,c,l,h,u,f,d,m,_,g){const p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=r,p[1]=s,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=m,p[11]=_,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new re().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,r=1/xr.setFromMatrixColumn(t,0).length(),s=1/xr.setFromMatrixColumn(t,1).length(),a=1/xr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*r,e[1]=i[1]*r,e[2]=i[2]*r,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,r=t.y,s=t.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(r),l=Math.sin(r),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){const f=a*h,d=a*u,m=o*h,_=o*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=d+m*l,e[5]=f-_*l,e[9]=-o*c,e[2]=_-f*l,e[6]=m+d*l,e[10]=a*c}else if(t.order==="YXZ"){const f=c*h,d=c*u,m=l*h,_=l*u;e[0]=f+_*o,e[4]=m*o-d,e[8]=a*l,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-m,e[6]=_+f*o,e[10]=a*c}else if(t.order==="ZXY"){const f=c*h,d=c*u,m=l*h,_=l*u;e[0]=f-_*o,e[4]=-a*u,e[8]=m+d*o,e[1]=d+m*o,e[5]=a*h,e[9]=_-f*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){const f=a*h,d=a*u,m=o*h,_=o*u;e[0]=c*h,e[4]=m*l-d,e[8]=f*l+_,e[1]=c*u,e[5]=_*l+f,e[9]=d*l-m,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){const f=a*c,d=a*l,m=o*c,_=o*l;e[0]=c*h,e[4]=_-f*u,e[8]=m*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=d*u+m,e[10]=f-_*u}else if(t.order==="XZY"){const f=a*c,d=a*l,m=o*c,_=o*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+_,e[5]=a*h,e[9]=d*u-m,e[2]=m*u-d,e[6]=o*h,e[10]=_*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Ip,t,Up)}lookAt(t,e,i){const r=this.elements;return nn.subVectors(t,e),nn.lengthSq()===0&&(nn.z=1),nn.normalize(),pi.crossVectors(i,nn),pi.lengthSq()===0&&(Math.abs(i.z)===1?nn.x+=1e-4:nn.z+=1e-4,nn.normalize(),pi.crossVectors(i,nn)),pi.normalize(),ea.crossVectors(nn,pi),r[0]=pi.x,r[4]=ea.x,r[8]=nn.x,r[1]=pi.y,r[5]=ea.y,r[9]=nn.y,r[2]=pi.z,r[6]=ea.z,r[10]=nn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[4],c=i[8],l=i[12],h=i[1],u=i[5],f=i[9],d=i[13],m=i[2],_=i[6],g=i[10],p=i[14],M=i[3],S=i[7],x=i[11],T=i[15],E=r[0],A=r[4],C=r[8],v=r[12],y=r[1],R=r[5],I=r[9],N=r[13],j=r[2],q=r[6],k=r[10],$=r[14],G=r[3],rt=r[7],lt=r[11],Mt=r[15];return s[0]=a*E+o*y+c*j+l*G,s[4]=a*A+o*R+c*q+l*rt,s[8]=a*C+o*I+c*k+l*lt,s[12]=a*v+o*N+c*$+l*Mt,s[1]=h*E+u*y+f*j+d*G,s[5]=h*A+u*R+f*q+d*rt,s[9]=h*C+u*I+f*k+d*lt,s[13]=h*v+u*N+f*$+d*Mt,s[2]=m*E+_*y+g*j+p*G,s[6]=m*A+_*R+g*q+p*rt,s[10]=m*C+_*I+g*k+p*lt,s[14]=m*v+_*N+g*$+p*Mt,s[3]=M*E+S*y+x*j+T*G,s[7]=M*A+S*R+x*q+T*rt,s[11]=M*C+S*I+x*k+T*lt,s[15]=M*v+S*N+x*$+T*Mt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],r=t[8],s=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],d=t[14],m=t[3],_=t[7],g=t[11],p=t[15];return m*(+s*c*u-r*l*u-s*o*f+i*l*f+r*o*d-i*c*d)+_*(+e*c*d-e*l*f+s*a*f-r*a*d+r*l*h-s*c*h)+g*(+e*l*u-e*o*d-s*a*u+i*a*d+s*o*h-i*l*h)+p*(-r*o*h-e*c*u+e*o*f+r*a*u-i*a*f+i*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],d=t[11],m=t[12],_=t[13],g=t[14],p=t[15],M=u*g*l-_*f*l+_*c*d-o*g*d-u*c*p+o*f*p,S=m*f*l-h*g*l-m*c*d+a*g*d+h*c*p-a*f*p,x=h*_*l-m*u*l+m*o*d-a*_*d-h*o*p+a*u*p,T=m*u*c-h*_*c-m*o*f+a*_*f+h*o*g-a*u*g,E=e*M+i*S+r*x+s*T;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/E;return t[0]=M*A,t[1]=(_*f*s-u*g*s-_*r*d+i*g*d+u*r*p-i*f*p)*A,t[2]=(o*g*s-_*c*s+_*r*l-i*g*l-o*r*p+i*c*p)*A,t[3]=(u*c*s-o*f*s-u*r*l+i*f*l+o*r*d-i*c*d)*A,t[4]=S*A,t[5]=(h*g*s-m*f*s+m*r*d-e*g*d-h*r*p+e*f*p)*A,t[6]=(m*c*s-a*g*s-m*r*l+e*g*l+a*r*p-e*c*p)*A,t[7]=(a*f*s-h*c*s+h*r*l-e*f*l-a*r*d+e*c*d)*A,t[8]=x*A,t[9]=(m*u*s-h*_*s-m*i*d+e*_*d+h*i*p-e*u*p)*A,t[10]=(a*_*s-m*o*s+m*i*l-e*_*l-a*i*p+e*o*p)*A,t[11]=(h*o*s-a*u*s-h*i*l+e*u*l+a*i*d-e*o*d)*A,t[12]=T*A,t[13]=(h*_*r-m*u*r+m*i*f-e*_*f-h*i*g+e*u*g)*A,t[14]=(m*o*r-a*_*r-m*i*c+e*_*c+a*i*g-e*o*g)*A,t[15]=(a*u*r-h*o*r+h*i*c-e*u*c-a*i*f+e*o*f)*A,this}scale(t){const e=this.elements,i=t.x,r=t.y,s=t.z;return e[0]*=i,e[4]*=r,e[8]*=s,e[1]*=i,e[5]*=r,e[9]*=s,e[2]*=i,e[6]*=r,e[10]*=s,e[3]*=i,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,r))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),r=Math.sin(e),s=1-i,a=t.x,o=t.y,c=t.z,l=s*a,h=s*o;return this.set(l*a+i,l*o-r*c,l*c+r*o,0,l*o+r*c,h*o+i,h*c-r*a,0,l*c-r*o,h*c+r*a,s*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,r,s,a){return this.set(1,i,s,0,t,1,a,0,e,r,1,0,0,0,0,1),this}compose(t,e,i){const r=this.elements,s=e._x,a=e._y,o=e._z,c=e._w,l=s+s,h=a+a,u=o+o,f=s*l,d=s*h,m=s*u,_=a*h,g=a*u,p=o*u,M=c*l,S=c*h,x=c*u,T=i.x,E=i.y,A=i.z;return r[0]=(1-(_+p))*T,r[1]=(d+x)*T,r[2]=(m-S)*T,r[3]=0,r[4]=(d-x)*E,r[5]=(1-(f+p))*E,r[6]=(g+M)*E,r[7]=0,r[8]=(m+S)*A,r[9]=(g-M)*A,r[10]=(1-(f+_))*A,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,i){const r=this.elements;let s=xr.set(r[0],r[1],r[2]).length();const a=xr.set(r[4],r[5],r[6]).length(),o=xr.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],bn.copy(this);const l=1/s,h=1/a,u=1/o;return bn.elements[0]*=l,bn.elements[1]*=l,bn.elements[2]*=l,bn.elements[4]*=h,bn.elements[5]*=h,bn.elements[6]*=h,bn.elements[8]*=u,bn.elements[9]*=u,bn.elements[10]*=u,e.setFromRotationMatrix(bn),i.x=s,i.y=a,i.z=o,this}makePerspective(t,e,i,r,s,a,o=Qn){const c=this.elements,l=2*s/(e-t),h=2*s/(i-r),u=(e+t)/(e-t),f=(i+r)/(i-r);let d,m;if(o===Qn)d=-(a+s)/(a-s),m=-2*a*s/(a-s);else if(o===ka)d=-a/(a-s),m=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,r,s,a,o=Qn){const c=this.elements,l=1/(e-t),h=1/(i-r),u=1/(a-s),f=(e+t)*l,d=(i+r)*h;let m,_;if(o===Qn)m=(a+s)*u,_=-2*u;else if(o===ka)m=s*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=_,c[14]=-m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<16;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const xr=new F,bn=new re,Ip=new F(0,0,0),Up=new F(1,1,1),pi=new F,ea=new F,nn=new F,ph=new re,mh=new ks;class Nn{constructor(t=0,e=0,i=0,r=Nn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,r=this._order){return this._x=t,this._y=e,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const r=t.elements,s=r[0],a=r[4],o=r[8],c=r[1],l=r[5],h=r[9],u=r[2],f=r[6],d=r[10];switch(e){case"XYZ":this._y=Math.asin(ze(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ze(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(ze(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-ze(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(ze(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-ze(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return ph.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ph,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return mh.setFromEuler(this),this.setFromQuaternion(mh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Nn.DEFAULT_ORDER="XYZ";class Ml{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Np=0;const gh=new F,vr=new ks,jn=new re,na=new F,ls=new F,Fp=new F,zp=new ks,_h=new F(1,0,0),xh=new F(0,1,0),vh=new F(0,0,1),Mh={type:"added"},Op={type:"removed"},Mr={type:"childadded",child:null},Co={type:"childremoved",child:null};class be extends Jr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Np++}),this.uuid=Qr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=be.DEFAULT_UP.clone();const t=new F,e=new Nn,i=new ks,r=new F(1,1,1);function s(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new re},normalMatrix:{value:new Ot}}),this.matrix=new re,this.matrixWorld=new re,this.matrixAutoUpdate=be.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=be.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ml,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return vr.setFromAxisAngle(t,e),this.quaternion.multiply(vr),this}rotateOnWorldAxis(t,e){return vr.setFromAxisAngle(t,e),this.quaternion.premultiply(vr),this}rotateX(t){return this.rotateOnAxis(_h,t)}rotateY(t){return this.rotateOnAxis(xh,t)}rotateZ(t){return this.rotateOnAxis(vh,t)}translateOnAxis(t,e){return gh.copy(t).applyQuaternion(this.quaternion),this.position.add(gh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(_h,t)}translateY(t){return this.translateOnAxis(xh,t)}translateZ(t){return this.translateOnAxis(vh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(jn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?na.copy(t):na.set(t,e,i);const r=this.parent;this.updateWorldMatrix(!0,!1),ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?jn.lookAt(ls,na,this.up):jn.lookAt(na,ls,this.up),this.quaternion.setFromRotationMatrix(jn),r&&(jn.extractRotation(r.matrixWorld),vr.setFromRotationMatrix(jn),this.quaternion.premultiply(vr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Mh),Mr.child=t,this.dispatchEvent(Mr),Mr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Op),Co.child=t,this.dispatchEvent(Co),Co.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),jn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),jn.multiply(t.parent.matrixWorld)),t.applyMatrix4(jn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Mh),Mr.child=t,this.dispatchEvent(Mr),Mr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,t,Fp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ls,zp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];s(t.shapes,u)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(t.materials,this.material[c]));r.material=o}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];r.animations.push(s(t.animations,c))}}if(e){const o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),m=a(t.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),m.length>0&&(i.nodes=m)}return i.object=r,i;function a(o){const c=[];for(const l in o){const h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const r=t.children[i];this.add(r.clone())}return this}}be.DEFAULT_UP=new F(0,1,0);be.DEFAULT_MATRIX_AUTO_UPDATE=!0;be.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const En=new F,Yn=new F,Po=new F,$n=new F,yr=new F,Sr=new F,yh=new F,Lo=new F,Do=new F,Io=new F,Uo=new we,No=new we,Fo=new we;class Cn{constructor(t=new F,e=new F,i=new F){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,r){r.subVectors(i,e),En.subVectors(t,e),r.cross(En);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,i,r,s){En.subVectors(r,e),Yn.subVectors(i,e),Po.subVectors(t,e);const a=En.dot(En),o=En.dot(Yn),c=En.dot(Po),l=Yn.dot(Yn),h=Yn.dot(Po),u=a*l-o*o;if(u===0)return s.set(0,0,0),null;const f=1/u,d=(l*c-o*h)*f,m=(a*h-o*c)*f;return s.set(1-d-m,m,d)}static containsPoint(t,e,i,r){return this.getBarycoord(t,e,i,r,$n)===null?!1:$n.x>=0&&$n.y>=0&&$n.x+$n.y<=1}static getInterpolation(t,e,i,r,s,a,o,c){return this.getBarycoord(t,e,i,r,$n)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,$n.x),c.addScaledVector(a,$n.y),c.addScaledVector(o,$n.z),c)}static getInterpolatedAttribute(t,e,i,r,s,a){return Uo.setScalar(0),No.setScalar(0),Fo.setScalar(0),Uo.fromBufferAttribute(t,e),No.fromBufferAttribute(t,i),Fo.fromBufferAttribute(t,r),a.setScalar(0),a.addScaledVector(Uo,s.x),a.addScaledVector(No,s.y),a.addScaledVector(Fo,s.z),a}static isFrontFacing(t,e,i,r){return En.subVectors(i,e),Yn.subVectors(t,e),En.cross(Yn).dot(r)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,r){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,i,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return En.subVectors(this.c,this.b),Yn.subVectors(this.a,this.b),En.cross(Yn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Cn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Cn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,r,s){return Cn.getInterpolation(t,this.a,this.b,this.c,e,i,r,s)}containsPoint(t){return Cn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Cn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,r=this.b,s=this.c;let a,o;yr.subVectors(r,i),Sr.subVectors(s,i),Lo.subVectors(t,i);const c=yr.dot(Lo),l=Sr.dot(Lo);if(c<=0&&l<=0)return e.copy(i);Do.subVectors(t,r);const h=yr.dot(Do),u=Sr.dot(Do);if(h>=0&&u<=h)return e.copy(r);const f=c*u-h*l;if(f<=0&&c>=0&&h<=0)return a=c/(c-h),e.copy(i).addScaledVector(yr,a);Io.subVectors(t,s);const d=yr.dot(Io),m=Sr.dot(Io);if(m>=0&&d<=m)return e.copy(s);const _=d*l-c*m;if(_<=0&&l>=0&&m<=0)return o=l/(l-m),e.copy(i).addScaledVector(Sr,o);const g=h*m-d*u;if(g<=0&&u-h>=0&&d-m>=0)return yh.subVectors(s,r),o=(u-h)/(u-h+(d-m)),e.copy(r).addScaledVector(yh,o);const p=1/(g+_+f);return a=_*p,o=f*p,e.copy(i).addScaledVector(yr,a).addScaledVector(Sr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const Ku={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},mi={h:0,s:0,l:0},ia={h:0,s:0,l:0};function zo(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class Dt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=gn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Kt.toWorkingColorSpace(this,e),this}setRGB(t,e,i,r=Kt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Kt.toWorkingColorSpace(this,r),this}setHSL(t,e,i,r=Kt.workingColorSpace){if(t=vl(t,1),e=ze(e,0,1),i=ze(i,0,1),e===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+e):i+e-i*e,a=2*i-s;this.r=zo(a,s,t+1/3),this.g=zo(a,s,t),this.b=zo(a,s,t-1/3)}return Kt.toWorkingColorSpace(this,r),this}setStyle(t,e=gn){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=gn){const i=Ku[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ei(t.r),this.g=ei(t.g),this.b=ei(t.b),this}copyLinearToSRGB(t){return this.r=Br(t.r),this.g=Br(t.g),this.b=Br(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=gn){return Kt.fromWorkingColorSpace(He.copy(this),t),Math.round(ze(He.r*255,0,255))*65536+Math.round(ze(He.g*255,0,255))*256+Math.round(ze(He.b*255,0,255))}getHexString(t=gn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Kt.workingColorSpace){Kt.fromWorkingColorSpace(He.copy(this),e);const i=He.r,r=He.g,s=He.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let c,l;const h=(o+a)/2;if(o===a)c=0,l=0;else{const u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case i:c=(r-s)/u+(r<s?6:0);break;case r:c=(s-i)/u+2;break;case s:c=(i-r)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Kt.workingColorSpace){return Kt.fromWorkingColorSpace(He.copy(this),e),t.r=He.r,t.g=He.g,t.b=He.b,t}getStyle(t=gn){Kt.fromWorkingColorSpace(He.copy(this),t);const e=He.r,i=He.g,r=He.b;return t!==gn?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(t,e,i){return this.getHSL(mi),this.setHSL(mi.h+t,mi.s+e,mi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(mi),t.getHSL(ia);const i=Ms(mi.h,ia.h,e),r=Ms(mi.s,ia.s,e),s=Ms(mi.l,ia.l,e);return this.setHSL(i,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*r,this.g=s[1]*e+s[4]*i+s[7]*r,this.b=s[2]*e+s[5]*i+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const He=new Dt;Dt.NAMES=Ku;let Bp=0;class Di extends Jr{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Bp++}),this.uuid=Qr(),this.name="",this.blending=zr,this.side=Ri,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ic,this.blendDst=rc,this.blendEquation=Wi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Dt(0,0,0),this.blendAlpha=0,this.depthFunc=Hr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ih,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=dr,this.stencilZFail=dr,this.stencilZPass=dr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==zr&&(i.blending=this.blending),this.side!==Ri&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==ic&&(i.blendSrc=this.blendSrc),this.blendDst!==rc&&(i.blendDst=this.blendDst),this.blendEquation!==Wi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Hr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ih&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==dr&&(i.stencilFail=this.stencilFail),this.stencilZFail!==dr&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==dr&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const c=s[o];delete c.metadata,a.push(c)}return a}if(e){const s=r(t.textures),a=r(t.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const r=e.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class hn extends Di{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.combine=hl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Re=new F,ra=new Ht;class xn{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=rh,this.updateRanges=[],this.gpuType=kn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[i+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)ra.fromBufferAttribute(this,e),ra.applyMatrix3(t),this.setXY(e,ra.x,ra.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix3(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Re.fromBufferAttribute(this,e),Re.applyMatrix4(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Re.fromBufferAttribute(this,e),Re.applyNormalMatrix(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Re.fromBufferAttribute(this,e),Re.transformDirection(t),this.setXYZ(e,Re.x,Re.y,Re.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Pr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=We(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Pr(e,this.array)),e}setX(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Pr(e,this.array)),e}setY(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Pr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Pr(e,this.array)),e}setW(t,e){return this.normalized&&(e=We(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),i=We(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,r){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),i=We(i,this.array),r=We(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t*=this.itemSize,this.normalized&&(e=We(e,this.array),i=We(i,this.array),r=We(r,this.array),s=We(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==rh&&(t.usage=this.usage),t}}class yl extends xn{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Ju extends xn{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Me extends xn{constructor(t,e,i){super(new Float32Array(t),e,i)}}let kp=0;const pn=new re,Oo=new be,br=new F,rn=new sr,hs=new sr,Fe=new F;class De extends Jr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:kp++}),this.uuid=Qr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Yu(t)?Ju:yl)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Ot().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return pn.makeRotationFromQuaternion(t),this.applyMatrix4(pn),this}rotateX(t){return pn.makeRotationX(t),this.applyMatrix4(pn),this}rotateY(t){return pn.makeRotationY(t),this.applyMatrix4(pn),this}rotateZ(t){return pn.makeRotationZ(t),this.applyMatrix4(pn),this}translate(t,e,i){return pn.makeTranslation(t,e,i),this.applyMatrix4(pn),this}scale(t,e,i){return pn.makeScale(t,e,i),this.applyMatrix4(pn),this}lookAt(t){return Oo.lookAt(t),Oo.updateMatrix(),this.applyMatrix4(Oo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(br).negate(),this.translate(br.x,br.y,br.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let r=0,s=t.length;r<s;r++){const a=t[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Me(i,3))}else{for(let i=0,r=e.count;i<r;i++){const s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new sr);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,r=e.length;i<r;i++){const s=e[i];rn.setFromBufferAttribute(s),this.morphTargetsRelative?(Fe.addVectors(this.boundingBox.min,rn.min),this.boundingBox.expandByPoint(Fe),Fe.addVectors(this.boundingBox.max,rn.max),this.boundingBox.expandByPoint(Fe)):(this.boundingBox.expandByPoint(rn.min),this.boundingBox.expandByPoint(rn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ar);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(t){const i=this.boundingSphere.center;if(rn.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){const o=e[s];hs.setFromBufferAttribute(o),this.morphTargetsRelative?(Fe.addVectors(rn.min,hs.min),rn.expandByPoint(Fe),Fe.addVectors(rn.max,hs.max),rn.expandByPoint(Fe)):(rn.expandByPoint(hs.min),rn.expandByPoint(hs.max))}rn.getCenter(i);let r=0;for(let s=0,a=t.count;s<a;s++)Fe.fromBufferAttribute(t,s),r=Math.max(r,i.distanceToSquared(Fe));if(e)for(let s=0,a=e.length;s<a;s++){const o=e[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Fe.fromBufferAttribute(o,l),c&&(br.fromBufferAttribute(t,l),Fe.add(br)),r=Math.max(r,i.distanceToSquared(Fe))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,r=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new xn(new Float32Array(4*i.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let C=0;C<i.count;C++)o[C]=new F,c[C]=new F;const l=new F,h=new F,u=new F,f=new Ht,d=new Ht,m=new Ht,_=new F,g=new F;function p(C,v,y){l.fromBufferAttribute(i,C),h.fromBufferAttribute(i,v),u.fromBufferAttribute(i,y),f.fromBufferAttribute(s,C),d.fromBufferAttribute(s,v),m.fromBufferAttribute(s,y),h.sub(l),u.sub(l),d.sub(f),m.sub(f);const R=1/(d.x*m.y-m.x*d.y);isFinite(R)&&(_.copy(h).multiplyScalar(m.y).addScaledVector(u,-d.y).multiplyScalar(R),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-m.x).multiplyScalar(R),o[C].add(_),o[v].add(_),o[y].add(_),c[C].add(g),c[v].add(g),c[y].add(g))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let C=0,v=M.length;C<v;++C){const y=M[C],R=y.start,I=y.count;for(let N=R,j=R+I;N<j;N+=3)p(t.getX(N+0),t.getX(N+1),t.getX(N+2))}const S=new F,x=new F,T=new F,E=new F;function A(C){T.fromBufferAttribute(r,C),E.copy(T);const v=o[C];S.copy(v),S.sub(T.multiplyScalar(T.dot(v))).normalize(),x.crossVectors(E,v);const R=x.dot(c[C])<0?-1:1;a.setXYZW(C,S.x,S.y,S.z,R)}for(let C=0,v=M.length;C<v;++C){const y=M[C],R=y.start,I=y.count;for(let N=R,j=R+I;N<j;N+=3)A(t.getX(N+0)),A(t.getX(N+1)),A(t.getX(N+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new xn(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);const r=new F,s=new F,a=new F,o=new F,c=new F,l=new F,h=new F,u=new F;if(t)for(let f=0,d=t.count;f<d;f+=3){const m=t.getX(f+0),_=t.getX(f+1),g=t.getX(f+2);r.fromBufferAttribute(e,m),s.fromBufferAttribute(e,_),a.fromBufferAttribute(e,g),h.subVectors(a,s),u.subVectors(r,s),h.cross(u),o.fromBufferAttribute(i,m),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,g),o.add(h),c.add(h),l.add(h),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)r.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,s),u.subVectors(r,s),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Fe.fromBufferAttribute(t,e),Fe.normalize(),t.setXYZ(e,Fe.x,Fe.y,Fe.z)}toNonIndexed(){function t(o,c){const l=o.array,h=o.itemSize,u=o.normalized,f=new l.constructor(c.length*h);let d=0,m=0;for(let _=0,g=c.length;_<g;_++){o.isInterleavedBufferAttribute?d=c[_]*o.data.stride+o.offset:d=c[_]*h;for(let p=0;p<h;p++)f[m++]=l[d++]}return new xn(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new De,i=this.index.array,r=this.attributes;for(const o in r){const c=r[o],l=t(c,i);e.setAttribute(o,l)}const s=this.morphAttributes;for(const o in s){const c=[],l=s[o];for(let h=0,u=l.length;h<u;h++){const f=l[h],d=t(f,i);c.push(d)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const r={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){const d=l[u];h.push(d.toJSON(t.data))}h.length>0&&(r[c]=h,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const r=t.attributes;for(const l in r){const h=r[l];this.setAttribute(l,h.clone(e))}const s=t.morphAttributes;for(const l in s){const h=[],u=s[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let l=0,h=a.length;l<h;l++){const u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Sh=new re,Oi=new oo,sa=new ar,bh=new F,aa=new F,oa=new F,ca=new F,Bo=new F,la=new F,Eh=new F,ha=new F;class oe extends be{constructor(t=new De,e=new hn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(r,t);const o=this.morphTargetInfluences;if(s&&o){la.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const h=o[c],u=s[c];h!==0&&(Bo.fromBufferAttribute(u,t),a?la.addScaledVector(Bo,h):la.addScaledVector(Bo.sub(e),h))}e.add(la)}return e}raycast(t,e){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),sa.copy(i.boundingSphere),sa.applyMatrix4(s),Oi.copy(t.ray).recast(t.near),!(sa.containsPoint(Oi.origin)===!1&&(Oi.intersectSphere(sa,bh)===null||Oi.origin.distanceToSquared(bh)>(t.far-t.near)**2))&&(Sh.copy(s).invert(),Oi.copy(t.ray).applyMatrix4(Sh),!(i.boundingBox!==null&&Oi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Oi)))}_computeIntersections(t,e,i){let r;const s=this.geometry,a=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,f=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=f.length;m<_;m++){const g=f[m],p=a[g.materialIndex],M=Math.max(g.start,d.start),S=Math.min(o.count,Math.min(g.start+g.count,d.start+d.count));for(let x=M,T=S;x<T;x+=3){const E=o.getX(x),A=o.getX(x+1),C=o.getX(x+2);r=ua(this,p,t,i,l,h,u,E,A,C),r&&(r.faceIndex=Math.floor(x/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{const m=Math.max(0,d.start),_=Math.min(o.count,d.start+d.count);for(let g=m,p=_;g<p;g+=3){const M=o.getX(g),S=o.getX(g+1),x=o.getX(g+2);r=ua(this,a,t,i,l,h,u,M,S,x),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}else if(c!==void 0)if(Array.isArray(a))for(let m=0,_=f.length;m<_;m++){const g=f[m],p=a[g.materialIndex],M=Math.max(g.start,d.start),S=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let x=M,T=S;x<T;x+=3){const E=x,A=x+1,C=x+2;r=ua(this,p,t,i,l,h,u,E,A,C),r&&(r.faceIndex=Math.floor(x/3),r.face.materialIndex=g.materialIndex,e.push(r))}}else{const m=Math.max(0,d.start),_=Math.min(c.count,d.start+d.count);for(let g=m,p=_;g<p;g+=3){const M=g,S=g+1,x=g+2;r=ua(this,a,t,i,l,h,u,M,S,x),r&&(r.faceIndex=Math.floor(g/3),e.push(r))}}}}function Hp(n,t,e,i,r,s,a,o){let c;if(t.side===Qe?c=i.intersectTriangle(a,s,r,!0,o):c=i.intersectTriangle(r,s,a,t.side===Ri,o),c===null)return null;ha.copy(o),ha.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(ha);return l<e.near||l>e.far?null:{distance:l,point:ha.clone(),object:n}}function ua(n,t,e,i,r,s,a,o,c,l){n.getVertexPosition(o,aa),n.getVertexPosition(c,oa),n.getVertexPosition(l,ca);const h=Hp(n,t,e,i,aa,oa,ca,Eh);if(h){const u=new F;Cn.getBarycoord(Eh,aa,oa,ca,u),r&&(h.uv=Cn.getInterpolatedAttribute(r,o,c,l,u,new Ht)),s&&(h.uv1=Cn.getInterpolatedAttribute(s,o,c,l,u,new Ht)),a&&(h.normal=Cn.getInterpolatedAttribute(a,o,c,l,u,new F),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const f={a:o,b:c,c:l,normal:new F,materialIndex:0};Cn.getNormal(aa,oa,ca,f.normal),h.face=f,h.barycoord=u}return h}class un extends De{constructor(t=1,e=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const c=[],l=[],h=[],u=[];let f=0,d=0;m("z","y","x",-1,-1,i,e,t,a,s,0),m("z","y","x",1,-1,i,e,-t,a,s,1),m("x","z","y",1,1,t,i,e,r,a,2),m("x","z","y",1,-1,t,i,-e,r,a,3),m("x","y","z",1,-1,t,e,i,r,s,4),m("x","y","z",-1,-1,t,e,-i,r,s,5),this.setIndex(c),this.setAttribute("position",new Me(l,3)),this.setAttribute("normal",new Me(h,3)),this.setAttribute("uv",new Me(u,2));function m(_,g,p,M,S,x,T,E,A,C,v){const y=x/A,R=T/C,I=x/2,N=T/2,j=E/2,q=A+1,k=C+1;let $=0,G=0;const rt=new F;for(let lt=0;lt<k;lt++){const Mt=lt*R-N;for(let Ut=0;Ut<q;Ut++){const le=Ut*y-I;rt[_]=le*M,rt[g]=Mt*S,rt[p]=j,l.push(rt.x,rt.y,rt.z),rt[_]=0,rt[g]=0,rt[p]=E>0?1:-1,h.push(rt.x,rt.y,rt.z),u.push(Ut/A),u.push(1-lt/C),$+=1}}for(let lt=0;lt<C;lt++)for(let Mt=0;Mt<A;Mt++){const Ut=f+Mt+q*lt,le=f+Mt+q*(lt+1),K=f+(Mt+1)+q*(lt+1),it=f+(Mt+1)+q*lt;c.push(Ut,le,it),c.push(le,K,it),G+=6}o.addGroup(d,G,v),d+=G,f+=$}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new un(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function jr(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const r=n[e][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=r.clone():Array.isArray(r)?t[e][i]=r.slice():t[e][i]=r}}return t}function Xe(n){const t={};for(let e=0;e<n.length;e++){const i=jr(n[e]);for(const r in i)t[r]=i[r]}return t}function Vp(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function Qu(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Kt.workingColorSpace}const Gp={clone:jr,merge:Xe};var Wp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Xp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ci extends Di{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Wp,this.fragmentShader=Xp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=jr(t.uniforms),this.uniformsGroups=Vp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?e.uniforms[r]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[r]={type:"m4",value:a.toArray()}:e.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class tf extends be{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new re,this.projectionMatrix=new re,this.projectionMatrixInverse=new re,this.coordinateSystem=Qn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const gi=new F,wh=new Ht,Th=new Ht;class An extends tf{constructor(t=50,e=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=Cs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(vs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Cs*2*Math.atan(Math.tan(vs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(gi.x,gi.y).multiplyScalar(-t/gi.z),gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(gi.x,gi.y).multiplyScalar(-t/gi.z)}getViewSize(t,e){return this.getViewBounds(t,wh,Th),e.subVectors(Th,wh)}setViewOffset(t,e,i,r,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(vs*.5*this.fov)/this.zoom,i=2*e,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;s+=a.offsetX*r/c,e-=a.offsetY*i/l,r*=a.width/c,i*=a.height/l}const o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Er=-90,wr=1;class qp extends be{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new An(Er,wr,t,e);r.layers=this.layers,this.add(r);const s=new An(Er,wr,t,e);s.layers=this.layers,this.add(s);const a=new An(Er,wr,t,e);a.layers=this.layers,this.add(a);const o=new An(Er,wr,t,e);o.layers=this.layers,this.add(o);const c=new An(Er,wr,t,e);c.layers=this.layers,this.add(c);const l=new An(Er,wr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,r,s,a,o,c]=e;for(const l of e)this.remove(l);if(t===Qn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===ka)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,c,l,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,r),t.render(e,s),t.setRenderTarget(i,1,r),t.render(e,a),t.setRenderTarget(i,2,r),t.render(e,o),t.setRenderTarget(i,3,r),t.render(e,c),t.setRenderTarget(i,4,r),t.render(e,l),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,r),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}}class ef extends je{constructor(t,e,i,r,s,a,o,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:Vr,super(t,e,i,r,s,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class jp extends Qi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},r=[i,i,i,i,i,i];this.texture=new ef(r,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Bn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new un(5,5,5),s=new Ci({name:"CubemapFromEquirect",uniforms:jr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Qe,blending:bi});s.uniforms.tEquirect.value=e;const a=new oe(r,s),o=e.minFilter;return e.minFilter===$i&&(e.minFilter=Bn),new qp(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,i,r){const s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,r);t.setRenderTarget(s)}}const ko=new F,Yp=new F,$p=new Ot;class _i{constructor(t=new F(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,r){return this.normal.set(t,e,i),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const r=ko.subVectors(i,e).cross(Yp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(ko),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(i,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||$p.getNormalMatrix(t),r=this.coplanarPoint(ko).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Bi=new ar,fa=new F;class Sl{constructor(t=new _i,e=new _i,i=new _i,r=new _i,s=new _i,a=new _i){this.planes=[t,e,i,r,s,a]}set(t,e,i,r,s,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Qn){const i=this.planes,r=t.elements,s=r[0],a=r[1],o=r[2],c=r[3],l=r[4],h=r[5],u=r[6],f=r[7],d=r[8],m=r[9],_=r[10],g=r[11],p=r[12],M=r[13],S=r[14],x=r[15];if(i[0].setComponents(c-s,f-l,g-d,x-p).normalize(),i[1].setComponents(c+s,f+l,g+d,x+p).normalize(),i[2].setComponents(c+a,f+h,g+m,x+M).normalize(),i[3].setComponents(c-a,f-h,g-m,x-M).normalize(),i[4].setComponents(c-o,f-u,g-_,x-S).normalize(),e===Qn)i[5].setComponents(c+o,f+u,g+_,x+S).normalize();else if(e===ka)i[5].setComponents(o,u,_,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Bi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Bi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Bi)}intersectsSprite(t){return Bi.center.set(0,0,0),Bi.radius=.7071067811865476,Bi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Bi)}intersectsSphere(t){const e=this.planes,i=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const r=e[i];if(fa.x=r.normal.x>0?t.max.x:t.min.x,fa.y=r.normal.y>0?t.max.y:t.min.y,fa.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(fa)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function nf(){let n=null,t=!1,e=null,i=null;function r(s,a){e(s,a),i=n.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(r),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){n=s}}}function Zp(n){const t=new WeakMap;function e(o,c){const l=o.array,h=o.usage,u=l.byteLength,f=n.createBuffer();n.bindBuffer(c,f),n.bufferData(c,l,h),o.onUploadCallback();let d;if(l instanceof Float32Array)d=n.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?d=n.HALF_FLOAT:d=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=n.SHORT;else if(l instanceof Uint32Array)d=n.UNSIGNED_INT;else if(l instanceof Int32Array)d=n.INT;else if(l instanceof Int8Array)d=n.BYTE;else if(l instanceof Uint8Array)d=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,c,l){const h=c.array,u=c.updateRanges;if(n.bindBuffer(l,o),u.length===0)n.bufferSubData(l,0,h);else{u.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<u.length;d++){const m=u[f],_=u[d];_.start<=m.start+m.count+1?m.count=Math.max(m.count,_.start+_.count-m.start):(++f,u[f]=_)}u.length=f+1;for(let d=0,m=u.length;d<m;d++){const _=u[d];n.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=t.get(o);c&&(n.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,c),l.version=o.version}}return{get:r,remove:s,update:a}}class or extends De{constructor(t=1,e=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:r};const s=t/2,a=e/2,o=Math.floor(i),c=Math.floor(r),l=o+1,h=c+1,u=t/o,f=e/c,d=[],m=[],_=[],g=[];for(let p=0;p<h;p++){const M=p*f-a;for(let S=0;S<l;S++){const x=S*u-s;m.push(x,-M,0),_.push(0,0,1),g.push(S/o),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let M=0;M<o;M++){const S=M+l*p,x=M+l*(p+1),T=M+1+l*(p+1),E=M+1+l*p;d.push(S,x,E),d.push(x,T,E)}this.setIndex(d),this.setAttribute("position",new Me(m,3)),this.setAttribute("normal",new Me(_,3)),this.setAttribute("uv",new Me(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new or(t.width,t.height,t.widthSegments,t.heightSegments)}}var Kp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Jp=`#ifdef USE_ALPHAHASH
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
#endif`,Qp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,tm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,em=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,nm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,im=`#ifdef USE_AOMAP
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
#endif`,rm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,sm=`#ifdef USE_BATCHING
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
#endif`,am=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,om=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,cm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,lm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,hm=`#ifdef USE_IRIDESCENCE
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
#endif`,um=`#ifdef USE_BUMPMAP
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
#endif`,fm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,dm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,pm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,mm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,gm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,_m=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,xm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,vm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Mm=`#define PI 3.141592653589793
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
} // validated`,ym=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Sm=`vec3 transformedNormal = objectNormal;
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
#endif`,bm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Em=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,wm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Tm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Am="gl_FragColor = linearToOutputTexel( gl_FragColor );",Rm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Cm=`#ifdef USE_ENVMAP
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
#endif`,Pm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Lm=`#ifdef USE_ENVMAP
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
#endif`,Dm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Im=`#ifdef USE_ENVMAP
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
#endif`,Um=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Nm=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Fm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,zm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Om=`#ifdef USE_GRADIENTMAP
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
}`,Bm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,km=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Hm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Vm=`uniform bool receiveShadow;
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
#endif`,Gm=`#ifdef USE_ENVMAP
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
#endif`,Wm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,qm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ym=`PhysicalMaterial material;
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
#endif`,$m=`struct PhysicalMaterial {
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
}`,Zm=`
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
#endif`,Km=`#if defined( RE_IndirectDiffuse )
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
#endif`,Jm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Qm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,t0=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e0=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,n0=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,i0=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,r0=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,s0=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,a0=`#if defined( USE_POINTS_UV )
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
#endif`,o0=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,c0=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,l0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,h0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,u0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,f0=`#ifdef USE_MORPHTARGETS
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
#endif`,d0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,p0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,m0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,g0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,x0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,v0=`#ifdef USE_NORMALMAP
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
#endif`,M0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,y0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,S0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,b0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,E0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,w0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,T0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,A0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,R0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,C0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,P0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,L0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,D0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,I0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,U0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,N0=`float getShadowMask() {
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
}`,F0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,z0=`#ifdef USE_SKINNING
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
#endif`,O0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,B0=`#ifdef USE_SKINNING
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
#endif`,k0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,H0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,V0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,G0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,W0=`#ifdef USE_TRANSMISSION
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
#endif`,X0=`#ifdef USE_TRANSMISSION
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
#endif`,q0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,j0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Y0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Z0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,K0=`uniform sampler2D t2D;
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
}`,J0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Q0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,tg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,eg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ng=`#include <common>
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
}`,ig=`#if DEPTH_PACKING == 3200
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
}`,rg=`#define DISTANCE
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
}`,sg=`#define DISTANCE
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
}`,ag=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,og=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cg=`uniform float scale;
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
}`,lg=`uniform vec3 diffuse;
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
}`,hg=`#include <common>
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
}`,ug=`uniform vec3 diffuse;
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
}`,fg=`#define LAMBERT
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
}`,dg=`#define LAMBERT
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
}`,pg=`#define MATCAP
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
}`,mg=`#define MATCAP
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
}`,gg=`#define NORMAL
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
}`,_g=`#define NORMAL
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
}`,xg=`#define PHONG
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
}`,vg=`#define PHONG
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
}`,Mg=`#define STANDARD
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
}`,yg=`#define STANDARD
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
}`,Sg=`#define TOON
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
}`,bg=`#define TOON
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
}`,Eg=`uniform float size;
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
}`,wg=`uniform vec3 diffuse;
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
}`,Tg=`#include <common>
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
}`,Ag=`uniform vec3 color;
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
}`,Rg=`uniform float rotation;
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
}`,Cg=`uniform vec3 diffuse;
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
}`,kt={alphahash_fragment:Kp,alphahash_pars_fragment:Jp,alphamap_fragment:Qp,alphamap_pars_fragment:tm,alphatest_fragment:em,alphatest_pars_fragment:nm,aomap_fragment:im,aomap_pars_fragment:rm,batching_pars_vertex:sm,batching_vertex:am,begin_vertex:om,beginnormal_vertex:cm,bsdfs:lm,iridescence_fragment:hm,bumpmap_pars_fragment:um,clipping_planes_fragment:fm,clipping_planes_pars_fragment:dm,clipping_planes_pars_vertex:pm,clipping_planes_vertex:mm,color_fragment:gm,color_pars_fragment:_m,color_pars_vertex:xm,color_vertex:vm,common:Mm,cube_uv_reflection_fragment:ym,defaultnormal_vertex:Sm,displacementmap_pars_vertex:bm,displacementmap_vertex:Em,emissivemap_fragment:wm,emissivemap_pars_fragment:Tm,colorspace_fragment:Am,colorspace_pars_fragment:Rm,envmap_fragment:Cm,envmap_common_pars_fragment:Pm,envmap_pars_fragment:Lm,envmap_pars_vertex:Dm,envmap_physical_pars_fragment:Gm,envmap_vertex:Im,fog_vertex:Um,fog_pars_vertex:Nm,fog_fragment:Fm,fog_pars_fragment:zm,gradientmap_pars_fragment:Om,lightmap_pars_fragment:Bm,lights_lambert_fragment:km,lights_lambert_pars_fragment:Hm,lights_pars_begin:Vm,lights_toon_fragment:Wm,lights_toon_pars_fragment:Xm,lights_phong_fragment:qm,lights_phong_pars_fragment:jm,lights_physical_fragment:Ym,lights_physical_pars_fragment:$m,lights_fragment_begin:Zm,lights_fragment_maps:Km,lights_fragment_end:Jm,logdepthbuf_fragment:Qm,logdepthbuf_pars_fragment:t0,logdepthbuf_pars_vertex:e0,logdepthbuf_vertex:n0,map_fragment:i0,map_pars_fragment:r0,map_particle_fragment:s0,map_particle_pars_fragment:a0,metalnessmap_fragment:o0,metalnessmap_pars_fragment:c0,morphinstance_vertex:l0,morphcolor_vertex:h0,morphnormal_vertex:u0,morphtarget_pars_vertex:f0,morphtarget_vertex:d0,normal_fragment_begin:p0,normal_fragment_maps:m0,normal_pars_fragment:g0,normal_pars_vertex:_0,normal_vertex:x0,normalmap_pars_fragment:v0,clearcoat_normal_fragment_begin:M0,clearcoat_normal_fragment_maps:y0,clearcoat_pars_fragment:S0,iridescence_pars_fragment:b0,opaque_fragment:E0,packing:w0,premultiplied_alpha_fragment:T0,project_vertex:A0,dithering_fragment:R0,dithering_pars_fragment:C0,roughnessmap_fragment:P0,roughnessmap_pars_fragment:L0,shadowmap_pars_fragment:D0,shadowmap_pars_vertex:I0,shadowmap_vertex:U0,shadowmask_pars_fragment:N0,skinbase_vertex:F0,skinning_pars_vertex:z0,skinning_vertex:O0,skinnormal_vertex:B0,specularmap_fragment:k0,specularmap_pars_fragment:H0,tonemapping_fragment:V0,tonemapping_pars_fragment:G0,transmission_fragment:W0,transmission_pars_fragment:X0,uv_pars_fragment:q0,uv_pars_vertex:j0,uv_vertex:Y0,worldpos_vertex:$0,background_vert:Z0,background_frag:K0,backgroundCube_vert:J0,backgroundCube_frag:Q0,cube_vert:tg,cube_frag:eg,depth_vert:ng,depth_frag:ig,distanceRGBA_vert:rg,distanceRGBA_frag:sg,equirect_vert:ag,equirect_frag:og,linedashed_vert:cg,linedashed_frag:lg,meshbasic_vert:hg,meshbasic_frag:ug,meshlambert_vert:fg,meshlambert_frag:dg,meshmatcap_vert:pg,meshmatcap_frag:mg,meshnormal_vert:gg,meshnormal_frag:_g,meshphong_vert:xg,meshphong_frag:vg,meshphysical_vert:Mg,meshphysical_frag:yg,meshtoon_vert:Sg,meshtoon_frag:bg,points_vert:Eg,points_frag:wg,shadow_vert:Tg,shadow_frag:Ag,sprite_vert:Rg,sprite_frag:Cg},st={common:{diffuse:{value:new Dt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ot}},envmap:{envMap:{value:null},envMapRotation:{value:new Ot},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ot}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ot}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ot},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ot},normalScale:{value:new Ht(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ot},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ot}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ot}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ot}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Dt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Dt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0},uvTransform:{value:new Ot}},sprite:{diffuse:{value:new Dt(16777215)},opacity:{value:1},center:{value:new Ht(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}}},zn={basic:{uniforms:Xe([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:kt.meshbasic_vert,fragmentShader:kt.meshbasic_frag},lambert:{uniforms:Xe([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Dt(0)}}]),vertexShader:kt.meshlambert_vert,fragmentShader:kt.meshlambert_frag},phong:{uniforms:Xe([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Dt(0)},specular:{value:new Dt(1118481)},shininess:{value:30}}]),vertexShader:kt.meshphong_vert,fragmentShader:kt.meshphong_frag},standard:{uniforms:Xe([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new Dt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag},toon:{uniforms:Xe([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new Dt(0)}}]),vertexShader:kt.meshtoon_vert,fragmentShader:kt.meshtoon_frag},matcap:{uniforms:Xe([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:kt.meshmatcap_vert,fragmentShader:kt.meshmatcap_frag},points:{uniforms:Xe([st.points,st.fog]),vertexShader:kt.points_vert,fragmentShader:kt.points_frag},dashed:{uniforms:Xe([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:kt.linedashed_vert,fragmentShader:kt.linedashed_frag},depth:{uniforms:Xe([st.common,st.displacementmap]),vertexShader:kt.depth_vert,fragmentShader:kt.depth_frag},normal:{uniforms:Xe([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:kt.meshnormal_vert,fragmentShader:kt.meshnormal_frag},sprite:{uniforms:Xe([st.sprite,st.fog]),vertexShader:kt.sprite_vert,fragmentShader:kt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ot},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:kt.background_vert,fragmentShader:kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ot}},vertexShader:kt.backgroundCube_vert,fragmentShader:kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:kt.cube_vert,fragmentShader:kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:kt.equirect_vert,fragmentShader:kt.equirect_frag},distanceRGBA:{uniforms:Xe([st.common,st.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:kt.distanceRGBA_vert,fragmentShader:kt.distanceRGBA_frag},shadow:{uniforms:Xe([st.lights,st.fog,{color:{value:new Dt(0)},opacity:{value:1}}]),vertexShader:kt.shadow_vert,fragmentShader:kt.shadow_frag}};zn.physical={uniforms:Xe([zn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ot},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ot},clearcoatNormalScale:{value:new Ht(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ot},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ot},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ot},sheen:{value:0},sheenColor:{value:new Dt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ot},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ot},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ot},transmissionSamplerSize:{value:new Ht},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ot},attenuationDistance:{value:0},attenuationColor:{value:new Dt(0)},specularColor:{value:new Dt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ot},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ot},anisotropyVector:{value:new Ht},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ot}}]),vertexShader:kt.meshphysical_vert,fragmentShader:kt.meshphysical_frag};const da={r:0,b:0,g:0},ki=new Nn,Pg=new re;function Lg(n,t,e,i,r,s,a){const o=new Dt(0);let c=s===!0?0:1,l,h,u=null,f=0,d=null;function m(M){let S=M.isScene===!0?M.background:null;return S&&S.isTexture&&(S=(M.backgroundBlurriness>0?e:t).get(S)),S}function _(M){let S=!1;const x=m(M);x===null?p(o,c):x&&x.isColor&&(p(x,1),S=!0);const T=n.xr.getEnvironmentBlendMode();T==="additive"?i.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||S)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(M,S){const x=m(S);x&&(x.isCubeTexture||x.mapping===so)?(h===void 0&&(h=new oe(new un(1,1,1),new Ci({name:"BackgroundCubeMaterial",uniforms:jr(zn.backgroundCube.uniforms),vertexShader:zn.backgroundCube.vertexShader,fragmentShader:zn.backgroundCube.fragmentShader,side:Qe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,E,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),ki.copy(S.backgroundRotation),ki.x*=-1,ki.y*=-1,ki.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(ki.y*=-1,ki.z*=-1),h.material.uniforms.envMap.value=x,h.material.uniforms.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Pg.makeRotationFromEuler(ki)),h.material.toneMapped=Kt.getTransfer(x.colorSpace)!==ce,(u!==x||f!==x.version||d!==n.toneMapping)&&(h.material.needsUpdate=!0,u=x,f=x.version,d=n.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new oe(new or(2,2),new Ci({name:"BackgroundMaterial",uniforms:jr(zn.background.uniforms),vertexShader:zn.background.vertexShader,fragmentShader:zn.background.fragmentShader,side:Ri,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=Kt.getTransfer(x.colorSpace)!==ce,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(u!==x||f!==x.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,u=x,f=x.version,d=n.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function p(M,S){M.getRGB(da,Qu(n)),i.buffers.color.setClear(da.r,da.g,da.b,S,a)}return{getClearColor:function(){return o},setClearColor:function(M,S=1){o.set(M),c=S,p(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(M){c=M,p(o,c)},render:_,addToRenderList:g}}function Dg(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=f(null);let s=r,a=!1;function o(y,R,I,N,j){let q=!1;const k=u(N,I,R);s!==k&&(s=k,l(s.object)),q=d(y,N,I,j),q&&m(y,N,I,j),j!==null&&t.update(j,n.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,x(y,R,I,N),j!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(j).buffer))}function c(){return n.createVertexArray()}function l(y){return n.bindVertexArray(y)}function h(y){return n.deleteVertexArray(y)}function u(y,R,I){const N=I.wireframe===!0;let j=i[y.id];j===void 0&&(j={},i[y.id]=j);let q=j[R.id];q===void 0&&(q={},j[R.id]=q);let k=q[N];return k===void 0&&(k=f(c()),q[N]=k),k}function f(y){const R=[],I=[],N=[];for(let j=0;j<e;j++)R[j]=0,I[j]=0,N[j]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:I,attributeDivisors:N,object:y,attributes:{},index:null}}function d(y,R,I,N){const j=s.attributes,q=R.attributes;let k=0;const $=I.getAttributes();for(const G in $)if($[G].location>=0){const lt=j[G];let Mt=q[G];if(Mt===void 0&&(G==="instanceMatrix"&&y.instanceMatrix&&(Mt=y.instanceMatrix),G==="instanceColor"&&y.instanceColor&&(Mt=y.instanceColor)),lt===void 0||lt.attribute!==Mt||Mt&&lt.data!==Mt.data)return!0;k++}return s.attributesNum!==k||s.index!==N}function m(y,R,I,N){const j={},q=R.attributes;let k=0;const $=I.getAttributes();for(const G in $)if($[G].location>=0){let lt=q[G];lt===void 0&&(G==="instanceMatrix"&&y.instanceMatrix&&(lt=y.instanceMatrix),G==="instanceColor"&&y.instanceColor&&(lt=y.instanceColor));const Mt={};Mt.attribute=lt,lt&&lt.data&&(Mt.data=lt.data),j[G]=Mt,k++}s.attributes=j,s.attributesNum=k,s.index=N}function _(){const y=s.newAttributes;for(let R=0,I=y.length;R<I;R++)y[R]=0}function g(y){p(y,0)}function p(y,R){const I=s.newAttributes,N=s.enabledAttributes,j=s.attributeDivisors;I[y]=1,N[y]===0&&(n.enableVertexAttribArray(y),N[y]=1),j[y]!==R&&(n.vertexAttribDivisor(y,R),j[y]=R)}function M(){const y=s.newAttributes,R=s.enabledAttributes;for(let I=0,N=R.length;I<N;I++)R[I]!==y[I]&&(n.disableVertexAttribArray(I),R[I]=0)}function S(y,R,I,N,j,q,k){k===!0?n.vertexAttribIPointer(y,R,I,j,q):n.vertexAttribPointer(y,R,I,N,j,q)}function x(y,R,I,N){_();const j=N.attributes,q=I.getAttributes(),k=R.defaultAttributeValues;for(const $ in q){const G=q[$];if(G.location>=0){let rt=j[$];if(rt===void 0&&($==="instanceMatrix"&&y.instanceMatrix&&(rt=y.instanceMatrix),$==="instanceColor"&&y.instanceColor&&(rt=y.instanceColor)),rt!==void 0){const lt=rt.normalized,Mt=rt.itemSize,Ut=t.get(rt);if(Ut===void 0)continue;const le=Ut.buffer,K=Ut.type,it=Ut.bytesPerElement,yt=K===n.INT||K===n.UNSIGNED_INT||rt.gpuType===ul;if(rt.isInterleavedBufferAttribute){const ot=rt.data,Ct=ot.stride,Nt=rt.offset;if(ot.isInstancedInterleavedBuffer){for(let Vt=0;Vt<G.locationSize;Vt++)p(G.location+Vt,ot.meshPerAttribute);y.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let Vt=0;Vt<G.locationSize;Vt++)g(G.location+Vt);n.bindBuffer(n.ARRAY_BUFFER,le);for(let Vt=0;Vt<G.locationSize;Vt++)S(G.location+Vt,Mt/G.locationSize,K,lt,Ct*it,(Nt+Mt/G.locationSize*Vt)*it,yt)}else{if(rt.isInstancedBufferAttribute){for(let ot=0;ot<G.locationSize;ot++)p(G.location+ot,rt.meshPerAttribute);y.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let ot=0;ot<G.locationSize;ot++)g(G.location+ot);n.bindBuffer(n.ARRAY_BUFFER,le);for(let ot=0;ot<G.locationSize;ot++)S(G.location+ot,Mt/G.locationSize,K,lt,Mt*it,Mt/G.locationSize*ot*it,yt)}}else if(k!==void 0){const lt=k[$];if(lt!==void 0)switch(lt.length){case 2:n.vertexAttrib2fv(G.location,lt);break;case 3:n.vertexAttrib3fv(G.location,lt);break;case 4:n.vertexAttrib4fv(G.location,lt);break;default:n.vertexAttrib1fv(G.location,lt)}}}}M()}function T(){C();for(const y in i){const R=i[y];for(const I in R){const N=R[I];for(const j in N)h(N[j].object),delete N[j];delete R[I]}delete i[y]}}function E(y){if(i[y.id]===void 0)return;const R=i[y.id];for(const I in R){const N=R[I];for(const j in N)h(N[j].object),delete N[j];delete R[I]}delete i[y.id]}function A(y){for(const R in i){const I=i[R];if(I[y.id]===void 0)continue;const N=I[y.id];for(const j in N)h(N[j].object),delete N[j];delete I[y.id]}}function C(){v(),a=!0,s!==r&&(s=r,l(s.object))}function v(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:C,resetDefaultState:v,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:g,disableUnusedAttributes:M}}function Ig(n,t,e){let i;function r(l){i=l}function s(l,h){n.drawArrays(i,l,h),e.update(h,i,1)}function a(l,h,u){u!==0&&(n.drawArraysInstanced(i,l,h,u),e.update(h,i,u))}function o(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,h,0,u);let d=0;for(let m=0;m<u;m++)d+=h[m];e.update(d,i,1)}function c(l,h,u,f){if(u===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<l.length;m++)a(l[m],h[m],f[m]);else{d.multiDrawArraysInstancedWEBGL(i,l,0,h,0,f,0,u);let m=0;for(let _=0;_<u;_++)m+=h[_]*f[_];e.update(m,i,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function Ug(n,t,e,i){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");r=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(A){return!(A!==Dn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(A){const C=A===Bs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==oi&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==kn&&!C)}function c(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),M=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),S=n.getParameter(n.MAX_VARYING_VECTORS),x=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),T=m>0,E=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:M,maxVaryings:S,maxFragmentUniforms:x,vertexTextures:T,maxSamples:E}}function Ng(n){const t=this;let e=null,i=0,r=!1,s=!1;const a=new _i,o=new Ot,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const d=u.length!==0||f||i!==0||r;return r=f,i=u.length,d},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){const m=u.clippingPlanes,_=u.clipIntersection,g=u.clipShadows,p=n.get(u);if(!r||m===null||m.length===0||s&&!g)s?h(null):l();else{const M=s?0:i,S=M*4;let x=p.clippingState||null;c.value=x,x=h(m,f,S,d);for(let T=0;T!==S;++T)x[T]=e[T];p.clippingState=x,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,f,d,m){const _=u!==null?u.length:0;let g=null;if(_!==0){if(g=c.value,m!==!0||g===null){const p=d+_*4,M=f.matrixWorldInverse;o.getNormalMatrix(M),(g===null||g.length<p)&&(g=new Float32Array(p));for(let S=0,x=d;S!==_;++S,x+=4)a.copy(u[S]).applyMatrix4(M,o),a.normal.toArray(g,x),g[x+3]=a.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function Fg(n){let t=new WeakMap;function e(a,o){return o===fc?a.mapping=Vr:o===dc&&(a.mapping=Gr),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===fc||o===dc)if(t.has(a)){const c=t.get(a).texture;return e(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const l=new jp(c.height);return l.fromEquirectangularTexture(n,a),t.set(a,l),a.addEventListener("dispose",r),e(l.texture,a.mapping)}else return null}}return a}function r(a){const o=a.target;o.removeEventListener("dispose",r);const c=t.get(o);c!==void 0&&(t.delete(o),c.dispose())}function s(){t=new WeakMap}return{get:i,dispose:s}}class bl extends tf{constructor(t=-1,e=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-t,a=i+t,o=r+e,c=r-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Lr=4,Ah=[.125,.215,.35,.446,.526,.582],Xi=20,Ho=new bl,Rh=new Dt;let Vo=null,Go=0,Wo=0,Xo=!1;const Gi=(1+Math.sqrt(5))/2,Tr=1/Gi,Ch=[new F(-Gi,Tr,0),new F(Gi,Tr,0),new F(-Tr,0,Gi),new F(Tr,0,Gi),new F(0,Gi,-Tr),new F(0,Gi,Tr),new F(-1,1,-1),new F(1,1,-1),new F(-1,1,1),new F(1,1,1)];class Ph{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,r=100){Vo=this._renderer.getRenderTarget(),Go=this._renderer.getActiveCubeFace(),Wo=this._renderer.getActiveMipmapLevel(),Xo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(t,i,r,s),e>0&&this._blur(s,0,0,e),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ih(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Dh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Vo,Go,Wo),this._renderer.xr.enabled=Xo,t.scissorTest=!1,pa(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Vr||t.mapping===Gr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Vo=this._renderer.getRenderTarget(),Go=this._renderer.getActiveCubeFace(),Wo=this._renderer.getActiveMipmapLevel(),Xo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Bn,minFilter:Bn,generateMipmaps:!1,type:Bs,format:Dn,colorSpace:Kr,depthBuffer:!1},r=Lh(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Lh(t,e,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=zg(s)),this._blurMaterial=Og(s,t,e)}return r}_compileMaterial(t){const e=new oe(this._lodPlanes[0],t);this._renderer.compile(e,Ho)}_sceneToCubeUV(t,e,i,r){const o=new An(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Rh),h.toneMapping=Ei,h.autoClear=!1;const d=new hn({name:"PMREM.Background",side:Qe,depthWrite:!1,depthTest:!1}),m=new oe(new un,d);let _=!1;const g=t.background;g?g.isColor&&(d.color.copy(g),t.background=null,_=!0):(d.color.copy(Rh),_=!0);for(let p=0;p<6;p++){const M=p%3;M===0?(o.up.set(0,c[p],0),o.lookAt(l[p],0,0)):M===1?(o.up.set(0,0,c[p]),o.lookAt(0,l[p],0)):(o.up.set(0,c[p],0),o.lookAt(0,0,l[p]));const S=this._cubeSize;pa(r,M*S,p>2?S:0,S,S),h.setRenderTarget(r),_&&h.render(m,o),h.render(t,o)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){const i=this._renderer,r=t.mapping===Vr||t.mapping===Gr;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ih()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Dh());const s=r?this._cubemapMaterial:this._equirectMaterial,a=new oe(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=t;const c=this._cubeSize;pa(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(a,Ho)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Ch[(r-s-1)%Ch.length];this._blur(t,s-1,s,a,o)}e.autoClear=i}_blur(t,e,i,r,s){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,r,"latitudinal",s),this._halfBlur(a,t,i,i,r,"longitudinal",s)}_halfBlur(t,e,i,r,s,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new oe(this._lodPlanes[r],l),f=l.uniforms,d=this._sizeLods[i]-1,m=isFinite(s)?Math.PI/(2*d):2*Math.PI/(2*Xi-1),_=s/m,g=isFinite(s)?1+Math.floor(h*_):Xi;g>Xi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${Xi}`);const p=[];let M=0;for(let A=0;A<Xi;++A){const C=A/_,v=Math.exp(-C*C/2);p.push(v),A===0?M+=v:A<g&&(M+=2*v)}for(let A=0;A<p.length;A++)p[A]=p[A]/M;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=p,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);const{_lodMax:S}=this;f.dTheta.value=m,f.mipInt.value=S-i;const x=this._sizeLods[r],T=3*x*(r>S-Lr?r-S+Lr:0),E=4*(this._cubeSize-x);pa(e,T,E,3*x,2*x),c.setRenderTarget(e),c.render(u,Ho)}}function zg(n){const t=[],e=[],i=[];let r=n;const s=n-Lr+1+Ah.length;for(let a=0;a<s;a++){const o=Math.pow(2,r);e.push(o);let c=1/o;a>n-Lr?c=Ah[a-n+Lr-1]:a===0&&(c=0),i.push(c);const l=1/(o-2),h=-l,u=1+l,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,m=6,_=3,g=2,p=1,M=new Float32Array(_*m*d),S=new Float32Array(g*m*d),x=new Float32Array(p*m*d);for(let E=0;E<d;E++){const A=E%3*2/3-1,C=E>2?0:-1,v=[A,C,0,A+2/3,C,0,A+2/3,C+1,0,A,C,0,A+2/3,C+1,0,A,C+1,0];M.set(v,_*m*E),S.set(f,g*m*E);const y=[E,E,E,E,E,E];x.set(y,p*m*E)}const T=new De;T.setAttribute("position",new xn(M,_)),T.setAttribute("uv",new xn(S,g)),T.setAttribute("faceIndex",new xn(x,p)),t.push(T),r>Lr&&r--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Lh(n,t,e){const i=new Qi(n,t,e);return i.texture.mapping=so,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function pa(n,t,e,i,r){n.viewport.set(t,e,i,r),n.scissor.set(t,e,i,r)}function Og(n,t,e){const i=new Float32Array(Xi),r=new F(0,1,0);return new Ci({name:"SphericalGaussianBlur",defines:{n:Xi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:El(),fragmentShader:`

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
		`,blending:bi,depthTest:!1,depthWrite:!1})}function Dh(){return new Ci({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:El(),fragmentShader:`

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
		`,blending:bi,depthTest:!1,depthWrite:!1})}function Ih(){return new Ci({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:El(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:bi,depthTest:!1,depthWrite:!1})}function El(){return`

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
	`}function Bg(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){const c=o.mapping,l=c===fc||c===dc,h=c===Vr||c===Gr;if(l||h){let u=t.get(o);const f=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==f)return e===null&&(e=new Ph(n)),u=l?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const d=o.image;return l&&d&&d.height>0||h&&d&&r(d)?(e===null&&(e=new Ph(n)),u=l?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",s),u.texture):null}}}return o}function r(o){let c=0;const l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function s(o){const c=o.target;c.removeEventListener("dispose",s);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function kg(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return t[i]=r,r}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const r=e(i);return r===null&&ps("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function Hg(n,t,e,i){const r={},s=new WeakMap;function a(u){const f=u.target;f.index!==null&&t.remove(f.index);for(const m in f.attributes)t.remove(f.attributes[m]);for(const m in f.morphAttributes){const _=f.morphAttributes[m];for(let g=0,p=_.length;g<p;g++)t.remove(_[g])}f.removeEventListener("dispose",a),delete r[f.id];const d=s.get(f);d&&(t.remove(d),s.delete(f)),i.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(u,f){return r[f.id]===!0||(f.addEventListener("dispose",a),r[f.id]=!0,e.memory.geometries++),f}function c(u){const f=u.attributes;for(const m in f)t.update(f[m],n.ARRAY_BUFFER);const d=u.morphAttributes;for(const m in d){const _=d[m];for(let g=0,p=_.length;g<p;g++)t.update(_[g],n.ARRAY_BUFFER)}}function l(u){const f=[],d=u.index,m=u.attributes.position;let _=0;if(d!==null){const M=d.array;_=d.version;for(let S=0,x=M.length;S<x;S+=3){const T=M[S+0],E=M[S+1],A=M[S+2];f.push(T,E,E,A,A,T)}}else if(m!==void 0){const M=m.array;_=m.version;for(let S=0,x=M.length/3-1;S<x;S+=3){const T=S+0,E=S+1,A=S+2;f.push(T,E,E,A,A,T)}}else return;const g=new(Yu(f)?Ju:yl)(f,1);g.version=_;const p=s.get(u);p&&t.remove(p),s.set(u,g)}function h(u){const f=s.get(u);if(f){const d=u.index;d!==null&&f.version<d.version&&l(u)}else l(u);return s.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function Vg(n,t,e){let i;function r(f){i=f}let s,a;function o(f){s=f.type,a=f.bytesPerElement}function c(f,d){n.drawElements(i,d,s,f*a),e.update(d,i,1)}function l(f,d,m){m!==0&&(n.drawElementsInstanced(i,d,s,f*a,m),e.update(d,i,m))}function h(f,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,s,f,0,m);let g=0;for(let p=0;p<m;p++)g+=d[p];e.update(g,i,1)}function u(f,d,m,_){if(m===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<f.length;p++)l(f[p]/a,d[p],_[p]);else{g.multiDrawElementsInstancedWEBGL(i,d,0,s,f,0,_,0,m);let p=0;for(let M=0;M<m;M++)p+=d[M]*_[M];e.update(p,i,1)}}this.setMode=r,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Gg(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(s/3);break;case n.LINES:e.lines+=o*(s/2);break;case n.LINE_STRIP:e.lines+=o*(s-1);break;case n.LINE_LOOP:e.lines+=o*s;break;case n.POINTS:e.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:i}}function Wg(n,t,e){const i=new WeakMap,r=new we;function s(a,o,c){const l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let f=i.get(o);if(f===void 0||f.count!==u){let y=function(){C.dispose(),i.delete(o),o.removeEventListener("dispose",y)};var d=y;f!==void 0&&f.texture.dispose();const m=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],M=o.morphAttributes.normal||[],S=o.morphAttributes.color||[];let x=0;m===!0&&(x=1),_===!0&&(x=2),g===!0&&(x=3);let T=o.attributes.position.count*x,E=1;T>t.maxTextureSize&&(E=Math.ceil(T/t.maxTextureSize),T=t.maxTextureSize);const A=new Float32Array(T*E*4*u),C=new Zu(A,T,E,u);C.type=kn,C.needsUpdate=!0;const v=x*4;for(let R=0;R<u;R++){const I=p[R],N=M[R],j=S[R],q=T*E*4*R;for(let k=0;k<I.count;k++){const $=k*v;m===!0&&(r.fromBufferAttribute(I,k),A[q+$+0]=r.x,A[q+$+1]=r.y,A[q+$+2]=r.z,A[q+$+3]=0),_===!0&&(r.fromBufferAttribute(N,k),A[q+$+4]=r.x,A[q+$+5]=r.y,A[q+$+6]=r.z,A[q+$+7]=0),g===!0&&(r.fromBufferAttribute(j,k),A[q+$+8]=r.x,A[q+$+9]=r.y,A[q+$+10]=r.z,A[q+$+11]=j.itemSize===4?r.w:1)}}f={count:u,texture:C,size:new Ht(T,E)},i.set(o,f),o.addEventListener("dispose",y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let m=0;for(let g=0;g<l.length;g++)m+=l[g];const _=o.morphTargetsRelative?1:1-m;c.getUniforms().setValue(n,"morphTargetBaseInfluence",_),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",f.size)}return{update:s}}function Xg(n,t,e,i){let r=new WeakMap;function s(c){const l=i.render.frame,h=c.geometry,u=t.get(c,h);if(r.get(u)!==l&&(t.update(u),r.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),r.get(c)!==l&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,l))),c.isSkinnedMesh){const f=c.skeleton;r.get(f)!==l&&(f.update(),r.set(f,l))}return u}function a(){r=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:s,dispose:a}}class rf extends je{constructor(t,e,i,r,s,a,o,c,l,h=Or){if(h!==Or&&h!==Xr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===Or&&(i=Ji),i===void 0&&h===Xr&&(i=Wr),super(null,r,s,a,o,c,h,i,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:ln,this.minFilter=c!==void 0?c:ln,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const sf=new je,Uh=new rf(1,1),af=new Zu,of=new Lp,cf=new ef,Nh=[],Fh=[],zh=new Float32Array(16),Oh=new Float32Array(9),Bh=new Float32Array(4);function ts(n,t,e){const i=n[0];if(i<=0||i>0)return n;const r=t*e;let s=Nh[r];if(s===void 0&&(s=new Float32Array(r),Nh[r]=s),t!==0){i.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(s,o)}return s}function Ue(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Ne(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function co(n,t){let e=Fh[t];e===void 0&&(e=new Int32Array(t),Fh[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function qg(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function jg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;n.uniform2fv(this.addr,t),Ne(e,t)}}function Yg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ue(e,t))return;n.uniform3fv(this.addr,t),Ne(e,t)}}function $g(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;n.uniform4fv(this.addr,t),Ne(e,t)}}function Zg(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ue(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Ne(e,t)}else{if(Ue(e,i))return;Bh.set(i),n.uniformMatrix2fv(this.addr,!1,Bh),Ne(e,i)}}function Kg(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ue(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Ne(e,t)}else{if(Ue(e,i))return;Oh.set(i),n.uniformMatrix3fv(this.addr,!1,Oh),Ne(e,i)}}function Jg(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ue(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Ne(e,t)}else{if(Ue(e,i))return;zh.set(i),n.uniformMatrix4fv(this.addr,!1,zh),Ne(e,i)}}function Qg(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function t_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;n.uniform2iv(this.addr,t),Ne(e,t)}}function e_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;n.uniform3iv(this.addr,t),Ne(e,t)}}function n_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;n.uniform4iv(this.addr,t),Ne(e,t)}}function i_(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function r_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;n.uniform2uiv(this.addr,t),Ne(e,t)}}function s_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;n.uniform3uiv(this.addr,t),Ne(e,t)}}function a_(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;n.uniform4uiv(this.addr,t),Ne(e,t)}}function o_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(Uh.compareFunction=ju,s=Uh):s=sf,e.setTexture2D(t||s,r)}function c_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture3D(t||of,r)}function l_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTextureCube(t||cf,r)}function h_(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture2DArray(t||af,r)}function u_(n){switch(n){case 5126:return qg;case 35664:return jg;case 35665:return Yg;case 35666:return $g;case 35674:return Zg;case 35675:return Kg;case 35676:return Jg;case 5124:case 35670:return Qg;case 35667:case 35671:return t_;case 35668:case 35672:return e_;case 35669:case 35673:return n_;case 5125:return i_;case 36294:return r_;case 36295:return s_;case 36296:return a_;case 35678:case 36198:case 36298:case 36306:case 35682:return o_;case 35679:case 36299:case 36307:return c_;case 35680:case 36300:case 36308:case 36293:return l_;case 36289:case 36303:case 36311:case 36292:return h_}}function f_(n,t){n.uniform1fv(this.addr,t)}function d_(n,t){const e=ts(t,this.size,2);n.uniform2fv(this.addr,e)}function p_(n,t){const e=ts(t,this.size,3);n.uniform3fv(this.addr,e)}function m_(n,t){const e=ts(t,this.size,4);n.uniform4fv(this.addr,e)}function g_(n,t){const e=ts(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function __(n,t){const e=ts(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function x_(n,t){const e=ts(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function v_(n,t){n.uniform1iv(this.addr,t)}function M_(n,t){n.uniform2iv(this.addr,t)}function y_(n,t){n.uniform3iv(this.addr,t)}function S_(n,t){n.uniform4iv(this.addr,t)}function b_(n,t){n.uniform1uiv(this.addr,t)}function E_(n,t){n.uniform2uiv(this.addr,t)}function w_(n,t){n.uniform3uiv(this.addr,t)}function T_(n,t){n.uniform4uiv(this.addr,t)}function A_(n,t,e){const i=this.cache,r=t.length,s=co(e,r);Ue(i,s)||(n.uniform1iv(this.addr,s),Ne(i,s));for(let a=0;a!==r;++a)e.setTexture2D(t[a]||sf,s[a])}function R_(n,t,e){const i=this.cache,r=t.length,s=co(e,r);Ue(i,s)||(n.uniform1iv(this.addr,s),Ne(i,s));for(let a=0;a!==r;++a)e.setTexture3D(t[a]||of,s[a])}function C_(n,t,e){const i=this.cache,r=t.length,s=co(e,r);Ue(i,s)||(n.uniform1iv(this.addr,s),Ne(i,s));for(let a=0;a!==r;++a)e.setTextureCube(t[a]||cf,s[a])}function P_(n,t,e){const i=this.cache,r=t.length,s=co(e,r);Ue(i,s)||(n.uniform1iv(this.addr,s),Ne(i,s));for(let a=0;a!==r;++a)e.setTexture2DArray(t[a]||af,s[a])}function L_(n){switch(n){case 5126:return f_;case 35664:return d_;case 35665:return p_;case 35666:return m_;case 35674:return g_;case 35675:return __;case 35676:return x_;case 5124:case 35670:return v_;case 35667:case 35671:return M_;case 35668:case 35672:return y_;case 35669:case 35673:return S_;case 5125:return b_;case 36294:return E_;case 36295:return w_;case 36296:return T_;case 35678:case 36198:case 36298:case 36306:case 35682:return A_;case 35679:case 36299:case 36307:return R_;case 35680:case 36300:case 36308:case 36293:return C_;case 36289:case 36303:case 36311:case 36292:return P_}}class D_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=u_(e.type)}}class I_{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=L_(e.type)}}class U_{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(t,e[o.id],i)}}}const qo=/(\w+)(\])?(\[|\.)?/g;function kh(n,t){n.seq.push(t),n.map[t.id]=t}function N_(n,t,e){const i=n.name,r=i.length;for(qo.lastIndex=0;;){const s=qo.exec(i),a=qo.lastIndex;let o=s[1];const c=s[2]==="]",l=s[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===r){kh(e,l===void 0?new D_(o,n,t):new I_(o,n,t));break}else{let u=e.map[o];u===void 0&&(u=new U_(o),kh(e,u)),e=u}}}class Da{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const s=t.getActiveUniform(e,r),a=t.getUniformLocation(e,s.name);N_(s,a,this)}}setValue(t,e,i,r){const s=this.map[e];s!==void 0&&s.setValue(t,i,r)}setOptional(t,e,i){const r=e[i];r!==void 0&&this.setValue(t,i,r)}static upload(t,e,i,r){for(let s=0,a=e.length;s!==a;++s){const o=e[s],c=i[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,r)}}static seqWithValue(t,e){const i=[];for(let r=0,s=t.length;r!==s;++r){const a=t[r];a.id in e&&i.push(a)}return i}}function Hh(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const F_=37297;let z_=0;function O_(n,t){const e=n.split(`
`),i=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}const Vh=new Ot;function B_(n){Kt._getMatrix(Vh,Kt.workingColorSpace,n);const t=`mat3( ${Vh.elements.map(e=>e.toFixed(4))} )`;switch(Kt.getTransfer(n)){case ao:return[t,"LinearTransferOETF"];case ce:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Gh(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),r=n.getShaderInfoLog(t).trim();if(i&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const a=parseInt(s[1]);return e.toUpperCase()+`

`+r+`

`+O_(n.getShaderSource(t),a)}else return r}function k_(n,t){const e=B_(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function H_(n,t){let e;switch(t){case Gd:e="Linear";break;case Wd:e="Reinhard";break;case Xd:e="Cineon";break;case Fu:e="ACESFilmic";break;case jd:e="AgX";break;case Yd:e="Neutral";break;case qd:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ma=new F;function V_(){Kt.getLuminanceCoefficients(ma);const n=ma.x.toFixed(4),t=ma.y.toFixed(4),e=ma.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function G_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ms).join(`
`)}function W_(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function X_(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(t,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function ms(n){return n!==""}function Wh(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Xh(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const q_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Vc(n){return n.replace(q_,Y_)}const j_=new Map;function Y_(n,t){let e=kt[t];if(e===void 0){const i=j_.get(t);if(i!==void 0)e=kt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Vc(e)}const $_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function qh(n){return n.replace($_,Z_)}function Z_(n,t,e,i){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function jh(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function K_(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Uu?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Nu?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Zn&&(t="SHADOWMAP_TYPE_VSM"),t}function J_(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Vr:case Gr:t="ENVMAP_TYPE_CUBE";break;case so:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Q_(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Gr:t="ENVMAP_MODE_REFRACTION";break}return t}function tx(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case hl:t="ENVMAP_BLENDING_MULTIPLY";break;case Hd:t="ENVMAP_BLENDING_MIX";break;case Vd:t="ENVMAP_BLENDING_ADD";break}return t}function ex(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:i,maxMip:e}}function nx(n,t,e,i){const r=n.getContext(),s=e.defines;let a=e.vertexShader,o=e.fragmentShader;const c=K_(e),l=J_(e),h=Q_(e),u=tx(e),f=ex(e),d=G_(e),m=W_(s),_=r.createProgram();let g,p,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(ms).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(ms).join(`
`),p.length>0&&(p+=`
`)):(g=[jh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ms).join(`
`),p=[jh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ei?"#define TONE_MAPPING":"",e.toneMapping!==Ei?kt.tonemapping_pars_fragment:"",e.toneMapping!==Ei?H_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",kt.colorspace_pars_fragment,k_("linearToOutputTexel",e.outputColorSpace),V_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ms).join(`
`)),a=Vc(a),a=Wh(a,e),a=Xh(a,e),o=Vc(o),o=Wh(o,e),o=Xh(o,e),a=qh(a),o=qh(o),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===sh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===sh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const S=M+g+a,x=M+p+o,T=Hh(r,r.VERTEX_SHADER,S),E=Hh(r,r.FRAGMENT_SHADER,x);r.attachShader(_,T),r.attachShader(_,E),e.index0AttributeName!==void 0?r.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function A(R){if(n.debug.checkShaderErrors){const I=r.getProgramInfoLog(_).trim(),N=r.getShaderInfoLog(T).trim(),j=r.getShaderInfoLog(E).trim();let q=!0,k=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(q=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,_,T,E);else{const $=Gh(r,T,"vertex"),G=Gh(r,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+I+`
`+$+`
`+G)}else I!==""?console.warn("THREE.WebGLProgram: Program Info Log:",I):(N===""||j==="")&&(k=!1);k&&(R.diagnostics={runnable:q,programLog:I,vertexShader:{log:N,prefix:g},fragmentShader:{log:j,prefix:p}})}r.deleteShader(T),r.deleteShader(E),C=new Da(r,_),v=X_(r,_)}let C;this.getUniforms=function(){return C===void 0&&A(this),C};let v;this.getAttributes=function(){return v===void 0&&A(this),v};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=r.getProgramParameter(_,F_)),y},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=z_++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=T,this.fragmentShader=E,this}let ix=0;class rx{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new sx(t),e.set(t,i)),i}}class sx{constructor(t){this.id=ix++,this.code=t,this.usedTimes=0}}function ax(n,t,e,i,r,s,a){const o=new Ml,c=new rx,l=new Set,h=[],u=r.logarithmicDepthBuffer,f=r.vertexTextures;let d=r.precision;const m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(v){return l.add(v),v===0?"uv":`uv${v}`}function g(v,y,R,I,N){const j=I.fog,q=N.geometry,k=v.isMeshStandardMaterial?I.environment:null,$=(v.isMeshStandardMaterial?e:t).get(v.envMap||k),G=$&&$.mapping===so?$.image.height:null,rt=m[v.type];v.precision!==null&&(d=r.getMaxPrecision(v.precision),d!==v.precision&&console.warn("THREE.WebGLProgram.getParameters:",v.precision,"not supported, using",d,"instead."));const lt=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,Mt=lt!==void 0?lt.length:0;let Ut=0;q.morphAttributes.position!==void 0&&(Ut=1),q.morphAttributes.normal!==void 0&&(Ut=2),q.morphAttributes.color!==void 0&&(Ut=3);let le,K,it,yt;if(rt){const ae=zn[rt];le=ae.vertexShader,K=ae.fragmentShader}else le=v.vertexShader,K=v.fragmentShader,c.update(v),it=c.getVertexShaderID(v),yt=c.getFragmentShaderID(v);const ot=n.getRenderTarget(),Ct=n.state.buffers.depth.getReversed(),Nt=N.isInstancedMesh===!0,Vt=N.isBatchedMesh===!0,ye=!!v.map,Yt=!!v.matcap,Te=!!$,B=!!v.aoMap,fn=!!v.lightMap,Wt=!!v.bumpMap,Xt=!!v.normalMap,At=!!v.displacementMap,ge=!!v.emissiveMap,wt=!!v.metalnessMap,P=!!v.roughnessMap,b=v.anisotropy>0,V=v.clearcoat>0,J=v.dispersion>0,tt=v.iridescence>0,Z=v.sheen>0,St=v.transmission>0,ct=b&&!!v.anisotropyMap,dt=V&&!!v.clearcoatMap,$t=V&&!!v.clearcoatNormalMap,et=V&&!!v.clearcoatRoughnessMap,pt=tt&&!!v.iridescenceMap,Rt=tt&&!!v.iridescenceThicknessMap,Pt=Z&&!!v.sheenColorMap,mt=Z&&!!v.sheenRoughnessMap,qt=!!v.specularMap,Bt=!!v.specularColorMap,de=!!v.specularIntensityMap,U=St&&!!v.transmissionMap,at=St&&!!v.thicknessMap,Y=!!v.gradientMap,Q=!!v.alphaMap,ft=v.alphaTest>0,ht=!!v.alphaHash,Ft=!!v.extensions;let Ee=Ei;v.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&(Ee=n.toneMapping);const Be={shaderID:rt,shaderType:v.type,shaderName:v.name,vertexShader:le,fragmentShader:K,defines:v.defines,customVertexShaderID:it,customFragmentShaderID:yt,isRawShaderMaterial:v.isRawShaderMaterial===!0,glslVersion:v.glslVersion,precision:d,batching:Vt,batchingColor:Vt&&N._colorsTexture!==null,instancing:Nt,instancingColor:Nt&&N.instanceColor!==null,instancingMorph:Nt&&N.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ot===null?n.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:Kr,alphaToCoverage:!!v.alphaToCoverage,map:ye,matcap:Yt,envMap:Te,envMapMode:Te&&$.mapping,envMapCubeUVHeight:G,aoMap:B,lightMap:fn,bumpMap:Wt,normalMap:Xt,displacementMap:f&&At,emissiveMap:ge,normalMapObjectSpace:Xt&&v.normalMapType===Jd,normalMapTangentSpace:Xt&&v.normalMapType===xl,metalnessMap:wt,roughnessMap:P,anisotropy:b,anisotropyMap:ct,clearcoat:V,clearcoatMap:dt,clearcoatNormalMap:$t,clearcoatRoughnessMap:et,dispersion:J,iridescence:tt,iridescenceMap:pt,iridescenceThicknessMap:Rt,sheen:Z,sheenColorMap:Pt,sheenRoughnessMap:mt,specularMap:qt,specularColorMap:Bt,specularIntensityMap:de,transmission:St,transmissionMap:U,thicknessMap:at,gradientMap:Y,opaque:v.transparent===!1&&v.blending===zr&&v.alphaToCoverage===!1,alphaMap:Q,alphaTest:ft,alphaHash:ht,combine:v.combine,mapUv:ye&&_(v.map.channel),aoMapUv:B&&_(v.aoMap.channel),lightMapUv:fn&&_(v.lightMap.channel),bumpMapUv:Wt&&_(v.bumpMap.channel),normalMapUv:Xt&&_(v.normalMap.channel),displacementMapUv:At&&_(v.displacementMap.channel),emissiveMapUv:ge&&_(v.emissiveMap.channel),metalnessMapUv:wt&&_(v.metalnessMap.channel),roughnessMapUv:P&&_(v.roughnessMap.channel),anisotropyMapUv:ct&&_(v.anisotropyMap.channel),clearcoatMapUv:dt&&_(v.clearcoatMap.channel),clearcoatNormalMapUv:$t&&_(v.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&_(v.clearcoatRoughnessMap.channel),iridescenceMapUv:pt&&_(v.iridescenceMap.channel),iridescenceThicknessMapUv:Rt&&_(v.iridescenceThicknessMap.channel),sheenColorMapUv:Pt&&_(v.sheenColorMap.channel),sheenRoughnessMapUv:mt&&_(v.sheenRoughnessMap.channel),specularMapUv:qt&&_(v.specularMap.channel),specularColorMapUv:Bt&&_(v.specularColorMap.channel),specularIntensityMapUv:de&&_(v.specularIntensityMap.channel),transmissionMapUv:U&&_(v.transmissionMap.channel),thicknessMapUv:at&&_(v.thicknessMap.channel),alphaMapUv:Q&&_(v.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(Xt||b),vertexColors:v.vertexColors,vertexAlphas:v.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!q.attributes.uv&&(ye||Q),fog:!!j,useFog:v.fog===!0,fogExp2:!!j&&j.isFogExp2,flatShading:v.flatShading===!0,sizeAttenuation:v.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:Ct,skinning:N.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:Mt,morphTextureStride:Ut,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:v.dithering,shadowMapEnabled:n.shadowMap.enabled&&R.length>0,shadowMapType:n.shadowMap.type,toneMapping:Ee,decodeVideoTexture:ye&&v.map.isVideoTexture===!0&&Kt.getTransfer(v.map.colorSpace)===ce,decodeVideoTextureEmissive:ge&&v.emissiveMap.isVideoTexture===!0&&Kt.getTransfer(v.emissiveMap.colorSpace)===ce,premultipliedAlpha:v.premultipliedAlpha,doubleSided:v.side===Jn,flipSided:v.side===Qe,useDepthPacking:v.depthPacking>=0,depthPacking:v.depthPacking||0,index0AttributeName:v.index0AttributeName,extensionClipCullDistance:Ft&&v.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ft&&v.extensions.multiDraw===!0||Vt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:v.customProgramCacheKey()};return Be.vertexUv1s=l.has(1),Be.vertexUv2s=l.has(2),Be.vertexUv3s=l.has(3),l.clear(),Be}function p(v){const y=[];if(v.shaderID?y.push(v.shaderID):(y.push(v.customVertexShaderID),y.push(v.customFragmentShaderID)),v.defines!==void 0)for(const R in v.defines)y.push(R),y.push(v.defines[R]);return v.isRawShaderMaterial===!1&&(M(y,v),S(y,v),y.push(n.outputColorSpace)),y.push(v.customProgramCacheKey),y.join()}function M(v,y){v.push(y.precision),v.push(y.outputColorSpace),v.push(y.envMapMode),v.push(y.envMapCubeUVHeight),v.push(y.mapUv),v.push(y.alphaMapUv),v.push(y.lightMapUv),v.push(y.aoMapUv),v.push(y.bumpMapUv),v.push(y.normalMapUv),v.push(y.displacementMapUv),v.push(y.emissiveMapUv),v.push(y.metalnessMapUv),v.push(y.roughnessMapUv),v.push(y.anisotropyMapUv),v.push(y.clearcoatMapUv),v.push(y.clearcoatNormalMapUv),v.push(y.clearcoatRoughnessMapUv),v.push(y.iridescenceMapUv),v.push(y.iridescenceThicknessMapUv),v.push(y.sheenColorMapUv),v.push(y.sheenRoughnessMapUv),v.push(y.specularMapUv),v.push(y.specularColorMapUv),v.push(y.specularIntensityMapUv),v.push(y.transmissionMapUv),v.push(y.thicknessMapUv),v.push(y.combine),v.push(y.fogExp2),v.push(y.sizeAttenuation),v.push(y.morphTargetsCount),v.push(y.morphAttributeCount),v.push(y.numDirLights),v.push(y.numPointLights),v.push(y.numSpotLights),v.push(y.numSpotLightMaps),v.push(y.numHemiLights),v.push(y.numRectAreaLights),v.push(y.numDirLightShadows),v.push(y.numPointLightShadows),v.push(y.numSpotLightShadows),v.push(y.numSpotLightShadowsWithMaps),v.push(y.numLightProbes),v.push(y.shadowMapType),v.push(y.toneMapping),v.push(y.numClippingPlanes),v.push(y.numClipIntersection),v.push(y.depthPacking)}function S(v,y){o.disableAll(),y.supportsVertexTextures&&o.enable(0),y.instancing&&o.enable(1),y.instancingColor&&o.enable(2),y.instancingMorph&&o.enable(3),y.matcap&&o.enable(4),y.envMap&&o.enable(5),y.normalMapObjectSpace&&o.enable(6),y.normalMapTangentSpace&&o.enable(7),y.clearcoat&&o.enable(8),y.iridescence&&o.enable(9),y.alphaTest&&o.enable(10),y.vertexColors&&o.enable(11),y.vertexAlphas&&o.enable(12),y.vertexUv1s&&o.enable(13),y.vertexUv2s&&o.enable(14),y.vertexUv3s&&o.enable(15),y.vertexTangents&&o.enable(16),y.anisotropy&&o.enable(17),y.alphaHash&&o.enable(18),y.batching&&o.enable(19),y.dispersion&&o.enable(20),y.batchingColor&&o.enable(21),v.push(o.mask),o.disableAll(),y.fog&&o.enable(0),y.useFog&&o.enable(1),y.flatShading&&o.enable(2),y.logarithmicDepthBuffer&&o.enable(3),y.reverseDepthBuffer&&o.enable(4),y.skinning&&o.enable(5),y.morphTargets&&o.enable(6),y.morphNormals&&o.enable(7),y.morphColors&&o.enable(8),y.premultipliedAlpha&&o.enable(9),y.shadowMapEnabled&&o.enable(10),y.doubleSided&&o.enable(11),y.flipSided&&o.enable(12),y.useDepthPacking&&o.enable(13),y.dithering&&o.enable(14),y.transmission&&o.enable(15),y.sheen&&o.enable(16),y.opaque&&o.enable(17),y.pointsUvs&&o.enable(18),y.decodeVideoTexture&&o.enable(19),y.decodeVideoTextureEmissive&&o.enable(20),y.alphaToCoverage&&o.enable(21),v.push(o.mask)}function x(v){const y=m[v.type];let R;if(y){const I=zn[y];R=Gp.clone(I.uniforms)}else R=v.uniforms;return R}function T(v,y){let R;for(let I=0,N=h.length;I<N;I++){const j=h[I];if(j.cacheKey===y){R=j,++R.usedTimes;break}}return R===void 0&&(R=new nx(n,y,v,s),h.push(R)),R}function E(v){if(--v.usedTimes===0){const y=h.indexOf(v);h[y]=h[h.length-1],h.pop(),v.destroy()}}function A(v){c.remove(v)}function C(){c.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:x,acquireProgram:T,releaseProgram:E,releaseShaderCache:A,programs:h,dispose:C}}function ox(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,c){n.get(a)[o]=c}function s(){n=new WeakMap}return{has:t,get:e,remove:i,update:r,dispose:s}}function cx(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Yh(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function $h(){const n=[];let t=0;const e=[],i=[],r=[];function s(){t=0,e.length=0,i.length=0,r.length=0}function a(u,f,d,m,_,g){let p=n[t];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:m,renderOrder:u.renderOrder,z:_,group:g},n[t]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=_,p.group=g),t++,p}function o(u,f,d,m,_,g){const p=a(u,f,d,m,_,g);d.transmission>0?i.push(p):d.transparent===!0?r.push(p):e.push(p)}function c(u,f,d,m,_,g){const p=a(u,f,d,m,_,g);d.transmission>0?i.unshift(p):d.transparent===!0?r.unshift(p):e.unshift(p)}function l(u,f){e.length>1&&e.sort(u||cx),i.length>1&&i.sort(f||Yh),r.length>1&&r.sort(f||Yh)}function h(){for(let u=t,f=n.length;u<f;u++){const d=n[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:i,transparent:r,init:s,push:o,unshift:c,finish:h,sort:l}}function lx(){let n=new WeakMap;function t(i,r){const s=n.get(i);let a;return s===void 0?(a=new $h,n.set(i,[a])):r>=s.length?(a=new $h,s.push(a)):a=s[r],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function hx(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new F,color:new Dt};break;case"SpotLight":e={position:new F,direction:new F,color:new Dt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new F,color:new Dt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new F,skyColor:new Dt,groundColor:new Dt};break;case"RectAreaLight":e={color:new Dt,position:new F,halfWidth:new F,halfHeight:new F};break}return n[t.id]=e,e}}}function ux(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ht,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let fx=0;function dx(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function px(n){const t=new hx,e=ux(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new F);const r=new F,s=new re,a=new re;function o(l){let h=0,u=0,f=0;for(let v=0;v<9;v++)i.probe[v].set(0,0,0);let d=0,m=0,_=0,g=0,p=0,M=0,S=0,x=0,T=0,E=0,A=0;l.sort(dx);for(let v=0,y=l.length;v<y;v++){const R=l[v],I=R.color,N=R.intensity,j=R.distance,q=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=I.r*N,u+=I.g*N,f+=I.b*N;else if(R.isLightProbe){for(let k=0;k<9;k++)i.probe[k].addScaledVector(R.sh.coefficients[k],N);A++}else if(R.isDirectionalLight){const k=t.get(R);if(k.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){const $=R.shadow,G=e.get(R);G.shadowIntensity=$.intensity,G.shadowBias=$.bias,G.shadowNormalBias=$.normalBias,G.shadowRadius=$.radius,G.shadowMapSize=$.mapSize,i.directionalShadow[d]=G,i.directionalShadowMap[d]=q,i.directionalShadowMatrix[d]=R.shadow.matrix,M++}i.directional[d]=k,d++}else if(R.isSpotLight){const k=t.get(R);k.position.setFromMatrixPosition(R.matrixWorld),k.color.copy(I).multiplyScalar(N),k.distance=j,k.coneCos=Math.cos(R.angle),k.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),k.decay=R.decay,i.spot[_]=k;const $=R.shadow;if(R.map&&(i.spotLightMap[T]=R.map,T++,$.updateMatrices(R),R.castShadow&&E++),i.spotLightMatrix[_]=$.matrix,R.castShadow){const G=e.get(R);G.shadowIntensity=$.intensity,G.shadowBias=$.bias,G.shadowNormalBias=$.normalBias,G.shadowRadius=$.radius,G.shadowMapSize=$.mapSize,i.spotShadow[_]=G,i.spotShadowMap[_]=q,x++}_++}else if(R.isRectAreaLight){const k=t.get(R);k.color.copy(I).multiplyScalar(N),k.halfWidth.set(R.width*.5,0,0),k.halfHeight.set(0,R.height*.5,0),i.rectArea[g]=k,g++}else if(R.isPointLight){const k=t.get(R);if(k.color.copy(R.color).multiplyScalar(R.intensity),k.distance=R.distance,k.decay=R.decay,R.castShadow){const $=R.shadow,G=e.get(R);G.shadowIntensity=$.intensity,G.shadowBias=$.bias,G.shadowNormalBias=$.normalBias,G.shadowRadius=$.radius,G.shadowMapSize=$.mapSize,G.shadowCameraNear=$.camera.near,G.shadowCameraFar=$.camera.far,i.pointShadow[m]=G,i.pointShadowMap[m]=q,i.pointShadowMatrix[m]=R.shadow.matrix,S++}i.point[m]=k,m++}else if(R.isHemisphereLight){const k=t.get(R);k.skyColor.copy(R.color).multiplyScalar(N),k.groundColor.copy(R.groundColor).multiplyScalar(N),i.hemi[p]=k,p++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=st.LTC_FLOAT_1,i.rectAreaLTC2=st.LTC_FLOAT_2):(i.rectAreaLTC1=st.LTC_HALF_1,i.rectAreaLTC2=st.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;const C=i.hash;(C.directionalLength!==d||C.pointLength!==m||C.spotLength!==_||C.rectAreaLength!==g||C.hemiLength!==p||C.numDirectionalShadows!==M||C.numPointShadows!==S||C.numSpotShadows!==x||C.numSpotMaps!==T||C.numLightProbes!==A)&&(i.directional.length=d,i.spot.length=_,i.rectArea.length=g,i.point.length=m,i.hemi.length=p,i.directionalShadow.length=M,i.directionalShadowMap.length=M,i.pointShadow.length=S,i.pointShadowMap.length=S,i.spotShadow.length=x,i.spotShadowMap.length=x,i.directionalShadowMatrix.length=M,i.pointShadowMatrix.length=S,i.spotLightMatrix.length=x+T-E,i.spotLightMap.length=T,i.numSpotLightShadowsWithMaps=E,i.numLightProbes=A,C.directionalLength=d,C.pointLength=m,C.spotLength=_,C.rectAreaLength=g,C.hemiLength=p,C.numDirectionalShadows=M,C.numPointShadows=S,C.numSpotShadows=x,C.numSpotMaps=T,C.numLightProbes=A,i.version=fx++)}function c(l,h){let u=0,f=0,d=0,m=0,_=0;const g=h.matrixWorldInverse;for(let p=0,M=l.length;p<M;p++){const S=l[p];if(S.isDirectionalLight){const x=i.directional[u];x.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(r),x.direction.transformDirection(g),u++}else if(S.isSpotLight){const x=i.spot[d];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),x.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),x.direction.sub(r),x.direction.transformDirection(g),d++}else if(S.isRectAreaLight){const x=i.rectArea[m];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),a.identity(),s.copy(S.matrixWorld),s.premultiply(g),a.extractRotation(s),x.halfWidth.set(S.width*.5,0,0),x.halfHeight.set(0,S.height*.5,0),x.halfWidth.applyMatrix4(a),x.halfHeight.applyMatrix4(a),m++}else if(S.isPointLight){const x=i.point[f];x.position.setFromMatrixPosition(S.matrixWorld),x.position.applyMatrix4(g),f++}else if(S.isHemisphereLight){const x=i.hemi[_];x.direction.setFromMatrixPosition(S.matrixWorld),x.direction.transformDirection(g),_++}}}return{setup:o,setupView:c,state:i}}function Zh(n){const t=new px(n),e=[],i=[];function r(h){l.camera=h,e.length=0,i.length=0}function s(h){e.push(h)}function a(h){i.push(h)}function o(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:l,setupLights:o,setupLightsView:c,pushLight:s,pushShadow:a}}function mx(n){let t=new WeakMap;function e(r,s=0){const a=t.get(r);let o;return a===void 0?(o=new Zh(n),t.set(r,[o])):s>=a.length?(o=new Zh(n),a.push(o)):o=a[s],o}function i(){t=new WeakMap}return{get:e,dispose:i}}class gx extends Di{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Zd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class _x extends Di{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const xx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,vx=`uniform sampler2D shadow_pass;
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
}`;function Mx(n,t,e){let i=new Sl;const r=new Ht,s=new Ht,a=new we,o=new gx({depthPacking:Kd}),c=new _x,l={},h=e.maxTextureSize,u={[Ri]:Qe,[Qe]:Ri,[Jn]:Jn},f=new Ci({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ht},radius:{value:4}},vertexShader:xx,fragmentShader:vx}),d=f.clone();d.defines.HORIZONTAL_PASS=1;const m=new De;m.setAttribute("position",new xn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new oe(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Uu;let p=this.type;this.render=function(E,A,C){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;const v=n.getRenderTarget(),y=n.getActiveCubeFace(),R=n.getActiveMipmapLevel(),I=n.state;I.setBlending(bi),I.buffers.color.setClear(1,1,1,1),I.buffers.depth.setTest(!0),I.setScissorTest(!1);const N=p!==Zn&&this.type===Zn,j=p===Zn&&this.type!==Zn;for(let q=0,k=E.length;q<k;q++){const $=E[q],G=$.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;r.copy(G.mapSize);const rt=G.getFrameExtents();if(r.multiply(rt),s.copy(G.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/rt.x),r.x=s.x*rt.x,G.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/rt.y),r.y=s.y*rt.y,G.mapSize.y=s.y)),G.map===null||N===!0||j===!0){const Mt=this.type!==Zn?{minFilter:ln,magFilter:ln}:{};G.map!==null&&G.map.dispose(),G.map=new Qi(r.x,r.y,Mt),G.map.texture.name=$.name+".shadowMap",G.camera.updateProjectionMatrix()}n.setRenderTarget(G.map),n.clear();const lt=G.getViewportCount();for(let Mt=0;Mt<lt;Mt++){const Ut=G.getViewport(Mt);a.set(s.x*Ut.x,s.y*Ut.y,s.x*Ut.z,s.y*Ut.w),I.viewport(a),G.updateMatrices($,Mt),i=G.getFrustum(),x(A,C,G.camera,$,this.type)}G.isPointLightShadow!==!0&&this.type===Zn&&M(G,C),G.needsUpdate=!1}p=this.type,g.needsUpdate=!1,n.setRenderTarget(v,y,R)};function M(E,A){const C=t.update(_);f.defines.VSM_SAMPLES!==E.blurSamples&&(f.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Qi(r.x,r.y)),f.uniforms.shadow_pass.value=E.map.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(A,null,C,f,_,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(A,null,C,d,_,null)}function S(E,A,C,v){let y=null;const R=C.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(R!==void 0)y=R;else if(y=C.isPointLight===!0?c:o,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const I=y.uuid,N=A.uuid;let j=l[I];j===void 0&&(j={},l[I]=j);let q=j[N];q===void 0&&(q=y.clone(),j[N]=q,A.addEventListener("dispose",T)),y=q}if(y.visible=A.visible,y.wireframe=A.wireframe,v===Zn?y.side=A.shadowSide!==null?A.shadowSide:A.side:y.side=A.shadowSide!==null?A.shadowSide:u[A.side],y.alphaMap=A.alphaMap,y.alphaTest=A.alphaTest,y.map=A.map,y.clipShadows=A.clipShadows,y.clippingPlanes=A.clippingPlanes,y.clipIntersection=A.clipIntersection,y.displacementMap=A.displacementMap,y.displacementScale=A.displacementScale,y.displacementBias=A.displacementBias,y.wireframeLinewidth=A.wireframeLinewidth,y.linewidth=A.linewidth,C.isPointLight===!0&&y.isMeshDistanceMaterial===!0){const I=n.properties.get(y);I.light=C}return y}function x(E,A,C,v,y){if(E.visible===!1)return;if(E.layers.test(A.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&y===Zn)&&(!E.frustumCulled||i.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,E.matrixWorld);const N=t.update(E),j=E.material;if(Array.isArray(j)){const q=N.groups;for(let k=0,$=q.length;k<$;k++){const G=q[k],rt=j[G.materialIndex];if(rt&&rt.visible){const lt=S(E,rt,v,y);E.onBeforeShadow(n,E,A,C,N,lt,G),n.renderBufferDirect(C,null,N,lt,E,G),E.onAfterShadow(n,E,A,C,N,lt,G)}}}else if(j.visible){const q=S(E,j,v,y);E.onBeforeShadow(n,E,A,C,N,q,null),n.renderBufferDirect(C,null,N,q,E,null),E.onAfterShadow(n,E,A,C,N,q,null)}}const I=E.children;for(let N=0,j=I.length;N<j;N++)x(I[N],A,C,v,y)}function T(E){E.target.removeEventListener("dispose",T);for(const C in l){const v=l[C],y=E.target.uuid;y in v&&(v[y].dispose(),delete v[y])}}}const yx={[sc]:ac,[oc]:hc,[cc]:uc,[Hr]:lc,[ac]:sc,[hc]:oc,[uc]:cc,[lc]:Hr};function Sx(n,t){function e(){let U=!1;const at=new we;let Y=null;const Q=new we(0,0,0,0);return{setMask:function(ft){Y!==ft&&!U&&(n.colorMask(ft,ft,ft,ft),Y=ft)},setLocked:function(ft){U=ft},setClear:function(ft,ht,Ft,Ee,Be){Be===!0&&(ft*=Ee,ht*=Ee,Ft*=Ee),at.set(ft,ht,Ft,Ee),Q.equals(at)===!1&&(n.clearColor(ft,ht,Ft,Ee),Q.copy(at))},reset:function(){U=!1,Y=null,Q.set(-1,0,0,0)}}}function i(){let U=!1,at=!1,Y=null,Q=null,ft=null;return{setReversed:function(ht){if(at!==ht){const Ft=t.get("EXT_clip_control");at?Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.ZERO_TO_ONE_EXT):Ft.clipControlEXT(Ft.LOWER_LEFT_EXT,Ft.NEGATIVE_ONE_TO_ONE_EXT);const Ee=ft;ft=null,this.setClear(Ee)}at=ht},getReversed:function(){return at},setTest:function(ht){ht?ot(n.DEPTH_TEST):Ct(n.DEPTH_TEST)},setMask:function(ht){Y!==ht&&!U&&(n.depthMask(ht),Y=ht)},setFunc:function(ht){if(at&&(ht=yx[ht]),Q!==ht){switch(ht){case sc:n.depthFunc(n.NEVER);break;case ac:n.depthFunc(n.ALWAYS);break;case oc:n.depthFunc(n.LESS);break;case Hr:n.depthFunc(n.LEQUAL);break;case cc:n.depthFunc(n.EQUAL);break;case lc:n.depthFunc(n.GEQUAL);break;case hc:n.depthFunc(n.GREATER);break;case uc:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Q=ht}},setLocked:function(ht){U=ht},setClear:function(ht){ft!==ht&&(at&&(ht=1-ht),n.clearDepth(ht),ft=ht)},reset:function(){U=!1,Y=null,Q=null,ft=null,at=!1}}}function r(){let U=!1,at=null,Y=null,Q=null,ft=null,ht=null,Ft=null,Ee=null,Be=null;return{setTest:function(ae){U||(ae?ot(n.STENCIL_TEST):Ct(n.STENCIL_TEST))},setMask:function(ae){at!==ae&&!U&&(n.stencilMask(ae),at=ae)},setFunc:function(ae,Mn,Gn){(Y!==ae||Q!==Mn||ft!==Gn)&&(n.stencilFunc(ae,Mn,Gn),Y=ae,Q=Mn,ft=Gn)},setOp:function(ae,Mn,Gn){(ht!==ae||Ft!==Mn||Ee!==Gn)&&(n.stencilOp(ae,Mn,Gn),ht=ae,Ft=Mn,Ee=Gn)},setLocked:function(ae){U=ae},setClear:function(ae){Be!==ae&&(n.clearStencil(ae),Be=ae)},reset:function(){U=!1,at=null,Y=null,Q=null,ft=null,ht=null,Ft=null,Ee=null,Be=null}}}const s=new e,a=new i,o=new r,c=new WeakMap,l=new WeakMap;let h={},u={},f=new WeakMap,d=[],m=null,_=!1,g=null,p=null,M=null,S=null,x=null,T=null,E=null,A=new Dt(0,0,0),C=0,v=!1,y=null,R=null,I=null,N=null,j=null;const q=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,$=0;const G=n.getParameter(n.VERSION);G.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(G)[1]),k=$>=1):G.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),k=$>=2);let rt=null,lt={};const Mt=n.getParameter(n.SCISSOR_BOX),Ut=n.getParameter(n.VIEWPORT),le=new we().fromArray(Mt),K=new we().fromArray(Ut);function it(U,at,Y,Q){const ft=new Uint8Array(4),ht=n.createTexture();n.bindTexture(U,ht),n.texParameteri(U,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(U,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ft=0;Ft<Y;Ft++)U===n.TEXTURE_3D||U===n.TEXTURE_2D_ARRAY?n.texImage3D(at,0,n.RGBA,1,1,Q,0,n.RGBA,n.UNSIGNED_BYTE,ft):n.texImage2D(at+Ft,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ft);return ht}const yt={};yt[n.TEXTURE_2D]=it(n.TEXTURE_2D,n.TEXTURE_2D,1),yt[n.TEXTURE_CUBE_MAP]=it(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),yt[n.TEXTURE_2D_ARRAY]=it(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),yt[n.TEXTURE_3D]=it(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ot(n.DEPTH_TEST),a.setFunc(Hr),Wt(!1),Xt(Ql),ot(n.CULL_FACE),B(bi);function ot(U){h[U]!==!0&&(n.enable(U),h[U]=!0)}function Ct(U){h[U]!==!1&&(n.disable(U),h[U]=!1)}function Nt(U,at){return u[U]!==at?(n.bindFramebuffer(U,at),u[U]=at,U===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=at),U===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=at),!0):!1}function Vt(U,at){let Y=d,Q=!1;if(U){Y=f.get(at),Y===void 0&&(Y=[],f.set(at,Y));const ft=U.textures;if(Y.length!==ft.length||Y[0]!==n.COLOR_ATTACHMENT0){for(let ht=0,Ft=ft.length;ht<Ft;ht++)Y[ht]=n.COLOR_ATTACHMENT0+ht;Y.length=ft.length,Q=!0}}else Y[0]!==n.BACK&&(Y[0]=n.BACK,Q=!0);Q&&n.drawBuffers(Y)}function ye(U){return m!==U?(n.useProgram(U),m=U,!0):!1}const Yt={[Wi]:n.FUNC_ADD,[Ed]:n.FUNC_SUBTRACT,[wd]:n.FUNC_REVERSE_SUBTRACT};Yt[Td]=n.MIN,Yt[Ad]=n.MAX;const Te={[Rd]:n.ZERO,[Cd]:n.ONE,[Pd]:n.SRC_COLOR,[ic]:n.SRC_ALPHA,[Fd]:n.SRC_ALPHA_SATURATE,[Ud]:n.DST_COLOR,[Dd]:n.DST_ALPHA,[Ld]:n.ONE_MINUS_SRC_COLOR,[rc]:n.ONE_MINUS_SRC_ALPHA,[Nd]:n.ONE_MINUS_DST_COLOR,[Id]:n.ONE_MINUS_DST_ALPHA,[zd]:n.CONSTANT_COLOR,[Od]:n.ONE_MINUS_CONSTANT_COLOR,[Bd]:n.CONSTANT_ALPHA,[kd]:n.ONE_MINUS_CONSTANT_ALPHA};function B(U,at,Y,Q,ft,ht,Ft,Ee,Be,ae){if(U===bi){_===!0&&(Ct(n.BLEND),_=!1);return}if(_===!1&&(ot(n.BLEND),_=!0),U!==bd){if(U!==g||ae!==v){if((p!==Wi||x!==Wi)&&(n.blendEquation(n.FUNC_ADD),p=Wi,x=Wi),ae)switch(U){case zr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case th:n.blendFunc(n.ONE,n.ONE);break;case eh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case nh:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case zr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case th:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case eh:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case nh:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}M=null,S=null,T=null,E=null,A.set(0,0,0),C=0,g=U,v=ae}return}ft=ft||at,ht=ht||Y,Ft=Ft||Q,(at!==p||ft!==x)&&(n.blendEquationSeparate(Yt[at],Yt[ft]),p=at,x=ft),(Y!==M||Q!==S||ht!==T||Ft!==E)&&(n.blendFuncSeparate(Te[Y],Te[Q],Te[ht],Te[Ft]),M=Y,S=Q,T=ht,E=Ft),(Ee.equals(A)===!1||Be!==C)&&(n.blendColor(Ee.r,Ee.g,Ee.b,Be),A.copy(Ee),C=Be),g=U,v=!1}function fn(U,at){U.side===Jn?Ct(n.CULL_FACE):ot(n.CULL_FACE);let Y=U.side===Qe;at&&(Y=!Y),Wt(Y),U.blending===zr&&U.transparent===!1?B(bi):B(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),a.setFunc(U.depthFunc),a.setTest(U.depthTest),a.setMask(U.depthWrite),s.setMask(U.colorWrite);const Q=U.stencilWrite;o.setTest(Q),Q&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),ge(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?ot(n.SAMPLE_ALPHA_TO_COVERAGE):Ct(n.SAMPLE_ALPHA_TO_COVERAGE)}function Wt(U){y!==U&&(U?n.frontFace(n.CW):n.frontFace(n.CCW),y=U)}function Xt(U){U!==yd?(ot(n.CULL_FACE),U!==R&&(U===Ql?n.cullFace(n.BACK):U===Sd?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Ct(n.CULL_FACE),R=U}function At(U){U!==I&&(k&&n.lineWidth(U),I=U)}function ge(U,at,Y){U?(ot(n.POLYGON_OFFSET_FILL),(N!==at||j!==Y)&&(n.polygonOffset(at,Y),N=at,j=Y)):Ct(n.POLYGON_OFFSET_FILL)}function wt(U){U?ot(n.SCISSOR_TEST):Ct(n.SCISSOR_TEST)}function P(U){U===void 0&&(U=n.TEXTURE0+q-1),rt!==U&&(n.activeTexture(U),rt=U)}function b(U,at,Y){Y===void 0&&(rt===null?Y=n.TEXTURE0+q-1:Y=rt);let Q=lt[Y];Q===void 0&&(Q={type:void 0,texture:void 0},lt[Y]=Q),(Q.type!==U||Q.texture!==at)&&(rt!==Y&&(n.activeTexture(Y),rt=Y),n.bindTexture(U,at||yt[U]),Q.type=U,Q.texture=at)}function V(){const U=lt[rt];U!==void 0&&U.type!==void 0&&(n.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function J(){try{n.compressedTexImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function tt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Z(){try{n.texSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function St(){try{n.texSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function ct(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function dt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $t(){try{n.texStorage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function et(){try{n.texStorage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function pt(){try{n.texImage2D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Rt(){try{n.texImage3D.apply(n,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Pt(U){le.equals(U)===!1&&(n.scissor(U.x,U.y,U.z,U.w),le.copy(U))}function mt(U){K.equals(U)===!1&&(n.viewport(U.x,U.y,U.z,U.w),K.copy(U))}function qt(U,at){let Y=l.get(at);Y===void 0&&(Y=new WeakMap,l.set(at,Y));let Q=Y.get(U);Q===void 0&&(Q=n.getUniformBlockIndex(at,U.name),Y.set(U,Q))}function Bt(U,at){const Q=l.get(at).get(U);c.get(at)!==Q&&(n.uniformBlockBinding(at,Q,U.__bindingPointIndex),c.set(at,Q))}function de(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},rt=null,lt={},u={},f=new WeakMap,d=[],m=null,_=!1,g=null,p=null,M=null,S=null,x=null,T=null,E=null,A=new Dt(0,0,0),C=0,v=!1,y=null,R=null,I=null,N=null,j=null,le.set(0,0,n.canvas.width,n.canvas.height),K.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:ot,disable:Ct,bindFramebuffer:Nt,drawBuffers:Vt,useProgram:ye,setBlending:B,setMaterial:fn,setFlipSided:Wt,setCullFace:Xt,setLineWidth:At,setPolygonOffset:ge,setScissorTest:wt,activeTexture:P,bindTexture:b,unbindTexture:V,compressedTexImage2D:J,compressedTexImage3D:tt,texImage2D:pt,texImage3D:Rt,updateUBOMapping:qt,uniformBlockBinding:Bt,texStorage2D:$t,texStorage3D:et,texSubImage2D:Z,texSubImage3D:St,compressedTexSubImage2D:ct,compressedTexSubImage3D:dt,scissor:Pt,viewport:mt,reset:de}}function Kh(n,t,e,i){const r=bx(i);switch(e){case Hu:return n*t;case Gu:return n*t;case Wu:return n*t*2;case pl:return n*t/r.components*r.byteLength;case ml:return n*t/r.components*r.byteLength;case Xu:return n*t*2/r.components*r.byteLength;case gl:return n*t*2/r.components*r.byteLength;case Vu:return n*t*3/r.components*r.byteLength;case Dn:return n*t*4/r.components*r.byteLength;case _l:return n*t*4/r.components*r.byteLength;case Aa:case Ra:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Ca:case Pa:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case _c:case vc:return Math.max(n,16)*Math.max(t,8)/4;case gc:case xc:return Math.max(n,8)*Math.max(t,8)/2;case Mc:case yc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Sc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case bc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ec:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case wc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case Tc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case Ac:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case Rc:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case Cc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case Pc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case Lc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case Dc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case Ic:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case Uc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case Nc:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case Fc:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case La:case zc:case Oc:return Math.ceil(n/4)*Math.ceil(t/4)*16;case qu:case Bc:return Math.ceil(n/4)*Math.ceil(t/4)*8;case kc:case Hc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function bx(n){switch(n){case oi:case Ou:return{byteLength:1,components:1};case Rs:case Bu:case Bs:return{byteLength:2,components:1};case fl:case dl:return{byteLength:2,components:4};case Ji:case ul:case kn:return{byteLength:4,components:1};case ku:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function Ex(n,t,e,i,r,s,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ht,h=new WeakMap;let u;const f=new WeakMap;let d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,b){return d?new OffscreenCanvas(P,b):Ha("canvas")}function _(P,b,V){let J=1;const tt=wt(P);if((tt.width>V||tt.height>V)&&(J=V/Math.max(tt.width,tt.height)),J<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){const Z=Math.floor(J*tt.width),St=Math.floor(J*tt.height);u===void 0&&(u=m(Z,St));const ct=b?m(Z,St):u;return ct.width=Z,ct.height=St,ct.getContext("2d").drawImage(P,0,0,Z,St),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+Z+"x"+St+")."),ct}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),P;return P}function g(P){return P.generateMipmaps}function p(P){n.generateMipmap(P)}function M(P){return P.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?n.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function S(P,b,V,J,tt=!1){if(P!==null){if(n[P]!==void 0)return n[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Z=b;if(b===n.RED&&(V===n.FLOAT&&(Z=n.R32F),V===n.HALF_FLOAT&&(Z=n.R16F),V===n.UNSIGNED_BYTE&&(Z=n.R8)),b===n.RED_INTEGER&&(V===n.UNSIGNED_BYTE&&(Z=n.R8UI),V===n.UNSIGNED_SHORT&&(Z=n.R16UI),V===n.UNSIGNED_INT&&(Z=n.R32UI),V===n.BYTE&&(Z=n.R8I),V===n.SHORT&&(Z=n.R16I),V===n.INT&&(Z=n.R32I)),b===n.RG&&(V===n.FLOAT&&(Z=n.RG32F),V===n.HALF_FLOAT&&(Z=n.RG16F),V===n.UNSIGNED_BYTE&&(Z=n.RG8)),b===n.RG_INTEGER&&(V===n.UNSIGNED_BYTE&&(Z=n.RG8UI),V===n.UNSIGNED_SHORT&&(Z=n.RG16UI),V===n.UNSIGNED_INT&&(Z=n.RG32UI),V===n.BYTE&&(Z=n.RG8I),V===n.SHORT&&(Z=n.RG16I),V===n.INT&&(Z=n.RG32I)),b===n.RGB_INTEGER&&(V===n.UNSIGNED_BYTE&&(Z=n.RGB8UI),V===n.UNSIGNED_SHORT&&(Z=n.RGB16UI),V===n.UNSIGNED_INT&&(Z=n.RGB32UI),V===n.BYTE&&(Z=n.RGB8I),V===n.SHORT&&(Z=n.RGB16I),V===n.INT&&(Z=n.RGB32I)),b===n.RGBA_INTEGER&&(V===n.UNSIGNED_BYTE&&(Z=n.RGBA8UI),V===n.UNSIGNED_SHORT&&(Z=n.RGBA16UI),V===n.UNSIGNED_INT&&(Z=n.RGBA32UI),V===n.BYTE&&(Z=n.RGBA8I),V===n.SHORT&&(Z=n.RGBA16I),V===n.INT&&(Z=n.RGBA32I)),b===n.RGB&&V===n.UNSIGNED_INT_5_9_9_9_REV&&(Z=n.RGB9_E5),b===n.RGBA){const St=tt?ao:Kt.getTransfer(J);V===n.FLOAT&&(Z=n.RGBA32F),V===n.HALF_FLOAT&&(Z=n.RGBA16F),V===n.UNSIGNED_BYTE&&(Z=St===ce?n.SRGB8_ALPHA8:n.RGBA8),V===n.UNSIGNED_SHORT_4_4_4_4&&(Z=n.RGBA4),V===n.UNSIGNED_SHORT_5_5_5_1&&(Z=n.RGB5_A1)}return(Z===n.R16F||Z===n.R32F||Z===n.RG16F||Z===n.RG32F||Z===n.RGBA16F||Z===n.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function x(P,b){let V;return P?b===null||b===Ji||b===Wr?V=n.DEPTH24_STENCIL8:b===kn?V=n.DEPTH32F_STENCIL8:b===Rs&&(V=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Ji||b===Wr?V=n.DEPTH_COMPONENT24:b===kn?V=n.DEPTH_COMPONENT32F:b===Rs&&(V=n.DEPTH_COMPONENT16),V}function T(P,b){return g(P)===!0||P.isFramebufferTexture&&P.minFilter!==ln&&P.minFilter!==Bn?Math.log2(Math.max(b.width,b.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?b.mipmaps.length:1}function E(P){const b=P.target;b.removeEventListener("dispose",E),C(b),b.isVideoTexture&&h.delete(b)}function A(P){const b=P.target;b.removeEventListener("dispose",A),y(b)}function C(P){const b=i.get(P);if(b.__webglInit===void 0)return;const V=P.source,J=f.get(V);if(J){const tt=J[b.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&v(P),Object.keys(J).length===0&&f.delete(V)}i.remove(P)}function v(P){const b=i.get(P);n.deleteTexture(b.__webglTexture);const V=P.source,J=f.get(V);delete J[b.__cacheKey],a.memory.textures--}function y(P){const b=i.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),i.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(b.__webglFramebuffer[J]))for(let tt=0;tt<b.__webglFramebuffer[J].length;tt++)n.deleteFramebuffer(b.__webglFramebuffer[J][tt]);else n.deleteFramebuffer(b.__webglFramebuffer[J]);b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer[J])}else{if(Array.isArray(b.__webglFramebuffer))for(let J=0;J<b.__webglFramebuffer.length;J++)n.deleteFramebuffer(b.__webglFramebuffer[J]);else n.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&n.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&n.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let J=0;J<b.__webglColorRenderbuffer.length;J++)b.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(b.__webglColorRenderbuffer[J]);b.__webglDepthRenderbuffer&&n.deleteRenderbuffer(b.__webglDepthRenderbuffer)}const V=P.textures;for(let J=0,tt=V.length;J<tt;J++){const Z=i.get(V[J]);Z.__webglTexture&&(n.deleteTexture(Z.__webglTexture),a.memory.textures--),i.remove(V[J])}i.remove(P)}let R=0;function I(){R=0}function N(){const P=R;return P>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+r.maxTextures),R+=1,P}function j(P){const b=[];return b.push(P.wrapS),b.push(P.wrapT),b.push(P.wrapR||0),b.push(P.magFilter),b.push(P.minFilter),b.push(P.anisotropy),b.push(P.internalFormat),b.push(P.format),b.push(P.type),b.push(P.generateMipmaps),b.push(P.premultiplyAlpha),b.push(P.flipY),b.push(P.unpackAlignment),b.push(P.colorSpace),b.join()}function q(P,b){const V=i.get(P);if(P.isVideoTexture&&At(P),P.isRenderTargetTexture===!1&&P.version>0&&V.__version!==P.version){const J=P.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{K(V,P,b);return}}e.bindTexture(n.TEXTURE_2D,V.__webglTexture,n.TEXTURE0+b)}function k(P,b){const V=i.get(P);if(P.version>0&&V.__version!==P.version){K(V,P,b);return}e.bindTexture(n.TEXTURE_2D_ARRAY,V.__webglTexture,n.TEXTURE0+b)}function $(P,b){const V=i.get(P);if(P.version>0&&V.__version!==P.version){K(V,P,b);return}e.bindTexture(n.TEXTURE_3D,V.__webglTexture,n.TEXTURE0+b)}function G(P,b){const V=i.get(P);if(P.version>0&&V.__version!==P.version){it(V,P,b);return}e.bindTexture(n.TEXTURE_CUBE_MAP,V.__webglTexture,n.TEXTURE0+b)}const rt={[pc]:n.REPEAT,[Yi]:n.CLAMP_TO_EDGE,[mc]:n.MIRRORED_REPEAT},lt={[ln]:n.NEAREST,[$d]:n.NEAREST_MIPMAP_NEAREST,[$s]:n.NEAREST_MIPMAP_LINEAR,[Bn]:n.LINEAR,[Mo]:n.LINEAR_MIPMAP_NEAREST,[$i]:n.LINEAR_MIPMAP_LINEAR},Mt={[Qd]:n.NEVER,[sp]:n.ALWAYS,[tp]:n.LESS,[ju]:n.LEQUAL,[ep]:n.EQUAL,[rp]:n.GEQUAL,[np]:n.GREATER,[ip]:n.NOTEQUAL};function Ut(P,b){if(b.type===kn&&t.has("OES_texture_float_linear")===!1&&(b.magFilter===Bn||b.magFilter===Mo||b.magFilter===$s||b.magFilter===$i||b.minFilter===Bn||b.minFilter===Mo||b.minFilter===$s||b.minFilter===$i)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(P,n.TEXTURE_WRAP_S,rt[b.wrapS]),n.texParameteri(P,n.TEXTURE_WRAP_T,rt[b.wrapT]),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,rt[b.wrapR]),n.texParameteri(P,n.TEXTURE_MAG_FILTER,lt[b.magFilter]),n.texParameteri(P,n.TEXTURE_MIN_FILTER,lt[b.minFilter]),b.compareFunction&&(n.texParameteri(P,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(P,n.TEXTURE_COMPARE_FUNC,Mt[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===ln||b.minFilter!==$s&&b.minFilter!==$i||b.type===kn&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||i.get(b).__currentAnisotropy){const V=t.get("EXT_texture_filter_anisotropic");n.texParameterf(P,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,r.getMaxAnisotropy())),i.get(b).__currentAnisotropy=b.anisotropy}}}function le(P,b){let V=!1;P.__webglInit===void 0&&(P.__webglInit=!0,b.addEventListener("dispose",E));const J=b.source;let tt=f.get(J);tt===void 0&&(tt={},f.set(J,tt));const Z=j(b);if(Z!==P.__cacheKey){tt[Z]===void 0&&(tt[Z]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,V=!0),tt[Z].usedTimes++;const St=tt[P.__cacheKey];St!==void 0&&(tt[P.__cacheKey].usedTimes--,St.usedTimes===0&&v(b)),P.__cacheKey=Z,P.__webglTexture=tt[Z].texture}return V}function K(P,b,V){let J=n.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(J=n.TEXTURE_2D_ARRAY),b.isData3DTexture&&(J=n.TEXTURE_3D);const tt=le(P,b),Z=b.source;e.bindTexture(J,P.__webglTexture,n.TEXTURE0+V);const St=i.get(Z);if(Z.version!==St.__version||tt===!0){e.activeTexture(n.TEXTURE0+V);const ct=Kt.getPrimaries(Kt.workingColorSpace),dt=b.colorSpace===Mi?null:Kt.getPrimaries(b.colorSpace),$t=b.colorSpace===Mi||ct===dt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,$t);let et=_(b.image,!1,r.maxTextureSize);et=ge(b,et);const pt=s.convert(b.format,b.colorSpace),Rt=s.convert(b.type);let Pt=S(b.internalFormat,pt,Rt,b.colorSpace,b.isVideoTexture);Ut(J,b);let mt;const qt=b.mipmaps,Bt=b.isVideoTexture!==!0,de=St.__version===void 0||tt===!0,U=Z.dataReady,at=T(b,et);if(b.isDepthTexture)Pt=x(b.format===Xr,b.type),de&&(Bt?e.texStorage2D(n.TEXTURE_2D,1,Pt,et.width,et.height):e.texImage2D(n.TEXTURE_2D,0,Pt,et.width,et.height,0,pt,Rt,null));else if(b.isDataTexture)if(qt.length>0){Bt&&de&&e.texStorage2D(n.TEXTURE_2D,at,Pt,qt[0].width,qt[0].height);for(let Y=0,Q=qt.length;Y<Q;Y++)mt=qt[Y],Bt?U&&e.texSubImage2D(n.TEXTURE_2D,Y,0,0,mt.width,mt.height,pt,Rt,mt.data):e.texImage2D(n.TEXTURE_2D,Y,Pt,mt.width,mt.height,0,pt,Rt,mt.data);b.generateMipmaps=!1}else Bt?(de&&e.texStorage2D(n.TEXTURE_2D,at,Pt,et.width,et.height),U&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,et.width,et.height,pt,Rt,et.data)):e.texImage2D(n.TEXTURE_2D,0,Pt,et.width,et.height,0,pt,Rt,et.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Bt&&de&&e.texStorage3D(n.TEXTURE_2D_ARRAY,at,Pt,qt[0].width,qt[0].height,et.depth);for(let Y=0,Q=qt.length;Y<Q;Y++)if(mt=qt[Y],b.format!==Dn)if(pt!==null)if(Bt){if(U)if(b.layerUpdates.size>0){const ft=Kh(mt.width,mt.height,b.format,b.type);for(const ht of b.layerUpdates){const Ft=mt.data.subarray(ht*ft/mt.data.BYTES_PER_ELEMENT,(ht+1)*ft/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Y,0,0,ht,mt.width,mt.height,1,pt,Ft)}b.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,Y,0,0,0,mt.width,mt.height,et.depth,pt,mt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,Y,Pt,mt.width,mt.height,et.depth,0,mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Bt?U&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,Y,0,0,0,mt.width,mt.height,et.depth,pt,Rt,mt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,Y,Pt,mt.width,mt.height,et.depth,0,pt,Rt,mt.data)}else{Bt&&de&&e.texStorage2D(n.TEXTURE_2D,at,Pt,qt[0].width,qt[0].height);for(let Y=0,Q=qt.length;Y<Q;Y++)mt=qt[Y],b.format!==Dn?pt!==null?Bt?U&&e.compressedTexSubImage2D(n.TEXTURE_2D,Y,0,0,mt.width,mt.height,pt,mt.data):e.compressedTexImage2D(n.TEXTURE_2D,Y,Pt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Bt?U&&e.texSubImage2D(n.TEXTURE_2D,Y,0,0,mt.width,mt.height,pt,Rt,mt.data):e.texImage2D(n.TEXTURE_2D,Y,Pt,mt.width,mt.height,0,pt,Rt,mt.data)}else if(b.isDataArrayTexture)if(Bt){if(de&&e.texStorage3D(n.TEXTURE_2D_ARRAY,at,Pt,et.width,et.height,et.depth),U)if(b.layerUpdates.size>0){const Y=Kh(et.width,et.height,b.format,b.type);for(const Q of b.layerUpdates){const ft=et.data.subarray(Q*Y/et.data.BYTES_PER_ELEMENT,(Q+1)*Y/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Q,et.width,et.height,1,pt,Rt,ft)}b.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,pt,Rt,et.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Pt,et.width,et.height,et.depth,0,pt,Rt,et.data);else if(b.isData3DTexture)Bt?(de&&e.texStorage3D(n.TEXTURE_3D,at,Pt,et.width,et.height,et.depth),U&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,pt,Rt,et.data)):e.texImage3D(n.TEXTURE_3D,0,Pt,et.width,et.height,et.depth,0,pt,Rt,et.data);else if(b.isFramebufferTexture){if(de)if(Bt)e.texStorage2D(n.TEXTURE_2D,at,Pt,et.width,et.height);else{let Y=et.width,Q=et.height;for(let ft=0;ft<at;ft++)e.texImage2D(n.TEXTURE_2D,ft,Pt,Y,Q,0,pt,Rt,null),Y>>=1,Q>>=1}}else if(qt.length>0){if(Bt&&de){const Y=wt(qt[0]);e.texStorage2D(n.TEXTURE_2D,at,Pt,Y.width,Y.height)}for(let Y=0,Q=qt.length;Y<Q;Y++)mt=qt[Y],Bt?U&&e.texSubImage2D(n.TEXTURE_2D,Y,0,0,pt,Rt,mt):e.texImage2D(n.TEXTURE_2D,Y,Pt,pt,Rt,mt);b.generateMipmaps=!1}else if(Bt){if(de){const Y=wt(et);e.texStorage2D(n.TEXTURE_2D,at,Pt,Y.width,Y.height)}U&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,pt,Rt,et)}else e.texImage2D(n.TEXTURE_2D,0,Pt,pt,Rt,et);g(b)&&p(J),St.__version=Z.version,b.onUpdate&&b.onUpdate(b)}P.__version=b.version}function it(P,b,V){if(b.image.length!==6)return;const J=le(P,b),tt=b.source;e.bindTexture(n.TEXTURE_CUBE_MAP,P.__webglTexture,n.TEXTURE0+V);const Z=i.get(tt);if(tt.version!==Z.__version||J===!0){e.activeTexture(n.TEXTURE0+V);const St=Kt.getPrimaries(Kt.workingColorSpace),ct=b.colorSpace===Mi?null:Kt.getPrimaries(b.colorSpace),dt=b.colorSpace===Mi||St===ct?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,b.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,b.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,dt);const $t=b.isCompressedTexture||b.image[0].isCompressedTexture,et=b.image[0]&&b.image[0].isDataTexture,pt=[];for(let Q=0;Q<6;Q++)!$t&&!et?pt[Q]=_(b.image[Q],!0,r.maxCubemapSize):pt[Q]=et?b.image[Q].image:b.image[Q],pt[Q]=ge(b,pt[Q]);const Rt=pt[0],Pt=s.convert(b.format,b.colorSpace),mt=s.convert(b.type),qt=S(b.internalFormat,Pt,mt,b.colorSpace),Bt=b.isVideoTexture!==!0,de=Z.__version===void 0||J===!0,U=tt.dataReady;let at=T(b,Rt);Ut(n.TEXTURE_CUBE_MAP,b);let Y;if($t){Bt&&de&&e.texStorage2D(n.TEXTURE_CUBE_MAP,at,qt,Rt.width,Rt.height);for(let Q=0;Q<6;Q++){Y=pt[Q].mipmaps;for(let ft=0;ft<Y.length;ft++){const ht=Y[ft];b.format!==Dn?Pt!==null?Bt?U&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ft,0,0,ht.width,ht.height,Pt,ht.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ft,qt,ht.width,ht.height,0,ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Bt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ft,0,0,ht.width,ht.height,Pt,mt,ht.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ft,qt,ht.width,ht.height,0,Pt,mt,ht.data)}}}else{if(Y=b.mipmaps,Bt&&de){Y.length>0&&at++;const Q=wt(pt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,at,qt,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(et){Bt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,pt[Q].width,pt[Q].height,Pt,mt,pt[Q].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,qt,pt[Q].width,pt[Q].height,0,Pt,mt,pt[Q].data);for(let ft=0;ft<Y.length;ft++){const Ft=Y[ft].image[Q].image;Bt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ft+1,0,0,Ft.width,Ft.height,Pt,mt,Ft.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ft+1,qt,Ft.width,Ft.height,0,Pt,mt,Ft.data)}}else{Bt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,Pt,mt,pt[Q]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,qt,Pt,mt,pt[Q]);for(let ft=0;ft<Y.length;ft++){const ht=Y[ft];Bt?U&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ft+1,0,0,Pt,mt,ht.image[Q]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ft+1,qt,Pt,mt,ht.image[Q])}}}g(b)&&p(n.TEXTURE_CUBE_MAP),Z.__version=tt.version,b.onUpdate&&b.onUpdate(b)}P.__version=b.version}function yt(P,b,V,J,tt,Z){const St=s.convert(V.format,V.colorSpace),ct=s.convert(V.type),dt=S(V.internalFormat,St,ct,V.colorSpace),$t=i.get(b),et=i.get(V);if(et.__renderTarget=b,!$t.__hasExternalTextures){const pt=Math.max(1,b.width>>Z),Rt=Math.max(1,b.height>>Z);tt===n.TEXTURE_3D||tt===n.TEXTURE_2D_ARRAY?e.texImage3D(tt,Z,dt,pt,Rt,b.depth,0,St,ct,null):e.texImage2D(tt,Z,dt,pt,Rt,0,St,ct,null)}e.bindFramebuffer(n.FRAMEBUFFER,P),Xt(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,tt,et.__webglTexture,0,Wt(b)):(tt===n.TEXTURE_2D||tt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,J,tt,et.__webglTexture,Z),e.bindFramebuffer(n.FRAMEBUFFER,null)}function ot(P,b,V){if(n.bindRenderbuffer(n.RENDERBUFFER,P),b.depthBuffer){const J=b.depthTexture,tt=J&&J.isDepthTexture?J.type:null,Z=x(b.stencilBuffer,tt),St=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ct=Wt(b);Xt(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ct,Z,b.width,b.height):V?n.renderbufferStorageMultisample(n.RENDERBUFFER,ct,Z,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,Z,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,St,n.RENDERBUFFER,P)}else{const J=b.textures;for(let tt=0;tt<J.length;tt++){const Z=J[tt],St=s.convert(Z.format,Z.colorSpace),ct=s.convert(Z.type),dt=S(Z.internalFormat,St,ct,Z.colorSpace),$t=Wt(b);V&&Xt(b)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,$t,dt,b.width,b.height):Xt(b)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,$t,dt,b.width,b.height):n.renderbufferStorage(n.RENDERBUFFER,dt,b.width,b.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function Ct(P,b){if(b&&b.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,P),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const J=i.get(b.depthTexture);J.__renderTarget=b,(!J.__webglTexture||b.depthTexture.image.width!==b.width||b.depthTexture.image.height!==b.height)&&(b.depthTexture.image.width=b.width,b.depthTexture.image.height=b.height,b.depthTexture.needsUpdate=!0),q(b.depthTexture,0);const tt=J.__webglTexture,Z=Wt(b);if(b.depthTexture.format===Or)Xt(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,tt,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,tt,0);else if(b.depthTexture.format===Xr)Xt(b)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,tt,0,Z):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,tt,0);else throw new Error("Unknown depthTexture format")}function Nt(P){const b=i.get(P),V=P.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==P.depthTexture){const J=P.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),J){const tt=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,J.removeEventListener("dispose",tt)};J.addEventListener("dispose",tt),b.__depthDisposeCallback=tt}b.__boundDepthTexture=J}if(P.depthTexture&&!b.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");Ct(b.__webglFramebuffer,P)}else if(V){b.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer[J]),b.__webglDepthbuffer[J]===void 0)b.__webglDepthbuffer[J]=n.createRenderbuffer(),ot(b.__webglDepthbuffer[J],P,!1);else{const tt=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Z=b.__webglDepthbuffer[J];n.bindRenderbuffer(n.RENDERBUFFER,Z),n.framebufferRenderbuffer(n.FRAMEBUFFER,tt,n.RENDERBUFFER,Z)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=n.createRenderbuffer(),ot(b.__webglDepthbuffer,P,!1);else{const J=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,tt=b.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,tt),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,tt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function Vt(P,b,V){const J=i.get(P);b!==void 0&&yt(J.__webglFramebuffer,P,P.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),V!==void 0&&Nt(P)}function ye(P){const b=P.texture,V=i.get(P),J=i.get(b);P.addEventListener("dispose",A);const tt=P.textures,Z=P.isWebGLCubeRenderTarget===!0,St=tt.length>1;if(St||(J.__webglTexture===void 0&&(J.__webglTexture=n.createTexture()),J.__version=b.version,a.memory.textures++),Z){V.__webglFramebuffer=[];for(let ct=0;ct<6;ct++)if(b.mipmaps&&b.mipmaps.length>0){V.__webglFramebuffer[ct]=[];for(let dt=0;dt<b.mipmaps.length;dt++)V.__webglFramebuffer[ct][dt]=n.createFramebuffer()}else V.__webglFramebuffer[ct]=n.createFramebuffer()}else{if(b.mipmaps&&b.mipmaps.length>0){V.__webglFramebuffer=[];for(let ct=0;ct<b.mipmaps.length;ct++)V.__webglFramebuffer[ct]=n.createFramebuffer()}else V.__webglFramebuffer=n.createFramebuffer();if(St)for(let ct=0,dt=tt.length;ct<dt;ct++){const $t=i.get(tt[ct]);$t.__webglTexture===void 0&&($t.__webglTexture=n.createTexture(),a.memory.textures++)}if(P.samples>0&&Xt(P)===!1){V.__webglMultisampledFramebuffer=n.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ct=0;ct<tt.length;ct++){const dt=tt[ct];V.__webglColorRenderbuffer[ct]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,V.__webglColorRenderbuffer[ct]);const $t=s.convert(dt.format,dt.colorSpace),et=s.convert(dt.type),pt=S(dt.internalFormat,$t,et,dt.colorSpace,P.isXRRenderTarget===!0),Rt=Wt(P);n.renderbufferStorageMultisample(n.RENDERBUFFER,Rt,pt,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.RENDERBUFFER,V.__webglColorRenderbuffer[ct])}n.bindRenderbuffer(n.RENDERBUFFER,null),P.depthBuffer&&(V.__webglDepthRenderbuffer=n.createRenderbuffer(),ot(V.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(Z){e.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture),Ut(n.TEXTURE_CUBE_MAP,b);for(let ct=0;ct<6;ct++)if(b.mipmaps&&b.mipmaps.length>0)for(let dt=0;dt<b.mipmaps.length;dt++)yt(V.__webglFramebuffer[ct][dt],P,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,dt);else yt(V.__webglFramebuffer[ct],P,b,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0);g(b)&&p(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(St){for(let ct=0,dt=tt.length;ct<dt;ct++){const $t=tt[ct],et=i.get($t);e.bindTexture(n.TEXTURE_2D,et.__webglTexture),Ut(n.TEXTURE_2D,$t),yt(V.__webglFramebuffer,P,$t,n.COLOR_ATTACHMENT0+ct,n.TEXTURE_2D,0),g($t)&&p(n.TEXTURE_2D)}e.unbindTexture()}else{let ct=n.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ct=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(ct,J.__webglTexture),Ut(ct,b),b.mipmaps&&b.mipmaps.length>0)for(let dt=0;dt<b.mipmaps.length;dt++)yt(V.__webglFramebuffer[dt],P,b,n.COLOR_ATTACHMENT0,ct,dt);else yt(V.__webglFramebuffer,P,b,n.COLOR_ATTACHMENT0,ct,0);g(b)&&p(ct),e.unbindTexture()}P.depthBuffer&&Nt(P)}function Yt(P){const b=P.textures;for(let V=0,J=b.length;V<J;V++){const tt=b[V];if(g(tt)){const Z=M(P),St=i.get(tt).__webglTexture;e.bindTexture(Z,St),p(Z),e.unbindTexture()}}}const Te=[],B=[];function fn(P){if(P.samples>0){if(Xt(P)===!1){const b=P.textures,V=P.width,J=P.height;let tt=n.COLOR_BUFFER_BIT;const Z=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,St=i.get(P),ct=b.length>1;if(ct)for(let dt=0;dt<b.length;dt++)e.bindFramebuffer(n.FRAMEBUFFER,St.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+dt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,St.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+dt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,St.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,St.__webglFramebuffer);for(let dt=0;dt<b.length;dt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(tt|=n.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(tt|=n.STENCIL_BUFFER_BIT)),ct){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,St.__webglColorRenderbuffer[dt]);const $t=i.get(b[dt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,$t,0)}n.blitFramebuffer(0,0,V,J,0,0,V,J,tt,n.NEAREST),c===!0&&(Te.length=0,B.length=0,Te.push(n.COLOR_ATTACHMENT0+dt),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Te.push(Z),B.push(Z),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,B)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Te))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ct)for(let dt=0;dt<b.length;dt++){e.bindFramebuffer(n.FRAMEBUFFER,St.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+dt,n.RENDERBUFFER,St.__webglColorRenderbuffer[dt]);const $t=i.get(b[dt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,St.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+dt,n.TEXTURE_2D,$t,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,St.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){const b=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[b])}}}function Wt(P){return Math.min(r.maxSamples,P.samples)}function Xt(P){const b=i.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function At(P){const b=a.render.frame;h.get(P)!==b&&(h.set(P,b),P.update())}function ge(P,b){const V=P.colorSpace,J=P.format,tt=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||V!==Kr&&V!==Mi&&(Kt.getTransfer(V)===ce?(J!==Dn||tt!==oi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),b}function wt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=N,this.resetTextureUnits=I,this.setTexture2D=q,this.setTexture2DArray=k,this.setTexture3D=$,this.setTextureCube=G,this.rebindTextures=Vt,this.setupRenderTarget=ye,this.updateRenderTargetMipmap=Yt,this.updateMultisampleRenderTarget=fn,this.setupDepthRenderbuffer=Nt,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=Xt}function wx(n,t){function e(i,r=Mi){let s;const a=Kt.getTransfer(r);if(i===oi)return n.UNSIGNED_BYTE;if(i===fl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===dl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===ku)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Ou)return n.BYTE;if(i===Bu)return n.SHORT;if(i===Rs)return n.UNSIGNED_SHORT;if(i===ul)return n.INT;if(i===Ji)return n.UNSIGNED_INT;if(i===kn)return n.FLOAT;if(i===Bs)return n.HALF_FLOAT;if(i===Hu)return n.ALPHA;if(i===Vu)return n.RGB;if(i===Dn)return n.RGBA;if(i===Gu)return n.LUMINANCE;if(i===Wu)return n.LUMINANCE_ALPHA;if(i===Or)return n.DEPTH_COMPONENT;if(i===Xr)return n.DEPTH_STENCIL;if(i===pl)return n.RED;if(i===ml)return n.RED_INTEGER;if(i===Xu)return n.RG;if(i===gl)return n.RG_INTEGER;if(i===_l)return n.RGBA_INTEGER;if(i===Aa||i===Ra||i===Ca||i===Pa)if(a===ce)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===Aa)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Ra)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Ca)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Pa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===Aa)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Ra)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Ca)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Pa)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===gc||i===_c||i===xc||i===vc)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===gc)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===_c)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===xc)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===vc)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Mc||i===yc||i===Sc)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===Mc||i===yc)return a===ce?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===Sc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===bc||i===Ec||i===wc||i===Tc||i===Ac||i===Rc||i===Cc||i===Pc||i===Lc||i===Dc||i===Ic||i===Uc||i===Nc||i===Fc)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===bc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ec)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===wc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Tc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ac)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Rc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Cc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Pc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Lc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Dc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Ic)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Uc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===Nc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Fc)return a===ce?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===La||i===zc||i===Oc)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===La)return a===ce?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===zc)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Oc)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===qu||i===Bc||i===kc||i===Hc)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===La)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Bc)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===kc)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Hc)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Wr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}class Tx extends An{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Pe extends be{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Ax={type:"move"};class jo{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Pe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Pe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Pe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let r=null,s=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,i),p=this._getHandJoint(l,_);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,m=.005;l.inputState.pinching&&f>d+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(r=e.getPose(t.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Ax)))}return o!==null&&(o.visible=r!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Pe;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const Rx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Cx=`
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

}`;class Px{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){const r=new je,s=t.properties.get(r);s.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Ci({vertexShader:Rx,fragmentShader:Cx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new oe(new or(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Lx extends Jr{constructor(t,e){super();const i=this;let r=null,s=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,m=null;const _=new Px,g=e.getContextAttributes();let p=null,M=null;const S=[],x=[],T=new Ht;let E=null;const A=new An;A.viewport=new we;const C=new An;C.viewport=new we;const v=[A,C],y=new Tx;let R=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let it=S[K];return it===void 0&&(it=new jo,S[K]=it),it.getTargetRaySpace()},this.getControllerGrip=function(K){let it=S[K];return it===void 0&&(it=new jo,S[K]=it),it.getGripSpace()},this.getHand=function(K){let it=S[K];return it===void 0&&(it=new jo,S[K]=it),it.getHandSpace()};function N(K){const it=x.indexOf(K.inputSource);if(it===-1)return;const yt=S[it];yt!==void 0&&(yt.update(K.inputSource,K.frame,l||a),yt.dispatchEvent({type:K.type,data:K.inputSource}))}function j(){r.removeEventListener("select",N),r.removeEventListener("selectstart",N),r.removeEventListener("selectend",N),r.removeEventListener("squeeze",N),r.removeEventListener("squeezestart",N),r.removeEventListener("squeezeend",N),r.removeEventListener("end",j),r.removeEventListener("inputsourceschange",q);for(let K=0;K<S.length;K++){const it=x[K];it!==null&&(x[K]=null,S[K].disconnect(it))}R=null,I=null,_.reset(),t.setRenderTarget(p),d=null,f=null,u=null,r=null,M=null,le.stop(),i.isPresenting=!1,t.setPixelRatio(E),t.setSize(T.width,T.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){s=K,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(K){l=K},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(K){if(r=K,r!==null){if(p=t.getRenderTarget(),r.addEventListener("select",N),r.addEventListener("selectstart",N),r.addEventListener("selectend",N),r.addEventListener("squeeze",N),r.addEventListener("squeezestart",N),r.addEventListener("squeezeend",N),r.addEventListener("end",j),r.addEventListener("inputsourceschange",q),g.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(T),r.renderState.layers===void 0){const it={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(r,e,it),r.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),M=new Qi(d.framebufferWidth,d.framebufferHeight,{format:Dn,type:oi,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let it=null,yt=null,ot=null;g.depth&&(ot=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,it=g.stencil?Xr:Or,yt=g.stencil?Wr:Ji);const Ct={colorFormat:e.RGBA8,depthFormat:ot,scaleFactor:s};u=new XRWebGLBinding(r,e),f=u.createProjectionLayer(Ct),r.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),M=new Qi(f.textureWidth,f.textureHeight,{format:Dn,type:oi,depthTexture:new rf(f.textureWidth,f.textureHeight,yt,void 0,void 0,void 0,void 0,void 0,void 0,it),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await r.requestReferenceSpace(o),le.setContext(r),le.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function q(K){for(let it=0;it<K.removed.length;it++){const yt=K.removed[it],ot=x.indexOf(yt);ot>=0&&(x[ot]=null,S[ot].disconnect(yt))}for(let it=0;it<K.added.length;it++){const yt=K.added[it];let ot=x.indexOf(yt);if(ot===-1){for(let Nt=0;Nt<S.length;Nt++)if(Nt>=x.length){x.push(yt),ot=Nt;break}else if(x[Nt]===null){x[Nt]=yt,ot=Nt;break}if(ot===-1)break}const Ct=S[ot];Ct&&Ct.connect(yt)}}const k=new F,$=new F;function G(K,it,yt){k.setFromMatrixPosition(it.matrixWorld),$.setFromMatrixPosition(yt.matrixWorld);const ot=k.distanceTo($),Ct=it.projectionMatrix.elements,Nt=yt.projectionMatrix.elements,Vt=Ct[14]/(Ct[10]-1),ye=Ct[14]/(Ct[10]+1),Yt=(Ct[9]+1)/Ct[5],Te=(Ct[9]-1)/Ct[5],B=(Ct[8]-1)/Ct[0],fn=(Nt[8]+1)/Nt[0],Wt=Vt*B,Xt=Vt*fn,At=ot/(-B+fn),ge=At*-B;if(it.matrixWorld.decompose(K.position,K.quaternion,K.scale),K.translateX(ge),K.translateZ(At),K.matrixWorld.compose(K.position,K.quaternion,K.scale),K.matrixWorldInverse.copy(K.matrixWorld).invert(),Ct[10]===-1)K.projectionMatrix.copy(it.projectionMatrix),K.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{const wt=Vt+At,P=ye+At,b=Wt-ge,V=Xt+(ot-ge),J=Yt*ye/P*wt,tt=Te*ye/P*wt;K.projectionMatrix.makePerspective(b,V,J,tt,wt,P),K.projectionMatrixInverse.copy(K.projectionMatrix).invert()}}function rt(K,it){it===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(it.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(r===null)return;let it=K.near,yt=K.far;_.texture!==null&&(_.depthNear>0&&(it=_.depthNear),_.depthFar>0&&(yt=_.depthFar)),y.near=C.near=A.near=it,y.far=C.far=A.far=yt,(R!==y.near||I!==y.far)&&(r.updateRenderState({depthNear:y.near,depthFar:y.far}),R=y.near,I=y.far),A.layers.mask=K.layers.mask|2,C.layers.mask=K.layers.mask|4,y.layers.mask=A.layers.mask|C.layers.mask;const ot=K.parent,Ct=y.cameras;rt(y,ot);for(let Nt=0;Nt<Ct.length;Nt++)rt(Ct[Nt],ot);Ct.length===2?G(y,A,C):y.projectionMatrix.copy(A.projectionMatrix),lt(K,y,ot)};function lt(K,it,yt){yt===null?K.matrix.copy(it.matrixWorld):(K.matrix.copy(yt.matrixWorld),K.matrix.invert(),K.matrix.multiply(it.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(it.projectionMatrix),K.projectionMatrixInverse.copy(it.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Cs*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(K){c=K,f!==null&&(f.fixedFoveation=K),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=K)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(y)};let Mt=null;function Ut(K,it){if(h=it.getViewerPose(l||a),m=it,h!==null){const yt=h.views;d!==null&&(t.setRenderTargetFramebuffer(M,d.framebuffer),t.setRenderTarget(M));let ot=!1;yt.length!==y.cameras.length&&(y.cameras.length=0,ot=!0);for(let Nt=0;Nt<yt.length;Nt++){const Vt=yt[Nt];let ye=null;if(d!==null)ye=d.getViewport(Vt);else{const Te=u.getViewSubImage(f,Vt);ye=Te.viewport,Nt===0&&(t.setRenderTargetTextures(M,Te.colorTexture,f.ignoreDepthValues?void 0:Te.depthStencilTexture),t.setRenderTarget(M))}let Yt=v[Nt];Yt===void 0&&(Yt=new An,Yt.layers.enable(Nt),Yt.viewport=new we,v[Nt]=Yt),Yt.matrix.fromArray(Vt.transform.matrix),Yt.matrix.decompose(Yt.position,Yt.quaternion,Yt.scale),Yt.projectionMatrix.fromArray(Vt.projectionMatrix),Yt.projectionMatrixInverse.copy(Yt.projectionMatrix).invert(),Yt.viewport.set(ye.x,ye.y,ye.width,ye.height),Nt===0&&(y.matrix.copy(Yt.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),ot===!0&&y.cameras.push(Yt)}const Ct=r.enabledFeatures;if(Ct&&Ct.includes("depth-sensing")){const Nt=u.getDepthInformation(yt[0]);Nt&&Nt.isValid&&Nt.texture&&_.init(t,Nt,r.renderState)}}for(let yt=0;yt<S.length;yt++){const ot=x[yt],Ct=S[yt];ot!==null&&Ct!==void 0&&Ct.update(ot,it,l||a)}Mt&&Mt(K,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),m=null}const le=new nf;le.setAnimationLoop(Ut),this.setAnimationLoop=function(K){Mt=K},this.dispose=function(){}}}const Hi=new Nn,Dx=new re;function Ix(n,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function i(g,p){p.color.getRGB(g.fogColor.value,Qu(n)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function r(g,p,M,S,x){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(g,p):p.isMeshToonMaterial?(s(g,p),u(g,p)):p.isMeshPhongMaterial?(s(g,p),h(g,p)):p.isMeshStandardMaterial?(s(g,p),f(g,p),p.isMeshPhysicalMaterial&&d(g,p,x)):p.isMeshMatcapMaterial?(s(g,p),m(g,p)):p.isMeshDepthMaterial?s(g,p):p.isMeshDistanceMaterial?(s(g,p),_(g,p)):p.isMeshNormalMaterial?s(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?c(g,p,M,S):p.isSpriteMaterial?l(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===Qe&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===Qe&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);const M=t.get(p),S=M.envMap,x=M.envMapRotation;S&&(g.envMap.value=S,Hi.copy(x),Hi.x*=-1,Hi.y*=-1,Hi.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Hi.y*=-1,Hi.z*=-1),g.envMapRotation.value.setFromMatrix4(Dx.makeRotationFromEuler(Hi)),g.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,M,S){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*M,g.scale.value=S*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function l(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function f(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function d(g,p,M){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Qe&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function _(g,p){const M=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function Ux(n,t,e,i){let r={},s={},a=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,S){const x=S.program;i.uniformBlockBinding(M,x)}function l(M,S){let x=r[M.id];x===void 0&&(m(M),x=h(M),r[M.id]=x,M.addEventListener("dispose",g));const T=S.program;i.updateUBOMapping(M,T);const E=t.render.frame;s[M.id]!==E&&(f(M),s[M.id]=E)}function h(M){const S=u();M.__bindingPointIndex=S;const x=n.createBuffer(),T=M.__size,E=M.usage;return n.bindBuffer(n.UNIFORM_BUFFER,x),n.bufferData(n.UNIFORM_BUFFER,T,E),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,S,x),x}function u(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(M){const S=r[M.id],x=M.uniforms,T=M.__cache;n.bindBuffer(n.UNIFORM_BUFFER,S);for(let E=0,A=x.length;E<A;E++){const C=Array.isArray(x[E])?x[E]:[x[E]];for(let v=0,y=C.length;v<y;v++){const R=C[v];if(d(R,E,v,T)===!0){const I=R.__offset,N=Array.isArray(R.value)?R.value:[R.value];let j=0;for(let q=0;q<N.length;q++){const k=N[q],$=_(k);typeof k=="number"||typeof k=="boolean"?(R.__data[0]=k,n.bufferSubData(n.UNIFORM_BUFFER,I+j,R.__data)):k.isMatrix3?(R.__data[0]=k.elements[0],R.__data[1]=k.elements[1],R.__data[2]=k.elements[2],R.__data[3]=0,R.__data[4]=k.elements[3],R.__data[5]=k.elements[4],R.__data[6]=k.elements[5],R.__data[7]=0,R.__data[8]=k.elements[6],R.__data[9]=k.elements[7],R.__data[10]=k.elements[8],R.__data[11]=0):(k.toArray(R.__data,j),j+=$.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,I,R.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function d(M,S,x,T){const E=M.value,A=S+"_"+x;if(T[A]===void 0)return typeof E=="number"||typeof E=="boolean"?T[A]=E:T[A]=E.clone(),!0;{const C=T[A];if(typeof E=="number"||typeof E=="boolean"){if(C!==E)return T[A]=E,!0}else if(C.equals(E)===!1)return C.copy(E),!0}return!1}function m(M){const S=M.uniforms;let x=0;const T=16;for(let A=0,C=S.length;A<C;A++){const v=Array.isArray(S[A])?S[A]:[S[A]];for(let y=0,R=v.length;y<R;y++){const I=v[y],N=Array.isArray(I.value)?I.value:[I.value];for(let j=0,q=N.length;j<q;j++){const k=N[j],$=_(k),G=x%T,rt=G%$.boundary,lt=G+rt;x+=rt,lt!==0&&T-lt<$.storage&&(x+=T-lt),I.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),I.__offset=x,x+=$.storage}}}const E=x%T;return E>0&&(x+=T-E),M.__size=x,M.__cache={},this}function _(M){const S={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(S.boundary=4,S.storage=4):M.isVector2?(S.boundary=8,S.storage=8):M.isVector3||M.isColor?(S.boundary=16,S.storage=12):M.isVector4?(S.boundary=16,S.storage=16):M.isMatrix3?(S.boundary=48,S.storage=48):M.isMatrix4?(S.boundary=64,S.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),S}function g(M){const S=M.target;S.removeEventListener("dispose",g);const x=a.indexOf(S.__bindingPointIndex);a.splice(x,1),n.deleteBuffer(r[S.id]),delete r[S.id],delete s[S.id]}function p(){for(const M in r)n.deleteBuffer(r[M]);a=[],r={},s={}}return{bind:c,update:l,dispose:p}}class Nx{constructor(t={}){const{canvas:e=bp(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=i.getContextAttributes().alpha}else d=a;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,p=null;const M=[],S=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=gn,this.toneMapping=Ei,this.toneMappingExposure=1;const x=this;let T=!1,E=0,A=0,C=null,v=-1,y=null;const R=new we,I=new we;let N=null;const j=new Dt(0);let q=0,k=e.width,$=e.height,G=1,rt=null,lt=null;const Mt=new we(0,0,k,$),Ut=new we(0,0,k,$);let le=!1;const K=new Sl;let it=!1,yt=!1;const ot=new re,Ct=new re,Nt=new F,Vt=new we,ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let Yt=!1;function Te(){return C===null?G:1}let B=i;function fn(w,z){return e.getContext(w,z)}try{const w={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ll}`),e.addEventListener("webglcontextlost",Q,!1),e.addEventListener("webglcontextrestored",ft,!1),e.addEventListener("webglcontextcreationerror",ht,!1),B===null){const z="webgl2";if(B=fn(z,w),B===null)throw fn(z)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let Wt,Xt,At,ge,wt,P,b,V,J,tt,Z,St,ct,dt,$t,et,pt,Rt,Pt,mt,qt,Bt,de,U;function at(){Wt=new kg(B),Wt.init(),Bt=new wx(B,Wt),Xt=new Ug(B,Wt,t,Bt),At=new Sx(B,Wt),Xt.reverseDepthBuffer&&f&&At.buffers.depth.setReversed(!0),ge=new Gg(B),wt=new ox,P=new Ex(B,Wt,At,wt,Xt,Bt,ge),b=new Fg(x),V=new Bg(x),J=new Zp(B),de=new Dg(B,J),tt=new Hg(B,J,ge,de),Z=new Xg(B,tt,J,ge),Pt=new Wg(B,Xt,P),et=new Ng(wt),St=new ax(x,b,V,Wt,Xt,de,et),ct=new Ix(x,wt),dt=new lx,$t=new mx(Wt),Rt=new Lg(x,b,V,At,Z,d,c),pt=new Mx(x,Z,Xt),U=new Ux(B,ge,Xt,At),mt=new Ig(B,Wt,ge),qt=new Vg(B,Wt,ge),ge.programs=St.programs,x.capabilities=Xt,x.extensions=Wt,x.properties=wt,x.renderLists=dt,x.shadowMap=pt,x.state=At,x.info=ge}at();const Y=new Lx(x,B);this.xr=Y,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const w=Wt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){const w=Wt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(w){w!==void 0&&(G=w,this.setSize(k,$,!1))},this.getSize=function(w){return w.set(k,$)},this.setSize=function(w,z,W=!0){if(Y.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=w,$=z,e.width=Math.floor(w*G),e.height=Math.floor(z*G),W===!0&&(e.style.width=w+"px",e.style.height=z+"px"),this.setViewport(0,0,w,z)},this.getDrawingBufferSize=function(w){return w.set(k*G,$*G).floor()},this.setDrawingBufferSize=function(w,z,W){k=w,$=z,G=W,e.width=Math.floor(w*W),e.height=Math.floor(z*W),this.setViewport(0,0,w,z)},this.getCurrentViewport=function(w){return w.copy(R)},this.getViewport=function(w){return w.copy(Mt)},this.setViewport=function(w,z,W,X){w.isVector4?Mt.set(w.x,w.y,w.z,w.w):Mt.set(w,z,W,X),At.viewport(R.copy(Mt).multiplyScalar(G).round())},this.getScissor=function(w){return w.copy(Ut)},this.setScissor=function(w,z,W,X){w.isVector4?Ut.set(w.x,w.y,w.z,w.w):Ut.set(w,z,W,X),At.scissor(I.copy(Ut).multiplyScalar(G).round())},this.getScissorTest=function(){return le},this.setScissorTest=function(w){At.setScissorTest(le=w)},this.setOpaqueSort=function(w){rt=w},this.setTransparentSort=function(w){lt=w},this.getClearColor=function(w){return w.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor.apply(Rt,arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha.apply(Rt,arguments)},this.clear=function(w=!0,z=!0,W=!0){let X=0;if(w){let O=!1;if(C!==null){const nt=C.texture.format;O=nt===_l||nt===gl||nt===ml}if(O){const nt=C.texture.type,ut=nt===oi||nt===Ji||nt===Rs||nt===Wr||nt===fl||nt===dl,_t=Rt.getClearColor(),xt=Rt.getClearAlpha(),Lt=_t.r,zt=_t.g,vt=_t.b;ut?(m[0]=Lt,m[1]=zt,m[2]=vt,m[3]=xt,B.clearBufferuiv(B.COLOR,0,m)):(_[0]=Lt,_[1]=zt,_[2]=vt,_[3]=xt,B.clearBufferiv(B.COLOR,0,_))}else X|=B.COLOR_BUFFER_BIT}z&&(X|=B.DEPTH_BUFFER_BIT),W&&(X|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(X)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Q,!1),e.removeEventListener("webglcontextrestored",ft,!1),e.removeEventListener("webglcontextcreationerror",ht,!1),dt.dispose(),$t.dispose(),wt.dispose(),b.dispose(),V.dispose(),Z.dispose(),de.dispose(),U.dispose(),St.dispose(),Y.dispose(),Y.removeEventListener("sessionstart",Vl),Y.removeEventListener("sessionend",Gl),Ni.stop()};function Q(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function ft(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;const w=ge.autoReset,z=pt.enabled,W=pt.autoUpdate,X=pt.needsUpdate,O=pt.type;at(),ge.autoReset=w,pt.enabled=z,pt.autoUpdate=W,pt.needsUpdate=X,pt.type=O}function ht(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Ft(w){const z=w.target;z.removeEventListener("dispose",Ft),Ee(z)}function Ee(w){Be(w),wt.remove(w)}function Be(w){const z=wt.get(w).programs;z!==void 0&&(z.forEach(function(W){St.releaseProgram(W)}),w.isShaderMaterial&&St.releaseShaderCache(w))}this.renderBufferDirect=function(w,z,W,X,O,nt){z===null&&(z=ye);const ut=O.isMesh&&O.matrixWorld.determinant()<0,_t=jf(w,z,W,X,O);At.setMaterial(X,ut);let xt=W.index,Lt=1;if(X.wireframe===!0){if(xt=tt.getWireframeAttribute(W),xt===void 0)return;Lt=2}const zt=W.drawRange,vt=W.attributes.position;let Jt=zt.start*Lt,pe=(zt.start+zt.count)*Lt;nt!==null&&(Jt=Math.max(Jt,nt.start*Lt),pe=Math.min(pe,(nt.start+nt.count)*Lt)),xt!==null?(Jt=Math.max(Jt,0),pe=Math.min(pe,xt.count)):vt!=null&&(Jt=Math.max(Jt,0),pe=Math.min(pe,vt.count));const _e=pe-Jt;if(_e<0||_e===1/0)return;de.setup(O,X,_t,W,xt);let $e,ne=mt;if(xt!==null&&($e=J.get(xt),ne=qt,ne.setIndex($e)),O.isMesh)X.wireframe===!0?(At.setLineWidth(X.wireframeLinewidth*Te()),ne.setMode(B.LINES)):ne.setMode(B.TRIANGLES);else if(O.isLine){let bt=X.linewidth;bt===void 0&&(bt=1),At.setLineWidth(bt*Te()),O.isLineSegments?ne.setMode(B.LINES):O.isLineLoop?ne.setMode(B.LINE_LOOP):ne.setMode(B.LINE_STRIP)}else O.isPoints?ne.setMode(B.POINTS):O.isSprite&&ne.setMode(B.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)ne.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(Wt.get("WEBGL_multi_draw"))ne.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{const bt=O._multiDrawStarts,Wn=O._multiDrawCounts,ie=O._multiDrawCount,yn=xt?J.get(xt).bytesPerElement:1,ur=wt.get(X).currentProgram.getUniforms();for(let en=0;en<ie;en++)ur.setValue(B,"_gl_DrawID",en),ne.render(bt[en]/yn,Wn[en])}else if(O.isInstancedMesh)ne.renderInstances(Jt,_e,O.count);else if(W.isInstancedBufferGeometry){const bt=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Wn=Math.min(W.instanceCount,bt);ne.renderInstances(Jt,_e,Wn)}else ne.render(Jt,_e)};function ae(w,z,W){w.transparent===!0&&w.side===Jn&&w.forceSinglePass===!1?(w.side=Qe,w.needsUpdate=!0,js(w,z,W),w.side=Ri,w.needsUpdate=!0,js(w,z,W),w.side=Jn):js(w,z,W)}this.compile=function(w,z,W=null){W===null&&(W=w),p=$t.get(W),p.init(z),S.push(p),W.traverseVisible(function(O){O.isLight&&O.layers.test(z.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),w!==W&&w.traverseVisible(function(O){O.isLight&&O.layers.test(z.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();const X=new Set;return w.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;const nt=O.material;if(nt)if(Array.isArray(nt))for(let ut=0;ut<nt.length;ut++){const _t=nt[ut];ae(_t,W,O),X.add(_t)}else ae(nt,W,O),X.add(nt)}),S.pop(),p=null,X},this.compileAsync=function(w,z,W=null){const X=this.compile(w,z,W);return new Promise(O=>{function nt(){if(X.forEach(function(ut){wt.get(ut).currentProgram.isReady()&&X.delete(ut)}),X.size===0){O(w);return}setTimeout(nt,10)}Wt.get("KHR_parallel_shader_compile")!==null?nt():setTimeout(nt,10)})};let Mn=null;function Gn(w){Mn&&Mn(w)}function Vl(){Ni.stop()}function Gl(){Ni.start()}const Ni=new nf;Ni.setAnimationLoop(Gn),typeof self<"u"&&Ni.setContext(self),this.setAnimationLoop=function(w){Mn=w,Y.setAnimationLoop(w),w===null?Ni.stop():Ni.start()},Y.addEventListener("sessionstart",Vl),Y.addEventListener("sessionend",Gl),this.render=function(w,z){if(z!==void 0&&z.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),Y.enabled===!0&&Y.isPresenting===!0&&(Y.cameraAutoUpdate===!0&&Y.updateCamera(z),z=Y.getCamera()),w.isScene===!0&&w.onBeforeRender(x,w,z,C),p=$t.get(w,S.length),p.init(z),S.push(p),Ct.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),K.setFromProjectionMatrix(Ct),yt=this.localClippingEnabled,it=et.init(this.clippingPlanes,yt),g=dt.get(w,M.length),g.init(),M.push(g),Y.enabled===!0&&Y.isPresenting===!0){const nt=x.xr.getDepthSensingMesh();nt!==null&&xo(nt,z,-1/0,x.sortObjects)}xo(w,z,0,x.sortObjects),g.finish(),x.sortObjects===!0&&g.sort(rt,lt),Yt=Y.enabled===!1||Y.isPresenting===!1||Y.hasDepthSensing()===!1,Yt&&Rt.addToRenderList(g,w),this.info.render.frame++,it===!0&&et.beginShadows();const W=p.state.shadowsArray;pt.render(W,w,z),it===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();const X=g.opaque,O=g.transmissive;if(p.setupLights(),z.isArrayCamera){const nt=z.cameras;if(O.length>0)for(let ut=0,_t=nt.length;ut<_t;ut++){const xt=nt[ut];Xl(X,O,w,xt)}Yt&&Rt.render(w);for(let ut=0,_t=nt.length;ut<_t;ut++){const xt=nt[ut];Wl(g,w,xt,xt.viewport)}}else O.length>0&&Xl(X,O,w,z),Yt&&Rt.render(w),Wl(g,w,z);C!==null&&(P.updateMultisampleRenderTarget(C),P.updateRenderTargetMipmap(C)),w.isScene===!0&&w.onAfterRender(x,w,z),de.resetDefaultState(),v=-1,y=null,S.pop(),S.length>0?(p=S[S.length-1],it===!0&&et.setGlobalState(x.clippingPlanes,p.state.camera)):p=null,M.pop(),M.length>0?g=M[M.length-1]:g=null};function xo(w,z,W,X){if(w.visible===!1)return;if(w.layers.test(z.layers)){if(w.isGroup)W=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(z);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||K.intersectsSprite(w)){X&&Vt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(Ct);const ut=Z.update(w),_t=w.material;_t.visible&&g.push(w,ut,_t,W,Vt.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||K.intersectsObject(w))){const ut=Z.update(w),_t=w.material;if(X&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Vt.copy(w.boundingSphere.center)):(ut.boundingSphere===null&&ut.computeBoundingSphere(),Vt.copy(ut.boundingSphere.center)),Vt.applyMatrix4(w.matrixWorld).applyMatrix4(Ct)),Array.isArray(_t)){const xt=ut.groups;for(let Lt=0,zt=xt.length;Lt<zt;Lt++){const vt=xt[Lt],Jt=_t[vt.materialIndex];Jt&&Jt.visible&&g.push(w,ut,Jt,W,Vt.z,vt)}}else _t.visible&&g.push(w,ut,_t,W,Vt.z,null)}}const nt=w.children;for(let ut=0,_t=nt.length;ut<_t;ut++)xo(nt[ut],z,W,X)}function Wl(w,z,W,X){const O=w.opaque,nt=w.transmissive,ut=w.transparent;p.setupLightsView(W),it===!0&&et.setGlobalState(x.clippingPlanes,W),X&&At.viewport(R.copy(X)),O.length>0&&qs(O,z,W),nt.length>0&&qs(nt,z,W),ut.length>0&&qs(ut,z,W),At.buffers.depth.setTest(!0),At.buffers.depth.setMask(!0),At.buffers.color.setMask(!0),At.setPolygonOffset(!1)}function Xl(w,z,W,X){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[X.id]===void 0&&(p.state.transmissionRenderTarget[X.id]=new Qi(1,1,{generateMipmaps:!0,type:Wt.has("EXT_color_buffer_half_float")||Wt.has("EXT_color_buffer_float")?Bs:oi,minFilter:$i,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Kt.workingColorSpace}));const nt=p.state.transmissionRenderTarget[X.id],ut=X.viewport||R;nt.setSize(ut.z,ut.w);const _t=x.getRenderTarget();x.setRenderTarget(nt),x.getClearColor(j),q=x.getClearAlpha(),q<1&&x.setClearColor(16777215,.5),x.clear(),Yt&&Rt.render(W);const xt=x.toneMapping;x.toneMapping=Ei;const Lt=X.viewport;if(X.viewport!==void 0&&(X.viewport=void 0),p.setupLightsView(X),it===!0&&et.setGlobalState(x.clippingPlanes,X),qs(w,W,X),P.updateMultisampleRenderTarget(nt),P.updateRenderTargetMipmap(nt),Wt.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let vt=0,Jt=z.length;vt<Jt;vt++){const pe=z[vt],_e=pe.object,$e=pe.geometry,ne=pe.material,bt=pe.group;if(ne.side===Jn&&_e.layers.test(X.layers)){const Wn=ne.side;ne.side=Qe,ne.needsUpdate=!0,ql(_e,W,X,$e,ne,bt),ne.side=Wn,ne.needsUpdate=!0,zt=!0}}zt===!0&&(P.updateMultisampleRenderTarget(nt),P.updateRenderTargetMipmap(nt))}x.setRenderTarget(_t),x.setClearColor(j,q),Lt!==void 0&&(X.viewport=Lt),x.toneMapping=xt}function qs(w,z,W){const X=z.isScene===!0?z.overrideMaterial:null;for(let O=0,nt=w.length;O<nt;O++){const ut=w[O],_t=ut.object,xt=ut.geometry,Lt=X===null?ut.material:X,zt=ut.group;_t.layers.test(W.layers)&&ql(_t,z,W,xt,Lt,zt)}}function ql(w,z,W,X,O,nt){w.onBeforeRender(x,z,W,X,O,nt),w.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),O.onBeforeRender(x,z,W,X,w,nt),O.transparent===!0&&O.side===Jn&&O.forceSinglePass===!1?(O.side=Qe,O.needsUpdate=!0,x.renderBufferDirect(W,z,X,O,w,nt),O.side=Ri,O.needsUpdate=!0,x.renderBufferDirect(W,z,X,O,w,nt),O.side=Jn):x.renderBufferDirect(W,z,X,O,w,nt),w.onAfterRender(x,z,W,X,O,nt)}function js(w,z,W){z.isScene!==!0&&(z=ye);const X=wt.get(w),O=p.state.lights,nt=p.state.shadowsArray,ut=O.state.version,_t=St.getParameters(w,O.state,nt,z,W),xt=St.getProgramCacheKey(_t);let Lt=X.programs;X.environment=w.isMeshStandardMaterial?z.environment:null,X.fog=z.fog,X.envMap=(w.isMeshStandardMaterial?V:b).get(w.envMap||X.environment),X.envMapRotation=X.environment!==null&&w.envMap===null?z.environmentRotation:w.envMapRotation,Lt===void 0&&(w.addEventListener("dispose",Ft),Lt=new Map,X.programs=Lt);let zt=Lt.get(xt);if(zt!==void 0){if(X.currentProgram===zt&&X.lightsStateVersion===ut)return Yl(w,_t),zt}else _t.uniforms=St.getUniforms(w),w.onBeforeCompile(_t,x),zt=St.acquireProgram(_t,xt),Lt.set(xt,zt),X.uniforms=_t.uniforms;const vt=X.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(vt.clippingPlanes=et.uniform),Yl(w,_t),X.needsLights=$f(w),X.lightsStateVersion=ut,X.needsLights&&(vt.ambientLightColor.value=O.state.ambient,vt.lightProbe.value=O.state.probe,vt.directionalLights.value=O.state.directional,vt.directionalLightShadows.value=O.state.directionalShadow,vt.spotLights.value=O.state.spot,vt.spotLightShadows.value=O.state.spotShadow,vt.rectAreaLights.value=O.state.rectArea,vt.ltc_1.value=O.state.rectAreaLTC1,vt.ltc_2.value=O.state.rectAreaLTC2,vt.pointLights.value=O.state.point,vt.pointLightShadows.value=O.state.pointShadow,vt.hemisphereLights.value=O.state.hemi,vt.directionalShadowMap.value=O.state.directionalShadowMap,vt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,vt.spotShadowMap.value=O.state.spotShadowMap,vt.spotLightMatrix.value=O.state.spotLightMatrix,vt.spotLightMap.value=O.state.spotLightMap,vt.pointShadowMap.value=O.state.pointShadowMap,vt.pointShadowMatrix.value=O.state.pointShadowMatrix),X.currentProgram=zt,X.uniformsList=null,zt}function jl(w){if(w.uniformsList===null){const z=w.currentProgram.getUniforms();w.uniformsList=Da.seqWithValue(z.seq,w.uniforms)}return w.uniformsList}function Yl(w,z){const W=wt.get(w);W.outputColorSpace=z.outputColorSpace,W.batching=z.batching,W.batchingColor=z.batchingColor,W.instancing=z.instancing,W.instancingColor=z.instancingColor,W.instancingMorph=z.instancingMorph,W.skinning=z.skinning,W.morphTargets=z.morphTargets,W.morphNormals=z.morphNormals,W.morphColors=z.morphColors,W.morphTargetsCount=z.morphTargetsCount,W.numClippingPlanes=z.numClippingPlanes,W.numIntersection=z.numClipIntersection,W.vertexAlphas=z.vertexAlphas,W.vertexTangents=z.vertexTangents,W.toneMapping=z.toneMapping}function jf(w,z,W,X,O){z.isScene!==!0&&(z=ye),P.resetTextureUnits();const nt=z.fog,ut=X.isMeshStandardMaterial?z.environment:null,_t=C===null?x.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Kr,xt=(X.isMeshStandardMaterial?V:b).get(X.envMap||ut),Lt=X.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,zt=!!W.attributes.tangent&&(!!X.normalMap||X.anisotropy>0),vt=!!W.morphAttributes.position,Jt=!!W.morphAttributes.normal,pe=!!W.morphAttributes.color;let _e=Ei;X.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(_e=x.toneMapping);const $e=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,ne=$e!==void 0?$e.length:0,bt=wt.get(X),Wn=p.state.lights;if(it===!0&&(yt===!0||w!==y)){const dn=w===y&&X.id===v;et.setState(X,w,dn)}let ie=!1;X.version===bt.__version?(bt.needsLights&&bt.lightsStateVersion!==Wn.state.version||bt.outputColorSpace!==_t||O.isBatchedMesh&&bt.batching===!1||!O.isBatchedMesh&&bt.batching===!0||O.isBatchedMesh&&bt.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&bt.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&bt.instancing===!1||!O.isInstancedMesh&&bt.instancing===!0||O.isSkinnedMesh&&bt.skinning===!1||!O.isSkinnedMesh&&bt.skinning===!0||O.isInstancedMesh&&bt.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&bt.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&bt.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&bt.instancingMorph===!1&&O.morphTexture!==null||bt.envMap!==xt||X.fog===!0&&bt.fog!==nt||bt.numClippingPlanes!==void 0&&(bt.numClippingPlanes!==et.numPlanes||bt.numIntersection!==et.numIntersection)||bt.vertexAlphas!==Lt||bt.vertexTangents!==zt||bt.morphTargets!==vt||bt.morphNormals!==Jt||bt.morphColors!==pe||bt.toneMapping!==_e||bt.morphTargetsCount!==ne)&&(ie=!0):(ie=!0,bt.__version=X.version);let yn=bt.currentProgram;ie===!0&&(yn=js(X,z,O));let ur=!1,en=!1,ss=!1;const xe=yn.getUniforms(),Fn=bt.uniforms;if(At.useProgram(yn.program)&&(ur=!0,en=!0,ss=!0),X.id!==v&&(v=X.id,en=!0),ur||y!==w){At.buffers.depth.getReversed()?(ot.copy(w.projectionMatrix),wp(ot),Tp(ot),xe.setValue(B,"projectionMatrix",ot)):xe.setValue(B,"projectionMatrix",w.projectionMatrix),xe.setValue(B,"viewMatrix",w.matrixWorldInverse);const li=xe.map.cameraPosition;li!==void 0&&li.setValue(B,Nt.setFromMatrixPosition(w.matrixWorld)),Xt.logarithmicDepthBuffer&&xe.setValue(B,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(X.isMeshPhongMaterial||X.isMeshToonMaterial||X.isMeshLambertMaterial||X.isMeshBasicMaterial||X.isMeshStandardMaterial||X.isShaderMaterial)&&xe.setValue(B,"isOrthographic",w.isOrthographicCamera===!0),y!==w&&(y=w,en=!0,ss=!0)}if(O.isSkinnedMesh){xe.setOptional(B,O,"bindMatrix"),xe.setOptional(B,O,"bindMatrixInverse");const dn=O.skeleton;dn&&(dn.boneTexture===null&&dn.computeBoneTexture(),xe.setValue(B,"boneTexture",dn.boneTexture,P))}O.isBatchedMesh&&(xe.setOptional(B,O,"batchingTexture"),xe.setValue(B,"batchingTexture",O._matricesTexture,P),xe.setOptional(B,O,"batchingIdTexture"),xe.setValue(B,"batchingIdTexture",O._indirectTexture,P),xe.setOptional(B,O,"batchingColorTexture"),O._colorsTexture!==null&&xe.setValue(B,"batchingColorTexture",O._colorsTexture,P));const as=W.morphAttributes;if((as.position!==void 0||as.normal!==void 0||as.color!==void 0)&&Pt.update(O,W,yn),(en||bt.receiveShadow!==O.receiveShadow)&&(bt.receiveShadow=O.receiveShadow,xe.setValue(B,"receiveShadow",O.receiveShadow)),X.isMeshGouraudMaterial&&X.envMap!==null&&(Fn.envMap.value=xt,Fn.flipEnvMap.value=xt.isCubeTexture&&xt.isRenderTargetTexture===!1?-1:1),X.isMeshStandardMaterial&&X.envMap===null&&z.environment!==null&&(Fn.envMapIntensity.value=z.environmentIntensity),en&&(xe.setValue(B,"toneMappingExposure",x.toneMappingExposure),bt.needsLights&&Yf(Fn,ss),nt&&X.fog===!0&&ct.refreshFogUniforms(Fn,nt),ct.refreshMaterialUniforms(Fn,X,G,$,p.state.transmissionRenderTarget[w.id]),Da.upload(B,jl(bt),Fn,P)),X.isShaderMaterial&&X.uniformsNeedUpdate===!0&&(Da.upload(B,jl(bt),Fn,P),X.uniformsNeedUpdate=!1),X.isSpriteMaterial&&xe.setValue(B,"center",O.center),xe.setValue(B,"modelViewMatrix",O.modelViewMatrix),xe.setValue(B,"normalMatrix",O.normalMatrix),xe.setValue(B,"modelMatrix",O.matrixWorld),X.isShaderMaterial||X.isRawShaderMaterial){const dn=X.uniformsGroups;for(let li=0,hi=dn.length;li<hi;li++){const $l=dn[li];U.update($l,yn),U.bind($l,yn)}}return yn}function Yf(w,z){w.ambientLightColor.needsUpdate=z,w.lightProbe.needsUpdate=z,w.directionalLights.needsUpdate=z,w.directionalLightShadows.needsUpdate=z,w.pointLights.needsUpdate=z,w.pointLightShadows.needsUpdate=z,w.spotLights.needsUpdate=z,w.spotLightShadows.needsUpdate=z,w.rectAreaLights.needsUpdate=z,w.hemisphereLights.needsUpdate=z}function $f(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(w,z,W){wt.get(w.texture).__webglTexture=z,wt.get(w.depthTexture).__webglTexture=W;const X=wt.get(w);X.__hasExternalTextures=!0,X.__autoAllocateDepthBuffer=W===void 0,X.__autoAllocateDepthBuffer||Wt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),X.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,z){const W=wt.get(w);W.__webglFramebuffer=z,W.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(w,z=0,W=0){C=w,E=z,A=W;let X=!0,O=null,nt=!1,ut=!1;if(w){const xt=wt.get(w);if(xt.__useDefaultFramebuffer!==void 0)At.bindFramebuffer(B.FRAMEBUFFER,null),X=!1;else if(xt.__webglFramebuffer===void 0)P.setupRenderTarget(w);else if(xt.__hasExternalTextures)P.rebindTextures(w,wt.get(w.texture).__webglTexture,wt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){const vt=w.depthTexture;if(xt.__boundDepthTexture!==vt){if(vt!==null&&wt.has(vt)&&(w.width!==vt.image.width||w.height!==vt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");P.setupDepthRenderbuffer(w)}}const Lt=w.texture;(Lt.isData3DTexture||Lt.isDataArrayTexture||Lt.isCompressedArrayTexture)&&(ut=!0);const zt=wt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(zt[z])?O=zt[z][W]:O=zt[z],nt=!0):w.samples>0&&P.useMultisampledRTT(w)===!1?O=wt.get(w).__webglMultisampledFramebuffer:Array.isArray(zt)?O=zt[W]:O=zt,R.copy(w.viewport),I.copy(w.scissor),N=w.scissorTest}else R.copy(Mt).multiplyScalar(G).floor(),I.copy(Ut).multiplyScalar(G).floor(),N=le;if(At.bindFramebuffer(B.FRAMEBUFFER,O)&&X&&At.drawBuffers(w,O),At.viewport(R),At.scissor(I),At.setScissorTest(N),nt){const xt=wt.get(w.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+z,xt.__webglTexture,W)}else if(ut){const xt=wt.get(w.texture),Lt=z||0;B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,xt.__webglTexture,W||0,Lt)}v=-1},this.readRenderTargetPixels=function(w,z,W,X,O,nt,ut){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _t=wt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ut!==void 0&&(_t=_t[ut]),_t){At.bindFramebuffer(B.FRAMEBUFFER,_t);try{const xt=w.texture,Lt=xt.format,zt=xt.type;if(!Xt.textureFormatReadable(Lt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Xt.textureTypeReadable(zt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=w.width-X&&W>=0&&W<=w.height-O&&B.readPixels(z,W,X,O,Bt.convert(Lt),Bt.convert(zt),nt)}finally{const xt=C!==null?wt.get(C).__webglFramebuffer:null;At.bindFramebuffer(B.FRAMEBUFFER,xt)}}},this.readRenderTargetPixelsAsync=async function(w,z,W,X,O,nt,ut){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _t=wt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&ut!==void 0&&(_t=_t[ut]),_t){const xt=w.texture,Lt=xt.format,zt=xt.type;if(!Xt.textureFormatReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Xt.textureTypeReadable(zt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(z>=0&&z<=w.width-X&&W>=0&&W<=w.height-O){At.bindFramebuffer(B.FRAMEBUFFER,_t);const vt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,vt),B.bufferData(B.PIXEL_PACK_BUFFER,nt.byteLength,B.STREAM_READ),B.readPixels(z,W,X,O,Bt.convert(Lt),Bt.convert(zt),0);const Jt=C!==null?wt.get(C).__webglFramebuffer:null;At.bindFramebuffer(B.FRAMEBUFFER,Jt);const pe=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await Ep(B,pe,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,vt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,nt),B.deleteBuffer(vt),B.deleteSync(pe),nt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,z=null,W=0){w.isTexture!==!0&&(ps("WebGLRenderer: copyFramebufferToTexture function signature has changed."),z=arguments[0]||null,w=arguments[1]);const X=Math.pow(2,-W),O=Math.floor(w.image.width*X),nt=Math.floor(w.image.height*X),ut=z!==null?z.x:0,_t=z!==null?z.y:0;P.setTexture2D(w,0),B.copyTexSubImage2D(B.TEXTURE_2D,W,0,0,ut,_t,O,nt),At.unbindTexture()},this.copyTextureToTexture=function(w,z,W=null,X=null,O=0){w.isTexture!==!0&&(ps("WebGLRenderer: copyTextureToTexture function signature has changed."),X=arguments[0]||null,w=arguments[1],z=arguments[2],O=arguments[3]||0,W=null);let nt,ut,_t,xt,Lt,zt,vt,Jt,pe;const _e=w.isCompressedTexture?w.mipmaps[O]:w.image;W!==null?(nt=W.max.x-W.min.x,ut=W.max.y-W.min.y,_t=W.isBox3?W.max.z-W.min.z:1,xt=W.min.x,Lt=W.min.y,zt=W.isBox3?W.min.z:0):(nt=_e.width,ut=_e.height,_t=_e.depth||1,xt=0,Lt=0,zt=0),X!==null?(vt=X.x,Jt=X.y,pe=X.z):(vt=0,Jt=0,pe=0);const $e=Bt.convert(z.format),ne=Bt.convert(z.type);let bt;z.isData3DTexture?(P.setTexture3D(z,0),bt=B.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(P.setTexture2DArray(z,0),bt=B.TEXTURE_2D_ARRAY):(P.setTexture2D(z,0),bt=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,z.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,z.unpackAlignment);const Wn=B.getParameter(B.UNPACK_ROW_LENGTH),ie=B.getParameter(B.UNPACK_IMAGE_HEIGHT),yn=B.getParameter(B.UNPACK_SKIP_PIXELS),ur=B.getParameter(B.UNPACK_SKIP_ROWS),en=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,_e.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,_e.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,xt),B.pixelStorei(B.UNPACK_SKIP_ROWS,Lt),B.pixelStorei(B.UNPACK_SKIP_IMAGES,zt);const ss=w.isDataArrayTexture||w.isData3DTexture,xe=z.isDataArrayTexture||z.isData3DTexture;if(w.isRenderTargetTexture||w.isDepthTexture){const Fn=wt.get(w),as=wt.get(z),dn=wt.get(Fn.__renderTarget),li=wt.get(as.__renderTarget);At.bindFramebuffer(B.READ_FRAMEBUFFER,dn.__webglFramebuffer),At.bindFramebuffer(B.DRAW_FRAMEBUFFER,li.__webglFramebuffer);for(let hi=0;hi<_t;hi++)ss&&B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,wt.get(w).__webglTexture,O,zt+hi),w.isDepthTexture?(xe&&B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,wt.get(z).__webglTexture,O,pe+hi),B.blitFramebuffer(xt,Lt,nt,ut,vt,Jt,nt,ut,B.DEPTH_BUFFER_BIT,B.NEAREST)):xe?B.copyTexSubImage3D(bt,O,vt,Jt,pe+hi,xt,Lt,nt,ut):B.copyTexSubImage2D(bt,O,vt,Jt,pe+hi,xt,Lt,nt,ut);At.bindFramebuffer(B.READ_FRAMEBUFFER,null),At.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else xe?w.isDataTexture||w.isData3DTexture?B.texSubImage3D(bt,O,vt,Jt,pe,nt,ut,_t,$e,ne,_e.data):z.isCompressedArrayTexture?B.compressedTexSubImage3D(bt,O,vt,Jt,pe,nt,ut,_t,$e,_e.data):B.texSubImage3D(bt,O,vt,Jt,pe,nt,ut,_t,$e,ne,_e):w.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,O,vt,Jt,nt,ut,$e,ne,_e.data):w.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,O,vt,Jt,_e.width,_e.height,$e,_e.data):B.texSubImage2D(B.TEXTURE_2D,O,vt,Jt,nt,ut,$e,ne,_e);B.pixelStorei(B.UNPACK_ROW_LENGTH,Wn),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ie),B.pixelStorei(B.UNPACK_SKIP_PIXELS,yn),B.pixelStorei(B.UNPACK_SKIP_ROWS,ur),B.pixelStorei(B.UNPACK_SKIP_IMAGES,en),O===0&&z.generateMipmaps&&B.generateMipmap(bt),At.unbindTexture()},this.copyTextureToTexture3D=function(w,z,W=null,X=null,O=0){return w.isTexture!==!0&&(ps("WebGLRenderer: copyTextureToTexture3D function signature has changed."),W=arguments[0]||null,X=arguments[1]||null,w=arguments[2],z=arguments[3],O=arguments[4]||0),ps('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(w,z,W,X,O)},this.initRenderTarget=function(w){wt.get(w).__webglFramebuffer===void 0&&P.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?P.setTextureCube(w,0):w.isData3DTexture?P.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?P.setTexture2DArray(w,0):P.setTexture2D(w,0),At.unbindTexture()},this.resetState=function(){E=0,A=0,C=null,At.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Qn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Kt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Kt._getUnpackColorSpace()}}class Fx extends be{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Nn,this.environmentIntensity=1,this.environmentRotation=new Nn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class zx extends je{constructor(t=null,e=1,i=1,r,s,a,o,c,l=ln,h=ln,u,f){super(null,a,o,c,l,h,r,s,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Jh extends xn{constructor(t,e,i,r=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ar=new re,Qh=new re,ga=[],tu=new sr,Ox=new re,us=new oe,fs=new ar;class tr extends oe{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Jh(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<i;r++)this.setMatrixAt(r,Ox)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new sr),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ar),tu.copy(t.boundingBox).applyMatrix4(Ar),this.boundingBox.union(tu)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ar),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ar),fs.copy(t.boundingSphere).applyMatrix4(Ar),this.boundingSphere.union(fs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,r=this.morphTexture.source.data.data,s=i.length+1,a=t*s+1;for(let o=0;o<i.length;o++)i[o]=r[a+o]}raycast(t,e){const i=this.matrixWorld,r=this.count;if(us.geometry=this.geometry,us.material=this.material,us.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),fs.copy(this.boundingSphere),fs.applyMatrix4(i),t.ray.intersectsSphere(fs)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,Ar),Qh.multiplyMatrices(i,Ar),us.matrixWorld=Qh,us.raycast(t,ga);for(let a=0,o=ga.length;a<o;a++){const c=ga[a];c.instanceId=s,c.object=this,e.push(c)}ga.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Jh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const i=e.morphTargetInfluences,r=i.length+1;this.morphTexture===null&&(this.morphTexture=new zx(new Float32Array(r*this.count),r,this.count,pl,kn));const s=this.morphTexture.source.data.data;let a=0;for(let l=0;l<i.length;l++)a+=i[l];const o=this.geometry.morphTargetsRelative?1:1-a,c=r*t;s[c]=o,s.set(i,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class lo extends Di{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Dt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Va=new F,Ga=new F,eu=new re,ds=new oo,_a=new ar,Yo=new F,nu=new F;class lf extends be{constructor(t=new De,e=new lo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let r=1,s=e.count;r<s;r++)Va.fromBufferAttribute(e,r-1),Ga.fromBufferAttribute(e,r),i[r]=i[r-1],i[r]+=Va.distanceTo(Ga);t.setAttribute("lineDistance",new Me(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,s=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),_a.copy(i.boundingSphere),_a.applyMatrix4(r),_a.radius+=s,t.ray.intersectsSphere(_a)===!1)return;eu.copy(r).invert(),ds.copy(t.ray).applyMatrix4(eu);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=i.index,f=i.attributes.position;if(h!==null){const d=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let _=d,g=m-1;_<g;_+=l){const p=h.getX(_),M=h.getX(_+1),S=xa(this,t,ds,c,p,M);S&&e.push(S)}if(this.isLineLoop){const _=h.getX(m-1),g=h.getX(d),p=xa(this,t,ds,c,_,g);p&&e.push(p)}}else{const d=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let _=d,g=m-1;_<g;_+=l){const p=xa(this,t,ds,c,_,_+1);p&&e.push(p)}if(this.isLineLoop){const _=xa(this,t,ds,c,m-1,d);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function xa(n,t,e,i,r,s){const a=n.geometry.attributes.position;if(Va.fromBufferAttribute(a,r),Ga.fromBufferAttribute(a,s),e.distanceSqToSegment(Va,Ga,Yo,nu)>i)return;Yo.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Yo);if(!(c<t.near||c>t.far))return{distance:c,point:nu.clone().applyMatrix4(n.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:n}}class hf extends lf{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class uf extends Di{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Dt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const iu=new re,Gc=new oo,va=new ar,Ma=new F;class Bx extends be{constructor(t=new De,e=new uf){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),va.copy(i.boundingSphere),va.applyMatrix4(r),va.radius+=s,t.ray.intersectsSphere(va)===!1)return;iu.copy(r).invert(),Gc.copy(t.ray).applyMatrix4(iu);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=i.index,u=i.attributes.position;if(l!==null){const f=Math.max(0,a.start),d=Math.min(l.count,a.start+a.count);for(let m=f,_=d;m<_;m++){const g=l.getX(m);Ma.fromBufferAttribute(u,g),ru(Ma,g,c,r,t,e,this)}}else{const f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let m=f,_=d;m<_;m++)Ma.fromBufferAttribute(u,m),ru(Ma,m,c,r,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function ru(n,t,e,i,r,s,a){const o=Gc.distanceSqToPoint(n);if(o<e){const c=new F;Gc.closestPointToPoint(n,c),c.applyMatrix4(i);const l=r.ray.origin.distanceTo(c);if(l<r.near||l>r.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class kx{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){const e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let i,r=this.getPoint(0),s=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),s+=i.distanceTo(r),e.push(s),r=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const i=this.getLengths();let r=0;const s=i.length;let a;e?a=e:a=t*i[s-1];let o=0,c=s-1,l;for(;o<=c;)if(r=Math.floor(o+(c-o)/2),l=i[r]-a,l<0)o=r+1;else if(l>0)c=r-1;else{c=r;break}if(r=c,i[r]===a)return r/(s-1);const h=i[r],f=i[r+1]-h,d=(a-h)/f;return(r+d)/(s-1)}getTangent(t,e){let r=t-1e-4,s=t+1e-4;r<0&&(r=0),s>1&&(s=1);const a=this.getPoint(r),o=this.getPoint(s),c=e||(a.isVector2?new Ht:new F);return c.copy(o).sub(a).normalize(),c}getTangentAt(t,e){const i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e){const i=new F,r=[],s=[],a=[],o=new F,c=new re;for(let d=0;d<=t;d++){const m=d/t;r[d]=this.getTangentAt(m,new F)}s[0]=new F,a[0]=new F;let l=Number.MAX_VALUE;const h=Math.abs(r[0].x),u=Math.abs(r[0].y),f=Math.abs(r[0].z);h<=l&&(l=h,i.set(1,0,0)),u<=l&&(l=u,i.set(0,1,0)),f<=l&&i.set(0,0,1),o.crossVectors(r[0],i).normalize(),s[0].crossVectors(r[0],o),a[0].crossVectors(r[0],s[0]);for(let d=1;d<=t;d++){if(s[d]=s[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(r[d-1],r[d]),o.length()>Number.EPSILON){o.normalize();const m=Math.acos(ze(r[d-1].dot(r[d]),-1,1));s[d].applyMatrix4(c.makeRotationAxis(o,m))}a[d].crossVectors(r[d],s[d])}if(e===!0){let d=Math.acos(ze(s[0].dot(s[t]),-1,1));d/=t,r[0].dot(o.crossVectors(s[0],s[t]))>0&&(d=-d);for(let m=1;m<=t;m++)s[m].applyMatrix4(c.makeRotationAxis(r[m],d*m)),a[m].crossVectors(r[m],s[m])}return{tangents:r,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}function Hx(n,t){const e=1-n;return e*e*t}function Vx(n,t){return 2*(1-n)*n*t}function Gx(n,t){return n*n*t}function $o(n,t,e,i){return Hx(n,t)+Vx(n,e)+Gx(n,i)}class Wx extends kx{constructor(t=new F,e=new F,i=new F){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new F){const i=e,r=this.v0,s=this.v1,a=this.v2;return i.set($o(t,r.x,s.x,a.x),$o(t,r.y,s.y,a.y),$o(t,r.z,s.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class ho extends De{constructor(t=1,e=32,i=0,r=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:r},e=Math.max(3,e);const s=[],a=[],o=[],c=[],l=new F,h=new Ht;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){const d=i+u/e*r;l.x=t*Math.cos(d),l.y=t*Math.sin(d),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[f]/t+1)/2,h.y=(a[f+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new Me(a,3)),this.setAttribute("normal",new Me(o,3)),this.setAttribute("uv",new Me(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ho(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Hs extends De{constructor(t=1,e=1,i=1,r=32,s=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:r,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:c};const l=this;r=Math.floor(r),s=Math.floor(s);const h=[],u=[],f=[],d=[];let m=0;const _=[],g=i/2;let p=0;M(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new Me(u,3)),this.setAttribute("normal",new Me(f,3)),this.setAttribute("uv",new Me(d,2));function M(){const x=new F,T=new F;let E=0;const A=(e-t)/i;for(let C=0;C<=s;C++){const v=[],y=C/s,R=y*(e-t)+t;for(let I=0;I<=r;I++){const N=I/r,j=N*c+o,q=Math.sin(j),k=Math.cos(j);T.x=R*q,T.y=-y*i+g,T.z=R*k,u.push(T.x,T.y,T.z),x.set(q,A,k).normalize(),f.push(x.x,x.y,x.z),d.push(N,1-y),v.push(m++)}_.push(v)}for(let C=0;C<r;C++)for(let v=0;v<s;v++){const y=_[v][C],R=_[v+1][C],I=_[v+1][C+1],N=_[v][C+1];(t>0||v!==0)&&(h.push(y,R,N),E+=3),(e>0||v!==s-1)&&(h.push(R,I,N),E+=3)}l.addGroup(p,E,0),p+=E}function S(x){const T=m,E=new Ht,A=new F;let C=0;const v=x===!0?t:e,y=x===!0?1:-1;for(let I=1;I<=r;I++)u.push(0,g*y,0),f.push(0,y,0),d.push(.5,.5),m++;const R=m;for(let I=0;I<=r;I++){const j=I/r*c+o,q=Math.cos(j),k=Math.sin(j);A.x=v*k,A.y=g*y,A.z=v*q,u.push(A.x,A.y,A.z),f.push(0,y,0),E.x=q*.5+.5,E.y=k*.5*y+.5,d.push(E.x,E.y),m++}for(let I=0;I<r;I++){const N=T+I,j=R+I;x===!0?h.push(j,j+1,N):h.push(j+1,j,N),C+=3}l.addGroup(p,C,x===!0?1:2),p+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Hs(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class cr extends Hs{constructor(t=1,e=1,i=32,r=1,s=!1,a=0,o=Math.PI*2){super(0,t,e,i,r,s,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:r,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(t){return new cr(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class wl extends De{constructor(t=[],e=[],i=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:r};const s=[],a=[];o(r),l(i),h(),this.setAttribute("position",new Me(s,3)),this.setAttribute("normal",new Me(s.slice(),3)),this.setAttribute("uv",new Me(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(M){const S=new F,x=new F,T=new F;for(let E=0;E<e.length;E+=3)d(e[E+0],S),d(e[E+1],x),d(e[E+2],T),c(S,x,T,M)}function c(M,S,x,T){const E=T+1,A=[];for(let C=0;C<=E;C++){A[C]=[];const v=M.clone().lerp(x,C/E),y=S.clone().lerp(x,C/E),R=E-C;for(let I=0;I<=R;I++)I===0&&C===E?A[C][I]=v:A[C][I]=v.clone().lerp(y,I/R)}for(let C=0;C<E;C++)for(let v=0;v<2*(E-C)-1;v++){const y=Math.floor(v/2);v%2===0?(f(A[C][y+1]),f(A[C+1][y]),f(A[C][y])):(f(A[C][y+1]),f(A[C+1][y+1]),f(A[C+1][y]))}}function l(M){const S=new F;for(let x=0;x<s.length;x+=3)S.x=s[x+0],S.y=s[x+1],S.z=s[x+2],S.normalize().multiplyScalar(M),s[x+0]=S.x,s[x+1]=S.y,s[x+2]=S.z}function h(){const M=new F;for(let S=0;S<s.length;S+=3){M.x=s[S+0],M.y=s[S+1],M.z=s[S+2];const x=g(M)/2/Math.PI+.5,T=p(M)/Math.PI+.5;a.push(x,1-T)}m(),u()}function u(){for(let M=0;M<a.length;M+=6){const S=a[M+0],x=a[M+2],T=a[M+4],E=Math.max(S,x,T),A=Math.min(S,x,T);E>.9&&A<.1&&(S<.2&&(a[M+0]+=1),x<.2&&(a[M+2]+=1),T<.2&&(a[M+4]+=1))}}function f(M){s.push(M.x,M.y,M.z)}function d(M,S){const x=M*3;S.x=t[x+0],S.y=t[x+1],S.z=t[x+2]}function m(){const M=new F,S=new F,x=new F,T=new F,E=new Ht,A=new Ht,C=new Ht;for(let v=0,y=0;v<s.length;v+=9,y+=6){M.set(s[v+0],s[v+1],s[v+2]),S.set(s[v+3],s[v+4],s[v+5]),x.set(s[v+6],s[v+7],s[v+8]),E.set(a[y+0],a[y+1]),A.set(a[y+2],a[y+3]),C.set(a[y+4],a[y+5]),T.copy(M).add(S).add(x).divideScalar(3);const R=g(T);_(E,y+0,M,R),_(A,y+2,S,R),_(C,y+4,x,R)}}function _(M,S,x,T){T<0&&M.x===1&&(a[S]=M.x-1),x.x===0&&x.z===0&&(a[S]=T/2/Math.PI+.5)}function g(M){return Math.atan2(M.z,-M.x)}function p(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new wl(t.vertices,t.indices,t.radius,t.details)}}class lr extends wl{constructor(t=1,e=0){const i=(1+Math.sqrt(5))/2,r=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(r,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new lr(t.radius,t.detail)}}class Vs extends De{constructor(t=.5,e=1,i=32,r=1,s=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:r,thetaStart:s,thetaLength:a},i=Math.max(3,i),r=Math.max(1,r);const o=[],c=[],l=[],h=[];let u=t;const f=(e-t)/r,d=new F,m=new Ht;for(let _=0;_<=r;_++){for(let g=0;g<=i;g++){const p=s+g/i*a;d.x=u*Math.cos(p),d.y=u*Math.sin(p),c.push(d.x,d.y,d.z),l.push(0,0,1),m.x=(d.x/e+1)/2,m.y=(d.y/e+1)/2,h.push(m.x,m.y)}u+=f}for(let _=0;_<r;_++){const g=_*(i+1);for(let p=0;p<i;p++){const M=p+g,S=M,x=M+i+1,T=M+i+2,E=M+1;o.push(S,x,E),o.push(x,T,E)}}this.setIndex(o),this.setAttribute("position",new Me(c,3)),this.setAttribute("normal",new Me(l,3)),this.setAttribute("uv",new Me(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Vs(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class Tl extends De{constructor(t=1,e=.4,i=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:r,arc:s},i=Math.floor(i),r=Math.floor(r);const a=[],o=[],c=[],l=[],h=new F,u=new F,f=new F;for(let d=0;d<=i;d++)for(let m=0;m<=r;m++){const _=m/r*s,g=d/i*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(_),u.y=(t+e*Math.cos(g))*Math.sin(_),u.z=e*Math.sin(g),o.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),f.subVectors(u,h).normalize(),c.push(f.x,f.y,f.z),l.push(m/r),l.push(d/i)}for(let d=1;d<=i;d++)for(let m=1;m<=r;m++){const _=(r+1)*d+m-1,g=(r+1)*(d-1)+m-1,p=(r+1)*(d-1)+m,M=(r+1)*d+m;a.push(_,g,M),a.push(g,p,M)}this.setIndex(a),this.setAttribute("position",new Me(o,3)),this.setAttribute("normal",new Me(c,3)),this.setAttribute("uv",new Me(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Tl(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Gs extends Di{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Dt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=xl,this.normalScale=new Ht(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class er extends Di{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=xl,this.normalScale=new Ht(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Nn,this.combine=hl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class Xx extends lo{static get type(){return"LineDashedMaterial"}constructor(t){super(),this.isLineDashedMaterial=!0,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}}class ff extends be{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Dt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class qx extends ff{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(be.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Dt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Zo=new re,su=new F,au=new F;class jx{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ht(512,512),this.map=null,this.mapPass=null,this.matrix=new re,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Sl,this._frameExtents=new Ht(1,1),this._viewportCount=1,this._viewports=[new we(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;su.setFromMatrixPosition(t.matrixWorld),e.position.copy(su),au.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(au),e.updateMatrixWorld(),Zo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Zo),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Zo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Yx extends jx{constructor(){super(new bl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class $x extends ff{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(be.DEFAULT_UP),this.updateMatrix(),this.target=new be,this.shadow=new Yx}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const ou=new re;class Zx{constructor(t,e,i=0,r=1/0){this.ray=new oo(t,e),this.near=i,this.far=r,this.camera=null,this.layers=new Ml,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return ou.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ou),this}intersectObject(t,e=!0,i=[]){return Wc(t,this,i,e),i.sort(cu),i}intersectObjects(t,e=!0,i=[]){for(let r=0,s=t.length;r<s;r++)Wc(t[r],this,i,e);return i.sort(cu),i}}function cu(n,t){return n.distance-t.distance}function Wc(n,t,e,i){let r=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(r=!1),r===!0&&i===!0){const s=n.children;for(let a=0,o=s.length;a<o;a++)Wc(s[a],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ll}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ll);const ve=new un(1,1,1),on=new lr(.5,2),Qt=new Hs(.5,.5,1,14),Wa=new cr(.5,1,12),Xc=[],Ko={},Al=(n,t)=>{var e;return Ko[e=n+(t?"g":"")]??(Ko[e]=new Gs({color:n,roughness:t?.2:.8,emissive:t?16757575:0,emissiveIntensity:0}))},Kx=()=>Xc;function D(n,t,e,i,r,s,a,o,c=ve,l){const h=new oe(c,Al(t,l));return l&&!Xc.includes(h.material)&&Xc.push(h.material),h.position.set(e,i,r),h.scale.set(s,a,o),h.castShadow=h.receiveShadow=!0,n.add(h),h}const qe=(n,t,e,i,r=0)=>{const s=new Pe;return s.position.set(t,e,i),s.rotation.y=r,n.add(s),s},ue=3424842,Zi=10185539,Gt=16773596,Rn=7315380;function Rr(n,t,e,i){D(n,8016438,t,.6,e,.22,1.2,.22,Qt),i?[0,1,2].forEach(r=>D(n,[4157512,4948050,5935196][r],t,1.3+r*.5,e,1.5-r*.35,.9,1.5-r*.35,Wa)):[[0,1.5,0,1.3,5212754],[.4,1.8,.15,.9,6988634],[-.35,1.9,-.2,.8,8829030],[.05,2.2,0,.7,9946224]].forEach(([r,s,a,o,c])=>D(n,c,t+r,s,e+a,o,o,o,on))}function Jo(n,t,e,i){const r=qe(n,t,0,e,i);[-.12,.12].forEach(s=>D(r,Zi,0,.45,s,1.4,.07,.2)),[.65,.85].forEach(s=>D(r,Zi,0,s,-.27,1.4,.14,.07)),[-.6,.6].forEach(s=>D(r,ue,s,.3,-.05,.08,.6,.45))}const Jx=new hn({color:1057589,transparent:!0,opacity:.36,depthWrite:!1});function Qx(n){const t=new Pe,e=n==="waste",i=n==="security",r=n==="firehouse",s=e?2398318:r?15352619:i?1325417:16579314,a=e?10275924:r?16768088:i?16185070:15087677,o=i?2.28:3.16,c=i?.14:.84,l=new oe(Qt,Jx);l.position.y=.045,l.scale.set(1.72,.012,o*1.24),t.add(l),D(t,2504772,0,.32,0,1.19,.32,o),D(t,s,0,.62,0,1.24,.48,o),D(t,2311258,0,.99,c,1.14,.45,i?1.36:1.16),D(t,i?Gt:s,0,1.26,c,1.25,.13,i?1.35:1.27),D(t,10929356,0,.35,o/2,1.34,.16,.12),D(t,ue,0,.64,o/2,.51,.22,.045);for(const d of[-1,1]){for(const m of[-o*.32,o*.32])D(t,1581869,.59*d,.32,m,.57,.24,.57,Qt).rotation.z=Math.PI/2,D(t,11122108,.719*d,.32,m,.24,.03,.24,Qt).rotation.z=Math.PI/2;D(t,16772020,.43*d,.7,o/2,.26,.15,.05,ve,!0),D(t,16725029,.44*d,.59,-o/2,.19,.16,.06,ve,!0),D(t,a,.632*d,.71,0,.04,.16,o-.07)}if(!i)if(D(t,s,0,1.13,-.65,1.26,.85,1.87),r){for(const d of[-1,1])D(t,12175824,.64*d,1.06,-.65,.05,.58,1.68),D(t,Gt,.3*d,1.64,-.62,.07,.08,1.94);for(let d=0;d<7;d++)D(t,Gt,0,1.64,-1.45+d*.27,.6,.07,.065)}else if(e)D(t,a,0,1.58,-.6,1.3,.15,1.89),D(t,ue,0,1.04,-1.58,.92,.54,.08);else{D(t,a,0,1.58,-.64,.24,.06,1.04),D(t,a,0,1.58,-.64,.98,.06,.24);for(const d of[-1,1])D(t,a,.65*d,1.18,-.7,.06,.49,.14),D(t,a,.65*d,1.18,-.7,.06,.14,.5)}const h=[-1,1].map(d=>{const m=D(t,Gt,.3*d,1.4,c,.47,.15,.22);return m.material=new hn({color:e?16757794:d===1?4631807:16725035}),m}),u=qe(t,0,.57,-o/2);e&&(D(u,ue,0,-.1,-.22,.86,.1,.5),D(u,6455367,0,.25,-.25,.65,.64,.49),D(u,16765522,0,.59,-.25,.69,.1,.52));const f=qe(t,0,0,0);D(f,r?16759355:s,0,.49,0,.38,.61,.33),D(f,12420963,0,.97,0,.34,.35,.35,on),D(f,s,0,1.11,0,.41,.2,.41,on);for(const d of[-1,1])D(f,ue,d*.11,.13,0,.15,.26,.18);return t.userData={lamps:h,lift:u,crew:f},t.scale.setScalar(.72),t}function df(n,t,e,i,r){const s=qe(n,t,0,e,r);D(s,i,0,.45,0,1,.42,2),D(s,i,0,.82,-.15,.92,.36,1.05),D(s,Rn,0,.84,-.15,.95,.26,.9);for(const a of[-.5,.5]){for(const o of[-.65,.65])D(s,2236962,a,.28,o,.2,.48,.48,Qt).rotation.z=Math.PI/2;D(s,16773296,a*.6,.48,1.01,.2,.12,.04,ve,!0),D(s,12857387,a*.6,.48,-1.01,.2,.1,.04)}}const tv=new cr(.707,1,4).rotateY(Math.PI/4);function ev(n,t){const e=1.8*t.floors;D(n,t.rich?6719381:[15189151,13999232,10336958][t.style%3],0,e/2,0,4.3,e,3.9);for(let i=0;i<t.floors;i++){const r=i*1.8;D(n,Gt,0,r+.08,0,4.65,.16,4.5);for(const s of[-1,1]){for(let a=0;a<5;a++){const o=(a-2)*.81;!i&&a===1&&s===1?(D(n,3300185,o,.83,2,.72,1.53,.12),D(n,16034380,o,1.62,2.18,1,.08,.54)):(D(n,2643030,o,r+.93,s*1.99,.64,.97,.1),D(n,Rn,o,r+.96,s*2.05,.51,.74,.04,ve,!0),t.units[i*5+a].quality>1&&D(n,11949113,o,r+1.51,s*2.12,.74,.09,.28))}for(const a of[-1,0,1])D(n,Rn,s*2.16,r+1,a,.05,.93,.66,ve,!0)}if(i){D(n,3105885,0,r+.58,2.22,4.3,.08,.06);for(let s=-5;s<=5;s++)D(n,ue,s*.41,r+.34,2.22,.04,.52,.04)}}D(n,3764587,0,e,0,4.63,.24,4.4),D(n,Gt,-1,e+.46,-.9,1.2,.75,1.3),D(n,4810873,1.1,e+.5,-.9,.9,.8,.9,Qt)}function nv(n,t){if(t.roomsPerFloor===5)return ev(n,t);const e=[14258035,15321505,11124648][t.style%3],i=t.units[0].quality,r=1.7,s=t.floors;D(n,12103328,0,.12,0,4.8,.24,4.6);for(let o=0;o<s;o++){const c=.24+o*r,l=t.units[o].quality;t.style===1&&(D(n,3700084,1.15,c+.85,1.98,1.35,1.7,.42),D(n,Rn,1.15,c+.92,2.2,1.1,.9,.04,ve,!0),D(n,Gt,1.15,c+1.55,2.18,1.55,.1,.54),D(n,3700084,-1.6,c+.85,2,.15,1.7,.15)),D(n,e,0,c+r/2,0,3.6,r,3.6),D(n,Gt,0,c+r,0,3.8,.14,3.8);for(let h=0;h<4;h++){const u=qe(n,0,c,0,h*Math.PI/2),f=h===0;for(const d of f&&!o?[.9]:[-.9,.9])D(u,Gt,d,.92,1.82,1,1,.08),D(u,Rn,d,.92,1.87,.84,.84,.03,ve,!0),D(u,Gt,d,.92,1.9,.05,.84,.03),D(u,Gt,d,.4,1.93,1.15,.09,.22),l>1&&(D(u,12866877,d,1.48,2,1.1,.07,.4).rotation.x=.3);if(f&&o){D(u,Zi,-.85,.35,2.2,.48,.1,.45),D(u,ue,-.85,.22,2.2,.1,.28,.1),D(u,ue,0,1.42,2.32,2.6,.025,.025),[16760149,16182498,4622240].forEach((d,m)=>D(u,d,m*.45-.6,1.2,2.32,.36,.44,.04)),D(u,10327692,0,.08,2.15,2.9,.12,.7),D(u,ue,0,.72,2.47,2.9,.06,.06);for(let d=-1.4;d<=1.4;d+=.2)D(u,ue,d,.44,2.47,.035,.55,.035);D(u,7359289,0,.7,1.83,.6,1.25,.08),D(u,6265431,1.2,.35,2.2,.35,.4,.35,on)}}}D(n,7359289,-.8,.94,1.84,.7,1.4,.1),D(n,15906891,-.55,.95,1.91,.07,.07,.07,on),D(n,16773296,-.8,1.75,1.9,.16,.1,.1,ve,!0),D(n,14011839,-.8,.08,2.45,1,.16,.4);for(let o=1;o<s;o++)for(let c=0;c<9;c++)D(n,10327692,-2.12,.24+(o-1)*r+(c+1)*r/9,(o%2?1:-1)*(1.6-c*.4),.55,.12,.42);const a=.3+s*r;if(s===1&&t.style!==1)D(n,11030586,0,a+.62,0,4.3,1.3,4.3,tv),D(n,9268058,1,a+.9,-.8,.4,1,.4);else{for(let o=0;o<4;o++)D(qe(n,0,a,0,o*Math.PI/2),Gt,0,.22,1.75,3.7,.36,.18);D(n,9213080,-.8,a+.5,-.8,1,.9,1),D(n,5210012,.9,a+.55,-.7,.8,.8,.8,Qt)}if(i>2)for(const o of[-.7,.7])D(n,2377579,o,s===1?a+.75:a+.3,1,1,.06,1).rotation.x=.55}function wn(n,t,e,i,r,s){const a=new or(t.len,e,Math.ceil(t.len),t.highway?6:1);a.rotateX(-Math.PI/2),a.translate(0,0,r);const o=a.attributes.position,c=Math.cos(t.a),l=Math.sin(t.a);for(let u=0;u<o.count;u++){const f=o.getX(u),d=o.getZ(u);o.setY(u,jt(t.x+f*c+d*l,t.z-f*l+d*c)+s)}a.computeVertexNormals();const h=new oe(a,Al(i));h.receiveShadow=!0,h.userData.own=!0,n.add(h)}function iv(n,t=[]){const e=new Pe,i=n.type,{w:r,d:s}=ee[i];if(e.position.set(n.x,0,n.z),e.rotation.y=n.a,i==="gate"){const l=qe(e,0,jt(n.x,n.z),0);for(const h of[-1,1])D(l,11689539,h*1.52,1.38,0,.32,3.25,.48),D(l,Gt,h*1.52,2.65,0,.42,.22,.61),D(l,16764263,h*1.52,2.16,.3,.24,.38,.19,ve,!0),D(l,ue,h*1.52,.38,0,.42,.66,.52);D(l,2644051,0,3,0,3.82,.65,.54),D(l,13987140,0,3.42,0,4.15,.19,.85);for(let h=-1;h<=1;h++)D(l,16763756,h*.46,3,.29,.22,.22,.04,ve,!0).rotation.z=.785;return e}if(i==="road"){if(n.highway){const f=(m,_)=>jt(n.x+m*Math.cos(n.a)+_*Math.sin(n.a),n.z-m*Math.sin(n.a)+_*Math.cos(n.a));wn(e,n,5.6,3621196,0,.23);const d=(m,_=3)=>t.every(g=>Math.abs(m-g)>_);for(let m=-n.len/2+.75;m<n.len/2;m+=1.5){if(!d(m))continue;const _=f(m,0),g=Math.atan2(f(m+.75,0)-f(m-.75,0),1.5);D(e,10988714,m,_+.39,0,1.51,.33,.21).rotation.z=g,Math.floor(m)%3===0&&D(e,16759890,m,_+.58,0,.17,.065,.23,ve,!0)}for(const m of[-1,1]){wn(e,n,.06,15906380,m*.19,.27),wn(e,n,.24,7568258,m*2.68,.24);for(const _ of[.73,1.94])wn(e,n,.68,4213332,m*_,.245);for(let _=-n.len/2;_<n.len/2;_+=3){if(!d(_,2.6))continue;const g=m*1.33,p=m*2.51;if(D(e,16184543,_,f(_,p)+.28,p,3.02,.018,.085).rotation.z=Math.atan2(f(_+1.5,p)-f(_-1.5,p),3),m===-1&&(D(e,12174791,_,f(_,p)+.59,-2.74,3.02,.16,.09).rotation.z=Math.atan2(f(_+1.5,p)-f(_-1.5,p),3),D(e,ue,_,f(_,p)+.4,-2.74,.1,.44,.1)),D(e,16315106,_,f(_,g)+.3,g,1.45,.02,.085),_%18===0&&d(_,4)){const M=f(_,m*2.65);D(e,ue,_,M+1.55,m*2.65,.09,3,.09),D(e,Gt,_,M+3,m*2.35,.16,.12,.8),D(e,16768920,_,M+2.94,m*2.15,.2,.1,.45,ve,!0)}}}return e}const l=el[n.surface||"asphalt"];if(wn(e,n,2.2,l.color,0,.1),n.surface==="sand"||n.surface==="gravel"){const f=n.surface==="sand";for(const d of[-1,1]){wn(e,n,.52,f?15452036:12367272,d*1.36,.12);for(const m of[.24,.79])wn(e,n,.13,f?12026955:7696232,d*m,.13)}return e}for(const f of[-1,1])wn(e,n,.56,12171963,f*1.38,.16),wn(e,n,.09,15131097,f*1.13,.18),wn(e,n,.045,15657694,f*.99,.125);const h=Math.cos(n.a),u=Math.sin(n.a);for(let f=-n.len/2+.6;f<n.len/2;f+=1.6)D(e,16050096,f,jt(n.x+f*h,n.z-f*u)+.13,0,.7,.02,.1);return e}if(i==="circle"){const l=new Vs(2.48,4.92,48);l.rotateX(-Math.PI/2);const h=l.attributes.position,u=(m,_)=>jt(n.x+m*Math.cos(n.a)+_*Math.sin(n.a),n.z-m*Math.sin(n.a)+_*Math.cos(n.a));for(let m=0;m<h.count;m++)h.setY(m,u(h.getX(m),h.getZ(m))+.19);const f=new oe(l,Al(4543586));f.userData.own=!0,e.add(f);for(let m=0;m<24;m++){const _=m*Math.PI/12,g=3.7*Math.cos(_),p=3.7*Math.sin(_);D(e,Gt,g,u(g,p)+.23,p,.09,.03,.46).rotation.y=-_}const d=qe(e,0,jt(n.x,n.z)+.22,0);D(d,8433770,0,-.32,0,4.9,.84,4.9,Qt),Rr(d,0,0);for(const m of[-1,1])D(d,16628035,m*1.4,.28,0,.86,.6,.86,on);return e}if(i==="bridge"){const l=h=>jt(n.x+h*Math.cos(n.a),n.z-h*Math.sin(n.a))+Eu(h);for(let h=-12;h<12;h++){const u=h+.5,f=(l(h)+l(h+1))/2,d=Math.atan(l(h+1)-l(h)),m=qe(e,u,f,0);m.rotation.z=d,D(m,4674657,0,-.05,0,1.13,.34,3.35);for(const _ of[-1,1])D(m,13885404,0,.31,_*1.58,1.15,.41,.13);h%2===0&&D(m,16764776,0,.14,0,.77,.02,.1),(h===-5||h===4)&&D(e,8886168,u,f-2.05,0,.74,3.75,2.76)}return e}if(i==="path")return wn(e,n,1,13481615,0,.09),e;const a=qe(e,0,0,0),o=Math.cos(n.a),c=Math.sin(n.a);if(a.position.y=Math.max(...[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]].map(([l,h])=>jt(n.x+l*r/2*o+h*s/2*c,n.z-l*r/2*c+h*s/2*o))),["company","factory","firehouse","shelter","pump"].includes(i)){D(a,8029835,0,-.54,0,r,1.1,s);const l={company:2516098,factory:11887426,firehouse:12793653,shelter:4359282,pump:3377868}[i],h=i==="company"?6:i==="factory"?2:1;for(let u=0;u<h;u++){const f=u*1.66;D(a,l,0,f+.85,-.2,r-.6,1.68,s-.9),D(a,Gt,0,f+1.69,-.2,r-.35,.14,s-.68);for(const d of[-1,1]){D(a,Rn,d*(r/2-.29),f+.97,-.2,.06,.74,s-1.4,ve,!0);for(let m=-1;m<=1;m++)D(a,Rn,m*r*.26,f+.95,-.2+d*(s/2-.44),r*.22,.76,.06,ve,!0)}}if(D(a,ue,0,.72,s/2-.56,r*.33,1.45,.2),D(a,16763489,0,1.51,s/2-.35,r*.46,.16,.65),i==="factory")for(const u of[-2,0,2])D(a,6583428,u,3.95,-1.55,.7,4.3,.7,Qt),D(a,16771544,u,5.55,-1.55,.74,.5,.74,Qt),D(a,15160887,u,6,-1.55,.78,.4,.78,Qt);else i==="company"?(D(a,3624545,0,10.45,0,3,.95,3),D(a,Gt,.8,11,0,.11,2.7,.11),D(a,16734018,.8,12.4,0,.23,.24,.23,on,!0)):i==="pump"?(D(a,10410220,0,2.2,0,1.76,1.27,1.76,Qt),D(a,l,0,2.88,0,1.93,.22,1.93,Qt)):(D(a,l,0,2.12,0,1.85,.91,.38),D(a,Gt,0,2.12,.2,1.15,.2,.05),D(a,Gt,0,2.12,.2,.21,.76,.05));return e}if(["flat","parking","park","store"].includes(i)&&D(a,9273973,0,-1,0,r,2,s),i==="bank"){D(a,10132113,0,-.48,0,r,1,s),D(a,1724515,0,1.62,-.44,4.54,3.2,2.82);for(const l of[-1,1])D(a,Rn,l*2.28,1.61,-.38,.04,1.8,2.23,ve,!0),D(a,6660780,l*.36,1.12,1.01,.68,2.1,.05,ve,!0),D(a,Gt,l*.78,1.44,1.51,.31,2.72,.31,Qt),D(a,Gt,l*2,1.44,1.51,.31,2.72,.31,Qt),D(a,15974239,l*1.5,1.37,1.1,.65,1.1,.24),D(a,ue,l*1.5,1.54,1.24,.45,.34,.04);return D(a,Gt,0,2.88,0,4.9,.25,3.99),D(a,1463398,0,3.27,0,4.68,.61,3.75),D(a,15973718,0,3.63,0,4.9,.18,3.95),D(a,16368204,0,3.27,1.95,.96,.15,.96,Qt,!0).rotation.x=Math.PI/2,D(a,2382184,0,3.27,2.06,.43,.43,.07).rotation.z=Math.PI/4,e}if(i==="landfill"||i==="graveyard"){const l=i==="landfill";D(a,l?7757383:7972202,0,-.52,0,r,1.1,s);for(const h of[-1,1])D(a,l?8488843:3696717,h*(r/2-.14),.36,0,.26,.78,s),l||Rr(a,h*2.06,-1.84,!0);if(l){for(let h=0;h<18;h++){const u=(h%6-2.5)*.91,f=(Math.floor(h/6)-1)*1.3;D(a,[6838091,11113846,6913654,10183244][h%4],u,.3,f,1.35,.64+h%5*.21,1.5,on)}D(a,16167473,-2.35,.68,2.25,1.1,1.34,.2)}else{D(a,14340273,0,.08,0,.88,.06,s);for(const h of[-1.9,-.96,.96,1.9])for(const u of[-.65,.55,1.75])D(a,13224897,h,.41,u,.5,.8,.2),D(a,8095118,h,.14,u+.1,.68,.22,.49)}return e}if(i==="school"||i==="clinic"){const l=i==="school";D(a,7568518,0,-.5,0,r,1,s),D(a,l?13400406:15660270,0,1.62,-.28,r-.4,3.24,s-1),D(a,l?3626613:2395798,0,3.3,-.28,r-.13,.26,s-.61);for(const h of[-1,0,1])for(const u of[.97,2.46])D(a,Rn,h*(r-.8)/3,u,s/2-.74,(r-1.6)/3,.96,.14,ve,!0);return D(a,ue,0,.85,s/2-.61,1,1.7,.15),l?(D(a,Gt,0,3.78,0,1.04,1.04,.33),D(a,ue,0,3.96,.18,.07,.4,.05),D(a,ue,.15,3.78,.18,.33,.07,.05)):(D(a,1344372,0,3.74,.2,1.65,.45,.4),D(a,1344372,0,3.74,.2,.45,1.53,.4)),e}if(["water","solar","recycling"].includes(i)){if(D(a,8689040,0,-.5,0,r,1,s),i==="water"){for(const l of[-.85,.85])for(const h of[-.85,.85])D(a,Gt,l,1.6,h,.19,3.2,.19);D(a,2719407,0,3.48,0,2.73,1.9,2.73,Qt),D(a,Gt,0,3.7,0,2.78,.34,2.78,Qt),D(a,6603736,0,4.62,0,2.96,.5,2.96,Wa),D(a,5815271,0,1.38,0,.36,2.8,.36,Qt),D(a,2450300,0,.57,1.24,1.4,1.14,.5)}else if(i==="solar")for(const l of[-.92,.92])for(const h of[-1,1]){D(a,ue,h*1.16,.47,l,.14,.9,.14);const u=qe(a,h*1.16,1,l);u.rotation.x=.38,D(u,Gt,0,0,0,2.18,.12,1.61);for(const f of[-.7,0,.7])for(const d of[-.38,.38])D(u,2182024,f,.07,d,.66,.045,.71)}else{D(a,3372643,0,.92,-.61,3.7,1.8,1.42),D(a,15134145,0,1.9,-.55,3.92,.24,1.75);for(const l of[-1,0,1])D(a,[3366546,4631141,14984246][l+1],l*1.15,.49,.74,.98,.98,1.09),D(a,ue,l*1.15,1,.74,1.06,.1,1.16)}return e}if(i==="flat"&&(nv(a,n),n.rich)){for(const l of[-1,1])D(a,2121811,l*2.39,.32,0,.22,.63,4.9),D(a,3294803,l*2.28,.53,2.3,.32,1.1,.32),D(a,16764533,l*2.28,1.1,2.3,.33,.18,.33,ve,!0);D(a,2440017,1.4,1.36,2.27,1.1,.28,.17),D(a,15318130,1.4,1.36,2.38,.84,.08,.03,ve,!0)}if(n.unlock&&!n.units)for(const l of[-1,1])D(a,1594218,l*(r/2-.22),1.75,s/2-.22,.13,3.5,.13),D(a,16036693,l*(r/2-.22),3,s/2-.22,.54,1,.1);if(i==="parking"){D(a,5988714,0,.04,0,r,.08,s);const l=Ae(n).capacity;for(let h=0;h<=l;h++)D(a,16777215,-2.3+h*4.6/l,.09,0,.04,.02,2.6)}if(i==="park"){D(a,9420650,0,.05,0,r,.1,s),D(a,14205856,0,.11,0,1,.03,s),Rr(a,-2.6,-2.6),Rr(a,2.6,2.5,!0),Rr(a,-2.6,2.6,!0),Jo(a,-1.2,1,Math.PI/2),Jo(a,1.2,1,-Math.PI/2),D(a,14077888,0,.25,-.3,1.6,.4,1.6,Qt),D(a,8373206,0,.47,-.3,1.35,.05,1.35,Qt),D(a,14077888,0,.75,-.3,.25,.7,.25,Qt);for(const l of[1.2,2.8])for(const h of[-.4,.4])D(a,12866877,l,.9,-2+h,.1,1.8,.1,Qt).rotation.x=-h*.4;D(a,12866877,2,1.75,-2,1.8,.1,.1);for(const l of[1.6,2.4])D(a,ue,l,1.15,-2,.04,1.2,.04),D(a,15906891,l,.55,-2,.45,.08,.3);D(a,4165532,-2,.7,-1.4,.6,.1,1.8).rotation.x=.55,D(a,Zi,-2,.6,-2.4,.6,1.2,.4)}if(i==="store"){D(a,4161400,0,1.1,-.3,4.6,2.2,2.6),D(a,Gt,0,2.3,-.3,4.9,.24,2.9),D(a,10473688,-.8,.95,1.02,2.4,1.3,.05,ve,!0),D(a,7359289,1.4,.85,1.03,.8,1.7,.06);for(let l=0;l<10;l++)D(a,l%2?Gt:12866877,-2.07+l*.46,1.8,1.35,.46,.08,.8).rotation.x=.3;D(a,15906891,0,2.75,.9,2.4,.6,.12,ve,!0);for(const l of[-2.32,2.32])D(a,Rn,l,1.2,-.3,.05,.8,1.4,ve,!0);D(a,7359289,-1,.8,-1.62,.8,1.6,.06),D(a,Zi,1,.3,-1.9,.6,.6,.5),D(a,5599322,1.8,.45,-1.9,.5,.9,.5,Qt);for(let l=0;l<3;l++)D(a,Zi,-1.9+l*.6,.25,1.45,.5,.3,.4),D(a,[15238204,12866877,8038479][l],-1.9+l*.6,.45,1.45,.4,.2,.3,on)}if(i==="security"&&(D(a,2318176,0,.95,0,1.85,1.95,1.65),D(a,Gt,0,2,0,2.25,.16,2.05),D(a,Rn,0,1.32,0,1.89,.8,1.7,ve,!0),D(a,15839296,0,.82,0,1.92,.13,1.71),D(a,2772050,.52,2.33,0,.1,.72,.1,Qt),D(a,Gt,.52,2.7,.1,.32,.24,.54).rotation.x=.32,D(a,ue,.52,2.61,.38,.22,.17,.06)),i==="lamp"&&(D(a,ue,0,.1,0,.4,.2,.4,Qt),D(a,ue,0,1.4,0,.12,2.8,.12,Qt),D(a,16773296,0,2.9,0,.45,.4,.45,on,!0),D(a,ue,0,3.15,0,.6,.25,.6,Wa)),i==="tree"&&Rr(a,0,0,n.id.charCodeAt(n.id.length-1)%2),i==="bench"&&Jo(a,0,0,0),i==="fence")for(let l=-1.4;l<=1.4;l+=.35)D(a,Gt,l,.4,0,.12,.8,.08),(!l||l<1.2)&&D(a,Gt,l+.17,.55,0,.36,.08,.05);return e}function rv(n){const t=new Pe;for(const r of[-.1,.1])D(t,ue,r,.2,0,.13,.4,.14);D(t,[13258816,3504813,15906891,7820691][n%4],0,.61,0,.42,.5,.25),D(t,12814176,0,1,0,.38,.4,.37,on),D(t,4402985,0,1.12,-.04,.4,.25,.38,on);for(const r of[-.26,.26]){const s=qe(t,r,.8,0);D(s,12814176,0,-.2,0,.12,.4,.13)}const e=qe(t,0,0,0);D(e,Gt,0,0,0,.42,.04,.42,Qt),D(e,16745776,0,.08,0,.28,.16,.28,on);const i=qe(t,0,0,0);return D(i,ue,.24,1.18,0,.035,.85,.035,Qt),D(i,3581628,0,1.56,0,1.25,.34,1.25,Wa),t}function sv(n){n.updateMatrixWorld(!0);const t=new Map,e=n.matrixWorld.clone().invert();n.traverse(i=>{if(!i.isMesh||i.userData.own)return;const r=[i.geometry.id,i.material.id,Math.max(i.scale.x,i.scale.y,i.scale.z)>.65].join("/");t.has(r)||t.set(r,[]),t.get(r).push(i)});for(const i of t.values()){if(i.length<3)continue;const r=i[0],s=new tr(r.geometry,r.material,i.length);s.castShadow=s.receiveShadow=!0,s.userData.small=Math.max(...r.scale.toArray())<=.65,i.forEach((a,o)=>{s.setMatrixAt(o,a.matrixWorld.premultiply(e)),a.removeFromParent()}),n.add(s)}return n}function av(n,t,e,i,r){var y;const[s,a,o,c,l,h,u,f,d]=n.children,m=["Party","Festival"].includes(t.activity),_=i*5+t.id,g=Math.sin(i*12+t.id),p=t.activity==="Arguing",M=t.activity==="Talking",S=t.activity==="Sharing food",x=e&&t.id<e.id==Math.sin(i*2)>0,T=t.seat&&!r,E=Math.sin(_);e&&!r&&(n.rotation.y=Math.atan2(e.x-t.x,e.z-t.z)),n.rotation.z=m?.16*E:p?.09*E:0,n.rotation.x=p?.12+.1*E:0,m&&(n.position.y+=Math.abs(E)*.23),r&&(n.position.y+=Math.abs(g)*.045),s.rotation.x=T?-1.5:r?g*.63:m?.45*E:0,a.rotation.x=T?-1.5:-s.rotation.x;for(const[R,I]of[h,u].entries()){const N=R?1:-1;I.rotation.z=m?N*(2+.5*E):p?N*.5:0,I.rotation.x=r?N*g*.65:m?.5*E:p?-1.55+N*.7*E:S?-1.4+.25*E:M&&x&&R?-1+.5*E:t.activity==="Watching"?-.7:0}const A=M&&!x?.045*Math.sin(_*1.6):0;c.position.y=1+A,l.position.y=1.12+A,f.visible=!!(S&&e&&t.id<e.id&&!r),f.visible&&f.position.set(0,.88+.16*Math.cos(i*4),.2+(Math.hypot(t.x-e.x,t.z-e.z)-.4)*(.5+.5*Math.sin(i*2))),d.visible=!!(r&&t.raining);const C=(y=n.userData).tools??(y.tools={}),v=r?null:t.activity.startsWith("Reading")?"book":t.activity.startsWith("Watering")?"can":t.activity.includes("fence")?"brush":t.activity==="Sweeping the steps"?"broom":t.activity==="Polishing the car"?"cloth":t.activity.includes("tea")?"cup":t.activity==="Shopping"?"bag":null;for(const[R,I]of Object.entries(C))I.visible=R===v;if(v){if(!C[v]){const I=C[v]=qe(n,0,0,0);if(v==="book")for(const N of[-1,1])D(I,2716012,N*.13,0,0,.26,.035,.33).rotation.z=N*.24,D(I,Gt,N*.13,.024,0,.24,.025,.29).rotation.z=N*.24;else if(v==="can"){D(I,3776172,0,0,0,.33,.27,.3,Qt),D(I,3776172,0,.02,.22,.08,.09,.32).rotation.x=-.4;for(let N=0;N<3;N++)D(I,8840191,N*.045-.04,-.19,.43,.026,.28,.026).rotation.x=-.28}else v==="brush"||v==="broom"?(D(I,Zi,0,0,0,.05,v==="brush"?.4:1,.05),D(I,v==="brush"?Gt:14857304,0,v==="brush"?.25:-.48,0,.26,.17,.09)):v==="cup"?D(I,Gt,0,0,0,.18,.2,.18,Qt):v==="bag"?D(I,13867847,0,0,0,.33,.36,.2):D(I,8246527,0,0,0,.34,.29,.04)}const R=C[v];R.visible=!0,R.position.set(.23,.62,.36),u.rotation.x=-1.35,v==="book"&&(R.position.set(0,.72,.34),R.rotation.x=.65,h.rotation.x=u.rotation.x=-1.42),v==="can"&&(R.rotation.x=.42+.16*E,n.rotation.x=.16),v==="broom"&&(R.position.set(.21+.24*E,.57,.35),R.rotation.z=E*.32),(v==="brush"||v==="cloth")&&(R.position.y=.61+E*.2,u.rotation.x+=E*.45),v==="cup"&&(R.position.set(.12,.84+.14*E,.24),u.rotation.x=-1.85-.45*E),v==="bag"&&(u.rotation.x=-.26,R.position.set(.28,.35,.16))}!r&&t.activity==="Stretching by the fountain"&&(h.rotation.z=-2.1-.65*E,u.rotation.z=-h.rotation.z),!r&&t.activity==="Watching birds"&&(n.rotation.x=-.16,u.rotation.x=-2.38),!r&&t.activity==="Cooling off in the shade"&&(h.rotation.x=u.rotation.x=-.8,n.rotation.z=.08*E),!r&&e&&t.activity.startsWith("Welcoming")&&(u.rotation.z=2.1+.4*E)}const Yr=[{type:"security",risk:"Theft",threshold:10,damage:0,loss:700,range:14},{type:"firehouse",risk:"Fire",threshold:35,damage:30,loss:1400,range:19},{type:"pump",risk:"Flood",threshold:90,damage:20,loss:2200,range:17},{type:"shelter",risk:"Earthquake",threshold:300,damage:45,loss:3600,range:26}],pf=[{type:"factory",unlock:50,name:"Mira Steel",payment:32e3},{type:"company",unlock:200,name:"Northstar Labs",payment:68e3}],ov=[...Yr.map(n=>({unlock:n.threshold,special:n.risk+" · "+ee[n.type].name})),...pf.map(n=>({unlock:n.unlock,special:ee[n.type].name+" offer"}))];function uo(n){return pf.filter(t=>{var e;return n.peak>=(((e=n.contracts)==null?void 0:e[t.type])||0)*500+t.unlock})}function cv(n,t,e,i,r){const s=uo(n).find(o=>o.type===t);if(!s)return!1;const a=n.contracts??(n.contracts={});return a[t]=(a[t]||0)+1,n.money+=s.payment,(n.zones??(n.zones=[])).push({kind:t,plots:[[e,i]],a:r,investor:s.name}),!0}const Ye=n=>n.type==="store"?2*(n.level||1):n.type==="factory"?16:n.type==="company"?24:0;function lv(n,t,e){return!t||t.age<18||t.job||!Ye(n)||n.cond===0||e.filter(i=>i.job===n.id).length>=Ye(n)?!1:(t.job=n.id,delete t.chosen,!0)}function hv(n){var t;if(!Ce[(t=n.incident)==null?void 0:t.service]&&n.incident&&!n.incident.safe){const e=n.incident,i=n.objects.find(s=>s.id===e.target),r=Yr.find(s=>s.type===e.service);i&&r&&n.objects.some(s=>s.type===r.type&&s.cond>0&&Xa(s,i)<=r.range)&&(e.safe=!0,e.response=ee[r.type].name)}}function Rl(n,t,e=!1){const i=new Map(n.objects.filter(Ye).map(s=>[s.id,s]));for(const s of i.values())s.staff=0;const r=[];for(const s of t){const a=i.get(s.job);if(a&&a.staff<Ye(a)){a.staff++;continue}delete s.job,!s.movingIn&&!(s.age<18)&&r.push(s)}if(e)for(const s of i.values()){if(s.manual||!s.cond||s.staff>=Ye(s)||!r.length)continue;let a=0;for(let o=1;o<r.length;o++)Xa(s,r[o])<Xa(s,r[a])&&(a=o);r.splice(a,1)[0].job=s.id,s.staff++}}const Xa=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z);function lu(n,t,e){var a,o;const i=n.objects.find(c=>c.type===t.type&&c.cond>0&&Xa(c,e)<=t.range),r=i||e.rich&&t.type==="security",s={risk:t.risk,day:n.day,target:e.id,service:t.type,loss:t.loss,damage:t.damage,safe:!Ce[t.type]&&!!r,witness:(o=(a=e.units)==null?void 0:a.flatMap(c=>c.family||[])[0])==null?void 0:o.name,guarded:!!e.rich};return n.incident=s,s.safe&&(s.response=i?ee[t.type].name:"Estate security"),s}function uv(n){const t=n.incident;return Ce[t==null?void 0:t.service]?Pu(n):!t||t.safe||n.money<t.loss/4?!1:(n.money-=t.loss/4,t.safe=!0,t.response="Emergency crew",!0)}function fv(n,t=Math.random){var h,u;for(const f of n.objects)f.cond&&f.staff&&(f.sales=(f.sales||0)+f.staff*(f.type==="store"?5:12));const e=n.incident;if(e){const f=n.objects.find(d=>d.id===e.target);if(f&&!e.safe){if(e.service==="security"){(e.warned||e.guarded)&&(e.loss=Math.round(e.loss/2));const d=(u=(h=f.units)==null?void 0:h.find(m=>{var _;return((_=m.account)==null?void 0:_.cash)>0}))==null?void 0:u.account;d&&(e.stolen=Math.min(d.cash,Math.floor(e.loss/3)),d.cash-=e.stolen)}n.money-=e.loss;for(const d of f.units||[f]){d.cond=Math.max(0,d.cond-e.damage);for(const m of d.family||[])m.mood=Math.max(-40,m.mood-8),e.service==="clinic"&&(m.health=Math.max(25,m.health-12))}}return n.lastIncident={...e,cancelled:!f},delete n.incident,n.safeUntil=n.day+3,f?e.risk+(e.safe?" · Protected by "+e.response:" · Lost ₹"+e.loss):""}if(n.day<n.safeUntil||!n.community||!(n.peak>=10)||t()>.19)return"";const i=Yr.filter(f=>n.peak>=f.threshold&&(f.risk!=="Flood"||n.weather==="Rain")),r=n.objects.filter(f=>{var d;return(d=f.units)==null?void 0:d.some(m=>{var _;return(_=m.family)==null?void 0:_.some(g=>g.health<65)})});if(n.peak>=20&&(r.length||t()>.8)){const f=r.length?r:n.objects.filter(d=>d.population);if(f.length)return lu(n,{type:"clinic",risk:"Medical emergency",loss:900,damage:0},f[Math.floor(t()*f.length)]),n.incident.opens=Math.floor(t()*11)+3,""}const s=i[Math.floor(t()*i.length)],a=n.objects.filter(f=>{var d;return f.cond>0&&(((d=f.units)==null?void 0:d.some(m=>m.occupied))||Ye(f))});if(!a.length)return"";const o=s.risk==="Flood"?a.filter(f=>ci.some(([d,m,_])=>Math.hypot(d-f.x,m-f.z)<_+12)):[],c=o.length?o:a,l=lu(n,s,c[Math.floor(t()*c.length)]);return l.opens=Math.floor(t()*12)+3,""}function dv(n){const e=new un,i=[16777215,2442843,16772524,13973796,2107701,16777215].map(g=>{const p=new tr(e,new er({color:g}),72);return p.frustumCulled=!1,p.instanceMatrix.setUsage(ap),n.add(p),p}),r=[15261373,4355748,16567395,12929079,16119543,5146239,4804971],s=new be;for(let g=0;g<72;g++){const p=new Dt(r[g*3%7]);i[0].setColorAt(g,p),i[5].setColorAt(g,g%4>=2&&g%5===0?new Dt(12964053):p)}i[2].material.emissive.setHex(16767608),i[3].material.emissive.setHex(10164497);let a=[],o="",c;const l=new Pe;n.add(l);const h=[],u={green:4456337,amber:16759590,red:16726056},f=new Map;function d(g,p,M,S,x,T,E,A,C=!1){f.has(A)||f.set(A,C?new hn({color:A}):new er({color:A}));const v=new oe(e,f.get(A));return v.position.set(g,jt(g,M)+p,M),v.scale.set(S,x,T),v.rotation.y=-E,l.add(v),v}function m(g){const p=g.filter(x=>["road","bridge","circle"].includes(x.type)).map(x=>[x.id,x.x,x.z,x.a,x.len,x.cond===0]).join("|");if(p===o&&c&&c.h===g.find(x=>x.highway))return c;o=p;const M=c;if(c=md(g),c.time=(M==null?void 0:M.time)||0,c.h){const x=gd(c.h);if((M==null?void 0:M.h)===c.h)for(const T of a)if(!T.route)x[T.id]=T;else{const E=c.entries.find(C=>C.x===T.entry.x),A=E==null?void 0:E.routes.find(C=>C.exit===T.route.exit&&Math.abs(C.len-T.route.len)<.01);A&&(x[T.id]={...T,route:A,entry:E})}a=x}for(const x of l.children)x.dispose();l.clear(),h.length=0;for(const x of c.lights){if(!x.highway)for(let T=-4;T<=4;T++){const E=Math.sqrt(2.8223999999999996-(T*.36)**2);d(x.x,.195,x.z+T*.36,E*2,.04,.38,0,4739159)}for(const{a:T,main:E}of x.arms){const A=x.highway&&E,C=x.highway?3.85:2.38,v=(R,I,N,j,q,k,$,G)=>d(x.x+R*Math.cos(T)-I*Math.sin(T),N,x.z+R*Math.sin(T)+I*Math.cos(T),j,q,k,T,$,G);if(x.highway&&!A){for(let R=0;R<7;R++)v(2.66+R*.13,0,.267-R*.014,.16,.036,2.24+1.36*(1-R/6)**2,4213332);for(const R of[-1,1]){v(5.35,R*.54,.17,.88,.02,.085,16184283);for(const N of[-1,1]){const j=v(5.35+R*.29,R*.54+N*.11,.17,.36,.02,.085,16184283);j.rotation.y+=N*R*.7}}}const y=A?-2.86:-1.39;if(v(C,y,1.23,.105,2.2,.105,2699834),v(C,y,2.22,.36,1.05,.39,1384748),Object.keys(u).forEach((R,I)=>{const N=v(C,y,1.91+I*.31,.45,.245,.46,u[R],!0);N.userData={name:R,main:E}}),v(C,A?-1.35:-.56,A?.31:.215,.13,.025,A?2.26:.98,16774872),!A)for(let R=-3;R<=3;R++)v(C-.57,R*.28,.21,.52,.024,.14,16381671)}}const S=new Map;for(const x of l.children){const T=x.material.id+"/"+x.userData.main;S.has(T)||S.set(T,[]),S.get(T).push(x)}l.clear();for(const x of S.values()){const T=x[0],E=new tr(e,T.material,x.length);x.forEach((A,C)=>{A.updateMatrix(),E.setMatrixAt(C,A.matrix)}),T.userData.name&&h.push({...T.userData,mesh:E}),l.add(E)}return c}const _=(g,p)=>{const M=c.h;for(const x of i)x.visible=!!M;if(!M)return;const S=[...Object.values(g.vehicles||{}).filter(x=>["Arriving","Leaving"].includes(x.status)),...g.trips||[]];_d(c,a,p,S);for(const{main:x,name:T,mesh:E}of h)E.visible=Ru(c.time,x)===T;for(let x=0;x<72;x++){const T=a[x],{x:E,z:A,angle:C,truck:v}=T,y=jt(E,A)+(Math.abs(A-M.z)<2.8?.25:.15)+(T.lift||0),R=Math.sin(C),I=-Math.cos(C),N=(j,q,k,$,G,rt)=>{s.rotation.y=C-Math.PI/2,s.position.set(E+q*R,y+k,A-q*I),s.scale.set($,G,rt),s.updateMatrix(),i[j].setMatrixAt(x,s.matrix)};N(4,0,.12,v?2.48:1.45,.18,.86),N(3,v?-1.44:-.87,.38,.04,.12,.68),N(5,-.1,v?1.33:.85,v?2.17:.85,.06,.77),N(0,0,.33,v?2.85:1.72,.47,.83),N(1,-.1,v?.85:.67,v?2.15:.94,v?.93:.34,.74),N(2,v?1.44:.87,.39,.035,.1,.61)}for(const x of i)x.instanceMatrix.needsUpdate=!0};return _.net=()=>c,_.rebuild=m,_}function pv(n,t){if(Math.abs((n.lift||0)-(t.lift||0))>1.25)return!1;const e=t.x-n.x,i=t.z-n.z;if(Math.abs(e)>2.6||Math.abs(i)>2.6)return!1;const r=Math.abs(Math.cos(n.angle-t.angle)),s=Math.abs(Math.sin(n.angle-t.angle));for(const a of[n,t]){const o=a===n?t:n,c=Math.sin(a.angle),l=Math.cos(a.angle);if(Math.abs(e*c+i*l)>a.scale+o.scale*(r+.55*s)+.04||Math.abs(e*l-i*c)>.55*a.scale+o.scale*(.55*r+s)+.04)return!1}return!0}function mv(n,t,e,i,r){var T;const s=n.status==="Arriving",a=s?n.road.arrival:n.road.departure,o=a[n.index],c=gt(n,o),l=!!o.reverse,h=l||s&&gt(n,n.bay)<3.8,u=l&&!((T=a[n.index+1])!=null&&T.reverse);let f=h?1.65:o.slow&&c<1?3.8:9;u||n.index===a.length-1?f=Math.min(f,Math.sqrt(7*c)):(o.slow||a[n.index+1].slow)&&(f=Math.min(f,Math.sqrt(12*c+10)));const d=Math.atan2(o.x-n.x,o.z-n.z)+(l?Math.PI:0),m=Math.atan2(Math.sin(d-n.angle),Math.cos(d-n.angle)),_=n.angle+Math.max(-t*4,Math.min(t*4,m)),g=Math.sin(d),p=Math.cos(d);r&&!l&&(f=Math.min(f,Math.sqrt(12*Ba(r,n,g,p))));for(const E of n.road.junctions){const A=gt(n,E);A>9||A<3.4||(E.x-n.x)*g+(E.z-n.z)*p<0||e.some(C=>C!==n&&C.status!=="Parked"&&gt(C,E)<3.4)&&(f=Math.min(f,Math.sqrt(Math.max(0,12*(A-3.8)))))}for(const E of e){if(E===n||E.status==="Parked")continue;const A=E.x-n.x,C=E.z-n.z,v=(A*g+C*p)*(l?-1:1);v>0&&v<9&&Math.abs(A*p-C*g)<1&&(f=Math.min(f,Math.max(0,(v-2.25)*1.6)))}const M=Math.max(0,Math.min(n.velocity+t*3.6,Math.max(n.velocity-t*7,f)));n.braking=M<n.velocity||M<.15;const S=c?Math.min(1,M*t/c):1,x={x:n.x+(o.x-n.x)*S,z:n.z+(o.z-n.z)*S,angle:_,scale:n.scale};if(x.lift=Si(i,x,_),e.some(E=>E!==n&&pv(x,E))){n.velocity=0,n.braking=!0;return}Object.assign(n,x),n.velocity=M,!(S<1)&&(n.x=o.x,n.z=o.z,u&&(n.velocity=0,n.pause=.35),++n.index===a.length&&(n.braking=!1,n.status=s?"Parked":"Away",n.velocity=0))}function gv(n,t,e){if(t<=0)return;const i=Object.values(n.vehicles),r=n.clock>=7&&n.clock<14&&n.weather!=="Rain",s=h=>h.status==="Leaving"||h.status==="Arriving",a=i.filter(h=>s(h)||h.status==="Parked"),o=a.filter(s),c=n.objects.filter(h=>h.type==="bridge");for(const h of i)!h.road||s(h)||h.status!==(r?"Parked":"Away")||o.some(u=>u.status!==(r?"Leaving":"Arriving"))||!r&&a.some(u=>gt(u,h.road.arrival[0])<5)||r&&o.some(u=>gt(u,h.bay)<9||u.lot===h.lot&&gt(u,u.bay)<10)||(r||(Object.assign(h,h.road.arrival[0]),a.push(h),h.angle=-Math.PI/2),h.status=r?"Leaving":"Arriving",h.index=1,h.velocity=0,o.push(h));const l=Math.ceil(t*30);for(let h=0;h<l;h++)for(const u of o)s(u)&&(u.pause>0?u.pause-=t/l:mv(u,t/l,a,c,e))}function _v(n){let t;const e=n.vehicles||{},i=JSON.stringify(n.objects.map(s=>[s.id,s.x,s.z,s.a,s.len,s.cond>0,s.level])),r=n.roadLayout===i;n.roadLayout=i,n.vehicles={};for(const s of n.objects.filter(a=>a.cars)){const{capacity:a,points:o}=Ae(s);s.cars.forEach((c,l)=>{const h=o[l],u=e[c],f=["lanes2",s.id,h.x,h.z,s.a,a].join("/");if(r&&(u==null?void 0:u.key)===f){n.vehicles[c]=u;return}const d=wu(n.objects,s,l,t??(t=Un(n.objects))),m=(u==null?void 0:u.key)===f&&JSON.stringify(u.road)===JSON.stringify(d);n.vehicles[c]=m?u:{key:f,id:c,lot:s.id,bay:h,road:d,scale:3.65/a,...d==null?void 0:d.arrival[0],velocity:0,angle:-Math.PI/2,status:d?"Away":"Blocked"}})}}const mf="blockhouse-v4";function gf(n){Object.assign(n,{v:4,serial:n.serial||0,clock:n.clock??8,weather:n.weather||"Clear",graphics:n.graphics||"high",radius:n.radius??(n.v<4?70:22)});const t=n.objects.find(e=>e.fixed&&(e.gate||e.highway)&&!e.north);if(t){const e=!!t.corner&&Math.abs(t.a)>.01;t.fixed=!1;const i=Un(n.objects).get(t)||[],r=Math.min(-51,...n.objects.filter(a=>!a.len).map(a=>a.z-8),...(n.zones||[]).flatMap(a=>a.plots.map(([,o])=>o-8))),s=Mf(r);if(n.objects.push(s),e){if(n.objects=n.objects.filter(a=>a!==t),i.length){const a=t.x+(r-t.z)/-Math.tan(t.a),o=Math.min(a,...i.map(l=>l.x)),c=Math.max(a,...i.map(l=>l.x));if(c-o>.05){const l=(o+c)/2;n.objects.push({...wi("road",l,r-(l-a)*Math.tan(t.a),t.a,(c-o)/Math.cos(t.a)),feeder:!0})}}}else if(i.length||n.objects.some(a=>a.units)){delete t.gate,delete t.highway,t.feeder=!0;const a=Math.min(t.x+t.len/2-1,74);Math.abs(t.z-r)>.1&&n.objects.push({...wi("road",a,(t.z+r)/2,Math.PI/2,Math.abs(t.z-r)),feeder:!0})}else n.objects=n.objects.filter(a=>a!==t);n.radius=Math.max(n.radius,54,Math.abs(r)+3)}for(const e of n.objects)e.id=String(e.id??wi(e.type,0,0).id),e.a??(e.a=0),e.type==="flat"&&(e.style??(e.style=0),e.units??(e.units=Array.from({length:e.floors||1},()=>({...Ps(),rent:e.rent??900,occupied:!!e.occupied}))),e.units=e.units.map(i=>({...Ps(),...i})),e.floors=Math.ceil(e.units.length/(e.roomsPerFloor||1)));return zs(n),n}const Ps=()=>({rent:900,quality:1,cond:100,occupied:!1}),wi=(n,t,e,i=0,r)=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),type:n,x:t,z:e,a:i,...r&&{len:r},...n==="flat"&&{floors:1,style:Math.floor(Math.random()*3),units:[Ps()]}});function xv(n,t=900){return n.roomsPerFloor=5,n.floors=2,n.units=Array.from({length:10},()=>({...Ps(),rent:t})),n}function _f(n,t=900){if(n.floors>=12)return!1;n.floors++;for(let e=0;e<(n.roomsPerFloor||1);e++)n.units.push({...Ps(),rent:t});return!0}function xf(n){const t=n.units.filter(e=>e.occupied);return{filled:t.length,total:n.units.length,income:t.reduce((e,i)=>e+i.rent,0)}}function qa(n,t){n.rent=Math.max(100,Math.min(5e3,Math.round(t/50)*50)),delete n.unlisted,n.occupied||delete n.expected}const vf=n=>Math.ceil(n.day/30)*30+1,Ws=(n,t)=>Math.min(5e3,n.rent+t);function vv(n,t,e){return!Number.isInteger(e)||e<50||e%50||e>5e3-Math.min(...t.units.map(i=>i.rent))?!1:(t.rentNotice={amount:e,day:vf(n)},!0)}function Cl(n,t,e,i,r){const s=Ws(e,i);if(s<=e.rent)return 0;const{fair:a,score:o}=Pi(n,t,e,r),c=a*(e.family[0].budgetFactor??1)*(e.family.some(l=>l.job)?1.12:1);return Math.max(.02,Math.min(.98,.09+.65*(s-e.rent)/e.rent+.75*(s/c-1)+(55-o)/220))}function Mv(n,t,e,i){const{amount:r}=t.rentNotice,s=[];for(const[a,o]of t.units.entries()){const c=Ws(o,r);if(!(c===o.rent||o.unlisted)){if(o.occupied){const l=e()<Cl(n,t,o,r,i);s.push({index:a,name:o.family[0].name,left:l}),l&&(o.occupied=!1,o.listAfter=n.day+1)}qa(o,c)}}return delete t.rentNotice,t.renewals={day:n.day,decisions:s},s}function Mf(n=-51){return{...wi("road",0,n,0,180),fixed:!0,highway:!0,north:!0}}function yv(){return gf({v:4,money:48e3,day:1,clock:14,radius:54,community:!0,objects:[Mf()]})}function yf(){for(const n of[mf,"blockhouse-v3","blockhouse-v2","blockhouse-v1","blockhouse"])try{const t=JSON.parse(localStorage.getItem(n));if(Array.isArray(t==null?void 0:t.objects)&&Number.isFinite(t.money)&&Number.isFinite(t.day)&&t.objects.every(e=>ee[e.type]&&Number.isFinite(e.x)&&Number.isFinite(e.z)))return gf(t)}catch{}return null}function Le(n){try{return localStorage.setItem(mf,JSON.stringify(n)),!0}catch{return!1}}function hu(n,t){const{w:e,d:i}=Li(t),r=Math.cos(t.a),s=Math.sin(t.a),a=n.x-t.x,o=n.z-t.z;return Math.max(0,Math.hypot(Math.max(0,Math.abs(a*r-o*s)-e/2),Math.max(0,Math.abs(a*s+o*r)-i/2))-2.5)}function Xs(n,t=Un(n.objects)){const e=new Set;for(const[i,r]of t)r.some(s=>Number.isFinite(s.cost))&&e.add(i);return e}function Pi(n,t,e,i=Xs(n)){var u,f,d;const r=(m,_)=>n.objects.some(g=>g.type===m&&g.cond!==0&&(m!=="road"||i.has(g))&&hu(t,g)<=_),s=[];let a=35+e.quality*12;for(const[m,_,g,p]of[["road",3,15,"No road link to town"],["parking",6,10,"No parking nearby"],["park",8,12,"No park nearby"],["store",9,8,"No store nearby"],["security",12,16,"Safety"],["lamp",5,5,"Dark at night"]])(t.rich&&m==="security"||r(m,_))&&!(m==="parking"&&e.occupied&&!e.parking)?a+=g+2*Math.max(0,...n.objects.filter(M=>M.type===m&&M.cond&&hu(t,M)<=_).map(M=>M.level-1)):s.push(p);const o=Math.min(...(e.family||[{mood:0}]).map(m=>m.mood));if(a+=o,o<-10&&s.push("Neighbour disputes"),t.rich&&(a+=8),!t.rich&&r("store",.8)&&(a-=10,s.push("Store noise next door")),t.clinic&&(a+=5),t.school&&(a+=5),(u=e.family)!=null&&u.some(m=>m.health<70)&&(a-=8),(f=t.environment)!=null&&f.air&&(a-=t.environment.air,s.push("Air pollution")),(d=t.environment)!=null&&d.noise&&(a-=t.environment.noise,s.push("Industrial noise")),n.community&&t.supplies)for(const[m,_]of Object.entries(Ti)){const{need:g,received:p,available:M}=t.supplies[m],S=e.occupied&&g?p/g:Math.min(1,M/_.use);a+=S*9-3,S<1&&s.push(_.name+" shortage")}a=Math.max(1,a);const c=Math.round(450+e.quality*200+a*5),l=e.rent/c,h=Math.min(.92,Math.max(5e-4,(1+Math.min(10,n.favours||0)*.02)*(a/100)*.33*Math.exp(4*(1-l))));return e.rent>c&&(a-=(e.rent-c)/8,s.push("Rent is too high")),e.cond<60&&(a-=(60-e.cond)/2,s.push("Needs repair")),{score:Math.round(Math.max(0,Math.min(100,a))),why:s,fair:c,chance:h}}function Sv(n,t=Math.random){const e=n.day*24+Math.floor(n.clock);if(!n.community||e%2||n.round===e)return;n.round=e;const i=Un(n.objects),r=Xs(n,i);for(const s of n.objects.filter(a=>a.units))if(s.units.some(a=>!a.occupied&&!a.unlisted&&!a.expected)&&!(s.zoned&&!As(i,s)))for(const a of s.units)!a.unlisted&&n.day>=(a.listAfter||0)&&!a.occupied&&!a.expected&&t()<Pi(n,s,a,r).chance&&(a.expected=!0)}function bv(n){for(const t of n.objects)for(const e of t.units||[])e.occupied&&(n.rentEarned=(n.rentEarned||0)+e.rent/720)}function Ev(n,t=Math.random){var c,l,h;n.notice="",n.day++,Zf(n),n.weather=["Clear","Cloudy","Rain","Clear"][n.day%4];for(const u of n.objects)!u.fixed&&!u.feeder&&!u.units&&(u.cond=Math.max(0,u.cond-.6/u.level));const e=Un(n.objects),i=Xs(n,e),r=n.objects.filter(u=>u.type==="flat"),s=[];for(const u of r){for(const d of u.units)d.cond=Math.max(0,d.cond-.2);if(((c=u.rentNotice)==null?void 0:c.day)===n.day){s.push(...Mv(n,u,t,i));continue}const f=!n.community&&(!u.zoned||As(e,u));for(const d of u.units){if(!d.occupied&&!f)continue;const m=Pi(n,u,d,i).score;!n.community&&!d.unlisted&&n.day>=(d.listAfter||0)&&!d.occupied&&t()<Pi(n,u,d,i).chance?d.occupied=!0:d.occupied&&(m<40||(l=d.family)!=null&&l.some(_=>_.mood<=-35))&&t()<.12&&(n.notice=d.family[0].name+" moved out "+(d.family.some(_=>_.mood<=-35)?"after neighbourhood disputes":(h=u.environment)!=null&&h.air?"due to pollution":"due to low satisfaction"),d.occupied=!1)}}if(ed(n,t),n.notice=fv(n,t)||n.notice,zs(n),(n.day-1)%30)return n.notice;const a=ad(n),o=s.filter(u=>u.left).length;return"Month closed · "+(a>=0?"+":"−")+"₹"+Math.abs(a)+(s.length?" · "+(s.length-o)+" stayed · "+o+" moved out":" · Tap your balance for details")}const wv=6.5,Tv=7.5,Av=4;function Sf(n,t,e){const i=Math.min(n[0],t[0]),r=Math.max(n[0],t[0]),s=Math.min(n[1],t[1]),a=Math.max(n[1],t[1]),o=[];for(let c=s+2.5;c+2.5<=a;c+=Tv)for(let l=i+2.5;l+2.5<=r;l+=wv)e({type:"flat",x:l,z:c,a:0})&&o.push([l,c]);return o}function Rv(n,t){var a;const e=(a=n.zones)==null?void 0:a[0];if(!e||(e.time=(e.time||0)+t,e.time<(e.investor?10:Av)))return!1;e.time=0;const[i,r]=e.plots.shift();if(e.investor){const o={...wi(e.kind,i,r,e.a),investor:e.investor};return n.objects.push(o),n.zones.shift(),o}const s=wi("flat",i,r,0);if(s.zoned=!0,s.rich=!!e.rich,e.kind==="apartment"&&xv(s),e.unlock)for(Object.assign(s,{special:e.special,unlock:e.unlock});s.floors<10;)_f(s);if(s.rich)for(const o of s.units)o.quality=2;for(const o of s.units)o.unlisted=!0;return n.objects.push(s),e.plots.length||n.zones.shift(),s}const qc=new Pe,Cv=new un(5,.12,5),bf=new hn({color:5042087,depthTest:!1,depthWrite:!1,transparent:!0,opacity:.62}),Ef=bf.clone();Ef.color.set(16758593);function Pl(n,t=[]){var i;qc.clear();const e=[...(n.zones||[]).flatMap(r=>r.plots),...t];for(const[r,s]of e){const a=new oe(Cv,t.some(([c,l])=>c===r&&l===s)?bf:Ef);a.position.set(r,jt(r,s)+.25,s);const o=(i=n.zones)==null?void 0:i.find(c=>c.investor&&c.plots[0][0]===r&&c.plots[0][1]===s);o&&(a.scale.set(ee[o.kind].w/5,1,ee[o.kind].d/5),a.rotation.y=o.a),a.renderOrder=3,qc.add(a)}}const Tt=n=>document.getElementById(n);function wf(){const n=yv();return(navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4||matchMedia("(pointer:coarse)").matches)&&(n.graphics="low"),n}let L=yf()||wf(),sn=1,Ie=null,H=null;const vn=new Nx({antialias:L.graphics!=="low",powerPreference:"low-power"});vn.shadowMap.enabled=!0;vn.shadowMap.type=Nu;vn.toneMapping=Fu;vn.toneMappingExposure=1.15;document.body.prepend(vn.domElement);const fe=new Fx,me=new bl,Zt=new F,Tf=new qx(16774368,5664858,1.6),In=new $x(16769720,2);In.position.set(-12,24,14);In.castShadow=!0;In.shadow.mapSize.set(2048,2048);Object.assign(In.shadow.camera,{left:-34,right:34,top:34,bottom:-34});fe.add(Tf,In);const ja=(n,t,e,i)=>n.some(([r,s,a])=>Math.hypot(t-r,e-s)<a+i),Ki=new or(180,180,220,220);Ki.rotateX(-Math.PI/2);{const n=Ki.attributes.position,t=[],e=new Dt,i=new Dt(14272146);for(let r=0;r<n.count;r++){const s=n.getX(r),a=n.getZ(r);n.setY(r,jt(s,a)),e.set(ja(Ns,s,a,1)?4617301:Math.hypot(s,a)<Fs(Math.atan2(a,s))?8631916:6592089).offsetHSL(Math.sin(s*.31+a*.17)*.012,0,Math.sin(s*1.7)*Math.sin(a*2.3)*.025+Math.sin(s*.23)*Math.sin(a*.29)*.03);for(const[o,c,l]of ci){const h=Math.hypot(s-o,a-c)-l;h<2&&e.lerp(i,1-qr.smoothstep(h,0,2))}t.push(e.r,e.g,e.b)}Ki.setAttribute("color",new Me(t,3)),Ki.computeVertexNormals()}const Pv=Ki.index,Af=[];for(let n=0;n<220;n+=2)for(let t=0;t<220;t+=2){const e=n*221+t,i=e+442;Af.push(e,i,e+2,i,i+2,e+2)}const Lv=new yl(Af,1),fo=new oe(Ki,new Gs({vertexColors:!0,roughness:1}));fo.receiveShadow=!0;const ni=new Pe;fe.add(fo,ni,In.target);const Dv=new Gs({color:4107189,roughness:.12,metalness:.25,transparent:!0,opacity:.88});for(const[n,t,e]of ci){const i=new oe(new ho(e*.906,64).rotateX(-Math.PI/2),Dv);i.position.set(n,-.22,t);const r=new oe(new Vs(e*.76,e*.905,64).rotateX(-Math.PI/2),new hn({color:8643532,transparent:!0,opacity:.32,depthWrite:!1}));r.position.set(n,-.21,t),r.renderOrder=1;const s=new tr(new or(1,1).rotateX(-Math.PI/2),new er({color:12317422,transparent:!0,opacity:.55,depthWrite:!1}),Math.floor(e*4));for(let a=0;a<s.count;a++){const o=e*.81*Math.sqrt(a/s.count),c=2.4*a,l=new re().makeScale(.48+.3*Math.cos(a),1,.055);l.setPosition(n+Math.cos(c)*o,-.195,t+Math.sin(c)*o),s.setMatrixAt(a,l)}s.renderOrder=2,fe.add(i,r,s)}let uu=7;const ii=()=>(uu=uu*16807%2147483647)/2147483647,Rf=[];let Cr=null;function Iv(){const n=L.graphics==="low",t=Math.hypot(me.right,me.top/Math.sin(Hn))/me.zoom+8;if(!(Cr&&Cr.low===n&&(!n||Math.abs(Cr.radius-t)<3&&Math.hypot(Cr.x-Zt.x,Cr.z-Zt.z)<4))){Cr={low:n,radius:t,x:Zt.x,z:Zt.z};for(const{m:e,spots:i,source:r}of Rf){let s=0;const a=e.instanceMatrix.array;for(let o=0;o<i.length;o++){const[c,l]=i[o];n&&((c-Zt.x)**2+(l-Zt.z)**2>t*t||me.zoom<.6&&o%2)||a.set(r.subarray(o*16,o*16+16),16*s++)}e.count=s,e.instanceMatrix.needsUpdate=!0}}}function hr(n,t,e,i,r,s){const a=new tr(n,new Gs({color:t,roughness:1}),e.length),o=new be;e.forEach(([c,l,h],u)=>{o.position.set(c,jt(c,l)+i*h,l),o.scale.set(r*h,s*h,r*h),o.updateMatrix(),a.setMatrixAt(u,o.matrix),a.setColorAt(u,new Dt().setHSL(.19+.07*Math.sin(u),.36,.81+.17*Math.sin(17*u)))}),a.computeBoundingSphere(),Rf.push({m:a,spots:e,source:a.instanceMatrix.array.slice()}),a.castShadow=s>1,a.receiveShadow=!0,fe.add(a)}const Ll=(n,t)=>!ja(ci,n,t,1)&&!L.objects.some(e=>(e.highway||e.feeder)&&Je(e,{x:n,z:t},1))&&!(Math.abs(t-2.5)<3&&n>-11),Ii=[];for(const[n,t,e]of Ns)for(let i=0;i<e*e*.8;i++){const r=ii()*7,s=Math.sqrt(ii())*e,a=n+Math.cos(r)*s,o=t+Math.sin(r)*s;Ll(a,o)&&Ii.push([a,o,.7+ii()*.7])}for(let n=0;n<650;n++){const t=ii()*7,e=Fs(t)+1+ii()*24,i=Math.cos(t)*e,r=Math.sin(t)*e;Ll(i,r)&&Ii.push([i,r,.8+ii()*.8])}hr(new Hs(.5,.7,1,7),7622714,Ii,.5,.35,1.2);hr(new cr(.5,1,9),2580044,Ii,1.6,2,2.1);hr(new cr(.5,1,9),4622171,Ii,2.5,1.4,1.7);const Uv=Ii.filter((n,t)=>t%3===0);hr(new lr(.5,1),6855504,Uv,2.2,2.65,2.35);const Cf=new tr(new ho(1,9).rotateX(-Math.PI/2),new hn({color:1523250,transparent:!0,opacity:.24,depthWrite:!1}),Ii.length);Ii.forEach(([n,t,e],i)=>{const r=new be;r.position.set(n,jt(n,t)+.05,t),r.scale.set(e*1.12,1,e*.95),r.rotation.z=Math.atan2(jt(n+1,t)-jt(n-1,t),2),r.rotation.x=-Math.atan2(jt(n,t+1)-jt(n,t-1),2),r.updateMatrix(),Cf.setMatrixAt(i,r.matrix)});fe.add(Cf);const Dl=(n,t)=>{const e=[];for(;e.length<n;){const i=ii()*120-60,r=ii()*120-60;t(i,r)&&e.push([i,r,.6+ii()*.8])}return e},Il=(n,t)=>Ll(n,t)&&Math.hypot(n,t)>12;hr(new cr(.5,1,5),7973199,Dl(1200,Il),.15,.25,.35);hr(new lr(.5,0),15983520,Dl(250,Il),.12,.2,.2);hr(new lr(.5,0),10130828,Dl(120,Il),.1,.8,.5);const Nv=new hn({color:16725284}),gs=new Map;let ys=[],Ke=[],Ls,Ui;function Ul(){Ke=Ai(L),ys=eo(L);const n=L.peak||0;L.peak=Math.max(n,Ke.length),Rl(L,Ke),hv(L);for(const t of Vf)n<t.unlock&&L.peak>=t.unlock&&Ge("Unlocked · "+t.special);Ls=new Map(Ke.map(t=>[t.id,t])),Ui=new Map(L.objects.map((t,e)=>{var i;return[t.id,{o:t,base:((i=ni.children[e].children[0])==null?void 0:i.position.y)||0}]})),_v(L),xd(L),Iu(L);for(const[t,e]of gs)L.vehicles[t]||(fe.remove(e),gs.delete(t));for(const t of Object.values(L.vehicles))if(!gs.has(t.id)){const e=new Pe;df(e,0,0,[12866877,4157340,15906891][t.id%3],0),e.userData.tail=e.children[0].children.filter(i=>i.position.z<-1);for(const i of e.userData.tail)i.userData.normal=i.material;gs.set(t.id,e),fe.add(e)}}const jc=new Pe;fe.add(jc);const Fv=new un(.58,.69,.55),zv=new un(.66,.11,.62),Ov=new er({color:2316104}),Bv=new er({color:16365379});function kv(){jc.clear();for(const n of L.objects)if(n.units&&n.waste){const t=n.x+1.88*Math.cos(n.a)+2.7*Math.sin(n.a),e=n.z-1.88*Math.sin(n.a)+2.7*Math.cos(n.a),i=new oe(Fv,Ov),r=new oe(zv,Bv);i.rotation.y=r.rotation.y=n.a,i.position.set(t,jt(t,e)+.38,e),r.position.copy(i.position),r.position.y+=.37,jc.add(i,r)}}const ya=new Map;let Ya=null;const Hv=new De,_s=new lf(Hv,new lo({color:10939135}));fe.add(_s);function Vv(n){var i;const t=Md(L,n,_o.net()),e=L.trips||[];_s.visible=!1;for(const[r,s]of ya)if(!e.includes(r)){fe.remove(s);for(const a of s.userData.lamps)a.material.dispose();ya.delete(r),Ya===r&&Et()}for(const r of e){let s=ya.get(r);s||(s=Qx(r.kind),fe.add(s),ya.set(r,s)),s.position.set(r.x,jt(r.x,r.z)+.16+(r.lift||0),r.z);const a=Math.sin(r.angle)*.45,o=Math.cos(r.angle)*.45;s.rotation.order="YXZ";const c=(d,m)=>jt(d,m)+Si(L.objects,{x:d,z:m},r.angle);s.rotation.x=Math.atan2(c(r.x-a,r.z-o)-c(r.x+a,r.z+o),.9),s.rotation.y=r.angle;const{lamps:l,lift:h,crew:u}=s.userData;l.forEach((d,m)=>d.visible=Math.floor(L.clock*8+m)%2===0);const f=r.wait>0&&!r.returning;if(h.visible=f,h.rotation.x=1.9*Math.sin(r.wait*1.63),u.visible=f,f){const d=(i=Ui.get(r.to))==null?void 0:i.o;if(d){const m=Math.atan2(d.x-r.x,d.z-r.z)-r.angle;if(u.position.set(Math.sin(m)*1.4,0,Math.cos(m)*1.4),r.kind==="firehouse"){const _=new F(d.x,jt(d.x,d.z)+1.8,d.z),g=s.position.clone();g.y+=1.18;const p=g.clone().lerp(_,.5);p.y+=2,_s.geometry.setFromPoints(new Wx(g,p,_).getPoints(16)),_s.frustumCulled=!1,_s.visible=!0}}}Ya===r&&(Zt.x=r.x,Zt.z=r.z,Tt("panel").firstChild.textContent=Ce[r.kind]+" · "+(r.returning?"Returning":f?"On scene":"En route"))}t&&(Le(L),tn(),Ve?Ve():Ie&&!Tt("rent")&&!Tt("panel").querySelector("[data-submenu]")&&It())}function Nl(n){Et(),Ya=n,se(Ce[n.kind]+" · Live",[["Stop",Et]])}function Pf(){const n=Ln(L);if(!n||n.safe)return[];const t=Os(L),e=ro(L),i=Ce[n.service]?e==null?void 0:e.price:n.loss/4,r=[];return t?r.push(["Follow "+Ce[n.service],()=>Nl(t)]):i!=null?r.push([(Ce[n.service]?"Send "+Ce[n.service]:"Send help")+(i?" "+te(i):""),()=>{uv(L)&&(Le(L),tn(),Ve&&Ve())},i>L.money]):r.push(["Roads",()=>Tt("bar").children[1].click()]),n.service==="security"&&!n.warned&&r.push(["Warn neighbours",()=>{n.warned=!0,Le(L),tn(),Ve&&Ve()}]),r}function Lf(){var o;const n=Tt("incident"),t=Ln(L);if(n.hidden=!0,!t||t.safe||t.dismissed)return;const e=(o=Ui.get(t.target))==null?void 0:o.o;if(!e)return;n.hidden=!1;const i=Os(L),r=t.service==="security",s=t.witness||"A neighbour",a=i?Ce[t.service]+(i.wait?" on scene":" dispatched"):Ce[t.service]&&!ro(L)?"No route · Connect a street to the scene":r?t.warned?"Neighbours alerted · Potential loss halved":s+" reported "+["a forced lock","a stolen bag","someone breaking in"][t.day%3]:"Help needed before midnight";n.innerHTML=`<b>${t.risk} · ${Oe(e)}</b><small>${a}</small>`;for(const[c,l,h]of[["Locate",()=>nr(e)],...Pf(),["×",()=>{t.dismissed=!0,Le(L),Lf()}]]){const u=document.createElement("button");u.textContent=c,u.onclick=l,u.disabled=!!h,c==="×"&&u.setAttribute("aria-label","Dismiss alert"),n.append(u)}}function Ss(n,t=0){Et(),Ve=()=>Ss(n,t);const e=_u(L,n),i=e.reduce((s,a)=>s+a.savings,0);t=Math.min(t,Math.max(0,Math.ceil(e.length/8)-1));const r=e.slice(t*8,t*8+8);se(`<b>${n?"Branch accounts":"Household savings"}</b><strong>${te(i)}</strong><small>${e.length} household${e.length===1?"":"s"} · Daily deposits after rent and living costs</small>`+r.map(s=>`<div class="ledger">${s.name} · #${s.owner}<b>${te(s.savings)}</b><small>${s.bank?s.change?(s.change>0?"+":"")+te(s.change):"—":"Outside coverage"}</small></div>`).join(""),[...t?[["Previous",()=>Ss(n,t-1)]]:[],...e.length>(t+1)*8?[["Next",()=>Ss(n,t+1)]]:[],...n?[["Branch",()=>nr(n)]]:[],["Close",Et]])}function Gv(n){gv(L,n,_o.net());for(const t of Object.values(L.vehicles)){const e=gs.get(t.id);if(e.visible=!["Away","Blocked"].includes(t.status),!e.visible)continue;const i=Ui.get(t.lot),r=qr.clamp((3-Math.hypot(t.x-t.bay.x,t.z-t.bay.z))/1.5,0,1),s=jt(t.x,t.z)+Si(L.objects,t,t.angle)+(L.objects.some(c=>c.highway&&Je(c,t))?.24:.12);e.position.set(t.x,s+(i.base+.09-s)*r,t.z),e.scale.setScalar(t.scale),e.rotation.y=t.angle;const a=Math.sin(t.angle)*.6,o=Math.cos(t.angle)*.6;e.children[0].rotation.x=(1-r)*Math.atan2(jt(t.x-a,t.z-o)+Si(L.objects,{x:t.x-a,z:t.z-o},t.angle)-jt(t.x+a,t.z+o)-Si(L.objects,{x:t.x+a,z:t.z+o},t.angle),1.2);for(const c of e.userData.tail)c.material=t.braking?Nv:c.userData.normal;(Ie==null?void 0:Ie.id)===t.lot&&e.userData.status!==t.status&&It(),e.userData.status=t.status}}const On=new oe(new un(1,.15,1),new hn({transparent:!0,opacity:.55,depthTest:!1}));On.visible=!1;fe.add(On);fe.add(qc);const bs=new tr(new lr(1,1),new er({color:6777193,transparent:!0,opacity:.52,depthWrite:!1}),240);bs.frustumCulled=!1;fe.add(bs);const Sa=new be;let Df=[];function Wv(n){let t=0;for(const e of Df){if(e.cond===0||t>=240)continue;const i=Ui.get(e.id).base;for(let r=0;r<12;r++){const s=r%3*2-2,a=(n*.24+r/12)%1;Sa.position.set(e.x+s*Math.cos(e.a)-1.55*Math.sin(e.a)+a*a*3,i+6+a*4,e.z-s*Math.sin(e.a)-1.55*Math.cos(e.a)),Sa.scale.setScalar((e.filters?.26:.68)*(.45+a)),Sa.updateMatrix(),bs.setMatrixAt(t++,Sa.matrix)}}bs.count=t,t&&(bs.instanceMatrix.needsUpdate=!0)}function po(){Df=L.objects.filter(e=>e.type==="factory"),pM(),Pl(L,H!=null&&H.to?Sf(H.from,H.to,es):[]),ni.traverse(e=>{e.userData.own&&e.geometry.dispose(),e.isInstancedMesh&&e.dispose()}),ni.clear();const n=L.objects.find(e=>e.highway),t=_o.rebuild(L.objects).lights.filter(e=>e.highway).map(e=>e.x-n.x);for(const e of L.objects)ni.add(sv(iv(e,e===n?t:[])));Ul()}function Es(){In.castShadow=L.graphics==="high",vn.shadowMap.enabled=In.castShadow,Ki.setIndex(L.graphics==="low"?Lv:Pv),Is.setDrawRange(0,L.graphics==="low"?150:600),vn.setPixelRatio(Math.min(devicePixelRatio,L.graphics==="high"?2:L.graphics==="medium"?1.4:Math.min(1,Math.sqrt(3e5/(innerWidth*innerHeight))))),vn.setSize(innerWidth,innerHeight);const n=innerWidth<600?18:16,t=n*innerWidth/innerHeight;Object.assign(me,{left:-t,right:t,top:n,bottom:-n}),me.updateProjectionMatrix()}const Ge=n=>{Tt("note").textContent=n,clearTimeout(Ge.t),Ge.t=setTimeout(()=>Tt("note").textContent="",3500)},te=n=>(n<0?"−":"")+"₹"+Math.abs(n).toLocaleString("en-IN"),ti=new hf(new De,new lo({color:16765019,depthTest:!1,transparent:!0,opacity:.9}));ti.visible=!1;ti.renderOrder=4;fe.add(ti);function mn(n,t=12){ti.material.color.set(n.type==="factory"||n.type==="landfill"?16734269:16765019),t===12&&Zt.set(n.x,0,n.z);const e=Array.from({length:100},(i,r)=>{const s=n.x+t*Math.cos(r*Math.PI/50),a=n.z+t*Math.sin(r*Math.PI/50);return new F(s,jt(s,a)+.2,a)});ti.geometry.dispose(),ti.geometry=new De().setFromPoints(e),ti.visible=!0}function Xv(){Et();const n=il(L),t='<section class="standing">♥ '+(L.favours||0)+" favours · +"+Math.min(20,(L.favours||0)*2)+"% rental interest</section>";if(!n){const l=L.thanks;se("<b>Neighbourhood</b><strong>♥ "+(L.favours||0)+"</strong><p>"+(l?l.name+" enjoyed the "+ee[l.type].name.toLowerCase()+". You earned "+te(l.reward)+".":"When families move in, they’ll share ideas for the neighbourhood here.")+"</p>"+t,[["Close",Et]]);return}const{home:e,resident:i}=n,r=L.request.type,[s,a]=nl[r],o=L.objects.find(l=>l.type===r&&l.cond>0&&Qa(e,l)),c=ee[r];mn(e),se("<b>"+i.name+"</b><strong>+ "+te(a)+"</strong><blockquote>“"+s+"”</blockquote><small>"+(o?"Waiting for a visit. Keep the entrance clear.":"Place a "+c.name.toLowerCase()+" inside the gold ring. Earn the reward on their first visit.")+"</small>"+t,[o?["Show place",()=>nr(o)]:["Build · "+te(c.cost),()=>{Et(),mn(e),H={type:r,a:0,group:Wf.find(([,,l])=>l.some(([h])=>h===r))[0]},rs(),It()}],["Resident",()=>ns(i)],["Close",Et]])}function $a(){Et();const n=rl(L),t=(i,r)=>'<section class="ledger"><span>'+i+"</span><b>"+te(r)+"</b></section>",e=(L.statements||[]).map(i=>"<details><summary>Month "+i.month+" · "+te(i.net)+"</summary>"+t("Rent",i.rent)+t("Sales",i.sales)+t("Upkeep",-i.upkeep)+"</details>").join("");se("<b>Operating balance</b><strong>"+te(n.net)+"</strong><small>Month "+Math.ceil(L.day/30)+" · "+n.occupied+"/"+n.total+" leased</small>"+t("Rent earned",n.rent)+t("Shop sales",n.sales)+t("Monthly upkeep",-n.upkeep)+"<small>Already collected "+te(L.collected||0)+". Remaining rent and sales settle on day 30. Building costs are separate.</small>"+e,[["Collect "+te(n.available),()=>{const i=sd(L);Le(L),tn(),$a(),Ge("Collected "+te(i))},!n.available],["Close",Et]]),Ve=$a}Tt("money").onclick=$a;Tt("requests").onclick=Xv;function qv(){const n=to(L);if(!n||!cd(L)){Ge("Undo expired or property in use"),Et();return}const t=Pn(n);Et(),ri(),Ge("Refunded "+te(t))}function Fl(){return to(L)?[["Undo · "+te(L.lastBuild.cost),qv]]:[]}let Ia;function tn(){kv(),Lf(),id(L);const n=Tt("requests");n.textContent=L.request?"♥ Request":"♥ "+(L.favours||0),n.classList.toggle("active",!!L.request),Ia!==void 0&&Ia<(L.favours||0)&&L.thanks&&(Ge(L.thanks.name+" · Thank you! +"+te(L.thanks.reward)),Le(L)),Ia=L.favours||0,Tt("status").textContent=String(Math.floor(L.clock)).padStart(2,"0")+":00 · "+L.weather+" "+Ur(L),Tt("manage").classList.toggle("danger",!!Ln(L)&&!Ln(L).safe),Tt("manage").textContent=Ln(L)&&!Ln(L).safe?"⚠ Town":uo(L).length?"Town •":"Town",Tt("population").textContent="Pop. "+Ke.length.toLocaleString(),Tt("money").textContent="₹"+L.money.toLocaleString("en-IN"),Tt("date").textContent=`M${Math.ceil(L.day/30)} · D ${(L.day-1)%30+1}`}const Yc=n=>{const{w:t,d:e}=Li(n),i=Math.cos(n.a),r=Math.sin(n.a);return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([s,a])=>[n.x+s*t/2*i+a*e/2*r,n.z-s*t/2*r+a*e/2*i])},fu=(n,t)=>{const e=Yc(n),i=Yc(t);return[n.a,n.a+Math.PI/2,t.a,t.a+Math.PI/2].every(r=>{const s=c=>c.map(([l,h])=>l*Math.cos(r)-h*Math.sin(r)),a=s(e),o=s(i);return Math.max(...a)>Math.min(...o)+.05&&Math.max(...o)>Math.min(...a)+.05})};function jv(n,t){const e=n.type==="road"?t:n,i=n.type==="road"?n:t;if(i.type!=="road"||i.highway)return!1;if(e.type==="bridge")return!0;if(e.type!=="circle")return!1;const{x:r,z:s}=e,a=Math.max(-i.len/2,Math.min(i.len/2,(r-i.x)*Math.cos(i.a)-(s-i.z)*Math.sin(i.a)));return Math.hypot(r-i.x-a*Math.cos(i.a),s-i.z+a*Math.sin(i.a))>3.15}const es=n=>{var t;return[...Yc(n),[n.x,n.z],...Array.from({length:Math.ceil(n.len||0)},(e,i)=>[n.x+(i-n.len/2)*Math.cos(n.a),n.z-(i-n.len/2)*Math.sin(n.a)])].every(([e,i])=>Math.hypot(e,i)<=L.radius&&Math.hypot(e,i)<Fs(Math.atan2(i,e))&&!ja(ci,e,i,.5)&&!ja(Ns,e,i,0))&&!((t=L.zones)!=null&&t.some(e=>e.plots.some(([i,r])=>fu({type:e.investor?e.kind:"flat",x:i,z:r,a:e.a||0},n))))&&!L.objects.some(e=>e!==n.original&&!(e.type==="road"&&!e.highway&&n.type==="gate")&&!(n.type==="road"&&e.type==="gate")&&!jv(e,n)&&!(ee[e.type].line&&ee[n.type].line)&&fu(e,n))};function $c(n,t){const{w:e,d:i}=Li(n);On.position.set(n.x,jt(n.x,n.z)+.3,n.z),On.rotation.y=n.a,On.scale.set(e,1,i),On.material.color.set(t),On.visible=!0}function se(n,t=[]){const e=Tt("panel");if(e.hidden=!n,e.innerHTML=n||"",!n)return;const i=document.createElement("div");for(const[r,s,a]of t){const o=document.createElement("button");o.textContent=r,o.disabled=!!a,o.onclick=s,i.append(o)}e.append(i)}function Et(){Ya=null,ti.visible=!1,is.clear(),Pl(L),yi&&(me.zoom=1,Zr(1)),yi=Ve=null,Ie=H=null,On.visible=!1,se(),rs()}function $r(n){return L.money<n?(Ge(`You need ₹${n-L.money} more`),!1):(L.money-=n,!0)}let _n=0,yi=null,ws=!1,Ve=null;function nr(n){Et(),_n=0,Ie=n,Zt.set(n.x,0,n.z),It()}function zl(n="Homes"){Et();const t=L.objects.filter(s=>!s.fixed&&(n==="Homes"?s.units:!s.units)),e=n==="People"?Ai(L).map(s=>[s.name+" · "+s.activity,()=>ns(s)]):t.map((s,a)=>[Oe(s)+" "+(a+1)+" · "+(s.units?xf(s).filled+"/"+s.units.length+" leased"+(s.rentNotice?" · Rent notice":""):Math.round(s.cond)+"%"),()=>nr(s)]),i=rr(L).reduce((s,{u:a})=>s+(a.occupied?a.rent:0),0),r=L.objects.reduce((s,a)=>s+Ja(a),0);se("<b>Town</b><strong>₹"+i+" rent / mo</strong><div>Upkeep ₹"+r+" · Earned ₹"+Math.round(L.rentEarned||0)+"</div>",[...["Homes","Places","People"].map(s=>[s,()=>zl(s),n===s]),[Ln(L)?"⚠ City desk":uo(L).length?"City desk · Offers":"City desk",kl],["Utilities",Bl],["Land",mM],["Finances",$a],["Savings",()=>Ss()],["Close",Et],...e])}function Ol(n){var e;const t=L.objects.find(i=>i.id===n.dest);return n.movingIn?"Moving in":(e=n.path)!=null&&e.length&&t?"Heading to "+ee[t.type].name.toLowerCase()+" · "+n.plan:n.activity}function ns(n){var i,r,s;Et(),Ve=()=>Ai(L).includes(n)?ns(n):Et();const t=rr(L).find(({u:a})=>{var o;return(o=a.family)==null?void 0:o.includes(n)}),e=Ai(L).filter(a=>a.id in n.relations).map(a=>a.name+" "+n.relations[a.id]);se(`<b>${n.name}</b> · ${n.age} yr · Health ${n.health}% · ${n.trait} · ${n.interest||""}<p>${Ol(n)}<br>${n.why||""}</p><p>Recent activities · ${((i=n.history)==null?void 0:i.slice(0,3).map(a=>a.action).join(" → "))||"Settling in"}</p><p>Savings ${te(((r=t.u.account)==null?void 0:r.savings)||0)} · Cash ${te(((s=t.u.account)==null?void 0:s.cash)||0)}<br>${n.job?"Job · "+Oe(Ui.get(n.job).o)+"<br>":""}Household · ${t.u.family.map(a=>a.name).join(", ")}<br>Satisfaction ${Pi(L,t.o,t.u).score}% · Social mood ${n.mood}<br>Relationships · ${e.join(", ")||"No contacts yet"}</p>${Yv(t.o,t.u)}`,[["Follow",()=>{Et(),yi=n,me.zoom=2,Zr(1),se("Following "+n.name,[["Stop",Et]])}],["Home",()=>nr(t.o)],["Close",Et]])}function ri(){var n;zs(L);for(const t of Ai(L)){const e=L.objects.find(i=>i.id===t.dest);(!e||(n=t.path)!=null&&n.length&&!t.movingIn&&!t.meeting||t.activity==="Blocked"||Je(e,t)&&e.type==="flat")&&delete t.dest}no(L),po(),Le(L),tn(),It()}function Zc(n,t,e,i=!1){const r=Pi(L,n,t);se('<b>Monthly rent</b><strong id="amount">₹'+t.rent+'</strong><input aria-label="Monthly rent" id="rent" type="range" min="100" max="5000" step="50" value="'+t.rent+'"><div>Local rent ₹'+r.fair+'<span id="interest"></span></div>',[["Set rent",()=>{if(i&&t.occupied&&Number(Tt("rent").value)>t.rent)return Uf(n,t);e(Number(Tt("rent").value))}],["Cancel",It]]);const s=Tt("rent");i&&t.occupied&&(s.max=t.rent,s.insertAdjacentHTML("afterend","<small>Use Announce for building-wide increases next month.</small>")),s.oninput=()=>{const a=Number(s.value);Tt("amount").textContent="₹"+a,Tt("interest").innerHTML=If(Pi(L,n,{...t,rent:a}).chance)},s.oninput()}function If(n){const t=n<.01?"Rare":n<.09?"Low":n<.25?"Steady":n<.55?"High":"Very high";return'<meter min="0" max="1" value="'+Math.sqrt(n)+'"></meter> '+t+" demand"}function mo(n,t){const e=n.roomsPerFloor||1;return e===1?"Floor "+(t+1):"Floor "+(Math.floor(t/e)+1)+" · Room "+(t%e+1)}function Yv(n,t){if(!n.rentNotice)return"";const{amount:e}=n.rentNotice,i=Ws(t,e);if(i===t.rent)return"<small>Rent stays at ₹5,000 next month.</small>";const r=Cl(L,n,t,e),s=r>.55?"We may need to find another place.":r>.23?"Let’s check the budget before we renew.":"I think we can stay here.";return`<blockquote>₹${i} next month? ${s}</blockquote>`}function Uf(n,t){const e=5e3-Math.min(...n.units.filter(c=>!c.unlisted).map(c=>c.rent)),i=n.rentNotice,r=Xs(L),s=vf(L);function a(c){Le(L),It(),Ge(c)}se(`<b data-submenu>Rent announcement</b><strong id="increase"></strong>
    <blockquote>From month ${Math.ceil(s/30)}, monthly rent in this building will rise by <span id="delta"></span> per room.</blockquote>
    <input id="rent" aria-label="Increase per room" type="range" min="50" max="${e}" step="50" value="${Math.min(e,(i==null?void 0:i.amount)||100)}">
    <div id="preview"></div>
    <small>Includes listed vacancies. Maximum ₹5,000. Each family decides on day 30 whether to renew or move out.</small>`,[[i?"Update notice":"Announce",()=>{if(!vv(L,n,Number(Tt("rent").value)))return It();a("Notice posted · Month "+Math.ceil(s/30))}],...i?[["Withdraw",()=>{delete n.rentNotice,a("Rent notice withdrawn")}]]:[],["Back",It]]);const o=Tt("rent");o.oninput=()=>{const c=Number(o.value);Tt("increase").textContent="+₹"+c,Tt("delta").textContent="₹"+c;const l=n.units.filter(u=>u.occupied&&u.rent<5e3),h=l.reduce((u,f)=>u+Cl(L,n,f,c,r),0)/Math.max(1,l.length);Tt("preview").textContent=mo(n,_n)+" · ₹"+t.rent+" → ₹"+Ws(t,c),l.length&&(Tt("preview").textContent+=" · "+(h>.55?"High":h>.23?"Moderate":"Low")+" move-out risk")},o.oninput()}function $v(n){const t=n.renewals;if(!(t!=null&&t.decisions.length))return"";const e=t.decisions.filter(i=>i.left).length;return`<details><summary>Month ${Math.ceil(t.day/30)} · ${t.decisions.length-e} stayed · ${e} moved out</summary>${t.decisions.map(i=>`<small>${mo(n,i.index)} · ${i.name} · ${i.left?"Moved out":"Stayed"}</small>`).join("")}</details>`}function Nf(n){return Object.entries(Ti).map(([t,e])=>{const i=n?n.supplies[t]:td(L,t),r=i.need,s=n&&!r?Math.min(i.available,e.use):i.received,a=n&&!r?e.use:r;return`<div class="utility"><span>${e.name}</span><meter min="0" max="${a||1}" low="${a*.99}" optimum="${a||1}" value="${s}"></meter>${s}/${a} ${e.unit}</div>`}).join("")}function Bl(){Et(),Ve=Bl,se("<b>Utilities</b><strong>Served / demand</strong>"+Nf()+"<small>Trucks collect bins from 06:00. Connect homes and waste sites by road.</small>",[...["water","solar","recycling","landfill"].map(n=>[ee[n].name+" "+te(ee[n].cost),()=>{Et(),H={type:n,group:"Services",a:0},rs(),It()}]),["Close",Et]])}function Ua(n){const t=L.objects.filter(e=>e.units&&Math.hypot(e.x-n.x,e.z-n.z)<(n.type==="factory"?24:18));return t.length+(t.length===1?" residential building · ":" residential buildings · ")+t.reduce((e,i)=>e+i.population,0)+" residents exposed"}function Zv(n){const{air:t,noise:e}=n.environment;return`<details><summary>Utilities${t?" · Pollution −"+t:""}${e?" · Noise −"+e:""}</summary>${Nf(n)}${n.population?"":"<small>Estimate for one resident</small>"}</details>`}function Kv(n){_n=Math.min(_n,n.units.length-1);const t=n.units[_n],e=Pi(L,n,t),{filled:i,total:r,income:s}=xf(n),a=!n.zoned||As(Un(L.objects),n);if(n.units.every(h=>h.unlisted))return se(`<b>${Oe(n)}</b> · ${n.units.length} ready${a?"":"<small>Connect a street to the highway</small>"}`,[["Set rent",()=>Zc(n,t,h=>{for(const u of n.units)qa(u,h);Le(L),It()})],["More",()=>Kc(n)],["Close",Et]]);const o=n.units.map((h,u)=>'<option value="'+u+'" '+(_n===u?"selected":"")+">"+mo(n,u)+" · "+(h.occupied?"Leased":h.expected?"Arriving":h.unlisted?"Set rent":"Vacant")+"</option>").join(""),c=t.unlisted?"Set rent":t.occupied?'<meter max="100" value="'+e.score+'"></meter> '+e.score+"% happy":If(e.chance),l=`<b>${Oe(n)}</b><strong>₹${s}/mo</strong>
 <div class="summary">${i}/${r} leased <progress value="${i}" max="${r}"></progress> ${n.floors} ${n.floors===1?"floor":"floors"}</div>
 ${r>1?`<select id="room" aria-label="Choose rental">${o}</select>`:""}
 <div>₹${t.rent}/mo · ${a?c:"Connect to highway"}</div>
 <small>${n.rich?"Guarded · Quiet · ":""}${24+t.quality*6} m² · ${["","Bath","Bath + kitchen","Bath + kitchen + AC"][t.quality]} · ${Math.round(t.cond)}% condition</small>
 ${n.rentNotice&&!t.unlisted?`<div>Notice · ₹${Ws(t,n.rentNotice.amount)} next month</div>`:""}
 ${L.day<t.listAfter?"<small>Reopens tomorrow</small>":""}
 <small>Bins · ${n.waste||0} kg ${t.account?" · Savings "+te(t.account.savings):""}</small>
 ${Zv(n)}
 ${$v(n)}`;se(l,[[t.unlisted?"Set rent":"Rent",()=>Zc(n,t,h=>{qa(t,h),Le(L),tn(),It()},!0)],[n.rentNotice?"Edit notice":"Announce",()=>Uf(n,t),!n.rentNotice&&n.units.every(h=>h.unlisted||h.rent>=5e3)],["Improve",()=>Jv(n,t)],...t.family?[[t.family[0].name,()=>ns(t.family[0])]]:[],["More",()=>Kc(n)],["Close",Et]]),Tt("room")&&(Tt("room").onchange=h=>{_n=Number(h.target.value),It()})}function Jv(n,t){const e=n.roomsPerFloor===5?12e3:6e3,i=Math.ceil((100-t.cond)*8),r=(s,a)=>()=>{$r(s)&&(a(),ri())};se("<b data-submenu>"+mo(n,_n)+"</b> · Level "+t.quality+"<div>Building upkeep ₹"+Ja(n)+"/mo</div>",[["Repair ₹"+i,r(i,()=>t.cond=100),!i],["Upgrade room ₹3000",r(3e3,()=>t.quality++),t.quality>=3],["Add floor · "+(n.roomsPerFloor||1)+" more · ₹"+e,r(e,()=>{if(_n=n.units.length,_f(n,t.rent),n.zoned)for(const s of n.units.slice(_n))s.unlisted=!0}),n.floors>=12],["Back",It]])}function Kc(n){var t;se("<b data-submenu>"+Oe(n)+"</b>",[...to(L)===n?Fl():[],...((t=n.units)==null?void 0:t.length)>1?[["Set all vacant rents",()=>Zc(n,n.units[_n],e=>{n.units.filter(i=>!i.occupied).forEach(i=>qa(i,e)),Le(L),It()})]]:[],["Move",()=>{Ie=null,H={original:n,type:n.type,a:n.a,len:n.len,surface:n.surface,roomsPerFloor:n.roomsPerFloor},On.visible=!1,rs(),It()}],["Remove",()=>se("<b data-submenu>Remove</b> "+Oe(n)+" without refund?",[["Confirm",()=>{L.objects.splice(L.objects.indexOf(n),1),Et(),ri()}],["Cancel",It]])],["Back",It]])}const Kn=new Pe;fe.add(Kn);const du=new er({color:12154942}),Jc=new un;for(const n of[-2,2]){for(const t of[-2,2]){const e=new oe(Jc,du);e.position.set(n,.5,t),e.scale.set(.16,1,.16),Kn.add(e)}for(const t of[.5,1]){const e=new oe(Jc,du);e.position.set(n,t,0),e.scale.set(.16,.055,4.2);const i=e.clone();i.rotation.y=Math.PI/2,i.position.set(0,t,n),Kn.add(e,i)}}const kr=new Pe,si=new Pe;fe.add(kr);kr.add(si);function Vn(n,t,e,i,r,s,a,o){const c=new oe(Jc,new Gs({color:t}));return c.position.set(e,i,r),c.scale.set(s,a,o),n.add(c),c}const Qo=Vn(kr,16758837,0,0,0,.28,1,.28);Vn(si,16758837,1.3,0,0,6.5,.26,.25);Vn(si,3363946,-1.5,.1,0,.9,.77,.72);Vn(si,16767880,.2,.43,0,.82,.71,.61);const ba=Vn(si,3623e3,3.3,0,0,.05,1,.05),Qv=Vn(si,14257240,3.3,0,0,1.6,.5,.84),ai=new Pe;fe.add(ai);const go=new oe(new Tl(3.65,.1,6,44),new hn({color:16733491,depthTest:!1,transparent:!0}));go.rotation.x=Math.PI/2;go.renderOrder=6;ai.add(go);const tM=Vn(ai,16735288,0,2,0,.42,1.52,.42),eM=Vn(ai,16735288,0,.8,0,.42,.4,.42),nM=Array.from({length:6},(n,t)=>Vn(ai,t%2?16735784:16758315,Math.sin(t)*2.15,0,Math.cos(t)*2.15,.7,1,.7)),Za=Vn(ai,3717092,0,.36,0,8,.24,8);Za.material.transparent=!0;Za.material.opacity=.72;function iM(n){var r;const t=Ln(L),e=(r=Ui.get(t==null?void 0:t.target))==null?void 0:r.o;if(ai.visible=!!e&&!t.safe,!ai.visible)return;ai.position.set(e.x,jt(e.x,e.z)+.45,e.z);const i=(e.floors||1)*1.8+3+Math.sin(n*4)*.25;tM.position.y=i,eM.position.y=i-1.35,go.scale.setScalar(1+.08*Math.sin(n*4)),Za.visible=t.risk==="Flood",Za.position.y=.4+.15*Math.sin(n*3),nM.forEach((s,a)=>{s.visible=t.risk==="Fire",s.scale.y=3+1.7*Math.sin(a+n*7),s.position.y=s.scale.y/2})}const is=new Pe;fe.add(is);const rM=new un,pu=new hn({transparent:!0,opacity:.62,depthTest:!1});function Ff(n,t,e,i,r,s=!0){const a=new oe(rM,pu);pu.color.set(s?4447743:16736338),a.position.set(n,jt(n,t)+.28,t),a.rotation.y=r,a.scale.set(e,.1,i),a.renderOrder=4,is.add(a)}function sM(){const{from:n,to:t}=H,e=t?Sf(n,t,es):[];Pl(L,e),is.clear(),n&&!t&&Ff(...n,.6,.6,0);const i=Pn(H)*e.length,r=n?t?e.length?e.length+(e.length===1?" lot · ":" lots · ")+te(i):"Need clear land · 5 × 5 m per lot":"Tap opposite corner":"Tap first corner";se(`<b>${Oe(H)}</b> · ${r}${H.rich?"<small>Private security · Quiet interiors</small>":""}`,[["Zone",()=>{!e.length||!$r(i)||((L.zones??(L.zones=[])).push({kind:H.roomsPerFloor?"apartment":"house",rich:H.rich,unlock:H.unlock,special:H.special,plots:e}),Et(),tn(),Le(L))},!e.length||i>L.money],...n?[["Reset",()=>{delete H.from,delete H.to,It()}]]:[],["Done",Et]])}function aM(){const n=Tt("panel").querySelectorAll("button");for(const[t,e]of["asphalt","sand","gravel"].entries()){const i=n[t],r=t===0;i.title=i.textContent,i.setAttribute("aria-label",i.title),i.className="surface";const s=Array.from({length:100},(a,o)=>`<circle cx="${o*71%120}" cy="${(o*o*11+o)%57}" r="${.4+o%3*.39}" fill="${o%2?"#fff":"#352f23"}" opacity=".38"/>`).join("");i.innerHTML=`<svg viewBox="0 0 120 56" aria-hidden="true"><rect width="120" height="56" fill="#72a86c"/><g transform="rotate(-22 60 28)">
  <rect x="-10" y="3" width="140" height="50" fill="${["#dbd8c8","#fbe49f","#cec4ae"][t]}"/>
  <rect x="-10" y="8" width="140" height="40" fill="${["#414e5c","#e2ab55","#928b81"][t]}"/>
  ${r?'<path d="M-10 12H130 M-10 44H130" stroke="white" stroke-width="1.4"/><path d="M-10 28H130" stroke="#ffdb78" stroke-width="2.8" stroke-dasharray="13 6"/>':s+'<path d="M-10 18H130 M-10 37H130" stroke="#614425" stroke-width="4" opacity=".3"/>'}
  </g></svg>₹${Pn({type:"road",surface:e})}/2 m`}}const oM=new Vs(.54,.76,24).rotateX(-Math.PI/2),zf=new hn({color:16777215,depthTest:!1,transparent:!0}),Of=zf.clone();Of.color.set(16764488);function tc(n,t=!1){const e=new oe(oM,t?Of:zf);e.position.set(n.x,jt(n.x,n.z)+.4,n.z),e.renderOrder=8,t&&e.scale.setScalar(1.3),is.add(e)}function Bf(){const n=L.objects.find(e=>e.highway);if(!n)return;const t={x:10,z:n.z};if(Math.hypot(t.x,t.z)>L.radius){const e=L.objects.find(i=>i.feeder);e&&(t.x=e.x,t.z=e.z)}H.points=[t],Zt.set(t.x,0,t.z+9),an=0,me.zoom=.74,me.updateProjectionMatrix()}function kf(n,t,e){is.clear();for(const i of t)Ff(i.x,i.z,i.len+.05,3.32,i.a,e);for(const i of L.objects){if(!["road","circle","bridge"].includes(i.type))continue;const r=i.highway?i.len:i.type==="bridge"?24:i.len||7.4,s=i.highway?30:i.type==="bridge"||i.type==="circle"?1:Math.ceil(r/7);for(let a=0;a<=s;a++){const o=r*(a/s-.5),c=i.x+Math.cos(i.a)*o,l=i.z-Math.sin(i.a)*o;Math.hypot(c,l)<L.radius&&Math.hypot(c-Zt.x,l-Zt.z)<44/me.zoom&&tc({x:c,z:l})}if(i.type==="circle")for(const a of[-3.7,3.7])tc({x:i.x+a*Math.sin(i.a),z:i.z+a*Math.cos(i.a)})}for(const i of n)tc(i,!0)}function Hf(n){const t={x:n.x,z:n.z},e=H.points.at(-1);if(H.free)return t;const i=Au(L.objects,t,Math.min(4,2.35/me.zoom));if(i!==t&&(!e||Math.hypot(e.x-i.x,e.z-i.z)>1))return i;if(e){const r=n.x-e.x,s=n.z-e.z,a=Math.atan2(s,r),o=Math.round(a*4/Math.PI)*Math.PI/4;if(Math.abs(a-o)<.08)return{x:e.x+Math.cos(o)*Math.hypot(r,s),z:e.z+Math.sin(o)*Math.hypot(r,s)}}return t}function mu(n){var l;const t=H.points;Dr.setFromCamera(new Ht(n.clientX/innerWidth*2-1,1-n.clientY/innerHeight*2),me);const e=(l=Dr.intersectObject(fo)[0])==null?void 0:l.point;if(!e)return;const i=Hf(e),r=t.at(-1),s=r&&Math.hypot(r.x-i.x,r.z-i.z)<1?t:[...t,i],a=ol(s,!H.straight).map(h=>({...h,surface:H.surface})),o=a.every(es);kf(s,a,o);const c=Tt("routeInfo");c&&a.length&&(c.textContent=o?te(a.reduce((h,u)=>h+Pn(u),0))+" · Release or tap to add":"Blocked")}function cM(){const n=H.points,t=ol(n,!H.straight).map(o=>({...o,surface:H.surface})),e=t.length&&t.every(es),i=t.reduce((o,c)=>o+Pn(c),0),r=t.reduce((o,c)=>o+c.len,0);kf(n,t,e);const s=e&&Xs({objects:[...L.objects,...t]}).has(t[0]),a=n.length?r?r.toFixed(1)+" m · "+te(i)+(e?s?" · ✓ Linked":" · Isolated":" · Blocked"):"Tap to extend":"Tap a white point or open land";se('<b id="routeInfo">'+a+"</b>",[["Build",()=>{if(!(!e||!$r(i))){for(const o of t)L.objects.push({...wi("road",o.x,o.z,o.a,o.len),surface:o.surface});H.points=[n.at(-1)],ri()}},!e||i>L.money],[H.straight?"Straight":"Curved",()=>{H.straight=!H.straight,It()}],["Undo point",()=>{n.pop(),It()},!n.length],[H.free?"Free":"Snap",()=>{H.free=!H.free,It()}],...n.length<2&&L.objects.some(o=>o.highway)?[["Highway",()=>{Bf(),It()}]]:[],["New",()=>{H.points=[],It()},!n.length],["Done",Et]])}const Vf=[...Mu,...ov,...xu].sort((n,t)=>n.unlock-t.unlock);function kl(){Et(),Ve=kl;const n=Ln(L),t=L.lastIncident,e=L.objects.find(a=>a.id===(n==null?void 0:n.target)),i=L.objects.filter(Ye),r=Ke.filter(a=>a.job).length,s=n&&e?`<blockquote>${n.risk} · ${Oe(e)}<br>${n.safe?n.response:Os(L)?Ce[n.service]+" dispatched":Ce[n.service]&&!ro(L)?"No road route to this address":"Respond before midnight or lose "+te(n.warned||n.guarded?Math.round(n.loss/2):n.loss)}</blockquote>`:t&&!t.cancelled?`<small>Day ${t.day} · ${t.risk} · ${t.safe?t.response:te(-t.loss)}</small>`:"";se(`<b>City desk</b><strong>${r}/${i.reduce((a,o)=>a+Ye(o),0)} jobs</strong>`+s,[...e?[["Locate",()=>nr(e)],...Pf()]:[],...(L.trips||[]).filter(a=>a.kind==="waste").map(a=>["Track waste truck #"+a.id,()=>Nl(a)]),...uo(L).map(a=>[a.name+" · "+ee[a.type].name+" +"+te(a.payment),()=>{Et(),H={type:a.type,deal:a,a:0},It()}]),["Milestones",Gf],["Close",Et],...i.map((a,o)=>[Oe(a)+" "+(o+1)+" · "+a.staff+"/"+Ye(a),()=>{nr(a),Hl(a)}])])}function Hl(n){const t=Ke.filter(r=>r.job===n.id),e=Ke.filter(r=>!r.job&&!r.movingIn&&r.age>=18),i=()=>{Rl(L,Ke),no(L),Le(L),Hl(n)};se(`<b data-submenu>${Oe(n)}</b><strong>${t.length}/${Ye(n)} jobs</strong>
 <small>08–${n.type==="store"?"13":"16"} · ${te((n.type==="store"?5:12)*t.length)}/day · ${n.manual?"Manual hiring":"One hire per hour"}</small>
 ${t.length<Ye(n)&&e.length?'<select id="candidate" aria-label="Hire resident">'+e.map(r=>'<option value="'+r.id+'">'+r.name+" #"+r.id+"</option>").join("")+"</select>":""}`,[...t.length<Ye(n)&&e.length?[["Hire",()=>{lv(n,Ls.get(Number(Tt("candidate").value)),Ke),i()}]]:[],[n.manual?"Enable auto":"Pause auto",()=>{n.manual=!n.manual,i()}],["Back",It],...t.map(r=>["Release "+r.name+" #"+r.id,()=>{delete r.job,delete r.chosen,delete r.dest,n.manual=!0,i()}])])}function lM(){const{deal:n,x:t,z:e,a:i}=H,r=t!==void 0&&es(H);t!==void 0&&$c(H,r?4317111:15684417);const s=n.type==="factory";s&&t!==void 0&&mn(H,24),se(`<b>${n.name}</b><strong>+${te(n.payment)}</strong><small>${Oe(H)} · ${Ye(H)} jobs · ${t===void 0?"Tap a plot":r?"Investor funds construction":"Choose clear land"}</small>${s?`<small>Noise 15 m · Pollution 24 m${t!==void 0?"<br>"+Ua(H):""}</small>`:""}`,[["Allocate",()=>{r&&cv(L,n.type,t,e,i)&&(Et(),tn(),Le(L),Ge("Land allocated · +"+te(n.payment)))},!r],["Turn",()=>{H.a+=Math.PI/2,It()}],["Cancel",kl]])}function Gf(){Et(),se("<b>Population · "+Ke.length+"</b>"+Vf.map(n=>`<div class="ledger">${L.peak>=n.unlock?"✓":"◇"} ${n.unlock.toLocaleString()} <b>${n.special}</b></div>`).join(""),[["Close",Et]])}function It(){var a,o,c,l,h;if(H&&!H.original){if(H.deal)return lM();if(H.type==="flat")return sM();if(H.type==="road")return cM()}if(H){const u=ee[H.type],f=H.original;if(H.x===void 0)return se(u.line&&!f?H.from?"Tap where it ends.":"Tap where it starts.":`Tap land to ${f?"move":"place"} ${Oe(H)} ${f?"":"₹"+Pn(H)}`,[...Fl(),["Done",Et]]);const d=Yr.find(T=>T.type===H.type);d&&!Ce[H.type]&&mn(H,d.range),H.type==="bank"&&mn(H,30),fr(H)&&H.type!=="recycling"&&mn(H,H.type==="landfill"?18:fr(H).range),(H.type==="school"||H.type==="clinic")&&mn(H,H.type==="clinic"?22:24);const m=es(H),_=f?0:Pn(H),g=[...L.objects.filter(T=>T!==f),H],p=m&&H.type==="parking"&&!wu(g,H,0),M=H.type===((a=L.request)==null?void 0:a.type)&&((o=il(L))==null?void 0:o.home),S=H.type==="landfill"?"Pollution 18 m · "+Ua(H):fr(H)?H.type==="recycling"?"Place beside a road":fr(H).name+" · "+fr(H).range+" m":H.type==="bridge"?"Connect both ramps":H.type==="circle"?"Connect streets to the rim":M?Qa(M,H)?"♥ Within reach":"Outside request area":"Good spot",x=p||ud(g);return $c(H,m?x?15906891:4054148:15026253),se(`${Oe(H)} · ₹${_} · ${m?p?"No driveway to town. Place a road beside the bays.":x?"Warning — blocked entrance":S:"Outside owned land or obstructed"}`,[[f?"Move here":"Build",()=>{var E;if(!m)return;if(f){for(const A of Ai(L))A.dest===f.id&&((E=A.path)!=null&&E.length||Object.assign(A,Ae(H).entrance),delete A.dest);Object.assign(f,{x:H.x,z:H.z,a:H.a}),Et(),ri();return}if(!$r(_))return;const T=wi(H.type,H.x,H.z,H.a,H.len);H.surface&&(T.surface=H.surface),H.unlock&&Object.assign(T,{unlock:H.unlock,level:H.level,special:H.special}),T.newUntil=L.day*24+Math.floor(L.clock)+6,L.objects.push(T),od(L,T),ti.visible=!1,u.line&&(H.from=H.end),delete H.x,On.visible=!1,ri()},!m],...u.line&&!f?[]:[["Turn",()=>{H.a+=Math.PI/12,It()}]],["Done",Et]])}if(!Ie)return;$c(Ie,15906891);const n=Ie;ee[n.type];const t=Ae(n);let e=`<b>${Oe(n)}</b> · ₹${Ja(n)}/mo`;const i=[],r=(u,f)=>()=>{$r(u)&&(f(),ri())};if(n.units)return Kv(n);if(!n.fixed){const u=Math.ceil((100-n.cond)*Pn(n)/300),f=Math.ceil(Pn(n)*.5);if(e+=` · Level ${n.level} · ${Math.round(n.cond)}% condition`,t.capacity&&(e+=" · Capacity "+t.capacity),n.cars){const _=n.cars.map(p=>{var M;return(M=L.vehicles[p])==null?void 0:M.status});e+=" · "+_.filter(p=>p==="Parked").length+" parked · "+_.length+" reserved",_.includes("Blocked")&&(e+=" · Driveway blocked. Connect the lot to a road.");const g=_.filter(p=>p==="Leaving"||p==="Arriving");g.length&&(e+=" · "+g.join(", "))}if(Ye(n)&&(i.push(["Jobs · "+n.staff+"/"+Ye(n),()=>Hl(n)]),n.investor&&(e+=" · "+n.investor)),n.type==="factory"&&(mn(n,24),e+="<small>Noise 15 m · Pollution 24 m · "+Ua(n)+"</small>",n.filters?e+=" · Filtered":i.push(["Air filters ₹8500",r(8500,()=>n.filters=!0)])),n.type==="bank"){mn(n,30);const _=_u(L,n);e+="<small>30 m · "+_.length+" accounts · "+te(_.reduce((g,p)=>g+p.savings,0))+" saved</small>",i.push(["Accounts",()=>Ss(n)])}if(["recycling","landfill","security","clinic","firehouse"].includes(n.type)){const _=(c=L.trips)==null?void 0:c.find(g=>g.base===n.id);_?i.push(["Follow "+Ce[_.kind],()=>Nl(_)]):e+="<small>Fleet · "+(n.cond?"Ready":"Needs repair")+"</small>"}const d=fr(n);d&&(n.type!=="recycling"&&mn(n,n.type==="landfill"?18:d.range),e+="<div>"+n.used+"/"+n.capacity+" "+d.unit+" · "+(d===Ti.recycling?"by truck":d.range+" m coverage")+"</div>",n.type==="landfill"&&(e+="<small>"+(n.stored||0)+"/"+tl(n)+" kg buried · "+Ua(n)+"</small>",i.push(["Haul away ₹950",r(950,()=>n.stored=0),!n.stored]))),n.type==="graveyard"&&(e+="<details><summary>Memorials · "+(((l=n.memorials)==null?void 0:l.length)||0)+"/"+n.level*30+"</summary>"+(n.memorials||[]).map(_=>"<small>"+_.name+" · Day "+_.day+"</small>").join("")+"</details>"),(n.type==="clinic"||n.type==="school")&&mn(n,n.type==="clinic"?22:24);const m=Yr.find(_=>_.type===n.type);m&&n.cond&&!Ce[n.type]&&mn(n,m.range),m&&!Ce[n.type]&&(e+=" · "+m.risk+" cover "+m.range+" m"),n.investor&&(e+=" · Earnings "+te(n.sales||0)),n.type==="store"&&(e+=" · Sales ₹"+(n.sales||0)+" · Open 09–13 · "+Ai(L).filter(_=>_.dest===n.id&&_.activity==="Queuing").length+" waiting"),i.push(["Repair ₹"+u,r(u,()=>n.cond=100),!u],...n.investor?[]:[["Upgrade ₹"+f,r(f,()=>n.level++),n.level>=3]])}!n.fixed&&!n.investor&&i.push(["More",()=>Kc(n)]);const s=Ke.filter(u=>u.dest===n.id&&!["Home","Sheltering"].includes(u.activity));n.lastVisit&&(e+="<p>"+n.visits+(n.visits===1?" visit · Day ":" visits · Day ")+n.lastVisit.day+" · "+n.lastVisit.name+" · "+n.lastVisit.action+"</p>");for(const u of s)(h=n.units)!=null&&h.some(f=>{var d;return(d=f.family)==null?void 0:d.includes(u)})||i.push([u.name+" · "+Ol(u),()=>ns(u)]);i.push(["Close",Et]),se(e,i)}const Wf=[["Zones","▦",[["flat"],["flat",{roomsPerFloor:5}],["flat",{rich:!0}],["flat",{rich:!0,roomsPerFloor:5}]]],["Roads","⇄",[["road",{surface:"asphalt"}],["road",{surface:"sand"}],["road",{surface:"gravel"}],["path"],["parking"],["gate"]]],["Services","◆",[["store"],["bank"],["security"],["lamp"]]],["Outdoors","♣",[["park"],["tree"],["bench"],["fence"]]]];function rs(){Tt("bar").replaceChildren();for(const[n,t,e]of Wf){const i=document.createElement("button");i.innerHTML="<span>"+t+"</span>"+n,i.className=(H==null?void 0:H.group)===n?"on":"",i.onclick=()=>{Et();const r=[...Mu,...xu].filter(a=>L.peak>=a.unlock&&(a.group===n||e.some(([o])=>o===a.type))).map(a=>[a.type,a]);if(n==="Services")for(const a of Yr.slice(1))L.peak>=a.threshold&&r.push([a.type]);const s=[...e,...r].map(([a,o])=>{const c={type:a,...o};return[Oe(c)+" · ₹"+Pn(c)+(ee[a].line?"/2 m":o!=null&&o.roomsPerFloor?o.unlock?" · 50 rooms":" · 10 rooms":""),()=>{H={...c,group:n,a:0,points:[]},a==="road"&&!L.objects.some(l=>l.type==="road"&&!l.highway)&&Bf(),rs(),It()}]});n==="Services"&&s.unshift(["Utilities",Bl]),se("<b>"+n+"</b>",[...s,["Close",Et]]),n==="Roads"&&aM()},Tt("bar").append(i)}}Tt("speed").onclick=n=>{sn={1:3,3:0,0:1}[sn],n.target.textContent=sn?sn+"×":"Paused"};Tt("menu").onclick=()=>{Et(),se("Your neighborhood saves automatically.",[...Fl(),["Save",()=>Ge(Le(L)?"Saved":"This browser blocked saving")],["Load",()=>{const n=yf();n?(L=n,Et(),Qc(),Es(),po(),tn()):Ge("No saved game")}],["Graphics · "+L.graphics,()=>{L.graphics={high:"medium",medium:"low",low:"high"}[L.graphics],Es(),Le(L),Tt("menu").click()}],["Debug "+(ws?"on":"off"),()=>{ws=!ws,Et()}],["New game",()=>se("Erase this neighborhood?",[["Yes, erase",()=>{L=wf(),Qc(),Es(),Et(),ri()}],["Keep it",Et]])],["Close",Et]])};const Dr=new Zx;new _i(new F(0,1,0),0);function hM(n,t){var c;if(Dr.setFromCamera(new Ht(n/innerWidth*2-1,1-t/innerHeight*2),me),!H){const l=Dr.intersectObjects(Us.children.filter(h=>h.visible),!0).find(({object:h})=>{for(let u=h;u;u=u.parent)if(!u.visible)return!1;return!0});if(l){let h=l.object;for(;h.parent!==Us;)h=h.parent;return ns(h.userData.p)}}const e=Dr.intersectObjects(ni.children,!0);if(!H&&e.length){let l=e[0].object;for(;l.parent!==ni;)l=l.parent;return Et(),_n=0,Ie=L.objects[ni.children.indexOf(l)],It()}const i=(c=Dr.intersectObject(fo)[0])==null?void 0:c.point;if(!H||!i)return Et();if(!H.original&&H.type==="flat")return H.from?H.to=[i.x,i.z]:H.from=[i.x,i.z],It();if(!H.original&&H.type==="road"){const l=Hf(i),h=H.points.at(-1);return(!h||Math.hypot(l.x-h.x,l.z-h.z)>1)&&H.points.push(l),It()}if(H.type==="gate"){const l=L.objects.filter(f=>f.type==="road"&&!f.highway),h=Au(l,i);Object.assign(H,{x:h.x,z:h.z});const u=l.find(f=>Je(f,h,.1));return u&&(H.a=u.a+Math.PI/2),It()}if(H.original||!ee[H.type].line)return H.x=i.x,H.z=i.z,It();let r=[i.x,i.z];for(const l of L.objects)if(l.len)for(const h of[-.5,.5]){const u=[l.x+Math.cos(l.a)*l.len*h,l.z-Math.sin(l.a)*l.len*h];Math.hypot(u[0]-i.x,u[1]-i.z)<1.5&&(r=u)}if(!H.from)return H.from=r,It();const[s,a]=H.from,o=Math.hypot(r[0]-s,r[1]-a);o<1||(Object.assign(H,{x:(s+r[0])/2,z:(a+r[1])/2,a:Math.atan2(a-r[1],r[0]-s),len:o,end:r}),It())}let an=0,Hn=.84;const Zr=n=>{me.zoom=qr.clamp(me.zoom*n,.25,4),me.updateProjectionMatrix()},cn=new Map;let Ka=0,Ds=!1;const ir=vn.domElement;ir.onpointerdown=n=>{ir.setPointerCapture(n.pointerId),cn.size||(Ka=0,Ds=!1),cn.set(n.pointerId,[n.clientX,n.clientY]),cn.size>1&&(Ds=!0)};ir.onpointermove=n=>{const t=cn.get(n.pointerId);if(!t){(H==null?void 0:H.type)==="road"&&!H.original&&!cn.size&&n.pointerType==="mouse"&&mu(n);return}const e=()=>{const[h,u]=[...cn.values()];return[Math.hypot(h[0]-u[0],h[1]-u[1]),Math.atan2(u[1]-h[1],u[0]-h[0])]},i=cn.size===2&&e(),r=n.clientX-t[0],s=n.clientY-t[1];if(cn.set(n.pointerId,[n.clientX,n.clientY]),Ka+=Math.abs(r)+Math.abs(s),i){const h=e(),u=16/me.zoom/innerHeight;return Zt.x-=u*(Math.cos(an)*r+Math.sin(an)*s/Math.sin(Hn)),Zt.z+=u*(Math.sin(an)*r-Math.cos(an)*s/Math.sin(Hn)),an+=Math.atan2(Math.sin(h[1]-i[1]),Math.cos(h[1]-i[1])),Zr(h[0]/i[0])}if(Ds)return;if((H==null?void 0:H.type)==="road"&&!H.original&&n.pointerType==="touch"&&H.points.length&&Ka>10){mu(n);return}const a=32/me.zoom/innerHeight,o=Math.cos(an),c=Math.sin(an),l=s*a/Math.sin(Hn);Zt.x=qr.clamp(Zt.x-o*r*a-c*l,-55,55),Zt.z=qr.clamp(Zt.z+c*r*a-o*l,-55,55)};ir.onpointerup=n=>{cn.delete(n.pointerId),!cn.size&&Ds&&(H==null?void 0:H.type)==="road"&&!H.original&&It(),!cn.size&&!Ds&&(Ka<10||n.pointerType==="touch"&&(H==null?void 0:H.type)==="road"&&!H.original&&H.points.length)&&hM(n.clientX,n.clientY)};ir.onpointerleave=()=>{!cn.size&&(H==null?void 0:H.type)==="road"&&!H.original&&It()};ir.onpointercancel=n=>cn.delete(n.pointerId);ir.onwheel=n=>Zr(n.deltaY<0?1.1:.9);addEventListener("resize",Es);const uM=new Dt(12179670),fM=new Dt(2372175);fe.background=new Dt;const Is=new De,Na=Float32Array.from({length:1800},()=>Math.random()*42-21);Is.setAttribute("position",new xn(Na,3));const Fa=new Bx(Is,new uf({color:12445439,size:.065}));fe.add(Fa);const _o=dv(fe),qi=new Pe;df(qi,0,0,14980918,0);fe.add(qi);const xi=document.createElement("div");xi.className="speech";document.body.append(xi);const Vi=new F;function dM(){const n=L.chat,t=n?L.day*24+L.clock-n.start:1/0;if(xi.hidden=!0,t>=2.35||t<0)return;const e=Ls.get(t<1.16?n.speaker:n.listener),i=xs.get(e);if(!(i!=null&&i.visible)||e.activity!=="Talking"||(Vi.copy(i.position),Vi.y+=1.5,Vi.project(me),Math.abs(Vi.x)>.96||Math.abs(Vi.y)>.8))return;xi.hidden=!1;const r=e.name.split(" ")[0]+" · "+(t<1.16?n.question:n.reply);xi.textContent!==r&&(xi.textContent=r),xi.style.left=Math.max(105,Math.min(innerWidth-105,(Vi.x+1)*innerWidth/2))+"px",xi.style.top=(1-Vi.y)*innerHeight/2+"px"}const Us=new Pe,xs=new Map;fe.add(Us);const za=new hf(new De,new Xx({color:16773037,dashSize:.7,gapSize:.45}));fe.add(za);function pM(){za.geometry.dispose(),za.geometry=new De().setFromPoints(Array.from({length:256},(n,t)=>{const e=t*Math.PI/128,i=Math.min(Fs(e),L.radius),r=i*Math.cos(e),s=i*Math.sin(e);return new F(r,jt(r,s)+.15,s)})),za.computeLineDistances()}Tt("population").onclick=Gf;Tt("manage").onclick=()=>zl();Tt("status").onclick=()=>zl();function mM(){Et(),se("Owned radius · "+L.radius+" m. Zoom out to see the dashed boundary.",[["Expand 12 m · ₹4000",()=>{$r(4e3)&&(L.radius+=12,Et(),ri())},L.radius>=70],["Close",Et]])}function Xf(){L.clock=0;const n=Ev(L);Ie!=null&&Ie.units&&(L.day-1)%30===0&&It(),n&&Ge(n),Ul(),Le(L)}function qf(){var n;Iu(L),Rl(L,Ke,!0),Sv(L),no(L),ys=eo(L),tn(),Ie&&!Tt("rent")&&!Tt("panel").querySelector("[data-submenu], details[open]")&&((n=document.activeElement)==null?void 0:n.id)!=="room"?It():Ve&&Ve()}addEventListener("keydown",n=>{ws&&n.key==="d"&&(Xf(),qf())});addEventListener("pagehide",()=>Le(L));let Ea=performance.now();no(L);vn.setAnimationLoop(n=>{var u,f,d,m,_,g,p,M,S,x;if(document.hidden){Ea=n;return}if(L.graphics==="low"&&n-Ea<32)return;const t=Math.min(.2,(n-Ea)/1e3);Ea=n;const e=Math.floor(L.clock);(!L.community||L.objects.some(T=>T.units))&&(L.clock+=t*sn*.4),e!==Math.floor(L.clock)&&bv(L),L.clock>=24&&Xf(),e!==Math.floor(L.clock)&&qf();const i=L.clock;if(Fa.visible=L.weather==="Rain",Fa.visible){Fa.position.set(Zt.x,0,Zt.z);for(let T=1;T<Is.drawRange.count*3;T+=3)Na[T]-=t*sn*12,Na[T]<-2&&(Na[T]=18);Is.attributes.position.needsUpdate=!0}Wv(L.clock*2.5),iM(L.clock*2.5);const r=Rv(L,t*sn),s=(u=L.zones)==null?void 0:u[0];if(kr.visible=Kn.visible=!!s,s){const[T,E]=s.plots[0];Kn.position.set(T,jt(T,E),E);const A=(s.time||0)/(s.investor?10:4);Kn.rotation.y=s.a||0;const C=ee[s.kind]||ee.flat;Kn.scale.set(C.w/5,.2+A*(s.kind==="company"?10:s.kind==="apartment"||s.kind==="factory"?4:2.2),C.d/5),kr.position.copy(Kn.position),kr.position.x-=C.w/2+.45,si.rotation.y=.76*Math.sin(A*9),si.position.y=Kn.scale.y+3.1,ba.scale.y=1.5+.85*Math.sin(A*21),ba.position.y=-ba.scale.y/2,Qv.position.y=-ba.scale.y,Qo.scale.y=si.position.y,Qo.position.y=Qo.scale.y/2}r&&(zs(L),po(),tn(),Le(L),Ge(Oe(r)+(r.investor?" open · Hiring":" ready · Set rent")),(H==null?void 0:H.type)==="flat"&&It());const a=ld(L,t*sn);if(a&&(Ge(a),Ul(),tn(),Le(L),Ie!=null&&Ie.units&&!Tt("rent")&&!Tt("panel").querySelector("[data-submenu], details[open]")&&((f=document.activeElement)==null?void 0:f.id)!=="room"&&It()),_o(L,t*sn),qi.visible=!!((d=L.shuttle)!=null&&d.path),qi.visible){const{time:T,path:E,length:A}=L.shuttle,{x:C,z:v,angle:y}=Tu(E,A*Math.min(1,T/3,(8-T)/4));qi.position.set(C,jt(C,v)+.16+Si(L.objects,{x:C,z:v},y),v),qi.rotation.y=y+Math.PI*Math.min(1,Math.max(0,T-3)),qi.scale.setScalar(.79)}const o=yi&&!ys.includes(yi)?[...ys,yi]:ys,c=new Set(o);let l=!1;for(const[T,E]of xs)(Ls.get(T.id)!==T||!c.has(T))&&(Us.remove(E),xs.delete(T),T===yi&&Et());for(const T of o){let E=xs.get(T);E||(E=rv(T.id),Us.add(E),E.userData.p=T,xs.set(T,E));const A=(m=T.path)==null?void 0:m.length;dd(T,t*sn*(T.plan==="Jogging"?4.1:T.trait==="Active"?3.3:T.trait==="Quiet"?2.4:2.9)),A&&!T.path.length&&(l=!0);const C=Math.hypot(E.position.x-T.x,E.position.z-T.z),v=E.userData.placed&&C>.04&&C<7&&!((_=T.path)!=null&&_.length),y=((g=T.path)==null?void 0:g.length)||v,R=v?Math.min(1,t*sn*3/C):1,I=E.position.x+(T.x-E.position.x)*R,N=E.position.z+(T.z-E.position.z)*R;E.userData.placed=!0;const j=Math.atan2(T.x-E.position.x,T.z-E.position.z),q=Ui.get(T.dest),k=q==null?void 0:q.o,$=T.seat;if(E.visible=!["Home","Sheltering"].includes(T.activity),E.position.set(I,jt(I,N)+.15,N),!((p=T.path)!=null&&p.length)&&k&&!k.len&&Je(k,E.position)&&(E.position.y=q.base+($?.12:.1)),E.rotation.y=v?j:y?T.angle:(k==null?void 0:k.a)||0,!y&&k&&!k.len&&!T.partner&&k.type!=="bench"){const G=k.type==="parking"?(S=(M=L.vehicles)==null?void 0:M[T.id])==null?void 0:S.bay:k;G&&(E.rotation.y=Math.atan2(G.x-T.x,G.z-T.z))}T.meeting&&T.seat&&(k==null?void 0:k.type)!=="bench"&&(E.position.y-=.13),T.raining=L.weather==="Rain",av(E,T,Ls.get(T.partner),i*2.5,y),T===yi&&(Zt.x=I,Zt.z=N,Tt("panel").firstChild.textContent=T.name+" · "+Ol(T))}l&&(Su(L),Ia!==(L.favours||0)&&tn(),Ie&&!Tt("rent")&&!Tt("panel").querySelector("[data-submenu], details[open]")&&((x=document.activeElement)==null?void 0:x.id)!=="room"?It():Ve&&Ve());for(const T of ni.children){const E=Math.hypot(T.position.x-Zt.x,T.position.z-Zt.z)>25||me.zoom<.65||L.graphics==="low";E!==T.userData.far&&(T.userData.far=E,T.traverse(A=>{A.isMesh&&!A.userData.own&&(A.visible=!E||!A.userData.small&&Math.max(...A.scale.toArray())>.65)}))}Tt("debug").textContent=ws?`Day ${L.day} · ${Ke.length} residents · ${vn.info.render.calls} draws · D skips day`:"";const h=qr.clamp(Math.sin((i-6)/24*Math.PI*2)*1.8+.3,0,1);fe.background.lerpColors(fM,uM,h),Tf.intensity=.6+h,In.intensity=.2+h*(L.weather==="Clear"?1.8:.6);for(const T of Kx())T.emissiveIntensity=(1-h)*.9;me.position.set(Zt.x+250*Math.sin(an)*Math.cos(Hn),250*Math.sin(Hn),Zt.z+250*Math.cos(an)*Math.cos(Hn)),me.lookAt(Zt),In.position.set(Zt.x-12,24,Zt.z+14),In.target.position.copy(Zt),Vv(t*sn),Gv(t*sn),Iv(),vn.render(fe,me),dM()});Es();function Qc(){var t;const n=L.objects.find(e=>e.units)||L.objects.find(e=>!e.fixed&&!e.feeder);n?Zt.set(n.x,0,n.z):(Zt.set(10,0,(((t=L.objects.find(e=>e.highway))==null?void 0:t.z)??-51)+14),an=0),me.zoom=n?1:.74,me.updateProjectionMatrix()}Qc();po();tn();rs();L.community&&!rr(L).length&&Ge("Roads → Zones → Set rent");for(const[n,t]of[["+",()=>Zr(1.3)],["−",()=>Zr(1/1.3)],["⟲",()=>an-=Math.PI/4],["⟳",()=>an+=Math.PI/4],["Tilt",()=>Hn=Hn>1?.35:Hn+.27]]){const e=document.createElement("button");e.textContent=n,e.onclick=t,Tt("view").append(e)}
