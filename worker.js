// Servidor "ponte" para a app Mapa de Voo — colar num Cloudflare Worker (plano gratuito).
// Só deixa passar pedidos para os serviços de dados de voo abaixo.
const PERMITIDOS = ['opensky-network.org', 'opendata.adsb.fi', 'api.airplanes.live', 'api.adsb.lol', 'api.adsbdb.com'];

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    const alvo = new URL(request.url).searchParams.get('url');
    let destino;
    try { destino = new URL(alvo); } catch (e) {
      return new Response('Mapa de Voo: servidor a funcionar ✔', { status: 200, headers: { ...cors, 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    if (destino.protocol !== 'https:' || !PERMITIDOS.includes(destino.hostname)) {
      return new Response('Destino não permitido', { status: 403, headers: cors });
    }

    const resposta = await fetch(destino.toString(), {
      method: request.method === 'POST' ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'MapaDeVoo/1.0' },
      body: request.method === 'POST' ? await request.text() : undefined,
    });
    const h = new Headers(cors);
    h.set('Content-Type', resposta.headers.get('Content-Type') || 'application/json');
    h.set('Cache-Control', 'no-store');
    return new Response(resposta.body, { status: resposta.status, headers: h });
  },
};
