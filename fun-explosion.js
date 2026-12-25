(() => {
  'use strict';
  const trigger=document.getElementById('fun-trigger');
  if(!trigger)return;
  const bomb=new Image();
  bomb.src='assets/fun-bomb.png';
  let running=false;
  trigger.addEventListener('click',()=>{
    if(running)return;
    running=true;trigger.disabled=true;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas=document.createElement('canvas');
    canvas.id='fun-explosion';canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'2147483647',pointerEvents:'auto',background:'transparent'});
    document.body.appendChild(canvas);
    const ctx=canvas.getContext('2d');
    if(!ctx){canvas.remove();running=false;trigger.disabled=false;return;}
    let w,h,dpr,frame=0,start=null,ended=false;
    const fallMs=reduced?650:1800,blastMs=reduced?850:2200;
    const rand=(a,b)=>a+Math.random()*(b-a);
    const sparks=Array.from({length:95},()=>({a:rand(Math.PI,Math.PI*2),speed:rand(.35,1.3),radius:rand(2,11),life:rand(.5,1.0),hue:rand(14,55)}));
    function resize(){
      w=window.innerWidth;h=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,2);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function cleanup(){cancelAnimationFrame(frame);window.removeEventListener('resize',resize);document.removeEventListener('keydown',cancel);canvas.remove();trigger.disabled=false;running=false;}
    function cancel(e){if(e.key==='Escape'&&!ended)cleanup();}
    function closeSite(){
      if(ended)return;
      ended=true;canvas.style.background='#000';ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
      window.removeEventListener('resize',resize);document.removeEventListener('keydown',cancel);
      try{window.close();}catch{}
      // Most browsers only close windows created by a script. Leave the site if closure is denied.
      setTimeout(()=>{if(!window.closed){try{window.location.replace('about:blank');}catch{}}},200);
    }
    function fall(t){
      ctx.fillStyle='rgba(0,0,0,'+(.12+t*.28)+')';ctx.fillRect(0,0,w,h);
      const size=Math.min(235,Math.max(108,w*.18),h*.43);
      const aspect=bomb.naturalWidth&&bomb.naturalHeight?bomb.naturalHeight/bomb.naturalWidth:1;
      const bh=size*aspect;
      const x=w/2,y=reduced?h*.55-bh/2:-bh+(h+bh-bh*.88)*(t*t);
      ctx.save();ctx.translate(x,y+bh/2);ctx.rotate(reduced?0:Math.sin(t*7)*.13);
      ctx.shadowColor='#ff9f31';ctx.shadowBlur=18;
      if(bomb.complete&&bomb.naturalWidth)ctx.drawImage(bomb,-size/2,-bh/2,size,bh);
      else{ctx.font=size+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('💣',0,0);}
      ctx.restore();
    }
    function blast(t){
      const cover=Math.hypot(w/2,h)*1.25,originX=w/2,originY=h*.98;
      ctx.fillStyle='rgba(15,4,0,'+Math.min(.95,.48+t*.62)+')';ctx.fillRect(0,0,w,h);
      const radius=cover*Math.min(1.25,.04+(1-Math.pow(1-Math.min(1,t*3),3))*1.13);
      const alpha=Math.pow(1-t,1.2);
      if(radius>1){
        const g=ctx.createRadialGradient(originX,originY,0,originX,originY,radius);
        g.addColorStop(0,'rgba(255,244,170,'+Math.min(.98,alpha)+')');
        g.addColorStop(.28,'rgba(255,181,42,'+alpha+')');
        g.addColorStop(.61,'rgba(255,79,10,'+alpha*.86+')');
        g.addColorStop(.87,'rgba(150,33,8,'+alpha*.6+')');
        g.addColorStop(1,'rgba(70,13,0,0)');
        ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        ctx.strokeStyle='rgba(255,193,78,'+alpha*.8+')';ctx.lineWidth=18*(1-t)+2;
        ctx.beginPath();ctx.arc(originX,originY,radius*.78,0,Math.PI*2);ctx.stroke();
      }
      if(!reduced){for(const s of sparks){
        const dist=cover*s.speed*t*1.35;
        const x=originX+Math.cos(s.a)*dist,y=originY+Math.sin(s.a)*dist+cover*t*t*.20;
        const a=Math.max(0,1-t/s.life);if(!a)continue;
        ctx.fillStyle='hsla('+s.hue+',100%,65%,'+a+')';ctx.shadowColor='#ff7a00';ctx.shadowBlur=13;
        ctx.beginPath();ctx.arc(x,y,s.radius*(1-t*.7),0,Math.PI*2);ctx.fill();
      }ctx.shadowBlur=0;}
      if(t>.68){ctx.fillStyle='rgba(0,0,0,'+Math.min(1,(t-.68)/.32)+')';ctx.fillRect(0,0,w,h);}
    }
    function tick(now){
      if(start===null)start=now;
      const elapsed=now-start;ctx.clearRect(0,0,w,h);
      if(elapsed<fallMs)fall(elapsed/fallMs);
      else if(elapsed<fallMs+blastMs)blast((elapsed-fallMs)/blastMs);
      else{closeSite();return;}
      frame=requestAnimationFrame(tick);
    }
    resize();window.addEventListener('resize',resize,{passive:true});document.addEventListener('keydown',cancel);
    frame=requestAnimationFrame(tick);
  });
})();
