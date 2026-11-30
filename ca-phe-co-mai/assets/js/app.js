import * as THREE from '../vendor/three.module.min.js';

(function () {
  'use strict';

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (min, max, value) => {
    const t = clamp((value - min) / (max - min), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduceMotion = motionQuery.matches;

  const formatPrice = (number) => new Intl.NumberFormat('vi-VN').format(number) + '₫';
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileLinks = Array.from(document.querySelectorAll('[data-mobile-link]'));
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const infoSection = document.getElementById('thong-tin');
  const productsSection = document.getElementById('san-pham');
  const contactSection = document.getElementById('lien-he');
  const infoCards = Array.from(document.querySelectorAll('.info-card'));
  const infoDots = Array.from(document.querySelectorAll('[data-goto-panel]'));
  const journeyCount = document.querySelector('[data-journey-count]');
  const journeyRail = document.querySelector('[data-journey-rail]');
  const pourHeading = document.querySelector('.pour-heading');
  const pourEnd = document.querySelector('.pour-end');
  const toast = document.querySelector('.toast');
  const toastText = document.querySelector('.toast-text');
  const orderModal = document.getElementById('order-modal');
  const orderTitle = document.getElementById('order-title');
  const orderSize = document.getElementById('order-size');
  const orderQtyOutput = document.getElementById('order-qty');
  const orderTotal = document.getElementById('order-total');
  const orderUnit = document.getElementById('order-unit');
  const orderThumb = document.getElementById('order-thumb');
  const orderFly = document.getElementById('order-fly');
  const orderFlyImg = document.getElementById('order-fly-img');
  const orderCloseButton = orderModal ? orderModal.querySelector('.order-close') : null;
  const flyTimers = [];

  let menuOpen = false;
  let modalOpen = false;
  let lastFocusedElement = null;
  let toastTimer = 0;
  let orderState = { name: '', size: '', unitPrice: 0, qty: 1, trigger: null };

  function setBodyLock() {
    document.body.classList.toggle('menu-open', menuOpen || modalOpen);
  }

  function openMenu() {
    if (menuOpen) return;
    menuOpen = true;
    mobileNav.hidden = false;
    window.requestAnimationFrame(() => mobileNav.classList.add('is-open'));
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Đóng menu');
    setBodyLock();
  }

  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    mobileNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Mở menu');
    setBodyLock();
    window.setTimeout(() => {
      if (!menuOpen) mobileNav.hidden = true;
    }, 450);
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      if (menuOpen) closeMenu();
      else openMenu();
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1020) closeMenu();
    }, { passive: true });
  }
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 26);
  }

  function updateActiveNav() {
    if (!navLinks.length) return;
    const probe = window.scrollY + window.innerHeight * 0.32;
    let current = document.body.dataset.page || 'home';
    if (pourEnabled) {
      if (productsSection && probe >= productsSection.offsetTop + 40) {
        current = 'san-pham';
      } else if (infoSection && probe >= infoSection.offsetTop + 10) {
        current = 'thong-tin';
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.nav === current);
    });
  }

  function scrollToHash(hash) {
    const target = document.querySelector(hash);
    if (!target) return false;
    const top = hash === '#home' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - 60);
    window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    return true;
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      if (link.hasAttribute('data-mobile-link')) closeMenu();
      scrollToHash(hash);
      history.pushState(null, '', hash);
    });
  });
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  const productCards = Array.from(document.querySelectorAll('.product-card'));

  function revealEverything() {
    revealElements.forEach((element) => element.classList.add('in'));
    productCards.forEach((card) => card.classList.add('in'));
  }

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });

    revealElements.forEach((element) => revealObserver.observe(element));

    const cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          cardObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -5% 0px' });

    productCards.forEach((card) => cardObserver.observe(card));
  } else {
    revealEverything();
  }
  function legacyCopy(text) {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.left = '-9999px';
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    document.body.removeChild(field);
    return copied;
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        return legacyCopy(text);
      }
    }
    return legacyCopy(text);
  }

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const phone = button.dataset.copy;
      const copied = await copyText(phone);
      if (!copied) {
        showToast('Không sao chép được. Số là (84+) 707 867 649');
        return;
      }
      showToast('Đã sao chép số (84+) 707 867 649');
      if (button.classList.contains('copy-phone')) {
        const original = button.innerHTML;
        button.innerHTML = 'Đã sao chép <span class="copy-icon" aria-hidden="true"></span>';
        window.setTimeout(() => {
          button.innerHTML = original;
        }, 2200);
      }
    });
  });
  function parsePrice(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function updateOrderTotal() {
    if (orderTotal) orderTotal.textContent = formatPrice(orderState.unitPrice * orderState.qty);
    if (orderUnit) orderUnit.textContent = formatPrice(orderState.unitPrice);
  }

  function setOrderQuantity(next) {
    orderState.qty = clamp(next, 1, 20);
    if (orderQtyOutput) orderQtyOutput.textContent = String(orderState.qty).padStart(2, '0');
    updateOrderTotal();
  }

  function resetFly() {
    flyTimers.splice(0).forEach((id) => window.clearTimeout(id));
    if (!orderFly) return;
    orderFly.classList.remove('is-active');
    orderFly.style.transition = 'none';
    orderFly.style.opacity = '0';
  }

  function setFlyRect(rect) {
    if (!orderFly) return;
    orderFly.style.left = rect.left + 'px';
    orderFly.style.top = rect.top + 'px';
    orderFly.style.width = rect.width + 'px';
    orderFly.style.height = rect.height + 'px';
  }

  function moveFly(rect, duration, scale) {
    if (!orderFly) return;
    const ease = 'cubic-bezier(.2,.8,.2,1)';
    orderFly.style.transition = [
      'left ' + duration + 's ' + ease,
      'top ' + duration + 's ' + ease,
      'width ' + duration + 's ' + ease,
      'height ' + duration + 's ' + ease,
      'transform ' + duration + 's ' + ease
    ].join(', ');
    setFlyRect(rect);
    orderFly.style.transform = scale;
  }

  function showOrderPanel() {
    if (!orderModal) return;
    orderModal.classList.add('is-open', 'is-assembling', 'is-assembled');
    window.requestAnimationFrame(() => {
      if (orderCloseButton) orderCloseButton.focus();
    });
  }

  function playCardFly(data) {
    if (!orderFly || !orderFlyImg || !orderThumb || reduceMotion || !data.trigger) {
      showOrderPanel();
      return;
    }
    const card = data.trigger.closest ? data.trigger.closest('.product-card') : null;
    const media = card ? card.querySelector('.product-media') : null;
    const img = media ? media.querySelector('img') : null;
    if (!media || !img) {
      showOrderPanel();
      return;
    }

    const from = media.getBoundingClientRect();
    const thumb = orderThumb.getBoundingClientRect();
    const popW = Math.min(360, window.innerWidth * 0.7);
    const popH = popW * 0.66;
    const popRect = {
      left: (window.innerWidth - popW) / 2,
      top: (window.innerHeight - popH) / 2,
      width: popW,
      height: popH
    };

    resetFly();
    orderFlyImg.src = img.currentSrc || img.src;
    orderFly.classList.add('is-active');
    orderFly.style.transition = 'none';
    setFlyRect(from);
    orderFly.style.opacity = '1';
    orderFly.style.transform = 'scale(1)';
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (!modalOpen || !orderFly) return;
        moveFly(popRect, 0.32, 'scale(1.1)');
        flyTimers.push(window.setTimeout(() => {
          if (!modalOpen || !orderModal) return;
          orderModal.classList.add('is-open');
          window.requestAnimationFrame(() => {
            if (!modalOpen || !orderFly) return;
            moveFly(thumb, 0.4, 'scale(1)');
          });
          flyTimers.push(window.setTimeout(() => {
            if (!modalOpen || !orderModal) return;
            orderFly.style.opacity = '0';
            orderFly.classList.remove('is-active');
            orderModal.classList.add('is-assembled');
            flyTimers.push(window.setTimeout(() => {
              if (!modalOpen || !orderModal) return;
              orderModal.classList.add('is-assembling');
            }, 80));
            flyTimers.push(window.setTimeout(() => {
              if (orderCloseButton) orderCloseButton.focus();
            }, 760));
          }, 420));
        }, 300));
      });
    });
  }

  function openOrder(data) {
    if (!orderModal) return;
    orderState = { name: data.name, size: data.size, unitPrice: data.unitPrice, qty: 1, trigger: data.trigger || document.activeElement };
    lastFocusedElement = orderState.trigger;
    if (orderTitle) orderTitle.textContent = orderState.name;
    if (orderSize) orderSize.textContent = orderState.size;
    if (orderQtyOutput) orderQtyOutput.textContent = '01';
    if (orderThumb) {
      const card = orderState.trigger && orderState.trigger.closest ? orderState.trigger.closest('.product-card') : null;
      const img = card ? card.querySelector('.product-media img') : null;
      if (img) orderThumb.src = img.currentSrc || img.src;
    }
    updateOrderTotal();
    orderModal.hidden = false;
    modalOpen = true;
    setBodyLock();
    playCardFly(orderState);
  }

  function closeOrder() {
    if (!modalOpen || !orderModal) return;
    modalOpen = false;
    orderModal.classList.remove('is-open', 'is-assembling', 'is-assembled');
    resetFly();
    setBodyLock();
    window.setTimeout(() => {
      if (!modalOpen) orderModal.hidden = true;
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus({ preventScroll: true });
      }
    }, 460);
  }

  if (orderModal) {
    orderModal.querySelectorAll('[data-close-order]').forEach((button) => {
      button.addEventListener('click', closeOrder);
    });
    orderModal.querySelectorAll('[data-qty]').forEach((button) => {
      button.addEventListener('click', () => {
        const change = Number(button.dataset.qty) || 0;
        setOrderQuantity(orderState.qty + change);
      });
    });
    orderModal.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') return;
      const focusable = Array.from(orderModal.querySelectorAll('a[href], button:not([disabled])'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (modalOpen) closeOrder();
      else if (menuOpen) closeMenu();
    }
  });

  productCards.forEach((card) => {
    const media = card.querySelector('.product-media');
    const original = media ? media.querySelector('img') : null;
    if (media && original) {
      const src = original.getAttribute('src');
      const alt = original.getAttribute('alt') || '';
      const slider = document.createElement('div');
      slider.className = 'media-slider';

      const slideA = document.createElement('div');
      slideA.className = 'media-slide is-active';
      slideA.appendChild(original);

      const slideB = document.createElement('div');
      slideB.className = 'media-slide view-b';
      const imgB = document.createElement('img');
      imgB.src = src;
      imgB.alt = alt + ' — góc nhìn khác';
      imgB.loading = 'lazy';
      slideB.appendChild(imgB);

      slider.append(slideA, slideB);
      media.insertBefore(slider, media.firstChild);

      let slideIndex = 0;
      const showSlide = (index) => {
        slideIndex = (index + 2) % 2;
        [slideA, slideB].forEach((slide, i) => slide.classList.toggle('is-active', i === slideIndex));
      };
      let direction = 1;
      let autoTimer = 0;
      const autoStep = () => {
        const target = slideIndex + direction;
        if (target < 0 || target > 1) direction *= -1;
        showSlide(slideIndex + direction);
      };
      const startAuto = () => {
        if (autoTimer) return;
        autoTimer = window.setInterval(() => {
          if (slideA.isConnected && !document.hidden) autoStep();
        }, 2400);
      };
      const stopAuto = () => {
        if (autoTimer) window.clearInterval(autoTimer);
        autoTimer = 0;
      };
      media.addEventListener('pointerenter', stopAuto);
      media.addEventListener('pointerleave', startAuto);
      media.addEventListener('focusin', stopAuto);
      media.addEventListener('focusout', startAuto);
      startAuto();
    }

    const chips = Array.from(card.querySelectorAll('.price-chip'));
    const priceOutput = card.querySelector('[data-current-price]');
    const buyButton = card.querySelector('[data-buy]');
    if (!chips.length) return;

    let selected = { size: chips[0].dataset.size || '', price: parsePrice(chips[0].dataset.price) };

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((item) => {
          item.classList.remove('is-selected');
          item.setAttribute('aria-pressed', 'false');
        });
        chip.classList.add('is-selected');
        chip.setAttribute('aria-pressed', 'true');
        selected = { size: chip.dataset.size || '', price: parsePrice(chip.dataset.price) };
        if (priceOutput) priceOutput.textContent = formatPrice(selected.price);
      });
    });

    if (buyButton) {
      buyButton.addEventListener('click', () => {
        openOrder({ name: card.dataset.name || 'Cà Phê Cô Mai', size: selected.size, unitPrice: selected.price, trigger: buyButton });
      });
    }

  });
  function getJourneyEndScroll() {
    if (!infoSection) return 1;
    return Math.max(1, infoSection.offsetHeight - window.innerHeight);
  }

  function getJourneyProgress() {
    if (!infoSection) return 0;
    return clamp((window.scrollY - infoSection.offsetTop) / getJourneyEndScroll(), 0, 1);
  }

  function updateJourney() {
    if (!infoSection) return 0;
    const progress = getJourneyProgress();
    const tail = progress >= 0.88;
    let activeIndex = tail ? infoCards.length - 1 : 0;
    let locked = false;

    infoCards.forEach((card, index) => {
      const start = parseFloat(card.dataset.start || '0');
      const end = parseFloat(card.dataset.end || '1');
      const isActive = !tail && !locked && progress >= start && progress < end;
      if (isActive) {
        locked = true;
        activeIndex = index;
      }
      card.classList.toggle('is-active', isActive);
      if (!reduceMotion) {
        card.setAttribute('aria-hidden', String(!isActive));
      } else {
        card.setAttribute('aria-hidden', 'false');
      }
      if (isActive) {
        const pointerLevels = { 0: '62%', 1: '40%', 2: '55%', 3: '30%', 4: '48%' };
        card.style.setProperty('--pointer-y', pointerLevels[index] || '50%');
        const stage = card.parentElement;
        const stageRect = stage.getBoundingClientRect();
        const cardLeft = stageRect.left + card.offsetLeft;
        const cardRight = cardLeft + card.offsetWidth;
        const toCentre = card.dataset.side === 'left'
          ? window.innerWidth / 2 - cardRight - 17
          : cardLeft - window.innerWidth / 2 - 17;
        card.style.setProperty('--pointer-len', Math.max(48, Math.round(toCentre)) + 'px');
        window.setTimeout(() => {
          if (!card.classList.contains('is-active')) return;
          const finalRect = card.getBoundingClientRect();
          const finalDist = card.dataset.side === 'left'
            ? window.innerWidth / 2 - finalRect.right - 12
            : finalRect.left - window.innerWidth / 2 - 12;
          card.style.setProperty('--pointer-len', Math.max(48, Math.round(finalDist)) + 'px');
        }, 900);
      }
    });

    if (journeyCount) {
      journeyCount.textContent = String(activeIndex + 1).padStart(2, '0') + ' / 05';
    }

    if (journeyRail) {
      const railProgress = clamp((progress - 0.12) / 0.76, 0, 1);
      journeyRail.style.transform = 'scaleX(' + railProgress.toFixed(4) + ')';
    }

    if (pourHeading) {
      pourHeading.classList.toggle('is-dim', progress > 0.2);
    }

    if (pourEnd) {
      pourEnd.classList.toggle('is-visible', progress >= 0.86 && progress < 0.995);
    }

    infoDots.forEach((dot, index) => {
      dot.classList.toggle('is-active', index === activeIndex);
    });

    return progress;
  }

  infoDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const card = infoCards[Number(dot.dataset.gotoPanel)];
      if (!card) return;
      const start = parseFloat(card.dataset.start || '0');
      const end = parseFloat(card.dataset.end || '1');
      const targetProgress = (start + end) / 2;
      window.scrollTo({
        top: infoSection.offsetTop + targetProgress * getJourneyEndScroll(),
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    });
  });
  const sceneHost = document.getElementById('webgl');
  const pourEnabled = Boolean(infoSection && sceneHost);
  let renderer = null;
  let scene = null;
  let camera = null;
  let machineGroup = null;
  let cupGroup = null;
  let coffeeSurface = null;
  let coffeeEdge = null;
  let coffeeBody = null;
  let coffeePool = null;
  let coffeeFunnel = null;
  let dripMesh = null;
  let cremaFoam = null;
  let bubblesGroup = null;
  let streamGroup = null;
  let streamMesh = null;
  let streamCore = null;
  let streamGlow = null;
  let streamImpact = null;
  let ripplesGroup = null;
  let streamLight = null;
  let steamGroup = null;
  let beanGroup = null;
  let dustGroup = null;
  let journeyTimeline = null;
  const camState = { x: 0, y: 2.8, z: 9.6, lx: 0, ly: 3.0, lz: 0 };
  let sceneInitialized = false;
  let sceneRunning = false;
  let rafId = 0;
  let lastFrameTime = 0;
  let shownProgress = 0;
  let targetProgress = 0;
  let viewportMobile = window.innerWidth <= 760;
  const spoutLocal = new THREE.Vector3(0, -0.26, 0);
  const spoutWorld = new THREE.Vector3();
  const cupCatchLocal = new THREE.Vector3(0, 0.18, 0);
  const cupCatchWorld = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  function canUseWebGL() {
    try {
      const canvas = document.createElement('canvas');
      return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
    } catch (error) {
      return false;
    }
  }

  function setSceneUnavailable() {
    document.body.classList.add('no-webgl');
    document.body.classList.remove('webgl-ready');
    revealEverything();
    infoCards.forEach((card) => card.setAttribute('aria-hidden', 'false'));
  }

  function makeSoftTexture(white) {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    if (white) {
      gradient.addColorStop(0, 'rgba(255,255,255,0.95)');
      gradient.addColorStop(0.25, 'rgba(255,255,255,0.45)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
    } else {
      gradient.addColorStop(0, 'rgba(255,244,220,0.9)');
      gradient.addColorStop(0.25, 'rgba(255,226,180,0.35)');
      gradient.addColorStop(1, 'rgba(255,220,170,0)');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  function makeEnvironmentTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const base = ctx.createLinearGradient(0, 0, 0, 512);
    base.addColorStop(0, '#24120b');
    base.addColorStop(0.2, '#704320');
    base.addColorStop(0.38, '#d0a061');
    base.addColorStop(0.55, '#35170f');
    base.addColorStop(1, '#050302');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 1024, 512);
    const warm = ctx.createRadialGradient(760, 150, 20, 760, 150, 260);
    warm.addColorStop(0, 'rgba(255,236,196,0.95)');
    warm.addColorStop(0.35, 'rgba(232,175,103,0.45)');
    warm.addColorStop(1, 'rgba(232,175,103,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, 1024, 512);
    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  function metal(color, m, r) {
    return new THREE.MeshPhysicalMaterial({ color, metalness: m, roughness: r, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 1.4 });
  }

  function makeBrushedTexture() {
    const w = 512;
    const h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#b9bdc4';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i += 1) {
      const y = Math.random() * h;
      const light = Math.random() > 0.5;
      ctx.strokeStyle = light ? 'rgba(255,255,255,' + (Math.random() * 0.14) + ')' : 'rgba(0,0,0,' + (Math.random() * 0.14) + ')';
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + (Math.random() - 0.5) * 2);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  }

  function makeUndersideTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#060403';
    ctx.fillRect(0, 0, size, size);
    const glow = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
    glow.addColorStop(0, '#3a3531');
    glow.addColorStop(0.35, '#5c5149');
    glow.addColorStop(0.55, '#b07d3f');
    glow.addColorStop(0.68, '#dca45c');
    glow.addColorStop(0.8, '#8a6a43');
    glow.addColorStop(0.9, '#3a3129');
    glow.addColorStop(1, '#1a1715');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(size / 2, size / 2);
    for (let i = 0; i < 260; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const r1 = 30 + Math.random() * 190;
      const r2 = r1 + 8 + Math.random() * 90;
      ctx.strokeStyle = Math.random() > 0.5
        ? 'rgba(255,226,178,' + (Math.random() * 0.055) + ')'
        : 'rgba(0,0,0,' + (Math.random() * 0.12) + ')';
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
      ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeCremaTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const base = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    base.addColorStop(0, '#6a3d18');
    base.addColorStop(0.06, '#b57834');
    base.addColorStop(0.16, '#dca45e');
    base.addColorStop(0.34, '#bd803b');
    base.addColorStop(0.58, '#d69c55');
    base.addColorStop(0.8, '#ac7030');
    base.addColorStop(1, '#78441c');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    ctx.translate(size / 2, size / 2);
    for (let s = 0; s < 16; s += 1) {
      const phase = (s / 16) * Math.PI * 2 + Math.random() * 0.3;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 2.6; a += 0.05) {
        const r = 18 + a * 28 + s * 1.6;
        const x = Math.cos(a + phase) * r;
        const y = Math.sin(a + phase) * r * 0.96;
        if (a === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = s % 3 === 0
        ? 'rgba(255,226,178,' + (0.16 + Math.random() * 0.14) + ')'
        : 'rgba(96,51,18,' + (0.1 + Math.random() * 0.12) + ')';
      ctx.lineWidth = 3 + Math.random() * 7;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    for (let i = 0; i < 1100; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 238;
      ctx.fillStyle = Math.random() > 0.45
        ? 'rgba(255,231,190,' + (Math.random() * 0.12) + ')'
        : 'rgba(74,39,14,' + (Math.random() * 0.14) + ')';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 0.6 + Math.random() * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  function makeStreamTexture() {
    const w = 64, h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#7c451a');
    grad.addColorStop(0.22, '#b97a38');
    grad.addColorStop(0.46, '#d6a05e');
    grad.addColorStop(0.62, '#bf853f');
    grad.addColorStop(1, '#74400f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    const shine = ctx.createLinearGradient(0, 0, w, 0);
    shine.addColorStop(0, 'rgba(255,236,205,0)');
    shine.addColorStop(0.38, 'rgba(255,236,205,0.20)');
    shine.addColorStop(0.5, 'rgba(255,236,205,0.05)');
    shine.addColorStop(1, 'rgba(255,236,205,0)');
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createMachine() {
    const group = new THREE.Group();
    const brushed = makeBrushedTexture();
    const steel = new THREE.MeshPhysicalMaterial({ color: 0xb4b8be, map: brushed, roughness: 0.36, metalness: 1, clearcoat: 0.45, clearcoatRoughness: 0.32, envMapIntensity: 1.7 });
    const steelBright = new THREE.MeshPhysicalMaterial({ color: 0xeef2f8, roughness: 0.16, metalness: 1, clearcoat: 0.9, clearcoatRoughness: 0.08, envMapIntensity: 2.0 });
    const steelDark = new THREE.MeshPhysicalMaterial({ color: 0x34373b, roughness: 0.42, metalness: 1, envMapIntensity: 1.2 });
    const darkTop = new THREE.MeshPhysicalMaterial({ color: 0x0d0a08, roughness: 0.55, metalness: 0.6, envMapIntensity: 0.8 });
    const undersideMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: makeUndersideTexture(),
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.6,
      clearcoatRoughness: 0.12,
      envMapIntensity: 2.2,
      side: THREE.DoubleSide
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.04, 0.92, 112), steel);
    body.position.y = 0.74;
    group.add(body);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.3, 112), darkTop);
    top.position.y = 1.3;
    group.add(top);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.05, 0.09, 112), steelBright);
    band.position.y = 1.06;
    group.add(band);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.01, 0.18, 32, 128), steel);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.3;
    group.add(rim);
    const rimHi = new THREE.Mesh(new THREE.TorusGeometry(2.01, 0.055, 20, 128), steelBright);
    rimHi.rotation.x = Math.PI / 2;
    rimHi.position.y = 0.43;
    group.add(rimHi);
    const glowDisc = new THREE.Mesh(new THREE.CircleGeometry(1.82, 96), undersideMat);
    glowDisc.rotation.x = Math.PI / 2;
    glowDisc.position.y = 0.13;
    group.add(glowDisc);
    const innerLip = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.045, 14, 128), steelBright);
    innerLip.rotation.x = Math.PI / 2;
    innerLip.position.y = 0.12;
    group.add(innerLip);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.1, 32), darkTop);
    hole.rotation.x = Math.PI / 2;
    hole.position.y = 0.115;
    group.add(hole);
    coffeePool = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: makeCremaTexture(),
        roughness: 0.16,
        metalness: 0.04,
        clearcoat: 0.8,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide
      })
    );
    coffeePool.rotation.x = Math.PI;
    coffeePool.position.y = 0.11;
    coffeePool.scale.set(0.001, 0.001, 0.001);
    coffeePool.visible = false;
    group.add(coffeePool);
    const funnelGeo = new THREE.CylinderGeometry(0.42, 0.05, 0.34, 56, 24, true);
    funnelGeo.translate(0, 0.17, 0); // pivot at the narrow foot, grows upward
    coffeeFunnel = new THREE.Mesh(
      funnelGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: makeStreamTexture(),
        emissive: 0x5a2a08,
        emissiveIntensity: 0.16,
        roughness: 0.18,
        metalness: 0.02,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide
      })
    );
    coffeeFunnel.position.y = -0.26;
    coffeeFunnel.scale.set(0.001, 1, 0.001);
    coffeeFunnel.visible = false;
    group.add(coffeeFunnel);
    dripMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 18, 14),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: makeStreamTexture(), roughness: 0.16, clearcoat: 0.8, transparent: true, opacity: 0.95 })
    );
    dripMesh.position.y = -0.3;
    dripMesh.visible = false;
    group.add(dripMesh);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.018, 8, 128), darkTop);
    seam.rotation.x = Math.PI / 2;
    seam.position.y = 0.51;
    group.add(seam);

    group.position.set(0, 5.1, 0);
    group.scale.setScalar(1.05);
    return group;
  }

  function createRegalCup() {
    const group = new THREE.Group();
    const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.06, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.8 });
    const rimMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.0 });
    const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xd8b87e, metalness: 0.9, roughness: 0.2, envMapIntensity: 1.8 });

    const H = 1.28;
    const WALL = 0.08;
    const outerRadius = (t) => 0.4 + 0.68 * Math.pow(t, 0.58);
    const innerRadius = (t) => Math.max(0.08, outerRadius(t) - WALL);
    const profile = [];
    const N = 56;
    profile.push(new THREE.Vector2(0, 0));
    profile.push(new THREE.Vector2(outerRadius(0), 0));
    for (let i = 1; i <= N; i += 1) {
      const t = i / N;
      profile.push(new THREE.Vector2(outerRadius(t), t * H));
    }
    for (let i = N; i >= 0; i -= 1) {
      const t = i / N;
      const y = 0.14 + t * (H - 0.14);
      profile.push(new THREE.Vector2(innerRadius(t), y));
    }
    profile.push(new THREE.Vector2(0, 0.14));
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(profile, 128), porcelain);
    group.add(bowl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(outerRadius(1) - WALL * 0.5, WALL * 0.52, 20, 128), rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = H;
    group.add(rim);
    const foot = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 16, 96), porcelain);
    foot.rotation.x = Math.PI / 2;
    foot.position.y = 0.035;
    group.add(foot);
    const handlePts = [
      new THREE.Vector3(0.72, 0.38, 0),
      new THREE.Vector3(1.02, 0.28, 0),
      new THREE.Vector3(1.42, 0.42, 0),
      new THREE.Vector3(1.50, 0.72, 0),
      new THREE.Vector3(1.30, 0.96, 0),
      new THREE.Vector3(0.98, 1.02, 0)
    ];
    const handleCurve = new THREE.CatmullRomCurve3(handlePts, false, 'catmullrom', 0.5);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 80, 0.105, 20, false), porcelain);
    group.add(handle);
    [handlePts[0], handlePts[handlePts.length - 1]].forEach((p) => {
      const joint = new THREE.Mesh(new THREE.SphereGeometry(0.108, 20, 16), porcelain);
      joint.position.copy(p);
      group.add(joint);
    });
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.6, 0.07, 96), porcelain);
    saucer.position.y = 0.012;
    group.add(saucer);
    const saucerWell = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.012, 10, 96), goldMat);
    saucerWell.rotation.x = Math.PI / 2;
    saucerWell.position.y = 0.05;
    group.add(saucerWell);
    const saucerLip = new THREE.Mesh(new THREE.TorusGeometry(1.43, 0.016, 10, 96), goldMat);
    saucerLip.rotation.x = Math.PI / 2;
    saucerLip.position.y = 0.05;
    group.add(saucerLip);
    const rimGold = new THREE.Mesh(new THREE.TorusGeometry(outerRadius(1) - WALL * 0.5, 0.012, 10, 128), goldMat);
    rimGold.rotation.x = Math.PI / 2;
    rimGold.position.y = H + 0.005;
    group.add(rimGold);
    const surfaceY = 0.14 + (H - 0.14) * 0.84;
    const surfaceR = innerRadius((surfaceY - 0.14) / (H - 0.14)) * 0.985;
    const fillH = surfaceY - 0.14;
    coffeeBody = new THREE.Mesh(
      new THREE.CylinderGeometry(innerRadius(1) * 0.97, innerRadius(0.2) * 0.97, 1, 72, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0x2a1207,
        roughness: 0.18,
        metalness: 0.06,
        clearcoat: 0.55,
        clearcoatRoughness: 0.14,
        side: THREE.DoubleSide
      })
    );
    coffeeBody.position.y = 0.14 + fillH / 2;
    coffeeBody.scale.set(0.001, 0.001, 0.001);
    coffeeBody.visible = false;
    group.add(coffeeBody);

    coffeeSurface = new THREE.Mesh(new THREE.CircleGeometry(surfaceR, 96), new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: makeCremaTexture(),
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.7,
      clearcoatRoughness: 0.16
    }));
    coffeeSurface.rotation.x = -Math.PI / 2;
    coffeeSurface.position.y = surfaceY;
    coffeeSurface.scale.setScalar(0.001);
    coffeeSurface.visible = false;
    group.add(coffeeSurface);

    cremaFoam = new THREE.Mesh(
      new THREE.RingGeometry(surfaceR * 0.62, surfaceR * 0.99, 96),
      new THREE.MeshBasicMaterial({ color: 0xdba469, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
    );
    cremaFoam.rotation.x = -Math.PI / 2;
    cremaFoam.position.y = surfaceY + 0.002;
    cremaFoam.scale.setScalar(0.001);
    cremaFoam.visible = false;
    group.add(cremaFoam);

    coffeeEdge = new THREE.Mesh(new THREE.RingGeometry(surfaceR * 0.92, surfaceR, 96), new THREE.MeshBasicMaterial({ color: 0xf0c895, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    coffeeEdge.rotation.x = -Math.PI / 2;
    coffeeEdge.position.y = surfaceY + 0.003;
    coffeeEdge.scale.setScalar(0.001);
    coffeeEdge.visible = false;
    group.add(coffeeEdge);
    bubblesGroup = new THREE.Group();
    const bubbleMat = new THREE.MeshPhysicalMaterial({ color: 0xe8bd85, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.7 });
    for (let i = 0; i < 9; i += 1) {
      const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.014 + (i % 3) * 0.012, 12, 10), bubbleMat);
      const angle = (i / 9) * Math.PI * 2 + Math.random() * 0.5;
      bubble.userData = { angle, radius: 0.3 + Math.random() * 0.5, phase: Math.random() * 6.28 };
      bubblesGroup.add(bubble);
    }
    bubblesGroup.visible = false;
    group.add(bubblesGroup);

    group.visible = true;
    return group;
  }

  function createStream() {
    const group = new THREE.Group();
    const geom = new THREE.CylinderGeometry(0.055, 0.085, 1, 32, 56, true);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: makeStreamTexture(),
      emissive: 0x5a2a08,
      emissiveIntensity: 0.16,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.96
    });
    streamMesh = new THREE.Mesh(geom, mat);
    streamMesh.position.y = -0.5;
    group.add(streamMesh);
    streamCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.028, 1, 12, 24, true),
      new THREE.MeshBasicMaterial({ color: 0xf0bd80, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    streamCore.position.y = -0.5;
    group.add(streamCore);
    streamGlow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.016, 1, 10, 24, true),
      new THREE.MeshBasicMaterial({ color: 0xffd3a0, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    streamGlow.position.set(-0.022, -0.5, 0.038);
    group.add(streamGlow);

    streamImpact = new THREE.Mesh(
      new THREE.RingGeometry(0.02, 0.07, 40),
      new THREE.MeshBasicMaterial({ color: 0xd89a5a, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    streamImpact.rotation.x = -Math.PI / 2;
    group.add(streamImpact);
    ripplesGroup = new THREE.Group();
    for (let i = 0; i < 2; i += 1) {
      const ripple = new THREE.Mesh(
        new THREE.RingGeometry(0.05, 0.07, 48),
        new THREE.MeshBasicMaterial({ color: 0xf0c390, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      ripple.rotation.x = -Math.PI / 2;
      ripple.userData.offset = i * 0.5;
      ripplesGroup.add(ripple);
    }
    group.add(ripplesGroup);

    group.visible = false;
    return group;
  }

  function createSteam() {
    const group = new THREE.Group();
    const texture = makeSoftTexture(true);
    const count = viewportMobile ? 18 : 32;
    for (let i = 0; i < count; i += 1) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: texture,
        color: i % 3 === 0 ? 0xffd9b0 : 0xfff1dd,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      sprite.userData = {
        phase: Math.random(),
        speed: 0.18 + Math.random() * 0.16,
        x: (Math.random() - 0.5) * 0.45,
        z: (Math.random() - 0.5) * 0.26,
        drift: 0.06 + Math.random() * 0.14
      };
      group.add(sprite);
    }
    group.visible = false;
    return group;
  }

  function createBeans() {
    const group = new THREE.Group();
    const geo = new THREE.SphereGeometry(0.09, 10, 8);
    geo.scale(1, 0.68, 0.58);
    const mat = metal(0x3b1d11, 0.25, 0.45);
    const count = viewportMobile ? 24 : 42;
    for (let i = 0; i < count; i += 1) {
      const m = new THREE.Mesh(geo, mat);
      const a = Math.random() * Math.PI * 2;
      const r = 1.8 + Math.random() * 3.2;
      m.position.set(Math.cos(a) * r, -8.4 + Math.random() * 0.08, Math.sin(a) * r * 0.6 - 0.5);
      m.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
      m.scale.setScalar(0.6 + Math.random() * 0.9);
      group.add(m);
    }
    return group;
  }

  function createDust() {
    const count = viewportMobile ? 90 : 180;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = -8.4 + Math.random() * 6;
      pos[i * 3 + 2] = -4 + Math.random() * 8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe2bf86, size: 0.03, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
  }

  function updateStream(progress, time) {
    if (!streamGroup || !machineGroup) return;
    const gather = smoothstep(0.004, 0.08, progress);
    const funnelGrow = smoothstep(0.06, 0.18, progress);
    if (coffeePool) {
      coffeePool.visible = gather > 0.001;
      if (coffeePool.visible) {
        const s = 0.1 + 0.9 * gather;
        coffeePool.scale.set(s, s * 0.26, s);
        coffeePool.material.opacity = 0.12 + gather * 0.8;
      }
    }
    if (coffeeFunnel) {
      coffeeFunnel.visible = funnelGrow > 0.001;
      if (coffeeFunnel.visible) {
        const wide = 0.35 + 0.65 * funnelGrow;
        coffeeFunnel.scale.set(wide, Math.max(0.01, funnelGrow), wide);
        coffeeFunnel.material.opacity = 0.92;
        coffeeFunnel.material.emissiveIntensity = 0.08 + funnelGrow * 0.1;
      }
    }

    const pour = smoothstep(0.19, 0.25, progress);
    const flow = smoothstep(0.2, 0.7, progress);
    if (dripMesh) {
      const dripPhase = smoothstep(0.13, 0.18, progress) * (1 - smoothstep(0.24, 0.3, progress));
      dripMesh.visible = dripPhase > 0.01;
      if (dripMesh.visible) {
        const t = (time * 1.35) % 1;
        dripMesh.position.set(0, -0.3 - t * 0.55, 0);
        dripMesh.scale.set(0.72 + 0.28 * (1 - t), 1.25 - 0.35 * (1 - t), 0.72 + 0.28 * (1 - t));
        dripMesh.material.opacity = dripPhase * (0.9 - t * 0.45);
      }
    }

    streamGroup.visible = pour > 0.001;
    if (!streamGroup.visible) {
      if (streamLight) streamLight.intensity = 0;
      if (ripplesGroup) ripplesGroup.visible = false;
      return;
    }

    machineGroup.updateMatrixWorld(true);
    spoutWorld.copy(spoutLocal).applyMatrix4(machineGroup.matrixWorld);
    if (cupGroup) {
      cupGroup.updateMatrixWorld(true);
      cupCatchWorld.copy(cupCatchLocal).applyMatrix4(cupGroup.matrixWorld);
    }
    const endY = cupGroup ? cupCatchWorld.y : -8.2;
    const fullLen = Math.max(0.15, spoutWorld.y - endY);
    const len = Math.max(0.12, fullLen * flow);

    streamGroup.position.set(spoutWorld.x, spoutWorld.y, spoutWorld.z);
    streamGroup.scale.set(1, len, 1);
    streamMesh.position.set(0, -0.5, 0);
    streamCore.position.set(0, -0.5, 0);
    streamGlow.position.set(-0.022, -0.5, 0.038);

    streamMesh.material.opacity = 0.82 + pour * 0.18;
    streamMesh.material.emissiveIntensity = 0.14 + pour * 0.06;
    streamCore.material.opacity = 0.12 + pour * 0.08;
    streamGlow.material.opacity = 0.08 + pour * 0.06;
    const impact = smoothstep(0.7, 0.78, progress);
    const fillNow = smoothstep(0.72, 0.94, progress);
    const surfaceY = cupGroup && cupGroup.visible
      ? cupGroup.position.y + cupGroup.scale.y * (0.14 + 0.9576 * fillNow)
      : endY;
    const impactLocal = (surfaceY - spoutWorld.y) / len;
    streamImpact.visible = impact > 0.01;
    streamImpact.position.y = impactLocal + 0.014 / len;
    streamImpact.scale.set(1, 1 / len, 1);
    streamImpact.material.opacity = impact * 0.55;

    if (ripplesGroup) {
      ripplesGroup.visible = impact > 0.01;
      if (ripplesGroup.visible) {
        ripplesGroup.children.forEach((ring) => {
          const phase = (time * 0.85 + ring.userData.offset) % 1;
          const s = 0.5 + phase * 2.2;
          ring.position.y = impactLocal + 0.018 / len;
          ring.scale.set(s, s / len, s);
          ring.material.opacity = (1 - phase) * impact * 0.34;
        });
      }
    }

    if (streamLight) {
      streamLight.position.set(spoutWorld.x, surfaceY + 0.16, spoutWorld.z);
      streamLight.intensity = impact * 1.2 + pour * 0.15;
    }
  }

  function updateSteam(time, progress) {
    if (!steamGroup) return;
    const pour = smoothstep(0.03, 0.12, progress) * (1 - smoothstep(0.86, 0.95, progress));
    const cupSteam = smoothstep(0.74, 0.96, progress);
    const strength = Math.max(pour * 1.05, cupSteam);
    steamGroup.visible = strength > 0.01;
    if (!steamGroup.visible) return;
    const alongStream = pour > 0.01 && progress < 0.7 && streamGroup && streamGroup.visible;
    const len = streamGroup ? streamGroup.scale.y : 0;
    const fillNow = smoothstep(0.88, 1, progress);
    const surfaceY = cupGroup && cupGroup.visible
      ? cupGroup.position.y + cupGroup.scale.y * (0.14 + 0.9576 * fillNow)
      : cupCatchWorld.y;

    steamGroup.children.forEach((s, i) => {
      const d = s.userData;
      const t = (time * d.speed + d.phase) % 1;
      const lift = 0.1 + t * 1.15;
      let ax, ay, az;
      if (alongStream && len > 0) {
        const frac = (i * 0.6180339887 + d.phase) % 1;
        ax = spoutWorld.x + d.x;
        ay = spoutWorld.y - frac * len + 0.02;
        az = spoutWorld.z + d.z;
      } else {
        ax = cupCatchWorld.x + d.x;
        ay = surfaceY + 0.12;
        az = cupCatchWorld.z + d.z;
      }
      s.position.set(
        ax + Math.sin(time * 0.7 + i) * d.drift,
        ay + lift,
        az + Math.cos(time * 0.5 + i) * d.drift * 0.5
      );
      s.material.opacity = (1 - t) * 0.22 * strength;
      const sc = 0.16 + t * 0.42;
      s.scale.set(sc, sc, 1);
    });
  }

  function updateScene(progress, time) {
    if (!scene || !camera) return;
    const mobile = viewportMobile;

    if (machineGroup) {
      machineGroup.position.set(0, 5.1, 0);
      machineGroup.rotation.set(0, 0, 0);
      machineGroup.scale.setScalar(mobile ? 0.78 : 1.05);
    }

    if (cupGroup) {
      cupGroup.visible = true;
      cupGroup.position.set(0, -8.5, 0);
      cupGroup.rotation.set(0, -0.2, 0);
      cupGroup.scale.setScalar(mobile ? 1.5 : 1.85);
    }
    const fill = smoothstep(0.72, 0.94, progress);
    const hasCoffee = fill > 0.001;
    const fillScale = 0.64 + 0.36 * fill;
    const fillY = 0.14 + 0.9576 * fill;

    if (coffeeBody) {
      coffeeBody.visible = hasCoffee;
      if (hasCoffee) {
        coffeeBody.scale.set(fillScale, Math.max(0.02, 0.9576 * fill), fillScale);
        coffeeBody.position.y = 0.14 + (0.9576 * fill) / 2;
      }
    }
    if (coffeeSurface) {
      coffeeSurface.visible = hasCoffee;
      if (hasCoffee) {
        coffeeSurface.position.y = fillY;
        coffeeSurface.scale.setScalar(fillScale);
      }
    }
    if (cremaFoam) {
      cremaFoam.visible = hasCoffee;
      if (hasCoffee) {
        cremaFoam.position.y = fillY + 0.002;
        cremaFoam.scale.setScalar(fillScale);
        cremaFoam.material.opacity = 0.26;
      }
    }
    if (coffeeEdge) {
      coffeeEdge.visible = hasCoffee;
      if (hasCoffee) {
        coffeeEdge.position.y = fillY + 0.003;
        coffeeEdge.scale.setScalar(fillScale);
      }
    }
    if (bubblesGroup) {
      bubblesGroup.visible = fill > 0.05 && fill < 0.999;
      if (bubblesGroup.visible) {
        bubblesGroup.children.forEach((bubble) => {
          const d = bubble.userData;
          const bob = Math.sin(time * 2.2 + d.phase) * 0.012;
          bubble.position.set(
            Math.cos(d.angle) * d.radius * fillScale,
            fillY + 0.014 + bob,
            Math.sin(d.angle) * d.radius * fillScale
          );
        });
      }
    }

    updateStream(progress, time);
    updateSteam(time, progress);

    if (beanGroup) beanGroup.rotation.y = time * 0.015;
    if (dustGroup) {
      dustGroup.rotation.y = time * 0.01;
      dustGroup.position.y = Math.sin(time * 0.2) * 0.03;
    }
    const orbit = smoothstep(0.12, 0.86, progress) * Math.PI * 2;
    const cos = Math.cos(orbit);
    const sin = Math.sin(orbit);
    camera.position.set(
      camState.x * cos + camState.z * sin,
      camState.y,
      -camState.x * sin + camState.z * cos
    );
    lookTarget.set(camState.lx, camState.ly, camState.lz);
    camera.lookAt(lookTarget);
  }

  function renderScene(progress, time) {
    updateScene(progress, time);
    if (renderer && scene && camera) renderer.render(scene, camera);
  }

  function setupJourneyTimeline() {
    if (!window.gsap || !window.ScrollTrigger || !infoSection) return;
    const gsap = window.gsap;
    const { ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);
    if (journeyTimeline && journeyTimeline.scrollTrigger) journeyTimeline.scrollTrigger.kill();
    if (journeyTimeline) journeyTimeline.kill();

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: infoSection,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.5,
        invalidateOnRefresh: true
      }
    });

    tl.to(camState, { x: 0, y: 2.75, z: 9.5, lx: 0, ly: 2.9, duration: 0.08, ease: 'none' }, 0)
      .to(camState, { x: 0, y: 2.4, z: 9.1, lx: 0, ly: 2.0, duration: 0.14, ease: 'none' }, 0.08)
      .to(camState, { x: 0, y: 2.0, z: 8.8, lx: 0, ly: 0.6, duration: 0.14, ease: 'none' }, 0.22)
      .to(camState, { x: 0, y: 1.2, z: 8.5, lx: 0, ly: -1.4, duration: 0.14, ease: 'none' }, 0.36)
      .to(camState, { x: 0, y: -0.4, z: 8.2, lx: 0, ly: -3.4, duration: 0.14, ease: 'none' }, 0.50)
      .to(camState, { x: 0, y: -2.0, z: 7.9, lx: 0, ly: -5.0, duration: 0.14, ease: 'none' }, 0.64)
      .to(camState, { x: 0, y: -3.4, z: 7.6, lx: 0, ly: -6.2, duration: 0.12, ease: 'none' }, 0.78)
      .to(camState, { x: 0, y: -4.9, z: 6.8, lx: 0, ly: -7.4, duration: 0.10, ease: 'none' }, 0.90);

    journeyTimeline = tl;
    ScrollTrigger.refresh();
  }

  function initScene() {
    if (!pourEnabled || sceneInitialized || !sceneHost || !canUseWebGL()) {
      if (!pourEnabled) return;
      if (!canUseWebGL()) setSceneUnavailable();
      return;
    }
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      sceneHost.appendChild(renderer.domElement);

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x0b0705, 0.028);
      scene.environment = makeEnvironmentTexture();

      camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 60);
      camera.position.set(camState.x, camState.y, camState.z);

      scene.add(new THREE.AmbientLight(0xffe6c7, 0.45));
      const key = new THREE.DirectionalLight(0xffd29b, 2.2);
      key.position.set(5, 7, 6);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0x8ca0ff, 0.35);
      fill.position.set(-6, 2, 3);
      scene.add(fill);
      const rim = new THREE.PointLight(0xffa860, 4.5, 30, 2);
      rim.position.set(-2, 3.5, -4);
      scene.add(rim);
      const spot = new THREE.SpotLight(0xffd8a8, 6, 20, Math.PI / 6, 0.5, 1.6);
      spot.position.set(2, 7, 5);
      scene.add(spot);
      streamLight = new THREE.PointLight(0xffa552, 0, 5, 2);
      scene.add(streamLight);

      const floor = new THREE.Mesh(new THREE.CircleGeometry(8, 64), new THREE.MeshStandardMaterial({ color: 0x120b08, roughness: 0.95, metalness: 0.05 }));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -8.55;
      scene.add(floor);

      machineGroup = createMachine();
      scene.add(machineGroup);
      cupGroup = createRegalCup();
      scene.add(cupGroup);
      streamGroup = createStream();
      scene.add(streamGroup);
      steamGroup = createSteam();
      scene.add(steamGroup);
      beanGroup = createBeans();
      scene.add(beanGroup);
      dustGroup = createDust();
      scene.add(dustGroup);

      sceneInitialized = true;
      document.body.classList.add('webgl-ready');
      setupJourneyTimeline();
      onSceneResize();
      renderScene(0, 0);
    } catch (error) {
      console.warn('Cà Phê Cô Mai: 3D scene unavailable.', error);
      setSceneUnavailable();
    }
  }

  function sceneShouldRun() {
    return sceneInitialized && !reduceMotion && !document.hidden;
  }

  function startSceneLoop() {
    if (sceneRunning || !sceneShouldRun()) return;
    sceneRunning = true;
    lastFrameTime = performance.now();
    const tick = (now) => {
      if (!sceneShouldRun()) {
        sceneRunning = false;
        return;
      }
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;
      shownProgress += (targetProgress - shownProgress) * (1 - Math.exp(-dt * 6));
      renderScene(shownProgress, now * 0.001);
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
  }

  function stopSceneLoop() {
    sceneRunning = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function onSceneResize() {
    viewportMobile = window.innerWidth <= 760;
    if (!renderer || !camera) return;
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, viewportMobile ? 1.5 : 1.8));
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    if (machineGroup) {
      machineGroup.position.x = 0;
      machineGroup.scale.setScalar(viewportMobile ? 0.78 : 1.05);
    }
  }

  window.addEventListener('resize', onSceneResize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSceneLoop();
    else startSceneLoop();
  });
  let scrollFrame = 0;

  function updateOnScroll() {
    updateHeader();
    updateActiveNav();
    targetProgress = updateJourney();
    if (sceneShouldRun()) {
      if (!sceneRunning) startSceneLoop();
    } else {
      stopSceneLoop();
    }
  }

  function onScroll() {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      updateOnScroll();
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    updateActiveNav();
    updateJourney();
  }, { passive: true });
  function handleMotionPreference() {
    reduceMotion = motionQuery.matches;
    if (reduceMotion) {
      stopSceneLoop();
      document.body.classList.remove('webgl-ready');
      revealEverything();
      infoCards.forEach((card) => card.setAttribute('aria-hidden', 'false'));
    } else {
      if (!pourEnabled) return;
      if (!sceneInitialized) initScene();
      if (sceneInitialized) {
        document.body.classList.add('webgl-ready');
        startSceneLoop();
        targetProgress = updateJourney() || 0;
      }
    }
  }

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', handleMotionPreference);
  } else if (typeof motionQuery.addListener === 'function') {
    motionQuery.addListener(handleMotionPreference);
  }

  updateHeader();
  updateActiveNav();
  updateJourney();

  if (reduceMotion) {
    revealEverything();
    infoCards.forEach((card) => card.setAttribute('aria-hidden', 'false'));
  } else if (pourEnabled) {
    initScene();
    if (!sceneInitialized) setSceneUnavailable();
  }

  targetProgress = updateJourney() || 0;
  shownProgress = targetProgress;
  if (sceneInitialized) startSceneLoop();
})();
