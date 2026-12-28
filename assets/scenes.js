"use strict";
/* مشهد مرسوم خاص بكل مستوى، وألوانه وعنوانه الفرعي */
var WORLDS=[
 {accent:"#9a5a1e",short:"الأنبياء",sub:"سفينة النجاة ورمال الصحراء"},
 {accent:"#0e6b4f",short:"القرآن",sub:"مصحف يضيء رحاب المسجد"},
 {accent:"#14665a",short:"السيرة",sub:"من مكة المكرمة إلى المدينة المنورة"},
 {accent:"#8a5a2b",short:"الأحاديث",sub:"مخطوطات تحفظ كلام النبي ﷺ"},
 {accent:"#0e7c86",short:"الفقه",sub:"ماء الوضوء وسجادة الصلاة"},
 {accent:"#7c2d3e",short:"الصحابة",sub:"رايات ترفرف فوق الخيام"},
 {accent:"#2e7d32",short:"الأخلاق",sub:"حديقة يزهر فيها حسن الخلق"},
 {accent:"#4a5a74",short:"التاريخ",sub:"قلاع تحكي صفحات المجد"},
 {accent:"#14507e",short:"قصص وعبر",sub:"بحر واسع وغار فيه عبرة"},
 {accent:"#6b3f22",short:"الحكيم",sub:"مكتبة الحكمة والتحدي الأخير"}
];
function svgWrap(inner){
  return '<svg viewBox="0 0 400 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'+inner+'</svg>';
}
function grad(u,id,c1,c2){
  return '<linearGradient id="'+u+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient>';
}
function waves(y,color,op){
  var d="M-8 "+y+" q16-9 32 0";
  for(var i=0;i<12;i++) d+=" t32 0";
  return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-opacity="'+op+'" stroke-width="3" stroke-linecap="round"/>';
}
function palm(x,y,s,trunk,leaf){
  var fronds=[[x-34*s,y-16*s,x-52*s,y-4*s],[x-24*s,y-26*s,x-40*s,y-30*s],[x+2*s,y-32*s,x-8*s,y-44*s],
              [x+26*s,y-26*s,x+42*s,y-30*s],[x+36*s,y-14*s,x+54*s,y-2*s]];
  var out='<path d="M'+x+' '+(y+62*s)+' Q'+(x+7*s)+' '+(y+30*s)+' '+x+' '+y+'" stroke="'+trunk+'" stroke-width="'+(7*s)+'" fill="none" stroke-linecap="round"/>';
  fronds.forEach(function(f){
    out+='<path d="M'+x+' '+y+' Q'+f[0]+' '+f[1]+' '+f[2]+' '+f[3]+'" stroke="'+leaf+'" stroke-width="'+(5*s)+'" fill="none" stroke-linecap="round"/>';
  });
  out+='<circle cx="'+(x-6*s)+'" cy="'+(y+7*s)+'" r="'+(5*s)+'" fill="#8a5a2b"/><circle cx="'+(x+7*s)+'" cy="'+(y+8*s)+'" r="'+(5*s)+'" fill="#a06a33"/>';
  return out;
}
function booksRow(x0,x1,yBase,seed){
  var colors=["#7c2d3e","#14507e","#1e6b4f","#b8862b","#5b3a8a","#a63d2f","#0e7c86","#8a5a2b"];
  var out="",x=x0,i=seed;
  while(x<x1-12){
    var w=11+((i*7)%6), h=32+((i*11)%13);
    out+='<rect x="'+x+'" y="'+(yBase-h)+'" width="'+w+'" height="'+h+'" rx="2" fill="'+colors[i%colors.length]+'"/>'
       + '<rect x="'+(x+2)+'" y="'+(yBase-h+5)+'" width="'+(w-4)+'" height="2.4" fill="#f3e3bd" opacity=".75"/>';
    x+=w+2.5; i++;
  }
  return out;
}

var SCENES=[
/* ١ قصص الأنبياء: سفينة نوح بين البحر ورمال الصحراء */
function(u){return svgWrap(
 '<defs>'+grad(u,"s","#f9e3b8","#f0b269")+grad(u,"w","#1d8a80","#0f5f63")+'</defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/>'
+'<path d="M0 96 Q90 56 190 84 T400 76 V170 H0Z" fill="#e6b877"/>'
+'<path d="M0 118 Q110 84 230 104 T400 100 V170 H0Z" fill="#d99a52"/>'
+'<path d="M46 36 q7-7 14 0 q7-7 14 0M292 26 q6-6 12 0 q6-6 12 0" fill="none" stroke="#8a5a2b" stroke-width="2.5" stroke-linecap="round"/>'
+palm(340,58,.95,"#7a4a21","#2e7d32")
+'<ellipse cx="42" cy="118" rx="30" ry="12" fill="#b98a5a"/><ellipse cx="66" cy="124" rx="20" ry="9" fill="#a87a4e"/>'
+'<rect y="122" width="400" height="48" fill="url(#'+u+'w)"/>'+waves(158,"#ffffff",.35)
+'<path d="M200 24 V84" stroke="#5f3510" stroke-width="5" stroke-linecap="round"/>'
+'<path d="M204 30 L204 78 L248 78Z" fill="#fff3d6" stroke="#d9b878" stroke-width="2"/>'
+'<path d="M196 38 L196 78 L162 78Z" fill="#f7e3ba" stroke="#d9b878" stroke-width="2"/>'
+'<path d="M200 24 l22 6-22 8Z" fill="#177e76"/>'
+'<rect x="162" y="80" width="76" height="38" rx="4" fill="#96602c"/>'
+'<path d="M152 82 L200 60 L248 82Z" fill="#6b3f1c"/>'
+'<rect x="192" y="94" width="16" height="24" rx="3" fill="#4e2f16"/>'
+'<circle cx="176" cy="96" r="6" fill="#ffe9b8" stroke="#6b3f1c" stroke-width="2"/>'
+'<circle cx="224" cy="96" r="6" fill="#ffe9b8" stroke="#6b3f1c" stroke-width="2"/>'
+'<path d="M104 116 H296 L264 150 H136Z" fill="#7a4a21"/>'
+'<rect x="98" y="109" width="204" height="11" rx="5.5" fill="#5f3510"/>'
+'<path d="M122 129 H278M134 141 H266" stroke="#5f3510" stroke-opacity=".65" stroke-width="3" stroke-linecap="round"/>'
+'<ellipse cx="128" cy="152" rx="26" ry="5" fill="#ffffff" opacity=".65"/><ellipse cx="272" cy="152" rx="26" ry="5" fill="#ffffff" opacity=".65"/>'
+waves(136,"#ffffff",.5)
);},
/* ٢ القرآن الكريم: مصحف مفتوح على كرسي في رحاب مسجد */
function(u){return svgWrap(
 '<defs>'+grad(u,"s","#0e6349","#062e22")+'</defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/>'
+'<path d="M108 170 V80 C108 46 158 34 200 8 C242 34 292 46 292 80 V170Z" fill="#0e6b4f" stroke="#d9a441" stroke-width="3"/>'
+'<path d="M124 170 V84 C124 56 164 44 200 22 C236 44 276 56 276 84 V170" fill="none" stroke="#d9a441" stroke-opacity=".45" stroke-width="2"/>'
+'<g fill="#062e22"><rect x="28" y="58" width="20" height="112"/><rect x="352" y="58" width="20" height="112"/></g>'
+'<rect x="21" y="84" width="34" height="8" rx="3" fill="#0e6b4f"/><rect x="345" y="84" width="34" height="8" rx="3" fill="#0e6b4f"/>'
+'<path d="M24 58 L38 30 L52 58Z" fill="#12805e"/><path d="M348 58 L362 30 L376 58Z" fill="#12805e"/>'
+'<circle cx="38" cy="25" r="4" fill="#d9a441"/><circle cx="362" cy="25" r="4" fill="#d9a441"/>'
+'<rect x="34" y="104" width="8" height="16" rx="4" fill="#ffd873"/><rect x="358" y="104" width="8" height="16" rx="4" fill="#ffd873"/>'
+'<g stroke="#d9a441" stroke-width="2"><path d="M88 0 V34M312 0 V34"/></g>'
+'<circle cx="88" cy="52" r="19" fill="#ffd873" opacity=".28"/><circle cx="312" cy="52" r="19" fill="#ffd873" opacity=".28"/>'
+'<path d="M88 34 l11 12-4 20H81l-4-20Z" fill="#f2c14e" stroke="#b8862b" stroke-width="2"/>'
+'<path d="M312 34 l11 12-4 20h-14l-4-20Z" fill="#f2c14e" stroke="#b8862b" stroke-width="2"/>'
+'<rect y="150" width="400" height="20" fill="#052a1f"/>'
+'<path d="M150 134 L192 164M250 134 L208 164" stroke="#7a4a21" stroke-width="9" stroke-linecap="round"/>'
+'<path d="M200 94 C170 80 130 78 102 88 L102 134 C130 124 170 126 200 140Z" fill="#fff6dd" stroke="#c9a227" stroke-width="2.5"/>'
+'<path d="M200 94 C230 80 270 78 298 88 L298 134 C270 124 230 126 200 140Z" fill="#fffaf0" stroke="#c9a227" stroke-width="2.5"/>'
+'<g fill="none" stroke="#8a7a55" stroke-width="2.4" stroke-linecap="round">'
+'<path d="M116 100 q34-8 70 0M116 111 q34-8 70 0M116 122 q34-8 70 0"/>'
+'<path d="M214 100 q36-8 70 0M214 111 q36-8 70 0M214 122 q36-8 70 0"/></g>'
+'<path d="M200 94 V140" stroke="#c9a227" stroke-width="2.5"/>'
+'<path d="M200 38 L205 51 L218 46 L213 59 L226 64 L213 69 L218 82 L205 77 L200 90 L195 77 L182 82 L187 69 L174 64 L187 59 L182 46 L195 51Z" fill="#d9a441"/>'
+'<circle cx="200" cy="64" r="6" fill="#0e6b4f"/>'
);},
/* ٣ السيرة النبوية: الكعبة في مكة والقبة الخضراء في المدينة */
function(u){return svgWrap(
 '<defs>'+grad(u,"s","#f6d9b8","#cfe4ee")+grad(u,"g","#eed9a8","#dfc084")+'</defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/>'
+'<path d="M0 96 L70 50 L132 86 L198 44 L268 84 L340 52 L400 90 V170 H0Z" fill="#9a7b63" opacity=".5"/>'
+'<rect y="130" width="400" height="40" fill="url(#'+u+'g)"/>'
+'<path d="M84 170 C150 140 226 146 300 170Z" fill="#f7e8c4"/>'
+'<ellipse cx="150" cy="158" rx="10" ry="3.5" fill="#d9c49a"/><ellipse cx="196" cy="152" rx="9" ry="3" fill="#d9c49a"/><ellipse cx="240" cy="158" rx="10" ry="3.5" fill="#d9c49a"/>'
+'<ellipse cx="100" cy="146" rx="58" ry="8" fill="#8a6a3a" opacity=".45"/>'
+'<polygon points="126,62 150,47 150,127 126,142" fill="#2c2c33"/>'
+'<polygon points="52,62 76,47 150,47 126,62" fill="#3d3d47"/>'
+'<rect x="52" y="62" width="74" height="80" fill="#1d1d22"/>'
+'<rect x="52" y="79" width="74" height="14" fill="#c9a227"/>'
+'<polygon points="126,79 150,64 150,78 126,93" fill="#a8861f"/>'
+'<g fill="#1d1d22" opacity=".55"><rect x="60" y="83" width="8" height="6"/><rect x="76" y="83" width="8" height="6"/><rect x="92" y="83" width="8" height="6"/><rect x="108" y="83" width="8" height="6"/></g>'
+'<rect x="96" y="104" width="18" height="38" fill="#c9a227" stroke="#8a6a14" stroke-width="2"/>'
+palm(196,82,.9,"#7a4a21","#2e7d32")
+'<rect x="350" y="56" width="16" height="90" fill="#f3e6c8"/>'
+'<rect x="343" y="78" width="30" height="8" rx="3" fill="#d9c49a"/>'
+'<path d="M346 56 L358 33 L370 56Z" fill="#1e7a4f"/><circle cx="358" cy="29" r="3.6" fill="#c9a227"/>'
+'<rect x="236" y="98" width="108" height="48" fill="#f3e6c8" stroke="#d9c49a" stroke-width="2"/>'
+'<path d="M252 99 a38 38 0 0 1 76 0Z" fill="#1e7a4f"/>'
+'<path d="M290 62 V99M266 70 C262 80 261 90 262 99M314 70 C318 80 319 90 318 99" stroke="#14603c" stroke-width="2.4" fill="none"/>'
+'<path d="M290 62 V50" stroke="#c9a227" stroke-width="3"/><circle cx="290" cy="46" r="4.4" fill="#c9a227"/>'
+'<g fill="#7a5a33"><path d="M250 132 v-14 a6 6 0 0 1 12 0 v14Z"/><path d="M274 132 v-14 a6 6 0 0 1 12 0 v14Z"/><path d="M298 132 v-14 a6 6 0 0 1 12 0 v14Z"/><path d="M322 132 v-14 a6 6 0 0 1 12 0 v14Z"/></g>'
);},
/* ٤ أحاديث الرسول ﷺ: مخطوطة وريشة ومحبرة وكتب */
function(u){return svgWrap(
 '<defs>'+grad(u,"s","#eed9ae","#ddba7e")+'</defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/>'
+'<rect y="140" width="400" height="30" fill="#7a4a21"/><rect y="140" width="400" height="5" fill="#96602c"/>'
+'<g><rect x="16" y="120" width="60" height="15" rx="3" fill="#7c2d3e"/><rect x="22" y="105" width="52" height="15" rx="3" fill="#14507e"/><rect x="18" y="90" width="57" height="15" rx="3" fill="#1e6b4f"/>'
+'<path d="M22 127h48M28 112h40M24 97h45" stroke="#f3e3bd" stroke-width="2.4" opacity=".8"/></g>'
+'<rect x="96" y="34" width="208" height="106" rx="6" fill="#fff3d6" stroke="#c9a86a" stroke-width="2.5"/>'
+'<rect x="80" y="27" width="21" height="120" rx="10" fill="#e0c08a" stroke="#b8935a" stroke-width="2"/>'
+'<rect x="299" y="27" width="21" height="120" rx="10" fill="#e0c08a" stroke="#b8935a" stroke-width="2"/>'
+'<ellipse cx="90" cy="28" rx="10" ry="5.5" fill="#f0d9a8"/><ellipse cx="310" cy="28" rx="10" ry="5.5" fill="#f0d9a8"/>'
+'<circle cx="200" cy="52" r="12" fill="#d9a441"/><path d="M200 44 l2.4 5.4 5.6.6-4.2 3.8 1.2 5.6-5-2.9-5 2.9 1.2-5.6-4.2-3.8 5.6-.6Z" fill="#fff3d6"/>'
+'<g fill="none" stroke="#6b4a26" stroke-width="2.6" stroke-linecap="round" opacity=".85">'
+'<path d="M122 76 q11-6 22 0 t22 0 t22 0 t22 0 t22 0 t22 0"/>'
+'<path d="M122 92 q11-6 22 0 t22 0 t22 0 t22 0 t22 0"/>'
+'<path d="M170 108 q11-6 22 0 t22 0 t22 0 t22 0"/></g>'
+'<path d="M232 92 q11-6 22 0" fill="none" stroke="#a63d2f" stroke-width="2.8" stroke-linecap="round"/>'
+'<circle cx="134" cy="122" r="15" fill="#a63d2f"/><circle cx="134" cy="122" r="10" fill="none" stroke="#f3e3bd" stroke-width="2"/>'
+'<path d="M126 134 l-6 18 12-6 8 8 2-18Z" fill="#7c2d3e"/>'
+'<path d="M340 126 C332 94 346 62 376 42 C379 76 366 110 345 128Z" fill="#fffaf0" stroke="#d9c49a" stroke-width="2"/>'
+'<path d="M343 126 C352 98 362 70 374 46" fill="none" stroke="#c9b088" stroke-width="2.4"/>'
+'<path d="M350 104 l-12-4M356 86 l-13-3M363 68 l-12-2" stroke="#d9c49a" stroke-width="2"/>'
+'<path d="M326 128 h34 l-5 16 h-24Z" fill="#2c2c33"/><ellipse cx="343" cy="128" rx="17" ry="4.5" fill="#454552"/>'
);},
/* ٥ الفقه والعبادات: نافورة وضوء وإبريق وسجادة صلاة */
function(u){return svgWrap(
 '<defs>'+grad(u,"s","#c4ecee","#82c8ce")+'<pattern id="'+u+'t" width="28" height="28" patternUnits="userSpaceOnUse">'
+'<path d="M14 2 26 14 14 26 2 14Z" fill="none" stroke="#ffffff" stroke-opacity=".4" stroke-width="1.8"/></pattern></defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/><rect width="400" height="170" fill="url(#'+u+'t)"/>'
+'<path d="M94 170 V78 C94 50 130 42 160 18 C190 42 226 50 226 78 V170Z" fill="#eaf7f5" opacity=".94" stroke="#0e7c86" stroke-width="3"/>'
+'<rect y="150" width="400" height="20" fill="#0e7c86" opacity=".28"/>'
+'<path d="M160 56 C128 72 116 94 114 114M160 56 C192 72 204 94 206 114" fill="none" stroke="#2b9fd8" stroke-width="4" stroke-linecap="round"/>'
+'<path d="M160 50 V112" stroke="#2b9fd8" stroke-width="3.4" stroke-linecap="round" opacity=".75"/>'
+'<circle cx="160" cy="44" r="6" fill="#0e7c86"/>'
+'<ellipse cx="160" cy="64" rx="31" ry="9" fill="#cfe3e0" stroke="#7fa8a4" stroke-width="2"/>'
+'<ellipse cx="160" cy="62" rx="24" ry="6" fill="#7fd0e8"/>'
+'<rect x="151" y="70" width="18" height="46" fill="#d9e2e0" stroke="#7fa8a4" stroke-width="2"/>'
+'<path d="M102 118 H218 L203 148 H117Z" fill="#d9e2e0" stroke="#7fa8a4" stroke-width="2"/>'
+'<ellipse cx="160" cy="118" rx="54" ry="8.5" fill="#7fd0e8"/>'
+'<g fill="#2b9fd8"><circle cx="114" cy="120" r="3.4"/><circle cx="206" cy="120" r="3.4"/><circle cx="136" cy="126" r="2.8"/><circle cx="184" cy="126" r="2.8"/></g>'
+'<path d="M56 104 C40 96 30 84 28 68" fill="none" stroke="#c9962e" stroke-width="7" stroke-linecap="round"/>'
+'<path d="M52 148 C34 132 38 106 57 99 L61 87 h14 l4 12 C97 106 101 132 83 148Z" fill="#c9962e" stroke="#9a701e" stroke-width="2"/>'
+'<path d="M82 108 C96 112 100 126 90 138" fill="none" stroke="#9a701e" stroke-width="5" stroke-linecap="round"/>'
+'<path d="M59 87 L68 74 L77 87Z" fill="#9a701e"/><rect x="46" y="146" width="44" height="6" rx="3" fill="#9a701e"/>'
+'<rect x="262" y="32" width="104" height="124" rx="6" fill="#a63d2f" stroke="#7c2a20" stroke-width="2.5"/>'
+'<rect x="274" y="44" width="80" height="100" fill="none" stroke="#f3e3bd" stroke-width="3"/>'
+'<path d="M314 56 C296 72 288 84 288 104 V134 H340 V104 C340 84 332 72 314 56Z" fill="#f3e3bd"/>'
+'<path d="M314 68 C302 80 297 89 297 104 V128 H331 V104 C331 89 326 80 314 68Z" fill="#c0533f"/>'
+'<path d="M314 86 l6 12-6 12-6-12Z" fill="#f2c14e"/>'
+'<g stroke="#f3e3bd" stroke-width="2.6" stroke-linecap="round"><path d="M270 157v9M282 157v9M294 157v9M306 157v9M318 157v9M330 157v9M342 157v9M354 157v9"/></g>'
);},
/* ٦ الصحابة الكرام: رايات ملونة وخيام ودروع */
function(u){
  var poles=[[58,52,"#1e6b4f","#f2c14e"],[124,38,"#22242a","#f3e3bd"],[196,28,"#f5eeda","#1e6b4f"],[268,38,"#7c2d3e","#f2c14e"],[332,52,"#14507e","#f3e3bd"]];
  var banners="";
  poles.forEach(function(p){
    var x=p[0],y=p[1];
    banners+='<path d="M'+x+' '+y+' C'+(x+16)+' '+(y-9)+' '+(x+34)+' '+(y+7)+' '+(x+54)+' '+(y-2)
      +' L'+(x+54)+' '+(y+29)+' C'+(x+34)+' '+(y+38)+' '+(x+16)+' '+(y+22)+' '+x+' '+(y+31)+'Z" fill="'+p[2]+'" stroke="rgba(0,0,0,.18)" stroke-width="1.6"/>'
      +'<circle cx="'+(x+25)+'" cy="'+(y+14)+'" r="8.5" fill="'+p[3]+'"/>'
      +'<path d="M'+x+' '+(y-8)+' V160" stroke="#6b4a26" stroke-width="5" stroke-linecap="round"/>'
      +'<circle cx="'+x+'" cy="'+(y-12)+'" r="5" fill="#d9a441"/>';
  });
  return svgWrap(
 '<defs>'+grad(u,"s","#f6dcb2","#eec27f")+grad(u,"g","#e2b06a","#c98f4e")+'</defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/>'
+'<path d="M0 108 Q110 82 220 100 T400 96 V170 H0Z" fill="#e6b877"/>'
+'<path d="M14 132 L58 92 L102 132Z" fill="#e8dcc0" stroke="#c9b088" stroke-width="2"/><path d="M46 132 L58 110 L70 132Z" fill="#8a6a44"/>'
+'<path d="M298 132 L342 92 L386 132Z" fill="#e8dcc0" stroke="#c9b088" stroke-width="2"/><path d="M330 132 L342 110 L354 132Z" fill="#8a6a44"/>'
+'<path d="M0 140 Q140 122 400 138 V170 H0Z" fill="url(#'+u+'g)"/>'
+banners
+'<g><circle cx="96" cy="148" r="17" fill="#b8a88e" stroke="#7a6a4f" stroke-width="3.4"/><circle cx="96" cy="148" r="10" fill="none" stroke="#7a6a4f" stroke-width="2.4"/><circle cx="96" cy="148" r="4.4" fill="#d9a441"/>'
+'<circle cx="232" cy="150" r="17" fill="#b8a88e" stroke="#7a6a4f" stroke-width="3.4"/><circle cx="232" cy="150" r="10" fill="none" stroke="#7a6a4f" stroke-width="2.4"/><circle cx="232" cy="150" r="4.4" fill="#d9a441"/></g>'
+'<path d="M158 160 L176 104M186 160 L172 106" stroke="#6b4a26" stroke-width="4" stroke-linecap="round"/>'
+'<path d="M176 104 l4-16 6 14Z" fill="#9aa4ae"/><path d="M172 106 l-8-14 14 4Z" fill="#9aa4ae"/>'
  );
},
/* ٧ الأخلاق والتزكية: حديقة وقوس ورد وشجرة مثمرة */
function(u){
  var flowers=[[36,146,"#c94f7c"],[58,152,"#f2c14e"],[82,144,"#8a5aa8"],[106,152,"#e86a92"],
               [296,152,"#f2c14e"],[320,144,"#c94f7c"],[344,152,"#ffffff"],[366,144,"#e86a92"]];
  var fl="";
  flowers.forEach(function(f){
    fl+='<path d="M'+f[0]+' 162 V'+(f[1]+6)+'" stroke="#2e7d32" stroke-width="3" stroke-linecap="round"/>'
      +'<g fill="'+f[2]+'"><circle cx="'+(f[0]-6)+'" cy="'+f[1]+'" r="5"/><circle cx="'+(f[0]+6)+'" cy="'+f[1]+'" r="5"/>'
      +'<circle cx="'+f[0]+'" cy="'+(f[1]-6)+'" r="5"/><circle cx="'+f[0]+'" cy="'+(f[1]+5)+'" r="5"/></g>'
      +'<circle cx="'+f[0]+'" cy="'+f[1]+'" r="3.6" fill="#f7d774"/>';
  });
  var archFlowers=[[152,96,"#c94f7c"],[158,70,"#f2c14e"],[178,52,"#e86a92"],[200,45,"#ffffff"],[224,52,"#c94f7c"],[243,70,"#f2c14e"],[249,96,"#8a5aa8"]];
  var af="";
  archFlowers.forEach(function(f){af+='<circle cx="'+f[0]+'" cy="'+f[1]+'" r="6" fill="'+f[2]+'"/><circle cx="'+f[0]+'" cy="'+f[1]+'" r="2.6" fill="#f7d774"/>';});
  return svgWrap(
 '<defs>'+grad(u,"s","#e6f5da","#a8d99a")+'</defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/>'
+'<ellipse cx="40" cy="150" rx="90" ry="42" fill="#5da85f"/><ellipse cx="368" cy="150" rx="90" ry="42" fill="#5da85f"/>'
+'<ellipse cx="200" cy="176" rx="230" ry="46" fill="#79bd72"/>'
+'<path d="M64 160 C60 128 66 106 58 86" stroke="#7a4a21" stroke-width="10" fill="none" stroke-linecap="round"/>'
+'<circle cx="58" cy="60" r="35" fill="#2e7d32"/><circle cx="30" cy="78" r="24" fill="#3c9142"/><circle cx="88" cy="76" r="26" fill="#357f38"/>'
+'<g fill="#f08c2e"><circle cx="44" cy="52" r="5"/><circle cx="70" cy="44" r="5"/><circle cx="84" cy="70" r="5"/><circle cx="36" cy="80" r="5"/><circle cx="60" cy="72" r="5"/></g>'
+'<path d="M150 160 V94 C150 60 176 44 200 44 C224 44 250 60 250 94 V160" fill="none" stroke="#2e7d32" stroke-width="21" stroke-linecap="round"/>'
+'<path d="M150 160 V94 C150 60 176 44 200 44 C224 44 250 60 250 94 V160" fill="none" stroke="#4da653" stroke-width="8" stroke-linecap="round" opacity=".65"/>'
+af
+'<ellipse cx="200" cy="162" rx="36" ry="8" fill="#f3e8cf" stroke="#d9c49a" stroke-width="2"/>'
+'<ellipse cx="200" cy="147" rx="25" ry="6.5" fill="#f3e8cf" stroke="#d9c49a" stroke-width="2"/>'
+'<ellipse cx="200" cy="135" rx="16" ry="5" fill="#f3e8cf" stroke="#d9c49a" stroke-width="2"/>'
+'<ellipse cx="330" cy="104" rx="29" ry="8.5" fill="#cfd8d2" stroke="#93a89c" stroke-width="2"/>'
+'<ellipse cx="330" cy="102" rx="22" ry="5.5" fill="#7fd0e8"/>'
+'<rect x="324" y="110" width="12" height="34" fill="#cfd8d2" stroke="#93a89c" stroke-width="2"/>'
+'<ellipse cx="330" cy="148" rx="20" ry="5.5" fill="#b9c6be"/>'
+'<ellipse cx="316" cy="94" rx="10" ry="6.5" fill="#2b7f9e"/><circle cx="325" cy="89" r="5" fill="#2b7f9e"/><path d="M307 96 l-11 5 12 3Z" fill="#1d5f78"/>'
+'<g><ellipse cx="118" cy="48" rx="10" ry="6" fill="#e86a92" transform="rotate(-28 118 48)"/><ellipse cx="134" cy="48" rx="10" ry="6" fill="#c94f7c" transform="rotate(28 134 48)"/><path d="M126 42 V56" stroke="#5b3a4a" stroke-width="3" stroke-linecap="round"/></g>'
+'<g><ellipse cx="284" cy="36" rx="9" ry="5.4" fill="#b48ad6" transform="rotate(-28 284 36)"/><ellipse cx="298" cy="36" rx="9" ry="5.4" fill="#8a5aa8" transform="rotate(28 298 36)"/><path d="M291 31 V43" stroke="#4a3460" stroke-width="3" stroke-linecap="round"/></g>'
+fl
  );
},
/* ٨ التاريخ الإسلامي: قلعة بأبراج وجسر وخندق مائي */
function(u){
  var cren="";
  [98,272].forEach(function(x){for(var i=0;i<4;i++) cren+='<rect x="'+(x+i*12)+'" y="38" width="8" height="12" fill="#a08c6e"/>';});
  for(var j=0;j<3;j++) cren+='<rect x="'+(180+j*16)+'" y="24" width="10" height="13" fill="#8f7c60"/>';
  for(var k=0;k<9;k++) cren+='<rect x="'+(124+k*18)+'" y="70" width="11" height="11" fill="#a08c6e"/>';
  return svgWrap(
 '<defs>'+grad(u,"s","#8fa3bf","#d9c9a8")+grad(u,"w","#3d6f96","#264b6b")+'</defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/>'
+'<path d="M0 104 L64 56 L128 96 L210 48 L292 94 L356 60 L400 96 V170 H0Z" fill="#5d6b82" opacity=".65"/>'
+'<g fill="#2f4a3a"><path d="M34 140 l16-44 16 44Z"/><path d="M40 116 l10-28 10 28Z" fill="#3a5c47"/><rect x="47" y="138" width="6" height="12" fill="#5a3a22"/>'
+'<path d="M336 140 l16-44 16 44Z"/><path d="M342 116 l10-28 10 28Z" fill="#3a5c47"/><rect x="349" y="138" width="6" height="12" fill="#5a3a22"/></g>'
+'<rect x="118" y="80" width="164" height="64" fill="#b8a88e"/>'
+'<rect x="96" y="48" width="46" height="96" fill="#c2b196"/><rect x="258" y="48" width="46" height="96" fill="#c2b196"/>'
+'<rect x="176" y="34" width="48" height="110" fill="#b0a084"/>'
+cren
+'<g stroke="#8f7c60" stroke-width="2" opacity=".55"><path d="M118 98h164M118 116h164M96 72h46M96 96h46M96 120h46M258 72h46M258 96h46M258 120h46M176 60h48M176 86h48"/></g>'
+'<path d="M200 34 V14" stroke="#4a3a26" stroke-width="4" stroke-linecap="round"/>'
+'<path d="M200 14 C212 8 222 14 234 10 L234 26 C222 30 212 24 200 29Z" fill="#7c2d3e"/>'
+'<g fill="#f2c14e"><path d="M112 92 v-12 a7 7 0 0 1 14 0 v12Z"/><path d="M274 92 v-12 a7 7 0 0 1 14 0 v12Z"/>'
+'<path d="M193 66 v-13 a7 7 0 0 1 14 0 v13Z"/><path d="M140 108 v-10 a6 6 0 0 1 12 0 v10Z"/><path d="M248 108 v-10 a6 6 0 0 1 12 0 v10Z"/></g>'
+'<path d="M182 144 v-26 a18 18 0 0 1 36 0 v26Z" fill="#2e2418"/>'
+'<path d="M200 100 V144" stroke="#57452c" stroke-width="3"/>'
+'<rect y="144" width="400" height="26" fill="url(#'+u+'w)"/>'+waves(158,"#ffffff",.4)
+'<path d="M180 144 H220 L234 170 H166Z" fill="#8a6a4f"/>'
+'<path d="M176 153 H224M171 162 H229" stroke="#6b4f36" stroke-width="3"/>'
  );
},
/* ٩ قصص وعبر: غار في جرف وقارب على البحر */
function(u){return svgWrap(
 '<defs>'+grad(u,"s","#d8eef6","#93c6dc")+grad(u,"w","#1b6f9e","#0d4468")+'</defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/>'
+'<path d="M0 104 L58 72 L118 98 L118 170 H0Z" fill="#7d9db0" opacity=".55"/>'
+'<path d="M40 34 q7-7 14 0 q7-7 14 0M118 22 q6-6 12 0 q6-6 12 0" fill="none" stroke="#4a6b7d" stroke-width="2.5" stroke-linecap="round"/>'
+'<rect y="106" width="400" height="64" fill="url(#'+u+'w)"/>'
+'<polygon points="238,170 254,66 300,26 400,16 400,170" fill="#8a6a4f"/>'
+'<polygon points="254,66 300,26 330,60 286,104 262,150 238,170" fill="#75563e"/>'
+'<polygon points="330,60 400,16 400,90 362,112" fill="#9c7c5a"/>'
+'<path d="M314 170 V106 C314 80 334 64 352 64 C370 64 390 80 390 106 V170Z" fill="#241a12"/>'
+'<ellipse cx="352" cy="152" rx="27" ry="14" fill="#f2c14e" opacity=".5"/>'
+'<ellipse cx="352" cy="156" rx="16" ry="8" fill="#ffd873" opacity=".65"/>'
+'<polygon points="322,170 352,140 382,170" fill="#f2c14e" opacity=".22"/>'
+'<g fill="#a8895f"><ellipse cx="300" cy="158" rx="17" ry="6"/><ellipse cx="272" cy="146" rx="14" ry="5.4"/><ellipse cx="250" cy="136" rx="12" ry="5"/></g>'
+'<path d="M100 62 V124" stroke="#5f3510" stroke-width="5" stroke-linecap="round"/>'
+'<path d="M104 66 L104 118 L142 118Z" fill="#fff3d6" stroke="#d9b878" stroke-width="2"/>'
+'<path d="M96 74 L96 118 L66 118Z" fill="#f7e3ba" stroke="#d9b878" stroke-width="2"/>'
+'<path d="M100 62 l20 6-20 7Z" fill="#14507e"/>'
+'<path d="M48 122 H154 L134 146 H68Z" fill="#7a4a21"/><rect x="43" y="116" width="116" height="9" rx="4.5" fill="#5f3510"/>'
+'<ellipse cx="66" cy="148" rx="22" ry="4.6" fill="#ffffff" opacity=".7"/><ellipse cx="140" cy="148" rx="22" ry="4.6" fill="#ffffff" opacity=".7"/>'
+'<polygon points="176,150 196,132 216,150" fill="#6b7d88"/><ellipse cx="196" cy="152" rx="26" ry="4.6" fill="#ffffff" opacity=".55"/>'
+waves(126,"#ffffff",.45)+waves(160,"#ffffff",.32)
);},
/* ١٠ تحدي الحكيم: مكتبة بسلم ومصباح وكرة أرضية */
function(u){return svgWrap(
 '<defs>'+grad(u,"s","#5a3a22","#33200f")+'</defs>'
+'<rect width="400" height="170" fill="url(#'+u+'s)"/>'
+'<rect x="12" y="8" width="376" height="148" fill="#4e2f16"/>'
+booksRow(20,384,60,3)+booksRow(20,384,106,17)+booksRow(20,384,150,29)
+'<rect x="12" y="60" width="376" height="7" fill="#6b3f22"/><rect x="12" y="106" width="376" height="7" fill="#6b3f22"/>'
+'<rect x="12" y="150" width="376" height="7" fill="#6b3f22"/>'
+'<rect x="12" y="8" width="8" height="149" fill="#6b3f22"/><rect x="380" y="8" width="8" height="149" fill="#6b3f22"/>'
+'<g transform="rotate(13 332 92)"><rect x="316" y="14" width="7" height="146" fill="#96602c"/><rect x="344" y="14" width="7" height="146" fill="#96602c"/>'
+'<g fill="#b07d3e"><rect x="316" y="34" width="35" height="5.4"/><rect x="316" y="58" width="35" height="5.4"/><rect x="316" y="82" width="35" height="5.4"/><rect x="316" y="106" width="35" height="5.4"/><rect x="316" y="130" width="35" height="5.4"/></g></g>'
+'<circle cx="128" cy="104" r="27" fill="#ffd873" opacity=".3"/>'
+'<rect x="102" y="136" width="196" height="10" rx="3" fill="#7a4a21"/>'
+'<rect x="114" y="146" width="172" height="24" fill="#4e2f16"/>'
+'<path d="M128 158h52M220 158h52" stroke="#6b3f22" stroke-width="3"/><circle cx="154" cy="152" r="3" fill="#d9a441"/><circle cx="246" cy="152" r="3" fill="#d9a441"/>'
+'<path d="M200 122 C182 112 162 111 148 117 L148 136 C162 130 182 131 200 140Z" fill="#fff6dd" stroke="#c9a227" stroke-width="2"/>'
+'<path d="M200 122 C218 112 238 111 252 117 L252 136 C238 130 218 131 200 140Z" fill="#fffaf0" stroke="#c9a227" stroke-width="2"/>'
+'<g fill="none" stroke="#8a7a55" stroke-width="2.2" stroke-linecap="round"><path d="M158 123 q18-5 34 0M158 130 q18-5 34 0M208 123 q18-5 34 0M208 130 q18-5 34 0"/></g>'
+'<ellipse cx="128" cy="137" rx="14" ry="4" fill="#8c6a1f"/><path d="M128 136 V112" stroke="#8c6a1f" stroke-width="4.4" stroke-linecap="round"/>'
+'<path d="M112 112 L120 92 H136 L144 112Z" fill="#f2c14e" stroke="#b8862b" stroke-width="2"/>'
+'<circle cx="268" cy="114" r="20" fill="#2b7f9e"/>'
+'<path d="M256 102 q10-6 16 2 q-4 8-14 7 q-7-4-2-9ZM272 120 q9-2 12 5 q-6 7-13 3 q-3-6 1-8Z" fill="#4da653"/>'
+'<ellipse cx="268" cy="114" rx="9" ry="20" fill="none" stroke="#d9a441" stroke-width="2"/>'
+'<path d="M268 134 v6M254 140 h28" stroke="#8c6a1f" stroke-width="4" stroke-linecap="round"/>'
);}

];
function sceneSVG(i,u){return SCENES[i](u||("s"+i));}
