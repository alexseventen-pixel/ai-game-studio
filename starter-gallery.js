'use strict';
// Starter gallery: ready-made pictures hosted on this site, shown under image-URL fields.
// TO ADD A PICTURE: copy the file into assets/starter/ (about 1024 px wide, .jpg or .webp)
// and add one line to STARTER_IMAGES below. Then name that role in STARTER_SLOTS for the field.
//
// roles:
//   hero_base, hero_epic, legendary, boss_base, boss_phase2, arena, cover, logo
const STARTER_SITE_URL='https://ai-game-studio-yrze.onrender.com/';
const STARTER_DIR='assets/starter/';
const STARTER_IMAGES=[
  {id:'hero-base',role:'hero_base',file:'hero_base.jpg',title:'Basic steampunk hero'},
  {id:'hero-epic-purple',role:'hero_epic',file:'hero_epic_purple.jpg',title:'Purple steampunk hero'},
  {id:'hero-legendary-gold',role:'legendary',file:'hero_legendary_gold.jpg',title:'Golden steampunk hero'},
  {id:'boss-base',role:'boss_base',file:'boss_base.jpg',title:'Golden golem boss'},
  {id:'boss-phase2',role:'boss_phase2',file:'boss_phase2.jpg',title:'Golem Phase 2 (cracked and glowing)'},
  {id:'arena-ruins-gold',role:'arena',file:'arena_ruins_gold.jpg',title:'Dark stone ruins, gold light'},
  {id:'arena-foundry-gold',role:'arena',file:'arena_foundry_gold.jpg',title:'Steampunk foundry, gold light'},
  {id:'cover-vs-gold',role:'cover',file:'cover_vs_gold.jpg',title:'Hero vs boss cover'},
  {id:'logo-gold-gear',role:'logo',file:'logo_gold_gear.jpg',title:'Gold gear studio mark'}
];
// Which image-URL field shows which roles.
const STARTER_SLOTS={
  common:{roles:['hero_base']},
  epic:{roles:['hero_epic']},
  legendary:{roles:['legendary']},
  heroImage:{roles:['legendary']},
  bossNormal:{roles:['boss_base']},
  bossPhase2:{roles:['boss_phase2']},
  arenaImage:{roles:['arena']},
  cover:{roles:['cover']},
  logo:{roles:['logo']}
};
// Public page links from Qwen Deploy (not image URLs).
const PUBLISHED_PAGE_KEYS=new Set(['bossIntro','heroCard','gameURL','releaseURL']);
const PUBLISHED_LINK_HINT='This is a public page link, not a picture. In Qwen, turn on Web Dev, then click Deploy above the Preview, choose Public, and paste the link here.';
const PAGE_EXAMPLE_DIR='assets/starter/pages/';
const PAGE_EXAMPLES=[
  {id:'example-game-1',role:'game',file:'example_game_1.jpg',title:'Example game 1',url:'https://chat.qwen.ai/s/deploy/t_35e7efca-1ceb-419a-a1c0-a726b23f3eac'},
  {id:'example-game-2',role:'game',file:'example_game_2.jpg',title:'Example game 2',url:'https://chat.qwen.ai/s/deploy/t_6333e772-30d7-413c-9895-ca8b960e7607'},
  {id:'example-game-3',role:'game',file:'example_game_3.jpg',title:'Example game 3',url:'https://chat.qwen.ai/s/deploy/t_49f9bcfd-f3f3-488d-8291-e55e39792343'},
  {id:'example-hero-card-1',role:'hero_card',file:'example_hero_card_1.jpg',title:'Example hero card',url:'https://chat.qwen.ai/s/deploy/t_32ecaafa-851d-4ff6-bcc4-8cc029254424'},
  {id:'example-boss-intro-1',role:'boss_intro',file:'example_boss_intro_1.jpg',title:'Example boss intro',url:'https://chat.qwen.ai/s/deploy/t_fe3fa2f4-070a-424e-b124-b6ce33779f90'},
  {id:'example-release-1',role:'release',file:'example_release_1.jpg',title:'Example release page',url:'https://chat.qwen.ai/s/deploy/t_d4b76f56-0282-46fa-b067-0c6c152ccba3'}
];
const PAGE_SLOTS={
  gameURL:{roles:['game']},
  heroCard:{roles:['hero_card']},
  bossIntro:{roles:['boss_intro']},
  releaseURL:{roles:['release']}
};


function starterURL(item){return STARTER_SITE_URL+STARTER_DIR+item.file}
function starterGalleryHTML(fieldKey,currentValue){
  const slot=STARTER_SLOTS[fieldKey];if(!slot)return '';
  const items=STARTER_IMAGES.filter(i=>slot.roles.includes(i.role));
  if(!items.length)return '';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return `<div class="starter" data-starter-field="${esc(fieldKey)}"><p class="starter-label">No image yet? Pick a ready example below.</p><div class="starter-list">${items.map(i=>{
    const src=STARTER_DIR+i.file,url=starterURL(i);
    return `<figure class="starter-item"><div class="starter-thumbwrap"><img class="starter-thumb" src="${esc(src)}" alt="${esc(i.title)}" loading="lazy" width="72" height="40"><img class="starter-big" src="${esc(src)}" alt="" loading="lazy" aria-hidden="true"></div><figcaption>${esc(i.title)}</figcaption><button type="button" class="starter-use" data-starter-use="${esc(i.id)}" data-field="${esc(fieldKey)}" data-url="${esc(url)}">Use</button><a class="starter-download" href="${esc(src)}" download="${esc(i.file)}">Download</a></figure>`;
  }).join('')}</div></div>`;
}
function pageExampleURL(item){return STARTER_SITE_URL+PAGE_EXAMPLE_DIR+item.file}
function pageExampleGalleryHTML(fieldKey,currentValue){
  const slot=PAGE_SLOTS[fieldKey];if(!slot)return '';
  const items=PAGE_EXAMPLES.filter(i=>slot.roles.includes(i.role));
  if(!items.length)return '';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return `<div class="starter" data-starter-field="${esc(fieldKey)}"><p class="starter-label">No page yet? Pick a ready example below.</p><div class="starter-list">${items.map(i=>{
    const src=PAGE_EXAMPLE_DIR+i.file;
    return `<figure class="starter-item"><div class="starter-thumbwrap"><img class="starter-thumb" src="${esc(src)}" alt="${esc(i.title)}" loading="lazy" width="72" height="40"><img class="starter-big" src="${esc(src)}" alt="" loading="lazy" aria-hidden="true"></div><figcaption>${esc(i.title)}</figcaption><button type="button" class="starter-use" data-starter-use="${esc(i.id)}" data-starter-kind="page" data-field="${esc(fieldKey)}" data-url="${esc(i.url)}">Use</button></figure>`;
  }).join('')}</div></div>`;
}
function publishedLinkHintHTML(fieldKey,currentValue){
  if(!PUBLISHED_PAGE_KEYS.has(fieldKey))return '';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return `<p class="publish-hint">${esc(PUBLISHED_LINK_HINT)}</p>`+pageExampleGalleryHTML(fieldKey,currentValue);
}
function starterDownloadHTML(fieldKeys,label){
  const items=[];const seen=new Set();
  for(const k of fieldKeys||[]){
    const slot=STARTER_SLOTS[k];if(!slot)continue;
    STARTER_IMAGES.filter(i=>slot.roles.includes(i.role)).forEach(i=>{if(!seen.has(i.id)){seen.add(i.id);items.push(i)}});
  }
  if(!items.length)return '';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const text=label||'Need a picture for Vidu? Download a ready example below (or right-click the picture and choose Save image).';
  return `<div class="starter"><p class="starter-label">${esc(text)}</p><div class="starter-list">${items.map(i=>{
    const src=STARTER_DIR+i.file;
    return `<figure class="starter-item"><div class="starter-thumbwrap"><img class="starter-thumb" src="${esc(src)}" alt="${esc(i.title)}" loading="lazy" width="72" height="40"><img class="starter-big" src="${esc(src)}" alt="" loading="lazy" aria-hidden="true"></div><figcaption>${esc(i.title)}</figcaption><a class="starter-download" href="${esc(src)}" download="${esc(i.file)}">Download</a></figure>`;
  }).join('')}</div></div>`;
}
function refreshStarters(root,getValue){
  if(!root)return;
  root.querySelectorAll('.starter-use').forEach(b=>{
    const used=String(getValue(b.dataset.field)||'').trim()===b.dataset.url;
    b.classList.toggle('is-used',used);
    b.textContent=used?'Used \u2713':'Use';
    b.setAttribute('aria-pressed',used?'true':'false');
  });
}
