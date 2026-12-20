(()=>{'use strict';if(window.__lxStoneIdentity)return;window.__lxStoneIdentity=true;
const iconSelector='img[src],span[class],i[class],svg[class],button[class]';
const skip='.gw-art,.human-book,.human-book-object,.shelf-book,.lx-harari-cover,.leaflet-container,.mapboxgl-map,.lx-paper,.lx-blank-book-dialog,.lx-spectrum-wave,.lx-spectrum-bands,.sls-symbol,.sls-mini,.sls-chip,.sls-status-symbol,.sls-guide-orbit,.sls-status,.sls-page-state,.px-status,[data-lx-material="photo"],[role="status"],.lx-system-link,video,canvas';
const semanticClass=c=>/^(?:icon|glyph|sigil|(?:lux|lx|[a-z][\w-]+)-(?:icon|glyph|sigil))$/i.test(c)&&!/(?:map|marker|status|domain|logo|chart|color|brand|photo|cover|sls|avatar|flag|book|spectrum|thumb|pulse)/i.test(c);
function apply(el){if(!el.matches?.(iconSelector)||el.hasAttribute('data-lx-stone')||el.closest(skip))return;
 if(el.tagName==='IMG'){const src=el.getAttribute('src')||'';if(/(?:^|\/)assets\/icons\//i.test(src)&&!/(?:luxdot-symbols\/|lx-review\.svg|logo|flag|brand|avatar)/i.test(src))el.dataset.lxStone='legacy-icon';return}
 const classes=[...el.classList];if(!classes.some(semanticClass)&&!classes.some(c=>/^fa[srlbd]?$/i.test(c)))return;
 if(el.matches('button')&&(el.textContent||'').trim().length>4)return;
 if(el.matches('span,i')&&(el.textContent||'').trim().length>8&&!el.querySelector('svg,img'))return;
 el.dataset.lxStone='glyph';
}
function scan(root){if(root.nodeType!==1)return;apply(root);root.querySelectorAll(iconSelector).forEach(apply)}
function start(){if(!document.body)return;scan(document.body);const pending=new Set();let timer=0;new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)pending.add(n);if(pending.size&&!timer)timer=requestAnimationFrame(()=>{timer=0;for(const n of pending)if(n.isConnected)scan(n);pending.clear()})}).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();