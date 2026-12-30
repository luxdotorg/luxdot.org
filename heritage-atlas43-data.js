/* Location-only register. Coordinates are rounded representative building points,
   not survey-grade positions or historic site boundaries. */
(function(){
'use strict';
const data={schema:'luxdot.heritage-locations.v1',reviewed:'2026-12-30',rows:[
{id:'ledevaert',town:'chaam',country:'NL',kind:'church',visibility:'public-institution',lat:51.5038,lon:4.8641,
 name:['كنيسة ليدفارت','Ledevaertkerk','Ledevaertkerk'],address:'Dorpsstraat 1, Chaam, NL',
 note:['كنيسة شام التاريخية؛ سجل الآثار يعرّف المبنى برقم 11479. العنوان في سجل الآثار يختلف عن عنوان Torenpad 1 في دليل التراث.','Historic Chaam church, national monument 11479. The register address differs from Torenpad 1 in the heritage inventory.','Historische kerk van Chaam, rijksmonument 11479. Het registeradres verschilt van Torenpad 1 in de erfgoedinventaris.'],
 research:[['chaam-deep-history.html',['تاريخ شام','Chaam deep history','Diepe geschiedenis van Chaam']],['chaam-sacred-memory.html',['الذاكرة المقدسة','Sacred memory','Heilig geheugen']]],
 sources:[{role:'identity',url:'https://monumentenregister.cultureelerfgoed.nl/monumenten/11479',title:'RCE · 11479',locator:'Dorpsstraat 1; monumentnummer 11479'},{role:'coordinate',url:'https://erfgoedbrabantverhalen.nl/religieuze-gebouwen/ledevaertkerk/',title:'Erfgoed Brabant Verhalen · Ledevaertkerk',locator:'Locatie · Torenpad 1 · Coördinaten 51.5038, 4.8641'}]},
{id:'grotekerk',town:'breda',country:'NL',kind:'church',visibility:'public-institution',lat:51.5889,lon:4.7753,
 name:['كنيسة بريدا الكبرى','Grote Kerk Breda','Grote Kerk Breda'],address:'Kerkplein 2, Breda, NL',
 note:['الكنيسة الكبرى المسجلة برقم 10305؛ نقطة المبنى تربط دراسة العمارة وتاريخ ناساو وخط الأفق.','Grote Kerk, national monument 10305; the building point connects architectural, Nassau and skyline research.','Grote Kerk, rijksmonument 10305; deze locatie ontsluit architectuur-, Nassau- en skylineonderzoek.'],
 research:[['grote-kerk-breda-history.html',['تاريخ الكنيسة الكبرى','Grote Kerk history','Geschiedenis Grote Kerk']],['grote-kerk-breda-nassau.html',['آل ناساو','Nassau patronage','Nassau en patronage']],['grote-kerk-breda-skyline.html',['خط الأفق','Skyline study','Skylineonderzoek']]],
 sources:[{role:'identity',url:'https://monumentenregister.cultureelerfgoed.nl/monumenten/10305',title:'RCE · 10305',locator:'Kerkplein 2; monumentnummer 10305'},{role:'coordinate',url:'https://erfgoedbrabantverhalen.nl/religieuze-gebouwen/onze-lieve-vrouwekerk-3/',title:'Erfgoed Brabant Verhalen · Onze-Lieve-Vrouwekerk',locator:'Locatie · Kerkplein 2 · Coördinaten 51.5889, 4.7753'}]},
{id:'waalse',town:'breda',country:'NL',kind:'church',visibility:'public-institution',lat:51.5897,lon:4.7786,
 name:['الكنيسة الوالونية','Waalse Kerk Breda','Waalse Kerk Breda'],address:'Catharinastraat 83, Breda, NL',
 note:['مصلى فندلينوس السابق، المسجل برقم 10118؛ هذه نقطة المبنى الحالي لا حدود الدير التاريخي المفترض.','Former Wendelinus chapel, national monument 10118; the pin identifies the current building, not the boundaries of a historical monastery.','Voormalige Wendelinuskapel, rijksmonument 10118; de marker is het huidige gebouw, niet de grenzen van een historisch klooster.'],
 research:[['waalse-kerk-breda.html',['مصلى فندلينوس والذاكرة الدينية','Wendelinus chapel and religious memory','Wendelinuskapel en religieus geheugen']]],
 sources:[{role:'identity',url:'https://monumentenregister.cultureelerfgoed.nl/monumenten/10118',title:'RCE · 10118',locator:'Catharinastraat 83; monumentnummer 10118'},{role:'coordinate',url:'https://commons.wikimedia.org/wiki/Category:Waalse_kerk_(Breda)',title:'Wikimedia Commons · Waalse kerk',locator:'Object location 51.589718, 4.778565 (rounded on map)'}]},
{id:'alphenmuseum',town:'alphen',country:'NL',kind:'museum',visibility:'public-institution',lat:51.4826,lon:4.9555,
 name:['متحف ألفن الأثري','Alphen regional archaeology museum','Oudheidkundig Streekmuseum Alphen'],address:'Baarleseweg 1, Alphen, NL',
 note:['يعرض المتحف مواد أثرية من المنطقة؛ هذه نقطة المتحف وليس موقع حفريات أو قبر.','The museum displays regional archaeological material; this is the museum location, not an excavation or burial site.','Het museum toont archeologisch materiaal uit de streek; dit is de museumlocatie, geen opgravings- of grafplaats.'],
 research:[['alphen-before-alphen.html',['ألفن قبل ألفن','Alphen before Alphen','Alphen vóór Alphen']]],
 sources:[{role:'identity',url:'https://www.streekmuseumalphen.nl/index.php',title:'Oudheidkundig Streekmuseum Alphen',locator:'Museum overview · Voorzaal · Bezoek- en postadres'},{role:'coordinate',url:'https://erfgoedbrabantverhalen.nl/religieuze-gebouwen/hervormde-kerk-23/',title:'Erfgoed Brabant Verhalen · Hervormde kerk',locator:'Alternatieve naam · Baarleseweg 1 · Coördinaten 51.4826, 4.9555'}]},
{id:'hoogstratenchurch',town:'hoogstraten',country:'BE',kind:'church',visibility:'public-institution',lat:51.4009,lon:4.7619,
 name:['كنيسة سانت كاتارينا','St Catherine’s Church, Hoogstraten','Sint-Catharinakerk, Hoogstraten'],address:'Vrijheid 153, Hoogstraten, BE',
 note:['معلم محمي في سجل التراث الفلمنكي رقم 4743؛ نقطة للمقارنة التراثية العابرة للحدود وليست دليلاً على اتصال تاريخي.','Protected landmark in the Flemish heritage inventory, designation 4743; a cross-border comparison site, not proof of a historical connection.','Beschermd monument in de Vlaamse erfgoedinventaris, aanduiding 4743; locatie voor grensoverschrijdende vergelijking, geen bewijs van een historische relatie.'],
 research:[['hoogstraten.html',['أبحاث هوخستراتن','Hoogstraten research','Onderzoek Hoogstraten']]],
 sources:[{role:'identity',url:'https://inventaris.onroerenderfgoed.be/aanduidingsobjecten/4743',title:'Inventaris Onroerend Erfgoed · 4743',locator:'Vrijheid 153; locatie; beschermd monument'},{role:'coordinate',url:'https://commons.wikimedia.org/wiki/File:Kerkhoogstraten.jpg',title:'Wikimedia Commons · Kerkhoogstraten',locator:'Object location 51.400906, 4.761930 (rounded on map)'}]}
]};
if(typeof module==='object'&&module.exports)module.exports=data;else window.LuxHeritage43Data=data;
})();
