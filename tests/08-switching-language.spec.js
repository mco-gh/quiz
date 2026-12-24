const { test, expect, button } = require('./players');
const { SPACE_AND_FOOD, withQuizzes, visible } = require('./helpers');

test('the host\'s language is remembered, and players get it from the link', async ({ newPlayer }) => {
  const host = await newPlayer('/', (page) => withQuizzes(page, SPACE_AND_FOOD));
  await button(host, 'Settings').click();
  await host.getByText('Français').click();
  await host.getByRole('button', { name: 'OK', exact: true }).click();
  await host.reload();
  await button(host, 'Mes quiz').click();
  await button(host, 'Animer').click();
  await button(host, 'Ouvrir la salle').click();
  await button(host, 'Copier le lien').click();
  const link = new URL(await host.evaluate(() => navigator.clipboard.readText()));

  const player = await newPlayer(link.pathname + link.search + link.hash);
  await player.getByRole('textbox', { name: 'Votre nom' }).fill('Ana');
  await button(player, 'C’est parti !').click();
  await visible(player, 'Vous y êtes !');
});
