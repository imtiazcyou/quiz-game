# Quiz Game

A timed multiple-choice quiz with four categories: General Knowledge, Science, Bangladesh, and Tech.

**Live demo:** [https://imtiazmahmud3438-ops.github.io/quiz-game/](https://imtiazmahmud3438-ops.github.io/quiz-game/)

![Screenshot of the quiz game category screen](screenshot.png)

## Features

- Four categories, each with a local bank of 12 questions (10 are drawn at random per round)
- 15-second timer on every question
- Progress bar, live score, and immediate correct/incorrect feedback
- Results screen with percentage score
- High scores saved per category in `localStorage`
- Dark and light themes, remembered in `localStorage`
- Fully client-side — no API key or backend required

## Tech

- HTML5
- CSS3
- JavaScript

## How to run

Open `index.html` in a browser, or serve the folder locally:

```bash
python3 -m http.server 8080
```

Then visit [http://127.0.0.1:8080](http://127.0.0.1:8080).

## License

Released under the [MIT License](LICENSE).
