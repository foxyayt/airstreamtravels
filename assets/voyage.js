(()=>{
const all=(selector,base=document)=>[...base.querySelectorAll(selector)];
for(const box of all('.fastcalc')){
 const recalc=()=>{
 const fields=all('input',box), out=box.querySelector('output');
 if(fields.some(x=>!x.value||!x.validity.valid)){out.textContent='Check the amounts above';return}
 const [a,b,c,d,e]=fields.map(x=>Number(x.value)),cash=x=>new Intl.NumberFormat('en-GB',{style:'currency',currency:box.dataset.currency,minimumFractionDigits:0,maximumFractionDigits:2}).format(x);
 const diff=(n,x,y)=>n===0?'Same total':(n>0?x:y)+' saves '+cash(Math.abs(n));
 switch(box.dataset.calc){
 case 'fare':{const left=a+b+c,right=d+e+Number(fields[5].value);out.textContent='A '+cash(left)+' · B '+cash(right)+' · '+diff(right-left,'A','B');break} case 'trip':out.textContent=cash((a*c+d)*b);break;
 case 'visit':out.textContent=cash(a+b*c+d+e);break;
 case 'stay':out.textContent=diff((d-b)*a+e-c,'Stay A','Stay B');break;
 case 'pass':out.textContent=diff(b-a-c,'Pass','Single tickets');break;
 case 'return':out.textContent=cash(b*(12-c)/12-d)+' / year'+(a+e>0?' · '+((b*(12-c)/12-d)*100/(a+e)).toFixed(2)+'%':'');break;
 case 'leave':{let left=a*60+b-c-d;out.textContent=String(Math.floor((left%1440+1440)%1440/60)).padStart(2,'0')+':'+String((left%60+60)%60).padStart(2,'0')+(left<0?' the previous day':'');break}
 }
 };box.addEventListener('input',recalc);recalc()
}
for(const list of all('.checklist')){
 function update(){list.querySelector('output').textContent=all('input:checked',list).length+' of '+all('input',list).length+' complete'}
 list.addEventListener('change',update);update()
}
const toggle=document.querySelector('#airToggle');
if(toggle){toggle.hidden=false;let nav=document.querySelector('#airNav');toggle.onclick=()=>{let open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Close':'Menu'};document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&nav.classList.contains('open')){toggle.click();toggle.focus()}})}

const $=q=>document.querySelector(q);
const tabs=all('[role=tab]');
const bar=$('[role=tablist]');
function reveal(t){
 if(!bar)return;
 bar.scrollLeft=Math.max(0,t.offsetLeft-bar.offsetLeft-(bar.clientWidth-t.clientWidth)/2)
}
for(const [i,t] of tabs.entries()){
 t.onclick=()=>{for(let b of tabs){b.tabIndex=b===t?0:-1;b.setAttribute('aria-selected',String(b===t));document.getElementById(b.getAttribute('aria-controls')).hidden=t!==b}reveal(t)};
 t.onkeydown=ev=>{
 let j={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[ev.key];if(j===undefined)return;
 ev.preventDefault();const b=tabs[(j+tabs.length)%tabs.length];b.click();b.focus({preventScroll:true})
 }
}
if(bar)reveal($('[role=tab][aria-selected=true]'));
for(const btn of all('button.load')){
 const group=btn.closest('.choices'),slot=group.nextElementSibling.nextElementSibling;
 btn.onclick=()=>{
 const mine=btn.getAttribute('aria-expanded')==='true';
 for(let b of all('button.load',group)){b.setAttribute('aria-expanded','false');b.textContent=b.dataset.label||b.textContent}
 slot.replaceChildren();if(mine)return;
 btn.dataset.label=btn.textContent;
 btn.setAttribute('aria-expanded','true');btn.textContent='Close '+btn.textContent.replace(/^Load /,'');
 const script=document.createElement('script'),msg=document.createElement('p'),mount=document.createElement('div');
 msg.textContent='Loading partner tool…';script.async=true;script.src=btn.dataset.src;script.referrerPolicy='no-referrer';
 let count=0;
 const fail=()=>{msg.textContent='The tool is unavailable. Try a partner link above or close and retry.'};
 const timer=setInterval(()=>{
 const frame=mount.querySelector('iframe');
 if(frame&&!frame.title)frame.title=btn.dataset.label;
 if(!slot.contains(msg)||frame||mount.innerText.trim()){msg.remove();clearInterval(timer)}
 else if(++count>60){fail();clearInterval(timer)}
 },200);
 script.onerror=()=>{fail();clearInterval(timer)};
 slot.append(msg,mount);mount.append(script)
 }
}
const cities={"dubai":{"name":"Dubai","slug":"dubai","price":[],"url":"/destinations/dubai/","days":"/itineraries/dubai-3-days/","best":"November to March","airport":"DXB / DWC"},"amsterdam":{"name":"Amsterdam","slug":"amsterdam","price":[95,160,280],"url":"/destinations/amsterdam/","days":"/itineraries/amsterdam-3-days/","best":"April to May, September","airport":"AMS Schiphol"},"lisbon":{"name":"Lisbon","slug":"lisbon","price":[65,110,190],"url":"/destinations/lisbon/","days":"/itineraries/lisbon-3-days/","best":"March to June, September to October","airport":"LIS"},"bangkok":{"name":"Bangkok","slug":"bangkok","price":[40,70,120],"url":"/destinations/bangkok/","days":"/itineraries/bangkok-3-days/","best":"November to February","airport":"BKK / DMK"},"bali-canggu":{"name":"Bali (Canggu)","slug":"bali-canggu","price":[40,70,120],"url":"/destinations/bali-canggu/","days":"/itineraries/bali-canggu-3-days/","best":"April to October","airport":"DPS Denpasar"},"chiang-mai":{"name":"Chiang Mai","slug":"chiang-mai","price":[25,45,80],"url":"/destinations/chiang-mai/","days":"/itineraries/chiang-mai-3-days/","best":"November to February","airport":"CNX"},"mexico-city":{"name":"Mexico City","slug":"mexico-city","price":[40,70,120],"url":"/destinations/mexico-city/","days":"/itineraries/mexico-city-3-days/","best":"March to May, October to November","airport":"MEX / NLU"},"medellin":{"name":"Medellín","slug":"medellin","price":[40,70,120],"url":"/destinations/medellin/","days":"/itineraries/medellin-3-days/","best":"December to March, July to August","airport":"MDE"},"buenos-aires":{"name":"Buenos Aires","slug":"buenos-aires","price":[40,70,120],"url":"/destinations/buenos-aires/","days":"/itineraries/buenos-aires-3-days/","best":"March to May, September to November","airport":"EZE / AEP"},"cape-town":{"name":"Cape Town","slug":"cape-town","price":[40,70,120],"url":"/destinations/cape-town/","days":"/itineraries/cape-town-3-days/","best":"November to March","airport":"CPT"},"barcelona":{"name":"Barcelona","slug":"barcelona","price":[65,110,190],"url":"/destinations/barcelona/","days":"/itineraries/barcelona-3-days/","best":"May to June, September to October","airport":"BCN"},"madrid":{"name":"Madrid","slug":"madrid","price":[65,110,190],"url":"/destinations/madrid/","days":"/itineraries/madrid-3-days/","best":"April to June, September to October","airport":"MAD"},"valencia":{"name":"Valencia","slug":"valencia","price":[65,110,190],"url":"/destinations/valencia/","days":"/itineraries/valencia-3-days/","best":"March to June, September to November","airport":"VLC"},"athens":{"name":"Athens","slug":"athens","price":[40,70,120],"url":"/destinations/athens/","days":"/itineraries/athens-3-days/","best":"April to June, September to October","airport":"ATH"},"budapest":{"name":"Budapest","slug":"budapest","price":[40,70,120],"url":"/destinations/budapest/","days":"/itineraries/budapest-3-days/","best":"April to June, September to October","airport":"BUD"},"prague":{"name":"Prague","slug":"prague","price":[40,70,120],"url":"/destinations/prague/","days":"/itineraries/prague-3-days/","best":"April to June, September","airport":"PRG"},"krakow":{"name":"Kraków","slug":"krakow","price":[40,70,120],"url":"/destinations/krakow/","days":"/itineraries/krakow-3-days/","best":"May to September","airport":"KRK"},"warsaw":{"name":"Warsaw","slug":"warsaw","price":[40,70,120],"url":"/destinations/warsaw/","days":"/itineraries/warsaw-3-days/","best":"May to September","airport":"WAW"},"tallinn":{"name":"Tallinn","slug":"tallinn","price":[65,110,190],"url":"/destinations/tallinn/","days":"/itineraries/tallinn-3-days/","best":"May to September","airport":"TLL"},"tbilisi":{"name":"Tbilisi","slug":"tbilisi","price":[25,45,80],"url":"/destinations/tbilisi/","days":"/itineraries/tbilisi-3-days/","best":"April to June, September to October","airport":"TBS"},"istanbul":{"name":"Istanbul","slug":"istanbul","price":[40,70,120],"url":"/destinations/istanbul/","days":"/itineraries/istanbul-3-days/","best":"April to May, September to October","airport":"IST / SAW"},"marrakech":{"name":"Marrakech","slug":"marrakech","price":[40,70,120],"url":"/destinations/marrakech/","days":"/itineraries/marrakech-3-days/","best":"March to May, October to November","airport":"RAK"},"cairo":{"name":"Cairo","slug":"cairo","price":[25,45,80],"url":"/destinations/cairo/","days":"/itineraries/cairo-3-days/","best":"October to April","airport":"CAI"},"nairobi":{"name":"Nairobi","slug":"nairobi","price":[40,70,120],"url":"/destinations/nairobi/","days":"/itineraries/nairobi-3-days/","best":"June to October, January to February","airport":"NBO"},"ho-chi-minh-city":{"name":"Ho Chi Minh City","slug":"ho-chi-minh-city","price":[25,45,80],"url":"/destinations/ho-chi-minh-city/","days":"/itineraries/ho-chi-minh-city-3-days/","best":"December to April","airport":"SGN"},"hanoi":{"name":"Hanoi","slug":"hanoi","price":[25,45,80],"url":"/destinations/hanoi/","days":"/itineraries/hanoi-3-days/","best":"October to April","airport":"HAN"},"da-nang":{"name":"Da Nang","slug":"da-nang","price":[25,45,80],"url":"/destinations/da-nang/","days":"/itineraries/da-nang-3-days/","best":"February to August","airport":"DAD"},"kuala-lumpur":{"name":"Kuala Lumpur","slug":"kuala-lumpur","price":[40,70,120],"url":"/destinations/kuala-lumpur/","days":"/itineraries/kuala-lumpur-3-days/","best":"December to February, June to August","airport":"KUL"},"singapore":{"name":"Singapore","slug":"singapore","price":[140,240,420],"url":"/destinations/singapore/","days":"/itineraries/singapore-3-days/","best":"February to April","airport":"SIN"},"taipei":{"name":"Taipei","slug":"taipei","price":[40,70,120],"url":"/destinations/taipei/","days":"/itineraries/taipei-3-days/","best":"October to April","airport":"TPE / TSA"},"seoul":{"name":"Seoul","slug":"seoul","price":[65,110,190],"url":"/destinations/seoul/","days":"/itineraries/seoul-3-days/","best":"April to May, September to October","airport":"ICN / GMP"},"tokyo":{"name":"Tokyo","slug":"tokyo","price":[95,160,280],"url":"/destinations/tokyo/","days":"/itineraries/tokyo-3-days/","best":"March to May, October to November","airport":"HND / NRT"},"osaka":{"name":"Osaka","slug":"osaka","price":[65,110,190],"url":"/destinations/osaka/","days":"/itineraries/osaka-3-days/","best":"March to May, October to November","airport":"KIX / ITM"},"sydney":{"name":"Sydney","slug":"sydney","price":[140,240,420],"url":"/destinations/sydney/","days":"/itineraries/sydney-3-days/","best":"September to November, March to May","airport":"SYD"},"melbourne":{"name":"Melbourne","slug":"melbourne","price":[95,160,280],"url":"/destinations/melbourne/","days":"/itineraries/melbourne-3-days/","best":"March to May, September to November","airport":"MEL"},"auckland":{"name":"Auckland","slug":"auckland","price":[95,160,280],"url":"/destinations/auckland/","days":"/itineraries/auckland-3-days/","best":"November to April","airport":"AKL"},"vancouver":{"name":"Vancouver","slug":"vancouver","price":[95,160,280],"url":"/destinations/vancouver/","days":"/itineraries/vancouver-3-days/","best":"May to September","airport":"YVR"},"toronto":{"name":"Toronto","slug":"toronto","price":[95,160,280],"url":"/destinations/toronto/","days":"/itineraries/toronto-3-days/","best":"May to October","airport":"YYZ / YTZ"},"new-york":{"name":"New York","slug":"new-york","price":[140,240,420],"url":"/destinations/new-york/","days":"/itineraries/new-york-3-days/","best":"April to June, September to November","airport":"JFK / LGA / EWR"},"austin":{"name":"Austin","slug":"austin","price":[95,160,280],"url":"/destinations/austin/","days":"/itineraries/austin-3-days/","best":"March to May, October to November","airport":"AUS"},"miami":{"name":"Miami","slug":"miami","price":[95,160,280],"url":"/destinations/miami/","days":"/itineraries/miami-3-days/","best":"November to April","airport":"MIA"},"london":{"name":"London","slug":"london","price":[140,240,420],"url":"/destinations/london/","days":"/itineraries/london-3-days/","best":"May to September","airport":"LHR / LGW / STN / LTN / LCY"},"edinburgh":{"name":"Edinburgh","slug":"edinburgh","price":[95,160,280],"url":"/destinations/edinburgh/","days":"/itineraries/edinburgh-3-days/","best":"May to September","airport":"EDI"},"dublin":{"name":"Dublin","slug":"dublin","price":[95,160,280],"url":"/destinations/dublin/","days":"/itineraries/dublin-3-days/","best":"May to September","airport":"DUB"},"reykjavik":{"name":"Reykjavík","slug":"reykjavik","price":[140,240,420],"url":"/destinations/reykjavik/","days":"/itineraries/reykjavik-3-days/","best":"June to August; September to March for aurora","airport":"KEF"},"malta-valletta":{"name":"Malta (Valletta)","slug":"malta-valletta","price":[65,110,190],"url":"/destinations/malta-valletta/","days":"/itineraries/malta-valletta-3-days/","best":"April to June, September to October","airport":"MLA"},"cyprus-larnaca":{"name":"Cyprus (Larnaca)","slug":"cyprus-larnaca","price":[65,110,190],"url":"/destinations/cyprus-larnaca/","days":"/itineraries/cyprus-larnaca-3-days/","best":"April to June, September to November","airport":"LCA"},"split":{"name":"Split","slug":"split","price":[65,110,190],"url":"/destinations/split/","days":"/itineraries/split-3-days/","best":"May to June, September to October","airport":"SPU"},"sofia":{"name":"Sofia","slug":"sofia","price":[40,70,120],"url":"/destinations/sofia/","days":"/itineraries/sofia-3-days/","best":"April to June, September to October","airport":"SOF"},"bucharest":{"name":"Bucharest","slug":"bucharest","price":[40,70,120],"url":"/destinations/bucharest/","days":"/itineraries/bucharest-3-days/","best":"April to June, September to October","airport":"OTP"}};
const form=$('#jump');
if(form)form.onsubmit=ev=>{
 const norm=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const q=norm(form.elements.q.value);
 const x=Object.values(cities).find(x=>[x.name,x.name.split(' (')[0],x.slug.replaceAll('-',' ')].some(t=>norm(t)===q));
 if(x){ev.preventDefault();let kind=$('#interest').value;location.assign(kind==='route'?x.days:x.url+kind)}
};
const scenes=all('.scene');let pos=0;
all('.control button').forEach((b,i)=>b.onclick=()=>{
 pos=(pos+(i?1:-1)+scenes.length)%scenes.length;
 scenes.forEach((s,j)=>s.hidden=pos!==j);$('.control span').textContent='0'+(pos+1)+' / 04'
});
const drawer=$('#drawer'),key='air-saved-cities-v1';let saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(k=>Object.hasOwn(cities,k)))}catch{}
function render(){
 $('#mine b').textContent=saved.size;
 for(let b of all('[data-save]')){
 const on=saved.has(b.dataset.save);
 b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Unsave ':'Save ')+cities[b.dataset.save].name);b.title=b.getAttribute('aria-label')
 }
 const list=$('#chosen'),days=$('#nDays'),people=$('#nPeople');
 list.replaceChildren();
 if(!saved.size){list.textContent='Tap the heart on a city photo to add it here.';return}
 if([days,people].some(n=>!n.value||!n.validity.valid)){list.textContent='Enter 1–365 days and 1–99 travellers.';return}
 for(let k of saved){
 const x=cities[k],item=document.createElement('article'),cost=x.price[$('#style').selectedIndex];
 item.innerHTML='<button aria-label="Remove '+x.name+'">×</button><h3>'+x.name+'</h3><strong>'+(cost?'£'+(cost*+days.value*+people.value).toLocaleString('en-GB')+' · £'+cost+' each per day':'See the city guide for costs')+'</strong><p>'+x.best+' · '+x.airport+'</p><a href="'+x.url+'">Guide</a> · <a href="'+x.days+'">3 days</a> · <a href="'+x.url+'where-to-stay/">Stays</a>';
 item.querySelector('button').onclick=()=>change(k);list.append(item)
 }
}
function change(k){
 saved.has(k)?saved.delete(k):saved.add(k);
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{$('#savednote').textContent='Storage unavailable. This list lasts until you leave this page.'}
 render()
}
for(let b of all('[data-save]'))b.onclick=()=>change(b.dataset.save);
$('#mine').onclick=()=>drawer.showModal();$('.dismiss').onclick=()=>drawer.close();
drawer.oninput=render;render();
all('.daylist select').forEach((s,i)=>{
 s.selectedIndex=i;const a=s.parentNode.nextElementSibling;
 s.onchange=()=>{a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.value+', '+$('.daylist').dataset.place)};s.onchange()
});
if($('.print'))$('.print').onclick=()=>{
 let view=document.createElement('section');view.className='printsheet';
 const add=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;view.append(el)};
 add('h2',$('#myroute h2').textContent);
 all('.daylist>div').forEach((row,i)=>{add('h3','Day '+(i+1)+' · '+row.querySelector('select').value);add('p',row.querySelector('input').value)});
 add('p',location.href.split('#')[0]);document.body.append(view);document.body.classList.add('routeprint');
 window.print();view.remove();document.body.classList.remove('routeprint')
};
if(matchMedia('(max-width:900px)').matches&&$('.rail details'))$('.rail details').open=false;


if($('#clock')){
 const t=$('#calltime'),now=new Date(),output=$('#localtime');
 const zone=$('#clock').dataset.zone;
 $('#origin').textContent=Intl.DateTimeFormat().resolvedOptions().timeZone;
 t.value=new Date(+now-now.getTimezoneOffset()*60000).toISOString().slice(0,16);
 t.oninput=()=>{const date=new Date(t.value);output.textContent=isNaN(+date)?'Enter a complete date and time':new Intl.DateTimeFormat('en-GB',{timeZone:zone,dateStyle:'full',timeStyle:'short'}).format(date)+' · '+zone.replaceAll('_',' ')};
 t.oninput()
}
const finder=document.getElementById('jump');
if(finder&&document.getElementById('when')){
 const data=JSON.parse(document.getElementById('citydata').textContent),when=document.getElementById('when'),cost=document.getElementById('cost'),picks=document.getElementById('picks');

 when.value=String(new Date().getMonth()+1);
 function match(){let choices=data.filter(x=>x.price.length&&x.price[0]<=Number(cost.value)&&x.months.split(',').includes(when.value)).sort((a,b)=>a.price[0]-b.price[0]);
 picks.replaceChildren();
 if(!choices.length)picks.textContent='No matches at that price. Try a higher daily budget or a different month.';
 for(let x of choices.slice(0,4)){let a=document.createElement('a'),span=document.createElement('span');a.href=x.url;span.textContent='from £'+x.price[0]+' / day →';a.append(x.name,span);picks.append(a)}
 let more=document.createElement('a');more.textContent='Compare all destinations ↗';more.href='/tools/destination-finder/';picks.append(more)}
 when.onchange=cost.onchange=match;match()
}
})();
