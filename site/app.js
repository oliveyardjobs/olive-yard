const ISO="AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" ");

const $=i=>document.getElementById(i),DAY=86400,today=Math.floor(Date.now()/1e3/DAY);
const names=new Intl.DisplayNames(['en'],{type:'region'}),SRC={H:['Himalayas','https://himalayas.app/'],J:['Jobicy','https://jobicy.com/'],R:['Remote OK','https://remoteok.com/'],C:['the company site','']};
const THE=new Set('US GB PH NL AE DO BS MV KM MH SB SC TC VG VI KY FK CF GM CG CD CZ IM'.split(' ')),place=c=>(THE.has(c)?'the ':'')+names.of(c);
const REGION=new Set(['europe','emea','africa','middle east','latam','latin america','south america','north america','apac','asia']);
const FLAGS=['full','part','many','fresh','pay'];
let mine={},OLD={hide:new Set(),last:1000};
let st={c:'',q:'',full:false,part:false,many:false,fresh:false,pay:false,saved:false},sv={},shown=15,J=[],IDX=null,turn=0,loading=false,failed=false;
try{Object.assign(st,JSON.parse(localStorage.getItem('oy-view')||'{}'));sv=JSON.parse(localStorage.getItem('oy-saved')||'{}')}catch(e){}
try{mine=Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem('oy-age')||'{}')).filter(([,d])=>today-d<90))}catch(e){}
if(!ISO.includes(st.c))st.c='';st.saved=false;
const keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const row=r=>({t:r[0],c:r[1],d:r[2],exact:r[3],w:r[4],u:SRC[r[8]][1]+r[5],e:r[6],p:r[7],s:r[8],x:r[9],rep:r[10],first:r[11],n:r[12],spot:r[13],id:r[13],body:r[14]});
const kind=j=>{const w=j.w.toLowerCase();return /^(worldwide|anywhere)$/.test(w)?'world':w.includes(',')||/^\d+ countries$/.test(w)||REGION.has(w)?'many':'one'};
const date=d=>new Date(d*DAY*1e3).toLocaleDateString('en',{month:'long',day:'numeric',year:Math.abs(today-d)>300?'numeric':undefined,timeZone:'UTC'});
function where(j){
 const k=kind(j),n=/^(\d+) countries$/.exec(j.w);
 if(k=='world')return 'Remote, open worldwide';
 if(n)return st.saved||!st.c?`Remote, open to ${n[1]} countries`:`Remote, open to ${place(st.c)} and ${n[1]-1} more countries`;
 return 'Remote, '+(k=='one'?'only for people in ':'open to ')+j.w.replace('LATAM','Latin America').replace('EMEA','Europe, Middle East and Africa').replace('APAC','Asia-Pacific').replace(/\bUSA?\b|United States/,'the US').replace(/\bUK\b|United Kingdom/,'the UK').replace(/^(Philippines|Netherlands|United Arab Emirates|Dominican Republic)/,'the $1')}
function age(j){
 const n=Math.max(0,today-j.d),ago=n<1?'today':n==1?'yesterday':n+' days ago';
 if(j.s=='C')return['Sent by the company',`published ${date(j.first)}`+(j.d>j.first?`. Still open, confirmed ${date(j.d)}`:'')];
 if(j.exact==2)return['On '+SRC[j.s][0],`since ${date(j.first)} or earlier`];
 if(j.rep)return['Reposted',ago+`, first seen ${date(j.first)}${j.exact?'':' or earlier'}`];
 if(!j.exact)return['',`Open since ${date(j.d)} or earlier`];
 return['Posted on '+SRC[j.s][0],date(j.d)]}
function checks(j){
 const n=[];
 if(j.rep>1)n.push(`First seen ${date(j.first)}${j.exact?'':' or earlier'}. Reposted ${j.rep} times.`);
 if(j.n.includes('F'))n.push('This listing mentions a fee.');
 if(j.n.includes('P'))n.push('This listing mentions a deposit.');
 if(j.n.includes('W'))n.push('Contact is only through WhatsApp.');
 if(j.n.includes('U'))n.push(['Contact is only through Telegram.','telegram']);
 if(j.n.includes('T'))n.push(['The recruiter writes mainly through Telegram.','telegram']);
 for(const m of j.n.matchAll(/D(\d{4})(\d\d)(\d\d)|d(\d\d)(\d\d)/g)){const d=new Date(Date.UTC(+m[1]||2024,(m[2]||m[4])-1,+(m[3]||m[5])));n.push(`The listing says to apply by ${d.toLocaleDateString('en',{month:'long',day:'numeric',year:m[1]?'numeric':undefined,timeZone:'UTC'})}.`)}
 if(j.n.includes('V'))n.push('This application asks for: a video.');
 return n}
function card(j){
 const a=el('article'),L=el('div'),f=el('p','f'),g=el('span','age'),[b,t]=age(j);
 L.append(el('h2','',j.t),el('p','co',j.c));
 if(b)g.append(el('b','nk',b),j.rep?' ':', ');g.append(t);f.append(g,el('span','',where(j)));
 if(j.e)f.append(el('span','',j.e.replace(/(Full|Part) Time/g,'$1-time')));if(j.p)f.append(el('span','',j.p));L.append(f);
 const r=el('div','act'),k=el('a','go',j.u.startsWith('mailto:')?'Apply by email':'See job on '+SRC[j.s][0]);k.href=j.u;k.target='_blank';k.rel='noopener';
 const s=el('button','sv',sv[j.u]?(sv[j.u].st||'Saved'):'Save');s.setAttribute('aria-pressed',!!sv[j.u]);s.setAttribute('aria-label',(sv[j.u]?'Remove from saved: ':'Save: ')+j.t);
 s.onclick=()=>{const o=sv[j.u];if(o&&((o.st&&o.st!='Saved')||o.no||o.fu)){location.href='applications.html';return}if(o)delete sv[j.u];else{const d=new Date();sv[j.u]={...j,st:'Saved',on:{Saved:new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}}}keep('oy-saved',sv);draw()};r.append(k,s);a.append(L,r);
 if(sv[j.u]){const p=el('p','ck f'),l=el('a','','My applications');l.href='applications.html';p.append(el('span','','Saved. Follow it in '),l);p.firstChild.append(' ');a.append(p)}
 if(j.body){const d=el('details','bd');d.append(el('summary','','Read the job'),el('p','',j.body));a.append(d)}
 const n=checks(j);
 if(n.length){const c=el('div','ck big'),u=el('ul');c.append(el('h3','','Check before you apply'));n.forEach(x=>{const l=el('li','',Array.isArray(x)?x[0]+' ':x);if(Array.isArray(x)){const k=el('a','','Why we show this');k.href='check.html#'+x[1];l.append(k)}u.append(l)});c.append(u);a.append(c)}
 const z=el('div','ck f end2'),h=el('a','',j.s=='C'?'How to check a job.':'Confirm on the company site.'),w=el('p','',j.s=='C'?'Sent to us by the company. You apply directly with them. ':'Found on a job board. '),y=el('p','','Your feedback helps us keep these jobs up to date. '),q=el('button','lk','Something wrong with this listing?'),o=el('div','exp rp');
 h.href='check.html#found';w.append(h);y.append(q);o.hidden=true;q.setAttribute('aria-expanded','false');q.onclick=()=>{o.hidden=!o.hidden;q.setAttribute('aria-expanded',!o.hidden);if(!o.hidden)report(j,o)};
 z.append(w,y);a.append(z,o);
 return a}
const tell=async(j,reason,detail)=>{const r=await fetch('/api/report',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({job:j.s=='C'?'https://oliveyardjobs.com/company-job/'+j.id:j.u,reason,detail})});if(r.status!=204)throw 0};
// A report is the job link, the reason and the day. Nothing about the person.
const OOPS='We could not send it. Please try again later.';
const WHY=[['old','It\'s old'],['closed','It\'s closed'],['money','It asks for money'],['wrong','The details are wrong']],WHAT=[['title','Job title'],['company','Company'],['place','Who can apply'],['hours','Full-time or part-time'],['pay','Pay'],['link','The link'],['other','Something else']],sent=new Set();
function report(j,o){
 const p=el('p');p.setAttribute('role','status');p.tabIndex=-1;
 const ask=(t,L,f)=>{p.textContent=t;const c=el('div','chips');L.forEach(([k,x])=>{const b=el('button','',x);b.onclick=()=>f(k);c.append(b)});o.replaceChildren(p,c,el('p','hint','We receive the job, the reason and the date. Nothing about you.'))};
 const say=(...x)=>{p.replaceChildren(...x);o.replaceChildren(p);p.focus({preventScroll:true})};
 const thanks=k=>{const x=['Thank you. We will check it before we change anything.'];if(k=='money'){const l=el('a','','See what to do');l.href='check.html#strange';x.push(' Never pay to get a job. ',l)}say(...x)};
 const send=async(reason,detail)=>{const id=j.u+reason+(detail||'');if(sent.has(id))return thanks(reason);say('Sending…');
  try{await tell(j,reason,detail);sent.add(id);thanks(reason)}
  catch(e){say(OOPS)}};
 ask('What is wrong?',WHY.filter(x=>j.exact!=2||x[0]!='old'),k=>k=='wrong'?ask('Which detail?',WHAT,d=>send('wrong',d)):send(k));
 // The site gives no posting date: ask that first.
 if(j.exact!=2||sent.has(j.u+'age')||mine[j.u])return;
 const c=el('div','chips'),t=el('p','','Is it more than 35 days old?');t.tabIndex=-1;
 [['yes','Yes'],['no','No']].forEach(([k,x])=>{const b=el('button','',x);b.onclick=async()=>{say('Sending…');try{await tell(j,'age',k);sent.add(j.u+'age');mine[j.u]=today;keep('oy-age',mine);say(el('b','','Thank you.'),' You just helped someone look for work without wasting their time or their hope.')}catch(e){say(OOPS)}};c.append(b)});
 p.textContent='Or is it something else?';o.prepend(t,el('p','sub',`On ${SRC[j.s][0]}, look for “Open since” or “Listed on”.`),c)}
const path=u=>{const x=new URL(u);return x.host+x.pathname};
function draw(){
 FLAGS.forEach(k=>$(k).setAttribute('aria-pressed',st[k]));keep('oy-view',st);
 const w=st.q.toLowerCase().split(/\s+/).filter(Boolean),src=st.saved?Object.values(sv):J;
 const m=src.filter(j=>(st.saved||((!j.x||j.x>=today)&&today-j.d<=35&&(j.exact!=2||(j.spot<=OLD.last&&!OLD.hide.has(path(j.u))))))&&w.every(x=>(j.t+' '+j.c).toLowerCase().includes(x))&&(!st.part||/part/i.test(j.e))&&(!st.full||/full/i.test(j.e))&&(!st.many||kind(j)!='one')&&(!st.fresh||(!j.rep&&j.exact==1&&today-(j.s=='C'?j.first:j.d)<=10))&&(!st.pay||j.p));
 const N=m.length.toLocaleString('en');
 $('h').textContent=st.saved?'Your saved jobs':st.c?'Open to people in '+place(st.c):'Start with your country';
 $('n').textContent=st.saved?`${N} saved ${m.length==1?'job':'jobs'} on this device`:!st.c?'Choose where you live at the top of the page, and we will show the jobs open to you.':failed?'The jobs could not load. Please refresh the page.':loading&&!J.length?'Loading jobs…':m.length?`${N} ${m.length==1?'job':'jobs'}${loading?' so far, loading more':m.some(j=>j.exact==2)&&m[0].exact!=2?'. The ones with a known date come first':', newest first'}`:loading?'Loading jobs…':'No jobs match. Try a shorter search or turn off a filter.';
 $('list').replaceChildren(...m.slice(0,shown).map(card));$('more').hidden=m.length<=shown}
const get=f=>fetch('data/'+f+'.json').then(r=>{if(!r.ok)throw Error(f);return r.json()});
async function load(){
 const me=++turn;J=[];failed=false;loading=!!st.c;draw();if(!st.c)return;
 try{
  if(!OLD.got){try{const o=await fetch('/api/old').then(r=>r.json());OLD={hide:new Set(o.hide),last:o.last,got:1}}catch(e){}}
  if(!IDX){IDX=await get('index');
   const d=Math.floor(IDX.updated/DAY);$('up').textContent=`Last updated ${date(d)}.`+(today-d>1?' The daily update is late, so some jobs may have closed.':'');
   if(IDX.trial){$('pv').hidden=false;$('pv').textContent=`Private test with part of the real jobs, read on ${date(d)}.`}}
  if(me!=turn)return;
  const parts=c=>Array.from({length:(IDX.places[c]||[0,0])[1]},(_,i)=>c+'-'+i),A=parts(st.c),B=parts('WW'),add=x=>{J=J.concat(x.flat().map(row)).sort((a,b)=>(a.exact==2)-(b.exact==2)||b.d-a.d)};
  const firstParts=await Promise.all([...A.slice(0,1),...B.slice(0,1)].map(get));if(me!=turn)return;add(firstParts);
  loading=A.length>1||B.length>1;draw();
  for(const f of[...A.slice(1),...B.slice(1)]){const x=await get(f);if(me!=turn)return;add([x]);draw()}
 }catch(e){if(me!=turn)return;IDX=null;failed=!J.length}
 loading=false;draw()}
$('country').append(new Option('Choose your country',''));
ISO.map(c=>[names.of(c),c]).sort((a,b)=>a[0].localeCompare(b[0],'en')).forEach(([n,c])=>$('country').append(new Option(n,c)));
$('country').value=st.c;$('q').value=st.q;
$('country').onchange=e=>{st.c=e.target.value;st.saved=false;shown=15;load()};
let wait;$('q').oninput=e=>{st.q=e.target.value;shown=15;clearTimeout(wait);wait=setTimeout(draw,120)};
FLAGS.forEach(k=>$(k).onclick=()=>{st[k]=!st[k];if(st[k]&&k=='full')st.part=false;if(st[k]&&k=='part')st.full=false;shown=15;draw()});
$('more').onclick=()=>{shown+=15;draw()};
load();
