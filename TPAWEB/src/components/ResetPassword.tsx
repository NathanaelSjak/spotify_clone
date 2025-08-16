import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/ResetPassword.css';

const ResetPassword: React.FC = () => {
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (password !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        const token = searchParams.get('token');
        if (!token) {
            setMessage("Invalid token.");
            return;
        }

        try {
            const response = await axios.post('http://localhost:8080/reset-password', { token, password });
            setMessage(response.data.message);
            navigate('/login');
        } catch (error) {
            setMessage('Failed to reset password.');
            console.error('Error:', error);
        }
    };

    return (
        <div className="reset-password-page">
            <div className="reset-password-form-container">
                <h2>Reset Password</h2>
                <form onSubmit={handleSubmit}>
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
                        <label htmlFor="confirm-password">Confirm Password:</label>
                        <input
                            type="password"
                            id="confirm-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>
                    <div className="password-requirements">
                        <ul>
                            <li>1 letter</li>
                            <li>1 number or special character (example: # ? ! &)</li>
                            <li>10 characters</li>
                        </ul>
                    </div>
                    <button type="submit" className="reset-button">Reset Password</button>
                </form>
                {message && <p>{message}</p>}
            </div>
        </div>
    );
};

export default ResetPassword;
