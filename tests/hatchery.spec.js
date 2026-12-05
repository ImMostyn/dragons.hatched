const { test, expect } = require('@playwright/test');

const SAVE_KEY = 'dragonsHatchedSave';

async function clearSave(page) {
  await page.goto('/');
  await page.evaluate(key => localStorage.removeItem(key), SAVE_KEY);
  await page.reload();
}

async function activate(page, selector) {
  await page.locator(selector).evaluate(element => element.click());
}

test.beforeEach(async ({ page }) => {
  page.errors = [];
  page.on('pageerror', error => page.errors.push(error.message));
  await clearSave(page);
});

test.afterEach(async ({ page }) => {
  expect(page.errors).toEqual([]);
});

test('drawer offers all classic eggs and loads the selection into the oven', async ({ page }) => {
  await expect(page.locator('[data-egg]')).toHaveCount(9);
  await page.locator('#panel').evaluate(element => { element.scrollTop = element.scrollHeight; });
  await activate(page, '#toggle-drawer');
  await expect(page.locator('[data-load-classic]')).toHaveCount(9);
  await activate(page, '[data-load-classic="Water"]');

  let save = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
  expect(save.incubator.type).toBe('Water');
  expect(save.coins).toBe(8);
  await expect(page.locator('#panel h1')).toHaveText('Oven door open');

  await activate(page, '#return-egg');
  await activate(page, '[data-load-classic="Fire"]');
  save = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
  expect(save.incubator.type).toBe('Fire');
  expect(save.coins).toBe(4);
});

test('the turn control pauses heating and records a completed egg turn', async ({ page }) => {
  await page.evaluate(key => {
    localStorage.setItem(key, JSON.stringify({
      coins: 8,
      inventory: [],
      drawer: [],
      drawerOpen: false,
      ovenOpen: true,
      dragons: [],
      selectedDragon: null,
      selectedEgg: 'Air',
      firstPick: false,
      incubator: { type: 'Air', parents: ['Air'], day: 2, elapsed: 16, awaitTurn: true, turned: 0 },
      nextId: 1
    }));
  }, SAVE_KEY);
  await page.reload();

  await expect(page.locator('#turn-egg')).toBeVisible();
  let save = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
  expect(save.incubator.day).toBe(2);
  expect(save.ovenOpen).toBe(true);

  await activate(page, '#turn-egg');
  save = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
  expect(save.incubator.turned).toBe(1);
  expect(save.incubator.awaitTurn).toBe(false);
  expect(save.ovenOpen).toBe(true);
});

test('hatching saves the dragon and closes the furnace', async ({ page }) => {
  await page.evaluate(key => {
    localStorage.setItem(key, JSON.stringify({
      coins: 8,
      inventory: [],
      drawer: [],
      drawerOpen: false,
      ovenOpen: true,
      dragons: [],
      selectedDragon: null,
      selectedEgg: 'Air',
      firstPick: false,
      incubator: {
        type: 'Air',
        parents: ['Air'],
        day: 5,
        elapsed: 40,
        awaitTurn: false,
        turned: 2,
        hatching: {
          elapsed: 2.4,
          dragon: { id: 1, type: 'Air', parents: ['Air'], eggType: 'Air', eggParents: ['Air'], xp: 0, skillXp: 0, hunger: 72, joy: 78, energy: 92, name: '' }
        }
      },
      nextId: 2
    }));
  }, SAVE_KEY);
  await page.reload();
  await expect(page.locator('#panel h1')).toHaveText('Your egg is hatching!');
  await expect(page.locator('#panel h1')).toHaveText('Hello, Airling!', { timeout: 6000 });

  const save = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), SAVE_KEY);
  expect(save.incubator).toBeNull();
  expect(save.ovenOpen).toBe(false);
  expect(save.hatchedEgg.type).toBe('Air');
  expect(save.dragons[0].eggParents).toEqual(['Air']);
});

test('hatchery canvas and egg picker fit a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();

  await expect(page.locator('#scene canvas')).toBeVisible();
  await expect(page.locator('[data-egg]')).toHaveCount(9);
  const widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth
  }));
  expect(widths.page).toBe(widths.viewport);
});
