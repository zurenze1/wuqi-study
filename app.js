(function(){
const D=window.D, W=D.works;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmt=n=>n>=10000?(n/10000).toFixed(n>=100000?1:1).replace(/\.0$/,'')+'万':String(n);
const cover=id=>`img/${id}.jpg`;
const imgTag=(id,cls='')=>`<img src="${cover(id)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('noimg');this.remove()">`;

/* ---------- 声音（全部用代码合成，不加载外部音频） ---------- */
let AC=null, master=null, muted=false;
function ac(){ if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)(); master=AC.createGain(); master.gain.value=.9; master.connect(AC.destination);} return AC; }
function noiseBuf(sec){const a=ac(),b=a.createBuffer(1,a.sampleRate*sec,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
function env(g,t,peak,att,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(0.0001,t+att+dec);}
function door(t){ const a=ac();
  // 门锁的咔嗒
  let n=a.createBufferSource();n.buffer=noiseBuf(.05);let hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=2500;let g=a.createGain();env(g,t,.5,.002,.04);n.connect(hp).connect(g).connect(master);n.start(t);
  // 车门关上的闷响
  let n2=a.createBufferSource();n2.buffer=noiseBuf(.5);let lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(900,t+.03);lp.frequency.exponentialRampToValueAtTime(120,t+.35);let g2=a.createGain();env(g2,t+.03,1.1,.004,.32);n2.connect(lp).connect(g2).connect(master);n2.start(t+.03);
  let o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(95,t+.03);o.frequency.exponentialRampToValueAtTime(42,t+.3);let g3=a.createGain();env(g3,t+.03,.9,.004,.3);o.connect(g3).connect(master);o.start(t+.03);o.stop(t+.5);
}
function projector(t,dur){ const a=ac();
  let n=a.createBufferSource();n.buffer=noiseBuf(dur);let bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1800;bp.Q.value=.7;
  let am=a.createGain();am.gain.value=0;let lfo=a.createOscillator();lfo.type='square';lfo.frequency.value=24;let lg=a.createGain();lg.gain.value=.09;lfo.connect(lg).connect(am.gain);
  let g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(.7,t+.15);g.gain.setValueAtTime(.7,t+dur-.2);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  n.connect(bp).connect(am).connect(g).connect(master);n.start(t);n.stop(t+dur);lfo.start(t);lfo.stop(t+dur);
}
function tick(t){const a=ac();let o=a.createOscillator();o.type='triangle';o.frequency.value=880;let g=a.createGain();env(g,t,.18,.002,.06);o.connect(g).connect(master);o.start(t);o.stop(t+.1);}
function beep(t){const a=ac();[0,.13].forEach(d=>{let o=a.createOscillator();o.type='sine';o.frequency.value=2350;let g=a.createGain();g.gain.setValueAtTime(0.0001,t+d);g.gain.exponentialRampToValueAtTime(.22,t+d+.005);g.gain.setValueAtTime(.22,t+d+.06);g.gain.exponentialRampToValueAtTime(0.0001,t+d+.08);o.connect(g).connect(master);o.start(t+d);o.stop(t+d+.1);});}
function powerOn(t){const a=ac();
  // 继电器咔哒
  let n=a.createBufferSource();n.buffer=noiseBuf(.03);let hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=3000;let g=a.createGain();env(g,t,.6,.001,.025);n.connect(hp).connect(g).connect(master);n.start(t);
  // 电机上升的嗡声
  let o=a.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(160,t+.03);o.frequency.exponentialRampToValueAtTime(1300,t+.42);let lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;let g2=a.createGain();g2.gain.setValueAtTime(0.0001,t+.03);g2.gain.exponentialRampToValueAtTime(.09,t+.12);g2.gain.exponentialRampToValueAtTime(0.0001,t+.48);o.connect(lp).connect(g2).connect(master);o.start(t+.03);o.stop(t+.5);
  beep(t+.5);}
const PIANO={},PN=['C3','C4','C5','C6'];
function loadPiano(){if(PIANO.loading)return;PIANO.loading=1;const a=ac();PN.forEach(n=>fetch('audio/piano_'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(buf=>PIANO[n]=buf).catch(()=>{}));}
function piano(midi){if(!AC||muted)return;const a=AC;const base=[48,60,72,84];let k=0;base.forEach((m,i)=>{if(Math.abs(midi-m)<Math.abs(midi-base[k]))k=i;});const buf=PIANO[PN[k]];if(!buf)return;
  const s=a.createBufferSource();s.buffer=buf;s.playbackRate.value=Math.pow(2,(midi-base[k])/12);const g=a.createGain();const t=a.currentTime;g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(0.0001,t+2.6);s.connect(g).connect(master);s.start(t);s.stop(t+2.7);}
function whoosh(){ if(!AC||muted) return; const a=AC,t=a.currentTime; let n=a.createBufferSource();n.buffer=noiseBuf(.6);let bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.2;bp.frequency.setValueAtTime(400,t);bp.frequency.exponentialRampToValueAtTime(2200,t+.45);let g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.2);g.gain.exponentialRampToValueAtTime(0.0001,t+.55);n.connect(bp).connect(g).connect(master);n.start(t);}
$('#mute').onclick=()=>{muted=!muted;$('#mute').classList.toggle('off',muted);if(master)master.gain.value=muted?0:.9;};

/* ---------- 进入页 ---------- */
let comp=null;
function bus(){const a=ac();if(!comp){comp=a.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;master.disconnect();master.connect(comp).connect(a.destination);master.gain.value=1.4;}}
function beep1k(t){const a=ac();const o=a.createOscillator();o.type='sine';o.frequency.value=1000;const g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(.55,t+.005);g.gain.setValueAtTime(.55,t+.14);g.gain.exponentialRampToValueAtTime(0.0001,t+.17);o.connect(g).connect(master);o.start(t);o.stop(t+.2);}
function shutter(t){const a=ac();
  const hit=(tt,f,q,pk,dec)=>{const n=a.createBufferSource();n.buffer=noiseBuf(.12);const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;const g=a.createGain();env(g,tt,pk,.001,dec);n.connect(bp).connect(g).connect(master);n.start(tt);};
  hit(t,4200,2,1.6,.018);hit(t+.004,1800,6,1.2,.05);           // 咔
  hit(t+.075,3000,1.5,1.3,.03);hit(t+.08,1200,4,1.0,.09);       // 嚓
  const o=a.createOscillator();o.type='square';o.frequency.setValueAtTime(180,t+.075);o.frequency.exponentialRampToValueAtTime(60,t+.15);const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;const g=a.createGain();env(g,t+.075,.5,.002,.1);o.connect(lp).connect(g).connect(master);o.start(t+.075);o.stop(t+.25);}
function boom(t){const a=ac();const o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(32,t+1.4);const g=a.createGain();env(g,t,1.3,.01,1.6);o.connect(g).connect(master);o.start(t);o.stop(t+1.8);
  const n=a.createBufferSource();n.buffer=noiseBuf(1.8);const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(1800,t);lp.frequency.exponentialRampToValueAtTime(90,t+1.5);const g2=a.createGain();env(g2,t,.8,.005,1.5);n.connect(lp).connect(g2).connect(master);n.start(t);}
function drone(t,dur){const a=ac();const g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+2.5);g.gain.setValueAtTime(.16,t+dur-1.5);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.exponentialRampToValueAtTime(1400,t+dur*.8);lp.connect(g).connect(master);
  [55,55.4,82.4,110.2].forEach(f=>{const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(lp);o.start(t);o.stop(t+dur);});}
function crackle(t,dur){const a=ac();const n=a.createBufferSource();const b=a.createBuffer(1,a.sampleRate*dur,a.sampleRate),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()<.0025?(Math.random()*2-1):0;n.buffer=b;const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=1500;const g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(1.2,t+.3);g.gain.setValueAtTime(1.2,t+dur-.6);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);n.connect(hp).connect(g).connect(master);n.start(t);}



/* ---------- 粒子海浪 ---------- */
const TIDE=(function(){
  const cv=$('#tide'); if(!cv) return {stop(){}}; const cx=cv.getContext('2d'); let W,H,DPR,run=true,t0=performance.now(),mx=0.5;
  function size(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);}
  size();addEventListener('resize',size);addEventListener('mousemove',e=>{mx=e.clientX/W;});
  const COLS=W<700?90:170, ROWS=W<700?50:70;
  function frame(now){ if(!run) return; const t=(now-t0)/1000; cx.clearRect(0,0,W,H);
    const horizon=H*0.5, fov=H*0.9;
    for(let r=ROWS-1;r>=0;r--){ const z=1.2+r*0.16; 
      for(let c=0;c<COLS;c++){ const x=(c/(COLS-1)-.5)*16;
        const y= Math.sin(x*.55+t*1.1+z*.35)*.5 + Math.sin(z*.9-t*1.4+x*.2)*.42 + Math.sin((x+z)*.3+t*.6+mx*3)*.25;
        const sx=W/2+x/z*fov*.55, sy=horizon+ (1.6-y)/z*fov*.42;
        if(sx<-5||sx>W+5||sy>H+5) continue;
        const near=1-r/ROWS, hi=(y+1)/2;
        const a=Math.min(1,.08+near*.75)*(.45+hi*.75);
        const sz=Math.max(.6,2.4/z*1.4);
        cx.fillStyle= hi>.78? `rgba(226,186,120,${a})` : `rgba(236,226,208,${a*.85})`;
        cx.fillRect(sx,sy,sz,sz);} }
    requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
  return {stop(){run=false;}};
})();

/* ---------- 粒子字 ---------- */
const PT=(function(){
  const cv=$('#ptext'); if(!cv) return {burst(){}};
  const cx=cv.getContext('2d'); let W,H,DPR,P=[],mouse={x:-9999,y:-9999},run=true,bursting=false;
  function build(){
    DPR=Math.min(2,window.devicePixelRatio||1); const r=cv.getBoundingClientRect(); W=r.width;H=r.height;
    cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);
    const o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d');
    const serif=getComputedStyle(document.documentElement).getPropertyValue('--serif')||'serif';
    g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
    g.font=`900 ${H*0.6}px ${serif}`;g.fillText('吴起',W/2,H*0.4);
    g.font=`400 ${H*0.12}px ${serif}`;const sub='开 拍 了 ！';g.fillText(sub,W/2,H*0.86);
    const d=g.getImageData(0,0,W,H).data;const step=W<600?2:3;const old=P;P=[];
    for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){if(d[(y*W+x)*4+3]>128){const p=old.length?old[P.length%old.length]:null;
      P.push({hx:x,hy:y,x:p?p.x:Math.random()*W,y:p?p.y:(Math.random()<.5?-40:H+40)+Math.random()*80-40,vx:0,vy:0,s:Math.random()*.7+(step*.55),c:Math.random()<.08?'#d9b77a':'rgba(244,234,216,'+(.7+Math.random()*.3)+')'});}}
  }
  function frame(){ if(!run) return; cx.clearRect(0,0,W,H);
    for(const p of P){
      if(!bursting){const dx=p.x-mouse.x,dy=p.y-mouse.y,d2=dx*dx+dy*dy,R=95;
        if(d2<R*R){const d=Math.sqrt(d2)||1,f=(R-d)/R*6;p.vx+=dx/d*f;p.vy+=dy/d*f;}
        p.vx+=(p.hx-p.x)*.045;p.vy+=(p.hy-p.y)*.045;p.vx*=.84;p.vy*=.84;}
      else{p.vx*=1.02;p.vy*=1.02;}
      p.x+=p.vx;p.y+=p.vy;cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.s,p.s);}
    requestAnimationFrame(frame);}
  const mv=e=>{const r=cv.getBoundingClientRect();const t=e.touches?e.touches[0]:e;mouse.x=t.clientX-r.left;mouse.y=t.clientY-r.top;};
  addEventListener('mousemove',mv);addEventListener('touchmove',mv,{passive:true});
  addEventListener('mouseleave',()=>{mouse.x=mouse.y=-9999;});
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(build,200);});
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>{build();frame();});
  return {burst(){bursting=true;for(const p of P){const a=Math.random()*Math.PI*2,v=6+Math.random()*16;p.vx=Math.cos(a)*v+(p.x-W/2)*.04;p.vy=Math.sin(a)*v+(p.y-H/2)*.04;}setTimeout(()=>{run=false;},1600);}};
})();

gsap.from('.g-wait>*:not(#ptext)',{opacity:0,y:16,duration:1.1,stagger:.18,delay:.3,ease:'power3.out'});
gsap.from('.vf',{opacity:0,scale:1.04,duration:1.2,ease:'power2.out'});
let tcf=0;const tcEl=$('#tc');const tcT=setInterval(()=>{tcf++;const f=tcf%25,s=Math.floor(tcf/25),p=n=>String(n).padStart(2,'0');tcEl.textContent=`00:${p(Math.floor(s/60))}:${p(s%60)}:${p(f)}`;},40);
const reel=$('#gate .g-reel');

let entered=false;
if(location.search.includes('clicktest'))setTimeout(()=>$('#gate').click(),300);
function finish(){ if(finish.done) return; finish.done=1;
  document.body.classList.remove('locked');heroIn();
  gsap.timeline().to('.bar',{height:'50vh',duration:.45,ease:'power3.in'})
   .set(['.vf','.g-reel','.g-title2','.g-bg','.leader'],{opacity:0})
   .set('#gate',{backgroundColor:'transparent'})
   .to('.bar',{height:0,duration:1.2,ease:'expo.inOut'})
   .set('#gate',{display:'none'}).to('#mute',{opacity:1,duration:.5});
  try{reel.pause();}catch(e){} clearInterval(tcT); TIDE.stop();
}
$('#gate').addEventListener('click',()=>{
  if(entered){ if(entered===2) finish(); return; } entered=true;
  const a=ac(); bus(); a.resume(); const t=a.currentTime+.68;
  projector(t,3.35); [0,1,2].forEach(k=>beep1k(t+k));
  shutter(t+3.3); boom(t+3.33); drone(t+3.3,11.1); crackle(t+11.6,3.0); loadPiano();
  const sw={a:0};
  const tl=gsap.timeline();
  PT.burst();
  tl.to('.g-wait',{opacity:0,duration:.5,ease:'power2.in'},0.25)
    .set('.leader',{display:'flex'},0.68)
    .to('.leader',{opacity:.92,duration:.06,yoyo:true,repeat:39,ease:'none'},0.7);
  [3,2,1].forEach((n,k)=>{
    tl.call(()=>{$('#count').textContent=n;sw.a=0;},null,0.68+k)
      .to(sw,{a:360,duration:1,ease:'none',onUpdate:()=>$('.leader .sweep').style.setProperty('--a',sw.a+'deg')},0.68+k)
      .fromTo('#count',{scale:1.18},{scale:1,duration:.35,ease:'power3.out'},0.68+k);
  });
  tl.set('.leader',{display:'none'},3.92)
    .set('.vf',{opacity:1},3.92)
    .call(()=>{try{reel.currentTime=0;reel.play();}catch(e){}},null,3.92)
    .to('.flash',{opacity:.55,duration:.04},3.92).to('.flash',{opacity:0,duration:.5,ease:'power2.out'})
    .set('.g-bg',{opacity:0},3.92)
    .fromTo('.g-reel',{opacity:1,scale:1.12},{scale:1,duration:2.2,ease:'expo.out',immediateRender:false},3.92)
    .fromTo('.bar',{height:'50vh'},{height:'9vh',duration:.9,ease:'expo.out',immediateRender:false},3.92)
    .call(()=>{entered=2;},null,4.8)
    .fromTo('.g-title2',{opacity:0,y:30,filter:'blur(8px)'},{opacity:1,y:0,filter:'blur(0px)',duration:1.4,ease:'power3.out'},13.8)
    .call(finish,null,17.2);
});

if(location.search.includes('shot')){document.body.classList.remove('locked');$('#gate').style.display='none';document.head.insertAdjacentHTML('beforeend','<style>.reveal,.card{opacity:1!important;transform:none!important}#timeline{height:auto}#hero{height:900px!important}#end{min-height:900px!important}.tl-track{flex-wrap:wrap;width:auto;padding:60px 8vw;gap:30px}</style>');}
/* ---------- 首屏胶片 ---------- */
const order=[...W].sort((a,b)=>b.like-a.like);
['.s1','.s2','.s3'].forEach((s,k)=>{
  const col=$(s); const list=order.filter((_,i)=>i%3===k);
  const html=list.map(w=>`<div class="fr">${imgTag(w.id)}<span>${w.title}</span></div>`).join('');
  col.innerHTML=html+html;
});
function heroIn(){
  gsap.from('.hero-name',{yPercent:30,opacity:0,duration:1.4,ease:'expo.out'});
  gsap.from('.eyebrow,.hero-line,.hero-meta',{opacity:0,y:20,stagger:.15,duration:1,delay:.3,ease:'power3.out'});
  gsap.from('.strip-wrap',{xPercent:20,opacity:0,duration:1.8,ease:'expo.out'});
  [['.s1',-50,80],['.s2',-50,110],['.s3',-50,70]].forEach(([s,y,d],i)=>{
    gsap.fromTo(s,{yPercent:i%2?-50:0},{yPercent:i%2?0:-50,duration:d,ease:'none',repeat:-1});
  });
  setTimeout(()=>ScrollTrigger.refresh(),100);
}

/* ---------- 镜头里的人 ---------- */
(function(){const ids=W.map(w=>w.id);const half=k=>ids.map(id=>`<img src="img/still_${id}_${k}.jpg" alt="" loading="lazy" onerror="this.remove()">`).join('');
const r1=$('#faces .r1'),r2=$('#faces .r2');r1.innerHTML=half(1)+half(1);r2.innerHTML=half(2)+half(2);
gsap.to(r1,{xPercent:-50,duration:140,ease:'none',repeat:-1});gsap.fromTo(r2,{xPercent:-50},{xPercent:0,duration:160,ease:'none',repeat:-1});})();
/* ---------- 滚动 ---------- */
gsap.registerPlugin(ScrollTrigger);
$$('.reveal').forEach(el=>{
  gsap.to(el,{opacity:1,y:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%'}});
});
// 数字滚动
$$('[data-n]').forEach(el=>{
  const n=+el.dataset.n, d=+(el.dataset.d||0), o={v:0};
  ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:()=>gsap.to(o,{v:n,duration:1.8,ease:'power2.out',onUpdate:()=>el.textContent=o.v.toFixed(d)})});
});
// 时间线横向
const track=$('.tl-track');
const tlAnim=location.search.includes('shot')?null:gsap.to(track,{x:()=>-(track.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:'#timeline',start:'top top',end:()=>'+='+(track.scrollWidth-innerWidth),pin:true,scrub:.8,invalidateOnRefresh:true,onEnter:whoosh}});
if(tlAnim)$$('.tl-item').forEach(el=>gsap.from(el,{opacity:.15,y:30,duration:.6,scrollTrigger:{trigger:el,containerAnimation:tlAnim,start:'left 85%'}}));
// 动画类
['.redo','.issue'].forEach(s=>$$(s).forEach(el=>ScrollTrigger.create({trigger:el,start:'top 75%',once:true,onEnter:()=>el.classList.add('in')})));
// 小节标题
$$('.sec-head').forEach(el=>gsap.from(el,{opacity:0,x:-30,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 85%',onEnter:whoosh}}));
// 导航
const secs=['who','numbers','map','hit','audience','good','better','peers','plan'];
secs.forEach(id=>ScrollTrigger.create({trigger:'#'+id,start:'top 50%',end:'bottom 50%',onToggle:s=>{if(s.isActive){$$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+id));}}}));
addEventListener('scroll',()=>{const h=document.documentElement;$('#progress').style.width=(h.scrollTop/(h.scrollHeight-innerHeight)*100)+'%';$('#nav').classList.toggle('show',h.scrollTop>innerHeight*.6);},{passive:true});

/* ---------- 卡片 ---------- */
function card(w,rk){return `<a class="card reveal" href="https://www.douyin.com/video/${w.id}" target="_blank" rel="noopener"><div class="cv"><span class="rk">${rk}</span>${imgTag(w.id)}<div class="lk">${fmt(w.like)}<small>赞</small></div></div><div class="tt">${w.title}</div><div class="pl">${w.date}${w.play?' · 播放'+fmt(w.play):''}</div></a>`;}
$('#top5').innerHTML=order.slice(0,5).map((w,i)=>card(w,i+1)).join('');
$('#bot5').innerHTML=[...order].reverse().slice(0,5).map((w,i)=>card(w,i+1)).join('');
$$('.card.reveal').forEach((el,i)=>gsap.to(el,{opacity:1,y:0,duration:1,delay:(i%5)*.08,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 90%'}}));

// 赞与粉丝
const hearts=$('#hearts'); hearts.innerHTML=Array.from({length:22},()=>'<i></i>').join('')+'<i class="fan"></i>';
ScrollTrigger.create({trigger:hearts,start:'top 80%',once:true,onEnter:()=>gsap.to('#hearts i',{opacity:1,scale:1,stagger:.05,duration:.35,ease:'back.out(3)'})});

/* ---------- 图表 ---------- */
const FONT='"Noto Sans SC","PingFang SC",sans-serif', INK='#1d1a17', MUTE='#8d8376', RUST='#a8452a', LINE='#d5cab9';
const base={textStyle:{fontFamily:FONT,color:INK},animationDuration:1600,animationEasing:'cubicOut',grid:{left:50,right:20,top:20,bottom:40},tooltip:{backgroundColor:'#1d1a17',borderWidth:0,textStyle:{color:'#f2ede4',fontFamily:FONT}}};
const charts={};
function lazy(id,optFn){const el=$('#'+id);if(location.search.includes('shot')){const c=echarts.init(el,null,{renderer:'svg'});c.setOption(Object.assign({},base,optFn(),{animation:false}));charts[id]=c;return;}ScrollTrigger.create({trigger:el,start:'top 85%',once:true,onEnter:()=>{const c=echarts.init(el,null,{renderer:'svg'});c.setOption(Object.assign({},base,optFn()));charts[id]=c;if(id==='chart-star')starNotes(c);}});}
const SCALE=[0,2,4,7,9];
function starNotes(c){let last=null;c.on('mouseover',p=>{if(!p.data||!p.data.w||p.dataIndex===last)return;last=p.dataIndex;const lv=Math.log10(p.data.w.like);const step=Math.round((lv-3.3)/(5.6-3.3)*14);const s=Math.max(0,Math.min(14,step));piano(55+Math.floor(s/5)*12+SCALE[s%5]);});c.on('mouseout',()=>{last=null;});}
addEventListener('resize',()=>Object.values(charts).forEach(c=>c.resize()));

lazy('chart-star',()=>{
  const top=new Set(order.slice(0,5).map(w=>w.id));
  return {grid:{left:60,right:110,top:50,bottom:50},
  tooltip:{...base.tooltip,formatter:p=>{const w=p.data.w;return `<b style="font-size:14px">${w.title}</b><br>${w.date}<br>点赞 ${w.like.toLocaleString()}${w.play?'<br>播放 '+fmt(w.play):''}`;}},
  xAxis:{type:'time',axisLine:{lineStyle:{color:'#3a4554'}},axisLabel:{color:'#8f9aa8',formatter:'{yyyy}.{MM}'},splitLine:{show:false}},
  yAxis:{type:'log',name:'点赞',nameTextStyle:{color:'#8f9aa8'},axisLine:{show:false},axisLabel:{color:'#8f9aa8',formatter:v=>fmt(v)},splitLine:{lineStyle:{color:'#26303d',type:'dashed'}},min:1000,max:600000},
  series:[{type:'scatter',data:W.map(w=>({value:[w.date,w.like],w,symbolSize:Math.max(10,Math.sqrt(w.like)/5.2),itemStyle:{color:top.has(w.id)?'#f0a35e':'rgba(232,226,214,.75)',shadowBlur:top.has(w.id)?28:10,shadowColor:top.has(w.id)?'rgba(240,163,94,.9)':'rgba(255,255,255,.5)'},label:{show:top.has(w.id),position:'top',formatter:()=>w.title.length>12?w.title.slice(0,12)+'…':w.title,color:'#f3e6d0',fontFamily:'"Noto Serif SC",serif',fontSize:12}})),
    markLine:{silent:true,symbol:'none',lineStyle:{color:'#e3b46a',type:'dashed'},label:{formatter:'中位数 2.5万',color:'#e3b46a'},data:[{yAxis:25018}]},
    animationDelay:i=>i*60}]};
});
lazy('chart-age',()=>({grid:{left:50,right:20,top:10,bottom:30},xAxis:{type:'category',data:D.age.map(a=>a[0]),axisLine:{lineStyle:{color:LINE}},axisLabel:{color:MUTE}},yAxis:{show:false},
  series:[{type:'bar',data:D.age.map(a=>({value:a[1],itemStyle:{color:a[0]==='31-40'?RUST:'#bfb19c'}})),barWidth:'55%',label:{show:true,position:'top',formatter:'{c}%',color:INK},animationDelay:i=>i*120}]}));
lazy('chart-prov',()=>{const p=[...D.prov].reverse();return {grid:{left:50,right:40,top:0,bottom:10},xAxis:{show:false},yAxis:{type:'category',data:p.map(a=>a[0]),axisLine:{show:false},axisTick:{show:false},axisLabel:{color:INK}},
  series:[{type:'bar',data:p.map(a=>({value:a[1],itemStyle:{color:a[0]==='贵州'?RUST:'#bfb19c'}})),barWidth:'58%',label:{show:true,position:'right',formatter:'{c}%',color:MUTE,fontSize:11},animationDelay:i=>(9-i)*80}]};});
lazy('chart-int',()=>{const p=[...D.maleInt].reverse();return {grid:{left:70,right:40,top:0,bottom:10},xAxis:{show:false},yAxis:{type:'category',data:p.map(a=>a[0]),axisLine:{show:false},axisTick:{show:false},axisLabel:{color:INK}},
  series:[{type:'bar',data:p.map((a,i)=>({value:a[1],itemStyle:{color:i===p.length-1?RUST:'#bfb19c'}})),barWidth:'58%',label:{show:true,position:'right',formatter:'{c}%',color:MUTE,fontSize:11}}]};});
lazy('chart-month',()=>({grid:{left:30,right:10,top:20,bottom:50},tooltip:{...base.tooltip,formatter:p=>`${p[0].name}：${p[0].value} 条`},
  xAxis:{type:'category',data:D.months.map(m=>m[0].slice(2).replace('-','.')),axisLine:{lineStyle:{color:LINE}},axisLabel:{color:MUTE,fontSize:10,rotate:50}},yAxis:{minInterval:1,axisLine:{show:false},splitLine:{lineStyle:{color:LINE,type:'dashed'}},axisLabel:{color:MUTE}},
  series:[{type:'bar',data:D.months.map(m=>({value:m[1],itemStyle:{color:m[1]?INK:RUST}})),barWidth:'60%',animationDelay:i=>i*50},
    {type:'scatter',data:D.months.map((m,i)=>m[1]?null:[i,0]),symbol:'rect',symbolSize:[10,3],itemStyle:{color:RUST},tooltip:{show:false}}]}));
lazy('chart-rate',()=>({grid:{left:40,right:30,top:30,bottom:40},xAxis:{type:'category',data:['2025全年','2026全年','最近两条'],axisLine:{lineStyle:{color:LINE}},axisLabel:{color:INK}},yAxis:{axisLabel:{color:MUTE,formatter:'{value}%'},splitLine:{lineStyle:{color:LINE,type:'dashed'}}},
  series:[{type:'line',data:[6.65,4.96,1.44],symbolSize:12,lineStyle:{color:RUST,width:3},itemStyle:{color:RUST},label:{show:true,position:'top',formatter:'{c}%',color:INK,fontSize:14,fontFamily:'"Noto Serif SC",serif'},areaStyle:{color:'rgba(168,69,42,.08)'}}]}));

})();
