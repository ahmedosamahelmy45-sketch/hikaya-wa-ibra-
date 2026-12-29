/* ===== شاشات عرض أقسام الصفحة الرئيسية =====
   كل بطاقة قسم كبيرة فيها شاشة عرض داخلية تعرض أعمال/محتويات القسم
   الحقيقية من بيانات التطبيق نفسها بالتناوب، والدوس على البطاقة
   يدخل القسم زي ما هو. وبطاقة المواقيت شاشة فخمة بالصلوات الخمس
   ومواعيدها والصلاة الجاية والعد التنازلي الحي.
   وكمان: تفعيل الأذان فعليًا عند دخول الوقت (فك حظر الصوت عند
   التفعيل + مؤقت دقيق لوقت الصلاة الجاية + إشعار) واختبار تشغيل واضح. */
(function(){
  "use strict";
  var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DURATION=3600;

  function num(n){ return (typeof LANG!=="undefined"&&LANG==="en")?String(n):(typeof ar==="function"?ar(n):String(n)); }
  function clip(s,n){ s=String(s||""); return s.length>n?s.slice(0,n-1)+"…":s; }
  function pick(arr,n){
    if(!arr||!arr.length) return [];
    if(arr.length<=n) return arr.slice();
    var out=[],step=arr.length/n;
    for(var i=0;i<n;i++) out.push(arr[Math.floor(i*step)]);
    return out;
  }
  function el(tag,cls,text){
    var e=document.createElement(tag);
    if(cls) e.className=cls;
    if(text!=null) e.textContent=text;
    return e;
  }

  var WORLDS_EN=["The Prophets","The Qur'an","The Seerah","Hadith","Fiqh","The Companions",
    "Good Character","History","Stories & Lessons","The Wise One"];

  /* ---------- محتوى كل شاشة من بيانات القسم الحقيقية ---------- */
  function slidesFor(go){
    var S=[];
    try{
      if(go==="quiz"&&typeof WORLDS!=="undefined"){
        WORLDS.forEach(function(w,i){
          S.push({t:L("العالم "+num(i+1)+": "+w.short,"World "+(i+1)+": "+(WORLDS_EN[i]||w.short)),
                  m:L(w.sub+" — ٨ أسئلة موثقة بمصادرها","8 documented questions with sources")});
        });
        return {label:L("عوالم الأسئلة","Question worlds"),
                count:L(num(10)+" عوالم · "+num(80)+" سؤالًا","10 worlds · 80 questions"),slides:S};
      }
      if(go==="verses"&&typeof VERSES!=="undefined"){
        pick(VERSES,6).forEach(function(v){
          var i=VERSES.indexOf(v);
          S.push({t:L("آية في "+v.theme,"A verse on "+v.theme),
                  m:L(v.ref,(typeof VERSES_EN!=="undefined"&&VERSES_EN[i])?VERSES_EN[i][0]:v.ref)
                     +" — "+L("مع تفسيرها المختصر","with its brief tafsir")});
        });
        return {label:L("من الآيات","From the verses"),
                count:L(num(VERSES.length)+" آية بتفسيرها",VERSES.length+" verses with tafsir"),slides:S};
      }
      if(go==="stories"&&typeof STORIES!=="undefined"){
        pick(STORIES,6).forEach(function(s){
          var en=(typeof STORY_EN!=="undefined"&&STORY_EN[s.id])?STORY_EN[s.id]:null;
          S.push({t:L("سيدنا "+s.name+" عليه السلام",en?en[0]:s.name),
                  m:L(s.title,en?en[1]:s.title)});
        });
        return {label:L("من القصص","From the stories"),
                count:L(num(STORIES.length)+" نبيًا",STORIES.length+" prophets"),slides:S};
      }
      if(go==="sira"&&typeof SIRA!=="undefined"){
        pick(SIRA,6).forEach(function(c){
          var i=SIRA.indexOf(c);
          S.push({t:L("الفصل "+num(i+1)+": "+c.title,"Chapter "+(i+1)+": "+(c.en||c.title)),
                  m:clip(L(c.summary,c.enSummary||c.summary),110)});
        });
        return {label:L("من الفصول","From the chapters"),
                count:L(num(SIRA.length)+" فصلًا",SIRA.length+" chapters"),slides:S};
      }
      if(go==="tales"&&typeof TALES!=="undefined"){
        pick(TALES,6).forEach(function(t){
          S.push({t:L(t.name,t.en||t.name),m:L(t.title,t.enSummary?clip(t.enSummary,110):t.title)});
        });
        return {label:L("من القصص","From the stories"),
                count:L(num(TALES.length)+" قصة موثقة",TALES.length+" documented stories"),slides:S};
      }
      if(go==="hadith"&&typeof HADITH!=="undefined"){
        pick(HADITH,6).forEach(function(h){
          S.push({t:L("«"+h.title+"»","“"+(h.en||h.title)+"”"),
                  m:L("رواه "+h.narrator+" — "+h.source,
                      (typeof HADITH_CAT_EN!=="undefined"&&HADITH_CAT_EN[h.cat])?HADITH_CAT_EN[h.cat]:h.cat)});
        });
        return {label:L("من الأحاديث","From the hadiths"),
                count:L(num(HADITH.length)+" حديثًا صحيحًا",HADITH.length+" authentic hadiths"),slides:S};
      }
      if(go==="videos"&&typeof VIDEOS!=="undefined"){
        pick(VIDEOS,6).forEach(function(v){
          S.push({t:L(v.name,v.en||v.name),
                  m:L("فيديو بصور حقيقية وصوت الراوي وترجمة مكتوبة","Video with real imagery, narration and subtitles"),
                  img:"assets/posters/"+v.id+".jpg"});
        });
        return {label:L("من الفيديوهات","From the videos"),
                count:L(num(VIDEOS.length)+" فيديو",VIDEOS.length+" videos"),slides:S};
      }
      if(go==="mushaf"){
        S.push({t:L("من الفاتحة إلى الناس","From Al-Fatihah to An-Nas"),
                m:L("المصحف كاملًا بالرسم العثماني مع تفسير الميسر لكل آية",
                    "The complete mushaf in Uthmani script with tafsir for every verse")});
        if(typeof RECITERS!=="undefined"){
          Object.keys(RECITERS).forEach(function(id){
            var r=RECITERS[id];
            S.push({t:L("بصوت "+r.name,"Recited by "+(r.en||r.name)),
                    m:L("تلاوة مرتلة لكل سورة وآية","Murattal recitation for every surah and verse")});
          });
        }
        return {label:L("المصحف والقرّاء","Mushaf & reciters"),
                count:L(num(114)+" سورة · "+num(5)+" قرّاء","114 surahs · 5 reciters"),slides:S};
      }
      if(go==="adhkar"&&typeof ADHKAR_CATS!=="undefined"){
        var total=0;
        ADHKAR_CATS.forEach(function(c){
          var n=(typeof ADHKAR!=="undefined"&&ADHKAR[c.id])?ADHKAR[c.id].length:0;
          total+=n;
          S.push({t:L(c.name,c.en||c.name),
                  m:L(num(n)+" ذكرًا موثقًا — ",n+" documented adhkar — ")+clip(c.desc,80)});
        });
        return {label:L("أقسام الأذكار","Adhkar sections"),
                count:L(num(total)+" ذكرًا موثقًا",total+" documented adhkar"),slides:S};
      }
      if(go==="tasbih"&&typeof TASBIH!=="undefined"){
        pick(TASBIH,6).forEach(function(t){
          S.push({t:t.text,
                  m:L(num(t.target)+" مرة — "+clip(t.virtue,90),t.target+" times — "+clip(t.virtue,90))});
        });
        return {label:L("من العبارات","From the phrases"),
                count:L(num(TASBIH.length)+" عبارات موثقة",TASBIH.length+" documented phrases"),slides:S};
      }
      if(go==="docs"&&typeof DOCS!=="undefined"){
        DOCS.forEach(function(d){
          S.push({t:L(d.name.replace(/^وثائقي:\s*/,""),(d.en||d.name).replace(/^Documentary:\s*/,"")),
                  m:L(d.title,d.enSummary?clip(d.enSummary,110):d.title),
                  img:"assets/posters/"+d.id+".jpg"});
        });
        return {label:L("الوثائقيات","Documentaries"),
                count:L(num(DOCS.length)+" وثائقيات",DOCS.length+" documentaries"),slides:S};
      }
      if(go==="contest"){
        S.push({t:L(num(10)+" أسئلة موثقة","10 documented questions"),
                m:L("من بنك أسئلة التطبيق، أسئلة جديدة كل أسبوع","From the app's question bank, fresh every week")});
        S.push({t:L(num(20)+" ثانية لكل سؤال","20 seconds per question"),
                m:L("كلما أسرعت في الإجابة الصحيحة زادت نقاطك","Faster correct answers earn more points")});
        var board=[];
        try{ board=JSON.parse(localStorage.getItem("hikaya-contest-board")||"[]"); }catch(e){}
        if(Array.isArray(board)&&board.length){
          board=board.filter(function(r){return r&&r.name&&isFinite(r.score);})
                     .sort(function(a,b){return b.score-a.score;});
        }
        if(board.length){
          S.push({t:L("المتصدر: "+board[0].name,"Leader: "+board[0].name),
                  m:L(num(board[0].score)+" نقطة في لوحة متصدري هذا الجهاز",
                      board[0].score+" points on this device's leaderboard")});
        }else{
          S.push({t:L("لوحة المتصدرين فاضية","The leaderboard is empty"),
                  m:L("كن أول المتصدرين في مسابقة هذا الأسبوع","Be the first leader in this week's contest")});
        }
        return {label:L("هذا الأسبوع","This week"),
                count:L("مسابقة أسبوعية","Weekly contest"),slides:S};
      }
      if(go==="voices"&&typeof NARRATORS!=="undefined"){
        pick(NARRATORS,6).forEach(function(n){
          S.push({t:L(n.name,n.en||n.name),
                  m:L(clip(n.desc,110),"Tap to hear a sample of this voice")});
        });
        return {label:L("من الأصوات","From the voices"),
                count:L(num(NARRATORS.length)+" أصوات",NARRATORS.length+" voices"),slides:S};
      }
    }catch(e){}
    return null;
  }

  /* ---------- بناء شاشة عرض عادية داخل البطاقة ---------- */
  var screens=[]; /* {card,slides,dots,bar,idx,timer,visible,offset} */

  function buildScreen(card,data,offset){
    var screen=el("span","hc-screen");
    screen.setAttribute("aria-hidden","true");
    var head=el("span","hcs-head");
    head.appendChild(el("span","hcs-label",data.label));
    head.appendChild(el("span","hcs-count",data.count));
    screen.appendChild(head);

    var stage=el("span","hcs-stage");
    var slideEls=data.slides.map(function(s,i){
      var sl=el("span","hcs-slide"+(i===0?" on":""));
      if(s.img){
        var img=document.createElement("img");
        img.src=s.img; img.alt=""; img.loading="lazy"; img.decoding="async";
        sl.appendChild(img);
      }
      var txt=el("span","hcs-txt");
      txt.appendChild(el("span","hcs-t",s.t));
      txt.appendChild(el("span","hcs-m",s.m));
      sl.appendChild(txt);
      stage.appendChild(sl);
      return sl;
    });
    screen.appendChild(stage);

    var foot=el("span","hcs-foot");
    var dots=el("span","hcs-dots");
    var dotEls=data.slides.map(function(_,i){
      var d=el("i",i===0?"on":""); dots.appendChild(d); return d;
    });
    var barWrap=el("span","hcs-bar");
    var bar=el("i"); barWrap.appendChild(bar);
    foot.appendChild(dots); foot.appendChild(barWrap);
    screen.appendChild(foot);

    var goEl=card.querySelector(".hc-go");
    if(goEl) card.insertBefore(screen,goEl); else card.appendChild(screen);

    var sc={card:card,slides:slideEls,dots:dotEls,bar:bar,idx:0,timer:null,
            visible:false,offset:offset,paused:false};
    screens.push(sc);
    card.addEventListener("pointerenter",function(){sc.paused=true;});
    card.addEventListener("pointerleave",function(){sc.paused=false;});
    card.addEventListener("focusin",function(){sc.paused=true;});
    card.addEventListener("focusout",function(){sc.paused=false;});
    return sc;
  }

  function showSlide(sc,n){
    sc.idx=(n+sc.slides.length)%sc.slides.length;
    sc.slides.forEach(function(s,i){ s.classList.toggle("on",i===sc.idx); });
    sc.dots.forEach(function(d,i){ d.classList.toggle("on",i===sc.idx); });
    if(sc.bar&&!reduced){
      sc.bar.style.transition="none"; sc.bar.style.width="0";
      void sc.bar.offsetWidth;
      sc.bar.style.transition="width "+DURATION+"ms linear";
      sc.bar.style.width="100%";
    }
  }
  function startScreen(sc){
    if(reduced||sc.timer||sc.slides.length<2) return;
    showSlide(sc,sc.idx);
    sc.timer=setInterval(function(){
      if(sc.visible&&!sc.paused&&!document.hidden) showSlide(sc,sc.idx+1);
    },DURATION);
  }
  function stopScreen(sc){
    if(sc.timer){ clearInterval(sc.timer); sc.timer=null; }
    if(sc.bar){ sc.bar.style.transition="none"; sc.bar.style.width="0"; }
  }

  /* ---------- شاشة مواقيت الأذان الفخمة داخل بطاقتها ---------- */
  var prayerScreen=null; /* {countEl,nextEl,countChip,gridEl,minute} */

  function countdownText(){
    try{
      var nxt=nextPrayer(),diff=Math.max(0,nxt.time-new Date());
      var h=Math.floor(diff/3600000),m=Math.floor(diff%3600000/60000),s=Math.floor(diff%60000/1000);
      var pad=function(x){return (x<10?"0":"")+x;};
      return (typeof LANG!=="undefined"&&LANG==="en")
        ? h+":"+pad(m)+":"+pad(s)
        : ar(h)+":"+ar(pad(m))+":"+ar(pad(s));
    }catch(e){ return ""; }
  }

  function fillPrayerScreen(){
    if(!prayerScreen) return;
    try{
      var times=todayTimes(0),nxt=nextPrayer(),now=new Date();
      prayerScreen.labelEl.textContent=
        L("مواقيت اليوم — "+prayerCfg.cityName,"Today — "+prayerCfg.cityEn);
      prayerScreen.chipEl.textContent=prayerCfg.adhan
        ?L("الأذان شغال","Adhan on"):L("الأذان متوقف","Adhan off");
      prayerScreen.chipEl.classList.toggle("off",!prayerCfg.adhan);
      prayerScreen.nextEl.textContent=
        L("الصلاة الجاية: "+nxt.prayer.name+" — "+fmtTime(nxt.time),
          "Next: "+nxt.prayer.en+" — "+fmtTime(nxt.time));
      prayerScreen.countEl.textContent=L("متبقي على الأذان ","Time left ")+countdownText();
      var grid=prayerScreen.gridEl; grid.innerHTML="";
      PRAYER_NAMES.forEach(function(p){
        var chip=el("span","hcs-pray"+(nxt.prayer.id===p.id&&times[p.id]>now?" next":""));
        chip.appendChild(el("span","hcs-pray-name",L(p.name,p.en)));
        chip.appendChild(el("span","hcs-pray-time",fmtTime(times[p.id])));
        grid.appendChild(chip);
      });
      prayerScreen.minute=now.getHours()*60+now.getMinutes();
    }catch(e){}
  }

  function buildPrayerScreen(card){
    var screen=el("span","hc-screen prayer-screen");
    screen.setAttribute("aria-hidden","true");
    var head=el("span","hcs-head");
    var label=el("span","hcs-label");
    var chip=el("span","hcs-count");
    head.appendChild(label); head.appendChild(chip);
    screen.appendChild(head);
    var next=el("span","hcs-next");
    var count=el("span","hcs-countdown");
    var grid=el("span","hcs-pray-grid");
    screen.appendChild(next); screen.appendChild(count); screen.appendChild(grid);
    var goEl=card.querySelector(".hc-go");
    if(goEl) card.insertBefore(screen,goEl); else card.appendChild(screen);
    prayerScreen={labelEl:label,chipEl:chip,nextEl:next,countEl:count,gridEl:grid,minute:-1};
    fillPrayerScreen();
  }

  /* عد تنازلي حي + تحديث المواقيت كل دقيقة */
  setInterval(function(){
    if(!prayerScreen) return;
    var now=new Date(),minute=now.getHours()*60+now.getMinutes();
    if(minute!==prayerScreen.minute){ fillPrayerScreen(); return; }
    try{
      prayerScreen.countEl.textContent=L("متبقي على الأذان ","Time left ")+countdownText();
    }catch(e){}
  },1000);

  /* ---------- بناء كل الشاشات ---------- */
  var observer=null;
  function buildAll(){
    screens.forEach(stopScreen);
    screens=[];
    prayerScreen=null;
    var olds=document.querySelectorAll("#screen-home .hc-screen");
    for(var i=0;i<olds.length;i++) olds[i].remove();
    var cards=document.querySelectorAll("#screen-home .home-card[data-go]");
    cards.forEach(function(card,idx){
      var go=card.getAttribute("data-go");
      if(go==="prayer"){ buildPrayerScreen(card); return; }
      var data=slidesFor(go);
      if(data&&data.slides.length) buildScreen(card,data,idx*420);
    });
    if(observer) observer.disconnect();
    if("IntersectionObserver" in window){
      observer=new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          screens.forEach(function(sc){
            if(sc.card===en.target){
              sc.visible=en.isIntersecting;
              if(en.isIntersecting){
                if(sc.offset&&!sc.started){
                  sc.started=true;
                  setTimeout(function(){ if(sc.visible) startScreen(sc); },sc.offset);
                }else startScreen(sc);
              }else stopScreen(sc);
            }
          });
        });
      },{threshold:.25});
      screens.forEach(function(sc){ observer.observe(sc.card); });
    }else{
      screens.forEach(function(sc){ sc.visible=true; startScreen(sc); });
    }
  }

  /* إعادة البناء عند تبديل اللغة */
  var lastLang=document.documentElement.lang;
  if("MutationObserver" in window){
    new MutationObserver(function(){
      if(document.documentElement.lang!==lastLang){
        lastLang=document.documentElement.lang;
        buildAll();
        labelTestButton();
      }
    }).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  }

  /* ---------- الأذان يشتغل فعلًا عند دخول الوقت ---------- */
  var adhanUnlocked=false,adhanTimer=null,adhanPriming=false;

  function primeAdhanAudio(){
    /* فك حظر تشغيل الصوت: تشغيل صامت لحظي من ضغطة المستخدم،
       عشان المتصفح يسمح بالأذان لما يدخل الوقت من غير ضغطة.
       إيقاف قسري بعد أقل من ثانية حتى لو الشبكة بطيئة،
       عشان ما يفضلش الأذان «شغال» صامت ويلخبط زر الاختبار */
    try{
      if(adhanUnlocked||adhanPriming||typeof adhanAudio==="undefined") return;
      if(!adhanAudio.paused) { adhanUnlocked=true; return; }
      var v=ADHAN_STREAMS[prayerCfg.adhanVoice]||ADHAN_STREAMS.a9;
      adhanPriming=true;
      adhanAudio.src=v.url;
      adhanAudio.muted=true;
      var finish=function(){
        if(!adhanPriming) return;
        adhanPriming=false;
        adhanAudio.pause();
        try{ adhanAudio.currentTime=0; }catch(e){}
        adhanAudio.muted=false;
        adhanUnlocked=true;
        labelTestButton();
      };
      var p=adhanAudio.play();
      if(p&&p.then) p.then(finish).catch(function(){
        adhanPriming=false; adhanAudio.muted=false; labelTestButton();
      });
      setTimeout(finish,800);
    }catch(e){ adhanPriming=false; }
  }

  function fireAdhan(prayer){
    var now=new Date();
    var key=now.getFullYear()+"-"+now.getMonth()+"-"+now.getDate()+"-"+prayer.id;
    if(typeof lastAdhanKey!=="undefined"){
      if(lastAdhanKey===key) return;
      lastAdhanKey=key;
    }
    if(typeof playAdhan==="function") playAdhan(L(prayer.name,prayer.en));
    try{
      if("Notification" in window&&Notification.permission==="granted"){
        new Notification(L("حان الآن وقت صلاة "+prayer.name,"It is time for "+prayer.en),
          {body:L("تقبل الله منا ومنكم — سبيل النور","May Allah accept it — Sabil An-Noor")});
      }
    }catch(e){}
  }

  function armAdhanTimer(){
    if(adhanTimer){ clearTimeout(adhanTimer); adhanTimer=null; }
    try{
      if(typeof prayerCfg==="undefined"||!prayerCfg.adhan) return;
      var nxt=nextPrayer(),ms=nxt.time-new Date();
      if(ms<0) ms=0;
      /* مؤقت دقيق لوقت الصلاة الجاية، وبحد أقصى إعادة فحص كل نص ساعة */
      adhanTimer=setTimeout(function(){
        if(prayerCfg.adhan&&new Date()>=nxt.time-1500) fireAdhan(nxt.prayer);
        armAdhanTimer();
        fillPrayerScreen();
      },Math.min(ms,30*60*1000));
    }catch(e){}
  }

  function labelTestButton(){
    var btn=document.getElementById("btn-adhan-now");
    if(!btn) return;
    var playing=(typeof adhanAudio!=="undefined"&&!adhanAudio.paused&&!adhanPriming);
    btn.textContent=playing
      ?L("إيقاف الأذان","Stop the adhan")
      :L("اختبار تشغيل الأذان الآن","Test the adhan now");
    btn.classList.toggle("adhan-playing",!!playing);
  }

  function wireAdhan(){
    var toggle=document.getElementById("btn-adhan-toggle");
    if(toggle) toggle.addEventListener("click",function(){
      /* معالج app55 بيقلب الحالة الأول، وإحنا بنكمل بعده */
      setTimeout(function(){
        if(prayerCfg.adhan){
          primeAdhanAudio();
          try{
            if("Notification" in window&&Notification.permission==="default")
              Notification.requestPermission();
          }catch(e){}
        }
        armAdhanTimer();
        fillPrayerScreen();
      },0);
    });
    ["prayer-city","prayer-method","prayer-asr","adhan-voice"].forEach(function(id){
      var s=document.getElementById(id);
      if(s) s.addEventListener("change",function(){
        setTimeout(function(){ armAdhanTimer(); fillPrayerScreen(); },0);
      });
    });
    if(typeof adhanAudio!=="undefined"){
      ["play","pause","ended"].forEach(function(ev){
        adhanAudio.addEventListener(ev,labelTestButton);
      });
    }
    labelTestButton();
    /* أول لمسة في التطبيق تفك حظر الصوت لو الأذان مفعّل */
    document.addEventListener("pointerdown",function once(){
      if(typeof prayerCfg!=="undefined"&&prayerCfg.adhan) primeAdhanAudio();
      document.removeEventListener("pointerdown",once);
    });
    document.addEventListener("visibilitychange",function(){
      if(!document.hidden){ armAdhanTimer(); fillPrayerScreen(); }
    });
    setInterval(armAdhanTimer,5*60*1000);
    armAdhanTimer();
  }

  buildAll();
  wireAdhan();
})();
