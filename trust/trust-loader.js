/* JDR trust-page loader (2026-12-13). Blogger page carries a short typed summary;
   this replaces it with the full text from GitHub Pages. If fetch fails, the typed summary stays. */
(function(){try{
var BASE='https://harshshivhare73-glitch.github.io/jdr-data/trust/';
function fill(el,url){fetch(url,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){if(t&&t.length>200)el.innerHTML=t;}).catch(function(){});}
var hi=document.querySelectorAll('[data-jdr-trust]');
for(var i=0;i<hi.length;i++){var id=hi[i].getAttribute('data-jdr-trust');if(!/^[a-z]+$/.test(id))continue;
 fill(hi[i],BASE+id+'.hi.html');
 var pb=hi[i].parentNode,en=pb?pb.querySelector('.jdr-en-version[data-jdr-trust-en]'):null;
 if(en)fill(en,BASE+id+'.en.html');}
}catch(e){}})();
