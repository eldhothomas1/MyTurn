const test = require("node:test");
const assert = require("node:assert/strict");
const { starters, nextReview, dueReplies } = require("../practice/phrases.js");
const { examples, findExample, phraseKey } = require("../practice/phrasebook.js");

test("the phrasebook handles apostrophes, spacing and punctuation", () => {
  const match = findExample("  I’ll   CALL you after class! ", examples);
  assert.equal(match.hint, "Class kazhinjittu vilikkaam.");
  assert.equal(findExample("I won't call you after class.", examples), undefined);
});

test("every built-in reply has a distinct cue and a readable fallback", () => {
  const phrases = [...starters, ...examples];
  assert.equal(new Set(phrases.map(p => phraseKey(p.english))).size, phrases.length);
  for (const phrase of phrases) {
    assert.match(phrase.ml, /[ക-ഹ]/);
    assert.match(phrase.hint, /[a-z]/i);
    assert.doesNotMatch(phrase.hint, /[ക-ഹ]/);
  }
});

const day = 86400000;

test("each starter has a unique id, speaking cue and pronunciation fallback", () => {
  assert.equal(new Set(starters.map(s => s.id)).size, starters.length);
  for (const s of starters) assert.ok(s.english && s.hint && s.ml && s.scene);
});

test("new cards are ready immediately; scheduled cards return at their due time", () => {
  const cards = [{ id: "new" }, { id: "now" }, { id: "tomorrow" }];
  const reviews = new Map([["now", { due: 100 }], ["tomorrow", { due: 101 }]]);
  assert.deepEqual(dueReplies(cards, reviews, 100), cards.slice(0, 2));
  assert.deepEqual(dueReplies(cards, reviews, 101), cards);
});

test("success expands the interval, up to two weeks", () => {
  let previous, now = 100;
  for (const interval of [1, 3, 7, 14, 14]) {
    previous = nextReview(previous, true, now);
    assert.equal(previous.due - now, interval * day);
    now = previous.due;
  }
});

test("a difficult reply resets its interval and remains in today's practice", () => {
  const retry = nextReview({ streak: 3 }, false, 42);
  assert.deepEqual(retry, { streak: 0, due: 42 });
  assert.equal(nextReview(retry, true, 42).due, 42 + day);
});
