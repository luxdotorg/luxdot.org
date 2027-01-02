/* Official LuxDot Media Network profiles. No third-party embeds or tracking. */
(()=>{'use strict';
const d=document,root=d.documentElement;
const labels={
 ar:['تابع نقطة نور على منصّات التواصل','فيسبوك','يوتيوب','إنستغرام','ثريدز'],
 en:['Follow LuxDot on social media','Facebook','YouTube','Instagram','Threads'],
 nl:['Volg LuxDot op sociale media','Facebook','YouTube','Instagram','Threads'],
 de:['Folge LuxDot in den sozialen Medien','Facebook','YouTube','Instagram','Threads'],
 fr:['Suivez LuxDot sur les réseaux sociaux','Facebook','YouTube','Instagram','Threads'],
 es:['Sigue a LuxDot en las redes sociales','Facebook','YouTube','Instagram','Threads'],
 tr:['LuxDot’u sosyal medyada takip edin','Facebook','YouTube','Instagram','Threads'],
 uk:['Стежте за LuxDot у соціальних мережах','Facebook','YouTube','Instagram','Threads'],
 pl:['Obserwuj LuxDot w mediach społecznościowych','Facebook','YouTube','Instagram','Threads'],
 he:['עקבו אחר LuxDot ברשתות החברתיות','פייסבוק','יוטיוב','אינסטגרם','ת׳רדס'],
 fa:['لوکسدوت را در شبکه‌های اجتماعی دنبال کنید','فیسبوک','یوتیوب','اینستاگرام','تردز'],
 hi:['सोशल मीडिया पर LuxDot को फ़ॉलो करें','फ़ेसबुक','यूट्यूब','इंस्टाग्राम','थ्रेड्स'],
 id:['Ikuti LuxDot di media sosial','Facebook','YouTube','Instagram','Threads'],
 zh:['在社交媒体上关注 LuxDot','Facebook','YouTube','Instagram','Threads'],
 pt:['Siga a LuxDot nas redes sociais','Facebook','YouTube','Instagram','Threads'],
 sw:['Fuatilia LuxDot kwenye mitandao ya kijamii','Facebook','YouTube','Instagram','Threads'],
 ku:['LuxDotê li medyaya civakî bişopîne','Facebook','YouTube','Instagram','Threads'],
 jv:['Tindakake LuxDot ing media sosial','Facebook','YouTube','Instagram','Threads']
};
function current(){return [new URLSearchParams(location.search).get('lang'),window.LuxLang?.get?.(),root.lang,'en'].find(l=>Object.hasOwn(labels,l))}
function bilingual(){if(root.dataset.luxBilingual)return root.dataset.luxBilingual==='on';try{return localStorage.getItem('luxdot.bilingual.mode.v2')==='on'}catch{return false}}
function refresh(){
 const l=current(),bi=bilingual()&&l!=='en',rtl=['ar','he','fa'].includes(l);
 for(const section of d.querySelectorAll('[data-lux-social]')){
  section.lang=l;section.dir=rtl?'rtl':'ltr';
  for(const node of section.querySelectorAll('[data-social-copy]')){
   const i=Number(node.dataset.socialCopy),primary=node.querySelector('.lux-social-primary'),secondary=node.querySelector('.lux-social-secondary');
   if(!labels[l][i]||!primary||!secondary)continue;
   if(primary.textContent!==labels[l][i])primary.textContent=labels[l][i];
   primary.lang=l;primary.dir=rtl?'rtl':'ltr';
   if(secondary.textContent!==labels.en[i])secondary.textContent=labels.en[i];
   secondary.lang='en';secondary.dir='ltr';secondary.hidden=!bi||labels[l][i]===labels.en[i];
  }
 }
}
for(const type of ['luxlang','luxdot-language-ready','luxdot-bilingual-change','luxdot-content-language-ready'])d.addEventListener(type,refresh);
window.addEventListener('luxdot-language',refresh);
window.addEventListener('storage',e=>{if(e.key==='luxdot.bilingual.mode.v2'||e.key==='luxdot.lang')refresh()});
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
})();
