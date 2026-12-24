const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { SPACE_AND_FOOD, withQuizzes, visible, quizCard } = require('./helpers');

test('an exported quiz can be imported again, and other files are refused', async ({ page }) => {
  await withQuizzes(page, SPACE_AND_FOOD);
  await page.goto('/');
  await button(page, 'My quizzes').click();
  const downloading = page.waitForEvent('download');
  await quizCard(page, 'Space and food').getByRole('button', { name: 'Export' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('space-and-food.quiz.json');
  const file = await download.path();

  await quizCard(page, 'Space and food').getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  await visible(page, 'No quizzes yet.');
  await page.getByLabel('Import').setInputFiles(file);
  await visible(page, 'Imported 1 quiz');
  await expect(quizCard(page, 'Space and food')).toContainText('2 questions');
  await quizCard(page, 'Space and food').getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByRole('radio', { name: 'B is the right answer' }).first()).toBeChecked();
  await button(page, 'Back').filter({ visible: true }).click();

  await page.getByLabel('Import').setInputFiles({ name: 'cat.json', mimeType: 'application/json', buffer: Buffer.from('{"cat": true}') });
  await visible(page, 'That file doesn’t contain a quiz.');
});
