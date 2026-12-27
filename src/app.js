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
/*ART*/
/*FX*/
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
