// ===== 雾层动画 =====
class FogLayer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = this.height = 0;
    this.time = 0;
    this.patches = [];
    this._resize();
    this._init();
    window.addEventListener('resize', () => this._resize());
    this._loop();
  }
  _resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }
  _init() {
    for (let i = 0; i < 10; i++) {
      this.patches.push({
        x: Math.random() * this.width,
        y: this.height * (0.1 + Math.random() * 0.8),
        rx: 200 + Math.random() * 450,
        ry: 50 + Math.random() * 100,
        speed: 0.08 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.1 + Math.random() * 0.15,
      });
    }
  }
  _loop() {
    this.time += 0.006;
    this.ctx.clearRect(0, 0, this.width, this.height);

    this.patches.forEach(p => {
      const x = p.x + Math.sin(this.time * p.speed + p.phase) * 200;
      const y = p.y + Math.cos(this.time * p.speed * 0.5 + p.phase) * 40;
      const grad = this.ctx.createRadialGradient(x, y, 0, x, y, p.rx);
      grad.addColorStop(0, `rgba(220,215,200,${p.alpha})`);
      grad.addColorStop(0.3, `rgba(220,215,200,${p.alpha * 0.6})`);
      grad.addColorStop(1, 'rgba(220,215,200,0)');
      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.ellipse(x, y, p.rx, p.ry, 0, 0, Math.PI * 2);
      this.ctx.fill();
    });

    requestAnimationFrame(() => this._loop());
  }
}

// ===== 飞鸟动画 =====
class BirdLayer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = this.height = 0;
    this.birds = [];
    this._resize();
    window.addEventListener('resize', () => this._resize());
    // 初始就放鸟
    this.birds.push(this._spawnBird(this.height * 0.2));
    this.birds.push(this._spawnBird(this.height * 0.45));
    this.birds.push(this._spawnBird(this.height * 0.3));
    this._loop();
  }
  _resize() {
    this.width = this.canvas.width = window.innerWidth;
    this.height = this.canvas.height = window.innerHeight;
  }
  _spawnBird(baseY) {
    return {
      x: -60,
      y: baseY !== undefined ? baseY : this.height * (0.1 + Math.random() * 0.4),
      speed: 0.15 + Math.random() * 0.35,
      size: 12 + Math.random() * 14,
      wingPhase: Math.random() * Math.PI * 2,
      wingSpeed: 0.01 + Math.random() * 0.018,
      alpha: 0.65 + Math.random() * 0.3,
      life: 0,
      maxLife: this.width + 400,
    };
  }
  _drawBird(b, alpha) {
    const ctx = this.ctx;
    const { x, y, size } = b;
    // 双翅同向煽动：sin>0 双翅下压，sin<0 双翅上抬
    const flap = Math.sin(b.wingPhase) * size * 0.45;
    ctx.strokeStyle = `rgba(60,50,38,${alpha})`;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // 左翅
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - size * 0.6, y - size * 0.5 + flap, x - size * 1.8, y - size * 0.1 + flap);
    // 右翅
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + size * 0.6, y - size * 0.5 + flap, x + size * 1.8, y - size * 0.1 + flap);
    ctx.stroke();
  }
  _loop() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    if (this.birds.length < 7 && Math.random() < 0.008) {
      const r = Math.random();
      const baseY = this.height * (0.1 + Math.random() * 0.4);
      if (r < 0.1) {
        for (let i = 0; i < 5; i++) this.birds.push(this._spawnBird(baseY + (i - 2) * 18));
      } else if (r < 0.4) {
        this.birds.push(this._spawnBird(baseY));
        this.birds.push(this._spawnBird(baseY + 16));
      } else {
        this.birds.push(this._spawnBird());
      }
    }

    this.birds = this.birds.filter(b => {
      b.x += b.speed;
      b.wingPhase += b.wingSpeed;
      b.life += b.speed;
      const fi = Math.min(b.life / 200, 1);
      const fo = 1 - Math.max(0, (b.life - b.maxLife * 0.55) / (b.maxLife * 0.45));
      const alpha = b.alpha * fi * fo;
      if (b.x > this.width + 100 || alpha <= 0.002) return false;
      this._drawBird(b, alpha);
      return true;
    });

    requestAnimationFrame(() => this._loop());
  }
}

// ===== 爻线SVG =====
function yangLineSVG(w = 110, h = 10) {
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="0" y="1" width="${w}" height="${h-2}" rx="3" fill="currentColor"/></svg>`;
}
function yinLineSVG(w = 110, h = 10) {
  const half = (w - 16) / 2;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect x="0" y="1" width="${half}" height="${h-2}" rx="3" fill="currentColor"/><rect x="${w - half}" y="1" width="${half}" height="${h-2}" rx="3" fill="currentColor"/></svg>`;
}

// ===== 铜币SVG =====
const COIN_TYPES = {
  big: [
    { name:'秦半两',     chars:['','','半','两'], era:'秦', color:'#c4b860', rim:'#d4c870' },
    { name:'汉五铢',     chars:['','','五','铢'], era:'汉', color:'#c4b458', rim:'#d4c468' },
    { name:'开元通宝',   chars:['开','元','通','宝'], era:'唐', color:'#c4b860', rim:'#d4c870' },
    { name:'宋元通宝',   chars:['宋','元','通','宝'], era:'宋', color:'#c0b458', rim:'#d0c468' },
    { name:'永乐通宝',   chars:['永','乐','通','宝'], era:'明', color:'#c0b458', rim:'#d0c468' },
  ],
  small: [
    { name:'顺治通宝',   chars:['顺','治','通','宝'], era:'清', color:'#d8c860', rim:'#e8d870' },
    { name:'康熙通宝',   chars:['康','熙','通','宝'], era:'清', color:'#dcc860', rim:'#ecd870' },
    { name:'雍正通宝',   chars:['雍','正','通','宝'], era:'清', color:'#d8c860', rim:'#e8d870' },
    { name:'乾隆通宝',   chars:['乾','隆','通','宝'], era:'清', color:'#e0cc60', rim:'#f0dc70' },
    { name:'嘉庆通宝',   chars:['嘉','庆','通','宝'], era:'清', color:'#d8c860', rim:'#e8d870' },
  ],
};

function eraFont(era) {
  const map = {
    '秦': "'STKaiti','KaiTi','Noto Serif SC',serif",
    '汉': "'LiSu','STLiti','KaiTi',serif",
    '唐': "'STKaiti','KaiTi','FangSong',serif",
    '宋': "'SimSun','STSong','FangSong',serif",
    '明': "'SimSun','STSong','FangSong',serif",
    '清': "'STKaiti','KaiTi','FangSong',serif",
  };
  return map[era] || map['清'];
}

function makeCoinFace(c) {
  const [t,b,r,l] = c.chars;
  const dark = '#1a1208', hw = 26;
  const id = c.name.replace(/[^a-zA-Z]/g,'');
  const bright = c.rim, mid = c.color;
  const font = eraFont(c.era);
  // 中心渐变 — 消除弧面阴影，保留微弱金属感
  return `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="g_${id}" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="${bright}" stop-opacity="1"/>
      <stop offset="60%" stop-color="${mid}"/>
      <stop offset="95%" stop-color="${dark}"/>
      <stop offset="100%" stop-color="#0a0600"/>
    </radialGradient>
  </defs>
  <!-- 铜钱外缘 -->
  <circle cx="100" cy="100" r="96" fill="#0a0600"/>
  <!-- 币面 -->
  <circle cx="100" cy="100" r="93" fill="url(#g_${id})"/>
  <!-- 外郭 -->
  <circle cx="100" cy="100" r="94" fill="none" stroke="${bright}" stroke-width="1.5" opacity="0.4"/>
  <circle cx="100" cy="100" r="92" fill="none" stroke="${bright}" stroke-width="3" opacity="0.5"/>
  <circle cx="100" cy="100" r="90" fill="none" stroke="${dark}" stroke-width="1.2" opacity="0.3"/>
  <circle cx="100" cy="100" r="89" fill="none" stroke="${bright}" stroke-width="1.2" opacity="0.3"/>
  <!-- 内郭 -->
  <rect x="${100-hw-4}" y="${100-hw-4}" width="${(hw+4)*2}" height="${(hw+4)*2}" rx="4" fill="none" stroke="${dark}" stroke-width="2" opacity="0.3"/>
  <rect x="${100-hw-2}" y="${100-hw-2}" width="${(hw+2)*2}" height="${(hw+2)*2}" rx="3" fill="none" stroke="${bright}" stroke-width="1.8" opacity="0.4"/>
  <!-- 方孔 -->
  <rect x="${100-hw}" y="${100-hw}" width="${hw*2}" height="${hw*2}" rx="3" fill="none" stroke="${bright}" stroke-width="0.6" opacity="0.25"/>
  <rect x="${100-hw+2}" y="${100-hw+2}" width="${hw*2-4}" height="${hw*2-4}" rx="2" fill="#f0ebe0"/>
  <!-- 文字: 二字右→左, 四字上→下→右→左; 浮雕用浅色偏移 -->
  ${t?`<text x="100" y="48" text-anchor="middle" font-size="32" font-family="${font}" font-weight="bold" fill="${bright}" opacity="0.45">${t}</text><text x="99" y="47" text-anchor="middle" font-size="32" font-family="${font}" font-weight="bold" fill="#1a1008" opacity="0.9">${t}</text>`:''}
  ${b?`<text x="100" y="166" text-anchor="middle" font-size="32" font-family="${font}" font-weight="bold" fill="${bright}" opacity="0.45">${b}</text><text x="99" y="165" text-anchor="middle" font-size="32" font-family="${font}" font-weight="bold" fill="#1a1008" opacity="0.9">${b}</text>`:''}
  ${r?`<text x="166" y="113" text-anchor="middle" font-size="28" font-family="${font}" font-weight="bold" fill="${bright}" opacity="0.4">${r}</text><text x="165" y="112" text-anchor="middle" font-size="28" font-family="${font}" font-weight="bold" fill="#1a1008" opacity="0.88">${r}</text>`:''}
  ${l?`<text x="34" y="113" text-anchor="middle" font-size="28" font-family="${font}" font-weight="bold" fill="${bright}" opacity="0.4">${l}</text><text x="33" y="112" text-anchor="middle" font-size="28" font-family="${font}" font-weight="bold" fill="#1a1008" opacity="0.88">${l}</text>`:''}
  <!-- 铜锈斑 -->
  <circle cx="148" cy="28" r="9" fill="#5a7a3a" opacity="0.1"/>
  <circle cx="158" cy="42" r="5" fill="#4a6a30" opacity="0.07"/>
  <circle cx="32" cy="158" r="8" fill="#5a7a3a" opacity="0.09"/>
  <circle cx="150" cy="150" r="6" fill="#5a7a3a" opacity="0.07"/>
</svg>`;
}

function makeCoinBack(c) {
  const dark = '#1a1208', hw = 26;
  const id = 'b_' + c.name.replace(/[^a-zA-Z]/g,'');
  const bright = c.rim, mid = c.color;
  return `
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="gb_${id}" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="${bright}" stop-opacity="1"/>
      <stop offset="60%" stop-color="${mid}"/>
      <stop offset="95%" stop-color="${dark}"/>
      <stop offset="100%" stop-color="#0a0600"/>
    </radialGradient>
  </defs>
  <circle cx="100" cy="100" r="96" fill="#0a0600"/>
  <circle cx="100" cy="100" r="93" fill="url(#gb_${id})"/>
  <circle cx="100" cy="100" r="94" fill="none" stroke="${bright}" stroke-width="1.5" opacity="0.4"/>
  <circle cx="100" cy="100" r="92" fill="none" stroke="${bright}" stroke-width="3" opacity="0.5"/>
  <circle cx="100" cy="100" r="90" fill="none" stroke="${dark}" stroke-width="1.2" opacity="0.3"/>
  <circle cx="100" cy="100" r="89" fill="none" stroke="${bright}" stroke-width="1.2" opacity="0.3"/>
  <!-- 内郭 -->
  <rect x="${100-hw-4}" y="${100-hw-4}" width="${(hw+4)*2}" height="${(hw+4)*2}" rx="4" fill="none" stroke="${dark}" stroke-width="2" opacity="0.3"/>
  <rect x="${100-hw-2}" y="${100-hw-2}" width="${(hw+2)*2}" height="${(hw+2)*2}" rx="3" fill="none" stroke="${bright}" stroke-width="1.8" opacity="0.4"/>
  <!-- 方孔 -->
  <rect x="${100-hw}" y="${100-hw}" width="${hw*2}" height="${hw*2}" rx="3" fill="none" stroke="${bright}" stroke-width="0.6" opacity="0.25"/>
  <rect x="${100-hw+2}" y="${100-hw+2}" width="${hw*2-4}" height="${hw*2-4}" rx="2" fill="#f0ebe0"/>
  <!-- 背面四点装饰 -->
  <circle cx="100" cy="36" r="6" fill="${dark}" opacity="0.3"/>
  <circle cx="100" cy="164" r="6" fill="${dark}" opacity="0.3"/>
  <circle cx="36" cy="100" r="5" fill="${dark}" opacity="0.23"/>
  <circle cx="164" cy="100" r="5" fill="${dark}" opacity="0.23"/>
  <!-- 铜锈 -->
  <circle cx="142" cy="32" r="7" fill="#5a7a3a" opacity="0.08"/>
  <circle cx="34" cy="142" r="6" fill="#4a6a30" opacity="0.06"/>
</svg>`;
}

// ===== 铜币舞台 =====
class CoinStage {
  constructor(container) {
    this.el = container;
    this.coins = [];
    this.selected = [];
    this.onCoinClick = null;
    this.spinning = null;
  }
  spawn() {
    this.clear();
    const r = this.el.getBoundingClientRect();
    const cx = r.width / 2, cy = r.height / 2;
    const all = [
      ...COIN_TYPES.big.map((t,i)=>({...t,index:i,group:'大五帝钱'})),
      ...COIN_TYPES.small.map((t,i)=>({...t,index:i+5,group:'小五帝钱'})),
    ];
    // 上方弧: 5枚大五帝钱, 等距弧形
    const topAngles = [-56, -24.6, 0, 24.6, 56];
    all.slice(0,5).forEach((c,i)=>{
      const rad = topAngles[i] * Math.PI / 180;
      this._add(c, cx + Math.sin(rad) * 240 - 35, cy - 148 - Math.cos(rad) * 55 - 35);
    });
    // 下方弧: 5枚小五帝钱, 等距弧形(镜像上方)
    all.slice(5,10).forEach((c,i)=>{
      const rad = (180 - topAngles[i]) * Math.PI / 180;
      this._add(c, cx + Math.sin(rad) * 240 - 35, cy + 148 - Math.cos(rad) * 55 - 35);
    });
  }
  _add(cd, x, y) {
    const card = document.createElement('div');
    card.className = 'coin-card';
    card.style.left = x + 'px'; card.style.top = y + 'px';
    const inner = document.createElement('div');
    inner.className = 'coin-inner';
    const face = document.createElement('div');
    face.className = 'coin-face'; face.innerHTML = makeCoinFace(cd);
    const back = document.createElement('div');
    back.className = 'coin-back'; back.innerHTML = makeCoinBack(cd);
    inner.appendChild(face); inner.appendChild(back);
    card.appendChild(inner);
    card.addEventListener('click',(e)=>{ e.stopPropagation(); if(this.onCoinClick&&!cd.selected&&!cd.hidden) this.onCoinClick(cd); });
    this.el.appendChild(card);
    cd.el = card; cd.selected = false; cd.hidden = false;
    this.coins.push(cd);
  }
  toShell(cd) {
    cd.selected = true;
    const r = this.el.getBoundingClientRect();
    const cx = r.width/2 - 35, cy = r.height/2 - 35;
    cd.el.style.left = cx + 'px'; cd.el.style.top = cy + 'px';
    cd.el.classList.add('selected'); cd.el.classList.remove('spinning');
    setTimeout(()=>cd.el.classList.add('in-shell'), 600);
    this.selected.push(cd);
  }
  hideOthers() {
    this.coins.forEach(c=>{ if(!c.selected){ c.el.classList.add('hidden-coin'); c.hidden=true; } });
  }
  showResult(results) {
    const r = this.el.getBoundingClientRect();
    const cx = r.width/2 - 35, cy = r.height * 0.48;
    this.selected.forEach((c,i)=>{
      // 铜币排列更高, 中间铜币与龟甲中轴对齐
      c.el.style.left = (cx - 105 + i * 105) + 'px';
      c.el.style.top = (cy - 185) + 'px';
      c.el.classList.remove('in-shell');
      c.el.querySelector('.coin-inner').style.transform =
        results[i] ? 'rotateX(0deg)' : 'rotateY(180deg)';
    });
  }
  returnToShell() {
    const r = this.el.getBoundingClientRect();
    const cx = r.width/2 - 35, cy = r.height/2 - 35;
    this.selected.forEach((c,i)=>{
      c.el.style.left = cx + 'px';
      c.el.style.top = cy + 'px';
      c.el.classList.add('in-shell');
      c.el.querySelector('.coin-inner').style.transform = '';
    });
  }
  fadeAll() { this.coins.forEach(c=>{ if(c.el) c.el.classList.add('fading'); }); }
  clear() { this.coins.forEach(c=>{ if(c.el) c.el.remove(); }); this.coins=[]; this.selected=[]; this.spinning=null; }
  reset() { this.clear(); this.spawn(); }
}

// ===== 主应用 =====
class App {
  constructor() {
    this.state = 'taiji';
    this.throws = [];
    this.round = 0;
    this.picked = 0;
    this.canShake = false;
    this._$ = id => document.getElementById(id);
    this._init();
  }
  _init() {
    new FogLayer(this._$('fog-canvas'));
    new BirdLayer(this._$('bird-canvas'));
    this.stage = new CoinStage(this._$('coin-stage'));
    this.stage.onCoinClick = c => this._pickCoin(c);
    this._$('taiji-overlay').addEventListener('click', ()=>this._taijiClick());
    this._$('shell-container').addEventListener('click', ()=>this._shake());
    this._$('btn-new-round').addEventListener('click', ()=>this._newRound());
    this._$('btn-new-round-bottom').addEventListener('click', ()=>this._newRound());
    // 太极初始旋转
    this._startTaijiSpin();
  }

  // ===== 太极旋转 + 悬浮加速 + 点击爆发 =====
  _startTaijiSpin() {
    const img = this._$('taiji-img');
    const wrapper = this._$('taiji-wrapper');
    const overlay = this._$('taiji-overlay');
    const main = this._$('main-page');
    let angle = 0;
    let speed = 0.4;
    const idleSpeed = 0.4;
    const hoverSpeed = 2.5;
    let targetSpeed = idleSpeed;
    let clicking = false;
    let clickStart = 0;
    let clickStartSpeed = 0;
    const clickDuration = 2000;
    const clickPeakSpeed = 35; // 峰值角速度 deg/frame

    wrapper.addEventListener('mouseenter', () => {
      if (this.state !== 'taiji' || clicking) return;
      targetSpeed = hoverSpeed;
    });
    wrapper.addEventListener('mouseleave', () => {
      if (this.state !== 'taiji' || clicking) return;
      targetSpeed = idleSpeed;
    });

    const loop = () => {
      if (this.state !== 'taiji') return;

      if (clicking) {
        const elapsed = performance.now() - clickStart;
        const progress = Math.min(elapsed / clickDuration, 1);
        // 从当前速度加速到峰值，三次方曲线
        targetSpeed = clickStartSpeed + (clickPeakSpeed - clickStartSpeed) * (progress * progress * progress);
        // 缩放从当前值平滑回到1
        const currentScale = parseFloat(wrapper.style.transform?.match(/scale\(([\d.]+)\)/)?.[1]) || 1;
        const targetScale = 1 + (currentScale - 1) * Math.max(0, 1 - progress * 2);
        wrapper.style.transform = `scale(${targetScale})`;
        // 前25%保持较浓，之后渐隐
        const fadeStart = 0.25;
        overlay.style.opacity = progress < fadeStart ? 1 : 1 - (progress - fadeStart) / (1 - fadeStart);

        if (progress >= 1) {
          overlay.classList.add('hidden');
          overlay.style.opacity = '';
          wrapper.style.transform = '';
          main.classList.remove('hidden');
          this.state = 'selecting';
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
            this.stage.spawn();
          }));
          return;
        }
      }

      speed += (targetSpeed - speed) * 0.08;
      angle += speed;
      img.style.transform = `rotate(${angle}deg)`;
      this._taijiRAF = requestAnimationFrame(loop);
    };
    this._taijiRAF = requestAnimationFrame(loop);

    // 保存click触发方法供外部调用
    this._taijiClick = () => {
      if (this.state !== 'taiji' || clicking) return;
      clicking = true;
      clickStart = performance.now();
      clickStartSpeed = speed; // 从当前速度开始，不会减速
    };
  }

  // ===== 选币 =====
  _pickCoin(cd) {
    if (this.state !== 'selecting' || cd.selected) return;
    this.stage.toShell(cd);
    this.picked++;
    if (this.picked >= 3) {
      this.state = 'ready'; // 立即阻止继续选币
      setTimeout(()=>{
        this.stage.hideOthers();
        this.canShake = true;
        this._$('shell-container').classList.add('clickable');
      }, 500);
    }
  }

  // ===== 摇卦 =====
  async _shake() {
    if (!this.canShake || this.state !== 'ready') return;
    this.state = 'shaking';
    this.canShake = false;
    this._$('shell-container').classList.remove('clickable');

    this._$('shell-container').classList.add('shaking');
    await new Promise(r=>setTimeout(r, 1600));
    this._$('shell-container').classList.remove('shaking');

    const result = this._gen();
    this.throws.push(result);
    this.round++;
    this.stage.showResult(result.coins.map(c=>c===3));
    this._addEntry(result);
    this.state = 'showing';

    await new Promise(r=>setTimeout(r, 2000));

    if (this.round >= 6) {
      this._complete();
    } else {
      this.stage.returnToShell();
      await new Promise(r=>setTimeout(r, 550));
      this.canShake = true;
      this._$('shell-container').classList.add('clickable');
      this.state = 'ready';
    }
  }

  _gen() {
    const coins = Array.from({length:3},()=>Math.random()<0.5?3:2);
    const sum = coins.reduce((a,b)=>a+b,0);
    const isYang = sum % 2 === 1;
    const isSpecial = sum === 9 || sum === 6;
    return { coins, sum, isYang, isSpecial, specialType: sum===9?'laoyang':'laoyin' };
  }

  _addEntry(r) {
    const hist = this._$('throw-history');
    const ph = hist.querySelector('.history-placeholder');
    if (ph) ph.remove();

    const div = document.createElement('div');
    div.className = 'throw-entry';

    // 标记预留位 - 始终存在以保持对齐
    const slot = document.createElement('span');
    slot.className = 'mark-slot';
    if (r.isSpecial) {
      const dot = document.createElement('span');
      dot.className = 'line-mark ' + (r.specialType === 'laoyang' ? 'laoyang' : 'laoyin');
      slot.appendChild(dot);
    }
    div.appendChild(slot);

    const lineWrap = document.createElement('span');
    lineWrap.className = 'throw-line ' + (r.isYang ? 'line-yang' : 'line-yin');
    lineWrap.innerHTML = r.isYang ? yangLineSVG(72, 10) : yinLineSVG(72, 10);
    div.appendChild(lineWrap);

    hist.appendChild(div);
  }

  // ===== 完成 =====
  _complete() {
    this.state = 'complete';

    this._$('shell-container').classList.add('fading');
    this.stage.fadeAll();

    // 等龟甲铜币淡出后再隐藏面板，避免布局突变导致龟甲位移
    setTimeout(()=>{
      this._$('results-panel').classList.add('hidden');
      this._$('interpretation-panel').classList.add('hidden');
      this._showCenter();
    }, 600);
  }

  _buildLinesEl(lines, showMarks) {
    const frag = document.createDocumentFragment();
    const w = 110;
    const delays = [0.1, 0.3, 0.5, 0.7, 0.9, 1.1];
    for (let i = 0; i < 6; i++) {
      if (i === 3) {
        const gap = document.createElement('div');
        gap.className = 'trigram-gap';
        frag.appendChild(gap);
      }
      const l = lines[i];
      const div = document.createElement('div');
      div.className = 'center-line';
      div.style.animationDelay = delays[i] + 's';
      // 标记预留位 - 始终存在, 左侧绝对定位
      const slot = document.createElement('span');
      slot.className = 'mark-slot';
      if (showMarks && l.isSpecial) {
        const dot = document.createElement('span');
        dot.className = 'line-mark ' + (l.specialType === 'laoyang' ? 'laoyang' : 'laoyin');
        slot.appendChild(dot);
      }
      div.appendChild(slot);
      // 爻线SVG
      const svgSpan = document.createElement('span');
      svgSpan.innerHTML = l.isYang ? yangLineSVG(w, 14) : yinLineSVG(w, 14);
      div.appendChild(svgSpan);
      frag.appendChild(div);
    }
    return frag;
  }

  _fillHexagram(prefix, li, ui) {
    const fullName = getHexagramName(li, ui);
    const guaMatch = fullName.match(/^(.+卦)(.+)/);
    this._$(`${prefix}-name`).textContent = guaMatch ? guaMatch[1] : fullName;
    this._$(`${prefix}-desc`).textContent = guaMatch ? guaMatch[2] : '';
  }

  _showCenter() {
    this._$('final-display').classList.remove('hidden');

    const lines = this.throws.map(r=>({...r}));

    // === 本卦 ===
    const lower = lines.slice(0,3), upper = lines.slice(3,6);
    const li = linesToTrigram(lower[0].isYang, lower[1].isYang, lower[2].isYang);
    const ui = linesToTrigram(upper[0].isYang, upper[1].isYang, upper[2].isYang);
    const ln = getTrigramName(li), un = getTrigramName(ui);
    const ls = getTrigramSymbol(li), us = getTrigramSymbol(ui);

    this._fillHexagram('center-hexagram', li, ui);
    this._$('center-hexagram-lines').innerHTML = '';
    this._$('center-hexagram-lines').appendChild(this._buildLinesEl(lines, true));
    this._$('center-hexagram-trigrams').textContent = `上${us}${un}  ·  下${ls}${ln}`;

    // === 变卦 ===
    const changedLines = lines.map(l => {
      if (l.isSpecial) {
        return { isYang: !l.isYang, isSpecial: false, specialType: null, sum: l.sum };
      }
      return { ...l, isSpecial: false, specialType: null };
    });
    const hasChanges = lines.some(l => l.isSpecial);

    if (hasChanges) {
      const clower = changedLines.slice(0,3), cupper = changedLines.slice(3,6);
      const cli = linesToTrigram(clower[0].isYang, clower[1].isYang, clower[2].isYang);
      const cui = linesToTrigram(cupper[0].isYang, cupper[1].isYang, cupper[2].isYang);
      const cln = getTrigramName(cli), cun = getTrigramName(cui);
      const cls = getTrigramSymbol(cli), cus = getTrigramSymbol(cui);

      this._fillHexagram('changed-hexagram', cli, cui);
      this._$('changed-hexagram-lines').innerHTML = '';
      this._$('changed-hexagram-lines').appendChild(this._buildLinesEl(changedLines, false));
      this._$('changed-hexagram-trigrams').textContent = `上${cus}${cun}  ·  下${cls}${cln}`;
      this._$('changed-hexagram').classList.remove('hidden');

      this._hex = { li, ui, ln, un, ls, us, hasChanges: true,
        cli, cui, cln, cun, cls, cus, changedLines };
    } else {
      this._$('changed-hexagram').classList.add('hidden');
      this._hex = { li, ui, ln, un, ls, us, hasChanges: false };
    }

    // 将解读填入 backdrop 内
    this._showInterpretation();
  }

  _showInterpretation() {
    const h = this._hex;
    const fullName = getHexagramName(h.li, h.ui);
    let html = `
      <div class="gua-desc"><strong>本卦：</strong>${h.un}上${h.ln}下 ${h.us}${h.ls} — ${this._interp(h.li, h.ui)}</div>`;

    if (h.hasChanges) {
      const changedName = getHexagramName(h.cli, h.cui);
      html += `
      <div class="gua-desc" style="margin-top:10px;"><strong>变卦（之卦）：</strong>${h.cun}上${h.cln}下 ${h.cus}${h.cls} — ${this._interp(h.cli, h.cui)}</div>
      <div class="gua-detail" style="margin-top:6px;">
        <p>变爻：${this.throws.map((r,i)=>{
          if(r.isSpecial) return `第${i+1}爻${r.specialType==='laoyang'?'老阳变阴':'老阴变阳'}`;
          return '';
        }).filter(s=>s).join('、')}</p>
      </div>`;
    }
    this._$('result-interpretation').innerHTML = html;
  }

  _interp(li, ui) {
    const name = getHexagramName(li, ui);
    const ln = getTrigramName(li), un = getTrigramName(ui);
    const base = {
      '乾卦刚健中正':'乾为天，纯阳之卦。象曰：天行健，君子以自强不息。六爻皆阳，刚健中正。得此卦者，宜积极进取，坚守正道，事业亨通。',
      '坤卦柔顺伸展':'坤为地，纯阴之卦。象曰：地势坤，君子以厚德载物。六爻皆阴，柔顺伸展。得此卦者，宜以柔克刚，包容忍让，厚积薄发。',
      '泰卦应时而变':'地天泰，天地交而万物通。内阳外阴，内健外顺。君子道长，小人道消。得此卦者，时运亨通，万事顺遂。',
      '否卦不交不通':'天地否，天地不交而万物不通。内阴外阳，内柔外刚。得此卦者，宜韬光养晦，坚守正道，静待时来运转。',
      '既济卦盛极将衰':'水火既济，事已成也。象曰：水在火上，既济。君子以思患而豫防之。得此卦者，成功在即，但需居安思危。',
      '未济卦事业未竟':'火水未济，事未成也。象曰：火在水上，未济。君子以慎辨物居方。得此卦者，时机未至，需耐心等待。',
    };
    if (base[name]) return base[name];
    return `${un}上${ln}下，${name.replace(/卦.*$/,'')}之象。上卦${un}为外，下卦${ln}为内。观此卦象，当审时度势，明辨内外，顺天应人。《易》曰：变动不居，周流六虚，上下无常，刚柔相易，不可为典要，唯变所适。`;
  }

  // ===== 新一轮 =====
  _newRound() {
    this.throws = []; this.round = 0; this.picked = 0; this.canShake = false;
    this._$('throw-history').innerHTML = '<div class="history-placeholder">静 候 天 机</div>';
    // 隐藏最终结果
    this._$('final-display').classList.add('hidden');
    this._$('center-hexagram-lines').innerHTML = '';
    this._$('center-hexagram-name').textContent = '';
    this._$('center-hexagram-desc').textContent = '';
    this._$('center-hexagram-trigrams').textContent = '';
    this._$('changed-hexagram').classList.add('hidden');
    this._$('changed-hexagram-lines').innerHTML = '';
    this._$('changed-hexagram-name').textContent = '';
    this._$('changed-hexagram-desc').textContent = '';
    this._$('changed-hexagram-trigrams').textContent = '';
    this._$('result-interpretation').innerHTML = '';
    // 恢复左右面板
    this._$('results-panel').classList.remove('hidden','move-left');
    this._$('interpretation-panel').classList.add('hidden');
    this._$('btn-new-round').classList.add('hidden');
    this._$('shell-container').classList.remove('clickable','shaking','fading');
    this.stage.reset();
    this.state = 'selecting';
  }
}

document.addEventListener('DOMContentLoaded', ()=>new App());
