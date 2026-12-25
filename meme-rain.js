(() => {
  'use strict';
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || document.getElementById('meme-rain')) return;
  const layer = document.createElement('div');
  layer.id = 'meme-rain';
  layer.setAttribute('aria-hidden', 'true');
  Object.assign(layer.style, {
    position: 'fixed', inset: '0', overflow: 'hidden',
    pointerEvents: 'none', zIndex: '9998'
  });
  document.body.appendChild(layer);
  const items = [];
  let previous = 0, budget = 0, frame = 0;
  const gravity = 1450, ratio = 1280 / 986;
  const random = (a,b) => a + Math.random() * (b-a);
  function spawn() {
    const vw = layer.clientWidth, vh = layer.clientHeight;
    if (!vw || !vh) return;
    const mobile = vw < 600;
    const w = Math.min(random(mobile ? 30 : 44, mobile ? 65 : 90), vh * .15);
    const h = w * ratio;
    const el = document.createElement('img');
    el.src = 'assets/meme-rain.png';
    el.alt = '';
    el.draggable = false;
    Object.assign(el.style, {
      position:'absolute', left:'0', top:'0', width:w+'px', height:h+'px',
      objectFit:'contain', pointerEvents:'none', willChange:'transform, opacity',
      borderRadius:'6px', transform:'translate3d(0,-'+h+'px,0)'
    });
    const item = {el,w,h,x:random(0,Math.max(0,vw-w)),y:-h-random(0,30),
      vx:random(-45,45),vy:random(80,230),hits:0,fade:0};
    layer.appendChild(el);
    items.push(item);
  }
  function tick(now) {
    if (document.hidden || motion.matches) {
      previous=0; budget=0; frame=requestAnimationFrame(tick); return;
    }
    const dt=previous ? Math.min((now-previous)/1000,.033) : 0;
    previous=now;
    const vw=layer.clientWidth,vh=layer.clientHeight;
    const rate = vw<600 ? 12 : Math.min(22,Math.max(15,vw/75));
    const max = vw<600 ? 48 : 100;
    budget=Math.min(budget+dt*rate,4);
    while(budget>=1 && items.length<max){spawn();budget--;}
    for(let i=items.length-1;i>=0;i--){
      const p=items[i],floor=Math.max(0,vh-p.h);
      if(p.hits<3){
        p.vy+=gravity*dt;
        p.y+=p.vy*dt;
        p.x+=p.vx*dt;
        const edge=Math.max(0,vw-p.w);
        if(p.x<0||p.x>edge){p.x=Math.max(0,Math.min(edge,p.x));p.vx*=-.7;}
        if(p.y>=floor && p.vy>0){
          p.y=floor;
          p.hits++;
          if(p.hits===1){p.vy=-Math.max(250,Math.min(460,p.vy*.42));p.vx*=.8;}
          else if(p.hits===2){p.vy=-Math.max(125,Math.min(220,p.vy*.48));p.vx*=.75;}
          else {p.vy=0;}
        }
      } else {
        p.y=floor;
        p.fade+=dt/.82;
        if(p.fade>=1){p.el.remove();items.splice(i,1);continue;}
        p.el.style.opacity=String(Math.pow(1-p.fade,1.3));
      }
      p.el.style.transform='translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0)';
    }
    frame=requestAnimationFrame(tick);
  }
  const clear=()=>{for(const p of items)p.el.remove();items.length=0;previous=0;budget=0;};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  motion.addEventListener?.('change',()=>{if(motion.matches)clear();});
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);clear();});
  window.addEventListener('pageshow',e=>{if(e.persisted){cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);}});
  const initial=Math.min(8,Math.max(4,Math.floor(layer.clientWidth/150)));
  for(let i=0;i<initial;i++)spawn();
  frame=requestAnimationFrame(tick);
})();
