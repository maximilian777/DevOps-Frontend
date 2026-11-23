import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import AccountLayout from "../../layouts/account_layout/account_layout";
import { login } from "../services/user_service";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleLogin() {
        setError("");
        setLoading(true);

        try {
            const user = await login(username, password);

            localStorage.setItem("loggedInUser", JSON.stringify(user));

            navigate("/home");
        }
        catch (error) {
            console.error(error);

            if (error.message === "Failed to fetch") {
                setError("Could not connect to the server.");
            }
            else {
                setError(error.message);
            }
        }
        finally {
            setLoading(false);
        }
    }

    return (
        <AccountLayout title="Log in">
            <input
                type="text"
                placeholder="Username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
            />

            <input
                type="password"
                placeholder="Password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
            />

            {error && (
                <p className="account-error">{error}</p>
            )}

            <button
                type="button"
                onClick={handleLogin}
                disabled={loading}
            >
                {loading ? "Logging in..." : "Log in"}
            </button>

            <Link to="/create_acc">
                Don't have an account? Create one
            </Link>
        </AccountLayout>
    );
}
