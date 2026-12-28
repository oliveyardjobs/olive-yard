// Pasted text: no bullet at the start, no full stop at the end, one line.
const val=i=>'line' in i.dataset?i.value.split(/\r?\n/).map(x=>x.replace(/^\s*(?:[•●▪◦‣·–—*-]|\d{1,2}[.)])\s+/,'').trim().replace(/[.;,]+$/,'')).filter(Boolean).join('; ').replace(/^[“"](.*?)[.;,]*[”"]$/,'$1'):i.value.trim();
const T=[...document.querySelectorAll('.tx')].map(e=>[e,e.textContent]),I=[...document.querySelectorAll('[data-fill]')];
const fill=()=>T.forEach(([e,t])=>e.textContent=t.replace(/\{(\w+)\}/g,(m,k)=>{const i=I.find(x=>x.dataset.fill==k);return i?val(i)||i.dataset.empty:m}));
I.forEach(i=>i.oninput=fill);fill();
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const e=document.getElementById(b.dataset.copy),o=b.nextElementSibling;
 try{await navigator.clipboard.writeText(e.textContent);o.textContent='Copied. Now paste it where you need it.'}
 catch(x){const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);o.textContent='Selected. Now copy it.'}
 setTimeout(()=>o.textContent='',8000)});
