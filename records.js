'use strict';
/* Audio sources, covers and the set of stage photographs follow the same selection.
   The first visit is silent. As on the other pages, navigation pauses every source. */
(() => {
  const electronic = $('#electronic');
  const disc = $('.grooves');
  const paper = disc.querySelector('canvas');
  const pointer = disc.querySelector('.stylus');
  const slider = disc.querySelector('.disc-seek');
  const ink = paper.getContext('2d');
  const radius = paper.width/2, cycle = 2*Math.PI;
  const releases = window.pressingData = Object.create(null);
  const bytes = s => Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const sources = new Map();
  let selected, audio, animation, dragging, rendered = '';

  function score(id){
    if (!sources.has(id)){
      const library = document.createElement('script');
      const asset = new Promise((ok,fail) => {
        library.onload = () => {
          const data = releases[id];
          data.grooves = bytes(data.grooves);
          ok(data);
        };
        library.onerror = fail;
      });
      sources.set(id, asset);
      library.src = new URL('media/'+id+'.js',root);
      document.head.append(library);
    }
    return sources.get(id);
  }

  // Time runs clockwise from twelve. The 88 frequency bands occupy the entire
  // space from the edge of the sleeve image to the outside of the record.
  function press(data,color,start){
    const {slices,bands,grooves} = data;
    const size = paper.width;
    const print = ink.createImageData(size,size);
    const rgb = color.match(/\d+/g).map(Number);
    for(let j=0;j<size;j++){
      const y = j+.5-radius;
      for(let i=0;i<size;i++){
        const x=i+.5-radius;
        const r2=(x*x+y*y)/(radius*radius);
        if(r2>=1 || r2<start*start) continue;
        const time=((Math.atan2(x,-y)/cycle+1)%1)*slices;
        const t=Math.floor(time);
        const f=(Math.sqrt(r2)-start)/(1-start)*bands;
        const band=Math.floor(f);
        const energy=(grooves[t*bands+band]*(1-time+t) + grooves[((t+1)%slices)*bands+band]*(time-t))/255;
        if(!energy)continue;
        const groove=Math.abs((f%1)-.5);
        const shade=Math.min(1,Math.max(0,(.09+energy*.47-groove)*8))*Math.min(1,energy*1.95);
        const offset=(j*size+i)*4;
        print.data[offset]=rgb[0];
        print.data[offset+1]=rgb[1];
        print.data[offset+2]=rgb[2];
        print.data[offset+3]=255*shade;
      }
    }
    ink.putImageData(print,0,0);
  }

  function draw(){
    cancelAnimationFrame(animation);
    if(!rendered || electronic.hidden) return;
    const position=audio.duration ? audio.currentTime/audio.duration : 0;
    pointer.style.setProperty('--angle',position+'turn');
    if(!audio.paused && !audio.ended && !motion.matches)animation=requestAnimationFrame(draw);
  }

  function redraw(){
    if (electronic.hidden || !selected) return;
    const id=selected.dataset.track;
    const css=getComputedStyle(disc);
    const color=css.color;
    const start=parseFloat(css.getPropertyValue('--label-size'))/100;
    const key=id+color+start;
    if(rendered===key){draw();return;}
    rendered='';
    cancelAnimationFrame(animation);
    score(id).then(data=>{
      if(id!==selected.dataset.track || electronic.hidden)return;
      disc.classList.remove('sleeve-only');
      if(rendered!==key)press(data,color,start);
      rendered=key;draw();
    }).catch(()=>{
      sources.delete(id);
      // The title buttons still work when the spectrum is unavailable.
      if(selected.dataset.track===id)disc.classList.add('sleeve-only');
    });
  }

  function updatePosition(){
    slider.value=audio.duration ? 100*audio.currentTime/audio.duration : 0;
    slider.setAttribute('aria-valuetext',audio.duration ? time(audio.currentTime)+' / '+time(audio.duration) : '0:00');
  }

  function select(entry){
    const article=entry.closest('article');
    for (const li of article.querySelectorAll('.album li'))li.classList.toggle('selected',li===entry);
    for(const cover of article.querySelectorAll('[data-image]')){
      const match=cover.dataset.image===entry.dataset.track;
      cover.classList.toggle('current',match);
      cover.hidden=!match;
    }
    if(article===electronic){
      selected=entry;
      audio=entry.querySelector('audio');
      slider.setAttribute('aria-label',(en?'Position in ':'Positie in ')+entry.querySelector('.piece').textContent);
      updatePosition();
      redraw();
    }
  }

  for(const entry of all('.album .recording')){
    const sound=entry.querySelector('audio');
    entry.querySelector('.listen').addEventListener('click',()=>select(entry),true);
    sound.addEventListener('play',()=>{if(!entry.classList.contains('selected'))select(entry)});
    if(entry.closest('#electronic')){
      for (const event of ['playing','pause','seeked','ended','loadedmetadata','timeupdate']){
        sound.addEventListener(event,()=>{
          if(sound!==audio)return;
          updatePosition();
          if(event!=='timeupdate'||motion.matches)draw();
        });
      }
    }
  }
  select($('#songs .selected'));
  select($('#electronic .selected'));
  for(const link of all('#releases a[href="#electronic"]')){
    const id=link.closest('li').querySelector('.art').getAttribute('aria-label')==='AXID_FAC'?'axid-fac':'art-god';
    link.addEventListener('click',()=>select(electronic.querySelector('[data-track="'+id+'"]')));
  }
  new MutationObserver(redraw).observe(electronic,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(redraw).observe(document.body,{attributes:true,attributeFilter:['class']});
  new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-papier','data-inkt']});
  motion.addEventListener('change',draw);

  slider.addEventListener('input',()=>seekTo(audio,slider.valueAsNumber,draw));
  function seekAt(event){
    const b=pointer.getBoundingClientRect();
    const x=(event.clientX-b.left)/b.width-.5, y=(event.clientY-b.top)/b.height-.5;
    if(Math.hypot(x,y)<.13)return;
    const value=(Math.atan2(x,-y)/cycle+1)%1;
    slider.value=100*value;
    slider.dispatchEvent(new Event('input'));
  }
  pointer.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    dragging=e.pointerId;
    pointer.setPointerCapture(dragging);
    seekAt(e);
  });
  pointer.addEventListener('pointermove',e=>{if(e.pointerId===dragging)seekAt(e)});
  pointer.addEventListener('lostpointercapture',()=>dragging=undefined);
})();
