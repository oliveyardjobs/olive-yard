const T=[...document.querySelectorAll('.tx')].map(e=>[e,e.textContent]),I=[...document.querySelectorAll('[data-fill]')];
const fill=()=>T.forEach(([e,t])=>e.textContent=t.replace(/\{(\w+)\}/g,(m,k)=>{const i=I.find(x=>x.dataset.fill==k);return i?i.value.trim()||i.dataset.empty:m}));
I.forEach(i=>i.oninput=fill);fill();
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const e=document.getElementById(b.dataset.copy),o=b.nextElementSibling;
 try{await navigator.clipboard.writeText(e.textContent);o.textContent='Copied. Now paste it into your AI.'}
 catch(x){const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);o.textContent='Selected. Now copy it.'}
 setTimeout(()=>o.textContent='',8000)});

const $=i=>document.getElementById(i),STAR='Use a real example: the situation, what you had to do, what you did, and the result.';
const Q=[['What do you know about our company?','Show that you read their website: what they do and what matters to them.'],['Why do you want to work for us?','Connect something real about the company with what you like to do.'],['What are your hobbies and interests?','Choose ones that show a skill, such as organization or teamwork.'],['When have you faced a challenging situation?',STAR,1],['Can you tell us about a personal achievement at work?',STAR,1],['Have you ever taken the initiative?',STAR,1],['Have you ever failed at a task?',STAR+' Stay positive and say what you learned.',1],['What are your main strengths?','Give 2 or 3 strengths that fit the job, each with an example.'],['Why should we hire you?','Give specific examples of your strengths.'],['Do you have any weaknesses?','Be honest, and say what you are doing to improve.'],['Why did you leave your last job?','Be honest and stay positive. If you were out of work, say what you did in that time.']];
const typed=k=>I.find(x=>x.dataset.fill==k).value.trim();
// The job ad, exactly as pasted: one line or bullet, one question.
const MAX=5,MARK=/^\s*(?:[•●▪◦‣·–—*-]|\d{1,2}[.)])\s+/,split=()=>$('ad').value.replace(/\s*[•●▪◦‣]\s*/g,'\n').split(/\r?\n/).map(x=>x.replace(MARK,'').trim()).filter(x=>/[\p{L}\p{N}]/u.test(x));
function lines(){const A=split();$('got').hidden=!A.length;
 $('gotn').textContent=A.length>MAX?`You pasted ${A.length} lines. We ask about the first ${MAX}. Remove one and the next one takes its place.`:"We'll ask you about each line. Remove any you don't want, such as a title.";
 $('lines').replaceChildren(...A.slice(0,MAX).map((x,i)=>{const l=document.createElement('li'),t=document.createElement('span'),b=document.createElement('button');t.textContent=x;b.className='sv';b.textContent='Remove';b.setAttribute('aria-label','Remove: '+x.slice(0,80));
  b.onclick=()=>{A.splice(i,1);$('ad').value=A.join('\n');fill();lines();($('lines').querySelectorAll('button')[Math.min(i,A.length-1)]||$('ad')).focus()};l.append(t,b);return l}))}
$('ad').oninput=()=>{fill();lines()};
function mine(){const j=typed('job'),c=typed('co'),R=Q.map(q=>[...q]);
 if(c){R[0][0]=`What do you know about ${c}?`;R[1][0]=`Why do you want to work at ${c}?`}
 if(j)R.push([`Why are you interested in the ${j} position?`,'Name two or three tasks from the job ad that you have done or want to do.']);
 split().slice(0,MAX).forEach(x=>R.push([`The job ad says: “${x}” Tell us about a time you did this, or something similar.`,STAR,1]));return R}

let L=[],n=-1,turn=0,t0=0,tick,stream,rec,TAKES=[],saved=new Set();
const BTN=['go','rec','stop','watch','again','keep','next','end'],CAN=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
const btns=(...on)=>BTN.forEach(k=>$(k).hidden=!on.includes(k)),how=x=>$('how').textContent=x,has=()=>TAKES.some(Boolean),v=$('vid');
const off=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null};
const blank=()=>{v.pause();v.srcObject=null;v.removeAttribute('src');v.load();v.hidden=true};
function timer(on){clearInterval(tick);if(!on)return;t0=Date.now();$('time').textContent='0:00';tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1e3);$('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},250)}
function save(i){const k=TAKES[i],a=document.createElement('a');a.href=k.url;a.download=`olive-yard-answer-${i+1}.${/mp4/.test(k.type)?'mp4':'webm'}`;document.body.append(a);a.click();a.remove();saved.add(k.url)}
function ready(){btns(...(CAN?['rec']:[]),'next',...(has()?['end']:[]));how(CAN?'Read the question. Click Record myself when you are ready, or just answer out loud.':'Read the question and answer out loud. Then click Next question.')}
function done(){const k=TAKES[n];v.srcObject=null;v.src=k.url;v.muted=false;v.controls=true;v.hidden=false;btns('watch','again','keep','next','end');how('Click Watch to see your answer. Record again if you want, or go to the next question. We keep this video here until you close the page.')}
function ask(){turn++;off();blank();timer(false);
 if(++n>=L.length)return finish();
 $('num').textContent=`Question ${n+1} of ${L.length}`;$('qq').textContent=L[n][0];$('qq').classList.toggle('long',L[n][0].length>140);$('tip').textContent=L[n][1];$('self').querySelectorAll('input').forEach(i=>i.checked=false);
 $('self').hidden=!L[n][2];$('time').hidden=false;timer(true);ready()}
function finish(){turn++;off();blank();timer(false);$('time').hidden=$('self').hidden=true;$('num').textContent=$('tip').textContent='';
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
 rec.onstop=()=>{off();timer(false);if(!C.length){TAKES[at]?done():ready();return how('Nothing was recorded. Please try again.')}
  if(TAKES[at])URL.revokeObjectURL(TAKES[at].url);const type=rec.mimeType||C[0].type;TAKES[at]={url:URL.createObjectURL(new Blob(C,{type})),type};done();$('watch').focus({preventScroll:true})};
 v.removeAttribute('src');v.srcObject=s;v.muted=true;v.controls=false;v.hidden=false;v.play().catch(()=>{});
 rec.start();timer(true);btns('stop');how('You are recording. Click Stop when you finish.');$('stop').focus({preventScroll:true})}
$('rec').onclick=$('again').onclick=record;
$('stop').onclick=()=>{if(rec?.state=='recording')rec.stop()};
$('watch').onclick=()=>{v.currentTime=0;v.play().catch(()=>{})};
$('keep').onclick=()=>{save(n);how('Saved in your downloads. Now go to the next question, or finish.')};
try{const m=JSON.parse(localStorage.getItem('oy-practice')||'null');if(m){for(const [k,x] of [['job',m.t],['co',m.c]])I.find(i=>i.dataset.fill==k).value=String(x||'').slice(0,200);localStorage.removeItem('oy-practice')}}catch(e){}
fill();lines();
addEventListener('beforeunload',e=>{if(rec?.state=='recording'||TAKES.some(k=>k&&!saved.has(k.url)))e.preventDefault()});
addEventListener('pagehide',off);
