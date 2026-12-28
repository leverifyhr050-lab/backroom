{
/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(n,c)=>`<svg class="i${c?' '+c:''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
const tick='<span class="tk" title="Verified seller"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M4.5 8.3l2.2 2.2 4.8-5" stroke="var(--card)" stroke-width="2" fill="none"/></svg></span>';
const STARP='M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.5 6.5 20.4l1-6.3L3 9.7l6.2-.9z';
const stars=r=>`<span class="stars" role="img" aria-label="${r.toFixed(1)} out of 5">${[1,2,3,4,5].map(i=>`<svg viewBox="0 0 24 24"><path d="${STARP}" fill="${i<=Math.round(r)?'var(--ink)':'none'}" stroke="var(--ink)" stroke-width="1.6"/></svg>`).join('')}</span>`;
const plural=(n,a,b)=>n+' '+(n===1?a:(b||a+'s'));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const usd=n=>'$'+Math.round(n).toLocaleString('en-US');
const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})};
const weekday=()=>new Date().toLocaleDateString('en-US',{weekday:'long'});
function nextThu(){const d=new Date();let a=(4-d.getDay()+7)%7;if(a===0&&d.getHours()>=19)a=7;return a===0?'Tonight':day(a)}
const spark=down=>{const p=[20,18,22,16,19,17,18].concat(down?[40,48,51,47,50]:[17,15,19,16,15]);const st=300/(p.length-1);return `<svg class="sp" viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true"><polyline points="${p.map((y,i)=>(i*st).toFixed(1)+','+y).join(' ')}" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`};

/* ================= state ================= */
const K='backroom-app-v8';
let S=null;
try{S=JSON.parse(localStorage.getItem(K)||'null')}catch(e){S=null}
if(!S||S.v!==8)S=seed();
S.sheet=null;
const TMP={connecting:null,proof:null,key:'',img:'',cert:''};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
window.claude?.hot?.snapshot?.(()=>S);

const isBiz=()=>S.mode==='biz';
const cur=()=>S.nav[S.nav.length-1];
const conn=()=>MARKETS.filter(m=>S.me.stores[m[0]]).length;
const meName=()=>S.me.hide||!S.me.name.trim()?S.me.alias:S.me.name.trim();
const V=id=>S.vendors.find(v=>v.id===id);
const T=t=>TYPES.find(x=>x[0]===t)||TYPES[0];
const A1=id=>S.alerts.find(a=>a.id===id);
const Q=id=>S.reqs.find(r=>r.id===id);
const P=id=>{if(id==='me')return{alias:meName(),cat:S.me.cat,band:S.me.band,yrs:S.me.yrs,mk:conn(),fixes:0,me:true};const v=V(id);if(v)return{alias:v.name,biz:v};const sh=S.shops&&S.shops.find(x=>x.id===id);if(sh)return{alias:sh.name,cat:sh.cat,band:'',yrs:0,mk:sh.mk.length,fixes:0,biz:{type:sh.cat,where:sh.city},shop:sh};return PEOPLE[id]||{alias:'Seller',cat:'',band:'',yrs:0,mk:0,fixes:0}};
const ini=a=>String(a).split(' ').filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'?';
const av=(id,cls)=>{const p=P(id);const f=!p.biz&&!(id==='me'&&!S.me.hide&&S.me.name.trim())&&FACE[String(p.alias).split(' ')[1]];return `<span class="av ${p.biz?'v ':''}${cls||''}" style="background:${COL[id]||(p.shop?scol(id):'#41525c')}" aria-hidden="true">${f?`<svg class="fc" viewBox="0 0 64 64">${f}</svg>`:esc(ini(p.alias))}</span>`};
const n_=a=>a.n+(a.me?1:0);

/* A business earns three levels. The last one cannot be bought. */
const avg=v=>{const r=v.reviews.filter(x=>!x.pending);return r.length?r.reduce((a,b)=>a+b.r,0)/r.length:0};
const proofs=v=>v.reviews.filter(x=>!x.pending).length;
const level=v=>proofs(v)>=2&&avg(v)>=3.5?3:v.lv;
const LV=['','Registered','Checked','Proven by sellers'];
const lvTag=v=>{const l=level(v);return `<span class="tag ${l===3?'t':'g'}">${l===3?ic('check','s'):''}${LV[l]}</span>`};

function who(id,o={}){
 const p=P(id);
 const sub=(p.biz?[p.biz.type,p.biz.where]:[p.cat,(p.band||'').replace(' a year',''),p.yrs?p.yrs+' yrs':'']).filter(Boolean).map(esc).join(' · ')||'Verified seller';
 const go=o.plain?'':p.shop?`data-go="store" data-id="${esc(id)}"`:p.biz?`data-go="business" data-id="${esc(id)}"`:id==='me'?'data-go="you"':`data-go="seller" data-id="${esc(id)}"`;
 const tg=o.plain?'div':'button';
 return `<${tg} class="who" ${go}>${av(id,o.sm?'sm':'')}<span><b>${esc(p.alias)}${p.biz?'':tick}${p.me?' <span class="small">(you)</span>':''}</b><span class="sub">${sub}</span></span></${tg}>`;
}
/* Before a seller picks a quote, a business sees only this. */
const hidden=id=>{const p=P(id);return [p.cat?p.cat+' seller':'A verified seller',p.band].filter(Boolean).map(esc).join(' · ')};
const dv=k=>esc(S.d[k]||'');
const hd=(t,o={})=>`<header class="hd">${o.noback?'':`<button class="ib" data-back aria-label="Back">${ic('back')}</button>`}<h1>${esc(t)}</h1>${o.right||''}</header>`;
const big=(t,p)=>`<div class="pad top"><h1 class="big">${t}</h1>${p?`<p class="lead">${p}</p>`:''}</div>`;
const SEV={r:'Needs you',w:'Watch',c:'Done',n:''};
const myMk=()=>MARKETS.filter(m=>S.me.stores[m[0]]).map(m=>m[1]);const mk1=()=>myMk()[0]||'Amazon US';
const mkSorted=()=>MARKETS.map(x=>x[1]).sort((x,y)=>(myMk().includes(y)?1:0)-(myMk().includes(x)?1:0));
const nrep=v=>(v.reports||[]).length;
const pill=s=>s&&s!=='n'?`<span class="st ${s}">${SEV[s]}</span>`:'';
const row=(o)=>`<button class="rowl" ${o.at}>${o.i?ic(o.i):''}<span class="tx">${esc(o.t)}${o.s?`<small>${esc(o.s)}</small>`:''}</span>${o.r||ic('chev','s')}</button>`;

/* Every card is the same three lines: what happened, how it affects you, one action. */
function card(c,main){
 return `<div class="card c3"><div class="spread">${pill(c.sev)||`<span class="small">${esc(c.k||'')}</span>`}${c.hide?`<button class="x" data-act="hide" data-id="${esc(c.hide)}" aria-label="Hide this">${ic('close','s')}</button>`:''}</div>
 <h3>${esc(c.t)}</h3><p>${esc(c.p)}</p>
 ${c.b?`<button class="btn ${main?'pri':'ln'} ${c.done?'on':''}" ${c.at}>${c.done?ic('check','s'):''}${esc(c.b)}</button>`:''}</div>`;
}
/* ================= pictures ================= */
const usd2=n=>'$'+Number(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const TC=['#9b1240','#0b5a64','#5b3fa8','#8a4d00','#1b3f5e'];
const tcol=id=>TC[[...String(id)].reduce((a,c)=>a+c.charCodeAt(0),0)%TC.length];
/* A post shows a photo, a drawn picture, or its own words in big letters. */
const pic=(p,small)=>p.img?`<img class="art" src="${p.img}" alt="Photo from ${esc(P(p.by).alias)}">`:p.art?art(p.art,small?'':p.lb):`<div class="ttl ${small?'s':''}" style="background:${tcol(p.id)}"><span>${esc(p.t.length>(small?44:120)?p.t.slice(0,small?44:120)+'…':p.t)||'Your words appear here'}</span></div>`;
const nice=a=>({now:'Just now',today:'today'}[a]||String(a).replace(/^(\d+)m$/,'$1 min ago').replace(/^(\d+)h$/,(m,n)=>plural(+n,'hour')+' ago').replace(/^(\d+)d$/,(m,n)=>plural(+n,'day')+' ago').replace(/^(\d+)w$/,(m,n)=>plural(+n,'week')+' ago').replace(/^(\d+)mo$/,(m,n)=>plural(+n,'month')+' ago'));
const fbtn=(id,c)=>S.blk[id]?`<button class="btn sm ln ${c||''}" data-act="unblock" data-id="${id}">Unblock</button>`:`<button class="btn sm ${S.fol[id]?'ln':'pri'} ${c||''}" data-act="follow" data-id="${id}" aria-pressed="${!!S.fol[id]}">${S.fol[id]?'Following':'Follow'}</button>`;

/* ================= version 6 ================= */
const SHOP=id=>S.shops.find(s=>s.id===id);
const myShop=()=>S.shops.find(s=>s.mine);
const MKN=k=>(MARKETS.find(m=>m[0]===k)||[k,k])[1];
const mins=a=>{const m=String(a||'').match(/^(\d+)(m|h|d|w|mo)$/);return a==='now'?0:a==='today'?300:m?+m[1]*{m:1,h:60,d:1440,w:10080,mo:43200}[m[2]]:99999};
const age=x=>mins(x.ago);
const SCOL=['#e4572e','#0e7c6b','#b4690e','#5b3fa8','#1f5a92','#8c2f5d','#3c6e3f','#a34a12','#41525c'];
const scol=id=>SCOL[[...String(id)].reduce((a,c)=>a+c.charCodeAt(0),0)%SCOL.length];
const vtick=tick.replace('Verified seller','Verified store');
const slogo=(s,cls)=>`<span class="av v ${cls||''}" style="background:${scol(s.id)}" aria-hidden="true">${esc(ini(s.name))}</span>`;
const shopHead=(s,o={})=>`<button class="who" data-go="store" data-id="${s.id}">${slogo(s,o.sm?'sm':'')}<span><b>${esc(s.name)}${vtick}</b><span class="sub">${esc(s.cat)} · ${s.mk.map(MKN).join(', ')}</span></span></button>`;
const COM=id=>S.coms.find(c=>c.id===id);
const EV=id=>S.events.find(e=>e.id===id);
const FP=id=>S.fposts.find(f=>f.id===id);
const joined=()=>S.coms.filter(c=>c.joined);
const FK={launch:'New',offer:'Offer',wholesale:'Wholesale',behind:'Behind the scenes',milestone:'Milestone'};
const CKI={Country:'flag',City:'pin',Marketplace:'store',Topic:'bubble'};
const fbtn2=id=>`<button class="btn sm ${S.fol[id]?'ln':'pri'}" data-act="follow" data-id="${id}" aria-pressed="${!!S.fol[id]}">${S.fol[id]?'Following':'Follow'}</button>`;
const unitL=r=>r.type==='Supplier'?'a unit':'in total';
const daysL=r=>r.type==='Supplier'?'until ready':r.type==='Freight'?'door to door':'to deliver';
/* ================= home ================= */
const openClaims=()=>S.claims.filter(c=>c.st==='open');
function todayRows(){
 if(window.BR_LIVE)return liveRows();
 const L=[],a=live(),mk=myMk();
 if(a)L.push({s:'r',n:'−28%',t:`Sales, compared with a normal ${weekday()}`,p:`Not just you: ${n_(a)} sellers in ${a.cat} see the same drop`,b:'See what worked',at:`data-go="alert" data-id="${a.id}"`});
 else L.push({s:'c',n:'Usual',t:`Sales look normal for a ${weekday()}`,p:'Checked every hour against sellers like you'});
 if(S.case&&S.case.step<4)L.push({s:'r',n:STEPS[S.case.step],t:'Your case: '+S.case.reason,p:S.case.step<2?'Next: write your plan':S.case.step===2?'Next: send the appeal':'Appeal sent. Waiting for an answer',b:'Open the case',at:'data-go="case"'});
 const cl=openClaims().sort((x,y)=>x.left-y.left);
 if(cl.length){const c=cl[0];L.push({s:c.left<=3?'r':'w',n:usd(c.worth),t:c.title,p:`${plural(c.left,'day')} left to claim it${cl.length>1?`. ${plural(cl.length-1,'more claim')} open`:''}`,b:'Write the claim',at:`data-go="claim" data-id="${c.id}"`})}
 const late=A1('a3');
 if(mk.includes('Walmart')&&late.sev!=='c')L.push({s:'w',n:'1 day',t:'Walmart payout is late',p:`${n_(late)} sellers see the same. Your account is fine. Lands ${day(1)}`,b:'See payouts and bills',at:'data-go="money"'});
 else{const nx=S.money.pay.filter(p=>mk.includes(p[0])).sort((x,y)=>x[1]-y[1])[0];if(nx)L.push({s:'n',n:usd(nx[2]),t:`Next payout, ${nx[0]}`,p:day(nx[1]),b:'See payouts and bills',at:'data-go="money"'})}
 const ru=S.rules.filter(r=>r.st==='w');
 if(ru.length)L.push({s:'w',n:(ru[0].cost.match(/\$[\d,]+/)||['New'])[0],t:ru[0].title,p:ru[0].you,b:ru.length>1?`See all ${ru.length} rule changes`:'See the rule',at:'data-go="rules"'});
 S.reqs.filter(r=>r.by==='me'&&!r.pick&&r.quotes.length).forEach(r=>L.push({s:'n',n:plural(r.quotes.length,'price'),t:r.what,p:`${r.type==='Supplier'?'From '+usd2(Math.min(...r.quotes.map(q=>q.price)))+' a unit':usd2(Math.min(...r.quotes.map(q=>q.price)))+' in total'}. Your name is still hidden`,b:'Compare quotes',at:`data-go="request" data-id="${r.id}"`}));
 return L;
}
function today(){const L=todayRows(),need=L.filter(x=>x.s==='r').length;
 return `<section class="today" aria-label="Your store today"><div class="tdh"><h2>Your store today</h2><span class="st ${need?'r':'c'}">${need?plural(need,'thing')+(need===1?' needs':' need')+' you':'Nothing needs you'}</span></div>
 ${L.map(x=>{const tg=x.at?'button':'div';return `<${tg} class="trow ${x.s}" ${x.at||''}><b class="tn">${esc(x.n)}</b><span class="tt"><b>${esc(x.t)}</b><small>${esc(x.p)}</small>${x.b?`<em>${esc(x.b)}</em>`:''}</span>${x.at?ic('chev','s'):''}</${tg}>`}).join('')}
 <button class="trow more0" data-go="trouble">${ic('alert')}<span class="tt"><b>Something else wrong?</b><small>Tell Backroom. It checks if other sellers have it too.</small></span>${ic('chev','s')}</button></section>`}
function nowBlock(){const mk=myMk();const L=S.alerts.filter(x=>x.sev!=='c');const mine=L.filter(x=>mk.includes(x.mkt)||x.cat===S.me.cat),rest=L.filter(x=>!mine.includes(x));
 const tile=x=>`<button class="nowc ${x.sev}" data-go="alert" data-id="${x.id}"><b>${n_(x)}</b><span>${esc(x.title)}</span><small>${esc(x.mkt)} · ${esc(x.since.replace('Started ',''))}</small></button>`;
 return `<div class="sec"><h2>Happening now</h2><span class="small">${mine.length?'On your marketplaces':'Elsewhere on Backroom'}</span></div><div class="hs nowr">${(mine.length?mine:rest).map(tile).join('')}</div>`}
const unm=()=>S.threads.filter(t=>t.un&&!t.buyer&&!S.blk[t.with]).length+S.asks.length;
const una=()=>S.notes.filter(n=>n.nw).length;
const KT={Question:'g',Warning:'w',Worked:'t',Poll:'g',Guide:'t',News:'n',Note:'g'},KW={Question:'Question',Warning:'Warning',Worked:'It worked',Poll:'Poll',Guide:'Guide',News:'News',Note:'Note'};
const DT={Question:'Answers',Warning:'What sellers did',Worked:'Comments',Poll:'Comments',Guide:'Comments',News:'Discussion',Note:'Replies'};
const cnt=p=>p.h+(p.hm?1:0);
function pollBox(p){const o=p.poll.opts,tot=o.reduce((s,x)=>s+x[1],0)+(p.poll.my!=null?1:0),v=p.poll.my!=null;
 return `<div class="poll" role="group" aria-label="Poll">${o.map((x,i)=>{const n=x[1]+(p.poll.my===i?1:0),pc=tot?Math.round(n/tot*100):0;return v?`<div class="po ${p.poll.my===i?'my':''}"><i style="width:${pc}%"></i><span>${esc(x[0])}${p.poll.my===i?' '+ic('check','s'):''}</span><b>${pc}%</b></div>`:`<button class="po" data-act="vote" data-id="${p.id}" data-i="${i}">${esc(x[0])}</button>`}).join('')}<small>${plural(tot,'vote')}${v?'':' · tap to vote'}</small></div>`}
/* A question that matches one already answered. */
function already(t){const w=t.toLowerCase().match(/[a-z]{4,}/g)?.filter(x=>!stop.has(x))||[];let best=null,b=1;S.posts.forEach(p=>{if(!p.rep.length||p.by==='me')return;const h=(p.t+' '+p.tag+' '+(p.lb||'')).toLowerCase();const s=w.filter(x=>h.includes(x)).length;if(s>b){b=s;best=p}});return best}
const alrBox=t=>{const al=t.length>10&&(S.d['np-k']||'Question')==='Question'?already(t):null;return al?`<button class="al2" data-go="post" data-id="${al.id}"><span class="small">Already answered · ${plural(al.rep.length,'answer')}</span><b>${esc(al.t.length>90?al.t.slice(0,90)+'…':al.t)}</b></button>`:''};
function postCard(p,full){
 const k=p.topic,n=cnt(p),R=p.rep.filter(r=>!S.blk[r.by]).length,solved=p.fixed!=null;
 const com=p.com&&COM(p.com);
 const more=`<button class="ib" data-act="sheet" data-v="more" data-i="${p.id}" aria-label="More">${ic('dots')}</button>`;
 const head=k==='News'?`<div class="tph"><span class="th nw">${ic('letter')}</span><span class="tx who"><span><b>${esc(p.src)}</b><span class="sub">${esc(p.mkt)}</span></span></span><span class="kp n">News</span>${more}</div>`:`<div class="tph">${who(p.by,{sm:true})}<span class="kp ${solved?'t':KT[k]}">${solved?ic('check','s')+'Solved':KW[k]}</span>${more}</div>`;
 let body;
 if(k==='Worked'&&p.wk)body=`<div class="wk"><div><small>Problem</small><p>${esc(p.wk[0])}</p></div><div><small>What I did</small><p>${esc(p.wk[1])}</p></div>${p.wk[2]?`<div class="res"><small>Result</small><p>${esc(p.wk[2])}</p></div>`:''}</div>`;
 else if(k==='Guide')body=`<h3 class="gt">${esc(p.t)}</h3><ol class="gs0">${(full?p.steps:p.steps.slice(0,3)).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${!full&&p.steps.length>3?`<button class="lk" data-go="post" data-id="${p.id}">All ${p.steps.length} steps</button>`:''}`;
 else if(k==='News')body=`<h3 class="gt">${esc(p.t)}</h3><p class="why"><b>What it means for you.</b> ${esc(p.why)}</p>`;
 else body=`<p class="tpt ${full?'':'clamp'}">${esc(p.t)}</p>`;
 const meta=`<small class="tpm">${esc(nice(p.ago))}${p.mkt&&k!=='News'?' · '+esc(p.mkt):''}${k==='Warning'&&p.since?' · since '+esc(p.since):''}${p.aud==='Circle'?' · only your Circle':''}${com?` · in <button class="lk" data-go="community" data-id="${com.id}">${esc(com.name)}</button>`:''}${k==='News'&&full?' · sample item for the prototype':''}</small>`;
 const img=p.img?`<img class="tpi" src="${p.img}" alt="Photo from ${esc(P(p.by).alias)}">`:'';
 const open=full?'data-act="focusc"':`data-go="post" data-id="${p.id}"`;
 const talk=(a,b)=>`<button class="ab" ${open}>${ic('bubble','s')}${R?plural(R,a,b):(full?'Reply':{Question:'Answer this',Warning:'What did you do?',Worked:'Comment',Poll:'Comment',Guide:'Comment',Note:'Reply'}[k])}</button>`;
 let acts='';
 if(k==='Question')acts=talk('answer');
 else if(k==='Warning')acts=`<button class="ab ${p.hm?'on':''}" data-act="helpful" data-id="${p.id}" aria-pressed="${!!p.hm}">${ic('eye','s')}I see this too · ${n}</button>`+talk('reply','replies');
 else if(k==='Worked')acts=`<button class="ab ${p.hm?'on':''}" data-act="helpful" data-id="${p.id}" aria-pressed="${!!p.hm}">${ic('check','s')}Worked for me · ${n}</button>`+talk('comment');
 else if(k==='Guide')acts=`<button class="ab ${p.hm?'on':''}" data-act="helpful" data-id="${p.id}" aria-pressed="${!!p.hm}">${ic('check','s')}Helped me · ${n}</button>`+talk('comment');
 else if(k==='News')acts=`<button class="ab" ${open}>${ic('bubble','s')}${R?plural(R,'reply','replies'):'Discuss'}</button>`;
 else acts=talk('comment');
 return `<article class="tp ${k.toLowerCase()}" id="tp-${p.id}">${head}${body}${img}${p.poll?pollBox(p):''}<div class="tpa">${acts}<button class="ib sv ${p.sv?'on':''}" data-act="save" data-id="${p.id}" aria-label="${p.sv?'Saved':'Save'}" aria-pressed="${!!p.sv}">${ic('bookmark','s')}</button></div>${meta}</article>`;
}
const postRow=p=>`<button class="prow" data-go="post" data-id="${p.id}"><span class="kp ${p.fixed!=null?'t':KT[p.topic]}">${p.fixed!=null?'Solved':KW[p.topic]}</span><span class="tx"><b>${esc(p.t.length>110?p.t.slice(0,110)+'…':p.t)}</b><span>${[p.rep.length?plural(p.rep.length,p.topic==='Question'?'answer':'comment'):'No answers yet',p.mkt,nice(p.ago)].filter(Boolean).map(esc).join(' · ')}</span></span></button>`;
const SC={};
const GS=()=>[['Check how sellers see you',!!S.me.checked,'data-go="appear"'],['Ask or share one thing',!!S.posted,'data-act="ask"'],['Turn on alerts for your category',!!S.set.n.alerts,'data-act="nset" data-k="alerts"']];
function getStarted(){if(!S.new||S.gs)return '';const L=GS(),n=L.filter(x=>x[1]).length;if(n===3){S.gs=true;return ''}
 return `<section class="gs"><div class="spread"><b>Get started · ${n} of 3</b><button class="x" data-act="gshide" aria-label="Hide">${ic('close','s')}</button></div>${L.map(x=>x[1]?`<div class="gsi d"><i>${ic('check','s')}</i>${esc(x[0])}</div>`:`<button class="gsi" ${x[2]}><i></i>${esc(x[0])}${ic('chev','s')}</button>`).join('')}</section>`}
const live=()=>S.alerts.find(x=>x.sev==='r'&&x.cat===S.me.cat);
const FT=['All','Questions','Warnings','What worked','Polls'],FTK={Questions:'Question',Warnings:'Warning','What worked':'Worked',Polls:'Poll'};
const storeLine=m=>window.BR_LIVE?(()=>{const a=S.alerts.find(x=>x.mkt===m&&x.sev!=='c');return a?`${a.title} · ${n_(a)} sellers`:'Connected, read-only'})():m==='Amazon US'&&live()?'−28% vs a normal '+weekday()+' · not just you':m==='Walmart'&&A1('a3').sev!=='c'?'Payout a day late, for everyone':'Sales usual today';
/* Live mode shows only what is real: issues on your marketplaces, quotes waiting, sellers asking to talk. */
function liveRows(){const L=[],mk=myMk();
 S.alerts.filter(a=>a.sev!=='c'&&(mk.includes(a.mkt)||a.cat===S.me.cat)).slice(0,2).forEach(a=>L.push({s:a.sev==='r'?'r':'w',n:String(n_(a)),t:a.title,p:`Not just you: ${plural(n_(a),'seller')} on ${a.mkt} report it`,b:'See what worked',at:`data-go="alert" data-id="${a.id}"`}));
 S.reqs.filter(r=>r.by==='me'&&!r.pick&&r.quotes.length).slice(0,2).forEach(r=>L.push({s:'w',n:String(r.quotes.length),t:'Quotes on '+r.what,p:'Compare them and pick one. Your name stays hidden until you do.',b:'Compare quotes',at:`data-go="request" data-id="${r.id}"`}));
 if(S.asks.length)L.push({s:'n',n:String(S.asks.length),t:plural(S.asks.length,'seller wants','sellers want')+' to message you',p:'Accept or decline. They are not told why.',b:'See who',at:'data-tab="inbox"'});
 if(!L.length)L.push({s:'c',n:'Quiet',t:'Nothing needs you right now',p:'Issues on your marketplaces, quotes and asks show here when they come in.'});
 return L}
function myStoresStrip(){const s=myShop(),need=todayRows().filter(x=>x.s==='r').length;
 return `<div class="hs ystores">${MARKETS.filter(m=>S.me.stores[m[0]]).map((m,i)=>`<button class="ys" data-go="store" data-id="${s.id}">${slogo(s)}<span class="tx"><b>${esc(s.name)}</b><small>${m[1]} · ${esc(storeLine(m[1]))}</small></span>${i===0&&need?`<span class="need">${need}</span>`:''}</button>`).join('')}<button class="ys add" data-go="stores"><span class="av v">${ic('plus')}</span><span class="tx"><b>Add a store</b><small>Backroom reads it, never changes it</small></span></button></div>`}
function liveStrip(){const mk=myMk(),L=S.alerts.filter(x=>x.sev!=='c'),mine=L.filter(x=>mk.includes(x.mkt)||x.cat===S.me.cat),use=mine.length?mine:L;
 return `<div class="sec"><h2><i class="lv0"></i>Live now</h2><span class="small">${mine.length?'On your marketplaces':'Across Backroom'}</span></div><div class="hs nowr">${use.map(x=>`<button class="nowc ${x.sev}" data-go="alert" data-id="${x.id}"><b>${n_(x)}</b><span>${esc(x.title)}</span><small>${esc(x.mkt)} · ${esc(x.since.replace('Started ',''))}</small></button>`).join('')}</div>`}
const TF=['All','Issues','Questions','Guides','News','Warnings','Polls'],TFK={Questions:'Question',Guides:'Guide',News:'News',Warnings:'Warning',Polls:'Poll'};
function issueCard(a){const n=n_(a);return `<article class="tp issue ${a.sev}" id="is-${a.id}"><div class="tph"><span class="th r ${a.sev}">${ic('radar')}</span><span class="tx who"><span><b>${esc(a.mkt)} · ${esc(a.cat)}</b><span class="sub">${esc(a.since)}</span></span></span><span class="kp ${a.sev==='r'?'r':'w'}"><i class="lv0"></i>Issue</span></div><p class="tpt"><b>${esc(a.title)}</b></p><div class="tpa"><button class="ab ${a.me?'on':''}" data-act="metoo" data-id="${a.id}" aria-pressed="${a.me}">${ic(a.me?'check':'eye','s')}Me too · <span class="cnt0">${n}</span></button><button class="ab" data-go="alert" data-id="${a.id}">${ic('bubble','s')}${plural(a.tips.length,'thing that worked','things that worked')}</button></div><small class="tpm">${esc(nice(a.ago))}</small></article>`}
function threadList(){const f=S.ui.ft,J=new Set(joined().map(c=>c.id));
 let L=S.posts.filter(p=>!S.gone[p.id]&&!S.blk[p.by]&&(!p.com||J.has(p.com))&&(f==='All'||p.topic===TFK[f]||(f==='Guides'&&p.topic==='Worked'))).map(p=>({p,m:p.by==='me'&&p.ago==='now'?-1:age(p)}));
 if(f==='All'||f==='Issues')L=L.concat(S.alerts.filter(a=>a.sev!=='c').map(a=>({a,m:age(a)})));
 if(f==='Issues')L=L.filter(x=>x.a);
 L.sort((x,y)=>x.m-y.m);
 return L.map(x=>x.a?issueCard(x.a):postCard(x.p)).join('')||empty('Nothing here yet','Be the first to post one.')}
SC.threads=()=>`<header class="hd nob home"><button class="ib me" data-go="you" aria-label="Your profile">${av('me','sm')}</button><h1>Threads</h1><button class="ib" data-go="search" aria-label="Search">${ic('search')}</button><button class="ib" data-go="activity" aria-label="Activity, ${una()} new">${ic('bell')}${una()?'<span class="dot0"></span>':''}</button></header>
 ${myStoresStrip()}${liveStrip()}${getStarted()}
 <div class="chips">${TF.map(x=>`<button class="chip ${S.ui.ft===x?'on':''}" data-act="ui" data-k="ft" data-v="${x}">${x}</button>`).join('')}</div>
 <div class="feed">${threadList()}</div><div class="caught"><b>That's everything new</b><p>Sample threads for the prototype.</p></div>`;
SC.home=SC.threads;
/* ================= feed: storefronts ================= */
const FKS=['All','New','Offers','Wholesale','Behind the scenes','Milestones'],FKK={New:'launch',Offers:'offer',Wholesale:'wholesale','Behind the scenes':'behind',Milestones:'milestone'};
const fpCard=(f,full)=>{const s=SHOP(f.shop),n=f.lk+(S.lk[f.id]?1:0);
 return `<article class="ig" id="fp-${f.id}"><div class="igh">${shopHead(s,{sm:true})}${s.mine?'':fbtn2(s.id)}<button class="ib" data-act="sheet" data-v="fmore" data-i="${f.id}" aria-label="More">${ic('dots')}</button></div><div class="pic">${f.img?`<img class="art" src="${f.img}" alt="Photo from ${esc(s.name)}">`:art(f.art,f.t.slice(0,40))}<span class="tag k-${f.kind}">${FK[f.kind]}</span></div>
 <div class="igb"><button class="ib ${S.lk[f.id]?'lv':''}" data-act="like" data-id="${f.id}" aria-pressed="${!!S.lk[f.id]}" aria-label="Like">${ic('heart')}</button><button class="ib" data-go="fpost" data-id="${f.id}" aria-label="Comments">${ic('bubble')}</button><button class="ib" data-act="sheet" data-v="send" data-i="${f.id}" data-k="f" aria-label="Send">${ic('send')}</button><button class="ib sv ${f.sv?'on':''}" data-act="fsave" data-id="${f.id}" aria-pressed="${!!f.sv}" aria-label="${f.sv?'Saved':'Save'}">${ic('bookmark')}</button></div>
 <div class="igt"><b>${plural(n,'like')}</b><p class="${full?'':'clamp'}"><b>${esc(s.name)}</b> ${esc(f.t)}</p>${!full&&f.cm.length?`<button class="vc" data-go="fpost" data-id="${f.id}">See ${plural(f.cm.length,'comment')}</button>`:''}<small>${esc(nice(f.ago))}${s.whole?' · open to wholesale':''}</small></div></article>`};
SC.feed=()=>{const f=S.ui.fk,L=S.fposts.filter(x=>!S.gone[x.id]&&!(SHOP(x.shop).mine&&S.me.nostore)&&(f==='All'||x.kind===FKK[f])).sort((a,b)=>age(a)-age(b));
 return `<header class="hd nob home"><button class="ib me" data-go="you" aria-label="Your profile">${av('me','sm')}</button><h1>Feed</h1><button class="ib" data-go="search" aria-label="Search">${ic('search')}</button><button class="ib" data-go="activity" aria-label="Activity, ${una()} new">${ic('bell')}${una()?'<span class="dot0"></span>':''}</button></header>
 <div class="hs shops0">${S.shops.filter(s=>!s.mine).map(s=>`<button class="shp ${S.fol[s.id]?'f':''}" data-go="store" data-id="${s.id}">${slogo(s,'lg')}<small>${esc(s.name)}</small></button>`).join('')}</div>
 <div class="chips">${FKS.map(x=>`<button class="chip ${f===x?'on':''}" data-act="ui" data-k="fk" data-v="${x}">${x}</button>`).join('')}</div>
 <div class="feed">${L.map(x=>fpCard(x)).join('')||empty('Nothing here yet','')}</div><div class="caught"><b>That's everything new</b><p>Sample stores and posts for the prototype.</p></div>`};
SC.fpost=({id})=>{const f=FP(id)||S.fposts[0],me=myShop();
 return hd('Comments')+fpCard(f,true)+`<div class="cmts">${f.cm.map(c=>{const s=SHOP(c[0]);return `<div class="cm">${s?slogo(s,'sm'):av(c[0],'sm')}<div><p><b>${esc(s?s.name:P(c[0]).alias)}</b> ${esc(c[1])}</p></div></div>`}).join('')||empty('No comments yet','Stores comment as stores.')}</div>
 <form class="composer" data-form="fcm" data-id="${f.id}">${slogo(me,'sm')}<input type="text" id="rp" data-d="fc-${f.id}" value="${dv('fc-'+f.id)}" placeholder="Comment as ${esc(me.name)}" aria-label="Comment" autocomplete="off"><button class="ib" aria-label="Post comment">${ic('send')}</button></form>`};
const ARTS=['bottlec','mats','pads','cups','spatula','brush','boxes','ship','truck','screen','camera','mailers','towels','coins','scale','letter'];
SC['feed-new']=()=>{const s=myShop();if(S.me.nostore)return hd('Post to your store')+`<div class="clear quiet"><div class="ring">${ic('store')}</div><h1>Make your store page first</h1><p>It shows your brand in the Feed. Your own name stays an alias in Threads.</p><button class="btn pri full" data-act="sheet" data-v="editstore">Make the page</button></div>`;
 const k=S.d['fp-k']||'launch',ar=S.d['fp-a']||'bottlec';
 return hd('Post to '+s.name)+`<div class="pad npad"><div class="wrapr" role="group" aria-label="What kind of post">${Object.keys(FK).map(x=>`<button class="chip ${k===x?'on':''}" data-act="setd" data-k="fp-k" data-v="${x}">${FK[x]}</button>`).join('')}</div>
 <div class="nph mt">${TMP.img?`<img class="art" src="${TMP.img}" alt="Your photo">`:art(ar)}</div><div class="hs npt">${ARTS.map(x=>`<button class="${ar===x&&!TMP.img?'on':''}" data-act="setd" data-k="fp-a" data-v="${x}" aria-label="Picture ${x}">${art(x)}</button>`).join('')}<label class="npu"><span>${ic('image')}</span><small>Photo</small><input type="file" id="np-f" accept="image/*"></label></div>
 ${fld('fp-t','Caption','New: the 3-pack. Thicker edge, same price.',true)}</div><div class="footbar"><button class="btn pri full" data-act="fpost">Post to ${esc(s.name)}</button></div>`};
function storeProf(s){const own=!!s.mine,t=S.ui.st,ps=S.fposts.filter(f=>f.shop===s.id&&!S.gone[f.id]),fol=s.fol+(S.fol[s.id]?1:0);
 return `<div class="ph">${slogo(s,'xl')}<div class="phs">${[[ps.length,ps.length===1?'post':'posts','Posts'],[s.products.length,s.products.length===1?'product':'products','Products'],[fol.toLocaleString('en-US'),'followers','About']].map(x=>`<button data-act="ui" data-k="st" data-v="${x[2]}"><b>${x[0]}</b>${x[1]}</button>`).join('')}</div></div>
 <div class="bio"><b>${esc(s.name)}${vtick}</b><p>${esc(s.about)}</p><p class="small">${esc(s.cat)} · ${esc(s.city)} · since ${s.since}</p><div class="wrapr"><span class="tag t">${ic('check','s')}Verified store</span>${s.mk.map(m=>`<span class="tag g">${MKN(m)}</span>`).join('')}${s.whole?'<span class="tag a">Open to wholesale</span>':''}</div></div>
 ${own?`<div class="two"><button class="btn ln" data-act="sheet" data-v="editstore">Edit store page</button><button class="btn ln" data-go="feed-new">New post</button></div>${today()}`:`<div class="two">${fbtn2(s.id)}<button class="btn ln" data-act="storemsg" data-id="${s.id}">Message</button></div>`}
 <div class="ptabs" role="group" aria-label="Show">${[['Posts','grid'],['Products','box'],['About','doc']].map(x=>`<button class="${t===x[0]?'on':''}" data-act="ui" data-k="st" data-v="${x[0]}" aria-pressed="${t===x[0]}">${ic(x[1])}${x[0]}</button>`).join('')}</div>
 ${t==='Posts'?(ps.length?`<div class="gr">${ps.map(f=>`<button data-go="fpost" data-id="${f.id}" aria-label="${esc(f.t.slice(0,60))}">${f.img?`<img class="art" src="${f.img}" alt="">`:art(f.art)}</button>`).join('')}</div>`:empty('No posts yet',own?'Tap New post.':'')):t==='Products'?`<table class="prodt st"><thead><tr><th>Product</th><th>Price</th><th>Where</th></tr></thead><tbody>${s.products.map(x=>`<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td><td>${s.mk.map(MKN).join(', ')}</td></tr>`).join('')}</tbody></table>${s.whole&&!own?`<div class="pad tight"><button class="btn ln full" data-act="storemsg" data-id="${s.id}" data-v="w">Ask for the wholesale sheet</button></div>`:'<p class="note">Retail prices from the store\'s listings.</p>'}`:`<div class="pad tight"><p>${esc(s.about)}</p><ul class="cl"><li>${ic('store','s')}Sells on ${s.mk.map(MKN).join(', ')}</li><li>${ic('pin','s')}${esc(s.city)}, since ${s.since}</li><li>${ic('check','s')}Verified through a connected store</li><li>${ic('lock','s')}The person behind this store stays an alias in Threads. Backroom never links the two.</li></ul></div>`}<div class="sp20"></div>`}
SC.store=({id})=>{const s=SHOP(id)||myShop();return hd(s.name,{right:s.mine?`<button class="ib" data-go="settings" aria-label="Settings">${ic('gear')}</button>`:`<button class="ib" data-act="sheet" data-v="smore" data-i="${s.id}" aria-label="More">${ic('dots')}</button>`})+storeProf(s)};
/* ================= messages: chats and communities ================= */
const evDay=e=>e.dtxt||day(e.d);
const dparts=e=>{const m=evDay(e).match(/([A-Z][a-z]{2}) (\d+)/);return m?[m[1],m[2]]:[evDay(e).slice(0,3),'']};
const evTile=e=>{const c=COM(e.com);return `<button class="evc ${e.kind}" data-go="event" data-id="${e.id}"><small>${esc(evDay(e))} · ${esc(e.time)}</small><b>${esc(e.t)}</b><span>${e.kind==='online'?'Online':esc(e.where.split('.')[0])} · ${e.going+(e.me?1:0)} going</span><em>${esc(c.name)}</em></button>`};
const evRow=e=>{const c=COM(e.com),d=dparts(e);return `<button class="thread" data-go="event" data-id="${e.id}"><span class="dt"><b>${esc(d[1])}</b><small>${esc(d[0])}</small></span><span class="tx"><b>${esc(e.t)}</b><span>${esc(e.time)} · ${e.kind==='online'?'Online':esc(e.where.split('.')[0])} · ${esc(c.name)}</span></span>${e.me?'<span class="tag t">Going</span>':''}</button>`};
const comRow=c=>{const n=S.posts.filter(p=>p.com===c.id&&!S.gone[p.id]).length;return `<button class="thread" data-go="community" data-id="${c.id}"><span class="av v" style="background:${scol(c.id)}">${ic(CKI[c.kind])}</span><span class="tx"><b>${esc(c.name)}</b><span>${esc(c.kind)} · ${c.n.toLocaleString('en-US')} members${n?' · '+plural(n,'thread'):''}</span></span>${c.joined?'<span class="tag t">Joined</span>':ic('chev','s')}</button>`};
function communities(){const J=joined(),rest=S.coms.filter(c=>!c.joined),ev=[...S.events].sort((a,b)=>a.d-b.d).slice(0,4);
 return `<div class="sec"><h2>Coming up</h2><button class="more" data-go="events">All events</button></div><div class="hs evr">${ev.map(evTile).join('')}</div><div class="grp">Your communities</div>${J.map(comRow).join('')||empty('None joined yet','')}<div class="grp">Find yours</div>${rest.map(comRow).join('')}<p class="note">By place, marketplace or topic. Linked communities share each other's events.</p>`}
SC.events=()=>hd('Events')+`<div class="rows mt">${[...S.events].sort((a,b)=>a.d-b.d).map(evRow).join('')}</div><p class="note">From every community you can see. Meet in a public place.</p>`;
SC.community=({id})=>{const c=COM(id)||S.coms[0],t=S.ui.ct,ps=S.posts.filter(p=>p.com===c.id&&!S.gone[p.id]&&!S.blk[p.by]).sort((a,b)=>age(a)-age(b)),ev=S.events.filter(e=>e.com===c.id||c.links.includes(e.com)).sort((a,b)=>a.d-b.d);
 return hd(c.name)+`<div class="ph"><span class="av v xl" style="background:${scol(c.id)}" aria-hidden="true">${ic(CKI[c.kind])}</span><div class="phs">${[[c.n.toLocaleString('en-US'),'members'],[ps.length,ps.length===1?'thread':'threads'],[ev.length,ev.length===1?'event':'events']].map(x=>`<span><b>${x[0]}</b>${x[1]}</span>`).join('')}</div></div>
 <div class="bio"><b>${esc(c.name)}</b><p>${esc(c.about)}</p><div class="wrapr"><span class="tag g">${esc(c.kind)}</span>${c.tags.map(x=>`<span class="tag g">${esc(x)}</span>`).join('')}</div></div>
 <div class="two"><button class="btn ${c.joined?'ln':'pri'}" data-act="join" data-id="${c.id}" aria-pressed="${c.joined}">${c.joined?ic('check','s')+'Joined':'Join'}</button><button class="btn ln" data-go="event-new" data-id="${c.id}" ${c.joined?'':'disabled'}>New event</button></div>
 ${c.links.length?`<p class="note">Linked with ${c.links.map(l=>`<button class="lk" data-go="community" data-id="${l}">${esc(COM(l).name)}</button>`).join(' and ')}. Their events show here too.</p>`:''}
 <div class="ptabs" role="group" aria-label="Show">${[['Posts','bubble'],['Events','calendar']].map(x=>`<button class="${t===x[0]?'on':''}" data-act="ui" data-k="ct" data-v="${x[0]}" aria-pressed="${t===x[0]}">${ic(x[1])}${x[0]}</button>`).join('')}</div>
 ${t==='Events'?`<div class="rows">${ev.map(evRow).join('')||empty('No events yet','')}</div>`:`<div class="feed">${ps.map(p=>postCard(p)).join('')||empty('No threads yet','Be the first.')}</div>`}
 ${c.joined&&t==='Posts'?`<form class="composer" data-form="cpost" data-id="${c.id}">${av('me','sm')}<input type="text" id="rp" data-d="cp-${c.id}" value="${dv('cp-'+c.id)}" placeholder="Post to ${esc(c.name)}" aria-label="Post to ${esc(c.name)}" autocomplete="off"><button class="ib" aria-label="Post">${ic('send')}</button></form>`:'<div class="sp20"></div>'}`};
SC.event=({id})=>{const e=EV(id)||S.events[0],c=COM(e.com);return hd(c.name)+big(esc(e.t),`${esc(evDay(e))}, ${esc(e.time)}`)+`<div class="pad tight"><p>${esc(e.about)}</p><ul class="cl"><li>${ic(e.kind==='online'?'video':'pin','s')}${esc(e.where)}</li><li>${ic('people','s')}${e.going+(e.me?1:0)} going</li><li>${ic('user','s')}Hosted by ${esc(e.host==='me'?'you':P(e.host).alias)}</li></ul>${e.kind==='meetup'?'<p class="small">Meet in a public place. Backroom never shares your address.</p>':''}</div><div class="footbar"><button class="btn full ${e.me?'on':'pri'}" data-act="going" data-id="${e.id}" aria-pressed="${e.me}">${e.me?ic('check','s')+'You\'re going':'I\'m going'}</button></div>`};
SC['event-new']=({id})=>{const c=COM(id)||joined()[0],k=S.d['ev-k']||'online';return hd('New event')+`<form class="pad" data-form="event" data-id="${c.id}"><p class="lead">In ${esc(c.name)}${c.links.length?', also shown to '+c.links.map(l=>esc(COM(l).name)).join(' and '):''}.</p><div class="wrapr mb">${[['online','Online'],['meetup','In person']].map(x=>`<button type="button" class="chip ${k===x[0]?'on':''}" data-act="setd" data-k="ev-k" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>${fld('ev-t','What is it?','Walmart ads clinic')}<div class="g2">${fld('ev-d','Day','Sat, Jan 10')}${fld('ev-h','Time','7 pm your time')}</div>${k==='meetup'?fld('ev-w','Where','Liberty, Lahore. A public place.'):''}${fld('ev-a','What happens','One or two lines.',true)}<button class="btn pri full">Create event</button></form>`};
SC.post=({id})=>{
 const p=S.posts.find(x=>x.id===id)||S.posts[0];
 const R=p.rep.map((r,i)=>[r,i]).sort((x,y)=>(p.fixed===y[1])-(p.fixed===x[1])||((y[0].hc||0)+(y[0].hm?1:0))-((x[0].hc||0)+(x[0].hm?1:0)));
 const q=p.topic==='Question';
 return hd(DT[p.topic]||'Replies')+postCard(p,true)+`<div class="cmts">${R.filter(([r])=>!S.blk[r.by]).map(([r,i])=>{const n=(r.hc||0)+(r.hm?1:0),fx=p.fixed===i;return `<div class="cm ${fx?'fx':''}">${av(r.by,'sm')}<div>${fx?`<span class="fxt">${ic('check','s')}This fixed it</span>`:''}<p><b>${esc(P(r.by).alias)}</b> ${esc(r.t)}</p><small>${esc(nice(r.ago))}${r.by!=='me'&&P(r.by).fixes>=20?` · <button class="lk" data-go="seller" data-id="${r.by}">${P(r.by).fixes} fixes confirmed</button>`:''}${p.by==='me'&&p.fixed==null&&q?` · <button class="lk" data-act="fixedit" data-id="${p.id}" data-i="${i}">This fixed it</button>`:''}</small></div><button class="ib ${r.hm?'lv':''}" data-act="cmlike" data-id="${p.id}" data-i="${i}" aria-label="Helpful, ${n}" aria-pressed="${!!r.hm}">${ic('up','s')}<small>${n||''}</small></button></div>`}).join('')||`<div class="empty"><b>${q?'No answers yet':'No replies yet'}</b>${q?'Be the first to answer.':'Say what you did or saw.'}</div>`}</div>
 <form class="composer" data-form="reply" data-id="${p.id}">${av('me','sm')}<input type="text" id="rp" data-d="re-${p.id}" value="${dv('re-'+p.id)}" placeholder="${q?'Your answer':'Add a reply'}" aria-label="${q?'Your answer':'Add a reply'}" autocomplete="off"><button class="ib" aria-label="${q?'Post answer':'Post reply'}">${ic('send')}</button></form>`;
};

/* ================= search ================= */
const XC=['All','Suppliers','Shipping','Returns','Photos','Account','Money','Ads'];
const stop=new Set('about after again could does from have long take that their there these this what when where which will with would your anyone does the and for are you how can'.split(' '));
const stem=w=>w.replace(/(ped|ing|ies|ed|es|s)$/,'').replace(/(.)\1$/,'$1');
const terms=q=>(q.toLowerCase().match(/[a-z0-9&]+/g)||[]).filter(w=>w.length>=3&&!stop.has(w)).map(stem);
const hit=(hay,W)=>{const h=hay.toLowerCase();const n=W.filter(t=>h.includes(t)).length;return n===W.length?2:n>=Math.ceil(W.length/2)?1:0};
const HELP=[['shield','My account is suspended','Sellers who got theirs back will help','account','suspended suspension deactivated appeal reinstated account health'],['box','A return or shipment went missing','Claim your money back','claims','claim reimbursement refund lost missing empty box'],['phone','I can\'t reach a real person','Ways that worked for others','routes','support human person call case bot'],['alert','Something\'s wrong','See if other sellers have it too','trouble','sales dropped drop down not just me payout late listing hidden stuck']];
const SS=['All','Services','Stores','Threads','Communities'];
SC.search=()=>`<header class="hd"><button class="ib" data-back aria-label="Back">${ic('back')}</button><div class="search s2">${ic('search','s')}<input type="text" id="q" value="${esc(S.ui.q)}" placeholder="Stores, services, threads, communities" aria-label="Search" autocomplete="off"></div></header><div class="chips">${SS.map(x=>`<button class="chip ${S.ui.ss===x?'on':''}" data-act="ui" data-k="ss" data-v="${x}">${x}</button>`).join('')}</div><div id="res">${findRes()}</div>`;
const pres=(id,sub)=>{const p=P(id);return `<button class="thread" data-go="${p.biz?'business':'seller'}" data-id="${id}">${av(id)}<span class="tx"><b>${esc(p.alias)}${p.biz?'':tick}</b><span>${esc(sub)}</span></span></button>`};
const helpRow=h=>row({i:h[0],t:h[1],s:h[2],at:h[3]==='account'&&S.case?'data-go="case"':`data-go="${h[3]}"`});
const nowRow=x=>`<button class="thread" data-go="alert" data-id="${x.id}"><span class="th r ${x.sev}">${ic('radar')}</span><span class="tx"><b>${esc(x.title)}</b><span>${n_(x)} sellers · ${esc(x.mkt)} · ${esc(x.since.toLowerCase())}</span></span></button>`;
const storeRow=s=>`<button class="thread" data-go="store" data-id="${s.id}">${slogo(s)}<span class="tx"><b>${esc(s.name)}${vtick}</b><span>${esc(s.cat)} · ${esc(s.city)} · ${s.mk.map(MKN).join(', ')}${s.whole?' · wholesale':''}</span></span>${S.fol[s.id]?'<span class="tag t">Following</span>':''}</button>`;
const catChips=()=>`<div class="chips">${['',...CATS].map(c=>`<button class="chip ${S.ui.sc===c?'on':''}" data-act="ui" data-k="sc" data-v="${c}">${c||'All categories'}</button>`).join('')}</div>`;
const kindGrid=()=>`<div class="kgrid">${TYPES.map(t=>`<button class="kc" data-go="list" data-id="${t[0]}"><span>${ic(t[3])}</span><b>${t[1]}</b><small>${plural(ranked(t[0]).length,'checked provider')}</small></button>`).join('')}</div>`;
function findRes(){
 const q=S.ui.q.trim(),W=terms(q),seg=S.ui.ss,on=k=>seg==='All'||seg===k;
 const sc=hay=>W.length?hit(hay,W):(hay.toLowerCase().includes(q.toLowerCase())?2:0);
 const pick=(L,f)=>q?L.map(x=>[x,sc(f(x))]).filter(x=>x[1]).sort((x,y)=>y[1]-x[1]).map(x=>x[0]):L;
 const shops=S.shops.filter(s=>!s.mine&&(!S.ui.sc||s.cat===S.ui.sc));
 if(!q&&seg==='All')return `<div class="grp">Stores by category</div>${catChips()}${shops.map(storeRow).join('')||empty('No stores in this category yet','')}<div class="grp">Services</div>${kindGrid()}<div class="grp">Communities</div>${S.coms.slice(0,5).map(comRow).join('')}<div class="pad tight"><button class="btn ln full" data-go="inbox">All communities</button></div><div class="sp20"></div>`;
 const al=on('Threads')?pick(S.alerts,x=>[x.kind,x.title,x.mkt,x.cat,...x.find,...x.tips.map(t=>t.t)].join(' ')):[];
 const hs=q&&on('Threads')?pick(HELP,h=>h[1]+' '+h[2]+' '+h[4]):[];
 const ps=on('Threads')?pick(S.posts.filter(p=>p.aud!=='Circle'&&!S.blk[p.by]&&!S.gone[p.id]),p=>[p.t,p.tag,p.lb,p.cat,p.mkt,KW[p.topic],p.src,p.why,p.fixed!=null?'solved':'',...(p.wk||[]),...(p.steps||[]),...p.rep.map(r=>r.t)].join(' ')):[];
 const vs=on('Services')?pick(ranked(),v=>[v.name,v.type,T(v.type)[1],T(v.type)[2],v.where,v.makes,...(S.prod[v.id]||[]).map(x=>x[0])].join(' ')):[];
 const ss=on('Stores')?pick(shops,s=>[s.name,s.cat,s.city,s.about,...s.mk.map(MKN),...s.products.map(p=>p[0])].join(' ')):[];
 const cs=on('Communities')?pick(S.coms,c=>[c.name,c.kind,c.about,...c.tags].join(' ')):[];
 const es=on('Communities')?pick(S.events,e=>[e.t,e.about,e.where,COM(e.com).name].join(' ')):[];
 const ds=q&&on('Services')?pick(S.deals,x=>[x.kind,x.title,x.detail,x.where].join(' ')):[];
 const us=q&&on('Threads')?pick(Object.keys(PEOPLE).filter(u=>!S.blk[u]),u=>PEOPLE[u].alias+' '+PEOPLE[u].cat):[];
 const out=(q&&al.length?`<div class="grp">Live issues</div>${al.map(nowRow).join('')}`:'')+(hs.length?`<div class="grp">Get help</div><div class="rows">${hs.map(helpRow).join('')}</div>`:'')
 +(ss.length||(seg==='Stores'&&!q)?`<div class="grp">Stores</div>${seg==='Stores'&&!q?catChips():''}${ss.map(storeRow).join('')||empty('No stores in this category yet','')}`:'')
 +(vs.length?`<div class="grp">Services</div>${seg==='Services'&&!q?kindGrid():''}${vs.map(v=>pres(v.id,T(v.type)[1]+' · '+v.makes+' · '+LV[level(v)])).join('')}`:'')
 +(ds.length?`<div class="grp">Deals</div>${ds.map(x=>`<button class="thread" data-go="deal" data-id="${x.id}"><span class="th">${ic('box')}</span><span class="tx"><b>${esc(x.title)}</b><span>${esc(x.kind)} · ${esc(x.price)}</span></span></button>`).join('')}`:'')
 +(ps.length?`<div class="grp">Threads</div>${(q?ps:[...ps].sort((a,b)=>age(a)-age(b))).map(postRow).join('')}`:'')
 +(cs.length?`<div class="grp">Communities</div>${cs.map(comRow).join('')}`:'')+(es.length?`<div class="grp">Events</div><div class="rows">${es.map(evRow).join('')}</div>`:'')
 +(us.length?`<div class="grp">Sellers</div>${us.map(u=>pres(u,PEOPLE[u].cat+' · '+PEOPLE[u].band)).join('')}`:'');
 return out||`<div class="empty"><b>Nothing for "${esc(q)}"</b>Post a question and sellers will answer.<br><button class="btn pri sm mt" data-act="ask" data-v="${esc(q)}">Ask sellers</button></div>`;
}
/* ================= + ================= */
const NPK=[['Question','Question'],['Warning','Warning'],['Worked','It worked'],['Guide','Guide'],['Poll','Poll']];
const fld=(id,l,ph,ta)=>`<label class="f"><span>${l}</span>${ta?`<textarea id="${id}" data-d="${id}" placeholder="${esc(ph)}">${dv(id)}</textarea>`:`<input type="text" id="${id}" data-d="${id}" value="${dv(id)}" placeholder="${esc(ph)}">`}</label>`;
SC['post-new']=()=>{const k=S.d['np-k']||'Question',m=S.d['np-m']||mk1(),t=S.d['np-t']||'';
 let body;
 if(k==='Worked')body=fld('wk1','The problem','Returns marked "not as described"')+fld('wk2','What you did','Added one photo next to a hand for size')+fld('wk3','The result, with a number if you have one','Returns down by a third in a month');
 else if(k==='Warning')body=fld('np-t','What is happening','Listings losing the size field after a bulk upload',true)+`<div class="f"><span>Since</span><div class="wrapr">${['Today','Yesterday','This week','Longer'].map(x=>`<button class="chip ${(S.d['np-s']||'Today')===x?'on':''}" data-act="setd" data-k="np-s" data-v="${x}">${x}</button>`).join('')}</div></div>`;
 else if(k==='Guide')body=fld('np-t','Title','How I pay a new factory without losing the deposit')+fld('np-st','Steps, one per line','Ask for the business licence and match it to the bank account\nPay 30% only after a signed sample',true);
 else if(k==='Poll')body=fld('np-t','Your question','Which colour would you launch next?',true)+`<div class="popts">${[0,1,2,3].map(i=>`<input type="text" id="po${i}" data-d="po${i}" value="${dv('po'+i)}" placeholder="${i<2?'Option '+(i+1):'Option '+(i+1)+' (optional)'}" aria-label="Option ${i+1}">`).join('')}</div>`;
 else body=`<div id="alr">${alrBox(t)}</div>`+fld('np-t','Your question','One or two sentences. Say the marketplace and what you already tried.',true);
 return hd('New thread')+`<div class="pad npad"><div class="wrapr" role="group" aria-label="What kind of post">${NPK.map(x=>`<button class="chip ${k===x[0]?'on':''}" data-act="setd" data-k="np-k" data-v="${x[0]}">${x[1]}</button>`).join('')}<button class="chip" data-go="trouble">${ic('alert','s')}Report an issue</button></div>
 <div class="mt">${body}</div>
 <div class="f"><span>Marketplace</span><div class="wrapr">${mkSorted().map(x=>`<button class="chip ${m===x?'on':''}" data-act="setd" data-k="np-m" data-v="${x}">${x}</button>`).join('')}</div></div>
 <label class="f file"><span>Photo <em>optional</em></span><small>Only when it shows something: a listing, a sample, a screenshot.</small>${TMP.img?`<img class="npv" src="${TMP.img}" alt="Your photo">`:''}<span class="btn ln full">${ic('image','s')}${TMP.img?'Change the photo':'Add a photo'}</span><input type="file" id="np-f" accept="image/*"></label>
 <div class="tg"><span><b>Only my Circle</b><small>Six sellers, not everyone</small></span><button class="sw2 ${S.d['np-c']?'on':''}" data-act="npc" role="switch" aria-checked="${!!S.d['np-c']}" aria-label="Only my Circle"></button></div></div>
 <div class="footbar"><button class="btn pri full" data-act="sharepost">Share with sellers</button></div>`};
const TR=[['Sales drop','My sales dropped','chart'],['Listing hidden','My listing disappeared','eye'],['Payout late','My payout is late','money'],['Shipping stuck','My orders are stuck','truck']];
SC.trouble=()=>{const m=S.d['tr-m']||mk1();
 return hd('Something\'s wrong')+big('What happened?','Backroom checks if other sellers have it too.')+`<div class="pad tight"><div class="wrapr" role="group" aria-label="Marketplace">${mkSorted().map(x=>`<button class="chip ${m===x?'on':''}" data-act="setd" data-k="tr-m" data-v="${x}">${x}</button>`).join('')}</div></div>
 <div class="rows">${TR.map(t=>row({i:t[2],t:t[1],at:`data-act="report" data-v="${t[0]}"`})).join('')}${row({i:'shield',t:'My account is suspended',s:'Sellers who got theirs back will help',at:S.case?'data-go="case"':'data-go="account"'})}${row({i:'box',t:'A return or shipment went missing',s:'Claim your money back',at:'data-go="claims"'})}${row({i:'phone',t:'I can\'t reach a real person',s:'Ways that worked for others',at:'data-go="routes"'})}</div>`};

SC.alert=({id})=>{
 const a=A1(id)||S.alerts[0];
 const tips=a.tips.map((t,i)=>[t,i]).sort((x,y)=>(y[0].w+(y[0].wm?1:0))-(x[0].w+(x[0].wm?1:0)));
 return hd('Alert')+`<div class="pad top"><h1 class="big">${esc(a.title)}</h1><p class="lead">${n_(a)} sellers see this on ${esc(a.mkt)}. ${esc(a.since)}.</p>
 <button class="btn full ${a.me?'on':'pri'}" data-act="metoo" data-id="${a.id}" aria-pressed="${a.me}">${a.me?ic('check','s')+'You\'re counted':'I see this too'}</button></div>
 <div class="sec"><h2>What worked</h2></div>
 <div class="list">${tips.map(([t,i])=>`<div class="card">${who(t.by)}<p class="say">${esc(t.t)}</p><button class="btn sm ${t.wm?'on':'ln'}" data-act="worked" data-id="${a.id}" data-i="${i}" aria-pressed="${!!t.wm}">${ic('check','s')}Worked for me · ${t.w+(t.wm?1:0)}</button></div>`).join('')}</div>
 <div class="sec"><h2>What sellers have found</h2></div><div class="pad tight"><ul class="cl">${a.find.map(f=>`<li>${ic('eye','s')}${esc(f)}</li>`).join('')}</ul></div>
 <form class="composer" data-form="tip" data-id="${a.id}"><input type="text" id="tip" data-d="tip-${a.id}" value="${dv('tip-'+a.id)}" placeholder="What did you try?" aria-label="Share what you tried"><button class="ib" aria-label="Share">${ic('send')}</button></form>`;
};
SC.check=({id})=>{
 const a=A1(id);
 return hd('Other sellers')+`<div class="clear ${a?'':'quiet'}"><div class="ring ${a?'ink':''}">${ic(a?'people':'radar')}</div>
 <h1>${a?'It\'s not just you':'Only you, so far'}</h1><p>${a?`${a.n} other sellers report the same thing on ${esc(a.mkt)}. You've been counted.`:'No other store reports this yet. Backroom is watching, and tells you if others see it too.'}</p>
 ${a?`<button class="btn pri full" data-replace="alert" data-id="${a.id}">See what worked</button><button class="btn full bare" data-act="uncount" data-id="${a.id}">Not me after all</button>`:`<button class="btn pri full" data-act="ask" data-v="${esc(S.watch[0]?S.watch[0].text:'')}">Ask sellers about it</button>`}</div>`;
};
SC.routes=()=>hd('Reach a person')+big('Ways that got a real reply','Shared by sellers, ranked by how many said it worked.')+`<div class="list">${S.routes.map((t,i)=>[t,i]).sort((x,y)=>y[0].w-x[0].w).map(([t,i])=>`<div class="card">${who(t.by)}<p class="say">${esc(t.t)}</p><button class="btn sm ${t.wm?'on':'ln'}" data-act="routew" data-i="${i}" aria-pressed="${!!t.wm}">${ic('check','s')}Worked for me · ${t.w+(t.wm?1:0)}</button></div>`).join('')}</div><p class="note">Sample routes for the prototype, not advice about real marketplaces.</p>`;

/* account help */
SC.account=()=>{
 const mk=S.d['cn-m']||'Amazon US',rs=S.d['cn-r']||'';
 return hd('Account help')+big('What does the notice say?','You\'ll be matched with sellers who came back from the same thing.')+
 `<div class="pad tight"><div class="wrapr mb">${['Amazon US','Walmart','TikTok Shop','Etsy','eBay'].map(m=>`<button class="chip ${mk===m?'on':''}" data-act="setd" data-k="cn-m" data-v="${m}">${m}</button>`).join('')}</div>
 ${REASONS.map(r=>`<button class="opt ${rs===r?'on':''}" data-act="setd" data-k="cn-r" data-v="${esc(r)}"><span class="rd"></span><span><b>${esc(r)}</b><small>${plural((FIX[r]||[]).length,'seller')} fixed this</small></span></button>`).join('')}
 <p class="small lockl">${ic('lock','s')}Matches see your alias and the reason. Never your store name.</p></div>
 <div class="footbar"><button class="btn pri full" data-act="opencase" ${rs?'':'disabled'}>${rs?'Find sellers who fixed it':'Pick the reason'}</button></div>`;
};
SC.case=()=>{
 const c=S.case;if(!c)return SC.account();
 const fx=FIX[c.reason]||[];const done=c.step>=4;
 const nx=c.step<2?['Write your plan','data-go="plan"']:c.step===2?['I\'ve sent the appeal','data-act="sure" data-t="Sent the appeal?" data-p="The case moves to waiting and your matched sellers are told. Only press this when the appeal is really sent." data-b="Yes, it\'s sent" data-do="casenext"']:['My account is back','data-act="sure" data-t="Is the account back?" data-p="The case closes as won and you can tell other sellers what worked." data-b="Yes, it\'s back" data-do="casenext"'];
 const plan=c.plan?`<div class="sec"><h2>Your plan</h2><button class="more" data-go="plan">Edit</button></div><div class="pad tight"><div class="card planv">${[['What caused it','p1'],['What you\'ve fixed','p2'],['How it won\'t happen again','p3']].filter(x=>c.plan[x[1]]).map(x=>`<small>${x[0]}</small><p>${esc(c.plan[x[1]])}</p>`).join('')}<button class="btn sm ln" data-act="copyplan">${ic('copy','s')}Copy the plan</button></div></div>`:'';
 return hd('Your case',{right:`<button class="ib" data-act="sure" data-t="Close this case?" data-p="Your plan and the papers checklist are deleted. The sellers who fixed this stay reachable from Account help." data-b="Close the case" data-do="closecase" data-red="1" aria-label="Close this case">${ic('trash')}</button>`})+
 `<div class="pad top">${done?pill('c'):pill(c.step<3?'r':'w')}<h1 class="big">${done?'You\'re back':esc(c.reason)}</h1><p class="lead">${esc(c.mkt)} · opened ${esc(c.date)}</p>
 <div class="steps">${STEPS.map((s,i)=>`<div class="${i<c.step?'d':i===c.step?'n':''}">${s}</div>`).join('')}</div>
 ${done?`<button class="btn pri full" data-act="sharewin">Tell others what worked</button>`:`<button class="btn pri full" ${nx[1]}>${nx[0]}</button>`}</div>${plan}
 ${done?'':`<div class="sec"><h2>Papers to attach</h2><span class="small">${(DOCS[c.reason]||[]).filter((x,i)=>c.docs&&c.docs[i]).length} of ${(DOCS[c.reason]||[]).length} ready</span></div><div class="pad tight"><p class="small">Appeals fail most often because the papers do not match each other. Tick each one when it is ready and checked.</p><div class="docs">${(DOCS[c.reason]||[]).map((x,i)=>`<button class="opt ${c.docs&&c.docs[i]?'on':''}" data-act="doc" data-i="${i}" aria-pressed="${!!(c.docs&&c.docs[i])}"><span class="rd"></span><span>${esc(x)}</span></button>`).join('')}</div></div>`}
 <div class="sec"><h2>Sellers who fixed this</h2></div>
 <div class="list">${fx.map(f=>`<div class="card">${who(f[0])}<p class="say"><b>${esc(f[1])}.</b> ${esc(f[2])}</p>${askBtn(f[0])}</div>`).join('')}</div>
 <div class="rows gap">${row({i:'case',t:'Hire an account expert',s:`${S.vendors.filter(v=>v.type==='Expert').length} with proven reviews`,at:'data-go="list" data-id="Expert"'})}</div>`;
};
const askBtn=id=>`<button class="btn sm ${S.sentReq[id]?'on':'ln'}" data-act="reqmsg" data-id="${id}">${S.sentReq[id]?ic('check','s')+'Asked':'Ask to talk'}</button>`;
SC.plan=()=>{if(S.case&&S.case.plan)['p1','p2','p3'].forEach(k=>{if(S.d[k]==null)S.d[k]=S.case.plan[k]||''});return hd('Your plan')+big('Write it in your own words','These three parts are what matched sellers say gets read.')+`<div class="pad tight">${[['p1','What caused it','Name the real cause in one or two sentences.'],['p2','What you\'ve fixed','List each fix with its date.'],['p3','How it won\'t happen again','Name the check, who does it and how often.']].map(s=>`<label class="f"><span>${s[1]}</span><small>${s[2]}</small><textarea id="${s[0]}" data-d="${s[0]}">${dv(s[0])}</textarea></label>`).join('')}</div><div class="footbar row"><button class="btn ln" data-act="copyplan">Copy</button><button class="btn pri fl" data-act="saveplan">Save plan</button></div>`};

/* circle */
SC.circle=()=>{const c=S.circle;return hd('Your Circle',{right:`<button class="ib" data-go="chat" data-id="t2" aria-label="Circle chat">${ic('bubble')}</button>`})+
 big(`${esc(nextThu())}, 7 pm your time`,'Seven sellers your size. Nobody shares a category, so nobody competes.')+
 `<div class="pad tight"><button class="btn full ${S.rsvp?'on':'pri'}" data-act="rsvp">${S.rsvp?ic('check','s')+'You\'re in':'I\'ll be there'}</button></div>
 <div class="rows">${row({i:'video',t:'Open the call room',s:'45 minutes, one turn each',at:'data-go="call"'})}${row({i:'doc',t:'Write your weekly note',s:'One thing that went well and one question, before the call',at:'data-go="checkin"'})}</div>
 <div class="sec"><h2>Weekly notes</h2></div><div class="list">${c.checkins.map(k=>`<div class="card">${who(k.by)}<p class="say"><b>Went well.</b> ${esc(k.win)}</p><p class="say"><b>Question.</b> ${esc(k.ask)}</p></div>`).join('')}</div>
 <div class="sec"><h2>Members</h2></div><div class="list">${c.members.filter(m=>m!=='me').map(m=>who(m)).join('')}</div><div class="sp20"></div>`};
SC.checkin=()=>hd('Weekly note')+`<form class="pad" data-form="checkin"><label class="f"><span>One thing that went well this week</span><input type="text" id="ck-w" data-d="ck-w" value="${dv('ck-w')}"></label><label class="f"><span>One thing you want to ask</span><input type="text" id="ck-a" data-d="ck-a" value="${dv('ck-a')}"></label><button class="btn pri full">Share with your Circle</button></form>`;
SC.call=()=>{const m=S.circle.members,k=S.call.i%m.length,sp=m[k];
 return `<div class="call"><div class="spread"><b>${esc(S.circle.name)}</b><span class="small">${m.length} here · voice only</span></div>
 <div class="turn"><span><small>Speaking now</small><strong>${esc(sp==='me'?'You':P(sp).alias)}</strong></span><b id="turnT">${Math.floor(S.call.left/60)}:${String(S.call.left%60).padStart(2,'0')}</b></div>
 <div class="tiles">${m.map((x,i)=>`<div class="tile ${i===k?'sp':''}">${av(x,'lg')}<span class="nm">${esc(x==='me'?'You':P(x).alias)}</span></div>`).join('')}</div>
 <button class="btn full ghost" data-act="skip">Pass the turn to ${esc(m[(k+1)%m.length]==='me'?'you':P(m[(k+1)%m.length]).alias)}</button>
 <div class="ctl"><button class="${S.call.mute?'off':''}" data-act="mute" aria-label="${S.call.mute?'Unmute':'Mute'}">${ic(S.call.mute?'micoff':'mic')}</button><button class="end" data-back aria-label="Leave the call">${ic('hang')}</button></div></div>`};
/* ================= suppliers ================= */
const wavg=v=>{const n=proofs(v);return n?(avg(v)*n+3.5*2)/(n+2):0};
const ranked=t=>S.vendors.filter(v=>!t||v.type===t).sort((a,b)=>level(b)-level(a)||wavg(b)-wavg(a));
/* Businesses are matched on what they make, and one with an open problem report is left out. */
const matches=(ty,what)=>{const all=S.vendors.filter(v=>v.type===ty&&!nrep(v));const w=terms(what||'');const m=w.length?all.filter(v=>hit([v.makes,...(S.prod[v.id]||[]).map(x=>x[0])].join(' '),w)):[];return m.length?m:all};
const one=(n)=>`<svg class="st1" viewBox="0 0 24 24" aria-hidden="true"><path d="${STARP}" fill="currentColor"/></svg>${n}`;
const vCard=v=>`<button class="vc2" data-go="business" data-id="${v.id}"><span class="cv">${art(v.pics[0])}${level(v)===3?`<span class="tag t">${ic('check','s')}Proven</span>`:''}${nrep(v)?`<span class="tag r rp">${ic('flag','s')}${nrep(v)}</span>`:''}</span><b>${esc(v.name)}</b><small>${esc(v.where)}</small><small class="rt">${proofs(v)>=2?`${one(avg(v).toFixed(1))} · ${plural(proofs(v),'paid order')}`:proofs(v)?'1 paid order, not ranked yet':'No paid orders yet'}</small></button>`;
const dCard=d=>`<button class="vc2" data-go="deal" data-id="${d.id}"><span class="cv">${d.art?art(d.art):`<span class="ttl s" style="background:${tcol(d.id)}"><span>${esc(d.title)}</span></span>`}<span class="tag g">${esc(d.kind)}</span></span><b>${esc(d.title)}</b><small>${esc(d.price)}</small></button>`;
SC.services=()=>{const mine=S.reqs.filter(r=>r.by==='me');
 return `<header class="hd nob home"><button class="ib me" data-go="you" aria-label="Your profile">${av('me','sm')}</button><h1>Services</h1><button class="ib" data-go="search" aria-label="Search">${ic('search')}</button></header>
 <div class="getq"><h2>Get quotes</h2><p>Factories, freight, prep, inspection, photos. Say it once. Checked providers send prices, and your name stays hidden.</p><button class="btn wh full" data-go="request-new">Get quotes</button></div>
 ${kindGrid()}
 ${mine.length?`<div class="sec"><h2>Your requests</h2></div>${mine.map(r=>`<button class="thread" data-go="request" data-id="${r.id}"><span class="th">${r.art?art(r.art):ic(T(r.type)[3])}</span><span class="tx"><b>${esc(r.what)}</b><span>${esc(T(r.type)[1])} · ${esc(r.pick?'You picked '+V(r.pick).name:r.quotes.length?plural(r.quotes.length,'quote')+' to compare':'Waiting for quotes')}</span></span>${ic('chev','s')}</button>`).join('')}`:''}
 <div class="sec"><h2>Rated by sellers who paid them</h2></div><div class="vg">${ranked().slice(0,6).map(vCard).join('')}</div><p class="note">Proven first, then by rating. An average needs two paid orders to count. Nobody can pay for a higher place.</p>
 <div class="sec"><h2>Deals between sellers</h2><button class="more" data-go="deals">See all</button></div><div class="vg">${S.deals.slice(0,4).map(dCard).join('')}</div><p class="note">Offers from one seller to another: stock, container space, a business. They live here, never in the feed.</p><div class="sp20"></div>`};
SC.shop=SC.services;
SC.list=({id})=>{const t=T(id);return hd(t[1])+`<p class="note">Proven first, then by rating from paid orders. Nobody can pay for a higher place.</p><div class="vg">${ranked(t[0]).map(vCard).join('')}</div><div class="sp20"></div><div class="footbar"><button class="btn pri full" data-act="reqtype" data-v="${t[0]}">Get quotes from all of them</button></div>`};
const stat=(n,l)=>`<span><b>${n}</b>${l}</span>`;
function bizProf(v,own){const t=S.ui.bt,pr=S.prod[v.id]||[],rp=v.reports||[];
 const st=(n,l,tab)=>`<button data-act="ui" data-k="bt" data-v="${tab}"><b>${n}</b>${l}</button>`;
 return `<div class="ph">${av(v.id,'xl')}<div class="phs">${st(pr.length,'products','Products')}${st(proofs(v)>=2?avg(v).toFixed(1):'–','rating','Reviews')}${st(proofs(v),'paid orders','Reviews')}</div></div>
 <div class="bio"><b>${esc(v.name)}</b><p>${esc(v.makes)}</p><p>${esc(v.where)}</p><div class="wrapr"><button class="tagb" data-act="ui" data-k="bt" data-v="Checks">${lvTag(v)}</button>${rp.length?`<button class="tagb" data-act="sheet" data-v="reports" data-i="${v.id}"><span class="tag r">${ic('flag','s')}${plural(rp.length,'problem')} reported</span></button>`:''}</div></div>
 ${own?`<div class="two"><button class="btn ln" data-act="sheet" data-v="editbiz">Edit page</button><button class="btn ln" data-act="sheet" data-v="product">Add a product</button></div>`:`<div class="two"><button class="btn pri" data-act="reqbiz" data-id="${v.id}">Get a quote</button><button class="btn ln" data-act="follow" data-id="${v.id}" aria-pressed="${!!S.fol[v.id]}">${S.fol[v.id]?ic('check','s')+'Saved':'Save'}</button></div>`}
 <div class="ptabs" role="group" aria-label="Show">${[['Products','grid'],['Reviews','star'],['Checks','shield']].map(x=>`<button class="${t===x[0]?'on':''}" data-act="ui" data-k="bt" data-v="${x[0]}" aria-pressed="${t===x[0]}">${ic(x[1])}${x[0]}</button>`).join('')}</div>
 ${t==='Reviews'?`<div class="sec"><h2>From sellers who paid</h2>${own?'':`<button class="more" data-go="review-new" data-id="${v.id}">Add yours</button>`}</div><div class="list">${v.reviews.map(x=>rev(x)+'</div>').join('')||'<div class="empty"><b>No reviews yet</b>Every review here comes with a checked invoice.</div>'}</div>${proofs(v)<2?'<p class="note">An average shows once two sellers with paid invoices have reviewed.</p>':''}`:t==='Checks'?`<div class="pad">${ladder(v)}<p class="small mt">Checks are done by a person at Backroom. A video walk-through shows the place on that day, nothing more.</p></div>`:pr.length?`<table class="prodt"><thead><tr><th>Product</th><th>Price a unit</th><th>Smallest order</th></tr></thead><tbody>${pr.map((x,i)=>`<tr>${own?`<td><button class="lk" data-act="sheet" data-v="product" data-i="${i}">${esc(x[0])}</button></td>`:`<td>${esc(x[0])}</td>`}<td>${esc(x[1]||'Ask')}</td><td>${esc(x[2]||'None')}</td></tr>`).join('')}</tbody></table><p class="note">Price bands given by the business. A real price comes with a quote.</p>`:'<div class="empty"><b>No products listed</b></div>'}<div class="sp20"></div>`}
SC.business=({id})=>{const v=V(id)||S.vendors[0];return hd(v.name,{right:`<button class="ib" data-act="sheet" data-v="vmore" data-i="${v.id}" aria-label="More">${ic('dots')}</button>`})+bizProf(v)};

const ladder=v=>{const l=level(v),c=CHK[v.id]||[];const last=v.reviews.filter(x=>!x.pending)[0];return `<div class="ladder">${[['Registered',c[0]?`Business papers checked on ${c[0]}`:'Business papers not checked yet'],['Checked',c[1]?`Live video walk-through and address, ${c[1]}`:'Live video walk-through not done yet'],['Proven by sellers',proofs(v)>=2?`${plural(proofs(v),'seller')} sent an invoice as proof, latest ${nice(last.ago)}`:proofs(v)?'1 seller sent an invoice. Needs 2.':'Needs 2 sellers with paid invoices']].map((x,i)=>`<div class="${i<l?'on':''}"><i>${i<l?ic('check','s'):''}</i><span><b>${x[0]}</b><small>${x[1]}</small></span></div>`).join('')}</div>`};
const rev=(x,b)=>`<div class="card">${b?`<b>${tickless(x.by)}</b>`:who(x.by)}<div class="row rv">${stars(x.r)}<span class="small">${x.pending?'Checking the invoice':'Invoice checked'} · ${esc(x.ago)}</span></div><p class="say">${esc(x.t)}</p>${x.answer?`<p class="ans"><b>Answer from the business.</b> ${esc(x.answer)}</p>`:''}`;
const tickless=id=>esc(P(id).alias);
SC['review-new']=({id})=>{const v=V(id)||S.vendors[0],r=+(S.d['rv-r']||0);
 return hd('Your review')+big(`How was ${esc(v.name)}?`)+`<div class="pad tight"><div class="starpick" role="radiogroup" aria-label="Rating">${[1,2,3,4,5].map(i=>`<button role="radio" aria-checked="${i===r}" aria-label="${plural(i,'star')}" data-act="setd" data-k="rv-r" data-v="${i}"><svg viewBox="0 0 24 24"><path d="${STARP}" fill="${i<=r?'var(--ink)':'none'}" stroke="var(--ink)" stroke-width="1.6"/></svg></button>`).join('')}</div>
 <label class="f mt"><span>What happened</span><textarea id="rv-t" data-d="rv-t" placeholder="What you ordered, what arrived, how they handled problems">${dv('rv-t')}</textarea></label>
 <label class="f file"><span>Proof you paid them</span><small>An invoice or order. It's checked, then deleted.</small><span class="btn ln full">${ic('doc','s')}${esc(TMP.proof||'Attach a file')}</span><input type="file" id="rv-f" accept=".pdf,.png,.jpg,.jpeg"></label></div>
 <div class="footbar"><button class="btn pri full" data-act="review" data-id="${v.id}">Send review</button></div>`;
};
/* quote requests, seller side */
SC['request-new']=()=>{const t=S.d['rq-type']||'Supplier',to=S.d['rq-to']&&V(S.d['rq-to']);const n=matches(t,S.d['rq-w']).length,F6=RQF[t]||RQF.Supplier;
 const one=f=>`<label class="f"><span>${f[1]}${f[3]?' <em>optional</em>':''}</span>${f[4]?`<textarea id="${f[0]}" data-d="${f[0]}" placeholder="${esc(f[2])}">${dv(f[0])}</textarea>`:`<input type="text" id="${f[0]}" data-d="${f[0]}" value="${dv(f[0])}" placeholder="${esc(f[2])}">`}</label>`;
 const rest=F6.slice(1),out=[];for(let i=0;i<rest.length;i++){if(!rest[i][4]&&rest[i+1]&&!rest[i+1][4]){out.push(`<div class="g2">${one(rest[i])}${one(rest[i+1])}</div>`);i++}else out.push(one(rest[i]))}
 return hd(to?'Ask '+to.name:'Get quotes')+`<form class="pad" data-form="request">
 ${to?'':`<h3 class="fh">What kind of help?</h3><div class="wrapr mb">${TYPES.map(x=>`<button type="button" class="chip ${t===x[0]?'on':''}" data-act="setd" data-k="rq-type" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`}
 ${one(F6[0])}${out.join('')}
 <div class="see"><span class="small">What they'll see about you</span><b>${tick}${hidden('me')}</b><small>Not your name, store or products.</small></div>
 <button class="btn pri full">${to?'Send to '+esc(to.name):`Send to ${plural(n,'matched provider')}`}</button>${to?'':'<p class="small mt">Matched on what they do. A provider with an open problem report is left out.</p>'}</form>`;
};
const fits=(q,r)=>{const need=num(r.qty),m=num(q.moq);return !(need>0&&m>0&&m>need)};
const SORT={Price:(a,b)=>a.price-b.price,Speed:(a,b)=>a.days-b.days,Proof:(a,b)=>level(V(b.biz))-level(V(a.biz))||proofs(V(b.biz))-proofs(V(a.biz))};
SC.request=({id})=>{const r=Q(id)||S.reqs[0];const qs=[...r.quotes].sort((a,b)=>(fits(b,r)-fits(a,r))||SORT[S.ui.sort](a,b));
 const ok=r.quotes.filter(q=>fits(q,r));const lo=Math.min(...(ok.length?ok:r.quotes).map(q=>q.price)),fa=Math.min(...r.quotes.map(q=>q.days));
 const top=hd('Your request')+big(esc(r.what),[T(r.type)[1],r.qty,r.when,r.where,...(r.spec||[]).map(x=>x[0].toLowerCase()+' '+x[1])].filter(Boolean).map(esc).join(' · '));
 if(!r.quotes.length)return top+`<div class="clear quiet"><div class="ring">${ic('clock')}</div><h1>Sent</h1><p>Matched businesses can see your request now. Most prices come within a day.</p></div><p class="note">Prototype: a sample price arrives in a few seconds. Or <button class="lk" data-act="tobiz">switch to the supplier side</button> and send one yourself.</p>`;
 return top+(r.pick?'':`<div class="chips" role="group" aria-label="Sort by">${Object.keys(SORT).map(x=>`<button class="chip ${S.ui.sort===x?'on':''}" data-act="ui" data-k="sort" data-v="${x}">${{Price:'Lowest price',Speed:'Fastest',Proof:'Most proven'}[x]}</button>`).join('')}</div>`)+
 `<div class="list">${qs.map((q,i)=>{const v=V(q.biz),pk=r.pick===q.biz;return `<div class="card quote ${pk?'pk':''} ${r.pick&&!pk?'dim':''}">${who(q.biz)}<div class="figs"><div class="${q.price===lo?'b':''}"><b>${usd2(q.price)}</b><small>${unitL(r)}${q.price===lo&&qs.length>1?', lowest':''}</small></div><div class="${q.days===fa?'b':''}"><b>${q.days} days</b><small>${daysL(r)}${q.days===fa&&qs.length>1?', fastest':''}</small></div>${r.type==='Supplier'?`<div class="${fits(q,r)?'':'no'}"><b>${esc(q.moq||'None')}</b><small>smallest order</small></div>`:''}</div>${fits(q,r)?'':`<p class="warnl">${ic('alert','s')}Their smallest order is more than your ${esc(r.qty)}.</p>`}${[q.inco,q.valid?'valid '+plural(q.valid,'day'):'',q.sample?'sample '+usd2(q.sample):'',q.price2?'at double the quantity '+usd2(q.price2):''].filter(Boolean).length?`<p class="small">${[q.inco,q.valid?'valid '+plural(q.valid,'day'):'',q.sample?'sample '+usd2(q.sample):'',q.price2?usd2(q.price2)+' at double the quantity':''].filter(Boolean).map(esc).join(' · ')}</p>`:''}${q.note?`<p class="say">${esc(q.note)}</p>`:''}<div class="spread">${lvTag(v)}${pk?`<button class="btn sm pri" data-act="openthread" data-id="${q.biz}">Open chat</button>`:r.pick?'':`<button class="btn sm ${i===0&&fits(q,r)?'pri':'ln'}" data-act="sure" data-t="Pick ${esc(v.name)}?" data-p="They see your alias${S.me.showbiz&&S.me.bizname?' and your business name':''} and a chat opens. The other suppliers are told you chose someone else." data-b="Pick them" data-do="pick" data-id="${r.id}" data-v="${q.biz}">Pick this one</button>`}</div></div>`}).join('')}</div>
 <p class="note">${r.pick?'The others were told you chose someone else. They never saw your name.':'Picking one shows them your alias and opens a chat. You still agree terms and pay outside Backroom.'}</p>`;
};

/* deals between sellers */
SC.deals=()=>{const f=S.ui.deal;const L=S.deals.filter(d=>f==='All'||d.kind===f);return hd('Deals')+`<div class="chips mt">${['All','Shared container','Leftover stock','Buy together','Business for sale'].map(x=>`<button class="chip ${f===x?'on':''}" data-act="ui" data-k="deal" data-v="${x}">${x}</button>`).join('')}</div><div class="vg">${L.map(d=>dCard(d)).join('')||'<div class="empty"><b>None right now</b></div>'}</div><div class="footbar"><button class="btn pri full" data-go="deal-new">Post a deal</button></div>`};
SC.deal=({id})=>{const d=S.deals.find(x=>x.id===id)||S.deals[0];return hd(d.kind)+`<div class="pic">${d.art?art(d.art):`<div class="ttl" style="background:${tcol(d.id)}"><span>${esc(d.title)}</span></div>`}</div>`+big(esc(d.title),esc(d.price)+' · '+esc(d.where))+`<div class="pad tight"><p>${esc(d.detail)}</p></div><div class="list"><div class="card">${who(d.by)}</div></div><p class="note">Inspect goods and agree terms in writing before you pay anyone.</p>${d.by==='me'?'':`<div class="footbar"><button class="btn pri full" data-act="dealmsg" data-id="${d.id}">Message the seller</button></div>`}`};
SC['deal-new']=()=>{const k=S.d['dl-k']||'Shared container';return hd('Post a deal')+`<form class="pad" data-form="deal"><div class="wrapr mb">${['Shared container','Leftover stock','Buy together','Business for sale'].map(x=>`<button type="button" class="chip ${k===x?'on':''}" data-act="setd" data-k="dl-k" data-v="${x}">${x}</button>`).join('')}</div><label class="f"><span>What are you offering?</span><input type="text" id="dl-t" data-d="dl-t" value="${dv('dl-t')}"></label><div class="g2"><label class="f"><span>Price</span><input type="text" id="dl-p" data-d="dl-p" value="${dv('dl-p')}" placeholder="$1.10 a unit"></label><label class="f"><span>Where</span><input type="text" id="dl-w" data-d="dl-w" value="${dv('dl-w')}"></label></div><label class="f"><span>Details <em>optional</em></span><textarea id="dl-d" data-d="dl-d">${dv('dl-d')}</textarea></label><button class="btn pri full">Post deal</button></form>`};
/* ================= profiles ================= */
const fixes=id=>S.posts.reduce((n,p)=>n+(p.fixed!=null&&p.rep[p.fixed]&&p.rep[p.fixed].by===id&&p.by!==id?1:0),0)+(id==='me'?0:P(id).fixes);
const helped=id=>S.posts.filter(p=>p.by===id&&p.topic==='Worked').reduce((n,p)=>n+cnt(p),0)+S.alerts.reduce((n,a)=>n+a.tips.filter(t=>t.by===id).reduce((m,t)=>m+t.w+(t.wm?1:0),0),0);
const empty=(b,p)=>`<div class="empty"><b>${b}</b>${p||''}</div>`;
const ansRow=(p,id)=>{const r=p.rep.find(x=>x.by===id),fx=p.fixed!=null&&p.rep[p.fixed]===r;return `<button class="prow" data-go="post" data-id="${p.id}"><span class="kp ${fx?'t':'g'}">${fx?ic('check','s')+'Fixed it':'Answer'}</span><span class="tx"><b>${esc(r.t.length>110?r.t.slice(0,110)+'…':r.t)}</b><span>On: ${esc(p.t.length>70?p.t.slice(0,70)+'…':p.t)}</span></span></button>`};
function tools(){const o=openClaims(),sum=o.reduce((a,c)=>a+c.worth,0),urgent=o.filter(c=>c.left<=3).length,W=weeks(),lo=W.reduce((a,b)=>b.bal<a.bal?b:a),ru=S.rules.filter(r=>r.st==='w').length;
 const need=`<span class="st r">Needs you</span>`;
 return (S.case?row({i:'letter',t:'Your case',s:`${S.case.reason} · ${S.case.step<2?'next: write your plan':S.case.step===2?'next: send the appeal':S.case.step===3?'waiting for an answer':'back'}`,at:'data-go="case"',r:S.case.step<3?need:''}):'')+
 row({i:'doc',t:'Claims',s:o.length?`${usd(sum)} to claim${urgent?` · ${urgent} due in 3 days`:''}`:'Nothing to claim right now',at:'data-go="claims"',r:urgent?need:''})+
 row({i:'money',t:'Payouts and bills',s:lo.bal<0?`${usd(-lo.bal)} short in the week of ${day(lo.w*7)}`:`Lowest point this month: ${usd(lo.bal)} left`,at:'data-go="money"'})+
 row({i:'chart',t:'How you compare',s:`${S.bench.length} numbers against sellers like you, as ranges`,at:'data-go="compare"'})+
 row({i:'flag',t:'New rules',s:ru?`${plural(ru,'change')} cost${ru===1?'s':''} you something`:'Nothing new costs you',at:'data-go="rules"'})+
 row({i:'people',t:'Your Circle',s:`${nextThu()}, 7 pm your time · ${S.circle.members.length} sellers`,at:'data-go="circle"'})}
const myStoresList=()=>{const s=myShop();return `<div class="grp">Your stores</div><div class="rows">${MARKETS.filter(m=>S.me.stores[m[0]]).map(m=>row({i:'store',t:`${s.name} · ${m[1]}`,s:storeLine(m[1]),at:`data-go="store" data-id="${s.id}"`})).join('')}${row({i:'plus',t:'Add a store',s:'Connect another marketplace. Backroom reads it, never changes it',at:'data-go="stores"'})}</div>`};
function prof(id,own){const p=P(id),ps=S.posts.filter(x=>x.by===id&&(own||x.aud!=='Circle')&&!S.gone[x.id]),sv=S.posts.filter(x=>x.sv),ans=S.posts.filter(x=>x.rep.some(r=>r.by===id)&&(own||x.aud!=='Circle'));let t=S.ui.pt;if(!own&&t==='Saved')t='Posts';
 const fx=fixes(id),hp=helped(id);
 return `<div class="ph">${av(id,'xl')}<div class="phs">${[[fx,fx===1?'fix confirmed':'fixes confirmed','Answers'],[hp,hp===1?'seller helped':'sellers helped','Posts'],[ps.length,ps.length===1?'thread':'threads','Posts']].map(x=>`<button data-act="ui" data-k="pt" data-v="${x[2]}"><b>${x[0]}</b>${x[1]}</button>`).join('')}</div></div>
 <div class="bio"><b>${esc(p.alias)}${tick}${S.blk[id]?'<span class="tag r">Blocked</span>':''}</b><p>${[p.cat,p.band].filter(Boolean).map(esc).join(' · ')||'Category not set yet'}</p><p>${p.yrs?p.yrs+' years selling':'Verified seller'}${own?` · ${plural(conn(),'store')} checked`:' · store checked'}</p></div>
 ${own?`<div class="two"><button class="btn ln" data-go="appear">Edit profile</button><button class="btn ln" data-go="settings">Settings</button></div>${myStoresList()}<div class="grp">Your tools</div><div class="rows">${tools()}</div>`
 :`<div class="two">${fbtn(id)}<button class="btn ln" data-act="reqmsg" data-id="${id}" ${S.blk[id]?'disabled':''}>${S.sentReq[id]?'Request sent':'Message'}</button></div>`}
 <div class="ptabs" role="group" aria-label="Show">${[['Answers','bubble'],['Posts','thread','Threads']].concat(own?[['Saved','bookmark']]:[]).map(x=>`<button class="${t===x[0]?'on':''}" data-act="ui" data-k="pt" data-v="${x[0]}" aria-pressed="${t===x[0]}">${ic(x[1])}${x[2]||x[0]}</button>`).join('')}</div>
 ${t==='Answers'?(ans.map(x=>ansRow(x,id)).join('')||empty('No answers yet',own?'Answer a question in the feed and it shows here. An asker can mark it as the fix.':'')):t==='Saved'?(sv.map(postRow).join('')||empty('Nothing saved yet','Tap the bookmark under a post to keep it here.')):(ps.map(postRow).join('')||empty('No posts yet',''))}<div class="sp20"></div>`}
SC.you=()=>hd(meName(),{right:`<button class="ib" data-go="settings" aria-label="Settings and menu">${ic('menu')}</button>`})+`<p class="note alias0">${ic('lock','s')}Your alias. Sellers see your category and size, never your store.</p>`+prof('me',true);
SC.seller=({id})=>hd(P(id).alias,{right:`<button class="ib" data-act="sheet" data-v="umore" data-i="${id}" aria-label="More">${ic('dots')}</button>`})+prof(id);

/* activity and messages */
SC.activity=()=>{const n=x=>`<button class="thread" data-act="note" data-id="${x.id}"><span class="th r ${x.sev}">${ic(x.ic)}</span><span class="tx"><span class="two">${esc(x.t)}</span></span><span class="small">${esc(nice(x.ago))}</span></button>`;
 const srt=(x,y)=>(y.sev==='r')-(x.sev==='r');const a=S.notes.filter(x=>x.nw).sort(srt),b=S.notes.filter(x=>!x.nw);
 return hd('Activity')+(a.length?`<div class="grp">New</div>${a.map(n).join('')}`:'')+(b.length?`<div class="grp">Earlier</div>${b.map(n).join('')}`:'')};
SC.inbox=()=>{const seg=S.ui.ib;
 const head=`<header class="hd nob home"><button class="ib me" data-go="you" aria-label="Your profile">${av('me','sm')}</button><h1>Messages</h1><button class="ib" data-go="search" aria-label="Search">${ic('search')}</button></header><div class="seg">${['Chats','Communities'].map(x=>`<button class="${seg===x?'on':''}" data-act="ui" data-k="ib" data-v="${x}">${x}${x==='Chats'&&unm()?` <span class="cnt">${unm()}</span>`:''}</button>`).join('')}</div>`;
 if(seg==='Communities')return head+communities();
 return head+(S.asks.length?`<div class="grp">Wants to message you</div>`+S.asks.map(r=>`<div class="ask1">${who(r.from)}<p class="say">${esc(r.why)}</p><div class="two in"><button class="btn sm pri" data-act="accept" data-id="${r.id}">Accept</button><button class="btn sm ln" data-act="decline" data-id="${r.id}">Not now</button></div></div>`).join(''):'')+`<div class="grp">Chats</div>`+
 S.threads.filter(t=>!t.buyer&&!S.blk[t.with]).map(t=>{const l=t.msgs[t.msgs.length-1]||{t:''};const g=t.with==='circle';return `<button class="thread ${t.un?'new':''}" data-go="chat" data-id="${t.id}">${g?`<span class="av" style="background:#5b3fa8">${ic('people')}</span>`:av(t.with)}<span class="tx"><b>${esc(g?S.circle.name:P(t.with).alias)}${t.shop?' <span class="small">store</span>':''}</b><span>${l.f==='me'?'You: ':''}${esc(l.t)}</span></span>${t.un?'<span class="un" aria-label="New"></span>':`<span class="small">${esc(nice(t.ago||''))}</span>`}</button>`}).join('')+'<p class="note">Sellers ask before they can message you. Providers can never message you first. Stores are messaged as your store.</p>'};
SC.compare=()=>hd('How you compare')+big('You against sellers like you',`${esc(S.me.cat)}, ${esc(S.me.band)}. Shown only as ranges.`)+`<div class="list">${S.bench.map(bench).join('')}</div><p class="note">The dot is you. The band is the middle half of sellers like you. Sample numbers.</p>`;
function bench(b){const pos=v=>Math.max(0,Math.min(100,v/b.max*100));const ok=b.good==='low'?b.you<=b.med:b.good==='high'?b.you>=b.med:(b.you>=b.p25&&b.you<=b.p75);
 const inb=b.you>=b.p25&&b.you<=b.p75;const say=inb?(b.good==='mid'||ok?'In the usual range.':'In the usual range, on the weaker side.'):b.you>b.p75?'Higher than most.':'Lower than most.';
 return `<div class="card bench"><div class="spread"><b>${esc(b.k)}</b><b>${b.you}${b.u}</b></div><div class="scale"><span class="base"></span><span class="rng" style="left:${pos(b.p25)}%;width:${pos(b.p75)-pos(b.p25)}%"></span><span class="you ${ok?'ok':''}" style="left:${pos(b.you)}%"></span></div><p class="small">${say} Usual range ${b.p25} to ${b.p75}${b.u}.</p></div>`}
function weeks(){let bal=S.money.start;return [0,1,2,3].map(w=>{const inn=S.money.pay.filter(p=>Math.floor(p[1]/7)===w).reduce((a,p)=>a+p[2],0),out=S.money.bills.filter(p=>Math.floor(p[1]/7)===w).reduce((a,p)=>a+p[2],0);bal+=inn-out;return{w,inn,out,bal}})}
SC.money=()=>{const W=weeks(),mx=Math.max(...W.flatMap(x=>[x.inn,x.out]),1),lo=W.reduce((a,b)=>b.bal<a.bal?b:a);const short=lo.bal<0;
 return hd('Payouts and bills')+big(short?`You'll be ${usd(-lo.bal)} short`:`Lowest point: ${usd(lo.bal)} left`,`Week of ${day(lo.w*7)}. ${short?'Move a bill or arrange cover before then.':'Payouts cover your bills all month.'}`)+
 `<div class="list"><div class="card wk">${W.map(x=>`<div class="${x.w===lo.w?'lo':''}"><span>${x.w===0?'This week':'From '+day(x.w*7).replace(/^\w+, /,'')}</span><div class="wb"><i class="in" style="width:${x.inn/mx*100}%"></i><i class="out" style="width:${x.out/mx*100}%"></i></div><b>${usd(x.bal).replace('$-','−$')}</b></div>`).join('')}<p class="small key"><i class="in"></i>In <i class="out"></i>Out <span>Left at the end</span></p></div></div>
${myMk().some(m=>S.money.pay.some(p=>p[0]===m))?'':'<p class="note">Sample payouts for stores you have not connected, so the shape of the month shows. Your own appear once a store is connected.</p>'}
 <div class="sec"><h2>Payouts</h2></div><div class="rows">${S.money.pay.map(p=>`<div class="rowl"><span class="tx">${esc(p[0])}<small>${day(p[1])}${p[0]==='Walmart'&&A1('a3').sev!=='c'?', a day late for everyone':''}</small></span><b>${usd(p[2])}</b></div>`).join('')}</div>
 <div class="sec"><h2>Bills</h2><button class="more" data-act="bill">Add a bill</button></div><div class="rows">${[...S.money.bills].sort((a,b)=>a[1]-b[1]).map(p=>`<div class="rowl"><span class="tx">${esc(p[0])}<small>${day(p[1])}</small></span><b>${usd(p[2])}</b></div>`).join('')}</div>
 <p class="note">Amazon holds money for 7 days after delivery, so a sale today pays out later. Only you can see this page. Sample amounts.</p>
 <div class="rows">${row({i:'money',t:'Compare lenders sellers have used',at:'data-go="list" data-id="Finance"'})}</div>`;
};
SC.claims=()=>{const o=S.claims.filter(c=>c.st==='open').sort((a,b)=>a.left-b.left),d=S.claims.filter(c=>c.st!=='open');const sum=o.reduce((a,c)=>a+c.worth,0);
 return hd('Claims')+big(o.length?`${usd(sum)} you can still claim`:'Nothing to claim','Backroom spots these from your store. You send the claim yourself.')+`<div class="list">${o.map((c,i)=>card({sev:c.left<=3?'r':'w',t:c.title,p:`${c.line} · ${plural(c.left,'day')} left · about ${usd(c.worth)}`,b:'Write the claim',at:`data-go="claim" data-id="${c.id}"`},i===0)).join('')}${d.map(c=>card({sev:c.st==='paid'?'c':'n',k:'Sent, waiting for an answer',t:c.title,p:`${c.line} · about ${usd(c.worth)}${c.st==='paid'?' paid back':''}`})).join('')}</div><p class="note">Sample deadlines. Each marketplace sets its own.</p>`};
SC.claim=({id})=>{const c=S.claims.find(x=>x.id===id)||S.claims[0];const k='cl-'+c.id;if(S.d[k]==null)S.d[k]=c.text;
 return hd('Claim')+big(esc(c.title),`${esc(c.line)}. ${plural(c.left,'day')} left.`)+`<div class="pad tight"><h3 class="fh">Attach these</h3><ul class="cl">${c.tips.map(t=>`<li>${ic('check','s')}${esc(t)}</li>`).join('')}</ul><label class="f"><span>What to write</span><small>Based on claims that were paid. Check every number first.</small><textarea id="clt" class="tall" data-d="${k}">${dv(k)}</textarea></label></div><div class="footbar row"><button class="btn ln" data-act="copyclaim" data-id="${c.id}">Copy</button><button class="btn pri fl" data-act="sure" data-t="Sent the claim?" data-p="It moves to Sent, waiting for an answer. Only press this once it is really sent on the marketplace." data-b="Yes, it's sent" data-do="sentclaim" data-id="${c.id}">I've sent it</button></div>`};
SC.rules=()=>hd('New rules')+big('What each change costs you')+`<div class="list">${S.rules.map(r=>`<div class="card c3">${pill(r.st)}<h3>${esc(r.title)}</h3><p>${esc(r.where)} · ${esc(r.you)}</p><b>${esc(r.cost)}</b></div>`).join('')}</div><p class="note">Sample rule changes.</p>`;
const postBub=id=>{const p=S.posts.find(x=>x.id===id);return p?`<button class="pb" data-go="post" data-id="${id}"><span class="kp ${KT[p.topic]}">${KW[p.topic]}</span>${esc(p.t.length>80?p.t.slice(0,80)+'…':p.t)}</button>`:''};
const feedBub=id=>{const f=FP(id);return f?`<button class="pb" data-go="fpost" data-id="${id}"><b>${esc(SHOP(f.shop).name)}</b> ${esc(f.t.length>80?f.t.slice(0,80)+'…':f.t)}</button>`:''};
const buyerName=id=>id==='me'&&S.me.showbiz&&S.me.bizname.trim()?`${S.me.bizname.trim()} (${meName()})`:P(id).alias;
SC.chat=({id})=>{const th=S.threads.find(x=>x.id===id)||S.threads[0];th.un=false;const b=isBiz();const nm=b?buyerName(th.buyer||'me'):th.with==='circle'?S.circle.name:P(th.with).alias;
 return hd(nm)+`<div class="chatwrap"><div class="msgs"><div class="sys">${b?'The seller picked your quote, so you can see who they are here.':th.shop?`You message this store as ${esc(myShop().name)}. Your alias stays private.`:S.me.showbiz&&S.me.bizname?'This provider can see your business name because you allowed it.':'Your store name is never shown unless you type it.'}</div>${th.msgs.map(m=>{const mine=b?m.f==='them':m.f==='me';return `<div class="bub ${mine?'me':'them'}">${m.pid?postBub(m.pid):''}${m.fid?feedBub(m.fid):''}${m.by&&!mine?`<b>${esc(P(m.by).alias)}</b>`:''}${esc(m.t)}</div>`}).join('')}</div>
 <form class="composer" data-form="msg" data-id="${th.id}"><input type="text" id="msg" data-d="m-${th.id}" value="${dv('m-'+th.id)}" placeholder="Message" aria-label="Message" autocomplete="off"><button class="ib" aria-label="Send">${ic('send')}</button></form></div>`};

/* settings */
const tg=(k,l,s)=>`<div class="tg px"><span><b>${l}</b><small>${s}</small></span><button class="sw2 ${S.set.n[k]?'on':''}" data-act="nset" data-k="${k}" role="switch" aria-checked="${S.set.n[k]}" aria-label="${esc(l)}"></button></div>`;
SC.settings=()=>hd('Settings')+`<div class="grp">Phone notifications</div>${tg('alerts','Urgent alerts','Only when something needs you')}${tg('brief','Monday summary','One message a week')}${tg('replies','Answers to my questions','Off by default')}${tg('circle','Circle reminders','Off by default')}
 <div class="grp">About Backroom</div><div class="rows">${row({i:'shield',t:'How Backroom stays clean',s:'Three rules and what happens to reports',at:'data-go="clean"'})}${row({i:'money',t:'How Backroom makes money',s:'Free for sellers',at:'data-go="pay"'})}</div>
 <div class="grp">Privacy</div><div class="rows">${row({i:'lock',t:'How you appear',s:S.me.hide?'Alias: '+S.me.alias:'Name shown',at:'data-go="appear"'})}${row({i:'store',t:'Your store page',s:S.me.nostore?'No page yet':myShop().name+' · shown in the Feed',at:'data-act="sheet" data-v="editstore"'})}${row({i:'close',t:'Blocked sellers',s:Object.keys(S.blk).filter(k=>S.blk[k]).length?plural(Object.keys(S.blk).filter(k=>S.blk[k]).length,'seller')+' blocked':'Nobody blocked',at:'data-go="blocked"'})}${row({i:'eye',t:'What Backroom can see',at:'data-go="privacy"'})}${row({i:'store',t:'Connected stores',s:`${conn()} connected. Backroom reads, never changes`,at:'data-go="stores"'})}</div>
 <div class="grp">Account</div><div class="rows">${row({i:'out',t:'Sign out',at:'data-act="signout"',r:' '})}${row({i:'trash',t:'Delete account',s:'Disconnects stores and erases your data',at:'data-act="sheet" data-v="del"',r:' '})}${row({i:'shuffle',t:'Start the prototype again',at:'data-act="reset"',r:' '})}</div><div class="grp">Prototype tools</div><div class="rows">${row({i:'case',t:'Switch to the provider side',s:'What a supplier or service provider sees',at:'data-act="tobiz"'})}${row({i:'check',t:'Run the 3-task test',s:'See how easy this is for a real seller',at:'data-act="teststart"'})}${row({i:'dots',t:'All screens',at:'data-go="map"'})}</div>`;
const RULES=[['No selling in posts','No courses, no services, no "DM me". Suppliers have their own side and cannot post here.','box'],['One account per store','Every account is tied to a connected store. A banned store cannot come back under a new name.','store'],['Say what you tried, not who you are','Aliases stay. Naming another seller\'s store or a buyer is removed.','lock']];
const rulesList=()=>`<div class="rl">${RULES.map(r=>`<div><span class="ic">${ic(r[2])}</span><span><b>${r[0]}</b><small>${r[1]}</small></span></div>`).join('')}</div>`;
SC.clean=()=>hd('How Backroom stays clean')+`<div class="pad">${rulesList()}<h3 class="fh">When you report something</h3><ul class="cl"><li>${ic('check','s')}A person reads every report within a day</li><li>${ic('check','s')}A reported business sees the report and can answer under it</li><li>${ic('check','s')}Three reports hide a post until it is read</li><li>${ic('check','s')}You are told what happened, every time</li><li>${ic('close','s')}Nobody can pay to remove a review or a report</li></ul></div>`;
SC.pay=()=>hd('How Backroom makes money')+big('Free for sellers','Suppliers pay to send quotes. That is the only money in Backroom.')+`<div class="pad tight"><ul class="cl"><li>${ic('check','s')}Alerts, answers, claims and your Circle are free</li><li>${ic('check','s')}A supplier pays for each quote it sends you</li><li>${ic('close','s')}A supplier cannot pay for a review, a badge or a higher place</li><li>${ic('close','s')}No ads, and your store data is never sold</li></ul></div>`;
SC.appear=()=>{S.me.checked=true;return hd('Edit profile')+`<div class="pad">${nameBody()}
 <h3 class="fh">What sellers see about your store</h3><p class="small">Read from your connected store${S.new?' (a sample read, in this prototype)':''}. If it is wrong, change it here.</p>
 <label class="f"><span>Category</span><select id="me-cat">${CATS.map(c=>`<option ${S.me.cat===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label>
 <label class="f"><span>Size</span><select id="me-band">${BANDS.map(c=>`<option ${S.me.band===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label>
 <h3 class="fh">Suppliers</h3><div class="tg"><span><b>Show my business name to a supplier I pick</b><small>Only the one whose price you pick. Nobody else, ever.</small></span><button class="sw2 ${S.me.showbiz?'on':''}" data-act="showbiz" role="switch" aria-checked="${!!S.me.showbiz}" aria-label="Show my business name to a supplier I pick"></button></div>
 ${S.me.showbiz?`<label class="f mt"><span>Business name</span><input type="text" id="me-biz" value="${esc(S.me.bizname)}" placeholder="The name on your invoices"></label>`:''}</div>`};
SC.blocked=()=>{const L=Object.keys(S.blk).filter(k=>S.blk[k]);return hd('Blocked sellers')+(L.length?`<div class="list mt">${L.map(id=>`<div class="card spread">${who(id)}<button class="btn sm ln" data-act="unblock" data-id="${id}">Unblock</button></div>`).join('')}</div>`:empty('Nobody blocked','Block a seller from the menu on their profile or post.'))};
const nameBody=()=>`<div class="see big1">${who('me',{plain:true})}</div><button class="btn ln full" data-act="shuffle">${ic('shuffle','s')}Try another alias</button><div class="tg mt"><span><b>Hide my real name</b><small>Most sellers do</small></span><button class="sw2 ${S.me.hide?'on':''}" data-act="hidename" role="switch" aria-checked="${S.me.hide}" aria-label="Hide my real name"></button></div>${S.me.hide?'':`<label class="f mt"><span>Name to show</span><input type="text" id="me-name" value="${esc(S.me.name)}"></label>`}`;
const READS=`<h3 class="fh">Backroom reads</h3><ul class="cl"><li>${ic('check','s')}Monthly sales totals, to set your range</li><li>${ic('check','s')}How long you've sold, and your categories</li><li>${ic('check','s')}Daily sales pattern, mixed with other stores for alerts</li></ul><h3 class="fh">Backroom never</h3><ul class="cl"><li>${ic('close','s')}Changes listings, prices or ads</li><li>${ic('close','s')}Sees buyer names or addresses</li><li>${ic('close','s')}Links your alias to your store page</li></ul>`;
SC.privacy=()=>hd('What Backroom can see')+`<div class="pad">${READS}</div>`;
const mkRows=dis=>MARKETS.map(m=>`<div class="mkt"><span class="lg" aria-hidden="true">${m[2]}</span><b>${m[1]}</b>${TMP.connecting===m[0]?'<span class="spin" role="status" aria-label="Connecting"></span>':S.me.stores[m[0]]?(dis?`<button class="btn sm ln" data-act="disconnect" data-id="${m[0]}">Disconnect</button>`:`<span class="okc">${ic('check','s')}Connected</span>`):`<button class="btn sm ln" data-act="connect" data-id="${m[0]}">Connect</button>`}</div>`).join('');
SC.stores=()=>hd('Connected stores')+`<div class="pad"><p class="lead">Backroom can read your store and never change it.</p>${mkRows(true)}</div>`;
SC.map=()=>hd('All screens')+MAPG.map(g=>`<div class="grp">${g[0]}</div><div class="rows">${g[1].map((x,i)=>row({t:x[0],at:`data-act="jump" data-g="${esc(g[0])}" data-i="${i}"`})).join('')}</div>`).join('')+'<div class="sp20"></div>';
/* ================= business side ================= */
const me_=()=>V(S.biz.id);
const myQuote=r=>r.quotes.find(q=>q.biz===S.biz.id);
const inType=()=>S.reqs.filter(r=>r.type===me_().type&&(!r.to||r.to===S.biz.id)&&!S.biz.skip[r.id]);
const bh=(t,r)=>`<header class="hd nob"><h1 class="hx">${t}</h1>${r||'<span class="tag inv">Provider side</span>'}</header>`;
const fmtq=s=>{const n=num(s);return n>0?n.toLocaleString('en-US'):s};
SC['b-requests']=()=>{const L=inType().filter(r=>!myQuote(r)&&!r.pick);
 return bh('Requests')+big(L.length?`${plural(L.length,'seller')} ${L.length===1?'needs':'need'} what you do`:'You\'re up to date',L.length?'Every one is a verified seller. You see their alias when they pick you, and their business name if they allow it.':'New requests that match your business appear here.')+
 `<div class="list">${L.map((r,i)=>card({k:hidden(r.by).replace(/&amp;/g,'&')+(r.to?' · asked you directly':''),t:`${r.what}, ${r.qty}`.replace(/, $/,''),p:[r.when,r.quotes.length?plural(r.quotes.length,'quote')+' so far':'No quotes yet'].filter(Boolean).join(' · '),b:'See and quote',at:`data-go="b-request" data-id="${r.id}"`},i===0)).join('')}</div>`};
SC['b-request']=({id})=>{const r=Q(id)||S.reqs[0],m=myQuote(r),others=r.quotes.filter(q=>q.biz!==S.biz.id).length;
 return hd('Request')+big(`${esc(r.what)}`,[T(r.type)[1],r.qty,r.when,r.where].filter(Boolean).map(esc).join(' · '))+`<div class="pad tight">${(r.spec||[]).length?`<p>${r.spec.map(x=>`<b>${esc(x[0])}.</b> ${esc(x[1])}`).join(' ')}</p>`:''}${r.note?`<p>${esc(r.note)}</p>`:''}<div class="see"><b>${tick}${hidden(r.by)}</b><small>${r.pick===S.biz.id?'Picked you: '+esc(buyerName(r.by)):'Verified through their store. You see who they are only if they pick you.'}</small></div><p class="small mt">${others?`${plural(others,'other quote')} ${others===1?'is':'are'} in. Their prices are not shown to you.`:'No other quotes yet.'}</p></div>`+
 (m?`<div class="list"><div class="card quote pk"><b>Your quote</b><div class="figs"><div><b>${usd2(m.price)}</b><small>${unitL(r)}</small></div><div><b>${m.days} days</b><small>${daysL(r)}</small></div>${r.type==='Supplier'?`<div><b>${esc(fmtq(m.moq)||'None')}</b><small>smallest order</small></div>`:''}</div><p class="small">${[m.inco,m.valid?'valid '+plural(m.valid,'day'):'',m.sample?'sample '+usd2(m.sample):'',m.price2?usd2(m.price2)+' at double the quantity':'',m.cert?'attached: '+m.cert:''].filter(Boolean).map(esc).join(' · ')}</p>${m.note?`<p class="say">${esc(m.note)}</p>`:''}${r.pick?'':`<div class="two in mt"><button class="btn sm ln" data-act="editq" data-id="${r.id}">Edit</button><button class="btn sm ln" data-act="sure" data-t="Withdraw this quote?" data-p="The seller no longer sees it. The quote is given back to your monthly count." data-b="Withdraw" data-do="withdraw" data-id="${r.id}">Withdraw</button></div>`}</div></div>`:
 `<form class="pad" data-form="quote" data-id="${r.id}"><div class="g2"><label class="f"><span>Price ${r.type==='Supplier'?'a unit':'in total'}, $</span><input type="text" inputmode="decimal" id="bq-p" data-d="bq-p" value="${dv('bq-p')}" placeholder="1.42"></label><label class="f"><span>At double the quantity <em>optional</em></span><input type="text" inputmode="decimal" id="bq-p2" data-d="bq-p2" value="${dv('bq-p2')}" placeholder="1.30"></label></div>
 <div class="g2"><label class="f"><span>Days until ready</span><input type="text" inputmode="numeric" id="bq-d" data-d="bq-d" value="${dv('bq-d')}" placeholder="28"></label><label class="f"><span>Smallest order <em>optional</em></span><input type="text" id="bq-m" data-d="bq-m" value="${dv('bq-m')}" placeholder="1,000"></label></div>
 <div class="g2"><label class="f"><span>Terms</span><select id="bq-i" data-d="bq-i">${['EXW, ex-works','FOB, on the ship','CIF, to their port','DDP, delivered and cleared'].map(x=>`<option value="${x.split(',')[0]}" ${(S.d['bq-i']||'FOB')===x.split(',')[0]?'selected':''}>${x}</option>`).join('')}</select></label><label class="f"><span>Sample price, $ <em>optional</em></span><input type="text" inputmode="decimal" id="bq-s" data-d="bq-s" value="${dv('bq-s')}" placeholder="12"></label></div>
 <div class="g2"><label class="f"><span>Valid for, days</span><input type="text" inputmode="numeric" id="bq-v" data-d="bq-v" value="${dv('bq-v')||'14'}"></label><label class="f file"><span>Certificate <em>optional</em></span><span class="btn ln full sm">${ic('doc','s')}${esc(TMP.cert||'Attach')}</span><input type="file" id="bq-c" accept=".pdf,.png,.jpg,.jpeg"></label></div>
 <label class="f"><span>One line to the seller <em>optional</em></span><input type="text" id="bq-n" data-d="bq-n" value="${dv('bq-n')}" placeholder="What is included"></label><button class="btn pri full">Send quote</button><button type="button" class="btn full bare" data-act="skipreq" data-id="${r.id}">Not for us</button></form>`)};
SC['b-quotes']=()=>{const L=S.reqs.filter(myQuote);const won=L.filter(r=>r.pick===S.biz.id);
 return bh('Quotes')+big(`${won.length} of ${L.length} picked`)+`<div class="list">${L.map(r=>{const q=myQuote(r),w=r.pick===S.biz.id;const th=S.threads.find(t=>t.with===S.biz.id&&(t.buyer||'me')===r.by);return card({sev:w?'c':'n',k:r.pick?'Went to someone else':'Waiting for the seller',t:`${r.what}, ${r.qty}`.replace(/, $/,''),p:`${usd2(q.price)} ${unitL(r)} · ${q.days} days · ${w?buyerName(r.by):'name hidden'}`,b:w&&th?'Open chat':r.pick?'':'See or change',at:th?`data-go="chat" data-id="${th.id}"`:`data-go="b-request" data-id="${r.id}"`},w)}).join('')||'<div class="empty"><b>No quotes yet</b>Start in Requests.</div>'}</div>`.replace('Done','Picked you')};
SC['b-reviews']=()=>{const v=me_(),rp=v.reports||[];return bh('Reviews')+big(proofs(v)?`${avg(v).toFixed(1)} from ${plural(proofs(v),'paid order')}`:'No reviews yet','You can answer a review or a report. Nobody can remove one or pay for one.')+`<div class="list">${v.reviews.map((x,i)=>rev(x,true)+(x.answer?'':`<button class="btn sm ln" data-act="sheet" data-v="answer" data-i="${i}">Answer</button>`)+'</div>').join('')}</div><div class="sec"><h2>Problem reports</h2></div><div class="list">${rp.map((x,i)=>`<div class="card"><span class="tag r">${ic('flag','s')}${esc(x.reason)}</span><p class="say">${esc(x.t)}</p><p class="small">${x.st==='checking'?'A person at Backroom is checking it':'Checked'} · ${esc(nice(x.ago))} · from a ${esc(P(x.by).cat)} seller</p>${x.answer?`<p class="ans"><b>Your answer.</b> ${esc(x.answer)}</p>`:`<button class="btn sm ln" data-act="sheet" data-v="answer" data-i="${i}" data-k="rep">Answer</button>`}</div>`).join('')||'<div class="empty"><b>No reports</b>Sellers can report a problem with an order. You always see it and can answer.</div>'}</div><div class="sp20"></div>`};
SC['b-you']=()=>{const v=me_();return bh('Your page')+bizProf(v,true)+`<div class="grp">Your plan</div><div class="pad tight"><div class="card"><b>${S.biz.used} of ${S.biz.plan} quotes used this month</b><div class="tr"><i style="width:${Math.min(100,S.biz.used/S.biz.plan*100)}%"></i></div><p class="small">${usd(S.biz.price)} a month for ${S.biz.plan} quotes, a sample price. You pay to send quotes, never for reviews or a higher place.</p></div></div>
 <div class="grp">Rules for suppliers</div><div class="pad tight"><ul class="cl"><li>${ic('check','s')}Answer any request that matches you</li><li>${ic('close','s')}No messages to sellers first</li><li>${ic('close','s')}No posts in the sellers' feed</li></ul></div>
 <div class="grp">Prototype</div><div class="rows">${row({i:'user',t:'Switch to the seller side',at:'data-act="toseller"'})}${row({i:'dots',t:'All screens',at:'data-go="map"'})}</div><div class="sp20"></div>`};
/* ================= getting started ================= */
const STP={seller:['email','store','name','storefront','topics','rules','done'],biz:['email','kind','papers','bdone']};
const nextWeekdays=n=>{const L=[];for(let i=1;L.length<n;i++){const d=new Date();d.setDate(d.getDate()+i);if(d.getDay()%6)L.push(d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))}return L};
const obHead=s=>{const L=STP[S.ob.side],i=L.indexOf(s);return `<div class="obh"><button class="ib" data-act="obback" aria-label="Back">${ic('back')}</button><div class="dots" role="img" aria-label="Step ${i+1} of ${L.length}">${L.map((x,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div><span></span></div>`};
const OB={
welcome:()=>`<div class="welcome"><div class="wm0"><span class="mk xl" aria-hidden="true"></span><b>Backroom</b></div><h1 class="tag0">One app for everyone who sells online.</h1><div class="grow"></div><button class="btn wh full" data-act="side" data-v="seller">I sell online</button><button class="btn full ghost" data-act="side" data-v="biz">I supply or serve sellers</button></div>`,
email:()=>`<div class="ob">${obHead('email')}<h1>${S.ob.sent?'Enter the code':'What\'s your email?'}</h1><p class="lead">${S.ob.sent?`Sent to ${esc(S.ob.email)}.`:'We send a code. There is no password.'}</p>
 ${S.ob.sent?`<form data-form="code"><label class="f"><span>6-digit code</span><input type="text" inputmode="numeric" maxlength="6" class="code" id="ob-code" value="${esc(S.ob.code)}" autocomplete="one-time-code"></label><button class="btn pri full">Continue</button><p class="small mt">Prototype: any 6 digits work.</p></form>`:`<form data-form="email"><label class="f"><span>Email</span><input type="email" id="ob-email" value="${esc(S.ob.email)}" placeholder="you@yourbrand.com" autocomplete="email"></label><button class="btn pri full">Send code</button></form>`}</div>`,
store:()=>`<div class="ob">${obHead('store')}<h1>Connect one store</h1><p class="lead">It proves you're a real seller. Backroom can read it and never change it.</p>${mkRows()}<div class="grow"></div><button class="btn pri full" data-act="ob" data-v="name" ${conn()?'':'disabled'}>${conn()?'Continue':'Connect a store to continue'}</button></div>`,
name:()=>`<div class="ob">${obHead('name')}<h1>This is how sellers see you</h1><p class="lead">Other sellers see your category and a size range, never your real numbers.</p>${nameBody()}<p class="small mt">Prototype: the store read is a sample, so you continue as a seller with six years of history. Category and size can be changed under Edit profile.</p><div class="grow"></div><button class="btn pri full" data-act="ob" data-v="storefront">Continue</button></div>`,
storefront:()=>{if(S.d['sf-n']==null){S.d['sf-n']='Maple Kitchen Co';S.d['sf-c']='Austin, USA';S.d['sf-a']='Silicone kitchen tools in colours you actually want on the counter.';S.d['sf-w']='1'}return `<div class="ob">${obHead('storefront')}<h1>Your store's page</h1><p class="lead">Your brand, under its real name, in the Feed. Read from your connected store. You stay an alias in Threads.</p>${fld('sf-n','Store name','Maple Kitchen Co')}${fld('sf-c','City','Austin, USA')}${fld('sf-a','One line about it','What you sell and who it is for',true)}<div class="tg"><span><b>Open to wholesale</b><small>Other sellers can ask you for a sheet</small></span><button class="sw2 ${S.d['sf-w']?'on':''}" data-act="setd0" data-k="sf-w" role="switch" aria-checked="${!!S.d['sf-w']}" aria-label="Open to wholesale"></button></div><div class="grow"></div><button class="btn pri full" data-act="mkstore">Show my store in the Feed</button><button class="btn full bare" data-act="nostore">Not now</button></div>`},
topics:()=>{const t=new Set(S.topics||[]);return `<div class="ob">${obHead('topics')}<h1>What do you want help with?</h1><p class="lead">Your feed starts with these. You can change them later.</p><div class="tops">${TOPICS.map(x=>`<button class="top1 ${t.has(x[0])?'on':''}" data-act="topic" data-v="${esc(x[0])}" aria-pressed="${t.has(x[0])}">${ic(x[1])}<span>${esc(x[0])}</span>${t.has(x[0])?ic('check','s'):''}</button>`).join('')}</div><div class="grow"></div><button class="btn pri full" data-act="ob" data-v="rules" ${t.size?'':'disabled'}>${t.size?'Continue':'Pick at least one'}</button><button class="btn full bare" data-act="ob" data-v="rules">Skip for now</button></div>`},
rules:()=>`<div class="ob">${obHead('rules')}<h1>Three rules</h1><p class="lead">They keep out what ruins open seller groups.</p>${rulesList()}<div class="grow"></div><button class="btn pri full" data-act="ob" data-v="done">I agree</button></div>`,
done:()=>`<div class="ob">${obHead('done')}<div class="clear"><div class="ring">${ic('check')}</div><h1>You're verified</h1><p>Every seller you meet here is checked the same way.</p></div><div class="alrt"><span class="ic">${ic('bell')}</span><span><b>Alerts for ${esc(S.me.cat)}</b><small>A message only when something needs you. About two a month.</small></span></div><div class="grow"></div><button class="btn pri full" data-act="finish" data-v="1">Turn on alerts</button><button class="btn full bare" data-act="finish">Not now</button></div>`,
kind:()=>`<div class="ob">${obHead('kind')}<h1>What do you do for sellers?</h1><p class="lead">You only get requests that match.</p>${TYPES.map(t=>`<button class="opt ${S.ob.type===t[0]?'on':''}" data-act="obtype" data-v="${t[0]}"><span class="rd"></span><span><b>${t[1]}</b><small>${t[2]}</small></span></button>`).join('')}<div class="grow"></div><button class="btn pri full" data-act="ob" data-v="papers">Continue</button></div>`,
papers:()=>`<div class="ob">${obHead('papers')}<h1>Show you're a real business</h1><p class="lead">Two checks. Both are free.</p>
 <label class="f file"><span>Business registration</span><small>A certificate or tax document. Deleted after the check.</small><span class="btn ln full">${ic(S.ob.doc?'check':'doc','s')}${esc(S.ob.doc||'Attach a file')}</span><input type="file" id="ob-doc" accept=".pdf,.png,.jpg,.jpeg"></label>
 <label class="f"><span>What you make or do</span><input type="text" id="ob-makes" value="${esc(S.ob.makes||'')}" placeholder="Cotton towels, 300 to 600 GSM"></label><label class="f"><span>City and country</span><input type="text" id="ob-where" value="${esc(S.ob.where||'')}" placeholder="Surat, India"></label>
 <h3 class="fh">Live video walk-through</h3><p class="small">Ten minutes on a video call. Show the factory, warehouse or office. Times are in your own time zone.</p><div class="wrapr mb">${nextWeekdays(3).map(d=>{const s=d+', 10:00 your time';return `<button class="chip ${S.ob.slot===s?'on':''}" data-act="obslot" data-v="${s}">${s}</button>`}).join('')}</div>
 <div class="grow"></div><button class="btn pri full" data-act="ob" data-v="bdone" ${S.ob.doc&&S.ob.slot?'':'disabled'}>${S.ob.doc&&S.ob.slot?'Continue':'Attach a file and pick a time'}</button></div>`,
bdone:()=>`<div class="ob">${obHead('bdone')}<div class="clear"><div class="ring ink">${ic('clock')}</div><h1>We're checking your papers</h1><p>Your walk-through is ${esc(S.ob.slot||'booked')}. After that, two sellers with paid invoices make you proven.</p></div><p class="small">Prototype: you'll continue as a sample supplier, Lantern Bay Housewares.</p><div class="grow"></div><button class="btn pri full" data-act="finishb">See requests</button></div>`
};
/* ================= sheets ================= */
const SH={
create:()=>`<h2>Create</h2>${[['alert','Report an issue','See if other sellers have it too','data-go="trouble"'],['bubble','New thread','Ask, warn, share a guide, run a poll','data-act="ask"'],['image','Post to your store','A product, an offer, behind the scenes','data-go="feed-new"'],['quote','Get quotes','Factories, freight, prep, inspection, photos','data-go="request-new"'],['calendar','Create an event','Online or in person, in a community','data-act="evnew"'],['box','Post a deal','Leftover stock, container space','data-go="deal-new"']].map(x=>`<button class="mi" ${x[3]}><span class="ic">${ic(x[0])}</span><span><b>${x[1]}</b><small>${x[2]}</small></span></button>`).join('')}`,
editstore:()=>{const s=myShop();if(S.d['es-n']==null){S.d['es-n']=s.name;S.d['es-c']=s.city;S.d['es-a']=s.about;S.d['es-w']=s.whole?'1':''}return `<h2>${S.me.nostore?'Your store page':'Edit store page'}</h2><p class="muted">Shown in the Feed under your brand. Never linked to your alias.</p><form data-form="editstore">${fld('es-n','Store name','')}${fld('es-c','City','')}${fld('es-a','One line about it','',true)}<div class="tg"><span><b>Open to wholesale</b><small>Other sellers can ask for a sheet</small></span><button type="button" class="sw2 ${S.d['es-w']?'on':''}" data-act="setd0" data-k="es-w" role="switch" aria-checked="${!!S.d['es-w']}" aria-label="Open to wholesale"></button></div><button class="btn pri full mt">${S.me.nostore?'Show it in the Feed':'Save'}</button></form>`},
smore:({i})=>{const s=SHOP(i);return `<h2>${esc(s.name)}</h2><button class="mi" data-act="storemsg" data-id="${i}"><span class="ic">${ic('send')}</span><span><b>Message the store</b><small>As ${esc(myShop().name)}</small></span></button><button class="mi" data-act="gone" data-v="r" data-id=""><span class="ic">${ic('flag')}</span><span><b>Report this store</b><small>Fake products, abuse, or a store that is not theirs</small></span></button>`},
fmore:({i})=>{const f=FP(i),s=SHOP(f.shop);return s.mine?`<h2>Your post</h2><button class="btn full redb" data-act="fgone" data-id="${i}">Delete post</button><button class="btn full bare" data-act="closesheet">Keep it</button>`:`<h2>This post</h2><button class="mi" data-act="fgone" data-id="${i}"><span class="ic">${ic('eye')}</span><span><b>Not interested</b><small>Hide it from your feed</small></span></button><button class="mi" data-act="gone" data-v="r" data-id=""><span class="ic">${ic('flag')}</span><span><b>Report</b><small>Fake products, abuse or spam</small></span></button>`},
vmore:({i})=>`<h2>${esc(V(i).name)}</h2><button class="mi" data-act="sheet" data-v="vreport" data-i="${i}"><span class="ic">${ic('flag')}</span><span><b>Report a problem</b><small>Bad goods, no delivery, or a review that looks bought</small></span></button><button class="mi" data-act="reqbiz" data-id="${i}"><span class="ic">${ic('quote')}</span><span><b>Get a price</b></span></button>`,
vreport:({i})=>{const v=V(i),r=S.d['rp-r']||'';return `<h2>Report ${esc(v.name)}</h2><p class="muted">A person at Backroom reads it within a day. The business sees it and can answer. You are told what happened.</p><div class="wrapr mb">${['Goods did not match the sample','Paid, nothing arrived','Late with no notice','A review looks bought','Something else'].map(x=>`<button class="chip ${r===x?'on':''}" data-act="setd" data-k="rp-r" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div><label class="f"><span>What happened</span><textarea id="rp-t" data-d="rp-t" placeholder="Dates, quantities, what you asked for and what they said">${dv('rp-t')}</textarea></label><label class="f file"><span>Invoice or photos <em>optional</em></span><small>Checked, then deleted.</small><span class="btn ln full">${ic('doc','s')}${esc(TMP.proof||'Attach a file')}</span><input type="file" id="rp-f" accept=".pdf,.png,.jpg,.jpeg"></label><button class="btn pri full mt" data-act="vreportsend" data-id="${v.id}">Send the report</button>`},
reports:({i})=>{const v=V(i);return `<h2>Problems reported</h2><p class="muted">Every report is read by a person. The business can answer under it.</p>${(v.reports||[]).map(x=>`<div class="rep"><span class="tag r">${ic('flag','s')}${esc(x.reason)}</span><p>${esc(x.t)}</p><p class="small">${x.st==='checking'?'A person is checking it':'Checked'} · ${esc(nice(x.ago))} · from a ${esc(P(x.by).cat)} seller</p>${x.answer?`<div class="ans"><b>Answer from the business.</b> ${esc(x.answer)}</div>`:'<p class="small">No answer from the business yet.</p>'}</div>`).join('')}`},
umore:({i})=>`<h2>${esc(P(i).alias)}</h2>${S.blk[i]?`<button class="mi" data-act="unblock" data-id="${i}"><span class="ic">${ic('check')}</span><span><b>Unblock</b></span></button>`:`<button class="mi" data-act="block" data-id="${i}"><span class="ic">${ic('close')}</span><span><b>Block</b><small>Their posts, answers and messages disappear for you. They are not told.</small></span></button>`}<button class="mi" data-act="gone" data-v="r" data-id=""><span class="ic">${ic('flag')}</span><span><b>Report</b><small>Selling, abuse or naming a store</small></span></button>`,
confirm:p=>`<h2>${esc(p.t)}</h2><p class="muted">${esc(p.p)}</p><button class="btn full ${p.red?'redb':'pri'}" data-act="${esc(p.do)}" data-id="${esc(p.id||'')}" data-v="${esc(p.v||'')}">${esc(p.b)}</button><button class="btn full bare" data-act="closesheet">Not now</button>`,
copytext:({t})=>`<h2>Copy it yourself</h2><p class="muted">Your browser blocked copying. The text is selected below.</p><textarea class="tall" readonly id="cpt">${esc(t)}</textarea>`,
product:({i})=>{const pr=S.prod[S.biz.id]||[],x=i!=null&&i!==''?pr[+i]:null;if(x&&S.d['pd-n']==null){S.d['pd-n']=x[0];S.d['pd-p']=x[1];S.d['pd-m']=x[2]}return `<h2>${x?'Edit product':'Add a product'}</h2><form data-form="product" data-id="${i??''}"><label class="f"><span>Product</span><input type="text" id="pd-n" data-d="pd-n" value="${dv('pd-n')}" placeholder="Silicone baking mats"></label><div class="g2"><label class="f"><span>Price band a unit</span><input type="text" id="pd-p" data-d="pd-p" value="${dv('pd-p')}" placeholder="$1.20–1.60"></label><label class="f"><span>Smallest order</span><input type="text" id="pd-m" data-d="pd-m" value="${dv('pd-m')}" placeholder="1,000"></label></div><button class="btn pri full">${x?'Save':'Add'}</button>${x?`<button type="button" class="btn full bare" data-act="delprod" data-i="${i}">Remove this product</button>`:''}</form>`},
editbiz:()=>{const v=me_();if(S.d['eb-m']==null){S.d['eb-m']=v.makes;S.d['eb-w']=v.where}return `<h2>Edit your page</h2><form data-form="editbiz"><label class="f"><span>What you make or do</span><input type="text" id="eb-m" data-d="eb-m" value="${dv('eb-m')}"></label><label class="f"><span>Where</span><input type="text" id="eb-w" data-d="eb-w" value="${dv('eb-w')}"></label><button class="btn pri full">Save</button></form>`},
more:({i})=>{const p=S.posts.find(x=>x.id===i);return p.by==='me'?`<h2>Your post</h2><button class="btn full redb" data-act="gone" data-id="${i}">Delete post</button><button class="btn full bare" data-act="closesheet">Keep it</button>`:`<h2>This post</h2><button class="mi" data-act="sheet" data-v="send" data-i="${i}"><span class="ic">${ic('send')}</span><span><b>Send to a seller</b><small>Someone you already chat with</small></span></button><button class="mi" data-act="gone" data-id="${i}"><span class="ic">${ic('eye')}</span><span><b>Not interested</b><small>Hide it from your feed</small></span></button><button class="mi" data-act="block" data-id="${p.by}"><span class="ic">${ic('close')}</span><span><b>Block ${esc(P(p.by).alias)}</b><small>Their posts, answers and messages disappear for you</small></span></button><button class="mi" data-act="gone" data-id="${i}" data-v="r"><span class="ic">${ic('flag')}</span><span><b>Report</b><small>Selling, abuse or naming a store</small></span></button>`},
send:({i,k})=>`<h2>Send to</h2>${S.threads.filter(t=>!t.buyer&&!V(t.with)).map(t=>`<button class="mi" data-act="sendto" data-id="${t.id}" data-i="${i}" data-k="${k||''}">${t.with==='circle'?`<span class="av" style="background:#5b3fa8">${ic('people')}</span>`:av(t.with)}<span><b>${esc(t.with==='circle'?S.circle.name:P(t.with).alias)}</b></span></button>`).join('')}`,
consent:({m})=>{const k=MARKETS.find(x=>x[0]===m)||MARKETS[0];return `<h2>Connect ${esc(k[1])}</h2><p class="muted">You approve this on ${esc(k[1])}'s own page. Backroom never sees your password.</p>${READS}<button class="btn pri full" data-act="allow" data-id="${k[0]}">Allow Backroom to read my store</button><button class="btn full bare" data-act="closesheet">Not now</button>`},
bill:()=>`<h2>Add a bill</h2><form data-form="bill"><label class="f"><span>What is it?</span><input type="text" id="bl-n" data-d="bl-n" value="${dv('bl-n')}" placeholder="Supplier balance"></label><div class="g2"><label class="f"><span>Amount, $</span><input type="text" inputmode="decimal" id="bl-a" data-d="bl-a" value="${dv('bl-a')}"></label><label class="f"><span>Due in</span><select id="bl-w" data-d="bl-w">${[0,1,2,3].map(w=>`<option value="${w}" ${S.d['bl-w']==w?'selected':''}>${w?'Week of '+day(w*7).replace(/^\w+, /,''):'This week'}</option>`).join('')}</select></label></div><button class="btn pri full">Add bill</button></form>`,
answer:({i,k})=>`<h2>Answer this ${k==='rep'?'report':'review'}</h2><p class="muted">Every seller can read it under the ${k==='rep'?'report':'review'}.</p><form data-form="answer" data-id="${i}" data-k="${k||''}"><label class="vh" for="an-t">Your answer</label><textarea id="an-t" data-d="an-t">${dv('an-t')}</textarea><button class="btn pri full mt">Post answer</button></form>`,
del:()=>`<h2>Delete your account?</h2><p class="muted">Every store is disconnected and your questions, reviews and cases are erased.</p><button class="btn full redb" data-act="delete">Delete account</button><button class="btn full bare" data-act="closesheet">Keep my account</button>`,
results:()=>resultsHtml()
};
/* ================= screen map ================= */
const ob=(side,st)=>()=>{S.on=false;S.ob.side=side;S.ob.step=st;S.ob.sent=false};
const at=(tab,...st)=>()=>{S.on=true;S.mode='seller';if(!conn())S.me.stores.amz=S.me.stores.wm=true;S.tab=tab;S.nav=[{s:tab,p:{}}].concat(st.map(x=>({s:x[0],p:x[1]?{id:x[1]}:{}})))};
const bt=(tab,...st)=>()=>{S.on=true;S.mode='biz';S.tab=tab;S.nav=[{s:tab,p:{}}].concat(st.map(x=>({s:x[0],p:x[1]?{id:x[1]}:{}})))};
const mkCase=()=>{if(!S.case)S.case={mkt:'Amazon US',reason:REASONS[0],date:day(0),step:1}};
const MAPG=[
['Start',[['Welcome',ob('seller','welcome')],['Email and code',ob('seller','email')],['Connect a store',ob('seller','store')],['Your alias',ob('seller','name')],['Your store\'s page',ob('seller','storefront')],['What you need help with',ob('seller','topics')],['Three rules',ob('seller','rules')],['Verified and alerts',ob('seller','done')]]],
['Threads',[['Threads',()=>{at('threads')();S.new=false}],['Threads, first day',()=>{at('threads')();S.new=true;S.gs=false;S.posted=false;S.set.n.alerts=false;S.me.checked=false}],['Only issues',()=>{at('threads')();S.ui.ft='Issues'}],['An issue',at('threads',['alert','a1'])],['A question',at('threads',['post','p2'])],['A guide',at('threads',['post','g1'])],['A news item',at('threads',['post','nw1'])],['A poll',at('threads',['post','p11'])],['Report an issue',at('threads',['trouble'])],['It\'s not just you',at('threads',['check','a1'])],['New thread',at('threads',['post-new'])],['Activity',at('threads',['activity'])]]],
['Feed',[['Feed',at('feed')],['A store',()=>{S.ui.st='Posts';at('feed',['store','s1'])()}],['A store\'s products',()=>{S.ui.st='Products';at('feed',['store','s1'])()}],['Your store',()=>{S.ui.st='Posts';at('feed',['store','sme'])()}],['Comments',at('feed',['fpost','f3'])],['Post to your store',at('feed',['feed-new'])],['Edit store page',()=>{at('feed',['store','sme'])();S.sheet={k:'editstore',p:{}}}]]],
['Search',[['Search',at('threads',['search'])],['Stores by category',()=>{S.ui.ss='Stores';S.ui.sc='Home & Kitchen';at('threads',['search'])()}],['A seller\'s profile',at('threads',['seller','u2'])]]],
['Services',[['Services',at('services')],['One kind',at('services',['list','Freight'])],['A provider',()=>{S.ui.bt='Products';at('services',['business','v3'])()}],['Provider checks',()=>{S.ui.bt='Checks';at('services',['business','v1'])()}],['Report a provider',()=>{S.ui.bt='Products';at('services',['business','v2'])();S.sheet={k:'vreport',p:{i:'v2'}}}],['Write a review',at('services',['business','v1'],['review-new','v1'])],['Get quotes',()=>{S.d['rq-type']='Freight';at('services',['request-new'])()}],['Compare quotes',at('services',['request','q1'])],['A freight quote',at('services',['request','q5'])],['Deals',at('services',['deals'])],['One deal',at('services',['deals'],['deal','d1'])]]],
['Messages',[['Chats',()=>{S.ui.ib='Chats';at('inbox')()}],['A chat',at('inbox',['chat','t1'])],['A chat with a store',at('inbox',['chat','t5'])],['Communities',()=>{S.ui.ib='Communities';at('inbox')()}],['A community',()=>{S.ui.ct='Posts';at('inbox',['community','c2'])()}],['Its events',()=>{S.ui.ct='Events';at('inbox',['community','c1'])()}],['An event',at('inbox',['event','e1'])],['All events',at('inbox',['events'])],['New event',at('inbox',['community','c2'],['event-new','c2'])]]],
['You',[['Profile',at('threads',['you'])],['Edit profile',at('threads',['you'],['appear'])],['Your stores',at('threads',['you'],['stores'])],['Account help',at('threads',['you'],['account'])],['Your case',()=>{mkCase();at('threads',['you'],['case'])()}],['Your plan',()=>{mkCase();at('threads',['you'],['case'],['plan'])()}],['Reach a person',at('threads',['you'],['routes'])],['How you compare',at('threads',['you'],['compare'])],['Payouts and bills',at('threads',['you'],['money'])],['Claims',at('threads',['you'],['claims'])],['Write a claim',at('threads',['you'],['claims'],['claim','c1'])],['New rules',at('threads',['you'],['rules'])],['Your Circle',at('threads',['you'],['circle'])],['Circle call',at('threads',['you'],['circle'],['call'])],['Settings',at('threads',['you'],['settings'])],['How it stays clean',at('threads',['you'],['settings'],['clean'])],['How it makes money',at('threads',['you'],['settings'],['pay'])],['Blocked sellers',at('threads',['you'],['settings'],['blocked'])]]],
['Provider side',[['What do you do?',ob('biz','kind')],['Business checks',ob('biz','papers')],['Requests',bt('b-requests')],['Send a quote',bt('b-requests',['b-request','q2'])],['Quotes',bt('b-quotes')],['Reviews and reports',bt('b-reviews')],['Your page',()=>{S.ui.bt='Products';bt('b-you')()}]]]
];
let mapOn='';
/* ================= render ================= */
const NOBAR=new Set(['alert','post','check','post-new','trouble','account','plan','claim','review-new','request-new','deal-new','checkin','chat','call','list','business','deals','deal','alerts','b-request','blocked','appear','fpost','feed-new','event-new','events','search','event']);
const TS=[['threads','Threads','thread'],['feed','Feed','grid'],['+'],['services','Services','box'],['inbox','Messages','chat']];
const TB=[['b-requests','Requests','quote'],['b-quotes','Quotes','send'],['b-reviews','Reviews','star'],['b-you','Your page','case']];
const view=$('#view'),phone=$('#phone');
const sig=el=>{if(!el||el===document.body)return null;if(el.id)return '#'+CSS.escape(el.id);const d=el.dataset||{};const k=Object.keys(d);return k.length?el.tagName.toLowerCase()+k.map(x=>`[data-${x.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}="${CSS.escape(d[x])}"]`).join(''):null};
let sheetWas=null;
function render(){
 const f0=sig(document.activeElement);
 let html,bar=false,key,c=null;
 if(!S.on){html=(OB[S.ob.step]||OB.welcome)();key='ob:'+S.ob.step+S.ob.sent}
 else{c=cur();html=(SC[c.s]||SC.home)(c.p||{});bar=!NOBAR.has(c.s);key=S.mode+c.s+JSON.stringify(c.p||{})}
 const same=key===TMP.key,top=view.scrollTop;
 view.innerHTML=html;
 phone.classList.toggle('dk',!!c&&c.s==='call');phone.classList.toggle('br',!S.on&&S.ob.step==='welcome');phone.classList.toggle('bizm',S.on&&isBiz());
 const tb=$('#tabs');tb.hidden=!bar;tb.className='tabs'+(isBiz()?' four':'');
 tb.innerHTML=bar?(isBiz()?TB:TS).map(t=>t[0]==='+'?`<button data-act="create" aria-label="Create"><span class="plus">${ic('plus')}</span></button>`:`<button class="${S.tab===t[0]?'on':''}" data-tab="${t[0]}" ${S.tab===t[0]?'aria-current="page"':''}>${ic(t[2])}${t[0]==='inbox'&&unm()?`<span class="tbd">${unm()}</span>`:''}${t[1]}</button>`).join(''):'';
 const sk=S.sheet?S.sheet.k:null;
 $('#sheet').innerHTML=S.sheet?`<div class="scrim" data-act="closesheet"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${sk==='create'?'Create':'Details'}"><button class="x sx" data-act="closesheet" aria-label="Close">${ic('close','s')}</button>${SH[sk](S.sheet.p||{})}</div>`:'';
 view.scrollTop=same?top:0;TMP.key=key;
 if(c&&c.s==='chat')view.scrollTop=view.scrollHeight;
 if(sk&&sk!==sheetWas){const e=$('#sheet textarea, #sheet input')||$('#sheet .btn');e?.focus({preventScroll:true})}
 else if(f0&&same)document.querySelector(f0)?.focus({preventScroll:true});
 sheetWas=sk;
 drawSide();drawTest();save();
 if(sk==='copytext')$('#cpt')?.select();
}
function drawSide(){
 $('#map').innerHTML=MAPG.map(g=>`<h4>${esc(g[0])}</h4>${g[1].map((x,i)=>`<button class="${mapOn===g[0]+i?'on':''}" data-act="jump" data-g="${esc(g[0])}" data-i="${i}">${esc(x[0])}</button>`).join('')}`).join('');
 $('#side').innerHTML=[['Seller',S.on&&!isBiz(),'toseller'],['Provider',S.on&&isBiz(),'tobiz']].map(x=>`<button class="${x[1]?'on':''}" data-act="${x[2]}" aria-pressed="${x[1]}">${x[0]}</button>`).join('');
}
const go=(s,p)=>{S.sheet=null;S.nav.push({s,p:p||{}});render();check()};
const back=()=>{S.sheet=null;if(S.nav.length>1)S.nav.pop();render()};
const tab=t=>{S.sheet=null;S.ui.pt='Posts';S.ui.q='';S.ui.ft='All';S.ui.fk='All';S.ui.st='Posts';S.ui.ct='Posts';S.ui.ss='All';S.ui.sc='';S.tab=t;S.nav=[{s:t,p:{}}];render()};
let tt=0,undoFn=null;const toast=(t,undo)=>{const e=$('#toast');undoFn=undo||null;e.innerHTML=esc(t)+(undo?' <button class="undo" data-act="undo">Undo</button>':'');e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>{e.classList.remove('show');undoFn=null},undo?5000:2800)};
const copy=(t,ok)=>{const no=()=>{S.sheet={k:'copytext',p:{t}};render()};try{navigator.clipboard.writeText(t).then(()=>toast(ok),no)}catch(e){no()}};
const clr=(...k)=>k.forEach(x=>delete S.d[x]);
/* ================= the 3-task test ================= */
const TASKS=[
 {q:'Your sales look low today. Is it just you?',goal:'10 seconds',pass:r=>r.ok&&r.sec<=10,yes:1},
 {q:'Your listing has disappeared. Tell Backroom.',goal:'3 taps',pass:r=>r.ok&&r.taps<=3,ok:c=>['check','case'].includes(c.s)},
 {q:'Find a supplier that other sellers have proven.',goal:'2 taps',pass:r=>r.ok&&r.taps<=2,ok:c=>c.s==='business'&&V(c.p.id)&&V(c.p.id).type==='Supplier'&&level(V(c.p.id))===3}
];
const KT2='backroom-tests';let X=null,RUNS=[];try{RUNS=JSON.parse(localStorage.getItem(KT2)||'[]')}catch(e){}
if(!Array.isArray(RUNS))RUNS=[];
function testGo(i){X.i=i;X.taps=0;X.t0=Date.now();S.sheet=null;S.on=true;S.mode='seller';S.ui.bt='Products';if(!conn())S.me.stores.amz=true;S.ui.q='';S.tab='threads';S.nav=[{s:'threads',p:{}}];render()}
function testEnd(ok){const t=TASKS[X.i];X.res.push({ok,sec:Math.round((Date.now()-X.t0)/1000),taps:X.taps});
 if(X.i<TASKS.length-1){testGo(X.i+1);toast(ok?'Done. Next task.':'Skipped. Next task.');return}
 RUNS.push(X.res);X=null;try{localStorage.setItem(KT2,JSON.stringify(RUNS))}catch(e){}S.sheet={k:'results',p:{}};render()}
function check(){if(!X||!S.on)return;const t=TASKS[X.i];if(t.ok&&t.ok(cur()))setTimeout(()=>X&&TASKS[X.i]===t&&testEnd(true),900)}
function drawTest(){const b=$('#testbar');b.hidden=!X;if(!X)return;const t=TASKS[X.i];
 b.innerHTML=`<div class="spread"><small>Task ${X.i+1} of 3</small><small id="tstat"></small></div><b>${esc(t.q)}</b><div class="row">${t.yes?'<button data-act="tans" data-v="0">Just me</button><button data-act="tans" data-v="1">Not just me</button>':'<button data-act="tskip">Skip this task</button>'}<button data-act="tquit">End test</button></div>`;tick1()}
const tick1=()=>{const e=$('#tstat');if(X&&e)e.textContent=`${Math.floor((Date.now()-X.t0)/1000)} s · ${plural(X.taps,'tap')}`};
function resultsHtml(){return `<h2>Test results</h2>${RUNS.length?`<table class="res"><thead><tr><th>Seller</th><th>Is it just me?<small>${TASKS[0].goal}</small></th><th>Report it<small>${TASKS[1].goal}</small></th><th>Find supplier<small>${TASKS[2].goal}</small></th></tr></thead><tbody>${RUNS.map((r,i)=>`<tr><td>${i+1}</td>${r.map((x,j)=>`<td class="${TASKS[j].pass(x)?'p':'f'}">${!x.ok?'Missed':j?plural(+x.taps,'tap'):(+x.sec)+' s'}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="small">Teal met the goal. Kept in this browser only, so copy them if you need them.</p><button class="btn pri full" data-act="teststart">Test the next seller</button><div class="row mt"><button class="btn ln fl" data-act="rescopy">Copy results</button><button class="btn ln fl" data-act="resclear">Clear</button></div>`:`<p class="muted">Hand your phone to a seller. The app gives them three tasks and measures how long each takes.</p><button class="btn pri full" data-act="teststart">Start the test</button>`}`}
/* ================= actions ================= */
const A={
side:el=>{S.ob.side=el.dataset.v;S.ob.step='email';S.ob.sent=false;render()},
ob:el=>{S.ob.step=el.dataset.v;render()},
obback:()=>{if(S.ob.step==='email'&&S.ob.sent){S.ob.sent=false;render();return}const L=STP[S.ob.side],i=L.indexOf(S.ob.step);S.ob.step=i>0?L[i-1]:'welcome';render()},
obtype:el=>{S.ob.type=el.dataset.v;render()},
obslot:el=>{S.ob.slot=el.dataset.v;render()},
connect:el=>{S.sheet={k:'consent',p:{m:el.dataset.id}};render()},
allow:el=>{const m=el.dataset.id;S.sheet=null;TMP.connecting=m;render();setTimeout(()=>{S.me.stores[m]=true;TMP.connecting=null;render();toast('Connected. Backroom can read it, never change it.')},1000)},
disconnect:el=>{if(conn()<=1){toast('Keep one store connected to stay verified.');return}S.me.stores[el.dataset.id]=false;render();toast('Disconnected. What Backroom read from it is deleted.')},
finish:el=>{S.on=true;S.mode='seller';S.new=true;S.gs=false;if(el.dataset.v)S.set.n.alerts=true;tab('threads')},
topic:el=>{const t=el.dataset.v,L=S.topics||[];S.topics=L.includes(t)?L.filter(x=>x!==t):L.concat(t);render()},
gshide:()=>{S.gs=true;render()},
vote:el=>{const p=S.posts.find(x=>x.id===el.dataset.id);p.poll.my=+el.dataset.i;render()},
fixedit:el=>{const p=S.posts.find(x=>x.id===el.dataset.id);p.fixed=+el.dataset.i;render();toast('Marked. The answer is pinned and the question shows as solved.')},
doc:el=>{const c=S.case;c.docs=c.docs||{};c.docs[el.dataset.i]=!c.docs[el.dataset.i];render()},
vreportsend:el=>{const r=S.d['rp-r'],t=(S.d['rp-t']||'').trim();if(!r){toast('Pick what went wrong.');return}if(t.length<20){toast('Say what happened in a sentence or two.');return}const v=V(el.dataset.id);v.reports=v.reports||[];v.reports.unshift({by:'me',reason:r,t,ago:'now',st:'checking',answer:''});clr('rp-r','rp-t');TMP.proof=null;S.sheet=null;render();toast('Reported. A person reads it within a day and tells you what happened. The business can answer it.')},
sure:el=>{S.sheet={k:'confirm',p:{t:el.dataset.t,p:el.dataset.p,b:el.dataset.b,do:el.dataset.do,id:el.dataset.id,v:el.dataset.v,red:el.dataset.red}};render()},
undo:()=>{const f=undoFn;undoFn=null;$('#toast').classList.remove('show');if(f){f();render()}},
uncount:el=>{A1(el.dataset.id).me=false;back();toast('Taken back. You are not counted.')},
block:el=>{const id=el.dataset.id;S.blk[id]=true;S.sheet=null;if(cur().s==='post'){const p=S.posts.find(x=>x.id===cur().p.id);if(p&&p.by===id)S.nav.pop()}render();toast(`Blocked ${P(id).alias}.`,()=>{delete S.blk[id]})},
unblock:el=>{delete S.blk[el.dataset.id];S.sheet=null;render();toast('Unblocked.')},
showbiz:()=>{S.me.showbiz=!S.me.showbiz;render()},
editq:el=>{const r=Q(el.dataset.id),q=myQuote(r);if(!q)return;S.d['bq-p']=String(q.price);S.d['bq-p2']=q.price2?String(q.price2):'';S.d['bq-d']=String(q.days);S.d['bq-m']=q.moq||'';S.d['bq-i']=q.inco||'FOB';S.d['bq-s']=q.sample?String(q.sample):'';S.d['bq-v']=String(q.valid||14);S.d['bq-n']=q.note||'';TMP.cert=q.cert||'';r.quotes=r.quotes.filter(x=>x!==q);S.biz.used--;render()},
withdraw:el=>{const r=Q(el.dataset.id),q=myQuote(r);S.sheet=null;if(q){r.quotes=r.quotes.filter(x=>x!==q);S.biz.used--}render();toast('Withdrawn. The seller no longer sees it.')},
delprod:el=>{const pr=S.prod[S.biz.id],x=pr.splice(+el.dataset.i,1)[0];S.sheet=null;clr('pd-n','pd-p','pd-m');render();toast('Removed.',()=>{pr.splice(+el.dataset.i,0,x)})},
finishb:()=>{bt('b-requests')();render()},
tobiz:()=>{S.sheet=null;S.ui.bt='Products';bt('b-requests')();mapOn='';render();toast('You\'re now Lantern Bay Housewares, a sample provider.')},
toseller:()=>{S.sheet=null;at('threads')();mapOn='';render()},
closesheet:()=>{S.sheet=null;render()},
sheet:el=>{S.sheet={k:el.dataset.v,p:{i:el.dataset.i,k:el.dataset.k}};render()},
bill:()=>{S.sheet={k:'bill',p:{}};render()},
toast:el=>toast(el.dataset.v),
ui:el=>{S.ui[el.dataset.k]=el.dataset.v;render()},
setd:el=>{S.d[el.dataset.k]=el.dataset.v;if(el.dataset.k==='fp-a')TMP.img='';render()},
setd0:el=>{const k=el.dataset.k;S.d[k]=S.d[k]?'':'1';render()},
/* feed */
create:()=>{S.sheet={k:'create',p:{}};render()},
ask:el=>{if(el.dataset.v)S.d['np-t']=el.dataset.v;go('post-new')},
follow:el=>{const id=el.dataset.id;S.fol[id]=!S.fol[id];render();if(V(id))toast(S.fol[id]?'Saved. Find it under Services.':'Removed from saved.');else if(SHOP(id))toast(S.fol[id]?'Following '+SHOP(id).name+'.':'Unfollowed.')},
cmlike:el=>{const r=S.posts.find(x=>x.id===el.dataset.id).rep[+el.dataset.i];r.hm=!r.hm;render()},
focusc:()=>$('#rp')?.focus(),
gone:el=>{const id=el.dataset.id,p=S.posts.find(x=>x.id===id);S.sheet=null;if(!p){render();toast('Reported. A person reads it within a day.');return}if(p.by==='me')S.posts=S.posts.filter(x=>x!==p);else S.gone[id]=true;if(cur().s==='post')S.nav.pop();render();toast(p.by==='me'?'Deleted.':el.dataset.v?'Reported. You won\'t see it again.':'Hidden.',p.by==='me'?()=>{S.posts.unshift(p)}:()=>{delete S.gone[id]})},
sendto:el=>{const th=S.threads.find(t=>t.id===el.dataset.id);th.msgs.push({f:'me',t:'Look at this post',pid:el.dataset.k==='f'?'':el.dataset.i,fid:el.dataset.k==='f'?el.dataset.i:''});th.ago='now';S.sheet=null;render();toast('Sent.')},
npc:()=>{S.d['np-c']=S.d['np-c']?'':'1';render()},
sharepost:()=>{const k=S.d['np-k']||'Question',cir=!!S.d['np-c'],m=S.d['np-m']||mk1();let t=(S.d['np-t']||'').trim(),wk=null,poll=null,since,steps;
 if(k==='Guide'){steps=(S.d['np-st']||'').split('\n').map(x=>x.replace(/^\s*\d+[.)]\s*/,'').trim()).filter(Boolean);if(!t||steps.length<2){toast('Give the guide a title and at least two steps, one per line.');return}}
 if(k==='Worked'){wk=['wk1','wk2','wk3'].map(x=>(S.d[x]||'').trim());if(!wk[0]||!wk[1]){toast('Say what the problem was and what you did.');return}t=wk.filter(Boolean).join('. ')}
 else if(!t){toast('Write a few words first.');return}
 if(k==='Poll'){const o=[0,1,2,3].map(i=>(S.d['po'+i]||'').trim()).filter(Boolean);if(o.length<2){toast('A poll needs at least two options.');return}poll={opts:o.map(x=>[x,0]),my:null}}
 if(k==='Warning')since=(S.d['np-s']||'Today').toLowerCase();
 const id='p'+Date.now();S.posts.unshift({id,by:'me',topic:k,tag:'',cat:'',lb:'',mkt:m,since,wk,steps,aud:cir?'Circle':undefined,ago:'now',t,poll,img:TMP.img||'',h:0,rep:[]});S.posted=true;
 clr('np-t','np-k','np-c','np-m','np-s','np-st','wk1','wk2','wk3','po0','po1','po2','po3');TMP.img='';tab('threads');const e=$('#tp-'+id);if(e)view.scrollTop=e.offsetTop-60;toast(cir?'Shared with your Circle.':'Shared with sellers. It is at the top of your feed.')},
report:el=>{const kind=el.dataset.v,mk=S.d['tr-m']||mk1(),a=S.alerts.find(x=>x.kind===kind&&x.mkt===mk);if(a)a.me=true;else S.watch.unshift({id:Date.now(),kind,mkt:mk,text:`${(TR.find(t=>t[0]===kind)||['',kind])[1]} on ${mk}. Is anyone else seeing this?`});clr('tr-m');go('check',a?{id:a.id}:{})},
metoo:el=>{const a=A1(el.dataset.id);a.me=!a.me;render();const e=document.querySelector(`#is-${a.id} .cnt0`);if(e)e.classList.add('pop')},
worked:el=>{const t=A1(el.dataset.id).tips[+el.dataset.i];t.wm=!t.wm;render()},
routew:el=>{const t=S.routes[+el.dataset.i];t.wm=!t.wm;render()},
helpful:el=>{const p=S.posts.find(x=>x.id===el.dataset.id);p.hm=!p.hm;render()},
save:el=>{const p=S.posts.find(x=>x.id===el.dataset.id);p.sv=!p.sv;render();toast(p.sv?'Saved. Find it on your profile.':'Removed.')},
/* account help */
opencase:()=>{S.case={mkt:S.d['cn-m']||'Amazon US',reason:S.d['cn-r'],date:day(0),step:1};clr('cn-r','cn-m','p1','p2','p3');S.nav.pop();go('case')},
casenext:()=>{S.sheet=null;S.case.step++;render();toast(S.case.step>=4?'Good to have you back.':'Marked as sent. Your matched sellers are told.')},
closecase:()=>{const c=S.case;S.sheet=null;S.case=null;S.nav=S.nav.slice(0,1);render();toast('Case closed.',()=>{S.case=c})},
copyplan:()=>copy(['What caused it','What I have fixed','How it will not happen again'].map((h,i)=>h+'\n'+(S.d['p'+(i+1)]||'')).join('\n\n'),'Plan copied.'),
saveplan:()=>{if(!['p1','p2','p3'].some(k=>(S.d[k]||'').trim())){toast('Write at least one part first.');return}if(S.case){S.case.plan={p1:S.d.p1||'',p2:S.d.p2||'',p3:S.d.p3||''};S.case.step=Math.max(2,S.case.step)}S.nav.pop();if(cur().s!=='case')S.nav.push({s:'case',p:{}});render();toast('Saved. It stays on your case. Next, send the appeal.')},
sharewin:()=>{const r=S.case.reason.toLowerCase();S.d['wk1']=(/^[aeiou]/.test(r)?'An ':'A ')+r;S.d['wk2']=S.case.plan?S.case.plan.p2:'';S.d['wk3']='Account back';S.d['np-k']='Worked';go('post-new')},
reqmsg:el=>{const id=el.dataset.id;if(S.sentReq[id])return;S.sentReq[id]=true;render();toast('Request sent. They decide if you can chat.')},
/* find and quotes */
reqtype:el=>{S.d['rq-type']=el.dataset.v;clr('rq-to');go('request-new')},
reqbiz:el=>{const v=V(el.dataset.id);S.d['rq-type']=v.type;S.d['rq-to']=v.id;go('request-new')},
pick:el=>{const r=Q(el.dataset.id),b=el.dataset.v;S.sheet=null;r.pick=b;let th=S.threads.find(t=>t.with===b&&!t.buyer);if(!th){th={id:'t'+Date.now(),with:b,un:false,ago:'now',msgs:[]};S.threads.unshift(th)}th.msgs.push({f:'me',t:`I picked your quote for ${r.what.toLowerCase()}. What do you need from me to start?`});render();toast(V(b).name+(S.me.showbiz&&S.me.bizname?' can now see your alias and business name.':' can now see your alias.'))},
openthread:el=>{const th=S.threads.find(t=>t.with===el.dataset.id&&!t.buyer);if(th)go('chat',{id:th.id})},
review:el=>{const r=+(S.d['rv-r']||0),t=(S.d['rv-t']||'').trim();if(!r){toast('Pick a rating.');return}if(!t){toast('Say what happened.');return}if(!TMP.proof){toast('Attach an invoice or order. Every review needs proof.');return}V(el.dataset.id).reviews.unshift({r,t,pending:true,by:'me',ago:'now'});clr('rv-r','rv-t');TMP.proof=null;S.ui.bt='Reviews';back();toast('Thanks. It counts once the invoice is checked.')},
dealmsg:el=>{const d=S.deals.find(x=>x.id===el.dataset.id);if(!d.me)d.me=true;let th=S.threads.find(t=>t.with===d.by&&t.deal===d.id);if(!th){th={id:'t'+Date.now(),with:d.by,deal:d.id,un:false,ago:'now',msgs:[{f:'me',t:'Hi, I\'m interested in: '+d.title}]};S.threads.unshift(th)}go('chat',{id:th.id})},
/* claims */
copyclaim:el=>copy(S.d['cl-'+el.dataset.id]||'','Claim copied. Paste it into the marketplace.'),
sentclaim:el=>{S.sheet=null;S.claims.find(c=>c.id===el.dataset.id).st='sent';back();toast('Marked as sent. It stays under Claims until the answer comes.')},
rsvp:()=>{S.rsvp=!S.rsvp;render()},
mute:()=>{S.call.mute=!S.call.mute;render()},skip:()=>{S.call.i++;S.call.left=300;render()},
/* inbox */
accept:el=>{const r=S.asks.find(x=>x.id===el.dataset.id);S.asks=S.asks.filter(x=>x!==r);const th={id:'t'+Date.now(),with:r.from,un:false,ago:'now',msgs:[{f:'them',t:'Thanks for saying yes. Got a minute this week?'}]};S.threads.unshift(th);go('chat',{id:th.id})},
decline:el=>{S.asks=S.asks.filter(x=>x.id!==el.dataset.id);render();toast('Declined. They aren\'t told why.')},
note:el=>{const n=S.notes.find(x=>x.id===el.dataset.id);n.nw=false;go(n.go[0],n.go[1]?{id:n.go[1]}:{})},
/* settings */
nset:el=>{const k=el.dataset.k;S.set.n[k]=!S.set.n[k];render()},
shuffle:()=>{let a;do{a=ADJ[Math.floor(Math.random()*ADJ.length)]+' '+NOUN[Math.floor(Math.random()*NOUN.length)]+' '+(10+Math.floor(Math.random()*89))}while(a===S.me.alias);S.me.alias=a;render()},
hidename:()=>{S.me.hide=!S.me.hide;render()},
signout:()=>{S.on=false;S.ob.step='welcome';render()},
delete:()=>{S=seed();render();toast('Account deleted.')},
reset:()=>{S=seed();mapOn='';render()},
jump:el=>{const g=MAPG.find(x=>x[0]===el.dataset.g);S.sheet=null;g[1][+el.dataset.i][1]();mapOn=g[0]+el.dataset.i;render()},
/* business */
skipreq:el=>{const id=el.dataset.id;S.biz.skip[id]=true;back();toast('Hidden. The seller isn\'t told.',()=>{delete S.biz.skip[id]})},
/* version 6 */
like:el=>{const id=el.dataset.id;S.lk[id]=!S.lk[id];render()},
fsave:el=>{const f=FP(el.dataset.id);f.sv=!f.sv;render();toast(f.sv?'Saved.':'Removed.')},
fgone:el=>{const id=el.dataset.id,f=FP(id),mine=SHOP(f.shop).mine;S.sheet=null;if(mine)S.fposts=S.fposts.filter(x=>x!==f);else S.gone[id]=true;if(cur().s==='fpost')S.nav.pop();render();toast(mine?'Deleted.':'Hidden.',mine?()=>{S.fposts.unshift(f)}:()=>{delete S.gone[id]})},
fpost:()=>{const t=(S.d['fp-t']||'').trim();if(!t){toast('Write a caption first.');return}const s=myShop(),id='f'+Date.now();S.fposts.unshift({id,shop:s.id,kind:S.d['fp-k']||'launch',art:S.d['fp-a']||'bottlec',img:TMP.img||'',t,lk:0,cm:[],ago:'now'});clr('fp-t','fp-k','fp-a');TMP.img='';tab('feed');toast('Posted to '+s.name+'. It is at the top of the Feed.')},
join:el=>{const c=COM(el.dataset.id);c.joined=!c.joined;c.n+=c.joined?1:-1;render();toast(c.joined?'Joined. Its threads show in Threads too.':'Left '+c.name+'.')},
going:el=>{const e=EV(el.dataset.id);e.me=!e.me;render();toast(e.me?'You\'re going. Find it under Messages, Communities.':'Taken off the list.')},
storemsg:el=>{const id=el.dataset.id;let th=S.threads.find(t=>t.with===id&&!t.buyer);if(!th){th={id:'t'+Date.now(),with:id,shop:true,un:false,ago:'now',msgs:[]};if(el.dataset.v)th.msgs.push({f:'me',t:'Hi, could you send the wholesale sheet?'});S.threads.unshift(th)}S.sheet=null;go('chat',{id:th.id})},
mkstore:()=>{const s=myShop();s.name=(S.d['sf-n']||'').trim()||s.name;s.city=(S.d['sf-c']||'').trim()||s.city;s.about=(S.d['sf-a']||'').trim()||s.about;s.whole=!!S.d['sf-w'];s.mk=MARKETS.filter(m=>S.me.stores[m[0]]).map(m=>m[0]);S.me.nostore=false;clr('sf-n','sf-c','sf-a','sf-w');S.ob.step='topics';render()},
nostore:()=>{S.me.nostore=true;clr('sf-n','sf-c','sf-a','sf-w');S.ob.step='topics';render()},
evnew:()=>{const c=joined()[0];S.sheet=null;if(!c){toast('Join a community first. Messages, then Communities.');return}go('event-new',{id:c.id})},
/* test */
teststart:()=>{X={i:0,res:[],taps:0,t0:Date.now()};testGo(0)},
tans:el=>testEnd(el.dataset.v==='1'),tskip:()=>testEnd(false),tquit:()=>{X=null;render()},
results:()=>{S.sheet={k:'results',p:{}};render()},
rescopy:()=>copy('Seller\tIs it just me? (s)\tReport it (taps)\tFind supplier (taps)\n'+RUNS.map((r,i)=>[i+1,...r.map((x,j)=>x.ok?(j?x.taps:x.sec):'missed')].join('\t')).join('\n'),'Results copied.'),
resclear:()=>{RUNS=[];try{localStorage.removeItem(KT2)}catch(e){}render()}
};
/* ================= events ================= */
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-act],[data-go],[data-tab],[data-back],[data-replace]');if(!t)return;
 if(X&&phone.contains(t)&&!t.closest('#testbar')){X.taps++;tick1()}
 if(t.hasAttribute('data-back')){back();return}
 if(t.dataset.tab){tab(t.dataset.tab);return}
 if(t.dataset.replace){S.nav.pop();go(t.dataset.replace,t.dataset.id?{id:t.dataset.id}:{});return}
 if(t.dataset.go){if(t.dataset.go==='business')S.ui.bt='Products';go(t.dataset.go,t.dataset.id?{id:t.dataset.id}:{});return}
 const f=A[t.dataset.act];if(f){e.preventDefault();f(t)}
});
document.addEventListener('input',e=>{const el=e.target;
 if(el.dataset.d){S.d[el.dataset.d]=el.value;save();if(el.id==='np-t'){const b=$('#alr');if(b)b.innerHTML=alrBox(el.value)}return}
 if(el.id==='ob-email'){S.ob.email=el.value;save()}
 if(el.id==='ob-code'){el.value=el.value.replace(/\D/g,'').slice(0,6);S.ob.code=el.value}
 if(el.id==='me-name'){S.me.name=el.value;save()}
 if(el.id==='me-biz'){S.me.bizname=el.value;save()}
 if(el.id==='ob-makes'){S.ob.makes=el.value;save()}
 if(el.id==='ob-where'){S.ob.where=el.value;save()}
 if(el.id==='q'){S.ui.q=el.value;$('#res').innerHTML=findRes();save()}
});
document.addEventListener('change',e=>{const el=e.target;
 if(el.id==='rv-f'&&el.files[0]){TMP.proof=el.files[0].name;render()}
 if(el.id==='np-f'&&el.files[0]){const im=new Image(),u=URL.createObjectURL(el.files[0]);im.onload=()=>{const c=document.createElement('canvas'),k=Math.min(1,900/im.width);c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);TMP.img=c.toDataURL('image/jpeg',.8);URL.revokeObjectURL(u);render()};im.onerror=()=>toast('That file isn\'t a picture. Try a JPG or PNG.');im.src=u}
 if(el.id==='rp-f'&&el.files[0]){TMP.proof=el.files[0].name;render()}
 if(el.id==='bq-c'&&el.files[0]){TMP.cert=el.files[0].name;render()}
 if(el.id==='me-cat'){S.me.cat=el.value;render()}
 if(el.id==='me-band'){S.me.band=el.value;render()}
 if(el.id==='ob-doc'&&el.files[0]){S.ob.doc=el.files[0].name;render()}
});
const num=s=>parseFloat(String(s||'').replace(/[$,\s]/g,''));
const F={
email:()=>{const v=S.ob.email.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){toast('Enter an email like you@yourbrand.com.');return}S.ob.sent=true;render();$('#ob-code')?.focus()},
code:()=>{if(!/^\d{6}$/.test(S.ob.code)){toast('Enter all 6 digits.');return}S.ob.code='';S.ob.sent=false;S.ob.step=STP[S.ob.side][1];render()},
tip:id=>{const t=(S.d['tip-'+id]||'').trim();if(!t)return;A1(id).tips.push({by:'me',t,w:0});clr('tip-'+id);render();toast('Shared. You\'ll hear when it works for someone.')},
reply:id=>{const t=(S.d['re-'+id]||'').trim();if(!t)return;S.posts.find(p=>p.id===id).rep.push({by:'me',t,ago:'now',hc:0});clr('re-'+id);render()},
checkin:()=>{const w=(S.d['ck-w']||'').trim(),a=(S.d['ck-a']||'').trim();if(!w||!a){toast('Fill in both lines.');return}S.circle.checkins.unshift({by:'me',win:w,ask:a});clr('ck-w','ck-a');back();toast('Shared with your Circle.')},
bill:()=>{const n=(S.d['bl-n']||'').trim(),a=num(S.d['bl-a']);if(!n){toast('Give the bill a name.');return}if(!(a>0)){toast('Enter an amount, like 1200.');return}S.money.bills.push([n,+(S.d['bl-w']||0)*7+3,a]);clr('bl-n','bl-a','bl-w');S.sheet=null;render();toast('Added.')},
request:()=>{const w=(S.d['rq-w']||'').trim();if(!w){toast('Say what you need first.');return}const ty=S.d['rq-type']||'Supplier',to=S.d['rq-to'];const cands=matches(ty,w).filter(v=>v.id!==S.biz.id);
 const spec=(RQF[ty]||[]).filter(f=>!['rq-w','rq-q','rq-d','rq-n'].includes(f[0])).map(f=>[f[1],(S.d[f[0]]||'').trim()]).filter(x=>x[1]);
 const r={id:'q'+Date.now(),by:'me',type:ty,to,what:w,qty:(S.d['rq-q']||'').trim(),where:'',when:(S.d['rq-d']||'').trim(),spec,note:(S.d['rq-n']||'').trim(),ago:'now',pick:null,quotes:[]};
 S.reqs.unshift(r);Object.keys(S.d).filter(k=>k.startsWith('rq-')).forEach(k=>delete S.d[k]);S.nav.pop();S.tab='services';go('request',{id:r.id});
 const from=to||(cands[0]||{}).id;
 if(from)setTimeout(()=>{const x=Q(r.id);if(!x||x.pick||x.quotes.some(q=>q.biz===from))return;x.quotes.push({biz:from,price:x.type==='Supplier'?1.35:x.type==='Freight'?1240:x.type==='Inspection'?220:450,days:x.type==='Supplier'?24:x.type==='Freight'?30:5,moq:x.type==='Supplier'?'500':'',inco:x.type==='Supplier'?'FOB':x.type==='Freight'?'DDP':'',valid:14,note:'Sample quote for the prototype.',ago:'now'});S.notes.unshift({id:'n'+Date.now(),ic:'quote',sev:'',t:`A price is in for ${x.what.toLowerCase()}.`,ago:'now',go:['request',x.id],nw:true});render();if(!isBiz())toast('A price just came in.')},6000)},
deal:()=>{const t=(S.d['dl-t']||'').trim();if(!t){toast('Say what you\'re offering.');return}S.deals.unshift({id:'d'+Date.now(),kind:S.d['dl-k']||'Shared container',title:t,detail:S.d['dl-d']||'',price:S.d['dl-p']||'Ask',where:S.d['dl-w']||'Not given',by:'me',int:0});clr('dl-t','dl-p','dl-d','dl-w','dl-k');S.ui.deal='All';S.nav.pop();if(cur().s!=='deals')S.nav.push({s:'deals',p:{}});render();toast('Posted to sellers.')},
quote:id=>{const p=num(S.d['bq-p']),d=Math.round(num(S.d['bq-d'])),p2=num(S.d['bq-p2']),sp=num(S.d['bq-s']),vd=Math.round(num(S.d['bq-v']||'14'));if(!(p>0)){toast('Enter a price, like 1.42.');return}if(!(d>0)){toast('Enter the number of days, like 28.');return}if(p2>0&&p2>p){toast('The price at double the quantity should not be higher.');return}if(S.biz.used>=S.biz.plan){toast(`You've used all ${S.biz.plan} quotes this month.`);return}
 const r=Q(id);r.quotes.push({biz:S.biz.id,price:p,price2:p2>0?p2:0,sample:sp>0?sp:0,days:d,moq:(S.d['bq-m']||'').trim(),inco:S.d['bq-i']||'FOB',valid:vd>0?vd:14,cert:TMP.cert||'',note:(S.d['bq-n']||'').trim(),ago:'now'});S.biz.used++;clr('bq-p','bq-p2','bq-d','bq-m','bq-i','bq-s','bq-v','bq-n');TMP.cert='';
 if(r.by==='me')S.notes.unshift({id:'n'+Date.now(),ic:'quote',sev:'',t:`${me_().name} sent you a price for ${r.what.toLowerCase()}.`,ago:'now',go:['request',r.id],nw:true});
 render();toast(r.by==='me'?'Sent. Switch to the seller side to see it.':'Sent. You\'ll hear if they pick you.')},
answer:i=>{const t=(S.d['an-t']||'').trim();if(!t){toast('Write your answer first.');return}const k=S.sheet&&S.sheet.p.k;(k==='rep'?me_().reports:me_().reviews)[+i].answer=t;clr('an-t');S.sheet=null;render()},
product:i=>{const n=(S.d['pd-n']||'').trim();if(!n){toast('Name the product.');return}const pr=S.prod[S.biz.id]=S.prod[S.biz.id]||[];const x=[n,(S.d['pd-p']||'').trim(),(S.d['pd-m']||'').trim()];if(i!==''&&i!=null)pr[+i]=x;else pr.push(x);clr('pd-n','pd-p','pd-m');S.sheet=null;render();toast(i!==''&&i!=null?'Saved.':'Added.')},
editbiz:()=>{const v=me_();v.makes=(S.d['eb-m']||'').trim()||v.makes;v.where=(S.d['eb-w']||'').trim()||v.where;clr('eb-m','eb-w');S.sheet=null;render();toast('Saved.')},
fcm:id=>{const t=(S.d['fc-'+id]||'').trim();if(!t)return;FP(id).cm.push([myShop().id,t]);clr('fc-'+id);render()},
cpost:id=>{const t=(S.d['cp-'+id]||'').trim();if(!t)return;S.posts.unshift({id:'p'+Date.now(),by:'me',topic:t.endsWith('?')?'Question':'Note',tag:'',cat:'',mkt:mk1(),com:id,ago:'now',t,h:0,rep:[]});clr('cp-'+id);render();toast('Posted to '+COM(id).name+'.')},
event:id=>{const t=(S.d['ev-t']||'').trim(),d=(S.d['ev-d']||'').trim(),h=(S.d['ev-h']||'').trim(),k=S.d['ev-k']||'online';if(!t){toast('Say what the event is.');return}if(!d||!h){toast('Give a day and a time.');return}if(k==='meetup'&&!(S.d['ev-w']||'').trim()){toast('Say where. A public place.');return}S.events.unshift({id:'e'+Date.now(),com:id,t,kind:k,d:30,dtxt:d,time:h,where:k==='online'?'Online, in the community':(S.d['ev-w']||'').trim(),host:'me',going:0,me:true,about:(S.d['ev-a']||'').trim()});clr('ev-t','ev-d','ev-h','ev-w','ev-a','ev-k');S.ui.ct='Events';back();toast('Created. Members of '+COM(id).name+' see it now.')},
editstore:()=>{const s=myShop(),was=S.me.nostore;s.name=(S.d['es-n']||'').trim()||s.name;s.city=(S.d['es-c']||'').trim()||s.city;s.about=(S.d['es-a']||'').trim()||s.about;s.whole=!!S.d['es-w'];s.mk=MARKETS.filter(m=>S.me.stores[m[0]]).map(m=>m[0]);if(!s.mk.length)s.mk=['amz'];S.me.nostore=false;clr('es-n','es-c','es-a','es-w');S.sheet=null;render();toast(was?'Your store is in the Feed.':'Saved.')},
msg:id=>{const t=(S.d['m-'+id]||'').trim();if(!t)return;const th=S.threads.find(x=>x.id===id),b=isBiz();th.msgs.push({f:b?'them':'me',t});if(b)th.un=!th.buyer;clr('m-'+id);render();$('#msg')?.focus();
 if(b||th.with===S.biz.id)return;
 setTimeout(()=>{th.msgs.push(th.with==='circle'?{by:'u12',f:'them',t:'Good one for Thursday.'}:{f:'them',t:V(th.with)?'Thanks. We\'ll come back to you within a day.':th.shop?'Thanks for reaching out. Sending it over today.':'Makes sense. Give me a minute to pull up my numbers.'});if(S.on&&cur().s==='chat'&&cur().p.id===id)render();else{th.un=true;save()}},1400)}
};
document.addEventListener('submit',e=>{e.preventDefault();if(X&&phone.contains(e.target))X.taps+=0;const f=F[e.target.dataset.form];if(f)f(e.target.dataset.id)});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(S.sheet){S.sheet=null;render()}else if(S.on&&S.nav.length>1)back()});
setInterval(()=>{tick1();if(!S.on||cur().s!=='call')return;S.call.left--;if(S.call.left<=0){S.call.i++;S.call.left=300;render();return}const el=$('#turnT');if(el)el.textContent=Math.floor(S.call.left/60)+':'+String(S.call.left%60).padStart(2,'0')},1000);

/* The live layer (live.js) reaches the app through this, and only this. */
window.BR={get S(){return S},set S(v){S=v},A,F,SC,SH,OB,STP,TMP,render,toast,go,back,tab,cur,clr,myShop,save,at,bt,plural,hd,empty};
/* start */
const start=d=>{if(d&&d.v===8){S=d;S.sheet=null}render()};
const hot=window.claude?.hot;
if(window.BRLive)window.BRLive.boot(start);else if(hot&&hot.ready)hot.ready(start);else start(hot?.data);
}
