import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/ForgotPassword.css';

const ForgotPassword: React.FC = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        try {
            const response = await axios.post('http://localhost:8080/forgot-password', { email });
            setMessage(response.data.message);
        } catch (error) {
            setMessage('Failed to send password reset email.');
            console.error('Error:', error);
        }
    };

    return (
        <div className="forgot-password-page">
            <div className="forgot-password-form-container">
                <h2>Find Your Account</h2>
                <form onSubmit={handleSubmit}>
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
                    <button type="submit" className="search-button">Search</button>
                </form>
                <Link to="/login" className="cancel-link">Return to Login</Link>
                {message && <p>{message}</p>}
            </div>
        </div>
    );
};

export default ForgotPassword;
