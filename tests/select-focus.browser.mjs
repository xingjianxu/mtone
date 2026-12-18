import { createServer } from 'vite';
import { chromium, firefox, webkit, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const server = await createServer({root:process.cwd(),server:{host:'127.0.0.1',port:5198,strictPort:true},logLevel:'error'});
await server.listen();
await mkdir('artifacts/select-focus', {recursive:true});
try {
  for (const [name, engine] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]]) {
    if (process.env.MTONE_SELECT_BROWSER && process.env.MTONE_SELECT_BROWSER !== name) continue;
    const browser = await engine.launch({headless:true, executablePath:name === 'chromium' ? process.env.CHROMIUM_PATH : undefined});
    try {
      const page = await browser.newPage({viewport:{width:800,height:700}});
      const errors=[]; page.on('pageerror', e=>errors.push(e.message));
      for (const dark of [false,true]) for (const control of ['Select','Multiple Select']) {
        await page.goto(`http://127.0.0.1:5198/tests/fixtures/select-focus.html?theme=${dark?'dark':'light'}`);
        await page.getByLabel('Reference input').waitFor();
        await page.getByLabel('Reference input').focus();
        const trigger=page.getByRole('combobox',{name:control,exact:true});
        if(control==='Select') await trigger.click();
        else await page.getByRole('button',{name:'Show options'}).click();
        const list=page.getByRole('listbox');
        await expect(list).toBeVisible();
        const one=list.getByRole('option',{name:'One',exact:true});
        const two=list.getByRole('option',{name:'Two',exact:true});
        const disabled=list.getByRole('option',{name:'Disabled',exact:true});
        await expect(one).toHaveAttribute('aria-selected','true');
        const size=await two.boundingBox();
        const check=async (option, selected = false)=>{
          await expect(option).toHaveAttribute('data-highlighted','');
          await expect(option).toHaveCSS('outline-style','none');
          await expect(option).toHaveCSS('box-shadow','none');
          // Moving focus does not override the selected Azure surface or add a ring.
          const background = selected
            ? (dark ? 'rgb(36, 56, 79)' : 'rgb(233, 242, 255)')
            : (dark ? 'rgb(48, 48, 46)' : 'rgb(241, 241, 239)');
          await expect(option).toHaveCSS('background-color', background);
          if (selected) await expect(option).toHaveCSS('color', dark ? 'rgb(188, 217, 255)' : 'rgb(37, 97, 173)');
        };
        await two.hover(); await check(two);
        const after=await two.boundingBox();
        assert.equal(after.width,size.width); assert.equal(after.height,size.height);
        // Base UI permits highlighting disabled options; they must not get an enabled focus border.
        await disabled.hover();
        await expect(disabled).toHaveAttribute('aria-disabled','true');
        await expect(disabled).toHaveCSS('outline-style','none');
        await two.hover(); await check(two);
        await page.keyboard.press('ArrowUp'); await check(one, true);
        await page.keyboard.press('ArrowDown'); await check(two);
        await page.screenshot({path:`artifacts/select-focus/${name}-${control}-${dark?'dark':'light'}.png`});
        // System highlight survives forced-colors; the active descendant remains visible.
        await page.emulateMedia({forcedColors:'active'});
        // WebKit does not expose forced-colors emulation on every platform.
        if (await page.evaluate(()=>matchMedia('(forced-colors: active)').matches)) {
          const systemHighlight = await page.evaluate(()=>{
            const probe=document.createElement('span'); probe.style.cssText='background:Highlight;color:HighlightText';
            document.body.append(probe); const style=getComputedStyle(probe); const colors={background:style.backgroundColor,text:style.color}; probe.remove(); return colors;
          });
          await expect(two).toHaveCSS('background-color',systemHighlight.background);
          await expect(two).toHaveCSS('color',systemHighlight.text);
          assert.notEqual(systemHighlight.background,systemHighlight.text);
        }
        await expect(two).toHaveCSS('outline-style','none');
        await page.emulateMedia({forcedColors:'none'});
        await page.keyboard.press('Enter');
        if(control==='Select') {
          await expect(list).toBeHidden(); await expect(trigger).toHaveText('Two');
          await trigger.click(); await expect(list).toBeVisible();
        } else await expect(page.getByRole('button',{name:'Remove Two',exact:true})).toBeVisible();
        await expect(list.getByRole('option',{name:'Two',exact:true})).toHaveAttribute('aria-selected','true');
        await page.keyboard.press('Escape'); await expect(list).toBeHidden();
      }
      for (const theme of ['light','dark']) {
        await page.goto(`http://127.0.0.1:5198/tests/fixtures/select-focus.html?theme=${theme}`);
        const field = page.getByRole('combobox', { name: 'Multiple Select', exact: true });
        const placeholderShown = () => field.evaluate(input => input.matches(':placeholder-shown'));
        await expect.poll(placeholderShown).toBe(false);
        await page.getByRole('button', { name: 'Show options' }).click();
        await page.getByRole('option', { name: 'Two', exact: true }).click();
        await page.getByLabel('Reference input').click();
        await expect(page.getByRole('button', { name: 'Remove Two', exact: true })).toBeVisible();
        await expect(field).not.toHaveAttribute('placeholder', /.+/);
        await page.getByRole('button', { name: 'Remove One', exact: true }).click();
        await expect.poll(placeholderShown).toBe(false);
        await page.getByRole('button', { name: 'Remove Two', exact: true }).click();
        await expect(field).toHaveAttribute('placeholder', 'Search…');
        await expect.poll(placeholderShown).toBe(true);
      }
      for (const theme of ['light','dark']) {
        await page.goto(`http://127.0.0.1:5198/tests/fixtures/select-focus.html?theme=${theme}&searchCue`);
        const selected = page.getByRole('combobox', { name: 'Search selected' });
        const empty = page.getByRole('combobox', { name: 'Search empty' });
        const readPlaceholder = (input) => input.evaluate((node) => getComputedStyle(node, '::placeholder').color);
        const readText = (input) => input.evaluate((node) => getComputedStyle(node).color);
        const normal = await readText(selected);
        const idlePlaceholder = await readPlaceholder(empty);
        const secondary = theme === 'dark' ? 'rgb(176, 172, 165)' : 'rgb(98, 96, 90)';
        const ordinary = page.getByRole('combobox', { name:'Ordinary selected' });
        const ordinaryEmpty = page.getByRole('combobox', { name:'Ordinary empty' });
        const ordinaryLabel = ordinary.locator('.mt-select-value');
        const ordinaryPrompt = ordinaryEmpty.locator('.mt-select-value');
        const ordinaryIcon = ordinary.locator('.mt-select-icon');
        const iconInk = await readText(ordinaryIcon);
        const ordinaryBackground = await ordinary.evaluate(node => getComputedStyle(node).backgroundColor);
        await expect(ordinaryLabel.locator('strong')).toHaveText('One');
        await expect(ordinaryLabel).toHaveCSS('color', normal);
        await expect(ordinaryPrompt).toHaveCSS('color', idlePlaceholder);
        await ordinary.press('ArrowDown');
        await expect(ordinary).toHaveAttribute('aria-expanded','true');
        await expect(ordinaryLabel).toHaveCSS('color', secondary);
        await expect(ordinary).toHaveCSS('background-color', ordinaryBackground);
        await expect(ordinaryIcon).toHaveCSS('color', iconInk);
        await ordinary.press('Escape');
        await expect(ordinary).toBeFocused();
        await expect(ordinaryLabel).toHaveCSS('color', normal);
        await ordinaryEmpty.click();
        await expect(ordinaryEmpty).toHaveAttribute('aria-expanded','true');
        await expect.poll(() => readText(ordinaryPrompt)).not.toBe(idlePlaceholder);
        const openPrompt = await readText(ordinaryPrompt);
        await page.getByRole('option', { name:'Two', exact:true }).click();
        await expect(ordinaryEmpty).toHaveAttribute('aria-expanded','false');
        await expect(ordinaryPrompt).toHaveText('Two');
        await expect(ordinaryPrompt).toHaveCSS('color', normal);
        const background = selected.locator('xpath=../..');
        const idle = await background.evaluate(node => getComputedStyle(node).backgroundColor);
        await selected.press('ArrowDown');
        await expect(selected).toHaveValue('');
        await expect(selected).toHaveAttribute('placeholder', 'One');
        assert.equal(await readPlaceholder(selected), secondary);
        assert.notEqual(await readPlaceholder(selected), normal);
        await expect(background).toHaveCSS('background-color', idle);
        await expect(page.getByRole('option', {name:'Two'})).toBeVisible();
        await selected.fill('Two');
        await expect(selected).toHaveValue('Two');
        assert.equal(await readText(selected), normal);
        await selected.press('Escape');
        await expect(selected).toHaveValue('One');
        await expect(selected).toBeFocused();
        await empty.click();
        await expect(empty).toHaveAttribute('placeholder', 'Choose one');
        assert.notEqual(await readPlaceholder(empty), idlePlaceholder);
        assert.equal(await readPlaceholder(empty), openPrompt);
        await empty.fill('One');
        assert.equal(await readText(empty), normal);
        await empty.press('Escape');
        assert.equal(await readPlaceholder(empty), idlePlaceholder);
        const trigger = page.getByRole('button', {name:'Popup search', exact:true, includeHidden:true});
        const value = trigger.locator('.mt-select-value');
        assert.equal(await readText(value), normal);
        await trigger.click();
        const popup = page.getByRole('dialog').getByRole('combobox');
        await expect(popup).toBeFocused();
        await expect.poll(() => readText(value)).toBe(secondary);
        await popup.fill('Two');
        assert.equal(await readText(popup), normal);
        await popup.press('Escape');
        await expect.poll(() => readText(value)).toBe(normal);
      }
      console.log(`${name}: Multiselect placeholder is hidden with selections and restored when empty`);
      assert.deepEqual(errors,[]); console.log(`${name}: Single/multiple Select background-only highlight, pointer/keyboard/selection, disabled and light/dark passed; forced colors verified where supported`);
    } finally { await browser.close(); }
  }
} finally { await server.close(); }
