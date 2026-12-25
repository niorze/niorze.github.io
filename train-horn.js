// Train horn: normal audio playback, with a manual replay control.
(() => {
  'use strict';
  const sampleRate = 22050, seconds = 1.65;
  const count = Math.floor(sampleRate * seconds);
  const buffer = new ArrayBuffer(44 + count * 2);
  const v = new DataView(buffer);
  const str = (offset, value) => [...value].forEach((ch, i) => v.setUint8(offset + i, ch.charCodeAt(0)));
  str(0,'RIFF'); v.setUint32(4,36+count*2,true); str(8,'WAVE');
  str(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true);
  v.setUint16(22,1,true); v.setUint32(24,sampleRate,true);
  v.setUint32(28,sampleRate*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true);
  str(36,'data'); v.setUint32(40,count*2,true);
  const tones = [[311,0.31],[369,0.28],[415,0.25],[233,0.16]];
  for(let i=0;i<count;i++){
    const t=i/sampleRate;
    const envelope=Math.min(1,t/0.115)*Math.min(1,(seconds-t)/0.28);
    let wave=0;
    for(const [hz,weight] of tones){
      const phase=2*Math.PI*hz*t + 0.12*Math.sin(2*Math.PI*4*t);
      wave+=weight*(Math.sin(phase)+0.4*Math.sin(2*phase)+0.18*Math.sin(3*phase)+0.09*Math.sin(4*phase));
    }
    const sample=0.32*envelope*Math.tanh(1.7*wave);
    v.setInt16(44+i*2,Math.round(sample*32767),true);
  }
  const audio = document.createElement('audio');
  audio.id = 'train-horn-audio';
  audio.preload = 'auto';
  audio.volume = 0.75;
  audio.src = URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}));
  document.body.append(audio);

  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'train-horn-replay';
  button.textContent = '🚂 Гудок';
  button.title = 'Воспроизвести гудок поезда / Play train horn';
  button.setAttribute('aria-label','Воспроизвести гудок поезда');
  Object.assign(button.style,{
    position:'fixed',bottom:'16px',right:'16px',zIndex:'10005',
    background:'rgba(18,18,18,.9)',color:'#fff',border:'1px solid rgba(255,255,255,.75)',
    borderRadius:'24px',padding:'10px 15px',cursor:'pointer',fontSize:'14px',
    fontWeight:'600',boxShadow:'0 3px 12px rgba(0,0,0,.4)'
  });
  document.body.append(button);

  let started=false;
  const gestures=['click','keydown','touchend'];
  const remove=()=>gestures.forEach(event=>document.removeEventListener(event,onGesture,true));
  function play(replay=false){
    if(replay){
      audio.pause();
      audio.currentTime=0;
    } else if(started || !audio.paused) return;
    audio.play().then(()=>{started=true;remove();}).catch(()=>{});
  }
  function onGesture(event){
    if(event.target===button || button.contains(event.target))return;
    if(document.visibilityState==='visible')play();
  }
  button.addEventListener('click',()=>play(true));
  audio.addEventListener('playing',()=>{button.dataset.playing='true';});
  audio.addEventListener('ended',()=>{button.dataset.playing='false';});
  audio.addEventListener('pause',()=>{button.dataset.playing='false';});
  gestures.forEach(event=>document.addEventListener(event,onGesture,true));
  if(document.visibilityState==='visible')play();
})();
