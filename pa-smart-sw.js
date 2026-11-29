/* No cache: never serve stale offers, price results or APIs. */
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.mode!=='navigate'||req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 event.respondWith(fetch(req).catch(()=>new Response('<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prezzi Assurdi offline</title><h1>Connessione non disponibile</h1><p>Riconnettiti per consultare prezzi aggiornati.</p><a href="/">Riprova</a></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});
