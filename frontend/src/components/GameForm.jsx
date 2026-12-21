import { useState, useEffect } from "react";

function GameForm({ onSaveGame, editingGame, onCancelEdit }) {
const [title, setTitle] = useState("");
const [platform, setPlatform] = useState("");
const [genre, setGenre] = useState("");
const [status, setStatus] = useState("Backlog");
const [rating, setRating] = useState(5);

useEffect(() => {
if (editingGame) {
setTitle(editingGame.title);
setPlatform(editingGame.platform);
setGenre(editingGame.genre);
setStatus(editingGame.status);
setRating(editingGame.rating);
} else {
setTitle("");
setPlatform("");
setGenre("");
setStatus("Backlog");
setRating(5);
}
}, [editingGame]);

function handleSubmit(e) {
e.preventDefault();
onSaveGame({
title,
platform,
genre,
status,
rating: Number(rating)
});

if (!editingGame) {
setTitle("");
setPlatform("");
setGenre("");
setStatus("Backlog");
setRating(5);
}
}

return (
<section className="card" aria-labelledby="game-form-heading">
<h2 id="game-form-heading">
{editingGame ? "Edit Video Game" : "Add a Video Game"}
</h2>
<form onSubmit={handleSubmit}>
<div className="form-group">
<label htmlFor="title">Game Title</label>
<input
id="title"
type="text"
value={title}
onChange={(e) => setTitle(e.target.value)}
required
/>
</div>

<div className="form-group">
<label htmlFor="platform">Platform (e.g., PC, PS5, Switch)</label>
<input
id="platform"
type="text"
value={platform}
onChange={(e) => setPlatform(e.target.value)}
required
/>
</div>

<div className="form-group">
<label htmlFor="genre">Genre</label>
<input
id="genre"
type="text"
value={genre}
onChange={(e) => setGenre(e.target.value)}
required
/>
</div>

<div className="form-group">
<label htmlFor="status">Status</label>
<select
id="status"
value={status}
onChange={(e) => setStatus(e.target.value)}
>
<option value="Backlog">Backlog</option>
<option value="Playing">Playing</option>
<option value="Completed">Completed</option>
</select>
</div>

<div className="form-group">
<label htmlFor="rating">Rating (1–10)</label>
<input
id="rating"
type="number"
min={1}
max={10}
value={rating}
onChange={(e) => setRating(e.target.value)}
required
/>
</div>

<div className="btn-row">
<button type="submit">
{editingGame ? "Update Game" : "Add Game"}
</button>
{editingGame && (
<button type="button" className="secondary" onClick={onCancelEdit}>
Cancel
</button>
)}
</div>
</form>
</section>
);
}

export default GameForm;