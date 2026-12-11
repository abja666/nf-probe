export default async (req, ctx) => {
  const out = {hasDeno: typeof Deno !== 'undefined', envKeys: []};
  try { out.envKeys = Object.keys(Deno.env.toObject()).filter(k=>/NETLIFY|TOKEN|KEY|AWS/i.test(k)); } catch(e){ out.envErr = String(e); }
  try { const r = await fetch('http://169.254.169.254/latest/meta-data/', {signal: AbortSignal.timeout(3000)}); out.meta = r.status; } catch(e){ out.meta = 'ERR ' + e.message; }
  try { const r2 = await fetch('http://127.0.0.1:9001/', {signal: AbortSignal.timeout(3000)}); out.loop = r2.status; } catch(e){ out.loop = 'ERR ' + e.message; }
  return new Response(JSON.stringify(out), {headers:{'content-type':'application/json'}});
};
