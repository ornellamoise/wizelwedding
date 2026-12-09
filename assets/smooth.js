(function(){
var d=document.documentElement,done=false,w=window.innerWidth||390;
var st=document.createElement('style');
st.textContent='html{background:#FCF9F1}#page{zoom:'+(w/390*0.8)+'}body{opacity:0}html.wwr body{opacity:1;transition:opacity .3s ease}html.wwo body{opacity:0;transition:opacity .16s ease}';
(document.head||d).appendChild(st);
function go(){if(done)return;done=true;d.classList.remove('wwo');d.classList.add('wwr')}
setTimeout(go,1500);
function ready(){
 var p=[];
 try{if(document.fonts&&document.fonts.ready)p.push(document.fonts.ready)}catch(e){}
 [].slice.call(document.images).forEach(function(i){
  var r=i.getBoundingClientRect();
  if(r.top<window.innerHeight*1.2){p.push(i.decode?i.decode().catch(function(){}):Promise.resolve())}
 });
 Promise.all(p).then(function(){requestAnimationFrame(go)},go);
}
addEventListener('DOMContentLoaded',function(){requestAnimationFrame(ready)});
addEventListener('pageshow',function(e){if(e.persisted){done=false;go()}});
addEventListener('load',function(){
 try{['programme','infos','hebergement','rsvp'].forEach(function(n){
  var f=n+'.html';if(location.pathname.indexOf(f)>=0)return;
  var l=document.createElement('link');l.rel='prefetch';l.href=f;document.head.appendChild(l);
 })}catch(e){}
});
document.addEventListener('click',function(e){
 var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
 if(a.target&&a.target!=='_self')return;
 var u;try{u=new URL(a.href,location.href)}catch(x){return}
 if(u.origin!==location.origin||!/\.html$/.test(u.pathname)||u.pathname===location.pathname)return;
 e.preventDefault();d.classList.remove('wwr');d.classList.add('wwo');
 setTimeout(function(){location.href=a.href},170);
});
})();
