const { test, expect, button } = require('./players');
const { SPACE_AND_FOOD, withQuizzes, visible, press, openRoom, roomCode, join, answer } = require('./helpers');

test('players go through the questions alone while the host follows', async ({ newPlayer }) => {
  const host = await newPlayer('/', (page) => withQuizzes(page, SPACE_AND_FOOD));
  await openRoom(host, /^At their own pace/);
  const code = await roomCode(host);
  const [ana, ben] = [await newPlayer(), await newPlayer()];
  await join(ana, code, 'Ana'); // no waiting: the quiz starts for each player as they join
  await answer(ana, 'Mars');
  await visible(ana, 'Correct!');
  await press(ana, 'Next question');
  await answer(ana, 'Lyon');
  await press(ana, 'See my score');
  await visible(ana, 'All done!');

  await join(ben, code, 'Ben');
  await answer(ben, 'Saturn');
  await visible(ben, 'Not quite');
  await expect(host.getByRole('listitem').filter({ hasText: 'Ana' }).getByLabel('2 of 2 questions done')).toBeVisible();
  await expect(host.getByRole('listitem').filter({ hasText: 'Ben' }).getByLabel('1 of 2 questions done')).toBeVisible();

  await button(host, 'Finish and show the winners').click();
  await visible(ana, 'You won!');
  await visible(ben, 'You’re 2nd of 2');
});
