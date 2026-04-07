let questions = [];
let score = 0;
let currentQuestion = 0;
let timeLeft = 30;
let timer;

async function loadQuiz() {
    const res = await fetch("/quiz");
    questions = await res.json();

    showQuestion();
    startTimer();
}

function showQuestion() {
    const quizDiv = document.getElementById("quiz");
    const progress = document.getElementById("progress");

    const q = questions[currentQuestion];

    progress.innerText = `Question ${currentQuestion + 1}/${questions.length}`;

    quizDiv.innerHTML = `
        <div class="question-box">
            <p class="question">${q.question}</p>
            <div class="options">
                ${q.options.map(opt => `
                    <label>
                        <input type="radio" name="answer" value="${opt}">
                        ${opt}
                    </label>
                `).join("")}
            </div>
        </div>
        <button onclick="nextQuestion()">Next</button>
    `;
}

function nextQuestion() {
    const selected = document.querySelector('input[name="answer"]:checked');

    if (selected && selected.value === questions[currentQuestion].answer) {
        score++;
    }

    currentQuestion++;

    if (currentQuestion < questions.length) {
        showQuestion();
        resetTimer();
    } else {
        submitQuiz();
    }
}

function startTimer() {
    timer = setInterval(() => {
        timeLeft--;
        document.getElementById("timer").innerText = `⏱️ ${timeLeft}s`;

        if (timeLeft === 0) {
            nextQuestion();
        }
    }, 1000);
}

function resetTimer() {
    clearInterval(timer);
    timeLeft = 30;
    startTimer();
}

async function submitQuiz() {
    clearInterval(timer);

    const user = JSON.parse(localStorage.getItem("user"));

    const res = await fetch("/submit", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ userId: user._id, score })
    });

    const data = await res.json();

    document.getElementById("quiz").innerHTML = "";
    document.getElementById("result").classList.remove("hidden");

    document.getElementById("result").innerHTML = `
        <h3>🎉 Quiz Completed!</h3>
        <p>Score: ${score}/${questions.length}</p>
        <p>XP Earned: ${score * 10}</p>
        <p>Level: ${data.level}</p>
        <p>Badge: 🏆 ${data.badge}</p>
        <canvas id="myChart"></canvas>
        <button onclick="goLeaderboard()">Leaderboard</button>

    `;
    const ctx = document.getElementById("myChart");

new Chart(ctx, {
    type: "bar",
    data: {
        labels: ["Correct", "Wrong"],
        datasets: [{
            label: "Performance",
            data: [score, questions.length - score]
        }]
    }
});
}

function goLeaderboard() {
    window.location.href = "leaderboard.html";
}

// Dark Mode
document.getElementById("toggleMode").onclick = () => {
    document.body.classList.toggle("dark");
};

loadQuiz();