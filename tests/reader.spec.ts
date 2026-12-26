import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('desktop landing, all top-level sections, draft excluded', async({page,request})=>{
  await page.goto('/');await expect(page.getByRole('heading',{name:'What happens. What matters. What it means.'})).toBeVisible();
  for(const name of ['Profane','Sacred','Dictionary','Projects']){
    await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name,exact:true}).click();
    await expect(page.getByRole('heading',{level:1})).toContainText(name);
  }
  expect((await request.get('/preview-index.json')).status()).toBe(200);
  expect(await (await request.get('/preview-index.json')).text()).not.toContain('draft-verification');
  expect((await request.get('/profane/draft-verification/')).status()).toBe(404);
});
test('hover, same-page contextual reader, history and scroll restoration',async({page})=>{
  await page.setViewportSize({width:1550,height:900});
  await page.goto('/sacred/unresolved-question/');
  const link=page.locator('#entry-body').getByRole('link',{name:'distinction',exact:true});
  await link.scrollIntoViewIfNeeded();await link.hover();await expect(page.locator('#reference-tooltip')).toContainText('Distinction');
  const before=await page.evaluate(()=>window.scrollY);
  await link.click();await expect(page.locator('#reference-title')).toHaveText('Distinction');
  await expect(page.locator('#reference-content')).toContainText('consequential difference');
  await expect(page).toHaveURL(/\/sacred\/unresolved-question\//);
  await page.locator('#reference-content').getByRole('link',{name:'attention',exact:true}).click();
  await expect(page.locator('#reference-title')).toHaveText('Attention');
  await page.getByRole('button',{name:'Previous reference'}).click();await expect(page.locator('#reference-title')).toHaveText('Distinction');
  await page.getByRole('button',{name:'Next reference'}).click();await expect(page.locator('#reference-title')).toHaveText('Attention');
  await page.keyboard.press('Escape');await expect(page.locator('#reference-panel')).toBeHidden();await expect(link).toBeFocused();
  expect(Math.abs((await page.evaluate(()=>window.scrollY))-before)).toBeLessThan(3);
});
test('mobile panel is accessible and original location remains',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('/profane/morning-walk/');
  const link=page.getByRole('link',{name:'attention',exact:true});await link.click();
  const panel=page.getByRole('dialog',{name:'Attention'});await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute('aria-modal','true');
  await page.getByRole('button',{name:'Close reference'}).click();await expect(panel).toBeHidden();
  await expect(page).toHaveURL(/morning-walk/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('static search, filters and Cyrillic',async({page})=>{
  await page.goto('/');await page.keyboard.press('Control+k');await expect(page.getByRole('dialog',{name:'Search the archive'})).toBeVisible();
  await page.getByRole('searchbox').fill('feedback');await expect(page.locator('#search-results')).toContainText('Feedback');
  await page.locator('#search-section').selectOption({label:'Dictionary'});await expect(page.locator('#search-results a').first()).toHaveAttribute('href',/\/dictionary\//);
  await page.getByRole('searchbox').fill('Обратна връзка');await expect(page.locator('#search-results')).toContainText('Feedback');
  await page.keyboard.press('Enter');await expect(page).toHaveURL(/\/dictionary\/feedback\//);
});
test('Wikipedia explicit loading, plain-text expansion, provenance and failure fallback',async({page})=>{
  let calls=0;
  await page.route('https://*.wikipedia.org/w/api.php?**',async(route)=>{
    calls++;const url=new URL(route.request().url());const term=url.searchParams.get('titles')||'Unknown';const intro=url.searchParams.has('exintro');
    await route.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({query:{pages:[{title:term,extract:intro?'Fixture summary of '+term:'Fixture expanded extract.\n== Section ==\nMore context.'}]}})});
  });
  await page.goto('/sacred/unresolved-question/');expect(calls).toBe(0);
  const external=page.getByRole('link',{name:'Cybernetics on Wikipedia'});
  await external.hover();expect(calls).toBe(0);await external.click();
  await expect(page.locator('#reference-content')).toContainText('Fixture summary of Cybernetics');
  await expect(page.getByRole('link',{name:'CC BY-SA 4.0'})).toBeVisible();
  await page.getByRole('button',{name:'Read available article text here'}).click();await expect(page.locator('#reference-content')).toContainText('More context.');
  expect(calls).toBe(2);await page.getByRole('button',{name:'Close reference'}).click();
  await page.goto('/dictionary/attention/');await expect(page.locator('.definition')).toContainText('selective allocation');
  await page.getByRole('link',{name:'Attention on Wikipedia'}).click();await expect(page.locator('#reference-content')).toContainText('Fixture summary of Attention');
  await page.getByRole('button',{name:'Close reference'}).click();
  await page.unroute('https://*.wikipedia.org/w/api.php?**');await page.route('https://*.wikipedia.org/w/api.php?**',r=>r.abort());
  await page.goto('/dictionary/feedback/');await page.getByRole('link',{name:'Feedback',exact:true}).click();
  await expect(page.getByRole('button',{name:'Retry'})).toBeVisible();await expect(page.getByRole('link',{name:'Open original on Wikipedia'})).toBeVisible();
});
test('theme persistence and no severe accessibility problems on representative pages',async({page})=>{
  await page.goto('/');await page.getByRole('button',{name:'Switch to dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  const dark=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(dark.violations).toEqual([]);
  await page.getByRole('button',{name:'Switch to light theme'}).click();
  await page.goto('/dictionary/attention/');
  const light=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(light.violations).toEqual([]);
});
test('canonical anchors navigate without JavaScript',async({browser})=>{
  const ctx=await browser.newContext({javaScriptEnabled:false});const page=await ctx.newPage();await page.goto('http://127.0.0.1:4321/profane/morning-walk/');
  await page.getByRole('link',{name:'attention',exact:true}).click();await expect(page).toHaveURL(/\/dictionary\/attention\//);await ctx.close();
});
