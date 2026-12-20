(() => {
 'use strict';
 const $ = (s, base=document) => base.querySelector(s);
 const $$ = (s, base=document) => Array.from(base.querySelectorAll(s));
 const reduced = () => document.documentElement.classList.contains('still');
 const light = $('#lightbox');
 const panels = $$('#venue .mc-panel');
 const photos = panels.map(el=>$('img',el));
 let current = 0;
 function select(n) {
   current = (n+photos.length)%photos.length;
   const photo = photos[current], target = $('img', light);
   target.src = photo.src;
   target.alt = photo.alt;
   $('.lighttools span', light).textContent = photo.alt;
 }
 function show(n) {
   select(n);
   if(!light.open) light.showModal();
 }
 panels.forEach((el,i) => {
   el.addEventListener('click',()=>show(i));
   el.addEventListener('keydown',e=>{
     if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')return;
     e.preventDefault();
     panels[(i+(e.key==='ArrowLeft'?-1:1)+panels.length)%panels.length].focus();
   });
 });
 $('#previous',light).addEventListener('click',()=>select(current-1));
 $('#following',light).addEventListener('click',()=>select(current+1));
 light.addEventListener('keydown', e=>{
   if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
     e.preventDefault();
     select(current+(e.key==='ArrowLeft'?-1:1));
   }
 });
 // A single-finger swipe steps through photos. Preserve native scrolling and pinch zoom.
 function onSwipe(el,onStep) {
   let origin=null;
   el.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
   el.addEventListener('touchcancel',()=>{origin=null},{passive:true});
   el.addEventListener('touchend',e=>{
     if(!origin || !e.changedTouches.length)return;
     const dx=e.changedTouches[0].clientX-origin.clientX, dy=e.changedTouches[0].clientY-origin.clientY;
     origin=null;
     if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.4){
       if(e.cancelable)e.preventDefault();
       onStep(dx<0?1:-1);
     }
   },{passive:false});
 }
 onSwipe($('img',light),step=>select(current+step));
 panels.forEach((el,i)=>onSwipe(el,step=>show(i+step)));

 // Isometric diagram of the entrance route. Coordinates are illustrative, not to scale.
 const details=$('#route'), svg=$('#iso'), train=$('#mc-train');
 const skip=$('#route-skip'), replay=$('#replay');
 const steps=$$('#stops li');
 const clamp=n=>Math.max(0,Math.min(n,1));
 const ease=t=>1-(1-t)**3;
 const lerp=(a,b,t)=>a+(b-a)*t;
 const P=(x,y,z=0)=>[(x-y)*.866,(x+y)*.5-z];
 const pt=(p)=>p.map(n=>n.toFixed(2)).join(',');
 const points=path=>path.map(q=>pt(P(...q))).join(' ');
 let layer=svg;
 function el(tag,attrs={},parent=layer) {
   const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [key,value] of Object.entries(attrs))n.setAttribute(key,value);
   parent.append(n);
   return n;
 }
 const poly=(path,fill)=>el('polygon',{points:points(path),fill});
 const rect=(x,y,u,v,z,color)=>poly([[x,y,z],[u,y,z],[u,v,z],[x,v,z]],color);
 const line=(path,stroke,width=.4,other={})=>el('polyline',{points:points(path),fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...other});
 function box(x,y,z,u,v,w,colors){
   const [top,left,right]=colors;
   poly([[x,v,z],[u,v,z],[u,v,w],[x,v,w]],left);
   poly([[u,y,z],[u,v,z],[u,v,w],[u,y,w]],right);
   if(top)rect(x,y,u,v,w,top);
 }
 const navy='#081854',blue='#1a4ada',yellow='#ffea00',green='#007951',white='#fff';
 const concrete=['#fafcff','#b5c8ed','#839cda'];
 const fence=['#f8faff','#9eb4e3','#708ecb'];
 const rail=['#365bd1','#1844b7','#153890'];
 const steel=['#d0defb','#788ec2','#5773ac'];
 function badge(x,y,text,color,bg,size=4.2){
   const group=el('g',{transform:'translate('+x+' '+y+')'});
   const width=Array.from(text).reduce((n,c)=>n+(/[\u3000-\u9fff]/.test(c)?1:.62)*size,0)+4;
   el('rect',{x:-width/2,y:-size*.9,width,height:size*1.75,fill:bg,rx:1.1},group);
   el('text',{x:0,y:size*.33,'font-size':size,'text-anchor':'middle','font-weight':800,fill:color},group).textContent=text;
   return group;
 }
 // Street block, intersections and walking area.
 box(2,-10,-3,94,68,0,['#d2def6','#a3b8e6','#7394da']);
 rect(2,-10,94,1,.1,'#334770');
 rect(80,1,88,68,.1,'#334770');
 line([[2,-4.5],[94,-4.5]],white,.42,{'stroke-dasharray':'2.3 2.3'});
 line([[84,3],[84,68]],white,.42,{'stroke-dasharray':'2.3 2.3'});
 for(let i=0;i<6;i++)rect(80.3+i*1.33,3,81+i*1.33,6,.2,'#d7e7fa');
 for(let i=0;i<7;i++)rect(75.8,-9.5+i*1.48,79,-8.6+i*1.48,.2,'#d7e7fa');
 rect(2,10,78,68,.1,'#b5debe');
 rect(88,1,94,68,.1,'#abdbc0');
 rect(6,9,76,62,.2,'#f4f6fe');
 rect(10,18,62,60,.3,'#dce6ff');
 function tree(x,y){
   const [sx,sy]=P(x,y);
   el('ellipse',{cx:sx+.6,cy:sy,rx:3.4,ry:1.3,fill:'#679b8a',opacity:.5});
   line([[x,y],[x,y,4]],'#426053',.85);
   el('circle',{cx:sx,cy:sy-4,r:2.75,fill:'#17865e'});
   el('circle',{cx:sx-.5,cy:sy-4.8,r:1.95,fill:'#6cca80'});
 }
 [15,25,35,45,55,65].forEach(y=>tree(91,y));
 [11,20,31,42,52,63,73].forEach(x=>tree(x,65));
 [10,19,28,37].forEach(x=>tree(x,13));
 [15,27,39,52].forEach(y=>tree(70,y));
 box(6,8.2,0,46,9.3,3,fence);
 box(54,8.2,0,76,9.3,3,fence);
 box(75,9,0,76,62,3,fence);
 const way=[[69,4,0],[50,4,0],[50,16,0],[56.5,16,0],[56.5,30,0]];
 const dist=way.slice(1).map(([x,y],i)=>Math.hypot(x-way[i][0],y-way[i][1]));
 const length=dist.reduce((a,b)=>a+b);
 function trace(t) {
   let d=t*length;
   for(let i=0;i<dist.length;i++){
     if(d<=dist[i]||i===dist.length-1)return way[i].map((n,j)=>lerp(n,way[i+1][j],d/dist[i]));
     d-=dist[i];
   }
 }
 line(way,white,3.1);
 line(way,'#8da6de',1.4,{'stroke-dasharray':'1.45 1.8'});
 const trail=line(way,blue,1.9,{'stroke-dasharray':length,'stroke-dashoffset':length});
 box(45,7.9,0,46.5,10,7.3,rail);
 box(53.5,7.9,0,55,10,7.3,rail);
 box(45,7.9,7.3,55,10,8.1,[yellow,'#ffd600','#d6a800']);
 box(70,1,0,78,6.4,6,['#0ba675',green,'#075843']);
 const [ex,ey]=P(74,6.4,3);
 el('circle',{cx:ex,cy:ey,r:2.15,fill:white});
 el('text',{x:ex,y:ey+1.25,'font-size':3.45,'font-weight':900,'text-anchor':'middle',fill:green}).textContent='2';
 // Hall, floor lines, net posts and roof.
 box(14,24,0,54,58,16,concrete);
 for(let i=0;i<6;i++){
   let x=16+i*6.2;
   poly([[x,58,7],[x+4.4,58,7],[x+4.4,58,13],[x,58,13]],'#284e95');
   line([[x,58,11.5],[x+4.4,58,11.5]],'#82c8fb',1.35);
 }
 for(let i=0;i<4;i++){
   let y=28+i*7;
   poly([[54,y,5],[54,y+3.8,5],[54,y+3.8,12],[54,y,12]],'#3c5c91');
 }
 box(13.4,23.4,15.2,54.6,58.6,16.1,rail);
 const courts=[];
 for(let i=0;i<4;i++){
   const x=15.3+i*9.6,u=x+8.55,y=27,v=55,mid=41,z=16.2;
   const ground=rect(x,y,u,v,z,'#597e98');
   line([[x,y,z],[u,y,z],[u,v,z],[x,v,z],[x,y,z]],white,.32);
   line([[x+.8,y,z],[x+.8,v,z]],white,.17);
   line([[u-.8,y,z],[u-.8,v,z]],white,.17);
   for(const a of [y+1.7,mid-4,mid+4,v-1.7])line([[x,a,z],[u,a,z]],white,.18);
   for(const a of [y,v])line([[(x+u)/2,a,z],[(x+u)/2,(a<mid?mid-4:mid+4),z]],white,.18);
   poly([[x,mid,z],[u,mid,z],[u,mid,z+2.25],[x,mid,z+2.25]],'#07164a87');
   line([[x,mid,z],[x,mid,z+2.25],[u,mid,z+2.25],[u,mid,z]],navy,.39);
   const light=rect(x,y,u,v,z+.15,yellow);
   courts.push({ground,light});
 }
 for(let i=0;i<10;i++)box(54.7,30+i,0,58.3,31+i,1.6*(i+1),steel);
 line([[58.3,30,2],[58.3,40,18]],blue,.5);
 const roof=el('g');
 layer=roof;
 box(13,23,25.4,55,59,27,['#3764e6','#1c3789','#0d2770']);
 for(let i=0;i<9;i++)line([[15+4.75*i,23,27],[15+4.75*i,59,27]],'#779afa',.37);
 rect(15,23,20,59,27.1,yellow);
 rect(21,23,22.5,59,27.1,yellow);
 for(const x of [13,55])for(const y of [23,59])line([[x,y,16.15],[x,y,25.4]],'#5574b5',.72);
 layer=svg;
 // Pointer captions are spaced away from the route and independent of map motion.
 line([[23,28,27],[23,28,38]],navy,.36);
 badge(-6,-15,'活動中心',white,navy,4.6);
 line([[50,9,8],[50,9,16]],navy,.36);
 badge(35.5,10,'銘傳國小校門',white,navy,4.25);
 line([[74,3,6],[74,3,14]],green,.4);
 badge(68,20,'公館站 2 號出口',white,green,4.35);
 const destination=el('g');
 layer=destination;
 badge(-25,59,JSON.parse($('#season').textContent).start+' 開打',navy,yellow,5.5);
 layer=svg;
 // Court player with articulated legs, a racket and a blue kit.
 const athlete=el('g');
 layer=athlete;
 el('ellipse',{cx:0,cy:.2,rx:2.95,ry:1.2,fill:'#122b6c52'});
 const runner=el('g',{stroke:navy,'stroke-linecap':'round','stroke-linejoin':'round'});
 runner.innerHTML='<g id="mc-leg-a" stroke-width="1.1"><path d="M0-3.3L-1-1.4L-1.8 0H-2.4" fill="none"/></g>'+
   '<g id="mc-leg-b" stroke-width="1.1"><path d="M0-3.3L1.2-1.8L1.6-.1H1.1" fill="none"/></g>'+
   '<path d="M-1.3-6.8L-2.4-4L-3.6-4.7" fill="none" stroke-width="1" stroke="#f2a768"/>'+
   '<path d="M-1.5-7L1.5-7L1.3-3H-1.5Z" stroke-width=".55" fill="#164dff"/>'+
   '<path d="M-1-6L1.2-5.2" stroke-width=".7" stroke="#ffea00"/>'+
   '<circle cx="-.3" cy="-8.7" r="2.08" fill="#ffcd8a" stroke-width=".47"/>'+
   '<path d="M-2.45-8.9Q-2.7-11.5.2-11.1Q2.7-10.9 1.3-7.3L.3-9.1L-.4-8.8Z" fill="#0b1742" stroke-width=".45"/>'+
   '<path d="M-1.35-8.4V-8.25" stroke-width=".52"/>'+
   '<path d="M1.2-6.4L2.4-4.4L3.4-5.4" stroke-width="1.05" stroke="#f2ab76" fill="none"/>'+
   '<path d="M3.1-5L4.2-7" stroke-width=".54"/>'+
   '<ellipse cx="4.6" cy="-8.2" rx="1.05" ry="1.65" transform="rotate(23 4.6 -8.2)" fill="white" stroke-width=".45"/>';
 const legA=$('#mc-leg-a',runner),legB=$('#mc-leg-b',runner);
 layer=svg;
 const time=(t,a,b)=>clamp((t-a)/(b-a));
 function draw(t){
   const travel=time(t,.16,.64), stairs=time(t,.64,.81), enter=time(t,.81,.89);
   train.style.transform='translateX('+(-158*(1-ease(time(t,0,.18))))+'%)';
   trail.setAttribute('stroke-dashoffset', ((1-travel)*length).toFixed(2));
   let pos;
   if(t<=.64)pos=trace(travel);
   else if(t<=.81)pos=[56.5,30+10*stairs,16*stairs];
   else pos=[lerp(56.5,49,enter),lerp(40,48,enter),16];
   const bob=Math.sin(time(t,.16,.89)*Math.PI*18);
   athlete.setAttribute('transform','translate('+pt(P(...pos))+')');
   athlete.setAttribute('opacity',time(t,.12,.16).toFixed(2));
   runner.setAttribute('transform','translate(0 '+(-.55*Math.abs(bob)).toFixed(2)+')');
   legA.setAttribute('transform','rotate('+(bob*18).toFixed(2)+' 0 -3.3)');
   legB.setAttribute('transform','rotate('+(-bob*18).toFixed(2)+' 0 -3.3)');
   const lift=ease(time(t,.57,.78));
   roof.setAttribute('transform','translate(0 '+(-14*lift).toFixed(2)+')');
   roof.setAttribute('opacity',(1-lift).toFixed(2));
   courts.forEach(({ground,light},i)=>{
     let shine=time(t,.766+i*.043,.858+i*.043);
     ground.setAttribute('fill',shine>.25?'#008b70':'#597e98');
     light.setAttribute('opacity',(.65*Math.sin(shine*Math.PI)).toFixed(2));
   });
   destination.setAttribute('opacity',time(t,.925,1).toFixed(2));
   let stop=t<.19?0:t<.356?1:t<.64?2:3;
   steps.forEach((li,i)=>{
     li.classList.toggle('on',i===stop);
     li.classList.toggle('was',i<stop);
   });
 }
 let animation=0, running=false, lastFrame, elapsed=0, inView=true;
 const duration=6100;
 function frame(now){
   if(!running)return;
   if(lastFrame!=null)elapsed+=now-lastFrame;
   lastFrame=now;
   const t=clamp(elapsed/duration);
   if(t>=1)finish();
   else{draw(t);animation=requestAnimationFrame(frame)}
 }
 function sync(){
   cancelAnimationFrame(animation);
   lastFrame=null;
   if(!running||document.hidden||!inView||!details.open)return;
   animation=requestAnimationFrame(frame);
 }
 function finish(){
   cancelAnimationFrame(animation);running=false;
   skip.disabled=true;draw(1);
 }
 function play(){
   if(reduced()){finish();return}
   elapsed=0;running=true;
   skip.disabled=false;draw(0);sync();
 }
 details.addEventListener('toggle',()=>{
   if(!details.open){finish();return}
   details.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
   play();
 });
 skip.addEventListener('click',()=>{finish();replay.focus({preventScroll:true})});
 replay.addEventListener('click',play);
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('motionchange',()=>{if(reduced())finish()});
 if('IntersectionObserver' in window) {
   // Draw attention only once the control enters the viewport.
   const cue=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting)return;
     details.classList.add('mc-cued');
     cue.disconnect();
   },{threshold:.6});
   cue.observe($('summary',details));
   const observer=new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()});
   observer.observe(svg);
 }
 finish();
})();
