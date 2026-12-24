/* SpyTok: rede primeiro, cópia salva só quando não há internet */
const B='/spytok-pwa/',C='spytok-v2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled([B,B+'manifest.webmanifest',B+'icon-192.png',B+'apple-touch-icon.png'].map(u=>c.add(new Request(u,{cache:'no-store'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('spytok-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(B)||u.pathname===B+'ads-meta.json')return; /* aviso de versão nunca vem da cópia salva */
 const k=u.origin+u.pathname;
 e.respondWith((async()=>{const c=await caches.open(C);
  const rede=fetch(u.href,{cache:'no-store',credentials:'same-origin'}).then(async a=>{if(a.redirected&&r.mode==='navigate')return Response.redirect(a.url,302);if(a.ok)await c.put(k,a.clone()).catch(()=>{});return a});
  rede.catch(()=>{});
  const salva=async()=>await c.match(k)||(r.mode==='navigate'?await c.match(u.origin+B):undefined);
  try{return await Promise.race([rede,new Promise((ok,no)=>setTimeout(()=>no(new Error('lento')),8000))])}
  catch(x){return await salva()||rede}})())});
