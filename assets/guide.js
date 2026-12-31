(()=>{
const all=(selector,base=document)=>[...base.querySelectorAll(selector)];
for(const box of all('.fastcalc')){
 const recalc=()=>{
 const fields=all('input',box), out=box.querySelector('output');
 if(fields.some(x=>!x.value||!x.validity.valid)){out.textContent='Check the amounts above';return}
 const [a,b,c,d,e]=fields.map(x=>Number(x.value)),cash=x=>new Intl.NumberFormat('en-GB',{style:'currency',currency:box.dataset.currency,minimumFractionDigits:0,maximumFractionDigits:2}).format(x);
 const diff=(n,x,y)=>n===0?'Same total':(n>0?x:y)+' saves '+cash(Math.abs(n));
 switch(box.dataset.calc){
 case 'trip':out.textContent=cash((a*c+d)*b);break;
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
for(const button of all('button[data-embed]')){const original=button.textContent;const openSearch=()=>{
 const slot=button.closest('.travelpartner').querySelector('.mount'),script=document.createElement('script'),msg=document.createElement('p');
 msg.textContent='Loading partner search…';slot.replaceChildren(msg);button.disabled=true;
 script.async=true;script.src=button.dataset.embed;script.referrerPolicy='no-referrer';script.charset='utf-8';
 script.onerror=()=>{msg.textContent='Search unavailable. Try the partner link above.';button.disabled=false};
 script.onload=()=>{msg.remove();button.textContent='Close search';button.disabled=false;button.onclick=()=>{slot.replaceChildren();button.textContent=original;button.onclick=openSearch}};
 slot.append(script)
};
button.onclick=openSearch}
for(const chooser of all('.choose'))chooser.addEventListener('change',()=>{
 const go=chooser.closest('.pathway').querySelector('a');go.href=chooser.value;go.textContent=chooser.selectedOptions[0].dataset.action+' →'
});
const toggle=document.querySelector('#airToggle');
if(toggle){toggle.hidden=false;let nav=document.querySelector('#airNav');toggle.onclick=()=>{let open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Close':'Menu'};document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&nav.classList.contains('open')){toggle.click();toggle.focus()}})}
const finder=document.getElementById('jump');
if(finder){
 const data=JSON.parse(document.getElementById('citydata').textContent),when=document.getElementById('when'),cost=document.getElementById('cost'),picks=document.getElementById('picks');
 finder.addEventListener('submit',ev=>{let q=finder.elements.q.value.trim().toLowerCase();let place=data.find(x=>x.name.toLowerCase()===q||x.url.split('/')[2].replaceAll('-',' ')===q);if(place){ev.preventDefault();location.assign(place.url)}});
 when.value=String(new Date().getMonth()+1);
 function match(){let choices=data.filter(x=>x.price.length&&x.price[0]<=Number(cost.value)&&x.months.split(',').includes(when.value)).sort((a,b)=>a.price[0]-b.price[0]);
 picks.replaceChildren();
 if(!choices.length)picks.textContent='No matches at that price. Try a higher daily budget or a different month.';
 for(let x of choices.slice(0,4)){let a=document.createElement('a'),span=document.createElement('span');a.href=x.url;span.textContent='from £'+x.price[0]+' / day →';a.append(x.name,span);picks.append(a)}
 let more=document.createElement('a');more.textContent='Compare all destinations ↗';more.href='/tools/destination-finder/';picks.append(more)}
 when.onchange=cost.onchange=match;match()
}
})();
