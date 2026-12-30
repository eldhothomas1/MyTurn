const starters = [
  { id: "call", scene: "A call comes in during class", english: "I'll call you later.", ml: "ഞാൻ പിന്നെ വിളിക്കാം.", hint: "Njaan pinne vilikkaam." },
  { id: "ate", scene: "Someone asks if you want dinner", english: "I already ate.", ml: "ഞാൻ നേരത്തേ കഴിച്ചു.", hint: "Njaan nerathe kazhichu." },
  { id: "coming", scene: "Your ride is waiting outside", english: "I'm coming now.", ml: "ഞാൻ ഇപ്പൊ വരാം.", hint: "Njaan ippo varaam." },
  { id: "later", scene: "You missed what someone said", english: "Can you say that again?", ml: "ഒന്നുകൂടി പറയാമോ?", hint: "Onnukoodi parayaamo?" },
  { id: "home", scene: "You're checking in after the trip", english: "I reached home.", ml: "ഞാൻ വീട്ടിലെത്തി.", hint: "Njaan veettilethi." }
];

function nextReview(previous, gotIt, now) {
  const intervals = [1, 3, 7, 14];
  const streak = gotIt ? Math.min((previous?.streak || 0) + 1, intervals.length) : 0;
  const days = streak ? intervals[streak - 1] : 0;
  return { streak, due: now + days * 86400000 };
}

function dueReplies(cards, reviews, now) {
  return cards.filter(card => (reviews.get(card.id)?.due || 0) <= now);
}

if (typeof module !== "undefined") module.exports = { starters, nextReview, dueReplies };
