const F={job:'f-job',co:'f-co',to:'f-to',me:'f-me'},EMPTY={job:'[job]',co:'[company]',to:'[name]',me:'[your name]'},id=i=>document.getElementById(i);
const T=[...document.querySelectorAll('.msg pre')].map(e=>[e,e.textContent]);
const fill=()=>T.forEach(([e,t])=>e.textContent=t.replace(/\{(job|co|to|me)\}/g,(_,k)=>id(F[k]).value.trim()||EMPTY[k]));
try{const m=JSON.parse(localStorage.getItem('oy-msg')||'null');if(m){id('f-job').value=String(m.t||'').slice(0,160);id('f-co').value=String(m.c||'').slice(0,90);localStorage.removeItem('oy-msg')}}catch(e){}
Object.values(F).forEach(i=>id(i).oninput=fill);fill();
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const e=id(b.dataset.copy),o=b.nextElementSibling;
 try{await navigator.clipboard.writeText(e.textContent);o.textContent='Copied. Now paste it where you need it.'}
 catch(x){const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);o.textContent='Selected. Now copy it.'}
 setTimeout(()=>o.textContent='',8000)});
