const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { visible, press, quizCard } = require('./helpers');

test('write a quiz, change it, copy it and delete it', async ({ page }) => {
  await page.goto('/');
  await button(page, 'My quizzes').click();
  await expect(quizCard(page, 'Warm-up mix')).toBeVisible(); // a sample to start with
  await button(page, 'Write my own').click();
  await page.getByRole('textbox', { name: 'Name' }).fill('Cheese night');
  const question = page.getByRole('listitem').filter({ has: page.getByRole('textbox', { name: 'Question' }) });
  await question.getByRole('textbox', { name: 'Question' }).fill('Which cheese has holes?');
  for (const [letter, text] of Object.entries({ A: 'Brie', B: 'Feta', C: 'Emmental', D: 'Edam' })) {
    await question.getByRole('textbox', { name: `Answer ${letter}` }).fill(text);
  }
  await question.getByTitle('Right answer').nth(2).click(); // the letter C
  await button(page, 'Save quiz').click();
  await visible(page, 'Quiz saved');
  await expect(quizCard(page, 'Cheese night')).toContainText('1 question');

  await page.reload();
  await button(page, 'My quizzes').click();
  await quizCard(page, 'Cheese night').getByRole('button', { name: 'Edit' }).click();
  await expect(page.getByRole('radio', { name: 'C is the right answer' })).toBeChecked();
  await page.getByRole('textbox', { name: 'Name' }).fill('Cheese party');
  await button(page, 'Save quiz').click();

  await quizCard(page, 'Cheese party').getByRole('button', { name: 'Duplicate' }).click();
  await expect(quizCard(page, 'Cheese party (copy)')).toBeVisible();
  await quizCard(page, 'Cheese party').getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('dialog', { name: 'Delete “Cheese party”?' }).getByRole('button', { name: 'Delete' }).click();
  await expect(quizCard(page, 'Cheese party')).toHaveCount(0);
  await expect(quizCard(page, 'Cheese party (copy)')).toBeVisible();
});
