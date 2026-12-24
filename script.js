'use strict';
const $=id=>document.getElementById(id);
const root=document.documentElement;
const tr=(a,b)=>root.lang==='ru'?a:b;
function language(lang){
  root.lang=lang==='en'?'en':'ru';
  document.title=$('worksGrid')?tr('Niorze | Игровые интерфейсы и графика','Niorze | Game UI and graphics'):tr('Работы — Niorze','Work — Niorze');
  try{localStorage.setItem('niorze.lang',root.lang)}catch{}
}
try{language(localStorage.getItem('niorze.lang'))}catch{}
$('langToggle').onclick=()=>language(tr('en','ru'));
const menu=$('menu');
function hideNav(){menu.setAttribute('aria-expanded','false')}
menu.onclick=()=>menu.setAttribute('aria-expanded',menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))hideNav()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){hideNav();menu.focus()}});
const filters=document.querySelectorAll('[data-filter]');
filters.forEach(b=>b.onclick=()=>{
 filters.forEach(x=>x.setAttribute('aria-pressed',x===b));
 document.querySelectorAll('.catalog-items .project, #brandCarousels .project').forEach(p=>{
   p.hidden=b.dataset.filter!=='all'&&!p.dataset.kind.split(' ').includes(b.dataset.filter);
   if(p.dataset.group==='2'){
     const idx=({logo:5,banner:1})[b.dataset.filter]||0;
     const w=projects[2].works[idx];p.dataset.index=idx;p.href=w.img;
     const img=p.querySelector('img');img.src=w.thumb;img.alt='Resense — '+w.title;
   }
 });
});
const modal=$('lightbox'),content=$('lightboxContent'),choices=$('choices');
let project,index,opener;
const names={'Dark':'Тёмная','Light':'Светлая','Transparent':'Прозрачный','Solid':'Сплошной','Friends':'Друзья','Configs':'Конфигурации','Waypoints':'Метки','Theme Manager':'Редактор тем','Logo Animation':'Анимация логотипа','3D Logo':'3D-логотип','Main Menu':'Главное меню','Accounts':'Аккаунты','Loading Screen':'Загрузка','Logo':'Логотип','Banner':'Баннер','Loader':'Лаунчер','Horizontal':'Горизонтальный','Vertical':'Вертикальный','Home 01':'Главная 1','Home 02':'Главная 2','Home':'Главная','Sign In':'Вход','Update Banner 01':'Обновление 1','Update Banner 02':'Обновление 2','News Banner':'Новости','Promo Banner':'Промо','Purchase Banner':'Покупка'};
const translate=t=>t.split(' - ').map(n=>tr(names[n]||n,n)).join(' — ');
function select(field,label,list,value,change){
 let el=document.createElement('select');el.id=field;el.setAttribute('aria-label',label);
 list.forEach(([text,id])=>el.add(new Option(text,id)));el.value=value;
 el.onchange=()=>change(el.value);choices.append(el)
}
function render(){
 let previousFocus=choices.contains(document.activeElement)?document.activeElement.id:null;
 const w=project.works[index],count=project.works.length;
 $('counter').textContent=(index+1)+' / '+count;
 $('projectTitle').textContent=project.name;
 $('prev').hidden=$('next').hidden=count<2;
 const media=document.createElement(w.video?'video':'img');
 if(w.video){media.poster=project.works[0].thumb;media.controls=true;media.playsInline=true;media.autoplay=true;media.muted=true;media.loop=!matchMedia('(prefers-reduced-motion: reduce)').matches}
 else{
  media.alt=project.name+' — '+translate(w.title);
  media.title=tr('Нажмите для увеличения','Click to zoom');
  media.tabIndex=0;
  media.onclick=e=>{
    const rect=media.getBoundingClientRect(),scale=Math.min(rect.width/w.w,rect.height/w.h);
    const x=(e.clientX-rect.x-rect.width/2)/scale+w.w/2,y=(e.clientY-rect.y-rect.height/2)/scale+w.h/2;
    if(content.classList.toggle('zoom')){
     content.scrollLeft=(e.detail?x/w.w:.5)*media.clientWidth-rect.width/2;
     content.scrollTop=(e.detail?y/w.h:.5)*media.clientHeight-rect.height/2;
    }
  };
  media.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();media.click()}};
 }
 media.onerror=()=>{if(media.isConnected){const a=document.createElement('a');a.textContent=tr('Открыть файл отдельно','Open file directly');a.href=w.original||w.img;content.replaceChildren(a)}};
 media.src=w.img;content.classList.remove('zoom');content.replaceChildren(media);choices.replaceChildren();
 if(project.name==='Hide'||project.name==='Trigger'){
  const parts=w.title.split(' - '), sets=project.works.map(item=>item.title.split(' - '));
  parts.forEach((v,i)=>{
   let opts=[...new Set(sets.map(row=>row[i]))];
   const change=next=>{let key=parts.slice();key[i]=next;let idx=project.works.findIndex(item=>item.title===key.join(' - '));if(idx!==-1){index=idx;render()}};
   if(!i){select('screen',tr('Экран','Screen'),opts.map(o=>[translate(o),o]),v,change);return}
   const b=document.createElement('button');b.id='option'+i;
   b.textContent=i===1?tr('Светлая тема','Light theme'):tr('Прозрачность','Transparency');
   b.setAttribute('aria-pressed',v===opts[1]);b.onclick=()=>change(v===opts[0]?opts[1]:opts[0]);choices.append(b);
  });
 }else if(count>1){
   select('frame',tr('Работа','Work'),project.works.map((item,i)=>[translate(item.title),i]),index,v=>{index=Number(v);render()});
 }else{const s=document.createElement('span');s.textContent=translate(w.title);choices.append(s)}
 if(previousFocus)$(previousFocus)?.focus({preventScroll:true});
}
function slide(step){index=(index+step+project.works.length)%project.works.length;render()}
$('prev').onclick=()=>slide(-1);$('next').onclick=()=>slide(1);
$('lightboxClose').onclick=()=>modal.close();
modal.onclose=()=>{content.replaceChildren();opener?.focus({preventScroll:true})};
modal.onkeydown=e=>{if(e.target.matches('select,video')||content.classList.contains('zoom'))return;
 if(e.key==='ArrowRight')slide(1);if(e.key==='ArrowLeft')slide(-1)};
let startX,startY;
content.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true});
content.addEventListener('touchend',e=>{if(e.touches.length||content.classList.contains('zoom')||e.target.matches('video'))return;
 const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
 if(Math.abs(dx)>Math.max(58,Math.abs(dy)*1.5))slide(dx<0?1:-1)
},{passive:true});
document.querySelectorAll('[data-group]').forEach(el=>el.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();opener=el;project=projects[+el.dataset.group];index=+el.dataset.index;
 render();modal.showModal();
}));

const sample=document.querySelector('.sample');
if(sample){
 const showExample=el=>{
   const w=projects[el.dataset.group].works[el.dataset.index];
   const image=new Image();image.alt='';image.src=w.video?projects[el.dataset.group].works[0].thumb:w.thumb;
   sample.replaceChildren(image);sample.classList.add('active');
 };
 for(const el of document.querySelectorAll('.services button')){
   el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showExample(el)});
   el.addEventListener('focus',()=>showExample(el));
   for(const event of ['pointerleave','blur'])el.addEventListener(event,()=>sample.classList.remove('active'));
 }
}

const deck=Array.from(document.querySelectorAll('.slide'));
let active=0, dark=false;
function syncTheme(value){
 dark=value;
 root.dataset.theme=value?'dark':'light';
 $('theme').setAttribute('aria-pressed',String(dark));
 document.querySelector('meta[name=theme-color]').content=dark?'#000000':'#f5f5f7';
 for(const item of document.querySelectorAll('.slide,.project')){
   const isSlide=item.classList.contains('slide'),id=+(item.dataset.show??item.dataset.group);
   if(id!==0&&id!==3)continue;
   const frames=projects[id].works;
   const n=frames.findIndex(x=>x.title==='GUI - '+(dark?'Dark':'Light')+(id===0?' - Solid':''));
   if(n<0)continue;
   if(isSlide)item.dataset.frame=n;else item.dataset.index=n;
   item.href=frames[n].img;
   item.querySelector('img').src=frames[n].thumb;
   item.querySelector('img').alt=projects[id].name+' '+frames[n].title;
 }
}
let saved;try{saved=localStorage.getItem('niorze.mode')}catch{}
syncTheme(saved==='dark');
$('theme').onclick=()=>{syncTheme(!dark);try{localStorage.setItem('niorze.mode',dark?'dark':'light')}catch{}};
if(deck.length){
 const rail=$('worksGrid');
 function arrange(target){
   active=(target+deck.length)%deck.length;
   deck.forEach((card,i)=>{
      let p=(i-active+deck.length)%deck.length;
      if(p>deck.length/2)p-=deck.length;
      card.dataset.pos=p;
      card.inert=Math.abs(p)>1;
      card.tabIndex=p===0?0:-1;
      card.setAttribute('aria-current',p===0?'true':'false')
   });
   const g=projects[+deck[active].dataset.show];
   $('current').textContent=g.name;
 }
 function view(button){
   const el=deck[active];
   opener=button;project=projects[+el.dataset.show];index=+el.dataset.frame;
   render();modal.showModal()
 }
 let down,ignore=false;
 for(const [i,el] of deck.entries()){
   el.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();if(ignore)return;
    if(active!==i)arrange(i);else view(el)
   });
   el.ondragstart=()=>false;
 }
 rail.addEventListener('pointerdown',e=>{ignore=false;down={x:e.clientX,y:e.clientY}});
 rail.addEventListener('pointerup',e=>{
   if(!down)return;
   const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;
   if(Math.abs(dx)>Math.max(32,Math.abs(dy)*1.25)){
     ignore=true;arrange(active+(dx<0?1:-1));setTimeout(()=>ignore=false,320)
   }
 });
 rail.addEventListener('pointercancel',()=>down=null);
 $('earlier').onclick=()=>arrange(active-1);
 $('later').onclick=()=>arrange(active+1);
 $('current').onclick=()=>view($('current'));
 document.addEventListener('keydown',e=>{
   if(modal.open||$('front')?.hidden||e.altKey||e.ctrlKey||e.metaKey||rail.getBoundingClientRect().bottom<=0)return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     const inRail=rail.contains(document.activeElement);
     arrange(active+(e.key==='ArrowRight'?1:-1));
     if(inRail)deck[active].focus({preventScroll:true})
   }
 });
 arrange(0);
}
document.querySelectorAll('.cover.square').forEach(box=>box.style.setProperty('--repeat','url("'+box.querySelector('img').src+'")'));

