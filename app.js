(function(){
'use strict';
var C=window.AVIO_CONTENT,PREVIEW=/[?&]preview=1/.test(location.search);
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function digits(s){return String(s==null?'':s).replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[۰-۹]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)})}
function amount(n){return Number(n).toLocaleString('ar-EG')}
function money(n){return amount(n)+' ج.م'}
function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
/* a price is shown/charged only when confirmed (or in ?preview=1) */
function priceOf(o){return (o.priceConfirmed||PREVIEW)&&o.price>0?o.price:null}
function priceTxt(o){var p=priceOf(o);return p==null?'السعر بيتأكد معاكي':money(p)}
function pkgById(id){return C.packages.filter(function(p){return p.id===id})[0]}
function offerHtml(){var o=C.offer,p1=pkgById(o.packageId)||C.packages[0];if(!p1)return '';
 var pp=priceOf(p1),p1was=(p1.was&&pp&&p1.was>pp)?p1.was:null;
 return '<div class="pad"><div class="no">THE OFFER</div><h2 class="h2">'+esc(o.h2)+'</h2></div>'+
  '<div class="ticket"><div class="t-top"><span>'+esc(p1.name)+'</span><span>01 / 0'+C.packages.length+'</span></div>'+
  '<div class="t-body"><div class="k">'+esc(p1.ar)+'</div><div class="t-was">'+(p1was?'<s>'+money(p1was)+'</s>':'')+'</div><div class="t-price">'+(pp?amount(pp)+'<span class="cur">ج.م</span>':'<small>السعر بيتأكد معاكي</small>')+'</div>'+
  (p1was&&pp?'<div class="t-save">توفير '+money(p1was-pp)+'</div>':'')+
  '<ul class="t-list">'+p1.features.map(function(f){return '<li>'+esc(f)+'</li>'}).join('')+'</ul>'+
  '<div class="t-kv"><b>مناسبة لـ:</b> '+esc(o.suitable)+'</div><div class="t-kv"><b>غير مشمول:</b> '+esc(o.extras)+'</div>'+
  '</div><button class="t-cta" data-book="'+p1.id+'">'+esc(o.cta)+' ←</button></div>'+
  '<div class="pad"><p class="fine">'+esc(o.conditions)+'</p></div>';}
function drawPk(){var idx=C.packages.map(function(p){return p.id}).indexOf(S.pkg);$('#pk').innerHTML=C.packages.map(function(p,i){var pr=priceOf(p),w=(p.was&&pr)?p.was:null;
  return '<div class="pcell'+(p.id===S.pkg?' sel':'')+'"><div class="no">0'+(i+1)+' — '+esc(p.name)+'</div>'+(p.ar?'<h3>'+esc(p.ar)+'</h3>':'')+
  '<div class="c-was">'+(w?'<s>'+money(w)+'</s>':'')+'</div><div class="c-price">'+(pr?amount(pr)+'<span class="cur">ج.م</span>':'<small>السعر بيتأكد معاكي</small>')+'</div>'+
  (w&&pr?'<div class="c-save">توفير '+money(w-pr)+'</div>':'')+
  '<ul class="c-list">'+p.features.map(featLi).join('')+'</ul>'+
  '<button class="btn '+(p.id===S.pkg?'p':'g')+'" data-pick="'+p.id+'">'+(i>idx&&idx>=0?esc(C.upgrade.up):esc(C.upgrade.pick))+'</button></div>'}).join('');
 $$('[data-pick]').forEach(function(b){b.onclick=function(){S.pkg=b.dataset.pick;drawPk();openForm(0)}})}

/* ---------- live package catalog ----------
   AVIO OS serves the public package list. content.js holds the same values as
   the fallback: the page paints them first, and keeps them if this call fails
   or takes longer than the timeout. A package the system stops sending drops
   off the page; a price change shows up without anyone editing the page. */
function featLi(f){var m=String(f).match(/^(.*?)\s+\u00d7\s+([0-9\u0660-\u0669]+)$/);if(!m)return '<li><bdi class="c-it">'+esc(f)+'</bdi></li>';return '<li><bdi class="c-it">'+esc(m[1])+'</bdi><bdi class="c-q">\u00d7 '+m[2]+'</bdi></li>'}
function fmtItem(it){var q=Number(it&&it.qty||0),n=String(it&&it.name||'').trim();if(!n)return '';return q>1?amount(q)+' × '+n:n}
function minPrice(){var m=null;C.packages.forEach(function(p){var v=priceOf(p);if(v!=null&&(m==null||v<m))m=v});return m}
function bindBook(){$$('[data-book]').forEach(function(b){b.onclick=function(){if(b.dataset.book)S.pkg=b.dataset.book;openForm(0)}})}
function paintPrices(){
 if(C.packages.length&&!pkgById(S.pkg))S.pkg=C.packages[0].id;
 var mp=minPrice(),a=$('#hero .anchor');
 if(a&&mp!=null)a.innerHTML='<span class="a-k">الباقات من</span><b>'+amount(mp)+'<span class="cur">ج.م</span></b>';
 var bl=$('#barlbl');if(bl)bl.innerHTML=(mp!=null?'من <b>'+money(mp)+'</b>':'الباقات');
 var off=$('#offer');if(off)off.innerHTML=offerHtml();
 var pk=$('#pk');if(pk)drawPk();
 bindBook();
}
function mergeCatalog(j){
 var list=(j&&j.packages)||[];if(!list.length)return false;
 var base={};C.packages.forEach(function(p){base[String(p.name).trim().toLowerCase()]=p});
 var out=[],changed=list.length!==C.packages.length;
 list.forEach(function(it){
  var nm=String(it&&it.name||'').trim(),key=nm.toLowerCase();if(!key)return;
  var b=base[key]||{};
  var price=(typeof it.pricePiasters==='number'&&it.pricePiasters>0)?Math.round(it.pricePiasters)/100:null;
  var feats=(it.items&&it.items.length)?it.items.map(fmtItem).filter(function(x){return x}):(b.features||[]);
  var p={id:b.id||key.replace(/[^a-z0-9]+/g,''),name:nm,ar:b.ar||'',price:price,priceConfirmed:true,
         features:feats,image:b.image||null,diff:b.diff||''};
  if(price!=null&&b.was&&b.was>price)p.was=b.was;
  if(!b.price||b.price!==p.price||b.name!==nm||(b.features||[]).join('|')!==feats.join('|'))changed=true;
  out.push(p);
 });
 if(!out.length)return false;
 C.packages=out;
 return changed;
}
function syncCatalog(){
 var cat=C.catalog||{},url=cat.endpoint;if(!url||!window.fetch)return;
 var late=false;setTimeout(function(){late=true},cat.timeoutMs||2500);
 fetch(url,{credentials:'omit'}).then(function(r){return r.ok?r.json():null}).then(function(j){
  if(late||!j)return;
  if(mergeCatalog(j))paintPrices();
 }).catch(function(){});
}

var S={pkg:C.offer.packageId,addons:{},step:0,intent:'callback',vc:C.vodafone[0],receipt:null,ref:null,busy:false};
try{S.ref=sessionStorage.getItem('avioRef')}catch(e){}
if(!S.ref){S.ref='W'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,5).toUpperCase();try{sessionStorage.setItem('avioRef',S.ref)}catch(e){}}
function total(){var p=pkgById(S.pkg),t=priceOf(p);if(t==null)return null;C.addons.forEach(function(a){if(S.addons[a.id]){var ap=priceOf(a);if(ap==null)t=null;else if(t!=null)t+=ap}});return t}
/* ---------- page render ---------- */
function visible(m){return m&&(m.publish||PREVIEW)}
function mediaEl(m){if(!visible(m))return null;var e,B='/preview-b/assets/'+(m.type==='video'?'video/':'gallery/');
 if(m.type==='video'){e=document.createElement('video');if(m.name){if(m.webm!==false&&m.name==='reel-promo'){var w=document.createElement('source');w.src=B+m.name+'.webm';w.type='video/webm';e.appendChild(w)}var s2=document.createElement('source');s2.src=B+m.name+'.mp4';s2.type='video/mp4';e.appendChild(s2);e.poster=B+m.name+'-poster.jpg'}else e.src=m.src;e.muted=true;e.loop=true;e.playsInline=true;e.preload='none';e.setAttribute('aria-label',m.alt||'');return e}
 e=document.createElement('picture');var wid=(m.widths&&m.widths.length)?m.widths:[960];
 if(m.name){var so=document.createElement('source');so.type='image/webp';so.srcset=wid.map(function(w){return B+m.name+'-'+w+'.webp '+w+'w'}).join(', ');so.sizes=m.sizes||'(min-width:760px) 33vw, 50vw';e.appendChild(so)}
 var im=document.createElement('img');im.src=m.name?B+m.name+'-'+wid[wid.length-1]+'.jpg':m.src;im.alt=m.alt||'';im.decoding='async';if(m.priority){im.loading='eager';im.setAttribute('fetchpriority','high')}else{im.loading='lazy'}e.appendChild(im);return e}
function slot(txt){return '<div class="slot"><b>'+esc(txt)+'</b>سيتم إضافة صورة حقيقية من شغل AVIO</div>'}
function render(){
 document.title=C.seo.title;var md=$('meta[name=description]');if(md)md.content=C.seo.desc;
 var p1=pkgById(C.offer.packageId),h=C.hero,pp=priceOf(p1),p1was=(p1.was&&pp)?p1.was:null;

 /* ---------- 1. hero: the hook ---------- */
 $('#hero').innerHTML='<div class="hm" id="hm"></div><div class="frame" aria-hidden="true"></div>'+
  '<div class="hero-in"><div class="eyebrow">'+esc(h.eyebrow)+'</div>'+
  '<h1>'+esc(h.h1)+'<i>'+esc(h.h1b)+'</i></h1>'+
  '<p class="sub">'+esc(h.sub)+'</p>'+
  (pp?'<div class="anchor"><span class="a-k">الباقات من</span><b>'+amount(pp)+'<span class="cur">ج.م</span></b></div>':'')+
  '<div class="ctas"><button class="btn p" data-book>'+esc(h.cta1)+'</button><a class="btn g" href="#packages">'+esc(h.cta2)+'</a></div>'+
  '<div class="cue" aria-hidden="true"><span class="line"></span> SCROLL</div></div>';
 var hm=mediaEl(h.media);if(hm){$('#hm').appendChild(hm)}else{$('#hm').innerHTML='<div class="ph">صورة الغلاف · من شغل AVIO</div>'}

 /* ---------- 2. the belief shift ---------- */
 $('#problem').innerHTML='<div class="pad"><div class="no">WHY IT WORKS</div><h2 class="h2">'+esc(C.problem.h2)+'</h2>'+
  '<ul class="ruled">'+C.problem.points.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>';

 /* ---------- 3. the story: two acts ---------- */
 $('#acts').innerHTML=C.story.items.map(function(a,i){
  return '<article class="act"><div class="st"><div class="amedia" id="am'+i+'"></div><div class="cap">'+
   '<div class="no">'+esc(a.no)+'</div><h2 class="h2">'+a.h.map(esc).join('<br>')+'</h2><p>'+esc(a.p)+'</p></div></div></article>'}).join('');
 C.story.items.forEach(function(a,i){var box=$('#am'+i);if(!box)return;var m=mediaEl(a.media);if(m){box.appendChild(m)}else{box.innerHTML='<div class="ph">صورة من شغل AVIO</div>'}});

 /* ---------- 4. proof: his own work ---------- */
 var g=C.gallery, tabsShown=g.tabs.filter(function(t){return !t.hidden&&t.items.some(visible)});
 if(!tabsShown.length){$('#gallery').style.display='none'}else{
 $('#gallery').innerHTML='<div class="pad"><div class="no">THE WORK</div><h2 class="h2">'+esc(g.h2)+'</h2>'+
  (tabsShown.length>1?'<div class="tabs" role="tablist">'+tabsShown.map(function(t,i){return '<button class="tab" role="tab" aria-selected="'+(i===0)+'" data-tab="'+t.id+'">'+esc(t.label)+'</button>'}).join('')+'</div>':'')+
  '</div><div class="strip" id="gg"></div><div class="pad"><p class="note">'+esc(g.note)+'</p></div>';
 function showTab(id){$$('.tab').forEach(function(b){b.setAttribute('aria-selected',b.dataset.tab===id)});var t=g.tabs.filter(function(x){return x.id===id})[0],box=$('#gg');box.innerHTML='';
  var items=t.items.filter(visible);
  if(!items.length){for(var i=0;i<3;i++){var c=document.createElement('div');c.className='fcell';c.innerHTML='<div class="slotwrap"><div class="slot">'+esc(g.emptyText)+'</div></div>';box.appendChild(c)}return}
  items.forEach(function(m){var c=document.createElement('div');c.className='fcell';var e=mediaEl(m);if(!e)return;c.appendChild(e);if(m.type==='video'){var pl=document.createElement('span');pl.className='play';pl.textContent='▶';c.appendChild(pl)}
   var img=e.querySelector&&e.querySelector('img');if(img)img.onerror=function(){c.className='fcell';c.innerHTML='<div class="slotwrap"><div class="slot">'+esc(g.emptyText)+'</div></div>'};
   c.onclick=function(){lightbox(m)};box.appendChild(c)})}
 $$('.tab').forEach(function(b){b.onclick=function(){showTab(b.dataset.tab)}});showTab(tabsShown[0].id);
 }

 /* ---------- 5. why AVIO, three lines ---------- */
 $('#why').innerHTML='<div class="pad"><div class="no">WHY AVIO</div><h2 class="h2">ليه AVIO؟</h2><ul class="ruled wide">'+
  C.why.slice(0,3).map(function(w){return '<li><h3>'+esc(w[0])+'</h3><p>'+esc(w[1])+'</p></li>'}).join('')+'</ul></div>';

 /* ---------- 6. the offer ticket ---------- */
 var o=C.offer;
 $('#offer').innerHTML=offerHtml();

 /* ---------- 7. compare: the packages strip ---------- */
 var u=C.upgrade;
 $('#packages').innerHTML='<div class="pad"><div class="no">THE PACKAGES</div><h2 class="h2">'+esc(u.h2)+'</h2><p class="lead">'+esc(u.sub)+'</p></div>'+
  '<div class="strip pstrip" id="pk"></div>'+
  '<div class="pad"><div class="addons-b"><div class="k">'+esc(u.addon)+'</div>'+C.addons.map(function(a){return '<label class="ad"><input type="checkbox" data-addon="'+a.id+'"><span>'+esc(a.name)+'</span><b>'+(priceOf(a)?money(priceOf(a)):'السعر بيتأكد معاكي')+'</b></label>'}).join('')+'</div></div>';

 drawPk();
 $$('[data-addon]').forEach(function(c){c.onchange=function(){S.addons[c.dataset.addon]=c.checked}});

 /* ---------- 8. how booking works ---------- */
 $('#how').innerHTML='<div class="pad"><div class="no">HOW IT WORKS</div><h2 class="h2">الحجز بيتم إزاي؟</h2><ol class="hsteps">'+
  C.steps.map(function(s,i){return '<li><span class="sn">0'+(i+1)+'</span><div><h3>'+esc(s[0])+'</h3><p>'+esc(s[1])+'</p></div></li>'}).join('')+'</ol></div>';

 /* ---------- 9. objections ---------- */
 $('#faq').innerHTML='<div class="pad"><div class="no">QUESTIONS</div><h2 class="h2">أسئلة بتتسأل كتير</h2>'+
  C.faq.map(function(f){return '<details><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join('')+'</div>';

 /* ---------- 10. close ---------- */
 var f=C.final;
 $('#final').innerHTML='<div class="pad"><h2 class="fin">'+esc(C.brand.line)+'</h2><p class="lead">'+esc(f.sub)+'</p>'+
  '<button class="btn p wide" data-book>'+esc(f.cta)+'</button><p class="fine">'+esc(o.conditions)+'</p></div>';

 $$('[data-book]').forEach(function(b){b.onclick=function(){if(b.dataset.book)S.pkg=b.dataset.book;openForm(0)}});

 /* ---------- offer bar with the countdown ---------- */
 var bl=$('#barlbl');
 if(bl)bl.innerHTML=(pp?'من <b>'+money(pp)+'</b>':'الباقات');
 startOfferBar();
}

/* ===== offer bar + countdown =====
   The deadline comes from C.offerBar only; never hardcode a date here.
   mode 'daily'   = the offer window closes at resetHour in C.offerBar.tz (Africa/Cairo) and
                    restarts the next day, so every visitor sees the same truthful timer.
   mode 'fixed'   = one real end date in C.offerBar.endsAt.
   mode 'visitor' = visitorMinutes from the visitor's first open (localStorage).
   mode 'placeholder' = no real deadline yet: shows the offer with a visible tag, do not publish. */
function cairoSecsLeft(ob){
 var rh=(ob&&typeof ob.resetHour==='number')?ob.resetHour:0;
 var tz=(ob&&ob.tz)||'Africa/Cairo',p={};
 try{
  new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour12:false,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})
   .formatToParts(new Date()).forEach(function(x){if(x.type!=='literal')p[x.type]=x.value});
 }catch(e){var d=new Date();p={hour:d.getHours(),minute:d.getMinutes(),second:d.getSeconds()}}
 var s=(Number(p.hour)%24)*3600+Number(p.minute)*60+Number(p.second);
 var left=rh*3600-s;if(left<=0)left+=86400;
 return left;
}
function offerDeadline(){
 var ob=C.offerBar||{},now=Date.now();
 if(ob.mode==='fixed'&&ob.endsAt){var t=Date.parse(ob.endsAt);if(!isNaN(t))return t}
 if(ob.mode==='daily')return now+cairoSecsLeft(ob)*1000;
 if(ob.mode==='visitor'){var k='avioOfferStart',s=0;try{s=Number(localStorage.getItem(k))||0;if(!s){s=now;localStorage.setItem(k,String(now))}}catch(e){s=s||now}
  return s+Math.max(1,ob.visitorMinutes||60)*60000}
 return now+60*60000;
}
function startOfferBar(){
 var ob=C.offerBar;if(!ob||ob.enabled===false)return;
 var bar=$('#sticky');if(!bar)return;
 var ph=ob.mode!=='fixed'&&ob.mode!=='visitor'&&ob.mode!=='daily';
 if(ph)bar.classList.add('is-preview');
 var end=offerDeadline(),box=document.createElement('div');
 box.className='offer-live';box.innerHTML='<span class="ol-t">'+esc(ob.headline)+'</span><span class="ol-c" id="olc" aria-hidden="true">--:--:--</span>'+(ob.note?'<span class="ol-n">'+esc(ob.note)+'</span>':'')+(ph?'<span class="ol-p">معاينة</span>':'');
 var lbl=$('#barlbl');if(lbl&&lbl.parentNode){lbl.parentNode.insertBefore(box,lbl.nextSibling)}
 var heroEl=$('#hero'),el=$('#olc');
 function pad2(n){return (n<10?'0':'')+n}
 function tick(){
  if(ob.mode==='daily')end=offerDeadline();
  var left=Math.max(0,end-Date.now()),s=Math.floor(left/1000),hh=Math.floor(s/3600),mm=Math.floor(s%3600/60),ss=s%60;
  if(el)el.textContent=pad2(hh)+':'+pad2(mm)+':'+pad2(ss);
  if(left<=0){bar.classList.remove('offer-on')}
 }
 tick();var iv=setInterval(tick,1000);
 if(document.hidden){document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()})}
 if('IntersectionObserver' in window){new IntersectionObserver(function(en){bar.classList.toggle('offer-on',!en[0].isIntersecting)},{threshold:0}).observe(heroEl)}
 else bar.classList.add('offer-on');
}
function lightbox(m){var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;padding:16px';var e=mediaEl(m);if(!e)return;var tgt=e.tagName==='PICTURE'?e.querySelector('img'):e;tgt.style.cssText='width:100%;height:auto;max-height:92vh;object-fit:contain;border-radius:12px;display:block';if(tgt.tagName==='IMG'){tgt.sizes='100vw';tgt.loading='eager';var ssrc=e.querySelectorAll&&e.querySelectorAll('source');for(var si=0;si<ssrc.length;si++)ssrc[si].sizes='100vw'}if(e.tagName==='VIDEO'){e.preload='auto';e.controls=true;e.muted=false;e.autoplay=true}o.appendChild(tgt.tagName==='VIDEO'?e:tgt);o.onclick=function(){o.remove()};document.addEventListener('keydown',function k(ev){if(ev.key==='Escape'){o.remove();document.removeEventListener('keydown',k)}});document.body.appendChild(o)}
/* sticky cta */
var st=$('#sticky'),hero=$('#hero');
if('IntersectionObserver' in window){new IntersectionObserver(function(en){st.classList.toggle('on',!en[0].isIntersecting)}).observe(hero)}else st.classList.add('on');
/* ---------- booking form ---------- */
var D={name:'',phone:'',same:true,whatsapp:'',email:'',date:'',time:'',venue:'',loc:'',addr:'',guests:'',notes:'',consent:false,amount:'',tx:'',pdate:'',vcsel:C.vodafone[0]};
var STEPS=['الباقة','بياناتك','المناسبة والمكان','تأكيد الحجز'];
var VENUES=[['cafe','كافيه'],['home','شقة / بيت'],['street','شارع / مكان مفتوح'],['other','مكان تاني']];
var TIMES=['صباحًا (من ٩ لـ ١٢)','بعد الظهر (من ١٢ لـ ٤)','العصر (من ٤ لـ ٧)','المغرب (من ٧ لـ ١٠)','بالليل (بعد ١٠)'];
var ov=$('#ov'),box=$('#sheetIn');
function openForm(n){S.step=n||0;ov.classList.add('on');document.body.style.overflow='hidden';draw();ov.scrollTop=0;$('.sheet').scrollTop=0}
function closeForm(){ov.classList.remove('on');document.body.style.overflow=''}
$('#xbtn')&&0;
function payAllowed(){return C.paymentOpen&&total()!=null}
function save(){if(S.step===1){D.name=($('#f_name')||{}).value||D.name;D.phone=($('#f_phone')||{}).value||'';D.same=$('#f_same').checked;D.whatsapp=($('#f_wa')||{}).value||'';D.email=($('#f_email')||{}).value||''}
 if(S.step===2){['date','time','venue','loc','addr','guests','notes'].forEach(function(k){var e=$('#f_'+k);if(e)D[k]=e.value})}
 if(S.step===3){D.consent=$('#f_consent').checked;['amount','tx','pdate'].forEach(function(k){var e=$('#f_'+k);if(e)D[k]=e.value})}}
function fld(id,label,inner,hint){return '<div class="fld" id="w_'+id+'"><label for="f_'+id+'">'+label+'</label>'+inner+(hint?'<div class="hint">'+hint+'</div>':'')+'<div class="err" id="e_'+id+'"></div></div>'}
function sumHtml(){var p=pkgById(S.pkg),t=total();var rows='<div><span>'+esc(p.name)+'</span><span>'+(priceOf(p)?money(priceOf(p)):'-')+'</span></div>';C.addons.forEach(function(a){if(S.addons[a.id])rows+='<div><span>'+esc(a.name)+'</span><span>'+(priceOf(a)?money(priceOf(a)):'-')+'</span></div>'});return '<div class="sum">'+rows+'<div class="t"><span>الإجمالي</span><span>'+(t==null?'بيتأكد معاكي':money(t))+'</span></div><div style="font-size:13px;color:#b9b1a5;margin-top:6px">النقل بيتحسب لوحده حسب المكان.</div></div>'}
function draw(){
 var s=S.step,h='<div class="sh-hd"><div><div class="stt">الخطوة '+ar(s+1)+' من '+ar(4)+'</div><h2 style="font-size:26px;margin:0">'+STEPS[s]+'</h2></div><button class="x" id="xbtn" aria-label="إغلاق">×</button></div><div class="prog">'+STEPS.map(function(_,i){return '<i class="'+(i<=s?'on':'')+'"></i>'}).join('')+'</div><div class="alert" id="alert" role="alert"></div>';
 if(s===0){h+=C.packages.map(function(p){return '<label class="opt'+(p.id===S.pkg?' sel':'')+'"><input type="radio" name="pk" value="'+p.id+'"'+(p.id===S.pkg?' checked':'')+'><span><b>'+esc(p.name)+' <small>'+(p.ar?esc(p.ar)+' \u00b7 ':'')+priceTxt(p)+'</small></b><small>'+esc(p.features.slice(0,3).join(' · '))+'</small></span></label>'}).join('');
  h+='<div class="addons">'+C.addons.map(function(a){return '<label class="opt"><input type="checkbox" data-fa="'+a.id+'"'+(S.addons[a.id]?' checked':'')+'><span><b>'+esc(a.name)+'</b><small>'+(priceOf(a)?money(priceOf(a)):'السعر بيتأكد معاكي')+'</small></span></label>'}).join('')+'</div><div id="sm">'+sumHtml()+'</div>'}
 if(s===1){h+=fld('name','الاسم بالكامل','<input id="f_name" autocomplete="name" value="'+esc(D.name)+'">')+fld('phone','رقم الموبايل','<input id="f_phone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" value="'+esc(D.phone)+'">')+
  '<div class="fld"><label class="lb" style="display:flex;gap:10px;align-items:center;font-weight:500"><input type="checkbox" id="f_same" style="width:20px;height:20px;min-height:0"'+(D.same?' checked':'')+'> رقم الواتساب هو نفس رقم الموبايل</label></div><div id="wa" style="'+(D.same?'display:none':'')+'">'+fld('wa','رقم الواتساب','<input id="f_wa" inputmode="tel" value="'+esc(D.whatsapp)+'">')+'</div>'+fld('email','الإيميل (اختياري)','<input id="f_email" type="email" autocomplete="email" value="'+esc(D.email)+'">')}
 if(s===2){h+='<div class="fld"><div class="lb">نوع المناسبة</div><div class="kv">خطوبة</div></div><div class="two">'+fld('date','تاريخ المناسبة المفضل','<input id="f_date" type="date" min="'+tomorrow()+'" value="'+esc(D.date)+'">')+fld('time','الوقت المفضل','<select id="f_time"><option value="">اختاري</option>'+TIMES.map(function(t){return '<option'+(D.time===t?' selected':'')+'>'+t+'</option>'}).join('')+'</select>')+'</div>'+
  fld('venue','نوع المكان','<select id="f_venue"><option value="">اختاري</option>'+VENUES.map(function(v){return '<option value="'+v[0]+'"'+(D.venue===v[0]?' selected':'')+'>'+v[1]+'</option>'}).join('')+'</select>')+fld('loc','المنطقة / اسم المكان','<input id="f_loc" placeholder="مثال: المنصورة - حي الجامعة" value="'+esc(D.loc)+'">')+fld('addr','العنوان بالتفصيل (اختياري)','<input id="f_addr" value="'+esc(D.addr)+'">')+fld('guests','عدد الضيوف المتوقع','<input id="f_guests" inputmode="numeric" value="'+esc(D.guests)+'">')+fld('notes','ملاحظات إضافية (اختياري)','<textarea id="f_notes">'+esc(D.notes)+'</textarea>')}
 if(s===3){var pa=payAllowed();h+=sumHtml()+'<div class="lb" style="font-weight:600">تحبي نعمل إيه؟</div>'+
  '<label class="opt'+(S.intent==='callback'?' sel':'')+'"><input type="radio" name="in" value="callback"'+(S.intent==='callback'?' checked':'')+'><span><b>عايزة حد يتواصل معايا الأول</b><small>هنكلمك ونأكد التفاصيل من غير دفع.</small></span></label>'+
  '<label class="opt'+(pa?'':' dis')+(S.intent==='pay'?' sel':'')+'"><input type="radio" name="in" value="pay"'+(S.intent==='pay'?' checked':'')+(pa?'':' disabled')+'><span><b>عايزة أحجز وأدفع العربون</b><small>'+(pa?'تحوّلي على فودافون كاش وترفعي الإيصال. الحجز بيتأكد بعد المراجعة.':'الدفع أونلاين هيتفتح أول ما الأسعار تتأكد.')+'</small></span></label>'+
  '<label class="opt'+(S.intent==='upgrade'?' sel':'')+'"><input type="radio" name="in" value="upgrade"'+(S.intent==='upgrade'?' checked':'')+'><span><b>عايزة أسأل عن ترقية الباقة</b><small>هنكلمك ونقترح عليكي الأنسب.</small></span></label>'+
  '<div id="payb" style="'+(S.intent==='pay'?'':'display:none')+'">'+payHtml()+'</div>'+
  '<div class="fld" style="margin-top:18px"><label class="lb" style="display:flex;gap:10px;font-weight:500"><input type="checkbox" id="f_consent" style="width:22px;height:22px;min-height:0;flex:none"'+(D.consent?' checked':'')+'> موافقة إننا نتواصل معاكي على واتساب أو بالتليفون بخصوص الطلب ده.</label><div class="err" id="e_consent"></div></div>'}
 h+='<div class="nav">'+(s>0?'<button class="btn o" id="bk">رجوع</button>':'')+'<button class="btn p" id="nx">'+(s===3?'إرسال الطلب':'التالي')+'</button></div>';
 box.innerHTML=h;wire()}
function payHtml(){var t=total()||0,min=Math.ceil(t*C.depositMinPct/100),std=Math.ceil(t*C.depositStdPct/100);if(!D.amount)D.amount=String(std);
 return '<div class="sum" style="margin-top:14px"><div><span>العربون الأدنى ('+C.depositMinPct+'٪)</span><span>'+money(min)+'</span></div><div><span>العربون القياسي ('+C.depositStdPct+'٪)</span><span>'+money(std)+'</span></div></div>'+
 '<ol class="pay-steps"><li>حوّلي المبلغ على أحد الرقمين (فودافون كاش).</li><li>صوّري إيصال التحويل.</li><li>املي بيانات التحويل وارفعي الصورة.</li><li>فريق AVIO بيراجع التحويل ويأكد الحجز.</li></ol>'+
 '<div class="lb" style="font-weight:600">حوّلتي على أنهي رقم؟</div><div class="vc">'+C.vodafone.map(function(n){return '<div class="vcn'+(D.vcsel===n?' sel':'')+'" data-vc="'+n+'"><span>'+n+'</span><button type="button" data-cp="'+n+'">نسخ</button></div>'}).join('')+'</div><div class="err" id="e_vc"></div>'+
 fld('amount','المبلغ اللي حوّلتيه (ج.م)','<input id="f_amount" inputmode="numeric" value="'+esc(D.amount)+'">','الحد الأدنى '+money(min))+fld('tx','رقم العملية / المرجع (لو متاح)','<input id="f_tx" value="'+esc(D.tx)+'">')+fld('pdate','تاريخ التحويل','<input id="f_pdate" type="date" max="'+today()+'" value="'+esc(D.pdate||today())+'">')+
 '<div class="fld" id="w_receipt"><div class="lb">صورة الإيصال (JPG, PNG, WebP)</div><label class="drop" for="f_receipt" id="drop">'+(S.receipt?'<b>تم اختيار الصورة ✓</b><img src="'+S.receipt.url+'" alt="الإيصال">':'اضغطي لاختيار صورة الإيصال')+'</label><input type="file" id="f_receipt" accept="image/jpeg,image/png,image/webp" style="display:none"><div class="err" id="e_receipt"></div></div>'+
 '<div class="hint">رفع الإيصال ما بيأكدش الحجز. الحجز بيتأكد بعد مراجعة فريق AVIO.</div>'}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function tomorrow(){var d=new Date(Date.now()+864e5);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function wire(){
 $('#xbtn').onclick=closeForm;
 $$('.fld input,.fld select,.fld textarea').forEach(function(e){var c=function(){var w=e.closest('.fld');if(w)w.classList.remove('bad')};e.addEventListener('input',c);e.addEventListener('change',c)});
 var bk=$('#bk');if(bk)bk.onclick=function(){save();S.step--;draw();$('.sheet').scrollTop=0};
 $('#nx').onclick=next;
 if(S.step===0){$$('[name=pk]').forEach(function(r){r.onchange=function(){S.pkg=r.value;$$('.opt').forEach(function(o){o.classList.remove('sel')});r.closest('.opt').classList.add('sel');$('#sm').innerHTML=sumHtml()}});$$('[data-fa]').forEach(function(c){c.onchange=function(){S.addons[c.dataset.fa]=c.checked;$('#sm').innerHTML=sumHtml()}})}
 if(S.step===1){$('#f_same').onchange=function(){$('#wa').style.display=this.checked?'none':''}}
 if(S.step===3){$$('[name=in]').forEach(function(r){r.onchange=function(){S.intent=r.value;$$('.opt').forEach(function(o){o.classList.remove('sel')});$$('[name=in]').forEach(function(x){if(x.checked)x.closest('.opt').classList.add('sel')});$('#payb').style.display=S.intent==='pay'?'':'none'}});
  $$('[data-vc]').forEach(function(v){v.onclick=function(){D.vcsel=v.dataset.vc;$$('.vcn').forEach(function(x){x.classList.toggle('sel',x===v)})}});
  $$('[data-cp]').forEach(function(b){b.onclick=function(ev){ev.stopPropagation();var n=b.dataset.cp;(navigator.clipboard?navigator.clipboard.writeText(n):Promise.reject()).then(function(){b.textContent='تم ✓'},function(){b.textContent=n});setTimeout(function(){b.textContent='نسخ'},1800)}});
  var fr=$('#f_receipt');if(fr)fr.onchange=function(){pickReceipt(fr.files[0])}}
}
function bad(id,msg){var w=$('#w_'+id);if(w)w.classList.add('bad');var e=$('#e_'+id);if(e){e.textContent=msg;e.style.display='block'}}
function clearBad(){$$('.fld.bad').forEach(function(w){w.classList.remove('bad')});$$('.err').forEach(function(e){e.style.display='none'})}
function normPhone(v){var s=digits(v).replace(/[^0-9+]/g,'');if(s.indexOf('+20')===0)s='0'+s.slice(3);else if(s.indexOf('0020')===0)s='0'+s.slice(4);else if(/^20(1[0125]\d{8})$/.test(s))s='0'+s.slice(2);else if(/^1[0125]\d{8}$/.test(s))s='0'+s;return s}
function okPhone(s){return /^01[0125]\d{8}$/.test(s)}
function validate(){save();clearBad();var s=S.step,ok=true,first=null;function B(id,m){bad(id,m);ok=ok&&false;first=first||id}
 if(s===1){if(D.name.trim().length<3)B('name','اكتبي اسمك بالكامل.');if(!okPhone(normPhone(D.phone)))B('phone','اكتبي رقم موبايل مصري صحيح، مثال 01012345678.');if(!D.same&&!okPhone(normPhone(D.whatsapp)))B('wa','اكتبي رقم واتساب صحيح.');if(D.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(D.email))B('email','الإيميل مش مظبوط.')}
 if(s===2){if(!D.date||D.date<tomorrow())B('date','اختاري تاريخ من بكرة وطالع.');if(!D.time)B('time','اختاري الوقت.');if(!D.venue)B('venue','اختاري نوع المكان.');if(D.loc.trim().length<2)B('loc','اكتبي المنطقة أو اسم المكان.');var g=Number(digits(D.guests));if(!(g>=1&&g<=1000))B('guests','اكتبي عدد الضيوف (رقم).')}
 if(s===3){if(S.intent==='pay'){var t=total(),a=Number(digits(D.amount)),min=Math.ceil(t*C.depositMinPct/100);if(!(a>0))B('amount','اكتبي المبلغ المحوّل.');else if(a<min)B('amount','الحد الأدنى للعربون '+money(min)+'.');else if(a>t)B('amount','المبلغ أكبر من إجمالي الباقة.');if(!D.pdate)B('pdate','اختاري تاريخ التحويل.');if(!S.receipt)B('receipt','لازم ترفعي صورة الإيصال.')}
  if(!D.consent){bad('consent','لازم توافقي علشان نقدر نتواصل معاكي.');var ec=$('#e_consent');ec.style.display='block';ok=false;first=first||'consent'}}
 if(!ok){var w=$('#w_'+first)||$('#e_'+first);if(w&&w.scrollIntoView)w.scrollIntoView({block:'center',behavior:'smooth'});var f=$('#f_'+first);if(f&&f.focus)try{f.focus({preventScroll:true})}catch(e){}}
 return ok}
function next(){if(!validate())return;if(S.step<3){S.step++;draw();$('.sheet').scrollTop=0}else submit()}
/* receipt: validate type, shrink big phone photos so the upload stays small */
function pickReceipt(f){clearBad();if(!f)return;var okT=['image/jpeg','image/png','image/webp'];if(okT.indexOf(f.type)<0){bad('receipt','نوع الملف غير مدعوم. استخدمي JPG أو PNG أو WebP.');return}
 if(f.size>20*1024*1024){bad('receipt','الصورة كبيرة قوي. اختاري صورة أصغر.');return}
 var rd=new FileReader();rd.onerror=function(){bad('receipt','تعذّر قراءة الصورة. جرّبي صورة تانية.')};
 rd.onload=function(){var im=new Image();im.onerror=function(){bad('receipt','الصورة دي مش بتفتح. جرّبي صورة تانية.')};im.onload=function(){
  var MAX=1400,w=im.width,h=im.height,k=Math.min(1,MAX/Math.max(w,h)),cv=document.createElement('canvas');cv.width=Math.round(w*k);cv.height=Math.round(h*k);var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(im,0,0,cv.width,cv.height);
  var q=.74,url=cv.toDataURL('image/jpeg',q);while(url.length>550000&&q>.4){q-=.08;url=cv.toDataURL('image/jpeg',q)}
  if(url.length>4200000){bad('receipt','الصورة كبيرة قوي. اختاري صورة أصغر.');return}
  S.receipt={url:url,mime:'image/jpeg',b64:url.split(',')[1]};save();draw();var d=$('#w_receipt');if(d)d.scrollIntoView({block:'center'})};im.src=rd.result};rd.readAsDataURL(f)}
/* ---------- submit ---------- */
function payload(){var p=pkgById(S.pkg),wa=D.same?normPhone(D.phone):normPhone(D.whatsapp);
 var o={m:'intake',k:C.backend.key,kind:'booking',ref:S.ref,hp:'',name:D.name.trim(),phone:normPhone(D.phone),whatsapp:wa,email:D.email.trim(),occasion:'خطوبة',date:D.date,time:D.time,venue_type:D.venue,location:D.loc.trim(),address:D.addr.trim(),guests:Number(digits(D.guests)),notes:D.notes.trim(),
  package:{id:p.id,name:p.name,price:priceOf(p)},addons:C.addons.filter(function(a){return S.addons[a.id]}).map(function(a){return {id:a.id,name:a.name,price:priceOf(a)}}),total:total(),intent:S.intent,consent:true,page:C.backend.pageName};
 if(S.intent==='pay'){o.payment={amount:Number(digits(D.amount)),number:D.vcsel,tx:D.tx.trim(),date:D.pdate};if(deferReceipt()){o.defer_receipt=true}else{o.receipt={b64:S.receipt.b64,mime:S.receipt.mime}}}
 return o}
function showAlert(m){var a=$('#alert');if(a){a.textContent=m;a.classList.add('on');a.scrollIntoView({block:'center'})}}
function submit(){if(S.busy)return;if(/PASTE_|^$/.test(C.backend.key)){showAlert('الصفحة لسه مش متوصلة بالنظام. فريق AVIO هيفعّلها قريب.');return}
 S.busy=true;var b=$('#nx');b.disabled=true;b.textContent='جاري الإرسال...';
 var T0=performance.now(),body=JSON.stringify(payload());window.AVIO_LAST={bytes:body.length,t0:T0};
 var ctl=window.AbortController?new AbortController():null,to=setTimeout(function(){ctl&&ctl.abort()},70000);
 b.textContent='جاري رفع الإيصال...';
 var st1=setTimeout(function(){if(S.busy)b.textContent='جاري التأكيد...'},1200);
 var st2=setTimeout(function(){if(S.busy)b.textContent='لسه بنأكد الحجز... استنى ثانية'},7000);
 bookingFetch(body,0).then(function(res){
  clearTimeout(to);clearTimeout(st1);clearTimeout(st2);var r=res.j;
  window.AVIO_LAST.status=res.s;window.AVIO_LAST.head=(res.raw||'').slice(0,80);
  if(!r){S.busy=false;b.disabled=false;b.textContent='إعادة المحاولة';showAlert('الاتصال ضعيف ومش متأكدين إن الطلب وصل. اضغطي "إعادة المحاولة". مش هيتسجل مرتين.');return}
  S.busy=false;window.AVIO_LAST.ms=Math.round(performance.now()-T0);
  if(r.ok&&r.booking===true){var rec=S.receipt;done(r);if(rec&&deferReceipt())sendReceipt(S.ref,rec)}else if(r.ok){b.disabled=false;b.textContent='إرسال الطلب';showAlert('النظام لسه بيتجهز لاستقبال الحجز. فريق AVIO هيفعّله قريب.')}else{b.disabled=false;b.textContent='إرسال الطلب';showAlert(r.error||'تعذّر إرسال الطلب. جرّبي تاني.')}
 }).catch(function(e){clearTimeout(to);clearTimeout(st1);clearTimeout(st2);S.busy=false;b.disabled=false;b.textContent='إعادة المحاولة';window.AVIO_LAST.err=String(e&&e.name||e);showAlert('الاتصال ضعيف ومش متأكدين إن الطلب وصل. اضغطي "إعادة المحاولة". مش هيتسجل مرتين.')})}
/* ---------- receipt upload: its own call, after the confirmation is on screen ----------
   Never blocks the client and never shows an error: the lead is already in and the
   payment is already pending review. Safe to be late, safe to run twice.
   The backend's success field is checked in ONE place: receiptOk(). */
/* One switch for the two-call flow. false = the booking call carries the receipt inline
   (the shape the DEV deployment accepts today). true = booking defers, receipt goes in
   its own background call. Flip C.backend.deferReceipt when the backend confirms it. */
/* Booking POST. If the backend answers {ok:false, busy:true, retry_after:N} the script
   was locked, not the request wrong: wait N seconds and try again, up to 3 tries total.
   Anything else is a real answer and goes straight back to the caller. */
function bookingFetch(body,tries){
 tries=tries||0;
 return fetch(C.backend.endpoint,{method:'POST',body:body}).then(function(res){
  return res.text().then(function(t){return {s:res.status,t:t}})}).then(function(res){
  var j=null;try{j=JSON.parse(res.t)}catch(e){}
  if(j&&j.busy===true&&tries<2&&(typeof j.retry_after!=='number'||j.retry_after<=10)){
   var wait=(typeof j.retry_after==='number'?j.retry_after:2)*1000;
   window.AVIO_LAST.retries=(tries+1);
   return new Promise(function(ok){setTimeout(ok,wait)}).then(function(){return bookingFetch(body,tries+1)});
  }
  return {s:res.s,j:j,raw:res.t,tries:tries};
 });
}
function deferReceipt(){return !!(C.backend&&C.backend.deferReceipt)}
function receiptOk(j){if(!j)return false;if(j.ok===false)return false;return true}
function sendReceipt(ref,rec){
 if(!ref||!rec||!rec.b64)return;
 var body=JSON.stringify({m:'intake',k:C.backend.key,kind:'receipt',ref:ref,
  receipt:{b64:rec.b64,mime:rec.mime||'image/jpeg',name:'receipt.jpg'}});
 window.AVIO_RECEIPT={ref:ref,bytes:body.length,t0:performance.now(),done:false,ok:false};
 fetch(C.backend.endpoint,{method:'POST',body:body,keepalive:true}).then(function(res){return res.text()}).then(function(t){
  var j=null;try{j=JSON.parse(t)}catch(e){}
  window.AVIO_RECEIPT.ms=Math.round(performance.now()-window.AVIO_RECEIPT.t0);
  window.AVIO_RECEIPT.ok=receiptOk(j);window.AVIO_RECEIPT.raw=String(t).slice(0,200);window.AVIO_RECEIPT.done=true;
 }).catch(function(e){window.AVIO_RECEIPT.err=String((e&&e.name)||e);window.AVIO_RECEIPT.done=true})}
function done(r){var ref=r.ref||S.ref,pay=S.intent==='pay';try{sessionStorage.removeItem('avioRef')}catch(e){}
 var m=C.msgs.received.replace('[REF]',ref)+(pay?'\n\n'+C.msgs.payment:'');
 var nums=(C.handoff&&C.handoff.numbers)||[];function waUrl(n){return 'https://wa.me/'+String(n).replace(/\D/g,'').replace(/^0/,'20')+'?text='+encodeURIComponent(hmsg)}
 var p=pkgById(S.pkg),ad=C.addons.filter(function(x){return S.addons[x.id]}).map(function(x){return x.name}).join('، ');
 var hmsg=['أهلاً AVIO، أنا '+D.name.trim()+'.','رقم الطلب: '+ref,'الباقة: '+p.name+(ad?' + '+ad:''),'الإجمالي: '+(total()==null?'-':money(total())),pay?'المبلغ المحوّل: '+money(Number(digits(D.amount)))+' على '+D.vcsel:'الطلب: حجز بدون تحويل',pay&&D.tx.trim()?'رقم العملية: '+D.tx.trim():'','تاريخ المناسبة: '+D.date+(D.time?' '+D.time:''),'المكان: '+D.venue+(D.loc.trim()?' - '+D.loc.trim():''),'موبايل: '+normPhone(D.phone),'','شكرًا لاختياركم AVIO. بعتنا الإيصال ومستنيين مراجعة حالة الدفع.'].filter(function(l,i,arr){return l!==''||arr[i-1]!==''}).join('\n');
 var h='';if(nums.length){h='<a class="btn p" id="wa1" style="margin-top:14px;width:100%" href="'+esc(waUrl(nums[0]))+'">ابعتي الرسالة على واتساب</a>'+
  (nums[1]?'<a class="btn o" style="margin-top:10px;width:100%" href="'+esc(waUrl(nums[1]))+'">أو ابعتي للرقم التاني</a>':'')+
  '<div class="stt" id="wcd" style="margin-top:10px;text-align:center"></div>'}
 box.innerHTML='<div class="done"><div class="ck">✓</div><h2 style="font-size:26px">'+(pay?'استلمنا بيانات التحويل':'وصلنا طلبك')+'</h2><div class="stt">رقم الطلب</div><div class="refb">'+esc(ref)+'</div>'+(pay?'<div class="alert on" style="background:#fff3cd;color:#664d03">حالة الدفع: في انتظار المراجعة. الحجز لسه مش مؤكد.</div>':'')+h+'<pre>'+esc(m)+'</pre><button class="btn o" id="cl" style="margin-top:12px;width:100%">إغلاق</button></div>';$('#cl').onclick=function(){clearInterval(tm);closeForm()};S.receipt=null;D.consent=false;
 var tm=null;if(nums.length&&(C.handoff.autoSeconds||0)>0){var left=C.handoff.autoSeconds,cd=$('#wcd');cd.textContent='هنحوّلك على واتساب خلال '+left+' ثواني';window.AVIO_HANDOFF={url:waUrl(nums[0]),msg:hmsg};
  tm=setInterval(function(){left--;if(left<=0){clearInterval(tm);if(!C.handoff.noRedirect)location.href=waUrl(nums[0])}else cd.textContent='هنحوّلك على واتساب خلال '+left+' ثواني'},1000);
  $('#wa1').addEventListener('click',function(){clearInterval(tm)});$$('.done .btn.o').forEach(function(x){x.addEventListener('click',function(){clearInterval(tm)})})}}
ov.addEventListener('click',function(e){if(e.target===ov)closeForm()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov.classList.contains('on'))closeForm()});
render();
syncCatalog();
window.AVIO_DEBUG={S:S,D:D,payload:payload,total:total,deadline:offerDeadline,secsLeft:cairoSecsLeft};
})();
