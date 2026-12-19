'use strict';
(() => {
 const $ = (q, el = document) => el.querySelector(q);
 const $$ = (q, el = document) => [...el.querySelectorAll(q)];
 const root = document.documentElement;
 function followExistingLink(){
   const alias=new Map([['#why','venue'],['#fare','fees']]).get(location.hash);
   if(alias)document.getElementById(alias)?.scrollIntoView();
 }
 followExistingLink();
 window.addEventListener('hashchange',followExistingLink);
 const cfg=JSON.parse($('#season').textContent);
 const deadline=Date.parse('2026-12-23T00:00:00+08:00');
 let early,clockOffset=0;
 const standardRate=()=>early?Math.round(cfg.regular*.95):cfg.regular;
 const cash=n=>n.toLocaleString('en-US');
 const dock=$('.dock'),foot=$('footer');
 const header = $('header');
 const hamburger = $('.hamb');
 function toggleMenu(open) {
   header.classList.toggle('open',open);
   hamburger.setAttribute('aria-expanded', String(open));
   hamburger.setAttribute('aria-label', open?'關閉選單':'開啟選單');
 }
 hamburger.addEventListener('click',()=>{
    const open=!header.classList.contains('open');
    toggleMenu(open);
    if(open)requestAnimationFrame(()=>$('nav a').focus({preventScroll:true}));
    else hamburger.focus({preventScroll:true});
 });
 header.addEventListener('focusout',e=>{if(e.relatedTarget && !header.contains(e.relatedTarget))toggleMenu(false)});
 $('nav').addEventListener('keydown',e=>{
   if(e.key==='Tab'&&header.classList.contains('open')){
     const links=$$('nav a');
     if(e.shiftKey&&e.target===links[0]||!e.shiftKey&&e.target===links.at(-1)){
       e.preventDefault();toggleMenu(false);hamburger.focus();
     }
   }
 });
 document.addEventListener('click',e=>{if(!hamburger.contains(e.target)) toggleMenu(false)});
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape' && header.classList.contains('open')){toggleMenu(false);hamburger.focus()}
 });
 // Motion is optional. Honor the OS and allow an explicit preference for the visit.
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const motion = $('.motion');
 function setStill(value) {
   root.classList.toggle('still',value);
   motion.title = value ? '播放動畫' : '暫停動畫';
   motion.setAttribute('aria-label',motion.title);
   document.dispatchEvent(new Event('motionchange'));
 }
 setStill(reduced.matches);
 motion.addEventListener('click',()=>setStill(!root.classList.contains('still')));
 reduced.addEventListener?.('change',e=>setStill(e.matches));
 const art=$('.art'),hero=$('.hero');
 const edge=$('.streaks');
 // Ink strokes at the edges leave the information clear.
 for(let i=0;i<22;i++){
   let p=document.createElement('i'),g=i%4;
   const x=[0,77,50,1][g]+(Math.random()-.45)*32;
   const y=[87,88,30,19][g]+(Math.random()-.5)*31;
   p.style.cssText='--w:'+(1+Math.random()*9)+'vw;--h:'+(1+Math.random()*3)+'px;--l:'+x+'%;--t:'+y+'%;--s:'+(2.5+Math.random()*3)+'s;--d:'+(-6*Math.random())+'s;--c:'+['#257bff','#ffffff','#76b3ff','#167bfc','#ffe500'][i%5];
   edge.append(p);
 }
 hero.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse'||root.classList.contains('still'))return;
   art.style.setProperty('--mx', (e.clientX/innerWidth-.5)*12+'px');
   art.style.setProperty('--my', (e.clientY/innerHeight-.5)*8+'px');
 });
 hero.addEventListener('pointerleave',()=>{art.style.removeProperty('--mx');art.style.removeProperty('--my')});
 if('IntersectionObserver' in window) {
   const reveals=new IntersectionObserver(entries=>entries.forEach(e=>{
     if(e.isIntersecting){e.target.classList.remove('prep');reveals.unobserve(e.target)}
   }),{threshold:.04});
   $$('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('prep');reveals.observe(el)}});
 }
 const reading=$('.reading');
 const sections=$$('nav a').map(a=>[a,$(a.hash)]);
 let queued=false;
 function watch(){
   const top=window.scrollY;
   const ht=header.offsetHeight, view=innerHeight;
   const max=root.scrollHeight-view;
   const rect=hero.getBoundingClientRect();
   if(rect.bottom>0&&!root.classList.contains('still'))art.style.setProperty('--drift', Math.max(0,top)*.105+'px');
   const showDock=innerWidth<=740 && rect.bottom<=ht+60 && foot.getBoundingClientRect().top>view - 5;
   if(dock.hidden===showDock)dock.hidden=!showDock;
   header.classList.toggle('dock-visible',showDock);
   const focus=sections.filter(([a,s])=>s.getBoundingClientRect().top < ht+view*.25).at(-1);
   sections.forEach(pair=>pair[0].classList.toggle('active',pair===focus));
   header.classList.toggle('down',top>24);
   reading.style.transform='scaleX('+Math.max(0,Math.min(1,top/Math.max(max,1)))+')';
   queued=false;
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(watch)}}
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',queue);watch();

 const light=$('#lightbox');
 $$('dialog').forEach(d=>{
   $('.close',d).onclick=()=>d.close();
   d.addEventListener('click',e=>{
     if(e.target!==d)return;
     const r=d.getBoundingClientRect();
     if(d===light||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
   });
 });
 const tap=$('.shuttle-tap'),fly=$('.fly');
 let returnShot;
 tap.addEventListener('click',()=>{
   if(root.classList.contains('still'))return;
   clearTimeout(returnShot);art.classList.remove('hit');
   void fly.offsetWidth;art.classList.add('hit');
   returnShot=setTimeout(()=>art.classList.remove('hit'),970);
 });
 function number(el,goal,format){
   const last=Number(el.dataset.anim);
   if(last)cancelAnimationFrame(last);
   if(root.classList.contains('still')){el.textContent=format(goal);return}
   const start=performance.now();
   const loop=t=>{
     const part=Math.min(1,Math.max(0,(t-start)/670));
     el.textContent=format(Math.round(goal*(1-(1-part)**3)));
     if(part<1&&!document.hidden&&!root.classList.contains('still'))el.dataset.anim=requestAnimationFrame(loop);
     else el.textContent=format(goal);
   };
   el.dataset.anim=requestAnimationFrame(loop);
 }
 if('IntersectionObserver' in window) {
   const monitor=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
     target.classList.toggle('inactive',!isIntersecting);
     if(isIntersecting&&!target.dataset.hasRun){
       target.dataset.hasRun='yes';
       if(target.matches('.facts'))$$('[data-figure]').forEach(el=>{
         const val=el.dataset.figure==='hourly'?cfg.regular/cfg.hours:cfg[el.dataset.figure];
         number(el,val,n=>String(n).padStart(2,'0'));
       });
       if(target.matches('.fixtures')){
         $$('.month time').forEach((el,i)=>el.style.setProperty('--slot',i));
         target.classList.add('flip-in');
       }
     }
   }),{threshold:0});
   [hero,$('.ticker'),$('.facts'),$('.fixtures')].forEach(el=>monitor.observe(el));
 }
 function sleep(){root.classList.toggle('backgrounded',document.hidden||!!$('dialog[open]'))}
 document.addEventListener('visibilitychange',sleep);
 $$('dialog').forEach(el=>new MutationObserver(sleep).observe(el,{attributes:true,attributeFilter:['open']}));
 $('.skip').addEventListener('click',e=>{e.preventDefault();openForm()});
 const dates=$$('.month time:not(.off)');
 function schedule(){
   const now=Date.now();
   const next=dates.find(el=>Date.parse(el.dateTime+'T'+cfg.end+':00+08:00')>now);
   for(const el of dates){
     const past=Date.parse(el.dateTime+'T'+cfg.end+':00+08:00')<=now;
     el.classList.toggle('past',past);el.classList.toggle('upcoming',el===next);
   }
   if(next){
     const [,m,d]=next.dateTime.split('-').map(Number);
     const state=now>=Date.parse(next.dateTime+'T'+cfg.start+':00+08:00')?'開打中':(next===dates[0]?'首場':'下一場');
     $('.next').textContent=state+'　'+m+' 月 '+d+' 日（日）'+cfg.start;
   }else $('.next').textContent=cfg.yearQ+' 已結束';
 }
 schedule();
 // Price comparison is entirely independent of the signed declaration.
 $$('[data-member]').forEach(b=>b.onclick=()=>{
   const member=b.dataset.member==='yes',per=member?cfg.member:standardRate();
   $$('[data-member]').forEach(choice=>choice.setAttribute('aria-pressed',String(b===choice)));
   $('#per').textContent=per;$('#hourly').textContent=per/cfg.hours;
   {
     $('strong',dock).textContent=(member?'九折試算 ':early?'早鳥每次 ':'季繳每次 ')+per+' 元'+(member?'／次':'');
     $('small',dock).textContent=member?'需核對其他曜日季繳資格':early?'12/22 前登記・整季 2,660 元':cfg.hours+' 小時・整季 '+cfg.count+' 場';
   }
   const saved=(cfg.dropIn-per)*cfg.count;
   $('#save').textContent=early&&!member?'比一般季繳省 140 元':member?'比 '+cfg.count+' 次臨打省 '+cash(saved)+' 元':'省下 '+cash(saved)+' 元，等於 '+saved/cfg.dropIn+' 次臨打';
   const total=$('#total');
   total.textContent=cash(per*cfg.count);
   total.classList.remove('price-in');
   void total.offsetWidth; total.classList.add('price-in');
   $('.pass').classList.toggle('deal',member);
 });
 function refreshOffer(now=Date.now()+clockOffset){
   if(early===(now<deadline))return;
   early=now<deadline;
   $$('[data-early]').forEach(el=>el.hidden=!early);
   $('.price-line strong:last-child').textContent=standardRate();
   $('.season-line b').textContent=cash(standardRate()*cfg.count);
   $('.season-line span').textContent=early?'現省 140 元':'平均每小時 70 元';
   $('[data-member="no"]').textContent=early?'早鳥 95 折':'一般季繳';
   $('[data-member][aria-pressed="true"]').click();

 }
 refreshOffer();
 window.addEventListener('pageshow',()=>refreshOffer());
 document.addEventListener('visibilitychange',()=>refreshOffer());
 setInterval(()=>refreshOffer(),15000);
 const signupURL='https://solar-mingchuan-q1-27.ives173.chatgpt.site/#join';
 function openForm(){
   if(Date.now()<cfg.ends) location.assign(signupURL);
 }
 function refresh(){
   schedule();
   if(Date.now()>=cfg.ends){
     $('#phase').textContent='季繳報名截止';
     $('#seat-copy').textContent='本季停止收件';
     $$('[data-signup]').forEach(btn=>{btn.disabled=true;$('[data-label]',btn).textContent=cfg.labels.closed});
   }
 }
 $$('[data-signup]').forEach(btn=>btn.onclick=openForm);
 function followSignup(){if(location.hash==='#join'&&Date.now()<cfg.ends)location.replace(signupURL)}
 window.addEventListener('hashchange',followSignup);
 window.addEventListener('pageshow',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 setInterval(refresh,60000);
 refresh();
 followSignup();
})();
