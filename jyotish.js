/* =====================================================
   भाग 2/3 — jyotish.js
   ज्योतिषीय गणना: ग्रह, लग्न, दशा, पंचांग, गोचर
   ===================================================== */
const rad=Math.PI/180,deg=180/Math.PI;
const norm=x=>((x%360)+360)%360;
const sind=x=>Math.sin(x*rad),cosd=x=>Math.cos(x*rad);

/* ---------- आधार डेटा (हिंदी) ---------- */
const NAMES=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const HN={Sun:'सूर्य',Moon:'चंद्र',Mars:'मंगल',Mercury:'बुध',Jupiter:'गुरु',Venus:'शुक्र',Saturn:'शनि',Rahu:'राहु',Ketu:'केतु'};
const AB={Sun:'सू',Moon:'चं',Mars:'मं',Mercury:'बु',Jupiter:'गु',Venus:'शु',Saturn:'श',Rahu:'रा',Ketu:'के'};
const RASHI=['मेष','वृषभ','मिथुन','कर्क','सिंह','कन्या','तुला','वृश्चिक','धनु','मकर','कुंभ','मीन'];
const RLORD=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const NAK=['अश्विनी','भरणी','कृत्तिका','रोहिणी','मृगशिरा','आर्द्रा','पुनर्वसु','पुष्य','आश्लेषा','मघा','पूर्वाफाल्गुनी','उत्तराफाल्गुनी','हस्त','चित्रा','स्वाति','विशाखा','अनुराधा','ज्येष्ठा','मूल','पूर्वाषाढ़ा','उत्तराषाढ़ा','श्रवण','धनिष्ठा','शतभिषा','पूर्वभाद्रपद','उत्तरभाद्रपद','रेवती'];

const TRAIT=[
'जोशीला, नेतृत्व करने वाला और जल्दी निर्णय लेने वाला; क्रोध और जल्दबाज़ी पर ध्यान रखें',
'स्थिर, व्यावहारिक, आराम और सुंदरता पसंद करने वाला; कभी-कभी ज़िद्दी',
'जिज्ञासु, बातचीत में तेज़, सीखने वाला; मन चंचल हो सकता है',
'भावुक, देखभाल करने वाला, परिवार से जुड़ा; मन में उतार-चढ़ाव संभव',
'आत्मविश्वासी, सम्मान चाहने वाला, उदार हृदय; अहंकार पर नज़र रखें',
'विश्लेषणात्मक, परिश्रमी, बारीकी पर ध्यान देने वाला; अधिक चिंता और आत्म-आलोचना से बचें',
'संतुलित, कूटनीतिक, कला और रिश्तों को महत्त्व देने वाला; निर्णय में देरी',
'गहरा, तीव्र, शोधप्रिय और दृढ़ निश्चयी; संदेह या दबा हुआ क्रोध',
'आशावादी, ज्ञान और यात्रा प्रेमी, ईमानदार; कभी-कभी लापरवाही',
'अनुशासित, महत्वाकांक्षी, धीमी पर पक्की प्रगति; कभी-कभी अत्यधिक गंभीर',
'स्वतंत्र, अलग सोच वाला, समाज से जुड़ा; कभी-कभी अलग-थलग',
'दयालु, सहज-बोध वाला, रचनात्मक और आध्यात्मिक; भ्रम या पलायन से बचें'];

const DL=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'];
const DY=[7,20,6,10,7,18,16,19,17];
const DTXT={
Sun:'अधिकार, करियर में पहचान, पिता/सरकार से जुड़े विषय; अहंकार और स्वास्थ्य पर ध्यान',
Moon:'मन, घर, माता और भावनाओं का समय; मन के उतार-चढ़ाव के साथ भावनात्मक विकास',
Mars:'ऊर्जा, कर्म, संपत्ति/ज़मीन; क्रोध और जल्दबाज़ी से बचें',
Rahu:'महत्वाकांक्षा, तकनीक/विदेश, अचानक बदलाव; भ्रम और शॉर्टकट से सावधान',
Jupiter:'ज्ञान, वृद्धि, शिक्षा, भाग्य; आमतौर पर शुभ फल देने वाला समय',
Saturn:'मेहनत, ज़िम्मेदारी, देर से मिलने वाले फल; अनुशासन ज़रूरी',
Mercury:'व्यापार, संवाद, पढ़ाई और कौशल; मानसिक बेचैनी',
Ketu:'वैराग्य, अध्यात्म, अलगाव; अचानक हानि या उलझन का एहसास',
Venus:'रिश्ते, सुख-सुविधा, कला, आराम; अति-भोग से बचें'};

/* पंचांग के नाम */
const TITHI=['प्रतिपदा','द्वितीया','तृतीया','चतुर्थी','पंचमी','षष्ठी','सप्तमी','अष्टमी','नवमी','दशमी','एकादशी','द्वादशी','त्रयोदशी','चतुर्दशी'];
const YOGA=['विष्कुंभ','प्रीति','आयुष्मान','सौभाग्य','शोभन','अतिगंड','सुकर्मा','धृति','शूल','गंड','वृद्धि','ध्रुव','व्याघात','हर्षण','वज्र','सिद्धि','व्यतीपात','वरीयान','परिघ','शिव','सिद्ध','साध्य','शुभ','शुक्ल','ब्रह्म','ऐंद्र','वैधृति'];
const KAR_REP=['बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि (भद्रा)'];
const VARA=['रविवार','सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार'];

/* ---------- खगोल गणित (Schlyter कक्षीय तत्व, भूकेंद्रीय) ---------- */
function EL(n,d){switch(n){
case 'Sun':return{N:0,i:0,w:282.9404+4.70935e-5*d,a:1,e:0.016709-1.151e-9*d,M:356.047+0.9856002585*d};
case 'Moon':return{N:125.1228-0.0529538083*d,i:5.1454,w:318.0634+0.1643573223*d,a:60.2666,e:0.0549,M:115.3654+13.0649929509*d};
case 'Mercury':return{N:48.3313+3.24587e-5*d,i:7.0047+5e-8*d,w:29.1241+1.01444e-5*d,a:0.387098,e:0.205635+5.59e-10*d,M:168.6562+4.0923344368*d};
case 'Venus':return{N:76.6799+2.4659e-5*d,i:3.3946+2.75e-8*d,w:54.891+1.38374e-5*d,a:0.72333,e:0.006773-1.302e-9*d,M:48.0052+1.6021302244*d};
case 'Mars':return{N:49.5574+2.11081e-5*d,i:1.8497-1.78e-8*d,w:286.5016+2.92961e-5*d,a:1.523688,e:0.093405+2.516e-9*d,M:18.6021+0.5240207766*d};
case 'Jupiter':return{N:100.4542+2.76854e-5*d,i:1.303-1.557e-7*d,w:273.8777+1.64505e-5*d,a:5.20256,e:0.048498+4.469e-9*d,M:19.895+0.0830853001*d};
case 'Saturn':return{N:113.6634+2.3898e-5*d,i:2.4886-1.081e-7*d,w:339.3939+2.97661e-5*d,a:9.55475,e:0.055546-9.499e-9*d,M:316.967+0.0334442282*d};
}}
function kepler(M,e){
  let E=M+e*deg*sind(M)*(1+e*cosd(M));
  for(let k=0;k<12;k++){const dE=(E-e*deg*sind(E)-M)/(1-e*cosd(E));E-=dE;if(Math.abs(dE)<1e-9)break;}
  return E;
}
function helio(el){
  const E=kepler(norm(el.M),el.e);
  const xv=el.a*(cosd(E)-el.e),yv=el.a*Math.sqrt(1-el.e*el.e)*sind(E);
  const v=Math.atan2(yv,xv)*deg,r=Math.hypot(xv,yv),vw=v+el.w;
  const x=r*(cosd(el.N)*cosd(vw)-sind(el.N)*sind(vw)*cosd(el.i));
  const y=r*(sind(el.N)*cosd(vw)+cosd(el.N)*sind(vw)*cosd(el.i));
  const z=r*sind(vw)*sind(el.i);
  return{lon:norm(Math.atan2(y,x)*deg),lat:Math.atan2(z,Math.hypot(x,y))*deg,r};
}
function trop(n,jd){
  const d=jd-2451543.5;
  if(n=='Rahu')return norm(125.1228-0.0529538083*d);
  if(n=='Ketu')return norm(125.1228-0.0529538083*d+180);
  const S=helio(EL('Sun',d));
  if(n=='Sun')return S.lon;
  if(n=='Moon'){
    const e=EL('Moon',d),s=EL('Sun',d),m=helio(e);
    const Ms=s.M,Mm=e.M,Ls=Ms+s.w,Lm=Mm+e.w+e.N,D=Lm-Ls,F=Lm-e.N;
    const p=-1.274*sind(Mm-2*D)+0.658*sind(2*D)-0.186*sind(Ms)-0.059*sind(2*Mm-2*D)
      -0.057*sind(Mm-2*D+Ms)+0.053*sind(Mm+2*D)+0.046*sind(2*D-Ms)+0.041*sind(Mm-Ms)
      -0.035*sind(D)-0.031*sind(Mm+Ms)-0.015*sind(2*F-2*D)+0.011*sind(Mm-4*D);
    return norm(m.lon+p);
  }
  const h=helio(EL(n,d));let dl=0,db=0;
  if(n=='Jupiter'||n=='Saturn'){
    const Mj=EL('Jupiter',d).M,Ms=EL('Saturn',d).M;
    if(n=='Jupiter')dl=-0.332*sind(2*Mj-5*Ms-67.6)-0.056*sind(2*Mj-2*Ms+21)+0.042*sind(3*Mj-5*Ms+21)
      -0.036*sind(Mj-2*Ms)+0.022*cosd(Mj-Ms)+0.023*sind(2*Mj-3*Ms+52)-0.016*sind(Mj-5*Ms-69);
    else{dl=0.812*sind(2*Mj-5*Ms-67.6)-0.229*cosd(2*Mj-4*Ms-2)+0.119*sind(Mj-2*Ms-3)
      +0.046*sind(2*Mj-6*Ms-69)+0.014*sind(Mj-3*Ms+32);
      db=-0.02*cosd(2*Mj-4*Ms-2)+0.018*sind(2*Mj-6*Ms-49);}
  }
  const lo=h.lon+dl,la=h.lat+db;
  const xg=h.r*cosd(lo)*cosd(la)+S.r*cosd(S.lon),yg=h.r*sind(lo)*cosd(la)+S.r*sind(S.lon);
  return norm(Math.atan2(yg,xg)*deg);
}
const ayan=jd=>23.853+(jd-2451545)/365.25*0.0139689;
function ascTrop(jd,lat,lon){
  const d=jd-2451543.5,eps=23.4393-3.563e-7*d;
  const lst=norm(280.46061837+360.98564736629*(jd-2451545)+lon);
  return norm(Math.atan2(cosd(lst),-(sind(lst)*cosd(eps)+Math.tan(lat*rad)*sind(eps)))*deg);
}

/* ---------- विंशोत्तरी दशा ---------- */
function dashas(moon,bjd){
  const w=360/27,idx=Math.floor(moon/w)%9,frac=(moon%w)/w;
  let s=bjd-frac*DY[idx]*365.25;const out=[];
  for(let k=0;k<9;k++){const i=(idx+k)%9,e=s+DY[i]*365.25;out.push({lord:DL[i],start:s,end:e});s=e;}
  return out;
}
function antar(md){
  const i=DL.indexOf(md.lord);let s=md.start;const out=[];
  for(let k=0;k<9;k++){const j=(i+k)%9,e=s+DY[i]*DY[j]/120*365.25;out.push({lord:DL[j],start:s,end:e});s=e;}
  return out;
}

/* ---------- सहायक ---------- */
const dmy=jd=>{
  const d=new Date((jd-2440587.5)*864e5);
  return String(d.getUTCDate()).padStart(2,'0')+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+d.getUTCFullYear();
};
const fd=x=>Math.floor(x)+'°'+String(Math.floor((x%1)*60)).padStart(2,'0')+'′';
const isR=p=>p.retro&&p.n!=='Rahu'&&p.n!=='Ketu';

/* ---------- पंचांग (जन्म के समय) ---------- */
function panchang(sunSid,moonSid,Y,Mo,Dd){
  const diff=norm(moonSid-sunSid);
  const t=Math.floor(diff/12);                       // 0..29
  const paksha=t<15?'शुक्ल पक्ष':'कृष्ण पक्ष';
  let tithi=TITHI[t%15]||'';
  if(t===14)tithi='पूर्णिमा';
  if(t===29)tithi='अमावस्या';
  const yoga=YOGA[Math.floor(norm(sunSid+moonSid)/(360/27))%27];
  const k=Math.floor(diff/6);                        // 0..59
  let karana;
  if(k===0)karana='किंस्तुघ्न';
  else if(k>=57)karana=['शकुनि','चतुष्पद','नाग'][k-57];
  else karana=KAR_REP[(k-1)%7];
  const vara=VARA[new Date(Date.UTC(Y,Mo-1,Dd)).getUTCDay()];
  return{tithi,paksha,yoga,karana,vara};
}

/* ---------- साढ़ेसाती / ढैया ---------- */
function sadeSati(moonSign,satSign){
  const d=(satSign-moonSign+12)%12;
  if(d===11)return{on:true,t:'साढ़ेसाती — पहला चरण',s:'शनि आपकी चंद्र राशि से बारहवें भाव में गोचर कर रहा है।'};
  if(d===0)return{on:true,t:'साढ़ेसाती — दूसरा चरण',s:'शनि आपकी चंद्र राशि में ही गोचर कर रहा है।'};
  if(d===1)return{on:true,t:'साढ़ेसाती — तीसरा चरण',s:'शनि आपकी चंद्र राशि से दूसरे भाव में गोचर कर रहा है।'};
  if(d===3)return{on:true,t:'शनि की ढैया',s:'शनि आपकी चंद्र राशि से चौथे भाव में गोचर कर रहा है।'};
  if(d===7)return{on:true,t:'शनि की ढैया',s:'शनि आपकी चंद्र राशि से आठवें भाव में गोचर कर रहा है।'};
  return{on:false,t:'साढ़ेसाती / ढैया नहीं',s:'वर्तमान में शनि का गोचर इन स्थितियों में नहीं है।'};
}

/* ---------- मुख्य गणना ---------- */
function computeKundli(dob,tob,lat,lon,tz){
  const [Y,Mo,Dd]=dob.split('-').map(Number),[h,mi]=tob.split(':').map(Number);
  const jd=Date.UTC(Y,Mo-1,Dd,h,mi)/864e5+2440587.5-tz/24;
  const ay=ayan(jd),lag=norm(ascTrop(jd,lat,lon)-ay),ls=Math.floor(lag/30);

  const P=NAMES.map(n=>{
    const sid=norm(trop(n,jd)-ay);
    let retro=(n=='Rahu'||n=='Ketu');
    if(['Mercury','Venus','Mars','Jupiter','Saturn'].includes(n)){
      let dl=trop(n,jd+0.5)-trop(n,jd-0.5);dl=((dl+540)%360)-180;retro=dl<0;
    }
    return{n,sid,sign:Math.floor(sid/30),deg:sid%30,nk:Math.floor(sid/(360/27)),pada:Math.floor((sid%(360/27))/(360/108))+1,retro};
  });
  P.forEach(p=>p.house=(p.sign-ls+12)%12+1);

  const sun=P[0],moon=P[1],mars=P[2];
  const ds=dashas(moon.sid,jd),now=Date.now()/864e5+2440587.5;
  const cur=ds.find(x=>now>=x.start&&now<x.end)||ds[0];
  const adl=antar(cur);
  const ad=adl.find(x=>now>=x.start&&now<x.end)||adl[0];
  const pan=panchang(sun.sid,moon.sid,Y,Mo,Dd);

  const ayNow=ayan(now);
  const tr=NAMES.map(n=>{const sid=norm(trop(n,now)-ayNow);return{n,sign:Math.floor(sid/30),deg:sid%30};});

  return{jd,now,ay,lag,ls,P,sun,moon,ds,cur,adl,ad,pan,tr,
    sade:sadeSati(moon.sign,tr[6].sign),
    marsHouse:mars.house,mangal:[1,4,7,8,12].includes(mars.house)};
}
