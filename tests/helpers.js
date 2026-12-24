// Shared helpers for hosting and playing a quiz, and a stand-in for Claude, so no test uses
// the network or a real key. Changes to this file need the user's approval (see .claude/hooks).
const { expect, button } = require('./players');

/** Two questions; the right answers are Mars and Lyon. */
const SPACE_AND_FOOD = {
  id: 'space-and-food', title: 'Space and food', emoji: '🧀', topic: 'Space and food', difficulty: 'easy', lang: 'en', updated: 1,
  questions: [
    { q: 'Which planet is red?', a: ['Venus', 'Mars', 'Saturn', 'Uranus'], c: 1 },
    { q: 'Where is quenelle from?', a: ['Paris', 'Nice', 'Lyon', 'Lille'], c: 2 },
  ],
};

/** Start with these quizzes in the host's library. Call before the app opens. */
const withQuizzes = (page, ...quizzes) => page.addInitScript((list) => {
  if (!localStorage.getItem('quiz.quizzes.v1')) localStorage.setItem('quiz.quizzes.v1', JSON.stringify(list));
}, quizzes);

const visible = (page, text) => expect(page.getByText(text).filter({ visible: true }).first()).toBeVisible();
const press = (page, name) => page.getByRole('button', { name, exact: true }).click();
/** A quiz in the library, by its title. */
const quizCard = (page, title) => page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: title, exact: true }) });

/** Open a room for the quiz, and return the link players join with. */
async function openRoom(host, mode) {
  await button(host, 'My quizzes').click();
  await quizCard(host, 'Space and food').getByRole('button', { name: 'Host' }).click();
  await host.getByRole('radio', { name: mode }).check();
  await button(host, 'Open the room').click();
}

/** The code on the host's screen. */
async function roomCode(host) {
  const code = host.getByText(/^[A-Z0-9]{3}-[A-Z0-9]{3}$/).filter({ visible: true }).last();
  await expect(code).toBeVisible();
  return code.innerText();
}

/** Join with a code, as a player with this name. */
async function join(player, code, name) {
  await player.getByRole('textbox', { name: 'Game code' }).fill(code);
  await press(player, 'Join');
  await player.getByRole('textbox', { name: 'Your name' }).fill(name);
  await press(player, 'Let’s play!');
}

const answer = (player, text) => player.getByRole('button', { name: text, exact: true }).click();

/** Play Claude's part: `reply(prompt)` returns the object Claude answers with, or { status } for an error. */
async function fakeClaude(page, reply) {
  await page.route('https://api.anthropic.com/**', async (route) => {
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const body = route.request().postDataJSON();
    const said = reply(JSON.stringify(body.messages), route.request().headers()['x-api-key']);
    if (said.status) {
      return route.fulfill({ status: said.status, headers, json: { type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } } });
    }
    return route.fulfill({
      headers,
      json: {
        id: 'msg_test', type: 'message', role: 'assistant', model: body.model, stop_reason: 'end_turn', stop_sequence: null,
        content: [{ type: 'text', text: JSON.stringify(said) }], usage: { input_tokens: 1, output_tokens: 1 },
      },
    });
  });
}

module.exports = { SPACE_AND_FOOD, withQuizzes, visible, press, quizCard, openRoom, roomCode, join, answer, fakeClaude };
