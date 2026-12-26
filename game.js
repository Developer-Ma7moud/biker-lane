'use strict';

/* Biker Lane — original code and procedurally drawn artwork. */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (min, max) => min + Math.random() * (max - min);
const choice = items => items[Math.floor(Math.random() * items.length)];
const format = value => Math.round(value).toLocaleString('en-US');

const I18N = {
  ar: {
    score:'النقاط', distance:'المسافة', coins:'العملات', nitro:'نيترو', originalGame:'لعبة أصلية بالكامل',
    heroCopy:'انطلق بين الحارات، تجاوز الزحام، اجمع النجوم وافتح مراحل وموتوسيكلات جديدة.',
    stars:'نجوم', levelsOpen:'مراحل مفتوحة', bestScore:'أفضل نقاط', play:'العب الآن', levels:'المراحل',
    garage:'الجراج', settings:'الإعدادات', steer:'التوجيه', accelerate:'تسارع', touchHint:'أو اسحب على الشاشة',
    chooseRoute:'اختر الطريق', yourRide:'موتوسيكلك', paint:'لون الطلاء', speedStat:'السرعة',
    handlingStat:'التحكم', armorStat:'التحمل', preferences:'تفضيلاتك', sound:'الصوت',
    soundDesc:'محرك ومؤثرات أصلية', vibration:'الاهتزاز', vibrationDesc:'عند الاصطدام والتجاوز القريب',
    language:'اللغة', languageDesc:'العربية / English', resetProgress:'تصفير التقدم', paused:'إيقاف مؤقت',
    takeBreath:'خد نفسك', resume:'استكمال', restart:'إعادة المرحلة', mainMenu:'القائمة الرئيسية',
    nearMiss:'تجاوز قريب', nextLevel:'المرحلة التالية', retry:'العب تاني', level:'المرحلة',
    locked:'مقفولة', target:'الهدف', traffic:'زحام', light:'خفيف', medium:'متوسط', heavy:'كثيف', extreme:'شديد',
    selected:'مختار', select:'اختيار', unlockStars:'يفتح عند {n} نجوم', go:'انطلق!',
    winKicker:'وصلت لخط النهاية', winTitle:'فوز مستحق', loseKicker:'انتهت الجولة', loseTitle:'حادث على الطريق',
    combo:'تجاوز قريب ×{n}', repaired:'تم إصلاح الموتوسيكل', nitroPickup:'نيترو إضافي',
    progressReset:'تم تصفير التقدم', levelUnlocked:'انفتحت مرحلة جديدة', bikeUnlocked:'انفتح موتوسيكل جديد في الجراج',
    lastLevel:'أنهيت كل المراحل', confirmReset:'متأكد؟ اضغط تاني لتصفير التقدم'
  },
  en: {
    score:'Score', distance:'Distance', coins:'Coins', nitro:'Nitro', originalGame:'Fully original game',
    heroCopy:'Race between lanes, pass traffic, collect stars and unlock new routes and motorcycles.',
    stars:'Stars', levelsOpen:'Levels open', bestScore:'Best score', play:'Play now', levels:'Levels',
    garage:'Garage', settings:'Settings', steer:'Steer', accelerate:'Accelerate', touchHint:'Or swipe on screen',
    chooseRoute:'Choose your route', yourRide:'Your ride', paint:'Paint color', speedStat:'Speed',
    handlingStat:'Handling', armorStat:'Armor', preferences:'Preferences', sound:'Sound',
    soundDesc:'Original engine and effects', vibration:'Vibration', vibrationDesc:'On crashes and near misses',
    language:'Language', languageDesc:'العربية / English', resetProgress:'Reset progress', paused:'Paused',
    takeBreath:'Take a breath', resume:'Resume', restart:'Restart level', mainMenu:'Main menu',
    nearMiss:'Near misses', nextLevel:'Next level', retry:'Play again', level:'Level',
    locked:'Locked', target:'Target', traffic:'Traffic', light:'Light', medium:'Medium', heavy:'Heavy', extreme:'Extreme',
    selected:'Selected', select:'Select', unlockStars:'Unlocks at {n} stars', go:'GO!',
    winKicker:'Finish line reached', winTitle:'Clean victory', loseKicker:'Run over', loseTitle:'Crash on the road',
    combo:'Near miss ×{n}', repaired:'Motorcycle repaired', nitroPickup:'Extra nitro',
    progressReset:'Progress reset', levelUnlocked:'A new level is unlocked', bikeUnlocked:'A new motorcycle is in the garage',
    lastLevel:'You finished every level', confirmReset:'Sure? Tap again to reset progress'
  }
};

const LEVELS = [
  { id:1, name:{ar:'غروب المدينة',en:'City Sunset'}, target:1200, baseSpeed:74, maxSpeed:132, traffic:.72, trafficKey:'light', sky:['#2b1b4d','#b83a5e','#ff8a3d'], sun:'#ffd166', city:'#1b1638', ground:'#171126', road:'#252b3a' },
  { id:2, name:{ar:'طريق الساحل',en:'Coastal Run'}, target:1600, baseSpeed:80, maxSpeed:142, traffic:.92, trafficKey:'medium', sky:['#0b3b5e','#0e7c9c','#7dd3fc'], sun:'#fef3c7', city:'#12344d', ground:'#0b2b35', road:'#263241' },
  { id:3, name:{ar:'نيون الليل',en:'Neon Night'}, target:2000, baseSpeed:86, maxSpeed:154, traffic:1.08, trafficKey:'medium', sky:['#050816','#172554','#4c1d95'], sun:'#e0f2fe', city:'#090d24', ground:'#090b18', road:'#202638' },
  { id:4, name:{ar:'ممر الصحراء',en:'Desert Pass'}, target:2400, baseSpeed:92, maxSpeed:164, traffic:1.22, trafficKey:'heavy', sky:['#431407','#c2410c','#fbbf24'], sun:'#fff7ed', city:'#5b2a18', ground:'#3b1d10', road:'#332b2b' },
  { id:5, name:{ar:'عاصفة الميناء',en:'Harbor Storm'}, target:2900, baseSpeed:98, maxSpeed:176, traffic:1.38, trafficKey:'heavy', sky:['#111827','#334155','#64748b'], sun:'#e2e8f0', city:'#172033', ground:'#111827', road:'#242b36' },
  { id:6, name:{ar:'أسطورة منتصف الليل',en:'Midnight Legend'}, target:3500, baseSpeed:106, maxSpeed:192, traffic:1.58, trafficKey:'extreme', sky:['#020617','#1e1b4b','#7c2d12'], sun:'#fde68a', city:'#070b1d', ground:'#070812', road:'#1f2433' }
];

const BIKES = [
  { id:'falcon', name:'Falcon', desc:{ar:'متوازن وسهل التحكم',en:'Balanced and friendly'}, unlock:0, speed:.72, handling:.76, armor:.66, accent:'#ff7a18', body:'#f97316', dark:'#431407' },
  { id:'viper', name:'Viper', desc:{ar:'خفيف وينعطف بسرعة',en:'Light and razor sharp'}, unlock:6, speed:.84, handling:.96, armor:.54, accent:'#22d3ee', body:'#0891b2', dark:'#083344' },
  { id:'titan', name:'Titan', desc:{ar:'قوة وتحمل استثنائي',en:'Powerful and tough'}, unlock:12, speed:.98, handling:.68, armor:1, accent:'#a78bfa', body:'#7c3aed', dark:'#2e1065' }
];
const PAINTS = ['#f97316','#ef4444','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899','#f8fafc','#111827'];
const SAVE_KEY = 'biker-lane-original-v1';

const defaultSave = () => ({
  lang:'ar', sound:true, vibration:true, unlockedLevel:1, stars:{}, bestScore:0,
  wallet:0, selectedBike:'falcon', paint:'#f97316', seenBikeUnlocks:['falcon']
});
function loadSave(){
  try { return { ...defaultSave(), ...(JSON.parse(localStorage.getItem(SAVE_KEY)) || {}) }; }
  catch { return defaultSave(); }
}
let save = loadSave();
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {} };
const t = key => I18N[save.lang][key] || key;
const totalStars = () => Object.values(save.stars).reduce((sum, value) => sum + Number(value || 0), 0);
const selectedBike = () => BIKES.find(bike => bike.id === save.selectedBike) || BIKES[0];

const canvas = $('#gameCanvas');
const ctx = canvas.getContext('2d');
const garageCanvas = $('#garageCanvas');
const garageCtx = garageCanvas.getContext('2d');
let W = 0, H = 0, DPR = 1;

const game = {
  screen:'menu', level:LEVELS[0], time:0, last:performance.now(), distance:0, score:0,
  coins:0, nearMisses:0, combo:0, comboTimer:0, speed:0, lane:1.5, laneVelocity:0,
  tilt:0, nitro:.68, durability:3, invulnerable:0, shake:0, flash:0,
  obstacles:[], pickups:[], particles:[], spawnTimer:.4, pickupTimer:1.4, roadOffset:0,
  countdown:0, finished:false, keys:{}, touch:{}, menuTraffic:[]
};
for (let i = 0; i < 7; i++) {
  game.menuTraffic.push({ lane:i % 4, y:Math.random(), speed:rand(.018,.045), color:choice(['#334155','#7f1d1d','#164e63','#713f12','#312e81']), type:choice(['car','car','truck']) });
}

function resize(){
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
  ctx.setTransform(DPR,0,0,DPR,0,0);
}
window.addEventListener('resize', resize);
resize();

/* Original WebAudio synth: engine, coin, crash, UI and win sounds. */
const audio = {
  ctx:null, master:null, engineOsc:null, engineGain:null, engineFilter:null,
  ensure(){
    if (!save.sound) return false;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;
      this.ctx = new AudioCtor();
      this.master = this.ctx.createGain(); this.master.gain.value = .72; this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  },
  tone(freq, duration=.12, type='sine', volume=.16, slideTo=null, delay=0){
    if (!this.ensure()) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + duration);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    osc.connect(gain); gain.connect(this.master); osc.start(now); osc.stop(now + duration + .03);
  },
  noise(duration=.25, volume=.22, frequency=700){
    if (!this.ensure()) return;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.ctx.createBufferSource(); source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = frequency;
    const gain = this.ctx.createGain(); gain.gain.value = volume;
    source.connect(filter); filter.connect(gain); gain.connect(this.master); source.start();
  },
  click(){ this.tone(620,.055,'triangle',.07,840); },
  coin(){ this.tone(1046,.09,'sine',.11); this.tone(1568,.14,'sine',.1,null,.055); },
  near(){ this.noise(.16,.07,2600); this.tone(880,.12,'triangle',.06,1320); },
  crash(){ this.noise(.42,.3,520); this.tone(120,.38,'sawtooth',.16,42); },
  win(){ [523,659,784,1046].forEach((f,i) => this.tone(f,.22,'triangle',.13,null,i*.11)); },
  lose(){ [392,330,262,196].forEach((f,i) => this.tone(f,.24,'triangle',.11,null,i*.13)); },
  startEngine(){
    if (!this.ensure() || this.engineOsc) return;
    this.engineOsc = this.ctx.createOscillator();
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineGain = this.ctx.createGain();
    this.engineOsc.type = 'sawtooth'; this.engineOsc.frequency.value = 58;
    this.engineFilter.type = 'lowpass'; this.engineFilter.frequency.value = 420;
    this.engineGain.gain.value = .018;
    this.engineOsc.connect(this.engineFilter); this.engineFilter.connect(this.engineGain); this.engineGain.connect(this.master);
    this.engineOsc.start();
  },
  updateEngine(speedRatio, boosting){
    if (!this.engineOsc || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.engineOsc.frequency.setTargetAtTime(55 + speedRatio * 118 + (boosting ? 24 : 0), now, .06);
    this.engineFilter.frequency.setTargetAtTime(380 + speedRatio * 980, now, .08);
    this.engineGain.gain.setTargetAtTime(save.sound ? .016 + speedRatio * .026 : 0, now, .08);
  },
  stopEngine(){
    if (!this.engineOsc) return;
    try { this.engineOsc.stop(); } catch {}
    this.engineOsc = this.engineGain = this.engineFilter = null;
  }
};
function vibrate(pattern){ if (save.vibration && navigator.vibrate) navigator.vibrate(pattern); }
let toastTimer = 0;
function toast(message){
  const el = $('#toast'); el.textContent = message; el.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

function applyLanguage(){
  document.documentElement.lang = save.lang;
  document.documentElement.dir = save.lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $('#langBtn').textContent = save.lang === 'ar' ? 'EN' : 'عربي';
  $('#settingsLangBtn').textContent = save.lang === 'ar' ? 'English' : 'العربية';
  updateMenuStats(); renderLevels(); renderGarage(); updateSettings(); updateHud(true);
}
function updateMenuStats(){
  $('#walletCoins').textContent = format(save.wallet);
  $('#statStars').textContent = totalStars();
  $('#statLevels').textContent = `${save.unlockedLevel}/${LEVELS.length}`;
  $('#statBest').textContent = format(save.bestScore);
}
function showPanel(id){
  ['menuPanel','levelsPanel','garagePanel','settingsPanel','pausePanel','endPanel'].forEach(panelId => {
    $('#' + panelId).classList.toggle('hidden', panelId !== id);
  });
  $('#overlay').classList.toggle('hidden', !id);
}
function showMenu(){
  game.screen = 'menu'; audio.stopEngine();
  $('#hud').classList.add('hidden'); $('#touchControls').classList.add('hidden');
  updateMenuStats(); showPanel('menuPanel');
}
function openSheet(id){
  audio.click(); showPanel(id);
  if (id === 'levelsPanel') renderLevels();
  if (id === 'garagePanel') renderGarage();
  if (id === 'settingsPanel') updateSettings();
}
function updateSettings(){
  $('#soundToggle').setAttribute('aria-checked', String(save.sound));
  $('#vibrationToggle').setAttribute('aria-checked', String(save.vibration));
  $('#soundBtn').classList.toggle('muted', !save.sound);
}
function starText(count){
  const star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.1-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9 2.9-6Z" fill="currentColor"/></svg>';
  return [1,2,3].map(i => `<span class="${i <= count ? '' : 'off'}">${star}</span>`).join('');
}
function renderLevels(){
  const grid = $('#levelGrid'); if (!grid) return;
  grid.innerHTML = LEVELS.map(level => {
    const locked = level.id > save.unlockedLevel;
    const stars = save.stars[level.id] || 0;
    return `<button class="level-card" type="button" data-level="${level.id}" ${locked ? 'disabled' : ''}
      style="--level-a:${level.sky[1]};--level-b:${level.sky[0]}">
      <span class="level-top"><span class="level-num">${t('level')} ${level.id}</span><span class="level-stars">${starText(stars)}</span></span>
      <h3>${level.name[save.lang]}</h3>
      <p>${locked ? t('locked') : `${t('target')}: ${format(level.target)}m`}</p>
      <span class="level-meta"><span>${format(level.target)}m</span><span>${t('traffic')}: ${t(level.trafficKey)}</span></span>
      ${locked ? '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2m-12 0h14v10H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' : ''}
    </button>`;
  }).join('');
  $$('.level-card', grid).forEach(card => card.addEventListener('click', () => startLevel(Number(card.dataset.level))));
}
function renderGarage(){
  const list = $('#bikeList'); if (!list) return;
  const stars = totalStars(), bike = selectedBike();
  $('#bikeName').textContent = bike.name;
  $('#bikeDesc').textContent = bike.desc[save.lang];
  $('#statSpeed').style.width = `${bike.speed * 100}%`;
  $('#statHandling').style.width = `${bike.handling * 100}%`;
  $('#statArmor').style.width = `${bike.armor * 100}%`;
  list.innerHTML = BIKES.map(item => {
    const locked = stars < item.unlock, selected = item.id === save.selectedBike;
    return `<button class="bike-option ${selected ? 'selected' : ''}" type="button" data-bike="${item.id}" ${locked ? 'disabled' : ''}>
      <span><strong>${item.name}</strong><small>${locked ? t('unlockStars').replace('{n}', item.unlock) : item.desc[save.lang]}</small></span>
      <span class="bike-dot" style="background:${item.body}"></span>
    </button>`;
  }).join('');
  $$('.bike-option', list).forEach(button => button.addEventListener('click', () => {
    save.selectedBike = button.dataset.bike; save.paint = selectedBike().body; persist(); audio.click(); renderGarage();
  }));
  $('#colorList').innerHTML = PAINTS.map(color =>
    `<button class="color-swatch ${save.paint === color ? 'selected' : ''}" type="button" data-color="${color}" style="background:${color}" aria-label="${color}"></button>`
  ).join('');
  $$('.color-swatch').forEach(button => button.addEventListener('click', () => {
    save.paint = button.dataset.color; persist(); audio.click(); renderGarage();
  }));
  drawGaragePreview();
}

/* ---------- Procedural artwork ---------- */
function roadGeometry(y = H){
  const horizon = H * .19;
  const depth = clamp((y - horizon) / Math.max(1, H - horizon), 0, 1);
  const bottomWidth = Math.min(W * .82, 720);
  const topWidth = Math.min(W * .34, 300);
  const width = lerp(topWidth, bottomWidth, Math.pow(depth, .82));
  return { horizon, depth, width, left:W / 2 - width / 2, right:W / 2 + width / 2, laneWidth:width / 4 };
}
function laneX(lane, y){
  const road = roadGeometry(y);
  return road.left + road.laneWidth * (lane + .5);
}
function roundedRect(c, x, y, w, h, r){
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function shade(hex, amount){
  const n = parseInt(hex.replace('#',''), 16);
  const r = clamp((n >> 16) + amount, 0, 255), g = clamp(((n >> 8) & 255) + amount, 0, 255), b = clamp((n & 255) + amount, 0, 255);
  return `rgb(${r},${g},${b})`;
}
function drawBackground(now){
  const level = game.level;
  const sky = ctx.createLinearGradient(0,0,0,H * .58);
  sky.addColorStop(0, level.sky[0]); sky.addColorStop(.58, level.sky[1]); sky.addColorStop(1, level.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0,0,W,H);
  const horizon = H * .19;
  const sunX = W * (save.lang === 'ar' ? .76 : .24), sunY = H * .13;
  const glow = ctx.createRadialGradient(sunX,sunY,4,sunX,sunY,Math.min(W,H)*.34);
  glow.addColorStop(0, level.sun); glow.addColorStop(.12, level.sun + 'cc'); glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow; ctx.fillRect(0,0,W,H*.55);
  ctx.beginPath(); ctx.arc(sunX,sunY,Math.max(24,Math.min(W,H)*.045),0,Math.PI*2); ctx.fillStyle = level.sun; ctx.fill();

  // Stars / distant particles in darker levels.
  if (level.id === 3 || level.id === 6) {
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 70; i++) {
      const x = ((i * 137.5) % W), y = ((i * 71.3) % (H*.34));
      ctx.globalAlpha = .25 + ((i * 17) % 10) / 16;
      ctx.fillRect(x,y,1.6,1.6);
    }
    ctx.globalAlpha = 1;
  }
  // Layered skyline and hills.
  for (let layer = 0; layer < 2; layer++) {
    ctx.beginPath(); ctx.moveTo(0,horizon + 18 + layer*18);
    const step = layer ? 54 : 82;
    for (let x = 0; x <= W + step; x += step) {
      const seed = Math.sin((x + layer * 300) * .021) * .5 + Math.sin((x + 90) * .008) * .5;
      const height = (layer ? 34 : 58) + Math.abs(seed) * (layer ? 54 : 82);
      ctx.lineTo(x, horizon + 22 + layer*18 - height);
      ctx.lineTo(x + step * .55, horizon + 22 + layer*18 - height);
    }
    ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath();
    ctx.fillStyle = layer ? level.city : shade(level.city.startsWith('#') ? level.city : '#1b1638', 18);
    ctx.globalAlpha = layer ? .96 : .62; ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.fillStyle = level.ground; ctx.fillRect(0,horizon+24,W,H-horizon);
  // Side light streaks / ground texture.
  ctx.strokeStyle = 'rgba(255,255,255,.055)'; ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) {
    const y = horizon + 34 + ((i * 73 + game.roadOffset * (1 + i % 3)) % Math.max(80,H-horizon));
    ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W*.18,y+18); ctx.moveTo(W,y); ctx.lineTo(W*.82,y+18); ctx.stroke();
  }
}
function drawRoad(){
  const horizon = H * .19, top = roadGeometry(horizon), bottom = roadGeometry(H);
  // Shoulders.
  ctx.beginPath(); ctx.moveTo(top.left-14,horizon); ctx.lineTo(top.right+14,horizon); ctx.lineTo(bottom.right+34,H); ctx.lineTo(bottom.left-34,H); ctx.closePath();
  ctx.fillStyle = '#111827'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(top.left,horizon); ctx.lineTo(top.right,horizon); ctx.lineTo(bottom.right,H); ctx.lineTo(bottom.left,H); ctx.closePath();
  const asphalt = ctx.createLinearGradient(0,horizon,0,H);
  asphalt.addColorStop(0, shade(game.level.road, 18)); asphalt.addColorStop(1, game.level.road);
  ctx.fillStyle = asphalt; ctx.fill();
  // Edge glow.
  ctx.lineCap = 'round';
  [[top.left,bottom.left,'#ff7a18'],[top.right,bottom.right,'#22d3ee']].forEach(([x1,x2,color]) => {
    ctx.beginPath(); ctx.moveTo(x1,horizon); ctx.lineTo(x2,H); ctx.strokeStyle = color; ctx.lineWidth = 4;
    ctx.shadowColor = color; ctx.shadowBlur = 13; ctx.stroke(); ctx.shadowBlur = 0;
  });
  // Moving lane dashes.
  ctx.fillStyle = 'rgba(248,250,252,.88)';
  for (let lane = 1; lane < 4; lane++) {
    for (let i = -1; i < 15; i++) {
      const progress = ((i / 14) + (game.roadOffset % 1)) % 1;
      const y = lerp(horizon, H + 70, Math.pow(progress, 1.55));
      const road = roadGeometry(y);
      const x = road.left + road.laneWidth * lane;
      const dashH = lerp(5, 52, road.depth), dashW = lerp(2, 7, road.depth);
      ctx.globalAlpha = .25 + road.depth * .75;
      roundedRect(ctx,x-dashW/2,y-dashH/2,dashW,dashH,dashW/2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Street lights.
  for (let i = 0; i < 7; i++) {
    const progress = ((i / 7) + (game.roadOffset * .55 % 1)) % 1;
    const y = lerp(horizon+8,H+30,Math.pow(progress,1.5));
    const road = roadGeometry(y), scale = .35 + road.depth;
    [-1,1].forEach(side => {
      const x = side < 0 ? road.left - 28*scale : road.right + 28*scale;
      ctx.strokeStyle = 'rgba(226,232,240,.55)'; ctx.lineWidth = Math.max(1,3*scale);
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-54*scale); ctx.lineTo(x-side*22*scale,y-54*scale); ctx.stroke();
      ctx.beginPath(); ctx.arc(x-side*24*scale,y-54*scale,4*scale,0,Math.PI*2);
      ctx.fillStyle = '#fde68a'; ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 16*scale; ctx.fill(); ctx.shadowBlur = 0;
    });
  }
}
function drawShadow(x,y,w,h,alpha=.34){
  ctx.save(); ctx.translate(x,y); ctx.scale(1,h/Math.max(1,w));
  const g = ctx.createRadialGradient(0,0,2,0,0,w/2);
  g.addColorStop(0,`rgba(0,0,0,${alpha})`); g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0,0,w/2,0,Math.PI*2); ctx.fill(); ctx.restore();
}
function drawBike(c, x, y, scale, bike, paint, tilt=0, nitro=false, ghost=false){
  c.save(); c.translate(x,y); c.rotate(tilt); c.scale(scale,scale);
  if (ghost) c.globalAlpha = .45;
  drawShadowOn(c,0,58,96,28,.4);
  if (nitro) {
    const flame = c.createLinearGradient(0,48,0,112);
    flame.addColorStop(0,'rgba(255,255,255,.95)'); flame.addColorStop(.25,'rgba(34,211,238,.9)');
    flame.addColorStop(.65,'rgba(59,130,246,.55)'); flame.addColorStop(1,'transparent');
    c.beginPath(); c.moveTo(-13,48); c.quadraticCurveTo(0,122,13,48); c.quadraticCurveTo(0,66,-13,48);
    c.fillStyle = flame; c.shadowColor = '#22d3ee'; c.shadowBlur = 24; c.fill(); c.shadowBlur = 0;
  }
  // Rear wheel and swingarm.
  c.fillStyle = '#090d16'; roundedRect(c,-13,22,26,58,13); c.fill();
  c.fillStyle = '#1f2937'; roundedRect(c,-8,27,16,48,8); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-7,34); c.lineTo(7,70); c.moveTo(7,34); c.lineTo(-7,70); c.stroke();
  c.strokeStyle = '#94a3b8'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-18,52); c.lineTo(-8,22); c.moveTo(18,52); c.lineTo(8,22); c.stroke();
  // Exhausts.
  [-24,24].forEach(ex => {
    const grad = c.createLinearGradient(ex-7,0,ex+7,0);
    grad.addColorStop(0,'#64748b'); grad.addColorStop(.45,'#f8fafc'); grad.addColorStop(1,'#475569');
    c.fillStyle = grad; roundedRect(c,ex-7,28,14,38,7); c.fill();
    c.fillStyle = '#111827'; c.beginPath(); c.ellipse(ex,64,5.5,4,0,0,Math.PI*2); c.fill();
  });
  // Body / tail.
  const bodyGrad = c.createLinearGradient(-38,0,38,0);
  bodyGrad.addColorStop(0, shade(paint,-42)); bodyGrad.addColorStop(.42, paint); bodyGrad.addColorStop(.58, shade(paint,42)); bodyGrad.addColorStop(1, shade(paint,-48));
  c.beginPath();
  c.moveTo(0,-58); c.bezierCurveTo(25,-52,39,-28,36,4); c.bezierCurveTo(34,30,20,48,0,54);
  c.bezierCurveTo(-20,48,-34,30,-36,4); c.bezierCurveTo(-39,-28,-25,-52,0,-58); c.closePath();
  c.fillStyle = bodyGrad; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 14; c.fill(); c.shadowBlur = 0;
  c.beginPath(); c.moveTo(0,-58); c.bezierCurveTo(13,-38,15,-8,8,34); c.lineTo(-8,34); c.bezierCurveTo(-15,-8,-13,-38,0,-58);
  c.fillStyle = 'rgba(255,255,255,.2)'; c.fill();
  // Seat and tail light.
  c.fillStyle = '#111827'; roundedRect(c,-17,-8,34,43,15); c.fill();
  c.fillStyle = '#1f2937'; roundedRect(c,-12,-2,24,31,11); c.fill();
  c.fillStyle = '#fb7185'; c.shadowColor = '#f43f5e'; c.shadowBlur = 16;
  roundedRect(c,-15,39,30,8,4); c.fill(); c.shadowBlur = 0;
  // Rider legs, torso, arms, helmet.
  c.strokeStyle = '#172033'; c.lineWidth = 17; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-13,5); c.quadraticCurveTo(-36,18,-31,43); c.moveTo(13,5); c.quadraticCurveTo(36,18,31,43); c.stroke();
  c.strokeStyle = bike.dark; c.lineWidth = 15;
  c.beginPath(); c.moveTo(-18,-27); c.quadraticCurveTo(-43,-16,-48,7); c.moveTo(18,-27); c.quadraticCurveTo(43,-16,48,7); c.stroke();
  const jacket = c.createLinearGradient(-28,0,28,0);
  jacket.addColorStop(0,bike.dark); jacket.addColorStop(.5,shade(bike.dark,38)); jacket.addColorStop(1,bike.dark);
  c.beginPath(); c.moveTo(-25,-34); c.quadraticCurveTo(0,-48,25,-34); c.quadraticCurveTo(31,2,18,18); c.lineTo(-18,18); c.quadraticCurveTo(-31,2,-25,-34); c.closePath();
  c.fillStyle = jacket; c.fill();
  c.strokeStyle = bike.accent; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-17,-29); c.quadraticCurveTo(0,-18,17,-29); c.stroke();
  c.fillStyle = '#0f172a'; c.beginPath(); c.arc(-49,9,8,0,Math.PI*2); c.arc(49,9,8,0,Math.PI*2); c.fill();
  // Handlebar / mirrors.
  c.strokeStyle = '#cbd5e1'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(-52,5); c.quadraticCurveTo(0,-7,52,5); c.stroke();
  [-55,55].forEach(mx => { c.fillStyle = '#0f172a'; roundedRect(c,mx-9,-17,18,12,5); c.fill(); c.fillStyle = '#bae6fd'; roundedRect(c,mx-6,-14,12,6,3); c.fill(); });
  const helmet = c.createRadialGradient(-8,-66,4,0,-52,31);
  helmet.addColorStop(0,'#ffffff'); helmet.addColorStop(.28,paint); helmet.addColorStop(1,shade(paint,-55));
  c.beginPath(); c.arc(0,-52,27,0,Math.PI*2); c.fillStyle = helmet; c.shadowColor = 'rgba(0,0,0,.38)'; c.shadowBlur = 12; c.fill(); c.shadowBlur = 0;
  c.beginPath(); c.arc(0,-57,20,Math.PI*1.08,Math.PI*1.92); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.stroke();
  c.fillStyle = '#0f172a'; roundedRect(c,-19,-61,38,13,7); c.fill();
  c.fillStyle = 'rgba(125,211,252,.85)'; roundedRect(c,-15,-58,30,6,3); c.fill();
  c.restore();
}
function drawShadowOn(c,x,y,w,h,alpha){
  c.save(); c.translate(x,y); c.scale(1,h/w);
  const g = c.createRadialGradient(0,0,2,0,0,w/2);
  g.addColorStop(0,`rgba(0,0,0,${alpha})`); g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0,0,w/2,0,Math.PI*2); c.fill(); c.restore();
}
function drawCar(x,y,scale,color,type='car'){
  ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale);
  drawShadowOn(ctx,0,type==='truck'?72:58,type==='truck'?112:104,30,.38);
  ctx.fillStyle = '#080b12';
  [[-43,28],[31,28],[-43,-42],[31,-42]].forEach(([wx,wy]) => { roundedRect(ctx,wx,wy,13,34,6); ctx.fill(); });
  if (type === 'truck') {
    const cargo = ctx.createLinearGradient(-48,0,48,0);
    cargo.addColorStop(0,shade(color,-38)); cargo.addColorStop(.5,shade(color,28)); cargo.addColorStop(1,shade(color,-44));
    ctx.fillStyle = cargo; roundedRect(ctx,-49,-76,98,132,13); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 3;
    for (let i=-2;i<=2;i++){ ctx.beginPath(); ctx.moveTo(i*18,-68); ctx.lineTo(i*18,48); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.16)'; roundedRect(ctx,-38,-58,76,22,7); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.font = '900 17px Arial'; ctx.textAlign = 'center'; ctx.fillText('LANE',0,-42);
  } else {
    const body = ctx.createLinearGradient(-48,0,48,0);
    body.addColorStop(0,shade(color,-45)); body.addColorStop(.42,color); body.addColorStop(.62,shade(color,42)); body.addColorStop(1,shade(color,-50));
    ctx.beginPath();
    ctx.moveTo(-45,52); ctx.quadraticCurveTo(-50,8,-40,-18); ctx.quadraticCurveTo(-31,-48,-14,-58);
    ctx.lineTo(14,-58); ctx.quadraticCurveTo(31,-48,40,-18); ctx.quadraticCurveTo(50,8,45,52);
    ctx.quadraticCurveTo(0,64,-45,52); ctx.closePath(); ctx.fillStyle = body;
    ctx.shadowColor = 'rgba(0,0,0,.38)'; ctx.shadowBlur = 13; ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#0f172a'; roundedRect(ctx,-31,-55,62,42,14); ctx.fill();
    const glass = ctx.createLinearGradient(0,-55,0,-13);
    glass.addColorStop(0,'#bae6fd'); glass.addColorStop(.45,'#164e63'); glass.addColorStop(1,'#0f172a');
    ctx.fillStyle = glass; roundedRect(ctx,-27,-51,54,34,11); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(-20,-49); ctx.lineTo(-5,-49); ctx.lineTo(-17,-18); ctx.lineTo(-27,-18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(color,-24); roundedRect(ctx,-38,-4,76,43,12); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; roundedRect(ctx,-30,4,60,7,4); ctx.fill();
    if (type === 'sport') {
      ctx.fillStyle = '#0f172a'; roundedRect(ctx,-48,-25,96,10,5); ctx.fill();
      ctx.fillRect(-35,-17,8,18); ctx.fillRect(27,-17,8,18);
    }
  }
  // Tail lights, plate, bumper.
  ctx.fillStyle = '#fb7185'; ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 15;
  roundedRect(ctx,-42,38,25,10,5); ctx.fill(); roundedRect(ctx,17,38,25,10,5); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#f8fafc'; roundedRect(ctx,-17,39,34,15,3); ctx.fill();
  ctx.fillStyle = '#111827'; ctx.font = '900 9px Arial'; ctx.textAlign = 'center'; ctx.fillText('BL-26',0,50);
  ctx.fillStyle = 'rgba(0,0,0,.34)'; roundedRect(ctx,-46,55,92,9,5); ctx.fill();
  ctx.restore();
}
function drawObstacle(obstacle){
  const y = obstacle.y, road = roadGeometry(y), x = laneX(obstacle.lane,y);
  const scale = (.28 + road.depth * .92) * (obstacle.type === 'truck' ? 1.08 : 1);
  if (obstacle.type === 'cone') {
    ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale); drawShadowOn(ctx,0,38,62,18,.34);
    ctx.fillStyle = '#7c2d12'; roundedRect(ctx,-29,28,58,12,4); ctx.fill();
    const grad = ctx.createLinearGradient(-24,0,24,0); grad.addColorStop(0,'#c2410c'); grad.addColorStop(.5,'#fb923c'); grad.addColorStop(1,'#9a3412');
    ctx.beginPath(); ctx.moveTo(0,-48); ctx.lineTo(25,31); ctx.lineTo(-25,31); ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
    ctx.fillStyle = '#fff7ed'; ctx.beginPath(); ctx.moveTo(-13,-3); ctx.lineTo(13,-3); ctx.lineTo(18,15); ctx.lineTo(-18,15); ctx.closePath(); ctx.fill();
    ctx.restore(); return;
  }
  if (obstacle.type === 'barrier') {
    ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale); drawShadowOn(ctx,0,42,112,22,.36);
    ctx.fillStyle = '#1f2937'; ctx.fillRect(-48,-4,12,48); ctx.fillRect(36,-4,12,48);
    roundedRect(ctx,-58,-38,116,42,8); ctx.fillStyle = '#f8fafc'; ctx.fill();
    ctx.save(); roundedRect(ctx,-58,-38,116,42,8); ctx.clip(); ctx.fillStyle = '#f97316';
    for (let i=-3;i<4;i++){ ctx.save(); ctx.translate(i*28,-38); ctx.rotate(.65); ctx.fillRect(-8,-12,16,78); ctx.restore(); }
    ctx.restore(); ctx.strokeStyle = 'rgba(15,23,42,.35)'; ctx.lineWidth = 3; roundedRect(ctx,-58,-38,116,42,8); ctx.stroke();
    ctx.restore(); return;
  }
  drawCar(x,y,scale,obstacle.color,obstacle.type);
}
function drawPickup(pickup, now){
  const y = pickup.y, road = roadGeometry(y), x = laneX(pickup.lane,y);
  const scale = .3 + road.depth * .85;
  const bob = Math.sin(now / 180 + pickup.seed) * 5 * scale;
  ctx.save(); ctx.translate(x,y+bob); ctx.scale(scale,scale);
  drawShadowOn(ctx,0,34,54,15,.28);
  if (pickup.type === 'coin' || pickup.type === 'star') {
    const squeeze = Math.abs(Math.cos(now / 240 + pickup.seed)) * .72 + .28;
    ctx.scale(squeeze,1);
    ctx.beginPath(); ctx.arc(0,0,24,0,Math.PI*2);
    const grad = ctx.createRadialGradient(-7,-8,3,0,0,26);
    grad.addColorStop(0,'#fff7cc'); grad.addColorStop(.45,'#fbbf24'); grad.addColorStop(1,'#b45309');
    ctx.fillStyle = grad; ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff7cc'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    for (let i=0;i<10;i++){
      const r = i % 2 ? 7 : 15, a = -Math.PI/2 + i*Math.PI/5;
      const px = Math.cos(a)*r, py = Math.sin(a)*r;
      i ? ctx.lineTo(px,py) : ctx.moveTo(px,py);
    }
    ctx.closePath(); ctx.fillStyle = '#fff7cc'; ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(0,0,27,0,Math.PI*2);
    ctx.fillStyle = pickup.type === 'repair' ? 'rgba(52,211,153,.2)' : 'rgba(34,211,238,.2)';
    ctx.strokeStyle = pickup.type === 'repair' ? '#34d399' : '#22d3ee'; ctx.lineWidth = 3;
    ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 18; ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff';
    if (pickup.type === 'repair') { roundedRect(ctx,-5,-17,10,34,3); ctx.fill(); roundedRect(ctx,-17,-5,34,10,3); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(5,-20); ctx.lineTo(-12,4); ctx.lineTo(1,4); ctx.lineTo(-5,21); ctx.lineTo(14,-5); ctx.lineTo(1,-5); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}
function drawGaragePreview(){
  const c = garageCtx, w = garageCanvas.width, h = garageCanvas.height;
  c.clearRect(0,0,w,h);
  const bg = c.createLinearGradient(0,0,0,h); bg.addColorStop(0,'#172554'); bg.addColorStop(.58,'#111827'); bg.addColorStop(1,'#05070f');
  c.fillStyle = bg; c.fillRect(0,0,w,h);
  c.strokeStyle = 'rgba(34,211,238,.16)'; c.lineWidth = 1;
  for (let x=0;x<w;x+=36){ c.beginPath(); c.moveTo(x,0); c.lineTo(x-70,h); c.stroke(); }
  c.fillStyle = 'rgba(255,122,24,.16)'; c.beginPath(); c.ellipse(w/2,h*.82,w*.34,34,0,0,Math.PI*2); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; c.beginPath(); c.ellipse(w/2,h*.82,w*.34,34,0,0,Math.PI*2); c.stroke();
  drawBike(c,w/2,h*.55,1.55,selectedBike(),save.paint,-.04,false,false);
}

/* ---------- Gameplay ---------- */
function resetRun(level){
  game.level = level; game.distance = 0; game.score = 0; game.coins = 0;
  game.nearMisses = 0; game.combo = 0; game.comboTimer = 0; game.speed = level.baseSpeed * .55;
  game.lane = 1.5; game.laneVelocity = 0; game.tilt = 0; game.nitro = .68;
  game.durability = Math.round(2 + selectedBike().armor * 2);
  game.invulnerable = 0; game.shake = 0; game.flash = 0; game.obstacles = [];
  game.pickups = []; game.particles = []; game.spawnTimer = .8; game.pickupTimer = 1.1;
  game.finished = false;
}
function startLevel(levelId){
  const level = LEVELS.find(item => item.id === levelId) || LEVELS[0];
  if (level.id > save.unlockedLevel) return;
  audio.ensure(); audio.click(); resetRun(level);
  game.screen = 'countdown'; game.countdown = 3.25;
  showPanel(null); $('#hud').classList.remove('hidden');
  $('#touchControls').classList.remove('hidden');
  $('#countdown').classList.remove('hidden'); $('#countdown').textContent = '3';
  updateHud(true);
}
function input(name){
  return Boolean(game.keys[name] || game.touch[name]);
}
function spawnObstacle(){
  const level = game.level;
  const occupied = new Set(game.obstacles.filter(o => o.y < H * .22).map(o => Math.round(o.lane)));
  const available = [0,1,2,3].filter(lane => !occupied.has(lane));
  if (!available.length) return;
  const doubleChance = level.id >= 4 ? .22 : level.id >= 2 ? .1 : 0;
  const count = Math.random() < doubleChance && available.length > 2 ? 2 : 1;
  const lanes = [...available].sort(() => Math.random() - .5).slice(0,count);
  lanes.forEach(lane => {
    const roll = Math.random();
    const type = roll < .58 ? 'car' : roll < .72 ? 'sport' : roll < .86 ? 'truck' : roll < .94 ? 'cone' : 'barrier';
    game.obstacles.push({
      lane, y:-130 - Math.random()*70, type,
      color:choice(['#dc2626','#2563eb','#0891b2','#7c3aed','#db2777','#ea580c','#475569','#0f766e','#b45309']),
      speed:type === 'cone' || type === 'barrier' ? 0 : rand(34,68),
      passed:false, hit:false, seed:Math.random()*100
    });
  });
}
function spawnPickup(){
  const lane = Math.floor(rand(0,4));
  const roll = Math.random();
  if (roll < .72) {
    const count = 4 + Math.floor(Math.random()*4);
    for (let i=0;i<count;i++) game.pickups.push({ lane, y:-90-i*74, type:Math.random()<.18?'star':'coin', seed:Math.random()*10, taken:false });
  } else {
    game.pickups.push({ lane, y:-100, type:roll < .88 ? 'nitro' : 'repair', seed:Math.random()*10, taken:false });
  }
}
function burst(x,y,color,count=18,power=1){
  for (let i=0;i<count;i++) {
    const angle = Math.random()*Math.PI*2, speed = rand(45,230)*power;
    game.particles.push({ x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-55,life:rand(.35,.85),max:.85,size:rand(2,6),color });
  }
}
function playerPosition(){
  const y = H * .79;
  return { x:laneX(game.lane,y), y, scale:clamp(Math.min(W,H)/560,.72,1.18) };
}
function updatePlaying(dt){
  const bike = selectedBike(), level = game.level;
  const steering = (input('right') ? 1 : 0) - (input('left') ? 1 : 0);
  const handling = 2.25 + bike.handling * 1.65;
  game.laneVelocity += steering * handling * dt * 3.2;
  game.laneVelocity *= Math.pow(.0018, dt); // strong, smooth damping
  if (!steering) game.laneVelocity *= Math.pow(.0005, dt);
  game.lane = clamp(game.lane + game.laneVelocity * dt, 0, 3);
  if (game.lane === 0 || game.lane === 3) game.laneVelocity *= .35;
  game.tilt = lerp(game.tilt, clamp(game.laneVelocity * .16,-.28,.28), 1 - Math.pow(.001,dt));

  const boosting = input('nitro') && game.nitro > .01;
  const maxSpeed = level.maxSpeed * (.82 + bike.speed * .28) * (boosting ? 1.24 : 1);
  let acceleration = 13;
  if (input('gas')) acceleration += 34;
  if (input('brake')) acceleration -= 72;
  if (boosting) { acceleration += 58; game.nitro = clamp(game.nitro - dt*.34,0,1); }
  else game.nitro = clamp(game.nitro + dt*.035,0,1);
  const cruise = level.baseSpeed * (.9 + bike.speed * .18);
  if (!input('gas') && !input('brake') && !boosting) acceleration += (cruise - game.speed) * .55;
  game.speed = clamp(game.speed + acceleration * dt, 28, maxSpeed);
  if (game.speed > maxSpeed) game.speed = Math.max(maxSpeed, game.speed - 55*dt);

  const meters = game.speed / 3.6 * dt;
  game.distance += meters;
  game.score += meters * (1 + game.speed / 90) + (boosting ? meters * .8 : 0);
  game.roadOffset += dt * game.speed / 95;
  game.invulnerable = Math.max(0, game.invulnerable - dt);
  game.shake = Math.max(0, game.shake - dt * 2.8);
  game.flash = Math.max(0, game.flash - dt * 2.4);
  game.comboTimer -= dt;
  if (game.comboTimer <= 0) game.combo = 0;

  game.spawnTimer -= dt * (0.72 + game.speed / 130) * level.traffic;
  if (game.spawnTimer <= 0) { spawnObstacle(); game.spawnTimer = rand(.72,1.18); }
  game.pickupTimer -= dt;
  if (game.pickupTimer <= 0) { spawnPickup(); game.pickupTimer = rand(1.5,2.7); }

  const player = playerPosition();
  const playerHalfW = 34 * player.scale, playerHalfH = 62 * player.scale;
  game.obstacles.forEach(obstacle => {
    const relative = Math.max(18, game.speed - obstacle.speed);
    obstacle.y += relative * dt * (H / 620) * 2.15;
    const road = roadGeometry(obstacle.y);
    const scale = (.28 + road.depth * .92) * (obstacle.type === 'truck' ? 1.08 : 1);
    const ox = laneX(obstacle.lane, obstacle.y);
    const ow = (obstacle.type === 'barrier' ? 54 : obstacle.type === 'cone' ? 27 : 45) * scale;
    const oh = (obstacle.type === 'truck' ? 74 : obstacle.type === 'cone' ? 45 : 58) * scale;
    const overlap = Math.abs(ox - player.x) < ow + playerHalfW * .72 &&
                    Math.abs(obstacle.y - player.y) < oh + playerHalfH * .72;
    if (overlap && !obstacle.hit && game.invulnerable <= 0) {
      obstacle.hit = true; game.durability--; game.invulnerable = 1.25;
      game.shake = 1; game.flash = 1; game.combo = 0; game.speed = Math.max(34, game.speed * .48);
      burst(player.x,player.y-18,'#fb923c',34,1.25); burst(player.x,player.y,'#f8fafc',16,.8);
      audio.crash(); vibrate([90,45,120]);
      if (game.durability <= 0) finishRun(false);
    }
    if (!obstacle.passed && obstacle.y > player.y + 78) {
      obstacle.passed = true;
      const gap = Math.abs(ox - player.x);
      if (!obstacle.hit && gap > ow + playerHalfW*.55 && gap < ow + playerHalfW*1.75 && game.speed > 72) {
        game.combo++; game.comboTimer = 3; game.nearMisses++;
        const bonus = 90 * game.combo; game.score += bonus; game.nitro = clamp(game.nitro + .09,0,1);
        showCombo(); audio.near(); vibrate(28);
        burst(player.x + (ox < player.x ? 42 : -42),player.y,'#67e8f9',12,.65);
      } else if (!obstacle.hit) game.score += 25;
    }
  });
  game.obstacles = game.obstacles.filter(o => o.y < H + 190);

  game.pickups.forEach(pickup => {
    pickup.y += game.speed * dt * (H / 620) * 2.05;
    const px = laneX(pickup.lane,pickup.y);
    if (!pickup.taken && Math.abs(px-player.x) < 58*player.scale && Math.abs(pickup.y-player.y) < 76*player.scale) {
      pickup.taken = true;
      if (pickup.type === 'coin' || pickup.type === 'star') {
        game.coins += pickup.type === 'star' ? 5 : 1; game.score += pickup.type === 'star' ? 180 : 55;
        burst(px,pickup.y,'#fbbf24',14,.7); audio.coin();
      } else if (pickup.type === 'nitro') {
        game.nitro = 1; game.score += 80; toast(t('nitroPickup')); burst(px,pickup.y,'#22d3ee',22,.9); audio.tone(740,.18,'triangle',.12,1240);
      } else {
        game.durability = Math.min(4, game.durability + 1); game.score += 100; toast(t('repaired'));
        burst(px,pickup.y,'#34d399',24,.9); audio.tone(660,.18,'triangle',.12,990);
      }
    }
  });
  game.pickups = game.pickups.filter(p => !p.taken && p.y < H + 100);

  if (boosting && Math.random() < .75) {
    game.particles.push({ x:player.x+rand(-18,18),y:player.y+62*player.scale,vx:rand(-25,25),vy:rand(170,330),life:rand(.22,.48),max:.48,size:rand(2,6),color:choice(['#67e8f9','#38bdf8','#fff']) });
  }
  if (game.distance >= level.target && !game.finished) finishRun(true);
  audio.updateEngine(clamp(game.speed / 210,0,1), boosting);
  updateHud();
}
function updateParticles(dt){
  game.particles.forEach(p => { p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 260*dt; p.life -= dt; });
  game.particles = game.particles.filter(p => p.life > 0);
}
function showCombo(){
  const el = $('#combo');
  el.textContent = t('combo').replace('{n}', game.combo);
  el.classList.remove('hidden');
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  clearTimeout(showCombo.timer); showCombo.timer = setTimeout(() => el.classList.add('hidden'), 1250);
}
function heartsMarkup(){
  const max = Math.round(2 + selectedBike().armor * 2);
  return Array.from({length:max},(_,i) =>
    `<svg class="heart ${i < game.durability ? '' : 'off'}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z" fill="currentColor"/></svg>`
  ).join('');
}
let lastHud = 0;
function updateHud(force=false){
  const now = performance.now();
  if (!force && now - lastHud < 70) return;
  lastHud = now;
  $('#hudScore').textContent = format(game.score);
  $('#hudDistance').textContent = format(Math.min(game.distance, game.level.target));
  $('#hudCoins').textContent = game.coins;
  $('#hudSpeed').textContent = Math.round(game.speed);
  $('#hudLevel').textContent = `${t('level')} ${game.level.id} · ${game.level.name[save.lang]}`;
  $('#hudTarget').textContent = `${format(Math.min(game.distance,game.level.target))} / ${format(game.level.target)}m`;
  $('#progressFill').style.width = `${clamp(game.distance / game.level.target * 100,0,100)}%`;
  $('#nitroFill').style.width = `${game.nitro * 100}%`;
  $('#hearts').innerHTML = heartsMarkup();
}
function finishRun(won){
  if (game.finished) return;
  game.finished = true; game.screen = won ? 'win' : 'over';
  audio.stopEngine();
  const previousUnlocked = save.unlockedLevel;
  const previousStars = totalStars();
  save.wallet += game.coins;
  save.bestScore = Math.max(save.bestScore, Math.round(game.score));
  let stars = 0;
  if (won) {
    stars = 1 + (game.durability >= 2 ? 1 : 0) + (game.coins >= 12 || game.nearMisses >= 4 ? 1 : 0);
    save.stars[game.level.id] = Math.max(save.stars[game.level.id] || 0, stars);
    save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(LEVELS.length, game.level.id + 1));
    audio.win(); vibrate([45,40,45,40,110]);
    const player = playerPosition(); burst(player.x,player.y-80,'#fbbf24',70,1.5);
  } else { audio.lose(); vibrate([140,60,180]); }
  persist(); updateMenuStats();
  $('#endBadge').innerHTML = won
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Zm0 2H4a3 3 0 0 0 3 3M17 6h3a3 3 0 0 1-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 20h19L12 3Zm0 7v4m0 3.5v.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $('#endKicker').textContent = won ? t('winKicker') : t('loseKicker');
  $('#endTitle').textContent = won ? t('winTitle') : t('loseTitle');
  $('#endStars').innerHTML = won ? starText(stars) : '';
  $('#endScore').textContent = format(game.score);
  $('#endDistance').textContent = `${format(Math.min(game.distance,game.level.target))}m`;
  $('#endCoins').textContent = game.coins;
  $('#endNear').textContent = game.nearMisses;
  $('#nextBtn').classList.toggle('hidden', !won || game.level.id >= LEVELS.length);
  $('#touchControls').classList.add('hidden');
  setTimeout(() => showPanel('endPanel'), won ? 650 : 450);
  if (save.unlockedLevel > previousUnlocked) setTimeout(() => toast(t('levelUnlocked')), 900);
  const newlyUnlockedBike = BIKES.find(bike => previousStars < bike.unlock && totalStars() >= bike.unlock);
  if (newlyUnlockedBike) setTimeout(() => toast(t('bikeUnlocked')), 1500);
}
function pauseGame(){
  if (game.screen !== 'playing') return;
  game.screen = 'paused'; audio.stopEngine(); showPanel('pausePanel');
}
function resumeGame(){
  if (game.screen !== 'paused') return;
  audio.ensure(); audio.startEngine(); game.screen = 'playing'; showPanel(null);
}

function drawScene(now){
  ctx.save();
  if (game.shake > 0) ctx.translate(rand(-1,1)*game.shake*9, rand(-1,1)*game.shake*7);
  drawBackground(now); drawRoad();

  if (game.screen === 'menu') {
    game.menuTraffic.forEach(item => {
      const y = H * item.y;
      drawCar(laneX(item.lane,y), y, .3 + roadGeometry(y).depth*.82, item.color, item.type);
    });
    const previewY = H * .82;
    drawBike(ctx,laneX(1.5,previewY),previewY,clamp(Math.min(W,H)/520,.68,1.08),selectedBike(),save.paint,Math.sin(now/700)*.025,false,false);
  } else {
    [...game.pickups].sort((a,b)=>a.y-b.y).forEach(pickup => drawPickup(pickup,now));
    [...game.obstacles].sort((a,b)=>a.y-b.y).forEach(drawObstacle);
    const player = playerPosition();
    const ghost = game.invulnerable > 0 && Math.floor(now / 90) % 2 === 0;
    drawBike(ctx,player.x,player.y,player.scale,selectedBike(),save.paint,game.tilt,input('nitro') && game.nitro>0 && game.screen==='playing',ghost);
  }

  game.particles.forEach(p => {
    ctx.globalAlpha = clamp(p.life / p.max,0,1); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill();
  });
  ctx.globalAlpha = 1;
  if (game.flash > 0) { ctx.fillStyle = `rgba(244,63,94,${game.flash*.2})`; ctx.fillRect(-20,-20,W+40,H+40); }
  ctx.restore();
}
function frame(now){
  const dt = clamp((now - game.last) / 1000, 0, .034);
  game.last = now; game.time += dt;
  if (game.screen === 'menu') {
    game.roadOffset += dt * .55;
    game.menuTraffic.forEach(item => { item.y += item.speed * dt * 3.2; if (item.y > 1.18) { item.y = -.12; item.lane = Math.floor(rand(0,4)); } });
  } else if (game.screen === 'countdown') {
    game.countdown -= dt; game.roadOffset += dt * 1.2;
    const label = game.countdown > .35 ? String(Math.ceil(game.countdown - .25)) : t('go');
    $('#countdown').textContent = label;
    if (game.countdown <= 0) {
      $('#countdown').classList.add('hidden'); game.screen = 'playing'; audio.startEngine();
    }
  } else if (game.screen === 'playing') {
    updatePlaying(dt);
  }
  if (game.screen !== 'paused') updateParticles(dt);
  drawScene(now);
  requestAnimationFrame(frame);
}

/* ---------- Controls and UI events ---------- */
const KEYMAP = {
  ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right',
  ArrowUp:'gas', KeyW:'gas', ArrowDown:'brake', KeyS:'brake', Space:'nitro', ShiftLeft:'nitro', ShiftRight:'nitro'
};
window.addEventListener('keydown', event => {
  const action = KEYMAP[event.code];
  if (action) { game.keys[action] = true; event.preventDefault(); }
  if (event.code === 'KeyP' || event.code === 'Escape') {
    if (game.screen === 'playing') pauseGame();
    else if (game.screen === 'paused') resumeGame();
  }
  if (event.code === 'Enter' && game.screen === 'menu') startLevel(Math.min(save.unlockedLevel, LEVELS.length));
});
window.addEventListener('keyup', event => {
  const action = KEYMAP[event.code];
  if (action) { game.keys[action] = false; event.preventDefault(); }
});
window.addEventListener('blur', () => { game.keys = {}; game.touch = {}; if (game.screen === 'playing') pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && game.screen === 'playing') pauseGame(); });

$$('[data-control]').forEach(button => {
  const action = button.dataset.control;
  const on = event => { event.preventDefault(); game.touch[action] = true; button.classList.add('active'); audio.ensure(); };
  const off = event => { event.preventDefault(); game.touch[action] = false; button.classList.remove('active'); };
  button.addEventListener('pointerdown', on);
  button.addEventListener('pointerup', off);
  button.addEventListener('pointercancel', off);
  button.addEventListener('pointerleave', off);
  button.addEventListener('contextmenu', event => event.preventDefault());
});
let swipeStart = null;
canvas.addEventListener('pointerdown', event => { swipeStart = { x:event.clientX, y:event.clientY, lane:game.lane }; });
canvas.addEventListener('pointermove', event => {
  if (!swipeStart || game.screen !== 'playing') return;
  const dx = event.clientX - swipeStart.x;
  game.lane = clamp(swipeStart.lane + dx / Math.max(90,W*.16),0,3);
  game.laneVelocity = clamp(dx / 90,-2.4,2.4);
});
['pointerup','pointercancel'].forEach(type => canvas.addEventListener(type, () => { swipeStart = null; }));

$('#playBtn').addEventListener('click', () => startLevel(Math.min(save.unlockedLevel, LEVELS.length)));
$('#levelsBtn').addEventListener('click', () => openSheet('levelsPanel'));
$('#garageBtn').addEventListener('click', () => openSheet('garagePanel'));
$('#settingsBtn').addEventListener('click', () => openSheet('settingsPanel'));
$$('[data-close]').forEach(button => button.addEventListener('click', () => { audio.click(); showMenu(); }));
$('#pauseBtn').addEventListener('click', pauseGame);
$('#resumeBtn').addEventListener('click', resumeGame);
$('#restartBtn').addEventListener('click', () => startLevel(game.level.id));
$('#quitBtn').addEventListener('click', showMenu);
$('#retryBtn').addEventListener('click', () => startLevel(game.level.id));
$('#nextBtn').addEventListener('click', () => startLevel(Math.min(LEVELS.length, game.level.id + 1)));
$('#endMenuBtn').addEventListener('click', showMenu);

function toggleLanguage(){
  save.lang = save.lang === 'ar' ? 'en' : 'ar'; persist(); audio.click(); applyLanguage();
}
$('#langBtn').addEventListener('click', toggleLanguage);
$('#settingsLangBtn').addEventListener('click', toggleLanguage);
function toggleSound(){
  save.sound = !save.sound; persist(); updateSettings();
  if (save.sound) { audio.ensure(); audio.click(); if (game.screen === 'playing') audio.startEngine(); }
  else audio.stopEngine();
}
$('#soundBtn').addEventListener('click', toggleSound);
$('#soundToggle').addEventListener('click', toggleSound);
$('#vibrationToggle').addEventListener('click', () => {
  save.vibration = !save.vibration; persist(); updateSettings(); audio.click(); vibrate(35);
});
let resetArmed = false;
$('#resetBtn').addEventListener('click', event => {
  if (!resetArmed) { resetArmed = true; event.currentTarget.textContent = t('confirmReset'); setTimeout(() => { resetArmed=false; event.currentTarget.textContent=t('resetProgress'); },2600); return; }
  const lang = save.lang; save = defaultSave(); save.lang = lang; persist(); resetArmed = false;
  applyLanguage(); showMenu(); toast(t('progressReset'));
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js?v=20261226-2').catch(() => {}));
}

/* Small test hook used by automated smoke tests; harmless in production. */
window.__BIKER_LANE__ = { game, save:() => save, startLevel, LEVELS, BIKES };

applyLanguage();
showMenu();
requestAnimationFrame(frame);
