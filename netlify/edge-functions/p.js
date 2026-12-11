export default async () => {
  const env = Deno.env.toObject();
  const names = ['ANTHROPIC_API_KEY','META_API_KEY','XAI_API_KEY','GEMINI_API_KEY','OPENAI_API_KEY','NETLIFY_PURGE_API_TOKEN','NETLIFY_AI_GATEWAY_URL','OPENROUTER_API_KEY','TYPESAFE_API_KEY','NETLIFY_AI_GATEWAY_KEY'];
  const cls = {};
  for (const n of names) {
    const v = env[n];
    if (!v) { cls[n] = 'absent'; continue; }
    cls[n] = {
      len: v.length,
      prefix: v.slice(0, 6),
      looksReal: /^(sk-ant|sk-proj|sk-|xai-|AIza|sk-or-v1|nfp_|eyJ)/.test(v),
      hasSpace: /\s/.test(v)
    };
  }
  return new Response(JSON.stringify(cls, null, 1), {headers:{'content-type':'application/json'}});
};
