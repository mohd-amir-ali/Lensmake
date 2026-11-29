const { test, expect } = require('@playwright/test');
async function enter(page) {
  await page.goto('/app.html');
  await page.getByRole('button',{name:'Browse as guest'}).click();
}
test('catalog, themes, detail gallery, filtering and viewport bounds',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await enter(page);
  for(const theme of ['light','dark']){
    if(theme==='dark')await page.locator('#theme-toggle-btn').click();
    await page.locator('[data-nav="shop"]').click();
    await expect(page.locator('#shop-product-grid .product-card')).toHaveCount(32);
    await page.locator('#shop-product-grid [data-detail-id="bj-tr-m1"]').first().click();
    await page.locator('[data-detail-view="1"]').click();
    await expect(page.locator('#detail-image-viewport img')).toHaveAttribute('alt',/side/i);
    await page.locator('#app-modal-close').click();
    await expect(page.locator('#view-shop')).toBeVisible();
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
    expect(overflow).toBe(false);
  }
  await page.locator('#shop-search-input').fill('acuvue');
  await expect(page.locator('#shop-product-grid .product-card')).toHaveCount(4);
  expect(errors).toEqual([]);
});
test('contact quantities, checkout and cancellation persist',async({page})=>{
  await enter(page);await page.locator('[data-nav="shop"]').click();
  await page.locator('#shop-product-grid [data-configure-id="lm-contact-acuvue"]').click();
  await page.locator('#contact-od-qty').fill('2');await page.locator('#contact-os-qty').fill('0');
  await page.locator('#cust-odSph').fill('-1.25');await page.locator('#contact-rx-confirm').check();
  await page.getByRole('button',{name:'Add configured boxes to bag'}).click();
  await page.locator('#header-cart-btn').click();await page.locator('#cart-place-order-btn').click();
  for(const [key,val] of Object.entries({name:'Demo Buyer',email:'test@example.com',phone:'5551234567',address:'Test Street',city:'Test City',region:'Test Region',postal:'12345'}))await page.locator('#checkout-'+key).fill(val);
  await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.locator('#checkout-consent').check();await page.getByRole('button',{name:'Save demo order',exact:true}).click();
  await page.locator('#order-view-tracker').click();await expect(page.locator('#lab-tracker-body')).toContainText('2 x ACUVUE');
  await page.getByRole('button',{name:'Cancel demo order',exact:true}).click();
  await page.reload();await page.locator('[data-nav="care"]').click();
  await expect(page.locator('#lab-tracker-body')).toContainText('Cancelled');
});
test('prescription file persists in IndexedDB',async({page})=>{
  await enter(page);await page.locator('[data-nav="profile"]').click();
  await page.locator('#profile-rx-upload').setInputFiles({name:'demo-prescription.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n%%EOF')});
  await expect(page.locator('#profile-rx-photo-status')).toContainText('demo-prescription.pdf');
  await page.reload();await page.locator('[data-nav="profile"]').click();
  await page.locator('#rx-preview-btn').click();
  await expect(page.locator('#app-modal-body')).toContainText('demo-prescription.pdf');
  await expect(page.getByRole('link',{name:'Download file'})).toHaveAttribute('href',/^blob:/);
});
