// A video script from the person's own resume. The file is read in the browser. Its text is sent only when the person clicks "Write my script".
{
const $=i=>document.getElementById(i),me={name:'',job:''};
const BUL=/^\s*(?:[•●▪◦‣·–—*\uF0B7\uF0A7\u25CB\u2756\u27A2-]|o(?=\s))\s*/;
const MAX=4,MB=10;
let all=[],picked=[],len=2,edited=false,ai=false;

// --- reading the file
async function pdf(buf){
 const L=await import('./lib/pdf.js');L.GlobalWorkerOptions.workerSrc=new URL('lib/pdf.worker.js',document.baseURI).href;
 const task=L.getDocument({data:buf,isEvalSupported:false,disableFontFace:true,verbosity:0}),d=await task.promise,out=[];
 for(let n=1;n<=Math.min(d.numPages,10);n++){const t=await (await d.getPage(n)).getTextContent();let row='',y=null;
  for(const i of t.items){if(typeof i.str!='string')continue;const h=i.transform[5];
   if(y!==null&&i.str.trim()&&Math.abs(h-y)>3){out.push(row);row=''}
   if(i.str.trim())y=h;row+=i.str;if(i.hasEOL){out.push(row);row='';y=null}}
  out.push(row)}
 await task.destroy();return out}
async function docx(buf){
 const v=new DataView(buf),dec=new TextDecoder();let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw 0;
 let p=v.getUint32(e+16,true);
 for(let n=v.getUint16(e+10,true);n--;){if(v.getUint32(p,true)!=0x02014b50)throw 0;
  const m=v.getUint16(p+10,true),size=v.getUint32(p+20,true),full=v.getUint32(p+24,true),a=v.getUint16(p+28,true),x=v.getUint16(p+30,true),c=v.getUint16(p+32,true),at=v.getUint32(p+42,true);
  if(dec.decode(new Uint8Array(buf,p+46,a))=='word/document.xml'){if(full>4e7)throw 0;
   const s=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true),raw=new Blob([new Uint8Array(buf,s,size)]);
   const xml=m?await new Response(raw.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():await raw.text();
   const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',X=new DOMParser().parseFromString(xml,'application/xml');
   return [...X.getElementsByTagNameNS(W,'p')].flatMap(q=>{let t=q.getElementsByTagNameNS(W,'numPr').length?'• ':'';
    for(const k of q.getElementsByTagNameNS(W,'*'))if(k.localName=='t')t+=k.textContent;else if(k.localName=='tab'&&k.parentNode.localName=='r')t+=' ';else if(k.localName=='br')t+='\n';
    return t.split('\n')})}
  p+=46+a+x+c}
 throw 0}

const step=()=>$('cv').closest('.step'),next=()=>step().querySelector('.tools .on').click();
// Contact details are taken out before anything is sent. The server does it again.
const clean=t=>t.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'').replace(/\b(?:https?:\/\/|www\.)\S+/gi,'').replace(/\b(?:[a-z0-9-]+\.)+(?:com|org|net|io|fr|mx|es|de|co|me|app|uk)(?:\/\S*)?/gi,'').replace(/(?:\+|\b00)\d[\d ().-]{6,}\d|\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b|\b0\d(?:[ .-]?\d{2}){4}\b/g,'').replace(/(?:\s*[|•·]\s*){2,}/g,' | ').replace(/^[\s|]+$/gm,'').replace(/[ \t]+/g,' ').replace(/ ?\| ?$/gm,'').replace(/\n{2,}/g,'\n').trim();
// --- from rows on the page to whole lines
function tidy(rows){const R=rows.map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean),w=Math.max(40,...R.map(x=>x.length).sort((a,b)=>b-a).slice(2,3)),out=[];let last=0;
 for(const r of R){const b=BUL.test(r),t=r.replace(BUL,'').trim(),p=out.at(-1);
  if(b){out.push({t,b});last=r.length;continue}
  if(p&&(p.b&&!p.t||p.t&&last>w*.6&&!/[.!?:]$/.test(p.t)&&(/^[a-z(&]/.test(t)||p.b&&last>w*.8))){p.t=(p.t+' '+t).trim();p.t=p.t.replace(/(\w)- (?=[a-z])/g,'$1-')}else out.push({t,b:false});
  last=r.length}
 return out.filter(x=>x.t)}
const words=x=>(x.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu)||[]).length;
const PAST=new Set('led built ran wrote made kept grew taught won cut set began brought sold held gave took oversaw met drove spoke chose found spent dealt sent paid put got did rebuilt'.split(' '));
const NOW=new Set('manage handle support lead run build create write plan organize organise coordinate help teach train prepare process answer resolve sell design develop maintain keep track schedule assist oversee supervise provide deliver serve greet review research test clean cook drive monitor update book order translate edit work use analyze analyse produce improve report'.split(' '));
const NOTV=new Set('need seed speed feed breed detailed experienced skilled motivated dedicated organized organised advanced certified united limited qualified unmatched accomplished seasoned bed red'.split(' '));
const kind=x=>{const f=(x.match(/^\p{L}+/u)||[''])[0].toLowerCase();return/^i$/i.test(f)?'I':PAST.has(f)||/ed$/.test(f)&&!NOTV.has(f)?'past':/^responsible for\b/i.test(x)?'resp':/ing$/.test(f)&&f.length>5?'ing':NOW.has(f)?'now':''};
const PRIVATE=/@|https?:|www\.|\.com\b|\+?\d[\d ().-]{7,}\d/i,DATES=/\b(19|20)\d\d\b.*(\b(19|20)\d\d\b|present|current|today|now)/i;
const useful=o=>{const n=words(o.t);return n>=4&&n<=60&&!PRIVATE.test(o.t)&&!(DATES.test(o.t)&&n<16)};

function load(rows){
 const T=tidy(rows);all=[...new Map(T.filter(useful).map(o=>[o.t.toLowerCase(),{t:o.t,good:!!kind(o.t)||o.b}])).values()].slice(0,80);picked=[];
 if(T.reduce((n,o)=>n+words(o.t),0)<20||!all.length){$('got').hidden=true;return false}
 // Name and job, only when the top of the page makes them easy to see.
 const plain=x=>!PRIVATE.test(x)&&!/\d/.test(x)&&!/^(resume|résumé|curriculum|cv|profile|summary|contact|experience|skills|education|objective)\b/i.test(x),top=T.slice(0,6).map(o=>o.t);
 const ni=top.findIndex((x,i)=>i<3&&plain(x)&&words(x)>=2&&words(x)<=5&&/^[\p{Lu}]/u.test(x)&&!/[,|:]/.test(x));
 me.name=me.job='';
 if(ni>=0){const cap=x=>x==x.toUpperCase()?x.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu,c=>c.toUpperCase()):x;me.name=cap(top[ni]);
  const one=(top[ni+1]||'').split(/\s*[|•·]\s*/)[0];
  if(one&&plain(one)&&words(one)<=7&&!kind(one)&&!/[,.:]$/.test(one)){const c=cap(one);me.job=(/^[aeiou]/i.test(c)?'an ':'a ')+(/^[A-Z][a-z]/.test(c)?c.replace(/\b[A-Z](?=[a-z])/g,x=>x.toLowerCase()):c)}}
 $('send').value=clean(T.map(o=>(o.b?'• ':'')+o.t).join('\n'));$('wm').textContent='';$('ways').hidden=false;$('pick').hidden=true;step().classList.add('auto');ai=false;
$('got').hidden=false;list(false);build(true);return true}
function list(every){const good=all.filter(o=>o.good),show=every||good.length<3?all:good;$('more').hidden=show.length==all.length;
 $('lines').replaceChildren(...show.map(o=>{const b=document.createElement('button');b.type='button';b.textContent=o.t;const on=()=>b.setAttribute('aria-pressed',picked.includes(o.t));on();
  b.onclick=()=>{const i=picked.indexOf(o.t);if(i>=0)picked.splice(i,1);else if(picked.length<MAX)picked.push(o.t);else return $('cnt').textContent=`You already have ${MAX}. Tap one again to take it out.`;on();count();build(true)};return b}));count()}
const count=()=>$('cnt').textContent=picked.length?`${picked.length} of ${MAX} chosen. We use them in the order you tap them.`:'Choose the ones that show what you do best.';
$('more').onclick=()=>list(true);
$('cv').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const m=x=>$('cvm').textContent=x,bad=x=>{m(x);$('pasted').open=true;$('got').hidden=true};
 if(f.size>MB*1048576)return bad(`This file is larger than ${MB} MB. Please paste the text instead.`);
 m('Reading your resume on your device…');
 try{const n=f.name.toLowerCase(),b=await f.arrayBuffer(),h=new Uint8Array(b.slice(0,4)),is=(...x)=>x.every((c,i)=>h[i]==c);
  const rows=is(37,80,68,70)?await pdf(b):is(80,75,3,4)&&n.endsWith('.docx')?await docx(b):n.endsWith('.txt')?new TextDecoder().decode(b).split(/\r?\n/):null;
  if(!rows)return bad('We can read PDF and Word (.docx) files. For any other file, please paste the text.');
  if(load(rows)){$('o1').append($('got'));$('cvp').textContent='';m('Your resume is ready.')}else bad('We found no text in this file. It may be a scan or a picture. Please paste the text instead.')}
 catch(x){bad('We could not read this file. Please paste the text instead.')}};
$('cvt').oninput=()=>{const ok=load($('cvt').value.split(/\r?\n/));$('cvm').textContent='';$('cvp').textContent=ok?'Your resume is ready.':'';if(ok)$('pasted').append($('got'))};

// --- the script
const low=x=>/^(\p{Lu}\p{Ll}|A )/u.test(x)?x[0].toLowerCase()+x.slice(1):x;
const v=k=>me[k]||{name:'[your name]',job:'[what you do]'}[k];
const say=x=>{x=x.replace(/[.;,]+$/,'');switch(kind(x)){case'I':return x;case'past':case'now':return'I '+low(x);case'resp':return'I was '+low(x);case'ing':return'my work includes '+low(x);default:return'I would like you to know about this: '+low(x)}};
const ASK=['[Say how you did it.]','[Say what changed after that, or who it helped.]','[Say what was difficult, and what you did about it.]'],NTH=['First','Second','Third','And one more'];
function text(){const two=len==2,P=picked.slice(0,two?MAX:2),out=[];
 out.push(`Hi, I'm ${v('name')}. Thank you for taking the time to watch this.`+(two?" My resume tells you where I have worked. In the next two minutes, I'd like you to meet the person behind it.":''));
 out.push(`I'm ${v('job')}. `+(P.length>1?'Here are some things I have done that I am proud of.':'Here is something I am proud of.'));
 if(!P.length)out.push('[One thing you did, and what changed.]'+(two?'\n\n[A second thing you did, and who it helped.]':''));
 P.forEach((x,i)=>{const s=say(x);out.push((P.length>1?NTH[i==P.length-1&&i>1?3:i]+', '+s:s[0].toUpperCase()+s.slice(1))+'.'+(two&&i<3?' '+ASK[i]:''))});
 out.push('[Say what people can count on you for'+(two?', with one short example from a normal day.]':'.]'));
 if(two)out.push(P.length<4?'[Say how you like to work with a team, in one or two sentences.]':'[Say what you enjoy most about your work.]');
 out.push((two?'You will find more details and my contact information in my resume. ':'')+'Thank you again, and I hope to speak with you soon.');
 return out.join('\n\n')}
const SPEED=140,PART=22; // words a minute, and words for each part in brackets: our estimate
function est(){const t=$('script').value,b=(t.match(/\[[^\]]*\]/g)||[]).length,n=words(t.replace(/\[[^\]]*\]/g,'')),s=Math.max(15,Math.round((n+b*PART)/SPEED*4)*15);
 const time=s<60?`${s} seconds`:`${Math.floor(s/60)} minute${s>=120?'s':''}${s%60?` and ${s%60} seconds`:''}`;
 $('est').textContent=`About ${time}${b?`, once you finish the ${b==1?'part':`${b} parts`} in [brackets] with a sentence or two each`:''}. This is our estimate. Read it aloud to be sure.`}
function build(quiet){if(ai)return own();if(edited&&quiet){$('again').hidden=false}else{$('script').value=text();edited=false;$('again').hidden=true}est();own()}
function own(){$('ai0').textContent=$('ai').textContent=`I'm giving you my resume. Write a script for my ${len}-minute intro video for recruiters, about ${len*SPEED} words.

- Use only facts from my resume. Never add numbers, skills or employers.
- Write the way people speak, in short and simple sentences.
- Don't read my resume aloud. Choose two or three results, and tell them as short stories.
- Keep past work in the past, and never make a number or a result sound bigger than in my resume.
- If my resume shows that I have worked remotely, say it.
- Mention each main field I have worked in, even briefly.
- If I did something as a volunteer, say so.
- Leave out my address, phone number, age, family and anything confidential.
- Don't say what job I want. This video is general.
${picked.length?`- Include these, because I'm proud of them:\n${picked.map(x=>'  - '+x).join('\n')}\n`:''}
End with: "I would be glad to tell you more about my work. Thank you for watching."

First ask me up to three questions, one at a time. Then write the script.`}
$('script').oninput=()=>{edited=true;est()};
$('again').onclick=()=>{build(false);$('script').focus()};
document.querySelectorAll('[data-len]').forEach(b=>b.onclick=()=>{len=+b.dataset.len;document.querySelectorAll('[data-len]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.len==len));build(true)});
build(false);

// --- with AI
const mode=on=>{ai=on;$('tellai').hidden=!on;$('tellme').hidden=on;$('warn').hidden=true;$('again').hidden=true};
$('noai').onclick=()=>{mode(false);edited=false;$('ways').hidden=true;$('pick').hidden=false;step().classList.remove('auto');$('pick').append(step().querySelector('.tools'));build(false);$('pick').querySelector('h3').scrollIntoView({block:'nearest'})};
const W=Object.fromEntries('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ').map((x,i)=>[x,i+1]).concat([['thirty',30],['forty',40],['fifty',50],['sixty',60],['seventy',70],['eighty',80],['ninety',90]]));
const tens=/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)-(one|two|three|four|five|six|seven|eight|nine)\b/g;
const nums=t=>new Set((t.toLowerCase().replace(/(\d)[,.](?=\d{3}\b)/g,'$1').replace(tens,(m,a,b)=>W[a]+W[b]).match(/\d+|[a-z]+/g)||[]).filter(x=>/\d/.test(x)||Object.hasOwn(W,x)).map(x=>String(W[x]??x)));
$('write').onclick=async()=>{const B=$('write'),m=x=>$('wm').textContent=x,text=clean($('send').value);
 const fail=x=>{m(x);B.disabled=false};
 if(words(text)<30)return fail('This is very little text. Add more, or do it without AI.');
 B.disabled=true;m('Writing your script. This can take up to half a minute…');
 try{const r=await fetch('/api/script',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,minutes:len})});
  if(r.status==429)return fail('Please wait a minute, then try again.');
  if(r.status==413||r.status==422)return fail('We can\'t use this text. Try a shorter or longer version of your resume, or do it without AI.');
  if(!r.ok)throw 0;const {script}=await r.json(),n=nums(text),odd=[...nums(script)].filter(x=>!n.has(x)&&x!='1');
  mode(true);edited=false;$('script').value=script;est();own();
  $('warn').hidden=!odd.length;$('warn').textContent=odd.length?`Check ${odd.length==1?'this number':'these numbers'}: ${odd.join(', ')}. We didn't find ${odd.length==1?'it':'them'} in your resume.`:'';
  m('');B.disabled=false;B.textContent='Write it again';next()}
 catch(e){fail('Our AI is not available right now. It may have used up today\'s free amount, which starts again at midnight UTC. You can do it without AI.')}};
}
