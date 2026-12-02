const phrase = document.querySelector("#phrase");
const listen = document.querySelector("#listen");
const clip = document.querySelector("#clip");
const player = document.querySelector("#player");
const statusLine = document.querySelector("#status");
const starter = phrase.defaultValue;
const speech = window.speechSynthesis;
let clipUrl;

function updateExample() {
  const isStarter = phrase.value.trim() === starter;
  const voice = speech?.getVoices().find(v => v.localService && /^ml(?:[-_]|$)/i.test(v.lang));
  listen.disabled = !isStarter || !voice;
  statusLine.textContent = !isStarter ? "Choose a matching clip below to practice your own reply."
    : !voice ? "No on-device Malayalam voice found. You can still use a reference clip below." : "";
  return voice;
}

listen.addEventListener("click", () => {
  const voice = updateExample();
  if (!voice || listen.disabled) return;
  player.pause();
  speech.cancel();
  const line = new SpeechSynthesisUtterance("ഞാൻ പിന്നെ വിളിക്കാം.");
  line.voice = voice;
  line.lang = voice.lang;
  line.onerror = event => {
    if (!["canceled", "interrupted"].includes(event.error)) {
      statusLine.textContent = "The voice couldn't play. Try a reference clip below.";
    }
  };
  speech.speak(line);
});

function clearClip() {
  player.pause();
  player.removeAttribute("src");
  player.load();
  player.hidden = true;
  if (clipUrl) URL.revokeObjectURL(clipUrl);
  clipUrl = undefined;
}

phrase.addEventListener("input", () => {
  speech?.cancel();
  clip.value = "";
  clearClip();
  updateExample();
});

clip.addEventListener("change", () => {
  clearClip();
  const file = clip.files[0];
  if (!file) return;
  clipUrl = URL.createObjectURL(file);
  player.src = clipUrl;
  player.hidden = false;
});

player.addEventListener("play", () => speech?.cancel());
player.addEventListener("error", () => {
  if (player.hasAttribute("src")) statusLine.textContent = "This clip couldn't play. Try an MP3 or WAV file.";
});
speech?.addEventListener("voiceschanged", updateExample);
updateExample();
