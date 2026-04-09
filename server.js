const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const Quiz = require("./models/Quiz");
const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ✅ MongoDB Connection
mongoose.connect("mongodb+srv://db:db123@cluster0.0virocu.mongodb.net/quizdb")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// 👉 Login
app.post("/login", async (req, res) => {
    const { name } = req.body;

    let user = await User.findOne({ name });

    if (!user) {
        user = new User({ name, xp: 0 });
        await user.save();
    }

    res.json(user);
});

// 👉 Get Quiz
app.get("/quiz", async (req, res) => {
    const data = await Quiz.find();
    res.json(data);
});

// 👉 Submit Quiz
app.post("/submit", async (req, res) => {
    const { name, score } = req.body;

    const xpEarned = score * 10;

    let user = await User.findOne({ name });
    user.xp += xpEarned;

    await user.save();

    res.json(user);
});

// 👉 Leaderboard
app.get("/leaderboard", async (req, res) => {
    const users = await User.find().sort({ xp: -1 }).limit(10);
    res.json(users);
});

app.listen(3000, () => console.log("Server running on port 3000"));