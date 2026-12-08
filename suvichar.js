/* JDR "आज का सुविचार" box v1. Reads suvichar.json (GitHub Pages), picks today's entry by IST date,
   renders photo + सुविचार + 2-line शायरी + tiny photo credit. Hindi mode = only Hindi, English mode = only English.
   Fails silently (box stays collapsed). Height is reserved by CSS to avoid page jumping. */
(function(root){
  var URL='https://harshshivhare73-glitch.github.io/jdr-data/suvichar.json';
  var T={hi:{title:'आज का सुविचार',sh:'आज की शायरी',ph:'फोटो'},
         en:{title:'Thought for the day',sh:'Couplet of the day',ph:'Photo'}};
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function safeUrl(u){u=String(u||'');return /^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(u)||/^https:\/\/commons\.wikimedia\.org\//.test(u)?u:'';}
  function todayIST(now){var d=new Date((now==null?Date.now():now)+5.5*36e5);return d.toISOString().slice(0,10);}
  function dayIndex(iso){var p=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');if(!p)return 0;
    var y=+p[1],t=Date.UTC(y,+p[2]-1,+p[3]),s=Date.UTC(y,0,1);return Math.round((t-s)/864e5);}
  function pick(data,iso){
    if(!data||!data.s||!data.s.length||!data.h||!data.h.length)return null;
    var i=dayIndex(iso),row=(data.days&&data.days[i])||[i%data.s.length,i%data.h.length,data.p&&data.p.length?i%data.p.length:-1];
    var s=data.s[row[0]%data.s.length],h=data.h[row[1]%data.h.length],p=(data.p&&data.p.length&&row[2]>=0)?data.p[row[2]%data.p.length]:null;
    return {s:s,h:h,p:p};
  }
  function render(data,L,iso){
    L=L==='en'?'en':'hi';var t=T[L],e=pick(data,iso);if(!e)return '';
    var out='<div class="jdr-sv-in">';
    var img=e.p&&safeUrl(e.p.img),page=e.p&&safeUrl(e.p.page);
    if(img){var alt=L==='en'?e.p.en:e.p.hi;
      out+='<div class="jdr-sv-ph"><img src="'+esc(img)+'" alt="'+esc(alt||'')+'" loading="lazy" decoding="async" width="640" height="360" referrerpolicy="no-referrer" onerror="this.parentNode.style.display=\'none\'"></div>';}
    out+='<div class="jdr-sv-tx"><div class="jdr-sv-t">'+esc(t.title)+'</div>';
    var sa=L==='en'?e.s.aen:e.s.ahi;
    out+='<p class="jdr-sv-s">'+esc(L==='en'?e.s.en:e.s.hi)+(sa?' <span class="jdr-sv-a">\u2014 '+esc(sa)+'</span>':'')+'</p>';
    var hl=L==='en'?e.h.en:e.h.hi,ha=L==='en'?e.h.aen:e.h.ahi;
    out+='<div class="jdr-sv-t2">'+esc(t.sh)+'</div><p class="jdr-sv-h"><i>'+esc(hl[0])+'<br>'+esc(hl[1])+'</i>'+(ha?'<br><span class="jdr-sv-a">\u2014 '+esc(ha)+'</span>':'')+'</p>';
    if(img){var cr=esc(t.ph)+': '+esc(e.p.au)+(e.p.lic&&!/see file/i.test(e.p.lic)?', '+esc(e.p.lic):'')+', Wikimedia';
      out+='<div class="jdr-sv-cr">'+(page?'<a href="'+esc(page)+'" target="_blank" rel="noopener nofollow">'+cr+'</a>':cr)+'</div>';}
    return out+'</div></div>';
  }
  function siteEN(){try{var R_=document.documentElement;if(R_&&R_.classList&&R_.classList.contains('jdr-js'))return R_.classList.contains('jdr-en');if(/translate\.goog$/.test(location.hostname))return true;if(/(^|[?&])jdr_lang=en/.test(location.search))return true;if(/(^|;\s*)googtrans=\/hi\/en/.test(document.cookie))return true;if(/(^|;\s*)jdr_lang=en/.test(document.cookie))return true;}catch(e){}return /^en/i.test(document.documentElement.lang||'');}
  function init(){
    var box=document.getElementById('jdr-suvichar');if(!box||!window.fetch)return;
    function off(){box.hidden=true;box.className+=' off';}
    var done=false,tries=0,kill=setTimeout(function(){if(!done){done=true;off();}},30000);
    function get(){tries++;
      fetch(URL+'?v='+todayIST()+(tries>1?'&r='+Date.now():''),{cache:tries>1?'reload':'default'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
        if(done)return;var h=render(d,siteEN()?'en':'hi',todayIST());done=true;clearTimeout(kill);if(!h){off();return;}
        box.innerHTML=h;box.hidden=false;box.className+=' on';
      })['catch'](function(){if(done)return;if(tries<3){setTimeout(get,1500);return;}done=true;clearTimeout(kill);off();});}
    get();
  }
  root.JDRSuvichar={render:render,pick:pick,dayIndex:dayIndex,todayIST:todayIST,esc:esc,init:init};
  if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();}
})(typeof window!=='undefined'?window:globalThis);
