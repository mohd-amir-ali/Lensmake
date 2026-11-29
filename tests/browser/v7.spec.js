const { test, expect } = require('@playwright/test');

test('preferred name and persistent playback preferences',async({page})=>{
  await page.goto('/app.html');
  await page.locator('#auth-name').fill('Amir');
  await page.getByRole('button',{name:'Enter Lensmake Studio'}).click();
  await expect(page.locator('#home-greeting')).toHaveText('Hi there, Amir!');
  await expect(page.locator('#connection-status')).toBeHidden();
  await page.locator('[data-nav="profile"]').click();
  await page.locator('.playback-preferences summary').click();
  await page.locator('#brand-playback').selectOption('still');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-brand-static','true');
  await page.locator('[data-nav="home"]').click();
  await expect(page.locator('#home-greeting')).toHaveText('Hi there, Amir!');
  await expect(page.locator('.brand-group:not([aria-hidden]) img')).toHaveCount(20);
  await expect(page.locator('.brand-track').first()).toHaveCSS('animation-name','none');
  await expect(page.locator('#home-partners-strip button, #home-partners-strip a')).toHaveCount(0);
});

test('3.5-second rotation fills its capsule and accepts left and right swipes',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/app.html');await page.getByRole('button',{name:'Browse as guest'}).click();
  const hero=page.locator('#hero-carousel');await hero.scrollIntoViewIfNeeded();
  await page.locator('[data-hero-dot="0"]').click();
  await expect.poll(()=>page.locator('.hero-dot.active .hero-dot-fill').evaluate(el=>el.getAnimations().length)).toBe(1);
  const fill=page.locator('.hero-dot.active .hero-dot-fill');
  await expect.poll(()=>fill.evaluate(el=>{const m=getComputedStyle(el).transform.match(/matrix\(([^,]+)/);return m?Number(m[1]):0;})).toBeGreaterThan(.15);
  await expect(page.locator('[data-hero-dot="1"]')).toHaveAttribute('aria-current','true',{timeout:6500});
  async function swipe(dx,dy=0){
    await hero.evaluate((el,{dx:deltaX,dy:deltaY})=>{
      function fire(type,x,y){
        const pt={clientX:x,clientY:y};
        const ev=new Event(type,{bubbles:true,cancelable:true});
        Object.defineProperty(ev,'touches',{value:type==='touchend'?[]:[pt]});
        Object.defineProperty(ev,'changedTouches',{value:[pt]});
        el.dispatchEvent(ev);
      }
      fire('touchstart',180,200);
      fire('touchmove',180+deltaX,200+deltaY);
      fire('touchend',180+deltaX,200+deltaY);
    },{dx,dy});
  }
  await swipe(-80,4);await expect(page.locator('[data-hero-dot="2"]')).toHaveAttribute('aria-current','true');
  await swipe(80,4);await expect(page.locator('[data-hero-dot="1"]')).toHaveAttribute('aria-current','true');
  await swipe(5,80);await expect(page.locator('[data-hero-dot="1"]')).toHaveAttribute('aria-current','true');
  await expect(page.locator('[data-hero-dot="2"]')).toHaveAttribute('aria-current','true',{timeout:6500});
  await expect(page.locator('#hero-prev, #hero-next, #banner-playback')).toHaveCount(0);
});

test('sample tracker has one current stage without creating checkout history',async({page})=>{
  await page.goto('/app.html');await page.getByRole('button',{name:'Browse as guest'}).click();
  await page.locator('[data-nav="care"]').click();
  await expect(page.locator('#lab-tracker-body')).toContainText('Avery Morgan (fictional customer)');
  await expect(page.locator('.v5-timeline [aria-current="step"]')).toHaveCount(1);
  await expect(page.locator('.v5-timeline [aria-current="step"]')).toContainText('Lens preparation');
  await page.getByRole('button',{name:'Preview next stage'}).click();
  await expect(page.locator('.v5-timeline [aria-current="step"]')).toContainText('Quality check');
  const orders=await page.evaluate(()=>JSON.parse(localStorage.getItem('lensmake_orders_v4')||'[]'));
  expect(orders).toHaveLength(0);
});

test('membership feedback respects reduced motion and avoids repeat celebrations',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/app.html');await page.getByRole('button',{name:'Browse as guest'}).click();
  await page.locator('[data-nav="profile"]').click();
  for(const tier of ['silver','gold','platinum']) {
    await page.locator('[data-select-tier="'+tier+'"]').click();
    await expect(page.locator('#membership-celebration')).toBeVisible();
    await expect(page.locator('#membership-celebration')).toHaveAttribute('data-tier',tier);
    await expect(page.locator('#membership-confetti i')).toHaveCount(0);
    await expect(page.locator('#membership-message')).toContainText('No subscription purchased.');
    await page.locator('#dismiss-celebration').click();
    await page.locator('[data-select-tier="'+tier+'"]').click();
    await expect(page.locator('#membership-celebration')).toBeHidden();
  }
});

test('fit filters handle empty combinations and section artwork loads',async({page})=>{
  await page.goto('/app.html');await page.getByRole('button',{name:'Browse as guest'}).click();
  for(const view of ['shop','fit','care']){
    await page.locator('[data-nav="'+view+'"]').click();
    await expect.poll(()=>page.locator('#view-'+view+' .section-banner img').evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
  }
  await page.locator('[data-nav="fit"]').click();
  await page.locator('[data-face-shape="Diamond"]').click();
  await page.locator('#fit-frame-shape').selectOption('Wayfarer');
  await page.locator('#fit-frame-style').selectOption('Statement');
  await expect(page.locator('#tryon-studio-stage')).toContainText('No frames match');
  await page.locator('#fit-frame-shape').selectOption('All');
  await page.locator('#fit-frame-style').selectOption('All');
  await expect(page.locator('.fit-verdict')).toBeVisible();
});

test('black theme, clear notifications, full-width categories and contained gallery',async({page})=>{
  await page.goto('/app.html');await page.getByRole('button',{name:'Browse as guest'}).click();
  await page.locator('#theme-toggle-btn').click();
  await expect(page.locator('.app-shell')).toHaveCSS('background-color','rgb(0, 0, 0)');
  const rail=await page.locator('.visual-cat-rail').boundingBox();
  const last=await page.locator('.visual-cat-card').last().boundingBox();
  expect(Math.abs(rail.x+rail.width-last.x-last.width)).toBeLessThan(2);
  await page.locator('#home-featured-grid .product-wish-btn').first().click();
  const toast=await page.locator('#toast-banner').boundingBox(),header=await page.locator('.app-topbar').boundingBox();
  expect(toast.y).toBeGreaterThanOrEqual(header.y+header.height+10);
  await page.locator('[data-nav="shop"]').click();
  await page.locator('#shop-product-grid [data-detail-id="bj-tr-m1"]').first().click();
  const viewport=await page.locator('#detail-image-viewport').boundingBox(),photo=await page.locator('#detail-image-viewport img').boundingBox();
  expect(photo.height).toBeLessThanOrEqual(viewport.height+1);
  expect(photo.width).toBeLessThanOrEqual(viewport.width+1);
  await expect(page.locator('#detail-image-viewport img')).toHaveCSS('object-fit','contain');
  await page.keyboard.press('Escape');await page.locator('[data-nav="care"]').click();
  const centres=await page.locator('.v5-timeline li.current').evaluate(el=>{
    const a=getComputedStyle(el,'::before'),b=getComputedStyle(el,'::after');
    return {a:[a.left,a.top,a.boxSizing],b:[b.left,b.top,b.boxSizing]};
  });
  expect(centres.a).toEqual(centres.b);
  expect(centres.a[2]).toBe('border-box');
});
