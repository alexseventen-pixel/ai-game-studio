'use strict';
// Shared helpers. Image links are cleaned silently; no under-field hints or network checks.
const IMAGE_KEYS=new Set(['common','epic','legendary','heroImage','bossNormal','bossPhase2','arenaImage','cover','logo']);

function cleanImageURL(raw){
  let text=String(raw||'').trim().replace(/[\u200B-\u200D\uFEFF]/g,'');
  const match=text.match(/<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)
    ||text.match(/\[img\]\s*([^\[]+)\s*\[\/img\]/i)
    ||text.match(/!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/i)
    ||text.match(/(https?:\/\/i\.ibb\.co\/[^\s"'<>]+)/i)
    ||text.match(/(https?:\/\/i\.postimg\.cc\/[^\s"'<>]+)/i)
    ||text.match(/(https?:\/\/i\.imgur\.com\/[^\s"'<>]+)/i);
  if(match)text=match[1].trim().replace(/&amp;/g,'&');
  text=text.replace(/^["']|["']$/g,'').replace(/[\r\n\t]/g,'').trim();
  let m;
  if((m=text.match(/^https?:\/\/(?:www\.|m\.)?imgur\.com\/([A-Za-z0-9]{5,8})(?:[?#].*)?$/)))
    return `https://i.imgur.com/${m[1]}.png`;
  if((m=text.match(/^https?:\/\/drive\.google\.com\/(?:file\/d\/([\w-]{20,})|(?:open|uc)\?(?:.*&)?id=([\w-]{20,}))/)))
    return `https://lh3.googleusercontent.com/d/${m[1]||m[2]}`;
  return text;
}

// Kept for compatibility; never shows UI text under URL fields.
function isDirectImageURL(){return true}
function imageLinkWarning(){return ''}
function linkAdvice(){return null}
function livePreview(){}

const IMAGE_RULES=`\n\n[IMAGES - LINKS MAY LOOK MESSY]\nStudents may paste any of these for each image slot:\n1) a direct file link such as https://i.ibb.co/.../file.png\n2) an ImgBB viewer page such as https://ibb.co/xxxxx\n3) raw HTML embed / BBCode that contains an image URL\n4) a direct link on any website that ends in .jpg, .jpeg, .png or .webp (use it exactly as given)\n\nYou MUST:\n- If they pasted HTML or embed code, extract the real image URL (prefer https://i.ibb.co/... or https://i.postimg.cc/... found inside the HTML).\n- Prefer direct image URLs that start with https://i.ibb.co/ for every <img src> and CSS background-image. Do NOT use https://ibb.co/... viewer page URLs as image sources (they are HTML pages and will not load).\n- If only an ibb.co viewer page was given and you cannot resolve a direct i.ibb.co URL, show an "Image failed to load" placeholder in that slot and KEEP BUILDING. Do not refuse the build.\n- Use the student images only. Never invent, redraw, or replace the character art.\n- Keep natural proportions (object-fit: contain or cover as fits the layout). Never stretch faces.\n- If an image fails to load, show a clear "Image failed to load" placeholder in that slot and KEEP BUILDING the rest of the page. Do not stop, error out, or leave the page unfinished.\n`;

const IMAGE_RULES_SHORT=`\n\n[IMAGES]\nUse each image URL exactly as given, in a real <img src>. If a student pasted HTML embed code, take the image URL from inside it. Never use an ibb.co viewer page as an image source. If an image fails to load, show an "Image failed to load" box and KEEP BUILDING. Never redraw or replace the art.\n`;
const DEPLOY_FILE_RULE='Write everything in ONE index.html file: inline CSS and JavaScript, no frameworks, no build step, no extra files.';
const LINK_RULES=`\n\n[LINKS - THIS PAGE RUNS IN A LOCKED QWEN FRAME]\nA Qwen public page runs inside a locked frame, so clicking a link can do nothing there. Every link needs a backup the visitor can copy.\nFor PLAY GAME, MEET THE HERO and MEET THE BOSS build one card each:\n1) A big plain <a href="URL" target="_top" rel="noopener">BUTTON TEXT</a>. No JavaScript on it.\n2) Under the button, the full URL as small visible text in a <code class="url"> with user-select: all.\n3) Next to it a <button type="button" class="copylink" data-url="URL">Copy link</button>. Its small script puts the URL in a hidden <textarea> and runs document.execCommand("copy") (navigator.clipboard is blocked), then shows "Copied!". Add a short line: "Tip: if the button does nothing, copy the link and open it in a new tab."\nRules: no window.open and no location changes. No full-screen overlay above the content. Decorative layers (particles, glow, gradients) use pointer-events: none and a low z-index. Cards and buttons use position: relative and z-index: 2. A Coming soon control is a span, never a link.\n`;
const ENHANCE_RULES=`\n[ART ENHANCEMENT - ALLOWED]\nThe uploaded image is the centerpiece and must stay fully visible and recognizable; never replace it. You MAY enhance around and over it with CSS/SVG/canvas effects: animated frame, glowing aura, element-themed particles, a background scene in the same art style, light rays and sparks.\n`;

const SHORT_A11Y='Responsive, no horizontal overflow on phones, alt text on images.';

const UPLOAD_HELP='<p class="upload-tip">Upload your photo to <a href="https://imgbb.com" target="_blank" rel="noopener noreferrer">imgbb</a> to get a URL.</p><p class="upload-tip">Tip: in imgbb choose Direct links and copy the link that starts with i.ibb.co.</p><p class="upload-tip">Imgbb links are only for Qwen prompts. For Vidu, upload the image file itself, not an imgbb link.</p>';

const QWEN_NOTE='Use Thinking + Web Dev mode';

function guideShots(items){
  if(!items||!items.length)return '';
  return `<div class="guide-shots">${items.map(({src,caption})=>`
    <figure class="guide-shot">
      <img src="${src}" alt="${escapeGuide(caption||'Example')}" loading="lazy" width="160" height="120">
      ${caption?`<figcaption>${escapeGuide(caption)}</figcaption>`:''}
    </figure>`).join('')}</div>`;
}
function escapeGuide(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

async function copyWithFeedback(button,textarea,onMessage){
  const original=button.textContent;button.textContent='Copying…';button.classList.add('is-copying');button.setAttribute('aria-busy','true');
  let copied=false;
  try{if(navigator.clipboard?.writeText){await Promise.race([navigator.clipboard.writeText(textarea.value),new Promise((_,reject)=>setTimeout(()=>reject(Error('Clipboard timeout')),1500))]);copied=true}}catch{}
  if(!copied){try{textarea.focus();textarea.select();copied=document.execCommand('copy')}catch{}}
  button.classList.remove('is-copying');button.removeAttribute('aria-busy');button.classList.toggle('copied',copied);button.textContent=copied?'Copied!':'Select & copy';
  onMessage(copied?'Prompt copied - paste it into your AI chat':'Text selected. Press Ctrl+C or Cmd+C to copy.');
  if(!copied){textarea.focus();textarea.select()}
  setTimeout(()=>{if(button.isConnected){button.textContent=original;button.classList.remove('copied')}},2200);
}

function modeBadge(){return ''}
function toolLaunch(tool){
  if(tool==='video')return `<div class="launch"><a href="https://www.vidu.com" target="_blank" rel="noopener noreferrer">Open Vidu</a><span class="sub launch-note">Image to Video. Upload the image file, not an imgbb link.</span></div>`;
  if(tool==='image')return `<div class="launch"><a href="https://gemini.google.com" target="_blank" rel="noopener noreferrer">Open Gemini</a><span class="sub launch-note">Or paste into another image tool</span></div>`;
  if(tool==='web')return `<div class="launch"><a href="https://chat.qwen.ai" target="_blank" rel="noopener noreferrer">Open Qwen</a><span class="sub launch-note">${QWEN_NOTE}</span></div>`;
  return `<div class="launch"><a href="https://chat.qwen.ai" target="_blank" rel="noopener noreferrer">Open Qwen</a><span class="sub launch-note">Regular chat (text only)</span></div>`;
}

// ---- Per-prompt tool instructions ("Use: <Tool>" block under each prompt) ----
const TOOLS={
  gemini:{name:'Gemini',url:'https://gemini.google.com'},
  qwenweb:{name:'Qwen Web Dev',url:'https://chat.qwen.ai',label:'Open Qwen'},
  qwenchat:{name:'Qwen chat',url:'https://chat.qwen.ai',label:'Open Qwen'},
  vidu:{name:'Vidu',url:'https://www.vidu.com'},
  canva:{name:'Canva',url:'https://www.canva.com'},
  chatgpt:{name:'ChatGPT',url:'https://chatgpt.com'}
};
const HT_COPY='Click Copy prompt above.';
const HT_NEW_GEMINI=['Click Open Gemini. Start a NEW chat.','Paste the prompt in the box and press Enter.','Wait for the picture. Click it and download it.'];
const HT_SAME_GEMINI=['Go back to the SAME Gemini chat as before.','Paste the prompt and press Enter.','Download the new picture.'];
const HT_QWEN_WEB=['Click Open Qwen and sign in. It is free.','Under the chat box, click Web Dev and turn on Thinking.','Paste the prompt and press Enter. Wait for the page to appear.','Click Deploy, choose Public, and copy the link.'];
const HT_DEPLOY_FIX=['Wait until Qwen has finished writing the page.','Type: Put everything in one HTML file and finish the code. Then click Deploy again.','Refresh the Qwen page and check you are signed in. Then try Deploy again.'];
const HT_QWEN_SAME=['Go back to the SAME Qwen chat where you built your page.','Paste the prompt and press Enter.','Check the new version in the Preview.'];
const HT_QWEN_TEXT=['Click Open Qwen. Use the normal chat. Do not turn on Web Dev.','Paste the prompt and press Enter.'];
const HOWTO={
  hero1:{tool:'gemini',steps:HT_NEW_GEMINI,example:'A good result: one hero, full body, in the middle, on a plain background. No text on the picture.'},
  hero2:{tool:'gemini',steps:HT_SAME_GEMINI,example:'A good result: the same hero as before, now with a purple glow and stronger armor.'},
  hero3:{tool:'gemini',steps:HT_SAME_GEMINI,example:'A good result: the same hero again, now in golden armor with bright sparks and light.'},
  card:{tool:'qwenweb',steps:HT_QWEN_WEB,example:'A good result: a hero card with three buttons (Common, Epic, Legendary) that change the picture.'},
  boss1:{tool:'gemini',steps:HT_NEW_GEMINI,example:'A good result: one big boss, full body, in the middle, on a plain background. No text.'},
  boss2:{tool:'gemini',steps:HT_SAME_GEMINI,example:'A good result: the same boss, but bigger, with cracked armor and a bright glow.'},
  boss3:{tool:'gemini',steps:HT_SAME_GEMINI,example:'A good result: the same boss with ONE bright glowing weak spot.'},
  animate:{tool:'vidu',lead:'Vidu needs 2 things: a reference image (upload the file) + the prompt.',steps:['Click Open Vidu and sign in. It is free to start.','Choose Image to Video.','Upload your pictures as files from your computer. Download them first if you need to. You can also right-click a ready example image and choose Save image. Do not paste an imgbb link into Vidu. Upload the base boss picture as the first frame, and the Phase 2 boss picture as the last frame.','Click Copy prompt above and paste it into the prompt box.','Click Create. When the video is ready, download it (.mp4).'],example:'A good result: a 5 second video where the boss powers up and glows. It stays the same character.'},
  loreA:{tool:'qwenchat',steps:[...HT_QWEN_TEXT,'Copy the answer and paste it in the Lore passport box above.'],example:'A good result: four short parts called Origin, Powers, Weak spot and Entrance line.'},
  loreB:{tool:'qwenweb',steps:HT_QWEN_WEB,example:'A good result: a dark screen where the boss name flies in, then a red health bar, then the boss picture and the lore.'},
  poster:{tool:'gemini',steps:['Click Open Gemini. Start a NEW chat.','Click + and upload your hero picture and your boss picture.','Paste the prompt and press Enter.','Download the poster.'],example:'A good result: your hero on the left, your boss on the right and a big VS in the middle.'},
  arena:{tool:'gemini',steps:HT_NEW_GEMINI,example:'A good result: a wide empty arena with free space on the left and on the right. No characters and no text.'},
  build:{tool:'qwenweb',steps:[...HT_QWEN_WEB,'Press PLAY in the Preview to test your game.'],example:'A good result: a start screen with PLAY, then your hero on the left, your boss on the right and four buttons.'},
  fix:{tool:'qwenweb',steps:['Write your problem and the expected result in the boxes above. Skip this if everything works.',HT_COPY,...HT_QWEN_SAME],example:'Example problem: "SUPER can be used every turn." Expected result: "SUPER waits for 3 turns."'},
  balance:{tool:'qwenweb',steps:['Choose a balance change in the menu above. Skip this if the fight feels fine.',HT_COPY,...HT_QWEN_SAME],example:'Example: choose "Too easy" and the boss gets more health and hits harder in Phase 2.'},
  release:{tool:'qwenchat',steps:[...HT_QWEN_TEXT,'Copy the whole answer. You will paste it in step 3.'],example:'A good result: a short tagline, a 2 sentence description, three features and a call to action ending in PLAY.'},
  cover:{tool:'gemini',steps:['Click Open Gemini. Start a NEW chat.','Click + and upload your hero picture and your boss picture.','Paste the prompt and press Enter.','Download the cover.'],example:'A good result: hero on the left, boss on the right, bright light in the middle and empty dark space at the top.'},
  trailer:{tool:'vidu',lead:'Vidu needs 2 things: a reference image (upload the file) + the prompt.',steps:['Click Open Vidu and sign in. It is free to start.','Choose Image to Video.','Upload your cover picture as the reference image: the image file from your computer. Download it first if you need to. You can also right-click a ready example cover and choose Save image. Do not paste an imgbb link into Vidu.','Click Copy prompt above and paste it into the prompt box.','Click Create. When the video is ready, download it (.mp4).'],example:'A good result: a 5 second teaser where hero and boss power up and meet in a bright flash.'},
  releasePage:{tool:'qwenweb',steps:HT_QWEN_WEB,example:'A good result: a page with your cover at the top, a big PLAY GAME button and links to your hero and boss.'},
  pitch:{tool:'canva',steps:['Click Open Canva and sign in.','Choose Magic Design (AI presentation) and upload your screenshots.','Paste the prompt and press Enter.','Practice your 60 seconds.'],example:'A good result: 5 or 6 slides with your screenshots and only a few big words on each slide.'},
  gif:{tool:'chatgpt',steps:['Click Copy GIF prompt above.','Click Open ChatGPT and sign in. It is free.','Click + and upload your hero picture.','Paste the prompt and press Enter.','Download the GIF.'],example:'A good result: your hero does a short victory pose again and again. The look does not change.'}
};
function howtoHTML(key){
  const h=HOWTO[key];if(!h)return '';
  const t=TOOLS[h.tool];if(!t)return '';
  const steps=h.steps.some(s=>/^Click Copy/.test(s))?h.steps:[HT_COPY,...h.steps];
  return `<div class="howto" data-howto="${escapeGuide(key)}"><div class="howto-head"><strong>Use: ${escapeGuide(t.name)}</strong><a class="howto-open" href="${escapeGuide(t.url)}" target="_blank" rel="noopener noreferrer">${escapeGuide(t.label||'Open '+t.name)}</a></div>${h.lead?`<p class="howto-lead"><strong>${escapeGuide(h.lead)}</strong></p>`:''}<ol>${steps.map(s=>`<li>${escapeGuide(s)}</li>`).join('')}</ol><p class="howto-example">${escapeGuide(h.example)}</p>${h.tool==='qwenweb'&&h.steps.some(s=>/Deploy/.test(s))?`<div class="howto-fix"><strong>If Deploy does not work:</strong><ol>${HT_DEPLOY_FIX.map(s=>`<li>${escapeGuide(s)}</li>`).join('')}</ol></div>`:''}</div>`;
}

document.addEventListener('click',e=>{
  const shot=e.target.closest('.guide-shot');
  document.querySelectorAll('.guide-shot.is-open').forEach(el=>{if(el!==shot)el.classList.remove('is-open')});
  if(shot)shot.classList.toggle('is-open');
});
