const {test,expect}=require('@playwright/test');

// Composite translucent surfaces before calculating icon contrast.
async function iconMetrics(locator) {
 return locator.evaluateAll(nodes=>nodes.map(el=>{
  const rgb=s=>s.match(/[\d.]+/g).map(Number);
  let bg=[255,255,255];const ancestors=[];
  for(let n=el;n;n=n.parentElement)ancestors.unshift(n);
  for(const n of ancestors){const c=rgb(getComputedStyle(n).backgroundColor),a=c[3]??1;bg=bg.map((v,i)=>c[i]*a+v*(1-a));}
  const ink=rgb(getComputedStyle(el).color);
  const lum=c=>c.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
  const a=lum(bg),b=lum(ink),r=el.getBoundingClientRect();
  return {ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),width:r.width,height:r.height,stroke:getComputedStyle(el).stroke};
 }));
}
for(const theme of ['light','dark'])test(theme+' icon contrast, coat alignment and gallery angles',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/app.html');await page.getByRole('button',{name:'Browse as guest'}).click();
 if(theme==='dark'){
  await page.locator('#theme-toggle-btn').click();
  await expect(page.locator('.app-topbar')).toHaveCSS('background-color','rgb(3, 53, 64)');
 }
 for(const item of await iconMetrics(page.locator('.app-topbar svg, .bottom-nav svg, .trust-icon svg, .home-search-icon svg'))){
  expect(item.width).toBeGreaterThan(0);expect(item.height).toBeGreaterThan(0);expect(item.ratio).toBeGreaterThanOrEqual(3);
 }
 await page.locator('[data-nav="shop"]').click();
 await page.locator('#shop-product-grid [data-detail-id="bj-tr-m1"]').first().click();
 await expect(page.locator('#zoom-range, #zoom-reset-btn, .zoom-tools')).toHaveCount(0);
 for(const angle of ['0','1','2']){
  await page.locator('[data-detail-view="'+angle+'"]').click();
  const fit=await page.locator('#detail-image-viewport img').evaluate(el=>{
   const image=el.getBoundingClientRect(),box=el.closest('#detail-image-viewport').getBoundingClientRect(),css=getComputedStyle(el);
   return {inside:image.top>=box.top&&image.left>=box.left&&image.bottom<=box.bottom+1&&image.right<=box.right+1,fit:css.objectFit,transform:css.transform};
  });
  expect(fit).toEqual({inside:true,fit:'contain',transform:'none'});
 }
 await page.locator('#app-modal-body [data-configure-id="bj-tr-m1"]').click();
 await page.locator('[data-cust-usage="non_rx"]').click();
 await page.locator('[data-cust-step="4"]').click();
 await expect(page.locator('.coating-icon svg')).toHaveCount(4);
 const artwork=await page.locator('.coating-icon svg').evaluateAll(nodes=>nodes.map(n=>n.innerHTML));
 expect(new Set(artwork).size).toBe(4);
 for(const id of ['clear_ar','blue_shield','photochromic','polarized_sun']){
  await page.locator('[data-cust-coating="'+id+'"]').click();
  for(const item of await iconMetrics(page.locator('.coating-icon svg, .modal-close-btn svg'))){
   expect(item.width).toBeGreaterThan(0);expect(item.height).toBeGreaterThan(0);expect(item.ratio).toBeGreaterThanOrEqual(3);
  }
  const rows=await page.locator('.coating-choice').evaluateAll(nodes=>nodes.map(n=>{
   const icon=n.querySelector('.coating-icon').getBoundingClientRect(),copy=n.querySelector('.coating-copy').getBoundingClientRect(),price=n.querySelector('.tabular-num').getBoundingClientRect();
   return {start:icon.x,copy:copy.x,spaced:icon.right<copy.left&&copy.right<price.left};
  }));
  expect(rows.every(row=>row.spaced&&Math.abs(row.start-rows[0].start)<1&&Math.abs(row.copy-rows[0].copy)<1)).toBe(true);
 }
});
