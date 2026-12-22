'use strict';

const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const root = new URL('.',document.currentScript.src);
const doc = document.documentElement;
const en = doc.lang === 'en';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const dialog = $('dialog');
const cards = all('.plate');
const defaults = window.archief;
const originalTitle = document.title;
let chosen = {};
let active;
const inside = new URLSearchParams(location.search);
const studio = parent !== window && inside.has('atelier');
const originalLinks = new Map(all('a[href]').filter(a=>a.getAttribute('href').includes('.html')).map(a=>[a,a.getAttribute('href')]));
const thumbnails = new Map(cards.map(a=>[a.dataset.project,{
  front:a.querySelector('.primary').src, back:a.querySelector('img.secondary')?.src
}]));

function urlWithPrefs(path) {
  const url = new URL(path,location.href);
  if (studio) url.searchParams.set('atelier','1');
  if (studio || inside.has('stijl')) url.searchParams.set('stijl',JSON.stringify(chosen));
  return url.href;
}
function apply(opts) {
  chosen = {...defaults,...opts};
  for (const k of ['vorm','letter','papier','inkt','formaat']) doc.dataset[k] = chosen[k];
  doc.style.setProperty('--sign', Math.max(40,Math.min(126,Number(chosen.oog)))+'px');
  document.body.classList.toggle('neutral',!chosen.kleur);
  for (const a of cards) {
    const key = a.dataset.project;
    let selection = chosen.beelden?.[key];
    // Older Atelier links can still point to one of the retired Dub drawings.
    if (key==='dub' && typeof selection==='string' && selection.endsWith('.svg')) selection=null;
    const custom = /^(media|images)\/[a-z\d_-]+\.(jpg|webp|svg)$/i.test(selection);
    const primary = a.querySelector('.primary');
    const pair = thumbnails.get(key);
    const uri = custom ? new URL(selection,root).href : pair.front;
    if(primary.src!==uri) primary.src=uri;
    a.classList.toggle('custom',custom);
    // If the alternate image becomes the cover in the Atelier, swap the pair.
    const reverse = a.querySelector('img.secondary');
    if(reverse){
      const back = uri===pair.back ? pair.front : pair.back;
      if(reverse.src!==back) reverse.src=back;
    }
  }
  const first = cards.find(a=>a.dataset.project===chosen.eerste);
  if(first) $('.collection').append(first,...cards.filter(a=>a!==first));
  originalLinks.forEach((value,a)=>a.href=urlWithPrefs(value));
  updateLanguage();
}
function updateLanguage(){
  const link=$('.language');
  const url=new URL(urlWithPrefs(originalLinks.get(link)));
  url.hash=location.hash;
  link.href=url.href;
}
if (studio) {
  all('a[href^="https://"]').forEach(a=>{a.target='_blank';a.rel='noopener'});
  addEventListener('message',e=>{
    if (e.source!==parent || e.data?.type!=='vorm') return;
    apply(e.data.prefs);
    for (const a of cards) a.classList.remove('preview');
    if(e.data.view && document.getElementById(e.data.view)){
      if (dialog.open) dialog.close();
      if(location.hash!=='#'+e.data.view)location.hash=e.data.view;
      else if(e.data.view==='works')scrollTo(0,0);
      const selected=cards.find(a=>a.dataset.project===e.data.highlight);
      if(selected){
        selected.classList.add('preview');
        requestAnimationFrame(()=>selected.scrollIntoView({block:'nearest'}));
      }
    }
  });
}
try { apply(JSON.parse(inside.get('stijl'))); }
catch { apply(defaults); }

const video=$('video');
const projection=$('#eye .projection');
const filmLink=projection?.querySelector('.film-start');
function closeFilm(){
  const frame=projection?.querySelector('iframe');
  if(!frame)return;
  frame.remove();
  filmLink.hidden=false;
}
filmLink?.addEventListener('click',event=>{
  if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  // YouTube requires an HTTP referrer. A file preview links straight to the cue.
  if(location.protocol==='file:')return;
  event.preventDefault();
  silence();
  const frame=projection.querySelector('template').content.firstElementChild.cloneNode(true);
  filmLink.hidden=true;
  projection.append(frame);
  frame.focus({preventScroll:true});
});
const clocks = new WeakMap();
function silence(except) {
  closeFilm();
  for(const item of all('audio,video')) if(item!==except) item.pause();
}
function route(){
  const id = location.hash.slice(1);
  updateLanguage();
  if($('.home')){
    const next = all('.view').find(v=>v.id===id) || $('#works');
    if(next===active) return;
    if(dialog.open) dialog.close();
    silence();
    for (const view of all(".view")) view.hidden=view!==next;
    active=next;

    const heading=next.querySelector('h1');
    document.title=heading ? heading.textContent+' — '+originalTitle : originalTitle;
    for(const a of all('.directory nav a')){
      if(a.hash==='#'+next.id) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    const ordered=all('.plate').map(a=>a.dataset.project);
    if(next.classList.contains('world')){
      const i=ordered.indexOf(next.id);
      for(const [a,step] of [[next.querySelector('.prev'),-1],[next.querySelector('.within a:last-child'),1]]){
        const id=ordered[(i+step+ordered.length)%ordered.length];
        a.href='#'+id;
        a.title=document.querySelector('[data-project="'+id+'"] .legend span').textContent;
        a.setAttribute('aria-label',a.title);
      }
    }
    if(next.id==='choir' && !motion.matches){
      video.muted=true;
      video.play().catch(()=>{});
    }
    if (next.id==='works') scrollTo(0,Number(history.state?.y||0));
    else scrollTo(0,0);
    if(heading){
      heading.tabIndex=-1;
      heading.focus({preventScroll:true});
    }
  }
  if(studio) parent.postMessage({type:'page',id:active?.id||location.hash.slice(1),file:(en?'en/':'')+location.pathname.split('/').pop()},'*');
}
all('.world h1').forEach(title=>{
  const parts=title.textContent.match(/^(.*?)(\s(?:- |· ).*|\s\(\d{4}.*\))$/);
  if(!parts)return;
  title.textContent=parts[1];
  const meta=document.createElement('span');
  meta.className='meta';
  meta.textContent=parts[2];
  title.append(meta);
});
for(const p of all('.description,.meta')) p.innerHTML=p.innerHTML.replace(/^(\s*[-·] )/,'<span class="dash">$1</span>');
for (const a of cards) a.addEventListener('click',()=>history.replaceState({y:scrollY},'',location.href));
addEventListener('hashchange',route);
addEventListener('pagehide',()=>silence());
route();

function time(sec){
  return Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
}
function seekTo(song,percent,update){
  if(song.duration){
    song.currentTime=song.duration*percent/100;
    update();
    return;
  }
  // Keep the last pointer position if a recording hasn't loaded its duration yet.
  const pending=clocks.has(song);
  clocks.set(song,percent);
  if(pending)return;
  song.addEventListener('loadedmetadata',()=>{
    const position=clocks.get(song);
    clocks.delete(song);
    if(song.duration)seekTo(song,position,update);
  },{once:true});
  song.load();
}
for (const block of all('.recording')) {
  const song=block.querySelector('audio');
  const button=block.querySelector('button');
  const wave=block.querySelector('.wave');
  const slider=block.querySelector('input');
  const timer=block.querySelector('.duration');
  const elapsed=block.querySelector('.elapsed');
  const title=block.querySelector('.piece').textContent;
  const sequence=block.closest('#nymphs')?.querySelector('.sequence');
  const setPlaying=on=>{
    button.setAttribute('aria-pressed',String(on));
    button.setAttribute('aria-label',(on?(en?'Pause ':'Pauzeer '):(en?'Play ':'Speel '))+title);
    sequence?.classList.toggle('playing',on && !motion.matches);
  };
  function update(){
    if(!song.duration)return;
    const now=song.currentTime/song.duration;
    if(elapsed)elapsed.textContent=time(song.currentTime);
    timer.textContent=time(elapsed ? Math.round(song.duration) : now && !song.ended ? song.currentTime : song.duration);
    slider.value=now*100;
    slider.setAttribute('aria-valuetext',time(song.currentTime)+' / '+time(song.duration));
    wave.style.setProperty('--played',(now*100)+'%');
    if(sequence) [...sequence.children].forEach((a,i)=>a.classList.toggle('now',i===Math.floor(now*9)));
  }
  button.addEventListener('click',async ()=>{
    if(!song.paused)return song.pause();
    silence(song);
    // A seek to 100% while paused can leave ended false until the next play.
    if(song.duration && song.currentTime>=song.duration-.001)song.currentTime=0;
    try { await song.play(); } catch { if(song.paused)setPlaying(false); }
  });
  song.addEventListener('playing',()=>setPlaying(true));
  song.addEventListener('pause',()=>setPlaying(false));
  song.addEventListener('ended',()=>setPlaying(false));
  if(!slider)continue; // The electronic tracks share the circular control in records.js.
  song.addEventListener('timeupdate',update);
  slider.addEventListener('input',()=>seekTo(song,slider.valueAsNumber,update));
}
video?.addEventListener('play',()=>silence(video));
video?.addEventListener('click',e=>{
  if(e.offsetY>video.clientHeight-58 || !video.muted)return;
  e.preventDefault();
  video.muted=false;
  video.play().catch(()=>{});
});

// Photographs and score facsimiles stay in their own series.
let series=[], frame=0;
const photoSource=document.createElement('a');
photoSource.className='photo-source';
photoSource.target='_blank';
photoSource.rel='noopener';
photoSource.hidden=true;
dialog.append(photoSource);
function stepBy(n){
  frame=(frame+series.length+n)%series.length;
  const full=dialog.querySelector('img');
  const target=series[frame];
  full.src=target.href;
  full.alt=target.querySelector('img')?.alt ?? target.textContent.trim();
  photoSource.hidden=!target.dataset.credit;
  photoSource.textContent=target.dataset.credit||'';
  if(target.dataset.source)photoSource.href=target.dataset.source;
  else photoSource.removeAttribute('href');
  if(target.dataset.set==='after'){
    dialog.dataset.work='after';
    dialog.append($('#after .trace'));
  }
  dialog.querySelector('div').hidden=series.length<2;
}
all('.enlarge').forEach(a=>a.addEventListener('click',e=>{
  if (e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
  e.preventDefault();
  series=all('.enlarge').filter(x=>x.dataset.set===a.dataset.set);
  frame=series.indexOf(a);
  stepBy(0);
  dialog.showModal();
}));
dialog.addEventListener('close',()=>{
  if(dialog.dataset.work==='after'){
    $('#after .print').append(dialog.querySelector('.trace'));
    delete dialog.dataset.work;
  }
});
dialog.addEventListener('click',e=>{
  if(e.target.closest('.photo-source'))return;
  if(e.target.closest('.previous'))stepBy(-1);
  else if(e.target.closest('.next'))stepBy(1);
  else dialog.close();
});
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey) return;
  if(e.key==='Escape' && !dialog.open && !document.fullscreenElement && active?.classList.contains('world'))location.hash='works';
  if(dialog.open && e.key==='ArrowRight')stepBy(1);
  if(dialog.open && e.key==='ArrowLeft')stepBy(-1);
});
