/*! IEEE Student Branch NUST CEME, site script v2.0.1
 * Loaded on every page by the WPCode snippet "IEEE CEME loader v2" from
 * cdn.jsdelivr.net/gh/Adan-Khalid/ieee-ceme-website@v2.0.0/v2/ieee.js
 * The pages themselves are ordinary Elementor content styled by ieee-* CSS classes.
 * This file adds the motion layer on top: the 3D machine in each hero, the energy line,
 * section reveals, rolling figures, society symbols, the ID-card tilt, and the events feed
 * read live from The Events Calendar. If anything here fails, the page stays fully visible. */
(function(){
  // inside the Elementor editor the page is left as plain content, so editing stays light
  if(window.IEEE_CEME_V2||/[?&]elementor-preview=/.test(location.search)) return; window.IEEE_CEME_V2='2.0.1';
  var d=document, root=d.documentElement;
  var page=d.querySelector('[data-elementor-type="wp-page"]')||d.querySelector('.elementor');
  if(!page||!d.querySelector('.ieee-sec,.ieee-hero')) return;

  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var CDN={three:'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
           anime:'https://cdn.jsdelivr.net/npm/animejs@4.5.0/dist/bundles/anime.umd.min.js'};
  var qs=new URLSearchParams(location.search);
  var apiLink=d.querySelector('link[rel="https://api.w.org/"]');
  var API=apiLink?apiLink.href:location.origin+'/pk-ceme/wp-json/';
  var BASE=API.indexOf('rest_route=')>-1?API.split('?')[0]:API.replace(/wp-json\/?$/,'');
  function apiURL(route,q){ return API.indexOf('rest_route=')>-1 ? API+route+'&'+q : API.replace(/\/?$/,'/')+route+'?'+q; }
  var A=null, t0Script=performance.now();
  var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function $$(sel,el){ return [].slice.call((el||page).querySelectorAll(sel)); }
  function load(src){ return new Promise(function(ok,no){ var s=d.createElement('script'); s.src=src; s.async=true; s.onload=ok; s.onerror=no; d.head.appendChild(s); }); }
  function showAll(){ root.classList.remove('ieee-js'); $$('.ieee-sec,.ieee-hero,.ieee-viz').forEach(function(s){ s.classList.add('ieee-live'); }); }

  /* ---------- 1. prepare the Elementor markup ---------- */
  var ROWS='.ieee-ruled>.elementor-container>.elementor-column>.elementor-widget-wrap,.ieee-badge>.elementor-widget-wrap';
  var ANIM_ROWS=ROWS+',.ieee-row,.ieee-cmp tbody tr,.ieee-faq .elementor-accordion-item';
  function textSpan(h){ // the words after a label's number, wrapped so they can scramble
    var t=h.querySelector('b,span:not(.ln)'); if(t&&t.parentNode===h) return t;
    var nodes=[].filter.call(h.childNodes,function(n){ return n.nodeType===3&&n.nodeValue.trim(); }); if(!nodes.length) return null;
    var s=d.createElement('span'); h.insertBefore(s,nodes[0]); nodes.forEach(function(n){ s.appendChild(n); }); s.textContent=s.textContent.trim(); return s; }
  var SYM={
    ras:'<path d="M8 50h34"/><path d="M14 50v-8h22v8"/><circle cx="25" cy="38" r="4"/><path d="M27 35l20-17"/><circle cx="50" cy="16" r="4"/><path d="M54 16h18"/><path class="hot" d="M72 10v12M72 10h8M72 22h8"/>',
    pes:'<circle cx="16" cy="28" r="11"/><path class="hot" d="M9 28c2.5-6 4.5-6 7 0s4.5 6 7 0"/><path d="M27 28h10"/><path d="M37 14c6 0 6 7 0 7c6 0 6 7 0 7c6 0 6 7 0 7c6 0 6 7 0 7"/><path d="M47 12v32M51 12v32"/><path d="M61 14c-6 0-6 7 0 7c-6 0-6 7 0 7c-6 0-6 7 0 7c-6 0-6 7 0 7"/><path d="M61 28h26"/>',
    cs:'<path d="M6 18h22M6 38h22"/><path d="M28 10h16a18 18 0 0 1 0 36H28z"/><path d="M62 28h10"/><circle class="hot" cx="76" cy="28" r="4"/><path d="M80 28h10"/>',
    wie:'<circle cx="14" cy="28" r="5"/><circle cx="48" cy="12" r="5"/><circle cx="48" cy="44" r="5"/><circle class="hot" cx="82" cy="28" r="5"/><path d="M19 26l24-12M19 30l24 12M53 12l24 14M53 44l24-14M48 17v22"/>'
  };
  function rollHTML(str){ return str.split('').map(function(ch){ return /\d/.test(ch)?'<span class="dg"><span class="col">'+'0123456789'.split('').map(function(x){ return '<span>'+x+'</span>'; }).join('')+'</span></span>':'<span>'+esc(ch)+'</span>'; }).join(''); }
  function makeRoll(h){ var str=h.textContent.trim(); if(!/\d/.test(str)||h.querySelector('.ieee-rollnum')) return;
    h.innerHTML='<span class="ieee-rollnum" data-roll="'+esc(str)+'" aria-label="'+esc(str)+'"><span aria-hidden="true" style="display:contents">'+rollHTML(str)+'</span></span>'; }
  function rollFinal(el){ var dg=el.getAttribute('data-roll').replace(/\D/g,'').split(''); [].forEach.call(el.querySelectorAll('.col'),function(c,i){ c.style.transform='translateY('+(-dg[i]*10)+'%)'; }); }
  function prep(){
    root.classList.add('ieee-js'); if(reduce) root.classList.add('ieee-reduce');
    $$('.ieee-h2 .elementor-heading-title').forEach(function(h){ if(h.querySelector(':scope>.ln')) return; var s=d.createElement('span'); s.className='ln'; while(h.firstChild) s.appendChild(h.firstChild); h.appendChild(s); });
    $$('.ieee-sec').forEach(function(sec){
      $$('.elementor-widget',sec).forEach(function(w){ if(!w.closest(ROWS)) w.setAttribute('data-ieee-e',''); });
      $$(ROWS,sec).forEach(function(r){ r.setAttribute('data-ieee-e',''); });
    });
    $$('.ieee-lbl .elementor-heading-title').forEach(function(h){ var s=textSpan(h); if(s) s.setAttribute('data-ieee-scr',''); });
    $$('.ieee-bf p').forEach(function(p){ var s=p.lastElementChild; if(s&&s!==p.firstElementChild) s.setAttribute('data-ieee-scr',''); });
    $$('[class*="ieee-sym-"]').forEach(function(el){ var k=([].filter.call(el.classList,function(c){ return /^ieee-sym-/.test(c); })[0]||'').slice(9); if(!SYM[k]||el.querySelector('svg.ieee-sym')) return;
      var host=el.querySelector('.elementor-widget-wrap')||el.querySelector('.elementor-widget-container')||el;
      host.insertAdjacentHTML('afterbegin','<svg class="ieee-sym" viewBox="0 0 96 56" aria-hidden="true">'+SYM[k]+'</svg>'); });
    $$('.ieee-roll .elementor-heading-title').forEach(makeRoll);
  }

  /* ---------- 2. section power-up, driven by the energy line ---------- */
  function scramble(el){ var fin=el.textContent, chars='0123456789ABCDEFGHJKLMNPRSTUVWXYZ', n=0, steps=18;
    var t=setInterval(function(){ n++; el.textContent=fin.split('').map(function(c,i){ return c===' '||c==='/'||i<fin.length*n/steps?c:chars[(Math.random()*chars.length)|0]; }).join(''); if(n>=steps){ clearInterval(t); el.textContent=fin; } },42); }
  function rollTo(el,delay){ var cols=el.querySelectorAll('.col'), dg=el.getAttribute('data-roll').replace(/\D/g,'').split(''); if(el._rolled) return; el._rolled=1;
    [].forEach.call(cols,function(c,i){ var to=+dg[i];
      if(A&&!reduce) A.animate(c,{translateY:['0%',(-to*10)+'%'],duration:1400+i*160,delay:(delay||0)+i*90,ease:A.spring?A.spring({bounce:0.22,duration:1400+i*160}):'outExpo'});
      else c.style.transform='translateY('+(-to*10)+'%)'; }); }
  function power(sec){
    if(sec._on) return; sec._on=1; sec.classList.add('ieee-live');
    if(!A||reduce) return;
    try{
      var lns=$$('.ieee-h2 .elementor-heading-title>.ln',sec); if(lns.length) A.animate(lns,{translateY:['108%','0%'],duration:800,ease:'outExpo'});
      var items=$$('[data-ieee-e]',sec).filter(function(e){ return !e.matches(ROWS); });
      if(items.length) A.animate(items,{opacity:[0,1],translateY:[22,0],duration:750,delay:A.stagger(55,{start:90}),ease:'outExpo'});
      $$('.ieee-lbl [data-ieee-scr]',sec).forEach(scramble);
      $$('.ieee-bf [data-ieee-scr]',sec).forEach(function(el,i){ setTimeout(function(){ scramble(el); },220+i*90); });
      var paths=$$('.ieee-sym path,.ieee-sym circle',sec);
      if(paths.length&&A.svg&&A.svg.createDrawable) A.animate(A.svg.createDrawable(paths),{draw:['0 0','0 1'],duration:1000,delay:A.stagger(40,{start:250}),ease:'inOutQuad'});
      var rows=$$(ANIM_ROWS,sec);
      if(rows.length) A.animate(rows,{opacity:[0,1],translateY:[16,0],duration:650,delay:A.stagger(40,{start:180}),ease:'outExpo'});
      // safety net: whatever happens to the animation clock, content ends up fully visible
      setTimeout(function(){ $$('[data-ieee-e],.ln,'+ANIM_ROWS,sec).forEach(function(el){ el.style.opacity=''; if(!el.matches('.ieee-badge>.elementor-widget-wrap')) el.style.transform=''; }); },2600);
    }catch(e){}
  }
  function powerHero(){ // the hero copy is already on screen at first paint, so it is not faded in again
    var h=page.querySelector('.ieee-hero');
    if(h) requestAnimationFrame(function(){ h.classList.add('ieee-live'); });
    $$('.ieee-rollnum').forEach(function(el,i){ if(!el.closest('.ieee-sec')) rollTo(el,(h?300:150)+i*140); });
  }

  /* ---------- 3. the energy line: drawn by scroll, powers each section it reaches ---------- */
  // Positions are read from the layout only on resize and twice a second, never in every frame.
  var G={pt:0,ht:0,hh:0,at:-1e9}, CV={w:0,h:0};
  function measure(){ var pr=page.getBoundingClientRect(); G.pt=pr.top+scrollY;
    var h=page.querySelector('.ieee-hero'); if(h){ var r=h.getBoundingClientRect(); G.ht=r.top+scrollY; G.hh=r.height; }
    if(ENG&&!window.ResizeObserver){ CV.w=ENG.canvas.clientWidth; CV.h=ENG.canvas.clientHeight; }
    G.at=performance.now(); }
  function heroBox(){ var t=G.ht-scrollY; return {top:t,bottom:t+G.hh,height:G.hh}; }
  var bus=null, NS='http://www.w3.org/2000/svg', TIP=0.8;
  function sv(tag,attrs){ var e=d.createElementNS(NS,tag); for(var k in attrs) e.setAttribute(k,attrs[k]); return e; }
  function buildBus(){
    if(bus) [bus.svg,bus.clip,bus.spark].forEach(function(e){ if(e.parentNode) e.parentNode.removeChild(e); }); bus=null;
    var secs=$$('.ieee-node'); if(!secs.length) return;
    if(getComputedStyle(page).position==='static') page.style.position='relative';
    var pr=page.getBoundingClientRect(), W=page.clientWidth, wrapL=(W-Math.min(1240,W))/2+(W<=640?22:40), x0=Math.max(9,wrapL-30);
    var start=page.querySelector('.ieee-figs')||secs[0], y0=start.getBoundingClientRect().top-pr.top;
    var H=page.offsetHeight, dd='M'+x0+' '+y0, nodes=[];
    secs.forEach(function(s,i){
      var r=s.getBoundingClientRect(), top=r.top-pr.top, lb=s.querySelector('.ieee-lbl .elementor-heading-title')||s.querySelector('.ieee-lbl');
      var lr=lb?lb.getBoundingClientRect():null, yj=lr&&lr.height?lr.top-pr.top+lr.height/2:top+90, lx=lr&&lr.height?lr.left-pr.left:wrapL;
      var ym=top-28; if(i>0&&W>640){ dd+=' L'+x0+' '+(ym-14)+' L'+(x0+12)+' '+(ym-2)+' L'+(x0+12)+' '+(ym+22)+' L'+x0+' '+(ym+34); }
      dd+=' L'+x0+' '+yj; nodes.push({y:yj,x:lx,sec:s}); });
    var yEnd=H-26; dd+=' L'+x0+' '+yEnd;
    var svg=sv('svg',{'class':'ieee-bus',width:W,height:H,viewBox:'0 0 '+W+' '+H,'aria-hidden':'true'}); svg.style.height=H+'px';
    svg.appendChild(sv('path',{'class':'base',d:dd}));
    nodes.forEach(function(n){ var lx=Math.max(n.x-8,x0+10); n.br=sv('path',{'class':'br',d:'M'+(x0+5)+' '+n.y+' L'+lx+' '+n.y}); svg.appendChild(n.br);
      n.pl=sv('circle',{'class':'pulse',cx:x0,cy:n.y,r:5}); svg.appendChild(n.pl); n.el=sv('circle',{'class':'nd',cx:x0,cy:n.y,r:5}); svg.appendChild(n.el); });
    var gnd=sv('path',{'class':'gnd',d:'M'+(x0-9)+' '+yEnd+' h18 M'+(x0-6)+' '+(yEnd+5)+' h12 M'+(x0-3)+' '+(yEnd+10)+' h6'}); svg.appendChild(gnd);
    page.appendChild(svg);
    // the live line sits in its own narrow layer and is uncovered by sliding a clip over it, so the
    // browser only moves layers while it is drawn and never repaints the page-tall line
    var clip=d.createElement('div'), inner=d.createElement('div'), live=sv('path',{'class':'live',d:dd});
    var lsv=sv('svg',{'class':'ieee-bus',width:40,height:H,viewBox:(x0-20)+' 0 40 '+H,'aria-hidden':'true'}); lsv.style.height=H+'px';
    clip.className='ieee-bus-clip'; clip.style.cssText='position:absolute;left:'+(x0-20)+'px;top:0;width:40px;height:'+H+'px;overflow:hidden;pointer-events:none;z-index:4;will-change:transform';
    inner.style.cssText='position:absolute;left:0;top:0;width:40px;height:'+H+'px;will-change:transform';
    lsv.appendChild(live); inner.appendChild(lsv); clip.appendChild(inner); page.appendChild(clip);
    var spark=d.createElement('i'); spark.className='ieee-spark'; spark.setAttribute('aria-hidden','true'); page.appendChild(spark);
    var L=live.getTotalLength(), S=[]; for(var k=0;k<=600;k++){ var p=live.getPointAtLength(L*k/600); S.push([p.y,p.x]); }
    bus={svg:svg,clip:clip,inner:inner,spark:spark,gnd:gnd,nodes:nodes,S:S,y0:y0,yEnd:yEnd,cur:y0,H:H,shown:null,sp:-1};
    if(reduce){ nodes.forEach(lightNode); bus.cur=yEnd; spark.style.display='none'; gnd.classList.add('on'); }
    place();
  }
  var animeReady=null; // sections wait (at most 2.5 s) for the animation library, then power up
  function lightNode(n){ if(n.on) return; n.on=1; n.el.classList.add('on'); n.br.classList.add('on'); n.pl.classList.add('go');
    if(animeReady) animeReady.then(function(){ power(n.sec); }); else power(n.sec); }
  function xAtY(y){ var S=bus.S, lo=0, hi=S.length-1; if(y<=S[0][0]) return S[0][1]; if(y>=S[hi][0]) return S[hi][1]; while(hi-lo>1){ var m=(lo+hi)>>1; if(S[m][0]<y) lo=m; else hi=m; }
    var a=S[lo],b=S[hi]; return a[1]+(b[1]-a[1])*((y-a[0])/((b[0]-a[0])||1)); }
  function place(){ // uncover the line down to bus.cur and put the spark on its tip; nothing is written when nothing moved
    var y=Math.round(bus.cur*10)/10, H=bus.H; if(y===bus.shown) return; bus.shown=y;
    bus.clip.style.transform='translate3d(0,'+(y-H)+'px,0)'; bus.inner.style.transform='translate3d(0,'+(H-y)+'px,0)';
    var on=y>bus.y0+2&&y<bus.yEnd-2?1:0; if(on!==bus.sp){ bus.sp=on; bus.spark.style.opacity=on; }
    if(on) bus.spark.style.transform='translate3d('+xAtY(y).toFixed(1)+'px,'+y+'px,0)'; }
  function tickBus(dt){
    if(!bus||reduce) return;
    var target=forceP!==null?bus.yEnd:Math.min(Math.max(innerHeight*TIP-(G.pt-scrollY),bus.y0),bus.yEnd);
    bus.cur+=(target-bus.cur)*(1-Math.exp(-Math.min(dt,100)/85)); if(Math.abs(target-bus.cur)<0.3) bus.cur=target;
    place();
    for(var i=0;i<bus.nodes.length;i++){ var n=bus.nodes[i]; if(!n.on&&bus.cur>=n.y-1) lightNode(n); }
    if(!bus.gOn&&bus.cur>=bus.yEnd-2){ bus.gOn=1; bus.gnd.classList.add('on'); }
  }
  function rebuildBus(){ var lit=bus?bus.nodes.filter(function(n){ return n.on; }).length:0, cur=bus?bus.cur:null;
    measure(); try{ buildBus(); }catch(e){ bus=null; }
    if(bus){ bus.nodes.slice(0,lit).forEach(function(n){ n.on=1; n.el.classList.add('on'); n.br.classList.add('on'); });
      if(cur!==null&&!reduce){ bus.cur=Math.min(Math.max(cur,bus.y0),bus.yEnd); place(); } } }
  var rbT=null; function rebuildSoon(){ clearTimeout(rbT); rbT=setTimeout(rebuildBus,180); }

  /* ---------- 4. events, read live from The Events Calendar ---------- */
  function pd(s){ var m=String(s||'').match(/(\d{4})-(\d{2})-(\d{2})/); return m?new Date(+m[1],+m[2]-1,+m[3]):null; }
  function dec(h){ var t=d.createElement('textarea'); t.innerHTML=h||''; return t.value; }
  function frag(h){ return new DOMParser().parseFromString('<div>'+(h||'')+'</div>','text/html'); }
  function plain(h){ var x=frag(h); [].forEach.call(x.querySelectorAll('figure,.gallery,.wp-block-gallery,.wp-block-image,script,style'),function(n){ n.remove(); }); return (x.body.textContent||'').replace(/\s+/g,' ').trim(); }
  function pics(h){ var out=[]; [].forEach.call(frag(h).querySelectorAll('img'),function(i){ var s=i.getAttribute('src'); if(s&&out.indexOf(s)<0) out.push(s); }); return out; }
  function clip(s,n){ if(s.length<=n) return s; var c=s.slice(0,n); return c.slice(0,Math.max(c.lastIndexOf(' '),n-20))+'...'; }
  var today=new Date(); today.setHours(0,0,0,0);
  function sessionStart(){ var y=today.getMonth()>=7?today.getFullYear():today.getFullYear()-1; return y+'-08-01'; }
  function norm(e){ var S=pd(e.start_date), E=pd(e.end_date)||S; if(!S) return null;
    var cat=(e.categories&&e.categories[0]&&e.categories[0].name)||'', photos=pics(e.description);
    if(e.image&&e.image.url&&photos.indexOf(e.image.url)<0) photos.unshift(e.image.url);
    var desc=clip(plain(e.excerpt)||plain(e.description),220);
    return {t:dec(e.title),ty:dec(cat)||'Event',S:S,E:E,days:Math.round((E-S)/864e5)+1,up:E>=today,d:desc,recap:clip(plain(e.excerpt)||plain(e.description),420),url:e.url||'',photos:photos.slice(0,3)}; }
  function range(e){ var a=e.S,b=e.E; if(+a===+b) return a.getDate()+' '+MON[a.getMonth()]+' '+a.getFullYear();
    if(a.getMonth()===b.getMonth()&&a.getFullYear()===b.getFullYear()) return a.getDate()+' to '+b.getDate()+' '+MON[a.getMonth()]+' '+a.getFullYear();
    return a.getDate()+' '+MON[a.getMonth()]+' to '+b.getDate()+' '+MON[b.getMonth()]+' '+b.getFullYear(); }
  function regURL(e){ return BASE+'event-registration/?event='+encodeURIComponent(e.t); }
  function ttl(e){ return e.url?'<a href="'+esc(e.url)+'" style="color:inherit;text-decoration:none">'+esc(e.t)+'</a>':esc(e.t); }
  function ymd(x){ return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); }
  function featured(UP){
    if(!UP.length) return '<div class="ieee-feat"><div class="ieee-feat__b"><h3>New events are on the way</h3><p>The next workshop or talk will appear here as soon as it is announced. Follow the branch on <a href="https://www.facebook.com/IEEE.CEME/" target="_blank" rel="noopener">Facebook</a> or <a href="https://www.linkedin.com/company/ieee-ceme-student-branch" target="_blank" rel="noopener">LinkedIn</a> to hear first.</p></div></div>';
    var n=UP[0], a=n.S, b=n.E, big;
    if(+a===+b) big=String(a.getDate()); else if(a.getMonth()===b.getMonth()) big=a.getDate()+'<span>to</span>'+b.getDate(); else big=a.getDate()+' '+MON[a.getMonth()]+'<span>to</span>'+b.getDate()+' '+MON[b.getMonth()];
    return '<div class="ieee-feat ieee-feat--c"><i class="ieee-trail" aria-hidden="true"><i></i></i><span class="ieee-hand">see you there</span><div class="ieee-feat__b"><span class="ieee-tag ieee-tag--next">Up next</span><span class="ieee-tag">'+esc(n.ty)+'</span>'+
      '<h3>'+ttl(n)+'</h3>'+(n.d?'<p>'+esc(n.d)+'</p>':'')+'<a class="ieee-key" href="'+esc(regURL(n))+'"><span>Register for this event</span></a></div>'+
      '<div class="ieee-feat__d"><div class="big"'+(+a===+b||a.getMonth()===b.getMonth()?'':' style="font-size:clamp(34px,3.6vw,50px)"')+'>'+big+'</div><div class="mon">'+MONL[b.getMonth()]+' '+b.getFullYear()+'</div><div class="ieee-cd" data-cd="'+ymd(a)+'"></div></div></div>'; }
  function schedule(list){
    if(!list.length) return '';
    return '<div class="ieee-sched">'+list.map(function(e){
      return '<div class="ieee-row'+(e.up?'':' done')+'" data-up="'+(e.up?1:0)+'"><div class="dt">'+range(e)+'</div><div class="ti">'+ttl(e)+(e.d?'<small>'+esc(e.d)+'</small>':'')+'</div>'+
        '<div class="ty"><span class="ieee-tag'+(e.up?'':' ieee-tag--done')+'">'+(e.up?esc(e.ty):'Done')+'</span></div><div class="len">'+e.days+(e.days>1?' days':' day')+'</div>'+
        '<div class="act">'+(e.up?'<a class="ieee-mini" href="'+esc(regURL(e))+'">Register</a>':'<span class="len">Recap below</span>')+'</div></div>'; }).join('')+'</div>'; }
  function recaps(list){
    return list.map(function(e){ var n=e.photos.length;
      return '<div class="ieee-recap"><div><span class="ieee-tag ieee-tag--done">Recap</span><h3>'+ttl(e)+'</h3><p class="when">'+range(e)+'</p><p>'+esc(e.recap||e.d)+'</p></div>'+
        (n?'<div class="ieee-photos'+(n<3?' n'+n:'')+'">'+e.photos.map(function(s){ return '<img src="'+esc(s)+'" alt="Photo from '+esc(e.t)+'" loading="lazy">'; }).join('')+'</div>'
          :'<p class="pend">Photos and highlights from the day will appear here once the committee adds them to the event.</p>')+'</div>'; }).join(''); }
  function tabsHTML(UP,ALL,PAST){ return '<div class="ieee-tabs" role="tablist"><span class="pill"></span><button type="button" role="tab" aria-selected="true" data-f="up">Upcoming ('+UP.length+')</button>'+
    '<button type="button" role="tab" aria-selected="false" data-f="all">All events ('+ALL.length+')</button><button type="button" role="tab" aria-selected="false" data-f="past">Finished ('+PAST.length+')</button></div>'; }
  function wireTabs(box){ var tabs=box.querySelector('.ieee-tabs'); if(!tabs) return; var pill=tabs.querySelector('.pill'), bs=[].slice.call(tabs.querySelectorAll('button'));
    function sel(b,anim){ bs.forEach(function(x){ x.setAttribute('aria-selected',x===b); }); pill.style.width=b.offsetWidth+'px'; pill.style.transform='translateX('+(b.offsetLeft-4)+'px)';
      var f=b.getAttribute('data-f'); [].forEach.call(box.querySelectorAll('.ieee-row'),function(r){ var up=r.getAttribute('data-up')==='1'; r.hidden=f==='up'?!up:f==='past'?up:false;
        if(anim&&!r.hidden&&A&&!reduce) A.animate(r,{opacity:[0,1],translateX:[-12,0],duration:500,ease:'outQuad'}); }); rebuildSoon(); }
    bs.forEach(function(b){ b.addEventListener('click',function(){ sel(b,true); }); }); sel(bs[0],false); }
  function countdown(){ $$('.ieee-cd[data-cd]').forEach(function(el){ var s=pd(el.getAttribute('data-cd')), ms=Math.max(s-new Date(),0), dd=Math.floor(ms/864e5), h=Math.floor(ms/36e5)%24, m=Math.floor(ms/6e4)%60;
    var html='<div>'+dd+'<small>days</small></div><div>'+String(h).padStart(2,'0')+'<small>hours</small></div><div>'+String(m).padStart(2,'0')+'<small>minutes</small></div>'; if(el.innerHTML!==html) el.innerHTML=html; }); }
  function eventsFeed(){
    var boxes=$$('.ieee-events,.ieee-recaps'); if(!boxes.length) return Promise.resolve();
    var ctl=window.AbortController?new AbortController():null, to=setTimeout(function(){ if(ctl) ctl.abort(); },15000);
    return fetch(apiURL('tribe/events/v1/events','per_page=50&start_date='+sessionStart()+'&end_date=2100-01-01'),{credentials:'same-origin',signal:ctl?ctl.signal:undefined})
      .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){
        var ALL=(j.events||[]).map(norm).filter(Boolean).sort(function(a,b){ return a.S-b.S; });
        var UP=ALL.filter(function(e){ return e.up; }), PAST=ALL.filter(function(e){ return !e.up; }).reverse();
        window.IEEE_EVENTS={all:ALL,up:UP,past:PAST};
        boxes.forEach(function(box){ // ieee-events-home: next event and the three after it;
          // ieee-events-all: next event, tabs and the whole session; ieee-recaps: finished events
          var c=box.querySelector('.elementor-widget-container')||box, cl=box.classList;
          if(cl.contains('ieee-recaps')){ if(PAST.length) c.innerHTML=recaps(PAST).replace('<div class="ieee-recap">','<div class="ieee-recap" style="margin-top:0">'); return; }
          c.innerHTML=cl.contains('ieee-events-home') ? featured(UP)+schedule(UP.slice(1,4))
                                                       : featured(UP)+(ALL.length?tabsHTML(UP,ALL,PAST)+schedule(ALL):'');
          wireTabs(box);
        });
        countdown(); setInterval(countdown,15000);
      })
      .catch(function(){ /* the Elementor fallback text with the calendar link stays in place */ })
      .then(function(){ clearTimeout(to); rebuildSoon(); });
  }
  function prefillRegistration(){ // event-registration/?event=Name selects that event in the Fluent Form
    var want=qs.get('event'); if(!want) return; var low=want.trim().toLowerCase();
    $$('form select').forEach(function(s){ [].some.call(s.options,function(o){ if((o.value||'').trim().toLowerCase()===low||(o.text||'').trim().toLowerCase()===low){ s.value=o.value; s.dispatchEvent(new Event('change',{bubbles:true})); return true; } }); });
    $$('form input[name="event"],form input[name*="event_name"],form input[data-name="event"]').forEach(function(i){ if(!i.value){ i.value=want; i.dispatchEvent(new Event('input',{bubbles:true})); i.dispatchEvent(new Event('change',{bubbles:true})); } });
  }

  /* ---------- 5. ID card tilt and the magnetic hero button ---------- */
  function springTo(state,tx,ty){ state.tx=tx; state.ty=ty; if(state.run) return; state.run=1;
    (function step(){ var k=0.12, dmp=0.72; state.vx=(state.vx+(state.tx-state.x)*k)*dmp; state.vy=(state.vy+(state.ty-state.y)*k)*dmp; state.x+=state.vx; state.y+=state.vy; state.apply(state.x,state.y);
      if(Math.abs(state.vx)+Math.abs(state.vy)+Math.abs(state.tx-state.x)+Math.abs(state.ty-state.y)>0.002) requestAnimationFrame(step); else state.run=0; })(); }
  function initBadges(){ if(reduce||!fine) return;
    $$('.ieee-badge>.elementor-widget-wrap').forEach(function(b){ var st={x:0,y:0,vx:0,vy:0,apply:function(x,y){ b.style.transform='perspective(900px) rotateX('+(-y*8).toFixed(2)+'deg) rotateY('+(x*10).toFixed(2)+'deg) translateY('+(-Math.min(Math.hypot(x,y),0.5)*12).toFixed(2)+'px)'; }};
      b.addEventListener('pointermove',function(e){ var r=b.getBoundingClientRect(); springTo(st,(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5); });
      b.addEventListener('pointerleave',function(){ springTo(st,0,0); }); }); }
  function initMagnet(){ if(reduce||!fine) return;
    $$('.ieee-mag .elementor-button').forEach(function(b){ var st={x:0,y:0,vx:0,vy:0,apply:function(x,y){ b.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)'; }};
      var zone=b.closest('.ieee-copy')||b.closest('.elementor-widget-wrap')||b;
      zone.addEventListener('pointermove',function(e){ var r=b.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2), dy=e.clientY-(r.top+r.height/2), dist=Math.hypot(dx,dy), R=110;
        if(dist<R){ var f=0.32*(1-dist/R); springTo(st,dx*f,dy*f); } else springTo(st,0,0); });
      zone.addEventListener('pointerleave',function(){ springTo(st,0,0); }); }); }

  /* ---------- 6. the 3D machine in the hero ---------- */
  var forceP=qs.has('ieee_p')?parseFloat(qs.get('ieee_p')):null, ENG=null;
  var SCENES=['core','gearbox','board','drone','motor','dish'];
  function webgl(){ try{ var c=d.createElement('canvas'); return !!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl'))); }catch(e){ return false; } }
  function startHero(){
    var h=page.querySelector('.ieee-hero'), viz=h&&h.querySelector('.ieee-viz'); if(!viz||!webgl()) return;
    var idx=-1; SCENES.forEach(function(s,i){ if(h.classList.contains('ieee-scene-'+s)) idx=i; }); if(idx<0) idx=0;
    // three.js downloads at once; the scene is built at the first idle moment after that (the still poster
    // shows until then), so building it never holds up the first scroll or tap
    load(CDN.three).then(function(){ return forceP!==null?0:new Promise(function(ok){ if(window.requestIdleCallback) requestIdleCallback(ok,{timeout:700}); else setTimeout(ok,60); }); }).then(function(){
      ENG=initEngine(); if(!ENG||!ENG.ok) return;
      var host=viz.querySelector(':scope>.elementor-widget-wrap')||viz; ENG.canvas.className='ieee-canvas'; ENG.canvas.setAttribute('aria-hidden','true'); host.appendChild(ENG.canvas);
      CV.w=ENG.canvas.clientWidth; CV.h=ENG.canvas.clientHeight; ENG.t=performance.now();
      if(window.ResizeObserver) new ResizeObserver(function(es){ var r=es[0].contentRect; CV.w=Math.round(r.width); CV.h=Math.round(r.height); }).observe(ENG.canvas);
      measure(); ENG.mount(h,idx);
      requestAnimationFrame(function(){ ENG.render(performance.now()); requestAnimationFrame(function(){ viz.classList.add('ieee-live'); }); });
    }).catch(function(){});
  }
  // Render quality. The hero starts at up to 1.5 device pixels per CSS pixel; if frames run slow while it
  // is on screen, it steps down to fewer pixels and fewer shadow updates, so a student laptop stays smooth.
  var Q={tier:0,n:0,dirty:0,acc:0,cnt:0,at:0,dt:16.7,
    pr:function(){ return Math.min(window.devicePixelRatio||1,[1.5,1.25,1,0.85][Q.tier]); },
    // shadows follow every frame while the machine opens up; while it only idles they are redrawn every
    // second frame or less, which nobody can see but which halves the work of the shadow pass
    shadow:function(moving){ Q.n++; if(Q.n<4||forceP!==null||(moving&&Q.tier<2)) return true; return Q.n%[2,2,3,4][Q.tier]===0; }};
  function adapt(now,dt){
    if(!ENG||forceP!==null||dt>250||now-ENG.t<1500) return;
    var hb=heroBox(); if(hb.bottom<0||hb.top>innerHeight){ Q.acc=Q.cnt=0; return; }
    Q.acc+=dt; if(++Q.cnt<40) return; var avg=Q.acc/Q.cnt; Q.acc=Q.cnt=0;
    if(Q.tier<3&&now-Q.at>800&&(avg>40||(avg>19.5&&Q.tier<2))){ Q.tier++; Q.dirty=1; Q.at=now; } }
  function initEngine(){
  var THREE=window.THREE, renderer=null, canvas=null, ENV=null, camera=null, scenes={}, active=null;
  if(THREE){
  /* ---------- shared studio (v3: detailed, textured, product-shot lighting) ---------- */
  var PI=Math.PI, PI2=Math.PI*2;
  function studio(renderer){
    var sc=new THREE.Scene();
    var room=new THREE.Mesh(new THREE.BoxGeometry(22,12,22),new THREE.MeshStandardMaterial({color:0x4c555e,side:THREE.BackSide,roughness:1,metalness:0}));
    room.position.y=3; sc.add(room);
    var pl=new THREE.PointLight(0xffffff,3.5,30,2); pl.position.set(0,5,3); sc.add(pl);
    function panel(w,h,k,x,y,z,rx,ry,tint){ var m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}); m.color.set(tint||0xffffff).multiplyScalar(k);
      var q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); q.position.set(x,y,z); q.rotation.set(rx,ry,0); sc.add(q); }
    panel(10,4,7,0,8.9,0,PI/2,0); panel(5,7,4.5,-10.9,3,1,0,PI/2); panel(4,6,2.6,10.9,3,-3,0,-PI/2);
    panel(8,3,2.2,0,4,-10.9,0,0); panel(6,2,1.2,0,1,10.9,0,PI); panel(3,3,1.6,6,6,8,-0.6,-0.6,0xbfe6ff);
    // thin strip lights: crisp highlight lines along chamfers, like a product photo
    panel(0.5,9,3.2,-6,4,6.5,0,0.75); panel(0.4,9,2.4,6.5,4,5.5,0,-0.85); panel(9,0.35,1.6,0,0.4,8,0,0);
    return new THREE.PMREMGenerator(renderer).fromScene(sc,0.03).texture;
  }
  function lights(scene){
    scene.add(new THREE.HemisphereLight(0xffffff,0xb8c2cc,0.32));
    var key=new THREE.DirectionalLight(0xffffff,1.35); key.position.set(4,9,6); scene.add(key); scene.add(key.target);
    var rim=new THREE.DirectionalLight(0x9fdcf5,0.6); rim.position.set(-6,3,-6); scene.add(rim);
    return key;
  }

  /* ---------- procedural textures ---------- */
  function RNG(s){ return function(){ s|=0; s=s+0x6D2B79F5|0; var t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  function ctex(w,h,fn,rep,srgb){ var c=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h);
    var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(rep) t.repeat.set(rep[0],rep[1]); t.anisotropy=8; if(srgb) t.encoding=THREE.sRGBEncoding; return t; }
  var TX={};
  // brushed / turned metal: fine streaks plus a few soft smudges (roughness and bump)
  TX.brush=ctex(512,512,function(g,w,h){ var r=RNG(7); g.fillStyle='rgb(196,196,196)'; g.fillRect(0,0,w,h);
    for(var i=0;i<4600;i++){ var y=r()*h, x=r()*w, l=30+r()*260, v=(140+r()*110)|0; g.strokeStyle='rgba('+v+','+v+','+v+','+(0.1+r()*0.22).toFixed(2)+')'; g.lineWidth=r()<0.85?1:2;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x+l,y); g.stroke(); if(x+l>w){ g.beginPath(); g.moveTo(x-w,y); g.lineTo(x+l-w,y); g.stroke(); } }
    for(i=0;i<7;i++){ var cx=r()*w, cy=r()*h, rr=30+r()*60, rg=g.createRadialGradient(cx,cy,0,cx,cy,rr); rg.addColorStop(0,'rgba(120,120,120,.35)'); rg.addColorStop(1,'rgba(120,120,120,0)'); g.fillStyle=rg; g.fillRect(cx-rr,cy-rr,rr*2,rr*2); }
  },[3,3]);
  // cast / powder coat grain
  TX.grain=ctex(256,256,function(g,w,h){ var r=RNG(3), d=g.createImageData(w,h); for(var i=0;i<w*h;i++){ var v=172+((r()*56)|0)-28; d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v; d.data[i*4+3]=255; } g.putImageData(d,0,0); },[5,5]);
  // enamelled winding wire: one groove per turn
  TX.wire=ctex(512,64,function(g,w,h){ g.fillStyle='#d8d8d8'; g.fillRect(0,0,w,h); for(var x=0;x<w;x+=8){ var gr=g.createLinearGradient(x,0,x+8,0); gr.addColorStop(0,'#5a5a5a'); gr.addColorStop(.3,'#e6e6e6'); gr.addColorStop(.7,'#cfcfcf'); gr.addColorStop(1,'#5a5a5a'); g.fillStyle=gr; g.fillRect(x,0,8,h); } });
  // knurl: diamond cross hatch
  TX.knurl=ctex(256,64,function(g,w,h){ g.fillStyle='#bdbdbd'; g.fillRect(0,0,w,h); g.strokeStyle='#3c3c3c'; g.lineWidth=2; for(var x=-h;x<w+h;x+=8){ g.beginPath(); g.moveTo(x,0); g.lineTo(x+h,h); g.stroke(); g.beginPath(); g.moveTo(x+h,0); g.lineTo(x,h); g.stroke(); } },[6,1]);
  // laminated steel stack: fine rings
  TX.lam=ctex(64,256,function(g,w,h){ for(var y=0;y<h;y+=4){ g.fillStyle='#cfcfcf'; g.fillRect(0,y,w,3); g.fillStyle='#4a4a4a'; g.fillRect(0,y+3,w,1); } },[1,1]);
  // carbon fibre 2x2 twill
  TX.cf=ctex(128,128,function(g,w,h){ var n=8, s=w/n; for(var i=0;i<n;i++) for(var j=0;j<n;j++){ var hor=((i+j)%4)<2, gr=hor?g.createLinearGradient(0,j*s,0,j*s+s):g.createLinearGradient(i*s,0,i*s+s,0);
      gr.addColorStop(0,'#0d0f12'); gr.addColorStop(.5,'#3a3f46'); gr.addColorStop(1,'#0d0f12'); g.fillStyle=gr; g.fillRect(i*s,j*s,s,s); } },[7,7],true);
  // dish panel seams (lathe UV: u around, v outwards)
  TX.seams=ctex(512,256,function(g,w,h){ g.fillStyle='#ededed'; g.fillRect(0,0,w,h); g.fillStyle='#9a9a9a'; for(var i=0;i<12;i++) g.fillRect(i*w/12,0,2,h); g.fillRect(0,h*0.42,w,2); g.fillRect(0,h*0.78,w,2); },null,false);
  function label(w,h,bg,draw){ return ctex(w,h,function(g){ g.fillStyle=bg; g.fillRect(0,0,w,h); draw(g,w,h); },null,true); }
  function arcText(text,rFrac,px,color){ return ctex(1024,1024,function(g,w,h){ g.fillStyle=color; g.font='700 '+px+'px Arial, Helvetica, sans-serif'; g.textAlign='center'; g.textBaseline='middle';
    var R=rFrac*w/2, n=text.length, step=PI2/n; for(var i=0;i<n;i++){ var a=-PI/2+i*step; g.save(); g.translate(w/2+Math.cos(a)*R,h/2+Math.sin(a)*R); g.rotate(a+PI/2); g.fillText(text[i],0,0); g.restore(); } }); }

  // printed circuit board artwork: the same seeded layout in colour, roughness and metalness passes
  var BW=4.4, BD=2.8;
  var PASS=[]; (function(){ var i; for(i=0;i<6;i++) PASS.push([-0.98,-0.5+i*0.18,0]); for(i=0;i<6;i++) PASS.push([-0.7+i*0.2,-0.82,1]);
    for(i=0;i<4;i++) PASS.push([0.58,-0.55+i*0.17,0]); PASS.push([-1.62,0.28,1],[-1.62,-0.46,1],[0.82,-0.78,0],[0.82,-0.98,0],[1.15,0.55,1],[-0.55,0.82,1],[-0.3,0.82,1]); })();
  function pcbTex(mode){
    var W=1024, H=Math.round(1024*BD/BW);
    return ctex(W,H,function(g){
      var r=RNG(11), S=W/BW, X=function(x){ return (x+BW/2)*S; }, Z=function(z){ return (z+BD/2)*S; };
      var C=mode===0?{mask:'#0b3156',pour:'#0f3a66',trace:'#174d82',pad:'#cfa451',silk:'#eef1ee',hole:'#07090b'}
           :mode===1?{mask:'#909090',pour:'#888888',trace:'#7a7a7a',pad:'#4a4a4a',silk:'#cdcdcd',hole:'#ffffff'}
           :{mask:'#000',pour:'#000',trace:'#000',pad:'#fff',silk:'#000',hole:'#000'};
      g.fillStyle=C.mask; g.fillRect(0,0,W,H);
      g.fillStyle=C.pour; g.fillRect(X(-2.1),Z(-1.0),X(-0.95)-X(-2.1),Z(0.95)-Z(-1.0)); g.fillRect(X(0.95),Z(0.1),X(2.1)-X(0.95),Z(0.95)-Z(0.1));
      g.strokeStyle=C.trace; g.lineCap='round'; g.lineJoin='round';
      function tr(pts,wd){ g.lineWidth=S*(wd||0.022); g.beginPath(); g.moveTo(X(pts[0][0]),Z(pts[0][1])); for(var i=1;i<pts.length;i++) g.lineTo(X(pts[i][0]),Z(pts[i][1])); g.stroke(); }
      var i, k;
      for(i=0;i<16;i++){ var px=-1.42+i*0.19, mx=-0.62+Math.round(i*9/15)*0.093, d=Math.min(Math.abs(px-mx),0.3), sx=px<mx?1:-1, z1=0.95-d;
        tr([[px,1.15],[px,0.95],[px+sx*d,z1],[mx,z1],[mx,0.58]]); }
      for(i=0;i<10;i++){ var pz=-0.47+i*0.093, rx=1.0; tr([[0.42,pz],[0.6+i*0.02,pz],[0.8,Math.min(pz,-0.25)-0.02*i],[rx,-0.25-0.06*i]]); }
      for(i=0;i<4;i++){ var uz=-0.25+i*0.08; tr([[-1.68,uz],[-1.3,uz],[-1.0,uz-0.12],[-0.82,uz-0.12]],0.03); }
      for(i=0;i<12;i++){ var hx=-1.4+i*0.19, mz=-0.62+Math.round(i*9/11)*0.093; tr([[hx,-1.18],[hx,-1.0],[Math.min(hx,-0.65)+0.05*i,-0.9]]); }
      tr([[-1.45,0.55],[-1.45,0.2],[-1.2,-0.05]],0.05); tr([[-1.15,0.6],[-0.9,0.6],[-0.85,0.45]],0.05); tr([[0.75,0.75],[0.4,0.75],[0.25,0.6]],0.025);
      for(i=0;i<3;i++) tr([[1.35+i*0.2,0.55],[1.35+i*0.2,0.3],[1.2,0.15]],0.02);
      // antenna meander
      g.lineWidth=S*0.03; g.beginPath(); var ax=1.98, az=-0.95; g.moveTo(X(1.9),Z(az)); for(i=0;i<6;i++){ g.lineTo(X(2.14),Z(az+i*0.14)); g.lineTo(X(2.14),Z(az+i*0.14+0.07)); g.lineTo(X(ax),Z(az+i*0.14+0.07)); g.lineTo(X(ax),Z(az+i*0.14+0.14)); } g.stroke();
      // vias
      for(i=0;i<70;i++){ var vx=-2.05+r()*4.1, vz=-1.3+r()*2.6; if(Math.abs(vx+0.2)<0.75&&Math.abs(vz+0.05)<0.7) continue; g.fillStyle=C.pad; g.beginPath(); g.arc(X(vx),Z(vz),S*0.022,0,PI2); g.fill(); g.fillStyle=C.hole; g.beginPath(); g.arc(X(vx),Z(vz),S*0.009,0,PI2); g.fill(); }
      g.fillStyle=C.pad;
      for(k=0;k<10;k++){ var o=-0.42+k*0.093-0.2; g.fillRect(X(o-0.022),Z(0.5),0.044*S,0.12*S); g.fillRect(X(o-0.022),Z(-0.72),0.044*S,0.12*S);
        var oz=-0.42+k*0.093-0.05; g.fillRect(X(0.3),Z(oz-0.022),0.12*S,0.044*S); g.fillRect(X(-0.82),Z(oz-0.022),0.12*S,0.044*S); }
      function thp(x,z){ g.fillStyle=C.pad; g.beginPath(); g.arc(X(x),Z(z),S*0.055,0,PI2); g.fill(); g.fillStyle=C.hole; g.beginPath(); g.arc(X(x),Z(z),S*0.025,0,PI2); g.fill(); }
      for(i=0;i<16;i++) thp(-1.42+i*0.19,1.15); for(i=0;i<12;i++) thp(-1.4+i*0.19,-1.18);
      PASS.forEach(function(p){ g.fillStyle=C.pad; var a=p[2]?[0.05,0.07]:[0.07,0.05]; [-1,1].forEach(function(s){ var cx=p[0]+(p[2]?0:s*0.055), cz=p[1]+(p[2]?s*0.055:0); g.fillRect(X(cx-a[0]/2),Z(cz-a[1]/2),a[0]*S,a[1]*S); }); });
      [[-2.0,-1.2],[2.0,-1.2],[-2.0,1.2],[2.0,1.2]].forEach(function(q){ g.fillStyle=C.pad; g.beginPath(); g.arc(X(q[0]),Z(q[1]),S*0.17,0,PI2); g.fill(); g.fillStyle=C.hole; g.beginPath(); g.arc(X(q[0]),Z(q[1]),S*0.095,0,PI2); g.fill(); });
      for(i=0;i<8;i++){ g.fillStyle=C.pad; g.fillRect(X(1.0+i*0.11),Z(-0.94),0.05*S,0.07*S); g.fillRect(X(1.0+i*0.11),Z(-0.23),0.05*S,0.07*S); }
      // silkscreen
      g.strokeStyle=C.silk; g.fillStyle=C.silk; g.lineWidth=S*0.012;
      g.strokeRect(X(-0.85),Z(-0.7),1.3*S,1.3*S); g.beginPath(); g.arc(X(-0.72),Z(-0.57),S*0.025,0,PI2); g.fill();
      g.strokeRect(X(-1.52),Z(1.05),3.04*S,0.2*S); g.strokeRect(X(-1.5),Z(-1.28),2.28*S,0.2*S); g.strokeRect(X(1.32),Z(0.05),0.6*S,0.22*S);
      [[-1.45,0.55],[-1.15,0.6]].forEach(function(q){ g.beginPath(); g.arc(X(q[0]),Z(q[1]),S*0.15,0,PI2); g.stroke(); });
      g.font='700 '+Math.round(S*0.12)+'px Arial, Helvetica, sans-serif'; g.textBaseline='middle'; g.fillText('IEEE CEME',X(-1.05),Z(0.86)); g.fillText('2026/27',X(1.15),Z(0.86));
      g.font='700 '+Math.round(S*0.075)+'px Arial, Helvetica, sans-serif'; [['U1',-0.95,-0.78],['U2',1.0,-1.05],['J1',-1.95,-0.42],['J2',-1.7,1.15],['J3',-1.7,-1.18],['Y1',0.5,0.45],['C1',-1.62,0.78],['C2',-1.08,0.84],['U3',0.95,0.66],['SW1',1.27,0.33],['D1',1.3,0.72],['R7',-1.3,-0.86],['NUST',1.7,1.0]].forEach(function(t){ g.fillText(t[0],X(t[1]),Z(t[2])); });
      for(i=0;i<16;i+=5){ g.fillText(String(i+1),X(-1.45+i*0.19),Z(1.33)); }
      // board edge darkening
      if(mode===0){ g.strokeStyle='rgba(0,0,0,.35)'; g.lineWidth=6; g.strokeRect(3,3,W-6,H-6); }
    },null,mode===0);
  }

  /* ---------- materials ---------- */
  function phys(o){ return new THREE.MeshPhysicalMaterial(o); }
  var M={
    alu:phys({color:0xb9bfc6,metalness:1.0,roughness:0.44,roughnessMap:TX.brush,bumpMap:TX.brush,bumpScale:0.0012}),
    aluD:phys({color:0x3b424a,metalness:0.9,roughness:0.55,roughnessMap:TX.brush,bumpMap:TX.brush,bumpScale:0.0008}),
    gun:phys({color:0x323c47,metalness:0.9,roughness:0.5,roughnessMap:TX.grain}),
    dark:phys({color:0x1b2128,metalness:0.8,roughness:0.6,roughnessMap:TX.grain}),
    black:phys({color:0x15181c,metalness:0.7,roughness:0.62,roughnessMap:TX.grain}),
    silver:phys({color:0xe1e5e8,metalness:1.0,roughness:0.14}),
    steel:phys({color:0x9ea8b1,metalness:1.0,roughness:0.42,roughnessMap:TX.brush,bumpMap:TX.brush,bumpScale:0.0008}),
    socket:phys({color:0x050607,metalness:0.4,roughness:0.85}),
    copper:phys({color:0xa4532a,metalness:1.0,roughness:0.32}),
    wire:phys({color:0xb0582c,metalness:1.0,roughness:0.4,roughnessMap:TX.wire,bumpMap:TX.wire,bumpScale:0.006}),
    brass:phys({color:0xb0832c,metalness:1.0,roughness:0.42,roughnessMap:TX.brush,bumpMap:TX.brush,bumpScale:0.0008}),
    lam:phys({color:0x8c959e,metalness:0.95,roughness:0.5,roughnessMap:TX.lam,bumpMap:TX.lam,bumpScale:0.004}),
    knurl:phys({color:0xc9ced3,metalness:1.0,roughness:0.5,roughnessMap:TX.knurl,bumpMap:TX.knurl,bumpScale:0.01}),
    paint:phys({color:0x0b4f80,metalness:0.25,roughness:0.55,roughnessMap:TX.grain,clearcoat:0.45,clearcoatRoughness:0.3,envMapIntensity:0.55}),
    white:phys({color:0xdfe4e8,metalness:0.0,roughness:0.55,roughnessMap:TX.grain,clearcoat:0.3,clearcoatRoughness:0.35,envMapIntensity:0.5}),
    dishM:phys({color:0xe4e8ec,map:TX.seams,bumpMap:TX.seams,bumpScale:0.004,metalness:0.0,roughness:0.5,clearcoat:0.3,clearcoatRoughness:0.35,side:THREE.DoubleSide,envMapIntensity:0.5}),
    rubber:phys({color:0x15181c,metalness:0.0,roughness:0.62,clearcoat:0.15,clearcoatRoughness:0.6,envMapIntensity:0.5}),
    plastic:phys({color:0x1a1d21,metalness:0.0,roughness:0.5,roughnessMap:TX.grain,envMapIntensity:0.55}),
    red:phys({color:0xa3201e,metalness:0.0,roughness:0.42,clearcoat:0.3,envMapIntensity:0.6}),
    yellow:phys({color:0xd9a41a,metalness:0.0,roughness:0.45,envMapIntensity:0.6}),
    cf:phys({map:TX.cf,color:0xffffff,metalness:0.0,roughness:0.42,clearcoat:1.0,clearcoatRoughness:0.08,envMapIntensity:0.8}),
    ano:phys({color:0x1366a8,metalness:0.9,roughness:0.38,roughnessMap:TX.brush}),
    pcb:phys({map:pcbTex(0),roughnessMap:pcbTex(1),metalnessMap:pcbTex(2),roughness:1.0,metalness:1.0,clearcoat:0.25,clearcoatRoughness:0.35,envMapIntensity:0.5}),
    fr4:phys({color:0xc4b98a,metalness:0.0,roughness:0.75,envMapIntensity:0.4}),
    chip:phys({color:0x16181b,metalness:0.05,roughness:0.62,envMapIntensity:0.5}),
    ceramic:phys({color:0x8a6a46,metalness:0.0,roughness:0.55,envMapIntensity:0.5}),
    gold:phys({color:0xdcb262,metalness:1.0,roughness:0.24}),
    blueM:phys({color:0x0a5f97,metalness:0.8,roughness:0.34}),
    glow:new THREE.MeshBasicMaterial({color:0x22b8ea,toneMapped:false}),
    hot:new THREE.MeshBasicMaterial({color:0xe8f9ff,toneMapped:false}),
    glass:phys({color:0xbfe6f7,metalness:0.0,roughness:0.03,clearcoat:1.0,transparent:true,opacity:0.2,depthWrite:false,envMapIntensity:1.4})
  };
  ['paint','white','dishM','red','yellow','ano','fr4','ceramic','plastic','rubber'].forEach(function(k){ M[k].color.convertSRGBToLinear(); });
  function decal(tex,extra){ var o={map:tex,transparent:true,metalness:0.1,roughness:0.55,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false}; for(var k in extra) o[k]=extra[k]; return phys(o); }

  /* ---------- geometry helpers ---------- */
  function mesh(geo,mat,x,y,z){ var m=new THREE.Mesh(geo,mat); m.position.set(x||0,y||0,z||0); return m; }
  function cylZ(rt,rb,h,s){ var g=new THREE.CylinderGeometry(rt,rb,h,s||48); g.rotateX(PI/2); return g; }
  function cylX(rt,rb,h,s){ var g=new THREE.CylinderGeometry(rt,rb,h,s||48); g.rotateZ(PI/2); return g; }
  function axis(g,ax){ if(ax==='z') g.rotateX(PI/2); else if(ax==='-z') g.rotateX(-PI/2); else if(ax==='x') g.rotateZ(-PI/2); else if(ax==='-x') g.rotateZ(PI/2); else if(ax==='-y') g.rotateX(PI); return g; }
  var GC={};
  // turned part from a profile [[r,y,hardEdge],...] (hard edges are duplicated so chamfers catch light as crisp lines)
  function latG(prof,seg,ax){ var pts=[]; prof.forEach(function(p){ var v=new THREE.Vector2(Math.max(p[0],0.0005),p[1]); pts.push(v); if(p[2]) pts.push(v.clone()); }); return axis(new THREE.LatheGeometry(pts,seg||64),ax); }
  function lat(prof,seg,mat,ax){ return new THREE.Mesh(latG(prof,seg,ax),mat); }
  function ringG(ro,ri,h,c,ax,seg){ var key=[ro,ri,h,c,ax,seg].join(); if(GC[key]) return GC[key]; var y0=-h/2,y1=h/2,P; c=Math.min(c,h/3,(ro-ri)/3||c);
    if(ri>0) P=[[ri+c,y0,1],[ro-c,y0,1],[ro,y0+c,1],[ro,y1-c,1],[ro-c,y1,1],[ri+c,y1,1],[ri,y1-c,1],[ri,y0+c,1],[ri+c,y0]];
    else P=[[0,y0],[ro-c,y0,1],[ro,y0+c,1],[ro,y1-c,1],[ro-c,y1,1],[0,y1]];
    return GC[key]=latG(P,seg||64,ax); }
  function ring(ro,ri,h,c,mat,ax,seg){ return new THREE.Mesh(ringG(ro,ri,h,c,ax,seg),mat); }
  // rounded, bevelled box: w (x) by h (y) by d (z), corners rounded in the plane normal to ax ('z' default, or 'y')
  function rboxG(w,h,d,r,ax){ var key=['rb',w,h,d,r,ax].join(); if(GC[key]) return GC[key];
    var A=w, B=ax==='y'?d:h, T=ax==='y'?h:d, b=Math.min(r*0.6,T/4,0.04), x=-A/2+b, y=-B/2+b, W=A-2*b, D=B-2*b, rr=Math.max(Math.min(r-b,W/2,D/2),0.002), s=new THREE.Shape();
    s.moveTo(x+rr,y); s.lineTo(x+W-rr,y); s.quadraticCurveTo(x+W,y,x+W,y+rr); s.lineTo(x+W,y+D-rr); s.quadraticCurveTo(x+W,y+D,x+W-rr,y+D);
    s.lineTo(x+rr,y+D); s.quadraticCurveTo(x,y+D,x,y+D-rr); s.lineTo(x,y+rr); s.quadraticCurveTo(x,y,x+rr,y);
    var g=new THREE.ExtrudeGeometry(s,{depth:Math.max(T-2*b,0.001),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:5});
    g.translate(0,0,-(T-2*b)/2); if(ax==='y') g.rotateX(-PI/2); return GC[key]=g; }
  function rbox(w,h,d,r,mat,ax){ return new THREE.Mesh(rboxG(w,h,d,r,ax),mat); }
  var HEX=new THREE.CylinderGeometry(1,1,0.004,6);
  // socket head cap screw, axis along +ax, head base at origin
  function screw(r,ax){ var o=new THREE.Group(), g=new THREE.Group(); o.add(g); var h=r*0.85;
    var head=ring(r,0,h,r*0.18,M.steel,'y',28); head.position.y=h/2; g.add(head);
    var s=new THREE.Mesh(HEX,M.socket); s.scale.set(r*0.45,1,r*0.45); s.position.y=h+0.0021; g.add(s);
    if(ax==='z') g.rotation.x=PI/2; else if(ax==='-z') g.rotation.x=-PI/2; else if(ax==='x') g.rotation.z=-PI/2; else if(ax==='-x') g.rotation.z=PI/2; else if(ax==='-y') g.rotation.x=PI; return o; }
  function nut(r,mat){ var g=new THREE.CylinderGeometry(r,r,r*0.8,6); return new THREE.Mesh(g,mat||M.steel); }
  function cable(pts,r,mat){ return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(function(p){ return new THREE.Vector3(p[0],p[1],p[2]); })),72,r,10,false),mat||M.rubber); }
  function ringAt(parent,n,r,z,make,off){ for(var i=0;i<n;i++){ var a=i/n*PI2+(off||0), m=make(a,i); m.position.set(Math.cos(a)*r,Math.sin(a)*r,z); m.rotation.z=a; parent.add(m);} }
  function glowSprite(scale){
    var c=document.createElement('canvas'); c.width=c.height=256; var g=c.getContext('2d'), rg=g.createRadialGradient(128,128,0,128,128,128);
    rg.addColorStop(0,'rgba(170,228,255,.95)'); rg.addColorStop(.25,'rgba(42,168,232,.45)'); rg.addColorStop(.6,'rgba(42,168,232,.12)'); rg.addColorStop(1,'rgba(42,168,232,0)');
    g.fillStyle=rg; g.fillRect(0,0,256,256);
    var s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false,transparent:true})); s.scale.setScalar(scale); return s;
  }
  // gear outline from a smooth polar tooth function (rounded tips and roots)
  function toothF(phi){ var c=Math.cos(phi); return Math.pow(Math.min(Math.max((c+0.1)*1.5,0),1),0.75); }
  function gearShape(teeth,rO,rR,hole){ var s=new THREE.Shape(), n=teeth*14;
    for(var i=0;i<n;i++){ var a=i/n*PI2, r=rR+(rO-rR)*toothF(a*teeth); if(i===0) s.moveTo(Math.cos(a)*r,Math.sin(a)*r); else s.lineTo(Math.cos(a)*r,Math.sin(a)*r); }
    s.closePath(); if(hole){ var h=new THREE.Path(); h.absarc(0,0,hole,0,PI2,true); s.holes.push(h); } return s; }
  function gear(teeth,rO,rR,depth,mat,hole){
    var g=new THREE.ExtrudeGeometry(gearShape(teeth,rO,rR,hole),{depth:depth,bevelEnabled:true,bevelThickness:0.025,bevelSize:0.018,bevelSegments:2,curveSegments:16});
    g.translate(0,0,-depth/2); return new THREE.Mesh(g,mat); }
  function ringGear(teeth,rIn,rOut,toothD,depth,mat){
    var s=new THREE.Shape(); s.absarc(0,0,rOut,0,PI2,false); var h=new THREE.Path(), n=teeth*14;
    for(var i=n;i>0;i--){ var a=i/n*PI2, r=rIn+toothD*(1-toothF(a*teeth+PI)); if(i===n) h.moveTo(Math.cos(a)*r,Math.sin(a)*r); else h.lineTo(Math.cos(a)*r,Math.sin(a)*r); }
    h.closePath(); s.holes.push(h);
    var g=new THREE.ExtrudeGeometry(s,{depth:depth,bevelEnabled:true,bevelThickness:0.025,bevelSize:0.018,bevelSegments:2,curveSegments:64});
    g.translate(0,0,-depth/2); return new THREE.Mesh(g,mat); }
  function bearing(ro,ri,w,n,ax){ var g=new THREE.Group(), mid=(ro+ri)/2, t=(ro-ri)*0.28;
    g.add(ring(ro,mid+t*0.6,w,0.012,M.silver,ax)); g.add(ring(mid-t*0.6,ri,w,0.012,M.silver,ax));
    var bg=new THREE.SphereGeometry(t*0.95,16,12); for(var i=0;i<n;i++){ var a=i/n*PI2, b=new THREE.Mesh(bg,M.silver);
      if(ax==='x') b.position.set(0,Math.cos(a)*mid,Math.sin(a)*mid); else if(ax==='y') b.position.set(Math.cos(a)*mid,0,Math.sin(a)*mid); else b.position.set(Math.cos(a)*mid,Math.sin(a)*mid,0); g.add(b); }
    return g; }
  function part(root,dir,dist,spin){ var g=new THREE.Group(); root.add(g); return {g:g,dir:dir.clone().normalize(),dist:dist,spin:spin||null,base:new THREE.Vector3()}; }
  var V=function(x,y,z){ return new THREE.Vector3(x,y,z); };

  /* ---------- the six machines ---------- */
  var BUILD=[
    function core(root){ // power core, explodes along z
      var P=[], L, i;
      // back housing: turned, finned, with cable glands
      L=part(root,V(0,0,-1),2.0); L.g.position.z=-0.45; P.push(L);
      L.g.add(lat([[0,-0.18],[1.98,-0.18,1],[2.1,-0.12,1],[2.1,0.12,1],[2.04,0.18,1],[1.8,0.18,1],[1.76,0.12,1],[1.36,0.12,1],[1.32,0.16,1],[0,0.16]],128,M.aluD,'z'));
      L.g.add(lat([[0,-0.26],[0.9,-0.26,1],[0.98,-0.18,1],[0,-0.18]],64,M.alu,'z'));
      ringAt(L.g,40,2.24,0,function(){ return rbox(0.32,0.06,0.3,0.03,M.aluD); });
      ringAt(L.g,8,1.93,0.18,function(){ return screw(0.065,'z'); },PI/8);
      [-0.42,0.42].forEach(function(da){ var a=-PI/2+da, cx=Math.cos(a)*2.3, cy=Math.sin(a)*2.3;
        var gl=new THREE.Group(); gl.add(ring(0.14,0,0.12,0.02,M.alu,'y',6)); var dome=lat([[0.11,0.06],[0.12,0.1,1],[0.1,0.2,1],[0.08,0.24],[0,0.24]],24,M.rubber,'y'); gl.add(dome);
        gl.position.set(Math.cos(a)*2.12,Math.sin(a)*2.12,0); gl.rotation.z=a-PI/2; L.g.add(gl);
        L.g.add(cable([[cx,cy,0],[cx*1.08,cy*1.08-0.1,-0.1],[cx*1.15,-2.95,-0.9],[cx*1.2,-3.15,-2.2]],0.07)); });
      // coil ring: laminated core, wound copper bundles, clamps (turns with scroll)
      L=part(root,V(0,0,-1),1.0,{axis:'z',k:0.9}); L.g.position.z=-0.06; P.push(L);
      L.g.add(new THREE.Mesh(new THREE.TorusGeometry(1.6,0.13,20,140),M.lam));
      var arc=0.5, cg=new THREE.TorusGeometry(1.6,0.2,20,40,arc);
      for(i=0;i<10;i++){ var a0=i/10*PI2, c=new THREE.Mesh(cg,M.wire); c.rotation.z=a0-arc/2; L.g.add(c); }
      ringAt(L.g,10,1.6,0,function(){ var gg=new THREE.Group(); gg.add(rbox(0.5,0.25,0.5,0.05,M.alu)); var s=screw(0.045,'z'); s.position.z=0.25; gg.add(s); return gg; },PI/10);
      // spoked frame (counter-rotates)
      L=part(root,V(0,0,1),0.05,{axis:'z',k:-1.2}); L.g.position.z=0.05; P.push(L);
      L.g.add(ring(1.22,1.06,0.18,0.03,M.alu,'z',128)); L.g.add(ring(0.62,0.5,0.16,0.025,M.alu,'z',96));
      ringAt(L.g,6,0.84,0,function(){ return rbox(0.5,0.13,0.13,0.04,M.aluD); });
      ringAt(L.g,6,1.14,0.09,function(){ return screw(0.035,'z'); });
      // reactor cup and glowing core
      L=part(root,V(0,0,1),1.5); L.g.position.z=-0.02; P.push(L);
      L.g.add(lat([[0,-0.2],[0.5,-0.2,1],[0.52,-0.18,1],[0.52,0.06,1],[0.5,0.08,1],[0.45,0.08,1],[0.44,-0.1,1],[0,-0.1]],96,M.aluD,'z'));
      L.g.add(mesh(cylZ(0.42,0.42,0.14,64),M.hot)); ringAt(L.g,10,0.66,0,function(){ return rbox(0.13,0.2,0.08,0.03,M.glow); }); L.g.add(glowSprite(2.6));
      // lens in a thin frame
      L=part(root,V(0,0,1),0.9); L.g.position.z=0.2; P.push(L);
      L.g.add(mesh(cylZ(1.1,1.1,0.04,96),M.glass)); L.g.add(ring(1.16,1.06,0.07,0.015,M.alu,'z',128)); L.g.add(new THREE.Mesh(new THREE.TorusGeometry(1.07,0.012,8,128),M.glow));
      // front bezel: knurled edge, engraved ring
      L=part(root,V(0,0,1),2.2,{axis:'z',k:0.3}); L.g.position.z=0.12; P.push(L);
      L.g.add(lat([[1.78,-0.1,1],[2.18,-0.1,1],[2.22,-0.06,1],[2.22,0.08,1],[2.16,0.14,1],[1.88,0.14,1],[1.82,0.1,1],[1.78,0.1,1],[1.78,-0.1]],160,M.alu,'z'));
      L.g.add(lat([[2.225,-0.05],[2.225,0.07]],160,M.knurl,'z'));
      var eng=new THREE.Mesh(new THREE.RingGeometry(1.9,2.14,160),decal(arcText('IEEE STUDENT BRANCH    NUST COLLEGE OF E&ME    RAWALPINDI    STB 601211    ',2.03/2.14,20,'rgba(40,48,58,.85)')));
      eng.position.z=0.1405; L.g.add(eng);
      return {parts:P, camA:V(0,0.2,9.4), camB:V(6.6,2.6,6.8), look:V(0,0,0), idle:function(){}};
    },
    function gearbox(root){ // planetary gearbox, explodes along z, gears turn with scroll
      var P=[], L, i;
      L=part(root,V(0,0,-1),2.2); L.g.position.z=-0.55; P.push(L); // back case and square mounting flange
      L.g.add(lat([[0,-0.16],[2.02,-0.16,1],[2.15,-0.08,1],[2.15,0.15,1],[1.8,0.15,1],[1.76,0.1,1],[0.36,0.1,1],[0.34,0.15,1],[0,0.15]],128,M.aluD,'z'));
      var fl=rbox(4.3,4.3,0.12,0.35,M.alu); fl.position.z=-0.24; L.g.add(fl);
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(q){ var s=screw(0.11,'-z'); s.position.set(q[0]*1.78,q[1]*1.78,-0.3); L.g.add(s); var w=ring(0.17,0.08,0.03,0.008,M.steel,'z'); w.position.set(q[0]*1.78,q[1]*1.78,-0.315); L.g.add(w); });
      ringAt(L.g,12,2.1,-0.02,function(){ return rbox(0.16,0.08,0.22,0.03,M.aluD); },PI/12);
      L.g.add(lat([[0,-1.4],[0.22,-1.4,1],[0.26,-1.36,1],[0.26,-0.2,1],[0.3,-0.16,1],[0,-0.16]],48,M.steel,'z'));
      var key=rbox(0.08,0.06,0.5,0.015,M.brass); key.position.set(0,0.27,-1.0); L.g.add(key);
      L=part(root,V(0,0,-1),1.1); L.g.position.z=-0.25; P.push(L); var carrier=L; // carrier with pins and clips
      var cs=new THREE.Shape(); for(i=0;i<3;i++){ var a=i/3*PI2+PI/2, x=Math.cos(a)*1.25, y=Math.sin(a)*1.25; if(i===0) cs.moveTo(x,y); else cs.lineTo(x,y); } cs.closePath();
      var ch=new THREE.Path(); ch.absarc(0,0,0.24,0,PI2,true); cs.holes.push(ch);
      var cgeo=new THREE.ExtrudeGeometry(cs,{depth:0.12,bevelEnabled:true,bevelThickness:0.04,bevelSize:0.2,bevelSegments:5,curveSegments:24}); cgeo.translate(0,0,-0.06); L.g.add(new THREE.Mesh(cgeo,M.steel));
      for(i=0;i<3;i++){ var a2=i/3*PI2+PI/2; var pin=lat([[0,-0.08],[0.075,-0.08,1],[0.08,-0.07,1],[0.08,0.62,1],[0.07,0.64],[0,0.64]],24,M.silver,'z'); pin.position.set(Math.cos(a2)*1.05,Math.sin(a2)*1.05,0); L.g.add(pin);
        var clip=new THREE.Mesh(new THREE.TorusGeometry(0.085,0.012,6,24),M.black); clip.position.set(Math.cos(a2)*1.05,Math.sin(a2)*1.05,0.56); L.g.add(clip); }
      L=part(root,V(0,0,0),0); L.g.position.z=0.1; P.push(L); // ring gear stays
      L.g.add(ringGear(36,1.62,2.05,0.13,0.42,M.aluD)); L.g.add(new THREE.Mesh(new THREE.TorusGeometry(2.06,0.035,10,128),M.glow));
      ringAt(L.g,8,1.86,0.215,function(){ return screw(0.06,'z'); },PI/8);
      var planets=[];
      for(i=0;i<3;i++){ var ang=i/3*PI2+PI/2; L=part(root,V(Math.cos(ang)*0.35,Math.sin(ang)*0.35,1),1.3+i*0.15); L.g.position.z=0.1; P.push(L);
        var pg=new THREE.Group(); pg.add(gear(14,0.56,0.46,0.4,M.brass,0.13)); pg.add(ring(0.13,0.09,0.42,0.012,M.silver,'z',32));
        pg.add(bearing(0.125,0.09,0.36,12,'z')); pg.position.set(Math.cos(ang)*1.05,Math.sin(ang)*1.05,0); L.g.add(pg); planets.push(pg); }
      L=part(root,V(0,0,1),2.0); L.g.position.z=0.1; P.push(L); // sun gear and input shaft
      var sun=gear(16,0.52,0.41,0.46,M.silver,0.15); L.g.add(sun);
      L.g.add(lat([[0,-0.2],[0.15,-0.2,1],[0.15,1.0,1],[0.12,1.04,1],[0,1.04]],32,M.steel,'z'));
      var sk=rbox(0.06,0.05,0.3,0.01,M.brass); sk.position.set(0,0.16,0.8); L.g.add(sk);
      L=part(root,V(0,0,1),3.0); L.g.position.z=0.5; P.push(L); // front cover with seal, bearing and screws
      L.g.add(lat([[0.52,-0.08,1],[1.98,-0.08,1],[2.06,0,1],[2.06,0.06,1],[1.98,0.12,1],[0.7,0.12,1],[0.62,0.2,1],[0.52,0.2,1],[0.52,-0.08]],128,M.alu,'z'));
      L.g.add(bearing(0.5,0.18,0.16,12,'z')); var seal=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.05,12,64),M.rubber); seal.position.z=0.17; L.g.add(seal);
      ringAt(L.g,8,1.82,0.12,function(){ return screw(0.07,'z'); });
      return {parts:P, camA:V(3.4,2.2,8.4), camB:V(6.4,3.2,6.6), look:V(0,0,0),
        idle:function(t,e,p){ var th=p*PI*4+t*0.15; sun.rotation.z=th*2.4; planets.forEach(function(g){ g.rotation.z=-th*2.0; }); carrier.g.rotation.z=th*0.5;
          planets.forEach(function(g,i){ var a=i/3*PI2+PI/2+th*0.5; g.position.set(Math.cos(a)*1.05,Math.sin(a)*1.05,0); }); }};
    },
    function board(root){ // microcontroller board, parts lift in +y
      var P=[], L, i; root.scale.setScalar(0.86);
      L=part(root,V(0,-1,0),0.4); P.push(L);
      var top=M.pcb, bot=phys({color:0x02122a,roughness:0.6,metalness:0,envMapIntensity:0.4});
      L.g.add(new THREE.Mesh(new THREE.BoxGeometry(BW,0.1,BD),[M.fr4,M.fr4,top,bot,M.fr4,M.fr4]));
      var res=new THREE.BoxGeometry(0.09,0.045,0.06), endG=new THREE.BoxGeometry(0.025,0.05,0.064);
      PASS.forEach(function(p,k){ var g=new THREE.Group(); g.position.set(p[0],0.075,p[1]); g.rotation.y=p[2]?PI/2:0;
        g.add(mesh(res,k%3?M.chip:M.ceramic)); g.add(mesh(endG,M.silver,-0.055,0,0)); g.add(mesh(endG,M.silver,0.055,0,0)); L.g.add(g); });
      var reg=new THREE.Group(); reg.position.set(-1.35,0.09,-0.6); reg.add(rbox(0.3,0.08,0.22,0.02,M.chip)); reg.add(mesh(new THREE.BoxGeometry(0.22,0.012,0.12),M.silver,0,-0.03,-0.16)); L.g.add(reg);
      [[-2.0,-1.2],[2.0,-1.2],[-2.0,1.2],[2.0,1.2]].forEach(function(q){ var s=ring(0.14,0.085,0.012,0.004,M.gold,'y',32); s.position.set(q[0],0.056,q[1]); L.g.add(s); });
      function lift(h,spin){ var p=part(root,V(0,1,0),h*0.55,spin); P.push(p); return p.g; }
      // U1: QFP with laser-etched label and gull-wing leads
      var mcu=lift(2.4,{axis:'y',k:0.6}); mcu.position.set(-0.2,0,-0.05);
      var lab=label(256,256,'#17191c',function(g){ g.fillStyle='#6d737a'; g.font='700 34px Arial, Helvetica, sans-serif'; g.fillText('CEME32',40,110); g.font='600 22px Arial, Helvetica, sans-serif'; g.fillText('S3  2627  A1',40,150); g.beginPath(); g.arc(46,52,10,0,PI2); g.fill(); });
      var chipTop=phys({map:lab,roughness:0.6,metalness:0.05,envMapIntensity:0.5});
      mcu.add(mesh(new THREE.BoxGeometry(1.0,0.12,1.0),[M.chip,M.chip,chipTop,M.chip,M.chip,M.chip],0,0.12,0));
      var lead=new THREE.BoxGeometry(0.04,0.025,0.16);
      for(i=0;i<10;i++){ var o=-0.42+i*0.093; [[o,0.58],[o,-0.58]].forEach(function(q){ mcu.add(mesh(lead,M.silver,q[0],0.075,q[1])); });
        [[0.58,o],[-0.58,o]].forEach(function(q){ var m=mesh(lead,M.silver,q[0],0.075,q[1]); m.rotation.y=PI/2; mcu.add(m); }); }
      // U2: radio module, shield can lifts higher than the module
      var mod=lift(1.6); mod.add(mesh(new THREE.BoxGeometry(0.9,0.04,0.72),[M.fr4,M.fr4,phys({color:0x123b2c,roughness:0.5}),M.fr4,M.fr4,M.fr4],1.45,0.075,-0.56));
      mod.add(mesh(new THREE.BoxGeometry(0.34,0.06,0.34),M.chip,1.35,0.12,-0.56)); mod.add(mesh(new THREE.BoxGeometry(0.14,0.05,0.1),M.silver,1.62,0.11,-0.7));
      var shield=lift(2.6,{axis:'y',k:-0.4}); var stamp=label(256,200,'#c9ced3',function(g){ g.fillStyle='#7d858d'; g.font='700 30px Arial, Helvetica, sans-serif'; g.fillText('IEEE',30,80); g.font='600 20px Arial, Helvetica, sans-serif'; g.fillText('2.4 GHz  RF',30,120); g.fillText('CEME',30,150); });
      var sh=new THREE.Mesh(new THREE.BoxGeometry(0.82,0.14,0.64),[M.silver,M.silver,phys({map:stamp,metalness:1,roughness:0.3,roughnessMap:TX.brush}),M.silver,M.silver,M.silver]); sh.position.set(1.45,0.19,-0.56); shield.add(sh);
      // J1: USB C
      var usb=lift(1.2); var uc=rbox(0.55,0.2,0.36,0.09,M.silver,'z'); uc.rotation.y=PI/2; uc.position.set(-1.98,0.16,-0.1); usb.add(uc); var uh=rbox(0.5,0.12,0.28,0.06,M.socket,'z'); uh.rotation.y=PI/2; uh.position.set(-2.06,0.16,-0.1); usb.add(uh);
      // J2, J3: pin headers
      function header(n,x0,z,h){ var g=lift(h); for(var j=0;j<n;j++){ var b=rbox(0.18,0.16,0.18,0.02,M.plastic); b.position.set(x0+j*0.19,0.13,z); g.add(b); g.add(mesh(new THREE.BoxGeometry(0.045,0.5,0.045),M.gold,x0+j*0.19,0.3,z)); } }
      header(16,-1.42,1.15,1.5); header(12,-1.4,-1.18,1.3);
      // electrolytic capacitors with scored tops
      var caps=lift(2.0,{axis:'y',k:0.8}); var capTop=label(128,128,'#c7ccd1',function(g){ g.strokeStyle='#6d747b'; g.lineWidth=6; g.beginPath(); g.moveTo(64,20); g.lineTo(64,108); g.moveTo(20,64); g.lineTo(108,64); g.stroke(); });
      var sleeve=label(256,128,'#173c6a',function(g){ g.fillStyle='#c9d4e2'; g.fillRect(0,0,40,128); g.fillStyle='#173c6a'; g.font='700 26px Arial, Helvetica, sans-serif'; g.fillText('-',10,70); g.fillStyle='#c9d4e2'; g.font='600 20px Arial, Helvetica, sans-serif'; g.fillText('100uF 16V',70,72); });
      [[-1.45,0.55],[-1.15,0.6]].forEach(function(q){ var cyl=new THREE.CylinderGeometry(0.13,0.13,0.42,40,1,false); var c=new THREE.Mesh(cyl,[phys({map:sleeve,roughness:0.35,clearcoat:0.5}),phys({map:capTop,metalness:1,roughness:0.3}),M.dark]); c.position.set(q[0],0.26,q[1]); caps.add(c); });
      // crystal, sensor, buttons, LEDs
      var xt=lift(1.0); xt.add(rbox(0.36,0.1,0.16,0.06,M.silver,'y')); xt.children[0].position.set(0.65,0.11,0.3);
      var sens=lift(2.2,{axis:'y',k:-0.7}); sens.add(mesh(new THREE.BoxGeometry(0.42,0.08,0.42),M.chip,0.75,0.1,0.75)); var port=ring(0.07,0,0.012,0.003,M.silver,'y',24); port.position.set(0.75,0.145,0.75); sens.add(port);
      var btn=lift(1.8); [1.35,1.8].forEach(function(x){ btn.add(rbox(0.24,0.08,0.24,0.02,M.silver,'y')); btn.children[btn.children.length-1].position.set(x,0.09,0.16); var a=ring(0.065,0,0.06,0.012,M.plastic,'y',24); a.position.set(x,0.16,0.16); btn.add(a); });
      var leds=lift(2.8); var ledG=new THREE.BoxGeometry(0.12,0.06,0.08); [1.35,1.55,1.75].forEach(function(x){ leds.add(mesh(ledG,M.glow,x,0.09,0.55)); });
      return {parts:P, camA:V(3.4,4.4,5.2), camB:V(4.6,3.4,5.0), look:V(0,0.1,0), idle:function(){} };
    },
    function drone(root){ // quadcopter: carbon arms out, motors and props up
      var P=[], L, props=[], i; root.scale.setScalar(0.8);
      function bladeG(len){ var s=new THREE.Shape(); s.moveTo(0.05,-0.05); s.bezierCurveTo(len*0.3,-0.12,len*0.75,-0.1,len,-0.03); s.quadraticCurveTo(len*1.03,0.02,len*0.95,0.05); s.bezierCurveTo(len*0.7,0.08,len*0.3,0.1,0.05,0.05); s.closePath();
        var g=new THREE.ExtrudeGeometry(s,{depth:0.012,bevelEnabled:true,bevelThickness:0.006,bevelSize:0.006,bevelSegments:2,curveSegments:24}), p=g.attributes.position;
        for(var j=0;j<p.count;j++){ var x=p.getX(j), y=p.getY(j), z=p.getZ(j), a=0.55*(1-x/len)+0.12, c=Math.cos(a), sn=Math.sin(a); p.setXYZ(j,x,y*c-z*sn,y*sn+z*c); }
        g.computeVertexNormals(); g.rotateX(-PI/2); return g; }
      var BL=bladeG(0.78), propM=phys({color:0x1d2632,metalness:0,roughness:0.32,clearcoat:0.7,clearcoatRoughness:0.15,envMapIntensity:0.9});
      // body: carbon bottom plate, blue anodised standoffs, flight stack
      L=part(root,V(0,0,0),0); P.push(L);
      L.g.add(rbox(1.5,0.06,1.3,0.18,M.cf,'y'));
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(q){ var so=ring(0.05,0,0.36,0.01,M.ano,'y',6); so.position.set(q[0]*0.6,0.21,q[1]*0.5); L.g.add(so); });
      var esc=mesh(new THREE.BoxGeometry(0.62,0.04,0.62),[M.fr4,M.fr4,M.pcb,M.fr4,M.fr4,M.fr4],0,0.1,0); L.g.add(esc);
      for(i=0;i<4;i++) L.g.add(mesh(new THREE.BoxGeometry(0.1,0.05,0.1),M.chip,(i%2?0.17:-0.17),0.14,(i<2?0.17:-0.17)));
      L.g.add(cable([[0,0.06,-0.55],[0,0.4,-0.75],[0,1.05,-0.8]],0.022,M.rubber)); var tip=ring(0.05,0,0.14,0.01,M.plastic,'y',16); tip.position.set(0,1.1,-0.8); L.g.add(tip);
      // top plate and GPS puck lift off
      var canopy=part(root,V(0,1,0),0.9); P.push(canopy);
      var tp=rbox(1.4,0.05,1.2,0.16,M.cf,'y'); tp.position.y=0.42; canopy.g.add(tp);
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(q){ var s=screw(0.045,'y'); s.position.set(q[0]*0.6,0.445,q[1]*0.5); canopy.g.add(s); });
      var puck=lat([[0,0],[0.42,0,1],[0.44,0.03,1],[0.4,0.12,1],[0.3,0.17],[0,0.18]],64,M.white,'y'); puck.position.y=0.445; canopy.g.add(puck);
      var pr0=new THREE.Mesh(new THREE.TorusGeometry(0.43,0.012,8,64),M.glow); pr0.rotation.x=PI/2; pr0.position.y=0.47; canopy.g.add(pr0);
      var fc=part(root,V(0,1,0),0.5); P.push(fc); fc.g.add(mesh(new THREE.BoxGeometry(0.6,0.035,0.6),[M.fr4,M.fr4,M.pcb,M.fr4,M.fr4,M.fr4],0,0.24,0)); fc.g.add(mesh(new THREE.BoxGeometry(0.2,0.05,0.2),M.chip,0,0.28,0));
      // battery with label, strap, XT60 lead
      var bat=part(root,V(0,-1,0),0.7); P.push(bat);
      bat.g.add(rbox(1.05,0.36,0.5,0.08,phys({color:0x1d2228,roughness:0.35,clearcoat:0.6,clearcoatRoughness:0.2}),'z')); bat.g.children[0].position.y=-0.3;
      var bl=label(512,160,'#0b4f80',function(g){ g.fillStyle='#ffffff'; g.font='800 54px Arial, Helvetica, sans-serif'; g.fillText('4S  1500',24,74); g.font='600 26px Arial, Helvetica, sans-serif'; g.fillText('LiPo  14.8V   IEEE CEME',26,124); g.fillStyle='#00b5e2'; g.fillRect(420,30,60,10); });
      var bd=new THREE.Mesh(new THREE.PlaneGeometry(0.86,0.27),decal(bl,{clearcoat:0.6})); bd.position.set(0,-0.3,0.252); bat.g.add(bd);
      [-0.28,0.28].forEach(function(x){ var st=rbox(0.1,0.4,0.56,0.04,M.rubber,'z'); st.position.set(x,-0.3,0); bat.g.add(st); });
      bat.g.add(cable([[0.52,-0.25,0.08],[0.68,-0.2,0.1],[0.72,-0.05,0.25]],0.03,M.red)); bat.g.add(cable([[0.52,-0.25,-0.04],[0.7,-0.2,-0.04],[0.74,-0.05,0.12]],0.03,M.rubber));
      var xt=rbox(0.16,0.1,0.2,0.02,M.yellow,'z'); xt.position.set(0.74,0.0,0.2); bat.g.add(xt);
      // FPV camera in side plates
      var cam=part(root,V(0,-0.3,1),0.7); P.push(cam); var cg=new THREE.Group(); cg.position.set(0,0.0,0.72); cg.rotation.x=-0.3; cam.g.add(cg);
      cg.add(rbox(0.32,0.32,0.3,0.05,M.black,'z')); cg.add(lat([[0,0],[0.12,0,1],[0.12,0.16,1],[0.1,0.18,1],[0.1,0.2],[0,0.2]],40,M.plastic,'z')).position.z=0.15;
      var lens=new THREE.Mesh(new THREE.SphereGeometry(0.095,32,16,0,PI2,0,PI/2),M.glass); lens.rotation.x=PI/2; lens.position.z=0.35; cg.add(lens); cg.add(mesh(cylZ(0.07,0.07,0.01,32),M.glow,0,0,0.33));
      [-0.19,0.19].forEach(function(x){ var sp=rbox(0.03,0.42,0.4,0.06,M.alu,'z'); sp.position.x=x; cg.add(sp); var s=screw(0.035,x>0?'x':'-x'); s.position.x=x+(x>0?0.015:-0.015); cg.add(s); });
      // arms, motors, propellers
      for(i=0;i<4;i++){ var a=PI/4+i*PI/2, dx=Math.cos(a), dz=Math.sin(a);
        var arm=part(root,V(dx,0,dz),0.45); P.push(arm);
        var s=new THREE.Shape(), q=Math.atan2(0.13,-0.22); s.moveTo(0.3,-0.17); s.lineTo(2.08,-0.13); s.absarc(2.3,0,0.255,q-PI2*0+(-PI2),-q,false); s.lineTo(0.3,0.17); s.closePath();
        var h=new THREE.Path(); h.moveTo(0.85,-0.045); h.lineTo(1.65,-0.035); h.absarc(1.65,0,0.035,-PI/2,PI/2,false); h.lineTo(0.85,0.045); h.absarc(0.85,0,0.045,PI/2,PI*1.5,false); s.holes.push(h);
        var ag=new THREE.ExtrudeGeometry(s,{depth:0.04,bevelEnabled:true,bevelThickness:0.012,bevelSize:0.012,bevelSegments:2,curveSegments:24}); ag.translate(0,0,-0.02); ag.rotateX(-PI/2);
        var am=new THREE.Mesh(ag,M.cf); am.rotation.y=-a; arm.g.add(am);
        var wires=new THREE.Group(); wires.rotation.y=-a; arm.g.add(wires); [-0.03,0,0.03].forEach(function(o,k){ wires.add(cable([[2.15,-0.04,o],[1.4,-0.05,o*1.2],[0.5,-0.04,o]],0.014,k===1?M.copper:M.rubber)); });
        var mot=part(root,V(dx*0.8,0.6,dz*0.8),0.85); P.push(mot);
        var mg=new THREE.Group(); mg.position.set(dx*2.3,0.04,dz*2.3); mot.g.add(mg);
        mg.add(lat([[0,0],[0.2,0,1],[0.22,0.02,1],[0.22,0.06,1],[0,0.06]],48,M.alu,'y'));
        var wb=new THREE.TorusGeometry(0.035,0.016,6,12); for(var k=0;k<12;k++){ var wa=k/12*PI2, w=new THREE.Mesh(wb,M.wire); w.position.set(Math.cos(wa)*0.15,0.15,Math.sin(wa)*0.15); w.rotation.y=-wa; w.scale.set(1,1.9,1); mg.add(w); }
        mg.add(lat([[0.235,0.1],[0.245,0.1,1],[0.245,0.3,1],[0.235,0.31]],48,M.black,'y'));
        for(k=0;k<6;k++){ var pa=k/6*PI2, post=rbox(0.06,0.12,0.03,0.01,M.black,'z'); post.position.set(Math.cos(pa)*0.24,0.06+0.0,Math.sin(pa)*0.24); post.rotation.y=-pa+PI/2; mg.add(post); }
        mg.add(lat([[0,0.3],[0.245,0.3,1],[0.235,0.33,1],[0.1,0.36,1],[0,0.36]],48,M.black,'y'));
        var band=new THREE.Mesh(new THREE.TorusGeometry(0.245,0.012,8,48),M.ano); band.rotation.x=PI/2; band.position.y=0.29; mg.add(band);
        mg.add(lat([[0,0.36],[0.035,0.36,1],[0.035,0.5,1],[0,0.5]],16,M.silver,'y'));
        var pr=part(root,V(dx*0.5,1,dz*0.5),1.3); P.push(pr);
        var hub=new THREE.Group(); hub.position.set(dx*2.3,0.45,dz*2.3); pr.g.add(hub);
        hub.add(lat([[0,-0.04],[0.09,-0.04,1],[0.1,-0.02,1],[0.1,0.03,1],[0.08,0.05],[0,0.05]],32,propM,'y'));
        for(k=0;k<3;k++){ var b=new THREE.Mesh(BL,propM); b.rotation.y=k/3*PI2; hub.add(b); }
        var pn=ring(0.06,0,0.08,0.012,M.ano,'y',6); pn.position.y=0.08; hub.add(pn); props.push(hub); }
      return {parts:P, camA:V(4.6,3.8,6.2), camB:V(-4.6,4.6,5.4), look:V(0,0.3,0),
        idle:function(t,e,p){ props.forEach(function(h,i){ h.rotation.y=(i%2?1:-1)*(t*6+p*30); }); }};
    },
    function motor(root){ // three phase motor along x: housing slides off, rotor slides out and spins
      var P=[], L, i;
      L=part(root,V(-1,0,0),1.8); P.push(L); // painted, finned housing with feet, terminal box, nameplate
      L.g.add(lat([[1.06,-1.0,1],[1.12,-0.96,1],[1.12,0.96,1],[1.06,1.0,1],[0.99,1.0,1],[0.99,-1.0,1],[1.06,-1.0]],96,M.paint,'x'));
      ringAt(L.g,28,0,0,function(){ return new THREE.Group(); });
      for(i=0;i<28;i++){ var a=i/28*PI2; if(Math.abs(Math.sin(a)-1)<0.06) continue; var f=rbox(1.86,0.17,0.05,0.03,M.paint,'z'); f.position.set(0,Math.cos(a)*1.2,Math.sin(a)*1.2); f.rotation.x=a; L.g.add(f); }
      [-1,1].forEach(function(s){ var ft=rbox(0.5,0.18,0.36,0.04,M.paint,'z'); ft.position.set(s*0.6,-1.24,0.78); L.g.add(ft); var ft2=ft.clone(); ft2.position.z=-0.78; L.g.add(ft2);
        var lg=rbox(0.44,0.5,0.14,0.04,M.paint,'z'); lg.position.set(s*0.6,-1.02,0.66); L.g.add(lg); var lg2=lg.clone(); lg2.position.z=-0.66; L.g.add(lg2);
        [0.78,-0.78].forEach(function(z){ var sc=screw(0.06,'y'); sc.position.set(s*0.6,-1.15,z); L.g.add(sc); }); });
      var tb=rbox(0.66,0.36,0.62,0.06,M.paint,'z'); tb.position.set(0.15,1.3,0); L.g.add(tb); var lid=rbox(0.72,0.06,0.68,0.06,M.paint,'y'); lid.position.set(0.15,1.5,0); L.g.add(lid);
      [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(q){ var s=screw(0.04,'y'); s.position.set(0.15+q[0]*0.3,1.53,q[1]*0.28); L.g.add(s); });
      var np=label(512,256,'#c5cbd0',function(g){ g.fillStyle='#1f2a35'; g.font='800 46px Arial, Helvetica, sans-serif'; g.fillText('IEEE CEME',28,66); g.font='600 26px Arial, Helvetica, sans-serif'; g.fillText('3 PHASE  INDUCTION MOTOR',28,112); g.fillText('400 V   50 Hz   IP55',28,152); g.fillText('ELECTRICAL  LAB',28,192); g.strokeStyle='#1f2a35'; g.lineWidth=4; g.strokeRect(10,10,492,236); });
      var npm=new THREE.Mesh(new THREE.PlaneGeometry(0.54,0.27),decal(np,{metalness:0.8,roughness:0.35,roughnessMap:TX.brush})); npm.position.set(0.15,1.3,0.316); L.g.add(npm);
      var gl=new THREE.Group(); gl.add(ring(0.09,0,0.12,0.015,M.alu,'y',6)); gl.add(lat([[0.08,0.06],[0.07,0.16,1],[0.05,0.2],[0,0.2]],24,M.rubber,'y')); gl.rotation.x=-PI/2; gl.position.set(0.15,1.3,-0.32); L.g.add(gl);
      L.g.add(cable([[0.15,1.3,-0.5],[0.15,1.25,-0.95],[0.3,-0.6,-1.6],[0.6,-1.32,-2.6]],0.06));
      var eye=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.04,12,32),M.steel); eye.position.set(-0.6,1.36,0); L.g.add(eye);
      L=part(root,V(0,0,0),0); P.push(L); // stator: laminated stack, copper end windings
      var sp=[[0.66,-0.8,1]]; for(i=0;i<=32;i++){ var y=-0.8+i*0.05; sp.push([i%2?0.97:0.985,y]); } sp.push([0.66,0.8,1],[0.66,-0.8]); L.g.add(lat(sp.map(function(p,k){ return k===sp.length-1?p:p; }),96,M.lam,'x'));
      var wind=new THREE.TorusGeometry(0.15,0.065,10,24); for(i=0;i<12;i++){ var a2=i/12*PI2; [-0.86,0.86].forEach(function(x){ var w=mesh(wind,M.wire,x,Math.cos(a2)*0.8,Math.sin(a2)*0.8); w.rotation.x=a2; w.rotation.y=PI/2; L.g.add(w); }); }
      var sg=new THREE.Mesh(new THREE.TorusGeometry(0.98,0.025,8,96).rotateY(PI/2),M.glow); sg.position.x=0.81; L.g.add(sg);
      L=part(root,V(1,0,0),2.4,{axis:'x',k:3}); P.push(L); // rotor: laminated, bars, end rings, shaft with key
      var rp=[[0.17,-0.75,1]]; for(i=0;i<=30;i++) rp.push([i%2?0.6:0.612,-0.75+i*0.05]); rp.push([0.17,0.75,1],[0.17,-0.75]); L.g.add(lat(rp,96,M.lam,'x'));
      [-0.78,0.78].forEach(function(x){ var er=ring(0.62,0.3,0.08,0.015,M.alu,'x',96); er.position.x=x; L.g.add(er); });
      for(i=0;i<18;i++){ var a3=i/18*PI2, bar=rbox(1.5,0.03,0.07,0.01,M.alu,'z'); bar.position.set(0,Math.cos(a3)*0.615,Math.sin(a3)*0.615); bar.rotation.x=a3; L.g.add(bar); }
      L.g.add(lat([[0,-1.7],[0.11,-1.7,1],[0.13,-1.68,1],[0.13,-0.85,1],[0.16,-0.83,1],[0.16,0.85,1],[0.13,0.87,1],[0.13,2.06,1],[0.11,2.08,1],[0,2.08]],40,M.steel,'x')).position.x=0.35;
      var k1=rbox(0.4,0.05,0.06,0.012,M.brass,'z'); k1.position.set(2.1,0.13,0); L.g.add(k1);
      L=part(root,V(1,0,0),3.3); P.push(L); var fb=bearing(0.26,0.14,0.14,10,'x'); fb.position.x=1.25; L.g.add(fb); // front bearing
      L=part(root,V(1,0,0),3.9); P.push(L); // front end shield
      var es=lat([[0.3,-0.12,1],[1.1,-0.12,1],[1.14,-0.08,1],[1.14,0.06,1],[1.08,0.1,1],[0.42,0.14,1],[0.36,0.22,1],[0.3,0.22,1],[0.3,-0.12]],128,M.paint,'x'); es.position.x=1.1; L.g.add(es);
      for(i=0;i<6;i++){ var a4=i/6*PI2, sc=screw(0.07,'x'); sc.position.set(1.2,Math.cos(a4)*0.96,Math.sin(a4)*0.96); L.g.add(sc); }
      L=part(root,V(-1,0,0),3.2,{axis:'x',k:-4}); P.push(L); // rear cooling fan
      L.g.add(lat([[0.12,-0.08,1],[0.24,-0.08,1],[0.24,0.08,1],[0.12,0.08,1],[0.12,-0.08]],32,M.plastic,'x')).position.x=-1.3;
      for(i=0;i<9;i++){ var a5=i/9*PI2, fbl=rbox(0.04,0.72,0.26,0.03,M.plastic,'z'), fg=new THREE.Group(); fbl.position.y=0.6; fbl.rotation.y=0.4; fg.add(fbl); fg.position.x=-1.3; fg.rotation.x=a5; L.g.add(fg); }
      L=part(root,V(-1,0,0),4.2); P.push(L); // fan cowl with a real grille
      var cw=lat([[1.02,0.5,1],[1.12,0.5,1],[1.12,-0.2,1],[1.06,-0.3,1],[0.98,-0.3,1],[1.0,-0.2,1],[1.02,0.5]],128,M.paint,'x'); cw.position.x=-1.32; L.g.add(cw);
      [0.32,0.62,0.92].forEach(function(r){ var rr=new THREE.Mesh(new THREE.TorusGeometry(r,0.025,8,96).rotateY(PI/2),M.paint); rr.position.x=-1.6; L.g.add(rr); });
      for(i=0;i<20;i++){ var a6=i/20*PI2, rib=rbox(0.05,0.84,0.035,0.012,M.paint,'z'), rg=new THREE.Group(); rib.position.y=0.62; rg.add(rib); rg.position.x=-1.6; rg.rotation.x=a6; L.g.add(rg); }
      L.g.add(ring(0.22,0,0.06,0.015,M.paint,'x',48)).position.x=-1.6;
      return {parts:P, camA:V(3.4,2.4,6.4), camB:V(1.4,3.0,8.6), look:V(0.2,0,0), idle:function(){} };
    },
    function dish(root){ // antenna dish: panels, ribs, corrugated feed, pulsing signal
      var P=[], L, rings=[], i; root.scale.setScalar(0.72); root.position.y=0.3;
      function tilted(g){ var t=new THREE.Group(); t.rotation.x=-0.55; t.position.y=0.6; g.add(t); return t; }
      L=part(root,V(0,-1,0),1.6); P.push(L); // pedestal with anchor nuts and azimuth ring
      L.g.add(lat([[0,-2.15],[1.2,-2.15,1],[1.22,-2.12,1],[1.22,-1.97,1],[1.18,-1.94,1],[0.5,-1.86,1],[0.36,-1.7],[0.3,-0.5,1],[0.46,-0.44,1],[0.46,-0.3,1],[0,-0.3]],96,M.white,'y'));
      for(i=0;i<8;i++){ var a=i/8*PI2+PI/8, n=nut(0.09); n.position.set(Math.cos(a)*1.0,-1.91,Math.sin(a)*1.0); L.g.add(n); L.g.add(mesh(new THREE.CylinderGeometry(0.035,0.035,0.16,12),M.steel,Math.cos(a)*1.0,-1.86,Math.sin(a)*1.0)); }
      var az=ring(0.62,0.3,0.1,0.02,M.alu,'y',96); az.position.y=-0.3; L.g.add(az); for(i=0;i<10;i++){ var a1=i/10*PI2, s=screw(0.04,'y'); s.position.set(Math.cos(a1)*0.52,-0.25,Math.sin(a1)*0.52); L.g.add(s); }
      L=part(root,V(0,-0.4,0),0.7); P.push(L); // yoke and elevation pivots
      L.g.add(rbox(1.5,0.2,0.62,0.06,M.steel,'z')).position.y=-0.18;
      [-0.68,0.68].forEach(function(x){ var arm=rbox(0.16,1.1,0.46,0.06,M.steel,'z'); arm.position.set(x,0.33,0); L.g.add(arm);
        var pv=ring(0.2,0,0.08,0.02,M.alu,x>0?'x':'-x',48); pv.position.set(x+(x>0?0.12:-0.12),0.62,0); L.g.add(pv); for(var k=0;k<4;k++){ var ka=k/4*PI2+PI/4, s=screw(0.03,x>0?'x':'-x'); s.position.set(x+(x>0?0.16:-0.16),0.62+Math.cos(ka)*0.12,Math.sin(ka)*0.12); L.g.add(s); } });
      L.g.add(lat([[0,0],[0.06,0,1],[0.06,0.9,1],[0,0.9]],24,M.silver,'y')).position.set(0,-0.08,-0.2); L.g.children[L.g.children.length-1].rotation.x=-0.5;
      L=part(root,V(0,0.4,-1),1.1,{axis:'zl',k:0.6}); P.push(L); // reflector with panel seams, rolled rim, back ribs
      var dt=tilted(L.g), pts=[], f=1.9; for(i=0;i<=28;i++){ var r=i/28*2.3; pts.push(new THREE.Vector2(Math.max(r,0.0005), r*r/(4*f))); }
      var dg=new THREE.LatheGeometry(pts,128); dg.rotateX(PI/2); dt.add(new THREE.Mesh(dg,M.dishM));
      var rim=new THREE.Mesh(new THREE.TorusGeometry(2.3,0.055,14,160),M.white); rim.position.z=2.3*2.3/(4*f); dt.add(rim);
      for(i=0;i<8;i++){ var ra=i/8*PI2, rib=rbox(1.9,0.08,0.18,0.03,M.steel,'z'), rgp=new THREE.Group(); rib.position.set(1.1,0,0.24-0.18); rib.rotation.y=-0.3; rgp.add(rib); rgp.rotation.z=ra; rgp.position.z=-0.04; dt.add(rgp); }
      dt.add(ring(0.42,0,0.2,0.04,M.steel,'z',64)).position.z=-0.08;
      L=part(root,V(0,0.5,1),1.2); P.push(L); // feed struts with brackets
      var st=tilted(L.g);
      for(i=0;i<3;i++){ var sa=i/3*PI2+PI/2, x=Math.cos(sa)*2.1, y=Math.sin(sa)*2.1, z0=2.1*2.1/(4*f);
        var len=Math.hypot(x,y,1.9-z0), sm=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,len,12),M.steel); sm.position.set(x/2,y/2,(z0+1.9)/2); sm.lookAt(0,0,1.9); sm.rotateX(PI/2); st.add(sm);
        var br=rbox(0.14,0.1,0.12,0.02,M.alu,'z'); br.position.set(x,y,z0); st.add(br); }
      st.add(cable([[0,2.1,2.1*2.1/(4*f)+0.05],[0,1.2,1.4],[0,0.5,1.75],[0.1,0.18,1.9]],0.03));
      L=part(root,V(0,0.6,1),2.2); P.push(L); // corrugated feed horn and LNB
      var ft=tilted(L.g), hp=[[0.1,-0.35,1]]; for(i=0;i<=8;i++) hp.push([0.12+i*0.022+(i%2?0.025:0),-0.33+i*0.07]); hp.push([0.32,0.26,1],[0.28,0.28,1],[0.1,0.0]);
      var horn=lat(hp,64,M.alu,'-z'); horn.position.z=1.95; ft.add(horn);
      var lnb=rbox(0.3,0.3,0.42,0.06,M.white,'z'); lnb.position.z=2.42; ft.add(lnb);
      var ll=label(256,128,'#e9edf0',function(g){ g.fillStyle='#0b4f80'; g.font='800 40px Arial, Helvetica, sans-serif'; g.fillText('LNB',24,60); g.font='600 20px Arial, Helvetica, sans-serif'; g.fillStyle='#3d4a57'; g.fillText('Ku BAND',24,96); });
      var lm=new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.17),decal(ll)); lm.position.set(0.151,0,2.42); lm.rotation.y=PI/2; ft.add(lm);
      ft.add(mesh(cylZ(0.11,0.11,0.02,32),M.glow,0,0,1.64)); var fgl=glowSprite(1.2); fgl.position.z=1.7; ft.add(fgl);
      for(i=0;i<3;i++){ var rg=new THREE.Mesh(new THREE.TorusGeometry(1,0.02,8,96),new THREE.MeshBasicMaterial({color:0x1e9be0,transparent:true,opacity:0.6,depthWrite:false})); rg.position.z=2.2; ft.add(rg); rings.push(rg); }
      return {parts:P, camA:V(5.6,1.8,8.2), camB:V(-4.8,3.0,8.4), look:V(0,0.2,0),
        idle:function(t,e,p){ rings.forEach(function(r,i){ var k=((t*0.35+i/3+p)%1); r.scale.setScalar(0.4+k*2.4); r.position.z=1.6-k*2.4; r.material.opacity=(1-k)*0.55; }); }};
    }
  ];
  }

  function smooth(a,b,x){ var t=Math.min(Math.max((x-a)/(b-a),0),1); return t*t*(3-2*t); }
  var aoTex=null;
  if(THREE){ try{ canvas=document.createElement('canvas'); renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,preserveDrawingBuffer:forceP!==null});
      renderer.setPixelRatio(Q.pr()); renderer.setClearColor(0xffffff,0); renderer.outputEncoding=THREE.sRGBEncoding;
      renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=0.88;
      renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate=false;
      ENV=studio(renderer); camera=new THREE.PerspectiveCamera(36,1,0.1,100);
      var ac=document.createElement('canvas'); ac.width=ac.height=256; var ag=ac.getContext('2d'), rg=ag.createRadialGradient(128,128,0,128,128,128);
      rg.addColorStop(0,'rgba(10,25,40,.55)'); rg.addColorStop(.45,'rgba(10,25,40,.22)'); rg.addColorStop(1,'rgba(10,25,40,0)'); ag.fillStyle=rg; ag.fillRect(0,0,256,256); aoTex=new THREE.CanvasTexture(ac);
    }catch(e){ renderer=null; } }
  function getScene(i){ if(scenes[i]) return scenes[i];
    var sc=new THREE.Scene(); sc.environment=ENV; var key=lights(sc), root=new THREE.Group(); sc.add(root);
    var def=BUILD[i](root); def.parts.forEach(function(p,k){ p.base=p.g.position.clone(); p.k=def.parts.length>1?k/(def.parts.length-1):0; });
    root.traverse(function(o){ if(o.isMesh && !o.material.transparent && o.material!==M.glow && o.material!==M.hot){ o.castShadow=true; o.receiveShadow=true; } });
    root.updateMatrixWorld(true);
    var box=new THREE.Box3().setFromObject(root), c=box.getCenter(new THREE.Vector3()), sz=box.getSize(new THREE.Vector3()), R=Math.max(sz.x,sz.y,sz.z);
    var ground=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.ShadowMaterial({opacity:0.22}));
    ground.rotation.x=-Math.PI/2; ground.position.y=box.min.y-R*0.06; ground.receiveShadow=true; sc.add(ground);
    var ao=new THREE.Mesh(new THREE.PlaneGeometry(sz.x*1.25,sz.z*1.25+R*0.2),new THREE.MeshBasicMaterial({map:aoTex,transparent:true,depthWrite:false,toneMapped:false}));
    ao.rotation.x=-Math.PI/2; ao.position.set(c.x,ground.position.y+0.004,c.z); sc.add(ao);
    key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.bias=-0.0003; key.shadow.normalBias=0.015; key.shadow.radius=3;
    var sc2=key.shadow.camera; sc2.left=-R*1.4; sc2.right=R*1.4; sc2.top=R*1.4; sc2.bottom=-R*1.4; sc2.near=0.5; sc2.far=70; sc2.updateProjectionMatrix();
    key.target.position.copy(c); key.position.copy(c).add(new THREE.Vector3(3,11,6));
    return scenes[i]={scene:sc,root:root,def:def,cur:0,ao:ao};
  }
  var tmp=THREE?new THREE.Vector3():null, t0=performance.now();
  function render(now){
    if(!active) return;
    var r=heroBox(); if(r.bottom<0||r.top>innerHeight) return;
    var w=CV.w,h=CV.h; if(!w||!h) return;
    if(w!==active.W||h!==active.H||Q.dirty){ Q.dirty=0; renderer.setPixelRatio(Q.pr()); active.W=w;active.H=h; renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); }
    var tot=r.height-innerHeight, p=tot>0?Math.min(Math.max(-r.top,0),tot)/tot:0; if(forceP!==null) p=forceP;
    var S=active.S; S.cur+=(p-S.cur)*(forceP!==null?1:1-Math.exp(-Q.dt/200)); var pp=S.cur, t=(now-t0)/1000;
    var e=reduce?0.5:smooth(0.06,0.62,pp);
    // parts leave in sequence, outermost first, so the explode reads as a real teardown
    S.def.parts.forEach(function(pt){ var ek=reduce?0.5:smooth(0.05+0.16*pt.k,0.5+0.12*pt.k,pp); ek=ek*ek*(3-2*ek);
      pt.g.position.copy(pt.base).addScaledVector(pt.dir,pt.dist*ek);
      if(pt.spin){ var a=ek*pt.spin.k*1.6+(reduce?0:t*pt.spin.k*0.12); if(pt.spin.axis==='z') pt.g.rotation.z=a; else if(pt.spin.axis==='y') pt.g.rotation.y=a*0.6; else if(pt.spin.axis==='x') pt.g.rotation.x=a; } });
    if(S.def.idle) S.def.idle(t,e,pp);
    S.root.rotation.y=reduce?0:Math.sin(t*0.3)*0.05;
    S.ao.material.opacity=1-0.45*e;
    var d=(w/h<0.9?1.25:1.06)+0.06*e;
    tmp.copy(S.def.camA).lerp(S.def.camB,e).multiplyScalar(d); camera.position.copy(tmp); camera.lookAt(S.def.look);
    if(Q.shadow(Math.abs(p-S.cur)>1e-4)) renderer.shadowMap.needsUpdate=true;
    renderer.render(S.scene,camera);
  }
  return { ok:!!renderer, canvas:canvas, render:render,
    mount:function(h,i){ active={hero:h,S:getScene(i),W:0,H:0}; active.S.cur=0; } };

  }

  /* ---------- start ---------- */
  var lastT=0;
  function frame(now){ requestAnimationFrame(frame); var dt=lastT?now-lastT:16.7; lastT=now; Q.dt=Math.min(dt,100);
    try{ if(now-G.at>500) measure(); if(ENG) ENG.render(now); tickBus(dt); adapt(now,dt); }catch(e){} }
  function perfCSS(){ if(d.getElementById('ieee-perf')) return; var s=d.createElement('style'); s.id='ieee-perf'; s.textContent=[
    // the header no longer blurs what scrolls under it: at 90% white the blur hardly showed, yet it was redrawn every scrolled frame
    'html body .elementor-section.ieee-nav{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(255,255,255,.96)}',
    // the energy line's spark: a dot moved by transform, its glow painted once
    '.ieee-spark{position:absolute;left:0;top:0;width:11.5px;height:11.5px;margin:-5.75px 0 0 -5.75px;box-sizing:border-box;border-radius:50%;background:#fff;border:2.5px solid var(--cyan,#00B5E2);box-shadow:0 0 5px rgba(0,181,226,.95),0 0 12px rgba(0,181,226,.6);pointer-events:none;z-index:5;opacity:0;will-change:transform,opacity;transition:opacity .2s}',
    // the featured event's running light: the same gradient turned by the compositor under the same ring mask,
    // instead of a gradient repainted in every frame
    '.ieee-feat--c::before{content:none!important;animation:none!important}',
    '.ieee-trail{position:absolute;inset:-1px;border-radius:13px;padding:1.5px;pointer-events:none;overflow:hidden;container-type:size;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}',
    '.ieee-trail>i{position:absolute;left:50%;top:50%;width:200%;width:calc(hypot(100cqw,100cqh) + 10px);aspect-ratio:1;margin:0;translate:-50% -50%;background:conic-gradient(transparent 0 72%,rgba(0,181,226,.15) 80%,var(--cyan,#00B5E2) 92%,#fff 93%,transparent 94%);animation:ieee-turn 5s linear infinite;will-change:transform}',
    '@keyframes ieee-turn{to{transform:rotate(1turn)}}',
    '@media(prefers-reduced-motion:reduce){.ieee-trail{display:none}}'
  ].join('\n'); d.head.appendChild(s); }
  function boot(){
    try{ prep(); perfCSS(); }catch(e){ showAll(); return; }
    animeReady=reduce?Promise.resolve():Promise.race([
      load(CDN.anime).then(function(){ A=window.anime||null; }).catch(function(){ A=null; }),
      new Promise(function(ok){ setTimeout(ok,2500); }) ]);
    animeReady.then(powerHero);
    measure(); try{ buildBus(); }catch(e){ bus=null; }
    // the energy line powers each section as it reaches it; this observer is the backstop, so a section
    // that has been well on screen for a moment is always shown, even if the line is missing or broken
    var io='IntersectionObserver' in window?new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; var s=e.target; io.unobserve(s);
        setTimeout(function(){ if(!s._on) animeReady.then(function(){ power(s); }); },bus?700:0); }); },{rootMargin:'0px 0px -25% 0px'}):null;
    $$('.ieee-sec').forEach(function(s){ if(io) io.observe(s); else power(s); });
    eventsFeed(); prefillRegistration(); initBadges(); initMagnet(); startHero();
    if(window.ResizeObserver) new ResizeObserver(rebuildSoon).observe(page); addEventListener('resize',rebuildSoon);
    if(d.fonts&&d.fonts.ready) d.fonts.ready.then(rebuildSoon); addEventListener('load',rebuildSoon);
    // last-resort safety net: anything the line has not powered after 6 s, but that has been on screen, is shown
    setTimeout(function(){ $$('.ieee-sec').forEach(function(s){ if(!s._on&&s.getBoundingClientRect().top<innerHeight) power(s); }); $$('.ieee-rollnum').forEach(function(el){ if(!el._rolled) rollFinal(el); }); },6000);
    requestAnimationFrame(frame);
  }
  if(d.readyState==='loading') d.addEventListener('DOMContentLoaded',boot); else boot();
})();
