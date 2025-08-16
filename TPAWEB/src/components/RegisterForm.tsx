import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/RegisterForm.css';
import '../styles/NavBar.css';
import '../styles/Footer.css';

const RegisterForm: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');

    const [hasLetter, setHasLetter] = useState(false);
    const [hasNumberOrSpecialChar, setHasNumberOrSpecialChar] = useState(false);
    const [hasMinLength, setHasMinLength] = useState(false);

    useEffect(() => {
        const letterRegex = /[a-zA-Z]/;
        const numberOrSpecialCharRegex = /[\d\W]/;
        const minLength = 10;

        setHasLetter(letterRegex.test(password));
        setHasNumberOrSpecialChar(numberOrSpecialCharRegex.test(password));
        setHasMinLength(password.length >= minLength);
    }, [password]);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (password !== confirmPassword) {
            setMessage('Passwords do not match.');
            return;
        }
        if (!hasLetter || !hasNumberOrSpecialChar || !hasMinLength) {
            setMessage('Password does not meet the requirements.');
            return;
        }

        try {
            const response = await axios.post('http://localhost:8080/register', {
                email,
                password
            });

            if (response.status === 200) {
                setMessage('User registered successfully! Please check your email to activate your account.');
                setEmail('');
                setPassword('');
                setConfirmPassword('');
            } else {
                setMessage(response.data.error || 'An error occurred. Please try again.');
            }
        } catch (error) {
            setMessage('An error occurred. Please try again.');
        }
    };

    const googleLogin = () => {
        window.location.href = 'http://localhost:8080/auth/google/login';
    };

    return (
        <div className="register-page">
            <nav className="navbar">
                <img src="/NJOTIFY.png" alt="NJotify Logo" className="logo" />
            </nav>
            <div className="register-form-container">
                <h2>Sign up to start listening</h2>
                <button onClick={googleLogin} className="google-button">
                    <img src="/google.png" alt="Google Icon" />
                    Continue with Google
                </button>
                <form onSubmit={handleSubmit}>
                    {message && <p className="message">{message}</p>}
                    <div className="form-group">
                        <label htmlFor="email">Email:</label>
                        <input
                            type="email"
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
                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm Password:</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="password-requirements">
                        <p>Your password must contain at least:</p>
                        <ul>
                            <li>
                                <input type="checkbox" checked={hasLetter} readOnly /> 1 letter
                            </li>
                            <li>
                                <input type="checkbox" checked={hasNumberOrSpecialChar} readOnly /> 1 number or special character (example: # ? ! &)
                            </li>
                            <li>
                                <input type="checkbox" checked={hasMinLength} readOnly /> 10 characters
                            </li>
                        </ul>
                    </div>
                    <button type="submit" className="register-button">Sign Up</button>
                </form>
                <div className="login-link">
                    Already have an account? <Link to="/login">Log in to NJotify</Link>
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
        </div>
    );
};

export default RegisterForm;
