/* After All · The MP3 is the clock. The local measurements also work in file:// previews. */
(() => {
  const section = document.getElementById('after');
  const audio = section.querySelector('audio');
  const canvas = section.querySelector('.trace');
  const plot = canvas.getContext('2d', {alpha:false});
  const scriptURL = new URL('media/after-audio.js',document.currentScript.src);
  if (!plot || !window.afterLines) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'move-score';
  section.querySelector('.recording').append(control);
  const en = document.documentElement.lang === 'en';
  let enabled = !reduced.matches;
  let frames, fps, bands, stride, count, pending = false;
  let raf = 0, last = -1;
  const bytes = s => Uint8Array.from(atob(s),x=>x.charCodeAt(0));
  const paper = window.afterLines.map(bytes);
  const lines = paper.length, samples = paper[0].length;
  const slice = new Float32Array(samples);
  const levelAt = new Float32Array(lines);
  const wave = section.querySelector('.wave');

  function load() {
    if (pending || frames || !enabled) return;
    pending = true;
    const script = document.createElement('script');
    script.src = scriptURL.href;
    script.onload = () => {
      const source = window.afterAudio;
      frames = bytes(source.data);
      fps = source.fps;
      bands = source.bands;
      stride = bands + 1;
      count = frames.length / stride;
      delete window.afterAudio;
      refresh();
    };
    script.onerror = () => {pending = false};
    document.head.append(script);
  }

  // Interpolate across measurements in both time and log frequency.
  function spectrum(t, row) {
    const sample = Math.max(0, Math.min(t*fps,count-1.0001));
    const a = Math.floor(sample), index = a*stride;
    const w = sample-a;
    const l = (1-w)/255, r = w/255;
    levelAt[row] = l*frames[index]+r*frames[index+stride];
    for(let i=0;i<samples;i++) {
      const bin = i*(bands-1)/(samples-1);
      const base = Math.min(bands-2, Math.floor(bin));
      const frac = bin-base, k = index+1+base;
      slice[i] = l*(frames[k]*(1-frac)+frames[k+1]*frac)
               + r*(frames[k+stride]*(1-frac)+frames[k+stride+1]*frac);
    }
  }

  function draw(t) {
    const head = Math.min(1,t/audio.duration);
    const cursor = head*(lines-1);
    const attack = Math.min(1,t*3.5,(audio.duration-t)*3.5);
    plot.fillStyle = '#e15128';
    plot.fillRect(0,0,1000,720);
    plot.lineJoin = 'round';
    plot.strokeStyle = '#33130b';
    plot.lineWidth = 1.45;
    plot.beginPath();
    // Let the measured sound travel across the ink lines, leaving a short trail.
    for(let row=0; row<lines; row++) {
      const distance = Math.abs(row-cursor);
      spectrum(t-distance*.019,row);
      const level = levelAt[row];
      const focus = Math.exp(-distance/12);
      const amount = attack*(.38+.48*focus);
      const base = (1-amount)*(1+attack*(level-.43)*.74);
      const energy = 158*amount;
      const x = 148-1.6*row, y = 130+row*7.75;
      const original = paper[row];
      for(let j=0;j<samples;j++) {
        const height = base*original[j]+energy*slice[j];
        const py = y-.12*j-height;
        if(!j) plot.moveTo(x,py);
        else plot.lineTo(x+j*2.83,py);
      }
    }
    plot.stroke();

    wave.style.setProperty('--played',(head*100)+'%');
  }

  function resize() {
    const width = Math.min(2400,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,2)));
    if (!width || canvas.width===width) return;
    canvas.width = width;
    canvas.height = Math.round(width*.72);
    plot.setTransform(width/1000,0,0,canvas.height/720,0,0);
    last = -1;
  }
  function tick() {
    raf=0;
    if(document.hidden || !enabled || !frames || !audio.duration || section.hidden) return;
    const t=audio.currentTime;
    if(audio.ended || (audio.paused && t===0)){
      canvas.hidden=true;
      last=-1;
      return;
    }
    if(canvas.hidden){canvas.hidden=false;resize()}
    if(Math.abs(t-last)>=1/70 || audio.paused){
      draw(t);
      last=t;
    }
    if(!audio.paused)raf=requestAnimationFrame(tick);
  }
  function refresh(){
    if(raf)cancelAnimationFrame(raf);
    last=-1;
    tick();
  }
  function preference() {
    control.hidden=!reduced.matches;
    control.textContent=enabled ? (en?'Pause animation':'Animatie pauzeren') : (en?'Animate waveform':'Golfvorm laten bewegen');
    if(!enabled){
      canvas.hidden=true;
    } else if(location.hash==='#after') load();
    refresh();
  }
  control.onclick=()=>{enabled=!enabled;preference()};
  reduced.addEventListener('change',()=>{enabled=!reduced.matches;preference()});
  new ResizeObserver(()=>{if(!canvas.hidden){resize();refresh()}}).observe(canvas);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('hashchange',()=>{if(location.hash==='#after')load()});
  section.closest('main').querySelector('.pin-after').addEventListener('pointerenter',load,{once:true});
  audio.addEventListener('play',load);
  for(const name of ['playing','pause','seeked','ended','loadedmetadata']) audio.addEventListener(name,refresh);
  preference();
})();
