require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const helmet = require("helmet");
const cors = require("cors");
const { body, validationResult } = require("express-validator");

const User = require("./models/User");
const authenticateToken = require("./middleware/authenticateToken");

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Security Pipeline: Helmet -> CORS -> JSON Parsing
app.use(helmet());
app.use(
cors({
origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
})
);
app.use(express.json());

// Database Connection
mongoose
.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/authDemo")
.then(() => {
console.log("Connected to MongoDB");
})
.catch((error) => {
console.log("MongoDB connection error:", error);
});

// Validation Rules
const registerValidation = [
body("name").trim().notEmpty().withMessage("Name is required."),
body("email").trim().isEmail().withMessage("Please enter a valid email address."),
body("password")
.isLength({ min: 8 })
.withMessage("Password must be at least 8 characters long."),
];

const loginValidation = [
body("email").trim().isEmail().withMessage("Please enter a valid email address."),
body("password").notEmpty().withMessage("Password is required."),
];

// Reusable Validation Checker Middleware
const handleValidationErrors = (req, res, next) => {
const errors = validationResult(req);
if (!errors.isEmpty()) {
return res.status(400).json({
message: "Validation failed.",
errors: errors.array().map((err) => ({
field: err.path,
message: err.msg,
})),
});
}
next();
};

// Base Route
app.get("/", (req, res) => {
res.send("WEBD 172 Lecture 11B Authentication Demo");
});

// Register Route
app.post(
"/api/register",
registerValidation,
handleValidationErrors,
async (req, res, next) => {
try {
const { name, email, password } = req.body;

const existingUser = await User.findOne({ email });
if (existingUser) {
return res.status(400).json({
message: "Unable to register user.",
});
}

const hashedPassword = await bcrypt.hash(password, 10);

await User.create({
name,
email,
password: hashedPassword,
});

res.status(201).json({
message: "User registered successfully",
});
} catch (error) {
next(error);
}
}
);

// Login Route
app.post(
"/api/login",
loginValidation,
handleValidationErrors,
async (req, res, next) => {
try {
const { email, password } = req.body;

const user = await User.findOne({ email });
if (!user) {
return res.status(401).json({
message: "Invalid email or password",
});
}

const passwordMatches = await bcrypt.compare(password, user.password);
if (!passwordMatches) {
return res.status(401).json({
message: "Invalid email or password",
});
}

const token = jwt.sign(
{
userId: user._id,
name: user.name,
email: user.email,
},
process.env.JWT_SECRET,
{ expiresIn: "1h" }
);

res.json({
message: "Login successful",
token,
});
} catch (error) {
next(error);
}
}
);

// Protected Profile Route
app.get("/api/profile", authenticateToken, async (req, res, next) => {
try {
const user = await User.findById(req.user.userId).select("-password");
if (!user) {
return res.status(404).json({
message: "User not found",
});
}

res.json({
message: "Protected profile data retrieved successfully",
user,
});
} catch (error) {
next(error);
}
});

// Centralized Error-Handling Middleware (Must be placed after all routes)
app.use((err, req, res, next) => {
console.error("Server error:", err);

if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
return res.status(400).json({
message: "Invalid JSON payload.",
});
}

const statusCode = err.statusCode || 500;
res.status(statusCode).json({
message: err.statusCode ? err.message : "An unexpected server error occurred.",
});
});

app.listen(PORT, () => {
console.log(`Server running at http://localhost:${PORT}`);
});