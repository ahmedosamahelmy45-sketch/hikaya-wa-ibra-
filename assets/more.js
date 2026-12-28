"use strict";
/* ===== حكاية وعبرة: المصحف المرتل بالتفسير، الأذكار، السبحة، الوثائقيات ===== */

/* ---------- المصحف: تحميل النص والتفسير عند الحاجة ---------- */
var quranLoading=false, quranReady=false, quranWaiters=[];
function loadQuran(cb){
  if(quranReady){ cb(); return; }
  quranWaiters.push(cb);
  if(quranLoading) return;
  quranLoading=true;
  var el=$("mushaf-loading"); if(el) el.classList.remove("hidden");
  var sc=document.createElement("script");
  sc.src="assets/quran-data.js";
  sc.onload=function(){
    quranReady=true; quranLoading=false;
    if(el) el.classList.add("hidden");
    var w=quranWaiters; quranWaiters=[];
    w.forEach(function(f){ f(); });
  };
  sc.onerror=function(){
    quranLoading=false;
    if(el) el.classList.add("hidden");
    toast(L("تعذر تحميل المصحف، جرّب مرة أخرى.","Could not load the Qur'an, please try again."));
  };
  document.head.appendChild(sc);
}
var BASMALA="بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
function ayahText(surah,idx){
  var t=surah.a[idx];
  if(idx===0&&surah.n!==1&&surah.n!==9){
    if(t.indexOf(BASMALA)===0) t=t.slice(BASMALA.length).replace(/^\s+/,"");
    else if(t.indexOf("بِّسْمِ")===0) t=t.replace(/^بِّسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/,"");
  }
  return t;
}
function surahByNum(n){
  for(var i=0;i<QURAN.length;i++) if(QURAN[i].n===n) return QURAN[i];
  return QURAN[0];
}
function renderMushaf(){
  loadQuran(function(){
    var q=normAr(($("mushaf-search").value||"").trim());
    var list=$("surah-list"); list.innerHTML="";
    var shown=0;
    QURAN.forEach(function(s){
      if(q&&normAr(s.name).indexOf(q)===-1&&s.en.toLowerCase().indexOf(q)===-1
         &&String(s.n)!==q) return;
      var b=document.createElement("button");
      b.type="button"; b.className="surah-card";
      b.setAttribute("aria-label",L("سورة "+s.name,"Surah "+s.en));
      b.innerHTML='<span class="s-num" aria-hidden="true">'+(LANG==="en"?s.n:ar(s.n))+'</span>'
        +'<span><span class="s-name">'+esc(L("سورة "+s.name,"Surah "+s.en))+'</span>'
        +'<span class="s-meta">'+esc(L(s.rev+" · آياتها "+ar(s.a.length)+" · صفحة "+ar(s.p[0])+" · جزء "+ar(s.j[0]),
            s.enT+" · "+s.a.length+" verses · page "+s.p[0]+" · juz "+s.j[0]))+'</span></span>'
        +'<span class="s-go">'+L("اقرأ واستمع ←","Read & listen →")+'</span>';
      b.addEventListener("click",function(){ navigate("surah",String(s.n)); });
      list.appendChild(b); shown++;
    });
    $("mushaf-empty").classList.toggle("hidden",shown>0);
  });
}
$("mushaf-search").addEventListener("input",renderMushaf);
(function(){
  var sel=$("juz-select");
  for(var j=1;j<=30;j++){
    var o=document.createElement("option"); o.value=j;
    o.textContent=L("الجزء "+ar(j),"Juz "+j); sel.appendChild(o);
  }
  sel.addEventListener("change",function(){
    var juz=parseInt(sel.value,10);
    loadQuran(function(){
      for(var i=0;i<QURAN.length;i++){
        var s=QURAN[i];
        for(var k=0;k<s.a.length;k++){
          if(s.j[k]===juz){ navigate("surah",String(s.n)); return; }
        }
      }
    });
  });
  $("btn-page-go").addEventListener("click",function(){
    var page=parseInt($("page-input").value,10);
    if(!page||page<1||page>604){
      toast(L("اكتب رقم صفحة من ١ إلى ٦٠٤.","Enter a page number from 1 to 604.")); return;
    }
    loadQuran(function(){
      for(var i=0;i<QURAN.length;i++){
        var s=QURAN[i];
        for(var k=0;k<s.a.length;k++){
          if(s.p[k]===page){ navigate("surah",String(s.n)); return; }
        }
      }
    });
  });
})();

/* ---------- تلاوة مرتلة: بث مباشر بخمسة قرّاء، العفاسي هو الأساسي ----------
   كل قارئ متجرب فعليًا في وضع السورة كاملة ووضع آية آية:
   العفاسي وعبد الباسط ومصطفى إسماعيل (سورة) من cdn.islamic.network،
   الحصري والمنشاوي (سورة) من mp3quran، ومصطفى إسماعيل (آية) من everyayah. */
var quranAudio=new Audio(); quranAudio.preload="none";
var quranCtx=null; /* {surah, ayah|null, mode} */
var RECITERS={
  alafasy:{name:"مشاري راشد العفاسي",en:"Mishary Rashid Alafasy",
    surah:function(n){ return "https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/"+n+".mp3"; },
    ayah:function(s,i,g){ return "https://cdn.islamic.network/quran/audio/128/ar.alafasy/"+g+".mp3"; }},
  abdulbasit:{name:"عبد الباسط عبد الصمد",en:"Abdul Basit Abdus-Samad",
    surah:function(n){ return "https://cdn.islamic.network/quran/audio-surah/128/ar.abdulbasitmurattal/"+n+".mp3"; },
    ayah:function(s,i,g){ return "https://cdn.islamic.network/quran/audio/64/ar.abdulbasitmurattal/"+g+".mp3"; }},
  husary:{name:"محمود خليل الحصري",en:"Mahmoud Khalil Al-Husary",
    surah:function(n){ return "https://server13.mp3quran.net/husr/"+("00"+n).slice(-3)+".mp3"; },
    ayah:function(s,i,g){ return "https://cdn.islamic.network/quran/audio/128/ar.husary/"+g+".mp3"; }},
  minshawi:{name:"محمد صديق المنشاوي",en:"Mohamed Siddiq El-Minshawi",
    surah:function(n){ return "https://server10.mp3quran.net/minsh/"+("00"+n).slice(-3)+".mp3"; },
    ayah:function(s,i,g){ return "https://cdn.islamic.network/quran/audio/128/ar.minshawi/"+g+".mp3"; }},
  mustafa:{name:"مصطفى إسماعيل",en:"Mustafa Ismail",
    surah:function(n){ return "https://cdn.islamic.network/quran/audio-surah/128/ar.mustafaismail/"+n+".mp3"; },
    ayah:function(s,i){ return "https://everyayah.com/data/Mustafa_Ismail_48kbps/"
      +("00"+s).slice(-3)+("00"+(i+1)).slice(-3)+".mp3"; }}
};
var reciterId="alafasy";
try{
  var _savedReciter=localStorage.getItem("hikaya-reciter");
  if(_savedReciter&&RECITERS[_savedReciter]) reciterId=_savedReciter;
}catch(e){}
function curReciter(){ return RECITERS[reciterId]||RECITERS.alafasy; }
function reciteSurahUrl(n){ return curReciter().surah(n); }
function reciteAyahUrl(surahNum,idx,globalNum){ return curReciter().ayah(surahNum,idx,globalNum); }
function applyReciterLabel(){
  var sel=$("reciter-select");
  if(sel){
    for(var i=0;i<sel.options.length;i++){
      var r=RECITERS[sel.options[i].value];
      if(r) sel.options[i].textContent=(typeof LANG!=="undefined"&&LANG==="en")?r.en:r.name;
    }
    sel.value=reciterId;
  }
  var note=$("reciter-note");
  if(note) note.textContent=L(
    "بصوت الشيخ "+curReciter().name+"، وتقدر تغيّر القارئ من القائمة اللي فوق: العفاسي وعبد الباسط عبد الصمد والحصري والمنشاوي ومصطفى إسماعيل. دوس أي آية لتسمعها وحدها وتقرأ تفسيرها من التفسير الميسر. تتوقف الآهات تلقائيًا أثناء التلاوة.",
    "Recited by "+curReciter().en+"; change the reciter from the menu above: Alafasy, Abdul Basit, Al-Husary, El-Minshawi or Mustafa Ismail. Tap any verse to hear it alone and read its Al-Muyassar explanation. The ahat pauses automatically during recitation.");
}
if($("reciter-select")) $("reciter-select").addEventListener("change",function(){
  if(!RECITERS[this.value]) return;
  reciterId=this.value;
  try{ localStorage.setItem("hikaya-reciter",reciterId); }catch(e){}
  quranAudio.pause(); quranCtx=null; markReciteButtons(); resumeAhat();
  applyReciterLabel();
  toast(L("القارئ دلوقتي: الشيخ "+curReciter().name+". دوس استمع وهيتلو بصوته.",
    "Reciter is now "+curReciter().en+". Tap listen to hear his recitation."));
});
applyReciterLabel();
var _stopAllMediaMore=stopAllMedia;
stopAllMedia=function(resume){
  if(!quranAudio.paused) quranAudio.pause();
  _stopAllMediaMore(resume);
  markReciteButtons();
};
function quranPauseOthers(){
  if(!storyAudio.paused) storyAudio.pause();
  if(!sampleAudio.paused) sampleAudio.pause();
  if(typeof libAudio!=="undefined"&&!libAudio.paused) libAudio.pause();
  var v=$("video-player"); if(v&&!v.paused) v.pause();
}
quranAudio.addEventListener("play",function(){ quranPauseOthers(); suspendAhat(); markReciteButtons(); });
quranAudio.addEventListener("pause",function(){ markReciteButtons(); resumeAhat(); });
quranAudio.addEventListener("ended",function(){
  if(quranCtx&&quranCtx.mode==="ayahs"&&quranCtx.ayah!==null){
    var s=surahByNum(quranCtx.surah);
    if(quranCtx.ayah<s.a.length-1){ playAyah(quranCtx.surah,quranCtx.ayah+1,true); return; }
  }
  markReciteButtons(); resumeAhat();
  toast(L("صدق الله العظيم. بارك الله فيك.","May Allah bless you."));
});
quranAudio.addEventListener("error",function(){
  if(quranAudio.src) toast(L("تعذر تشغيل التلاوة، تأكد من اتصال الإنترنت وجرّب مرة أخرى.",
    "Could not play the recitation; check your internet connection and try again."));
  markReciteButtons();
});
function markReciteButtons(){
  var lbl=$("recite-surah-label"), stop=$("btn-recite-stop");
  if(lbl) lbl.textContent=(quranCtx&&!quranAudio.paused)
    ?L("إيقاف مؤقت","Pause"):L("استمع إلى السورة كاملة","Listen to the whole surah");
  if(stop) stop.classList.toggle("hidden",!(quranCtx&&(!quranAudio.paused||quranAudio.currentTime>0)));
  var ayahs=document.querySelectorAll(".ayah");
  for(var i=0;i<ayahs.length;i++){
    var on=quranCtx&&quranCtx.ayah!==null&&!quranAudio.paused
      &&parseInt(ayahs[i].getAttribute("data-ayah"),10)===quranCtx.ayah;
    ayahs[i].classList.toggle("playing",!!on);
  }
}
function playRecitation(src,ctx){
  quranCtx=ctx;
  quranAudio.src=src;
  quranAudio.playbackRate=parseFloat($("recite-rate").value)||1;
  quranAudio.play().catch(function(){
    toast(L("تعذر تشغيل التلاوة، تأكد من اتصال الإنترنت وجرّب مرة أخرى.",
      "Could not play the recitation; check your internet connection and try again."));
  });
  markReciteButtons();
}
function playAyah(surahNum,idx,scroll){
  var s=surahByNum(surahNum);
  playRecitation(reciteAyahUrl(surahNum,idx,s.start+idx),{surah:surahNum,ayah:idx,mode:$("recite-mode").value});
  showTafsir(surahNum,idx);
  if(scroll){
    var el=document.querySelector('.ayah[data-ayah="'+idx+'"]');
    if(el) el.scrollIntoView({behavior:"smooth",block:"center"});
  }
}
var curSurah=1, curAyah=0;
function showTafsir(surahNum,idx){
  var s=surahByNum(surahNum);
  curSurah=surahNum; curAyah=idx;
  $("tafsir-box").classList.remove("hidden");
  $("tafsir-title").textContent=L("تفسير الآية "+ar(idx+1)+" من سورة "+s.name,
    "Explanation of verse "+(idx+1)+" of Surah "+s.en);
  $("tafsir-text").textContent=s.t[idx];
}
$("btn-ayah-play").addEventListener("click",function(){ playAyah(curSurah,curAyah,false); });
$("btn-ayah-copy").addEventListener("click",function(){
  var s=surahByNum(curSurah);
  var text="﴿"+ayahText(s,curAyah)+"﴾\nسورة "+s.name+" — الآية "+ar(curAyah+1)
    +"\n\nالتفسير الميسر: "+s.t[curAyah]+"\n\nمن تطبيق سبيل النور، من حكاية وعبرة — إعداد أحمد أسامة حلمي";
  if(typeof copyText==="function") copyText(text,L("تم نسخ الآية وتفسيرها.","Verse and explanation copied."));
});
$("btn-recite-surah").addEventListener("click",function(){
  if(quranCtx&&quranCtx.surah===curSurah&&quranAudio.src){
    if(quranAudio.paused) quranAudio.play().catch(function(){});
    else quranAudio.pause();
    return;
  }
  var mode=$("recite-mode").value;
  if(mode==="ayahs") playAyah(curSurah,0,true);
  else playRecitation(reciteSurahUrl(curSurah),{surah:curSurah,ayah:null,mode:"surah"});
});
$("btn-recite-stop").addEventListener("click",function(){
  quranAudio.pause(); quranAudio.currentTime=0; quranCtx=null;
  markReciteButtons(); resumeAhat();
});
$("recite-rate").addEventListener("change",function(){
  quranAudio.playbackRate=parseFloat(this.value)||1;
});
$("recite-mode").addEventListener("change",function(){
  if(quranCtx) quranCtx.mode=this.value;
});

/* حجم خط المصحف: كبير أصلًا، ويكبر ويصغر بزرين ويتحفظ اختيارك */
var ayahSizeIdx=1;
try{
  var _savedAyahSize=parseInt(localStorage.getItem("hikaya-ayah-size"),10);
  if(_savedAyahSize>=0&&_savedAyahSize<=3) ayahSizeIdx=_savedAyahSize;
}catch(e){}
function applyAyahSize(){
  var scr=$("screen-surah");
  if(scr) scr.setAttribute("data-ayah-size",String(ayahSizeIdx));
  var big=$("btn-ayah-bigger"), small=$("btn-ayah-smaller");
  if(big){
    big.textContent=L("خط أكبر ＋","Bigger text +");
    big.setAttribute("aria-label",L("تكبير خط المصحف","Make the mushaf text bigger"));
    big.disabled=ayahSizeIdx>=3;
  }
  if(small){
    small.textContent=L("خط أصغر －","Smaller text −");
    small.setAttribute("aria-label",L("تصغير خط المصحف","Make the mushaf text smaller"));
    small.disabled=ayahSizeIdx<=0;
  }
}
function setAyahSize(idx){
  ayahSizeIdx=Math.max(0,Math.min(3,idx));
  try{ localStorage.setItem("hikaya-ayah-size",String(ayahSizeIdx)); }catch(e){}
  applyAyahSize();
}
if($("btn-ayah-bigger")) $("btn-ayah-bigger").addEventListener("click",function(){ setAyahSize(ayahSizeIdx+1); });
if($("btn-ayah-smaller")) $("btn-ayah-smaller").addEventListener("click",function(){ setAyahSize(ayahSizeIdx-1); });
applyAyahSize();

function renderSurah(param){
  applyAyahSize();
  var n=parseInt(param,10)||1;
  if(n<1)n=1; if(n>114)n=114;
  curSurah=n;
  loadQuran(function(){
    var s=surahByNum(n);
    $("surah-name").textContent=L("سورة "+s.name,"Surah "+s.en);
    $("surah-meta").textContent=L(
      s.rev+" · آياتها "+ar(s.a.length)+" · ترتيبها في المصحف "+ar(s.n)
      +" · تبدأ صفحة "+ar(s.p[0])+" · الجزء "+ar(s.j[0]),
      s.enT+" · "+s.a.length+" verses · surah "+s.n+" · page "+s.p[0]+" · juz "+s.j[0]);
    $("surah-basmala").classList.toggle("hidden",s.n===9);
    var wrap=$("surah-pages"); wrap.innerHTML="";
    var curPage=null,pageBox=null,ayahsBox=null;
    s.a.forEach(function(_,idx){
      if(s.p[idx]!==curPage){
        curPage=s.p[idx];
        pageBox=document.createElement("div"); pageBox.className="quran-page";
        pageBox.innerHTML='<div class="qp-head"><span>'+esc(L("سورة "+s.name,"Surah "+s.en))
          +'</span><span>'+esc(L("الجزء "+ar(s.j[idx])+" · صفحة "+ar(curPage),
            "Juz "+s.j[idx]+" · page "+curPage))+'</span></div>';
        ayahsBox=document.createElement("div"); ayahsBox.className="ayahs";
        ayahsBox.setAttribute("dir","rtl"); ayahsBox.setAttribute("lang","ar");
        pageBox.appendChild(ayahsBox);
        var foot=document.createElement("div"); foot.className="qp-foot";
        foot.setAttribute("aria-hidden","true");
        foot.innerHTML='<span class="qp-page-num">'+(LANG==="en"?curPage:ar(curPage))+'</span>';
        pageBox.appendChild(foot);
        wrap.appendChild(pageBox);
      }
      var sp=document.createElement("span");
      sp.className="ayah"; sp.setAttribute("data-ayah",idx);
      sp.setAttribute("role","button"); sp.setAttribute("tabindex","0");
      sp.setAttribute("aria-label",L("الآية "+ar(idx+1)+"، دوس للاستماع والتفسير",
        "Verse "+(idx+1)+", tap to listen and read the explanation"));
      sp.innerHTML=esc(ayahText(s,idx))+' <span class="a-num">'+(LANG==="en"?(idx+1):ar(idx+1))+'</span> ';
      (function(i){
        sp.addEventListener("click",function(){ playAyah(n,i,false); });
        sp.addEventListener("keydown",function(e){
          if(e.key==="Enter"||e.key===" "){ e.preventDefault(); playAyah(n,i,false); }
        });
      })(idx);
      ayahsBox.appendChild(sp);
    });
    $("tafsir-box").classList.add("hidden");
    var prev=$("btn-surah-prev"),next=$("btn-surah-next");
    prev.disabled=n===1; next.disabled=n===114;
    prev.textContent=n>1?L("السورة السابقة: "+surahByNum(n-1).name,"Previous: "+surahByNum(n-1).en):L("أول سور المصحف","First surah");
    next.textContent=n<114?L("السورة التالية: "+surahByNum(n+1).name,"Next: "+surahByNum(n+1).en):L("آخر سور المصحف","Last surah");
    prev.onclick=function(){ if(n>1) navigate("surah",String(n-1)); };
    next.onclick=function(){ if(n<114) navigate("surah",String(n+1)); };
    markReciteButtons();
  });
}

/* ---------- الأذكار ---------- */
var adhkarCat="morning", adhkarCounts={};
function adhkarStoreKey(){
  var d=new Date();
  return "hikaya-adhkar-"+d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
}
function loadAdhkarCounts(){
  try{ adhkarCounts=JSON.parse(localStorage.getItem(adhkarStoreKey())||"{}"); }
  catch(e){ adhkarCounts={}; }
}
function saveAdhkarCounts(){
  try{ localStorage.setItem(adhkarStoreKey(),JSON.stringify(adhkarCounts)); }catch(e){}
}
loadAdhkarCounts();
function renderAdhkar(){
  var chips=$("adhkar-chips"); chips.innerHTML="";
  ADHKAR_CATS.forEach(function(c){
    var b=document.createElement("button");
    b.type="button"; b.className="chip"+(c.id===adhkarCat?" on":"");
    b.textContent=L(c.name,c.en);
    b.addEventListener("click",function(){ adhkarCat=c.id; renderAdhkar(); });
    chips.appendChild(b);
  });
  var cat=null;
  ADHKAR_CATS.forEach(function(c){ if(c.id===adhkarCat) cat=c; });
  $("adhkar-desc").textContent=LANG==="en"
    ?"Morning, evening, after-prayer and bedtime adhkar with source, count and virtue. Tap the counter with each dhikr until you complete it."
    :cat.desc+" دوس زر العد مع كل ذكر حتى تتم العدد المطلوب.";
  var list=$("dhikr-list"); list.innerHTML="";
  var doneCount=0;
  ADHKAR[adhkarCat].forEach(function(d,idx){
    var key=adhkarCat+":"+idx;
    var cur=Math.min(adhkarCounts[key]||0,d.count);
    var done=cur>=d.count;
    if(done) doneCount++;
    var card=document.createElement("div");
    card.className="dhikr-card"+(done?" done":"");
    card.innerHTML='<div class="dhikr-text" dir="rtl" lang="ar">'+esc(d.text)+'</div>'
      +'<div class="dhikr-meta"><span class="tag">'+esc(L("يقال "+ar(d.count)+(d.count===1?" مرة":" مرات"),
          "Repeat "+d.count+(d.count===1?" time":" times")))+'</span>'
      +'<span class="tag">'+esc(d.source)+'</span></div>'
      +'<p class="dhikr-virtue">'+esc(d.virtue)+'</p>'
      +'<div class="dhikr-count">'
      +'<button class="count-btn" type="button">'+esc(done?L("تم بحمد الله","Completed, praise be to Allah"):L("عد معي","Count with me"))+'</button>'
      +'<span class="count-num">'+(LANG==="en"?cur+" / "+d.count:ar(cur)+" / "+ar(d.count))+'</span>'
      +'<button class="count-reset" type="button" aria-label="'+esc(L("تصفير هذا الذكر","Reset this dhikr"))+'">'+esc(L("تصفير","Reset"))+'</button>'
      +'</div>';
    var btn=card.querySelector(".count-btn");
    var num=card.querySelector(".count-num");
    btn.addEventListener("click",function(){
      var c=Math.min((adhkarCounts[key]||0)+1,d.count);
      adhkarCounts[key]=c; saveAdhkarCounts();
      num.textContent=LANG==="en"?c+" / "+d.count:ar(c)+" / "+ar(d.count);
      if(c>=d.count){
        card.classList.add("done");
        btn.textContent=L("تم بحمد الله","Completed, praise be to Allah");
        if(navigator.vibrate) navigator.vibrate(120);
        updateAdhkarProgress();
      }
    });
    card.querySelector(".count-reset").addEventListener("click",function(){
      adhkarCounts[key]=0; saveAdhkarCounts(); renderAdhkar();
    });
    list.appendChild(card);
  });
  updateAdhkarProgress();
  function updateAdhkarProgress(){
    var total=ADHKAR[adhkarCat].length,done=0;
    ADHKAR[adhkarCat].forEach(function(d,idx){
      if((adhkarCounts[adhkarCat+":"+idx]||0)>=d.count) done++;
    });
    $("adhkar-progress-text").textContent=L(
      "أتممت "+ar(done)+" من "+ar(total)+" من "+cat.name,
      "Completed "+done+" of "+total+" "+cat.en);
    $("adhkar-progress-sub").textContent=done===total
      ?L("تقبل الله منك، أتممتها كلها اليوم.","May Allah accept it; you completed them all today.")
      :L("عداد اليوم يحفظ تقدمك.","Today's counter saves your progress.");
    $("adhkar-progress-fill").style.width=(total?done/total*100:0)+"%";
  }
}

/* ---------- السبحة الإلكترونية ---------- */
var tasbihIdx=0, tasbihCount=0, tasbihTarget=null, tasbihTotal=0, tasbihRounds=0;
try{ tasbihTotal=parseInt(localStorage.getItem("hikaya-tasbih-total")||"0",10)||0; }catch(e){}
function renderTasbih(){
  var chips=$("tasbih-chips"); chips.innerHTML="";
  TASBIH.forEach(function(t,idx){
    var b=document.createElement("button");
    b.type="button"; b.className="chip"+(idx===tasbihIdx?" on":"");
    b.textContent=t.text.length>34?t.text.slice(0,34)+"…":t.text;
    b.setAttribute("aria-label",t.text);
    b.addEventListener("click",function(){
      tasbihIdx=idx; tasbihCount=0; tasbihRounds=0; tasbihTarget=null; renderTasbih();
    });
    chips.appendChild(b);
  });
  var t=TASBIH[tasbihIdx];
  if(!tasbihTarget) tasbihTarget=t.target;
  $("tasbih-phrase").textContent=t.text;
  $("tasbih-virtue").textContent=t.virtue+" ("+t.source+")";
  $("btn-tasbih-target").textContent=L("الهدف: "+ar(tasbihTarget)+" — دوس للتغيير",
    "Target: "+tasbihTarget+" — tap to change");
  updateTasbih();
}
function updateTasbih(){
  $("tasbih-num").textContent=LANG==="en"?tasbihCount:ar(tasbihCount);
  $("tasbih-of").textContent=L("من "+ar(tasbihTarget),"of "+tasbihTarget);
  var circ=2*Math.PI*90;
  var fg=$("tasbih-ring-fg");
  fg.style.strokeDasharray=circ;
  fg.style.strokeDashoffset=circ*(1-Math.min(tasbihCount/tasbihTarget,1));
  $("tasbih-total").textContent=L(
    "مجموع تسبيحك المحفوظ: "+ar(tasbihTotal)+" تسبيحة"
      +(tasbihRounds?" · أتممت الهدف "+ar(tasbihRounds)+(tasbihRounds===1?" مرة":" مرات")+" في هذه الجلسة":""),
    "Your saved total: "+tasbihTotal+" tasbih"
      +(tasbihRounds?" · target completed "+tasbihRounds+" time(s) this session":""));
}
$("btn-tasbih").addEventListener("click",function(){
  tasbihCount++; tasbihTotal++;
  try{ localStorage.setItem("hikaya-tasbih-total",String(tasbihTotal)); }catch(e){}
  if(tasbihCount>=tasbihTarget){
    tasbihRounds++;
    if(navigator.vibrate) navigator.vibrate([120,60,180]);
    toast(L("تقبل الله منك، أتممت "+ar(tasbihTarget)+" من «"+TASBIH[tasbihIdx].text+"».",
      "May Allah accept it; you completed "+tasbihTarget+"."));
    tasbihCount=0;
  }else if(navigator.vibrate) navigator.vibrate(12);
  updateTasbih();
});
$("btn-tasbih-reset").addEventListener("click",function(){
  tasbihCount=0; tasbihRounds=0; updateTasbih();
});
$("btn-tasbih-target").addEventListener("click",function(){
  var opts=[33,100,500,1000];
  var i=opts.indexOf(tasbihTarget);
  tasbihTarget=opts[(i+1)%opts.length];
  tasbihCount=0; renderTasbih();
});

/* ---------- الوثائقيات وتصنيف الفيديوهات ---------- */
/* مدة كل فيديو بالثواني، مقاسة من ملفات الفيديو نفسها */
var VIDEO_DUR={"alaqraa":100,"ashab-alfil":80,"ashab-alghar":95,"ashab-assabt":92,
 "ashab-janna":172,"asiya":75,"baghi-kalb":139,"baqara":176,"bilal":180,"bilqis":104,
 "dhulqarnayn":180,"doc-adhan":205,"doc-hajj":171,"doc-kaaba":173,"doc-masjid":163,
 "doc-quran":186,"ghusn-shawk":157,"hamza":205,"hawa":51,"hirra":137,"jafar-habasha":242,
 "jurayj":86,"kafl":181,"kahf":177,"kanz-ard":130,"khadija":198,"luqman":184,
 "maryam":225,"mashitat":90,"mumin-firaun":194,"mumin-yasin":167,"musa-alkhidr":89,
 "mutasaddiq":164,"naml-hudhud":164,"namrud":152,"qareen":69,"qarun":81,"qarya":174,
 "qatil":194,"saba-arim":139,"sahib-aljannatayn":70,"salman":210,"saqi-kalb":157,
 "suhayb":160,"talut":186,"ukhdud":218,"umm-musa":190,"uzayr":147};
function videoDurText(v){
  var s=VIDEO_DUR[v.id]; if(!s) return "";
  var m=Math.floor(s/60), r=s%60;
  var t=m+":"+(r<10?"0":"")+r;
  return LANG==="en"?t:ar(t);
}
/* بطاقة الفيديو زي الصفحة الرئيسية في يوتيوب: صورة مصغرة كبيرة
   من مشهد الفيديو نفسه، وتحتها صورة القناة والعنوان والوصف */
function videoCard(v){
  var b=document.createElement("button");
  b.type="button"; b.className="video-card"; b.style.setProperty("--sc",v.color);
  b.setAttribute("aria-label",L("فيديو "+v.name,"Video: "+v.en));
  var dur=videoDurText(v);
  b.innerHTML='<span class="v-thumb">'
    +'<img src="assets/posters/'+v.id+'.jpg" alt="" loading="lazy" decoding="async">'
    +'<span class="v-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5Z"/></svg></span>'
    +(v.doc?'<span class="doc-badge">'+esc(L("فيلم وثائقي","Documentary"))+'</span>':"")
    +(dur?'<span class="v-dur" aria-hidden="true">'+dur+'</span>':"")
    +'</span>'
    +'<span class="v-meta">'
    +'<span class="v-avatar" aria-hidden="true"><img src="assets/icon-192.png" alt="" loading="lazy" decoding="async"></span>'
    +'<span class="v-text">'
    +'<span class="v-name">'+esc(LANG==="en"?v.en:v.name)+'</span>'
    +'<span class="v-sub">'+esc(L("حكاية وعبرة · "+(v.doc?"فيلم وثائقي":"قصص مصورة بالفيديو"),
        "Hikaya wa Ibra · "+(v.doc?"Documentary":"Video stories")))+'</span>'
    +'<span class="v-sum">'+esc(LANG==="en"?v.enSummary:v.summary)+'</span>'
    +'</span></span>';
  b.addEventListener("click",function(){ navigate("video",v.id); });
  return b;
}
function renderDocs(){
  var grid=$("doc-grid"); grid.innerHTML="";
  VIDEOS.forEach(function(v){ if(v.doc) grid.appendChild(videoCard(v)); });
}
var videoFilter="all";
var _renderVideos=renderVideos;
renderVideos=function(){
  var bar=$("video-filter");
  if(bar){
    bar.innerHTML="";
    [["all",L("كل الفيديوهات","All videos")],
     ["stories",L("قصص مصورة","Video stories")],
     ["docs",L("وثائقيات","Documentaries")]].forEach(function(pair){
      var b=document.createElement("button");
      b.type="button"; b.className="chip"+(videoFilter===pair[0]?" on":"");
      b.textContent=pair[1];
      b.addEventListener("click",function(){ videoFilter=pair[0]; renderVideos(); });
      bar.appendChild(b);
    });
  }
  var grid=$("video-grid"); grid.innerHTML="";
  VIDEOS.forEach(function(v){
    if(videoFilter==="docs"&&!v.doc) return;
    if(videoFilter==="stories"&&v.doc) return;
    grid.appendChild(videoCard(v));
  });
};

/* ---------- بحث شامل: أقسام جديدة ---------- */
if(typeof searchIndex==="function"){
  var _searchIndex=searchIndex;
  searchIndex=function(){
    var idx=_searchIndex();
    idx.push({tag:"المصحف",tagEn:"Qur'an",title:"المصحف المرتل بالتفسير",titleEn:"The Qur'an with Recitation & Tafsir",
      sub:"١١٤ سورة بخمسة قرّاء وتفسير الميسر",subEn:"114 surahs with five reciters and Al-Muyassar tafsir",
      hay:"مصحف قرآن سورة تلاوة تفسير مرتل الفاتحة الكهف يس الملك البقرة quran mushaf surah",
      go:function(){ navigate("mushaf"); }});
    ADHKAR_CATS.forEach(function(c){
      idx.push({tag:"الأذكار",tagEn:"Adhkar",title:c.name,titleEn:c.en,
        sub:c.desc,subEn:"Documented adhkar with source and count",
        hay:c.name+" أذكار ذكر "+c.en,go:function(){ adhkarCat=c.id; navigate("adhkar"); }});
    });
    idx.push({tag:"التسبيح",tagEn:"Tasbih",title:"السبحة الإلكترونية",titleEn:"Electronic Tasbih",
      sub:"عداد تسبيح بعبارات موثقة",subEn:"A tasbih counter with documented phrases",
      hay:"سبحة تسبيح عداد سبحان الله tasbih",go:function(){ navigate("tasbih"); }});
    DOCS.forEach(function(d){
      idx.push({tag:"وثائقيات",tagEn:"Documentaries",title:d.name,titleEn:d.en,
        sub:d.summary,subEn:d.enSummary,hay:d.name+" "+d.summary+" "+d.en+" وثائقي فيلم",
        go:function(){ navigate("video",d.id); }});
    });
    return idx;
  };
}

/* ---------- التنقل: أقسام جديدة ---------- */
ROUTE_SCREENS.mushaf="screen-mushaf"; ROUTE_SCREENS.surah="screen-surah";
ROUTE_SCREENS.adhkar="screen-adhkar"; ROUTE_SCREENS.tasbih="screen-tasbih";
ROUTE_SCREENS.docs="screen-docs";
var MORE_ROUTES={mushaf:1,surah:1,adhkar:1,tasbih:1,docs:1};
var _showMore=show;
show=function(id){
  ["screen-mushaf","screen-surah","screen-adhkar","screen-tasbih","screen-docs"]
    .forEach(function(s){ $(s).classList.toggle("hidden",s!==id); });
  _showMore(id);
};
var _updateChromeMore=updateChrome;
updateChrome=function(route){
  _updateChromeMore(route);
  if(MORE_ROUTES[route.name]){
    var active={mushaf:"mushaf",surah:"mushaf",adhkar:"adhkar",tasbih:"adhkar",docs:"videos"}[route.name];
    var items=document.querySelectorAll(".bn-item");
    for(var i=0;i<items.length;i++)
      items[i].classList.toggle("on",items[i].getAttribute("data-go")===active);
    $("btn-top-back").classList.toggle("show",true);
    var titles={mushaf:["المصحف المرتل بالتفسير — سبيل النور","The Qur'an — Sabil An-Noor"],
      surah:["سورة من المصحف — سبيل النور","A Surah — Sabil An-Noor"],
      adhkar:["الأذكار — سبيل النور","Adhkar — Sabil An-Noor"],
      tasbih:["السبحة الإلكترونية — سبيل النور","Electronic Tasbih — Sabil An-Noor"],
      docs:["أفلام وثائقية دينية — سبيل النور","Islamic Documentaries — Sabil An-Noor"]};
    document.title=LANG==="en"?titles[route.name][1]:titles[route.name][0];
  }
};
var _renderRouteMore=renderRoute;
renderRoute=function(route,opts){
  opts=opts||{};
  /* المصحف وقصص الفيديو بملء الشاشة: العرض الواسع يتفعل من هنا */
  document.body.setAttribute("data-route",route.name);
  if(!MORE_ROUTES[route.name]){ _renderRouteMore(route,opts); return; }
  closeModal();
  if(!opts.keepMedia) stopAllMedia(true);
  if(typeof contest!=="undefined"&&contest&&!contest.done&&!contest.answered){
    contest.left=Math.max(0,Math.ceil((contest.deadline-Date.now())/1000));
    contest.deadline=0;
  }
  if(typeof contestTimer!=="undefined") clearInterval(contestTimer);
  currentRoute=route;
  clearWorld();
  setAhatDuck(route.name==="surah"?0.15:0.55);
  if(route.name==="mushaf") renderMushaf();
  else if(route.name==="surah") renderSurah(route.param);
  else if(route.name==="adhkar") renderAdhkar();
  else if(route.name==="tasbih") renderTasbih();
  else if(route.name==="docs") renderDocs();
  show(ROUTE_SCREENS[route.name]);
  window.scrollTo(0,0);
  updateChrome(route);
};

/* ---------- العربية / English: نصوص الأقسام الجديدة ---------- */
var MORE_I18N={
 "المصحف المرتل بالتفسير":"The Qur'an: Recitation & Tafsir",
 "القرآن الكريم كاملًا مرتبًا من الفاتحة إلى الناس بالرسم العثماني، مع تفسير الميسر لكل آية وتلاوة مرتلة لكل سورة وآية بأصوات العفاسي وعبد الباسط والحصري والمنشاوي ومصطفى إسماعيل.":
 "The complete Qur'an from Al-Fatiha to An-Nas in Uthmani script, with Al-Muyassar explanation for every verse and recitation of every surah and verse by Alafasy, Abdul Basit, Al-Husary, El-Minshawi and Mustafa Ismail.",
 "اقرأ واستمع وتدبر ←":"Read, listen & reflect →",
 "الأذكار":"Adhkar",
 "أذكار الصباح والمساء وبعد الصلاة وقبل النوم كاملة موثقة بالمصدر وعدد المرات وفضل كل ذكر، مع عداد يعد معك حتى تتمها.":
 "Morning, evening, after-prayer and bedtime adhkar, documented with source, count and virtue, with a counter that counts with you.",
 "اذكر الله ←":"Remember Allah →",
 "السبحة الإلكترونية":"Electronic Tasbih",
 "عداد تسبيح إلكتروني بعبارات موثقة وفضل كل عبارة ومصدرها، يهتز هاتفك عند إتمام العدد، ويحفظ مجموع تسبيحك.":
 "An electronic tasbih counter with documented phrases and virtues; your phone vibrates when you complete the count, and your total is saved.",
 "سبح الآن ←":"Start tasbih →",
 "أفلام وثائقية دينية":"Islamic Documentaries",
 "وثائقيات قصيرة بصور حقيقية وتعليق موثق: الكعبة المشرفة والمسجد النبوي ورحلة الحج وجمع القرآن الكريم وقصة الأذان.":
 "Short documentaries with real licensed photos and documented narration: the Kaaba, the Prophet's Mosque, the Hajj journey, compiling the Qur'an, and the story of the adhan.",
 "شاهد الوثائقيات ←":"Watch documentaries →",
 "ثمان وأربعون قصة ووثائقيًا بفيديوهات مصممة بصور حقيقية مرخصة وترجمة مكتوبة وصوت الراوي داخل التطبيق، لكل منها ملخصها وعبرتها ومصدرها الموثق.":
 "Forty-eight stories and documentaries designed with real licensed photos, written subtitles and narration inside the app, each with summary, lesson and documented source.",
 "سيرة النبي محمد ﷺ كاملة في ثمانية عشر فصلًا: من مولده وبعثته وهجرته وغزواته الكبرى وفتح مكة إلى حجة الوداع وشمائله، للقراءة والاستماع.":
 "The complete biography of Prophet Muhammad ﷺ in eighteen chapters: birth, revelation, Hijrah, great battles, the conquest of Makkah, the Farewell Pilgrimage and his character, to read and hear.",
 "ثلاث وأربعون قصة من القرآن والسنة الصحيحة: أصحاب الكهف ومؤمن آل فرعون وسلمان الفارسي وبلال وخديجة وغيرها، بعبرتها ومصدرها، للقراءة والاستماع والمشاهدة.":
 "Forty-three stories from the Qur'an and authentic Sunnah: the People of the Cave, the believer of Pharaoh's house, Salman, Bilal, Khadijah and more, with lesson and source, to read, hear and watch.",
 "قصص ووثائقيات دينية مصورة بالفيديو داخل التطبيق بمشاهد حقيقية مرخصة وترجمة مكتوبة وصوت الراوي، دون وجوه ظاهرة ودون حوار مخترع، لكل منها ملخصها وعبرتها ومصدرها الموثق. تتوقف الآهات تلقائيًا أثناء المشاهدة.":
 "Islamic stories and documentaries on video inside the app with real licensed scenes, written subtitles and narration, no visible faces and no invented dialogue, each with summary, lesson and source. The ahat pauses automatically while watching.",
 "سيرة سيدنا محمد ﷺ كاملة في ثمانية عشر فصلًا موثقة من القرآن وصحيح السنة وكتب السيرة المعتمدة، من مولده في عام الفيل إلى وفاته ﷺ وشمائله وأخلاقه، تقرؤها بتقليب الصفحات أو تستمع إليها بصوت الحكواتي الثقيل.":
 "The complete biography of Prophet Muhammad ﷺ in eighteen documented chapters from the Qur'an, authentic Sunnah and trusted Seerah books, from his birth to his death and character, to read page by page or hear.",
 "١٨ فصلًا للقراءة والاستماع":"18 chapters to read and hear",
 "٤٣ قصة من القرآن والسنة":"43 stories from Qur'an and Sunnah",
 "٤٨ قصة ووثائقيًا بالفيديو":"48 video stories & documentaries",
 "١١٤ سورة بخمسة قرّاء وتفسير الميسر":"114 surahs, five reciters & Al-Muyassar tafsir",
 "صباح ومساء وبعد الصلاة ونوم":"Morning, evening, after prayer & sleep",
 "عداد تسبيح بعبارات موثقة":"A tasbih counter with documented phrases",
 "الكعبة والمسجد النبوي والحج وجمع القرآن":"The Kaaba, the Prophet's Mosque, Hajj & compiling the Qur'an",
 "المصحف":"Qur'an","الفيديو":"Video",
 "القرآن الكريم كاملًا مرتبًا من سورة الفاتحة إلى سورة الناس بالرسم العثماني، مع تفسير الميسر من مجمع الملك فهد لطباعة المصحف الشريف لكل آية، وتلاوة مرتلة لكل سورة وآية تختار قارئها: مشاري راشد العفاسي أو عبد الباسط عبد الصمد أو محمود خليل الحصري أو محمد صديق المنشاوي أو مصطفى إسماعيل. التلاوة تبث مباشرة وتحتاج اتصالًا بالإنترنت، ونص الآيات والتفسير داخل التطبيق.":
 "The complete Qur'an from Al-Fatiha to An-Nas in Uthmani script, with Al-Muyassar explanation from the King Fahd Complex for every verse, and recitation of every surah and verse by your choice of Mishary Rashid Alafasy, Abdul Basit Abdus-Samad, Mahmoud Khalil Al-Husary, Mohamed Siddiq El-Minshawi or Mustafa Ismail. Recitation streams online; the text and explanation are inside the app.",
 "انتقل إلى جزء":"Go to juz","أو صفحة من المصحف":"or a mushaf page",
 "اذهب إلى الصفحة":"Go to page",
 "لا توجد سورة بهذا الاسم، جرّب اسمًا آخر مثل: الفاتحة، الكهف، يس.":
 "No surah with that name; try another such as Al-Fatiha, Al-Kahf or Ya-Sin.",
 "جار تحميل المصحف الشريف…":"Loading the Qur'an…",
 "استمع إلى السورة كاملة":"Listen to the whole surah",
 "تلاوة السورة كاملة":"Whole surah recitation",
 "تلاوة آية آية مع التظليل":"Verse by verse with highlighting",
 "سرعة هادئة":"Calm speed","السرعة الطبيعية":"Natural speed","أسرع قليلًا":"Slightly faster",
 "مشاري راشد العفاسي":"Mishary Rashid Alafasy","عبد الباسط عبد الصمد":"Abdul Basit Abdus-Samad",
 "محمود خليل الحصري":"Mahmoud Khalil Al-Husary","محمد صديق المنشاوي":"Mohamed Siddiq El-Minshawi",
 "مصطفى إسماعيل":"Mustafa Ismail",
 "استمع إلى الآية":"Listen to the verse",
 "انسخ الآية وتفسيرها":"Copy verse & explanation",
 "التفسير من «التفسير الميسر» — مجمع الملك فهد لطباعة المصحف الشريف. نص الآية بالرسم العثماني.":
 "Explanation from Al-Tafsir Al-Muyassar, King Fahd Complex. Verse text in Uthmani script.",
 "فهرس سور المصحف":"Surah index",
 "أذكار الصباح والمساء وبعد الصلاة وقبل النوم، موثقة بالمصدر وعدد المرات وفضل كل ذكر. دوس زر العد مع كل ذكر حتى تتم العدد المطلوب.":
 "Morning, evening, after-prayer and bedtime adhkar with source, count and virtue. Tap the counter with each dhikr until you complete it.",
 "أذكار الصباح والمساء":"Morning & evening adhkar",
 "اختر عبارة التسبيح ثم دوس الدائرة مع كل تسبيحة، ويهتز هاتفك عند إتمام العدد المطلوب بإذن الله.":
 "Choose a tasbih phrase, then tap the circle with each count; your phone vibrates when you complete the target.",
 "دوس للتسبيح":"Tap to count","تصفير العداد":"Reset counter",
 "وثائقيات قصيرة بصور حقيقية مرخصة وتعليق صوتي موثق بالمصدر، دون حوار مخترع ودون موسيقى. تتوقف الآهات تلقائيًا أثناء المشاهدة.":
 "Short documentaries with real licensed photos and documented narration, no invented dialogue and no music. The ahat pauses automatically while watching."
};
for(var _mk in MORE_I18N) I18N[_mk]=MORE_I18N[_mk];
var _applyStaticLangMore=applyStaticLang;
applyStaticLang=function(){
  _applyStaticLangMore();
  var ver=$("app-version"); if(ver) ver.textContent=LANG==="en"?"5.4":"٥.٤";
  applyReciterLabel();
  var ph={"mushaf-search":L("ابحث عن سورة… مثل: الكهف، يس، الملك","Search a surah… e.g. Al-Kahf, Ya-Sin, Al-Mulk")};
  for(var pid in ph){ var el=$(pid); if(el) el.placeholder=ph[pid]; }
  if(currentRoute.name==="mushaf") renderMushaf();
  else if(currentRoute.name==="surah") renderSurah(String(curSurah));
  else if(currentRoute.name==="adhkar") renderAdhkar();
  else if(currentRoute.name==="tasbih") renderTasbih();
  else if(currentRoute.name==="docs") renderDocs();
  else if(currentRoute.name==="videos") renderVideos();
};

/* ---------- بدء: رابط مباشر للأقسام الجديدة ---------- */
APP_VERSION="٥.٤";
$("app-version").textContent=LANG==="en"?"5.4":APP_VERSION;
(function(){
  var m=(location.hash||"").match(/^#\/(mushaf|surah|adhkar|tasbih|docs)(?:\/([a-z0-9-]+))?/);
  if(m&&currentRoute.name!==m[1]){
    navigate(m[1],m[2]||null,{replace:true});
  }
  /* أول فتح على قسم بملء الشاشة: فعّل العرض الواسع، ولو فتح على
     قصص الفيديو على طول أعد رسمها بالصور المصغرة والمدة */
  document.body.setAttribute("data-route",currentRoute.name);
  if(currentRoute.name==="videos") renderVideos();
})();

/* زر مشاهدة الفيديو داخل صفحة القصة */
(function(){
  var btn=$("btn-tale-video");
  if(!btn) return;
  var _renderRouteTale=renderRoute;
  renderRoute=function(route,opts){
    _renderRouteTale(route,opts);
    if(route.name==="tale"){
      var has=VIDEOS.some(function(v){ return v.id===route.param; });
      btn.classList.toggle("hidden",!has);
      btn.textContent=L("شاهد القصة بالفيديو","Watch the story video");
      btn.onclick=function(){ navigate("video",route.param); };
    }
  };
})();
