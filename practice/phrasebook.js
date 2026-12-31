const examples = [
  ["Save me some for tomorrow.", "നാളത്തേക്ക് എനിക്ക് കുറച്ച് മാറ്റിവെക്കണേ.", "Naalathekku enikku kurachu maattivekkane."],
  ["I already ate, but save me some for tomorrow.", "ഞാൻ നേരത്തേ കഴിച്ചു. നാളത്തേക്ക് എനിക്ക് കുറച്ച് മാറ്റിവെക്കണേ.", "Njaan nerathe kazhichu. Naalathekku enikku kurachu maattivekkane."],
  ["I haven't eaten yet.", "ഞാൻ ഇതുവരെ കഴിച്ചില്ല.", "Njaan ithuvare kazhichilla."],
  ["I'll eat when I get home.", "വീട്ടിലെത്തിയിട്ട് കഴിക്കാം.", "Veettilethiyittu kazhikkaam."],
  ["I'm not hungry.", "എനിക്ക് വിശക്കുന്നില്ല.", "Enikku vishakkunnilla."],
  ["What's for dinner?", "രാത്രി കഴിക്കാൻ എന്താ?", "Raathri kazhikkaan enthaa?"],
  ["I'll be home late today.", "ഇന്ന് വീട്ടിലെത്താൻ വൈകും.", "Innu veettilethaan vaikum."],
  ["I'm on the way.", "ഞാൻ വഴിയിലാ.", "Njaan vazhiyilaa."],
  ["I'll call you when I get home.", "വീട്ടിലെത്തിയിട്ട് വിളിക്കാം.", "Veettilethiyittu vilikkaam."],
  ["I'm in class right now.", "ഞാൻ ഇപ്പൊ ക്ലാസിലാ.", "Njaan ippo classilaa."],
  ["I have an exam tomorrow.", "നാളെ എനിക്ക് പരീക്ഷയുണ്ട്.", "Naale enikku pareekshayundu."],
  ["I'll call you after class.", "ക്ലാസ് കഴിഞ്ഞിട്ട് വിളിക്കാം.", "Class kazhinjittu vilikkaam."],
  ["I can't talk right now.", "ഇപ്പൊ സംസാരിക്കാൻ പറ്റില്ല.", "Ippo samsaarikkaan pattilla."],
  ["Can you hear me?", "എന്നെ കേൾക്കാമോ?", "Enne kelkkaamo?"],
  ["I can't hear you.", "എനിക്ക് കേൾക്കാൻ പറ്റുന്നില്ല.", "Enikku kelkkaan pattunnilla."],
  ["Can you speak a little slower?", "കുറച്ച് പതുക്കെ പറയാമോ?", "Kurachu pathukke parayaamo?"],
  ["I didn't understand.", "എനിക്ക് മനസ്സിലായില്ല.", "Enikku manassilaayilla."],
  ["What does that mean?", "അതിന്റെ അർത്ഥം എന്താ?", "Athinte artham enthaa?"],
  ["Give me a minute.", "ഒരു മിനിറ്റ് തരാമോ?", "Oru minute tharaamo?"],
  ["How was your day?", "ഇന്ന് എങ്ങനെയുണ്ടായിരുന്നു?", "Innu enganeyundaayirunnu?"],
  ["I'll see you tomorrow.", "നാളെ കാണാം.", "Naale kaanaam."]
].map(([english, ml, hint]) => ({ english, ml, hint }));

function phraseKey(text) {
  return text.trim().toLowerCase().replace(/’/g, "'").replace(/[.!?]+$/, "").replace(/\s+/g, " ");
}

function findExample(text, phrases) {
  const key = phraseKey(text);
  return phrases.find(phrase => phraseKey(phrase.english) === key);
}

if (typeof module !== "undefined") module.exports = { examples, findExample, phraseKey };
