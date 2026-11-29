// LENSMAKE - Official Brandkit & 25-Model Real Product Controller (V5.0)
// Real 3-Angle WebP/JPEG Studio Views, Theme-Aware Brandkit SVGs, Responsive Picture Banners & Partner Wordmarks.
// Strictly Zero Em-Dashes, Zero Emojis, Zero Debug Console Logs.

(function () {
  "use strict";

  var DATA = window.LENSMAKE_DATA || {};
  var Commerce = window.LensmakeCommerce;
  var STORAGE_KEYS = {
    SESSION: "lensmake_session_v4",
    THEME: "lensmake_theme_v4",
    CURRENCY: "lensmake_currency_v4",
    CART: "lensmake_cart_v4",
    WISHLIST: "lensmake_wishlist_v4",
    RX: "lensmake_rx_v4",
    ORDERS: "lensmake_orders_v4",
    BOOKINGS: "lensmake_bookings_v4",
    IMPACT: "lensmake_impact_v4",
    MEMBERSHIP: "lensmake_membership_v4",
    POINTS: "lensmake_points_v4",
    RX_PHOTO: "lensmake_rx_photo_v4"
  };

  var DEFAULT_RX = {
    odSph: "-2.25",
    odCyl: "-0.50",
    odAxis: "90",
    osSph: "-2.00",
    osCyl: "-0.25",
    osAxis: "85",
    pd: "63",
    reminderEnabled: true
  };

  var state = {
    activeView: "home",
    currencyCode: "USD",
    theme: "light",
    session: null,
    membershipTier: "gold",
    loyaltyPoints: 420,
    rxPhotoName: "",
    selectedCategory: "All",
    selectedShape: "All Shapes",
    selectedGender: "All",
    selectedPriceTier: "All",
    sortBy: "featured",
    searchQuery: "",
    activeColors: {},
    wishlist: [],
    compareIds: [],
    cart: [],
    savedRx: Object.assign({}, DEFAULT_RX),
    orders: [],
    bookings: [],
    impactSubmissions: [],
    activeFaceShape: "Oval",
    fitShape: "All", fitStyle: "All",
    tryOnProductId: "bj-tr-m1",
    tryOnColorIdx: 0,
    activeOrderId: "LM-2026-8419",
    heroIndex: 0,
    heroProgress: 0,
    heroTimer: null, heroRemaining: 3500, heroDeadline: 0, heroAnimation: null,
    heroVisible: true, brandVisible: true, startupComplete: false,
    customizer: null,
    detailProductId: null,
    detailViewIdx: 0,
    promoApplied: false,
    attachment: null, requests: [], checkout: null, checkoutStep: 1
  };

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getCurrency() {
    var list = DATA.currencies || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].code === state.currencyCode) return list[i];
    }
    return { code: "USD", shortLabel: "USD $", symbol: "$", rate: 1.0 };
  }

  function formatMoney(usdAmount) {
    var c = getCurrency();
    var converted = Number(usdAmount || 0) * c.rate;
    if (c.code === "INR" || c.code === "MXN") {
      return c.symbol + Math.round(converted).toLocaleString("en-US");
    }
    return c.symbol + converted.toFixed(2);
  }

  function getMembershipObj() {
    var tiers = DATA.membershipTiers || [];
    for (var i = 0; i < tiers.length; i++) {
      if (tiers[i].id === state.membershipTier) return tiers[i];
    }
    return tiers[0] || { id: "silver", name: "Silver", discountPct: 0, pointsMultiplier: 1 };
  }

  function getProductById(id) {
    var list = DATA.products || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function persistState() {
    try {
      localStorage.setItem("lensmake_v5_extra", JSON.stringify({attachment:state.attachment,requests:state.requests,promoApplied:state.promoApplied}));
      localStorage.setItem(STORAGE_KEYS.CURRENCY, state.currencyCode);
      localStorage.setItem(STORAGE_KEYS.THEME, state.theme);
      localStorage.setItem(STORAGE_KEYS.MEMBERSHIP, state.membershipTier);
      localStorage.setItem(STORAGE_KEYS.POINTS, String(state.loyaltyPoints));
      localStorage.setItem(STORAGE_KEYS.RX_PHOTO, state.rxPhotoName || "");
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(state.cart));
      localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(state.wishlist));
      localStorage.setItem(STORAGE_KEYS.RX, JSON.stringify(state.savedRx));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(state.orders));
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(state.bookings));
      localStorage.setItem(STORAGE_KEYS.IMPACT, JSON.stringify(state.impactSubmissions));
      if (state.session) localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(state.session));
      else localStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch (e) {
      showToast("Device storage is full or unavailable. Changes may not survive a restart.");
    }
  }

  function hydrateState() {
    try {
      var extra = safeParse(localStorage.getItem("lensmake_v5_extra"), {});
      state.attachment=extra.attachment||null;state.requests=Array.isArray(extra.requests)?extra.requests:[];state.promoApplied=!!extra.promoApplied;
      state.currencyCode = localStorage.getItem(STORAGE_KEYS.CURRENCY) || "USD";
      state.theme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
      state.membershipTier = localStorage.getItem(STORAGE_KEYS.MEMBERSHIP) || "gold";
      state.loyaltyPoints = Number(localStorage.getItem(STORAGE_KEYS.POINTS) == null ? "420" : localStorage.getItem(STORAGE_KEYS.POINTS));
      state.rxPhotoName = localStorage.getItem(STORAGE_KEYS.RX_PHOTO) || "";
      state.session = safeParse(localStorage.getItem(STORAGE_KEYS.SESSION), null);
      state.cart = safeParse(localStorage.getItem(STORAGE_KEYS.CART), []);
      state.wishlist = safeParse(localStorage.getItem(STORAGE_KEYS.WISHLIST), ["os-cf-66108", "zms-6020"]);
      state.savedRx = Object.assign({}, DEFAULT_RX, safeParse(localStorage.getItem(STORAGE_KEYS.RX), {}));
      var storedOrders = safeParse(localStorage.getItem(STORAGE_KEYS.ORDERS), null);
      state.orders = Array.isArray(storedOrders) ? storedOrders : [];
      state.bookings = safeParse(localStorage.getItem(STORAGE_KEYS.BOOKINGS), []);
      ["cart","wishlist","orders","bookings"].forEach(function(k){if(!Array.isArray(state[k]))state[k]=[];});
      state.cart=state.cart.filter(function(i){return i&&getProductById(i.productId)&&Number.isFinite(i.unitUsd)&&i.unitUsd>=0&&Number.isInteger(i.qty)&&i.qty>0&&i.qty<=99;});
      state.orders=state.orders.filter(function(o){return o&&typeof o.orderId==="string"&&Array.isArray(o.stages);});
      if(!Number.isFinite(state.loyaltyPoints))state.loyaltyPoints=420;
      state.wishlist=state.wishlist.filter(function(id){return !!getProductById(id);});
      state.impactSubmissions = safeParse(localStorage.getItem(STORAGE_KEYS.IMPACT), []);
    } catch (e) {
      state.orders = [];
    }
  }

  function positionToast() {
    var header=document.querySelector('.app-topbar'),toast=document.getElementById('toast-banner');
    if(header && toast && header.getBoundingClientRect)toast.style.top=(header.getBoundingClientRect().bottom+12)+'px';
  }
  var toastTimeout = null;
  function showToast(message) {
    var el = document.getElementById("toast-banner");
    var msgEl = document.getElementById("toast-message");
    if (!el || !msgEl) return;
    positionToast();
    msgEl.textContent = message;
    el.classList.add("visible");
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () { el.classList.remove("visible"); }, 2800);
  }

  // Fallback Vector SVG Renderer (for Contact Lenses & Try-On Overlay)
  function renderFrameSvg(product, colorIdx, customTint, widthPx) {
    var colors = (product && product.colors) ? product.colors : [{ hex: "#033540", accent: "#F4B63E" }];
    var color = colors[colorIdx || 0] || colors[0];
    var stroke = color.hex || "#033540";
    var accent = color.accent || "#F4B63E";
    var isSun = product && (product.category === "Sunglasses" || product.category === "Sports");
    var lensFill = customTint || (isSun ? "rgba(18, 42, 50, 0.72)" : "rgba(215, 239, 246, 0.34)");
    var shape = product ? product.shape : "Rectangle";
    var w = widthPx || 160;
    var uid = (product && product.id ? product.id : "cat") + "_" + Math.floor(Math.random() * 99999);

    if (shape === "Contact Lens") {
      return (
        '<svg width="' + w + '" height="' + Math.round(w * 0.52) + '" viewBox="0 0 240 124" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs><radialGradient id="cl_' + uid + '" cx="50%" cy="50%" r="50%">' +
        '<stop offset="28%" stop-color="#021C23" stop-opacity="0.92"/>' +
        '<stop offset="68%" stop-color="' + stroke + '" stop-opacity="0.88"/>' +
        '<stop offset="100%" stop-color="' + accent + '" stop-opacity="0.30"/>' +
        '</radialGradient></defs>' +
        '<rect x="26" y="16" width="188" height="92" rx="46" fill="rgba(215,239,246,0.28)" stroke="' + stroke + '" stroke-width="2" stroke-dasharray="5 5"/>' +
        '<circle cx="88" cy="62" r="32" fill="url(#cl_' + uid + ')" stroke="' + stroke + '" stroke-width="2.5"/>' +
        '<circle cx="88" cy="62" r="11" fill="#021820"/><circle cx="79" cy="52" r="4.5" fill="#FFFFFF" opacity="0.85"/>' +
        '<circle cx="152" cy="62" r="32" fill="url(#cl_' + uid + ')" stroke="' + stroke + '" stroke-width="2.5"/>' +
        '<circle cx="152" cy="62" r="11" fill="#021820"/><circle cx="143" cy="52" r="4.5" fill="#FFFFFF" opacity="0.85"/>' +
        '</svg>'
      );
    }

    var leftLens = "";
    var rightLens = "";
    var bridge = '<path d="M107 52 C115 44, 125 44, 133 52" stroke="' + stroke + '" stroke-width="4.5" stroke-linecap="round"/>';
    var temples = '<path d="M12 46 L26 48" stroke="' + accent + '" stroke-width="4.5" stroke-linecap="round"/><path d="M214 48 L228 46" stroke="' + accent + '" stroke-width="4.5" stroke-linecap="round"/>';

    if (shape === "Round") {
      leftLens = '<circle cx="67" cy="60" r="36" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="6.5"/>';
      rightLens = '<circle cx="173" cy="60" r="36" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="6.5"/>';
    } else if (shape === "Square") {
      leftLens = '<rect x="25" y="25" width="80" height="68" rx="14" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="6.5"/>';
      rightLens = '<rect x="135" y="25" width="80" height="68" rx="14" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="6.5"/>';
    } else if (shape === "Wayfarer") {
      leftLens = '<path d="M23 30 Q23 24 31 24 L99 27 Q107 28 106 37 L102 78 Q100 92 84 92 L43 92 Q28 92 25 75 Z" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="6.5"/>';
      rightLens = '<path d="M134 37 Q133 28 141 27 L209 24 Q217 24 217 30 L215 75 Q212 92 197 92 L156 92 Q140 92 138 78 Z" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="6.5"/>';
    } else if (shape === "Aviator") {
      leftLens = '<path d="M25 32 Q65 25 106 35 L103 74 Q94 96 63 95 Q32 94 26 67 Z" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="4.5"/>';
      rightLens = '<path d="M134 35 Q175 25 215 32 L214 67 Q208 94 177 95 Q146 96 137 74 Z" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="4.5"/>';
      bridge = '<path d="M98 32 L142 32" stroke="' + accent + '" stroke-width="3.5" stroke-linecap="round"/><path d="M106 47 C114 40, 126 40, 134 47" stroke="' + stroke + '" stroke-width="3.5" stroke-linecap="round"/>';
    } else if (shape === "Geometric") {
      leftLens = '<polygon points="39,26 91,26 108,45 101,84 79,94 46,94 26,77 24,45" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="4.5" stroke-linejoin="round"/>';
      rightLens = '<polygon points="149,26 201,26 216,45 214,77 194,94 161,94 139,84 132,45" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="4.5" stroke-linejoin="round"/>';
    } else if (shape === "Cat Eye") {
      leftLens = '<path d="M21 28 Q58 34 104 42 Q107 79 86 90 Q53 96 32 78 Q22 61 21 28 Z" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="5.5"/>';
      rightLens = '<path d="M219 28 Q182 34 136 42 Q133 79 154 90 Q187 96 208 78 Q218 61 219 28 Z" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="5.5"/>';
    } else {
      leftLens = '<rect x="24" y="31" width="83" height="56" rx="12" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="6"/>';
      rightLens = '<rect x="133" y="31" width="83" height="56" rx="12" fill="' + lensFill + '" stroke="' + stroke + '" stroke-width="6"/>';
    }
    return '<svg width="' + w + '" height="' + Math.round(w * 0.5) + '" viewBox="0 0 240 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + temples + leftLens + rightLens + bridge + '</svg>';
  }

  // Real Product Photo Renderer (WebP + JPEG Fallback, Zero Dark-Mode Inversion)
  function renderProductVisual(product, colorIdx, mode, viewIdx) {
    var v = product && product.colors[colorIdx || 0];
    if (!v || !v.images || !v.images.length) return '<div class="image-unavailable">Photo unavailable</div>';
    var im = v.images[viewIdx || 0] || v.images[0];
    var resolve = function (src) { return (window.LENSMAKE_ASSET_MAP || {})[src] || src; };
    var src = mode === 'thumb' ? (v.thumbnail || im.jpeg) : mode === 'detail' ? (im.detail || im.jpeg) : im.jpeg;
    var webp = mode === 'thumb' ? v.thumbnail : mode === 'detail' ? im.detail : im.webp;
    var alt = escapeHtml(im.alt || product.name);
    return '<picture class="product-picture">' + (webp && !/^https:/.test(webp) ? '<source srcset="' + escapeHtml(resolve(webp)) + '" type="image/webp">' : '') +
      '<img class="product-photo" src="' + escapeHtml(resolve(src)) + '" alt="' + alt + '" loading="' + (mode === 'detail' ? 'eager' : 'lazy') + '" decoding="async" width="' + (mode === 'detail' ? 1080 : 800) + '" height="' + (mode === 'detail' ? 1080 : 480) + '"></picture>';
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    var themeMeta=document.querySelector('meta[name="theme-color"]');
    if(themeMeta)themeMeta.setAttribute('content','#033540');
    if(window.LensmakePreview && window.LensmakePreview.setTheme)window.LensmakePreview.setTheme(state.theme);
    var logoImg = document.getElementById("brand-logo-img");
    if (logoImg) {
      logoImg.src = state.theme === "dark"
        ? "Logo-Brandkit/logos/dark/lensmake-horizontal.svg"
        : "Logo-Brandkit/logos/light/lensmake-horizontal.svg";
    }
    var profBtn = document.getElementById("profile-theme-btn");
    if (profBtn) profBtn.textContent = state.theme === "dark" ? "Light Studio" : "Midnight Dark";
  }

  function renderPartnersStrip() {
    var el = document.getElementById('home-partners-strip');
    if (!el || el.getAttribute('data-rendered')==='true') return;
    el.setAttribute('data-rendered','true');
    var brands = DATA.brands || [];
    el.innerHTML = [brands.slice(0,10),brands.slice(10)].map(function(row,index) {
      var group = row.map(function(b){return '<div class="brand-tile"><img src="'+escapeHtml(b.image)+'" alt="'+escapeHtml(b.name)+'" loading="lazy" width="140" height="64"></div>';}).join('');
      return '<div class="brand-row"><div class="brand-track direction-'+index+'"><div class="brand-group">'+group+'</div><div class="brand-group" aria-hidden="true">'+group.replace(/alt="[^"]*"/g,'alt=""')+'</div></div></div>';
    }).join('');
  }

  function motionReduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }
  function applyMotionPreference() {
    var reduced=motionReduced();
    document.documentElement.setAttribute('data-reduce-motion',String(reduced));
    var brands=document.getElementById('brand-playback');
    if(brands)brands.value=localStorage.getItem('lensmake_brand_playback')||'auto';
    if(reduced)document.getElementById('membership-confetti').innerHTML='';
    updateAnimationActivity();
  }
  function heroCanRotate() {
    return state.startupComplete && state.activeView==='home' && state.heroVisible && !document.hidden &&
      !motionReduced() &&
      !document.getElementById('app-modal-backdrop').classList.contains('open') &&
      !document.getElementById('auth-overlay').classList.contains('visible');
  }
  function heroNow() { return window.performance ? window.performance.now() : Date.now(); }
  function scheduleHeroRotation() {
    var running=heroCanRotate();
    if(!running){
      if(state.heroTimer!==null){state.heroRemaining=Math.max(0,state.heroDeadline-heroNow());clearTimeout(state.heroTimer);state.heroTimer=null;}
      if(state.heroAnimation)state.heroAnimation.pause();
      return;
    }
    // Visibility observations and home renders must not restart the countdown.
    if(state.heroTimer!==null)return;
    state.heroDeadline=heroNow()+state.heroRemaining;
    var fill=document.getElementById('hero-fill-'+state.heroIndex);
    if(fill && fill.animate && !state.heroAnimation){
      state.heroAnimation=fill.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:3500,easing:'linear',fill:'forwards'});
      state.heroAnimation.currentTime=3500-state.heroRemaining;
    }
    if(state.heroAnimation)state.heroAnimation.play();
    state.heroTimer=setTimeout(function(){
      state.heroTimer=null;
      if(heroCanRotate())goToHeroSlide(state.heroIndex+1);
      else {state.heroRemaining=0;scheduleHeroRotation();}
    },state.heroRemaining);
  }
  function updateAnimationActivity() {
    document.documentElement.setAttribute('data-motion-active',String(!document.hidden && state.startupComplete));
    document.documentElement.setAttribute('data-brand-static',String(motionReduced() || localStorage.getItem('lensmake_brand_playback')==='still'));
    document.documentElement.setAttribute('data-brand-moving',String(state.startupComplete && state.activeView==='home' && state.brandVisible && !document.hidden && !motionReduced() && localStorage.getItem('lensmake_brand_playback')!=='still'));
    scheduleHeroRotation();
  }
  function observeAnimationVisibility() {
    if(!window.IntersectionObserver)return;
    var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){
      if(entry.target.id==='hero-carousel')state.heroVisible=entry.isIntersecting;
      if(entry.target.id==='home-partners-strip')state.brandVisible=entry.isIntersecting;
    });updateAnimationActivity();},{root:document.getElementById('screen-viewport'),threshold:0.1});
    observer.observe(document.getElementById('hero-carousel'));
    observer.observe(document.getElementById('home-partners-strip'));
  }
  function renderGreeting() {
    var el=document.getElementById('home-greeting');
    if(el)el.textContent=state.session&&!state.session.guest?'Hi there, '+state.session.name+'!':'Find your next favourite frame.';
  }
  var celebrationTimer=null,confettiTimer=null;
  function dismissCelebration() {
    clearTimeout(celebrationTimer);
    clearTimeout(confettiTimer);
    document.getElementById('membership-celebration').hidden=true;
    document.getElementById('membership-confetti').innerHTML='';
  }
  function celebrateMembership(tier) {
    dismissCelebration();
    var box=document.getElementById('membership-celebration');
    box.setAttribute('data-tier',tier.id);box.hidden=false;
    document.getElementById('membership-confetti').setAttribute('data-tier',tier.id);
    var lines={silver:'A bright beginning to your Lensmake journey.',gold:'A little more shine for your everyday style.',platinum:'A refined touch for every new perspective.'};
    document.getElementById('membership-message').innerHTML='<strong>Welcome to the '+escapeHtml(tier.name)+' Lensmake family.</strong><p>'+lines[tier.id]+'</p><small>Membership preview only. No subscription purchased.</small>';
    if(!motionReduced())document.getElementById('membership-confetti').innerHTML=Array.from({length:40},function(_,i){return '<i style="--x:'+(i*43%100)+'%;--delay:'+(i%8)*.06+'s;--turn:'+(i*73)+'deg;--drift:'+((i%2?1:-1)*(25+i%70))+'px"></i>';}).join('');
    celebrationTimer=setTimeout(dismissCelebration,6500);
    confettiTimer=setTimeout(function(){document.getElementById('membership-confetti').innerHTML='';},3600);
  }
  function frameStyle(product) {
    if(product.category==='Sunglasses')return 'Sun';
    return ['Cat Eye','Geometric','Aviator'].indexOf(product.shape)>=0?'Statement':'Everyday';
  }
  function fitCandidates() {
    return DATA.products.filter(function(p){return p.shape!=='Contact Lens' && (state.fitShape==='All'||p.shape===state.fitShape) && (state.fitStyle==='All'||frameStyle(p)===state.fitStyle);});
  }

  function renderCurrencyPopover() {
    var cur = getCurrency();
    var lbl = document.getElementById("currency-trigger-label");
    var menu = document.getElementById("currency-menu");
    if (lbl) lbl.textContent = cur.shortLabel || cur.code;
    if (!menu) return;
    var html = "";
    (DATA.currencies || []).forEach(function (c) {
      var active = c.code === state.currencyCode;
      html +=
        '<button type="button" class="currency-option' + (active ? " active" : "") + '" role="option" aria-selected="' + (active ? "true" : "false") + '" data-set-currency="' + escapeHtml(c.code) + '">' +
        '<span>' + escapeHtml(c.label) + '</span>' +
        (active ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><polyline points="20 6 9 17 4 12"/></svg>' : '') +
        '</button>';
    });
    menu.innerHTML = html;
  }

  function closeCurrencyPopover() {
    var dd = document.getElementById("currency-dropdown");
    var trig = document.getElementById("currency-trigger");
    if (dd) dd.classList.remove("open");
    if (trig) trig.setAttribute("aria-expanded", "false");
  }

  function updateHeaderBadges() {
    var cartBadge = document.getElementById("cart-badge");
    var wishBadge = document.getElementById("wish-badge");
    var totalQty = 0;
    state.cart.forEach(function (item) { totalQty += (item.qty || 1); });
    if (cartBadge) {
      cartBadge.textContent = String(totalQty);
      cartBadge.classList.toggle("visible", totalQty > 0);
    }
    if (wishBadge) {
      wishBadge.textContent = String(state.wishlist.length);
      wishBadge.classList.toggle("visible", state.wishlist.length > 0);
    }
    updateCompareDock();
  }

  function updateCompareDock() {
    var dock = document.getElementById("compare-dock");
    var lbl = document.getElementById("compare-dock-label");
    if (!dock || !lbl) return;
    dock.classList.toggle("visible", state.compareIds.length > 0);
    lbl.textContent = "Compare (" + state.compareIds.length + "/2)";
  }

  // Responsive Multi-Breakpoint Hero Carousel
  function renderHeroCarousel() {
    var track = document.getElementById("hero-track");
    var dots = document.getElementById("hero-dots");
    if (!track || !dots) return;
    var slides = DATA.heroSlides || [];
    var slidesHtml = "";
    var dotsHtml = "";
    slides.forEach(function (s, idx) {
      slidesHtml +=
        '<div class="hero-slide" role="group" aria-roledescription="slide" aria-label="' + (idx + 1) + ' of ' + slides.length + '">' +
        '<div class="hero-media">' +
        '<picture>' +
        '<source media="(max-width: 639px)" srcset="' + escapeHtml(s.image) + '" />' +
        '<source media="(max-width: 1024px)" srcset="' + escapeHtml(s.tablet || s.image) + '" />' +
        '<source media="(min-width: 1025px)" srcset="' + escapeHtml(s.desktop || s.image) + '" />' +
        '<img class="hero-bg-img" src="' + escapeHtml(s.image) + '" alt="' + escapeHtml(s.alt || s.title) + '" width="2048" height="768" loading="' + (idx===0?'eager':'lazy') + '" decoding="async" />' +
        '</picture>' +
        '</div>' +
        '<div class="hero-content">' +
        '<span class="hero-badge">' + escapeHtml(s.badge) + '</span>' +
        '<h2 class="hero-title">' + escapeHtml(s.title) + '</h2>' +
        '<p class="hero-sub">' + escapeHtml(s.subtitle) + '</p>' +
        '<button type="button" class="hero-cta-btn" data-hero-cat="' + escapeHtml(s.ctaCategory) + '">' + escapeHtml(s.ctaLabel) + '</button>' +
        '</div></div>';
      dotsHtml += '<button type="button" class="hero-dot' + (idx === 0 ? " active" : "") + '" data-hero-dot="' + idx + '" aria-label="Slide ' + (idx + 1) + '"><span class="hero-dot-track"><span class="hero-dot-fill" id="hero-fill-' + idx + '"></span></span></button>';
    });
    track.innerHTML = slidesHtml;
    dots.innerHTML = dotsHtml;
    goToHeroSlide(0);

  }

  function goToHeroSlide(index) {
    var slides = DATA.heroSlides || [];
    if (!slides.length) return;
    state.heroIndex = (index + slides.length) % slides.length;
    state.heroProgress = 0;
    clearTimeout(state.heroTimer);state.heroTimer=null;state.heroRemaining=3500;
    if(state.heroAnimation){state.heroAnimation.cancel();state.heroAnimation=null;}
    var track = document.getElementById("hero-track");
    if (track) track.style.transform = "translateX(-" + (state.heroIndex * 100) + "%)";
    document.querySelectorAll(".hero-dot").forEach(function (d, i) { d.classList.toggle("active", i === state.heroIndex); d.setAttribute('aria-current',i===state.heroIndex?'true':'false'); });
    document.querySelectorAll('.hero-slide').forEach(function(s,i){s.inert=i!==state.heroIndex;s.setAttribute('aria-hidden',i===state.heroIndex?'false':'true');});
    var fill = document.getElementById("hero-progress-fill");
    if (fill) fill.style.width = "0%";
    scheduleHeroRotation();
  }

  // Real-Photo Product Card Builder
  function buildProductCardHtml(p) {
    var colorIdx = state.activeColors[p.id] || 0;
    var isWished = state.wishlist.indexOf(p.id) !== -1;
    var isCompared = state.compareIds.indexOf(p.id) !== -1;
    var savePct = p.compareAtUsd > p.priceUsd ? Math.round(((p.compareAtUsd - p.priceUsd) / p.compareAtUsd) * 100) : 0;

    var swatchesHtml = "";
    (p.colors || []).slice(0, 4).forEach(function (c, idx) {
      swatchesHtml +=
        '<button type="button" class="swatch-dot' + (idx === colorIdx ? " active" : "") + '" ' +
        'style="background:' + escapeHtml(c.hex) + ';" title="' + escapeHtml(c.name) + '" ' +
        'data-swatch-prod="' + escapeHtml(p.id) + '" data-swatch-idx="' + idx + '" aria-label="' + escapeHtml(c.name) + '"></button>';
    });

    return (
      '<article class="product-card" data-product-card="' + escapeHtml(p.id) + '">' +
      '<div class="product-stage" role="button" tabindex="0" aria-label="View product details" data-detail-id="' + escapeHtml(p.id) + '">' +
      '<span class="product-badge">' + escapeHtml(p.badge) + (savePct > 0 ? " -" + savePct + "%" : "") + '</span>' +
      '<button type="button" class="product-wish-btn' + (isWished ? " saved" : "") + '" data-wish-id="' + escapeHtml(p.id) + '" aria-label="Wishlist">' +
      '<svg width="13" height="13" viewBox="0 0 24 24" fill="' + (isWished ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="2.2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' +
      '</button>' +
      '<span class="product-rating-pill">' + (p.packSize ? p.packSize + " / box" : p.colors.length + " colors") + '</span>' +
      renderProductVisual(p, colorIdx, "card", 0) +
      '</div>' +
      '<div class="product-body">' +
      '<div class="product-brand-line"><span>' + escapeHtml(p.brand) + '</span><span>' + escapeHtml(p.sku) + '</span></div>' +
      '<h3 class="product-title" role="button" tabindex="0" data-detail-id="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + '</h3>' +
      '<div class="swatch-row">' + swatchesHtml +
      (p.shape !== "Contact Lens" ? '<button type="button" class="compare-mini-btn' + (isCompared ? " active" : "") + '" data-compare-id="' + escapeHtml(p.id) + '">' + (isCompared ? "Added" : "+Cmp") + '</button>' : '') +
      '</div>' +
      '<div class="price-row">' +
      '<span class="price-now">' + escapeHtml(formatMoney(p.priceUsd)) + '</span>' +
      (p.compareAtUsd > p.priceUsd ? '<span class="price-compare">' + escapeHtml(formatMoney(p.compareAtUsd)) + '</span>' : '') +
      '</div>' +
      '<div class="product-actions">' +
      (p.category === 'Contact Lenses' ? '<button type="button" class="card-btn-try" data-detail-id="' + escapeHtml(p.id) + '">Details</button>' : '<button type="button" class="card-btn-try" data-tryon-id="' + escapeHtml(p.id) + '">Style preview</button>') +
      '<button type="button" class="card-btn-buy" data-configure-id="' + escapeHtml(p.id) + '">' + (p.category === "Contact Lenses" ? "Power" : "Lenses") + '</button>' +
      '</div></div></article>'
    );
  }

  // Full 3-Angle Product Detail Sheet Modal (1080x1080 Studio Detail Views)
  function openProductDetailModal(productId, viewIdx) {
    var p = getProductById(productId);
    if (!p) return;
    state.detailProductId = p.id;
    state.detailViewIdx = viewIdx || 0;
    var colorIdx = state.activeColors[p.id] || 0, c = p.colors[colorIdx] || p.colors[0];
    var contact = p.category === 'Contact Lenses';
    var tabs = c.images.map(function (im, i) { return '<button class="angle-tab-btn' + (i === state.detailViewIdx ? ' active' : '') + '" data-detail-view="' + i + '" aria-pressed="' + (i === state.detailViewIdx) + '">' + escapeHtml(im.view === 'pack' ? 'Pack photo' : im.view.charAt(0).toUpperCase() + im.view.slice(1)) + '</button>'; }).join('');
    var colors = p.colors.map(function (v,i) { return '<button class="filter-pill' + (i === colorIdx ? ' active' : '') + '" data-detail-color="' + i + '" aria-pressed="' + (i === colorIdx) + '"><span class="color-chip" style="background:' + escapeHtml(v.hex) + '"></span>' + escapeHtml(v.name) + '</button>'; }).join('');
    var specs = contact ? [['Replacement',p.schedule],['Pack',p.packSize + ' lenses'],['Brand',p.brand]] : [['Model',p.sku],['Size code',c.sizeCode || 'Not supplied'],['Shape',p.shape]];
    openModal(contact ? 'Contact lens details' : 'Frame details',
      '<div class="detail-layout"><div class="detail-photo-stage"><div id="detail-image-viewport" class="detail-image-viewport">' + renderProductVisual(p,colorIdx,'detail',state.detailViewIdx) + '</div>' +
      '<div class="angle-tabs">' + tabs + '</div></div>' +
      '<div class="detail-copy"><p class="eyebrow">' + escapeHtml(p.brand) + '</p><h2>' + escapeHtml(p.name) + '</h2><div class="detail-price">' + escapeHtml(formatMoney(p.priceUsd)) + '<span>' + (contact ? ' / box' : ' frame') + '</span></div><p class="fine-print">Demo price. No live inventory or payment.</p>' +
      '<label class="form-label">' + (contact ? 'Edition / shade' : 'Color') + '</label><div class="choice-wrap">' + colors + '</div><div class="spec-grid">' + specs.map(function (s) {return '<div><span>' + escapeHtml(s[0]) + '</span><strong>' + escapeHtml(s[1]) + '</strong></div>';}).join('') + '</div>' +
      '<ul class="detail-features">' + p.features.map(function (f) {return '<li>' + escapeHtml(f) + '</li>';}).join('') + '</ul>' +
      (contact ? '<a class="text-link" href="' + escapeHtml(p.sourceUrl) + '" target="_blank" rel="noopener noreferrer">View original product listing</a>' : '<p class="fine-print">Check physical measurements with the supplier before ordering.</p>') + '</div></div>' +
      '<div class="modal-actions sticky-actions">' + (!contact ? '<button class="btn-secondary" data-tryon-from-detail="' + p.id + '">Style preview</button>' : '') + '<button class="btn-gold" data-configure-id="' + p.id + '">' + (contact ? 'Choose power & quantity' : 'Customize your lenses') + '</button></div>');
  }

  function renderHomeSearchAutocomplete(query) {
    var box = document.getElementById("home-search-results");
    if (!box) return;
    var q = (query || "").trim().toLowerCase();
    if (!q) {
      box.classList.remove("open");
      box.innerHTML = "";
      return;
    }
    var matches = (DATA.products || []).filter(function (p) {
      return (
        p.name.toLowerCase().indexOf(q) !== -1 ||
        p.brand.toLowerCase().indexOf(q) !== -1 ||
        p.sku.toLowerCase().indexOf(q) !== -1 ||
        p.category.toLowerCase().indexOf(q) !== -1 ||
        p.shape.toLowerCase().indexOf(q) !== -1
      );
    }).slice(0, 5);

    if (!matches.length) {
      box.innerHTML = '<div style="padding:10px;font-size:12px;color:var(--text-muted);text-align:center;">No eyewear matching "' + escapeHtml(query) + '". Press Enter to view all styles.</div>';
      box.classList.add("open");
      return;
    }
    var html = "";
    matches.forEach(function (p) {
      html +=
        '<button type="button" class="search-ac-item" data-ac-detail="' + escapeHtml(p.id) + '">' +
        '<span class="search-ac-thumb">' + renderProductVisual(p, state.activeColors[p.id] || 0, "thumb", 0) + '</span>' +
        '<span style="flex:1;min-width:0;"><strong style="display:block;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(p.name) + '</strong>' +
        '<span style="font-size:11px;color:var(--text-muted);">' + escapeHtml(p.brand + " | " + p.sku) + '</span></span>' +
        '<strong class="tabular-num" style="font-size:12.5px;color:var(--brand-petrol);">' + escapeHtml(formatMoney(p.priceUsd)) + '</strong>' +
        '</button>';
    });
    box.innerHTML = html;
    box.classList.add("open");
  }

  // Render Home View
  function renderHomeView() {
    renderGreeting();
    applyMotionPreference();
    var catEl = document.getElementById("home-visual-cats");
    if (catEl) {
      var vHtml = "";
      (DATA.visualCategories || []).forEach(function (vc) {
        var visual = vc.thumb
          ? '<img class="product-photo" src="' + escapeHtml((window.LENSMAKE_ASSET_MAP||{})[vc.thumb]||vc.thumb) + '" alt="' + escapeHtml(vc.label) + '" loading="lazy" />'
          : renderFrameSvg({ id: vc.id, shape: "Contact Lens", category: "Contact Lenses", colors: [{ hex: "#033540", accent: "#F4B63E" }] }, 0, null, 44);
        vHtml +=
          '<button type="button" class="visual-cat-card" data-hero-cat="' + escapeHtml(vc.id) + '">' +
          '<div class="visual-cat-icon">' + visual + '</div>' +
          '<span class="visual-cat-name">' + escapeHtml(vc.label) + '</span>' +
          '<span class="visual-cat-tag">' + escapeHtml(vc.tag) + '</span>' +
          '</button>';
      });
      catEl.innerHTML = vHtml;
    }

    var memEl = document.getElementById("home-membership-strip");
    if (memEl) {
      var m = getMembershipObj();
      memEl.setAttribute("data-tier",m.id);
      memEl.innerHTML =
        '<div>' +
        '<div style="font-size:10px;font-weight:700;color:inherit;letter-spacing:0.06em;">LENSMAKE ' + escapeHtml(m.name.toUpperCase()) + ' PASS</div>' +
        '<div style="font-family:var(--font-heading);font-size:13.5px;font-weight:700;">' + (m.discountPct > 0 ? m.discountPct + "% Off All Orders + " + m.pointsMultiplier + "x Points" : "A bright start to your eyewear journey") + '</div>' +
        '<div style="font-size:11px;color:inherit;">Preview benefits | Balance: <strong>' + state.loyaltyPoints + ' pts</strong></div>' +
        '</div>' +
        '<button type="button" class="btn-gold" style="padding:7px 12px;font-size:11.5px;" data-nav-jump="profile">Manage Pass</button>';
    }

    var featuredGrid = document.getElementById("home-featured-grid");
    if (featuredGrid) {
      var featuredIds = ["bj-tr-m1", "os-cf-66108", "os-br-81103", "lux-7598", "zms-6020", "zms-6028", "gj-2291", "os-gl-28009"];
      var html = "";
      featuredIds.forEach(function (id) {
        var prod = getProductById(id);
        if (prod) html += buildProductCardHtml(prod);
      });
      featuredGrid.innerHTML = html;
    }

    var contacts=document.getElementById("home-contacts-grid");
    if(contacts)contacts.innerHTML=DATA.products.filter(function(p){return p.category==="Contact Lenses";}).slice(0,4).map(buildProductCardHtml).join("");
    renderPartnersStrip();

    var guidesEl = document.getElementById("home-guides-grid");
    if (guidesEl) {
      var gHtml = "";
      (DATA.opticalGuides || []).slice(0, 2).forEach(function (g) {
        gHtml +=
          '<div class="surface-card" style="display:flex;flex-direction:column;gap:6px;">' +
          '<div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--brand-cyan);font-weight:700;text-transform:uppercase;"><span>' + escapeHtml(g.tag) + '</span><span>' + escapeHtml(g.readTime) + '</span></div>' +
          '<h3 style="font-family:var(--font-heading);font-size:14.5px;">' + escapeHtml(g.title) + '</h3>' +
          '<p style="font-size:12px;color:var(--text-secondary);">' + escapeHtml(g.summary) + '</p>' +
          '<button type="button" class="btn-secondary" style="align-self:flex-start;margin-top:2px;padding:6px 11px;font-size:11.5px;" data-read-guide="' + escapeHtml(g.id) + '">Read Guide</button>' +
          '</div>';
      });
      guidesEl.innerHTML = gHtml;
    }
  }

  // Shop Filter & Sort Modal
  function openShopFilterModal() {
    var genders = ["All", "Men", "Women", "Unisex", "Kids"];
    var prices = [
      { id: "All", label: "Any Price" },
      { id: "under50", label: "Under $50" },
      { id: "50to150", label: "$50 - $150" },
      { id: "over150", label: "$150+" }
    ];
    var sorts = [
      { id: "featured", label: "Featured" },
      { id: "price-asc", label: "Price: Low to High" },
      { id: "price-desc", label: "Price: High to Low" },
      { id: "name", label: "Name A-Z" }
    ];

    var gBtns = genders.map(function (g) {
      return '<button type="button" class="filter-pill' + (state.selectedGender === g ? " active" : "") + '" data-flt-gender="' + g + '">' + g + '</button>';
    }).join("");
    var pBtns = prices.map(function (pr) {
      return '<button type="button" class="filter-pill' + (state.selectedPriceTier === pr.id ? " active" : "") + '" data-flt-price="' + pr.id + '">' + pr.label + '</button>';
    }).join("");
    var sBtns = sorts.map(function (so) {
      return '<button type="button" class="filter-pill' + (state.sortBy === so.id ? " active" : "") + '" data-flt-sort="' + so.id + '">' + so.label + '</button>';
    }).join("");

    openModal("Filter & Sort Catalog",
      '<div style="display:flex;flex-direction:column;gap:14px;">' +
      '<div><label class="form-label">Sort Order</label><div style="display:flex;gap:7px;flex-wrap:wrap;">' + sBtns + '</div></div>' +
      '<div><label class="form-label">Gender & Age Fit</label><div style="display:flex;gap:7px;flex-wrap:wrap;">' + gBtns + '</div></div>' +
      '<div><label class="form-label">Price Range (USD Base)</label><div style="display:flex;gap:7px;flex-wrap:wrap;">' + pBtns + '</div></div>' +
      '<div style="display:flex;gap:8px;justify-content:space-between;padding-top:10px;border-top:1px solid var(--border-light);">' +
      '<button type="button" class="btn-secondary" id="flt-reset-all-btn">Reset All</button>' +
      '<button type="button" class="btn-primary" id="flt-apply-close-btn">Show Matching Eyewear</button></div></div>'
    );
  }

  // Render Shop View
  function renderShopView() {
    var catRail = document.getElementById("shop-category-rail");
    if (catRail) {
      var cHtml = "";
      (DATA.categories || []).forEach(function (c) {
        cHtml += '<button type="button" class="filter-pill' + (c.id === state.selectedCategory ? " active" : "") + '" data-cat-filter="' + escapeHtml(c.id) + '">' + escapeHtml(c.label) + '</button>';
      });
      catRail.innerHTML = cHtml;
    }

    var shapeRail = document.getElementById("shop-shape-rail");
    if (shapeRail) {
      var sHtml = "";
      (DATA.shapes || []).forEach(function (sh) {
        sHtml += '<button type="button" class="filter-pill' + (sh === state.selectedShape ? " active" : "") + '" data-shape-filter="' + escapeHtml(sh) + '">' + escapeHtml(sh) + '</button>';
      });
      shapeRail.innerHTML = sHtml;
    }

    var activeExtra = 0;
    if (state.selectedGender !== "All") activeExtra++;
    if (state.selectedPriceTier !== "All") activeExtra++;
    if (state.sortBy !== "featured") activeExtra++;
    var fltBtn = document.getElementById("open-shop-filters-btn");
    if (fltBtn) fltBtn.textContent = activeExtra ? ("Filter & Sort (" + activeExtra + ")") : "Filter & Sort";

    var list = (DATA.products || []).filter(function (p) {
      var matchCat = state.selectedCategory === "All" || p.category === state.selectedCategory || (p.secondaryCategories || []).indexOf(state.selectedCategory) !== -1;
      var matchShape = state.selectedShape === "All Shapes" || p.shape === state.selectedShape;
      var matchGender = state.selectedGender === "All" || p.gender === state.selectedGender || (p.gender === "Unisex" && ["Men","Women"].indexOf(state.selectedGender)!==-1);
      var matchPrice = true;
      if (state.selectedPriceTier === "under50") matchPrice = p.priceUsd < 50;
      else if (state.selectedPriceTier === "50to150") matchPrice = p.priceUsd >= 50 && p.priceUsd <= 150;
      else if (state.selectedPriceTier === "over150") matchPrice = p.priceUsd > 150;

      var q = state.searchQuery.trim().toLowerCase();
      var matchSearch = !q ||
        p.name.toLowerCase().indexOf(q) !== -1 ||
        p.brand.toLowerCase().indexOf(q) !== -1 ||
        p.sku.toLowerCase().indexOf(q) !== -1 ||
        p.category.toLowerCase().indexOf(q) !== -1 ||
        p.shape.toLowerCase().indexOf(q) !== -1 || p.colors.some(function(c){return c.name.toLowerCase().indexOf(q)!==-1;});
      return matchCat && matchShape && matchGender && matchPrice && matchSearch;
    });

    if (state.sortBy === "price-asc") list.sort(function (a, b) { return a.priceUsd - b.priceUsd; });
    else if (state.sortBy === "price-desc") list.sort(function (a, b) { return b.priceUsd - a.priceUsd; });
    else if (state.sortBy === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });

    var countEl = document.getElementById("shop-results-count");
    if (countEl) countEl.textContent = list.length + " eyewear styles shown";

    var grid = document.getElementById("shop-product-grid");
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML =
        '<div class="surface-card" style="grid-column:1/-1;text-align:center;padding:26px;">' +
        '<h3 style="font-family:var(--font-heading);margin-bottom:6px;">No matching eyewear found</h3>' +
        '<p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:12px;">Try clearing your filters or search query.</p>' +
        '<button type="button" class="btn-primary" id="reset-shop-filters-btn">Reset All Filters</button></div>';
      return;
    }
    var pHtml = "";
    list.forEach(function (p) { pHtml += buildProductCardHtml(p); });
    grid.innerHTML = pHtml;
  }

  // Fit Advisor & Virtual Try-On View
  function renderFaceSilhouetteSvg(shapeId, product, colorIdx) {
    var facePath = "M84 36 C84 18, 156 18, 156 36 C164 66, 160 116, 146 142 C136 158, 104 158, 94 142 C80 116, 76 66, 84 36 Z";
    if (shapeId === "Round") facePath = "M76 42 C76 18, 164 18, 164 42 C172 78, 166 124, 148 144 C134 158, 106 158, 92 144 C74 124, 68 78, 76 42 Z";
    else if (shapeId === "Square") facePath = "M78 30 L162 30 C166 72, 165 118, 154 144 L138 154 L102 154 L86 144 C75 118, 74 72, 78 30 Z";
    else if (shapeId === "Heart") facePath = "M74 36 C74 18, 166 18, 166 36 C166 70, 154 114, 134 146 C126 158, 114 158, 106 146 C86 114, 74 70, 74 36 Z";
    else if (shapeId === "Small") facePath = "M90 42 C90 24, 150 24, 150 42 C156 72, 152 114, 140 138 C132 152, 108 152, 100 138 C88 114, 84 72, 90 42 Z";
    else if (shapeId === "Diamond") facePath = "M96 34 C103 22 137 22 144 34 C149 47 159 61 161 78 C161 96 150 116 139 137 C132 150 126 156 120 156 C114 156 108 150 101 137 C90 116 79 96 79 78 C81 61 91 47 96 34 Z";
    else if (shapeId === "Oblong") facePath = "M84 32 Q120 10 156 32 L158 114 Q154 160 120 166 Q86 160 82 114 Z";

    var frameOverlay = renderFrameSvg(product, colorIdx, null, 132);
    return (
      '<div style="position:relative;width:240px;height:184px;margin:0 auto;display:flex;align-items:center;justify-content:center;">' +
      '<svg width="240" height="184" viewBox="0 0 240 184" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="' + facePath + '" fill="rgba(215, 239, 246, 0.45)" stroke="var(--face-ink)" stroke-width="2.2"/>' +
      '<circle cx="103" cy="84" r="3.5" fill="var(--face-ink)" opacity="0.65"/>' +
      '<circle cx="137" cy="84" r="3.5" fill="var(--face-ink)" opacity="0.65"/>' +
      '<path d="M110 124 Q120 130 130 124" stroke="var(--face-ink)" stroke-width="2" stroke-linecap="round" opacity="0.5"/>' +
      '</svg>' +
      '<div style="position:absolute;top:52px;left:50%;transform:translateX(-50%);pointer-events:none;">' + frameOverlay + '</div>' +
      '</div>'
    );
  }

  function renderFitView() {
    var pillsEl = document.getElementById("fit-shape-pills");
    var tipEl = document.getElementById("fit-shape-summary");
    var stageEl = document.getElementById("tryon-studio-stage");
    var recEl = document.getElementById("fit-recommended-grid");
    if (!pillsEl || !stageEl) return;

    var frameFilter=document.getElementById('fit-frame-shape');
    var options=['All'].concat(Array.from(new Set(DATA.products.filter(function(p){return p.shape!=='Contact Lens';}).map(function(p){return p.shape;}))));
    frameFilter.innerHTML=options.map(function(shape){return '<option value="'+escapeHtml(shape)+'">'+(shape==='All'?'All shapes':escapeHtml(shape))+'</option>';}).join('');
    frameFilter.value=state.fitShape;
    document.getElementById('fit-frame-style').value=state.fitStyle;
    var candidates=fitCandidates();
    if(candidates.length&&!candidates.some(function(p){return p.id===state.tryOnProductId;})){state.tryOnProductId=candidates[0].id;state.tryOnColorIdx=0;}
    if(!candidates.length){stageEl.innerHTML='<p class="notice">No frames match these filters yet. Try another shape or choose all styles.</p>';if(recEl)recEl.innerHTML='';}
    var shapes = DATA.faceShapes || [];
    var activeObj = shapes[0];
    var pillsHtml = "";
    shapes.forEach(function (fs) {
      if (fs.id === state.activeFaceShape) activeObj = fs;
      pillsHtml += '<button type="button" class="filter-pill' + (fs.id === state.activeFaceShape ? " active" : "") + '" data-face-shape="' + escapeHtml(fs.id) + '">' + escapeHtml(fs.title) + '</button>';
    });
    pillsEl.innerHTML = pillsHtml;

    if (tipEl && activeObj) {
      tipEl.innerHTML =
        '<div style="font-size:12.5px;color:var(--text-secondary);"><strong>' + escapeHtml(activeObj.title) + ':</strong> ' + escapeHtml(activeObj.traits) + '</div>' +
        '<div style="font-size:12.5px;color:var(--brand-petrol);font-weight:600;margin-top:4px;">Stylist Note: ' + escapeHtml(activeObj.tip) + '</div>';
    }

    if(!candidates.length)return;
    var prod = getProductById(state.tryOnProductId);
    if (!prod || prod.shape === "Contact Lens") {
      prod = getProductById("bj-tr-m1");
      state.tryOnProductId = prod.id;
    }
    var cIdx = state.tryOnColorIdx || 0;
    if (!prod.colors[cIdx]) cIdx = 0;

    var swatchBtns = "";
    prod.colors.forEach(function (c, i) {
      swatchBtns += '<button type="button" class="swatch-dot' + (i === cIdx ? " active" : "") + '" style="background:' + escapeHtml(c.hex) + ';" data-tryon-color="' + i + '" title="' + escapeHtml(c.name) + '"></button>';
    });

    var frameOptions = "";
    candidates.forEach(function (item) {
      frameOptions += '<option value="' + escapeHtml(item.id) + '"' + (item.id === prod.id ? " selected" : "") + '>' + escapeHtml(item.name + " (" + item.sku + ")") + '</option>';
    });

    var isMatch=activeObj.recommendedShapes.indexOf(prod.shape)>=0;
    stageEl.innerHTML =
      '<div class="two-col-grid" style="align-items:center;">' +
      '<div style="background:var(--bg-subtle);border-radius:16px;padding:14px;text-align:center;border:1px solid var(--border-light);">' +
      '<div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">' +
      '<span>STYLE EXPLORER</span><span>Illustrative preview</span></div>' +
      renderFaceSilhouetteSvg(state.activeFaceShape, prod, cIdx) +
      '<div style="background:#FFFFFF;border-radius:10px;padding:6px;margin:8px auto 6px;max-width:170px;height:66px;display:flex;align-items:center;justify-content:center;border:1px solid #D7E5EA;">' +
      renderProductVisual(prod, cIdx, "thumb", 0) + '</div><p class="fine-print">Generic shape illustration. Not a camera try-on or measured fit.</p>' +
      '<div style="display:flex;justify-content:center;gap:8px;margin-top:6px;">' + swatchBtns + '</div>' +
      '<div style="font-size:12px;color:var(--text-secondary);margin-top:5px;">' + escapeHtml(prod.colors[cIdx].name + ' | ' + prod.shape) + '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:11px;">' +
      '<div class="fit-verdict" role="status"><strong>'+(isMatch?'This could be your perfect make.':'A different look to explore.')+'</strong><p>'+(isMatch?'This silhouette complements your selected face shape.':'Try one of the suggested shapes, or make this style your own.')+'</p><small>Style guidance only. Your comfort and preference come first.</small></div>' +
      '<div><label class="form-label" for="tryon-frame-select">Choose a frame</label><select id="tryon-frame-select" class="form-select">' + frameOptions + '</select></div>' +
      '<p class="fine-print">Explore frame shapes and colors here. Frame measurements and physical fit need confirmation before purchase.</p>' +
      '<button type="button" class="btn-primary" data-configure-id="' + escapeHtml(prod.id) + '">Configure Prescription Lenses</button>' +
      '</div></div>';

    if (recEl) {
      var recs = (DATA.products || []).filter(function (p) {
        return candidates.indexOf(p)>=0 && activeObj.recommendedShapes.indexOf(p.shape)!==-1;
      }).slice(0, 8);
      var rHtml = "";
      recs.forEach(function (p) { rHtml += buildProductCardHtml(p); });
      recEl.innerHTML = rHtml || '<p class="notice">Explore other shapes for more suggestions. Your personal style always has a place here.</p>';
    }
  }

  // Render Lab & Care View (with 1-Hour Modify/Cancel for newly placed orders)
  function renderCareView() {
    var orderSel=document.getElementById('lab-order-select');
    if(orderSel)orderSel.innerHTML=state.orders.concat([sampleOrder]).map(function(o){return '<option value="'+escapeHtml(o.orderId)+'">'+escapeHtml(o.orderId+' | '+(o.sample?'Sample order':o.customer))+'</option>';}).join('');
    renderOrderTracker();
    var corpEl = document.getElementById("care-corporate-grid");
    if (corpEl) {
      var cpHtml = "";
      (DATA.corporatePrograms || []).forEach(function (cp) {
        cpHtml +=
          '<div class="surface-card" style="display:flex;flex-direction:column;gap:6px;">' +
          '<span style="font-size:10.5px;font-weight:700;color:var(--brand-cyan);">' + escapeHtml(cp.highlight) + '</span>' +
          '<h4 style="font-family:var(--font-heading);font-size:14.5px;">' + escapeHtml(cp.title) + '</h4>' +
          '<p style="font-size:12px;color:var(--text-secondary);flex:1;">' + escapeHtml(cp.desc) + '</p>' +
          '<button type="button" class="btn-secondary" style="align-self:flex-start;padding:7px 11px;font-size:11.5px;" data-corp-inquire="' + escapeHtml(cp.title) + '">Request Corporate Kit</button>' +
          '</div>';
      });
      corpEl.innerHTML = cpHtml;
    }

    var centersEl = document.getElementById("authorized-centers-list");
    if (centersEl) {
      var ctHtml = "";
      (DATA.authorizedCenters || []).forEach(function (c) {
        ctHtml +=
          '<div class="surface-card" style="display:flex;flex-direction:column;gap:5px;">' +
          '<div style="font-size:11px;font-weight:700;color:var(--brand-cyan);">' + escapeHtml(c.city) + '</div>' +
          '<h4 style="font-family:var(--font-heading);font-size:14.5px;">' + escapeHtml(c.name) + '</h4>' +
          '<div style="font-size:12px;color:var(--text-secondary);">' + escapeHtml(c.address) + '</div>' +
          '<div style="font-size:11.5px;color:var(--text-muted);">Services: ' + escapeHtml(c.services) + '</div>' +
          '<div style="font-size:11.5px;font-weight:600;">' + escapeHtml(c.hours) + '</div>' +
          '<button type="button" class="btn-primary" style="align-self:flex-start;margin-top:4px;padding:7px 12px;font-size:11.5px;" data-book-center="' + escapeHtml(c.id) + '">Book Eye Exam</button>' +
          '</div>';
      });
      centersEl.innerHTML = ctHtml;
    }

    var guidesEl = document.getElementById("care-guides-list");
    if (guidesEl) {
      var gHtml = "";
      (DATA.opticalGuides || []).forEach(function (g) {
        gHtml +=
          '<div class="surface-card" style="display:flex;flex-direction:column;gap:5px;">' +
          '<div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:700;color:var(--brand-cyan);"><span>' + escapeHtml(g.tag) + '</span><span>' + escapeHtml(g.readTime) + '</span></div>' +
          '<h4 style="font-family:var(--font-heading);font-size:14.5px;">' + escapeHtml(g.title) + '</h4>' +
          '<p style="font-size:12px;color:var(--text-secondary);">' + escapeHtml(g.summary) + '</p>' +
          '<button type="button" class="btn-secondary" style="align-self:flex-start;margin-top:3px;padding:6px 11px;font-size:11.5px;" data-read-guide="' + escapeHtml(g.id) + '">Open Guide</button>' +
          '</div>';
      });
      guidesEl.innerHTML = gHtml;
    }
  }

  // Render Profile View
  function renderProfileView() {
    applyMotionPreference();
    var nameEl = document.getElementById("profile-display-name");
    var emailEl = document.getElementById("profile-display-email");
    var avatarEl = document.getElementById("profile-initials");
    var displayName = (state.session && state.session.name) ? state.session.name : "Guest";
    var email = (state.session && state.session.email) ? state.session.email : "demo@lensmake.com";

    if (nameEl) nameEl.textContent = displayName;
    if (emailEl) emailEl.textContent = email;
    if (avatarEl) {
      var parts = displayName.trim().split(/\s+/);
      avatarEl.textContent = ((parts[0] ? parts[0][0] : "L") + (parts[1] ? parts[1][0] : "M")).toUpperCase();
    }

    renderRequests();
    var mem = getMembershipObj();
    var loySummary = document.getElementById("profile-loyalty-summary");
    if (loySummary) {
      loySummary.textContent = "Demo tier: " + mem.name + " (" + mem.discountPct + "% Off, " + mem.pointsMultiplier + "x Points) | Balance: " + state.loyaltyPoints + " pts";
    }
    var tiersEl = document.getElementById("profile-membership-tiers");
    if (tiersEl) {
      var tHtml = "";
      (DATA.membershipTiers || []).forEach(function (tier) {
        var isActive = tier.id === state.membershipTier;
        var perksHtml = "";
        (tier.perks || []).forEach(function (pk) {
          perksHtml += '<li style="margin-bottom:4px;font-size:11.5px;color:var(--text-secondary);">' + escapeHtml(pk) + '</li>';
        });
        tHtml +=
          '<div class="membership-card" data-tier="' + escapeHtml(tier.id) + '" data-selected="' + isActive + '" style="padding:12px;border-radius:14px;border:1.5px solid ' + (isActive ? "var(--brand-gold)" : "var(--border-light)") + ';background:' + (isActive ? "var(--brand-gold-soft)" : "var(--bg-subtle)") + ';display:flex;flex-direction:column;gap:6px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="font-family:var(--font-heading);font-size:14px;">' + escapeHtml(tier.name) + '</strong><span style="font-size:11px;font-weight:700;color:var(--brand-petrol);">' + (tier.priceUsd ? formatMoney(tier.priceUsd) + "/yr" : "Free") + '</span></div>' +
          '<ul style="padding-left:15px;flex:1;">' + perksHtml + '</ul>' +
          '<button type="button" class="' + (isActive ? "btn-gold" : "btn-secondary") + '" style="padding:7px 10px;font-size:11.5px;" data-select-tier="' + escapeHtml(tier.id) + '">' + (isActive ? "Selected preview" : "Preview " + tier.name) + '</button>' +
          '</div>';
      });
      tiersEl.innerHTML = tHtml;
    }

    ["odSph", "odCyl", "odAxis", "osSph", "osCyl", "osAxis", "pd"].forEach(function (key) {
      var inp = document.getElementById("profile-rx-" + key);
      if (inp) inp.value = state.savedRx[key] || "";
    });
    var photoStatus = document.getElementById("profile-rx-photo-status");
    if (photoStatus) photoStatus.innerHTML = state.attachment ? escapeHtml(state.attachment.name)+'<div class="modal-actions"><button class="btn-secondary" id="rx-preview-btn">View file</button><button class="text-button" id="rx-remove-btn">Remove</button></div>' : "No prescription file saved on this device.";
    var remBox = document.getElementById("profile-rx-reminder");
    if (remBox) remBox.checked = !!state.savedRx.reminderEnabled;

    var wishEl = document.getElementById("profile-wishlist-grid");
    if (wishEl) {
      if (!state.wishlist.length) {
        wishEl.innerHTML = '<div class="surface-card" style="grid-column:1/-1;font-size:12.5px;color:var(--text-secondary);">No saved eyewear yet. Tap the heart icon on any frame to save it here.</div>';
      } else {
        var wHtml = "";
        state.wishlist.forEach(function (id) {
          var p = getProductById(id);
          if (p) wHtml += buildProductCardHtml(p);
        });
        wishEl.innerHTML = wHtml;
      }
    }

    var bookingsEl = document.getElementById("profile-bookings-list");
    if (bookingsEl) {
      if (!state.bookings.length) {
        bookingsEl.innerHTML = '<div style="font-size:12.5px;color:var(--text-secondary);">No eye exam requests saved yet.</div>';
      } else {
        var bHtml = "";
        state.bookings.forEach(function (b) {
          bHtml += '<div style="padding:9px 11px;border-radius:10px;background:var(--bg-subtle);border:1px solid var(--border-light);font-size:12.5px;margin-bottom:7px;"><strong>' + escapeHtml(b.centerName) + '</strong><div style="color:var(--text-secondary);font-size:11.5px;">' + escapeHtml(b.date + " at " + b.slot + " | " + b.examType) + '</div><span class="status-label">' + escapeHtml(b.status || 'Legacy demo request') + '</span>' + (b.id && b.status !== 'cancelled' ? '<button class="text-button" data-booking-cancel="'+escapeHtml(b.id)+'">Cancel request</button>' : '') + '</div>';
        });
        bookingsEl.innerHTML = bHtml;
      }
    }
  }

  // Modal Engine
  function openModal(title, bodyHtml) {
    if (state.previewUrl) {URL.revokeObjectURL(state.previewUrl);state.previewUrl=null;}
    var backdrop = document.getElementById('app-modal-backdrop');
    if (!backdrop.classList.contains('open')) state.returnFocus = document.activeElement;
    document.getElementById('app-modal-title').textContent = title;
    document.getElementById('app-modal-body').innerHTML = bodyHtml;
    backdrop.classList.add('open');backdrop.setAttribute('aria-hidden','false');
    scheduleHeroRotation();
    document.querySelector('.app-shell').inert = true;
    document.getElementById('app-modal-body').scrollTop = 0;
    document.getElementById('app-modal-close').focus();
  }

  function closeModal() {
    var backdrop = document.getElementById('app-modal-backdrop');
    if (backdrop) {backdrop.classList.remove('open');backdrop.setAttribute('aria-hidden','true');}
    document.querySelector('.app-shell').inert = false;
    if (state.previewUrl) {URL.revokeObjectURL(state.previewUrl);state.previewUrl=null;}
    if (state.returnFocus && document.contains(state.returnFocus)) state.returnFocus.focus();
    scheduleHeroRotation();
  }

  function openCompareModal() {
    if (state.compareIds.length < 2) {
      showToast("Select 2 frames using +Cmp to compare side by side.");
      return;
    }
    var p1 = getProductById(state.compareIds[0]);
    var p2 = getProductById(state.compareIds[1]);
    if (!p1 || !p2) return;

    var rows = [
      ["Price", formatMoney(p1.priceUsd), formatMoney(p2.priceUsd)],
      ["Model Code", p1.sku, p2.sku],
      ["Shape", p1.shape, p2.shape],
      ["Measurements", "Not verified", "Not verified"],
      ["Color Variants", String(p1.colors.length), String(p2.colors.length)],
      ["Best Face Shapes", (p1.faceShapes || []).join(", "), (p2.faceShapes || []).join(", ")]
    ];
    var trHtml = "";
    rows.forEach(function (r) {
      trHtml += '<tr><td style="padding:8px;border-bottom:1px solid var(--border-light);font-weight:700;font-size:11.5px;color:var(--text-muted);">' + escapeHtml(r[0]) + '</td><td style="padding:8px;border-bottom:1px solid var(--border-light);font-size:12px;">' + escapeHtml(r[1]) + '</td><td style="padding:8px;border-bottom:1px solid var(--border-light);font-size:12px;">' + escapeHtml(r[2]) + '</td></tr>';
    });

    var body =
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">' +
      '<div style="text-align:center;background:#FFFFFF;padding:10px;border-radius:12px;border:1px solid #D7E5EA;"><div style="height:82px;display:flex;align-items:center;justify-content:center;">' + renderProductVisual(p1, state.activeColors[p1.id] || 0, "thumb", 0) + '</div><div style="font-weight:700;font-size:12px;color:#032B34;margin-top:4px;">' + escapeHtml(p1.name) + '</div></div>' +
      '<div style="text-align:center;background:#FFFFFF;padding:10px;border-radius:12px;border:1px solid #D7E5EA;"><div style="height:82px;display:flex;align-items:center;justify-content:center;">' + renderProductVisual(p2, state.activeColors[p2.id] || 0, "thumb", 0) + '</div><div style="font-weight:700;font-size:12px;color:#032B34;margin-top:4px;">' + escapeHtml(p2.name) + '</div></div>' +
      '</div><table style="width:100%;border-collapse:collapse;margin-bottom:14px;">' + trHtml + '</table>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
      '<button type="button" class="btn-primary" data-configure-id="' + escapeHtml(p1.id) + '">Configure Left</button>' +
      '<button type="button" class="btn-primary" data-configure-id="' + escapeHtml(p2.id) + '">Configure Right</button></div>';
    openModal("Side-by-Side Frame Comparison", body);
  }

  // 4-Step Prescription & Lens Customizer Modal
  function openLensCustomizer(productId) {
    var prod = getProductById(productId);
    if (!prod) return;
    var colorIdx = state.activeColors[prod.id] || 0;
    state.customizer = {
      productId: prod.id,
      colorIdx: colorIdx,
      step: 1,
      usageId: prod.category === "Sunglasses" ? "non_rx" : "single_vision",
      rx: Object.assign({}, state.savedRx),
      indexId: "1.56",
      attachment: state.attachment,
      coatingId: prod.category === "Sunglasses" ? "polarized_sun" : "clear_ar"
    };
    renderCustomizerModal();
  }


  function renderCustomizerModal() {
    var c = state.customizer;
    if (!c) return;
    var prod = getProductById(c.productId);
    var cfg = DATA.lensConfigurator;

    var usageObj = cfg.usages.filter(function (u) { return u.id === c.usageId; })[0] || cfg.usages[0];
    var indexObj = cfg.indices.filter(function (ix) { return ix.id === c.indexId; })[0] || cfg.indices[0];
    var coatObj = cfg.coatings.filter(function (ct) { return ct.id === c.coatingId; })[0] || cfg.coatings[0];

    var isContact = prod.category === "Contact Lenses";
    var totalUsd = prod.priceUsd + (isContact ? 0 : (usageObj.addUsd + indexObj.addUsd + coatObj.addUsd));
    var installmentUsd = totalUsd / 2;

    var previewHtml =
      '<div style="display:flex;align-items:center;gap:12px;background:var(--bg-subtle);padding:10px 12px;border-radius:14px;margin-bottom:12px;flex-wrap:wrap;">' +
      '<div style="width:110px;height:68px;background:#FFFFFF;border-radius:10px;padding:6px;display:flex;align-items:center;justify-content:center;border:1px solid #D7E5EA;flex-shrink:0;">' +
      renderProductVisual(prod, c.colorIdx, "thumb", 0) + '</div>' +
      '<div style="flex:1;min-width:170px;">' +
      '<div style="font-size:10.5px;color:var(--brand-cyan);font-weight:700;">' + escapeHtml(prod.sku) + ' | ' + escapeHtml(prod.colors[c.colorIdx].name) + '</div>' +
      '<div style="font-family:var(--font-heading);font-weight:700;font-size:14.5px;">' + escapeHtml(prod.name) + '</div>' +
      '<div class="tabular-num" style="font-size:14.5px;font-weight:800;color:var(--brand-petrol);margin-top:3px;">Total: ' + escapeHtml(formatMoney(totalUsd)) + ' <span style="font-size:11px;color:var(--text-muted);font-weight:600;">(2x ' + escapeHtml(formatMoney(installmentUsd)) + ')</span></div>' +
      '</div></div>';

    if (isContact) {renderContactCustomizer();return;}

    var stepsBar = '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:12px;">';
    ["1. Usage", "2. Rx", "3. Index", "4. Coat"].forEach(function (lbl, idx) {
      var sNum = idx + 1;
      var active = c.step === sNum;
      stepsBar += '<button type="button" data-cust-step="' + sNum + '" style="padding:6px 4px;border-radius:9px;border:1.5px solid ' + (active ? "var(--brand-gold)" : "var(--border-light)") + ';background:' + (active ? "#033540" : "var(--bg-subtle)") + ';color:' + (active ? "#FFFFFF" : "var(--text-secondary)") + ';font-size:11px;font-weight:700;cursor:pointer;">' + lbl + '</button>';
    });
    stepsBar += '</div>';

    var stepContent = "";
    if (c.step === 1) {
      var colorSwatches = "";
      prod.colors.forEach(function (col, i) {
        colorSwatches += '<button type="button" class="filter-pill' + (i === c.colorIdx ? " active" : "") + '" data-cust-color="' + i + '">' + escapeHtml(col.name) + '</button>';
      });
      var usageCards = "";
      cfg.usages.forEach(function (u) {
        var sel = c.usageId === u.id;
        usageCards +=
          '<button type="button" data-cust-usage="' + u.id + '" style="text-align:left;padding:10px 12px;border-radius:11px;border:1.5px solid ' + (sel ? "var(--brand-gold)" : "var(--border-light)") + ';background:' + (sel ? "var(--brand-gold-soft)" : "var(--bg-surface)") + ';color:var(--text-primary);cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<div><div style="font-weight:700;font-size:13px;">' + escapeHtml(u.title) + '</div><div style="font-size:11.5px;color:var(--text-secondary);">' + escapeHtml(u.desc) + '</div></div>' +
          '<span class="tabular-num" style="font-size:11.5px;font-weight:700;color:var(--brand-petrol);">' + (u.addUsd ? "+" + formatMoney(u.addUsd) : "Free") + '</span></button>';
      });
      stepContent = '<div style="display:flex;flex-direction:column;gap:10px;"><div><label class="form-label">Frame Colorway</label><div style="display:flex;gap:7px;flex-wrap:wrap;">' + colorSwatches + '</div></div><div><label class="form-label">Lens Usage</label><div style="display:flex;flex-direction:column;gap:7px;">' + usageCards + '</div></div></div>';
    } else if (c.step === 2) {
      if (c.usageId === "non_rx") {
        stepContent = '<div class="surface-card" style="font-size:12.5px;color:var(--text-secondary);">Non-Prescription (Plano 0.00) selected. Proceed to select your optical index and protective coating.</div>';
      } else {
        stepContent =
          '<div style="display:flex;flex-direction:column;gap:10px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
          '<span style="font-size:12px;color:var(--text-secondary);">Enter OD/OS values. An attachment can accompany your configuration.</span>' +
          '<button type="button" class="btn-secondary" style="padding:5px 10px;font-size:11px;" id="cust-load-saved-rx">Load Saved Rx</button></div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;">' +
          '<div><label class="form-label">OD Sph</label><input class="form-input" id="cust-odSph" value="' + escapeHtml(c.rx.odSph) + '" /></div>' +
          '<div><label class="form-label">OD Cyl</label><input class="form-input" id="cust-odCyl" value="' + escapeHtml(c.rx.odCyl) + '" /></div>' +
          '<div><label class="form-label">OD Axis</label><input class="form-input" id="cust-odAxis" value="' + escapeHtml(c.rx.odAxis) + '" /></div>' +
          '<div><label class="form-label">OS Sph</label><input class="form-input" id="cust-osSph" value="' + escapeHtml(c.rx.osSph) + '" /></div>' +
          '<div><label class="form-label">OS Cyl</label><input class="form-input" id="cust-osCyl" value="' + escapeHtml(c.rx.osCyl) + '" /></div>' +
          '<div><label class="form-label">OS Axis</label><input class="form-input" id="cust-osAxis" value="' + escapeHtml(c.rx.osAxis) + '" /></div>' +
          '</div>' +
          '<div class="two-col-grid">' +
          '<div><label class="form-label">PD (mm)</label><input class="form-input" id="cust-pd" value="' + escapeHtml(c.rx.pd) + '" /></div>' +
          '<div><label class="form-label">Upload Rx Photo (Optional)</label><input id="cust-rx-file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" style="font-size:11.5px;padding-top:6px;" /></div>' +
          '</div>' +
          '<p id="cust-attachment-status" class="fine-print">' + (c.attachment ? 'Attached: ' + escapeHtml(c.attachment.name) : 'Optional JPG, PNG, WebP or PDF, up to 5 MB. Saved only on this device.') + '</p>' +
          '</div>';
      }
    } else if (c.step === 3) {
      var maxSph = Math.max(Math.abs(parseFloat(c.rx.odSph) || 0), Math.abs(parseFloat(c.rx.osSph) || 0));
      var barsHtml = "";
      cfg.indices.forEach(function (ix) {
        var active = c.indexId === ix.id;
        barsHtml +=
          '<button type="button" aria-pressed="' + active + '" class="thickness-col' + (active ? " active" : "") + '" data-cust-index="' + ix.id + '">' +
          '<div class="lens-profile-illustration"><svg viewBox="0 0 100 70" aria-hidden="true"><path d="M' + (50-18*ix.thicknessFactor) + ' 7 Q46 35 ' + (50-18*ix.thicknessFactor) + ' 63 L' + (50+18*ix.thicknessFactor) + ' 63 Q54 35 ' + (50+18*ix.thicknessFactor) + ' 7 Z"/><path class="lens-axis" d="M8 35h84"/></svg></div>' +
          '<div style="font-weight:800;font-size:12.5px;">' + ix.id + '</div>' +
          '<div class="tabular-num" style="font-size:10.5px;color:var(--brand-cyan);font-weight:700;">' + ({'1.56':'Standard','1.61':'Slim','1.67':'Extra slim','1.74':'Ultra slim'}[ix.id]) + '</div>' +
          '<div style="font-size:10px;color:var(--text-muted);">' + (ix.addUsd ? "+" + formatMoney(ix.addUsd) : "Included") + '</div></button>';
      });
      stepContent =
        '<div class="thickness-stage"><p class="fine-print">Illustration only. Actual thickness depends on the full prescription, frame and lens design.</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;"><strong style="font-size:12.5px;">Lens profile comparison</strong><span style="font-size:11px;color:var(--brand-petrol);font-weight:700;">Max Sph: ' + maxSph.toFixed(2) + ' D</span></div>' +
        '<div class="thickness-bars">' + barsHtml + '</div>' +
        '<div style="font-size:12px;color:var(--text-secondary);"><strong>' + escapeHtml(indexObj.label) + ' (' + escapeHtml(indexObj.tag) + '):</strong> ' + escapeHtml(indexObj.desc) + '</div></div>';
    } else if (c.step === 4) {
      var coatCards = "";
      cfg.coatings.forEach(function (ct) {
        var sel = c.coatingId === ct.id;
        coatCards +=
          '<button type="button" class="coating-choice" aria-pressed="' + sel + '" data-cust-coating="' + ct.id + '" style="text-align:left;padding:10px 12px;border-radius:11px;border:1.5px solid ' + (sel ? "var(--brand-gold)" : "var(--border-light)") + ';background:' + (sel ? "var(--brand-gold-soft)" : "var(--bg-surface)") + ';color:var(--text-primary);cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          coatingIcon(ct.id) + '<div class="coating-copy"><div style="font-weight:700;font-size:13px;">' + escapeHtml(ct.label) + '</div><div style="font-size:11.5px;color:var(--text-secondary);">' + escapeHtml(ct.desc) + '</div></div>' +
          '<span class="tabular-num" style="font-size:11.5px;font-weight:700;color:var(--brand-petrol);">' + (ct.addUsd ? "+" + formatMoney(ct.addUsd) : "Free") + '</span></button>';
      });
      stepContent = coatingPreview(c.coatingId) + '<div style="display:flex;flex-direction:column;gap:7px;">' + coatCards + '</div>';
    }

    var navFooter =
      '<div style="display:flex;justify-content:space-between;gap:10px;margin-top:14px;padding-top:10px;border-top:1px solid var(--border-light);">' +
      (c.step > 1 ? '<button type="button" class="btn-secondary" id="cust-prev-btn">Back</button>' : '<span></span>') +
      (c.step < 4 ? '<button type="button" class="btn-primary" id="cust-next-btn">Next Step</button>' : '<button type="button" class="btn-gold" id="cust-add-cart-btn">Add to Bag - ' + escapeHtml(formatMoney(totalUsd)) + '</button>') +
      '</div>';

    openModal("Prescription & Lens Customizer", previewHtml + stepsBar + stepContent + navFooter);
  }

  function syncCustomizerRxInputs() {
    if (!state.customizer) return;
    ["odSph", "odCyl", "odAxis", "osSph", "osCyl", "osAxis", "pd"].forEach(function (k) {
      var el = document.getElementById("cust-" + k);
      if (el) state.customizer.rx[k] = el.value.trim();
    });
  }

  function addCustomizedItemToCart() {
    var c = state.customizer;
    if (!c) return;
    if (c.uploadsPending) return showToast('Please wait for the prescription file to finish saving.');
    syncCustomizerRxInputs();
    var prod = getProductById(c.productId);
    var cfg = DATA.lensConfigurator;
    var isContact = prod.category === "Contact Lenses";
    var usageObj = cfg.usages.filter(function (u) { return u.id === c.usageId; })[0] || cfg.usages[0];
    var indexObj = cfg.indices.filter(function (ix) { return ix.id === c.indexId; })[0] || cfg.indices[0];
    var coatObj = cfg.coatings.filter(function (ct) { return ct.id === c.coatingId; })[0] || cfg.coatings[0];

    if (c.usageId !== "non_rx") {var errors=Commerce.validateRx(c.rx,isContact);if(errors.length){showToast(errors[0]);c.step=2;renderCustomizerModal();return;}}
    var unitUsd = prod.priceUsd + (isContact ? 0 : (usageObj.addUsd + indexObj.addUsd + coatObj.addUsd));
    var colorName = prod.colors[c.colorIdx] ? prod.colors[c.colorIdx].name : "Standard";
    var rxLine = isContact
      ? ("OD " + c.rx.odSph + " | OS " + c.rx.osSph + " | " + prod.dimensions)
      : (c.usageId === "non_rx" ? "Plano (0.00)" : ("OD " + c.rx.odSph + "/" + c.rx.odCyl + "x" + c.rx.odAxis + " | OS " + c.rx.osSph + "/" + c.rx.osCyl + "x" + c.rx.osAxis + " | PD " + c.rx.pd + "mm"));

    state.cart.push({
      cartKey: prod.id + "_" + Date.now(),
      productId: prod.id,
      name: prod.name,
      colorName: colorName,
      colorIdx: c.colorIdx,
      lensSummary: isContact ? "Contact Lens Pack" : (indexObj.label + " | " + coatObj.label),
      rxSummary: rxLine,
      rx: JSON.parse(JSON.stringify(c.rx)), usageId:c.usageId, attachment:c.attachment||null,
      breakdown:{frame:prod.priceUsd,usage:usageObj.addUsd,index:indexObj.addUsd,coating:coatObj.addUsd},
      unitUsd: Commerce.money(unitUsd),
      qty: 1
    });
    persistState();
    updateHeaderBadges();
    closeModal();
    showToast("Added " + prod.name + " to your bag.");
  }

  // Cart Modal
  function openCartModal() {
    if (!state.cart.length) { openModal('Your bag', '<div class="empty-state"><h3>Your next pair is waiting</h3><p>Choose a frame or contact lens to get started.</p><button class="btn-primary" id="cart-go-shop-btn">Explore the collection</button></div>'); return; }
    var rows = state.cart.map(function (item, i) {
      var p = getProductById(item.productId);
      return '<article class="bag-item"><div class="bag-photo">' + renderProductVisual(p,item.colorIdx,'thumb',0) + '</div><div class="bag-copy"><strong>' + escapeHtml(item.name) + '</strong><p>' + escapeHtml(item.colorName + ' | ' + item.lensSummary) + '</p><p>' + escapeHtml(item.rxSummary) + '</p><strong>' + escapeHtml(formatMoney(item.unitUsd * item.qty)) + '</strong><div class="quantity-controls"><button class="btn-secondary" data-cart-dec="' + i + '" aria-label="Decrease quantity">-</button><span>' + item.qty + '</span><button class="btn-secondary" data-cart-inc="' + i + '" aria-label="Increase quantity">+</button><button class="text-button" data-cart-del="' + i + '">Remove</button></div></div></article>';
    }).join('');
    openModal('Your bag (' + state.cart.reduce(function (n,i) {return n+i.qty;},0) + ')', rows + '<div class="promo-form"><label class="sr-only" for="cart-promo-input">Promo code</label><input id="cart-promo-input" class="form-input" placeholder="Demo code: LENS15" value="' + (state.promoApplied ? 'LENS15' : '') + '"><button class="btn-secondary" id="cart-apply-promo-btn">Apply</button>' + (state.promoApplied ? '<button class="text-button" id="promo-remove">Remove</button>' : '') + '</div>' + priceSummary() + '<p class="fine-print">Prices and currency conversions are demonstration values. No payment is collected.</p><div class="modal-actions sticky-actions"><button class="btn-gold" id="cart-place-order-btn">Continue to checkout</button></div>');
  }

  function placeDemoOrder() {
    if (!state.checkout || !state.cart.length) return;
    var errs = window.LensmakeCommerce.validateAddress(state.checkout);
    if (errs.length) {showToast(errs[0]); return;}
    var confirmation = document.getElementById('checkout-consent');
    if (!confirmation || !confirmation.checked) {showToast('Confirm that this is a demo order.'); return;}
    var order = window.LensmakeCommerce.createOrder(state.cart,getMembershipObj(),state.promoApplied,state.checkout,getCurrency(),Date.now(),newId('LM'));
    state.orders.unshift(order); state.loyaltyPoints += order.pointsEarned; state.activeOrderId = order.orderId;
    state.cart = []; state.promoApplied = false; state.checkout = null;
    persistState(); updateHeaderBadges(); switchView('care');
    openModal('Your demo order is saved','<div class="order-success"><div class="success-mark">' + iconCheck() + '</div><p class="eyebrow">' + escapeHtml(order.orderId) + '</p><h2>A clearer day starts here.</h2><p>Your configuration is saved on this device. No payment was taken and nothing has been sent to Lensmake.</p></div><div class="modal-actions"><button class="btn-primary" id="order-view-tracker">View order</button><button class="btn-secondary" data-print-order="' + order.orderId + '">Print receipt</button></div>');
  }

  function printOrderReceipt(orderId) {
    var order = state.orders.filter(function (o) {return o.orderId === orderId;})[0];
    if (!order) return;
    var curr = order.currency || getCurrency();
    var money = function (n) {return escapeHtml(curr.code + ' ' + (n * curr.rate).toFixed(2));};
    var items = order.items || [{name:order.itemName,qty:1,colorName:order.variant,lensSummary:'Legacy V4 configuration',rxSummary:order.rxSummary,unitUsd:order.totalUsd}];
    var html = '<div class="receipt"><header><img src="Logo-Brandkit/logos/light/lensmake-horizontal.svg" alt="Lensmake"><div><h1>Demo order receipt</h1><p>' + escapeHtml(order.orderId) + '</p></div></header><p>No payment taken. Not an invoice or a verified prescription.</p><p><strong>' + escapeHtml(order.customer) + '</strong> | ' + escapeHtml(order.placedDate) + ' | Status: ' + escapeHtml(order.status || 'Demo') + '</p>';
    items.forEach(function (i) {
      html += '<section class="receipt-item"><h2>' + escapeHtml(i.name) + '</h2><p>' + escapeHtml(i.colorName + ' | ' + i.lensSummary) + '</p><p>Quantity: ' + i.qty + ' | ' + money(i.unitUsd * i.qty) + '</p><p>' + escapeHtml(i.rxSummary) + '</p>';
      if (i.rx && i.usageId !== 'non_rx') {
        html += '<table><thead><tr><th>Eye</th><th>Sphere</th><th>Cylinder</th><th>Axis</th><th>PD</th></tr></thead><tbody>';
        (i.eye ? [i.eye] : ['od','os']).forEach(function (e) {html += '<tr><td>' + e.toUpperCase() + '</td><td>' + escapeHtml(i.rx[e+'Sph']) + '</td><td>' + escapeHtml(i.eye ? '-' : i.rx[e+'Cyl']) + '</td><td>' + escapeHtml(i.eye ? '-' : i.rx[e+'Axis']) + '</td><td>' + escapeHtml(i.eye ? '-' : i.rx.pd) + '</td></tr>';});
        html += '</tbody></table>';
      }
      if (i.attachment) html += '<p>Attached: ' + escapeHtml(i.attachment.name) + '</p>';
      html += '</section>';
    });
    if (order.checkout) html += '<h2>Delivery details</h2><p>' + escapeHtml([order.checkout.address,order.checkout.city,order.checkout.region,order.checkout.postal,order.checkout.country].join(', ')) + '</p><p>Payment preview: ' + escapeHtml(order.checkout.payment) + '</p>';
    if (order.pricing) html += '<p>Subtotal: ' + money(order.pricing.subtotal) + ' | Membership: -' + money(order.pricing.memberSavings) + ' | Promotion: -' + money(order.pricing.promoSavings) + '</p>';
    html += '<h2>Demo total: ' + money(order.totalUsd) + '</h2><p>Saved currency conversion at the time of this order.</p></div>';
    document.getElementById('standalone-print-mount').innerHTML=html;
    if(window.LensmakePreview&&window.LensmakePreview.printReceipt)window.LensmakePreview.printReceipt();
    else window.print();
  }

  function openEyesForAllModal(mode) { openRequestForm(mode === 'donate' ? 'Frame donation' : 'Eyes for All application', mode); }

  function openWarrantyModal() { openRequestForm('Warranty / return request','warranty'); }

  function openCorporateModal(programTitle) { openRequestForm('Corporate inquiry','corporate',programTitle); }

  function openBookExamModal(centerId) {
    var center = DATA.authorizedCenters.filter(function(c) {return c.id === centerId;})[0];
    if (!center) return;
    state.bookingCenter = center;
    var tomorrow = new Date();tomorrow.setDate(tomorrow.getDate()+1);
    openModal('Request an eye exam', '<form id="booking-form" class="form-stack"><p class="notice">Demo request only. This does not reserve a real appointment.</p><h3>' + escapeHtml(center.name) + '</h3>' + field('exam-name','Your name',(state.session || {}).name,'text') + field('exam-email','Email',(state.session || {}).email,'email') + '<label class="form-label" for="exam-type">Exam type</label><select id="exam-type" class="form-select"><option>Eye examination</option><option>Contact lens fitting</option><option>Prescription review</option></select><div class="two-col-grid">' + field('exam-date','Preferred date',localDate(tomorrow),'date','min="'+localDate(tomorrow)+'"') + '<div><label class="form-label" for="exam-slot">Preferred time</label><select id="exam-slot" class="form-select"><option>10:30 AM</option><option>01:00 PM</option><option>03:30 PM</option><option>05:30 PM</option></select></div></div><p class="fine-print">Time is local to the selected center. Availability is not connected.</p><button type="submit" class="btn-gold">Save demo request</button></form>');
  }

  function openGuideModal(guideId) {
    var g = (DATA.opticalGuides || []).filter(function (item) { return item.id === guideId; })[0];
    if (!g) return;
    var bullets = "";
    (g.takeaways || []).forEach(function (t) { bullets += '<li style="margin-bottom:7px;color:var(--text-secondary);font-size:13px;">' + escapeHtml(t) + '</li>'; });
    openModal(g.title, '<div style="font-size:11px;color:var(--brand-cyan);font-weight:700;margin-bottom:6px;">' + escapeHtml(g.tag + " | " + g.readTime) + '</div><p style="font-size:13px;margin-bottom:12px;">' + escapeHtml(g.summary) + '</p><ul style="padding-left:18px;margin-bottom:14px;">' + bullets + '</ul><button type="button" class="btn-primary" id="guide-shop-cta">Explore Matching Eyewear</button>');
  }

  function switchView(viewName, fromHistory) {
    if (["home","shop","fit","care","profile"].indexOf(viewName) === -1) viewName="home";
    if (!fromHistory && state.activeView !== viewName) history.pushState({view:viewName}, "", "#"+viewName);
    if(document.getElementById("app-modal-backdrop").classList.contains("open"))closeModal();
    state.activeView = viewName;
    closeCurrencyPopover();
    document.querySelectorAll(".app-view").forEach(function (v) { v.classList.toggle("active", v.id === "view-" + viewName); });
    document.querySelectorAll(".bottom-nav-btn").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-nav") === viewName); });
    var viewport = document.getElementById("screen-viewport");
    if (viewport) viewport.scrollTop = 0;

    if (viewName === "home") renderHomeView();
    if (viewName === "shop") renderShopView();
    if (viewName === "fit") renderFitView();
    if (viewName === "care") renderCareView();
    if (viewName === "profile") renderProfileView();
    updateAnimationActivity();
  }

  function rerenderActiveView() {
    if(state.activeView === "home")renderHomeView();
    if (state.activeView === "shop") renderShopView();
    if (state.activeView === "fit") renderFitView();
    if (state.activeView === "care") renderCareView();
    if (state.activeView === "profile") renderProfileView();
  }

  function bootSplashAndAuth() {
    var splash = document.getElementById("splash-overlay");
    var fill = document.getElementById("splash-bar-fill");
    var auth = document.getElementById("auth-overlay");
    document.querySelector(".app-shell").inert=true;
    if (splash) splash.classList.add("visible");
    setTimeout(function () { if (fill) fill.style.transform = "scaleX(1)"; }, 50);
    setTimeout(function () {
      state.startupComplete=true;
      if(state.session)document.querySelector(".app-shell").inert=false;
      if (!state.session && auth) {auth.classList.add("visible");document.querySelector(".app-shell").inert=true;document.getElementById("auth-name").focus();}
      document.documentElement.setAttribute("data-booting","false");
      if(splash)splash.classList.remove("visible");
      updateAnimationActivity();
    }, 2000);
  }

  function newId(prefix) {
    return prefix + '-' + new Date().getFullYear() + '-' + (window.crypto && crypto.randomUUID ? crypto.randomUUID().slice(0,8) : Date.now().toString(36) + Math.random().toString(36).slice(2,6)).toUpperCase();
  }
  function localDate(d) {return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  function iconCheck() { return '<svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4 10-10"/></svg>'; }
  function field(id,label,value,type,extra) { return '<div><label class="form-label" for="'+id+'">'+label+'</label><input class="form-input" id="'+id+'" type="'+(type||'text')+'" value="'+escapeHtml(value||'')+'" required maxlength="180" '+(extra||'')+'></div>'; }
  function value(id) {var e=document.getElementById(id);return e ? e.value.trim() : '';}
  function priceSummary() {
    var t = window.LensmakeCommerce.totals(state.cart,getMembershipObj(),state.promoApplied);
    return '<div class="price-summary"><div><span>Items</span><strong>'+escapeHtml(formatMoney(t.subtotal))+'</strong></div><div><span>Membership preview</span><strong>-'+escapeHtml(formatMoney(t.memberSavings))+'</strong></div><div><span>Promotion</span><strong>-'+escapeHtml(formatMoney(t.promoSavings))+'</strong></div><div><span>Standard delivery (demo)</span><strong>Included</strong></div><div class="summary-total"><span>Demo total</span><strong>'+escapeHtml(formatMoney(t.total))+'</strong></div></div>';
  }
  function openCheckout(step) {
    if (!state.cart.length) return openCartModal();
    state.checkoutStep=step;
    if (!state.checkout) state.checkout={name:(state.session||{}).name||'',email:(state.session||{}).email||'',phone:'',address:'',city:'',region:'',postal:'',country:'United States',payment:'Card preview'};
    var c=state.checkout;
    var body='<div class="checkout-steps">'+['Delivery','Payment','Review'].map(function(x,i){return '<span class="'+(i+1===step?'active':'')+'">'+(i+1)+'. '+x+'</span>';}).join('')+'</div><p class="notice">Demo checkout. No payment or real order will be submitted.</p><form id="checkout-form" class="form-stack">';
    if(step===1) {
      body+='<div class="two-col-grid">'+field('checkout-name','Full name',c.name)+field('checkout-email','Email',c.email,'email')+'</div>'+field('checkout-phone','Phone',c.phone,'tel')+field('checkout-address','Street address',c.address)+'<div class="two-col-grid">'+field('checkout-city','City',c.city)+field('checkout-region','State / region',c.region)+field('checkout-postal','Postal code',c.postal)+'<div><label class="form-label" for="checkout-country">Country</label><select id="checkout-country" class="form-select">'+['United States','India','Canada','United Arab Emirates','Saudi Arabia','Qatar','Mexico'].map(function(n){return '<option'+(c.country===n?' selected':'')+'>'+n+'</option>';}).join('')+'</select></div></div><p class="fine-print">Standard delivery preview: 5-10 business days. Use demonstration details.</p>';
    } else if(step===2) {
      body+='<h3>Explore payment options</h3><div class="payment-options">'+['Card preview','Pay in 2 preview','Corporate allowance preview'].map(function(n){return '<label class="payment-choice"><input type="radio" name="payment" value="'+n+'"'+(c.payment===n?' checked':'')+'><span>'+n+'</span></label>';}).join('')+'</div><p>No card number, CVV, bank details or actual charge is needed.</p>'+priceSummary();
    } else {
      body+='<h3>Review your details</h3><div class="review-address"><strong>'+escapeHtml(c.name)+'</strong><p>'+escapeHtml(c.address)+'</p><p>'+escapeHtml([c.city,c.region,c.postal,c.country].join(', '))+'</p><p>'+escapeHtml(c.email+' | '+c.phone)+'</p><p>'+escapeHtml(c.payment)+'</p></div><div class="review-items">'+state.cart.map(function(i){return '<p><strong>'+i.qty+' x '+escapeHtml(i.name)+'</strong><br>'+escapeHtml(i.colorName+' | '+i.rxSummary)+'</p>';}).join('')+'</div>'+priceSummary()+'<label class="check-row"><input id="checkout-consent" type="checkbox" required><span>I understand this saves a demo order on this device only.</span></label>';
    }
    body+='<div class="modal-actions sticky-actions"><button type="button" class="btn-secondary" id="checkout-back">Back</button><button class="btn-gold" type="submit">'+(step===3?'Save demo order':'Continue')+'</button></div></form>';
    openModal('Checkout',body);
  }
  function captureCheckout() {
    if(state.checkoutStep===1) ['name','email','phone','address','city','region','postal','country'].forEach(function(k){state.checkout[k]=value('checkout-'+k);});
    if(state.checkoutStep===2) {var selected=document.querySelector('input[name="payment"]:checked');if(selected) state.checkout.payment=selected.value;}
  }
  function renderContactCustomizer() {
    var c=state.customizer,p=getProductById(c.productId);
    var shades=p.colors.map(function(v,i){return '<button type="button" class="filter-pill'+(c.colorIdx===i?' active':'')+'" data-cust-color="'+i+'">'+escapeHtml(v.name)+'</button>';}).join('');
    openModal('Choose your contact lenses','<form id="contact-form" class="form-stack"><div class="contact-intro"><div class="contact-pack">'+renderProductVisual(p,c.colorIdx,'card',0)+'</div><div><p class="eyebrow">'+escapeHtml(p.brand)+'</p><h3>'+escapeHtml(p.name)+'</h3><p>'+p.packSize+' lenses per box | '+escapeHtml(p.schedule)+'</p><strong>'+escapeHtml(formatMoney(p.priceUsd))+' / box</strong></div></div><div class="choice-wrap">'+shades+'</div><p class="fine-print">Use your contact lens prescription. Spectacle prescriptions are not interchangeable. Availability and fitting parameters are not verified by this demo.</p><div class="contact-eye-grid">'+['od','os'].map(function(eye){return '<fieldset><legend>'+(eye==='od'?'Right eye (OD)':'Left eye (OS)')+'</legend>'+field('cust-'+eye+'Sph','Power (SPH)',c.rx[eye+'Sph'],'number','min="-20" max="20" step="0.25"')+field('contact-'+eye+'-qty','Boxes',String(c[eye+'Qty']==null?1:c[eye+'Qty']),'number','min="0" max="12" step="1"')+'</fieldset>';}).join('')+'</div><p class="fine-print">Set boxes to 0 to order for one eye only. The powers shown are demo defaults.</p><div class="notice">Selected: <strong id="contact-total">'+escapeHtml(formatMoney(p.priceUsd*((c.odQty==null?1:c.odQty)+(c.osQty==null?1:c.osQty))))+'</strong> before demo discounts.</div><label class="check-row"><input id="contact-rx-confirm" type="checkbox" required><span>I have reviewed the per-eye configuration for this demo.</span></label><button type="submit" class="btn-gold">Add configured boxes to bag</button></form>');
  }
  function syncContactInputs() {
    syncCustomizerRxInputs();
    ['od','os'].forEach(function(e){var el=document.getElementById('contact-'+e+'-qty');if(el) state.customizer[e+'Qty']=Number(el.value);});
  }
  function addContactItems() {
    syncContactInputs();var c=state.customizer,p=getProductById(c.productId);
    if(!Number.isInteger(c.odQty)||!Number.isInteger(c.osQty)||c.odQty<0||c.osQty<0||c.odQty>12||c.osQty>12||c.odQty+c.osQty===0) return showToast('Choose 1-12 boxes for at least one eye.');
    var eyes=['od','os'].filter(function(e){return c[e+'Qty']>0;});
    var errors=window.LensmakeCommerce.validateRx(c.rx,true,eyes);
    if(errors.length) return showToast(errors[0]);
    eyes.forEach(function(eye){state.cart.push({cartKey:newId('BAG'),productId:p.id,name:p.name,colorIdx:c.colorIdx,colorName:p.colors[c.colorIdx].name,lensSummary:p.packSize+' lenses per box | '+p.schedule,rxSummary:eye.toUpperCase()+' power '+Number(c.rx[eye+'Sph']).toFixed(2),eye:eye,rx:JSON.parse(JSON.stringify(c.rx)),unitUsd:p.priceUsd,qty:c[eye+'Qty'],attachment:null});});
    persistState();updateHeaderBadges();closeModal();showToast('Contact lens boxes added to your bag.');
  }
  function openRequestForm(title,type,plan) {
    state.requestType=type;state.requestPlan=plan||'';
    var body='<form id="care-request-form" class="form-stack"><p class="notice">Saved on this device as a demo request. Nothing is sent to Lensmake.</p>';
    body+=field('request-name','Your name',(state.session||{}).name)+field('request-email','Email',(state.session||{}).email,'email');
    if(type==='warranty') body+=field('request-order','Order ID',state.activeOrderId);
    if(type==='corporate') body+=field('request-company','Company','')+'<p>Program: '+escapeHtml(plan)+'</p>';
    if(type==='donate') body+=field('request-quantity','Number of frames','1','number','min="1" max="500"');
    body+='<div><label for="request-notes" class="form-label">'+(type==='warranty'?'Describe your request':'Details')+'</label><textarea class="form-input" id="request-notes" rows="3" maxlength="1500" required placeholder="Add details for your demo request"></textarea></div><button type="submit" class="btn-gold">Save demo request</button></form>';
    openModal(title,body);
  }
  function saveCareRequest() {
    var type=state.requestType,orderId=value('request-order'),notes=value('request-notes');
    if(!value('request-name')||!value('request-email')||!notes) return showToast('Complete all required fields.');
    if(type==='warranty') {
      var order=state.orders.filter(function(o){return o.orderId===orderId;})[0];
      if(!order) return showToast('Choose an order saved on this device.');
      if(order.status==='cancelled') return showToast('Cancelled orders cannot have a warranty request.');
      var age=Date.now()-Date.parse(order.createdAt||order.placedDate);
      if(!isFinite(age)||age<0||age>90*86400000) return showToast('This demo order is outside the 90-day request window.');
    }
    var request={id:newId('REQ'),type:type,name:value('request-name'),email:value('request-email'),orderId:orderId,company:value('request-company'),quantity:value('request-quantity'),notes:notes,plan:state.requestPlan,createdAt:new Date().toISOString(),status:'Saved locally (demo)'};
    state.requests.unshift(request);persistState();closeModal();switchView('profile');showToast('Demo request saved: '+request.id);
  }
  function renderRequests() {
    var e=document.getElementById('profile-requests-list');if(!e)return;
    e.innerHTML=state.requests.length?state.requests.map(function(r){return '<article class="request-card"><p class="eyebrow">'+escapeHtml(r.type)+'</p><strong>'+escapeHtml(r.id)+'</strong><p>'+escapeHtml(r.notes)+'</p><span class="status-label">'+escapeHtml(r.status)+'</span><button class="text-button" data-request-export="'+escapeHtml(r.id)+'">Export request</button></article>';}).join(''):'<p class="fine-print">Your warranty, corporate and Eyes for All demo requests will appear here.</p>';
  }
  function saveBooking() {
    var date=value('exam-date'),slot=value('exam-slot'),center=state.bookingCenter;
    if(!date||date<=localDate(new Date()))return showToast('Choose a future date.');
    if(state.bookings.some(function(b){return b.centerName===center.name&&b.date===date&&b.slot===slot&&b.status!=='cancelled';}))return showToast('You already have a demo request for this slot.');
    state.bookings.unshift({id:newId('EXAM'),name:value('exam-name'),email:value('exam-email'),centerName:center.name,date:date,slot:slot,examType:value('exam-type'),status:'Requested locally (demo)'});
    persistState();closeModal();switchView('profile');showToast('Demo appointment request saved.');
  }
  function uploadPrescription(file,customizer) {
    var targetCustomizer=customizer ? state.customizer : null;
    if (targetCustomizer) targetCustomizer.uploadsPending=(targetCustomizer.uploadsPending||0)+1;
    var status=document.getElementById('profile-rx-photo-status');if(status)status.textContent='Saving file...';
    window.LensmakeAttachments.put(file).then(function(meta){
      if(customizer && targetCustomizer) targetCustomizer.attachment=meta;
      else {state.attachment=meta;state.rxPhotoName=meta.name;}
      persistState();
      if(state.activeView==='profile') renderProfileView();
      var note=document.getElementById('cust-attachment-status');if(note)note.textContent='Attached: '+meta.name;
      showToast('Prescription saved on this device.');
    }).catch(function(e){if(status)status.textContent=e.message;showToast(e.message||'File could not be saved.');}).finally(function(){
      if(targetCustomizer) targetCustomizer.uploadsPending=Math.max(0,(targetCustomizer.uploadsPending||1)-1);
    });
  }
  function previewAttachment(meta) {
    if(!meta)return;
    window.LensmakeAttachments.get(meta.id).then(function(record){
      if(!record)throw new Error('The attachment is no longer available on this device.');
      if(state.previewUrl)URL.revokeObjectURL(state.previewUrl);
      var url=URL.createObjectURL(record.blob);
      openModal('Prescription attachment','<p>'+escapeHtml(meta.name)+'</p>'+(meta.type==='application/pdf'?'<p>PDF stored on this device.</p>':'<img class="rx-preview" src="'+url+'" alt="Uploaded prescription">')+'<a class="btn-primary" href="'+url+'" download="'+escapeHtml(meta.name)+'">Download file</a>');
      state.previewUrl=url;
    }).catch(function(e){showToast(e.message);});
  }
  function downloadJson(name,data) {
    var url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));var a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);
  }
  var sampleOrder={orderId:'LM-SAMPLE-60002',sample:true,customer:'Avery Morgan (fictional customer)',placedDate:'Sample order',status:'demo',stage:3,
    items:[{name:'Blue Jack M1',qty:1,colorName:'Black',rxSummary:'Single-vision lenses | Sample configuration'}],
    stages:['Order received','Prescription review','Lens preparation','Quality check','Ready for dispatch'].map(function(title,i){return {num:i+1,title:title};})};
  function trackingOrder() {
    return state.activeOrderId===sampleOrder.orderId?sampleOrder:state.orders.filter(function(o){return o.orderId===state.activeOrderId;})[0]||state.orders[0]||sampleOrder;
  }
  function renderOrderTracker() {
    var el=document.getElementById('lab-tracker-body');
    var order=trackingOrder();
    if(!order){el.innerHTML='<div class="empty-state"><h3>No demo orders yet</h3><p>Your saved orders will appear here after checkout.</p><button class="btn-primary" data-nav-jump="shop">Explore the collection</button></div>';return;}
    state.activeOrderId=order.orderId;
    document.getElementById('lab-order-select').value=order.orderId;
    var cancelled=order.status==='cancelled';
    var items=order.items||[{name:order.itemName,qty:1,rxSummary:order.rxSummary,colorName:order.variant}];
    el.innerHTML='<div class="order-heading"><div><p class="eyebrow">'+escapeHtml(order.orderId)+'</p><strong>'+escapeHtml(order.customer)+'</strong><p>'+escapeHtml(order.placedDate)+'</p></div><span class="status-label">'+(order.sample?'Sample order':cancelled?'Cancelled':order.stage===5?'Dispatch preview':'Demo order')+'</span></div>'+items.map(function(i){return '<div class="order-item"><strong>'+i.qty+' x '+escapeHtml(i.name)+'</strong><p>'+escapeHtml(i.colorName+' | '+i.rxSummary)+'</p></div>';}).join('')+'<p class="notice">No payment taken. This tracker is a local demonstration.</p>'+(!cancelled?'<ol class="v5-timeline">'+order.stages.map(function(s){return '<li class="'+(s.num<order.stage?'complete':s.num===order.stage?'current':'')+'"'+(s.num===order.stage?' aria-current="step"':'')+'><strong>'+escapeHtml(s.title)+'</strong><span>'+(s.num<order.stage?'Completed preview':s.num===order.stage?(order.stage===5?'Ready (preview)':'In progress (preview)'):'Up next')+'</span></li>';}).join('')+'</ol>':'<p>This order remains in your history. Earned demo points have been reversed.</p>')+'<div class="modal-actions">'+(!order.sample?'<button class="btn-secondary" data-print-order="'+order.orderId+'">Print receipt</button><button class="btn-secondary" data-export-order="'+order.orderId+'">Export order</button>':'<button class="btn-secondary" id="reset-sample-order">Reset sample</button>')+(!cancelled&&order.stage<5?'<button class="btn-secondary" data-advance-order="'+order.orderId+'">Preview next stage</button>':'')+(window.LensmakeCommerce.canCancel(order)?'<button class="text-button danger" data-cancel-order="'+order.orderId+'">Cancel demo order</button>':'')+'</div>';
  }
  function cancelOrder(id) {
    var o=state.orders.filter(function(x){return x.orderId===id;})[0];
    if(!o||!window.LensmakeCommerce.canCancel(o))return showToast('The cancellation window has closed.');
    o.status='cancelled';o.cancelledAt=new Date().toISOString();state.loyaltyPoints=Math.max(0,state.loyaltyPoints-(o.pointsEarned||0));
    persistState();renderCareView();showToast('Demo order cancelled and retained in your history.');
  }
  function coatingIcon(id) {
    var shapes={clear_ar:'<path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z"/><path d="m8 12 3 3 5-6"/>',
      blue_shield:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-3-14 6 7m0-7-6 7"/>',
      photochromic:'<circle cx="12" cy="12" r="5"/><path d="M12 7a5 5 0 0 1 0 10z" fill="currentColor"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
      polarized_sun:'<path d="M2 9h20M3 9l1 7h6l2-5 2 5h6l1-7M10 10h4M5 4h14"/>'};
    return '<span class="coating-icon" aria-hidden="true"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(shapes[id]||shapes.blue_shield)+'</svg></span>';
  }
  function coatingPreview(id) {
    var tint=id==='photochromic'?'rgba(33,50,54,.5)':id==='polarized_sun'?'rgba(17,38,44,.65)':id==='blue_shield'?'rgba(244,210,115,.12)':'rgba(230,247,248,.04)';
    return '<div class="coating-demo"><p class="eyebrow">Lens finish preview</p><div class="coating-scene"><div class="coating-plain"></div><div id="coating-overlay" style="background:'+tint+';width:50%"></div><span>Original</span><span>Illustrative finish</span></div><label class="form-label" for="coating-split">Compare the appearance</label><input id="coating-split" type="range" min="0" max="100" value="50"><p class="fine-print">Visual illustration only. This does not measure filtering, glare reduction or lens performance.</p></div>';
  }
  function bindV5Events() {
    document.addEventListener('submit',function(e){
      if(e.target.id==='checkout-form'){e.preventDefault();captureCheckout();if(state.checkoutStep===1){var errors=window.LensmakeCommerce.validateAddress(state.checkout);if(errors.length)return showToast(errors[0]);}if(state.checkoutStep===3)placeDemoOrder();else openCheckout(state.checkoutStep+1);}
      if(e.target.id==='contact-form'){e.preventDefault();addContactItems();}
      if(e.target.id==='care-request-form'){e.preventDefault();saveCareRequest();}
      if(e.target.id==='booking-form'){e.preventDefault();saveBooking();}
    });
    document.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;
      if(t.id==='checkout-back'){captureCheckout();if(state.checkoutStep===1)openCartModal();else openCheckout(state.checkoutStep-1);}
      if(t.id==='order-view-tracker'){closeModal();switchView('care');}
      if(t.id==='promo-remove'){state.promoApplied=false;persistState();openCartModal();}
      if(t.id==='rx-preview-btn')previewAttachment(state.attachment);
      if(t.id==='rx-remove-btn'){state.attachment=null;state.rxPhotoName='';persistState();renderProfileView();showToast('Profile attachment removed. Order attachments are retained.');}
      if(t.hasAttribute('data-export-order')){var o=state.orders.filter(function(x){return x.orderId===t.dataset.exportOrder;})[0];if(o)downloadJson(o.orderId+'.json',o);}
      if(t.id==='reset-sample-order'){sampleOrder.stage=3;state.activeOrderId=sampleOrder.orderId;renderOrderTracker();}
      if(t.hasAttribute('data-advance-order')){var a=t.dataset.advanceOrder===sampleOrder.orderId?sampleOrder:state.orders.filter(function(x){return x.orderId===t.dataset.advanceOrder;})[0];if(a&&a.status!=='cancelled'){a.stage=Math.min(5,a.stage+1);if(!a.sample)persistState();renderOrderTracker();}}
      if(t.hasAttribute('data-request-export')){var r=state.requests.filter(function(x){return x.id===t.dataset.requestExport;})[0];if(r)downloadJson(r.id+'.json',r);}
      if(t.hasAttribute('data-booking-cancel')){var b=state.bookings.filter(function(x){return x.id===t.dataset.bookingCancel;})[0];if(b){b.status='cancelled';persistState();renderProfileView();}}
      if(t.id==='browse-guest'){state.session={name:'Guest',email:'',guest:true};persistState();document.getElementById('auth-overlay').classList.remove('visible');document.querySelector('.app-shell').inert=false;renderGreeting();scheduleHeroRotation();}
      if(t.id==='clear-device-data')openModal('Clear demonstration data','<p>This removes this device\'s demo orders, saved prescriptions, attachments, requests, bag and wishlist. Your product catalog is retained.</p><button class="btn-primary" id="confirm-clear-data">Clear this device</button>');
      if(t.id==='confirm-clear-data'){window.LensmakeAttachments.clear().then(function(){Object.keys(localStorage).filter(function(k){return k.indexOf('lensmake_')===0;}).forEach(function(k){localStorage.removeItem(k);});location.reload();}).catch(function(){showToast('Could not clear attachments. Your data was retained.');});}
    });
    document.addEventListener('input',function(e){
      if(e.target.id==='coating-split')document.getElementById('coating-overlay').style.width=e.target.value+'%';
      if(/^contact-(od|os)-qty$/.test(e.target.id)){syncContactInputs();var p=getProductById(state.customizer.productId);document.getElementById('contact-total').textContent=formatMoney(p.priceUsd*(state.customizer.odQty+state.customizer.osQty));}
    });
    document.addEventListener('error',function(e){if(e.target.tagName==='IMG'&&e.target.classList.contains('product-photo')){var p=e.target.closest('picture');if(p)p.innerHTML='<div class="image-unavailable">Product photo unavailable offline</div>';else{e.target.hidden=true;}}},true);
    document.addEventListener('keydown',function(e){
      var modal=document.getElementById('app-modal-backdrop'),auth=document.getElementById('auth-overlay');
      var active=modal.classList.contains('open')?modal:auth.classList.contains('visible')?auth:null;
      if(e.key==='Tab'&&active){var all=Array.from(active.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')).filter(function(n){return !n.disabled&&n.offsetParent!==null;});if(!all.length)return;var first=all[0],last=all[all.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
      if((e.key==='Enter'||e.key===' ')&&document.activeElement.id==='brand-home-btn'){e.preventDefault();switchView('home');}
      if(e.key==='Enter'&&document.activeElement.hasAttribute('data-detail-id'))openProductDetailModal(document.activeElement.dataset.detailId,0);
    });
    window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);updateConnection();
    window.addEventListener('popstate',function(e){closeModal();switchView((e.state&&e.state.view)||'home',true);});
    window.addEventListener('pagehide',function(){if(state.previewUrl)URL.revokeObjectURL(state.previewUrl);});
  }
  function updateConnection(){var el=document.getElementById('connection-status');if(el){el.hidden=navigator.onLine;el.textContent=navigator.onLine?'':'You are offline. Your saved selections are still here.';}}

  function bindEvents() {
    applyMotionPreference();
    var motionQuery=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
    if(motionQuery&&motionQuery.addEventListener)motionQuery.addEventListener('change',applyMotionPreference);
    document.addEventListener('change',function(e){
      if(e.target.id==='brand-playback'){localStorage.setItem('lensmake_brand_playback',e.target.value);applyMotionPreference();}
      if(e.target.id==='fit-frame-shape'){state.fitShape=e.target.value;renderFitView();}
      if(e.target.id==='fit-frame-style'){state.fitStyle=e.target.value;renderFitView();}
    });
    document.querySelectorAll(".bottom-nav-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { switchView(btn.getAttribute("data-nav")); });
    });

    var brandBtn = document.getElementById("brand-home-btn");
    if (brandBtn) brandBtn.addEventListener("click", function () { switchView("home"); });

    var curTrigger = document.getElementById("currency-trigger");
    if (curTrigger) {
      curTrigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var dd = document.getElementById("currency-dropdown");
        if (!dd) return;
        var isOpen = dd.classList.toggle("open");
        curTrigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    }

    var themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        state.theme = state.theme === "dark" ? "light" : "dark";
        applyTheme();
        persistState();
      });
    }

    var cartBtn = document.getElementById("header-cart-btn");
    if (cartBtn) cartBtn.addEventListener("click", openCartModal);

    var wishBtn = document.getElementById("header-wish-btn");
    if (wishBtn) wishBtn.addEventListener("click", function () { switchView("profile"); });

    var homeSearch = document.getElementById("home-search-input");
    if (homeSearch) {
      homeSearch.addEventListener("input", function () { renderHomeSearchAutocomplete(homeSearch.value); });
      homeSearch.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          var acBox = document.getElementById("home-search-results");
          if (acBox) acBox.classList.remove("open");
          state.searchQuery = homeSearch.value;
          state.selectedCategory = "All";
          var shopInp = document.getElementById("shop-search-input");
          if (shopInp) shopInp.value = state.searchQuery;
          switchView("shop");
        }
      });
    }

    var authForm = document.getElementById("demo-auth-form");
    if (authForm) {
      authForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var nInp = document.getElementById("auth-name");
        var eInp = document.getElementById("auth-email");
        if (value("auth-pass") !== "lensmake@2026") {showToast("Use the prefilled demo password or browse as guest.");return;}
        state.session = {
          name: (nInp && nInp.value.trim().slice(0,40)) || "Friend",
          email: (eInp && eInp.value.trim()) || "demo@lensmake.com",
          signedInAt: new Date().toISOString()
        };
        persistState();
        var auth = document.getElementById("auth-overlay");
        if (auth) auth.classList.remove("visible");
        document.querySelector(".app-shell").inert=false;
        renderProfileView();
        renderGreeting();
        scheduleHeroRotation();
        showToast("Welcome to Lensmake, " + state.session.name + ".");
      });
    }

    var searchInput = document.getElementById("shop-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.searchQuery = searchInput.value;
        renderShopView();
      });
    }

    var openFiltersBtn = document.getElementById("open-shop-filters-btn");
    if (openFiltersBtn) openFiltersBtn.addEventListener("click", openShopFilterModal);

    var orderSel = document.getElementById("lab-order-select");
    if (orderSel) {
      orderSel.addEventListener("change", function () {
        state.activeOrderId = orderSel.value;
        renderCareView();
      });
    }

    var warrantyBtn = document.getElementById("open-warranty-btn");
    if (warrantyBtn) warrantyBtn.addEventListener("click", openWarrantyModal);

    var saveRxBtn = document.getElementById("profile-save-rx-btn");
    if (saveRxBtn) {
      saveRxBtn.addEventListener("click", function () {
        var oldRx=Object.assign({},state.savedRx);
        ["odSph", "odCyl", "odAxis", "osSph", "osCyl", "osAxis", "pd"].forEach(function (k) {
          var el = document.getElementById("profile-rx-" + k);
          if (el) state.savedRx[k] = el.value.trim();
        });
        var errors=Commerce.validateRx(state.savedRx,false);
        if(errors.length){state.savedRx=oldRx;return showToast(errors[0]);}
        persistState();
        showToast("Optical prescription saved on this device.");
      });
    }

    var rxUpload = document.getElementById("profile-rx-upload");
    if (rxUpload) {
      rxUpload.addEventListener("change", function () {
        if (rxUpload.files && rxUpload.files[0]) {
          uploadPrescription(rxUpload.files[0],false);
        }
      });
    }

    var rxRem = document.getElementById("profile-rx-reminder");
    if (rxRem) {
      rxRem.addEventListener("change", function () {
        state.savedRx.reminderEnabled = rxRem.checked;
        persistState();
        showToast(rxRem.checked ? "Annual review preference saved on this device." : "Review preference paused.");
      });
    }

    var signOutBtn = document.getElementById("profile-signout-btn");
    if (signOutBtn) {
      signOutBtn.addEventListener("click", function () {
        state.session = null;
        persistState();
        var auth = document.getElementById("auth-overlay");
        if (auth) {auth.classList.add("visible");document.querySelector(".app-shell").inert=true;document.getElementById("auth-name").focus();}
      });
    }

    var profThemeBtn = document.getElementById("profile-theme-btn");
    if (profThemeBtn) {
      profThemeBtn.addEventListener("click", function () {
        state.theme = state.theme === "dark" ? "light" : "dark";
        applyTheme();
        persistState();
      });
    }

    var cmpOpen = document.getElementById("compare-open-btn");
    if (cmpOpen) cmpOpen.addEventListener("click", openCompareModal);
    var cmpClear = document.getElementById("compare-clear-btn");
    if (cmpClear) {
      cmpClear.addEventListener("click", function () {
        state.compareIds = [];
        updateCompareDock();
        rerenderActiveView();
      });
    }

    var modalClose = document.getElementById("app-modal-close");
    if (modalClose) modalClose.addEventListener("click", closeModal);
    var backdrop = document.getElementById("app-modal-backdrop");
    if (backdrop) backdrop.addEventListener("click", function (e) { if (e.target === backdrop) closeModal(); });

    // Swiping chooses a campaign and starts a fresh countdown. Vertical scroll stays native.
    var carousel=document.getElementById('hero-carousel'),swipeStart=null,swipeDragged=false;
    if(carousel){
      carousel.addEventListener('touchstart',function(e){
        swipeStart=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
        swipeDragged=false;
      },{passive:true});
      carousel.addEventListener('touchmove',function(e){
        if(!swipeStart||e.touches.length!==1){swipeStart=null;return;}
        var dx=e.touches[0].clientX-swipeStart.x,dy=e.touches[0].clientY-swipeStart.y;
        if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.3)swipeDragged=true;
      },{passive:true});
      carousel.addEventListener('touchend',function(e){
        if(swipeStart&&e.changedTouches.length){
          var dx=e.changedTouches[0].clientX-swipeStart.x,dy=e.changedTouches[0].clientY-swipeStart.y;
          if(Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.3){swipeDragged=true;goToHeroSlide(state.heroIndex+(dx<0?1:-1));}
        }
        swipeStart=null;
      },{passive:true});
      carousel.addEventListener('touchcancel',function(){swipeStart=null;swipeDragged=false;},{passive:true});
      carousel.addEventListener('click',function(e){if(swipeDragged){e.preventDefault();e.stopPropagation();swipeDragged=false;}},true);
      carousel.addEventListener('keydown',function(e){
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();goToHeroSlide(state.heroIndex+(e.key==='ArrowRight'?1:-1));}
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeCurrencyPopover();
        closeModal();
        var acBox = document.getElementById("home-search-results");
        if (acBox) acBox.classList.remove("open");
      }
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest("#currency-dropdown")) closeCurrencyPopover();
      if (!e.target.closest(".home-search-wrap")) {
        var ac = document.getElementById("home-search-results");
        if (ac) ac.classList.remove("open");
      }

      var t = e.target.closest("button, [data-detail-id], [data-configure-id], [data-cust-index]");
      if (!t) return;

      if (t.hasAttribute("data-set-currency")) {
        state.currencyCode = t.getAttribute("data-set-currency");
        persistState();
        renderCurrencyPopover();
        closeCurrencyPopover();
        rerenderActiveView();
        showToast("Demo conversion: " + state.currencyCode + ". Rates are fixed.");
        return;
      }

      if (t.hasAttribute("data-ac-detail")) {
        var acBox = document.getElementById("home-search-results");
        if (acBox) acBox.classList.remove("open");
        openProductDetailModal(t.getAttribute("data-ac-detail"), 0);
        return;
      }

      if(t.hasAttribute('data-hero-dot')){goToHeroSlide(Number(t.getAttribute('data-hero-dot')));return;}
      if(t.id==='dismiss-celebration'){dismissCelebration();return;}
      if (t.hasAttribute("data-hero-cat")) {
        if(t.getAttribute("data-hero-cat")==="Donation"){openRequestForm("Eyes for All: giving enquiry","donate");return;}
        state.selectedCategory = t.getAttribute("data-hero-cat");
        state.selectedShape = "All Shapes";
        switchView("shop");
        return;
      }
      if (t.hasAttribute("data-nav-jump")) { switchView(t.getAttribute("data-nav-jump")); return; }
      if (t.hasAttribute("data-cat-filter")) { state.selectedShape="All Shapes"; state.selectedCategory = t.getAttribute("data-cat-filter"); renderShopView(); return; }
      if (t.hasAttribute("data-shape-filter")) { state.selectedShape = t.getAttribute("data-shape-filter"); renderShopView(); return; }

      if (t.hasAttribute("data-flt-gender")) { state.selectedGender = t.getAttribute("data-flt-gender"); renderShopView(); openShopFilterModal(); return; }
      if (t.hasAttribute("data-flt-price")) { state.selectedPriceTier = t.getAttribute("data-flt-price"); renderShopView(); openShopFilterModal(); return; }
      if (t.hasAttribute("data-flt-sort")) { state.sortBy = t.getAttribute("data-flt-sort"); renderShopView(); openShopFilterModal(); return; }
      if (t.id === "flt-reset-all-btn" || t.id === "reset-shop-filters-btn") {
        state.selectedCategory = "All";
        state.selectedShape = "All Shapes";
        state.selectedGender = "All";
        state.selectedPriceTier = "All";
        state.sortBy = "featured";
        state.searchQuery = "";
        var sInp = document.getElementById("shop-search-input");
        if (sInp) sInp.value = "";
        renderShopView();
        closeModal();
        return;
      }
      if (t.id === "flt-apply-close-btn") { closeModal(); return; }

      if (t.hasAttribute("data-swatch-prod")) {
        e.stopPropagation();
        state.activeColors[t.getAttribute("data-swatch-prod")] = parseInt(t.getAttribute("data-swatch-idx"), 10) || 0;
        rerenderActiveView();
        return;
      }
      if (t.hasAttribute("data-wish-id")) {
        e.stopPropagation();
        var wid = t.getAttribute("data-wish-id");
        var idx = state.wishlist.indexOf(wid);
        if (idx === -1) { state.wishlist.push(wid); showToast("Saved to wishlist."); }
        else { state.wishlist.splice(idx, 1); showToast("Removed from wishlist."); }
        persistState();
        updateHeaderBadges();
        rerenderActiveView();
        return;
      }
      if (t.hasAttribute("data-compare-id")) {
        e.stopPropagation();
        var cid = t.getAttribute("data-compare-id");
        var cidx = state.compareIds.indexOf(cid);
        if (cidx !== -1) state.compareIds.splice(cidx, 1);
        else {
          if (state.compareIds.length >= 2) state.compareIds.shift();
          state.compareIds.push(cid);
        }
        updateCompareDock();
        rerenderActiveView();
        return;
      }
      if (t.hasAttribute("data-tryon-id") || t.hasAttribute("data-tryon-from-detail")) {
        e.stopPropagation();
        var tid = t.getAttribute("data-tryon-id") || t.getAttribute("data-tryon-from-detail");
        state.tryOnProductId = tid;
        state.fitShape = 'All'; state.fitStyle = 'All';
        state.tryOnColorIdx = state.activeColors[tid] || 0;
        closeModal();
        switchView("fit");
        return;
      }
      if (t.hasAttribute("data-detail-color")) {
        if (state.detailProductId) {
          state.activeColors[state.detailProductId] = parseInt(t.getAttribute("data-detail-color"), 10) || 0;
          rerenderActiveView();
          openProductDetailModal(state.detailProductId, 0);
        }
        return;
      }
      if (t.hasAttribute("data-detail-view")) {
        if (state.detailProductId) {
          openProductDetailModal(state.detailProductId, parseInt(t.getAttribute("data-detail-view"), 10) || 0);
        }
        return;
      }
      if (t.hasAttribute("data-configure-id")) { openLensCustomizer(t.getAttribute("data-configure-id")); return; }
      if (t.hasAttribute("data-detail-id")) { openProductDetailModal(t.getAttribute("data-detail-id"), 0); return; }

      if (t.hasAttribute("data-face-shape")) { state.activeFaceShape = t.getAttribute("data-face-shape"); renderFitView(); return; }
      if (t.hasAttribute("data-tryon-color")) { state.tryOnColorIdx = parseInt(t.getAttribute("data-tryon-color"), 10) || 0; renderFitView(); return; }
      if (t.hasAttribute("data-select-tier")) {
        var selectedTier=t.getAttribute("data-select-tier");
        if(selectedTier===state.membershipTier)return;
        if(!DATA.membershipTiers.some(function(tier){return tier.id===selectedTier;}))return;
        state.membershipTier = selectedTier;
        persistState();
        rerenderActiveView();
        celebrateMembership(getMembershipObj());
        return;
      }

      // Customizer Actions
      if (t.hasAttribute("data-cust-step")) { syncCustomizerRxInputs(); var next=parseInt(t.getAttribute("data-cust-step"),10); if(next>2&&state.customizer.usageId!=="non_rx"){var errors=Commerce.validateRx(state.customizer.rx,false);if(errors.length){showToast(errors[0]);state.customizer.step=2;renderCustomizerModal();return;}} state.customizer.step=next;renderCustomizerModal();return; }
      if (t.hasAttribute("data-cust-color")) { syncContactInputs(); state.customizer.colorIdx = parseInt(t.getAttribute("data-cust-color"), 10); renderCustomizerModal(); return; }
      if (t.hasAttribute("data-cust-usage")) { state.customizer.usageId = t.getAttribute("data-cust-usage"); renderCustomizerModal(); return; }
      if (t.hasAttribute("data-cust-index")) { state.customizer.indexId = t.getAttribute("data-cust-index"); renderCustomizerModal(); return; }
      if (t.hasAttribute("data-cust-coating")) { state.customizer.coatingId = t.getAttribute("data-cust-coating"); renderCustomizerModal(); return; }
      if (t.id === "cust-load-saved-rx") { state.customizer.rx = Object.assign({}, state.savedRx); renderCustomizerModal(); showToast("Loaded saved Rx."); return; }
      if (t.id === "cust-prev-btn") { syncCustomizerRxInputs(); state.customizer.step = Math.max(1, state.customizer.step - 1); renderCustomizerModal(); return; }
      if (t.id === "cust-next-btn") { syncCustomizerRxInputs(); if(state.customizer.step===2&&state.customizer.usageId!=="non_rx"){var errors=Commerce.validateRx(state.customizer.rx,false);if(errors.length)return showToast(errors[0]);} state.customizer.step=Math.min(4,state.customizer.step+1);renderCustomizerModal();return; }
      if (t.id === "cust-add-cart-btn") { addCustomizedItemToCart(); return; }

      // Cart Actions
      if (t.id === "cart-go-shop-btn") { closeModal(); switchView("shop"); return; }
      if (t.hasAttribute("data-cart-inc")) { var i1 = parseInt(t.getAttribute("data-cart-inc"), 10); if (state.cart[i1]) state.cart[i1].qty = Math.min(99,state.cart[i1].qty+1); persistState(); updateHeaderBadges(); openCartModal(); return; }
      if (t.hasAttribute("data-cart-dec")) { var i2 = parseInt(t.getAttribute("data-cart-dec"), 10); if (state.cart[i2] && state.cart[i2].qty > 1) state.cart[i2].qty -= 1; persistState(); updateHeaderBadges(); openCartModal(); return; }
      if (t.hasAttribute("data-cart-del")) { state.cart.splice(parseInt(t.getAttribute("data-cart-del"), 10), 1); persistState(); updateHeaderBadges(); openCartModal(); return; }
      if (t.id === "cart-apply-promo-btn") {
        var pInp = document.getElementById("cart-promo-input");
        var code = pInp ? pInp.value.trim().toUpperCase() : "";
        if (code === "LENS15") { state.promoApplied = true; persistState(); showToast("15% promo applied."); openCartModal(); }
        else { showToast("Use code LENS15 for 15% off."); }
        return;
      }
      if (t.id === "cart-place-order-btn") { openCheckout(1); return; }

      // Care, Programs & Guides
      if (t.hasAttribute("data-print-order")) { printOrderReceipt(t.getAttribute("data-print-order")); return; }
      if (t.hasAttribute("data-cancel-order")) { cancelOrder(t.getAttribute("data-cancel-order")); return; }
      if (t.hasAttribute("data-efa-open")) { openEyesForAllModal(t.getAttribute("data-efa-open")); return; }
      if (t.hasAttribute("data-corp-inquire")) { openCorporateModal(t.getAttribute("data-corp-inquire")); return; }
      if (t.hasAttribute("data-book-center")) { openBookExamModal(t.getAttribute("data-book-center")); return; }
      if (t.hasAttribute("data-read-guide")) { openGuideModal(t.getAttribute("data-read-guide")); return; }
      if (t.id === "guide-shop-cta") { closeModal(); switchView("shop"); }
    });

    document.addEventListener("change", function (e) {
      if (e.target && e.target.id === "tryon-frame-select") {
        state.tryOnProductId = e.target.value;
        state.tryOnColorIdx = 0;
        renderFitView();
      }
      if (e.target && e.target.id === "cust-rx-file" && e.target.files && e.target.files[0]) {
        uploadPrescription(e.target.files[0],true);
      }
    });

  }

  function registerServiceWorker() {
    if(window.LensmakePreview)return;
    if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    hydrateState();
    applyTheme();
    renderCurrencyPopover();
    updateHeaderBadges();
    renderHeroCarousel();
    renderHomeView();
    bindEvents();
    bindV5Events();
    observeAnimationVisibility();
    window.addEventListener('resize',positionToast);
    if(window.ResizeObserver)new ResizeObserver(positionToast).observe(document.querySelector('.app-topbar'));
    document.addEventListener('visibilitychange',updateAnimationActivity);
    history.replaceState({view:"home"}, "", "#home");
    bootSplashAndAuth();
    registerServiceWorker();
  });
})();
