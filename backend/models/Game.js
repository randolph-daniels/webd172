const mongoose = require("mongoose");

const gameSchema = new mongoose.Schema(
{
title: {
type: String,
required: true,
trim: true
},
platform: {
type: String,
required: true,
trim: true
},
genre: {
type: String,
required: true,
trim: true
},
status: {
type: String,
enum: ["Backlog", "Playing", "Completed"],
default: "Backlog"
},
rating: {
type: Number,
min: 1,
max: 10,
default: 5
},
userId: {
type: mongoose.Schema.Types.ObjectId,
ref: "User",
required: true
}
},
{ timestamps: true }
);

module.exports = mongoose.model("Game", gameSchema);