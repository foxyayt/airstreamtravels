(()=>{
 const get=id=>document.getElementById(id);
 const form=get('fareForm'),out=get('fareResult');
 const update=()=>{
  const all=[...form.querySelectorAll('input')];
  if(all.some(x=>!x.validity.valid)){out.textContent='Check the group size and enter an amount in every box. Use 0 for anything included.';return}
  const [n,a,b,c,d,f,g,h,i]=all.map(x=>x.valueAsNumber);
  const money=new Intl.NumberFormat('en-GB',{style:'currency',currency:get('fareMoney').value});
  const A=Math.round(((a+b)*n+c+d)*100),B=Math.round(((f+g)*n+h+i)*100);
  const show=x=>money.format(x/100);
  const win=document.createElement('strong');
  win.textContent=A===B?'Both trips cost the same':'Flight '+(A<B?'A':'B')+' saves '+show(Math.abs(B-A));
  out.replaceChildren(win,'A '+show(A)+'  ·  B '+show(B)+'  ·  '+show(Math.min(A,B)/n)+' each at the lower price');
 };
 form.oninput=update;form.onsubmit=ev=>ev.preventDefault();form.onreset=()=>setTimeout(update);update();
 const picker=get('tourCity');
 const tours=()=>{
  const chosen=picker.selectedOptions[0],dest=chosen.textContent;
  const next=get('tourWidget').firstElementChild.cloneNode(true);
  next.dataset.offer='4497-'+chosen.value;
  next.querySelector('strong').textContent=dest+' tours · Klook';
  const stage=next.querySelector('.tpstage'),msg=document.createElement('span');
  msg.setAttribute('role','status');msg.textContent='Finding options…';stage.className='tpstage';stage.replaceChildren(msg);
  get('tourWidget').replaceChildren(next);
  get('goGuide').href=chosen.dataset.page;
  get('goGuide').textContent='Read the '+dest+' guide →';
  next.dispatchEvent(new Event('tourchange',{bubbles:true}));
 };
 picker.onchange=tours;
 const name=get('findOffer'),group=get('offerGroup'),cards=[...document.querySelectorAll('.brandcard')];
 const filter=()=>{
  const query=name.value.toLowerCase().trim();
  let count=0;
  for(const card of cards){
   const keywords={'Mobile data':'esim sim roaming internet',Transfers:'airport taxi ride',Activities:'tours tickets museums pass',Luggage:'bag storage suitcase',Disruption:'flights delay cancellation compensation','Car hire':'rental cars','Bike hire':'rental bicycle scooter'}[card.dataset.group]||'airfare plane';
   card.hidden=(group.value && group.value!==card.dataset.group)||!(card.textContent.toLowerCase()+' '+keywords).includes(query);
   if(!card.hidden)count++;
  }
  get('offerCount').textContent=count?count+' partner'+(count===1?'':'s'):'No matches. Try a broader search or clear the filters.';
 };
 name.oninput=group.onchange=filter;get('resetOffers').onclick=()=>{name.value=group.value='';filter();name.focus()};filter();
 const host=get('tpwl-search'),notice=get('wlWait');
 function checkForm(){
  const content=host.shadowRoot||host;
  if(!content.querySelector('input,button,iframe,form,[role="textbox"]') && !host.childElementCount)return false;
  notice.hidden=true;
  clearInterval(poll);
  watcher.disconnect();
  return true;
 }
 const watcher=new ResizeObserver(checkForm);
 const poll=setInterval(checkForm,300);
 watcher.observe(host);
 checkForm();
 setTimeout(()=>{
  clearInterval(poll);
  if(!checkForm())notice.textContent='If the search form is unavailable, use the Aviasales link below.';
 },15000);
})();
