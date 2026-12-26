(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const r of document.querySelectorAll('link[rel="modulepreload"]'))i(r);new MutationObserver(r=>{for(const s of r)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&i(a)}).observe(document,{childList:!0,subtree:!0});function e(r){const s={};return r.integrity&&(s.integrity=r.integrity),r.referrerPolicy&&(s.referrerPolicy=r.referrerPolicy),r.crossOrigin==="use-credentials"?s.credentials="include":r.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(r){if(r.ep)return;r.ep=!0;const s=e(r);fetch(r.href,s)}})();const Wi={water:{name:"Water",unit:"L/day",use:120,capacity:7200,range:24},solar:{name:"Power",unit:"kWh/day",use:4,capacity:200,range:23},recycling:{name:"Waste",unit:"kg/day",use:1,capacity:80,range:28}},mf=24,gf=15,yr=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z);function _f(n,t){let e=0,i=0;for(const r of t){if(r.cond===0)continue;const s=yr(n,r);if(r.type==="landfill"){e+=Math.max(0,1-s/18)*24;continue}e+=Math.max(0,1-s/mf)*(r.filters?12:38),i+=Math.max(0,1-s/gf)*(n.rich?12:28)}return{air:Math.min(40,Math.round(e)),noise:Math.min(28,Math.round(i))}}function xf(n){const t=n.objects.filter(i=>i.units),e=n.objects.filter(i=>i.type==="factory"||i.type==="landfill");for(const i of t)i.population=i.units.reduce((r,s)=>{var a;return r+(((a=s.family)==null?void 0:a.length)||0)},0),i.clinic=n.objects.some(r=>r.type==="clinic"&&r.cond>0&&yr(r,i)<22),i.school=n.objects.some(r=>r.type==="school"&&r.cond>0&&yr(r,i)<24),i.environment=_f(i,e),i.supplies={};for(const[i,r]of Object.entries(Wi)){const s=n.objects.filter(o=>o.type===i||i==="recycling"&&o.type==="landfill");for(const o of s)o.used=0,o.capacity=o.cond>0?o.type==="landfill"?Math.min(100*o.level,Nc(o)-(o.stored||0)):r.capacity*o.level:0;const a=[];for(const o of t){o.supplies[i]={need:o.population*r.use,received:0,available:0};for(const c of s){const l=yr(o,c);l<=r.range&&a.push({home:o,plant:c,d:l})}}a.sort((o,c)=>+(o.plant.type==="landfill")-+(c.plant.type==="landfill")||o.d-c.d);for(const{home:o,plant:c}of a){const l=o.supplies[i],h=Math.min(l.need-l.received,c.capacity-c.used);l.received+=h,c.used+=h}for(const{home:o,plant:c}of a)o.supplies[i].available+=c.capacity-c.used}}function vf(n,t){const e={need:0,received:0,capacity:0};for(const i of n.objects)(i.type===t||t==="recycling"&&i.type==="landfill")&&(e.capacity+=i.capacity||0),i.supplies&&(e.need+=i.supplies[t].need,e.received+=i.supplies[t].received);return e}const Nc=n=>6e3*(n.level||1),tr=n=>n.type==="landfill"?Wi.recycling:Wi[n.type],Yh=[{type:"clinic",unlock:20,special:"Health clinic",group:"Services"},{type:"school",unlock:45,special:"School",group:"Services"},{type:"graveyard",unlock:75,special:"Graveyard",group:"Services"}];function Mf(n,t){var i,r,s,a,o,c;if(!n.community)return;const e=n.objects.filter(l=>l.type==="graveyard"&&l.cond>0);for(const l of n.objects){if(l.type==="landfill"&&(l.stored=Math.min(Nc(l),(l.stored||0)+(l.used||0))),!l.units)continue;const h=((i=l.environment)==null?void 0:i.air)>8||((r=l.supplies)==null?void 0:r.water.received)<((s=l.supplies)==null?void 0:s.water.need)||((a=l.supplies)==null?void 0:a.recycling.received)<((o=l.supplies)==null?void 0:o.recycling.need);for(const u of l.units){if(!u.occupied||!u.family)continue;for(const g of u.family)g.health=Math.max(30,Math.min(100,(g.health??100)+(h?-2:2)+(l.clinic?2:0))),(n.day-1)%30===0&&(g.age=(g.age||30)+1);const m=u.family.find(g=>g.age>=78);if(!m||(n.day-1)%30||t()>.12)continue;const f=e.filter(g=>{var _;return(((_=g.memorials)==null?void 0:_.length)||0)<30*g.level}).sort((g,_)=>yr(l,g)-yr(l,_))[0];f&&(f.memorials??(f.memorials=[])).push({name:m.name,day:n.day}),u.family=u.family.filter(g=>g!==m);for(const g of u.family)g.mood-=f?2:8,f&&(g.memorial=f.id);u.family.length?(c=u.family[0]).budgetFactor??(c.budgetFactor=m.budgetFactor??1):(u.occupied=!1,u.listAfter=n.day+1),n.notice=m.name+" passed away"+(f?" · Memorial placed":"")}}}const ce=(n,t,e,i,r,s)=>({name:n,w:t,d:e,cost:i,upkeep:r,line:s}),Kt={landfill:ce("Landfill",7,6,850,35),graveyard:ce("Graveyard",6,5,3e3,75),school:ce("School",6,5,6200,155),clinic:ce("Health clinic",5,4,4300,120),water:ce("Water tower",3.2,3.2,1400,48),solar:ce("Solar array",5,4,2100,65),recycling:ce("Recycling centre",4,3,1600,55),firehouse:ce("Fire station",5,4,5500,160),pump:ce("Flood pump",3,3,4200,105),shelter:ce("Emergency shelter",6,5,8500,190),factory:ce("Factory",8,6,0,0),company:ce("Company office",6,6,0,0),circle:ce("Roundabout",10,10,6e3,70),bridge:ce("Flyover",24,3.5,15e3,145),gate:ce("Entrance gate",3.8,.65,950,12),flat:ce("House",5,5,8e3,200),road:ce("Road",0,3.32,120,3,!0),path:ce("Path",0,1,60,1,!0),parking:ce("Parking",5,3.4,1200,30),park:ce("Park",7,7,3e3,80),store:ce("Store",5,3.6,4500,100),security:ce("Security post",2.4,2.4,2600,90),lamp:ce("Lamp",.8,.8,300,10),tree:ce("Tree",1.4,1.4,150,2),bench:ce("Bench",1.6,.8,200,3),fence:ce("Fence",3,.4,120,1)},Fc={asphalt:{name:"Asphalt",cost:120,upkeep:3,color:5067611},sand:{name:"Sand",cost:45,upkeep:5,color:14000984},gravel:{name:"Gravel",cost:80,upkeep:4,color:9471611}},Be=n=>n.highway?"Highway":n.special?n.special:n.rich?"Estate "+(n.roomsPerFloor?"apartments":"homes"):n.roomsPerFloor===5?"Apartment":n.type==="road"?Fc[n.surface||"asphalt"].name+" road":Kt[n.type].name,$h=n=>n.type==="road"?Fc[n.surface||"asphalt"]:Kt[n.type],bn=n=>(n.rich?1.5:1)*(n.unlock===5e3?3:n.unlock&&["store","parking","park"].includes(n.type)?1.7:1)*(n.roomsPerFloor===5?24e3:Math.round($h(n).cost*(n.len?n.len/2:1))),za=n=>n.fixed||n.feeder?0:n.units?200+85*(n.units.length-1):Math.round($h(n).upkeep*(n.len?n.len/2:1)),ii=[[-28,20,12],[24,-30,7],[8,30,4]],ws=[[-32,-24,17],[32,30,14],[-6,-40,9],[42,-12,7]];function pe(n,t){let e=(Math.sin(n*.11)*Math.cos(t*.09)+Math.sin((n+t)*.06))*.8;for(const[i,r,s]of ii){const a=Math.hypot(n-i,t-r);if(a<s)return-1.3*(1-(a/s)**2);a<s+6&&(e*=(a-s)/6)}return e}const As=n=>60+4*Math.sin(3*n)+3*Math.cos(5*n),Ti=n=>({w:n.len||Kt[n.type].w,d:n.highway?5.6:Kt[n.type].d}),Zh=[{unlock:1e3,type:"store",special:"Market hall",level:3},{unlock:2e3,type:"park",special:"Festival gardens",level:3},{unlock:3e3,type:"circle",group:"Roads",special:"Roundabout"},{unlock:4e3,type:"parking",special:"Compact parking",level:3},{unlock:4500,type:"bridge",group:"Roads",special:"Flyover"},{unlock:5e3,type:"flat",special:"Sky residences",roomsPerFloor:5}],Ar=[{type:"security",risk:"Theft",threshold:10,damage:0,loss:700,range:14},{type:"firehouse",risk:"Fire",threshold:35,damage:30,loss:1400,range:19},{type:"pump",risk:"Flood",threshold:90,damage:20,loss:2200,range:17},{type:"shelter",risk:"Earthquake",threshold:300,damage:45,loss:3600,range:26}],Kh=[{type:"factory",unlock:50,name:"Mira Steel",payment:32e3},{type:"company",unlock:200,name:"Northstar Labs",payment:68e3}],yf=[...Ar.map(n=>({unlock:n.threshold,special:n.risk+" · "+Kt[n.type].name})),...Kh.map(n=>({unlock:n.unlock,special:Kt[n.type].name+" offer"}))];function Ba(n){return Kh.filter(t=>{var e;return n.peak>=(((e=n.contracts)==null?void 0:e[t.type])||0)*500+t.unlock})}function Sf(n,t,e,i,r){const s=Ba(n).find(o=>o.type===t);if(!s)return!1;const a=n.contracts??(n.contracts={});return a[t]=(a[t]||0)+1,n.money+=s.payment,(n.zones??(n.zones=[])).push({kind:t,plots:[[e,i]],a:r,investor:s.name}),!0}const We=n=>n.type==="store"?2*(n.level||1):n.type==="factory"?16:n.type==="company"?24:0;function bf(n,t,e){return!t||t.age<18||t.job||!We(n)||n.cond===0||e.filter(i=>i.job===n.id).length>=We(n)?!1:(t.job=n.id,delete t.chosen,!0)}function Ef(n){if(n.incident&&!n.incident.safe){const t=n.incident,e=n.objects.find(r=>r.id===t.target),i=Ar.find(r=>r.type===t.service);e&&i&&n.objects.some(r=>r.type===i.type&&r.cond>0&&Aa(r,e)<=i.range)&&(t.safe=!0,t.response=Kt[i.type].name)}}function Oc(n,t,e=!1){const i=new Map(n.objects.filter(We).map(s=>[s.id,s]));for(const s of i.values())s.staff=0;const r=[];for(const s of t){const a=i.get(s.job);if(a&&a.staff<We(a)){a.staff++;continue}delete s.job,!s.movingIn&&!(s.age<18)&&r.push(s)}if(e)for(const s of i.values()){if(s.manual||!s.cond||s.staff>=We(s)||!r.length)continue;let a=0;for(let o=1;o<r.length;o++)Aa(s,r[o])<Aa(s,r[a])&&(a=o);r.splice(a,1)[0].job=s.id,s.staff++}}const Aa=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z);function Tf(n,t,e){const i=n.objects.find(a=>a.type===t.type&&a.cond>0&&Aa(a,e)<=t.range),r=i||e.rich&&t.type==="security",s={risk:t.risk,day:n.day,target:e.id,service:t.type,loss:t.loss,damage:t.damage,safe:!!r};return n.incident=s,r&&(s.response=i?Kt[t.type].name:"Estate security"),s}function wf(n){const t=n.incident;return!t||t.safe||n.money<t.loss/4?!1:(n.money-=t.loss/4,t.safe=!0,t.response="Emergency crew",!0)}function Af(n,t=Math.random){for(const l of n.objects)l.cond&&l.staff&&(l.sales=(l.sales||0)+l.staff*(l.type==="store"?5:12));const e=n.incident;if(e){const l=n.objects.find(h=>h.id===e.target);if(l&&!e.safe){n.money-=e.loss;for(const h of l.units||[l]){h.cond=Math.max(0,h.cond-e.damage);for(const u of h.family||[])u.mood=Math.max(-40,u.mood-8)}}return n.lastIncident={...e,cancelled:!l},delete n.incident,n.safeUntil=n.day+3,l?e.risk+(e.safe?" · Protected by "+e.response:" · Lost ₹"+e.loss):""}if(n.day<n.safeUntil||!n.community||!(n.peak>=10)||t()>.19)return"";const i=Ar.filter(l=>n.peak>=l.threshold&&(l.risk!=="Flood"||n.weather==="Rain")),r=i[Math.floor(t()*i.length)],s=n.objects.filter(l=>{var h;return l.cond>0&&(((h=l.units)==null?void 0:h.some(u=>u.occupied))||We(l))});if(!s.length)return"";const a=r.risk==="Flood"?s.filter(l=>ii.some(([h,u,m])=>Math.hypot(h-l.x,u-l.z)<m+12)):[],o=a.length?a:s,c=Tf(n,r,o[Math.floor(t()*o.length)]);return c.risk+(c.safe?" · Protected":" · Open Town for help")}const zc={tree:["Could we plant a tree where I can watch birds?",80],bench:["I’d love somewhere to sit on my walk home.",100],lamp:["Could we light up the street for evening walks?",140],park:["Could we have a park for everyone to meet in?",900],store:["Could I get groceries closer to home?",1200],security:["Can we get a guard nearby for the night shift?",800]},Rf={Gardener:"tree",Reader:"bench",Runner:"park",Host:"store",Explorer:"lamp"},ka=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z)<=12;function Bc(n){var i;const t=n.objects.find(r=>{var s;return r.id===((s=n.request)==null?void 0:s.home)}),e=(i=t==null?void 0:t.units)==null?void 0:i.flatMap(r=>r.family||[]).find(r=>r.id===n.request.resident);return e?{home:t,resident:e}:null}function Cf(n){if(!n.community||n.request&&Bc(n)||(delete n.request,n.day<(n.nextRequestDay||0)))return;const t=[];for(const e of n.objects.filter(i=>i.units)){const i=e.units.flatMap(s=>s.family||[]);if(!i.length)continue;const r=n.objects.filter(s=>ka(e,s));for(const s of Object.keys(zc)){if(r.some(l=>l.type===s&&l.cond>0))continue;const a=i.find(l=>Rf[l.interest]===s),o=a||i[(n.day+i.length-1)%i.length],c=(a?4:0)+(s===n.lastWish?0:2)+(n.money>=Kt[s].cost?6:0)-Math.log(Kt[s].cost);t.push({home:e.id,resident:o.id,type:s,score:c})}}t.length&&(n.request=t.sort((e,i)=>i.score-e.score)[0])}function Jh(n,t,e){const i=n.request;if(!i||i.resident!==t.id||i.type!==e.type||e.cond<=0)return!1;const r=n.objects.find(s=>s.id===i.home);return!!r&&ka(r,e)}function Pf(n,t,e){if(!Jh(n,t,e))return;const i=zc[e.type][1];n.money+=i,t.mood=Math.min(20,t.mood+6),n.thanks={name:t.name,type:e.type,reward:i,day:n.day},n.favours=(n.favours||0)+1,n.lastWish=e.type,n.nextRequestDay=n.day+1,delete n.request}function kc(n){let t=0,e=0,i=0,r=0,s=0;for(const c of n.objects){t+=za(c),e+=c.sales||0;for(const l of c.units||[])s++,l.occupied&&(i+=l.rent,r++)}const a=Math.floor(n.rentEarned||0),o=Math.round((n.rentEarned||0)+(n.collected||0));return{upkeep:t,sales:e,monthlyRent:i,occupied:r,total:s,available:a,rent:o,net:o+e-t}}function Lf(n){const t=kc(n).available;return t<=0?0:(n.rentEarned-=t,n.collected=(n.collected||0)+t,n.money+=t,t)}function Df(n){const{rent:t,sales:e,upkeep:i,net:r}=kc(n),s=(n.day-1)/30;n.money+=r-(n.collected||0),n.statements=[{month:s,rent:t,sales:e,upkeep:i,net:r},...n.statements||[]].slice(0,12),n.rentEarned=0,n.collected=0;for(const a of n.objects)a.sales&&(a.sales=0);return r}function If(n,t){n.lastBuild={id:t.id,cost:bn(t),until:n.day*24+n.clock+2}}function Ha(n){var i,r;const t=n.lastBuild;if(!t||n.day*24+n.clock>t.until)return;const e=n.objects.find(s=>s.id===t.id);if(!(!e||e.fixed||e.visits||e.sales||(i=e.cars)!=null&&i.length||e.level>1||(r=e.units)!=null&&r.some(s=>s.occupied||s.quality>1)))return e}function Uf(n){var e;const t=Ha(n);return t?(n.objects.splice(n.objects.indexOf(t),1),((e=n.shuttle)==null?void 0:e.id)===t.id&&delete n.shuttle,n.money+=n.lastBuild.cost,delete n.lastBuild,!0):!1}const Hc=ii.map(([n,t,e],i)=>({id:"shore"+i,type:"shore",x:n,z:t-e-.9,cond:100,level:1}));function Nf(n,t){var r,s;if(!n.community||!n.shuttle&&!n.objects.some(a=>{var o;return(o=a.units)==null?void 0:o.some(c=>c.expected)}))return;const e=n.shuttle?null:$i(n).find(({u:a})=>a.expected);if(!n.shuttle&&!e)return;if(!n.shuttle){const a=ms(yi(n.objects),e.o);if(e.o.zoned&&!a){delete e.u.expected;return}const o=a||[{x:18,z:2.5},{x:4,z:2.5}],c=o.slice(1).reduce((l,h,u)=>l+Ht(h,o[u]),0);n.shuttle={path:o,length:c,time:0,id:e.o.id,room:e.o.units.indexOf(e.u)}}const i=n.shuttle;if(i.time+=t,i.time>=3&&!i.dropped){i.dropped=!0;const a=n.objects.find(c=>c.id===i.id),o=(r=a==null?void 0:a.units)==null?void 0:r[i.room??0];if(o!=null&&o.expected&&!o.occupied){const c=a,l=o;if(c.zoned&&!ms(yi(n.objects),c)){delete l.expected;return}const h=((s=i.path)==null?void 0:s.at(-1))||{x:4,z:1.15},u=Vc(n.objects,h,Ae(c).entrance);return u?(delete l.expected,l.occupied=!0,Rs(n),l.family.forEach((m,f)=>Object.assign(m,h,{x:h.x+f*.55,dest:c.id,plan:"Home",home:c.id,activity:"Moving in",path:u.slice(),movingIn:!0,history:[],weather:n.weather,why:"Finding the new front door"})),l.family[0].name+" moved in"):(delete l.expected,"Clear the route from the road to the front door")}}i.time>=8&&delete n.shuttle}const zs={shore:[["Did you see that ripple?","Yes! I thought it was a leaf until it swam away."],["The water looks like glass today.","Give me a pebble and five seconds."],["I brought crumbs for the ducks.","They seem to have brought friends."],["Can you hear the frogs?","One of them has excellent timing."]],road:[["Which way is the shortcut?","Past the bend. Unless we want the scenic route."],["Is that the last car home?","I think someone is still out buying milk."],["Who taught you to ride a bike?","My sister. And a very patient hedge."],["Walk another block?","Only if you finish that story."]],bench:[["Is this seat taken?","Only by my bag. Come sit."],["You saved my spot!","You owe me the next cup of tea."],["What are you reading?","A mystery. I suspect everyone."],["Five more minutes?","That’s what we said half an hour ago."]],evening:[["Look at the colour of that sky.","It was peach just a minute ago."],["Can you smell dinner?","I was hoping that was coming from your place."],["Tea before we head back?","Yes, and this time I’m paying."]],night:[["I can see three stars.","Four. Look just above the roof."],["It’s quiet enough to hear my watch.","That’s a cricket, I think."],["Still awake too?","I wanted one more walk before bed."]],any:[["How’s the new place?","The morning light sold me on it."],["Have you met the neighbours yet?","Yes. They lent me a ladder before I knew their names."],["What would you plant here?","Jasmine. You’d smell it all the way home."],["Remember the day we moved in?","I still have a box I haven’t opened."],["Do you miss the old street?","Sometimes. But I like who lives on this one."]]};function Ll(n,t,e,i){const r=[...zs[t]||[],...zs.any,...n.clock>=20?zs.night:n.clock>=17?zs.evening:[]],s=n.recentLines??(n.recentLines=[]),a=r.filter(u=>!s.includes(u[0])),o=a.length?a:r.filter(u=>u[0]!==s[0]),[c,l]=o[Math.floor(Math.random()*o.length)];s.unshift(c),s.length=Math.min(6,s.length);const h=Math.random()<.5?e:i;return{speaker:h.id,listener:h===e?i.id:e.id,question:c,reply:l,start:n.day*24+n.clock}}function Ff(n,t){if(!n.community||n.weather==="Rain"||n.clock<(n.day===1?16:16+n.day%5)||n.clock>=22||n.meetingDay===n.day)return;const e=t.filter(c=>!c.movingIn&&c.history);if(e.length<2)return;const i=e[Math.floor(Math.random()*e.length)],r=e.filter(c=>c!==i).sort((c,l)=>(i.relations[l.id]||0)-(i.relations[c.id]||0))[0],s=[...n.objects.filter(c=>!c.highway&&["bench","road"].includes(c.type)&&c.cond>0),...Hc],a={x:(i.x+r.x)/2,z:(i.z+r.z)/2},o=s.map(c=>{const l=c.type==="road",h=a.x-c.x,u=a.z-c.z,m=Math.max(-c.len/2+1,Math.min(c.len/2-1,h*Math.cos(c.a)-u*Math.sin(c.a))),f=l?Te(c,m,1.43):c,g=Math.hypot(a.x-f.x,a.z-f.z);return{o:c,t:m,distance:g,score:g*.4+Math.random()*6+(c.id===n.lastSpot?11:0)+(l?6:0)}}).filter(c=>c.distance<33).sort((c,l)=>c.score-l.score);for(const{o:c,t:l}of o){const h=[-.34,.34].map(f=>c.type==="bench"?Ae(c).entrance:c.type==="road"?Te(c,l+f,1.43):{x:c.x+f,z:c.z}),u=[i,r].map((f,g)=>{const _=n.objects.find(p=>p.id===f.dest),d=_&&!_.len&&nn(_,f)?Ae(_).entrance:{x:f.x,z:f.z};return{start:d,path:Vc(n.objects,d,h[g])}});if(u.some(f=>!f.path))continue;n.meetingDay=n.day,n.lastSpot=c.id;const m=n.day*24+Math.min(22,Math.floor(n.clock)+3+Math.ceil(Math.max(...u.map(f=>f.path.length))/12));[i,r].forEach((f,g)=>{const{start:_,path:d}=u[g];Object.assign(f,_,{dest:c.id,activity:"Walking",plan:"Meeting "+(g?i:r).name,why:c.type==="shore"?"A walk to the lake":c.type==="bench"?"Catching up on the bench":"A roadside chat",path:d,seat:!1,partner:null,until:m,meeting:m,chosen:n.day*24+Math.floor(n.clock),start:n.day*24+n.clock})});return}}const vn=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z);function Te(n,t,e){const i=Math.cos(n.a),r=Math.sin(n.a);return{x:n.x+t*i+e*r,z:n.z-t*r+e*i}}function nn(n,t,e=0){if(["gate","bridge","circle"].includes(n.type))return!1;const{w:i,d:r}=Ti(n),s=t.x-n.x,a=t.z-n.z,o=Math.cos(n.a),c=Math.sin(n.a);return Math.abs(s*o-a*c)<i/2+e&&Math.abs(s*c+a*o)<r/2+e}function Ae(n){var s;const t=n.level||1,e={store:t,park:4+t*2,parking:3+t,bench:t+1,flat:(((s=n.units)==null?void 0:s.length)||n.floors)*2}[n.type]||0,i=Te(n,n.type==="flat"?-.8:n.type==="store"?1.4:0,Ti(n).d/2+.45),r=Array.from({length:e},(a,o)=>Te(n,n.type==="parking"?(o-(e-1)/2)*4.6/e:n.type==="park"?(o%2?1:-1)*(o<2?1.2:.55):(o-(e-1)/2)*.42,n.type==="park"?(o%2?-1:1)*(1+Math.floor(o/2)*.5):n.type==="store"?1.5:0));return{capacity:e,entrance:i,points:r,condition:n.units?Math.min(...n.units.map(a=>a.cond)):n.cond??100}}const Of=n=>n.some(t=>Ae(t).capacity&&n.some(e=>e!==t&&!e.len&&nn(e,Ae(t).entrance,.12))),$i=n=>n.objects.flatMap(t=>(t.units||[]).map((e,i)=>({o:t,u:e,i}))),Mi=n=>$i(n).flatMap(({u:t})=>t.family||[]);function Rs(n){var t;for(const e of n.objects)e.level??(e.level=1),e.cond??(e.cond=100),e.type==="parking"&&(e.cars=[]);for(const{o:e,u:i}of $i(n)){if(!i.occupied){delete i.family,delete i.parking;continue}if(!i.family){const s=++n.serial,a=["Rao","Das","Ali","Roy","Sen","Iyer"][s%6];i.family=Array.from({length:1+s%2},(o,c)=>({id:s*2+c,name:["Anu","Dev","Nila","Asha","Ravi","Maya","Arun","Tara","Kiran"][(s*2+c)%9]+" "+a,trait:["Social","Quiet","Active"][(s+c)%3],...Ae(e).entrance,relations:{},mood:0,activity:"Home"}))}for(const[s,a]of i.family.entries())a.age??(a.age=s&&a.id%4===3?10+a.id%6:23+a.id*7%41),a.health??(a.health=100);(t=i.family[0]).budgetFactor??(t.budgetFactor=.8+Math.random()*.4),delete i.listAfter;const r=n.objects.filter(s=>s.type==="parking"&&s.cond>0&&vn(s,e)<12&&s.cars.length<Ae(s).capacity).sort((s,a)=>vn(s,e)-vn(a,e))[0];i.parking=r==null?void 0:r.id,r==null||r.cars.push(i.family[0].id)}xf(n)}function Vc(n,t,e,i=.12){const r=n.filter(f=>f.cond!==0&&(f.type==="road"||i<.5&&f.type==="path")),s=n.filter(f=>!f.len),a=[...ii,...ws],o=f=>Math.hypot(f.x,f.z)<As(Math.atan2(f.z,f.x))&&!a.some(([g,_,d])=>Math.hypot(f.x-g,f.z-_)<d)&&!s.some(g=>nn(g,f,i));if(!o(e))return null;const c=[],l=new Map;function h(f){let g=c.length;for(;g;){const _=g-1>>1;if(c[_].f<=f.f)break;c[g]=c[_],g=_}c[g]=f}function u(){var _;const f=c[0],g=c.pop();if(c.length){let d=0;for(;2*d+1<c.length;){let p=2*d+1;if(((_=c[p+1])==null?void 0:_.f)<c[p].f&&p++,c[p].f>=g.f)break;c[d]=c[p],d=p}c[d]=g}return f}h({x:t.x,z:t.z,g:0,f:0,key:0}),l.set(0,0);const m=[[.5,0],[-.5,0],[0,.5],[0,-.5]];for(;c.length;){const f=u();if(l.get(f.key)===f.g){if(vn(f,e)<.55){const g=[e];for(let _=f;_.prev;_=_.prev)g.push({x:_.x,z:_.z});return g}for(const[g,_]of m){const d=f.key+g*1024+_*2;if(l.get(d)<=f.g+.5)continue;const p={x:f.x+g,z:f.z+_},E=r.some(w=>nn(w,p)&&(w.type==="path"||!nn(w,p,-.58))),S=f.g+(E?.5:i>.5?1.8:.68);if(l.get(d)<=S)continue;const v={x:f.x+g,z:f.z+_,key:d,g:S,prev:f};o(v)&&(l.set(d,S),v.f=S+Math.abs(e.x-v.x)+Math.abs(e.z-v.z),h(v))}}}return null}const Sr=n=>n.weather==="Rain"?"":n.day%7===0?"Festival":n.day%3===0?"Party":"";function mi(...n){let t=2166136261;for(const e of n.join(":"))t=Math.imul(t^e.charCodeAt(0),16777619);return t=Math.imul(t^t>>>16,2146121005),((t^t>>>15)>>>0)/4294967296}const Oo={Gardener:["tree","fence"],Reader:["bench","lamp"],Runner:["road","path"],Host:["flat","store"],Explorer:["park","parking"]};function zf(n,t,e,i,r,s){var g,_;const a=Math.floor(n.clock),o=n.day*24+a;t.interest??(t.interest=Object.keys(Oo)[Math.floor(mi(e.id,t.id)*5)]),t.history??(t.history=[]),t.home=e.id;const c={b:e,action:n.weather==="Rain"?"Sheltering":"Home",score:0,why:"Time at home"};if(a>=8&&a<15){const d=r.find(E=>E.type==="clinic"&&vn(e,E)<=22);if(t.health<80&&d)return[{b:d,action:"Health check",why:"Visiting the clinic"},c];const p=r.find(E=>E.type==="school"&&vn(e,E)<=24);if(t.age<18&&p&&n.day%7<6)return[{b:p,action:"In class",why:"School day"},c]}const l=t.job&&r.find(d=>d.id===t.job);if(l&&a>=8&&a<(l.type==="store"?13:16)){const d=(t.id%5-2)*.55;return[{b:l,action:"Working",why:"On shift at "+Kt[l.type].name,point:Te(l,d,Ti(l).d/2+.5)},c]}const h=6+Math.floor(mi(t.id,n.day,"wake")*3);if(n.weather==="Rain"||a<h||a>=22||a===13&&(t.shopped===n.day||t.plan==="Shopping"))return[c];const u=a>=9&&a<13&&(t.shopped!==n.day||t.service===a),m=a>=15&&a<20&&Sr(n),f=[];for(const d of r){if(d.highway||d!==e&&r.length>60&&vn(d,e)>22&&d.type!=="road")continue;const p=d.type,E=d===e,S=t.history.find(q=>q.id===d.id),v=mi(t.id,d.id,o),w=q=>r.some(Y=>Y.type===q&&vn(Y,d)<4),T=(s.get(d.id)||0)-(t.dest===d.id?1:0),R=Oo[t.interest].includes(p);let C=v*7+(!d.visits&&!d.fixed?3:0)+(R?5:0)+(d.level-1)*.6,M=R?t.interest+"’s favourite":S?"A change of scenery":"Exploring a new place",x,P,O;if(p==="store"){if(!u||a<9+Math.floor(mi(t.id,n.day,"shop")*3)&&n.day!==1)continue;C+=60,x="Shopping",M="Picking up groceries"}else if(p==="flat")if(E)x=a<10?"Sweeping the steps":a>=18?"Taking tea on the porch":"Watering porch plants",C+=a<9||a>=19?4:-2,P=Te(d,-.8+(t.id%2?.5:-.5),2.85);else{const q=d.units.flatMap(k=>k.family||[]).filter(k=>{var K;return k.dest===d.id&&!((K=k.path)!=null&&K.length)});if(!q.length||a<13||a>20)continue;const Y=q.sort((k,K)=>(t.relations[K.id]||0)-(t.relations[k.id]||0))[0];x="Visiting "+Y.name,M=t.relations[Y.id]>0?"Catching up with a friend":"Meeting a neighbour",C+=(t.snack===n.day?7:0)+(t.trait==="Social"?6:1)+Math.min(5,(t.relations[Y.id]||0)/4),P=Te(d,1,2.95)}else if(p==="parking"){if(i.parking!==d.id||i.family[0]!==t||((_=(g=n.vehicles)==null?void 0:g[t.id])==null?void 0:_.status)!=="Parked")continue;const q=Ae(d).points[d.cars.indexOf(t.id)];if(!q)continue;const Y=mi(t.id,d.id)>.5?1:-1;P={x:q.x+Math.sin(d.a)*2.1*Y,z:q.z+Math.cos(d.a)*2.1*Y},x="Polishing the car",M="Looking after the family car"}else if(p==="park")x=m||(t.trait==="Active"?"Stretching by the fountain":"Watching the fountain"),m?(C+=70,M="Joining the neighbourhood "+m.toLowerCase()):a>=15&&a<19&&(C+=n.day===1&&a===15?24:5),t.trait==="Social"&&(C+=3*T),a===15&&r.every(q=>!["bench","tree","path","lamp","fence"].includes(q.type))&&(C+=20);else if(p==="bench")x=a>=18&&w("lamp")?"Reading under a lamp":a<18&&w("tree")?"Reading in the shade":"Sitting",x!=="Sitting"&&(C+=5,M="Found a comfortable reading spot"),t.trait==="Quiet"&&(C+=3);else if(p==="gate")x="Greeting arrivals",M="Welcoming new neighbours",a===10&&(C+=6);else if(p==="security"){if(a<17)continue;x="Checking in with the guard",M="An evening safety check",C+=3}else if(p==="lamp"){if(a<18&&a>6)continue;x=w("bench")?"Waiting for a friend":"Reading under a lamp",C+=9,M="The street light is on"}else if(p==="tree")x=a<10?"Watering the tree":a<16?"Cooling off in the shade":"Watching birds",C+=a>=11&&a<16?5:1,n.weather==="Clear"&&a>=11&&a<16&&(M="Escaping the midday sun");else if(p==="graveyard"){if(t.memorial!==d.id||a<15||a>18)continue;x="Leaving flowers",M="Remembering family",C+=16}else if(Wi[p]){if(vn(e,d)>Wi[p].range||!d.used)continue;x=p==="water"?"Filling a water bottle":p==="solar"?"Checking solar output":"Dropping off recycling",(p==="water"&&a===9||p==="recycling"&&a===17)&&(C+=8)}else if(p==="fence")x=d.cond<99?"Mending the fence":"Painting the fence",C+=d.cond<90?6:0,P=Te(d,(v-.5)*2,.65);else if(d.len){const q=(t.x-d.x)*Math.cos(d.a)-(t.z-d.z)*Math.sin(d.a),Y=(t.x-d.x)*Math.sin(d.a)+(t.z-d.z)*Math.cos(d.a)>0?1:-1,k=p==="road"?Y*1.38:0,K=Math.min(8,d.len*.8),X=Math.max(-d.len/2+K/2,Math.min(d.len/2-K/2,q)),rt=K/2*(v>.5?1:-1);P=Te(d,X-rt,k),O=Te(d,X+rt,k),x=t.trait==="Active"||R?"Jogging":p==="road"?"Walking the sidewalk":"Strolling",t.trait==="Active"&&(C+=4),d.fixed&&(C-=4)}else continue;const B=d.len?5:Math.max(1,Ae(d).capacity);T>=B&&p!=="store"&&!E||(a>=19&&p!=="lamp"&&!E&&!m&&!w("lamp")&&(C-=6),S&&!m&&p!=="store"&&(C-=Math.max(0,11-(o-S.stamp)*1.5)),d.newUntil>=o&&!S&&(C+=15,M="Curious about the new "+Kt[p].name.toLowerCase()),t.trait==="Quiet"&&(C-=T*2),C-=vn(P||d,t)*.27,Jh(n,t,d)&&(C+=55,M="Trying the "+Kt[d.type].name.toLowerCase()+" I asked for"),f.push({b:d,action:x,point:P,finish:O,why:M,score:C}))}return[...f.sort((d,p)=>p.score-d.score).filter(d=>d.score>0).slice(0,5),c]}function eo(n,t,e,i){t.visitStart===t.start&&t.visitId===e.id||["Home","Sheltering","Queuing"].includes(t.activity)||(t.visitStart=t.start,t.visitId=e.id,t.history.unshift({stamp:i,id:e.id,action:t.plan}),t.history.length=Math.min(6,t.history.length),e.visits=(e.visits||0)+1,Pf(n,t,e),e.lastVisit={name:t.name,action:t.plan,day:n.day},["tree","fence"].includes(e.type)&&/Watering|Mending|Painting/.test(t.activity)&&(e.cond=Math.min(100,e.cond+2)),e.type==="clinic"&&(t.health=Math.min(100,t.health+12)),t.interest&&Oo[t.interest].includes(e.type)&&(t.mood=Math.min(20,t.mood+1)))}function Va(n){const t=Mi(n),e=n.graphics==="low"?48:96;if(t.length<=e)return t;const i=(n.day-1)*e%t.length;return t.filter((r,s)=>{var a;return r.movingIn||r.id===((a=n.request)==null?void 0:a.resident)||(s-i+t.length)%t.length<e})}function Ga(n){var c,l,h,u;const t=Math.floor(n.clock),e=n.day*24+t,i=Va(n),r=new Set(i),s=new Map,a=n.objects.filter(m=>m.cond>0),o=new Map;for(const m of i)o.set(m.dest,(o.get(m.dest)||0)+1);for(const{o:m,u:f}of $i(n))for(const g of f.family||[]){if(!r.has(g)){(g.dest!==m.id||g.activity!=="Home")&&(Object.assign(g,Ae(m).entrance,{activity:"Home",dest:m.id,plan:"Home"}),delete g.path,delete g.partner,delete g.meeting);continue}if(g.movingIn&&((c=g.path)!=null&&c.length)||(g.movingIn&&(delete g.movingIn,g.until=e,g.chosen=e),g.meeting>=e&&n.weather!=="Rain"&&(Hc.some(E=>E.id===g.dest)||a.some(E=>E.id===g.dest))))continue;delete g.meeting;const _=a.find(E=>E.id===g.dest),d=g.job&&(t===8||t===16||g.plan!=="Working"&&t<13&&t>=8)||g.weather!==n.weather||g.plan==="Polishing the car"&&((h=(l=n.vehicles)==null?void 0:l[g.id])==null?void 0:h.status)!=="Parked"||n.weather==="Rain"||t>=22||(_==null?void 0:_.type)==="store"&&t>=13||t===9||t===15&&Sr(n)||t===13&&g.shopped===n.day;if(_&&g.plan&&g.path&&!d&&(g.path.length||g.until>=e)||_&&g.plan&&g.chosen===e&&g.path&&g.weather===n.weather)continue;const p=_&&!_.len&&nn(_,g)?Ae(_).entrance:g;for(const E of zf(n,g,m,f,a,o)){const{b:S,action:v,point:w,finish:T,why:R}=E,C=[w||Ae(S).entrance];if(["tree","lamp","fence","parking"].includes(S.type)){const P=C[0],O=(P.x-S.x)*Math.sin(S.a)+(P.z-S.z)*Math.cos(S.a);if(C.push({x:P.x-2*O*Math.sin(S.a),z:P.z-2*O*Math.cos(S.a)}),S.type==="tree"||S.type==="lamp"){const B=Ti(S).w/2+.4;C.push(Te(S,B,0),Te(S,-B,0))}}const M=g.dest===S.id&&g.plan===v&&g.path;let x=M?g.path:null;for(const P of C){if(x)break;const O=[p.x,p.z,P.x,P.z].join("/");s.has(O)||s.set(O,Vc(n.objects,p,P)),x=(u=s.get(O))==null?void 0:u.slice()}if(!(!x&&v!=="Home"&&v!=="Sheltering")){!M&&T&&x.unshift(T),o.set(g.dest,(o.get(g.dest)||1)-1),o.set(S.id,(o.get(S.id)||0)+1),M||(g.x=p.x,g.z=p.z,delete g.partner,delete g.seat,Object.assign(g,{dest:S.id,path:x||null,activity:x?T?v:"Walking":"Blocked",start:e})),Object.assign(g,{plan:v,why:R,chosen:e,weather:n.weather,until:e+(S.type==="store"?0:1+Math.floor(mi(g.id,e,"stay")*2))});break}}}Ff(n,i),Qh(n)}function Qh(n){var a;const t=Math.floor(n.clock),e=n.day*24+t,i=Va(n),r=n.objects.filter(o=>o.cond>0),s=new Map;for(const o of i){if((a=o.path)!=null&&a.length||!o.path)continue;const c=r.find(h=>h.id===o.dest)||Hc.find(h=>h.id===o.dest);if(!c)continue;const l=s.get(c)||[];s.set(c,l),l.push(o)}for(const[o,c]of s){const l=c.filter(g=>g.meeting>=e);for(const[g,_]of l.entries())_.activity=l.length>1?"Talking":"Waiting for a friend",_.seat=!0,o.type==="bench"&&Object.assign(_,Ae(o).points[g]),o.type!=="shore"&&eo(n,_,o,e);if(l.length===2){const[g,_]=l;if(g.partner=_.id,_.partner=g.id,g.lastSocial!==e)for(const[d,p]of[[g,_],[_,g]])d.lastSocial=e,d.relations[p.id]=Math.min(100,(d.relations[p.id]||0)+2);(!n.chat||n.day*24+n.clock-n.chat.start>=2.4)&&(n.chat=Ll(n,o.type,g,_))}if(o.type==="shore")continue;l.length&&c.splice(0,c.length,...c.filter(g=>!l.includes(g)));for(let g=c.length-1;g>=0;g--)c[g].plan==="Working"&&(c[g].activity="Working",c.splice(g,1));if(!c.length)continue;const{capacity:h,points:u}=Ae(o);if(c.sort((g,_)=>(_.shopped===n.day&&_.service===t)-(g.shopped===n.day&&g.service===t)||g.start-_.start),c.forEach((g,_)=>{if(!["store","bench","park"].includes(o.type)){g.activity=g.plan,o.len&&(g.activity=g.plan==="Jogging"?"Catching breath":o.type==="road"?"Watching traffic":"Taking in the view"),delete g.partner,eo(n,g,o,e);return}const d=_+l.length>=h;g.activity=d?"Queuing":{flat:n.weather==="Rain"?"Sheltering":"Home",bench:g.plan,store:"Shopping",park:g.plan}[o.type];const p=d?Te(o,1.4,Ti(o).d/2+.5+(_-h)*.55):u[_+l.length];delete g.partner,g.seat=o.type==="bench"&&!d,o.type!=="flat"&&Object.assign(g,p),eo(n,g,o,e),g.activity==="Shopping"&&(g.shopped!==n.day&&(o.sales=(o.sales||0)+8,g.snack=n.day),g.shopped=n.day,g.service=t)}),o.type==="flat"){const g=c.find(d=>d.home===o.id),_=c.find(d=>d.home!==o.id);if(g&&_){g.activity="Welcoming "+_.name,(_.snack===n.day||_.shared===e)&&(g.activity=_.activity="Sharing food",_.shared=e,delete _.snack);for(const[d,p]of[[g,_],[_,g]])d.partner=p.id,d.lastSocial!==e&&(d.relations[p.id]=Math.min(100,(d.relations[p.id]||0)+3)),d.lastSocial=e}continue}if(!["park","bench"].includes(o.type)||c.length<2)continue;const m=c.slice(0,h),f=e%m.length;m.push(...m.splice(0,f));for(let g=0;g+1<m.length;g+=2){const _=m[g],d=m[g+1],p=_.relations[d.id]||0,E=o.type==="park"&&t>=15&&t<20&&Sr(n)?Sr(n):["Talking","Sharing food",p>25&&mi(e,"calm")>.3?"Sharing food":"Arguing",p<-15?"Arguing":"Talking"][Math.floor(mi(e,Math.min(_.id,d.id),Math.max(_.id,d.id))*4)];for(const[S,v]of[[_,d],[d,_]]){S.partner=v.id;const w=S.lastSocial===e;S.lastSocial=e;const T=E==="Arguing"?S.trait==="Quiet"?-9:-5:S.trait==="Social"?4:2;w||(S.relations[v.id]=Math.max(-100,Math.min(100,(S.relations[v.id]||0)+T)),S.mood=Math.max(-50,Math.min(20,S.mood+T))),o.type==="park"&&t>=15&&t<20&&Sr(n)||(S.activity=E)}if(E==="Talking"&&(!n.chat||n.day*24+n.clock-n.chat.start>=2.4)&&(n.chat=Ll(n,o.type,_,d)),E==="Arguing"&&o.type==="park"){for(const S of m.slice(g+2))S.activity="Watching",S.partner=_.id;break}}}}function Bf(n,t){var e;for(;t>0&&((e=n.path)!=null&&e.length);){const i=n.path.at(-1),r=vn(i,n);if(n.angle=Math.atan2(i.x-n.x,i.z-n.z),r<=t)Object.assign(n,n.path.pop()),t-=r;else{n.x+=(i.x-n.x)*t/r,n.z+=(i.z-n.z)*t/r;break}}}const Ht=(n,t)=>Math.hypot(n.x-t.x,n.z-t.z),je=(n,t,e)=>({x:n.x+(t.x-n.x)*e,z:n.z+(t.z-n.z)*e});function ps(n,t){const e=(t.x-n.x)*Math.cos(n.a)-(t.z-n.z)*Math.sin(n.a);return Te(n,Math.max(-n.len/2,Math.min(n.len/2,e)),0)}function tu(n){return n.flatMap(t=>{if(t.cond===0)return[];if(t.type==="road")return[t];if(t.type==="bridge")return[{...t,type:"road",len:24,bridge:!0}];if(t.type!=="circle")return[];const e=Array.from({length:17},(i,r)=>Te(t,3.7*Math.cos(r*Math.PI/8),3.7*Math.sin(r*Math.PI/8)));return Gc(e,!1).map(i=>({...i,ring:t.id}))})}function pa(n,t){return!n.bridge||Math.abs((t.x-n.x)*Math.cos(n.a)-(t.z-n.z)*Math.sin(n.a))>11.5}function os(n,t,e){for(const i of n)if(i.type==="bridge"&&i.cond!==0&&Math.abs((t.x-i.x)*Math.sin(i.a)+(t.z-i.z)*Math.cos(i.a))<1.75&&Math.abs((t.x-i.x)*Math.cos(i.a)-(t.z-i.z)*Math.sin(i.a))<12&&Math.abs(Math.sin(e+i.a))>.82){const r=(t.x-i.x)*Math.cos(i.a)-(t.z-i.z)*Math.sin(i.a);return eu(r)}return 0}const eu=n=>Math.min(3,Math.max(0,12-Math.abs(n))*.4);function yi(n){const t=tu(n),e=new Map(t.map(a=>[a,[]]));function i(a,o){const c={...o,cost:1/0,edges:[]};return e.get(a).push(c),c}function r(a,o){a.edges.push(o),o.edges.push(a)}for(const[a,o]of t.entries())for(const c of t.slice(a+1)){const l=Te(o,-o.len/2,0),h=Te(o,o.len/2,0),u=f=>(f.x-c.x)*Math.sin(c.a)+(f.z-c.z)*Math.cos(c.a),m=u(l)/(u(l)-u(h));if(m>=0&&m<=1){const f=je(l,h,m);if(pa(o,f)&&pa(c,f)&&Ht(ps(c,f),f)<.001){r(i(o,f),i(c,f));continue}}for(const[f,g]of[[o,c],[c,o]])for(const _ of[-1,1]){const d=Te(f,_*f.len/2,0),p=ps(g,d);pa(g,p)&&Ht(d,p)<(f.ring&&g.ring?.01:1.65)&&r(i(f,d),i(g,p))}}const s=[];for(const a of t){if(a.fixed){const c=i(a,Te(a,a.len/2-1,0));c.cost=0,s.push(c)}const o=e.get(a);o.sort((c,l)=>(c.x-l.x)*Math.cos(a.a)-(c.z-l.z)*Math.sin(a.a));for(let c=1;c<o.length;c++)r(o[c-1],o[c])}for(;s.length;){s.sort((o,c)=>c.cost-o.cost);const a=s.pop();for(const o of a.edges){const c=a.cost+Ht(a,o);c<o.cost&&(o.cost=c,o.prev=a,s.push(o))}}return e}function zo(n,t){return n.map((e,i)=>{const r=n[i-1]||e,s=n[i+1]||e,a=(e.x-r.x)/(Ht(r,e)||1)+(s.x-e.x)/(Ht(e,s)||1),o=(e.z-r.z)/(Ht(r,e)||1)+(s.z-e.z)/(Ht(e,s)||1),c=t/(Math.hypot(a,o)||1);return{x:e.x-o*c,z:e.z+a*c}})}function ma(n){const t=[n[0]];for(let e=1;e<n.length-1;e++){const i=n[e-1],r=n[e],s=n[e+1],a=Math.min(1.45,Ht(i,r)*.45,Ht(r,s)*.45);if(a<.03){t.push(r);continue}const o=je(r,i,a/Ht(i,r)),c=je(r,s,a/Ht(r,s));for(let l=0;l<=6;l++){const h=l/6;t.push({...je(je(o,r,h),je(r,c,h),h),slow:!0})}}return t.push(n.at(-1)),t}function nu(n,t,e,i=yi(n)){const{capacity:r,points:s}=Ae(t),a=s[e],o=(e-(r-1)/2)*4.6/r,c=n.filter(m=>!m.len&&m!==t),l=[...ii,...ws],h=m=>!c.some(f=>nn(f,m,.58))&&(n.some(f=>f.highway&&nn(f,m))||!l.some(([f,g,_])=>Math.hypot(m.x-f,m.z-g)<_+.6));let u=null;for(const m of[-1,1]){const f=Te(t,o,m*2.9);if(h(f))for(const[g,_]of i){if(g.bridge||g.ring)continue;const d=ps(g,f),p=Ht(d,f);if(!(p>4||Ht(d,a)<2.4))for(const E of _){const S=E.cost+Ht(E,d)+p*12;if(!Number.isFinite(S)||S>=(u==null?void 0:u.score))continue;const v=[],w=[];for(let k=E;k;k=k.prev)k.prev&&Ht(k,k.prev)<1.65&&w.push({x:k.x,z:k.z}),(!v.length||Ht(k,v[0])>.1)&&v.unshift({x:k.x,z:k.z});if(Ht(v.at(-1),d)>.15&&v.push(d),v.length<2)continue;const T=zo(v,.52),R=zo(v,-.52),C=p>.85?[f,a]:[a],M=ma([...T,...C]),x=R.reverse(),P=x[0],O=x[1],B=je(P,O,-1.15/Ht(P,O)),Y=[...ma([a,...p>.85?[f]:[],P,B]).map(k=>({...k,reverse:!0})),...ma(x)];[M,Y].every(k=>k.every((K,X)=>{if(!X)return!0;const rt=k[X-1],ft=Math.ceil(Ht(rt,K)/.4);for(let vt=1;vt<=ft;vt++){const Lt=je(rt,K,vt/ft);if(!h(Lt)||nn(t,Lt)&&Math.abs((Lt.x-a.x)*Math.cos(t.a)-(Lt.z-a.z)*Math.sin(t.a))>.08)return!1}return!0}))&&(u={score:S,arrival:M,departure:Y,junctions:w})}}}return u}function ms(n,t){const e=Ae(t).entrance;let i;for(const[r,s]of n){if(r.highway||r.bridge||r.ring)continue;const a=ps(r,e),o=Ht(a,e);if(!(o>12))for(const c of s){const l=o*100+c.cost+Ht(a,c);if(!Number.isFinite(l)||l>=(i==null?void 0:i.score))continue;const h=[a];for(let u=c;u;u=u.prev)Ht(u,h[0])>.05&&h.unshift({x:u.x,z:u.z});h.length<2||(i={score:l,line:h})}}return i&&ma(zo(i.line,.52))}function kf(n,t){for(let e=1;e<n.length;e++){const i=n[e-1],r=n[e],s=Ht(i,r);if(t<=s||e===n.length-1)return{...je(i,r,Math.min(1,t/(s||1))),angle:Math.atan2(r.x-i.x,r.z-i.z)};t-=s}}function Gc(n,t=!0){const e=[n[0]];for(let i=1;i<n.length-1;i++){const r=n[i-1],s=n[i],a=n[i+1];if(!t){e.push(s);continue}const o=Math.min(6,Ht(r,s)*.45,Ht(s,a)*.45),c=je(s,r,o/Ht(r,s)),l=je(s,a,o/Ht(s,a));for(let h=0;h<=3;h++){const u=h/3;e.push(je(je(c,s,u),je(s,l,u),u))}}return n.length>1&&e.push(n.at(-1)),e.slice(1).map((i,r)=>{const s=e[r];return{type:"road",x:(s.x+i.x)/2,z:(s.z+i.z)/2,a:Math.atan2(s.z-i.z,i.x-s.x),len:Ht(s,i)}}).filter(i=>i.len>.01)}function iu(n,t,e=1.7){let i=t,r=e;for(const s of tu(n))if(s.type==="road"){let a=ps(s,t);if(!s.highway&&!s.ring)for(const c of[-.5,.5]){const l=Te(s,s.len*c,0);if(Ht(l,t)<Math.min(1.6,e)){a=l;break}}const o=Ht(t,a);pa(s,a)&&o<r&&(r=o,i=a)}return i}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Wc="170",Hf=0,Dl=1,Vf=2,ru=1,su=2,Wn=3,Si=0,$e=1,qn=2,xi=0,br=1,Il=2,Ul=3,Nl=4,Gf=5,Oi=100,Wf=101,Xf=102,qf=103,jf=104,Yf=200,$f=201,Zf=202,Kf=203,Bo=204,ko=205,Jf=206,Qf=207,td=208,ed=209,nd=210,id=211,rd=212,sd=213,ad=214,Ho=0,Vo=1,Go=2,Rr=3,Wo=4,Xo=5,qo=6,jo=7,Xc=0,od=1,cd=2,vi=0,ld=1,hd=2,ud=3,au=4,fd=5,dd=6,pd=7,ou=300,Cr=301,Pr=302,Yo=303,$o=304,Wa=306,Zo=1e3,ki=1001,Ko=1002,rn=1003,md=1004,Bs=1005,In=1006,no=1007,Hi=1008,ei=1009,cu=1010,lu=1011,gs=1012,qc=1013,Xi=1014,Un=1015,Cs=1016,jc=1017,Yc=1018,Lr=1020,hu=35902,uu=1021,fu=1022,En=1023,du=1024,pu=1025,Er=1026,Dr=1027,$c=1028,Zc=1029,mu=1030,Kc=1031,Jc=1033,ga=33776,_a=33777,xa=33778,va=33779,Jo=35840,Qo=35841,tc=35842,ec=35843,nc=36196,ic=37492,rc=37496,sc=37808,ac=37809,oc=37810,cc=37811,lc=37812,hc=37813,uc=37814,fc=37815,dc=37816,pc=37817,mc=37818,gc=37819,_c=37820,xc=37821,Ma=36492,vc=36494,Mc=36495,gu=36283,yc=36284,Sc=36285,bc=36286,gd=3200,_d=3201,Qc=0,xd=1,gi="",ln="srgb",Fr="srgb-linear",Xa="linear",ne="srgb",er=7680,Fl=519,vd=512,Md=513,yd=514,_u=515,Sd=516,bd=517,Ed=518,Td=519,Ol=35044,wd=35048,zl="300 es",jn=2e3,Ra=2001;class Or{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const r=this._listeners[t];if(r!==void 0){const s=r.indexOf(e);s!==-1&&r.splice(s,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const r=i.slice(0);for(let s=0,a=r.length;s<a;s++)r[s].call(this,t);t.target=null}}}const Oe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let Bl=1234567;const cs=Math.PI/180,_s=180/Math.PI;function zr(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Oe[n&255]+Oe[n>>8&255]+Oe[n>>16&255]+Oe[n>>24&255]+"-"+Oe[t&255]+Oe[t>>8&255]+"-"+Oe[t>>16&15|64]+Oe[t>>24&255]+"-"+Oe[e&63|128]+Oe[e>>8&255]+"-"+Oe[e>>16&255]+Oe[e>>24&255]+Oe[i&255]+Oe[i>>8&255]+Oe[i>>16&255]+Oe[i>>24&255]).toLowerCase()}function Ge(n,t,e){return Math.max(t,Math.min(e,n))}function tl(n,t){return(n%t+t)%t}function Ad(n,t,e,i,r){return i+(n-t)*(r-i)/(e-t)}function Rd(n,t,e){return n!==t?(e-n)/(t-n):0}function ls(n,t,e){return(1-e)*n+e*t}function Cd(n,t,e,i){return ls(n,t,1-Math.exp(-e*i))}function Pd(n,t=1){return t-Math.abs(tl(n,t*2)-t)}function Ld(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*(3-2*n))}function Dd(n,t,e){return n<=t?0:n>=e?1:(n=(n-t)/(e-t),n*n*n*(n*(n*6-15)+10))}function Id(n,t){return n+Math.floor(Math.random()*(t-n+1))}function Ud(n,t){return n+Math.random()*(t-n)}function Nd(n){return n*(.5-Math.random())}function Fd(n){n!==void 0&&(Bl=n);let t=Bl+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Od(n){return n*cs}function zd(n){return n*_s}function Bd(n){return(n&n-1)===0&&n!==0}function kd(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function Hd(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Vd(n,t,e,i,r){const s=Math.cos,a=Math.sin,o=s(e/2),c=a(e/2),l=s((t+i)/2),h=a((t+i)/2),u=s((t-i)/2),m=a((t-i)/2),f=s((i-t)/2),g=a((i-t)/2);switch(r){case"XYX":n.set(o*h,c*u,c*m,o*l);break;case"YZY":n.set(c*m,o*h,c*u,o*l);break;case"ZXZ":n.set(c*u,c*m,o*h,o*l);break;case"XZX":n.set(o*h,c*g,c*f,o*l);break;case"YXY":n.set(c*f,o*h,c*g,o*l);break;case"ZYZ":n.set(c*g,c*f,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}}function xr(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function He(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const xs={DEG2RAD:cs,RAD2DEG:_s,generateUUID:zr,clamp:Ge,euclideanModulo:tl,mapLinear:Ad,inverseLerp:Rd,lerp:ls,damp:Cd,pingpong:Pd,smoothstep:Ld,smootherstep:Dd,randInt:Id,randFloat:Ud,randFloatSpread:Nd,seededRandom:Fd,degToRad:Od,radToDeg:zd,isPowerOfTwo:Bd,ceilPowerOfTwo:kd,floorPowerOfTwo:Hd,setQuaternionFromProperEuler:Vd,normalize:He,denormalize:xr};class kt{constructor(t=0,e=0){kt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6],this.y=r[1]*e+r[4]*i+r[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Ge(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),r=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*i-a*r+t.x,this.y=s*r+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Ft{constructor(t,e,i,r,s,a,o,c,l){Ft.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,c,l)}set(t,e,i,r,s,a,o,c,l){const h=this.elements;return h[0]=t,h[1]=r,h[2]=o,h[3]=e,h[4]=s,h[5]=c,h[6]=i,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[3],c=i[6],l=i[1],h=i[4],u=i[7],m=i[2],f=i[5],g=i[8],_=r[0],d=r[3],p=r[6],E=r[1],S=r[4],v=r[7],w=r[2],T=r[5],R=r[8];return s[0]=a*_+o*E+c*w,s[3]=a*d+o*S+c*T,s[6]=a*p+o*v+c*R,s[1]=l*_+h*E+u*w,s[4]=l*d+h*S+u*T,s[7]=l*p+h*v+u*R,s[2]=m*_+f*E+g*w,s[5]=m*d+f*S+g*T,s[8]=m*p+f*v+g*R,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-i*s*h+i*o*c+r*s*l-r*a*c}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=h*a-o*l,m=o*c-h*s,f=l*s-a*c,g=e*u+i*m+r*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/g;return t[0]=u*_,t[1]=(r*l-h*i)*_,t[2]=(o*i-r*a)*_,t[3]=m*_,t[4]=(h*e-r*c)*_,t[5]=(r*s-o*e)*_,t[6]=f*_,t[7]=(i*c-l*e)*_,t[8]=(a*e-i*s)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,r,s,a,o){const c=Math.cos(s),l=Math.sin(s);return this.set(i*c,i*l,-i*(c*a+l*o)+a+t,-r*l,r*c,-r*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(io.makeScale(t,e)),this}rotate(t){return this.premultiply(io.makeRotation(-t)),this}translate(t,e){return this.premultiply(io.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<9;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const io=new Ft;function xu(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Ca(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Gd(){const n=Ca("canvas");return n.style.display="block",n}const kl={};function is(n){n in kl||(kl[n]=!0,console.warn(n))}function Wd(n,t,e){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}function Xd(n){const t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function qd(n){const t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Yt={enabled:!0,workingColorSpace:Fr,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ne&&(n.r=$n(n.r),n.g=$n(n.g),n.b=$n(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ne&&(n.r=Tr(n.r),n.g=Tr(n.g),n.b=Tr(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===gi?Xa:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function $n(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Tr(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}const Hl=[.64,.33,.3,.6,.15,.06],Vl=[.2126,.7152,.0722],Gl=[.3127,.329],Wl=new Ft().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Xl=new Ft().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Yt.define({[Fr]:{primaries:Hl,whitePoint:Gl,transfer:Xa,toXYZ:Wl,fromXYZ:Xl,luminanceCoefficients:Vl,workingColorSpaceConfig:{unpackColorSpace:ln},outputColorSpaceConfig:{drawingBufferColorSpace:ln}},[ln]:{primaries:Hl,whitePoint:Gl,transfer:ne,toXYZ:Wl,fromXYZ:Xl,luminanceCoefficients:Vl,outputColorSpaceConfig:{drawingBufferColorSpace:ln}}});let nr;class jd{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{nr===void 0&&(nr=Ca("canvas")),nr.width=t.width,nr.height=t.height;const i=nr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=nr}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Ca("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const r=i.getImageData(0,0,t.width,t.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=$n(s[a]/255)*255;return i.putImageData(r,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor($n(e[i]/255)*255):e[i]=$n(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Yd=0;class vu{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Yd++}),this.uuid=zr(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(ro(r[a].image)):s.push(ro(r[a]))}else s=ro(r);i.url=s}return e||(t.images[this.uuid]=i),i}}function ro(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?jd.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let $d=0;class Xe extends Or{constructor(t=Xe.DEFAULT_IMAGE,e=Xe.DEFAULT_MAPPING,i=ki,r=ki,s=In,a=Hi,o=En,c=ei,l=Xe.DEFAULT_ANISOTROPY,h=gi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:$d++}),this.uuid=zr(),this.name="",this.source=new vu(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new kt(0,0),this.repeat=new kt(1,1),this.center=new kt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ft,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ou)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Zo:t.x=t.x-Math.floor(t.x);break;case ki:t.x=t.x<0?0:1;break;case Ko:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Zo:t.y=t.y-Math.floor(t.y);break;case ki:t.y=t.y<0?0:1;break;case Ko:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Xe.DEFAULT_IMAGE=null;Xe.DEFAULT_MAPPING=ou;Xe.DEFAULT_ANISOTROPY=1;class Me{constructor(t=0,e=0,i=0,r=1){Me.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=r}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,r){return this.x=t,this.y=e,this.z=i,this.w=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*r+a[12]*s,this.y=a[1]*e+a[5]*i+a[9]*r+a[13]*s,this.z=a[2]*e+a[6]*i+a[10]*r+a[14]*s,this.w=a[3]*e+a[7]*i+a[11]*r+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,r,s;const c=t.elements,l=c[0],h=c[4],u=c[8],m=c[1],f=c[5],g=c[9],_=c[2],d=c[6],p=c[10];if(Math.abs(h-m)<.01&&Math.abs(u-_)<.01&&Math.abs(g-d)<.01){if(Math.abs(h+m)<.1&&Math.abs(u+_)<.1&&Math.abs(g+d)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const S=(l+1)/2,v=(f+1)/2,w=(p+1)/2,T=(h+m)/4,R=(u+_)/4,C=(g+d)/4;return S>v&&S>w?S<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(S),r=T/i,s=R/i):v>w?v<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(v),i=T/r,s=C/r):w<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(w),i=R/s,r=C/s),this.set(i,r,s,e),this}let E=Math.sqrt((d-g)*(d-g)+(u-_)*(u-_)+(m-h)*(m-h));return Math.abs(E)<.001&&(E=1),this.x=(d-g)/E,this.y=(u-_)/E,this.z=(m-h)/E,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class Zd extends Or{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Me(0,0,t,e),this.scissorTest=!1,this.viewport=new Me(0,0,t,e);const r={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:In,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const s=new Xe(r,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);s.flipY=!1,s.generateMipmaps=i.generateMipmaps,s.internalFormat=i.internalFormat,this.textures=[];const a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=t,this.textures[r].image.height=e,this.textures[r].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,r=t.textures.length;i<r;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new vu(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class qi extends Zd{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class Mu extends Xe{constructor(t=null,e=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=rn,this.minFilter=rn,this.wrapR=ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class Kd extends Xe{constructor(t=null,e=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:r},this.magFilter=rn,this.minFilter=rn,this.wrapR=ki,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ps{constructor(t=0,e=0,i=0,r=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=r}static slerpFlat(t,e,i,r,s,a,o){let c=i[r+0],l=i[r+1],h=i[r+2],u=i[r+3];const m=s[a+0],f=s[a+1],g=s[a+2],_=s[a+3];if(o===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=m,t[e+1]=f,t[e+2]=g,t[e+3]=_;return}if(u!==_||c!==m||l!==f||h!==g){let d=1-o;const p=c*m+l*f+h*g+u*_,E=p>=0?1:-1,S=1-p*p;if(S>Number.EPSILON){const w=Math.sqrt(S),T=Math.atan2(w,p*E);d=Math.sin(d*T)/w,o=Math.sin(o*T)/w}const v=o*E;if(c=c*d+m*v,l=l*d+f*v,h=h*d+g*v,u=u*d+_*v,d===1-o){const w=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=w,l*=w,h*=w,u*=w}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,r,s,a){const o=i[r],c=i[r+1],l=i[r+2],h=i[r+3],u=s[a],m=s[a+1],f=s[a+2],g=s[a+3];return t[e]=o*g+h*u+c*f-l*m,t[e+1]=c*g+h*m+l*u-o*f,t[e+2]=l*g+h*f+o*m-c*u,t[e+3]=h*g-o*u-c*m-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,r){return this._x=t,this._y=e,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,r=t._y,s=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(i/2),h=o(r/2),u=o(s/2),m=c(i/2),f=c(r/2),g=c(s/2);switch(a){case"XYZ":this._x=m*h*u+l*f*g,this._y=l*f*u-m*h*g,this._z=l*h*g+m*f*u,this._w=l*h*u-m*f*g;break;case"YXZ":this._x=m*h*u+l*f*g,this._y=l*f*u-m*h*g,this._z=l*h*g-m*f*u,this._w=l*h*u+m*f*g;break;case"ZXY":this._x=m*h*u-l*f*g,this._y=l*f*u+m*h*g,this._z=l*h*g+m*f*u,this._w=l*h*u-m*f*g;break;case"ZYX":this._x=m*h*u-l*f*g,this._y=l*f*u+m*h*g,this._z=l*h*g-m*f*u,this._w=l*h*u+m*f*g;break;case"YZX":this._x=m*h*u+l*f*g,this._y=l*f*u+m*h*g,this._z=l*h*g-m*f*u,this._w=l*h*u-m*f*g;break;case"XZY":this._x=m*h*u-l*f*g,this._y=l*f*u-m*h*g,this._z=l*h*g+m*f*u,this._w=l*h*u+m*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,r=Math.sin(i);return this._x=t.x*r,this._y=t.y*r,this._z=t.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],r=e[4],s=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],u=e[10],m=i+o+u;if(m>0){const f=.5/Math.sqrt(m+1);this._w=.25/f,this._x=(h-c)*f,this._y=(s-l)*f,this._z=(a-r)*f}else if(i>o&&i>u){const f=2*Math.sqrt(1+i-o-u);this._w=(h-c)/f,this._x=.25*f,this._y=(r+a)/f,this._z=(s+l)/f}else if(o>u){const f=2*Math.sqrt(1+o-i-u);this._w=(s-l)/f,this._x=(r+a)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+u-i-o);this._w=(a-r)/f,this._x=(s+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ge(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const r=Math.min(1,e/i);return this.slerp(t,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,r=t._y,s=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=i*h+a*o+r*l-s*c,this._y=r*h+a*c+s*o-i*l,this._z=s*h+a*l+i*c-r*o,this._w=a*h-i*o-r*c-s*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,r=this._y,s=this._z,a=this._w;let o=a*t._w+i*t._x+r*t._y+s*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=r,this._z=s,this;const c=1-o*o;if(c<=Number.EPSILON){const f=1-e;return this._w=f*a+e*this._w,this._x=f*i+e*this._x,this._y=f*r+e*this._y,this._z=f*s+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,o),u=Math.sin((1-e)*h)/l,m=Math.sin(e*h)/l;return this._w=a*u+this._w*m,this._x=i*u+this._x*m,this._y=r*u+this._y*m,this._z=s*u+this._z*m,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(t),r*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class z{constructor(t=0,e=0,i=0){z.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ql.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ql.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*r,this.y=s[1]*e+s[4]*i+s[7]*r,this.z=s[2]*e+s[5]*i+s[8]*r,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,r=this.z,s=t.elements,a=1/(s[3]*e+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*r+s[12])*a,this.y=(s[1]*e+s[5]*i+s[9]*r+s[13])*a,this.z=(s[2]*e+s[6]*i+s[10]*r+s[14])*a,this}applyQuaternion(t){const e=this.x,i=this.y,r=this.z,s=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*r-o*i),h=2*(o*e-s*r),u=2*(s*i-a*e);return this.x=e+c*l+a*u-o*h,this.y=i+c*h+o*l-s*u,this.z=r+c*u+s*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,r=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*r,this.y=s[1]*e+s[5]*i+s[9]*r,this.z=s[2]*e+s[6]*i+s[10]*r,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,r=t.y,s=t.z,a=e.x,o=e.y,c=e.z;return this.x=r*c-s*o,this.y=s*a-i*c,this.z=i*o-r*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return so.copy(this).projectOnVector(t),this.sub(so)}reflect(t){return this.sub(so.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Ge(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,r=this.z-t.z;return e*e+i*i+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const r=Math.sin(e)*t;return this.x=r*Math.sin(i),this.y=Math.cos(e)*t,this.z=r*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),r=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=r,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const so=new z,ql=new Ps;class Zi{constructor(t=new z(1/0,1/0,1/0),e=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(gn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(gn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=gn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,gn):gn.fromBufferAttribute(s,a),gn.applyMatrix4(t.matrixWorld),this.expandByPoint(gn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ks.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),ks.copy(i.boundingBox)),ks.applyMatrix4(t.matrixWorld),this.union(ks)}const r=t.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,gn),gn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Zr),Hs.subVectors(this.max,Zr),ir.subVectors(t.a,Zr),rr.subVectors(t.b,Zr),sr.subVectors(t.c,Zr),ai.subVectors(rr,ir),oi.subVectors(sr,rr),Ci.subVectors(ir,sr);let e=[0,-ai.z,ai.y,0,-oi.z,oi.y,0,-Ci.z,Ci.y,ai.z,0,-ai.x,oi.z,0,-oi.x,Ci.z,0,-Ci.x,-ai.y,ai.x,0,-oi.y,oi.x,0,-Ci.y,Ci.x,0];return!ao(e,ir,rr,sr,Hs)||(e=[1,0,0,0,1,0,0,0,1],!ao(e,ir,rr,sr,Hs))?!1:(Vs.crossVectors(ai,oi),e=[Vs.x,Vs.y,Vs.z],ao(e,ir,rr,sr,Hs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,gn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(gn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Bn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Bn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Bn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Bn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Bn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Bn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Bn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Bn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Bn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Bn=[new z,new z,new z,new z,new z,new z,new z,new z],gn=new z,ks=new Zi,ir=new z,rr=new z,sr=new z,ai=new z,oi=new z,Ci=new z,Zr=new z,Hs=new z,Vs=new z,Pi=new z;function ao(n,t,e,i,r){for(let s=0,a=n.length-3;s<=a;s+=3){Pi.fromArray(n,s);const o=r.x*Math.abs(Pi.x)+r.y*Math.abs(Pi.y)+r.z*Math.abs(Pi.z),c=t.dot(Pi),l=e.dot(Pi),h=i.dot(Pi);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}const Jd=new Zi,Kr=new z,oo=new z;class Ki{constructor(t=new z,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):Jd.setFromPoints(t).getCenter(i);let r=0;for(let s=0,a=t.length;s<a;s++)r=Math.max(r,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(r),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Kr.subVectors(t,this.center);const e=Kr.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),r=(i-this.radius)*.5;this.center.addScaledVector(Kr,r/i),this.radius+=r}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(oo.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Kr.copy(t.center).add(oo)),this.expandByPoint(Kr.copy(t.center).sub(oo))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const kn=new z,co=new z,Gs=new z,ci=new z,lo=new z,Ws=new z,ho=new z;class qa{constructor(t=new z,e=new z(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,kn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=kn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(kn.copy(this.origin).addScaledVector(this.direction,e),kn.distanceToSquared(t))}distanceSqToSegment(t,e,i,r){co.copy(t).add(e).multiplyScalar(.5),Gs.copy(e).sub(t).normalize(),ci.copy(this.origin).sub(co);const s=t.distanceTo(e)*.5,a=-this.direction.dot(Gs),o=ci.dot(this.direction),c=-ci.dot(Gs),l=ci.lengthSq(),h=Math.abs(1-a*a);let u,m,f,g;if(h>0)if(u=a*c-o,m=a*o-c,g=s*h,u>=0)if(m>=-g)if(m<=g){const _=1/h;u*=_,m*=_,f=u*(u+a*m+2*o)+m*(a*u+m+2*c)+l}else m=s,u=Math.max(0,-(a*m+o)),f=-u*u+m*(m+2*c)+l;else m=-s,u=Math.max(0,-(a*m+o)),f=-u*u+m*(m+2*c)+l;else m<=-g?(u=Math.max(0,-(-a*s+o)),m=u>0?-s:Math.min(Math.max(-s,-c),s),f=-u*u+m*(m+2*c)+l):m<=g?(u=0,m=Math.min(Math.max(-s,-c),s),f=m*(m+2*c)+l):(u=Math.max(0,-(a*s+o)),m=u>0?s:Math.min(Math.max(-s,-c),s),f=-u*u+m*(m+2*c)+l);else m=a>0?-s:s,u=Math.max(0,-(a*m+o)),f=-u*u+m*(m+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(co).addScaledVector(Gs,m),f}intersectSphere(t,e){kn.subVectors(t.center,this.origin);const i=kn.dot(this.direction),r=kn.dot(kn)-i*i,s=t.radius*t.radius;if(r>s)return null;const a=Math.sqrt(s-r),o=i-a,c=i+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,r,s,a,o,c;const l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,m=this.origin;return l>=0?(i=(t.min.x-m.x)*l,r=(t.max.x-m.x)*l):(i=(t.max.x-m.x)*l,r=(t.min.x-m.x)*l),h>=0?(s=(t.min.y-m.y)*h,a=(t.max.y-m.y)*h):(s=(t.max.y-m.y)*h,a=(t.min.y-m.y)*h),i>a||s>r||((s>i||isNaN(i))&&(i=s),(a<r||isNaN(r))&&(r=a),u>=0?(o=(t.min.z-m.z)*u,c=(t.max.z-m.z)*u):(o=(t.max.z-m.z)*u,c=(t.min.z-m.z)*u),i>c||o>r)||((o>i||i!==i)&&(i=o),(c<r||r!==r)&&(r=c),r<0)?null:this.at(i>=0?i:r,e)}intersectsBox(t){return this.intersectBox(t,kn)!==null}intersectTriangle(t,e,i,r,s){lo.subVectors(e,t),Ws.subVectors(i,t),ho.crossVectors(lo,Ws);let a=this.direction.dot(ho),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;ci.subVectors(this.origin,t);const c=o*this.direction.dot(Ws.crossVectors(ci,Ws));if(c<0)return null;const l=o*this.direction.dot(lo.cross(ci));if(l<0||c+l>a)return null;const h=-o*ci.dot(ho);return h<0?null:this.at(h/a,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ie{constructor(t,e,i,r,s,a,o,c,l,h,u,m,f,g,_,d){ie.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,r,s,a,o,c,l,h,u,m,f,g,_,d)}set(t,e,i,r,s,a,o,c,l,h,u,m,f,g,_,d){const p=this.elements;return p[0]=t,p[4]=e,p[8]=i,p[12]=r,p[1]=s,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=m,p[3]=f,p[7]=g,p[11]=_,p[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ie().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,r=1/ar.setFromMatrixColumn(t,0).length(),s=1/ar.setFromMatrixColumn(t,1).length(),a=1/ar.setFromMatrixColumn(t,2).length();return e[0]=i[0]*r,e[1]=i[1]*r,e[2]=i[2]*r,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,r=t.y,s=t.z,a=Math.cos(i),o=Math.sin(i),c=Math.cos(r),l=Math.sin(r),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){const m=a*h,f=a*u,g=o*h,_=o*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=f+g*l,e[5]=m-_*l,e[9]=-o*c,e[2]=_-m*l,e[6]=g+f*l,e[10]=a*c}else if(t.order==="YXZ"){const m=c*h,f=c*u,g=l*h,_=l*u;e[0]=m+_*o,e[4]=g*o-f,e[8]=a*l,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=_+m*o,e[10]=a*c}else if(t.order==="ZXY"){const m=c*h,f=c*u,g=l*h,_=l*u;e[0]=m-_*o,e[4]=-a*u,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=_-m*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){const m=a*h,f=a*u,g=o*h,_=o*u;e[0]=c*h,e[4]=g*l-f,e[8]=m*l+_,e[1]=c*u,e[5]=_*l+m,e[9]=f*l-g,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){const m=a*c,f=a*l,g=o*c,_=o*l;e[0]=c*h,e[4]=_-m*u,e[8]=g*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=f*u+g,e[10]=m-_*u}else if(t.order==="XZY"){const m=a*c,f=a*l,g=o*c,_=o*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=m*u+_,e[5]=a*h,e[9]=f*u-g,e[2]=g*u-f,e[6]=o*h,e[10]=_*u+m}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Qd,t,tp)}lookAt(t,e,i){const r=this.elements;return Ke.subVectors(t,e),Ke.lengthSq()===0&&(Ke.z=1),Ke.normalize(),li.crossVectors(i,Ke),li.lengthSq()===0&&(Math.abs(i.z)===1?Ke.x+=1e-4:Ke.z+=1e-4,Ke.normalize(),li.crossVectors(i,Ke)),li.normalize(),Xs.crossVectors(Ke,li),r[0]=li.x,r[4]=Xs.x,r[8]=Ke.x,r[1]=li.y,r[5]=Xs.y,r[9]=Ke.y,r[2]=li.z,r[6]=Xs.z,r[10]=Ke.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,r=e.elements,s=this.elements,a=i[0],o=i[4],c=i[8],l=i[12],h=i[1],u=i[5],m=i[9],f=i[13],g=i[2],_=i[6],d=i[10],p=i[14],E=i[3],S=i[7],v=i[11],w=i[15],T=r[0],R=r[4],C=r[8],M=r[12],x=r[1],P=r[5],O=r[9],B=r[13],q=r[2],Y=r[6],k=r[10],K=r[14],X=r[3],rt=r[7],ft=r[11],vt=r[15];return s[0]=a*T+o*x+c*q+l*X,s[4]=a*R+o*P+c*Y+l*rt,s[8]=a*C+o*O+c*k+l*ft,s[12]=a*M+o*B+c*K+l*vt,s[1]=h*T+u*x+m*q+f*X,s[5]=h*R+u*P+m*Y+f*rt,s[9]=h*C+u*O+m*k+f*ft,s[13]=h*M+u*B+m*K+f*vt,s[2]=g*T+_*x+d*q+p*X,s[6]=g*R+_*P+d*Y+p*rt,s[10]=g*C+_*O+d*k+p*ft,s[14]=g*M+_*B+d*K+p*vt,s[3]=E*T+S*x+v*q+w*X,s[7]=E*R+S*P+v*Y+w*rt,s[11]=E*C+S*O+v*k+w*ft,s[15]=E*M+S*B+v*K+w*vt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],r=t[8],s=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],u=t[6],m=t[10],f=t[14],g=t[3],_=t[7],d=t[11],p=t[15];return g*(+s*c*u-r*l*u-s*o*m+i*l*m+r*o*f-i*c*f)+_*(+e*c*f-e*l*m+s*a*m-r*a*f+r*l*h-s*c*h)+d*(+e*l*u-e*o*f-s*a*u+i*a*f+s*o*h-i*l*h)+p*(-r*o*h-e*c*u+e*o*m+r*a*u-i*a*m+i*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const r=this.elements;return t.isVector3?(r[12]=t.x,r[13]=t.y,r[14]=t.z):(r[12]=t,r[13]=e,r[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],r=t[2],s=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],u=t[9],m=t[10],f=t[11],g=t[12],_=t[13],d=t[14],p=t[15],E=u*d*l-_*m*l+_*c*f-o*d*f-u*c*p+o*m*p,S=g*m*l-h*d*l-g*c*f+a*d*f+h*c*p-a*m*p,v=h*_*l-g*u*l+g*o*f-a*_*f-h*o*p+a*u*p,w=g*u*c-h*_*c-g*o*m+a*_*m+h*o*d-a*u*d,T=e*E+i*S+r*v+s*w;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const R=1/T;return t[0]=E*R,t[1]=(_*m*s-u*d*s-_*r*f+i*d*f+u*r*p-i*m*p)*R,t[2]=(o*d*s-_*c*s+_*r*l-i*d*l-o*r*p+i*c*p)*R,t[3]=(u*c*s-o*m*s-u*r*l+i*m*l+o*r*f-i*c*f)*R,t[4]=S*R,t[5]=(h*d*s-g*m*s+g*r*f-e*d*f-h*r*p+e*m*p)*R,t[6]=(g*c*s-a*d*s-g*r*l+e*d*l+a*r*p-e*c*p)*R,t[7]=(a*m*s-h*c*s+h*r*l-e*m*l-a*r*f+e*c*f)*R,t[8]=v*R,t[9]=(g*u*s-h*_*s-g*i*f+e*_*f+h*i*p-e*u*p)*R,t[10]=(a*_*s-g*o*s+g*i*l-e*_*l-a*i*p+e*o*p)*R,t[11]=(h*o*s-a*u*s-h*i*l+e*u*l+a*i*f-e*o*f)*R,t[12]=w*R,t[13]=(h*_*r-g*u*r+g*i*m-e*_*m-h*i*d+e*u*d)*R,t[14]=(g*o*r-a*_*r-g*i*c+e*_*c+a*i*d-e*o*d)*R,t[15]=(a*u*r-h*o*r+h*i*c-e*u*c-a*i*m+e*o*m)*R,this}scale(t){const e=this.elements,i=t.x,r=t.y,s=t.z;return e[0]*=i,e[4]*=r,e[8]*=s,e[1]*=i,e[5]*=r,e[9]*=s,e[2]*=i,e[6]*=r,e[10]*=s,e[3]*=i,e[7]*=r,e[11]*=s,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],r=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,r))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),r=Math.sin(e),s=1-i,a=t.x,o=t.y,c=t.z,l=s*a,h=s*o;return this.set(l*a+i,l*o-r*c,l*c+r*o,0,l*o+r*c,h*o+i,h*c-r*a,0,l*c-r*o,h*c+r*a,s*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,r,s,a){return this.set(1,i,s,0,t,1,a,0,e,r,1,0,0,0,0,1),this}compose(t,e,i){const r=this.elements,s=e._x,a=e._y,o=e._z,c=e._w,l=s+s,h=a+a,u=o+o,m=s*l,f=s*h,g=s*u,_=a*h,d=a*u,p=o*u,E=c*l,S=c*h,v=c*u,w=i.x,T=i.y,R=i.z;return r[0]=(1-(_+p))*w,r[1]=(f+v)*w,r[2]=(g-S)*w,r[3]=0,r[4]=(f-v)*T,r[5]=(1-(m+p))*T,r[6]=(d+E)*T,r[7]=0,r[8]=(g+S)*R,r[9]=(d-E)*R,r[10]=(1-(m+_))*R,r[11]=0,r[12]=t.x,r[13]=t.y,r[14]=t.z,r[15]=1,this}decompose(t,e,i){const r=this.elements;let s=ar.set(r[0],r[1],r[2]).length();const a=ar.set(r[4],r[5],r[6]).length(),o=ar.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),t.x=r[12],t.y=r[13],t.z=r[14],_n.copy(this);const l=1/s,h=1/a,u=1/o;return _n.elements[0]*=l,_n.elements[1]*=l,_n.elements[2]*=l,_n.elements[4]*=h,_n.elements[5]*=h,_n.elements[6]*=h,_n.elements[8]*=u,_n.elements[9]*=u,_n.elements[10]*=u,e.setFromRotationMatrix(_n),i.x=s,i.y=a,i.z=o,this}makePerspective(t,e,i,r,s,a,o=jn){const c=this.elements,l=2*s/(e-t),h=2*s/(i-r),u=(e+t)/(e-t),m=(i+r)/(i-r);let f,g;if(o===jn)f=-(a+s)/(a-s),g=-2*a*s/(a-s);else if(o===Ra)f=-a/(a-s),g=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=m,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,r,s,a,o=jn){const c=this.elements,l=1/(e-t),h=1/(i-r),u=1/(a-s),m=(e+t)*l,f=(i+r)*h;let g,_;if(o===jn)g=(a+s)*u,_=-2*u;else if(o===Ra)g=s*u,_=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-m,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=_,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let r=0;r<16;r++)if(e[r]!==i[r])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const ar=new z,_n=new ie,Qd=new z(0,0,0),tp=new z(1,1,1),li=new z,Xs=new z,Ke=new z,jl=new ie,Yl=new Ps;class wn{constructor(t=0,e=0,i=0,r=wn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=r}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,r=this._order){return this._x=t,this._y=e,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const r=t.elements,s=r[0],a=r[4],o=r[8],c=r[1],l=r[5],h=r[9],u=r[2],m=r[6],f=r[10];switch(e){case"XYZ":this._y=Math.asin(Ge(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(m,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ge(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Ge(m,-1,1)),Math.abs(m)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,s));break;case"ZYX":this._y=Math.asin(-Ge(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(m,f),this._z=Math.atan2(c,s)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(Ge(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Ge(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(m,l),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return jl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(jl,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Yl.setFromEuler(this),this.setFromQuaternion(Yl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}wn.DEFAULT_ORDER="XYZ";class el{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let ep=0;const $l=new z,or=new Ps,Hn=new ie,qs=new z,Jr=new z,np=new z,ip=new Ps,Zl=new z(1,0,0),Kl=new z(0,1,0),Jl=new z(0,0,1),Ql={type:"added"},rp={type:"removed"},cr={type:"childadded",child:null},uo={type:"childremoved",child:null};class ye extends Or{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ep++}),this.uuid=zr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ye.DEFAULT_UP.clone();const t=new z,e=new wn,i=new Ps,r=new z(1,1,1);function s(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new ie},normalMatrix:{value:new Ft}}),this.matrix=new ie,this.matrixWorld=new ie,this.matrixAutoUpdate=ye.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new el,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return or.setFromAxisAngle(t,e),this.quaternion.multiply(or),this}rotateOnWorldAxis(t,e){return or.setFromAxisAngle(t,e),this.quaternion.premultiply(or),this}rotateX(t){return this.rotateOnAxis(Zl,t)}rotateY(t){return this.rotateOnAxis(Kl,t)}rotateZ(t){return this.rotateOnAxis(Jl,t)}translateOnAxis(t,e){return $l.copy(t).applyQuaternion(this.quaternion),this.position.add($l.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Zl,t)}translateY(t){return this.translateOnAxis(Kl,t)}translateZ(t){return this.translateOnAxis(Jl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Hn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?qs.copy(t):qs.set(t,e,i);const r=this.parent;this.updateWorldMatrix(!0,!1),Jr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Hn.lookAt(Jr,qs,this.up):Hn.lookAt(qs,Jr,this.up),this.quaternion.setFromRotationMatrix(Hn),r&&(Hn.extractRotation(r.matrixWorld),or.setFromRotationMatrix(Hn),this.quaternion.premultiply(or.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ql),cr.child=t,this.dispatchEvent(cr),cr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(rp),uo.child=t,this.dispatchEvent(uo),uo.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Hn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Hn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Hn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ql),cr.child=t,this.dispatchEvent(cr),cr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,r=this.children.length;i<r;i++){const a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Jr,t,np),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Jr,ip,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,r=e.length;i<r;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const r={};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function s(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const u=c[l];s(t.shapes,u)}else s(t.shapes,c)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(s(t.materials,this.material[c]));r.material=o}else r.material=s(t.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];r.animations.push(s(t.animations,c))}}if(e){const o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),u=a(t.shapes),m=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(i.geometries=o),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),m.length>0&&(i.skeletons=m),f.length>0&&(i.animations=f),g.length>0&&(i.nodes=g)}return i.object=r,i;function a(o){const c=[];for(const l in o){const h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const r=t.children[i];this.add(r.clone())}return this}}ye.DEFAULT_UP=new z(0,1,0);ye.DEFAULT_MATRIX_AUTO_UPDATE=!0;ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const xn=new z,Vn=new z,fo=new z,Gn=new z,lr=new z,hr=new z,th=new z,po=new z,mo=new z,go=new z,_o=new Me,xo=new Me,vo=new Me;class yn{constructor(t=new z,e=new z,i=new z){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,r){r.subVectors(i,e),xn.subVectors(t,e),r.cross(xn);const s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(t,e,i,r,s){xn.subVectors(r,e),Vn.subVectors(i,e),fo.subVectors(t,e);const a=xn.dot(xn),o=xn.dot(Vn),c=xn.dot(fo),l=Vn.dot(Vn),h=Vn.dot(fo),u=a*l-o*o;if(u===0)return s.set(0,0,0),null;const m=1/u,f=(l*c-o*h)*m,g=(a*h-o*c)*m;return s.set(1-f-g,g,f)}static containsPoint(t,e,i,r){return this.getBarycoord(t,e,i,r,Gn)===null?!1:Gn.x>=0&&Gn.y>=0&&Gn.x+Gn.y<=1}static getInterpolation(t,e,i,r,s,a,o,c){return this.getBarycoord(t,e,i,r,Gn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(s,Gn.x),c.addScaledVector(a,Gn.y),c.addScaledVector(o,Gn.z),c)}static getInterpolatedAttribute(t,e,i,r,s,a){return _o.setScalar(0),xo.setScalar(0),vo.setScalar(0),_o.fromBufferAttribute(t,e),xo.fromBufferAttribute(t,i),vo.fromBufferAttribute(t,r),a.setScalar(0),a.addScaledVector(_o,s.x),a.addScaledVector(xo,s.y),a.addScaledVector(vo,s.z),a}static isFrontFacing(t,e,i,r){return xn.subVectors(i,e),Vn.subVectors(t,e),xn.cross(Vn).dot(r)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,r){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[r]),this}setFromAttributeAndIndices(t,e,i,r){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,r),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return xn.subVectors(this.c,this.b),Vn.subVectors(this.a,this.b),xn.cross(Vn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return yn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return yn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,r,s){return yn.getInterpolation(t,this.a,this.b,this.c,e,i,r,s)}containsPoint(t){return yn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return yn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,r=this.b,s=this.c;let a,o;lr.subVectors(r,i),hr.subVectors(s,i),po.subVectors(t,i);const c=lr.dot(po),l=hr.dot(po);if(c<=0&&l<=0)return e.copy(i);mo.subVectors(t,r);const h=lr.dot(mo),u=hr.dot(mo);if(h>=0&&u<=h)return e.copy(r);const m=c*u-h*l;if(m<=0&&c>=0&&h<=0)return a=c/(c-h),e.copy(i).addScaledVector(lr,a);go.subVectors(t,s);const f=lr.dot(go),g=hr.dot(go);if(g>=0&&f<=g)return e.copy(s);const _=f*l-c*g;if(_<=0&&l>=0&&g<=0)return o=l/(l-g),e.copy(i).addScaledVector(hr,o);const d=h*g-f*u;if(d<=0&&u-h>=0&&f-g>=0)return th.subVectors(s,r),o=(u-h)/(u-h+(f-g)),e.copy(r).addScaledVector(th,o);const p=1/(d+_+m);return a=_*p,o=m*p,e.copy(i).addScaledVector(lr,a).addScaledVector(hr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const yu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},hi={h:0,s:0,l:0},js={h:0,s:0,l:0};function Mo(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class Ot{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const r=t;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ln){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Yt.toWorkingColorSpace(this,e),this}setRGB(t,e,i,r=Yt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Yt.toWorkingColorSpace(this,r),this}setHSL(t,e,i,r=Yt.workingColorSpace){if(t=tl(t,1),e=Ge(e,0,1),i=Ge(i,0,1),e===0)this.r=this.g=this.b=i;else{const s=i<=.5?i*(1+e):i+e-i*e,a=2*i-s;this.r=Mo(a,s,t+1/3),this.g=Mo(a,s,t),this.b=Mo(a,s,t-1/3)}return Yt.toWorkingColorSpace(this,r),this}setStyle(t,e=ln){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(t)){let s;const a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(t)){const s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ln){const i=yu[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=$n(t.r),this.g=$n(t.g),this.b=$n(t.b),this}copyLinearToSRGB(t){return this.r=Tr(t.r),this.g=Tr(t.g),this.b=Tr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ln){return Yt.fromWorkingColorSpace(ze.copy(this),t),Math.round(Ge(ze.r*255,0,255))*65536+Math.round(Ge(ze.g*255,0,255))*256+Math.round(Ge(ze.b*255,0,255))}getHexString(t=ln){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Yt.workingColorSpace){Yt.fromWorkingColorSpace(ze.copy(this),e);const i=ze.r,r=ze.g,s=ze.b,a=Math.max(i,r,s),o=Math.min(i,r,s);let c,l;const h=(o+a)/2;if(o===a)c=0,l=0;else{const u=a-o;switch(l=h<=.5?u/(a+o):u/(2-a-o),a){case i:c=(r-s)/u+(r<s?6:0);break;case r:c=(s-i)/u+2;break;case s:c=(i-r)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Yt.workingColorSpace){return Yt.fromWorkingColorSpace(ze.copy(this),e),t.r=ze.r,t.g=ze.g,t.b=ze.b,t}getStyle(t=ln){Yt.fromWorkingColorSpace(ze.copy(this),t);const e=ze.r,i=ze.g,r=ze.b;return t!==ln?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(t,e,i){return this.getHSL(hi),this.setHSL(hi.h+t,hi.s+e,hi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(hi),t.getHSL(js);const i=ls(hi.h,js.h,e),r=ls(hi.s,js.s,e),s=ls(hi.l,js.l,e);return this.setHSL(i,r,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,r=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*r,this.g=s[1]*e+s[4]*i+s[7]*r,this.b=s[2]*e+s[5]*i+s[8]*r,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const ze=new Ot;Ot.NAMES=yu;let sp=0;class wi extends Or{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:sp++}),this.uuid=zr(),this.name="",this.blending=br,this.side=Si,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Bo,this.blendDst=ko,this.blendEquation=Oi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ot(0,0,0),this.blendAlpha=0,this.depthFunc=Rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Fl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=er,this.stencilZFail=er,this.stencilZPass=er,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const r=this[e];if(r===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==br&&(i.blending=this.blending),this.side!==Si&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Bo&&(i.blendSrc=this.blendSrc),this.blendDst!==ko&&(i.blendDst=this.blendDst),this.blendEquation!==Oi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Rr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Fl&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==er&&(i.stencilFail=this.stencilFail),this.stencilZFail!==er&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==er&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){const a=[];for(const o in s){const c=s[o];delete c.metadata,a.push(c)}return a}if(e){const s=r(t.textures),a=r(t.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const r=e.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Ai extends wi{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Ot(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=Xc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const we=new z,Ys=new kt;class un{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Ol,this.updateRanges=[],this.gpuType=Un,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[t+r]=e.array[i+r];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Ys.fromBufferAttribute(this,e),Ys.applyMatrix3(t),this.setXY(e,Ys.x,Ys.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)we.fromBufferAttribute(this,e),we.applyMatrix3(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)we.fromBufferAttribute(this,e),we.applyMatrix4(t),this.setXYZ(e,we.x,we.y,we.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)we.fromBufferAttribute(this,e),we.applyNormalMatrix(t),this.setXYZ(e,we.x,we.y,we.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)we.fromBufferAttribute(this,e),we.transformDirection(t),this.setXYZ(e,we.x,we.y,we.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=xr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=He(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=xr(e,this.array)),e}setX(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=xr(e,this.array)),e}setY(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=xr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=xr(e,this.array)),e}setW(t,e){return this.normalized&&(e=He(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=He(e,this.array),i=He(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,r){return t*=this.itemSize,this.normalized&&(e=He(e,this.array),i=He(i,this.array),r=He(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this}setXYZW(t,e,i,r,s){return t*=this.itemSize,this.normalized&&(e=He(e,this.array),i=He(i,this.array),r=He(r,this.array),s=He(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=r,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ol&&(t.usage=this.usage),t}}class nl extends un{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class Su extends un{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class _e extends un{constructor(t,e,i){super(new Float32Array(t),e,i)}}let ap=0;const on=new ie,yo=new ye,ur=new z,Je=new Zi,Qr=new Zi,De=new z;class Le extends Or{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ap++}),this.uuid=zr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(xu(t)?Su:nl)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const s=new Ft().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}const r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(t),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return on.makeRotationFromQuaternion(t),this.applyMatrix4(on),this}rotateX(t){return on.makeRotationX(t),this.applyMatrix4(on),this}rotateY(t){return on.makeRotationY(t),this.applyMatrix4(on),this}rotateZ(t){return on.makeRotationZ(t),this.applyMatrix4(on),this}translate(t,e,i){return on.makeTranslation(t,e,i),this.applyMatrix4(on),this}scale(t,e,i){return on.makeScale(t,e,i),this.applyMatrix4(on),this}lookAt(t){return yo.lookAt(t),yo.updateMatrix(),this.applyMatrix4(yo.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ur).negate(),this.translate(ur.x,ur.y,ur.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let r=0,s=t.length;r<s;r++){const a=t[r];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new _e(i,3))}else{for(let i=0,r=e.count;i<r;i++){const s=t[i];e.setXYZ(i,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Zi);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,r=e.length;i<r;i++){const s=e[i];Je.setFromBufferAttribute(s),this.morphTargetsRelative?(De.addVectors(this.boundingBox.min,Je.min),this.boundingBox.expandByPoint(De),De.addVectors(this.boundingBox.max,Je.max),this.boundingBox.expandByPoint(De)):(this.boundingBox.expandByPoint(Je.min),this.boundingBox.expandByPoint(Je.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ki);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(t){const i=this.boundingSphere.center;if(Je.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){const o=e[s];Qr.setFromBufferAttribute(o),this.morphTargetsRelative?(De.addVectors(Je.min,Qr.min),Je.expandByPoint(De),De.addVectors(Je.max,Qr.max),Je.expandByPoint(De)):(Je.expandByPoint(Qr.min),Je.expandByPoint(Qr.max))}Je.getCenter(i);let r=0;for(let s=0,a=t.count;s<a;s++)De.fromBufferAttribute(t,s),r=Math.max(r,i.distanceToSquared(De));if(e)for(let s=0,a=e.length;s<a;s++){const o=e[s],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)De.fromBufferAttribute(o,l),c&&(ur.fromBufferAttribute(t,l),De.add(ur)),r=Math.max(r,i.distanceToSquared(De))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,r=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new un(new Float32Array(4*i.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let C=0;C<i.count;C++)o[C]=new z,c[C]=new z;const l=new z,h=new z,u=new z,m=new kt,f=new kt,g=new kt,_=new z,d=new z;function p(C,M,x){l.fromBufferAttribute(i,C),h.fromBufferAttribute(i,M),u.fromBufferAttribute(i,x),m.fromBufferAttribute(s,C),f.fromBufferAttribute(s,M),g.fromBufferAttribute(s,x),h.sub(l),u.sub(l),f.sub(m),g.sub(m);const P=1/(f.x*g.y-g.x*f.y);isFinite(P)&&(_.copy(h).multiplyScalar(g.y).addScaledVector(u,-f.y).multiplyScalar(P),d.copy(u).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(P),o[C].add(_),o[M].add(_),o[x].add(_),c[C].add(d),c[M].add(d),c[x].add(d))}let E=this.groups;E.length===0&&(E=[{start:0,count:t.count}]);for(let C=0,M=E.length;C<M;++C){const x=E[C],P=x.start,O=x.count;for(let B=P,q=P+O;B<q;B+=3)p(t.getX(B+0),t.getX(B+1),t.getX(B+2))}const S=new z,v=new z,w=new z,T=new z;function R(C){w.fromBufferAttribute(r,C),T.copy(w);const M=o[C];S.copy(M),S.sub(w.multiplyScalar(w.dot(M))).normalize(),v.crossVectors(T,M);const P=v.dot(c[C])<0?-1:1;a.setXYZW(C,S.x,S.y,S.z,P)}for(let C=0,M=E.length;C<M;++C){const x=E[C],P=x.start,O=x.count;for(let B=P,q=P+O;B<q;B+=3)R(t.getX(B+0)),R(t.getX(B+1)),R(t.getX(B+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new un(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let m=0,f=i.count;m<f;m++)i.setXYZ(m,0,0,0);const r=new z,s=new z,a=new z,o=new z,c=new z,l=new z,h=new z,u=new z;if(t)for(let m=0,f=t.count;m<f;m+=3){const g=t.getX(m+0),_=t.getX(m+1),d=t.getX(m+2);r.fromBufferAttribute(e,g),s.fromBufferAttribute(e,_),a.fromBufferAttribute(e,d),h.subVectors(a,s),u.subVectors(r,s),h.cross(u),o.fromBufferAttribute(i,g),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,d),o.add(h),c.add(h),l.add(h),i.setXYZ(g,o.x,o.y,o.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(d,l.x,l.y,l.z)}else for(let m=0,f=e.count;m<f;m+=3)r.fromBufferAttribute(e,m+0),s.fromBufferAttribute(e,m+1),a.fromBufferAttribute(e,m+2),h.subVectors(a,s),u.subVectors(r,s),h.cross(u),i.setXYZ(m+0,h.x,h.y,h.z),i.setXYZ(m+1,h.x,h.y,h.z),i.setXYZ(m+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)De.fromBufferAttribute(t,e),De.normalize(),t.setXYZ(e,De.x,De.y,De.z)}toNonIndexed(){function t(o,c){const l=o.array,h=o.itemSize,u=o.normalized,m=new l.constructor(c.length*h);let f=0,g=0;for(let _=0,d=c.length;_<d;_++){o.isInterleavedBufferAttribute?f=c[_]*o.data.stride+o.offset:f=c[_]*h;for(let p=0;p<h;p++)m[g++]=l[f++]}return new un(m,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Le,i=this.index.array,r=this.attributes;for(const o in r){const c=r[o],l=t(c,i);e.setAttribute(o,l)}const s=this.morphAttributes;for(const o in s){const c=[],l=s[o];for(let h=0,u=l.length;h<u;h++){const m=l[h],f=t(m,i);c.push(f)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const r={};let s=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let u=0,m=l.length;u<m;u++){const f=l[u];h.push(f.toJSON(t.data))}h.length>0&&(r[c]=h,s=!0)}s&&(t.data.morphAttributes=r,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const r=t.attributes;for(const l in r){const h=r[l];this.setAttribute(l,h.clone(e))}const s=t.morphAttributes;for(const l in s){const h=[],u=s[l];for(let m=0,f=u.length;m<f;m++)h.push(u[m].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let l=0,h=a.length;l<h;l++){const u=a[l];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const eh=new ie,Li=new qa,$s=new Ki,nh=new z,Zs=new z,Ks=new z,Js=new z,So=new z,Qs=new z,ih=new z,ta=new z;class ge extends ye{constructor(t=new Le,e=new Ai){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){const i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(r,t);const o=this.morphTargetInfluences;if(s&&o){Qs.set(0,0,0);for(let c=0,l=s.length;c<l;c++){const h=o[c],u=s[c];h!==0&&(So.fromBufferAttribute(u,t),a?Qs.addScaledVector(So,h):Qs.addScaledVector(So.sub(e),h))}e.add(Qs)}return e}raycast(t,e){const i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),$s.copy(i.boundingSphere),$s.applyMatrix4(s),Li.copy(t.ray).recast(t.near),!($s.containsPoint(Li.origin)===!1&&(Li.intersectSphere($s,nh)===null||Li.origin.distanceToSquared(nh)>(t.far-t.near)**2))&&(eh.copy(s).invert(),Li.copy(t.ray).applyMatrix4(eh),!(i.boundingBox!==null&&Li.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Li)))}_computeIntersections(t,e,i){let r;const s=this.geometry,a=this.material,o=s.index,c=s.attributes.position,l=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,m=s.groups,f=s.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,_=m.length;g<_;g++){const d=m[g],p=a[d.materialIndex],E=Math.max(d.start,f.start),S=Math.min(o.count,Math.min(d.start+d.count,f.start+f.count));for(let v=E,w=S;v<w;v+=3){const T=o.getX(v),R=o.getX(v+1),C=o.getX(v+2);r=ea(this,p,t,i,l,h,u,T,R,C),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=d.materialIndex,e.push(r))}}else{const g=Math.max(0,f.start),_=Math.min(o.count,f.start+f.count);for(let d=g,p=_;d<p;d+=3){const E=o.getX(d),S=o.getX(d+1),v=o.getX(d+2);r=ea(this,a,t,i,l,h,u,E,S,v),r&&(r.faceIndex=Math.floor(d/3),e.push(r))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,_=m.length;g<_;g++){const d=m[g],p=a[d.materialIndex],E=Math.max(d.start,f.start),S=Math.min(c.count,Math.min(d.start+d.count,f.start+f.count));for(let v=E,w=S;v<w;v+=3){const T=v,R=v+1,C=v+2;r=ea(this,p,t,i,l,h,u,T,R,C),r&&(r.faceIndex=Math.floor(v/3),r.face.materialIndex=d.materialIndex,e.push(r))}}else{const g=Math.max(0,f.start),_=Math.min(c.count,f.start+f.count);for(let d=g,p=_;d<p;d+=3){const E=d,S=d+1,v=d+2;r=ea(this,a,t,i,l,h,u,E,S,v),r&&(r.faceIndex=Math.floor(d/3),e.push(r))}}}}function op(n,t,e,i,r,s,a,o){let c;if(t.side===$e?c=i.intersectTriangle(a,s,r,!0,o):c=i.intersectTriangle(r,s,a,t.side===Si,o),c===null)return null;ta.copy(o),ta.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(ta);return l<e.near||l>e.far?null:{distance:l,point:ta.clone(),object:n}}function ea(n,t,e,i,r,s,a,o,c,l){n.getVertexPosition(o,Zs),n.getVertexPosition(c,Ks),n.getVertexPosition(l,Js);const h=op(n,t,e,i,Zs,Ks,Js,ih);if(h){const u=new z;yn.getBarycoord(ih,Zs,Ks,Js,u),r&&(h.uv=yn.getInterpolatedAttribute(r,o,c,l,u,new kt)),s&&(h.uv1=yn.getInterpolatedAttribute(s,o,c,l,u,new kt)),a&&(h.normal=yn.getInterpolatedAttribute(a,o,c,l,u,new z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));const m={a:o,b:c,c:l,normal:new z,materialIndex:0};yn.getNormal(Zs,Ks,Js,m.normal),h.face=m,h.barycoord=u}return h}class An extends Le{constructor(t=1,e=1,i=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:r,heightSegments:s,depthSegments:a};const o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);const c=[],l=[],h=[],u=[];let m=0,f=0;g("z","y","x",-1,-1,i,e,t,a,s,0),g("z","y","x",1,-1,i,e,-t,a,s,1),g("x","z","y",1,1,t,i,e,r,a,2),g("x","z","y",1,-1,t,i,-e,r,a,3),g("x","y","z",1,-1,t,e,i,r,s,4),g("x","y","z",-1,-1,t,e,-i,r,s,5),this.setIndex(c),this.setAttribute("position",new _e(l,3)),this.setAttribute("normal",new _e(h,3)),this.setAttribute("uv",new _e(u,2));function g(_,d,p,E,S,v,w,T,R,C,M){const x=v/R,P=w/C,O=v/2,B=w/2,q=T/2,Y=R+1,k=C+1;let K=0,X=0;const rt=new z;for(let ft=0;ft<k;ft++){const vt=ft*P-B;for(let Lt=0;Lt<Y;Lt++){const se=Lt*x-O;rt[_]=se*E,rt[d]=vt*S,rt[p]=q,l.push(rt.x,rt.y,rt.z),rt[_]=0,rt[d]=0,rt[p]=T>0?1:-1,h.push(rt.x,rt.y,rt.z),u.push(Lt/R),u.push(1-ft/C),K+=1}}for(let ft=0;ft<C;ft++)for(let vt=0;vt<R;vt++){const Lt=m+vt+Y*ft,se=m+vt+Y*(ft+1),Z=m+(vt+1)+Y*(ft+1),it=m+(vt+1)+Y*ft;c.push(Lt,se,it),c.push(se,Z,it),X+=6}o.addGroup(f,X,M),f+=X,m+=K}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new An(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Ir(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const r=n[e][i];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=r.clone():Array.isArray(r)?t[e][i]=r.slice():t[e][i]=r}}return t}function Ve(n){const t={};for(let e=0;e<n.length;e++){const i=Ir(n[e]);for(const r in i)t[r]=i[r]}return t}function cp(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function bu(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Yt.workingColorSpace}const lp={clone:Ir,merge:Ve};var hp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,up=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class bi extends wi{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=hp,this.fragmentShader=up,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Ir(t.uniforms),this.uniformsGroups=cp(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const r in this.uniforms){const a=this.uniforms[r].value;a&&a.isTexture?e.uniforms[r]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[r]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[r]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[r]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[r]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[r]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[r]={type:"m4",value:a.toArray()}:e.uniforms[r]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class Eu extends ye{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ie,this.projectionMatrix=new ie,this.projectionMatrixInverse=new ie,this.coordinateSystem=jn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ui=new z,rh=new kt,sh=new kt;class Mn extends Eu{constructor(t=50,e=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=_s*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(cs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return _s*2*Math.atan(Math.tan(cs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){ui.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ui.x,ui.y).multiplyScalar(-t/ui.z),ui.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ui.x,ui.y).multiplyScalar(-t/ui.z)}getViewSize(t,e){return this.getViewBounds(t,rh,sh),e.subVectors(sh,rh)}setViewOffset(t,e,i,r,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(cs*.5*this.fov)/this.zoom,i=2*e,r=this.aspect*i,s=-.5*r;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;s+=a.offsetX*r/c,e-=a.offsetY*i/l,r*=a.width/c,i*=a.height/l}const o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const fr=-90,dr=1;class fp extends ye{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const r=new Mn(fr,dr,t,e);r.layers=this.layers,this.add(r);const s=new Mn(fr,dr,t,e);s.layers=this.layers,this.add(s);const a=new Mn(fr,dr,t,e);a.layers=this.layers,this.add(a);const o=new Mn(fr,dr,t,e);o.layers=this.layers,this.add(o);const c=new Mn(fr,dr,t,e);c.layers=this.layers,this.add(c);const l=new Mn(fr,dr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,r,s,a,o,c]=e;for(const l of e)this.remove(l);if(t===jn)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Ra)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[s,a,o,c,l,h]=this.children,u=t.getRenderTarget(),m=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,r),t.render(e,s),t.setRenderTarget(i,1,r),t.render(e,a),t.setRenderTarget(i,2,r),t.render(e,o),t.setRenderTarget(i,3,r),t.render(e,c),t.setRenderTarget(i,4,r),t.render(e,l),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,r),t.render(e,h),t.setRenderTarget(u,m,f),t.xr.enabled=g,i.texture.needsPMREMUpdate=!0}}class Tu extends Xe{constructor(t,e,i,r,s,a,o,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:Cr,super(t,e,i,r,s,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class dp extends qi{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},r=[i,i,i,i,i,i];this.texture=new Tu(r,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:In}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new An(5,5,5),s=new bi({name:"CubemapFromEquirect",uniforms:Ir(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:$e,blending:xi});s.uniforms.tEquirect.value=e;const a=new ge(r,s),o=e.minFilter;return e.minFilter===Hi&&(e.minFilter=In),new fp(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,i,r){const s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,r);t.setRenderTarget(s)}}const bo=new z,pp=new z,mp=new Ft;class di{constructor(t=new z(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,r){return this.normal.set(t,e,i),this.constant=r,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const r=bo.subVectors(i,e).cross(pp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(r,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(bo),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const s=-(t.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:e.copy(t.start).addScaledVector(i,s)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||mp.getNormalMatrix(t),r=this.coplanarPoint(bo).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Di=new Ki,na=new z;class il{constructor(t=new di,e=new di,i=new di,r=new di,s=new di,a=new di){this.planes=[t,e,i,r,s,a]}set(t,e,i,r,s,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=jn){const i=this.planes,r=t.elements,s=r[0],a=r[1],o=r[2],c=r[3],l=r[4],h=r[5],u=r[6],m=r[7],f=r[8],g=r[9],_=r[10],d=r[11],p=r[12],E=r[13],S=r[14],v=r[15];if(i[0].setComponents(c-s,m-l,d-f,v-p).normalize(),i[1].setComponents(c+s,m+l,d+f,v+p).normalize(),i[2].setComponents(c+a,m+h,d+g,v+E).normalize(),i[3].setComponents(c-a,m-h,d-g,v-E).normalize(),i[4].setComponents(c-o,m-u,d-_,v-S).normalize(),e===jn)i[5].setComponents(c+o,m+u,d+_,v+S).normalize();else if(e===Ra)i[5].setComponents(o,u,_,S).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Di.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Di.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Di)}intersectsSprite(t){return Di.center.set(0,0,0),Di.radius=.7071067811865476,Di.applyMatrix4(t.matrixWorld),this.intersectsSphere(Di)}intersectsSphere(t){const e=this.planes,i=t.center,r=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const r=e[i];if(na.x=r.normal.x>0?t.max.x:t.min.x,na.y=r.normal.y>0?t.max.y:t.min.y,na.z=r.normal.z>0?t.max.z:t.min.z,r.distanceToPoint(na)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function wu(){let n=null,t=!1,e=null,i=null;function r(s,a){e(s,a),i=n.requestAnimationFrame(r)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(r),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){n=s}}}function gp(n){const t=new WeakMap;function e(o,c){const l=o.array,h=o.usage,u=l.byteLength,m=n.createBuffer();n.bindBuffer(c,m),n.bufferData(c,l,h),o.onUploadCallback();let f;if(l instanceof Float32Array)f=n.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=n.SHORT;else if(l instanceof Uint32Array)f=n.UNSIGNED_INT;else if(l instanceof Int32Array)f=n.INT;else if(l instanceof Int8Array)f=n.BYTE;else if(l instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:m,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:u}}function i(o,c,l){const h=c.array,u=c.updateRanges;if(n.bindBuffer(l,o),u.length===0)n.bufferSubData(l,0,h);else{u.sort((f,g)=>f.start-g.start);let m=0;for(let f=1;f<u.length;f++){const g=u[m],_=u[f];_.start<=g.start+g.count+1?g.count=Math.max(g.count,_.start+_.count-g.start):(++m,u[m]=_)}u.length=m+1;for(let f=0,g=u.length;f<g;f++){const _=u[f];n.bufferSubData(l,_.start*h.BYTES_PER_ELEMENT,h,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function r(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function s(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=t.get(o);c&&(n.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,o,c),l.version=o.version}}return{get:r,remove:s,update:a}}class Br extends Le{constructor(t=1,e=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:r};const s=t/2,a=e/2,o=Math.floor(i),c=Math.floor(r),l=o+1,h=c+1,u=t/o,m=e/c,f=[],g=[],_=[],d=[];for(let p=0;p<h;p++){const E=p*m-a;for(let S=0;S<l;S++){const v=S*u-s;g.push(v,-E,0),_.push(0,0,1),d.push(S/o),d.push(1-p/c)}}for(let p=0;p<c;p++)for(let E=0;E<o;E++){const S=E+l*p,v=E+l*(p+1),w=E+1+l*(p+1),T=E+1+l*p;f.push(S,v,T),f.push(v,w,T)}this.setIndex(f),this.setAttribute("position",new _e(g,3)),this.setAttribute("normal",new _e(_,3)),this.setAttribute("uv",new _e(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Br(t.width,t.height,t.widthSegments,t.heightSegments)}}var _p=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,xp=`#ifdef USE_ALPHAHASH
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
#endif`,vp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Mp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Sp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,bp=`#ifdef USE_AOMAP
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
#endif`,Ep=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Tp=`#ifdef USE_BATCHING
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
#endif`,wp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ap=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Rp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Cp=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Pp=`#ifdef USE_IRIDESCENCE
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
#endif`,Lp=`#ifdef USE_BUMPMAP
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
#endif`,Dp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ip=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Up=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Np=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Fp=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Op=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,zp=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Bp=`#if defined( USE_COLOR_ALPHA )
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
#endif`,kp=`#define PI 3.141592653589793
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
} // validated`,Hp=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Vp=`vec3 transformedNormal = objectNormal;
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
#endif`,Gp=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Wp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Xp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,qp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,jp="gl_FragColor = linearToOutputTexel( gl_FragColor );",Yp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,$p=`#ifdef USE_ENVMAP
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
#endif`,Zp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Kp=`#ifdef USE_ENVMAP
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
#endif`,Jp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Qp=`#ifdef USE_ENVMAP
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
#endif`,tm=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,em=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,nm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,im=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,rm=`#ifdef USE_GRADIENTMAP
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
}`,sm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,am=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,om=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,cm=`uniform bool receiveShadow;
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
#endif`,lm=`#ifdef USE_ENVMAP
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
#endif`,hm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,um=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,fm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,dm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,pm=`PhysicalMaterial material;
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
#endif`,mm=`struct PhysicalMaterial {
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
}`,gm=`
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
#endif`,_m=`#if defined( RE_IndirectDiffuse )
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
#endif`,xm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,vm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Mm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ym=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Sm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,bm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Em=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Tm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,wm=`#if defined( USE_POINTS_UV )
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
#endif`,Am=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Rm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Cm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Pm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Lm=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Dm=`#ifdef USE_MORPHTARGETS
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
#endif`,Im=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Um=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Nm=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Fm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Om=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,zm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Bm=`#ifdef USE_NORMALMAP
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
#endif`,km=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Hm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Vm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Gm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Wm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Xm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,qm=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,jm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ym=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,$m=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Zm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Km=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Jm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Qm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,t0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,e0=`float getShadowMask() {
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
}`,n0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,i0=`#ifdef USE_SKINNING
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
#endif`,r0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,s0=`#ifdef USE_SKINNING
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
#endif`,a0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,o0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,c0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,l0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,h0=`#ifdef USE_TRANSMISSION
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
#endif`,u0=`#ifdef USE_TRANSMISSION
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
#endif`,f0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,d0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,p0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,m0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const g0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,_0=`uniform sampler2D t2D;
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
}`,x0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,v0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,M0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,y0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,S0=`#include <common>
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
}`,b0=`#if DEPTH_PACKING == 3200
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
}`,E0=`#define DISTANCE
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
}`,T0=`#define DISTANCE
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
}`,w0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,A0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,R0=`uniform float scale;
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
}`,C0=`uniform vec3 diffuse;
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
}`,P0=`#include <common>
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
}`,L0=`uniform vec3 diffuse;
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
}`,D0=`#define LAMBERT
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
}`,I0=`#define LAMBERT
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
}`,U0=`#define MATCAP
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
}`,N0=`#define MATCAP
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
}`,F0=`#define NORMAL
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
}`,O0=`#define NORMAL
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
}`,z0=`#define PHONG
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
}`,B0=`#define PHONG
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
}`,k0=`#define STANDARD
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
}`,H0=`#define STANDARD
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
}`,V0=`#define TOON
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
}`,G0=`#define TOON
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
}`,W0=`uniform float size;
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
}`,X0=`uniform vec3 diffuse;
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
}`,q0=`#include <common>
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
}`,j0=`uniform vec3 color;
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
}`,Y0=`uniform float rotation;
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
}`,$0=`uniform vec3 diffuse;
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
}`,Bt={alphahash_fragment:_p,alphahash_pars_fragment:xp,alphamap_fragment:vp,alphamap_pars_fragment:Mp,alphatest_fragment:yp,alphatest_pars_fragment:Sp,aomap_fragment:bp,aomap_pars_fragment:Ep,batching_pars_vertex:Tp,batching_vertex:wp,begin_vertex:Ap,beginnormal_vertex:Rp,bsdfs:Cp,iridescence_fragment:Pp,bumpmap_pars_fragment:Lp,clipping_planes_fragment:Dp,clipping_planes_pars_fragment:Ip,clipping_planes_pars_vertex:Up,clipping_planes_vertex:Np,color_fragment:Fp,color_pars_fragment:Op,color_pars_vertex:zp,color_vertex:Bp,common:kp,cube_uv_reflection_fragment:Hp,defaultnormal_vertex:Vp,displacementmap_pars_vertex:Gp,displacementmap_vertex:Wp,emissivemap_fragment:Xp,emissivemap_pars_fragment:qp,colorspace_fragment:jp,colorspace_pars_fragment:Yp,envmap_fragment:$p,envmap_common_pars_fragment:Zp,envmap_pars_fragment:Kp,envmap_pars_vertex:Jp,envmap_physical_pars_fragment:lm,envmap_vertex:Qp,fog_vertex:tm,fog_pars_vertex:em,fog_fragment:nm,fog_pars_fragment:im,gradientmap_pars_fragment:rm,lightmap_pars_fragment:sm,lights_lambert_fragment:am,lights_lambert_pars_fragment:om,lights_pars_begin:cm,lights_toon_fragment:hm,lights_toon_pars_fragment:um,lights_phong_fragment:fm,lights_phong_pars_fragment:dm,lights_physical_fragment:pm,lights_physical_pars_fragment:mm,lights_fragment_begin:gm,lights_fragment_maps:_m,lights_fragment_end:xm,logdepthbuf_fragment:vm,logdepthbuf_pars_fragment:Mm,logdepthbuf_pars_vertex:ym,logdepthbuf_vertex:Sm,map_fragment:bm,map_pars_fragment:Em,map_particle_fragment:Tm,map_particle_pars_fragment:wm,metalnessmap_fragment:Am,metalnessmap_pars_fragment:Rm,morphinstance_vertex:Cm,morphcolor_vertex:Pm,morphnormal_vertex:Lm,morphtarget_pars_vertex:Dm,morphtarget_vertex:Im,normal_fragment_begin:Um,normal_fragment_maps:Nm,normal_pars_fragment:Fm,normal_pars_vertex:Om,normal_vertex:zm,normalmap_pars_fragment:Bm,clearcoat_normal_fragment_begin:km,clearcoat_normal_fragment_maps:Hm,clearcoat_pars_fragment:Vm,iridescence_pars_fragment:Gm,opaque_fragment:Wm,packing:Xm,premultiplied_alpha_fragment:qm,project_vertex:jm,dithering_fragment:Ym,dithering_pars_fragment:$m,roughnessmap_fragment:Zm,roughnessmap_pars_fragment:Km,shadowmap_pars_fragment:Jm,shadowmap_pars_vertex:Qm,shadowmap_vertex:t0,shadowmask_pars_fragment:e0,skinbase_vertex:n0,skinning_pars_vertex:i0,skinning_vertex:r0,skinnormal_vertex:s0,specularmap_fragment:a0,specularmap_pars_fragment:o0,tonemapping_fragment:c0,tonemapping_pars_fragment:l0,transmission_fragment:h0,transmission_pars_fragment:u0,uv_pars_fragment:f0,uv_pars_vertex:d0,uv_vertex:p0,worldpos_vertex:m0,background_vert:g0,background_frag:_0,backgroundCube_vert:x0,backgroundCube_frag:v0,cube_vert:M0,cube_frag:y0,depth_vert:S0,depth_frag:b0,distanceRGBA_vert:E0,distanceRGBA_frag:T0,equirect_vert:w0,equirect_frag:A0,linedashed_vert:R0,linedashed_frag:C0,meshbasic_vert:P0,meshbasic_frag:L0,meshlambert_vert:D0,meshlambert_frag:I0,meshmatcap_vert:U0,meshmatcap_frag:N0,meshnormal_vert:F0,meshnormal_frag:O0,meshphong_vert:z0,meshphong_frag:B0,meshphysical_vert:k0,meshphysical_frag:H0,meshtoon_vert:V0,meshtoon_frag:G0,points_vert:W0,points_frag:X0,shadow_vert:q0,shadow_frag:j0,sprite_vert:Y0,sprite_frag:$0},st={common:{diffuse:{value:new Ot(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ft}},envmap:{envMap:{value:null},envMapRotation:{value:new Ft},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ft}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ft}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ft},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ft},normalScale:{value:new kt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ft},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ft}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ft}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ft}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ot(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ot(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0},uvTransform:{value:new Ft}},sprite:{diffuse:{value:new Ot(16777215)},opacity:{value:1},center:{value:new kt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}}},Pn={basic:{uniforms:Ve([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.fog]),vertexShader:Bt.meshbasic_vert,fragmentShader:Bt.meshbasic_frag},lambert:{uniforms:Ve([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Ot(0)}}]),vertexShader:Bt.meshlambert_vert,fragmentShader:Bt.meshlambert_frag},phong:{uniforms:Ve([st.common,st.specularmap,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.fog,st.lights,{emissive:{value:new Ot(0)},specular:{value:new Ot(1118481)},shininess:{value:30}}]),vertexShader:Bt.meshphong_vert,fragmentShader:Bt.meshphong_frag},standard:{uniforms:Ve([st.common,st.envmap,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.roughnessmap,st.metalnessmap,st.fog,st.lights,{emissive:{value:new Ot(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag},toon:{uniforms:Ve([st.common,st.aomap,st.lightmap,st.emissivemap,st.bumpmap,st.normalmap,st.displacementmap,st.gradientmap,st.fog,st.lights,{emissive:{value:new Ot(0)}}]),vertexShader:Bt.meshtoon_vert,fragmentShader:Bt.meshtoon_frag},matcap:{uniforms:Ve([st.common,st.bumpmap,st.normalmap,st.displacementmap,st.fog,{matcap:{value:null}}]),vertexShader:Bt.meshmatcap_vert,fragmentShader:Bt.meshmatcap_frag},points:{uniforms:Ve([st.points,st.fog]),vertexShader:Bt.points_vert,fragmentShader:Bt.points_frag},dashed:{uniforms:Ve([st.common,st.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Bt.linedashed_vert,fragmentShader:Bt.linedashed_frag},depth:{uniforms:Ve([st.common,st.displacementmap]),vertexShader:Bt.depth_vert,fragmentShader:Bt.depth_frag},normal:{uniforms:Ve([st.common,st.bumpmap,st.normalmap,st.displacementmap,{opacity:{value:1}}]),vertexShader:Bt.meshnormal_vert,fragmentShader:Bt.meshnormal_frag},sprite:{uniforms:Ve([st.sprite,st.fog]),vertexShader:Bt.sprite_vert,fragmentShader:Bt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ft},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Bt.background_vert,fragmentShader:Bt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ft}},vertexShader:Bt.backgroundCube_vert,fragmentShader:Bt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Bt.cube_vert,fragmentShader:Bt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Bt.equirect_vert,fragmentShader:Bt.equirect_frag},distanceRGBA:{uniforms:Ve([st.common,st.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Bt.distanceRGBA_vert,fragmentShader:Bt.distanceRGBA_frag},shadow:{uniforms:Ve([st.lights,st.fog,{color:{value:new Ot(0)},opacity:{value:1}}]),vertexShader:Bt.shadow_vert,fragmentShader:Bt.shadow_frag}};Pn.physical={uniforms:Ve([Pn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ft},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ft},clearcoatNormalScale:{value:new kt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ft},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ft},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ft},sheen:{value:0},sheenColor:{value:new Ot(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ft},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ft},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ft},transmissionSamplerSize:{value:new kt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ft},attenuationDistance:{value:0},attenuationColor:{value:new Ot(0)},specularColor:{value:new Ot(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ft},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ft},anisotropyVector:{value:new kt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ft}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag};const ia={r:0,b:0,g:0},Ii=new wn,Z0=new ie;function K0(n,t,e,i,r,s,a){const o=new Ot(0);let c=s===!0?0:1,l,h,u=null,m=0,f=null;function g(E){let S=E.isScene===!0?E.background:null;return S&&S.isTexture&&(S=(E.backgroundBlurriness>0?e:t).get(S)),S}function _(E){let S=!1;const v=g(E);v===null?p(o,c):v&&v.isColor&&(p(v,1),S=!0);const w=n.xr.getEnvironmentBlendMode();w==="additive"?i.buffers.color.setClear(0,0,0,1,a):w==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(n.autoClear||S)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function d(E,S){const v=g(S);v&&(v.isCubeTexture||v.mapping===Wa)?(h===void 0&&(h=new ge(new An(1,1,1),new bi({name:"BackgroundCubeMaterial",uniforms:Ir(Pn.backgroundCube.uniforms),vertexShader:Pn.backgroundCube.vertexShader,fragmentShader:Pn.backgroundCube.fragmentShader,side:$e,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,T,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(h)),Ii.copy(S.backgroundRotation),Ii.x*=-1,Ii.y*=-1,Ii.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Ii.y*=-1,Ii.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=S.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Z0.makeRotationFromEuler(Ii)),h.material.toneMapped=Yt.getTransfer(v.colorSpace)!==ne,(u!==v||m!==v.version||f!==n.toneMapping)&&(h.material.needsUpdate=!0,u=v,m=v.version,f=n.toneMapping),h.layers.enableAll(),E.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new ge(new Br(2,2),new bi({name:"BackgroundMaterial",uniforms:Ir(Pn.background.uniforms),vertexShader:Pn.background.vertexShader,fragmentShader:Pn.background.fragmentShader,side:Si,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=S.backgroundIntensity,l.material.toneMapped=Yt.getTransfer(v.colorSpace)!==ne,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||m!==v.version||f!==n.toneMapping)&&(l.material.needsUpdate=!0,u=v,m=v.version,f=n.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function p(E,S){E.getRGB(ia,bu(n)),i.buffers.color.setClear(ia.r,ia.g,ia.b,S,a)}return{getClearColor:function(){return o},setClearColor:function(E,S=1){o.set(E),c=S,p(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(E){c=E,p(o,c)},render:_,addToRenderList:d}}function J0(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=m(null);let s=r,a=!1;function o(x,P,O,B,q){let Y=!1;const k=u(B,O,P);s!==k&&(s=k,l(s.object)),Y=f(x,B,O,q),Y&&g(x,B,O,q),q!==null&&t.update(q,n.ELEMENT_ARRAY_BUFFER),(Y||a)&&(a=!1,v(x,P,O,B),q!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(q).buffer))}function c(){return n.createVertexArray()}function l(x){return n.bindVertexArray(x)}function h(x){return n.deleteVertexArray(x)}function u(x,P,O){const B=O.wireframe===!0;let q=i[x.id];q===void 0&&(q={},i[x.id]=q);let Y=q[P.id];Y===void 0&&(Y={},q[P.id]=Y);let k=Y[B];return k===void 0&&(k=m(c()),Y[B]=k),k}function m(x){const P=[],O=[],B=[];for(let q=0;q<e;q++)P[q]=0,O[q]=0,B[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:P,enabledAttributes:O,attributeDivisors:B,object:x,attributes:{},index:null}}function f(x,P,O,B){const q=s.attributes,Y=P.attributes;let k=0;const K=O.getAttributes();for(const X in K)if(K[X].location>=0){const ft=q[X];let vt=Y[X];if(vt===void 0&&(X==="instanceMatrix"&&x.instanceMatrix&&(vt=x.instanceMatrix),X==="instanceColor"&&x.instanceColor&&(vt=x.instanceColor)),ft===void 0||ft.attribute!==vt||vt&&ft.data!==vt.data)return!0;k++}return s.attributesNum!==k||s.index!==B}function g(x,P,O,B){const q={},Y=P.attributes;let k=0;const K=O.getAttributes();for(const X in K)if(K[X].location>=0){let ft=Y[X];ft===void 0&&(X==="instanceMatrix"&&x.instanceMatrix&&(ft=x.instanceMatrix),X==="instanceColor"&&x.instanceColor&&(ft=x.instanceColor));const vt={};vt.attribute=ft,ft&&ft.data&&(vt.data=ft.data),q[X]=vt,k++}s.attributes=q,s.attributesNum=k,s.index=B}function _(){const x=s.newAttributes;for(let P=0,O=x.length;P<O;P++)x[P]=0}function d(x){p(x,0)}function p(x,P){const O=s.newAttributes,B=s.enabledAttributes,q=s.attributeDivisors;O[x]=1,B[x]===0&&(n.enableVertexAttribArray(x),B[x]=1),q[x]!==P&&(n.vertexAttribDivisor(x,P),q[x]=P)}function E(){const x=s.newAttributes,P=s.enabledAttributes;for(let O=0,B=P.length;O<B;O++)P[O]!==x[O]&&(n.disableVertexAttribArray(O),P[O]=0)}function S(x,P,O,B,q,Y,k){k===!0?n.vertexAttribIPointer(x,P,O,q,Y):n.vertexAttribPointer(x,P,O,B,q,Y)}function v(x,P,O,B){_();const q=B.attributes,Y=O.getAttributes(),k=P.defaultAttributeValues;for(const K in Y){const X=Y[K];if(X.location>=0){let rt=q[K];if(rt===void 0&&(K==="instanceMatrix"&&x.instanceMatrix&&(rt=x.instanceMatrix),K==="instanceColor"&&x.instanceColor&&(rt=x.instanceColor)),rt!==void 0){const ft=rt.normalized,vt=rt.itemSize,Lt=t.get(rt);if(Lt===void 0)continue;const se=Lt.buffer,Z=Lt.type,it=Lt.bytesPerElement,Mt=Z===n.INT||Z===n.UNSIGNED_INT||rt.gpuType===qc;if(rt.isInterleavedBufferAttribute){const ot=rt.data,At=ot.stride,Dt=rt.offset;if(ot.isInstancedInterleavedBuffer){for(let Vt=0;Vt<X.locationSize;Vt++)p(X.location+Vt,ot.meshPerAttribute);x.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let Vt=0;Vt<X.locationSize;Vt++)d(X.location+Vt);n.bindBuffer(n.ARRAY_BUFFER,se);for(let Vt=0;Vt<X.locationSize;Vt++)S(X.location+Vt,vt/X.locationSize,Z,ft,At*it,(Dt+vt/X.locationSize*Vt)*it,Mt)}else{if(rt.isInstancedBufferAttribute){for(let ot=0;ot<X.locationSize;ot++)p(X.location+ot,rt.meshPerAttribute);x.isInstancedMesh!==!0&&B._maxInstanceCount===void 0&&(B._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let ot=0;ot<X.locationSize;ot++)d(X.location+ot);n.bindBuffer(n.ARRAY_BUFFER,se);for(let ot=0;ot<X.locationSize;ot++)S(X.location+ot,vt/X.locationSize,Z,ft,vt*it,vt/X.locationSize*ot*it,Mt)}}else if(k!==void 0){const ft=k[K];if(ft!==void 0)switch(ft.length){case 2:n.vertexAttrib2fv(X.location,ft);break;case 3:n.vertexAttrib3fv(X.location,ft);break;case 4:n.vertexAttrib4fv(X.location,ft);break;default:n.vertexAttrib1fv(X.location,ft)}}}}E()}function w(){C();for(const x in i){const P=i[x];for(const O in P){const B=P[O];for(const q in B)h(B[q].object),delete B[q];delete P[O]}delete i[x]}}function T(x){if(i[x.id]===void 0)return;const P=i[x.id];for(const O in P){const B=P[O];for(const q in B)h(B[q].object),delete B[q];delete P[O]}delete i[x.id]}function R(x){for(const P in i){const O=i[P];if(O[x.id]===void 0)continue;const B=O[x.id];for(const q in B)h(B[q].object),delete B[q];delete O[x.id]}}function C(){M(),a=!0,s!==r&&(s=r,l(s.object))}function M(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:o,reset:C,resetDefaultState:M,dispose:w,releaseStatesOfGeometry:T,releaseStatesOfProgram:R,initAttributes:_,enableAttribute:d,disableUnusedAttributes:E}}function Q0(n,t,e){let i;function r(l){i=l}function s(l,h){n.drawArrays(i,l,h),e.update(h,i,1)}function a(l,h,u){u!==0&&(n.drawArraysInstanced(i,l,h,u),e.update(h,i,u))}function o(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,h,0,u);let f=0;for(let g=0;g<u;g++)f+=h[g];e.update(f,i,1)}function c(l,h,u,m){if(u===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<l.length;g++)a(l[g],h[g],m[g]);else{f.multiDrawArraysInstancedWEBGL(i,l,0,h,0,m,0,u);let g=0;for(let _=0;_<u;_++)g+=h[_]*m[_];e.update(g,i,1)}}this.setMode=r,this.render=s,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function tg(n,t,e,i){let r;function s(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const R=t.get("EXT_texture_filter_anisotropic");r=n.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(R){return!(R!==En&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(R){const C=R===Cs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(R!==ei&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==Un&&!C)}function c(R){if(R==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const u=e.logarithmicDepthBuffer===!0,m=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),g=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),d=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),E=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),S=n.getParameter(n.MAX_VARYING_VECTORS),v=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=g>0,T=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:m,maxTextures:f,maxVertexTextures:g,maxTextureSize:_,maxCubemapSize:d,maxAttributes:p,maxVertexUniforms:E,maxVaryings:S,maxFragmentUniforms:v,vertexTextures:w,maxSamples:T}}function eg(n){const t=this;let e=null,i=0,r=!1,s=!1;const a=new di,o=new Ft,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,m){const f=u.length!==0||m||i!==0||r;return r=m,i=u.length,f},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,m){e=h(u,m,0)},this.setState=function(u,m,f){const g=u.clippingPlanes,_=u.clipIntersection,d=u.clipShadows,p=n.get(u);if(!r||g===null||g.length===0||s&&!d)s?h(null):l();else{const E=s?0:i,S=E*4;let v=p.clippingState||null;c.value=v,v=h(g,m,S,f);for(let w=0;w!==S;++w)v[w]=e[w];p.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=E}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,m,f,g){const _=u!==null?u.length:0;let d=null;if(_!==0){if(d=c.value,g!==!0||d===null){const p=f+_*4,E=m.matrixWorldInverse;o.getNormalMatrix(E),(d===null||d.length<p)&&(d=new Float32Array(p));for(let S=0,v=f;S!==_;++S,v+=4)a.copy(u[S]).applyMatrix4(E,o),a.normal.toArray(d,v),d[v+3]=a.constant}c.value=d,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,d}}function ng(n){let t=new WeakMap;function e(a,o){return o===Yo?a.mapping=Cr:o===$o&&(a.mapping=Pr),a}function i(a){if(a&&a.isTexture){const o=a.mapping;if(o===Yo||o===$o)if(t.has(a)){const c=t.get(a).texture;return e(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const l=new dp(c.height);return l.fromEquirectangularTexture(n,a),t.set(a,l),a.addEventListener("dispose",r),e(l.texture,a.mapping)}else return null}}return a}function r(a){const o=a.target;o.removeEventListener("dispose",r);const c=t.get(o);c!==void 0&&(t.delete(o),c.dispose())}function s(){t=new WeakMap}return{get:i,dispose:s}}class rl extends Eu{constructor(t=-1,e=1,i=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2;let s=i-t,a=i+t,o=r+e,c=r-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=l*this.view.offsetX,a=s+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const vr=4,ah=[.125,.215,.35,.446,.526,.582],zi=20,Eo=new rl,oh=new Ot;let To=null,wo=0,Ao=0,Ro=!1;const Fi=(1+Math.sqrt(5))/2,pr=1/Fi,ch=[new z(-Fi,pr,0),new z(Fi,pr,0),new z(-pr,0,Fi),new z(pr,0,Fi),new z(0,Fi,-pr),new z(0,Fi,pr),new z(-1,1,-1),new z(1,1,-1),new z(-1,1,1),new z(1,1,1)];class lh{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,r=100){To=this._renderer.getRenderTarget(),wo=this._renderer.getActiveCubeFace(),Ao=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(t,i,r,s),e>0&&this._blur(s,0,0,e),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=uh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(To,wo,Ao),this._renderer.xr.enabled=Ro,t.scissorTest=!1,ra(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Cr||t.mapping===Pr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),To=this._renderer.getRenderTarget(),wo=this._renderer.getActiveCubeFace(),Ao=this._renderer.getActiveMipmapLevel(),Ro=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:In,minFilter:In,generateMipmaps:!1,type:Cs,format:En,colorSpace:Fr,depthBuffer:!1},r=hh(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=hh(t,e,i);const{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ig(s)),this._blurMaterial=rg(s,t,e)}return r}_compileMaterial(t){const e=new ge(this._lodPlanes[0],t);this._renderer.compile(e,Eo)}_sceneToCubeUV(t,e,i,r){const o=new Mn(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,m=h.toneMapping;h.getClearColor(oh),h.toneMapping=vi,h.autoClear=!1;const f=new Ai({name:"PMREM.Background",side:$e,depthWrite:!1,depthTest:!1}),g=new ge(new An,f);let _=!1;const d=t.background;d?d.isColor&&(f.color.copy(d),t.background=null,_=!0):(f.color.copy(oh),_=!0);for(let p=0;p<6;p++){const E=p%3;E===0?(o.up.set(0,c[p],0),o.lookAt(l[p],0,0)):E===1?(o.up.set(0,0,c[p]),o.lookAt(0,l[p],0)):(o.up.set(0,c[p],0),o.lookAt(0,0,l[p]));const S=this._cubeSize;ra(r,E*S,p>2?S:0,S,S),h.setRenderTarget(r),_&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=m,h.autoClear=u,t.background=d}_textureToCubeUV(t,e){const i=this._renderer,r=t.mapping===Cr||t.mapping===Pr;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=fh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=uh());const s=r?this._cubemapMaterial:this._equirectMaterial,a=new ge(this._lodPlanes[0],s),o=s.uniforms;o.envMap.value=t;const c=this._cubeSize;ra(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(a,Eo)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const r=this._lodPlanes.length;for(let s=1;s<r;s++){const a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=ch[(r-s-1)%ch.length];this._blur(t,s-1,s,a,o)}e.autoClear=i}_blur(t,e,i,r,s){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,r,"latitudinal",s),this._halfBlur(a,t,i,i,r,"longitudinal",s)}_halfBlur(t,e,i,r,s,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new ge(this._lodPlanes[r],l),m=l.uniforms,f=this._sizeLods[i]-1,g=isFinite(s)?Math.PI/(2*f):2*Math.PI/(2*zi-1),_=s/g,d=isFinite(s)?1+Math.floor(h*_):zi;d>zi&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${zi}`);const p=[];let E=0;for(let R=0;R<zi;++R){const C=R/_,M=Math.exp(-C*C/2);p.push(M),R===0?E+=M:R<d&&(E+=2*M)}for(let R=0;R<p.length;R++)p[R]=p[R]/E;m.envMap.value=t.texture,m.samples.value=d,m.weights.value=p,m.latitudinal.value=a==="latitudinal",o&&(m.poleAxis.value=o);const{_lodMax:S}=this;m.dTheta.value=g,m.mipInt.value=S-i;const v=this._sizeLods[r],w=3*v*(r>S-vr?r-S+vr:0),T=4*(this._cubeSize-v);ra(e,w,T,3*v,2*v),c.setRenderTarget(e),c.render(u,Eo)}}function ig(n){const t=[],e=[],i=[];let r=n;const s=n-vr+1+ah.length;for(let a=0;a<s;a++){const o=Math.pow(2,r);e.push(o);let c=1/o;a>n-vr?c=ah[a-n+vr-1]:a===0&&(c=0),i.push(c);const l=1/(o-2),h=-l,u=1+l,m=[h,h,u,h,u,u,h,h,u,u,h,u],f=6,g=6,_=3,d=2,p=1,E=new Float32Array(_*g*f),S=new Float32Array(d*g*f),v=new Float32Array(p*g*f);for(let T=0;T<f;T++){const R=T%3*2/3-1,C=T>2?0:-1,M=[R,C,0,R+2/3,C,0,R+2/3,C+1,0,R,C,0,R+2/3,C+1,0,R,C+1,0];E.set(M,_*g*T),S.set(m,d*g*T);const x=[T,T,T,T,T,T];v.set(x,p*g*T)}const w=new Le;w.setAttribute("position",new un(E,_)),w.setAttribute("uv",new un(S,d)),w.setAttribute("faceIndex",new un(v,p)),t.push(w),r>vr&&r--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function hh(n,t,e){const i=new qi(n,t,e);return i.texture.mapping=Wa,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ra(n,t,e,i,r){n.viewport.set(t,e,i,r),n.scissor.set(t,e,i,r)}function rg(n,t,e){const i=new Float32Array(zi),r=new z(0,1,0);return new bi({name:"SphericalGaussianBlur",defines:{n:zi,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:r}},vertexShader:sl(),fragmentShader:`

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
		`,blending:xi,depthTest:!1,depthWrite:!1})}function uh(){return new bi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:sl(),fragmentShader:`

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
		`,blending:xi,depthTest:!1,depthWrite:!1})}function fh(){return new bi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:sl(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:xi,depthTest:!1,depthWrite:!1})}function sl(){return`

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
	`}function sg(n){let t=new WeakMap,e=null;function i(o){if(o&&o.isTexture){const c=o.mapping,l=c===Yo||c===$o,h=c===Cr||c===Pr;if(l||h){let u=t.get(o);const m=u!==void 0?u.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==m)return e===null&&(e=new lh(n)),u=l?e.fromEquirectangular(o,u):e.fromCubemap(o,u),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),u.texture;if(u!==void 0)return u.texture;{const f=o.image;return l&&f&&f.height>0||h&&f&&r(f)?(e===null&&(e=new lh(n)),u=l?e.fromEquirectangular(o):e.fromCubemap(o),u.texture.pmremVersion=o.pmremVersion,t.set(o,u),o.addEventListener("dispose",s),u.texture):null}}}return o}function r(o){let c=0;const l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function s(o){const c=o.target;c.removeEventListener("dispose",s);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:a}}function ag(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let r;switch(i){case"WEBGL_depth_texture":r=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=n.getExtension(i)}return t[i]=r,r}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const r=e(i);return r===null&&is("THREE.WebGLRenderer: "+i+" extension not supported."),r}}}function og(n,t,e,i){const r={},s=new WeakMap;function a(u){const m=u.target;m.index!==null&&t.remove(m.index);for(const g in m.attributes)t.remove(m.attributes[g]);for(const g in m.morphAttributes){const _=m.morphAttributes[g];for(let d=0,p=_.length;d<p;d++)t.remove(_[d])}m.removeEventListener("dispose",a),delete r[m.id];const f=s.get(m);f&&(t.remove(f),s.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function o(u,m){return r[m.id]===!0||(m.addEventListener("dispose",a),r[m.id]=!0,e.memory.geometries++),m}function c(u){const m=u.attributes;for(const g in m)t.update(m[g],n.ARRAY_BUFFER);const f=u.morphAttributes;for(const g in f){const _=f[g];for(let d=0,p=_.length;d<p;d++)t.update(_[d],n.ARRAY_BUFFER)}}function l(u){const m=[],f=u.index,g=u.attributes.position;let _=0;if(f!==null){const E=f.array;_=f.version;for(let S=0,v=E.length;S<v;S+=3){const w=E[S+0],T=E[S+1],R=E[S+2];m.push(w,T,T,R,R,w)}}else if(g!==void 0){const E=g.array;_=g.version;for(let S=0,v=E.length/3-1;S<v;S+=3){const w=S+0,T=S+1,R=S+2;m.push(w,T,T,R,R,w)}}else return;const d=new(xu(m)?Su:nl)(m,1);d.version=_;const p=s.get(u);p&&t.remove(p),s.set(u,d)}function h(u){const m=s.get(u);if(m){const f=u.index;f!==null&&m.version<f.version&&l(u)}else l(u);return s.get(u)}return{get:o,update:c,getWireframeAttribute:h}}function cg(n,t,e){let i;function r(m){i=m}let s,a;function o(m){s=m.type,a=m.bytesPerElement}function c(m,f){n.drawElements(i,f,s,m*a),e.update(f,i,1)}function l(m,f,g){g!==0&&(n.drawElementsInstanced(i,f,s,m*a,g),e.update(f,i,g))}function h(m,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,s,m,0,g);let d=0;for(let p=0;p<g;p++)d+=f[p];e.update(d,i,1)}function u(m,f,g,_){if(g===0)return;const d=t.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<m.length;p++)l(m[p]/a,f[p],_[p]);else{d.multiDrawElementsInstancedWEBGL(i,f,0,s,m,0,_,0,g);let p=0;for(let E=0;E<g;E++)p+=f[E]*_[E];e.update(p,i,1)}}this.setMode=r,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function lg(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(e.calls++,a){case n.TRIANGLES:e.triangles+=o*(s/3);break;case n.LINES:e.lines+=o*(s/2);break;case n.LINE_STRIP:e.lines+=o*(s-1);break;case n.LINE_LOOP:e.lines+=o*s;break;case n.POINTS:e.points+=o*s;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function r(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:r,update:i}}function hg(n,t,e){const i=new WeakMap,r=new Me;function s(a,o,c){const l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0;let m=i.get(o);if(m===void 0||m.count!==u){let x=function(){C.dispose(),i.delete(o),o.removeEventListener("dispose",x)};var f=x;m!==void 0&&m.texture.dispose();const g=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,d=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],E=o.morphAttributes.normal||[],S=o.morphAttributes.color||[];let v=0;g===!0&&(v=1),_===!0&&(v=2),d===!0&&(v=3);let w=o.attributes.position.count*v,T=1;w>t.maxTextureSize&&(T=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);const R=new Float32Array(w*T*4*u),C=new Mu(R,w,T,u);C.type=Un,C.needsUpdate=!0;const M=v*4;for(let P=0;P<u;P++){const O=p[P],B=E[P],q=S[P],Y=w*T*4*P;for(let k=0;k<O.count;k++){const K=k*M;g===!0&&(r.fromBufferAttribute(O,k),R[Y+K+0]=r.x,R[Y+K+1]=r.y,R[Y+K+2]=r.z,R[Y+K+3]=0),_===!0&&(r.fromBufferAttribute(B,k),R[Y+K+4]=r.x,R[Y+K+5]=r.y,R[Y+K+6]=r.z,R[Y+K+7]=0),d===!0&&(r.fromBufferAttribute(q,k),R[Y+K+8]=r.x,R[Y+K+9]=r.y,R[Y+K+10]=r.z,R[Y+K+11]=q.itemSize===4?r.w:1)}}m={count:u,texture:C,size:new kt(w,T)},i.set(o,m),o.addEventListener("dispose",x)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",a.morphTexture,e);else{let g=0;for(let d=0;d<l.length;d++)g+=l[d];const _=o.morphTargetsRelative?1:1-g;c.getUniforms().setValue(n,"morphTargetBaseInfluence",_),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",m.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",m.size)}return{update:s}}function ug(n,t,e,i){let r=new WeakMap;function s(c){const l=i.render.frame,h=c.geometry,u=t.get(c,h);if(r.get(u)!==l&&(t.update(u),r.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),r.get(c)!==l&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,l))),c.isSkinnedMesh){const m=c.skeleton;r.get(m)!==l&&(m.update(),r.set(m,l))}return u}function a(){r=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:s,dispose:a}}class Au extends Xe{constructor(t,e,i,r,s,a,o,c,l,h=Er){if(h!==Er&&h!==Dr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&h===Er&&(i=Xi),i===void 0&&h===Dr&&(i=Lr),super(null,r,s,a,o,c,h,i,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:rn,this.minFilter=c!==void 0?c:rn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const Ru=new Xe,dh=new Au(1,1),Cu=new Mu,Pu=new Kd,Lu=new Tu,ph=[],mh=[],gh=new Float32Array(16),_h=new Float32Array(9),xh=new Float32Array(4);function kr(n,t,e){const i=n[0];if(i<=0||i>0)return n;const r=t*e;let s=ph[r];if(s===void 0&&(s=new Float32Array(r),ph[r]=s),t!==0){i.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,n[a].toArray(s,o)}return s}function Ce(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Pe(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function ja(n,t){let e=mh[t];e===void 0&&(e=new Int32Array(t),mh[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function fg(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function dg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;n.uniform2fv(this.addr,t),Pe(e,t)}}function pg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ce(e,t))return;n.uniform3fv(this.addr,t),Pe(e,t)}}function mg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;n.uniform4fv(this.addr,t),Pe(e,t)}}function gg(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ce(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Pe(e,t)}else{if(Ce(e,i))return;xh.set(i),n.uniformMatrix2fv(this.addr,!1,xh),Pe(e,i)}}function _g(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ce(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Pe(e,t)}else{if(Ce(e,i))return;_h.set(i),n.uniformMatrix3fv(this.addr,!1,_h),Pe(e,i)}}function xg(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ce(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Pe(e,t)}else{if(Ce(e,i))return;gh.set(i),n.uniformMatrix4fv(this.addr,!1,gh),Pe(e,i)}}function vg(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Mg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;n.uniform2iv(this.addr,t),Pe(e,t)}}function yg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;n.uniform3iv(this.addr,t),Pe(e,t)}}function Sg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;n.uniform4iv(this.addr,t),Pe(e,t)}}function bg(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function Eg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ce(e,t))return;n.uniform2uiv(this.addr,t),Pe(e,t)}}function Tg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ce(e,t))return;n.uniform3uiv(this.addr,t),Pe(e,t)}}function wg(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ce(e,t))return;n.uniform4uiv(this.addr,t),Pe(e,t)}}function Ag(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?(dh.compareFunction=_u,s=dh):s=Ru,e.setTexture2D(t||s,r)}function Rg(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture3D(t||Pu,r)}function Cg(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTextureCube(t||Lu,r)}function Pg(n,t,e){const i=this.cache,r=e.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),e.setTexture2DArray(t||Cu,r)}function Lg(n){switch(n){case 5126:return fg;case 35664:return dg;case 35665:return pg;case 35666:return mg;case 35674:return gg;case 35675:return _g;case 35676:return xg;case 5124:case 35670:return vg;case 35667:case 35671:return Mg;case 35668:case 35672:return yg;case 35669:case 35673:return Sg;case 5125:return bg;case 36294:return Eg;case 36295:return Tg;case 36296:return wg;case 35678:case 36198:case 36298:case 36306:case 35682:return Ag;case 35679:case 36299:case 36307:return Rg;case 35680:case 36300:case 36308:case 36293:return Cg;case 36289:case 36303:case 36311:case 36292:return Pg}}function Dg(n,t){n.uniform1fv(this.addr,t)}function Ig(n,t){const e=kr(t,this.size,2);n.uniform2fv(this.addr,e)}function Ug(n,t){const e=kr(t,this.size,3);n.uniform3fv(this.addr,e)}function Ng(n,t){const e=kr(t,this.size,4);n.uniform4fv(this.addr,e)}function Fg(n,t){const e=kr(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Og(n,t){const e=kr(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function zg(n,t){const e=kr(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Bg(n,t){n.uniform1iv(this.addr,t)}function kg(n,t){n.uniform2iv(this.addr,t)}function Hg(n,t){n.uniform3iv(this.addr,t)}function Vg(n,t){n.uniform4iv(this.addr,t)}function Gg(n,t){n.uniform1uiv(this.addr,t)}function Wg(n,t){n.uniform2uiv(this.addr,t)}function Xg(n,t){n.uniform3uiv(this.addr,t)}function qg(n,t){n.uniform4uiv(this.addr,t)}function jg(n,t,e){const i=this.cache,r=t.length,s=ja(e,r);Ce(i,s)||(n.uniform1iv(this.addr,s),Pe(i,s));for(let a=0;a!==r;++a)e.setTexture2D(t[a]||Ru,s[a])}function Yg(n,t,e){const i=this.cache,r=t.length,s=ja(e,r);Ce(i,s)||(n.uniform1iv(this.addr,s),Pe(i,s));for(let a=0;a!==r;++a)e.setTexture3D(t[a]||Pu,s[a])}function $g(n,t,e){const i=this.cache,r=t.length,s=ja(e,r);Ce(i,s)||(n.uniform1iv(this.addr,s),Pe(i,s));for(let a=0;a!==r;++a)e.setTextureCube(t[a]||Lu,s[a])}function Zg(n,t,e){const i=this.cache,r=t.length,s=ja(e,r);Ce(i,s)||(n.uniform1iv(this.addr,s),Pe(i,s));for(let a=0;a!==r;++a)e.setTexture2DArray(t[a]||Cu,s[a])}function Kg(n){switch(n){case 5126:return Dg;case 35664:return Ig;case 35665:return Ug;case 35666:return Ng;case 35674:return Fg;case 35675:return Og;case 35676:return zg;case 5124:case 35670:return Bg;case 35667:case 35671:return kg;case 35668:case 35672:return Hg;case 35669:case 35673:return Vg;case 5125:return Gg;case 36294:return Wg;case 36295:return Xg;case 36296:return qg;case 35678:case 36198:case 36298:case 36306:case 35682:return jg;case 35679:case 36299:case 36307:return Yg;case 35680:case 36300:case 36308:case 36293:return $g;case 36289:case 36303:case 36311:case 36292:return Zg}}class Jg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Lg(e.type)}}class Qg{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Kg(e.type)}}class t_{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const r=this.seq;for(let s=0,a=r.length;s!==a;++s){const o=r[s];o.setValue(t,e[o.id],i)}}}const Co=/(\w+)(\])?(\[|\.)?/g;function vh(n,t){n.seq.push(t),n.map[t.id]=t}function e_(n,t,e){const i=n.name,r=i.length;for(Co.lastIndex=0;;){const s=Co.exec(i),a=Co.lastIndex;let o=s[1];const c=s[2]==="]",l=s[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===r){vh(e,l===void 0?new Jg(o,n,t):new Qg(o,n,t));break}else{let u=e.map[o];u===void 0&&(u=new t_(o),vh(e,u)),e=u}}}class ya{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let r=0;r<i;++r){const s=t.getActiveUniform(e,r),a=t.getUniformLocation(e,s.name);e_(s,a,this)}}setValue(t,e,i,r){const s=this.map[e];s!==void 0&&s.setValue(t,i,r)}setOptional(t,e,i){const r=e[i];r!==void 0&&this.setValue(t,i,r)}static upload(t,e,i,r){for(let s=0,a=e.length;s!==a;++s){const o=e[s],c=i[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,r)}}static seqWithValue(t,e){const i=[];for(let r=0,s=t.length;r!==s;++r){const a=t[r];a.id in e&&i.push(a)}return i}}function Mh(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const n_=37297;let i_=0;function r_(n,t){const e=n.split(`
`),i=[],r=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=r;a<s;a++){const o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}const yh=new Ft;function s_(n){Yt._getMatrix(yh,Yt.workingColorSpace,n);const t=`mat3( ${yh.elements.map(e=>e.toFixed(4))} )`;switch(Yt.getTransfer(n)){case Xa:return[t,"LinearTransferOETF"];case ne:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Sh(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),r=n.getShaderInfoLog(t).trim();if(i&&r==="")return"";const s=/ERROR: 0:(\d+)/.exec(r);if(s){const a=parseInt(s[1]);return e.toUpperCase()+`

`+r+`

`+r_(n.getShaderSource(t),a)}else return r}function a_(n,t){const e=s_(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function o_(n,t){let e;switch(t){case ld:e="Linear";break;case hd:e="Reinhard";break;case ud:e="Cineon";break;case au:e="ACESFilmic";break;case dd:e="AgX";break;case pd:e="Neutral";break;case fd:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const sa=new z;function c_(){Yt.getLuminanceCoefficients(sa);const n=sa.x.toFixed(4),t=sa.y.toFixed(4),e=sa.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function l_(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(rs).join(`
`)}function h_(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function u_(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){const s=n.getActiveAttrib(t,r),a=s.name;let o=1;s.type===n.FLOAT_MAT2&&(o=2),s.type===n.FLOAT_MAT3&&(o=3),s.type===n.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:n.getAttribLocation(t,a),locationSize:o}}return e}function rs(n){return n!==""}function bh(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Eh(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const f_=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ec(n){return n.replace(f_,p_)}const d_=new Map;function p_(n,t){let e=Bt[t];if(e===void 0){const i=d_.get(t);if(i!==void 0)e=Bt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return Ec(e)}const m_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Th(n){return n.replace(m_,g_)}function g_(n,t,e,i){let r="";for(let s=parseInt(t);s<parseInt(e);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function wh(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}function __(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===ru?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===su?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Wn&&(t="SHADOWMAP_TYPE_VSM"),t}function x_(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Cr:case Pr:t="ENVMAP_TYPE_CUBE";break;case Wa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function v_(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Pr:t="ENVMAP_MODE_REFRACTION";break}return t}function M_(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Xc:t="ENVMAP_BLENDING_MULTIPLY";break;case od:t="ENVMAP_BLENDING_MIX";break;case cd:t="ENVMAP_BLENDING_ADD";break}return t}function y_(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:i,maxMip:e}}function S_(n,t,e,i){const r=n.getContext(),s=e.defines;let a=e.vertexShader,o=e.fragmentShader;const c=__(e),l=x_(e),h=v_(e),u=M_(e),m=y_(e),f=l_(e),g=h_(s),_=r.createProgram();let d,p,E=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(rs).join(`
`),d.length>0&&(d+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(rs).join(`
`),p.length>0&&(p+=`
`)):(d=[wh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(rs).join(`
`),p=[wh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",m?"#define CUBEUV_TEXEL_WIDTH "+m.texelWidth:"",m?"#define CUBEUV_TEXEL_HEIGHT "+m.texelHeight:"",m?"#define CUBEUV_MAX_MIP "+m.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==vi?"#define TONE_MAPPING":"",e.toneMapping!==vi?Bt.tonemapping_pars_fragment:"",e.toneMapping!==vi?o_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Bt.colorspace_pars_fragment,a_("linearToOutputTexel",e.outputColorSpace),c_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(rs).join(`
`)),a=Ec(a),a=bh(a,e),a=Eh(a,e),o=Ec(o),o=bh(o,e),o=Eh(o,e),a=Th(a),o=Th(o),e.isRawShaderMaterial!==!0&&(E=`#version 300 es
`,d=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,p=["#define varying in",e.glslVersion===zl?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===zl?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const S=E+d+a,v=E+p+o,w=Mh(r,r.VERTEX_SHADER,S),T=Mh(r,r.FRAGMENT_SHADER,v);r.attachShader(_,w),r.attachShader(_,T),e.index0AttributeName!==void 0?r.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&r.bindAttribLocation(_,0,"position"),r.linkProgram(_);function R(P){if(n.debug.checkShaderErrors){const O=r.getProgramInfoLog(_).trim(),B=r.getShaderInfoLog(w).trim(),q=r.getShaderInfoLog(T).trim();let Y=!0,k=!0;if(r.getProgramParameter(_,r.LINK_STATUS)===!1)if(Y=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,_,w,T);else{const K=Sh(r,w,"vertex"),X=Sh(r,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(_,r.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+O+`
`+K+`
`+X)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):(B===""||q==="")&&(k=!1);k&&(P.diagnostics={runnable:Y,programLog:O,vertexShader:{log:B,prefix:d},fragmentShader:{log:q,prefix:p}})}r.deleteShader(w),r.deleteShader(T),C=new ya(r,_),M=u_(r,_)}let C;this.getUniforms=function(){return C===void 0&&R(this),C};let M;this.getAttributes=function(){return M===void 0&&R(this),M};let x=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=r.getProgramParameter(_,n_)),x},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=i_++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=w,this.fragmentShader=T,this}let b_=0;class E_{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,r=this._getShaderStage(e),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new T_(t),e.set(t,i)),i}}class T_{constructor(t){this.id=b_++,this.code=t,this.usedTimes=0}}function w_(n,t,e,i,r,s,a){const o=new el,c=new E_,l=new Set,h=[],u=r.logarithmicDepthBuffer,m=r.vertexTextures;let f=r.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(M){return l.add(M),M===0?"uv":`uv${M}`}function d(M,x,P,O,B){const q=O.fog,Y=B.geometry,k=M.isMeshStandardMaterial?O.environment:null,K=(M.isMeshStandardMaterial?e:t).get(M.envMap||k),X=K&&K.mapping===Wa?K.image.height:null,rt=g[M.type];M.precision!==null&&(f=r.getMaxPrecision(M.precision),f!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",f,"instead."));const ft=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,vt=ft!==void 0?ft.length:0;let Lt=0;Y.morphAttributes.position!==void 0&&(Lt=1),Y.morphAttributes.normal!==void 0&&(Lt=2),Y.morphAttributes.color!==void 0&&(Lt=3);let se,Z,it,Mt;if(rt){const te=Pn[rt];se=te.vertexShader,Z=te.fragmentShader}else se=M.vertexShader,Z=M.fragmentShader,c.update(M),it=c.getVertexShaderID(M),Mt=c.getFragmentShaderID(M);const ot=n.getRenderTarget(),At=n.state.buffers.depth.getReversed(),Dt=B.isInstancedMesh===!0,Vt=B.isBatchedMesh===!0,xe=!!M.map,qt=!!M.matcap,be=!!K,F=!!M.aoMap,sn=!!M.lightMap,Gt=!!M.bumpMap,Wt=!!M.normalMap,Et=!!M.displacementMap,he=!!M.emissiveMap,bt=!!M.metalnessMap,A=!!M.roughnessMap,y=M.anisotropy>0,V=M.clearcoat>0,J=M.dispersion>0,tt=M.iridescence>0,$=M.sheen>0,yt=M.transmission>0,ct=y&&!!M.anisotropyMap,dt=V&&!!M.clearcoatMap,jt=V&&!!M.clearcoatNormalMap,et=V&&!!M.clearcoatRoughnessMap,pt=tt&&!!M.iridescenceMap,wt=tt&&!!M.iridescenceThicknessMap,Rt=$&&!!M.sheenColorMap,mt=$&&!!M.sheenRoughnessMap,Xt=!!M.specularMap,zt=!!M.specularColorMap,ae=!!M.specularIntensityMap,I=yt&&!!M.transmissionMap,at=yt&&!!M.thicknessMap,j=!!M.gradientMap,Q=!!M.alphaMap,ut=M.alphaTest>0,lt=!!M.alphaHash,Ut=!!M.extensions;let ve=vi;M.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&(ve=n.toneMapping);const Fe={shaderID:rt,shaderType:M.type,shaderName:M.name,vertexShader:se,fragmentShader:Z,defines:M.defines,customVertexShaderID:it,customFragmentShaderID:Mt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:f,batching:Vt,batchingColor:Vt&&B._colorsTexture!==null,instancing:Dt,instancingColor:Dt&&B.instanceColor!==null,instancingMorph:Dt&&B.morphTexture!==null,supportsVertexTextures:m,outputColorSpace:ot===null?n.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:Fr,alphaToCoverage:!!M.alphaToCoverage,map:xe,matcap:qt,envMap:be,envMapMode:be&&K.mapping,envMapCubeUVHeight:X,aoMap:F,lightMap:sn,bumpMap:Gt,normalMap:Wt,displacementMap:m&&Et,emissiveMap:he,normalMapObjectSpace:Wt&&M.normalMapType===xd,normalMapTangentSpace:Wt&&M.normalMapType===Qc,metalnessMap:bt,roughnessMap:A,anisotropy:y,anisotropyMap:ct,clearcoat:V,clearcoatMap:dt,clearcoatNormalMap:jt,clearcoatRoughnessMap:et,dispersion:J,iridescence:tt,iridescenceMap:pt,iridescenceThicknessMap:wt,sheen:$,sheenColorMap:Rt,sheenRoughnessMap:mt,specularMap:Xt,specularColorMap:zt,specularIntensityMap:ae,transmission:yt,transmissionMap:I,thicknessMap:at,gradientMap:j,opaque:M.transparent===!1&&M.blending===br&&M.alphaToCoverage===!1,alphaMap:Q,alphaTest:ut,alphaHash:lt,combine:M.combine,mapUv:xe&&_(M.map.channel),aoMapUv:F&&_(M.aoMap.channel),lightMapUv:sn&&_(M.lightMap.channel),bumpMapUv:Gt&&_(M.bumpMap.channel),normalMapUv:Wt&&_(M.normalMap.channel),displacementMapUv:Et&&_(M.displacementMap.channel),emissiveMapUv:he&&_(M.emissiveMap.channel),metalnessMapUv:bt&&_(M.metalnessMap.channel),roughnessMapUv:A&&_(M.roughnessMap.channel),anisotropyMapUv:ct&&_(M.anisotropyMap.channel),clearcoatMapUv:dt&&_(M.clearcoatMap.channel),clearcoatNormalMapUv:jt&&_(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&_(M.clearcoatRoughnessMap.channel),iridescenceMapUv:pt&&_(M.iridescenceMap.channel),iridescenceThicknessMapUv:wt&&_(M.iridescenceThicknessMap.channel),sheenColorMapUv:Rt&&_(M.sheenColorMap.channel),sheenRoughnessMapUv:mt&&_(M.sheenRoughnessMap.channel),specularMapUv:Xt&&_(M.specularMap.channel),specularColorMapUv:zt&&_(M.specularColorMap.channel),specularIntensityMapUv:ae&&_(M.specularIntensityMap.channel),transmissionMapUv:I&&_(M.transmissionMap.channel),thicknessMapUv:at&&_(M.thicknessMap.channel),alphaMapUv:Q&&_(M.alphaMap.channel),vertexTangents:!!Y.attributes.tangent&&(Wt||y),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!Y.attributes.uv&&(xe||Q),fog:!!q,useFog:M.fog===!0,fogExp2:!!q&&q.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:At,skinning:B.isSkinnedMesh===!0,morphTargets:Y.morphAttributes.position!==void 0,morphNormals:Y.morphAttributes.normal!==void 0,morphColors:Y.morphAttributes.color!==void 0,morphTargetsCount:vt,morphTextureStride:Lt,numDirLights:x.directional.length,numPointLights:x.point.length,numSpotLights:x.spot.length,numSpotLightMaps:x.spotLightMap.length,numRectAreaLights:x.rectArea.length,numHemiLights:x.hemi.length,numDirLightShadows:x.directionalShadowMap.length,numPointLightShadows:x.pointShadowMap.length,numSpotLightShadows:x.spotShadowMap.length,numSpotLightShadowsWithMaps:x.numSpotLightShadowsWithMaps,numLightProbes:x.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:M.dithering,shadowMapEnabled:n.shadowMap.enabled&&P.length>0,shadowMapType:n.shadowMap.type,toneMapping:ve,decodeVideoTexture:xe&&M.map.isVideoTexture===!0&&Yt.getTransfer(M.map.colorSpace)===ne,decodeVideoTextureEmissive:he&&M.emissiveMap.isVideoTexture===!0&&Yt.getTransfer(M.emissiveMap.colorSpace)===ne,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===qn,flipSided:M.side===$e,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionClipCullDistance:Ut&&M.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ut&&M.extensions.multiDraw===!0||Vt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()};return Fe.vertexUv1s=l.has(1),Fe.vertexUv2s=l.has(2),Fe.vertexUv3s=l.has(3),l.clear(),Fe}function p(M){const x=[];if(M.shaderID?x.push(M.shaderID):(x.push(M.customVertexShaderID),x.push(M.customFragmentShaderID)),M.defines!==void 0)for(const P in M.defines)x.push(P),x.push(M.defines[P]);return M.isRawShaderMaterial===!1&&(E(x,M),S(x,M),x.push(n.outputColorSpace)),x.push(M.customProgramCacheKey),x.join()}function E(M,x){M.push(x.precision),M.push(x.outputColorSpace),M.push(x.envMapMode),M.push(x.envMapCubeUVHeight),M.push(x.mapUv),M.push(x.alphaMapUv),M.push(x.lightMapUv),M.push(x.aoMapUv),M.push(x.bumpMapUv),M.push(x.normalMapUv),M.push(x.displacementMapUv),M.push(x.emissiveMapUv),M.push(x.metalnessMapUv),M.push(x.roughnessMapUv),M.push(x.anisotropyMapUv),M.push(x.clearcoatMapUv),M.push(x.clearcoatNormalMapUv),M.push(x.clearcoatRoughnessMapUv),M.push(x.iridescenceMapUv),M.push(x.iridescenceThicknessMapUv),M.push(x.sheenColorMapUv),M.push(x.sheenRoughnessMapUv),M.push(x.specularMapUv),M.push(x.specularColorMapUv),M.push(x.specularIntensityMapUv),M.push(x.transmissionMapUv),M.push(x.thicknessMapUv),M.push(x.combine),M.push(x.fogExp2),M.push(x.sizeAttenuation),M.push(x.morphTargetsCount),M.push(x.morphAttributeCount),M.push(x.numDirLights),M.push(x.numPointLights),M.push(x.numSpotLights),M.push(x.numSpotLightMaps),M.push(x.numHemiLights),M.push(x.numRectAreaLights),M.push(x.numDirLightShadows),M.push(x.numPointLightShadows),M.push(x.numSpotLightShadows),M.push(x.numSpotLightShadowsWithMaps),M.push(x.numLightProbes),M.push(x.shadowMapType),M.push(x.toneMapping),M.push(x.numClippingPlanes),M.push(x.numClipIntersection),M.push(x.depthPacking)}function S(M,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),M.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reverseDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),M.push(o.mask)}function v(M){const x=g[M.type];let P;if(x){const O=Pn[x];P=lp.clone(O.uniforms)}else P=M.uniforms;return P}function w(M,x){let P;for(let O=0,B=h.length;O<B;O++){const q=h[O];if(q.cacheKey===x){P=q,++P.usedTimes;break}}return P===void 0&&(P=new S_(n,x,M,s),h.push(P)),P}function T(M){if(--M.usedTimes===0){const x=h.indexOf(M);h[x]=h[h.length-1],h.pop(),M.destroy()}}function R(M){c.remove(M)}function C(){c.dispose()}return{getParameters:d,getProgramCacheKey:p,getUniforms:v,acquireProgram:w,releaseProgram:T,releaseShaderCache:R,programs:h,dispose:C}}function A_(){let n=new WeakMap;function t(a){return n.has(a)}function e(a){let o=n.get(a);return o===void 0&&(o={},n.set(a,o)),o}function i(a){n.delete(a)}function r(a,o,c){n.get(a)[o]=c}function s(){n=new WeakMap}return{has:t,get:e,remove:i,update:r,dispose:s}}function R_(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Ah(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Rh(){const n=[];let t=0;const e=[],i=[],r=[];function s(){t=0,e.length=0,i.length=0,r.length=0}function a(u,m,f,g,_,d){let p=n[t];return p===void 0?(p={id:u.id,object:u,geometry:m,material:f,groupOrder:g,renderOrder:u.renderOrder,z:_,group:d},n[t]=p):(p.id=u.id,p.object=u,p.geometry=m,p.material=f,p.groupOrder=g,p.renderOrder=u.renderOrder,p.z=_,p.group=d),t++,p}function o(u,m,f,g,_,d){const p=a(u,m,f,g,_,d);f.transmission>0?i.push(p):f.transparent===!0?r.push(p):e.push(p)}function c(u,m,f,g,_,d){const p=a(u,m,f,g,_,d);f.transmission>0?i.unshift(p):f.transparent===!0?r.unshift(p):e.unshift(p)}function l(u,m){e.length>1&&e.sort(u||R_),i.length>1&&i.sort(m||Ah),r.length>1&&r.sort(m||Ah)}function h(){for(let u=t,m=n.length;u<m;u++){const f=n[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:i,transparent:r,init:s,push:o,unshift:c,finish:h,sort:l}}function C_(){let n=new WeakMap;function t(i,r){const s=n.get(i);let a;return s===void 0?(a=new Rh,n.set(i,[a])):r>=s.length?(a=new Rh,s.push(a)):a=s[r],a}function e(){n=new WeakMap}return{get:t,dispose:e}}function P_(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new z,color:new Ot};break;case"SpotLight":e={position:new z,direction:new z,color:new Ot,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new z,color:new Ot,distance:0,decay:0};break;case"HemisphereLight":e={direction:new z,skyColor:new Ot,groundColor:new Ot};break;case"RectAreaLight":e={color:new Ot,position:new z,halfWidth:new z,halfHeight:new z};break}return n[t.id]=e,e}}}function L_(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let D_=0;function I_(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function U_(n){const t=new P_,e=L_(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new z);const r=new z,s=new ie,a=new ie;function o(l){let h=0,u=0,m=0;for(let M=0;M<9;M++)i.probe[M].set(0,0,0);let f=0,g=0,_=0,d=0,p=0,E=0,S=0,v=0,w=0,T=0,R=0;l.sort(I_);for(let M=0,x=l.length;M<x;M++){const P=l[M],O=P.color,B=P.intensity,q=P.distance,Y=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)h+=O.r*B,u+=O.g*B,m+=O.b*B;else if(P.isLightProbe){for(let k=0;k<9;k++)i.probe[k].addScaledVector(P.sh.coefficients[k],B);R++}else if(P.isDirectionalLight){const k=t.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),P.castShadow){const K=P.shadow,X=e.get(P);X.shadowIntensity=K.intensity,X.shadowBias=K.bias,X.shadowNormalBias=K.normalBias,X.shadowRadius=K.radius,X.shadowMapSize=K.mapSize,i.directionalShadow[f]=X,i.directionalShadowMap[f]=Y,i.directionalShadowMatrix[f]=P.shadow.matrix,E++}i.directional[f]=k,f++}else if(P.isSpotLight){const k=t.get(P);k.position.setFromMatrixPosition(P.matrixWorld),k.color.copy(O).multiplyScalar(B),k.distance=q,k.coneCos=Math.cos(P.angle),k.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),k.decay=P.decay,i.spot[_]=k;const K=P.shadow;if(P.map&&(i.spotLightMap[w]=P.map,w++,K.updateMatrices(P),P.castShadow&&T++),i.spotLightMatrix[_]=K.matrix,P.castShadow){const X=e.get(P);X.shadowIntensity=K.intensity,X.shadowBias=K.bias,X.shadowNormalBias=K.normalBias,X.shadowRadius=K.radius,X.shadowMapSize=K.mapSize,i.spotShadow[_]=X,i.spotShadowMap[_]=Y,v++}_++}else if(P.isRectAreaLight){const k=t.get(P);k.color.copy(O).multiplyScalar(B),k.halfWidth.set(P.width*.5,0,0),k.halfHeight.set(0,P.height*.5,0),i.rectArea[d]=k,d++}else if(P.isPointLight){const k=t.get(P);if(k.color.copy(P.color).multiplyScalar(P.intensity),k.distance=P.distance,k.decay=P.decay,P.castShadow){const K=P.shadow,X=e.get(P);X.shadowIntensity=K.intensity,X.shadowBias=K.bias,X.shadowNormalBias=K.normalBias,X.shadowRadius=K.radius,X.shadowMapSize=K.mapSize,X.shadowCameraNear=K.camera.near,X.shadowCameraFar=K.camera.far,i.pointShadow[g]=X,i.pointShadowMap[g]=Y,i.pointShadowMatrix[g]=P.shadow.matrix,S++}i.point[g]=k,g++}else if(P.isHemisphereLight){const k=t.get(P);k.skyColor.copy(P.color).multiplyScalar(B),k.groundColor.copy(P.groundColor).multiplyScalar(B),i.hemi[p]=k,p++}}d>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=st.LTC_FLOAT_1,i.rectAreaLTC2=st.LTC_FLOAT_2):(i.rectAreaLTC1=st.LTC_HALF_1,i.rectAreaLTC2=st.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=m;const C=i.hash;(C.directionalLength!==f||C.pointLength!==g||C.spotLength!==_||C.rectAreaLength!==d||C.hemiLength!==p||C.numDirectionalShadows!==E||C.numPointShadows!==S||C.numSpotShadows!==v||C.numSpotMaps!==w||C.numLightProbes!==R)&&(i.directional.length=f,i.spot.length=_,i.rectArea.length=d,i.point.length=g,i.hemi.length=p,i.directionalShadow.length=E,i.directionalShadowMap.length=E,i.pointShadow.length=S,i.pointShadowMap.length=S,i.spotShadow.length=v,i.spotShadowMap.length=v,i.directionalShadowMatrix.length=E,i.pointShadowMatrix.length=S,i.spotLightMatrix.length=v+w-T,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=R,C.directionalLength=f,C.pointLength=g,C.spotLength=_,C.rectAreaLength=d,C.hemiLength=p,C.numDirectionalShadows=E,C.numPointShadows=S,C.numSpotShadows=v,C.numSpotMaps=w,C.numLightProbes=R,i.version=D_++)}function c(l,h){let u=0,m=0,f=0,g=0,_=0;const d=h.matrixWorldInverse;for(let p=0,E=l.length;p<E;p++){const S=l[p];if(S.isDirectionalLight){const v=i.directional[u];v.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),v.direction.sub(r),v.direction.transformDirection(d),u++}else if(S.isSpotLight){const v=i.spot[f];v.position.setFromMatrixPosition(S.matrixWorld),v.position.applyMatrix4(d),v.direction.setFromMatrixPosition(S.matrixWorld),r.setFromMatrixPosition(S.target.matrixWorld),v.direction.sub(r),v.direction.transformDirection(d),f++}else if(S.isRectAreaLight){const v=i.rectArea[g];v.position.setFromMatrixPosition(S.matrixWorld),v.position.applyMatrix4(d),a.identity(),s.copy(S.matrixWorld),s.premultiply(d),a.extractRotation(s),v.halfWidth.set(S.width*.5,0,0),v.halfHeight.set(0,S.height*.5,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),g++}else if(S.isPointLight){const v=i.point[m];v.position.setFromMatrixPosition(S.matrixWorld),v.position.applyMatrix4(d),m++}else if(S.isHemisphereLight){const v=i.hemi[_];v.direction.setFromMatrixPosition(S.matrixWorld),v.direction.transformDirection(d),_++}}}return{setup:o,setupView:c,state:i}}function Ch(n){const t=new U_(n),e=[],i=[];function r(h){l.camera=h,e.length=0,i.length=0}function s(h){e.push(h)}function a(h){i.push(h)}function o(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:r,state:l,setupLights:o,setupLightsView:c,pushLight:s,pushShadow:a}}function N_(n){let t=new WeakMap;function e(r,s=0){const a=t.get(r);let o;return a===void 0?(o=new Ch(n),t.set(r,[o])):s>=a.length?(o=new Ch(n),a.push(o)):o=a[s],o}function i(){t=new WeakMap}return{get:e,dispose:i}}class F_ extends wi{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=gd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class O_ extends wi{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const z_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,B_=`uniform sampler2D shadow_pass;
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
}`;function k_(n,t,e){let i=new il;const r=new kt,s=new kt,a=new Me,o=new F_({depthPacking:_d}),c=new O_,l={},h=e.maxTextureSize,u={[Si]:$e,[$e]:Si,[qn]:qn},m=new bi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new kt},radius:{value:4}},vertexShader:z_,fragmentShader:B_}),f=m.clone();f.defines.HORIZONTAL_PASS=1;const g=new Le;g.setAttribute("position",new un(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new ge(g,m),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ru;let p=this.type;this.render=function(T,R,C){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||T.length===0)return;const M=n.getRenderTarget(),x=n.getActiveCubeFace(),P=n.getActiveMipmapLevel(),O=n.state;O.setBlending(xi),O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);const B=p!==Wn&&this.type===Wn,q=p===Wn&&this.type!==Wn;for(let Y=0,k=T.length;Y<k;Y++){const K=T[Y],X=K.shadow;if(X===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(X.autoUpdate===!1&&X.needsUpdate===!1)continue;r.copy(X.mapSize);const rt=X.getFrameExtents();if(r.multiply(rt),s.copy(X.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/rt.x),r.x=s.x*rt.x,X.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/rt.y),r.y=s.y*rt.y,X.mapSize.y=s.y)),X.map===null||B===!0||q===!0){const vt=this.type!==Wn?{minFilter:rn,magFilter:rn}:{};X.map!==null&&X.map.dispose(),X.map=new qi(r.x,r.y,vt),X.map.texture.name=K.name+".shadowMap",X.camera.updateProjectionMatrix()}n.setRenderTarget(X.map),n.clear();const ft=X.getViewportCount();for(let vt=0;vt<ft;vt++){const Lt=X.getViewport(vt);a.set(s.x*Lt.x,s.y*Lt.y,s.x*Lt.z,s.y*Lt.w),O.viewport(a),X.updateMatrices(K,vt),i=X.getFrustum(),v(R,C,X.camera,K,this.type)}X.isPointLightShadow!==!0&&this.type===Wn&&E(X,C),X.needsUpdate=!1}p=this.type,d.needsUpdate=!1,n.setRenderTarget(M,x,P)};function E(T,R){const C=t.update(_);m.defines.VSM_SAMPLES!==T.blurSamples&&(m.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,m.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new qi(r.x,r.y)),m.uniforms.shadow_pass.value=T.map.texture,m.uniforms.resolution.value=T.mapSize,m.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(R,null,C,m,_,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(R,null,C,f,_,null)}function S(T,R,C,M){let x=null;const P=C.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(P!==void 0)x=P;else if(x=C.isPointLight===!0?c:o,n.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){const O=x.uuid,B=R.uuid;let q=l[O];q===void 0&&(q={},l[O]=q);let Y=q[B];Y===void 0&&(Y=x.clone(),q[B]=Y,R.addEventListener("dispose",w)),x=Y}if(x.visible=R.visible,x.wireframe=R.wireframe,M===Wn?x.side=R.shadowSide!==null?R.shadowSide:R.side:x.side=R.shadowSide!==null?R.shadowSide:u[R.side],x.alphaMap=R.alphaMap,x.alphaTest=R.alphaTest,x.map=R.map,x.clipShadows=R.clipShadows,x.clippingPlanes=R.clippingPlanes,x.clipIntersection=R.clipIntersection,x.displacementMap=R.displacementMap,x.displacementScale=R.displacementScale,x.displacementBias=R.displacementBias,x.wireframeLinewidth=R.wireframeLinewidth,x.linewidth=R.linewidth,C.isPointLight===!0&&x.isMeshDistanceMaterial===!0){const O=n.properties.get(x);O.light=C}return x}function v(T,R,C,M,x){if(T.visible===!1)return;if(T.layers.test(R.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&x===Wn)&&(!T.frustumCulled||i.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,T.matrixWorld);const B=t.update(T),q=T.material;if(Array.isArray(q)){const Y=B.groups;for(let k=0,K=Y.length;k<K;k++){const X=Y[k],rt=q[X.materialIndex];if(rt&&rt.visible){const ft=S(T,rt,M,x);T.onBeforeShadow(n,T,R,C,B,ft,X),n.renderBufferDirect(C,null,B,ft,T,X),T.onAfterShadow(n,T,R,C,B,ft,X)}}}else if(q.visible){const Y=S(T,q,M,x);T.onBeforeShadow(n,T,R,C,B,Y,null),n.renderBufferDirect(C,null,B,Y,T,null),T.onAfterShadow(n,T,R,C,B,Y,null)}}const O=T.children;for(let B=0,q=O.length;B<q;B++)v(O[B],R,C,M,x)}function w(T){T.target.removeEventListener("dispose",w);for(const C in l){const M=l[C],x=T.target.uuid;x in M&&(M[x].dispose(),delete M[x])}}}const H_={[Ho]:Vo,[Go]:qo,[Wo]:jo,[Rr]:Xo,[Vo]:Ho,[qo]:Go,[jo]:Wo,[Xo]:Rr};function V_(n,t){function e(){let I=!1;const at=new Me;let j=null;const Q=new Me(0,0,0,0);return{setMask:function(ut){j!==ut&&!I&&(n.colorMask(ut,ut,ut,ut),j=ut)},setLocked:function(ut){I=ut},setClear:function(ut,lt,Ut,ve,Fe){Fe===!0&&(ut*=ve,lt*=ve,Ut*=ve),at.set(ut,lt,Ut,ve),Q.equals(at)===!1&&(n.clearColor(ut,lt,Ut,ve),Q.copy(at))},reset:function(){I=!1,j=null,Q.set(-1,0,0,0)}}}function i(){let I=!1,at=!1,j=null,Q=null,ut=null;return{setReversed:function(lt){if(at!==lt){const Ut=t.get("EXT_clip_control");at?Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.ZERO_TO_ONE_EXT):Ut.clipControlEXT(Ut.LOWER_LEFT_EXT,Ut.NEGATIVE_ONE_TO_ONE_EXT);const ve=ut;ut=null,this.setClear(ve)}at=lt},getReversed:function(){return at},setTest:function(lt){lt?ot(n.DEPTH_TEST):At(n.DEPTH_TEST)},setMask:function(lt){j!==lt&&!I&&(n.depthMask(lt),j=lt)},setFunc:function(lt){if(at&&(lt=H_[lt]),Q!==lt){switch(lt){case Ho:n.depthFunc(n.NEVER);break;case Vo:n.depthFunc(n.ALWAYS);break;case Go:n.depthFunc(n.LESS);break;case Rr:n.depthFunc(n.LEQUAL);break;case Wo:n.depthFunc(n.EQUAL);break;case Xo:n.depthFunc(n.GEQUAL);break;case qo:n.depthFunc(n.GREATER);break;case jo:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}Q=lt}},setLocked:function(lt){I=lt},setClear:function(lt){ut!==lt&&(at&&(lt=1-lt),n.clearDepth(lt),ut=lt)},reset:function(){I=!1,j=null,Q=null,ut=null,at=!1}}}function r(){let I=!1,at=null,j=null,Q=null,ut=null,lt=null,Ut=null,ve=null,Fe=null;return{setTest:function(te){I||(te?ot(n.STENCIL_TEST):At(n.STENCIL_TEST))},setMask:function(te){at!==te&&!I&&(n.stencilMask(te),at=te)},setFunc:function(te,pn,On){(j!==te||Q!==pn||ut!==On)&&(n.stencilFunc(te,pn,On),j=te,Q=pn,ut=On)},setOp:function(te,pn,On){(lt!==te||Ut!==pn||ve!==On)&&(n.stencilOp(te,pn,On),lt=te,Ut=pn,ve=On)},setLocked:function(te){I=te},setClear:function(te){Fe!==te&&(n.clearStencil(te),Fe=te)},reset:function(){I=!1,at=null,j=null,Q=null,ut=null,lt=null,Ut=null,ve=null,Fe=null}}}const s=new e,a=new i,o=new r,c=new WeakMap,l=new WeakMap;let h={},u={},m=new WeakMap,f=[],g=null,_=!1,d=null,p=null,E=null,S=null,v=null,w=null,T=null,R=new Ot(0,0,0),C=0,M=!1,x=null,P=null,O=null,B=null,q=null;const Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,K=0;const X=n.getParameter(n.VERSION);X.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(X)[1]),k=K>=1):X.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),k=K>=2);let rt=null,ft={};const vt=n.getParameter(n.SCISSOR_BOX),Lt=n.getParameter(n.VIEWPORT),se=new Me().fromArray(vt),Z=new Me().fromArray(Lt);function it(I,at,j,Q){const ut=new Uint8Array(4),lt=n.createTexture();n.bindTexture(I,lt),n.texParameteri(I,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(I,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Ut=0;Ut<j;Ut++)I===n.TEXTURE_3D||I===n.TEXTURE_2D_ARRAY?n.texImage3D(at,0,n.RGBA,1,1,Q,0,n.RGBA,n.UNSIGNED_BYTE,ut):n.texImage2D(at+Ut,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,ut);return lt}const Mt={};Mt[n.TEXTURE_2D]=it(n.TEXTURE_2D,n.TEXTURE_2D,1),Mt[n.TEXTURE_CUBE_MAP]=it(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Mt[n.TEXTURE_2D_ARRAY]=it(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Mt[n.TEXTURE_3D]=it(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ot(n.DEPTH_TEST),a.setFunc(Rr),Gt(!1),Wt(Dl),ot(n.CULL_FACE),F(xi);function ot(I){h[I]!==!0&&(n.enable(I),h[I]=!0)}function At(I){h[I]!==!1&&(n.disable(I),h[I]=!1)}function Dt(I,at){return u[I]!==at?(n.bindFramebuffer(I,at),u[I]=at,I===n.DRAW_FRAMEBUFFER&&(u[n.FRAMEBUFFER]=at),I===n.FRAMEBUFFER&&(u[n.DRAW_FRAMEBUFFER]=at),!0):!1}function Vt(I,at){let j=f,Q=!1;if(I){j=m.get(at),j===void 0&&(j=[],m.set(at,j));const ut=I.textures;if(j.length!==ut.length||j[0]!==n.COLOR_ATTACHMENT0){for(let lt=0,Ut=ut.length;lt<Ut;lt++)j[lt]=n.COLOR_ATTACHMENT0+lt;j.length=ut.length,Q=!0}}else j[0]!==n.BACK&&(j[0]=n.BACK,Q=!0);Q&&n.drawBuffers(j)}function xe(I){return g!==I?(n.useProgram(I),g=I,!0):!1}const qt={[Oi]:n.FUNC_ADD,[Wf]:n.FUNC_SUBTRACT,[Xf]:n.FUNC_REVERSE_SUBTRACT};qt[qf]=n.MIN,qt[jf]=n.MAX;const be={[Yf]:n.ZERO,[$f]:n.ONE,[Zf]:n.SRC_COLOR,[Bo]:n.SRC_ALPHA,[nd]:n.SRC_ALPHA_SATURATE,[td]:n.DST_COLOR,[Jf]:n.DST_ALPHA,[Kf]:n.ONE_MINUS_SRC_COLOR,[ko]:n.ONE_MINUS_SRC_ALPHA,[ed]:n.ONE_MINUS_DST_COLOR,[Qf]:n.ONE_MINUS_DST_ALPHA,[id]:n.CONSTANT_COLOR,[rd]:n.ONE_MINUS_CONSTANT_COLOR,[sd]:n.CONSTANT_ALPHA,[ad]:n.ONE_MINUS_CONSTANT_ALPHA};function F(I,at,j,Q,ut,lt,Ut,ve,Fe,te){if(I===xi){_===!0&&(At(n.BLEND),_=!1);return}if(_===!1&&(ot(n.BLEND),_=!0),I!==Gf){if(I!==d||te!==M){if((p!==Oi||v!==Oi)&&(n.blendEquation(n.FUNC_ADD),p=Oi,v=Oi),te)switch(I){case br:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Il:n.blendFunc(n.ONE,n.ONE);break;case Ul:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Nl:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case br:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Il:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Ul:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Nl:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}E=null,S=null,w=null,T=null,R.set(0,0,0),C=0,d=I,M=te}return}ut=ut||at,lt=lt||j,Ut=Ut||Q,(at!==p||ut!==v)&&(n.blendEquationSeparate(qt[at],qt[ut]),p=at,v=ut),(j!==E||Q!==S||lt!==w||Ut!==T)&&(n.blendFuncSeparate(be[j],be[Q],be[lt],be[Ut]),E=j,S=Q,w=lt,T=Ut),(ve.equals(R)===!1||Fe!==C)&&(n.blendColor(ve.r,ve.g,ve.b,Fe),R.copy(ve),C=Fe),d=I,M=!1}function sn(I,at){I.side===qn?At(n.CULL_FACE):ot(n.CULL_FACE);let j=I.side===$e;at&&(j=!j),Gt(j),I.blending===br&&I.transparent===!1?F(xi):F(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),a.setFunc(I.depthFunc),a.setTest(I.depthTest),a.setMask(I.depthWrite),s.setMask(I.colorWrite);const Q=I.stencilWrite;o.setTest(Q),Q&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),he(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?ot(n.SAMPLE_ALPHA_TO_COVERAGE):At(n.SAMPLE_ALPHA_TO_COVERAGE)}function Gt(I){x!==I&&(I?n.frontFace(n.CW):n.frontFace(n.CCW),x=I)}function Wt(I){I!==Hf?(ot(n.CULL_FACE),I!==P&&(I===Dl?n.cullFace(n.BACK):I===Vf?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):At(n.CULL_FACE),P=I}function Et(I){I!==O&&(k&&n.lineWidth(I),O=I)}function he(I,at,j){I?(ot(n.POLYGON_OFFSET_FILL),(B!==at||q!==j)&&(n.polygonOffset(at,j),B=at,q=j)):At(n.POLYGON_OFFSET_FILL)}function bt(I){I?ot(n.SCISSOR_TEST):At(n.SCISSOR_TEST)}function A(I){I===void 0&&(I=n.TEXTURE0+Y-1),rt!==I&&(n.activeTexture(I),rt=I)}function y(I,at,j){j===void 0&&(rt===null?j=n.TEXTURE0+Y-1:j=rt);let Q=ft[j];Q===void 0&&(Q={type:void 0,texture:void 0},ft[j]=Q),(Q.type!==I||Q.texture!==at)&&(rt!==j&&(n.activeTexture(j),rt=j),n.bindTexture(I,at||Mt[I]),Q.type=I,Q.texture=at)}function V(){const I=ft[rt];I!==void 0&&I.type!==void 0&&(n.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function J(){try{n.compressedTexImage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function tt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function $(){try{n.texSubImage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function yt(){try{n.texSubImage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ct(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function dt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function jt(){try{n.texStorage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function et(){try{n.texStorage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function pt(){try{n.texImage2D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function wt(){try{n.texImage3D.apply(n,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Rt(I){se.equals(I)===!1&&(n.scissor(I.x,I.y,I.z,I.w),se.copy(I))}function mt(I){Z.equals(I)===!1&&(n.viewport(I.x,I.y,I.z,I.w),Z.copy(I))}function Xt(I,at){let j=l.get(at);j===void 0&&(j=new WeakMap,l.set(at,j));let Q=j.get(I);Q===void 0&&(Q=n.getUniformBlockIndex(at,I.name),j.set(I,Q))}function zt(I,at){const Q=l.get(at).get(I);c.get(at)!==Q&&(n.uniformBlockBinding(at,Q,I.__bindingPointIndex),c.set(at,Q))}function ae(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),a.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),h={},rt=null,ft={},u={},m=new WeakMap,f=[],g=null,_=!1,d=null,p=null,E=null,S=null,v=null,w=null,T=null,R=new Ot(0,0,0),C=0,M=!1,x=null,P=null,O=null,B=null,q=null,se.set(0,0,n.canvas.width,n.canvas.height),Z.set(0,0,n.canvas.width,n.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:ot,disable:At,bindFramebuffer:Dt,drawBuffers:Vt,useProgram:xe,setBlending:F,setMaterial:sn,setFlipSided:Gt,setCullFace:Wt,setLineWidth:Et,setPolygonOffset:he,setScissorTest:bt,activeTexture:A,bindTexture:y,unbindTexture:V,compressedTexImage2D:J,compressedTexImage3D:tt,texImage2D:pt,texImage3D:wt,updateUBOMapping:Xt,uniformBlockBinding:zt,texStorage2D:jt,texStorage3D:et,texSubImage2D:$,texSubImage3D:yt,compressedTexSubImage2D:ct,compressedTexSubImage3D:dt,scissor:Rt,viewport:mt,reset:ae}}function Ph(n,t,e,i){const r=G_(i);switch(e){case uu:return n*t;case du:return n*t;case pu:return n*t*2;case $c:return n*t/r.components*r.byteLength;case Zc:return n*t/r.components*r.byteLength;case mu:return n*t*2/r.components*r.byteLength;case Kc:return n*t*2/r.components*r.byteLength;case fu:return n*t*3/r.components*r.byteLength;case En:return n*t*4/r.components*r.byteLength;case Jc:return n*t*4/r.components*r.byteLength;case ga:case _a:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case xa:case va:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Qo:case ec:return Math.max(n,16)*Math.max(t,8)/4;case Jo:case tc:return Math.max(n,8)*Math.max(t,8)/2;case nc:case ic:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case rc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case sc:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case ac:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case oc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case cc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case lc:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case hc:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case uc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case fc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case dc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case pc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case mc:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case gc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case _c:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case xc:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Ma:case vc:case Mc:return Math.ceil(n/4)*Math.ceil(t/4)*16;case gu:case yc:return Math.ceil(n/4)*Math.ceil(t/4)*8;case Sc:case bc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function G_(n){switch(n){case ei:case cu:return{byteLength:1,components:1};case gs:case lu:case Cs:return{byteLength:2,components:1};case jc:case Yc:return{byteLength:2,components:4};case Xi:case qc:case Un:return{byteLength:4,components:1};case hu:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function W_(n,t,e,i,r,s,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new kt,h=new WeakMap;let u;const m=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(A,y){return f?new OffscreenCanvas(A,y):Ca("canvas")}function _(A,y,V){let J=1;const tt=bt(A);if((tt.width>V||tt.height>V)&&(J=V/Math.max(tt.width,tt.height)),J<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){const $=Math.floor(J*tt.width),yt=Math.floor(J*tt.height);u===void 0&&(u=g($,yt));const ct=y?g($,yt):u;return ct.width=$,ct.height=yt,ct.getContext("2d").drawImage(A,0,0,$,yt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+$+"x"+yt+")."),ct}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),A;return A}function d(A){return A.generateMipmaps}function p(A){n.generateMipmap(A)}function E(A){return A.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?n.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function S(A,y,V,J,tt=!1){if(A!==null){if(n[A]!==void 0)return n[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let $=y;if(y===n.RED&&(V===n.FLOAT&&($=n.R32F),V===n.HALF_FLOAT&&($=n.R16F),V===n.UNSIGNED_BYTE&&($=n.R8)),y===n.RED_INTEGER&&(V===n.UNSIGNED_BYTE&&($=n.R8UI),V===n.UNSIGNED_SHORT&&($=n.R16UI),V===n.UNSIGNED_INT&&($=n.R32UI),V===n.BYTE&&($=n.R8I),V===n.SHORT&&($=n.R16I),V===n.INT&&($=n.R32I)),y===n.RG&&(V===n.FLOAT&&($=n.RG32F),V===n.HALF_FLOAT&&($=n.RG16F),V===n.UNSIGNED_BYTE&&($=n.RG8)),y===n.RG_INTEGER&&(V===n.UNSIGNED_BYTE&&($=n.RG8UI),V===n.UNSIGNED_SHORT&&($=n.RG16UI),V===n.UNSIGNED_INT&&($=n.RG32UI),V===n.BYTE&&($=n.RG8I),V===n.SHORT&&($=n.RG16I),V===n.INT&&($=n.RG32I)),y===n.RGB_INTEGER&&(V===n.UNSIGNED_BYTE&&($=n.RGB8UI),V===n.UNSIGNED_SHORT&&($=n.RGB16UI),V===n.UNSIGNED_INT&&($=n.RGB32UI),V===n.BYTE&&($=n.RGB8I),V===n.SHORT&&($=n.RGB16I),V===n.INT&&($=n.RGB32I)),y===n.RGBA_INTEGER&&(V===n.UNSIGNED_BYTE&&($=n.RGBA8UI),V===n.UNSIGNED_SHORT&&($=n.RGBA16UI),V===n.UNSIGNED_INT&&($=n.RGBA32UI),V===n.BYTE&&($=n.RGBA8I),V===n.SHORT&&($=n.RGBA16I),V===n.INT&&($=n.RGBA32I)),y===n.RGB&&V===n.UNSIGNED_INT_5_9_9_9_REV&&($=n.RGB9_E5),y===n.RGBA){const yt=tt?Xa:Yt.getTransfer(J);V===n.FLOAT&&($=n.RGBA32F),V===n.HALF_FLOAT&&($=n.RGBA16F),V===n.UNSIGNED_BYTE&&($=yt===ne?n.SRGB8_ALPHA8:n.RGBA8),V===n.UNSIGNED_SHORT_4_4_4_4&&($=n.RGBA4),V===n.UNSIGNED_SHORT_5_5_5_1&&($=n.RGB5_A1)}return($===n.R16F||$===n.R32F||$===n.RG16F||$===n.RG32F||$===n.RGBA16F||$===n.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function v(A,y){let V;return A?y===null||y===Xi||y===Lr?V=n.DEPTH24_STENCIL8:y===Un?V=n.DEPTH32F_STENCIL8:y===gs&&(V=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===Xi||y===Lr?V=n.DEPTH_COMPONENT24:y===Un?V=n.DEPTH_COMPONENT32F:y===gs&&(V=n.DEPTH_COMPONENT16),V}function w(A,y){return d(A)===!0||A.isFramebufferTexture&&A.minFilter!==rn&&A.minFilter!==In?Math.log2(Math.max(y.width,y.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?y.mipmaps.length:1}function T(A){const y=A.target;y.removeEventListener("dispose",T),C(y),y.isVideoTexture&&h.delete(y)}function R(A){const y=A.target;y.removeEventListener("dispose",R),x(y)}function C(A){const y=i.get(A);if(y.__webglInit===void 0)return;const V=A.source,J=m.get(V);if(J){const tt=J[y.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&M(A),Object.keys(J).length===0&&m.delete(V)}i.remove(A)}function M(A){const y=i.get(A);n.deleteTexture(y.__webglTexture);const V=A.source,J=m.get(V);delete J[y.__cacheKey],a.memory.textures--}function x(A){const y=i.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),i.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(y.__webglFramebuffer[J]))for(let tt=0;tt<y.__webglFramebuffer[J].length;tt++)n.deleteFramebuffer(y.__webglFramebuffer[J][tt]);else n.deleteFramebuffer(y.__webglFramebuffer[J]);y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer[J])}else{if(Array.isArray(y.__webglFramebuffer))for(let J=0;J<y.__webglFramebuffer.length;J++)n.deleteFramebuffer(y.__webglFramebuffer[J]);else n.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&n.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&n.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let J=0;J<y.__webglColorRenderbuffer.length;J++)y.__webglColorRenderbuffer[J]&&n.deleteRenderbuffer(y.__webglColorRenderbuffer[J]);y.__webglDepthRenderbuffer&&n.deleteRenderbuffer(y.__webglDepthRenderbuffer)}const V=A.textures;for(let J=0,tt=V.length;J<tt;J++){const $=i.get(V[J]);$.__webglTexture&&(n.deleteTexture($.__webglTexture),a.memory.textures--),i.remove(V[J])}i.remove(A)}let P=0;function O(){P=0}function B(){const A=P;return A>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+r.maxTextures),P+=1,A}function q(A){const y=[];return y.push(A.wrapS),y.push(A.wrapT),y.push(A.wrapR||0),y.push(A.magFilter),y.push(A.minFilter),y.push(A.anisotropy),y.push(A.internalFormat),y.push(A.format),y.push(A.type),y.push(A.generateMipmaps),y.push(A.premultiplyAlpha),y.push(A.flipY),y.push(A.unpackAlignment),y.push(A.colorSpace),y.join()}function Y(A,y){const V=i.get(A);if(A.isVideoTexture&&Et(A),A.isRenderTargetTexture===!1&&A.version>0&&V.__version!==A.version){const J=A.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Z(V,A,y);return}}e.bindTexture(n.TEXTURE_2D,V.__webglTexture,n.TEXTURE0+y)}function k(A,y){const V=i.get(A);if(A.version>0&&V.__version!==A.version){Z(V,A,y);return}e.bindTexture(n.TEXTURE_2D_ARRAY,V.__webglTexture,n.TEXTURE0+y)}function K(A,y){const V=i.get(A);if(A.version>0&&V.__version!==A.version){Z(V,A,y);return}e.bindTexture(n.TEXTURE_3D,V.__webglTexture,n.TEXTURE0+y)}function X(A,y){const V=i.get(A);if(A.version>0&&V.__version!==A.version){it(V,A,y);return}e.bindTexture(n.TEXTURE_CUBE_MAP,V.__webglTexture,n.TEXTURE0+y)}const rt={[Zo]:n.REPEAT,[ki]:n.CLAMP_TO_EDGE,[Ko]:n.MIRRORED_REPEAT},ft={[rn]:n.NEAREST,[md]:n.NEAREST_MIPMAP_NEAREST,[Bs]:n.NEAREST_MIPMAP_LINEAR,[In]:n.LINEAR,[no]:n.LINEAR_MIPMAP_NEAREST,[Hi]:n.LINEAR_MIPMAP_LINEAR},vt={[vd]:n.NEVER,[Td]:n.ALWAYS,[Md]:n.LESS,[_u]:n.LEQUAL,[yd]:n.EQUAL,[Ed]:n.GEQUAL,[Sd]:n.GREATER,[bd]:n.NOTEQUAL};function Lt(A,y){if(y.type===Un&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===In||y.magFilter===no||y.magFilter===Bs||y.magFilter===Hi||y.minFilter===In||y.minFilter===no||y.minFilter===Bs||y.minFilter===Hi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(A,n.TEXTURE_WRAP_S,rt[y.wrapS]),n.texParameteri(A,n.TEXTURE_WRAP_T,rt[y.wrapT]),(A===n.TEXTURE_3D||A===n.TEXTURE_2D_ARRAY)&&n.texParameteri(A,n.TEXTURE_WRAP_R,rt[y.wrapR]),n.texParameteri(A,n.TEXTURE_MAG_FILTER,ft[y.magFilter]),n.texParameteri(A,n.TEXTURE_MIN_FILTER,ft[y.minFilter]),y.compareFunction&&(n.texParameteri(A,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(A,n.TEXTURE_COMPARE_FUNC,vt[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===rn||y.minFilter!==Bs&&y.minFilter!==Hi||y.type===Un&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||i.get(y).__currentAnisotropy){const V=t.get("EXT_texture_filter_anisotropic");n.texParameterf(A,V.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,r.getMaxAnisotropy())),i.get(y).__currentAnisotropy=y.anisotropy}}}function se(A,y){let V=!1;A.__webglInit===void 0&&(A.__webglInit=!0,y.addEventListener("dispose",T));const J=y.source;let tt=m.get(J);tt===void 0&&(tt={},m.set(J,tt));const $=q(y);if($!==A.__cacheKey){tt[$]===void 0&&(tt[$]={texture:n.createTexture(),usedTimes:0},a.memory.textures++,V=!0),tt[$].usedTimes++;const yt=tt[A.__cacheKey];yt!==void 0&&(tt[A.__cacheKey].usedTimes--,yt.usedTimes===0&&M(y)),A.__cacheKey=$,A.__webglTexture=tt[$].texture}return V}function Z(A,y,V){let J=n.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(J=n.TEXTURE_2D_ARRAY),y.isData3DTexture&&(J=n.TEXTURE_3D);const tt=se(A,y),$=y.source;e.bindTexture(J,A.__webglTexture,n.TEXTURE0+V);const yt=i.get($);if($.version!==yt.__version||tt===!0){e.activeTexture(n.TEXTURE0+V);const ct=Yt.getPrimaries(Yt.workingColorSpace),dt=y.colorSpace===gi?null:Yt.getPrimaries(y.colorSpace),jt=y.colorSpace===gi||ct===dt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,jt);let et=_(y.image,!1,r.maxTextureSize);et=he(y,et);const pt=s.convert(y.format,y.colorSpace),wt=s.convert(y.type);let Rt=S(y.internalFormat,pt,wt,y.colorSpace,y.isVideoTexture);Lt(J,y);let mt;const Xt=y.mipmaps,zt=y.isVideoTexture!==!0,ae=yt.__version===void 0||tt===!0,I=$.dataReady,at=w(y,et);if(y.isDepthTexture)Rt=v(y.format===Dr,y.type),ae&&(zt?e.texStorage2D(n.TEXTURE_2D,1,Rt,et.width,et.height):e.texImage2D(n.TEXTURE_2D,0,Rt,et.width,et.height,0,pt,wt,null));else if(y.isDataTexture)if(Xt.length>0){zt&&ae&&e.texStorage2D(n.TEXTURE_2D,at,Rt,Xt[0].width,Xt[0].height);for(let j=0,Q=Xt.length;j<Q;j++)mt=Xt[j],zt?I&&e.texSubImage2D(n.TEXTURE_2D,j,0,0,mt.width,mt.height,pt,wt,mt.data):e.texImage2D(n.TEXTURE_2D,j,Rt,mt.width,mt.height,0,pt,wt,mt.data);y.generateMipmaps=!1}else zt?(ae&&e.texStorage2D(n.TEXTURE_2D,at,Rt,et.width,et.height),I&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,et.width,et.height,pt,wt,et.data)):e.texImage2D(n.TEXTURE_2D,0,Rt,et.width,et.height,0,pt,wt,et.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){zt&&ae&&e.texStorage3D(n.TEXTURE_2D_ARRAY,at,Rt,Xt[0].width,Xt[0].height,et.depth);for(let j=0,Q=Xt.length;j<Q;j++)if(mt=Xt[j],y.format!==En)if(pt!==null)if(zt){if(I)if(y.layerUpdates.size>0){const ut=Ph(mt.width,mt.height,y.format,y.type);for(const lt of y.layerUpdates){const Ut=mt.data.subarray(lt*ut/mt.data.BYTES_PER_ELEMENT,(lt+1)*ut/mt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,j,0,0,lt,mt.width,mt.height,1,pt,Ut)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,j,0,0,0,mt.width,mt.height,et.depth,pt,mt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,j,Rt,mt.width,mt.height,et.depth,0,mt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else zt?I&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,j,0,0,0,mt.width,mt.height,et.depth,pt,wt,mt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,j,Rt,mt.width,mt.height,et.depth,0,pt,wt,mt.data)}else{zt&&ae&&e.texStorage2D(n.TEXTURE_2D,at,Rt,Xt[0].width,Xt[0].height);for(let j=0,Q=Xt.length;j<Q;j++)mt=Xt[j],y.format!==En?pt!==null?zt?I&&e.compressedTexSubImage2D(n.TEXTURE_2D,j,0,0,mt.width,mt.height,pt,mt.data):e.compressedTexImage2D(n.TEXTURE_2D,j,Rt,mt.width,mt.height,0,mt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):zt?I&&e.texSubImage2D(n.TEXTURE_2D,j,0,0,mt.width,mt.height,pt,wt,mt.data):e.texImage2D(n.TEXTURE_2D,j,Rt,mt.width,mt.height,0,pt,wt,mt.data)}else if(y.isDataArrayTexture)if(zt){if(ae&&e.texStorage3D(n.TEXTURE_2D_ARRAY,at,Rt,et.width,et.height,et.depth),I)if(y.layerUpdates.size>0){const j=Ph(et.width,et.height,y.format,y.type);for(const Q of y.layerUpdates){const ut=et.data.subarray(Q*j/et.data.BYTES_PER_ELEMENT,(Q+1)*j/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Q,et.width,et.height,1,pt,wt,ut)}y.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,pt,wt,et.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Rt,et.width,et.height,et.depth,0,pt,wt,et.data);else if(y.isData3DTexture)zt?(ae&&e.texStorage3D(n.TEXTURE_3D,at,Rt,et.width,et.height,et.depth),I&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,pt,wt,et.data)):e.texImage3D(n.TEXTURE_3D,0,Rt,et.width,et.height,et.depth,0,pt,wt,et.data);else if(y.isFramebufferTexture){if(ae)if(zt)e.texStorage2D(n.TEXTURE_2D,at,Rt,et.width,et.height);else{let j=et.width,Q=et.height;for(let ut=0;ut<at;ut++)e.texImage2D(n.TEXTURE_2D,ut,Rt,j,Q,0,pt,wt,null),j>>=1,Q>>=1}}else if(Xt.length>0){if(zt&&ae){const j=bt(Xt[0]);e.texStorage2D(n.TEXTURE_2D,at,Rt,j.width,j.height)}for(let j=0,Q=Xt.length;j<Q;j++)mt=Xt[j],zt?I&&e.texSubImage2D(n.TEXTURE_2D,j,0,0,pt,wt,mt):e.texImage2D(n.TEXTURE_2D,j,Rt,pt,wt,mt);y.generateMipmaps=!1}else if(zt){if(ae){const j=bt(et);e.texStorage2D(n.TEXTURE_2D,at,Rt,j.width,j.height)}I&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,pt,wt,et)}else e.texImage2D(n.TEXTURE_2D,0,Rt,pt,wt,et);d(y)&&p(J),yt.__version=$.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function it(A,y,V){if(y.image.length!==6)return;const J=se(A,y),tt=y.source;e.bindTexture(n.TEXTURE_CUBE_MAP,A.__webglTexture,n.TEXTURE0+V);const $=i.get(tt);if(tt.version!==$.__version||J===!0){e.activeTexture(n.TEXTURE0+V);const yt=Yt.getPrimaries(Yt.workingColorSpace),ct=y.colorSpace===gi?null:Yt.getPrimaries(y.colorSpace),dt=y.colorSpace===gi||yt===ct?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,y.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,y.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,dt);const jt=y.isCompressedTexture||y.image[0].isCompressedTexture,et=y.image[0]&&y.image[0].isDataTexture,pt=[];for(let Q=0;Q<6;Q++)!jt&&!et?pt[Q]=_(y.image[Q],!0,r.maxCubemapSize):pt[Q]=et?y.image[Q].image:y.image[Q],pt[Q]=he(y,pt[Q]);const wt=pt[0],Rt=s.convert(y.format,y.colorSpace),mt=s.convert(y.type),Xt=S(y.internalFormat,Rt,mt,y.colorSpace),zt=y.isVideoTexture!==!0,ae=$.__version===void 0||J===!0,I=tt.dataReady;let at=w(y,wt);Lt(n.TEXTURE_CUBE_MAP,y);let j;if(jt){zt&&ae&&e.texStorage2D(n.TEXTURE_CUBE_MAP,at,Xt,wt.width,wt.height);for(let Q=0;Q<6;Q++){j=pt[Q].mipmaps;for(let ut=0;ut<j.length;ut++){const lt=j[ut];y.format!==En?Rt!==null?zt?I&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ut,0,0,lt.width,lt.height,Rt,lt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ut,Xt,lt.width,lt.height,0,lt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):zt?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ut,0,0,lt.width,lt.height,Rt,mt,lt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ut,Xt,lt.width,lt.height,0,Rt,mt,lt.data)}}}else{if(j=y.mipmaps,zt&&ae){j.length>0&&at++;const Q=bt(pt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,at,Xt,Q.width,Q.height)}for(let Q=0;Q<6;Q++)if(et){zt?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,pt[Q].width,pt[Q].height,Rt,mt,pt[Q].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,Xt,pt[Q].width,pt[Q].height,0,Rt,mt,pt[Q].data);for(let ut=0;ut<j.length;ut++){const Ut=j[ut].image[Q].image;zt?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ut+1,0,0,Ut.width,Ut.height,Rt,mt,Ut.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ut+1,Xt,Ut.width,Ut.height,0,Rt,mt,Ut.data)}}else{zt?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,0,0,Rt,mt,pt[Q]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0,Xt,Rt,mt,pt[Q]);for(let ut=0;ut<j.length;ut++){const lt=j[ut];zt?I&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ut+1,0,0,Rt,mt,lt.image[Q]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ut+1,Xt,Rt,mt,lt.image[Q])}}}d(y)&&p(n.TEXTURE_CUBE_MAP),$.__version=tt.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function Mt(A,y,V,J,tt,$){const yt=s.convert(V.format,V.colorSpace),ct=s.convert(V.type),dt=S(V.internalFormat,yt,ct,V.colorSpace),jt=i.get(y),et=i.get(V);if(et.__renderTarget=y,!jt.__hasExternalTextures){const pt=Math.max(1,y.width>>$),wt=Math.max(1,y.height>>$);tt===n.TEXTURE_3D||tt===n.TEXTURE_2D_ARRAY?e.texImage3D(tt,$,dt,pt,wt,y.depth,0,yt,ct,null):e.texImage2D(tt,$,dt,pt,wt,0,yt,ct,null)}e.bindFramebuffer(n.FRAMEBUFFER,A),Wt(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,J,tt,et.__webglTexture,0,Gt(y)):(tt===n.TEXTURE_2D||tt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,J,tt,et.__webglTexture,$),e.bindFramebuffer(n.FRAMEBUFFER,null)}function ot(A,y,V){if(n.bindRenderbuffer(n.RENDERBUFFER,A),y.depthBuffer){const J=y.depthTexture,tt=J&&J.isDepthTexture?J.type:null,$=v(y.stencilBuffer,tt),yt=y.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ct=Gt(y);Wt(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ct,$,y.width,y.height):V?n.renderbufferStorageMultisample(n.RENDERBUFFER,ct,$,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,$,y.width,y.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,yt,n.RENDERBUFFER,A)}else{const J=y.textures;for(let tt=0;tt<J.length;tt++){const $=J[tt],yt=s.convert($.format,$.colorSpace),ct=s.convert($.type),dt=S($.internalFormat,yt,ct,$.colorSpace),jt=Gt(y);V&&Wt(y)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,jt,dt,y.width,y.height):Wt(y)?o.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,jt,dt,y.width,y.height):n.renderbufferStorage(n.RENDERBUFFER,dt,y.width,y.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function At(A,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,A),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const J=i.get(y.depthTexture);J.__renderTarget=y,(!J.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),Y(y.depthTexture,0);const tt=J.__webglTexture,$=Gt(y);if(y.depthTexture.format===Er)Wt(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,tt,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,tt,0);else if(y.depthTexture.format===Dr)Wt(y)?o.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,tt,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,tt,0);else throw new Error("Unknown depthTexture format")}function Dt(A){const y=i.get(A),V=A.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==A.depthTexture){const J=A.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),J){const tt=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,J.removeEventListener("dispose",tt)};J.addEventListener("dispose",tt),y.__depthDisposeCallback=tt}y.__boundDepthTexture=J}if(A.depthTexture&&!y.__autoAllocateDepthBuffer){if(V)throw new Error("target.depthTexture not supported in Cube render targets");At(y.__webglFramebuffer,A)}else if(V){y.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer[J]),y.__webglDepthbuffer[J]===void 0)y.__webglDepthbuffer[J]=n.createRenderbuffer(),ot(y.__webglDepthbuffer[J],A,!1);else{const tt=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,$=y.__webglDepthbuffer[J];n.bindRenderbuffer(n.RENDERBUFFER,$),n.framebufferRenderbuffer(n.FRAMEBUFFER,tt,n.RENDERBUFFER,$)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=n.createRenderbuffer(),ot(y.__webglDepthbuffer,A,!1);else{const J=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,tt=y.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,tt),n.framebufferRenderbuffer(n.FRAMEBUFFER,J,n.RENDERBUFFER,tt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function Vt(A,y,V){const J=i.get(A);y!==void 0&&Mt(J.__webglFramebuffer,A,A.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),V!==void 0&&Dt(A)}function xe(A){const y=A.texture,V=i.get(A),J=i.get(y);A.addEventListener("dispose",R);const tt=A.textures,$=A.isWebGLCubeRenderTarget===!0,yt=tt.length>1;if(yt||(J.__webglTexture===void 0&&(J.__webglTexture=n.createTexture()),J.__version=y.version,a.memory.textures++),$){V.__webglFramebuffer=[];for(let ct=0;ct<6;ct++)if(y.mipmaps&&y.mipmaps.length>0){V.__webglFramebuffer[ct]=[];for(let dt=0;dt<y.mipmaps.length;dt++)V.__webglFramebuffer[ct][dt]=n.createFramebuffer()}else V.__webglFramebuffer[ct]=n.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){V.__webglFramebuffer=[];for(let ct=0;ct<y.mipmaps.length;ct++)V.__webglFramebuffer[ct]=n.createFramebuffer()}else V.__webglFramebuffer=n.createFramebuffer();if(yt)for(let ct=0,dt=tt.length;ct<dt;ct++){const jt=i.get(tt[ct]);jt.__webglTexture===void 0&&(jt.__webglTexture=n.createTexture(),a.memory.textures++)}if(A.samples>0&&Wt(A)===!1){V.__webglMultisampledFramebuffer=n.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let ct=0;ct<tt.length;ct++){const dt=tt[ct];V.__webglColorRenderbuffer[ct]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,V.__webglColorRenderbuffer[ct]);const jt=s.convert(dt.format,dt.colorSpace),et=s.convert(dt.type),pt=S(dt.internalFormat,jt,et,dt.colorSpace,A.isXRRenderTarget===!0),wt=Gt(A);n.renderbufferStorageMultisample(n.RENDERBUFFER,wt,pt,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ct,n.RENDERBUFFER,V.__webglColorRenderbuffer[ct])}n.bindRenderbuffer(n.RENDERBUFFER,null),A.depthBuffer&&(V.__webglDepthRenderbuffer=n.createRenderbuffer(),ot(V.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if($){e.bindTexture(n.TEXTURE_CUBE_MAP,J.__webglTexture),Lt(n.TEXTURE_CUBE_MAP,y);for(let ct=0;ct<6;ct++)if(y.mipmaps&&y.mipmaps.length>0)for(let dt=0;dt<y.mipmaps.length;dt++)Mt(V.__webglFramebuffer[ct][dt],A,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,dt);else Mt(V.__webglFramebuffer[ct],A,y,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0);d(y)&&p(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(yt){for(let ct=0,dt=tt.length;ct<dt;ct++){const jt=tt[ct],et=i.get(jt);e.bindTexture(n.TEXTURE_2D,et.__webglTexture),Lt(n.TEXTURE_2D,jt),Mt(V.__webglFramebuffer,A,jt,n.COLOR_ATTACHMENT0+ct,n.TEXTURE_2D,0),d(jt)&&p(n.TEXTURE_2D)}e.unbindTexture()}else{let ct=n.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(ct=A.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(ct,J.__webglTexture),Lt(ct,y),y.mipmaps&&y.mipmaps.length>0)for(let dt=0;dt<y.mipmaps.length;dt++)Mt(V.__webglFramebuffer[dt],A,y,n.COLOR_ATTACHMENT0,ct,dt);else Mt(V.__webglFramebuffer,A,y,n.COLOR_ATTACHMENT0,ct,0);d(y)&&p(ct),e.unbindTexture()}A.depthBuffer&&Dt(A)}function qt(A){const y=A.textures;for(let V=0,J=y.length;V<J;V++){const tt=y[V];if(d(tt)){const $=E(A),yt=i.get(tt).__webglTexture;e.bindTexture($,yt),p($),e.unbindTexture()}}}const be=[],F=[];function sn(A){if(A.samples>0){if(Wt(A)===!1){const y=A.textures,V=A.width,J=A.height;let tt=n.COLOR_BUFFER_BIT;const $=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,yt=i.get(A),ct=y.length>1;if(ct)for(let dt=0;dt<y.length;dt++)e.bindFramebuffer(n.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+dt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,yt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+dt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,yt.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,yt.__webglFramebuffer);for(let dt=0;dt<y.length;dt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(tt|=n.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(tt|=n.STENCIL_BUFFER_BIT)),ct){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,yt.__webglColorRenderbuffer[dt]);const jt=i.get(y[dt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,jt,0)}n.blitFramebuffer(0,0,V,J,0,0,V,J,tt,n.NEAREST),c===!0&&(be.length=0,F.length=0,be.push(n.COLOR_ATTACHMENT0+dt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(be.push($),F.push($),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,F)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,be))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ct)for(let dt=0;dt<y.length;dt++){e.bindFramebuffer(n.FRAMEBUFFER,yt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+dt,n.RENDERBUFFER,yt.__webglColorRenderbuffer[dt]);const jt=i.get(y[dt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,yt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+dt,n.TEXTURE_2D,jt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,yt.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&c){const y=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[y])}}}function Gt(A){return Math.min(r.maxSamples,A.samples)}function Wt(A){const y=i.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Et(A){const y=a.render.frame;h.get(A)!==y&&(h.set(A,y),A.update())}function he(A,y){const V=A.colorSpace,J=A.format,tt=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||V!==Fr&&V!==gi&&(Yt.getTransfer(V)===ne?(J!==En||tt!==ei)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",V)),y}function bt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(l.width=A.naturalWidth||A.width,l.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(l.width=A.displayWidth,l.height=A.displayHeight):(l.width=A.width,l.height=A.height),l}this.allocateTextureUnit=B,this.resetTextureUnits=O,this.setTexture2D=Y,this.setTexture2DArray=k,this.setTexture3D=K,this.setTextureCube=X,this.rebindTextures=Vt,this.setupRenderTarget=xe,this.updateRenderTargetMipmap=qt,this.updateMultisampleRenderTarget=sn,this.setupDepthRenderbuffer=Dt,this.setupFrameBufferTexture=Mt,this.useMultisampledRTT=Wt}function X_(n,t){function e(i,r=gi){let s;const a=Yt.getTransfer(r);if(i===ei)return n.UNSIGNED_BYTE;if(i===jc)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Yc)return n.UNSIGNED_SHORT_5_5_5_1;if(i===hu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===cu)return n.BYTE;if(i===lu)return n.SHORT;if(i===gs)return n.UNSIGNED_SHORT;if(i===qc)return n.INT;if(i===Xi)return n.UNSIGNED_INT;if(i===Un)return n.FLOAT;if(i===Cs)return n.HALF_FLOAT;if(i===uu)return n.ALPHA;if(i===fu)return n.RGB;if(i===En)return n.RGBA;if(i===du)return n.LUMINANCE;if(i===pu)return n.LUMINANCE_ALPHA;if(i===Er)return n.DEPTH_COMPONENT;if(i===Dr)return n.DEPTH_STENCIL;if(i===$c)return n.RED;if(i===Zc)return n.RED_INTEGER;if(i===mu)return n.RG;if(i===Kc)return n.RG_INTEGER;if(i===Jc)return n.RGBA_INTEGER;if(i===ga||i===_a||i===xa||i===va)if(a===ne)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===ga)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===_a)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===xa)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===va)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===ga)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===_a)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===xa)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===va)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Jo||i===Qo||i===tc||i===ec)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Jo)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Qo)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===tc)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ec)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===nc||i===ic||i===rc)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===nc||i===ic)return a===ne?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===rc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===sc||i===ac||i===oc||i===cc||i===lc||i===hc||i===uc||i===fc||i===dc||i===pc||i===mc||i===gc||i===_c||i===xc)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===sc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===ac)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===oc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===cc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===lc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===hc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===uc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===fc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===dc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===pc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===mc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===gc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===_c)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===xc)return a===ne?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ma||i===vc||i===Mc)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===Ma)return a===ne?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===vc)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Mc)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===gu||i===yc||i===Sc||i===bc)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===Ma)return s.COMPRESSED_RED_RGTC1_EXT;if(i===yc)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Sc)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===bc)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Lr?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}class q_ extends Mn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Ue extends ye{constructor(){super(),this.isGroup=!0,this.type="Group"}}const j_={type:"move"};class Po{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ue,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ue,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ue,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let r=null,s=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(const _ of t.hand.values()){const d=e.getJointPose(_,i),p=this._getHandJoint(l,_);d!==null&&(p.matrix.fromArray(d.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=d.radius),p.visible=d!==null}const h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],m=h.position.distanceTo(u.position),f=.02,g=.005;l.inputState.pinching&&m>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&m<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(c.matrix.fromArray(s.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,s.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(s.linearVelocity)):c.hasLinearVelocity=!1,s.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(s.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(r=e.getPose(t.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(j_)))}return o!==null&&(o.visible=r!==null),c!==null&&(c.visible=s!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Ue;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const Y_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,$_=`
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

}`;class Z_{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){const r=new Xe,s=t.properties.get(r);s.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=r}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new bi({vertexShader:Y_,fragmentShader:$_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ge(new Br(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class K_ extends Or{constructor(t,e){super();const i=this;let r=null,s=1,a=null,o="local-floor",c=1,l=null,h=null,u=null,m=null,f=null,g=null;const _=new Z_,d=e.getContextAttributes();let p=null,E=null;const S=[],v=[],w=new kt;let T=null;const R=new Mn;R.viewport=new Me;const C=new Mn;C.viewport=new Me;const M=[R,C],x=new q_;let P=null,O=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let it=S[Z];return it===void 0&&(it=new Po,S[Z]=it),it.getTargetRaySpace()},this.getControllerGrip=function(Z){let it=S[Z];return it===void 0&&(it=new Po,S[Z]=it),it.getGripSpace()},this.getHand=function(Z){let it=S[Z];return it===void 0&&(it=new Po,S[Z]=it),it.getHandSpace()};function B(Z){const it=v.indexOf(Z.inputSource);if(it===-1)return;const Mt=S[it];Mt!==void 0&&(Mt.update(Z.inputSource,Z.frame,l||a),Mt.dispatchEvent({type:Z.type,data:Z.inputSource}))}function q(){r.removeEventListener("select",B),r.removeEventListener("selectstart",B),r.removeEventListener("selectend",B),r.removeEventListener("squeeze",B),r.removeEventListener("squeezestart",B),r.removeEventListener("squeezeend",B),r.removeEventListener("end",q),r.removeEventListener("inputsourceschange",Y);for(let Z=0;Z<S.length;Z++){const it=v[Z];it!==null&&(v[Z]=null,S[Z].disconnect(it))}P=null,O=null,_.reset(),t.setRenderTarget(p),f=null,m=null,u=null,r=null,E=null,se.stop(),i.isPresenting=!1,t.setPixelRatio(T),t.setSize(w.width,w.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){s=Z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return m!==null?m:f},this.getBinding=function(){return u},this.getFrame=function(){return g},this.getSession=function(){return r},this.setSession=async function(Z){if(r=Z,r!==null){if(p=t.getRenderTarget(),r.addEventListener("select",B),r.addEventListener("selectstart",B),r.addEventListener("selectend",B),r.addEventListener("squeeze",B),r.addEventListener("squeezestart",B),r.addEventListener("squeezeend",B),r.addEventListener("end",q),r.addEventListener("inputsourceschange",Y),d.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(w),r.renderState.layers===void 0){const it={antialias:d.antialias,alpha:!0,depth:d.depth,stencil:d.stencil,framebufferScaleFactor:s};f=new XRWebGLLayer(r,e,it),r.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),E=new qi(f.framebufferWidth,f.framebufferHeight,{format:En,type:ei,colorSpace:t.outputColorSpace,stencilBuffer:d.stencil})}else{let it=null,Mt=null,ot=null;d.depth&&(ot=d.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,it=d.stencil?Dr:Er,Mt=d.stencil?Lr:Xi);const At={colorFormat:e.RGBA8,depthFormat:ot,scaleFactor:s};u=new XRWebGLBinding(r,e),m=u.createProjectionLayer(At),r.updateRenderState({layers:[m]}),t.setPixelRatio(1),t.setSize(m.textureWidth,m.textureHeight,!1),E=new qi(m.textureWidth,m.textureHeight,{format:En,type:ei,depthTexture:new Au(m.textureWidth,m.textureHeight,Mt,void 0,void 0,void 0,void 0,void 0,void 0,it),stencilBuffer:d.stencil,colorSpace:t.outputColorSpace,samples:d.antialias?4:0,resolveDepthBuffer:m.ignoreDepthValues===!1})}E.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await r.requestReferenceSpace(o),se.setContext(r),se.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function Y(Z){for(let it=0;it<Z.removed.length;it++){const Mt=Z.removed[it],ot=v.indexOf(Mt);ot>=0&&(v[ot]=null,S[ot].disconnect(Mt))}for(let it=0;it<Z.added.length;it++){const Mt=Z.added[it];let ot=v.indexOf(Mt);if(ot===-1){for(let Dt=0;Dt<S.length;Dt++)if(Dt>=v.length){v.push(Mt),ot=Dt;break}else if(v[Dt]===null){v[Dt]=Mt,ot=Dt;break}if(ot===-1)break}const At=S[ot];At&&At.connect(Mt)}}const k=new z,K=new z;function X(Z,it,Mt){k.setFromMatrixPosition(it.matrixWorld),K.setFromMatrixPosition(Mt.matrixWorld);const ot=k.distanceTo(K),At=it.projectionMatrix.elements,Dt=Mt.projectionMatrix.elements,Vt=At[14]/(At[10]-1),xe=At[14]/(At[10]+1),qt=(At[9]+1)/At[5],be=(At[9]-1)/At[5],F=(At[8]-1)/At[0],sn=(Dt[8]+1)/Dt[0],Gt=Vt*F,Wt=Vt*sn,Et=ot/(-F+sn),he=Et*-F;if(it.matrixWorld.decompose(Z.position,Z.quaternion,Z.scale),Z.translateX(he),Z.translateZ(Et),Z.matrixWorld.compose(Z.position,Z.quaternion,Z.scale),Z.matrixWorldInverse.copy(Z.matrixWorld).invert(),At[10]===-1)Z.projectionMatrix.copy(it.projectionMatrix),Z.projectionMatrixInverse.copy(it.projectionMatrixInverse);else{const bt=Vt+Et,A=xe+Et,y=Gt-he,V=Wt+(ot-he),J=qt*xe/A*bt,tt=be*xe/A*bt;Z.projectionMatrix.makePerspective(y,V,J,tt,bt,A),Z.projectionMatrixInverse.copy(Z.projectionMatrix).invert()}}function rt(Z,it){it===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(it.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(r===null)return;let it=Z.near,Mt=Z.far;_.texture!==null&&(_.depthNear>0&&(it=_.depthNear),_.depthFar>0&&(Mt=_.depthFar)),x.near=C.near=R.near=it,x.far=C.far=R.far=Mt,(P!==x.near||O!==x.far)&&(r.updateRenderState({depthNear:x.near,depthFar:x.far}),P=x.near,O=x.far),R.layers.mask=Z.layers.mask|2,C.layers.mask=Z.layers.mask|4,x.layers.mask=R.layers.mask|C.layers.mask;const ot=Z.parent,At=x.cameras;rt(x,ot);for(let Dt=0;Dt<At.length;Dt++)rt(At[Dt],ot);At.length===2?X(x,R,C):x.projectionMatrix.copy(R.projectionMatrix),ft(Z,x,ot)};function ft(Z,it,Mt){Mt===null?Z.matrix.copy(it.matrixWorld):(Z.matrix.copy(Mt.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(it.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(it.projectionMatrix),Z.projectionMatrixInverse.copy(it.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=_s*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return x},this.getFoveation=function(){if(!(m===null&&f===null))return c},this.setFoveation=function(Z){c=Z,m!==null&&(m.fixedFoveation=Z),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Z)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(x)};let vt=null;function Lt(Z,it){if(h=it.getViewerPose(l||a),g=it,h!==null){const Mt=h.views;f!==null&&(t.setRenderTargetFramebuffer(E,f.framebuffer),t.setRenderTarget(E));let ot=!1;Mt.length!==x.cameras.length&&(x.cameras.length=0,ot=!0);for(let Dt=0;Dt<Mt.length;Dt++){const Vt=Mt[Dt];let xe=null;if(f!==null)xe=f.getViewport(Vt);else{const be=u.getViewSubImage(m,Vt);xe=be.viewport,Dt===0&&(t.setRenderTargetTextures(E,be.colorTexture,m.ignoreDepthValues?void 0:be.depthStencilTexture),t.setRenderTarget(E))}let qt=M[Dt];qt===void 0&&(qt=new Mn,qt.layers.enable(Dt),qt.viewport=new Me,M[Dt]=qt),qt.matrix.fromArray(Vt.transform.matrix),qt.matrix.decompose(qt.position,qt.quaternion,qt.scale),qt.projectionMatrix.fromArray(Vt.projectionMatrix),qt.projectionMatrixInverse.copy(qt.projectionMatrix).invert(),qt.viewport.set(xe.x,xe.y,xe.width,xe.height),Dt===0&&(x.matrix.copy(qt.matrix),x.matrix.decompose(x.position,x.quaternion,x.scale)),ot===!0&&x.cameras.push(qt)}const At=r.enabledFeatures;if(At&&At.includes("depth-sensing")){const Dt=u.getDepthInformation(Mt[0]);Dt&&Dt.isValid&&Dt.texture&&_.init(t,Dt,r.renderState)}}for(let Mt=0;Mt<S.length;Mt++){const ot=v[Mt],At=S[Mt];ot!==null&&At!==void 0&&At.update(ot,it,l||a)}vt&&vt(Z,it),it.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:it}),g=null}const se=new wu;se.setAnimationLoop(Lt),this.setAnimationLoop=function(Z){vt=Z},this.dispose=function(){}}}const Ui=new wn,J_=new ie;function Q_(n,t){function e(d,p){d.matrixAutoUpdate===!0&&d.updateMatrix(),p.value.copy(d.matrix)}function i(d,p){p.color.getRGB(d.fogColor.value,bu(n)),p.isFog?(d.fogNear.value=p.near,d.fogFar.value=p.far):p.isFogExp2&&(d.fogDensity.value=p.density)}function r(d,p,E,S,v){p.isMeshBasicMaterial||p.isMeshLambertMaterial?s(d,p):p.isMeshToonMaterial?(s(d,p),u(d,p)):p.isMeshPhongMaterial?(s(d,p),h(d,p)):p.isMeshStandardMaterial?(s(d,p),m(d,p),p.isMeshPhysicalMaterial&&f(d,p,v)):p.isMeshMatcapMaterial?(s(d,p),g(d,p)):p.isMeshDepthMaterial?s(d,p):p.isMeshDistanceMaterial?(s(d,p),_(d,p)):p.isMeshNormalMaterial?s(d,p):p.isLineBasicMaterial?(a(d,p),p.isLineDashedMaterial&&o(d,p)):p.isPointsMaterial?c(d,p,E,S):p.isSpriteMaterial?l(d,p):p.isShadowMaterial?(d.color.value.copy(p.color),d.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function s(d,p){d.opacity.value=p.opacity,p.color&&d.diffuse.value.copy(p.color),p.emissive&&d.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(d.map.value=p.map,e(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.bumpMap&&(d.bumpMap.value=p.bumpMap,e(p.bumpMap,d.bumpMapTransform),d.bumpScale.value=p.bumpScale,p.side===$e&&(d.bumpScale.value*=-1)),p.normalMap&&(d.normalMap.value=p.normalMap,e(p.normalMap,d.normalMapTransform),d.normalScale.value.copy(p.normalScale),p.side===$e&&d.normalScale.value.negate()),p.displacementMap&&(d.displacementMap.value=p.displacementMap,e(p.displacementMap,d.displacementMapTransform),d.displacementScale.value=p.displacementScale,d.displacementBias.value=p.displacementBias),p.emissiveMap&&(d.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,d.emissiveMapTransform)),p.specularMap&&(d.specularMap.value=p.specularMap,e(p.specularMap,d.specularMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest);const E=t.get(p),S=E.envMap,v=E.envMapRotation;S&&(d.envMap.value=S,Ui.copy(v),Ui.x*=-1,Ui.y*=-1,Ui.z*=-1,S.isCubeTexture&&S.isRenderTargetTexture===!1&&(Ui.y*=-1,Ui.z*=-1),d.envMapRotation.value.setFromMatrix4(J_.makeRotationFromEuler(Ui)),d.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=p.reflectivity,d.ior.value=p.ior,d.refractionRatio.value=p.refractionRatio),p.lightMap&&(d.lightMap.value=p.lightMap,d.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,d.lightMapTransform)),p.aoMap&&(d.aoMap.value=p.aoMap,d.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,d.aoMapTransform))}function a(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,p.map&&(d.map.value=p.map,e(p.map,d.mapTransform))}function o(d,p){d.dashSize.value=p.dashSize,d.totalSize.value=p.dashSize+p.gapSize,d.scale.value=p.scale}function c(d,p,E,S){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.size.value=p.size*E,d.scale.value=S*.5,p.map&&(d.map.value=p.map,e(p.map,d.uvTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function l(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.rotation.value=p.rotation,p.map&&(d.map.value=p.map,e(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function h(d,p){d.specular.value.copy(p.specular),d.shininess.value=Math.max(p.shininess,1e-4)}function u(d,p){p.gradientMap&&(d.gradientMap.value=p.gradientMap)}function m(d,p){d.metalness.value=p.metalness,p.metalnessMap&&(d.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,d.metalnessMapTransform)),d.roughness.value=p.roughness,p.roughnessMap&&(d.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,d.roughnessMapTransform)),p.envMap&&(d.envMapIntensity.value=p.envMapIntensity)}function f(d,p,E){d.ior.value=p.ior,p.sheen>0&&(d.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),d.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(d.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,d.sheenColorMapTransform)),p.sheenRoughnessMap&&(d.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,d.sheenRoughnessMapTransform))),p.clearcoat>0&&(d.clearcoat.value=p.clearcoat,d.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(d.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,d.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(d.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===$e&&d.clearcoatNormalScale.value.negate())),p.dispersion>0&&(d.dispersion.value=p.dispersion),p.iridescence>0&&(d.iridescence.value=p.iridescence,d.iridescenceIOR.value=p.iridescenceIOR,d.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(d.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,d.iridescenceMapTransform)),p.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),p.transmission>0&&(d.transmission.value=p.transmission,d.transmissionSamplerMap.value=E.texture,d.transmissionSamplerSize.value.set(E.width,E.height),p.transmissionMap&&(d.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,d.transmissionMapTransform)),d.thickness.value=p.thickness,p.thicknessMap&&(d.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=p.attenuationDistance,d.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(d.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(d.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=p.specularIntensity,d.specularColor.value.copy(p.specularColor),p.specularColorMap&&(d.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,d.specularColorMapTransform)),p.specularIntensityMap&&(d.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,d.specularIntensityMapTransform))}function g(d,p){p.matcap&&(d.matcap.value=p.matcap)}function _(d,p){const E=t.get(p).light;d.referencePosition.value.setFromMatrixPosition(E.matrixWorld),d.nearDistance.value=E.shadow.camera.near,d.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function tx(n,t,e,i){let r={},s={},a=[];const o=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(E,S){const v=S.program;i.uniformBlockBinding(E,v)}function l(E,S){let v=r[E.id];v===void 0&&(g(E),v=h(E),r[E.id]=v,E.addEventListener("dispose",d));const w=S.program;i.updateUBOMapping(E,w);const T=t.render.frame;s[E.id]!==T&&(m(E),s[E.id]=T)}function h(E){const S=u();E.__bindingPointIndex=S;const v=n.createBuffer(),w=E.__size,T=E.usage;return n.bindBuffer(n.UNIFORM_BUFFER,v),n.bufferData(n.UNIFORM_BUFFER,w,T),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,S,v),v}function u(){for(let E=0;E<o;E++)if(a.indexOf(E)===-1)return a.push(E),E;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function m(E){const S=r[E.id],v=E.uniforms,w=E.__cache;n.bindBuffer(n.UNIFORM_BUFFER,S);for(let T=0,R=v.length;T<R;T++){const C=Array.isArray(v[T])?v[T]:[v[T]];for(let M=0,x=C.length;M<x;M++){const P=C[M];if(f(P,T,M,w)===!0){const O=P.__offset,B=Array.isArray(P.value)?P.value:[P.value];let q=0;for(let Y=0;Y<B.length;Y++){const k=B[Y],K=_(k);typeof k=="number"||typeof k=="boolean"?(P.__data[0]=k,n.bufferSubData(n.UNIFORM_BUFFER,O+q,P.__data)):k.isMatrix3?(P.__data[0]=k.elements[0],P.__data[1]=k.elements[1],P.__data[2]=k.elements[2],P.__data[3]=0,P.__data[4]=k.elements[3],P.__data[5]=k.elements[4],P.__data[6]=k.elements[5],P.__data[7]=0,P.__data[8]=k.elements[6],P.__data[9]=k.elements[7],P.__data[10]=k.elements[8],P.__data[11]=0):(k.toArray(P.__data,q),q+=K.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,O,P.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(E,S,v,w){const T=E.value,R=S+"_"+v;if(w[R]===void 0)return typeof T=="number"||typeof T=="boolean"?w[R]=T:w[R]=T.clone(),!0;{const C=w[R];if(typeof T=="number"||typeof T=="boolean"){if(C!==T)return w[R]=T,!0}else if(C.equals(T)===!1)return C.copy(T),!0}return!1}function g(E){const S=E.uniforms;let v=0;const w=16;for(let R=0,C=S.length;R<C;R++){const M=Array.isArray(S[R])?S[R]:[S[R]];for(let x=0,P=M.length;x<P;x++){const O=M[x],B=Array.isArray(O.value)?O.value:[O.value];for(let q=0,Y=B.length;q<Y;q++){const k=B[q],K=_(k),X=v%w,rt=X%K.boundary,ft=X+rt;v+=rt,ft!==0&&w-ft<K.storage&&(v+=w-ft),O.__data=new Float32Array(K.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=v,v+=K.storage}}}const T=v%w;return T>0&&(v+=w-T),E.__size=v,E.__cache={},this}function _(E){const S={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(S.boundary=4,S.storage=4):E.isVector2?(S.boundary=8,S.storage=8):E.isVector3||E.isColor?(S.boundary=16,S.storage=12):E.isVector4?(S.boundary=16,S.storage=16):E.isMatrix3?(S.boundary=48,S.storage=48):E.isMatrix4?(S.boundary=64,S.storage=64):E.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",E),S}function d(E){const S=E.target;S.removeEventListener("dispose",d);const v=a.indexOf(S.__bindingPointIndex);a.splice(v,1),n.deleteBuffer(r[S.id]),delete r[S.id],delete s[S.id]}function p(){for(const E in r)n.deleteBuffer(r[E]);a=[],r={},s={}}return{bind:c,update:l,dispose:p}}class ex{constructor(t={}){const{canvas:e=Gd(),context:i=null,depth:r=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:m=!1}=t;this.isWebGLRenderer=!0;let f;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=i.getContextAttributes().alpha}else f=a;const g=new Uint32Array(4),_=new Int32Array(4);let d=null,p=null;const E=[],S=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=ln,this.toneMapping=vi,this.toneMappingExposure=1;const v=this;let w=!1,T=0,R=0,C=null,M=-1,x=null;const P=new Me,O=new Me;let B=null;const q=new Ot(0);let Y=0,k=e.width,K=e.height,X=1,rt=null,ft=null;const vt=new Me(0,0,k,K),Lt=new Me(0,0,k,K);let se=!1;const Z=new il;let it=!1,Mt=!1;const ot=new ie,At=new ie,Dt=new z,Vt=new Me,xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let qt=!1;function be(){return C===null?X:1}let F=i;function sn(b,U){return e.getContext(b,U)}try{const b={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Wc}`),e.addEventListener("webglcontextlost",Q,!1),e.addEventListener("webglcontextrestored",ut,!1),e.addEventListener("webglcontextcreationerror",lt,!1),F===null){const U="webgl2";if(F=sn(U,b),F===null)throw sn(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let Gt,Wt,Et,he,bt,A,y,V,J,tt,$,yt,ct,dt,jt,et,pt,wt,Rt,mt,Xt,zt,ae,I;function at(){Gt=new ag(F),Gt.init(),zt=new X_(F,Gt),Wt=new tg(F,Gt,t,zt),Et=new V_(F,Gt),Wt.reverseDepthBuffer&&m&&Et.buffers.depth.setReversed(!0),he=new lg(F),bt=new A_,A=new W_(F,Gt,Et,bt,Wt,zt,he),y=new ng(v),V=new sg(v),J=new gp(F),ae=new J0(F,J),tt=new og(F,J,he,ae),$=new ug(F,tt,J,he),Rt=new hg(F,Wt,A),et=new eg(bt),yt=new w_(v,y,V,Gt,Wt,ae,et),ct=new Q_(v,bt),dt=new C_,jt=new N_(Gt),wt=new K0(v,y,V,Et,$,f,c),pt=new k_(v,$,Wt),I=new tx(F,he,Wt,Et),mt=new Q0(F,Gt,he),Xt=new cg(F,Gt,he),he.programs=yt.programs,v.capabilities=Wt,v.extensions=Gt,v.properties=bt,v.renderLists=dt,v.shadowMap=pt,v.state=Et,v.info=he}at();const j=new K_(v,F);this.xr=j,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const b=Gt.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){const b=Gt.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return X},this.setPixelRatio=function(b){b!==void 0&&(X=b,this.setSize(k,K,!1))},this.getSize=function(b){return b.set(k,K)},this.setSize=function(b,U,G=!0){if(j.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=b,K=U,e.width=Math.floor(b*X),e.height=Math.floor(U*X),G===!0&&(e.style.width=b+"px",e.style.height=U+"px"),this.setViewport(0,0,b,U)},this.getDrawingBufferSize=function(b){return b.set(k*X,K*X).floor()},this.setDrawingBufferSize=function(b,U,G){k=b,K=U,X=G,e.width=Math.floor(b*G),e.height=Math.floor(U*G),this.setViewport(0,0,b,U)},this.getCurrentViewport=function(b){return b.copy(P)},this.getViewport=function(b){return b.copy(vt)},this.setViewport=function(b,U,G,W){b.isVector4?vt.set(b.x,b.y,b.z,b.w):vt.set(b,U,G,W),Et.viewport(P.copy(vt).multiplyScalar(X).round())},this.getScissor=function(b){return b.copy(Lt)},this.setScissor=function(b,U,G,W){b.isVector4?Lt.set(b.x,b.y,b.z,b.w):Lt.set(b,U,G,W),Et.scissor(O.copy(Lt).multiplyScalar(X).round())},this.getScissorTest=function(){return se},this.setScissorTest=function(b){Et.setScissorTest(se=b)},this.setOpaqueSort=function(b){rt=b},this.setTransparentSort=function(b){ft=b},this.getClearColor=function(b){return b.copy(wt.getClearColor())},this.setClearColor=function(){wt.setClearColor.apply(wt,arguments)},this.getClearAlpha=function(){return wt.getClearAlpha()},this.setClearAlpha=function(){wt.setClearAlpha.apply(wt,arguments)},this.clear=function(b=!0,U=!0,G=!0){let W=0;if(b){let N=!1;if(C!==null){const nt=C.texture.format;N=nt===Jc||nt===Kc||nt===Zc}if(N){const nt=C.texture.type,ht=nt===ei||nt===Xi||nt===gs||nt===Lr||nt===jc||nt===Yc,gt=wt.getClearColor(),_t=wt.getClearAlpha(),Pt=gt.r,Nt=gt.g,xt=gt.b;ht?(g[0]=Pt,g[1]=Nt,g[2]=xt,g[3]=_t,F.clearBufferuiv(F.COLOR,0,g)):(_[0]=Pt,_[1]=Nt,_[2]=xt,_[3]=_t,F.clearBufferiv(F.COLOR,0,_))}else W|=F.COLOR_BUFFER_BIT}U&&(W|=F.DEPTH_BUFFER_BIT),G&&(W|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",Q,!1),e.removeEventListener("webglcontextrestored",ut,!1),e.removeEventListener("webglcontextcreationerror",lt,!1),dt.dispose(),jt.dispose(),bt.dispose(),y.dispose(),V.dispose(),$.dispose(),ae.dispose(),I.dispose(),yt.dispose(),j.dispose(),j.removeEventListener("sessionstart",bl),j.removeEventListener("sessionend",El),Ri.stop()};function Q(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function ut(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;const b=he.autoReset,U=pt.enabled,G=pt.autoUpdate,W=pt.needsUpdate,N=pt.type;at(),he.autoReset=b,pt.enabled=U,pt.autoUpdate=G,pt.needsUpdate=W,pt.type=N}function lt(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Ut(b){const U=b.target;U.removeEventListener("dispose",Ut),ve(U)}function ve(b){Fe(b),bt.remove(b)}function Fe(b){const U=bt.get(b).programs;U!==void 0&&(U.forEach(function(G){yt.releaseProgram(G)}),b.isShaderMaterial&&yt.releaseShaderCache(b))}this.renderBufferDirect=function(b,U,G,W,N,nt){U===null&&(U=xe);const ht=N.isMesh&&N.matrixWorld.determinant()<0,gt=ff(b,U,G,W,N);Et.setMaterial(W,ht);let _t=G.index,Pt=1;if(W.wireframe===!0){if(_t=tt.getWireframeAttribute(G),_t===void 0)return;Pt=2}const Nt=G.drawRange,xt=G.attributes.position;let $t=Nt.start*Pt,oe=(Nt.start+Nt.count)*Pt;nt!==null&&($t=Math.max($t,nt.start*Pt),oe=Math.min(oe,(nt.start+nt.count)*Pt)),_t!==null?($t=Math.max($t,0),oe=Math.min(oe,_t.count)):xt!=null&&($t=Math.max($t,0),oe=Math.min(oe,xt.count));const ue=oe-$t;if(ue<0||ue===1/0)return;ae.setup(N,W,gt,G,_t);let qe,Jt=mt;if(_t!==null&&(qe=J.get(_t),Jt=Xt,Jt.setIndex(qe)),N.isMesh)W.wireframe===!0?(Et.setLineWidth(W.wireframeLinewidth*be()),Jt.setMode(F.LINES)):Jt.setMode(F.TRIANGLES);else if(N.isLine){let St=W.linewidth;St===void 0&&(St=1),Et.setLineWidth(St*be()),N.isLineSegments?Jt.setMode(F.LINES):N.isLineLoop?Jt.setMode(F.LINE_LOOP):Jt.setMode(F.LINE_STRIP)}else N.isPoints?Jt.setMode(F.POINTS):N.isSprite&&Jt.setMode(F.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)Jt.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(Gt.get("WEBGL_multi_draw"))Jt.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{const St=N._multiDrawStarts,zn=N._multiDrawCounts,Qt=N._multiDrawCount,mn=_t?J.get(_t).bytesPerElement:1,Qi=bt.get(W).currentProgram.getUniforms();for(let Ze=0;Ze<Qt;Ze++)Qi.setValue(F,"_gl_DrawID",Ze),Jt.render(St[Ze]/mn,zn[Ze])}else if(N.isInstancedMesh)Jt.renderInstances($t,ue,N.count);else if(G.isInstancedBufferGeometry){const St=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,zn=Math.min(G.instanceCount,St);Jt.renderInstances($t,ue,zn)}else Jt.render($t,ue)};function te(b,U,G){b.transparent===!0&&b.side===qn&&b.forceSinglePass===!1?(b.side=$e,b.needsUpdate=!0,Os(b,U,G),b.side=Si,b.needsUpdate=!0,Os(b,U,G),b.side=qn):Os(b,U,G)}this.compile=function(b,U,G=null){G===null&&(G=b),p=jt.get(G),p.init(U),S.push(p),G.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),b!==G&&b.traverseVisible(function(N){N.isLight&&N.layers.test(U.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();const W=new Set;return b.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;const nt=N.material;if(nt)if(Array.isArray(nt))for(let ht=0;ht<nt.length;ht++){const gt=nt[ht];te(gt,G,N),W.add(gt)}else te(nt,G,N),W.add(nt)}),S.pop(),p=null,W},this.compileAsync=function(b,U,G=null){const W=this.compile(b,U,G);return new Promise(N=>{function nt(){if(W.forEach(function(ht){bt.get(ht).currentProgram.isReady()&&W.delete(ht)}),W.size===0){N(b);return}setTimeout(nt,10)}Gt.get("KHR_parallel_shader_compile")!==null?nt():setTimeout(nt,10)})};let pn=null;function On(b){pn&&pn(b)}function bl(){Ri.stop()}function El(){Ri.start()}const Ri=new wu;Ri.setAnimationLoop(On),typeof self<"u"&&Ri.setContext(self),this.setAnimationLoop=function(b){pn=b,j.setAnimationLoop(b),b===null?Ri.stop():Ri.start()},j.addEventListener("sessionstart",bl),j.addEventListener("sessionend",El),this.render=function(b,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),j.enabled===!0&&j.isPresenting===!0&&(j.cameraAutoUpdate===!0&&j.updateCamera(U),U=j.getCamera()),b.isScene===!0&&b.onBeforeRender(v,b,U,C),p=jt.get(b,S.length),p.init(U),S.push(p),At.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),Z.setFromProjectionMatrix(At),Mt=this.localClippingEnabled,it=et.init(this.clippingPlanes,Mt),d=dt.get(b,E.length),d.init(),E.push(d),j.enabled===!0&&j.isPresenting===!0){const nt=v.xr.getDepthSensingMesh();nt!==null&&to(nt,U,-1/0,v.sortObjects)}to(b,U,0,v.sortObjects),d.finish(),v.sortObjects===!0&&d.sort(rt,ft),qt=j.enabled===!1||j.isPresenting===!1||j.hasDepthSensing()===!1,qt&&wt.addToRenderList(d,b),this.info.render.frame++,it===!0&&et.beginShadows();const G=p.state.shadowsArray;pt.render(G,b,U),it===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();const W=d.opaque,N=d.transmissive;if(p.setupLights(),U.isArrayCamera){const nt=U.cameras;if(N.length>0)for(let ht=0,gt=nt.length;ht<gt;ht++){const _t=nt[ht];wl(W,N,b,_t)}qt&&wt.render(b);for(let ht=0,gt=nt.length;ht<gt;ht++){const _t=nt[ht];Tl(d,b,_t,_t.viewport)}}else N.length>0&&wl(W,N,b,U),qt&&wt.render(b),Tl(d,b,U);C!==null&&(A.updateMultisampleRenderTarget(C),A.updateRenderTargetMipmap(C)),b.isScene===!0&&b.onAfterRender(v,b,U),ae.resetDefaultState(),M=-1,x=null,S.pop(),S.length>0?(p=S[S.length-1],it===!0&&et.setGlobalState(v.clippingPlanes,p.state.camera)):p=null,E.pop(),E.length>0?d=E[E.length-1]:d=null};function to(b,U,G,W){if(b.visible===!1)return;if(b.layers.test(U.layers)){if(b.isGroup)G=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(U);else if(b.isLight)p.pushLight(b),b.castShadow&&p.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||Z.intersectsSprite(b)){W&&Vt.setFromMatrixPosition(b.matrixWorld).applyMatrix4(At);const ht=$.update(b),gt=b.material;gt.visible&&d.push(b,ht,gt,G,Vt.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||Z.intersectsObject(b))){const ht=$.update(b),gt=b.material;if(W&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Vt.copy(b.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),Vt.copy(ht.boundingSphere.center)),Vt.applyMatrix4(b.matrixWorld).applyMatrix4(At)),Array.isArray(gt)){const _t=ht.groups;for(let Pt=0,Nt=_t.length;Pt<Nt;Pt++){const xt=_t[Pt],$t=gt[xt.materialIndex];$t&&$t.visible&&d.push(b,ht,$t,G,Vt.z,xt)}}else gt.visible&&d.push(b,ht,gt,G,Vt.z,null)}}const nt=b.children;for(let ht=0,gt=nt.length;ht<gt;ht++)to(nt[ht],U,G,W)}function Tl(b,U,G,W){const N=b.opaque,nt=b.transmissive,ht=b.transparent;p.setupLightsView(G),it===!0&&et.setGlobalState(v.clippingPlanes,G),W&&Et.viewport(P.copy(W)),N.length>0&&Fs(N,U,G),nt.length>0&&Fs(nt,U,G),ht.length>0&&Fs(ht,U,G),Et.buffers.depth.setTest(!0),Et.buffers.depth.setMask(!0),Et.buffers.color.setMask(!0),Et.setPolygonOffset(!1)}function wl(b,U,G,W){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[W.id]===void 0&&(p.state.transmissionRenderTarget[W.id]=new qi(1,1,{generateMipmaps:!0,type:Gt.has("EXT_color_buffer_half_float")||Gt.has("EXT_color_buffer_float")?Cs:ei,minFilter:Hi,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Yt.workingColorSpace}));const nt=p.state.transmissionRenderTarget[W.id],ht=W.viewport||P;nt.setSize(ht.z,ht.w);const gt=v.getRenderTarget();v.setRenderTarget(nt),v.getClearColor(q),Y=v.getClearAlpha(),Y<1&&v.setClearColor(16777215,.5),v.clear(),qt&&wt.render(G);const _t=v.toneMapping;v.toneMapping=vi;const Pt=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),p.setupLightsView(W),it===!0&&et.setGlobalState(v.clippingPlanes,W),Fs(b,G,W),A.updateMultisampleRenderTarget(nt),A.updateRenderTargetMipmap(nt),Gt.has("WEBGL_multisampled_render_to_texture")===!1){let Nt=!1;for(let xt=0,$t=U.length;xt<$t;xt++){const oe=U[xt],ue=oe.object,qe=oe.geometry,Jt=oe.material,St=oe.group;if(Jt.side===qn&&ue.layers.test(W.layers)){const zn=Jt.side;Jt.side=$e,Jt.needsUpdate=!0,Al(ue,G,W,qe,Jt,St),Jt.side=zn,Jt.needsUpdate=!0,Nt=!0}}Nt===!0&&(A.updateMultisampleRenderTarget(nt),A.updateRenderTargetMipmap(nt))}v.setRenderTarget(gt),v.setClearColor(q,Y),Pt!==void 0&&(W.viewport=Pt),v.toneMapping=_t}function Fs(b,U,G){const W=U.isScene===!0?U.overrideMaterial:null;for(let N=0,nt=b.length;N<nt;N++){const ht=b[N],gt=ht.object,_t=ht.geometry,Pt=W===null?ht.material:W,Nt=ht.group;gt.layers.test(G.layers)&&Al(gt,U,G,_t,Pt,Nt)}}function Al(b,U,G,W,N,nt){b.onBeforeRender(v,U,G,W,N,nt),b.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),N.onBeforeRender(v,U,G,W,b,nt),N.transparent===!0&&N.side===qn&&N.forceSinglePass===!1?(N.side=$e,N.needsUpdate=!0,v.renderBufferDirect(G,U,W,N,b,nt),N.side=Si,N.needsUpdate=!0,v.renderBufferDirect(G,U,W,N,b,nt),N.side=qn):v.renderBufferDirect(G,U,W,N,b,nt),b.onAfterRender(v,U,G,W,N,nt)}function Os(b,U,G){U.isScene!==!0&&(U=xe);const W=bt.get(b),N=p.state.lights,nt=p.state.shadowsArray,ht=N.state.version,gt=yt.getParameters(b,N.state,nt,U,G),_t=yt.getProgramCacheKey(gt);let Pt=W.programs;W.environment=b.isMeshStandardMaterial?U.environment:null,W.fog=U.fog,W.envMap=(b.isMeshStandardMaterial?V:y).get(b.envMap||W.environment),W.envMapRotation=W.environment!==null&&b.envMap===null?U.environmentRotation:b.envMapRotation,Pt===void 0&&(b.addEventListener("dispose",Ut),Pt=new Map,W.programs=Pt);let Nt=Pt.get(_t);if(Nt!==void 0){if(W.currentProgram===Nt&&W.lightsStateVersion===ht)return Cl(b,gt),Nt}else gt.uniforms=yt.getUniforms(b),b.onBeforeCompile(gt,v),Nt=yt.acquireProgram(gt,_t),Pt.set(_t,Nt),W.uniforms=gt.uniforms;const xt=W.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(xt.clippingPlanes=et.uniform),Cl(b,gt),W.needsLights=pf(b),W.lightsStateVersion=ht,W.needsLights&&(xt.ambientLightColor.value=N.state.ambient,xt.lightProbe.value=N.state.probe,xt.directionalLights.value=N.state.directional,xt.directionalLightShadows.value=N.state.directionalShadow,xt.spotLights.value=N.state.spot,xt.spotLightShadows.value=N.state.spotShadow,xt.rectAreaLights.value=N.state.rectArea,xt.ltc_1.value=N.state.rectAreaLTC1,xt.ltc_2.value=N.state.rectAreaLTC2,xt.pointLights.value=N.state.point,xt.pointLightShadows.value=N.state.pointShadow,xt.hemisphereLights.value=N.state.hemi,xt.directionalShadowMap.value=N.state.directionalShadowMap,xt.directionalShadowMatrix.value=N.state.directionalShadowMatrix,xt.spotShadowMap.value=N.state.spotShadowMap,xt.spotLightMatrix.value=N.state.spotLightMatrix,xt.spotLightMap.value=N.state.spotLightMap,xt.pointShadowMap.value=N.state.pointShadowMap,xt.pointShadowMatrix.value=N.state.pointShadowMatrix),W.currentProgram=Nt,W.uniformsList=null,Nt}function Rl(b){if(b.uniformsList===null){const U=b.currentProgram.getUniforms();b.uniformsList=ya.seqWithValue(U.seq,b.uniforms)}return b.uniformsList}function Cl(b,U){const G=bt.get(b);G.outputColorSpace=U.outputColorSpace,G.batching=U.batching,G.batchingColor=U.batchingColor,G.instancing=U.instancing,G.instancingColor=U.instancingColor,G.instancingMorph=U.instancingMorph,G.skinning=U.skinning,G.morphTargets=U.morphTargets,G.morphNormals=U.morphNormals,G.morphColors=U.morphColors,G.morphTargetsCount=U.morphTargetsCount,G.numClippingPlanes=U.numClippingPlanes,G.numIntersection=U.numClipIntersection,G.vertexAlphas=U.vertexAlphas,G.vertexTangents=U.vertexTangents,G.toneMapping=U.toneMapping}function ff(b,U,G,W,N){U.isScene!==!0&&(U=xe),A.resetTextureUnits();const nt=U.fog,ht=W.isMeshStandardMaterial?U.environment:null,gt=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Fr,_t=(W.isMeshStandardMaterial?V:y).get(W.envMap||ht),Pt=W.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Nt=!!G.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),xt=!!G.morphAttributes.position,$t=!!G.morphAttributes.normal,oe=!!G.morphAttributes.color;let ue=vi;W.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(ue=v.toneMapping);const qe=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Jt=qe!==void 0?qe.length:0,St=bt.get(W),zn=p.state.lights;if(it===!0&&(Mt===!0||b!==x)){const an=b===x&&W.id===M;et.setState(W,b,an)}let Qt=!1;W.version===St.__version?(St.needsLights&&St.lightsStateVersion!==zn.state.version||St.outputColorSpace!==gt||N.isBatchedMesh&&St.batching===!1||!N.isBatchedMesh&&St.batching===!0||N.isBatchedMesh&&St.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&St.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&St.instancing===!1||!N.isInstancedMesh&&St.instancing===!0||N.isSkinnedMesh&&St.skinning===!1||!N.isSkinnedMesh&&St.skinning===!0||N.isInstancedMesh&&St.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&St.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&St.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&St.instancingMorph===!1&&N.morphTexture!==null||St.envMap!==_t||W.fog===!0&&St.fog!==nt||St.numClippingPlanes!==void 0&&(St.numClippingPlanes!==et.numPlanes||St.numIntersection!==et.numIntersection)||St.vertexAlphas!==Pt||St.vertexTangents!==Nt||St.morphTargets!==xt||St.morphNormals!==$t||St.morphColors!==oe||St.toneMapping!==ue||St.morphTargetsCount!==Jt)&&(Qt=!0):(Qt=!0,St.__version=W.version);let mn=St.currentProgram;Qt===!0&&(mn=Os(W,U,N));let Qi=!1,Ze=!1,Yr=!1;const fe=mn.getUniforms(),Rn=St.uniforms;if(Et.useProgram(mn.program)&&(Qi=!0,Ze=!0,Yr=!0),W.id!==M&&(M=W.id,Ze=!0),Qi||x!==b){Et.buffers.depth.getReversed()?(ot.copy(b.projectionMatrix),Xd(ot),qd(ot),fe.setValue(F,"projectionMatrix",ot)):fe.setValue(F,"projectionMatrix",b.projectionMatrix),fe.setValue(F,"viewMatrix",b.matrixWorldInverse);const ri=fe.map.cameraPosition;ri!==void 0&&ri.setValue(F,Dt.setFromMatrixPosition(b.matrixWorld)),Wt.logarithmicDepthBuffer&&fe.setValue(F,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&fe.setValue(F,"isOrthographic",b.isOrthographicCamera===!0),x!==b&&(x=b,Ze=!0,Yr=!0)}if(N.isSkinnedMesh){fe.setOptional(F,N,"bindMatrix"),fe.setOptional(F,N,"bindMatrixInverse");const an=N.skeleton;an&&(an.boneTexture===null&&an.computeBoneTexture(),fe.setValue(F,"boneTexture",an.boneTexture,A))}N.isBatchedMesh&&(fe.setOptional(F,N,"batchingTexture"),fe.setValue(F,"batchingTexture",N._matricesTexture,A),fe.setOptional(F,N,"batchingIdTexture"),fe.setValue(F,"batchingIdTexture",N._indirectTexture,A),fe.setOptional(F,N,"batchingColorTexture"),N._colorsTexture!==null&&fe.setValue(F,"batchingColorTexture",N._colorsTexture,A));const $r=G.morphAttributes;if(($r.position!==void 0||$r.normal!==void 0||$r.color!==void 0)&&Rt.update(N,G,mn),(Ze||St.receiveShadow!==N.receiveShadow)&&(St.receiveShadow=N.receiveShadow,fe.setValue(F,"receiveShadow",N.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(Rn.envMap.value=_t,Rn.flipEnvMap.value=_t.isCubeTexture&&_t.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&U.environment!==null&&(Rn.envMapIntensity.value=U.environmentIntensity),Ze&&(fe.setValue(F,"toneMappingExposure",v.toneMappingExposure),St.needsLights&&df(Rn,Yr),nt&&W.fog===!0&&ct.refreshFogUniforms(Rn,nt),ct.refreshMaterialUniforms(Rn,W,X,K,p.state.transmissionRenderTarget[b.id]),ya.upload(F,Rl(St),Rn,A)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(ya.upload(F,Rl(St),Rn,A),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&fe.setValue(F,"center",N.center),fe.setValue(F,"modelViewMatrix",N.modelViewMatrix),fe.setValue(F,"normalMatrix",N.normalMatrix),fe.setValue(F,"modelMatrix",N.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){const an=W.uniformsGroups;for(let ri=0,si=an.length;ri<si;ri++){const Pl=an[ri];I.update(Pl,mn),I.bind(Pl,mn)}}return mn}function df(b,U){b.ambientLightColor.needsUpdate=U,b.lightProbe.needsUpdate=U,b.directionalLights.needsUpdate=U,b.directionalLightShadows.needsUpdate=U,b.pointLights.needsUpdate=U,b.pointLightShadows.needsUpdate=U,b.spotLights.needsUpdate=U,b.spotLightShadows.needsUpdate=U,b.rectAreaLights.needsUpdate=U,b.hemisphereLights.needsUpdate=U}function pf(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return R},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(b,U,G){bt.get(b.texture).__webglTexture=U,bt.get(b.depthTexture).__webglTexture=G;const W=bt.get(b);W.__hasExternalTextures=!0,W.__autoAllocateDepthBuffer=G===void 0,W.__autoAllocateDepthBuffer||Gt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,U){const G=bt.get(b);G.__webglFramebuffer=U,G.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(b,U=0,G=0){C=b,T=U,R=G;let W=!0,N=null,nt=!1,ht=!1;if(b){const _t=bt.get(b);if(_t.__useDefaultFramebuffer!==void 0)Et.bindFramebuffer(F.FRAMEBUFFER,null),W=!1;else if(_t.__webglFramebuffer===void 0)A.setupRenderTarget(b);else if(_t.__hasExternalTextures)A.rebindTextures(b,bt.get(b.texture).__webglTexture,bt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){const xt=b.depthTexture;if(_t.__boundDepthTexture!==xt){if(xt!==null&&bt.has(xt)&&(b.width!==xt.image.width||b.height!==xt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(b)}}const Pt=b.texture;(Pt.isData3DTexture||Pt.isDataArrayTexture||Pt.isCompressedArrayTexture)&&(ht=!0);const Nt=bt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Nt[U])?N=Nt[U][G]:N=Nt[U],nt=!0):b.samples>0&&A.useMultisampledRTT(b)===!1?N=bt.get(b).__webglMultisampledFramebuffer:Array.isArray(Nt)?N=Nt[G]:N=Nt,P.copy(b.viewport),O.copy(b.scissor),B=b.scissorTest}else P.copy(vt).multiplyScalar(X).floor(),O.copy(Lt).multiplyScalar(X).floor(),B=se;if(Et.bindFramebuffer(F.FRAMEBUFFER,N)&&W&&Et.drawBuffers(b,N),Et.viewport(P),Et.scissor(O),Et.setScissorTest(B),nt){const _t=bt.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+U,_t.__webglTexture,G)}else if(ht){const _t=bt.get(b.texture),Pt=U||0;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,_t.__webglTexture,G||0,Pt)}M=-1},this.readRenderTargetPixels=function(b,U,G,W,N,nt,ht){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=bt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&ht!==void 0&&(gt=gt[ht]),gt){Et.bindFramebuffer(F.FRAMEBUFFER,gt);try{const _t=b.texture,Pt=_t.format,Nt=_t.type;if(!Wt.textureFormatReadable(Pt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Wt.textureTypeReadable(Nt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=b.width-W&&G>=0&&G<=b.height-N&&F.readPixels(U,G,W,N,zt.convert(Pt),zt.convert(Nt),nt)}finally{const _t=C!==null?bt.get(C).__webglFramebuffer:null;Et.bindFramebuffer(F.FRAMEBUFFER,_t)}}},this.readRenderTargetPixelsAsync=async function(b,U,G,W,N,nt,ht){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=bt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&ht!==void 0&&(gt=gt[ht]),gt){const _t=b.texture,Pt=_t.format,Nt=_t.type;if(!Wt.textureFormatReadable(Pt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Wt.textureTypeReadable(Nt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=b.width-W&&G>=0&&G<=b.height-N){Et.bindFramebuffer(F.FRAMEBUFFER,gt);const xt=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,xt),F.bufferData(F.PIXEL_PACK_BUFFER,nt.byteLength,F.STREAM_READ),F.readPixels(U,G,W,N,zt.convert(Pt),zt.convert(Nt),0);const $t=C!==null?bt.get(C).__webglFramebuffer:null;Et.bindFramebuffer(F.FRAMEBUFFER,$t);const oe=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Wd(F,oe,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,xt),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,nt),F.deleteBuffer(xt),F.deleteSync(oe),nt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(b,U=null,G=0){b.isTexture!==!0&&(is("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,b=arguments[1]);const W=Math.pow(2,-G),N=Math.floor(b.image.width*W),nt=Math.floor(b.image.height*W),ht=U!==null?U.x:0,gt=U!==null?U.y:0;A.setTexture2D(b,0),F.copyTexSubImage2D(F.TEXTURE_2D,G,0,0,ht,gt,N,nt),Et.unbindTexture()},this.copyTextureToTexture=function(b,U,G=null,W=null,N=0){b.isTexture!==!0&&(is("WebGLRenderer: copyTextureToTexture function signature has changed."),W=arguments[0]||null,b=arguments[1],U=arguments[2],N=arguments[3]||0,G=null);let nt,ht,gt,_t,Pt,Nt,xt,$t,oe;const ue=b.isCompressedTexture?b.mipmaps[N]:b.image;G!==null?(nt=G.max.x-G.min.x,ht=G.max.y-G.min.y,gt=G.isBox3?G.max.z-G.min.z:1,_t=G.min.x,Pt=G.min.y,Nt=G.isBox3?G.min.z:0):(nt=ue.width,ht=ue.height,gt=ue.depth||1,_t=0,Pt=0,Nt=0),W!==null?(xt=W.x,$t=W.y,oe=W.z):(xt=0,$t=0,oe=0);const qe=zt.convert(U.format),Jt=zt.convert(U.type);let St;U.isData3DTexture?(A.setTexture3D(U,0),St=F.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(A.setTexture2DArray(U,0),St=F.TEXTURE_2D_ARRAY):(A.setTexture2D(U,0),St=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,U.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,U.unpackAlignment);const zn=F.getParameter(F.UNPACK_ROW_LENGTH),Qt=F.getParameter(F.UNPACK_IMAGE_HEIGHT),mn=F.getParameter(F.UNPACK_SKIP_PIXELS),Qi=F.getParameter(F.UNPACK_SKIP_ROWS),Ze=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,ue.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ue.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,_t),F.pixelStorei(F.UNPACK_SKIP_ROWS,Pt),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Nt);const Yr=b.isDataArrayTexture||b.isData3DTexture,fe=U.isDataArrayTexture||U.isData3DTexture;if(b.isRenderTargetTexture||b.isDepthTexture){const Rn=bt.get(b),$r=bt.get(U),an=bt.get(Rn.__renderTarget),ri=bt.get($r.__renderTarget);Et.bindFramebuffer(F.READ_FRAMEBUFFER,an.__webglFramebuffer),Et.bindFramebuffer(F.DRAW_FRAMEBUFFER,ri.__webglFramebuffer);for(let si=0;si<gt;si++)Yr&&F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,bt.get(b).__webglTexture,N,Nt+si),b.isDepthTexture?(fe&&F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,bt.get(U).__webglTexture,N,oe+si),F.blitFramebuffer(_t,Pt,nt,ht,xt,$t,nt,ht,F.DEPTH_BUFFER_BIT,F.NEAREST)):fe?F.copyTexSubImage3D(St,N,xt,$t,oe+si,_t,Pt,nt,ht):F.copyTexSubImage2D(St,N,xt,$t,oe+si,_t,Pt,nt,ht);Et.bindFramebuffer(F.READ_FRAMEBUFFER,null),Et.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else fe?b.isDataTexture||b.isData3DTexture?F.texSubImage3D(St,N,xt,$t,oe,nt,ht,gt,qe,Jt,ue.data):U.isCompressedArrayTexture?F.compressedTexSubImage3D(St,N,xt,$t,oe,nt,ht,gt,qe,ue.data):F.texSubImage3D(St,N,xt,$t,oe,nt,ht,gt,qe,Jt,ue):b.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,N,xt,$t,nt,ht,qe,Jt,ue.data):b.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,N,xt,$t,ue.width,ue.height,qe,ue.data):F.texSubImage2D(F.TEXTURE_2D,N,xt,$t,nt,ht,qe,Jt,ue);F.pixelStorei(F.UNPACK_ROW_LENGTH,zn),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Qt),F.pixelStorei(F.UNPACK_SKIP_PIXELS,mn),F.pixelStorei(F.UNPACK_SKIP_ROWS,Qi),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Ze),N===0&&U.generateMipmaps&&F.generateMipmap(St),Et.unbindTexture()},this.copyTextureToTexture3D=function(b,U,G=null,W=null,N=0){return b.isTexture!==!0&&(is("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,W=arguments[1]||null,b=arguments[2],U=arguments[3],N=arguments[4]||0),is('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(b,U,G,W,N)},this.initRenderTarget=function(b){bt.get(b).__webglFramebuffer===void 0&&A.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?A.setTextureCube(b,0):b.isData3DTexture?A.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?A.setTexture2DArray(b,0):A.setTexture2D(b,0),Et.unbindTexture()},this.resetState=function(){T=0,R=0,C=null,Et.reset(),ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return jn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Yt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Yt._getUnpackColorSpace()}}class nx extends ye{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wn,this.environmentIntensity=1,this.environmentRotation=new wn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class ix extends Xe{constructor(t=null,e=1,i=1,r,s,a,o,c,l=rn,h=rn,u,m){super(null,a,o,c,l,h,r,s,u,m),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Lh extends un{constructor(t,e,i,r=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const mr=new ie,Dh=new ie,aa=[],Ih=new Zi,rx=new ie,ts=new ge,es=new Ki;class Ya extends ge{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Lh(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let r=0;r<i;r++)this.setMatrixAt(r,rx)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Zi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,mr),Ih.copy(t.boundingBox).applyMatrix4(mr),this.boundingBox.union(Ih)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ki),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,mr),es.copy(t.boundingSphere).applyMatrix4(mr),this.boundingSphere.union(es)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,r=this.morphTexture.source.data.data,s=i.length+1,a=t*s+1;for(let o=0;o<i.length;o++)i[o]=r[a+o]}raycast(t,e){const i=this.matrixWorld,r=this.count;if(ts.geometry=this.geometry,ts.material=this.material,ts.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),es.copy(this.boundingSphere),es.applyMatrix4(i),t.ray.intersectsSphere(es)!==!1))for(let s=0;s<r;s++){this.getMatrixAt(s,mr),Dh.multiplyMatrices(i,mr),ts.matrixWorld=Dh,ts.raycast(t,aa);for(let a=0,o=aa.length;a<o;a++){const c=aa[a];c.instanceId=s,c.object=this,e.push(c)}aa.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Lh(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const i=e.morphTargetInfluences,r=i.length+1;this.morphTexture===null&&(this.morphTexture=new ix(new Float32Array(r*this.count),r,this.count,$c,Un));const s=this.morphTexture.source.data.data;let a=0;for(let l=0;l<i.length;l++)a+=i[l];const o=this.geometry.morphTargetsRelative?1:1-a,c=r*t;s[c]=o,s.set(i,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class al extends wi{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Ot(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const Pa=new z,La=new z,Uh=new ie,ns=new qa,oa=new Ki,Lo=new z,Nh=new z;class sx extends ye{constructor(t=new Le,e=new al){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let r=1,s=e.count;r<s;r++)Pa.fromBufferAttribute(e,r-1),La.fromBufferAttribute(e,r),i[r]=i[r-1],i[r]+=Pa.distanceTo(La);t.setAttribute("lineDistance",new _e(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,s=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),oa.copy(i.boundingSphere),oa.applyMatrix4(r),oa.radius+=s,t.ray.intersectsSphere(oa)===!1)return;Uh.copy(r).invert(),ns.copy(t.ray).applyMatrix4(Uh);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=this.isLineSegments?2:1,h=i.index,m=i.attributes.position;if(h!==null){const f=Math.max(0,a.start),g=Math.min(h.count,a.start+a.count);for(let _=f,d=g-1;_<d;_+=l){const p=h.getX(_),E=h.getX(_+1),S=ca(this,t,ns,c,p,E);S&&e.push(S)}if(this.isLineLoop){const _=h.getX(g-1),d=h.getX(f),p=ca(this,t,ns,c,_,d);p&&e.push(p)}}else{const f=Math.max(0,a.start),g=Math.min(m.count,a.start+a.count);for(let _=f,d=g-1;_<d;_+=l){const p=ca(this,t,ns,c,_,_+1);p&&e.push(p)}if(this.isLineLoop){const _=ca(this,t,ns,c,g-1,f);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function ca(n,t,e,i,r,s){const a=n.geometry.attributes.position;if(Pa.fromBufferAttribute(a,r),La.fromBufferAttribute(a,s),e.distanceSqToSegment(Pa,La,Lo,Nh)>i)return;Lo.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(Lo);if(!(c<t.near||c>t.far))return{distance:c,point:Nh.clone().applyMatrix4(n.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:n}}class Du extends sx{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}}class Iu extends wi{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Ot(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const Fh=new ie,Tc=new qa,la=new Ki,ha=new z;class ax extends ye{constructor(t=new Le,e=new Iu){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const i=this.geometry,r=this.matrixWorld,s=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),la.copy(i.boundingSphere),la.applyMatrix4(r),la.radius+=s,t.ray.intersectsSphere(la)===!1)return;Fh.copy(r).invert(),Tc.copy(t.ray).applyMatrix4(Fh);const o=s/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=i.index,u=i.attributes.position;if(l!==null){const m=Math.max(0,a.start),f=Math.min(l.count,a.start+a.count);for(let g=m,_=f;g<_;g++){const d=l.getX(g);ha.fromBufferAttribute(u,d),Oh(ha,d,c,r,t,e,this)}}else{const m=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let g=m,_=f;g<_;g++)ha.fromBufferAttribute(u,g),Oh(ha,g,c,r,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const r=e[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=r.length;s<a;s++){const o=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}}function Oh(n,t,e,i,r,s,a){const o=Tc.distanceSqToPoint(n);if(o<e){const c=new z;Tc.closestPointToPoint(n,c),c.applyMatrix4(i);const l=r.ray.origin.distanceTo(c);if(l<r.near||l>r.far)return;s.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}class ol extends Le{constructor(t=1,e=32,i=0,r=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:r},e=Math.max(3,e);const s=[],a=[],o=[],c=[],l=new z,h=new kt;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let u=0,m=3;u<=e;u++,m+=3){const f=i+u/e*r;l.x=t*Math.cos(f),l.y=t*Math.sin(f),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[m]/t+1)/2,h.y=(a[m+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new _e(a,3)),this.setAttribute("normal",new _e(o,3)),this.setAttribute("uv",new _e(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ol(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class Ls extends Le{constructor(t=1,e=1,i=1,r=32,s=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:r,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:c};const l=this;r=Math.floor(r),s=Math.floor(s);const h=[],u=[],m=[],f=[];let g=0;const _=[],d=i/2;let p=0;E(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new _e(u,3)),this.setAttribute("normal",new _e(m,3)),this.setAttribute("uv",new _e(f,2));function E(){const v=new z,w=new z;let T=0;const R=(e-t)/i;for(let C=0;C<=s;C++){const M=[],x=C/s,P=x*(e-t)+t;for(let O=0;O<=r;O++){const B=O/r,q=B*c+o,Y=Math.sin(q),k=Math.cos(q);w.x=P*Y,w.y=-x*i+d,w.z=P*k,u.push(w.x,w.y,w.z),v.set(Y,R,k).normalize(),m.push(v.x,v.y,v.z),f.push(B,1-x),M.push(g++)}_.push(M)}for(let C=0;C<r;C++)for(let M=0;M<s;M++){const x=_[M][C],P=_[M+1][C],O=_[M+1][C+1],B=_[M][C+1];(t>0||M!==0)&&(h.push(x,P,B),T+=3),(e>0||M!==s-1)&&(h.push(P,O,B),T+=3)}l.addGroup(p,T,0),p+=T}function S(v){const w=g,T=new kt,R=new z;let C=0;const M=v===!0?t:e,x=v===!0?1:-1;for(let O=1;O<=r;O++)u.push(0,d*x,0),m.push(0,x,0),f.push(.5,.5),g++;const P=g;for(let O=0;O<=r;O++){const q=O/r*c+o,Y=Math.cos(q),k=Math.sin(q);R.x=M*k,R.y=d*x,R.z=M*Y,u.push(R.x,R.y,R.z),m.push(0,x,0),T.x=Y*.5+.5,T.y=k*.5*x+.5,f.push(T.x,T.y),g++}for(let O=0;O<r;O++){const B=w+O,q=P+O;v===!0?h.push(q,q+1,B):h.push(q+1,q,B),C+=3}l.addGroup(p,C,v===!0?1:2),p+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ls(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Ji extends Ls{constructor(t=1,e=1,i=32,r=1,s=!1,a=0,o=Math.PI*2){super(0,t,e,i,r,s,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:r,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(t){return new Ji(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class cl extends Le{constructor(t=[],e=[],i=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:r};const s=[],a=[];o(r),l(i),h(),this.setAttribute("position",new _e(s,3)),this.setAttribute("normal",new _e(s.slice(),3)),this.setAttribute("uv",new _e(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(E){const S=new z,v=new z,w=new z;for(let T=0;T<e.length;T+=3)f(e[T+0],S),f(e[T+1],v),f(e[T+2],w),c(S,v,w,E)}function c(E,S,v,w){const T=w+1,R=[];for(let C=0;C<=T;C++){R[C]=[];const M=E.clone().lerp(v,C/T),x=S.clone().lerp(v,C/T),P=T-C;for(let O=0;O<=P;O++)O===0&&C===T?R[C][O]=M:R[C][O]=M.clone().lerp(x,O/P)}for(let C=0;C<T;C++)for(let M=0;M<2*(T-C)-1;M++){const x=Math.floor(M/2);M%2===0?(m(R[C][x+1]),m(R[C+1][x]),m(R[C][x])):(m(R[C][x+1]),m(R[C+1][x+1]),m(R[C+1][x]))}}function l(E){const S=new z;for(let v=0;v<s.length;v+=3)S.x=s[v+0],S.y=s[v+1],S.z=s[v+2],S.normalize().multiplyScalar(E),s[v+0]=S.x,s[v+1]=S.y,s[v+2]=S.z}function h(){const E=new z;for(let S=0;S<s.length;S+=3){E.x=s[S+0],E.y=s[S+1],E.z=s[S+2];const v=d(E)/2/Math.PI+.5,w=p(E)/Math.PI+.5;a.push(v,1-w)}g(),u()}function u(){for(let E=0;E<a.length;E+=6){const S=a[E+0],v=a[E+2],w=a[E+4],T=Math.max(S,v,w),R=Math.min(S,v,w);T>.9&&R<.1&&(S<.2&&(a[E+0]+=1),v<.2&&(a[E+2]+=1),w<.2&&(a[E+4]+=1))}}function m(E){s.push(E.x,E.y,E.z)}function f(E,S){const v=E*3;S.x=t[v+0],S.y=t[v+1],S.z=t[v+2]}function g(){const E=new z,S=new z,v=new z,w=new z,T=new kt,R=new kt,C=new kt;for(let M=0,x=0;M<s.length;M+=9,x+=6){E.set(s[M+0],s[M+1],s[M+2]),S.set(s[M+3],s[M+4],s[M+5]),v.set(s[M+6],s[M+7],s[M+8]),T.set(a[x+0],a[x+1]),R.set(a[x+2],a[x+3]),C.set(a[x+4],a[x+5]),w.copy(E).add(S).add(v).divideScalar(3);const P=d(w);_(T,x+0,E,P),_(R,x+2,S,P),_(C,x+4,v,P)}}function _(E,S,v,w){w<0&&E.x===1&&(a[S]=E.x-1),v.x===0&&v.z===0&&(a[S]=w/2/Math.PI+.5)}function d(E){return Math.atan2(E.z,-E.x)}function p(E){return Math.atan2(-E.y,Math.sqrt(E.x*E.x+E.z*E.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new cl(t.vertices,t.indices,t.radius,t.details)}}class Hr extends cl{constructor(t=1,e=0){const i=(1+Math.sqrt(5))/2,r=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(r,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new Hr(t.radius,t.detail)}}class $a extends Le{constructor(t=.5,e=1,i=32,r=1,s=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:r,thetaStart:s,thetaLength:a},i=Math.max(3,i),r=Math.max(1,r);const o=[],c=[],l=[],h=[];let u=t;const m=(e-t)/r,f=new z,g=new kt;for(let _=0;_<=r;_++){for(let d=0;d<=i;d++){const p=s+d/i*a;f.x=u*Math.cos(p),f.y=u*Math.sin(p),c.push(f.x,f.y,f.z),l.push(0,0,1),g.x=(f.x/e+1)/2,g.y=(f.y/e+1)/2,h.push(g.x,g.y)}u+=m}for(let _=0;_<r;_++){const d=_*(i+1);for(let p=0;p<i;p++){const E=p+d,S=E,v=E+i+1,w=E+i+2,T=E+1;o.push(S,v,T),o.push(v,w,T)}}this.setIndex(o),this.setAttribute("position",new _e(c,3)),this.setAttribute("normal",new _e(l,3)),this.setAttribute("uv",new _e(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $a(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class ll extends Le{constructor(t=1,e=.4,i=12,r=48,s=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:r,arc:s},i=Math.floor(i),r=Math.floor(r);const a=[],o=[],c=[],l=[],h=new z,u=new z,m=new z;for(let f=0;f<=i;f++)for(let g=0;g<=r;g++){const _=g/r*s,d=f/i*Math.PI*2;u.x=(t+e*Math.cos(d))*Math.cos(_),u.y=(t+e*Math.cos(d))*Math.sin(_),u.z=e*Math.sin(d),o.push(u.x,u.y,u.z),h.x=t*Math.cos(_),h.y=t*Math.sin(_),m.subVectors(u,h).normalize(),c.push(m.x,m.y,m.z),l.push(g/r),l.push(f/i)}for(let f=1;f<=i;f++)for(let g=1;g<=r;g++){const _=(r+1)*f+g-1,d=(r+1)*(f-1)+g-1,p=(r+1)*(f-1)+g,E=(r+1)*f+g;a.push(_,d,E),a.push(d,p,E)}this.setIndex(a),this.setAttribute("position",new _e(o,3)),this.setAttribute("normal",new _e(c,3)),this.setAttribute("uv",new _e(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ll(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}}class Ds extends wi{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Ot(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ot(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Qc,this.normalScale=new kt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class hl extends wi{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new Ot(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ot(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Qc,this.normalScale=new kt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wn,this.combine=Xc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class ox extends al{static get type(){return"LineDashedMaterial"}constructor(t){super(),this.isLineDashedMaterial=!0,this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}}class Uu extends ye{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ot(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class cx extends Uu{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ot(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Do=new ie,zh=new z,Bh=new z;class lx{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new kt(512,512),this.map=null,this.mapPass=null,this.matrix=new ie,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new il,this._frameExtents=new kt(1,1),this._viewportCount=1,this._viewports=[new Me(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;zh.setFromMatrixPosition(t.matrixWorld),e.position.copy(zh),Bh.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Bh),e.updateMatrixWorld(),Do.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Do),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(Do)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class hx extends lx{constructor(){super(new rl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class ux extends Uu{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.target=new ye,this.shadow=new hx}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const kh=new ie;class fx{constructor(t,e,i=0,r=1/0){this.ray=new qa(t,e),this.near=i,this.far=r,this.camera=null,this.layers=new el,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return kh.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(kh),this}intersectObject(t,e=!0,i=[]){return wc(t,this,i,e),i.sort(Hh),i}intersectObjects(t,e=!0,i=[]){for(let r=0,s=t.length;r<s;r++)wc(t[r],this,i,e);return i.sort(Hh),i}}function Hh(n,t){return n.distance-t.distance}function wc(n,t,e,i){let r=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(r=!1),r===!0&&i===!0){const s=n.children;for(let a=0,o=s.length;a<o;a++)wc(s[a],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Wc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Wc);function dx(n){const e=new An,i=[16777215,2442843,16769435].map(o=>{const c=new Ya(e,new hl({color:o}),72);return c.frustumCulled=!1,c.instanceMatrix.setUsage(wd),n.add(c),c}),r=[15261373,4355748,16567395,12929079,16119543,5146239,4804971],s=new ye;for(let o=0;o<72;o++)i[0].setColorAt(o,new Ot(r[o*3%7]));let a=0;return(o,c)=>{for(const l of i)l.visible=!!o;if(o){a+=c;for(let l=0;l<72;l++){const h=l%2?1:-1,u=l%4>=2,m=u&&l%5===0,f=h*((Math.floor(l/4)*(o.len/18)+l%4*3.1+Math.sin(l*17)*1.7+a*(u?7:10))%o.len-o.len/2),g=h*(u?1.94:.73),_=Math.cos(o.a),d=Math.sin(o.a),p=o.x+_*f+d*g,E=o.z-d*f+_*g,S=pe(p,E)+.24,v=(w,T,R,C,M,x)=>{s.rotation.y=o.a,s.position.set(p+h*T*_,S+R,E-h*T*d),s.scale.set(C,M,x),s.updateMatrix(),i[w].setMatrixAt(l,s.matrix)};v(0,0,.33,m?2.85:1.72,.47,.83),v(1,-.1,m?.85:.67,m?2.15:.94,m?.93:.34,.74),v(2,m?1.44:.87,.39,.035,.1,.61)}for(const l of i)l.instanceMatrix.needsUpdate=!0}}}function px(n,t){if(Math.abs((n.lift||0)-(t.lift||0))>1.25)return!1;const e=t.x-n.x,i=t.z-n.z;if(Math.abs(e)>2.6||Math.abs(i)>2.6)return!1;const r=Math.abs(Math.cos(n.angle-t.angle)),s=Math.abs(Math.sin(n.angle-t.angle));for(const a of[n,t]){const o=a===n?t:n,c=Math.sin(a.angle),l=Math.cos(a.angle);if(Math.abs(e*c+i*l)>a.scale+o.scale*(r+.55*s)+.04||Math.abs(e*l-i*c)>.55*a.scale+o.scale*(.55*r+s)+.04)return!1}return!0}function mx(n,t,e,i){var v;const r=n.status==="Arriving",s=r?n.road.arrival:n.road.departure,a=s[n.index],o=Ht(n,a),c=!!a.reverse,l=c||r&&Ht(n,n.bay)<3.8,h=c&&!((v=s[n.index+1])!=null&&v.reverse);let u=l?1.65:a.slow&&o<1?3.8:9;h||n.index===s.length-1?u=Math.min(u,Math.sqrt(7*o)):(a.slow||s[n.index+1].slow)&&(u=Math.min(u,Math.sqrt(12*o+10)));const m=Math.atan2(a.x-n.x,a.z-n.z)+(c?Math.PI:0),f=Math.atan2(Math.sin(m-n.angle),Math.cos(m-n.angle)),g=n.angle+Math.max(-t*4,Math.min(t*4,f)),_=Math.sin(m),d=Math.cos(m);for(const w of n.road.junctions){const T=Ht(n,w);T>9||T<3.4||(w.x-n.x)*_+(w.z-n.z)*d<0||e.some(R=>R!==n&&R.status!=="Parked"&&Ht(R,w)<3.4)&&(u=Math.min(u,Math.sqrt(Math.max(0,12*(T-3.8)))))}for(const w of e){if(w===n||w.status==="Parked")continue;const T=w.x-n.x,R=w.z-n.z,C=(T*_+R*d)*(c?-1:1);C>0&&C<9&&Math.abs(T*d-R*_)<1&&(u=Math.min(u,Math.max(0,(C-2.25)*1.6)))}const p=Math.max(0,Math.min(n.velocity+t*3.6,Math.max(n.velocity-t*7,u)));n.braking=p<n.velocity||p<.15;const E=o?Math.min(1,p*t/o):1,S={x:n.x+(a.x-n.x)*E,z:n.z+(a.z-n.z)*E,angle:g,scale:n.scale};if(S.lift=os(i,S,g),e.some(w=>w!==n&&px(S,w))){n.velocity=0,n.braking=!0;return}Object.assign(n,S),n.velocity=p,!(E<1)&&(n.x=a.x,n.z=a.z,h&&(n.velocity=0,n.pause=.35),++n.index===s.length&&(n.braking=!1,n.status=r?"Parked":"Away",n.velocity=0))}function gx(n,t){if(t<=0)return;const e=Object.values(n.vehicles),i=n.clock>=7&&n.clock<14&&n.weather!=="Rain",r=l=>l.status==="Leaving"||l.status==="Arriving",s=e.filter(l=>r(l)||l.status==="Parked"),a=s.filter(r),o=n.objects.filter(l=>l.type==="bridge");for(const l of e)!l.road||r(l)||l.status!==(i?"Parked":"Away")||a.some(h=>h.status!==(i?"Leaving":"Arriving"))||!i&&s.some(h=>Ht(h,l.road.arrival[0])<5)||i&&a.some(h=>Ht(h,l.bay)<9||h.lot===l.lot&&Ht(h,h.bay)<10)||(i||(Object.assign(l,l.road.arrival[0]),s.push(l),l.angle=-Math.PI/2),l.status=i?"Leaving":"Arriving",l.index=1,l.velocity=0,a.push(l));const c=Math.ceil(t*30);for(let l=0;l<c;l++)for(const h of a)r(h)&&(h.pause>0?h.pause-=t/c:mx(h,t/c,s,o))}function _x(n){let t;const e=n.vehicles||{},i=JSON.stringify(n.objects.map(s=>[s.id,s.x,s.z,s.a,s.len,s.cond>0,s.level])),r=n.roadLayout===i;n.roadLayout=i,n.vehicles={};for(const s of n.objects.filter(a=>a.cars)){const{capacity:a,points:o}=Ae(s);s.cars.forEach((c,l)=>{const h=o[l],u=e[c],m=["lanes2",s.id,h.x,h.z,s.a,a].join("/");if(r&&(u==null?void 0:u.key)===m){n.vehicles[c]=u;return}const f=nu(n.objects,s,l,t??(t=yi(n.objects))),g=(u==null?void 0:u.key)===m&&JSON.stringify(u.road)===JSON.stringify(f);n.vehicles[c]=g?u:{key:m,id:c,lot:s.id,bay:h,road:f,scale:3.65/a,...f==null?void 0:f.arrival[0],velocity:0,angle:-Math.PI/2,status:f?"Away":"Blocked"}})}}const Nu="blockhouse-v4";function Fu(n){Object.assign(n,{v:4,serial:n.serial||0,clock:n.clock??8,weather:n.weather||"Clear",graphics:n.graphics||"high",radius:n.radius??(n.v<4?70:22)});const t=n.objects.find(e=>e.fixed&&(e.gate||e.highway)&&!e.corner);if(t){n.objects.some(s=>s!==t&&s.type==="road"&&Math.abs(s.z-t.z)<=Math.abs(Math.sin(s.a))*s.len/2+1.7)||n.objects.some(s=>s.units)?(delete t.gate,delete t.highway,t.fixed=!1,t.feeder=!0):n.objects=n.objects.filter(s=>s!==t);const i=Math.max(70,...n.objects.filter(s=>!s.len).map(s=>s.x-s.z+11)),r=ku(i);if(n.objects.push(r),n.objects.includes(t)){const s=Math.min(t.x+t.len/2-1,i+t.z);Math.abs(s-i-t.z)>.1&&n.objects.push({...ji("road",s,(s-i+t.z)/2,Math.PI/2,Math.abs(s-i-t.z)),feeder:!0})}n.radius=Math.max(54,n.radius)}for(const e of n.objects)e.id=String(e.id??ji(e.type,0,0).id),e.a??(e.a=0),e.type==="flat"&&(e.style??(e.style=0),e.units??(e.units=Array.from({length:e.floors||1},()=>({...vs(),rent:e.rent??900,occupied:!!e.occupied}))),e.units=e.units.map(i=>({...vs(),...i})),e.floors=Math.ceil(e.units.length/(e.roomsPerFloor||1)));return Rs(n),n}const vs=()=>({rent:900,quality:1,cond:100,occupied:!1}),ji=(n,t,e,i=0,r)=>({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),type:n,x:t,z:e,a:i,...r&&{len:r},...n==="flat"&&{floors:1,style:Math.floor(Math.random()*3),units:[vs()]}});function xx(n,t=900){return n.roomsPerFloor=5,n.floors=2,n.units=Array.from({length:10},()=>({...vs(),rent:t})),n}function Ou(n,t=900){if(n.floors>=12)return!1;n.floors++;for(let e=0;e<(n.roomsPerFloor||1);e++)n.units.push({...vs(),rent:t});return!0}function zu(n){const t=n.units.filter(e=>e.occupied);return{filled:t.length,total:n.units.length,income:t.reduce((e,i)=>e+i.rent,0)}}function Da(n,t){n.rent=Math.max(100,Math.min(5e3,Math.round(t/50)*50)),delete n.unlisted,n.occupied||delete n.expected}const Bu=n=>Math.ceil(n.day/30)*30+1,Is=(n,t)=>Math.min(5e3,n.rent+t);function vx(n,t,e){return!Number.isInteger(e)||e<50||e%50||e>5e3-Math.min(...t.units.map(i=>i.rent))?!1:(t.rentNotice={amount:e,day:Bu(n)},!0)}function ul(n,t,e,i,r){const s=Is(e,i);if(s<=e.rent)return 0;const{fair:a,score:o}=Ei(n,t,e,r),c=a*(e.family[0].budgetFactor??1)*(e.family.some(l=>l.job)?1.12:1);return Math.max(.02,Math.min(.98,.09+.65*(s-e.rent)/e.rent+.75*(s/c-1)+(55-o)/220))}function Mx(n,t,e,i){const{amount:r}=t.rentNotice,s=[];for(const[a,o]of t.units.entries()){const c=Is(o,r);if(!(c===o.rent||o.unlisted)){if(o.occupied){const l=e()<ul(n,t,o,r,i);s.push({index:a,name:o.family[0].name,left:l}),l&&(o.occupied=!1,o.listAfter=n.day+1)}Da(o,c)}}return delete t.rentNotice,t.renewals={day:n.day,decisions:s},s}function ku(n=70){return{...ji("road",n/2,-n/2,-Math.PI/4,150),fixed:!0,highway:!0,corner:!0}}function yx(){return Fu({v:4,money:48e3,day:1,clock:14,radius:54,community:!0,objects:[ku()]})}function Hu(){for(const n of[Nu,"blockhouse-v3","blockhouse-v2","blockhouse-v1","blockhouse"])try{const t=JSON.parse(localStorage.getItem(n));if(Array.isArray(t==null?void 0:t.objects)&&Number.isFinite(t.money)&&Number.isFinite(t.day)&&t.objects.every(e=>Kt[e.type]&&Number.isFinite(e.x)&&Number.isFinite(e.z)))return Fu(t)}catch{}return null}function Ne(n){try{return localStorage.setItem(Nu,JSON.stringify(n)),!0}catch{return!1}}function Vh(n,t){const{w:e,d:i}=Ti(t),r=Math.cos(t.a),s=Math.sin(t.a),a=n.x-t.x,o=n.z-t.z;return Math.max(0,Math.hypot(Math.max(0,Math.abs(a*r-o*s)-e/2),Math.max(0,Math.abs(a*s+o*r)-i/2))-2.5)}function Us(n,t=yi(n.objects)){const e=new Set;for(const[i,r]of t)r.some(s=>Number.isFinite(s.cost))&&e.add(i);return e}function Ei(n,t,e,i=Us(n)){var u,m,f;const r=(g,_)=>n.objects.some(d=>d.type===g&&d.cond!==0&&(g!=="road"||i.has(d))&&Vh(t,d)<=_),s=[];let a=35+e.quality*12;for(const[g,_,d,p]of[["road",3,15,"No road link to town"],["parking",6,10,"No parking nearby"],["park",8,12,"No park nearby"],["store",9,8,"No store nearby"],["security",12,16,"Safety"],["lamp",5,5,"Dark at night"]])(t.rich&&g==="security"||r(g,_))&&!(g==="parking"&&e.occupied&&!e.parking)?a+=d+2*Math.max(0,...n.objects.filter(E=>E.type===g&&E.cond&&Vh(t,E)<=_).map(E=>E.level-1)):s.push(p);const o=Math.min(...(e.family||[{mood:0}]).map(g=>g.mood));if(a+=o,o<-10&&s.push("Neighbour disputes"),t.rich&&(a+=8),!t.rich&&r("store",.8)&&(a-=10,s.push("Store noise next door")),t.clinic&&(a+=5),t.school&&(a+=5),(u=e.family)!=null&&u.some(g=>g.health<70)&&(a-=8),(m=t.environment)!=null&&m.air&&(a-=t.environment.air,s.push("Air pollution")),(f=t.environment)!=null&&f.noise&&(a-=t.environment.noise,s.push("Industrial noise")),n.community&&t.supplies)for(const[g,_]of Object.entries(Wi)){const{need:d,received:p,available:E}=t.supplies[g],S=e.occupied&&d?p/d:Math.min(1,E/_.use);a+=S*9-3,S<1&&s.push(_.name+" shortage")}a=Math.max(1,a);const c=Math.round(450+e.quality*200+a*5),l=e.rent/c,h=Math.min(.92,Math.max(5e-4,(1+Math.min(10,n.favours||0)*.02)*(a/100)*.33*Math.exp(4*(1-l))));return e.rent>c&&(a-=(e.rent-c)/8,s.push("Rent is too high")),e.cond<60&&(a-=(60-e.cond)/2,s.push("Needs repair")),{score:Math.round(Math.max(0,Math.min(100,a))),why:s,fair:c,chance:h}}function Sx(n,t=Math.random){const e=n.day*24+Math.floor(n.clock);if(!n.community||e%2||n.round===e)return;n.round=e;const i=yi(n.objects),r=Us(n,i);for(const s of n.objects.filter(a=>a.units))if(s.units.some(a=>!a.occupied&&!a.unlisted&&!a.expected)&&!(s.zoned&&!ms(i,s)))for(const a of s.units)!a.unlisted&&n.day>=(a.listAfter||0)&&!a.occupied&&!a.expected&&t()<Ei(n,s,a,r).chance&&(a.expected=!0)}function bx(n){for(const t of n.objects)for(const e of t.units||[])e.occupied&&(n.rentEarned=(n.rentEarned||0)+e.rent/720)}function Ex(n,t=Math.random){var c,l,h;n.notice="",n.day++,n.weather=["Clear","Cloudy","Rain","Clear"][n.day%4];for(const u of n.objects)!u.fixed&&!u.feeder&&!u.units&&(u.cond=Math.max(0,u.cond-.6/u.level));const e=yi(n.objects),i=Us(n,e),r=n.objects.filter(u=>u.type==="flat"),s=[];for(const u of r){for(const f of u.units)f.cond=Math.max(0,f.cond-.2);if(((c=u.rentNotice)==null?void 0:c.day)===n.day){s.push(...Mx(n,u,t,i));continue}const m=!n.community&&(!u.zoned||ms(e,u));for(const f of u.units){if(!f.occupied&&!m)continue;const g=Ei(n,u,f,i).score;!n.community&&!f.unlisted&&n.day>=(f.listAfter||0)&&!f.occupied&&t()<Ei(n,u,f,i).chance?f.occupied=!0:f.occupied&&(g<40||(l=f.family)!=null&&l.some(_=>_.mood<=-35))&&t()<.12&&(n.notice=f.family[0].name+" moved out "+(f.family.some(_=>_.mood<=-35)?"after neighbourhood disputes":(h=u.environment)!=null&&h.air?"due to pollution":"due to low satisfaction"),f.occupied=!1)}}if(Mf(n,t),n.notice=Af(n,t)||n.notice,Rs(n),(n.day-1)%30)return n.notice;const a=Df(n),o=s.filter(u=>u.left).length;return"Month closed · "+(a>=0?"+":"−")+"₹"+Math.abs(a)+(s.length?" · "+(s.length-o)+" stayed · "+o+" moved out":" · Tap your balance for details")}const Tx=6.5,wx=7.5,Ax=4;function Vu(n,t,e){const i=Math.min(n[0],t[0]),r=Math.max(n[0],t[0]),s=Math.min(n[1],t[1]),a=Math.max(n[1],t[1]),o=[];for(let c=s+2.5;c+2.5<=a;c+=wx)for(let l=i+2.5;l+2.5<=r;l+=Tx)e({type:"flat",x:l,z:c,a:0})&&o.push([l,c]);return o}function Rx(n,t){var a;const e=(a=n.zones)==null?void 0:a[0];if(!e||(e.time=(e.time||0)+t,e.time<(e.investor?10:Ax)))return!1;e.time=0;const[i,r]=e.plots.shift();if(e.investor){const o={...ji(e.kind,i,r,e.a),investor:e.investor};return n.objects.push(o),n.zones.shift(),o}const s=ji("flat",i,r,0);if(s.zoned=!0,s.rich=!!e.rich,e.kind==="apartment"&&xx(s),e.unlock)for(Object.assign(s,{special:e.special,unlock:e.unlock});s.floors<10;)Ou(s);if(s.rich)for(const o of s.units)o.quality=2;for(const o of s.units)o.unlisted=!0;return n.objects.push(s),e.plots.length||n.zones.shift(),s}const Ac=new Ue,Cx=new An(5,.12,5),Gu=new Ai({color:5042087,depthTest:!1,depthWrite:!1,transparent:!0,opacity:.62}),Wu=Gu.clone();Wu.color.set(16758593);function fl(n,t=[]){var i;Ac.clear();const e=[...(n.zones||[]).flatMap(r=>r.plots),...t];for(const[r,s]of e){const a=new ge(Cx,t.some(([c,l])=>c===r&&l===s)?Gu:Wu);a.position.set(r,pe(r,s)+.25,s);const o=(i=n.zones)==null?void 0:i.find(c=>c.investor&&c.plots[0][0]===r&&c.plots[0][1]===s);o&&(a.scale.set(Kt[o.kind].w/5,1,Kt[o.kind].d/5),a.rotation.y=o.a),a.renderOrder=3,Ac.add(a)}}const Re=new An(1,1,1),Sn=new Hr(.5,2),de=new Ls(.5,.5,1,14),Ia=new Ji(.5,1,12),Rc=[],Io={},dl=(n,t)=>{var e;return Io[e=n+(t?"g":"")]??(Io[e]=new Ds({color:n,roughness:t?.2:.8,emissive:t?16757575:0,emissiveIntensity:0}))},Px=()=>Rc;function D(n,t,e,i,r,s,a,o,c=Re,l){const h=new ge(c,dl(t,l));return l&&!Rc.includes(h.material)&&Rc.push(h.material),h.position.set(e,i,r),h.scale.set(s,a,o),h.castShadow=h.receiveShadow=!0,n.add(h),h}const tn=(n,t,e,i,r=0)=>{const s=new Ue;return s.position.set(t,e,i),s.rotation.y=r,n.add(s),s},Ee=3424842,Vi=10185539,ee=16773596,Ln=7315380;function gr(n,t,e,i){D(n,8016438,t,.6,e,.22,1.2,.22,de),i?[0,1,2].forEach(r=>D(n,[4157512,4948050,5935196][r],t,1.3+r*.5,e,1.5-r*.35,.9,1.5-r*.35,Ia)):[[0,1.5,0,1.3,5212754],[.4,1.8,.15,.9,6988634],[-.35,1.9,-.2,.8,8829030],[.05,2.2,0,.7,9946224]].forEach(([r,s,a,o,c])=>D(n,c,t+r,s,e+a,o,o,o,Sn))}function Uo(n,t,e,i){const r=tn(n,t,0,e,i);[-.12,.12].forEach(s=>D(r,Vi,0,.45,s,1.4,.07,.2)),[.65,.85].forEach(s=>D(r,Vi,0,s,-.27,1.4,.14,.07)),[-.6,.6].forEach(s=>D(r,Ee,s,.3,-.05,.08,.6,.45))}function Xu(n,t,e,i,r){const s=tn(n,t,0,e,r);D(s,i,0,.45,0,1,.42,2),D(s,i,0,.82,-.15,.92,.36,1.05),D(s,Ln,0,.84,-.15,.95,.26,.9);for(const a of[-.5,.5]){for(const o of[-.65,.65])D(s,2236962,a,.28,o,.2,.48,.48,de).rotation.z=Math.PI/2;D(s,16773296,a*.6,.48,1.01,.2,.12,.04,Re,!0),D(s,12857387,a*.6,.48,-1.01,.2,.1,.04)}}const Lx=new Ji(.707,1,4).rotateY(Math.PI/4);function Dx(n,t){const e=1.8*t.floors;D(n,t.rich?6719381:[15189151,13999232,10336958][t.style%3],0,e/2,0,4.3,e,3.9);for(let i=0;i<t.floors;i++){const r=i*1.8;D(n,ee,0,r+.08,0,4.65,.16,4.5);for(const s of[-1,1]){for(let a=0;a<5;a++){const o=(a-2)*.81;!i&&a===1&&s===1?(D(n,3300185,o,.83,2,.72,1.53,.12),D(n,16034380,o,1.62,2.18,1,.08,.54)):(D(n,2643030,o,r+.93,s*1.99,.64,.97,.1),D(n,Ln,o,r+.96,s*2.05,.51,.74,.04,Re,!0),t.units[i*5+a].quality>1&&D(n,11949113,o,r+1.51,s*2.12,.74,.09,.28))}for(const a of[-1,0,1])D(n,Ln,s*2.16,r+1,a,.05,.93,.66,Re,!0)}if(i){D(n,3105885,0,r+.58,2.22,4.3,.08,.06);for(let s=-5;s<=5;s++)D(n,Ee,s*.41,r+.34,2.22,.04,.52,.04)}}D(n,3764587,0,e,0,4.63,.24,4.4),D(n,ee,-1,e+.46,-.9,1.2,.75,1.3),D(n,4810873,1.1,e+.5,-.9,.9,.8,.9,de)}function Ix(n,t){if(t.roomsPerFloor===5)return Dx(n,t);const e=[14258035,15321505,11124648][t.style%3],i=t.units[0].quality,r=1.7,s=t.floors;D(n,12103328,0,.12,0,4.8,.24,4.6);for(let o=0;o<s;o++){const c=.24+o*r,l=t.units[o].quality;t.style===1&&(D(n,3700084,1.15,c+.85,1.98,1.35,1.7,.42),D(n,Ln,1.15,c+.92,2.2,1.1,.9,.04,Re,!0),D(n,ee,1.15,c+1.55,2.18,1.55,.1,.54),D(n,3700084,-1.6,c+.85,2,.15,1.7,.15)),D(n,e,0,c+r/2,0,3.6,r,3.6),D(n,ee,0,c+r,0,3.8,.14,3.8);for(let h=0;h<4;h++){const u=tn(n,0,c,0,h*Math.PI/2),m=h===0;for(const f of m&&!o?[.9]:[-.9,.9])D(u,ee,f,.92,1.82,1,1,.08),D(u,Ln,f,.92,1.87,.84,.84,.03,Re,!0),D(u,ee,f,.92,1.9,.05,.84,.03),D(u,ee,f,.4,1.93,1.15,.09,.22),l>1&&(D(u,12866877,f,1.48,2,1.1,.07,.4).rotation.x=.3);if(m&&o){D(u,Vi,-.85,.35,2.2,.48,.1,.45),D(u,Ee,-.85,.22,2.2,.1,.28,.1),D(u,Ee,0,1.42,2.32,2.6,.025,.025),[16760149,16182498,4622240].forEach((f,g)=>D(u,f,g*.45-.6,1.2,2.32,.36,.44,.04)),D(u,10327692,0,.08,2.15,2.9,.12,.7),D(u,Ee,0,.72,2.47,2.9,.06,.06);for(let f=-1.4;f<=1.4;f+=.2)D(u,Ee,f,.44,2.47,.035,.55,.035);D(u,7359289,0,.7,1.83,.6,1.25,.08),D(u,6265431,1.2,.35,2.2,.35,.4,.35,Sn)}}}D(n,7359289,-.8,.94,1.84,.7,1.4,.1),D(n,15906891,-.55,.95,1.91,.07,.07,.07,Sn),D(n,16773296,-.8,1.75,1.9,.16,.1,.1,Re,!0),D(n,14011839,-.8,.08,2.45,1,.16,.4);for(let o=1;o<s;o++)for(let c=0;c<9;c++)D(n,10327692,-2.12,.24+(o-1)*r+(c+1)*r/9,(o%2?1:-1)*(1.6-c*.4),.55,.12,.42);const a=.3+s*r;if(s===1&&t.style!==1)D(n,11030586,0,a+.62,0,4.3,1.3,4.3,Lx),D(n,9268058,1,a+.9,-.8,.4,1,.4);else{for(let o=0;o<4;o++)D(tn(n,0,a,0,o*Math.PI/2),ee,0,.22,1.75,3.7,.36,.18);D(n,9213080,-.8,a+.5,-.8,1,.9,1),D(n,5210012,.9,a+.55,-.7,.8,.8,.8,de)}if(i>2)for(const o of[-.7,.7])D(n,2377579,o,s===1?a+.75:a+.3,1,1,.06,1).rotation.x=.55}function fi(n,t,e,i,r,s){const a=new Br(t.len,e,Math.ceil(t.len),t.highway?6:1);a.rotateX(-Math.PI/2),a.translate(0,0,r);const o=a.attributes.position,c=Math.cos(t.a),l=Math.sin(t.a);for(let u=0;u<o.count;u++){const m=o.getX(u),f=o.getZ(u);o.setY(u,pe(t.x+m*c+f*l,t.z-m*l+f*c)+s)}a.computeVertexNormals();const h=new ge(a,dl(i));h.receiveShadow=!0,h.userData.own=!0,n.add(h)}function Ux(n){const t=new Ue,e=n.type,{w:i,d:r}=Kt[e];if(t.position.set(n.x,0,n.z),t.rotation.y=n.a,e==="gate"){const c=tn(t,0,pe(n.x,n.z),0);for(const l of[-1,1])D(c,11689539,l*1.52,1.38,0,.32,3.25,.48),D(c,ee,l*1.52,2.65,0,.42,.22,.61),D(c,16764263,l*1.52,2.16,.3,.24,.38,.19,Re,!0),D(c,Ee,l*1.52,.38,0,.42,.66,.52);D(c,2644051,0,3,0,3.82,.65,.54),D(c,13987140,0,3.42,0,4.15,.19,.85);for(let l=-1;l<=1;l++)D(c,16763756,l*.46,3,.29,.22,.22,.04,Re,!0).rotation.z=.785;return t}if(e==="road"){if(n.highway){const u=(m,f)=>pe(n.x+m*Math.cos(n.a)+f*Math.sin(n.a),n.z-m*Math.sin(n.a)+f*Math.cos(n.a));fi(t,n,5.6,3489611,0,.23);for(const m of[-1,1]){fi(t,n,.09,16761691,m*.11,.27),fi(t,n,.12,16184543,m*2.55,.27);for(let f=-n.len/2;f<n.len/2;f+=3){const g=m*1.33;if(D(t,16315106,f,u(f,g)+.3,g,1.45,.02,.085),f%15===0){const _=u(f,m*2.65);D(t,Ee,f,_+1.55,m*2.65,.09,3,.09),D(t,ee,f,_+3,m*2.35,.16,.12,.8),D(t,16768920,f,_+2.94,m*2.15,.2,.1,.45,Re,!0)}}}return t}const c=Fc[n.surface||"asphalt"];if(fi(t,n,2.2,c.color,0,.1),n.surface==="sand"||n.surface==="gravel"){const u=n.surface==="sand";for(const m of[-1,1]){fi(t,n,.52,u?15452036:12367272,m*1.36,.12);for(const f of[.24,.79])fi(t,n,.13,u?12026955:7696232,m*f,.13)}return t}for(const u of[-1.38,1.38])fi(t,n,.56,14077888,u,.16);const l=Math.cos(n.a),h=Math.sin(n.a);for(let u=-n.len/2+.6;u<n.len/2;u+=1.6)D(t,16050096,u,pe(n.x+u*l,n.z-u*h)+.13,0,.7,.02,.1);return t}if(e==="circle"){const c=new $a(2.48,4.92,48);c.rotateX(-Math.PI/2);const l=c.attributes.position,h=(f,g)=>pe(n.x+f*Math.cos(n.a)+g*Math.sin(n.a),n.z-f*Math.sin(n.a)+g*Math.cos(n.a));for(let f=0;f<l.count;f++)l.setY(f,h(l.getX(f),l.getZ(f))+.19);const u=new ge(c,dl(4543586));u.userData.own=!0,t.add(u);for(let f=0;f<24;f++){const g=f*Math.PI/12,_=3.7*Math.cos(g),d=3.7*Math.sin(g);D(t,ee,_,h(_,d)+.23,d,.09,.03,.46).rotation.y=-g}const m=tn(t,0,pe(n.x,n.z)+.22,0);D(m,8433770,0,-.32,0,4.9,.84,4.9,de),gr(m,0,0);for(const f of[-1,1])D(m,16628035,f*1.4,.28,0,.86,.6,.86,Sn);return t}if(e==="bridge"){const c=l=>pe(n.x+l*Math.cos(n.a),n.z-l*Math.sin(n.a))+eu(l);for(let l=-12;l<12;l++){const h=l+.5,u=(c(l)+c(l+1))/2,m=Math.atan(c(l+1)-c(l)),f=tn(t,h,u,0);f.rotation.z=m,D(f,4674657,0,-.05,0,1.13,.34,3.35);for(const g of[-1,1])D(f,13885404,0,.31,g*1.58,1.15,.41,.13);l%2===0&&D(f,16764776,0,.14,0,.77,.02,.1),(l===-5||l===4)&&D(t,8886168,h,u-2.05,0,.74,3.75,2.76)}return t}if(e==="path")return fi(t,n,1,13481615,0,.09),t;const s=tn(t,0,0,0),a=Math.cos(n.a),o=Math.sin(n.a);if(s.position.y=Math.max(...[[0,0],[1,1],[1,-1],[-1,1],[-1,-1]].map(([c,l])=>pe(n.x+c*i/2*a+l*r/2*o,n.z-c*i/2*o+l*r/2*a))),["company","factory","firehouse","shelter","pump"].includes(e)){D(s,8029835,0,-.54,0,i,1.1,r);const c={company:2516098,factory:11887426,firehouse:12793653,shelter:4359282,pump:3377868}[e],l=e==="company"?6:e==="factory"?2:1;for(let h=0;h<l;h++){const u=h*1.66;D(s,c,0,u+.85,-.2,i-.6,1.68,r-.9),D(s,ee,0,u+1.69,-.2,i-.35,.14,r-.68);for(const m of[-1,1]){D(s,Ln,m*(i/2-.29),u+.97,-.2,.06,.74,r-1.4,Re,!0);for(let f=-1;f<=1;f++)D(s,Ln,f*i*.26,u+.95,-.2+m*(r/2-.44),i*.22,.76,.06,Re,!0)}}if(D(s,Ee,0,.72,r/2-.56,i*.33,1.45,.2),D(s,16763489,0,1.51,r/2-.35,i*.46,.16,.65),e==="factory")for(const h of[-2,0,2])D(s,6583428,h,3.95,-1.55,.7,4.3,.7,de),D(s,16771544,h,5.55,-1.55,.74,.5,.74,de),D(s,15160887,h,6,-1.55,.78,.4,.78,de);else e==="company"?(D(s,3624545,0,10.45,0,3,.95,3),D(s,ee,.8,11,0,.11,2.7,.11),D(s,16734018,.8,12.4,0,.23,.24,.23,Sn,!0)):e==="pump"?(D(s,10410220,0,2.2,0,1.76,1.27,1.76,de),D(s,c,0,2.88,0,1.93,.22,1.93,de)):(D(s,c,0,2.12,0,1.85,.91,.38),D(s,ee,0,2.12,.2,1.15,.2,.05),D(s,ee,0,2.12,.2,.21,.76,.05));return t}if(["flat","parking","park","store"].includes(e)&&D(s,9273973,0,-1,0,i,2,r),e==="landfill"||e==="graveyard"){const c=e==="landfill";D(s,c?7757383:7972202,0,-.52,0,i,1.1,r);for(const l of[-1,1])D(s,c?8488843:3696717,l*(i/2-.14),.36,0,.26,.78,r),c||gr(s,l*2.06,-1.84,!0);if(c){for(let l=0;l<18;l++){const h=(l%6-2.5)*.91,u=(Math.floor(l/6)-1)*1.3;D(s,[6838091,11113846,6913654,10183244][l%4],h,.3,u,1.35,.64+l%5*.21,1.5,Sn)}D(s,16167473,-2.35,.68,2.25,1.1,1.34,.2)}else{D(s,14340273,0,.08,0,.88,.06,r);for(const l of[-1.9,-.96,.96,1.9])for(const h of[-.65,.55,1.75])D(s,13224897,l,.41,h,.5,.8,.2),D(s,8095118,l,.14,h+.1,.68,.22,.49)}return t}if(e==="school"||e==="clinic"){const c=e==="school";D(s,7568518,0,-.5,0,i,1,r),D(s,c?13400406:15660270,0,1.62,-.28,i-.4,3.24,r-1),D(s,c?3626613:2395798,0,3.3,-.28,i-.13,.26,r-.61);for(const l of[-1,0,1])for(const h of[.97,2.46])D(s,Ln,l*(i-.8)/3,h,r/2-.74,(i-1.6)/3,.96,.14,Re,!0);return D(s,Ee,0,.85,r/2-.61,1,1.7,.15),c?(D(s,ee,0,3.78,0,1.04,1.04,.33),D(s,Ee,0,3.96,.18,.07,.4,.05),D(s,Ee,.15,3.78,.18,.33,.07,.05)):(D(s,1344372,0,3.74,.2,1.65,.45,.4),D(s,1344372,0,3.74,.2,.45,1.53,.4)),t}if(["water","solar","recycling"].includes(e)){if(D(s,8689040,0,-.5,0,i,1,r),e==="water"){for(const c of[-.85,.85])for(const l of[-.85,.85])D(s,ee,c,1.6,l,.19,3.2,.19);D(s,2719407,0,3.48,0,2.73,1.9,2.73,de),D(s,ee,0,3.7,0,2.78,.34,2.78,de),D(s,6603736,0,4.62,0,2.96,.5,2.96,Ia),D(s,5815271,0,1.38,0,.36,2.8,.36,de),D(s,2450300,0,.57,1.24,1.4,1.14,.5)}else if(e==="solar")for(const c of[-.92,.92])for(const l of[-1,1]){D(s,Ee,l*1.16,.47,c,.14,.9,.14);const h=tn(s,l*1.16,1,c);h.rotation.x=.38,D(h,ee,0,0,0,2.18,.12,1.61);for(const u of[-.7,0,.7])for(const m of[-.38,.38])D(h,2182024,u,.07,m,.66,.045,.71)}else{D(s,3372643,0,.92,-.61,3.7,1.8,1.42),D(s,15134145,0,1.9,-.55,3.92,.24,1.75);for(const c of[-1,0,1])D(s,[3366546,4631141,14984246][c+1],c*1.15,.49,.74,.98,.98,1.09),D(s,Ee,c*1.15,1,.74,1.06,.1,1.16)}return t}if(e==="flat"&&(Ix(s,n),n.rich)){for(const c of[-1,1])D(s,2121811,c*2.39,.32,0,.22,.63,4.9),D(s,3294803,c*2.28,.53,2.3,.32,1.1,.32),D(s,16764533,c*2.28,1.1,2.3,.33,.18,.33,Re,!0);D(s,2440017,1.4,1.36,2.27,1.1,.28,.17),D(s,15318130,1.4,1.36,2.38,.84,.08,.03,Re,!0)}if(n.unlock&&!n.units)for(const c of[-1,1])D(s,1594218,c*(i/2-.22),1.75,r/2-.22,.13,3.5,.13),D(s,16036693,c*(i/2-.22),3,r/2-.22,.54,1,.1);if(e==="parking"){D(s,5988714,0,.04,0,i,.08,r);const c=Ae(n).capacity;for(let l=0;l<=c;l++)D(s,16777215,-2.3+l*4.6/c,.09,0,.04,.02,2.6)}if(e==="park"){D(s,9420650,0,.05,0,i,.1,r),D(s,14205856,0,.11,0,1,.03,r),gr(s,-2.6,-2.6),gr(s,2.6,2.5,!0),gr(s,-2.6,2.6,!0),Uo(s,-1.2,1,Math.PI/2),Uo(s,1.2,1,-Math.PI/2),D(s,14077888,0,.25,-.3,1.6,.4,1.6,de),D(s,8373206,0,.47,-.3,1.35,.05,1.35,de),D(s,14077888,0,.75,-.3,.25,.7,.25,de);for(const c of[1.2,2.8])for(const l of[-.4,.4])D(s,12866877,c,.9,-2+l,.1,1.8,.1,de).rotation.x=-l*.4;D(s,12866877,2,1.75,-2,1.8,.1,.1);for(const c of[1.6,2.4])D(s,Ee,c,1.15,-2,.04,1.2,.04),D(s,15906891,c,.55,-2,.45,.08,.3);D(s,4165532,-2,.7,-1.4,.6,.1,1.8).rotation.x=.55,D(s,Vi,-2,.6,-2.4,.6,1.2,.4)}if(e==="store"){D(s,4161400,0,1.1,-.3,4.6,2.2,2.6),D(s,ee,0,2.3,-.3,4.9,.24,2.9),D(s,10473688,-.8,.95,1.02,2.4,1.3,.05,Re,!0),D(s,7359289,1.4,.85,1.03,.8,1.7,.06);for(let c=0;c<10;c++)D(s,c%2?ee:12866877,-2.07+c*.46,1.8,1.35,.46,.08,.8).rotation.x=.3;D(s,15906891,0,2.75,.9,2.4,.6,.12,Re,!0);for(const c of[-2.32,2.32])D(s,Ln,c,1.2,-.3,.05,.8,1.4,Re,!0);D(s,7359289,-1,.8,-1.62,.8,1.6,.06),D(s,Vi,1,.3,-1.9,.6,.6,.5),D(s,5599322,1.8,.45,-1.9,.5,.9,.5,de);for(let c=0;c<3;c++)D(s,Vi,-1.9+c*.6,.25,1.45,.5,.3,.4),D(s,[15238204,12866877,8038479][c],-1.9+c*.6,.45,1.45,.4,.2,.3,Sn)}if(e==="security"&&(D(s,2318176,0,.95,0,1.85,1.95,1.65),D(s,ee,0,2,0,2.25,.16,2.05),D(s,Ln,0,1.32,0,1.89,.8,1.7,Re,!0),D(s,15839296,0,.82,0,1.92,.13,1.71),D(s,2772050,.52,2.33,0,.1,.72,.1,de),D(s,ee,.52,2.7,.1,.32,.24,.54).rotation.x=.32,D(s,Ee,.52,2.61,.38,.22,.17,.06)),e==="lamp"&&(D(s,Ee,0,.1,0,.4,.2,.4,de),D(s,Ee,0,1.4,0,.12,2.8,.12,de),D(s,16773296,0,2.9,0,.45,.4,.45,Sn,!0),D(s,Ee,0,3.15,0,.6,.25,.6,Ia)),e==="tree"&&gr(s,0,0,n.id.charCodeAt(n.id.length-1)%2),e==="bench"&&Uo(s,0,0,0),e==="fence")for(let c=-1.4;c<=1.4;c+=.35)D(s,ee,c,.4,0,.12,.8,.08),(!c||c<1.2)&&D(s,ee,c+.17,.55,0,.36,.08,.05);return t}function Nx(n){const t=new Ue;for(const r of[-.1,.1])D(t,Ee,r,.2,0,.13,.4,.14);D(t,[13258816,3504813,15906891,7820691][n%4],0,.61,0,.42,.5,.25),D(t,12814176,0,1,0,.38,.4,.37,Sn),D(t,4402985,0,1.12,-.04,.4,.25,.38,Sn);for(const r of[-.26,.26]){const s=tn(t,r,.8,0);D(s,12814176,0,-.2,0,.12,.4,.13)}const e=tn(t,0,0,0);D(e,ee,0,0,0,.42,.04,.42,de),D(e,16745776,0,.08,0,.28,.16,.28,Sn);const i=tn(t,0,0,0);return D(i,Ee,.24,1.18,0,.035,.85,.035,de),D(i,3581628,0,1.56,0,1.25,.34,1.25,Ia),t}function Fx(n){n.updateMatrixWorld(!0);const t=new Map,e=n.matrixWorld.clone().invert();n.traverse(i=>{if(!i.isMesh||i.userData.own)return;const r=[i.geometry.id,i.material.id,Math.max(i.scale.x,i.scale.y,i.scale.z)>.65].join("/");t.has(r)||t.set(r,[]),t.get(r).push(i)});for(const i of t.values()){if(i.length<3)continue;const r=i[0],s=new Ya(r.geometry,r.material,i.length);s.castShadow=s.receiveShadow=!0,s.userData.small=Math.max(...r.scale.toArray())<=.65,i.forEach((a,o)=>{s.setMatrixAt(o,a.matrixWorld.premultiply(e)),a.removeFromParent()}),n.add(s)}return n}function Ox(n,t,e,i,r){var x;const[s,a,o,c,l,h,u,m,f]=n.children,g=["Party","Festival"].includes(t.activity),_=i*5+t.id,d=Math.sin(i*12+t.id),p=t.activity==="Arguing",E=t.activity==="Talking",S=t.activity==="Sharing food",v=e&&t.id<e.id==Math.sin(i*2)>0,w=t.seat&&!r,T=Math.sin(_);e&&!r&&(n.rotation.y=Math.atan2(e.x-t.x,e.z-t.z)),n.rotation.z=g?.16*T:p?.09*T:0,n.rotation.x=p?.12+.1*T:0,g&&(n.position.y+=Math.abs(T)*.23),r&&(n.position.y+=Math.abs(d)*.045),s.rotation.x=w?-1.5:r?d*.63:g?.45*T:0,a.rotation.x=w?-1.5:-s.rotation.x;for(const[P,O]of[h,u].entries()){const B=P?1:-1;O.rotation.z=g?B*(2+.5*T):p?B*.5:0,O.rotation.x=r?B*d*.65:g?.5*T:p?-1.55+B*.7*T:S?-1.4+.25*T:E&&v&&P?-1+.5*T:t.activity==="Watching"?-.7:0}const R=E&&!v?.045*Math.sin(_*1.6):0;c.position.y=1+R,l.position.y=1.12+R,m.visible=!!(S&&e&&t.id<e.id&&!r),m.visible&&m.position.set(0,.88+.16*Math.cos(i*4),.2+(Math.hypot(t.x-e.x,t.z-e.z)-.4)*(.5+.5*Math.sin(i*2))),f.visible=!!(r&&t.raining);const C=(x=n.userData).tools??(x.tools={}),M=r?null:t.activity.startsWith("Reading")?"book":t.activity.startsWith("Watering")?"can":t.activity.includes("fence")?"brush":t.activity==="Sweeping the steps"?"broom":t.activity==="Polishing the car"?"cloth":t.activity.includes("tea")?"cup":t.activity==="Shopping"?"bag":null;for(const[P,O]of Object.entries(C))O.visible=P===M;if(M){if(!C[M]){const O=C[M]=tn(n,0,0,0);if(M==="book")for(const B of[-1,1])D(O,2716012,B*.13,0,0,.26,.035,.33).rotation.z=B*.24,D(O,ee,B*.13,.024,0,.24,.025,.29).rotation.z=B*.24;else if(M==="can"){D(O,3776172,0,0,0,.33,.27,.3,de),D(O,3776172,0,.02,.22,.08,.09,.32).rotation.x=-.4;for(let B=0;B<3;B++)D(O,8840191,B*.045-.04,-.19,.43,.026,.28,.026).rotation.x=-.28}else M==="brush"||M==="broom"?(D(O,Vi,0,0,0,.05,M==="brush"?.4:1,.05),D(O,M==="brush"?ee:14857304,0,M==="brush"?.25:-.48,0,.26,.17,.09)):M==="cup"?D(O,ee,0,0,0,.18,.2,.18,de):M==="bag"?D(O,13867847,0,0,0,.33,.36,.2):D(O,8246527,0,0,0,.34,.29,.04)}const P=C[M];P.visible=!0,P.position.set(.23,.62,.36),u.rotation.x=-1.35,M==="book"&&(P.position.set(0,.72,.34),P.rotation.x=.65,h.rotation.x=u.rotation.x=-1.42),M==="can"&&(P.rotation.x=.42+.16*T,n.rotation.x=.16),M==="broom"&&(P.position.set(.21+.24*T,.57,.35),P.rotation.z=T*.32),(M==="brush"||M==="cloth")&&(P.position.y=.61+T*.2,u.rotation.x+=T*.45),M==="cup"&&(P.position.set(.12,.84+.14*T,.24),u.rotation.x=-1.85-.45*T),M==="bag"&&(u.rotation.x=-.26,P.position.set(.28,.35,.16))}!r&&t.activity==="Stretching by the fountain"&&(h.rotation.z=-2.1-.65*T,u.rotation.z=-h.rotation.z),!r&&t.activity==="Watching birds"&&(n.rotation.x=-.16,u.rotation.x=-2.38),!r&&t.activity==="Cooling off in the shade"&&(h.rotation.x=u.rotation.x=-.8,n.rotation.z=.08*T),!r&&e&&t.activity.startsWith("Welcoming")&&(u.rotation.z=2.1+.4*T)}const Ct=n=>document.getElementById(n);function qu(){const n=yx();return(navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4||matchMedia("(pointer:coarse)").matches)&&(n.graphics="low"),n}let L=Hu()||qu(),cn=1,Ie=null,H=null;const fn=new ex({antialias:L.graphics!=="low",powerPreference:"low-power"});fn.shadowMap.enabled=!0;fn.shadowMap.type=su;fn.toneMapping=au;fn.toneMappingExposure=1.15;document.body.prepend(fn.domElement);const Se=new nx,le=new rl,Zt=new z,ju=new cx(16774368,5664858,1.6),Tn=new ux(16769720,2);Tn.position.set(-12,24,14);Tn.castShadow=!0;Tn.shadow.mapSize.set(2048,2048);Object.assign(Tn.shadow.camera,{left:-34,right:34,top:34,bottom:-34});Se.add(ju,Tn);const Ms=(n,t,e,i)=>n.some(([r,s,a])=>Math.hypot(t-r,e-s)<a+i),Gi=new Br(180,180,220,220);Gi.rotateX(-Math.PI/2);{const n=Gi.attributes.position,t=[],e=new Ot;for(let i=0;i<n.count;i++){const r=n.getX(i),s=n.getZ(i);n.setY(i,pe(r,s)),e.set(Ms(ii,r,s,1.2)?14272146:Ms(ws,r,s,1)?5603141:Math.hypot(r,s)<As(Math.atan2(s,r))?9419874:7051090).offsetHSL(Math.sin(r*.31+s*.17)*.012,0,Math.sin(r*1.7)*Math.sin(s*2.3)*.025+Math.sin(r*.23)*Math.sin(s*.29)*.03),t.push(e.r,e.g,e.b)}Gi.setAttribute("color",new _e(t,3)),Gi.computeVertexNormals()}const zx=Gi.index,Yu=[];for(let n=0;n<220;n+=2)for(let t=0;t<220;t+=2){const e=n*221+t,i=e+442;Yu.push(e,i,e+2,i,i+2,e+2)}const Bx=new nl(Yu,1),Za=new ge(Gi,new Ds({vertexColors:!0,roughness:1}));Za.receiveShadow=!0;const Zn=new Ue;Se.add(Za,Zn,Tn.target);const kx=new Ds({color:4101040,roughness:.12,metalness:.25,transparent:!0,opacity:.88});for(const[n,t,e]of ii){const i=new ge(new ol(e*.92,64).rotateX(-Math.PI/2),kx);i.position.set(n,-.22,t),Se.add(i)}let Gh=7;const Kn=()=>(Gh=Gh*16807%2147483647)/2147483647,$u=[];let _r=null;function Hx(){const n=L.graphics==="low",t=Math.hypot(le.right,le.top/Math.sin(Nn))/le.zoom+8;if(!(_r&&_r.low===n&&(!n||Math.abs(_r.radius-t)<3&&Math.hypot(_r.x-Zt.x,_r.z-Zt.z)<4))){_r={low:n,radius:t,x:Zt.x,z:Zt.z};for(const{m:e,spots:i,source:r}of $u){let s=0;const a=e.instanceMatrix.array;for(let o=0;o<i.length;o++){const[c,l]=i[o];n&&((c-Zt.x)**2+(l-Zt.z)**2>t*t||le.zoom<.6&&o%2)||a.set(r.subarray(o*16,o*16+16),16*s++)}e.count=s,e.instanceMatrix.needsUpdate=!0}}}function Vr(n,t,e,i,r,s){const a=new Ya(n,new Ds({color:t,roughness:1}),e.length),o=new ye;e.forEach(([c,l,h],u)=>{o.position.set(c,pe(c,l)+i*h,l),o.scale.set(r*h,s*h,r*h),o.updateMatrix(),a.setMatrixAt(u,o.matrix)}),a.computeBoundingSphere(),$u.push({m:a,spots:e,source:a.instanceMatrix.array.slice()}),a.castShadow=s>1,a.receiveShadow=!0,Se.add(a)}const pl=(n,t)=>!Ms(ii,n,t,1)&&Math.abs(n-t-70)>5&&!(Math.abs(t-2.5)<3&&n>-11),Ns=[];for(const[n,t,e]of ws)for(let i=0;i<e*e*.8;i++){const r=Kn()*7,s=Math.sqrt(Kn())*e,a=n+Math.cos(r)*s,o=t+Math.sin(r)*s;pl(a,o)&&Ns.push([a,o,.7+Kn()*.7])}for(let n=0;n<650;n++){const t=Kn()*7,e=As(t)+1+Kn()*24,i=Math.cos(t)*e,r=Math.sin(t)*e;pl(i,r)&&Ns.push([i,r,.8+Kn()*.8])}Vr(new Ls(.5,.7,1,7),7622714,Ns,.5,.35,1.2);Vr(new Ji(.5,1,9),4157512,Ns,1.6,2,2.1);Vr(new Ji(.5,1,9),5935445,Ns,2.5,1.4,1.7);const ml=(n,t)=>{const e=[];for(;e.length<n;){const i=Kn()*120-60,r=Kn()*120-60;t(i,r)&&e.push([i,r,.6+Kn()*.8])}return e},gl=(n,t)=>pl(n,t)&&Math.hypot(n,t)>12;Vr(new Ji(.5,1,5),7973199,ml(1200,gl),.15,.25,.35);Vr(new Hr(.5,0),15983520,ml(250,gl),.12,.2,.2);Vr(new Hr(.5,0),10130828,ml(120,gl),.1,.8,.5);const Vx=new Ai({color:16725284}),ss=new Map;let hs=[],Ye=[],ys,Gr;function _l(){Ye=Mi(L),hs=Va(L);const n=L.peak||0;L.peak=Math.max(n,Ye.length),Oc(L,Ye),Ef(L);for(const t of of)n<t.unlock&&L.peak>=t.unlock&&ke("Unlocked · "+t.special);ys=new Map(Ye.map(t=>[t.id,t])),Gr=new Map(L.objects.map((t,e)=>{var i;return[t.id,{o:t,base:((i=Zn.children[e].children[0])==null?void 0:i.position.y)||0}]})),_x(L);for(const[t,e]of ss)L.vehicles[t]||(Se.remove(e),ss.delete(t));for(const t of Object.values(L.vehicles))if(!ss.has(t.id)){const e=new Ue;Xu(e,0,0,[12866877,4157340,15906891][t.id%3],0),e.userData.tail=e.children[0].children.filter(i=>i.position.z<-1);for(const i of e.userData.tail)i.userData.normal=i.material;ss.set(t.id,e),Se.add(e)}}function Gx(n){gx(L,n);for(const t of Object.values(L.vehicles)){const e=ss.get(t.id);if(e.visible=!["Away","Blocked"].includes(t.status),!e.visible)continue;const i=Gr.get(t.lot),r=xs.clamp((3-Math.hypot(t.x-t.bay.x,t.z-t.bay.z))/1.5,0,1),s=pe(t.x,t.z)+os(L.objects,t,t.angle)+(L.objects.some(c=>c.highway&&nn(c,t))?.24:.12);e.position.set(t.x,s+(i.base+.09-s)*r,t.z),e.scale.setScalar(t.scale),e.rotation.y=t.angle;const a=Math.sin(t.angle)*.6,o=Math.cos(t.angle)*.6;e.children[0].rotation.x=(1-r)*Math.atan2(pe(t.x-a,t.z-o)+os(L.objects,{x:t.x-a,z:t.z-o},t.angle)-pe(t.x+a,t.z+o)-os(L.objects,{x:t.x+a,z:t.z+o},t.angle),1.2);for(const c of e.userData.tail)c.material=t.braking?Vx:c.userData.normal;(Ie==null?void 0:Ie.id)===t.lot&&e.userData.status!==t.status&&It(),e.userData.status=t.status}}const Dn=new ge(new An(1,.15,1),new Ai({transparent:!0,opacity:.55,depthTest:!1}));Dn.visible=!1;Se.add(Dn);Se.add(Ac);const us=new Ya(new Hr(1,1),new hl({color:6777193,transparent:!0,opacity:.52,depthWrite:!1}),240);us.frustumCulled=!1;Se.add(us);const ua=new ye;let Zu=[];function Wx(n){let t=0;for(const e of Zu){if(e.cond===0||t>=240)continue;const i=Gr.get(e.id).base;for(let r=0;r<12;r++){const s=r%3*2-2,a=(n*.24+r/12)%1;ua.position.set(e.x+s*Math.cos(e.a)-1.55*Math.sin(e.a)+a*a*3,i+6+a*4,e.z-s*Math.sin(e.a)-1.55*Math.cos(e.a)),ua.scale.setScalar((e.filters?.26:.68)*(.45+a)),ua.updateMatrix(),us.setMatrixAt(t++,ua.matrix)}}us.count=t,t&&(us.instanceMatrix.needsUpdate=!0)}function Ka(){Zu=L.objects.filter(n=>n.type==="factory"),mv(),fl(L,H!=null&&H.to?Vu(H.from,H.to,Wr):[]),Zn.traverse(n=>{n.userData.own&&n.geometry.dispose(),n.isInstancedMesh&&n.dispose()}),Zn.clear();for(const n of L.objects)Zn.add(Fx(Ux(n)));_l()}function fs(){Tn.castShadow=L.graphics==="high",fn.shadowMap.enabled=Tn.castShadow,Gi.setIndex(L.graphics==="low"?Bx:zx),Es.setDrawRange(0,L.graphics==="low"?150:600),fn.setPixelRatio(Math.min(devicePixelRatio,L.graphics==="high"?2:L.graphics==="medium"?1.4:Math.min(1,Math.sqrt(3e5/(innerWidth*innerHeight))))),fn.setSize(innerWidth,innerHeight);const n=innerWidth<600?18:16,t=n*innerWidth/innerHeight;Object.assign(le,{left:-t,right:t,top:n,bottom:-n}),le.updateProjectionMatrix()}const ke=n=>{Ct("note").textContent=n,clearTimeout(ke.t),ke.t=setTimeout(()=>Ct("note").textContent="",3500)},me=n=>(n<0?"−":"")+"₹"+Math.abs(n).toLocaleString("en-IN"),Yn=new Du(new Le,new al({color:16765019,depthTest:!1,transparent:!0,opacity:.9}));Yn.visible=!1;Yn.renderOrder=4;Se.add(Yn);function Cn(n,t=12){Yn.material.color.set(n.type==="factory"||n.type==="landfill"?16734269:16765019),t===12&&Zt.set(n.x,0,n.z);const e=Array.from({length:100},(i,r)=>{const s=n.x+t*Math.cos(r*Math.PI/50),a=n.z+t*Math.sin(r*Math.PI/50);return new z(s,pe(s,a)+.2,a)});Yn.geometry.dispose(),Yn.geometry=new Le().setFromPoints(e),Yn.visible=!0}function Xx(){Tt();const n=Bc(L),t='<section class="standing">♥ '+(L.favours||0)+" favours · +"+Math.min(20,(L.favours||0)*2)+"% rental interest</section>";if(!n){const l=L.thanks;re("<b>Neighbourhood</b><strong>♥ "+(L.favours||0)+"</strong><p>"+(l?l.name+" enjoyed the "+Kt[l.type].name.toLowerCase()+". You earned "+me(l.reward)+".":"When families move in, they’ll share ideas for the neighbourhood here.")+"</p>"+t,[["Close",Tt]]);return}const{home:e,resident:i}=n,r=L.request.type,[s,a]=zc[r],o=L.objects.find(l=>l.type===r&&l.cond>0&&ka(e,l)),c=Kt[r];Cn(e),re("<b>"+i.name+"</b><strong>+ "+me(a)+"</strong><blockquote>“"+s+"”</blockquote><small>"+(o?"Waiting for a visit. Keep the entrance clear.":"Place a "+c.name.toLowerCase()+" inside the gold ring. Earn the reward on their first visit.")+"</small>"+t,[o?["Show place",()=>Ss(o)]:["Build · "+me(c.cost),()=>{Tt(),Cn(e),H={type:r,a:0,group:lf.find(([,,l])=>l.some(([h])=>h===r))[0]},jr(),It()}],["Resident",()=>Xr(i)],["Close",Tt]])}function Ua(){Tt();const n=kc(L),t=(i,r)=>'<section class="ledger"><span>'+i+"</span><b>"+me(r)+"</b></section>",e=(L.statements||[]).map(i=>"<details><summary>Month "+i.month+" · "+me(i.net)+"</summary>"+t("Rent",i.rent)+t("Sales",i.sales)+t("Upkeep",-i.upkeep)+"</details>").join("");re("<b>Operating balance</b><strong>"+me(n.net)+"</strong><small>Month "+Math.ceil(L.day/30)+" · "+n.occupied+"/"+n.total+" leased</small>"+t("Rent earned",n.rent)+t("Shop sales",n.sales)+t("Monthly upkeep",-n.upkeep)+"<small>Already collected "+me(L.collected||0)+". Remaining rent and sales settle on day 30. Building costs are separate.</small>"+e,[["Collect "+me(n.available),()=>{const i=Lf(L);Ne(L),dn(),Ua(),ke("Collected "+me(i))},!n.available],["Close",Tt]]),ni=Ua}Ct("money").onclick=Ua;Ct("requests").onclick=Xx;function qx(){const n=Ha(L);if(!n||!Uf(L)){ke("Undo expired or property in use"),Tt();return}const t=bn(n);Tt(),Jn(),ke("Refunded "+me(t))}function xl(){return Ha(L)?[["Undo · "+me(L.lastBuild.cost),qx]]:[]}let Sa;function dn(){Cf(L);const n=Ct("requests");n.textContent=L.request?"♥ Request":"♥ "+(L.favours||0),n.classList.toggle("active",!!L.request),Sa!==void 0&&Sa<(L.favours||0)&&L.thanks&&(ke(L.thanks.name+" · Thank you! +"+me(L.thanks.reward)),Ne(L)),Sa=L.favours||0,Ct("status").textContent=String(Math.floor(L.clock)).padStart(2,"0")+":00 · "+L.weather+" "+Sr(L),Ct("manage").classList.toggle("danger",!!L.incident&&!L.incident.safe),Ct("manage").textContent=L.incident&&!L.incident.safe?"⚠ Town":Ba(L).length?"Town •":"Town",Ct("population").textContent="Pop. "+Ye.length.toLocaleString(),Ct("money").textContent="₹"+L.money.toLocaleString("en-IN"),Ct("date").textContent=`M${Math.ceil(L.day/30)} · D ${(L.day-1)%30+1}`}const Cc=n=>{const{w:t,d:e}=Ti(n),i=Math.cos(n.a),r=Math.sin(n.a);return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([s,a])=>[n.x+s*t/2*i+a*e/2*r,n.z-s*t/2*r+a*e/2*i])},Wh=(n,t)=>{const e=Cc(n),i=Cc(t);return[n.a,n.a+Math.PI/2,t.a,t.a+Math.PI/2].every(r=>{const s=c=>c.map(([l,h])=>l*Math.cos(r)-h*Math.sin(r)),a=s(e),o=s(i);return Math.max(...a)>Math.min(...o)+.05&&Math.max(...o)>Math.min(...a)+.05})};function jx(n,t){const e=n.type==="road"?t:n,i=n.type==="road"?n:t;if(i.type!=="road"||i.highway)return!1;if(e.type==="bridge")return!0;if(e.type!=="circle")return!1;const{x:r,z:s}=e,a=Math.max(-i.len/2,Math.min(i.len/2,(r-i.x)*Math.cos(i.a)-(s-i.z)*Math.sin(i.a)));return Math.hypot(r-i.x-a*Math.cos(i.a),s-i.z+a*Math.sin(i.a))>3.15}const Wr=n=>{var t;return[...Cc(n),[n.x,n.z],...Array.from({length:Math.ceil(n.len||0)},(e,i)=>[n.x+(i-n.len/2)*Math.cos(n.a),n.z-(i-n.len/2)*Math.sin(n.a)])].every(([e,i])=>Math.hypot(e,i)<=L.radius&&Math.hypot(e,i)<As(Math.atan2(i,e))&&!Ms(ii,e,i,.5)&&!Ms(ws,e,i,0))&&!((t=L.zones)!=null&&t.some(e=>e.plots.some(([i,r])=>Wh({type:e.investor?e.kind:"flat",x:i,z:r,a:e.a||0},n))))&&!L.objects.some(e=>e!==n.original&&!(e.type==="road"&&!e.highway&&n.type==="gate")&&!(n.type==="road"&&e.type==="gate")&&!jx(e,n)&&!(Kt[e.type].line&&Kt[n.type].line)&&Wh(e,n))};function Pc(n,t){const{w:e,d:i}=Ti(n);Dn.position.set(n.x,pe(n.x,n.z)+.3,n.z),Dn.rotation.y=n.a,Dn.scale.set(e,1,i),Dn.material.color.set(t),Dn.visible=!0}function re(n,t=[]){const e=Ct("panel");if(e.hidden=!n,e.innerHTML=n||"",!n)return;const i=document.createElement("div");for(const[r,s,a]of t){const o=document.createElement("button");o.textContent=r,o.disabled=!!a,o.onclick=s,i.append(o)}e.append(i)}function Tt(){Yn.visible=!1,qr.clear(),fl(L),_i&&(le.zoom=1,Nr(1)),_i=ni=null,Ie=H=null,Dn.visible=!1,re(),jr()}function Ur(n){return L.money<n?(ke(`You need ₹${n-L.money} more`),!1):(L.money-=n,!0)}let hn=0,_i=null,ds=!1,ni=null;function Ss(n){Tt(),hn=0,Ie=n,Zt.set(n.x,0,n.z),It()}function vl(n="Homes"){Tt();const t=L.objects.filter(s=>!s.fixed&&(n==="Homes"?s.units:!s.units)),e=n==="People"?Mi(L).map(s=>[s.name+" · "+s.activity,()=>Xr(s)]):t.map((s,a)=>[Be(s)+" "+(a+1)+" · "+(s.units?zu(s).filled+"/"+s.units.length+" leased"+(s.rentNotice?" · Rent notice":""):Math.round(s.cond)+"%"),()=>Ss(s)]),i=$i(L).reduce((s,{u:a})=>s+(a.occupied?a.rent:0),0),r=L.objects.reduce((s,a)=>s+za(a),0);re("<b>Town</b><strong>₹"+i+" rent / mo</strong><div>Upkeep ₹"+r+" · Earned ₹"+Math.round(L.rentEarned||0)+"</div>",[...["Homes","Places","People"].map(s=>[s,()=>vl(s),n===s]),[L.incident?"⚠ City desk":Ba(L).length?"City desk · Offers":"City desk",Fa],["Utilities",yl],["Land",gv],["Finances",Ua],["Close",Tt],...e])}function Ml(n){var e;const t=L.objects.find(i=>i.id===n.dest);return n.movingIn?"Moving in":(e=n.path)!=null&&e.length&&t?"Heading to "+Kt[t.type].name.toLowerCase()+" · "+n.plan:n.activity}function Xr(n){var i;Tt(),ni=()=>Mi(L).includes(n)?Xr(n):Tt();const t=$i(L).find(({u:r})=>{var s;return(s=r.family)==null?void 0:s.includes(n)}),e=Mi(L).filter(r=>r.id in n.relations).map(r=>r.name+" "+n.relations[r.id]);re(`<b>${n.name}</b> · ${n.age} yr · Health ${n.health}% · ${n.trait} · ${n.interest||""}<p>${Ml(n)}<br>${n.why||""}</p><p>Recent activities · ${((i=n.history)==null?void 0:i.slice(0,3).map(r=>r.action).join(" → "))||"Settling in"}</p><p>${n.job?"Job · "+Be(Gr.get(n.job).o)+"<br>":""}Household · ${t.u.family.map(r=>r.name).join(", ")}<br>Satisfaction ${Ei(L,t.o,t.u).score}% · Social mood ${n.mood}<br>Relationships · ${e.join(", ")||"No contacts yet"}</p>${Yx(t.o,t.u)}`,[["Follow",()=>{Tt(),_i=n,le.zoom=2,Nr(1),re("Following "+n.name,[["Stop",Tt]])}],["Home",()=>Ss(t.o)],["Close",Tt]])}function Jn(){var n;Rs(L);for(const t of Mi(L)){const e=L.objects.find(i=>i.id===t.dest);(!e||(n=t.path)!=null&&n.length&&!t.movingIn&&!t.meeting||t.activity==="Blocked"||nn(e,t)&&e.type==="flat")&&delete t.dest}Ga(L),Ka(),Ne(L),dn(),It()}function Lc(n,t,e,i=!1){const r=Ei(L,n,t);re('<b>Monthly rent</b><strong id="amount">₹'+t.rent+'</strong><input aria-label="Monthly rent" id="rent" type="range" min="100" max="5000" step="50" value="'+t.rent+'"><div>Local rent ₹'+r.fair+'<span id="interest"></span></div>',[["Set rent",()=>{if(i&&t.occupied&&Number(Ct("rent").value)>t.rent)return Ju(n,t);e(Number(Ct("rent").value))}],["Cancel",It]]);const s=Ct("rent");i&&t.occupied&&(s.max=t.rent,s.insertAdjacentHTML("afterend","<small>Use Announce for building-wide increases next month.</small>")),s.oninput=()=>{const a=Number(s.value);Ct("amount").textContent="₹"+a,Ct("interest").innerHTML=Ku(Ei(L,n,{...t,rent:a}).chance)},s.oninput()}function Ku(n){const t=n<.01?"Rare":n<.09?"Low":n<.25?"Steady":n<.55?"High":"Very high";return'<meter min="0" max="1" value="'+Math.sqrt(n)+'"></meter> '+t+" demand"}function Ja(n,t){const e=n.roomsPerFloor||1;return e===1?"Floor "+(t+1):"Floor "+(Math.floor(t/e)+1)+" · Room "+(t%e+1)}function Yx(n,t){if(!n.rentNotice)return"";const{amount:e}=n.rentNotice,i=Is(t,e);if(i===t.rent)return"<small>Rent stays at ₹5,000 next month.</small>";const r=ul(L,n,t,e),s=r>.55?"We may need to find another place.":r>.23?"Let’s check the budget before we renew.":"I think we can stay here.";return`<blockquote>₹${i} next month? ${s}</blockquote>`}function Ju(n,t){const e=5e3-Math.min(...n.units.filter(c=>!c.unlisted).map(c=>c.rent)),i=n.rentNotice,r=Us(L),s=Bu(L);function a(c){Ne(L),It(),ke(c)}re(`<b data-submenu>Rent announcement</b><strong id="increase"></strong>
    <blockquote>From month ${Math.ceil(s/30)}, monthly rent in this building will rise by <span id="delta"></span> per room.</blockquote>
    <input id="rent" aria-label="Increase per room" type="range" min="50" max="${e}" step="50" value="${Math.min(e,(i==null?void 0:i.amount)||100)}">
    <div id="preview"></div>
    <small>Includes listed vacancies. Maximum ₹5,000. Each family decides on day 30 whether to renew or move out.</small>`,[[i?"Update notice":"Announce",()=>{if(!vx(L,n,Number(Ct("rent").value)))return It();a("Notice posted · Month "+Math.ceil(s/30))}],...i?[["Withdraw",()=>{delete n.rentNotice,a("Rent notice withdrawn")}]]:[],["Back",It]]);const o=Ct("rent");o.oninput=()=>{const c=Number(o.value);Ct("increase").textContent="+₹"+c,Ct("delta").textContent="₹"+c;const l=n.units.filter(u=>u.occupied&&u.rent<5e3),h=l.reduce((u,m)=>u+ul(L,n,m,c,r),0)/Math.max(1,l.length);Ct("preview").textContent=Ja(n,hn)+" · ₹"+t.rent+" → ₹"+Is(t,c),l.length&&(Ct("preview").textContent+=" · "+(h>.55?"High":h>.23?"Moderate":"Low")+" move-out risk")},o.oninput()}function $x(n){const t=n.renewals;if(!(t!=null&&t.decisions.length))return"";const e=t.decisions.filter(i=>i.left).length;return`<details><summary>Month ${Math.ceil(t.day/30)} · ${t.decisions.length-e} stayed · ${e} moved out</summary>${t.decisions.map(i=>`<small>${Ja(n,i.index)} · ${i.name} · ${i.left?"Moved out":"Stayed"}</small>`).join("")}</details>`}function Qu(n){return Object.entries(Wi).map(([t,e])=>{const i=n?n.supplies[t]:vf(L,t),r=i.need,s=n&&!r?Math.min(i.available,e.use):i.received,a=n&&!r?e.use:r;return`<div class="utility"><span>${e.name}</span><meter min="0" max="${a||1}" low="${a*.99}" optimum="${a||1}" value="${s}"></meter>${s}/${a} ${e.unit}</div>`}).join("")}function yl(){Tt(),ni=yl,re("<b>Utilities</b><strong>Served / demand</strong>"+Qu()+"<small>Recycling takes priority over landfill. Upgrades add capacity.</small>",[...["water","solar","recycling","landfill"].map(n=>[Kt[n].name+" "+me(Kt[n].cost),()=>{Tt(),H={type:n,group:"Services",a:0},jr(),It()}]),["Close",Tt]])}function ba(n){const t=L.objects.filter(e=>e.units&&Math.hypot(e.x-n.x,e.z-n.z)<(n.type==="factory"?24:18));return t.length+(t.length===1?" residential building · ":" residential buildings · ")+t.reduce((e,i)=>e+i.population,0)+" residents exposed"}function Zx(n){const{air:t,noise:e}=n.environment;return`<details><summary>Utilities${t?" · Pollution −"+t:""}${e?" · Noise −"+e:""}</summary>${Qu(n)}${n.population?"":"<small>Estimate for one resident</small>"}</details>`}function Kx(n){hn=Math.min(hn,n.units.length-1);const t=n.units[hn],e=Ei(L,n,t),{filled:i,total:r,income:s}=zu(n),a=!n.zoned||ms(yi(L.objects),n);if(n.units.every(h=>h.unlisted))return re(`<b>${Be(n)}</b> · ${n.units.length} ready${a?"":"<small>Connect a street to the highway</small>"}`,[["Set rent",()=>Lc(n,t,h=>{for(const u of n.units)Da(u,h);Ne(L),It()})],["More",()=>Dc(n)],["Close",Tt]]);const o=n.units.map((h,u)=>'<option value="'+u+'" '+(hn===u?"selected":"")+">"+Ja(n,u)+" · "+(h.occupied?"Leased":h.expected?"Arriving":h.unlisted?"Set rent":"Vacant")+"</option>").join(""),c=t.unlisted?"Set rent":t.occupied?'<meter max="100" value="'+e.score+'"></meter> '+e.score+"% happy":Ku(e.chance),l=`<b>${Be(n)}</b><strong>₹${s}/mo</strong>
 <div class="summary">${i}/${r} leased <progress value="${i}" max="${r}"></progress> ${n.floors} ${n.floors===1?"floor":"floors"}</div>
 ${r>1?`<select id="room" aria-label="Choose rental">${o}</select>`:""}
 <div>₹${t.rent}/mo · ${a?c:"Connect to highway"}</div>
 <small>${n.rich?"Guarded · Quiet · ":""}${24+t.quality*6} m² · ${["","Bath","Bath + kitchen","Bath + kitchen + AC"][t.quality]} · ${Math.round(t.cond)}% condition</small>
 ${n.rentNotice&&!t.unlisted?`<div>Notice · ₹${Is(t,n.rentNotice.amount)} next month</div>`:""}
 ${L.day<t.listAfter?"<small>Reopens tomorrow</small>":""}
 ${Zx(n)}
 ${$x(n)}`;re(l,[[t.unlisted?"Set rent":"Rent",()=>Lc(n,t,h=>{Da(t,h),Ne(L),dn(),It()},!0)],[n.rentNotice?"Edit notice":"Announce",()=>Ju(n,t),!n.rentNotice&&n.units.every(h=>h.unlisted||h.rent>=5e3)],["Improve",()=>Jx(n,t)],...t.family?[[t.family[0].name,()=>Xr(t.family[0])]]:[],["More",()=>Dc(n)],["Close",Tt]]),Ct("room")&&(Ct("room").onchange=h=>{hn=Number(h.target.value),It()})}function Jx(n,t){const e=n.roomsPerFloor===5?12e3:6e3,i=Math.ceil((100-t.cond)*8),r=(s,a)=>()=>{Ur(s)&&(a(),Jn())};re("<b data-submenu>"+Ja(n,hn)+"</b> · Level "+t.quality+"<div>Building upkeep ₹"+za(n)+"/mo</div>",[["Repair ₹"+i,r(i,()=>t.cond=100),!i],["Upgrade room ₹3000",r(3e3,()=>t.quality++),t.quality>=3],["Add floor · "+(n.roomsPerFloor||1)+" more · ₹"+e,r(e,()=>{if(hn=n.units.length,Ou(n,t.rent),n.zoned)for(const s of n.units.slice(hn))s.unlisted=!0}),n.floors>=12],["Back",It]])}function Dc(n){var t;re("<b data-submenu>"+Be(n)+"</b>",[...Ha(L)===n?xl():[],...((t=n.units)==null?void 0:t.length)>1?[["Set all vacant rents",()=>Lc(n,n.units[hn],e=>{n.units.filter(i=>!i.occupied).forEach(i=>Da(i,e)),Ne(L),It()})]]:[],["Move",()=>{Ie=null,H={original:n,type:n.type,a:n.a,len:n.len,surface:n.surface,roomsPerFloor:n.roomsPerFloor},Dn.visible=!1,jr(),It()}],["Remove",()=>re("<b data-submenu>Remove</b> "+Be(n)+" without refund?",[["Confirm",()=>{L.objects.splice(L.objects.indexOf(n),1),Tt(),Jn()}],["Cancel",It]])],["Back",It]])}const Xn=new Ue;Se.add(Xn);const Xh=new hl({color:12154942}),Ic=new An;for(const n of[-2,2]){for(const t of[-2,2]){const e=new ge(Ic,Xh);e.position.set(n,.5,t),e.scale.set(.16,1,.16),Xn.add(e)}for(const t of[.5,1]){const e=new ge(Ic,Xh);e.position.set(n,t,0),e.scale.set(.16,.055,4.2);const i=e.clone();i.rotation.y=Math.PI/2,i.position.set(0,t,n),Xn.add(e,i)}}const wr=new Ue,Qn=new Ue;Se.add(wr);wr.add(Qn);function Fn(n,t,e,i,r,s,a,o){const c=new ge(Ic,new Ds({color:t}));return c.position.set(e,i,r),c.scale.set(s,a,o),n.add(c),c}const No=Fn(wr,16758837,0,0,0,.28,1,.28);Fn(Qn,16758837,1.3,0,0,6.5,.26,.25);Fn(Qn,3363946,-1.5,.1,0,.9,.77,.72);Fn(Qn,16767880,.2,.43,0,.82,.71,.61);const fa=Fn(Qn,3623e3,3.3,0,0,.05,1,.05),Qx=Fn(Qn,14257240,3.3,0,0,1.6,.5,.84),ti=new Ue;Se.add(ti);const Qa=new ge(new ll(3.65,.1,6,44),new Ai({color:16733491,depthTest:!1,transparent:!0}));Qa.rotation.x=Math.PI/2;Qa.renderOrder=6;ti.add(Qa);const tv=Fn(ti,16735288,0,2,0,.42,1.52,.42),ev=Fn(ti,16735288,0,.8,0,.42,.4,.42),nv=Array.from({length:6},(n,t)=>Fn(ti,t%2?16735784:16758315,Math.sin(t)*2.15,0,Math.cos(t)*2.15,.7,1,.7)),Na=Fn(ti,3717092,0,.36,0,8,.24,8);Na.material.transparent=!0;Na.material.opacity=.72;function iv(n){var r;const t=L.incident,e=(r=Gr.get(t==null?void 0:t.target))==null?void 0:r.o;if(ti.visible=!!e&&!t.safe,!ti.visible)return;ti.position.set(e.x,pe(e.x,e.z)+.45,e.z);const i=(e.floors||1)*1.8+3+Math.sin(n*4)*.25;tv.position.y=i,ev.position.y=i-1.35,Qa.scale.setScalar(1+.08*Math.sin(n*4)),Na.visible=t.risk==="Flood",Na.position.y=.4+.15*Math.sin(n*3),nv.forEach((s,a)=>{s.visible=t.risk==="Fire",s.scale.y=3+1.7*Math.sin(a+n*7),s.position.y=s.scale.y/2})}const qr=new Ue;Se.add(qr);const rv=new An,qh=new Ai({transparent:!0,opacity:.62,depthTest:!1});function tf(n,t,e,i,r,s=!0){const a=new ge(rv,qh);qh.color.set(s?4447743:16736338),a.position.set(n,pe(n,t)+.28,t),a.rotation.y=r,a.scale.set(e,.1,i),a.renderOrder=4,qr.add(a)}function sv(){const{from:n,to:t}=H,e=t?Vu(n,t,Wr):[];fl(L,e),qr.clear(),n&&!t&&tf(...n,.6,.6,0);const i=bn(H)*e.length,r=n?t?e.length?e.length+(e.length===1?" lot · ":" lots · ")+me(i):"Need clear land · 5 × 5 m per lot":"Tap opposite corner":"Tap first corner";re(`<b>${Be(H)}</b> · ${r}${H.rich?"<small>Private security · Quiet interiors</small>":""}`,[["Zone",()=>{!e.length||!Ur(i)||((L.zones??(L.zones=[])).push({kind:H.roomsPerFloor?"apartment":"house",rich:H.rich,unlock:H.unlock,special:H.special,plots:e}),Tt(),dn(),Ne(L))},!e.length||i>L.money],...n?[["Reset",()=>{delete H.from,delete H.to,It()}]]:[],["Done",Tt]])}function av(){const n=Ct("panel").querySelectorAll("button");for(const[t,e]of["asphalt","sand","gravel"].entries()){const i=n[t],r=t===0;i.title=i.textContent,i.setAttribute("aria-label",i.title),i.className="surface";const s=Array.from({length:100},(a,o)=>`<circle cx="${o*71%120}" cy="${(o*o*11+o)%57}" r="${.4+o%3*.39}" fill="${o%2?"#fff":"#352f23"}" opacity=".38"/>`).join("");i.innerHTML=`<svg viewBox="0 0 120 56" aria-hidden="true"><rect width="120" height="56" fill="#72a86c"/><g transform="rotate(-22 60 28)">
  <rect x="-10" y="3" width="140" height="50" fill="${["#dbd8c8","#fbe49f","#cec4ae"][t]}"/>
  <rect x="-10" y="8" width="140" height="40" fill="${["#414e5c","#e2ab55","#928b81"][t]}"/>
  ${r?'<path d="M-10 12H130 M-10 44H130" stroke="white" stroke-width="1.4"/><path d="M-10 28H130" stroke="#ffdb78" stroke-width="2.8" stroke-dasharray="13 6"/>':s+'<path d="M-10 18H130 M-10 37H130" stroke="#614425" stroke-width="4" opacity=".3"/>'}
  </g></svg>₹${bn({type:"road",surface:e})}/2 m`}}const ov=new $a(.54,.76,24).rotateX(-Math.PI/2),ef=new Ai({color:16777215,depthTest:!1,transparent:!0}),nf=ef.clone();nf.color.set(16764488);function Fo(n,t=!1){const e=new ge(ov,t?nf:ef);e.position.set(n.x,pe(n.x,n.z)+.4,n.z),e.renderOrder=8,t&&e.scale.setScalar(1.3),qr.add(e)}function rf(){const n=L.objects.find(e=>e.highway);if(!n)return;const t={x:n.x-13,z:n.z-13};if(Math.hypot(t.x,t.z)>L.radius){const e=L.objects.find(i=>i.feeder);e&&(t.x=e.x,t.z=e.z)}H.points=[t],Zt.set(t.x-6,0,t.z+7),Qe=.72,le.zoom=.74,le.updateProjectionMatrix()}function sf(n,t,e){qr.clear();for(const i of t)tf(i.x,i.z,i.len+.05,3.32,i.a,e);for(const i of L.objects){if(!["road","circle","bridge"].includes(i.type))continue;const r=i.highway?i.len:i.type==="bridge"?24:i.len||7.4,s=i.highway?30:i.type==="bridge"||i.type==="circle"?1:Math.ceil(r/7);for(let a=0;a<=s;a++){const o=r*(a/s-.5),c=i.x+Math.cos(i.a)*o,l=i.z-Math.sin(i.a)*o;Math.hypot(c,l)<L.radius&&Math.hypot(c-Zt.x,l-Zt.z)<44/le.zoom&&Fo({x:c,z:l})}if(i.type==="circle")for(const a of[-3.7,3.7])Fo({x:i.x+a*Math.sin(i.a),z:i.z+a*Math.cos(i.a)})}for(const i of n)Fo(i,!0)}function af(n){const t={x:n.x,z:n.z},e=H.points.at(-1);if(H.free)return t;const i=iu(L.objects,t,Math.min(4,2.35/le.zoom));if(i!==t&&(!e||Math.hypot(e.x-i.x,e.z-i.z)>1))return i;if(e){const r=n.x-e.x,s=n.z-e.z,a=Math.atan2(s,r),o=Math.round(a*4/Math.PI)*Math.PI/4;if(Math.abs(a-o)<.08)return{x:e.x+Math.cos(o)*Math.hypot(r,s),z:e.z+Math.sin(o)*Math.hypot(r,s)}}return t}function jh(n){var l;const t=H.points;Mr.setFromCamera(new kt(n.clientX/innerWidth*2-1,1-n.clientY/innerHeight*2),le);const e=(l=Mr.intersectObject(Za)[0])==null?void 0:l.point;if(!e)return;const i=af(e),r=t.at(-1),s=r&&Math.hypot(r.x-i.x,r.z-i.z)<1?t:[...t,i],a=Gc(s,!H.straight).map(h=>({...h,surface:H.surface})),o=a.every(Wr);sf(s,a,o);const c=Ct("routeInfo");c&&a.length&&(c.textContent=o?me(a.reduce((h,u)=>h+bn(u),0))+" · Release or tap to add":"Blocked")}function cv(){const n=H.points,t=Gc(n,!H.straight).map(o=>({...o,surface:H.surface})),e=t.length&&t.every(Wr),i=t.reduce((o,c)=>o+bn(c),0),r=t.reduce((o,c)=>o+c.len,0);sf(n,t,e);const s=e&&Us({objects:[...L.objects,...t]}).has(t[0]),a=n.length?r?r.toFixed(1)+" m · "+me(i)+(e?s?" · ✓ Linked":" · Isolated":" · Blocked"):"Tap to extend":"Tap a white point or open land";re('<b id="routeInfo">'+a+"</b>",[["Build",()=>{if(!(!e||!Ur(i))){for(const o of t)L.objects.push({...ji("road",o.x,o.z,o.a,o.len),surface:o.surface});H.points=[n.at(-1)],Jn()}},!e||i>L.money],[H.straight?"Straight":"Curved",()=>{H.straight=!H.straight,It()}],["Undo point",()=>{n.pop(),It()},!n.length],[H.free?"Free":"Snap",()=>{H.free=!H.free,It()}],...n.length<2&&L.objects.some(o=>o.highway)?[["Highway",()=>{rf(),It()}]]:[],["New",()=>{H.points=[],It()},!n.length],["Done",Tt]])}const of=[...Zh,...yf,...Yh].sort((n,t)=>n.unlock-t.unlock);function Fa(){Tt(),ni=Fa;const n=L.incident,t=L.lastIncident,e=L.objects.find(a=>a.id===(n==null?void 0:n.target)),i=L.objects.filter(We),r=Ye.filter(a=>a.job).length,s=n&&e?`<blockquote>${n.risk} · ${Be(e)}<br>${n.safe?"Protected by "+n.response:"Respond before midnight or lose "+me(n.loss)}</blockquote>`:t&&!t.cancelled?`<small>Day ${t.day} · ${t.risk} · ${t.safe?t.response:me(-t.loss)}</small>`:"";re(`<b>City desk</b><strong>${r}/${i.reduce((a,o)=>a+We(o),0)} jobs</strong>`+s,[...e?[["Locate",()=>Ss(e)],...n.safe?[]:[["Send help "+me(n.loss/4),()=>{wf(L)&&(dn(),Ne(L),Fa())},L.money<n.loss/4]]]:[],...Ba(L).map(a=>[a.name+" · "+Kt[a.type].name+" +"+me(a.payment),()=>{Tt(),H={type:a.type,deal:a,a:0},It()}]),["Milestones",cf],["Close",Tt],...i.map((a,o)=>[Be(a)+" "+(o+1)+" · "+a.staff+"/"+We(a),()=>{Ss(a),Sl(a)}])])}function Sl(n){const t=Ye.filter(r=>r.job===n.id),e=Ye.filter(r=>!r.job&&!r.movingIn&&r.age>=18),i=()=>{Oc(L,Ye),Ga(L),Ne(L),Sl(n)};re(`<b data-submenu>${Be(n)}</b><strong>${t.length}/${We(n)} jobs</strong>
 <small>08–${n.type==="store"?"13":"16"} · ${me((n.type==="store"?5:12)*t.length)}/day · ${n.manual?"Manual hiring":"One hire per hour"}</small>
 ${t.length<We(n)&&e.length?'<select id="candidate" aria-label="Hire resident">'+e.map(r=>'<option value="'+r.id+'">'+r.name+" #"+r.id+"</option>").join("")+"</select>":""}`,[...t.length<We(n)&&e.length?[["Hire",()=>{bf(n,ys.get(Number(Ct("candidate").value)),Ye),i()}]]:[],[n.manual?"Enable auto":"Pause auto",()=>{n.manual=!n.manual,i()}],["Back",It],...t.map(r=>["Release "+r.name+" #"+r.id,()=>{delete r.job,delete r.chosen,delete r.dest,n.manual=!0,i()}])])}function lv(){const{deal:n,x:t,z:e,a:i}=H,r=t!==void 0&&Wr(H);t!==void 0&&Pc(H,r?4317111:15684417);const s=n.type==="factory";s&&t!==void 0&&Cn(H,24),re(`<b>${n.name}</b><strong>+${me(n.payment)}</strong><small>${Be(H)} · ${We(H)} jobs · ${t===void 0?"Tap a plot":r?"Investor funds construction":"Choose clear land"}</small>${s?`<small>Noise 15 m · Pollution 24 m${t!==void 0?"<br>"+ba(H):""}</small>`:""}`,[["Allocate",()=>{r&&Sf(L,n.type,t,e,i)&&(Tt(),dn(),Ne(L),ke("Land allocated · +"+me(n.payment)))},!r],["Turn",()=>{H.a+=Math.PI/2,It()}],["Cancel",Fa]])}function cf(){Tt(),re("<b>Population · "+Ye.length+"</b>"+of.map(n=>`<div class="ledger">${L.peak>=n.unlock?"✓":"◇"} ${n.unlock.toLocaleString()} <b>${n.special}</b></div>`).join(""),[["Close",Tt]])}function It(){var a,o,c,l;if(H&&!H.original){if(H.deal)return lv();if(H.type==="flat")return sv();if(H.type==="road")return cv()}if(H){const h=Kt[H.type],u=H.original;if(H.x===void 0)return re(h.line&&!u?H.from?"Tap where it ends.":"Tap where it starts.":`Tap land to ${u?"move":"place"} ${Be(H)} ${u?"":"₹"+bn(H)}`,[...xl(),["Done",Tt]]);const m=Ar.find(v=>v.type===H.type);m&&Cn(H,m.range),tr(H)&&Cn(H,H.type==="landfill"?18:tr(H).range),(H.type==="school"||H.type==="clinic")&&Cn(H,H.type==="clinic"?22:24);const f=Wr(H),g=u?0:bn(H),_=[...L.objects.filter(v=>v!==u),H],d=f&&H.type==="parking"&&!nu(_,H,0),p=H.type===((a=L.request)==null?void 0:a.type)&&((o=Bc(L))==null?void 0:o.home),E=H.type==="landfill"?"Pollution 18 m · "+ba(H):tr(H)?tr(H).name+" · "+tr(H).range+" m":H.type==="bridge"?"Connect both ramps":H.type==="circle"?"Connect streets to the rim":p?ka(p,H)?"♥ Within reach":"Outside request area":"Good spot",S=d||Of(_);return Pc(H,f?S?15906891:4054148:15026253),re(`${Be(H)} · ₹${g} · ${f?d?"No driveway to town. Place a road beside the bays.":S?"Warning — blocked entrance":E:"Outside owned land or obstructed"}`,[[u?"Move here":"Build",()=>{var w;if(!f)return;if(u){for(const T of Mi(L))T.dest===u.id&&((w=T.path)!=null&&w.length||Object.assign(T,Ae(H).entrance),delete T.dest);Object.assign(u,{x:H.x,z:H.z,a:H.a}),Tt(),Jn();return}if(!Ur(g))return;const v=ji(H.type,H.x,H.z,H.a,H.len);H.surface&&(v.surface=H.surface),H.unlock&&Object.assign(v,{unlock:H.unlock,level:H.level,special:H.special}),v.newUntil=L.day*24+Math.floor(L.clock)+6,L.objects.push(v),If(L,v),Yn.visible=!1,h.line&&(H.from=H.end),delete H.x,Dn.visible=!1,Jn()},!f],...h.line&&!u?[]:[["Turn",()=>{H.a+=Math.PI/12,It()}]],["Done",Tt]])}if(!Ie)return;Pc(Ie,15906891);const n=Ie;Kt[n.type];const t=Ae(n);let e=`<b>${Be(n)}</b> · ₹${za(n)}/mo`;const i=[],r=(h,u)=>()=>{Ur(h)&&(u(),Jn())};if(n.units)return Kx(n);if(!n.fixed){const h=Math.ceil((100-n.cond)*bn(n)/300),u=Math.ceil(bn(n)*.5);if(e+=` · Level ${n.level} · ${Math.round(n.cond)}% condition`,t.capacity&&(e+=" · Capacity "+t.capacity),n.cars){const g=n.cars.map(d=>{var p;return(p=L.vehicles[d])==null?void 0:p.status});e+=" · "+g.filter(d=>d==="Parked").length+" parked · "+g.length+" reserved",g.includes("Blocked")&&(e+=" · Driveway blocked. Connect the lot to a road.");const _=g.filter(d=>d==="Leaving"||d==="Arriving");_.length&&(e+=" · "+_.join(", "))}We(n)&&(i.push(["Jobs · "+n.staff+"/"+We(n),()=>Sl(n)]),n.investor&&(e+=" · "+n.investor)),n.type==="factory"&&(Cn(n,24),e+="<small>Noise 15 m · Pollution 24 m · "+ba(n)+"</small>",n.filters?e+=" · Filtered":i.push(["Air filters ₹8500",r(8500,()=>n.filters=!0)]));const m=tr(n);m&&(Cn(n,n.type==="landfill"?18:m.range),e+="<div>"+n.used+"/"+n.capacity+" "+m.unit+" · "+m.range+" m coverage</div>",n.type==="landfill"&&(e+="<small>"+(n.stored||0)+"/"+Nc(n)+" kg buried · "+ba(n)+"</small>",i.push(["Haul away ₹950",r(950,()=>n.stored=0),!n.stored]))),n.type==="graveyard"&&(e+="<details><summary>Memorials · "+(((c=n.memorials)==null?void 0:c.length)||0)+"/"+n.level*30+"</summary>"+(n.memorials||[]).map(g=>"<small>"+g.name+" · Day "+g.day+"</small>").join("")+"</details>"),(n.type==="clinic"||n.type==="school")&&Cn(n,n.type==="clinic"?22:24);const f=Ar.find(g=>g.type===n.type);f&&n.cond&&Cn(n,f.range),f&&(e+=" · "+f.risk+" cover "+f.range+" m"),n.investor&&(e+=" · Earnings "+me(n.sales||0)),n.type==="store"&&(e+=" · Sales ₹"+(n.sales||0)+" · Open 09–13 · "+Mi(L).filter(g=>g.dest===n.id&&g.activity==="Queuing").length+" waiting"),i.push(["Repair ₹"+h,r(h,()=>n.cond=100),!h],...n.investor?[]:[["Upgrade ₹"+u,r(u,()=>n.level++),n.level>=3]])}!n.fixed&&!n.investor&&i.push(["More",()=>Dc(n)]);const s=Ye.filter(h=>h.dest===n.id&&!["Home","Sheltering"].includes(h.activity));n.lastVisit&&(e+="<p>"+n.visits+(n.visits===1?" visit · Day ":" visits · Day ")+n.lastVisit.day+" · "+n.lastVisit.name+" · "+n.lastVisit.action+"</p>");for(const h of s)(l=n.units)!=null&&l.some(u=>{var m;return(m=u.family)==null?void 0:m.includes(h)})||i.push([h.name+" · "+Ml(h),()=>Xr(h)]);i.push(["Close",Tt]),re(e,i)}const lf=[["Zones","▦",[["flat"],["flat",{roomsPerFloor:5}],["flat",{rich:!0}],["flat",{rich:!0,roomsPerFloor:5}]]],["Roads","⇄",[["road",{surface:"asphalt"}],["road",{surface:"sand"}],["road",{surface:"gravel"}],["path"],["parking"],["gate"]]],["Services","◆",[["store"],["security"],["lamp"]]],["Outdoors","♣",[["park"],["tree"],["bench"],["fence"]]]];function jr(){Ct("bar").replaceChildren();for(const[n,t,e]of lf){const i=document.createElement("button");i.innerHTML="<span>"+t+"</span>"+n,i.className=(H==null?void 0:H.group)===n?"on":"",i.onclick=()=>{Tt();const r=[...Zh,...Yh].filter(a=>L.peak>=a.unlock&&(a.group===n||e.some(([o])=>o===a.type))).map(a=>[a.type,a]);if(n==="Services")for(const a of Ar.slice(1))L.peak>=a.threshold&&r.push([a.type]);const s=[...e,...r].map(([a,o])=>{const c={type:a,...o};return[Be(c)+" · ₹"+bn(c)+(Kt[a].line?"/2 m":o!=null&&o.roomsPerFloor?o.unlock?" · 50 rooms":" · 10 rooms":""),()=>{H={...c,group:n,a:0,points:[]},a==="road"&&!L.objects.some(l=>l.type==="road"&&!l.highway)&&rf(),jr(),It()}]});n==="Services"&&s.unshift(["Utilities",yl]),re("<b>"+n+"</b>",[...s,["Close",Tt]]),n==="Roads"&&av()},Ct("bar").append(i)}}Ct("speed").onclick=n=>{cn={1:3,3:0,0:1}[cn],n.target.textContent=cn?cn+"×":"Paused"};Ct("menu").onclick=()=>{Tt(),re("Your neighborhood saves automatically.",[...xl(),["Save",()=>ke(Ne(L)?"Saved":"This browser blocked saving")],["Load",()=>{const n=Hu();n?(L=n,Tt(),Uc(),fs(),Ka(),dn()):ke("No saved game")}],["Graphics · "+L.graphics,()=>{L.graphics={high:"medium",medium:"low",low:"high"}[L.graphics],fs(),Ne(L),Ct("menu").click()}],["Debug "+(ds?"on":"off"),()=>{ds=!ds,Tt()}],["New game",()=>re("Erase this neighborhood?",[["Yes, erase",()=>{L=qu(),Uc(),fs(),Tt(),Jn()}],["Keep it",Tt]])],["Close",Tt]])};const Mr=new fx;new di(new z(0,1,0),0);function hv(n,t){var c;if(Mr.setFromCamera(new kt(n/innerWidth*2-1,1-t/innerHeight*2),le),!H){const l=Mr.intersectObjects(Ts.children.filter(h=>h.visible),!0).find(({object:h})=>{for(let u=h;u;u=u.parent)if(!u.visible)return!1;return!0});if(l){let h=l.object;for(;h.parent!==Ts;)h=h.parent;return Xr(h.userData.p)}}const e=Mr.intersectObjects(Zn.children,!0);if(!H&&e.length){let l=e[0].object;for(;l.parent!==Zn;)l=l.parent;return Tt(),hn=0,Ie=L.objects[Zn.children.indexOf(l)],It()}const i=(c=Mr.intersectObject(Za)[0])==null?void 0:c.point;if(!H||!i)return Tt();if(!H.original&&H.type==="flat")return H.from?H.to=[i.x,i.z]:H.from=[i.x,i.z],It();if(!H.original&&H.type==="road"){const l=af(i),h=H.points.at(-1);return(!h||Math.hypot(l.x-h.x,l.z-h.z)>1)&&H.points.push(l),It()}if(H.type==="gate"){const l=L.objects.filter(m=>m.type==="road"&&!m.highway),h=iu(l,i);Object.assign(H,{x:h.x,z:h.z});const u=l.find(m=>nn(m,h,.1));return u&&(H.a=u.a+Math.PI/2),It()}if(H.original||!Kt[H.type].line)return H.x=i.x,H.z=i.z,It();let r=[i.x,i.z];for(const l of L.objects)if(l.len)for(const h of[-.5,.5]){const u=[l.x+Math.cos(l.a)*l.len*h,l.z-Math.sin(l.a)*l.len*h];Math.hypot(u[0]-i.x,u[1]-i.z)<1.5&&(r=u)}if(!H.from)return H.from=r,It();const[s,a]=H.from,o=Math.hypot(r[0]-s,r[1]-a);o<1||(Object.assign(H,{x:(s+r[0])/2,z:(a+r[1])/2,a:Math.atan2(a-r[1],r[0]-s),len:o,end:r}),It())}let Qe=.32,Nn=.84;const Nr=n=>{le.zoom=xs.clamp(le.zoom*n,.25,4),le.updateProjectionMatrix()},en=new Map;let Oa=0,bs=!1;const Yi=fn.domElement;Yi.onpointerdown=n=>{Yi.setPointerCapture(n.pointerId),en.size||(Oa=0,bs=!1),en.set(n.pointerId,[n.clientX,n.clientY]),en.size>1&&(bs=!0)};Yi.onpointermove=n=>{const t=en.get(n.pointerId);if(!t){(H==null?void 0:H.type)==="road"&&!H.original&&!en.size&&n.pointerType==="mouse"&&jh(n);return}const e=()=>{const[h,u]=[...en.values()];return[Math.hypot(h[0]-u[0],h[1]-u[1]),Math.atan2(u[1]-h[1],u[0]-h[0])]},i=en.size===2&&e(),r=n.clientX-t[0],s=n.clientY-t[1];if(en.set(n.pointerId,[n.clientX,n.clientY]),Oa+=Math.abs(r)+Math.abs(s),i){const h=e(),u=16/le.zoom/innerHeight;return Zt.x-=u*(Math.cos(Qe)*r+Math.sin(Qe)*s/Math.sin(Nn)),Zt.z+=u*(Math.sin(Qe)*r-Math.cos(Qe)*s/Math.sin(Nn)),Qe+=Math.atan2(Math.sin(h[1]-i[1]),Math.cos(h[1]-i[1])),Nr(h[0]/i[0])}if(bs)return;if((H==null?void 0:H.type)==="road"&&!H.original&&n.pointerType==="touch"&&H.points.length&&Oa>10){jh(n);return}const a=32/le.zoom/innerHeight,o=Math.cos(Qe),c=Math.sin(Qe),l=s*a/Math.sin(Nn);Zt.x=xs.clamp(Zt.x-o*r*a-c*l,-55,55),Zt.z=xs.clamp(Zt.z+c*r*a-o*l,-55,55)};Yi.onpointerup=n=>{en.delete(n.pointerId),!en.size&&bs&&(H==null?void 0:H.type)==="road"&&!H.original&&It(),!en.size&&!bs&&(Oa<10||n.pointerType==="touch"&&(H==null?void 0:H.type)==="road"&&!H.original&&H.points.length)&&hv(n.clientX,n.clientY)};Yi.onpointerleave=()=>{!en.size&&(H==null?void 0:H.type)==="road"&&!H.original&&It()};Yi.onpointercancel=n=>en.delete(n.pointerId);Yi.onwheel=n=>Nr(n.deltaY<0?1.1:.9);addEventListener("resize",fs);const uv=new Ot(12179670),fv=new Ot(2372175);Se.background=new Ot;const Es=new Le,Ea=Float32Array.from({length:1800},()=>Math.random()*42-21);Es.setAttribute("position",new un(Ea,3));const Ta=new ax(Es,new Iu({color:12445439,size:.065}));Se.add(Ta);const dv=dx(Se),Bi=new Ue;Xu(Bi,0,0,14980918,0);Se.add(Bi);const pi=document.createElement("div");pi.className="speech";document.body.append(pi);const Ni=new z;function pv(){const n=L.chat,t=n?L.day*24+L.clock-n.start:1/0;if(pi.hidden=!0,t>=2.35||t<0)return;const e=ys.get(t<1.16?n.speaker:n.listener),i=as.get(e);if(!(i!=null&&i.visible)||e.activity!=="Talking"||(Ni.copy(i.position),Ni.y+=1.5,Ni.project(le),Math.abs(Ni.x)>.96||Math.abs(Ni.y)>.8))return;pi.hidden=!1;const r=e.name.split(" ")[0]+" · "+(t<1.16?n.question:n.reply);pi.textContent!==r&&(pi.textContent=r),pi.style.left=Math.max(105,Math.min(innerWidth-105,(Ni.x+1)*innerWidth/2))+"px",pi.style.top=(1-Ni.y)*innerHeight/2+"px"}const Ts=new Ue,as=new Map;Se.add(Ts);const wa=new Du(new Le,new ox({color:16773037,dashSize:.7,gapSize:.45}));Se.add(wa);function mv(){wa.geometry.dispose(),wa.geometry=new Le().setFromPoints(Array.from({length:256},(n,t)=>{const e=t*Math.PI/128,i=Math.min(As(e),L.radius),r=i*Math.cos(e),s=i*Math.sin(e);return new z(r,pe(r,s)+.15,s)})),wa.computeLineDistances()}Ct("population").onclick=cf;Ct("manage").onclick=()=>vl();Ct("status").onclick=()=>vl();function gv(){Tt(),re("Owned radius · "+L.radius+" m. Zoom out to see the dashed boundary.",[["Expand 12 m · ₹4000",()=>{Ur(4e3)&&(L.radius+=12,Tt(),Jn())},L.radius>=70],["Close",Tt]])}function hf(){L.clock=0;const n=Ex(L);Ie!=null&&Ie.units&&(L.day-1)%30===0&&It(),n&&ke(n),_l(),Ne(L)}function uf(){var n;Oc(L,Ye,!0),Sx(L),Ga(L),hs=Va(L),dn(),Ie&&!Ct("rent")&&!Ct("panel").querySelector("[data-submenu], details[open]")&&((n=document.activeElement)==null?void 0:n.id)!=="room"?It():ni&&ni()}addEventListener("keydown",n=>{ds&&n.key==="d"&&(hf(),uf())});addEventListener("pagehide",()=>Ne(L));let da=performance.now();Ga(L);fn.setAnimationLoop(n=>{var u,m,f,g,_,d,p,E,S,v;if(document.hidden){da=n;return}if(L.graphics==="low"&&n-da<32)return;const t=Math.min(.2,(n-da)/1e3);da=n;const e=Math.floor(L.clock);(!L.community||L.objects.some(w=>w.units))&&(L.clock+=t*cn*.4),e!==Math.floor(L.clock)&&bx(L),L.clock>=24&&hf(),e!==Math.floor(L.clock)&&uf();const i=L.clock;if(Ta.visible=L.weather==="Rain",Ta.visible){Ta.position.set(Zt.x,0,Zt.z);for(let w=1;w<Es.drawRange.count*3;w+=3)Ea[w]-=t*cn*12,Ea[w]<-2&&(Ea[w]=18);Es.attributes.position.needsUpdate=!0}Wx(L.clock*2.5),iv(L.clock*2.5);const r=Rx(L,t*cn),s=(u=L.zones)==null?void 0:u[0];if(wr.visible=Xn.visible=!!s,s){const[w,T]=s.plots[0];Xn.position.set(w,pe(w,T),T);const R=(s.time||0)/(s.investor?10:4);Xn.rotation.y=s.a||0;const C=Kt[s.kind]||Kt.flat;Xn.scale.set(C.w/5,.2+R*(s.kind==="company"?10:s.kind==="apartment"||s.kind==="factory"?4:2.2),C.d/5),wr.position.copy(Xn.position),wr.position.x-=C.w/2+.45,Qn.rotation.y=.76*Math.sin(R*9),Qn.position.y=Xn.scale.y+3.1,fa.scale.y=1.5+.85*Math.sin(R*21),fa.position.y=-fa.scale.y/2,Qx.position.y=-fa.scale.y,No.scale.y=Qn.position.y,No.position.y=No.scale.y/2}r&&(Rs(L),Ka(),dn(),Ne(L),ke(Be(r)+(r.investor?" open · Hiring":" ready · Set rent")),(H==null?void 0:H.type)==="flat"&&It());const a=Nf(L,t*cn);if(a&&(ke(a),_l(),dn(),Ne(L),Ie!=null&&Ie.units&&!Ct("rent")&&!Ct("panel").querySelector("[data-submenu], details[open]")&&((m=document.activeElement)==null?void 0:m.id)!=="room"&&It()),dv(L.objects.find(w=>w.highway),t*cn),Bi.visible=!!((f=L.shuttle)!=null&&f.path),Bi.visible){const{time:w,path:T,length:R}=L.shuttle,{x:C,z:M,angle:x}=kf(T,R*Math.min(1,w/3,(8-w)/4));Bi.position.set(C,pe(C,M)+.16+os(L.objects,{x:C,z:M},x),M),Bi.rotation.y=x+Math.PI*Math.min(1,Math.max(0,w-3)),Bi.scale.setScalar(.79)}const o=_i&&!hs.includes(_i)?[...hs,_i]:hs,c=new Set(o);let l=!1;for(const[w,T]of as)(ys.get(w.id)!==w||!c.has(w))&&(Ts.remove(T),as.delete(w),w===_i&&Tt());for(const w of o){let T=as.get(w);T||(T=Nx(w.id),Ts.add(T),T.userData.p=w,as.set(w,T));const R=(g=w.path)==null?void 0:g.length;Bf(w,t*cn*(w.plan==="Jogging"?4.1:w.trait==="Active"?3.3:w.trait==="Quiet"?2.4:2.9)),R&&!w.path.length&&(l=!0);const C=Math.hypot(T.position.x-w.x,T.position.z-w.z),M=T.userData.placed&&C>.04&&C<7&&!((_=w.path)!=null&&_.length),x=((d=w.path)==null?void 0:d.length)||M,P=M?Math.min(1,t*cn*3/C):1,O=T.position.x+(w.x-T.position.x)*P,B=T.position.z+(w.z-T.position.z)*P;T.userData.placed=!0;const q=Math.atan2(w.x-T.position.x,w.z-T.position.z),Y=Gr.get(w.dest),k=Y==null?void 0:Y.o,K=w.seat;if(T.visible=!["Home","Sheltering"].includes(w.activity),T.position.set(O,pe(O,B)+.15,B),!((p=w.path)!=null&&p.length)&&k&&!k.len&&nn(k,T.position)&&(T.position.y=Y.base+(K?.12:.1)),T.rotation.y=M?q:x?w.angle:(k==null?void 0:k.a)||0,!x&&k&&!k.len&&!w.partner&&k.type!=="bench"){const X=k.type==="parking"?(S=(E=L.vehicles)==null?void 0:E[w.id])==null?void 0:S.bay:k;X&&(T.rotation.y=Math.atan2(X.x-w.x,X.z-w.z))}w.meeting&&w.seat&&(k==null?void 0:k.type)!=="bench"&&(T.position.y-=.13),w.raining=L.weather==="Rain",Ox(T,w,ys.get(w.partner),i*2.5,x),w===_i&&(Zt.x=O,Zt.z=B,Ct("panel").firstChild.textContent=w.name+" · "+Ml(w))}l&&(Qh(L),Sa!==(L.favours||0)&&dn(),Ie&&!Ct("rent")&&!Ct("panel").querySelector("[data-submenu], details[open]")&&((v=document.activeElement)==null?void 0:v.id)!=="room"?It():ni&&ni());for(const w of Zn.children){const T=Math.hypot(w.position.x-Zt.x,w.position.z-Zt.z)>25||le.zoom<.65||L.graphics==="low";T!==w.userData.far&&(w.userData.far=T,w.traverse(R=>{R.isMesh&&!R.userData.own&&(R.visible=!T||!R.userData.small&&Math.max(...R.scale.toArray())>.65)}))}Ct("debug").textContent=ds?`Day ${L.day} · ${Ye.length} residents · ${fn.info.render.calls} draws · D skips day`:"";const h=xs.clamp(Math.sin((i-6)/24*Math.PI*2)*1.8+.3,0,1);Se.background.lerpColors(fv,uv,h),ju.intensity=.6+h,Tn.intensity=.2+h*(L.weather==="Clear"?1.8:.6);for(const w of Px())w.emissiveIntensity=(1-h)*.9;le.position.set(Zt.x+250*Math.sin(Qe)*Math.cos(Nn),250*Math.sin(Nn),Zt.z+250*Math.cos(Qe)*Math.cos(Nn)),le.lookAt(Zt),Tn.position.set(Zt.x-12,24,Zt.z+14),Tn.target.position.copy(Zt),Gx(t*cn),Hx(),fn.render(Se,le),pv()});fs();function Uc(){const n=L.objects.find(t=>t.units)||L.objects.find(t=>!t.fixed&&!t.feeder);n?Zt.set(n.x,0,n.z):(Zt.set(14,0,-39),Qe=.72),le.zoom=n?1:.74,le.updateProjectionMatrix()}Uc();Ka();dn();jr();L.community&&!$i(L).length&&ke("Roads → Zones → Set rent");for(const[n,t]of[["+",()=>Nr(1.3)],["−",()=>Nr(1/1.3)],["⟲",()=>Qe-=Math.PI/4],["⟳",()=>Qe+=Math.PI/4],["Tilt",()=>Nn=Nn>1?.35:Nn+.27]]){const e=document.createElement("button");e.textContent=n,e.onclick=t,Ct("view").append(e)}
