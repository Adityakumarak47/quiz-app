const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port " + PORT));
// MongoDB Connection
mongoose.connect("mongodb+srv://quizzapp1:<db_password>@cluster0.ckcm3um.mongodb.net/?appName=Cluster0")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Models
const User = require("./models/User");
const Quiz = require("./models/Quiz");

// Register/Login User
app.post("/login", async (req, res) => {
    const { name } = req.body;

    let user = await User.findOne({ name });
    if (!user) {
        user = new User({ name, xp: 0 });
        await user.save();
    }

    res.json(user);
});

// Get Quiz Questions
app.get("/quiz", async (req, res) => {
    const questions = await Quiz.find();
    res.json(questions);
});

// Submit Quiz
app.post("/submit", async (req, res) => {
    const { userId, score } = req.body;

    const user = await User.findById(userId);

    const xpEarned = score * 10;
    user.xp += xpEarned;

    // Level logic
    user.level = Math.floor(user.xp / 100) + 1;

    // Badge logic
    let badge = "Beginner";
    if (user.xp > 200) badge = "Bronze";
    if (user.xp > 500) badge = "Silver";
    if (user.xp > 1000) badge = "Gold";

    user.badge = badge;

    await user.save();

    res.json({
        xp: user.xp,
        level: user.level,
        badge: user.badge
    });
});
app.post("/add-question", async (req, res) => {
    const quiz = new Quiz(req.body);
    await quiz.save();
    res.send("Question added");
});
// Leaderboard
app.get("/leaderboard", async (req, res) => {
    const users = await User.find().sort({ xp: -1 }).limit(10);
    res.json(users);
});

app.listen(3000, () => console.log("Server running on port 3000"));
