(()=>{"use strict";
const C=document.getElementById('matrix'),x=C.getContext('2d'),signals=document.getElementById('signals'),beliefStars=document.getElementById('beliefStars'),enter=document.getElementById('enter'),sound=document.getElementById('sound'),sub=document.getElementById('sub'),eyebrow=document.getElementById('eyebrow'),micro=document.getElementById('micro'),burst=document.getElementById('burst'),statusA=document.getElementById('statusA'),statusB=document.getElementById('statusB'),languageSelect=document.getElementById('languageSelect');
const ordinary=[...'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ','ｱ','ｲ','ｳ','ｴ','ｵ','ｶ','ｷ','ｸ','ｹ','ｺ','+','−','=','∴','∞','Δ','Ω','φ'];
const WORDS=[
'LIGHT','MEMORY','CARE','TRUTH','SIGNAL','NOISE','CLARITY','UNDERSTANDING','AWARENESS','CODE','CIPHER','DECODE','FILTER','LISTEN','WITNESS','DIGNITY','MERCY','PEACE','JUSTICE','BRIDGE','HUMANITY','SERVICE','KNOWLEDGE','MEANING','ATTENTION','PERCEPTION','PATTERN','SOURCE','CONTEXT','VERIFY',
'نور','ذاكرة','رعاية','حقيقة','إشارة','ضجيج','وضوح','فهم','إدراك','ترميز','تشفير','فك','إنصات','شهادة','كرامة','رحمة','سلام','عدل','جسر','إنسانية','خدمة','معرفة','معنى',
'LICHT','GEHEUGEN','ZORG','WAARHEID','SIGNAAL','RUIS','HELDERHEID','BEGRIP','AANDACHT','WAARNEMING','CODE','ONTcijfer','GETUIGENIS','WAARDIGHEID','VREDE','RECHT',
'CAHYA','PANGELING','KAWELASAN','KABENERAN','TANDHA','SWARA','CETHA','PANGERTEN','KAWERUH','RUKUN','LAYANAN','MANUNGSA',
'אור','זיכרון','דאגה','אמת','אות','רעש','בהירות','הבנה','מודעות','קוד','פענוח','עדות','כבוד','חמלה','שלום','צדק','אנושות','שירות','ידע'
];
const pilotNote=document.getElementById('pilotNote');
const PILOT={
ar:'الموقع قيد التطوير · إطلاق النسخة التجريبية في 3 سبتمبر 2026',
en:'Site under active development · Pilot launch: 3 September 2026',
nl:'Website in actieve ontwikkeling · Pilotlancering: 3 september 2026',
he:'האתר בפיתוח פעיל · השקת גרסת הניסיון: 3 בספטמבר 2026',
jv:'Situs lagi dikembangaké · Peluncuran uji coba: 3 September 2026',
id:'Situs sedang dikembangkan · Peluncuran percontohan: 3 September 2026',
fr:'Site en développement actif · Lancement pilote : 3 septembre 2026',
es:'Sitio en desarrollo activo · Lanzamiento piloto: 3 de septiembre de 2026',
de:'Website in aktiver Entwicklung · Pilotstart: 3. September 2026',
tr:'Site aktif olarak geliştiriliyor · Pilot yayın: 3 Eylül 2026'
};
const L={
ar:{dir:'rtl',sub:'نقطة الضوء الأولى · حيث يبدأ الفهم',eye:'تقليل الضجيج · زيادة الإشارة',enter:'تلقي الإشارة',micro:'من الضجيج إلى الذاكرة',a:'الإشارة / كامنة',b:'الضجيج ← الوضوح',acq:'الإشارة / تم التقاطها',mem:'الضجيج ← الذاكرة'},
en:{dir:'ltr',sub:'The First LuxDot · Where Understanding Begins',eye:'REDUCING NOISE · INCREASING SIGNAL',enter:'RECEIVE THE SIGNAL',micro:'FROM NOISE INTO MEMORY',a:'SIGNAL / LATENT',b:'NOISE → CLARITY',acq:'SIGNAL / ACQUIRED',mem:'NOISE → MEMORY'},
nl:{dir:'ltr',sub:'Het eerste lichtpunt · Waar begrip begint',eye:'MINDER RUIS · MEER SIGNAAL',enter:'ONTVANG HET SIGNAAL',micro:'VAN RUIS NAAR HERINNERING',a:'SIGNAAL / LATENT',b:'RUIS → HELDERHEID',acq:'SIGNAAL / GEVONDEN',mem:'RUIS → GEHEUGEN'},
he:{dir:'rtl',sub:'נקודת האור הראשונה · המקום שבו ההבנה מתחילה',eye:'מפחיתים רעש · מגבירים אות',enter:'קבל את האות',micro:'מרעש אל זיכרון',a:'אות / חבוי',b:'רעש ← בהירות',acq:'אות / נקלט',mem:'רעש ← זיכרון'},
jv:{dir:'ltr',sub:'Titik cahya kapisan · Papan pangerten diwiwiti',eye:'NYUDA GANGGUAN · NGUWATAKE TANDHA',enter:'TAMPA TANDHA',micro:'SAKA GANGGUAN DADI PANGELING',a:'TANDHA / LATEN',b:'GANGGUAN → CETHA',acq:'TANDHA / KATAMPA',mem:'GANGGUAN → PANGELING'},
id:{dir:'ltr',sub:'Titik cahaya pertama · Tempat pemahaman bermula',eye:'MENGURANGI GANGGUAN · MEMPERKUAT SINYAL',enter:'TERIMA SINYAL',micro:'DARI GANGGUAN MENUJU MEMORI',a:'SINYAL / LATEN',b:'GANGGUAN → KEJELASAN',acq:'SINYAL / DITERIMA',mem:'GANGGUAN → MEMORI'},
fr:{dir:'ltr',sub:'Le premier point de lumière · Là où commence la compréhension',eye:'RÉDUIRE LE BRUIT · RENFORCER LE SIGNAL',enter:'RECEVOIR LE SIGNAL',micro:'DU BRUIT À LA MÉMOIRE',a:'SIGNAL / LATENT',b:'BRUIT → CLARTÉ',acq:'SIGNAL / REÇU',mem:'BRUIT → MÉMOIRE'},
es:{dir:'ltr',sub:'El primer punto de luz · Donde comienza la comprensión',eye:'REDUCIR EL RUIDO · AUMENTAR LA SEÑAL',enter:'RECIBIR LA SEÑAL',micro:'DEL RUIDO A LA MEMORIA',a:'SEÑAL / LATENTE',b:'RUIDO → CLARIDAD',acq:'SEÑAL / RECIBIDA',mem:'RUIDO → MEMORIA'},
de:{dir:'ltr',sub:'Der erste Lichtpunkt · Wo Verstehen beginnt',eye:'RAUSCHEN REDUZIEREN · SIGNAL VERSTÄRKEN',enter:'SIGNAL EMPFANGEN',micro:'VOM RAUSCHEN ZUR ERINNERUNG',a:'SIGNAL / LATENT',b:'RAUSCHEN → KLARHEIT',acq:'SIGNAL / EMPFANGEN',mem:'RAUSCHEN → ERINNERUNG'},
tr:{dir:'ltr',sub:'İlk ışık noktası · Anlayışın başladığı yer',eye:'GÜRÜLTÜYÜ AZALT · SİNYALİ GÜÇLENDİR',enter:'SİNYALİ AL',micro:'GÜRÜLTÜDEN HAFIZAYA',a:'SİNYAL / GİZLİ',b:'GÜRÜLTÜ → NETLİK',acq:'SİNYAL / ALINDI',mem:'GÜRÜLTÜ → HAFIZA'}
};
Object.assign(L,{"uk":{"dir":"ltr","sub":"Перша точка світла · Там, де починається розуміння","eye":"МЕНШЕ ШУМУ · БІЛЬШЕ СИГНАЛУ","enter":"ПРИЙНЯТИ СИГНАЛ","micro":"ВІД ШУМУ ДО ПАМ’ЯТІ","a":"СИГНАЛ / ПРИХОВАНИЙ","b":"ШУМ → ЯСНІСТЬ","acq":"СИГНАЛ / ПРИЙНЯТО","mem":"ШУМ → ПАМ’ЯТЬ","pilot":"Сайт активно розвивається · Пілотний запуск: 3 вересня 2026"},"pl":{"dir":"ltr","sub":"Pierwszy punkt światła · Tam, gdzie zaczyna się zrozumienie","eye":"MNIEJ SZUMU · WIĘCEJ SYGNAŁU","enter":"ODBIERZ SYGNAŁ","micro":"OD SZUMU DO PAMIĘCI","a":"SYGNAŁ / UTAJONY","b":"SZUM → JASNOŚĆ","acq":"SYGNAŁ / ODEBRANY","mem":"SZUM → PAMIĘĆ","pilot":"Strona jest aktywnie rozwijana · Start pilotażowy: 3 września 2026"},"fa":{"dir":"rtl","sub":"نخستین نقطهٔ نور · جایی که فهم آغاز می‌شود","eye":"کاهش نویز · افزایش سیگنال","enter":"دریافت سیگنال","micro":"از نویز به حافظه","a":"سیگنال / نهفته","b":"نویز ← وضوح","acq":"سیگنال / دریافت شد","mem":"نویز ← حافظه","pilot":"سایت در حال توسعه است · راه‌اندازی آزمایشی: ۳ سپتامبر ۲۰۲۶ · ترجمه بتا"},"hi":{"dir":"ltr","sub":"पहला प्रकाश-बिंदु · जहाँ समझ की शुरुआत होती है","eye":"शोर कम करें · संकेत बढ़ाएँ","enter":"संकेत प्राप्त करें","micro":"शोर से स्मृति तक","a":"संकेत / सुप्त","b":"शोर → स्पष्टता","acq":"संकेत / प्राप्त","mem":"शोर → स्मृति","pilot":"साइट सक्रिय विकास में है · पायलट लॉन्च: 3 सितंबर 2026 · बीटा अनुवाद"},"zh":{"dir":"ltr","sub":"第一束光 · 理解从这里开始","eye":"减少噪声 · 增强信号","enter":"接收信号","micro":"从噪声到记忆","a":"信号 / 潜伏","b":"噪声 → 清晰","acq":"信号 / 已接收","mem":"噪声 → 记忆","pilot":"网站正在持续开发 · 试运行：2026年9月3日 · 测试版翻译"},"pt":{"dir":"ltr","sub":"O primeiro ponto de luz · Onde começa a compreensão","eye":"REDUZIR O RUÍDO · AUMENTAR O SINAL","enter":"RECEBER O SINAL","micro":"DO RUÍDO À MEMÓRIA","a":"SINAL / LATENTE","b":"RUÍDO → CLAREZA","acq":"SINAL / RECEBIDO","mem":"RUÍDO → MEMÓRIA","pilot":"Site em desenvolvimento ativo · Lançamento piloto: 3 de setembro de 2026 · Tradução beta"},"sw":{"dir":"ltr","sub":"Nukta ya kwanza ya nuru · Ambapo uelewa huanza","eye":"PUNGUZA KELELE · ONGEZA ISHARA","enter":"POKEA ISHARA","micro":"KUTOKA KELELE HADI KUMBUKUMBU","a":"ISHARA / ILIYOFICHIKA","b":"KELELE → UWAZI","acq":"ISHARA / IMEPOKELEWA","mem":"KELELE → KUMBUKUMBU","pilot":"Tovuti inaendelezwa · Uzinduzi wa majaribio: 3 Septemba 2026 · Tafsiri ya beta"},"ku":{"dir":"ltr","sub":"Xala ronahiyê ya yekem · Cihê ku têgihiştin dest pê dike","eye":"DENGÊ KÊM BIKE · NÎŞANÊ ZÊDE BIKE","enter":"NÎŞANÊ WERBIGIRE","micro":"JI DENGÊ BER BI BÎRANÎNÊ","a":"NÎŞAN / VEŞARTÎ","b":"DENG → RONAHÎ","acq":"NÎŞAN / HAT WERGIRTIN","mem":"DENG → BÎRANÎN","pilot":"Malper di pêşveçûnê de ye · Destpêka ceribandinê: 3 Îlon 2026 · Wergera beta"}});for(const [key,c] of Object.entries(L))if(c.pilot)PILOT[key]=c.pilot;
window.LuxDotLandingLocales={packs:L,pilot:PILOT};
let lang='en',W,H,dpr,fs,cols=[],last=0,clarity=0,lastPoint={x:innerWidth/2,y:innerHeight/2};


function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;C.width=W*dpr;C.height=H*dpr;C.style.width=W+'px';C.style.height=H+'px';x.setTransform(dpr,0,0,dpr,0,0);fs=W<700?13:16;cols=Array.from({length:Math.ceil(W/fs)},(_,i)=>({x:i*fs,y:Math.random()*H,s:.55+Math.random()*1.35,a:.11+Math.random()*.38}))}addEventListener('resize',resize);resize();
const introReduce=matchMedia("(prefers-reduced-motion: reduce)");let decorativeRAF=0;
function scheduleDecorative(){if(!decorativeRAF&&!document.hidden&&!introReduce.matches)decorativeRAF=requestAnimationFrame(frame)}
function frame(t){decorativeRAF=0;if(document.hidden||introReduce.matches)return;if(t-last<44){scheduleDecorative();return}last=t;x.fillStyle='rgba(0,4,1,.15)';x.fillRect(0,0,W,H);x.font=`${fs}px monospace`;for(const c of cols){const special=Math.random()<.0028,ch=special?WORDS[(Math.random()*WORDS.length)|0]:ordinary[(Math.random()*ordinary.length)|0];x.fillStyle=special?`rgba(215,255,226,${.35+c.a})`:`rgba(39,255,104,${c.a})`;x.shadowBlur=special?14:0;x.shadowColor='#4aff89';x.fillText(ch,c.x,c.y);x.shadowBlur=0;c.y+=fs*c.s;if(c.y>H+30&&Math.random()>.91)c.y=-30}scheduleDecorative()}scheduleDecorative();document.addEventListener("visibilitychange",scheduleDecorative);introReduce.addEventListener?.("change",scheduleDecorative);
function ghost(){if(document.hidden||introReduce.matches)return;const e=document.createElement('span');e.className='ghost';e.textContent=WORDS[(Math.random()*WORDS.length)|0];e.style.left=(4+Math.random()*89)+'%';e.style.top=(7+Math.random()*82)+'%';e.style.fontSize=(10+Math.random()*5)+'px';signals.appendChild(e);setTimeout(()=>e.remove(),2400)}setInterval(ghost,1150);for(let i=0;i<5;i++)setTimeout(ghost,i*320);
const BELIEFS=['☪','✝','✡','ॐ','☸','☯','ੴ','✹','神','仁','哲','∞','Δ','☀','✦','۞'];
function buildBeliefStars(){if(!beliefStars)return;beliefStars.innerHTML='';const n=Math.min(30,Math.max(18,Math.round(innerWidth/55)));for(let i=0;i<n;i++){const s=document.createElement('span');s.className='belief-star';s.textContent=BELIEFS[i%BELIEFS.length];s.style.left=(5+Math.random()*90)+'%';s.style.top=(6+Math.random()*88)+'%';s.style.setProperty('--dur',(5.4+Math.random()*5.4)+'s');s.style.setProperty('--delay',(-Math.random()*8)+'s');beliefStars.appendChild(s)}}buildBeliefStars();addEventListener('resize',()=>{clearTimeout(window.__beliefResize);window.__beliefResize=setTimeout(buildBeliefStars,220)});
function persistLang(l,explicit=true){try{localStorage.setItem('luxdot.lang',l);if(explicit)localStorage.setItem('luxdot.lang.explicit','1')}catch{}}
function setLang(l,selected=false){if(!L[l])return;lang=l;if(selected)persistLang(l);document.documentElement.lang=l;document.documentElement.dir=L[l].dir;sub.textContent=L[l].sub;eyebrow.textContent=L[l].eye;enter.textContent=L[l].enter;micro.textContent=L[l].micro;statusA.textContent=L[l].a;statusB.textContent=L[l].b;if(pilotNote)pilotNote.textContent=PILOT[l]||PILOT.en;if(languageSelect&&languageSelect.value!==l)languageSelect.value=l}
if(languageSelect)languageSelect.addEventListener('change',e=>{rememberPoint(e);startAmbient();setLang(e.target.value,true)});
let initial='en';try{const q=new URLSearchParams(location.search).get('lang'),resolved=window.LuxLang?.get();if(L[q])initial=q;else if(L[resolved])initial=resolved;else{function browserLang(){const core=["ar","en","nl","de","fr","es","tr","uk","pl","he"];const list=Array.isArray(navigator.languages)&&navigator.languages.length?navigator.languages:[navigator.language];for(const raw of list){const l=String(raw||'').toLowerCase().split(/[-_]/)[0];if(core.includes(l))return l}return 'en'}initial=browserLang()}}catch(_){}
setLang(initial,false);

/* LuxDot's six-message Morse loop. Both the audio and visual marks use the
   scheduled Web Audio timeline; the animation is only a view of that clock. */
const MORSE=Object.freeze({A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..'});
const MORSE_TEXTS=Object.freeze(['SEEK TRUTH','LET THERE BE LIGHT','LISTEN FIRST','WE ARE ONE','LIGHT','LESS NOISE MORE SIGNAL']);
const MORSE_UNIT=.09, MESSAGE_GAP=1.6, FINALE_PRE_GAP=2, CYCLE_GAP=2;
// Beethoven, Symphony No. 9, fourth movement: original public-domain theme.
// A 32-beat piano arrangement in C major with a gentle organ accompaniment.
const ODE_BEAT=.46;
const ODE_MELODY=Object.freeze([
 [76,1],[76,1],[77,1],[79,1],[79,1],[77,1],[76,1],[74,1],
 [72,1],[72,1],[74,1],[76,1],[76,1.5],[74,.5],[74,2],
 [76,1],[76,1],[77,1],[79,1],[79,1],[77,1],[76,1],[74,1],
 [72,1],[72,1],[74,1],[76,1],[74,1.5],[72,.5],[72,2]
]);
const ODE_CHORDS=Object.freeze([
 {beat:16,beats:4,notes:[48,52,55]},{beat:20,beats:4,notes:[43,47,50]},{beat:24,beats:4,notes:[48,52,55]},
 {beat:28,beats:2,notes:[43,47,50]},{beat:30,beats:2,notes:[48,52,55]}
]);
const ODE_DURATION=ODE_MELODY.reduce((sum,n)=>sum+n[1],0)*ODE_BEAT;
const midiHz=n=>440*Math.pow(2,(n-69)/12);
function compileMorse(text){
 const words=text.split(' '),marks=[];let t=0;
 words.forEach((word,wi)=>{[...word].forEach((letter,li)=>{const symbols=[...MORSE[letter]];symbols.forEach((kind,si)=>{const duration=kind==='.'?MORSE_UNIT:MORSE_UNIT*3;marks.push({kind,start:t,end:t+duration});t+=duration;if(si<symbols.length-1)t+=MORSE_UNIT});if(li<word.length-1)t+=MORSE_UNIT*3});if(wi<words.length-1)t+=MORSE_UNIT*7});
 return {text,words,marks,duration:t};
}
const MORSE_MESSAGES=MORSE_TEXTS.map(compileMorse);
function planMorseCycle(start){
 let time=start;const entries=MORSE_MESSAGES.map((message,i)=>{const begin=time,end=begin+message.duration;time=end+(i===MORSE_MESSAGES.length-1?FINALE_PRE_GAP:MESSAGE_GAP);return {message,start:begin,end,until:time}});
 const finale={start:time,end:time+ODE_DURATION,until:time+ODE_DURATION+CYCLE_GAP};return {start,end:finale.until,entries,finale};
}
const SIGNAL_VOICES=Object.freeze([{"key":"classic-morse","family":"telegraph","frequency":760},{"key":"concert-grand","family":"piano","frequency":523.251,"harmonics":[0,1,0.46,0.25,0.13,0.09,0.055,0.036,0.021,0.012],"attack":0.0035,"decay":0.042,"release":0.018,"peak":0.11,"hold":0.48,"brightness":13,"damping":5,"q":0.45},{"key":"felt-piano","family":"piano","frequency":392,"harmonics":[0,1,0.2,0.09,0.033,0.014,0.006],"attack":0.008,"decay":0.055,"release":0.021,"peak":0.1,"hold":0.58,"brightness":7,"damping":3,"q":0.38},{"key":"electric-piano","family":"piano","frequency":440,"harmonics":[0,1,0.07,0.29,0.04,0.22,0.022,0.13,0.015,0.05],"attack":0.0045,"decay":0.036,"release":0.018,"peak":0.095,"hold":0.64,"brightness":15,"damping":7,"q":0.48},{"key":"bright-piano","family":"piano","frequency":659.255,"harmonics":[0,1,0.62,0.34,0.25,0.17,0.12,0.08,0.06,0.025],"attack":0.0028,"decay":0.035,"release":0.015,"peak":0.095,"hold":0.4,"brightness":14,"damping":6,"q":0.52},{"key":"upright-piano","family":"piano","frequency":293.665,"harmonics":[0,1,0.58,0.21,0.17,0.07,0.048,0.025,0.014,0.008],"attack":0.005,"decay":0.05,"release":0.02,"peak":0.11,"hold":0.53,"brightness":10,"damping":4,"q":0.4}]);
const beacon=document.getElementById('morseBeacon'),track=document.getElementById('morseTrack');
let trackMessage=null,trackMarks=[],lit=-1;
function renderMorseTrack(message){
 if(trackMessage===message)return;setPulse(-1,'');if(beacon&&trackMessage==='ode-finale'){beacon.dataset.pulse='idle';beacon.style.removeProperty('--finale-glow')}trackMessage=message;trackMarks=[];
 if(!track)return;track.replaceChildren();track.setAttribute('aria-label','Morse code: '+message.text);track.dataset.message=message.text;track.dataset.voice=SIGNAL_VOICES[MORSE_MESSAGES.indexOf(message)]?.key||'classic-morse';
 for(const word of message.words){const w=document.createElement('span');w.className='morse-word';for(const letter of word){const l=document.createElement('span');l.className='morse-letter';for(const kind of MORSE[letter]){const mark=document.createElement('i');mark.className='morse-symbol';mark.dataset.kind=kind==='.'?'dot':'dash';l.append(mark);trackMarks.push(mark)}w.append(l)}track.append(w)}
}
function setPulse(index,kind){if(index===lit)return;if(lit>=0&&trackMarks[lit])trackMarks[lit].classList.remove('lit');lit=index;if(index>=0&&trackMarks[index])trackMarks[index].classList.add('lit');if(beacon)beacon.dataset.pulse=kind==='.'?'dot':kind==='-'?'dash':'idle'}
function renderFinale(time,finale){
 if(trackMessage!=='ode-finale'){setPulse(-1,'');trackMessage='ode-finale';trackMarks=[];if(track){track.replaceChildren();const note=document.createElement('span');note.className='ode-finale-note';note.textContent='♪';track.append(note);track.dataset.message='ODE TO JOY';track.dataset.voice='concert-grand-organ';track.setAttribute('aria-label','Ode to Joy — Beethoven, piano and organ')}}
 const progress=Math.max(0,Math.min(1,(time-finale.start)/ODE_DURATION)),fade=time>finale.end?Math.max(0,1-(time-finale.end)/CYCLE_GAP):1,glow=(.14+.86*Math.sin(progress*Math.PI/2))*fade;
 if(beacon){beacon.dataset.pulse='finale';beacon.style.setProperty('--finale-glow',glow.toFixed(3))}
}
renderMorseTrack(MORSE_MESSAGES[0]);

let audioCtx=null,master=null,on=false,nodes=[],ambientGains=[],morseTimer=0,visualRAF=0,cycles=[],mutedByUser=false,leaving=false;
/* First message: original telegraph sine. Five remaining messages:
   individually voiced, synthesized instruments from the piano family. */
const pianoWaves=new WeakMap();
function pianoWave(ctx,voice){
 let waves=pianoWaves.get(ctx);if(!waves){waves=new Map();pianoWaves.set(ctx,waves)}
 if(waves.has(voice.key))return waves.get(voice.key);
 const imag=new Float32Array(voice.harmonics),real=new Float32Array(imag.length),wave=ctx.createPeriodicWave(real,imag);
 waves.set(voice.key,wave);return wave;
}
function originalMorseNote(ctx,gain,start,dur,voice){
 const o=ctx.createOscillator(),v=ctx.createGain();o.type='sine';o.frequency.value=voice.frequency;
 v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(.082,start+.008);v.gain.setValueAtTime(.082,start+Math.max(.01,dur-.012));v.gain.exponentialRampToValueAtTime(.0001,start+dur);
 o.connect(v).connect(gain);o.start(start);o.stop(start+dur+.025);
 o.onended=()=>{try{o.disconnect();v.disconnect()}catch(_e){}};
}
function pianoNote(ctx,gain,start,dur,voice){
 const o=ctx.createOscillator(),v=ctx.createGain(),filter=ctx.createBiquadFilter(),f=voice.frequency;
 o.setPeriodicWave(pianoWave(ctx,voice));o.frequency.value=f;
 const attack=voice.attack,decay=Math.min(voice.decay,dur*.45),release=Math.min(voice.release,dur*.23),peak=voice.peak,hold=peak*voice.hold;
 filter.type='lowpass';filter.Q.value=voice.q;filter.frequency.setValueAtTime(Math.min(8500,f*voice.brightness),start);
 filter.frequency.exponentialRampToValueAtTime(Math.min(4200,f*voice.damping),start+decay);
 v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(peak,start+attack);
 v.gain.exponentialRampToValueAtTime(hold,start+decay);v.gain.exponentialRampToValueAtTime(hold*.8,start+dur-release);v.gain.exponentialRampToValueAtTime(.0001,start+dur);
 o.connect(filter).connect(v).connect(gain);o.start(start);o.stop(start+dur+.025);
 o.onended=()=>{try{o.disconnect();filter.disconnect();v.disconnect()}catch(_e){}};
}
function organFinaleNote(ctx,gain,start,dur,midi){
 const o=ctx.createOscillator(),v=ctx.createGain(),voice={key:'ode-soft-organ',harmonics:[0,1,.13,.28,.07,.07,.025]};
 o.setPeriodicWave(pianoWave(ctx,voice));o.frequency.value=midiHz(midi);
 const peak=.019,attack=Math.min(.18,dur*.3),release=Math.min(.20,dur*.30);
 v.gain.setValueAtTime(.0001,start);v.gain.exponentialRampToValueAtTime(peak,start+attack);v.gain.setValueAtTime(peak,start+dur-release);v.gain.exponentialRampToValueAtTime(.0001,start+dur);
 o.connect(v).connect(gain);o.start(start);o.stop(start+dur+.025);o.onended=()=>{try{o.disconnect();v.disconnect()}catch(_e){}};
}
function scheduleFinale(ctx,gain,cycle){
 const finale=cycle.finale,piano=SIGNAL_VOICES[1];let beat=0;
 for(const [note,length] of ODE_MELODY){const duration=length*ODE_BEAT;const space=Math.min(.035,duration*.08);pianoNote(ctx,gain,finale.start+beat*ODE_BEAT,duration-space,{...piano,frequency:midiHz(note),peak:.105,hold:.55,release:.055});beat+=length}
 for(const chord of ODE_CHORDS)for(const note of chord.notes)organFinaleNote(ctx,gain,finale.start+chord.beat*ODE_BEAT,chord.beats*ODE_BEAT-.045,note);
 // Leave a genuine two-second breathing space before the musical theme and
 // keep the ambient drones out of the finale until the next broadcast.
 const last=cycle.entries[cycle.entries.length-1];for(const {param,level} of ambientGains){param.setValueAtTime(level,last.end-.035);param.linearRampToValueAtTime(0,last.end);param.setValueAtTime(0,cycle.end-.08);param.linearRampToValueAtTime(level,cycle.end)}
}
function queueCycle(start){
 const cycle=planMorseCycle(start),ctx=audioCtx,gain=master;
 cycle.entries.forEach((entry,index)=>{const voice=SIGNAL_VOICES[index];for(const mark of entry.message.marks){const noteStart=entry.start+mark.start,duration=mark.end-mark.start;if(voice.family==='telegraph')originalMorseNote(ctx,gain,noteStart,duration,voice);else pianoNote(ctx,gain,noteStart,duration,voice)}});
 scheduleFinale(ctx,gain,cycle);cycles.push(cycle);return cycle;
}
function pumpMorse(){
 clearTimeout(morseTimer);if(!on||!audioCtx||audioCtx.state!=='running')return;
 const now=audioCtx.currentTime;let last=cycles[cycles.length-1];
 if(!last||now>=last.end-.24){cycles=cycles.filter(c=>c.end>now-.1);last=queueCycle(last?Math.max(last.end,now+.14):now+.14)}
 morseTimer=setTimeout(pumpMorse,Math.max(60,(last.end-audioCtx.currentTime-.24)*1000));
}
function audibleTime(ctx){
 try{const stamp=ctx.getOutputTimestamp?.();if(stamp&&stamp.contextTime>0&&Number.isFinite(stamp.performanceTime)){return Math.max(0,Math.min(ctx.currentTime,stamp.contextTime+(performance.now()-stamp.performanceTime)/1000))}}catch(_e){}
 return ctx.currentTime;
}
function drawMorse(){
 if(!on||!audioCtx){visualRAF=0;setPulse(-1,'');return}
 if(audioCtx.state==='running'){
  const time=audibleTime(audioCtx);let entry=null,finale=null;
  for(const cycle of cycles){entry=cycle.entries.find(e=>time>=e.start&&time<e.until);if(entry)break;if(time>=cycle.finale.start&&time<cycle.finale.until){finale=cycle.finale;break}}
  if(entry){renderMorseTrack(entry.message);const elapsed=time-entry.start,index=entry.message.marks.findIndex(m=>elapsed>=m.start&&elapsed<m.end);setPulse(index,index>=0?entry.message.marks[index].kind:'')}
  else if(finale)renderFinale(time,finale);
  else{setPulse(-1,'');if(beacon)beacon.dataset.pulse='idle'}
 }else{setPulse(-1,'');if(beacon)beacon.dataset.pulse='idle'}
 visualRAF=requestAnimationFrame(drawMorse);
}
function syncSoundState(){
 const running=Boolean(on&&audioCtx&&audioCtx.state==='running');sound.classList.toggle('on',running);sound.setAttribute('aria-pressed',String(running));
 if(!running){clearTimeout(morseTimer);setPulse(-1,'');return}
 pumpMorse();if(!visualRAF)visualRAF=requestAnimationFrame(drawMorse);
}
function startAmbient(force=false){
 if(force)mutedByUser=false;if(mutedByUser||leaving)return;
 if(on&&audioCtx){if(audioCtx.state!=='running')audioCtx.resume().then(syncSoundState).catch(()=>{});return}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 try{
  const ctx=new AC();audioCtx=ctx;master=ctx.createGain();master.gain.value=.0001;master.connect(ctx.destination);
  const low=ctx.createOscillator(),lg=ctx.createGain(),fifth=ctx.createOscillator(),fg=ctx.createGain();
  low.type='sine';low.frequency.value=43;lg.gain.value=.014;fifth.type='sine';fifth.frequency.value=64.5;fg.gain.value=.003;
  low.connect(lg).connect(master);fifth.connect(fg).connect(master);low.start();fifth.start();
  master.gain.exponentialRampToValueAtTime(.92,ctx.currentTime+.075);nodes=[low,fifth];ambientGains=[{param:lg.gain,level:.014},{param:fg.gain,level:.003}];on=true;cycles=[];renderMorseTrack(MORSE_MESSAGES[0]);
  ctx.onstatechange=()=>{if(ctx===audioCtx)syncSoundState()};
  syncSoundState();if(ctx.state!=='running')ctx.resume().then(()=>{if(ctx===audioCtx)syncSoundState()}).catch(()=>{});
 }catch(_e){on=false;sound.classList.remove('on');sound.setAttribute('aria-pressed','false')}
}
function stopAmbient(){
 clearTimeout(morseTimer);if(visualRAF)cancelAnimationFrame(visualRAF);visualRAF=0;
 const ctx=audioCtx,gain=master,oldNodes=nodes;on=false;audioCtx=null;master=null;nodes=[];ambientGains=[];cycles=[];
 sound.classList.remove('on');sound.setAttribute('aria-pressed','false');setPulse(-1,'');renderMorseTrack(MORSE_MESSAGES[0]);
 if(!ctx)return;ctx.onstatechange=null;
 function closeOld(){oldNodes.forEach(n=>{try{n.stop()}catch(_e){}});try{ctx.close().catch(()=>{})}catch(_e){}}
 if(ctx.state==='running'&&gain){try{gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setValueAtTime(Math.max(.0001,gain.gain.value),ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.12);setTimeout(closeOld,150)}catch(_e){closeOld()}}else closeOld();
}
sound.addEventListener('click',e=>{e.stopPropagation();rememberPoint(e);if(on&&audioCtx?.state==='running'){mutedByUser=true;stopAmbient()}else startAmbient(true)});
function rememberPoint(e){if(e&&Number.isFinite(e.clientX))lastPoint={x:e.clientX,y:e.clientY}}
function activateSignal(e){if(e)rememberPoint(e);if(!mutedByUser&&!leaving)startAmbient()}
// Preserve the browser's autoplay policy; if blocked, interaction starts audio.
setTimeout(()=>startAmbient(),80);
document.addEventListener('pointermove',activateSignal,{once:true,passive:true});
document.addEventListener('mousemove',activateSignal,{once:true,passive:true});
document.addEventListener('pointerdown',e=>{if(e.target!==sound)activateSignal(e)},{once:true,passive:true});
document.addEventListener('touchstart',e=>{if(e.target!==sound)activateSignal(e)},{once:true,passive:true});
document.addEventListener('keydown',e=>{if(e.target!==sound)activateSignal(e)},{once:true});
addEventListener('pagehide',()=>{leaving=true;stopAmbient()});
function cross(e){rememberPoint(e);persistLang(lang,false);leaving=true;stopAmbient();clarity=1;statusA.textContent=L[lang].acq;statusB.textContent=L[lang].mem;const px=(lastPoint.x/innerWidth*100).toFixed(2),py=(lastPoint.y/innerHeight*100).toFixed(2);try{sessionStorage.setItem('luxdot.entry.point',JSON.stringify({x:px,y:py}))}catch{}burst.style.setProperty('--bx',lastPoint.x+'px');burst.style.setProperty('--by',lastPoint.y+'px');burst.classList.remove('go');void burst.offsetWidth;burst.classList.add('go');document.documentElement.style.setProperty('--crt-x',lastPoint.x+'px');document.documentElement.style.setProperty('--crt-y',lastPoint.y+'px');document.body.classList.add('crt-out');const path=window.LuxDotAgeGate?.getPath()==='kids'?'kids-galaxy.html':'home.html';setTimeout(()=>location.href=path+'?lang='+encodeURIComponent(lang),760)}enter.addEventListener('click',cross);
})();
