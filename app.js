/* ---------- helpers ---------- */
var $=function(i){return document.getElementById(i)};
function ls(k,d){try{var v=localStorage.getItem(k);return v===null?d:v}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){if(!lsSet.w){lsSet.w=1;setTimeout(function(){alert('Could not save your data. Your phone storage may be full or blocked. Download a backup now.')},0)}return false}}
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v===null||v===undefined?d:v}catch(e){return d}}
function jset(k,v){lsSet(k,JSON.stringify(v))}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(n){return n.toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2})}
function pad(n){return String(n).padStart(2,'0')}
function cents(v){return Math.round((v+Number.EPSILON)*100)/100}
function dict(){return Object.create(null)}
function reserved(n){return n==='__new'||(n in {})}
function today(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function dstr(t){var d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function addDays(s,n){var p=s.split('-');return dstr(new Date(+p[0],+p[1]-1,+p[2]+n).getTime())}
function hm(){var d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())}
function monthName(m){var p=m.split('-');return new Date(+p[0],+p[1]-1,1).toLocaleString('en-GB',{month:'long',year:'numeric'})}
function monthEnd(m){var p=m.split('-');return m+'-'+pad(new Date(+p[0],+p[1],0).getDate())}
function dlab(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})}
function money(n){n=cents(n);return (n<0?'-':'')+CUR+fmt(Math.abs(n))}
function ask(msg){return confirm(msg)&&confirm('Please confirm again. Are you sure? This cannot be undone.')}
function rnd(){try{var a=new Uint32Array(4);crypto.getRandomValues(a);return Array.prototype.join.call(a,'-')}catch(e){return Math.random().toString(36).slice(2)+Date.now()}}

/* ---------- profiles (each profile has its own storage keys) ---------- */
var PK='cedi-tracker-profiles-v1',PR=jget(PK,null);
if(!PR||!Array.isArray(PR.list)||!PR.list.length||!PR.list.some(function(p){return p.id===PR.active}))PR={list:[{id:'p1',name:'Personal'}],active:'p1'};
var PID=PR.active;
var AP=PR.list.filter(function(x){return x.id===PID})[0];
function PG(p){return p.own?p.id:'main'}
function sfxFor(id){return id==='p1'?'':'-'+id}
var SFX=sfxFor(PID);
function K(b){return b+SFX}
var KEY=K('cedi-tracker-v1'),CK=K('cedi-tracker-cats-v1'),BK=K('cedi-tracker-budgets-v1'),DK=K('cedi-tracker-debts-v1'),CUK=K('cedi-tracker-cur-v1'),FK=K('cedi-tracker-bflags-v1'),MK=K('cedi-tracker-mig2'),OPK=K('cedi-tracker-open-v1'),EK=K('cedi-tracker-expect-v1'),SK=K('cedi-tracker-setup-v1'),ATK=K('cedi-tracker-thr-v1'),PVK=K('cedi-tracker-preconv-v1'),RCK=K('cedi-tracker-recur-v1'),LBK=K('cedi-tracker-lastbk-v1');
var BASES=['cedi-tracker-v1','cedi-tracker-cats-v1','cedi-tracker-budgets-v1','cedi-tracker-debts-v1','cedi-tracker-cur-v1','cedi-tracker-bflags-v1','cedi-tracker-mig2','cedi-tracker-open-v1','cedi-tracker-expect-v1','cedi-tracker-setup-v1','cedi-tracker-thr-v1','cedi-tracker-preconv-v1','cedi-tracker-recur-v1','cedi-tracker-lastbk-v1','cedi-tracker-giving-v1','cedi-tracker-extra-v1'];
var NK='cedi-tracker-name-v1',HK='cedi-tracker-hide-v1',NSK='cedi-tracker-settings-v1',NLK='cedi-tracker-nlast-v1',LKM='cedi-tracker-lock-v1',LOM='cedi-tracker-lockout-v1',LKK=(AP.own?LKM+SFX:LKM),LOK=(AP.own?LOM+SFX:LOM),SWK='cedi-tracker-swflag-v1',TK='cedi-tracker-tour-v1',RK='cedi-tracker-rates-v1',GAK='cedi-tracker-givask-v1',THK='cedi-tracker-theme-v1',PSK='cedi-tracker-pinskip-v1',WSK='cedi-tracker-welcome-v1';

/* ---------- data ---------- */
var BACK=30;
var type='in',editId=null,viewM=today().slice(0,7);
var items=jget(KEY,[]),XC=jget(CK,{}),budgets=jget(BK,{}),debts=jget(DK,[]),flags=jget(FK,{});
if(!Array.isArray(items))items=[];
if(!XC||typeof XC!=='object'||Array.isArray(XC))XC={};
XC.out=Array.isArray(XC.out)?XC.out:[];XC.in=Array.isArray(XC.in)?XC.in:[];
if(!budgets||typeof budgets!=='object'||Array.isArray(budgets))budgets={};
budgets=Object.assign(dict(),budgets);
if(!Array.isArray(debts))debts=[];
if(!flags||typeof flags!=='object'||Array.isArray(flags))flags={};
var OPEN=jget(OPK,{}),expect=jget(EK,[]),REC=jget(RCK,[]);if(!Array.isArray(REC))REC=[];
if(!OPEN||typeof OPEN!=='object'||Array.isArray(OPEN))OPEN={};
if(!Array.isArray(expect))expect=[];
var AT=jget(ATK,[250,500,750]);
if(!Array.isArray(AT)||AT.length!==3||!(AT[0]>0&&AT[1]>AT[0]&&AT[2]>AT[1]))AT=[250,500,750];
var RATES=jget(RK,null),rateBusy=false,rateTry=0;
if(!RATES||typeof RATES.rates!=='object'||!(RATES.t>0))RATES=null;
function osave(){jset(OPK,OPEN)}
function rsave(){jset(RCK,REC)}
function esave(){jset(EK,expect)}
function save(){jset(KEY,items)}
function dsave(){jset(DK,debts)}
function bsaveB(){jset(BK,budgets)}
var mainName=ls(NK,''),uname=AP.owner||mainName;

/* tithe and charity settings and records (one set per profile) */
var GKINDS=['tithe','charity'],GK=K('cedi-tracker-giving-v1');
function gclean(g){
 var o={tithe:null,charity:null,recs:[]},DT=/^\d{4}-\d{2}-\d{2}$/,MT=/^\d{4}-\d{2}$/;
 if(!g||typeof g!=='object'||Array.isArray(g))return o;
 GKINDS.forEach(function(k){
  var c=g[k];if(!c||typeof c!=='object'||Array.isArray(c))return;
  var pct=+c.pct;if(!(pct>0&&pct<=100))return;
  var costs=[];
  if(Array.isArray(c.costs))c.costs.forEach(function(x){if(typeof x!=='string')return;x=x.trim().slice(0,60);if(x&&!reserved(x)&&costs.indexOf(x)<0)costs.push(x)});
  o[k]={pct:Math.round(pct*100)/100,basis:c.basis==='net'?'net':'gross',costs:costs,start:MT.test(c.start)?c.start:today().slice(0,7),rec:c.rec!==false,bk:c.bk==='y'||c.bk==='n'?c.bk:''};
 });
 if(Array.isArray(g.recs))g.recs.forEach(function(r){
  if(!r||GKINDS.indexOf(r.k)<0||!isNum(r.id)||!MT.test(r.m)||!isNum(r.a)||r.a<0)return;
  if(r.s!=='pending'&&r.s!=='owed'&&r.s!=='paid')return;
  var q={id:r.id,k:r.k,m:r.m,a:cents(r.a),s:r.s,pd:DT.test(r.pd)?r.pd:'',nn:isNum(r.nn)?r.nn:0,nl:DT.test(r.nl)?r.nl:'',u:DT.test(r.u)?r.u:''};
  if(isNum(r.eid))q.eid=r.eid;
  o.recs.push(q);
 });
 return o;
}
var GV=gclean(jget(GK,null));
function gsave(){jset(GK,GV)}

/* accounts, moves between accounts and savings goals (one set per profile) */
var XMK=K('cedi-tracker-extra-v1');
function xclean(g){
 var o={accts:[],moves:[],last:'',goals:[]},DT=/^\d{4}-\d{2}-\d{2}$/,ids=dict();
 if(!g||typeof g!=='object'||Array.isArray(g))return o;
 (Array.isArray(g.accts)?g.accts:[]).slice(0,12).forEach(function(a){
  if(!a||typeof a.id!=='string'||!a.id||a.id.length>40||ids[a.id])return;
  var nm=typeof a.name==='string'?a.name.trim().slice(0,30):'';if(!nm)return;
  ids[a.id]=1;o.accts.push({id:a.id,name:nm});
 });
 (Array.isArray(g.moves)?g.moves:[]).forEach(function(m){
  if(m&&isNum(m.id)&&ids[m.f]&&ids[m.t]&&m.f!==m.t&&isNum(m.a)&&m.a>0&&DT.test(m.d))o.moves.push({id:m.id,f:m.f,t:m.t,a:cents(m.a),d:m.d,n:typeof m.n==='string'?m.n.slice(0,100):''});
 });
 if(typeof g.last==='string'&&ids[g.last])o.last=g.last;
 (Array.isArray(g.goals)?g.goals:[]).slice(0,20).forEach(function(q){
  if(q&&isNum(q.id)&&typeof q.name==='string'&&q.name.trim()&&isNum(q.t)&&q.t>0)o.goals.push({id:q.id,name:q.name.trim().slice(0,40),t:cents(q.t),d:DT.test(q.d)?q.d:''});
 });
 return o;
}
var XM=xclean(jget(XMK,null));
function xsave(){jset(XMK,XM)}

/* ---------- currency ---------- */
var CURS=[['GH₵','Ghana cedi (GH₵)'],['$','US dollar ($)'],['€','Euro (€)'],['£','British pound (£)'],['₦','Nigerian naira (₦)'],['KSh','Kenyan shilling (KSh)'],['R','South African rand (R)'],['CFA','West African CFA franc (CFA)'],['C$','Canadian dollar (C$)'],['A$','Australian dollar (A$)'],['¥','Japanese yen (¥)'],['CN¥','Chinese yuan (CN¥)'],['₹','Indian rupee (₹)'],['AED','UAE dirham (AED)'],['CHF','Swiss franc (CHF)'],['E£','Egyptian pound (E£)'],['TSh','Tanzanian shilling (TSh)'],['USh','Ugandan shilling (USh)']];
var CODE={'GH₵':'GHS','$':'USD','€':'EUR','£':'GBP','₦':'NGN','KSh':'KES','R':'ZAR','CFA':'XOF','C$':'CAD','A$':'AUD','¥':'JPY','CN¥':'CNY','₹':'INR','AED':'AED','CHF':'CHF','E£':'EGP','TSh':'TZS','USh':'UGX'};
var CUR=ls(CUK,'GH₵');
function applyCur(){
 $('amt').placeholder='Amount ('+CUR+')';$('damt').placeholder='Amount ('+CUR+')';$('bamt').placeholder='Monthly budget ('+CUR+')';
 var h='',found=false,cov={};
 CURS.forEach(function(c){if(c[0]===CUR)found=true;cov[CODE[c[0]]]=1;h+='<option value="'+esc(c[0])+'"'+(c[0]===CUR?' selected':'')+'>'+esc(c[1])+'</option>'});
 var all='';
 if(RATES){
  var dn=null;try{dn=new Intl.DisplayNames(['en'],{type:'currency'})}catch(e){}
  Object.keys(RATES.rates).sort().forEach(function(k){
   if(cov[k])return;var nm='';try{nm=dn?dn.of(k):''}catch(e){}
   if(k===CUR)found=true;
   all+='<option value="'+k+'"'+(k===CUR?' selected':'')+'>'+k+(nm&&nm!==k?' - '+esc(nm):'')+'</option>';
  });
 }
 if(!found)h+='<option value="'+esc(CUR)+'" selected>Custom ('+esc(CUR)+')</option>';
 $('cursel').innerHTML=h+(all?'<optgroup label="All other currencies">'+all+'</optgroup>':'')+'<option value="__c">Other symbol (no conversion)...</option>';
 updConv();
}
function r2(n){return Math.round((n+Number.EPSILON)*100)/100}
function sig2(n){if(!(n>0))return n;var m=Math.pow(10,Math.floor(Math.log10(n))-1);return Number((Math.round(n/m)*m).toPrecision(12))}
function fmtT(n){return n.toLocaleString('en-GH',{maximumFractionDigits:2})}
function fetchJson(u){
 var c=window.AbortController?new AbortController():null,tm=setTimeout(function(){if(c)c.abort()},9000);
 return fetch(u,{cache:'no-store',signal:c?c.signal:undefined}).then(function(r){clearTimeout(tm);if(!r.ok)throw new Error('http');return r.json()},function(e){clearTimeout(tm);throw e});
}
function codeOf(s){return CODE[s]||(RATES&&RATES.rates[s]>0?s:null)}
function rateFor(f,t){if(!RATES)return 0;var a=RATES.rates[f],b=RATES.rates[t];return a>0&&b>0?b/a:0}
function ratesAge(){return RATES?Date.now()-RATES.t:Infinity}
function updRates(){
 if($('rtStat'))$('rtStat').textContent=RATES?'Rates stored for '+Object.keys(RATES.rates).length+' currencies (from '+RATES.date+', '+RATES.src+'). They update by themselves whenever you are online.':'No exchange rates stored yet. They download by themselves the next time you are online.';
 applyCur();
}
function cleanRates(o){
 var r={},n=0;
 Object.keys(o||{}).forEach(function(k){var v=+o[k];if(/^[A-Z]{3}$/.test(k)&&v>0&&isFinite(v)){r[k]=v;n++}});
 return n>20&&r.GHS>0&&r.USD>0?r:null;
}
function refreshRates(force){
 if(rateBusy)return Promise.resolve(false);
 if(!force&&(ratesAge()<43200000||Date.now()-rateTry<600000))return Promise.resolve(false);
 if(navigator.onLine===false)return Promise.resolve(false);
 rateBusy=true;rateTry=Date.now();
 return fetchJson('https://open.er-api.com/v6/latest/USD').then(function(j){
  var r=j&&j.result==='success'?cleanRates(j.rates):null;if(!r)throw new Error('bad');
  return {rates:r,date:(j.time_last_update_utc||'').slice(0,16)||today(),src:'ExchangeRate-API'};
 }).catch(function(){
  return fetchJson('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json').then(function(j){
   var o={};Object.keys((j&&j.usd)||{}).forEach(function(k){o[k.toUpperCase()]=j.usd[k]});
   var r=cleanRates(o);if(!r)throw new Error('bad');
   return {rates:r,date:j.date||today(),src:'currency-api (backup source)'};
  });
 }).then(function(r){
  RATES={base:'USD',rates:r.rates,date:r.date,src:r.src,t:Date.now()};jset(RK,RATES);rateBusy=false;updRates();return true;
 },function(){rateBusy=false;updRates();return false});
}
$('rtNow').onclick=function(){
 $('rtMsg').textContent='Updating...';
 refreshRates(true).then(function(k){$('rtMsg').textContent=k?'Rates updated.':'Could not update. Check your internet connection and try again.'});
};
window.addEventListener('online',function(){refreshRates()});
setInterval(function(){refreshRates()},1800000);
var CV=null;
function setSymbolOnly(v){CUR=v;lsSet(CUK,CUR);applyCur();renderAll()}
function updConv(){
 var p=jget(PVK,null);
 if(!$('cvUndo'))return;
 $('cvUndo').hidden=!p;
 $('cvLast').textContent=p?'Last conversion: '+p.cur+' to '+p.to+' on '+p.date+' at '+p.cur+'1 = '+p.to+p.rate+'.':'';
}
$('cursel').onchange=function(){
 var v=this.value;
 if(v==='__c'){v=(prompt('Type the currency symbol or code (up to 5 characters). Amounts will NOT be converted:','')||'').trim().slice(0,5);if(!v){applyCur();return}setSymbolOnly(v);return}
 if(v===CUR)return;
 startConvert(v);
};
function startConvert(ns){
 CV={to:ns,edited:false};var fc=codeOf(CUR),tc=codeOf(ns),usable=fc&&tc&&fc!==tc;
 $('cvmod').hidden=false;$('cvRate').value='';$('cvMsg').textContent='';$('cvPrev').textContent='';$('cvGo').disabled=true;
 $('cvInfo').textContent='Change this profile from '+CUR+' to '+ns+'. Every entry, debt, budget, saving, investment and expected amount in this profile will be converted.';
 $('cvLbl').textContent='Exchange rate: '+CUR+'1 = '+ns+'?';
 function fill(label){
  var r=rateFor(fc,tc);if(!r)return false;
  $('cvRate').value=String(+r.toPrecision(6));$('cvSrc').textContent=label+' rate from '+RATES.date+' ('+RATES.src+'). You can edit it.';cvPrev();return true;
 }
 if(!usable){$('cvSrc').textContent='Type the exchange rate you want to use.';return}
 var have=fill('Stored');
 if(!have)$('cvSrc').textContent='No stored rates yet. Trying to download them...';
 if(!have||ratesAge()>10800000){
  refreshRates(true).then(function(){
   if(!CV||CV.to!==ns)return;
   if(rateFor(fc,tc)){if(!CV.edited)fill('Updated')}
   else if(!have)$('cvSrc').textContent='Could not get the exchange rate. Check your internet connection and try again, or type the rate you want to use.';
  });
 }
}
function cvRead(){var r=parseFloat($('cvRate').value);return r>0&&isFinite(r)?r:0}
function cvPrev(){var r=cvRead();$('cvGo').disabled=!r;$('cvPrev').textContent=r&&CV?'Example: '+CUR+'100 becomes '+CV.to+fmtT(r2(100*r)):''}
$('cvRate').oninput=function(){if(CV)CV.edited=true;cvPrev()};
$('cvGo').onclick=function(){
 var r=cvRead();
 if(!r){$('cvMsg').textContent='Enter a valid rate.';return}
 if(r>1000000||r<0.000001){$('cvMsg').textContent='That rate looks wrong. Please check it.';return}
 convertAll(r,CV.to);
};
$('cvSym').onclick=function(){var v=CV&&CV.to;$('cvmod').hidden=true;CV=null;if(v)setSymbolOnly(v)};
$('cvNo').onclick=function(){$('cvmod').hidden=true;CV=null;applyCur()};
function convertAll(r,ns){
 var old=CUR;
 jset(PVK,{cur:old,to:ns,rate:+r.toPrecision(6),date:today(),items:items,debts:debts,budgets:budgets,open:OPEN,expect:expect,thr:AT,rec:REC,giv:GV,xm:XM});
 var mn=function(v){return Math.max(0.01,r2(v*r))};
 items.forEach(function(x){x.a=mn(x.a)});
 debts.forEach(function(d){
  d.a=mn(d.a);
  if(d.pays&&d.pays.length){
   d.pays.forEach(function(q){q.a=mn(q.a)});
   var diff=r2(d.a-paidOf(d)),L=d.pays[d.pays.length-1];
   if(d.p||diff<0)L.a=Math.max(0.01,r2(L.a+diff));
  }
 });
 Object.keys(budgets).forEach(function(k){budgets[k]=mn(budgets[k])});
 Object.keys(OPEN).forEach(function(k){OPEN[k]=mn(OPEN[k])});
 expect.forEach(function(e){e.a=mn(e.a)});
 REC.forEach(function(e){e.a=mn(e.a)});rsave();
 AT=[sig2(AT[0]*r),sig2(AT[1]*r),sig2(AT[2]*r)];
 if(!(AT[1]>AT[0]))AT[1]=sig2(AT[0]*2);
 if(!(AT[2]>AT[1]))AT[2]=sig2(AT[1]*1.5);
 ['Savings','Investment'].forEach(function(c){
  var tot=fundTotal(c);
  if(tot<0&&tot>-0.05){var w=items.filter(function(x){return x.c===c&&x.t==='in'}).sort(function(a,b){return b.a-a.a})[0];if(w)w.a=Math.max(0.01,r2(w.a+tot))}
 });
 GV.recs.forEach(function(q){q.a=r2(q.a*r)});gsave();
 XM.moves.forEach(function(q){q.a=Math.max(0.01,r2(q.a*r))});XM.goals.forEach(function(q){q.t=Math.max(0.01,r2(q.t*r))});xsave();
 CUR=ns;lsSet(CUK,CUR);
 save();dsave();bsaveB();osave();esave();jset(ATK,AT);
 $('cvmod').hidden=true;CV=null;applyCur();renderAll();
 toast('Currency changed','All amounts were converted from '+old+' to '+ns+' at '+old+'1 = '+ns+(+r.toPrecision(6))+'. You can undo this in Settings.');
}
$('cvUndo').onclick=function(){
 var p=jget(PVK,null);if(!p)return;
 if(!ask('Undo the last currency conversion ('+p.cur+' to '+p.to+')? Everything you added or changed in this profile since then will be lost.'))return;
 items=p.items;debts=p.debts;budgets=Object.assign(dict(),p.budgets);OPEN=p.open;expect=p.expect;AT=p.thr;CUR=p.cur;REC=p.rec||[];rsave();if(p.giv){GV=gclean(p.giv);gsave()}if(p.xm){XM=xclean(p.xm);xsave()}
 save();dsave();bsaveB();osave();esave();jset(ATK,AT);lsSet(CUK,CUR);
 try{localStorage.removeItem(PVK)}catch(e){}
 applyCur();renderAll();toast('Conversion undone','Your amounts are back in '+CUR+'.');
};

/* ---------- categories ---------- */
var DEF={in:['Salary','Savings','Investment','Gifts','Loan','Debt repayment'],out:['Food and water','Utility bills','Savings','Investment','Debt','Money lent']};
var ST={out:['Fuel','Data & airtime','School','Church','Transport','Other'],in:['Bolt','Other']};
function migrate(starters){
 var RNo=dict(),RNi=dict();RNo.Food='Food and water';RNo.Bills='Utility bills';RNi.Gift='Gifts';
 items.forEach(function(x){if(x.t==='out'&&RNo[x.c])x.c=RNo[x.c];else if(x.t==='in'&&RNi[x.c])x.c=RNi[x.c]});
 Object.keys(RNo).forEach(function(k){if(budgets[k]!==undefined){if(budgets[RNo[k]]===undefined)budgets[RNo[k]]=budgets[k];delete budgets[k]}});
 var first=!ls(MK,'');
 ['out','in'].forEach(function(t){
  var seen=dict(),res=[];
  function add(c){var k=String(c).toLowerCase();if(DEF[t].some(function(d){return d.toLowerCase()===k})||seen[k])return;seen[k]=1;res.push(c)}
  XC[t].forEach(add);
  if(starters&&first)(PID==='p1'?ST[t]:['Other']).forEach(add);
  XC[t]=res;
 });
 lsSet(MK,'1');save();jset(CK,XC);bsaveB();
}
migrate(true);
function allCats(t){return DEF[t].concat(XC[t])}
function isDef(t,c){return DEF[t].indexOf(c)>=0}
function fillCats(sel){
 var l=allCats(type);if(sel&&l.indexOf(sel)<0)l.push(sel);
 $('cat').innerHTML=l.map(function(c){return '<option'+(c===sel?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'<option value="__new">+ New category</option>';
 $('ncwrap').hidden=true;onCat();
}
function onCat(){
 var c=$('cat').value;
 $('cdel').hidden=!(c&&c!=='__new'&&XC[type].indexOf(c)>=0);
 $('crn').hidden=$('cdel').hidden;
 var lnd=type==='out'&&c==='Money lent',lon=type==='in'&&c==='Loan';
 $('loanbox').hidden=!(lnd||lon);
 if(lnd||lon){
  $('lwlbl').textContent=lnd?'Who are you lending to? (required)':'Who gave you the loan? (required)';
  $('ldlbl').textContent=lnd?'Date they will pay you back (optional)':'Repayment due date (optional)';
  $('lhelp').textContent=lnd?'This is also added to Debts under "Owed to me". Your balance goes down now and goes back up when they pay you back. Lent money is not counted as spending, and what comes back is not counted as income.':'This will also be added to Debts under "I owe". The date above is the optional repayment due date.';
 }
 var d=(type==='out'&&c==='Debt')||(type==='in'&&c==='Debt repayment');$('debtbox').hidden=!d;if(d)fillDsel();
}
function findDebt(id){return debts.filter(function(d){return String(d.id)===String(id)})[0]}
function fillDsel(){
 var kind=type==='out'?'owe':'owed';
 var l=debts.filter(function(d){return d.k===kind&&!d.p&&d.a-paidAmt(d)>0.005}),old=$('dsel').value;
 $('dlbl').textContent=type==='out'?'Whose debt are you clearing? (required)':'Who is paying you back? (required)';
 $('dsel').innerHTML=l.length?l.map(function(d){return '<option value="'+d.id+'"'+(String(d.id)===old?' selected':'')+'>'+esc(d.w)+(d.n?' · '+esc(d.n):'')+' · '+CUR+fmt(d.a-paidAmt(d))+' left</option>'}).join(''):'<option value="">No debts to clear</option>';
 $('dinfo').textContent=l.length?(type==='out'?'This money out will be recorded as a payment on the chosen debt.':'This money in will be recorded as a repayment on the chosen debt.'):(type==='out'?'You have no open debts. Record a loan received, or add a debt on the Debts page.':'Nobody owes you right now. Add it on the Debts page or in Expecting.');
}
function setType(t){type=t;document.querySelectorAll('.seg button').forEach(function(x){x.classList.toggle('on',x.dataset.t===t)})}
document.querySelectorAll('.seg button').forEach(function(b){b.onclick=function(){setType(b.dataset.t);fillCats()}});
$('cat').onchange=function(){if(this.value==='__new'){$('ncwrap').hidden=false;$('ncat').focus()}else $('ncwrap').hidden=true;onCat()};
$('ncadd').onclick=function(){
 var v=$('ncat').value.trim().slice(0,40);if(!v){$('ncat').focus();return}
 if(reserved(v)){alert('That name is reserved. Please choose another category name.');return}
 var f=allCats(type).filter(function(c){return c.toLowerCase()===v.toLowerCase()})[0];
 if(!f){XC[type].push(v);jset(CK,XC);f=v}
 $('ncat').value='';fillCats(f);fillBCats();
};
$('cdel').onclick=function(){
 var c=$('cat').value;if(!c||isDef(type,c))return;
 var n=items.filter(function(x){return x.t===type&&x.c===c}).length;
 if(!ask('Delete the category "'+c+'"?'+(n?' Its '+n+' existing entr'+(n>1?'ies':'y')+' will keep this name.':'')))return;
 XC[type]=XC[type].filter(function(x){return x!==c});jset(CK,XC);fillCats();fillBCats();
};
$('crn').onclick=function(){
 var c=$('cat').value;if(!c||c==='__new'||isDef(type,c))return;
 var v=(prompt('New name for the category "'+c+'":',c)||'').trim().slice(0,40);
 if(!v||v===c)return;
 if(reserved(v)){alert('That name is reserved. Please choose another category name.');return}
 if(allCats(type).some(function(x){return x!==c&&x.toLowerCase()===v.toLowerCase()})){alert('You already have a category with that name.');return}
 renameCat(type,c,v);
};
function renameCat(t,o,n){
 XC[t]=XC[t].map(function(x){return x===o?n:x});jset(CK,XC);
 items.forEach(function(x){if(x.t===t&&x.c===o)x.c=n});save();
 if(t==='out'){
  if(budgets[o]!==undefined){budgets[n]=budgets[o];delete budgets[o];bsaveB()}
  Object.keys(flags).forEach(function(k){var i=k.lastIndexOf('|');if(k.slice(8,i)===o){flags[k.slice(0,8)+n+k.slice(i)]=flags[k];delete flags[k]}});jset(FK,flags);
  GKINDS.forEach(function(k){var c=GV[k];if(c)c.costs=c.costs.map(function(x){return x===o?n:x})});gsave();
 }
 REC.forEach(function(r){if(r.t===t&&r.c===o)r.c=n});rsave();
 fillCats(n);fillBCats();renderAll();
}
/* ---------- notifications ---------- */
var S=Object.assign({style:'both',xr:true,bud:true,morn:true,mt:'07:00',eve:true,et:'21:00',inc:true,exp:true,bal:true,giv:true,debt:true},jget(NSK,{}));
function sysOK(){return 'Notification' in window&&Notification.permission==='granted'}
function toast(t,b,tag){
 if(!$('tour').hidden)return;
 var d=document.createElement('div');d.className='toast';if(tag)d.dataset.tag=tag;
 d.innerHTML='<b>'+esc(t)+'</b><span>'+esc(b)+'</span><button aria-label="Dismiss">×</button>';
 d.querySelector('button').onclick=function(){d.remove()};
 $('toasts').appendChild(d);setTimeout(function(){d.remove()},9000);
}
function notify(t,b,tag){
 if(S.style!=='sys'||!sysOK())toast(t,b,tag);
 if(S.style!=='app'&&sysOK()){
  var o={body:b,icon:'icon-192.png',badge:'icon-192.png',tag:tag||'cedi'};
  if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(function(r){if(r)return r.showNotification(t,o);new Notification(t,o)}).catch(function(){try{new Notification(t,o)}catch(e){}});
  else{try{new Notification(t,o)}catch(e){}}
 }
}
var TH=[25,50,75,100];
function spentIn(m,c){return items.reduce(function(s,x){return s+(x.t==='out'&&x.c===c&&x.d.slice(0,7)===m?x.a:0)},0)}
function checkBudget(c,m,quiet){
 var b=budgets[c];if(!b)return;
 var sp=spentIn(m,c),r=sp/b*100,hit=0;
 TH.forEach(function(t){var k=m+'|'+c+'|'+t;if(r>=t){if(!flags[k]){flags[k]=1;hit=t}}else delete flags[k]});
 jset(FK,flags);
 if(hit&&!quiet&&S.bud)notify('Budget alert: '+c,hit>=100?'You have reached 100% of your '+c+' budget ('+CUR+fmt(sp)+' of '+CUR+fmt(b)+').':'You have used '+hit+'% of your '+c+' budget ('+CUR+fmt(sp)+' of '+CUR+fmt(b)+').','bud-'+c);
}
function dayTot(d){var i=0,o=0;items.forEach(function(x){if(x.d===d&&!x.ob&&!movedx(x)){if(x.t==='in')i+=x.a;else o+=x.a}});return {i:i,o:o}}
function sumMsg(d,label){
 var t=dayTot(d),p=[];
 if(S.inc)p.push('In '+CUR+fmt(t.i));
 if(S.exp)p.push('Out '+CUR+fmt(t.o));
 if(S.bal){var b=0;items.forEach(function(x){b+=x.t==='in'?x.a:-x.a});p.push(hideBal?'Balance hidden':'Balance '+money(b))}
 return label+' ('+d+'): '+(p.length?p.join(' · '):'no details selected');
}
function hasData(){return items.length>0||debts.length>0}
function runSummaries(){
 if(locked)return;runReminders();runGiving();
 var L=jget(NLK,{}),t=today(),n=hm(),ch=false;
 if(S.morn&&n>=S.mt&&L.m!==t){L.m=t;ch=true;if(hasData()&&(!S.eve||n<S.et))notify('Good morning: yesterday',sumMsg(addDays(t,-1),'Yesterday'),'morn')}
 if(S.eve&&n>=S.et&&L.e!==t){L.e=t;ch=true;if(hasData())notify('Your day in review',sumMsg(t,'Today'),'eve')}
 if(ch)jset(NLK,L);
}
var lastDay=today();
function dayTick(){
 var t=today();if(t===lastDay)return;
 if(viewM===lastDay.slice(0,7))viewM=t.slice(0,7);
 lastDay=t;if(!editId)$('date').value=t;$('sdate').value=t;$('smonth').value=t.slice(0,7);renderAll();
}
setInterval(function(){dayTick();runSummaries()},30000);

/* ---------- lock ---------- */
var LK=jget(LKK,null),locked=true,hiddenAt=0;
if(LK&&(typeof LK.h!=='string'||typeof LK.s!=='string'))LK=null;
function hashPin(pin,salt){
 var s=salt+':'+pin;
 if(window.crypto&&crypto.subtle&&window.TextEncoder)return crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0')}).join('')});
 var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return Promise.resolve('f'+h);
}
function bioOK(){return !!(window.PublicKeyCredential&&navigator.credentials&&window.crypto&&crypto.getRandomValues)}
function b64(buf){var a=new Uint8Array(buf),s='';for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
function unb64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function chal(){return crypto.getRandomValues(new Uint8Array(32))}
var lkMode='enter';
/* the first screen has four states: welcome, intro (what a PIN is for, with Skip), set (create the PIN) and enter */
function lkSet(mode,pre){
 lkMode=mode;
 var W=mode==='welcome',I=mode==='intro',F=mode==='set',N=mode==='enter';
 $('lkT').textContent=W?'Welcome to Cedi Tracker':I?'Protect your records with a PIN?':F?'Create your PIN':'Enter your PIN';
 $('lkS').textContent=(pre||'')+(W?'A simple way to keep track of the money you receive and spend, in cedis or any other currency.':I?'Cedi Tracker keeps your money records on this phone. A PIN is a 4 to 6 digit code that stops other people from opening them if they pick up your phone. You would enter it each time you open the app. It is optional: you can skip it now and set one later in Settings.':F?(AP.own?'This PIN protects the records of this profile. ':'This PIN protects your Cedi Tracker records on this phone. ')+'You will enter it each time you open the app. If you forget it, the only way back in is to erase the records on this phone, so keep a backup.':'Your records are locked.');
 $('lkInfo').hidden=!W;
 $('lkPin').hidden=!(F||N);$('lkPin2').hidden=!F;
 $('lkGo').hidden=!(F||N);$('lkGo').textContent=F?'Save PIN':'Unlock';
 $('lkNext').hidden=!(W||I);$('lkNext').textContent=W?'Get started':'Create a PIN';
 $('lkSkip').hidden=!I;$('lkBack').hidden=!(F&&!AP.own);
 $('lkRestore').hidden=!(W||I);
 $('lkBio').hidden=!(N&&LK&&LK.bio&&bioOK());$('lkForgot').hidden=!N;
}
function showLock(){
 locked=true;document.body.classList.add('locked');closeMenu();pwHideAll();
 $('lock').hidden=false;$('lkPin').value='';$('lkPin2').value='';$('lkMsg').textContent='';
 lkSet(LK?'enter':AP.own?'set':(ls(WSK,'')?'intro':'welcome'));
 var who=$('lkWho');
 if(LK&&PR.list.length>1){var pr=PR.list.filter(function(x){return x.id===PID})[0];who.textContent=(uname?uname+' · ':'')+pr.name+' profile';who.hidden=false}else who.hidden=true;
 if(!$('lkPin').hidden)$('lkPin').focus();
}
function unlock(){
 locked=false;document.body.classList.remove('locked');$('lock').hidden=true;$('lkPin').value='';$('lkPin2').value='';$('lkMsg').textContent='';pwHideAll();
 updBio();runSummaries();afterUnlock();
}
$('lkGo').onclick=function(){
 var p=$('lkPin').value.trim(),m=$('lkMsg');
 if(!LK){
  if(!/^\d{4,6}$/.test(p)){m.textContent='Use 4 to 6 digits.';return}
  if($('lkPin2').value.trim()!==p){m.textContent='The two PINs do not match.';return}
  var salt=rnd();hashPin(p,salt).then(function(h){LK={s:salt,h:h,bio:''};jset(LKK,LK);unlock()});return;
 }
 var lo=jget(LOK,{f:0,u:0});
 if(Date.now()<lo.u){m.textContent='Too many attempts. Try again in '+Math.ceil((lo.u-Date.now())/1000)+' seconds.';return}
 hashPin(p,LK.s).then(function(h){
  if(h===LK.h){jset(LOK,{f:0,u:0});unlock()}
  else{lo.f++;if(lo.f>=5){lo.u=Date.now()+30000;lo.f=0}jset(LOK,lo);m.textContent=lo.u>Date.now()?'Too many wrong attempts. Wait 30 seconds.':'Wrong PIN.';$('lkPin').value='';$('lkPin').focus()}
 });
};
['lkPin','lkPin2'].forEach(function(id){$(id).onkeydown=function(e){if(e.key==='Enter')$('lkGo').click()}});
$('lkBio').onclick=function(){
 navigator.credentials.get({publicKey:{challenge:chal(),allowCredentials:[{type:'public-key',id:unb64(LK.bio)}],userVerification:'required',timeout:60000}}).then(unlock,function(){$('lkMsg').textContent='Fingerprint or face check did not work. Use your PIN.'});
};
function wipeProfile(id){
 BASES.forEach(function(k){try{localStorage.removeItem(k+sfxFor(id))}catch(e){}});
 if(id!=='p1'){try{localStorage.removeItem(LKM+sfxFor(id));localStorage.removeItem(LOM+sfxFor(id))}catch(e){}}
}
$('lkForgot').onclick=function(){
 if(AP.own){
  if(!ask('Forgot the PIN for "'+AP.name+'"? The only way back in is to erase everything in this profile and remove it. Your other profiles are not touched. Erase it?'))return;
  wipeProfile(AP.id);PR.list=PR.list.filter(function(x){return x.id!==AP.id});
  if(!PR.list.length)PR.list=[{id:'p1',name:'Personal'}];
  PR.active=PR.list[0].id;
 }else{
  if(!ask('Forgot your main PIN? The only way back in is to erase the data of every profile that uses the main PIN. Profiles with their own PIN are not touched. You can restore from a backup file afterwards if you have one. Erase?'))return;
  PR.list.filter(function(x){return !x.own}).forEach(function(x){wipeProfile(x.id)});
  PR.list=PR.list.filter(function(x){return x.own||x.id==='p1'});
  if(!PR.list.some(function(x){return x.id==='p1'}))PR.list.unshift({id:'p1',name:'Personal'});
  PR.active='p1';
  try{localStorage.removeItem(LKM);localStorage.removeItem(LOM);localStorage.removeItem(NK);localStorage.removeItem(PSK)}catch(e){}
 }
 jset(PK,PR);location.reload();
};
$('lockNow').onclick=function(){showLock()};

/* show / hide eye button on every password or PIN field */
var EYE_ON='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var EYE_OFF='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
function eyeSet(btn,inp,show){
 var a=null,z=null;try{a=inp.selectionStart;z=inp.selectionEnd}catch(e){}
 inp.type=show?'text':'password';
 try{if(a!==null)inp.setSelectionRange(a,z)}catch(e){}
 btn.innerHTML=show?EYE_OFF:EYE_ON;
 btn.setAttribute('aria-pressed',show?'true':'false');
 btn.setAttribute('aria-label',show?'Hide password':'Show password');
}
function pwHideAll(){
 document.querySelectorAll('.pw').forEach(function(w){var b=w.querySelector('.pwt'),i=w.querySelector('input');if(b&&i)eyeSet(b,i,false)});
}
(function(){
 document.querySelectorAll('input[type=password]').forEach(function(inp){
  var w=document.createElement('div'),b=document.createElement('button');
  w.className='pw';b.type='button';b.className='pwt';
  inp.parentNode.insertBefore(w,inp);w.appendChild(inp);w.appendChild(b);
  eyeSet(b,inp,false);
  b.onclick=function(){eyeSet(b,inp,inp.type==='password');inp.focus()};
 });
})();

document.addEventListener('visibilitychange',function(){
 if(document.hidden){hiddenAt=Date.now();return}
 if(LK&&!locked&&hiddenAt&&Date.now()-hiddenAt>45000)showLock();
 dayTick();runSummaries();refreshRates();
});
function updBio(){
 updLockUI();var b=$('biobtn');b.hidden=!bioOK()||!LK;
 b.textContent=LK&&LK.bio?'Turn off fingerprint / face unlock':'Turn on fingerprint / face unlock';
}
$('biobtn').onclick=function(){
 var m=$('secmsg');
 if(LK.bio){LK.bio='';jset(LKK,LK);updBio();m.textContent='Fingerprint / face unlock is off.';return}
 navigator.credentials.create({publicKey:{challenge:chal(),rp:{name:'Cedi Tracker'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'cedi-tracker-user',displayName:'Cedi Tracker'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required'},timeout:60000}})
 .then(function(c){LK.bio=b64(c.rawId);jset(LKK,LK);updBio();m.textContent='Fingerprint / face unlock is on. Your PIN still works.'},function(){m.textContent='Could not turn it on. Make sure a screen lock or fingerprint is set up on your phone.'});
};
$('chpin').onclick=function(){$('cpbox').hidden=!$('cpbox').hidden};
$('cpgo').onclick=function(){
 var o=$('cpo').value.trim(),n=$('cpn').value.trim(),n2=$('cpn2').value.trim(),m=$('secmsg');
 if(!/^\d{4,6}$/.test(n)){m.textContent='The new PIN must be 4 to 6 digits.';return}
 if(n!==n2){m.textContent='The new PINs do not match.';return}
 hashPin(o,LK.s).then(function(h){
  if(h!==LK.h){m.textContent='Your current PIN is wrong.';return}
  var s=rnd();return hashPin(n,s).then(function(h2){LK.s=s;LK.h=h2;jset(LKK,LK);m.textContent='PIN changed.';['cpo','cpn','cpn2'].forEach(function(i){$(i).value=''});pwHideAll();$('cpbox').hidden=true});
 });
};

$('lkNext').onclick=function(){if(lkMode==='welcome'){lsSet(WSK,'1');lkSet('intro')}else{lkSet('set');$('lkPin').focus()}};
$('lkBack').onclick=function(){$('lkMsg').textContent='';lkSet('intro')};
$('lkSkip').onclick=function(){lsSet(PSK,'1');unlock();toast('No PIN set','You can set a PIN any time in Settings, under Security.')};
function updLockUI(){
 var has=!!LK;
 $('lockNow').hidden=!has;$('chpin').hidden=!has;$('rmpin').hidden=!has||!!AP.own;$('setpin').hidden=has;
 if(has)$('spbox').hidden=true;else{$('cpbox').hidden=true;$('rpbox').hidden=true}
 $('pinTxt').textContent=has?'The app asks for your PIN every time it opens, and again after it has been in the background for 45 seconds.':'You have not set a PIN, so anyone who opens this phone can open your records. A PIN is optional but recommended.';
}
$('setpin').onclick=function(){$('spbox').hidden=!$('spbox').hidden};
$('spgo').onclick=function(){
 var n=$('spn').value.trim(),n2=$('spn2').value.trim(),m=$('secmsg');
 if(!/^\d{4,6}$/.test(n)){m.textContent='The PIN must be 4 to 6 digits.';return}
 if(n!==n2){m.textContent='The two PINs do not match.';return}
 var s=rnd();
 hashPin(n,s).then(function(h){
  LK={s:s,h:h,bio:''};jset(LKK,LK);try{localStorage.removeItem(PSK)}catch(e){}
  $('spn').value='';$('spn2').value='';pwHideAll();updBio();
  m.textContent='PIN set. The app will ask for it each time it opens.';
 });
};
$('rmpin').onclick=function(){$('rpbox').hidden=!$('rpbox').hidden};
$('rpgo').onclick=function(){
 var o=$('rpo').value.trim(),m=$('secmsg');
 if(!LK)return;
 hashPin(o,LK.s).then(function(h){
  if(h!==LK.h){m.textContent='That PIN is wrong.';return}
  if(!ask('Turn off the PIN? Anyone who opens this phone will be able to open your records.'))return;
  try{localStorage.removeItem(LKK);localStorage.removeItem(LOK)}catch(e){}
  LK=null;lsSet(PSK,'1');$('rpo').value='';pwHideAll();updBio();
  m.textContent='PIN turned off. You can set a new one any time.';
 });
};

/* ---------- balance hide ---------- */
var hideBal=ls(HK,'0')==='1';
function applyHide(){document.body.classList.toggle('hid',hideBal);$('eye').textContent=hideBal?'Show':'Hide';$('eye').setAttribute('aria-pressed',hideBal?'true':'false');$('eye').setAttribute('aria-label',hideBal?'Show balance':'Hide balance')}
function togHide(){hideBal=!hideBal;lsSet(HK,hideBal?'1':'0');applyHide()}
$('eye').onclick=togHide;$('bal').onclick=togHide;

/* ---------- menu & pages ---------- */
var PAGES={home:'Home',sum:'Summary',sav:'Savings',inv:'Investment',debts:'Debts',exp:'Expecting',ovw:'Overview',acct:'Accounts',rec:'Recurring',tithe:'Tithe',charity:'Charity',set:'Settings',about:'About'};
function openMenu(){$('drawer').classList.add('open');$('drawer').setAttribute('aria-hidden','false');$('scrim').hidden=false;$('menu').setAttribute('aria-expanded','true')}
function closeMenu(){$('drawer').classList.remove('open');$('drawer').setAttribute('aria-hidden','true');$('scrim').hidden=true;$('menu').setAttribute('aria-expanded','false')}
$('menu').onclick=openMenu;$('scrim').onclick=closeMenu;
var curPage='home';
function showPage(p){
 if(curPage==='sum'&&p!=='sum'){$('sdate').value=today();$('smonth').value=today().slice(0,7)}
 curPage=p;
 Object.keys(PAGES).forEach(function(k){$('pg-'+k).hidden=k!==p});
 $('pgt').textContent=PAGES[p];
 document.querySelectorAll('#drawer nav button').forEach(function(b){b.classList.toggle('on',b.dataset.pg===p)});
 closeMenu();window.scrollTo(0,0);renderAll();
}
document.querySelectorAll('#drawer nav button').forEach(function(b){b.onclick=function(){showPage(b.dataset.pg)}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeMenu();if(!$('pmod').hidden)$('pmod').hidden=true}});

/* profiles UI */
function setProfileUI(){
 var p=PR.list.filter(function(x){return x.id===PID})[0];
 $('pname').textContent=p.name;$('av').textContent=(p.name.trim()[0]||'P').toUpperCase();
}
function updPinKind(){
 var t='';
 if(AP.own)t="This profile has its own PIN. Changing the PIN here changes this profile's PIN only.";
 else if(PR.list.length>1)t='This profile uses your main PIN. Changing the PIN here changes it for every profile that does not have its own PIN.';
 $('pinKind').textContent=t;$('pinKind').hidden=!t;
}
function rp(){
 $('plist').innerHTML=PR.list.map(function(p){
  return '<div class="row"><span class="nm"><b>'+esc(p.name)+'</b>'+(p.id===PID?'<small>Active'+(p.own?' · Own PIN':'')+'</small>':(p.own?'<small>Own PIN</small>':''))+'</span><span>'+(p.id===PID?'':'<button class="pd" data-sw="'+p.id+'">Switch</button>')+'<button class="pd" data-pr="'+p.id+'">Rename</button>'+(p.id===PID?'':'<button aria-label="Delete profile" data-pdel="'+p.id+'">×</button>')+'</span></div>';
 }).join('');
 $('padd').hidden=PR.list.length>=3;$('pmax').hidden=PR.list.length<3;
 document.querySelectorAll('[data-sw]').forEach(function(b){b.onclick=function(){
  var tp=PR.list.filter(function(x){return x.id===b.dataset.sw})[0];if(!tp)return;
  try{if(PG(tp)===PG(AP))sessionStorage.setItem(SWK,JSON.stringify({g:PG(AP),t:Date.now()}))}catch(e){}
  PR.active=tp.id;jset(PK,PR);location.reload();
 }});
 document.querySelectorAll('[data-pr]').forEach(function(b){b.onclick=function(){
  var p=PR.list.filter(function(x){return x.id===b.dataset.pr})[0],v=(prompt('Profile name:',p.name)||'').trim().slice(0,30);
  if(!v)return;p.name=v;jset(PK,PR);setProfileUI();rp();showGreet();
 }});
 document.querySelectorAll('[data-pdel]').forEach(function(b){b.onclick=function(){
  var p=PR.list.filter(function(x){return x.id===b.dataset.pdel})[0];if(!p)return;
  function go(){
   if(!ask('Delete the profile "'+p.name+'" and ALL its entries, budgets and debts?'))return;
   wipeProfile(p.id);PR.list=PR.list.filter(function(x){return x.id!==p.id});jset(PK,PR);rp();updPinKind();rtr();updBk();
  }
  if(!p.own){go();return}
  var lk=jget(LKM+sfxFor(p.id),null),pin=prompt('This profile has its own PIN. Enter the PIN of "'+p.name+'" to delete it:');
  if(pin===null)return;
  if(!lk){go();return}
  hashPin(pin.trim(),lk.s).then(function(h){if(h!==lk.h){alert('Wrong PIN. The profile was not deleted.');return}go()});
 }});
}
$('profbtn').onclick=function(){closeMenu();rp();$('pmod').hidden=false};
$('pclose').onclick=function(){$('pmod').hidden=true};
function openNP(){
 $('npName').value='';$('npPin1').value='';$('npPin2').value='';$('npOwner').value='';$('npMsg').textContent='';pwHideAll();
 document.querySelector('input[name=npPin][value=main]').checked=true;document.querySelector('input[name=npNm][value=keep]').checked=true;
 $('npPinBox').hidden=true;$('npNmBox').hidden=true;
 $('npKeepLbl').textContent='Keep the name "'+(uname||'my name')+'"';
 $('pmod').hidden=true;$('npmod').hidden=false;$('npName').focus();
}
function npClose(){$('npmod').hidden=true;rp();updPinKind();rtr();updBk();$('pmod').hidden=false}
$('pgo').onclick=function(){if(PR.list.length>=3)return;openNP()};
document.querySelectorAll('input[name=npPin]').forEach(function(r){r.onchange=function(){$('npPinBox').hidden=document.querySelector('input[name=npPin]:checked').value!=='own'}});
document.querySelectorAll('input[name=npNm]').forEach(function(r){r.onchange=function(){$('npNmBox').hidden=document.querySelector('input[name=npNm]:checked').value!=='new'}});
$('npCancel').onclick=npClose;
$('npGo').onclick=function(){
 var m=$('npMsg');m.textContent='';
 var nm=$('npName').value.trim().slice(0,30);
 if(!nm){m.textContent='Enter a profile name.';$('npName').focus();return}
 if(PR.list.some(function(p){return p.name.toLowerCase()===nm.toLowerCase()})){m.textContent='That profile name is already used.';return}
 if(PR.list.length>=3)return;
 var ownPin=document.querySelector('input[name=npPin]:checked').value==='own',newNm=document.querySelector('input[name=npNm]:checked').value==='new';
 var owner=newNm?$('npOwner').value.trim().slice(0,60):'';
 if(newNm&&!owner){m.textContent='Enter the name to show in this profile, or choose to keep your name.';$('npOwner').focus();return}
 var p1=$('npPin1').value.trim(),p2=$('npPin2').value.trim();
 if(ownPin){
  if(!/^\d{4,6}$/.test(p1)){m.textContent='The PIN must be 4 to 6 digits.';return}
  if(p1!==p2){m.textContent='The two PINs do not match.';return}
 }
 var id=(ownPin?['p2','p3']:['p1','p2','p3']).filter(function(i){return !PR.list.some(function(p){return p.id===i})})[0];
 if(!id){m.textContent='There is no free space for a profile with its own PIN. Delete a profile first.';return}
 function finish(rec){
  var p={id:id,name:nm};if(owner)p.owner=owner;if(rec){p.own=true;jset(LKM+sfxFor(id),rec)}
  PR.list.push(p);jset(PK,PR);npClose();
 }
 if(!ownPin){finish(null);return}
 var main=jget(LKM,null),salt=rnd();
 (main?hashPin(p1,main.s):Promise.resolve('')).then(function(hm){
  if(main&&hm===main.h){m.textContent='Choose a PIN different from your main PIN.';return}
  return hashPin(p1,salt).then(function(h){finish({s:salt,h:h,bio:''})});
 });
};

/* ---------- home: entry form ---------- */
function paidOf(x){return (x.pays||[]).reduce(function(s,p){return s+p.a},0)}
function paidAmt(x){return (x.p&&!(x.pays&&x.pays.length))?x.a:paidOf(x)}
function fundTotal(c,ex){var t=OPEN[c]||0;items.forEach(function(x){if(x.c!==c||(ex&&x.id===ex))return;t+=x.t==='out'?x.a:-x.a});return t}
function endEdit(){editId=null;$('save').textContent='Add entry';$('ecancel').hidden=true;$('amt').value='';$('note').value='';$('lwho').value='';$('ldue').value='';$('date').value=today();$('emsg').textContent='';dateLimits()}
function err(m){$('emsg').textContent=m}
$('date').value=today();
$('ecancel').onclick=function(){endEdit();fillCats()};
function unlink(x){
 if(x.dl)debts=debts.filter(function(d){return String(d.id)!==String(x.dl)});
 if(x.pl){var d=findDebt(x.pl);if(d&&d.pays){d.pays=d.pays.filter(function(p){return p.eid!==x.id});if(d.a-paidOf(d)>0.005){d.p=false;d.pd=''}}}
 dsave();
}
function dateLimits(){var t=today();$('date').max=t;$('date').min=editId?'':addDays(t,-BACK);$('xd').min=t}
function addEntry(t,a,c,n,d,extra){var e={id:Date.now()+Math.random(),t:t,a:a,c:c,n:n||'',d:d||today(),tm:hm()};if(extra)Object.keys(extra).forEach(function(k){e[k]=extra[k]});if(!e.w&&!e.ob&&!e.tr&&XM.accts.length)e.w=defW();items.unshift(e);save();return e}
function fixed(x){return !!(x.dl||x.pl||x.ob||x.tr)}
function entryById(id){return items.filter(function(y){return String(y.id)===String(id)})[0]}
function delEntry(id){
 var x=entryById(id);if(!x)return;
 if(x.t==='out'&&(x.c==='Savings'||x.c==='Investment')&&fundTotal(x.c,x.id)<-0.005){alert('Deleting this would leave '+x.c.toLowerCase()+' below zero, because of withdrawals already recorded. Delete those withdrawals first.');return}
 if(x.dl){var ld=findDebt(x.dl);if(ld&&ld.lent&&ld.pays&&ld.pays.length){alert('Some of this money has already been paid back. Delete those repayment entries first, then delete this one.');return}}
 var msg='Delete this entry ('+x.c+', '+CUR+fmt(x.a)+')?';
 if(x.dl)msg+=' The '+(x.lg?'record under Owed to me':'loan recorded')+' in Debts will be removed too.';
 if(x.pl)msg+=' The payment recorded against the debt will be removed too.';
 if(x.tr)msg+=' The matching entry in the other profile is not removed. Delete it there too if needed.';
 if(!ask(msg))return;
 unlink(x);items=items.filter(function(y){return y!==x});
 if(editId&&editId===x.id){endEdit();fillCats()}
 save();if(x.t==='out')checkBudget(x.c,x.d.slice(0,7),true);renderAll();
}
function startEdit(id){
 var x=entryById(id);if(!x)return;
 if(fixed(x)){alert('This entry is linked to a debt, an opening balance or a transfer. To change it, delete it and add it again.');return}
 showPage('home');editId=x.id;dateLimits();setType(x.t);fillCats(x.c);fillAcc(x.w&&acctById(x.w)?x.w:'');
 $('amt').value=x.a;$('note').value=x.n||'';$('date').value=x.d;$('save').textContent='Save changes';$('ecancel').hidden=false;$('amt').focus();window.scrollTo({top:0,behavior:'smooth'});
}
$('save').onclick=function(){
 err('');
 var a=cents(parseFloat($('amt').value)),c=$('cat').value;
 if(!(a>=0.01)){$('amt').focus();$('amt').placeholder='Enter an amount of 0.01 or more';return}
 if(c==='__new'||!c){$('ncat').focus();return}
 var t0=today(),dv=$('date').value||t0,old=editId?entryById(editId):null;
 if(dv>t0){err('You cannot record an entry for a future date.');return}
 if(dv<addDays(t0,-BACK)&&!(old&&old.d===dv)){err('You can only record entries up to '+BACK+' days back.');return}
 var isLoan=type==='in'&&c==='Loan',isLend=type==='out'&&c==='Money lent',isLink=(type==='out'&&c==='Debt')||(type==='in'&&c==='Debt repayment'),who='',ds=null;
 if(isLoan||isLend){who=$('lwho').value.trim();if(!who){err(isLend?'Enter who you are lending to.':'Enter who gave you the loan.');$('lwho').focus();return}}
 if(isLink){
  ds=findDebt($('dsel').value);
  if(!ds){err(type==='out'?'Choose the debt you are clearing. Add the debt first if it is not listed.':'Choose who is paying you back. Add the debt first if it is not listed.');return}
  var left=ds.a-paidAmt(ds);if(a>left+0.005){err('That is more than the '+CUR+fmt(left)+' still '+(ds.k==='owe'?'owed to ':'owed by ')+ds.w+'.');return}
 }
 if(type==='in'&&(c==='Savings'||c==='Investment')){var tot=fundTotal(c,editId);if(a>tot+0.005){err('You only have '+CUR+fmt(Math.max(tot,0))+' in '+c.toLowerCase()+'.');return}}
 if(old&&old.t==='out'&&(old.c==='Savings'||old.c==='Investment')&&(c!==old.c||type!=='out'||a<old.a)&&fundTotal(old.c,old.id)+(type==='out'&&c===old.c?a:0)<-0.005){err('That would leave '+old.c.toLowerCase()+' below zero because of withdrawals already recorded.');return}
 var e={t:type,a:a,c:c,n:$('note').value.trim(),d:dv},x,oldC=null,oldM=null,back=!editId&&dv!==t0,wv=XM.accts.length?$('acc').value:'';
 if(editId){
  x=old;if(!x){endEdit();return}
  oldC=x.c;oldM=x.d.slice(0,7);x.t=e.t;x.a=e.a;x.c=e.c;x.n=e.n;x.d=e.d;if(XM.accts.length){if(wv)x.w=wv;else delete x.w}
 }else{e.id=Date.now()+Math.random();e.tm=hm();if(wv)e.w=wv;items.unshift(e);x=e}
 if(isLoan){var debt={id:Date.now()+Math.random(),k:'owe',w:who,a:a,n:x.n||'Loan',d:$('ldue').value,p:false,eid:x.id};debts.unshift(debt);x.dl=debt.id}
 if(isLend){var lent={id:Date.now()+Math.random(),k:'owed',w:who,a:a,n:x.n||'Money lent',d:$('ldue').value,p:false,eid:x.id,lent:1};if(wv)lent.aw=wv;debts.unshift(lent);x.dl=lent.id;x.lg=1}
 if(isLink){ds.pays=ds.pays||[];ds.pays.push({a:a,d:x.d,eid:x.id});x.pl=ds.id;if(ds.lent)x.lg=1;if(ds.a-paidOf(ds)<=0.005){ds.p=true;ds.pd=x.d}}
 viewM=x.d.slice(0,7);
 if(editId){endEdit();fillCats()}else{$('amt').value='';$('note').value='';$('lwho').value='';$('ldue').value='';$('date').value=today()}
 setType('in');fillCats();if(wv){XM.last=wv;xsave()}fillAcc();
 save();dsave();renderAll();onCat();
 if(oldC&&(oldC!==x.c||oldM!==viewM))checkBudget(oldC,oldM,true);
 if(x.t==='out')checkBudget(x.c,viewM,false);
 if(back)toast('Saved','Added to '+x.d+'. You can find it in Summary.');
};
$('reset').onclick=function(){if(items.length&&ask('Delete ALL entries for this profile?')){items=[];save();flags={};jset(FK,flags);renderAll()}};

/* budgets */
function fillBCats(){
 var old=$('bcat').value,l=allCats('out');
 Object.keys(budgets).forEach(function(k){if(l.indexOf(k)<0)l.push(k)});
 $('bcat').innerHTML=l.map(function(c){return '<option'+(c===old?' selected':'')+'>'+esc(c)+'</option>'}).join('');
}
$('bsave').onclick=function(){
 var v=cents(parseFloat($('bamt').value));if(!(v>=0.01)){$('bamt').focus();return}
 var c=$('bcat').value;budgets[c]=v;bsaveB();checkBudget(c,today().slice(0,7),true);$('bamt').value='';renderAll();
};
function lvA(v){return v<=AT[0]?1:v<=AT[1]?2:v<=AT[2]?3:4}
function lvP(r){return r<=0.25?1:r<=0.5?2:r<=0.75?3:4}
function lgd(a){return a.map(function(s,i){return '<span class="dot" style="background:var(--c'+(i+1)+')"></span>'+s}).join(' &nbsp; ')}
function rb(by){
 fillBCats();
 var ks=Object.keys(budgets);
 $('lgb').innerHTML=lgd(['25% or less','up to 50%','up to 75%','above 75%']);
 $('blist').innerHTML=ks.length?ks.map(function(k){
  var b=budgets[k],sp=by[k]||0,r=sp/b,lv=lvP(r);
  return '<div class="row"><span><b>'+esc(k)+'</b><small>'+CUR+fmt(sp)+' of '+CUR+fmt(b)+' · '+(sp>b?CUR+fmt(sp-b)+' over':CUR+fmt(b-sp)+' left')+'</small></span><span style="color:var(--c'+lv+')"><b>'+Math.round(r*100)+'%</b><button aria-label="Remove budget" data-bd="'+esc(k)+'">×</button></span><div class="track"><i class="l'+lv+'" style="width:'+Math.min(100,Math.round(r*100))+'%"></i></div></div>';
 }).join(''):'<p class="empty">No budgets yet. Pick a category and set a limit above.</p>';
 document.querySelectorAll('[data-bd]').forEach(function(b){b.onclick=function(){var k=b.dataset.bd;if(!ask('Remove the budget for "'+k+'"?'))return;delete budgets[k];bsaveB();renderAll()}});
}

/* ---------- home: render ---------- */
function wkStart(s){var p=s.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
function wkEnd(d){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+6)}
function wkLabel(d){var f=function(x){return x.toLocaleDateString('en-GB',{day:'numeric',month:'short'})};return f(d)+' to '+f(wkEnd(d))}
function wkGroup(arr){var g={};arr.forEach(function(x){var d=wkStart(x.d),k=dstr(d.getTime());if(!g[k])g[k]={d:d,inc:0,exp:0};if(x.t==='in')g[k].inc+=x.a;else g[k].exp+=x.a});return Object.keys(g).sort().map(function(k){return g[k]})}
function rh(){return '<div class="rw rh"><span></span><span>In ('+esc(CUR)+')</span><span>Out ('+esc(CUR)+')</span></div>'}
function rw(l,i,o,c,a){return '<div'+(a?' '+a:'')+' class="rw'+(c?' '+c:'')+'"><span>'+l+'</span><span class="in">+'+fmt(i)+'</span><span class="out">-'+fmt(o)+'</span></div>'}
function lname(x){var id=x.dl||x.pl;if(!id)return '';var d=findDebt(id);return d?d.w:''}
function dshort(s){var p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
function eRow(x,btns){var ln=lname(x);return '<div class="row"><span>'+esc(x.c)+(ln?' · '+esc(ln):'')+(x.n?' · '+esc(x.n):'')+'<small>'+x.d+(x.tm?' · '+esc(x.tm):'')+anx(x)+'</small></span><span class="'+(x.t==='in'?'in':'out')+'"><b>'+(x.t==='in'?'+':'-')+fmt(x.a)+'</b>'+(btns?'<button class="pd" data-e="'+x.id+'">Edit</button><button aria-label="Delete entry" data-id="'+x.id+'">×</button>':'')+'</span></div>'}
function bindEntryBtns(root){
 document.querySelectorAll(root+' [data-id]').forEach(function(b){b.onclick=function(){delEntry(b.dataset.id)}});
 document.querySelectorAll(root+' [data-e]').forEach(function(b){b.onclick=function(){startEdit(b.dataset.e)}});
}
/* Savings, Investment and lent money are moved, not spent or earned: they stay in the balance but out of the money in and money out totals */
function fundx(x){return x.c==='Savings'||x.c==='Investment'}
function movedx(x){return !!x.lg||fundx(x)}
function tally(arr){
 var o={inc:0,exp:0,ob:0,fund:0,sv:0,lo:0,lb:0,by:dict(),all:dict()};
 arr.forEach(function(x){
  if(x.ob){o.ob+=x.a;return}
  if(x.t==='out')o.all[x.c]=(o.all[x.c]||0)+x.a;
  if(x.lg){if(x.t==='out')o.lo+=x.a;else o.lb+=x.a;o.fund+=x.t==='out'?x.a:-x.a}
  else if(fundx(x)){o.sv+=x.t==='out'?x.a:-x.a;o.fund+=x.t==='out'?x.a:-x.a}
  else if(x.t==='in')o.inc+=x.a;
  else{o.exp+=x.a;o.by[x.c]=(o.by[x.c]||0)+x.a}
 });
 return o;
}
function fundLine(o){
 var p=[],f=cents(o.sv),lo=cents(o.lo),lb=cents(o.lb);
 if(f)p.push((f>0?'Moved to savings and investment: ':'Taken out of savings and investment: ')+CUR+fmt(Math.abs(f)));
 if(lo)p.push('Money lent out: '+CUR+fmt(lo));
 if(lb)p.push('Paid back to you: '+CUR+fmt(lb));
 return p.join(' · ');
}
/* balance carried forward: everything recorded before a given date */
function bfBefore(d){var s=0;items.forEach(function(x){if(x.d<d)s+=x.t==='in'?x.a:-x.a});return cents(s)}
function hasBefore(d){return items.some(function(x){return x.d<d})}
function render(){
 var t=today(),cm=t.slice(0,7),ms={};ms[cm]=1;items.forEach(function(x){ms[x.d.slice(0,7)]=1});
 if(!ms[viewM])viewM=cm;
 $('mon').innerHTML=Object.keys(ms).sort().reverse().map(function(k){return '<option value="'+k+'"'+(k===viewM?' selected':'')+'>'+monthName(k)+'</option>'}).join('');
 $('ttl').textContent='Balance for '+$('mon').options[$('mon').selectedIndex].text;
 var tl=tally(items.filter(function(x){return x.d.slice(0,7)===viewM})),inc=tl.inc,exp=tl.exp,ob=tl.ob,by=tl.by,fl=fundLine(tl);
 $('inc').textContent=fmt(inc);$('exp').textContent=fmt(exp);
 var m0=viewM+'-01',bf=bfBefore(m0),b=cents(bf+inc+ob-exp-tl.fund);
 $('bal').textContent=money(b);$('bal').className='bal '+(b<0?'out':'');
 $('fundline').textContent=fl;$('fundline').hidden=!fl;
 $('runbal').innerHTML=hasBefore(m0)?'Brought forward from earlier months: <b class="sb'+(bf<0?' out':'')+'">'+money(bf)+'</b>':'';
 $('lgm').innerHTML=lgd(['up to '+CUR+fmtT(AT[0]),'up to '+CUR+fmtT(AT[1]),'up to '+CUR+fmtT(AT[2]),'above '+CUR+fmtT(AT[2])]);
 var keys=Object.keys(by).sort(function(a,c){return by[c]-by[a]});
 $('bars').innerHTML=keys.length?keys.map(function(k){return '<div class="bar">'+esc(k)+' · '+CUR+fmt(by[k])+'<i class="l'+lvA(by[k])+'" style="width:'+Math.round(by[k]/exp*100)+'%"></i></div>'}).join(''):'<p class="empty">Add a spending entry to see your breakdown.</p>';
 rb(tl.all);
 var pm=(function(){var p=viewM.split('-'),d=new Date(+p[0],+p[1]-2,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)})(),lim=viewM===cm?+t.slice(8):31,pe=0,lb=viewM===cm?'the same days last month':'the month before',cp=$('cmp');
 items.forEach(function(x){if(x.t==='out'&&!x.ob&&!movedx(x)&&x.d.slice(0,7)===pm&&+x.d.slice(8)<=lim)pe+=x.a});
 if(!pe&&!exp)cp.textContent='';
 else if(!pe)cp.textContent='No money out was recorded last month to compare with.';
 else if(Math.abs(exp-pe)<0.005)cp.textContent='Money out is the same as '+lb+'.';
 else cp.textContent='Money out is '+CUR+fmt(Math.abs(exp-pe))+' ('+Math.round(Math.abs(exp-pe)/pe*100)+'%) '+(exp<pe?'lower':'higher')+' than '+lb+'.';
 var wk0=wkStart(t),wkDays=[],wkL='',wkI=0,wkO=0;
 for(var di=0;di<7;di++)wkDays.push(dstr(new Date(wk0.getFullYear(),wk0.getMonth(),wk0.getDate()+di).getTime()));
 wkDays.forEach(function(dd){
  if(dd>t){wkL+='<div class="rw fut"><span>'+dlab(dd)+'</span><span>–</span><span>–</span></div>';return}
  var q=dayTot(dd);wkI+=q.i;wkO+=q.o;wkL+=rw(dlab(dd)+(dd===t?' (today)':''),q.i,q.o,(dd===t?'td ':'')+'tap','data-day="'+dd+'" role="button" tabindex="0" aria-label="Open '+dlab(dd)+' in Summary"');
 });
 $('days').innerHTML=rh()+wkL+rw('Week total',wkI,wkO,'tt')+'<p class="empty" style="margin-top:6px">'+(wkDays[0].slice(0,7)!==wkDays[6].slice(0,7)?'This week crosses two months, so its total can differ from the By week list below, which only counts days in this month. ':'')+'Monday to Sunday. Tap a day to see its entries. Earlier weeks are in Summary. Savings, investment and money you lend are not counted as spending.</p>';
 document.querySelectorAll('#days [data-day]').forEach(function(r){
  r.onclick=function(){openDay(r.dataset.day)};
  r.onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openDay(r.dataset.day)}};
 });
 var cs=wkStart(cm+'-01'),me=monthEnd(cm),wh='';
 while(dstr(cs.getTime())<=me){
  var a0=dstr(cs.getTime()),a1=dstr(wkEnd(cs).getTime()),c0=a0<cm+'-01'?cm+'-01':a0,c1=a1>me?me:a1,wi=0,wo=0;
  items.forEach(function(x){if(x.d>=c0&&x.d<=c1&&!x.ob&&!movedx(x)){if(x.t==='in')wi+=x.a;else wo+=x.a}});
  wh=rw(dshort(c0)+(c0!==c1?' to '+dshort(c1):''),wi,wo)+wh;cs=new Date(cs.getFullYear(),cs.getMonth(),cs.getDate()+7);
 }
 $('weeks').innerHTML=rh()+wh+'<p class="empty" style="margin-top:6px">Weeks run Monday to Sunday, cut to the days inside the current month.</p>';
 var tc=tally(items.filter(function(x){return x.d.slice(0,7)===cm})),cbf=bfBefore(cm+'-01'),cbal=cents(cbf+tc.inc+tc.ob-tc.exp-tc.fund);
 $('mtot').innerHTML=rh()+rw(monthName(cm),tc.inc,tc.exp)+'<p class="empty" style="margin-top:6px">Balance: <b class="sb '+(cbal<0?'out':'')+'">'+money(cbal)+'</b>'+(hasBefore(cm+'-01')?' (includes <b class="sb">'+money(cbf)+'</b> brought forward)':'')+(fundLine(tc)?'. '+esc(fundLine(tc)):'')+'</p>';
 var te=items.filter(function(x){return x.d===t});
 $('list').innerHTML=te.length?te.map(function(x){return eRow(x,true)}).join(''):'<p class="empty">No entries today.</p>';
 bindEntryBtns('#list');dateLimits();
}
$('mon').onchange=function(){viewM=this.value;render()};
function openDay(d){
 document.querySelector('#sk button[data-k="d"]').click();
 $('sdate').value=d;
 showPage('sum');
}

/* ---------- summary page ---------- */
var sk='d';
function sumRange(){
 if(sk==='d'){var d=$('sdate').value||today();return [d,d,'Day: '+dlab(d)+' '+d.slice(0,4)]}
 if(sk==='w'){var s=wkStart($('sdate').value||today());return [dstr(s.getTime()),dstr(wkEnd(s).getTime()),'Week: '+wkLabel(s)]}
 if(sk==='r'){var f=$('sfrom').value||today().slice(0,7)+'-01',e=$('sto').value||today();if(f>e){var z=f;f=e;e=z}return [f,e,'Range: '+dshort(f)+' '+f.slice(0,4)+' to '+dshort(e)+' '+e.slice(0,4)]}
 var m=$('smonth').value||today().slice(0,7);return [m+'-01',monthEnd(m),'Month: '+monthName(m)];
}
function sumData(from,to){
 var mi=items.filter(function(x){return x.d>=from&&x.d<=to}).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0}),tl=tally(mi);
 return {mi:mi,inc:tl.inc,exp:tl.exp,ob:tl.ob,by:tl.by,fund:tl.fund,sv:tl.sv,lo:tl.lo,lb:tl.lb};
}

/* Summary entries: show a short list first, with buttons to show more.
   Daily: 10 entries. Weekly: first day, then next day or all. Monthly or a range: first day of week 1,
   then the rest of that week, the next week, or every week. Days with no entries are skipped. */
var SX={key:'',all:false,days:1,weeks:1,open:{}};
function sxReset(key){SX={key:key,all:false,days:1,weeks:1,open:{}}}
function sxBtn(a,t){return '<button class="ghost" data-sx="'+a+'">'+esc(t)+'</button>'}
function sxN(n){return n+(n===1?' entry':' entries')}
function sxDayGroups(mi){
 var g=dict(),o=[];
 mi.forEach(function(x){if(!g[x.d]){g[x.d]={d:x.d,items:[]};o.push(x.d)}g[x.d].items.push(x)});
 return o.sort().map(function(k){return g[k]});
}
function sxCount(gs){return gs.reduce(function(s,g){return s+g.items.length},0)}
function sxDay(g){
 var i=0,o=0;
 g.items.forEach(function(x){if(x.ob||movedx(x))return;if(x.t==='in')i+=x.a;else o+=x.a});
 return '<div class="gh">'+dlab(g.d)+' · In '+fmt(i)+' · Out '+fmt(o)+'</div><div>'+g.items.map(function(x){return eRow(x,true)}).join('')+'</div>';
}
function sxHtml(d,r){
 var key=sk+'|'+r[0]+'|'+r[1];
 if(SX.key!==key)sxReset(key);
 var mi=d.mi,h='',more='',less='';
 if(!mi.length)return '<p class="empty">No entries in this period.</p>';
 if(sk==='d'){
  var LIM=10,shown=SX.all?mi:mi.slice(0,LIM);
  h=shown.map(function(x){return eRow(x,true)}).join('');
  if(mi.length>LIM){
   if(SX.all)less=sxBtn('less','Show fewer entries');
   else more=sxBtn('all','Show the other '+sxN(mi.length-LIM));
  }
 }else{
  var dg=sxDayGroups(mi);
  if(sk==='w'){
   var n=SX.all?dg.length:Math.min(SX.days,dg.length),left=dg.length-n;
   h=dg.slice(0,n).map(sxDay).join('');
   if(left>0){
    more=sxBtn('day','Show '+dlab(dg[n].d)+' ('+sxN(dg[n].items.length)+')');
    if(left>1)more+=sxBtn('all','Show all entries ('+sxN(sxCount(dg.slice(n)))+' more)');
   }
   if(SX.all||SX.days>1)less=sxBtn('less','Show less');
  }else{
   var wm=dict(),wo=[],firstK=dstr(wkStart(r[0]).getTime());
   dg.forEach(function(g){var k=dstr(wkStart(g.d).getTime());if(!wm[k]){wm[k]={k:k,days:[]};wo.push(k)}wm[k].days.push(g)});
   var wg=wo.sort().map(function(k){return wm[k]});
   var wnum=function(w){return Math.round(daysTo(firstK,w.k)/7)+1};
   var wrange=function(w){var a=w.k,b=dstr(wkEnd(wkStart(w.k)).getTime());if(a<r[0])a=r[0];if(b>r[1])b=r[1];return dshort(a)+(a!==b?' to '+dshort(b):'')};
   var wn=SX.all?wg.length:Math.min(SX.weeks,wg.length),hidden=wn<wg.length;
   wg.slice(0,wn).forEach(function(w){
    var open=SX.all||!!SX.open[w.k]||w.days.length<2;
    h+='<div class="gh" style="color:var(--ink);font-size:15px;margin-top:16px">Week '+wnum(w)+' · '+esc(wrange(w))+'</div>';
    h+=(open?w.days:w.days.slice(0,1)).map(sxDay).join('');
    if(!open){hidden=true;h+=sxBtn('open|'+w.k,'Show the rest of week '+wnum(w)+' ('+sxN(sxCount(w.days.slice(1)))+' more)')}
   });
   if(wn<wg.length)more+=sxBtn('nextwk','Show week '+wnum(wg[wn])+' ('+esc(wrange(wg[wn]))+')');
   if(hidden&&wg.length>1)more+=sxBtn('all','Show all entries for '+(sk==='r'?'this range':'the month'));
   if(SX.all||SX.weeks>1||Object.keys(SX.open).length)less=sxBtn('less','Show less');
  }
 }
 return h+(more||less?'<div>'+more+less+'</div>':'');
}
function bindSx(){
 document.querySelectorAll('#slist [data-sx]').forEach(function(b){b.onclick=function(){
  var p=b.dataset.sx.split('|'),a=p[0];
  if(a==='all')SX.all=true;
  else if(a==='day')SX.days++;
  else if(a==='nextwk')SX.weeks++;
  else if(a==='open')SX.open[p[1]]=true;
  else sxReset(SX.key);
  rsum();
 }});
}
function rsum(){
 var r=sumRange(),d=sumData(r[0],r[1]),cf=sk==='m'||sk==='r',bf=cf?bfBefore(r[0]):0,fl=fundLine(d);
 $('srange').textContent=r[2];
 $('sin').textContent=fmt(d.inc);$('sout').textContent=fmt(d.exp);
 $('sfund').textContent=fl;$('sfund').hidden=!fl;
 $('sbf').hidden=!(cf&&hasBefore(r[0]));$('sbfv').textContent=money(bf);
 $('sbal').textContent=money(bf+d.inc+d.ob-d.exp-d.fund);
 var keys=Object.keys(d.by).sort(function(a,b){return d.by[b]-d.by[a]});
 $('sbars').innerHTML=keys.length?keys.map(function(k){return '<div class="bar">'+esc(k)+' · '+CUR+fmt(d.by[k])+'<i class="l'+lvA(d.by[k])+'" style="width:'+Math.round(d.by[k]/d.exp*100)+'%"></i></div>'}).join(''):'<p class="empty">No spending in this period.</p>';
 $('slist').innerHTML=sxHtml(d,r);
 bindEntryBtns('#slist');bindSx();
 rq();
}
function sumText(){
 var r=sumRange(),d=sumData(r[0],r[1]),cf=sk==='m'||sk==='r',bf=cf?bfBefore(r[0]):0,fl=fundLine(d),L=['SUMMARY - '+r[2],'Exported: '+today(),'','Money in: '+CUR+fmt(d.inc),'Money out: '+CUR+fmt(d.exp)].concat(fl?[fl]:[],d.ob?['Opening balance: '+CUR+fmt(d.ob)]:[],cf&&hasBefore(r[0])?['Brought forward from earlier months: '+money(bf)]:[],['Balance: '+money(bf+d.inc+d.ob-d.exp-d.fund),'']);
 var keys=Object.keys(d.by).sort(function(a,b){return d.by[b]-d.by[a]});
 if(keys.length){L.push('Spending by category:');keys.forEach(function(k){L.push('- '+k+': '+CUR+fmt(d.by[k]))});L.push('')}
 if(d.mi.length){L.push('Entries:');d.mi.forEach(function(x){var a=x.w&&acctById(x.w);L.push(x.d+(x.tm?' '+x.tm:'')+' | '+(x.t==='in'?'Received':'Spent')+' | '+x.c+(x.n?' | '+x.n:'')+(a?' | '+a.name:'')+' | '+CUR+fmt(x.a))})}
 return L.join('\n');
}
document.querySelectorAll('#sk button').forEach(function(b){b.onclick=function(){
 sk=b.dataset.k;document.querySelectorAll('#sk button').forEach(function(x){x.classList.toggle('on',x===b)});
 $('sdate').hidden=sk==='m'||sk==='r';$('smonth').hidden=sk!=='m';$('srng').hidden=sk!=='r';
 $('sdh').textContent=sk==='d'?'Pick the day.':sk==='w'?'Pick any date in the week you want.':sk==='r'?'Pick the first and last day.':'Pick the month.';
 rsum();
}});
$('sdate').value=today();$('smonth').value=today().slice(0,7);
$('sdate').onchange=rsum;$('smonth').onchange=rsum;
function copyText(t,el){
 function ok(){el.textContent='Copied.'}
 function fb(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){el.textContent='Could not copy. Try Share instead.'}a.remove()}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();
}
$('sucp').onclick=function(){copyText(sumText(),$('sumsg'))};
$('sush').onclick=function(){if(navigator.share)navigator.share({title:'Summary',text:sumText()}).catch(function(){});else $('sumsg').textContent='Sharing is not available here. Use Copy instead.'};
$('suxl').onclick=function(){var r=sumRange();expo(r[2],r[0],r[1],'summary-'+r[0]+(r[0]!==r[1]?'-to-'+r[1]:''),'sumsg')};
function fillYears(){
 var ys={},cy=today().slice(0,4);ys[cy]=1;
 items.forEach(function(x){ys[x.d.slice(0,4)]=1});
 debts.forEach(function(x){ys[dstr(x.id).slice(0,4)]=1;(x.pays||[]).forEach(function(p){if(p.d)ys[p.d.slice(0,4)]=1})});
 var sel=$('pyr'),old=sel.value||cy;
 sel.innerHTML=Object.keys(ys).sort().reverse().map(function(y){return '<option'+(y===old?' selected':'')+'>'+y+'</option>'}).join('');
}
$('pxl').onclick=function(){
 var y=$('pyr').value,p=$('pper').value;
 var r={q1:['01-01','03-31','Quarter 1'],q2:['04-01','06-30','Quarter 2'],q3:['07-01','09-30','Quarter 3'],q4:['10-01','12-31','Quarter 4'],h1:['01-01','06-30','First half'],h2:['07-01','12-31','Second half'],y:['01-01','12-31','Full year']}[p];
 expo(r[2]+' '+y,y+'-'+r[0],y+'-'+r[1],'statement-'+y+'-'+p,'pmsg');
};

/* ---------- savings & investment ---------- */
function fundPage(id,cat,title,noun){
 $('pg-'+id).innerHTML='<div class="card"><h2>'+title+'</h2><div class="bal" id="'+id+'T" style="cursor:default">0.00</div><div class="sub"><div><small>Added in total</small><b class="in" id="'+id+'I">0.00</b></div><div><small>Taken out in total</small><b class="out" id="'+id+'O">0.00</b></div></div><div class="pf"><button class="pd" id="'+id+'A">Add to '+noun+'</button><button class="pd" id="'+id+'W">Withdraw</button><button class="pd" id="'+id+'P">Opening amount</button></div><p class="empty" style="margin-top:8px">Linked to the '+cat+' category. Money out to '+cat+' adds to this, and money in from '+cat+' is taken off it. "Opening amount" is what you already had before using this app.</p></div><div class="card"><h2>History</h2><div id="'+id+'L"></div></div>';
 $(id+'A').onclick=function(){goAdd('out',cat)};
 $(id+'W').onclick=function(){goAdd('in',cat)};
 $(id+'P').onclick=function(){
  var v=prompt('How much '+noun+' did you already have before using Cedi Tracker? Enter 0 to clear it.',OPEN[cat]||'');
  if(v===null)return;v=cents(parseFloat(v));if(!(v>=0))return;
  var rest=fundTotal(cat)-(OPEN[cat]||0);
  if(rest+v<-0.005){alert('That would leave '+noun+' below zero because of withdrawals already recorded.');return}
  if(v>0)OPEN[cat]=v;else delete OPEN[cat];osave();renderAll();
 };
}
function goAdd(t,cat){showPage('home');if(editId)endEdit();setType(t);fillCats(cat);$('date').value=today();$('amt').focus()}
function rf(id,cat){
 var op=OPEN[cat]||0,ins=op,outs=0,rows=[];
 items.forEach(function(x){if(x.c!==cat)return;if(x.t==='out')ins+=x.a;else outs+=x.a;rows.push(x)});
 rows.sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0});
 $(id+'T').textContent=money(ins-outs);$(id+'I').textContent=fmt(ins);$(id+'O').textContent=fmt(outs);
 var h=rows.map(function(x){var a=x.t==='out';return '<div class="row"><span>'+(a?'Added':'Withdrawn')+(x.n?' · '+esc(x.n):'')+'<small>'+x.d+(x.tm?' · '+esc(x.tm):'')+'</small></span><span class="'+(a?'in':'out')+'"><b>'+(a?'+':'-')+fmt(x.a)+'</b></span></div>'}).join('');
 if(op)h+='<div class="row"><span>Opening amount<small>Before using the app</small></span><span class="in"><b>+'+fmt(op)+'</b></span></div>';
 $(id+'L').innerHTML=h||'<p class="empty">Nothing recorded yet.</p>';
}
fundPage('sav','Savings','Savings','savings');
fundPage('inv','Investment','Investment','investment');

/* ---------- debts ---------- */
var dtype='owe',editDebt=null,sel={},cur=null;
document.querySelectorAll('#dseg button').forEach(function(b){b.onclick=function(){setDtype(b.dataset.d)}});
function setDtype(k){dtype=k;document.querySelectorAll('#dseg button').forEach(function(x){x.classList.toggle('on',x.dataset.d===k)});$('dsrcbox').hidden=k!=='owed';dHelp()}
function endDebtEdit(){editDebt=null;$('dsave').textContent='Add debt';$('dcancel').hidden=true;$('dwho').value='';$('damt').value='';$('dnote').value='';$('ddue').value='';$('dsrc').value='svc';$('dsrc').disabled=false}
$('dcancel').onclick=endDebtEdit;
$('dsave').onclick=function(){
 var a=cents(parseFloat($('damt').value)),w=$('dwho').value.trim();
 if(!w){$('dwho').focus();$('dwho').placeholder='Enter a name';return}
 if(!(a>=0.01)){$('damt').focus();$('damt').placeholder='Enter an amount of 0.01 or more';return}
 if(editDebt){
  var ok=true;
  debts.forEach(function(x){if(x.id===editDebt){
   var pd=paidAmt(x);
   if(x.lent&&x.eid&&(Math.abs(a-x.a)>0.004||dtype!==x.k)){ok=false;alert('The amount of money you lent cannot be changed here, because it matches an entry on Home. Delete that entry on Home and add it again.');return}
   if(a<pd-0.005){ok=false;$('damt').value='';$('damt').placeholder='Cannot be less than paid so far ('+fmt(pd)+')';return}
   if(x.d!==$('ddue').value){x.r={};x.cn='';x.rn=0}
   x.k=dtype;x.w=w;x.a=a;x.n=$('dnote').value.trim();x.d=$('ddue').value;
   if(!x.eid){
    var wasL=!!x.lent,isL=dtype==='owed'&&$('dsrc').value==='lent';
    if(isL)x.lent=1;else delete x.lent;
    if(wasL!==isL){items.forEach(function(y){if(y.t==='in'&&String(y.pl)===String(x.id)){if(isL)y.lg=1;else delete y.lg}});save()}
   }
   if(pd>0&&a-pd<=0.005){x.p=true;x.pd=x.pd||today()}else if(a-pd>0.005){x.p=false;x.pd=''}
  }});
  if(!ok){$('damt').focus();return}
  endDebtEdit();
 }else{var nd={id:Date.now()+Math.random(),k:dtype,w:w,a:a,n:$('dnote').value.trim(),d:$('ddue').value,p:false};if(dtype==='owed'&&$('dsrc').value==='lent')nd.lent=1;debts.unshift(nd)}
 $('dwho').value='';$('damt').value='';$('dnote').value='';$('ddue').value='';$('dsrc').value='svc';dsave();renderAll();
};
function plist(x){
 return (x.pays&&x.pays.length)?'<div class="pl">'+x.pays.map(function(p,i){
  return '<div><span>'+(p.d||'')+' · '+(x.k==='owe'?'Paid':'Received')+' '+CUR+fmt(p.a)+'</span>'+(p.eid?(x.k==='owed'?'<span><button data-dp="'+x.id+'|'+i+'" aria-label="Remove payment">×</button></span>':'<span></span>'):'<span><button class="pd" data-ep="'+x.id+'|'+i+'">Edit</button><button data-dp="'+x.id+'|'+i+'" aria-label="Remove payment">×</button></span>')+'</div>';
 }).join('')+'</div>':'';
}
/* money received on a debt owed to me goes into the balance as a linked entry. Lent money is kept out of the income totals; payment for work or services counts as income */
function owedBack(x,v){
 var ex={pl:x.id};
 if(x.lent)ex.lg=1;
 if(XM.accts.length&&x.aw&&acctById(x.aw))ex.w=x.aw;
 return addEntry('in',v,'Debt repayment','From '+x.w,today(),ex);
}
function owedToast(x,v){toast('Money received',CUR+fmt(v)+' from '+x.w+' was added to your balance'+(x.lent?'. It is not counted as income.':' as money in.'))}
function dHelp(){
 $('dhelp').textContent=dtype==='owed'?'Use this for money you are owed for work or services. When you record a payment or tap Pay in full, the money is added to your balance, counts as money in and counts towards tithe. If you lent someone money, record it on Home instead: choose Spent, then Money lent. That takes the money out of your balance, adds it here, and puts it back when they pay, without counting it as spending or income.':'Use this for money you owe that did not come in as cash. If someone lent you money, record it on Home: choose Received, then Loan.';
}
function rd(){
 dHelp();
 var list=debts.slice().sort(function(a,b){if(a.p!==b.p)return a.p?1:-1;if(a.d&&b.d)return a.d<b.d?-1:a.d>b.d?1:0;if(a.d)return -1;if(b.d)return 1;return 0});
 var o=0,m=0,ids={};
 debts.forEach(function(x){ids[x.id]=1;if(!x.p){var r=x.a-paidAmt(x);if(x.k==='owe')o+=r;else m+=r}});
 Object.keys(sel).forEach(function(k){if(!debts.some(function(x){return String(x.id)===k}))delete sel[k]});
 $('oweT').textContent=CUR+fmt(o);$('owedT').textContent=CUR+fmt(m);
 $('dlist').innerHTML=list.length?list.map(function(x){
  var rem=x.a-paidOf(x);
  return '<div class="row'+(x.p?' done':'')+'">'
   +'<span class="nm"><input type="checkbox" data-sel="'+x.id+'"'+(sel[x.id]?' checked':'')+' aria-label="Select for export">'+esc(x.w)+(x.n?' · '+esc(x.n):'')
   +'<small'+((!x.p&&x.d&&x.d<today())?' class="out"':'')+'>'
   +(x.p?(x.k==='owe'?'Paid off':'Paid back to me'):(x.k==='owe'?'I owe':'Owes me'))
   +(x.d&&!x.p?' · Due '+x.d+(x.d<today()?' (overdue)':''):'')
   +(paidOf(x)>0?' · Paid '+fmt(paidOf(x))+' of '+fmt(x.a):'')
   +(x.lent?' · Money I lent':'')
   +(x.ask&&!x.p&&x.ask.n<7?' · Checking each morning':'')
   +'</small></span>'
   +'<span class="'+(x.k==='owe'?'out':'in')+'"><b>'+fmt(x.p?x.a:rem)+'</b>'
   +(x.p?'<button class="pd" data-p="'+x.id+'">Undo</button>':'<button class="pd" data-p="'+x.id+'">Pay in full</button><button class="pd" data-de="'+x.id+'">Edit</button>')
   +'<button aria-label="Delete debt" data-x="'+x.id+'">×</button></span>'
   +(x.p?'':'<div class="pf"><input type="number" inputmode="decimal" min="0" step="0.01" placeholder="'+(x.k==='owe'?'Amount you paid':'Amount received')+'" aria-label="Payment amount" id="pi'+x.id+'"><button class="pd" data-pay="'+x.id+'">Record payment</button></div>')
   +plist(x)+'</div>';
 }).join(''):'<p class="empty">No debts yet. Add money you owe or are owed above.</p>';
 document.querySelectorAll('[data-sel]').forEach(function(b){b.onchange=function(){sel[b.dataset.sel]=b.checked;rs()}});
 document.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){
  var x=findDebt(b.dataset.p);if(!x)return;
  x.pays=x.pays||[];
  var back=0;
  if(!x.p){
   var r=x.a-paidOf(x);
   if(r>0){
    var pp={a:r,d:today()};
    if(x.k==='owed'){r=cents(r);if(r>=0.01){pp.a=r;pp.eid=owedBack(x,r).id;back=r}else pp=null}
    if(pp)x.pays.push(pp);
   }
   x.p=true;x.pd=today();
  }
  else{
   var lp=x.pays[x.pays.length-1];
   if(lp&&lp.eid){
    var le=entryById(lp.eid);
    if(le&&x.k!=='owed'){alert('The last payment was recorded as an entry on Home. Delete that entry on Home to undo it.');return}
    if(le){if(!confirm('Undo this payment? The money in entry that was added to your balance will be removed.'))return;items=items.filter(function(y){return y!==le});save()}
   }
   x.pays.pop();x.p=false;x.pd='';
  }
  dsave();renderAll();
  if(back)owedToast(x,back);
 }});
 document.querySelectorAll('[data-pay]').forEach(function(b){b.onclick=function(){
  var inp=$('pi'+b.dataset.pay),v=cents(parseFloat(inp.value));
  if(!(v>=0.01)){inp.focus();return}
  var x=findDebt(b.dataset.pay);if(!x)return;
  var left=x.a-paidOf(x);if(v>left)v=left;
  var pp={a:v,d:today()},back=0;
  if(x.k==='owed'){v=cents(v);if(v<0.01){inp.focus();return}pp.a=v;pp.eid=owedBack(x,v).id;back=v}
  x.pays=x.pays||[];x.pays.push(pp);
  if(x.a-paidOf(x)<=0.005){x.p=true;x.pd=today()}
  dsave();renderAll();
  if(back)owedToast(x,back);
 }});
 document.querySelectorAll('[data-ep]').forEach(function(b){b.onclick=function(){
  var q=b.dataset.ep.split('|'),x=findDebt(q[0]);if(!x)return;
  var pay=x.pays&&x.pays[+q[1]];if(!pay)return;
  var max=x.a-(paidOf(x)-pay.a),nv=cents(parseFloat(prompt('Edit payment amount (max '+CUR+fmt(max)+'):',pay.a)));
  if(!(nv>=0.01))return;if(nv>max)nv=max;pay.a=nv;
  if(x.a-paidOf(x)<=0.005){x.p=true;x.pd=x.pd||today()}else{x.p=false;x.pd=''}
  dsave();rd();
 }});
 document.querySelectorAll('[data-dp]').forEach(function(b){b.onclick=function(){
  var q=b.dataset.dp.split('|'),x=findDebt(q[0]);if(!x)return;
  var pay=x.pays[+q[1]],pe=pay&&pay.eid?entryById(pay.eid):null;
  if(!ask(pe?'Remove this payment? The money in entry that was added to your balance will be removed too.':'Remove this payment record?'))return;
  if(pe){items=items.filter(function(y){return y!==pe});save()}
  x.pays.splice(+q[1],1);if(x.p&&x.a-paidOf(x)>0.005){x.p=false;x.pd=''}
  dsave();renderAll();
 }});
 document.querySelectorAll('[data-de]').forEach(function(b){b.onclick=function(){
  var x=findDebt(b.dataset.de);if(!x)return;
  editDebt=x.id;setDtype(x.k);$('dwho').value=x.w;$('damt').value=x.a;$('dnote').value=x.n||'';$('ddue').value=x.d||'';$('dsrc').value=x.lent?'lent':'svc';$('dsrc').disabled=!!(x.lent&&x.eid);
  $('dsave').textContent='Save changes';$('dcancel').hidden=false;$('dwho').focus();$('dwho').scrollIntoView({behavior:'smooth',block:'center'});
 }});
 document.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){
  var x=findDebt(b.dataset.x);if(!x)return;
  if(!ask('Delete the debt record for '+x.w+' ('+CUR+fmt(x.a)+')?'))return;
  debts=debts.filter(function(y){return y!==x});dsave();rd();
 }});
 rs();
}

/* statements */
function groupBy(kind,filter){
 var g={},o=[];
 debts.forEach(function(x){
  if(kind&&x.k!==kind)return;if(filter&&!filter(x))return;
  var k=x.k+'|'+x.w.trim().toLowerCase();
  if(!g[k]){g[k]={kind:x.k,name:x.w.trim(),items:[]};o.push(k)}
  g[k].items.push(x);
 });
 return o.map(function(k){return g[k]});
}
function balOf(it){return it.reduce(function(s,x){return s+x.a-paidAmt(x)},0)}
function oneStmt(g){
 var L=[],tot=0,paid=0,pays=[];
 L.push(g.kind==='owe'?'ACCOUNT STATEMENT: What I owe you':'ACCOUNT STATEMENT: What you owe me');
 L.push('Name: '+g.name,'Date: '+today(),'','Amounts:');
 g.items.forEach(function(x,i){
  tot+=x.a;paid+=paidAmt(x);
  L.push((i+1)+'. '+CUR+fmt(x.a)+' - '+(x.n||'No description')+' (added '+dstr(x.id)+(x.d?', due '+x.d:'')+')');
  if(x.pays&&x.pays.length)x.pays.forEach(function(p){pays.push({d:p.d,a:p.a,n:x.n})});
  else if(x.p)pays.push({d:x.pd||'',a:x.a,n:x.n});
 });
 L.push('','Total amount: '+CUR+fmt(tot));
 if(pays.length){L.push('','Payments:');pays.forEach(function(p){L.push('- '+(p.d||'date not recorded')+': '+CUR+fmt(p.a)+(p.n?' ('+p.n+')':''))});L.push('Total paid: '+CUR+fmt(paid))}
 L.push('','BALANCE DUE: '+CUR+fmt(tot-paid));
 return L.join('\n');
}
function showStmt(gs,title){
 var t;
 if(gs.length===1&&!title)t=oneStmt(gs[0]);
 else{
  var L=['SUMMARY: '+(title||'DEBTS'),'Date: '+today(),''],ow=0,od=0,hasO=false,hasD=false;
  gs.forEach(function(g){var b=balOf(g.items);if(g.kind==='owe'){ow+=b;hasO=true}else{od+=b;hasD=true}L.push(g.name+' ('+(g.kind==='owe'?'I owe':'Owes me')+'): '+CUR+fmt(b))});
  L.push('');if(hasO)L.push('TOTAL I OWE: '+CUR+fmt(ow));if(hasD)L.push('TOTAL OWED TO ME: '+CUR+fmt(od));
  L.push('','----------------','');
  t=L.join('\n')+gs.map(oneStmt).join('\n\n----------------\n\n');
 }
 cur={gs:gs,title:title||''};$('stxt').value=t;$('smsg').textContent='';$('stmt').hidden=false;$('stmt').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function rs(){
 [['owe','sOwe'],['owed','sOwed']].forEach(function(c){
  var gs=groupBy(c[0]),h='';
  gs.forEach(function(g,i){
   var b=balOf(g.items),all=g.items.every(function(x){return sel[x.id]});
   h+='<div class="row"><span class="nm"><input type="checkbox" data-g="'+c[0]+'|'+i+'"'+(all?' checked':'')+' aria-label="Select '+esc(g.name)+'">'+esc(g.name)+'<small>'+g.items.length+(g.items.length>1?' amounts':' amount')+(b<=0.005?' · Settled':'')+'</small></span><span><b>'+fmt(b)+'</b><button class="pd" data-s="'+c[0]+'|'+i+'">Export</button></span></div>';
  });
  if(gs.length)h+='<button class="pd" style="margin-top:10px" data-s="'+c[0]+'|all">Export all</button>';
  $(c[1]).innerHTML=h||'<p class="empty">No one yet.</p>';
 });
 var n=Object.keys(sel).filter(function(k){return sel[k]}).length;
 $('selN').textContent=n?n+' debt'+(n>1?'s':'')+' selected':'Nothing selected. Tick debts above to export specific ones.';
 document.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){
  var p=b.dataset.s.split('|'),gs=groupBy(p[0]);
  if(p[1]==='all')showStmt(gs,p[0]==='owe'?'PEOPLE I OWE':'PEOPLE WHO OWE ME');else showStmt([gs[+p[1]]]);
 }});
 document.querySelectorAll('[data-g]').forEach(function(b){b.onchange=function(){
  var p=b.dataset.g.split('|'),g=groupBy(p[0])[+p[1]];if(!g)return;
  g.items.forEach(function(x){sel[x.id]=b.checked});rd();
 }});
}
$('sxsel').onclick=function(){
 var gs=groupBy(null,function(x){return sel[x.id]});
 if(!gs.length){$('selN').textContent='Tick at least one debt first.';return}
 showStmt(gs,'SELECTED DEBTS');
};
$('sxall').onclick=function(){var gs=groupBy(null);if(!gs.length){$('selN').textContent='There are no debts to export.';return}showStmt(gs,'ALL DEBTS')};
$('sxclr').onclick=function(){sel={};rd()};
$('sclose').onclick=function(){$('stmt').hidden=true};
$('scopy').onclick=function(){copyText($('stxt').value,$('smsg'))};
$('sshare').onclick=function(){if(navigator.share)navigator.share({title:'Account statement',text:$('stxt').value}).catch(function(){});else $('smsg').textContent='Sharing is not available here. Use Copy instead.'};

/* ---------- excel ---------- */
var DL={save:function(o){return new Promise(function(res,rej){try{var b=new Blob([o.data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);res({status:'saved'})}catch(e){rej({code:'unavailable'})}})}};
function showXl(){if(typeof XLSX!=='undefined'){$('sxl').hidden=false;$('pxl').hidden=false;$('suxl').hidden=false}}
showXl();window.addEventListener('load',showXl);
function shRows(g){
 var C='('+CUR+')',R=[[g.kind==='owe'?'Account statement: what I owe you':'Account statement: what you owe me'],['Name',g.name],['Date',today()],[],['#','Description','Date added','Due date','Amount '+C]],tot=0,paid=0,pays=[];
 g.items.forEach(function(x,i){
  tot+=x.a;paid+=paidAmt(x);R.push([i+1,x.n||'No description',dstr(x.id),x.d||'',x.a]);
  if(x.pays&&x.pays.length)x.pays.forEach(function(p){pays.push([p.d,x.n||'No description',p.a])});
  else if(x.p)pays.push([x.pd||'',x.n||'No description',x.a]);
 });
 R.push(['','','','Total amount',tot],[]);
 if(pays.length){R.push(['Payments'],['Date','Description','Amount '+C]);pays.forEach(function(p){R.push(p)});R.push(['','Total paid',paid],[])}
 R.push(['','','','Balance due',tot-paid]);
 return R;
}
function xlsxBuild(){
 var wb=XLSX.utils.book_new(),used={},C='('+CUR+')';
 function nm(s){s=(s||'').split('').filter(function(c){return '/?*[]:'.indexOf(c)<0&&c!==String.fromCharCode(92)}).join('').trim().slice(0,27)||'Sheet';var b=s,n=2;while(used[s.toLowerCase()]){s=b+' '+n++}used[s.toLowerCase()]=1;return s}
 function add(rows,name,cols){var ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=cols;XLSX.utils.book_append_sheet(wb,ws,nm(name))}
 var cw=[{wch:6},{wch:30},{wch:14},{wch:14},{wch:16}];
 if(cur.gs.length>1||cur.title){
  var S2=[['Summary: '+(cur.title||'debts')],['Date',today()],[],['Name','Direction','Total amount '+C,'Paid '+C,'Balance '+C]];
  cur.gs.forEach(function(g){var t=g.items.reduce(function(s,x){return s+x.a},0),p=g.items.reduce(function(s,x){return s+paidAmt(x)},0);S2.push([g.name,g.kind==='owe'?'I owe':'Owes me',t,p,t-p])});
  add(S2,'Summary',[{wch:24},{wch:12},{wch:20},{wch:14},{wch:16}]);
  cur.gs.forEach(function(g){add(shRows(g),g.name,cw)});
 }else add(shRows(cur.gs[0]),cur.gs[0].name,cw);
 return wb;
}
$('sxl').onclick=function(){
 if(!cur)return;
 try{
  var out=XLSX.write(xlsxBuild(),{bookType:'xlsx',type:'array'});
  var fn=(cur.gs.length>1||cur.title)?'debt-statements-'+today():'statement-'+(cur.gs[0].name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'person');
  DL.save({filename:fn+'.xlsx',data:out}).then(function(){$('smsg').textContent='Excel file saved.'},function(){$('smsg').textContent='Could not download the file. Use Copy instead.'});
 }catch(e){$('smsg').textContent='Excel export is not available right now. Use Copy instead.'}
};
function expo(label,from,to,fname,msgId){
 var say=function(t){$(msgId).textContent=t},C='('+CUR+')';
 try{
  var all0=items.filter(function(x){return x.d>=from&&x.d<=to}),mi=all0.filter(function(x){return !x.ob}),tl=tally(all0),obv=tl.ob,inc=tl.inc,exp=tl.exp,by=tl.by,fnd=tl.fund,mf=mi.filter(function(x){return !movedx(x)}),o=0,w=0,bfv=bfBefore(from);
  debts.forEach(function(x){if(!x.p){var r=x.a-paidAmt(x);if(x.k==='owe')o+=r;else w+=r}});
  var wb=XLSX.utils.book_new();
  var add=function(rows,name,cols){var ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=cols;XLSX.utils.book_append_sheet(wb,ws,name)};
  add([['Statement: '+label],['Period',from+' to '+to],['Exported',today()],[],['Money in '+C,inc],['Money out '+C,exp],['Moved to savings and investment '+C,cents(tl.sv)],['Money lent out '+C,cents(tl.lo)],['Paid back to you '+C,cents(tl.lb)],['Opening balance '+C,obv],['Balance for this period '+C,cents(inc+obv-exp-fnd)],['Brought forward from before this period '+C,bfv],['Closing balance '+C,cents(bfv+inc+obv-exp-fnd)],['Number of entries',mi.length],[],['Debts, as of '+today()],['Still owed by me '+C,o],['Still owed to me '+C,w]],'Summary',[{wch:40},{wch:22}]);
  var D1=[['Date','Money in '+C,'Money out '+C,'Balance '+C]],dm={};
  mf.forEach(function(x){var g=dm[x.d]||(dm[x.d]={i:0,o:0});if(x.t==='in')g.i+=x.a;else g.o+=x.a});
  Object.keys(dm).sort().forEach(function(k){D1.push([k,dm[k].i,dm[k].o,dm[k].i-dm[k].o])});
  D1.push(['Total',inc,exp,inc-exp]);
  add(D1,'By day',[{wch:14},{wch:16},{wch:16},{wch:16}]);
  var W=[['Week (Monday to Sunday)','Money in '+C,'Money out '+C]];
  wkGroup(mf).forEach(function(g){W.push([dstr(g.d.getTime())+' to '+dstr(wkEnd(g.d).getTime()),g.inc,g.exp])});
  add(W,'By week',[{wch:26},{wch:16},{wch:16}]);
  var B=[['Month','Money in '+C,'Money out '+C,'Balance '+C]],yy=+from.slice(0,4),mm=+from.slice(5,7),y1=+to.slice(0,4),m1=+to.slice(5,7);
  while(yy<y1||(yy===y1&&mm<=m1)){
   var key=yy+'-'+pad(mm),a=0,b=0;
   mf.forEach(function(x){if(x.d.slice(0,7)===key){if(x.t==='in')a+=x.a;else b+=x.a}});
   B.push([monthName(key),a,b,a-b]);mm++;if(mm>12){mm=1;yy++}
  }
  B.push(['Total',inc,exp,inc-exp]);
  add(B,'By month',[{wch:20},{wch:16},{wch:16},{wch:16}]);
  var E=[['Date','Time','Type','Category','Note','Amount '+C,'Account']];
  mi.slice().sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0}).forEach(function(x){E.push([x.d,x.tm||'',x.t==='in'?'Received':'Spent',x.c,x.n||'',x.a,(acctById(x.w)||{name:''}).name])});
  E.push([],['','','','','Total received',inc],['','','','','Total spent',exp],['','','','','Moved to savings and investment',cents(tl.sv)],['','','','','Money lent out',cents(tl.lo)],['','','','','Paid back to you',cents(tl.lb)]);
  add(E,'Entries',[{wch:12},{wch:8},{wch:10},{wch:16},{wch:28},{wch:16},{wch:14}]);
  var Ct=[['Category','Spent '+C,'Share','Monthly budget '+C]];
  Object.keys(by).sort(function(a,b){return by[b]-by[a]}).forEach(function(k){Ct.push([k,by[k],(exp?Math.round(by[k]/exp*100):0)+'%',budgets[k]||''])});
  Ct.push(['Total',exp,'']);
  add(Ct,'Spending by category',[{wch:20},{wch:14},{wch:10},{wch:22}]);
  var Dd=[['Person','Direction','Description','Amount '+C,'Date added','Due date','Paid '+C,'Balance '+C,'Status']];
  debts.forEach(function(x){var p=paidAmt(x);Dd.push([x.w,x.k==='owe'?'I owe':'Owes me',x.n||'',x.a,dstr(x.id),x.d||'',p,x.a-p,x.p?'Settled':(p>0?'Part paid':'Unpaid')])});
  add(Dd,'Debts',[{wch:20},{wch:10},{wch:26},{wch:14},{wch:12},{wch:12},{wch:12},{wch:14},{wch:11}]);
  var Pm=[['Date','Person','Direction','Description','Amount '+C]];
  debts.forEach(function(x){(x.pays||[]).forEach(function(p){if(p.d&&p.d>=from&&p.d<=to)Pm.push([p.d,x.w,x.k==='owe'?'I paid':'Received',x.n||'',p.a])})});
  add(Pm,'Debt payments',[{wch:12},{wch:20},{wch:10},{wch:26},{wch:14}]);
  var out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
  DL.save({filename:fname+'.xlsx',data:out}).then(function(){say('Excel file saved.')},function(){say('Could not download the file.')});
 }catch(e){say('Excel export is not available right now.')}
}

/* ---------- expecting money ---------- */
function daysTo(a,b){var p=a.split('-'),q=b.split('-');return Math.round((new Date(+q[0],+q[1]-1,+q[2])-new Date(+p[0],+p[1]-1,+p[2]))/86400000)}
function findExp(id){return expect.filter(function(e){return String(e.id)===String(id)})[0]}
function addExpect(w,a,n,d){
 if(!d){debts.unshift({id:Date.now()+Math.random(),k:'owed',w:w,a:a,n:n||'Expected money',d:'',p:false});dsave();return 'debt'}
 expect.push({id:Date.now()+Math.random(),w:w,a:a,n:n||'',d:d,r:{},cn:''});esave();return 'list';
}
function receiveExpected(e){
 addEntry('in',e.a,'Expected money','From '+e.w+(e.n?' · '+e.n:''),today());
 expect=expect.filter(function(y){return y!==e});esave();renderAll();
}
function moveToDebt(e){
 debts.unshift({id:Date.now()+Math.random(),k:'owed',w:e.w,a:e.a,n:e.n||'Expected money',d:'',p:false,ask:{last:today(),n:0,pend:''}});
 expect=expect.filter(function(y){return y!==e});esave();dsave();
 notify('Moved to Owed to me',CUR+fmt(e.a)+' from '+e.w+' is now in Debts under "Owed to me". I will ask you each morning for a week whether it has arrived.','xmove');
 renderAll();
}
function receiveFollow(d){
 var rem=d.a-paidAmt(d),x=addEntry('in',rem,'Debt repayment','From '+d.w,today(),{pl:d.id});
 d.pays=d.pays||[];d.pays.push({a:rem,d:today(),eid:x.id});d.p=true;d.pd=today();if(d.ask)d.ask.pend='';
 dsave();renderAll();
}
function runReminders(){
 if(locked)return;
 var t=today(),n=hm(),ch=false,dd=false,rc=false;
 expect.forEach(function(e){
  var left=daysTo(t,e.d);e.r=e.r||{};
  if(left>0){
   var th=[1,3,7].filter(function(h){return h>=left})[0];
   if(th&&!e.r[th]){
    [1,3,7].forEach(function(h){if(h>=th)e.r[h]=1});ch=true;
    if(S.xr)notify('Money coming',"You are expecting "+CUR+fmt(e.a)+' from '+e.w+' in '+left+(left>1?' days':' day')+' ('+e.d+').','xr-'+e.id);
   }
  }else if(e.cn!==t){
   e.cn=t;ch=true;
   if(S.xr)notify('Did you receive it?','Did you receive '+CUR+fmt(e.a)+' from '+e.w+'? Open the app and confirm.','xc-'+e.id);
  }
 });
 debts.forEach(function(d){
  if(d.ask&&!d.p&&d.ask.n<7&&d.ask.last!==t&&n>=S.mt){
   d.ask.last=t;d.ask.n++;d.ask.pend=t;dd=true;
   if(S.xr)notify('Have you been paid?','Have you received '+CUR+fmt(d.a-paidAmt(d))+' from '+d.w+' yet? Open the app and confirm.','xf-'+d.id);
  }
 });
 debts.forEach(function(d){
  if(d.p||!d.d)return;
  var rem=cents(d.a-paidAmt(d));if(rem<0.005)return;
  var left=daysTo(t,d.d),who=d.k==='owe'?'You owe '+d.w:d.w+' owes you',ttl=d.k==='owe'?'Payment due':'Money due';d.r=d.r||{};
  if(left>0){
   var th=[1,3,7].filter(function(h){return h>=left})[0];
   if(th&&!d.r[th]){[1,3,7].forEach(function(h){if(h>=th)d.r[h]=1});dd=true;if(S.debt)notify(ttl+' soon',who+' '+CUR+fmt(rem)+'. Due in '+left+(left>1?' days':' day')+' ('+d.d+').','dd-'+d.id)}
  }else if(d.cn!==t&&(d.rn||0)<4){
   d.cn=t;d.rn=(d.rn||0)+1;dd=true;
   if(S.debt)notify(left===0?ttl+' today':ttl+', overdue',who+' '+CUR+fmt(rem)+(left===0?'. It is due today.':'. It was due '+(-left)+(left<-1?' days':' day')+' ago ('+d.d+').'),'dd-'+d.id);
  }
 });
 REC.forEach(function(r){var d=recDue(r);if(d&&r.nt!==t){r.nt=t;rc=true;if(S.xr)notify('Recurring entry due',r.c+' '+CUR+fmt(r.a)+(r.n?' ('+r.n+')':'')+' is due. Open the app to add it.','rc-'+r.id)}});
 if(rc)rsave();if(ch)esave();if(dd)dsave();
 if(ch||dd||rc)rPrompts();
}
function rPrompts(){
 var t=today(),h='';
 expect.filter(function(e){return e.d<=t}).forEach(function(e){h+='<div class="card pc"><b>Did you receive '+CUR+fmt(e.a)+' from '+esc(e.w)+'?</b><small>Expected '+e.d+(e.n?' · '+esc(e.n):'')+'</small><div class="pf"><button class="pd" data-xy="'+e.id+'">Yes, received</button><button class="pd" data-xn="'+e.id+'">Not yet</button></div></div>'});
 debts.filter(function(d){return d.ask&&!d.p&&d.ask.pend===t}).forEach(function(d){h+='<div class="card pc"><b>Have you received '+CUR+fmt(d.a-paidAmt(d))+' from '+esc(d.w)+' yet?</b><small>Owed to you'+(d.n?' · '+esc(d.n):'')+'</small><div class="pf"><button class="pd" data-dy="'+d.id+'">Yes, received</button><button class="pd" data-dn="'+d.id+'">Not yet</button></div></div>'});
 REC.forEach(function(r){var d=recDue(r);if(!d)return;h+='<div class="card pc"><b>Time to add: '+esc(r.c)+' '+CUR+fmt(r.a)+'?</b><small>Recurring · due '+d+(r.n?' · '+esc(r.n):'')+'</small><div class="pf"><button class="pd" data-ry="'+r.id+'">Add entry</button><button class="pd" data-rs="'+r.id+'">Skip this time</button></div></div>'});
 GV.recs.filter(function(r){return r.s==='pending'&&t<=r.u}).forEach(function(r){h+='<div class="card pc"><b>Have you paid your '+GNAME[r.k].toLowerCase()+' for '+esc(monthName(r.m))+'?</b><small>'+CUR+fmt(r.a)+' · '+GNAME[r.k]+' for the month that just ended</small><div class="pf"><button class="pd" data-gp="'+r.id+'">Paid</button><button class="pd" data-gn="'+r.id+'">Not paid</button></div></div>'});
 if(bkDue()){var bk=jget(LBK,null);h+='<div class="card pc"><b>Time to back up your records</b><small>'+(bk&&bk.d?'Last backup: '+bk.d+'.':'You have not made a backup yet.')+' Phone storage can be cleared or lost.</small><div class="pf"><button class="pd" id="bkNow">Back up now</button><button class="pd" id="bkLater">Remind me in 3 days</button></div></div>'}
 $('prompts').innerHTML=h;bindG();
 document.querySelectorAll('[data-ry]').forEach(function(b){b.onclick=function(){var r=findRec(b.dataset.ry);if(r)recAdd(r)}});
 document.querySelectorAll('[data-rs]').forEach(function(b){b.onclick=function(){var r=findRec(b.dataset.rs),d=r&&recDue(r);if(d){r.l=d;rsave();renderAll()}}});
 if($('bkNow'))$('bkNow').onclick=function(){($('bkpAll').hidden?$('bkp'):$('bkpAll')).click();renderAll()};
 if($('bkLater'))$('bkLater').onclick=function(){var b=jget(LBK,null)||{};b.z=addDays(today(),3);jset(LBK,b);rPrompts()};
 document.querySelectorAll('[data-xy]').forEach(function(b){b.onclick=function(){var e=findExp(b.dataset.xy);if(e)receiveExpected(e)}});
 document.querySelectorAll('[data-xn]').forEach(function(b){b.onclick=function(){var e=findExp(b.dataset.xn);if(e)moveToDebt(e)}});
 document.querySelectorAll('[data-dy]').forEach(function(b){b.onclick=function(){var d=findDebt(b.dataset.dy);if(d)receiveFollow(d)}});
 document.querySelectorAll('[data-dn]').forEach(function(b){b.onclick=function(){var d=findDebt(b.dataset.dn);if(d&&d.ask){d.ask.pend='';dsave();rPrompts()}}});
}
function rx(){
 var l=expect.slice().sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0}),t=today();
 $('xlist').innerHTML=l.length?l.map(function(e){
  var left=daysTo(t,e.d),st=left>0?'In '+left+(left>1?' days':' day'):(left===0?'Due today':'Was due '+(-left)+(left<-1?' days':' day')+' ago');
  return '<div class="row"><span><b>'+esc(e.w)+'</b>'+(e.n?' · '+esc(e.n):'')+'<small'+(left<=0?' class="out"':'')+'>Expected '+e.d+' · '+st+'</small></span><span class="in"><b>'+fmt(e.a)+'</b><button class="pd" data-xr="'+e.id+'">Received</button><button aria-label="Delete" data-xd="'+e.id+'">×</button></span></div>';
 }).join(''):'<p class="empty">Nothing expected right now.</p>';
 document.querySelectorAll('[data-xr]').forEach(function(b){b.onclick=function(){var e=findExp(b.dataset.xr);if(e)receiveExpected(e)}});
 document.querySelectorAll('[data-xd]').forEach(function(b){b.onclick=function(){
  var e=findExp(b.dataset.xd);if(!e)return;
  if(!ask('Delete the expected '+CUR+fmt(e.a)+' from '+e.w+'?'))return;
  expect=expect.filter(function(y){return y!==e});esave();renderAll();
 }});
}
$('xsave').onclick=function(){
 var w=$('xw').value.trim(),a=cents(parseFloat($('xa').value)),d=$('xd').value,m=$('xmsg');m.textContent='';
 if(!w){m.textContent='Enter who the money is from.';$('xw').focus();return}
 if(!(a>=0.01)){m.textContent='Enter an amount of 0.01 or more.';$('xa').focus();return}
 if(d&&d<today()){m.textContent='The expected date cannot be in the past.';return}
 var r=addExpect(w,a,$('xn').value.trim(),d);
 $('xw').value='';$('xa').value='';$('xn').value='';$('xd').value='';
 renderAll();
 toast(r==='debt'?'Added to Owed to me':'Expecting money',r==='debt'?'No date was given, so it is listed in Debts under "Owed to me".':CUR+fmt(a)+' from '+w+' on '+d+'. You will be reminded 7, 3 and 1 day before.');
 runReminders();
};

/* ---------- send money to another profile ---------- */
function rtr(){
 var l=PR.list.filter(function(p){return p.id!==PID&&PG(p)===PG(AP)});
 $('trcard').hidden=!l.length;
 var old=$('trto').value;
 $('trto').innerHTML=l.map(function(p){return '<option value="'+p.id+'"'+(p.id===old?' selected':'')+'>'+esc(p.name)+'</option>'}).join('');
}
$('trgo').onclick=function(){
 var m=$('trmsg');m.textContent='';
 var a=cents(parseFloat($('tra').value)),to=$('trto').value,tp=PR.list.filter(function(p){return p.id===to&&PG(p)===PG(AP)})[0],me=PR.list.filter(function(p){return p.id===PID})[0];
 if(!tp){m.textContent='Choose a profile to send to.';return}
 if(!(a>=0.01)){m.textContent='Enter an amount of 0.01 or more.';$('tra').focus();return}
 var bal=0;items.forEach(function(x){bal+=x.t==='in'?x.a:-x.a});bal=cents(bal);
 var c2=ls('cedi-tracker-cur-v1'+sfxFor(to),'GH₵');
 var msg='Send '+CUR+fmt(a)+' from "'+me.name+'" to "'+tp.name+'"?'+(c2!==CUR?' The two profiles use different currencies ('+CUR+' and '+c2+') and amounts are not converted.':'')+(a>bal?' This is more than your balance.':'');
 if(!confirm(msg))return;
 var k2=BASES[0]+sfxFor(to),arr=jget(k2,[]);if(!Array.isArray(arr))arr=[];
 var note=$('trn').value.trim(),t=today();
 arr.unshift({id:Date.now()+Math.random(),t:'in',a:a,c:'Transfer in',n:'From '+me.name+(note?' · '+note:''),d:t,tm:hm(),tr:1});
 try{localStorage.setItem(k2,JSON.stringify(arr))}catch(e){m.textContent='Could not save. Nothing was sent.';return}
 addEntry('out',a,'Transfer out','To '+tp.name+(note?' · '+note:''),t,{tr:1});
 $('tra').value='';$('trn').value='';renderAll();toast('Money sent',CUR+fmt(a)+' sent to '+tp.name+'.');
};

/* ---------- giving: tithe and charity ---------- */
var GNAME={tithe:'Tithe',charity:'Charity'};
var NOTINC=dict();['Loan','Savings','Investment','Transfer in','Balance adjustment'].forEach(function(k){NOTINC[k]=1});
function gIncome(x){return x.t==='in'&&!x.ob&&!x.lg&&!NOTINC[x.c]}
function gCost(x,cfg){return cfg.basis==='net'&&x.t==='out'&&cfg.costs.indexOf(x.c)>=0}
function gCostCats(){var skip=['Savings','Investment','Debt','Money lent','Tithe','Charity'];return allCats('out').filter(function(c){return skip.indexOf(c)<0})}
function gDefCosts(){return allCats('out').indexOf('Fuel')>=0?['Fuel']:[]}
function ensureCat(t,c){if(allCats(t).some(function(x){return x.toLowerCase()===c.toLowerCase()}))return;XC[t].push(c);jset(CK,XC);fillCats();fillBCats()}
function prevMonth(m){var p=m.split('-'),d=new Date(+p[0],+p[1]-2,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)}
function gMonths(from,to){var o=[],y=+from.slice(0,4),m=+from.slice(5,7),y1=+to.slice(0,4),m1=+to.slice(5,7);while(y<y1||(y===y1&&m<=m1)){o.push(y+'-'+pad(m));m++;if(m>12){m=1;y++}}return o}
/* what a month adds up to: income counted, running costs taken out, and the amount */
function gCalc(k,m){
 var cfg=GV[k],inc=0,cost=0;
 if(!cfg)return {inc:0,cost:0,base:0,a:0};
 items.forEach(function(x){if(x.d.slice(0,7)!==m)return;if(gIncome(x))inc+=x.a;else if(gCost(x,cfg))cost+=x.a});
 var base=cfg.basis==='net'?Math.max(0,inc-cost):inc;
 return {inc:cents(inc),cost:cents(cost),base:cents(base),a:cents(base*cfg.pct/100)};
}
/* day by day: the running amount at the end of each day that had income or running costs */
function gDays(k,m){
 var cfg=GV[k],g=dict(),ci=0,cc=0;
 items.forEach(function(x){if(x.d.slice(0,7)!==m)return;var i=gIncome(x),c=!i&&gCost(x,cfg);if(!i&&!c)return;var q=g[x.d]||(g[x.d]={i:0,c:0});if(i)q.i+=x.a;else q.c+=x.a});
 return Object.keys(g).sort().map(function(d){ci+=g[d].i;cc+=g[d].c;var base=cfg.basis==='net'?Math.max(0,ci-cc):ci;return {d:d,i:cents(g[d].i),c:cents(g[d].c),run:cents(base*cfg.pct/100)}});
}
function gFind(k,m){return GV.recs.filter(function(r){return r.k===k&&r.m===m})[0]}
function gRec(id){return GV.recs.filter(function(r){return String(r.id)===String(id)})[0]}
/* when a month has ended, its amount becomes a "waiting for your answer" record. Returns true if anything changed. */
function gSync(){
 var t=today(),pm=prevMonth(t.slice(0,7)),ch=false;
 GKINDS.forEach(function(k){
  var cfg=GV[k];if(!cfg||cfg.start>pm)return;
  gMonths(cfg.start,pm).forEach(function(m){
   var r=gFind(k,m);
   if(r&&r.s!=='pending')return;
   var c=gCalc(k,m);
   if(r){
    if(c.a<0.005){GV.recs=GV.recs.filter(function(x){return x!==r});ch=true}
    else if(Math.abs(r.a-c.a)>0.004){r.a=c.a;ch=true}
    return;
   }
   if(c.a<0.005)return;
   var p=m.split('-'),u=addDays(dstr(new Date(+p[0],+p[1],1).getTime()),6);
   if(t>u)u=addDays(t,6);
   GV.recs.push({id:Date.now()+Math.random(),k:k,m:m,a:c.a,s:'pending',pd:'',nn:0,nl:'',u:u});ch=true;
  });
 });
 return ch;
}
function clearNote(tag){
 document.querySelectorAll('#toasts .toast').forEach(function(d){if(d.dataset.tag===tag)d.remove()});
 if('serviceWorker' in navigator)navigator.serviceWorker.getRegistration().then(function(r){if(r&&r.getNotifications)return r.getNotifications({tag:tag}).then(function(l){l.forEach(function(n){n.close()})})}).catch(function(){});
}
/* a reminder once a day while an answer is still waiting (the first week of the new month) */
function runGiving(){
 if(locked)return;
 var t=today(),ch=gSync();
 GV.recs.forEach(function(r){
  if(r.s!=='pending'||t>r.u||r.nl===t)return;
  r.nl=t;r.nn++;ch=true;
  if(S.giv)notify(GNAME[r.k]+' for '+monthName(r.m),'You need to pay '+CUR+fmt(r.a)+' for '+monthName(r.m)+'. Open the app and tap Paid or Not paid.','giv-'+r.id);
 });
 if(ch){gsave();rPrompts()}
}
function gPay(r){
 var cfg=GV[r.k],nm=GNAME[r.k],rec=false;
 r.s='paid';r.pd=today();
 if(cfg&&cfg.rec&&r.a>=0.01){
  ensureCat('out',nm);
  var e=addEntry('out',r.a,nm,nm+' for '+monthName(r.m),today());r.eid=e.id;rec=true;
  checkBudget(nm,today().slice(0,7),false);
 }
 gsave();clearNote('giv-'+r.id);renderAll();
 toast(nm+' marked as paid',rec?CUR+fmt(r.a)+' was also recorded as money out under '+nm+'. You can turn this off in the '+nm.toLowerCase()+' settings.':'It was moved to '+nm+' paid.');
}
function gNot(r){
 r.s='owed';gsave();clearNote('giv-'+r.id);renderAll();
 toast(GNAME[r.k]+' moved to owed',CUR+fmt(r.a)+' for '+monthName(r.m)+' is now under '+GNAME[r.k]+' owed.');
}
function gUndo(r){
 var x=r.eid?entryById(r.eid):null;
 if(!confirm('Move '+monthName(r.m)+' back to '+GNAME[r.k].toLowerCase()+' owed?'+(x?' The money out entry recorded when you tapped Paid will be removed.':'')))return;
 if(x){items=items.filter(function(y){return y!==x});save();if(x.t==='out')checkBudget(x.c,x.d.slice(0,7),true)}
 r.s='owed';r.pd='';delete r.eid;gsave();renderAll();
}
function gRemove(k){
 if(!ask('Remove the '+GNAME[k].toLowerCase()+' section? Its settings, owed and paid history will be deleted. Money out entries already recorded stay.'))return;
 GV[k]=null;GV.recs=GV.recs.filter(function(r){return r.k!==k});gsave();
 if(curPage===k)showPage('set');else renderAll();
}
function gBasisText(cfg){return cfg.pct+'% of '+(cfg.basis==='net'?'what is left of your income after running costs ('+(cfg.costs.length?cfg.costs.map(esc).join(', '):'none chosen')+') are taken out':'your total income for the month')}
function gBasisShort(cfg){return cfg.pct+'% of '+(cfg.basis==='net'?'income after running costs':'total income')}
function bindG(){
 document.querySelectorAll('[data-gp]').forEach(function(b){b.onclick=function(){var r=gRec(b.dataset.gp);if(r&&r.s!=='paid')gPay(r)}});
 document.querySelectorAll('[data-gn]').forEach(function(b){b.onclick=function(){var r=gRec(b.dataset.gn);if(r&&r.s==='pending')gNot(r)}});
 document.querySelectorAll('[data-gu]').forEach(function(b){b.onclick=function(){var r=gRec(b.dataset.gu);if(r&&r.s==='paid')gUndo(r)}});
 document.querySelectorAll('[data-gchg]').forEach(function(b){b.onclick=function(){startWizard(b.dataset.gchg)}});
 document.querySelectorAll('[data-gbk]').forEach(function(b){b.onclick=function(){openBack(b.dataset.gbk,true)}});
 document.querySelectorAll('[data-grm]').forEach(function(b){b.onclick=function(){gRemove(b.dataset.grm)}});
 document.querySelectorAll('[data-grec]').forEach(function(b){b.onchange=function(){var c=GV[b.dataset.grec];if(c){c.rec=b.checked;gsave()}}});
}
function gPage(k){
 var cfg=GV[k],nm=GNAME[k],lc=nm.toLowerCase(),t=today(),cm=t.slice(0,7),c=gCalc(k,cm),days=gDays(k,cm),net=cfg.basis==='net',h='';
 var rs=GV.recs.filter(function(r){return r.k===k}),
  pend=rs.filter(function(r){return r.s==='pending'}).sort(function(a,b){return a.m<b.m?-1:1}),
  owed=rs.filter(function(r){return r.s==='owed'}).sort(function(a,b){return a.m<b.m?-1:1}),
  paid=rs.filter(function(r){return r.s==='paid'}).sort(function(a,b){return a.pd<b.pd?1:a.pd>b.pd?-1:(a.m<b.m?1:-1)}),
  tot=function(l){return cents(l.reduce(function(s,r){return s+r.a},0))},
  st=net?' style="grid-template-columns:1.3fr 1fr 1fr 1fr"':'';
 h+='<div class="card"><h2>'+nm+' for '+esc(monthName(cm))+'</h2><div class="bal" style="cursor:default">'+CUR+fmt(c.a)+'</div>'
  +'<p class="empty" style="margin:6px 0 12px">Adds up every day and is due at the end of the month ('+esc(dlab(monthEnd(cm)))+').</p>'
  +'<div class="sub" style="margin:0 0 10px"><div><small>Income counted</small><b class="in">'+CUR+fmt(c.inc)+'</b></div>'+(net?'<div><small>Running costs</small><b class="out">'+CUR+fmt(c.cost)+'</b></div>':'')+'</div>'
  +'<p class="empty">'+cfg.pct+'% of '+CUR+fmt(c.base)+(net?' (your income after running costs)':' (your total income)')+'.</p>';
 if(days.length){
  h+='<div class="gh">Day by day</div><div class="rw rh"'+st+'><span></span><span>Income</span>'+(net?'<span>Costs</span>':'')+'<span>'+nm+' so far</span></div>'
   +days.map(function(d){return '<div class="rw"'+st+'><span>'+esc(dlab(d.d))+'</span><span class="in">'+fmt(d.i)+'</span>'+(net?'<span class="out">'+fmt(d.c)+'</span>':'')+'<span><b>'+fmt(d.run)+'</b></span></div>'}).join('');
 }else h+='<p class="empty" style="margin-top:8px">No income recorded yet this month, so nothing has added up.</p>';
 h+='</div>';
 pend.filter(function(r){return t>r.u}).forEach(function(r){h+='<div class="card pc"><b>Have you paid your '+lc+' for '+esc(monthName(r.m))+'?</b><small>'+CUR+fmt(r.a)+'</small><div class="pf"><button class="pd" data-gp="'+r.id+'">Paid</button><button class="pd" data-gn="'+r.id+'">Not paid</button></div></div>'});
 h+='<div class="card"><h2>'+nm+' owed</h2>'+(owed.length?owed.map(function(r){return '<div class="row"><span><b>'+esc(monthName(r.m))+'</b><small>Not paid yet</small></span><span class="out"><b>'+fmt(r.a)+'</b><button class="pd" data-gp="'+r.id+'">Paid</button></span></div>'}).join('')+'<p class="empty" style="margin-top:6px">Total owed: <b class="out">'+CUR+fmt(tot(owed))+'</b></p>':'<p class="empty">Nothing owed.</p>')+'</div>';
 h+='<div class="card"><h2>'+nm+' paid</h2>'+(paid.length?paid.map(function(r){return '<div class="row"><span><b>'+esc(monthName(r.m))+'</b><small>'+(r.pd?'Paid '+esc(r.pd):'Paid before')+'</small></span><span class="in"><b>'+fmt(r.a)+'</b><button class="pd" data-gu="'+r.id+'">Undo</button></span></div>'}).join('')+'<p class="empty" style="margin-top:6px">Total paid: <b class="in">'+CUR+fmt(tot(paid))+'</b></p>':'<p class="empty">Nothing marked as paid yet.</p>')+'</div>';
 h+='<div class="card"><h2>'+nm+' settings</h2><p class="empty" style="margin-bottom:8px">Calculated as '+gBasisText(cfg)+'.</p>'
  +'<p class="empty" style="margin-bottom:8px">Counted as income: all money received, including payments for work or services, except loans, lent money that is paid back to you, savings and investment withdrawals, transfers between profiles and your opening balance.</p>'
  +'<label class="opt"><input type="checkbox" data-grec="'+k+'"'+(cfg.rec?' checked':'')+'>Record it as money out when I tap Paid</label>'
  +'<div class="pf">'+(gBack(k).length?'<button class="pd" data-gbk="'+k+'">Calculate earlier months</button>':'')+'<button class="pd" data-gchg="'+k+'">Change how it is calculated</button><button class="pd" data-grm="'+k+'">Remove this section</button></div></div>';
 $('pg-'+k).innerHTML=h;bindG();
}
function rgs(){
 var h='';
 GKINDS.forEach(function(k){
  var cfg=GV[k];
  h+='<div class="row"><span class="nm"><b>'+GNAME[k]+'</b><small>'+(cfg?esc(gBasisShort(cfg)):'Not set up')+'</small></span><span><button class="pd" data-gsetup="'+k+'">'+(cfg?'Change':'Set up')+'</button></span></div>';
 });
 $('givSet').innerHTML=h;
 document.querySelectorAll('[data-gsetup]').forEach(function(b){b.onclick=function(){startWizard(b.dataset.gsetup)}});
}
function rg(){
 if(gSync())gsave();
 GKINDS.forEach(function(k){
  $(k==='tithe'?'navTithe':'navCharity').hidden=!GV[k];
  if(GV[k])gPage(k);else $('pg-'+k).innerHTML='';
 });
 rgs();
}

/* ---------- giving: earlier months (before the section was set up) ---------- */
var GB={k:'',ph:'',direct:false,rows:[]};
/* months before the start month that have income but no record yet, with the amount worked out for each */
function gBack(k){
 var cfg=GV[k],first='';
 if(!cfg)return [];
 items.forEach(function(x){if(gIncome(x)){var m=x.d.slice(0,7);if(!first||m<first)first=m}});
 var last=prevMonth(cfg.start);
 if(!first||first>last)return [];
 return gMonths(first,last).filter(function(m){return !gFind(k,m)}).map(function(m){var c=gCalc(k,m);return {m:m,a:c.a,base:c.base}}).filter(function(r){return r.a>=0.005});
}
function openBack(k,direct){
 var cfg=GV[k],rows=gBack(k);
 if(!cfg||!rows.length){if(direct)toast('Nothing to calculate','There is no income recorded in earlier months.');return}
 GB={k:k,ph:direct?'review':'ask',direct:!!direct,rows:rows};
 $('gbk').hidden=false;gbDraw();
}
function gbDraw(){
 var k=GB.k,cfg=GV[k],nm=GNAME[k],lc=nm.toLowerCase(),rows=GB.rows,n=rows.length,msg=$('gbMsg');
 msg.textContent='';
 if(GB.ph==='ask'){
  $('gbT').textContent=nm+' for earlier months?';
  $('gbS').textContent='You have income recorded before '+monthName(cfg.start)+', when '+lc+' started adding up. Would you like me to work out your '+lc+' for '+n+(n===1?' earlier month':' earlier months')+' ('+(n===1?monthName(rows[0].m):monthName(rows[0].m)+' to '+monthName(rows[n-1].m))+')? You will then be asked which ones you have already paid.';
  $('gbBody').innerHTML='';
  $('gbYes').textContent='Yes, calculate them';$('gbNo').textContent='No, thanks';
  return;
 }
 var tot=cents(rows.reduce(function(s,r){return s+r.a},0));
 $('gbT').textContent=nm+' for earlier months';
 $('gbS').textContent='Worked out as '+gBasisShort(cfg)+'. For each month, choose Paid if you have already paid it, or Not paid if you have not. Paid months go under '+nm+' paid, and not paid months go under '+nm+' owed. Nothing is added to your money out for months you mark as paid.';
 $('gbBody').innerHTML='<div class="pf"><button class="pd" id="gbAllP">All paid</button><button class="pd" id="gbAllN">None paid</button></div>'
  +rows.map(function(r){return '<div class="row"><span class="nm"><b>'+esc(monthName(r.m))+'</b><small>'+CUR+fmt(r.a)+' · '+cfg.pct+'% of '+CUR+fmt(r.base)+'</small></span><span><select data-gbm="'+r.m+'" aria-label="Paid or not paid for '+esc(monthName(r.m))+'" style="width:auto;margin:0"><option value="">Choose</option><option value="paid">Paid</option><option value="owed">Not paid</option></select></span></div>'}).join('')
  +'<p class="empty" style="margin:10px 0 14px">Total for these months: <b class="in">'+CUR+fmt(tot)+'</b></p>';
 $('gbAllP').onclick=function(){document.querySelectorAll('#gbBody [data-gbm]').forEach(function(s){s.value='paid'})};
 $('gbAllN').onclick=function(){document.querySelectorAll('#gbBody [data-gbm]').forEach(function(s){s.value='owed'})};
 $('gbYes').textContent='Add to my records';$('gbNo').textContent='Cancel';
}
function gbClose(decline){
 var k=GB.k,c=GV[k],nm=GNAME[k]||'';
 $('gbk').hidden=true;
 if(decline&&c&&!c.bk){c.bk='n';gsave();if(!GB.direct)toast('No problem','You can work out earlier months later from the '+nm+' page.')}
 GB={k:'',ph:'',direct:false,rows:[]};
 setTimeout(maybeBackAsk,0);
}
function gbSave(){
 var k=GB.k,cfg=GV[k],nm=GNAME[k],pick=dict(),bad=false,p=0,o=0,po=0,oo=0;
 if(!cfg){gbClose(false);return}
 document.querySelectorAll('#gbBody [data-gbm]').forEach(function(s){if(!s.value)bad=true;pick[s.dataset.gbm]=s.value});
 if(bad){$('gbMsg').textContent='Choose Paid or Not paid for every month, or use the buttons at the top.';return}
 GB.rows.forEach(function(r){
  if(gFind(k,r.m)||!pick[r.m])return;
  GV.recs.push({id:Date.now()+Math.random(),k:k,m:r.m,a:r.a,s:pick[r.m],pd:'',nn:0,nl:'',u:''});
  if(pick[r.m]==='paid'){p++;po=cents(po+r.a)}else{o++;oo=cents(oo+r.a)}
 });
 cfg.bk='y';gsave();
 $('gbk').hidden=true;GB={k:'',ph:'',direct:false,rows:[]};
 renderAll();
 toast('Earlier months added',(p?p+(p===1?' month':' months')+' ('+CUR+fmt(po)+') under '+nm+' paid':'')+(p&&o?' and ':'')+(o?o+(o===1?' month':' months')+' ('+CUR+fmt(oo)+') under '+nm+' owed':'')+'.');
 setTimeout(maybeBackAsk,0);
}
$('gbYes').onclick=function(){if(GB.ph==='ask'){GB.ph='review';gbDraw()}else gbSave()};
$('gbNo').onclick=function(){gbClose(true)};
/* one-time question for anyone who already has a section set up and has income from earlier months */
function maybeBackAsk(){
 if(locked||!uname||!$('wz').hidden||!$('tour').hidden||!$('tkmod').hidden||!$('wmod').hidden||!$('gnew').hidden||!$('gbk').hidden)return false;
 for(var i=0;i<GKINDS.length;i++){
  var k=GKINDS[i],c=GV[k];
  if(c&&!c.bk&&gBack(k).length){openBack(k,false);return true}
 }
 return false;
}

/* ---------- first-time setup guide ---------- */
var WZ=null,WSTEPS=[
 {t:'Your current balance',s:'How much money do you have right now (cash, mobile money, bank)? Skip it if you would rather start from zero.',f:'num',k:'bal'},
 {t:'Savings',s:'How much savings did you already have before using this app?',f:'num',k:'sav'},
 {t:'Investments',s:'How much do you already have invested?',f:'num',k:'inv'},
 {t:'Money you owe',s:'Add each person or company you owe, with the amount.',f:'list',k:'owe'},
 {t:'Money owed to you',s:'Add anyone who owes you money, with the amount.',f:'list',k:'owed'},
 {t:'Money you are expecting',s:'Add money you expect to receive. A date is optional; without one it goes to "Owed to me".',f:'exp',k:'exp'},
 {t:'Do you pay tithe?',s:'If you do, Cedi Tracker can work out your tithe for you and remind you at the end of each month.',f:'yn',k:'tyn',g:'tithe'},
 {t:'How is your tithe calculated?',s:'Choose the percentage and what it is worked out from. Tithe is usually 10% of your total income.',f:'basis',k:'tbasis',g:'tithe',pct:1},
 {t:'What are your running costs?',s:'Tick the spending that is taken out of your income before your tithe is worked out, for example fuel and car maintenance.',f:'costs',k:'tcost',g:'tithe'},
 {t:'Give to charity?',s:'Do you want to set aside a percentage of your income for charity? This is separate from tithe.',f:'yn',k:'cyn',g:'charity'},
 {t:'Charity percentage',s:'What percentage would you like to give, and what should it be worked out from?',f:'basis',k:'cbasis',g:'charity',pct:1},
 {t:'What are your running costs?',s:'Tick the spending that is taken out of your income before your charity amount is worked out.',f:'costs',k:'ccost',g:'charity'}
];
/* which steps are shown. In "only" mode (from Settings) just that section's steps are shown, without the Yes/No question. */
function wzOn(s){
 var o=WZ.only,p=s.g==='tithe'?'t':'c';
 if(!s.g)return !o;
 if(o&&o!==s.g)return false;
 if(s.f==='yn')return !o;
 if(!o&&WZ[p+'yn']!=='y')return false;
 if(s.f==='costs')return WZ[p+'basis']==='net';
 return true;
}
function wzVis(){var v=[];WSTEPS.forEach(function(s,i){if(wzOn(s))v.push(i)});return v}
function wzNextIdx(){var v=wzVis(),i=v.indexOf(WZ.i);return i>=0&&i<v.length-1?v[i+1]:-1}
function wzPrevIdx(){var v=wzVis(),i=v.indexOf(WZ.i);return i>0?v[i-1]:-1}
function startWizard(only){
 var ct=GV.tithe,cc=GV.charity;
 WZ={i:0,only:only||'',bal:'',sav:'',inv:'',owe:[],owed:[],exp:[],
  tyn:'',tpct:ct?String(ct.pct):'10',tbasis:ct?ct.basis:'gross',tcost:ct&&ct.costs.length?ct.costs.slice():gDefCosts(),
  cyn:'',cbasis:cc?cc.basis:'gross',cpct:cc?String(cc.pct):'',ccost:cc&&cc.costs.length?cc.costs.slice():(ct&&ct.costs.length?ct.costs.slice():gDefCosts())};
 WZ.i=wzVis()[0];$('wz').hidden=false;wzShow();
}
function maybeWizard(){
 if(locked||!uname||ls(SK,'')||!$('wz').hidden||!$('tour').hidden||!$('tkmod').hidden)return;
 if(items.length||debts.length){lsSet(SK,'1');return}
 startWizard();return true;
}
function wzList(){
 var s=WSTEPS[WZ.i];if(s.f==='num'||!$('wzL'))return;
 $('wzL').innerHTML=WZ[s.k].map(function(r,i){return '<div class="row"><span>'+esc(r.w)+(r.d?'<small>Expected '+r.d+'</small>':'')+'</span><span><b>'+fmt(r.a)+'</b><button aria-label="Remove" data-wr="'+i+'">×</button></span></div>'}).join('');
 document.querySelectorAll('[data-wr]').forEach(function(b){b.onclick=function(){WZ[s.k].splice(+b.dataset.wr,1);wzList()}});
}
function wzCostHtml(k){
 var sel=WZ[k]||[],l=gCostCats();
 sel.forEach(function(c){if(l.indexOf(c)<0)l.push(c)});
 return '<div id="wzCL">'+l.map(function(c){return '<label class="opt"><input type="checkbox" data-wcn="'+esc(c)+'"'+(sel.indexOf(c)>=0?' checked':'')+'>'+esc(c)+'</label>'}).join('')+'</div>'
  +'<input id="wzNC" type="text" maxlength="40" placeholder="Add a new cost category (e.g. Car maintenance)"><button class="pd" id="wzNCAdd">Add category</button>';
}
function wzAddCat(k){
 var v=$('wzNC').value.trim().slice(0,40);if(!v){$('wzNC').focus();return}
 if(reserved(v)){$('wzMsg').textContent='That name is reserved. Please choose another.';return}
 wzTake(false);
 var f=allCats('out').filter(function(c){return c.toLowerCase()===v.toLowerCase()})[0];
 if(!f){XC.out.push(v);jset(CK,XC);fillCats();fillBCats();f=v}
 if(gCostCats().indexOf(f)<0){$('wzMsg').textContent='That category cannot be a running cost.';return}
 var s=WZ[k]||[];if(s.indexOf(f)<0)s.push(f);WZ[k]=s;
 wzShow();
}
function wzShow(){
 var s=WSTEPS[WZ.i],h='',vis=wzVis(),p=s.g==='tithe'?'t':'c';
 $('wzStep').textContent='Step '+(vis.indexOf(WZ.i)+1)+' of '+vis.length;$('wzT').textContent=s.t;$('wzS').textContent=s.s;$('wzMsg').textContent='';
 if(s.f==='num')h='<input id="wzA" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Amount ('+esc(CUR)+')" value="'+esc(WZ[s.k]||'')+'">';
 else if(s.f==='yn')h='<label class="opt"><input type="radio" name="wzYn" value="y"'+(WZ[s.k]==='y'?' checked':'')+'>Yes</label><label class="opt"><input type="radio" name="wzYn" value="n"'+(WZ[s.k]==='n'?' checked':'')+'>No</label>';
 else if(s.f==='basis'){
  var b=WZ[p+'basis']==='net'?'net':'gross',tt=s.g==='tithe';
  h='<label class="lbl" for="wzP">Percentage</label><input id="wzP" type="number" inputmode="decimal" min="0.1" max="100" step="0.1" placeholder="Percentage (for example '+(tt?'10':'5')+')" value="'+esc(WZ[p+'pct']||'')+'">'
   +'<label class="opt"><input type="radio" name="wzB" value="gross"'+(b==='gross'?' checked':'')+'>Of my total income for the month'+(tt?'. This is the usual way.':'')+'</label>'
   +'<label class="opt"><input type="radio" name="wzB" value="net"'+(b==='net'?' checked':'')+'>Of what is left of my income after running costs ('+(tt?'like fuel and car maintenance':'such as fuel')+') are taken out</label>';
 }
 else if(s.f==='costs')h=wzCostHtml(s.k);
 else h='<input id="wzW" type="text" maxlength="60" placeholder="'+(s.f==='exp'?'Who is it from?':'Name')+'"><input id="wzA" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Amount ('+esc(CUR)+')">'+(s.f==='exp'?'<input id="wzD" type="date" min="'+today()+'" aria-label="Expected date (optional)">':'')+'<button class="pd" id="wzAdd">Add to list</button><div id="wzL" style="margin-top:8px"></div>';
 $('wzBody').innerHTML=h;
 if($('wzAdd'))$('wzAdd').onclick=function(){$('wzMsg').textContent=wzAdd()};
 if($('wzNCAdd'))$('wzNCAdd').onclick=function(){wzAddCat(s.k)};
 wzList();
 $('wzBack').hidden=vis.indexOf(WZ.i)===0;$('wzNext').textContent=wzNextIdx()<0?'Finish':'Next';
 $('wzSkip').hidden=!!WZ.only;$('wzAll').textContent=WZ.only?'Cancel':'Skip the whole setup';
}
function wzAdd(){
 var s=WSTEPS[WZ.i],w=$('wzW').value.trim(),a=cents(parseFloat($('wzA').value)),d=$('wzD')?$('wzD').value:'';
 if(!w&&$('wzA').value==='')return '';
 if(!w)return 'Enter a name.';
 if(!(a>=0.01))return 'Enter an amount of 0.01 or more.';
 if(d&&d<today())return 'The date cannot be in the past.';
 WZ[s.k].push({w:w.slice(0,60),a:a,d:d});$('wzW').value='';$('wzA').value='';if($('wzD'))$('wzD').value='';wzList();return '';
}
function wzTake(strict){
 var s=WSTEPS[WZ.i];
 if(s.f==='num'){var v=$('wzA').value;if(v!==''&&!(parseFloat(v)>=0))return 'Enter a valid amount.';WZ[s.k]=v;return ''}
 if(s.f==='yn'){var r=document.querySelector('input[name=wzYn]:checked');if(r){WZ[s.k]=r.value;return ''}return strict?'Choose Yes or No, or tap Skip this step.':''}
 if(s.f==='basis'){
  var b=document.querySelector('input[name=wzB]:checked');if(b)WZ[s.k]=b.value;
  if(s.pct){var pv=parseFloat($('wzP').value);if(!(pv>0&&pv<=100))return strict?'Enter a percentage between 0.1 and 100.':'';WZ[(s.g==='tithe'?'t':'c')+'pct']=String(Math.round(pv*100)/100)}
  return '';
 }
 if(s.f==='costs'){var l=[];document.querySelectorAll('#wzCL input:checked').forEach(function(i){l.push(i.dataset.wcn)});WZ[s.k]=l;return strict&&!l.length?'Tick at least one cost, or go back and choose total income.':''}
 return wzAdd();
}
/* save the tithe / charity answers */
function wzGive(){
 var o=WZ.only,made=[];
 function one(k,p,pct){
  var net=WZ[p+'basis']==='net'&&WZ[p+'cost'].length>0,old=GV[k];
  GV[k]={pct:pct,basis:net?'net':'gross',costs:net?WZ[p+'cost'].slice():[],start:old?old.start:today().slice(0,7),rec:old?old.rec:true,bk:old?old.bk:''};
  made.push(GNAME[k]);
 }
 if(o==='tithe'||(!o&&WZ.tyn==='y')){var tp=parseFloat(WZ.tpct);if(tp>0&&tp<=100)one('tithe','t',tp)}
 if(o==='charity'||(!o&&WZ.cyn==='y')){var pc=parseFloat(WZ.cpct);if(pc>0&&pc<=100)one('charity','c',pc)}
 gsave();
 return made;
}
function wzFinish(){
 if(WZ.only){
  var m1=wzGive();$('wz').hidden=true;WZ=null;renderAll();
  if(m1.length)toast(m1[0]+' saved','Find it in the menu. It adds up from the start of this month.');
  maybeBackAsk();
  return;
 }
 var t=today(),bal=cents(parseFloat(WZ.bal)),sv=cents(parseFloat(WZ.sav)),iv=cents(parseFloat(WZ.inv));
 if(bal>=0.01)addEntry('in',bal,'Opening balance','Balance when I started',t,{ob:1});
 if(sv>=0.01)OPEN.Savings=sv;
 if(iv>=0.01)OPEN.Investment=iv;
 osave();
 WZ.owe.forEach(function(r){debts.push({id:Date.now()+Math.random(),k:'owe',w:r.w,a:r.a,n:'Opening balance',d:'',p:false})});
 WZ.owed.forEach(function(r){debts.push({id:Date.now()+Math.random(),k:'owed',w:r.w,a:r.a,n:'Opening balance',d:'',p:false})});
 dsave();
 WZ.exp.forEach(function(r){addExpect(r.w,r.a,'',r.d)});
 var made=wzGive();
 lsSet(SK,'1');lsSet(GAK,'1');$('wz').hidden=true;WZ=null;renderAll();
 toast('All set','Your starting details are saved.'+(made.length?' '+made.join(' and ')+' '+(made.length>1?'are':'is')+' now in the menu.':'')+' You can change anything later.');
 maybeBackAsk();
}
$('wzNext').onclick=function(){var e=wzTake(true);if(e){$('wzMsg').textContent=e;return}var n=wzNextIdx();if(n<0)wzFinish();else{WZ.i=n;wzShow()}};
$('wzSkip').onclick=function(){var n=wzNextIdx();if(n<0)wzFinish();else{WZ.i=n;wzShow()}};
$('wzBack').onclick=function(){wzTake(false);var n=wzPrevIdx();if(n>=0){WZ.i=n;wzShow()}};
$('wzAll').onclick=function(){
 if(WZ.only){$('wz').hidden=true;WZ=null;return}
 if(!confirm('Skip the setup? You can run it again later from Settings.'))return;
 lsSet(SK,'1');$('wz').hidden=true;WZ=null;
};
$('rsetup').onclick=function(){startWizard()};

/* ---------- name / greeting ---------- */
function showGreet(){
 if(uname){var p=PR.list.length>1?PR.list.filter(function(x){return x.id===PID})[0].name:'';$('greet').textContent='Hello '+uname+(p?' · '+p:'');$('greet').hidden=false;$('wmod').hidden=true}
 else{$('wtitle').textContent='What is your name?';$('wsub').textContent='Enter your name so the app can greet you.';$('wgo').textContent='Continue';$('wcancel').hidden=true;$('wmod').hidden=false}
}
$('greet').onclick=function(){$('wtitle').textContent='Edit your name';$('wsub').textContent='Update the name shown at the top of your tracker.';$('wgo').textContent='Save name';$('wname').value=uname;$('wcancel').hidden=false;$('wmod').hidden=false;$('wname').focus()};
$('wcancel').onclick=function(){$('wmod').hidden=true};
$('wgo').onclick=function(){var v=$('wname').value.trim();if(!v){$('wname').focus();return}var nm=v.slice(0,60);if(AP.owner){AP.owner=nm;jset(PK,PR)}else{mainName=nm;lsSet(NK,nm)}uname=nm;showGreet();afterUnlock()};
$('wname').onkeydown=function(e){if(e.key==='Enter')$('wgo').click()};

/* ---------- settings: notifications ---------- */
function bindS(id,key,chk){
 var el=$(id);if(chk)el.checked=!!S[key];else el.value=S[key];
 el.onchange=function(){if(!chk&&!el.value)return;S[key]=chk?el.checked:el.value;jset(NSK,S)};
}
bindS('nstyle','style');bindS('nbud','bud',1);bindS('nxr','xr',1);bindS('ngiv','giv',1);bindS('ndebt','debt',1);bindS('nmorn','morn',1);bindS('nmt','mt');bindS('neve','eve',1);bindS('net','et');bindS('ninc','inc',1);bindS('nexp','exp',1);bindS('nbal','bal',1);
function updStat(){
 var t='Phone notifications are not supported here. Pop-ups inside the app still work.';
 if('Notification' in window){var p=Notification.permission;t=p==='granted'?'Phone notifications are allowed.':p==='denied'?'Phone notifications are blocked. Allow them for this app in your phone settings.':'Phone notifications are not allowed yet.'}
 $('nstat').textContent=t;
}
$('nperm').onclick=function(){
 if(!('Notification' in window)){updStat();return}
 try{var r=Notification.requestPermission(function(){updStat()});if(r&&r.then)r.then(updStat)}catch(e){updStat()}
};
$('ntest').onclick=function(){notify('Cedi Tracker','This is how your notifications will look.','test')};

/* ---------- backup & restore ---------- */
$('bkp').onclick=function(){
 var p,data;
 try{
  p=PR.list.filter(function(x){return x.id===PID})[0];
  data={app:'Cedi Tracker',exported:today(),name:uname,profile:p.name,currency:CUR,items:items,cats:XC,budgets:budgets,debts:debts,open:OPEN,expect:expect,thr:AT,rec:REC,giving:GV,extra:XM};
 }catch(e){$('bmsg').textContent='Could not create backup file.';return}
 saveBackup(JSON.stringify(data,null,2),'cedi-tracker-backup-'+p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+today(),function(prot){
  $('bmsg').textContent=prot?'Password-protected backup saved. Keep the password safe, it cannot be recovered.':'Backup file saved.';markBk();updBk();rPrompts();
 });
};
$('rst').onclick=function(){$('rfile').value='';$('rfile').click()};
/* restore messages also show on the PIN screen, where Settings is not reachable yet */
function bm(t){$('bmsg').textContent=t;if(locked)$('lkMsg').textContent=t}
function lockRestored(){
 lsSet(WSK,'1');lkSet('intro','Your backup was restored. ');$('lkRestore').hidden=true;$('lkMsg').textContent='';
}
$('lkRestore').onclick=function(){$('lkMsg').textContent='';$('rfile').value='';$('rfile').click()};
var DRE={test:function(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;var p=s.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);return d.getFullYear()===+p[0]&&d.getMonth()===+p[1]-1&&d.getDate()===+p[2]}};
function isNum(v){return typeof v==='number'&&isFinite(v)}
function str(v){return typeof v==='string'?v.slice(0,200):''}
function cleanBackup(d){
 if(!d||d.app!=='Cedi Tracker'||!Array.isArray(d.items))throw new Error('format');
 var out={items:[],debts:[],budgets:dict(),cats:{out:[],in:[]},name:'',cur:'',open:{},expect:[],rec:[],thr:null,giving:null,extra:null};
 d.items.forEach(function(x){
  if(!x||!isNum(x.a)||x.a<=0||!isNum(x.id)||!DRE.test(x.d)||(x.t!=='in'&&x.t!=='out'))throw new Error('entry');
  var e={id:x.id,t:x.t,a:x.a,c:str(x.c)||'Other',n:str(x.n),d:x.d};
  if(typeof x.w==='string'&&x.w&&x.w.length<=40)e.w=x.w;if(isNum(x.dl))e.dl=x.dl;if(isNum(x.pl))e.pl=x.pl;if(typeof x.tm==='string'&&/^\d{2}:\d{2}$/.test(x.tm))e.tm=x.tm;if(x.ob)e.ob=1;if(x.tr)e.tr=1;if(x.lg)e.lg=1;out.items.push(e);
 });
 (d.debts===undefined?[]:d.debts).forEach(function(x){
  if(!x||!isNum(x.a)||x.a<=0||!isNum(x.id)||(x.k!=='owe'&&x.k!=='owed')||(x.d&&!DRE.test(x.d))||(x.pd&&!DRE.test(x.pd)))throw new Error('debt');
  var pays=[];
  (x.pays===undefined?[]:x.pays).forEach(function(q){
   if(!q||!isNum(q.a)||q.a<=0||(q.d&&!DRE.test(q.d)))throw new Error('payment');
   var pp={a:q.a,d:q.d||''};if(isNum(q.eid))pp.eid=q.eid;pays.push(pp);
  });
  var dd={id:x.id,k:x.k,w:str(x.w),a:x.a,n:str(x.n),d:x.d||'',p:!!x.p,pd:x.pd||''};
  if(isNum(x.eid))dd.eid=x.eid;if(x.lent)dd.lent=1;if(typeof x.aw==='string'&&x.aw&&x.aw.length<=40)dd.aw=x.aw;if(pays.length)dd.pays=pays;if(x.ask&&typeof x.ask==='object')dd.ask={last:str(x.ask.last),n:isNum(x.ask.n)?x.ask.n:0,pend:str(x.ask.pend)};out.debts.push(dd);
 });
 var bd=d.budgets;
 if(bd&&typeof bd==='object'&&!Array.isArray(bd))Object.keys(bd).forEach(function(k){if(isNum(bd[k])&&bd[k]>0)out.budgets[str(k)]=bd[k]});
 var ct=d.cats;
 if(ct&&typeof ct==='object')['out','in'].forEach(function(t){if(Array.isArray(ct[t]))ct[t].forEach(function(c){if(typeof c==='string'&&c.trim()&&!reserved(c.trim()))out.cats[t].push(c.trim().slice(0,60))})});
 if(d.open&&typeof d.open==='object')['Savings','Investment'].forEach(function(k){if(isNum(d.open[k])&&d.open[k]>0)out.open[k]=d.open[k]});
 (Array.isArray(d.expect)?d.expect:[]).forEach(function(q){if(q&&isNum(q.id)&&isNum(q.a)&&q.a>0&&DRE.test(q.d))out.expect.push({id:q.id,w:str(q.w),a:q.a,n:str(q.n),d:q.d,r:{},cn:str(q.cn)})});
 if(Array.isArray(d.thr)&&d.thr.length===3&&isNum(d.thr[0])&&d.thr[0]>0&&d.thr[1]>d.thr[0]&&d.thr[2]>d.thr[1])out.thr=d.thr;
 (Array.isArray(d.rec)?d.rec:[]).forEach(function(q){if(q&&isNum(q.id)&&isNum(q.a)&&q.a>0&&(q.t==='in'||q.t==='out')&&(q.f==='w'||q.f==='m')&&isNum(q.dy)&&DRE.test(q.s))out.rec.push({id:q.id,t:q.t,a:q.a,c:str(q.c)||'Other',n:str(q.n),f:q.f,dy:q.dy,s:q.s,l:DRE.test(q.l)?q.l:''})});
 out.giving=gclean(d.giving);out.extra=xclean(d.extra);
 out.name=typeof d.name==='string'?d.name.trim().slice(0,60):'';
 out.cur=typeof d.currency==='string'?d.currency.trim().slice(0,5):'';
 return out;
}
$('rfile').onchange=function(){
 var f=this.files&&this.files[0];if(!f)return;
 var reader=new FileReader();
 reader.onload=function(){
  var ra=null;try{ra=JSON.parse(reader.result)}catch(e){}
  if(ra&&ra.app==='Cedi Tracker'&&ra.enc===1){askRestorePw(ra);return}
  applyBackup(reader.result);
 };
 reader.readAsText(f);
};
function applyBackup(text){
 var c,when='unknown date',ra=null;try{ra=JSON.parse(text)}catch(e){}
 if(ra&&ra.app==='Cedi Tracker'&&Array.isArray(ra.profiles)){restoreAll(ra);return}
 try{var raw=JSON.parse(text);c=cleanBackup(raw);if(raw.exported&&DRE.test(raw.exported))when=raw.exported}
 catch(e){bm('Could not use this file. Choose a valid Cedi Tracker backup. Your current data was not changed.');return}
 if(hasData()&&!ask('This will replace the current data of this profile with the backup from '+when+'.'))return;
 items=c.items;debts=c.debts;budgets=Object.assign(dict(),c.budgets);XC=c.cats;flags={};jset(FK,flags);OPEN=c.open;osave();expect=c.expect;esave();REC=c.rec;rsave();AT=c.thr||[250,500,750];jset(ATK,AT);GV=c.giving;gsave();XM=c.extra;xsave();
 if(c.cur){CUR=c.cur;lsSet(CUK,CUR)}
 migrate(false);dsave();
 if(c.name&&!mainName&&!AP.owner){mainName=c.name;lsSet(NK,mainName);uname=mainName;showGreet()}
 applyCur();fillCats();renderAll();
 markBk();renderAll();bm('Backup restored successfully.');if(locked&&!LK)lockRestored();
}

/* ---------- password-protected backups ---------- */
var BPK='cedi-tracker-bkprot-v1',BKSH='',BKCB=null,RSO=null,BK_ITER=600000;
function cryptoOK(){return !!(window.crypto&&crypto.subtle&&window.TextEncoder&&window.TextDecoder)}
function pwKey(pw,salt,iter){
 return crypto.subtle.importKey('raw',new TextEncoder().encode(pw.normalize('NFC')),'PBKDF2',false,['deriveKey']).then(function(k){
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:iter,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 });
}
function encBackup(text,pw){
 var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 return pwKey(pw,salt,BK_ITER).then(function(key){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,new TextEncoder().encode(text))}).then(function(ct){
  return JSON.stringify({app:'Cedi Tracker',enc:1,note:'Password-protected Cedi Tracker backup. Open it with Restore backup in the app.',kdf:'PBKDF2-SHA256',iter:BK_ITER,cipher:'AES-256-GCM',salt:b64(salt),iv:b64(iv),data:b64(ct)});
 });
}
function decBackup(o,pw){
 var salt,iv,ct,it=+o.iter;
 try{salt=unb64(o.salt);iv=unb64(o.iv);ct=unb64(o.data)}catch(e){return Promise.reject(new Error('bad'))}
 if(!(it>=100000&&it<=3000000)||salt.length<8||iv.length!==12)return Promise.reject(new Error('bad'));
 return pwKey(pw,salt,it).then(function(key){return crypto.subtle.decrypt({name:'AES-GCM',iv:iv},key,ct)}).then(function(buf){return new TextDecoder().decode(buf)});
}
function bkModeUI(){
 var on=cryptoOK()&&$('bkProt').checked;
 $('bkPwBox').hidden=!on;$('bkPlain').hidden=on||!cryptoOK();$('bkNoCrypto').hidden=cryptoOK();$('bkProtRow').hidden=!cryptoOK();
}
function askBkPw(cb){
 BKCB=cb;$('bkProt').checked=ls(BPK,'1')!=='0';$('bkPw1').value='';$('bkPw2').value='';$('bkErr').textContent='';pwHideAll();
 bkModeUI();$('bkmod').hidden=false;if(!$('bkPwBox').hidden)$('bkPw1').focus();
}
function bkClose(res){$('bkmod').hidden=true;$('bkPw1').value='';$('bkPw2').value='';pwHideAll();var cb=BKCB;BKCB=null;if(cb)cb(res)}
$('bkProt').onchange=bkModeUI;
$('bkGo').onclick=function(){
 var prot=cryptoOK()&&$('bkProt').checked,pw='';
 if(prot){
  pw=$('bkPw1').value;
  if(pw.length<8){$('bkErr').textContent='Use at least 8 characters.';$('bkPw1').focus();return}
  if(pw!==$('bkPw2').value){$('bkErr').textContent='The two passwords do not match.';$('bkPw2').focus();return}
 }
 if(cryptoOK())lsSet(BPK,prot?'1':'0');
 bkClose(prot?pw:'');
};
$('bkCancel').onclick=function(){bkClose(null)};
['bkPw1','bkPw2'].forEach(function(id){$(id).onkeydown=function(e){if(e.key==='Enter')$('bkGo').click()}});
function saveBackup(text,base,after){
 var share=BKSH==='go';BKSH='';
 askBkPw(function(pw){
  if(pw===null){$('bmsg').textContent='Backup cancelled. Nothing was saved.';return}
  function put(t,name,prot){
   if(share){
    try{
     var file=new File([t],name+'.json',{type:'application/json'}),sd={files:[file],title:'Cedi Tracker backup'};
     if(navigator.canShare&&navigator.canShare(sd)){
      navigator.share(sd).then(function(){after(prot)},function(e){$('bmsg').textContent=e&&e.name==='AbortError'?'Sharing cancelled. Nothing was marked as backed up.':'Could not share the file. Use Download backup instead.'});
      return;
     }
    }catch(e){}
    $('bmsg').textContent='Sharing files is not available here, so the backup was downloaded instead.';
   }
   try{
    var blob=new Blob([t],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=u;a.download=name+'.json';document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(u)},4000);after(prot);
   }catch(e){$('bmsg').textContent='Could not create backup file.'}
  }
  if(!pw){put(text,base,false);return}
  $('bmsg').textContent='Protecting the backup...';
  encBackup(text,pw).then(function(t){put(t,base+'-protected',true)},function(){$('bmsg').textContent='Could not protect the backup with a password. Nothing was saved.'});
 });
}
function askRestorePw(o){
 if(!cryptoOK()){bm('This backup is password-protected, and this browser cannot open protected backups.');return}
 RSO=o;$('rsPw').value='';$('rsErr').textContent='';$('rsGo').disabled=false;pwHideAll();$('rsmod').hidden=false;$('rsPw').focus();
}
function rsClose(){$('rsmod').hidden=true;$('rsPw').value='';pwHideAll();RSO=null}
$('rsGo').onclick=function(){
 var pw=$('rsPw').value,o=RSO;
 if(!o)return;
 if(!pw){$('rsErr').textContent='Enter the password.';return}
 $('rsErr').textContent='Checking...';$('rsGo').disabled=true;
 decBackup(o,pw).then(function(text){$('rsGo').disabled=false;rsClose();applyBackup(text)},function(){$('rsGo').disabled=false;$('rsErr').textContent='Wrong password, or the file is damaged. Your data was not changed.'});
};
$('rsCancel').onclick=function(){rsClose();bm('Restore cancelled. Your data was not changed.')};
$('rsPw').onkeydown=function(e){if(e.key==='Enter')$('rsGo').click()};
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(!$('bkmod').hidden)$('bkCancel').click();else if(!$('rsmod').hidden)$('rsCancel').click()});

/* ---------- guided tour ---------- */
var TSTEPS=[
 {t:'Welcome to Cedi Tracker',b:'Here is a quick look at what the app can do. It takes about a minute, and you can skip it at any time. You can replay it later from Settings or About.',pg:'home'},
 {t:'Your balance',b:'This is your balance. Money left at the end of a month is carried forward, so each new month starts with the balance of the month before. The line under Money in and Money out shows how much was brought forward. Money you move into Savings or Investment, or lend to someone, is shown on its own line and is not counted as spending. Tap the number or the Hide button to blur it, so nobody sees it by accident.',pg:'home',sel:'.balrow'},
 {t:'Record money',b:'Choose Received for money in or Spent for money out, type the amount, then tap Add entry. If you have set up accounts, pick which account the money is in. Forgot something? You can record entries up to 30 days back.',pg:'home',sel:'#pg-home .seg'},
 {t:'Categories',b:'Pick a category for each entry. Choose "+ New category" to add your own, and rename or delete your own later. Some are special: Loan, Money lent, Debt and Debt repayment update your Debts, and Savings and Investment feed their own pages.',pg:'home',sel:'#cat'},
 {t:'Where your money went',b:'These bars show how much you spent in each category. The colour moves from green to red as the amount grows, so big spending stands out. Savings, investment and money you lend are left out, because that money is moved, not spent.',pg:'home',sel:'#bars',up:1},
 {t:'Budgets',b:'Set a monthly limit for a spending category. The bar fills as you spend, and you get an alert at 25%, 50%, 75% and 100%.',pg:'home',sel:'#bcat',up:1},
 {t:'Day, week and month',b:'See every day of this week (tap a day to open it in Summary), each week of this month, and the whole month at a glance.',pg:'home',sel:'#days',up:1},
 {t:'Today\'s entries',b:'Your entries for today appear here with Edit and delete buttons. Each entry also records the time. Older days are in Summary.',pg:'home',sel:'#list',up:1},
 {t:'The menu',b:'Tap the menu button at the top left to open this menu: Home, Summary, Overview, Accounts, Savings, Investment, Debts, Expecting, Recurring, Settings and About. Tithe and Charity appear here too once you set them up.',pg:'home',menu:1,sel:'#drawer nav'},
 {t:'Profiles',b:'Tap your profile here to add up to 3 profiles, for example Personal and Church. A profile can share your PIN or have its own PIN and name. You can send money between profiles that share a PIN.',pg:'home',menu:1,sel:'#profbtn'},
 {t:'Summary',b:'Pick Daily, Weekly, Monthly or Range (any two dates) to see totals and entries. The entries list starts short, and buttons under it show more. Search only looks inside the period you picked and adds up the results. Export to Excel, or copy and share as text.',pg:'sum',sel:'#sk'},
 {t:'Overview',b:'Net worth adds your balance, savings, investments and money owed to you, then takes off what you owe. Below it, a chart shows your income and spending for the last 6 or 12 months.',pg:'ovw',sel:'#pg-ovw .card'},
 {t:'Accounts',b:'Add accounts such as Cash, MoMo and Bank. Pick the account when you add an entry, move money between accounts, and tap Check to compare an account with its real balance.',pg:'acct',sel:'#pg-acct .card'},
 {t:'Savings and Investment',b:'Money you spend into Savings or Investment is added here, and money you receive from them is taken off. "Opening amount" is what you already had before using the app.',pg:'sav',sel:'#savT'},
 {t:'Savings goals',b:'Add goals with a target amount and an optional date. Your savings fill the goals in order from the top, and each goal shows how much is left and roughly what to put aside each month.',pg:'sav',sel:'#goalsCard'},
 {t:'Debts',b:'Track money you owe and money owed to you. Receiving a Loan, lending money (Spent, then Money lent) or paying a Debt from the Home page updates this automatically. When someone pays what they owe you, tap Pay in full or Record payment and the money is added to your balance. Payment for work counts as income and towards tithe, but lent money paid back does not. Add a due date to get reminders 7, 3 and 1 day before, and on the day. Tick debts to export a statement.',pg:'debts',sel:'.dsum'},
 {t:'Expecting money',b:'Add money you expect to receive, with a date. You get reminders 7, 3 and 1 day before, and a question on the day. If it did not arrive, it moves to Debts and the app asks each morning for a week.',pg:'exp',sel:'#xw'},
 {t:'Tithe and charity setup',b:'When you first set up the app, you are asked if you pay tithe. If you do, you choose the percentage (10% is usual) and how it is worked out: from your total income for the month, or from what is left after running costs such as fuel and car maintenance. If you say no, no Tithe item is created, and you can set it up here in Settings at any time.',pg:'set',sel:'#givCard'},
 {t:'Tithe month by month',b:'The Tithe page in the menu adds up this month\'s tithe day by day. When the month ends you get a reminder, and during the first week of the new month you can tap Paid or Not paid. Paid moves it to Tithe paid. Not paid moves it to Tithe owed while the new month starts adding up. If you already have income recorded from earlier months, the app offers to work out those months too, and asks which ones you have already paid.',pg:'set',sel:'#givCard'},
 {t:'Charity giving',b:'You can also add a Charity section, for example if you do not pay tithe but want to give a percentage of your income to charity. You choose any percentage, and it works the same way, with its own page, reminders, owed and paid lists.',pg:'set',sel:'#givCard'},
 {t:'Your tithe page',b:'This is your tithe page. The top card shows what has added up so far this month, with a day by day list. Below it you see what is waiting for your answer, what you owe, and what you have paid. How it is calculated can be changed at the bottom.',pg:'tithe',sel:'#pg-tithe .card',when:function(){return !!GV.tithe}},
 {t:'Your charity page',b:'This is your charity page. It adds up the percentage you chose, day by day, and works like the tithe page: reminders at month end, then Paid or Not paid, with owed and paid lists below.',pg:'charity',sel:'#pg-charity .card',when:function(){return !!GV.charity}},
 {t:'Your PIN',b:'A PIN is optional. If you set one, the app asks for it each time it opens. You can set it, change it or turn it off here. If you forget a PIN, the only way back in is to erase the records on this phone, so keep a backup.',pg:'set',sel:'#secCard'},
 {t:'Import, share and look',b:'Import old records from an Excel or CSV file. Back up your records and share the file by WhatsApp, Google Drive or email. Under Appearance you can choose light or dark mode.',pg:'set',sel:'#impCard'},
 {t:'Settings',b:'Change the currency (your amounts are converted at the current rate), set notifications and their times, and back up or restore your records. On a new phone, tap "I already have a backup" on the first screen to bring your records across.',pg:'set',sel:'#cursel'},
 {t:'You are ready',b:'Tip: download a backup from Settings regularly. To see this tour again, go to Settings or About and tap "Take the app tour".',pg:'home'}
];
var TI=0,THL=null,TS=[];
function tourBuild(){TS=TSTEPS.filter(function(s){return !s.when||s.when()})}
function tourClear(){if(THL){THL.classList.remove('tour-hl','tour-sp');THL=null}}
function tourShow(){
 var s=TS[TI],last=TI===TS.length-1;
 tourClear();showPage(s.pg||'home');if(s.menu)openMenu();
 $('tourN').textContent='Step '+(TI+1)+' of '+TS.length;$('tourT').textContent=s.t;$('tourB').textContent=s.b;
 $('tourBar').style.width=Math.round((TI+1)/TS.length*100)+'%';
 $('tourBack').hidden=TI===0;$('tourSkip').hidden=last;$('tourNext').textContent=last?'Finish':'Next';
 var el=s.sel?document.querySelector(s.sel):null;
 if(el&&s.up)el=el.closest('.card')||el;
 var inDrawer=el&&el.closest('#drawer');
 if(el&&el.getClientRects().length){
  THL=el;el.classList.add('tour-hl');if(!inDrawer)el.classList.add('tour-sp');
  $('tour').classList.remove('dim');
  if(!inDrawer)setTimeout(function(){if(THL===el)el.scrollIntoView({behavior:'smooth',block:'start'})},80);
 }else $('tour').classList.add('dim');
 $('tourNext').focus();
}
function tourOpen(){tourBuild();TI=0;$('tour').hidden=false;tourShow()}
function tourClose(){tourClear();$('tour').hidden=true;$('tour').classList.remove('dim');closeMenu();showPage('home');if(!maybeWizard()&&!maybeGiveAsk())maybeBackAsk()}
$('tourNext').onclick=function(){if(TI>=TS.length-1)tourClose();else{TI++;tourShow()}};
$('tourBack').onclick=function(){if(TI>0){TI--;tourShow()}};
$('tourSkip').onclick=tourClose;
function maybeTour(){
 if(locked||!uname||ls(TK,'')||!$('tkmod').hidden||!$('tour').hidden||!$('wmod').hidden)return false;
 $('tkmod').hidden=false;return true;
}
function afterUnlock(){if(!maybeTour()&&!maybeWizard()&&!maybeGiveAsk())maybeBackAsk()}
$('tkYes').onclick=function(){lsSet(TK,'1');$('tkmod').hidden=true;tourOpen()};
$('tkNo').onclick=function(){lsSet(TK,'1');$('tkmod').hidden=true;if(!maybeWizard()&&!maybeGiveAsk())maybeBackAsk()};
$('tourSet').onclick=tourOpen;
$('tourAbout').onclick=tourOpen;

/* ---------- keep several open windows in step ---------- */
function reloadData(){
 items=jget(KEY,[]);if(!Array.isArray(items))items=[];
 XC=jget(CK,{});if(!XC||typeof XC!=='object'||Array.isArray(XC))XC={};XC.out=Array.isArray(XC.out)?XC.out:[];XC.in=Array.isArray(XC.in)?XC.in:[];
 var bd=jget(BK,{});budgets=Object.assign(dict(),(bd&&typeof bd==='object'&&!Array.isArray(bd))?bd:{});
 debts=jget(DK,[]);if(!Array.isArray(debts))debts=[];
 REC=jget(RCK,[]);if(!Array.isArray(REC))REC=[];
 flags=jget(FK,{});if(!flags||typeof flags!=='object'||Array.isArray(flags))flags={};
 OPEN=jget(OPK,{});if(!OPEN||typeof OPEN!=='object'||Array.isArray(OPEN))OPEN={};
 expect=jget(EK,[]);if(!Array.isArray(expect))expect=[];
 GV=gclean(jget(GK,null));XM=xclean(jget(XMK,null));
 var at=jget(ATK,[250,500,750]);AT=(Array.isArray(at)&&at.length===3&&at[0]>0&&at[1]>at[0]&&at[2]>at[1])?at:[250,500,750];
 CUR=ls(CUK,'GH₵');
 var keep=editId?entryById(editId):null;
 if(editId&&!keep)endEdit();
 fillCats(keep?keep.c:undefined);fillBCats();applyCur();renderAll();
}
window.addEventListener('storage',function(e){
 if(e.storageArea!==localStorage)return;
 var k=e.key;
 if(k===null){location.reload();return}
 if(k===KEY||k===DK||k===BK||k===CK||k===OPK||k===EK||k===RCK||k===ATK||k===CUK||k===FK||k===GK||k===XMK)reloadData();
 else if(k===LKK){LK=jget(LKK,null);updLockUI()}
 else if(k===NK){mainName=ls(NK,'');if(!AP.owner){uname=mainName;showGreet()}}
 else if(k===NSK){S=Object.assign({style:'both',xr:true,bud:true,morn:true,mt:'07:00',eve:true,et:'21:00',inc:true,exp:true,bal:true,giv:true,debt:true},jget(NSK,{}))}
 else if(k===PK){var np=jget(PK,null);if(np&&Array.isArray(np.list)){PR.list=np.list;var ap=PR.list.filter(function(x){return x.id===PID})[0];if(!ap){location.reload();return}AP=ap;setProfileUI();rtr();updPinKind();if(!$('pmod').hidden)rp()}}
});

/* ---------- backups: reminder and all profiles ---------- */
function canShareFiles(){try{return !!(navigator.canShare&&navigator.canShare({files:[new File(['x'],'a.json',{type:'application/json'})]}))}catch(e){return false}}
$('bkShare').onclick=function(){BKSH='go';$('bkp').click();BKSH=''};
$('bkpAllShare').onclick=function(){BKSH='go';$('bkpAll').click();BKSH=''};
function markBk(){jset(LBK,{d:today(),n:items.length,z:''})}
function shareable(){return PR.list.filter(function(p){return PG(p)===PG(AP)})}
function bkDue(){
 if(!items.length)return false;
 var b=jget(LBK,null),t=today();
 if(b&&b.z&&b.z>t)return false;
 if(!b||!b.d)return items.length>=10;
 var ch=items.length-(b.n||0);
 return ch>=50||(daysTo(b.d,t)>=14&&ch!==0);
}
function updBk(){
 if(!$('bklast'))return;
 var b=jget(LBK,null);
 $('bkpAll').hidden=shareable().length<2;
 $('bkShare').hidden=!canShareFiles();$('bkpAllShare').hidden=$('bkpAll').hidden||!canShareFiles();
 $('bklast').textContent=b&&b.d?'Last backup of this profile: '+b.d+(items.length>b.n?' ('+(items.length-b.n)+' new entries since).':'.'):'No backup of this profile yet.';
}
function readProf(p){
 var s=sfxFor(p.id);
 return {id:p.id,name:p.name,currency:ls('cedi-tracker-cur-v1'+s,'GH₵'),items:jget('cedi-tracker-v1'+s,[]),cats:jget('cedi-tracker-cats-v1'+s,{}),budgets:jget('cedi-tracker-budgets-v1'+s,{}),debts:jget('cedi-tracker-debts-v1'+s,[]),open:jget('cedi-tracker-open-v1'+s,{}),expect:jget('cedi-tracker-expect-v1'+s,[]),rec:jget('cedi-tracker-recur-v1'+s,[]),thr:jget('cedi-tracker-thr-v1'+s,null),giving:jget('cedi-tracker-giving-v1'+s,null),extra:jget('cedi-tracker-extra-v1'+s,null)};
}
$('bkpAll').onclick=function(){
 var ps,data;
 try{ps=shareable().map(readProf);data={app:'Cedi Tracker',all:1,exported:today(),name:uname,profiles:ps}}
 catch(e){$('bmsg').textContent='Could not create backup file.';return}
 saveBackup(JSON.stringify(data,null,2),'cedi-tracker-backup-all-profiles-'+today(),function(prot){
  ps.forEach(function(p){lsSet('cedi-tracker-lastbk-v1'+sfxFor(p.id),JSON.stringify({d:today(),n:Array.isArray(p.items)?p.items.length:0,z:''}))});
  $('bmsg').textContent=(prot?'Password-protected backup saved for ':'Backup saved for ')+ps.length+' profiles. Profiles with their own PIN are not included; back those up from inside each one.'+(prot?' Keep the password safe, it cannot be recovered.':'');updBk();rPrompts();
 });
};
function restoreAll(ra){
 var when=DRE.test(ra.exported)?ra.exported:'unknown date',list=[];
 try{ra.profiles.slice(0,3).forEach(function(q){list.push({q:q,c:cleanBackup(Object.assign({},q,{app:'Cedi Tracker'}))})})}
 catch(e){bm('Could not use this file. Choose a valid Cedi Tracker backup. Your current data was not changed.');return}
 if(!list.length){bm('This backup has no profiles.');return}
 if((hasData()||PR.list.length>1)&&!ask('This will replace the data of the matching profiles that share this PIN with the backup from '+when+' ('+list.length+' profile'+(list.length>1?'s':'')+'). Profiles with their own PIN are not touched.'))return;
 var done=0,skip=0;
 function nd(t){return function(x){return !DEF[t].some(function(d){return d.toLowerCase()===x.toLowerCase()})}}
 list.forEach(function(e){
  var nm=String(e.q.name||'Profile').trim().slice(0,30)||'Profile',c=e.c,t=shareable().filter(function(p){return p.name.toLowerCase()===nm.toLowerCase()})[0];
  if(!t){
   var id=['p1','p2','p3'].filter(function(i){return !PR.list.some(function(p){return p.id===i})})[0];
   if(!id||PR.list.length>=3){skip++;return}
   t={id:id,name:nm};PR.list.push(t);jset(PK,PR);
  }
  var s=sfxFor(t.id);
  jset('cedi-tracker-v1'+s,c.items);jset('cedi-tracker-cats-v1'+s,{out:c.cats.out.filter(nd('out')),in:c.cats.in.filter(nd('in'))});
  jset('cedi-tracker-budgets-v1'+s,c.budgets);jset('cedi-tracker-debts-v1'+s,c.debts);jset('cedi-tracker-open-v1'+s,c.open);
  jset('cedi-tracker-expect-v1'+s,c.expect);jset('cedi-tracker-recur-v1'+s,c.rec);jset('cedi-tracker-thr-v1'+s,c.thr||[250,500,750]);jset('cedi-tracker-giving-v1'+s,c.giving||gclean(null));jset('cedi-tracker-extra-v1'+s,c.extra||xclean(null));
  jset('cedi-tracker-bflags-v1'+s,{});if(c.cur)lsSet('cedi-tracker-cur-v1'+s,c.cur);
  jset('cedi-tracker-lastbk-v1'+s,{d:today(),n:c.items.length,z:''});done++;
 });
 if(typeof ra.name==='string'&&ra.name.trim()&&!mainName&&!AP.owner){mainName=ra.name.trim().slice(0,60);lsSet(NK,mainName);uname=mainName;showGreet()}
 reloadData();setProfileUI();rtr();updPinKind();
 bm('Restored '+done+' profile'+(done===1?'':'s')+'.'+(skip?' '+skip+' skipped because there was no room for another profile.':''));if(locked&&!LK&&done)lockRestored();
}

/* ---------- quick add ---------- */
var QA=[];
function rqa(){
 var cut=addDays(today(),-60),ok=items.filter(function(x){return !fixed(x)&&x.d>=cut&&allCats(x.t).indexOf(x.c)>=0&&x.c!=='Loan'&&x.c!=='Debt'&&x.c!=='Debt repayment'}).sort(function(a,b){return b.id-a.id}),cnt=dict();
 function key(x){return x.t+'|'+x.c+'|'+x.a+'|'+(x.n||'')}
 ok.forEach(function(x){var k=key(x);if(!cnt[k])cnt[k]={x:x,n:0};cnt[k].n++});
 QA=[];
 if(ok[0])QA.push({x:ok[0],last:1});
 Object.keys(cnt).filter(function(k){return cnt[k].n>=2&&(!ok[0]||k!==key(ok[0]))}).sort(function(a,b){return cnt[b].n-cnt[a].n}).slice(0,4).forEach(function(k){QA.push({x:cnt[k].x})});
 $('qawrap').hidden=!QA.length;
 $('qa').innerHTML=QA.map(function(q,i){return '<button class="pd" data-q="'+i+'">'+(q.last?'Repeat last: ':'')+(q.x.t==='in'?'+':'-')+fmt(q.x.a)+' '+esc(q.x.c)+'</button>'}).join('');
 document.querySelectorAll('[data-q]').forEach(function(b){b.onclick=function(){
  var x=QA[+b.dataset.q].x;if(editId)endEdit();
  setType(x.t);fillCats(x.c);$('amt').value=x.a;$('note').value=x.n||'';$('date').value=today();$('amt').focus();
 }});
}

/* ---------- search entries (only inside the period chosen above: day, week or month) ---------- */
function rq(){
 var r=sumRange(),q=$('qs').value.trim().toLowerCase(),t=$('qt').value;
 $('qper').textContent='Search covers only: '+r[2];
 if(!q&&!t){$('qsum').textContent='Type something to search, or choose Received or Spent to list those entries.';$('qtot').innerHTML='';$('qlist').innerHTML='';return}
 var res=items.filter(function(x){
  if(x.d<r[0]||x.d>r[1])return false;
  if(t&&x.t!==t)return false;
  if(!q)return true;
  return (x.c+' '+(x.n||'')+' '+lname(x)+' '+x.a+' '+fmt(x.a)+' '+x.d).toLowerCase().indexOf(q)>=0;
 }).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0}),i=0,o=0,ni=0,no=0;
 res.forEach(function(x){if(x.ob)return;if(x.t==='in'){i+=x.a;ni++}else{o+=x.a;no++}});
 $('qsum').textContent=res.length?sxN(res.length)+' found'+(res.length>50?' · showing the newest 50':''):'No matching entries in this period.';
 var bx='';
 if(res.length){
  if(t?t==='in':ni>0)bx+='<div><small>Total received</small><b class="in">'+CUR+fmt(i)+'</b></div>';
  if(t?t==='out':no>0)bx+='<div><small>Total spent</small><b class="out">'+CUR+fmt(o)+'</b></div>';
 }
 $('qtot').innerHTML=bx?'<div class="sub" style="margin:10px 0">'+bx+'</div>':'';
 $('qlist').innerHTML=res.slice(0,50).map(function(x){return eRow(x,true)}).join('');
 bindEntryBtns('#qlist');
}
$('qs').oninput=rq;$('qt').onchange=rq;

/* ---------- recurring entries ---------- */
var RDAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function findRec(id){return REC.filter(function(r){return String(r.id)===String(id)})[0]}
function recLatest(r,t){
 var p=t.split('-'),y=+p[0],m=+p[1]-1;
 if(r.f==='w')return addDays(t,-((new Date(y,m,+p[2]).getDay()-r.dy+7)%7));
 function at(yy,mm){return yy+'-'+pad(mm+1)+'-'+pad(Math.min(r.dy,new Date(yy,mm+1,0).getDate()))}
 var c=at(y,m);if(c<=t)return c;return m?at(y,m-1):at(y-1,11);
}
function recDue(r){var l=recLatest(r,today());return l>=r.s&&l>(r.l||'')?l:''}
function recAdd(r){
 var d=recDue(r);if(!d)return;
 if(r.t==='in'&&(r.c==='Savings'||r.c==='Investment')&&r.a>fundTotal(r.c)+0.005){toast('Not added','You only have '+CUR+fmt(Math.max(fundTotal(r.c),0))+' in '+r.c.toLowerCase()+'.');return}
 var dt=d<addDays(today(),-BACK)?today():d;
 addEntry(r.t,r.a,r.c,r.n,dt);r.l=d;rsave();
 if(r.t==='out')checkBudget(r.c,dt.slice(0,7),false);
 renderAll();
}
function recFill(){
 var t=$('rt').value,old=$('rc').value;
 var l=allCats(t).filter(function(c){return c!=='Loan'&&c!=='Debt'&&c!=='Money lent'&&c!=='Debt repayment'&&!(t==='in'&&(c==='Savings'||c==='Investment'))});
 $('rc').innerHTML=l.map(function(c){return '<option'+(c===old?' selected':'')+'>'+esc(c)+'</option>'}).join('');
}
function recDays(){
 var h='';
 if($('rf').value==='w')[1,2,3,4,5,6,0].forEach(function(d){h+='<option value="'+d+'">'+RDAYS[(d+6)%7]+'</option>'});
 else for(var i=1;i<=31;i++)h+='<option value="'+i+'">Day '+i+' of the month'+(i>28?' (last day in shorter months)':'')+'</option>';
 $('rd').innerHTML=h;
}
function rrec(){
 recFill();
 $('rlist').innerHTML=REC.length?REC.map(function(r){return '<div class="row"><span><b>'+esc(r.c)+'</b>'+(r.n?' · '+esc(r.n):'')+'<small>'+(r.t==='in'?'Money in':'Money out')+' · '+(r.f==='w'?'Every '+RDAYS[(r.dy+6)%7]:'Day '+r.dy+' of each month')+'</small></span><span class="'+(r.t==='in'?'in':'out')+'"><b>'+fmt(r.a)+'</b><button aria-label="Delete recurring entry" data-rd="'+r.id+'">×</button></span></div>'}).join(''):'<p class="empty">Nothing recurring yet.</p>';
 document.querySelectorAll('[data-rd]').forEach(function(b){b.onclick=function(){
  var r=findRec(b.dataset.rd);if(!r||!ask('Delete the recurring entry "'+r.c+'" ('+CUR+fmt(r.a)+')? Entries already added stay.'))return;
  REC=REC.filter(function(y){return y!==r});rsave();renderAll();
 }});
}
$('rt').onchange=recFill;$('rf').onchange=recDays;
$('rsave').onclick=function(){
 var m=$('rmsg'),a=cents(parseFloat($('ra').value)),c=$('rc').value;m.textContent='';
 if(!c){m.textContent='Choose a category.';return}
 if(!(a>=0.01)){m.textContent='Enter an amount of 0.01 or more.';$('ra').focus();return}
 REC.push({id:Date.now()+Math.random(),t:$('rt').value,a:a,c:c,n:$('rn').value.trim(),f:$('rf').value,dy:+$('rd').value,s:today(),l:''});
 rsave();$('ra').value='';$('rn').value='';renderAll();
 toast('Recurring entry added','You will be asked on the due day. Nothing is added by itself.');
};

/* ---------- look: light / dark ---------- */
function applyTheme(){
 var t=ls(THK,'auto');
 if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);else document.documentElement.removeAttribute('data-theme');
 document.querySelectorAll('meta[name=theme-color]').forEach(function(m){if(!m.dataset.o)m.dataset.o=m.getAttribute('content');m.setAttribute('content',t==='light'?'#f4f6f5':t==='dark'?'#101815':m.dataset.o)});
}
$('themesel').value=ls(THK,'auto');
$('themesel').onchange=function(){lsSet(THK,this.value);applyTheme()};
applyTheme();

/* ---------- summary: custom range ---------- */
$('sfrom').value=today().slice(0,7)+'-01';$('sto').value=today();
$('sfrom').onchange=rsum;$('sto').onchange=rsum;

/* ---------- accounts (cash, mobile money, bank) ---------- */
var ACUI={chk:'',res:null};
function acctById(id){return XM.accts.filter(function(a){return a.id===id})[0]}
function anx(x){var a=x.w&&acctById(x.w);return a?' · '+esc(a.name):''}
function defW(){return XM.last&&acctById(XM.last)?XM.last:(XM.accts[0]?XM.accts[0].id:'')}
function acctBal(id){var b=0;items.forEach(function(x){if(x.w===id)b+=x.t==='in'?x.a:-x.a});XM.moves.forEach(function(m){if(m.t===id)b+=m.a;if(m.f===id)b-=m.a});return cents(b)}
function unassigned(){var n=0,b=0;items.forEach(function(x){if(!x.w||!acctById(x.w)){n++;b+=x.t==='in'?x.a:-x.a}});return {n:n,b:cents(b)}}
function fillAcc(preset){
 var wrap=$('accwrap');
 if(!XM.accts.length){wrap.hidden=true;$('acc').innerHTML='';return}
 var ex=editId?entryById(editId):null,none=!!(ex&&(!ex.w||!acctById(ex.w))),cur=preset!==undefined?preset:($('acc').value||(none?'':XM.last));
 if(cur&&!acctById(cur))cur='';
 if(!cur&&!none)cur=XM.accts[0].id;
 wrap.hidden=false;
 $('acc').innerHTML=(none?'<option value=""'+(cur===''?' selected':'')+'>No account</option>':'')+XM.accts.map(function(a){return '<option value="'+esc(a.id)+'"'+(a.id===cur?' selected':'')+'>'+esc(a.name)+'</option>'}).join('');
}
function newId(){return 'a'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36)}
function rac(){
 var un=unassigned(),h='',tot=0;
 if(!XM.accts.length)h='<p class="empty">No accounts yet. Add one below, for example Cash, MoMo or Bank.</p>';
 XM.accts.forEach(function(a){
  var b=acctBal(a.id),open=ACUI.chk===a.id;tot+=b;
  h+='<div class="row"><span class="nm"><b>'+esc(a.name)+'</b></span><span><b class="sb'+(b<0?' out':'')+'">'+money(b)+'</b><button class="pd" data-ack="'+esc(a.id)+'">'+(open?'Close':'Check')+'</button><button class="pd" data-acr="'+esc(a.id)+'">Rename</button><button aria-label="Delete account" data-acd="'+esc(a.id)+'">×</button></span>';
  if(open){
   h+='<label class="lbl" for="ckV" style="width:100%">Balance in your real '+esc(a.name)+' account</label><div class="pf" style="width:100%;margin-top:0"><input id="ckV" type="number" inputmode="decimal" step="0.01" placeholder="Amount you have now"><button class="pd" id="ckGo">Compare</button></div>';
   var r=ACUI.res;
   if(r){
    if(Math.abs(r.diff)<0.005)h+='<p class="empty" style="width:100%">It matches. Your records agree with the account.</p>';
    else h+='<p class="empty" style="width:100%">Your records say '+money(r.rec)+' and you entered '+money(r.real)+'. You have '+CUR+fmt(Math.abs(r.diff))+(r.diff>0?' more':' less')+' than your records show.</p><button class="pd" id="ckFix" style="margin-top:6px">Add '+CUR+fmt(Math.abs(r.diff))+' as money '+(r.diff>0?'received':'spent')+'</button>';
   }
  }
  h+='</div>';
 });
 if(XM.accts.length&&un.n)h+='<div class="row"><span class="nm"><b>Not in any account</b><small>'+sxN(un.n)+'</small></span><span><b class="sb'+(un.b<0?' out':'')+'">'+money(un.b)+'</b></span><div class="pf" style="width:100%"><select id="acAsg" aria-label="Account">'+XM.accts.map(function(a){return '<option value="'+esc(a.id)+'">'+esc(a.name)+'</option>'}).join('')+'</select><button class="pd" id="acAsgGo">Put these entries in this account</button></div></div>';
 if(XM.accts.length)h+='<p class="empty" style="margin-top:8px">Total: <b class="sb">'+money(cents(tot+un.b))+'</b>. This matches your balance on Home.</p>';
 $('acList').innerHTML=h;
 var have=XM.accts.map(function(a){return a.name.toLowerCase()});
 $('acQuick').innerHTML=['Cash','MoMo','Bank'].filter(function(n){return have.indexOf(n.toLowerCase())<0}).map(function(n){return '<button class="pd" data-acq="'+n+'">'+n+'</button>'}).join('');
 document.querySelectorAll('[data-acq]').forEach(function(b){b.onclick=function(){$('acName').value=b.dataset.acq;$('acBal').focus()}});
 document.querySelectorAll('[data-ack]').forEach(function(b){b.onclick=function(){ACUI={chk:ACUI.chk===b.dataset.ack?'':b.dataset.ack,res:null};rac();if($('ckV'))$('ckV').focus()}});
 if($('ckGo'))$('ckGo').onclick=function(){
  var v=parseFloat($('ckV').value);if(!isFinite(v)){$('ckV').focus();return}
  var rec=acctBal(ACUI.chk);ACUI.res={real:cents(v),rec:rec,diff:cents(v-rec)};rac();
 };
 if($('ckFix'))$('ckFix').onclick=function(){
  var r=ACUI.res,id=ACUI.chk;if(!r)return;
  var t=r.diff>0?'in':'out';ensureCat(t,'Balance adjustment');
  addEntry(t,Math.abs(r.diff),'Balance adjustment','Balance check',today(),{w:id});
  ACUI={chk:'',res:null};renderAll();toast('Entry added','The difference of '+CUR+fmt(Math.abs(r.diff))+' was recorded so your records match the account.');
 };
 if($('acAsgGo'))$('acAsgGo').onclick=function(){
  var id=$('acAsg').value,a=acctById(id);if(!a)return;
  if(!ask('Put all '+un.n+' entries that are not in an account into "'+a.name+'"?'))return;
  items.forEach(function(x){if(!x.w||!acctById(x.w))x.w=id});save();renderAll();
 };
 document.querySelectorAll('[data-acr]').forEach(function(b){b.onclick=function(){
  var a=acctById(b.dataset.acr),v=(prompt('Account name:',a.name)||'').trim().slice(0,30);
  if(!v||v===a.name)return;
  if(XM.accts.some(function(x){return x!==a&&x.name.toLowerCase()===v.toLowerCase()})){alert('You already have an account with that name.');return}
  a.name=v;xsave();renderAll();
 }});
 document.querySelectorAll('[data-acd]').forEach(function(b){b.onclick=function(){
  var a=acctById(b.dataset.acd);if(!a)return;
  if(!ask('Delete the account "'+a.name+'"? Its entries stay, but they will no longer be in any account.'))return;
  items.forEach(function(x){if(x.w===a.id)delete x.w});save();
  XM.accts=XM.accts.filter(function(x){return x!==a});XM.moves=XM.moves.filter(function(m){return m.f!==a.id&&m.t!==a.id});
  if(XM.last===a.id)XM.last='';
  ACUI={chk:'',res:null};xsave();renderAll();
 }});
 $('mvCard').hidden=XM.accts.length<2;
 if(XM.accts.length>=2){
  var of=$('mvF').value,ot=$('mvT').value,opts=XM.accts.map(function(a){return '<option value="'+esc(a.id)+'">'+esc(a.name)+'</option>'}).join('');
  $('mvF').innerHTML=opts;$('mvT').innerHTML=opts;
  $('mvF').value=acctById(of)?of:XM.accts[0].id;$('mvT').value=acctById(ot)&&ot!==$('mvF').value?ot:XM.accts.filter(function(a){return a.id!==$('mvF').value})[0].id;
  $('mvList').innerHTML=XM.moves.slice().sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:b.id-a.id}).slice(0,8).map(function(m){return '<div class="row"><span>'+esc(acctById(m.f).name)+' to '+esc(acctById(m.t).name)+(m.n?' · '+esc(m.n):'')+'<small>'+m.d+'</small></span><span><b>'+fmt(m.a)+'</b><button aria-label="Delete move" data-mvd="'+m.id+'">×</button></span></div>'}).join('');
  document.querySelectorAll('[data-mvd]').forEach(function(b){b.onclick=function(){XM.moves=XM.moves.filter(function(m){return String(m.id)!==b.dataset.mvd});xsave();renderAll()}});
 }
}
$('acAdd').onclick=function(){
 var m=$('acMsg'),nm=$('acName').value.trim().slice(0,30),bal=cents(parseFloat($('acBal').value));m.textContent='';
 if(!nm){m.textContent='Enter a name for the account.';$('acName').focus();return}
 if(reserved(nm)){m.textContent='That name is reserved. Please choose another.';return}
 if(XM.accts.length>=12){m.textContent='You can have up to 12 accounts.';return}
 if(XM.accts.some(function(a){return a.name.toLowerCase()===nm.toLowerCase()})){m.textContent='You already have an account with that name.';return}
 var first=!XM.accts.length,id=newId();XM.accts.push({id:id,name:nm});if(!XM.last)XM.last=id;
 if(bal>=0.01)addEntry('in',bal,'Opening balance','Starting balance in '+nm,today(),{ob:1,w:id});
 xsave();$('acName').value='';$('acBal').value='';renderAll();
 toast('Account added',first&&items.some(function(x){return !x.w})?'Your earlier entries are not in an account yet. Use "Put these entries in this account" on the Accounts page.':nm+' was added.');
};
$('mvGo').onclick=function(){
 var m=$('mvMsg'),f=$('mvF').value,t=$('mvT').value,a=cents(parseFloat($('mvA').value));m.textContent='';
 if(!acctById(f)||!acctById(t)||f===t){m.textContent='Choose two different accounts.';return}
 if(!(a>=0.01)){m.textContent='Enter an amount of 0.01 or more.';$('mvA').focus();return}
 var bal=acctBal(f);if(a>bal+0.005){m.textContent='That is more than the '+CUR+fmt(Math.max(bal,0))+' in '+acctById(f).name+'.';return}
 XM.moves.push({id:Date.now()+Math.random(),f:f,t:t,a:a,d:today(),n:$('mvN').value.trim().slice(0,100)});
 xsave();$('mvA').value='';$('mvN').value='';renderAll();toast('Money moved',CUR+fmt(a)+' moved from '+acctById(f).name+' to '+acctById(t).name+'.');
};

/* ---------- overview: net worth and the last months ---------- */
var OVN=6,MSHORT=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
document.querySelectorAll('#ovk button').forEach(function(b){b.onclick=function(){OVN=+b.dataset.n;document.querySelectorAll('#ovk button').forEach(function(x){x.classList.toggle('on',x===b)});rov()}});
function rov(){
 var bal=bfBefore('9999-12-31'),sv=fundTotal('Savings'),iv=fundTotal('Investment'),ow=0,od=0;
 debts.forEach(function(x){if(!x.p){var r=x.a-paidAmt(x);if(x.k==='owe')ow+=r;else od+=r}});
 var nw=cents(bal+sv+iv+od-ow);
 $('nwT').textContent=money(nw);$('nwT').className='bal sb '+(nw<0?'out':'');
 function row(l,v,c){return '<div class="row"><span>'+l+'</span><span class="sb '+c+'"><b>'+money(v)+'</b></span></div>'}
 $('nwList').innerHTML=row('Money in hand (your balance)',bal,bal<0?'out':'')+row('Savings',sv,'')+row('Investment',iv,'')+row('Owed to me',od,'in')+row('I owe',-ow,ow?'out':'');
 var t=today(),y=+t.slice(0,4),m=+t.slice(5,7),ms=[];
 for(var i=OVN-1;i>=0;i--){var d=new Date(y,m-1-i,1);ms.push(d.getFullYear()+'-'+pad(d.getMonth()+1))}
 var data=ms.map(function(k){var tl=tally(items.filter(function(x){return x.d.slice(0,7)===k}));return {k:k,inc:tl.inc,exp:tl.exp}});
 var max=Math.max.apply(null,data.map(function(d){return Math.max(d.inc,d.exp)}).concat([1]));
 var W=360,H=170,pl=6,pr=6,pt=8,pb=24,cw=(W-pl-pr)/OVN,bw=Math.max(3,Math.min(16,cw/2-2)),ch=H-pt-pb;
 var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Income and spending for the last '+OVN+' months"><line x1="'+pl+'" y1="'+(H-pb)+'" x2="'+(W-pr)+'" y2="'+(H-pb)+'" style="stroke:var(--line)"/>';
 data.forEach(function(d,i){
  var x0=pl+i*cw+cw/2,hi=ch*d.inc/max,ho=ch*d.exp/max,lb=MSHORT[+d.k.slice(5,7)-1];
  svg+='<rect class="cbi" x="'+(x0-bw-1).toFixed(1)+'" y="'+(H-pb-hi).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+hi.toFixed(1)+'" rx="2"/><rect class="cbo" x="'+(x0+1).toFixed(1)+'" y="'+(H-pb-ho).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+ho.toFixed(1)+'" rx="2"/><text class="ct" x="'+x0.toFixed(1)+'" y="'+(H-9)+'" text-anchor="middle">'+lb+'</text>';
 });
 svg+='</svg>';
 $('ovChart').innerHTML=svg+'<p class="empty" style="margin:4px 0 10px"><span class="dot" style="background:var(--in)"></span>Money in &nbsp; <span class="dot" style="background:var(--out)"></span>Money out. Savings, investment and money you lend are not counted as spending.</p>';
 var st=' style="grid-template-columns:1.3fr 1fr 1fr 1fr"';
 $('ovTab').innerHTML='<div class="rw rh"'+st+'><span></span><span>In</span><span>Out</span><span>Left</span></div>'+data.slice().reverse().map(function(d){var l=cents(d.inc-d.exp);return '<div class="rw"'+st+'><span>'+MSHORT[+d.k.slice(5,7)-1]+' '+d.k.slice(0,4)+'</span><span class="in">'+fmt(d.inc)+'</span><span class="out">'+fmt(d.exp)+'</span><span class="'+(l<0?'out':'in')+'">'+(l<0?'-':'')+fmt(Math.abs(l))+'</span></div>'}).join('');
}

/* ---------- savings goals (on the Savings page) ---------- */
$('pg-sav').insertAdjacentHTML('beforeend','<div class="card" id="goalsCard"><h2>Savings goals</h2><p class="empty" style="margin-bottom:8px">Your savings fill the goals in order, from the top. Use the arrow to change which goal comes first.</p><div id="goalList"></div><input id="gName" type="text" maxlength="40" placeholder="Goal (e.g. New phone)" style="margin-top:10px"><input id="gTgt" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Target amount"><label class="lbl" for="gDate">Target date (optional)</label><input id="gDate" type="date"><p class="err" id="gMsg" role="alert"></p><button class="add" id="gAdd">Add goal</button></div>');
function rgoals(){
 var pool=Math.max(0,fundTotal('Savings')),h='',t=today();
 XM.goals.forEach(function(g,i){
  var al=Math.min(pool,g.t);pool=cents(pool-al);
  var pc=Math.min(100,Math.round(al/g.t*100)),done=al>=g.t-0.005,rem=cents(g.t-al),info=done?'Reached':CUR+fmt(rem)+' to go';
  if(g.d&&!done){var left=daysTo(t,g.d);if(left<0)info+=' · the target date has passed';else{var mo=Math.max(1,Math.ceil(left/30.4));info+=' · about '+CUR+fmt(Math.ceil(rem/mo*100)/100)+' a month until '+g.d}}
  h+='<div class="row"><span class="nm"><b>'+esc(g.name)+'</b><small>'+CUR+fmt(al)+' of '+CUR+fmt(g.t)+' · '+pc+'%</small><small>'+esc(info)+'</small></span><span>'+(i?'<button class="pd" data-gup="'+g.id+'" aria-label="Move up">↑</button>':'')+'<button aria-label="Delete goal" data-gdel="'+g.id+'">×</button></span><div class="track"><i class="'+(done?'l1':'l2')+'" style="width:'+pc+'%"></i></div></div>';
 });
 $('goalList').innerHTML=h||'<p class="empty">No goals yet. Add one below.</p>';
 document.querySelectorAll('[data-gup]').forEach(function(b){b.onclick=function(){var i=XM.goals.findIndex(function(g){return String(g.id)===b.dataset.gup});if(i>0){var q=XM.goals.splice(i,1)[0];XM.goals.splice(i-1,0,q);xsave();rgoals()}}});
 document.querySelectorAll('[data-gdel]').forEach(function(b){b.onclick=function(){var g=XM.goals.filter(function(x){return String(x.id)===b.dataset.gdel})[0];if(!g||!ask('Delete the goal "'+g.name+'"? Your savings are not affected.'))return;XM.goals=XM.goals.filter(function(x){return x!==g});xsave();rgoals()}});
}
$('gAdd').onclick=function(){
 var m=$('gMsg'),nm=$('gName').value.trim().slice(0,40),tg=cents(parseFloat($('gTgt').value)),d=$('gDate').value;m.textContent='';
 if(!nm){m.textContent='Enter a name for the goal.';$('gName').focus();return}
 if(!(tg>=0.01)){m.textContent='Enter a target amount.';$('gTgt').focus();return}
 if(d&&d<today()){m.textContent='The target date cannot be in the past.';return}
 if(XM.goals.length>=20){m.textContent='You can have up to 20 goals.';return}
 XM.goals.push({id:Date.now()+Math.random(),name:nm,t:tg,d:d});xsave();
 $('gName').value='';$('gTgt').value='';$('gDate').value='';rgoals();
};

/* ---------- import old records from CSV or Excel ---------- */
var IMP=null;
function impMsg(t){$('impBox').innerHTML='<p class="empty">'+esc(t)+'</p>'}
function csvParse(text){
 text=text.replace(/^\uFEFF/,'');
 var first=text.split(/\r?\n/)[0]||'',sep=first.split(';').length>first.split(',').length?';':',',rows=[],row=[],f='',q=false;
 function end(){row.push(f);f='';if(row.some(function(x){return x.trim()!==''}))rows.push(row);row=[]}
 for(var i=0;i<text.length;i++){
  var c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;
  else if(c===sep){row.push(f);f=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;end()}
  else f+=c;
 }
 end();return rows;
}
function impOk(y,mo,d){var t=new Date(y,mo-1,d);return t.getFullYear()===y&&t.getMonth()===mo-1&&t.getDate()===d?y+'-'+pad(mo)+'-'+pad(d):''}
function impDate(v){
 if(v===null||v===undefined||v==='')return '';
 if(typeof v==='number'){if(v>20000&&v<80000){var u=new Date(Math.round((v-25569)*86400000));return u.getUTCFullYear()+'-'+pad(u.getUTCMonth()+1)+'-'+pad(u.getUTCDate())}return ''}
 var s=String(v).trim(),m;
 if(m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))return impOk(+m[1],+m[2],+m[3]);
 if(m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/)){var y=+m[3];if(y<100)y+=2000;return impOk(y,+m[2],+m[1])}
 var t=new Date(s);if(!isNaN(t.getTime())&&/[a-z]/i.test(s))return impOk(t.getFullYear(),t.getMonth()+1,t.getDate());
 return '';
}
function impNum(v){
 if(typeof v==='number')return isFinite(v)?v:NaN;
 var s=String(v===undefined||v===null?'':v).trim();if(!s)return NaN;
 var neg=/^\(.*\)$/.test(s)||/^-/.test(s)||/-$/.test(s);
 s=s.replace(/[^\d.,]/g,'');
 if(/^\d+,\d{1,2}$/.test(s))s=s.replace(',','.');else s=s.replace(/,/g,'');
 var n=parseFloat(s);return isFinite(n)?(neg?-n:n):NaN;
}
function impType(v){
 var s=String(v===undefined||v===null?'':v).trim().toLowerCase();
 if(/^(in|received|receive|income|credit|cr|money in|deposit|\+)$/.test(s))return 'in';
 if(/^(out|spent|spend|expense|expenses|debit|dr|money out|withdrawal|payment|-)$/.test(s))return 'out';
 return '';
}
function colOf(h,re){for(var i=0;i<h.length;i++)if(re.test(h[i]))return i;return -1}
var IMPSP=['loan','money lent','debt','debt repayment','savings','investment','transfer in','transfer out','opening balance'];
function impParse(rows){
 if(!rows||rows.length<2){impMsg('That file has no records in it.');return}
 var h=rows[0].map(function(x){return String(x===undefined||x===null?'':x).trim().toLowerCase()});
 var cD=colOf(h,/^(date|day|when)/),cT=colOf(h,/^(type|kind|direction|in\/out|received\/spent)/),cC=colOf(h,/^(category|cat)/),cA=colOf(h,/^(amount|amt|value|total|sum)/),cN=colOf(h,/^(note|notes|description|details|memo|narration)/),cI=colOf(h,/^(money in|received|income|credit|in)$/),cO=colOf(h,/^(money out|spent|expense|expenses|debit|out)$/);
 if(cD<0||(cA<0&&(cI<0||cO<0))){impMsg('I could not find the columns. The first row should have headings such as Date, Type, Category, Amount and Note. Download the template to see an example.');return}
 var t0=today(),ex=dict(),good=[],bad=[],remap=0,dup=0,nin=0,nout=0,lo='',hi='';
 items.forEach(function(x){var k=x.d+'|'+x.t+'|'+x.a+'|'+x.c.toLowerCase()+'|'+(x.n||'');ex[k]=(ex[k]||0)+1});
 rows.slice(1,5001).forEach(function(r,i){
  var line=i+2,d=impDate(r[cD]),t='',a=NaN;
  if(!d){bad.push('Row '+line+': the date was not recognised');return}
  if(d>t0){bad.push('Row '+line+': the date is in the future');return}
  if(cI>=0&&cO>=0&&cA<0){var vi=impNum(r[cI]),vo=impNum(r[cO]);if(vi>0){t='in';a=vi}else if(vo>0){t='out';a=vo}}
  else{
   a=impNum(r[cA]);
   if(cT>=0){t=impType(r[cT]);if(!t){bad.push('Row '+line+': the type must be Received or Spent');return}a=Math.abs(a)}
   else if(isFinite(a)){t=a<0?'out':'in';a=Math.abs(a)}
  }
  if(!t||!(a>=0.01)){bad.push('Row '+line+': the amount was not recognised');return}
  var c=String(cC>=0&&r[cC]!==undefined?r[cC]:'').trim().slice(0,40)||'Other';
  if(IMPSP.indexOf(c.toLowerCase())>=0){c='Other';remap++}
  var n=String(cN>=0&&r[cN]!==undefined?r[cN]:'').trim().slice(0,200);
  a=cents(a);
  var k=d+'|'+t+'|'+a+'|'+c.toLowerCase()+'|'+n;
  if(ex[k]>0){ex[k]--;dup++;return}
  good.push({t:t,a:a,c:c,n:n,d:d});if(t==='in')nin++;else nout++;
  if(!lo||d<lo)lo=d;if(!hi||d>hi)hi=d;
 });
 IMP={rows:good};
 var h2='<div class="gh" style="margin-top:12px">Ready to import</div><p class="empty" style="color:var(--ink);line-height:1.6">'+sxN(good.length)+' ('+nin+' received, '+nout+' spent)'+(good.length?', dated '+lo+' to '+hi:'')+'.'+(dup?' '+sxN(dup)+' already in the app will be skipped.':'')+(remap?' '+sxN(remap)+' used a category that is linked to Debts, Savings or Investment, so they will go under Other. Add those from Home instead.':'')+'</p>';
 if(bad.length)h2+='<p class="empty" style="margin-top:6px">'+sxN(bad.length).replace('entries','rows').replace('entry','row')+' could not be read and will be left out. '+esc(bad.slice(0,3).join('. '))+(bad.length>3?'...':'.')+'</p>';
 if(good.length){
  if(XM.accts.length)h2+='<label class="lbl" for="impAcc">Put them in this account</label><select id="impAcc"><option value="">No account</option>'+XM.accts.map(function(a){return '<option value="'+esc(a.id)+'">'+esc(a.name)+'</option>'}).join('')+'</select>';
  h2+='<div class="pf"><button class="add" id="impGo" style="flex:2">Import '+sxN(good.length)+'</button><button class="ghost" id="impNo" style="flex:1;margin:0">Cancel</button></div>';
 }
 $('impBox').innerHTML=h2;
 if($('impGo'))$('impGo').onclick=impApply;
 if($('impNo'))$('impNo').onclick=function(){IMP=null;$('impBox').innerHTML=''};
}
function impApply(){
 if(!IMP||!IMP.rows.length)return;
 var w=$('impAcc')?$('impAcc').value:'',base=Date.now(),newCats=0,out=[];
 IMP.rows.forEach(function(r,i){
  var c=r.c,f=allCats(r.t).filter(function(x){return x.toLowerCase()===c.toLowerCase()})[0];
  if(f)c=f;else if(newCats<30&&!reserved(c)){XC[r.t].push(c);newCats++}else c='Other';
  var e={id:base+i/1000+Math.random()/1e6,t:r.t,a:r.a,c:c,n:r.n,d:r.d};
  if(w)e.w=w;out.push(e);
 });
 if(newCats){jset(CK,XC);fillCats();fillBCats()}
 items=items.concat(out);save();
 var n=out.length;IMP=null;$('impBox').innerHTML='';renderAll();
 toast('Records imported',sxN(n)+' added.'+(newCats?' '+newCats+' new categor'+(newCats>1?'ies were':'y was')+' created.':''));
}
$('impTpl').onclick=function(){
 var csv='Date,Type,Category,Amount,Note\r\n'+today()+',Received,Salary,2500,Example: monthly salary\r\n'+today()+',Spent,Fuel,150,Example: fuel for the week\r\n';
 try{var b=new Blob([csv],{type:'text/csv'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='cedi-tracker-import-template.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)}catch(e){impMsg('Could not create the template here.')}
};
$('impPick').onclick=function(){$('impFile').value='';$('impFile').click()};
$('impFile').onchange=function(){
 var f=this.files&&this.files[0];if(!f)return;
 var rd_=new FileReader();
 if(/\.xlsx?$/i.test(f.name)){
  if(typeof XLSX==='undefined'){impMsg('Excel files need a tool that loads when you are online. Try again online, or save the file as CSV and choose that instead.');return}
  rd_.onload=function(){try{var wb=XLSX.read(new Uint8Array(rd_.result),{type:'array'});impParse(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:''}))}catch(e){impMsg('Could not read that Excel file.')}};
  rd_.readAsArrayBuffer(f);
 }else{rd_.onload=function(){try{impParse(csvParse(String(rd_.result)))}catch(e){impMsg('Could not read that file.')}};rd_.readAsText(f)}
};

/* ---------- one-time prompt for people who already use the app ---------- */
function maybeGiveAsk(){
 if(locked||!uname||ls(GAK,'')||GV.tithe||GV.charity)return false;
 if(!(ls(SK,'')||items.length||debts.length))return false;
 if(!$('wz').hidden||!$('tour').hidden||!$('tkmod').hidden||!$('wmod').hidden)return false;
 lsSet(GAK,'1');$('gnew').hidden=false;return true;
}
$('gnT').onclick=function(){$('gnew').hidden=true;startWizard('tithe')};
$('gnC').onclick=function(){$('gnew').hidden=true;startWizard('charity')};
$('gnN').onclick=function(){$('gnew').hidden=true};
/* ---------- render all & start ---------- */
function resetPh(){$('amt').placeholder='Amount ('+CUR+')';$('damt').placeholder='Amount ('+CUR+')';$('dwho').placeholder="Person's name"}
function renderAll(){resetPh();render();rd();rsum();rf('sav','Savings');rf('inv','Investment');fillYears();rx();rrec();rqa();updBk();rg();rac();rov();rgoals();fillAcc();rPrompts();rtr();if(!$('debtbox').hidden)fillDsel()}
applyCur();applyHide();fillCats();fillBCats();setProfileUI();updStat();updBio();recDays();
renderAll();showGreet();showPage('home');updPinKind();
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
var swf=null;try{swf=JSON.parse(sessionStorage.getItem(SWK));sessionStorage.removeItem(SWK)}catch(e){}
if(swf&&LK&&swf.g===PG(AP)&&Date.now()-swf.t<15000)unlock();else if(!LK&&!AP.own&&ls(PSK,'')==='1')unlock();else showLock();
refreshRates();try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
