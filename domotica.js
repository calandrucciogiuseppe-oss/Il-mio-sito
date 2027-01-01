let devs=JSON.parse(localStorage.getItem('domo_devs_v1'))||[
  {id:'d1',nome:'Luce Soggiorno',stanza:'Soggiorno',tipo:'luce',eid:'light.soggiorno',on:true,val:80,w:24},
  {id:'d2',nome:'Climatizzatore',stanza:'Soggiorno',tipo:'clima',eid:'climate.soggiorno',on:false,val:21,w:950},
  {id:'d3',nome:'Tapparella Salotto',stanza:'Soggiorno',tipo:'tapparella',eid:'cover.salotto',on:true,val:100,w:120},
  {id:'d4',nome:'Luci Cucina',stanza:'Cucina',tipo:'luce',eid:'light.cucina',on:true,val:100,w:18},
  {id:'d5',nome:'Presa Caffè',stanza:'Cucina',tipo:'presa',eid:'switch.caffe',on:false,val:100,w:1100},
  {id:'d6',nome:'Abat-jour Camera',stanza:'Camera',tipo:'luce',eid:'light.camera',on:false,val:50,w:10},
  {id:'d7',nome:'Allarme Casa',stanza:'Esterno',tipo:'sicurezza',eid:'alarm_control_panel.casa',on:true,val:100,w:8}
];
let cfg=JSON.parse(localStorage.getItem('domo_cfg_v1'))||{mode:'simulazione',url:'',tok:''};
let roomFlt='tutte', logs=[];

function saveD(){localStorage.setItem('domo_devs_v1',JSON.stringify(devs));}
function addLog(t){
  const o=new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  logs.unshift({o,t}); if(logs.length>25)logs.pop();
  document.getElementById('logList').innerHTML=logs.map(x=>`<li><span>${x.t}</span><span>${x.o}</span></li>`).join('');
}
function toggleApi(){
  const p=document.getElementById('apiPanel'); p.classList.toggle('open');
  if(p.classList.contains('open')){document.getElementById('aMode').value=cfg.mode;document.getElementById('aUrl').value=cfg.url;document.getElementById('aTok').value=cfg.tok;}
}
function saveApi(){
  cfg={mode:document.getElementById('aMode').value,url:document.getElementById('aUrl').value.trim().replace(/\/$/,''),tok:document.getElementById('aTok').value.trim()};
  localStorage.setItem('domo_cfg_v1',JSON.stringify(cfg));
  updBanner(); addLog('Bridge salvato: '+cfg.mode.toUpperCase());
  document.getElementById('apiPanel').classList.remove('open');
}
function updBanner(st=null){
  const d=document.getElementById('apiDot'), tx=document.getElementById('apiTxt');
  d.className='dot-status'+(cfg.mode!=='simulazione'?(st==='err'?' err':' live'):'');
  tx.textContent=cfg.mode==='simulazione'?'Modalità: Simulazione Locale':'Bridge Attivo: '+cfg.mode.toUpperCase()+(cfg.url?' ('+cfg.url+')':'');
}
async function sendCmd(d){
  if(cfg.mode==='simulazione')return;
  try{
    if(cfg.mode==='homeassistant'){
      const dom=d.eid.split('.')[0]||'switch', srv=d.on?'turn_on':'turn_off';
      const r=await fetch(`${cfg.url}/api/services/${dom}/${srv}`,{method:'POST',headers:{'Authorization':'Bearer '+cfg.tok,'Content-Type':'application/json'},body:JSON.stringify({entity_id:d.eid})});
      updBanner(r.ok?'live':'err'); addLog((r.ok?'✅ HA OK: ':'❌ HA HTTP '+r.status+': ')+d.eid);
    }else if(cfg.mode==='shelly'){
      const ip=d.eid.startsWith('http')?d.eid:'http://'+d.eid;
      await fetch(`${ip}/relay/0?turn=${d.on?'on':'off'}`,{mode:'no-cors'});
      updBanner('live'); addLog('✅ Shelly inviato: '+ip);
    }else if(cfg.mode==='webhook'){
      const u=cfg.url.replace('{evento}',encodeURIComponent(d.eid));
      await fetch(u,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)});
      updBanner('live'); addLog('✅ Webhook inviato: '+d.eid);
    }
  }catch(e){updBanner('err');addLog('❌ Errore rete: '+e.message);}
}
function renderD(){
  const vis=roomFlt==='tutte'?devs:devs.filter(d=>d.stanza===roomFlt);
  let att=0, watt=0;
  devs.forEach(d=>{if(d.on){att++;watt+=d.tipo==='luce'?Math.round(d.w*d.val/100):d.w;}});
  document.getElementById('actCnt').textContent=att+' / '+devs.length;
  document.getElementById('totW').textContent=watt+' W';
  document.getElementById('hrCost').textContent=' '+((watt/1000)*0.28).toFixed(2).replace('.',',')+'/h';
  document.getElementById('devGrid').innerHTML=vis.map(d=>{
    let ctrl='';
    if(d.tipo==='luce'||d.tipo==='tapparella') ctrl=`<input type="range" min="0" max="100" value="${d.val}" onchange="setVal('${d.id}',this.value)" style="width:100%"> <small>${d.val}%</small>`;
    else if(d.tipo==='clima') ctrl=`<button onclick="setTmp('${d.id}',-1)">-</button> <strong>${d.val}°C</strong> <button onclick="setTmp('${d.id}',1)">+</button>`;
    return `<article class="dev-card ${d.on?'is-on':''}">
      <div><div class="dev-header"><strong>${d.nome}</strong><input type="checkbox" ${d.on?'checked':''} onchange="togD('${d.id}')" style="width:20px;height:20px;cursor:pointer"></div>
      <small>${d.stanza}</small><br>${d.eid}</span></div>
      <div style="margin-top:8px">${ctrl}<div style="display:flex;justify-content:space-between;margin-top:8px;font-size:.8rem"><span>⚡ ${d.on?d.w:0} W</span><button onclick="delD('${d.id}')" style="color:#ef4444;background:none;border:none;cursor:pointer">Rimuovi</button></div></div>
    </article>`;
  }).join('');
}
function togD(id){const d=devs.find(x=>x.id===id);if(!d)return;d.on=!d.on;saveD();renderD();addLog(`${d.nome}: ${d.on?'ON':'OFF'}`);sendCmd(d);}
function setVal(id,v){const d=devs.find(x=>x.id===id);if(!d)return;d.val=+v;d.on=d.val>0;saveD();renderD();addLog(`${d.nome}: ${d.val}%`);sendCmd(d);}
function setTmp(id,dt){const d=devs.find(x=>x.id===id);if(!d)return;d.val=Math.min(30,Math.max(16,d.val+dt));d.on=true;saveD();renderD();addLog(`${d.nome}: ${d.val}°C`);sendCmd(d);}
function setScene(s){
  devs.forEach(d=>{
    if(s==='buongiorno'){if(d.tipo==='tapparella'){d.on=true;d.val=100}if(d.tipo==='sicurezza')d.on=false;}
    if(s==='sera'){if(d.tipo==='tapparella'){d.on=false;d.val=0}if(d.tipo==='luce'&&d.stanza==='Soggiorno'){d.on=true;d.val=50}}
    if(s==='esco'){d.on=(d.tipo==='sicurezza');if(d.tipo==='tapparella')d.val=0;}
    if(s==='off'){if(d.tipo!=='sicurezza')d.on=false;}
    sendCmd(d);
  });
  saveD();renderD();addLog('Scenario attivato: '+s.toUpperCase());
}
function fltRoom(r,btn){roomFlt=r;document.querySelectorAll('.room-tab').forEach(b=>b.classList.remove('active'));btn.classList.add('active');renderD();}
function addDev(e){
  e.preventDefault();
  devs.push({id:'d'+Date.now(),nome:document.getElementById('nName').value,stanza:document.getElementById('nRoom').value,tipo:document.getElementById('nType').value,eid:document.getElementById('nEid').value,on:false,val:100,w:+document.getElementById('nWatt').value||15});
  saveD();renderD();e.target.reset();document.getElementById('addPanel').classList.remove('open');
}
function delD(id){if(confirm('Rimuovere dispositivo?')){devs=devs.filter(x=>x.id!==id);saveD();renderD();}}
updBanner();renderD();addLog('Pannello domotico avviato.');
