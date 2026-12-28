import { createServer } from 'vite';
import { chromium, firefox, webkit, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const server=await createServer({root:process.cwd(),server:{host:'127.0.0.1',port:5209,strictPort:true},logLevel:'error'});
await server.listen();
try {for(const [name,engine] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]]) {
 const selectedBrowser = process.env.BREADCRUMB_BROWSER || process.env.BROWSER;
 if(selectedBrowser && selectedBrowser!==name) continue;
 const browser=await engine.launch({headless:true, executablePath: name === "chromium" ? process.env.CHROMIUM_PATH : undefined});
 try {const page=await browser.newPage();
 await page.goto('http://127.0.0.1:5209/tests/fixtures/breadcrumb.html');
 const trigger=page.getByRole('button',{name:'Projects',exact:true});
 const openMenu=page.locator('.mt-menu-popup[data-open]');
 const spacing=page.getByRole('navigation',{name:'Spacing'});
 const root=spacing.getByRole('link',{name:'Root'});
 const wholeMenu=spacing.getByRole('button',{name:'Library'});
 const action=spacing.getByRole('button',{name:'Action'});
 for(const item of [root,wholeMenu,action]) {
  await expect(item).toHaveCSS('padding-inline-start','6px');
  await expect(item).toHaveCSS('padding-inline-end','6px');
  await expect(item).toHaveCSS('padding-top','0px');
  await expect(item).toHaveCSS('padding-bottom','0px');
 }
 for(const item of [spacing.getByText('Plain',{exact:true}).locator('..'),spacing.getByText('Unavailable',{exact:true}).locator('..'),spacing.locator('[aria-current="page"]'),trigger]) {
  await expect(item).toHaveCSS('padding-inline-start','2px');
  await expect(item).toHaveCSS('padding-inline-end','2px');
 }
 const geometry=()=>spacing.locator('.mt-breadcrumb-content,.mt-breadcrumb-separator').evaluateAll(els=>els.map(el=>{const {x,y,width,height}=el.getBoundingClientRect();return {x,y,width,height};}));
 const before=await geometry();
 await wholeMenu.hover();
 await expect(wholeMenu).toHaveCSS('background-color','rgb(241, 241, 239)');
 assert.deepEqual(await geometry(),before,'hover must not shift any crumb or separator');
 await wholeMenu.click();
 await expect(openMenu).toBeVisible();
 assert.deepEqual(await geometry(),before,'opening whole-item menu must not shift layout');
 await page.keyboard.press('Escape');
 await expect(wholeMenu).toBeFocused();
 await expect(openMenu).toHaveCount(0);
 await root.hover();
 assert.deepEqual(await geometry(),before,'link hover must not shift layout');

 await trigger.focus(); await page.keyboard.press('ArrowDown');
 await expect(page.getByRole('menuitem',{name:'One',exact:true})).toBeFocused();
 // Menu intentionally keeps disabled items focusable for discoverability.
 await page.keyboard.press('ArrowDown'); await expect(page.getByRole('menuitem',{name:'Disabled',exact:true})).toBeFocused();
 await page.keyboard.press('Enter'); await expect(page.getByRole('status')).toHaveText('none');
 await page.keyboard.press('ArrowDown'); await expect(page.getByRole('menuitem',{name:'Nested',exact:true})).toBeFocused();
 await page.keyboard.press('ArrowRight'); await expect(page.getByRole('menuitem',{name:'Child',exact:true})).toBeFocused();
 await page.keyboard.press('Enter'); await expect(page.getByRole('status')).toHaveText('child');
 await expect(openMenu).toHaveCount(0);
 for(let i=0;i<3;i++) {await trigger.click(); await expect(openMenu).toBeVisible(); await page.keyboard.press('Escape'); await expect(trigger).toBeFocused();}
 await trigger.click(); await expect(openMenu).toBeVisible(); const outside=await page.getByRole('button',{name:'Outside'}).boundingBox();
 // Click the actual backdrop at the outside control position; modal Menu intentionally intercepts it.
 await page.mouse.click(outside.x+outside.width/2,outside.y+outside.height/2); await expect(openMenu).toHaveCount(0);
 const link=page.getByRole('link',{name:'Projects'}); await link.hover(); assert.deepEqual(await link.evaluate(el=>{const s=getComputedStyle(el);return {color:s.color,background:s.backgroundColor,decoration:s.textDecorationLine};}),{color:'rgb(73, 71, 66)',background:'rgb(241, 241, 239)',decoration:'none'});
 await page.mouse.move(800,500);
 await link.focus();
 await page.keyboard.press('Shift+Tab');
 await page.keyboard.press('Tab');
 await expect(link).toBeFocused();
 await expect(link).toHaveCSS('outline-style','solid');
 const currentCrumb = page.locator('[aria-current="page"]').filter({hasText:/^Current$/});
 await expect(currentCrumb).toHaveCount(1);
 assert(Number(await currentCrumb.evaluate(el => getComputedStyle(el).fontWeight)) >
   Number(await link.evaluate(el => getComputedStyle(el).fontWeight)), 'current crumb has non-color emphasis');
 await link.click(); assert.equal(new URL(page.url()).hash,'#projects'); await expect(openMenu).toHaveCount(0);
 const icon=page.getByRole('link',{name:'Home'}).locator('svg'); const ib=await icon.boundingBox(), lb=await page.getByRole('link',{name:'Home'}).boundingBox(); assert(Math.abs((ib.y+ib.height/2)-(lb.y+lb.height/2))<1);
 await page.setViewportSize({width:320,height:600}); assert(await page.evaluate(()=>document.documentElement.scrollWidth<=320));
 await page.getByRole('navigation',{name:'Long'}).getByRole('button').click(); const popup=await openMenu.boundingBox(); assert(popup.x>=0 && popup.x+popup.width<=320);
 await page.goto('http://127.0.0.1:5209/tests/fixtures/breadcrumb.html?from-route');
 const route = page.getByRole('navigation', { name: '面包屑导航' });
 await expect(route.locator('[aria-current="page"]')).toHaveText('项目');
 await page.getByRole('button', { name: '打开组件库重构' }).click();
 await expect(route.locator('[aria-current="page"]')).toHaveText('组件库重构');
 await page.getByRole('button', { name: '打开文档站改版' }).click();
 await expect(route.locator('[aria-current="page"]')).toHaveText('文档站改版');
 await route.getByRole('button', { name: '项目' }).click();
 await expect(route.locator('[aria-current="page"]')).toHaveText('项目');
 console.log(`${name}: Breadcrumb keyboard, nested menus, repeated dismissal, links, icons and narrow layout passed`);
 }finally{await browser.close();}
}}finally{await server.close();}
