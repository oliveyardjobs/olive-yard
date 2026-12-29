// No name: write "Human Resources", and end the letter the way it is done without a name.
{const f=k=>document.querySelector(`[data-fill=${k}]`),to=f('to'),bye=f('bye'),nn=document.getElementById('nn');
const NONE=/\b(human resources|hr|hiring|recruit\w*|sir|madam|team|department|committee|manager|supervisor|whom)\b/i;
const end=()=>{bye.value=NONE.test(to.value)?'Yours faithfully':'Yours sincerely';fill()};
to.oninput=()=>{nn.textContent='';end()};
document.getElementById('noname').onclick=()=>{to.value='Human Resources';end();nn.textContent='Done. Your letter now starts with “Dear Human Resources”.'};end()}
// Opened from My applications: the job is already filled in.
try{const m=JSON.parse(localStorage.getItem('oy-letter')||'null');if(m){for(const [k,x] of [['job',m.t],['co',m.c],['where',m.s]]){const i=document.querySelector(`[data-fill=${k}]`);i.value=String(x||'').slice(0,300)}localStorage.removeItem('oy-letter');fill()}}catch(e){}
