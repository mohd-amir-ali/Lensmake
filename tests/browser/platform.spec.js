const {test,expect}=require('@playwright/test');
test('website views preserve the active application',async({page})=>{
 await page.goto('/index.html');
 const app=page.frameLocator('#application');await app.getByRole('button',{name:'Browse as guest'}).click();
 await app.locator('[data-nav="shop"]').click();
 for(const [view,width,height] of [['tablet',820,1180],['phone',390,844]]){
  await page.locator('button[data-view="'+view+'"]').click();
  await expect(page.locator('#application')).toHaveCSS('width',width+'px');
  await expect(page.locator('#application')).toHaveCSS('height',height+'px');
  await expect(app.locator('#view-shop')).toBeVisible();
  await page.locator('#rotate-view').click();
  await expect(page.locator('#application')).toHaveCSS('width',height+'px');
  const stage=await page.locator('#platform-stage').boundingBox(),frame=await page.locator('#device-frame').boundingBox();
  expect(frame.width).toBeLessThanOrEqual(stage.width);expect(frame.height).toBeLessThanOrEqual(stage.height);
 }
 await page.locator('button[data-view="native"]').click();await expect(page.locator('#rotate-view')).toBeHidden();
 await expect(app.locator('#view-shop')).toBeVisible();
});
