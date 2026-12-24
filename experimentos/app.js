const KEY='experimentos-pilas-v1',fields=['tipo','formato','capacidad','notasBateria','vinicial','vcarga','corriente','inicio','fin','vfinal','observaciones','dispositivo','corrienteFuncionamiento','fuenteAlimentacion'];let records=[],editing=null,activeTab='charge',pendingPhoto=[],selectedCharge='';let database=null,storageReady=false;
function openDatabase(){return new Promise((resolve,reject)=>{
  const request=indexedDB.open(KEY,1);
  request.onupgradeneeded=()=>request.result.createObjectStore('data');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(new Error('Close other experiment tabs and try again.'));
})}
function databaseAccess(mode,value){return new Promise((resolve,reject)=>{
  const tx=database.transaction('data',mode),store=tx.objectStore('data');
  const request=mode==='readonly'?store.get('records'):store.put(value,'records');
  tx.oncomplete=()=>resolve(request.result);
  tx.onerror=tx.onabort=()=>reject(tx.error||request.error||new Error('Storage unavailable'));
})}
async function save(){
  if(!storageReady)throw new Error('Storage is unavailable. Reload the app before saving.');
  if(database)await databaseAccess('readwrite',records);
  else localStorage.setItem(KEY,JSON.stringify(records));
  render();
}
async function initializeStorage(){
  document.body.inert=true;storageReady=false;
  try{
    database=await openDatabase();
    const stored=await databaseAccess('readonly');
    if(stored!==undefined){
      if(!Array.isArray(stored))throw new Error('Invalid experiment database');
      records=stored;
    }else{
      const legacy=JSON.parse(localStorage.getItem(KEY)||'[]');
      if(!Array.isArray(legacy))throw new Error('Invalid existing experiments');
      records=legacy;
      await databaseAccess('readwrite',records);
    }
    // Remove the old copy only after a successful database transaction.
    try{localStorage.removeItem(KEY)}catch{}
    storageReady=true;
  }catch(err){
    if(database){database.close();database=null;}
    try{records=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(records))records=[]}catch{records=[]}
    alert('Extended storage is unavailable. Existing browser data has been kept. Export XML before continuing. '+err.message);
  }finally{render();document.body.inert=false;}
}
function escapeHTML(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function now(){let d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}const byId=id=>document.getElementById(id);
const batteryFields=['tipo','formato','capacidad','notasBateria'];
const isCharge=r=>r.clase!=='autonomy';
const parentOf=r=>records.find(c=>isCharge(c)&&c.id===r.sourceCharge);
const childrenOf=id=>records.filter(a=>!isCharge(a)&&a.sourceCharge===id);
const validCharge=c=>!!(c?.inicio&&c.fin&&new Date(c.fin)>new Date(c.inicio));
function displayRecord(r){
  if(isCharge(r))return r;
  const c=parentOf(r);
  if(!c)return r;
  const out={...r};
  for(const k of batteryFields)if(r.shared==='1'||!out[k])out[k]=c[k];
  out.fuenteAlimentacion=r.fuenteAlimentacion||c.fuenteAlimentacion||c.dispositivo||'';
  return out;
}
function newExperiment(kind){
  activeTab=kind;
  edit();
}
function updateFormType(){
  const auto=activeTab==='autonomy';
  byId('form-title').textContent=auto?'Autonomía':'Fase 1 · Carga';
  byId('lamp-caption').textContent=auto?'Lámpara de descarga':'Lámpara de carga (opcional)';
  document.querySelectorAll('.charge-only').forEach(e=>e.classList.toggle('hidden-field',auto));
  document.querySelectorAll('.autonomy-only').forEach(e=>e.classList.toggle('hidden-field',!auto));
}
function syncPhase(){
  const linked=activeTab==='autonomy'&&!!selectedCharge;
  const current=records.find(r=>r.id===editing);
  for(const k of batteryFields)byId(k).parentElement.classList.toggle('hidden-field',linked&&(!current||current.shared==='1'));
  if(activeTab==='autonomy')byId('form-title').textContent=linked?'Fase 2 · Autonomía':'Autonomía independiente';
}
function populateChargeSources(value=''){
  const el=byId('sourceCharge');
  el.replaceChildren(new Option('Sin carga vinculada',''));
  const candidates=records.filter(c=>isCharge(c)&&(c.id===value||(validCharge(c)&&!childrenOf(c.id).length)))
    .sort((a,b)=>String(b.fin).localeCompare(String(a.fin)));
  for(const c of candidates)el.add(new Option('#'+c.numero+' · '+(c.notasBateria||c.tipo||'Batería')+' · '+fechaES(c.fin),c.id));
  if(value&&!candidates.some(c=>c.id===value))el.add(new Option('Carga no encontrada',value));
  el.value=value;
}
function applyChargeSource(){
  selectedCharge=byId('sourceCharge').value;
  const c=records.find(r=>isCharge(r)&&r.id===selectedCharge);
  syncPhase();
  if(!c)return;
  populatePower(c.fuenteAlimentacion||'');
  for(const k of batteryFields)byId(k).value=c[k]||'';
  if(!byId('dispositivo').value)populateLamps(c.dispositivo);
  if(!byId('vinicial').value)byId('vinicial').value=c.vfinal||'';
}
function checkPhase(data,current){
  if(data.fin&&!(new Date(data.fin)>new Date(data.inicio)))return 'El fin debe ser posterior al inicio.';
  if(activeTab==='charge'){
    if(current&&childrenOf(current.id).some(a=>!data.fin||new Date(a.inicio)<new Date(data.fin)))return 'La carga debe terminar antes de iniciar la autonomía vinculada.';
    return '';
  }
  if(!selectedCharge)return '';
  const c=records.find(x=>isCharge(x)&&x.id===selectedCharge);
  if(!validCharge(c)||new Date(data.inicio)<new Date(c.fin))return 'Revisa la carga seleccionada y el inicio de la autonomía.';
  if(current?.sourceCharge!==selectedCharge&&childrenOf(c.id).length)return 'Esta carga ya tiene autonomía.';
  return '';
}
function storePhase(r){
  if(!isCharge(r)&&r.sourceCharge&&r.shared==='1'){
    for(const k of batteryFields)delete r[k];
    if(r.fuenteAlimentacion===parentOf(r)?.fuenteAlimentacion)delete r.fuenteAlimentacion;
  }else if(!r.sourceCharge)delete r.shared;
}
function focusCycle(id){
  const card=[...byId('cards').querySelectorAll('[data-cycle]')].find(el=>el.dataset.cycle===id);
  if(card)card.scrollIntoView({block:'nearest'});
}
async function startPhase(button){
  const c=records.find(x=>isCharge(x)&&x.id===button.dataset.start);
  if(button.disabled||!validCharge(c)||childrenOf(c.id).length)return;
  const inicio=now();
  if(new Date(inicio)<new Date(c.fin))return alert('La carga aún no ha terminado.');
  const selector=button.closest('.phase-start').querySelector('select');
  const a={id:crypto.randomUUID(),numero:Math.max(0,...records.map(x=>+x.numero||0))+1,
    clase:'autonomy',shared:'1',sourceCharge:c.id,dispositivo:selector.value,inicio,fin:'',mediciones:[]};
  const previous=records;
  button.disabled=true;
  records=[...records,a];
  try{await save()}catch(error){records=previous;button.disabled=false;alert(error.message);return}
  byId('review-only').checked=false;
  render();focusCycle(c.id);
}
function reviewReason(c,children){
  if(!c)return children[0].sourceCharge?'Carga no encontrada':'Sin carga vinculada';
  if(!c.fin&&!children.length)return '';
  if(!validCharge(c))return 'Revisar fechas de carga';
  if(!children.length)return 'Sin autonomía';
  if(children.length>1)return 'Varias autonomías vinculadas';
  const a=children[0];
  if(!(new Date(a.inicio)>=new Date(c.fin))||(a.fin&&!(new Date(a.fin)>new Date(a.inicio))))return 'Revisar fechas de autonomía';
  return '';
}
function render(){
  const groups=records.filter(isCharge).map(c=>({c,children:childrenOf(c.id)}));
  for(const a of records)if(!isCharge(a)&&!parentOf(a))groups.push({c:null,children:[a]});
  for(const g of groups){
    g.reason=reviewReason(g.c,g.children);
    g.last=Math.max(...[g.c,...g.children].filter(Boolean).map(r=>+r.numero||0));
  }
  byId('review-count').textContent=groups.filter(g=>g.reason).length;
  byId('review-help').hidden=!byId('review-only').checked;
  const visible=groups.filter(g=>!byId('review-only').checked||g.reason).sort((a,b)=>b.last-a.last);
  const lamps=[...lampCatalog().values()].sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
  const esc=escapeHTML;
  byId('cards').innerHTML=visible.map(({c,children,reason})=>{
    const root=c||children[0];
    const label=root.notasBateria||root.tipo||'Batería';
    const warning=reason?'<span class="warning">● Revisar · '+reason+'</span>':'';
    const phases=[c,...children].filter(Boolean).map(r=>phaseHTML(displayRecord(r))).join('');
    let start='';
    if(validCharge(c)&&!children.length){
      const options=lamps.map(v=>'<option '+(lampId(v)===lampId(c.dispositivo)?'selected':'')+'>'+esc(v)+'</option>').join('');
      start='<div class="phase-start"><label>Lámpara de descarga<select><option value="">Sin especificar</option>'+options+'</select></label>'+
        '<button data-newlamp="'+esc(c.id)+'">+ Lámpara</button><button class="primary" data-start="'+esc(c.id)+'">Iniciar fase 2</button></div>';
    }
    const remove=reason&&(!c||!children.length)?'<button class="remove-single" data-del="'+esc(root.id)+'">Eliminar #'+esc(root.numero)+'</button>':'';
    return '<article class="card" data-cycle="'+esc(root.id)+'"><div class="cycle-title"><strong>'+esc(label)+' · #'+esc(root.numero)+'</strong>'+warning+remove+'</div>'+phases+start+'</article>';
  }).join('')||(byId('review-only').checked?'<p>Sin fichas pendientes de revisión.</p>':'<p>Pulsa + para iniciar una carga.</p>');
}
function edit(id){editing=id||null;let r=displayRecord(records.find(x=>x.id===id)||{});if(id)activeTab=r.clase==='autonomy'?'autonomy':'charge';updateFormType();selectedCharge=r.sourceCharge||'';populateChargeSources(selectedCharge);syncPhase();for(let f of fields)document.getElementById(f).value=r[f]??(f==='inicio'?now():'');
  populatePower(r.fuenteAlimentacion?.trim() ? r.fuenteAlimentacion : '');
  populateLamps(r.dispositivo);pendingPhoto=[r.foto,r.foto2,r.foto3].filter(Boolean);showPhotos();document.getElementById('photo-file').value='';document.getElementById('photo-camera').value='';byId('overlay').classList.add('show');byId('overlay').scrollTop=0}function closeForm(){document.getElementById('overlay').classList.remove('show')}document.getElementById('form').onsubmit=async e=>{e.preventDefault();const button=e.submitter||document.querySelector('#form [type=submit]');if(button.disabled)return;const previous=structuredClone(records);button.disabled=true;try{let data={};for(let f of fields)data[f]=document.getElementById(f).value;if(data.fin&&data.fin<data.inicio)return alert('End cannot be earlier than start');let r=records.find(x=>x.id===editing);
const problem=checkPhase(data,r);
if(problem)return alert(problem);
if(!r){r={shared:activeTab==='autonomy'&&selectedCharge?'1':'',id:crypto.randomUUID(),numero:Math.max(0,...records.map(x=>+x.numero||0))+1};if(activeTab==='autonomy'&&data.vinicial.trim()!==''&&Number.isFinite(Number(data.vinicial))&&Number(data.vinicial)>=0&&Number.isFinite(+new Date(data.inicio))){r.mediciones=[{id:crypto.randomUUID(),fecha:new Date(data.inicio).toISOString(),tension:data.vinicial,nota:'Voltaje inicial: '+data.vinicial.replace('.',',')+' V'}]}records.push(r)}Object.assign(r,data,{clase:activeTab,sourceCharge:activeTab==='autonomy'?selectedCharge:'',foto:pendingPhoto[0]||'',foto2:pendingPhoto[1]||'',foto3:pendingPhoto[2]||'',fuenteAlimentacion:data.fuenteAlimentacion});
storePhase(r);
await save();closeForm();
byId('review-only').checked=false;render();focusCycle(r.sourceCharge||r.id)}catch(err){records=previous;alert('Could not save experiment. Your previous experiments are unchanged. Export XML for a backup. '+err.message)}finally{button.disabled=false}};function powerOptions(){let saved=[];try{saved=JSON.parse(localStorage.getItem(KEY+'-power')||'[]')}catch{}return [...new Set(['Motorola','Amazon Mini','Solar / solar panel',...saved,...records.map(r=>r.fuenteAlimentacion)].filter(Boolean))].sort()}

function lampLabel(value) {
  const name = String(value ?? '').trim().replace(/\s+/g,' ');
  return /^mini\s*c\s*1$/i.test(name) ? 'Mini C1' : name;
}
function lampId(value) {
  return lampLabel(value).normalize('NFC').toLocaleLowerCase('es').replace(/\s/g,'');
}
function savedLamps() {
  try {
    const names = JSON.parse(localStorage.getItem(KEY+'-lamps') || '[]');
    return Array.isArray(names) ? names.filter(v=>typeof v==='string') : [];
  } catch { return []; }
}
function lampCatalog() {
  const names = new Map();
  for (const raw of [...savedLamps(), ...records.map(r=>r.dispositivo)]) {
    const id = lampId(raw);
    if (id && (!names.has(id) || lampLabel(raw).length > names.get(id).length)) {
      names.set(id,lampLabel(raw));
    }
  }
  return names;
}
function populateLamps(value='') {
  const select = document.getElementById('dispositivo');
  const names = lampCatalog();
  const options = [...names.values()].sort((a,b)=>a.localeCompare(b,'es',{numeric:true}));
  select.replaceChildren(new Option('Not specified',''),...options.map(name=>new Option(name,name)));
  select.value = names.get(lampId(value)) || '';
}
function addLamp(target) {
  const name = lampLabel(prompt('Device / lamp name'));
  if (!name) return;
  const existing = lampCatalog().get(lampId(name));
  if (!existing) {
    try {
      localStorage.setItem(KEY+'-lamps',JSON.stringify([...savedLamps(),name]));
    } catch {
      alert('Could not save this lamp. Check available browser storage.');
      return;
    }
  }
  if(target){
    const select=target.closest('.phase-start').querySelector('select');
    const chosen=existing||name;
    if(!Array.from(select.options).some(o=>o.value===chosen))select.add(new Option(chosen,chosen));
    select.value=chosen;return;
  }
  populateLamps(existing || name);
  document.getElementById('dispositivo').focus();
}

function populatePower(value=''){const el=document.getElementById('fuenteAlimentacion');el.replaceChildren(new Option('Not specified',''),...Array.from(new Set([...powerOptions(),value].filter(Boolean))).map(v=>new Option(v,v)));el.value=value}
function addPower(){const v=prompt('New power supply label');if(!v||!v.trim())return;try{localStorage.setItem(KEY+'-power',JSON.stringify([...new Set([...powerOptions(),v.trim()])]));populatePower(v.trim())}catch{alert('Could not save label')}}
function showPhotos(){const p=document.getElementById('photo-preview');p.replaceChildren();p.hidden=!pendingPhoto.length;pendingPhoto.forEach((src,i)=>{const wrap=document.createElement('div'),img=document.createElement('img'),btn=document.createElement('button');img.src=src;img.alt='Photo '+(i+1);img.style.cssText='width:100%;max-height:160px;object-fit:contain';btn.type='button';btn.textContent='Remove '+(i+1);btn.onclick=()=>{pendingPhoto.splice(i,1);showPhotos()};wrap.append(img,btn);p.append(wrap)});for(const id of ['photo-file','photo-camera'])document.getElementById(id).disabled=pendingPhoto.length>=3}
async function choosePhoto(e){const files=[...e.target.files];e.target.value='';if(!files.length)return;for(const id of ['photo-file','photo-camera'])document.getElementById(id).disabled=true;try{for(const file of files.slice(0,3-pendingPhoto.length)){let bmp=await createImageBitmap(file);let scale=Math.min(1,800/Math.max(bmp.width,bmp.height));let canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bmp.width*scale));canvas.height=Math.max(1,Math.round(bmp.height*scale));canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close();pendingPhoto.push(canvas.toDataURL('image/jpeg',.55))}}catch(err){alert('Could not process photo: '+err.message)}finally{showPhotos()}}
function removePhoto(){pendingPhoto=[];document.getElementById('photo-file').value='';showPhotos()}
async function del(id){const item=records.find(r=>r.id===id);
if(!item)return;
if(isCharge(item)&&childrenOf(id).length)return alert('Desvincula primero la autonomía para conservar sus datos.');
if(confirm('¿Eliminar solo '+(isCharge(item)?'la carga':'la autonomía')+' #'+item.numero+' · '+(displayRecord(item).notasBateria||item.dispositivo||'')+'? Se perderán sus fotos y mediciones.')){const previous=records;records=records.filter(x=>x.id!==id);try{await save()}catch(err){records=previous;alert('Could not delete experiment: '+err.message)}}}function fechaES(valor){if(!valor)return '';const m=String(valor).match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);return m?`${m[3]}/${m[2]}/${m[1].slice(-2)}`:valor}function readingsHTML(r){const ms=Array.isArray(r.mediciones)?r.mediciones:[];return '<section><h3>Autonomy readings</h3><div style="overflow-x:auto"><table style="width:100%;text-align:left"><thead><tr><th>Elapsed</th><th>Voltage (V)</th><th>Note</th><th></th></tr></thead><tbody>'+ms.map((m,i)=>{const h=(new Date(m.fecha)-new Date(r.inicio))/3600000;return '<tr><td>'+(Number.isFinite(h)?'+'+h.toFixed(2)+' h':'—')+'</td><td>'+escapeHTML(m.tension)+'</td><td>'+escapeHTML(m.nota||'')+'</td><td><button data-reading="'+escapeHTML(r.id)+'" data-index="'+i+'">Edit</button></td></tr>'}).join('')+'</tbody></table></div><button class="primary" data-reading="'+escapeHTML(r.id)+'">+ Add reading</button></section>'}
async function changeReading(id,index){const r=records.find(x=>x.id===id&&x.clase==='autonomy');if(!r)return;const ms=Array.isArray(r.mediciones)?r.mediciones:[];const old=index===undefined?null:ms[Number(index)];const fecha=old?.fecha||new Date().toISOString();if(!Number.isFinite(+new Date(r.inicio))||new Date(fecha)<new Date(r.inicio))return alert('Reading cannot be earlier than start');const voltage=prompt('Voltage (V)',old?.tension??'');if(voltage===null)return;const v=voltage.trim().replace(',','.');if(!v||!Number.isFinite(Number(v))||Number(v)<0)return alert('Invalid voltage');const nota=prompt('Note (optional)',old?.nota??'');if(nota===null)return;const m={id:old?.id||crypto.randomUUID(),fecha,tension:v,nota};const previous=r.mediciones;r.mediciones=old?ms.map((x,i)=>i===Number(index)?m:x):[...ms,m];try{await save();for(const b of document.querySelectorAll('[data-reading]'))if(b.dataset.reading===id){b.closest('details').open=true;break}}catch(e){r.mediciones=previous;alert('Could not save reading')}}
function phaseHTML(r){
const kind=r.clase==='autonomy'?'autonomy':'charge';
let minutes=r.fin?(new Date(r.fin)-new Date(r.inicio))/60000:null;let q=kind==='charge'&&minutes!==null&&minutes>=0&&r.corriente!==''?(minutes*Number(r.corriente)/60).toFixed(1):null;let battery=[r.tipo,r.formato,r.capacidad?r.capacidad+' mAh':''].filter(Boolean).join(' · ');let detail=kind==='autonomy'?(r.dispositivo||'Device not specified'):([r.fuenteAlimentacion,r.dispositivo].filter(Boolean).join(' · ')||battery);let duration=minutes!==null&&minutes>=0?Math.floor(minutes/60)+' h '+Math.round(minutes%60)+' min'+(kind==='autonomy'?' / '+(minutes/1440).toFixed(2)+' days':''):'';return '<details><summary><span class="card-heading"><strong>'+(kind==='charge'?'1 · Carga':'2 · Autonomía')+' #'+escapeHTML(r.numero)+'</strong><span class="expand-hint">Detalles ▾</span></span><span class="card-detail">'+escapeHTML(detail)+'</span>'+([r.foto,r.foto2,r.foto3].filter(Boolean).map((p,i)=>'<img class="experiment-photo" src="'+escapeHTML(p)+'" alt="Experiment photograph '+(i+1)+'" loading="lazy">').join(''))+'<span class="card-meta"><span class="status '+(r.fin?'done':'progress')+'">'+(r.fin?'Completada':'En curso')+'</span><span>'+escapeHTML(fechaES(r.inicio))+'</span></span>'+(duration?'<span class="card-duration">Duración · '+duration+'</span>':'')+'</summary><div class="card-expanded"><p>Initial voltage: '+escapeHTML(r.vinicial||'—')+' V'+(kind==='charge'?' · Charging voltage: '+escapeHTML(r.vcarga||'—')+' V · '+escapeHTML(r.corriente||'—')+' mA':'')+'</p>'+(kind==='autonomy'&&r.corrienteFuncionamiento!==''&&r.corrienteFuncionamiento!=null?'<p>Operating current: '+escapeHTML(r.corrienteFuncionamiento)+' mA</p>':'')+(kind==='autonomy'&&Number(r.corrienteFuncionamiento)>0&&Number(r.capacidad)>0?'<p>Theoretical autonomy: '+(Number(r.capacidad)/Number(r.corrienteFuncionamiento)).toFixed(1)+' h</p>':'')+(q!==null?'<p>Estimated charge: '+q+' mAh</p>':'')+(r.vfinal?'<p>Final voltage: '+escapeHTML(r.vfinal)+' V</p>':'')+(r.observaciones?'<p>'+escapeHTML(r.observaciones)+'</p>':'')+(r.fuenteAlimentacion?'<p>Power supply: '+escapeHTML(r.fuenteAlimentacion)+'</p>':'')+(kind==='autonomy'?readingsHTML(r):'')+'<div class="card-actions"><button data-edit="'+escapeHTML(r.id)+'">Editar / finalizar</button><button data-del="'+escapeHTML(r.id)+'">Eliminar</button></div></div></details>'+(!r.fin?'<button class="primary" data-finish="'+escapeHTML(r.id)+'">'+(kind==='charge'?'Finalizar carga':'Finalizar autonomía')+'</button>':'')
}
document.getElementById('cards').onclick=e=>{let b=e.target.closest('button');if(!b)return;
if(b.dataset.start)return startPhase(b);
if(b.dataset.newlamp)return addLamp(b);
if(b.dataset.finish){edit(b.dataset.finish);byId('fin').value=now();byId('vfinal').focus();return}
if(b.dataset.reading){changeReading(b.dataset.reading,b.dataset.index);return}if(b.dataset.edit)edit(b.dataset.edit);if(b.dataset.del)del(b.dataset.del)};function exportCSV(){
  // One row per measurement; repeat experiment metadata, but keep the large photo only once.
  const cols=['id','numero','clase','sourceCharge',...fields,'foto','foto2','foto3','medicion_id','medicion_fecha','medicion_horas','medicion_tension','medicion_nota'];
  const safe=v=>{
    let s=String(v??'');
    // Avoid spreadsheet formula execution when users open exported notes in Excel/Calc.
    if(/^[\t\r\n ]*[=+@]/.test(s)||/^[\t\r\n ]*-(?!=?\d)/.test(s))s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  };
  const rows=[cols.map(safe).join(',')];
  for(const raw of records){
    const r=displayRecord(raw);
    const readings=Array.isArray(r.mediciones)&&r.mediciones.length?r.mediciones:[null];
    readings.forEach((m,i)=>{
      const date=m?.fecha||'';
      const start=new Date(r.inicio),at=new Date(date);
      const hours=m&&Number.isFinite(+start)&&Number.isFinite(+at)?((at-start)/3600000).toFixed(2):'';
      const values=cols.map(k=>{
        if(['foto','foto2','foto3'].includes(k))return i===0?(r[k]||''):'';
        if(k==='medicion_id')return m?.id||'';
        if(k==='medicion_fecha')return date;
        if(k==='medicion_horas')return hours;
        if(k==='medicion_tension')return m?.tension??'';if(k==='medicion_nota')return m?.nota??'';
        return r[k]??'';
      });
      rows.push(values.map(safe).join(','));
    });
  }
  const blob=new Blob(['\uFEFF'+rows.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='experimentos_completos_'+new Date().toISOString().slice(0,10)+'.csv';
  link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportXML(){let doc=document.implementation.createDocument('','experimentosPilas',null);for(const raw of records){const r=displayRecord(raw);let node=doc.createElement('experimento');for(let k of ['id','numero','clase','sourceCharge','shared',...fields,'foto','foto2','foto3']){let n=doc.createElement(k);n.textContent=r[k]??'';node.appendChild(n)}if(Array.isArray(r.mediciones)){let list=doc.createElement('mediciones');for(const m of r.mediciones){let item=doc.createElement('medicion');for(const k of ['id','fecha','tension','nota']){let n=doc.createElement(k);n.textContent=m[k]??'';item.appendChild(n)}list.appendChild(item)}node.appendChild(list)}doc.documentElement.appendChild(node)}let blob=new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(doc)],{type:'application/xml'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='experimentos_'+new Date().toISOString().slice(0,10)+'.xml';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}async function importXML(e){let file=e.target.files[0];e.target.value='';if(!file)return;const previous=structuredClone(records);try{let d=new DOMParser().parseFromString(await file.text(),'application/xml');if(d.querySelector('parsererror')||d.documentElement.nodeName!=='experimentosPilas')throw Error('Invalid XML format');let imported=[...d.documentElement.children].map(n=>{if(n.nodeName!=='experimento')throw Error('Invalid element');let r={};for(let c of n.children){if(c.nodeName==='mediciones'){r.mediciones=[...c.children].filter(x=>x.nodeName==='medicion').map(x=>Object.fromEntries([...x.children].filter(y=>['id','fecha','tension','nota'].includes(y.nodeName)).map(y=>[y.nodeName,y.textContent])))}else r[c.nodeName]=c.textContent;}if(!r.id||!r.numero)throw Error('Missing identifier');for(let f of fields)r[f]??='';r.sourceCharge??='';r.foto??='';if([r.foto,r.foto2,r.foto3].some(p=>p&&!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(p)))throw Error('Invalid photo');return r});let mode=prompt('Type MERGE or REPLACE. Export an XML backup before replacing your records.','MERGE');if(mode===null)return;mode=mode.trim().toUpperCase();if(mode==='REPLACE'){if(!confirm('Replace all records?'))return;records=imported}else if(mode==='MERGE'){let ids=new Set(records.map(r=>r.id));for(let r of imported){if(ids.has(r.id))continue;if(records.some(x=>String(x.numero)===String(r.numero)))r.numero=Math.max(0,...records.map(x=>+x.numero||0))+1;records.push(r);ids.add(r.id)}}else return alert('Invalid option');for(const r of records)if(r.shared==='1'&&parentOf(r))storePhase(r);await save();alert('Import completed')}catch(err){records=previous;alert('Import error: '+err.message)}}initializeStorage();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});

(() => {
  const panel = document.getElementById('comparison');
  const battery = document.getElementById('battery-filter');
  const lamp = document.getElementById('lamp-filter');
  const clean = value => String(value ?? '').trim().replace(/\s+/g,' ');
  const batteryName = value => clean(value).replace(/^(T-\d+) taladro viejo$/i,'$1').replace(/^t[ -]?(\d+)$/i,'T-$1');
  const key = value => value.toLocaleLowerCase('es') || '?';
  const minutes = r => {
    if (!r?.inicio || !r.fin) return null;
    const time = Math.round((new Date(r.fin)-new Date(r.inicio))/60000);
    return time >= 0 ? time : null;
  };
  const timeLabel = n => Math.floor(n/60)+' h '+String(n%60).padStart(2,'0')+' min';
  const orderButton = document.getElementById('cycle-order');
  let newestFirst = false;
  orderButton.onclick = () => {
    newestFirst = !newestFirst;
    draw();
  };
  let rows = [];
  function options(select, names) {
    const labels = new Map(names.map(name => [key(name), name || 'Sin identificar']));
    select.replaceChildren(new Option('Todas',''));
    for (const [value,name] of [...labels].sort((a,b)=>a[1].localeCompare(b[1],'es',{numeric:true}))) {
      select.add(new Option(name,value));
    }
  }
  const byBattery = () => rows.filter(row => !battery.value || key(row.name)===battery.value);
  function updateLamps() {
    options(lamp,byBattery().map(row=>row.model));
    draw();
  }
  function draw() {
    const selected = byBattery().filter(row=>!lamp.value || key(row.model)===lamp.value);
    if (newestFirst) selected.reverse();
    orderButton.textContent = newestFirst ? 'Fecha ↓ · Más recientes primero' : 'Fecha ↑ · Más antiguos primero';
    orderButton.disabled = selected.length < 2;
    const scale = selected.reduce((max,r)=>Math.max(max,(r.c||0)+(r.d||0)),1);
    document.getElementById('chart-summary').textContent = selected.length
      ? selected.length+' ciclos completos · Escala hasta '+timeLabel(scale)
      : 'Sin ciclos completos de carga y autonomía vinculadas.';
    document.getElementById('cycles').innerHTML = selected.map(({a,b,name,model,c,d})=>{
      const ratio = (100*d/c).toLocaleString('es-ES',{maximumFractionDigits:1})+' %';
      const source = clean(a.fuenteAlimentacion) || clean(b?.fuenteAlimentacion) || clean(b?.dispositivo) || (/^fuente\b/i.test(clean(b?.observaciones)) ? 'Fuente (según notas)' : 'Sin indicar');
      const settings = [b?.vcarga && b.vcarga+' V',b?.corriente && b.corriente+' mA',a.corrienteFuncionamiento && 'Consumo: '+a.corrienteFuncionamiento+' mA'].filter(Boolean).join(' · ');
      const charge = timeLabel(c);
      const discharge = timeLabel(d);
      return '<article class="cycle"><div><b>'+escapeHTML(name||'Sin batería identificada')+' · '+escapeHTML(model||'Sin lámpara identificada')+'</b><strong>'+ratio+'</strong></div>'+
        '<small>'+escapeHTML(fechaES(a.inicio))+' · '+(b?'#'+escapeHTML(b.numero)+' → ':'')+'#'+escapeHTML(a.numero)+' · Fuente: '+escapeHTML(source)+'</small>'+
        (settings?'<small>'+escapeHTML(settings)+'</small>':'')+
        '<div class="track" aria-hidden="true"><span class="charging" style="width:'+100*c/scale+'%"></span><span class="running" style="width:'+100*d/scale+'%"></span></div>'+
        '<div class="times"><span class="charge-time">■ Carga · '+charge+'</span><span class="runtime">■ Descarga · '+discharge+'</span>'+
        (a.observaciones || b.observaciones ?
          '<button type="button" class="notes-toggle" aria-expanded="false">Notas</button><div class="cycle-notes" hidden>'+
          (b.observaciones?'<p><b>Carga</b> · '+escapeHTML(b.observaciones)+'</p>':'')+
          (a.observaciones?'<p><b>Descarga</b> · '+escapeHTML(a.observaciones)+'</p>':'')+'</div>':'')+
        '</div></article>';
    }).join('');
    panel.scrollTop=0;
  }
  document.getElementById('cycles').onclick = event => {
    const button = event.target.closest('.notes-toggle');
    if (!button) return;
    const notes = button.nextElementSibling;
    notes.hidden = !notes.hidden;
    button.setAttribute('aria-expanded',String(!notes.hidden));
  };
  battery.onchange=updateLamps;
  lamp.onchange=draw;
  document.getElementById('visualize').onclick=()=>{
    newestFirst = false;
    const lamps=lampCatalog();
    const charges=new Map(records.filter(r=>isCharge(r) && r.id).map(r=>[r.id,r]));
    rows=records.filter(r=>r.clase==='autonomy').map(a=>{
      const b=a.sourceCharge ? charges.get(a.sourceCharge) : undefined;
      return {a,b,name:batteryName(clean(a.notasBateria)||b?.notasBateria),model:lamps.get(lampId(a.dispositivo)) || '',c:minutes(b),d:minutes(a)};
    }).filter(row=>row.c>0 && row.d>0 && !reviewReason(row.b,childrenOf(row.b.id))).sort((x,y)=>new Date(x.a.inicio) - new Date(y.a.inicio));
    options(battery,rows.map(r=>r.name));
    if (rows.some(r=>r.name==='T-3')) battery.value='t-3';
    updateLamps();
    panel.showModal();
  };
  panel.querySelector('button').onclick=()=>panel.close();
})();

