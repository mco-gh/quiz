const { test, expect } = require('@playwright/test');
const { button } = require('./players');
const { visible, press, quizCard, fakeClaude } = require('./helpers');

const WRITTEN = {
  title: 'Volcano time', emoji: '🌋',
  questions: [
    { question: 'Which volcano buried Pompeii?', responses: ['Etna', 'Vesuvius', 'Hekla', 'Fuji'], correct: 'Vesuvius' },
    { question: 'What is molten rock underground called?', responses: ['Lava', 'Magma', 'Ash', 'Pumice'], correct: 'Lava' }, // wrong!
  ],
};

/** The verdict on each numbered line of the double-check: true for what's really true. */
const checked = (prompt) => ({
  verdicts: [...prompt.matchAll(/(\d+)\. Question: .*?Answer: (\w+)/g)].map(([, line, answer]) => ({ line: Number(line), correct: ['Vesuvius', 'Magma'].includes(answer) })),
});

async function askForAQuiz(page, key) {
  await page.goto('/');
  await button(page, 'My quizzes').click();
  await button(page, 'Create with AI').click();
  await page.getByRole('textbox', { name: 'Topic' }).fill('Volcanoes');
  await button(page, 'Write my quiz').click(); // no key yet, so Settings opens
  await page.getByRole('textbox', { name: 'Anthropic API key' }).fill(key);
  await press(page, 'Done');
  await button(page, 'Write my quiz').click();
}

test('Claude writes a quiz, and the double-check flags a wrong answer to replace', async ({ page }) => {
  let topicAsked;
  await fakeClaude(page, (prompt) => {
    if (prompt.includes('fact checker')) return checked(prompt);
    if (prompt.includes('one new multiple choice')) return { question: 'What do volcanoes erupt?', responses: ['Milk', 'Lava', 'Sand', 'Snow'], correct: 'Lava' };
    topicAsked = prompt.includes('Topic: Volcanoes');
    return WRITTEN;
  });
  await askForAQuiz(page, 'sk-ant-test');

  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Volcano time');
  expect(topicAsked).toBe(true);
  await visible(page, 'The double-check wasn’t sure about 1 question.');
  const second = page.getByRole('listitem').filter({ has: page.getByRole('textbox', { name: 'Question' }) }).nth(1);
  await expect(second).toContainText('Check this one');
  await button(second, 'New question').click();
  await expect(second.getByRole('textbox', { name: 'Question' })).toHaveValue('What do volcanoes erupt?');
  await expect(second).not.toContainText('Check this one');
  await button(page, 'Save quiz').click();
  await expect(quizCard(page, 'Volcano time')).toContainText('2 questions');
});

test('a key that Anthropic refuses is explained', async ({ page }) => {
  await fakeClaude(page, () => ({ status: 401 }));
  await askForAQuiz(page, 'sk-ant-wrong');
  await visible(page, 'Anthropic didn’t accept that API key.');
  await expect(page.getByRole('textbox', { name: 'Topic' })).toHaveValue('Volcanoes'); // nothing to retype
});
