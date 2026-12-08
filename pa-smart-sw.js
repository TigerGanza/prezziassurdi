/* PA_PWA_STABILITY_V1 */
/* Network only: never serve stale offers or prices. */

function offlineResponse() {
  return new Response(
    '<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prezzi Assurdi offline</title><h1>Connessione temporaneamente non disponibile</h1><p>Riconnettiti per consultare i prezzi aggiornati.</p><a href="">Riprova</a></html>',
    {
      status: 503,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    }
  );
}

async function navigate(req) {
  let lastResponse = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(req);

      if (
        ![502, 503, 504].includes(response.status) ||
        attempt === 1 ||
        response.headers.has('Retry-After')
      ) {
        return response;
      }

      lastResponse = response;

    } catch (error) {
      if (req.signal && req.signal.aborted) throw error;

      if (attempt === 1) {
        return lastResponse || offlineResponse();
      }
    }

    await new Promise(resolve => setTimeout(resolve, 500));
  }

  return lastResponse || offlineResponse();
}

self.addEventListener('fetch', event => {
  const req = event.request;

  if (
    req.mode !== 'navigate' ||
    req.method !== 'GET' ||
    new URL(req.url).origin !== self.location.origin
  ) return;

  event.respondWith(navigate(req));
});
