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
  countdown:0, finished:false, keys:{}, touch:{}, menuTraffic:[], drag:null, steer:0, boosting:false
};
for (let i = 0; i < 7; i++) {
  game.menuTraffic.push({ lane:i % 4, y:Math.random(), speed:rand(.018,.045), color:choice(['#334155','#7f1d1d','#164e63','#713f12','#312e81']), type:choice(['car','car','truck']) });
}

function resize(){
  const area = window.innerWidth * window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, area > 1500000 ? 1.5 : area > 850000 ? 1.75 : 2);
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

/* ---------- Procedural artwork: pseudo-3D renderer ---------- */
const TAU = Math.PI * 2;
const fract = value => value - Math.floor(value);
const seeded = seed => fract(Math.sin(seed * 127.1 + 311.7) * 43758.5453);
function horizonY(){ return H * (W < 620 ? .27 : .29); }
function roadGeometry(y = H){
  const horizon = horizonY();
  const rawDepth = clamp((y - horizon) / Math.max(1, H - horizon), 0, 1);
  const depth = Math.pow(rawDepth, .78);
  const bottomWidth = Math.min(W * 1.08, 1040);
  const topWidth = Math.min(W * .16, 150);
  const width = lerp(topWidth, bottomWidth, depth);
  const cameraShift = -(game.lane - 1.5) * width * .035 * depth;
  const center = W / 2 + cameraShift;
  return { horizon, rawDepth, depth, width, center, left:center - width / 2, right:center + width / 2, laneWidth:width / 4 };
}
function laneX(lane, y){
  const road = roadGeometry(y);
  return road.left + road.laneWidth * (lane + .5);
}
function roundedRect(c, x, y, w, h, r){
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function shade(hex, amount){
  if (!hex || hex[0] !== '#') return hex;
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amount, 0, 255), g = clamp(((n >> 8) & 255) + amount, 0, 255), b = clamp((n & 255) + amount, 0, 255);
  return `rgb(${r},${g},${b})`;
}
function poly(c, points, fill){
  c.beginPath(); points.forEach(([x,y], i) => i ? c.lineTo(x,y) : c.moveTo(x,y)); c.closePath();
  c.fillStyle = fill; c.fill();
}
function glowDot(c,x,y,r,color,alpha=.55){
  const g = c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color); g.addColorStop(.28,color); g.addColorStop(1,'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = alpha; c.fillStyle = g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.restore();
}
function drawSkyline(baseY, color, parallax, scale, windows){
  const offset = -((game.roadOffset * parallax * 34 + (game.lane - 1.5) * 18 * parallax) % 180);
  ctx.fillStyle = color;
  for (let x = offset - 180; x < W + 180; x += 42) {
    const seed = Math.floor((x - offset) / 42) + Math.round(parallax * 100);
    const bw = 30 + seeded(seed) * 48;
    const bh = (34 + seeded(seed + 9) * 118) * scale;
    const bx = x + seeded(seed + 3) * 12;
    ctx.fillRect(bx, baseY - bh, bw, bh + 8);
    if (seeded(seed + 21) > .72) ctx.fillRect(bx + bw * .42, baseY - bh - 14 * scale, 3, 16 * scale);
    if (windows) {
      for (let wy = baseY - bh + 12; wy < baseY - 10; wy += 15) {
        for (let wx = bx + 7; wx < bx + bw - 6; wx += 13) {
          if (seeded(wx * .37 + wy * .91 + seed) > .58) {
            ctx.fillStyle = seeded(wx + wy) > .82 ? 'rgba(103,232,249,.82)' : 'rgba(253,224,171,.78)';
            ctx.fillRect(wx, wy, 4.5, 6);
            ctx.fillStyle = color;
          }
        }
      }
    }
  }
}
function drawBackground(now){
  const level = game.level, horizon = horizonY();
  const sky = ctx.createLinearGradient(0,0,0,horizon * 1.45);
  sky.addColorStop(0, level.sky[0]); sky.addColorStop(.52, level.sky[1]); sky.addColorStop(1, level.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0,0,W,H);

  const dark = level.id === 3 || level.id === 6;
  if (dark) {
    for (let i = 0; i < 105; i++) {
      const x = seeded(i + 4) * W, y = seeded(i + 90) * horizon * .82;
      ctx.globalAlpha = .22 + seeded(i + 30) * .72 * (0.72 + Math.sin(now / 700 + i) * .28);
      ctx.fillStyle = '#fff'; ctx.fillRect(x,y,seeded(i)> .9 ? 2.2 : 1.25,seeded(i)> .9 ? 2.2 : 1.25);
    }
    ctx.globalAlpha = 1;
  }

  const sunX = W * .72 - (game.lane - 1.5) * 9, sunY = horizon * .58;
  const sunR = clamp(Math.min(W,H) * .052, 25, 52);
  glowDot(ctx,sunX,sunY,sunR*5.2,level.sun,dark ? .34 : .58);
  const sunGrad = ctx.createRadialGradient(sunX-sunR*.35,sunY-sunR*.4,2,sunX,sunY,sunR);
  sunGrad.addColorStop(0,'#ffffff'); sunGrad.addColorStop(.42,level.sun); sunGrad.addColorStop(1,shade(level.sky[2],-18));
  ctx.beginPath(); ctx.arc(sunX,sunY,sunR,0,TAU); ctx.fillStyle = sunGrad; ctx.fill();
  if (dark) { ctx.beginPath(); ctx.arc(sunX+sunR*.38,sunY-sunR*.18,sunR*.82,0,TAU); ctx.fillStyle = level.sky[0]; ctx.globalAlpha=.82; ctx.fill(); ctx.globalAlpha=1; }

  // Soft high clouds, drifting with parallax.
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const speed = 2.2 + i * .35;
    const cx = ((seeded(i+200)*W + now*.001*speed - game.roadOffset*3*(i%3+1)) % (W+360)) - 180;
    const cy = horizon * (.12 + seeded(i+240)*.48), cw = 90 + seeded(i+280)*190;
    ctx.globalAlpha = dark ? .10 : .18;
    const cg = ctx.createRadialGradient(cx,cy,4,cx,cy,cw*.55);
    cg.addColorStop(0,'#ffffff'); cg.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.ellipse(cx,cy,cw,cw*.16,0,0,TAU); ctx.fill();
  }
  ctx.restore();

  // Mountain ridges.
  [[.20,'rgba(15,23,42,.34)',54],[.38,'rgba(10,15,32,.58)',82]].forEach(([par,color,amp],layer) => {
    const shift = -((game.roadOffset * par * 22 + (game.lane-1.5)*26*par) % 260);
    ctx.beginPath(); ctx.moveTo(-280,horizon+8);
    for (let x=-280;x<=W+280;x+=92) {
      const peak = horizon - 18 - seeded(Math.floor((x-shift)/92)+layer*77)*amp;
      ctx.lineTo(x+shift,peak); ctx.lineTo(x+shift+46,horizon-8-seeded(x+layer)*amp*.28);
    }
    ctx.lineTo(W+280,horizon+12); ctx.closePath(); ctx.fillStyle=color; ctx.fill();
  });

  drawSkyline(horizon+16, shade(level.city,34), .16, .72, false);
  drawSkyline(horizon+25, level.city, .34, 1, true);

  const ground = ctx.createLinearGradient(0,horizon,0,H);
  ground.addColorStop(0,shade(level.ground,24)); ground.addColorStop(.34,level.ground); ground.addColorStop(1,'#030712');
  ctx.fillStyle = ground; ctx.fillRect(0,horizon+18,W,H-horizon);
  // Distant ground sheen and side texture bands.
  for (let i=0;i<24;i++) {
    const p = fract(i/24 + game.roadOffset*.72);
    const y = lerp(horizon+22,H+50,Math.pow(p,1.65));
    const road = roadGeometry(y);
    ctx.globalAlpha = .035 + road.depth*.10;
    ctx.fillStyle = i % 2 ? '#ffffff' : level.sky[2];
    ctx.fillRect(0,y,Math.max(0,road.left-28*road.depth),Math.max(1,5*road.depth));
    ctx.fillRect(road.right+28*road.depth,y,W-road.right,Math.max(1,5*road.depth));
  }
  ctx.globalAlpha = 1;
}
function drawRoad(){
  const horizon = horizonY();
  const segments = 34;
  // Segmented asphalt gives true depth, alternating tone and moving texture.
  for (let i=segments-1;i>=0;i--) {
    const p1=i/segments, p2=(i+1)/segments;
    const y1=lerp(horizon,H+90,Math.pow(p1,1.72));
    const y2=lerp(horizon,H+90,Math.pow(p2,1.72));
    const r1=roadGeometry(y1), r2=roadGeometry(y2);
    const band = Math.floor(i + game.roadOffset*segments);
    const shoulder = Math.max(5, 42*r2.depth);
    poly(ctx,[[r1.left-shoulder*.55,y1],[r1.right+shoulder*.55,y1],[r2.right+shoulder,y2],[r2.left-shoulder,y2]], band%2 ? '#151b29' : '#111827');
    // Red/white rumble strips.
    const rumbleW1=Math.max(2,15*r1.depth), rumbleW2=Math.max(3,22*r2.depth);
    poly(ctx,[[r1.left-rumbleW1,y1],[r1.left,y1],[r2.left,y2],[r2.left-rumbleW2,y2]], band%2 ? '#e2e8f0' : '#dc2626');
    poly(ctx,[[r1.right,y1],[r1.right+rumbleW1,y1],[r2.right+rumbleW2,y2],[r2.right,y2]], band%2 ? '#dc2626' : '#e2e8f0');
    const asphalt = ctx.createLinearGradient(0,y1,0,y2);
    asphalt.addColorStop(0,shade(game.level.road,band%2?15:5));
    asphalt.addColorStop(1,shade(game.level.road,band%2?2:-9));
    poly(ctx,[[r1.left,y1],[r1.right,y1],[r2.right,y2],[r2.left,y2]],asphalt);
    // Asphalt grain / wet sheen streaks.
    if (i % 2 === 0) {
      ctx.save(); ctx.globalAlpha=.05+.10*r2.depth; ctx.fillStyle='#dbeafe';
      const sheenX = r2.center + Math.sin(band*1.7)*r2.width*.18;
      poly(ctx,[[sheenX-r2.width*.05,y1],[sheenX+r2.width*.02,y1],[sheenX+r2.width*.10,y2],[sheenX-r2.width*.015,y2]],'#dbeafe');
      ctx.restore();
    }
  }

  // Lane dashes with perspective length and soft reflection.
  for (let lane=1;lane<4;lane++) {
    for (let i=0;i<22;i++) {
      const p=fract(i/22 + game.roadOffset*1.02);
      if (p<.035) continue;
      const y=lerp(horizon,H+80,Math.pow(p,1.68));
      const road=roadGeometry(y), x=road.left+road.laneWidth*lane;
      const len=lerp(3,74,Math.pow(road.depth,1.25)), wid=lerp(1.2,8,road.depth);
      const skew=(x-road.center)*.035;
      ctx.globalAlpha=.18+road.depth*.25;
      poly(ctx,[[x-wid,y+len*.35],[x+wid,y+len*.35],[x+wid+skew,y+len*1.15],[x-wid+skew,y+len*1.15]],'#bae6fd');
      ctx.globalAlpha=.35+road.depth*.65;
      poly(ctx,[[x-wid/2,y-len/2],[x+wid/2,y-len/2],[x+wid/2+skew,y+len/2],[x-wid/2+skew,y+len/2]],'#f8fafc');
    }
  }
  ctx.globalAlpha=1;

  // Guardrails, posts and lamps.
  for (let i=0;i<16;i++) {
    const p=fract(i/16 + game.roadOffset*.98);
    const y=lerp(horizon+4,H+70,Math.pow(p,1.66));
    const road=roadGeometry(y), s=.18+road.depth*1.05;
    [-1,1].forEach(side=>{
      const x=(side<0?road.left:road.right)+side*(30+34*road.depth);
      // rail post + reflective cap
      ctx.strokeStyle='rgba(148,163,184,.72)'; ctx.lineWidth=Math.max(1,4*s); ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-34*s); ctx.stroke();
      ctx.fillStyle=side<0?'#fb923c':'#67e8f9'; ctx.beginPath(); ctx.arc(x,y-36*s,Math.max(1.4,3.4*s),0,TAU); ctx.fill();
      if (i%2===0) {
        const poleH=112*s, lampX=x-side*34*s, lampY=y-poleH;
        ctx.strokeStyle='rgba(203,213,225,.78)'; ctx.lineWidth=Math.max(1,3.4*s);
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,lampY); ctx.quadraticCurveTo(x,lampY-8*s,lampX,lampY-4*s); ctx.stroke();
        glowDot(ctx,lampX,lampY,58*s,'#fbbf24',.34);
        ctx.fillStyle='#fef3c7'; ctx.beginPath(); ctx.ellipse(lampX,lampY,7*s,3.6*s,0,0,TAU); ctx.fill();
        // light cone + pool on asphalt
        const cone=ctx.createLinearGradient(0,lampY,0,y+18*s);
        cone.addColorStop(0,'rgba(253,224,171,.16)'); cone.addColorStop(1,'rgba(253,224,171,0)');
        poly(ctx,[[lampX,lampY],[x-side*92*s,y+22*s],[x+side*28*s,y+22*s]],cone);
      }
    });
  }
  // Continuous neon edge lines.
  const top=roadGeometry(horizon), bottom=roadGeometry(H+60);
  [[top.left,bottom.left,'#ff7a18'],[top.right,bottom.right,'#22d3ee']].forEach(([x1,x2,color])=>{
    ctx.beginPath(); ctx.moveTo(x1,horizon); ctx.lineTo(x2,H+60);
    ctx.strokeStyle=color; ctx.lineWidth=3; ctx.globalAlpha=.82; ctx.stroke(); ctx.globalAlpha=1;
  });
}
function drawShadow(x,y,w,h,alpha=.34){ drawShadowOn(ctx,x,y,w,h,alpha); }
function drawShadowOn(c,x,y,w,h,alpha){
  c.save(); c.translate(x,y); c.scale(1,h/Math.max(1,w));
  const g=c.createRadialGradient(0,0,2,0,0,w/2);
  g.addColorStop(0,`rgba(0,0,0,${alpha})`); g.addColorStop(.62,`rgba(0,0,0,${alpha*.55})`); g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g; c.beginPath(); c.arc(0,0,w/2,0,TAU); c.fill(); c.restore();
}
function drawBike(c,x,y,scale,bike,paint,tilt=0,nitro=false,ghost=false){
  const now=performance.now();
  const vibration = game.screen==='playing' ? Math.sin(now*.055)*.55 : Math.sin(now*.006)*.35;
  c.save(); c.translate(x,y+vibration*scale); c.rotate(tilt); c.scale(scale,scale);
  if (ghost) c.globalAlpha=.42;
  drawShadowOn(c,3,69,126,31,.48);
  // Colored underglow / wet reflection.
  glowDot(c,0,67,72,paint,.20);
  c.save(); c.globalAlpha=.16; c.translate(0,126); c.scale(1,-.42);
  c.fillStyle=paint; c.beginPath(); c.ellipse(0,0,38,62,0,0,TAU); c.fill(); c.restore();

  if (nitro) {
    for (let i=0;i<3;i++) {
      const flicker=1+Math.sin(now*.09+i*2)*.16;
      const len=(92-i*17)*flicker, wid=19-i*4;
      const flame=c.createLinearGradient(0,52,0,52+len);
      flame.addColorStop(0,'rgba(255,255,255,.98)');
      flame.addColorStop(.22,i?'rgba(103,232,249,.92)':'rgba(224,242,254,.95)');
      flame.addColorStop(.58,'rgba(37,99,235,.62)'); flame.addColorStop(1,'rgba(37,99,235,0)');
      c.beginPath(); c.moveTo(-wid,52); c.quadraticCurveTo(-wid*.35,52+len*.62,0,52+len);
      c.quadraticCurveTo(wid*.35,52+len*.62,wid,52); c.quadraticCurveTo(0,66,-wid,52);
      c.fillStyle=flame; c.fill();
    }
    glowDot(c,0,76,58,'#22d3ee',.42);
  }

  // Rear tire with tread, rim hints and hugger.
  const tire=c.createLinearGradient(-18,0,18,0);
  tire.addColorStop(0,'#020617'); tire.addColorStop(.28,'#1e293b'); tire.addColorStop(.5,'#0f172a'); tire.addColorStop(.76,'#273449'); tire.addColorStop(1,'#020617');
  c.fillStyle=tire; roundedRect(c,-17,18,34,64,17); c.fill();
  c.save(); roundedRect(c,-17,18,34,64,17); c.clip();
  c.strokeStyle='rgba(226,232,240,.20)'; c.lineWidth=3;
  const treadOffset=(game.roadOffset*90)%14;
  for(let yy=8+treadOffset;yy<88;yy+=14){ c.beginPath(); c.moveTo(-17,yy); c.lineTo(0,yy+7); c.lineTo(17,yy); c.stroke(); }
  c.fillStyle='rgba(255,255,255,.10)'; c.fillRect(-5,18,4,64);
  c.restore();
  c.strokeStyle='rgba(148,163,184,.55)'; c.lineWidth=2; roundedRect(c,-17,18,34,64,17); c.stroke();

  // Swingarm, chain and foot pegs.
  c.lineCap='round';
  c.strokeStyle='#334155'; c.lineWidth=10;
  c.beginPath(); c.moveTo(-25,58); c.lineTo(-11,24); c.moveTo(25,58); c.lineTo(11,24); c.stroke();
  c.strokeStyle='#94a3b8'; c.lineWidth=3;
  c.beginPath(); c.moveTo(-24,55); c.lineTo(-12,27); c.moveTo(24,55); c.lineTo(12,27); c.stroke();
  c.fillStyle='#0f172a'; roundedRect(c,-48,43,22,9,4); c.fill(); roundedRect(c,26,43,22,9,4); c.fill();

  // Twin exhausts with heat tint and dark outlets.
  [-31,31].forEach((ex,index)=>{
    const grad=c.createLinearGradient(ex-9,0,ex+9,0);
    grad.addColorStop(0,'#334155'); grad.addColorStop(.34,'#e2e8f0'); grad.addColorStop(.58,index?'#a5b4fc':'#fda4af'); grad.addColorStop(1,'#1e293b');
    c.fillStyle=grad; roundedRect(c,ex-9,25,18,43,9); c.fill();
    c.strokeStyle='rgba(255,255,255,.38)'; c.lineWidth=1.5; roundedRect(c,ex-9,25,18,43,9); c.stroke();
    c.fillStyle='#020617'; c.beginPath(); c.ellipse(ex,66,6.5,4.6,0,0,TAU); c.fill();
    c.fillStyle='rgba(255,255,255,.55)'; c.fillRect(ex-5,29,3,29);
  });

  // Sculpted tail fairing.
  const body=c.createLinearGradient(-46,0,46,0);
  body.addColorStop(0,shade(paint,-58)); body.addColorStop(.30,shade(paint,-14)); body.addColorStop(.52,shade(paint,48));
  body.addColorStop(.72,paint); body.addColorStop(1,shade(paint,-64));
  c.beginPath();
  c.moveTo(0,-66); c.bezierCurveTo(28,-61,45,-38,43,-3); c.bezierCurveTo(42,29,25,54,0,61);
  c.bezierCurveTo(-25,54,-42,29,-43,-3); c.bezierCurveTo(-45,-38,-28,-61,0,-66); c.closePath();
  c.fillStyle=body; c.fill();
  c.strokeStyle='rgba(255,255,255,.24)'; c.lineWidth=1.6; c.stroke();
  // Side panels, vents and center spine highlight.
  [-1,1].forEach(side=>{
    c.beginPath(); c.moveTo(side*39,-20); c.quadraticCurveTo(side*28,8,side*34,38); c.quadraticCurveTo(side*18,31,side*17,2); c.quadraticCurveTo(side*22,-18,side*39,-20);
    c.fillStyle='rgba(2,6,23,.38)'; c.fill();
    c.strokeStyle=bike.accent; c.lineWidth=3; c.beginPath(); c.moveTo(side*36,-13); c.quadraticCurveTo(side*25,8,side*31,31); c.stroke();
  });
  c.beginPath(); c.moveTo(0,-66); c.bezierCurveTo(14,-43,16,-7,9,42); c.lineTo(-9,42); c.bezierCurveTo(-16,-7,-14,-43,0,-66);
  const spine=c.createLinearGradient(-14,0,14,0); spine.addColorStop(0,'rgba(255,255,255,.04)'); spine.addColorStop(.5,'rgba(255,255,255,.34)'); spine.addColorStop(1,'rgba(255,255,255,.03)');
  c.fillStyle=spine; c.fill();
  // Seat texture and tail/brake light.
  c.fillStyle='#090f1d'; roundedRect(c,-19,-13,38,48,16); c.fill();
  c.strokeStyle='rgba(255,255,255,.13)'; c.lineWidth=2;
  for(let yy=-4;yy<28;yy+=8){ c.beginPath(); c.moveTo(-13,yy); c.quadraticCurveTo(0,yy+4,13,yy); c.stroke(); }
  const braking=input('brake') && game.screen==='playing';
  glowDot(c,0,47,braking?48:30,'#f43f5e',braking?.62:.38);
  c.fillStyle=braking?'#fff1f2':'#fb7185'; roundedRect(c,-18,42,36,9,5); c.fill();
  c.fillStyle='#e11d48'; roundedRect(c,-14,44,28,5,3); c.fill();
  // Plate.
  c.fillStyle='#f8fafc'; roundedRect(c,-17,54,34,16,3); c.fill();
  c.fillStyle='#0f172a'; c.font='900 9px Arial'; c.textAlign='center'; c.fillText('BL·26',0,65);

  // Rider boots, knees and legs.
  [-1,1].forEach(side=>{
    c.strokeStyle='#0b1220'; c.lineWidth=20; c.lineCap='round';
    c.beginPath(); c.moveTo(side*14,8); c.quadraticCurveTo(side*43,15,side*39,44); c.stroke();
    c.strokeStyle=bike.dark; c.lineWidth=13;
    c.beginPath(); c.moveTo(side*15,4); c.quadraticCurveTo(side*39,12,side*36,38); c.stroke();
    c.strokeStyle=bike.accent; c.lineWidth=4;
    c.beginPath(); c.moveTo(side*29,14); c.quadraticCurveTo(side*39,24,side*37,39); c.stroke();
    c.fillStyle='#020617'; roundedRect(c,side>0?24:-50,42,26,13,6); c.fill();
    c.fillStyle='rgba(255,255,255,.22)'; c.fillRect(side>0?28:-46,45,16,3);
  });
  // Arms and gloves reaching to bars.
  [-1,1].forEach(side=>{
    c.strokeStyle='#0b1220'; c.lineWidth=19; c.lineCap='round';
    c.beginPath(); c.moveTo(side*22,-34); c.quadraticCurveTo(side*50,-25,side*56,4); c.stroke();
    c.strokeStyle=bike.dark; c.lineWidth=13;
    c.beginPath(); c.moveTo(side*22,-35); c.quadraticCurveTo(side*47,-25,side*53,1); c.stroke();
    c.strokeStyle=bike.accent; c.lineWidth=4;
    c.beginPath(); c.moveTo(side*38,-25); c.quadraticCurveTo(side*50,-15,side*53,-1); c.stroke();
    c.fillStyle='#020617'; c.beginPath(); c.ellipse(side*56,7,10,8,side*.35,0,TAU); c.fill();
    c.fillStyle='rgba(255,255,255,.24)'; c.beginPath(); c.ellipse(side*53,4,4,2.5,side*.35,0,TAU); c.fill();
  });
  // Armored jacket.
  const jacket=c.createLinearGradient(-34,0,34,0);
  jacket.addColorStop(0,shade(bike.dark,-18)); jacket.addColorStop(.48,shade(bike.dark,48)); jacket.addColorStop(1,shade(bike.dark,-22));
  c.beginPath(); c.moveTo(-29,-42); c.quadraticCurveTo(0,-56,29,-42); c.quadraticCurveTo(37,-5,22,20); c.lineTo(-22,20); c.quadraticCurveTo(-37,-5,-29,-42); c.closePath();
  c.fillStyle=jacket; c.fill(); c.strokeStyle='rgba(255,255,255,.18)'; c.lineWidth=1.5; c.stroke();
  c.beginPath(); c.moveTo(-20,-38); c.quadraticCurveTo(0,-27,20,-38); c.quadraticCurveTo(24,-8,15,14); c.lineTo(-15,14); c.quadraticCurveTo(-24,-8,-20,-38);
  c.fillStyle='rgba(255,255,255,.09)'; c.fill();
  c.strokeStyle=bike.accent; c.lineWidth=5; c.beginPath(); c.moveTo(-19,-34); c.quadraticCurveTo(0,-22,19,-34); c.stroke();
  c.strokeStyle='rgba(255,255,255,.20)'; c.lineWidth=2;
  c.beginPath(); c.moveTo(0,-25); c.lineTo(0,15); c.moveTo(-17,-8); c.quadraticCurveTo(0,0,17,-8); c.stroke();
  c.fillStyle=bike.accent; c.beginPath(); c.arc(0,-11,5,0,TAU); c.fill();

  // Handlebar, controls and mirrors.
  c.strokeStyle='#cbd5e1'; c.lineWidth=5; c.lineCap='round';
  c.beginPath(); c.moveTo(-58,4); c.quadraticCurveTo(-28,-8,0,-6); c.quadraticCurveTo(28,-8,58,4); c.stroke();
  [-62,62].forEach(mx=>{
    c.strokeStyle='#94a3b8'; c.lineWidth=4; c.beginPath(); c.moveTo(mx*.82,-3); c.lineTo(mx,-18); c.stroke();
    c.fillStyle='#020617'; roundedRect(c,mx-13,-30,26,17,7); c.fill();
    const mirror=c.createLinearGradient(mx-10,-28,mx+10,-15); mirror.addColorStop(0,'#e0f2fe'); mirror.addColorStop(.55,'#38bdf8'); mirror.addColorStop(1,'#172554');
    c.fillStyle=mirror; roundedRect(c,mx-9,-26,18,10,5); c.fill();
    c.fillStyle='rgba(255,255,255,.72)'; c.beginPath(); c.moveTo(mx-6,-25); c.lineTo(mx+1,-25); c.lineTo(mx-4,-17); c.lineTo(mx-8,-17); c.closePath(); c.fill();
  });
  // Helmet with shell, stripe, vents and reflective rear visor band.
  const helmet=c.createRadialGradient(-11,-82,4,0,-61,39);
  helmet.addColorStop(0,'#ffffff'); helmet.addColorStop(.24,shade(paint,52)); helmet.addColorStop(.62,paint); helmet.addColorStop(1,shade(paint,-62));
  c.beginPath(); c.ellipse(0,-61,31,34,0,0,TAU); c.fillStyle=helmet; c.fill();
  c.strokeStyle='rgba(255,255,255,.34)'; c.lineWidth=1.6; c.stroke();
  c.save(); c.beginPath(); c.ellipse(0,-61,31,34,0,0,TAU); c.clip();
  c.fillStyle='rgba(2,6,23,.72)'; c.fillRect(-7,-98,14,74);
  c.fillStyle=bike.accent; c.fillRect(-3,-98,6,74);
  c.fillStyle='rgba(255,255,255,.30)'; c.beginPath(); c.ellipse(-14,-78,9,20,-.45,0,TAU); c.fill();
  c.fillStyle='rgba(2,6,23,.36)'; c.fillRect(-31,-39,62,15);
  c.restore();
  c.fillStyle='#020617'; roundedRect(c,-22,-55,44,15,8); c.fill();
  const visor=c.createLinearGradient(-20,0,20,0); visor.addColorStop(0,'#0f172a'); visor.addColorStop(.45,'#7dd3fc'); visor.addColorStop(.62,'#e0f2fe'); visor.addColorStop(1,'#172554');
  c.fillStyle=visor; roundedRect(c,-18,-52,36,8,4); c.fill();
  c.fillStyle='rgba(255,255,255,.78)'; roundedRect(c,-13,-51,15,3,2); c.fill();
  c.restore();
}
function drawCar(x,y,scale,color,type='car',seed=0){
  ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale);
  const truck=type==='truck';
  drawShadowOn(ctx,4,truck?82:70,truck?132:122,34,.46);
  glowDot(ctx,0,66,62,'#f43f5e',.16);
  // Wheels and arches.
  [[-50,31],[37,31],[-50,-48],[37,-48]].forEach(([wx,wy])=>{
    ctx.fillStyle='#020617'; roundedRect(ctx,wx,wy,15,39,7); ctx.fill();
    ctx.fillStyle='#1e293b'; roundedRect(ctx,wx+3,wy+5,9,29,5); ctx.fill();
    ctx.strokeStyle='rgba(226,232,240,.22)'; ctx.lineWidth=2;
    for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(wx+3,wy+9+i*8); ctx.lineTo(wx+12,wy+13+i*8); ctx.stroke(); }
  });
  if (truck) {
    const cargo=ctx.createLinearGradient(-58,0,58,0);
    cargo.addColorStop(0,shade(color,-52)); cargo.addColorStop(.28,shade(color,-8)); cargo.addColorStop(.52,shade(color,38)); cargo.addColorStop(1,shade(color,-58));
    ctx.fillStyle=cargo; roundedRect(ctx,-58,-88,116,151,15); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.28)'; ctx.lineWidth=2; roundedRect(ctx,-58,-88,116,151,15); ctx.stroke();
    ctx.strokeStyle='rgba(2,6,23,.42)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(0,-84); ctx.lineTo(0,59); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.16)'; ctx.lineWidth=2;
    for(let xx=-42;xx<=42;xx+=21){ if(xx){ctx.beginPath();ctx.moveTo(xx,-80);ctx.lineTo(xx,54);ctx.stroke();} }
    for(let yy=-58;yy<=38;yy+=24){ ctx.beginPath();ctx.moveTo(-52,yy);ctx.lineTo(52,yy);ctx.stroke(); }
    ctx.fillStyle='rgba(255,255,255,.16)'; roundedRect(ctx,-45,-72,90,28,8); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='1000 20px Arial'; ctx.textAlign='center'; ctx.fillText('LANE',0,-52);
    ctx.font='800 9px Arial'; ctx.fillStyle='rgba(255,255,255,.78)'; ctx.fillText('EXPRESS',0,-39);
    [-7,7].forEach(hx=>{ ctx.fillStyle='#0f172a'; roundedRect(ctx,hx-3,18,6,25,3); ctx.fill(); });
    ctx.fillStyle='#111827'; ctx.fillRect(-52,58,18,22); ctx.fillRect(34,58,18,22);
  } else {
    const body=ctx.createLinearGradient(-56,0,56,0);
    body.addColorStop(0,shade(color,-58)); body.addColorStop(.28,shade(color,-12)); body.addColorStop(.5,shade(color,48)); body.addColorStop(.74,color); body.addColorStop(1,shade(color,-62));
    ctx.beginPath();
    ctx.moveTo(-53,58); ctx.quadraticCurveTo(-58,18,-48,-15); ctx.quadraticCurveTo(-39,-47,-18,-62);
    ctx.lineTo(18,-62); ctx.quadraticCurveTo(39,-47,48,-15); ctx.quadraticCurveTo(58,18,53,58);
    ctx.quadraticCurveTo(0,72,-53,58); ctx.closePath(); ctx.fillStyle=body; ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.25)'; ctx.lineWidth=1.6; ctx.stroke();
    // Roof and rear glass.
    ctx.fillStyle=shade(color,-30); roundedRect(ctx,-37,-65,74,18,10); ctx.fill();
    ctx.fillStyle='#020617'; roundedRect(ctx,-38,-57,76,47,16); ctx.fill();
    const glass=ctx.createLinearGradient(-34,-55,34,-12);
    glass.addColorStop(0,'#bae6fd'); glass.addColorStop(.34,'#155e75'); glass.addColorStop(.68,'#0f172a'); glass.addColorStop(1,'#1e3a8a');
    ctx.fillStyle=glass; roundedRect(ctx,-33,-52,66,38,13); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.42)';
    poly(ctx,[[-26,-50],[-9,-50],[-22,-17],[-32,-17]],'rgba(255,255,255,.42)');
    poly(ctx,[[8,-50],[18,-50],[4,-17],[-3,-17]],'rgba(255,255,255,.18)');
    ctx.strokeStyle='rgba(2,6,23,.55)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-25,-18); ctx.quadraticCurveTo(0,-25,25,-18); ctx.stroke();
    // Trunk, panel lines, spoiler and diffuser.
    ctx.fillStyle=shade(color,-20); roundedRect(ctx,-46,-6,92,50,14); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.22)'; ctx.lineWidth=2; roundedRect(ctx,-46,-6,92,50,14); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.20)'; roundedRect(ctx,-36,3,72,7,4); ctx.fill();
    ctx.strokeStyle='rgba(2,6,23,.34)'; ctx.beginPath(); ctx.moveTo(-43,18); ctx.quadraticCurveTo(0,25,43,18); ctx.stroke();
    if(type==='sport'){
      ctx.fillStyle='#020617'; roundedRect(ctx,-58,-31,116,12,6); ctx.fill();
      ctx.fillStyle=shade(color,-34); ctx.fillRect(-42,-20,9,20); ctx.fillRect(33,-20,9,20);
      ctx.fillStyle=bikeAccentForSeed(seed); ctx.fillRect(-50,-29,100,3);
    }
    ctx.fillStyle='rgba(2,6,23,.72)'; roundedRect(ctx,-48,52,96,15,6); ctx.fill();
    ctx.strokeStyle='rgba(148,163,184,.45)'; ctx.lineWidth=2;
    for(let xx=-30;xx<=30;xx+=15){ctx.beginPath();ctx.moveTo(xx,55);ctx.lineTo(xx-4,65);ctx.stroke();}
    [-31,31].forEach(ex=>{
      const eg=ctx.createLinearGradient(ex-7,0,ex+7,0); eg.addColorStop(0,'#334155');eg.addColorStop(.5,'#f8fafc');eg.addColorStop(1,'#1e293b');
      ctx.fillStyle=eg; roundedRect(ctx,ex-7,58,14,11,5);ctx.fill();
      ctx.fillStyle='#020617';ctx.beginPath();ctx.ellipse(ex,67,4.5,3,0,0,TAU);ctx.fill();
    });
  }
  // LED tail lights with segmented glow and reflection.
  [-1,1].forEach(side=>{
    const lx=side<0?-50:20;
    glowDot(ctx,lx+15,47,34,'#f43f5e',.42);
    ctx.fillStyle='#450a0a'; roundedRect(ctx,lx,40,30,13,6); ctx.fill();
    for(let i=0;i<4;i++){
      ctx.fillStyle=i===1?'#fff1f2':'#fb7185';
      roundedRect(ctx,lx+3+i*7,43,5,7,2); ctx.fill();
    }
    ctx.save(); ctx.globalAlpha=.18; ctx.fillStyle='#fb7185'; roundedRect(ctx,lx+2,58,26,22,8); ctx.fill(); ctx.restore();
  });
  ctx.fillStyle='#f8fafc'; roundedRect(ctx,-19,41,38,17,3); ctx.fill();
  ctx.strokeStyle='#94a3b8'; ctx.lineWidth=1; roundedRect(ctx,-19,41,38,17,3); ctx.stroke();
  ctx.fillStyle='#0f172a'; ctx.font='900 10px Arial'; ctx.textAlign='center';
  ctx.fillText(`BL-${String(10+Math.floor(seeded(seed+4)*89))}`,0,53);
  ctx.fillStyle='rgba(2,6,23,.48)'; roundedRect(ctx,-54,60,108,9,5); ctx.fill();
  ctx.restore();
}
function bikeAccentForSeed(seed){ return ['#22d3ee','#fbbf24','#fb7185','#a78bfa'][Math.floor(seeded(seed+8)*4)]; }
function drawObstacle(obstacle){
  const y=obstacle.y, road=roadGeometry(y), x=laneX(obstacle.lane,y);
  const scale=(.22+Math.pow(road.depth,1.08)*1.02)*(obstacle.type==='truck'?1.06:1);
  if(obstacle.type==='cone'){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);drawShadowOn(ctx,2,43,72,19,.42);
    ctx.fillStyle='#431407';roundedRect(ctx,-34,31,68,13,5);ctx.fill();
    ctx.fillStyle='#7c2d12';roundedRect(ctx,-29,27,58,10,4);ctx.fill();
    const grad=ctx.createLinearGradient(-27,0,27,0);grad.addColorStop(0,'#9a3412');grad.addColorStop(.42,'#fb923c');grad.addColorStop(.62,'#fdba74');grad.addColorStop(1,'#7c2d12');
    ctx.beginPath();ctx.moveTo(0,-58);ctx.quadraticCurveTo(7,-58,10,-48);ctx.lineTo(29,32);ctx.lineTo(-29,32);ctx.lineTo(-10,-48);ctx.quadraticCurveTo(-7,-58,0,-58);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
    ctx.fillStyle='#fff7ed';
    poly(ctx,[[-15,-8],[15,-8],[20,12],[-20,12]],'#fff7ed');
    poly(ctx,[[-9,-34],[9,-34],[12,-22],[-12,-22]],'rgba(255,247,237,.92)');
    ctx.fillStyle='rgba(255,255,255,.36)';ctx.fillRect(-5,-52,5,78);
    ctx.restore();return;
  }
  if(obstacle.type==='barrier'){
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);drawShadowOn(ctx,3,49,132,24,.44);
    ctx.fillStyle='#111827';ctx.fillRect(-56,-2,14,52);ctx.fillRect(42,-2,14,52);
    ctx.fillStyle='#334155';roundedRect(ctx,-64,42,30,10,4);ctx.fill();roundedRect(ctx,34,42,30,10,4);ctx.fill();
    roundedRect(ctx,-68,-44,136,50,9);ctx.fillStyle='#f8fafc';ctx.fill();
    ctx.save();roundedRect(ctx,-68,-44,136,50,9);ctx.clip();
    for(let i=-4;i<5;i++){ctx.save();ctx.translate(i*31,-44);ctx.rotate(.62);ctx.fillStyle=i%2?'#f97316':'#dc2626';ctx.fillRect(-9,-14,18,92);ctx.restore();}
    const sheen=ctx.createLinearGradient(0,-44,0,6);sheen.addColorStop(0,'rgba(255,255,255,.42)');sheen.addColorStop(.45,'rgba(255,255,255,0)');sheen.addColorStop(1,'rgba(0,0,0,.18)');
    ctx.fillStyle=sheen;ctx.fillRect(-68,-44,136,50);ctx.restore();
    ctx.strokeStyle='rgba(15,23,42,.48)';ctx.lineWidth=3;roundedRect(ctx,-68,-44,136,50,9);ctx.stroke();
    [-52,52].forEach(lx=>{glowDot(ctx,lx,-34,24,'#f59e0b',.48);ctx.fillStyle='#fef3c7';ctx.beginPath();ctx.arc(lx,-34,5,0,TAU);ctx.fill();});
    ctx.restore();return;
  }
  drawCar(x,y,scale,obstacle.color,obstacle.type,obstacle.seed||0);
}
function drawPickup(pickup,now){
  const y=pickup.y, road=roadGeometry(y), x=laneX(pickup.lane,y);
  const scale=.24+road.depth*.92;
  const bob=Math.sin(now/190+pickup.seed)*6*scale;
  ctx.save();ctx.translate(x,y+bob);ctx.scale(scale,scale);
  drawShadowOn(ctx,0,39,62,16,.34);
  const color=pickup.type==='repair'?'#34d399':pickup.type==='nitro'?'#22d3ee':'#fbbf24';
  glowDot(ctx,0,0,52,color,.42);
  ctx.strokeStyle=color;ctx.globalAlpha=.55;ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(0,34,31+Math.sin(now/180+pickup.seed)*4,9,0,0,TAU);ctx.stroke();ctx.globalAlpha=1;
  if(pickup.type==='coin'||pickup.type==='star'){
    const squeeze=Math.abs(Math.cos(now/230+pickup.seed))*.74+.26;
    ctx.scale(squeeze,1);
    ctx.beginPath();ctx.arc(0,0,26,0,TAU);
    const grad=ctx.createRadialGradient(-8,-9,3,0,0,28);
    grad.addColorStop(0,'#fffbeb');grad.addColorStop(.38,'#fde68a');grad.addColorStop(.72,'#f59e0b');grad.addColorStop(1,'#92400e');
    ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle='#fff7cc';ctx.lineWidth=3;ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,20,0,TAU);ctx.strokeStyle='rgba(146,64,14,.55)';ctx.lineWidth=2;ctx.stroke();
    ctx.beginPath();
    for(let i=0;i<10;i++){const r=i%2?7.5:16,a=-Math.PI/2+i*Math.PI/5,px=Math.cos(a)*r,py=Math.sin(a)*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}
    ctx.closePath();ctx.fillStyle='#fff7cc';ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(-9,-13,6,3,-.7,0,TAU);ctx.fill();
  } else {
    ctx.beginPath();ctx.arc(0,0,29,0,TAU);
    ctx.fillStyle=pickup.type==='repair'?'rgba(6,78,59,.78)':'rgba(8,47,73,.78)';
    ctx.strokeStyle=color;ctx.lineWidth=3;ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,23,0,TAU);ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#fff';
    if(pickup.type==='repair'){roundedRect(ctx,-5,-18,10,36,3);ctx.fill();roundedRect(ctx,-18,-5,36,10,3);ctx.fill();}
    else{ctx.beginPath();ctx.moveTo(6,-22);ctx.lineTo(-13,4);ctx.lineTo(1,4);ctx.lineTo(-6,23);ctx.lineTo(15,-6);ctx.lineTo(1,-6);ctx.closePath();ctx.fill();}
  }
  ctx.restore();
}
function drawGaragePreview(){
  const c=garageCtx,w=garageCanvas.width,h=garageCanvas.height;
  c.clearRect(0,0,w,h);
  const bg=c.createRadialGradient(w/2,h*.28,20,w/2,h*.55,w*.72);
  bg.addColorStop(0,'#26356b');bg.addColorStop(.48,'#111827');bg.addColorStop(1,'#030712');
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  // Studio wall panels and floor perspective.
  c.strokeStyle='rgba(103,232,249,.13)';c.lineWidth=1;
  for(let x=0;x<w;x+=42){c.beginPath();c.moveTo(x,0);c.lineTo(x-88,h);c.stroke();}
  for(let y=28;y<h;y+=42){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
  const floor=c.createLinearGradient(0,h*.62,0,h);floor.addColorStop(0,'rgba(15,23,42,.1)');floor.addColorStop(1,'rgba(0,0,0,.72)');
  c.fillStyle=floor;c.fillRect(0,h*.62,w,h*.38);
  glowDot(c,w/2,h*.82,w*.34,save.paint,.28);
  c.strokeStyle='rgba(255,255,255,.24)';c.lineWidth=3;c.beginPath();c.ellipse(w/2,h*.84,w*.35,36,0,0,TAU);c.stroke();
  c.strokeStyle='rgba(34,211,238,.38)';c.lineWidth=1.5;c.beginPath();c.ellipse(w/2,h*.84,w*.29,28,0,0,TAU);c.stroke();
  drawBike(c,w/2,h*.54,1.62,selectedBike(),save.paint,-.035,false,false);
}

/* ---------- Gameplay ---------- */
function resetRun(level){
  game.level = level; game.distance = 0; game.score = 0; game.coins = 0;
  game.nearMisses = 0; game.combo = 0; game.comboTimer = 0; game.speed = level.baseSpeed * .55;
  game.lane = 1.5; game.laneVelocity = 0; game.tilt = 0; game.steer = 0; game.drag = null; game.boosting = false; game.nitro = .68;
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
  const occupied = new Set(game.obstacles.filter(o => o.y < H * .34).map(o => Math.round(o.lane)));
  const available = [0,1,2,3].filter(lane => !occupied.has(lane));
  if (!available.length) return;
  const doubleChance = level.id >= 5 ? .18 : level.id >= 3 ? .09 : 0;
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
  const y = H * .795;
  return { x:laneX(game.lane,y), y, scale:clamp(Math.min(W,H)/505,.78,1.28) };
}
function updatePlaying(dt){
  const bike = selectedBike(), level = game.level;
  const keySteer = (input('right') ? 1 : 0) - (input('left') ? 1 : 0);
  // Smooth the requested direction itself, then drive lateral velocity toward a
  // speed-aware target. This gives immediate response without lane snapping.
  const steerResponse = keySteer ? 18 : 13;
  game.steer += (keySteer - game.steer) * (1 - Math.exp(-steerResponse * dt));
  if (Math.abs(game.steer) < .001 && !keySteer) game.steer = 0;

  const speedRatio = clamp(game.speed / Math.max(1, level.maxSpeed), 0, 1.25);
  const maxLateral = (2.45 + bike.handling * 1.15) * (0.82 + speedRatio * .30);
  let desiredLateral = game.steer * maxLateral;
  if (game.drag) {
    const error = game.drag.targetLane - game.lane;
    desiredLateral = clamp(error * 8.5 + game.drag.velocity * .22, -4.35, 4.35);
    if (Math.abs(error) < .012 && Math.abs(game.drag.velocity) < .08) desiredLateral = 0;
  }
  const lateralResponse = game.drag ? 22 : (keySteer ? 15.5 : 11.5);
  game.laneVelocity += (desiredLateral - game.laneVelocity) * (1 - Math.exp(-lateralResponse * dt));
  game.lane += game.laneVelocity * dt;
  if (game.lane < 0) { game.lane = 0; game.laneVelocity = Math.max(0, game.laneVelocity); }
  if (game.lane > 3) { game.lane = 3; game.laneVelocity = Math.min(0, game.laneVelocity); }
  const desiredTilt = clamp(game.laneVelocity * .115 + game.steer * .045, -.34, .34);
  game.tilt += (desiredTilt - game.tilt) * (1 - Math.exp(-13 * dt));

  const boosting = input('nitro') && game.nitro > .01;
  game.boosting = boosting;
  const maxSpeed = level.maxSpeed * (.84 + bike.speed * .27) * (boosting ? 1.23 : 1);
  let acceleration = 10;
  if (input('gas')) acceleration += 39;
  if (input('brake')) acceleration -= 88;
  if (boosting) { acceleration += 62; game.nitro = clamp(game.nitro - dt*.31,0,1); }
  else game.nitro = clamp(game.nitro + dt*.038,0,1);
  const cruise = level.baseSpeed * (.92 + bike.speed * .17);
  if (!input('gas') && !input('brake') && !boosting) acceleration += (cruise - game.speed) * .62;
  // Aerodynamic drag makes top speed approach smoothly instead of hitting a wall.
  acceleration -= Math.max(0, game.speed - cruise) * .10;
  game.speed = clamp(game.speed + acceleration * dt, 26, maxSpeed + 18);
  if (game.speed > maxSpeed) game.speed = Math.max(maxSpeed, game.speed - 48*dt);

  const meters = game.speed / 3.6 * dt;
  game.distance += meters;
  game.score += meters * (1 + game.speed / 88) + (boosting ? meters * .85 : 0);
  game.roadOffset += dt * game.speed / 82;
  game.invulnerable = Math.max(0, game.invulnerable - dt);
  game.shake = Math.max(0, game.shake - dt * 2.8);
  game.flash = Math.max(0, game.flash - dt * 2.4);
  game.comboTimer -= dt;
  if (game.comboTimer <= 0) game.combo = 0;

  game.spawnTimer -= dt * (0.68 + game.speed / 145) * level.traffic;
  if (game.spawnTimer <= 0) { spawnObstacle(); game.spawnTimer = rand(.82,1.28); }
  game.pickupTimer -= dt;
  if (game.pickupTimer <= 0) { spawnPickup(); game.pickupTimer = rand(1.45,2.6); }

  const player = playerPosition();
  const playerHalfW = 31 * player.scale, playerHalfH = 58 * player.scale;
  game.obstacles.forEach(obstacle => {
    const relative = Math.max(14, game.speed - obstacle.speed);
    const depth = roadGeometry(obstacle.y).depth;
    // Far traffic moves slowly on screen and accelerates toward the camera,
    // matching the road perspective and giving readable reaction time.
    obstacle.y += relative * dt * (H / 640) * (.34 + Math.pow(depth,1.25) * 2.55);
    const road = roadGeometry(obstacle.y);
    const scale = (.22 + Math.pow(road.depth,1.08) * 1.02) * (obstacle.type === 'truck' ? 1.06 : 1);
    const ox = laneX(obstacle.lane, obstacle.y);
    const ow = (obstacle.type === 'barrier' ? 55 : obstacle.type === 'cone' ? 24 : obstacle.type === 'truck' ? 50 : 46) * scale;
    const oh = (obstacle.type === 'truck' ? 76 : obstacle.type === 'cone' ? 43 : obstacle.type === 'barrier' ? 38 : 58) * scale;
    // Forgiving hitboxes: visual mirrors/spoilers do not cause unfair crashes.
    const overlap = Math.abs(ox - player.x) < (ow + playerHalfW) * .78 &&
                    Math.abs(obstacle.y - player.y) < (oh + playerHalfH) * .74;
    if (overlap && !obstacle.hit && game.invulnerable <= 0) {
      obstacle.hit = true; game.durability--; game.invulnerable = 1.3;
      game.shake = 1; game.flash = 1; game.combo = 0; game.speed = Math.max(32, game.speed * .46);
      game.laneVelocity += (player.x < ox ? -1 : 1) * .85;
      burst(player.x,player.y-18,'#fb923c',38,1.3); burst(player.x,player.y,'#f8fafc',18,.85);
      audio.crash(); vibrate([90,45,120]);
      if (game.durability <= 0) finishRun(false);
    }
    if (!obstacle.passed && obstacle.y > player.y + 82) {
      obstacle.passed = true;
      const gap = Math.abs(ox - player.x);
      const nearLimit = (ow + playerHalfW) * 1.48;
      if (!obstacle.hit && gap > (ow + playerHalfW) * .72 && gap < nearLimit && game.speed > 68) {
        game.combo++; game.comboTimer = 3.2; game.nearMisses++;
        const bonus = 95 * game.combo; game.score += bonus; game.nitro = clamp(game.nitro + .095,0,1);
        showCombo(); audio.near(); vibrate(26);
        burst(player.x + (ox < player.x ? 44 : -44),player.y,'#67e8f9',14,.7);
      } else if (!obstacle.hit) game.score += 25;
    }
  });
  game.obstacles = game.obstacles.filter(o => o.y < H + 210);

  game.pickups.forEach(pickup => {
    const depth = roadGeometry(pickup.y).depth;
    pickup.y += game.speed * dt * (H / 640) * (.36 + Math.pow(depth,1.22) * 2.48);
    const px = laneX(pickup.lane,pickup.y);
    if (!pickup.taken && Math.abs(px-player.x) < 62*player.scale && Math.abs(pickup.y-player.y) < 82*player.scale) {
      pickup.taken = true;
      if (pickup.type === 'coin' || pickup.type === 'star') {
        game.coins += pickup.type === 'star' ? 5 : 1; game.score += pickup.type === 'star' ? 180 : 55;
        burst(px,pickup.y,'#fbbf24',15,.72); audio.coin();
      } else if (pickup.type === 'nitro') {
        game.nitro = 1; game.score += 80; toast(t('nitroPickup')); burst(px,pickup.y,'#22d3ee',24,.92); audio.tone(740,.18,'triangle',.12,1240);
      } else {
        game.durability = Math.min(4, game.durability + 1); game.score += 100; toast(t('repaired'));
        burst(px,pickup.y,'#34d399',26,.92); audio.tone(660,.18,'triangle',.12,990);
      }
    }
  });
  game.pickups = game.pickups.filter(p => !p.taken && p.y < H + 110);

  if (boosting) {
    for (let i=0;i<2;i++) game.particles.push({
      x:player.x+rand(-16,16),y:player.y+66*player.scale,vx:rand(-34,34)-game.laneVelocity*18,
      vy:rand(210,390),life:rand(.2,.46),max:.46,size:rand(1.6,5),color:choice(['#67e8f9','#38bdf8','#ffffff'])
    });
  }
  if (game.speed > 118 && Math.random() < .55) {
    const side = Math.random() < .5 ? -1 : 1;
    game.particles.push({
      x:W/2 + side*rand(W*.24,W*.52), y:rand(H*.24,H*.72), vx:side*rand(20,70), vy:rand(420,760),
      life:rand(.16,.3), max:.3, size:rand(1,2.4), color:'rgba(224,242,254,.9)', streak:true
    });
  }
  if (game.distance >= level.target && !game.finished) finishRun(true);
  audio.updateEngine(clamp(game.speed / 215,0,1), boosting);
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
    drawBike(ctx,player.x,player.y,player.scale,selectedBike(),save.paint,game.tilt,game.boosting && game.screen==='playing',ghost);
  }

  game.particles.forEach(p => {
    ctx.globalAlpha = clamp(p.life / p.max,0,1); ctx.fillStyle = p.color; ctx.strokeStyle = p.color;
    if (p.streak) {
      ctx.lineWidth = p.size; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*.055,p.y-p.vy*.055); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill();
    }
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
  if (!event.repeat && (event.code === 'KeyP' || event.code === 'Escape')) {
    if (game.screen === 'playing') pauseGame();
    else if (game.screen === 'paused') resumeGame();
  }
  if (!event.repeat && event.code === 'Enter' && game.screen === 'menu') startLevel(Math.min(save.unlockedLevel, LEVELS.length));
});
window.addEventListener('keyup', event => {
  const action = KEYMAP[event.code];
  if (action) { game.keys[action] = false; event.preventDefault(); }
});
function clearAllInput(){
  game.keys = {}; game.touch = {}; game.drag = null; game.steer = 0;
  $$('[data-control]').forEach(button => button.classList.remove('active'));
}
window.addEventListener('blur', () => { clearAllInput(); if (game.screen === 'playing') pauseGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && game.screen === 'playing') pauseGame(); });

// Pointer capture per button makes steering + gas/nitro/brake truly multi-touch.
$$('[data-control]').forEach(button => {
  const action = button.dataset.control;
  const pointers = new Set();
  const sync = () => {
    game.touch[action] = pointers.size > 0;
    button.classList.toggle('active', pointers.size > 0);
  };
  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    pointers.add(event.pointerId);
    try { button.setPointerCapture(event.pointerId); } catch {}
    sync(); audio.ensure();
  });
  const release = event => {
    event.preventDefault(); pointers.delete(event.pointerId); sync();
  };
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
  button.addEventListener('contextmenu', event => event.preventDefault());
});

// Direct drag steering: the bike follows a target lane derived from finger travel,
// while updatePlaying() applies spring smoothing and velocity so it never jumps.
canvas.addEventListener('pointerdown', event => {
  if (game.screen !== 'playing' || game.drag) return;
  event.preventDefault();
  try { canvas.setPointerCapture(event.pointerId); } catch {}
  game.drag = {
    id:event.pointerId, startX:event.clientX, startLane:game.lane,
    targetLane:game.lane, velocity:0, lastX:event.clientX, lastTime:performance.now()
  };
  audio.ensure();
});
canvas.addEventListener('pointermove', event => {
  if (!game.drag || game.drag.id !== event.pointerId || game.screen !== 'playing') return;
  event.preventDefault();
  const now = performance.now();
  const playerY = H * .795;
  const pixelsPerLane = Math.max(54, roadGeometry(playerY).laneWidth * .92);
  const nextTarget = clamp(game.drag.startLane + (event.clientX - game.drag.startX) / pixelsPerLane, 0, 3);
  const dt = Math.max(1, now - game.drag.lastTime) / 1000;
  const instantVelocity = clamp((nextTarget - game.drag.targetLane) / dt, -5, 5);
  game.drag.velocity = game.drag.velocity * .58 + instantVelocity * .42;
  game.drag.targetLane = nextTarget;
  game.drag.lastX = event.clientX;
  game.drag.lastTime = now;
});
function endDrag(event){
  if (!game.drag || game.drag.id !== event.pointerId) return;
  // Keep a small, damped flick rather than the old overshooting swipe velocity.
  game.laneVelocity = clamp(game.laneVelocity + game.drag.velocity * .16, -3.8, 3.8);
  game.drag = null;
}
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('lostpointercapture', endDrag);
canvas.addEventListener('contextmenu', event => event.preventDefault());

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
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js?v=20261226-3').catch(() => {}));
}

/* Small test hook used by automated smoke tests; harmless in production. */
window.__BIKER_LANE__ = { game, save:() => save, startLevel, LEVELS, BIKES };

applyLanguage();
showMenu();
requestAnimationFrame(frame);
