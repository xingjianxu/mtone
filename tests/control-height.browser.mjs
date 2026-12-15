import {createServer} from 'vite';
import {chromium,firefox,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
const server=await createServer({root:process.cwd(),server:{host:'127.0.0.1',port:5196,strictPort:true},logLevel:'error'});await server.listen();
try {for(const [name,engine,dpi] of [['chromium',chromium,1],['chromium-hidpi',chromium,2],['firefox',firefox,1],['webkit',webkit,1]]){
 if(process.env.BROWSER && !name.startsWith(process.env.BROWSER)) continue;
 const browser=await engine.launch({headless:true, ...(name.startsWith('chromium') && process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})});try {const page=await browser.newPage({viewport:{width:360,height:1200},deviceScaleFactor:dpi});page.setDefaultTimeout(10000);await page.goto('http://127.0.0.1:5196/tests/fixtures/control-height.html');
 const selectors=['main > .mt-auto-complete','main > .mt-btn','main > .mt-tree-select-root > .mt-tree-select','main > .mt-cascader','main .mt-tag-toggle-group-option','main > .mt-input-wrap:not(.mt-search) .mt-input-control','main > .mt-search','main > .mt-select','main > .mt-select-multiple','main > .mt-number .mt-number-group','main .mt-date-field','.mt-table-filter'];
 const measure=el=>{const r=el.getBoundingClientRect();return {width:r.width,height:r.height};};
 for(const selector of selectors){const el=page.locator(selector).first();assert.equal((await el.evaluate(measure)).height,32,name+' '+selector);}
 for(const selector of ['.mt-input-control','.mt-select','.mt-select-multiple .mt-combobox-input','.mt-number-input','.mt-auto-complete-input','.mt-tree-select-value','.mt-cascader-value','.mt-tag-toggle-group-option']){
   assert.equal(await page.locator('main '+selector).first().evaluate(el=>getComputedStyle(el).lineHeight),'20px',name+' '+selector+' text line height');
 }
 const scope=page.locator('main').locator('..');
 const sizeHeight = async (size) => (await page.locator(`[data-case="date-sizes"] .mt-date-picker[data-size="${size}"] .mt-date-field`).evaluate(measure)).height;
 assert.equal(await sizeHeight('sm'),28,name+' default DatePicker sm');
 assert.equal(await sizeHeight('lg'),36,name+' default DatePicker lg');
 await scope.evaluate(el=> {
   el.style.setProperty('--mt-control-height-md','28px');
   el.style.setProperty('--mt-control-height-sm','27px');
   el.style.setProperty('--mt-control-height-lg','40px');
 });
 for(const selector of selectors){
   assert.equal((await page.locator(selector).first().evaluate(measure)).height,28,name+' '+selector+' accepts height token override');
 }
 assert.equal(await sizeHeight('sm'),27,name+' semantic DatePicker sm');
 assert.equal(await sizeHeight('lg'),40,name+' semantic DatePicker lg');
 await scope.evaluate(el=> {
   el.style.setProperty('--mt-height','34px');
   el.style.setProperty('--mt-height-sm','30px');
   el.style.setProperty('--mt-height-lg','42px');
 });
 assert.equal((await page.locator('main > .mt-btn').evaluate(measure)).height,34,name+' legacy md override');
 assert.equal(await sizeHeight('sm'),30,name+' legacy DatePicker sm override');
 assert.equal(await sizeHeight('lg'),42,name+' legacy DatePicker lg override');
 await scope.evaluate(el=> {
   for(const token of ['--mt-height','--mt-height-sm','--mt-height-lg','--mt-control-height-md','--mt-control-height-sm','--mt-control-height-lg']) el.style.removeProperty(token);
 });
 // Keyboard and pointer focus must not change geometry; popup behavior is covered separately.
 for(const label of ['Input','SearchInput','NumberInput']){const native=page.getByLabel(label,{exact:true});const el=label==='SearchInput'?page.locator('main > .mt-search'):native;const before=await el.evaluate(measure);await el.click();assert.deepEqual(await el.evaluate(measure),before);await page.getByRole('button',{name:'Before fields'}).focus();await page.keyboard.press('Tab');assert.equal((await page.getByLabel('Input',{exact:true}).evaluate(measure)).height,32);}
 for(const state of ['error','disabled']){for(const el of await page.locator(`[data-case="${state}"] :is(.mt-input:not(.mt-input-decorated > .mt-input),.mt-input-decorated,.mt-select,.mt-select-multiple,.mt-number-group)`).all())assert.equal((await el.evaluate(measure)).height,32,name+' '+state);}
 const digits=page.getByLabel('NumberInput',{exact:true});
 const initialWidth=(await digits.evaluate(measure)).width;
 assert(initialWidth<36,name+' two-digit numeric area stays compact');
 assert((await page.getByLabel('Wide digits').evaluate(measure)).width>initialWidth,name+' configurable minimum width');
 await digits.fill('1234');
 assert((await digits.evaluate(measure)).width>initialWidth,name+' expands while typing');
 await digits.blur();
 await digits.fill('5000');
 await digits.blur();
 assert(await digits.locator('xpath=..').getByRole('button',{name:'Increase'}).isDisabled(),name+' max continues to limit stepping');
 await digits.fill('0');
 await digits.blur();
 assert.equal((await digits.evaluate(measure)).width,initialWidth,name+' has stable two-digit floor');
 assert(await digits.locator('xpath=..').getByRole('button',{name:'Decrease'}).isDisabled(),name+' min continues to limit stepping');
 const tagRoot=page.locator('main > .mt-tag-toggle-group');
 const tagViewport=tagRoot.locator('.mt-tag-toggle-group-viewport');
 const tagToggle=tagRoot.getByRole('button',{name:'展开',exact:true});
 await tagToggle.waitFor();
 assert.equal((await tagViewport.evaluate(measure)).height,32,name+' collapsed TagToggleGroup');
 assert.equal((await tagToggle.evaluate(measure)).height,32,name+' TagToggleGroup toggle');
 await tagToggle.click();
 assert((await tagViewport.evaluate(measure)).height>32,name+' expanded TagToggleGroup');
 await tagRoot.getByRole('button',{name:'收起',exact:true}).click();
 assert.equal((await tagViewport.evaluate(measure)).height,32,name+' re-collapsed TagToggleGroup');
 const wrap=page.locator('[data-case="wrap"] .mt-select-multiple');assert((await wrap.evaluate(measure)).height>32,name+' wraps');assert((await wrap.evaluate(measure)).width<=180,name+' narrow container');assert.equal(await wrap.locator('.mt-chip').count(),8);
 for(const chip of await wrap.locator('.mt-chip').all()){assert(await chip.evaluate(el=>el.getBoundingClientRect().right<=el.parentElement.getBoundingClientRect().right),name+' chip bounds');}
 const tags=page.locator('[data-case="tag-modes"]');
 for(const [size,height] of [['small',18],['medium',20],['large',24]]) assert.equal((await tags.getByTestId(size+'-tag').evaluate(measure)).height,height,name+' '+size+' Tag');
 const largeTag=tags.getByTestId('large-tag');
 assert.equal(await largeTag.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(37, 99, 173)',name+' solid custom color');
 assert.equal(await largeTag.getByRole('link').getAttribute('href'),'/tag-link');
 await largeTag.getByRole('button',{name:'Dismiss link tag'}).click();
 assert.equal(await largeTag.count(),0,name+' dismiss without navigating');
 assert(page.url().endsWith('/tests/fixtures/control-height.html'));
 assert.equal(await tags.getByRole('button',{name:'Checked'}).getAttribute('aria-pressed'),'true');
 for(const selector of ['.mt-btn','.mt-input','.mt-select','.mt-number-group']) assert.equal((await page.locator('[data-case="unscoped"] '+selector).evaluate(measure)).height,32,name+' without Provider: '+selector);
 for(const [label,height] of [['Small input',26],['Large input',36]]) assert.equal((await page.getByLabel(label).evaluate(measure)).height,height,name+' '+label);
 const password=page.getByLabel('Small password',{exact:true});
 const passwordFrame=password.locator('..');
 assert.equal((await passwordFrame.evaluate(measure)).height,26,name+' small Password outer height');
 await password.focus();
 assert.equal((await passwordFrame.evaluate(measure)).height,26,name+' focused small Password outer height');
 for(const step of await page.locator('main > .mt-number .mt-number-step').all()) assert.equal((await step.evaluate(measure)).height,30,name+' number steps fill the inside');
 assert((await page.getByLabel('Textarea').evaluate(measure)).height>=72);
 console.log('CONTROL_HEIGHT_'+name.replaceAll('-','_')+'='+(await page.locator('main').screenshot()).toString('base64'));console.log(name+' passed 32px, wrapping, narrow viewport, error/disabled and focus geometry');
 }finally{await browser.close();}
}}finally{await server.close();}
