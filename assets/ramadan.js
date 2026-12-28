/* شاشة عرض الصفحة الرئيسية: بتلف على كل أقسام التطبيق */
(function(){
  var track=document.getElementById("showcase-track");
  var dotsBox=document.getElementById("showcase-dots");
  var bar=document.getElementById("showcase-bar");
  var box=document.getElementById("home-showcase");
  if(!track||!box) return;
  var cards=document.querySelectorAll("#screen-home .home-card");
  if(!cards.length) return;
  var slides=[],dots=[],idx=0,timer=null,raf=null,startAt=0;
  var DURATION=3600;
  var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  for(var i=0;i<cards.length;i++){
    (function(card){
      var t=card.querySelector(".hc-t"),d=card.querySelector(".hc-d"),
          go=card.querySelector(".hc-go"),ic=card.querySelector(".hc-icon");
      var slide=document.createElement("button");
      slide.type="button";
      slide.className="showcase-slide";
      slide.style.background=getComputedStyle(card).backgroundImage;
      slide.setAttribute("aria-label",(t?t.textContent:"")+" — "+(go?go.textContent:""));
      var icon=document.createElement("span");icon.className="sc-icon";
      if(ic) icon.innerHTML=ic.innerHTML;
      var body=document.createElement("span");body.className="sc-body";
      var title=document.createElement("span");title.className="sc-t";
      title.textContent=t?t.textContent:"";
      var desc=document.createElement("span");desc.className="sc-d";
      desc.textContent=d?d.textContent:"";
      var goEl=document.createElement("span");goEl.className="sc-go";
      goEl.textContent=go?go.textContent:"";
      body.appendChild(title);body.appendChild(desc);body.appendChild(goEl);
      slide.appendChild(icon);slide.appendChild(body);
      slide.addEventListener("click",function(){card.click();});
      track.appendChild(slide);slides.push(slide);
      var dot=document.createElement("i");dotsBox.appendChild(dot);dots.push(dot);
    })(cards[i]);
  }

  function show(n){
    idx=(n+slides.length)%slides.length;
    for(var j=0;j<slides.length;j++){
      slides[j].classList.toggle("on",j===idx);
      slides[j].tabIndex=j===idx?0:-1;
      slides[j].setAttribute("aria-hidden",j===idx?"false":"true");
      dots[j].classList.toggle("on",j===idx);
    }
  }
  function stopBar(){if(raf)cancelAnimationFrame(raf);raf=null;}
  function runBar(){
    stopBar();startAt=performance.now();
    if(reduced){bar.style.width="0";return;}
    var step=function(now){
      var p=Math.min(1,(now-startAt)/DURATION);
      bar.style.width=(p*100)+"%";
      if(p<1) raf=requestAnimationFrame(step);
    };
    raf=requestAnimationFrame(step);
  }
  function play(){
    pause();
    if(reduced) return;
    runBar();
    timer=setInterval(function(){show(idx+1);runBar();},DURATION);
  }
  function pause(){if(timer)clearInterval(timer);timer=null;stopBar();}
  function jump(n){show(n);play();}

  document.getElementById("showcase-next").addEventListener("click",function(){jump(idx+1);});
  document.getElementById("showcase-prev").addEventListener("click",function(){jump(idx-1);});
  box.addEventListener("pointerenter",pause);
  box.addEventListener("pointerleave",play);
  box.addEventListener("focusin",pause);
  box.addEventListener("focusout",play);
  var touchX=null;
  box.addEventListener("touchstart",function(e){touchX=e.touches[0].clientX;pause();},{passive:true});
  box.addEventListener("touchend",function(e){
    if(touchX===null) return;
    var dx=e.changedTouches[0].clientX-touchX;touchX=null;
    if(Math.abs(dx)>42) show(idx+(dx<0?1:-1));
    play();
  },{passive:true});
  document.addEventListener("visibilitychange",function(){
    if(document.hidden) pause(); else play();
  });

  show(0);play();
})();
