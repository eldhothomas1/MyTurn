const el = id => document.getElementById(id);
const speech = window.speechSynthesis;
const phrasebook = [...starters, ...examples];
let suggestion, pending;
let cards = [...starters], reviews = new Map(), selected, referenceUrl, persistent = false;
const resetRecording = makeRecorder(el("record"), el("attempt"), el("mic-status"), () => {
  speech?.cancel();
  el("reference").pause();
});

function localVoice() {
  return speech?.getVoices().find(v => v.localService && /^ml(?:[-_]|$)/i.test(v.lang));
}
function voiceState() {
  const supported = Boolean(selected?.ml && localVoice());
  el("playback").hidden = !supported;
  const preview = Boolean(suggestion && localVoice());
  el("preview").hidden = el("preview-slow").hidden = !preview;
  el("preview-status").textContent = suggestion && !preview ? "No local Malayalam voice available. Try the hint above." : "";
  el("voice-status").textContent = selected?.clip || supported ? "" : selected?.ml
    ? "No on-device Malayalam voice found. Use the pronunciation hint above."
    : "No reference recording attached.";
}
function updateDue() {
  const count = dueReplies(cards, reviews, Date.now()).length;
  el("due").textContent = count ? count + " due" : "All caught up";
  el("next").disabled = !count;
  el("got").disabled = (reviews.get(selected.id)?.due || 0) > Date.now();
}
function selectCard(id) {
  selected = cards.find(card => card.id === id) || cards[0];
  speech?.cancel();
  resetRecording();
  el("reference").pause();
  el("reference").removeAttribute("src");
  el("reference").load();
  if (referenceUrl) URL.revokeObjectURL(referenceUrl);
  referenceUrl = selected.clip ? URL.createObjectURL(selected.clip) : null;
  if (referenceUrl) el("reference").src = referenceUrl;
  el("reference").hidden = !referenceUrl;
  el("cards").replaceChildren(...cards.map(card => new Option(card.english, card.id)));
  el("cards").value = selected.id;
  el("scene").textContent = selected.scene || "Your own reply";
  el("cue").textContent = selected.english;
  el("hint").textContent = selected.hint || "";
  el("answer").open = false;
  el("review-status").textContent = "";
  el("remove").hidden = !selected.personal;
  voiceState();
  updateDue();
}
el("cards").onchange = () => selectCard(el("cards").value);
speech?.addEventListener("voiceschanged", voiceState);
function speak(text, rate, status) {
  const voice = localVoice();
  if (!voice || !text) return voiceState();
  el("attempt").pause();
  el("reference").pause();
  speech.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.voice = voice;
  line.lang = voice.lang;
  line.rate = rate;
  line.onerror = event => {
    if (!["interrupted", "canceled"].includes(event.error)) el(status).textContent = "Playback failed. Try the pronunciation hint instead.";
  };
  speech.speak(line);
}
el("speak").onclick = () => speak(selected.ml, 1, "voice-status");
el("slow").onclick = () => speak(selected.ml, 0.7, "voice-status");
el("preview").onclick = () => speak(suggestion.ml, 1, "preview-status");
el("preview-slow").onclick = () => speak(suggestion.ml, 0.7, "preview-status");
for (const [playing, other] of [["attempt", "reference"], ["reference", "attempt"]]) {
  el(playing).onplay = () => { speech?.cancel(); el(other).pause(); };
}
el("reference").onerror = () => {
  if (referenceUrl) el("voice-status").textContent = "This recording could not play. Try an MP3 or WAV file.";
};
el("examples").replaceChildren(...phrasebook.map(item => new Option(item.english, item.english)));

function showSuggestion(result, message) {
  suggestion = result;
  el("suggestion").hidden = !result;
  el("pronunciation").textContent = result?.hint || "";
  el("translation-status").textContent = message;
  el("translate").hidden = Boolean(result) || !el("english").value.trim();
  voiceState();
}

function refreshSuggestion() {
  pending?.abort();
  pending = null;
  speech?.cancel();
  el("translate").disabled = false;
  el("save").disabled = !persistent;
  const english = el("english").value.trim();
  const match = findExample(english, phrasebook);
  showSuggestion(match, match ? "Built-in example" : english
    ? "For a new sentence, use the optional local translator or add your own example." : "");
}
el("english").oninput = el("context").oninput = refreshSuggestion;

el("translate").onclick = async () => {
  const controller = new AbortController();
  pending = controller;
  el("translate").disabled = el("save").disabled = true;
  el("translation-status").textContent = "Translating on this computer…";
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ english: el("english").value.trim(), scene: el("context").value.trim() })
    });
    if (!response.headers.get("content-type")?.includes("application/json")) {
      throw Error("Start the local translator using python serve.py and try again.");
    }
    const result = await response.json();
    if (pending !== controller) return;
    if (!response.ok) throw Error(result.error);
    showSuggestion(result, "Suggested by the local model. Check the wording before saving.");
  } catch (error) {
    if (pending === controller) showSuggestion(null, error.message);
  } finally {
    if (pending === controller) {
      pending = null;
      el("translate").disabled = false;
      el("save").disabled = !persistent;
    }
  }
};

el("add").onsubmit = async event => {
  event.preventDefault();
  if (pending || !persistent) return;
  const english = el("english").value.trim(), clip = el("sound").files[0];
  if (!english) { el("save-status").textContent = "Enter a reply first."; return; }
  if (clip && clip.size > 10 * 1024 * 1024) { el("save-status").textContent = "Choose a clip smaller than 10 MB."; return; }
  const card = {
    id: crypto.randomUUID(), personal: true, english, scene: el("context").value.trim(),
    hint: el("roman").value.trim() || suggestion?.hint || "", ml: suggestion?.ml, clip
  };
  const button = el("save");
  button.disabled = true;
  try {
    await writeStores(["cards"], tx => tx.objectStore("cards").add(card));
    cards.push(card);
    el("add").reset();
    refreshSuggestion();
    selectCard(card.id);
    el("save-status").textContent = "Saved on this device.";
  } catch { el("save-status").textContent = "Could not save. Check browser storage or try a smaller clip."; }
  finally { button.disabled = false; }
};
el("remove").onclick = async () => {
  const card = selected;
  if (!card.personal || !confirm("Delete this reply, its reference and its review history?")) return;
  try {
    await writeStores(["cards", "reviews"], tx => {
      tx.objectStore("cards").delete(card.id);
      tx.objectStore("reviews").delete(card.id);
    });
    cards = cards.filter(item => item.id !== card.id);
    reviews.delete(card.id);
    selectCard(cards[0].id);
    el("save-status").textContent = "Personal reply deleted.";
  } catch { el("save-status").textContent = "Delete failed. Your reply was not removed."; }
};
async function rate(gotIt) {
  const id = selected.id;
  const review = { id, ...nextReview(reviews.get(id), gotIt, Date.now()) };
  el("again").disabled = el("got").disabled = true;
  try {
    if (persistent) await writeStores(["reviews"], tx => tx.objectStore("reviews").put(review));
    reviews.set(id, review);
    updateDue();
    if (selected.id === id) el("review-status").textContent = gotIt
      ? "Next review: " + new Date(review.due).toLocaleDateString() : "Kept in today's practice.";
  } catch { el("review-status").textContent = "Your review could not be saved."; }
  finally { el("again").disabled = false; updateDue(); }
}
el("got").onclick = () => rate(true);
el("again").onclick = () => rate(false);
el("next").onclick = () => {
  const i = cards.indexOf(selected);
  const rotated = cards.slice(i + 1).concat(cards.slice(0, i + 1));
  const next = dueReplies(rotated, reviews, Date.now())[0];
  if (next) selectCard(next.id);
};
window.addEventListener("pagehide", () => { resetRecording(); speech?.cancel(); });
async function start() {
  try {
    const [saved, progress] = await Promise.all([readAll("cards"), readAll("reviews")]);
    cards.push(...saved);
    reviews = new Map(progress.map(row => [row.id, row]));
    persistent = true;
  } catch {
    el("save-status").textContent = "Browser storage is unavailable. Starter practice still works; progress won't survive a reload.";
    el("save").disabled = true;
  }
  selectCard(dueReplies(cards, reviews, Date.now())[0]?.id || cards[0].id);
  refreshSuggestion();
}
start();
