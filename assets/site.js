
document.addEventListener('DOMContentLoaded',function(){
'use strict';
var y=document.getElementById('yr');if(y)y.textContent=new Date().getFullYear();
function $(id){return document.getElementById(id)}
function num(id){var e=$(id);return e?Math.max(0,parseFloat(e.value)||0):0}
function gbp(v){return '£'+Math.round(v).toLocaleString('en-GB')}
/* Partner widgets load only on explicit reader action (consent): no
   third-party script, cookie or request until the load button is pressed. */
var ws=document.querySelectorAll('[data-widget]');
if(ws.length){
  ws.forEach(function(d){
    var btn=d.querySelector('.widget-load');
    if(!btn)return;
    btn.addEventListener('click',function(){
      var sc=document.createElement('script');sc.async=true;sc.src=d.dataset.widget;sc.charset='utf-8';
      const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='Loading partner search…';d.replaceChildren(msg);sc.onload=()=>msg.remove();sc.onerror=()=>msg.textContent='Search unavailable. Please use the links in the guide.';d.appendChild(sc);
    },{once:true});
  });
  new MutationObserver(function(){document.querySelectorAll('.widget iframe:not([title])').forEach(function(f){f.title='Live partner search results'})}).observe(document.body,{childList:true,subtree:true});
}
/* Destination finder + destination directory filters (progressive enhancement) */
var finder=$('finder');
if(finder){
  var q=$('fq'),maxc=$('fmax'),tag=$('ftag'),sort=$('fsort'),count=$('fcount'),
      region=$('fregion'),month=$('fmonth'),empty=$('fempty');
  var grid=$('finder-grid')||$('dest-grid')||finder.parentNode.querySelector('.grid')||document.querySelector('.grid');
  var noun=finder.dataset.noun||'destination guide',nouns=finder.dataset.nounPlural||'destination guides';
  var cards=grid?Array.prototype.slice.call(grid.querySelectorAll('[data-search]')):[];
  var norm=function(x){return (x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');};
  var apply=function(){
    var terms=norm(q?q.value:'').split(/\s+/).filter(Boolean),
        m=maxc?+maxc.value:5,t=tag?tag.value:'',r=region?region.value:'',
        mo=month?month.value:'',shown=0;
    cards.forEach(function(c){
      var hay=norm(c.dataset.search||'');
      var ok=terms.every(function(term){return hay.indexOf(term)>-1;})
        &&(+c.dataset.cost||3)<=m
        &&(!t||(' '+(c.dataset.tags||'')+' ').indexOf(' '+t+' ')>-1)
        &&(!r||c.dataset.region===r)
        &&(!mo||(','+(c.dataset.months||'')+',').indexOf(','+mo+',')>-1);
      c.style.display=ok?'':'none';if(ok)shown++;});
    if(sort&&grid){cards.slice().sort(function(a,b){
      if(sort.value==='cost-asc')return (+a.dataset.cost)-(+b.dataset.cost);
      if(sort.value==='cost-desc')return (+b.dataset.cost)-(+a.dataset.cost);
      var an=norm(a.dataset.name||''),bn=norm(b.dataset.name||'');
      return an<bn?-1:(an>bn?1:0);
    }).forEach(function(c){grid.appendChild(c)});}
    if(count)count.textContent=shown===cards.length
      ?'Showing all '+cards.length+' '+nouns+'.'
      :shown+' of '+cards.length+' '+nouns+' match.';
    if(empty)empty.hidden=shown!==0;
  };
  var clear=function(){
    if(q)q.value='';if(maxc)maxc.value='5';if(tag)tag.value='';
    if(region)region.value='';if(month)month.value='';if(sort)sort.value='name';
    apply();};
  [q,maxc,tag,sort,region,month].forEach(function(e){
    if(e)e.addEventListener('input',apply);
    if(e)e.addEventListener('change',apply);});
  document.querySelectorAll('.fclear').forEach(function(b){
    b.addEventListener('click',clear);});
  document.querySelectorAll('[data-set-region]').forEach(function(a){
    a.addEventListener('click',function(ev){
      if(!region)return;ev.preventDefault();region.value=a.dataset.setRegion;
      apply();if(grid)grid.scrollIntoView({behavior:'smooth',block:'start'});});});
  apply();
}
/* City data shared by comparator + itinerary builder */
var cityData=null,cd=$('city-data');
if(cd){try{cityData=JSON.parse(cd.textContent)}catch(e){cityData=null}}
function cityBySlug(s){return cityData?cityData.filter(function(c){return c.slug===s})[0]:null}
/* Cost comparator: relative index only, scaled from the visitor's own daily spend */
var comp=$('comparator');
if(comp&&cityData){
  var runComp=function(){
    var a=cityBySlug($('ca').value),b=cityBySlug($('cb').value);
    if(!a||!b)return;
    var days=Math.max(1,num('cdays')),daily=num('cdaily');
    var scaled=daily*(b.cost/a.cost);
    var diff=scaled-daily;
    $('cout2').innerHTML='<p><strong>'+a.name+'</strong> is '+a.costword+' (cost level '+a.cost+'/5); <strong>'+b.name+'</strong> is '+b.costword+' (level '+b.cost+'/5).</p>'+
    '<table><tr><th></th><th>'+a.name+'</th><th>'+b.name+' (scaled)</th></tr>'+
    '<tr><td>Your daily spend</td><td>'+gbp(daily)+'</td><td>'+gbp(scaled)+'</td></tr>'+
    '<tr><td>'+days+'-day trip</td><td>'+gbp(daily*days)+'</td><td>'+gbp(scaled*days)+'</td></tr></table>'+
    '<p>'+(Math.abs(diff)<1?'Both cities sit at the same cost level, so your budget should stretch about as far in each.':
      'On a like-for-like basis '+b.name+' looks roughly '+gbp(Math.abs(diff))+' a day '+(diff>0?'more':'less')+' than '+a.name+' for the same style of trip.')+'</p>'+
    '<p class="small">This scales <em>your</em> daily spend by the relative cost levels in our city guides. It is a planning index, not a price quote: neighbourhood, season and booking timing move real costs a lot. Compare live flights and stays before you commit.</p>'+
    '<p><a href="/destinations/'+a.slug+'/">'+a.name+' guide</a> · <a href="/destinations/'+b.slug+'/">'+b.name+' guide</a> · <a href="/tools/travel-budget-calculator/">Build a full budget</a></p>';
  };
  comp.addEventListener('input',runComp);runComp();
}
/* Itinerary builder */
var itin=$('itinerary');
if(itin&&cityData){
  var splitList=function(s){return s.split(/,\s+(?=[A-Z0-9])/).map(function(x){return x.trim()}).filter(Boolean)};
  var runItin=function(){
    var c=cityBySlug($('icity').value);if(!c)return;
    var days=Math.min(7,Math.max(1,Math.round(num('idays'))||3));
    var per={relaxed:1,balanced:2,packed:3}[$('ipace').value]||2;
    var sights=splitList(c.sights),areas=splitList(c.areas),html='';
    for(var d=1;d<=days;d++){
      var chunk=sights.slice((d-1)*per,(d-1)*per+per);
      var area=areas[(d-1)%Math.max(1,areas.length)]||'';
      html+='<h3>Day '+d+(d===1?' — arrive and settle':d===days?' — slow finish':'')+'</h3><ul>';
      if(d===1)html+='<li>Arrive via '+c.airport+', check in, and keep the first evening easy.</li>';
      chunk.forEach(function(s){html+='<li>'+s+'</li>'});
      if(!chunk.length)html+='<li>A free day: revisit a favourite spot, or take the day trip your hotel or host recommends.</li>';
      if(area)html+='<li>Base or evening wander: '+area+'.</li>';
      if(d===days)html+='<li>Leave generous time for the airport; keep documents, cards and chargers in hand luggage.</li>';
      html+='</ul>';
    }
    $('iout').innerHTML='<p><strong>'+days+' days in '+c.name+', '+c.country+'</strong> — best in '+c.best.toLowerCase()+'; currency '+c.currency+'; cost level '+c.cost+'/5 ('+c.costword+').</p>'+html+
    '<p><a href="/destinations/'+c.slug+'/">Full '+c.name+' guide</a> · <a href="/destinations/'+c.slug+'/things-to-do/">Things to do</a> · <a href="/destinations/'+c.slug+'/where-to-stay/">Where to stay</a> · <a href="/itineraries/'+c.slug+'-3-days/">Our 3-day itinerary</a></p>'+
    '<p class="small">A starting framework, not a booking: check opening days, timed-entry rules and weather, and book headline attractions ahead in peak season.</p>';
  };
  itin.addEventListener('input',runItin);runItin();
  var ip=$('iprint');if(ip)ip.addEventListener('click',function(){window.print()});
}
/* eSIM + insurance chooser */
var chooser=$('chooser');
if(chooser){
  var runChooser=function(){
    var months=num('chmonths'),data=$('chdata').value,style=$('chstyle').value,countries=num('chcountries');
    var esim=data==='heavy'?'yesim':(countries>3?'airalo':(data==='light'?'drimsim':'saily'));
    var notes=[];
    notes.push(months>=2?'A trip of '+months+' months points to subscription-style nomad cover you can extend from abroad, rather than a fixed-date policy bought before departure.':'For a shorter trip, compare fixed-date travel insurance against nomad cover on medical limits, cancellation and gadget cover.');
    if(style==='adventure')notes.push('Adventure activities are the classic exclusion trap: confirm every activity you plan is named in the policy wording before you buy.');
    if(style==='family')notes.push('Travelling as a family: check child age limits, whether children are covered free or at a discount, and family excesses.');
    if(data==='heavy')notes.push('Heavy data use (video calls, hotspot work) favours larger or unlimited-style eSIM plans; check fair-use caps and whether hotspot use is allowed.');
    if(countries>3)notes.push('Crossing '+countries+' countries favours a regional or global eSIM over buying a fresh local plan at every border.');
    if(data==='light')notes.push('Light use (maps, messages, banking) is usually cheapest on a small data plan or a pay-as-you-go travel SIM.');
    document.querySelectorAll('[data-provider]').forEach(function(card){
      var rec=card.dataset.provider===esim||card.dataset.provider==='safetywing';
      card.classList.toggle('rec',rec);
      var badge=card.querySelector('.badge');if(badge)badge.style.display=rec?'':'none';});
    $('chout').innerHTML='<p><strong>Your shortlist is highlighted below.</strong></p><ul><li>'+notes.join('</li><li>')+'</li></ul>'+
    '<p class="small">Recommendations match plan <em>shape</em> to your answers; we do not quote prices here because they change by country, dates and age. Always read the policy wording and plan terms on the provider site before buying.</p>';
  };
  chooser.addEventListener('input',runChooser);runChooser();
}
/* Budget calculator */
var budget=$('budget');
if(budget){
  var runBudget=function(){
    var d=num('bd'),l=num('bl'),f=num('bf'),a=num('ba'),t=num('bt'),
        people=Math.max(1,num('bp')),one=num('bo'),cont=num('bc'),weeks=num('bw');
    var daily=(l+f+a),stay=d*daily*people,sub=stay+t+one,total=sub*(1+cont/100);
    $('bout').innerHTML='<p><strong>Estimated total: '+gbp(total)+'</strong> for '+people+' traveller'+(people>1?'s':'')+' over '+d+' days.</p>'+
    '<table><tr><th>Item</th><th>Amount</th></tr>'+
    '<tr><td>Lodging, food &amp; activities ('+gbp(daily)+'/person/day)</td><td>'+gbp(stay)+'</td></tr>'+
    '<tr><td>Transport</td><td>'+gbp(t)+'</td></tr>'+
    '<tr><td>Insurance, eSIM, visas &amp; one-offs</td><td>'+gbp(one)+'</td></tr>'+
    '<tr><td>Contingency ('+cont+'%)</td><td>'+gbp(total-sub)+'</td></tr></table>'+
    '<p>That is '+gbp(total/people)+' per person, or '+gbp(total/Math.max(1,d))+' per day all-in.'+
    (weeks>0?' Saving over '+weeks+' weeks means putting aside <strong>'+gbp(total/weeks)+' a week</strong>.':'')+'</p>'+
    '<p class="small">Your inputs, your estimate: verify live flight, hotel and insurance prices before booking, and keep the contingency — trips rarely cost less than planned.</p>';
  };
  budget.addEventListener('input',runBudget);runBudget();
}
/* Packing checklist */
var pack=$('packing');
if(pack){
  var boxes=Array.prototype.slice.call(pack.querySelectorAll('input[type=checkbox]'));
  var runPack=function(){
    var trip=$('ptrip').value,climate=$('pclimate').value;
    var visible=boxes.filter(function(b){
      var tags=b.dataset.tags||'all';
      var show=tags==='all'||tags.indexOf(trip)>-1||tags.indexOf(climate)>-1;
      b.closest('label').style.display=show?'':'none';return show;});
    var done=visible.filter(function(b){return b.checked}).length;
    $('pout').textContent=done+' of '+visible.length+' items packed'+(visible.length&&done===visible.length?' — you are ready to go.':'.');
    var bar=$('pbar');if(bar)bar.style.width=(visible.length?Math.round(100*done/visible.length):0)+'%';
  };
  pack.addEventListener('input',runPack);runPack();
  var pr=$('preset');if(pr)pr.addEventListener('click',function(){boxes.forEach(function(b){b.checked=false});runPack()});
  var pp=$('pprint');if(pp)pp.addEventListener('click',function(){window.print()});
}
/* Currency converter (indicative planning rates, both directions) */
var cur=$('currency');
if(cur){
  var rates={GBP:1,USD:1.27,EUR:1.17,AED:4.66,THB:43.5,JPY:190,AUD:1.95};
  var runCur=function(){
    var amt=num('camt'),from=$('cfrom').value,to=$('cto').value,fee=num('cfee');
    var gross=amt/rates[from]*rates[to],net=gross*(1-fee/100);
    $('cout').innerHTML='<p><strong>'+amt.toLocaleString('en-GB')+' '+from+' ≈ '+net.toLocaleString('en-GB',{maximumFractionDigits:2})+' '+to+'</strong>'+
    (fee>0?' after a '+fee+'% conversion fee (gross '+gross.toLocaleString('en-GB',{maximumFractionDigits:2})+' '+to+')':'')+'.</p>'+
    '<p class="small">Indicative planning rate: 1 '+from+' ≈ '+(rates[to]/rates[from]).toLocaleString('en-GB',{maximumFractionDigits:4})+' '+to+
    '. These are round-number planning rates, not live market rates — check the live rate and your card or bureau fee before exchanging or paying.</p>';
  };
  cur.addEventListener('input',runCur);runCur();
  var swap=$('cswap');if(swap)swap.addEventListener('click',function(){
    var f=$('cfrom');f.value=[$('cto').value,$('cto').value=f.value][0];runCur();});
}
/* Arrival planner: transfer vs taxi vs rental vs storage vs disruption help */
var ap=$('arrival');
if(ap){
  var runAp=function(){
    var when=$('apwhen').value,people=Math.max(1,num('appeople')),bags=Math.max(0,num('apbags')),
        gap=num('apgap'),car=$('apcar').value,disrupted=$('apdisrupted').value;
    var recs=[];
    document.querySelectorAll('[data-arrival]').forEach(function(c){c.classList.remove('rec')});
    var mark=function(k){var c=document.querySelector('[data-arrival="'+k+'"]');if(c)c.classList.add('rec')};
    if(car==='yes'){recs.push('<strong>Rent a car</strong> — you need wheels beyond arrival day. Compare total price with insurance excess, fuel policy, deposit and child seats, not the daily headline.');mark('rental');}
    else if(when==='late'||people>=4||bags>=3){recs.push('<strong>Pre-book a private transfer</strong> — '+(when==='late'?'a late-night arrival is exactly when fixed-price, flight-tracked pickups earn their keep':(people>=4?'with '+people+' people a fixed-price vehicle usually beats splitting into taxis':'with '+bags+' bags you want a vehicle sized for your luggage, confirmed in advance'))+'. Confirm flight-number tracking, waiting time, child seats and the exact meeting point before you pay.');mark('transfer');}
    else{recs.push('<strong>Public transport or a licensed taxi</strong> will usually serve a daytime arrival with light luggage well — check the last departure time and whether your accommodation is a walk from the stop. A pre-booked transfer is the comfort upgrade, not a necessity.');mark('transfer');}
    if(gap>=3){recs.push('<strong>Store your bags</strong> — a '+gap+'-hour gap before check-in (or after check-out) is sightseeing time if you are not dragging cases. Book storage near where you will actually be, check opening hours against your flight, and keep passport, medication and valuables with you.');mark('storage');}
    if(disrupted==='yes'){recs.push('<strong>Check disruption compensation</strong> — keep your boarding pass, booking confirmation and any airline messages, note actual arrival delay at your final destination, and check eligibility before accepting vouchers. Rules and deadlines vary by route and jurisdiction; a specialist can check your case, usually for a fee only if they succeed — confirm their terms first.');mark('airhelp');}
    recs.push('Whatever you book: screenshot the confirmation for offline access, save the provider phone number, and put your accommodation address in the local language on your phone.');
    $('apout').innerHTML='<p><strong>Your arrival plan</strong></p><ul><li>'+recs.join('</li><li>')+'</li></ul>';
  };
  ap.addEventListener('input',runAp);runAp();
}

});

;(function(){var inp=document.getElementById('site-search-input');if(!inp)return;
var out=document.getElementById('search-results'),status=document.getElementById('search-status'),
clearBtn=document.getElementById('search-clear'),idx=null,timer=null;
function norm(x){return (x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')
 .replace(/ł/g,'l').replace(/ø/g,'o').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/ß/g,'ss')
 .replace(/đ/g,'d').replace(/þ/g,'th').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();}
function compact(x){return norm(x).replace(/ /g,'');}
function words(x){return norm(x).split(' ').filter(Boolean);}
function score(e,terms,phrase){
 var title=norm(e.t),tw=words(e.t),tags=norm((e.k||'')+' '+(e.g||'')),desc=norm(e.d),url=norm(e.u),
     hayC=compact(e.t+' '+(e.k||'')+' '+(e.g||'')+' '+e.d+' '+e.u),sc=0;
 if(phrase&&title.indexOf(phrase)>-1)sc+=60;
 for(var i=0;i<terms.length;i++){var t=terms[i],hit=0;
  if(tw.indexOf(t)>-1)hit=Math.max(hit,14);
  else if(tw.some(function(w){return w.indexOf(t)===0;}))hit=Math.max(hit,9);
  else if(title.indexOf(t)>-1)hit=Math.max(hit,7);
  if(words(tags).indexOf(t)>-1)hit=Math.max(hit,6);
  if(url.split(' ').indexOf(t)>-1)hit=Math.max(hit,5);
  if(desc.indexOf(t)>-1)hit=Math.max(hit,3);
  if(!hit&&hayC.indexOf(compact(t))>-1)hit=4;
  if(!hit)return -1;
  sc+=hit;}
 if(e.u==='/search/')return -1;
 if(terms.length===1&&tw[0]===terms[0])sc+=5;
 if(/^\/destinations\/[^/]+\/$/.test(e.u))sc+=8;
 else if(/^\/itineraries\/[^/]+\/$/.test(e.u))sc+=4;
 else if(/^\/tools\/[^/]+\/$/.test(e.u))sc+=3;
 else if(e.u.split('/').filter(Boolean).length===1)sc+=2;
 return sc;}
function render(hits,total,q){
 while(out.firstChild)out.removeChild(out.firstChild);
 hits.forEach(function(e){
  var li=document.createElement('li');
  if(e.k){var badge=document.createElement('span');badge.className='rkind';badge.textContent=e.k;li.appendChild(badge);li.appendChild(document.createElement('br'));}
  var a=document.createElement('a');a.href=e.u;
  var strong=document.createElement('strong');strong.textContent=e.t;a.appendChild(strong);li.appendChild(a);
  var p=document.createElement('p');p.textContent=e.d;li.appendChild(p);
  var u=document.createElement('span');u.className='rurl';u.textContent='airstreamtravels.com'+e.u;li.appendChild(u);
  out.appendChild(li);});
 if(!total){status.textContent='No results for “'+q+'”. Try fewer words, a city or country name, or a topic such as insurance, eSIM, visas or itinerary — or browse the starting points below.';}
 else if(total>hits.length){status.textContent=total+' results for “'+q+'” — showing the top '+hits.length+'. Add a word (a city, or “where to stay”) to narrow it down.';}
 else{status.textContent=total+' result'+(total===1?'':'s')+' for “'+q+'”.';}}
function run(raw){
 var q=(raw||'').trim();
 if(clearBtn)clearBtn.hidden=!q;
 if(!idx)return;
 var terms=words(q);
 if(!terms.length||q.length<2){while(out.firstChild)out.removeChild(out.firstChild);
  status.textContent='Type at least two characters to search '+idx.length+' guides and tools.';return;}
 var phrase=norm(q),hits=[];
 idx.forEach(function(e){var sc=score(e,terms,phrase);if(sc>0)hits.push([e,sc]);});
 hits.sort(function(a,b){return b[1]-a[1]||a[0].t.localeCompare(b[0].t);});
 render(hits.slice(0,30).map(function(x){return x[0];}),hits.length,q);}
function syncUrl(){var q=inp.value.trim();
 try{history.replaceState(null,'',q?'/search/?q='+encodeURIComponent(q):'/search/');}catch(e){}}
function load(){
 status.textContent='Loading search index…';
 fetch('/search-index.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json();})
 .then(function(d){if(!Array.isArray(d))throw new Error('bad index');idx=d;
  var q=new URLSearchParams(location.search).get('q')||'';
  if(q&&!inp.value)inp.value=q;
  run(inp.value);})
 .catch(function(){idx=null;
  status.textContent='Search could not load its index (you may be offline). Browse the destinations, itineraries or tools below, or ';
  var b=document.createElement('button');b.type='button';b.textContent='try loading search again';
  b.addEventListener('click',load);status.appendChild(b);status.appendChild(document.createTextNode('.'));});}
inp.addEventListener('input',function(){run(inp.value);
 clearTimeout(timer);timer=setTimeout(syncUrl,400);});
inp.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&inp.value){
 inp.value='';run('');syncUrl();}});
if(clearBtn)clearBtn.addEventListener('click',function(){inp.value='';run('');syncUrl();inp.focus();});
var form=document.getElementById('site-search-form');
if(form)form.addEventListener('submit',function(ev){ev.preventDefault();run(inp.value);syncUrl();});
load();})();

;(function(){var form=document.getElementById('contact-builder');if(!form)return;
var reason=document.getElementById('cb-reason'),url=document.getElementById('cb-url'),
statement=document.getElementById('cb-statement'),source=document.getElementById('cb-source'),
details=document.getElementById('cb-details'),out=document.getElementById('cb-output'),
err=document.getElementById('cb-error'),status=document.getElementById('cb-status'),
copyBtn=document.getElementById('cb-copy');
form.addEventListener('submit',function(ev){ev.preventDefault();
 var text=statement.value.trim();
 if(!text){err.hidden=false;
  err.textContent='Enter the statement or issue before preparing your message — quote the exact wording, or summarise the enquiry in one or two sentences.';
  status.textContent='Nothing has been sent. Add the statement or issue and try again.';
  statement.focus();return;}
 err.hidden=true;err.textContent='';
 var lines=['Subject: '+reason.value+' — AirStream Travels',''];
 if(url.value.trim())lines.push('Page: '+url.value.trim());
 lines.push('Statement / issue: '+text);
 if(source.value.trim())lines.push('Official source / evidence: '+source.value.trim());
 if(details.value.trim())lines.push('','Further details: '+details.value.trim());
 out.value=lines.join(String.fromCharCode(10));
 copyBtn.hidden=false;
 status.textContent='Message prepared below. Nothing has been sent — copy the text into an email to info@airstreamtravels.com.';});
copyBtn.addEventListener('click',function(){
 function fallback(){out.focus();out.select();
  status.textContent='Copy was not available automatically, so the prepared text is selected — press Ctrl+C or Cmd+C to copy it. Nothing has been sent.';}
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(out.value).then(function(){
   status.textContent='Prepared text copied. Nothing has been sent to AirStream Travels.';},fallback);
 }else{fallback();}});})();
