import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Cookies from "js-cookie";
import "../styles/LoginForm.css";
import "../styles/NavBar.css";
import "../styles/Footer.css";
import { useUser } from './UserContext';

const LoginForm: React.FC = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();
    const { setUser } = useUser();

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        try {
            const response = await axios.post("http://localhost:8080/login", { email, password }, { withCredentials: true });

            if (response.status === 200) {
                setMessage("Login successful!");
                Cookies.set("token", response.data.token);
                Cookies.set("userEmail", email);

                const userResponse = await axios.get("http://localhost:8080/user", { withCredentials: true });

                if (userResponse.status === 200) {
                    const user = userResponse.data.user;
                    console.log("User Role:", user.role);
                    setUser({ email: user.email });

                    if (user.role === "Admin") {
                        navigate("/artistverification");
                    } else {
                        navigate("/homepage");
                    }
                } else {
                    setMessage("Failed to fetch user details.");
                }
            } else {
                setMessage(response.data.error || "An error occurred. Please try again.");
            }
        } catch (error) {
            setMessage("An error occurred. Please try again.");
        }
    };

    const googleLogin = () => {
        window.location.href = "http://localhost:8080/auth/google/login";
    };

    return (
        <>
            <div className="login-page">
                <nav className="navbar">
                    <img
                        src="/NJOTIFY.png"
                        alt="NJotify Logo"
                        className="logo"
                    />
                </nav>
                <div className="login-form-container">
                    <h2>Login to NJotify</h2>
                    <button onClick={googleLogin} className="google-button">
                        <img src="/google.png" alt="Google Icon" />
                        Continue with Google
                    </button>
                    <form onSubmit={handleSubmit}>
                        {message && <p className="message">{message}</p>}
                        <div className="form-group">
                            <label htmlFor="email">Email or Username:</label>
                            <input
                                type="text"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="password">Password:</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="login-button">
                            Log In
                        </button>
                    </form>
                    <Link
                        to="/forgot-password"
                        className="forgot-password-link"
                    >
                        Forgot your password?
                    </Link>
                    <div className="register-link">
                        Don't have an account?{" "}
                        <Link to="/register">Sign up for NJotify</Link>
                    </div>
                </div>
            </div>
            <footer className="footer">
                <div className="footer-links">
                    <a href="/legal">Legal</a>
                    <a href="/privacy">Privacy Center</a>
                    <a href="/cookies">Cookies</a>
                    <a href="/about">About</a>
                </div>
                <p>&copy; 2024 NJotify AB</p>
            </footer>
        </>
    );
};

export default LoginForm;
