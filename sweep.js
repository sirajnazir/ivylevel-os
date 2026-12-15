import { checkStartupServed } from "./tests/startup-browser.mjs";
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { appendFile, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { chromium, expect } from '@playwright/test';

const require = createRequire(import.meta.url);
const contractPath = new URL('./openspec/changes/ivy-1-os-mvp/eval-contract.json', import.meta.url);
const viewportSizes = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 390, height: 844 },
  { width: 320, height: 700 },
];
const scenario = 'Illustrative scenario';
const snapshot = 'Recorded snapshot';
const workspaces = [
  ['Overview', []],
  ['Strategy', ['Company roadmap', 'Ideas & experiments', 'Priorities & capacity']],
  ['Execution', ['Run', 'Build', 'Contributors', 'Journey map']],
  [/^Decisions(?: & Learning)?$/, ['For judgment', 'Decisions and why', 'Design choices', 'What changed']],
];
const controls = 'button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=radio], [role=switch]';
const drawerTriggers = '[data-drawer-trigger]:visible';
const seedRows = '[data-seed-priority]';
const scenarioLane = '[data-scenario-extension]';
const checks = {
  'CHK-01-ABOVE-FOLD-1280': checkAboveFold,
  'CHK-02-TOUCH-TARGETS-44': checkTouchTargets,
  'CHK-03-LABEL-FLOOR-14': checkLabels,
  'CHK-04-MODAL-A11Y': checkDrawers,
  'CHK-05-STATE-ISOLATION': checkIsolation,
  'CHK-06-ZERO-PII': checkPrivacy,
};

function button(page, name) {
  return page.getByRole('button', { name, exact: true });
}

async function withPage(browser, url, viewport, visit) {
  const page = await browser.newPage({ viewport });
  page.setDefaultTimeout(4500);
  try {
    const response = await page.goto(url);
    assert.ok(response?.ok(), `Expected the production app to return a successful response at ${url}`);
    await expect(page.locator('[data-app-surface]')).toBeVisible();
    await visit(page);
  } finally {
    await page.close();
  }
}

async function visitScreens(page, visit, visitDrawer = visit) {
  async function traverse(mode, promote) {
    await button(page, mode).click();
    await expect(button(page, mode)).toHaveAttribute('aria-pressed', 'true');
    if (promote) {
      await button(page, 'Strategy').click();
      await button(page, 'Ideas & experiments').click();
      await button(page, 'Prepare promotion decision').click();
      await button(page.getByRole('dialog'), 'Promote experiment').click();
    }
    for (const [workspace, tabs] of workspaces) {
      await button(page, workspace).click();
      for (const tab of tabs.length ? tabs : [null]) {
        if (tab) await button(page, tab).click();
        const label = `${mode}${promote ? ' (promoted)' : ''} / ${tab ?? workspace}`;
        await visit(page, label);
        for (const trigger of await page.locator(drawerTriggers).all()) {
          const name = (await trigger.innerText()).trim();
          await trigger.click();
          const dialog = page.getByRole('dialog');
          await expect(dialog, `${label} / ${name} opens a drawer`).toBeVisible();
          await visitDrawer(page, `${label} / ${name}`, trigger);
          await page.keyboard.press('Escape');
          await expect(dialog).toBeHidden();
          await expect(trigger).toBeFocused();
        }
      }
    }
  }
  await traverse(scenario, false);
  await traverse(snapshot, false);
  await traverse(scenario, true);
}

async function checkAboveFold(browser, url) {
  await withPage(browser, url, viewportSizes[1], async (page) => {
    const identity = page.getByRole('heading', { name: 'Ivylevel OS', exact: true });
    const star = page.getByText('68%', { exact: true });
    const count = page.getByText(/17\s*(?:of|\/)\s*25/).first();
    const starTitle = page.getByRole('heading', { name: 'Customer North Star', exact: true });
    const macros = page.locator('[data-macro-card]');
    const attention = page.locator('[data-attention-strip]');
    const ribbon = page.locator('[data-mode-ribbon]');
    await expect(macros).toHaveCount(3);
    for (const title of [/^Business$/, /^Product & Service$/i, /^Execution$/]) {
      await expect(macros.getByRole('heading', { name: title })).toBeVisible();
    }
    await expect(attention).toContainText(/1\s+receipt\s+unresolved/i);
    for (const [name, state] of [['Notification', 'PASS'], ['Preparation', 'HOLD'], ['Completion', 'BLOCK']]) {
      await expect(attention).toContainText(new RegExp(`${name}\\s*${state}`, 'i'));
    }
    for (const required of [identity, button(page, 'By Siraj'), starTitle, star, count, ribbon, attention, ...await macros.all()]) {
      await expect(required).toBeVisible();
      const { x, y, width, height } = await required.boundingBox();
      assert.ok(x >= 0 && y >= 0 && x + width <= 1280.5 && y + height <= 800,
        `Overview content must be in the initial viewport: ${(await required.innerText()).slice(0, 120)}`);
    }
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    const trail = await page.locator('[data-lifecycle-trail]').boundingBox();
    const attentionBox = await attention.boundingBox();
    console.log('Overview layout in CSS pixels', { attentionBottom: attentionBox.y + attentionBox.height, trailTop: trail.y });
    assert.ok(attentionBox.y + attentionBox.height <= 704, 'Executive overview stays within 10% of the 640px budget');
    assert.ok(trail && trail.y >= 800, 'The lifecycle trail begins below the initial viewport');
  });
}

async function checkTouchTargets(browser, url) {
  for (const viewport of viewportSizes) {
    await withPage(browser, url, viewport, (page) => visitScreens(page, async (screen, label) => {
      const undersized = await screen.locator(controls).evaluateAll((elements) => elements.flatMap((element) => {
        if (element.closest('[inert]')) return [];
        const style = getComputedStyle(element);
        const { width, height } = element.getBoundingClientRect();
        if (!width || !height || style.visibility !== 'visible' || style.clipPath === 'inset(50%)') return [];
        if (width >= 44 && height >= 44) return [];
        return [{ label: element.getAttribute('aria-label') || element.textContent?.trim(), width, height }];
      }));
      assert.deepEqual(undersized, [], `${viewport.width}px / ${label}: controls must be at least 44px wide and tall`);
    }));
  }
}

async function checkLabels(browser, url) {
  for (const viewport of viewportSizes) {
    await withPage(browser, url, viewport, (page) => visitScreens(page, async (screen, label) => {
      const layout = await screen.evaluate((controlSelector) => {
        const navigation = [...document.querySelectorAll('nav, [role=navigation]')];
        const small = navigation.flatMap((nav) => [...nav.querySelectorAll(controlSelector)].flatMap((control) => {
          const walker = document.createTreeWalker(control, NodeFilter.SHOW_TEXT);
          const undersized = [];
          while (walker.nextNode()) {
            const text = walker.currentNode;
            const parent = text.parentElement;
            if (!text.textContent.trim() || parent.closest('[aria-hidden=true]')) continue;
            const box = parent.getBoundingClientRect();
            const { fontSize, visibility } = getComputedStyle(parent);
            if (box.width && box.height && visibility === 'visible' && parseFloat(fontSize) < 14) {
              undersized.push({ label: text.textContent.trim(), fontSize });
            }
          }
          return undersized;
        }));
        const overflowing = [document.documentElement, ...navigation, ...document.querySelectorAll('main, dialog[open]')]
          .filter((element) => element.clientWidth && element.scrollWidth > element.clientWidth)
          .map((element) => element.id || element.getAttribute('aria-label') || element.tagName);
        return { small, overflowing };
      }, controls);
      assert.deepEqual(layout, { small: [], overflowing: [] }, `${viewport.width}px / ${label}: label size or horizontal overflow`);
    }));
  }
}

async function checkModal(page, label, trigger) {
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  const surface = page.locator('[data-app-surface]');
  assert.equal(await surface.evaluate((root) => root.inert), true, `${label}: modal background must be inert`);
  await trigger.evaluate((opener) => opener.focus());
  assert.equal(await dialog.evaluate((element) => element.contains(document.activeElement)), true, `${label}: focus belongs in the drawer`);

  const focusables = await dialog.locator(`${controls}, [tabindex]`).all();
  const sequential = [];
  for (const item of focusables) {
    if (await item.isVisible() && await item.evaluate((element) => element.tabIndex >= 0 && !element.matches(':disabled'))) {
      sequential.push(item);
    }
  }
  assert.ok(sequential.length, `${label}: drawer needs a keyboard-operable control`);
  const first = sequential[0];
  const last = sequential.at(-1);
  const back = dialog.getByRole('button', { name: /back|close/i }).first();
  await expect(back).toBeVisible();
  const viewport = page.viewportSize();
  if (viewport.width <= 390) {
    const { x, y, width, height } = await dialog.boundingBox();
    assert.deepEqual({ x, y, width, height }, { x: 0, y: 0, ...viewport }, `${label}: phone drawer fills the viewport`);
    assert.equal(await back.evaluate((element) => getComputedStyle(element.closest('.drawer-header') ?? element).position), 'sticky',
      `${label}: phone Back action stays available when scrolled`);
  }
  await first.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(last, `${label}: backward Tab wraps to the last control`).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(first, `${label}: forward Tab wraps to the first control`).toBeFocused();
}

async function checkDrawers(browser, url) {
  for (const viewport of [viewportSizes[1], viewportSizes[3]]) {
    await withPage(browser, url, viewport, (page) => visitScreens(page, async () => {}, checkModal));
  }
  await withPage(browser, url, viewportSizes[1], async (page) => {
    await button(page, 'Explore company roadmap').click();
    const target = page.locator('#roadmap-customer-progress');
    await expect(target).toBeFocused();
    await expect(target).toHaveAttribute('aria-expanded', 'true');
    await expect(target).toBeInViewport();
    await button(page, 'Overview').click();
    await button(page, 'Follow the build').click();
    await expect(button(page, 'Build')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#delivery-pipeline')).toBeFocused();
    await expect(page.locator('#delivery-pipeline')).toBeInViewport();
    await button(page, 'Run').click();
    await button(page, 'Inspect AI work').click();
    const evidence = page.getByRole('dialog', { name: 'Inspect AI work' });
    for (const finding of ['SIM-EVAL-02', 'HOLD', '18/20 grounded', '16/20 useful', 'Unsupported claim', /Human coach correction/]) {
      await expect(evidence).toContainText(finding);
    }
    await button(evidence, 'Back').click();
    await expect(button(page, 'Inspect AI work')).toBeFocused();
  });
}

async function checkDecisionPaths(browser, url) {
  for (const viewport of [viewportSizes[1], viewportSizes[3]]) {
    await withPage(browser, url, viewport, async (page) => {
      const main = page.getByRole('main');
      const dialog = page.getByRole('dialog');
      const original = await main.innerText();
      for (const [action, outcome] of [['Revise test', 'Revision requested'], ['Stop test', 'Stopped']]) {
        await button(page, 'Review decision').click();
        await expect(dialog).toContainText('4 of 5');
        await dialog.locator('summary').click();
        await expect(dialog).toContainText('SIM-POLISH-01');
        await button(dialog, action).click();
        await expect(page.locator('#SIM-DEC-01')).toBeFocused();
        await button(page, 'Overview').click();
        await expect(main.locator('.founder-call')).toContainText(outcome);
        await button(page, 'Founder journey').click();
        await expect(dialog).toContainText(outcome === 'Stopped' ? '2 of 8 · Explore ideas' : '4 of 8 · Test it');
        await button(dialog, 'Back').click();
        await button(page, snapshot).click();
        await expect(main).not.toContainText('SIM-');
        await expect(button(page, 'Review decision')).toHaveCount(0);
        await button(page, scenario).click();
        await button(page, 'Strategy').click();
        await button(page, 'Priorities & capacity').click();
        await expect(main.locator(scenarioLane)).not.toContainText('SIM-WORK-01');
        await button(page, 'Reset scenario').click();
        assert.equal(await main.innerText(), original);
      }
      await button(page, '1 receipt unresolved').click();
      await expect(dialog).toContainText('Unsupported claim');
      await expect(dialog).toContainText('Human coach correction');
      await page.keyboard.press('Escape');
      await button(page, 'Data sources').click();
      await expect(dialog).toContainText('No live feeds connected');
      await button(dialog, 'Open build evidence').click();
      await expect(page.locator('#project-evidence')).toBeFocused();
      await button(page, 'See build evidence').click();
      await expect(dialog).toContainText('f5f3774b');
      await expect(dialog).toContainText('Independent live check');
      await expect(dialog).toContainText('Founder acceptance');
      await page.keyboard.press('Escape');
      await button(page, 'Overview').click();
      await button(page, 'Review decision').click();
      await button(dialog, 'Promote experiment').click();
      await expect(page.locator('#scenario-work')).toBeFocused();
      await button(page, 'Follow the pilot').click();
      await expect(page.locator('#linked-build')).toBeFocused();
      await expect(main).toContainText('No pilot has been built or released');
      await button(page, 'Overview').click();
      const trail = main.locator('[data-lifecycle-trail]');
      for (const id of ['SIM-EXP-01', 'SIM-DEC-01', 'SIM-POLISH-01', 'SIM-WORK-01']) {
        await expect(trail).toContainText(id);
      }
      await trail.getByRole('button', { name: /Inspect test results/ }).click();
      await expect(page.locator('#SIM-EXP-01')).toBeFocused();
    });
  }
}

async function checkPlanAndAgents(browser, url) {
  for (const viewport of [viewportSizes[1], viewportSizes[3]]) {
    await withPage(browser, url, viewport, async (page) => {
      const main = page.getByRole('main');
      const dialog = page.getByRole('dialog');
      const requests = [];
      page.on('request', request => {
        if (request.url().includes('/api/plane-1/agents')) requests.push(request.method());
      });
      const layout = async () => {
        const violations = await main.evaluate((root) => {
          const small = [...root.querySelectorAll('button')].filter(el => {
            const { width, height } = el.getBoundingClientRect();
            return width > 0 && height > 0 && (width < 44 || height < 44 || parseFloat(getComputedStyle(el).fontSize) < 14);
          });
          return { overflow: root.scrollWidth > root.clientWidth, small: small.map(el => el.textContent) };
        });
        assert.deepEqual(violations, { overflow: false, small: [] });
      };
      console.log('Checking mission, roadmap and agents at', viewport.width);
      await button(page, 'Founder journey').click();
      await expect(dialog.locator('li button')).toHaveCount(8);
      await expect(dialog).toContainText('5 of 8 · Decide');
      await button(dialog, 'Explore ideas').click();
      await button(dialog, 'Open the idea map').click();
      await expect(page.locator('#idea-map')).toBeFocused();
      await layout();
      await button(page, 'Execution').click();
      await button(page, 'Build').click();
      await page.locator('.team-summary').getByRole('button', { name: /Grok/ }).click();
      await expect(page.locator('#agent-grok')).toBeFocused();
      await expect(page.locator('#agent-grok')).toHaveAttribute('aria-expanded', 'true');
      await button(page, 'Overview').click();
      await button(page, 'Results').click();
      await expect(dialog.locator('dd')).toHaveText(Array(5).fill('Unknown'));
      await button(dialog, 'Inspect the tests').click();
      await expect(page.locator('#idea-map')).toBeFocused();
      await expect(page.locator('.idea-map')).toContainText('17 of 25');
      await layout();
      await button(page, 'Prompt for milestone evidence').click();
      await expect(page.locator('#SIM-EXP-01')).toBeFocused();
      await button(page, 'Overview').click();
      await button(page, 'Mission').click();
      await expect(dialog).toContainText('college plans');
      for (const name of ['Strategy & OKRs', 'Portfolio & roadmap', 'Product & engineering', 'AI & learning']) {
        await button(dialog, 'Next · ' + name).click();
        await expect(dialog.getByRole('heading', { name, exact: true })).toBeVisible();
      }
      await expect(dialog).toContainText('SIM-EVAL-02');
      await button(dialog, 'Revisit strategy').click();
      await expect(dialog).toContainText('17 of 25');
      await button(dialog, 'Open this objective').click();
      await expect(page.locator('#objective-1')).toBeFocused();
      await button(page, 'Expand all').click();
      await expect(main.locator('.work-row:visible')).toHaveCount(6);
      await expect(main.locator('[data-result="2"]')).toContainText('18 of 20');
      await expect(main.locator('[data-result="3"]')).toContainText('Unknown');
      await layout();
      await button(page, 'Collapse all').click();
      await expect(main.locator('.work-row:visible')).toHaveCount(0);
      await page.locator('#objective-1').click();
      await page.locator('#roadmap-evidence-review').click();
      await button(page, 'Inspect case evidence').click();
      await expect(button(page, 'Inspect AI work')).toBeFocused();
      await button(page, 'Roadmap · Student progress').click();
      await expect(page.locator('#roadmap-evidence-review')).toBeFocused();
      await expect(page.locator('#roadmap-evidence-review')).toHaveAttribute('aria-expanded','true');
      await button(page, 'Overview').click();
      await expect(page.locator('.team-summary')).toHaveCount(0);
      await expect(page.getByRole('link',{name:'Startup OS'})).toHaveAttribute('href','/startup');
      await button(page, 'Execution').click();
      await button(page, 'Build').click();
      await page.locator('.team-summary').getByRole('button', { name: /Gemini/ }).click();
      await expect(page.locator('#agent-gemini')).toBeFocused();
      await expect(page.locator('#agent-gemini')).toHaveAttribute('aria-expanded','true');
      await button(page, 'Overview').click();
      await button(page, 'Execution').click();
      await button(page, 'Build').click();
      await button(page, 'Build roles · 6').click();
      await expect(page.locator('#agent-roster')).toBeFocused();
      await expect(main.locator('[data-agent]')).toHaveCount(6);
      for (const row of await main.locator('[data-agent]').all()) {
        await expect(row.locator('.live-state')).toContainText('Unknown');
        await row.locator('.agent-toggle').click();
        await expect(button(row, 'Run live')).toBeDisabled();
        await layout();
      }
      await button(page, 'Run local check').click();
      await expect(page.locator('.agent-receipt')).toHaveCount(1);
      await button(page, 'Run all local checks').click();
      await expect(page.locator('.agent-receipt')).toHaveCount(6);
      await expect(page.locator('[data-agent="gemini"] .agent-receipt')).toContainText('Completed draft, Review receipt');
      await layout();
      await button(page, snapshot).click();
      await button(page, 'Execution').click();
      await button(page, 'Contributors').click();
      await expect(main).toContainText('Recorded roles');
      await expect(main).not.toContainText('SIM-');
      await expect(button(page, 'Run all local checks')).toHaveCount(0);
      await button(page, scenario).click();
      await expect(page.locator('.agent-receipt')).toHaveCount(6);
      await button(page, 'Overview').click();
      await button(page, 'Review decision').click();
      await button(dialog, 'Promote experiment').click();
      await button(page, 'Open on roadmap').click();
      await expect(page.locator('#roadmap-evidence-pilot')).toBeFocused();
      await expect(page.locator('#objective-1-work .work-row')).toHaveCount(3);
      await expect(page.locator('[data-result="1"]')).toContainText('17 of 25');
      await layout();
      await button(page, 'Overview').click();
      await button(page, 'Founder journey').click();
      await expect(dialog).toContainText('6 of 8 · Build it');
      await button(dialog, 'Back').click();
      await button(page, 'Execution').click();
      await expect(page.locator('.agent-receipt')).toHaveCount(0);
      await button(page, 'Run all local checks').click();
      await expect(page.locator('[data-agent="claude-code"] .agent-receipt')).toContainText('replaces dashboard polish');
      await button(page, 'Reset scenario').click();
      await button(page, 'Execution').click();
      await button(page, 'Build').click();
      await button(page, 'Build roles · 6').click();
      await expect(page.locator('.agent-receipt')).toHaveCount(0);
      assert.deepEqual(requests, [], 'Public mode must never contact a runner');
    });
  }
  console.log('PASS eight stages, idea map, contributor separation, hierarchy, return path, six agent checks, disconnected status and reset at 1280 and 320');
}

async function checkIsolation(browser, url) {
  await checkPlanAndAgents(browser, url);
  await checkStartupServed(browser, url);
  await checkDecisionPaths(browser, url);
  await withPage(browser, url, viewportSizes[1], async (page) => {
    const main = page.getByRole('main');
    const seeds = page.locator(seedRows);
    const lane = page.locator(scenarioLane);
    const roadmapPick = page.locator('#roadmap-customer-progress');
    const byId = (id) => page.getByText(id, { exact: true });
    const show = async (workspace, tab) => {
      await button(page, workspace).click();
      await button(page, tab).click();
    };
    const expectPriorityBaseline = async (baseline) => {
      await expect(seeds).toHaveCount(7);
      assert.deepEqual(await seeds.allInnerTexts(), baseline);
    };

    await button(page, 'Strategy').click();
    await expect(roadmapPick).toHaveAttribute('aria-expanded', 'false');
    await roadmapPick.click();
    await expect(roadmapPick).toHaveAttribute('aria-expanded', 'true');
    await button(page, snapshot).click();
    await expect(button(page, 'Overview')).toHaveAttribute('aria-current', 'page');
    await button(page, 'Strategy').click();
    await expect(roadmapPick).toHaveAttribute('aria-expanded', 'false');
    await show('Strategy', 'Priorities & capacity');
    await expect(seeds).toHaveCount(7);
    const recordedBaseline = await main.innerText();
    await expect(lane).toHaveCount(0);

    await button(page, scenario).click();
    await expect(button(page, 'Strategy')).toHaveAttribute('aria-current', 'page');
    await button(page, 'Overview').click();
    const overviewBaseline = await main.innerText();
    await show('Strategy', 'Priorities & capacity');
    await expect(seeds).toHaveCount(7);
    const seedBaseline = await seeds.allInnerTexts();
    const prioritiesBaseline = await main.innerText();
    await expect(lane).toBeVisible();
    await expect(lane).not.toContainText('SIM-WORK-01');
    await button(page, 'Increase available capacity').click();
    await expect(main).not.toHaveText(prioritiesBaseline);
    await button(page, 'Ideas & experiments').click();
    await expect(byId('SIM-EXP-01').first()).toBeVisible();
    await expect(byId('SIM-EXP-02').first()).toBeVisible();
    await expect(main).toContainText(/stopped/i);
    await button(page, 'Prepare promotion decision').click();
    const promote = page.getByRole('dialog').getByRole('button', { name: 'Promote experiment', exact: true });
    await expect(promote).toBeEnabled();
    // Dispatch two rapid clicks against the same control before it is removed.
    await promote.evaluate((element) => {
      element.click();
      element.click();
    });
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(button(page, 'Priorities & capacity')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#scenario-work')).toBeFocused();
    await expect(lane.getByText('SIM-WORK-01', { exact: true })).toHaveCount(1);
    await expectPriorityBaseline(seedBaseline);
    await button(page, 'Ideas & experiments').click();
    await button(page, 'See linked increment').click();
    await expect(lane.getByText('SIM-WORK-01', { exact: true })).toHaveCount(1);
    await show(/^Decisions(?: & Learning)?$/, 'For judgment');
    await expect(page.locator('[id="SIM-DEC-01"]')).toBeVisible();
    await button(page, 'Overview').click();
    await expect(main).toContainText('Scenario increment promoted');
    await show('Execution', 'Build');
    await expect(main).toContainText('SIM-WORK-01');

    await button(page, snapshot).click();
    await expect(button(page, 'Strategy')).toHaveAttribute('aria-current', 'page');
    await expect(button(page, 'Priorities & capacity')).toHaveAttribute('aria-pressed', 'true');
    assert.equal(await main.innerText(), recordedBaseline);
    await expect(button(page, 'Reset scenario')).toHaveCount(0);
    await button(page, 'Execution').click();
    await expect(button(page, 'Run')).toHaveAttribute('aria-pressed', 'true');
    await button(page, 'Journey map').click();
    await expect(main).not.toContainText('SIM-WORK-01');
    await button(page, scenario).click();
    await expect(button(page, 'Build')).toHaveAttribute('aria-pressed', 'true');
    await expect(main).toContainText('SIM-WORK-01');
    await button(page, 'Reset scenario').click();
    await expect(button(page, 'Overview')).toHaveAttribute('aria-current', 'page');
    assert.equal(await main.innerText(), overviewBaseline);
    await button(page, 'Strategy').click();
    await expect(button(page, 'Company roadmap')).toHaveAttribute('aria-pressed', 'true');
    await button(page, 'Priorities & capacity').click();
    await expect(lane).not.toContainText('SIM-WORK-01');
    await expectPriorityBaseline(seedBaseline);
    assert.equal(await main.innerText(), prioritiesBaseline);
    await button(page, 'Ideas & experiments').click();
    await expect(button(page, 'Prepare promotion decision')).toBeVisible();
    await button(page, 'Execution').click();
    await expect(button(page, 'Run')).toHaveAttribute('aria-pressed', 'true');
    await button(page, 'Build').click();
    await expect(main).not.toContainText('SIM-WORK-01');
    await show(/^Decisions(?: & Learning)?$/, 'For judgment');
    await expect(page.locator('[id="SIM-DEC-01"]')).toHaveCount(0);
    await button(page, snapshot).click();
    await expect(button(page, 'Journey map')).toHaveAttribute('aria-pressed', 'true');
  });
}

const privacyPatterns = [
  ['personal email', /[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b/i],
  ['private key or token', /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:sk-[\w-]{20,}|gh[pousr]_[\w]{20,}|github_pat_[\w]{20,}|xox[baprs]-[\w-]{12,}|AKIA[A-Z0-9]{16}|eyJ[\w-]+\.[\w-]+\.[\w-]{12,})\b/],
  ['literal credential', /\b(?:api[_-]?key|access[_-]?token|refresh[_-]?token|password|secret)["']?\s*[:=]\s*["'][\w=-]{8,}["']/i],
  ['private access link', /https?:\/\/[^\s"'<>]*(?:[?&](?:token|access_token|invite|signature|x-amz-signature)=|(?:drive\.google\.com|docs\.google\.com|icloud\.com|app\.railway\.app)(?:\/|$)|\/invite\/)/i],
  ['raw participant name', /\b(?:student|family|parent|coach|customer|client)(?:[ _-]*(?:full|display|first|last|legal))?[ _-]*name["']?\s*[:=]\s*["']?[\p{Lu}][\p{Ll}'’-]{1,}(?:\s+[\p{Lu}][\p{Ll}'’-]{1,})?\b/u],
];

function scanText(source, label) {
  for (const [category, pattern] of privacyPatterns) {
    assert.equal(pattern.test(source), false, `Possible ${category} in ${label}`);
  }
}

function inspectFixture(value, label = 'data/os-state.json', participant = false) {
  if (Array.isArray(value)) {
    for (const [index, item] of value.entries()) inspectFixture(item, `${label}[${index}]`, participant);
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [key, item] of Object.entries(value)) {
    const field = key.toLowerCase().replace(/[_ -]/g, '');
    const participantField = /^(?:students?|famil(?:y|ies)|parents?|coaches?|customers?|clients?)$/.test(field);
    const participantId = /^(?:student|family|parent|coach|customer|client)id$/.test(field);
    const nameField = /^(?:student|family|parent|coach|customer|client)?(?:full|first|last|display|legal)?name$/.test(field);
    const nestedLabel = `${label}.${key}`;
    if (typeof item === 'string' && (participantId || participantField || nameField && participant)) {
      assert.match(item, /^(?:STU|COA)-[A-Z0-9-]+$/, `Use a synthetic participant ID in ${nestedLabel}`);
    }
    if (typeof item === 'string' && nameField && /^(?:student|family|parent|coach|customer|client)/.test(field)) {
      assert.match(item, /^(?:STU|COA)-[A-Z0-9-]+$/, `Use a synthetic participant ID in ${nestedLabel}`);
    }
    inspectFixture(item, nestedLabel, participant || participantField);
  }
}

async function checkPrivacy(browser, url) {
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' });
  for (const file of new Set(files.split('\0').filter(Boolean))) {
    if (file === 'package-lock.json' || /^(?:\.next|dist|node_modules)\//.test(file)) continue;
    const contents = await readFile(file);
    if (!contents.includes(0)) scanText(contents.toString('utf8'), file);
  }
  const fixture = JSON.parse(await readFile('data/os-state.json', 'utf8'));
  inspectFixture(fixture);
  await withPage(browser, url, viewportSizes[1], (page) => visitScreens(page, async (screen, label) => {
    const body = screen.locator('body');
    scanText(await body.innerText(), `${label} rendered text`);
    scanText(await body.innerHTML(), `${label} rendered markup`);
  }));
}

async function startServer() {
  const child = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', '0'], {
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', NO_COLOR: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  const url = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      child.kill();
      reject(new Error(`Production server did not start within 30 seconds. ${output}`));
    }, 30_000);
    const receive = (chunk) => {
      output += chunk;
      const match = output.match(/http:\/\/127\.0\.0\.1:([1-9]\d*)/);
      if (match) {
        clearTimeout(timeout);
        resolve(match[0]);
      }
    };
    child.stdout.on('data', receive);
    child.stderr.on('data', receive);
    child.once('error', (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once('exit', (code) => {
      clearTimeout(timeout);
      reject(new Error(`Production server exited with code ${code}. Run npm run build before the sweep.\n${output}`));
    });
  });
  return { child, url };
}

async function run() {
  const contract = JSON.parse(await readFile(contractPath, 'utf8'));
  const required = contract.checks.filter(({ severity }) => ['BLOCK', 'HOLD'].includes(severity));
  assert.deepEqual(required.map(({ id }) => id).sort(), Object.keys(checks).sort(),
    'Every BLOCK/HOLD contract row must have exactly one implementation');

  const { child, url } = await startServer();
  let browser;
  const results = [];
  try {
    await expect.poll(async () => {
      try {
        return (await fetch(url)).status;
      } catch {
        return 0;
      }
    }, { message: 'Production app is ready' }).toBe(200);
    browser = await chromium.launch();
    for (const { id, severity } of required) {
      try {
        await checks[id](browser, url);
        console.log(`PASS ${id}`);
        results.push(`| ${id} | PASS |`);
      } catch (error) {
        process.exitCode = 1;
        console.error(`${severity} ${id}\n${error.stack ?? error}`);
        results.push(`| ${id} | ${severity} |`);
      }
    }
  } finally {
    await browser?.close();
    if (child.exitCode === null && child.signalCode === null) {
      const exited = once(child, 'exit');
      child.kill();
      await exited;
    }
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY,
      `## ${contract.contract_id}\n\n| Check | Result |\n| --- | --- |\n${results.join('\n')}\n`);
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
