import { useState, useEffect } from "react";
import AuthForm from "./components/AuthForm";
import GameForm from "./components/GameForm";
import GameList from "./components/GameList";
import "./App.css";

const API_URL = "https://webd172.onrender.com/api/games";

function App() {
const [token, setToken] = useState(localStorage.getItem("token") || "");
const [username, setUsername] = useState(localStorage.getItem("username") || "");
const [games, setGames] = useState([]);
const [editingGame, setEditingGame] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [statusMessage, setStatusMessage] = useState("");

useEffect(() => {
if (token) {
fetchGames();
} else {
setGames([]);
}
}, [token]);

function handleAuthSuccess(newToken, user) {
localStorage.setItem("token", newToken);
localStorage.setItem("username", user.username);
setToken(newToken);
setUsername(user.username);
setError("");
}

function handleLogout() {
localStorage.removeItem("token");
localStorage.removeItem("username");
setToken("");
setUsername("");
setGames([]);
setEditingGame(null);
setStatusMessage("");
setError("");
}

async function fetchGames() {
setLoading(true);
setError("");

try {
const response = await fetch(API_URL, {
headers: { Authorization: `Bearer ${token}` }
});

const data = await response.json();
if (!response.ok) {
throw new Error(data.message || "Failed to load games");
}

setGames(data);
} catch (err) {
setError(err.message);
} finally {
setLoading(false);
}
}

async function handleSaveGame(gameData) {
setError("");
setStatusMessage("");

const isEditing = Boolean(editingGame);
const url = isEditing ? `${API_URL}/${editingGame._id}` : API_URL;
const method = isEditing ? "PUT" : "POST";

try {
const response = await fetch(url, {
method,
headers: {
"Content-Type": "application/json",
Authorization: `Bearer ${token}`
},
body: JSON.stringify(gameData)
});

const data = await response.json();
if (!response.ok) {
const msg = data.errors ? data.errors[0].msg : data.message;
throw new Error(msg || "Unable to save game");
}

if (isEditing) {
setGames(games.map((g) => (g._id === data._id ? data : g)));
setEditingGame(null);
setStatusMessage("Game updated.");
} else {
setGames([data, ...games]);
setStatusMessage("Game added to your library.");
}
} catch (err) {
setError(err.message);
}
}

async function handleDeleteGame(id) {
setError("");
setStatusMessage("");

try {
const response = await fetch(`${API_URL}/${id}`, {
method: "DELETE",
headers: { Authorization: `Bearer ${token}` }
});

const data = await response.json();
if (!response.ok) {
throw new Error(data.message || "Unable to delete game");
}

setGames(games.filter((g) => g._id !== id));
if (editingGame && editingGame._id === id) {
setEditingGame(null);
}
setStatusMessage("Game removed.");
} catch (err) {
setError(err.message);
}
}

return (
<div className="container">
<header className="app-header">
<h1>Video Game Library Tracker</h1>
{token && (
<div className="user-bar">
<span>Signed in as <strong>{username}</strong></span>
<button type="button" className="secondary" onClick={handleLogout}>
Log Out
</button>
</div>
)}
</header>

<main>
{error && (
<p className="error" role="alert">
{error}
</p>
)}
{statusMessage && (
<p className="success" role="status">
{statusMessage}
</p>
)}

{!token ? (
<AuthForm onAuthSuccess={handleAuthSuccess} />
) : (
<>
<GameForm
onSaveGame={handleSaveGame}
editingGame={editingGame}
onCancelEdit={() => setEditingGame(null)}
/>
{loading ? (
<p>Loading your games...</p>
) : (
<GameList
games={games}
onEdit={(game) => setEditingGame(game)}
onDelete={handleDeleteGame}
/>
)}
</>
)}
</main>
</div>
);
}

export default App;