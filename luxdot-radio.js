
(()=>{
'use strict';
if(window.top!==window.self)return;
const SCRIPT_URL=(()=>{try{return new URL(document.currentScript?.src||'luxdot-radio.js',location.href)}catch(e){return new URL('luxdot-radio.js',location.href)}})();
const ROOT_URL=new URL('./',SCRIPT_URL);
const asset=path=>new URL(path,ROOT_URL).href;
const STATE_KEY='luxdot.radio.liveState.v2', FAIL_KEY='luxdot.radio.failedSources.v2';
const failed=new Set(JSON.parse(sessionStorage.getItem(FAIL_KEY)||'[]'));
const commonsFile=n=>'https://commons.wikimedia.org/wiki/Special:Redirect/file/'+encodeURIComponent(n).replace(/%2F/g,'/');
const TZ='Europe/Amsterdam';
const audio=new Audio(); audio.id='luxdot-radio-audio'; audio.hidden=true; audio.preload='none'; audio.muted=false; audio.volume=1; audio.removeAttribute('crossorigin');
// A newly opened or reloaded tab starts silent. Internal navigation retains
// this single top-level engine and its explicitly chosen listening state.
let userOn=false, current=null, sacredLock=false, identBusy=false, prayerBusy=false;
localStorage.setItem('luxdot.radio.on','0');
let manualId=null, activeSeasonKey=null, statusMessage='', consecutiveErrors=0,lastErrorAt=0,loadToken=0,sourceTimer=null;
let prayerTimes=null, prayerDate='', prayerRequest=null,lastPrayerKey='', lastIdentKey='';

const LOCAL_FALLBACK={id:'luxdot-fallback',title:'نقطة نور · سرير صوتي احتياطي',artist:'LuxDot generated audio',kind:'music',tags:['quiet','ambient','arab-quiet','quiet-world','world-window','instrumental'],duration:180,url:asset('assets/audio/system/point-of-light-fallback.wav'),license:'LuxDot original generated audio'};
const CATALOG=[
 LOCAL_FALLBACK,
 {id:'quran-fatiha',title:'سورة الفاتحة',artist:'محمد صديق المنشاوي',kind:'sacred',tags:['quran-selected'],duration:52,url:commonsFile('Sura Minshawi 1.ogg'),license:'Public domain'},
 {id:'quran-yusuf',title:'سورة يوسف',artist:'محمد صديق المنشاوي',kind:'sacred',tags:['quran-selected'],duration:2701,url:commonsFile('Sura Minshawi 12.ogg'),license:'Public domain'},
 {id:'quran-ibrahim',title:'سورة إبراهيم',artist:'محمد صديق المنشاوي',kind:'sacred',tags:['quran-selected'],duration:1118,url:commonsFile('Sura Minshawi 14.ogg'),license:'Public domain'},
 {id:'oud',title:'عود عربي',artist:'Houssem Bettaibi',kind:'music',tags:['oud','arab-quiet','instrumental','quiet'],duration:50,url:commonsFile('OUD.ogg'),license:'CC BY-SA 3.0 · composition rights not confirmed',broadcast:false},
 {id:'muwashah-musili',title:'للعاشق في الهوى دلائل · موشح',artist:'أحمد عبد القادر الموصلي',kind:'music',tags:['muwashshah','muwashah-classic','andalusian-night','arab-classic','maqam'],duration:203,url:commonsFile('Ahmed al-Musili, Muwashah 02.ogg'),license:'Public domain'},
 {id:'lamma-bada',title:'لما بدا يتثنى · موشح',artist:'الشيخ سيد الصفتي',kind:'music',tags:['muwashshah','muwashah-classic','andalusian-night','arab-classic','halab-night'],duration:210,url:commonsFile('Muwashah lamma bada yatathanna.OGG'),license:'Public domain'},
 {id:'andalusi-free',title:'أندلسيات · مادة أرشيفية كلامية',artist:'Anass Sedrati',kind:'spoken',tags:['archive','andalusian-spoken'],duration:81,url:commonsFile('أوديو أندلسي.ogg'),license:'CC BY-SA 4.0',broadcast:false},
 {id:'persia',title:'Baiaty · Chiraz · Rast',artist:'Traditional Persian music',kind:'music',tags:['persian','quiet-world'],duration:183,url:commonsFile('Baiaty Chiraz Rast .ogg'),license:'Public domain'},
 {id:'bach-air',title:'Air · BWV 1068',artist:'J. S. Bach',kind:'music',tags:['symphonic','quiet-world'],duration:260,url:commonsFile('Air (Bach).ogg'),license:'Public domain'},
 {id:'samai-hijaz-kurdi',title:'سماعي حجاز كار كردي · 1926',artist:'Chahadé Saadé',kind:'music',tags:['samaai','oud','arab-classic','andalusian-night','halab-night','instrumental'],duration:212,url:commonsFile('Samaii Hijaz Kar Kurdi (c. 1926).ogg'),license:'Public domain'},
 {id:'maqam-sika-1931',title:'مقام سيكاه · تسجيل 1931',artist:'Traditional Egyptian ensemble',kind:'music',tags:['maqam','arab-classic','andalusian-night','halab-night','quiet-world'],duration:201,url:commonsFile('Art-song Maqam Sika (1931).ogg'),license:'Public domain'},
 {id:'maqam-hijaz-1',title:'بشرف مقام حجاز · الجزء الأول',artist:'Traditional Egyptian music',kind:'music',tags:['maqam','arab-classic','andalusian-night','halab-night','instrumental'],duration:218,url:commonsFile('Baschrav Kuzum Maqam Hijaz part 1 (1931).ogg'),license:'Public domain'},
 {id:'maqam-hijaz-2',title:'بشرف مقام حجاز · الجزء الثاني',artist:'Traditional Egyptian music',kind:'music',tags:['maqam','arab-classic','andalusian-night','halab-night','instrumental'],duration:210,url:commonsFile('Baschrav Kuzum Maqam Hijaz part 2 (1931).ogg'),license:'Public domain'},
 {id:'maqam-mezmum',title:'مقام مزموم · تونس 1931',artist:'Traditional Tunisian music',kind:'music',tags:['maqam','quiet-world','andalusian-night','world-window'],duration:166,url:commonsFile('Art-song Maqam Mezmum (1931).ogg'),license:'Public domain'},
 {id:'dervishes-dil',title:'إنشاد دراويش · مقام ديل',artist:'Traditional Tunisian music',kind:'spiritual',tags:['spiritual','mawlid','halab-night','world-window'],duration:166,url:commonsFile('Song of the Dervishes Maqam Dil (1931).ogg'),license:'Public domain'},
 {id:'memory-heal-world',title:'Heal the World · ذاكرة إنسانية',artist:'Memory library',kind:'memory',tags:['memory','children','world-window'],duration:382,url:asset('assets/audio/memorial/heal-the-world.mp3'),license:'User-supplied; publication rights to be confirmed'},
 {id:'memory-one-day',title:'One Day · ذاكرة إنسانية',artist:'Memory library',kind:'memory',tags:['memory','children','world-window'],duration:213,url:asset('assets/audio/memorial/one-day.mp3'),license:'User-supplied; publication rights to be confirmed'},
 {id:'memory-julia',title:'غابت شمس الحق · ذاكرة سورية',artist:'Julia / memory library',kind:'memory',tags:['memory','sham','arab-classic'],duration:314,url:asset('assets/audio/memorial/julia-ghabat-shams-alhaq.mp3'),license:'User-supplied; publication rights to be confirmed'},
 {id:'memory-not-alone',title:'You’re Not Alone Syria · ذاكرة سورية',artist:'Memory library',kind:'memory',tags:['memory','sham','children'],duration:359,url:asset('assets/audio/memorial/youre-not-alone-syria.mp3'),license:'User-supplied; publication rights to be confirmed'},
 {id:'gamelan',title:'Gamelan Anklung',artist:'Traditional ensemble',kind:'music',tags:['world-window','quiet-world'],duration:177,url:commonsFile('Gamelan Anklung Berong Pengetjet (1931).ogg'),license:'Public domain'},
 {id:'qawwali',title:'Sohini Qawwali',artist:'Imdad Khan',kind:'spiritual',tags:['spiritual','mawlid','world-window'],duration:185,url:commonsFile('Sohini Qawwali.ogg'),license:'Public domain'},
 {id:'syriac',title:'Abun d-bashmayo · الصلاة الربانية',artist:'Western Syriac rite',kind:'sacred',tags:['spiritual','world-window'],duration:80,url:commonsFile('Abunbshmayo.ogg'),license:'CC0 1.0'},
 {id:'jewish-adon',title:'Adon Olam · אדון עולם',artist:'Gershon Sirota',kind:'sacred',tags:['spiritual','world-window'],duration:212,url:commonsFile('Adoin oilom (1903).ogg'),license:'Public domain'},
 {id:'gregorian',title:'Veni Sancte Spiritus',artist:'Gregorian chant',kind:'sacred',tags:['spiritual','world-window'],duration:157,url:commonsFile('Veni.sancte.spiritus.ogg'),license:'Public domain'},
 {id:'heartbeat',title:'Heartbeat · A Song for Syria',artist:'Syrian children / UNICEF project',kind:'children',tags:['children','memory'],duration:222,url:asset('assets/audio/memorial/heartbeat-song-for-syria.mp3'),license:'User-supplied; publication rights to be confirmed'},
 {id:'sarkha',title:'صرخة · رسالة طفل لاجئ',artist:'Provisional identification',kind:'children',tags:['children','memory','short-story'],duration:393,url:asset('assets/audio/memorial/sarkha-child-refugee.mp3'),license:'User-supplied; publication rights to be confirmed'}
];

// Season of Light · source recordings are streamed unmodified.
const cc0='https://creativecommons.org/publicdomain/zero/1.0/', by3='https://creativecommons.org/licenses/by/3.0/', sa4='https://creativecommons.org/licenses/by-sa/4.0/';
const sourcePage=n=>'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(n.replace(/ /g,'_'));
function seasonalRecording(id,title,artist,file,duration,license,licenseUrl,kind='sacred'){
 return {id,title,artist,kind,tags:['season-2026'],duration,url:commonsFile(file),source:sourcePage(file),license,licenseUrl,seasonOnly:true};
}
const SEASON_TRACKS=[
 seasonalRecording('season-fatiha','سورة الفاتحة · Al-Fatiha','Ibrahimmusa4','AlFātihatulKitāb.ogg',60,'CC0 1.0',cc0),
 seasonalRecording('season-fath','سورة الفتح · Al-Fath','Aaqib Azeez / Atcovi','Chapter 48, Al-Fath (Murattal) - Recitation of the Holy Qur\'an.mp3',849,'CC0 1.0',cc0),
 seasonalRecording('season-adon','Adon Olam · אדון עולם','Gershon Sirota (1903)','Adoin oilom (1903).ogg',212,'Public domain (recording)',null),
 seasonalRecording('season-rorate','Rorate · الأحد الرابع للمجيء','Membeth','Rorate.ogg',62,'Public domain (author dedication)',null),
 seasonalRecording('season-advent','Come, thou Redeemer of the earth','St. Paul’s Episcopal Church, Indianapolis','Come, thou redeemer of the earth.ogg',181,'CC0 1.0',cc0),
 seasonalRecording('season-syriac','أبون دبشمايو · ܐܒܘܢ ܕܒܫܡܝܐ','PaddyMacConghaile','Abunbshmayo.ogg',80,'CC0 1.0',cc0),
 seasonalRecording('season-silent-voice','Silent Night · ليلة هادئة','Catharine Eastman / LibriVox','Silent Night Librivox 2009.ogg',163,'CC0 1.0',cc0),
 seasonalRecording('season-silent-piano','Silent Night · Piano','Kevin MacLeod (incompetech.com)','Silent Night (ISRC USUAN1100075).mp3',131,'CC BY 3.0',by3,'music'),
 seasonalRecording('season-joy','Joy to the World','Richard MS Irwin / Hymns Without Words','HWW Joy To The World.ogg',91,'CC BY-SA 2.5','https://creativecommons.org/licenses/by-sa/2.5/'),
 seasonalRecording('season-koleda','Narodil se Kristus Pán · Czech carol','Pavel Fric','Koleda Narodil se Kristus Pán.ogg',32,'CC BY-SA 4.0',sa4),
 seasonalRecording('season-gita','Bhagavad Gita · الفصل الأول','Soorya Hebbar','Bhagavadgita-1st Chapter.wav',351,'CC BY-SA 4.0',sa4),
 seasonalRecording('season-ganapati','Ganapathi Suktha · Mantra Manjusha','VedadhayanaGosthi','03-GANAPATHI SUKTHA-MANTRA MANJUSHA.ogg',179,'CC BY 3.0',by3)
];
CATALOG.push(...SEASON_TRACKS);
const MUSIC_LIBRARY=[{"id":"beethoven-5-1","title":"بيتهوفن · السيمفونية الخامسة · I allegro con brio","artist":"Ludwig van Beethoven / Skidmore College Orchestra · Musopen","file":"Ludwig van Beethoven - symphony no. 5 in c minor, op. 67 - i. allegro con brio.ogg","duration":500,"license":"Public domain","category":"symphony","tags":["symphonic","classical"],"work":"beethoven-5","movement":1},{"id":"beethoven-5-2","title":"بيتهوفن · السيمفونية الخامسة · II andante con moto","artist":"Ludwig van Beethoven / Skidmore College Orchestra · Musopen","file":"Ludwig van Beethoven - symphony no. 5 in c minor, op. 67 - ii. andante con moto.ogg","duration":599,"license":"Public domain","category":"symphony","tags":["symphonic","classical"],"work":"beethoven-5","movement":2},{"id":"beethoven-5-3","title":"بيتهوفن · السيمفونية الخامسة · III allegro","artist":"Ludwig van Beethoven / Skidmore College Orchestra · Musopen","file":"Ludwig van Beethoven - symphony no. 5 in c minor, op. 67 - iii. allegro.ogg","duration":336,"license":"Public domain","category":"symphony","tags":["symphonic","classical"],"work":"beethoven-5","movement":3},{"id":"beethoven-5-4","title":"بيتهوفن · السيمفونية الخامسة · IV allegro","artist":"Ludwig van Beethoven / Skidmore College Orchestra · Musopen","file":"Ludwig van Beethoven - symphony no. 5 in c minor, op. 67 - iv. allegro.ogg","duration":707,"license":"Public domain","category":"symphony","tags":["symphonic","classical"],"work":"beethoven-5","movement":4},{"id":"tchai-5-12","title":"تشايكوفسكي · السيمفونية الخامسة · I–II","artist":"Pyotr Ilyich Tchaikovsky / Royal Concertgebouw Orchestra · Paul van Kempen (1951)","file":"Tchaikovsky - Symphony No.5, E minor, Op.64 - van Kempen - I Andante II Andante.ogg","duration":1337,"license":"Public domain","category":"symphony","tags":["symphonic","classical"],"work":"tchai-5","movement":1},{"id":"tchai-5-34","title":"تشايكوفسكي · السيمفونية الخامسة · III–IV","artist":"Pyotr Ilyich Tchaikovsky / Royal Concertgebouw Orchestra · Paul van Kempen (1951)","file":"Tchaikovsky - Symphony No.5, E minor, Op.64 - van Kempen - III Allegro IV Andante.ogg","duration":1261,"license":"Public domain","category":"symphony","tags":["symphonic","classical"],"work":"tchai-5","movement":2},{"id":"vivaldi-spring-1","title":"فيفالدي · الربيع · 1. Allegro","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 1 Spring mvt 1 Allegro - John Harrison violin.oga","duration":215,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":1},{"id":"vivaldi-spring-2","title":"فيفالدي · الربيع · 2. Largo","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 1 Spring mvt 2 Largo - John Harrison violin.oga","duration":172,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":2},{"id":"vivaldi-spring-3","title":"فيفالدي · الربيع · 3. Allegro","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 1 Spring mvt 3 Allegro - John Harrison violin.oga","duration":244,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":3},{"id":"vivaldi-summer-1","title":"فيفالدي · الصيف · 1. Allegro non molto","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 2 Summer mvt 1 Allegro non molto - John Harrison violin.oga","duration":302,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":4},{"id":"vivaldi-summer-2","title":"فيفالدي · الصيف · 2. Adagio","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 2 Summer mvt 2 Adagio - John Harrison violin.oga","duration":108,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":5},{"id":"vivaldi-summer-3","title":"فيفالدي · الصيف · 3. Presto","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 2 Summer mvt 3 Presto - John Harrison violin.oga","duration":159,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":6},{"id":"vivaldi-autumn-1","title":"فيفالدي · الخريف · 1. Allegro","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 3 Autumn mvt 1 Allegro - John Harrison violin.oga","duration":304,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":7},{"id":"vivaldi-autumn-2","title":"فيفالدي · الخريف · 2. Adagio molto","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 3 Autumn mvt 2 Adagio molto - John Harrison violin.oga","duration":153,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":8},{"id":"vivaldi-autumn-3","title":"فيفالدي · الخريف · 3. Allegro","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 3 Autumn mvt 3 Allegro - John Harrison violin.oga","duration":201,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":9},{"id":"vivaldi-winter-1","title":"فيفالدي · الشتاء · 1. Allegro non molto","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"Vivaldi - Four Seasons 4 Winter mvt 1 Allegro non molto - John Harrison violin.oga","duration":209,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":10},{"id":"vivaldi-winter-2","title":"فيفالدي · الشتاء · 2. Largo","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"11 - Vivaldi Winter mvt 2 Largo - John Harrison violin.ogg","duration":132,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":11},{"id":"vivaldi-winter-3","title":"فيفالدي · الشتاء · 3. Allegro","artist":"Antonio Vivaldi / John Harrison (violin), Robert Turizziani (conductor), Wichita State University Chamber Players (2000)","file":"12 - Vivaldi Winter mvt 3 Allegro - John Harrison violin.ogg","duration":193,"license":"CC BY-SA 4.0","category":"concerto","tags":["classical","symphonic"],"work":"vivaldi-four-seasons","movement":12},{"id":"chopin-nocturne-9-1","title":"شوبان · نوكتورن Op. 9 No. 1","artist":"Frédéric Chopin / Patrizia Prati (2015)","file":"Fryderyk Chopin - Nocturne op. 9 n.1 b-moll - Patrizia Prati.ogg","duration":393,"license":"CC BY-SA 4.0","category":"piano","tags":["piano","quiet-world","instrumental","classical"],"work":null,"movement":null},{"id":"chopin-nocturne-9-2","title":"شوبان · نوكتورن Op. 9 No. 2","artist":"Frédéric Chopin / Patrizia Prati (2015)","file":"Fryderyk Chopin - Nocturne op. 9 n.2 Es-dur - Patrizia Prati.ogg","duration":302,"license":"CC BY-SA 4.0","category":"piano","tags":["piano","quiet-world","instrumental","classical"],"work":null,"movement":null},{"id":"chopin-nocturne-9-3","title":"شوبان · نوكتورن Op. 9 No. 3","artist":"Frédéric Chopin / Patrizia Prati (2015)","file":"Fryderyk Chopin - Nocturne op. 9 n.3 H-dur - Patrizia Prati.ogg","duration":369,"license":"CC BY-SA 4.0","category":"piano","tags":["piano","quiet-world","instrumental","classical"],"work":null,"movement":null},{"id":"song-munira-1914","title":"الدهر قطع أوصالي · 1914","artist":"Munira al-Mahdiyya / منيرة المهدية","file":"Aldahre Kata Awsali (c. 1914).ogg","duration":190,"license":"Public domain","category":"song","tags":["song","arab-classic","sham","world-window"],"work":null,"movement":null},{"id":"song-scarborough","title":"Scarborough Fair · أغنية إنجليزية تراثية","artist":"Makemi · English traditional","file":"Scarborough Fair.ogg","duration":168,"license":"CC BY-SA 3.0","category":"song","tags":["song","world-window"],"work":null,"movement":null},{"id":"song-kismad","title":"A Frail Little Bird · أغنية مجرية","artist":"Dorottya Iszak / Attila Szervác","file":"Kismad.ogg","duration":72,"license":"CC BY-SA 4.0","category":"song","tags":["song","world-window"],"work":null,"movement":null},{"id":"song-swedish-garden","title":"Uti vår hage · غناء سويدي كورالي","artist":"Harmonica choir / Sofie Sigrinn","file":"Uti vår hage.ogg","duration":117,"license":"CC BY-SA 4.0","category":"song","tags":["song","world-window"],"work":null,"movement":null},{"id":"song-auld-lang-syne","title":"Auld Lang Syne · أيام مضت","artist":"Nelly Melba (1905) / Robert Burns, traditional","file":"Auld Lang Syne - Nelly Melba (1905).ogg","duration":205,"license":"Public domain","category":"song","tags":["song","world-window"],"work":null,"movement":null},{"id":"song-chinese-1920","title":"Yu Wang Tan Ming · تراث صيني","artist":"Jianhong He (c. 1920)","file":"Yu Wang Tan Ming (c. 1920).ogg","duration":179,"license":"Public domain","category":"song","tags":["song","world-window"],"work":null,"movement":null},{"id":"song-tirol","title":"Wann i morgens früh aufsteh · تراث تيرولي","artist":"Agnes Palmisano Trio (2025)","file":"Agnes Palmisano Trio – Wann i morgens früh aufsteh (Tiroler Volkslied nach Beethoven) Live 2025.ogg","duration":150,"license":"CC BY-SA 4.0","category":"song","tags":["song","world-window"],"work":null,"movement":null},{"id":"song-cucaracha","title":"La Cucaracha · المقطع التراثي","artist":"Kenmayer (mix), Sean Buss (guitar), Elisa (voice)","file":"La Cucaracha.ogg","duration":43,"license":"CC BY-SA 3.0","category":"song","tags":["song","world-window"],"work":null,"movement":null},{"id":"instrumental-santa-lucia","title":"Santa Lucia · لحن نابولي","artist":"Erik Damskier / traditional","file":"Santa Lucia.ogg","duration":66,"license":"CC BY-SA 3.0","category":"instrumental","tags":["instrumental","quiet-world","world-window"],"work":null,"movement":null},{"id":"instrumental-skye","title":"The Skye Boat Song · لحن اسكتلندي","artist":"Jules Grandgagnage / traditional","file":"The skye boat song.ogg","duration":81,"license":"CC BY-SA 4.0","category":"instrumental","tags":["instrumental","quiet-world","world-window"],"work":null,"movement":null}].map(({file,...t})=>({...t,kind:'music',url:commonsFile(file),source:sourcePage(file),licenseUrl:t.license==='CC BY-SA 4.0'?sa4:t.license==='CC BY-SA 3.0'?'https://creativecommons.org/licenses/by-sa/3.0/':null}));
const WORLD_MUSIC=[{"id":"jazz-cool-vibes","title":"Cool Vibes · جاز الفيبرفون","artist":"Kevin MacLeod (incompetech.com)","file":"Cool Vibes (ISRC USUAN1100863).mp3","duration":218,"license":"CC BY 3.0","category":"jazz","tags":["jazz","quiet","quiet-world","instrumental","world-window","east-jazz-mix"]},{"id":"jazz-brunch","title":"Jazz Brunch · جاز صباحي","artist":"Kevin MacLeod (incompetech.com)","file":"Jazz Brunch (ISRC USUAN1700074).mp3","duration":323,"license":"CC BY 3.0","category":"jazz","tags":["jazz","quiet","quiet-world","instrumental","world-window","east-jazz-mix"]},{"id":"jazz-docks","title":"Night on the Docks · بيانو جاز","artist":"Kevin MacLeod (incompetech.com)","file":"Night on the Docks - Piano (ISRC USUAN1100135).mp3","duration":174,"license":"CC BY 3.0","category":"jazz","tags":["jazz","quiet","quiet-world","instrumental","world-window","east-jazz-mix","piano"]},{"id":"jazz-kool-kats","title":"Kool Kats · جاز","artist":"Kevin MacLeod (incompetech.com)","file":"Kool Kats (MacLeod, Kevin) (ISRC USUAN1100601).oga","duration":201,"license":"CC BY 3.0","category":"jazz","tags":["jazz","quiet","quiet-world","instrumental","world-window","east-jazz-mix"]},{"id":"blues-porch","title":"Porch Blues · غيتار وهارمونيكا","artist":"Kevin MacLeod (incompetech.com)","file":"Porch Blues (ISRC USUAN1100108).mp3","duration":116,"license":"CC BY 3.0","category":"blues","tags":["blues","world-window","quiet-world","guitar","instrumental","east-jazz-mix"]},{"id":"turku-kurdish","title":"Variations on a Kurdish Theme · تنويعات كردية","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 09 - Variations On A Kurdish Theme.ogg","duration":778,"license":"CC BY 4.0","category":"kurdish","tags":["kurdish","world-window","quiet-world","instrumental","east-jazz-mix","oriental","silk-road"]},{"id":"turku-uskudar","title":"Üsküdar’a Gider İken · فلكلور تركي","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 01 - -Uskudara Gideriken.ogg","duration":193,"license":"CC BY 4.0","category":"turkish","tags":["turkish","world-window","quiet-world","instrumental","east-jazz-mix","oriental","silk-road"]},{"id":"turku-agri","title":"Ağrı Dağından Uçtum","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 02 - -Agri Dagindan Uctum.ogg","duration":247,"license":"CC BY 4.0","category":"turkish","tags":["turkish","world-window","quiet-world","instrumental","east-jazz-mix","oriental","silk-road"]},{"id":"turku-anadolu","title":"Anadolu Kavağı","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 04 - -Anadolu Kavagi.ogg","duration":298,"license":"CC BY 4.0","category":"turkish","tags":["turkish","world-window","quiet-world","instrumental","east-jazz-mix","oriental","silk-road"]},{"id":"turku-bir-demet","title":"Bir Demet Yasemen","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 14 - -Bir Demet Yasemen.ogg","duration":491,"license":"CC BY 4.0","category":"turkish","tags":["turkish","world-window","quiet-world","instrumental","east-jazz-mix","oriental","silk-road"]},{"id":"turku-ah-bir","title":"Ah Bir Ateş Ver","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 11 - -Ah Bir Atas Ver.ogg","duration":169,"license":"CC BY 4.0","category":"turkish","tags":["turkish","world-window","quiet-world","instrumental","east-jazz-mix","oriental","silk-road"]},{"id":"turku-yesilim","title":"Yeşilim","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 08 - -Yesilim.ogg","duration":93,"license":"CC BY 4.0","category":"turkish","tags":["turkish","world-window","quiet-world","instrumental","east-jazz-mix","oriental","silk-road"]},{"id":"turku-sheydaii","title":"Sheydaii · موسيقى طريق الحرير","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 01 - -Sheydaii.ogg","duration":199,"license":"CC BY 4.0","category":"silk-road","tags":["silk-road","world-window","quiet-world","instrumental","east-jazz-mix","oriental"]},{"id":"turku-shab","title":"Shab Ayum · موسيقى طريق الحرير","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 07 - -Shab Ayum.ogg","duration":423,"license":"CC BY 4.0","category":"silk-road","tags":["silk-road","world-window","quiet-world","instrumental","east-jazz-mix","oriental"]},{"id":"turku-asmar","title":"Mastoom / Asmar Asmar · طريق الحرير","artist":"Turku, Nomads of the Silk Road · Free Music Archive","file":"Turku Nomads of the Silk Road - 03 - Mastoom Mastoom Asmar Asmar.ogg","duration":242,"license":"CC BY 4.0","category":"silk-road","tags":["silk-road","world-window","quiet-world","instrumental","east-jazz-mix","oriental"]},{"id":"oud-jordan-1","title":"عود منفرد · أداء 1","artist":"Andy R. Jordan","file":"Oud music by Andy R. Jordan 1V2 long.mp3","duration":68,"license":"CC BY-SA 3.0","category":"oud","tags":["oud","world-window","quiet-world","instrumental","east-jazz-mix","oriental","arab-quiet","maqam"]},{"id":"oud-jordan-2","title":"عود منفرد · أداء 2","artist":"Andy R. Jordan","file":"Oud music by Andy R. Jordan 2v2.mp3","duration":63,"license":"CC BY-SA 3.0","category":"oud","tags":["oud","world-window","quiet-world","instrumental","east-jazz-mix","oriental","arab-quiet","maqam"]},{"id":"persian-segah","title":"دستگاه سيگاه · ارتجال سه تار","artist":"Leyth","file":"Segah-Setar.ogg","duration":45,"license":"CC BY-SA 3.0","category":"persian","tags":["persian","world-window","quiet-world","instrumental","east-jazz-mix","oriental","quiet"]},{"id":"world-santur-bazaar","title":"Mystery Bazaar · سنطور وموسيقى مستوحاة من الشرق","artist":"Kevin MacLeod (incompetech.com)","file":"Mystery Bazaar (ISRC USUAN1700005).mp3","duration":158,"license":"CC BY 4.0","category":"world","tags":["world","world-window","quiet-world","instrumental","east-jazz-mix","oriental","santur","quiet"]},{"id":"harp-breton","title":"Ar c’hraoñv kelvez · أغنية بريتونية مع القيثارة","artist":"Agnès Dauneau / Nolwenn Philippe · Centre Breton d’Art Populaire","file":"Chant harpe ar c'hraoñv kelvez - plouider.ogg","duration":162,"license":"CC BY-SA 3.0","category":"harp","tags":["harp","quiet-world","world-window","quiet"]},{"id":"harp-celtic","title":"Celtic Impulse · قيثارة وموسيقى سلتية (آلات رقمية)","artist":"Kevin MacLeod (incompetech.com)","file":"Celtic Impulse (MacLeod, Kevin) (ISRC USUAN1100297).oga","duration":158,"license":"CC BY 3.0","category":"harp","tags":["harp","quiet-world","world-window","instrumental"]},{"id":"guitar-tarrega","title":"Gran Vals · فرانسيسكو تاريغا (إعادة رقمية)","artist":"Francisco Tárrega / Joni Ikäläinen","file":"Francisco Tárrega - Gran Vals.ogg","duration":182,"license":"CC0 1.0","category":"guitar","tags":["guitar","classical","quiet-world","world-window","instrumental"]},{"id":"piano-debussy","title":"Clair de lune · ضوء القمر","artist":"Claude Debussy / Laurens Goedhart","file":"Clair de lune (Claude Debussy) Suite bergamasque.ogg","duration":304,"license":"CC BY 3.0","category":"piano","tags":["piano","classical","quiet","quiet-world","world-window","instrumental"]},{"id":"piano-satie-1","title":"Gymnopédie No. 1 · إريك ساتي","artist":"Erik Satie / Kevin MacLeod (incompetech.com)","file":"Kevin MacLeod - Erik Satie Gymnopedie No 1.ogg","duration":187,"license":"CC BY 3.0","category":"piano","tags":["piano","classical","quiet","quiet-world","instrumental"]},{"id":"piano-satie-2","title":"Gymnopédie No. 2 · إريك ساتي","artist":"Erik Satie / Kevin MacLeod (incompetech.com)","file":"Kevin MacLeod - Erik Satie Gymnopedie No 2.ogg","duration":159,"license":"CC BY 3.0","category":"piano","tags":["piano","classical","quiet","quiet-world","instrumental"]},{"id":"cello-bach","title":"باخ · متتالية التشيلو الأولى · Prelude","artist":"J. S. Bach / Darrell Jacobi","file":"IMSLP173147-PMLP164349-Bach BWV1007 CelloSuite1 01 darjac.ogg","duration":174,"license":"CC BY 3.0","category":"cello","tags":["cello","classical","quiet","quiet-world","world-window","instrumental"]},{"id":"mozart-night-1","title":"موزارت · Eine kleine Nachtmusik · Allegro","artist":"W. A. Mozart / European Archive · Musopen","file":"Mozart K525 Serenade in G Major 1 - Allegro.ogg","duration":253,"license":"Public domain (Musopen)","category":"classical","tags":["classical","symphonic","quiet-world","instrumental"],"work":"mozart-night","movement":1},{"id":"mozart-night-2","title":"موزارت · Eine kleine Nachtmusik · Romance","artist":"W. A. Mozart / European Archive · Musopen","file":"Mozart K525 Serenade in G Major 2 - Romance.ogg","duration":266,"license":"Public domain (Musopen)","category":"classical","tags":["classical","symphonic","quiet-world","instrumental"],"work":"mozart-night","movement":2},{"id":"mozart-night-3","title":"موزارت · Eine kleine Nachtmusik · Minuet","artist":"W. A. Mozart / European Archive · Musopen","file":"Mozart K525 Serenade in G Major 3 - Minuet.ogg","duration":123,"license":"Public domain (Musopen)","category":"classical","tags":["classical","symphonic","quiet-world","instrumental"],"work":"mozart-night","movement":3},{"id":"mozart-night-4","title":"موزارت · Eine kleine Nachtmusik · Rondo","artist":"W. A. Mozart / European Archive · Musopen","file":"Mozart K525 Serenade in G Major 4 - Rondo.ogg","duration":194,"license":"Public domain (Musopen)","category":"classical","tags":["classical","symphonic","quiet-world","instrumental"],"work":"mozart-night","movement":4},{"id":"jazz-nigun","title":"Nigun · جاز تجريبي من شرق المتوسط","artist":"Albert Beger · Free Music Archive","file":"Albert Beger - 04 - Nigun.ogg","duration":640,"license":"CC BY 3.0","category":"jazz","tags":["jazz","free-jazz","levant-jazz","experimental","world-window"]}].map(({file,...t})=>({...t,kind:'music',url:commonsFile(file),source:sourcePage(file),licenseUrl:({'CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/','CC BY 3.0':by3,'CC BY-SA 3.0':'https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 4.0':sa4,'CC0 1.0':cc0})[t.license]||null}));
MUSIC_LIBRARY.push(...WORLD_MUSIC);
CATALOG.push(...MUSIC_LIBRARY);
// All Quran recordings are available on demand, but automatic playback is dawn-only.
const DAWN_RECITATIONS=[
 ['quran-yasin-cc0','سورة يس','36, Ya-Sin',1187],
 ['quran-rahman-cc0','سورة الرحمن','55, Ar-Rahman',683],
 ['quran-jumuah-cc0','سورة الجمعة',"62, Al-Jumu'ah",285],
 ['quran-naba-cc0','سورة النبأ','78, An-Naba',303],
 ['quran-adiyat-cc0','سورة العاديات','100, Al-Adiyat',79],
 ['quran-humazah-cc0','سورة الهمزة','104, Al-Humazah',62],
 ['quran-fil-cc0','سورة الفيل','105, Al-Fil',48],
 ['quran-maun-cc0','سورة الماعون',"107, Al-Ma'un",57],
 ['quran-falaq-cc0','سورة الفلق','113, Al-Falaq',39],
 ['quran-ikhlas-cc0','سورة الإخلاص','112, Al-Ikhlas',25],
 ['quran-asr-cc0','سورة العصر','103, Al-Asr',29]
].map(([id,title,chapter,duration])=>({...seasonalRecording(id,title,'Aaqib Azeez / Atcovi',"Chapter "+chapter+" (Murattal) - Recitation of the Holy Qur'an.mp3",duration,'CC0 1.0',cc0),category:'quran',tags:['quran-selected']}));
CATALOG.push(...DAWN_RECITATIONS);
const DAWN_IDS=['season-fath','quran-yasin-cc0','quran-rahman-cc0','quran-naba-cc0','quran-jumuah-cc0','quran-adiyat-cc0','quran-humazah-cc0','quran-fil-cc0','quran-maun-cc0','season-fatiha','quran-falaq-cc0','quran-ikhlas-cc0','quran-asr-cc0'];
const isQuran=t=>!!t&&(t.id.startsWith('quran-')||['season-fath','season-fatiha'].includes(t.id)||t.tags?.includes('quran-selected'));
const FRIDAY_MUSIC=['oud-jordan-1','turku-kurdish','jazz-cool-vibes','persia','turku-bir-demet','qawwali','piano-debussy','turku-anadolu','dervishes-dil','harp-breton','jazz-docks','persian-segah','turku-sheydaii','oud-jordan-2','samai-hijaz-kurdi','world-santur-bazaar','cello-bach','turku-shab','jazz-brunch','lamma-bada','guitar-tarrega','piano-satie-1','turku-uskudar','harp-celtic','turku-ah-bir','jazz-kool-kats'];
const EAST_JAZZ_MIX=['jazz-docks','oud-jordan-1','turku-anadolu','jazz-cool-vibes','persia','turku-kurdish','jazz-brunch','turku-uskudar','persian-segah','jazz-kool-kats','world-santur-bazaar','oud-jordan-2','turku-bir-demet','blues-porch','turku-sheydaii','turku-ah-bir','turku-asmar','samai-hijaz-kurdi','piano-debussy','harp-breton','cello-bach','guitar-tarrega'];
const FRIDAY_DETAIL='برنامج موسيقي ثقافي هادئ: عود ومقامات وإنشاد صوفي تراثي، مختارات فارسية وكردية وتركية، وجاز هادئ وكلاسيك عالمي. القرآن في نافذة الفجر فقط.';

for(const t of CATALOG){
 if(!t.source&&t.url.includes('commons.wikimedia.org/wiki/Special:Redirect/file/'))t.source=sourcePage(decodeURIComponent(t.url.split('/file/')[1]));
 if(['muwashah-musili','lamma-bada'].includes(t.id)){t.category='song';t.tags.push('song')}
 if(isQuran(t)){t.category='quran';t.tags=[...new Set([...t.tags,'quran-selected'])]}
 if(['qawwali','dervishes-dil'].includes(t.id)){t.category='sufi';t.tags.push('sufi')}
 if(t.id==='persia'){t.category='persian';t.artist='Pavel Maïsouradzé · traditional Persian music (1903–1909)'}
 if(t.id==='samai-hijaz-kurdi')t.category='oud';
}
const playable=t=>!!t&&t.broadcast!==false&&!String(t.license).includes('publication rights to be confirmed');
const usable=t=>playable(t)&&!failed.has(t.id);
// Original recordings commissioned for LuxDot; the protected-song catalogue is separate.
const RAFI_ORIGINALS=[
 {id:'lx-olive-courtyard',title:'باحة الزيتون · Olive Courtyard',artist:'LuxDot · original instrumental',kind:'music',category:'original',tags:['rafi-selected','original','arab-quiet','oud','jazz','instrumental','world-window'],duration:100,url:asset('assets/audio/originals/olive-courtyard.mp3'),license:'LuxDot original generated audio'},
 {id:'lx-city-windows',title:'نوافذ المدينة · City Windows',artist:'LuxDot · original instrumental',kind:'music',category:'original',tags:['rafi-selected','original','world-window','instrumental'],duration:100,url:asset('assets/audio/originals/city-windows.mp3'),license:'LuxDot original generated audio'}
];
CATALOG.push(...RAFI_ORIGINALS);
const RAFI_GROUPS=[
 ['song-munira-1914','muwashah-musili','lamma-bada','samai-hijaz-kurdi','maqam-sika-1931','maqam-hijaz-1','maqam-hijaz-2','maqam-mezmum','oud-jordan-1','oud-jordan-2'],
 ['song-scarborough','song-kismad','song-swedish-garden','song-auld-lang-syne','song-chinese-1920','song-tirol','song-cucaracha','gamelan','instrumental-santa-lucia','instrumental-skye'],
 ['lx-olive-courtyard','lx-city-windows','jazz-cool-vibes','jazz-brunch','jazz-docks','jazz-kool-kats','blues-porch','guitar-tarrega','piano-satie-1','harp-breton'],
 ['turku-kurdish','turku-uskudar','turku-anadolu','turku-bir-demet','turku-agri','persia','persian-segah','world-santur-bazaar','turku-shab','turku-asmar']
];
// Rotate across musical families; deterministic daily shuffle, no duplicate IDs per cycle.
function rafiMix(date){
 const lanes=RAFI_GROUPS.map((ids,i)=>shuffleStable(ids,hash32(date+'|rafi|'+i)).filter(id=>{const t=CATALOG.find(x=>x.id===id);return usable(t)&&!isQuran(t)&&!['sacred','spiritual','spoken'].includes(t.kind)}));
 // Lead each eligible afternoon with an original local recording; alternate by day.
 const originals=shuffleStable(RAFI_ORIGINALS.map(t=>t.id),hash32(date+'|originals')).filter(id=>lanes[2].includes(id));
 if(originals.length){const lead=originals[0];lanes[2]=[lead,...lanes[2].filter(id=>id!==lead)]}
 const result=[],seen=new Set(),order=[2,0,1,3];
 while(lanes.some(l=>l.length)){for(const i of order){const id=lanes[i].shift();if(id&&!seen.has(id)){seen.add(id);result.push(id)}}}
 return result;
}
const concertWorks=['beethoven-5','tchai-5','vivaldi-four-seasons','mozart-night'];
const SEASON_PROGRAMS={
 islam:{ar:'الجمعة · موسيقى الشرق واستقبال رجب',en:'Friday · Eastern music and welcoming Rajab',group:'islam',tracks:FRIDAY_MUSIC,detail:FRIDAY_DETAIL+' بداية رجب تختلف حسب التقويم ورؤية الهلال.'},
 shabbat:{ar:'شبات · سلام السبت',en:'Shabbat · A Sabbath of peace',group:'jewish',tracks:['season-adon','luxdot-fallback'],detail:'تسجيل تاريخي لترنيمة أدون عولام ووقفة هادئة؛ نافذة ثقافية لا تمثل خدمة دينية أو موعد دخول السبت الرسمي.'},
 advent:{ar:'زمن المجيء · انتظار النور',en:'Advent · Waiting for light',group:'christian',tracks:['season-rorate','season-advent','season-syriac','luxdot-fallback'],detail:'تراتيل المجيء المسيحي، وصلاة ربانية سريانية، ووقفة تأمل.'},
 tevet:{ar:'العاشر من طيفيت · ذاكرة وصوم',en:'10 Tevet · Remembrance and fasting',group:'jewish',tracks:['luxdot-fallback'],detail:'وقفة تأمل أصلية من لوكسدوت حول ذكرى حصار القدس؛ ليست تسجيلاً لشعيرة يهودية.'},
 gita:{ar:'غيتا جايانتي · صوت الحكمة',en:'Gita Jayanti · Words of wisdom',group:'hindu',tracks:['season-gita','luxdot-fallback'],detail:'تلاوة الفصل الأول من البهاغافاد غيتا بالسنسكريتية؛ نافذة ثقافية مستقلة.'},
 ganapati:{ar:'بانشا غاناباتي · الأسرة والوئام',en:'Pancha Ganapati · Family and harmony',group:'hindu',tracks:['season-ganapati','luxdot-fallback'],detail:'مانترا غاناباتي بصوت مسجّل، وتأمل حول العائلة والوئام؛ ليس تمثيلاً لطقس العيد كاملاً.'},
 solstice:{ar:'الانقلاب الشتوي · عودة النور',en:'Winter solstice · Return of light',group:'culture',tracks:['vivaldi-winter-1','vivaldi-winter-2','vivaldi-winter-3','luxdot-fallback'],detail:'الشتاء من فصول فيفالدي الأربعة، وتأمل في دورة الفصول والطبيعة؛ ليست شعيرة دينية.'},
 christmas:{ar:'ميلاد المسيح · ليلة النور',en:'Christmas · Night of Light',group:'christian',tracks:['season-silent-voice','season-joy','season-syriac','season-koleda','season-silent-piano','luxdot-fallback'],detail:'تراتيل الميلاد باللغة الإنجليزية والتشيكية والصلاة السريانية وموسيقى هادئة؛ لا نقل مباشر لأي كنيسة.'},
 zarathustra:{ar:'ذكرى زرادشت · الفكر الصالح',en:'Zarathosht Diso · Good thoughts',group:'zoroastrian',tracks:['luxdot-fallback'],detail:'وقفة تأمل أصلية احتراماً لذكرى وفاة زرادشت وفق التقويم الشائع؛ لا ندّعي تسجيل أفستا أو طقس زرادشتي.'}
};
const SEASON_WINDOWS=[
 ['2026-12-18','14:00','16:30','islam'],['2026-12-18','16:30','19:30','shabbat'],
 ['2026-12-19','09:00','11:30','shabbat'],['2026-12-19','16:30','17:30','shabbat'],
 ['2026-12-20','08:30','11:30','advent'],['2026-12-20','11:30','12:00','tevet'],['2026-12-20','17:00','17:30','gita'],
 ['2026-12-21','18:00','18:30','ganapati'],['2026-12-21','21:30','22:00','solstice'],
 ['2026-12-22','18:00','18:30','ganapati'],['2026-12-22','19:30','20:30','advent'],
 ['2026-12-23','18:00','18:30','ganapati'],['2026-12-23','19:30','20:30','advent'],
 ['2026-12-24','17:00','17:30','ganapati'],['2026-12-24','18:00','23:59','christmas'],
 ['2026-12-25','08:30','12:00','christmas'],['2026-12-25','16:30','18:00','christmas'],['2026-12-25','18:00','18:30','ganapati'],
 ['2026-12-26','10:00','10:30','zarathustra'],['2026-12-26','16:30','18:00','christmas'],
 ['2026-12-27','09:00','11:30','christmas']
].map(([date,start,end,id])=>({...SEASON_PROGRAMS[id],id,date,start,end,key:date+'|'+start+'|'+id,seasonal:true,tags:[]}));
function seasonAt(d=new Date()){return SEASON_WINDOWS.find(w=>w.date===dateKey(d)&&inRange(hm(d),w.start,w.end))||null}
function seasonWindowForDisplay(d=new Date()){return SEASON_WINDOWS.filter(w=>w.date===dateKey(d))}
function calendarDay(date){return window.LuxDotCalendarData?.forDay(date)||{date,layers:[],events:[]}}
const quietTracks=['piano-debussy','piano-satie-1','cello-bach','harp-breton','chopin-nocturne-9-1','chopin-nocturne-9-2','bach-air','luxdot-fallback'];
const timeText=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function dawnWindow(date){
 // Use the calculated Fajr in Chaam on this exact date. Never assume a fixed clock time.
 if(prayerDate!==date||!prayerTimes)return null;
 const f=String(prayerTimes.Fajr||'').slice(0,5);if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(f))return null;
 const startMinute=minutes(f)+5,endMinute=startMinute+30;if(endMinute>=1440)return null;
 const start=timeText(startMinute),end=timeText(endMinute);
 return {date,start,end,id:'dawn-quran',key:date+'|'+start+'|dawn-quran',ar:'نصف ساعة القرآن بعد الفجر',en:'30 minutes of Qur’an after Fajr',group:'islam',tracks:DAWN_IDS,detail:'تبدأ النافذة بعد خمس دقائق من موعد الفجر المحسوب في شام لإتاحة الأذان، وتنتهي بعد 30 دقيقة؛ لا تلاوة تلقائية خارجها. تُختار سور كاملة تناسب الوقت المتبقي.',seasonal:true,calendar:true,dawn:true,tags:['quran-selected']};
}
function eventAudio(e){
 const solemn=e.tone==='solemn'||/صوم|صيام|ذكرى|العظيمة/.test(e.ar);
 if(solemn)return (e.type==='islam'?['oud-jordan-1','persia','piano-satie-1','cello-bach']:['luxdot-fallback']);
 if(e.type==='islam')return FRIDAY_MUSIC;
 if(e.type==='jewish')return ['season-adon','luxdot-fallback'];
 if(e.type==='christian'){
  if(/ميلاد|Nativity|Christmas/.test(e.ar+' '+e.en))return SEASON_PROGRAMS.christmas.tracks;
  return ['season-syriac','gregorian','luxdot-fallback'];
 }
 if(e.type==='hindu'&&/غيتا/.test(e.ar))return SEASON_PROGRAMS.gita.tracks;
 if(e.type==='hindu'&&/غاناباتي/.test(e.ar))return SEASON_PROGRAMS.ganapati.tracks;
 return quietTracks;
}
function calendarPlan(date){
 const day=calendarDay(date),fixed=SEASON_WINDOWS.filter(w=>w.date===date),dawn=dawnWindow(date),out=[...fixed,...(dawn?[dawn]:[])];
 const weekday=new Date(date+'T12:00:00Z').getUTCDay(),seed=hash32(date),dateWindow=(start,end,id,ar,en,group,tracks,detail,extra={})=>({date,start,end,id,key:date+'|'+start+'|'+id,ar,en,group,tracks,detail,seasonal:true,tags:[],calendar:true,...extra});
 const fits=(start,end)=>!out.some(w=>minutes(start)<minutes(w.end)&&minutes(end)>minutes(w.start));
 const offer=w=>{if(fits(w.start,w.end)){out.push(w);return true}return false};
 const rel=['islam','christian','jewish','hindu','buddhist','sikh','jain','bahai','pagan','zoroastrian','shinto','culture','nature','astronomy','world','multilateral','luxdot'];
 const matched={islam:['islam'],jewish:['shabbat','tevet'],christian:['advent','christmas'],hindu:['gita','ganapati'],zoroastrian:['zarathustra'],nature:['solstice']};
 const slots=[['09:00','10:00'],['12:00','13:00'],['17:00','18:00'],['20:30','21:30'],['10:00','11:00']];
 for(const [i,e] of day.events.filter(e=>rel.includes(e.type)).entries()){
  if(fixed.some(w=>(matched[e.type]||[]).includes(w.id)))continue;
  const preferred=/begins at sunset|Christmas Eve/i.test(e.en)?[slots[3],slots[2],slots[1],slots[0],slots[4]]:slots;const slot=preferred.find(([a,b])=>fits(a,b));if(!slot)break;
  const note=e.note?' · '+e.note:'';
  const tracks=eventAudio(e),neutral=tracks===quietTracks||tracks.length===1&&tracks[0]==='luxdot-fallback';
  offer(dateWindow(...slot,'event-'+i,e.ar,e.en,e.type,tracks,(neutral?'وقفة ثقافية هادئة غير طقسية؛ ليست تسجيلاً لشعيرة.':'مختارات صوتية ذات صلة بالتقليد، لا تدّعي تمثيل الشعيرة كاملة.')+note,{source:e.source||null}));
 }
 const weekly=weekday===6?['jewish','السبت · سلام الشبات','Saturday · Shabbat',['season-adon','luxdot-fallback']]:weekday===0?['christian','الأحد · تراتيل وتأمل','Sunday · Sacred music',['season-syriac','gregorian','luxdot-fallback']]:null;
 if(weekly&&!out.some(w=>w.group===weekly[0]))offer(dateWindow('10:00','11:00','weekly',weekly[1],weekly[2],weekly[0],weekly[3],'نافذة أسبوعية ثقافية؛ ليست توقيتاً رسمياً للشعائر.'));
 if(weekday===5){
  for(const [a,b,id,title,en] of [['09:00','11:00','friday-east','الجمعة · نغم الشرق','Friday · Eastern sounds'],['13:30','16:30','friday-silk','الجمعة · طريق الحرير والروحانيات','Friday · Silk Road and spiritual music'],['16:30','18:00','friday-serenity','الجمعة · سلام المساء','Friday · Evening serenity']])offer(dateWindow(a,b,id,title,en,'islam',shuffleStable(FRIDAY_MUSIC,hash32(date+'|'+id)),FRIDAY_DETAIL));
 }
 else offer(dateWindow('11:30','12:00','east-jazz','جاز ومقامات · شام والأناضول','Jazz & maqam · Levant and Anatolia','music',shuffleStable(EAST_JAZZ_MIX,seed),'مختارات جاز عالمي وموسيقى شرق متوسطية بالتناوب؛ ليست كل مقطوعة مزيجاً من الجاز والمقامات.'));

 const identity=day.layers.find(x=>x.kind==='value')||day.layers[0],worldDay=day.layers.find(x=>x.kind==='world'),identityName=identity?.title_ar||'قيمة اليوم';
 const dateTitle=day.layers.filter(l=>l.kind==='world').map(l=>l.title_ar).join(' · ')||identityName, dateTitleEn=day.layers.filter(l=>l.kind==='world').map(l=>l.title_en).join(' · ')||identity?.title_en||'Value of the day';
 const identityTracks=/لغة عربية|اللغة العربية/.test(dateTitle)?['song-munira-1914','muwashah-musili','lamma-bada']:quietTracks;
 offer(dateWindow('13:00','13:30','365','هوية اليوم · '+dateTitle,'LuxDot 365 · '+dateTitleEn,'music',identityTracks,'النافذة اليومية المرتبطة برزنامة LuxDot 365. '+(identity?.subtitle_ar||'')));
 const songs=rafiMix(date);offer(dateWindow('14:00','16:30','songs','مختارات رافي · ملتقى الأغاني والموسيقى','Rafi Curated Selection','music',songs,'تناوب يومي بين تراث عربي وأغانٍ عالمية وجاز وموسيقى شرق المتوسط ومقطوعات أصلية للوكسدوت؛ الأغاني التجارية في دليل الاستماع خارج البث حتى توثيق التسجيلات وحقوقها.'));
 const work=concertWorks[seed%concertWorks.length],tracks=MUSIC_LIBRARY.filter(t=>t.work===work).sort((a,b)=>a.movement-b.movement).map(t=>t.id);
 const labels={'beethoven-5':['بيتهوفن · السيمفونية الخامسة','Beethoven · Symphony No. 5'],'tchai-5':['تشايكوفسكي · السيمفونية الخامسة','Tchaikovsky · Symphony No. 5'],'vivaldi-four-seasons':['فيفالدي · الفصول الأربعة','Vivaldi · The Four Seasons'],'mozart-night':['موزارت · موسيقى ليلية صغيرة','Mozart · Eine kleine Nachtmusik']};
 offer(dateWindow('18:30','19:30','concert','ساعة الحفل · '+labels[work][0],'Concert hour · '+labels[work][1],'music',tracks,'عمل موسيقي كامل بحركات مرتبة؛ لا يقطع نهاية الحركة عند تغير الفترة.',{concert:true}));
 return {date,layers:day.layers,events:day.events,windows:out.sort((a,b)=>a.start.localeCompare(b.start))};
}
function activeWindow(d=new Date()){const dawn=dawnWindow(dateKey(d));return dawn&&inRange(hm(d),dawn.start,dawn.end)?dawn:seasonAt(d)||calendarPlan(dateKey(d)).windows.find(w=>inRange(hm(d),w.start,w.end))||null}
function protectedMusic(){return !!(userOn&&current&&!audio.paused&&(manualId||activeSeasonKey&&['symphony','concerto','song'].includes(current.category)))}
function ensureCalendar(){if(!window.LuxDotCalendarData){const sc=document.createElement('script');sc.src=asset('luxdot-calendar-data.js?v=20261218b');sc.onload=()=>{if(!userOn)syncToAir(false)};document.head.appendChild(sc)}}
const LICENSED_SLOTS=[
 {id:'fairuz-sham',title:'فيروز · مختارات عن الشام',artist:'فيروز',tags:['fairuz-licensed'],rights:'Broadcast audio required before activation'},
 {id:'umm-kulthum-night',title:'أم كلثوم · مختارات ما قبل الفجر',artist:'أم كلثوم',tags:['umm-kulthum-licensed'],rights:'Broadcast audio required before activation'},
 {id:'halabi-qudud',title:'قدود حلبية · مكتبة مرخّصة',artist:'مختارات حلبية',tags:['qudud','muwashshah-halabi','mawlid'],rights:'Licensed/public-domain audio required before activation'},
 {id:'andalusian',title:'أندلسيات وموشحات · مكتبة مرخّصة',artist:'مختارات',tags:['andalusian','muwashshah','samaai'],rights:'Licensed/public-domain audio required before activation'}
];


const OPTIONAL_LICENSED=[
 {id:'fairuz-sham-local',title:'فيروز · مختارات عن الشام',artist:'فيروز',kind:'music',tags:['fairuz-licensed','sham','arab-classic'],duration:1800,url:asset('assets/audio/licensed/fairuz-sham.mp3'),license:'User-supplied licensed audio'},
 {id:'umm-kulthum-local',title:'أم كلثوم · طرب ما قبل الفجر',artist:'أم كلثوم',kind:'music',tags:['umm-kulthum-licensed','tarab','arab-classic'],duration:1800,url:asset('assets/audio/licensed/umm-kulthum-night.mp3'),license:'User-supplied licensed audio'},
 {id:'qudud-halabi-local',title:'قدود حلبية · مختارات',artist:'مكتبة حلبية',kind:'music',tags:['qudud','qudud-halabi','halab-night','muwashshah'],duration:1800,url:asset('assets/audio/licensed/qudud-halabi.mp3'),license:'User-supplied licensed audio'}
];
// File existence alone does not establish broadcast permission. Keep the requested slots visible but inactive until an actual licensed recording and rights evidence are recorded.
CATALOG.push(...OPTIONAL_LICENSED.map(t=>({...t,license:'User-supplied; publication rights to be confirmed',broadcast:false})));

const DAYPARTS=[
 ['06:00','06:35','بداية هادئة','Quiet opening',['quiet','quiet-world','harp','guitar','piano']],
 ['06:35','08:30','صباح الشام','Morning of Chaam',['arab-quiet','oud','instrumental','jazz','harp','guitar','piano']],
 ['08:30','11:30','صباح الشام · فيروز حين تتوفر المكتبة المرخّصة','Morning of Chaam',['fairuz-licensed','sham','arab-quiet','oud','arab-classic']],
 ['11:30','14:00','نهار نقطة نور · جاز عالمي ومقامات','Point of Light Day',['world-window','jazz','turkish','silk-road','kurdish','harp','guitar']],
 ['14:00','16:30','مختارات رافي · الأغاني المختارة','Rafi Curated Selection',['rafi-selected','memory','children','sham']],
 ['16:30','19:30','مساء الشرق','Eastern Evening',['persian','turkish','kurdish','silk-road','oud','jazz','symphonic','world-window']],
 ['19:30','22:00','ليلة أندلسية · موشحات','Andalusian & Muwashshah Night',['andalusian-night','andalusian','muwashshah','muwashah-classic','oud']],
 ['22:00','01:30','حلب تسهر · قدود وموشحات','Aleppo Stays Awake',['qudud','qudud-halabi','halab-night','muwashshah','muwashah-classic','oud']],
 ['01:30','04:15','طرب الليل · أم كلثوم حين تتوفر المكتبة المرخّصة','Night Tarab',['umm-kulthum-licensed','tarab','arab-classic','muwashshah','quiet-world']],
 ['04:15','06:00','ما قبل الفجر · هدوء','Before Dawn',['quiet','quiet-world','oud','harp','guitar','piano']]
];

const ID_LANG=['ar','en','nl','he','jv','id','fr','es','de','tr'];
const ID_TEXT={
 ar:t=>`هنا الشام. الساعة الآن ${t} بتوقيت الشام. أنتم تستمعون إلى برنامج إذاعة لوكسدوت — نقطة نور، من الشام.`,
 en:t=>`This is Chaam. The time is now ${t}, Chaam time. You are listening to the programme of LuxDot Radio — Point of Light, from Chaam.`,
 nl:t=>`Hier is Chaam. Het is nu ${t}, Chaam-tijd. U luistert naar het programma van LuxDot Radio — Punt van Licht, vanuit Chaam.`,
 he:t=>`מצ'אם… נקודת אור אל העולם. אתם מאזינים לתוכנית של LuxDot Radio — נקודת אור. השעה כעת ${t} בצ'אם.`,
 fr:t=>`Depuis Chaam… un point de lumière vers le monde. Vous écoutez LuxDot Radio — Point de Lumière. Il est ${t} à Chaam.`,
 es:t=>`Desde Chaam… un punto de luz hacia el mundo. Escuchas LuxDot Radio — Punto de Luz. En Chaam son las ${t}.`,
 de:t=>`Aus Chaam… ein Lichtpunkt für die Welt. Sie hören LuxDot Radio — Lichtpunkt. In Chaam ist es jetzt ${t} Uhr.`,
 tr:t=>`Chaam'dan… dünyaya bir ışık noktası. LuxDot Radio — Işık Noktası programını dinliyorsunuz. Chaam'da saat ${t}.`,
 id:t=>`Dari Chaam… setitik cahaya untuk dunia. Anda mendengarkan program LuxDot Radio — Titik Cahaya. Waktu di Chaam sekarang ${t}.`,
 jv:t=>`Saka Chaam… titik cahya tumuju donya. Sampeyan ngrungokake program LuxDot Radio — Titik Cahya. Saiki jam ${t} ing Chaam.`
};

function parts(d=new Date()){
 const a=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(d);
 return Object.fromEntries(a.filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
}
function hm(d=new Date()){const p=parts(d);return `${p.hour}:${p.minute}`}
function minutes(x){const [h,m]=x.split(':').map(Number);return h*60+m}
function inRange(now,start,end){
 const n=minutes(now),a=minutes(start),b=minutes(end);
 return a<=b ? n>=a&&n<b : n>=a||n<b;
}
function daypart(d=new Date()){
 const seasonal=activeWindow(d);if(seasonal)return {...seasonal,nameAr:seasonal.ar,nameEn:seasonal.en};
 const n=hm(d);
 const row=DAYPARTS.find(x=>inRange(n,x[0],x[1]))||DAYPARTS[0];
 if(parts(d).weekday==='Fri'&&inRange(n,'08:30','19:30'))return {start:'08:30',end:'19:30',nameAr:'الجمعة · سلام الشرق والعالم',nameEn:'Friday · Eastern and World Serenity',tags:['friday-world'],detail:FRIDAY_DETAIL};
 return {start:row[0],end:row[1],nameAr:row[2],nameEn:row[3],tags:row[4]};
}
function special(d=new Date()){
 const season=activeWindow(d);if(season)return season;
 const p=parts(d),date=`${p.year}-${p.month}-${p.day}`;
 if(date==='2026-08-25')return {key:'mawlid',ar:'المولد النبوي الشريف · 12 ربيع الأول 1448',en:'Mawlid al-Nabi · 12 Rabi al-Awwal 1448'};
 if(date==='2026-08-24')return {key:'hijri-birthday',ar:'ذكرى الميلاد الهجري · 11 ربيع الأول 1448',en:'Hijri birthday anniversary · 11 Rabi al-Awwal 1448'};
 return null;
}
function weekdayLayer(d=new Date()){
 const w=parts(d).weekday;
 if(w==='Fri')return {ar:'الجمعة · طبقة إسلامية',en:'Friday · Islamic layer'};
 if(w==='Sat')return {ar:'السبت · طبقة يهودية/شبات',en:'Saturday · Jewish/Shabbat layer'};
 if(w==='Sun')return {ar:'الأحد · طبقة مسيحية',en:'Sunday · Christian layer'};
 return {ar:'هوية شرقية عالمية',en:'Eastern / world identity'};
}
function candidates(dp,d=new Date()){
 if(dp.seasonal){
  const pool=dp.tracks.map(id=>CATALOG.find(t=>t.id===id)).filter(t=>usable(t)&&(dp.dawn?isQuran(t):!isQuran(t)));
  if(dp.dawn){const remaining=30*60-elapsedInDaypart(dp,d);const fitting=pool.filter(t=>t.duration+15<=remaining);return fitting.length?fitting:[LOCAL_FALLBACK]}
  return pool.length?pool:[LOCAL_FALLBACK];
 }
 if(dp.tags.includes('friday-world')){const pool=FRIDAY_MUSIC.map(id=>CATALOG.find(t=>t.id===id)).filter(t=>usable(t)&&!isQuran(t));return pool.length?pool:[LOCAL_FALLBACK]}
 let tags=[...dp.tags];
 const sp=special();
 if(sp?.key==='mawlid')tags.unshift('mawlid','muwashshah','qudud','spiritual');
 let real=CATALOG.filter(t=>!String(t.license).includes('publication rights to be confirmed')&&t.broadcast!==false&&!t.work&&!failed.has(t.id)&&t.tags.some(x=>tags.includes(x)));
 real=real.filter(t=>!isQuran(t));
 const wantsSacred=tags.includes('spiritual')||tags.includes('mawlid');
 if(!wantsSacred) real=real.filter(t=>t.kind!=='sacred'&&t.kind!=='spiritual');
 if(dp.nameEn!=='Point of Light Day')real=real.filter(t=>!t.tags.includes('experimental'));
 // Keep the editorial identity, but add a few compatible "breathers" so long blocks do not loop three files.
 const broad=CATALOG.filter(t=>(dp.nameEn==='Point of Light Day'||!t.tags.includes('experimental'))&&!t.seasonOnly&&!t.work&&!String(t.license).includes('publication rights to be confirmed')&&t.broadcast!==false&&!failed.has(t.id)&&t.kind!=='sacred'&&t.kind!=='spoken');
 if(dp.nameEn==='Morning of Chaam') real.push(...broad.filter(t=>t.tags.includes('quiet-world')||t.tags.includes('instrumental')));
 if(dp.nameEn==='Point of Light Day') real.push(...broad.filter(t=>t.tags.includes('world-window')));
 if(dp.nameEn==='Rafi Curated Selection'){
   real=rafiMix(dateKey(d)).map(id=>CATALOG.find(t=>t.id===id)).filter(usable);
 }
 if(dp.nameEn==='Eastern Evening') real.push(...broad.filter(t=>t.tags.includes('maqam')||t.tags.includes('quiet-world')||t.tags.includes('symphonic')));
 if(dp.nameEn==='Andalusian & Muwashshah Night') real.push(...broad.filter(t=>t.tags.includes('maqam')||t.tags.includes('samaai')||t.tags.includes('oud')));
 if(dp.nameEn==='Aleppo Stays Awake') real.push(...broad.filter(t=>t.tags.includes('halab-night')||t.tags.includes('maqam')||t.tags.includes('oud')));
 if(dp.nameEn==='Night Tarab') real.push(...broad.filter(t=>t.tags.includes('arab-classic')||t.tags.includes('quiet-world')||t.tags.includes('maqam')));
 const uniq=[];const seen=new Set();
 for(const t of real){if(!isQuran(t)&&!seen.has(t.id)){seen.add(t.id);uniq.push(t)}}
 return uniq.length?uniq:[LOCAL_FALLBACK];
}
function hash32(str){let h=2166136261>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function shuffleStable(arr,seed){
 const a=[...arr];let x=seed||1;
 const rnd=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296};
 for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function dateKey(d=new Date()){const p=parts(d);return `${p.year}-${p.month}-${p.day}`}
function elapsedInDaypart(dp,d=new Date()){
 const p=parts(d),n=Number(p.hour)*3600+Number(p.minute)*60+Number(p.second),a=minutes(dp.start)*60,b=minutes(dp.end)*60;
 if(a<=b)return Math.max(0,n-a);
 return n>=a?n-a:n+86400-a;
}
function scheduled(dp,d=new Date()){
 const pool=candidates(dp,d);
 if(dp.dawn){const order=shuffleStable(pool,hash32(dateKey(d)+'|dawn'));return {track:order[0]||LOCAL_FALLBACK,offset:0};}
 if(dp.seasonal)return {track:pool[0],offset:0};
 if(pool.length===1)return {track:pool[0],offset:elapsedInDaypart(dp,d)%Math.max(20,pool[0].duration||180)};
 let remain=elapsedInDaypart(dp,d),cycle=0;
 while(cycle<200){
   const order=dp.nameEn==='Rafi Curated Selection'?pool:shuffleStable(pool,hash32(`${dateKey(d)}|${dp.start}|${cycle}`));
   // Avoid beginning a cycle with the same title that ended the previous one.
   const cycleDur=order.reduce((z,t)=>z+Math.max(20,Number(t.duration)||180),0);
   if(remain<cycleDur){
     for(const t of order){
       const dur=Math.max(20,Number(t.duration)||180);
       if(remain<dur)return {track:t,offset:remain};
       remain-=dur;
     }
   }else remain-=cycleDur;
   cycle++;
 }
 return {track:pool[0],offset:0};
}
function savedState(){
 try{const x=JSON.parse(localStorage.getItem(STATE_KEY)||'null');return x&&Date.now()-x.at<30000?x:null}catch(e){return null}
}
function saveState(){
 if(!current)return;
 try{localStorage.setItem(STATE_KEY,JSON.stringify({id:current.id,pos:Number(audio.currentTime)||0,at:Date.now(),program:daypart().start,on:userOn}))}catch(e){}
}
function markFailed(id){
 if(!id||id==='luxdot-fallback')return;
 failed.add(id);sessionStorage.setItem(FAIL_KEY,JSON.stringify([...failed]));
}
function emit(){
 document.dispatchEvent(new CustomEvent('luxdotradio',{detail:live()}));
}
function live(){
 const dp=daypart(), sp=special(), layer=weekdayLayer();
 return {track:current,manual:manualId,program:{name:dp.nameAr,nameEn:dp.nameEn,detail:dp.detail||'',key:dp.key},special:sp,layer,prayers:prayerTimes,sacredLock,listening:userOn,status:audio.paused?'paused':'playing'};
}
function setStatus(s){statusMessage=s;document.dispatchEvent(new CustomEvent('luxdotradio-status',{detail:s}))}
const radioLabels={"ar":["إذاعة نقطة نور من شام","افتح الإذاعة","من شام إلى العالم"],"en":["LuxDot Radio from Chaam","Open radio","From Chaam to the world"],"nl":["LuxDot-radio uit Chaam","Open radio","Vanuit Chaam naar de wereld"],"de":["LuxDot-Radio aus Chaam","Radio öffnen","Von Chaam in die Welt"],"fr":["Radio LuxDot de Chaam","Ouvrir la radio","De Chaam vers le monde"],"es":["Radio LuxDot desde Chaam","Abrir radio","De Chaam al mundo"],"tr":["Chaam’dan LuxDot radyosu","Radyoyu aç","Chaam’dan dünyaya"],"uk":["Радіо LuxDot із Шама","Відкрити радіо","З Шама до світу"],"pl":["Radio LuxDot z Chaam","Otwórz radio","Z Chaam w świat"],"he":["רדיו LuxDot משאם","פתיחת הרדיו","משאם אל העולם"],"fa":["رادیو لوکس‌دات از شام","باز کردن رادیو","از شام تا جهان"],"hi":["शाम से लक्सडॉट रेडियो","रेडियो खोलें","शाम से दुनिया तक"],"id":["Radio LuxDot dari Chaam","Buka radio","Dari Chaam ke dunia"],"zh":["来自 Chaam 的 LuxDot 广播","打开广播","从 Chaam 走向世界"],"pt":["Rádio LuxDot de Chaam","Abrir rádio","De Chaam para o mundo"],"sw":["Redio LuxDot kutoka Chaam","Fungua redio","Kutoka Chaam hadi duniani"],"ku":["Radyoya LuxDot ji Chaam","Radyoyê veke","Ji Chaam ji bo cîhanê"],"jv":["Radio LuxDot saka Chaam","Bukak radio","Saka Chaam menyang jagad"]};
const radioControls={"ar":["تشغيل الإذاعة","إيقاف الإذاعة"],"en":["Play radio","Stop radio"],"nl":["Radio afspelen","Radio stoppen"],"de":["Radio abspielen","Radio stoppen"],"fr":["Écouter la radio","Arrêter la radio"],"es":["Reproducir radio","Detener radio"],"tr":["Radyoyu oynat","Radyoyu durdur"],"uk":["Слухати радіо","Зупинити радіо"],"pl":["Włącz radio","Zatrzymaj radio"],"he":["הפעלת רדיו","עצירת רדיו"],"fa":["پخش رادیو","توقف رادیو"],"hi":["रेडियो चलाएँ","रेडियो रोकें"],"id":["Putar radio","Hentikan radio"],"zh":["播放电台","停止电台"],"pt":["Ouvir rádio","Parar rádio"],"sw":["Cheza redio","Simamisha redio"],"ku":["Radyoyê lê bide","Radyoyê rawestîne"],"jv":["Puter radio","Mandhegake radio"]};
function dockLanguage(){return new URLSearchParams(location.search).get('lang')||document.documentElement.lang||localStorage.getItem('luxdot.lang')||'ar'}
function ensureDock(){
 let d=document.getElementById('luxdot-radio-dock');
 if(!d){
  d=document.createElement('div');d.id='luxdot-radio-dock';
  d.innerHTML='<div class="lrd-main"><button id="luxdot-radio-play" type="button">▶</button><div><div class="lrd-title"><span class="lrd-pulse"></span><span class="lrd-station"></span></div><div class="lrd-track" id="luxdot-radio-track"></div></div><span class="lrd-live"></span></div><div class="lrd-sub"><span>Chaam · 24/7</span><a class="lrd-open-radio"></a></div>';
  document.body.appendChild(d);d.querySelector('#luxdot-radio-play').onclick=toggle;
  d.querySelector('.lrd-open-radio').addEventListener('click',e=>{if(!window.LuxDotShell||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();window.LuxDotShell.navigate(e.currentTarget.href)});
 }
 const lang=dockLanguage(),tx=radioLabels[lang]||radioLabels.en;let bi=false;try{bi=lang!=='en'&&localStorage.getItem('luxdot.bilingual.mode.v2')==='on'}catch{}d.dataset.radioBi=bi?'on':'off';for(const [sel,i] of [['.lrd-station',0],['.lrd-open-radio',1]]){const el=d.querySelector(sel);if(bi&&tx[i]!==radioLabels.en[i])el.dataset.luxBiEn=radioLabels.en[i];else delete el.dataset.luxBiEn;}
 if(d.dataset.radioLang!==lang){d.dataset.radioLang=lang;d.lang=lang;d.querySelector('.lrd-station').textContent=tx[0];const a=d.querySelector('.lrd-open-radio');a.href=asset('radio.html')+'?lang='+encodeURIComponent(lang);a.textContent=tx[1];if(!current)d.querySelector('#luxdot-radio-track').textContent=tx[2]}
 return d;
}
function updateDock(){
 const d=ensureDock(),t=document.getElementById('luxdot-radio-track'),b=document.getElementById('luxdot-radio-play');
 if(t&&current)t.textContent=`${current.title} · ${current.artist}`;
 if(b){const labels=radioControls[dockLanguage()]||radioControls.en,label=labels[userOn?1:0];b.textContent=userOn?'❚❚':'▶';const description=d.dataset.radioBi==='on'&&label!==radioControls.en[userOn?1:0]?label+' / '+radioControls.en[userOn?1:0]:label;b.setAttribute('aria-label',description);b.setAttribute('aria-pressed',String(userOn));b.title=description}
 d.classList.toggle('lrd-listening',userOn);
}
function load(t,play=true,seek=0){
 clearTimeout(sourceTimer); const token=++loadToken;
 current=t||LOCAL_FALLBACK; activeSeasonKey=activeWindow()?.key||null; statusMessage=''; if(current.kind==='sacred'||activeSeasonKey||manualId)seek=0; sacredLock=current.kind==='sacred'; audio.loop=false;
 audio.pause(); audio.muted=false; audio.volume=1; audio.src=current.url; audio.load(); updateDock(); emit();
 let sought=false;
 const doSeek=()=>{if(sought||token!==loadToken)return;sought=true;try{const dur=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:(current.duration||0);if(dur>1)audio.currentTime=Math.max(0,Math.min(seek,dur-0.35));else audio.currentTime=Math.max(0,seek)}catch(e){}};
 audio.addEventListener('loadedmetadata',doSeek,{once:true});
 audio.addEventListener('canplay',doSeek,{once:true});
 sourceTimer=setTimeout(()=>{
   if(token!==loadToken||!userOn||!audio.paused||audio.readyState>=2)return;
   if(current.id!=='luxdot-fallback'){
     markFailed(current.id);manualId=null;setStatus('المصدر لم يستجب؛ الانتقال تلقائيًا إلى المسار التالي…');syncToAir(true);
   }
 },9000);
 if(play&&userOn){
   const pr=audio.play();if(pr&&pr.catch)pr.catch(err=>{if(token===loadToken&&userOn&&err?.name==='NotAllowedError'){userOn=false;sacredLock=false;setStatus('اضغط ▶ للسماح بتشغيل الصوت.');updateDock();emit()}});
 }
}
function syncToAir(force=false){
 const dp=daypart();
 if(!force&&manualId&&userOn)return;
 if(!userOn){current=scheduled(dp).track;activeSeasonKey=null;updateDock();emit();return}
 if(!force&&dp.seasonal&&activeSeasonKey===dp.key&&current&&!failed.has(current.id)){updateDock();emit();return}
 const air=scheduled(dp),st=savedState();
 let seek=air.offset;
 // During quick same-site navigation, continue the exact stream position from the page just left.
 if(!dp.seasonal&&air.track.kind!=='sacred'&&st&&st.id===air.track.id&&st.program===dp.start){
   seek=(st.pos||0)+(Date.now()-st.at)/1000;
   const dur=Math.max(20,air.track.duration||180);seek%=dur;
 }
 if(!force&&current?.id===air.track.id&&(!dp.seasonal||activeSeasonKey===dp.key)&&(!activeSeasonKey||dp.seasonal)){
   if(userOn&&audio.paused)audio.play().catch(()=>{});
   if(Math.abs((audio.currentTime||0)-seek)>15&&!sacredLock&&!identBusy&&!prayerBusy){try{audio.currentTime=seek}catch(e){}}
   updateDock();emit();return;
 }
 load(air.track,true,seek);
}
function next(){manualId=null;syncToAir(true)}
function playTrack(id){const t=CATALOG.find(x=>x.id===id);if(!playable(t)||prayerBusy||identBusy)return false;failed.delete(id);manualId=id;userOn=true;localStorage.setItem('luxdot.radio.on','1');load(t,true,0);return true}
function resumeProgram(){manualId=null;syncToAir(true);return true}
function toggle(){
 userOn=!userOn;localStorage.setItem('luxdot.radio.on',userOn?'1':'0');
 if(userOn){audio.muted=false;audio.volume=1;syncToAir(true)}
 else{manualId=null;audio.pause();sacredLock=false;statusMessage='';clearTimeout(sourceTimer);loadToken++;saveState()}
 updateDock();emit();
}
audio.onended=()=>{
 clearTimeout(sourceTimer);consecutiveErrors=0;sacredLock=false;saveState();
 if(!userOn)return;
 if(manualId){manualId=null;syncToAir(true);return}
 const dp=daypart();
 if(pendingPrayer&&!dp.concert){if(!dp.seasonal||dp.group==='islam'||dp.group==='music'){playPrayer(pendingPrayer,true);return}pendingPrayer=null}
 if(dp.seasonal&&activeSeasonKey===dp.key){
  const pool=candidates(dp),ordered=dp.dawn?shuffleStable(pool,hash32(dateKey()+'|dawn')):pool;
  const idx=ordered.findIndex(t=>t.id===current?.id);load(ordered[(idx+1)%ordered.length]||LOCAL_FALLBACK,true,0);
 }else syncToAir(true);
};
audio.ontimeupdate=()=>{if(Math.floor(audio.currentTime)%3===0)saveState()};
audio.onplaying=()=>{clearTimeout(sourceTimer);consecutiveErrors=0;statusMessage='';updateDock();saveState();emit()};
audio.onerror=()=>{
 clearTimeout(sourceTimer);sacredLock=false;if(!userOn)return;consecutiveErrors++;
 if(current&&current.id!=='luxdot-fallback'){
   markFailed(current.id);manualId=null;setStatus('تعذر هذا المصدر؛ تجاوزته الإذاعة وتتابع البرنامج.');setTimeout(()=>syncToAir(true),350);
 }else{
   userOn=false;setStatus('تعذر المصدر المحلي الاحتياطي.');updateDock();emit();
 }
};
window.addEventListener('pagehide',saveState);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveState()});

function speak(text,lang){
 return new Promise(resolve=>{
  if(!('speechSynthesis'in window)){resolve();return}
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=.88;u.pitch=.92;u.onend=resolve;u.onerror=resolve;speechSynthesis.speak(u);
 });
}
function gongFallback(){
 return new Promise(resolve=>{
  try{const C=window.AudioContext||window.webkitAudioContext,c=new C(),g=c.createGain(),o1=c.createOscillator(),o2=c.createOscillator();o1.type='sine';o2.type='sine';o1.frequency.value=55;o2.frequency.value=82.5;g.gain.setValueAtTime(.0001,c.currentTime);g.gain.exponentialRampToValueAtTime(.28,c.currentTime+.025);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+4.6);o1.connect(g);o2.connect(g);g.connect(c.destination);o1.start();o2.start();o1.stop(c.currentTime+4.7);o2.stop(c.currentTime+4.7);setTimeout(()=>{c.close();resolve()},4750)}catch(e){resolve()}
 });
}
function gongAgeng(){
 return new Promise(resolve=>{
  try{
   const g=new Audio(commonsFile("Gong GKPL7p (Casa da Musica's Javanese gamelan).ogg"));g.preload='auto';g.volume=.72;let done=false;
   const finish=()=>{if(done)return;done=true;try{g.pause()}catch(e){}resolve()};
   g.addEventListener('error',async()=>{if(done)return;done=true;await gongFallback();resolve()},{once:true});
   g.play().catch(async()=>{if(done)return;done=true;await gongFallback();resolve()});
   setTimeout(finish,4800);
  }catch(e){gongFallback().then(resolve)}
 });
}
async function hourlyIdent(force=false){
 if(identBusy||prayerBusy||!userOn||sacredLock||protectedMusic()||manualId)return;
 const p=parts(),key=`${p.year}-${p.month}-${p.day}-${p.hour}`;
 if(!force&&key===lastIdentKey)return;
 lastIdentKey=key;identBusy=true;const was=!audio.paused;audio.pause();
 await gongAgeng();
 const idx=Number(p.hour)%ID_LANG.length,lg=ID_LANG[idx],txt=(ID_TEXT[lg]||ID_TEXT.en)(`${p.hour}:${p.minute}`);
 await speak(txt,lg==='ar'?'ar-SA':lg);
 identBusy=false;if(was&&userOn)syncToAir(true);
}

let pendingPrayer=null;
const PRAYER_LABELS={Fajr:['الفجر','Fajr'],Dhuhr:['الظهر','Dhuhr'],Asr:['العصر','Asr'],Maghrib:['المغرب','Maghrib'],Isha:['العشاء','Isha']};
async function fetchPrayers(){
 const p=parts(),date=`${p.year}-${p.month}-${p.day}`; if(prayerDate===date&&(prayerTimes||prayerRequest))return;
 if(prayerDate!==date){prayerDate=date;prayerTimes=null;prayerRequest=null}
 prayerRequest=date;
 try{
  const url=`https://api.aladhan.com/v1/timings/${p.day}-${p.month}-${p.year}?latitude=51.50526&longitude=4.86117&method=2&school=0&timezonestring=Europe%2FAmsterdam`;
  const r=await fetch(url,{cache:'no-store'}),j=await r.json();
  if(prayerDate===date)prayerTimes=j?.data?.timings||null;
 }catch(e){if(prayerDate===date)prayerTimes=null}
 finally{if(prayerRequest===date)prayerRequest=null}
 emit();
}
function prayerDue(){
 if(!prayerTimes||prayerDate!==dateKey())return null;const now=hm(),p=parts();
 for(const name of ['Fajr','Dhuhr','Asr','Maghrib','Isha']){
   const t=String(prayerTimes[name]||'').slice(0,5);
   if(t===now){
     const key=`${p.year}-${p.month}-${p.day}-${name}`;
     if(key!==lastPrayerKey)return {name,time:t,key};
   }
 }
 return null;
}
async function playPrayer(pr,fromQueue=false){
 if(!pr||prayerBusy)return;
 if((sacredLock||protectedMusic())&&!fromQueue){pendingPrayer=pr;setStatus('الأذان بانتظار نهاية النص المقدس · Sacred Audio Lock');return}
 pendingPrayer=null;lastPrayerKey=pr.key;prayerBusy=true;const was=userOn;audio.pause();
 const [ar,en]=PRAYER_LABELS[pr.name]||[pr.name,pr.name];
 await speak(`حان الآن موعد أذان ${ar} بتوقيت الشام.`, 'ar-SA');
 await speak(`It is now time for the ${en} call to prayer, Chaam time.`, 'en');
 await new Promise(resolve=>{
   const a=new Audio(commonsFile('Beautiful adhan.ogg'));a.onended=resolve;a.onerror=resolve;a.play().catch(resolve);
 });
 prayerBusy=false;if(was&&userOn)syncToAir(true);
}
function tick(){
 fetchPrayers();
 if(!userOn){syncToAir(false);return}
 const season=activeWindow();
 if(manualId){emit();return}
 const pr=prayerDue();if(pr&&(!season||season.group==='islam'||season.group==='music'))playPrayer(pr,pr.name==='Fajr');
 const p=parts();if(!season&&p.minute==='00'&&Number(p.second)<18)hourlyIdent(false);
 if(!prayerBusy&&!identBusy&&((season?.dawn&&activeSeasonKey!==season.key)||(!sacredLock&&!protectedMusic())))syncToAir(false);
 emit();
}
function next24(){
 const rows=[];const now=new Date();
 for(let i=0;i<24;i++){const d=new Date(now.getTime()+i*3600000),p=parts(d),dp=daypart(d);rows.push({time:`${p.hour}:00`,day:p.weekday,program:{name:dp.nameAr,nameEn:dp.nameEn},track:{title:dp.tags.join(' · '),artist:'Editorial palette'}})}
 return rows;
}
function week(){
 const rows=[];const now=new Date();
 for(let i=0;i<7;i++){const d=new Date(now.getTime()+i*86400000),p=parts(d);rows.push({day:p.weekday,date:`${p.day}-${p.month}`,program:{name:weekdayLayer(d).ar,label:weekdayLayer(d).en}})}
 return rows;
}
function sync(force=false){syncToAir(force||!current)}
function getStatus(){return statusMessage||(userOn?(audio.paused?'جاري تجهيز الصوت… · Loading audio':'يعمل البرنامج الصوتي من شام · Playing from Chaam'):'جاهز · Ready')}

function installAudioUnlock(){const unlock=()=>{if(userOn&&current&&audio.paused)audio.play().catch(()=>{});document.removeEventListener('pointerdown',unlock,true);document.removeEventListener('keydown',unlock,true)};document.addEventListener('pointerdown',unlock,true);document.addEventListener('keydown',unlock,true)}
installAudioUnlock();
window.LuxDotRadio={playTrack,resumeProgram,playable,rafiMix,calendar:{day:calendarPlan,at:activeWindow,dawn:dawnWindow},programAt:(d=new Date())=>({window:daypart(d),tracks:candidates(daypart(d),d).map(t=>t.id)}),musicLibrary:MUSIC_LIBRARY,TRACKS:Object.fromEntries(CATALOG.map(x=>[x.id,x])),CATALOG,LICENSED_SLOTS,live,next24,week,audio,toggle,sync,refreshDock:updateDock,hourlyIdent,fetchPrayers,getStatus,seasonal:{windows:SEASON_WINDOWS,at:seasonAt,day:seasonWindowForDisplay,tracks:SEASON_TRACKS}};
window.addEventListener?.('storage',e=>{if(e.key==='luxdot.bilingual.mode.v2')updateDock()});document.addEventListener?.('luxdot-bilingual-change',updateDock);
function boot(){if(!audio.isConnected)document.body.appendChild(audio);ensureCalendar();ensureDock();syncToAir(false);fetchPrayers();setInterval(tick,15000);setInterval(saveState,2500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot()
})();
