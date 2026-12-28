// Pasted text: no bullet at the start, no full stop at the end, one line.
const val=i=>'line' in i.dataset?i.value.split(/\r?\n/).map(x=>x.replace(/^\s*(?:[•●▪◦‣·–—*-]|\d{1,2}[.)])\s+/,'').trim().replace(/[.;,]+$/,'')).filter(Boolean).join('; ').replace(/^[“"](.*?)[.;,]*[”"]$/,'$1'):i.value.trim();
const T=[...document.querySelectorAll('.tx')].map(e=>[e,e.textContent]),I=[...document.querySelectorAll('[data-fill]')];
// What the person typed is highlighted, so it is easy to find in the text.
const fill=()=>T.forEach(([e,t])=>e.replaceChildren(...t.split(/(\{\w+\})/).map(x=>{const i=/^\{\w+\}$/.test(x)&&I.find(y=>y.dataset.fill==x.slice(1,-1));if(!i)return x;const v=val(i);if(!v||i.type=='hidden')return v||i.dataset.empty;const m=document.createElement('mark');m.textContent=v;return m})));
I.forEach(i=>i.oninput=fill);fill();
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const e=document.getElementById(b.dataset.copy),o=b.nextElementSibling;
 try{await navigator.clipboard.writeText((e.value??e.textContent).trimEnd());o.textContent='Copied. Now paste it where you need it.'}
 catch(x){if(e.select){e.select();return o.textContent='Selected. Now copy it.'}const r=document.createRange();r.selectNodeContents(e);const s=getSelection();s.removeAllRanges();s.addRange(r);o.textContent='Selected. Now copy it.'}
 setTimeout(()=>o.textContent='',8000)});
