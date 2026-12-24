const { test, expect, button } = require('./players');
const { SPACE_AND_FOOD, withQuizzes, visible, press, openRoom, roomCode, join, answer } = require('./helpers');

test('a player who reloads keeps their name and score', async ({ newPlayer }) => {
  const host = await newPlayer('/', (page) => withQuizzes(page, SPACE_AND_FOOD));
  await openRoom(host, /^Together, live/);
  const ana = await newPlayer();
  await join(ana, await roomCode(host), 'Ana');
  await visible(ana, 'You’re in!');
  await button(host, 'Start the quiz').click();
  await answer(ana, 'Mars');
  await visible(ana, 'Correct!');
  const gained = (await ana.getByText(/^\+(1,000|\d{3})$/).innerText()).slice(1);

  await ana.reload();
  await expect(ana.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ana');
  await press(ana, 'Let’s play!');
  await visible(ana, 'Correct!'); // where they were
  await visible(ana, new RegExp(`^${gained}$`));

  await button(host, 'Leaderboard').click();
  await expect(host.getByRole('listitem').filter({ visible: true })).toHaveCount(1); // not a second Ana
  await button(host, 'Next question').click();
  await answer(ana, 'Lyon');
  await visible(ana, '2 in a row');
});
