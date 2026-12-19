const $=s=>document.querySelector(s), menu=$('#menu'), nav=$('#navigation')
function toggle(open){
 nav.classList.toggle('closed',!open)
 menu.setAttribute('aria-expanded',String(open))
 menu.textContent=open?'Close':'Menu'
}
menu.hidden=false
toggle(false)
menu.onclick=()=>toggle(nav.classList.contains('closed'))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.offsetWidth&&!nav.classList.contains('closed')){toggle(false);menu.focus()}
})
async function copy(box,status){
 try{await navigator.clipboard.writeText(box.value);status.textContent='Copied.'}
 catch{box.focus();box.select();status.textContent='Text selected. Use your device’s Copy command.'}
}
if($('#filter')){
 const f=$('#filter'),input=f.querySelector('input'),sections=[...document.querySelectorAll('section[id]')]
 f.hidden=false
 input.oninput=()=>{
  let count=0
  sections.forEach(s=>{
   s.hidden=!s.textContent.toLowerCase().includes(input.value.trim().toLowerCase())
   s.querySelector('details').open=!!input.value&&!s.hidden
   if(!s.hidden)count++
  })
  f.querySelector('output').textContent=count?count+' of 4 services':'No matches. Try a different word or reset.'
 }
 f.querySelector('button').onclick=()=>{input.value='';input.oninput();input.focus()}
}
if($('#builder')){
 const builder=$('#builder'),draft=$('#draft'),notice=$('#notice'),contact=$('#contact')
 builder.hidden=false
 const need=new URLSearchParams(location.search).get('need')
 if(['va','it','web','data'].includes(need))$('#need').value=need
 const fields=[...builder.firstElementChild.querySelectorAll('input,select,textarea')]
 let prev=''
 $('#generate').onclick=()=>{
  if(draft.value&&draft.value!==prev&&!confirm('Replace your edited draft with the current answers?'))return
  draft.value=prev='Hello LVDN Systems,\n\n'+fields.map(e=>e.parentNode.firstChild.textContent+': '+(e.selectedOptions?.[0].text||e.value.trim()||'To discuss')).join('\n')+'\n\nPlease let me know the next steps.'
  notice.textContent='Your draft is ready to edit. Nothing has been sent.'
  draft.focus()
 }
 const ready=()=>{if(draft.value.trim())return true;notice.textContent='Prepare or write a brief first.';draft.focus();return false}
 $('#copy').onclick=()=>ready()&&copy(draft,notice)
 $('#save').onclick=()=>{
  if(!ready())return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([draft.value],{type:'text/plain'}))
  a.download='LVDN-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 const {facebook,email}=window.LVDN||{}
 if(facebook||email)contact.textContent='Choose where to share your draft. '
 if(facebook){
  const a=document.createElement('a');a.href=facebook;a.target='_blank';a.rel='noopener noreferrer'
  a.textContent='Message LVDN Systems ↗';contact.append(a,'Copy your brief first, then paste it into the conversation. ')
 }
 if(email){
  const a=document.createElement('a');a.href='mailto:'+email;a.textContent='Open email draft ↗'
  a.onclick=e=>{if(!ready())e.preventDefault();else a.href='mailto:'+email+'?subject=Project%20brief&body='+encodeURIComponent(draft.value)}
  const b=document.createElement('button'),addr=document.createElement('input')
  addr.readOnly=true;addr.value=email;addr.setAttribute('aria-label','Company email')
  b.textContent='Copy email address';b.onclick=()=>copy(addr,notice)
  contact.append(a,addr,b)
 }
}
if($('#demo')){
 const d=$('#demo'),today='2026-12-19'
 const modes=['Inquiries','Overview','Incidents','Systems']
 let leads,tickets,mode,selected,filter,active
 const systems=['Booking portal','File service','Database','Network gateway']
 function reset(){
  leads=[
   ['014','Quote sent','Confirm receipt','2026-12-19'],
   ['015','New','Confirm booking details','2026-12-18'],
   ['016','Contacted','Schedule a call','2026-12-20'],
   ['017','Closed','Booking confirmed','2026-12-18']]
  tickets=[
   ['1048','Access request','Assigned','New coordinator cannot open shared files.','One user blocked.','Checked the role request against the onboarding list.','Access administrator','Confirm approval at 14:00.'],
   ['1047','Application alert','Investigating','Calendar loads slowly.','Booking staff delayed.','Recorded response times and contacted the application owner.','Application support','Review performance at 15:00.'],
   ['1046','Login issue','Resolved','Session expired.','One user affected.','Verified a fresh sign-in.','Helpdesk','No further action.']]
  selected=active=0;filter='All'
 }
 reset()
 mode=location.hash==='#incidents'?2:0
 d.innerHTML='<div class="tools" id="modes"></div><div class="panel" id="panel"></div><div class="tools"><button id="reset">Reset demo</button></div><div id="msg" role="status"></div>'
 const panel=$('#panel'),msg=$('#msg'),buttons=$('#modes')
 function btn(parent,label,on,fn){
  const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',on);b.onclick=fn;parent.append(b);return b
 }
 modes.forEach((m,i)=>btn(buttons,m,false,()=>{mode=i;render(m+' selected.')}))
 function opts(arr,sel){return arr.map(x=>'<option'+(x===sel?' selected':'')+'>'+x+'</option>').join('')}
 function focus(q){$(q)?.focus({preventScroll:true})}
 function render(note=''){
  msg.textContent=note
  ;[...buttons.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
  const pending=leads.filter(l=>l[1]!=='Closed'),due=pending.filter(l=>l[3]===today),late=pending.filter(l=>l[3]&&l[3]<today)
  const open=tickets.filter(t=>t[2]!=='Resolved')
  if(mode===0){
   const shown={'All':leads,'Due today':due,'Overdue':late}[filter]
   if(!shown.includes(leads[selected]))selected=leads.indexOf(shown[0])
   const item=leads[selected]
   panel.innerHTML='<small>19 Dec 2026 · Demo date</small><h3>'+pending.length+' open · '+due.length+' due today · '+late.length+' overdue</h3><div class="cols"><div><p>Choose an inquiry, update its next step and save to rebuild the handover.</p><div class="tools" id="filters"></div><div class="list"></div></div><div id="edit"></div></div><label>Daily handover<textarea id="handover" rows="4" readonly></textarea></label><button id="copyday">Copy handover</button>'
   ;['All','Due today','Overdue'].forEach((x,i)=>btn($('#filters'),x,x===filter,()=>{filter=x;render(x+' selected.');focus('#filters button[aria-pressed=true]')}))
   shown.forEach(l=>{
    const b=btn($('.list'),'Inquiry '+l[0],l===item,()=>{selected=leads.indexOf(l);render('Editing inquiry '+l[0]);focus('.list [aria-pressed=true]')})
    const s=document.createElement('span');s.textContent=l[1];b.append(s)
   })
   if(!item) $('.list').textContent='No inquiries match. Select All to clear the filter.'
   else{
    $('#edit').innerHTML='<strong>Inquiry '+item[0]+'</strong><label>Stage<select id="stage">'+opts(['New','Contacted','Quote sent','Closed'],item[1])+'</select></label><label>Next action<input maxlength="120" id="action"></label><label>Due date<input id="date" type="date"></label><div class="tools"><button id="apply">Save changes</button><button id="closecase">'+(item[1]==='Closed'?'Reopen':'Close inquiry')+'</button></div><output id="error"></output>'
    $('#action').value=item[2];$('#date').value=item[3]
    $('#apply').onclick=()=>{
     const a=$('#action').value.trim(),date=$('#date').value,stage=$('#stage').value
     if(stage==='Quote sent'&&(!a||!date)){$('#error').textContent='A sent quote needs a next action and due date.';focus(!a?'#action':'#date');return}
     leads[selected]=[item[0],stage,a,date];render('Saved inquiry '+item[0]+'. Handover updated.');focus($('#apply')?'#apply':'#filters button')
    }
    $('#closecase').onclick=()=>{item[1]=item[1]==='Closed'?'Contacted':'Closed';render('Inquiry '+item[0]+' · '+item[1]);focus($('#closecase')?'#closecase':'#filters button')}
   }
   $('#handover').value=pending.map(l=>[l[0],l[1],l[2]||'Action needed',l[3]||'Unscheduled'].join(' · ')).join('\n')||'No open inquiries.'
   $('#copyday').onclick=()=>copy($('#handover'),msg)
  }else if(mode===1){
   panel.innerHTML='<h3>'+open.length+' open tickets · '+(tickets.length-open.length)+' resolved · '+systems.length+' systems</h3><p>Choose an open ticket to review it, or use Incidents to see resolved cases.</p><div class="list"></div>'
   open.forEach(t=>btn($('.list'),t[0]+' · '+t[1],false,()=>{mode=2;active=tickets.indexOf(t);render();focus('.list [aria-pressed=true]')}))
   if(!open.length)$('.list').textContent='All tickets resolved.'
  }else if(mode===2){
   const t=tickets[active]
   panel.innerHTML='<div class="cols"><div><h3>Incidents</h3><div class="list"></div></div><div><h3>'+t[1]+'</h3>'+['Symptom','Impact','Steps taken','Owner','Next update'].map((x,i)=>'<p><b>'+x+'</b> · '+(i===4&&t[2]==='Resolved'?'Resolution recorded.':t[i+3])+'</p>').join('')+'<label>Status<select id="status">'+opts(['Assigned','Investigating','Resolved'],t[2])+'</select></label></div></div>'
   tickets.forEach((r,i)=>btn($('.list'),r[0]+' · '+r[1]+' / '+r[2],i===active,()=>{active=i;render('Ticket '+r[0]);focus('.list [aria-pressed=true]')}))
   $('#status').onchange=e=>{t[2]=e.target.value;render('Status updated. '+tickets.filter(x=>x[2]!=='Resolved').length+' open tickets.');focus('#status')}
  }else panel.innerHTML='<h3>Service status</h3>'+systems.map((s,i)=>'<p>'+s+' · '+(i<2&&tickets[1-i][2]!=='Resolved'?(i?'Access review':'Under review'):'Operational')+'</p>').join('')
 }
 $('#reset').onclick=()=>{reset();mode=0;render('Demo reset.')}
 render()
 if(location.hash==='#incidents')$('#workflow').scrollIntoView()
}
