const progress=document.getElementById('progress');
function updateProgress(){const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%'}
addEventListener('scroll',updateProgress,{passive:true});updateProgress();
document.getElementById('year').textContent=new Date().getFullYear();
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.topbar nav');menu.addEventListener('click',()=>nav.classList.toggle('open'));nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
const filters=document.querySelectorAll('.filter'),pubs=document.querySelectorAll('.publication');filters.forEach(btn=>btn.addEventListener('click',()=>{filters.forEach(b=>b.classList.remove('active'));btn.classList.add('active');const f=btn.dataset.filter;let count=0;pubs.forEach(p=>{const show=f==='all'||p.dataset.category===f;p.hidden=!show;if(show)count++});document.getElementById('pub-count').textContent=String(count).padStart(2,'0')+' RECORDS'}));

const avatar=document.getElementById('avatar-trigger');
if(avatar){avatar.addEventListener('click',()=>{avatar.classList.remove('is-active');void avatar.offsetWidth;avatar.classList.add('is-active');avatar.setAttribute('aria-pressed','true');window.setTimeout(()=>{avatar.classList.remove('is-active');avatar.setAttribute('aria-pressed','false')},2600)});}

// Interactive 3D wireframe globe: drag to rotate, click/tap to trigger a signal pulse.
(function initResearchGlobe(){
 const canvas=document.getElementById('research-globe'); if(!canvas) return;
 const ctx=canvas.getContext('2d'); const stage=document.getElementById('globe-stage');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let w=0,h=0,dpr=1,rotY=0.35,rotX=-0.12,drag=false,lastX=0,lastY=0,pulse=0,raf=0;
 const points=[],links=[]; const latN=18,lonN=36;
 for(let i=0;i<=latN;i++){const lat=-Math.PI/2+Math.PI*i/latN;for(let j=0;j<lonN;j++){const lon=2*Math.PI*j/lonN;points.push({x:Math.cos(lat)*Math.cos(lon),y:Math.sin(lat),z:Math.cos(lat)*Math.sin(lon),i,j});}}
 const idx=(i,j)=>i*lonN+((j%lonN)+lonN)%lonN;
 for(let i=0;i<=latN;i++)for(let j=0;j<lonN;j++){if(j<lonN)links.push([idx(i,j),idx(i,j+1)]);if(i<latN)links.push([idx(i,j),idx(i+1,j)]);if(i<latN&&j%3===0)links.push([idx(i,j),idx(i+1,j+1)]);}
 function resize(){const r=stage.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);}
 function project(p){let x=p.x*Math.cos(rotY)-p.z*Math.sin(rotY),z=p.x*Math.sin(rotY)+p.z*Math.cos(rotY),y=p.y;const yy=y*Math.cos(rotX)-z*Math.sin(rotX),zz=y*Math.sin(rotX)+z*Math.cos(rotX);const radius=Math.min(w*.34,h*.43);const perspective=3.1/(3.1-zz*.55);return {x:w/2+x*radius*perspective,y:h/2+yy*radius*perspective,z:zz,front:zz>-.15};}
 function draw(){ctx.clearRect(0,0,w,h);const projected=points.map(project);const radius=Math.min(w*.34,h*.43);const glow=ctx.createRadialGradient(w/2,h/2,radius*.35,w/2,h/2,radius*1.4);glow.addColorStop(0,'rgba(94,219,255,.08)');glow.addColorStop(1,'rgba(94,219,255,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  for(const [a,b] of links){const p=projected[a],q=projected[b];if(!p.front&&!q.front)continue;const alpha=Math.max(.07,(Math.max(p.z,q.z)+1)*.19);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(105,220,231,${alpha})`;ctx.lineWidth=.65;ctx.stroke();}
  for(let k=0;k<projected.length;k++){const p=projected[k];if(!p.front)continue;const bright=(p.z+1)/2;ctx.beginPath();ctx.arc(p.x,p.y,bright>.82?1.55:0.85,0,Math.PI*2);ctx.fillStyle=bright>.82?'rgba(160,245,224,.95)':'rgba(110,210,235,.52)';ctx.fill();}
  if(pulse>0){ctx.beginPath();ctx.arc(w/2,h/2,radius*(.48+(1-pulse)*.72),0,Math.PI*2);ctx.strokeStyle=`rgba(110,244,210,${pulse*.55})`;ctx.lineWidth=2;ctx.stroke();pulse=Math.max(0,pulse-.012);}
 }
 function animate(){if(!drag&&!reduced)rotY+=.0024;draw();if(!reduced||pulse>0)raf=requestAnimationFrame(animate);else raf=0;}
 function start(){if(!raf)animate();}function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();start();
 canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;rotY+=(e.clientX-lastX)*.008;rotX=Math.max(-1.05,Math.min(1.05,rotX+(e.clientY-lastY)*.006));lastX=e.clientX;lastY=e.clientY;if(reduced)draw()});
 canvas.addEventListener('pointerup',()=>{drag=false});canvas.addEventListener('pointercancel',()=>{drag=false});
 canvas.addEventListener('click',()=>{pulse=1;start()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start()});
})();
