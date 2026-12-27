const T=[...document.querySelectorAll('.tx')].map(e=>[e,e.textContent]),I=[...document.querySelectorAll('[data-fill]')];
const fill=()=>T.forEach(([e,t])=>e.textContent=t.replace(/\{(\w+)\}/g,(m,k)=>{const i=I.find(x=>x.dataset.fill==k);return i?i.value.trim()||i.dataset.empty:m}));
I.forEach(i=>i.oninput=fill);fill();
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const e=document.getElementById(b.dataset.copy),o=b.nextElementSibling;
 try{await navigator.clipboard.writeText(e.textContent);o.textContent='Copied'}
 catch(x){const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);o.textContent='Selected. Now copy it.'}
 setTimeout(()=>o.textContent='',4000)});

const $=i=>document.getElementById(i),STAR='Use a real example: the situation, what you had to do, what you did, and the result.';
const Q=[['What do you know about our company?','Show that you read their website: what they do and what matters to them.'],['Why do you want to work for us?','Connect something real about the company with what you like to do.'],['What are your hobbies and interests?','Choose ones that show a skill, such as organization or teamwork.'],['When have you faced a challenging situation?',STAR,1],['Can you tell us about a personal achievement at work?',STAR,1],['Have you ever taken the initiative?',STAR,1],['Have you ever failed at a task?',STAR+' Stay positive and say what you learned.',1],['What are your main strengths?','Give 2 or 3 strengths that fit the job, each with an example.'],['Why should we hire you?','Give specific examples of your strengths.'],['Do you have any weaknesses?','Be honest, and say what you are doing to improve.'],['Why did you leave your last job?','Be honest and stay positive. If you were out of work, say what you did in that time.']];
const typed=k=>I.find(x=>x.dataset.fill==k).value.trim();
function mine(){const j=typed('job'),c=typed('co'),S=[...new Set(['s1','s2','s3'].map(typed).filter(Boolean))],R=Q.map(q=>[...q]);
 if(c){R[0][0]=`What do you know about ${c}?`;R[1][0]=`Why do you want to work at ${c}?`}
 if(j)R.push([`Why are you interested in the ${j} position?`,'Name two or three tasks from the job ad that you have done or want to do.']);
 S.forEach(x=>R.push([`This job asks for this skill: ${x}. Can you tell us about a time you used it?`,STAR,1]));return R}
let L=[],n=-1,t0=0,tick,stream,rec,url;
const show=(o)=>Object.entries(o).forEach(([k,v])=>$(k).hidden=!v),clear=()=>{if(url)URL.revokeObjectURL(url);url=null;$('vid').pause();$('vid').removeAttribute('src');$('vid').srcObject=null;$('vid').hidden=true};
const off=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null};
function timer(on){clearInterval(tick);if(!on)return;t0=Date.now();$('time').textContent='0:00';tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1e3);$('time').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},250)}
function ask(){
 if(rec?.state=='recording'){rec.onstop=null;rec.stop()}off();clear();timer(false);$('msg').textContent='';
 if(++n>=L.length){$('num').textContent='';$('qq').textContent=`Well done. You practiced ${L.length} questions.`;$('tip').textContent='Practice again tomorrow. It gets easier.';show({time:0,rec:0,stop:0,next:0,go:1,self:0});$('go').textContent='Start again';return}
 $('num').textContent=`Question ${n+1} of ${L.length}`;$('qq').textContent=L[n][0];$('tip').textContent=L[n][1];$('self').querySelectorAll('input').forEach(i=>i.checked=false);
 show({time:1,rec:!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder),stop:0,next:1,go:0,self:L[n][2]});$('rec').textContent='Record myself';timer(true)}
$('go').onclick=()=>{L=mine();for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}n=-1;ask()};
$('next').onclick=ask;
$('rec').onclick=async()=>{const at=n;$('msg').textContent='';
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true})}catch(e){$('msg').textContent='The camera or microphone is not available. You can still answer out loud.';return}
 if(at!=n)return off();
 clear();const v=$('vid'),C=[];v.srcObject=stream;v.muted=true;v.controls=false;v.hidden=false;v.play().catch(()=>{});
 rec=new MediaRecorder(stream);rec.ondataavailable=e=>e.data.size&&C.push(e.data);
 rec.onstop=()=>{off();timer(false);url=URL.createObjectURL(new Blob(C,{type:rec.mimeType}));v.srcObject=null;v.src=url;v.muted=false;v.controls=true;show({stop:0,rec:1});$('rec').textContent='Record again';$('msg').textContent='Press play to watch yourself. Only you can see it.'};
 rec.start();timer(true);show({rec:0,stop:1})};
$('stop').onclick=()=>{if(rec?.state=='recording')rec.stop()};
try{const m=JSON.parse(localStorage.getItem('oy-practice')||'null');if(m){for(const [k,v] of [['job',m.t],['co',m.c]])I.find(x=>x.dataset.fill==k).value=String(v||'').slice(0,80);localStorage.removeItem('oy-practice');fill()}}catch(e){}
addEventListener('pagehide',off);
