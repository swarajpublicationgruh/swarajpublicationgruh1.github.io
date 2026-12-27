// आवाज (Web Audio) आणि फुले, फटाके (canvas)
let ac;
function tone(f,t,d,type='triangle',v=.22,to){const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.015);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02)}
function burst(t,d,f,v){const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**3;const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(ac.destination);s.start(ac.currentTime+t)}
function sound(ok){try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();
 if(ok){[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.35));[1047,1319,1568].forEach(f=>tone(f,.46,.9,'triangle',.12));tone(300,.1,.45,'sine',.06,1500);[.55,.95,1.3].forEach((t,i)=>burst(t,.5,240+i*120,.9));for(let i=0;i<34;i++)burst(.5+Math.random()*1.5,.05,1200+Math.random()*900,.35)}
 else{tone(392,0,.32,'triangle',.2,370);tone(349,.34,.32,'triangle',.2,330);tone(311,.68,.8,'triangle',.2,220)}}catch{}}
let raf;
function party(){const c=$('fx'),g=c.getContext('2d');if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const W=c.width=innerWidth,H=c.height=innerHeight,C=['#ff2f6d','#ffc400','#ff7a00','#1fa2ff','#22b14c','#a345e8','#fff'],r=(a,b)=>a+Math.random()*(b-a),P=[];
 for(let k=0;k<5;k++){const x=r(.12,.88)*W,y=r(.12,.5)*H,col=C[k%6];for(let i=0;i<34;i++){const a=i/34*6.283,v=r(2.5,6);P.push({k:0,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%3?col:'#fff',w:k*13,l:58,s:r(2.5,4.5)})}}
 for(let i=0;i<46;i++)P.push({k:1,x:r(0,W),y:r(-H*.5,-20),vx:r(-1,1),vy:r(2.6,5),c:C[i%6],w:0,l:190,s:r(8,15),a:r(0,6),va:r(-.08,.08)});
 for(let i=0;i<50;i++)P.push({k:2,x:i%2?0:W,y:H*.75,vx:(i%2?1:-1)*r(3,11),vy:r(-15,-6),c:C[i%7],w:0,l:130,s:r(6,11),a:r(0,6),va:r(-.3,.3)});
 cancelAnimationFrame(raf);let t0=performance.now(),f0=0;
 (function step(now){const f=Math.max(0,(now-t0)/16.7),d=Math.min(3,f-f0);f0=f;g.clearRect(0,0,W,H);let on=0;
  for(const p of P){const e=f-p.w;if(e>=p.l)continue;on=1;if(e<0)continue;p.x+=p.vx*d;p.y+=p.vy*d;if(p.k==0){p.vx*=.96**d;p.vy=p.vy*.96**d+.05*d}if(p.k==2)p.vy+=.3*d;p.a+=(p.va||0)*d;
   g.globalAlpha=Math.min(1,(p.l-e)/22);g.fillStyle=p.c;
   if(p.k==0){g.beginPath();g.arc(p.x,p.y,p.s,0,7);g.fill()}else{g.save();g.translate(p.x,p.y);g.rotate(p.a);if(p.k==1){for(let i=0;i<5;i++){g.rotate(1.2566);g.beginPath();g.ellipse(0,-p.s*.62,p.s*.42,p.s*.62,0,0,7);g.fill()}g.fillStyle=p.c=='#ffc400'?'#ff7a00':'#ffe45c';g.beginPath();g.arc(0,0,p.s*.36,0,7);g.fill()}else g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);g.restore()}}
  g.globalAlpha=1;if(on)raf=requestAnimationFrame(step);else g.clearRect(0,0,W,H)})(t0)}
function calm(){cancelAnimationFrame(raf);const c=$('fx');c.width=c.width}
