const { test, expect } = require('@playwright/test');

test('four unified banners preserve subjects, controls and image proportions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await page.goto('/app.html');
  await page.getByRole('button',{ name:'Browse as guest' }).click();
  await expect(page.locator('.hero-slide')).toHaveCount(4);
  await expect(page.locator('#hero-playback')).toHaveCount(0);
  for (const theme of ['light','dark']) {
    if (theme==='dark') await page.locator('#theme-toggle-btn').click();
    for(let index=0;index<4;index++) {
      await page.locator('[data-hero-dot="'+index+'"]').click();
      const slide=page.locator('.hero-slide').nth(index);
      await expect(slide).toHaveAttribute('aria-hidden','false');
      await expect(slide.locator('.hero-cta-btn')).toBeEnabled();
      await expect.poll(()=>slide.locator('img').evaluate(i=>i.complete&&i.naturalWidth>0)).toBe(true);
      const metrics=await slide.evaluate(el=>{
        const image=el.querySelector('img'),content=el.querySelector('.hero-content'),button=el.querySelector('.hero-cta-btn');
        const bounds=el.getBoundingClientRect(),im=image.getBoundingClientRect(),copy=content.getBoundingClientRect(),cta=button.getBoundingClientRect();
        return {
          imagePosition:getComputedStyle(el.querySelector('.hero-media')).position,
          fit:getComputedStyle(image).objectFit,
          fullHeight:im.top>=bounds.top-1&&im.bottom<=bounds.bottom+1,
          copyInside:copy.top>=bounds.top&&cta.bottom<=bounds.bottom-44&&cta.right<=bounds.right,
          imageInside:im.left>=bounds.left-1&&im.right<=bounds.right+1,
          simultaneous:copy.top<im.bottom&&copy.bottom>im.top
        };
      });
      expect(metrics.imagePosition).toBe('absolute');
      expect(metrics.fit).toBe(page.viewportSize().width<640?'cover':'contain');
      expect(metrics.fullHeight).toBe(true);
      expect(metrics.copyInside).toBe(true);
      expect(metrics.imageInside).toBe(true);
      expect(metrics.simultaneous).toBe(true);
    }
  }
  await page.locator('[data-hero-dot="3"]').click();
  await page.locator('.hero-slide').nth(3).getByRole('button',{name:'Explore giving'}).click();
  await expect(page.locator('#care-request-form')).toBeVisible();
  await expect(page.locator('#app-modal-body')).toContainText('Nothing is sent to Lensmake.');
});

test('five views, modal and navigation remain usable at this viewport', async ({ page })=>{
  await page.goto('/app.html');
  await page.getByRole('button',{name:'Browse as guest'}).click();
  for(const name of ['home','shop','fit','care','profile']) {
    await page.locator('[data-nav="'+name+'"]').click();
    await expect(page.locator('#view-'+name)).toBeVisible();
    const bounds=await page.locator('.bottom-nav').boundingBox();
    expect(bounds.y+bounds.height).toBeLessThanOrEqual(page.viewportSize().height+1);
    for(const button of await page.locator('.bottom-nav-btn').all()) {
      const box=await button.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  }
  await page.locator('[data-nav="shop"]').click();
  await page.locator('#shop-product-grid [data-detail-id="bj-tr-m1"]').first().click();
  const modal=await page.locator('.modal-sheet').boundingBox();
  expect(modal.x).toBeGreaterThanOrEqual(0);
  expect(modal.x+modal.width).toBeLessThanOrEqual(page.viewportSize().width+1);
  expect(modal.height).toBeLessThanOrEqual(page.viewportSize().height);
  await page.keyboard.press('Escape');
  await expect(page.locator('#app-modal-backdrop')).not.toHaveClass(/open/);
});
