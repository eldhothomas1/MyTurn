function makeRecorder(button, player, message, beforeRecording) {
  let active, stream, url, generation = 0;
  function reset() {
    generation++;
    if (active?.state === "recording") active.stop();
    stream?.getTracks().forEach(track => track.stop());
    stream = active = null;
    player.pause();
    player.removeAttribute("src");
    player.load();
    player.hidden = true;
    if (url) URL.revokeObjectURL(url);
    url = null;
    button.textContent = "Record my reply";
    button.disabled = false;
    message.textContent = "";
  }

  button.onclick = async () => {
    if (active?.state === "recording") {
      button.disabled = true;
      active.stop();
      return;
    }
    reset();
    const turn = generation;
    button.disabled = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        throw Error("Recording needs a supported browser on localhost or HTTPS. You can still practice aloud.");
      }
      beforeRecording();
      message.textContent = "Waiting for microphone permission…";
      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (turn !== generation) { mic.getTracks().forEach(track => track.stop()); return; }
      stream = mic;
      const recorder = new MediaRecorder(mic);
      active = recorder;
      const parts = [];
      recorder.ondataavailable = event => { if (event.data.size) parts.push(event.data); };
      recorder.onstop = () => {
        mic.getTracks().forEach(track => track.stop());
        if (turn !== generation) return;
        active = stream = null;
        button.disabled = false;
        button.textContent = "Record again";
        if (!parts.length) { message.textContent = "No audio captured. Try again."; return; }
        url = URL.createObjectURL(new Blob(parts, { type: recorder.mimeType }));
        player.src = url;
        player.hidden = false;
        message.textContent = "Listen to your reply, then compare it with the example.";
      };
      recorder.onerror = () => {
        if (turn === generation) { reset(); message.textContent = "Recording stopped unexpectedly. Try again."; }
      };
      recorder.start();
      button.textContent = "Stop recording";
      button.disabled = false;
      message.textContent = "Recording your reply…";
    } catch (error) {
      if (turn !== generation) return;
      reset();
      message.textContent = error.name === "NotAllowedError" ? "Microphone permission was declined. You can still practice aloud." : error.name === "NotFoundError" ? "No microphone found. You can still practice aloud." : error.message;
    }
  };
  return reset;
}
