/* JDR help-page loader (2026-12-13). The Blogger page has a short typed summary;
   this replaces it with the full text from GitHub Pages. If the fetch fails, the summary stays. */
(function(){try{
var BASE='https://harshshivhare73-glitch.github.io/jdr-data/madad/';
function fill(el,url){fetch(url,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){if(t&&t.length>200)el.innerHTML=t;}).catch(function(){});}
var hi=document.querySelectorAll('[data-jdr-madad]');
for(var i=0;i<hi.length;i++){var id=hi[i].getAttribute('data-jdr-madad');if(!/^[a-z-]+$/.test(id))continue;
 fill(hi[i],BASE+id+'.hi.html');
 var pb=hi[i].parentNode,en=pb?pb.querySelector('.jdr-en-version[data-jdr-madad-en]'):null;
 if(en)fill(en,BASE+id+'.en.html');}
}catch(e){}})();
