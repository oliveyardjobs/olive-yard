const $=i=>document.getElementById(i),STEPS=['Saved','Applied','Interview','Answer'],WHEN={Saved:'Date saved',Applied:'Date applied',Interview:'Interview date',Answer:'Date of the answer'},MSG={Saved:'applied',Applied:'applied',Interview:'interview',Answer:''};
const SITES={'himalayas.app':['H','Himalayas'],'jobicy.com':['J','Jobicy'],'remoteok.com':['R','Remote OK']};
const iso=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)},isDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(new Date(x));
let sv={};try{sv=JSON.parse(localStorage.getItem('oy-saved')||'{}')||{}}catch(e){}
const keep=()=>{try{localStorage.setItem('oy-saved',JSON.stringify(sv));return true}catch(e){say('This browser is not letting us keep your list.');return false}};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let timer;const say=x=>{$('said').textContent=x;clearTimeout(timer);timer=setTimeout(()=>$('said').textContent='',6000)};
const down=(name,type,text)=>{const a=el('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)};
const site=u=>{try{const x=new URL(u);return x.protocol=='mailto:'?['C','']:x.protocol!='https:'?null:SITES[x.hostname]||['C','the company site']}catch(e){return null}};
function field(name,type,val,set){const l=el('label','',name),i=el(type=='area'?'textarea':'input');if(type=='area')i.rows=2;else i.type=type;i.maxLength=2000;i.value=val||'';i.onchange=()=>{set(i.value);keep()};l.append(i);return l}
const ics=x=>String(x).replace(/\\/g,'\\\\').replace(/[,;]/g,'\\$&').replace(/\r?\n/g,'\\n');
function file(j){
 const d=j.fu.replace(/-/g,''),n=new Date(j.fu+'T00:00:00Z');n.setUTCDate(n.getUTCDate()+1);
 down('olive-yard-follow-up.ics','text/calendar',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Olive Yard//EN','BEGIN:VEVENT',`UID:${d}-${Math.random().toString(36).slice(2)}@oliveyardjobs.com`,'DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART;VALUE=DATE:'+d,'DTEND;VALUE=DATE:'+n.toISOString().slice(0,10).replace(/-/g,''),'SUMMARY:'+ics(`Follow up: ${j.t}, ${j.c}`),'DESCRIPTION:'+ics(j.u),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Follow up','TRIGGER:PT9H','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'));
}
// Google's own link for adding an event: 9:00 to 9:30 on that day, where the person is.
function google(j){const [y,m,d]=j.fu.split('-').map(Number),z=Intl.DateTimeFormat().resolvedOptions().timeZone,f=t=>new Date(y,m-1,d,9,t).toISOString().replace(/[-:]|\.\d+/g,'');
 return 'https://calendar.google.com/calendar/r/eventedit?'+new URLSearchParams({action:'TEMPLATE',text:`Follow up: ${j.t}, ${j.c}`,dates:f(0)+'/'+f(30),stz:z,etz:z,details:j.u})}
// A small window in the middle of the screen, so nobody misses the choice.
function calendar(j,date){
 const D=el('dialog','win'),h=el('h2'),p=el('p','how'),b=el('div','big2'),x=el('button','sv','Close');p.setAttribute('role','status');h.id='wh';D.setAttribute('aria-labelledby','wh');
 x.onclick=()=>D.close();D.onclick=e=>{const r=D.getBoundingClientRect();if(e.target==D&&e.detail&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))D.close()};D.onclose=()=>D.remove();D.append(h,p,b,x);document.body.append(D);
 const day=()=>{h.textContent='When do you want to follow up?';const l=el('label','','Follow up on'),i=el('input'),n=el('button','sv on','Next');i.type='date';l.append(i);
  n.onclick=()=>{if(!isDate(i.value)){p.textContent='Choose a date first.';i.focus();return}j.fu=date.value=i.value;keep();which()};b.replaceChildren(l,n)};
 const which=()=>{h.textContent='Which calendar do you use?';p.textContent='';const g=el('a','sv on','Google Calendar'),o=el('button','sv on','Apple, Outlook or other');g.href=google(j);g.target='_blank';g.rel='noopener noreferrer';
  g.onclick=()=>{p.textContent='Google Calendar opens in a new tab, with the job and date filled in. Click Save there.'};
  o.onclick=()=>{file(j);p.textContent='Now open the file you just downloaded. It opens in the calendar app of your device. Click Add or Save there.'};
  b.replaceChildren(g,o,el('p','hint','If you choose Google, the job, its link and the date go to Google. Nothing is sent to us.'));g.focus()};
 D.showModal();isDate(j.fu||'')?which():day()}
const TIP={Saved:'Not yet applied? Start with Write a cover letter. Already applied? Click Applied.',Applied:'Choose a day to follow up. Then click Add to my calendar.',Interview:'Write the date of your interview. Then click Practice for this job.',Answer:'Write what they told you in My notes.'};
function card(u,j){
 const s=STEPS.includes(j.st)?j.st:'Saved',a=el('article','app');j.on=j.on||{};
 a.append(el('h2','',j.t),el('p','co',j.c));
 const r=el('div','chips');STEPS.forEach(x=>{const b=el('button','',x);b.setAttribute('aria-pressed',x==s);b.onclick=()=>{j.st=x;j.on[x]=j.on[x]||iso();keep();draw(u,x)};r.append(b)});a.append(r,el('p','how',TIP[s]));
 const fu=field('Follow up on','date',j.fu,v=>{j.fu=isDate(v)?v:''}),g=el('div','fill');g.append(field(WHEN[s],'date',j.on[s],v=>{j.on[s]=isDate(v)?v:''}),fu);a.append(g,field('My notes','area',j.no,v=>{j.no=v.slice(0,2000)}));
 const t=el('div','tools'),k=el('a','go',u.startsWith('mailto:')?'Apply by email':'See job on '+(site(u)||['',''])[1]);k.href=u;k.target='_blank';k.rel='noopener';
 const c=el('button','sv','Add to my calendar');c.onclick=()=>calendar(j,fu.querySelector('input'));
 const m=el('a','sv','Messages to copy');m.href='messages.html#'+MSG[s];m.onclick=()=>{try{localStorage.setItem('oy-msg',JSON.stringify({t:j.t,c:j.c}))}catch(e){}};
 const p=el('a','sv','Practice for this job');p.href='practice.html';p.onclick=()=>{try{localStorage.setItem('oy-practice',JSON.stringify({t:j.t,c:j.c}))}catch(e){}};
 const w=el('a','sv','Write a cover letter');w.href='letter.html';w.onclick=()=>{try{localStorage.setItem('oy-letter',JSON.stringify({t:j.t,c:j.c,s:(site(u)||['C'])[0]=='C'?'Olive Yard':site(u)[1]}))}catch(e){}};
 const x=el('button','sv','Remove');x.setAttribute('aria-label','Remove '+j.t);x.onclick=()=>{if(x.dataset.sure){delete sv[u];keep();draw();$('count').focus?.()}else{x.dataset.sure=1;x.textContent='Remove it?';setTimeout(()=>{delete x.dataset.sure;x.textContent='Remove'},4000)}};
 t.append(k,w,c,p,m,x);a.append(t);return a}
function draw(u,step){
 const L=Object.entries(sv).filter(([k,j])=>j&&site(k)),o=j=>-Math.max(0,STEPS.indexOf(j.st));
 L.sort((a,b)=>o(a[1])-o(b[1])||String(b[1].on?.[b[1].st]||'').localeCompare(String(a[1].on?.[a[1].st]||'')));
 $('count').textContent=L.length?`${L.length} ${L.length==1?'job':'jobs'} on this device`:'Nothing here yet. Click Save on a job and it will appear here.';
 $('apps').replaceChildren(...L.map(([k,j])=>card(k,j)));$('save').hidden=!L.length;
 if(u){const i=L.findIndex(x=>x[0]==u);$('apps').children[i]?.querySelectorAll('.chips button')[STEPS.indexOf(step)]?.focus()}}
const COLS=['Job','Company','Step','Date saved','Date applied','Interview date','Date of the answer','Follow up on','My notes','Link'];
const cell=x=>{x=String(x??'');if(/^[=+\-@\t]/.test(x))x="'"+x;return'"'+x.replace(/"/g,'""')+'"'};
$('save').onclick=()=>{down(`olive-yard-my-applications-${iso()}.csv`,'text/csv;charset=utf-8','\ufeff'+[COLS,...Object.entries(sv).filter(([k])=>site(k)).map(([u,j])=>[j.t,j.c,j.st||'Saved',...STEPS.map(s=>j.on?.[s]),j.fu,j.no,u])].map(r=>r.map(cell).join(',')).join('\r\n'));say('Backup saved in your downloads. You don\'t need to open it.')};
function parse(t){t=t.replace(/^\ufeff/,'');const sep=(t.split('\n')[0].match(/;/g)||[]).length>(t.split('\n')[0].match(/,/g)||[]).length?';':',',R=[[]];let c='',q=false;
 for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=x}else if(x=='"')q=true;else if(x==sep){R.at(-1).push(c);c=''}else if(x=='\n'){R.at(-1).push(c.replace(/\r$/,''));c='';R.push([])}else c+=x}
 R.at(-1).push(c);return R}
$('open').onclick=()=>$('file').click();
$('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';if(!f)return;if(f.size>5e6)return say('That file is too large to be an Olive Yard backup.');
 const [h,...R]=parse(await f.text());if(!h||h[0]!='Job'||h.length<10)return say('That is not an Olive Yard backup copy.');
 let n=0;for(const r of R){const x=r.map(v=>v.replace(/^'(?=[=+\-@\t])/,'')),u=x[9],w=u&&site(u);if(!w||!x[0])continue;
  const on={};STEPS.forEach((s,i)=>{if(isDate(x[3+i]))on[s]=x[3+i]});
  sv[u]={w:'',d:0,exact:0,e:'',p:'',x:0,rep:0,first:0,n:'',...(sv[u]||{}),t:x[0].slice(0,160),c:x[1].slice(0,90),u,s:w[0],st:STEPS.includes(x[2])?x[2]:'Saved',on,fu:isDate(x[7])?x[7]:'',no:x[8].slice(0,2000)};n++}
 if(keep()){draw();say(n?`${n} ${n==1?'job':'jobs'} added from your backup.`:'No jobs found in that file.')}};
draw();
