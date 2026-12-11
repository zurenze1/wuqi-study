(function(){
const D=window.D, W=D.works;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const fmt=n=>n>=10000?(n/10000).toFixed(n>=100000?1:1).replace(/\.0$/,'')+'万':String(n);
const cover=id=>`img/${id}.jpg`;
const imgTag=(id,cls='')=>`<img src="${cover(id)}" alt="" loading="lazy" onerror="this.parentNode.classList.add('noimg');this.remove()">`;

/* ---------- 声音（全部用代码合成，不加载外部音频） ---------- */
let AC=null, master=null, muted=false;
function ac(){ if(!AC){AC=window.__AC||new (window.AudioContext||window.webkitAudioContext)(); master=AC.createGain(); master.gain.value=.9; master.connect(AC.destination);} return AC; }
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
const PRAW={};PN.forEach(n=>{PRAW[n]=fetch('audio/piano_'+n+'.mp3').then(r=>r.arrayBuffer()).catch(()=>null);});
function loadPiano(){if(PIANO.loading||!AC)return;PIANO.loading=1;PN.forEach(n=>PRAW[n].then(b=>b&&AC.decodeAudioData(b.slice(0))).then(buf=>{if(buf)PIANO[n]=buf;}).catch(()=>{}));}
function piano(midi){if(muted)return;try{ac();bus();if(AC.state!=='running')AC.resume();loadPiano();}catch(e){return;}const a=AC;const base=[48,60,72,84];let k=0;base.forEach((m,i)=>{if(Math.abs(midi-m)<Math.abs(midi-base[k]))k=i;});const buf=PIANO[PN[k]];const t=a.currentTime+.01;
  if(!buf){const f=440*Math.pow(2,(midi-69)/12);[[1,'triangle',.32],[2,'sine',.12],[3,'sine',.05]].forEach(([m,ty,v])=>{const o=a.createOscillator();o.type=ty;o.frequency.value=f*m;const g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(0.0001,t+1.6);o.connect(g).connect(master);o.start(t);o.stop(t+1.7);});return;}
  const s=a.createBufferSource();s.buffer=buf;s.playbackRate.value=Math.pow(2,(midi-base[k])/12);const g=a.createGain();g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(0.0001,t+2.6);s.connect(g).connect(master);s.start(t);s.stop(t+2.7);}
function whoosh(idx){ if(!AC||muted) return; try{loadPiano();}catch(e){} const P=[60,62,64,67,69,72,74,76,79,81,84]; const midi=P[(typeof idx==='number'?idx:0)%P.length]; const base=[48,60,72,84]; let k=0; base.forEach((m,i)=>{if(Math.abs(midi-m)<Math.abs(midi-base[k]))k=i;}); const buf=PIANO[PN[k]]; if(!buf) return; const a=AC,t=a.currentTime+.01; const s=a.createBufferSource(); s.buffer=buf; s.playbackRate.value=Math.pow(2,(midi-base[k])/12); const g=a.createGain(); g.gain.setValueAtTime(.3,t); g.gain.exponentialRampToValueAtTime(0.0001,t+2.4); s.connect(g).connect(master); s.start(t); s.stop(t+2.5); }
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



gsap.from('.v-say,.v-hint',{opacity:0,y:10,duration:1.2,delay:.4,stagger:.3});
function slideDoor(t){const a=ac();
  // 门把手咔哒
  const n=a.createBufferSource();n.buffer=noiseBuf(.05);const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=2500;const g=a.createGain();env(g,t,.9,.001,.035);n.connect(hp).connect(g).connect(master);n.start(t);
  // 滑轨滚动
  const r=a.createBufferSource();r.buffer=noiseBuf(1.9);const bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;bp.frequency.setValueAtTime(320,t+.12);bp.frequency.linearRampToValueAtTime(620,t+1.5);const am=a.createGain();am.gain.value=.75;const lfo=a.createOscillator();lfo.frequency.value=38;const lg=a.createGain();lg.gain.value=.25;lfo.connect(lg).connect(am.gain);const g2=a.createGain();g2.gain.setValueAtTime(0.0001,t+.12);g2.gain.exponentialRampToValueAtTime(.9,t+.25);g2.gain.setValueAtTime(.9,t+.95);g2.gain.exponentialRampToValueAtTime(0.0001,t+1.7);r.connect(bp).connect(am).connect(g2).connect(master);r.start(t+.12);lfo.start(t+.12);lfo.stop(t+1.9);
  // 到头咚一声
  const o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(110,t+1.66);o.frequency.exponentialRampToValueAtTime(48,t+1.95);const g3=a.createGain();env(g3,t+1.66,.7,.003,.35);o.connect(g3).connect(master);o.start(t+1.66);o.stop(t+2.1);
  const k=a.createBufferSource();k.buffer=noiseBuf(.2);const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;const g4=a.createGain();env(g4,t+1.66,.55,.002,.12);k.connect(lp).connect(g4).connect(master);k.start(t+1.66);
  // 门外的风
  const w=a.createBufferSource();w.buffer=noiseBuf(4.5);const wl=a.createBiquadFilter();wl.type='lowpass';wl.frequency.setValueAtTime(500,t+.3);wl.frequency.linearRampToValueAtTime(900,t+2.5);const g5=a.createGain();g5.gain.setValueAtTime(0.0001,t+.3);g5.gain.exponentialRampToValueAtTime(.26,t+1.6);g5.gain.exponentialRampToValueAtTime(0.0001,t+4.4);w.connect(wl).connect(g5).connect(master);w.start(t+.3);}
let entered=false;
if(location.search.includes('clicktest'))setTimeout(()=>$('#gate').click(),300);
function finish(){ if(finish.done) return; finish.done=1;
  document.body.classList.remove('locked');heroIn();
  gsap.to('#gate',{opacity:0,duration:1.4,ease:'power2.inOut',onComplete:()=>{$('#gate').style.display='none';}});
  gsap.to('#mute',{opacity:1,duration:.5,delay:.6});
}
$('#gate').addEventListener('click',()=>{
  if(entered) return; entered=true;
  const a=ac(); bus(); a.resume(); slideDoor(a.currentTime+.05); loadPiano();
  const out=$('#gOut'); try{out.play();}catch(e){}
  const tl=gsap.timeline();
  gsap.set('.g-out video',{scale:1.3,filter:'brightness(1.7) blur(12px)'});
  tl.to(['.v-hint','.v-say','.g-vf'],{opacity:0,duration:.6,ease:'power1.out'},0)
    .to('.g-door video',{scale:1.05,duration:.7,ease:'power2.inOut'},0)
    .to('.g-door',{xPercent:101,duration:1.9,ease:'expo.inOut'},.28)
    .to('.g-door video',{xPercent:-14,duration:1.9,ease:'expo.inOut'},.28)
    .fromTo('.g-door video',{filter:'blur(0px)'},{filter:'blur(4px)',duration:.7,ease:'power2.in',yoyo:true,repeat:1},.5)
    .to('.g-light',{opacity:1,duration:.8,ease:'power2.out'},.6)
    .to('.g-light',{opacity:0,duration:1.8,ease:'power2.inOut'},1.4)
    .to('.g-out video',{scale:1.04,filter:'brightness(1) blur(0px)',duration:3.4,ease:'power3.out'},.5)
    .to('.v-name',{opacity:1,duration:1.5,ease:'power2.out'},1.8)
    .fromTo('.v-name h1',{letterSpacing:'.3em'},{letterSpacing:'.18em',duration:2.2,ease:'expo.out'},1.8)
    .call(()=>{gsap.to('.g-out video',{scale:1.12,duration:1.8,ease:'power1.in'});gsap.to('.v-name',{y:-24,duration:1.6,ease:'power1.in'});},null,4.2)
    .call(finish,null,4.4);
});
if(location.search.includes('clicktest'))setTimeout(()=>$('#gate').click(),300);
window.__appReady=1; {const go=$('#gOut');go.src=go.dataset.src;go.preload='auto';go.load();setTimeout(()=>{const hv=$('#hero .h-reel video');if(hv&&hv.dataset.src){hv.src=hv.dataset.src;hv.play().catch(()=>{});}},1500);} if(window.__gc){const h=$('.v-hint');if(h)h.lastChild.textContent='点击开门 · 建议打开声音';$('#gate').dispatchEvent(new Event('click'));}
{const fv=$('.q-bg');if(fv&&fv.dataset.src){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting||es[0].boundingClientRect.top<innerHeight*2.5){fv.src=fv.dataset.src;fv.play().catch(()=>{});io.disconnect();}},{rootMargin:'1500px 0px'});io.observe(fv);}}

if(location.search.includes('shot')){document.body.classList.remove('locked');$('#gate').style.display='none';document.head.insertAdjacentHTML('beforeend','<style>.reveal,.card{opacity:1!important;transform:none!important}#timeline{height:auto}#hero{height:900px!important}#end{min-height:900px!important}.tl-track{flex-wrap:wrap;width:auto;padding:60px 8vw;gap:30px}</style>');}
/* ---------- 首屏胶片 ---------- */
const order=[...W].sort((a,b)=>b.like-a.like);

function heroIn(){
  gsap.fromTo('#hero .h-bg img',{scale:1.15},{scale:1.02,duration:3,ease:'expo.out'});gsap.from('#hero .h-reel',{opacity:0,y:40,duration:1.3,delay:.6,ease:'expo.out'});gsap.to('#hero .h-bg img',{scale:1.08,duration:16,yoyo:true,repeat:-1,ease:'sine.inOut',delay:3});
  gsap.fromTo('#hero .h-beam',{opacity:0,xPercent:-20},{opacity:1,xPercent:0,duration:2.6,ease:'power2.out',delay:.3});
  gsap.from('.h-title .hl>span',{yPercent:110,duration:1.2,stagger:.14,ease:'expo.out',delay:.35});
  gsap.from('.h-kicker,.h-sub,.h-tags span,.h-year',{opacity:0,y:16,duration:.9,stagger:.06,delay:.7,ease:'power3.out'});
  gsap.from('.h-top>*',{opacity:0,y:-14,duration:.8,stagger:.08,delay:.5,ease:'power3.out'});
  gsap.from('.h-card',{opacity:0,y:40,duration:1.1,delay:1.3,ease:'expo.out'});
  gsap.to('#hero .h-beam',{x:40,duration:7,yoyo:true,repeat:-1,ease:'sine.inOut'});
  setTimeout(()=>ScrollTrigger.refresh(),100);
}
const tickClock=()=>{const d=new Date(Date.now()+(new Date().getTimezoneOffset()+480)*60000);const e=$('#hclock');if(e)e.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};tickClock();setInterval(tickClock,20000);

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
const tlAnim=null&&gsap.to(track,{x:()=>-(track.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:'#timeline',start:'top top',end:()=>'+='+(track.scrollWidth-innerWidth),pin:true,scrub:.8,invalidateOnRefresh:true,onEnter:whoosh}});
if(tlAnim)$$('.tl-item').forEach(el=>gsap.from(el,{opacity:.15,y:30,duration:.6,scrollTrigger:{trigger:el,containerAnimation:tlAnim,start:'left 85%'}}));
// 动画类
['.redo','.issue'].forEach(s=>$$(s).forEach(el=>ScrollTrigger.create({trigger:el,start:'top 75%',once:true,onEnter:()=>el.classList.add('in')})));
// 小节标题
$$('.sec-head').forEach((el,idx)=>gsap.from(el,{opacity:0,x:-30,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 85%',onEnter:()=>whoosh(idx)}}));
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
const whenE=f=>{if(window.echarts)return f();const t=setInterval(()=>{if(window.echarts){clearInterval(t);f();}},120);};
function lazy(id,optFn){const el=$('#'+id);if(location.search.includes('shot')){return whenE(()=>{const c=echarts.init(el,null,{renderer:'svg'});c.setOption(Object.assign({},base,optFn(),{animation:false}));charts[id]=c;});}ScrollTrigger.create({trigger:el,start:'top 85%',once:true,onEnter:()=>whenE(()=>{const c=echarts.init(el,null,{renderer:'svg'});c.setOption(Object.assign({},base,optFn()));charts[id]=c;if(id==='chart-star')starNotes(c);})});}
const SCALE=[0,2,4,7,9];
function starNotes(c){let last=null,tapped=null;const touch=matchMedia('(hover: none)').matches;const note=p=>{const lv=Math.log10(p.data.w.like);const step=Math.round((lv-3.3)/(5.6-3.3)*14);const s=Math.max(0,Math.min(14,step));piano(55+Math.floor(s/5)*12+SCALE[s%5]);};
  c.on('mouseover',p=>{if(touch||!p.data||!p.data.w||p.dataIndex===last)return;last=p.dataIndex;note(p);});c.on('mouseout',()=>{last=null;});
  c.on('click',p=>{if(!p.data||!p.data.w)return;if(touch&&tapped!==p.dataIndex){tapped=p.dataIndex;note(p);return;}window.open('https://www.douyin.com/video/'+p.data.w.id,'_blank','noopener');});}
addEventListener('resize',()=>Object.values(charts).forEach(c=>c.resize()));

lazy('chart-star',()=>{
  const top=new Set(order.slice(0,5).map(w=>w.id));
  const sm=innerWidth<700;
  return {grid:sm?{left:44,right:16,top:40,bottom:40}:{left:60,right:110,top:50,bottom:50},
  tooltip:{...base.tooltip,formatter:p=>{const w=p.data.w;return `<b style="font-size:14px">${w.title}</b><br>${w.date}<br>点赞 ${w.like.toLocaleString()}${w.play?'<br>播放 '+fmt(w.play):''}<br><span style="color:#e3b46a">${matchMedia('(hover: none)').matches?'再点一次看原片 ↗':'点击看原片 ↗'}</span>`;}},
  xAxis:{type:'time',axisLine:{lineStyle:{color:'rgba(239,230,214,.22)'}},axisLabel:{color:'#a89c88',formatter:sm?'{yy}.{MM}':'{yyyy}.{MM}',hideOverlap:true,fontSize:sm?10:12},splitNumber:sm?4:8,splitLine:{show:false}},
  yAxis:{type:'log',name:'点赞',nameTextStyle:{color:'#a89c88'},axisLine:{show:false},axisLabel:{color:'#a89c88',formatter:v=>fmt(v)},splitLine:{lineStyle:{color:'rgba(239,230,214,.11)',type:'dashed'}},min:1000,max:600000},
  series:[{type:'scatter',data:W.map(w=>({value:[w.date,w.like],w,symbolSize:sm?Math.max(7,Math.sqrt(w.like)/11):Math.max(10,Math.sqrt(w.like)/5.2),itemStyle:{color:top.has(w.id)?'#f0a35e':'rgba(232,226,214,.75)',shadowBlur:top.has(w.id)?28:10,shadowColor:top.has(w.id)?'rgba(240,163,94,.9)':'rgba(255,255,255,.5)'},label:{show:!sm&&top.has(w.id),position:'top',formatter:()=>w.title.length>12?w.title.slice(0,12)+'…':w.title,color:'#f3e6d0',fontFamily:'"Noto Serif SC",serif',fontSize:12}})),
    markLine:{silent:true,symbol:'none',lineStyle:{color:'#e3b46a',type:'dashed'},label:{formatter:sm?'中位数\n2.5万':'中位数 2.5万',color:'#e3b46a',position:sm?'insideEndTop':'end',fontSize:sm?10:12},data:[{yAxis:25018}]},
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

/* 重新入场：把门关回去，从头再演一遍 */
document.getElementById('replay')&&document.getElementById('replay').addEventListener('click',()=>{
  const g=$('#gate'); gsap.killTweensOf(['#gate','.g-door','.g-door video','.g-out video','.v-name','.v-name h1','.v-hint','.v-say']);
  window.scrollTo({top:0,behavior:'auto'}); document.body.classList.add('locked');
  gsap.set('.g-door',{xPercent:0}); gsap.set('.g-door video',{xPercent:0}); gsap.set('.g-out video',{scale:1.3,filter:'brightness(1.7) blur(12px)'});gsap.set('.g-light',{opacity:0});gsap.set('.v-name',{y:0});gsap.set('.g-door video',{scale:1,filter:'blur(0px)'});
  gsap.set('.v-name',{opacity:0}); gsap.set(['.v-hint','.v-say','.g-vf'],{opacity:1});
  g.style.display='block'; gsap.fromTo(g,{opacity:0},{opacity:1,duration:.9,ease:'power2.inOut'});
  try{$('#gIn').play();const o=$('#gOut');o.currentTime=0;o.play();}catch(e){}
  entered=false; finish.done=0;
});
})();

document.addEventListener('pointerdown',()=>{try{ac();AC.resume();loadPiano();}catch(e){}},{once:true});

/* 云海底随滚动慢慢推 */
try{gsap.to('#world img',{yPercent:-5,scale:1.06,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:1.5}});}catch(e){}

/* ===== 作品滚轮：自动一条条播，点标题切换，点画面开原片 ===== */
(function(){
 const R=document.getElementById('reel'); if(!R||!window.D) return;
 const W=[...D.works].sort((a,b)=>b.like-a.like);
 const fmt=n=>n==null?'—':n>=10000?(n/10000).toFixed(n>=1e6?0:1).replace(/\.0$/,'')+'万':String(n);
 const clean=t=>t.replace(/【.*?】/g,'').split(/[？?]\s/)[0].trim();
 const list=document.getElementById('rlList'), info=document.getElementById('rlInfo');
 list.innerHTML=W.map((w,i)=>`<p data-i="${i}"><i>${String(i+1).padStart(2,'0')}</i><span>${clean(w.title)}</span></p>`).join('');
 const P=[...list.children];
 const ruler=document.getElementById('rlRuler'); ruler.innerHTML='<span></span>'.repeat(41); const ticks=[...ruler.children];
 const vids=[...R.querySelectorAll('.rl-vids video')]; let cur=-1, vi=0, timer=null, inView=false;
 const sec=s=>{const [m,x]=s.split(':').map(Number);return m*60+x;}, mmss=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.round(t%60)).padStart(2,'0');
 function go(i,instant){
  i=(i+W.length)%W.length; if(i===cur) return; cur=i; const w=W[i];
  const rowH=P[0].offsetHeight, wrapH=list.parentNode.offsetHeight;
  gsap.to(list,{y:wrapH/2-rowH*(i+.5),duration:instant?0:.9,ease:'expo.out'});
  P.forEach((p,k)=>{const d=Math.abs(k-i);p.className=d===0?'on':d===1?'n1':d===2?'n2':'';});
  const nv=vids[vi=1-vi], ov=vids[1-vi];
  nv.src='clips/wheel/'+w.id+'.mp4'; nv.poster='clips/wheel/'+w.id+'.jpg'; nv.currentTime=0;
  if(inView) nv.play().catch(()=>{});
  gsap.fromTo(nv,{opacity:0,scale:1.06},{opacity:1,scale:1,duration:instant?0:.8,ease:'power2.out'});
  gsap.to(ov,{opacity:0,duration:instant?0:.8,onComplete:()=>{ov.pause();}});
  const D2=sec(w.dur); document.getElementById('rlDur').textContent=w.dur;
  document.getElementById('rlT1').textContent=mmss(D2/3); document.getElementById('rlT2').textContent=mmss(D2*2/3);
  info.innerHTML=`<div class="no">NO.${String(i+1).padStart(2,'0')} · ${w.col||'独立单集'}</div><h2>${clean(w.title)}</h2>
  <dl><dt>点赞</dt><dd class="big">${fmt(w.like)}</dd><dt>播放</dt><dd>${fmt(w.play)}</dd><dt>转发</dt><dd>${fmt(w.share)}</dd><dt>时长</dt><dd>${w.dur}</dd><dt>发布</dt><dd>${w.date.replace(/-/g,'.')}</dd></dl>
  <a class="go" href="https://www.douyin.com/video/${w.id}" target="_blank" rel="noopener">看原片 ↗</a>`;
  if(!instant) gsap.from(info.children,{y:14,opacity:0,duration:.6,stagger:.06,ease:'power2.out'});
  try{ if(!instant && typeof AC!=='undefined' && AC && AC.state==='running') tick(AC.currentTime); }catch(e){}
 }
 vids.forEach(v=>{
  v.addEventListener('timeupdate',()=>{ if(v!==vids[vi]) return; const r=v.duration?v.currentTime/v.duration:0;
   document.getElementById('rlBar').style.width=(r*100)+'%'; const n=Math.round(r*40); ticks.forEach((t,k)=>t.classList.toggle('lit',k<=n));
   document.getElementById('rlRec').textContent='PLAY 00:0'+Math.floor(v.currentTime); });
  v.addEventListener('ended',()=>{ if(v===vids[vi] && inView) go(cur+1); });
 });
 P.forEach(p=>p.addEventListener('click',()=>go(+p.dataset.i)));
 document.getElementById('rlPrev').onclick=()=>go(cur-1); document.getElementById('rlNext').onclick=()=>go(cur+1);
 document.getElementById('rlFrame').addEventListener('click',()=>window.open('https://www.douyin.com/video/'+W[cur].id,'_blank','noopener'));
 new IntersectionObserver(es=>es.forEach(e=>{inView=e.isIntersecting; const v=vids[vi]; if(inView) v.play().catch(()=>{}); else v.pause();}),{threshold:.35}).observe(R);
 go(0,true);
 window.addEventListener('resize',()=>{const c=cur;cur=-1;go(c,true);});
})();

/* 门外云海提前缓冲好，开门时已经在动 */
try{const o=document.getElementById('gOut');o&&o.addEventListener('canplay',()=>{o.play().catch(()=>{});},{once:true});}catch(e){}



/* 取景框时间码 */
(function(){const e=document.getElementById('vfTc');if(!e)return;const t0=performance.now();const p=n=>String(n).padStart(2,'0');
 (function f(){const s=(performance.now()-t0)/1000;e.textContent=p(Math.floor(s/3600))+':'+p(Math.floor(s/60)%60)+':'+p(Math.floor(s)%60)+':'+p(Math.floor((s%1)*25));requestAnimationFrame(f);})();})();


/* ===== V16 动态对齐双幕长画卷渐变锚点与悬浮顶栏深浅态 ===== */
(function(){
  const flow=document.getElementById('flow'), hit=document.getElementById('hit'), end=document.getElementById('end'), nav=document.getElementById('nav');
  if(!flow||!hit||!end) return;
  function syncFlow(){
    const sm=window.innerWidth<=700;
    const dawnY=Math.max(600, Math.round(hit.offsetTop - (sm?185:265)));
    const duskY=Math.max(dawnY+1200, Math.round(end.offsetTop - (sm?185:265)));
    flow.style.setProperty('--dawn-y', dawnY+'px');
    flow.style.setProperty('--dusk-y', duskY+'px');
  }
  function syncNavTone(){
    if(!nav) return;
    const hitRect=hit.getBoundingClientRect(), endRect=end.getBoundingClientRect();
    const inPaper=(hitRect.top < 80) && (endRect.top > 120);
    nav.classList.toggle('on-dark', !inPaper);
  }
  syncFlow(); syncNavTone();
  window.addEventListener('load', ()=>{syncFlow();syncNavTone();});
  window.addEventListener('resize', ()=>{syncFlow();syncNavTone();});
  window.addEventListener('scroll', syncNavTone, {passive:true});
  if(window.ResizeObserver){ new ResizeObserver(()=>{syncFlow();syncNavTone();}).observe(flow); }
  setTimeout(()=>{syncFlow();syncNavTone();}, 400);
  setTimeout(()=>{syncFlow();syncNavTone();}, 1600);
})();
