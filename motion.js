const root=document.documentElement,theme=document.querySelector('#theme'),menu=document.querySelector('#menu'),links=document.querySelector('nav');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function paintTheme(dark){
 root.classList.toggle('night',dark);
 theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');
 theme.innerHTML=dark?'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>':'<svg viewBox="0 0 24 24"><path d="M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z"/></svg>'
}
try{paintTheme(localStorage.rakeshRedTheme!=='light')}catch{}
theme.onclick=()=>{paintTheme(!root.classList.contains('night'));try{localStorage.rakeshRedTheme=root.classList.contains('night')?'dark':'light'}catch{}draw(0)};
function toggleMenu(on){links.classList.toggle('open',on);menu.setAttribute('aria-expanded',on)}
menu.onclick=()=>toggleMenu(!links.classList.contains('open'));
links.onclick=()=>toggleMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const anchors=[...links.children];
function highlight(){
 let a=anchors.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.38).pop()||anchors[0];
 if(innerHeight+scrollY>=root.scrollHeight-2)a=anchors.at(-1);
 for(const link of anchors)link.classList.toggle('active',link===a)
}
addEventListener('scroll',highlight,{passive:true});highlight();
const filters=document.querySelectorAll('.filters button');
filters.forEach((f,i)=>f.onclick=()=>{
 filters.forEach(b=>b.setAttribute('aria-pressed',b===f));
 document.querySelectorAll('[data-skill]').forEach(a=>a.hidden=i>0&&!a.dataset.skill.includes(f.textContent))
});
const words=['Power BI dashboards','SQL queries','Python notebooks','Excel reports'],type=document.querySelector('#type');
let wi=0,n=words[0].length,back=true;
function tick(){
 if(reduced.matches){type.textContent=words[0];return}
 if(!document.hidden){
 n+=back?-1:1;
 type.textContent=words[wi].slice(0,n);
 if(!n){back=false;wi=(wi+1)%words.length}
 if(n===words[wi].length)back=true;
 }
 setTimeout(tick,document.hidden?1000:back&&n===words[wi].length?2600:back?35:75)
}
setTimeout(tick,3000);
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
let w,h,pts=[],last=0,frame,mouse={x:-500,y:-500};
addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
document.addEventListener('pointerleave',()=>mouse={x:-500,y:-500});
function resize(){
 w=innerWidth;h=innerHeight;
 const scale=Math.min(devicePixelRatio,2);
 canvas.width=w*scale;canvas.height=h*scale;canvas.style.width=w+'px';canvas.style.height=h+'px';
 ctx.setTransform(scale,0,0,scale,0,0);
 pts=Array.from({length:Math.min(195,Math.ceil(w*h/6800))},()=>{
 const a=Math.random()*Math.PI*2,v=10+Math.random()*17;
 return {x:Math.random()*w,y:Math.random()*h,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:1+Math.random()*1.15,c:Math.floor(Math.random()*3)}
 });
 draw(0)
}
function draw(dt){
 ctx.clearRect(0,0,w,h);
 const dark=root.classList.contains('night'),radius=w<700?84:108;
 const colors=dark?['#ff283b','#fc5262','#e50914']:['#c70618','#ff5065','#d50b12'];
 for(let i=0;i<pts.length;i++){
 const p=pts[i];
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.x<0||p.x>w)p.vx*=-1;
 if(p.y<0||p.y>h)p.vy*=-1;
 p.x=Math.max(0,Math.min(w,p.x));p.y=Math.max(0,Math.min(h,p.y));
 ctx.fillStyle=colors[p.c];ctx.globalAlpha=dark?.56:.34;
 ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,2*Math.PI);ctx.fill();
 for(let j=-1;j<i;j++){
 const q=j<0?mouse:pts[j],dx=q.x-p.x,dy=q.y-p.y,d=dx*dx+dy*dy;
 if(d>radius*radius)continue;
 ctx.globalAlpha=(1-Math.sqrt(d)/radius)*(j<0?.55:.27);
 ctx.strokeStyle=colors[p.c];ctx.lineWidth=.95;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()
 }
 }
}
function animate(t){
 if(t-last>30){draw(Math.min(.055,(t-last)/1000));last=t}
 frame=requestAnimationFrame(animate)
}
function run(){cancelAnimationFrame(frame);if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(animate);else draw(0)}
addEventListener('resize',resize);document.addEventListener('visibilitychange',run);reduced.addEventListener('change',run);resize();run();
