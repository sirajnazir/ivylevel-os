import { readFile } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';

const html = await readFile('dist/Ivylevel-OS.html', 'utf8');
const browser = await chromium.launch();
try {
  for (const width of [1280, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, offline: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => errors.push(request.method() + ' requested a network resource'));
    await page.setContent(html);
    const click = name => page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByText('68%', {exact:true})).toBeVisible();
    await click('Founder journey');
    await click('Explore ideas');
    await click('Open the idea map');
    await expect(page.locator('#idea-map')).toBeFocused();
    await click('Overview');
    await click('Mission');
    await click('Next · Strategy & OKRs');
    await expect(page.getByRole('dialog')).toContainText('17 of 25');
    await click('Back');
    await click('Agents · 6');
    await click('Run all local checks');
    await expect(page.locator('.agent-receipt')).toHaveCount(6);
    await click('Recorded snapshot');
    await expect(page.locator('main')).not.toContainText('SIM-');
    await click('Illustrative scenario');
    await click('Reset scenario');
    await expect(page.locator('.founder-call')).toBeVisible();
    expect(errors).toEqual([]);
    console.log('PASS disconnected HTML preview at', width);
    await page.close();
  }
} finally {
  await browser.close();
}
