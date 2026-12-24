const { test, expect, button } = require('./players');
const { SPACE_AND_FOOD, withQuizzes, visible, press, openRoom, roomCode, join, answer } = require('./helpers');

const hostAGame = async (newPlayer) => {
  const host = await newPlayer('/', (page) => withQuizzes(page, SPACE_AND_FOOD));
  await openRoom(host, /^Together, live/);
  const code = await roomCode(host);
  const [ana, ben] = [await newPlayer(), await newPlayer()];
  await join(ana, code, 'Ana');
  await visible(ana, 'You’re in!');
  await join(ben, code, 'Ben');
  await visible(ben, 'You’re in!');
  return { host, ana, ben };
};

test('everyone answers together, right answers score, and the best player wins', async ({ newPlayer }) => {
  const { host, ana, ben } = await hostAGame(newPlayer);
  await button(host, 'Start the quiz').click();

  await answer(ana, 'Mars');
  await visible(ana, 'Locked in!');
  await answer(ben, 'Venus');
  await visible(ana, 'Correct!');
  await visible(ana, /^\+(1,000|[5-9]\d\d)$/); // 500 to 1000 points, more for a faster answer
  await visible(ben, 'Not quite');
  await visible(ben, 'The answer was B · Mars');
  await button(host, 'Leaderboard').click();
  await visible(ana, 'You’re in the lead!');
  await visible(ben, 'points behind Ana');
  await expect(host.getByRole('listitem').filter({ visible: true })).toHaveText([/^1.*Ana/, /^2.*Ben/]);

  await button(host, 'Next question').click();
  await answer(ana, 'Lyon');
  await answer(ben, 'Lyon');
  await visible(ana, '2 in a row');
  await button(host, 'Final results').click();
  await visible(host, 'And the winner is…');
  await visible(ana, 'You won!');
  await visible(ana, '2 of 2 right');
  await visible(ben, 'You’re 2nd of 2');

  await button(host, 'Play again').click();
  await visible(ana, 'Waiting for the host to start…');
});

test('the clock can be stopped early, and a player can be removed', async ({ newPlayer }) => {
  const { host, ana, ben } = await hostAGame(newPlayer);
  await button(host, 'Remove Ben').or(button(host, 'Ben')).click();
  await visible(ben, 'You were removed');
  await button(host, 'Start the quiz').click();
  await visible(ana, 'Which planet is red?');
  await button(host, 'Stop the timer').click();
  await visible(ana, 'Too slow!');
});

test('a wrong code is explained', async ({ newPlayer }) => {
  const player = await newPlayer();
  await join(player, 'zzz-zzz', 'Ana');
  await visible(player, 'No game with that code');
});
