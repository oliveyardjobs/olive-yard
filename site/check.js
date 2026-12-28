// Where to report: only the country the person lives in.
const rc=document.getElementById('rc'),EU='AT BE BG HR CY CZ DK EE FI DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '),PL=[...document.querySelectorAll('[data-c]')];
const where=()=>PL.forEach(d=>d.hidden=d.dataset.c!=rc.value);
rc.onchange=where;document.getElementById('cl').hidden=false;
try{const c=JSON.parse(localStorage.getItem('oy-view')||'{}').c;if(c)rc.value=PL.some(d=>d.dataset.c==c)?c:EU.includes(c)?'EU':'OTHER'}catch(e){}
where();document.addEventListener('pick',e=>document.getElementById('report').hidden=!['paid','strange'].includes(e.detail));
