/* ==========================================================================
   主题五：UX Basic 用户体验设计基础 — Interactive Courseware Engine & Labs
   ========================================================================== */

/* ---------- Utility: Confetti Celebration ---------- */
const Confetti = (() => {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let rafId = null;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function burst(count = 65) {
    const colors = ['#B81D4E', '#0E7C7B', '#D97706', '#0F2537', '#10B981', '#F59E0B'];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: window.innerWidth * (0.25 + Math.random() * 0.5),
        y: window.innerHeight * 0.42,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 11 - 4,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }
    if (!rafId) animate();
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(p => p.life > 0);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.rot += p.vrot;
      p.life -= 0.014;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }
    if (particles.length > 0) {
      rafId = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      rafId = null;
    }
  }
  return { burst };
})();

/* ---------- Utility: Toast Feedback ---------- */
function showToast(msg) {
  let t = document.getElementById('ux-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'ux-toast';
    t.style.cssText = 'position:fixed;bottom:70px;left:50%;transform:translateX(-50%) translateY(12px);background:#0F2537;color:#FFF;padding:9px 18px;border-radius:999px;font-size:15.5px;font-weight:600;box-shadow:0 12px 30px rgba(0,0,0,0.22);z-index:260;opacity:0;transition:all 0.25s;pointer-events:none;';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(t._timer);
  t._timer = setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(-50%) translateY(12px)';
  }, 1900);
}

/* ---------- Utility: Color Math & WCAG Contrast ---------- */
function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function hexToRgb(hex) {
  const c = hex.replace('#', '');
  return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
}

function rgbToCmyk(r, g, b) {
  if (r === 0 && g === 0 && b === 0) return [0, 0, 0, 100];
  const r1 = r / 255, g1 = g / 255, b1 = b / 255;
  const k = 1 - Math.max(r1, g1, b1);
  const c = Math.round(((1 - r1 - k) / (1 - k)) * 100);
  const m = Math.round(((1 - g1 - k) / (1 - k)) * 100);
  const y = Math.round(((1 - b1 - k) / (1 - k)) * 100);
  return [c, m, y, Math.round(k * 100)];
}

function luminance(r, g, b) {
  const a = [r, g, b].map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function contrastRatio(rgb1, rgb2) {
  const l1 = luminance(...rgb1), l2 = luminance(...rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function bestTextColor(hex) {
  const rgb = hexToRgb(hex);
  return contrastRatio(rgb, [255, 255, 255]) >= 4.2 ? '#FFFFFF' : '#0F2537';
}

/* ==========================================================================
   Speaker Notes (Preserving ALL Original PPTX Notes + Classroom Prompts)
   ========================================================================== */
const SPEAKER_NOTES = [
  "【开场提示】本课件将原 61 页 PPT 重构为 28 页高密度互动实验课件。推荐按 F 进入全屏，按 N 随时呼出讲师备课笔记，按 G 打开全局章节索引。",
  "【设计思维坐标】结合 IDEO 设计思维模型，强调 UX 视觉基础位于「构思与原型验证」的核心地带。可点击三阶段卡片引导学生理解 Tim Brown 创新三要素。",
  "【全局导览】本页 8 张卡片均可直接点击跳转。向学生预告本节课包含 4 个实时课堂挑战（Kern Type、色彩错觉吸管、贝塞尔曲线、Pixactly 像素直觉）。",
  "【保真度演示】现场拖动保真度滑块：从 Lo-fi 手绘草图 → Mid-fi 灰阶线框 → Hi-fi 高保真视觉稿。强调核心问题：「用户从 A 到 B 需要经历什么？」",
  "【Mockup 跨学科案例】依次切换 4 个标签（移动 App、品牌包装、展陈空间、建筑模型），让学生直观理解 Mockup 并非 UI 专属，而是各设计学科通用的静态高保真表达。",
  "【衬线 vs 无衬线】点击「高亮标注衬线装饰脚」并在输入框键入课程名或学生名字进行实时对比。可布置课后阅读《衬线体 PK 无衬线体，优雅与理性的对决》。",
  "【Typeface vs Font】结合原课件 Helvetica 四口之家图解：Typeface 是一套字族风格，Font 是源自铅字印刷的具体字重/字号版本。拖动右侧字重滑块实时演示 Roboto 家族层级。",
  "【原 PPT 讲师笔记】A typographic hierarchy is a method of ordering typefaces and fonts in a layout consistently to help users better navigate a page.（报纸例子 / 几个层级的标题）。点击「无层级 vs 有清晰层级」对比！",
  "【原 PPT 练习：type.method.ac】邀请 1–2 位学生上台或在电脑上拖动中间金色字母进行视觉字距平衡，点击「检验视觉均衡度」查看百分比得分与理想参考线。",
  "【HSL 与色彩系统】拖动 H/S/L 滑块演示明度变化如何直接影响 WCAG 对比度。可点击按钮打开原课件推荐的 redketchup.io/color-picker，并布置阅读《什么是 RGB、HEX、HSL？》。",
  "【原 PPT 详尽笔记：Leatrice Eiseman 色彩时钟理论】Sunrise（日出）高明度柔和新生；Sunlight（阳光）高饱和高明度活力；Sunset（日落）低明度温暖深沉；Crossovers（交错）过渡与万能中性色。点击四时段按钮动态查看 H/S/V 特征。",
  "【色彩调和】转动色轮体验互补色（180°）、三色（120°）、邻近色（±30°）与单色配色，观察下方迷你 UI 卡片的实时视觉和谐度。",
  "【深圳大学 VI 实战案例】结合原课件深圳大学标准色图（PANTONE 208C 荔枝红 + 877C 灰 + 874C 金），演示 60-30-10 比例法则，并揭示本课件自身也严格遵循 60-30-10 原则。",
  "【色彩心理学与无障碍】左栏点击色块查看情感联想与品牌（Source: CDC）。右栏切换「高对比度 vs 低对比度反例（Design Sprint Planning）」并开启「灰度模拟」体验色弱用户的视角。",
  "【色彩恒常性实验】左栏先让全班投票「蓝黑 vs 白金」，再拖动曝光滑块揭秘；右栏为 WIRED 零红色像素草莓错觉——点击草莓吸管采样，当场证明画面中根本没有红色像素！",
  "【图标系统】4 个标签完整覆盖北京 2008 篆书图标 vs 东京 2020 极简图标、日常/Google 图标家族、统一 Bold 图标集，以及最后一个「无文字图标直觉测验」互动环节。",
  "【图片在 UX 中的力量】补全原 PPT 第 47 页展示区：切换实拍摄影、扁平插画、极简 3D 与无配图 4 种风格，引导学生讨论不同产品定位该选哪种视觉语言。",
  "【响应式 Layout Grids】切换 Watch(1列)、Phone(4列)、Tablet(8列)、Website(12列)，开关 Figma 粉色网格线并拖动 Gutter 间距，直观感受网格如何规范多端排版。",
  "【Containment 分隔容器】依次勾选或叠加 Fill、Shadow、Border、Line 四种分隔手法，提醒学生避免过度装饰（“视觉噪音”）。",
  "【原 PPT 练习：bezier.method.ac】拖动金色控制柄 C1 / C2 贴合白色虚线，向学生解释贝塞尔曲线不仅用于矢量图标绘制，也是所有丝滑交互动效缓动曲线的数学基础。",
  "【留白与负空间】拖动蓝点中间间距，体验间距如何无需任何线条就制造“分组感”；右侧结合经典“Electricity has a limit”暗黑案例对比呼吸感。",
  "【Emphasis 强调】点击左侧 3 个诊断按钮，红色聚焦框会自动移动标注 My Spicerack 界面中的色彩、尺寸与留白强调手法。",
  "【Hierarchy vs Emphasis】区分“层级（一组元素的秩序）”与“强调（单个元素脱颖而出）”。点击 Level 1–4 逐步点亮 Dog Walker 界面的视觉浏览路径。",
  "【Scale & Proportion 找茬】先让全班观察左右两张 Dog Walker 界面的区别，等待 15 秒后再点击「揭晓比例诊断」高亮左侧失衡的头像尺寸！",
  "【原 PPT 练习：pixact.ly】课堂像素眼力挑战！在暗色网格上盲拖指定像素尺寸，松手揭晓目标虚线框与误差百分比，强化学生对 44px 触控热区与 8pt 栅格的直觉。",
  "【Unity & Variety】拖动平衡尺从「过度统一（沉闷）」→「黄金平衡」→「过度变化（杂乱）」，结合原课件红色提醒卡片案例深化理解。",
  "【原 PPT 笔记：Gestalt Principles — How psychology influences your design strategy】依次点击 6 大格式塔原则并切换「应用前/后」动态 SVG，直观体会人脑视觉感知规律。",
  "【课堂收尾测验】带领全班共同完成 5 道随堂诊断题，检验本节 7 大核心模块的吸收效果。全对或完成测验会触发彩带庆祝动画！"
];

/* ==========================================================================
   Deck Core Navigation Engine
   ========================================================================== */
const Deck = (() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  let current = 0;

  const counterEl = document.getElementById('slide-counter');
  const progressEl = document.getElementById('progress-fill');
  const chapterPill = document.getElementById('chapter-pill');
  const prevBtn = document.getElementById('btn-prev');
  const nextBtn = document.getElementById('btn-next');
  const overviewModal = document.getElementById('overview-modal');
  const overviewGrid = document.getElementById('overview-grid');
  const notesDrawer = document.getElementById('notes-drawer');
  const notesContent = document.getElementById('notes-content');
  const btnNotes = document.getElementById('btn-notes');
  const btnOverview = document.getElementById('btn-overview');
  const btnScroll = document.getElementById('btn-scroll-mode');
  const modeLabel = document.getElementById('mode-label');

  function buildOverview() {
    overviewGrid.innerHTML = '';
    slides.forEach((s, idx) => {
      const tile = document.createElement('div');
      tile.className = 'overview-tile' + (idx === current ? ' current' : '');
      tile.innerHTML = `
        <div style="font-family:var(--font-mono);font-size:13.5px;color:var(--accent-crimson);font-weight:700;">${String(idx + 1).padStart(2, '0')} · ${s.dataset.chapter}</div>
        <div style="font-size:16px;font-weight:700;margin-top:4px;color:var(--ink-primary);line-height:1.35;">${s.dataset.title}</div>
      `;
      tile.onclick = () => { go(idx); toggleOverview(false); };
      overviewGrid.appendChild(tile);
    });
  }

  function updateUI() {
    slides.forEach((s, i) => {
      s.classList.remove('active', 'prev-exit', 'next-exit');
      if (i === current) s.classList.add('active');
    });
    counterEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    progressEl.style.width = `${((current + 1) / total) * 100}%`;
    chapterPill.textContent = slides[current].dataset.chapter;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;
    notesContent.textContent = SPEAKER_NOTES[current] || '本页无额外备注。';
    history.replaceState(null, '', `#slide=${current + 1}`);

    // Update overview active highlight if open
    const tiles = overviewGrid.querySelectorAll('.overview-tile');
    tiles.forEach((t, i) => t.classList.toggle('current', i === current));
  }

  function go(idx) {
    if (idx < 0 || idx >= total || idx === current) return;
    const prevSlide = slides[current];
    const dir = idx > current ? 'prev-exit' : 'next-exit';
    prevSlide.classList.remove('active');
    prevSlide.classList.add(dir);
    setTimeout(() => prevSlide.classList.remove(dir), 480);

    current = idx;
    updateUI();
    if (document.body.classList.contains('scroll-mode')) {
      slides[current].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function next() { go(current + 1); }
  function prev() { go(current - 1); }

  function toggleOverview(force) {
    const open = typeof force === 'boolean' ? force : !overviewModal.classList.contains('open');
    overviewModal.classList.toggle('open', open);
    btnOverview.classList.toggle('active', open);
  }

  function toggleNotes(force) {
    const open = typeof force === 'boolean' ? force : !notesDrawer.classList.contains('open');
    notesDrawer.classList.toggle('open', open);
    btnNotes.classList.toggle('active', open);
  }

  function toggleScrollMode() {
    const isScroll = document.body.classList.toggle('scroll-mode');
    btnScroll.classList.toggle('active', isScroll);
    modeLabel.textContent = isScroll ? '幻灯片模式' : '讲义模式';
    if (!isScroll) window.scrollTo(0, 0);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  }

  // Event listeners
  prevBtn.addEventListener('click', prev);
  nextBtn.addEventListener('click', next);
  btnOverview.addEventListener('click', () => toggleOverview());
  btnNotes.addEventListener('click', () => toggleNotes());
  btnScroll.addEventListener('click', toggleScrollMode);
  document.getElementById('btn-fullscreen').addEventListener('click', toggleFullscreen);

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (e.key === 'Escape') {
      Lightbox.close();
      toggleOverview(false);
      toggleNotes(false);
      return;
    }
    // If on Slide 9 (Kern Type) and a letter is selected, let arrow keys nudge letter
    if (current === 8 && window._kernSelectedEl && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      nudgeKernLetter(e.key === 'ArrowLeft' ? -2 : 2);
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !overviewModal.classList.contains('open'))) {
      e.preventDefault(); next();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault(); prev();
    } else if (e.key === 'Home') { go(0); }
    else if (e.key === 'End') { go(total - 1); }
    else if (e.key.toLowerCase() === 'g') { toggleOverview(); }
    else if (e.key.toLowerCase() === 'n') { toggleNotes(); }
    else if (e.key.toLowerCase() === 'f') { toggleFullscreen(); }
  });

  // Touch swipe support
  let touchX = null;
  document.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (touchX === null || document.body.classList.contains('scroll-mode')) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 65) dx < 0 ? next() : prev();
    touchX = null;
  });

  // Init from hash
  const hashMatch = location.hash.match(/slide=(\d+)/);
  if (hashMatch) {
    const idx = parseInt(hashMatch[1], 10) - 1;
    if (idx >= 0 && idx < total) current = idx;
  }

  buildOverview();
  updateUI();

  let uiZoom = 1;
  function zoom(delta) {
    uiZoom = delta === 0 ? 1 : Math.max(0.85, Math.min(1.24, +(uiZoom + delta).toFixed(2)));
    document.documentElement.style.setProperty('--ui-zoom', uiZoom);
    const lbl = document.getElementById('zoom-label');
    if (lbl) lbl.textContent = Math.round(uiZoom * 100) + '%';
  }

  return { go, next, prev, toggleOverview, toggleNotes, zoom };
})();

/* ---------- Lightbox ---------- */
const Lightbox = (() => {
  const modal = document.getElementById('lightbox-modal');
  const img = document.getElementById('lightbox-img');
  const cap = document.getElementById('lightbox-caption');
  return {
    open(src, caption = '') {
      img.src = src;
      cap.textContent = caption;
      modal.classList.add('open');
    },
    close() {
      modal.classList.remove('open');
    }
  };
})();

/* ==========================================================================
   SLIDE 02: Design Thinking Interactive Stage Selector
   ========================================================================== */
const DT_DATA = [
  {
    badge: '当前聚焦：启发 Inspiration 阶段',
    heading: '在动笔画界面之前，先真正理解用户与真实情境',
    desc: '通过深度访谈、实地人本观察（Observe）和信息归纳（Synthesize），挖掘用户未被满足的痛点与行为动机。没有扎实的启发阶段，再精美的界面也只是空中楼阁。'
  },
  {
    badge: '当前聚焦：构思 Ideation 循环（本课核心）',
    heading: '为什么 UX 视觉基础决定了原型验证的效率？',
    desc: '在“构思与原型”阶段，设计师需要把抽象创意转化为可视、可触、可测试的界面语言。无论是低保真草图还是高保真 Mockup，字体、色彩、图标与排版网格都是将想法清晰传递给用户与研发团队的共同语法。'
  },
  {
    badge: '当前聚焦：实施 Implementation 阶段',
    heading: '用设计规范与清晰故事，推动方案稳定落地',
    desc: '结合商业可行性与技术实现路径，向工程团队交付高保真视觉规范（Design System）、可交互原型与动效说明，并在上线后持续用数据验证体验表现。'
  }
];

function selectDTStage(idx) {
  document.querySelectorAll('.dt-stage-card').forEach((c, i) => c.classList.toggle('active', i === idx));
  const d = DT_DATA[idx];
  document.getElementById('dt-badge').textContent = d.badge;
  document.getElementById('dt-heading').textContent = d.heading;
  document.getElementById('dt-desc').textContent = d.desc;
}

/* ==========================================================================
   SLIDE 04: Fidelity Live Slider (Lo-fi -> Mid-fi -> Hi-fi)
   ========================================================================== */
(function initFidelity() {
  const slider = document.getElementById('fidelity-slider');
  const phone = document.getElementById('fidelity-phone');
  const badge = document.getElementById('fidelity-badge');
  const explain = document.getElementById('fidelity-explain');
  const heroTitle = document.getElementById('f-hero-title');
  const heroSub = document.getElementById('f-hero-sub');
  const ctaBtn = document.getElementById('f-cta-btn');

  function update() {
    const v = parseInt(slider.value, 10);
    phone.classList.remove('mode-lofi', 'mode-midfi', 'mode-hifi');
    if (v < 34) {
      phone.classList.add('mode-lofi');
      badge.textContent = `Lo-fi 低保真草图（${v}%）`;
      badge.className = 'badge';
      heroSub.textContent = '[ IMAGE PLACEHOLDER ]';
      heroTitle.textContent = '主推饮品 Banner';
      ctaBtn.textContent = '[ 下单按钮 CTA ]';
      explain.innerHTML = '<strong>低保真度（Lo-fi）</strong>：使用手绘草图或极简线框，隐藏配色和图片细节，成本最低、修改极快，专门用来验证“用户从 A 到 B 的主流程”。';
    } else if (v < 72) {
      phone.classList.add('mode-midfi');
      badge.textContent = `Mid-fi 中保真线框（${v}%）`;
      badge.className = 'badge teal';
      heroSub.textContent = 'SEASONAL BANNER';
      heroTitle.textContent = '新品推荐主视觉区';
      ctaBtn.textContent = '立即点单';
      explain.innerHTML = '<strong>中保真度（Mid-fi）</strong>：引入规范的灰阶层级、真实文案与准确布局比例，重点打磨信息架构、间距节奏与组件对齐关系。';
    } else {
      phone.classList.add('mode-hifi');
      badge.textContent = `Hi-fi 高保真视觉稿（${v}%）`;
      badge.className = 'badge crimson';
      heroSub.textContent = 'AUTUMN SPECIAL';
      heroTitle.textContent = '荔枝冷萃拿铁';
      ctaBtn.textContent = '立即点单 · 预计 3 分钟';
      explain.innerHTML = '<strong>高保真度（Hi-fi）</strong>：完整呈现品牌色彩、真实字体、精美图片与组件状态，接近最终上线成品，用于视觉定稿、可用性细测与研发交付。';
    }
  }
  slider.addEventListener('input', update);
  update();
})();

/* ==========================================================================
   SLIDE 05: Mockup 4-Discipline Gallery
   ========================================================================== */
const MOCKUP_CASES = [
  {
    cat: '数字产品 · Mobile UI Mockup',
    title: '移动端高保真视觉模拟图',
    desc: '展示真实设备屏幕中的配色体系、字体层级、天气图标、登录表单与多屏透视效果。虽然它尚不可交互（Static），却能让团队和利益相关者直观评估最终视觉品质。',
    img: 'assets/mockup_app.jpg',
    cap: 'Mango App · 高保真移动端视觉模型'
  },
  {
    cat: '平面与品牌 · Brand Identity Mockup',
    title: '品牌全套物料与包装模拟图',
    desc: '将 Logo、品牌主色与字体系统延展应用到外卖盒、咖啡杯、菜单、名片与手提袋上，在批量打样生产前零成本预览真实落地效果。',
    img: 'assets/mockup_brand.jpg',
    cap: 'Sushi & More · 品牌识别系统与包装 Mockup'
  },
  {
    cat: '空间与环境 · Exhibition Stand Mockup',
    title: '商业展陈与空间导视模拟图',
    desc: '在真实光影与人体尺度比例下模拟展台背景板、易拉宝与资料架的视觉关系，确保远距离识别清晰、品牌气质统一。',
    img: 'assets/mockup_exhibition.jpg',
    cap: 'Trade Exhibition Stand · 空间展陈模型'
  },
  {
    cat: '建筑与工业 · Architectural Mockup',
    title: '建筑结构与比例蓝图模型',
    desc: '建筑设计早于数字交互数百年便在使用实体模型与图纸结合的方式，让业主在动工前直观感知空间体量、采光与结构细节。',
    img: 'assets/mockup_arch.jpg',
    cap: 'Architectural Jobs · 建筑结构模型与蓝图'
  }
];

function selectMockup(idx) {
  const m = MOCKUP_CASES[idx];
  document.querySelectorAll('#mockup-tabs .tab-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
  document.getElementById('mockup-cat').textContent = m.cat;
  document.getElementById('mockup-title').textContent = m.title;
  document.getElementById('mockup-desc').textContent = m.desc;
  document.getElementById('mockup-img').src = m.img;
  document.getElementById('mockup-cap').textContent = m.cap;
}

/* ==========================================================================
   SLIDE 06: Serif vs Sans-Serif Interactive Comparator
   ========================================================================== */
function toggleSerifHighlights() {
  const stage = document.getElementById('specimen-stage');
  const active = stage.classList.toggle('show-serifs');
  document.getElementById('btn-toggle-serifs').textContent = active ? '隐藏「衬线装饰脚」标注' : '高亮标注「衬线装饰脚」';
}

document.getElementById('specimen-input').addEventListener('input', (e) => {
  const val = e.target.value.trim() || 'Design 雅致';
  document.querySelectorAll('.spec-text').forEach(el => { el.textContent = val; });
});

/* ==========================================================================
   SLIDE 07: Typeface Family & Font Inspector
   ========================================================================== */
const FontLab = { family: 'sans', weight: 700, size: 38, italic: false, wide: false };
const WEIGHT_NAMES = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' };

function renderFontLab() {
  const el = document.getElementById('font-live-preview');
  const meta = document.getElementById('font-live-meta');
  const famMap = {
    sans: { css: 'var(--font-sans)', label: 'Sans-Serif (Roboto / 苹方)' },
    serif: { css: 'var(--font-serif)', label: 'Serif (Georgia / 宋体)' },
    mono: { css: 'var(--font-mono)', label: 'Monospace (等宽代码体)' }
  };
  el.style.fontFamily = famMap[FontLab.family].css;
  el.style.fontWeight = FontLab.weight;
  el.style.fontSize = FontLab.size + 'px';
  el.style.fontStyle = FontLab.italic ? 'italic' : 'normal';
  el.style.letterSpacing = FontLab.wide ? '0.14em' : '0em';
  meta.textContent = `Font: ${famMap[FontLab.family].label} · ${FontLab.weight} (${WEIGHT_NAMES[FontLab.weight]}) · ${FontLab.size}px · ${FontLab.italic ? 'Italic' : 'Normal'}`;
}

function setTypefaceFamily(fam, btn) {
  FontLab.family = fam;
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderFontLab();
}

function toggleFontItalic() {
  FontLab.italic = !FontLab.italic;
  renderFontLab();
}

function toggleFontTracking() {
  FontLab.wide = !FontLab.wide;
  renderFontLab();
}

document.getElementById('font-weight-slider').addEventListener('input', e => {
  FontLab.weight = parseInt(e.target.value, 10);
  document.getElementById('font-weight-val').textContent = FontLab.weight;
  renderFontLab();
});

document.getElementById('font-size-slider').addEventListener('input', e => {
  FontLab.size = parseInt(e.target.value, 10);
  document.getElementById('font-size-val').textContent = FontLab.size + 'px';
  renderFontLab();
});

/* ==========================================================================
   SLIDE 08: Typography Hierarchy Before/After Demo
   ========================================================================== */
function setTypoDemo(isGood) {
  document.getElementById('typo-good-btn').classList.toggle('active', isGood);
  document.getElementById('typo-bad-btn').classList.toggle('active', !isGood);
  const kicker = document.getElementById('td-kicker');
  const h1 = document.getElementById('td-h1');
  const meta = document.getElementById('td-meta');
  const body = document.getElementById('td-body');
  const cta = document.getElementById('td-cta');

  if (isGood) {
    kicker.style.cssText = 'font-size:13.5px;font-weight:700;letter-spacing:0.1em;color:var(--accent-crimson);text-transform:uppercase;margin-bottom:6px;';
    h1.style.cssText = 'font-family:var(--font-serif);font-size:27px;font-weight:800;line-height:1.25;color:var(--ink-primary);margin-bottom:10px;';
    meta.style.cssText = 'font-size:14.5px;color:var(--ink-muted);margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid var(--border-subtle);';
    body.style.cssText = 'font-size:16px;color:var(--ink-secondary);line-height:1.72;margin-bottom:14px;';
    cta.style.cssText = 'display:inline-block;font-size:15px;font-weight:700;color:var(--accent-teal);';
  } else {
    const flat = 'font-family:var(--font-sans);font-size:16.5px;font-weight:400;line-height:1.25;color:#222;margin-bottom:2px;border:none;padding:0;letter-spacing:0;text-transform:none;';
    kicker.style.cssText = flat;
    h1.style.cssText = flat;
    meta.style.cssText = flat;
    body.style.cssText = flat;
    cta.style.cssText = flat;
  }
}

/* ==========================================================================
   SLIDE 09: LAB 1 — Kern Type Interactive Kerning Mini-Game
   ========================================================================== */
const KERN_LEVELS = [
  { word: 'WAVE', targets: [118, 260, 396, 538], starts: [118, 200, 460, 538] },
  { word: 'TYPE', targets: [130, 262, 398, 528], starts: [130, 316, 354, 528] },
  { word: 'UXLAB', targets: [94, 220, 338, 448, 562], starts: [94, 176, 386, 502, 562] }
];
let kernLevelIdx = 0;
let kernPositions = [];
window._kernSelectedEl = null;

function loadKernWord(idx, btn) {
  kernLevelIdx = idx;
  if (btn) {
    btn.parentElement.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.remove('active');
      b.style.color = 'rgba(255,255,255,0.82)';
    });
    btn.classList.add('active');
    btn.style.color = '#0F2537';
  }
  const lvl = KERN_LEVELS[idx];
  kernPositions = [...lvl.starts];
  const board = document.getElementById('kern-board');
  board.classList.remove('revealed');
  document.getElementById('kern-score-display').textContent = '左右拖动金色字母，寻找视觉最均衡的位置';
  renderKernStage();
}

function resetKernWord() {
  loadKernWord(kernLevelIdx);
}

function renderKernStage() {
  const stage = document.getElementById('kern-stage');
  const lvl = KERN_LEVELS[kernLevelIdx];
  stage.innerHTML = '';
  window._kernSelectedEl = null;

  lvl.word.split('').forEach((ch, i) => {
    const isLocked = i === 0 || i === lvl.word.length - 1;
    // Target ghost
    if (!isLocked) {
      const ghost = document.createElement('span');
      ghost.className = 'kern-ghost';
      ghost.textContent = ch;
      ghost.style.left = lvl.targets[i] + 'px';
      stage.appendChild(ghost);
    }

    const span = document.createElement('span');
    span.className = 'kern-letter ' + (isLocked ? 'locked' : 'draggable');
    span.textContent = ch;
    span.style.left = kernPositions[i] + 'px';
    span.dataset.idx = i;

    if (!isLocked) {
      span.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        document.querySelectorAll('.kern-letter.draggable').forEach(el => el.classList.remove('selected'));
        span.classList.add('selected');
        window._kernSelectedEl = span;
        span.setPointerCapture(e.pointerId);
        const startX = e.clientX;
        const initLeft = kernPositions[i];

        function onMove(ev) {
          const minX = kernPositions[0] + 42;
          const maxX = kernPositions[lvl.word.length - 1] - 42;
          const nx = Math.max(minX, Math.min(maxX, initLeft + (ev.clientX - startX)));
          kernPositions[i] = nx;
          span.style.left = nx + 'px';
        }
        function onUp() {
          span.removeEventListener('pointermove', onMove);
          span.removeEventListener('pointerup', onUp);
        }
        span.addEventListener('pointermove', onMove);
        span.addEventListener('pointerup', onUp);
      });
    }
    stage.appendChild(span);
  });
}

function nudgeKernLetter(dx) {
  if (!window._kernSelectedEl) return;
  const i = parseInt(window._kernSelectedEl.dataset.idx, 10);
  const lvl = KERN_LEVELS[kernLevelIdx];
  const nx = Math.max(kernPositions[0] + 42, Math.min(kernPositions[lvl.word.length - 1] - 42, kernPositions[i] + dx));
  kernPositions[i] = nx;
  window._kernSelectedEl.style.left = nx + 'px';
}

function checkKernScore() {
  const lvl = KERN_LEVELS[kernLevelIdx];
  let errSum = 0;
  let count = 0;
  for (let i = 1; i < lvl.word.length - 1; i++) {
    errSum += Math.abs(kernPositions[i] - lvl.targets[i]);
    count++;
  }
  const avgErr = errSum / count;
  const score = Math.max(0, Math.round(100 - avgErr * 1.6));
  document.getElementById('kern-board').classList.add('revealed');
  const msg = score >= 90 ? `🎯 大师级眼力！得分：${score}%（青色半透明为标准参考）`
            : score >= 75 ? `👏 相当不错！得分：${score}%（可微调逼近青色参考）`
            : `💡 继续微调！得分：${score}%（对照青色理想字距再试一次）`;
  document.getElementById('kern-score-display').textContent = msg;
  if (score >= 90) Confetti.burst(55);
}
loadKernWord(0);

/* ==========================================================================
   SLIDE 10: Live HSL / RGB / CMYK / WCAG Color Studio
   ========================================================================== */
(function initHSLStudio() {
  const hIn = document.getElementById('hsl-h');
  const sIn = document.getElementById('hsl-s');
  const lIn = document.getElementById('hsl-l');
  const swatch = document.getElementById('hsl-swatch');
  const hexOut = document.getElementById('hsl-hex-out');
  const rgbOut = document.getElementById('hsl-rgb-out');
  const wcagBadge = document.getElementById('hsl-wcag-badge');

  function update() {
    const h = +hIn.value, s = +sIn.value, l = +lIn.value;
    document.getElementById('hsl-h-val').textContent = h + '°';
    document.getElementById('hsl-s-val').textContent = s + '%';
    document.getElementById('hsl-l-val').textContent = l + '%';
    const [r, g, b] = hslToRgb(h, s, l);
    const hex = rgbToHex(r, g, b);
    const [c, m, y, k] = rgbToCmyk(r, g, b);
    const ratioW = contrastRatio([r, g, b], [255, 255, 255]);
    const ratioB = contrastRatio([r, g, b], [15, 37, 55]);
    const useWhite = ratioW >= ratioB;
    const bestRatio = Math.max(ratioW, ratioB);

    swatch.style.backgroundColor = hex;
    swatch.style.color = useWhite ? '#FFFFFF' : '#0F2537';
    hexOut.textContent = hex;
    rgbOut.textContent = `RGB(${r}, ${g}, ${b}) · CMYK(${c}%, ${m}%, ${y}%, ${k}%)`;
    wcagBadge.textContent = `${useWhite ? '白字' : '深字'}对比度 ${bestRatio.toFixed(1)}:1 ${bestRatio >= 4.5 ? '(AA ✓)' : '(偏低)'}`;
    wcagBadge.style.color = useWhite ? '#FFFFFF' : '#0F2537';
    wcagBadge.style.background = useWhite ? 'rgba(255,255,255,0.2)' : 'rgba(15,37,55,0.12)';
  }
  [hIn, sIn, lIn].forEach(el => el.addEventListener('input', update));
  update();
})();

/* ==========================================================================
   SLIDE 11: Leatrice Eiseman Color Clock Interactive Explorer
   ========================================================================== */
const CLOCK_PERIODS = [
  {
    title: 'Sunrise（日出时段）· 偏冷与柔和新生',
    tag: '清晨 · 希望与轻盈',
    desc: '代表清晨的色彩，通常表现为柔和、通透、充满新生与希望的色调。在视觉上带有细腻冷调或柔和粉红、淡橙、浅水蓝，适合轻盈、健康、疗愈与清晨生活方式类产品。',
    h: '柔和粉 / 水蓝 / 淡黄', s: '中等柔和', v: '较高（通透明亮）',
    swatches: ['#F4B8C4', '#8ECAE6', '#A8DADC', '#FAD2B8', '#5E7CE2']
  },
  {
    title: 'Sunlight（阳光时段）· 明亮活力与积极能量',
    tag: '正午 · 愉悦与热情',
    desc: '对应白天的灿烂光线，是明亮、充满活力与高能量的色彩。常呈现鲜明的红、橙、明黄、翠绿与晴空蓝，能够直观传达愉悦、年轻、高效与积极向上的品牌性格。',
    h: '明红 / 亮橙 / 翠绿 / 晴蓝', s: '高饱和度', v: '高明度（鲜明）',
    swatches: ['#E63946', '#F77F00', '#FCBF49', '#2A9D8F', '#219EBC']
  },
  {
    title: 'Sunset（日落时段）· 偏暖调与深沉温馨',
    tag: '傍晚 · 温暖与深情',
    desc: '象征傍晚余晖的色彩，表现为温暖、浓郁而深沉的色调，如深酒红、焦糖橙、赭石黄与暖橄榄绿。非常适合精品咖啡、人文阅读、奢华酒店与情感叙事类产品。',
    h: '深红 / 暗橙 / 金黄 / 暖绿', s: '中高饱和', v: '偏低（浓郁厚重）',
    swatches: ['#9B2226', '#CA6702', '#BB3E03', '#AE7C2B', '#586F3B']
  },
  {
    title: 'Crossovers（交错时段）· 万能中性与过渡平衡',
    tag: '昼夜过渡 · 百搭高级',
    desc: '处于白天与黑夜之间的过渡色系，融合冷暖特征并呈现克制的中性色调（暖灰、燕麦米、深藏青、石墨黑）。它们是 UI 设计中 60% 大面积基底色的万能骨架。',
    h: '中性灰 / 藏青 / 暖卡其', s: '低饱和度', v: '跨度广（明暗平衡）',
    swatches: ['#EAE4D3', '#C9B99B', '#6B7D8C', '#2B3A4A', '#1E242B']
  }
];

function selectClock(idx) {
  document.querySelectorAll('[data-clock]').forEach((b, i) => b.classList.toggle('active', i === idx));
  const c = CLOCK_PERIODS[idx];
  document.getElementById('clock-title').textContent = c.title;
  document.getElementById('clock-tag').textContent = c.tag;
  document.getElementById('clock-desc').textContent = c.desc;
  document.getElementById('clock-h').textContent = c.h;
  document.getElementById('clock-s').textContent = c.s;
  document.getElementById('clock-v').textContent = c.v;
  const wrap = document.getElementById('clock-swatches');
  wrap.innerHTML = '';
  c.swatches.forEach(hex => {
    const d = document.createElement('div');
    d.className = 'palette-chip';
    d.style.background = hex;
    d.style.color = bestTextColor(hex);
    d.style.height = '76px';
    d.textContent = hex;
    d.onclick = () => { navigator.clipboard?.writeText(hex); showToast(`已复制色值 ${hex}`); };
    wrap.appendChild(d);
  });
}
selectClock(0);

/* ==========================================================================
   SLIDE 12: Live Colour Harmonies Wheel Generator
   ========================================================================== */
const HARMONY_INFO = {
  complementary: {
    title: 'Complementary 互补色（色轮 180° 对立）',
    desc: '色轮上正相对立的两种色彩，具有最强视觉冲突与醒目度。在 UX 界面中常用于“主色调 + 关键行动按钮（CTA）”的高对比强调，但应控制面积比例避免刺眼。',
    angles: h => [{ h, s: 74, l: 46 }, { h: (h + 180) % 360, s: 74, l: 46 }, { h, s: 25, l: 92 }, { h: (h + 180) % 360, s: 30, l: 22 }]
  },
  triadic: {
    title: 'Triadic 三色配色（色轮 120° 等边三角）',
    desc: '在色轮上等距离分布的三种颜色，既富有丰富活力又能维持视觉平衡。建议以其中一色为主角，另外两色降低饱和度作为辅助与点缀。',
    angles: h => [{ h, s: 72, l: 48 }, { h: (h + 120) % 360, s: 68, l: 45 }, { h: (h + 240) % 360, s: 68, l: 48 }]
  },
  analogous: {
    title: 'Analogous 邻近色（色轮相邻 ±30°）',
    desc: '自然界中最常见的柔和渐变关系（如秋叶的红→橙→黄、海水的蓝→青→绿），天生和谐耐看，极适合营造沉浸式背景与品牌渐变。',
    angles: h => [{ h: (h + 330) % 360, s: 70, l: 50 }, { h, s: 74, l: 46 }, { h: (h + 30) % 360, s: 70, l: 50 }]
  },
  monochromatic: {
    title: 'Monochromatic 单色配色（同色相明暗纯度阶梯）',
    desc: '围绕单一色相衍生出不同明度（Tints/Shades）和纯度（Tones），零出错风险、极具极简高级感，是现代 Design System 色阶表的基石。',
    angles: h => [{ h, s: 45, l: 88 }, { h, s: 62, l: 64 }, { h, s: 74, l: 44 }, { h, s: 76, l: 24 }]
  }
};
let harmonyMode = 'complementary';
let harmonyHue = 340;

function drawHarmonyWheel() {
  const svg = document.getElementById('harmony-wheel');
  const cx = 130, cy = 130, rOuter = 112, rInner = 64;
  let html = '';
  for (let i = 0; i < 24; i++) {
    const a1 = (i * 15 - 90) * Math.PI / 180;
    const a2 = ((i + 1) * 15 - 90) * Math.PI / 180;
    const x1 = cx + rOuter * Math.cos(a1), y1 = cy + rOuter * Math.sin(a1);
    const x2 = cx + rOuter * Math.cos(a2), y2 = cy + rOuter * Math.sin(a2);
    const x3 = cx + rInner * Math.cos(a2), y3 = cy + rInner * Math.sin(a2);
    const x4 = cx + rInner * Math.cos(a1), y4 = cy + rInner * Math.sin(a1);
    html += `<path d="M${x1},${y1} A${rOuter},${rOuter} 0 0,1 ${x2},${y2} L${x3},${y3} A${rInner},${rInner} 0 0,0 ${x4},${y4} Z" fill="hsl(${i * 15}, 78%, 52%)" />`;
  }
  // Draw geometry connectors
  const rMid = (rOuter + rInner) / 2;
  const pt = deg => [cx + rMid * Math.cos((deg - 90) * Math.PI / 180), cy + rMid * Math.sin((deg - 90) * Math.PI / 180)];
  let pts = [];
  if (harmonyMode === 'complementary') pts = [pt(harmonyHue), pt((harmonyHue + 180) % 360)];
  else if (harmonyMode === 'triadic') pts = [pt(harmonyHue), pt((harmonyHue + 120) % 360), pt((harmonyHue + 240) % 360)];
  else if (harmonyMode === 'analogous') pts = [pt((harmonyHue + 330) % 360), pt(harmonyHue), pt((harmonyHue + 30) % 360)];
  else pts = [pt(harmonyHue)];

  if (pts.length === 2) {
    html += `<line x1="${pts[0][0]}" y1="${pts[0][1]}" x2="${pts[1][0]}" y2="${pts[1][1]}" stroke="#0F2537" stroke-width="3" />`;
  } else if (pts.length === 3 && harmonyMode === 'triadic') {
    html += `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="rgba(15,37,55,0.08)" stroke="#0F2537" stroke-width="2.5" />`;
  } else if (pts.length === 3) {
    html += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#0F2537" stroke-width="2.5" />`;
  } else {
    const p = pts[0];
    html += `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="#0F2537" stroke-width="3" />`;
  }

  pts.forEach((p, idx) => {
    html += `<circle cx="${p[0]}" cy="${p[1]}" r="${idx === 0 || (harmonyMode === 'analogous' && idx === 1) ? 9 : 7}" fill="#FFF" stroke="#0F2537" stroke-width="3" />`;
  });
  html += `<circle cx="${cx}" cy="${cy}" r="18" fill="hsl(${harmonyHue}, 74%, 46%)" stroke="#FFF" stroke-width="3" />`;
  svg.innerHTML = html;

  // Update swatches & mini UI
  const info = HARMONY_INFO[harmonyMode];
  document.getElementById('harmony-title').textContent = info.title;
  document.getElementById('harmony-desc').textContent = info.desc;
  const cols = info.angles(harmonyHue).map(c => rgbToHex(...hslToRgb(c.h, c.s, c.l)));

  const wrap = document.getElementById('harmony-swatches');
  wrap.innerHTML = '';
  cols.forEach(hex => {
    const d = document.createElement('div');
    d.className = 'palette-chip';
    d.style.background = hex;
    d.style.color = bestTextColor(hex);
    d.textContent = hex;
    d.onclick = () => { navigator.clipboard?.writeText(hex); showToast(`已复制调和色 ${hex}`); };
    wrap.appendChild(d);
  });

  const mini = document.getElementById('harmony-mini-ui');
  const btn = document.getElementById('hm-ui-btn');
  mini.style.background = harmonyMode === 'monochromatic' ? cols[0] : '#F7F5F0';
  mini.style.color = '#0F2537';
  btn.style.background = harmonyMode === 'complementary' ? cols[1] : cols[cols.length - 1];
  btn.style.color = bestTextColor(harmonyMode === 'complementary' ? cols[1] : cols[cols.length - 1]);
}

function setHarmonyMode(mode, btn) {
  harmonyMode = mode;
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  drawHarmonyWheel();
}

document.getElementById('harmony-hue').addEventListener('input', e => {
  harmonyHue = +e.target.value;
  document.getElementById('harmony-hue-val').textContent = harmonyHue + '°';
  drawHarmonyWheel();
});
drawHarmonyWheel();

/* ==========================================================================
   SLIDE 13: 60-30-10 Live UI Simulator & Shenzhen University VI Case
   ========================================================================== */
const PRESETS_603010 = {
  szu1: ['#8E1442', '#B5B7BC', '#B59461'],
  szu2: ['#B5B7BC', '#1D1D1F', '#A3165B'],
  editorial: ['#F7F5F0', '#0F2537', '#B81D4E'],
  tech: ['#F1F5F9', '#1E3A8A', '#06B6D4']
};

function render603010(c60, c30, c10) {
  document.getElementById('pick-60').value = c60;
  document.getElementById('pick-30').value = c30;
  document.getElementById('pick-10').value = c10;

  const s60 = document.getElementById('seg-60');
  const s30 = document.getElementById('seg-30');
  const s10 = document.getElementById('seg-10');
  s60.style.background = c60; s60.style.color = bestTextColor(c60);
  s30.style.background = c30; s30.style.color = bestTextColor(c30);
  s10.style.background = c10; s10.style.color = bestTextColor(c10);

  const header = document.getElementById('sim-header');
  const body = document.getElementById('sim-body');
  const side = document.getElementById('sim-side-card');
  const pill = document.getElementById('sim-accent-pill');
  const cta = document.getElementById('sim-cta-btn');
  const sec = document.getElementById('sim-sec-btn');

  header.style.background = c30; header.style.color = bestTextColor(c30);
  body.style.background = c60; body.style.color = bestTextColor(c60);
  side.style.background = c30; side.style.color = bestTextColor(c30);
  pill.style.background = c10; pill.style.color = bestTextColor(c10);
  cta.style.background = c10; cta.style.color = bestTextColor(c10);
  sec.style.background = 'transparent';
  sec.style.border = `1.5px solid ${bestTextColor(c60)}`;
  sec.style.color = bestTextColor(c60);
}

function apply603010(key, btn) {
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  render603010(...PRESETS_603010[key]);
}

['pick-60', 'pick-30', 'pick-10'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    render603010(
      document.getElementById('pick-60').value,
      document.getElementById('pick-30').value,
      document.getElementById('pick-10').value
    );
  });
});
render603010(...PRESETS_603010.szu1);

/* ==========================================================================
   SLIDE 14: Color Psychology Matrix & WCAG Accessibility Tester
   ========================================================================== */
const PSY_COLORS = [
  { name: 'Red 红', bg: '#E31B23', fg: '#FFF', words: '热情 · 力量 · 爱', brands: 'Coca-Cola, Virgin, Qantas', ux: '常用于限时促销、食欲激发、核心警示与错误状态。' },
  { name: 'Orange 橙', bg: '#F27F1B', fg: '#FFF', words: '自信 · 活力 · 社交', brands: 'Nickelodeon, Orange, 淘宝', ux: '亲和友好，常用于年轻社交、行动号召与购物转化按钮。' },
  { name: 'Yellow 黄', bg: '#E9C41D', fg: '#0F2537', words: '创意 · 愉悦 · 温暖', brands: 'McDonald’s, 美团, Yellow Pages', ux: '明度最高极易吸引视线，注意搭配深色文字保障对比度。' },
  { name: 'Green 绿', bg: '#089E4A', fg: '#FFF', words: '自然 · 治愈 · 品质', brands: 'Starbucks, 微信, Woolworths', ux: '代表成功完成、健康环保、安全通行与金融增长。' },
  { name: 'Blue 蓝', bg: '#3B97DF', fg: '#FFF', words: '信任 · 专业 · 沉静', brands: 'Intel, Facebook, Skype, 支付宝', ux: '全球科技、医疗与金融产品最信赖的主色调。' },
  { name: 'Pink 粉', bg: '#C6007E', fg: '#FFF', words: '同理 · 真诚 · 甜美', brands: 'Bilibili(樱花粉), T-Mobile', ux: '传达温柔、个性潮流或女性生活方式调性。' },
  { name: 'Purple 紫', bg: '#662D91', fg: '#FFF', words: '高贵 · 奢华 · 灵感', brands: 'Yahoo, Cadbury, Hallmark', ux: '兼具神秘感与创意想象力，常用于 AI 工具与高端会员。' },
  { name: 'Brown 棕', bg: '#6B3309', fg: '#FFF', words: '可靠 · 质朴 · 手作', brands: 'UPS, 精品烘焙与咖啡品牌', ux: '天然大地色系，营造温润、有机与匠心手工质感。' },
  { name: 'Black 黑', bg: '#11151C', fg: '#FFF', words: '正式 · 奢华 · 秩序', brands: 'Apple, Nike, Chanel', ux: '极简高端与戏剧张力，也是暗黑模式（Dark Mode）的基石。' },
  { name: 'White 白', bg: '#FFFFFF', fg: '#0F2537', words: '纯净 · 极简 · 诚实', brands: 'Apple, MUJI, 极简画廊', ux: '创造呼吸感与负空间，衬托内容本身而不喧宾夺主。' }
];

(function initPsyAndA11y() {
  const grid = document.getElementById('psy-grid');
  PSY_COLORS.forEach((c, idx) => {
    const tile = document.createElement('div');
    tile.className = 'psy-tile' + (idx === 0 ? ' active' : '');
    tile.style.background = c.bg;
    tile.style.color = c.fg;
    tile.innerHTML = `<h5>${c.name}</h5><span>${c.words}</span>`;
    tile.onclick = () => {
      grid.querySelectorAll('.psy-tile').forEach(t => t.classList.remove('active'));
      tile.classList.add('active');
      document.getElementById('psy-title').textContent = `${c.name} — ${c.words}`;
      document.getElementById('psy-desc').textContent = `常见品牌：${c.brands}。UX 应用：${c.ux}`;
    };
    grid.appendChild(tile);
  });

  const bgIn = document.getElementById('a11y-bg');
  const fgIn = document.getElementById('a11y-fg');
  const card = document.getElementById('a11y-card');
  const badge = document.getElementById('a11y-ratio-badge');

  window.updateA11y = function () {
    const bg = bgIn.value, fg = fgIn.value;
    card.style.background = bg;
    card.style.color = fg;
    const ratio = contrastRatio(hexToRgb(bg), hexToRgb(fg));
    let status = '不达标 ✕ (极难辨认)', cls = 'badge crimson';
    if (ratio >= 7) { status = 'WCAG AAA 优秀 ✓'; cls = 'badge teal'; }
    else if (ratio >= 4.5) { status = 'WCAG AA 达标 ✓'; cls = 'badge teal'; }
    else if (ratio >= 3) { status = '仅大号字达标 ⚠'; cls = 'badge amber'; }
    badge.textContent = `对比度 ${ratio.toFixed(1)} : 1 · ${status}`;
    badge.className = cls;
  };
  bgIn.addEventListener('input', window.updateA11y);
  fgIn.addEventListener('input', window.updateA11y);
  window.updateA11y();
})();

function setContrastPreset(type, btn) {
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const bgIn = document.getElementById('a11y-bg');
  const fgIn = document.getElementById('a11y-fg');
  if (type === 'good') { bgIn.value = '#FFFFFF'; fgIn.value = '#0F2537'; }
  else if (type === 'bad') { bgIn.value = '#D7CC84'; fgIn.value = '#B9C7C9'; }
  else { bgIn.value = '#0F172A'; fgIn.value = '#F1F5F9'; }
  window.updateA11y();
}

let graySimOn = false;
function toggleGraySim() {
  graySimOn = !graySimOn;
  document.getElementById('a11y-card').style.filter = graySimOn ? 'grayscale(100%)' : 'none';
  document.getElementById('btn-gray-sim').textContent = graySimOn ? '关闭灰度模拟' : '开启灰度模拟';
}

/* ==========================================================================
   SLIDE 15: LAB 2 — Dress Illusion & Zero-Red Strawberries Eyedropper
   ========================================================================== */
const dressVotes = { blue: 0, white: 0 };
function voteDress(choice) {
  dressVotes[choice]++;
  document.getElementById('vote-blue').textContent = dressVotes.blue;
  document.getElementById('vote-white').textContent = dressVotes.white;
}

document.getElementById('dress-light').addEventListener('input', (e) => {
  const v = +e.target.value;
  document.getElementById('dress-light-val').textContent = v + '%';
  const contrast = v < 100 ? 115 : 95;
  document.getElementById('dress-img').style.filter = `brightness(${v}%) contrast(${contrast}%)`;
});

// Procedural cyan-filtered strawberry illusion (zero red dominance, pure gray/cyan pixels!)
(function initStrawberryCanvas() {
  const c = document.getElementById('strawberry-canvas');
  const ctx = c.getContext('2d');

  // Bright cyan-tinted backdrop (simulates heavy cyan ambient light)
  const bgGrad = ctx.createLinearGradient(0, 0, 560, 255);
  bgGrad.addColorStop(0, '#5BF0F0');
  bgGrad.addColorStop(1, '#2CD5DA');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 560, 255);

  // Tart crust / plate in bright cyan-white
  ctx.fillStyle = '#B8F9FA';
  ctx.beginPath();
  ctx.ellipse(280, 212, 230, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // Draw 5 strawberries strictly using PURE GRAYSCALE / TEAL-GRAY pixels (R <= G <= B!)
  const berries = [
    { x: 142, y: 146, r: 56, rot: -0.25 },
    { x: 245, y: 120, r: 64, rot: 0.1 },
    { x: 352, y: 132, r: 62, rot: -0.12 },
    { x: 438, y: 156, r: 52, rot: 0.25 },
    { x: 198, y: 180, r: 54, rot: 0.05 }
  ];

  berries.forEach(b => {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    // Berry body: PURE NEUTRAL GRAY / SLIGHTLY CYAN-GRAY (e.g. #6E7E80 -> R:110, G:126, B:128)
    const g = ctx.createRadialGradient(-b.r * 0.28, -b.r * 0.28, 4, 0, 0, b.r * 1.1);
    g.addColorStop(0, '#9EB0B2');
    g.addColorStop(0.55, '#6C7D7F');
    g.addColorStop(1, '#3D4C4E');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, b.r * 0.95);
    ctx.bezierCurveTo(b.r * 0.95, b.r * 0.45, b.r * 0.95, -b.r * 0.65, 0, -b.r * 0.72);
    ctx.bezierCurveTo(-b.r * 0.95, -b.r * 0.65, -b.r * 0.95, b.r * 0.45, 0, b.r * 0.95);
    ctx.fill();

    // Strawberry seeds (light cyan highlights)
    ctx.fillStyle = '#B7E8EA';
    for (let row = -2; row <= 2; row++) {
      for (let col = -2; col <= 2; col++) {
        const sx = col * (b.r * 0.24) + (row % 2 ? 5 : 0);
        const sy = row * (b.r * 0.24) + 4;
        if (sx * sx + sy * sy < b.r * b.r * 0.48) {
          ctx.beginPath();
          ctx.ellipse(sx, sy, 2.2, 3.6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Calyx leaves (vivid cyan-green)
    ctx.fillStyle = '#0D9A9E';
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.ellipse(k * 9, -b.r * 0.68, 12, 5, k * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Cyan lighting veil
  ctx.fillStyle = 'rgba(40, 235, 240, 0.14)';
  ctx.fillRect(0, 0, 560, 255);

  c.addEventListener('click', (e) => {
    const rect = c.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) * (c.width / rect.width));
    const y = Math.floor((e.clientY - rect.top) * (c.height / rect.height));
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    const hex = rgbToHex(r, g, b);
    document.getElementById('straw-swatch').style.background = hex;
    document.getElementById('straw-readout').textContent = `采样像素：${hex} · RGB(${r}, ${g}, ${b})`;
    document.getElementById('straw-note').textContent =
      r <= g ? `看！红色通道 R=${r} 甚至低于 G=${g} 和 B=${b}——这真的是纯灰/青色，全靠大脑脑补出红色！`
             : `此处位于高亮边缘，R=${r}, G=${g}, B=${b}，试试点在草莓正中央！`;
  });
})();

/* ==========================================================================
   SLIDE 16: Iconography 4-Tab Case Explorer & Icon Quiz
   ========================================================================== */
function selectIconCase(idx, btn) {
  if (btn) {
    btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }
  const stage = document.getElementById('icon-case-stage');
  if (idx === 0) {
    stage.innerHTML = `
      <div class="grid-2" style="gap:18px;">
        <div class="img-frame" style="flex:1; min-height:330px; height:100%;" onclick="Lightbox.open('assets/icons_beijing2008.jpg','2008 北京奥运会篆书体育图标')">
          <img src="assets/icons_beijing2008.jpg" alt="北京2008奥运图标" />
          <div class="img-caption"><span>北京 2008 · 篆书之美（文化基因+统一笔触）</span><span>放大 ⤢</span></div>
        </div>
        <div class="img-frame" style="flex:1; min-height:330px; height:100%;" onclick="Lightbox.open('assets/icons_tokyo2020.jpg','2020 东京奥运会动态极简图标')">
          <img src="assets/icons_tokyo2020.jpg" alt="东京2020奥运图标" />
          <div class="img-caption"><span>东京 2020 · 极简几何动态（高识别度+动效延展）</span><span>放大 ⤢</span></div>
        </div>
      </div>`;
  } else if (idx === 1) {
    stage.innerHTML = `
      <div class="grid-2" style="gap:18px;">
        <div class="card white" style="display:grid; grid-template-columns:repeat(3,1fr); gap:12px; align-items:center;">
          <div style="text-align:center;"><img src="assets/icon_elevator.png" style="height:140px;object-fit:contain;" /><div style="font-size:14.5px;margin-top:6px;color:var(--ink-secondary);">物理空间：电梯方向</div></div>
          <div style="text-align:center;"><img src="assets/icon_brightness.png" style="height:140px;object-fit:contain;" /><div style="font-size:14.5px;margin-top:6px;color:var(--ink-secondary);">系统反馈：亮度滑块</div></div>
          <div style="text-align:center;"><img src="assets/icon_home.png" style="height:140px;object-fit:contain;" /><div style="font-size:14.5px;margin-top:6px;color:var(--ink-secondary);">数字隐喻：Home 主页</div></div>
        </div>
        <div class="img-frame" style="flex:1; min-height:330px; height:100%; padding:16px;" onclick="Lightbox.open('assets/icons_google.png','Google Workspace 家族图标：共享 4 色与统一圆角几何')">
          <img src="assets/icons_google.png" alt="Google Workspace 图标家族" />
          <div class="img-caption"><span>Google 家族：统一四色与几何网格塑造强品牌家族感</span><span>放大 ⤢</span></div>
        </div>
      </div>`;
  } else if (idx === 2) {
    stage.innerHTML = `
      <div class="grid-2" style="gap:18px;">
        <div class="img-frame" style="flex:1; min-height:330px; height:100%;" onclick="Lightbox.open('assets/icons_education.png','Education Bold Icons：同一线条粗细与圆形容器')">
          <img src="assets/icons_education.png" alt="Education 图标集" />
          <div class="img-caption"><span>Education Bold Icons · 统一视觉重心</span><span>放大 ⤢</span></div>
        </div>
        <div class="img-frame" style="flex:1; min-height:330px; height:100%;" onclick="Lightbox.open('assets/icons_software.png','Software Bold Icons：跨功能模块风格高度一致')">
          <img src="assets/icons_software.png" alt="Software 图标集" />
          <div class="img-caption"><span>Software Bold Icons · 统一造型语言</span><span>放大 ⤢</span></div>
        </div>
      </div>`;
  } else {
    const items = [
      { svg: '<path d="M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z"/>', name: '首页 Home', hint: '极高共识：无需文字几乎人人秒懂' },
      { svg: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', name: '搜索 Search', hint: '极高共识：全球通用放大镜隐喻' },
      { svg: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>', name: '收藏 Bookmark', hint: '中等共识：容易与“稍后阅读/书签”混淆' },
      { svg: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>', name: '分享 Share', hint: '需注意平台差异（iOS 向上箭头 vs Android 三节点）' },
      { svg: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', name: '筛选 Filter', hint: '易被新手误认作“漏斗/红酒杯”，建议配文字标签！' },
      { svg: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', name: '代码 / 开发者', hint: '强领域依赖：面向大众用户时务必配文字说明' }
    ];
    stage.innerHTML = `
      <div class="card white" style="flex:1; min-height:330px; height:100%; display:flex; flex-direction:column; justify-content:space-between;">
        <div style="font-size:15.5px; color:var(--ink-secondary);">👆 <strong>课堂小测验</strong>：先遮住答案让学生猜猜下面 6 个无文字图标的含义，再点击每个卡片揭晓设计启示：</div>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:12px;">
          ${items.map((it, k) => `
            <div class="card hoverable" style="padding:12px; display:flex; align-items:center; gap:12px; cursor:pointer;" onclick="this.querySelector('.iq-ans').style.display='block'; this.querySelector('.iq-mask').style.display='none';">
              <svg viewBox="0 0 24 24" style="width:28px;height:28px;stroke:var(--ink-primary);fill:none;stroke-width:2;flex-shrink:0;">${it.svg}</svg>
              <div>
                <div class="iq-mask" style="font-size:15px;font-weight:700;color:var(--accent-teal);">点击揭晓含义 ?</div>
                <div class="iq-ans" style="display:none;"><strong style="font-size:15.5px;color:var(--accent-crimson);">${it.name}</strong><div style="font-size:16.5px;color:var(--ink-secondary);line-height:1.35;">${it.hint}</div></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>`;
  }
}
selectIconCase(0);

/* ==========================================================================
   SLIDE 17: Images in UX — 4 Mood Switcher
   ========================================================================== */
const IMAGE_MOODS = {
  photo: {
    src: 'assets/mood_photo.jpg',
    badge: '真实生活方式 · 信任感与质感',
    note: '真实光影摄影传递手作温度与高品质，极适合精品零售、餐饮、旅行与真实商品展示。'
  },
  editorial: {
    src: 'assets/mood_editorial.jpg',
    badge: '扁平艺术插画 · 亲和力与品牌故事',
    note: '原创插画能精准把控品牌色彩与情绪温度，在引导页、空状态和年轻化社区中极具辨识度。'
  },
  '3d': {
    src: 'assets/mood_3d.jpg',
    badge: '极简 3D 渲染 · 现代科技与未来感',
    note: '柔和粘土/陶瓷质感 3D 视觉兼具立体触感与克制高级感，广受现代科技与设计工具产品喜爱。'
  },
  none: {
    src: '',
    badge: '无配图纯文字 · 情感与吸引力骤降',
    note: '移除图片后，用户失去第一眼情绪锚点，只能靠阅读纯文字理解产品价值，跳出率显著上升。'
  }
};

function setImageMood(mode, btn) {
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const m = IMAGE_MOODS[mode];
  const wrap = document.getElementById('mood-visual-wrap');
  const img = document.getElementById('mood-img');
  if (mode === 'none') {
    img.style.display = 'none';
    wrap.style.flex = '0 0 88px'; wrap.style.minHeight = '88px';
    wrap.style.display = 'flex';
    wrap.style.alignItems = 'center';
    wrap.style.justifyContent = 'center';
    if (!document.getElementById('mood-empty-hint')) {
      const p = document.createElement('span');
      p.id = 'mood-empty-hint';
      p.style.cssText = 'font-size:15px;color:var(--ink-muted);font-family:var(--font-mono);';
      p.textContent = '[ 无图片区域 — 仅靠文字传达信息 ]';
      wrap.appendChild(p);
    }
    document.getElementById('mood-empty-hint').style.display = 'inline';
  } else {
    const emptyHint = document.getElementById('mood-empty-hint');
    if (emptyHint) emptyHint.style.display = 'none';
    wrap.style.height = ''; wrap.style.minHeight = '270px'; wrap.style.flex = '1';
    img.style.display = 'block';
    img.src = m.src;
  }
  document.getElementById('mood-badge').textContent = m.badge;
  document.getElementById('mood-note').textContent = m.note;
}

/* ==========================================================================
   SLIDE 18: Responsive Layout Grids Lab
   ========================================================================== */
const GRID_CONFIGS = {
  watch: { width: '160px', cols: 1, label: 'Watch 1-Column Grid · 极简聚焦单任务卡片' },
  phone: { width: '280px', cols: 4, label: 'Phone 4-Column Grid · 移动端主流 4 列栅格' },
  tablet: { width: '520px', cols: 8, label: 'Tablet 8-Column Grid · 平板双栏/多模块组合' },
  web: { width: '100%', cols: 12, label: 'Website 12-Column Grid · 桌面端灵活 2/3/4 等分栅格' }
};
let activeGridDev = 'web';

function renderGridLab() {
  const cfg = GRID_CONFIGS[activeGridDev];
  const gutter = +document.getElementById('grid-gutter-slider').value;
  document.getElementById('grid-gutter-val').textContent = gutter + 'px';

  const shell = document.getElementById('grid-shell');
  const overlay = document.getElementById('grid-overlay');
  const content = document.getElementById('grid-content');
  const showOverlay = document.getElementById('toggle-grid-overlay').checked;

  shell.style.width = cfg.width;
  overlay.style.opacity = showOverlay ? '1' : '0';
  overlay.style.gridTemplateColumns = `repeat(${cfg.cols}, 1fr)`;
  overlay.style.gap = gutter + 'px';
  overlay.innerHTML = Array.from({ length: cfg.cols }).map(() => '<div class="grid-overlay-col"></div>').join('');

  content.style.gridTemplateColumns = `repeat(${cfg.cols}, 1fr)`;
  content.style.gap = gutter + 'px';

  if (cfg.cols === 1) {
    content.innerHTML = `
      <div style="background:#0F2537;color:#FFF;padding:12px;border-radius:12px;font-size:14.5px;"><strong>10:09</strong><br/>心率 72 bpm</div>
      <div style="background:var(--bg-tint-crimson);color:var(--accent-crimson);padding:10px;border-radius:10px;font-size:14px;font-weight:700;">开始运动 →</div>
    `;
  } else if (cfg.cols === 4) {
    content.innerHTML = `
      <div style="grid-column:span 4;background:#0F2537;color:#FFF;padding:12px;border-radius:10px;font-size:14.5px;"><strong>Hero Banner (占 4 列)</strong></div>
      <div style="grid-column:span 2;background:var(--bg-tint-teal);padding:14px 10px;border-radius:10px;font-size:14px;font-weight:700;color:var(--accent-teal);">卡片 A (2列)</div>
      <div style="grid-column:span 2;background:var(--bg-tint-amber);padding:14px 10px;border-radius:10px;font-size:14px;font-weight:700;color:var(--accent-amber);">卡片 B (2列)</div>
      <div style="grid-column:span 4;background:var(--bg-subtle);padding:12px;border-radius:10px;font-size:14px;">底部列表内容区 (占 4 列)</div>
    `;
  } else if (cfg.cols === 8) {
    content.innerHTML = `
      <div style="grid-column:span 8;background:#0F2537;color:#FFF;padding:12px 16px;border-radius:10px;font-size:15px;"><strong>顶部导航 & 主视觉区 (占 8 列)</strong></div>
      <div style="grid-column:span 5;background:var(--bg-tint-teal);padding:18px 14px;border-radius:10px;font-size:14.5px;font-weight:700;color:var(--accent-teal);">主内容流 (占 5 列)</div>
      <div style="grid-column:span 3;background:var(--bg-tint-crimson);padding:18px 14px;border-radius:10px;font-size:14.5px;font-weight:700;color:var(--accent-crimson);">侧栏摘要 (占 3 列)</div>
    `;
  } else {
    content.innerHTML = `
      <div style="grid-column:span 12;background:#0F2537;color:#FFF;padding:12px 18px;border-radius:10px;font-size:15.5px;display:flex;justify-content:space-between;"><strong>Website Header (12 列通栏)</strong><span>对齐 12 栅格基线</span></div>
      <div style="grid-column:span 4;background:var(--bg-tint-crimson);padding:20px 14px;border-radius:10px;font-size:15px;font-weight:700;color:var(--accent-crimson);">模块 01 · 占 4 列 (1/3)</div>
      <div style="grid-column:span 4;background:var(--bg-tint-teal);padding:20px 14px;border-radius:10px;font-size:15px;font-weight:700;color:var(--accent-teal);">模块 02 · 占 4 列 (1/3)</div>
      <div style="grid-column:span 4;background:var(--bg-tint-amber);padding:20px 14px;border-radius:10px;font-size:15px;font-weight:700;color:var(--accent-amber);">模块 03 · 占 4 列 (1/3)</div>
      <div style="grid-column:span 8;background:var(--bg-subtle);padding:16px;border-radius:10px;font-size:14.5px;font-weight:600;">主详情区 · 占 8 列 (2/3)</div>
      <div style="grid-column:span 4;background:var(--bg-subtle);padding:16px;border-radius:10px;font-size:14.5px;font-weight:600;">推荐侧栏 · 占 4 列 (1/3)</div>
    `;
  }
  document.getElementById('grid-spec-readout').textContent = `${cfg.label} · Gutter ${gutter}px`;
}

function setGridDevice(dev, btn) {
  activeGridDev = dev;
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderGridLab();
}

document.getElementById('toggle-grid-overlay').addEventListener('change', renderGridLab);
document.getElementById('grid-gutter-slider').addEventListener('input', renderGridLab);
renderGridLab();

/* ==========================================================================
   SLIDE 19: Containment Visual Barriers Playground
   ========================================================================== */
const containState = new Set(['fill', 'shadow']);
function toggleContain(type, btn) {
  if (containState.has(type)) {
    containState.delete(type);
    btn.classList.remove('active');
  } else {
    containState.add(type);
    btn.classList.add('active');
  }
  const list = document.getElementById('contain-list');
  ['line', 'border', 'fill', 'shadow'].forEach(k => list.classList.toggle('use-' + k, containState.has(k)));
  document.getElementById('contain-status').textContent =
    containState.size ? '当前启用：' + Array.from(containState).map(s => s.toUpperCase()).join(' + ') : '当前启用：无容器（仅靠留白）';
}

/* ==========================================================================
   SLIDE 20: LAB 3 — Interactive SVG Cubic Bézier Playground
   ========================================================================== */
const BEZIER_LEVELS = [
  { p0: [70, 240], p3: [490, 240], target: [[175, 50], [385, 50]], init: [[140, 190], [420, 190]] },
  { p0: [70, 170], p3: [490, 170], target: [[210, 30], [350, 300]], init: [[180, 130], [380, 210]] },
  { p0: [120, 250], p3: [430, 90], target: [[120, 70], [430, 250]], init: [[220, 220], [320, 130]] }
];
let bezIdx = 0;
let bezC = [];
let bezCelebrated = false;

function sampleCubic(p0, c1, c2, p3, n = 20) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, mt = 1 - t;
    const x = mt*mt*mt*p0[0] + 3*mt*mt*t*c1[0] + 3*mt*t*t*c2[0] + t*t*t*p3[0];
    const y = mt*mt*mt*p0[1] + 3*mt*mt*t*c1[1] + 3*mt*t*t*c2[1] + t*t*t*p3[1];
    pts.push([x, y]);
  }
  return pts;
}

function renderBezier() {
  const svg = document.getElementById('bezier-svg');
  const lvl = BEZIER_LEVELS[bezIdx];
  const [p0, p3] = [lvl.p0, lvl.p3];
  const [tc1, tc2] = lvl.target;
  const [c1, c2] = bezC;

  const targetPath = `M ${p0[0]} ${p0[1]} C ${tc1[0]} ${tc1[1]}, ${tc2[0]} ${tc2[1]}, ${p3[0]} ${p3[1]}`;
  const userPath = `M ${p0[0]} ${p0[1]} C ${Math.round(c1[0])} ${Math.round(c1[1])}, ${Math.round(c2[0])} ${Math.round(c2[1])}, ${p3[0]} ${p3[1]}`;

  // Calculate curve accuracy
  const sT = sampleCubic(p0, tc1, tc2, p3);
  const sU = sampleCubic(p0, c1, c2, p3);
  let avgDist = 0;
  for (let i = 0; i < sT.length; i++) {
    avgDist += Math.hypot(sT[i][0] - sU[i][0], sT[i][1] - sU[i][1]);
  }
  avgDist /= sT.length;
  const acc = Math.max(0, Math.min(100, Math.round(100 - avgDist * 0.95)));
  document.getElementById('bezier-acc').textContent = acc >= 94 ? `🎯 完美贴合！${acc}%` : `当前贴合度：${acc}%`;
  document.getElementById('bezier-code').textContent = userPath;
  if (acc >= 94 && !bezCelebrated) {
    bezCelebrated = true;
    Confetti.burst(45);
  }

  svg.innerHTML = `
    <path d="${targetPath}" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round" />
    <line x1="${p0[0]}" y1="${p0[1]}" x2="${c1[0]}" y2="${c1[1]}" stroke="#FCD34D" stroke-width="1.8" stroke-dasharray="4 3" />
    <line x1="${p3[0]}" y1="${p3[1]}" x2="${c2[0]}" y2="${c2[1]}" stroke="#FCD34D" stroke-width="1.8" stroke-dasharray="4 3" />
    <path d="${userPath}" fill="none" stroke="#5EEAD4" stroke-width="4.5" stroke-linecap="round" />
    <circle cx="${p0[0]}" cy="${p0[1]}" r="7" fill="#FFF" stroke="#0F2537" stroke-width="2" />
    <circle cx="${p3[0]}" cy="${p3[1]}" r="7" fill="#FFF" stroke="#0F2537" stroke-width="2" />
    <circle class="bez-handle" data-h="0" cx="${c1[0]}" cy="${c1[1]}" r="11" fill="#F59E0B" stroke="#FFF" stroke-width="2.5" style="cursor:grab;" />
    <circle class="bez-handle" data-h="1" cx="${c2[0]}" cy="${c2[1]}" r="11" fill="#F59E0B" stroke="#FFF" stroke-width="2.5" style="cursor:grab;" />
    <text x="${c1[0] + 14}" y="${c1[1] + 4}" fill="#FCD34D" font-size="12" font-family="monospace">C1</text>
    <text x="${c2[0] + 14}" y="${c2[1] + 4}" fill="#FCD34D" font-size="12" font-family="monospace">C2</text>
  `;

  svg.querySelectorAll('.bez-handle').forEach(el => {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const idx = +el.dataset.h;
      svg.setPointerCapture(e.pointerId);
      const rect = svg.getBoundingClientRect();
      function onMove(ev) {
        const x = Math.max(18, Math.min(542, (ev.clientX - rect.left) * (560 / rect.width)));
        const y = Math.max(18, Math.min(302, (ev.clientY - rect.top) * (320 / rect.height)));
        bezC[idx] = [x, y];
        renderBezier();
      }
      function onUp() {
        svg.removeEventListener('pointermove', onMove);
        svg.removeEventListener('pointerup', onUp);
      }
      svg.addEventListener('pointermove', onMove);
      svg.addEventListener('pointerup', onUp);
    });
  });
}

function loadBezierLevel(idx, btn) {
  bezIdx = idx;
  bezCelebrated = false;
  if (btn) {
    btn.parentElement.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.remove('active');
      b.style.color = 'rgba(255,255,255,0.82)';
    });
    btn.classList.add('active');
    btn.style.color = '#0F2537';
  }
  bezC = BEZIER_LEVELS[idx].init.map(p => [...p]);
  renderBezier();
}
function resetBezierLevel() { loadBezierLevel(bezIdx); }
loadBezierLevel(0);

/* ==========================================================================
   SLIDE 21: Space & Proximity Slider
   ========================================================================== */
document.getElementById('dot-gap-slider').addEventListener('input', (e) => {
  const v = +e.target.value;
  document.getElementById('dot-gap-val').textContent = v + 'px';
  document.getElementById('dot-space-box').style.gap = v + 'px';
  const badge = document.getElementById('space-group-badge');
  badge.textContent = v <= 16 ? '感知为 1 个整体方阵' : v <= 36 ? '开始产生轻微分组' : '清晰感知为左右 2 组';
});

/* ==========================================================================
   SLIDE 22: Emphasis Ring Callouts on Spicerack
   ========================================================================== */
const EMP_SPOTS = [
  { style: 'left:4%;top:16%;width:24%;height:8%;', text: '当所有元素都在大喊大叫时，等于没有一个元素被听见。在 My Spicerack 中，高饱和暖黄仅出现在 OWNED 选中态，一秒建立当前位置认知。' },
  { style: 'left:58%;top:10%;width:35%;height:39%;', text: '详情页将姜黄（Turmeric）大图占据极高面积权重，让用户即便不读英文名称，也能凭借视觉直觉瞬间识别对象。' },
  { style: 'left:54%;top:50%;width:42%;height:24%;', text: '大片纯净白色留白隔离了标题与简介，没有任何边框或底纹干扰，让阅读焦点稳稳落在“Turmeric + 绿色勾选”上。' }
];

function highlightEmphasis(idx, btn) {
  btn.parentElement.querySelectorAll('.gestalt-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const ring = document.getElementById('emp-ring');
  ring.setAttribute('style', `position:absolute;${EMP_SPOTS[idx].style}border:3px solid var(--accent-crimson);border-radius:12px;box-shadow:0 0 0 6px rgba(184,29,78,0.18);pointer-events:none;transition:all 0.35s var(--ease-spring);`);
  document.getElementById('emphasis-note-text').textContent = EMP_SPOTS[idx].text;
}

/* ==========================================================================
   SLIDE 23: Hierarchy Stepper on Dog Walker UI
   ========================================================================== */
const HIER_LEVELS = {
  1: { box: 'left:42%;top:8%;width:16%;height:11%;', cap: 'Level 1：顶部橙色圆形当前步骤指示器（最强色彩焦点）' },
  2: { box: 'left:22%;top:19%;width:56%;height:11%;', cap: 'Level 2：大号核心任务标题 “Select the dog walker”' },
  3: { box: 'left:30%;top:31%;width:48%;height:6%;', cap: 'Level 3：加粗姓名 + 星级评分与距离（关键决策字段）' },
  4: { box: 'left:30%;top:37%;width:52%;height:11%;', cap: 'Level 4：低对比浅灰色次要个人简介（按需深入阅读）' }
};

function highlightHierarchy(lvl, btn) {
  btn.parentElement.querySelectorAll('.gestalt-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const h = HIER_LEVELS[lvl];
  document.getElementById('hier-box').setAttribute('style', `position:absolute;${h.box}border:3px solid var(--accent-crimson);border-radius:10px;background:rgba(184,29,78,0.12);pointer-events:none;transition:all 0.35s var(--ease-spring);`);
  document.getElementById('hier-cap').textContent = h.cap;
}

/* ==========================================================================
   SLIDE 24: Scale & Proportion Reveal
   ========================================================================== */
let scaleRevealed = false;
function toggleScaleReveal() {
  scaleRevealed = !scaleRevealed;
  document.getElementById('scale-callout').style.display = scaleRevealed ? 'block' : 'none';
  document.getElementById('btn-reveal-scale').textContent = scaleRevealed ? '隐藏诊断提示' : '揭晓比例诊断';
}

/* ==========================================================================
   SLIDE 25: LAB 4 — Pixactly Pixel Scale Estimation Game
   ========================================================================== */
const PIX_TARGETS = [[240, 140], [180, 180], [320, 90], [120, 200], [260, 110]];
let pixIdx = 0;

function setPixTarget(idx) {
  pixIdx = idx % PIX_TARGETS.length;
  const [tw, th] = PIX_TARGETS[pixIdx];
  document.getElementById('pix-target-label').textContent = `${tw} × ${th} px`;
  document.getElementById('pix-drawn').style.width = '0px';
  document.getElementById('pix-drawn').style.height = '0px';
  document.getElementById('pix-target-box').style.display = 'none';
}
function nextPixTarget() { setPixTarget(pixIdx + 1); }

(function initPixCanvas() {
  const wrap = document.getElementById('pix-canvas');
  const drawn = document.getElementById('pix-drawn');
  const targetBox = document.getElementById('pix-target-box');
  let dragging = false, sx = 0, sy = 0;

  wrap.addEventListener('pointerdown', (e) => {
    dragging = true;
    wrap.setPointerCapture(e.pointerId);
    const rect = wrap.getBoundingClientRect();
    sx = e.clientX - rect.left;
    sy = e.clientY - rect.top;
    targetBox.style.display = 'none';
    drawn.style.left = sx + 'px';
    drawn.style.top = sy + 'px';
    drawn.style.width = '0px';
    drawn.style.height = '0px';
  });

  wrap.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const rect = wrap.getBoundingClientRect();
    const cx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const cy = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    drawn.style.left = Math.min(sx, cx) + 'px';
    drawn.style.top = Math.min(sy, cy) + 'px';
    drawn.style.width = Math.abs(cx - sx) + 'px';
    drawn.style.height = Math.abs(cy - sy) + 'px';
  });

  wrap.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    const w = Math.round(parseFloat(drawn.style.width) || 0);
    const h = Math.round(parseFloat(drawn.style.height) || 0);
    if (w < 8 || h < 8) return;
    const [tw, th] = PIX_TARGETS[pixIdx];
    targetBox.style.left = drawn.style.left;
    targetBox.style.top = drawn.style.top;
    targetBox.style.width = tw + 'px';
    targetBox.style.height = th + 'px';
    targetBox.style.display = 'block';

    const wErr = Math.abs(w - tw) / tw;
    const hErr = Math.abs(h - th) / th;
    const acc = Math.max(0, Math.round((1 - (wErr + hErr) / 2) * 100));
    document.getElementById('pix-result-score').textContent = acc + ' %';
    document.getElementById('pix-result-score').style.color = acc >= 88 ? 'var(--accent-teal)' : acc >= 70 ? 'var(--accent-amber)' : 'var(--accent-crimson)';
    document.getElementById('pix-result-detail').innerHTML =
      `你绘制了 <strong>${w} × ${h} px</strong>（目标：${tw} × ${th} px，宽度误差 ${w - tw > 0 ? '+' : ''}${w - tw}px，高度误差 ${h - th > 0 ? '+' : ''}${h - th}px）。青色虚线为精准目标参照！`;
    if (acc >= 90) Confetti.burst(55);
  });
})();

/* ==========================================================================
   SLIDE 26: Unity & Variety Balance Slider
   ========================================================================== */
(function initUnityVariety() {
  const slider = document.getElementById('uv-slider');
  const grid = document.getElementById('uv-preview-grid');
  const badge = document.getElementById('uv-badge');

  function render() {
    const v = +slider.value;
    grid.innerHTML = '';
    if (v < 30) {
      badge.textContent = '过度统一 · 整齐却单调乏味';
      badge.className = 'badge';
      for (let i = 0; i < 6; i++) {
        grid.innerHTML += `<div style="background:#E2E8F0;border-radius:8px;padding:14px 10px;text-align:center;font-size:14.5px;color:#475569;font-weight:600;">卡片 #${i + 1}</div>`;
      }
    } else if (v <= 72) {
      badge.textContent = '黄金平衡 · 统一秩序 + 焦点变化';
      badge.className = 'badge teal';
      grid.innerHTML = `
        <div style="grid-column:span 2;background:var(--accent-crimson);color:#FFF;border-radius:10px;padding:14px;font-size:15px;font-weight:700;">★ 焦点推荐卡片（唯一强变化）</div>
        <div style="background:#FFF;border:1px solid var(--border-subtle);border-radius:10px;padding:14px;font-size:14.5px;font-weight:600;">标准模块 02</div>
        <div style="background:#FFF;border:1px solid var(--border-subtle);border-radius:10px;padding:14px;font-size:14.5px;font-weight:600;">标准模块 03</div>
        <div style="background:#FFF;border:1px solid var(--border-subtle);border-radius:10px;padding:14px;font-size:14.5px;font-weight:600;">标准模块 04</div>
        <div style="background:var(--bg-tint-teal);color:var(--accent-teal);border-radius:10px;padding:14px;font-size:14.5px;font-weight:700;">辅助模块 05</div>
      `;
    } else {
      badge.textContent = '过度变化 · 缺乏章法、视觉混乱';
      badge.className = 'badge crimson';
      const styles = [
        'background:#FF2E63;color:#FFF;border-radius:2px;font-family:serif;transform:rotate(-3deg);',
        'background:#FACC15;color:#000;border-radius:24px;border:3px dashed #7C3AED;font-family:monospace;',
        'background:#10B981;color:#FFF;border-radius:0;font-style:italic;transform:rotate(4deg);',
        'background:#2563EB;color:#FDE047;border-radius:16px 0 16px 0;',
        'background:#111;color:#F472B6;border:2px dotted #FFF;border-radius:99px;',
        'background:#FB923C;color:#1E1B4B;border-radius:6px;transform:skewX(-8deg);'
      ];
      styles.forEach((st, i) => {
        grid.innerHTML += `<div style="${st}padding:12px 8px;text-align:center;font-size:14.5px;font-weight:700;">混乱 ${i + 1}</div>`;
      });
    }
  }
  slider.addEventListener('input', render);
  render();
})();

/* ==========================================================================
   SLIDE 27: Gestalt Principles 6-Way Animated SVG Explorer
   ========================================================================== */
const GESTALT_DATA = [
  {
    badge: 'PRINCIPLE 01 / PROXIMITY',
    title: '接近性原则（Proximity）',
    desc: '彼此空间距离更接近的元素，会被大脑自动归类为相互关联的整体，即使它们的颜色或形状并不相同。',
    ux: '表单标题与输入框必须紧密贴近（6–8px），不同表单项之间拉开更大间距（20–24px），无需多余线条即可清晰分组。',
    svg: (on) => {
      let s = '';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          const offset = on && c >= 3 ? 54 : 0;
          const x = 62 + c * 46 + offset;
          const y = 55 + r * 52;
          s += `<circle cx="${x}" cy="${y}" r="14" fill="${on && c >= 3 ? '#0E7C7B' : '#0F2537'}" style="transition:all 0.45s cubic-bezier(0.22,1,0.36,1)" />`;
        }
      }
      return s;
    }
  },
  {
    badge: 'PRINCIPLE 02 / SIMILARITY',
    title: '相似性原则（Similarity）',
    desc: '在颜色、形状、大小或材质上相似的元素，即使空间位置分散，也会被大脑自动识别为同一类别或具备相同交互功能。',
    ux: '整个产品中所有可点击链接统一使用青蓝色、所有危险删除按钮统一使用警示红，帮助用户形成零思考成本的肌肉记忆。',
    svg: (on) => {
      let s = '';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          const x = 75 + c * 54, y = 55 + r * 54;
          const isAlt = on && (c % 2 === 1);
          s += isAlt
            ? `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="5" fill="#B81D4E" />`
            : `<circle cx="${x}" cy="${y}" r="14" fill="#0F2537" />`;
        }
      }
      return s;
    }
  },
  {
    badge: 'PRINCIPLE 03 / CLOSURE',
    title: '闭合性原则（Closure）',
    desc: '当图形轮廓存在缺口时，大脑会自动脑补缺失的线段，将其感知为一个完整、封闭的熟悉图形（如 WWF 熊猫 Logo）。',
    ux: '现代线性图标、加载进度环和极简卡片常省略多余外框线，利用闭合性既保持图形完整，又让界面显得轻盈透气。',
    svg: (on) => on
      ? `<circle cx="150" cy="70" r="24" fill="#0F2537"/><circle cx="270" cy="70" r="24" fill="#0F2537"/>
         <circle cx="150" cy="150" r="24" fill="#0F2537"/><circle cx="270" cy="150" r="24" fill="#0F2537"/>
         <rect x="150" y="70" width="120" height="80" fill="#FFFFFF"/>
         <text x="210" y="116" text-anchor="middle" font-size="17" fill="#B81D4E" font-weight="700">你看到白色矩形了吗？</text>`
      : `<circle cx="150" cy="70" r="24" fill="#0F2537"/><circle cx="270" cy="70" r="24" fill="#0F2537"/>
         <circle cx="150" cy="150" r="24" fill="#0F2537"/><circle cx="270" cy="150" r="24" fill="#0F2537"/>
         <text x="210" y="116" text-anchor="middle" font-size="17" fill="#6C7F91">只是 4 个独立的圆点</text>`
  },
  {
    badge: 'PRINCIPLE 04 / CONTINUITY',
    title: '连续性原则（Continuity）',
    desc: '人眼天生偏好沿着平滑流畅的直线或曲线继续移动，而不是突然发生生硬折返。',
    ux: '横向滑动轮播卡片刻意在屏幕右侧露出下一张卡片的一角，顺着连续性引导用户自然左滑探索更多内容；步骤条也是典型应用。',
    svg: (on) => {
      let s = '';
      for (let i = 0; i < 9; i++) {
        const x = 50 + i * 40;
        const y = on ? 110 + Math.sin(i * 0.72) * 52 : 110 + ((i % 3) - 1) * 52;
        s += `<circle cx="${x}" cy="${y}" r="11" fill="${i >= 4 ? '#B81D4E' : '#0E7C7B'}" />`;
      }
      if (on) s = `<path d="M50,110 Q130,210 210,110 T370,110" fill="none" stroke="rgba(15,37,55,0.16)" stroke-width="3" stroke-dasharray="5 5"/>` + s;
      return s;
    }
  },
  {
    badge: 'PRINCIPLE 05 / FIGURE-GROUND',
    title: '主体与背景原则（Figure-Ground）',
    desc: '人眼会自动将视野分割为处于前景的“主体焦点”与退居后方的“背景底衬”，不会同时平等处理两者。',
    ux: '弹窗 Modal 打开时将底层页面压暗并施加毛玻璃模糊（Backdrop Blur），瞬间确立前景操作卡片的绝对视觉主导权。',
    svg: (on) => on
      ? `<rect x="40" y="25" width="340" height="170" rx="14" fill="rgba(15,37,55,0.72)"/>
         <rect x="115" y="55" width="190" height="110" rx="12" fill="#FFFFFF" filter="drop-shadow(0 12px 24px rgba(0,0,0,0.3))"/>
         <text x="210" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#0F2537">前景弹窗主体</text>
         <rect x="155" y="122" width="110" height="26" rx="13" fill="#B81D4E"/>
         <text x="210" y="139" text-anchor="middle" font-size="13.5" font-weight="700" fill="#FFF">确认操作</text>`
      : `<rect x="40" y="25" width="340" height="170" rx="14" fill="#EFECE4" stroke="#CBD5E1"/>
         <rect x="115" y="55" width="190" height="110" rx="12" fill="#E5E1D8" stroke="#CBD5E1"/>
         <text x="210" y="114" text-anchor="middle" font-size="16" fill="#6C7F91">缺少明暗层次，主体与背景融在一起</text>`
  },
  {
    badge: 'PRINCIPLE 06 / COMMON REGION',
    title: '共同区域原则（Common Region）',
    desc: '被同一个闭合边界（卡片、色块或边框）包围的元素，会被大脑强烈感知为一个独立的功能模块，其分组力量甚至强于接近性。',
    ux: '现代卡片流布局（Card UI）正是共同区域原则的集大成者——将配图、标题、价格与收藏按钮装入同一张白底圆角卡片，清晰无歧义。',
    svg: (on) => `
      ${on ? '<rect x="38" y="42" width="154" height="136" rx="14" fill="#EBF5F5" stroke="#0E7C7B" stroke-width="2"/><rect x="228" y="42" width="154" height="136" rx="14" fill="#FBF0F3" stroke="#B81D4E" stroke-width="2"/>' : ''}
      <circle cx="88" cy="110" r="18" fill="#0F2537"/><circle cx="142" cy="110" r="18" fill="#0F2537"/>
      <circle cx="278" cy="110" r="18" fill="#0F2537"/><circle cx="332" cy="110" r="18" fill="#0F2537"/>
    `
  }
];
let gestaltIdx = 0;
let gestaltOn = true;

function renderGestalt() {
  const g = GESTALT_DATA[gestaltIdx];
  document.getElementById('gestalt-badge').textContent = g.badge;
  document.getElementById('gestalt-title').textContent = g.title;
  document.getElementById('gestalt-desc').textContent = g.desc;
  document.getElementById('gestalt-ux').textContent = g.ux;
  document.getElementById('gestalt-svg').innerHTML = g.svg(gestaltOn);
  document.getElementById('btn-gestalt-toggle').textContent = gestaltOn ? '当前：已应用原则（点击看未应用前）' : '当前：未应用原则（点击看应用后）';
}

function selectGestalt(idx, btn) {
  gestaltIdx = idx;
  gestaltOn = true;
  btn.parentElement.querySelectorAll('.gestalt-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderGestalt();
}

function toggleGestaltEffect() {
  gestaltOn = !gestaltOn;
  renderGestalt();
}
renderGestalt();

/* ==========================================================================
   SLIDE 28: Interactive 5-Question UX Self-Check Quiz
   ========================================================================== */
const QUIZ_QUESTIONS = [
  {
    q: '在产品早期需要快速验证“用户从 A 到 B 的主流程”时，最推荐优先使用哪种保真度？',
    opts: ['A. 低保真手绘草图 / 线框图（Lo-fi），低成本高频迭代', 'B. 直接绘制高保真动效视觉稿（Hi-fi）', 'C. 直接编写前端生产代码上线', 'D. 先定制全套 3D 渲染配图'],
    ans: 0,
    exp: '解析：Lo-fi 低保真草图能让我们专注核心用户旅程（A → B），避免在方向未定时过早耗费精力于像素和配色细节。'
  },
  {
    q: '关于 Typeface（字体）与 Font（字型）的专业区分，以下哪项表述最准确？',
    opts: ['A. Typeface 是中文字体，Font 是英文字体', 'B. Typeface 是一整套设计字族（如 Helvetica），Font 是其中具体的粗细与字号版本（如 Bold 18pt）', 'C. Font 指衬线体，Typeface 指无衬线体', 'D. 两者含义完全相反'],
    ans: 1,
    exp: '解析：正如“Helvetica 四口之家”的比喻，Typeface 是整个家族的风格，而 Bold / Regular / Light / Oblique 是各自独立的 Font。'
  },
  {
    q: '按照经典 60-30-10 配色法则，最醒目的 10% 强调色（Accent Color）通常应该留给界面中的什么元素？',
    opts: ['A. 整个网页的大背景底色', 'B. 所有正文段落文字', 'C. 最关键的行动按钮（CTA）、核心提醒或选中态焦点', 'D. 页面的分割线和阴影'],
    ans: 2,
    exp: '解析：60% 留给克制的中性主色，30% 用于次级模块，最珍贵的 10% 强调色专门用来引导用户点击核心 CTA 与焦点提示。'
  },
  {
    q: '关于“层级（Hierarchy）”与“强调（Emphasis）”的区别，下列说法正确的是？',
    opts: ['A. 层级是指按重要程度组织一组元素的阅读秩序；强调是指让某一个元素脱颖而出', 'B. 两者完全是同一个概念，只是翻译不同', 'C. 强调只能通过放大字号实现，不能用颜色', 'D. 有了层级就不需要任何强调'],
    ans: 0,
    exp: '解析：原课件重点辨析——Hierarchy 是全局多元素的秩序编排，Emphasis 是单个焦点的视觉权重突出，两者相辅相成。'
  },
  {
    q: '在表单设计中，把标签紧紧贴在对应输入框上方（间距 6px），而不同字段之间拉开 24px 间距，无需分割线就能看懂归属——这主要运用了哪项格式塔原则？',
    opts: ['A. 闭合性原则（Closure）', 'B. 接近性原则（Proximity）', 'C. 连续性原则（Continuity）', 'D. 色彩恒常性（Color Constancy）'],
    ans: 1,
    exp: '解析：接近性原则（Proximity）指出空间上距离更近的元素会被大脑自动归类为一组，是留白与排版最常用的心理学武器！'
  }
];

const Quiz = (() => {
  let idx = 0, score = 0, answered = false;

  function render() {
    const item = QUIZ_QUESTIONS[idx];
    answered = false;
    document.getElementById('quiz-progress').textContent = `第 ${idx + 1} / ${QUIZ_QUESTIONS.length} 题`;
    document.getElementById('quiz-score-tag').textContent = `当前得分：${score} / ${QUIZ_QUESTIONS.length}`;
    document.getElementById('quiz-question').textContent = item.q;
    document.getElementById('quiz-feedback').style.display = 'none';
    document.getElementById('quiz-next-btn').style.display = 'none';

    const optsWrap = document.getElementById('quiz-options');
    optsWrap.innerHTML = '';
    item.opts.forEach((text, i) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt';
      btn.textContent = text;
      btn.onclick = () => choose(i, btn);
      optsWrap.appendChild(btn);
    });
  }

  function choose(i, btn) {
    if (answered) return;
    answered = true;
    const item = QUIZ_QUESTIONS[idx];
    const all = document.querySelectorAll('.quiz-opt');
    all.forEach(b => b.disabled = true);
    const fb = document.getElementById('quiz-feedback');
    fb.style.display = 'block';

    if (i === item.ans) {
      score++;
      btn.classList.add('correct');
      fb.style.background = '#ECFDF5';
      fb.style.color = '#065F46';
      fb.textContent = '✓ 回答正确！' + item.exp;
    } else {
      btn.classList.add('wrong');
      all[item.ans].classList.add('correct');
      fb.style.background = '#FEF2F2';
      fb.style.color = '#991B1B';
      fb.textContent = '✕ 再想一想！' + item.exp;
    }
    document.getElementById('quiz-score-tag').textContent = `当前得分：${score} / ${QUIZ_QUESTIONS.length}`;
    const nextBtn = document.getElementById('quiz-next-btn');
    nextBtn.style.display = 'inline-flex';
    nextBtn.textContent = idx === QUIZ_QUESTIONS.length - 1 ? '查看最终成绩 🎉' : '下一题 →';
  }

  function next() {
    if (idx < QUIZ_QUESTIONS.length - 1) {
      idx++;
      render();
    } else {
      const fb = document.getElementById('quiz-feedback');
      fb.style.display = 'block';
      fb.style.background = 'var(--bg-tint-teal)';
      fb.style.color = 'var(--ink-primary)';
      fb.innerHTML = `🎉 <strong>测验完成！你的最终成绩：${score} / ${QUIZ_QUESTIONS.length}</strong> —— ${score === 5 ? '满分通关！你已经具备敏锐的 UX 视觉设计之眼！' : '非常棒，可以点击右上角「目录总览」回看对应交互实验室巩固细节！'}`;
      document.getElementById('quiz-next-btn').style.display = 'none';
      Confetti.burst(85);
    }
  }

  function reset() {
    idx = 0; score = 0;
    render();
  }

  render();
  return { next, reset };
})();
