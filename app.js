/* =====================================================
   भाग 3/3 — app.js
   इंटरफ़ेस, चार्ट, टैब, एआई विश्लेषण, साझा करना
   ===================================================== */
const $=id=>document.getElementById(id);
const MODEL='claude-sonnet-5-5';

// 👉 अपना व्हाट्सऐप नंबर देश कोड के साथ लिखें (+ या खाली जगह के बिना), जैसे '919876543210'
// ध्यान: केवल XXXXXXXXXX हटाकर नंबर लिखें; दोनों ओर के ' चिह्न रहने दें।
const WA_NUMBER='91XXXXXXXXXX';

let KD=null,CHART='north',_tt;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- संदेश (alert की जगह) ---------- */
function toast(m,err){
  const t=$('toast');
  t.textContent=m;
  t.className=err?'err':'';
  t.style.display='block';
  clearTimeout(_tt);
  _tt=setTimeout(()=>{t.style.display='none'},7000);
}

function openWA(){
  if(!/^\d{10,15}$/.test(WA_NUMBER))return toast('डेवलपर नोट: app.js में WA_NUMBER की जगह अपना असली व्हाट्सऐप नंबर लिखें।',true);
  const url='https://wa.me/'+WA_NUMBER+'?text='+encodeURIComponent('नमस्ते, मुझे एआई ज्योतिष ऐप से कुंडली के बारे में परामर्श लेना है');
  const a=document.createElement('a');
  a.href=url;a.target='_blank';a.rel='noopener';
  document.body.appendChild(a);a.click();a.remove();
}

function toggleModal(show){
  $('legalModal').style.display=show?'block':'none';
}
$('legalModal').addEventListener('click',e=>{if(e.target.id==='legalModal')toggleModal(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleModal(false)});
if(location.hash==='#privacy')toggleModal(true);
window.addEventListener('hashchange',()=>{if(location.hash==='#privacy')toggleModal(true)});

/* ---------- शहर खोज (पहले Nominatim, न चले तो Open-Meteo) ---------- */
async function geocode(q){
  try{
    const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=hi&q='+encodeURIComponent(q));
    if(r.ok){
      const j=await r.json();
      if(j.length)return{lat:+j[0].lat,lon:+j[0].lon,name:String(j[0].display_name).slice(0,90)};
    }
  }catch(e){}
  try{
    const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=hi&format=json&name='+encodeURIComponent(q));
    if(r.ok){
      const j=await r.json();
      if(j.results&&j.results.length){
        const x=j.results[0];
        return{lat:x.latitude,lon:x.longitude,name:[x.name,x.admin1,x.country].filter(Boolean).join(', ')};
      }
    }
  }catch(e){}
  return null;
}

async function findCity(){
  const q=$('city').value.trim();
  if(!q)return toast('पहले शहर का नाम लिखें',true);
  const b=$('cityBtn');b.disabled=true;
  $('cityInfo').textContent='खोज रहा हूँ...';
  try{
    const g=await geocode(q);
    if(!g){
      $('cityInfo').textContent='';
      return toast('शहर नहीं मिला (या इंटरनेट/खोज बंद है)। अक्षांश और देशांतर हाथ से भरें।',true);
    }
    $('lat').value=g.lat.toFixed(4);
    $('lon').value=g.lon.toFixed(4);
    $('cityInfo').textContent='मिला: '+g.name;
  }catch(e){
    $('cityInfo').textContent='';
    toast('त्रुटि: '+e.message,true);
  }finally{
    b.disabled=false;
  }
}

/* ---------- चार्ट ---------- */
function frame(inner){
  return '<svg viewBox="0 0 400 400" role="img" aria-label="कुंडली चार्ट"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1">'
    +'<stop offset="0" stop-color="#f9e7a8"/><stop offset="1" stop-color="#a8761c"/></linearGradient></defs>'+inner+'</svg>';
}
function planetItems(P,test){
  return P.filter(test).map(p=>AB[p.n]+(isR(p)?'*':''));
}

const HP=[[200,100],[100,38],[38,100],[100,200],[38,300],[100,362],[200,300],[300,362],[362,300],[300,200],[362,100],[300,38]];
function northSVG(ls,P){
  let s='<rect x="2" y="2" width="396" height="396" rx="8" fill="rgba(14,9,32,.92)" stroke="url(#gg)" stroke-width="2.5"/>'
   +'<path d="M2 2L398 398M398 2L2 398M200 2L398 200L200 398L2 200Z" fill="none" stroke="url(#gg)" stroke-width="1.6"/>';
  for(let h=1;h<=12;h++){
    const x=HP[h-1][0],y=HP[h-1][1],sign=(ls+h-1)%12+1;
    const items=planetItems(P,p=>p.house==h);
    if(h==1)items.unshift('ल');
    s+='<text class="sn" x="'+x+'" y="'+(y-14)+'" text-anchor="middle">'+sign+'</text>';
    for(let k=0;k<items.length;k+=2)
      s+='<text class="pl" x="'+x+'" y="'+(y+6+(k/2)*17)+'" text-anchor="middle">'+items.slice(k,k+2).join(' ')+'</text>';
  }
  return frame(s);
}

const SPOS=[[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1],[0,0]]; // राशि 0..11 → (स्तंभ, पंक्ति)
function southSVG(ls,P){
  let s='';
  for(let sg=0;sg<12;sg++){
    const x=SPOS[sg][0]*100,y=SPOS[sg][1]*100;
    s+='<rect x="'+x+'" y="'+y+'" width="100" height="100" fill="'+(sg===ls?'rgba(232,194,106,.14)':'rgba(14,9,32,.92)')+'" stroke="url(#gg)" stroke-width="1.6"/>';
    s+='<text class="sn" x="'+(x+8)+'" y="'+(y+16)+'">'+RASHI[sg]+'</text>';
    const items=planetItems(P,p=>p.sign===sg);
    if(sg===ls){
      items.unshift('ल');
      s+='<path d="M'+x+' '+y+'L'+(x+22)+' '+y+'L'+x+' '+(y+22)+'Z" fill="url(#gg)" opacity=".8"/>';
    }
    for(let k=0;k<items.length;k+=2)
      s+='<text class="pl" x="'+(x+50)+'" y="'+(y+44+(k/2)*20)+'" text-anchor="middle">'+items.slice(k,k+2).join(' ')+'</text>';
  }
  s+='<text class="ctr" x="200" y="195" text-anchor="middle" style="font-size:30px">ॐ</text>';
  s+='<text class="sn" x="200" y="222" text-anchor="middle">दक्षिण भारतीय</text>';
  return frame(s);
}

function setChart(style){
  CHART=style;
  if(!KD)return;
  const box=$('chartSvg');
  if(box)box.innerHTML=style==='south'?southSVG(KD.ls,KD.P):northSVG(KD.ls,KD.P);
  const a=$('segN'),b=$('segS');
  if(a)a.classList.toggle('on',style==='north');
  if(b)b.classList.toggle('on',style==='south');
}

function showTab(id){
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.t===id));
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+id));
}

/* ---------- सारांश पाठ (एआई और साझा करने के लिए) ---------- */
function summaryText(K){
  const dd=K.dob.split('-');
  const L=[];
  L.push('नाम: '+(K.name||'-'));
  L.push('जन्म: '+dd[2]+'-'+dd[1]+'-'+dd[0]+' '+K.tob+' (UTC'+(K.tz>=0?'+':'')+K.tz+'), अक्षांश '+K.lat+', देशांतर '+K.lon);
  L.push('अयनांश: लाहिरी '+K.ay.toFixed(3));
  L.push('लग्न: '+RASHI[K.ls]+' '+fd(K.lag%30));
  K.P.forEach(p=>L.push(HN[p.n]+': '+RASHI[p.sign]+' '+fd(p.deg)+', '+NAK[p.nk]+' पद '+p.pada+', भाव '+p.house+(isR(p)?' (वक्री)':'')));
  L.push('पंचांग: '+K.pan.paksha+' '+K.pan.tithi+', योग '+K.pan.yoga+', करण '+K.pan.karana+', वार '+K.pan.vara);
  L.push('विंशोत्तरी: महादशा '+HN[K.cur.lord]+' ('+dmy(Math.max(K.cur.start,K.jd))+' से '+dmy(K.cur.end)+'), अंतर्दशा '+HN[K.ad.lord]+' ('+dmy(K.ad.start)+' से '+dmy(K.ad.end)+')');
  L.push('मंगल: लग्न से भाव '+K.marsHouse+(K.mangal?' (मांगलिक संकेत)':''));
  L.push('वर्तमान शनि गोचर: '+RASHI[K.tr[6].sign]+' राशि — '+K.sade.t);
  return L.join('\n');
}
function shareTextOf(K){
  return (K.name?K.name+' की ':'')+'कुंडली\n'
    +'लग्न: '+RASHI[K.ls]+'\nचंद्र राशि: '+RASHI[K.moon.sign]+'\nनक्षत्र: '+NAK[K.moon.nk]+' (पद '+K.moon.pada+')\n'
    +'तिथि: '+K.pan.paksha+' '+K.pan.tithi+'\n'
    +'चल रही दशा: '+HN[K.cur.lord]+' महादशा / '+HN[K.ad.lord]+' अंतर्दशा';
}

/* ---------- परिणाम पेज बनाना ---------- */
function chip(l,v){return '<div class="chip"><b>'+l+'</b><span>'+v+'</span></div>';}
function pct(now,a,b){return Math.max(0,Math.min(100,(now-a)/(b-a)*100));}

function renderResult(K){
  const nm=K.name?esc(K.name)+' की':'आपकी';
  const tabs=[['chart','🪐 कुंडली'],['planets','📜 ग्रह'],['dasha','⏳ दशा'],['gochar','🌙 गोचर'],['phal','✨ फल'],['ai','🤖 एआई']];
  let h='<div class="tabs" role="tablist">'
    +tabs.map((t,i)=>'<button class="tab'+(i===0?' on':'')+'" data-t="'+t[0]+'" onclick="showTab(\''+t[0]+'\')">'+t[1]+'</button>').join('')
    +'</div>';

  /* 1) कुंडली */
  const chips=[
    chip('लग्न',RASHI[K.ls]+' '+fd(K.lag%30)),
    chip('चंद्र राशि',RASHI[K.moon.sign]),
    chip('जन्म नक्षत्र',NAK[K.moon.nk]+' · पद '+K.moon.pada),
    chip('सूर्य राशि',RASHI[K.sun.sign]),
    chip('तिथि',K.pan.paksha+' · '+K.pan.tithi),
    chip('योग',K.pan.yoga),
    chip('करण',K.pan.karana),
    chip('वार',K.pan.vara)
  ].join('');
  h+='<section class="panel on" id="p-chart">'
    +'<div class="card"><h2 class="sec">🪐 '+nm+' कुंडली</h2>'
    +'<div class="seg"><button id="segN" class="on" onclick="setChart(\'north\')">उत्तर भारतीय</button><button id="segS" onclick="setChart(\'south\')">दक्षिण भारतीय</button></div>'
    +'<div class="chartbox"><div id="chartSvg"></div></div>'
    +'<small>सम-राशि भाव पद्धति। ल = लग्न, * = वक्री। उत्तर भारतीय चार्ट में अंक राशि संख्या है (1 = मेष)।</small></div>'
    +'<div class="card"><h2 class="sec">🔱 जन्म सार</h2><div class="grid">'+chips+'</div>'
    +'<small>वार जन्म की कैलेंडर तिथि के अनुसार है; सूर्योदय से पहले जन्म हो तो पारंपरिक रूप से पिछला वार माना जाता है। तिथि, योग या करण की सीमा के बहुत पास जन्म हो तो थोड़ा अंतर संभव है।</small></div>'
    +'<div class="card"><h2 class="sec">🔥 मांगलिक संकेत</h2>'
    +'<p>लग्न से मंगल भाव '+K.marsHouse+' में स्थित है। '
    +(K.mangal?'पारंपरिक रूप से यह <b>मांगलिक योग</b> का संकेत माना जाता है।':'यह पारंपरिक मांगलिक स्थितियों (भाव 1, 4, 7, 8, 12) में नहीं आता।')+'</p>'
    +'<small>मांगलिक स्थिति का निर्णय चंद्र और शुक्र से भी देखा जाता है और इसके परिहार भी होते हैं; अंतिम निष्कर्ष के लिए किसी विद्वान ज्योतिषी से परामर्श लें।</small></div>'
    +'<div class="card"><button class="btn btn-ghost" style="margin:0" onclick="shareK()">📤 कुंडली सारांश साझा करें</button></div>'
    +'</section>';

  /* 2) ग्रह */
  const prow=K.P.map(p=>'<tr><td><b>'+HN[p.n]+'</b>'+(isR(p)?' (वक्री)':'')+'</td><td>'+RASHI[p.sign]+'</td><td>'+fd(p.deg)+'</td><td>'+NAK[p.nk]+'-'+p.pada+'</td><td>'+p.house+'</td></tr>').join('');
  h+='<section class="panel" id="p-planets"><div class="card"><h2 class="sec">📜 ग्रह स्थिति (निरयन / लाहिरी)</h2>'
    +'<p>लग्न: <b>'+RASHI[K.ls]+' '+fd(K.lag%30)+'</b></p>'
    +'<div class="tw"><table><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>नक्षत्र-पद</th><th>भाव</th></tr>'+prow+'</table></div>'
    +'<small>अयनांश (लाहिरी): '+K.ay.toFixed(3)+'°</small></div></section>';

  /* 3) दशा */
  const pm=pct(K.now,K.cur.start,K.cur.end),pa=pct(K.now,K.ad.start,K.ad.end);
  const drow=K.ds.map((x,i)=>'<tr'+(x===K.cur?' class="curr"':'')+'><td>'+HN[x.lord]+'</td><td>'+dmy(i==0?K.jd:x.start)+'</td><td>'+dmy(x.end)+'</td></tr>').join('');
  const arow=K.adl.map(x=>'<tr'+(x===K.ad?' class="curr"':'')+'><td>'+HN[x.lord]+'</td><td>'+dmy(x.start)+'</td><td>'+dmy(x.end)+'</td></tr>').join('');
  h+='<section class="panel" id="p-dasha">'
    +'<div class="card"><h2 class="sec">⏳ वर्तमान दशा</h2><div class="hl">'
    +'<div>महादशा: <b>'+HN[K.cur.lord]+'</b></div>'
    +'<small style="margin:0">'+dmy(Math.max(K.cur.start,K.jd))+' से '+dmy(K.cur.end)+'</small>'
    +'<div class="bar"><i style="width:'+pm.toFixed(1)+'%"></i></div><small style="margin:0">'+pm.toFixed(0)+'% पूर्ण</small>'
    +'<div style="margin-top:14px">अंतर्दशा: <b>'+HN[K.ad.lord]+'</b></div>'
    +'<small style="margin:0">'+dmy(K.ad.start)+' से '+dmy(K.ad.end)+'</small>'
    +'<div class="bar"><i style="width:'+pa.toFixed(1)+'%"></i></div><small style="margin:0">'+pa.toFixed(0)+'% पूर्ण</small>'
    +'</div></div>'
    +'<div class="card"><h2 class="sec">महादशा क्रम</h2><div class="tw"><table><tr><th>महादशा</th><th>आरंभ</th><th>समाप्त</th></tr>'+drow+'</table></div></div>'
    +'<div class="card"><h2 class="sec">'+HN[K.cur.lord]+' महादशा की अंतर्दशाएँ</h2><div class="tw"><table><tr><th>अंतर्दशा</th><th>आरंभ</th><th>समाप्त</th></tr>'+arow+'</table></div></div>'
    +'</section>';

  /* 4) गोचर */
  const trow=K.tr.map(t=>'<tr><td><b>'+HN[t.n]+'</b></td><td>'+RASHI[t.sign]+'</td><td>'+fd(t.deg)+'</td><td>'+((t.sign-K.moon.sign+12)%12+1)+'</td><td>'+((t.sign-K.ls+12)%12+1)+'</td></tr>').join('');
  h+='<section class="panel" id="p-gochar">'
    +'<div class="card"><h2 class="sec">🌙 वर्तमान गोचर (आज)</h2>'
    +'<div class="tw"><table><tr><th>ग्रह</th><th>राशि</th><th>अंश</th><th>चंद्र से भाव</th><th>लग्न से भाव</th></tr>'+trow+'</table></div>'
    +'<small>गणना आज की तिथि के अनुसार, निरयन (लाहिरी) पद्धति से है।</small></div>'
    +'<div class="card"><h2 class="sec">🪐 साढ़ेसाती / ढैया</h2><div class="hl"><b>'+K.sade.t+'</b><br>'+K.sade.s+'</div>'
    +'<small>साढ़ेसाती तब मानी जाती है जब शनि चंद्र राशि से 12वें, 1ले या 2रे भाव में हो; ढैया तब जब शनि चंद्र राशि से 4थे या 8वें भाव में हो।</small></div>'
    +'</section>';

  /* 5) फल */
  const ll=K.P.find(p=>p.n===RLORD[K.ls]);
  h+='<section class="panel" id="p-phal"><div class="card"><h2 class="sec">✨ सामान्य फल</h2>'
    +'<p><b>लग्न ('+RASHI[K.ls]+'):</b> '+TRAIT[K.ls]+'।</p>'
    +'<p><b>लग्नेश:</b> '+HN[ll.n]+' '+RASHI[ll.sign]+' राशि में, भाव '+ll.house+' में स्थित है।</p>'
    +'<p><b>चंद्र राशि ('+RASHI[K.moon.sign]+'), '+NAK[K.moon.nk]+' नक्षत्र:</b> '+TRAIT[K.moon.sign]+'।</p>'
    +'<p><b>चल रही '+HN[K.cur.lord]+' महादशा:</b> '+DTXT[K.cur.lord]+'।</p>'
    +'<p><b>'+HN[K.ad.lord]+' अंतर्दशा:</b> '+DTXT[K.ad.lord]+'।</p>'
    +'<small>ये सामान्य प्रवृत्तियाँ हैं, किसी एक व्यक्ति की पक्की भविष्यवाणी नहीं।</small></div></section>';

  /* 6) एआई */
  h+='<section class="panel" id="p-ai"><div class="card"><h2 class="sec">🤖 एआई ज्योतिष विश्लेषण</h2>'
    +'<label for="key">Anthropic एपीआई कुंजी (केवल आपके ब्राउज़र में उपयोग होगी)</label>'
    +'<input id="key" type="password" placeholder="sk-ant-..." autocomplete="off">'
    +'<button id="aiBtn" class="btn" onclick="askAI()">🔮 एआई से विस्तृत विश्लेषण लें</button>'
    +'<small>बटन दबाने पर आपकी कुंडली का डेटा Anthropic को भेजा जाता है (गोपनीयता नीति देखें)।</small>'
    +'<div id="ai" aria-live="polite"></div></div></section>';

  return h;
}

/* ---------- कुंडली बनाना ---------- */
function build(){
  try{
    const dob=$('dob').value,tob=$('tob').value;
    const lat=parseFloat($('lat').value),lon=parseFloat($('lon').value),tz=parseFloat($('tz').value);
    if(!dob||!tob)return toast('जन्म तिथि और जन्म समय ज़रूर भरें',true);
    if(isNaN(lat)||isNaN(lon)||lat<-90||lat>90||lon<-180||lon>180)
      return toast('अक्षांश और देशांतर सही भरें (शहर "खोजें" बटन से भी मिल जाते हैं)',true);
    if(isNaN(tz)||tz<-12||tz>14)return toast('समय अंतर सही भरें (भारत के लिए 5.5)',true);

    const K=computeKundli(dob,tob,lat,lon,tz);
    K.name=$('name').value.trim();K.dob=dob;K.tob=tob;K.lat=lat;K.lon=lon;K.tz=tz;
    K.text=summaryText(K);
    KD=K;
    $('out').innerHTML=renderResult(K);
    setChart(CHART);
    $('out').scrollIntoView({behavior:'smooth'});
  }catch(e){
    toast('त्रुटि: '+e.message,true);
  }
}

/* ---------- एआई ---------- */
function md(t){
  return esc(t)
    .replace(/^#{1,6}\s*(.+)$/gm,'<b>$1</b>')
    .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
    .replace(/^\s*[-*]\s+/gm,'• ');
}

async function askAI(){
  const key=$('key').value.trim();
  if(!key)return toast('एपीआई कुंजी भरें',true);
  if(!KD)return toast('पहले कुंडली बनाएँ',true);
  const btn=$('aiBtn'),box=$('ai');
  btn.disabled=true;
  box.style.display='block';
  box.innerHTML='<span class="spin"></span>एआई आपकी कुंडली पढ़ रहा है...';
  try{
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',
      headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:MODEL,max_tokens:1800,
        system:'आप एक अनुभवी वैदिक ज्योतिषी हैं। केवल दिए गए कुंडली डेटा के आधार पर शुद्ध हिंदी (देवनागरी) में विश्लेषण दें: व्यक्तित्व, करियर, रिश्ते, स्वास्थ्य की प्रवृत्तियाँ और चल रही दशा का प्रभाव। डेटा में जो नहीं है उसे न गढ़ें। भाषा सरल रखें, डराने वाली या पक्की भविष्यवाणी वाली बातें न करें, और अंत में एक पंक्ति का स्मरण दें कि यह केवल मार्गदर्शन है।',
        messages:[{role:'user',content:KD.text}]})});
    const j=await r.json();
    if(!r.ok)throw new Error(j.error&&j.error.message?j.error.message:('HTTP '+r.status));
    const t=(j.content||[]).map(c=>c.text||'').join('').trim();
    box.innerHTML=t?md(t):'एआई से खाली उत्तर आया, दोबारा प्रयास करें।';
  }catch(e){
    box.textContent='त्रुटि: '+e.message;
  }finally{
    btn.disabled=false;
  }
}

/* ---------- साझा करना ---------- */
async function shareK(){
  if(!KD)return toast('पहले कुंडली बनाएँ',true);
  const text=shareTextOf(KD)+'\n\n— एआई ज्योतिष';
  try{
    if(navigator.share){await navigator.share({title:'कुंडली',text:text});return;}
    await navigator.clipboard.writeText(text);
    toast('सारांश कॉपी हो गया ✓');
  }catch(e){
    if(e&&e.name==='AbortError')return;
    toast('साझा नहीं हो सका',true);
  }
}

/* ---------- सर्विस वर्कर (PWABuilder के लिए) ---------- */
if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}
