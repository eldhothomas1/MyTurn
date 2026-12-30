# MyTurn
A local speaking notebook for people who understand Malayalam but switch to English when it's their turn to reply. Start with something you actually wanted to say. Try it out loud before opening the example. Reading Malayalam isn't required.

## Run on Windows
From the repo folder in PowerShell:
```powershell
python -m http.server 8002 --bind 127.0.0.1
```
Open **http://localhost:8002/practice/**. Keep using this same browser and address to return to your saved phrases. Stop the server with Ctrl+C.

## Try a practice round
1. Pick a starter, like “I already ate.” Press **Record my reply**, allow microphone access, answer, then stop. Or skip the microphone and just speak aloud.
2. Open **Check the example**. Starters include a pronunciation hint in English letters, plus speech playback if the device has a local Malayalam voice. Play your own reply back and compare by ear.
3. Choose **Practice again** to keep it due now or **Got it** to schedule a later review. Consecutive successes space reviews by 1, 3, 7, then 14 days. **Next due reply** cycles through replies ready to practice.
4. Under **Add a reply**, enter your own English cue. Optionally attach a recording of a fluent speaker and a pronunciation reminder. Save it and refresh: your reply, reference clip and review progress stay in this browser.

## What's local
The page has no backend, account, analytics or paid API. IndexedDB stores personal replies, their reference audio and review dates. Microphone attempts are temporary and discarded when switching replies or leaving the page. Clearing browser data removes the notebook. There's no automatic translation, pronunciation scoring or cross-device sync.

## Development
Plain HTML, CSS and JavaScript. No build step. Run the dependency-free unit tests with Node.js 20 or later:
```sh
node --test tests/*.test.cjs
```
Browser tests in `tests/browser.py` use Playwright with Chromium; see the test workflow for the install and run commands.
