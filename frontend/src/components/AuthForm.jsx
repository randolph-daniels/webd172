import { useState } from "react";

function AuthForm({ onAuthSuccess }) {
const [isRegister, setIsRegister] = useState(false);
const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const [error, setError] = useState("");
const [loading, setLoading] = useState(false);

async function handleSubmit(e) {
e.preventDefault();
setError("");
setLoading(true);

const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";

try {
const response = await fetch(`https://webd172.onrender.com${endpoint}`, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ username, password })
});

const data = await response.json();

if (!response.ok) {
const msg = data.errors ? data.errors[0].msg : data.message;
throw new Error(msg || "Authentication failed");
}

onAuthSuccess(data.token, data.user);
} catch (err) {
setError(err.message);
} finally {
setLoading(false);
}
}

return (
<section className="card" aria-labelledby="auth-heading">
<h2 id="auth-heading">{isRegister ? "Create an Account" : "Log In"}</h2>
{error && (
<p className="error" role="alert">
{error}
</p>
)}
<form onSubmit={handleSubmit}>
<div className="form-group">
<label htmlFor="username">Username</label>
<input
id="username"
type="text"
value={username}
onChange={(e) => setUsername(e.target.value)}
required
minLength={3}
/>
</div>

<div className="form-group">
<label htmlFor="password">Password</label>
<input
id="password"
type="password"
value={password}
onChange={(e) => setPassword(e.target.value)}
required
minLength={6}
/>
</div>

<button type="submit" disabled={loading}>
{loading ? "Please wait..." : isRegister ? "Register" : "Log In"}
</button>
</form>

<button
type="button"
className="link-btn"
onClick={() => {
setIsRegister(!isRegister);
setError("");
}}
>
{isRegister
? "Already have an account? Log in"
: "Need an account? Register"}
</button>
</section>
);
}

export default AuthForm;