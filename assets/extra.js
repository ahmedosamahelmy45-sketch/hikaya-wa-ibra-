"use strict";
/* ===== حكاية وعبرة: صوت وفيديو القصص، أصوات الراوي، تقليب الصفحات،
   مسابقة الأسبوع، العربية/English، تثبيت التطبيق ===== */
var LANG="ar";
try{ LANG=localStorage.getItem("hikaya-lang")==="en"?"en":"ar"; }catch(e){}
function L(ar,en){ return LANG==="en"?en:ar; }
function esc(t){ return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;")
  .replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }

/* ---------- صوت القصة الحقيقي (لا أصوات جهاز إطلاقًا) ---------- */
var storyAudio=new Audio(); storyAudio.preload="metadata";
var sampleAudio=new Audio(); sampleAudio.preload="none";
var selectedNarrator="n2";
try{ var _sn=localStorage.getItem("hikaya-narrator");
  if(_sn&&NARRATORS.some(function(n){return n.id===_sn;})) selectedNarrator=_sn; }catch(e){}
function narratorById(id){ for(var i=0;i<NARRATORS.length;i++) if(NARRATORS[i].id===id) return NARRATORS[i]; return NARRATORS[1]; }
function fmtTime(sec){ if(!isFinite(sec)||sec<0) sec=0; var m=Math.floor(sec/60),s=Math.floor(sec%60);
  var t=m+":"+(s<10?"0":"")+s; return LANG==="en"?t:ar(t); }
function stopAllMedia(resume){
  if(!storyAudio.paused) storyAudio.pause();
  if(!sampleAudio.paused) sampleAudio.pause();
  var v=$("video-player"); if(v&&!v.paused) v.pause();
  narration.active=false; narration.paused=false;
  resetListenButtons(); markSampleButtons();
  if(resume!==false) resumeAhat(); else ahatResumeAfter=ahatSuspended;
}
/* إلغاء نطق الجهاز نهائيًا: أي استدعاء قديم يوقف الوسائط فقط */
startNarration=function(){ toast(L("الاستماع الآن بصوت الراوي الحقيقي من صفحة القصة.","Listening now uses the real narrator voice on the story page.")); return false; };
stopNarration=function(resume){ stopAllMedia(resume); };
populateVoices=function(){ fillVoiceSelect(); };
function fillVoiceSelect(){
  var sel=$("voice-select"); if(!sel) return;
  sel.innerHTML="";
  var gm=document.createElement("optgroup"); gm.label=L("أصوات الراوي (ولد)","Male narrators");
  var gf=document.createElement("optgroup"); gf.label=L("صوت الراوية (بنت)","Female narrator");
  NARRATORS.forEach(function(n){
    var o=document.createElement("option"); o.value=n.id;
    o.textContent=LANG==="en"?n.en:n.name;
    (n.gender==="female"?gf:gm).appendChild(o);
  });
  sel.appendChild(gm); sel.appendChild(gf);
  sel.value=selectedNarrator;
  if(!sel.value){ sel.value="n2"; selectedNarrator="n2"; }
}
function storyAudioSrc(st){
  if(selectedNarrator==="female"&&st.id==="yusuf") return "assets/audio/female/yusuf.mp3";
  return "assets/audio/male/"+st.id+".mp3";
}
function narratorNote(st){
  var n=narratorById(selectedNarrator);
  if(selectedNarrator==="female"){
    return st.id==="yusuf"
      ? L("تستمع الآن بصوت «الراوية» — نموذج صوت البنت لقصة يوسف عليه السلام.","You are listening to the female narrator — a sample for the story of Joseph.")
      : L("صوت «الراوية» نموذج متاح الآن لقصة يوسف عليه السلام فقط، وهذه القصة بصوت الراوي «الحكواتي الثقيل».","The female narrator sample is currently available for Joseph's story only; this story uses the Heavy Storyteller.");
  }
  if(selectedNarrator!=="n2")
    return L("اخترت «"+n.name+"» صوتًا مفضلًا، واستمع لعينته من قسم أصوات الراوي. قصص الأنبياء مسجلة كاملة بصوت «الحكواتي الثقيل».",
             "You chose “"+n.en+"” as your preferred voice; hear its sample in the Narrator Voices section. The prophets' stories are recorded in full by the Heavy Storyteller.");
  return L("تستمع بصوت «الحكواتي الثقيل» بالفصحى، الصوت الأساسي لقصص الأنبياء.","Listening to the Heavy Storyteller in classical Arabic, the main voice of the prophets' stories.");
}
function resetListenButtons(){
  var lbl=$("listen-label"); if(lbl) lbl.textContent=storyAudio.paused?L("استمع الآن","Listen now"):L("إيقاف مؤقت","Pause");
  var stop=$("btn-listen-stop"); if(stop) stop.classList.toggle("hidden",storyAudio.paused&&storyAudio.currentTime===0);
}
storyAudio.addEventListener("play",function(){ suspendAhat(); narration.active=true; resetListenButtons(); });
storyAudio.addEventListener("pause",function(){ narration.active=false; resetListenButtons(); if(sampleAudio.paused) resumeAhat(); });
storyAudio.addEventListener("ended",function(){ narration.active=false; storyAudio.currentTime=0; resetListenButtons(); resumeAhat(); });
storyAudio.addEventListener("timeupdate",function(){
  if(storyAudio.duration){ $("audio-progress").value=(storyAudio.currentTime/storyAudio.duration*100); }
  $("audio-cur").textContent=fmtTime(storyAudio.currentTime);
});
storyAudio.addEventListener("loadedmetadata",function(){ $("audio-dur").textContent=fmtTime(storyAudio.duration); });
storyAudio.addEventListener("error",function(){ if(storyAudio.src) toast(L("تعذر تشغيل صوت هذه القصة، جرّب مرة أخرى.","Could not play this story's audio, please try again.")); });
$("audio-progress").addEventListener("input",function(){
  if(storyAudio.duration) storyAudio.currentTime=this.value/100*storyAudio.duration;
});
$("rate-select").addEventListener("change",function(){ storyAudio.playbackRate=parseFloat(this.value); });
$("voice-select").addEventListener("change",function(){
  selectedNarrator=this.value;
  try{ localStorage.setItem("hikaya-narrator",selectedNarrator); }catch(e){}
  var st=STORIES[currentStoryIdx];
  var wasPlaying=!storyAudio.paused, t=storyAudio.currentTime;
  var src=storyAudioSrc(st);
  if(storyAudio.getAttribute("data-src")!==src){
    storyAudio.src=src; storyAudio.setAttribute("data-src",src);
    storyAudio.addEventListener("loadedmetadata",function once(){
      storyAudio.removeEventListener("loadedmetadata",once);
      storyAudio.playbackRate=parseFloat($("rate-select").value)||1;
      if(t&&t<storyAudio.duration) storyAudio.currentTime=t;
      if(wasPlaying) storyAudio.play().catch(function(){});
    });
  }
  $("narrator-note").textContent=narratorNote(st);
  renderVoices();
});
/* زر الاستماع: نستبدل الزر لإلغاء أي مستمع قديم لنطق الجهاز */
(function(){
  var old=$("btn-listen"), btn=old.cloneNode(true); old.parentNode.replaceChild(btn,old);
  btn.addEventListener("click",function(){
    if(!sampleAudio.paused) sampleAudio.pause();
    if(storyAudio.paused){ storyAudio.playbackRate=parseFloat($("rate-select").value);
      storyAudio.play().catch(function(){ toast(L("تعذر التشغيل، جرّب مرة أخرى.","Playback failed, please try again.")); }); }
    else storyAudio.pause();
  });
  var oldStop=$("btn-listen-stop"), stop=oldStop.cloneNode(true); oldStop.parentNode.replaceChild(stop,oldStop);
  stop.addEventListener("click",function(){ storyAudio.pause(); storyAudio.currentTime=0; resetListenButtons(); resumeAhat(); });
})();

/* ---------- تقليب صفحات القصة ---------- */
var storyPages=[], pageIdx=0;
function renderPage(dir){
  var box=$("page-text");
  box.innerHTML=storyPages[pageIdx]||"";
  box.className="page-text"+(pageIdx===storyPages.length-1?" lesson-page":"");
  $("page-indicator").textContent=L("صفحة "+ar(pageIdx+1)+" من "+ar(storyPages.length),
                                     "Page "+(pageIdx+1)+" of "+storyPages.length);
  $("btn-page-prev").disabled=pageIdx===0;
  $("btn-page-next").disabled=pageIdx===storyPages.length-1;
  var pager=$("story-pager");
  pager.classList.remove("flip-next","flip-prev");
  if(dir){ void pager.offsetWidth; pager.classList.add(dir>0?"flip-next":"flip-prev"); }
}
function turnPage(d){
  var n=pageIdx+d;
  if(n<0||n>=storyPages.length) return;
  pageIdx=n; renderPage(d);
}
$("btn-page-next").addEventListener("click",function(){ turnPage(1); });
$("btn-page-prev").addEventListener("click",function(){ turnPage(-1); });
document.addEventListener("keydown",function(e){
  if(currentRoute.name!=="story") return;
  var tag=(document.activeElement||{}).tagName;
  if(tag==="INPUT"||tag==="SELECT"||tag==="TEXTAREA") return;
  if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight") return;
  var forward=LANG==="en" ? e.key==="ArrowRight" : e.key==="ArrowLeft";
  turnPage(forward?1:-1);
});
$("story-pager").addEventListener("click",function(e){
  /* لمس داخل الصفحة فقط: حواف الشاشة لا تقلّب ولا تخرج من التطبيق */
  if(e.clientX<28||e.clientX>window.innerWidth-28) return;
  var r=this.getBoundingClientRect(), x=e.clientX-r.left;
  var forward = LANG==="en" ? x>r.width/2 : x<r.width/2;
  turnPage(forward?1:-1);
});

/* ---------- صفحة القصة ---------- */
var preserveStoryPage=false;
renderStory=function(id){
  var idx=0, found=false;
  for(var i=0;i<STORIES.length;i++) if(STORIES[i].id===id){idx=i;found=true;break;}
  if(!found&&id){ /* رابط قصة غير معروف: نصحح العنوان لأول قصة بدل ترك عنوان مضلل */
    currentRoute={name:"story",param:STORIES[0].id};
    try{ history.replaceState(currentRoute,"",hashFor(currentRoute)); }catch(e){}
  }
  var sameStory=(currentStoryIdx===idx&&storyPages.length>0);
  currentStoryIdx=idx;
  var st=STORIES[idx], en=STORY_EN[st.id];
  $("story-hero").style.setProperty("--sc",st.color);
  var medal=$("story-medal"); medal.style.setProperty("--sc",st.color);
  medal.textContent=LANG==="en"?en[0].charAt(0):st.name.charAt(0);
  $("story-name").textContent=LANG==="en"?("The Story of "+en[0]):("قصة "+st.name+(st.id==="muhammad"?"":" عليه السلام"));
  $("story-title").textContent=LANG==="en"?en[1]:st.title;
  $("story-verse").textContent=st.verse;
  var extraEn=(typeof STORY_EXTRA_EN!=="undefined")?STORY_EXTRA_EN[st.id]:null;
  $("story-verse-ref").textContent=(LANG==="en"&&extraEn)?extraEn.ref:st.verseRef;
  storyPages=st.paras.map(function(p){ return esc(p); });
  if(LANG==="en") storyPages.unshift("<b>Summary:</b> "+esc(en[2])+"<br><br><i>The full story text below is in Arabic; listen to the narration or read it page by page.</i>");
  storyPages.push("<b>"+L("العبرة من القصة:","The lesson:")+"</b> "
    +esc((LANG==="en"&&extraEn)?extraEn.lesson:st.lesson));
  if(!(preserveStoryPage&&sameStory)) pageIdx=0;
  preserveStoryPage=false;
  pageIdx=Math.min(pageIdx,storyPages.length-1);
  renderPage(0);
  $("story-lesson").innerHTML="<b>"+L("العبرة من القصة:","The lesson:")+"</b> "
    +esc((LANG==="en"&&extraEn)?extraEn.lesson:st.lesson);
  $("story-source").textContent=L("المصدر: ","Source: ")
    +((LANG==="en"&&extraEn)?extraEn.source:st.source);
  var prev=$("btn-story-prev"), next=$("btn-story-next");
  prev.disabled=idx===0; next.disabled=idx===STORIES.length-1;
  var pn=idx>0?(LANG==="en"?STORY_EN[STORIES[idx-1].id][0]:STORIES[idx-1].name):"";
  var nn=idx<STORIES.length-1?(LANG==="en"?STORY_EN[STORIES[idx+1].id][0]:STORIES[idx+1].name):"";
  prev.textContent=idx>0?L("القصة السابقة: "+pn,"Previous: "+pn):L("أول القصص","First story");
  next.textContent=idx<STORIES.length-1?L("القصة التالية: "+nn,"Next: "+nn):L("آخر القصص","Last story");
  fillVoiceSelect();
  var src=storyAudioSrc(st);
  if(storyAudio.getAttribute("data-src")!==src){
    storyAudio.pause(); storyAudio.src=src; storyAudio.setAttribute("data-src",src);
    storyAudio.currentTime=0; $("audio-progress").value=0;
    $("audio-cur").textContent=fmtTime(0); $("audio-dur").textContent=fmtTime(0);
  }
  $("narrator-note").textContent=narratorNote(st);
  resetListenButtons();
};
storyCard=function(story){
  var b=document.createElement("button");
  b.type="button"; b.className="story-card";
  b.style.setProperty("--sc",story.color);
  var en=STORY_EN[story.id];
  b.setAttribute("aria-label",LANG==="en"
    ? ("The story of "+en[0]+", "+en[1])
    : ("قصة "+story.name+(story.id==="muhammad"?"":" عليه السلام")+"، "+story.title));
  b.innerHTML='<span class="story-medal" style="--sc:'+story.color+'" aria-hidden="true">'+(LANG==="en"?en[0].charAt(0):story.name.charAt(0))+'</span>'
    +'<span class="st-name">'+esc(LANG==="en"?en[0]:story.name)+'</span>'
    +'<span class="st-title">'+esc(LANG==="en"?en[2]:story.title)+'</span>'
    +'<span class="st-go">'+L("اقرأ واستمع ←","Read & listen →")+'</span>';
  b.addEventListener("click",function(){ navigate("story",story.id); });
  return b;
};
function normAr(t){ return String(t).toLowerCase()
  .replace(/[\u064B-\u0652\u0670\u0640]/g,"")
  .replace(/[إأآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي"); }
renderStories=function(){
  var q=normAr(($("story-search").value||"").trim());
  var grid=$("story-grid"); grid.innerHTML="";
  var shown=0;
  STORIES.forEach(function(story){
    var en=STORY_EN[story.id];
    if(q&&normAr(story.name).indexOf(q)===-1&&normAr(story.title).indexOf(q)===-1
       &&en[0].toLowerCase().indexOf(q)===-1&&en[1].toLowerCase().indexOf(q)===-1) return;
    grid.appendChild(storyCard(story)); shown++;
  });
  $("story-empty").classList.toggle("hidden",shown>0);
};
/* مستمع البحث القديم كان مربوطًا بنسخة الدالة قبل الاستبدال: نعيد ربطه بالنسخة الجديدة */
(function(){
  var old=$("story-search"), input=old.cloneNode(true);
  old.parentNode.replaceChild(input,old);
  input.addEventListener("input",function(){ renderStories(); });
})();
/* الآيات: بلا نطق جهاز — نسخ وقراءة التفسير فقط */
renderVerseGrid=function(){
  var grid=$("verse-grid"); grid.innerHTML="";
  VERSES.forEach(function(v,vi){
    if(verseTheme!=="الكل"&&v.theme!==verseTheme) return;
    var vEn=(typeof VERSES_EN!=="undefined")?VERSES_EN[vi]:null;
    var card=document.createElement("article");
    card.className="verse-card";
    card.innerHTML='<span class="v-theme">'+esc(L(v.theme,(typeof THEME_EN!=="undefined"&&THEME_EN[v.theme])||v.theme))+'</span>'
      +'<div class="v-text">'+esc(v.text)+'</div>'
      +'<div class="v-ref">'+esc((LANG==="en"&&vEn)?vEn[0]:v.ref)+'</div>'
      +'<p class="v-tafsir"><b>'+L("التفسير المختصر:","Brief explanation:")+'</b> '
      +esc((LANG==="en"&&vEn)?vEn[1]:v.tafsir)+'</p>'
      +'<div class="card-actions"><button type="button" class="mini-btn gold verse-copy">'+L("نسخ الآية","Copy verse")+'</button></div>';
    card.querySelector(".verse-copy").addEventListener("click",function(){
      var text=v.text+" "+v.ref;
      if(navigator.clipboard&&navigator.clipboard.writeText)
        navigator.clipboard.writeText(text).then(function(){ toast(L("تم نسخ الآية، بارك الله فيك.","Verse copied.")); },function(){ toast(text); });
      else toast(text);
    });
    grid.appendChild(card);
  });
};

/* ---------- قصص الفيديو ----------
   العرض الأساسي في more.js (بطاقات بصور مصغرة زي يوتيوب)،
   وده نفس الشكل احتياطيًا لو اتعرض من هنا */
function renderVideos(){
  var grid=$("video-grid"); grid.innerHTML="";
  VIDEOS.forEach(function(v){
    var b=document.createElement("button");
    b.type="button"; b.className="video-card"; b.style.setProperty("--sc",v.color);
    b.setAttribute("aria-label",L("فيديو "+v.name,"Video: "+v.en));
    var dur=(typeof videoDurText==="function")?videoDurText(v):"";
    b.innerHTML='<span class="v-thumb">'
      +'<img src="assets/posters/'+v.id+'.jpg" alt="" loading="lazy" decoding="async">'
      +'<span class="v-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5Z"/></svg></span>'
      +(dur?'<span class="v-dur" aria-hidden="true">'+dur+'</span>':"")
      +'</span>'
      +'<span class="v-meta">'
      +'<span class="v-avatar" aria-hidden="true"><img src="assets/icon-192.png" alt="" loading="lazy" decoding="async"></span>'
      +'<span class="v-text">'
      +'<span class="v-name">'+esc(LANG==="en"?v.en:v.name)+'</span>'
      +'<span class="v-sub">'+esc(L("حكاية وعبرة · قصص مصورة بالفيديو","Hikaya wa Ibra · Video stories"))+'</span>'
      +'<span class="v-sum">'+esc(LANG==="en"?v.enSummary:v.summary)+'</span>'
      +'</span></span>';
    b.addEventListener("click",function(){ navigate("video",v.id); });
    grid.appendChild(b);
  });
}
function renderVideo(id){
  var v=VIDEOS[0], found=false;
  for(var i=0;i<VIDEOS.length;i++) if(VIDEOS[i].id===id){ v=VIDEOS[i]; found=true; }
  if(!found&&id){
    currentRoute={name:"video",param:v.id};
    try{ history.replaceState(currentRoute,"",hashFor(currentRoute)); }catch(e){}
  }
  $("video-title").textContent=LANG==="en"?v.en:v.name;
  $("video-summary").textContent=LANG==="en"?v.enSummary:v.summary;
  var vExtra=(typeof VIDEO_EXTRA_EN!=="undefined")?VIDEO_EXTRA_EN[v.id]:null;
  $("video-lesson").textContent=(LANG==="en"&&vExtra)?vExtra.lesson:v.lesson;
  $("video-source").textContent=L("المصدر: ","Source: ")
    +((LANG==="en"&&vExtra)?vExtra.source:v.source);
  var player=$("video-player"), src="assets/videos/"+v.id+".mp4";
  player.poster="assets/posters/"+v.id+".jpg";
  player.setAttribute("aria-label",L("فيديو قصة "+v.name,"Video story: "+v.en));
  if(player.getAttribute("data-src")!==src){
    player.pause(); player.src=src; player.setAttribute("data-src",src); player.load();
  }
}
(function(){
  var player=$("video-player");
  player.addEventListener("play",function(){ if(!storyAudio.paused)storyAudio.pause(); if(!sampleAudio.paused)sampleAudio.pause(); suspendAhat(); });
  player.addEventListener("pause",function(){ resumeAhat(); });
  player.addEventListener("ended",function(){ resumeAhat(); });
  player.addEventListener("error",function(){
    if(player.getAttribute("data-src"))
      toast(L("تعذر تشغيل هذا الفيديو، تحقق من الاتصال وجرّب مرة أخرى.",
              "Could not play this video; check your connection and try again."));
  });
})();

/* ---------- أصوات الراوي: عينات حقيقية واختيار ---------- */
var playingSample=null;
function markSampleButtons(){
  var btns=document.querySelectorAll("[data-sample]");
  for(var i=0;i<btns.length;i++){
    var on=playingSample===btns[i].getAttribute("data-sample")&&!sampleAudio.paused;
    btns[i].textContent=on?L("إيقاف العينة","Stop sample"):L("سماع عينة","Hear a sample");
  }
}
sampleAudio.addEventListener("play",function(){ suspendAhat(); markSampleButtons(); });
sampleAudio.addEventListener("pause",function(){ markSampleButtons(); if(storyAudio.paused) resumeAhat(); });
sampleAudio.addEventListener("ended",function(){ playingSample=null; markSampleButtons(); resumeAhat(); });
function renderVoices(){
  var grid=$("voice-grid"); if(!grid) return; grid.innerHTML="";
  NARRATORS.forEach(function(n){
    var card=document.createElement("div");
    card.className="voice-card"+(selectedNarrator===n.id?" selected":"");
    card.innerHTML='<div class="vc-body"><span class="vc-name">'+esc(LANG==="en"?n.en:n.name)+'</span>'
      +'<span class="gender-tag">'+(n.gender==="female"?L("راوية — بنت","Female"):L("راوي — ولد","Male"))+'</span>'
      +(n.def?'<span class="gender-tag">'+L("الافتراضي","Default")+'</span>':'')
      +'<div class="vc-desc">'+esc(LANG==="en"?(n.gender==="female"?"Female narrator. Sample available for Joseph's story; other stories use the Heavy Storyteller.":"Hear a real sample, then choose this voice as your preferred narrator."):n.desc)+'</div></div>'
      +'<div class="vc-actions"><button type="button" class="mini-btn" data-sample="'+n.id+'">'+L("سماع عينة","Hear a sample")+'</button>'
      +'<button type="button" class="mini-btn gold" data-choose="'+n.id+'">'+(selectedNarrator===n.id?L("صوتك المختار ✓","Your voice ✓"):L("اختيار هذا الصوت","Choose this voice"))+'</button></div>';
    grid.appendChild(card);
  });
  var samples=grid.querySelectorAll("[data-sample]");
  for(var i=0;i<samples.length;i++)(function(btn){
    btn.addEventListener("click",function(){
      var n=narratorById(btn.getAttribute("data-sample"));
      if(playingSample===n.id&&!sampleAudio.paused){ sampleAudio.pause(); return; }
      if(!storyAudio.paused) storyAudio.pause();
      playingSample=n.id; sampleAudio.src=n.file;
      sampleAudio.play().catch(function(){ toast(L("تعذر تشغيل العينة، جرّب مرة أخرى.","Could not play the sample.")); });
      markSampleButtons();
    });
  })(samples[i]);
  var chooses=grid.querySelectorAll("[data-choose]");
  for(var j=0;j<chooses.length;j++)(function(btn){
    btn.addEventListener("click",function(){
      selectedNarrator=btn.getAttribute("data-choose");
      try{ localStorage.setItem("hikaya-narrator",selectedNarrator); }catch(e){}
      fillVoiceSelect(); renderVoices();
      var n=narratorById(selectedNarrator);
      toast(L("اخترت صوت «"+n.name+"». قصص الأنبياء كاملة بصوت الحكواتي الثقيل، وصوت الراوية نموذج لقصة يوسف.",
              "You chose “"+n.en+"”. The prophets' stories are recorded by the Heavy Storyteller; the female voice is a sample for Joseph."));
    });
  })(chooses[j]);
  markSampleButtons();
}

/* ---------- مسابقة الأسبوع ---------- */
var contest=null, contestTimer=null;
function weekSeed(){
  var now=new Date(), start=new Date(now.getFullYear(),0,1);
  var week=Math.ceil((((now-start)/86400000)+start.getDay()+1)/7);
  return now.getFullYear()*100+week;
}
function seededShuffle(arr,seed){
  var a=arr.slice(), s=seed;
  function rnd(){ s=(s*1103515245+12345)%2147483648; return s/2147483648; }
  for(var i=a.length-1;i>0;i--){ var j=Math.floor(rnd()*(i+1)); var t=a[i];a[i]=a[j];a[j]=t; }
  return a;
}
function contestQuestions(){
  var pool=[];
  LEVELS.forEach(function(lv,li){ lv.qs.forEach(function(q,qi){
    pool.push({level:lv.title,raw:q,li:li,qi:qi}); }); });
  return seededShuffle(pool,weekSeed()).slice(0,10).map(function(item){
    var raw=item.raw;
    var en=(typeof QUESTIONS_EN!=="undefined"&&QUESTIONS_EN[item.li]&&QUESTIONS_EN[item.li][item.qi])||raw;
    var h=0; for(var ci=0;ci<raw[0].length;ci++) h=(h*31+raw[0].charCodeAt(ci))%100000;
    var opts=seededShuffle([{text:raw[1],textEn:en[1],correct:true},{text:raw[2],textEn:en[2],correct:false},
      {text:raw[3],textEn:en[3],correct:false},{text:raw[4],textEn:en[4],correct:false}],weekSeed()*7+h);
    var li=0; for(var lj=0;lj<LEVELS.length;lj++) if(LEVELS[lj].title===item.level) li=lj;
    return {q:raw[0],qEn:en[0],opts:opts,lesson:raw[5],lessonEn:en[5],
      src:raw[6],srcEn:en[6],level:item.level,levelIdx:item.li};
  });
}
function loadBoard(){
  try{
    var b=JSON.parse(localStorage.getItem("hikaya-contest-board")||"[]");
    if(!Array.isArray(b)) return [];
    return b.filter(function(r){ return r&&typeof r==="object"&&typeof r.name==="string"
      &&isFinite(r.score)&&isFinite(r.correct); })
      .map(function(r){ return {name:r.name.slice(0,30),score:Math.max(0,parseInt(r.score,10)||0),
        correct:Math.min(10,Math.max(0,parseInt(r.correct,10)||0)),week:r.week}; });
  }catch(e){ return []; }
}
function renderBoard(){
  var board=loadBoard().filter(function(r){ return r.week===weekSeed(); }), box=$("leaderboard");
  $("lb-title").textContent=L("لوحة المتصدرين","Leaderboard");
  if(!board.length){ box.innerHTML='<p style="margin:0;color:var(--muted)">'+L("لا نتائج بعد — كن أول المتصدرين في مسابقة هذا الأسبوع.","No results yet — be the first on this week's leaderboard.")+'</p>'; return; }
  box.innerHTML=board.slice(0,10).map(function(r,i){
    return '<div class="lb-row"><span>'+(LANG==="en"?(i+1):ar(i+1))+'. '+esc(r.name)+'</span><span class="lb-score">'
      +(LANG==="en"?r.score:ar(r.score))+' '+L("نقطة","pts")+' · '+(LANG==="en"?r.correct:ar(r.correct))+'/'+(LANG==="en"?"10":ar(10))+'</span></div>';
  }).join("");
}
function renderContestHome(){
  clearInterval(contestTimer); contest=null;
  var name=""; try{ name=localStorage.getItem("hikaya-player-name")||""; }catch(e){}
  $("contest-box").innerHTML='<b>'+L("مسابقة هذا الأسبوع جاهزة","This week's contest is ready")+'</b>'
    +'<p style="margin:6px 0 0">'+L("١٠ أسئلة موثقة، ٢٠ ثانية لكل سؤال، وكلما أسرعت في الإجابة الصحيحة زادت نقاطك.","10 documented questions, 20 seconds each; faster correct answers earn more points.")+'</p>'
    +'<label for="player-name"><b>'+L("اسم اللاعب","Player name")+'</b></label>'
    +'<input type="text" id="player-name" maxlength="30" placeholder="'+L("اكتب اسمك هنا","Type your name")+'" value="'+esc(name)+'">'
    +'<button class="cta" id="btn-contest-start" type="button">'+L("ابدأ المسابقة","Start the contest")+'</button>';
  $("btn-contest-start").addEventListener("click",function(){
    var n=$("player-name").value.trim()||L("لاعب حكاية وعبرة","Hikaya player");
    try{ localStorage.setItem("hikaya-player-name",n); }catch(e){}
    contest={name:n,qs:contestQuestions(),idx:0,score:0,correct:0,left:20,answered:false,
      choice:null,scored:false,done:false,deadline:0};
    renderContestQ();
  });
  renderBoard();
}
function renderContestQ(resume){
  clearInterval(contestTimer);
  var q=contest.qs[contest.idx];
  if(!resume){ contest.left=20; contest.answered=false; contest.choice=null; contest.scored=false; }
  else if(!contest.answered&&contest.deadline>0)
    contest.left=Math.max(0,Math.ceil((contest.deadline-Date.now())/1000));
  contest.deadline=Date.now()+Math.max(0,contest.left)*1000;
  var letters=LANG==="en"?["A","B","C","D"]:["أ","ب","ج","د"];
  $("contest-box").innerHTML='<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-weight:800">'
    +'<span>'+L("السؤال ","Question ")+(LANG==="en"?(contest.idx+1):ar(contest.idx+1))+' / '+(LANG==="en"?"10":ar(10))+'</span>'
    +'<span>'+L("النقاط: ","Score: ")+(LANG==="en"?contest.score:ar(contest.score))+'</span>'
    +'<span id="contest-time"></span></div>'
    +'<div class="timer-bar"><div class="timer-fill" id="timer-fill" style="width:100%"></div></div>'
    +'<span class="story-tag">'+esc(L(q.level,(typeof LEVEL_EN!=="undefined"&&LEVEL_EN[q.levelIdx])?LEVEL_EN[q.levelIdx].title:q.level))+'</span>'
    +'<div class="question">'+esc(L(q.q,q.qEn||q.q))+'</div>'
    +'<div class="options">'+q.opts.map(function(o,i){
        return '<button type="button" class="opt" data-opt="'+i+'"><span class="letter">'+letters[i]+'</span><span>'+esc(L(o.text,o.textEn||o.text))+'</span></button>';
      }).join("")+'</div>'
    +'<div class="feedback" id="contest-fb" aria-live="polite"></div>'
    +'<button class="next-btn" id="btn-contest-next" type="button"></button>';
  function tick(){
    /* المؤقت بالوقت الحقيقي: إخفاء التبويب أو قفل الشاشة لا يمنح وقتًا إضافيًا */
    contest.left=Math.max(0,Math.ceil((contest.deadline-Date.now())/1000));
    var timeEl=$("contest-time"), fillEl=$("timer-fill");
    if(!timeEl||!fillEl){ clearInterval(contestTimer); return; }
    timeEl.textContent=L("الوقت: ","Time: ")+(LANG==="en"?contest.left:ar(contest.left));
    fillEl.style.width=(contest.left/20*100)+"%";
    if(contest.left<=0){ answer(-1); }
  }
  if(contest.answered){
    /* استئناف بعد تنقل أو تبديل لغة: نعيد عرض الإجابة دون إعادة احتساب النقاط */
    $("contest-time").textContent=L("الوقت: ","Time: ")+(LANG==="en"?contest.left:ar(contest.left));
    $("timer-fill").style.width=(contest.left/20*100)+"%";
    var savedChoice=contest.choice;
    contest.answered=false;
    answer(savedChoice);
    return;
  }
  tick(); contestTimer=setInterval(tick,250);
  function answer(choice){
    if(contest.answered) return;
    contest.answered=true; contest.choice=choice; clearInterval(contestTimer);
    var ok=choice>=0&&q.opts[choice].correct;
    if(ok&&!contest.scored){ contest.correct++; contest.score+=100+contest.left*5; }
    contest.scored=true;
    var btns=$("contest-box").querySelectorAll("[data-opt]");
    for(var i=0;i<btns.length;i++){
      btns[i].disabled=true;
      if(q.opts[i].correct) btns[i].classList.add("correct");
      else if(i===choice) btns[i].classList.add("wrong");
      else btns[i].classList.add("dim");
    }
    var fb=$("contest-fb");
    fb.className="feedback show "+(ok?"ok":"no");
    fb.innerHTML='<div class="verdict">'+(ok?L("إجابة صحيحة، بارك الله فيك","Correct, well done")
      :(choice<0?L("انتهى الوقت","Time is up"):L("إجابة غير صحيحة","Not correct")))+'</div>'
      +'<div class="lesson"><b>'+L("العبرة:","Lesson:")+'</b> '+esc(L(q.lesson,q.lessonEn||q.lesson))+'</div>'
      +'<div class="src">'+esc(L(q.src,q.srcEn||q.src))+'</div>';
    var next=$("btn-contest-next");
    next.textContent=contest.idx===9?L("عرض النتيجة","See result"):L("السؤال التالي","Next question");
    next.classList.add("show");
    next.addEventListener("click",function(){
      contest.idx++;
      if(contest.idx>=10) finishContest(); else renderContestQ();
    });
  }
  var btns=$("contest-box").querySelectorAll("[data-opt]");
  for(var i=0;i<btns.length;i++)(function(btn){
    btn.addEventListener("click",function(){ answer(parseInt(btn.getAttribute("data-opt"),10)); });
  })(btns[i]);
}
function finishContest(){
  if(!contest||contest.done) return;
  contest.done=true;
  clearInterval(contestTimer);
  var board=loadBoard();
  board.push({name:contest.name,score:contest.score,correct:contest.correct,week:weekSeed()});
  board.sort(function(a,b){ return b.score-a.score; });
  board=board.slice(0,20);
  try{ localStorage.setItem("hikaya-contest-board",JSON.stringify(board)); }catch(e){}
  $("contest-box").innerHTML='<div class="result"><h2>'+L("نتيجتك في مسابقة الأسبوع","Your contest result")+'</h2>'
    +'<div class="score-grid"><div class="cell"><div class="v">'+(LANG==="en"?contest.score:ar(contest.score))+'</div><div class="k">'+L("النقاط","Points")+'</div></div>'
    +'<div class="cell"><div class="v">'+(LANG==="en"?contest.correct:ar(contest.correct))+' / '+(LANG==="en"?"10":ar(10))+'</div><div class="k">'+L("إجابات صحيحة","Correct")+'</div></div>'
    +'<div class="cell"><div class="v">'+(LANG==="en"?Math.round(contest.correct*10):ar(Math.round(contest.correct*10)))+'٪</div><div class="k">'+L("الدقة","Accuracy")+'</div></div></div>'
    +'<p class="msg">'+L("حُفظت نتيجتك باسمك في لوحة المتصدرين على هذا الجهاز. أسئلة جديدة كل أسبوع بإذن الله.","Your result was saved under your name on this device. New questions every week.")+'</p>'
    +'<button class="cta" id="btn-contest-again" type="button">'+L("العب المسابقة مرة أخرى","Play again")+'</button></div>';
  $("btn-contest-again").addEventListener("click",renderContestHome);
  renderBoard();
}

/* ---------- التنقل: أقسام جديدة ---------- */
ROUTE_SCREENS.videos="screen-videos"; ROUTE_SCREENS.video="screen-video";
ROUTE_SCREENS.voices="screen-voices"; ROUTE_SCREENS.contest="screen-contest";
show=function(id){
  ["screen-home","screen-map","screen-game","screen-result","screen-verses","screen-stories",
   "screen-story","screen-videos","screen-video","screen-voices","screen-contest"]
   .forEach(function(s){ $(s).classList.toggle("hidden",s!==id); });
  window.scrollTo({top:0,behavior:"smooth"});
};
updateChrome=function(route){
  var active={home:"home",quiz:"quiz",game:"quiz",result:"quiz",verses:"verses",
    stories:"stories",story:"stories",videos:"videos",video:"videos",
    voices:"voices",contest:"contest"}[route.name];
  var items=document.querySelectorAll(".bn-item");
  for(var i=0;i<items.length;i++)
    items[i].classList.toggle("on",items[i].getAttribute("data-go")===active);
  $("btn-top-back").classList.toggle("show",route.name!=="home");
  var titles={home:["سبيل النور — من حكاية وعبرة | مصحف وأسئلة وقصص وأذكار","Sabil An-Noor — from Hikaya wa Ibra | Qur'an, questions, stories and adhkar"],
    quiz:["الأسئلة الدينية — سبيل النور","Islamic Questions — Sabil An-Noor"],
    game:["الأسئلة الدينية — سبيل النور","Islamic Questions — Sabil An-Noor"],
    result:["نتيجة المستوى — سبيل النور","Level result — Sabil An-Noor"],
    verses:["آيات قرآنية — سبيل النور","Qur'an Verses — Sabil An-Noor"],
    stories:["قصص الأنبياء — سبيل النور","Prophets' Stories — Sabil An-Noor"],
    story:["قصة نبي — سبيل النور","A Prophet's Story — Sabil An-Noor"],
    videos:["قصص مصورة بالفيديو — سبيل النور","Video Stories — Sabil An-Noor"],
    video:["مشاهدة قصة بالفيديو — سبيل النور","Watch a Video Story — Sabil An-Noor"],
    voices:["أصوات الراوي — سبيل النور","Narrator Voices — Sabil An-Noor"],
    contest:["مسابقة الأسبوع — سبيل النور","Weekly Contest — Sabil An-Noor"]};
  var tt=titles[route.name]||titles.home;
  document.title=LANG==="en"?tt[1]:tt[0];
};
renderRoute=function(route,opts){
  opts=opts||{};
  if(!opts.keepMedia) stopAllMedia(true);
  if(route.name!=="contest"&&contest&&!contest.done&&!contest.answered){
    /* مغادرة المسابقة مؤقتًا تحفظ الوقت المتبقي بدل تصفيره أو منحه كاملًا */
    contest.left=Math.max(0,Math.ceil((contest.deadline-Date.now())/1000));
    contest.deadline=0;
  }
  clearInterval(contestTimer);
  currentRoute=route;
  if(route.name!=="game"&&route.name!=="result") clearWorld();
  setAhatDuck(route.name==="story"?0.2:0.55);
  if(route.name==="home") renderHome();
  else if(route.name==="quiz") renderMap();
  else if(route.name==="verses") renderVerses();
  else if(route.name==="stories") renderStories();
  else if(route.name==="story") renderStory(route.param);
  else if(route.name==="videos") renderVideos();
  else if(route.name==="video") renderVideo(route.param);
  else if(route.name==="voices") renderVoices();
  else if(route.name==="contest"){
    if(contest&&!contest.done) renderContestQ(true);
    else renderContestHome();
  }
  else if(route.name==="game"&&(!state||state.log===undefined)){ navigate("quiz",null,{replace:true}); return; }
  else if(route.name==="result"&&(!state||!state.log||!state.log.length)){ navigate("quiz",null,{replace:true}); return; }
  show(ROUTE_SCREENS[route.name]);
  window.scrollTo(0,0);
  updateChrome(route);
};

/* ---------- تثبيت التطبيق PWA ---------- */
var deferredInstall=null;
window.addEventListener("beforeinstallprompt",function(e){
  e.preventDefault(); deferredInstall=e;
  $("install-banner").classList.remove("hidden");
});
window.addEventListener("appinstalled",function(){
  deferredInstall=null; $("install-banner").classList.add("hidden");
  toast(L("تم تثبيت تطبيق سبيل النور، بارك الله فيك.","Sabil An-Noor installed."));
});
function isStandalone(){
  return (window.matchMedia&&(window.matchMedia("(display-mode: standalone)").matches
      ||window.matchMedia("(display-mode: fullscreen)").matches
      ||window.matchMedia("(display-mode: minimal-ui)").matches))
    ||window.navigator.standalone===true;
}
function isIOS(){
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    ||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
}
function isSafariIOS(){
  if(!isIOS()) return false;
  var ua=navigator.userAgent||"";
  /* سفاري الحقيقي فقط: لا كروم/فايرفوكس/إيدج على iOS ولا متصفح داخل التطبيقات،
     لأن «إضافة إلى الشاشة الرئيسية» لا تتوفر إلا من سفاري */
  if(/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo|YaBrowser|FBAN|FBAV|Instagram|Line\/|Twitter|WhatsApp|Telegram/i.test(ua)) return false;
  return /Safari/i.test(ua);
}
function installApp(){
  if(isStandalone()){
    toast(L("تطبيق سبيل النور مثبّت بالفعل على جهازك، بارك الله فيك.",
            "Hikaya wa Ibra is already installed on your device."));
    $("install-banner").classList.add("hidden");
    return;
  }
  if(deferredInstall){
    var promptEvent=deferredInstall; deferredInstall=null;
    try{
      var pr=promptEvent.prompt();
      if(pr&&pr.catch) pr.catch(function(){});
    }catch(e){}
    promptEvent.userChoice.then(function(choice){
      if(choice&&choice.outcome==="accepted") $("install-banner").classList.add("hidden");
    }).catch(function(){});
  }else if(isIOS()){
    toast(L("للتثبيت على آيفون أو آيباد: اضغط زر المشاركة في سفاري ثم اختر «إضافة إلى الشاشة الرئيسية».",
            "To install on iPhone or iPad: tap the Share button in Safari, then “Add to Home Screen”."));
  }else{
    toast(L("للتثبيت: افتح قائمة المتصفح (ثلاث نقاط) ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».",
            "To install: open the browser menu and choose “Install app” or “Add to Home Screen”."));
  }
}
if(isIOS()&&!isStandalone()) $("install-banner").classList.remove("hidden");
if(isStandalone()) $("install-banner").classList.add("hidden");
/* تنبيه تثبيت الآيفون: من سفاري فقط، ولو مثبّت (standalone) لا يظهر أبدًا.
   الإغلاق يُحفظ أسبوعين حتى لا يزعج، والتثبيت يبقى متاحًا من القائمة. */
(function iosInstallBanner(){
  var banner=$("ios-install-banner");
  if(!banner) return;
  var KEY="hikaya-ios-install-dismissed";
  function dismissedRecently(){
    try{
      var t=parseInt(localStorage.getItem(KEY)||"0",10);
      return t>0&&(Date.now()-t)<14*24*60*60*1000;
    }catch(e){ return false; }
  }
  $("btn-ios-install-close").addEventListener("click",function(){
    banner.classList.add("hidden");
    try{ localStorage.setItem(KEY,String(Date.now())); }catch(e){}
  });
  if(isSafariIOS()&&!isStandalone()&&!dismissedRecently()){
    setTimeout(function(){
      if(!isStandalone()) banner.classList.remove("hidden");
    },900);
  }
})();
$("btn-install").addEventListener("click",installApp);
$("btn-install-menu").addEventListener("click",function(){ closeDrawer(); installApp(); });

/* ---------- العربية / English ---------- */
var I18N={
"كل مستوى":"Each level has","بأربع إجابات. الإجابة الصحيحة بـ":"with four answers. A correct answer earns",
"، وسلسلة الصحيح المتتالية تمنحك نقاطًا إضافية.":", and a streak of correct answers earns bonus points.",
"تحتاج":"You need","على الأقل لفتح المستوى التالي، و٧ أو ٨ إجابات تمنحك النجوم الثلاث.":"at least to open the next level, and 7 or 8 correct answers earn all three stars.",
"في كل مستوى وسيلتا مساعدة:":"Every level gives you two lifelines:","مرتين، و":"twice, and a","مرتين.":"twice.",
"شغّل زر":"Turn on the","في الأعلى لتسمع آهات بشرية هادئة بأصوات متداخلة وصدى واسع ترافقك طوال اللعب، دون أي موسيقى أو آلات.":"button above to hear calm human ahat with layered voices and a wide echo throughout play, with no music or instruments.",
"٨ أسئلة":"8 questions","١٠٠ نقطة":"100 points",
 "حكاية وعبرة":"Hikaya wa Ibra","رمضان كريم":"Ramadan Kareem",
 "كل أقسام التطبيق":"All app sections",
 "أسئلة دينية · آيات قرآنية · قصص الأنبياء":"Islamic questions · Qur'an verses · Prophets' stories",
 "رجوع":"Back","الآهات: متوقفة":"Ahat: off","الآهات: تعمل":"Ahat: on",
 "تطبيقك الديني المتكامل: أسئلة موثقة من القرآن والسنة، وآيات قرآنية بتفسير مختصر، وقصص الأنبياء كاملة للقراءة والاستماع بصوت الراوي، مع آهات إسلامية هادئة ترافقك دون أي موسيقى.":
 "Your complete Islamic app: documented questions from the Qur'an and Sunnah, verses with brief explanation, and the prophets' stories to read and hear, with calm Islamic ahat and no music.",
 "سؤالًا موثقًا":"documented questions","قصة نبي":"prophets' stories","مستويات":"levels",
 "سورة الأعراف — الآية ١٧٦":"Surah Al-A'raf — verse 176",
 "الأسئلة الدينية":"Islamic Questions",
 "عشرة عوالم من الأسئلة الموثقة بمصادرها: الأنبياء والقرآن والسيرة والأحاديث والفقه والأخلاق، ولكل إجابة عبرة.":
 "Ten worlds of documented questions: prophets, Qur'an, biography, hadith, fiqh and manners, each answer with a lesson.",
 "العب الآن ←":"Play now →","آيات قرآنية":"Qur'an Verses",
 "آيات مختارة في الطمأنينة والصبر والرحمة والدعاء، مع تفسير مختصر موثق واستماع صوتي للتفسير.":
 "Selected verses on tranquillity, patience, mercy and supplication, with a brief documented explanation.",
 "تدبر الآيات ←":"Reflect →","قصص الأنبياء":"Prophets' Stories",
 "قصص الأنبياء الخمسة والعشرين المذكورين في القرآن، كاملة للقراءة، وبزر استماع لمن يحب السماع أكثر من القراءة.":
 "The 25 prophets named in the Qur'an, complete to read, with a listen button for those who prefer hearing.",
 "اقرأ واستمع ←":"Read & listen →",
 "قصص مصورة بالفيديو":"Video Stories",
 "ثلاث عشرة قصة دينية بفيديوهاتها المصورة داخل التطبيق، لكل قصة ملخصها وعبرتها ومصدرها الموثق.":
 "Thirteen Islamic stories with their videos inside the app, each with summary, lesson and documented source.",
 "شاهد الآن ←":"Watch now →","مسابقة الأسبوع":"Weekly Contest",
 "عشرة أسئلة من بنك الأسئلة الموثقة بمؤقت ونقاط، ولوحة متصدرين تحفظ اسمك ونتيجتك.":
 "Ten documented questions with a timer and points, and a leaderboard that saves your name and result.",
 "ادخل المسابقة ←":"Enter the contest →","أصوات الراوي":"Narrator Voices",
 "اختر صوت راويك بمسميات عربية: الحكواتي الثقيل والخشن والمهيب وغيرها، وصوت راوية أيضًا، واسمع عينة من كل صوت.":
 "Choose your narrator by clear names: the Heavy, Rough and Majestic storytellers and more, plus a female narrator, with a sample of each.",
 "اختر صوتك ←":"Choose your voice →",
 "ثبّت تطبيق سبيل النور على هاتفك":"Install Sabil An-Noor on your phone",
 "سبيل النور":"Sabil An-Noor","من حكاية وعبرة · مصحف وأسئلة وقصص وأذكار":"From Hikaya wa Ibra · Qur'an, questions, stories & adhkar",
 "من قناة حكاية وعبرة — مصحف وأسئلة وقصص وأذكار من القرآن الكريم والسنة الصحيحة":"From the Hikaya wa Ibra channel — Qur'an, questions, stories and adhkar from the Qur'an and authentic Sunnah",
 "ثبّته ليظهر على شاشتك الرئيسية كتطبيق، وشارك رابطه مع أهلك وأصدقائك.":
 "Install it on your home screen as an app, and share its link with family and friends.",
 "تثبيت التطبيق":"Install the app",
 "تحميل / تثبيت التطبيق":"Download / install the app",
 "مشاركة رابط التطبيق":"Share the app link",
 "ابعت الكلام مع رابط التطبيق":"Send the words with the app link",
 "آية تتدبرها اليوم":"A verse to reflect on today",
 "رحلة الأسئلة الدينية":"Islamic questions journey",
 "ابدأ من المستوى الأول: قصص الأنبياء":"Start from level one: Prophets' Stories",
 "أكمل الرحلة":"Continue the journey",
 "من قصص الأنبياء":"From the prophets' stories",
 "حكايات أرسلها الله عبرة للعالمين، اقرأها أو استمع إليها بصوت الراوي.":
 "Stories Allah sent as lessons for the worlds; read them or listen to the narrator.",
 "كل قصص الأنبياء الخمسة والعشرين":"All 25 prophets' stories",
 "ثلاث عشرة قصة دينية مصورة بالفيديو داخل التطبيق، بوجوه ممحية ودون حوار مخترع، لكل قصة ملخصها وعبرتها ومصدرها الموثق. تتوقف الآهات تلقائيًا أثناء المشاهدة.":
 "Thirteen Islamic video stories inside the app, faces erased and no invented dialogue, each with summary, lesson and source. The ahat pauses automatically while watching.",
 "العبرة من القصة":"The lesson of the story",
 "كل القصص المصورة بالفيديو":"All video stories",
 "اختر صوت راويك بمسميات عربية واضحة، واسمع عينة حقيقية من كل صوت قبل الاختيار. الصوت الافتراضي لقصص الأنبياء هو «الحكواتي الثقيل»، وصوت «الراوية» نموذج متاح لقصة يوسف عليه السلام.":
 "Choose your narrator and hear a real sample of each voice first. The default voice is the Heavy Storyteller; the female narrator is a sample for Joseph's story.",
 "عشرة أسئلة من بنك الأسئلة الدينية الموثقة، لكل سؤال عشرون ثانية. أسرع إجابة صحيحة نقاطها أكثر، واسمك يظهر في لوحة المتصدرين على هذا الجهاز.":
 "Ten documented questions, twenty seconds each. Faster correct answers score more, and your name appears on this device's leaderboard.",
 "لوحة المتصدرين":"Leaderboard",
 "آيات مختارة من كتاب الله مع تفسير مختصر موثق من التفسير الميسر. استمع إلى التفسير بصوت الراوي، وتتوقف الآهات تلقائيًا أثناء الاستماع احترامًا لكلام الله.":
 "Selected verses from the Book of Allah with a brief documented explanation.",
 "الأنبياء الخمسة والعشرون المذكورون في القرآن الكريم، قصصهم كاملة وموثقة من كتاب الله دون حوار مخترع، لكل قصة عبرتها ومصدرها، وتقرؤها أو تستمع إليها.":
 "The 25 prophets named in the Qur'an, their complete documented stories with lesson and source, to read or hear.",
 "لا توجد قصة بهذا الاسم، جرّب اسم نبي آخر من الخمسة والعشرين.":
 "No story with that name; try another of the twenty-five prophets.",
 "استمع إلى القصة":"Listen to the story",
 "لمن يحب الاستماع أكثر من القراءة: استمع إلى القصة كاملة بصوت الحكواتي الثقيل بالفصحى، وتتوقف الآهات تلقائيًا أثناء الاستماع ثم تعود بعده. الآية في الأعلى للقراءة والتدبر.":
 "For those who prefer listening: hear the full story in classical Arabic by the Heavy Storyteller. The ahat pauses automatically during listening. The verse above is for reading and reflection.",
 "استمع الآن":"Listen now","إيقاف":"Stop",
 "سرعة هادئة":"Calm speed","سرعة طبيعية":"Natural speed","سرعة أسرع":"Faster",
 "الصفحة السابقة":"Previous page","الصفحة التالية":"Next page",
 "المس يمين الصفحة أو يسارها للتقليب داخل القصة، أو استخدم الزرين.":
 "Tap the right or left of the page to turn it inside the story, or use the buttons.",
 "© 2026 أحمد أسامة حلمي |":"© 2026 Ahmed Osama Helmy |",
 "— جميع الحقوق محفوظة":"— All rights reserved",
 "إعداد وكتابة وتصميم: أحمد أسامة حلمي":"Prepared, written and designed by Ahmed Osama Helmy",
 "أسئلة دينية وآيات قرآنية وقصص الأنبياء من القرآن الكريم والسنة الصحيحة":
 "Islamic questions, Qur'an verses and prophets' stories from the Qur'an and authentic Sunnah",
 "أقسام التطبيق":"App sections","الرئيسية":"Home","كل أقسام التطبيق":"All app sections",
 "١٠ مستويات و٨٠ سؤالًا موثقًا":"10 levels and 80 documented questions",
 "آيات مختارة مع تفسير مختصر":"Selected verses with brief explanation",
 "٢٥ قصة للقراءة والاستماع":"25 stories to read and hear",
 "١٣ قصة دينية بالفيديو":"13 Islamic video stories",
 "١٠ أسئلة ولوحة متصدرين":"10 questions and a leaderboard",
 "راوي وراوية بمسميات عربية":"Male and female narrators",
 "التطبيق":"The app","ثبّته على هاتفك كتطبيق":"Install it on your phone as an app",
 "تحديث التطبيق":"Update the app","إصدارك الحالي ٤.٢ — دوس للتحقق والتحديث جوه التطبيق":"Your version 4.2 — tap to check and update inside the app",
 "مشاركة التطبيق":"Share the app","شارك حكاية وعبرة مع من تحب":"Share Hikaya wa Ibra with loved ones",
 "إرسال دعوة":"Send an invitation","ادعُ أهلك وأصدقاءك لتجربة التطبيق":"Invite family and friends to try the app",
 "صفحاتنا «حكاية وعبرة»":"Our “Hikaya wa Ibra” pages",
 "قناة واتساب":"WhatsApp channel","قناة حكاية وعبرة على WhatsApp":"Hikaya wa Ibra channel on WhatsApp",
 "فيسبوك":"Facebook","صفحة حكاية وعبرة على Facebook":"Hikaya wa Ibra on Facebook",
 "تيك توك":"TikTok","صفحة حكاية وعبرة على TikTok":"Hikaya wa Ibra on TikTok",
 "يوتيوب":"YouTube","قناة حكاية وعبرة على YouTube":"Hikaya wa Ibra on YouTube",
 "ثبّت «سبيل النور» على الآيفون":"Install “Sabil An-Noor” on your iPhone",
 "دوس زر المشاركة":"Tap the Share button","في سفاري":"in Safari",
 "وبعدين اختر":"Then choose","«إضافة إلى الشاشة الرئيسية»":"“Add to Home Screen”",
 "هيظهر بأيقونته على شاشتك الرئيسية ويفتح بملء الشاشة زي أي تطبيق.":
 "It will appear with its icon on your home screen and open full-screen like any app.",
 "© 2026 أحمد أسامة حلمي — جميع الحقوق محفوظة":"© 2026 Ahmed Osama Helmy — All rights reserved",
 "إصدار التطبيق":"App version",
 "الأسئلة":"Questions","الآيات":"Verses","القصص":"Stories","الفيديو":"Video",
 "الأسئلة الدينية":"Islamic Questions","رحلة في عشرة مستويات تجمع أبواب الإسلام: قصص الأنبياء، والقرآن، والسيرة، وأحاديث الرسول ﷺ الصحيحة، والفقه، والصحابة، والأخلاق، والتاريخ. كل سؤال موثق بمصدره، وبعد كل إجابة عبرة تنفعك، وكل مستوى عالم له مشهده وألوانه وزخارفه الخاصة التي لا تتكرر.":
 "A journey through ten levels covering Islam: prophets, Qur'an, biography, authentic hadith, fiqh, companions, manners and history. Every question is documented with a lesson after each answer.",
 "٨٠":"80","٢٥":"25","١٠":"10","٣٠":"30","سؤالًا موثقًا":"documented questions","نجمة للجمع":"stars to collect",
 "آيات مختارة في الطمأنينة والصبر والرحمة والدعاء، مع تفسير مختصر موثق ونسخ للآية بضغطة واحدة.":
 "Selected verses on tranquillity, patience, mercy and supplication, with a brief documented explanation and one-tap copying.",
 "آيات مختارة من كتاب الله مع تفسير مختصر موثق من التفسير الميسر، للقراءة والتدبر ونسخ الآية ومشاركتها.":
 "Selected verses from the Book of Allah with a brief documented explanation, to read, reflect on, copy and share.",
 "كل مستوى ":"Each level has ","٨ أسئلة":"8 questions",
 " بأربع إجابات. الإجابة الصحيحة بـ":" with four answers. A correct answer earns ",
 "١٠٠ نقطة":"100 points","، وسلسلة الصحيح المتتالية تمنحك نقاطًا إضافية.":", and a streak of correct answers earns bonus points.",
 "تحتاج ":"You need ","٥ إجابات صحيحة":"5 correct answers",
 " على الأقل لفتح المستوى التالي، و٧ أو ٨ إجابات تمنحك النجوم الثلاث.":
 " at least to open the next level; 7 or 8 correct answers earn three stars.",
 "في كل مستوى وسيلتا مساعدة: ":"Each level has two aids: ",
 "حذف إجابتين":"remove two answers"," مرتين، و":" twice, and a ","تلميح":"hint"," مرتين.":" twice.",
 "شغّل زر ":"Turn on the ","الآهات":"ahat",
 " في الأعلى لتسمع آهات بشرية هادئة بأصوات متداخلة وصدى واسع ترافقك طوال اللعب، دون أي موسيقى أو آلات.":
 " button at the top to hear calm human ahat with layered voices and wide echo throughout play, with no music or instruments.",
 "تصفير التقدم والبدء من أول مستوى":"Reset progress and start from level one",
 "تقدمك في الرحلة":"Your journey progress",
 "خريطة العوالم العشرة":"Map of the ten worlds",
 "كل مستوى عالم مختلف بمشهده وألوانه: من سفينة الأنبياء إلى مكتبة الحكيم. أنهِ كل عالم بخمس إجابات صحيحة على الأقل ليُفتح الذي بعده، واجمع ثلاث نجوم في كل عالم.":
 "Each level is a different world with its own scene and colours. Finish each with at least five correct answers to open the next, and collect three stars in each.",
 "كيف تلعب؟":"How to play?",
 "تصفير التقدم والبدء من أول مستوى":"Reset progress and start from level one",
 "كل الأسئلة من القرآن الكريم وصحيحي البخاري ومسلم وكتب السيرة والتاريخ المعتمدة، مع ذكر المصدر بعد كل إجابة.":
 "All questions are from the Qur'an, Sahih al-Bukhari and Muslim, and trusted books of biography and history, with the source after each answer.",
 "رجوع خطوة":"Back one step","النقاط":"Points","المستوى":"Level","السؤال":"Question","سلسلة صحيحة":"Streak",
 "السؤال التالي":"Next question","أنهيت المستوى":"Level complete",
 "مراجعة إجاباتي والعبر والمصادر":"Review my answers, lessons and sources",
 "المستوى التالي":"Next level","إعادة هذا المستوى":"Retry this level",
 "العودة إلى خريطة المستويات":"Back to the level map","إجابات صحيحة":"Correct answers","الدقة":"Accuracy"
};
function applyStaticLang(){
  var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  var nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function(node){
    if(node.parentNode&&(node.parentNode.tagName==="SCRIPT"||node.parentNode.tagName==="STYLE")) return;
    if(node._ar===undefined){
      var t=node.nodeValue.trim();
      if(I18N[t]){ node._ar=node.nodeValue; node._en=node.nodeValue.replace(t,I18N[t]); }
    }
    if(node._ar!==undefined) node.nodeValue=(LANG==="en"?node._en:node._ar);
  });
  var search=$("story-search");
  if(search) search.placeholder=L("ابحث عن نبي… مثل: يوسف، موسى، أيوب","Search for a prophet… e.g. Joseph, Moses, Job");
  var sl=$("sound-label");
  if(sl) sl.textContent=soundOn?L("الآهات: تعمل","Ahat: on"):L("الآهات: متوقفة","Ahat: off");
  var ariaMap={"btn-menu":L("فتح قائمة التطبيق","Open the app menu"),
    "btn-lang":L("التبديل بين العربية والإنجليزية","Switch between Arabic and English"),
    "btn-top-back":L("رجوع خطوة للخلف داخل التطبيق","Go back one step inside the app"),
    "btn-drawer-close":L("إغلاق القائمة","Close the menu"),
    "btn-ios-install-close":L("إغلاق تنبيه التثبيت","Close the install tip"),
    "ios-install-banner":L("تثبيت التطبيق على الآيفون","Install the app on your iPhone"),
    "story-search":L("البحث في قصص الأنبياء","Search the prophets' stories"),
    "voice-select":L("اختيار صوت الراوي","Choose the narrator voice"),
    "rate-select":L("سرعة صوت الراوي","Narration speed"),
    "audio-progress":L("شريط تقدم صوت القصة","Story audio progress"),
    "overall-progress":L("التقدم الكلي","Overall progress"),
    "progress":L("تقدم المستوى","Level progress")};
  for(var aid in ariaMap){ var el=$(aid); if(el) el.setAttribute("aria-label",ariaMap[aid]); }
  var sb=$("btn-sound");
  if(sb) sb.setAttribute("aria-label",soundOn?L("كتم الآهات الإسلامية","Mute the Islamic ahat")
    :L("تشغيل الآهات الإسلامية الهادئة","Play the calm Islamic ahat"));
  var ver=$("app-version"); if(ver) ver.textContent=LANG==="en"?"4.2":APP_VERSION;
}
function refreshGameLang(){
  if(!state) return;
  var lv=LEVELS[state.level], q=state.qs[state.idx];
  $("game-title").textContent=L("المستوى "+ar(state.level+1)+" — "+lv.title,
    "Level "+(state.level+1)+" — "+LEVEL_EN[state.level].title);
  applyWorld(state.level);
  $("q-cat").textContent=L(lv.title,LEVEL_EN[state.level].title);
  $("scene-step").textContent=L("المشهد "+ar(state.idx+1)+" من "+ar(state.qs.length),
    "Scene "+(state.idx+1)+" of "+state.qs.length);
  $("q-level").textContent=L("المستوى "+ar(state.level+1)+" — "+lv.diff,
    "Level "+(state.level+1)+" — "+LEVEL_EN[state.level].diff);
  var letters=LANG==="en"?"ABCD":"أبجد";
  $("q-text").textContent=L(q.q,q.qEn||q.q);
  var opts=$("q-options").children;
  for(var i=0;i<opts.length;i++){
    var lt=opts[i].querySelector(".letter");
    if(lt) lt.textContent=letters[i];
    var ot=opts[i].querySelector(".opt-text");
    if(ot&&q.opts[i]) ot.textContent=L(q.opts[i].text,q.opts[i].textEn||q.opts[i].text);
  }
  if(state.hintUsed&&!state.answered)
    $("hint-text").textContent=L("تلميح: ","Hint: ")+L(q.hint,q.hintEn||q.hint);
  if(state.answered){
    $("fb-verdict").textContent=state.lastOk
      ? L("أحسنت! إجابة صحيحة (+"+ar(state.lastGained)+" نقطة)"+(state.streak>1?" — سلسلة "+ar(state.streak)+" إجابات صحيحة":""),
          "Well done! Correct answer (+"+state.lastGained+" points)"+(state.streak>1?" — a streak of "+state.streak+" correct answers":""))
      : L("إجابة غير صحيحة — والصحيحة مظللة بالأخضر","Not correct — the right answer is highlighted in green");
    $("fb-lesson").innerHTML="<b>"+L("العبرة:","Lesson:")+"</b> "+L(q.lesson,q.lessonEn||q.lesson);
    $("fb-src").textContent=L(q.src,q.srcEn||q.src);
    $("btn-next").textContent=state.idx===state.qs.length-1
      ? L("عرض نتيجة المستوى","See level result") : L("السؤال التالي","Next question");
  }
  updateHud();
}
function setLang(lang){
  LANG=lang;
  try{ localStorage.setItem("hikaya-lang",lang); }catch(e){}
  document.documentElement.lang=lang;
  document.documentElement.dir=(lang==="en"?"ltr":"rtl");
  $("btn-lang").textContent=(lang==="en"?"عربي":"English");
  applyStaticLang();
  fillVoiceSelect();
  $("prophet-preview").innerHTML="";
  /* إعادة بناء رقائق الآيات بلغة الواجهة مع بقاء التصنيف المختار */
  versesRendered=false; $("verse-chips").innerHTML="";
  if(currentRoute.name==="story") preserveStoryPage=true;
  renderRoute(currentRoute,{keepMedia:true});
  if(currentRoute.name==="game") refreshGameLang();
  if(currentRoute.name==="result"&&state&&state.log&&state.log.length){
    _showResult();
    show(ROUTE_SCREENS.result);
    updateChrome(currentRoute);
  }
}
$("btn-lang").addEventListener("click",function(){ setLang(LANG==="en"?"ar":"en"); });

/* ---------- بدء: إعادة رسم باللغة المحفوظة وبأقسام جديدة ---------- */
APP_VERSION="٤.٢";
$("app-version").textContent=APP_VERSION;
fillVoiceSelect();
if(LANG==="en"){ document.documentElement.lang="en"; document.documentElement.dir="ltr";
  $("btn-lang").textContent="عربي"; applyStaticLang(); }
renderRoute(currentRoute);
