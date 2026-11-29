(()=>{'use strict';
let installEvent=null,installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const key='pa_smart_search_dismiss_v12', installKey='pa_smart_app_installed_v12';
function stored(k){try{return localStorage.getItem(k)==='1';}catch(_){return false;}}
function save(k){try{localStorage.setItem(k,'1');}catch(_){}}
let closedThisPage=false, status=installed?'yes':'pending', history=stored(installKey), installGraceUntil=0, generation=0;
const inInstallGrace=()=>Date.now()<installGraceUntil;
if(installed){history=true;save(installKey);}
function renderState(){
 const panel=document.getElementById('pa-smart-panel'), reopen=document.getElementById('pa-smart-reopen'), button=document.getElementById('pa-smart-install');
 if(!panel||!reopen||!button)return;
 const suppress=installed||inInstallGrace()||status==='yes';
 button.hidden=suppress;reopen.hidden=suppress||status==='pending';
 panel.hidden=suppress||status==='pending'||closedThisPage||(status==='unknown'&&history)||(!history&&stored(key));
}
function closePanel(){closedThisPage=true;if(!history)save(key);renderState();}
function track(name,params={}){try{if(localStorage.getItem('pa_analytics_consent_v1')==='yes'&&typeof window.gtag==='function')window.gtag('event',name,{...params,page_location:location.origin+location.pathname});}catch(_){} }
function reliableAPI(){
 const ua=navigator.userAgent||'';const m=ua.match(/(?:Chrome|Edg)\/(\d+)/);return typeof navigator.getInstalledRelatedApps==='function'&&!!m&&(/Android/i.test(ua)?Number(m[1])>=84:Number(m[1])>=140);
}
async function refreshStatus(){
 if(installed||inInstallGrace()){status='yes';renderState();return;}
 const token=++generation;
 if(reliableAPI()){
  const timer=setTimeout(()=>{if(token===generation&&!inInstallGrace()&&status==='pending'){status=installEvent?'no':'unknown';renderState();}},1800);
  try{
   const apps=await navigator.getInstalledRelatedApps();
   if(token!==generation||inInstallGrace())return;
   if(!Array.isArray(apps))throw Error('Invalid installed apps result');
   if(apps.some(a=>a.platform==='webapp')){history=true;save(installKey);status='yes';}
   else status='no';
  }catch(_){if(token!==generation||inInstallGrace())return;status=installEvent?'no':'unknown';}finally{clearTimeout(timer);}
 }else status=installEvent?'no':'unknown';
 renderState();
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(inInstallGrace()||installed)return;installEvent=e;refreshStatus();});
window.addEventListener('appinstalled',()=>{installGraceUntil=Date.now()+30000;generation++;status='yes';installEvent=null;history=true;save(installKey);track('pa_app_installed');renderState();});
function boot(){
 const source=new URLSearchParams(location.search).get('utm_source');
 if(source==='opensearch')track('pa_browser_search_open');
 if(source==='pa_app'&&installed)track('pa_app_open');
 if('serviceWorker' in navigator){navigator.serviceWorker.getRegistration('/').then(reg=>{if(!reg)return navigator.serviceWorker.register('/pa-smart-sw.js',{scope:'/'});}).catch(()=>{});}
 const form=document.querySelector('form.amazon-search-form')||document.querySelector('form.pa-v5-header-search');
 if(!form||document.getElementById('pa-smart-panel'))return;
 const panel=document.createElement('section');panel.id='pa-smart-panel';panel.setAttribute('aria-label','Accesso rapido a Prezzi Assurdi');
 panel.hidden=true;panel.innerHTML=`<div class="pa-smart-brand"><img src="/pa-brand-six-icon-192.png" alt="" width="46" height="46"><div><div class="pa-smart-eyebrow">PREZZI ASSURDI</div><div class="pa-smart-title">Prima di comprare, controlla qui.</div></div><button type="button" id="pa-smart-hide" aria-label="Chiudi banner">×</button></div><p class="pa-smart-intro">Confronta i prezzi e tieni Prezzi Assurdi sempre a portata di mano.</p><div class="pa-smart-actions"><button type="button" id="pa-smart-install">Installa l’app gratuita</button><button type="button" id="pa-smart-fav">Aggiungi ai preferiti</button></div><button type="button" id="pa-smart-search">Usalo anche come motore di ricerca</button><div id="pa-smart-help" hidden role="region" aria-label="Istruzioni" aria-live="polite"></div>`;
 document.body.appendChild(panel);
 const reopen=document.createElement('button');reopen.type='button';reopen.id='pa-smart-reopen';reopen.textContent='Aggiungi Prezzi Assurdi al tuo dispositivo';form.insertAdjacentElement('afterend',reopen);
 const el=id=>document.getElementById(id),help=el('pa-smart-help'),install=el('pa-smart-install');
 renderState();
 refreshStatus();
 window.addEventListener('pageshow',e=>{if(e.persisted)refreshStatus();});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshStatus();});
 reopen.onclick=()=>{if(installed||inInstallGrace()||status==='yes')return;closedThisPage=false;panel.hidden=false;help.hidden=true;el('pa-smart-hide').focus();};
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),android=/Android/i.test(ua);
 const show=html=>{help.innerHTML=html;help.hidden=false;};
 el('pa-smart-hide').onclick=()=>{closePanel();help.hidden=true;if(document.activeElement===el('pa-smart-hide')&&!reopen.hidden)reopen.focus();};
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'){closePanel();help.hidden=true;if(!reopen.hidden)reopen.focus();}});
 install.onclick=async()=>{track('pa_app_install_click');if(installEvent){const p=installEvent;installEvent=null;try{await p.prompt();const choice=await p.userChoice;track('pa_app_install_choice',{outcome:choice.outcome});if(choice.outcome==='accepted')show('Richiesta di installazione accettata.');return;}catch(_){}}
 show(ios?'In Safari, tocca Condividi → Aggiungi alla schermata Home, poi conferma.':android?'Apri il menu del browser (⋮), scegli Installa app oppure Aggiungi a schermata Home. Se sei dentro Facebook o Telegram, apri prima il sito nel browser.':'Apri il menu del browser e cerca Installa app o Installa questa pagina come app. In Chrome o Edge può comparire anche un’icona nella barra degli indirizzi.');};
 el('pa-smart-search').onclick=()=>{track('pa_browser_search_help');if(ios||android){show('Sul telefono il supporto ai motori personalizzati dipende dal browser. Per un accesso rapido, usa Installa l’app o aggiungi il sito alla schermata Home.');return;}
 show('<strong>Chrome / Edge (PC)</strong><p>Apri Impostazioni → Motore di ricerca → Gestisci motori di ricerca e ricerca nei siti. Attiva Prezzi Assurdi, se presente, oppure aggiungi un nuovo motore: nome Prezzi Assurdi, scorciatoia pa, URL qui sotto.</p><input id="pa-smart-url" type="text" readonly aria-label="URL del motore di ricerca" value="https://prezziassurdi.com/?q=%s&amp;utm_source=opensearch"><button type="button" id="pa-smart-copy">Copia URL</button><p>Scrivi pa, premi Tab o Spazio (in base al browser), digita il prodotto e premi Invio. Per usarlo come predefinito scegli l’opzione relativa, se disponibile.</p><strong>Firefox</strong><p>Apri Impostazioni → Ricerca e aggiungi Prezzi Assurdi se rilevato dal browser; poi scegli se usarlo come predefinito.</p>');
 el('pa-smart-copy').onclick=async()=>{const field=el('pa-smart-url');field.select();try{await navigator.clipboard.writeText(field.value);el('pa-smart-copy').textContent='Copiato';}catch(_){el('pa-smart-copy').textContent='Premi Ctrl+C o Cmd+C';}};};
 el('pa-smart-fav').onclick=()=>{track('pa_favorite_help');show(ios?'In Safari, tocca Condividi → Aggiungi segnalibro.':android?'Apri il menu del browser e tocca la stella o Aggiungi ai preferiti.':'Premi Ctrl+D (Windows/Linux) o Cmd+D (Mac), poi conferma. Puoi anche impostare il sito come pagina di avvio dalle impostazioni del browser.');};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
