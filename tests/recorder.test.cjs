const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

function setup(getUserMedia) {
  const button = {}, message = {}, player = { pause() {}, load() {}, removeAttribute() {} };
  let ended = 0;
  const mic = { getTracks: () => [{ stop() { ended++; } }] };
  class Recorder {
    start() { this.state = "recording"; }
    stop() {
      this.state = "inactive";
      this.ondataavailable({ data: new Blob(["sample"]) });
      queueMicrotask(() => this.onstop());
    }
  }
  const context = vm.createContext({ navigator: { mediaDevices: { getUserMedia: getUserMedia || (async () => mic) } },
    window: { MediaRecorder: Recorder }, MediaRecorder: Recorder, URL, Blob });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../practice/recorder.js"), "utf8"), context);
  const reset = context.makeRecorder(button, player, message, () => {});
  return { button, message, player, mic, reset, ended: () => ended };
}

test("stopping creates temporary playback and releases the microphone", async () => {
  const r = setup();
  await r.button.onclick();
  assert.equal(r.button.textContent, "Stop recording");
  await r.button.onclick();
  assert.match(r.player.src, /^blob:/);
  assert.equal(r.ended(), 1);
  r.reset();
  assert.equal(r.player.hidden, true);
});

test("an old permission request cannot record on the next card", async () => {
  let grant;
  const r = setup(() => new Promise(resolve => { grant = resolve; }));
  const pending = r.button.onclick();
  r.reset();
  grant(r.mic);
  await pending;
  assert.equal(r.ended(), 1);
  assert.equal(r.button.textContent, "Record my reply");
});

test("denied permission leaves the user able to practice without recording", async () => {
  const r = setup(async () => { throw Object.assign(Error(), { name: "NotAllowedError" }); });
  await r.button.onclick();
  assert.match(r.message.textContent, /declined/);
  assert.equal(r.button.disabled, false);
});
