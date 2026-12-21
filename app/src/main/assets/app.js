(function(){
'use strict';
var B=window.BOOK,C=B.c,$=function(i){return document.getElementById(i)},view=$('view');
var N=window.Android||null;
function load(k,d){try{var v=N?N.get(k):localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{v=JSON.stringify(v);N?N.put(k,v):localStorage.setItem(k,v)}catch(e){}}
function bn(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function plain(s){return s.replace(/\[\^[০-৯]+\]/g,'').replace(/\*\*/g,'')}
function fmt(s){return esc(s)
 .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>')
 .replace(/([\u0600-\u06ff][\u0600-\u06ff ]*[\u0600-\u06ff])/g,'<span class="ar-i" lang="ar" dir="rtl">$1</span>')
 .replace(/\[\^([০-৯]+)\]/g,'<sup><a href="#" role="button" data-f="$1" aria-label="টীকা $1">$1</a></sup>')
 .replace(/ ([:?!])/g,'\u00a0$1')}
var set=load('set',{fs:18,th:'light'}),marks=load('marks',[]),last=load('last',null);
var stack=[],cur=null,sel=null,scrollT=0;
function idx(id){for(var i=0;i<C.length;i++)if(C[i].id===id)return i;return -1}
function blk(c,k){for(var i=0;i<c.b.length;i++)if(c.b[i].i===k)return c.b[i];return null}
function applySet(){document.documentElement.className=set.th==='light'?'':set.th;document.documentElement.style.setProperty('--fs',set.fs+'px');if(N)N.theme(set.th)}
function hideAct(){if(sel){sel.classList.remove('on');sel=null}$('act').classList.remove('s')}
function closeSheet(){$('sheet').classList.remove('s');$('shade').classList.remove('s')}
function openSheet(h){hideAct();$('sheet').innerHTML=h;$('sheet').scrollTop=0;$('sheet').classList.add('s');$('shade').classList.add('s')}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('s');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('s')},1600)}

/* navigation */
function go(s,noPush){
 if(cur&&!noPush){cur.y=view.scrollTop;stack.push(cur)}
 cur=s;hideAct();closeSheet();
 $('back').style.display=s.v==='home'?'none':'';
 $('bSearch').style.display=s.v==='search'?'none':'';
 $('bMarks').style.display=s.v==='marks'?'none':'';
 view.innerHTML='';({home:home,read:read,search:search,marks:marksV,about:about})[s.v](s);
 if(s.hl==null)view.scrollTop=s.y||0;
 progress();
}
function back(){
 if($('sheet').classList.contains('s')){closeSheet();return true}
 if(sel){hideAct();return true}
 if(!stack.length)return false;
 go(stack.pop(),true);return true}
window.appBack=back;
function title(t){$('ttl').textContent=t}

var star='<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="10" width="28" height="28"/><rect x="10" y="10" width="28" height="28" transform="rotate(45 24 24)"/><circle cx="24" cy="24" r="8"/></svg>';
function home(){
 title('সহজ কিতাবুল ঈমান');
 var h='<div class="cover">'+star+'<div class="s">সহজ</div><div class="t">কিতাবুল ঈমান</div><div class="a">সম্পাদনা<br><b>আল্লামা মুফতী মনসূরুল হক দামাত বারাকাতুহুম</b><br>সংকলন<br><b>দিদারুল আলম</b></div></div><div class="wrap">';
 if(last&&idx(last.id)>=0)h+='<button class="cont" data-cont="1"><small>যেখানে পড়ছিলেন</small><b>'+esc(C[idx(last.id)].title)+'</b></button>';
 h+='<div class="lab" style="margin-top:0">সূচিপত্র (মূল বইয়ের পৃষ্ঠাসহ)</div><div class="toc">';
 C.forEach(function(c){h+='<button data-c="'+c.id+'"'+(/^[১-৬]।/.test(c.title)?' class="sub"':'')+'><span class="x">'+esc(c.title)+'</span><span class="g">'+bn(c.p)+'</span></button>'});
 h+='<button data-v="about"><span class="x">কিতাব ও অ্যাপ পরিচিতি</span></button></div></div>';
 view.innerHTML=h}

function read(s){
 var i=idx(s.id),c=C[i],h='<article class="wrap ch"><h2>'+esc(c.title)+'</h2>';title(c.title);
 c.b.forEach(function(b){var k=b.i,id=' data-k="'+k+'"',bm=isMark(c.id,k)?' bm':'',d=b.d?' d':'';
  if(b.t==='h')h+='<h3'+id+'>'+fmt(b.x)+'</h3>';
  else if(b.t==='ar')h+='<p class="ar'+bm+'" lang="ar"'+id+'>'+esc(b.x)+'</p>';
  else if(b.t==='li')h+='<p class="li'+d+bm+'"'+id+'><span class="n">'+esc(b.n)+'</span><span class="c">'+fmt(b.x)+'</span></p>';
  else h+='<p class="'+(b.t==='p'?'':b.t)+d+bm+'"'+id+'>'+fmt(b.x)+'</p>'});
 h+='<div class="nav">'+(i?'<button data-go="'+C[i-1].id+'"><small>আগের অধ্যায়</small>'+esc(C[i-1].title)+'</button>':'')+(i<C.length-1?'<button data-go="'+C[i+1].id+'"><small>পরের অধ্যায়</small>'+esc(C[i+1].title)+'</button>':'')+'</div></article>';
 view.innerHTML=h;
 if(s.hl!=null){var e=view.querySelector('[data-k="'+s.hl+'"]');if(e){view.scrollTop=e.offsetTop-view.offsetTop-60;e.classList.add('hit');setTimeout(function(){e.classList.remove('hit')},2200)}s.y=view.scrollTop;s.hl=null}
 keep()}
/* Reading position is stored as paragraph + offset so it survives font-size changes. */
function topPara(){var p=view.querySelectorAll('[data-k]'),t=view.scrollTop+view.offsetTop;for(var i=0;i<p.length;i++)if(p[i].offsetTop+p[i].offsetHeight>t)return{k:+p[i].getAttribute('data-k'),o:(t-p[i].offsetTop)/p[i].offsetHeight};return null}
function toPara(a){if(!a)return;var e=view.querySelector('[data-k="'+a.k+'"]');if(e)view.scrollTop=e.offsetTop-view.offsetTop+a.o*e.offsetHeight}
function keep(){if(cur.v!=='read')return;last={id:cur.id,a:view.scrollTop<40?null:topPara()};save('last',last)}
function progress(){var m=view.scrollHeight-view.clientHeight;$('prog').firstChild.style.width=cur.v==='read'?(m>0?Math.min(100,view.scrollTop/m*100):100)+'%':'0'}
view.addEventListener('scroll',function(){progress();clearTimeout(scrollT);scrollT=setTimeout(keep,250)},{passive:true});
window.appPause=function(){clearTimeout(scrollT);keep()};

/* search */
function norm(s){return s.normalize?s.normalize('NFC'):s}
var IDX=null;
function index(){if(!IDX){IDX=[];C.forEach(function(c){c.b.forEach(function(b){IDX.push({c:c,k:b.i,x:(b.n&&b.n.length>1?b.n+' ':'')+plain(b.x)})})})}return IDX}
function search(s){
 title('খুঁজুন');view.innerHTML='<div class="wrap"><input class="q" type="search" placeholder="যেমন: তাকদীর" aria-label="কিতাবে খুঁজুন" autocomplete="off"><div id="res"></div></div>';
 var q=view.querySelector('.q'),t;q.value=s.q||'';
 q.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){s.q=q.value;results(s.q)},150)});
 q.addEventListener('keydown',function(e){if(e.key==='Enter')q.blur()});
 results(s.q||'');if(!s.q)q.focus()}
function results(q){
 var r=$('res');if(!r)return;q=norm(q||'').trim().replace(/\s+/g,' ');
 if(q.length<2){r.innerHTML='<p class="note">অন্তত দুটি অক্ষর লিখুন।</p>';return}
 var hit=[];index().forEach(function(e){var p=e.x.indexOf(q);if(p>=0)hit.push([e,p])});
 if(!hit.length){r.innerHTML='<p class="note">"'+esc(q)+'" কোথাও পাওয়া যায়নি। বানান বদলে বা ছোট শব্দ দিয়ে দেখুন।</p>';return}
 var h='<p class="note">'+bn(hit.length)+'টি অনুচ্ছেদে পাওয়া গেছে</p>';
 hit.forEach(function(a){var x=a[0].x,p=a[1],st=p>45?x.indexOf(' ',p-45)+1:0;if(st>p)st=p;var en=Math.min(x.length,p+q.length+70);if(en<x.length){var z=x.lastIndexOf(' ',en);if(z>p+q.length)en=z}
  h+='<button class="res" data-c="'+a[0].c.id+'" data-h="'+a[0].k+'"><small>'+esc(a[0].c.title)+'</small>'+(st?'… ':'')+esc(x.slice(st,p))+'<mark>'+esc(q)+'</mark>'+esc(x.slice(p+q.length,en))+(en<x.length?' …':'')+'</button>'});
 r.innerHTML=h}

/* bookmarks */
function isMark(id,k){return marks.some(function(m){return m.c===id&&m.k===k})}
function flip(id,k){var on=isMark(id,k);marks=on?marks.filter(function(m){return!(m.c===id&&m.k===k)}):[{c:id,k:k}].concat(marks);save('marks',marks);return !on}
function marksV(){
 title('বুকমার্ক');var h='<div class="wrap">';
 if(!marks.length)h+='<p class="note">এখনো কোনো বুকমার্ক নেই। পড়ার সময় কোনো অনুচ্ছেদে চাপ দিলে বুকমার্ক করার বোতাম আসবে।</p>';
 marks.forEach(function(m){var c=C[idx(m.c)];var b=c&&blk(c,m.k);if(!b)return;var x=plain(b.x);h+='<div class="row"><button class="res" data-c="'+m.c+'" data-h="'+m.k+'"><small>'+esc(c.title)+'</small>'+esc(x.length>110?x.slice(0,x.lastIndexOf(' ',110))+' …':x)+'</button><button class="del" data-del="'+m.c+'|'+m.k+'" aria-label="বুকমার্ক মুছুন"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'});
 view.innerHTML=h+'</div>'}

function about(){
 title('পরিচিতি');
 var r=[['সম্পাদনা','আল্লামা মুফতী মনসূরুল হক দামাত বারাকাতুহুম'],['সংকলন','দিদারুল আলম'],['প্রথম প্রকাশ','শাবান, ১৪৪৭ হিজরি, ফেব্রুয়ারি, ২০২৬ ঈসায়ী'],['দ্বিতীয় সংস্করণ','শাউয়াল, ১৪৪৭ হিজরি, এপ্রিল, ২০২৬ ঈসায়ী'],['তৃতীয় সংস্করণ','রজব, ১৪৪৮ হিজরি, ডিসেম্বর, ২০২৬ ঈসায়ী'],['প্রকাশক','দিদারুল আলম'],['স্বত্ব','প্রকাশক কর্তৃক সংরক্ষিত'],['অলঙ্করণ','আল মারজান কম্পিউটার, দেওভোগ, নারায়ণগঞ্জ'],['কিতাব সংগ্রহ','০১৭১৫২৯৫৬০০'],['অ্যাপ সংস্করণ',N?bn(N.version()):'—']];
 view.innerHTML='<div class="wrap"><table class="inf">'+r.map(function(a){return'<tr><td>'+a[0]+'</td><td>'+a[1]+'</td></tr>'}).join('')+'</table><p class="note">অ্যাপটি তৃতীয় সংস্করণ অনুসারে তৈরি। মূল বইয়ের ৪৮ পৃষ্ঠার (১০) নম্বরের উদাহরণ অ্যাপে রাখা হয়নি; সেখানে […] চিহ্ন দেওয়া আছে।</p><p class="note">এই অ্যাপ ইন্টারনেট ব্যবহার করে না এবং কোনো ব্যক্তিগত তথ্য সংগ্রহ করে না। বুকমার্ক ও পড়ার অবস্থান শুধু আপনার ফোনেই থাকে।</p><p class="note">ফন্ট: Noto Serif Bengali, Amiri (SIL Open Font License 1.1)</p></div>'}

function aa(){
 var T=[['light','সাদা'],['sepia','সেপিয়া'],['dark','রাত']];
 openSheet('<h4>লেখার আকার</h4><div class="size"><button data-fs="-2" aria-label="ছোট করুন" style="font-size:15px">অ</button><span>'+bn(set.fs)+'</span><button data-fs="2" aria-label="বড় করুন" style="font-size:24px">অ</button></div><h4>পাতার রং</h4><div class="th">'+T.map(function(t){return'<button data-th="'+t[0]+'" class="'+(set.th===t[0]?'on':'')+'" aria-pressed="'+(set.th===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>')}

document.addEventListener('click',function(ev){
 var t=ev.target,b=t.closest('button,a[data-f]'),g=function(a){return b.getAttribute(a)};
 if(t===$('shade')){closeSheet();return}
 if(b){
  if(b.tagName==='A')ev.preventDefault();
  if(b.id==='back'){back();return}
  if(b.id==='bSearch'){go({v:'search'});return}
  if(b.id==='bMarks'){go({v:'marks'});return}
  if(b.id==='bAa'){aa();return}
  if(g('data-f')){openSheet('<h4>টীকা '+g('data-f')+'</h4><div class="fn">'+esc(B.f[g('data-f')]||'')+'</div>');return}
  if(g('data-cont')){var a=last.a;go({v:'read',id:last.id});toPara(a);return}
  if(g('data-del')){var m=g('data-del').split('|');flip(m[0],+m[1]);marksV();return}
  if(g('data-go')){cur.y=0;cur={v:'read',id:g('data-go')};go(cur,true);return}
  if(g('data-v')){go({v:g('data-v')});return}
  if(g('data-c')){go({v:'read',id:g('data-c'),hl:g('data-h')==null?null:+g('data-h')});return}
  if(g('data-fs')){var p=cur.v==='read'?topPara():null;set.fs=Math.max(14,Math.min(32,set.fs+ +g('data-fs')));save('set',set);applySet();toPara(p);aa();return}
  if(g('data-th')){set.th=g('data-th');save('set',set);applySet();aa();return}
  if(g('data-a')&&sel){
   var k=+sel.getAttribute('data-k'),bl=blk(C[idx(cur.id)],k),x=(bl.n&&bl.n.length>1?bl.n+' ':'')+plain(bl.x)+'\n\n— সহজ কিতাবুল ঈমান, পৃষ্ঠা '+bn(bl.p);
   if(g('data-a')==='mark'){var on=flip(cur.id,k);sel.classList.toggle('bm',on);toast(on?'বুকমার্ক করা হয়েছে':'বুকমার্ক মুছে ফেলা হয়েছে')}
   else if(g('data-a')==='copy'){if(N)N.copy(x);toast('কপি হয়েছে')}
   else if(N)N.share(x);
   hideAct();return}
  return}
 var p2=t.closest('.ch p[data-k]'),was=sel;
 if(window.getSelection&&String(window.getSelection()))return;
 hideAct();
 if(p2&&p2!==was){sel=p2;p2.classList.add('on');$('act').firstChild.textContent=isMark(cur.id,+p2.getAttribute('data-k'))?'বুকমার্ক মুছুন':'বুকমার্ক';$('act').classList.add('s')}
});
applySet();go({v:'home'});
})();
