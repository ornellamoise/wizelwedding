/* Navigation « figée » entre Programme / Infos pratiques / Hébergement / RSVP :
   l'en-tête (logo + menu) ne bouge jamais, seul le contenu change. */
(function(){
var PG=/(^|\/)(programme|infos|hebergement|rsvp)\.html$/;
if(!PG.test(location.pathname)||!window.fetch||!window.DOMParser||!history.pushState)return;
var ael=window.addEventListener.bind(window),rel=window.removeEventListener.bind(window);
var rec=[],fresh=null,cache={},busy=null;
window.addEventListener=function(t,f,o){
 if(t==='resize'||t==='load'||t==='DOMContentLoaded'){var r={t:t,f:f,o:o};rec.push(r);if(fresh)fresh.push(r)}
 return ael(t,f,o);
};
function key(u){return u.pathname}
function get(u){
 var k=key(u);
 if(!cache[k])cache[k]=fetch(u.pathname,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(h){
  var d=new DOMParser().parseFromString(h,'text/html');return preload(d,u).then(function(){return d});
 });
 return cache[k];
}
function preload(d,u){
 var base=u.href,ps=[];
 [].slice.call(d.querySelectorAll('#page img')).forEach(function(i){
  var s=i.getAttribute('src');if(!s)return;
  ps.push(new Promise(function(ok){var im=new Image();im.onload=im.onerror=ok;im.src=new URL(s,base).href;if(im.decode)im.decode().then(ok,ok)}));
 });
 return Promise.race([Promise.all(ps),new Promise(function(ok){setTimeout(ok,2500)})]);
}
function run(code,parent){var s=document.createElement('script');s.text=code;(parent||document.body).appendChild(s);s.parentNode.removeChild(s)}
function execIn(root){
 [].slice.call(root.querySelectorAll('script')).forEach(function(o){
  if(o.src)return;var c=o.textContent;o.parentNode.removeChild(o);run(c);
 });
}
function headerOf(doc){return doc.querySelector('#page header')}
function swap(d,u,push){
 var page=document.getElementById('page'),h=headerOf(document),nh=headerOf(d),
     hp=h.parentNode,nhp=nh.parentNode;
 /* styles propres à la page */
 [].slice.call(document.head.querySelectorAll('style[data-pg]')).forEach(function(s){s.parentNode.removeChild(s)});
 [].slice.call(d.head.querySelectorAll('style')).forEach(function(s){var n=document.importNode(s,true);n.setAttribute('data-pg','1');document.head.appendChild(n)});
 /* scripts de fin de page précédents */
 [].slice.call(document.body.querySelectorAll(':scope > script[data-pg]')).forEach(function(s){s.parentNode.removeChild(s)});
 /* menu : seul l'état actif change */
 var ol=h.querySelectorAll('nav a'),nl=nh.querySelectorAll('nav a');
 [].forEach.call(ol,function(a,i){var b=nl[i];if(!b)return;a.setAttribute('style',b.getAttribute('style')||'');if(b.hasAttribute('aria-current'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 /* contenu */
 while(h.nextSibling)hp.removeChild(h.nextSibling);
 while(hp.nextSibling)hp.parentNode.removeChild(hp.nextSibling);
 var n=nh.nextSibling,frag=document.createDocumentFragment();
 while(n){frag.appendChild(document.importNode(n,true));n=n.nextSibling}
 hp.appendChild(frag);
 var after=document.createDocumentFragment(),m=nhp.nextSibling;
 while(m){after.appendChild(document.importNode(m,true));m=m.nextSibling}
 hp.parentNode.appendChild(after);
 var st=nhp.getAttribute('style');if(st!==null)hp.setAttribute('style',st);
 document.documentElement.classList.remove('nope');
 document.title=d.title;
 if(push)history.pushState({ww:1},'',u.pathname+u.search+u.hash);
 /* anciens écouteurs de mise à l'échelle */
 rec.forEach(function(r){rel(r.t,r.f,r.o)});rec=[];fresh=[];
 /* scripts d'en-tête (mise à l'échelle) puis scripts de la page */
 [].slice.call(d.head.querySelectorAll('script:not([src])')).forEach(function(s){run(s.textContent,document.head)});
 execIn(hp);
 [].slice.call(d.body.children).forEach(function(s){
  if(s.tagName==='SCRIPT'&&!s.src){var c=document.createElement('script');c.setAttribute('data-pg','1');c.text=s.textContent;document.body.appendChild(c)}
 });
 var f=fresh;fresh=null;
 f.forEach(function(r){if(r.t!=='resize'){try{r.f.call(window,new Event(r.t))}catch(e){}}});
 try{window.dispatchEvent(new Event('resize'))}catch(e){}
 try{if(window.__wwGuest)window.__wwGuest()}catch(e){}
 window.scrollTo(0,0);
}
function go(href,push){
 var u=new URL(href,location.href);
 if(u.pathname===location.pathname&&push)return;
 var my=busy=Math.random();
 get(u).then(function(d){if(busy!==my)return;swap(d,u,push)}).catch(function(){delete cache[key(u)];location.href=u.href});
}
/* marque les styles d'origine comme propres à la page */
function mark(){[].slice.call(document.head.querySelectorAll('style')).forEach(function(s){s.setAttribute('data-pg','1')});[].slice.call(document.body.querySelectorAll(':scope > script')).forEach(function(s){if(!s.src)s.setAttribute('data-pg','1')})}
function ready(){
 mark();
 try{history.replaceState({ww:1},'',location.href)}catch(e){}
 /* précharge les autres pages */
 ['programme','infos','hebergement','rsvp'].forEach(function(n){var u=new URL(n+'.html',location.href);if(u.pathname!==location.pathname)setTimeout(function(){get(u).catch(function(){delete cache[key(u)]})},400)});
}
ael('click',function(e){
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;
 var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;
 if(a.target&&a.target!=='_self')return;
 var u;try{u=new URL(a.href,location.href)}catch(x){return}
 if(u.origin!==location.origin||!PG.test(u.pathname))return;
 e.preventDefault();e.stopImmediatePropagation();go(u.href,true);
},true);
ael('popstate',function(){if(PG.test(location.pathname))go(location.href,false)});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
})();
