import {createServer} from 'vite';import {chromium,firefox,webkit,expect} from '@playwright/test';import assert from 'node:assert/strict';
const server=await createServer({root:process.cwd(),server:{host:'127.0.0.1',port:5198,strictPort:true},logLevel:'error'});await server.listen();
try{for(const [name,engine] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]]){
  if (process.env.MTONE_CARD_BROWSER && process.env.MTONE_CARD_BROWSER !== name) continue;
  const browser=await engine.launch({headless:true, executablePath:name === 'chromium' ? process.env.CHROMIUM_PATH : undefined});try{const page=await browser.newPage({viewport:{width:900,height:1200}});page.setDefaultTimeout(10000);await page.goto('http://127.0.0.1:5198/tests/fixtures/card.html');
 assert.equal(await page.locator('html').evaluate(el=>getComputedStyle(el).getPropertyValue('--mt-card-header-height').trim()),'32px');
 for(const [id,height] of [['standalone',32],['note-yellow',32],['theme-header',48],['local-header',40],['small',36]]){
 const header=page.getByTestId(id).locator('.mt-card-header');
 await expect(header).toHaveCSS('min-height',height+'px');
 if(id!=='small') assert.equal(await header.evaluate(el=>el.getBoundingClientRect().height),height);
 }
 assert(await page.getByTestId('multi-line-header').locator('.mt-card-header').evaluate(el=>el.getBoundingClientRect().height)>32);
 assert(await page.getByTestId('full').locator('.mt-card-header').evaluate(el=>el.getBoundingClientRect().height)>32);
 // Removing the declared inherited token exercises the component CSS fallback.
 const standalone=page.getByTestId('standalone');
 await standalone.evaluate(el=>el.style.setProperty('--mt-card-header-height','initial'));
 await expect(standalone.locator('.mt-card-header')).toHaveCSS('min-height','32px');
 await standalone.evaluate(el=>el.style.removeProperty('--mt-card-header-height'));assert.equal(await page.getByTestId('small-tab-grid').locator('.mt-card-body').evaluate(el=>getComputedStyle(el).paddingTop),'0px');
 const yellow=page.getByTestId("note-yellow"), blue=page.getByTestId("note-blue"), green=page.getByTestId("note-green");
 await expect(yellow).toHaveCSS("background-color","rgb(255, 251, 234)");
 await expect(yellow).toHaveCSS("border-top-color","rgb(230, 200, 90)");
 await expect(blue).toHaveCSS("background-color","rgb(238, 247, 252)");
 await expect(green).toHaveCSS("background-color","rgb(237, 249, 240)");
 await expect(page.getByTestId("note-nested")).toHaveCSS("background-color","rgb(250, 250, 250)");
 await expect(page.getByTestId("note-pink")).toHaveCSS("background-color","rgb(255, 240, 242)");
 await expect(page.getByTestId("note-pink")).toHaveCSS("border-top-color","rgba(0, 0, 0, 0)");
 await expect(page.getByTestId("note-dark")).toHaveCSS("background-color","rgb(48, 43, 29)");
 await page.emulateMedia({colorScheme:"dark"});
 await expect(page.getByTestId("note-system")).toHaveCSS("background-color","rgb(48, 43, 29)");
 await page.emulateMedia({colorScheme:"light"});
 await expect(page.getByTestId("note-system")).toHaveCSS("background-color","rgb(255, 251, 234)");
 await yellow.scrollIntoViewIfNeeded();
 await page.mouse.move(0,0);
 const initial=await yellow.boundingBox(), sibling=await blue.boundingBox();
 await yellow.hover();
 await expect.poll(async()=>Math.round((await yellow.boundingBox()).y-initial.y)).toBe(-2);
 await expect(yellow).not.toHaveCSS("box-shadow","none");
 assert(Math.abs((await blue.boundingBox()).y-sibling.y)<0.5, "sibling should not move");
 assert(Math.abs((await yellow.boundingBox()).height-initial.height)<0.5, "hover should not change card height");
 await page.mouse.move(initial.x+20,initial.y+initial.height-1);
 await expect.poll(async()=>Math.round((await yellow.boundingBox()).y-initial.y)).toBe(-2);
 await page.mouse.move(0,0);
 await expect.poll(async()=>Math.abs((await yellow.boundingBox()).y-initial.y)).toBeLessThan(0.5);
 await expect(yellow).toHaveCSS("box-shadow","none");
 await blue.hover();
 await expect(blue).toHaveCSS("box-shadow","none");
 await expect(blue).toHaveCSS("translate","none");
 await page.emulateMedia({reducedMotion:"reduce"});
 await yellow.hover();
 await expect(yellow).not.toHaveCSS("box-shadow","none");
 await expect(yellow).toHaveCSS("translate","none");
 await page.mouse.move(0,0);
 await page.emulateMedia({reducedMotion:"no-preference"});
 const full=page.getByTestId('full');await expect(full.getByText('Reading list')).toBeVisible();
 assert.equal(await page.getByTestId('plain').evaluate(el=>getComputedStyle(el.querySelector('.mt-card-body')??el).paddingTop),'8px');
 assert.equal(await page.getByTestId('legacy').evaluate(el=>getComputedStyle(el).paddingTop),'8px');assert.equal(await page.getByTestId('bare-grid').evaluate(el=>getComputedStyle(el).display),'grid');
 assert.equal(await full.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(250, 250, 250)');
 const geometry=await full.evaluate(el=>{const root=el.getBoundingClientRect(),header=el.querySelector('.mt-card-header').getBoundingClientRect(),title=el.querySelector('.mt-card-title').getBoundingClientRect(),extra=el.querySelector('.mt-card-extra').getBoundingClientRect(),cover=el.querySelector('.mt-card-cover').getBoundingClientRect();return {rootWidth:root.width,coverWidth:cover.width,titleCenter:title.y+title.height/2,extraCenter:extra.y+extra.height/2,headerHeight:header.height};});assert(Math.abs(geometry.titleCenter-geometry.extraCenter)<1);assert(Math.abs(geometry.coverWidth-(geometry.rootWidth-2))<1);
 for(const action of await full.locator('.mt-card-actions > li').all()){const spacing=await action.evaluate(el=>{const r=el.getBoundingClientRect(),b=el.querySelector('button').getBoundingClientRect();return [b.top-r.top,r.bottom-b.bottom];});assert(Math.abs(spacing[0]-spacing[1])<1);}
 await full.getByRole('button',{name:'Save'}).click();await expect(page.getByRole('status',{name:'',exact:true})).toHaveText('Actions 1');
 await page.getByRole('button',{name:'Toggle loading'}).click();await expect(full).toHaveAttribute('aria-busy','true');await expect(full.getByRole('status',{name:'Loading workspace'})).toBeVisible();assert.equal(await full.locator('.mt-skeleton').count(),3);await expect(full.getByText('Reading list')).toHaveCount(0);await page.getByRole('button',{name:'Toggle loading'}).click();await expect(full.getByText('Reading list')).toBeVisible();
 const tabs=page.getByTestId('tabs');await tabs.getByRole('tab',{name:'Activity'}).click();await expect(tabs.getByRole('tabpanel',{name:'Activity'})).toHaveText('Activity body');await tabs.getByRole('tab',{name:'Overview'}).focus();await page.keyboard.press('ArrowRight');await expect(tabs.getByRole('tab',{name:'Activity'})).toBeFocused();await page.keyboard.press('Enter');await expect(tabs.getByRole('tabpanel',{name:'Activity'})).toHaveText('Activity body');await tabs.getByRole('button',{name:'Reset tab'}).click();await expect(tabs.getByRole('tabpanel',{name:'Overview'})).toHaveText('Overview body');
 assert.equal(await page.getByTestId('small').locator('.mt-card-body').evaluate(el=>getComputedStyle(el).paddingTop),'6px');assert.equal(await page.getByTestId('styled').locator('.custom-card-body').evaluate(el=>getComputedStyle(el).paddingTop),'11px');
 for (const [id, selector, padding] of [
  ["full", ".mt-card-body", "8px"],
  ["grid", ".mt-card-grid", "8px"],
  ["small-tab-grid", ".mt-card-grid", "6px"],
  ["small-collapsible", ".mt-card-body", "6px"],
  ["check-md", ".mt-check-card-main", "8px"],
  ["check-sm", ".mt-check-card-main", "6px"],
  ["check-lg", ".mt-check-card-main", "16px"],
  ["collapse-md", ".mt-collapse-content", "8px"],
  ["collapse-sm", ".mt-collapse-content", "6px"],
  ["collapse-lg", ".mt-collapse-content", "12px 16px"],
  ["top-panel", ".mt-tab-panel", "8px"],
  ["side-panel", ".mt-tab-panel", "8px"],
  ["theme-plain", null, "18px"],
  ["theme-small", ".mt-card-body", "13px"],
  ["theme-local", ".mt-card-body", "7px"],
  ["theme-check", ".mt-check-card-main", "9px"],
  ["theme-collapse", ".mt-collapse-content", "11px"],
  ["theme-panel", ".mt-tab-panel", "14px"],
 ]) {
  const root = page.getByTestId(id);
  await expect(selector ? root.locator(selector).first() : root).toHaveCSS("padding", padding);
 }
 // A title directly above the tab bar is not a second ruled section.
 for (const id of ["tabs", "collapsible-tabs"]) {
  const card = page.getByTestId(id);
  const header = card.locator(".mt-card-header");
  await expect(card).toHaveCSS("border-bottom-width", "1px");
  await expect(header).toHaveCSS("border-bottom-width", "1px");
  await expect(header).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
  await expect(card.locator(".mt-tab-list")).toHaveCSS("box-shadow", /-1px .*inset|inset .* -1px/);
 }
 await expect(page.getByTestId("covered-tabs").locator(".mt-card-header")).toHaveCSS("border-bottom-color", "rgb(233, 233, 231)");
 await expect(page.getByTestId("custom-tab-divider").locator(".mt-card-header")).toHaveCSS("border-bottom-color", "rgb(12, 34, 56)");
 // Both the root defaults and scoped theme overrides must reach the portal.
 for (const [link, body, padding] of [
  ["Preview card", "Preview card content", "8px"],
  ["Scoped preview card", "Scoped preview card content", "15px"],
 ]) {
  await page.getByRole("link", {name:link, exact:true}).hover();
  await expect(page.locator(".mt-hover-card-content").filter({hasText:body})).toHaveCSS("padding", padding);
 }
 await page.mouse.move(0, 0);
 for(const width of [900,360]){await page.setViewportSize({width,height:1200});const grid=page.getByTestId('grid');for(const item of await grid.locator('.mt-card-grid').all()){assert(await item.evaluate(el=>{const a=el.getBoundingClientRect(),b=el.parentElement.getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1;}));}assert(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth));if(name==='chromium')console.log('CARD_'+width+'='+(await page.locator('main').screenshot()).toString('base64'));}
 // CSS zoom exercises 200% layout scaling, independently of mobile viewport width.
 await page.setViewportSize({ width: 720, height: 1200 });
 await tabs.evaluate((node) => { node.style.zoom = "2"; });
 const zoomed = await tabs.evaluate((card) => {
  const title = card.querySelector(".mt-card-title");
  const textRange = document.createRange();
  textRange.selectNodeContents(title);
  return {
   contained: card.getBoundingClientRect().right <= innerWidth,
   titleContained: title.scrollWidth <= title.clientWidth,
   lines: textRange.getClientRects().length,
  };
 });
 assert(zoomed.contained && zoomed.titleContained && zoomed.lines > 1);
 await expect(tabs.getByRole("button", { name: "Reset tab" })).toBeVisible();
 await expect(tabs.locator(".mt-tab-list")).toHaveCSS("box-shadow", /-1px .*inset|inset .* -1px/);
 console.log(name+' Card structure, compact spacing, loading, controlled tabs, actions, theme and responsive grid passed');
}finally{await browser.close();}}}finally{await server.close();}
