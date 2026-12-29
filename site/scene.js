{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
const go=h=>{h.focus({preventScroll:true});const y=h.getBoundingClientRect();if(y.top<0||y.top>innerHeight*.55)h.scrollIntoView({block:'start',behavior:calm})};
// Choose a drawing, see only that part.
const B=[...document.querySelectorAll('[data-p]')],box=document.querySelector('.picks[hidden],.paper');
function open(k,move){B.forEach(b=>{const on=b.dataset.p==k;b.setAttribute('aria-expanded',on);$('p-'+b.dataset.p).hidden=!on});
 const s=k?$('p-'+k):null,h=$('shared');if(h){h.hidden=!k;s?.querySelector('.slot')?.append(h)}
 document.dispatchEvent(new CustomEvent('pick',{detail:k}));if(s&&move)go(s.querySelector('h2'))}
if(B.length){const first=$('help').dataset.open||'';box.hidden=false;
 B.forEach(b=>{b.onclick=()=>{open(b.dataset.p,true);try{history.replaceState(null,'','#'+b.dataset.p)}catch(e){}}});
 const hash=()=>{const h=location.hash.slice(1),d=/^(telegram|age|labels)$/.test(h)&&$(h);if(d){open('found');d.open=true;d.scrollIntoView()}else if(B.some(b=>b.dataset.p==h))open(h,true);else open(first)};
 hash();addEventListener('hashchange',hash)}
// One step at a time.
document.querySelectorAll('.walk').forEach(w=>{const S=[...w.querySelectorAll('.step')],T=S.map(s=>s.querySelector('h2').textContent);let at=0;
 S.forEach((s,i)=>{const p=document.createElement('p'),n=document.createElement('div');p.className='tag';p.textContent=`Step ${i+1} of ${S.length}`;s.prepend(p);n.className='tools';
  const add=(x,c,j)=>{const b=document.createElement('button');b.className=c;b.textContent=x;b.onclick=()=>show(j,true);n.append(b)};
  if(i<S.length-1)add('Next: '+T[i+1],'sv on',i+1);if(i)add('Back','sv',i-1);
  if(i==S.length-1&&document.querySelector('.out')){const a=document.createElement('button');a.className='sv on';a.textContent='Read my letter';a.onclick=()=>{const h=document.querySelector('.out h2');h.tabIndex=-1;go(h)};n.prepend(a)}
  s.append(n)});
 function show(j,move){at=j;S.forEach((s,i)=>s.hidden=i!=j);if(move)go(S[j].querySelector('h2'))}show(0)})
}
