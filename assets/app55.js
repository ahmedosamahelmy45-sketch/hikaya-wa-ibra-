"use strict";
/* ===== إصدار ٥.٥ =====
   ١) زر خلفية فاتحة/داكنة بزخارف إسلامية وأنوار.
   ٢) مواقيت الأذان محسوبة فلكيًا داخل التطبيق، مع إمكانية تشغيل الأذان.
   ٣) المصحف: صفحة واحدة أصلية بطول الشاشة، تقليب بالإصبع يمين وشمال
      من جوه السورة للي بعدها على طول، وعلامة حفظ، وتكبير بطول الشاشة. */

/* ---------- ١) الخلفية الفاتحة والداكنة ---------- */
function currentTheme(){
  return document.documentElement.getAttribute("data-theme")==="dark"?"dark":"light";
}
function applyTheme(t,announce){
  document.documentElement.setAttribute("data-theme",t);
  try{ localStorage.setItem("hikaya-theme",t); }catch(e){}
  var label=t==="dark"?L("الخلفية الفاتحة","Light background"):L("الخلفية الداكنة","Dark background");
  ["btn-theme","btn-theme-menu"].forEach(function(id){
    var b=$(id); if(!b) return;
    var sp=b.querySelector("[data-theme-label]");
    if(sp) sp.textContent=label;
    b.setAttribute("aria-label",label);
    b.setAttribute("aria-pressed",t==="dark"?"true":"false");
  });
  var sub=$("theme-sub");
  if(sub) sub.textContent=t==="dark"
    ?L("الخلفية دلوقتي داكنة بزخارف وأنوار","Dark background with ornaments and lights")
    :L("الخلفية دلوقتي فاتحة بزخارف إسلامية وأنوار","Light background with Islamic ornaments and lights");
  if(announce) toast(t==="dark"
    ?L("بقت الخلفية داكنة بزخارف إسلامية وأنوار.","Dark background with Islamic ornaments and lights.")
    :L("بقت الخلفية فاتحة بزخارف إسلامية وأنوار.","Light background with Islamic ornaments and lights."));
}
(function(){
  var saved=null;
  try{ saved=localStorage.getItem("hikaya-theme"); }catch(e){}
  if(saved!=="dark"&&saved!=="light"){
    saved=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
  }
  applyTheme(saved,false);
  ["btn-theme","btn-theme-menu"].forEach(function(id){
    var b=$(id);
    if(b) b.addEventListener("click",function(){
      applyTheme(currentTheme()==="dark"?"light":"dark",true);
    });
  });
})();

/* ---------- ٢) مواقيت الأذان ---------- */
/* حساب فلكي لمواقيت الصلاة من خط العرض والطول، من غير نت.
   الطريقة الافتراضية هيئة المساحة المصرية، وتقدر تغيرها. */
var PRAYER_METHODS={
  egypt:{name:"الهيئة المصرية العامة للمساحة",en:"Egyptian General Authority",fajr:19.5,isha:17.5},
  makkah:{name:"أم القرى — مكة المكرمة",en:"Umm al-Qura, Makkah",fajr:18.5,isha:90},
  mwl:{name:"رابطة العالم الإسلامي",en:"Muslim World League",fajr:18,isha:17},
  isna:{name:"أمريكا الشمالية ISNA",en:"ISNA (North America)",fajr:15,isha:15},
  karachi:{name:"جامعة العلوم الإسلامية كراتشي",en:"Karachi",fajr:18,isha:18},
  diyanet:{name:"الشؤون الدينية التركية",en:"Diyanet, Turkey",fajr:18,isha:17}
};
var PRAYER_CITIES=[
  {id:"cairo",name:"القاهرة",en:"Cairo",lat:30.0444,lng:31.2357},
  {id:"alex",name:"الإسكندرية",en:"Alexandria",lat:31.2001,lng:29.9187},
  {id:"giza",name:"الجيزة",en:"Giza",lat:30.0131,lng:31.2089},
  {id:"mansoura",name:"المنصورة",en:"Mansoura",lat:31.0409,lng:31.3785},
  {id:"tanta",name:"طنطا",en:"Tanta",lat:30.7865,lng:31.0004},
  {id:"zagazig",name:"الزقازيق",en:"Zagazig",lat:30.5877,lng:31.5020},
  {id:"ismailia",name:"الإسماعيلية",en:"Ismailia",lat:30.5965,lng:32.2715},
  {id:"portsaid",name:"بورسعيد",en:"Port Said",lat:31.2653,lng:32.3019},
  {id:"suez",name:"السويس",en:"Suez",lat:29.9668,lng:32.5498},
  {id:"fayoum",name:"الفيوم",en:"Fayoum",lat:29.3084,lng:30.8428},
  {id:"benisuef",name:"بني سويف",en:"Beni Suef",lat:29.0661,lng:31.0994},
  {id:"minya",name:"المنيا",en:"Minya",lat:28.1099,lng:30.7503},
  {id:"asyut",name:"أسيوط",en:"Asyut",lat:27.1809,lng:31.1837},
  {id:"sohag",name:"سوهاج",en:"Sohag",lat:26.5570,lng:31.6948},
  {id:"qena",name:"قنا",en:"Qena",lat:26.1551,lng:32.7160},
  {id:"luxor",name:"الأقصر",en:"Luxor",lat:25.6872,lng:32.6396},
  {id:"aswan",name:"أسوان",en:"Aswan",lat:24.0889,lng:32.8998},
  {id:"hurghada",name:"الغردقة",en:"Hurghada",lat:27.2579,lng:33.8116},
  {id:"makkah",name:"مكة المكرمة",en:"Makkah",lat:21.4225,lng:39.8262},
  {id:"madina",name:"المدينة المنورة",en:"Madinah",lat:24.4672,lng:39.6111},
  {id:"jerusalem",name:"القدس",en:"Jerusalem",lat:31.7683,lng:35.2137},
  {id:"riyadh",name:"الرياض",en:"Riyadh",lat:24.7136,lng:46.6753},
  {id:"dubai",name:"دبي",en:"Dubai",lat:25.2048,lng:55.2708},
  {id:"kuwait",name:"الكويت",en:"Kuwait City",lat:29.3759,lng:47.9774},
  {id:"amman",name:"عمّان",en:"Amman",lat:31.9454,lng:35.9284},
  {id:"beirut",name:"بيروت",en:"Beirut",lat:33.8938,lng:35.5018},
  {id:"baghdad",name:"بغداد",en:"Baghdad",lat:33.3152,lng:44.3661},
  {id:"khartoum",name:"الخرطوم",en:"Khartoum",lat:15.5007,lng:32.5599},
  {id:"tripoli",name:"طرابلس",en:"Tripoli",lat:32.8966,lng:13.1938},
  {id:"tunis",name:"تونس",en:"Tunis",lat:36.8065,lng:10.1815},
  {id:"algiers",name:"الجزائر",en:"Algiers",lat:36.7538,lng:3.0588},
  {id:"rabat",name:"الرباط",en:"Rabat",lat:34.0209,lng:-6.8416}
];
var CITY_TZ={cairo:"Africa/Cairo",alex:"Africa/Cairo",giza:"Africa/Cairo",mansoura:"Africa/Cairo",tanta:"Africa/Cairo",zagazig:"Africa/Cairo",ismailia:"Africa/Cairo",portsaid:"Africa/Cairo",suez:"Africa/Cairo",fayoum:"Africa/Cairo",benisuef:"Africa/Cairo",minya:"Africa/Cairo",asyut:"Africa/Cairo",sohag:"Africa/Cairo",qena:"Africa/Cairo",luxor:"Africa/Cairo",aswan:"Africa/Cairo",hurghada:"Africa/Cairo",makkah:"Asia/Riyadh",madina:"Asia/Riyadh",jerusalem:"Asia/Jerusalem",riyadh:"Asia/Riyadh",dubai:"Asia/Dubai",kuwait:"Asia/Kuwait",amman:"Asia/Amman",beirut:"Asia/Beirut",baghdad:"Asia/Baghdad",khartoum:"Africa/Khartoum",tripoli:"Africa/Tripoli",tunis:"Africa/Tunis",algiers:"Africa/Algiers",rabat:"Africa/Casablanca"};
PRAYER_CITIES.forEach(function(c){ c.tz=CITY_TZ[c.id]||"Africa/Cairo"; });
function tzOffsetHours(date,timeZone){
  try{
    var parts=new Intl.DateTimeFormat("en-US",{timeZone:timeZone,hourCycle:"h23",
      year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"})
      .formatToParts(date);
    var o={}; parts.forEach(function(p){ o[p.type]=p.value; });
    var asUTC=Date.UTC(+o.year,+o.month-1,+o.day,+o.hour,+o.minute,+o.second);
    return (asUTC-date.getTime())/3600000;
  }catch(e){ return -date.getTimezoneOffset()/60; }
}
var PRAYER_NAMES=[
  {id:"fajr",name:"الفجر",en:"Fajr"},
  {id:"sunrise",name:"الشروق",en:"Sunrise"},
  {id:"dhuhr",name:"الظهر",en:"Dhuhr"},
  {id:"asr",name:"العصر",en:"Asr"},
  {id:"maghrib",name:"المغرب",en:"Maghrib"},
  {id:"isha",name:"العشاء",en:"Isha"}
];
var prayerCfg={city:"cairo",lat:30.0444,lng:31.2357,cityName:"القاهرة",cityEn:"Cairo",
  method:"egypt",asr:1,adhan:false,adhanVoice:"a9",tz:"Africa/Cairo"};
try{
  var _pc=JSON.parse(localStorage.getItem("hikaya-prayer")||"null");
  if(_pc&&typeof _pc==="object"){
    for(var _k in prayerCfg) if(_pc[_k]!==undefined) prayerCfg[_k]=_pc[_k];
  }
}catch(e){}
function savePrayerCfg(){ try{ localStorage.setItem("hikaya-prayer",JSON.stringify(prayerCfg)); }catch(e){} }

function _rad(d){ return d*Math.PI/180; }
function _deg(r){ return r*180/Math.PI; }
function _fixAngle(a){ a=a%360; return a<0?a+360:a; }
function _fixHour(a){ a=a%24; return a<0?a+24:a; }
function _julian(y,m,d){
  if(m<=2){ y-=1; m+=12; }
  var A=Math.floor(y/100), B=2-A+Math.floor(A/4);
  return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5;
}
function _sunPos(jd){
  var D=jd-2451545.0;
  var g=_fixAngle(357.529+0.98560028*D);
  var q=_fixAngle(280.459+0.98564736*D);
  var L=_fixAngle(q+1.915*Math.sin(_rad(g))+0.020*Math.sin(_rad(2*g)));
  var e=23.439-0.00000036*D;
  var RA=_deg(Math.atan2(Math.cos(_rad(e))*Math.sin(_rad(L)),Math.cos(_rad(L))))/15;
  var decl=_deg(Math.asin(Math.sin(_rad(e))*Math.sin(_rad(L))));
  var eqt=q/15-_fixHour(RA);
  return {decl:decl,eqt:eqt};
}
function _hourAngle(angle,lat,decl){
  var c=(Math.sin(_rad(-angle))-Math.sin(_rad(decl))*Math.sin(_rad(lat)))
       /(Math.cos(_rad(decl))*Math.cos(_rad(lat)));
  if(c>1||c<-1) return NaN;
  return _deg(Math.acos(c))/15;
}
function computePrayerTimes(date,lat,lng,methodId,asrFactor,timeZone){
  var m=PRAYER_METHODS[methodId]||PRAYER_METHODS.egypt;
  var jd=_julian(date.getFullYear(),date.getMonth()+1,date.getDate())-lng/(15*24);
  var sp=_sunPos(jd);
  var noon=_fixHour(12-sp.eqt);
  function t(angle,dir){
    var ha=_hourAngle(angle,lat,sp.decl);
    return isNaN(ha)?NaN:noon+dir*ha;
  }
  var fajr=t(m.fajr,-1), sunrise=t(0.833,-1), maghrib=t(0.833,1);
  var isha=(m.isha>30)?maghrib+m.isha/60:t(m.isha,1);
  /* العصر: ظل الشيء مثله (الجمهور ومصر) أو مثليه (الحنفية) */
  var asrAngle=-_deg(Math.atan(1/(asrFactor+Math.tan(_rad(Math.abs(lat-sp.decl))))));
  var asr=t(asrAngle,1);
  /* تحويل من التوقيت الشمسي المحلي إلى توقيت الجهاز */
  var tz=timeZone?tzOffsetHours(date,timeZone):-date.getTimezoneOffset()/60;
  var shift=tz-lng/15;
  function toDate(h){
    if(isNaN(h)) return null;
    var mins=Math.round((h+shift)*60);
    var base=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
    return new Date(base+(mins-tz*60)*60000);
  }
  return {fajr:toDate(fajr),sunrise:toDate(sunrise),dhuhr:toDate(noon),
          asr:toDate(asr),maghrib:toDate(maghrib),isha:toDate(isha)};
}
function fmtTime(d){
  if(!d) return "--:--";
  var h, mm;
  try{
    var parts=new Intl.DateTimeFormat("en-US",{timeZone:prayerCfg.tz||"Africa/Cairo",
      hourCycle:"h23",hour:"2-digit",minute:"2-digit"}).formatToParts(d);
    var o={}; parts.forEach(function(p){ o[p.type]=p.value; });
    h=parseInt(o.hour,10)%24; mm=parseInt(o.minute,10);
  }catch(e){ h=d.getHours(); mm=d.getMinutes(); }
  var ap=h>=12?L("م","PM"):L("ص","AM");
  var h12=h%12; if(h12===0)h12=12;
  var s=h12+":"+(mm<10?"0":"")+mm+" "+ap;
  return LANG==="en"?s:ar(s.replace("ص","").replace("م","").trim())+" "+ap;
}
function todayTimes(offsetDays){
  var d=new Date(); d.setDate(d.getDate()+(offsetDays||0));
  return computePrayerTimes(d,prayerCfg.lat,prayerCfg.lng,prayerCfg.method,prayerCfg.asr,prayerCfg.tz||"Africa/Cairo");
}
function nextPrayer(){
  var now=new Date(), times=todayTimes(0);
  for(var i=0;i<PRAYER_NAMES.length;i++){
    var p=PRAYER_NAMES[i];
    if(p.id==="sunrise") continue;
    if(times[p.id]&&times[p.id]>now) return {prayer:p,time:times[p.id],times:times};
  }
  var tm=todayTimes(1);
  return {prayer:PRAYER_NAMES[0],time:tm.fajr,times:times};
}
var prayerTimer=null, adhanAudio=new Audio(); adhanAudio.preload="none";
var ADHAN_STREAMS={
  a9:{name:"أذان ١",en:"Adhan 1",url:"https://cdn.aladhan.com/audio/adhans/a9.mp3"},
  a1:{name:"أذان ٢",en:"Adhan 2",url:"https://cdn.aladhan.com/audio/adhans/a1.mp3"},
  a4:{name:"أذان ٣",en:"Adhan 3",url:"https://cdn.aladhan.com/audio/adhans/a4.mp3"}
};
function playAdhan(prayerName){
  var v=ADHAN_STREAMS[prayerCfg.adhanVoice]||ADHAN_STREAMS.a9;
  if(typeof suspendAhat==="function") suspendAhat();
  adhanAudio.src=v.url;
  adhanAudio.play().then(function(){
    toast(L("حان الآن وقت صلاة "+(prayerName||"")+"، تقبل الله منا ومنكم.",
            "It is time for "+(prayerName||"prayer")+". May Allah accept it."));
    if(navigator.vibrate) navigator.vibrate([200,100,200]);
  }).catch(function(){
    toast(L("تعذر تشغيل الأذان، تأكد من اتصال الإنترنت وجرّب مرة أخرى.",
            "Could not play the adhan; check your internet connection."));
    if(typeof resumeAhat==="function") resumeAhat();
  });
}
adhanAudio.addEventListener("ended",function(){ if(typeof resumeAhat==="function") resumeAhat(); });
var lastAdhanKey="";
function checkAdhanTime(){
  if(!prayerCfg.adhan) return;
  var now=new Date(), times=todayTimes(0);
  for(var i=0;i<PRAYER_NAMES.length;i++){
    var p=PRAYER_NAMES[i];
    if(p.id==="sunrise"||!times[p.id]) continue;
    var diff=now-times[p.id];
    var key=now.getFullYear()+"-"+now.getMonth()+"-"+now.getDate()+"-"+p.id;
    if(diff>=0&&diff<150000&&lastAdhanKey!==key){
      lastAdhanKey=key;
      playAdhan(p.name);
    }
  }
}
setInterval(checkAdhanTime,20000);

function hijriToday(){
  try{
    return new Intl.DateTimeFormat(LANG==="en"?"en-u-ca-islamic":"ar-EG-u-ca-islamic",
      {day:"numeric",month:"long",year:"numeric"}).format(new Date());
  }catch(e){ return ""; }
}
function renderPrayer(){
  var citySel=$("prayer-city"), methodSel=$("prayer-method"), asrSel=$("prayer-asr"),
      voiceSel=$("adhan-voice");
  if(citySel&&!citySel.options.length){
    PRAYER_CITIES.forEach(function(c){
      var o=document.createElement("option"); o.value=c.id;
      o.textContent=L(c.name,c.en); citySel.appendChild(o);
    });
    var og=document.createElement("option"); og.value="gps";
    og.textContent=L("موقعي الحالي (GPS)","My current location (GPS)");
    citySel.appendChild(og);
    Object.keys(PRAYER_METHODS).forEach(function(id){
      var o=document.createElement("option"); o.value=id;
      o.textContent=L(PRAYER_METHODS[id].name,PRAYER_METHODS[id].en);
      methodSel.appendChild(o);
    });
    Object.keys(ADHAN_STREAMS).forEach(function(id){
      var o=document.createElement("option"); o.value=id;
      o.textContent=L(ADHAN_STREAMS[id].name,ADHAN_STREAMS[id].en);
      voiceSel.appendChild(o);
    });
  }
  if(citySel){
    citySel.value=prayerCfg.city;
    methodSel.value=prayerCfg.method;
    asrSel.value=String(prayerCfg.asr);
    voiceSel.value=prayerCfg.adhanVoice;
  }
  var times=todayTimes(0), nxt=nextPrayer();
  $("prayer-city-name").textContent=L(prayerCfg.cityName,prayerCfg.cityEn);
  $("prayer-next-name").textContent=L("صلاة "+nxt.prayer.name+" — "+fmtTime(nxt.time),
    nxt.prayer.en+" — "+fmtTime(nxt.time));
  $("prayer-date").textContent=hijriToday();
  var grid=$("prayer-grid"); grid.innerHTML="";
  var icons={
    fajr:'<path d="M12 3v3M5.6 5.6l2.1 2.1M18.4 5.6l-2.1 2.1M4 18h16M7 18a5 5 0 0 1 10 0M2 21h20"/>',
    sunrise:'<path d="M12 9V3m0 0L8.5 6.5M12 3l3.5 3.5M5.6 11.6l2 2M18.4 11.6l-2 2M4 18h16M7 18a5 5 0 0 1 10 0M2 21h20"/>',
    dhuhr:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/>',
    asr:'<circle cx="12" cy="13" r="4"/><path d="M12 5V3M4.9 7.9l1.4 1.4M19.1 7.9l-1.4 1.4M3 21h18M6 17.5h12"/>',
    maghrib:'<path d="M12 3v6m0 0L8.5 5.5M12 9l3.5-3.5M5.6 11.6l2 2M18.4 11.6l-2 2M4 18h16M7 18a5 5 0 0 1 10 0M2 21h20"/>',
    isha:'<path d="M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5Z"/><path d="m17.5 3.5.5 1.6 1.6.5-1.6.5-.5 1.6-.5-1.6-1.6-.5 1.6-.5Z"/>'
  };
  PRAYER_NAMES.forEach(function(p){
    var row=document.createElement("div");
    row.className="prayer-row"+(nxt.prayer.id===p.id&&times[p.id]&&times[p.id]>new Date()?" next":"");
    row.innerHTML='<span class="pr-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
      +icons[p.id]+'</svg></span><span class="pr-name">'+esc(L(p.name,p.en))
      +'</span><span class="pr-time">'+esc(fmtTime(times[p.id]))+'</span>';
    grid.appendChild(row);
  });
  var tg=$("btn-adhan-toggle");
  tg.classList.toggle("on",!!prayerCfg.adhan);
  tg.setAttribute("aria-pressed",prayerCfg.adhan?"true":"false");
  $("adhan-state").textContent=prayerCfg.adhan?L("شغال","On"):L("متوقف","Off");
  updatePrayerCountdown();
}
function updatePrayerCountdown(){
  var el=$("prayer-countdown"); if(!el) return;
  var nxt=nextPrayer(), diff=nxt.time-new Date();
  if(diff<0) diff=0;
  var h=Math.floor(diff/3600000), m=Math.floor(diff%3600000/60000), s=Math.floor(diff%60000/1000);
  el.textContent=L("متبقي على الأذان ","Time left ")+
    (LANG==="en"?(h+":"+(m<10?"0":"")+m+":"+(s<10?"0":"")+s)
      :ar(h)+":"+ar((m<10?"0":"")+m)+":"+ar((s<10?"0":"")+s));
}
function startPrayerTimer(){
  if(prayerTimer) clearInterval(prayerTimer);
  prayerTimer=setInterval(function(){
    if(currentRoute&&currentRoute.name==="prayer") updatePrayerCountdown();
  },1000);
}
(function(){
  var citySel=$("prayer-city");
  if(!citySel) return;
  citySel.addEventListener("change",function(){
    if(this.value==="gps"){
      if(!navigator.geolocation){
        toast(L("جهازك لا يدعم تحديد الموقع، اختر مدينتك من القائمة.",
                "Geolocation is not supported; pick your city."));
        this.value=prayerCfg.city; return;
      }
      toast(L("جار تحديد موقعك…","Locating you…"));
      navigator.geolocation.getCurrentPosition(function(pos){
        prayerCfg.city="gps";
        prayerCfg.lat=pos.coords.latitude; prayerCfg.lng=pos.coords.longitude;
        prayerCfg.cityName="موقعك الحالي"; prayerCfg.cityEn="Your location";
        prayerCfg.tz=(Intl.DateTimeFormat().resolvedOptions().timeZone)||"Africa/Cairo";
        savePrayerCfg(); renderPrayer();
        toast(L("تم ضبط مواقيت الأذان على موقعك الحالي.","Prayer times set to your location."));
      },function(){
        toast(L("تعذر تحديد الموقع، اختر مدينتك من القائمة.",
                "Could not locate you; pick your city."));
        citySel.value=prayerCfg.city;
      },{timeout:10000});
      return;
    }
    for(var i=0;i<PRAYER_CITIES.length;i++){
      if(PRAYER_CITIES[i].id===this.value){
        prayerCfg.city=this.value;
        prayerCfg.lat=PRAYER_CITIES[i].lat; prayerCfg.lng=PRAYER_CITIES[i].lng;
        prayerCfg.cityName=PRAYER_CITIES[i].name; prayerCfg.cityEn=PRAYER_CITIES[i].en;
        prayerCfg.tz=PRAYER_CITIES[i].tz;
      }
    }
    savePrayerCfg(); renderPrayer();
  });
  $("prayer-method").addEventListener("change",function(){
    prayerCfg.method=this.value; savePrayerCfg(); renderPrayer();
  });
  $("prayer-asr").addEventListener("change",function(){
    prayerCfg.asr=parseInt(this.value,10)||1; savePrayerCfg(); renderPrayer();
  });
  $("adhan-voice").addEventListener("change",function(){
    prayerCfg.adhanVoice=this.value; savePrayerCfg();
  });
  $("btn-adhan-toggle").addEventListener("click",function(){
    prayerCfg.adhan=!prayerCfg.adhan; savePrayerCfg(); renderPrayer();
    toast(prayerCfg.adhan
      ?L("هيأذن التطبيق عند دخول وقت كل صلاة طول ما التطبيق مفتوح.",
         "The adhan will play at each prayer time while the app is open.")
      :L("توقف تشغيل الأذان.","Adhan playback is off."));
  });
  $("btn-adhan-now").addEventListener("click",function(){
    if(!adhanAudio.paused){ adhanAudio.pause(); return; }
    playAdhan(nextPrayer().prayer.name);
  });
})();

/* تنقل قسم مواقيت الأذان */
ROUTE_SCREENS.prayer="screen-prayer";
var _show55=show;
show=function(id){
  var el=$("screen-prayer");
  if(el) el.classList.toggle("hidden",id!=="screen-prayer");
  _show55(id);
};
var _updateChrome55=updateChrome;
updateChrome=function(route){
  _updateChrome55(route);
  if(route.name==="prayer"){
    document.title=L("مواقيت الأذان — سبيل النور","Prayer Times — Sabil An-Noor");
    var items=document.querySelectorAll(".bn-item");
    for(var i=0;i<items.length;i++) items[i].classList.remove("on");
  }
};
var _renderRoute55=renderRoute;
renderRoute=function(route,opts){
  opts=opts||{};
  if(route.name!=="prayer"){ _renderRoute55(route,opts); return; }
  if(!opts.keepMedia&&typeof stopAllMedia==="function") stopAllMedia(true);
  currentRoute=route;
  if(typeof clearWorld==="function") clearWorld();
  if(typeof setAhatDuck==="function") setAhatDuck(0.55);
  renderPrayer(); startPrayerTimer();
  show(ROUTE_SCREENS.prayer);
  window.scrollTo(0,0);
  updateChrome(route);
};

/* ---------- ٣) المصحف: صفحة أصلية، تقليب بالإصبع، علامة حفظ ---------- */
var mushafPage=1, mushafIndex=null, mushafDragged=false;
function buildMushafIndex(){
  if(mushafIndex) return mushafIndex;
  mushafIndex={};
  QURAN.forEach(function(s){
    s.a.forEach(function(_,idx){
      var p=s.p[idx];
      if(!mushafIndex[p]) mushafIndex[p]=[];
      mushafIndex[p].push({surah:s.n,idx:idx});
    });
  });
  return mushafIndex;
}
function getBookmark(){
  try{ return JSON.parse(localStorage.getItem("hikaya-mushaf-bookmark")||"null"); }
  catch(e){ return null; }
}
function saveLastRead(page,surah,ayah){
  try{ localStorage.setItem("hikaya-mushaf-last",
    JSON.stringify({page:page,surah:surah,ayah:ayah||0})); }catch(e){}
}
function getLastRead(){
  try{ return JSON.parse(localStorage.getItem("hikaya-mushaf-last")||"null"); }
  catch(e){ return null; }
}
function renderBookmarkCard(){
  var slot=$("bookmark-slot"); if(!slot) return;
  var bm=getBookmark(), last=getLastRead();
  var target=bm||last;
  if(!target||!target.page){ slot.innerHTML=""; return; }
  loadQuran(function(){
    var s=surahByNum(target.surah||1);
    var isBm=!!bm;
    slot.innerHTML="";
    var b=document.createElement("button");
    b.type="button"; b.className="bookmark-card";
    b.innerHTML='<span class="bm-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1Z"/></svg></span>'
      +'<span><b>'+esc(isBm?L("علامة الحفظ: أكمل من حيث وقفت","Bookmark: continue where you stopped")
                           :L("أكمل القراءة من حيث وقفت","Continue reading where you stopped"))+'</b>'
      +'<small>'+esc(L("سورة "+s.name+" · صفحة "+ar(target.page)+" من المصحف",
                        "Surah "+s.en+" · page "+target.page))+'</small></span>';
    b.addEventListener("click",function(){ navigate("surah","p"+target.page); });
    slot.appendChild(b);
  });
}
var CORNER_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 21V8a5 5 0 0 1 5-5h13"/><path d="M3 21c6-1 10-5 11-11M7 21c4-1 7-4 8-8" opacity=".65"/><circle cx="8" cy="8" r="2.2" fill="currentColor" stroke="none"/></svg>';
function renderMushafPage(page){
  loadQuran(function(){
    var index=buildMushafIndex();
    page=Math.max(1,Math.min(604,page||1));
    mushafPage=page;
    var items=index[page]||[];
    if(!items.length) return;
    var first=items[0], sFirst=surahByNum(first.surah);
    curSurah=first.surah;
    $("surah-name").textContent=L("سورة "+sFirst.name,"Surah "+sFirst.en);
    $("surah-meta").textContent=L(
      sFirst.rev+" · آياتها "+ar(sFirst.a.length)+" · صفحة "+ar(page)+" من المصحف · الجزء "+ar(sFirst.j[first.idx]),
      sFirst.enT+" · "+sFirst.a.length+" verses · page "+page+" · juz "+sFirst.j[first.idx]);
    $("surah-basmala").classList.add("hidden");
    var wrap=$("surah-pages"); wrap.innerHTML="";
    var stage=document.createElement("div"); stage.className="mushaf-stage";
    var pageBox=document.createElement("div");
    pageBox.className="quran-page mushaf-page";
    pageBox.setAttribute("aria-label",L("صفحة "+ar(page)+" من المصحف","Mushaf page "+page));
    var bm=getBookmark();
    var html="";
    if(bm&&bm.page===page){
      html+='<span class="mushaf-ribbon" aria-label="'+esc(L("علامة الحفظ هنا","Your bookmark is here"))
        +'"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1Z"/></svg></span>';
    }
    html+='<span class="mp-corner tl" aria-hidden="true">'+CORNER_SVG+'</span>'
      +'<span class="mp-corner tr" aria-hidden="true">'+CORNER_SVG+'</span>'
      +'<span class="mp-corner bl" aria-hidden="true">'+CORNER_SVG+'</span>'
      +'<span class="mp-corner br" aria-hidden="true">'+CORNER_SVG+'</span>';
    html+='<div class="mp-head"><span>'+esc(L("سورة "+sFirst.name,"Surah "+sFirst.en))
      +'</span><span>'+esc(L("الجزء "+ar(sFirst.j[first.idx]),"Juz "+sFirst.j[first.idx]))+'</span></div>';
    html+='<div class="mp-body"></div>';
    html+='<div class="mp-foot"><span class="mp-page-num">'+(LANG==="en"?page:ar(page))+'</span></div>';
    pageBox.innerHTML=html;
    var body=pageBox.querySelector(".mp-body");
    var curSurahOnPage=null, ayahsBox=null;
    items.forEach(function(it){
      var s=surahByNum(it.surah);
      if(it.surah!==curSurahOnPage){
        curSurahOnPage=it.surah;
        if(it.idx===0){
          var cart=document.createElement("div");
          cart.className="surah-cartouche";
          cart.innerHTML='<div class="sc-name">'+esc(L("سورة "+s.name,"Surah "+s.en))+'</div>'
            +'<div class="sc-meta">'+esc(L(s.rev+" · آياتها "+ar(s.a.length),
                s.enT+" · "+s.a.length+" verses"))+'</div>';
          body.appendChild(cart);
          if(s.n!==9&&s.n!==1){
            var bas=document.createElement("div");
            bas.className="mp-basmala";
            bas.textContent="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
            body.appendChild(bas);
          }
        }
        ayahsBox=document.createElement("div");
        ayahsBox.className="ayahs";
        ayahsBox.setAttribute("dir","rtl"); ayahsBox.setAttribute("lang","ar");
        body.appendChild(ayahsBox);
      }
      var sp=document.createElement("span");
      sp.className="ayah";
      sp.setAttribute("data-ayah",it.idx);
      sp.setAttribute("data-surah",it.surah);
      sp.setAttribute("role","button"); sp.setAttribute("tabindex","0");
      sp.setAttribute("aria-label",L("الآية "+ar(it.idx+1)+" من سورة "+s.name+"، دوس للاستماع والتفسير",
        "Verse "+(it.idx+1)+" of Surah "+s.en));
      sp.innerHTML=esc(ayahText(s,it.idx))+' <span class="a-num">'
        +(LANG==="en"?(it.idx+1):ar(it.idx+1))+'</span> ';
      (function(surahNum,idx){
        sp.addEventListener("click",function(){
          if(mushafDragged) return;
          playAyah(surahNum,idx,false);
        });
        sp.addEventListener("keydown",function(e){
          if(e.key==="Enter"||e.key===" "){ e.preventDefault(); playAyah(surahNum,idx,false); }
        });
      })(it.surah,it.idx);
      ayahsBox.appendChild(sp);
    });
    stage.appendChild(pageBox);
    wrap.appendChild(stage);
    /* أزرار تقليب الصفحات */
    var flip=document.createElement("div"); flip.className="mushaf-flip";
    var prevB=document.createElement("button"); prevB.type="button";
    prevB.textContent=L("الصفحة السابقة","Previous page");
    prevB.disabled=page<=1;
    prevB.addEventListener("click",function(){ flipMushafPage(page-1); });
    var nextB=document.createElement("button"); nextB.type="button"; nextB.className="mf-next";
    nextB.textContent=L("الصفحة التالية","Next page");
    nextB.disabled=page>=604;
    nextB.addEventListener("click",function(){ flipMushafPage(page+1); });
    flip.appendChild(nextB); flip.appendChild(prevB);
    wrap.appendChild(flip);
    var hint=document.createElement("p"); hint.className="mushaf-hint";
    hint.textContent=L("قلّب بإصبعك يمين وشمال من جوه الصفحة نفسها، وهتيجي الصفحة اللي بعدها على طول من غير ما تخرج للفهرس. دوس أي آية لتسمعها وتقرأ تفسيرها.",
      "Swipe right or left inside the page to turn to the next page without leaving for the index. Tap any verse to hear it and read its explanation.");
    wrap.appendChild(hint);
    /* تقليب بالإصبع: سحب لليمين = الصفحة التالية، لليسار = السابقة */
    var startX=null,startY=null;
    pageBox.addEventListener("touchstart",function(e){
      var t=e.changedTouches[0]; startX=t.clientX; startY=t.clientY; mushafDragged=false;
    },{passive:true});
    pageBox.addEventListener("touchend",function(e){
      if(startX===null) return;
      var t=e.changedTouches[0];
      var dx=t.clientX-startX, dy=t.clientY-startY;
      startX=null;
      if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.4){
        mushafDragged=true;
        setTimeout(function(){ mushafDragged=false; },350);
        flipMushafPage(page+(dx>0?1:-1));
      }
    },{passive:true});
    /* السورة السابقة والتالية من أول سورة في الصفحة */
    var prev=$("btn-surah-prev"),next=$("btn-surah-next");
    var n=first.surah;
    prev.disabled=n===1; next.disabled=n===114;
    prev.textContent=n>1?L("السورة السابقة: "+surahByNum(n-1).name,"Previous: "+surahByNum(n-1).en)
      :L("أول سور المصحف","First surah");
    next.textContent=n<114?L("السورة التالية: "+surahByNum(n+1).name,"Next: "+surahByNum(n+1).en)
      :L("آخر سور المصحف","Last surah");
    prev.onclick=function(){ if(n>1) navigate("surah",String(n-1)); };
    next.onclick=function(){ if(n<114) navigate("surah",String(n+1)); };
    saveLastRead(page,first.surah,first.idx);
    updateBookmarkButton();
    if(typeof markReciteButtons==="function") markReciteButtons();
  });
}
function flipMushafPage(page){
  if(page<1){ toast(L("دي أول صفحة في المصحف.","This is the first page of the mushaf.")); return; }
  if(page>604){ toast(L("دي آخر صفحة في المصحف، صدق الله العظيم.","This is the last page of the mushaf.")); return; }
  renderMushafPage(page);
  var stage=document.querySelector(".mushaf-stage");
  if(stage) stage.scrollIntoView({behavior:"smooth",block:"start"});
}
function updateBookmarkButton(){
  var b=$("btn-bookmark"); if(!b) return;
  var bm=getBookmark();
  var here=bm&&bm.page===mushafPage;
  var sp=b.querySelector("[data-bm-label]");
  if(sp) sp.textContent=here?L("علامة الحفظ هنا","Bookmarked here"):L("احفظ علامة هنا","Bookmark this page");
  b.setAttribute("aria-pressed",here?"true":"false");
}
/* استبدال عرض السورة كاملة بعرض صفحة المصحف الواحدة القابلة للتقليب */
renderSurah=function(param){
  if(typeof applyAyahSize==="function") applyAyahSize();
  var p=String(param||"1");
  loadQuran(function(){
    if(p.charAt(0)==="p"){
      renderMushafPage(parseInt(p.slice(1),10)||1);
    }else{
      var n=parseInt(p,10)||1;
      if(n<1)n=1; if(n>114)n=114;
      var s=surahByNum(n);
      renderMushafPage(s.p[0]);
    }
    $("tafsir-box").classList.add("hidden");
  });
};
(function(){
  var bmBtn=$("btn-bookmark");
  if(bmBtn) bmBtn.addEventListener("click",function(){
    loadQuran(function(){
      var index=buildMushafIndex();
      var items=index[mushafPage]||[{surah:curSurah,idx:0}];
      try{
        localStorage.setItem("hikaya-mushaf-bookmark",JSON.stringify(
          {page:mushafPage,surah:items[0].surah,ayah:items[0].idx}));
      }catch(e){}
      renderMushafPage(mushafPage);
      renderBookmarkCard();
      toast(L("اتحفظت علامة الحفظ عند صفحة "+ar(mushafPage)+". لما ترجع للمصحف هتلاقيها وتكمل من مكان ما وقفت.",
              "Bookmark saved at page "+mushafPage+"."));
    });
  });
  var fullBtn=$("btn-mushaf-full");
  if(fullBtn) fullBtn.addEventListener("click",function(){
    var on=document.body.classList.toggle("mushaf-full");
    var sp=fullBtn.querySelector("[data-full-label]");
    if(sp) sp.textContent=on?L("تصغير الصفحة","Exit full page"):L("تكبير بطول الشاشة","Full-screen page");
    fullBtn.setAttribute("aria-pressed",on?"true":"false");
    if(on&&document.documentElement.requestFullscreen){
      document.documentElement.requestFullscreen().catch(function(){});
    }else if(!on&&document.fullscreenElement&&document.exitFullscreen){
      document.exitFullscreen().catch(function(){});
    }
    var stage=document.querySelector(".mushaf-stage");
    if(stage) stage.scrollIntoView({behavior:"smooth",block:"start"});
  });
  document.addEventListener("keydown",function(e){
    if(!currentRoute||currentRoute.name!=="surah") return;
    if(e.key==="ArrowRight") flipMushafPage(mushafPage+1);
    else if(e.key==="ArrowLeft") flipMushafPage(mushafPage-1);
  });
  renderBookmarkCard();
})();

/* رابط مباشر لقسم مواقيت الأذان */
(function(){
  var m=(location.hash||"").match(/^#\/prayer/);
  if(m&&currentRoute.name!=="prayer") navigate("prayer",null,{replace:true});
})();

/* ترجمة نصوص إصدار ٥.٥ لوضع English */
(function(){
  if(typeof I18N==="undefined") return;
  var T55={
   "مواقيت الأذان":"Prayer Times",
   "مواقيت الصلوات الخمس والشروق لمدينتك محسوبة داخل التطبيق، مع العد التنازلي للصلاة القادمة، وإمكانية تشغيل الأذان عند دخول الوقت لو حبيت.":
   "The five prayer times and sunrise for your city, calculated inside the app, with a countdown to the next prayer and optional adhan playback.",
   "شوف المواقيت ←":"See the times →",
   "مواقيت الصلوات وإمكانية تشغيل الأذان":"Prayer times and optional adhan",
   "مواقيت الصلوات الخمس والشروق محسوبة فلكيًا داخل التطبيق لمدينتك، وتقدر تخليه يأذن عند دخول وقت كل صلاة طول ما التطبيق مفتوح.":
   "The five prayer times and sunrise are calculated astronomically inside the app for your city, and the adhan can play at each prayer time while the app is open.",
   "المدينة":"City","طريقة الحساب":"Calculation method","حساب صلاة العصر":"Asr calculation",
   "الجمهور ومصر: ظل الشيء مثله":"Majority & Egypt: shadow equals object",
   "الحنفية: ظل الشيء مثليه":"Hanafi: shadow is twice the object",
   "تشغيل الأذان عند دخول الوقت":"Play the adhan at prayer time",
   "يأذن التطبيق عند دخول وقت كل صلاة طول ما التطبيق مفتوح على تليفونك.":
   "The adhan plays at each prayer time while the app is open on your phone.",
   "صوت الأذان":"Adhan voice","اسمع الأذان الآن":"Hear the adhan now",
   "المواقيت محسوبة داخل التطبيق من موقع مدينتك وطريقة الحساب اللي اخترتها، والأذان يبث مباشرة ويحتاج اتصالًا بالإنترنت زي تلاوة المصحف. قد تختلف المواقيت دقيقة أو دقيقتين عن مسجدك، فاعتمد أذان مسجدك عند الاحتياط.":
   "Times are calculated inside the app from your city's location and chosen method. The adhan streams online like the recitation. Times may differ by a minute or two from your mosque.",
   "احفظ علامة هنا":"Bookmark this page","تكبير بطول الشاشة":"Full-screen page",
   "الخلفية الداكنة":"Dark background","الخلفية الفاتحة":"Light background",
   "الخلفية فاتحة أو داكنة بزخارف إسلامية وأنوار":"Light or dark background with Islamic ornaments and lights",
   "٦٠":"60","٦٠ حديثًا صحيحًا":"60 authentic hadith"
  };
  for(var k in T55) I18N[k]=T55[k];
  if(typeof LANG!=="undefined"&&LANG==="en"&&typeof applyStaticLang==="function") applyStaticLang();
  applyTheme(currentTheme(),false);
})();

/* البسملة لا تتكرر: تظهر مرة واحدة فوق أول السورة كما في المصحف */
(function(){
  var _ayahText=ayahText;
  ayahText=function(surah,idx){
    var t=_ayahText(surah,idx);
    if(idx===0&&surah.n!==1&&surah.n!==9){
      t=t.replace(/^بِسْمِ\s+ٱللَّهِ\s+ٱلرَّحْمَٰنِ\s+ٱلرَّحِيمِ\s*/,"")
         .replace(/^بِّسْمِ\s+ٱللَّهِ\s+ٱلرَّحْمَٰنِ\s+ٱلرَّحِيمِ\s*/,"");
    }
    return t;
  };
})();
