const questions = [
    {
        question: "Who is known as the father of computers?",
        answers: ["Alan Turing", "Charles Babbage", "Bill Gates", "Steve Jobs"],
        correct: 1,
        fact: "Charles Babbage designed the Analytical Engine, an early mechanical general-purpose computer."
    },
    {
        question: "Which programming language is primarily used for web page interactivity?",
        answers: ["HTML", "CSS", "JavaScript", "SQL"],
        correct: 2,
        fact: "JavaScript makes web pages interactive and dynamic."
    },
    {
        question: "What does CPU stand for?",
        answers: [
            "Central Processing Unit",
            "Computer Personal Unit",
            "Central Program Utility",
            "Control Processing Unit"
        ],
        correct: 0,
        fact: "The CPU executes instructions and performs calculations in a computer."
    },
    {
        question: "Which is the largest continent?",
        answers: ["Africa", "Europe", "Asia", "North America"],
        correct: 2,
        fact: "Asia is the largest continent by both area and population."
    },
    {
        question: "Which company developed the Android operating system?",
        answers: ["Apple", "Google", "Microsoft", "IBM"],
        correct: 1,
        fact: "Google leads the development of Android."
    },
    {
        question: "What is the chemical symbol for gold?",
        answers: ["Ag", "Fe", "Au", "Go"],
        correct: 2,
        fact: "Au comes from the Latin word 'Aurum', meaning gold."
    },
    {
        question: "Which data structure follows FIFO?",
        answers: ["Stack", "Queue", "Tree", "Graph"],
        correct: 1,
        fact: "FIFO means First In, First Out. A queue follows this principle."
    },
    {
        question: "Which protocol is commonly used to securely access websites?",
        answers: ["HTTP", "FTP", "HTTPS", "SMTP"],
        correct: 2,
        fact: "HTTPS uses encryption to protect data exchanged between a browser and a website."
    }
];

const QUIZ_DURATION_SECONDS = 120;
const timerDisplay = document.querySelector("#timer-display");
let questionCount;
let questionKicker;
let questionText;
let answersContainer;
const progressFill = document.querySelector("#progress-fill");
const progressTrack = document.querySelector(".progress-track");
const quizCard = document.querySelector(".quiz-card");
let answerHint;
let nextButton;
let nextLabel;
const cardTop = document.querySelector(".card-top");
const questionArea = document.querySelector(".question-area");
const cardFooter = document.querySelector(".card-footer");

let currentQuestion = 0;
let score = 0;
let selectedAnswer = null;
let answered = false;
let timerDeadline = 0;
let timerInterval = null;

function stopTimer() {
    if (timerInterval !== null) {
        window.clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateTimer() {
    const remaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    const display = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (timerDisplay.textContent !== display) {
        timerDisplay.textContent = display;
    }
    timerDisplay.parentElement.classList.toggle("is-urgent", remaining <= 20);

    if (remaining === 0) {
        stopTimer();
        showResults(true);
    }
}

function startTimer() {
    stopTimer();
    timerDeadline = Date.now() + QUIZ_DURATION_SECONDS * 1000;
    updateTimer();
    timerInterval = window.setInterval(updateTimer, 1000);
}

function bindQuestionElements() {
    questionCount = document.querySelector("#question-count");
    questionKicker = document.querySelector("#question-kicker");
    questionText = document.querySelector("#question-text");
    answersContainer = document.querySelector("#answers");
    answerHint = document.querySelector("#answer-hint");
    nextButton = document.querySelector("#next-button");
    nextLabel = document.querySelector("#next-label");
}

function renderQuestion() {
    const item = questions[currentQuestion];
    const number = String(currentQuestion + 1).padStart(2, "0");

    questionCount.innerHTML = `${number} <span>/ ${String(questions.length).padStart(2, "0")}</span>`;
    questionKicker.textContent = `QUESTION ${number}`;
    questionText.textContent = item.question;
    answersContainer.replaceChildren();
    selectedAnswer = null;
    answered = false;
    answerHint.textContent = "Choose the best answer";
    nextLabel.textContent = "Check answer";
    nextButton.disabled = true;
    progressFill.style.width = `${((currentQuestion + 1) / questions.length) * 100}%`;
    progressTrack.setAttribute("aria-valuenow", String(currentQuestion + 1));

    item.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.className = "answer-option";
        button.type = "button";
        button.setAttribute("aria-pressed", "false");

        const letter = document.createElement("span");
        letter.className = "option-letter";
        letter.textContent = String.fromCharCode(65 + index);

        const label = document.createElement("span");
        label.className = "option-label";
        label.textContent = answer;

        const marker = document.createElement("span");
        marker.className = "option-marker";
        marker.setAttribute("aria-hidden", "true");

        button.append(letter, label, marker);
        button.addEventListener("click", () => selectAnswer(index));
        answersContainer.append(button);
    });
}

function selectAnswer(index) {
    if (answered) return;
    selectedAnswer = index;
    nextButton.disabled = false;

    [...answersContainer.children].forEach((button, buttonIndex) => {
        const isSelected = buttonIndex === index;
        button.classList.toggle("is-selected", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });
}

function checkAnswer() {
    const item = questions[currentQuestion];
    answered = true;
    const isCorrect = selectedAnswer === item.correct;
    if (isCorrect) score += 1;

    [...answersContainer.children].forEach((button, index) => {
        button.disabled = true;
        if (index === item.correct) button.classList.add("is-correct");
        else if (index === selectedAnswer) button.classList.add("is-incorrect");
        button.classList.remove("is-selected");
    });

    answerHint.textContent = isCorrect ? `That's right! ${item.fact}` : `Not quite. ${item.fact}`;
    answerHint.classList.toggle("is-correct-hint", isCorrect);
    answerHint.classList.toggle("is-incorrect-hint", !isCorrect);
    nextLabel.textContent = currentQuestion === questions.length - 1 ? "See my score" : "Next question";
    nextButton.disabled = false;
}

function showResults(timeExpired = false) {
    stopTimer();

    const percentage = Math.round((score / questions.length) * 100);
    let message = "Every question is a chance to learn something new.";
    let headline = "Curiosity looks good on you.";
    if (score === questions.length) {
        headline = "Perfect score. Wow!";
        message = "You absolutely aced this one. Your brain is on fire.";
    } else if (score >= 5) {
        headline = "Look at that brain go!";
        message = "You know your stuff—and picked up a few new facts along the way.";
    } else if (score <= 2) {
        headline = "A fresh start, any time.";
        message = "Now you know a little more. Want to give it another go?";
    }
    if (timeExpired) {
        headline = "Time's up!";
        message = `You got ${score} out of ${questions.length} correct. Give it another go?`;
    }

    questionCount.innerHTML = `${String(questions.length).padStart(2, "0")} <span>/ ${String(questions.length).padStart(2, "0")}</span>`;
    progressFill.style.width = "100%";
    progressTrack.setAttribute("aria-valuenow", String(questions.length));
    cardTop.innerHTML = '<span class="category-pill"><span aria-hidden="true">✦</span> QUIZ COMPLETE</span>';
    questionArea.innerHTML = `
        <div class="result-content" aria-live="polite">
            <div class="result-score"><span>${score}</span><small>/${questions.length}</small></div>
            <p class="question-kicker">YOUR SCORE · ${percentage}%</p>
            <h2 id="question-text">${headline}</h2>
            <p class="result-message">${message}</p>
        </div>`;
    cardFooter.innerHTML = `
        <span class="answer-hint">Eight questions. Plenty of new facts.</span>
        <button class="next-button" id="restart-button" type="button">
            <span>Play again</span>
            <span class="button-arrow" aria-hidden="true">↻</span>
        </button>`;
    document.querySelector("#restart-button").addEventListener("click", restartQuiz);
}

function showStartScreen() {
    stopTimer();
    currentQuestion = 0;
    score = 0;
    timerDisplay.textContent = "02:00";
    timerDisplay.parentElement.classList.remove("is-urgent");
    quizCard.classList.add("is-start-screen");
    cardTop.innerHTML = '<span class="category-pill"><span aria-hidden="true">✦</span> GENERAL KNOWLEDGE</span><span class="question-count" id="question-count">01 <span>/ 08</span></span>';
    questionArea.innerHTML = `
        <p class="question-kicker">READY WHEN YOU ARE</p>
        <h2>Eight questions. Two minutes. Let’s go.</h2>
        <p class="start-copy">Pick your answers, learn a few fun facts, and see how you score.</p>`;
    cardFooter.innerHTML = `
        <span class="answer-hint">Your timer starts when you do</span>
        <button class="next-button" id="start-button" type="button">
            <span>Start quiz</span>
            <span class="button-arrow" aria-hidden="true">→</span>
        </button>`;
    document.querySelector("#start-button").addEventListener("click", startQuiz);
}

function startQuiz() {
    quizCard.classList.remove("is-start-screen");
    cardTop.innerHTML = '<span class="category-pill"><span aria-hidden="true">✦</span> GENERAL KNOWLEDGE</span><span class="question-count" id="question-count">01 <span>/ 08</span></span>';
    questionArea.innerHTML = `
        <p class="question-kicker" id="question-kicker">QUESTION 01</p>
        <h2 id="question-text"></h2>
        <div class="answers" id="answers"></div>`;
    cardFooter.innerHTML = `
        <span class="answer-hint" id="answer-hint">Choose the best answer</span>
        <button class="next-button" id="next-button" type="button" disabled>
            <span id="next-label">Check answer</span>
            <span class="button-arrow" aria-hidden="true">→</span>
        </button>`;
    bindQuestionElements();
    document.querySelector("#next-button").addEventListener("click", handleNext);
    renderQuestion();
    startTimer();
    answersContainer.querySelector("button").focus();
}

function restartQuiz() {
    showStartScreen();
}

function handleNext() {
    if (!answered) {
        checkAnswer();
        return;
    }

    if (currentQuestion === questions.length - 1) {
        showResults();
        return;
    }

    currentQuestion += 1;
    answerHint.classList.remove("is-correct-hint", "is-incorrect-hint");
    renderQuestion();
}

showStartScreen();