import re
# --- drawings: single houses from the street on the home page
def svg(b): return f'<svg class="sc" viewBox="0 0 240 132" preserveAspectRatio="xMidYMax slice" aria-hidden="true">{b}</svg>'
R=lambda x,y,w,h,f:f'<path fill="var(--{f})" d="M{x} {y}h{w}v{h}h{-w}z"/>'
G=lambda x,y,w,r,f:f'<path fill="var(--{f})" d="M{x} 132V{y}l{w/2} {-r} {w/2} {r}V132z"/>'   # gabled house
per=lambda x,y,s=1,f='c':f'<g fill="var(--{f})" transform="translate({x} {y}) scale({s})"><circle cx="0" cy="-21" r="5.2"/><path d="M-7 0v-9a7 7 0 0 1 14 0V0z"/></g>'
far=lambda *a:'<g opacity=".8">'+''.join(a)+'</g>'
S={}
S['found']=svg(far(G(6,78,64,30,'far'),R(182,62,58,70,'far'))+R(150,20,13,40,'c')+G(56,68,128,48,'a')+R(86,62,68,50,'w')+per(106,109,1.45)+'<path fill="var(--b)" d="M122 88h24v17h-24z"/>'+R(116,105,34,4,'c')+R(82,109,76,4,'c')+R(0,112,40,20,'b'))
S['wrote']=svg(far(G(158,72,82,30,'far'))+R(16,30,106,102,'b')+R(34,48,22,22,'w')+R(82,48,22,22,'w')+R(56,88,28,44,'c')+'<circle cx="78" cy="111" r="2" fill="var(--w)"/>'+R(172,96,7,36,'c')+'<path fill="var(--a)" d="M146 98V80a16 16 0 0 1 16-16h34a16 16 0 0 1 16 16v18z"/><path fill="var(--c)" d="M146 98V80a16 16 0 0 1 32 0v18z"/><path fill="var(--w)" d="M130 74h38v23h-38z"/><path d="M130 74l19 13 19-13" fill="none" stroke="var(--c)" stroke-width="2.4"/>'+R(200,44,4,24,'c')+R(200,44,15,10,'b'))
S['strange']=svg(far(R(4,72,58,60,'far'),G(168,80,72,30,'far'))+R(148,26,13,34,'c')+G(48,72,136,50,'c')+R(70,82,24,24,'w')+'<path fill="var(--c)" d="M70 82h24v13h-24z" opacity=".55"/><path fill="var(--b)" d="M116 74h38v58h-38z"/><path fill="var(--w)" d="M150 74h4v58h-4z"/><circle cx="135" cy="92" r="4.4" fill="var(--w)"/><circle cx="135" cy="92" r="1.8" fill="var(--c)"/>'+per(206,132,1.75,'a')+R(110,130,50,2,'w'))
S['paid']=svg(far(G(8,74,80,32,'far'),R(170,68,70,64,'far'))+R(80,24,13,40,'c')+G(56,74,120,46,'a')+R(72,82,24,24,'w')+'<path fill="var(--w)" d="M114 80h36v52h-36zM114 126h36v6h-36z"/>'+per(126,132,1.3)+per(141,132,1.12,'b')+R(196,104,44,28,'b')+R(206,112,14,12,'w'))
S['resume']=svg(far(R(170,58,70,74,'far'))+G(34,70,124,46,'b')+'<path fill="var(--w)" d="M68 52h56v70h-56z"/><path d="M78 66h22M78 78h36M78 88h36M78 98h36M78 108h24" stroke="var(--c)" stroke-width="3.4" fill="none"/>'+R(0,100,34,32,'c')+R(10,110,13,12,'w'))
S['letter']=svg(far(G(150,66,90,34,'far'))+R(26,40,132,92,'c')+'<path fill="var(--w)" d="M52 62h80v50h-80z"/><path d="M52 62l40 28 40-28" fill="none" stroke="var(--c)" stroke-width="4"/>'+R(170,96,60,36,'a')+R(188,106,14,13,'w'))
S['practice']=svg(far(R(0,60,46,72,'far'))+G(20,70,96,38,'a')+G(126,70,96,38,'b')+R(46,76,44,36,'w')+R(152,76,44,36,'w')+per(68,112,1.2)+per(174,112,1.2)+'<path fill="var(--w)" d="M102 34h40v24h-24l-9 9v-9h-7z"/><path d="M111 46h22" stroke="var(--c)" stroke-width="3.4" stroke-dasharray="4 5"/>')
S['messages']=svg(far(G(4,76,86,32,'far'),R(188,64,52,68,'far'))+R(116,84,8,48,'c')+'<path fill="var(--b)" d="M76 88V66a20 20 0 0 1 20-20h50a20 20 0 0 1 20 20v22z"/><path fill="var(--c)" d="M76 88V66a20 20 0 0 1 40 0v22z"/><path fill="var(--w)" d="M58 60h42v26H58z"/><path d="M58 60l21 15 21-15" fill="none" stroke="var(--c)" stroke-width="2.6"/>'+R(148,24,5,30,'c')+R(148,24,18,12,'a'))
S['video']=svg(far(R(0,72,50,60,'far'),G(176,78,64,30,'far'))+R(44,30,138,102,'b')+'<path fill="var(--w)" d="M64 48h98v60H64z"/>'+per(113,108,1.75)+'<circle cx="150" cy="58" r="5" fill="var(--b)"/>'+R(64,108,98,4,'c'))
S['assistant']=svg('<circle cx="204" cy="28" r="13" fill="var(--w)"/>'+far(G(0,82,76,28,'far'))+G(62,72,122,46,'c')+R(82,80,24,24,'w')+R(124,80,34,52,'a')+'<circle cx="150" cy="108" r="2.4" fill="var(--w)"/><path fill="var(--w)" d="M168 74h10v14h-10z"/>'+R(196,98,44,34,'b'))

old=open('site/check.html').read(); head=old[:old.index('<main')].replace('<title>How to check a job','<title>Check a job')
src={}
def pick(start):   # the source line exactly as it is on today's page
    i=old.index(start); m=re.search(r'<span class="src">.*?</span>',old[i:]); return m[0]
def row(t,x,s,id=''): return f'<details{id}><summary>{t}</summary><p>{x} {pick(s)}</p></details>'
def key(t,x,s): return f'<div class="first"><p class="tag">Start here</p><h3>{t}</h3><p>{x}</p>{pick(s)}</div>'
C=[('found','I found a job I like'),('wrote','Someone contacted me'),('strange','Something feels strange'),('paid','I already paid or shared something')]
tele=f'''<details id="telegram"><summary>Why does a job here have a note about Telegram?</summary><p>The US Federal Trade Commission has warned that scammers recruit and interview on Telegram. <b>Our note doesn't mean that a listing is dishonest.</b> It only tells you what the listing says, so you can check the company first. {pick('<h2 id="telegram">')}</p></details>'''
P={}
P['found']='<h2 tabindex="-1">Before you apply</h2>'+key('Find the company yourself','Go to its official website and call its official phone number.','<b>Find the company yourself.')+'<div class="rows"><p>When you have another minute</p>'+row('Search the name','Look up the company, or the person hiring, with words like “scam”, “review” or “complaint”. Finding nothing doesn\'t prove that the job is honest.','<b>Search the name.')+row('Ask someone you trust','Describing the offer to another person also gives you time to think.','<b>Ask someone you trust.')+row('Don\'t rely on the website where you found it','False job ads also appear on well-known sites.','<b>Don\'t rely on the website')+row('Is the company French?','Check that it exists with its SIRET number.','<b>Is the company French?')+tele+'</div>'
P['wrote']='<h2 tabindex="-1">When someone contacts you</h2>'+key('You didn\'t expect the message? Ignore it','That is the advice for messages about jobs by text, WhatsApp or Telegram.','<b>A message about a job you didn\'t expect')+'<div class="rows"><p>If you did expect it</p>'+row('It\'s a recruitment agency','Use a phone number you find yourself, not one the recruiter gave you.','<b>Contacted by a recruitment agency?')+row('They write from a free email address','A warning sign, when they should be using the company\'s own.','<b>They write from a free email')+row('They want an answer right now','A real offer won\'t need an instant decision.','<b>They want an answer right now.')+row('They want your passport or ID','Don\'t send it unless you are certain that the employer is genuine.','Don\'t send your passport')+'</div>'
P['strange']='<h2 tabindex="-1">When something feels strange</h2>'+key('They ask you to pay? Stop','Honest employers never ask you to pay to get the job.','<b>They ask you to pay')+'<div class="rows"><p>Also stop if</p>'+row('They send you a check','They ask you to send part of the money back, or to buy gift cards with it. The check will bounce, and your bank can ask you to repay all of it.','<b>They send you a check')+row('They want to use your bank account','They ask you to receive or send money through it.','<b>They ask you to receive')+row('They hire you very quickly','There was no interview, and nobody checked your experience.','<b>They hire you very quickly')+row('They ask for card, bank or personal details','Don\'t share them with people you have only met online, by email or by phone.','Don\'t share card')+'</div>'
P['paid']=f'''<h2 tabindex="-1">Take it one step at a time</h2>
<ol class="steps">
<li><b>Stop all contact,</b> even if they threaten you. Keep the messages, emails and phone numbers. {pick('<li>Stop all contact')}</li>
<li><b>Contact the company you used to send the money,</b> right away. Report the fraud and ask if the payment can be reversed. {pick('<li>Contact the company you used')}</li>
<li><b>Tell your bank</b> and watch your account closely. {pick('<li>Tell your bank')}</li>
<li><b>Report it.</b> Choose your country below. {pick('<li>Report it. The official')}</li>
</ol>'''
dl=re.search(r'<dl>.*?</dl>',old,re.S)[0]; codes={'United States':'US','Canada':'CA','United Kingdom':'GB','France':'FR','Mexico':'MX','Australia':'AU','European Union':'EU','Another country':'OTHER'}
dl=re.sub(r'<dt>(.*?)</dt><dd>(.*?)</dd>',lambda m:f'<div data-c="{codes[m[1]]}"><dt>{m[1]}</dt><dd>{m[2]}</dd></div>',dl)
names={'EU':'Another country in the European Union','OTHER':'Another country'}
opts=''.join(f'<option value="{c}">{names.get(c,n)}</option>' for n,c in codes.items())
rep=f'<section id="report" class="report"><h2>Where to report</h2><p id="cl" hidden><label for="rc">Where do you live?</label> <select id="rc"><option value="">Choose your country</option>{opts}</select></p>{dl}</section>'
cards=''.join(f'<button class="pick" data-p="{k}" aria-expanded="false" aria-controls="p-{k}">{S[k]}<span>{t}</span></button>' for k,t in C)
body=f'''<main class="in scene">
<h1>What's happening with this job?</h1>
<p class="lead">Choose one. You'll see the most useful thing first.</p>
<div class="picks" hidden>{cards}</div>
<div id="help">{''.join(f'<section id="p-{k}">{P[k]}</section>' for k,_ in C)}
{rep}</div>
<p class="note">The advice comes from the official sources named under each point, in our own words. Last checked: December 27, 2026.</p>
<p class="note">Is a detail wrong in a job on Olive Yard? Under that job, click <b>Something wrong with this listing?</b> You can also write to <a href="mailto:hello@oliveyardjobs.com">hello@oliveyardjobs.com</a>.</p>
</main><script src="check.js"></script></body></html>
'''
open('site/check.html','w').write(head+body)
open('site/check.js','w').write('''const $=i=>document.getElementById(i),B=[...document.querySelectorAll('.pick')],EU='AT BE BG HR CY CZ DK EE FI DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '),R=[...document.querySelectorAll('[data-c]')];
function open(k,go){B.forEach(b=>{const on=b.dataset.p==k;b.setAttribute('aria-expanded',on);$('p-'+b.dataset.p).hidden=!on});
 $('report').hidden=!(k=='paid'||k=='strange');
 if(k&&go){const h=$('p-'+k).querySelector('h2');h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
B.forEach(b=>b.onclick=()=>{open(b.dataset.p,true);history.replaceState(null,'','#'+b.dataset.p)});
const where=()=>R.forEach(d=>d.hidden=d.dataset.c!=$('rc').value);
$('rc').onchange=where;$('cl').hidden=false;
try{const c=JSON.parse(localStorage.getItem('oy-view')||'{}').c;if(c)$('rc').value=R.some(d=>d.dataset.c==c)?c:EU.includes(c)?'EU':'OTHER'}catch(e){}
where();document.querySelector('.picks').hidden=false;
function hash(){const h=location.hash.slice(1),d=h=='telegram'&&$('telegram');if(d){open('found');d.open=true;d.scrollIntoView()}else if(B.some(b=>b.dataset.p==h))open(h);else if(!h)open('')}
hash();addEventListener('hashchange',hash);
''')
o=open('site/ready.html').read(); h=o[:o.index('<main')]
def card(k,href,t,x): return f'<a class="pick" href="{href}">{S[k]}<span>{t}<small>{x}</small></span></a>'
open('site/ready.html','w').write(h+f'''<main class="in scene">
<h1>What do you need today?</h1>
<p class="lead">You don't have to do it all. Start with one.</p>
<div class="picks">{card('resume','resume.html','My resume','Make it fit the job')}{card('letter','letter.html','A cover letter','Fill it in and copy it')}{card('practice','practice.html','Interview practice','With questions about your job')}{card('messages','messages.html','What to write to them','After you apply, or when nobody answers')}</div>
<h2>If you want to stand out</h2>
<p class="lead">Both are optional. We found no official proof that they help someone get hired, but they might make a recruiter say “wow”.</p>
<div class="picks two">{card('video','video.html','An intro video','Let them meet you')}{card('assistant','assistant.html','Your own assistant','It answers recruiters, day and night')}</div>
<p class="note">Free, with no account. Nothing you write or record here is sent to us.</p>
</main></body></html>
''')
css=open('site/style.css').read(); i=css.find('/* scenes */'); css=css[:i] if i>=0 else css
open('site/style.css','w').write(css+'''/* scenes */
.scene{padding-top:34px;padding-bottom:64px}.scene h1{font-size:clamp(30px,5vw,44px);max-width:18ch}.scene .lead{font-size:18px;margin:10px 0 22px;max-width:56ch}.scene>h2{font-size:26px;margin-top:48px}
.picks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.picks.two{grid-template-columns:repeat(2,minmax(0,1fr));max-width:calc(50% - 7px)}
.pick{display:flex;flex-direction:column;padding:0;border:2px solid var(--line);border-radius:12px;overflow:hidden;background:var(--field);color:inherit;text-align:left;text-decoration:none;cursor:pointer;font:600 18px/1.25 "Familjen Grotesk",system-ui,sans-serif}
.pick:hover,.pick[aria-expanded=true]{border-color:var(--ink)}.pick[aria-expanded=true]{background:var(--note)}.pick>span{padding:12px 14px 16px;overflow-wrap:break-word}.pick small{display:block;margin-top:4px;font:400 15px/1.4 Figtree,system-ui,sans-serif;color:var(--dim)}
.sc{display:block;width:100%;height:auto;aspect-ratio:240/132;background:light-dark(#cfd2ae,#3a4022)}
#help section{max-width:680px;scroll-margin-top:12px}#help h2{font-size:28px;margin:0;padding-top:36px;outline:0}
.first{background:var(--note);border-radius:12px;padding:20px 22px;margin:16px 0 22px}.first h3{font-size:24px;margin:2px 0 8px}.first p{margin:0 0 8px;font-size:18px}.first .tag{font-size:14px;font-weight:600;color:var(--dim);margin:0}
.rows>p{font-weight:600;margin:0 0 4px}.scene details{border:0;border-top:1px solid var(--line);border-radius:0;padding:0;margin:0}.rows details:last-child{border-bottom:1px solid var(--line)}.scene summary{font-size:17px;line-height:1.35;padding:13px 28px 13px 0;min-height:0;list-style:none;position:relative}.scene summary::-webkit-details-marker{display:none}.scene summary::after{content:"";position:absolute;right:6px;top:18px;width:8px;height:8px;border:solid var(--ink);border-width:0 2px 2px 0;transform:rotate(45deg)}.scene details[open]>summary::after{transform:rotate(225deg);top:22px}.scene details p{margin:0 0 16px}
.steps{list-style:none;counter-reset:s;padding:0;margin:18px 0 0}.steps li{counter-increment:s;position:relative;padding:0 0 22px 52px;font-size:17px}.steps li::before{content:counter(s);position:absolute;left:0;top:-3px;width:34px;height:34px;border-radius:50%;background:var(--go);color:var(--on);display:grid;place-items:center;font-weight:600}
.report label{font-weight:600;display:block;margin-bottom:6px}.report select{width:100%;max-width:380px}.report dl{margin:14px 0 0}.report dl>div{margin-bottom:14px}.report dt{font-weight:600}.report dd{margin:2px 0 0;font-size:17px}
.scene .note{font-size:14px;color:var(--dim);margin:28px 0 0;max-width:680px}.scene .note+.note{margin-top:8px}
@media(max-width:760px){.picks,.picks.two{grid-template-columns:repeat(2,minmax(0,1fr));max-width:none}.pick{font-size:17px}}
''')
