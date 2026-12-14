const $=sel=>document.querySelector(sel);
const media=$('#view-media'), dialog=$('#view'), gallery=$('#gallery'), more=$('#show-more');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const root='';
const routes={pinturas:'acervo/pinturas/index.html',digital:'acervo/digital/index.html',skandinavia:'acervo/skandinavia/index.html',chamada:'acervo/chamada/index.html',fotografia:'acervo/fotografia/index.html'};
const kinds={pinturas:'Pintura',digital:'Arte digital',skandinavia:'Check-in · Skandinavia',chamada:'Chamada em caminhada',fotografia:'Fotografia'};
const descriptions={
 destaques:'Uma seleção de obras e séries do acervo.',
 pinturas:'Telas, técnicas mistas e obras em díptico.',
 digital:'Montagens, autorretratos e imagens da cultura digital.',
 skandinavia:'Série fotográfica Check-in – Skandinavia.',
 chamada:'Objetos e detalhes da instalação Chamada em caminhada.',
 fotografia:'Seleção de imagens da série Check-in – Skandinavia.'
};
const exhibitions=[
 ['2025','Femininos','AVA Galleria · Rio de Janeiro'],
 ['2022','Em Fluxo','Galeria Bibliotheca · Rio de Janeiro'],
 ['2022','Sincronicidades','JAM · São Paulo'],
 ['2021','Check-in – Skandinavia','Metrô São Paulo · Linha da Cultura'],
 ['2018','Check-in – Skandinavia','Centro Cultural Olido · São Paulo'],
 ['2016–17','Chamada em caminhada','Conjunto Nacional e Centro Cultural Olido · São Paulo']
];
const films=[
 {id:'nisete',title:'Olhar Nisete Sampaio · Trailer',info:'2016 · 58 s',src:'https://player.vimeo.com/video/205602355',url:'cinema/olhar-nisete-sampaio/index.html'},
 {id:'nisete-full',title:'Olhar Nisete Sampaio',info:'2016 · 18 min 58 s',src:'https://player.vimeo.com/video/189223728',url:'cinema/olhar-nisete-sampaio/index.html'},
 {id:'making',title:'Chamada em caminhada · Making of',info:'2016 · 2 min',src:'https://player.vimeo.com/video/172998439',url:'cinema/chamada-em-caminhada/index.html'},
 {id:'malu',title:'Malu',info:'2016 · 15 min 58 s',src:'https://www.youtube-nocookie.com/embed/MkhXOTfpeqM',url:'cinema/malu/index.html'},
 {id:'malu-teaser',title:'Malu · Teaser',info:'2016 · 39 s',src:'https://player.vimeo.com/video/175139107',url:'cinema/malu/index.html'},
 {id:'eu',title:'Eu',info:'2015 · 4 min 55 s',src:'https://player.vimeo.com/video/131987538',url:'cinema/eu/index.html'},
 {id:'tv',title:'A TV, o olhar e Nam June Paik',info:'2009 · 6 min 54 s',src:'https://www.youtube-nocookie.com/embed/3NTJgCT2Tjc',url:'cinema/nam-june-paik/index.html'},
];
const create=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
const safeSrc=v=>typeof v==='string'&&/^media\/[a-z-]+[0-9]+\.webp$/.test(v);
let bank={},shown=[],selected='destaques',limit=9,modalWorks=[],viewIndex=0,returnTo=null,filmOpen=false;
const coverWorks=[{src:'media/digital-12.webp',name:'The Eye',cat:'Arte digital',kind:'digital'},{src:'media/pinturas-4.webp',name:'¡Viva!',cat:'Pintura',kind:'pinturas'},{src:'media/skandinavia-0.webp',name:'Travessias',cat:kinds.skandinavia,kind:'skandinavia'}];
let coverIndex=0;
function stepCover(delta){
 coverIndex=(coverIndex+delta+coverWorks.length)%coverWorks.length;
 const item=coverWorks[coverIndex], block=$('#cover-image'), img=block.querySelector('img');
 img.src=item.src;img.alt=item.name+' · Thiago Prado';
 $('#cover-title').textContent=item.name;$('#cover-category').textContent=item.cat;
 block.classList.remove('forward');void block.offsetWidth;block.classList.add('forward');
}
$('#cover-back').addEventListener('click',()=>stepCover(-1));
$('#cover-next').addEventListener('click',()=>stepCover(1));
coverWorks.slice(1).forEach(a=>{const img=new Image();img.src=a.src});
const strip=$('.strip');
function itemFor(row,kind,idx){
 if(!row||!safeSrc(row.src)) return null;
 let parts=(row.label||'').split('\n').map(v=>v.trim()).filter(Boolean);
 let name=parts.shift()||kinds[kind], meta=parts.join(' · ');
 if(kind==='skandinavia'||kind==='fotografia')name=name.replace(/^\d+\.\s*/,'');
 if(kind==='chamada')name=name.replace(/^"Chamada em caminhada"\s*-\s*/i,'').replace(/^./,x=>x.toUpperCase());
 if(kind==='digital'&&idx===31)name='Desperate';
 if(kind==='digital'&&idx===35)name='Amizade colorida';
 return {src:row.src,name,cat:kinds[kind],kind,meta};
}
function listFor(k){
 const find=(kind,i)=>itemFor(bank[kind]?.[i],kind,i);
 if(k==='destaques')return [find('digital',12),find('pinturas',1),find('skandinavia',0),find('chamada',0),find('digital',19),find('pinturas',4),find('skandinavia',4),find('digital',20),find('chamada',14)].filter(Boolean);
 if(k==='fotografia')return [0,2,3,4,7,9,11,15,16].map(i=>itemFor(bank.skandinavia?.[i],k,i)).filter(Boolean);
 return (bank[k]||[]).map((row,i)=>itemFor(row,k,i)).filter(Boolean);
}
function drawGallery(){
 const works=listFor(selected);shown=works.slice(0,limit);gallery.replaceChildren();
 $('#gallery-summary').textContent=descriptions[selected]+' '+(works.length?works.length+' no índice.':'');
 if(!shown.length){gallery.append(create('p',null,'Não foi possível carregar este conjunto. Use o link para o índice do acervo.'));more.hidden=true;return}
 shown.forEach((item,i)=>{
  const element=create('article','art-card');element.style.setProperty('--i',i%9);
  const b=create('button');b.type='button';b.setAttribute('aria-label','Ampliar '+item.name);
  const wrap=create('span','art-image'), img=create('img');img.src=item.src;img.alt='';img.loading='lazy';img.decoding='async';wrap.append(img);
  b.append(wrap,create('span','art-title',item.name),create('span','art-meta',item.cat));
  b.addEventListener('click',()=>openWork(shown,i));element.append(b);gallery.append(element)
 });
 more.hidden=works.length<=limit;
}
function select(k){
 if(!(k in descriptions))return;selected=k;limit=9;
 document.querySelectorAll('.filter').forEach(el=>el.setAttribute('aria-pressed',el.dataset.gallery===k?'true':'false'));drawGallery();
}
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>select(b.dataset.gallery)));
document.querySelectorAll('.series-link').forEach(b=>b.addEventListener('click',()=>{select(b.dataset.jump);$('#obras').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});document.querySelector('[data-gallery="'+b.dataset.jump+'"]').focus({preventScroll:true})}));
more.addEventListener('click',()=>{limit+=9;drawGallery();if(more.hidden)gallery.querySelector('.art-card:last-child button')?.focus({preventScroll:true})});
function openDialog(){
 if(!dialog.open){returnTo=document.activeElement;dialog.showModal();$('#close-view').focus()}
}
function openWork(items,i){modalWorks=items;viewIndex=i;filmOpen=false;drawWork();openDialog()}
function drawWork(){
 const a=modalWorks[viewIndex];if(!a)return;
 $('#view-title').textContent=a.name;$('#view-type').textContent=a.cat+(a.meta?' · '+a.meta:'');
 const img=create('img');img.src=a.src;img.alt=a.name+' · Thiago Prado';media.replaceChildren(img);
 $('#view-source').href=root+routes[a.kind];$('.modal-controls').hidden=modalWorks.length<2;
 $('#view-prev').disabled=viewIndex===0;$('#view-next').disabled=viewIndex===modalWorks.length-1;
}
function moveWork(n){if(filmOpen)return;const target=viewIndex+n;if(target>=0&&target<modalWorks.length){viewIndex=target;drawWork()}}
$('#view-prev').addEventListener('click',()=>moveWork(-1));$('#view-next').addEventListener('click',()=>moveWork(1));
$('#close-view').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const x=dialog.getBoundingClientRect();if(e.clientX<x.left||e.clientX>x.right||e.clientY<x.top||e.clientY>x.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{media.replaceChildren();returnTo?.focus()});
dialog.addEventListener('keydown',e=>{if(!filmOpen&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveWork(e.key==='ArrowLeft'?-1:1)}});
function openFilm(id){
 const f=films.find(a=>a.id===id);if(!f)return;
 filmOpen=true;$('#view-title').textContent=f.title;$('#view-type').textContent=f.info;$('#view-source').href=f.url;
 $('.modal-controls').hidden=true;const frame=create('iframe');frame.title=f.title;frame.src=f.src+'?autoplay=1';frame.allow='autoplay; fullscreen; picture-in-picture';frame.allowFullscreen=true;media.replaceChildren(frame);openDialog()
}
const index=$('#film-index');films.slice(1).forEach(f=>{const b=create('button','film-row');b.type='button';b.append(create('strong',null,f.title),create('span',null,f.info),create('span',null,'Assistir'));b.addEventListener('click',()=>openFilm(f.id));index.append(b)});
document.querySelectorAll('[data-film]').forEach(b=>b.addEventListener('click',()=>openFilm(b.dataset.film)));
const time=$('#exposicoes');exhibitions.forEach(([year,title,loc])=>{const e=create('li');e.append(create('time',null,year),create('strong',null,title),create('span',null,loc));time?.append(e)});
const nav=$('#menu'), navButton=$('.menubtn');
navButton.addEventListener('click',()=>navButton.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');navButton.setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');navButton.setAttribute('aria-expanded','false');navButton.focus()}});
if(!reduce.matches && 'IntersectionObserver' in window){
 document.body.classList.add('has-motion');
 const ob=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');ob.unobserve(e.target)}}),{threshold:.1,rootMargin:'0px 0px 0px 0px'});
 document.querySelectorAll('.reveal').forEach(el=>ob.observe(el));
}
const artwork=$('.hero-selection');
let ticking=false;
function onScroll(){
 if(ticking)return;
 ticking=true;
 requestAnimationFrame(()=>{
  const y=Math.max(0,window.scrollY);
  $('.progress').style.transform='scaleX('+y/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')';
  if(reduce.matches){
   artwork.style.removeProperty('--art-drift');
   strip.style.removeProperty('--ribbon');
  }else{
   const traveled=Math.min(650,y);
   artwork.style.setProperty('--art-drift',-traveled*.061+'px');
   const stripY=strip.getBoundingClientRect().top;
   strip.style.setProperty('--ribbon',(-24-Math.max(0,Math.min(750,innerHeight-stripY))*.29)+'px');
  }
  ticking=false;
 });
}
reduce.addEventListener('change',onScroll);
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll,{passive:true});onScroll();
bank=window.ACERVO||{};drawGallery();
