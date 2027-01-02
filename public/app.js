{
const $=s=>document.querySelector(s), view=$('#view');
const ar=x=>String(x).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k,d){try{const v=localStorage.getItem('sj_'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('sj_'+k,JSON.stringify(v))}catch{}}};
let tt;const toast=m=>{const e=$('#toast'),d=$('#sheet');(d.open?d:document.body).append(e);e.textContent=m;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),1900)};
const arrow='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';

/* ---------- الصلاة ---------- */
const CITIES={'الرياض':[24.7136,46.6753],'مكة المكرمة':[21.4225,39.8262],'المدينة المنورة':[24.4709,39.6122],'جدة':[21.5433,39.1728],'الدمام':[26.4207,50.0888],'الأحساء':[25.3833,49.5867],'بريدة':[26.3592,43.9818],'عنيزة':[26.0843,43.9936],'المجمعة':[25.9039,45.3456],'الزلفي':[26.2994,44.8154],'حائل':[27.5114,41.7208],'تبوك':[28.3835,36.5662],'أبها':[18.2164,42.5053],'جازان':[16.8892,42.5511],'نجران':[17.5656,44.2289],'الباحة':[20.0129,41.4677],'الطائف':[21.2703,40.4158],'الجوف':[29.9697,40.2064],'عرعر':[30.9753,41.0381]};
const NAMES={fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء'}, FIVE=['fajr','dhuhr','asr','maghrib','isha'];
function place(){const p=store.get('place',{city:'الرياض'});
 if(p.lat!=null)return{name:'موقعك الحالي',lat:p.lat,lon:p.lon,tz:Intl.DateTimeFormat().resolvedOptions().timeZone};
 const n=CITIES[p.city]?p.city:'الرياض',c=CITIES[n];return{name:n,lat:c[0],lon:c[1],tz:'Asia/Riyadh'}}
function timesFor(pl,at){
 const f=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:pl.tz,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(at).map(x=>[x.type,+x.value]));
 const day=new Date(f.year,f.month-1,f.day,12), pr=adhan.CalculationMethod.UmmAlQura();
 // أم القرى: العشاء بعد المغرب بـ٩٠ دقيقة، وفي رمضان ١٢٠
 const hm=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{timeZone:pl.tz,month:'numeric'}).formatToParts(at).find(x=>x.type=='month').value;
 if(+hm===9)pr.ishaInterval=120;
 return new adhan.PrayerTimes(new adhan.Coordinates(pl.lat,pl.lon),day,pr)}
function state(){const pl=place(),now=new Date(),t=timesFor(pl,now);
 let next=FIVE.find(k=>t[k]>now),at=next&&t[next];
 if(!next){next='fajr';at=timesFor(pl,new Date(+now+864e5)).fajr}
 const phase=now<t.fajr?'night':now<t.sunrise?'fajr':now<t.asr?'day':now<t.maghrib?'asr':now<t.isha?'maghrib':'night';
 return{pl,now,t,next,at,phase}}
const clock=(d,tz)=>new Intl.DateTimeFormat('ar-SA-u-nu-arab',{timeZone:tz,hour:'numeric',minute:'2-digit'}).format(d);
function left(ms){const m=Math.max(0,Math.ceil(ms/6e4)),h=Math.floor(m/60),r=m%60;
 const H=h==1?'ساعة':h==2?'ساعتين':h<=10?ar(h)+' ساعات':ar(h)+' ساعة',M=r==1?'دقيقة':r==2?'دقيقتين':r>=3&&r<=10?ar(r)+' دقائق':ar(r)+' دقيقة';
 return !m?'الآن':'بعد '+(h&&r?H+' و'+M:h?H:M)}
const hijri=(d,tz)=>new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab',{timeZone:tz,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d);
const nowSet=s=>s.now>=s.t.fajr&&s.now<s.t.dhuhr?'morning':s.now>=s.t.asr&&(+s.now-s.t.isha)<36e5?'evening':(s.now>=s.t.isha||s.now<s.t.fajr)?'sleep':'after-prayer';

/* ---------- الرئيسية ---------- */
const merlons=()=>{let d='M0 52V34';for(let x=0;x<1200;x+=60)d+=`H${x+10}V22H${x+17}V12H${x+24}V2H${x+36}V12H${x+43}V22H${x+50}V34H${x+60}`;return`<svg class="merlon" viewBox="0 0 1200 52" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="var(--mud)" d="${d}V52z"/></svg>`};
// نخلة تُرسم بالحساب: جذع وسعف وعذوق
const PALM=(()=>{const f=n=>n.toFixed(1);let frond='',spine='',dates='';
 const arc=(ang,len,drop)=>{const a=ang*Math.PI/180,ex=Math.cos(a)*len,ey=-Math.sin(a)*len+drop,cx=Math.cos(a)*len*.55,cy=-Math.sin(a)*len*.95-drop*.25;
  spine+=`M0 0Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}`;const N=26;
  for(let i=3;i<=N;i++){const t=i/N,u=1-t,x=2*u*t*cx+t*t*ex,y=2*u*t*cy+t*t*ey,dx=2*u*cx+2*t*(ex-cx),dy=2*u*cy+2*t*(ey-cy),m=Math.hypot(dx,dy),tx=dx/m,ty=dy/m,l=Math.sin(Math.PI*Math.min(1,t*.8+.12))*25+3;
   for(const s of[1,-1])frond+=`M${f(x)} ${f(y)}l${f((tx*.75-ty*.66*s)*l)} ${f((ty*.75+tx*.66*s)*l+3)}`}};
 [[8,104,46],[30,112,28],[54,112,10],[80,104,0],[104,106,2],[128,112,12],[151,112,30],[173,104,48],[-8,78,58],[188,78,60]].forEach(a=>arc(...a));
 for(const[x,y]of[[-15,20],[15,22],[1,27]]){spine+=`M0 2Q${f(x*.8)} ${f(y*.2)} ${x} ${y}`;for(const[a,b]of[[0,0],[-6,5],[6,5],[-3,11],[4,12],[0,18]])dates+=`M${x+a-3.1} ${y+b}a3.1 4.3 0 1 0 6.2 0a3.1 4.3 0 1 0-6.2 0`}
 const trunk=h=>`M-5 2C-6 ${h*.4} -9 ${h*.75} -13 ${h}H13C9 ${h*.75} 6 ${h*.4} 5 2z`;
 return{frond,spine,dates,trunk}})();
const palm=(x,y,h,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path class="tr" d="${PALM.trunk(h/k)}"/><path class="fr" d="${PALM.frond}"/><path class="sp" d="${PALM.spine}"/><path class="dt" d="${PALM.dates}"/></g>`;
// نخل يطلع من ورا الجدار
const grove=()=>`<svg class="grove" viewBox="0 -8 400 158" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${palm(112,92,70,.4)}${palm(284,98,62,.38)}${palm(64,70,92,.5)}${palm(332,60,102,.54)}</svg>`;
// السماء: شمس وغيوم نهارًا، وقمر بشكله حسب اليوم الهجري ونجوم ليلًا. رسم ثابت بلا حركة
const WX=(pl)=>{const k=pl.lat.toFixed(1)+','+pl.lon.toFixed(1),w=store.get('wx',null);return w&&w.k==k&&Date.now()-w.t<72e5?w:null};
async function weather(pl){const w=WX(pl);if(w&&Date.now()-w.t<18e5)return false;const la=pl.lat.toFixed(1),lo=pl.lon.toFixed(1),c=new AbortController(),t=setTimeout(()=>c.abort(),6000);
 try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=cloud_cover,weather_code`,{signal:c.signal});if(!r.ok)return false;const d=(await r.json()).current;if(!Number.isFinite(d?.cloud_cover)||!Number.isFinite(d?.weather_code))return false;store.set('wx',{k:la+','+lo,t:Date.now(),c:d.cloud_cover,w:d.weather_code});return true}catch{return false}finally{clearTimeout(t)}}
const STARS=(()=>{let r=7,d='',b='';const n=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<70;i++){const x=(n()*400).toFixed(1),y=(n()*165+4).toFixed(1),z=i%9?n()*.5+.45:1.25;const q=`M${x-z} ${y}a${z} ${z} 0 1 0 ${2*z} 0a${z} ${z} 0 1 0 ${-2*z} 0`;if(i%3)d+=q;else b+=q}return`<path d="${d}" opacity=".6"/><path d="${b}"/>`})();
const cloud=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M-30 0a9 9 0 0 1 1-18a14 14 0 0 1 25-7a11 11 0 0 1 18 6a9.6 9.6 0 0 1 4 19z"/>`;
const hijriDay=s=>+new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{timeZone:s.pl.tz,day:'numeric'}).formatToParts(s.now).find(x=>x.type=='day').value;
function moon(s){let d=hijriDay(s);if(s.now>=s.t.maghrib)d++;const p=Math.min(d,29.5)/29.5,R=15,c=Math.cos(2*Math.PI*p),wax=p<.5,rx=Math.abs(c)*R;
 // نصف مضيء ثابت، ونصف بيضاوي يزيد أو ينقص مع الشهر
 return`<g transform="translate(200 84) rotate(-18)"><circle r="${R}" fill="#fff" opacity=".1"/><path fill="#fdf3d3" d="M0 ${-R}A${R} ${R} 0 0 ${wax?1:0} 0 ${R}A${rx.toFixed(2)} ${R} 0 0 ${(wax?c>0:c<=0)?0:1} 0 ${-R}z"/></g>`}
function heavens(s){const w=WX(s.pl),cov=w?w.c:25,code=w?w.w:1,wet=code>=51&&code<=67||code>=80&&code<=82||code>=95,dull=cov>=80||wet||code==45||code==48,day=s.phase=='day'||s.phase=='asr',n=cov<12&&!wet?0:cov<45?2:cov<80&&!wet?3:5;
 let o='';if(day){const p=(s.now-s.t.sunrise)/(s.t.maghrib-s.t.sunrise),x=330-260*p,y=112-42*Math.sin(Math.PI*p);if(!dull)o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="27" fill="#ffe9a8" opacity=".28"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" fill="#ffdf80"/>`}else if(!dull)o+=moon(s);
 o+=`<g class="cl">${[[150,98,.85],[262,74,.7],[205,128,.75],[80,66,.8],[338,62,.75]].slice(0,n).map(a=>cloud(...a)).join('')}</g>`;
 if(wet){let d='';for(let i=0;i<34;i++)d+=`M${(i*47)%400+6} ${76+(i*29)%92}l-3 9`;o+=`<path d="${d}" stroke="#dcebf5" stroke-width="1.3" stroke-linecap="round" opacity=".75"/>`}
 if(code>=95)o+='<path d="M204 106l-10 17h8l-5 15 15-20h-8l6-12z" fill="#ffdf80"/>';
 return`${day||dull?'':`<svg class="hv st" viewBox="0 0 400 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${STARS}</svg>`}<svg class="hv${dull?' dl':''}" viewBox="0 0 400 210" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${o}</svg>`}
function home(){const s=state(),set=ADHKAR.find(x=>x.id==nowSet(s)),last=store.get('page',0);
 view.innerHTML=`<header><div class="sky" data-t="${s.phase}"><div id="hv">${heavens(s)}</div><div class="in"><span>${hijri(s.now,s.pl.tz)}</span><span>${s.pl.name}</span></div>${grove()}${merlons()}</div>
 <div class="wall"><div class="in"><p class="k">مكتبة صدقة جارية عن</p><h1>${esc(CONFIG.name)}</h1><p class="d">${esc(CONFIG.prayer)}</p>
 <div class="lamps">${FIVE.map(k=>`<div class="${s.t[k]<=s.now?'on':k==s.next?'next':''}"><svg viewBox="0 0 100 88" aria-hidden="true"><path class="hole" d="M50 6L94 82H6z"/></svg>${NAMES[k]}<b>${clock(s.t[k],s.pl.tz)}</b></div>`).join('')}</div>
 <p class="count" id="count"></p></div></div></header>
 <div class="in"><div class="lead"><b>اسأل عن أي شيء تحتاجه</b><p>دعاء، آية، تفسير، ذكر، أو وقت صلاة. اكتبها وندلك عليها.</p></div><form class="seek" id="sf"><input class="find" id="all" type="search" enterkeyhint="search" autocomplete="off" placeholder="مثل: دعاء السفر" aria-label="اسأل أو ابحث في الموقع"><button class="btn">اسأل</button></form><div id="allout"></div></div>
 <div class="in home" id="rest">${fridayCard()}<a class="btn" href="#adhkar-${set.id}">${set.h}</a>
 <a class="row" href="#p-${last||1}"><span><b>${last?'أكمل قراءتك':'ابدأ القراءة من المصحف'}</b><span class="small">${last?`صفحة ${ar(last)}، سورة ${suraAt(last)}`:'سورة الفاتحة'}</span></span>${arrow}</a>
 <a class="row" href="#listen"><span><b>استمع للقرآن</b><span class="small">السديس، الدوسري، المعيقلي، الشمسان</span></span>${arrow}</a>
 ${khatmaCard()}
 <div id="give" class="rows"></div>
 <a class="row" href="#hisn"><span><b>حصن المسلم</b><span class="small">${ar(HISN.length)} بابًا لكل أحوالك</span></span>${arrow}</a>
 <a class="row" href="#tasbih"><span><b>المسبحة</b><span class="small">${store.get('total',0)?ar(store.get('total',0))+' تسبيحة إلى الآن':'عدّاد يحفظ تسبيحك'}</span></span>${arrow}</a>
 <a class="row" href="#dua"><span><b>ادعُ له ولذريته</b><span class="small">أدعية من القرآن والسنة</span></span>${arrow}</a>
 <p class="hadith">«إِذَا مَاتَ الْإِنْسَانُ انْقَطَعَ عَنْهُ عَمَلُهُ إِلَّا مِنْ ثَلَاثَةٍ: إِلَّا مِنْ صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ»<br><span class="small">رواه مسلم</span></p>
 <button class="btn alt" id="share">شارك الموقع</button><p class="small" id="visits" style="text-align:center;min-height:24px"></p><p class="small" id="wxc" style="text-align:center" hidden>حالة السماء من <a href="https://open-meteo.com/" target="_blank" rel="noopener" style="text-decoration:underline">Open-Meteo</a></p></div>`;
 weather(s.pl).then(ok=>{const e=$('#hv');if(e){if(ok)e.innerHTML=heavens(state());if(WX(s.pl))$('#wxc').hidden=false}});
 wireSearch();donate();visits();
 $('#share').onclick=()=>share(CONFIG.shareText,location.href.split('#')[0]);
 tick(()=>{const n=state();if(n.next!=s.next&&!$('#all').value)return home();$('#count').textContent=NAMES[n.next]+' '+left(n.at-n.now)})}
async function share(text,url){
 if(navigator.share){try{await navigator.share(url?{text,url}:{text});return}catch(e){if(e.name=='AbortError')return}}
 try{await navigator.clipboard.writeText(url?text+'\n'+url:text);toast('تم النسخ')}catch{toast('تعذّر النسخ')}}
let timer;const tick=f=>{clearInterval(timer);f();timer=setInterval(f,15000)};
const top=(h,p='',back)=>`<header class="top"><div class="in">${back?`<a class="back" href="#${back[0]}">رجوع إلى ${back[1]}</a>`:''}<h1>${h}</h1>${p?`<p>${p}</p>`:''}</div></header>`;

/* ---------- عداد الزيارات: جهاز واحد = زيارة واحدة في اليوم ---------- */
const live=()=>location.protocol=='https:'&&!/claude/.test(location.hostname);
async function visits(){const el=$('#visits');if(!live()||!el)return;const d=today(),first=store.get('visit','')!=d;
 try{const r=await fetch(`https://abacus.jasoncameron.dev/${first?'hit':'get'}/${CONFIG.counter}`);if(!r.ok)return;const v=(await r.json()).value;if(first)store.set('visit',d);if(v>0&&el.isConnected)el.textContent='زيارات الموقع: '+ar((+v).toLocaleString('en-US').replace(/,/g,'٬'))}catch{}}

/* ---------- روابط إحسان: لا يُعرض ولا يُقبل إلا رابط من نطاق ehsan.sa ---------- */
const ehsan=u=>{try{const x=new URL(u);return x.protocol=='https:'&&!x.username&&!x.port&&/^([a-z0-9-]+\.)*ehsan\.sa$/.test(x.hostname)?x.href:null}catch{return null}};
const linksOf=a=>(Array.isArray(a)?a:[]).map(x=>({t:String(x?.t||'').slice(0,80)||'تبرّع عبر إحسان',u:ehsan(x?.u)})).filter(x=>x.u);
async function donate(){const el=$('#give');try{const read=async u=>{const r=await fetch(u,{cache:'no-cache'});if(!r.ok)throw 0;return r.json()};
 // النسخة الأحدث من GitHub مباشرة، وإن تعذّرت فالنسخة المنشورة مع الموقع
 const a=linksOf(await read(live()?`https://raw.githubusercontent.com/${CONFIG.repo}/main/public/links.json`:'links.json').catch(()=>read('links.json')));if(el.isConnected&&a.length)el.innerHTML=a.map(x=>`<a class="kcard give" href="${esc(x.u)}" target="_blank" rel="noopener"><b>${esc(x.t)}</b><span class="go">افتح الرابط في منصة إحسان</span></a>`).join('')}catch{}}

/* ---------- صفحة صاحب الموقع (#admin): الحفظ يمر عبر GitHub بمفتاح محفوظ في جهازه فقط ---------- */
const b64=t=>btoa(String.fromCharCode(...new TextEncoder().encode(t))), unb64=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function gh(method,body){const r=await fetch(`https://api.github.com/repos/${CONFIG.repo}/contents/public/links.json`,{method,cache:'no-store',headers:{Authorization:'Bearer '+store.get('key',''),Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
 if(r.status==401)throw'المفتاح غير صحيح أو انتهت مدته. احذفه وأضف مفتاح جديد.';if(r.status==403||r.status==404)throw'المفتاح ما عنده صلاحية على مستودع الموقع.';if(r.status==409)throw'تغيّر الملف قبل شوي، جرّب مرة ثانية.';if(!r.ok)throw'تعذّر الحفظ، جرّب بعد شوي.';return r.json()}
const why=e=>typeof e=='string'?e:'تعذّر الاتصال، تأكد من الإنترنت.';
async function admin(){const head=top('إدارة الموقع','خاصة بصاحب الموقع');
 if(!store.get('key','')){view.innerHTML=head+`<div class="in"><h2>فعّلها على جوالك مرة وحدة</h2><ol class="how"><li><b>افتح صفحة المفاتيح في GitHub</b><a style="color:var(--palm);text-decoration:underline" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">إنشاء مفتاح جديد</a></li><li><b>اختر مستودع الموقع فقط</b>من Repository access اختر Only select repositories ثم ${esc(CONFIG.repo.split('/')[1])}</li><li><b>أعطه صلاحية التعديل</b>من Permissions أضف Contents وخلها Read and write</li><li><b>انسخ المفتاح والصقه هنا</b>ينحفظ في هذا الجوال فقط. لا ترسله لأحد.</li></ol><form id="kf" class="home"><input class="find" id="key" type="password" autocomplete="off" placeholder="المفتاح" aria-label="المفتاح"><button class="btn">احفظ المفتاح</button></form></div>`;
  $('#kf').onsubmit=async e=>{e.preventDefault();const k=$('#key').value.trim();if(!k)return;store.set('key',k);try{await gh('GET');toast('تم التفعيل')}catch(x){store.set('key','');return toast(why(x))}admin()};return}
 view.innerHTML=head+`<div class="in"><h2>أضف رابط من إحسان</h2><form id="lf" class="home" style="padding-top:0"><input class="find" id="lt" maxlength="80" placeholder="العنوان، مثل: سقيا ماء عن الوالد" aria-label="العنوان"><input class="find" id="lu" type="url" inputmode="url" dir="ltr" placeholder="https://ehsan.sa/..." aria-label="الرابط"><button class="btn">أضف الرابط</button></form><h2>الروابط الحالية</h2><div id="ll"><p class="small">جارٍ التحميل</p></div><p class="small" style="padding-block:16px">يظهر التغيير للزوار خلال دقائق.</p><button class="btn alt" id="out" style="margin-bottom:20px">احذف المفتاح من هذا الجوال</button></div>`;
 $('#out').onclick=()=>{store.set('key','');admin()};let busy=0;
 const draw=a=>{const l=$('#ll');if(!l)return;l.innerHTML=a.length?a.map((x,i)=>`<div class="row" style="margin-bottom:10px"><span><b>${esc(x.t)}</b><span class="small" dir="ltr" style="overflow-wrap:anywhere">${esc(x.u)}</span></span><span class="acts"><button data-del="${i}">احذف</button></span></div>`).join(''):'<p class="small">ما فيه روابط.</p>';
  l.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='تأكيد';return}const u=a[b.dataset.del].u;edit(c=>c.filter(x=>x.u!=u),'حذف رابط','انحذف الرابط')})};
 const edit=async(f,msg,ok)=>{if(busy)return;busy=1;try{const c=await gh('GET'),a=f(linksOf(JSON.parse(unb64(c.content))));await gh('PUT',{message:msg,content:b64(JSON.stringify(a,null,1)+'\n'),sha:c.sha});draw(a);toast(ok);return 1}catch(x){toast(why(x))}finally{busy=0}};
 $('#lf').onsubmit=async e=>{e.preventDefault();const u=ehsan($('#lu').value.trim()),t=$('#lt').value.trim();if(!u)return toast('الرابط لازم يكون من ehsan.sa ويبدأ بـ https');if(await edit(c=>[...c.filter(x=>x.u!=u),{t:t||'تبرّع عبر إحسان',u}],'إضافة رابط إحسان','انضاف الرابط'))$('#lf')?.reset()};
 try{draw(linksOf(JSON.parse(unb64((await gh('GET')).content))))}catch(x){if($('#ll'))$('#ll').innerHTML=`<p class="small">${esc(why(x))}</p>`}}

/* ---------- الأذكار ---------- */
const BSM='بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ';
const body=z=>z.v?`<p class="t ay">${z.b?BSM+'<br>':''}${VERSES[z.v]}</p>`:`<p class="t">${z.t}</p>`;
const today=()=>new Date().toLocaleDateString('en-CA');
function adhkar(){view.innerHTML=top('الأذكار','اضغط على الذكر كل ما قلته، والعدّاد يمشي معك')+`<div class="in home">${ADHKAR.map(a=>`<a class="row" href="#adhkar-${a.id}"><span><b>${a.h}</b><span class="small">${a.d}</span></span>${arrow}</a>`).join('')}<a class="row" href="#hisn"><span><b>حصن المسلم</b><span class="small">الكتاب كامل، ${ar(HISN.length)} بابًا</span></span>${arrow}</a><a class="row" href="#tasbih"><span><b>المسبحة</b><span class="small">تسبيح حر بعدد تختاره</span></span>${arrow}</a></div>`}
function zikrSet(id){const a=ADHKAR.find(x=>x.id==id);if(!a)return adhkar();
 const key='z_'+id,sv=store.get(key,{}),c=sv.d==today()&&sv.c?.length==a.items.length?sv.c:a.items.map(z=>z.n);
 view.innerHTML=`<div class="bar"><i></i></div>`+top(a.h,a.d,['adhkar','الأذكار'])+`<div class="in">${a.items.map((z,i)=>`<button class="zikr" data-i="${i}">${z.h?`<h3>${z.h}</h3>`:''}${body(z)}<span class="foot"><span class="small">${z.s||''}</span><span class="num"></span></span></button>`).join('')}<div style="padding-block:20px"><button class="btn alt" id="again">ابدأ من جديد</button></div></div>`;
 const els=[...view.querySelectorAll('.zikr')],tot=a.items.reduce((x,z)=>x+z.n,0);
 const paint=()=>{els.forEach((e,i)=>{e.classList.toggle('done',!c[i]);e.querySelector('.num').textContent=c[i]?ar(c[i]):'تم'});$('.bar i').style.width=100*(1-c.reduce((x,y)=>x+y,0)/tot)+'%';store.set(key,{d:today(),c})};
 els.forEach((e,i)=>e.onclick=()=>{if(!c[i])return;c[i]--;paint();if(!c[i]){navigator.vibrate?.(30);const n=els.find((_,j)=>j>i&&c[j]);if(n)n.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});if(!c.some(x=>x))toast('تقبّل الله منك')}});
 $('#again').onclick=()=>{a.items.forEach((z,i)=>c[i]=z.n);paint();scrollTo(0,0)};paint()}
function tasbih(){let s={i:0,n:0,g:33,...store.get('tasbih',{})};
 view.innerHTML=top('المسبحة','',['adhkar','الأذكار'])+`<div class="in"><div class="chips">${TASBIH.map((t,i)=>`<button data-i="${i}">${t}</button>`).join('')}</div><p class="say"></p><button class="bead" aria-label="سبّح"><b></b><span></span></button><div class="tabs">${[33,100,0].map(g=>`<button data-g="${g}">${g?ar(g):'بلا حد'}</button>`).join('')}</div><button class="btn alt" id="zero">صفّر العدّاد</button><p class="small" id="tot" style="text-align:center;padding:16px"></p></div>`;
 const paint=()=>{$('.say').textContent=TASBIH[s.i];$('.bead b').textContent=ar(s.n);$('.bead span').textContent=s.g?'من '+ar(s.g):'';$('.bead').style.setProperty('--p',s.g?(s.n?((s.n-1)%s.g+1):0)/s.g*100+'%':'100%');view.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i==s.i));view.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g==s.g));$('#tot').textContent='المجموع على جهازك: '+ar(store.get('total',0));store.set('tasbih',s)};
 $('.bead').onclick=()=>{s.n++;store.set('total',store.get('total',0)+1);if(s.g&&s.n%s.g==0){navigator.vibrate?.(60);toast('أتممت '+ar(s.n))}paint()};
 view.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{s.i=+b.dataset.i;s.n=0;paint()});view.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{s.g=+b.dataset.g;s.n=0;paint()});$('#zero').onclick=()=>{s.n=0;paint()};paint()}

/* ---------- سنن الجمعة: من مغرب الخميس إلى مغرب الجمعة ---------- */
const SUNAN=[
 ['الاغتسال','اغتسل قبل ما تروح للصلاة.','رواه البخاري ومسلم'],
 ['الطيب وأحسن الثياب','تطيّب والبس أحسن ما عندك.','رواه أبو داود وأحمد'],
 ['التبكير للمسجد','من راح في الساعة الأولى فكأنما قرّب بدنة.','رواه البخاري ومسلم'],
 ['الإنصات للخطبة','لا تتكلم والإمام يخطب، ولا حتى تسكّت غيرك.','رواه البخاري ومسلم'],
 ['قراءة سورة الكهف','اقرأها في أي وقت من يوم الجمعة.','رواه الحاكم والبيهقي','#p-293','افتح سورة الكهف'],
 ['الإكثار من الصلاة على النبي ﷺ','أكثر منها اليوم كله.','رواه أبو داود','#tasbih','عدّها بالمسبحة'],
 ['تحرّي ساعة الإجابة','فيها ساعة يُستجاب فيها الدعاء، ومن أرجى أوقاتها آخر ساعة بعد العصر.','رواه البخاري ومسلم، وتحديد آخر ساعة رواه أبو داود','#dua','ادعُ للوالد وذريته']];
function jumua(){const pl=place(),now=new Date(),wd=d=>new Intl.DateTimeFormat('en-US',{timeZone:pl.tz,weekday:'short'}).format(d),m=timesFor(pl,now).maghrib,w=wd(now);
 if(w=='Thu'&&now>=m)return{night:1};
 if(w=='Fri'&&now<m)return{last:m-now<=36e5};return null}
function fridayCard(){const j=jumua();if(!j)return'';
 return`<a class="kcard" href="#friday"><b>${j.night?'الليلة ليلة الجمعة':'سنن الجمعة'}</b><span>${j.last?'هذي آخر ساعة من الجمعة، من أرجى أوقات الإجابة. أكثر من الدعاء.':j.night?'ابدأ بالصلاة على النبي ﷺ، واستعد لسنن بكرة.':'الاغتسال والطيب والتبكير وسورة الكهف والصلاة على النبي ﷺ.'}</span><span class="go">افتح السنن</span></a>`}
function friday(){const j=jumua();
 view.innerHTML=top('سنن الجمعة',j?(j.night?'الليلة ليلة الجمعة':'جمعة مباركة'):'تظهر في الرئيسية كل جمعة')+`<div class="in">${SUNAN.map(([h,d,src,u,l])=>`<div class="zikr sunna"><h3>${h}</h3><p>${d}</p><p class="small">${src}</p>${u?`<a class="lnk" href="${u}">${l}</a>`:''}</div>`).join('')}
 <h2>تذكير في جوالك</h2><p>أضف موعد أسبوعي لتقويمك، ينبهك كل جمعة الساعة ٩ الصباح حتى لو ما فتحت الموقع.</p><div class="home"><a class="btn" href="friday.ics">أضف التذكير للتقويم</a></div></div>`;
 view.querySelectorAll('[href="#tasbih"]').forEach(a=>a.onclick=()=>{const t=store.get('tasbih',{});if(t.i!=7)store.set('tasbih',{...t,i:7,n:0,g:100})});}

/* ---------- حصن المسلم ---------- */
const hText=x=>x.v?x.v.map(k=>VERSES[k]).join('\n'):x.t;
const hCard=x=>`<div class="zikr">${x.v?x.v.map(k=>`<p class="t ay">${x.b?BSM+'<br>':''}${VERSES[k]}</p>`).join(''):`<p class="t">${x.t}</p>`}<div class="foot"><span class="small">${ar(x.d||'')}</span><span class="acts"><button data-img>صورة</button><button data-share>شارك</button></span></div></div>`;
const hRow=i=>`<a class="row" href="#hisn-${i+1}"><b>${HISN[i].h}</b>${arrow}</a>`;
let HX;const hIndex=()=>HX??=HISN.map(s=>({h:norm(s.h),t:norm((s.items||[]).map(hText).join(' '))}));
// كل كلمات البحث لازم تكون موجودة، والعنوان يسبق النص
const hFind=q=>{const w=norm(q).split(' ').filter(x=>x.length>1);if(!w.length)return[];return hIndex().map((x,i)=>[i,w.every(k=>x.h.includes(k))?2:w.every(k=>x.h.includes(k)||x.t.includes(k))?1:0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
function hisn(){view.innerHTML=top('حصن المسلم',ar(HISN.length)+' بابًا من أذكار الكتاب والسنة',['adhkar','الأذكار'])+`<div class="in" style="padding-top:16px"><input class="find" id="hq" type="search" placeholder="مثل: سفر، مطر، هم" aria-label="بحث في حصن المسلم"><div id="hl"></div><p class="small" style="padding-block:18px">من كتاب «حصن المسلم» للشيخ سعيد بن علي بن وهف القحطاني رحمه الله.</p></div>`;
 const all=HISN_GROUPS.map(([n,a],g)=>{const b=HISN_GROUPS[g+1]?.[1]??HISN.length;return`<h2>${n}</h2><div class="rows">${HISN.slice(a,b).map((_,j)=>hRow(a+j)).join('')}</div>`}).join('');
 $('#hl').innerHTML=all;$('#hq').oninput=e=>{const q=e.target.value.trim();if(!norm(q))return $('#hl').innerHTML=all;const r=hFind(q);$('#hl').innerHTML=r.length?`<div class="rows" style="margin-top:14px">${r.map(hRow).join('')}</div>`:'<p class="small" style="padding:16px 0">ما لقينا باب بهذي الكلمة، جرّب كلمة ثانية.</p>'}}
function hisnPage(n){const i=n-1,s=HISN[i];if(!s)return hisn();
 view.innerHTML=top(s.h,'',['hisn','حصن المسلم'])+`<div class="in">${s.link?'<div class="home"><a class="row" href="#adhkar-morning"><b>أذكار الصباح</b>'+arrow+'</a><a class="row" href="#adhkar-evening"><b>أذكار المساء</b>'+arrow+'</a></div>':s.items.map(hCard).join('')}<div class="pick" style="padding-bottom:20px">${i?`<a class="btn alt" href="#hisn-${i}">الباب السابق</a>`:'<span></span>'}${HISN[i+1]?`<a class="btn alt" href="#hisn-${i+2}">الباب التالي</a>`:''}</div></div>`;
 view.querySelectorAll('[data-share]').forEach((b,j)=>b.onclick=()=>share(s.h+'\n'+hText(s.items[j])))}

/* ---------- البحث الشامل ---------- */
const PAGES=[['المصحف','#quran','قران قراءة سور'],['أذكار الصباح','#adhkar-morning','اذكار'],['أذكار المساء','#adhkar-evening','اذكار'],['أذكار بعد الصلاة','#adhkar-after-prayer','اذكار'],['أذكار النوم','#adhkar-sleep','اذكار'],['أذكار الاستيقاظ','#adhkar-waking','اذكار'],['حصن المسلم','#hisn','ادعية اذكار'],['المسبحة','#tasbih','تسبيح عداد استغفار'],['أوقات الصلاة والقبلة','#prayer','اذان فجر ظهر عصر مغرب عشاء بوصلة مواقيت'],['علاماتي','#marks','علامات مرجعية محفوظة'],['ختمة رمضان','#khatma','ختم ورد'],['أدعية للوالدين والذرية','#dua','دعاء ابوي امي اولاد'],['الاستماع للقرآن','#listen','تلاوة قارئ السديس ياسر الدوسري ماهر المعيقلي الوليد الشمسان صوت'],['سنن الجمعة','#friday','يوم الجمعة الكهف اغتسال'],['المساعد','#ask','سؤال مساعدة']];
const row=(h,t,sub='')=>`<a class="row" href="${h}"><span><b>${t}</b>${sub?`<span class="small">${sub}</span>`:''}</span>${arrow}</a>`;
const suraHits=q=>{const k=norm(q.replace(/سور[ةه]/g,''));return k?SURAS.map((s,i)=>i).filter(i=>norm(SURAS[i][0]).includes(k)):[]};
const suraRow=i=>row('#p-'+SURAS[i][3],'سورة '+SURAS[i][0],'صفحة '+ar(SURAS[i][3]));
const ayat=async q=>{const k=norm(q);if(k.length<2)return[];await load();return Q.filter(v=>(v.q??=norm(v.t)).includes(k))};
const ayaRow=v=>`<a class="hit" href="#p-${v.p}-${v.s}-${v.a}"><span class="ay">${v.t}</span><br><span class="small">${SURAS[v.s-1][0]} ${ar(v.a)}</span></a>`;
function wireSearch(){const box=$('#all'),out=$('#allout'),rest=$('#rest');let w,seq=0;
 box.oninput=()=>{clearTimeout(w);const my=++seq;w=setTimeout(async()=>{const q=box.value.trim(),k=norm(q);store.q=q;rest.hidden=!!k;if(!k)return out.innerHTML='';
  const sec=(h,x)=>x.length?`<h2>${h}</h2><div class="rows">${x.join('')}</div>`:'';
  const a=sec('في الموقع',PAGES.filter(p=>norm(p[0]+' '+p[2]).includes(k)).map(p=>row(p[1],p[0])))+sec('السور',suraHits(q).slice(0,6).map(suraRow))+sec('حصن المسلم',hFind(q).slice(0,8).map(hRow));
  const ask=row('#ask','ما لقيت اللي تبي؟','اسأل المساعد');
  out.innerHTML=a+'<p class="small" style="padding:14px 0">جارٍ البحث في الآيات</p>';let h=[],bad=0;try{h=await ayat(q)}catch{bad=1}
  if(my!=seq||!out.isConnected)return;out.innerHTML=(a+(bad?'<p class="small" style="padding:14px 0">تعذّر البحث في الآيات، تأكد من الاتصال.</p>':sec(`الآيات: ${ar(h.length)}`,h.slice(0,20).map(ayaRow)))||'<p class="small" style="padding:14px 0">ما فيه نتائج بهذي الكلمة.</p>')+`<div class="home">${h.length>20?row('#quran','باقي الآيات','ابحث من صفحة المصحف'):''}${ask}</div>`},250)};
 $('#sf').onsubmit=e=>{e.preventDefault();toAsk()};out.onclick=e=>{if(e.target.closest('[href="#ask"]')){e.preventDefault();toAsk()}};
 if(store.q){box.value=store.q;box.oninput()}}
// ينقل المكتوب في خانة الرئيسية إلى المساعد ويجاوب عليه مباشرة
let pending='';const toAsk=()=>{pending=$('#all').value.trim();store.q='';location.hash='ask'};

/* ---------- المساعد: يجاوب أولًا على الجهاز من محتوى الموقع، ويستعين بالخادم إذا ما فهم ---------- */
const bab=(...h)=>h.map(x=>HISN.findIndex(s=>s.h.startsWith(x))).filter(i=>i>=0);
// كل موضوع: الكلمات، الرد، أبواب حصن المسلم، ثم آيات [سورة، آية]. الترتيب مهم: الأخص قبل الأعم
// الكلمة تُطابق كاملة مع السوابق (و، ب، ل، ال) واللواحق الشائعة، عشان ما تختلط بكلمات ثانية
const W=t=>new RegExp('(?:^| )(?:و|ف)?(?:ب|ل|ك|ع)?(?:ال|لل)?(?:'+t+')(?:ي|ني|ه|ها|ك|كم|هم|نا|ين|ات|يه|ت|وا)?(?= |$)');
const TOPICS=[
 [W('ديون|مديون|مديونه|دين|اقساط|قسط|قرض|قروض|ايجار|سداد|متسلف|سلفه|مطالبات|ايقاف خدمات'),'الله يقضي دينك ويغنيك من فضله:',['دعاء قضاء الدين','دعاء الهم والحزن'],[[65,3]]],
 [W('يرزق|يرزقني|ارزق|ارزقني|يكفيني|مبلغ|ماليه|مال|مادي|ماديه|ماديا|ماليا|فلوس|فقر|فقير|محتاج|رزق|ارزاق|راتب|رواتب|مفلس|طفران|ضايقه|معيشه|حاجه|خساره|خسران|خسرت|تجاره|مشروع|بيع|دخل|حلال قليل'),'الله يوسّع رزقك ويفرّجها عليك:',['دعاء قضاء الدين','دعاء الهم والحزن'],[[65,3],[94,6]]],
 [W('وظيفه|توظيف|اتوظف|عاطل|عاطله|بطاله|شغل|عمل|دوام|فصل من|فصلوني|ترقيه|استقاله|مقابله|مقابلات'),'الله يرزقك من حيث لا تحتسب وييسر أمرك:',['دعاء من استصعب','دعاء صلاة الاستخارة'],[[28,24],[65,3]]],
 [W('اختبار|امتحان|اختبارات|امتحانات|مذاكره|اذاكر|دراسه|جامعه|مدرسه|نجاح|انجح|قدرات|تحصيلي|نسيان|انسي'),'الله يوفقك ويسهّل أمرك:',['دعاء من استصعب'],[[20,25],[20,26],[20,114]]],
 [W('كابوس|كوابيس|حلم|احلام|رؤيا|رويا|منام|جاثوم|حلمت'),'هذا اللي يُفعل عند الرؤيا والفزع في النوم:',['ما يفعل من رأى','دعاء الفزع في النوم']],
 [W('نوم|انام|ارق|نايم|سهر|سهران|سرير|نعسان|ما يجيني نوم'),'أذكار النوم:',['أذكار النوم','الدعاء إذا تقلب']],
 [W('وسواس|وساوس|شيطان|شياطين|موسوس|موسوسه|شكوك|افكار سييه'),'استعذ بالله ولا تسترسل معها:',['دعاء طرد الشيطان','دعاء الوسوسة في الصلاة','دعاء من أصابه وسوسة'],[[7,200]]],
 [W('عين|حسد|محسود|معيون|سحر|مسحور|جن|رقيه|ارقي|تحصين|تحصن|احصن'),'حصّن نفسك بالأذكار والمعوذات:',['ما يعوذ به','ما يقول لرد كيد','دعاء من خشي'],[[2,255],[113,1],[114,1]]],
 [W('مظلوم|ظلم|ظلموني|ظلمني|ظالم|قهر|مقهور|انظلمت|حقي|عدو|اعداء|عداوه|مشاكل مع'),'الله ينصرك ويرد لك حقك:',['ما يقول من خاف','دعاء من خاف ظلم','دعاء لقاء العدو'],[[14,42],[3,173]]],
 [W('خايف|خايفه|خوف|اخاف|مرعوب|فزع|رعب|متوتر|توتر|خفت'),'الله يأمنك ويطمّن قلبك:',['ما يقال عند الفزع','ما يقول من خاف','دعاء الكرب'],[[9,51],[13,28]]],
 [W('وجع|الم|يوجع|يالم|يولم|صداع|يعور|يعورني|موجوع|متالم'),'الله يشفيك ويعافيك:',['ما يقول من أحس','الدعاء للمريض'],[[26,80]]],
 [W('مريض|مريضه|مرض|مرضان|تعبان|تعبانه|شفا|شفاء|يشفي|عمليه|مستشفي|سرطان|حراره|علاج|طبيب|عيان|كحه|زكام'),'الله يشفي كل مريض ويعافيه:',['الدعاء للمريض','ما يقول من أحس'],[[26,80]]],
 [W('عزاء|عزا|تعزيه|اعزي|عزي|نعزي'),'أحسن الله عزاكم:',['دعاء التعزية','دعاء من أصيب'],[[2,156]]],
 [W('مقبره|قبور|قبر|دفن|مقابر'),'دعاء القبور والدفن:',['دعاء زيارة القبور','الدعاء بعد دفن']],
 [W('ميت|ميته|متوفي|متوفيه|توفي|توفيت|مات|ماتت|وفاه|جنازه|اموات|موتي|فقدت|فقدان|مرحوم|مصيبه|فقيد'),'الله يرحم أمواتنا وأموات المسلمين:',['الدعاء للميت','دعاء من أصيب'],[[2,156]]],
 [W('استخاره|استخير|محتار|محتاره|متردد|متردده|قرار|حيره|ما ادري وش اسوي|خيار|خيارات'),'الله يختار لك الخير. صلّ ركعتين وادعُ بدعاء الاستخارة:',['دعاء صلاة الاستخارة'],[[3,159]]],
 [W('مسافر|مسافره|سفر|اسافر|طياره|رحله|مطار|سافر|السفره'),'تروح وترجع بالسلامة:',['دعاء السفر','دعاء المقيم للمسافر']],
 [W('سياره|ركوب|اركب|اسوق|قياده|باص|قطار'),'دعاء الركوب:',['دعاء الركوب']],
 [W('ممطر|ممطره|مطر|امطار|غيث|تمطر'),'دعاء المطر:',['الدعاء إذا نزل المطر','الذكر بعد نزول','من أدعية الاستسقاء']],[W('رعد|برق'),'دعاء الرعد:',['دعاء الرعد']],[W('ريح|رياح|غبار|عاصفه|هواء'),'دعاء الريح:',['دعاء الريح']],
 [W('معصب|معصبه|غضب|عصبي|عصبيه|غضبان|اعصب|مقهور من|نرفزه|منرفز'),'استعذ بالله ويهون الأمر:',['دعاء الغضب'],[[3,134]]],
 [W('افطار|افطر|فطور|فطر|صايم|صايمه|صيام|صوم|سحور'),'تقبّل الله صيامك:',['الدعاء عند إفطار','ما يقول الصائم','الدعاء إذا أفطر عند'],[[2,186]]],
 [W('اكل|طعام|غدا|غداء|عشا|عزيمه|معزوم|اشرب|شرب|سفره'),'دعاء الطعام:',['الدعاء قبل الطعام','الدعاء عند الفراغ من الطعام','دعاء الضيف']],
 [W('جاني عيال|ما عندي عيال|ما نجيب|ذريه صالحه|ابي ذريه|حمل|حامل|خلفه|عقم|انجاب|ابي عيال|ابي ولد|ابي اطفال|طفل|اطفال'),'الله يرزقكم الذرية الصالحة:',['ما يعوذ به'],[[3,38],[21,89]]],
 [W('مولود|مولوده|ولاده|بيبي|ولدت|مواليد'),'مبروك ما جاكم:',['تهنئة المولود','ما يعوذ به']],
 [W('ابي اتزوج|اتزوج|زوج صالح|زوجه صالحه|نصيب|عزوبيه|خطبه|خطوبه|عنوسه'),'الله يرزقك الزوج الصالح:',['دعاء صلاة الاستخارة'],[[25,74],[28,24]]],
 [W('عريس|عروس|زواج|متزوج|متزوجه|عرس|ملكه|تزوج'),'بارك الله لهما:',['الدعاء للمتزوج','دعاء المتزوج']],
 [W('زوج|زوجه|زوجتي|زوجي|طلاق|خلاف|خلافات|هوشه|زعل|صلح'),'الله يصلح بينكم ويؤلف قلوبكم:',['دعاء الغضب','دعاء الهم والحزن'],[[4,128],[30,21]]],
 [W('ذنب|ذنوب|اذنبت|توبه|اتوب|معصيه|معاصي|غلطت|ندمان|ندمانه|نادم|استغفار|استغفر|مغفره'),'باب التوبة مفتوح:',['ما يقول ويفعل من أذنب','الاستغفار والتوبة'],[[39,53]]],
 [W('صعب|صعبه|تعسر|معسر|ما ضبط|متعسر|عسير|ييسر|تيسير|تسهيل|يسهل|توفيق|متعطل|معامله|حظي'),'الله يسهّل أمرك:',['دعاء من استصعب','الدعاء حينما يقع'],[[94,5],[94,6],[20,26]]],
 [W('وحده|وحيد|وحيده|لحالي|غربه|مغترب|وحشه|ما عندي احد'),'الله قريب منك ويسمعك:',['دعاء الفزع في النوم','دعاء الهم والحزن'],[[2,186],[50,16]]],
 [W('مهموم|مهمومه|هموم|هم|حزين|حزينه|حزن|ضايق|ضيق|ضيقه|متضايق|متضايقه|زعلان|زعلانه|قلق|قلقان|قلقانه|اكتيب|اكتياب|مكتيب|مكتيبه|كرب|مكروب|كيبه|مكسور|مكسوره|طفشان|طفش|ابكي|محبط|محبطه|احباط|ياس|يايس|خاطري|مخنوق|مخنوقه|مضغوط|ضغط|ضغوط|نفسيتي|نفسيه|تعب نفسي|ازمه|مشكله|مشاكل|ورطه|متورط|شده|كربه'),'الله يفرّج همك ويشرح صدرك. هذا من دعاء الهم والكرب:',['دعاء الهم والحزن','دعاء الكرب'],[[94,5],[13,28]]],
 [W('صبر|اصبر|صابر|ابتلاء|بلاء|مبتلي'),'الله يعينك ويعظّم أجرك:',['دعاء من أصيب','دعاء الكرب'],[[2,153],[39,10]]],
 [W('وضوء|وضو|اتوضا|توضيت'),'أذكار الوضوء:',['الذكر بعد الفراغ من الوضوء','الذكر قبل']],[W('حمام|خلاء|دوره مياه'),'دعاء الخلاء:',['دعاء دخول الخلاء','دعاء الخروج من الخلاء']],
 [W('ملابس|ثوب|لبس|البس|لباس'),'دعاء اللباس:',['دعاء لبس الثوب الجديد','دعاء لبس الثوب']],
 [W('اطلع من البيت|خروج من البيت|طالع من البيت|الخروج من المنزل|ادخل البيت|دخول البيت|البيت|المنزل'),'أذكار البيت:',['الذكر عند الخروج','الذكر عند دخول المنزل']],
 [W('ركوع'),'دعاء الركوع:',['دعاء الركوع']],[W('سجود|ساجد|اسجد'),'دعاء السجود:',['دعاء السجود','دعاء سجود التلاوة']],[W('تشهد|تحيات'),'التشهد وما بعده:',['التشهد','الصلاة على النبي','الدعاء بعد التشهد']],[W('استفتاح'),'دعاء الاستفتاح:',['دعاء الاستفتاح']],
 [W('قنوت|وتر|تهجد|قيام الليل'),'دعاء القنوت والوتر:',['دعاء قنوت الوتر','الذكر عقب السلام']],[W('عمره|حج|احرام|تلبيه|عرفه|طواف|سعي'),'تقبّل الله منكم:',['كيف يلبي','الدعاء بين الركن','دعاء الوقوف','الدعاء يوم عرفة']],
 [W('عطس|عطاس|اعطس'),'دعاء العطاس:',['دعاء العطاس']],[W('شكر|معروف|خدمني|ساعدني'),'للي سوى لك معروف:',['الدعاء لمن صنع'],[[14,7]]],[W('هلال'),'دعاء رؤية الهلال:',['دعاء رؤية الهلال']],[W('سوق|مول|اتسوق'),'دعاء دخول السوق:',['دعاء دخول السوق']],[W('مجلس|مجالس|جلسه'),'دعاء المجلس:',['كفارة المجلس','ما يقال في المجلس']],
 [W('فرحان|فرحانه|مبسوط|مبسوطه|سعيد|سعيده|خبر حلو|فرح|بشاره|نجحت|نعمه'),'الله يديم فرحتك. احمد الله عليها:',['ما يقول من أتاه','ما يفعل من أتاه'],[[14,7]]]];
const plain=s=>s.replace(/[\u064B-\u0652ـ؟?!.,،]/g,'').replace(/[أإآ]/g,'ا').replace(/ى|ئ/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g,' ').trim();
const CRISIS=['وجعك يهمنا، وما لازم تشيله لحالك. إذا فيه خطر عليك الحين، اتصل بالإسعاف ٩٩٧، أو بوزارة الصحة ٩٣٧ في أي وقت. وكلّم الحين شخص قريب منك تثق فيه وقل له يجلس معك.',row('tel:997','اتصل ٩٩٧','الإسعاف')+row('tel:937','اتصل ٩٣٧','وزارة الصحة')];
const FATWA=['هذا سؤال فتوى، وما أقدر أفتي فيه. اسأل أهل العلم أو الرئاسة العامة للبحوث العلمية والإفتاء.',''];
async function answer(raw){const q=plain(raw),num=+(q.match(/\d+/)||[])[0],links=(...x)=>x.join('');
 if(/انتحر|انتحار|اقتل نفسي|اذي نفسي|ابي اموت|ابغي اموت|ودي اموت|اتمني الموت|انهي حياتي|(ما|مو|مب|ماعاد) (عاد )?(ابي|ابغي|ابغا|ودي|اقدر) (اعيش|اكمل حياتي)|(كرهت|مليت من|تعبت من) (حياتي|الحيا[هة]|العيش[هة])|ارتاح من (الدنيا|الحيا[هة])|ليتني (ميت|اموت|مت)/.test(q))return CRISIS;
 if(/حكم|حلال|حرام|يجوز|فتوي|يصح|تجب|واجب علي|يبطل|كفاره يمين/.test(q))return FATWA;
 if(/^(السلام عليكم|سلام)/.test(q)&&q.length<30)return['وعليكم السلام ورحمة الله. وش تحتاج؟',''];
 if(/^(شكرا|مشكور|يعطيك|جزاك)/.test(q))return['وإياك، وتقبّل الله منا ومنك.',''];
 if(/شغل|سمعني|اسمع|استماع|بصوت|تلاوه|السديس|الدوسري|المعيقلي|المعقلي|الشمسان|قاري/.test(q))return['اختر القارئ والسورة:',row('#listen','الاستماع للقرآن')];
 if(/جمعه/.test(q))return['تفضل، سنن يوم الجمعة:',row('#friday','سنن الجمعة')+row('#p-293','سورة الكهف')];
 if(/قبله|كعبه|بوصله/.test(q)){const p=place();return[`القبلة من ${p.name} على ${ar(Math.round(adhan.Qibla(new adhan.Coordinates(p.lat,p.lon))))} درجة من الشمال. افتح البوصلة وهي توجهك.`,row('#prayer','بوصلة القبلة')]}
 if(/ختم|ورد(ي|ك)?( |$)/.test(q))return[khatmaLine()+'.',row('#khatma','ختمة رمضان')];
 if(/رمضان/.test(q)&&/متي|كم|باقي/.test(q)){const r=ramadan();return[r.wait?`باقي على رمضان ${daysW(r.wait)} تقريبًا حسب تقويم أم القرى، وقد يتغير يوم مع الرؤية.`:'رمضان مبارك، نحن في الشهر الكريم.',row('#khatma','جهّز ختمتك')]}
 const pr=Object.keys(NAMES).find(k=>q.includes(plain(NAMES[k])));
 if(!/دعاء|ذكر|اذكار/.test(q)&&(/متي|وقت|كم|باقي|اذان|الساعه|يذن/.test(q)&&(pr||/صلاه|اذان|يذن/.test(q)))||(pr&&q.split(' ').length<=2&&!/سوره|دعاء|ذكر|اذكار/.test(q))){const s=state(),k=pr||s.next;let at=s.t[k],w='';if(at<=s.now){at=timesFor(s.pl,new Date(+s.now+864e5))[k];w='بكرة '}
  return[`${NAMES[k]} ${w}في ${s.pl.name} الساعة ${clock(at,s.pl.tz)}، ${left(at-s.now)}.`,row('#prayer','كل الأوقات')]}
 if(/تاريخ|هجري|اليوم كم/.test(q)){return['اليوم '+hijri(new Date(),place().tz)+'.','']}
 if(/صفحه/.test(q)&&num>=1&&num<=604)return[`صفحة ${ar(num)} في سورة ${suraAt(num)}.`,row('#p-'+num,'افتح الصفحة')];
 if(/جز|الجزء/.test(q)&&num>=1&&num<=30)return[`الجزء ${ar(num)} يبدأ من صفحة ${ar(JUZ[num-1])}.`,row('#p-'+JUZ[num-1],'افتح الجزء')];
 if(/تفسير|معني/.test(q)){const nm=q.replace(/تفسير|معني|سوره|الايه|ايه|رقم|ابي|وش|من|\d+/g,' ').trim(),kursi=/كرسي/.test(q),i=kursi?1:nm?suraHits(nm)[0]:undefined,a=kursi?255:num;
  if(i!=null&&a>=1&&a<=SURAS[i][1]){await load();const d=await tafsir(i+1),p=pageOf(i+1,a);return[`التفسير الميسر، ${SURAS[i][0]} ${ar(a)}: ${d.t[a-1]}`,row(`#p-${p}-${i+1}-${a}`,'افتح الآية في المصحف')]}
  return['افتح المصحف واضغط على أي آية يطلع لك تفسيرها. أو اكتب لي مثل: تفسير البقرة 286.',i!=null?suraRow(i):row('#quran','المصحف')]}
 const sm=q.match(/سور[هة] (.+)/);if(sm){const name=sm[1].split(' ').slice(0,2).join(' ');let h=suraHits(name);if(!h.length)h=suraHits(name.split(' ')[0]);const k=norm(name.split(' ')[0]),x=h.filter(i=>norm(SURAS[i][0])==k||norm(SURAS[i][0])==norm(name));if(x.length)h=x;if(h.length)return['تفضل:',h.slice(0,4).map(suraRow).join('')]}
 const am=q.match(/(?:ايه|ايات|الايه|الايات)\s*(?:فيها|عن|تقول|اللي فيها|اللي تقول)?\s*(.+)/);if(am){const h=await ayat(am[1]);if(h.length)return[`لقيت ${ar(h.length)} من الآيات فيها «${am[1]}»${h.length>4?'، هذي أولها':''}:`,h.slice(0,4).map(ayaRow).join('')+(h.length>4?row('#quran','ابحث عن الباقي في المصحف'):'')]}
 if(/صباح/.test(q))return['تفضل:',row('#adhkar-morning','أذكار الصباح')];if(/مساء/.test(q))return['تفضل:',row('#adhkar-evening','أذكار المساء')];
 if(/بعد الصلاه/.test(q))return['تفضل:',row('#adhkar-after-prayer','أذكار بعد الصلاة')];
 if(/مسبحه|اسبح|تسبيح/.test(q))return['تفضل:',row('#tasbih','المسبحة')];
 for(const[re,msg,h,ay]of TOPICS)if(re.test(q)){const b=bab(...h);let v='';if(ay)try{await load();v=ay.map(([a,n])=>ayaRow(Q.find(x=>x.s==a&&x.a==n))).join('')}catch{}return[msg,hCard(HISN[b[0]].items[0])+b.map(hRow).join('')+v,'topic']}
 if(/من هو|مين|صاحب الموقع|لمين الموقع|محمد سليمان/.test(q)&&/محمد|الموقع|المكتبه|صاحب/.test(q))return[`هذي مكتبة صدقة جارية عن ${CONFIG.name}، ${CONFIG.prayer}.`,row('#dua','ادعُ له ولذريته')];
 if(/والد|ابوي|ابي يرحم|امي|عيالي|اولاد|ذريه/.test(q))return['تفضل:',row('#dua','أدعية للوالدين والذرية')];
 const words=q.replace(/(^| )(ابي|ابغي|ابغا|ودي|عطني|اعطني|وش|ايش|ما هو|هل|في|عن|من|اللي|دعاء|ادعيه|ذكر|اذكار|لو|اذا|عند|يا|لي|انا|اقول|يقال|كيف)(?= |$)/g,' ').replace(/(^| )(ابي|وش|دعاء|عن|من|اقول|اذا)(?= |$)/g,' ').trim();
 const su=words?SURAS.map((_,i)=>i).filter(i=>norm(SURAS[i][0])==norm(words)||norm(SURAS[i][0])=='ل'+norm(words)):[];
 // كلمات كاملة فقط، وبدون الكلمات العامة اللي تطلع في كل باب
 const cut=w=>w.replace(/^لل?/,''),common=['ه','له','لذي','من','علي','عبد','شيء','شي','يقول','قول'].map(cut),k=norm(words).split(' ').map(cut).filter(x=>x.length>1&&!common.includes(x));
 const b=su.length||!k.length?[]:hIndex().map((x,i)=>{const h=x.h.split(' ').map(cut),t=x.t.split(' ').map(cut),n=k.filter(w=>h.includes(w)).length,all=k.every(w=>h.includes(w)||t.includes(w));return[i,n*3+(all?2:0)]}).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
 if(b.length||su.length)return['هذا أقرب شيء لقيته:',(b.length&&HISN[b[0]].items?hCard(HISN[b[0]].items[0]):'')+b.slice(0,3).map(hRow).join('')+su.slice(0,2).map(suraRow).join(''),su.length?'':'weak'];
 const h=words?await ayat(words):[];if(h.length)return['لقيتها في هذي الآيات:',h.slice(0,3).map(ayaRow).join(''),'weak'];
 return['ما فهمت عليك. اكتبها بكلمة ثانية، أو جرّب واحد من هذي:',row('#hisn','حصن المسلم','أدعية لكل الأحوال')+row('#dua','أدعية للوالدين والذرية')+row('#quran','ابحث في المصحف'),'weak']}
/* ---------- الفهم الذكي: خادم يختار من محتوى الموقع (انظر server/index.js) ---------- */
let warm=false;
async function call(path,ms,body){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(CONFIG.ai+path,body?{method:'POST',signal:c.signal,headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{signal:c.signal});if(!r.ok)throw r.status;return await r.json()}finally{clearTimeout(t)}}
let waking;const wake=()=>CONFIG.ai&&!warm?(waking??=call('/health',75000).then(d=>{warm=!!d.ready},()=>{}).finally(()=>waking=null)):Promise.resolve();
async function smart(q,slow){const local=await answer(q);if(!local[2]||!CONFIG.ai)return local;
 const words=plain(q).split(' ').length;if(local[2]=='topic'&&(words<=3||!warm))return local; // واضح وقصير: لا حاجة للخادم
 if(!warm){slow();await wake();if(!warm)return local}
 try{const d=await call('/ask',22000,{q:q.slice(0,300)});if(d.kind=='crisis')return CRISIS;if(d.kind=='fatwa')return FATWA;if(d.kind!='content')return local[2]=='topic'?local:['هذا خارج اللي عندي في الموقع. أقدر أدلك على الأدعية والأذكار والآيات والتفسير وأوقات الصلاة.',row('#hisn','حصن المسلم')+row('#quran','المصحف')];
  await load();const hs=(d.hisn||[]).map(n=>n-1).filter(i=>HISN[i]),vs=(d.verses||[]).map(k=>{const[a,b]=k.split(':').map(Number);return Q.find(x=>x.s==a&&x.a==b)}).filter(Boolean),pg=PAGES.find(p=>p[1]=='#'+d.page),f=hs[0]!=null&&HISN[hs[0]].items;
  const out=(f?hCard(f[0]):'')+vs.map(ayaRow).join('')+hs.map(hRow).join('')+(SURAS[d.surah-1]?suraRow(d.surah-1):'')+(pg?row(pg[1],pg[0]):'');return out?[d.reply,out]:local}catch(e){if(e!=429)warm=false;return local}}
const chat=[];
function ask(){wake();view.innerHTML=top('المساعد','اكتب اللي تحتاجه وأدلك عليه')+`<div class="in"><div id="log" aria-live="polite"></div><div class="sugg">${['متى المغرب؟','أنا مهموم','دعاء السفر','سورة الكهف','آية عن الصبر','كم باقي على رمضان؟'].map(x=>`<button>${x}</button>`).join('')}</div><form id="af"><input class="find" id="aq" autocomplete="off" enterkeyhint="send" placeholder="اكتب سؤالك" aria-label="سؤالك"><button class="btn">أرسل</button></form><p class="small" style="padding-block:12px">${CONFIG.ai?'يجيب من محتوى الموقع فقط، ولا يفتي. إذا احتاج يفهم سؤالك أكثر، يرسله بدون اسمك لذكاء اصطناعي (Claude من Anthropic)، فلا تكتب فيه معلومات خاصة.':'يجيب من محتوى الموقع فقط، ولا يفتي. أسئلتك تبقى على جهازك.'}</p></div>`;
 const log=$('#log'),draw=()=>{log.innerHTML=chat.map(m=>`<div class="me">${esc(m.q)}</div><div class="bot">${m.a?`<p>${esc(m.a[0])}</p><div class="rows">${m.a[1]}</div>`:`<p>${m.slow?'لحظة، أفكر في سؤالك. أول سؤال ممكن ياخذ دقيقة':'لحظة'}</p>`}</div>`).join('');log.querySelectorAll('.zikr').forEach(z=>z.querySelector('[data-share]').onclick=()=>share([...z.querySelectorAll('.t')].map(x=>x.innerText).join('\n')))};
 const send=async q=>{q=q.trim();if(!q)return;const m={q};chat.push(m);draw();try{m.a=await smart(q,()=>{m.slow=1;if(log.isConnected)draw()})}catch{m.a=['تعذّر البحث، تأكد من الاتصال وجرّب مرة ثانية.','']}if(!log.isConnected)return;draw();log.querySelectorAll('.me')[chat.length-1].scrollIntoView({block:'start',behavior:'smooth'})};
 $('#af').onsubmit=e=>{e.preventDefault();const i=$('#aq');send(i.value);i.value=''};view.querySelectorAll('.sugg button').forEach(b=>b.onclick=()=>send(b.textContent));draw();if(pending){const q=pending;pending='';send(q)}}

/* ---------- المصحف ---------- */
let Q,loading;const load=()=>Q?Promise.resolve(Q):loading??=fetch('quran.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>Q=d).catch(e=>{loading=null;throw e});
function suraAt(p){let i=SURAS.length-1;while(SURAS[i][3]>p)i--;return SURAS[i][0]}
const juzAt=p=>{let j=30;while(JUZ[j-1]>p)j--;return j};
// بحث يتجاهل التشكيل وفروق الرسم العثماني والإملائي
const norm=s=>s.replace(/ـ?ۧ/g,'ي').replace(/وٰ/g,'').replace(/[ىي]ٰ(?=[\u0621-\u064a])/g,'').replace(/[أإآاٱءؤئ]/g,'').replace(/لليل/g,'ليل').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\u0621-\u064a ]|ـ/g,'').replace(/ +/g,' ').trim();
self.__norm=norm;
function quran(){let tab='s';
 view.innerHTML=top('المصحف','اضغط على أي آية وتشوف تفسيرها')+`<div class="in" style="padding-top:16px"><input class="find" id="find" type="search" placeholder="اسم سورة أو كلمة من آية" aria-label="بحث"><div class="tabs"><button data-k="s">السور</button><button data-k="j">الأجزاء</button></div><div id="list"></div></div>`;
 $('.tabs').insertAdjacentHTML('beforebegin',`<a class="row" style="margin-top:14px" href="#marks"><span><b>علاماتي</b><span class="small">${marks().length?'عدد العلامات: '+ar(marks().length):'احفظ الآيات اللي تبي ترجع لها'}</span></span>${arrow}</a><a class="row" style="margin-top:14px" href="#listen"><span><b>الاستماع</b><span class="small">السديس، الدوسري، المعيقلي، الشمسان</span></span>${arrow}</a><a class="row" style="margin-top:14px" href="#khatma"><span><b>${store.get('khatma',null)?'ختمتك':'ختمة رمضان'}</b><span class="small">${khatmaLine()}</span></span>${arrow}</a>`);
 const list=$('#list'),row=(s,i)=>`<a class="sura" href="#p-${s[3]}"><i>${ar(i+1)}</i><span><b>${s[0]}</b><span class="small">${s[2]}، آياتها ${ar(s[1])}</span></span><span class="small">ص ${ar(s[3])}</span></a>`;
 const draw=()=>{view.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==tab));list.innerHTML=tab=='s'?SURAS.map(row).join(''):JUZ.map((p,i)=>`<a class="sura" href="#p-${p}"><i>${ar(i+1)}</i><span><b>الجزء ${ar(i+1)}</b><span class="small">يبدأ في سورة ${suraAt(p)}</span></span><span class="small">ص ${ar(p)}</span></a>`).join('')};
 view.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{tab=b.dataset.k;$('#find').value='';draw()});
 let w,seq=0;$('#find').oninput=e=>{clearTimeout(w);const my=++seq;w=setTimeout(async()=>{const q=norm(e.target.value);if(!q)return draw();
  const su=SURAS.map((s,i)=>[s,i]).filter(([s])=>norm(s[0]).includes(q));let out=su.map(x=>row(...x)).join('');
  if(q.length>1){list.innerHTML=out+'<p class="small" style="padding:16px 0">جارٍ البحث في الآيات</p>';
   try{await load()}catch{if(my==seq)list.innerHTML=out+'<p class="small" style="padding:16px 0">تعذّر تحميل المصحف، تأكد من الاتصال.</p>';return}
   if(my!=seq)return;const hits=Q.filter(v=>(v.q??=norm(v.t)).includes(q));
   out+=`<p class="small" style="padding:16px 0 4px">${hits.length?'الآيات: '+ar(hits.length)+(hits.length>60?'، وهذي أول ٦٠':''):'ما فيه آيات مطابقة'}</p>`+hits.slice(0,60).map(v=>`<a class="hit" href="#p-${v.p}-${v.s}-${v.a}"><span class="ay">${v.t}</span><br><span class="small">${SURAS[v.s-1][0]} ${ar(v.a)}</span></a>`).join('')}
  list.innerHTML=out},220)};
 draw()}
async function page(h){let[,p,ms,ma]=h.split('-').map(Number);p=Math.min(604,Math.max(1,p||1));
 const size=store.get('qs',27),K=plan(),reach=K&&K.wait<=0&&K.k.done<K.total?'<button class="btn alt" id="reach" style="margin-bottom:18px">وصلت هنا في الختمة</button>':'';
 view.innerHTML=`<div class="pgbar"><div class="in"><a href="#quran">الفهرس</a><span>${suraAt(p)}، الجزء ${ar(juzAt(p))}</span><span><button id="lis" aria-label="استمع للصفحة">${IC.play}</button><button id="sm" aria-label="تصغير الخط">أ−</button><button id="bg" aria-label="تكبير الخط">أ+</button></span></div></div><div class="in"><article class="page" style="--qs:${size}px"><p class="small" style="font-family:Readex;text-align:center">جارٍ تحميل المصحف</p></article><div class="turn"><a class="btn alt" ${p>1?`href="#p-${p-1}"`:'style="visibility:hidden"'}>السابقة</a><input id="go" inputmode="numeric" value="${ar(p)}" aria-label="رقم الصفحة"><a class="btn" ${p<604?`href="#p-${p+1}"`:'style="visibility:hidden"'}>التالية</a></div>${reach}</div>`;
 const P=$('.page'),z=d=>()=>{const n=Math.min(44,Math.max(20,store.get('qs',27)+d));store.set('qs',n);P.style.setProperty('--qs',n+'px')};$('#sm').onclick=z(-2);$('#bg').onclick=z(2);
 if(reach)$('#reach').onclick=()=>{const k=store.get('khatma'),n=Math.floor(k.done/604)*604+p;k.prev=k.done;store.set('khatma',k);setDone(n);const y=plan();toast(y.k.done>=y.total?'اكتملت ختمتك، تقبّل الله':y.todo?'باقي من ورد اليوم '+pagesW(y.todo):'أتممت ورد اليوم، تقبّل الله');if(n%604==0)$('#reach').remove()};
 $('#go').onfocus=e=>e.target.select();$('#go').onchange=e=>{const n=+e.target.value.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));if(n>=1&&n<=604)location.hash='p-'+n;else{e.target.value=ar(p);toast('الصفحات من ١ إلى ٦٠٤')}};
 try{await load()}catch{if(P.isConnected)P.innerHTML='<p style="font-family:Readex;font-size:16px;text-align:center">تعذّر تحميل المصحف. تأكد من الاتصال وأعد فتح الصفحة.</p>';return}
 if(!P.isConnected)return;store.set('page',p);
 let o='',open=0;for(const v of Q.filter(v=>v.p==p)){
  if(v.a==1){if(open)o+='</p>';o+=`<div class="ban">سورة ${SURAS[v.s-1][0]}</div>`+(v.s!=1&&v.s!=9?`<p class="bsm">${BSM}</p>`:'')+'<p>';open=1}else if(!open){o+='<p>';open=1}
  const t=`${v.t}\u00a0<span class="n">\u06DD${ar(v.a)}</span> `;o+=`<span class="aya" data-k="${v.s}:${v.a}">${v.s==ms&&v.a==ma?`<mark>${t}</mark>`:t}</span>`}
 P.innerHTML=o+'</p>';const f0=Q.find(v=>v.p==p);$('#lis').onclick=()=>{if(whole()){toast('تلاوة '+qari()[0]+' بالسورة كاملة، اخترها من هنا');location.hash='listen';return}trail=p;play(f0.s,f0.a==1&&f0.s!=1&&f0.s!=9?0:f0.a)};P.onclick=e=>{const k=e.target.closest('.aya')?.dataset.k.split(':');if(k)ayaSheet(+k[0],+k[1])};paintMarks();mark();if(!store.get('tip',0)){store.set('tip',1);toast('اضغط على أي آية وتشوف تفسيرها')}P.querySelector('mark')?.scrollIntoView({block:'center'});
 let x0,y0;P.ontouchstart=e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY};P.ontouchend=e=>{const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>70&&Math.abs(dy)<50){const n=dx>0?p+1:p-1;if(n>=1&&n<=604)location.hash='p-'+n}}}

/* ---------- الاستماع: تلاوة آية بآية من everyayah.com ---------- */
const QURRA=[['عبدالرحمن السديس','Abdurrahmaan_As-Sudais_192kbps'],['ياسر الدوسري','Yasser_Ad-Dussary_128kbps'],['ماهر المعيقلي','MaherAlMuaiqly128kbps'],
 // تلاوته سور كاملة من archive.org، واستُبعدت المقاطع الناقصة
 ['الوليد الشمسان','https://archive.org/download/AlwaleedAl-Shamsan/',[1,11,17,19,20,24,29,30,31,32,36,41,42,44,45,47,48,50,51,52,53,54,55,56,57,58,59,60,62,63,64,65,66,75,78,93,94,95,97,98,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114]]];
const qari=()=>QURRA[store.get('qari',0)]||QURRA[0], p3=n=>String(n).padStart(3,'0');
const whole=()=>qari()[2];
const clip=(s,a)=>whole()?qari()[1]+p3(s)+'.mp3':`https://everyayah.com/data/${qari()[1]}/${a?p3(s)+p3(a):'001001'}.mp3`; // a=0 للبسملة قبل السورة
const au=new Audio(),bar=$('#player');au.preload='auto';let now=null,tries=0;
// التكرار: n عدد المرات لكل آية (0 بلا توقف)، gap وقفة بطول الآية للترديد بعد القارئ
let turn=1,wait=0;const rep=()=>({n:1,gap:0,...store.get('rep',{})}), loops=()=>!whole()&&now?.a>0;
const calm=()=>{clearTimeout(wait);wait=0};
const after=x=>whole()?null:x.a<SURAS[x.s-1][1]?{...x,a:x.a+1}:x.one||x.s==114?null:{...x,s:x.s+1,a:x.s+1==9?1:0};
function play(s,a,one){now={s,a,one};tries=0;start()}
function ended(){if(!now)return;const go=()=>{calm();if(!now)return;const r=rep();if(loops()&&(!r.n||turn<r.n)){turn++;au.currentTime=0;au.play().catch(()=>{});paintBar()}else skip()};
 if(loops()&&rep().gap&&au.duration>0){wait=setTimeout(go,au.duration*1000+400);ended.go=go;paintBar()}else go()}
function start(){calm();turn=1;if(whole()){if(!whole().includes(now.s)){toast('هذي السورة غير متوفرة بصوت '+qari()[0]);return halt()}now={...now,a:0}}au.src=clip(now.s,now.a);const pr=au.play();pr?.catch(e=>{if(e.name=='NotAllowedError')paintBar()});paintBar();follow();
 const n=after(now);if(n)fetch(clip(n.s,n.a),{mode:'no-cors'}).catch(()=>{});
 if('mediaSession'in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:'سورة '+SURAS[now.s-1][0],artist:qari()[0],album:CONFIG.name,artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]})}catch{}}}
function halt(){calm();$('#reps').hidden=true;au.pause();au.removeAttribute('src');au.load();now=null;paintBar();mark()}
const skip=()=>{const n=after(now);if(!n)return halt();now=n;tries=0;start()};
const back=()=>{now=now.a>1?{...now,a:now.a-1}:now;start()};
const toggle=()=>wait?ended.go():au.paused?au.play().catch(()=>toast('تعذّر التشغيل، تأكد من الاتصال')):au.pause();
au.onended=ended;au.onplay=au.onpause=()=>paintBar();
au.onerror=()=>{if(!now||!au.getAttribute('src'))return;if(tries++<1)return setTimeout(()=>now&&start(),800);toast('تعذّر تحميل التلاوة، تأكد من الاتصال');halt()};
if('mediaSession'in navigator)for(const[k,f]of[['play',()=>au.play()],['pause',()=>au.pause()],['nexttrack',()=>now&&skip()],['previoustrack',()=>now&&back()]])try{navigator.mediaSession.setActionHandler(k,f)}catch{}
const LN=d=>`<svg viewBox="0 0 24 24" class="ln"><path d="${d}"/></svg>`;
const IC={mark:LN('M6 3h12v18l-6-5-6 5z'),img:LN('M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6'),share:LN('M12 15V3M8 7l4-4 4 4M5 12v8h14v-8'),play:'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M18 5L8 12l10 7zM5 5h2v14H5z"/></svg>',rep:'<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/></svg>',close:'<svg viewBox="0 0 24 24" style="fill:none;stroke:currentColor;stroke-width:2.5"><path d="M6 6l12 12M18 6L6 18"/></svg>'};
function paintBar(){document.documentElement.classList.toggle('playing',!!now);bar.hidden=!now;if(!now)return;
 if(!bar.firstChild){bar.innerHTML=`<a id="pw"><b></b><span></span></a><button id="pp"></button><button id="pr" aria-label="تكرار الآية" aria-expanded="false">${IC.rep}<i></i></button><button id="pn" aria-label="الآية التالية">${IC.next}</button><button id="pc" aria-label="إيقاف">${IC.close}</button>`;$('#pp').onclick=toggle;$('#pn').onclick=skip;$('#pc').onclick=halt;$('#pr').onclick=()=>{const p=$('#reps');p.hidden=!p.hidden;$('#pr').setAttribute('aria-expanded',!p.hidden);if(!p.hidden)paintReps()}}
 $('#pw b').textContent='سورة '+SURAS[now.s-1][0]+(now.a?'، آية '+ar(now.a):'');$('#pn').hidden=!!whole();const r=rep(),many=loops()&&r.n!=1;$('#pw span').textContent=wait?'دورك، ردّد الآية':many?'المرة '+ar(turn)+(r.n?' من '+ar(r.n):''):qari()[0];
 $('#pr').hidden=!!whole();if(whole())$('#reps').hidden=true;$('#pr').classList.toggle('act',r.n!=1||!!r.gap);$('#pr i').textContent=r.n==1?'':r.n?ar(r.n):'∞';
 const on=!au.paused;if($('#pp').dataset.on!=on){$('#pp').dataset.on=on;$('#pp').innerHTML=on?IC.pause:IC.play;$('#pp').setAttribute('aria-label',on?'إيقاف مؤقت':'تشغيل')}}
function paintReps(){const r=rep(),p=$('#reps');p.innerHTML=`<b>كرر كل آية</b><div class="tabs">${[[1,'مرة'],[3,'٣'],[5,'٥'],[10,'١٠'],[0,'بلا توقف']].map(([n,t])=>`<button data-n="${n}" aria-pressed="${r.n==n}">${t}</button>`).join('')}</div><button id="gap" role="switch" aria-checked="${!!r.gap}"><span><b>وقفة للترديد</b><span class="small">يسكت القارئ بطول الآية عشان تردد بعده</span></span><i></i></button>`;
 const set=x=>{store.set('rep',{...rep(),...x});paintReps();paintBar()};
 p.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>set({n:+b.dataset.n}));$('#gap').onclick=()=>set({gap:r.gap?0:1})}
const pageOf=(s,a)=>Q.find(v=>v.s==s&&v.a==(a||1)).p;
function mark(){view.querySelectorAll('.aya.on').forEach(e=>e.classList.remove('on'));if(!now||whole())return;const e=view.querySelector(`.aya[data-k="${now.s}:${now.a}"]`);if(e){e.classList.add('on');const r=e.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-170)e.scrollIntoView({block:r.height>innerHeight/2?'start':'center',behavior:'smooth'})}return e}
let trail=0; // آخر صفحة تتبعها القارئ: ينتقل معها فقط إذا كان المستخدم واقف عليها
async function follow(){try{await load()}catch{return}if(!now)return;const p=pageOf(now.s,now.a),cur=+(location.hash.match(/^#p-(\d+)/)||[])[1];$('#pw').href='#p-'+p;if(whole())return;
 if(cur&&cur==trail&&cur!=p&&!sheet.open)location.hash='p-'+p;trail=p;mark()}
const qTabs=()=>`<div class="tabs qurra">${QURRA.map((q,i)=>`<button data-q="${i}" aria-pressed="${q==qari()}">${q[0]}</button>`).join('')}</div>`;
const wireQ=()=>view.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{store.set('qari',+b.dataset.q);view.querySelectorAll('[data-q]').forEach(x=>x.setAttribute('aria-pressed',x==b));avail();if(now)start()});
function avail(){const w=whole(),h=$('#lq')?.value.trim()?suraHits($('#lq').value):null;view.querySelectorAll('[data-s]').forEach(b=>{const i=+b.dataset.s;b.hidden=(w&&!w.includes(i))||(h&&!h.includes(i-1))});const n=$('#ln');if(n)n.textContent=w?`المتوفر بصوت ${qari()[0]}: ${ar(w.length)} سورة كاملة.`:''}
function listen(){view.innerHTML=top('الاستماع','اختر القارئ ثم السورة',['quran','المصحف'])+`<div class="in">${qTabs()}<input class="find" id="lq" type="search" placeholder="اسم السورة" aria-label="بحث عن سورة"><p class="small" id="ln" style="padding-top:10px"></p><div id="ls"></div><p class="small" style="padding-block:16px">شغّل السورة ثم اضغط زر التكرار في الشريط عشان تكرر كل آية. يحتاج اتصال بالإنترنت. التلاوات من everyayah.com و archive.org.</p></div>`;wireQ();
 $('#ls').innerHTML=SURAS.map((s,i)=>`<button class="sura" data-s="${i+1}"><i>${ar(i+1)}</i><span><b>${s[0]}</b></span><span class="pi">${IC.play}</span></button>`).join('');
 view.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const n=+b.dataset.s;play(n,n==1||n==9?1:0,1)});
 $('#lq').oninput=avail;avail()}

/* ---------- لوح الآية: تفسير، استماع، علامة، صورة ---------- */
const sheet=$('#sheet'),TF={};
const tafsir=n=>TF[n]?Promise.resolve(TF[n]):fetch(`tafsir/${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>TF[n]=d);
const marks=()=>{const m=store.get('marks',[]);return Array.isArray(m)?m:[]}, marked=(s,a)=>marks().some(x=>x.s==s&&x.a==a);
function setMark(s,a){const on=marked(s,a);store.set('marks',on?marks().filter(x=>x.s!=s||x.a!=a):[{s,a},...marks()]);paintMarks();toast(on?'انحذفت العلامة':'انحفظت العلامة');return!on}
const paintMarks=()=>view.querySelectorAll('.aya').forEach(e=>{const[s,a]=e.dataset.k.split(':');e.classList.toggle('bm',marked(s,a))});
let back0;const shut=()=>{if(!sheet.open)return;sheet.close()};
sheet.addEventListener('close',()=>{view.querySelectorAll('.aya.sel').forEach(e=>e.classList.remove('sel'));back0=null});
sheet.addEventListener('click',e=>{if(e.target==sheet)shut()});
async function ayaSheet(s,a){const v=Q.find(x=>x.s==s&&x.a==a),key=s+':'+a;back0=key;
 sheet.innerHTML=`<div class="sh"><header><b>${SURAS[s-1][0]}، آية ${ar(a)}</b><button id="shx" aria-label="إغلاق">${IC.close}</button></header><p class="ay">${v.t}</p>
 <div class="tools"><button id="sl">${IC.play}استمع</button><button id="sm0" aria-pressed="${marked(s,a)}">${IC.mark}<span>${marked(s,a)?'محفوظة':'علامة'}</span></button><button id="si">${IC.img}صورة</button><button id="ss">${IC.share}شارك</button></div>
 <h2>التفسير الميسر</h2><div id="tf"><p class="small">جارٍ التحميل</p></div>
 <div class="pick"><button class="btn alt" id="sp" ${a==1?'disabled':''}>الآية السابقة</button><button class="btn alt" id="sn" ${a==SURAS[s-1][1]?'disabled':''}>الآية التالية</button></div></div>`;
 if(!sheet.open)sheet.showModal();sheet.firstChild.scrollTop=0;
 view.querySelectorAll('.aya.sel').forEach(e=>e.classList.remove('sel'));const el=view.querySelector(`.aya[data-k="${key}"]`);el?.classList.add('sel');el?.scrollIntoView({block:'start'});
 const ref=`${SURAS[s-1][0]} ${ar(a)}`;
 $('#shx').onclick=shut;$('#sp').onclick=()=>ayaSheet(s,a-1);$('#sn').onclick=()=>ayaSheet(s,a+1);
 $('#sl').onclick=()=>{if(whole()){toast('تلاوة '+qari()[0]+' بالسورة كاملة، غيّر القارئ من صفحة الاستماع');return}shut();trail=pageOf(s,a);play(s,a)};
 $('#sm0').onclick=e=>{const on=setMark(s,a);$('#sm0').setAttribute('aria-pressed',on);$('#sm0 span').textContent=on?'محفوظة':'علامة'};
 $('#si').onclick=()=>{shut();picture(v.t,ref,1)};
 $('#ss').onclick=()=>share(`﴿${v.t}﴾\n[${ref}]${TF[s]?'\n\nالتفسير الميسر: '+TF[s].t[a-1]:''}`);
 const para=t=>t.split('\n').map(x=>`<p>${esc(x)}</p>`).join('');
 try{const d=await tafsir(s);if(back0!=key)return;$('#tf').innerHTML=para(d.t[a-1])+(a==1&&d.i?`<details><summary>عن سورة ${SURAS[s-1][0]}</summary>${para(d.i)}</details>`:'')}catch{if(back0==key)$('#tf').innerHTML='<p>تعذّر تحميل التفسير، تأكد من الاتصال.</p>'}}
async function marksPage(){view.innerHTML=top('علاماتي','الآيات اللي حفظتها في هذا الجوال',['quran','المصحف'])+'<div class="in" id="mk"><p class="small" style="padding:20px 0">جارٍ التحميل</p></div>';
 try{await load()}catch{if($('#mk'))$('#mk').innerHTML='<p style="padding:20px 0">تعذّر تحميل المصحف، تأكد من الاتصال.</p>';return}if(!$('#mk'))return;
 const m=marks();$('#mk').innerHTML=m.length?m.map(x=>{const v=Q.find(q=>q.s==x.s&&q.a==x.a);return v?`<div class="zikr"><a href="#p-${v.p}-${v.s}-${v.a}"><p class="ay clip">${v.t}</p><p class="small">${SURAS[v.s-1][0]} ${ar(v.a)}، صفحة ${ar(v.p)}</p></a><div class="foot"><span></span><span class="acts"><button data-um="${v.s}:${v.a}">احذف</button></span></div></div>`:''}).join(''):'<p style="padding:24px 0">ما حفظت علامات للحين. افتح أي صفحة في المصحف، واضغط على الآية، ثم «علامة».</p>';
 view.querySelectorAll('[data-um]').forEach(b=>b.onclick=()=>{setMark(...b.dataset.um.split(':').map(Number));marksPage()})}

/* ---------- صورة للمشاركة ---------- */
const SKINS=[['#6e4528','#ffffff','#ffd479'],['#14213f','#ffffff','#ffd479'],['#1f5f3c','#ffffff','#ffe3a1'],['#ffffff','#2a1a10','#6e4528']];
async function draw(text,ref,quran,skin,story,by){const[bg,ink,acc]=SKINS[skin],W=1080,c=document.createElement('canvas'),x=c.getContext('2d'),F=quran?'Q':'Amiri';
 await Promise.all([document.fonts.load('60px '+F,text),document.fonts.load('700 50px Amiri','م'),document.fonts.load('600 32px Readex','م')]);
 const wrap=(t,w)=>t.split('\n').flatMap(p=>{const o=[];let l='';for(const k of p.split(' ').filter(Boolean)){const n=l?l+' '+k:k;if(l&&x.measureText(n).width>w){o.push(l);l=k}else l=n}if(l)o.push(l);return o});
 const lh=quran?2.15:1.9;let size=84,lines;do{size-=4;x.font=`${size}px ${F}`;lines=wrap(text,W-150)}while(size>40&&lines.length*size*lh>(story?900:760));
 const th=lines.length*size*lh,pad=story?170:0,H=Math.max(story?1920:1350,Math.ceil(th+590+2*pad));c.width=W;c.height=H;
 x.fillStyle=bg;x.fillRect(0,0,W,H);x.direction='rtl';x.textAlign='center';x.textBaseline='middle';
 // شرفات نجدية أعلى الصورة وأسفلها
 const cren=(y,f)=>{x.fillStyle=acc;for(let i=0;i<W;i+=120)for(const[a,w,h]of[[20,80,14],[34,52,28],[48,24,42]])x.fillRect(i+a,f?y-h:y,w,h);x.globalAlpha=1};cren(0,0);cren(H,1);
 x.strokeStyle=acc;x.lineWidth=5;x.lineJoin='round';for(let i=-1;i<2;i++){const cx=W/2+i*84,y=118+pad;x.beginPath();x.moveTo(cx,y);x.lineTo(cx+30,y+54);x.lineTo(cx-30,y+54);x.closePath();x.stroke();if(!i){x.fillStyle=acc;x.fill()}}
 x.fillStyle=ink;x.font=`${size}px ${F}`;const y0=230+pad+(H-590-2*pad-th)/2;lines.forEach((l,i)=>x.fillText(l,W/2,y0+(i+.5)*size*lh));
 x.fillStyle=acc;x.font='600 34px Readex';x.fillText(ref.length>60?ref.slice(0,58)+'…':ref,W/2,y0+th+36);
 const B=H-pad;x.fillRect(W/2-60,B-232,120,3);x.fillStyle=ink;x.font='28px Readex';x.fillText('صدقة جارية عن',W/2,B-194);x.font='700 50px Amiri';x.fillText(CONFIG.name,W/2,B-142,W-120);x.globalAlpha=.9;if(by){x.font='500 31px Readex';x.fillText(by,W/2,B-80,W-160)}else{x.font='26px Readex';x.direction='ltr';x.fillText(CONFIG.site,W/2,B-86)}
 return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(),'image/png'))}
function picture(text,ref,quran){let skin=store.get('skin',0),story=store.get('story',1),by=String(store.get('by','')).slice(0,40),file=null,url,seq=0;if(!SKINS[skin])skin=0;
 sheet.innerHTML=`<div class="sh pic"><header><b>شارك كصورة</b><button id="shx" aria-label="إغلاق">${IC.close}</button></header><img id="pv" alt="معاينة الصورة"><div class="sw">${SKINS.map((k,i)=>`<button data-k="${i}" style="background:${k[0]}" aria-label="لون ${ar(i+1)}"></button>`).join('')}</div><div class="tabs"><button data-z="1">ستوري وسناب</button><button data-z="0">واتساب ومنشور</button></div><input class="find" id="by" maxlength="40" autocomplete="name" placeholder="اسمك، ويطلع أسفل الصورة (اختياري)" aria-label="اسم الناشر"><div class="stick"><button class="btn" id="go1">شارك أو احفظ</button><a class="btn" id="dl" download="sadaqa.png" hidden>احفظ الصورة</a></div><p class="small" id="how1" style="padding-top:10px;text-align:center">من القائمة اختر سناب شات أو واتساب، أو «حفظ الصورة» وتلقاها في ألبومك.</p></div>`;
 const can=(()=>{try{return!!navigator.canShare?.({files:[new File([new Blob(['x'])],'a.png',{type:'image/png'})]})}catch{return false}})();if(!can){$('#go1').hidden=true;$('#how1').hidden=true;$('#dl').hidden=false}
 if(!sheet.open)sheet.showModal();$('#shx').onclick=shut;
 const make=async()=>{const my=++seq;file=null;sheet.querySelectorAll('[data-k]').forEach((b,i)=>b.setAttribute('aria-pressed',i==skin));sheet.querySelectorAll('[data-z]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.z==story));
  try{const b=await draw(text,ref,quran,skin,story,by);if(my!=seq||!$('#pv'))return;file=new File([b],'sadaqa.png',{type:'image/png'});if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);$('#pv').src=url;$('#dl').href=url}catch{toast('تعذّر تجهيز الصورة')}};
 sheet.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{skin=+b.dataset.k;store.set('skin',skin);make()});
 let w;$('#by').value=by;$('#by').oninput=e=>{file=null;by=e.target.value.replace(/\s+/g,' ').trim();store.set('by',by);clearTimeout(w);w=setTimeout(make,300)};$('#by').onkeydown=e=>{if(e.key=='Enter')e.target.blur()};
 sheet.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{story=+b.dataset.z;store.set('story',story);make()});
 $('#go1').onclick=async()=>{if(!file)return toast('لحظة، الصورة تتجهز');if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]})}catch(e){if(e.name!='AbortError')toast('تعذّرت المشاركة، اضغط مطولًا على الصورة واحفظها')}else $('#dl').click()};make()}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-img]');if(!b)return;const z=b.closest('.zikr');picture([...z.querySelectorAll('.t')].map(p=>p.innerText.trim()).join('\n'),z.querySelector('.foot .small')?.textContent||$('h1')?.textContent||'',!!z.querySelector('.ay'))});

/* ---------- ختمة رمضان ---------- */
// تُحفظ: start بداية الخطة، days عدد الأيام، goal عدد الختمات، done الصفحات المقروءة، day وbase بداية ورد اليوم
const noon=(d,n=0)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12), ymd=d=>d.toLocaleDateString('en-CA');
const hMonth=d=>+new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric'}).formatToParts(d).find(x=>x.type=='month').value;
function ramadan(){const t=noon(new Date());let i=0;while(hMonth(noon(t,i))!=9)i++;let n=0;while(hMonth(noon(t,i+n))==9)n++;return{start:noon(t,i),wait:i,days:n}}
const dayNo=(a,b)=>Math.round((noon(b)-noon(a))/864e5), parse=x=>{const[y,m,d]=x.split('-').map(Number);return new Date(y,m-1,d,12)};
const plural=(n,one,two,few,many)=>n==1?one:n==2?two:n%100>=3&&n%100<=10?ar(n)+' '+few:ar(n)+' '+many;
const pagesW=n=>plural(n,'صفحة واحدة','صفحتين','صفحات','صفحة'), daysW=n=>plural(n,'يوم واحد','يومين','أيام','يوم');
function plan(){const k=store.get('khatma',null);if(!k)return null;const now=new Date(),total=604*k.goal,wait=dayNo(now,parse(k.start)),d=Math.max(1,1-wait),left=Math.max(1,k.days-d+1);
 if(wait<=0&&k.day!=ymd(now)){k.day=ymd(now);k.base=k.done;store.set('khatma',k)}
 const base=wait>0?k.done:Math.min(k.base??k.done,k.done),share=Math.ceil((total-base)/left),target=Math.min(total,base+share);
 return{k,total,wait,d,left,share,target,todo:Math.max(0,target-k.done),from:k.done%604+1,to:(target-1)%604+1,over:d>k.days}}
const setDone=n=>{const k=store.get('khatma');k.done=Math.max(0,Math.min(604*k.goal,n));store.set('khatma',k)};
function khatmaLine(){const x=plan();if(!x){const r=ramadan();return r.wait?'باقي على رمضان '+daysW(r.wait):'رمضان مبارك، ابدأ ختمتك'}
 return x.k.done>=x.total?'اكتملت ختمتك، تقبّل الله':x.wait>0?'تبدأ بعد '+daysW(x.wait):x.todo?`وردك اليوم من صفحة ${ar(x.from)} إلى ${ar(x.to)}`:'أتممت ورد اليوم'}
function khatmaCard(){const x=plan(),r=ramadan(),k=x?.k,pc=x?Math.round(k.done/x.total*100):0;
 return`<a class="kcard" href="#khatma"><b>${x?'ختمتك':'اختم المصحف في رمضان'}</b><span>${x?khatmaLine():`اقرأ ${pagesW(Math.ceil(604/r.days))} كل يوم وتختم مع نهاية الشهر. الموقع يحدد لك وردك ويتابع معك.`}</span>${x?`<span class="kbar"><i style="width:${pc}%"></i></span><span>قرأت ${ar(k.done)} من ${ar(x.total)} صفحة</span>`:`<span class="go">${r.wait?'جهّز ختمتك، '+khatmaLine():'ابدأ ختمتك'}</span>`}</a>`}
const HOW=`<h2>كيف تمشي الختمة؟</h2><ol class="how"><li><b>اختر عدد الختمات</b>والموقع يقسم صفحات المصحف على أيام رمضان.</li><li><b>اقرأ وردك كل يوم</b>تفتح الختمة وتلقى من أي صفحة تبدأ ووين توقف.</li><li><b>علّم مكانك</b>اضغط «وصلت هنا» تحت الصفحة اللي وقفت عندها، أو «قرأت ورد اليوم» إذا خلصته كله.</li><li><b>فاتك يوم؟</b>ما يضيع شيء، الباقي يتوزع على الأيام اللي بعده.</li></ol><p class="small" style="padding-block:12px">الختمة شخصية: كل واحد من العائلة يفتحها من جواله ويختم لحاله، وتقدمه محفوظ في جهازه وما يشوفه غيره.</p>`;
function khatma(){const x=plan(),r=ramadan();let goal=1;
 if(!x){view.innerHTML=top('ختمة رمضان',r.wait?`باقي على رمضان ${daysW(r.wait)} تقريبًا`:'رمضان مبارك')+`<div class="in"><h2>كم ختمة تنوي؟</h2><div class="tabs">${[1,2,3].map(g=>`<button data-g="${g}">${['ختمة','ختمتين','ثلاث'][g-1]}</button>`).join('')}</div><p class="wird" id="each"></p><div class="home"><button class="btn" id="ram">${r.wait?'جهّز ختمة رمضان':'ابدأ ختمة رمضان'}</button>${r.wait?'<button class="btn alt" id="now">ابدأ ختمة ٣٠ يوم من اليوم</button>':''}<p class="small">الموعد حسب تقويم أم القرى، وقد يتغير يوم مع الرؤية.</p></div>${HOW}</div>`;
  const draw=()=>{view.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g==goal));const n=Math.ceil(604*goal/r.days);$('#each').innerHTML=`<b>${pagesW(n)}</b>كل يوم، يعني ${pagesW(Math.ceil(n/5))} تقريبًا بعد كل صلاة`};
  view.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{goal=+b.dataset.g;draw()});
  const go=(start,days)=>{store.set('khatma',{start:ymd(start),days,goal,done:0});khatma();scrollTo(0,0)};
  $('#ram').onclick=()=>go(r.start,r.days);if($('#now'))$('#now').onclick=()=>go(new Date(),30);return draw()}
 const{k}=x,fin=k.done>=x.total,pos=fin?604:k.done%604,round=Math.min(k.goal,Math.floor(k.done/604)+1);
 const big=fin?'<b>اكتملت الختمة</b>تقبّل الله منك، ولا تنسَ الوالد وذريته من دعائك':x.wait>0?`<b>${daysW(x.wait)}</b>وتبدأ ختمتك، ووردك ${pagesW(x.share)} كل يوم`:x.todo?`<b>${pagesW(x.todo)}</b>من صفحة ${ar(x.from)} (${suraAt(x.from)}) إلى صفحة ${ar(x.to)} (${suraAt(x.to)})`:'<b>أتممت ورد اليوم</b>موعدك بكرة إن شاء الله';
 view.innerHTML=top('ختمتك',x.wait>0||fin?'':x.over?'انتهت أيام الخطة، وباقي لك تكمل':`اليوم ${ar(x.d)} من ${ar(k.days)}`)+`<div class="in"><p class="wird">${big}</p><div class="home">
 ${fin?'<a class="btn" href="#dua">ادعُ لهم</a>':x.wait>0?'<button class="btn alt" id="early">ابدأ من اليوم</button>':`<a class="btn" href="#p-${x.from}">اقرأ من صفحة ${ar(x.from)}</a>${x.todo?'<button class="btn alt" id="did">قرأت ورد اليوم</button>':''}`}</div>
 <h2>${k.goal>1?`الختمة ${ar(round)} من ${ar(k.goal)}`:'الأجزاء'}</h2><div class="juz">${JUZ.map((p,i)=>{const end=(JUZ[i+1]||605)-1;return`<a href="#p-${p}" class="${pos>=end?'on':pos>=p?'next':''}" aria-label="الجزء ${ar(i+1)}${pos>=end?'، مقروء':''}"><svg viewBox="0 0 100 88" aria-hidden="true"><path class="hole" d="M50 6L94 82H6z"/></svg>${ar(i+1)}</a>`}).join('')}</div>
 <p class="small" style="text-align:center;padding:14px 0">قرأت ${ar(k.done)} من ${ar(x.total)} صفحة</p>
 <div class="pick"><button class="btn alt" id="undo" ${k.prev==null?'disabled style="opacity:.4"':''}>تراجع</button><button class="btn alt" id="del">خطة جديدة</button></div>${HOW}</div>`;
 const save=n=>{const c=store.get('khatma');c.prev=c.done;store.set('khatma',c);setDone(n);khatma()};
 if($('#did'))$('#did').onclick=()=>{save(x.target);toast('تقبّل الله منك')};
 if($('#early'))$('#early').onclick=()=>{store.set('khatma',{...k,start:ymd(new Date()),days:30});khatma()};
 $('#undo').onclick=()=>{const c=store.get('khatma');c.done=c.prev;delete c.prev;store.set('khatma',c);khatma()};
 let sure=0;$('#del').onclick=e=>{if(!sure){sure=1;e.target.textContent='اضغط للتأكيد';return}store.set('khatma',null);khatma();scrollTo(0,0)}}

/* ---------- صفحة الصلاة والقبلة ---------- */
let onTurn;function prayer(){const s=state(),q=adhan.Qibla(new adhan.Coordinates(s.pl.lat,s.pl.lon));
 view.innerHTML=top('أوقات الصلاة',hijri(s.now,s.pl.tz))+`<div class="in"><div class="pick"><select id="city" aria-label="المدينة">${s.pl.name=='موقعك الحالي'?'<option>موقعك الحالي</option>':''}${Object.keys(CITIES).map(c=>`<option${c==s.pl.name?' selected':''}>${c}</option>`).join('')}</select><button class="btn alt" id="loc">حدد موقعي</button></div>
 <div class="times">${Object.keys(NAMES).map(k=>`<div class="${k==s.next?'next':''}"><span>${NAMES[k]}${k==s.next?' <span id="count" style="font-size:15px"></span>':''}</span><span>${clock(k==s.next?s.at:s.t[k],s.pl.tz)}</span></div>`).join('')}</div>
 <p class="small" style="padding-top:12px">محسوبة بطريقة أم القرى، وقد تفرق دقيقة أو دقيقتين عن أذان مسجدك.</p>
 <h2>اتجاه القبلة</h2><p id="qt">${ar(Math.round(q))} درجة من الشمال باتجاه عقارب الساعة</p>
 <svg class="dial" viewBox="0 0 300 300" role="img" aria-label="بوصلة القبلة"><path d="M150 2l9 15h-18z" fill="var(--ink)"/><g id="rose"><circle cx="150" cy="150" r="126" fill="var(--card)" stroke="var(--line)" stroke-width="2"/><text x="150" y="52">ش</text><text x="150" y="264">ج</text><text x="256" y="155">ق</text><text x="44" y="155">غ</text><g transform="rotate(${q} 150 150)"><path d="M150 150V70" stroke="var(--palm)" stroke-width="6" stroke-linecap="round"/><path d="M150 56l16 26h-32z" fill="var(--palm)"/><rect x="138" y="26" width="24" height="24" rx="2" fill="var(--ink)"/><path d="M138 34h24" stroke="var(--lamp)" stroke-width="3"/></g><circle cx="150" cy="150" r="8" fill="var(--palm)"/></g></svg>
 <button class="btn" id="comp">شغّل البوصلة</button><p class="small" style="padding-block:12px">امسك الجوال بشكل مستوٍ وابعده عن المعادن. لف لين يصير رمز الكعبة تحت السهم العلوي.</p></div>`;
 $('#city').onchange=e=>{if(CITIES[e.target.value]){store.set('place',{city:e.target.value});prayer()}};
 $('#loc').onclick=()=>{if(!navigator.geolocation)return toast('الموقع غير متاح في هذا المتصفح');toast('جارٍ تحديد موقعك');navigator.geolocation.getCurrentPosition(p=>{store.set('place',{lat:+p.coords.latitude.toFixed(3),lon:+p.coords.longitude.toFixed(3)});if(location.hash=='#prayer')prayer()},()=>toast('ما قدرنا نحدد موقعك، اختر مدينتك من القائمة'),{timeout:12000,maximumAge:6e5})};
 $('#comp').onclick=async()=>{const D=self.DeviceOrientationEvent;if(!D)return toast('جهازك ما يدعم البوصلة');
  try{if(D.requestPermission&&await D.requestPermission()!='granted')return toast('اسمح باستخدام الحركة عشان تشتغل البوصلة')}catch{return toast('البوصلة غير متاحة هنا')}
  stop();let got=0,rot=0;onTurn=e=>{const h=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?360-e.alpha:null);if(h==null||!$('#rose'))return;got=1;
   rot+=((-h-rot)%360+540)%360-180;$('#rose').style.transform=`rotate(${rot}deg)`;const diff=Math.abs(((q-h)%360+540)%360-180);$('#qt').textContent=diff<4?'أنت باتجاه القبلة':ar(Math.round(diff))+' درجة وتوصل لاتجاه القبلة'};
  addEventListener('deviceorientationabsolute',onTurn);addEventListener('deviceorientation',onTurn);setTimeout(()=>{if(!got&&onTurn)toast('ما وصلت قراءة من البوصلة')},2500)};
 tick(()=>{const n=state();if(n.next!=s.next)return prayer();$('#count').textContent=left(n.at-n.now)})}
const stop=()=>{if(onTurn){removeEventListener('deviceorientationabsolute',onTurn);removeEventListener('deviceorientation',onTurn);onTurn=null}};

/* ---------- الأدعية ---------- */
function dua(){view.innerHTML=top('الأدعية',`لـ${esc(CONFIG.name)} وذريته`)+`<div class="in">${DUAS.map((g,i)=>`<h2>${g.h}</h2>`+g.items.map((z,j)=>`<div class="zikr">${body(z)}<div class="foot"><span class="small">${z.s}</span><span class="acts"><button data-img>صورة</button><button data-c="${i}.${j}">شارك</button></span></div></div>`).join('')).join('')}</div>`;
 view.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const[i,j]=b.dataset.c.split('.'),z=DUAS[i].items[j];share((z.v?VERSES[z.v]:z.t)+'\n('+z.s+')')})}

/* ---------- التنقل ---------- */
function route(){shut();const h=decodeURIComponent(location.hash.slice(1))||'home';clearInterval(timer);stop();
 const sec=h.startsWith('p-')||h=='quran'||h=='khatma'||h=='listen'||h=='marks'?'quran':h.startsWith('adhkar')||h.startsWith('hisn')||h=='tasbih'?'adhkar':h=='prayer'||h=='dua'?h:'home';
 document.querySelectorAll('#nav a').forEach(a=>a.hash=='#'+sec?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 scrollTo(0,0);
 if(h.startsWith('p-'))page(h);else if(h.startsWith('adhkar-'))zikrSet(h.slice(7));else if(h.startsWith('hisn-'))hisnPage(+h.slice(5));else({home,marks:marksPage,listen,hisn,ask,admin,friday,khatma,quran,adhkar,tasbih,prayer,dua}[h]||home)()}
addEventListener('hashchange',route);route();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&['','#home','#prayer'].includes(location.hash)&&!$('#all')?.value)route()});
if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
