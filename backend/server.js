require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");

const User = require("./models/User");
const Game = require("./models/Game");
const authMiddleware = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 3000;

// Security and parsing middleware
app.use(helmet());
app.use(
cors({
origin: process.env.CLIENT_URL || "http://localhost:5173"
})
);
app.use(express.json());

// Root health-check route
app.get("/", (req, res) => {
res.json({ message: "Video Game Tracker API is running" });
});

// Register a new user
app.post(
"/api/auth/register",
[
body("username")
.trim()
.isLength({ min: 3 })
.withMessage("Username must be at least 3 characters"),
body("password")
.isLength({ min: 6 })
.withMessage("Password must be at least 6 characters")
],
async (req, res) => {
const errors = validationResult(req);
if (!errors.isEmpty()) {
return res.status(400).json({ errors: errors.array() });
}

try {
const { username, password } = req.body;
const existingUser = await User.findOne({ username });

if (existingUser) {
return res.status(409).json({ message: "Username already exists" });
}

const hashedPassword = await bcrypt.hash(password, 10);
const user = await User.create({ username, password: hashedPassword });

const token = jwt.sign(
{ id: user._id, username: user.username },
process.env.JWT_SECRET,
{ expiresIn: "24h" }
);

res.status(201).json({
token,
user: { id: user._id, username: user.username }
});
} catch (err) {
res.status(500).json({ message: "Unable to register user" });
}
}
);

// Login an existing user
app.post(
"/api/auth/login",
[
body("username").trim().notEmpty().withMessage("Username is required"),
body("password").notEmpty().withMessage("Password is required")
],
async (req, res) => {
const errors = validationResult(req);
if (!errors.isEmpty()) {
return res.status(400).json({ errors: errors.array() });
}

try {
const { username, password } = req.body;
const user = await User.findOne({ username });

if (!user) {
return res.status(401).json({ message: "Invalid credentials" });
}

const isMatch = await bcrypt.compare(password, user.password);
if (!isMatch) {
return res.status(401).json({ message: "Invalid credentials" });
}

const token = jwt.sign(
{ id: user._id, username: user.username },
process.env.JWT_SECRET,
{ expiresIn: "24h" }
);

res.json({
token,
user: { id: user._id, username: user.username }
});
} catch (err) {
res.status(500).json({ message: "Unable to log in" });
}
}
);

// GET all games for the logged-in user
app.get("/api/games", authMiddleware, async (req, res) => {
try {
const games = await Game.find({ userId: req.user.id }).sort({
createdAt: -1
});
res.json(games);
} catch (err) {
res.status(500).json({ message: "Unable to load games" });
}
});

// POST a new game
app.post(
"/api/games",
authMiddleware,
[
body("title").trim().notEmpty().withMessage("Game title is required"),
body("platform").trim().notEmpty().withMessage("Platform is required"),
body("genre").trim().notEmpty().withMessage("Genre is required"),
body("status")
.optional()
.isIn(["Backlog", "Playing", "Completed"])
.withMessage("Invalid status"),
body("rating")
.optional()
.isInt({ min: 1, max: 10 })
.withMessage("Rating must be between 1 and 10")
],
async (req, res) => {
const errors = validationResult(req);
if (!errors.isEmpty()) {
return res.status(400).json({ errors: errors.array() });
}

try {
const { title, platform, genre, status, rating } = req.body;
const newGame = await Game.create({
title,
platform,
genre,
status: status || "Backlog",
rating: rating || 5,
userId: req.user.id
});
res.status(201).json(newGame);
} catch (err) {
res.status(500).json({ message: "Unable to create game" });
}
}
);

// PUT update an existing game
app.put(
"/api/games/:id",
authMiddleware,
[
body("title").trim().notEmpty().withMessage("Game title is required"),
body("platform").trim().notEmpty().withMessage("Platform is required"),
body("genre").trim().notEmpty().withMessage("Genre is required"),
body("status")
.isIn(["Backlog", "Playing", "Completed"])
.withMessage("Invalid status"),
body("rating")
.isInt({ min: 1, max: 10 })
.withMessage("Rating must be between 1 and 10")
],
async (req, res) => {
const errors = validationResult(req);
if (!errors.isEmpty()) {
return res.status(400).json({ errors: errors.array() });
}

try {
const updatedGame = await Game.findOneAndUpdate(
{ _id: req.params.id, userId: req.user.id },
req.body,
{ new: true, runValidators: true }
);

if (!updatedGame) {
return res.status(404).json({ message: "Game not found" });
}

res.json(updatedGame);
} catch (err) {
res.status(500).json({ message: "Unable to update game" });
}
}
);

// DELETE a game
app.delete("/api/games/:id", authMiddleware, async (req, res) => {
try {
const deletedGame = await Game.findOneAndDelete({
_id: req.params.id,
userId: req.user.id
});

if (!deletedGame) {
return res.status(404).json({ message: "Game not found" });
}

res.json({ message: "Game deleted" });
} catch (err) {
res.status(500).json({ message: "Unable to delete game" });
}
});

// Connect to MongoDB and start server
mongoose
.connect(process.env.MONGO_URI)
.then(() => {
console.log("Connected to MongoDB");
app.listen(PORT, () => {
console.log(`Server running on http://localhost:${PORT}`);
});
})
.catch((err) => {
console.error("MongoDB connection error:", err.message);
});
