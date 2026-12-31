# MyTurn
A local speaking notebook for people who understand Malayalam but switch to English when it's their turn to reply. Start with something you actually wanted to say. Try it out loud before opening the example. Reading Malayalam isn't required.

## Run on Windows
From the repo folder in PowerShell:
```powershell
python serve.py
```
Open **http://localhost:8002/practice/**. Keep using this same browser and address to return to your saved phrases. Stop the server with Ctrl+C.

## Try a practice round
1. Pick a starter, like “I already ate.” Press **Record my reply**, allow microphone access, answer, then stop. Or skip the microphone and just speak aloud.
2. Open **Check the example**. Starters include a pronunciation hint in English letters, plus speech playback if the device has a local Malayalam voice. Play your own reply back and compare by ear.
3. Choose **Practice again** to keep it due now or **Got it** to schedule a later review. Consecutive successes space reviews by 1, 3, 7, then 14 days. **Next due reply** cycles through replies ready to practice.
4. Under **How do I say it?**, try “Save me some for tomorrow.” Choose from 26 built-in replies, including the five starters. Matching ignores capitalization, extra spaces and final punctuation. Listen at regular or slower speed if the device has a Malayalam voice.
5. Save the reply to practice it later. You can add your own pronunciation reminder or a reference recording even without a match.

## Optional: translate a new sentence
For sentences outside the phrasebook, install [Ollama](https://ollama.com/download) and run the following once to download the [local model](https://ollama.com/library/gemma3:4b):

```powershell
ollama pull gemma3:4b
```

Leave Ollama running and use **Translate with local Ollama**. The Python server passes the English sentence and optional context to the model on this computer. The suggestion includes an English-letter pronunciation guide and Malayalam text for speech playback. Check the wording with a fluent speaker: generated suggestions can be wrong or too formal. Changing the sentence or context clears the suggestion. The model doesn't supply an audio voice.

## What's local
The Python server listens on loopback only. The phrasebook works without Ollama. IndexedDB stores personal replies, reference clips and review dates. Microphone attempts stay in the browser and are discarded when switching replies or leaving the page. Clearing browser data removes the notebook. There's no account, pronunciation scoring or cross-device sync.

## Development
Plain HTML, CSS and JavaScript with a Python standard-library server. No build step. Run the tests with Node.js 20+ and Python 3.12+:
```sh
node --test tests/*.test.cjs
python -m unittest discover -s tests
```
Browser tests in `tests/browser.py` use Playwright with Chromium; see the test workflow for the install and run commands. Tests simulate model responses and microphone input; they do not assess translation quality or pronunciation.
