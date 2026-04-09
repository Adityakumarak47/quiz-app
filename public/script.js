let questions = [];
let index = 0;
let score = 0;

fetch("/quiz")
.then(res => res.json())
.then(data => {
    questions = data;
    showQuestion();
});

function showQuestion() {
    const q = questions[index];

    document.getElementById("progress-bar").style.width =
        (index / questions.length) * 100 + "%";

    document.getElementById("quiz-box").innerHTML = `
        <h2>${q.question}</h2>
        ${q.options.map(opt =>
            `<button onclick="selectAnswer('${opt}')">${opt}</button>`
        ).join("")}
    `;
}

function selectAnswer(ans) {
    if (ans === questions[index].answer) {
        score++;
    }

    index++;

    if (index < questions.length) {
        showQuestion();
    } else {
        submitQuiz();
    }
}

async function submitQuiz() {
    const user = JSON.parse(localStorage.getItem("user"));

    const res = await fetch("/submit", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            name: user.name,
            score: score
        })
    });

    const data = await res.json();

    document.getElementById("quiz-box").innerHTML = `
        <h2>🎉 Quiz Completed!</h2>
        <p>Score: ${score}/${questions.length}</p>
        <p>Total XP: ${data.xp}</p>
        <button onclick="goLeaderboard()">🏆 Leaderboard</button>
    `;
}

function goLeaderboard() {
    window.location.href = "leaderboard.html";
}