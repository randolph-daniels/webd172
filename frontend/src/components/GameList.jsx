function GameList({ games, onEdit, onDelete }) {
if (games.length === 0) {
return (
<section className="card">
<h2>My Game Library</h2>
<p>No games added yet. Add your first game above!</p>
</section>
);
}

return (
<section className="card" aria-labelledby="library-heading">
<h2 id="library-heading">My Game Library ({games.length})</h2>
<ul className="game-list">
{games.map((game) => (
<li key={game._id} className="game-item">
<div>
<h3>{game.title}</h3>
<p>
<strong>Platform:</strong> {game.platform} |{" "}
<strong>Genre:</strong> {game.genre}
</p>
<p>
<strong>Status:</strong> {game.status} |{" "}
<strong>Rating:</strong> {game.rating}/10
</p>
</div>
<div className="btn-row">
<button type="button" onClick={() => onEdit(game)}>
Edit
</button>
<button
type="button"
className="danger"
onClick={() => onDelete(game._id)}
>
Delete
</button>
</div>
</li>
))}
</ul>
</section>
);
}

export default GameList;