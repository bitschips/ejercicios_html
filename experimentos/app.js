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
  }finally{setTab('charge');document.body.inert=false;}
}
function escapeHTML(x){return String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function now(){let d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}function setTab(tab){activeTab=tab==='autonomy'?'autonomy':'charge';document.getElementById('tab-charge').classList.toggle('selected',activeTab==='charge');document.getElementById('tab-autonomy').classList.toggle('selected',activeTab==='autonomy');render()}function updateFormType(){document.getElementById('form-title').textContent=activeTab==='autonomy'?'Autonomy experiment':'Charging experiment';document.querySelectorAll('.charge-only').forEach(e=>e.classList.toggle('hidden-field',activeTab==='autonomy'));document.querySelectorAll('.autonomy-only').forEach(e=>e.classList.toggle('hidden-field',activeTab!=='autonomy'))}function populateChargeSources(value=''){const s=document.getElementById('sourceCharge');s.innerHTML='<option value="">None — Enter details manually</option>'+records.filter(r=>r.clase!=='autonomy'&&r.fin).sort((a,b)=>String(b.fin).localeCompare(String(a.fin))).map(r=>'<option value="'+escapeHTML(r.id)+'">#'+escapeHTML(r.numero)+' · '+escapeHTML(r.notasBateria||r.tipo||'Battery')+' · '+escapeHTML(fechaES(r.fin))+' · '+escapeHTML(r.vfinal||'—')+' V</option>').join('');s.value=value||''}function linkedPower(id) {
  return id ? records.find(r=>r.id===id && r.clase!=='autonomy')?.fuenteAlimentacion || '' : '';
}
function applyChargeSource(){
  selectedCharge=document.getElementById('sourceCharge').value;
  const r=records.find(x=>x.id===selectedCharge && x.clase!=='autonomy');
  populatePower(r?.fuenteAlimentacion || '');
  if(!r)return;
  for(const f of ['tipo','formato','capacidad','notasBateria'])document.getElementById(f).value=r[f]??'';
  document.getElementById('vinicial').value=r.vfinal??'';
}
function edit(id){editing=id||null;let r=records.find(x=>x.id===id)||{};if(id)activeTab=r.clase==='autonomy'?'autonomy':'charge';updateFormType();selectedCharge=r.sourceCharge||'';populateChargeSources(selectedCharge);for(let f of fields)document.getElementById(f).value=r[f]??(f==='inicio'?now():'');
  populatePower(r.fuenteAlimentacion?.trim() ? r.fuenteAlimentacion : linkedPower(selectedCharge));
  populateLamps(r.dispositivo);pendingPhoto=[r.foto,r.foto2,r.foto3].filter(Boolean);showPhotos();document.getElementById('photo-file').value='';document.getElementById('photo-camera').value='';document.getElementById('overlay').classList.add('show')}function closeForm(){document.getElementById('overlay').classList.remove('show')}document.getElementById('form').onsubmit=async e=>{e.preventDefault();const button=e.submitter||document.querySelector('#form [type=submit]');if(button.disabled)return;const previous=structuredClone(records);button.disabled=true;try{let data={};for(let f of fields)data[f]=document.getElementById(f).value;if(data.fin&&data.fin<data.inicio)return alert('End cannot be earlier than start');let r=records.find(x=>x.id===editing);if(!r){r={id:crypto.randomUUID(),numero:Math.max(0,...records.map(x=>+x.numero||0))+1};if(activeTab==='autonomy'&&data.vinicial.trim()!==''&&Number.isFinite(Number(data.vinicial))&&Number(data.vinicial)>=0&&Number.isFinite(+new Date(data.inicio))){r.mediciones=[{id:crypto.randomUUID(),fecha:new Date(data.inicio).toISOString(),tension:data.vinicial,nota:'Voltaje inicial: '+data.vinicial.replace('.',',')+' V'}]}records.push(r)}Object.assign(r,data,{clase:activeTab,sourceCharge:activeTab==='autonomy'?selectedCharge:'',foto:pendingPhoto[0]||'',foto2:pendingPhoto[1]||'',foto3:pendingPhoto[2]||'',fuenteAlimentacion:data.fuenteAlimentacion});await save();closeForm()}catch(err){records=previous;alert('Could not save experiment. Your previous experiments are unchanged. Export XML for a backup. '+err.message)}finally{button.disabled=false}};function powerOptions(){let saved=[];try{saved=JSON.parse(localStorage.getItem(KEY+'-power')||'[]')}catch{}return [...new Set(['Motorola','Amazon Mini','Solar / solar panel',...saved,...records.map(r=>r.fuenteAlimentacion)].filter(Boolean))].sort()}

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
function addLamp() {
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
  populateLamps(existing || name);
  document.getElementById('dispositivo').focus();
}

function populatePower(value=''){const el=document.getElementById('fuenteAlimentacion');el.replaceChildren(new Option('Not specified',''),...powerOptions().map(v=>new Option(v,v)));el.value=value}
function addPower(){const v=prompt('New power supply label');if(!v||!v.trim())return;try{localStorage.setItem(KEY+'-power',JSON.stringify([...new Set([...powerOptions(),v.trim()])]));populatePower(v.trim())}catch{alert('Could not save label')}}
function showPhotos(){const p=document.getElementById('photo-preview');p.replaceChildren();p.hidden=!pendingPhoto.length;pendingPhoto.forEach((src,i)=>{const wrap=document.createElement('div'),img=document.createElement('img'),btn=document.createElement('button');img.src=src;img.alt='Photo '+(i+1);img.style.cssText='width:100%;max-height:160px;object-fit:contain';btn.type='button';btn.textContent='Remove '+(i+1);btn.onclick=()=>{pendingPhoto.splice(i,1);showPhotos()};wrap.append(img,btn);p.append(wrap)});for(const id of ['photo-file','photo-camera'])document.getElementById(id).disabled=pendingPhoto.length>=3}
async function choosePhoto(e){const files=[...e.target.files];e.target.value='';if(!files.length)return;for(const id of ['photo-file','photo-camera'])document.getElementById(id).disabled=true;try{for(const file of files.slice(0,3-pendingPhoto.length)){let bmp=await createImageBitmap(file);let scale=Math.min(1,800/Math.max(bmp.width,bmp.height));let canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bmp.width*scale));canvas.height=Math.max(1,Math.round(bmp.height*scale));canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close();pendingPhoto.push(canvas.toDataURL('image/jpeg',.55))}}catch(err){alert('Could not process photo: '+err.message)}finally{showPhotos()}}
function removePhoto(){pendingPhoto=[];document.getElementById('photo-file').value='';showPhotos()}
async function del(id){if(confirm('Delete this experiment?')){const previous=records;records=records.filter(x=>x.id!==id);try{await save()}catch(err){records=previous;alert('Could not delete experiment: '+err.message)}}}function fechaES(valor){if(!valor)return '';const m=String(valor).match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);return m?`${m[3]}/${m[2]}/${m[1].slice(-2)}`:valor}function readingsHTML(r){const ms=Array.isArray(r.mediciones)?r.mediciones:[];return '<section><h3>Autonomy readings</h3><div style="overflow-x:auto"><table style="width:100%;text-align:left"><thead><tr><th>Elapsed</th><th>Voltage (V)</th><th>Note</th><th></th></tr></thead><tbody>'+ms.map((m,i)=>{const h=(new Date(m.fecha)-new Date(r.inicio))/3600000;return '<tr><td>'+(Number.isFinite(h)?'+'+h.toFixed(2)+' h':'—')+'</td><td>'+escapeHTML(m.tension)+'</td><td>'+escapeHTML(m.nota||'')+'</td><td><button data-reading="'+escapeHTML(r.id)+'" data-index="'+i+'">Edit</button></td></tr>'}).join('')+'</tbody></table></div><button class="primary" data-reading="'+escapeHTML(r.id)+'">+ Add reading</button></section>'}
async function changeReading(id,index){const r=records.find(x=>x.id===id&&x.clase==='autonomy');if(!r)return;const ms=Array.isArray(r.mediciones)?r.mediciones:[];const old=index===undefined?null:ms[Number(index)];const fecha=old?.fecha||new Date().toISOString();if(!Number.isFinite(+new Date(r.inicio))||new Date(fecha)<new Date(r.inicio))return alert('Reading cannot be earlier than start');const voltage=prompt('Voltage (V)',old?.tension??'');if(voltage===null)return;const v=voltage.trim().replace(',','.');if(!v||!Number.isFinite(Number(v))||Number(v)<0)return alert('Invalid voltage');const nota=prompt('Note (optional)',old?.nota??'');if(nota===null)return;const m={id:old?.id||crypto.randomUUID(),fecha,tension:v,nota};const previous=r.mediciones;r.mediciones=old?ms.map((x,i)=>i===Number(index)?m:x):[...ms,m];try{await save();for(const b of document.querySelectorAll('[data-reading]'))if(b.dataset.reading===id){b.closest('details').open=true;break}}catch(e){r.mediciones=previous;alert('Could not save reading')}}
function render(){let visible=records.filter(r=>(r.clase==='autonomy'?'autonomy':'charge')===activeTab);document.getElementById('cards').innerHTML=visible.length?visible.slice().reverse().map(r=>{let minutes=r.fin?(new Date(r.fin)-new Date(r.inicio))/60000:null;let q=activeTab==='charge'&&minutes!==null&&minutes>=0&&r.corriente!==''?(minutes*Number(r.corriente)/60).toFixed(1):null;let battery=[r.tipo,r.formato,r.capacidad?r.capacidad+' mAh':''].filter(Boolean).join(' · ');let detail=activeTab==='autonomy'?(r.dispositivo||'Device not specified')+' @ '+(r.notasBateria||battery):(r.notasBateria||battery);let duration=minutes!==null&&minutes>=0?Math.floor(minutes/60)+' h '+Math.round(minutes%60)+' min'+(activeTab==='autonomy'?' / '+(minutes/1440).toFixed(2)+' days':''):'';return '<article class="card"><details><summary><span class="card-heading"><strong>Experiment '+escapeHTML(r.numero)+'</strong><span class="expand-hint">Details ▾</span></span><span class="card-detail">'+escapeHTML(detail)+'</span>'+([r.foto,r.foto2,r.foto3].filter(Boolean).map((p,i)=>'<img class="experiment-photo" src="'+escapeHTML(p)+'" alt="Experiment photograph '+(i+1)+'" loading="lazy">').join(''))+'<span class="card-meta"><span class="status '+(r.fin?'done':'progress')+'">'+(r.fin?'Completed':'In progress')+'</span><span>'+escapeHTML(fechaES(r.inicio))+'</span></span>'+(duration?'<span class="card-duration">Duration: '+duration+'</span>':'')+'</summary><div class="card-expanded"><p>Initial voltage: '+escapeHTML(r.vinicial||'—')+' V'+(activeTab==='charge'?' · Charging voltage: '+escapeHTML(r.vcarga||'—')+' V · '+escapeHTML(r.corriente||'—')+' mA':'')+'</p>'+(activeTab==='autonomy'&&r.corrienteFuncionamiento!==''&&r.corrienteFuncionamiento!=null?'<p>Operating current: '+escapeHTML(r.corrienteFuncionamiento)+' mA</p>':'')+(activeTab==='autonomy'&&Number(r.corrienteFuncionamiento)>0&&Number(r.capacidad)>0?'<p>Theoretical autonomy: '+(Number(r.capacidad)/Number(r.corrienteFuncionamiento)).toFixed(1)+' h</p>':'')+(q!==null?'<p>Estimated charge: '+q+' mAh</p>':'')+(r.vfinal?'<p>Final voltage: '+escapeHTML(r.vfinal)+' V</p>':'')+(r.observaciones?'<p>'+escapeHTML(r.observaciones)+'</p>':'')+(r.fuenteAlimentacion?'<p>Power supply: '+escapeHTML(r.fuenteAlimentacion)+'</p>':'')+(activeTab==='autonomy'?readingsHTML(r):'')+'<div class="card-actions"><button data-edit="'+escapeHTML(r.id)+'">Edit / finish</button><button data-del="'+escapeHTML(r.id)+'">Delete</button></div></div></details></article>'}).join(''):'<p>Tap + to record your first '+(activeTab==='charge'?'charging':'autonomy')+' experiment.</p>'}document.getElementById('cards').onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.reading){changeReading(b.dataset.reading,b.dataset.index);return}if(b.dataset.edit)edit(b.dataset.edit);if(b.dataset.del)del(b.dataset.del)};function exportCSV(){
  // One row per measurement; repeat experiment metadata, but keep the large photo only once.
  const cols=['id','numero','clase','sourceCharge',...fields,'foto','foto2','foto3','medicion_id','medicion_fecha','medicion_horas','medicion_tension','medicion_nota'];
  const safe=v=>{
    let s=String(v??'');
    // Avoid spreadsheet formula execution when users open exported notes in Excel/Calc.
    if(/^[\t\r\n ]*[=+@]/.test(s)||/^[\t\r\n ]*-(?!=?\d)/.test(s))s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  };
  const rows=[cols.map(safe).join(',')];
  for(const r of records){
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
function exportXML(){let doc=document.implementation.createDocument('','experimentosPilas',null);for(let r of records){let node=doc.createElement('experimento');for(let k of ['id','numero','clase','sourceCharge',...fields,'foto','foto2','foto3']){let n=doc.createElement(k);n.textContent=r[k]??'';node.appendChild(n)}if(Array.isArray(r.mediciones)){let list=doc.createElement('mediciones');for(const m of r.mediciones){let item=doc.createElement('medicion');for(const k of ['id','fecha','tension','nota']){let n=doc.createElement(k);n.textContent=m[k]??'';item.appendChild(n)}list.appendChild(item)}node.appendChild(list)}doc.documentElement.appendChild(node)}let blob=new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n'+new XMLSerializer().serializeToString(doc)],{type:'application/xml'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='experimentos_'+new Date().toISOString().slice(0,10)+'.xml';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}async function importXML(e){let file=e.target.files[0];e.target.value='';if(!file)return;const previous=structuredClone(records);try{let d=new DOMParser().parseFromString(await file.text(),'application/xml');if(d.querySelector('parsererror')||d.documentElement.nodeName!=='experimentosPilas')throw Error('Invalid XML format');let imported=[...d.documentElement.children].map(n=>{if(n.nodeName!=='experimento')throw Error('Invalid element');let r={};for(let c of n.children){if(c.nodeName==='mediciones'){r.mediciones=[...c.children].filter(x=>x.nodeName==='medicion').map(x=>Object.fromEntries([...x.children].filter(y=>['id','fecha','tension','nota'].includes(y.nodeName)).map(y=>[y.nodeName,y.textContent])))}else r[c.nodeName]=c.textContent;}if(!r.id||!r.numero)throw Error('Missing identifier');for(let f of fields)r[f]??='';r.sourceCharge??='';r.foto??='';if([r.foto,r.foto2,r.foto3].some(p=>p&&!/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(p)))throw Error('Invalid photo');return r});let mode=prompt('Type MERGE or REPLACE. Export an XML backup before replacing your records.','MERGE');if(mode===null)return;mode=mode.trim().toUpperCase();if(mode==='REPLACE'){if(!confirm('Replace all records?'))return;records=imported}else if(mode==='MERGE'){let ids=new Set(records.map(r=>r.id));for(let r of imported){if(ids.has(r.id))continue;if(records.some(x=>String(x.numero)===String(r.numero)))r.numero=Math.max(0,...records.map(x=>+x.numero||0))+1;records.push(r);ids.add(r.id)}}else return alert('Invalid option');await save();alert('Import completed')}catch(err){records=previous;alert('Import error: '+err.message)}}initializeStorage();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});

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
      const source = clean(a.fuenteAlimentacion) || clean(b?.fuenteAlimentacion) || (/^fuente\b/i.test(clean(b?.observaciones)) ? 'Fuente (según notas)' : 'Sin indicar');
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
    const charges=new Map(records.filter(r=>r.clase==='charge' && r.id).map(r=>[r.id,r]));
    rows=records.filter(r=>r.clase==='autonomy').map(a=>{
      const b=a.sourceCharge ? charges.get(a.sourceCharge) : undefined;
      return {a,b,name:batteryName(clean(a.notasBateria)||b?.notasBateria),model:lamps.get(lampId(a.dispositivo)) || '',c:minutes(b),d:minutes(a)};
    }).filter(row=>row.c>0 && row.d>0).sort((x,y)=>new Date(x.a.inicio) - new Date(y.a.inicio));
    options(battery,rows.map(r=>r.name));
    if (rows.some(r=>r.name==='T-3')) battery.value='t-3';
    updateLamps();
    panel.showModal();
  };
  panel.querySelector('button').onclick=()=>panel.close();
})();
