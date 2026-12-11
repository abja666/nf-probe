const dec = (t) => { try { const p = t.split('.')[1]; return JSON.parse(atob(p.replace(/-/g,'+').replace(/_/g,'/'))); } catch(e){ return 'ERR '+e.message; } };
export default async () => {
  const env = Deno.env.toObject();
  const out = {
    purge: dec(env.NETLIFY_PURGE_API_TOKEN || ''),
    gw: dec(env.NETLIFY_AI_GATEWAY_KEY || ''),
    gwUrl: env.NETLIFY_AI_GATEWAY_URL,
    anthropic: dec(env.ANTHROPIC_API_KEY || ''),
  };
  return new Response(JSON.stringify(out, null, 1), {headers:{'content-type':'application/json'}});
};
