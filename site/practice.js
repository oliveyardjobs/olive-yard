const T=[...document.querySelectorAll('.tx')].map(e=>[e,e.textContent]),I=[...document.querySelectorAll('[data-fill]')];
const fill=()=>T.forEach(([e,t])=>e.textContent=t.replace(/\{(\w+)\}/g,(m,k)=>{const i=I.find(x=>x.dataset.fill==k);return i?i.value.trim()||i.dataset.empty:m}));
I.forEach(i=>i.oninput=fill);fill();
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const e=document.getElementById(b.dataset.copy),o=b.nextElementSibling;
 try{await navigator.clipboard.writeText(e.textContent);o.textContent='Copied. Now paste it into your AI.'}
 catch(x){const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);o.textContent='Selected. Now copy it.'}
 setTimeout(()=>o.textContent='',8000)});

const $=i=>document.getElementById(i),STAR='Use a real example.';
const Q=[['What do you know about our company?','Show that you read their website: what they do and what matters to them.'],['Why do you want to work for us?','Connect something real about the company with what you like to do.'],['What are your hobbies and interests?','Choose ones that show a skill, such as organization or teamwork.'],['When have you faced a challenging situation?',STAR,1],['Can you tell us about a personal achievement at work?',STAR,1],['Have you ever taken the initiative?',STAR,1],['Have you ever failed at a task?',STAR+' Stay positive and say what you learned.',1],['What are your main strengths?','Give 2 or 3 strengths that fit the job, each with an example.'],['Why should we hire you?','Give specific examples of your strengths.'],['Do you have any weaknesses?','Be honest, and say what you are doing to improve.'],['Why did you leave your last job?','Be honest and stay positive. If you were out of work, say what you did in that time.']];
const typed=k=>I.find(x=>x.dataset.fill==k).value.trim();
// The job ad: find up to five lines that sound like a task, or else like a skill they want. Always in the ad's own words.
const MAX=5,MARK=/^\s*(?:[•●▪◦‣·–—*-]|\d{1,2}[.)])\s+/;
const DO=/^(?:in this (?:job|role|position),? )?(?:(?:you(?:['’]ll| will)|we need you to|responsible for|help(?: us)?(?: to)?|able to|proactively|independently|regularly|effectively|successfully|closely)\s+(?:be responsible for\s+)?)?(?:accelerat|achiev|act\b|adapt|address|administ|advis|advocat|align|analy[sz]|answer|appl[yi]|arrang|articulat|assess|assign|assist|attend|audit|automat|balanc|book|build|calculat|captur|car[ei]\b|caring|carr[yi]|chair|champion|check|clean|coach|collaborat|collect|communicat|compar|compil|complet|conduct|configur|connect|contact|contribut|convert|coordinat|creat|cultivat|debug|deliver|demonstrat|deploy|design|develop|diagnos|direct|document|draft|driv[ei]|edit|educat|enabl|engag|enhanc|ensur|enter|escalat|establish|evaluat|execut|expand|explain|explor|facilitat|fil[ei]\b|find|flag|follow|forecast|foster|gather|generat|greet|grow|guid|handl|host|identif|implement|improv|influenc|integrat|interpret|interview|investigat|keep|launch|lead|learn|liais|listen|maintain|mak[ei]|manag|measur|meet|mentor|migrat|moderat|monitor|negotiat|onboard|operat|optimi[sz]|organi[sz]|oversee|own\b|owning|participat|partner|perform|pitch|plan|post\b|posting|prepar|present|prioriti[sz]|process|produc|program|promot|proofread|protect|provid|publish|reach|receiv|recommend|reconcil|record|recruit|refin|report|represent|research|resolv|respond|review|run\b|running|scal[ei]|schedul|screen|sell|send|serv[ei]|set up|setting up|shap[ei]|sourc|spearhead|stay|streamlin|supervis|support|synthesi[sz]|tak[ei]|teach|test|track|train|translat|transcrib|troubleshoot|updat|us[ei]\b|using|validat|verif|visit|welcom|work with|working with|work closely|writ[ei])/i;
const WANT=/\b(experience|ability to|able to|skills?|skilled|proficien\w+|knowledge of|fluent|fluency|comfortable|familiar\w*|organi[sz]ed|detail|communicat\w+|background in|you have|you are|you['’]re)\b/i;
const NOT=/[$€£]|\b(salary|compensation|pay (?:is|depends|range)|paid time|per (?:hour|week|month|year)|hours? (?:each|per|a) |benefits?|insurance|401|vacation|holidays|equal opportunit\w*|disabilit\w+|race|gender|accommodations?|click|apply (?:now|here|today|by|for|through|via)|send (?:us|your)|submit your|your (?:resume|cv|application)|cookies?|privacy|recruitment process|we offer|visa|about us|follow us|learn more|read more|keep reading|share this|report this)\b/i;
function split(){const S=$('ad').value.replace(/\s*[•●▪◦‣]\s*/g,'\n• ').split(/\r?\n/),R=[];
 S.forEach(raw=>{const m=MARK.test(raw),x=raw.replace(MARK,'').trim();if(!x)return;
  (x.length>220?x.split(/(?<=[.!?])\s+(?=[A-Z])/):[x]).forEach(y=>{y=y.trim();const n=y.split(/\s+/).length;if(n<3||y.length>320||/[:?]$/.test(y)||NOT.test(y))return;
   const task=DO.test(y);if(task||(WANT.test(y)&&n>3))R.push([y,task?(m?4:3):(m?2:1),task])})});
 return R.filter((r,i)=>R.findIndex(q=>q[0]==r[0])==i).map((r,i)=>[...r,i]).sort((a,b)=>b[1]-a[1]||a[3]-b[3]).slice(0,MAX).sort((a,b)=>a[3]-b[3])}
let wait;function look(){const n=split().length;$('gotn').textContent=!$('ad').value.trim()?'':n?`Done. You'll get ${n==1?'a question':n+' questions'} about this ad. Now click Start, just below.`:"We couldn't find tasks in this text, so you'll get general questions. You can also paste the whole ad."}
$('ad').oninput=()=>{fill();clearTimeout(wait);wait=setTimeout(look,300)};
function mine(){const j=typed('job'),c=typed('co'),R=Q.map(q=>[...q]);
 if(c){R[0][0]=`What do you know about ${c}?`;R[1][0]=`Why do you want to work at ${c}?`}
 if(j)R.push([`Why are you interested in the ${j} position?`,'Name two or three tasks from the job ad that you have done or want to do.']);
 split().forEach(([x,,task])=>R.push([`The job ad says: “${x}” Tell us about a time you ${task?'did':'showed'} this, or something similar.`,STAR,1]));return R}

let L=[],n=-1,turn=0,t0=0,tick,stream,rec,TAKES=[],saved=new Set();
const BTN=['go','rec','stop','watch','again','keep','next','end'],CAN=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
const btns=(...on)=>BTN.forEach(k=>$(k).hidden=!on.includes(k)),how=x=>$('how').textContent=x,has=()=>TAKES.some(Boolean),v=$('vid');
const off=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null};
const blank=()=>{v.pause();v.srcObject=null;v.removeAttribute('src');v.load();v.hidden=true};
function timer(on){clearInterval(tick);if(!on)return;t0=Date.now();$('time').textContent='0:00';tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1e3);$('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},250)}
function save(i){const k=TAKES[i],a=document.createElement('a');a.href=k.url;a.download=`olive-yard-answer-${i+1}.${/mp4/.test(k.type)?'mp4':'webm'}`;document.body.append(a);a.click();a.remove();saved.add(k.url)}
function ready(){$('inc').hidden=!L[n][2];$('self').hidden=true;$('time').hidden=true;btns(...(CAN?['rec']:[]),'next',...(has()?['end']:[]));how(CAN?'Take your time to read this. Click Record myself when you are ready, or just answer out loud. The clock starts when you record.':'Take your time to read this, and answer out loud. Then click Next question.')}
function done(){const k=TAKES[n];$('pr').classList.remove('on');$('inc').hidden=true;$('self').hidden=!L[n][2];v.srcObject=null;v.src=k.url;v.muted=false;v.controls=true;v.hidden=false;btns('watch','again','keep','next','end');how('Click Watch to see your answer. Record again if you want, or go to the next question. We keep this video here until you close the page.')}
function ask(){turn++;$('pr').classList.remove('on');off();blank();timer(false);
 if(++n>=L.length)return finish();
 $('num').textContent=`Question ${n+1} of ${L.length}`;$('qq').textContent=L[n][0];$('qq').classList.toggle('long',L[n][0].length>140);$('tip').textContent=L[n][1];$('self').querySelectorAll('input').forEach(i=>i.checked=false);
 ready()}
function finish(){turn++;off();blank();timer(false);$('time').hidden=$('self').hidden=$('inc').hidden=true;$('num').textContent=$('tip').textContent='';
 $('qq').classList.remove('long');const c=TAKES.filter(Boolean).length;$('qq').textContent=c?`Well done. Here ${c==1?'is your video':`are your ${c} videos`}.`:'Well done. You finished your practice.';
 $('all').replaceChildren(...TAKES.flatMap((k,i)=>{if(!k)return[];const d=document.createElement('div'),p=document.createElement('p'),w=document.createElement('video'),b=document.createElement('button');d.className='take';p.textContent=L[i][0];w.controls=true;w.playsInline=true;w.preload='metadata';w.src=k.url;b.className='sv';b.textContent='Save this video';b.onclick=()=>{save(i);b.textContent='Saved in your downloads'};d.append(p,w,b);return[d]}));
 $('all').hidden=!c;btns('go');$('go').textContent='Start again';how(c?'Watch them here, and save the ones you want to keep. They disappear when you close this page or start again.':'Practice again tomorrow. It gets easier.')}
$('go').onclick=()=>{
 if(has()&&TAKES.some(k=>k&&!saved.has(k.url))&&!$('go').dataset.sure){$('go').dataset.sure=1;$('go').textContent='Yes, start again';how('This erases the videos you have not saved. Click again to continue.');return}
 delete $('go').dataset.sure;TAKES.forEach(k=>k&&URL.revokeObjectURL(k.url));TAKES=[];saved.clear();$('all').replaceChildren();$('all').hidden=true;
 L=mine();for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}n=-1;ask();$('pr').scrollIntoView({block:'start'})};
$('next').onclick=ask;$('end').onclick=finish;
async function record(){const me=++turn,at=n;v.pause();btns('next');how('Your browser may ask to use your camera and microphone. Click Allow.');let s;
 try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640}},audio:true})}
 catch(e){if(me!=turn)return;TAKES[at]?done():ready();return how('The camera or microphone is not available. You can still answer out loud.')}
 if(me!=turn)return s.getTracks().forEach(t=>t.stop());
 stream=s;const C=[],type=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm'].find(x=>MediaRecorder.isTypeSupported?.(x));
 try{rec=new MediaRecorder(s,{...(type?{mimeType:type}:{}),videoBitsPerSecond:1e6})}catch(e){rec=new MediaRecorder(s)}
 rec.ondataavailable=e=>e.data.size&&C.push(e.data);
 rec.onstop=()=>{off();timer(false);if(!C.length){$('pr').classList.remove('on');TAKES[at]?done():ready();return how('Nothing was recorded. Please try again.')}
  if(TAKES[at])URL.revokeObjectURL(TAKES[at].url);const type=rec.mimeType||C[0].type;TAKES[at]={url:URL.createObjectURL(new Blob(C,{type})),type};done();$('watch').focus({preventScroll:true})};
 v.removeAttribute('src');v.srcObject=s;v.muted=true;v.controls=false;v.hidden=false;v.play().catch(()=>{});
 rec.start();$('pr').classList.add('on');$('inc').hidden=!L[at][2];$('self').hidden=true;$('time').hidden=false;timer(true);btns('stop');how('You are recording. Click Stop when you finish.');$('stop').focus({preventScroll:true})}
$('rec').onclick=$('again').onclick=record;
$('stop').onclick=()=>{if(rec?.state=='recording')rec.stop()};
$('watch').onclick=()=>{v.currentTime=0;v.play().catch(()=>{})};
$('keep').onclick=()=>{save(n);how('Saved in your downloads. Now go to the next question, or finish.')};
try{const m=JSON.parse(localStorage.getItem('oy-practice')||'null');if(m){for(const [k,x] of [['job',m.t],['co',m.c]])I.find(i=>i.dataset.fill==k).value=String(x||'').slice(0,200);localStorage.removeItem('oy-practice')}}catch(e){}
fill();look();
addEventListener('beforeunload',e=>{if(rec?.state=='recording'||TAKES.some(k=>k&&!saved.has(k.url)))e.preventDefault()});
addEventListener('pagehide',off);
