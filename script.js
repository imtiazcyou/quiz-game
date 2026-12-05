(function () {
  const QUESTION_TIME = 15;
  const QUESTIONS_PER_ROUND = 10;
  const STORAGE_KEY = "quiz-high-scores";

  const startScreen = document.getElementById("start-screen");
  const playScreen = document.getElementById("play-screen");
  const resultScreen = document.getElementById("result-screen");
  const categoriesEl = document.getElementById("categories");
  const optionsEl = document.getElementById("options");
  const questionText = document.getElementById("question-text");
  const progressLabel = document.getElementById("progress-label");
  const progressBar = document.getElementById("progress-bar");
  const timerEl = document.getElementById("timer");
  const liveScore = document.getElementById("live-score");
  const playCategory = document.getElementById("play-category");

  let state = {
    category: null,
    questions: [],
    index: 0,
    score: 0,
    remaining: QUESTION_TIME,
    timerId: null,
    locked: false
  };

  function getHighScores() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (err) {
      return {};
    }
  }

  function setHighScore(categoryId, score) {
    const scores = getHighScores();
    const current = Number(scores[categoryId] || 0);
    if (score > current) {
      scores[categoryId] = score;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
      return true;
    }
    return false;
  }

  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function showScreen(screen) {
    [startScreen, playScreen, resultScreen].forEach(function (el) {
      el.hidden = el !== screen;
      el.classList.toggle("is-active", el === screen);
    });
  }

  function renderCategories() {
    const scores = getHighScores();
    categoriesEl.innerHTML = Object.keys(window.QUESTION_BANK)
      .map(function (id) {
        const cat = window.QUESTION_BANK[id];
        const high = scores[id];
        const meta = high == null ? "10 questions · 15s each" : "High score: " + high + "/" + QUESTIONS_PER_ROUND;
        return (
          "<button class=\"category-card\" type=\"button\" data-id=\"" + id + "\">" +
          "<h3>" + cat.name + "</h3>" +
          "<p>" + cat.blurb + "</p>" +
          "<span class=\"meta\">" + meta + "</span>" +
          "</button>"
        );
      })
      .join("");

    categoriesEl.querySelectorAll("button").forEach(function (button) {
      button.addEventListener("click", function () {
        startGame(button.dataset.id);
      });
    });
  }

  function startGame(categoryId) {
    const category = window.QUESTION_BANK[categoryId];
    state.category = category;
    state.questions = shuffle(category.questions).slice(0, QUESTIONS_PER_ROUND);
    state.index = 0;
    state.score = 0;
    liveScore.textContent = "0";
    playCategory.textContent = category.name;
    showScreen(playScreen);
    showQuestion();
  }

  function clearTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function showQuestion() {
    clearTimer();
    state.locked = false;
    state.remaining = QUESTION_TIME;
    const item = state.questions[state.index];
    const total = state.questions.length;
    progressLabel.textContent = "Question " + (state.index + 1) + " of " + total;
    progressBar.style.width = ((state.index / total) * 100) + "%";
    questionText.textContent = item.q;
    timerEl.textContent = String(state.remaining);
    timerEl.classList.remove("is-low");

    optionsEl.innerHTML = item.options
      .map(function (option, index) {
        const letter = String.fromCharCode(65 + index);
        return "<button class=\"option\" type=\"button\" data-index=\"" + index + "\">" + letter + ". " + option + "</button>";
      })
      .join("");

    optionsEl.querySelectorAll(".option").forEach(function (button) {
      button.addEventListener("click", function () {
        choose(Number(button.dataset.index));
      });
    });

    state.timerId = setInterval(function () {
      state.remaining -= 1;
      timerEl.textContent = String(state.remaining);
      timerEl.classList.toggle("is-low", state.remaining <= 5);
      if (state.remaining <= 0) choose(-1);
    }, 1000);
  }

  function choose(selected) {
    if (state.locked) return;
    state.locked = true;
    clearTimer();

    const item = state.questions[state.index];
    const buttons = optionsEl.querySelectorAll(".option");
    buttons.forEach(function (button) {
      const index = Number(button.dataset.index);
      button.disabled = true;
      if (index === item.answer) button.classList.add("is-correct");
      if (index === selected && selected !== item.answer) button.classList.add("is-wrong");
    });

    if (selected === item.answer) {
      state.score += 1;
      liveScore.textContent = String(state.score);
    }

    setTimeout(function () {
      state.index += 1;
      if (state.index >= state.questions.length) {
        finishGame();
      } else {
        showQuestion();
      }
    }, 900);
  }

  function finishGame() {
    clearTimer();
    progressBar.style.width = "100%";
    const total = state.questions.length;
    const score = state.score;
    const isNewHigh = setHighScore(state.category.id, score);
    const percent = Math.round((score / total) * 100);
    let title = "Keep practicing";
    if (percent === 100) title = "Perfect score!";
    else if (percent >= 80) title = "Excellent work";
    else if (percent >= 50) title = "Nice work";

    document.getElementById("result-title").textContent = title;
    document.getElementById("result-score").textContent = score + " / " + total;
    document.getElementById("result-detail").textContent =
      "You scored " + percent + "% in " + state.category.name + ".";
    const high = getHighScores()[state.category.id];
    document.getElementById("high-score").textContent = isNewHigh
      ? "New high score for this category!"
      : "High score in " + state.category.name + ": " + high + " / " + total;
    showScreen(resultScreen);
  }

  document.getElementById("retry-btn").addEventListener("click", function () {
    startGame(state.category.id);
  });

  document.getElementById("home-btn").addEventListener("click", function () {
    clearTimer();
    renderCategories();
    showScreen(startScreen);
  });

  const root = document.documentElement;
  const storedTheme = localStorage.getItem("theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  root.setAttribute("data-theme", storedTheme || (prefersLight ? "light" : "dark"));
  document.querySelector(".theme-toggle").addEventListener("click", function () {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });

  renderCategories();
})();
