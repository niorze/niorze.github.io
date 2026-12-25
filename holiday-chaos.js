(() => {
  'use strict';
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches||document.getElementById('holiday-chaos'))return;
  const layer=document.createElement('div');
  layer.id='holiday-chaos';layer.setAttribute('aria-hidden','true');
  Object.assign(layer.style,{position:'fixed',inset:'0',overflow:'hidden',pointerEvents:'none',zIndex:'9997'});
  document.body.appendChild(layer);
  function sprite(src){
    const el=document.createElement('img');el.src=src;el.alt='';el.draggable=false;
    Object.assign(el.style,{position:'absolute',left:'0',top:'0',maxWidth:'none',height:'auto',willChange:'transform',pointerEvents:'none',filter:'drop-shadow(0 8px 10px rgba(0,0,0,.4))'});
    layer.appendChild(el);return el;
  }
  const santa=sprite('assets/santa-sleigh.png');
  const monster=sprite('assets/giant-monster.png');
  monster.style.transformOrigin='center bottom';
  const gifts=[];
  const rand=(a,b)=>a+Math.random()*(b-a);
  let frame=0,previous=0,elapsed=0,nextFlight=0,flyTime=0,lastGift=0,flightActive=false;
  function drop(x,y){
    if(gifts.length>=45)return;
    const el=document.createElement('div');el.textContent='🎁';
    const size=rand(30,57);
    Object.assign(el.style,{position:'absolute',left:'0',top:'0',fontSize:size+'px',lineHeight:'1',width:size+'px',height:size+'px',pointerEvents:'none',willChange:'transform, opacity',filter:'drop-shadow(0 4px 4px #0005)',textShadow:'none'});
    layer.appendChild(el);const p={el,x,y,size,vx:rand(-165,120),vy:rand(-140,80),angle:rand(-40,40),spin:rand(-200,200),contact:0,fade:0};
    gifts.push(p);el.style.transform='translate3d('+x+'px,'+y+'px,0)'; 
  }
  function clean(){for(const g of gifts)g.el.remove();gifts.length=0;previous=0;flightActive=false;nextFlight=elapsed;lastGift=0;santa.style.visibility='hidden';}
  function tick(now){
    if(document.hidden||motion.matches){previous=0;frame=requestAnimationFrame(tick);return;}
    const dt=previous?Math.min((now-previous)/1000,.033):0;previous=now;elapsed+=dt*1000;
    const w=layer.clientWidth,h=layer.clientHeight;
    if(!w||!h){frame=requestAnimationFrame(tick);return;}
    const sw=Math.min(470,Math.max(210,w*.34)),sh=sw*.5;
    const mw=Math.min(555,Math.max(225,w*.49)),mh=mw*2/3;
    santa.style.width=sw+'px';monster.style.width=mw+'px';
    if(elapsed>=nextFlight){flyTime=elapsed;nextFlight=elapsed+3000;lastGift=-1;flightActive=true;santa.style.visibility='visible';}
    if(flightActive){
      const p=(elapsed-flyTime)/2550;
      if(p>=1){flightActive=false;santa.style.visibility='hidden';}
      else {
        const x=-sw-10+p*(w+sw+20);
        const y=Math.max(10,Math.min(h*.10,100))+Math.sin(p*Math.PI*2)*22;
        santa.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+Math.sin(p*Math.PI*2)*3+'deg)';
        const giftIndex=Math.floor(p*14);
        if(giftIndex!==lastGift){lastGift=giftIndex;const gx=x+sw*.21;if(gx>=-20&&gx<=w)drop(gx,y+sh*.65);}
      }
    }
    const walkPeriod=21000,phase=(elapsed%walkPeriod)/walkPeriod;
    const direction=phase<.5?1:-1;
    const walkProgress=phase<.5?phase*2:(1-phase)*2;
    const x=-mw*.25+walkProgress*(w-mw*.5);
    const step=Math.sin(elapsed/125);const lift=Math.abs(step)*12;
    const my=Math.max(0,h-mh)-lift;
    monster.style.transform='translate3d('+x.toFixed(1)+'px,'+my.toFixed(1)+'px,0) scaleX('+direction+') rotate('+(step*2.7)+'deg)';
    for(let i=gifts.length-1;i>=0;i--){
      const g=gifts[i],floor=Math.max(0,h-g.size);
      if(g.contact<2){g.vy+=1250*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;g.angle+=g.spin*dt;
        if(g.x<0||g.x>w-g.size){g.x=Math.max(0,Math.min(w-g.size,g.x));g.vx*=-.65;}
        if(g.y>=floor&&g.vy>0){g.y=floor;g.contact++;if(g.contact===1){g.vy=-Math.min(250,Math.max(100,g.vy*.28));g.vx*=.5;g.spin*=.3;}else{g.vy=0;}}
      }else{g.y=floor;g.fade+=dt/.75;if(g.fade>=1){g.el.remove();gifts.splice(i,1);continue;}g.el.style.opacity=String(1-g.fade);}
      g.el.style.transform='translate3d('+g.x.toFixed(1)+'px,'+g.y.toFixed(1)+'px,0) rotate('+g.angle.toFixed(1)+'deg)';
    }
    frame=requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clean();});
  motion.addEventListener?.('change',()=>{if(motion.matches){clean();layer.style.display='none';}else{layer.style.display='';}});
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);clean();});
  window.addEventListener('pageshow',e=>{if(e.persisted){cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);}});
  frame=requestAnimationFrame(tick);
})();
