require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const { body, validationResult } = require("express-validator");
const Course = require("./models/Course");
const requestLogger = require("./middleware/requestLogger");

const app = express();
const PORT = process.env.PORT || 3000;

mongoose.connect(
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/aiDebugChallenge"
)
.then(() => console.log("Connected to MongoDB"))
.catch(error => console.log("MongoDB connection error:", error));

// Intentional problem: middleware placement
// Express executes middleware in the order it is defined. The requestLogger middleware should be placed before the route handlers to log all incoming requests.
app.use(requestLogger);
app.use(express.json());

app.get("/", (req, res) => {
    res.send("WEBD 172 AI Debugging Challenge");
});



app.get("/api/courses", async (req, res) => {
    try {
        // Intentional problem: asynchronous code
        // The Course.find() method is asynchronous and returns a promise. We need to await the result before sending the response.
        const courses = await Course.find();
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: "Unable to load courses" });
    }
});

app.get("/api/courses/:id", async (req, res) => {
    try {
        // Intentional problem: Mongoose query choice
        // The Course.findById() method is used to find a course by its unique identifier. We need to await the result before sending the response.
        const course = await Course.findById(req.params.id);
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: "Unable to load course" });
    }
});

app.get("/api/course/:title", async (req, res) => {
    try {
        // Intentional problem: route parameter
        // The route parameter is defined as :title, so we need to use req.params.title to access it.
        const course = await Course.findOne({
            title: req.params.title
        });
        res.json(course);
    } catch (error) {
        res.status(500).json({ message: "Unable to find course" });
    }
});

app.post(
    "/api/courses",
    [
        body("title").trim().notEmpty()
            .withMessage("Title is required"),

        // Intended requirement is 1 through 6 units.
        // Changed max to 6 to reflect the requirement.
        body("units").isInt({ min: 1, max: 6 })
            .withMessage("Units must be between 1 and 6")
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);

            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array()
                });
            }

            const course = await Course.create({
                title: req.body.title,
                description: req.body.description,
                units: req.body.units
            });

            res.status(201).json(course);
        } catch (error) {
            res.status(500).json({
                message: "Unable to create course"
            });
        }
    }
);

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
