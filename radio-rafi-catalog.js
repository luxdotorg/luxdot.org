/* Editorial catalogue only: external listening links, no embedded or streamed recordings. */
(function(factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else window.LuxDotRafiCatalog=api})(function(){
'use strict';
const world=[
 ['havana','Havana (feat. Young Thug)','Camila Cabello','https://music.apple.com/us/song/1321217032'],
 ['the-cure','the cure','Olivia Rodrigo','https://music.apple.com/us/album/the-cure-single/6771598352'],
 ['cant-get-you','Can’t Get You Out of My Head','Kylie Minogue','https://music.apple.com/us/song/1400660415'],
 ['rescuer','RESCUER','Alex Warren','https://www.youtube.com/watch?v=v4Vw4Ffo06s'],
 ['bby-wow','BbY WOW','KAROL G, Judeline & rusowsky','https://music.apple.com/us/album/bby-wow-single/6816228069'],
 ['boston','Boston','STELLA LEFTY','https://music.apple.com/us/song/1884403093'],
 ['animal','Animal','KATSEYE','https://music.apple.com/us/song/6793209964'],
 ['dai-dai','Dai Dai','Shakira & Burna Boy','https://www.youtube.com/watch?v=fcnDmrtj6Sk'],
 ['blessings','Blessings','Calvin Harris & Clementine Douglas','https://www.youtube.com/watch?v=JEmbyx8NLxA'],
 ['new-religion','New Religion','Bebe Rexha & Faithless','https://www.youtube.com/watch?v=FLDaac4_hMc'],
 ['pure','Pure','SIENNA SPIRO','https://www.youtube.com/watch?v=tWK2AHJCyOw'],
 ['alors-on-danse','Alors on danse','Stromae','https://music.apple.com/us/song/1444872841'],
 ['choosin-texas',"Choosin’ Texas",'Ella Langley','https://www.youtube.com/watch?v=hLOheGDwD_0'],
 ['memories','Memories','Maroon 5','https://music.apple.com/us/song/1537005214'],
 ['patient-zero','Patient Zero','Taylor Swift','https://www.youtube.com/watch?v=BpR280fXISA']
];
const fairuz=[
 ['nassam','نسم علينا الهوى','Nassam Alayna El Hawa'],['bhebbak','بحبك يا لبنان','Bhebbak Ya Lebnan'],
 ['kifak','كيفك إنت','Kifak Inta'],['kan','كان عنا طاحون','Kan Enna Tahoun'],
 ['bektob','بكتب اسمك يا حبيبي','Bektob Esmak Ya Habibi'],['li-beirut','لبيروت','Li Beirut'],
 ['zahrat','زهرة المدائن','Zahrat El Madaen'],['shadi','شادي','Shadi'],
 ['salouni','سألوني الناس','Salouni El Nass'],['ahwak','أنا لحبيبي','Ana La Habibi'],
 ['aati','أعطني الناي وغنّي','Aatini El Nay Wa Ghanni'],['ya-maryam','يا مرسال المراسيل','Ya Mersal El Marasil'],
 ['sham','شام يا ذا السيف','Sham Ya Dha Al Saif'],['talj','تلج تلج','Talj Talj']
];
const arab=[
 ['amr-nour','نور العين','Nour El Ain','عمرو دياب','Amr Diab'],['amr-tamally','تملي معاك','Tamally Maak','عمرو دياب','Amr Diab'],
 ['majida-kalimat','كلمات','Kalimat','ماجدة الرومي','Majida El Roumi'],['julia-win','وين الملايين','Wain El Malayeen','جوليا بطرس، سوسن حمامي وأمل عرفة','Julia Boutros, Sawsan Hammami & Amal Arafa'],
 ['sabah-qudud','قدك المياس','Qadduka Al Mayyas','صباح فخري','Sabah Fakhri'],['umm-anta','أنت عمري','Enta Omri','أم كلثوم','Umm Kulthum'],
 ['abdelhalim-ahwak','أهواك','Ahwak','عبد الحليم حافظ','Abdel Halim Hafez'],
 ['asala-samah','سامحتك كتير','Samehtak Ketir','أصالة نصري','Assala Nasri'],
 ['kadim-zidini','زيديني عشقاً','Zidini Ishqan','كاظم الساهر','Kadim Al Sahir'],['najwa-maghroumeh','مغرومة','Maghroumeh','نجوى كرم','Najwa Karam']
];
const official={"fairuz-nassam":"https://music.apple.com/us/song/1421918281","fairuz-kifak":"https://music.apple.com/us/song/1614871203","fairuz-kan":"https://music.apple.com/us/song/1643682390","fairuz-bektob":"https://music.apple.com/us/song/1438214793","fairuz-li-beirut":"https://music.apple.com/us/song/713560974","fairuz-zahrat":"https://music.apple.com/us/song/1768793342","fairuz-shadi":"https://music.apple.com/us/song/1420476036","fairuz-salouni":"https://music.apple.com/us/song/1420616572","fairuz-ahwak":"https://music.apple.com/us/song/1421803916","fairuz-aati":"https://music.apple.com/us/song/1420593886","fairuz-ya-maryam":"https://music.apple.com/us/song/1768793349","fairuz-sham":"https://music.apple.com/us/song/1420473774","fairuz-talj":"https://music.apple.com/us/song/406611694","amr-nour":"https://music.apple.com/us/song/791856277","amr-tamally":"https://music.apple.com/us/song/880940097","julia-win":"https://music.apple.com/us/song/1692006324","sabah-qudud":"https://music.apple.com/us/song/388018153","umm-anta":"https://music.apple.com/us/song/1848900361","abdelhalim-ahwak":"https://music.apple.com/us/song/844361504","asala-samah":"https://music.apple.com/us/song/1810022875","kadim-zidini":"https://music.apple.com/us/song/1792566362","fairuz-bhebbak":"https://music.apple.com/us/album/%D8%A8%D8%AD%D8%A8%D9%83-%D9%8A%D8%A7-%D9%84%D8%A8%D9%86%D8%A7%D9%86-single/1536147529","majida-kalimat":"https://music.apple.com/us/album/%D9%83%D9%84%D9%85%D8%A7%D8%AA/1569922164","najwa-maghroumeh":"https://music.apple.com/us/album/%D9%85%D8%BA%D8%B1%D9%88%D9%85%D8%A9/1599506497"};
function externalSearch(title,artist){return 'https://open.spotify.com/search/'+encodeURIComponent(artist+' '+title)}
function make(id,group,title,artist,titleAr,artistAr,link=null){return {id,group,title,artist,titleAr,artistAr,link:link||official[id]||externalSearch(title,artist),linkType:(link||official[id])?'publisher':'search',broadcast:false,rights:'recording-and-broadcast-permission-required'}}
const tracks=[...world.map(([id,t,a,u])=>make(id,'world',t,a,t,a,u)),...fairuz.map(([id,ar,t])=>make('fairuz-'+id,'fairuz',t,'Fairuz',ar,'فيروز')),...arab.map(([id,ar,t,aa,a])=>make(id,'arabic',t,a,ar,aa))];
return {tracks,externalSearch};
});
