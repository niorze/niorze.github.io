(() => {
  'use strict';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || document.getElementById('meteor-background')) return;
  const css = document.createElement('style');
  css.textContent = `
    body { isolation: isolate; }
    #meteor-background { position:fixed; inset:0; width:100%; height:100%; z-index:-1; pointer-events:none; }
    body.meteor-shaking > header,
    body.meteor-shaking > main,
    body.meteor-shaking > footer,
    body.meteor-shaking > dialog[open],
    body.meteor-shaking > #meme-rain,
    body.meteor-shaking > img[src="assets/center-meme-censored.png"] {
      translate: var(--meteor-shake-x, 0px) var(--meteor-shake-y, 0px);
    }
    @media(prefers-reduced-motion:reduce){ #meteor-background {display:none;} }
  `;
  document.head.append(css);
  const canvas = document.createElement('canvas');
  canvas.id = 'meteor-background';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx=canvas.getContext('2d');
  if(!ctx){canvas.remove();return;}
  const random=(a,b)=>a+Math.random()*(b-a);
  let width=0,height=0,scale=1,meteor=null,raf=0,next=0;
  function resize(){
    width=window.innerWidth;height=window.innerHeight;
    scale=Math.min(1.5,devicePixelRatio||1);
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
  }
  function shake(x,y){
    document.body.classList.add('meteor-shaking');
    document.body.style.setProperty('--meteor-shake-x',x.toFixed(2)+'px');
    document.body.style.setProperty('--meteor-shake-y',y.toFixed(2)+'px');
  }
  function stopShake(){
    document.body.classList.remove('meteor-shaking');
    document.body.style.removeProperty('--meteor-shake-x');
    document.body.style.removeProperty('--meteor-shake-y');
  }
  function start(now){
    const size=Math.max(52,Math.min(126,width*.105));
    const reverse=Math.random()<.5;
    const x0=reverse?width+size:-size;
    const x1=reverse?-size:width+size;
    const y0=-size*.35+random(-40,80);
    const y1=height*.82+size*.7;
    const angle=Math.atan2(y1-y0,x1-x0);
    const rock=Array.from({length:13},(_,i)=>({a:i/13*Math.PI*2,r:random(.79,1.08)}));
    const craters=Array.from({length:9},()=>({x:random(-.55,.55),y:random(-.55,.55),r:random(.07,.22)}));
    const sparks=Array.from({length:42},()=>({offset:random(.08,.99),spread:random(-1,1),size:random(1.1,4.2),speed:random(.75,1.3)}));
    meteor={started:now,duration:1850,size,x0,x1,y0,y1,angle,rock,craters,sparks};
  }
  function plume(len,thick,stops){
    const g=ctx.createLinearGradient(-len,0,0,0);
    stops.forEach(([at,color])=>g.addColorStop(at,color));
    ctx.fillStyle=g;ctx.beginPath();
    ctx.moveTo(-len,0);
    ctx.bezierCurveTo(-len*.55,-thick*.3,-len*.24,-thick,-4,-thick*.72);
    ctx.quadraticCurveTo(thick*.62,0,-4,thick*.72);
    ctx.bezierCurveTo(-len*.24,thick,-len*.55,thick*.3,-len,0);
    ctx.fill();
  }
  function draw(m,t){
    const size=m.size,r=size*.47,tail=Math.min(780,Math.max(300,width*.48));
    const x=m.x0+(m.x1-m.x0)*t,y=m.y0+(m.y1-m.y0)*t;
    const envelope=Math.min(1,t*8,(1-t)*9);
    const shakeStrength=7.5*envelope;
    const sx=Math.sin(t*152)*shakeStrength+Math.sin(t*293)*1.6*envelope;
    const sy=Math.cos(t*197)*shakeStrength*.65;
    shake(sx,sy);
    ctx.save();ctx.translate(x+sx*.3,y+sy*.3);ctx.rotate(m.angle);
    ctx.globalAlpha=Math.min(1,.3+t*8,(1-t)*12);
    ctx.shadowColor='rgba(255,87,18,.8)';ctx.shadowBlur=34;
    plume(tail,r*1.6,[[0,'rgba(255,71,16,0)'],[.56,'rgba(255,47,5,.25)'],[.85,'rgba(255,94,12,.62)'],[1,'rgba(255,198,66,.94)']]);
    ctx.shadowBlur=18;
    plume(tail*.78,r*.67,[[0,'rgba(255,112,0,0)'],[.6,'rgba(255,130,20,.62)'],[.86,'rgba(255,221,81,.98)'],[1,'#fff6b8']]);
    ctx.shadowBlur=0;
    for(const s of m.sparks){
      const offset=(s.offset+t*s.speed*.65)%1;
      const ex=-tail*offset,ey=s.spread*r*(.4+offset*1.4);
      ctx.globalAlpha=(1-offset)*(1-offset)*envelope;
      ctx.fillStyle=s.size>3?'#ffe7a7':'#ff751e';
      ctx.beginPath();ctx.ellipse(ex,ey,s.size*2.7,s.size*.65,0,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=Math.min(1,.3+t*8,(1-t)*12);
    const glow=ctx.createRadialGradient(0,0,r*.3,0,0,r*1.66);
    glow.addColorStop(0,'rgba(255,226,137,.96)');glow.addColorStop(.58,'rgba(255,125,14,.8)');glow.addColorStop(1,'rgba(255,67,0,0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,r*1.66,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.rotate(t*2.1);
    ctx.beginPath();m.rock.forEach((v,i)=>{const xx=Math.cos(v.a)*r*v.r, yy=Math.sin(v.a)*r*v.r;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);});ctx.closePath();
    const stone=ctx.createRadialGradient(r*.22,-r*.55,1,0,0,r*1.08);
    stone.addColorStop(0,'#a99580');stone.addColorStop(.38,'#6e594b');stone.addColorStop(.72,'#382b29');stone.addColorStop(1,'#ffb04e');
    ctx.fillStyle=stone;ctx.shadowColor='#ff913a';ctx.shadowBlur=13;ctx.fill();ctx.shadowBlur=0;ctx.clip();
    for(const crater of m.craters){ctx.beginPath();ctx.ellipse(crater.x*r,crater.y*r,crater.r*r,crater.r*r*.7,0,0,Math.PI*2);ctx.fillStyle='rgba(34,22,18,.48)';ctx.fill();}
    ctx.restore();ctx.restore();
  }
  function tick(now){
    ctx.clearRect(0,0,width,height);
    if(document.hidden||motion.matches){meteor=null;next=0;stopShake();}
    else {
      if(!next)next=now+5000;
      if(now>=next){start(now);next=now+5000;}
      if(meteor){
        const t=(now-meteor.started)/meteor.duration;
        if(t>=1){meteor=null;stopShake();}
        else draw(meteor,t);
      }
    }
    raf=requestAnimationFrame(tick);
  }
  function reset(){meteor=null;next=0;stopShake();ctx.clearRect(0,0,width,height);}
  resize();
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',reset);
  motion.addEventListener?.('change',reset);
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);reset();});
  window.addEventListener('pageshow',e=>{if(e.persisted){cancelAnimationFrame(raf);raf=requestAnimationFrame(tick);}});
  raf=requestAnimationFrame(tick);
})();
