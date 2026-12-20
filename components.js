// ==========================================================================
// 華翔興業 Hwa Shine — 全站共用雙語元件 (zh-Hant / EN Header, Subnav, Footer)
// 單一檔案維護，中英文全站自動同步更新
// ==========================================================================

(function () {
  // 全站載入 Google Analytics 4 (GA4) 與 Google Consent Mode v2，並避免與已嵌入頁面重複初始化
  const CONSENT_KEY = 'hs_cookie_consent';

  function getSavedConsent() {
    try {
      const val = localStorage.getItem(CONSENT_KEY);
      return val === 'granted' || val === 'denied' ? val : null;
    } catch (_) {
      return null;
    }
  }

  function ensureGtagFn() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  }

  function applyConsentState(stateVal, isUpdate) {
    ensureGtagFn();
    window.gtag('consent', isUpdate ? 'update' : 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: stateVal === 'granted' ? 'granted' : 'denied',
      ...(isUpdate ? {} : { wait_for_update: 500 })
    });
  }

  (function initGA4() {
    if (document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) return;
    ensureGtagFn();
    applyConsentState(getSavedConsent() || 'denied', false);
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-CQFQG56RSK';
    document.head.appendChild(s);
    window.gtag('js', new Date());
    window.gtag('config', 'G-CQFQG56RSK');
  })();

  function isEnglishPage() {
    const p = window.location.pathname.toLowerCase();
    return p === '/en' || p.startsWith('/en/') || (document.documentElement.lang || '').toLowerCase().startsWith('en');
  }

  function initMobileCtaPadding() {
    if (!document.body) return;
    const bars = Array.from(document.querySelectorAll('.fixed.bottom-0')).filter(
      (el) => el.id !== 'hs-cookie-banner' && !el.classList.contains('top-0') && !el.className.includes('top-[')
    );
    if (!bars.length) return;
    const hasLg = bars.some((el) => el.classList.contains('lg:hidden') && !el.classList.contains('md:hidden'));
    document.body.classList.add(hasLg ? 'hs-has-lg-cta' : 'hs-has-mobile-cta');
  }

  function revealScrollElement(el) {
    if (el.classList.contains('fade-in-section')) {
      el.classList.add('is-visible');
    } else if (el.classList.contains('fade-up') || el.tagName === 'SECTION') {
      el.classList.add('visible');
    }
    if (el.style && el.style.opacity === '0') {
      el.style.opacity = '1';
      if (el.style.transform && el.style.transform.includes('translate')) {
        el.style.transform = 'translateY(0)';
      }
    }
  }

  function initScrollRevealFallback() {
    const selectors = '.fade-in-section, .fade-up, .step-card, main section, body > section';
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const checkElements = (forceAll) => {
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      document.querySelectorAll(selectors).forEach((el) => {
        const comp = window.getComputedStyle(el);
        const hiddenByInline = el.style && el.style.opacity === '0';
        const hiddenByCss = comp.opacity === '0';
        if (!hiddenByInline && !hiddenByCss) return;
        const rect = el.getBoundingClientRect();
        const inOrAboveView = rect.width > 0 && rect.height > 0 && rect.top <= vh * 1.05;
        if (forceAll || reduceMotion || inOrAboveView) {
          revealScrollElement(el);
        }
      });
    };

    if (reduceMotion) {
      checkElements(true);
      setTimeout(() => checkElements(true), 100);
      return;
    }

    setTimeout(() => checkElements(false), 150);
    window.addEventListener('scroll', () => checkElements(false), { passive: true });
    if ('IntersectionObserver' in window) {
      const safetyIo = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealScrollElement(entry.target);
            safetyIo.unobserve(entry.target);
          }
        });
      }, { threshold: 0.01, rootMargin: '80px 0px' });
      setTimeout(() => {
        document.querySelectorAll(selectors).forEach((el) => {
          if (el.style.opacity === '0' || window.getComputedStyle(el).opacity === '0') {
            safetyIo.observe(el);
          }
        });
      }, 200);
    }
  }

  // 確保 body 套用主題類名，並為全站未包覆捲動容器的表格自動加上橫向捲動保護
  function initSiteEnhancements() {
    if (document.body) {
      document.body.classList.add('hs-dark');
    }
    initMobileCtaPadding();
    initScrollRevealFallback();
    document.querySelectorAll('table').forEach((table) => {
      const parent = table.parentElement;
      if (!parent) return;
      const cls = parent.className || '';
      const overflowX = window.getComputedStyle(parent).overflowX;
      if (
        overflowX === 'auto' ||
        overflowX === 'scroll' ||
        /\b(overflow-x-auto|table-responsive|data-table-container|table-wrapper|table-container|hs-table-scroll)\b/.test(cls)
      ) {
        return;
      }
      const wrapper = document.createElement('div');
      wrapper.className = 'hs-table-scroll';
      parent.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSiteEnhancements);
  } else {
    initSiteEnhancements();
  }

  const BILINGUAL_SLUGS = new Set([
    'pb15-0','pb15-1','pb15-3','pb15-4','pb15-6','pb60',
    'po13','po34','po36','po43','po64','po72',
    'pr122','pr144','pr146','pr149','pr166','pr168','pr170','pigmentred176','pr177','pr185','pr208','pr242','pr254',
    'pv19','pv23',
    'py14','py74','py83','py110','py128','py138','py139','py150','py151','py154','py155','py175','py180','py181','py191','py192',
    'pbr25',
    'solvent-dyes-showcase',
    'solvent-yellow-33','solvent-yellow-98','solvent-yellow-114','solvent-yellow-133',
    'so60','solvent-orange-63','sr135',
    'solvent-red-52','solvent-red-111','solvent-red-149','solvent-red-168','solvent-red-179','solvent-red-195','solvent-red-207',
    'solvent-violet-13',
    'solvent-blue-35','solvent-blue-67','solvent-blue-78','solvent-blue-97','solvent-blue-104',
    'sg5','solvent-green-3','solvent-green-28','solvent-black-27',
    'titanium-dioxide-showcase',
    'test-standards-guide',
    'privacy'
  ]);

  function getAlternateLangUrl(isEn) {
    const rawPath = window.location.pathname;
    const path = rawPath.toLowerCase();
    const search = window.location.search || '';
    if (isEn) {
      if (path === '/en' || path === '/en/' || path === '/en/index' || path === '/en/index.html') return '/';
      if (path === '/en/fluorescent' || path === '/en/fluorescent.html') return '/fluorescent/';
      if (path.startsWith('/en/fluorescent/')) return rawPath.replace(/^\/en/i, '');
      if (path === '/en/pa-mxd6/indexmxd6' || path === '/en/pa-mxd6/indexmxd6.html') return '/PA-MXD6/indexMXD6';
      const stripped = rawPath.replace(/^\/en/i, '');
      return (stripped || '/') + search;
    } else {
      if (path === '/' || path === '/index' || path === '/index.html') return '/en/';
      if (path === '/products' || path === '/products.html') return '/en/products' + search;
      if (path === '/about' || path === '/about.html') return '/en/about';
      if (path === '/contact' || path === '/contact.html') return '/en/contact' + search;
      if (path === '/fluorescent/' || path.startsWith('/fluorescent/')) return '/en' + rawPath;
      if (path === '/fluorescent' || path === '/fluorescent.html') return '/en/fluorescent/';
      if (path === '/pa-mxd6/indexmxd6' || path === '/pa-mxd6/indexmxd6.html') return '/en/PA-MXD6/indexMXD6';
      const slug = path.replace(/^\//, '').replace(/\.html$/, '');
      if (BILINGUAL_SLUGS.has(slug)) return '/en' + rawPath;
      return '/en/';
    }
  }

  function isCurrentPath(href) {
    const path = window.location.pathname.toLowerCase();
    const search = window.location.search.toLowerCase();
    const full = path + search;
    const target = href.toLowerCase();

    if (target.includes('?')) {
      return full === target || full === target.replace('?', '.html?');
    }
    if (target === '/' || target === '/index.html') {
      return path === '/' || path === '/index' || path === '/index.html';
    }
    if (target === '/en/') {
      return path === '/en' || path === '/en/' || path === '/en/index' || path === '/en/index.html';
    }
    if (target === '/products' || target === '/en/products') {
      return (path === target || path === target + '.html') && !search.includes('category=organic') && !search.includes('category=other');
    }
    return path === target || path === target + '.html' || (target.endsWith('/') ? path.startsWith(target) : path.startsWith(target + '/'));
  }

  const NAV_ITEMS_ZH = [
    { label: '首頁', href: '/' },
    { label: '有機顏料', href: '/products?category=organic' },
    { label: '溶劑染料', href: '/solvent-dyes-showcase' },
    { label: '螢光增白劑', href: '/fluorescent/' },
    { label: '其他產品', href: '/products?category=other' },
    { label: '產品總表', href: '/products' },
    { label: '關於我們', href: '/about' },
  ];

  const NAV_ITEMS_EN = [
    { label: 'Home', href: '/en/' },
    { label: 'Organic Pigments', href: '/en/products?category=organic' },
    { label: 'Solvent Dyes', href: '/en/solvent-dyes-showcase' },
    { label: 'Brighteners', href: '/en/fluorescent/' },
    { label: 'Specialties', href: '/en/products?category=other' },
    { label: 'Catalog', href: '/en/products' },
    { label: 'About', href: '/en/about' },
  ];

  const SUBNAV_GROUPS = [
    {
      prefix: '/pa-mxd6/',
      label: 'MXD6 專區',
      items: [
        { label: 'MXD6 首頁', href: '/PA-MXD6/indexMXD6' },
        { label: '關於 MXD6', href: '/PA-MXD6/about' },
        { label: '產品中心', href: '/PA-MXD6/products' },
        { label: '應用 / 數據', href: '/PA-MXD6/solutions' },
      ],
    },
    {
      prefix: '/fluorescent/',
      label: '螢光增白劑專區',
      items: [
        { label: '產品總覽', href: '/fluorescent/' },
        { label: 'KCB', href: '/fluorescent/kcb' },
        { label: 'OB', href: '/fluorescent/ob' },
        { label: 'OB-1', href: '/fluorescent/ob-1' },
        { label: 'KSN', href: '/fluorescent/ksn' },
        { label: 'FP-127', href: '/fluorescent/127' },
      ],
    },
    {
      prefix: '/en/fluorescent/',
      label: 'Optical Brighteners',
      items: [
        { label: 'Overview', href: '/en/fluorescent/' },
        { label: 'KCB', href: '/en/fluorescent/kcb' },
        { label: 'OB', href: '/en/fluorescent/ob' },
        { label: 'OB-1', href: '/en/fluorescent/ob-1' },
        { label: 'KSN', href: '/en/fluorescent/ksn' },
        { label: 'FP-127', href: '/en/fluorescent/127' },
      ],
    },
  ];

  function getSubnavHtml() {
    const path = window.location.pathname.toLowerCase();
    const group = SUBNAV_GROUPS.find((g) => path.startsWith(g.prefix));
    if (!group) return '';

    const links = group.items
      .map((item) => {
        const target = item.href.toLowerCase();
        const isIndex = target === group.prefix && (path === group.prefix || path === group.prefix + 'index' || path === group.prefix + 'index.html');
        const isActive = isIndex || (target !== group.prefix && (path === target || path === target + '.html'));
        return `<a href="${item.href}" class="${isActive ? 'active' : ''}">${item.label}</a>`;
      })
      .join('');

    return `
      <div class="hs-subnav" role="navigation" aria-label="${group.label}導覽">
        <div class="hs-subnav-inner">
          <span class="hs-subnav-label">${group.label}</span>
          <div class="hs-subnav-links">${links}</div>
        </div>
      </div>
    `;
  }

  class CustomHeader extends HTMLElement {
    connectedCallback() {
      const isEn = isEnglishPage();
      const title = this.getAttribute('page-title');
      const subtitle = this.getAttribute('page-subtitle') || '';
      const badge = this.getAttribute('page-badge') || '';
      const compact = this.getAttribute('compact') === 'true';

      const navItems = isEn ? NAV_ITEMS_EN : NAV_ITEMS_ZH;
      const homeHref = isEn ? '/en/' : '/';
      const contactHref = isEn ? '/en/contact' : '/contact';
      const contactLabel = isEn ? 'Contact Us' : '聯絡我們';
      const brandName = isEn ? 'Hwa Shine' : '華翔興業';
      const brandSub = isEn ? 'SPECIALTY CHEMICALS' : 'HWA SHINE CHEMICALS';
      const langHref = getAlternateLangUrl(isEn);
      const langLabel = isEn ? '繁體中文' : 'EN';

      const navLinksHtml = navItems
        .map((item) => {
          const activeClass = isCurrentPath(item.href) ? 'active' : '';
          return `<li><a href="${item.href}" class="${activeClass}">${item.label}</a></li>`;
        })
        .join('');

      const mobileLinksHtml = navItems
        .map((item) => {
          const activeClass = isCurrentPath(item.href) ? 'active' : '';
          return `<a href="${item.href}" class="${activeClass}">${item.label}</a>`;
        })
        .join('');

      const heroHtml =
        !compact && title
          ? `
            <section class="hs-hero">
              <div class="hs-hero-inner">
                ${badge ? `<div class="hs-hero-badge">${badge}</div>` : ''}
                <h1>${title}</h1>
                ${subtitle ? `<p>${subtitle}</p>` : ''}
              </div>
            </section>
          `
          : '';

      this.innerHTML = `
        <header class="hs-navbar" role="banner">
          <div class="hs-navbar-inner">
            <a href="${homeHref}" class="hs-brand" aria-label="${isEn ? 'Hwa Shine Co., Ltd. Home' : '華翔興業有限公司首頁'}">
              <span class="hs-brand-mark"><img src="/images/favicon-logo.png" alt="${isEn ? 'Hwa Shine Logo' : '華翔興業企業標誌'}" width="36" height="36" onerror="this.onerror=null;this.src='/favicon.ico';" /></span>
              <span class="hs-brand-text">
                <span class="hs-brand-name">${brandName}</span>
                <span class="hs-brand-sub">${brandSub}</span>
              </span>
            </a>

            <nav aria-label="${isEn ? 'Main navigation' : '主導航列'}">
              <ul class="hs-nav-links">
                ${navLinksHtml}
                <li><a href="${langHref}" class="hs-lang-btn" title="${isEn ? '切換至繁體中文版' : 'Switch to English'}">🌐 ${langLabel}</a></li>
                <li><a href="${contactHref}" class="hs-nav-cta">${contactLabel}</a></li>
              </ul>
            </nav>

            <button type="button" class="hs-mobile-toggle" aria-label="${isEn ? 'Toggle navigation' : '切換導航選單'}" aria-expanded="false">
              ☰
            </button>
          </div>

          <div class="hs-mobile-menu" role="navigation" aria-label="${isEn ? 'Mobile navigation' : '行動版導航列'}">
            ${mobileLinksHtml}
            <a href="${contactHref}">${contactLabel}</a>
            <a href="${langHref}" style="color:#38bdf8 !important;">🌐 ${isEn ? '切換至繁體中文版' : 'English Version (EN)'}</a>
          </div>
        </header>
        ${getSubnavHtml()}
        ${heroHtml}
      `;

      const toggleBtn = this.querySelector('.hs-mobile-toggle');
      const mobileMenu = this.querySelector('.hs-mobile-menu');
      if (toggleBtn && mobileMenu) {
        toggleBtn.addEventListener('click', () => {
          const isOpen = mobileMenu.classList.toggle('open');
          toggleBtn.setAttribute('aria-expanded', String(isOpen));
          toggleBtn.textContent = isOpen ? '✕' : '☰';
        });
      }
    }
  }

  if (!customElements.get('custom-header')) {
    customElements.define('custom-header', CustomHeader);
  }

  class CustomFooter extends HTMLElement {
    connectedCallback() {
      const isEn = isEnglishPage();

      if (isEn) {
        this.innerHTML = `
          <footer class="hs-footer" role="contentinfo">
            <div class="hs-footer-inner">
              <div>
                <div class="hs-brand" style="margin-bottom: 1rem;">
                  <span class="hs-brand-mark"><img src="/images/favicon-logo.png" alt="Hwa Shine Logo" width="36" height="36" onerror="this.onerror=null;this.src='/favicon.ico';" /></span>
                  <span class="hs-brand-text">
                    <span class="hs-brand-name">Hwa Shine Co., Ltd.</span>
                    <span class="hs-brand-sub">TAIWAN SPECIALTY CHEMICALS</span>
                  </span>
                </div>
                <p>Trusted Taiwan supplier of high-performance organic pigments, solvent dyes, optical brighteners, and MXD6 barrier nylon for coatings, inks, plastics, and engineering polymers.</p>
              </div>

              <div>
                <h4>Product Lines</h4>
                <ul>
                  <li><a href="/en/products?category=organic">Organic Pigments (44 Grades)</a></li>
                  <li><a href="/en/titanium-dioxide-showcase">Titanium Dioxide TiO₂ (14 Grades)</a></li>
                  <li><a href="/en/solvent-dyes-showcase">Solvent Dyes (36 Grades)</a></li>
                  <li><a href="/en/fluorescent/">Optical Brighteners (5 Grades)</a></li>
                  <li><a href="/en/PA-MXD6/indexMXD6">MXD6 High-Barrier Nylon</a></li>
                </ul>
              </div>

              <div>
                <h4>Quick Links</h4>
                <ul>
                  <li><a href="/en/">Home</a></li>
                  <li><a href="/en/about">About Us</a></li>
                  <li><a href="/en/products">Product Catalog</a></li>
                  <li><a href="/en/test-standards-guide">Plastics vs. Coatings Test Standards</a></li>
                  <li><a href="/en/contact">Contact &amp; Samples</a></li>
                  <li><a href="/">繁體中文版 (Traditional Chinese)</a></li>
                </ul>
              </div>

              <div>
                <h4>Contact Information</h4>
                <p><strong>Address:</strong> 37F., No. 7, Sec. 5, Xinyi Rd., Xinyi Dist., Taipei City 110, Taiwan</p>
                <p><strong>Phone:</strong> <a href="tel:+886277337581">+886-2-7733-7581</a></p>
                <p><strong>Email:</strong> <a href="mailto:info@hwashine.tw">info@hwashine.tw</a></p>
              </div>
            </div>

            <div class="hs-footer-bottom">
              <span>&copy; 2026 Hwa Shine Co., Ltd. All Rights Reserved.</span>
              <div class="hs-footer-legal">
                <a href="/en/privacy">Privacy &amp; Cookie Policy</a>
                <button type="button" class="hs-cookie-settings-btn" onclick="if(window.hsOpenCookieBanner)window.hsOpenCookieBanner(true);">Cookie Settings</button>
              </div>
            </div>
          </footer>
        `;
        return;
      }

      this.innerHTML = `
        <footer class="hs-footer" role="contentinfo">
          <div class="hs-footer-inner">
            <div>
              <div class="hs-brand" style="margin-bottom: 1rem;">
                <span class="hs-brand-mark"><img src="/images/favicon-logo.png" alt="華翔興業企業標誌" width="36" height="36" onerror="this.onerror=null;this.src='/favicon.ico';" /></span>
                <span class="hs-brand-text">
                  <span class="hs-brand-name">華翔興業有限公司</span>
                  <span class="hs-brand-sub">HWA SHINE CO., LTD.</span>
                </span>
              </div>
              <p>專注於高性能有機顏料、溶劑染料、螢光增白劑、鈦白粉 TiO₂ 與 MXD6 阻氣尼龍，為塗料、油墨、塑膠與工程材料產業提供專業色彩與機能解決方案。</p>
            </div>

            <div>
              <h4>主要供應產品</h4>
              <ul>
                <li><a href="/products?category=organic">有機顏料</a></li>
                <li><a href="/titanium-dioxide-showcase">鈦白粉 (TiO₂)</a></li>
                <li><a href="/solvent-dyes-showcase">溶劑染料</a></li>
                <li><a href="/fluorescent/">螢光增白劑</a></li>
                <li><a href="/PA-MXD6/indexMXD6">MXD6 阻氣尼龍</a></li>
                <li><a href="/products?category=other">其他機能材料</a></li>
              </ul>
            </div>

            <div>
              <h4>網站導覽</h4>
              <ul>
                <li><a href="/">首頁</a></li>
                <li><a href="/about">關於我們</a></li>
                <li><a href="/products">產品中心</a></li>
                <li><a href="/test-standards-guide">塑膠與塗料測試標準</a></li>
                <li><a href="/masterbatch-guide">色母載體與配方指南</a></li>
                <li><a href="/tool">顏料資料分析工具</a></li>
                <li><a href="/en/">English Version</a></li>
                <li><a href="/contact">聯絡我們</a></li>
              </ul>
            </div>

            <div>
              <h4>聯絡資訊</h4>
              <p><strong>地址：</strong>臺北市信義區信義路5段7號37樓</p>
              <p><strong>電話：</strong><a href="tel:0277337581">02-77337581</a></p>
              <p><strong>Email：</strong><a href="mailto:info@hwashine.tw">info@hwashine.tw</a></p>
            </div>
          </div>

          <div class="hs-footer-bottom">
            <span>&copy; 2026 華翔興業有限公司 Hwa Shine Co., Ltd. 版權所有</span>
            <div class="hs-footer-legal">
              <a href="/privacy">隱私權與 Cookie 政策</a>
              <button type="button" class="hs-cookie-settings-btn" onclick="if(window.hsOpenCookieBanner)window.hsOpenCookieBanner(true);">Cookie 設定</button>
            </div>
          </div>
        </footer>
      `;
    }
  }

  if (!customElements.get('custom-footer')) {
    customElements.define('custom-footer', CustomFooter);
  }

  // Google Consent Mode v2 輕量雙語 Cookie 橫幅
  function renderCookieBanner(forceOpen) {
    if (!forceOpen && getSavedConsent()) return;
    const existing = document.getElementById('hs-cookie-banner');
    if (existing) existing.remove();
    if (!document.body) return;

    const isEn = isEnglishPage();
    const banner = document.createElement('aside');
    banner.id = 'hs-cookie-banner';
    banner.className = 'hs-cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', isEn ? 'Cookie consent settings' : 'Cookie 與隱私同意設定');

    banner.innerHTML = isEn
      ? `<div class="hs-cookie-text">
           <strong>Cookies &amp; Privacy:</strong> We use essential storage and optional Google Analytics cookies to improve site performance. Read our <a href="/en/privacy">Privacy &amp; Cookie Policy</a>.
         </div>
         <div class="hs-cookie-actions">
           <button type="button" class="hs-cookie-btn-outline" data-consent="denied">Essential Only</button>
           <button type="button" class="hs-cookie-btn-primary" data-consent="granted">Accept Analytics</button>
         </div>`
      : `<div class="hs-cookie-text">
           <strong>Cookie 與隱私設定：</strong>本站使用必要本地儲存及選用性 Google Analytics 分析 Cookie 以改善技術內容品質，詳見 <a href="/privacy">隱私權與 Cookie 政策</a>。
         </div>
         <div class="hs-cookie-actions">
           <button type="button" class="hs-cookie-btn-outline" data-consent="denied">僅限必要功能</button>
           <button type="button" class="hs-cookie-btn-primary" data-consent="granted">接受分析 Cookie</button>
         </div>`;

    banner.querySelectorAll('button[data-consent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const choice = btn.getAttribute('data-consent');
        try { localStorage.setItem(CONSENT_KEY, choice); } catch (_) {}
        applyConsentState(choice, true);
        banner.remove();
      });
    });

    document.body.appendChild(banner);
  }

  window.hsOpenCookieBanner = function () {
    renderCookieBanner(true);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => renderCookieBanner(false));
  } else {
    renderCookieBanner(false);
  }
})();
