# Follow the Drop

A review game for Grade 8 Science, Unit 2: Water Systems (2022 Ontario curriculum, Strand E).
Students follow one raindrop from the ocean, up to the clouds, down the Don, through the treatment
plant and out the tap. Each lesson has a stop. A wrong answer sends the drop off course, with a hint.

Live site (once GitHub Pages is on): **https://gdrutz-blip.github.io/follow-the-drop/**
Teacher page: **https://gdrutz-blip.github.io/follow-the-drop/teacher/**

## Works at any point in the unit

- **We’ve learned up to** on the home screen opens only the stops taught so far.
- A lesson link sets it for the student’s device, for example `?upto=6` after Lesson 6.
  The teacher page lists the link for every lesson.
- Each stop can be played on its own (5 questions), or students take **the full trip** through every open stop.
  After Lesson 14 the full trip is a whole-unit review.
- **Classroom board** gives big text. **Two teams take turns** plays Team A against Team B.

| Lesson | Stop |
|---|---|
| 1 | The Ocean |
| 2 | Up to the Clouds |
| 3 | The Divide |
| 4 | Down the Don |
| 5 | Into the Moraine |
| 6 | Lake and Glacier |
| 7 | Checkpoint (one question from each of Stops 1 to 6) |
| 8 | The Treatment Plant |
| 9 | The Tap |
| 10 | Broken Checkpoints |
| 11 | The Water Walk |
| 12 | The Aberfoyle Well |
| 13 | Day Zero |
| 14 | Home Stretch (water tech and whole-unit review) |

Lesson 15 is the unit test, so it has no stop. Questions from the Water Systems Quiz and the unit tests are not copied into the game.

## Turn on GitHub Pages (one time)

1. In this repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Pick **main** and **/ (root)**, then **Save**.
4. After a minute or two the site is at https://gdrutz-blip.github.io/follow-the-drop/

## Changing questions

All questions are in `assets/js/questions.js`, grouped by stop. Each one names the lesson file it came from (`src`).
The stops, their lessons and the off-course messages are in `assets/js/stops.js`.

Check the questions after an edit:

```
node tests/check-questions.js
```

To try the site on your own computer, run `python3 -m http.server` in this folder and open http://localhost:8000.

## Privacy

Plain HTML, CSS and JavaScript. No accounts, no tracking, nothing sent anywhere: stars and settings stay in the browser on that device.
