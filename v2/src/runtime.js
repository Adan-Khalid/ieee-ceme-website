/*! IEEE Student Branch NUST CEME, site script v2.0.0
 * Loaded on every page by the WPCode snippet "IEEE CEME loader v2" from
 * cdn.jsdelivr.net/gh/Adan-Khalid/ieee-ceme-website@v2.0.0/v2/ieee.js
 * The pages themselves are ordinary Elementor content styled by ieee-* CSS classes.
 * This file adds the motion layer on top: the 3D machine in each hero, the energy line,
 * section reveals, rolling figures, society symbols, the ID-card tilt, and the events feed
 * read live from The Events Calendar. If anything here fails, the page stays fully visible. */
(function(){
  if(window.IEEE_CEME_V2) return; window.IEEE_CEME_V2='2.0.0';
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
      var lns=$$('.ieee-h2 .elementor-heading-title>.ln',sec); if(lns.length) A.animate(lns,{translateY:['108%','0%'],duration:1000,ease:'outExpo'});
      var items=$$('[data-ieee-e]',sec).filter(function(e){ return !e.matches(ROWS); });
      if(items.length) A.animate(items,{opacity:[0,1],translateY:[26,0],duration:1000,delay:A.stagger(90,{start:140}),ease:'outExpo'});
      $$('.ieee-lbl [data-ieee-scr]',sec).forEach(scramble);
      $$('.ieee-bf [data-ieee-scr]',sec).forEach(function(el,i){ setTimeout(function(){ scramble(el); },300+i*120); });
      var paths=$$('.ieee-sym path,.ieee-sym circle',sec);
      if(paths.length&&A.svg&&A.svg.createDrawable) A.animate(A.svg.createDrawable(paths),{draw:['0 0','0 1'],duration:1300,delay:A.stagger(55,{start:350}),ease:'inOutQuad'});
      var rows=$$(ANIM_ROWS,sec);
      if(rows.length) A.animate(rows,{opacity:[0,1],translateY:[18,0],duration:900,delay:A.stagger(70,{start:260}),ease:'outExpo'});
      // safety net: whatever happens to the animation clock, content ends up fully visible
      setTimeout(function(){ $$('[data-ieee-e],.ln,'+ANIM_ROWS,sec).forEach(function(el){ el.style.opacity=''; if(!el.matches('.ieee-badge>.elementor-widget-wrap')) el.style.transform=''; }); },3200);
    }catch(e){}
  }
  function powerHero(){ // the hero copy is already on screen at first paint, so it is not faded in again
    var h=page.querySelector('.ieee-hero');
    if(h) requestAnimationFrame(function(){ h.classList.add('ieee-live'); });
    $$('.ieee-rollnum').forEach(function(el,i){ if(!el.closest('.ieee-sec')) rollTo(el,(h?300:150)+i*140); });
  }

  /* ---------- 3. the energy line: drawn by scroll, powers each section it reaches ---------- */
  var bus=null, NS='http://www.w3.org/2000/svg';
  function sv(tag,attrs){ var e=d.createElementNS(NS,tag); for(var k in attrs) e.setAttribute(k,attrs[k]); return e; }
  function buildBus(){
    if(bus&&bus.svg.parentNode) bus.svg.parentNode.removeChild(bus.svg); bus=null;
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
    svg.appendChild(sv('path',{'class':'base',d:dd})); var live=sv('path',{'class':'live',d:dd}); svg.appendChild(live);
    nodes.forEach(function(n){ var lx=Math.max(n.x-8,x0+10); n.br=sv('path',{'class':'br',d:'M'+(x0+5)+' '+n.y+' L'+lx+' '+n.y}); svg.appendChild(n.br);
      n.pl=sv('circle',{'class':'pulse',cx:x0,cy:n.y,r:5}); svg.appendChild(n.pl); n.el=sv('circle',{'class':'nd',cx:x0,cy:n.y,r:5}); svg.appendChild(n.el); });
    var gnd=sv('path',{'class':'gnd',d:'M'+(x0-9)+' '+yEnd+' h18 M'+(x0-6)+' '+(yEnd+5)+' h12 M'+(x0-3)+' '+(yEnd+10)+' h6'}); svg.appendChild(gnd);
    var spark=sv('circle',{'class':'spark',r:4.5,cx:x0,cy:y0}); svg.appendChild(spark);
    page.appendChild(svg);
    var L=live.getTotalLength(), S=[]; for(var k=0;k<=600;k++){ var p=live.getPointAtLength(L*k/600); S.push([L*k/600,p.y]); }
    nodes.forEach(function(n){ for(var k=0;k<S.length;k++){ if(S[k][1]>=n.y-0.5){ n.len=S[k][0]; break; } } if(n.len==null) n.len=L; });
    live.style.strokeDasharray=L+' '+L; live.style.strokeDashoffset=L;
    bus={svg:svg,live:live,spark:spark,gnd:gnd,nodes:nodes,S:S,L:L,cur:0,H:H};
    if(reduce){ nodes.forEach(lightNode); live.style.strokeDashoffset=0; spark.style.display='none'; gnd.classList.add('on'); }
  }
  var animeReady=null; // sections wait (at most 2.5 s) for the animation library, then power up
  function lightNode(n){ if(n.on) return; n.on=1; n.el.classList.add('on'); n.br.classList.add('on'); n.pl.classList.add('go');
    if(animeReady) animeReady.then(function(){ power(n.sec); }); else power(n.sec); }
  function lenAtY(y){ var S=bus.S, lo=0, hi=S.length-1; if(y<=S[0][1]) return 0; if(y>=S[hi][1]) return bus.L; while(hi-lo>1){ var m=(lo+hi)>>1; if(S[m][1]<y) lo=m; else hi=m; }
    var a=S[lo],b=S[hi]; return a[0]+(b[0]-a[0])*((y-a[1])/((b[1]-a[1])||1)); }
  function tickBus(){
    if(!bus||reduce) return;
    var tipY=innerHeight*0.66-page.getBoundingClientRect().top, target=lenAtY(tipY); if(forceP!==null) target=bus.L;
    bus.cur+=(target-bus.cur)*0.14; if(Math.abs(target-bus.cur)<0.3) bus.cur=target;
    bus.live.style.strokeDashoffset=bus.L-bus.cur; var p=bus.live.getPointAtLength(Math.max(bus.cur,0.01)); bus.spark.setAttribute('cx',p.x); bus.spark.setAttribute('cy',p.y);
    bus.spark.style.opacity=bus.cur<2||bus.cur>bus.L-2?0:1;
    bus.nodes.forEach(function(n){ if(bus.cur>=n.len-1) lightNode(n); });
    if(bus.cur>=bus.L-2) bus.gnd.classList.add('on');
  }
  function rebuildBus(){ var lit=bus?bus.nodes.filter(function(n){ return n.on; }).length:0, cur=bus?bus.cur:0;
    try{ buildBus(); }catch(e){ bus=null; }
    if(bus){ bus.nodes.slice(0,lit).forEach(function(n){ n.on=1; n.el.classList.add('on'); n.br.classList.add('on'); }); bus.cur=Math.min(cur,bus.L); } }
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
    return '<div class="ieee-feat"><span class="ieee-hand">see you there</span><div class="ieee-feat__b"><span class="ieee-tag ieee-tag--next">Up next</span><span class="ieee-tag">'+esc(n.ty)+'</span>'+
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
    load(CDN.three).then(function(){
      ENG=initEngine(); if(!ENG||!ENG.ok) return;
      var host=viz.querySelector(':scope>.elementor-widget-wrap')||viz; ENG.canvas.className='ieee-canvas'; ENG.canvas.setAttribute('aria-hidden','true'); host.appendChild(ENG.canvas);
      ENG.mount(h,idx);
      requestAnimationFrame(function(){ ENG.render(performance.now()); requestAnimationFrame(function(){ viz.classList.add('ieee-live'); }); });
    }).catch(function(){});
  }
  function initEngine(){
/*@@ENGINE@@*/
  }

  /* ---------- start ---------- */
  function frame(now){ requestAnimationFrame(frame); try{ if(ENG) ENG.render(now); tickBus(); }catch(e){} }
  function boot(){
    try{ prep(); }catch(e){ showAll(); return; }
    animeReady=reduce?Promise.resolve():Promise.race([
      load(CDN.anime).then(function(){ A=window.anime||null; }).catch(function(){ A=null; }),
      new Promise(function(ok){ setTimeout(ok,2500); }) ]);
    animeReady.then(powerHero);
    try{ buildBus(); }catch(e){ bus=null; }
    // the energy line powers each section as it reaches it; this observer is the backstop, so a section
    // that has been well on screen for a moment is always shown, even if the line is missing or broken
    var io='IntersectionObserver' in window?new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; var s=e.target; io.unobserve(s);
        setTimeout(function(){ if(!s._on) animeReady.then(function(){ power(s); }); },bus?1200:0); }); },{rootMargin:'0px 0px -25% 0px'}):null;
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
