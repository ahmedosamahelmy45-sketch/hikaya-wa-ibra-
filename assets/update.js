/* ================= تحديث التطبيق من جواه =================
   زي سمير بالظبط: دوس «تحديث التطبيق» في قائمة التلات شرط، أو سيبه
   يتحدث لوحده أول ما يفتح والنت موجود. التطبيق بيتحقق من
   assets/version.json، ولو فيه نسخة أحدث بيطبقها جوه التطبيق نفسه
   بالانتقال لنسخة المحتوى المستضافة (contentUrl) في نفس المكان —
   من غير لينكات خارجية ولا تنزيل ملف ولا تثبيت من أول وجديد.
   التقدم والنجوم والإعدادات بيتنقلوا مع التحديث ويفضلوا محفوظين.
   لينك ملف التثبيت (downloadUrl) احتياطي بس لو التحديث الداخلي فشل.
   من غير نت تشتغل النسخة اللي عندك عادي. */
var APP_VERSION_NUM="5.5.0";
window.HIKAYA_VERSION=APP_VERSION_NUM;
function verDisp(v){
  v=String(v||APP_VERSION_NUM).replace(/\.0$/,"");
  if(typeof LANG!=="undefined"&&LANG==="en") return v;
  var ar=["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  return v.replace(/[0-9]/g,function(d){return ar[+d];});
}
APP_VERSION=verDisp(APP_VERSION_NUM);
/* نسخة المحتوى المستضافة: دي اللي التطبيق بيتحدث ليها من جواه،
   وهي نفس رابط دخول التطبيق في الدعوة والمشاركة */
var HOSTED_CONTENT_URL=(typeof APP_OPEN_LINK==="string"&&APP_OPEN_LINK)||"https://ahmedosamahelmy45-sketch.github.io/hikaya-wa-ibra-/";
var HOSTED_MANIFEST_URL=HOSTED_CONTENT_URL+"assets/version.json";
var IS_HTTP=location.protocol.indexOf("http")===0;
/* على الاستضافة نقرا version.json من نفس المكان، وفي النسخة
   المتثبتة (APK) نقراه من الاستضافة على طول عشان نعرف الجديد */
var UPDATE_MANIFEST_URL=(typeof window.HIKAYA_UPDATE_URL==="string"&&window.HIKAYA_UPDATE_URL)||
  (IS_HTTP?"assets/version.json":HOSTED_MANIFEST_URL);
var MANIFEST_SAME_ORIGIN=UPDATE_MANIFEST_URL.indexOf("http")!==0;
function setVersionLabels(){
  APP_VERSION=verDisp(APP_VERSION_NUM);
  var v=$("app-version");
  if(v) v.textContent=verDisp(APP_VERSION_NUM)+" ("+APP_VERSION_NUM+")";
  var sub=$("update-sub");
  if(sub&&!sub.getAttribute("data-update-state"))
    sub.textContent=L("إصدارك الحالي "+verDisp(APP_VERSION_NUM)+" — دوس للتحقق والتحديث جوه التطبيق",
      "Your version "+verDisp(APP_VERSION_NUM)+" — tap to check and update inside the app");
}
function setUpdateSub(ar,en){
  var sub=$("update-sub"); if(!sub) return;
  sub.setAttribute("data-update-state","1");
  sub.textContent=L(ar,en);
}
setVersionLabels();
/* رقم الإصدار يفضل واضح وصح بعد تبديل اللغة */
if(typeof applyStaticLang==="function"){
  var _applyStaticLangUpd=applyStaticLang;
  applyStaticLang=function(){ _applyStaticLangUpd(); setVersionLabels(); };
}
function cmpVersion(a,b){
  var pa=String(a).split("."),pb=String(b).split(".");
  for(var i=0;i<Math.max(pa.length,pb.length);i++){
    var d=(parseInt(pa[i],10)||0)-(parseInt(pb[i],10)||0);
    if(d) return d>0?1:-1;
  }
  return 0;
}
/* ===== التقدم والإعدادات اللي بيتنقلوا مع التحديث ===== */
function collectSave(){
  try{ if(typeof saveProgress==="function") saveProgress(); }catch(e){}
  var data={progress:(typeof progress!=="undefined"?progress:null)};
  try{
    data.lang=localStorage.getItem("hikaya-lang")||"ar";
    data.narrator=localStorage.getItem("hikaya-narrator")||"";
    data.playerName=localStorage.getItem("hikaya-player-name")||"";
    data.contestBoard=JSON.parse(localStorage.getItem("hikaya-contest-board")||"[]");
  }catch(e){}
  return data;
}
function mergeSave(inc){
  if(!inc||typeof inc!=="object") return false;
  var langChanged=false;
  try{
    if(inc.progress&&typeof progress!=="undefined"){
      var p=inc.progress;
      progress.unlocked=Math.max(progress.unlocked||1,parseInt(p.unlocked,10)||1);
      ["stars","best"].forEach(function(k){
        progress[k]=progress[k]||{};
        var src=(p[k]&&typeof p[k]==="object")?p[k]:{};
        for(var key in src)
          progress[k][key]=Math.max(progress[k][key]||0,parseInt(src[key],10)||0);
      });
      if(typeof saveProgress==="function") saveProgress();
    }
    if(inc.lang&&(inc.lang==="ar"||inc.lang==="en")){
      if(typeof LANG!=="undefined"&&inc.lang!==LANG) langChanged=true;
      localStorage.setItem("hikaya-lang",inc.lang);
    }
    if(inc.narrator){
      localStorage.setItem("hikaya-narrator",inc.narrator);
      if(typeof selectedNarrator!=="undefined") selectedNarrator=inc.narrator;
    }
    if(inc.playerName) localStorage.setItem("hikaya-player-name",inc.playerName);
    if(inc.contestBoard&&inc.contestBoard.length){
      var cur=[];
      try{ cur=JSON.parse(localStorage.getItem("hikaya-contest-board")||"[]"); }catch(e){}
      if(inc.contestBoard.length>=cur.length)
        localStorage.setItem("hikaya-contest-board",JSON.stringify(inc.contestBoard));
    }
  }catch(e){}
  return langChanged;
}
/* ===== شاشة «بيتحدث...» وبعدها «اتحدث!» =====
   الشاشة دي ما تعلّقش أبدًا: ليها زرار «كمّل بالنسخة الحالية»،
   ولو التحديث ما خلصش في ثواني بتتقفل لوحدها وترجع للتطبيق. */
var updateCapTimer=null;
function showUpdating(title,text,done){
  var ov=$("update-overlay"); if(!ov) return;
  $("update-overlay-title").textContent=title;
  $("update-overlay-text").textContent=text;
  ov.classList.toggle("done",!!done);
  ov.classList.add("show");
  ov.setAttribute("aria-hidden","false");
  var cancel=$("update-overlay-cancel");
  if(cancel){
    cancel.textContent=L("كمّل بالنسخة الحالية","Continue with this version");
    cancel.classList.toggle("hidden",!!done);
  }
  if(updateCapTimer) clearTimeout(updateCapTimer);
  if(!done){
    /* سقف أمان: مهما حصل، شاشة الانتظار ما تفضلش أكتر من ١٢ ثانية */
    updateCapTimer=setTimeout(function(){
      updateApplying=false; hideUpdating();
      toast(L("التحديث أخد وقت أطول من اللازم، فكمّلنا بالنسخة الحالية وتقدمك ونجومك محفوظين. جرّب التحديث تاني من القائمة لما النت يكون أسرع.",
        "The update took too long, so we kept this version; your progress and stars are safe. Try updating again from the menu on a faster connection."));
    },12000);
  }
}
function hideUpdating(){
  if(updateCapTimer){ clearTimeout(updateCapTimer); updateCapTimer=null; }
  var ov=$("update-overlay"); if(!ov) return;
  ov.classList.remove("show"); ov.setAttribute("aria-hidden","true");
}
if($("update-overlay-cancel")) $("update-overlay-cancel").addEventListener("click",function(){
  updateApplying=false; updateChecking=false; hideUpdating();
  try{ window.stop(); }catch(e){}
  toast(L("تمام، كمّلنا بالنسخة الحالية وتقدمك ونجومك محفوظين. التحديث هييجي لوحده لما النت يسمح.",
    "Okay, staying on this version; your progress and stars are safe. The update will arrive on its own when the connection allows."));
});
function showUpdated(){
  showUpdating(L("اتحدث!","Updated!"),
    L("دي أحدث نسخة من سبيل النور "+verDisp(APP_VERSION_NUM)+" من حكاية وعبرة، وتقدمك ونجومك زي ما هما.",
      "This is the latest Sabil An-Noor "+verDisp(APP_VERSION_NUM)+" from Hikaya wa Ibra, and your progress and stars are just as they were."),true);
  setUpdateSub("اتحدثت لأحدث نسخة ("+verDisp(APP_VERSION_NUM)+") — دوس للتحقق تاني",
    "Updated to the latest version ("+verDisp(APP_VERSION_NUM)+") — tap to check again");
  setTimeout(hideUpdating,2600);
}
/* سجل محاولة التحديث: نفس النسخة ما تتجربش تلقائيًا تاني قبل ١٢ ساعة،
   عشان لو النسخة المستضافة لسه ما وصلتش ما نلفش في حلقة تحديث */
function recordUpdateAttempt(version){
  try{ localStorage.setItem("hikaya-update-attempt",
    JSON.stringify({version:String(version),time:Date.now()})); }catch(e){}
  try{ sessionStorage.setItem("hikaya-updated-to",String(version)); }catch(e){}
}
function updateAttemptedRecently(version){
  try{
    if(sessionStorage.getItem("hikaya-updated-to")===String(version)) return true;
  }catch(e){}
  try{
    var a=JSON.parse(localStorage.getItem("hikaya-update-attempt")||"null");
    return !!(a&&a.version===String(version)&&Date.now()-a.time<12*60*60*1000);
  }catch(e){ return false; }
}
/* ===== وصول التحديث: ندمج التقدم اللي جاي معاه ونقول «اتحدث!» ===== */
(function applyArrivedUpdate(){
  var justUpdated=null;
  try{ justUpdated=sessionStorage.getItem("hikaya-just-updated"); }catch(e){}
  if(justUpdated){
    try{ sessionStorage.removeItem("hikaya-just-updated"); }catch(e){}
    setTimeout(showUpdated,600);
  }
  var hash=location.hash?location.hash.slice(1):"";
  if(!hash||hash.indexOf("hikaya-")===-1) return;
  var params={},parts=hash.split("&");
  for(var i=0;i<parts.length;i++){
    var eq=parts[i].indexOf("=");
    if(eq>0) params[parts[i].slice(0,eq)]=parts[i].slice(eq+1);
  }
  var langChanged=false;
  if(params["hikaya-save"]){
    try{ langChanged=mergeSave(JSON.parse(decodeURIComponent(params["hikaya-save"]))); }catch(e){}
  }
  try{ history.replaceState({name:"home",param:null},"","#/home"); }catch(e){}
  if(params["hikaya-updated"]){
    /* نسجل النسخة اللي كنا رايحين لها نفسها، مش نسختنا الحالية:
       لو المستضافة لسه أقدم، ما نعيدش التحديث تلقائيًا ونلف */
    recordUpdateAttempt(decodeURIComponent(params["hikaya-updated"]));
    if(langChanged){
      /* اللغة اتغيرت مع التحديث: نعيد الفتح مرة واحدة بنفس النسخة
         الجديدة ونعرض «اتحدث!» بعدها، والتقدم محفوظ */
      try{ sessionStorage.setItem("hikaya-just-updated",APP_VERSION_NUM); }catch(e){}
      location.replace(location.pathname+location.search);
      return;
    }
    if(typeof renderHome==="function"&&typeof currentRoute!=="undefined"&&currentRoute.name==="home") renderHome();
    if(typeof renderMap==="function"&&typeof currentRoute!=="undefined"&&currentRoute.name==="quiz") renderMap();
    /* «اتحدث!» بس لو النسخة اللي وصلنا لها هي فعلًا الجديدة أو أحدث */
    if(cmpVersion(APP_VERSION_NUM,decodeURIComponent(params["hikaya-updated"]))>=0)
      setTimeout(showUpdated,600);
  }
})();
/* ===== تنبيه التحديث (للتحقق الدوري أو لو التحديث ما كملش) ===== */
var pendingManifest=null,bannerMode="apply";
function showUpdateBanner(title,text,manifest,mode){
  var bn=$("update-banner"); if(!bn) return;
  pendingManifest=manifest||null; bannerMode=mode||"apply";
  $("update-banner-title").textContent=title;
  $("update-banner-text").textContent=text;
  $("update-banner-btn").textContent=(bannerMode==="retry")
    ? L("جرّب تاني","Try again") : L("حدّث جوه التطبيق","Update inside the app");
  var fb=$("update-banner-fallback");
  if(bannerMode==="retry"){
    fb.href=(manifest&&manifest.downloadUrl)||
      (typeof APP_ANDROID_LINK==="string"?APP_ANDROID_LINK:"#");
    fb.classList.add("show");
  }else fb.classList.remove("show");
  bn.classList.add("show"); bn.setAttribute("aria-hidden","false");
}
if($("update-banner-close")) $("update-banner-close").addEventListener("click",function(){
  $("update-banner").classList.remove("show"); $("update-banner").setAttribute("aria-hidden","true");
});
if($("update-banner-btn")) $("update-banner-btn").addEventListener("click",function(){
  $("update-banner").classList.remove("show"); $("update-banner").setAttribute("aria-hidden","true");
  if(bannerMode==="apply"&&pendingManifest) applyInPlaceUpdate(pendingManifest,true);
  else checkForUpdate(true);
});
/* ===== تطبيق التحديث جوه التطبيق نفسه ===== */
function updateTargetUrl(contentUrl,latest){
  var base=String(contentUrl).split("#")[0];
  base+=(base.indexOf("?")===-1?"?":"&")+"v="+encodeURIComponent(latest||APP_VERSION_NUM);
  return base+"#hikaya-updated="+encodeURIComponent(latest||APP_VERSION_NUM)+
    "&hikaya-save="+encodeURIComponent(JSON.stringify(collectSave()));
}
var updateApplying=false;
function updateFailed(manual,manifest){
  updateApplying=false; hideUpdating();
  if(manual){
    toast(L("التحديث الداخلي ما كملش، اتأكد من النت وجرّب تاني.",
      "The in-app update did not finish; check your connection and try again."));
    showUpdateBanner(L("التحديث الداخلي ما كملش","The in-app update did not finish"),
      L("اتأكد إن النت شغال ودوس «جرّب تاني» وهيتحدث جوه التطبيق على طول، أو نزّل ملف التثبيت كاحتياطي بس.",
        "Make sure you are online and tap “Try again” to update inside the app, or download the install file as a fallback only."),
      manifest,"retry");
  }
}
function applyInPlaceUpdate(manifest,manual){
  if(updateApplying) return;
  var latest=manifest&&manifest.version?String(manifest.version):APP_VERSION_NUM;
  if(!manual&&updateAttemptedRecently(latest)) return; /* جرّبنا النسخة دي، ما نلفش */
  updateApplying=true;
  recordUpdateAttempt(latest);
  showUpdating(L("بيتحدث...","Updating..."),
    L("فيه نسخة جديدة ("+verDisp(latest)+")! سبيل النور بيحدث نفسه جوه التطبيق دلوقتي، ثواني وتقدمك ونجومك محفوظين.",
      "A new version ("+verDisp(latest)+") is here! Sabil An-Noor is updating itself inside the app now; a few seconds, and your progress and stars are safe."));
  /* على طول من غير ما ننزّل الصفحة كلها مرة للتجربة ومرة للفتح:
     الانتقال المباشر هو أسرع طريق، وشاشة الانتظار ليها سقف وزرار خروج */
  var contentUrl=(manifest&&manifest.contentUrl)||
    ((MANIFEST_SAME_ORIGIN&&IS_HTTP)?location.pathname:HOSTED_CONTENT_URL);
  setTimeout(function(){ location.replace(updateTargetUrl(contentUrl,latest)); },350);
}
/* ===== التحقق من version.json: يدوي من القائمة وتلقائي مع النت ===== */
var updateChecking=false;
function checkForUpdate(manual,autoApply){
  if(updateChecking||updateApplying) return;
  if(autoApply===undefined) autoApply=!!manual;
  if(navigator.onLine===false){
    if(manual) toast(L("مفيش نت دلوقتي، جرّب التحديث لما النت يرجع. نسختك الحالية "+verDisp(APP_VERSION_NUM)+" شغالة عادي.",
      "No connection right now; try updating when you are back online. Your version "+verDisp(APP_VERSION_NUM)+" keeps working."));
    return;
  }
  updateChecking=true;
  if(manual) showUpdating(L("بيتحدث...","Updating..."),
    L("بنتحقق من نسخة أحدث من سبيل النور...","Checking for a newer version of Sabil An-Noor..."));
  var url=UPDATE_MANIFEST_URL+(MANIFEST_SAME_ORIGIN?("?t="+Date.now()):"");
  var ctrl=null,timer=null;
  try{ ctrl=new AbortController(); timer=setTimeout(function(){ ctrl.abort(); },4000); }catch(e){}
  fetch(url,{cache:"no-store",signal:ctrl?ctrl.signal:undefined}).then(function(r){
    if(timer) clearTimeout(timer);
    if(!r.ok) throw new Error("http "+r.status);
    return r.json();
  }).then(function(m){
    updateChecking=false;
    var latest=m&&m.version?String(m.version):"";
    if(latest&&cmpVersion(latest,APP_VERSION_NUM)>0){
      setUpdateSub("فيه نسخة أحدث ("+verDisp(latest)+") — دوس وهيتحدث جوه التطبيق على طول",
        "A newer version ("+verDisp(latest)+") is here — tap to update inside the app");
      if(autoApply) applyInPlaceUpdate(m,manual);
      else{
        hideUpdating();
        showUpdateBanner(L("فيه نسخة جديدة من سبيل النور!","A new version of Sabil An-Noor is here!"),
          ((m.notes)||L("قصص وأسئلة وحاجات جديدة مستنياك","New stories, questions and more are waiting"))+
            " — "+L("نسخة ","version ")+verDisp(latest),m,"apply");
      }
    }else{
      hideUpdating();
      setUpdateSub("عندك أحدث نسخة ("+verDisp(APP_VERSION_NUM)+") — دوس للتحقق تاني",
        "You have the latest version ("+verDisp(APP_VERSION_NUM)+") — tap to check again");
      if(manual) toast(L("عندك أحدث نسخة من سبيل النور "+verDisp(APP_VERSION_NUM)+"، وتقدمك ونجومك محفوظين.",
        "You have the latest Sabil An-Noor "+verDisp(APP_VERSION_NUM)+", and your progress and stars are safe."));
    }
  }).catch(function(){
    updateChecking=false;
    if(!manual) return; /* التلقائي يسكت ويكمّل بالنسخة اللي عنده */
    /* ما قدرناش نقرا version.json: نجرّب التحديث الداخلي على طول
       من نسخة المحتوى المستضافة، وملف التثبيت احتياطي بس لو فشل.
       لو بنقرا من نفس مكان المحتوى يبقى احنا أصلًا على النسخة
       المستضافة، فما نلفش ونرجع لنفس المكان */
    if(MANIFEST_SAME_ORIGIN&&IS_HTTP) updateFailed(true,null);
    else applyInPlaceUpdate({version:APP_VERSION_NUM,contentUrl:HOSTED_CONTENT_URL},true);
  });
}
window.checkForUpdate=checkForUpdate;
if(typeof rebind==="function")
  rebind("btn-update",function(){ closeDrawer(); checkForUpdate(true); });
/* التحديث التلقائي: أول ما التطبيق يفتح والنت موجود، ولما النت
   يرجع، يطبق الجديد لوحده جوه التطبيق؛ والتحقق الدوري ينبّه بس */
setTimeout(function(){ checkForUpdate(false,true); },700);
window.addEventListener("online",function(){ checkForUpdate(false,true); });
setInterval(function(){ if(!document.hidden) checkForUpdate(false,false); },30*60*1000);
