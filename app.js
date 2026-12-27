{
// स्वराज प्रकाशनगृह: विद्यार्थ्यांसाठी पेपर आणि मालकासाठी प्रश्न टाकण्याची सोय
const $=i=>document.getElementById(i),app=$('app');
const CLS=['पहिली','दुसरी'],L=['अ','ब','क','ड'];
// प्रत्येक पेपरमध्ये विषयवार प्रश्नसंख्या
const EX={kts:{n:'KTS / मिशन आरंभ',s:{mar:['मराठी',20],mat:['गणित',20],eng:['इंग्रजी',10]}},bds:{n:'BDS',s:{mat:['गणित',20],bud:['बुद्धिमत्ता',20],sci:['Science',10]}}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const blank=()=>({id:null,q:'',qi:null,o:['','','',''],oi:[null,null,null,null],a:null});
let S={view:'home',c:1,e:'kts',p:1,s:'mar',f:blank()};
let up=0,ask,slot;
let owner=false,ready=false,note='',msg='',busy=false,INDEX={},READY=[];const PAP={},IMG={},load={};
const pid=(c=S.c,e=S.e,p=S.p)=>`${c}_${e}_${p}`,subs=(e=S.e)=>Object.keys(EX[e].s);
const norm=a=>[...a].filter(x=>Array.isArray(x.o)).sort((x,y)=>x.t-y.t||(x.id<y.id?-1:1));
const qs=(c,e,p,s)=>(PAP[pid(c,e,p)]||[]).filter(x=>x.s==s);
const num=(c,e,p,s)=>{const v=INDEX[pid(c,e,p)]||{};return s?v[s]||0:Object.values(v).reduce((a,b)=>a+b,0)};
const plist=(c,e)=>Object.keys(INDEX).map(k=>k.split('_')).filter(([a,b,p])=>a==c&&b==e&&num(a,b,p)).map(x=>+x[2]).sort((a,b)=>a-b);
const full=(c,e,p)=>Object.keys(EX[e].s).flatMap(s=>qs(c,e,p,s));
const papers=()=>plist(S.c,S.e);
const tot=e=>Object.values(EX[e].s).reduce((n,x)=>n+x[1],0);
const sub=()=>EX[S.e].s[S.s],where=()=>`${EX[S.e].n}, इयत्ता ${CLS[S.c-1]}, पेपर ${S.p}`;
const im=(id,k,alt)=>/^[\w-]{8,64}$/.test(id||'')?`<img class="${k}" data-i="${id}" ${IMG[id]?`src="${IMG[id]}"`:''} alt="${alt}">`:'';
const okImg=d=>/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d);
const pull=id=>IMG[id]?Promise.resolve():load[id]??=Store.image(id).then(d=>{if(okImg(d))IMG[id]=d},()=>{}).finally(()=>delete load[id]);
const hydrate=()=>app.querySelectorAll('img[data-i]:not([src])').forEach(async e=>{const i=e.dataset.i;await pull(i);if(IMG[i])e.src=IMG[i]});
const cnt=n=>n?n+' पेपर':ready?'पेपर नाहीत':'उघडत आहे…';
const np=(c,e)=>(e?[e]:Object.keys(EX)).reduce((n,e)=>n+plist(c,e).length,0);
const top=(t,back)=>`<div class="row top"><button id="back" data-a="go" data-v="${back}">मागे</button></div><h1 tabindex="-1">${t}</h1>`;
const bar=()=>note?`<div class="pub row sp" role="status"><span>${note}</span><button id="re" data-a="retry">पुन्हा प्रयत्न करा</button></div>`:owner?`<div class="adm row sp"><span>तुम्ही मालक म्हणून लॉगिन आहात</span><button id="lo" data-a="logout">बाहेर पडा</button></div>`:'';
const list=()=>{const a=qs(S.c,S.e,S.p,S.s);return`<h3>टाकलेले प्रश्न (${a.length} / ${sub()[1]})</h3>${a.length?a.map((x,i)=>`<div class="it">${im(x.qi,'qi','प्रश्नाचे चित्र')}<p><b>${i+1}. ${esc(x.q)}</b></p><div class="mut row">उत्तर: ${L[x.a]}) ${esc(x.o[x.a])} ${im(x.oi[x.a],'oi','उत्तराचे चित्र')}</div><div class="row" style="margin-top:8px"><button data-a="ed" data-v="${esc(x.id)}">बदला</button><button data-a="del" data-v="${esc(x.id)}">काढा</button></div></div>`).join(''):'<p class="mut">अजून प्रश्न नाहीत. वर पहिला प्रश्न टाका.</p>'}`};
const pic=(k,id)=>id?`<div class="th">${im(id,'','निवडलेले चित्र')}<button type="button" id="x${k}" data-a="noimg" data-v="${k}">चित्र काढा</button></div>`:'';
const ib=k=>`<button type="button" id="i${k}" data-a="img" data-v="${k}" ${up?'disabled':''} aria-label="${k=='q'?'प्रश्नासाठी चित्र':'पर्याय '+L[k]+' साठी चित्र'}">चित्र</button>`;
// चित्रे: मुले, तोरण, किल्ला आणि विषयांची चिन्हे
const face=(x,y)=>`<g><circle cx="${x-13}" cy="${y}" r="4.6" fill="#2b1512"/><circle cx="${x+13}" cy="${y}" r="4.6" fill="#2b1512"/><circle cx="${x-11.5}" cy="${y-1.6}" r="1.5" fill="#fff"/><circle cx="${x+14.5}" cy="${y-1.6}" r="1.5" fill="#fff"/><path d="M${x-19} ${y-10}q6-5 12-1M${x+7} ${y-11}q6-4 12 1" stroke="#2b1512" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${x-11} ${y+10}q11 15 22 0z" fill="#8e1b2c"/><path d="M${x-8.5} ${y+11}h17l-2 3h-13z" fill="#fff"/><ellipse cx="${x-23}" cy="${y+9}" rx="6" ry="4" fill="#f0625a" opacity=".45"/><ellipse cx="${x+23}" cy="${y+9}" rx="6" ry="4" fill="#f0625a" opacity=".45"/></g>`;
const book=(x,y,c)=>`<g transform="translate(${x} ${y}) rotate(-7)"><path d="M-27-17L0-11L27-17V19L0 25L-27 19Z" fill="${c}"/><path d="M-23-19L0-13L23-19V14L0 20L-23 14Z" fill="#fff"/><path d="M0-13V20M-18-10L-5-7M-18-2L-5 1M18-10L5-7M18-2L5 1" stroke="${c}" stroke-width="2"/></g>`;
const SKIN='#d9935f',SK2='#c57f4d';
const GIRL=`<svg class="kid" viewBox="0 0 200 200" aria-hidden="true"><g class="fl"><path d="M158 74Q152 100 160 124" stroke="#fff" stroke-width="2.5" fill="none"/><ellipse cx="158" cy="38" rx="31" ry="36" fill="#ffd21f"/><path d="M158 74l-6 8h12z" fill="#e8a800"/><ellipse cx="146" cy="24" rx="7" ry="11" fill="#fff" opacity=".6" transform="rotate(25 146 24)"/><text x="158" y="54" text-anchor="middle" class="num" fill="#b3124f">१</text></g>
<path d="M54 100Q30 116 40 148Q60 146 62 112zM138 100Q152 116 144 140Q132 140 130 112z" fill="#2a1716"/><circle cx="92" cy="82" r="43" fill="#2a1716"/><path d="M80 116h24v24H80z" fill="${SK2}"/>
<path d="M130 148L160 128" stroke="#fff" stroke-width="19" stroke-linecap="round"/><circle cx="161" cy="126" r="10" fill="${SKIN}"/>
<path d="M50 200C48 156 62 134 92 134S136 156 134 200Z" fill="#fff"/><path d="M62 200V154L76 138L92 160L108 138L122 154V200Z" fill="#1d4fc4"/><path d="M76 136L92 158L108 136L100 132H84Z" fill="#fff"/><path d="M92 156l-9 6 9 18 9-18z" fill="#e6262f"/>
<ellipse cx="92" cy="90" rx="36" ry="34" fill="${SKIN}"/><path d="M55 86C54 52 74 42 92 42S130 52 129 86C122 76 112 68 92 62C80 72 64 74 55 86Z" fill="#2a1716"/>
<g fill="#ff2f6d"><path d="M50 98l-16-10v20zM50 98l14-11v20zM136 98l-14-10v20zM136 98l15-11v20z"/><circle cx="50" cy="98" r="5" fill="#c4104b"/><circle cx="136" cy="98" r="5" fill="#c4104b"/></g>${face(92,92)}<circle cx="92" cy="75" r="2.6" fill="#c4104b"/>${book(84,180,'#ff7a1a')}<circle cx="56" cy="182" r="10" fill="${SKIN}"/></svg>`;
const BOY=`<svg class="kid" viewBox="0 0 200 200" aria-hidden="true"><g class="fl"><path d="M44 68Q52 100 40 124" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M44 2L78 36L44 74L10 36Z" fill="#ffd21f"/><path d="M44 2L78 36H10Z" fill="#ff7a1a"/><path d="M44 74l-9 13h18z" fill="#e6262f"/><text x="44" y="55" text-anchor="middle" class="num" fill="#0b3f94">२</text></g>
<path d="M66 144Q60 200 64 200H154Q158 160 148 140Z" fill="#e6262f"/><path d="M96 116h24v24H96z" fill="${SK2}"/>
<path d="M70 150L41 128" stroke="#fff" stroke-width="19" stroke-linecap="round"/><circle cx="40" cy="126" r="10" fill="${SKIN}"/>
<path d="M66 200C64 156 78 134 108 134S152 156 150 200Z" fill="#fff"/><path d="M92 135L108 154L124 135L116 131H100Z" fill="#dfe8ff"/><path d="M108 152l-7 7 7 34 7-34z" fill="#1d4fc4"/><path d="M80 140V200M136 140V200" stroke="#b3151d" stroke-width="9"/>
<circle cx="72" cy="92" r="8" fill="${SK2}"/><circle cx="144" cy="92" r="8" fill="${SK2}"/><ellipse cx="108" cy="90" rx="36" ry="34" fill="${SKIN}"/><path d="M71 84C66 52 86 40 104 44C112 34 122 38 118 44C142 46 150 64 145 84C140 72 134 68 124 66C108 72 84 66 71 84Z" fill="#241513"/>${face(108,92)}${book(116,182,'#12a37a')}<circle cx="146" cy="184" r="10" fill="${SKIN}"/></svg>`;
const KID=[GIRL,BOY];
const ic=s=>`<svg class="ic" viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
const ICON={
kts:ic('<path d="M22 20H6c0 24 10 34 26 34M78 20h16c0 24-10 34-26 34" stroke="#e8a800" stroke-width="7" fill="none"/><path d="M20 10H80C80 46 70 62 50 64C30 62 20 46 20 10Z" fill="#ffd21f"/><path d="M58 10H80C80 46 70 62 50 64C60 50 60 30 58 10Z" fill="#f2b400"/><path d="M44 62h12v16H44z" fill="#e8a800"/><path d="M28 78H72V92H28Z" fill="#8c1d2f"/><path d="M50 20l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#fff"/>'),
bds:ic('<path d="M50 8L62 34L90 37L69 56L75 84L50 70L25 84L31 56L10 37L38 34Z" fill="#ffd21f"/><path d="M50 8L62 34L90 37L69 56L75 84L50 70Z" fill="#f2b400"/><circle cx="40" cy="47" r="4" fill="#2b1512"/><circle cx="60" cy="47" r="4" fill="#2b1512"/><path d="M40 56q10 11 20 0z" fill="#8e1b2c"/>'),
mar:ic('<path d="M10 20L50 28L90 20V80L50 90L10 80Z" fill="#c4104b"/><path d="M15 14L50 23L85 14V74L50 84L15 74Z" fill="#fff"/><path d="M50 23V84" stroke="#c4104b" stroke-width="2.5"/><text x="32" y="60" text-anchor="middle" class="num" style="font-size:28px" fill="#c4104b">अ</text><text x="68" y="60" text-anchor="middle" class="num" style="font-size:24px" fill="#1d4fc4">आ</text>'),
mat:ic('<rect x="8" y="46" width="42" height="42" rx="7" fill="#1d4fc4"/><rect x="52" y="46" width="42" height="42" rx="7" fill="#12a37a"/><rect x="30" y="4" width="42" height="42" rx="7" fill="#ff7a1a"/><g class="num" fill="#fff" text-anchor="middle"><text x="29" y="79">१</text><text x="73" y="79">२</text><text x="51" y="37">३</text></g>'),
eng:ic('<rect x="8" y="46" width="42" height="42" rx="7" fill="#e6262f"/><rect x="52" y="46" width="42" height="42" rx="7" fill="#7a3bd1"/><rect x="30" y="4" width="42" height="42" rx="7" fill="#12a37a"/><g class="num" fill="#fff" text-anchor="middle"><text x="29" y="81">B</text><text x="73" y="81">C</text><text x="51" y="39">A</text></g>'),
bud:ic('<path d="M50 6C28 6 16 22 16 38C16 54 32 58 34 72H66C68 58 84 54 84 38C84 22 72 6 50 6Z" fill="#ffd21f"/><path d="M36 76H64V84H36ZM40 87H60V94H40Z" fill="#6b4048"/><path d="M42 72L38 44L50 52L62 44L58 72" stroke="#e07a00" stroke-width="4" fill="none"/><path d="M28 32q3-12 14-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>'),
sci:ic('<path d="M40 8H60V36L86 82Q90 92 78 93H22Q10 92 14 82L40 36Z" fill="#dff3ff"/><path d="M29 56H71L86 82Q90 92 78 93H22Q10 92 14 82Z" fill="#7a3bd1"/><path d="M36 6H64" stroke="#0b3f94" stroke-width="7" stroke-linecap="round"/><g fill="#fff" opacity=".8"><circle cx="42" cy="72" r="6"/><circle cx="60" cy="80" r="4"/><circle cx="58" cy="64" r="3"/></g><circle cx="50" cy="26" r="4" fill="#7a3bd1"/>')};
// झेंडूचे तोरण
const TORAN=(()=>{let s='';for(let k=0;k<10;k++){const x0=k*160;for(let i=0;i<=11;i++){const t=i/11,x=x0+t*160,y=8+44*4*t*(1-t)*.8;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9.5" fill="${i%2?'#ffc400':'#ff7a00'}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${i%2?'#ff9d00':'#e85d00'}"/>`}s+=`<path d="M${x0} 12Q${x0-13} 38 ${x0} 62Q${x0+13} 38 ${x0} 12Z" fill="#1f8a35"/><path d="M${x0} 14V58" stroke="#8fd66a" stroke-width="1.6"/>`}return`<svg class="toran" viewBox="0 0 1440 66" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${s}</svg>`})();
const teeth=(x,y,n)=>[...Array(n)].map((_,i)=>`<path d="M${x+i*16} ${y}h10v10h-10z"/>`).join('');
const tower=(x,y,w)=>`<path d="M${x} ${y}h${w}l7 130h${-w-14}z"/>${teeth(x-1,y-9,Math.round(w/16))}<path d="M${x+w/2-5} ${y+52}v-14a5 6 0 0 1 10 0v14z" fill="#5a1220"/>`;
const tree=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5-10H5L7 34H-7Z" fill="#8a4a22"/><circle cx="-17" cy="-20" r="19" fill="var(--t1)"/><circle cx="17" cy="-20" r="19" fill="var(--t2)"/><circle cy="-38" r="22" fill="var(--t1)"/></g>`;
const cloud=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff" opacity="var(--cl)"><circle cx="-34" cy="4" r="20"/><circle cx="-6" cy="-10" r="28"/><circle cx="28" cy="0" r="22"/><rect x="-54" y="2" width="104" height="22" rx="11"/></g>`;
const FORT=`<svg class="land" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${cloud(380,70,1)}${cloud(1080,60,1.1)}${cloud(120,90,.9)}${cloud(1330,100,.8)}<path d="M0 190C120 100 210 106 330 170C430 90 520 80 640 150C800 70 930 84 1040 160C1160 94 1300 90 1440 170V300H0Z" fill="var(--m1)"/><path d="M0 250C200 186 380 206 500 188H940C1080 210 1250 180 1440 246V300H0Z" fill="var(--m2)"/><g fill="#c8472f"><path d="M500 122H940V226H500Z"/>${teeth(506,113,27)}${tower(476,96,56)}${tower(908,96,56)}${tower(612,76,58)}${tower(770,76,58)}<path d="M670 88H770V212H670Z" fill="#b03a26"/>${teeth(674,79,6)}</g><path d="M717 80V10h5V80Z" fill="#5a1220"/><path d="M722 12C744 4 756 20 784 12L766 26L784 40C756 46 744 30 722 38Z" fill="#ff7a00"/><path d="M696 212V156a24 30 0 0 1 48 0v56z" fill="#5a1220"/>${tree(420,216,1)}${tree(1010,216,1)}${tree(250,226,.8)}${tree(1190,224,.85)}${tree(80,232,.9)}${tree(1370,236,.9)}<path d="M0 270C240 228 480 238 720 246S1220 228 1440 266V300H0Z" fill="var(--g3)"/></svg>`;
const sad=(x,y)=>`<g><circle cx="${x-13}" cy="${y+1}" r="4.6" fill="#2b1512"/><circle cx="${x+13}" cy="${y+1}" r="4.6" fill="#2b1512"/><circle cx="${x-14}" cy="${y-1}" r="1.5" fill="#fff"/><circle cx="${x+12}" cy="${y-1}" r="1.5" fill="#fff"/><path d="M${x-21} ${y-8}q7-3 12-7M${x+21} ${y-8}q-7-3-12-7" stroke="#2b1512" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M${x-10} ${y+20}q10-11 20 0" stroke="#8e1b2c" stroke-width="3.4" fill="none" stroke-linecap="round"/><path class="tear" d="M${x+15} ${y+8}q7 10 0 13q-7-3 0-13z" fill="#3fb4ff"/></g>`;
const SADKID=[GIRL.replace(face(92,92),sad(92,92)),BOY.replace(face(108,92),sad(108,92))];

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

const brand=()=>S.view=='home'?'':'<div class="brand"><div class="logo"></div>स्वराज प्रकाशनगृह</div>';
const V={
home:()=>`<section class="hero">${TORAN}<div class="sun"><div class="logo" role="img" aria-label="स्वराज प्रकाशनगृह, कोल्हापूर यांचा लोगो"></div></div><h1 tabindex="-1">स्वराज प्रकाशनगृह</h1><p>KTS, मिशन आरंभ आणि BDS परीक्षांचा सराव</p>${FORT}</section><h2 class="pick">तुमची इयत्ता निवडा</h2><div class="cls">${CLS.map((n,i)=>`<button id="c${i+1}" class="k${i+1}" data-a="cls" data-v="${i+1}">${KID[i]}<b>${n}</b><span>${cnt(np(i+1))}</span></button>`).join('')}</div>${owner?'':'<p class="foot"><button id="ow" data-a="go" data-v="login">मालकासाठी लॉगिन</button></p>'}`,
cls:()=>`<div class="hd"><div>${top(`इयत्ता ${CLS[S.c-1]}`,'home')}<p>परीक्षा निवडा.</p></div>${KID[S.c-1]}</div><div class="ex big2">${Object.entries(EX).map(([k,x])=>`<button id="e-${k}" class="x-${k}" data-a="ex" data-v="${k}">${ICON[k]}<b>${x.n}</b><span>${cnt(np(S.c,k))}</span></button>`).join('')}</div>`,
ex(){const a=papers(),nx=(a.at(-1)||0)+1;return top(EX[S.e].n,'cls')+`<p>इयत्ता ${CLS[S.c-1]}. प्रत्येक पेपर ${tot(S.e)} प्रश्नांचा.</p>${!a.length&&!owner?`<div class="sheet"><p>${ready?'अजून पेपर आलेले नाहीत.':'पेपर उघडत आहेत…'}</p></div>`:''}<div class="ex">${a.map(p=>`<button id="p-${p}" data-a="pap" data-v="${p}">पेपर ${p}<span class="mut">${num(S.c,S.e,p)} / ${tot(S.e)} प्रश्न</span></button>`).join('')}${owner?`<button id="p-n" data-a="pap" data-v="${nx}">नवीन पेपर ${nx}<span class="mut">प्रश्न टाकायला सुरुवात करा</span></button>`:''}</div>${owner?READY.filter(x=>x.c==S.c&&x.e==S.e&&!num(x.c,x.e,x.p)).map(x=>`<div class="sheet row sp"><div><h3>तयार पेपर: ${esc(x.n)}</h3><p class="mut">पेपर ${x.p} म्हणून टाकला जाईल</p></div><button class="go" id="im-${x.p}" data-a="imp" data-v="${esc(x.f)}" ${busy?'disabled':''}>${busy?'टाकत आहे…':'पेपर टाका'}</button></div>`).join(''):''}<p class="msg" id="msg" role="status">${msg}</p>`},
pap(){const m=num(S.c,S.e,S.p),w=!PAP[pid()];return top(`पेपर ${S.p}`,'ex')+`<p>${EX[S.e].n}, इयत्ता ${CLS[S.c-1]}</p><div class="ex three">${Object.entries(EX[S.e].s).map(([k,[n,x]])=>{const c=num(S.c,S.e,S.p,k);return`<div class="win w-${k}"><div class="wt">${ICON[k]}</div><h3>${n}</h3><p class="mut">${c} / ${x} प्रश्न</p><div class="row"><button class="go" id="s-${k}" data-a="solve" data-v="${k}" ${c&&!w?'':'disabled'}>सोडवा</button>${owner?`<button id="a-${k}" data-a="add" data-v="${k}" ${w?'disabled':''}>प्रश्न टाका</button>`:''}</div></div>`}).join('')}</div><div class="sheet row sp"><div><h3>पूर्ण पेपर</h3><p class="mut">तिन्ही विषय एकत्र, ${m} प्रश्न</p></div><button class="go" id="s-all" data-a="solve" data-v="all" ${m&&!w?'':'disabled'}>पूर्ण पेपर सोडवा</button></div>`},
login:()=>top('मालकाचे लॉगिन','home')+`<form class="sheet" id="lg"><label for="em">ईमेल</label><input type="email" id="em" autocomplete="username"><label for="pw">पासवर्ड</label><input type="password" id="pw" autocomplete="current-password"><p class="msg" id="msg" role="status"></p><button class="go" id="li">लॉगिन करा</button></form>`,
edit(){const f=S.f,fl=!f.id&&qs(S.c,S.e,S.p,S.s).length>=sub()[1];return top(`${sub()[0]}: प्रश्न टाका`,'pap')+`<p>${where()}</p>${fl?`<div class="sheet"><p><b>या विषयाचे ${sub()[1]} प्रश्न पूर्ण झाले.</b></p></div>`:`<form class="sheet" id="fm"><div class="row sp"><label for="fq">${f.id?'प्रश्न बदला':'नवीन प्रश्न'}</label>${ib('q')}</div><textarea id="fq">${esc(f.q)}</textarea>${pic('q',f.qi)}<p><b>चार पर्याय</b> <span class="mut">बरोबर उत्तराच्या गोलावर टच करा.</span></p>${L.map((l,i)=>`<div class="o"><input type="radio" name="fa" id="r${i}" value="${i}" ${f.a===i?'checked':''} aria-label="पर्याय ${l} बरोबर आहे"><i>${l}</i><input type="text" id="o${i}" aria-label="पर्याय ${l}" autocomplete="off" value="${esc(f.o[i])}">${ib(i)}${pic(i,f.oi[i])}</div>`).join('')}<p class="msg" id="msg" role="status">${msg}</p><div class="row"><button class="go" id="sv" ${up||busy?'disabled':''}>प्रश्न जतन करा</button>${f.id?'<button type="button" id="cx" data-a="cx">बदल रद्द करा</button>':''}</div></form>`}<div class="sheet" id="ql">${list()}</div>`},
quiz(){const z=S.z,x=z.qs[z.i],p=z.an[z.i],d=p!=null,ok=p==x.a,last=z.i==z.qs.length-1;return`<h1 tabindex="-1">${z.n}</h1><p>${where()}</p><div class="sheet quiz"><p class="mut">प्रश्न ${z.i+1} / ${z.qs.length}, ${EX[S.e].s[x.s][0]}</p>${ques(x)}${opts(x,p,d)}${d?'':`<div class="row" style="margin-top:16px"><button id="pv" data-a="mv" data-v="${z.i-1}" ${z.i?'':'disabled'}>मागे</button>${last?'':`<button id="nx" data-a="mv" data-v="${z.i+1}">पुढे</button>`}</div>`}</div><div class="sheet"><p>${z.an.filter(a=>a!=null).length} / ${z.qs.length} उत्तरे दिली</p><div class="pal">${z.qs.map((q,i)=>{const n=z.an[i]!=null,g=z.an[i]==q.a;return`<button id="g${i}" data-a="mv" data-v="${i}" class="${n?g?'pr':'pw':''} ${i==z.i?'cur':''}" aria-label="प्रश्न ${i+1}${n?g?', बरोबर':', चुकले':''}">${i+1}</button>`}).join('')}</div><button id="end" data-a="end">पेपर संपवा</button></div>${d?`<div class="fb ${ok?'yes':'no'}" role="status"><div class="fk">${(ok?KID:SADKID)[S.c-1]}</div><div><b>${ok?'अभिनंदन! '+['शाब्बास!','खूप छान!','एकदम बरोबर!'][z.i%3]:'अरेरे! चुकलं.'}</b><p>${ok?'तुझे उत्तर बरोबर आहे.':`बरोबर उत्तर: ${L[x.a]}) ${esc(x.o[x.a])}`}</p><button class="go" id="nq" data-a="${last?'end':'mv'}" data-v="${z.i+1}">${last?'निकाल पाहा':'पुढचा प्रश्न'}</button></div></div>`:''}`},
res(){const z=S.z,ok=i=>z.an[i]==z.qs[i].a,by={};z.qs.forEach((x,i)=>{const b=by[x.s]??=[0,0];b[1]++;if(ok(i))b[0]++});const n=z.qs.filter((_,i)=>ok(i)).length,k=z.an.filter(a=>a==null).length;
 return top('निकाल','pap')+`<p>${z.n}, ${where()}</p><div class="sheet"><p class="big">${n} / ${z.qs.length}</p><p>${n} बरोबर, ${z.qs.length-n-k} चुकले, ${k} सोडले</p>${Object.keys(by).length>1?Object.entries(by).map(([s,b])=>`<p><b>${EX[S.e].s[s][0]}:</b> ${b[0]} / ${b[1]}</p>`).join(''):''}<button class="go" id="ag" data-a="solve" data-v="${z.k}" style="margin-top:14px">पुन्हा सोडवा</button></div>${z.qs.map((x,i)=>`<div class="sheet"><p class="mut">प्रश्न ${i+1}, ${EX[S.e].s[x.s][0]}${z.an[i]==null?', उत्तर दिले नाही':''}</p>${ques(x)}${opts(x,z.an[i],1)}</div>`).join('')}`}};
const ques=x=>(x.q?`<p class="q">${esc(x.q)}</p>`:'')+im(x.qi,'qi','प्रश्नाचे चित्र');
const opts=(x,p,d)=>x.o.map((o,i)=>{const r=d&&i==x.a,w=d&&i==p&&!r;return`<button class="opt ${r?'right':w?'wrong':!d&&i===p?'on':''}" ${d?'disabled':`id="p${i}" data-a="ans" data-v="${i}" aria-pressed="${i===p}"`}><span class="b">${L[i]}</span><span>${esc(o)}${im(x.oi[i],'oi','पर्याय '+L[i])}</span>${r?'<span class="tag">बरोबर</span>':w?'<span class="tag">तुमचे उत्तर</span>':''}</button>`}).join('');
function draw(t){if(S.view=='edit'&&!owner)S.view='pap';const f=document.activeElement?.id;document.body.className=S.view=="home"?"home":"in k"+S.c+(S.view=="quiz"&&S.z.an[S.z.i]!=null?" fbon":"");app.innerHTML=`<div id="bar">${bar()}</div>`+brand()+V[S.view]();hydrate();
 if(t){scrollTo(0,0);app.querySelector('h1').focus({preventScroll:true})}else{const e=(f&&$(f)&&!$(f).disabled&&$(f))||null;e?.focus({preventScroll:true})}}
const go=v=>{S.view=v;msg='';history.pushState({view:v,c:S.c,e:S.e,p:S.p,s:S.s},'');draw(1)};
onpopstate=e=>{calm();if($('dlg').open)$('dlg').close();const h=e.state||{view:'home'};if(h.view=='edit'||h.view=='quiz'||h.view=='res')h.view='pap';S={...S,...h};msg='';draw(1);if(S.view=='pap')open()};
const fail=()=>{note='पेपर उघडता आले नाहीत. इंटरनेट तपासा.';if($('bar'))$('bar').innerHTML=bar()};
// फॉर्म किंवा चालू चाचणी न बिघडवता यादी ताजी करा
function fresh(){if(['quiz','res','edit','login'].includes(S.view))$('bar').innerHTML=bar();else draw()}
async function open(){const k=pid();if(PAP[k]&&!owner)return;try{PAP[k]=norm(await Store.paper(k));if(S.view=='pap'&&pid()==k)draw()}catch{fail()}}
async function refresh(){try{INDEX=await Store.index();ready=true;note='';fresh();if(S.view=='pap')open()}catch{fail()}}
const mark=l=>{PAP[pid()]=norm(l);INDEX[pid()]=Object.fromEntries(subs().map(s=>[s,l.filter(x=>x.s==s).length]))};
const used=id=>PAP[pid()].some(x=>x.qi==id||x.oi.includes(id));
const tidy=ids=>ids.filter(i=>i&&!used(i)).forEach(i=>Store.delImage(i).catch(()=>{}));
const say=m=>{msg=m;if($('msg'))$('msg').textContent=m};
const A={
go,cls(v){S.c=+v;go('cls')},ex(v){S.e=v;go('ex')},pap(v){S.p=+v;S.f=blank();go('pap');open()},
retry(){note='';refresh()},async logout(){await Store.logout()},
async imp(f){if(busy)return;busy=true;msg='पेपर टाकत आहे. थोडा वेळ थांबा…';draw();try{const x=READY.find(x=>x.f==f),j=await(await fetch('papers/'+f)).json();S.p=x.p;mark(await Store.importPaper(pid(),subs(),j));Object.assign(IMG,j.img);msg='पेपर टाकला.'}catch(e){msg=e?.code=='exists'?'हा पेपर आधीच टाकलेला आहे.':'पेपर टाकता आला नाही. पुन्हा प्रयत्न करा.'}busy=false;draw()},
img(v){slot=v;$('file').value='';$('file').click()},
noimg(v){if(v=='q')S.f.qi=null;else S.f.oi[v]=null;draw()},
add(v){if(S.s!=v||S.f.id)S.f=blank();S.s=v;go('edit')},
solve(v){const q=v=='all'?full(S.c,S.e,S.p):qs(S.c,S.e,S.p,v);if(!q.length)return;S.z={k:v,n:v=='all'?'पूर्ण पेपर':EX[S.e].s[v][0],qs:q,i:0,an:q.map(()=>null)};go('quiz')},
ans(v){const z=S.z;if(z.an[z.i]!=null)return;z.an[z.i]=+v;const ok=z.an[z.i]==z.qs[z.i].a;draw();$('nq').focus({preventScroll:true});app.querySelector('.fb').classList.add('new');sound(ok);if(ok)party()},
mv(v){calm();S.z.i=+v;draw();app.querySelector('.quiz').scrollIntoView({block:'start'})},
end(){calm();const k=S.z.an.filter(a=>a==null).length;if(!k)return go('res');conf('पेपर संपवायचा का?',`${k} प्रश्नांची उत्तरे दिलेली नाहीत.`,'संपवा',()=>go('res'))},
ed(v){const x=PAP[pid()]?.find(x=>x.id==v);if(x){S.f={...x,o:[...x.o],oi:[...x.oi]};go('edit');$('fq').focus()}},
cx(){S.f=blank();go('edit')},
del(v){const x=PAP[pid()]?.find(x=>x.id==v);if(!x)return;conf('हा प्रश्न काढायचा का?',x.q,'काढा',async()=>{try{mark(await Store.remove(pid(),subs(),v));tidy([x.qi,...x.oi]);if(S.f.id==v)S.f=blank();msg='प्रश्न काढला.';draw()}catch{say('प्रश्न काढता आला नाही. पुन्हा प्रयत्न करा.')}})}};
function conf(t,p,y,fn){$('dt').textContent=t;$('dp').textContent=p;$('dy').textContent=y;ask=fn;$('dlg').showModal()}
$('dy').onclick=()=>{$('dlg').close();ask()};$('dn').onclick=()=>$('dlg').close();
// मोबाईलचे मोठे फोटो पाठवण्याआधी लहान केले जातात
async function shrink(file){const u=URL.createObjectURL(file);try{const i=new Image;i.src=u;await i.decode();const k=Math.min(1,1000/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,i.naturalWidth*k);c.height=Math.max(1,i.naturalHeight*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.85)}finally{URL.revokeObjectURL(u)}}
$('file').onchange=async()=>{const file=$('file').files[0],f=S.f,k=slot;if(!file||up)return;up=1;msg='चित्र टाकत आहे…';draw();
 try{const b=await shrink(file).catch(()=>{throw{code:'bad'}}),id=await Store.putImage(b);IMG[id]=b;if(k=='q')f.qi=id;else f.oi[k]=id;msg='चित्र टाकले.'}
 catch(x){msg=x?.code=='bad'?'हे चित्र उघडता आले नाही. JPG किंवा PNG निवडा.':'चित्र टाकता आले नाही. पुन्हा प्रयत्न करा.'}
 up=0;if(S.view=='edit')draw()};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset.v)});
app.addEventListener('input',e=>{const i=e.target.id,f=S.f;if(i=='fq')f.q=e.target.value;else if(/^o\d$/.test(i))f.o[i[1]]=e.target.value;else if(/^r\d$/.test(i))f.a=+i[1]});
app.addEventListener('submit',async e=>{e.preventDefault();if(e.target.id=='lg'){const m=$('em').value.trim(),p=$('pw').value;if(!m||!p)return say('ईमेल आणि पासवर्ड लिहा.');$('li').disabled=true;say('लॉगिन करत आहे…');try{await Store.login(m,p)}catch(x){if($('li'))$('li').disabled=false;say(x?.code=='auth/network-request-failed'?'इंटरनेट तपासा.':x?.code=='auth/too-many-requests'?'खूप वेळा चुकले. थोड्या वेळाने प्रयत्न करा.':'ईमेल किंवा पासवर्ड चुकला.')}return}if(busy||up)return;const f=S.f,q=f.q.trim(),o=f.o.map(x=>x.trim());
 if(!q&&!f.qi){say('प्रश्न लिहा किंवा चित्र टाका.');return $('fq').focus()}
 const m=o.findIndex((x,i)=>!x&&!f.oi[i]);if(m>=0){say(`पर्याय ${L[m]} लिहा किंवा चित्र टाका.`);return $('o'+m).focus()}
 if(!f.id&&qs(S.c,S.e,S.p,S.s).length>=sub()[1])return draw();
 if(new Set(o.map((x,i)=>x+'|'+(f.oi[i]||''))).size<4)return say('दोन पर्याय सारखे आहेत.');
 if(f.a==null)return say('बरोबर उत्तराच्या गोलावर टच करा.');
 busy=true;$('sv').disabled=true;say('जतन करत आहे…');
 try{const old=f.id&&PAP[pid()].find(x=>x.id==f.id);mark(await Store.save(pid(),subs(),{id:f.id||Store.newId(),s:S.s,q,qi:f.qi,o,oi:[...f.oi],a:f.a,t:f.t??Date.now()},sub()[1]));if(old)tidy([old.qi,...old.oi]);busy=false;S.f=blank();msg='प्रश्न जतन झाला. पुढचा प्रश्न टाका.';if(S.view=='edit'){draw();$('fq')?.focus()}}
 catch(x){busy=false;if($('sv'))$('sv').disabled=false;say(x?.code=='full'?'या विषयाचे प्रश्न पूर्ण झाले आहेत.':x?.code=='permission-denied'?'या खात्याला प्रश्न टाकण्याची परवानगी नाही.':'जतन झाले नाही. पुन्हा प्रयत्न करा.')}});
history.replaceState({view:'home'},'');draw();
if(!window.FB?.apiKey){note='';ready=true}else{Store.init(window.FB);refresh();
 Store.onUser(u=>{const was=owner;owner=u;if(u&&!was){fetch('papers/list.json').then(r=>r.json()).then(j=>{READY=j;if(S.view=='ex')draw()}).catch(()=>{});if(S.view=='login')go('home');else if(S.view!='quiz')draw()}else if(was&&!u)go('home')})}
}
