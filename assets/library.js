"use strict";
/* ===== مكتبة حكاية وعبرة: السيرة النبوية، قصص دينية موثقة، أحاديث صحيحة،
   بحث شامل، مشاركة ودعوة وتثبيت بنوافذ واضحة ===== */

/* فصل إضافي موثق لكل نبي يُضاف إلى صفحات قصته */
STORIES.forEach(function(st){
  if(PROPHET_EXTRA[st.id] && st.paras.indexOf(PROPHET_EXTRA[st.id])===-1)
    st.paras.push(PROPHET_EXTRA[st.id]);
});

/* ---------- صوت المكتبة: مشغل واحد للسيرة والقصص والأحاديث ---------- */
var libAudio=new Audio(); libAudio.preload="metadata";
var libCtx=null; /* {kind:"sirach"|"tale"|"hadith", id:...} */
var _stopAllMedia=stopAllMedia;
stopAllMedia=function(resume){
  if(!libAudio.paused) libAudio.pause();
  _stopAllMedia(resume);
  libMarkButtons();
};
function libPauseOthers(){
  if(!storyAudio.paused) storyAudio.pause();
  if(!sampleAudio.paused) sampleAudio.pause();
  var v=$("video-player"); if(v&&!v.paused) v.pause();
}
libAudio.addEventListener("play",function(){ libPauseOthers(); suspendAhat(); libMarkButtons(); });
libAudio.addEventListener("pause",function(){
  libMarkButtons();
  if(storyAudio.paused&&sampleAudio.paused) resumeAhat();
});
libAudio.addEventListener("ended",function(){
  libAudio.currentTime=0; libMarkButtons(); resumeAhat();
});
libAudio.addEventListener("error",function(){
  if(libAudio.src) toast(L("تعذر تشغيل الصوت، جرّب مرة أخرى.","Could not play the audio, please try again."));
});
libAudio.addEventListener("loadedmetadata",function(){
  if(libCtx&&(libCtx.kind==="sirach"||libCtx.kind==="tale"))
    $(libCtx.kind+"-dur").textContent=fmtTime(libAudio.duration);
});
libAudio.addEventListener("timeupdate",function(){
  if(libCtx&&(libCtx.kind==="sirach"||libCtx.kind==="tale")){
    if(libAudio.duration)
      $(libCtx.kind+"-progress").value=(libAudio.currentTime/libAudio.duration*100);
    $(libCtx.kind+"-cur").textContent=fmtTime(libAudio.currentTime);
  }
});
function libPlay(kind,id,src){
  if(libCtx&&libCtx.kind===kind&&String(libCtx.id)===String(id)
     &&libAudio.getAttribute("data-src")===src){
    if(libAudio.paused) libAudio.play().catch(function(){});
    else libAudio.pause();
    return;
  }
  libCtx={kind:kind,id:id};
  libAudio.src=src; libAudio.setAttribute("data-src",src);
  libAudio.currentTime=0;
  var rateEl=$(kind+"-rate");
  libAudio.playbackRate=rateEl?parseFloat(rateEl.value)||1:1;
  libAudio.play().catch(function(){
    toast(L("تعذر التشغيل، جرّب مرة أخرى.","Playback failed, please try again."));
  });
  libMarkButtons();
}
function libMarkButtons(){
  ["sirach","tale"].forEach(function(p){
    var lbl=$(p+"-listen-label"), stop=$("btn-"+p+"-stop");
    if(!lbl) return;
    var mine=libCtx&&libCtx.kind===p;
    lbl.textContent=(mine&&!libAudio.paused)?L("إيقاف مؤقت","Pause"):L("استمع الآن","Listen now");
    if(stop) stop.classList.toggle("hidden",!(mine&&(!libAudio.paused||libAudio.currentTime>0)));
  });
  var btns=document.querySelectorAll(".hadith-listen");
  for(var i=0;i<btns.length;i++){
    var idx=btns[i].getAttribute("data-hidx");
    var on=libCtx&&libCtx.kind==="hadith"&&String(libCtx.id)===String(idx)&&!libAudio.paused;
    btns[i].classList.toggle("playing",!!on);
    var sp=btns[i].querySelector("span");
    if(sp) sp.textContent=on?L("إيقاف مؤقت","Pause"):L("استمع إلى الحديث","Listen to the hadith");
  }
}

/* ---------- قارئ عام بتقليب صفحات: فصول السيرة والقصص ---------- */
function makeReader(prefix,items,opts){
  var pages=[],pageIdx=0,curIdx=0,curId=null;
  function renderPage(dir){
    var box=$(prefix+"-page-text");
    box.innerHTML=pages[pageIdx]||"";
    box.className="page-text"+(pageIdx===pages.length-1?" lesson-page":"");
    $(prefix+"-page-indicator").textContent=L(
      "صفحة "+ar(pageIdx+1)+" من "+ar(pages.length),
      "Page "+(pageIdx+1)+" of "+pages.length);
    $("btn-"+prefix+"-prev-page").disabled=pageIdx===0;
    $("btn-"+prefix+"-next-page").disabled=pageIdx===pages.length-1;
    var pager=$(prefix+"-pager");
    pager.classList.remove("flip-next","flip-prev");
    if(dir){ void pager.offsetWidth; pager.classList.add(dir>0?"flip-next":"flip-prev"); }
  }
  function turn(d){
    var n=pageIdx+d;
    if(n<0||n>=pages.length) return;
    pageIdx=n; renderPage(d);
  }
  $("btn-"+prefix+"-next-page").addEventListener("click",function(){ turn(1); });
  $("btn-"+prefix+"-prev-page").addEventListener("click",function(){ turn(-1); });
  $(prefix+"-pager").addEventListener("click",function(e){
    if(e.clientX<28||e.clientX>window.innerWidth-28) return;
    var r=this.getBoundingClientRect(),x=e.clientX-r.left;
    var forward=LANG==="en"?x>r.width/2:x<r.width/2;
    turn(forward?1:-1);
  });
  document.addEventListener("keydown",function(e){
    if(currentRoute.name!==opts.route) return;
    var tag=(document.activeElement||{}).tagName;
    if(tag==="INPUT"||tag==="SELECT"||tag==="TEXTAREA") return;
    if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight") return;
    var forward=LANG==="en"?e.key==="ArrowRight":e.key==="ArrowLeft";
    turn(forward?1:-1);
  });
  $("btn-"+prefix+"-listen").addEventListener("click",function(){
    libPlay(prefix,items[curIdx].id,opts.audioDir+items[curIdx].id+".mp3");
  });
  $("btn-"+prefix+"-stop").addEventListener("click",function(){
    libAudio.pause(); libAudio.currentTime=0; libMarkButtons(); resumeAhat();
  });
  $(prefix+"-rate").addEventListener("change",function(){
    libAudio.playbackRate=parseFloat(this.value)||1;
  });
  $(prefix+"-progress").addEventListener("input",function(){
    if(libAudio.duration&&libCtx&&libCtx.kind===prefix)
      libAudio.currentTime=this.value/100*libAudio.duration;
  });
  $("btn-"+prefix+"-prev").addEventListener("click",function(){
    if(curIdx>0) navigate(opts.route,items[curIdx-1].id);
  });
  $("btn-"+prefix+"-next").addEventListener("click",function(){
    if(curIdx<items.length-1) navigate(opts.route,items[curIdx+1].id);
  });
  function render(id){
    var idx=0,found=false;
    for(var i=0;i<items.length;i++) if(items[i].id===id){idx=i;found=true;break;}
    if(!found&&id){
      currentRoute={name:opts.route,param:items[0].id};
      try{ history.replaceState(currentRoute,"",hashFor(currentRoute)); }catch(e){}
    }
    var same=(curId===items[idx].id&&pages.length>0);
    curIdx=idx; curId=items[idx].id;
    var it=items[idx];
    $(prefix+"-hero").style.setProperty("--sc",it.color);
    var medal=$(prefix+"-medal");
    medal.style.setProperty("--sc",it.color);
    medal.textContent=opts.medal(it,idx);
    $(prefix+"-name").textContent=opts.name(it,idx);
    $(prefix+"-title").textContent=opts.title(it,idx);
    if(opts.verse){
      $(prefix+"-verse").textContent=it.verse||"";
      $(prefix+"-verse-ref").textContent=it.verseRef||"";
    }
    pages=it.paras.map(function(p){ return esc(p); });
    if(LANG==="en") pages.unshift("<b>Summary:</b> "+esc(it.enSummary)
      +"<br><br><i>The full text below is in Arabic; listen to the narration or read it page by page.</i>");
    pages.push("<b>"+L("العبرة:","The lesson:")+"</b> "+esc(it.lesson));
    if(!same) pageIdx=0;
    pageIdx=Math.min(pageIdx,pages.length-1);
    renderPage(0);
    $(prefix+"-source").textContent=L("المصدر: ","Source: ")+it.source;
    var prev=$("btn-"+prefix+"-prev"),next=$("btn-"+prefix+"-next");
    prev.disabled=idx===0; next.disabled=idx===items.length-1;
    prev.textContent=idx>0?opts.prevLabel(items[idx-1],idx-1):opts.firstLabel;
    next.textContent=idx<items.length-1?opts.nextLabel(items[idx+1],idx+1):opts.lastLabel;
    if(!(libCtx&&libCtx.kind===prefix&&String(libCtx.id)===String(it.id))){
      $(prefix+"-progress").value=0;
      $(prefix+"-cur").textContent=fmtTime(0);
      $(prefix+"-dur").textContent=fmtTime(0);
    }
    libMarkButtons();
  }
  return {render:render};
}
var sirachReader=makeReader("sirach",SIRA,{
  route:"sirach",audioDir:"assets/audio/sira/",
  medal:function(it,idx){ return LANG==="en"?String(idx+1):ar(idx+1); },
  name:function(it,idx){ return L("الفصل "+ar(idx+1)+": "+it.title,
    "Chapter "+(idx+1)+": "+it.en); },
  title:function(it){ return L(it.summary,it.enSummary); },
  prevLabel:function(it,idx){ return L("الفصل السابق: "+it.title,"Previous: "+it.en); },
  nextLabel:function(it,idx){ return L("الفصل التالي: "+it.title,"Next: "+it.en); },
  firstLabel:"أول فصول السيرة",lastLabel:"آخر فصول السيرة"
});
var taleReader=makeReader("tale",TALES,{
  route:"tale",audioDir:"assets/audio/tales/",verse:true,
  medal:function(it){ return LANG==="en"?it.en.charAt(0):it.name.charAt(0); },
  name:function(it){ return L("قصة "+it.name,it.en); },
  title:function(it){ return L(it.title,it.enSummary); },
  prevLabel:function(it){ return L("القصة السابقة: "+it.name,"Previous: "+it.en); },
  nextLabel:function(it){ return L("القصة التالية: "+it.name,"Next: "+it.en); },
  firstLabel:"أول القصص",lastLabel:"آخر القصص"
});

/* ---------- قوائم السيرة والقصص والأحاديث ---------- */
function renderSira(){
  var q=normAr(($("sira-search").value||"").trim());
  var list=$("sira-list"); list.innerHTML="";
  var shown=0;
  SIRA.forEach(function(ch,idx){
    if(q&&normAr(ch.title).indexOf(q)===-1&&normAr(ch.summary).indexOf(q)===-1
       &&ch.en.toLowerCase().indexOf(q)===-1) return;
    var b=document.createElement("button");
    b.type="button"; b.className="chapter-card"; b.style.setProperty("--sc",ch.color);
    b.setAttribute("aria-label",L("الفصل "+ar(idx+1)+": "+ch.title,
      "Chapter "+(idx+1)+": "+ch.en));
    b.innerHTML='<span class="ch-num" aria-hidden="true">'+(LANG==="en"?(idx+1):ar(idx+1))+'</span>'
      +'<span><span class="ch-t">'+esc(L(ch.title,ch.en))+'</span>'
      +'<span class="ch-d">'+esc(L(ch.summary,ch.enSummary))+'</span></span>'
      +'<span class="ch-go">'+L("اقرأ واستمع ←","Read & listen →")+'</span>';
    b.addEventListener("click",function(){ navigate("sirach",ch.id); });
    list.appendChild(b); shown++;
  });
  $("sira-empty").classList.toggle("hidden",shown>0);
}
function renderTales(){
  var q=normAr(($("tales-search").value||"").trim());
  var grid=$("tales-grid"); grid.innerHTML="";
  var shown=0;
  TALES.forEach(function(t){
    if(q&&normAr(t.name).indexOf(q)===-1&&normAr(t.title).indexOf(q)===-1
       &&t.en.toLowerCase().indexOf(q)===-1) return;
    var b=document.createElement("button");
    b.type="button"; b.className="story-card"; b.style.setProperty("--sc",t.color);
    b.setAttribute("aria-label",L("قصة "+t.name+"، "+t.title,t.en));
    b.innerHTML='<span class="story-medal" style="--sc:'+t.color+'" aria-hidden="true">'
      +(LANG==="en"?t.en.charAt(0):t.name.charAt(0))+'</span>'
      +'<span class="st-name">'+esc(L(t.name,t.en))+'</span>'
      +'<span class="st-title">'+esc(L(t.title,t.enSummary))+'</span>'
      +'<span class="st-go">'+L("اقرأ واستمع ←","Read & listen →")+'</span>';
    b.addEventListener("click",function(){ navigate("tale",t.id); });
    grid.appendChild(b); shown++;
  });
  $("tales-empty").classList.toggle("hidden",shown>0);
}
var hadithCat="الكل", pendingHadithQuery=null;
var HADITH_CAT_EN={"الكل":"All","الإيمان والعبادة":"Faith & Worship",
  "القرآن والذكر":"Qur'an & Remembrance","الأخلاق":"Manners",
  "المعاملات والمجتمع":"Dealings & Society"};
function hadithFile(i){ return "assets/audio/hadith/h"+(i+1<10?"0":"")+(i+1)+".mp3"; }
function renderHadith(){
  if(pendingHadithQuery!==null){
    $("hadith-search").value=pendingHadithQuery; pendingHadithQuery=null;
  }
  var chips=$("hadith-chips"); chips.innerHTML="";
  HADITH_CATS.forEach(function(cat){
    var c=document.createElement("button");
    c.type="button"; c.className="chip"+(cat===hadithCat?" on":"");
    c.textContent=L(cat,HADITH_CAT_EN[cat]||cat);
    c.addEventListener("click",function(){ hadithCat=cat; renderHadith(); });
    chips.appendChild(c);
  });
  var q=normAr(($("hadith-search").value||"").trim());
  var grid=$("hadith-grid"); grid.innerHTML="";
  var shown=0;
  HADITH.forEach(function(h,i){
    if(hadithCat!=="الكل"&&h.cat!==hadithCat) return;
    if(q&&normAr(h.title).indexOf(q)===-1&&normAr(h.text).indexOf(q)===-1
       &&normAr(h.narrator).indexOf(q)===-1&&h.en.toLowerCase().indexOf(q)===-1) return;
    var card=document.createElement("article");
    card.className="verse-card hadith-card";
    card.innerHTML='<span class="v-theme">'+esc(L(h.cat,HADITH_CAT_EN[h.cat]||h.cat))+'</span>'
      +'<div class="h-title">'+esc(L(h.title,h.en))+'</div>'
      +'<div class="h-text">قال رسول الله ﷺ: «'+esc(h.text)+'»</div>'
      +'<div class="h-meta">'+esc(L("عن ","Narrated by ")+h.narrator+" — "+h.source)+'</div>'
      +'<p class="h-sharh"><b>'+L("شرح مختصر:","Brief explanation:")+'</b> '
      +esc(LANG==="en"?h.enSummary:h.sharh)+'</p>'
      +'<div class="card-actions">'
      +'<button type="button" class="mini-btn hadith-listen" data-hidx="'+i+'">'
      +'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z"/></svg>'
      +'<span>'+L("استمع إلى الحديث","Listen to the hadith")+'</span></button>'
      +'<button type="button" class="mini-btn gold hadith-copy">'
      +L("نسخ الحديث","Copy hadith")+'</button></div>';
    card.querySelector(".hadith-listen").addEventListener("click",function(){
      libPlay("hadith",i,hadithFile(i));
    });
    card.querySelector(".hadith-copy").addEventListener("click",function(){
      copyText("قال رسول الله ﷺ: «"+h.text+"» رواه "+h.narrator+" — "+h.source,
        L("تم نسخ الحديث، بارك الله فيك.","Hadith copied."));
    });
    grid.appendChild(card); shown++;
  });
  $("hadith-empty").classList.toggle("hidden",shown>0);
  libMarkButtons();
}
$("sira-search").addEventListener("input",renderSira);
$("tales-search").addEventListener("input",renderTales);
$("hadith-search").addEventListener("input",renderHadith);

/* ---------- بحث شامل في كل أقسام التطبيق ---------- */
function searchIndex(){
  var idx=[];
  STORIES.forEach(function(s){
    idx.push({tag:"قصص الأنبياء",tagEn:"Prophets",title:"قصة "+s.name+(s.id==="muhammad"?"":" عليه السلام"),
      titleEn:"The Story of "+STORY_EN[s.id][0],sub:s.title,subEn:STORY_EN[s.id][1],
      hay:s.name+" "+s.title+" "+STORY_EN[s.id][0]+" "+STORY_EN[s.id][1],
      go:function(){ navigate("story",s.id); }});
  });
  SIRA.forEach(function(c,i){
    idx.push({tag:"السيرة النبوية",tagEn:"Seerah",title:c.title,titleEn:c.en,
      sub:"الفصل "+ar(i+1)+" من السيرة",subEn:"Seerah chapter "+(i+1),
      hay:c.title+" "+c.summary+" "+c.en+" سيرة النبي محمد",
      go:function(){ navigate("sirach",c.id); }});
  });
  TALES.forEach(function(t){
    idx.push({tag:"قصص دينية",tagEn:"Stories",title:"قصة "+t.name,titleEn:t.en,
      sub:t.title,subEn:t.enSummary,hay:t.name+" "+t.title+" "+t.en,
      go:function(){ navigate("tale",t.id); }});
  });
  HADITH.forEach(function(h){
    idx.push({tag:"أحاديث صحيحة",tagEn:"Hadith",title:h.title,titleEn:h.en,
      sub:h.source+" — "+h.narrator,subEn:h.enSummary,
      hay:h.title+" "+h.text+" "+h.narrator+" "+h.en+" حديث",
      go:function(){ hadithCat="الكل"; pendingHadithQuery=h.title; navigate("hadith"); }});
  });
  VERSES.forEach(function(v,i){
    idx.push({tag:"آيات قرآنية",tagEn:"Verses",title:v.theme+" — "+v.ref,
      titleEn:(typeof VERSES_EN!=="undefined"&&VERSES_EN[i])?VERSES_EN[i][0]:v.ref,
      sub:v.text,subEn:v.text,hay:v.theme+" "+v.text+" "+v.ref+" آية",
      go:function(){ verseTheme=v.theme; versesRendered=false; $("verse-chips").innerHTML="";
        navigate("verses"); }});
  });
  VIDEOS.forEach(function(v){
    idx.push({tag:"قصص بالفيديو",tagEn:"Video stories",title:v.name,titleEn:v.en,
      sub:v.summary||"",subEn:v.enSummary||v.summary||"",
      hay:v.name+" "+(v.summary||"")+" "+v.en+" فيديو",
      go:function(){ navigate("video",v.id); }});
  });
  return idx;
}
function renderGlobalSearch(){
  var q=normAr(($("global-search").value||"").trim());
  var box=$("search-results");
  if(!q){ box.classList.add("hidden"); box.innerHTML=""; return; }
  var hits=searchIndex().filter(function(e){
    return normAr(e.hay).indexOf(q)!==-1||e.hay.toLowerCase().indexOf(q)!==-1;
  }).slice(0,12);
  box.innerHTML='<div class="sr-head">'+L(
    hits.length?"نتائج البحث في التطبيق ("+ar(hits.length)+")":"لا توجد نتائج، جرّب كلمة أخرى",
    hits.length?"Search results ("+hits.length+")":"No results, try another word")+'</div>';
  hits.forEach(function(e){
    var b=document.createElement("button");
    b.type="button"; b.className="sr-item";
    b.innerHTML='<span class="sr-tag">'+esc(L(e.tag,e.tagEn))+'</span>'
      +'<span>'+esc(L(e.title,e.titleEn))
      +'<span class="sr-sub">'+esc(L(e.sub,e.subEn))+'</span></span>';
    b.addEventListener("click",function(){ e.go(); });
    box.appendChild(b);
  });
  box.classList.remove("hidden");
}
$("global-search").addEventListener("input",renderGlobalSearch);

/* ---------- نافذة عامة: مشاركة ودعوة وتثبيت ---------- */
function openModal(title,bodyHTML){
  $("modal-title").textContent=title;
  $("modal-body").innerHTML=bodyHTML;
  $("modal-overlay").classList.remove("hidden");
  $("btn-modal-close").focus({preventScroll:true});
}
function closeModal(){ $("modal-overlay").classList.add("hidden"); }
$("btn-modal-close").addEventListener("click",closeModal);
$("modal-overlay").addEventListener("click",function(e){
  if(e.target===this) closeModal();
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape") closeModal();
});
function copyText(text,okMsg){
  function done(){ toast(okMsg); }
  function fallback(){
    var ta=document.createElement("textarea");
    ta.value=text; ta.style.position="fixed"; ta.style.opacity="0";
    document.body.appendChild(ta); ta.select();
    var ok=false;
    try{ ok=document.execCommand("copy"); }catch(e){}
    document.body.removeChild(ta);
    if(ok) done(); else toast(text);
  }
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(done,fallback);
  else fallback();
}
/* روابط حقيقية ثابتة للتطبيق نفسه: رابط دخول مباشر يفتح التطبيق على أي هاتف،
   ورابط تحميل نسخة الأندرويد للتثبيت. لا نستخدم رابط الصفحة الحالي أبدًا،
   لأنه داخل Muse أو النسخة المتثبتة لا يفتح التطبيق عند من يستلم الدعوة. */
var APP_OPEN_LINK="https://ahmedosamahelmy45-sketch.github.io/hikaya-wa-ibra-/";
var APP_ANDROID_LINK="https://muse.ai/files/1604609169395859/1478115934536274/8ljhb114imlmz6c394hizalv/hikaya-wa-ibra-v54-small.apk";
function shareInviteText(invite){
  var head=invite
    ? L("أدعوك لتجربة تطبيق «سبيل النور» من حكاية وعبرة — إعداد وكتابة وتصميم: أحمد أسامة حلمي",
        "I invite you to try the Sabil An-Noor app, from Hikaya wa Ibra — prepared, written and designed by Ahmed Osama Helmy")
    : L("تطبيق «سبيل النور» من حكاية وعبرة — إعداد وكتابة وتصميم: أحمد أسامة حلمي",
        "Sabil An-Noor app, from Hikaya wa Ibra — prepared, written and designed by Ahmed Osama Helmy");
  var features=L("السيرة النبوية كاملة، قصص الأنبياء الخمسة والعشرين، تسع وأربعون قصة دينية موثقة، ستون حديثًا صحيحًا موثقًا، مواقيت الأذان مع إمكانية تشغيل الأذان، عشرة مستويات أسئلة دينية موثقة، آيات قرآنية بتفسيرها، قراءة واستماع بصوت الراوي مع آهات إسلامية هادئة، ومسابقة أسبوعية — بالعربية والإنجليزية.",
    "The complete Seerah, the 25 prophets' stories, documented Islamic stories, forty authentic hadith from Bukhari and Muslim, ten levels of documented Islamic questions, Qur'an verses with explanation, reading and listening with narrator voices and calm Islamic ahat, and a weekly competition — in Arabic and English.");
  return head+"\n"+features;
}
function shareLinksBlock(){
  return L("ادخل التطبيق على طول من هنا:","Open the app right away here:")+"\n"+APP_OPEN_LINK
    +"\n\n"+L("لتحميله وتثبيته على أندرويد:","Download and install it on Android:")+"\n"+APP_ANDROID_LINK;
}
function appShareLink(){
  return APP_OPEN_LINK;
}
function openShare(invite){
  var text=shareInviteText(invite);
  var link=appShareLink();
  /* الدعوة المختصرة: اسم التطبيق ومواصفاته، وفي آخرها روابط حقيقية تُضغط فتفتح التطبيق */
  var fullText=text+"\n\n"+shareLinksBlock();
  var enc=encodeURIComponent(fullText);
  /* تيليجرام يلحق رابط url بنفسه في آخر الرسالة، فنرسل له الدعوة مع رابط الأندرويد
     فقط حتى لا يتكرر رابط الدخول مرتين */
  var encText=encodeURIComponent(text+"\n\n"
    +L("لتحميله وتثبيته على أندرويد:","Download and install it on Android:")+"\n"+APP_ANDROID_LINK);
  var encLink=encodeURIComponent(link);
  var title=L(invite?"ادعُ أهلك وأصدقاءك":"شارك تطبيق سبيل النور",
              invite?"Invite family and friends":"Share Hikaya wa Ibra");
  var body='<p class="modal-sub">'+L(
    "اختر طريقة المشاركة، وستصل دعوة مختصرة باسم التطبيق ومواصفاته وفي آخرها رابط حقيقي يضغطه من يستلمها فيدخل التطبيق على طول.",
    "Choose how to share; a short invitation with the app name and features will be sent, ending with a real link that opens the app right away.")+'</p>'
    +'<div class="share-link-box"><span>'+L("رابط دخول التطبيق","App entry link")+'</span>'
    +'<a dir="ltr" style="display:block" href="'+esc(link)+'" target="_blank" rel="noopener">'+esc(link)+'</a>'
    +'<span style="margin-top:8px">'+L("رابط تحميل الأندرويد","Android download link")+'</span>'
    +'<a dir="ltr" style="display:block" href="'+esc(APP_ANDROID_LINK)+'" target="_blank" rel="noopener">'+esc(APP_ANDROID_LINK)+'</a></div>'
    +'<div class="share-grid">'
    +'<button type="button" class="share-opt" id="share-device">'
    +'<span class="di-icon di-turq"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-4.2M8.6 13.4l6.8 4.2"/></svg></span>'
    +'<span>'+L("مشاركة عبر الجهاز","Share via device")
    +'<small>'+L("واتساب وفيسبوك والدردشات","WhatsApp, Facebook, chats")+'</small></span></button>'
    +'<a class="share-opt" id="share-wa" target="_blank" rel="noopener" href="https://wa.me/?text='+enc+'">'
    +'<span class="di-icon di-wa"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-13.2 8L3 21l1.1-4.6A9 9 0 1 1 21 12Z"/><path d="M9 9.5c.5 2.5 3 5 5.5 5.5l1.5-1.5 2.5 1c-.3 1.5-1.3 2.5-3 2.3C10.5 16.3 7.7 13.5 7.2 8.5 7 6.8 8 5.8 9.5 5.5l1 2.5Z"/></svg></span>'
    +'<span>'+L("واتساب","WhatsApp")+'<small>'+L("إرسال مباشر","Send directly")+'</small></span></a>'
    +'<a class="share-opt" id="share-tg" target="_blank" rel="noopener" href="https://t.me/share/url?url='+encLink+'&text='+encText+'">'
    +'<span class="di-icon di-tg"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m21 4-9.5 16-2.8-6.8L2 10.5Z"/><path d="M21 4 8.7 13.2"/></svg></span>'
    +'<span>'+L("تيليجرام","Telegram")+'<small>'+L("إرسال مباشر","Send directly")+'</small></span></a>'
    +'<a class="share-opt" id="share-fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u='+encLink+'&quote='+encText+'">'
    +'<span class="di-icon di-fb"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M14 8h2.5V4.5H14A4.5 4.5 0 0 0 9.5 9v2H7v3.5h2.5V21H13v-6.5h2.6l.5-3.5h-3.1V9c0-.6.4-1 1-1Z"/></svg></span>'
    +'<span>'+L("فيسبوك","Facebook")+'<small>'+L("مشاركة رابط التطبيق على فيسبوك","Share the app link on Facebook")+'</small></span></a>'
    +'<button type="button" class="share-opt" id="share-copy">'
    +'<span class="di-icon di-amber"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></span>'
    +'<span>'+L("نسخ الدعوة مع الرابط","Copy invitation with link")
    +'<small>'+L("الكلام ورابط التطبيق معًا","The words and the app link together")+'</small></span></button>'
    +'</div>'
    +'<button type="button" class="share-install-btn" id="share-install">'
    +'<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5M4 19h16"/></svg>'
    +L("تحميل / تثبيت التطبيق على هاتفك","Download / install the app on your phone")+'</button>';
  openModal(title,body);
  $("share-device").addEventListener("click",function(){
    if(navigator.share){
      /* نرسل الدعوة كاملة كنص واحد وفي آخرها الروابط، من دون حقل url منفصل:
         تطبيقات كثيرة (واتساب وغيره) تحذف أحد الحقلين فيصل الكلام من دون رابط */
      navigator.share({title:L("تطبيق سبيل النور","Sabil An-Noor app"),text:fullText})
        .then(function(){ closeModal(); })
        .catch(function(err){
          if(err&&err.name==="AbortError") return;
          copyText(fullText,L("تم نسخ الدعوة مع رابط التطبيق، الصقها وأرسلها لمن تحب.",
            "Invitation copied with the app link; paste and send it."));
        });
    }else{
      copyText(fullText,L("تم نسخ الدعوة مع رابط التطبيق، الصقها وأرسلها لمن تحب.",
        "Invitation copied with the app link; paste and send it."));
    }
  });
  $("share-copy").addEventListener("click",function(){
    copyText(fullText,L("تم نسخ الدعوة مع رابط التطبيق، الصقها وأرسلها لمن تحب.",
      "Invitation copied with the app link; paste and send it."));
  });
  $("share-install").addEventListener("click",function(){ openInstall(); });
}
function rebind(id,fn){
  var old=$(id); if(!old) return;
  var btn=old.cloneNode(true); old.parentNode.replaceChild(btn,old);
  btn.addEventListener("click",fn);
}
rebind("btn-share",function(){ closeDrawer(); openShare(false); });
rebind("btn-invite",function(){ closeDrawer(); openShare(true); });
if($("btn-share-home")) $("btn-share-home").addEventListener("click",function(){ openShare(false); });

/* ---------- تثبيت التطبيق: نافذة خطوات واضحة ---------- */
function openInstall(){
  if(typeof isStandalone==="function"&&isStandalone()){
    toast(L("تطبيق سبيل النور مثبّت بالفعل على جهازك، بارك الله فيك.",
      "Hikaya wa Ibra is already installed on your device."));
    $("install-banner").classList.add("hidden");
    return;
  }
  if(typeof deferredInstall!=="undefined"&&deferredInstall){
    var promptEvent=deferredInstall; deferredInstall=null;
    try{ var pr=promptEvent.prompt(); if(pr&&pr.catch) pr.catch(function(){}); }catch(e){}
    promptEvent.userChoice.then(function(choice){
      if(choice&&choice.outcome==="accepted") $("install-banner").classList.add("hidden");
      else openInstallSteps();
    }).catch(function(){ openInstallSteps(); });
    return;
  }
  openInstallSteps();
}
function openInstallSteps(){
  var ios=(typeof isIOS==="function")&&isIOS();
  var androidSteps='<ol class="install-steps">'
    +'<li><span class="st-num">'+L("١","1")+'</span><span>'
    +L("افتح <b>قائمة المتصفح</b> بالضغط على النقاط الثلاث <b>⋮</b> في أعلى الشاشة.",
       "Open the <b>browser menu</b> by tapping the three dots <b>⋮</b> at the top.")+'</span></li>'
    +'<li><span class="st-num">'+L("٢","2")+'</span><span>'
    +L("اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.",
       "Choose <b>“Install app”</b> or <b>“Add to Home screen”</b>.")+'</span></li>'
    +'<li><span class="st-num">'+L("٣","3")+'</span><span>'
    +L("اضغط <b>«تثبيت»</b>، وسيظهر تطبيق سبيل النور على شاشتك الرئيسية كأي تطبيق.",
       "Tap <b>“Install”</b> and Hikaya wa Ibra will appear on your home screen like any app.")+'</span></li></ol>';
  var iosSteps='<ol class="install-steps">'
    +'<li><span class="st-num">'+L("١","1")+'</span><span>'
    +L("اضغط زر <b>المشاركة</b> في أسفل متصفح سفاري، وهو مربع يخرج منه سهم لأعلى.",
       "Tap the <b>Share</b> button at the bottom of Safari, a square with an arrow pointing up.")+'</span></li>'
    +'<li><span class="st-num">'+L("٢","2")+'</span><span>'
    +L("مرّر لأسفل واختر <b>«إضافة إلى الشاشة الرئيسية»</b>.",
       "Scroll down and choose <b>“Add to Home Screen”</b>.")+'</span></li>'
    +'<li><span class="st-num">'+L("٣","3")+'</span><span>'
    +L("اضغط <b>«إضافة»</b> في الأعلى، وسيظهر تطبيق سبيل النور على شاشتك الرئيسية.",
       "Tap <b>“Add”</b> at the top and Hikaya wa Ibra will appear on your home screen.")+'</span></li></ol>';
  var body='<p class="modal-sub">'+L(
    "ثبّت سبيل النور على هاتفك ليظهر على شاشتك الرئيسية وتفتحه بضغطة واحدة.",
    "Install Sabil An-Noor on your phone to open it from your home screen with one tap.")+'</p>'
    +(ios?iosSteps:androidSteps)
    +'<p class="install-note">'+(ios
      ? L("على أندرويد: قائمة المتصفح ⋮ ثم «تثبيت التطبيق».",
          "On Android: browser menu ⋮ then “Install app”.")
      : L("على آيفون وآيباد: زر المشاركة في سفاري ثم «إضافة إلى الشاشة الرئيسية».",
          "On iPhone and iPad: the Share button in Safari, then “Add to Home Screen”."))+'</p>';
  openModal(L("تثبيت التطبيق على هاتفك","Install the app on your phone"),body);
}
rebind("btn-install",openInstall);
rebind("btn-install-menu",function(){ closeDrawer(); openInstall(); });
rebind("btn-update",function(){
  var ver=LANG==="en"?"4.2":"٤.٢";
  $("update-sub").textContent=L(
    "إصدارك الحالي "+ver+" — أعد فتح التطبيق للحصول على أي نسخة أحدث",
    "Your version is "+ver+" — reopen the app to get any newer version");
  toast(L("إصدار تطبيق سبيل النور الحالي "+ver+"، وفيه السيرة النبوية والقصص الدينية والأحاديث الصحيحة. أعد فتح التطبيق أو حدّث الصفحة للحصول على أي نسخة أحدث.",
    "Sabil An-Noor version "+ver+", with the Seerah, Islamic stories and authentic hadith. Reopen the app or refresh to get any newer version."));
});

/* ---------- التنقل: أقسام المكتبة ---------- */
ROUTE_SCREENS.sira="screen-sira"; ROUTE_SCREENS.sirach="screen-sirach";
ROUTE_SCREENS.tales="screen-tales"; ROUTE_SCREENS.tale="screen-tale";
ROUTE_SCREENS.hadith="screen-hadith";
var LIB_ROUTES={sira:1,sirach:1,tales:1,tale:1,hadith:1};
var _show=show;
show=function(id){
  ["screen-sira","screen-sirach","screen-tales","screen-tale","screen-hadith"]
    .forEach(function(s){ $(s).classList.toggle("hidden",s!==id); });
  _show(id);
};
var _updateChrome=updateChrome;
updateChrome=function(route){
  _updateChrome(route);
  if(LIB_ROUTES[route.name]){
    var items=document.querySelectorAll(".bn-item");
    for(var i=0;i<items.length;i++) items[i].classList.remove("on");
    var titles={sira:["السيرة النبوية — سبيل النور","The Seerah — Sabil An-Noor"],
      sirach:["فصل من السيرة النبوية — سبيل النور","A Seerah Chapter — Sabil An-Noor"],
      tales:["قصص دينية موثقة — سبيل النور","Documented Islamic Stories — Sabil An-Noor"],
      tale:["قصة دينية — سبيل النور","An Islamic Story — Sabil An-Noor"],
      hadith:["أحاديث صحيحة — سبيل النور","Authentic Hadith — Sabil An-Noor"]};
    document.title=LANG==="en"?titles[route.name][1]:titles[route.name][0];
  }
};
var _renderRoute=renderRoute;
renderRoute=function(route,opts){
  opts=opts||{};
  closeModal();
  if(!LIB_ROUTES[route.name]){ _renderRoute(route,opts); return; }
  if(!opts.keepMedia) stopAllMedia(true);
  if(typeof contest!=="undefined"&&contest&&!contest.done&&!contest.answered){
    contest.left=Math.max(0,Math.ceil((contest.deadline-Date.now())/1000));
    contest.deadline=0;
  }
  if(typeof contestTimer!=="undefined") clearInterval(contestTimer);
  currentRoute=route;
  clearWorld();
  setAhatDuck((route.name==="sirach"||route.name==="tale")?0.2:0.55);
  if(route.name==="sira") renderSira();
  else if(route.name==="sirach") sirachReader.render(route.param);
  else if(route.name==="tales") renderTales();
  else if(route.name==="tale") taleReader.render(route.param);
  else if(route.name==="hadith") renderHadith();
  show(ROUTE_SCREENS[route.name]);
  window.scrollTo(0,0);
  updateChrome(route);
};

/* ---------- العربية / English: نصوص الأقسام الجديدة ---------- */
var LIB_I18N={
 "تطبيقك الديني المتكامل: أسئلة موثقة من القرآن والسنة، والسيرة النبوية كاملة، وقصص الأنبياء والقصص الدينية، وأحاديث صحيحة من البخاري ومسلم، وآيات قرآنية بتفسير مختصر، كلها للقراءة والاستماع بصوت الراوي، مع آهات إسلامية هادئة ترافقك دون أي موسيقى.":
 "Your complete Islamic app: documented questions, the full Seerah, prophets' stories and Islamic tales, authentic hadith from Bukhari and Muslim, and verses with brief explanation, to read and hear, with calm Islamic ahat and no music.",
 "فصل سيرة":"Seerah chapters","حديثًا صحيحًا":"authentic hadith","١٢":"12","٤٠":"40",
 "السيرة النبوية":"The Prophet's Seerah",
 "سيرة النبي محمد ﷺ كاملة في اثني عشر فصلًا: من مولده وبعثته وهجرته وغزواته الكبرى وفتح مكة إلى حجة الوداع ووفاته، للقراءة والاستماع.":
 "The complete biography of Prophet Muhammad ﷺ in twelve chapters: birth, revelation, Hijrah, great battles, the conquest of Makkah, the Farewell Pilgrimage and his death, to read and hear.",
 "قصص دينية موثقة":"Documented Islamic Stories",
 "أصحاب الكهف وأصحاب الأخدود وقاتل التسعة والتسعين وذو القرنين ومريم ولقمان وغيرها، قصص من القرآن والسنة الصحيحة بعبرتها ومصدرها.":
 "The People of the Cave and the Ditch, the man who killed ninety-nine, Dhul-Qarnayn, Maryam, Luqman and more, from the Qur'an and authentic Sunnah with lesson and source.",
 "أحاديث صحيحة":"Authentic Hadith",
 "ستون حديثًا صحيحًا من البخاري ومسلم وكتب السنة الصحيحة في الإيمان والأخلاق والمعاملات، لكل حديث راويه ومصدره وشرح مختصر وصوت بصوت الراوي.":
 "Sixty authentic hadith from Bukhari, Muslim and the books of Sunnah on faith, manners and dealings, each with narrator, source, brief explanation and narration.",
 "سيرة سيدنا محمد ﷺ كاملة في اثني عشر فصلًا موثقة من القرآن وصحيح السنة وكتب السيرة المعتمدة، من مولده في عام الفيل إلى وفاته ﷺ، تقرؤها بتقليب الصفحات أو تستمع إليها بصوت الحكواتي الثقيل.":
 "The complete biography of Prophet Muhammad ﷺ in twelve documented chapters from the Qur'an, authentic Sunnah and trusted Seerah books, from his birth in the Year of the Elephant to his death, to read page by page or hear.",
 "لا يوجد فصل بهذا الاسم، جرّب كلمة أخرى مثل: مولده، الهجرة، بدر.":
 "No chapter with that name; try another word such as birth, Hijrah or Badr.",
 "استمع إلى الفصل":"Listen to the chapter",
 "لمن يحب الاستماع أكثر من القراءة: استمع إلى الفصل كاملًا بصوت الحكواتي الثقيل بالفصحى، وتتوقف الآهات تلقائيًا أثناء الاستماع ثم تعود بعده.":
 "For those who prefer listening: hear the full chapter in classical Arabic by the Heavy Storyteller. The ahat pauses automatically during listening.",
 "لمن يحب الاستماع أكثر من القراءة: استمع إلى القصة كاملة بصوت الحكواتي الثقيل بالفصحى، وتتوقف الآهات تلقائيًا أثناء الاستماع ثم تعود بعده.":
 "For those who prefer listening: hear the full story in classical Arabic by the Heavy Storyteller. The ahat pauses automatically during listening.",
 "المس يمين الصفحة أو يسارها للتقليب داخل الفصل، أو استخدم الزرين.":
 "Tap the right or left of the page to turn it inside the chapter, or use the buttons.",
 "كل فصول السيرة النبوية":"All Seerah chapters",
 "قصص من القرآن الكريم والسنة الصحيحة دون حوار مخترع، لكل قصة عبرتها ومصدرها الموثق، تقرؤها بتقليب الصفحات أو تستمع إليها بصوت الحكواتي الثقيل.":
 "Stories from the Qur'an and authentic Sunnah with no invented dialogue, each with its lesson and documented source, to read page by page or hear.",
 "لا توجد قصة بهذا الاسم، جرّب كلمة أخرى مثل: الكهف، لقمان، مريم.":
 "No story with that name; try another word such as Cave, Luqman or Maryam.",
 "كل القصص الدينية الموثقة":"All documented Islamic stories",
 "ستون حديثًا صحيحًا من البخاري ومسلم وكتب السنة الصحيحة في الإيمان والعبادة والقرآن والذكر والأخلاق والمعاملات، لكل حديث راويه ومصدره وشرح مختصر، واستمع إليه بصوت الحكواتي الثقيل.":
 "Sixty authentic hadith from Bukhari, Muslim and the books of Sunnah on faith, worship, Qur'an, remembrance, manners and dealings, each with narrator, source and brief explanation, narrated by the Heavy Storyteller.",
 "لا يوجد حديث بهذه الكلمة، جرّب كلمة أخرى أو غيّر التصنيف.":
 "No hadith with that word; try another word or change the category.",
 "١٢ فصلًا للقراءة والاستماع":"12 chapters to read and hear",
 "١٤ قصة من القرآن والسنة":"14 stories from Qur'an and Sunnah",
 "٦٠ حديثًا صحيحًا موثقًا":"60 authentic documented hadith"
};
for(var _k in LIB_I18N) I18N[_k]=LIB_I18N[_k];
var _applyStaticLang=applyStaticLang;
applyStaticLang=function(){
  _applyStaticLang();
  var ver=$("app-version"); if(ver) ver.textContent=LANG==="en"?"4.2":"٤.٢";
  var ph={"global-search":L("ابحث في التطبيق كله… نبي، سيرة، قصة، حديث، آية",
      "Search the whole app… prophet, Seerah, story, hadith, verse"),
    "sira-search":L("ابحث في فصول السيرة… مثل: الهجرة، بدر، فتح مكة",
      "Search Seerah chapters… e.g. Hijrah, Badr, Makkah"),
    "tales-search":L("ابحث في القصص… مثل: الكهف، الأخدود، مريم",
      "Search stories… e.g. Cave, Ditch, Maryam"),
    "hadith-search":L("ابحث في الأحاديث… مثل: النيات، الصبر، الرحمة",
      "Search hadith… e.g. intentions, patience, mercy")};
  for(var pid in ph){ var el=$(pid); if(el) el.placeholder=ph[pid]; }
  var aria={"global-search":L("البحث في كل أقسام التطبيق","Search all app sections"),
    "sira-search":L("البحث في فصول السيرة النبوية","Search Seerah chapters"),
    "tales-search":L("البحث في القصص الدينية","Search Islamic stories"),
    "hadith-search":L("البحث في الأحاديث الصحيحة","Search authentic hadith"),
    "btn-modal-close":L("إغلاق","Close")};
  for(var aid in aria){ var ae=$(aid); if(ae) ae.setAttribute("aria-label",aria[aid]); }
  libMarkButtons();
};

/* ---------- بدء: إصدار جديد ورابط مباشر لأقسام المكتبة ---------- */
APP_VERSION="٤.٢";
$("app-version").textContent=LANG==="en"?"4.2":APP_VERSION;
(function(){
  var m=(location.hash||"").match(/^#\/(sira|sirach|tales|tale|hadith)(?:\/([a-z0-9-]+))?/);
  if(m&&currentRoute.name!==m[1]){
    navigate(m[1],m[2]||null,{replace:true});
  }else if(LANG==="en"){
    applyStaticLang();
    renderRoute(currentRoute,{keepMedia:true});
  }
  if(currentRoute.name==="home") renderGlobalSearch();
})();
