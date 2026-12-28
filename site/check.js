const $=i=>document.getElementById(i),B=[...document.querySelectorAll('.pick')],EU='AT BE BG HR CY CZ DK EE FI DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '),R=[...document.querySelectorAll('[data-c]')];
function open(k,go){B.forEach(b=>{const on=b.dataset.p==k;b.setAttribute('aria-expanded',on);$('p-'+b.dataset.p).hidden=!on});
 $('report').hidden=!(k=='paid'||k=='strange');
 if(k&&go){const h=$('p-'+k).querySelector('h2');h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
B.forEach(b=>b.onclick=()=>{open(b.dataset.p,true);try{history.replaceState(null,'','#'+b.dataset.p)}catch(e){}});
const where=()=>R.forEach(d=>d.hidden=d.dataset.c!=$('rc').value);
$('rc').onchange=where;$('cl').hidden=false;
try{const c=JSON.parse(localStorage.getItem('oy-view')||'{}').c;if(c)$('rc').value=R.some(d=>d.dataset.c==c)?c:EU.includes(c)?'EU':'OTHER'}catch(e){}
where();document.querySelector('.picks').hidden=false;
function hash(){const h=location.hash.slice(1),d=h=='telegram'&&$('telegram');if(d){open('found');d.open=true;d.scrollIntoView()}else if(B.some(b=>b.dataset.p==h))open(h);else if(!h)open('')}
hash();addEventListener('hashchange',hash);
