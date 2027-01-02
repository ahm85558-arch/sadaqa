// يحفظ الموقع ليعمل بدون إنترنت، ويجلب النسخة الأحدث إذا توفر الاتصال
const C='shaya-hessa-v1',FILES=['./','index.html','style.css','config.js','verses.js','adhkar.js','hisn.js','adhan.js','app.js','quran.json','links.json','manifest.webmanifest','icon-192.png','fonts/quran.woff2','fonts/amiri.woff2','fonts/amiri-bold.woff2','fonts/ruqaa.woff2','fonts/alexandria.woff2','fonts/alexandria-latin.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 const big=/quran\.json$|\.woff2$|\/tafsir\/\d+\.json$/.test(u.pathname);
 const net=()=>fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r});
 e.respondWith(big?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
