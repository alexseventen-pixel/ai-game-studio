'use strict';
// Starter gallery for Lesson 3. Ready-made pictures hosted on this site.
// TO ADD A PICTURE: copy the file into assets/starter/ (about 1024 px wide, .jpg or .webp)
// and add one line to STARTER_IMAGES below. Nothing else needs to change.
//
// role (which slot a picture fits):
//   legendary    -> "Legendary hero image URL"
//   boss_base    -> "Base boss image URL"
//   boss_phase2  -> "Phase 2 image URL"
//   arena        -> "Arena image URL" (no starter arena yet)
//   hero_base, hero_epic -> saved for later use (not shown in Lesson 3)
const STARTER_SITE_URL='https://ai-game-studio-yrze.onrender.com/';
const STARTER_DIR='assets/starter/';
const STARTER_IMAGES=[
  {id:'hero-legendary-gold',role:'legendary',file:'hero_legendary_gold.jpg',title:'Golden steampunk hero'},
  {id:'hero-epic-purple',role:'hero_epic',file:'hero_epic_purple.jpg',title:'Purple steampunk hero'},
  {id:'hero-base',role:'hero_base',file:'hero_base.jpg',title:'Basic steampunk hero'},
  {id:'boss-base',role:'boss_base',file:'boss_base.jpg',title:'Golden golem boss'},
  {id:'boss-phase2',role:'boss_phase2',file:'boss_phase2.jpg',title:'Golem Phase 2 (cracked and glowing)'},
  {id:'arena-ruins-gold',role:'arena',file:'arena_ruins_gold.jpg',title:'Dark stone ruins, gold light'},
  {id:'arena-foundry-gold',role:'arena',file:'arena_foundry_gold.jpg',title:'Steampunk foundry, gold light'}
];
// Which URL field shows which roles. "badge" is the small label on the thumbnail.
const STARTER_SLOTS={
  heroImage:{roles:['legendary'],badge:'1 HERO'},
  bossNormal:{roles:['boss_base'],badge:'2 BOSS'},
  bossPhase2:{roles:['boss_phase2'],badge:'3 PHASE 2'},
  arenaImage:{roles:['arena'],badge:'4 ARENA'}
};
function starterURL(item){return STARTER_SITE_URL+STARTER_DIR+item.file}
function starterGalleryHTML(fieldKey,currentValue){
  const slot=STARTER_SLOTS[fieldKey];if(!slot)return '';
  const items=STARTER_IMAGES.filter(i=>slot.roles.includes(i.role));
  if(!items.length)return '';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  return `<div class="starter" data-starter-field="${esc(fieldKey)}"><p class="starter-label">No picture yet? Use a starter picture. Press Use and it goes in the box above.</p><div class="starter-list">${items.map(i=>{
    const src=STARTER_DIR+i.file,url=starterURL(i);
    return `<figure class="starter-item"><div class="starter-thumbwrap" tabindex="0"><img class="starter-thumb" src="${esc(src)}" alt="${esc(i.title)}" loading="lazy" width="148" height="81"><span class="starter-badge">${esc(slot.badge)}</span><img class="starter-big" src="${esc(src)}" alt="" loading="lazy" aria-hidden="true"></div><figcaption>${esc(i.title)}</figcaption><button type="button" class="starter-use" data-starter-use="${esc(i.id)}" data-field="${esc(fieldKey)}" data-url="${esc(url)}">Use</button></figure>`;
  }).join('')}</div></div>`;
}
// Marks the Use button "Used" when the field holds that picture's address.
function refreshStarters(root,getValue){
  if(!root)return;
  root.querySelectorAll('.starter-use').forEach(b=>{
    const used=String(getValue(b.dataset.field)||'').trim()===b.dataset.url;
    b.classList.toggle('is-used',used);
    b.textContent=used?'Used \u2713':'Use';
    b.setAttribute('aria-pressed',used?'true':'false');
  });
}
