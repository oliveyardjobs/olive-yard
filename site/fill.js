const T=[...document.querySelectorAll('.tx')].map(e=>[e,e.textContent]),I=[...document.querySelectorAll('[data-fill]')];
const fill=()=>T.forEach(([e,t])=>e.textContent=t.replace(/\{(\w+)\}/g,(m,k)=>{const i=I.find(x=>x.dataset.fill==k);return i?i.value.trim()||i.dataset.empty:m}));
I.forEach(i=>i.oninput=fill);fill();
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const e=document.getElementById(b.dataset.copy),o=b.nextElementSibling;
 try{await navigator.clipboard.writeText(e.textContent);o.textContent='Copied. Now paste it where you need it.'}
 catch(x){const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);o.textContent='Selected. Now copy it.'}
 setTimeout(()=>o.textContent='',8000)});
