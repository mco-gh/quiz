const { test, expect } = require('@playwright/test');
const { visible, quizCard } = require('./helpers');

test('a pack link adds its quizzes once', async ({ page }) => {
  await page.goto('/?import=francais');
  await visible(page, /^Imported \d+ quizzes$/);
  const pack = quizCard(page, 'Littérature française : facile');
  await expect(pack).toHaveCount(1);
  const many = await page.getByRole('heading', { level: 2 }).filter({ visible: true }).count();
  expect(many).toBeGreaterThan(5);

  await page.reload(); // the same link again
  await expect(pack).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 2 }).filter({ visible: true })).toHaveCount(many);
});

test('a pack that doesn\'t exist is explained', async ({ page }) => {
  await page.goto('/?import=nothing');
  await visible(page, 'Those quizzes couldn’t be loaded.');
});
