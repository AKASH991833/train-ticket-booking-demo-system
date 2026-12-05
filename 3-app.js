(function(){
const $=s=>document.querySelector(s), V=$("#view");
const LS={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
let master=LS.get("re_master",null); if(!master){master=SAMPLE_MASTER; LS.set("re_master",master)}
let history=LS.get("re_hist",[]);
const today=new Date(); const iso=d=>d.toISOString().slice(0,10);
const S={step:1,from:"SHG",to:"LTT",date:iso(new Date(+today+864e5)),cls:"3A",quota:"GN",train:null,pax:[],contact:"9999900000",upi:"",booking:null,auto:false};
const stn=c=>(STATIONS.find(s=>s[0]===c)||[c,c])[1];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function hash(str){let h=2166136261;for(const c of str){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)}
function setStep(n){S.step=n;[...document.querySelectorAll("#steps li")].forEach(li=>{const s=+li.dataset.s;li.className=s===n?"on":s<n?"done":""});window.scrollTo(0,0)}
function fmtDate(d){return new Date(d+"T00:00").toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"})}
function times(t){const [h,m]=t.dep.split(":").map(Number);const tot=h*60+m+Math.round(t.dur*60);const d=Math.floor(tot/1440);const a=tot%1440;return {arr:String(Math.floor(a/60)).padStart(2,"0")+":"+String(a%60).padStart(2,"0"),d}}
function avail(t,cls,date,quota){const h=hash(t.no+cls+date+quota);const r=h%100;const n=(h>>>8)%140+1;
 if(r<55) return {k:"AVL",n,txt:"AVAILABLE "+String(n).padStart(3,"0")};
 if(r<72) return {k:"RAC",n:n%25+1,txt:"RAC "+(n%25+1)};
 return {k:"WL",n:n%45+1,txt:"WL "+(n%45+1)}}
function fare(t,cls,quota,n){const c=CLASSES[cls];let base=Math.round(t.base*c.mult/5)*5;const res=cls==="SL"?20:cls==="3A"||cls==="CC"?40:cls==="2A"?50:60;const sf=45;let tk=0;if(quota==="TQ")tk=Math.min(Math.round(base*0.3),cls==="SL"?200:cls==="3A"?400:500);
 const sub=base+res+sf+tk;const gst=cls==="SL"?0:Math.round(sub*0.05);return {base,res,sf,tk,gst,per:sub+gst,total:(sub+gst)*n}}
function inr(n){return "\u20B9"+n.toLocaleString("en-IN")}
function stationInput(id,val){return `<div class="ac"><input id="${id}" value="${esc(val)}" autocomplete="off"><ul hidden></ul></div>`}
function wireAc(id,key){const i=$("#"+id),u=i.nextElementSibling;
 const show=()=>{const q=i.value.toLowerCase();const m=STATIONS.filter(s=>(s[0]+s[1]).toLowerCase().includes(q)).slice(0,8);u.innerHTML=m.map(s=>`<li data-c="${s[0]}">${s[1]} <span class="mut">(${s[0]})</span></li>`).join("");u.hidden=!m.length};
 i.onfocus=()=>{i.select();show()};i.oninput=show;
 u.onmousedown=e=>{const li=e.target.closest("li");if(li){S[key]=li.dataset.c;i.value=stn(S[key])+" ("+S[key]+")";u.hidden=true}};
 i.onblur=()=>{u.hidden=true;i.value=stn(S[key])+" ("+S[key]+")"};i.value=stn(S[key])+" ("+S[key]+")"}

// ---------- step 1
function viewJourney(){setStep(1);
 V.innerHTML=`
 <div class="auto"><b>&#9889; Smart Booking</b><div class="small" style="margin:4px 0 10px">Pick passengers from your Master List. The system fills the journey, finds the train, adds names, calculates fare and takes you straight to the payment QR. You only pay.</div>
  <div class="row"><button id="smart">Smart Book: ${esc(stn(S.from))} &rarr; ${esc(stn(S.to))}</button><span class="small">Uses the journey below and picks the best train automatically.</span></div></div>
 <div class="card"><h2>Plan your journey</h2>
  <div class="grid">
   <div><label>From</label>${stationInput("f",S.from)}</div>
   <div><label>To</label>${stationInput("t",S.to)}</div>
   <div><label>Date</label><input type="date" id="d" min="${iso(today)}" value="${S.date}"></div>
   <div><label>Class</label><select id="c">${Object.entries(CLASSES).map(([k,v])=>`<option value="${k}" ${S.cls===k?"selected":""}>${v.name} (${k})</option>`).join("")}</select></div>
   <div><label>Quota</label><select id="q">${Object.entries(QUOTAS).map(([k,v])=>`<option value="${k}" ${S.quota===k?"selected":""}>${v}</option>`).join("")}</select></div>
  </div>
  <div class="row" style="margin-top:14px"><button class="btn" id="go">Search Trains</button><button class="btn alt" id="swap">&#8646; Swap</button></div></div>`;
 wireAc("f","from");wireAc("t","to");
 $("#d").onchange=e=>S.date=e.target.value;$("#c").onchange=e=>S.cls=e.target.value;$("#q").onchange=e=>S.quota=e.target.value;
 $("#swap").onclick=()=>{[S.from,S.to]=[S.to,S.from];viewJourney()};
 $("#go").onclick=()=>{if(S.from===S.to)return alert("From and To cannot be same");viewTrains()};
 $("#smart").onclick=smartBook}

// ---------- step 2
function matching(){let l=TRAINS.filter(t=>t.from===S.from&&t.to===S.to);
 if(!l.length){ // synthesize a few trains for any pair so demo never dead-ends
  const h=hash(S.from+S.to);const mk=(i,n,dep,dur,cls)=>({no:String(10000+(h%80000)+i),name:n,from:S.from,to:S.to,dep,dur:dur+(h%7),cls,base:300+(h%700),days:"Daily"});
  l=[mk(0,stn(S.from).split(" ")[0]+" Express","06:30",9,["SL","3A","2A","CC"]),mk(1,stn(S.to).split(" ")[0]+" Superfast","14:45",8,["SL","3A","2A","1A"]),mk(2,"Rajdhani Link","20:15",7,["3A","2A","1A"])]}
 return l}
function viewTrains(){setStep(2);const l=matching();
 V.innerHTML=`<div class="card"><div class="row sp"><h2>${esc(stn(S.from))} &rarr; ${esc(stn(S.to))}</h2><span class="mut">${fmtDate(S.date)} &middot; ${QUOTAS[S.quota]}</span></div><button class="btn alt sm" id="back">&larr; Modify search</button></div>`+
 l.map(t=>{const x=times(t);return `<div class="train"><div class="hd"><div><b>${t.name}</b> <span class="mut">#${t.no}</span><div class="small mut">Runs: ${t.days}</div></div>
 <div class="tm">${t.dep} <span class="mut small">${stn(t.from)}</span> &rarr; ${x.arr}${x.d?` <small>+${x.d}d</small>`:""} <span class="mut small">${stn(t.to)}</span><div class="small mut">${Math.floor(t.dur)}h ${Math.round((t.dur%1)*60)}m</div></div></div>
 <div class="cl">${t.cls.map(c=>{const a=avail(t,c,S.date,S.quota),f=fare(t,c,S.quota,1);return `<div class="cbox ${S.cls===c?"sel":""}" data-t="${t.no}" data-c="${c}"><b>${c} <span class="small mut">${CLASSES[c].name}</span></b><span class="${a.k.toLowerCase()}">${a.txt}</span><div class="small">${inr(f.per)}</div></div>`}).join("")}</div></div>`}).join("");
 $("#back").onclick=viewJourney;
 V.querySelectorAll(".cbox").forEach(b=>b.onclick=()=>{S.train=matching().find(t=>t.no===b.dataset.t);S.cls=b.dataset.c;viewPax()})}

// ---------- step 3
function paxForm(p){p=p||{name:"",age:30,gender:"M",berth:"No Preference",food:"Veg"};
 return `<div class="card" id="pf"><h3>${p.id?"Edit":"Add"} passenger</h3><div class="grid">
 <div><label>Name</label><input id="pn" value="${esc(p.name)}"></div><div><label>Age</label><input id="pa" type="number" min="1" max="120" value="${p.age}"></div>
 <div><label>Gender</label><select id="pg">${["M","F","T"].map(g=>`<option ${p.gender===g?"selected":""}>${g}</option>`)}</select></div>
 <div><label>Berth preference</label><select id="pb">${["No Preference","Lower","Middle","Upper","Side Lower","Side Upper"].map(g=>`<option ${p.berth===g?"selected":""}>${g}</option>`)}</select></div>
 <div><label>Food</label><select id="pfd">${["Veg","Non-Veg","No Food"].map(g=>`<option ${p.food===g?"selected":""}>${g}</option>`)}</select></div></div>
 <div class="row" style="margin-top:10px"><button class="btn sm" id="ps">Save to Master List</button><button class="btn alt sm" id="pc">Cancel</button></div></div>`}
function viewPax(editing){setStep(3);const t=S.train,a=avail(t,S.cls,S.date,S.quota);
 V.innerHTML=`<div class="card"><div class="row sp"><div><b>${t.name}</b> #${t.no}<div class="small mut">${stn(S.from)} &rarr; ${stn(S.to)} &middot; ${fmtDate(S.date)} &middot; ${S.cls} &middot; <span class="${a.k.toLowerCase()}">${a.txt}</span></div></div><button class="btn alt sm" id="back">&larr; Change train</button></div></div>
 <div class="card"><div class="row sp"><h2>Master List</h2><button class="btn alt sm" id="add">+ Add passenger</button></div>
 <p class="small mut">Tap names to select (max 6). Saved once, reused for every booking.</p>
 ${master.map(p=>`<div class="pax ${S.pax.includes(p.id)?"sel":""}" data-id="${p.id}"><input type="checkbox" ${S.pax.includes(p.id)?"checked":""}><div style="flex:1"><b>${esc(p.name)}</b> <span class="small mut">${p.age}${p.gender}</span><div><span class="chip">${p.berth}</span><span class="chip">${p.food}</span></div></div><button class="btn alt sm ed" data-id="${p.id}">Edit</button><button class="btn bad sm dl" data-id="${p.id}">&times;</button></div>`).join("")||'<p class="mut">No passengers saved.</p>'}
 </div><div id="formslot">${editing?paxForm(editing==="new"?null:master.find(x=>x.id===editing)):""}</div>
 <div class="card"><div class="grid"><div><label>Mobile for ticket SMS</label><input id="ct" value="${esc(S.contact)}" maxlength="10"></div></div>
 <div class="row sp" style="margin-top:12px"><span id="cnt" class="mut">${S.pax.length} selected</span><button class="btn" id="next">Continue &rarr;</button></div></div>`;
 $("#back").onclick=viewTrains;$("#add").onclick=()=>viewPax("new");$("#ct").oninput=e=>S.contact=e.target.value;
 V.querySelectorAll(".pax").forEach(el=>el.onclick=e=>{if(e.target.closest("button"))return;const id=+el.dataset.id;const i=S.pax.indexOf(id);if(i>=0)S.pax.splice(i,1);else if(S.pax.length<6)S.pax.push(id);else alert("Max 6 passengers per ticket");viewPax()});
 V.querySelectorAll(".ed").forEach(b=>b.onclick=()=>viewPax(+b.dataset.id));
 V.querySelectorAll(".dl").forEach(b=>b.onclick=()=>{const id=+b.dataset.id;master=master.filter(p=>p.id!==id);S.pax=S.pax.filter(x=>x!==id);LS.set("re_master",master);viewPax()});
 if(editing){$("#pc").onclick=()=>viewPax();$("#ps").onclick=()=>{const n=$("#pn").value.trim();if(!n)return alert("Enter name");const o={name:n,age:+$("#pa").value||30,gender:$("#pg").value,berth:$("#pb").value,food:$("#pfd").value};
  if(editing==="new"){o.id=Date.now();master.push(o)}else Object.assign(master.find(x=>x.id===editing),o);LS.set("re_master",master);viewPax()}}
 $("#next").onclick=()=>{if(!S.pax.length)return alert("Select at least one passenger");if(!/^\d{10}$/.test(S.contact))return alert("Enter 10 digit mobile");viewReview()}}

// ---------- step 4
function viewReview(){setStep(4);const t=S.train,n=S.pax.length,f=fare(t,S.cls,S.quota,n),a=avail(t,S.cls,S.date,S.quota);const ps=S.pax.map(id=>master.find(p=>p.id===id));
 V.innerHTML=`<div class="card"><h2>Review booking</h2><div><b>${t.name}</b> #${t.no} &middot; ${S.cls} &middot; ${QUOTAS[S.quota]}</div><div class="mut small">${fmtDate(S.date)} &middot; ${t.dep} ${stn(S.from)} &rarr; ${times(t).arr} ${stn(S.to)}</div>
 <p>Status now: <b class="${a.k.toLowerCase()}">${a.txt}</b></p>
 <table><tr><th>#</th><th>Passenger</th><th>Age/Sex</th><th>Berth</th><th>Food</th></tr>${ps.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.name)}</td><td>${p.age}/${p.gender}</td><td>${p.berth}</td><td>${p.food}</td></tr>`).join("")}</table></div>
 <div class="card"><h3>Fare</h3><table><tr><td>Base fare x ${n}</td><td>${inr(f.base*n)}</td></tr><tr><td>Reservation</td><td>${inr(f.res*n)}</td></tr><tr><td>Superfast</td><td>${inr(f.sf*n)}</td></tr>${f.tk?`<tr><td>Tatkal charge</td><td>${inr(f.tk*n)}</td></tr>`:""}${f.gst?`<tr><td>GST 5%</td><td>${inr(f.gst*n)}</td></tr>`:""}<tr><th>Total</th><th>${inr(f.total)}</th></tr></table>
 <div class="row sp" style="margin-top:12px"><button class="btn alt" id="b">&larr; Edit passengers</button><button class="btn ok" id="pay">Proceed to Pay ${inr(f.total)}</button></div></div>`;
 $("#b").onclick=()=>viewPax();$("#pay").onclick=viewPay}

// ---------- step 5
let tmr;
function viewPay(){setStep(5);clearInterval(tmr);const n=S.pax.length,f=fare(S.train,S.cls,S.quota,n);const ref="RE"+Date.now().toString().slice(-8);
 const upi=`upi://pay?pa=raileasy.demo@upi&pn=RailEasy%20Demo&am=${f.total}.00&cu=INR&tn=${ref}`;
 const qr=qrcode(0,"M");qr.addData(upi);qr.make();
 V.innerHTML=`<div class="card qrbox"><h2>Scan &amp; Pay</h2><div class="mut small">Order ${ref} &middot; ${S.train.name} ${S.cls}</div>
 <div style="font-size:32px;font-weight:800;margin:8px 0">${inr(f.total)}</div><div class="qr">${qr.createSvgTag({cellSize:6,margin:0,scalable:true}).replace("<svg",'<svg style="width:240px;height:240px"')}</div>
 <p class="small mut">Demo QR. In the live system this opens any UPI app (GPay, PhonePe, Paytm).</p>
 <div>Session expires in <span class="timer" id="tm">05:00</span></div>
 <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ok" id="paid">I have paid (simulate)</button><button class="btn alt" id="cx">Cancel</button></div></div>`;
 let left=300;tmr=setInterval(()=>{left--;const e=$("#tm");if(!e){clearInterval(tmr);return}e.textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");if(left<=0){clearInterval(tmr);alert("Payment session expired");viewReview()}},1000);
 $("#cx").onclick=()=>{clearInterval(tmr);viewReview()};$("#paid").onclick=()=>{clearInterval(tmr);book(ref,f)}}

// ---------- booking + step 6
function berthFor(cls,pref,i,seed){const typ=["LB","MB","UB","LB","MB","UB","SL","SU"];const want={"Lower":["LB"],"Middle":["MB"],"Upper":["UB"],"Side Lower":["SL"],"Side Upper":["SU"]}[pref];
 let n=(seed+i*3)%72+1;if(want){for(let k=0;k<72;k++){const m=(n+k-1)%72+1;if(want.includes(typ[(m-1)%8])){n=m;break}}}return {n,t:typ[(n-1)%8]}}
function book(ref,f){const t=S.train,a=avail(t,S.cls,S.date,S.quota);const pnr=String(4000000000+hash(ref+t.no)%999999999);
 const coach=(S.cls==="SL"?"S":S.cls==="3A"?"B":S.cls==="2A"?"A":S.cls==="1A"?"H":"C")+(hash(pnr)%6+1);
 const ps=S.pax.map((id,i)=>{const p=master.find(x=>x.id===id);let st;
  if(a.k==="AVL"||S.cls==="CC"&&a.k!=="WL"){const b=berthFor(S.cls,p.berth,i,hash(pnr));st={s:"CNF",seat:coach+"/"+b.n+" "+b.t}}
  else if(a.k==="RAC")st={s:"RAC",seat:"RAC "+(a.n+i)};else st={s:"WL",seat:"WL "+(a.n+i)};return {...p,...st}});
 S.booking={pnr,ref,train:{no:t.no,name:t.name,dep:t.dep,arr:times(t).arr},from:S.from,to:S.to,date:S.date,cls:S.cls,quota:S.quota,ps,total:f.total,at:new Date().toISOString(),contact:S.contact};
 history.unshift(S.booking);LS.set("re_hist",history);viewTicket(S.booking)}
function viewTicket(b,fromHist){setStep(6);const qr=qrcode(0,"M");qr.addData("RAILEASY-DEMO|PNR:"+b.pnr+"|"+b.train.no+"|"+b.date+"|"+b.ps.length+"pax");qr.make();
 const cnf=b.ps.every(p=>p.s==="CNF");
 V.innerHTML=`<div class="card"><div class="row sp"><h2>${cnf?"Booking confirmed":"Booking placed"} &#10003;</h2><span class="badge ${cnf?"cnf":b.ps[0].s.toLowerCase()}">${cnf?"CONFIRMED":b.ps[0].s}</span></div>
 <p class="small mut">Payment received ${inr(b.total)}. Ticket details sent to ${esc(b.contact)} (demo).</p>
 <div class="ticket"><div class="row sp"><div><div class="mut small">PNR</div><div style="font-size:26px;font-weight:800;letter-spacing:1px">${b.pnr}</div></div><div class="qr" style="background:#fff;padding:6px;border-radius:8px">${qr.createSvgTag({cellSize:3,margin:0,scalable:true}).replace("<svg",'<svg style="width:96px;height:96px"')}</div></div>
 <p><b>${b.train.name}</b> #${b.train.no} &middot; ${b.cls} &middot; ${QUOTAS[b.quota]}<br><span class="mut">${fmtDate(b.date)} &middot; ${b.train.dep} ${stn(b.from)} &rarr; ${b.train.arr} ${stn(b.to)}</span></p>
 <table><tr><th>#</th><th>Passenger</th><th>Age/Sex</th><th>Status</th><th>Coach/Berth</th></tr>${b.ps.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.name)}</td><td>${p.age}/${p.gender}</td><td><b>${p.s}</b></td><td>${p.seat}</td></tr>`).join("")}</table>
 <p class="small mut">Demo ticket for presentation. Not valid for travel.</p></div>
 <div class="row noprint" style="margin-top:12px"><button class="btn" onclick="window.print()">Print / Save PDF</button><button class="btn alt" id="nb">Book another</button></div></div>`;
 $("#nb").onclick=()=>{S.train=null;S.pax=[];viewJourney()}}
function viewHistory(){setStep(6);V.innerHTML=`<div class="card"><h2>My Bookings</h2>${history.length?`<table><tr><th>PNR</th><th>Journey</th><th>Date</th><th>Pax</th><th>Paid</th></tr>${history.map((b,i)=>`<tr style="cursor:pointer" data-i="${i}"><td>${b.pnr}</td><td>${b.from}&rarr;${b.to} ${b.train.no}</td><td>${b.date}</td><td>${b.ps.length}</td><td>${inr(b.total)}</td></tr>`).join("")}</table><p class="small mut">Tap a row to open the ticket.</p><button class="btn bad sm" id="clr">Clear history</button>`:'<p class="mut">No bookings yet.</p>'}<div style="margin-top:12px"><button class="btn alt" id="hb">&larr; Back</button></div></div>`;
 $("#hb").onclick=viewJourney;V.querySelectorAll("tr[data-i]").forEach(r=>r.onclick=()=>viewTicket(history[+r.dataset.i]));const c=$("#clr");if(c)c.onclick=()=>{history=[];LS.set("re_hist",history);viewHistory()}}

// ---------- smart booking (auto flow)
function smartBook(){if(S.from===S.to)return alert("From and To cannot be same");
 const l=matching();let pick=null;
 // best = confirmed availability in chosen class, earliest departure
 const ok=l.filter(t=>t.cls.includes(S.cls)).map(t=>({t,a:avail(t,S.cls,S.date,S.quota)}));
 pick=(ok.find(x=>x.a.k==="AVL")||ok.find(x=>x.a.k==="RAC")||ok[0]);
 if(!pick){alert("No train with "+S.cls+" on this route. Pick another class.");return}
 S.train=pick.t;S.pax=master.slice(0,Math.min(2,master.length)).map(p=>p.id);
 setStep(2);
 V.innerHTML=`<div class="card"><h2>&#9889; Smart Booking running...</h2><div class="log" id="lg"></div></div>`;
 const steps=[`Journey: ${stn(S.from)} -> ${stn(S.to)} on ${S.date}, ${S.cls}`,`Searching trains... ${l.length} found`,`Best pick: ${pick.t.name} #${pick.t.no} (${pick.a.txt})`,`Master List: adding ${S.pax.map(id=>master.find(p=>p.id===id).name).join(", ")}`,`Applying berth and food preferences`,`Calculating fare: ${inr(fare(pick.t,S.cls,S.quota,S.pax.length).total)}`,`Generating payment QR... done. Only payment left.`];
 let i=0;const lg=$("#lg");const iv=setInterval(()=>{lg.textContent+="\u2713 "+steps[i]+"\n";i++;if(i===steps.length){clearInterval(iv);setTimeout(viewPay,700)}},650)}

$("#navHistory").onclick=viewHistory;
$("#themeBtn").onclick=()=>{document.body.classList.toggle("dark");LS.set("re_dark",document.body.classList.contains("dark"))};
if(LS.get("re_dark",false))document.body.classList.add("dark");
window.__S=S;viewJourney();
})();
