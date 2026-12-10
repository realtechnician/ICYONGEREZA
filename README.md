# Icyongereza

A self-contained English course for a Kinyarwanda speaker. It is one web page: she opens it on her phone every day and follows the day's lesson. No accounts, no server, no other apps.

Months 1 and 2 are included: 8 weeks, 48 lessons (Monday to Saturday) and 8 weekly tests.

| Week | Theme | Grammar and skills |
| --- | --- | --- |
| 1 | Hello! | greetings, my name, where I live, family, numbers 1-10, prices, I don't understand |
| 2 | Days, numbers and the market | days, numbers 11-100, money, food, this/that, time, I like |
| 3 | My day, my work, my customers | daily routine, work, transport, the phone, helping customers, sizes and colours |
| 4 | People, selling and me | he/she, a/the, I need, selling, one-minute introduction |
| 5 | Every day | she works (-s), do/does questions, cooking, weather, pharmacy, making plans |
| 6 | My shop | ordering from a supplier, some/any, cheaper/the best, a faulty product, directions, customer messages |
| 7 | Yesterday | was/were, -ed past, went/bought, did you...?, telling a story, the weekend |
| 8 | Plans for the future | going to, dates and months, phone appointments, advice, invitations, two-minute talk |

## What a day looks like

Each day has six blocks, about 90 minutes in total:

1. **Gusubiramo (Review)**: phrases from earlier days come back after 1, 3, 7 and 21 days.
2. **Amajwi (Sound lab)**: one hard English sound, listen-and-repeat words, then "which word did you hear?"
3. **Isomo rishya (New lesson)**: 10-12 phrases with Kinyarwanda meaning, a sound spelling and audio, then a dialogue.
4. **Kumva (Listening)**: hear a phrase and choose its meaning; put the words of a sentence in order.
5. **Kuvuga (Speaking)**: repeat sentences out loud, then a role-play where the phone speaks the other person.
6. **Kwandika (Writing)**: type the English for five phrases.

Day 7 of each week is a test. She needs 80% to open the next week. Week 4 ends with a gate: a one-minute self-introduction. Week 8 ends with a two-minute talk about her week and her plans.

## Features

- **Lively design.** Colours from the Rwandan flag, a rounded font, a greeting by time of day, a progress ring for today's six blocks and a coloured path of blocks with the next one pulsing. Steps slide in, right answers pop, wrong ones shake, and the speaker button ripples while the phone talks. Three, five or ten right answers in a row light a 🔥 combo with confetti, and finishing a block or test brings a medal and confetti. Flashcards flip over, dialogues look like a chat, and word tiles glide into place. Everything also works in dark mode, and the animations switch off if the phone is set to reduce motion.
- **More than one right answer, judged fairly.** "I am fine thanks", "I'm fine, thank you" and "Fine, thank you." are all accepted. The app ignores capitals and punctuation, and treats contractions (I'm = I am), numbers (500 = five hundred, 5th = fifth), US/UK spelling (color = colour) and chat spellings (gonna, pls, u) as the same. A one-letter slip in a long word counts as a typo. Some near-misses are accepted with a short tip:
  - Leaving out "please" is still right ("Say it again" for *Ongera ubivuge*), with a tip that "please" sounds more polite. The speaking check does not take marks off for it either.
  - Kinyarwanda does not show he or she, so when translating *from* Kinyarwanda, "she" for "he" (and her/his, her/him) is accepted. It is still a mistake when the sentence says who it is ("He is my husband", a name like Grace) or when she is writing down what she heard.
  - Kinyarwanda has no a, an or the, so "I need the pen" for "I need a pen" counts, but in yellow with a reminder to watch those little words.
  - A wrong word, a missing -s ("She work") or a different noun is still wrong. Multiple-choice questions never offer a "wrong" option that is actually also right.
- **Back button.** ← at the bottom (or the phone's back gesture) goes to the previous exercise.
- **Resume.** ✕ closes a block and saves her place; the home screen shows "Komereza aho wari ugeze".
- **Mistakes come back.** A wrong answer is asked again at the end of the block, and goes into **Imyitozo → Amakosa yanjye** until she gets it right.
- **Varied exercises.** Match the pairs, listen and choose, put the words in order (or type), type what you hear, translate, flashcards she grades herself (Forgot / Hard / Easy), shadowing, role-play and free writing.
- **Tap any word** to hear it on its own. Cards show other meanings in Kinyarwanda and other ways to say it in English.
- **Can't listen / can't speak now** links pause audio or microphone exercises for an hour (for the bus).
- **Practice tab:** mistakes, match game, hands-free "listen and repeat", her phrase list with search, and sound practice.
- **Streak and freezes:** passing a weekly test earns a ❄️ freeze that covers one missed day.
- **Settings:** voice, speed, autoplay, sound effects, text size, light/dark theme.
- **First-run check** of the speaker and microphone.

## Files

| File | What it does |
|---|---|
| `index.html`, `style.css`, `app.js` | The app |
| `sw.js`, `manifest.webmanifest`, `icon.svg` | Offline use and "Add to Home screen" |
| `fonts/nunito.woff2` | The Nunito font (SIL Open Font License, see `fonts/OFL.txt`), stored here so it works offline |
| `lessons/index.json` | The list of weeks the app loads |
| `lessons/week-01.json` ... `week-08.json` | The lessons |
| `lessons/sounds.json` | The sound-lab explanations |

## Run it on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000 in Chrome.

## Publish on GitHub Pages

1. On GitHub, open the repository, then **Settings → Pages**.
2. Under **Source** choose **Deploy from a branch**, pick the branch that holds these files and the folder `/ (root)`, and save.
3. After a minute the page is live at `https://<your-username>.github.io/ICYONGEREZA/`.
4. On her phone, open that address in Chrome and choose **Add to Home screen**.

## Check the Kinyarwanda first

The Kinyarwanda was written by an AI and will contain mistakes. In the app, open **Aho ugeze → Kugenzura Ikinyarwanda (Chris)** to see every line flagged as uncertain, plus every extra Kinyarwanda meaning (`rw_also`). Fix lines in `lessons/week-NN.json` and delete `"check": true` from each one you have verified. Please also read the unflagged lines, the `grammar_rw` notes and `lessons/sounds.json`.

## Add a new week

1. Copy `lessons/week-08.json` to `lessons/week-09.json` and replace the content. Keep the same shape:
   - each day has `id` (`w09d1`), `week`, `day`, `title`, `sound` (a key from `sounds.json`), `pairs`, `items`, `dialogue`, and optionally `grammar_rw`;
   - each item has a unique `id` (`w09d1-p01`), `en`, `rw`, `say`, and optionally `ex` with `en` and `rw`;
   - optionally `also`: other English answers to accept (for example `["Hi."]` for "Hello."), and `rw_also`: other Kinyarwanda meanings (for example `["Bite?"]`). Add these whenever a phrase can be said more than one way;
   - she plays the speaker called `Benia` in the role-play.
2. Add the week number to `lessons/index.json`.
3. Add the new file name to the list in `sw.js` and raise the version number in `icyongereza-v6` (for example to `-v7`), so phones pick up the update.

## Good to know

- Audio is the phone's built-in English voice. She can pick the voice and speed under **Aho ugeze → Ijwi**.
- The blue **Vuga** button checks her speech. It appears only in browsers that support speech recognition (Chrome on Android does) and needs an internet connection.
- Her recordings and progress stay on her phone. Use **Bika kopi (Export)** before she changes phones.
